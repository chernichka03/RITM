"""Regression checks: work from file:// and preserve multilingual exhibit features."""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent.parent
html = (ROOT / "exhibit.html").read_text(encoding="utf-8")
app = (ROOT / "js/app.js").read_text(encoding="utf-8")
assert (ROOT / "data/exhibits.js").exists(), "Offline catalog JS is required"
assert re.search(r'<script[^>]+src="data/exhibits.js"', html), "Catalog must be loaded through script"
assert html.index('src="data/exhibits.js"') < html.index('src="js/app.js"'), "Catalog before renderer"
assert 'fetch(' not in app, "File mode must not use fetch()"
assert "url.protocol === 'file:'" in app, "Allow local files for images and docs"
assert 'RITM_CATALOG' in app, "Catalog must be read from its JS global"
assert 'renderMaterials(exhibit.materials)' in app
assert 'RU</text>' in app
print('OK: offline-compatible app and design features')
