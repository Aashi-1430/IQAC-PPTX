#!/usr/bin/env python3
"""
Optional helper for hosts that cannot show folder listings
(GitHub Pages, Netlify, some intranet servers ...).

It looks at every  data-docs-folder="..."  used in slides/*.html and writes a
manifest.json into each of those folders, listing the files inside them
(including sub-folders). Run it again whenever documents are added or removed:

    python tools/generate-manifests.py

Not needed when you run the presentation with `python -m http.server`.
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
IGNORED = {"manifest.json", "thumbs.db", "desktop.ini"}


def is_ignored(name: str) -> bool:
    low = name.lower()
    return low.startswith(".") or low.startswith("~$") or low in IGNORED


# Keep in sync with DOCUMENTS_BASE_PATH in js/presentation.js
js = (ROOT / "js" / "presentation.js").read_text(encoding="utf-8")
match = re.search(r'DOCUMENTS_BASE_PATH\s*=\s*"([^"]*)"', js)
base = (match.group(1) if match else "").strip("/")

folders = set()
for slide in sorted((ROOT / "slides").glob("*.html")):
    folders.update(re.findall(r'data-docs-folder="([^"]+)"', slide.read_text(encoding="utf-8")))

for folder in sorted(folders):
    target = ROOT / base / folder.strip("/")
    target.mkdir(parents=True, exist_ok=True)
    files = sorted(
        (p.relative_to(target).as_posix()
         for p in target.rglob("*")
         if p.is_file() and not any(is_ignored(part) for part in p.relative_to(target).parts)),
        key=str.lower,
    )
    (target / "manifest.json").write_text(json.dumps({"files": files}, indent=2), encoding="utf-8")
    print(f"{target.relative_to(ROOT).as_posix()}/manifest.json  ({len(files)} files)")

if not folders:
    print("No data-docs-folder attributes found in slides/.")
