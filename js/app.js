"use strict";
/* Offline-ready exhibit content is loaded from data/exhibits.js. */
const byId = (id) => document.getElementById(id);
const setText = (id, value) => { byId(id).textContent = String(value ?? ''); };
const node = (tag, className, text) => {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = String(text);
  return el;
};
function safeUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const url = new URL(value, document.baseURI);
    // Permit images and documentation next to the HTML when opened directly via file://.
    if (url.protocol === 'file:' && location.protocol === 'file:') {
      const rootFolder = new URL('./', document.baseURI);
      return url.href.startsWith(rootFolder.href) ? url.href : null;
    }
    return ['http:', 'https:'].includes(url.protocol) && url.origin === location.origin ? url.href : null;
  } catch { return null; }
}
const languages = ['ru', 'en', 'ro'];
const ui = {
  ru: { skip: 'Перейти к содержимому', aria: 'Язык сайта', about: 'История устройства', features: 'Чем интересен этот пейджер', specs: 'Технические характеристики', materials: 'Документация', loading: 'Загрузка экспоната…', missing: 'Экспонат не найден', missingDescription: 'Проверьте ссылку или QR-код.', noExhibit: (id) => `Экспонат «${id}» не найден. Проверьте ссылку или QR-код.`, catalog: 'Не удалось получить каталог.', format: 'Неверный формат каталога.', fetch: 'Не удалось открыть каталог. Проверьте файл data/exhibits.js.' },
  en: { skip: 'Skip to content', aria: 'Website language', about: 'History of the device', features: 'What makes this pager interesting', specs: 'Technical specifications', materials: 'Documentation', loading: 'Loading exhibit…', missing: 'Exhibit not found', missingDescription: 'Check the link or QR code.', noExhibit: (id) => `Exhibit “${id}” was not found. Check the link or QR code.`, catalog: 'Could not load the catalog.', format: 'Invalid catalog format.', fetch: 'Could not load the catalog. Check data/exhibits.js.' },
  ro: { skip: 'Salt la conținut', aria: 'Limba site-ului', about: 'Istoria dispozitivului', features: 'Ce face special acest pager', specs: 'Specificații tehnice', materials: 'Documentație', loading: 'Se încarcă exponatul…', missing: 'Exponatul nu a fost găsit', missingDescription: 'Verificați linkul sau codul QR.', noExhibit: (id) => `Exponatul „${id}” nu a fost găsit. Verificați linkul sau codul QR.`, catalog: 'Catalogul nu a putut fi încărcat.', format: 'Format invalid al catalogului.', fetch: 'Catalogul nu a putut fi încărcat. Verificați data/exhibits.js.' }
};
const featureIcons = {
  // RU inside the speech bubble represents the pager's Cyrillic-language support.
  'message-ru': '<svg viewBox="0 0 36 36" aria-hidden="true"><path d="M7 6h22a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4H16l-8 6v-6H7a4 4 0 0 1-4-4V10a4 4 0 0 1 4-4z"/><text x="18" y="20.8" text-anchor="middle" font-size="12.5" font-weight="700" stroke="none" fill="currentColor" font-family="Arial, sans-serif">RU</text></svg>',
  // Clear diagonal bar over the receiver: no telephone calls.
  'no-calls': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.2 2.2z" fill="currentColor" stroke="none"/><path d="M3 21L21 3" stroke="#fffefa" stroke-width="3.4"/><path d="M3 21L21 3" stroke="currentColor" stroke-width="1.45"/></svg>',
  // Small, portable pager: the same object as the exhibit.
  'pager': '<svg viewBox="0 0 36 36" aria-hidden="true"><rect x="4.5" y="7" width="27" height="22" rx="5"/><rect x="8.8" y="11.5" width="18.4" height="10.5" rx="1.6"/><path d="M20 25.6h2m3 0h2"/></svg>'
};
function getPreferredLanguage() {
  const selected = new URLSearchParams(location.search).get('lang');
  if (languages.includes(selected)) return selected;
  try {
    const saved = localStorage.getItem('ritm-language');
    if (languages.includes(saved)) return saved;
  } catch { /* Some browsers disable storage; Russian remains the default. */ }
  return 'ru';
}
let currentLanguage = getPreferredLanguage();
let catalog = null;
let exhibit = null;
let loadError = null;
function localizedExhibit() {
  return currentLanguage === 'ru' ? exhibit : { ...exhibit, ...(exhibit.translations?.[currentLanguage] || {}) };
}
function renderTitle(item) {
  const h1 = byId('exhibit-title');
  const prefix = `${item.manufacturer} `;
  if (item.manufacturer && item.title.startsWith(prefix)) {
    h1.replaceChildren(document.createTextNode(item.manufacturer + ' '), node('span', '', item.title.slice(prefix.length)));
  } else h1.textContent = item.title;
}
function renderStory(paragraphs) {
  const target = byId('exhibit-story');
  target.replaceChildren();
  for (const paragraph of paragraphs || []) target.append(node('p', '', paragraph));
}
function renderFeatures(features) {
  const target = byId('exhibit-features');
  target.replaceChildren();
  for (const [index, feature] of (features || []).entries()) {
    const card = node('article', 'feature-card');
    const icon = node('span', 'feature-icon');
    icon.setAttribute('aria-hidden', 'true');
    const key = exhibit.features?.[index]?.icon || feature.icon || 'pager';
    icon.innerHTML = featureIcons[key] || featureIcons.pager;
    card.append(icon, node('h3', '', feature.title), node('p', '', feature.description || ''));
    target.append(card);
  }
}
function renderSpecs(specs) {
  const target = byId('exhibit-specifications');
  target.replaceChildren();
  for (const spec of specs || []) {
    const row = node('div', 'specs-row');
    row.append(node('dt', '', spec.name), node('dd', '', spec.value));
    target.append(row);
  }
}
// Links intentionally point to files that the museum has not provided yet.
function renderMaterials(materials) {
  const section = byId('exhibit-materials');
  const target = byId('materials-links');
  target.replaceChildren();
  const valid = (materials || []).filter((material) => safeUrl(material.href));
  section.hidden = valid.length === 0;
  for (const material of valid) {
    const link = node('a', 'material-link');
    link.href = safeUrl(material.href);
    link.target = '_blank';
    link.rel = 'noopener';
    link.append(node('span', '', material.label?.[currentLanguage] || material.label?.ru || ''));
    const icon = node('span', 'material-icon');
    icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML = '<svg viewBox="0 0 20 20"><path d="M5 15 15 5M6.5 5H15v8.5"/></svg>';
    link.append(icon);
    target.append(link);
  }
}
function showError(message) {
  byId('loading-state').hidden = true;
  byId('exhibit-page').hidden = true;
  byId('error-state').hidden = false;
  setText('error-description', message);
}
function updateInterface() {
  const words = ui[currentLanguage];
  document.documentElement.lang = currentLanguage;
  setText('skip-link', words.skip);
  byId('language-switcher').setAttribute('aria-label', words.aria);
  byId('mobile-language-select').setAttribute('aria-label', words.aria);
  byId('mobile-language-select').value = currentLanguage;
  setText('about-title', words.about);
  setText('features-title', words.features);
  setText('specs-title', words.specs);
  setText('materials-title', words.materials);
  byId('materials-links').setAttribute('aria-label', words.materials);
  setText('loading-state', words.loading);
  setText('error-title', words.missing);
  for (const button of document.querySelectorAll('[data-lang]')) {
    const active = button.dataset.lang === currentLanguage;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  }
}
function renderPage() {
  updateInterface();
  if (!exhibit) {
    if (loadError) showError(`${ui[currentLanguage].fetch} ${loadError}`);
    return;
  }
  const item = localizedExhibit();
  const museum = catalog?.museumName || 'RITM-Retro IT Museum Moldova';
  setText('museum-name', museum.startsWith('RITM-') ? museum.slice(5) : museum);
  setText('footer-museum', museum);
  renderTitle(item);
  setText('exhibit-summary', item.summary);
  const img = byId('hero-image');
  img.src = safeUrl(exhibit.heroImage) || '';
  img.alt = item.heroAlt || item.title;
  renderStory(item.story);
  renderFeatures(item.features);
  renderSpecs(item.specifications);
  renderMaterials(exhibit.materials);
  document.title = `${item.title} | ${museum}`;
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.content = `${item.title}: ${item.summary}`;
  byId('loading-state').hidden = true;
  byId('error-state').hidden = true;
  byId('exhibit-page').hidden = false;
}
function setLanguage(lang, selectedByUser = false) {
  if (!languages.includes(lang)) return;
  currentLanguage = lang;
  if (selectedByUser) {
    try { localStorage.setItem('ritm-language', lang); } catch { /* Optional preference. */ }
    try {
      const url = new URL(location.href);
      url.searchParams.set('lang', lang);
      history.replaceState(null, '', url);
    } catch { /* The page still switches languages if URL changes are restricted. */ }
  }
  renderPage();
}
function main() {
  for (const button of document.querySelectorAll('[data-lang]')) {
    button.addEventListener('click', () => setLanguage(button.dataset.lang, true));
  }
  byId('mobile-language-select').addEventListener('change', (event) => setLanguage(event.target.value, true));
  updateInterface();
  const id = new URLSearchParams(location.search).get('id') || 'motorola-advisor';
  try {
    const data = window.RITM_CATALOG;
    if (!data) throw new Error(ui[currentLanguage].catalog);
    if (!Array.isArray(data.exhibits)) throw new Error(ui[currentLanguage].format);
    catalog = data;
    exhibit = data.exhibits.find((item) => item.id === id);
    if (!exhibit) return showError(ui[currentLanguage].noExhibit(id));
    renderPage();
  } catch (err) {
    loadError = err.message;
    showError(`${ui[currentLanguage].fetch} ${err.message}`);
  }
}
main();
