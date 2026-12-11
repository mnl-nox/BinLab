#!/usr/bin/env python3
"""Generate a CycloneDX 1.5 inventory from Cargo metadata and installed npm packages."""
from __future__ import annotations

import argparse
import json
import subprocess
import re
import uuid
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import quote


def license_entries(value: object) -> list[dict[str, object]]:
    if isinstance(value, str) and value.strip():
        expression = value.strip()
        if re.fullmatch(r"[A-Za-z0-9.+-]+(?:\\s+(?:AND|OR|WITH)\\s+[A-Za-z0-9.+-]+)*", expression):
            return [{"expression": expression}]
        return [{"license": {"name": expression}}]
    if isinstance(value, dict):
        name = value.get("type") or value.get("name")
        if isinstance(name, str) and name.strip():
            return [{"license": {"name": name.strip()}}]
    if isinstance(value, list):
        result: list[dict[str, object]] = []
        for item in value:
            result.extend(license_entries(item))
        return result
    return []


def component(kind: str, name: str, version: str, license_value: object) -> dict[str, object]:
    namespace = quote(name, safe="/-._")
    purl = f"pkg:{kind}/{namespace}@{quote(version, safe='.+-')}"
    result: dict[str, object] = {
        "type": "library",
        "name": name,
        "version": version,
        "bom-ref": purl,
        "purl": purl,
        "properties": [{"name": "binlab:inventory-source", "value": kind}],
    }
    licenses = license_entries(license_value)
    if licenses:
        result["licenses"] = licenses
    return result


def cargo_components(manifest: Path) -> list[dict[str, object]]:
    completed = subprocess.run(
        [
            "cargo", "metadata", "--format-version", "1", "--locked",
            "--manifest-path", str(manifest),
        ],
        check=True,
        capture_output=True,
        text=True,
    )
    metadata = json.loads(completed.stdout)
    return [
        component("cargo", package["name"], package["version"], package.get("license"))
        for package in metadata.get("packages", [])
    ]


def npm_components(root: Path) -> list[dict[str, object]]:
    modules = root / "node_modules"
    if not modules.is_dir():
        raise SystemExit(f"npm dependencies not installed: {modules}")
    found: dict[tuple[str, str], dict[str, object]] = {}
    for package_file in modules.rglob("package.json"):
        if any(part in {".cache", ".vite"} for part in package_file.parts):
            continue
        try:
            package = json.loads(package_file.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError):
            continue
        name = package.get("name")
        version = package.get("version")
        if isinstance(name, str) and isinstance(version, str):
            found[(name, version)] = component("npm", name, version, package.get("license"))
    return list(found.values())


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--npm-root", type=Path, required=True)
    parser.add_argument("--cargo-manifest", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()

    components = cargo_components(args.cargo_manifest)
    components.extend(npm_components(args.npm_root))
    unique = {item["bom-ref"]: item for item in components}
    sorted_components = [unique[key] for key in sorted(unique)]
    bom = {
        "bomFormat": "CycloneDX",
        "specVersion": "1.5",
        "serialNumber": "urn:uuid:" + str(uuid.uuid4()),
        "version": 1,
        "metadata": {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "tools": [{
                "vendor": "BinLab",
                "name": "generate-sbom.py",
                "version": "1.0.0",
            }],
            "component": {
                "type": "application",
                "name": "BinLab Digital Logic Simulator",
                "version": "0.1.0-alpha.1",
                "licenses": [{"license": {"id": "MIT"}}],
            },
        },
        "components": sorted_components,
    }
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(bom, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {len(sorted_components)} dependency components to {args.output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
