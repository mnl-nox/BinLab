from __future__ import annotations

from html.parser import HTMLParser
from pathlib import Path
import sys
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent
PAGES = sorted(ROOT.glob("*.html"))


class SiteParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.ids: set[str] = set()
        self.references: list[tuple[str, str]] = []
        self.tags: set[str] = set()
        self.errors: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = dict(attrs)
        self.tags.add(tag)
        element_id = values.get("id")
        if element_id:
            if element_id in self.ids:
                self.errors.append(f"duplicate id: {element_id}")
            self.ids.add(element_id)

        for attribute in ("href", "src"):
            value = values.get(attribute)
            if value:
                self.references.append((attribute, value))

        if tag == "a" and values.get("target") == "_blank":
            rel = set((values.get("rel") or "").lower().split())
            if not {"noopener", "noreferrer"}.issubset(rel):
                self.errors.append("target=_blank links require rel=noopener noreferrer")

        if tag == "img" and "alt" not in values:
            self.errors.append("img elements require an alt attribute")

        if tag == "html" and not values.get("lang"):
            self.errors.append("html element requires lang")


def validate_page(path: Path) -> list[str]:
    parser = SiteParser()
    parser.feed(path.read_text(encoding="utf-8"))
    parser.close()
    errors = [f"{path.name}: {error}" for error in parser.errors]
    if "main" not in parser.tags:
        errors.append(f"{path.name}: main element missing")
    if "title" not in parser.tags:
        errors.append(f"{path.name}: title element missing")

    for attribute, reference in parser.references:
        parsed = urlparse(reference)
        if parsed.scheme or reference.startswith("//") or reference.startswith("data:"):
            continue
        if reference.startswith("#"):
            if reference[1:] not in parser.ids:
                errors.append(f"{path.name}: missing anchor {reference}")
            continue
        if not parsed.path:
            continue
        if parsed.path.rstrip("/") == "./app":
            if not (ROOT.parent / "apps/web/index.html").is_file():
                errors.append(f"{path.name}: browser app mountpoint has no apps/web/index.html")
            continue
        target = (path.parent / parsed.path).resolve()
        if not target.exists():
            errors.append(f"{path.name}: broken local {attribute}: {reference}")
    return errors


def main() -> int:
    if not PAGES:
        print("ERROR: no HTML pages found")
        return 1
    errors: list[str] = []
    for page in PAGES:
        errors.extend(validate_page(page))
    required = ["styles.css", "main.js", "assets/binlab-mark.svg", "assets/binlab-logo.svg"]
    for item in required:
        if not (ROOT / item).exists():
            errors.append(f"required site asset missing: {item}")
    if errors:
        print("\n".join(f"ERROR: {error}" for error in errors))
        return 1
    print(f"Validated {len(PAGES)} HTML pages, local references and required assets.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
