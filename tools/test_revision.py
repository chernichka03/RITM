"""Checks the museum page against the agreed simplified v3 layout."""
from pathlib import Path
from bs4 import BeautifulSoup

root = Path(__file__).resolve().parent.parent
html = (root / 'exhibit.html').read_text(encoding='utf-8')
js = (root / 'js/app.js').read_text(encoding='utf-8')
css = (root / 'css/styles.css').read_text(encoding='utf-8')
soup = BeautifulSoup(html, 'html.parser')
assert len(soup.select('#exhibit-materials')) == 1, 'Нужен небольшой раздел ссылок на материалы'
assert 'renderMaterials' in js, 'Ссылки должны подставляться из JSON'
assert len(soup.select('section.features-section')) == 1, 'Нужен отдельный раздел особенностей'
assert 'IBM Plex Sans' in css, 'Ожидается новая типографика'
assert soup.select_one('img#hero-image'), 'Фото экспоната должно остаться'
assert soup.select_one('dl#exhibit-specifications'), 'Характеристики должны остаться'
print('OK: компактные ссылки добавлены, особенности, фото и характеристики сохранены')
