"""Regression tests for three illustrated features and three UI languages."""
from catalog_io import load_catalog
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
html = (ROOT / 'exhibit.html').read_text(encoding='utf-8')
js = (ROOT / 'js/app.js').read_text(encoding='utf-8')
css = (ROOT / 'css/styles.css').read_text(encoding='utf-8')
data = load_catalog(ROOT)

assert 'id="language-switcher"' in html, 'Language controls must be present'
assert all(f'data-lang="{lang}"' in html for lang in ['ru', 'en', 'ro'])
assert 'URLSearchParams' in js, 'Shareable language selection requires lang query'
assert 'featureIcons' in js
assert 'RU</text>' in js, 'Icon 1 should show RU inside speech bubble'
assert 'phone' in js and 'pager' in js, 'Icons 2 and 3 must be phone and pager'
assert 'feature-icon svg' in css
# The user explicitly requested removal of the extra tick at the upper right of the pager icon.
assert 'M31 2.5v3m3 0h-2.5' not in js, 'Pager icon must not have the extra tick mark'
assert 'M12 7V4.5h10' not in js, 'Pager icon must remain a clean rectangle without a top tail'
for exhibit in data['exhibits']:
    assert len(exhibit.get('materials', [])) == 3, 'Three compact placeholder document links should be configured'
    for lang in ['en', 'ro']:
        translated = exhibit['translations'][lang]
        assert translated['summary']
        assert len(translated['story']) == len(exhibit['story'])
        assert len(translated['features']) == len(exhibit['features'])
        assert len(translated['specifications']) == len(exhibit['specifications'])
assert 'id="exhibit-materials"' in html
assert 'renderMaterials(exhibit.materials)' in js
print('OK: three icons, RU/EN/RO translations and localized materials are present')
