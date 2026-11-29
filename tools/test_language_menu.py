"""Responsive language control: desktop buttons, mobile native select, common switching."""
from pathlib import Path
from html.parser import HTMLParser

root = Path(__file__).resolve().parent.parent
html = (root / 'exhibit.html').read_text(encoding='utf-8')
css = (root / 'css/styles.css').read_text(encoding='utf-8')
js = (root / 'js/app.js').read_text(encoding='utf-8')
assert 'id="mobile-language-select"' in html, 'Need native mobile language chooser'
assert 'id="mobile-language-switcher"' in html, 'Need mobile menu wrapper'
assert all(f'<option value="{code}"' in html for code in ('ru','en','ro'))
assert '@media (max-width: 700px)' in css and '.mobile-language-switcher' in css
assert "byId('mobile-language-select').value = currentLanguage" in js
assert "addEventListener('change'" in js
print('OK: responsive language selector structure, sync and event handling')
