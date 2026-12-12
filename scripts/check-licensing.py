#!/usr/bin/env python3
"""Validate BinLab's top-level licensing metadata (not a full dependency audit)."""
from __future__ import annotations
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
EXPECTED = "Apache-2.0"
errors: list[str] = []

def require(condition: bool, message: str) -> None:
    if not condition:
        errors.append(message)

def read_json(path: str):
    try:
        return json.loads((ROOT / path).read_text(encoding="utf-8"))
    except Exception as exc:
        errors.append(f"{path}: cannot read valid JSON ({exc})")
        return {}

license_text = (ROOT / "LICENSE").read_text(encoding="utf-8")
require("Apache License" in license_text and "Version 2.0" in license_text,
        "LICENSE must contain Apache License 2.0 text.")
web = read_json("apps/web/package.json")
require(web.get("license") == EXPECTED, "Web package metadata must be Apache-2.0.")
lock = read_json("apps/web/package-lock.json")
require(lock.get("packages", {}).get("", {}).get("license") == EXPECTED,
        "npm lockfile root package metadata must be Apache-2.0.")
cargo = (ROOT / "apps/desktop/src-tauri/Cargo.toml").read_text(encoding="utf-8")
require('license = "Apache-2.0"' in cargo, "Cargo.toml must declare Apache-2.0.")
tauri = read_json("apps/desktop/src-tauri/tauri.conf.json")
require(tauri.get("bundle", {}).get("license") == EXPECTED,
        "Tauri bundle metadata must be Apache-2.0.")
brand = ROOT / "branding/LICENSE"
require(brand.is_file() and "Creative Commons Attribution 4.0" in brand.read_text(encoding="utf-8"),
        "Branding must retain its separate CC BY 4.0 license.")
legacy_license = ROOT / "archive/legacy-python/LICENSE"
require(legacy_license.is_file() and "MIT License" in legacy_license.read_text(encoding="utf-8"),
        "Archived Python package must retain its separate MIT license.")
legacy_manifest = (ROOT / "archive/legacy-python/pyproject.toml").read_text(encoding="utf-8")
require('license = { text = "MIT" }' in legacy_manifest,
        "Archived Python package metadata must remain MIT.")
readme = (ROOT / "README.md").read_text(encoding="utf-8")
require("License: Apache-2.0" in readme, "README badge must identify Apache-2.0.")
notice = (ROOT / "NOTICE").read_text(encoding="utf-8")
require("Apache License, Version 2.0" in notice, "NOTICE must identify the software license.")
if errors:
    print("Licensing metadata check failed:", file=sys.stderr)
    for error in errors:
        print(f"- {error}", file=sys.stderr)
    sys.exit(1)
print("Licensing metadata is consistent: Apache-2.0 (software), CC BY 4.0 (branding), MIT (archived Python).")
print("This check does not audit dependency licenses or contributor ownership.")
