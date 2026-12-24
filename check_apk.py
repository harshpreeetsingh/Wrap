"""Detect missing or stale offline stories in the assembled Android package."""
from pathlib import Path
from zipfile import ZipFile

root = Path(__file__).resolve().parent
apk, = (root / "android/build/outputs/apk/debug").glob("*.apk")
with ZipFile(apk) as package:
    for name in ("index.html", "app.js", "story.js", "style.css", "mark.svg"):
        if package.read("assets/" + name) != (root / name).read_bytes():
            raise SystemExit(f"Stale Android asset: {name}")
