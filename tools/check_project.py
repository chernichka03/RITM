"""Small dependency-free integrity check for the museum template."""
from catalog_io import load_catalog
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REQUIRED_FILES = ['index.html', 'exhibit.html', 'css/styles.css', 'js/app.js', 'data/exhibits.js']
REQUIRED_FIELDS = ['id', 'title', 'summary', 'story', 'features', 'specifications', 'heroImage']


def check():
    for file in REQUIRED_FILES:
        assert (ROOT / file).is_file(), f'Нет файла: {file}'

    data = load_catalog(ROOT)
    assert data.get('museumName') and data.get('exhibits')
    ids = [item['id'] for item in data['exhibits']]
    assert len(ids) == len(set(ids)), 'ID экспонатов должны быть уникальными'
    for exhibit in data['exhibits']:
        for field in REQUIRED_FIELDS:
            assert field in exhibit, f'{exhibit["id"]}: отсутствует {field}'
        image_paths = [exhibit['heroImage']] + [item['src'] for item in exhibit.get('gallery', [])]
        for path in image_paths:
            assert not Path(path).is_absolute() and '..' not in Path(path).parts
            assert (ROOT / path).is_file(), f'Не найдено изображение: {path}'
    page = (ROOT / 'exhibit.html').read_text(encoding='utf-8')
    script = (ROOT / 'js/app.js').read_text(encoding='utf-8')
    assert 'id="exhibit-materials"' in page, 'Компактный блок документации должен присутствовать'
    assert 'renderMaterials' in script, 'Ссылки документов должны создаваться из каталога'
    for item in data['exhibits']:
        for ref in item.get('materials', []):
            assert ref['href'].startswith('materials/'), 'Материалы должны иметь локальные относительные пути'
            assert all(ref['label'].get(lang) for lang in ('ru', 'en', 'ro'))
    assert 'id="exhibit-features"' in page
    assert (ROOT / 'qr/DEMO_ONLY_not_for_museum.png').is_file()
    print(f'OK: {len(ids)} экспонат; фотографии на месте; документация-заглушки настроены; QR-демо сохранён.')


if __name__ == '__main__':
    check()
