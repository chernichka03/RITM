"""Regression check: three compact, localized document links exist per exhibit."""
from catalog_io import load_catalog
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
html = (ROOT / 'exhibit.html').read_text(encoding='utf-8')
css = (ROOT / 'css/styles.css').read_text(encoding='utf-8')
js = (ROOT / 'js/app.js').read_text(encoding='utf-8')
data = load_catalog(ROOT)

assert 'id="exhibit-materials"' in html
assert 'id="materials-title"' in html
assert 'id="materials-links"' in html
assert 'renderMaterials(' in js
assert '.materials-links' in css
assert '@media (max-width: 700px)' in css
expected = ['user_manual', 'programming_guide', 'reset_password.zip']
for item in data['exhibits']:
    materials = item.get('materials')
    assert materials and [Path(m['href']).name for m in materials] == expected
    for doc in materials:
        assert set(doc['label']) >= {'ru', 'en', 'ro'}
        assert all(doc['label'][lang].strip() for lang in ['ru', 'en', 'ro'])
assert [m['label']['ru'] for m in data['exhibits'][0]['materials']] == [
    'Руководство пользователя', 'Инструкция по настройке', 'Сброс пароля'
]
assert not any((ROOT / m['href']).exists() for m in data['exhibits'][0]['materials'])
print('OK: three localized placeholder links are configured, without attached files')
