import { enablePwa } from './pwa';
import { shared } from './shared-atlas';
import type { SavedPlace } from './data';
import type { CountryRecord } from './data';
import { enhanceFields, ratingField } from './fields';
import { createAmbient, soundscapes } from './ambient';

import '@fontsource-variable/manrope';
import '@fontsource/cormorant-garamond/cyrillic-500.css';
import '@fontsource/cormorant-garamond/latin-500.css';
import '@fontsource/cormorant-garamond/cyrillic-500-italic.css';
import '@fontsource/cormorant-garamond/latin-500-italic.css';
import './style.css';
import { countryCatalog, getCountry, searchCities, searchPlaces, createEmptyState } from './data';
import { icon } from './icons';
import { mountTrips } from './trips';
import { createJourneyPlayer } from './journey';
import { createMapView } from './map-view';
import './themes.css';

const root = document.querySelector<HTMLElement>('#app');
const ITEM = 'vmeste-atlas';
const DAY = 86400000;
const labels = { visited: 'Побывали', wish: 'Хотим', planned: 'В планах' };
const placeLabels = { me: 'Я', her: 'Партнёр', both: 'Вместе' };
const nav = [
  ['atlas', 'globe', 'Глобус'], ['trips', 'route', 'Маршруты'], ['wish', 'heart', 'Карта желаний'],
  ['memories', 'book', 'Воспоминания'], ['achievements', 'trophy', 'Достижения']
];

const escape = (value = '') => String(value).replace(/[&<>"']/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
const dateValue = (value) => value ? new Date(`${value}T00:00:00Z`).getTime() : NaN;
const today = () => dateValue(new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Moscow' }));
const daysUntil = value => Math.max(0, Math.ceil((dateValue(value) - today()) / DAY));
const daysTogether = value => Math.max(0, Math.floor((today() - dateValue(value)) / DAY));
const formatDate = (value, options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }) => Number.isFinite(dateValue(value)) ? new Intl.DateTimeFormat('ru-RU', { timeZone: 'UTC', ...options }).format(dateValue(value)) : 'Без даты';
const formatMoney = (value, currency = 'RUB') => new Intl.NumberFormat('ru-RU', { style: 'currency', currency, maximumFractionDigits: 0 }).format(Number(value) || 0);
const dayWord = (n) => n % 100 >= 11 && n % 100 <= 14 ? 'дней' : n % 10 === 1 ? 'день' : n % 10 >= 2 && n % 10 <= 4 ? 'дня' : 'дней';
const countryWord = (n) => n % 100 >= 11 && n % 100 <= 14 ? 'стран' : n % 10 === 1 ? 'страна' : n % 10 >= 2 && n % 10 <= 4 ? 'страны' : 'стран';
const roundButton = (name, text, action, extra = '') => `<button type="button" class="icon-btn ${extra}" data-action="${action}" title="${text}" aria-label="${text}">${icon(name, 18)}</button>`;
const safePhoto = (value = '') => /^(\/images\/[\w./-]+|https?:\/\/[^\s]+|data:image\/(?:jpeg|png|webp|gif);base64,[a-z\d+/=]+)$/i.test(value) ? escape(value) : '';
const readRequest = (request) => new Promise((resolve, reject) => {
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});
let database;
try {
  const request = indexedDB.open(ITEM, 1);
  request.onupgradeneeded = () => request.result.createObjectStore('atlas');
  database = await readRequest(request);
} catch {}
let state = createEmptyState();
try {
  const saved = database ? await readRequest(database.transaction('atlas').objectStore('atlas').get('state')) : JSON.parse(localStorage.getItem(ITEM) ?? 'null');
  if (saved) state = saved;
} catch {}
let filter = 'all';
let mood = state.mood || 'night';
let globe;
let foundCity;
let toastTimer;
const ambient = createAmbient();
let lastFocus;
let journey;
let mapView;
let theme = state.theme === 'light' || state.theme === 'dark' ? state.theme : document.documentElement.dataset.theme || 'dark';
const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function save() {
  try {
    if (database) {
      const transaction = database.transaction('atlas', 'readwrite');
      transaction.onabort = () => notify('Не удалось сохранить данные. Скачайте резервную копию в настройках.');
      transaction.objectStore('atlas').put(state, 'state');
    } else {
      localStorage.setItem(ITEM, JSON.stringify(state));
    }
  } catch {
    notify('Не удалось сохранить данные. Скачайте резервную копию в настройках.');
  }
}

function update(mutator) {
  const before = new Set(achievements().filter(item => item.done).map(item => item.id));
  mutator(state);
  save();
  render();
  const newBadge = achievements().find(item => item.done && !before.has(item.id));
  if (newBadge) setTimeout(() => notify(`Достижение открыто · ${newBadge.title}`, 'trophy'), 350);
  return state;
}
function notify(message, glyph = 'check') {
  const toast = root.querySelector('#toast');
  if (!toast) return;
  clearTimeout(toastTimer);
  toast.innerHTML = `${icon(glyph, 19)}<span>${escape(message)}</span>`;
  toast.classList.add('shown');
  toastTimer = setTimeout(() => toast.classList.remove('shown'), 3300);
}
function navItem([id, glyph, text]) {
  return `<button type="button" class="nav-item ${id === 'atlas' ? 'selected' : ''}" data-action="${id}" aria-label="${text}" ${id === 'atlas' ? 'aria-current="page"' : ''}>${icon(glyph, 19)}<span>${text}</span></button>`;
}

root.innerHTML = `
  <div class="app-shell">
    <button class="mobile-scrim" data-action="menu" aria-label="Закрыть меню"></button>
    <aside class="sidebar" id="sidebar">
      <button type="button" class="brand" data-action="atlas" aria-label="Вместе, главная">
        <span class="brand-mark">${icon('orbit', 27)}</span><span><strong>Вместе<span>.</span></strong><small>АТЛАС НА ДВОИХ</small></span>
      </button>
      <div class="sidebar-main">
        <div class="nav-label">НАШ МАЛЕНЬКИЙ МИР</div>
        <nav class="nav" aria-label="Разделы атласа">${nav.map(navItem).join('')}</nav>
      </div>
      <div class="sidebar-bottom">
        ${navItem(['settings', 'settings', 'Настройки'])}
        <button type="button" class="profile-card" data-action="settings" id="profile-card"></button>
      </div>
    </aside>
    <div class="main-shell">
      <header class="topbar">
        <div class="topbar-location">
          ${roundButton('menu', 'Открыть меню', 'menu', 'mobile-menu')}
          <span class="breadcrumb">Личный атлас <span></span> <strong>Обзор</strong></span>
        </div>
        <div class="topbar-actions">
          <button type="button" class="search-trigger" aria-label="Найти страну или город" data-action="search">${icon('search', 17)} <span>Найти страну или город</span><kbd>Ctrl K</kbd></button>
          <button class="btn theme-toggle" type="button" data-action="theme" aria-label="Включить светлую тему"></button>
        </div>
      </header>
      <main class="dashboard">
        <div class="hero-grid">
          <section id="map-panel" class="map-panel" aria-labelledby="map-heading">
            <div class="atlas-toolbar">
              <div class="atlas-title">${icon('globe', 23)}<h1 id="map-heading">Наш атлас</h1></div>
              <div class="atlas-actions">
                ${roundButton('search', 'Поиск на глобусе', 'search')}
                <button type="button" class="btn hero-primary" data-action="mark">${icon('plus', 18)} <span>Отметить страну</span></button>
                <button type="button" class="btn fullscreen-toggle" data-action="fullscreen" aria-label="Открыть глобус на весь экран" aria-pressed="false">${icon('expand', 18)}<span>На весь экран</span></button>
              </div>
            </div>
            <div class="globe-host" id="globe-host" aria-label="Интерактивный глобус"></div>
            <div class="map-header">
              <div id="filters" class="map-filters" aria-label="Слои глобуса"></div>
            </div>
            <div class="map-controls" aria-label="Управление глобусом">
              ${roundButton('plus', 'Приблизить глобус', 'zoom-in')}
              ${roundButton('minus', 'Отдалить глобус', 'zoom-out')}
              ${roundButton('locate', 'Вернуться к исходному виду', 'reset-globe')}
              <span class="map-control-divider"></span>
              ${roundButton('dice', 'Случайная страна', 'random')}
              ${roundButton('moon', 'Сменить освещение глобуса', 'mood', 'mood-btn')}
            </div>
            <div class="map-footer">
              <div id="map-legend" class="map-legend"></div>
              <p class="map-help">Потяните, чтобы вращать · Нажмите на страну</p>
            </div>
            <div id="journey-player"></div>
          </section>
        </div>
        <section class="stats-grid" id="stats" aria-label="Статистика путешествий"></section>
        <section class="overview-row">
          <section class="trip-panel" id="upcoming" aria-label="Следующая поездка"></section>
          <section class="memory-spotlight" id="memory-spotlight" aria-label="Воспоминание из путешествия"></section>
        </section>
        <section class="lower-section" aria-labelledby="recent-title">
          <div class="section-head"><div><div class="eyebrow">СЛЕДУЯ ЗА ЛЮБОПЫТСТВОМ</div><h2 id="recent-title">Дороги, которые зовут</h2></div><button class="btn btn-secondary" data-action="trips">Все маршруты ${icon('arrow', 17)}</button></div>
          <div class="recent-trips" id="recent-trips"></div>
        </section>
        <section class="wish-section" id="wish-section" aria-label="Страны мечты"></section>
        <footer class="atlas-footer"><span>Вместе. <em>Где бы мы ни были.</em></span><a class="texture-credit" href="https://www.solarsystemscope.com/textures/" target="_blank" rel="noopener noreferrer">Земля: Solar System Scope · CC BY 4.0</a><button type="button" class="text-btn install-app" data-install-app hidden>Установить на телефон</button><button class="text-btn" data-action="export">${icon('download', 15)} Сохранить наш атлас</button></footer>
      </main>
    </div>
  </div>
  <dialog class="dialog" id="dialog" aria-labelledby="dialog-title"></dialog>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>
  <input type="file" id="backup-file" accept="application/json,.json" hidden>
`;

const dialog = root.querySelector<HTMLDialogElement>('#dialog');
const globeHost = root.querySelector('#globe-host');
mapView = createMapView(root.querySelector('#map-panel'), {
  onChange(expanded) {
    const button = root.querySelector('.fullscreen-toggle');
    button.innerHTML = `${icon(expanded ? 'collapse' : 'expand', 18)}<span>${expanded ? 'Свернуть' : 'На весь экран'}</span>`;
    button.setAttribute('aria-label', expanded ? 'Выйти из полноэкранного режима' : 'Открыть глобус на весь экран');
    button.setAttribute('aria-pressed', String(expanded));
  }
});

function applyTheme() {
  document.documentElement.dataset.theme = theme;
  document.querySelector<HTMLMetaElement>('meta[name="theme-color"]').content = theme === 'dark' ? '#101b19' : '#f5f3ec';
  try { localStorage.setItem('vmeste-theme', theme); } catch {}
  const button = root.querySelector('.theme-toggle');
  button.innerHTML = `${icon(theme === 'dark' ? 'sun' : 'moon', 18)}<span>${theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}</span>`;
  button.setAttribute('aria-label', theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему');
}
function section(name) {
  for (const button of root.querySelectorAll<HTMLElement>('.nav-item')) {
    const selected = name === button.dataset.action;
    button.classList.toggle('selected', selected);
    if (selected) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  }
}

function openDialog({ title, body, wide, onMount }: { title: string; body: string; wide?: boolean; onMount?: (element: HTMLElement) => void }) {
  journey?.stop();
  if (!dialog.open) lastFocus = document.activeElement;
  dialog.className = `dialog ${wide ? 'dialog-wide' : ''}`;
  dialog.innerHTML = `<header class="dialog-header"><h2 id="dialog-title">${escape(title)}</h2>${roundButton('close', 'Закрыть', 'close-dialog')}</header><div class="dialog-body">${body}</div>`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  const content = dialog.querySelector<HTMLElement>('.dialog-body');
  enhanceFields(content);
  onMount?.(content);
  return content;
}
function closeDialog() {
  if (dialog.open) dialog.close();
}
dialog.addEventListener('close', () => { section('atlas'); lastFocus?.focus?.({ preventScroll: true }); });
dialog.addEventListener('pointerdown', (event) => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeDialog();
});

function activeTrip() {
  return state.tours.find(tour => tour.id === state.activeTourId)
    ?? [...state.tours].filter(tour => tour.status === 'planned').sort((a, b) => (a.startDate || '9999').localeCompare(b.startDate || '9999'))[0]
    ?? state.tours[0];
}
function routeFor(tour) {
  const groups = [];
  for (const stop of tour?.stops ?? []) {
    if (!Number.isFinite(stop.lat) || !Number.isFinite(stop.lng)) continue;
    const last = groups.at(-1);
    if (last?.lat === stop.lat && last?.lng === stop.lng) {
      last.lastDay = stop.day;
      last.visited ||= stop.visited;
    } else groups.push({ ...stop, tripId: tour.id, lastDay: stop.day, photo: stop.photos?.[0]?.src || tour.cover });
  }
  return groups.map((point, index) => ({ ...point, index: index + 1, number: index + 1, label: point.name }));
}
function selectTour(id) {
  if (state.activeTourId === id) return;
  journey?.stop();
  foundCity = null;
  update(current => { current.activeTourId = id; });
  const first = routeFor(activeTrip())[0];
  if (first) globe?.focus(first.lat, first.lng);
}
function focusPoint(point) {
  if (!Number.isFinite(point.lat) || !Number.isFinite(point.lng)) return;
  globe?.focus(point.lat, point.lng);
  root.querySelector('#map-panel').scrollIntoView({ block: 'nearest', behavior: prefersReducedMotion.matches ? 'instant' : 'smooth' });
}
function pointDialog(point) {
  const trip = state.tours.find(item => item.id === point.tripId);
  const country = getCountry(point.code || point.country);
  const cover = safePhoto(point.photo);
  openDialog({ title: point.name, body: `
    ${cover ? `<img class="point-photo" src="${cover}" alt="${escape(point.name)}">` : ''}
    <p class="dialog-intro">${escape(country?.name || '')} ${point.day ? '· День ' + point.day : ''}</p>
    ${point.description ? `<p>${escape(point.description)}</p>` : ''}
    <div class="dialog-actions">
      ${country ? `<button class="btn btn-secondary" data-country="${country.code}">${icon('mapPin', 17)} Страна</button>` : ''}
      ${trip ? `<button class="btn btn-primary" data-trip-id="${escape(trip.id)}">Открыть маршрут ${icon('arrow', 17)}</button>` : ''}
    </div>` });
}
const trips = mountTrips(root, {
  getState: () => state, update, openDialog, closeDialog, focusPoint, selectTour, notify, escape,
  formatDate, formatMoney, citySearch: searchCities
});
journey = createJourneyPlayer(root.querySelector('#journey-player'), {
  getTour: activeTrip, focusPoint, notify, escape, formatDate
});

function avatar(name, person, size = '') {
  return `<span class="avatar avatar-${person} ${size}" title="${escape(name)}">${escape(name.trim().slice(0, 1).toUpperCase() || '•')}</span>`;
}
function visited() {
  return Object.values(state.countries).filter(item => item.status === 'visited');
}
function tripPanel(tour) {
  if (!tour) return `<div class="trip-panel-header"><span>${icon('plane', 17)} СЛЕДУЮЩАЯ ПОЕЗДКА</span></div><div class="empty-trip"><span class="empty-icon">${icon('route', 26)}</span><h2>Куда едем?</h2><p>Добавьте города и даты, чтобы увидеть маршрут на глобусе.</p><button type="button" class="btn btn-primary" data-action="new-trip">${icon('plus', 18)} Создать маршрут</button></div>`;
  const points = routeFor(tour);
  const cover = safePhoto(tour.cover);
  const length = tour.startDate && tour.endDate ? Math.max(1, Math.round((dateValue(tour.endDate) - dateValue(tour.startDate)) / DAY) + 1) : 0;
  const country = getCountry(points[0]?.code || points[0]?.country);
  const countdown = daysUntil(tour.startDate);
  const title = tour.status === 'planned' ? 'СЛЕДУЮЩАЯ ПОЕЗДКА' : 'ВЫБРАННЫЙ МАРШРУТ';
  const status = { planned: 'Запланировано', completed: 'Пройдено', dream: 'Мечта' }[tour.status];
  return `
    <div class="trip-panel-header"><span>${icon('plane', 17)} ${title}</span>${roundButton('chevron', 'Все маршруты', 'trips')}</div>
    <button type="button" class="trip-cover" data-trip-id="${escape(tour.id)}">
      ${cover ? `<img src="${cover}" alt="">` : ''}
      <span class="trip-shade"></span><span class="status-pill ${escape(tour.status)}"><i></i>${status}</span>
      <span class="trip-cover-text"><span>${country ? escape(country.flag + '  ' + country.name) : ''}</span><strong>${escape(tour.title)}</strong></span>
    </button>
    <div class="trip-meta">
      <span>${icon('calendar', 16)} ${formatDate(tour.startDate)}${tour.endDate ? ' – ' + formatDate(tour.endDate) : ''}</span>
      ${length ? `<span class="meta-dot"></span><span>${length} ${dayWord(length)}</span>` : ''}
    </div>
    ${points.length ? `<div class="trip-stops">${points.slice(0, 3).map((point, idx) => `
      <button type="button" class="trip-stop" title="Показать на глобусе" data-stop="${idx}"><span class="stop-dot ${point.visited ? 'visited' : ''}"></span><strong>${escape(point.name)}</strong><small>${point.day === point.lastDay ? 'День ' + point.day : 'Дни ' + point.day + '–' + point.lastDay}</small></button>
    `).join('')}${points.length > 3 ? `<span class="more-stops">Ещё ${points.length - 3}</span>` : ''}</div>` : ''}
    <div class="trip-actions"><button type="button" class="btn trip-open" data-trip-id="${escape(tour.id)}">Открыть маршрут ${icon('arrow', 17)}</button><button type="button" class="btn replay-btn" data-action="play-route" title="Пролёт по маршруту">${icon('plane', 17)} Пролететь</button></div>
    ${tour.status === 'planned' && countdown > 0 ? `<p class="trip-count"><span>До поездки</span><b>${countdown} <small>${dayWord(countdown)}</small></b></p>` : ''}
  `;
}
function statsCard(glyph, label, value, next, variant, extra = '') {
  return `<article class="stat-card ${variant}"><div class="stat-top"><span class="stat-icon">${icon(glyph, 19)}</span><span>${label}</span></div><div class="stat-value">${value}</div><div class="stat-detail">${next}</div>${extra}</article>`;
}
function renderJournal() {
  const memories = Object.entries(state.countries).flatMap(([code, record]) =>
    (record.memories || []).map(memory => ({ ...memory, country: getCountry(code) }))
  ).filter(memory => memory.country).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const memory = memories[0];
  const image = safePhoto(memory?.photos?.[0]?.src);
  root.querySelector('#memory-spotlight').innerHTML = memory ? `
    <div class="eyebrow">ОСТАЁТСЯ С НАМИ</div>
    <button class="polaroid" data-action="memories" aria-label="Открыть воспоминания">
      ${image ? `<img src="${image}" alt="${escape(memory.photos[0].caption || memory.title)}" loading="lazy">` : `<span class="polaroid-blank">${icon('book', 48)}</span>`}
      <span>${escape(memory.city || memory.country.name)} <small>${formatDate(memory.date)}</small></span>
    </button>
    <div class="spotlight-copy"><h2>${escape(memory.title)}</h2><p>${escape(memory.text || 'Место, которое хочется запомнить.')}</p><button class="text-btn" data-action="memories">Открыть дневник ${icon('arrow', 16)}</button></div>
  ` : `<div class="eyebrow">ОСТАЁТСЯ С НАМИ</div><div class="empty-memory">${icon('book', 33)}<h2>У каждого места<br>будет своя история.</h2><p>Сохраните первое воспоминание о вашей поездке.</p><button class="btn btn-secondary" data-action="mark">${icon('plus', 16)} Добавить воспоминание</button></div>`;
  const wishes = Object.entries(state.countries).filter(([, record]) => record.status === 'wish').map(([code]) => getCountry(code)).filter(Boolean);
  root.querySelector('#wish-section').innerHTML = `
    <div class="section-head"><div><div class="eyebrow">СНАЧАЛА БЫЛА МЕЧТА</div><h2>Когда-нибудь мы будем здесь</h2></div><button class="text-btn" data-action="wish">Карта желаний ${icon('arrow', 17)}</button></div>
    <div class="wish-cards">${wishes.slice(0, 3).map(country => `<button class="wish-card" data-country="${country.code}"><span class="wish-flag">${country.flag}</span><span><strong>${escape(country.name)}</strong><small>${Math.abs(country.lat).toFixed(1)}° ${country.lat >= 0 ? 'N' : 'S'} &nbsp; ${Math.abs(country.lng).toFixed(1)}° ${country.lng >= 0 ? 'E' : 'W'}</small></span>${icon('arrow', 20)}</button>`).join('')}<button class="wish-add" data-action="wish">${icon('plus', 23)} Ещё одна мечта</button></div>`;
}
function render() {
  const { profile } = state;
  root.style.setProperty('--me-color', profile.meColor || '#77dbce');
  root.style.setProperty('--her-color', profile.herColor || '#ff987c');
  root.querySelector('#profile-card').innerHTML = `<div class="avatar-stack">${avatar(profile.me, 'me')}${avatar(profile.her, 'her')}</div><div><strong>${escape(profile.me)} и ${escape(profile.her)}</strong><small>${profile.since ? `${daysTogether(profile.since)} ${dayWord(daysTogether(profile.since))} вместе` : 'Ваш атлас'}</small></div>${icon('chevron', 14)}`;
  const filterLabels = [['all', 'Все'], ['both', 'Вместе'], ['me', profile.me], ['her', profile.her], ['wish', 'Хотим'], ['planned', 'План']];
  root.querySelector('#filters').innerHTML = filterLabels.map(([key, label]) => `<button type="button" data-filter="${key}" aria-pressed="${filter === key}" class="${filter === key ? 'active' : ''}">${escape(label)}</button>`).join('');
  root.querySelector('#map-legend').innerHTML = `<button data-filter="both"><i class="both-dot"></i>Вместе</button><button data-filter="me"><i class="me-dot"></i>${escape(profile.me)}</button><button data-filter="her"><i class="her-dot"></i>${escape(profile.her)}</button><button data-filter="wish"><i class="wish-dot"></i>Хотим</button><button data-filter="planned"><i class="planned-dot"></i>В плане</button>`;
  root.querySelector('.mood-btn').innerHTML = icon(mood === 'night' ? 'moon' : 'sun', 18);
  root.querySelector('.mood-btn').setAttribute('aria-pressed', String(mood === 'day'));
  const tour = activeTrip();
  const countries = visited();
  const jointly = countries.filter(item => item.who === 'both').length;
  const me = countries.filter(item => item.who !== 'her').length;
  const her = countries.filter(item => item.who !== 'me').length;
  const percent = +(100 * countries.length / countryCatalog.length).toFixed(1);
  root.querySelector('#upcoming').innerHTML = tripPanel(tour);
  root.querySelector('#stats').innerHTML = [
    statsCard('heart', 'Вместе посетили', `${jointly} <small>${countryWord(jointly)}</small>`, 'Совместные путешествия', 'stat-coral'),
    statsCard('users', 'Личный счёт', `<span class="me-value">${me}</span><span class="stat-slash">/</span><span class="her-value">${her}</span>`, `${avatar(profile.me, 'me', 'small')} ${escape(profile.me)} <span class="detail-divider"></span> ${avatar(profile.her, 'her', 'small')} ${escape(profile.her)}`, 'stat-teal'),
    statsCard('globe', 'Открыто мира', `${percent.toLocaleString('ru-RU')}<small>%</small>`, `${countries.length} из ${countryCatalog.length} стран и территорий`, 'stat-purple', `<div class="stat-progress"><span style="width:${percent}%"></span></div>`)
  ].join('');
  root.querySelector('#recent-trips').innerHTML = state.tours.length ? state.tours.slice(0, 3).map(trips.card).join('') : `<button type="button" class="add-trip-card" data-action="new-trip">${icon('plus', 22)} Добавить первый маршрут</button>`;
  renderJournal();
  if (globe) {
    const route = routeFor(tour);
    const points = Object.values(state.countries).flatMap(record => (record.memories ?? []).filter(memory => Number.isFinite(memory.lat) && Number.isFinite(memory.lng)).map(memory => ({ ...memory, name: memory.city || memory.title, photo: memory.photos?.[0]?.src, visited: true })));
    const attractions = (tour?.stops ?? []).flatMap(stop => (stop.attractions ?? []).filter(item => item.visited && Number.isFinite(item.lat) && Number.isFinite(item.lng)).map(item => ({ ...item, tripId: tour.id, code: stop.code, day: stop.day, photo: stop.photos?.[0]?.src })));
    globe.setData({ countries: state.countries, points: [...points, ...attractions, ...(foundCity ? [foundCity] : [])], route, filter, colors: { me: profile.meColor, her: profile.herColor } });
    globe.setMood?.(mood);
  }
}


function placeRows(items) {
  if (!items.length) return '<p class="blank-note">Совпадений нет. Попробуйте другое название.</p>';
  return items.map(item => `
    <button type="button" class="place-row" data-place="${escape(item.kind === 'city' ? item.id : item.code)}" data-kind="${item.kind}" >
      <span class="place-flag">${item.kind === 'city' ? icon('mapPin', 20) : item.flag}</span>
      <span><b>${escape(item.name)}</b><small>${item.kind === 'city' ? escape(getCountry(item.country)?.name || '') : 'Страна или территория'}</small></span>${icon('chevron', 17)}
    </button>`).join('');
}

function searchDialog(mark = false) {
  const resultsFor = (query) => (mark ? searchPlaces(query).filter(item => item.kind === 'country') : searchPlaces(query)).slice(0, 18);
  openDialog({ title: mark ? 'Отметить страну' : 'Поиск по атласу',
    body: `<label class="dialog-search">${icon('search', 20)}<input type="search" placeholder="Например, Турция или Тбилиси" aria-label="Название страны или города" autocomplete="off"></label><div class="place-results"></div>`,
    onMount(content) {
      const input = content.querySelector('input');
      const results = content.querySelector('.place-results');
      const paint = () => { results.innerHTML = placeRows(resultsFor(input.value.trim())); };
      paint();
      input.addEventListener('input', paint);
      input.addEventListener('keydown', event => {
        if (event.key === 'Enter') results.querySelector('button')?.click();
      });
      queueMicrotask(() => input.focus());
    }
  });
}
function countryDialog(countryInput) {
  const country = getCountry(countryInput?.code || countryInput) || countryInput;
  if (!country?.code) return;
  const current = state.countries[country.code];
  const photos = current?.memories ?? [];
  const who = current?.who || 'both';
  const status = current?.status || 'visited';
  const options = Object.entries(labels).map(([value, name]) => `<label><input type="radio" name="status" value="${value}" ${value === status ? 'checked' : ''}><span>${name}</span></label>`).join('');
  const names = [['both', 'Вместе'], ['me', state.profile.me], ['her', state.profile.her]];
  openDialog({ title: `${country.flag || ''} ${country.name}`, body: `
    <form id="country-form" class="stack-form">
      <fieldset><legend>Статус страны</legend><div class="segmented">${options}</div></fieldset>
      <fieldset><legend>Кто именно</legend><div class="segmented">${names.map(([value, name]) => `<label><input type="radio" name="who" value="${value}" ${value === who ? 'checked' : ''}><span>${escape(name)}</span></label>`).join('')}</div></fieldset>
      <div class="dialog-actions left">
        <button type="submit" class="btn btn-primary">${icon('check', 17)} Сохранить отметку</button>
        ${current?.status ? `<button type="button" class="btn btn-quiet" data-unmark="${country.code}">Снять отметку</button>` : ''}
      </div>
    </form>
    <div class="dialog-separator"></div>
    <div class="inline-heading"><h3>Воспоминания</h3><button type="button" class="btn btn-secondary" data-new-memory="${country.code}">${icon('plus', 16)} Добавить</button></div>
    ${photos.length ? photos.map(memory => memoryCard(memory, country)).join('') : '<p class="blank-note">Добавьте фото или короткую историю об этом месте.</p>'}`,
    onMount(content) {
      content.querySelector('form').addEventListener('submit', event => {
        event.preventDefault();
        const data = new FormData(event.currentTarget as HTMLFormElement);
        update(currentState => {
          currentState.countries[country.code] = { ...currentState.countries[country.code], status: data.get('status'), who: data.get('who'), memories: photos };
        });
        chime();
        notify('Отметка сохранена');
        closeDialog();
      });
    }
  });
}
function memoryCard(memory, country) {
  const cover = safePhoto(memory.photos?.[0]?.src);
  return `<article class="memory-card">
    ${cover ? `<button class="memory-photo" data-memory-photos="${escape(memory.id)}" data-country-code="${country.code}" aria-label="Открыть фотографии"><img loading="lazy" alt="${escape(memory.photos[0].caption || memory.title)}" src="${cover}"></button>` : ''}
    <div class="memory-copy">
      <div class="memory-meta">${country.flag} ${escape(memory.city || country.name)} ${memory.date ? ' · ' + formatDate(memory.date, { dateStyle: 'long' }) : ''}</div>
      <h3>${escape(memory.title)}</h3><p>${escape(memory.text || '')}</p>
      ${memory.rating ? `<span class="memory-rating" aria-label="Оценка ${memory.rating} из 5">${'★'.repeat(Math.min(5, memory.rating))}</span>` : ''}
      <button class="text-btn" data-edit-memory="${escape(memory.id)}" data-country-code="${country.code}">Изменить</button>
    </div>
  </article>`;
}
function memoriesDialog() {
  const entries = Object.entries(state.countries).flatMap(([code, record]) => (record.memories ?? []).map(memory => [memory, getCountry(code)] as const)).filter(([, country]) => country).sort(([first], [second]) => (second.date || '').localeCompare(first.date || ''));
  openDialog({ title: 'Воспоминания', wide: true, body: `
    <div class="inline-heading"><p class="dialog-intro">Фото и истории из поездок.</p><button type="button" class="btn btn-primary" data-action="mark">${icon('plus', 17)} Выбрать страну</button></div>
    <div class="memory-grid">${entries.length ? entries.map(([memory, country]) => memoryCard(memory, country)).join('') : '<p class="blank-note">Здесь появятся ваши первые воспоминания.</p>'}</div>` });
}
async function imageToData(file) {
  const bitmap = await createImageBitmap(file);
  try {
    const ratio = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
    canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.82);
  } finally { bitmap.close(); }
}
function editMemory(code, id) {
  const country = getCountry(code);
  if (!country) return;
  const old = state.countries[code]?.memories?.find(item => item.id === id);
  let photos = [...(old?.photos ?? [])];
  openDialog({ title: old ? 'Изменить воспоминание' : 'Новое воспоминание', body: `
    <form class="stack-form">
      <p class="dialog-intro">${country.flag} ${escape(country.name)}</p>
      <label>Название<input name="title" required maxlength="100" value="${escape(old?.title || '')}"></label>
      <div class="form-grid"><label>Город<input name="city" list="memory-cities" maxlength="90" value="${escape(old?.city || '')}"><datalist id="memory-cities"></datalist></label><label>Дата<input name="date" type="date" value="${escape(old?.date || '')}"></label></div>
      <label>История<textarea name="text" rows="4" maxlength="3000">${escape(old?.text || '')}</textarea></label>
      ${ratingField(old?.rating || 0)}
      <label class="file-box">${icon('image', 18)} Добавить фотографии<input name="photos" type="file" accept="image/*" multiple></label>
      <div class="memory-previews"></div>
      <div class="dialog-actions left"><button type="submit" class="btn btn-primary">Сохранить</button><button type="button" class="btn btn-secondary" data-country="${code}">Назад</button>${old ? '<button type="button" class="btn btn-quiet" data-remove-memory>Удалить</button>' : ''}</div>
    </form>`, onMount(content) {
      const form = content.querySelector('form');
      const refreshPreviews = () => {
        content.querySelector('.memory-previews').innerHTML = photos.map((photo, index) => `<div><img src="${safePhoto(photo.src)}" alt=""><label class="visually-hidden" for="caption-${index}">Подпись к фото ${index + 1}</label><input id="caption-${index}" data-caption="${index}" placeholder="Подпись" value="${escape(photo.caption || '')}"><button type="button" class="text-btn" data-remove-photo="${index}">Убрать</button></div>`).join('');
      };
      refreshPreviews();
      (form.elements.namedItem('city') as HTMLInputElement).addEventListener('input', () => {
        const cities = searchCities((form.elements.namedItem('city') as HTMLInputElement).value).filter(item => item.country === code);
        content.querySelector('datalist').innerHTML = cities.slice(0, 12).map(item => `<option value="${escape(item.name)}"></option>`).join('');
      });
      form.addEventListener('input', event => {
        const input = event.target as HTMLInputElement;
        if (input.matches('[data-caption]')) photos[Number(input.dataset.caption)].caption = input.value;
      });
      form.addEventListener('click', event => {
        const remove = (event.target as Element).closest<HTMLElement>('[data-remove-photo]');
        if (!remove) return;
        photos.splice(Number(remove.dataset.removePhoto), 1);
        refreshPreviews();
      });
      (form.elements.namedItem('photos') as HTMLInputElement).addEventListener('change', async () => {
        const submit = form.querySelector<HTMLButtonElement>('[type="submit"]');
        submit.disabled = true;
        for (const file of (form.elements.namedItem('photos') as HTMLInputElement).files) {
          try { photos.push({ src: await imageToData(file), caption: '' }); } catch { notify('Не удалось открыть файл ' + file.name); }
        }
        (form.elements.namedItem('photos') as HTMLInputElement).value = '';
        submit.disabled = false;
        refreshPreviews();
      });
      content.querySelector('[data-remove-memory]')?.addEventListener('click', () => {
        update(data => { data.countries[code].memories = data.countries[code].memories.filter(memory => memory.id !== id); });
        countryDialog(country);
      });
      form.addEventListener('submit', event => {
        event.preventDefault();
        const data = new FormData(form);
        const cityName = String(data.get('city')).trim();
        const city = cityName && searchCities(cityName).find(item => item.country === code && item.name.toLowerCase() === cityName.toLowerCase());
        const memory = { id: id || crypto.randomUUID(), title: String(data.get('title')).trim(), text: data.get('text'), date: data.get('date'), city: cityName, lat: city?.lat ?? country.lat, lng: city?.lng ?? country.lng, rating: +data.get('rating'), photos };
        if (!memory.title) return;
        update(current => {
          const record = current.countries[code] ??= { status: 'visited', who: 'both', memories: [] };
          record.memories = [...(record.memories ?? []).filter(item => item.id !== id), memory];
        });
        countryDialog(country);
        notify('Воспоминание сохранено');
      });
    }
  });
}
function cloudDialog() {
  openDialog({ title: 'Общие атласы', body: '<div id="cloud-content" aria-live="polite">Подключаемся…</div>', onMount(content) {
    const view = content.querySelector<HTMLElement>('#cloud-content');
    let email = '';
    let pendingEmail = '';
    let inviteCode = '';
    const button = (label: string) => `<button class="btn btn-primary" type="submit">${label}</button>`;
    const field = (label: string, name: string, attributes = '') =>
      `<label>${label}<input name="${name}" required ${attributes}></label>`;
    const form = (action: string, fields: string, label: string) =>
      `<form class="stack-form cloud-form" data-cloud="${action}">${fields}<div>${button(label)}</div></form>`;

    async function paint() {
      if (!view.isConnected) return;
      if (!shared.configured) {
        view.innerHTML = '<p class="dialog-intro">Для подключения нужен проект Supabase, настроенный для приложения.</p>' +
          form('configure', field('URL проекта', 'url', 'type="url"') + field('Публичный ключ', 'key', 'autocomplete="off"'), 'Подключить');
      } else if (!email) {
        view.innerHTML = form('send', field('Электронная почта', 'email', `type="email" autocomplete="email" value="${escape(pendingEmail)}"`),
          pendingEmail ? 'Отправить новый код' : 'Получить код') +
          (pendingEmail ? form('verify', `<p class="dialog-intro">Письмо отправлено на ${escape(pendingEmail)}.</p>` +
          field('Код из письма', 'token', 'inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6,10}"'), 'Войти') : '');
      } else {
        const atlases = await shared.atlases();
        if (!view.isConnected) return;
        const active = atlases.find(item => item.id === shared.selected);
        view.innerHTML = `<p class="dialog-intro">${escape(email)}</p>
          ${form('choose', `<label>Атлас<select name="atlas">
            <option value="">На этом устройстве</option>
            ${atlases.map(atlas => `<option value="${escape(atlas.id)}" ${active?.id === atlas.id ? 'selected' : ''}>${escape(atlas.name)}</option>`).join('')}
          </select></label>`, 'Открыть места')}
          ${form('create', field('Название нового атласа', 'name', 'maxlength="80"'), 'Создать атлас')}
          ${form('join', field('Код приглашения', 'token', 'maxlength="36"'), 'Принять приглашение')}
          ${active ? form('invite', field(`Почта приглашённого · ${escape(active.name)}`, 'email', 'type="email"'), 'Создать приглашение') : ''}
          ${inviteCode ? `<label class="cloud-code">Передайте этот код приглашённому<input readonly value="${escape(inviteCode)}"></label><p class="blank-note">Код действует 48 часов и привязан к указанной почте.</p>` : ''}
          <form data-cloud="logout"><button type="submit" class="btn btn-secondary">Выйти</button></form>`;
      }
      view.insertAdjacentHTML('beforeend', '<p class="blank-note cloud-status" role="status"></p>');
    }
    const showError = (error: unknown) => {
      if (!view.isConnected) return;
      const status = view.querySelector('.cloud-status');
      const message = 'Не удалось выполнить действие. ' + cloudError(error);
      if (status) status.textContent = message;
      else view.textContent = message;
    };
    void (async () => {
      if (shared.configured) email = await shared.email();
      await paint();
    })().catch(showError);

    view.addEventListener('submit', async event => {
      event.preventDefault();
      const target = event.target as HTMLFormElement;
      const fields = new FormData(target);
      const value = (key: string) => String(fields.get(key) ?? '').trim();
      const controls = Array.from(view.querySelectorAll<HTMLButtonElement>('button'));
      controls.forEach(control => { control.disabled = true; });
      try {
        switch (target.dataset.cloud) {
          case 'configure': shared.configure(value('url'), value('key')); break;
          case 'send': await shared.requestCode(value('email')); pendingEmail = value('email'); break;
          case 'verify': await shared.verify(pendingEmail, value('token')); email = await shared.email(); break;
          case 'choose': shared.select(value('atlas')); if (view.isConnected) savedPlacesDialog(); return;
          case 'create': await shared.create(value('name')); inviteCode = ''; break;
          case 'join': await shared.join(value('token')); inviteCode = ''; break;
          case 'invite': inviteCode = await shared.invite(shared.selected, value('email')); break;
          case 'logout': await shared.logout(); email = ''; pendingEmail = ''; inviteCode = ''; break;
        }
        await paint();
      } catch (error) {
        showError(error);
      } finally {
        controls.forEach(control => { control.disabled = false; });
      }
    });
  } });
}

function cloudError(error: unknown) {
  if (typeof error === 'object' && error && 'message' in error) {
    const message = String(error.message);
    if (message.includes('Only the atlas owner')) return 'Приглашения создаёт владелец атласа.';
    if (message.includes('Invite invalid')) return 'Код истёк, уже использован или выписан на другую почту.';
    return message;
  }
  return 'Проверьте подключение и повторите попытку.';
}

function savedPlacesDialog() {
  const atlas = shared.selected;
  let places = atlas ? [] : state.savedPlaces ?? [];
  const cards = (items: SavedPlace[]) => items.length ? `<div class="saved-places-grid">${items.map(place => `
      <article class="saved-place">
        <img src="${safePhoto(place.photo)}" alt="" loading="lazy">
        <div class="saved-place-copy">
          <h3>${escape(place.title)}</h3>
          ${place.location ? `<small>${escape(place.location)}</small>` : ''}
          ${place.note ? `<p>${escape(place.note)}</p>` : ''}
          <button type="button" class="text-btn" data-edit-saved-place="${escape(place.id)}">Изменить</button>
        </div>
      </article>`).join('')}</div>` : '<p class="blank-note">Пока здесь нет сохранённых мест.</p>';
  openDialog({ title: 'Места для посещения' , wide: true, body: `
    <div class="inline-heading"><p class="dialog-intro">Сохраните места, которые хотите увидеть.</p>
    <button type="button" class="btn btn-primary" data-action="add-saved-place">${icon('plus', 16)} Добавить место</button></div>
    <div class="dialog-actions left"><button type="button" class="btn btn-secondary" data-action="cloud">Общие атласы</button>
    ${atlas ? '<button type="button" class="btn btn-secondary" data-refresh-places>Обновить</button>' : ''}</div>
    <p class="blank-note" data-cloud-state role="status">${atlas ? 'Загрузка общего атласа…' : 'На этом устройстве'}</p>
    <div data-place-cards>${atlas ? '' : cards(places)}</div>
    <div class="dialog-actions left"><button type="button" class="btn btn-secondary" data-action="wish">Карта желаний</button></div>`,
    onMount(content) {
      const status = content.querySelector('[data-cloud-state]');
      const list = content.querySelector('[data-place-cards]');
      let rendering = '';
      let loading = false;
      let atlasName = 'Общий атлас';
      async function refresh() {
        if (!atlas || loading || !content.isConnected || !dialog.open) return;
        loading = true;
        try {
          const next = await shared.places(atlas);
          if (!content.isConnected || !dialog.open) return;
          const signature = JSON.stringify(next);
          if (signature !== rendering) {
            places = next;
            list.innerHTML = cards(places);
            rendering = signature;
          }
          status.textContent = atlasName;
        } catch (error) {
          status.textContent = cloudError(error);
        } finally { loading = false; }
      }
      if (atlas) {
        void shared.atlases().then(items => {
          atlasName = items.find(item => item.id === atlas)?.name ?? atlasName;
          return refresh();
        }).catch(error => { status.textContent = cloudError(error); });
        const timer = window.setInterval(() => {
          if (!content.isConnected || !dialog.open) window.clearInterval(timer);
          else void refresh();
        }, 8000);
      }
      content.addEventListener('click', event => {
        const target = event.target as Element;
        const button = target.closest<HTMLElement>('[data-edit-saved-place]');
        if (button) editSavedPlace(places.find(place => place.id === button.dataset.editSavedPlace));
        if (target.closest('[data-refresh-places]')) void refresh();
      });
    }
  });
}

function editSavedPlace(existing?: SavedPlace) {
  const atlas = shared.selected;
  openDialog({ title: existing ? 'Изменить место' : 'Добавить место', body: `
    <form class="stack-form">
      <label>Название<input name="title" required maxlength="100" value="${escape(existing?.title ?? '')}"></label>
      <label>Город или страна<input name="location" maxlength="100" value="${escape(existing?.location ?? '')}"></label>
      <label>Заметка<textarea name="note" rows="3" maxlength="1000">${escape(existing?.note ?? '')}</textarea></label>
      <label class="file-box">${icon('upload', 18)} ${existing ? 'Заменить фото' : 'Выбрать фото'}<input name="photo" type="file" accept="image/*" ${existing ? '' : 'required'}></label>
      <img class="saved-place-preview" alt="Предпросмотр фото" ${existing ? `src="${safePhoto(existing.photo)}"` : 'hidden'}>
      <p class="blank-note" role="status"></p>
      <div class="dialog-actions">
        ${existing ? '<button type="button" class="btn btn-quiet" data-remove-place>Удалить</button>' : ''}
        <button type="button" class="btn btn-secondary" data-action="saved-places">Назад</button>
        <button type="submit" class="btn btn-primary">Сохранить</button>
      </div>
    </form>`, onMount(content) {
      const form = content.querySelector('form');
      const picker = form.querySelector<HTMLInputElement>('[type=file]');
      const preview = form.querySelector('img');
      const status = form.querySelector('[role=status]');
      const submit = form.querySelector<HTMLButtonElement>('[type=submit]');
      let photo = existing?.photo ?? '';
      let reading = 0;
      picker.addEventListener('change', async () => {
        const request = ++reading;
        const file = picker.files?.[0];
        if (!file) return;
        submit.disabled = true;
        status.textContent = '';
        try {
          const image = await imageToData(file);
          if (request !== reading) return;
          photo = image;
          preview.src = photo;
          preview.hidden = false;
        } catch {
          if (request !== reading) return;
          picker.value = '';
          status.textContent = 'Не удалось открыть фото. Попробуйте JPG, PNG или WebP.';
        } finally {
          if (request === reading) submit.disabled = false;
        }
      });
      form.addEventListener('submit', async event => {
        event.preventDefault();
        const fields = new FormData(form);
        const title = String(fields.get('title')).trim();
        if (!title || !photo || submit.disabled) {
          status.textContent = 'Укажите название и добавьте фото.';
          return;
        }
        const place = { id: existing?.id ?? crypto.randomUUID(), title, location: String(fields.get('location')).trim(), note: String(fields.get('note')).trim(), photo };
        submit.disabled = true;
        try {
          if (atlas) await shared.save(atlas, place, Boolean(existing));
          else update(data => {
          const list = data.savedPlaces ?? [];
          data.savedPlaces = existing ? list.map(item => item.id === existing.id ? place : item) : [place, ...list];
        });
          if (content.isConnected && dialog.open) savedPlacesDialog();
          notify('Место сохранено');
        } catch (error) {
          status.textContent = cloudError(error);
        } finally { submit.disabled = false; }
      });
      content.querySelector('[data-remove-place]')?.addEventListener('click', () => {
        openDialog({ title: 'Удалить место?', body: `
          <p class="dialog-intro">${escape(existing.title)}</p>
          <div class="dialog-actions">
            <button type="button" class="btn btn-secondary" data-action="saved-places">Отмена</button>
            <button type="button" class="btn btn-quiet" data-confirm-remove-place>Удалить</button>
          </div>`, onMount(confirm) {
            confirm.querySelector<HTMLButtonElement>('[data-confirm-remove-place]').addEventListener('click', async event => {
              const trigger = event.currentTarget as HTMLButtonElement;
              trigger.disabled = true;
              try {
                if (atlas) await shared.remove(atlas, existing.id);
                else update(data => { data.savedPlaces = data.savedPlaces.filter(item => item.id !== existing.id); });
                if (confirm.isConnected && dialog.open) savedPlacesDialog();
                notify('Место удалено');
              } catch (error) {
                notify(cloudError(error));
                trigger.disabled = false;
              }
            });
          }
        });
      });
    }
  });
}

function wishDialog() {
  const places = Object.entries(state.countries).filter(([, item]) => item.status === 'wish' || item.status === 'planned').map(([code, record]) => ({ ...getCountry(code), ...record })).filter(item => item.code);
  openDialog({ title: 'Карта желаний', body: `
    <div class="dialog-actions left"><button type="button" class="btn btn-secondary" data-action="saved-places">Места для посещения</button></div>
    <p class="dialog-intro">Найдите страну и перетащите её в список желаний или нажмите кнопку добавления.</p>
    <div class="wish-drop" id="wish-drop">${icon('heart', 22)}<span>Перетащите страну сюда</span></div>
    <label class="dialog-search">${icon('search', 19)}<input type="search" placeholder="Найти страну" aria-label="Найти страну"></label><div class="place-results wish-search"></div>
    <div class="dialog-separator"></div>
    <div class="wish-list">${places.length ? places.map(item => `<button type="button" class="place-row" data-country="${item.code}"><span class="place-flag">${item.flag}</span><span><b>${escape(item.name)}</b><small>${labels[item.status]}</small></span>${icon('chevron', 17)}</button>`).join('') : '<p class="blank-note">Список желаний пуст.</p>'}</div>
    <div class="dialog-actions"><button class="btn btn-secondary" data-action="show-wishes">${icon('globe', 18)} Показать на глобусе</button></div>`, onMount(content) {
      const input = content.querySelector<HTMLInputElement>('input');
      const search = content.querySelector('.wish-search');
      const drop = content.querySelector<HTMLElement>('#wish-drop');
      function paint() {
        search.innerHTML = searchPlaces(input.value).filter(item => item.kind === 'country').slice(0, 7).map(country =>
          `<div class="wish-result" data-drag-country="${country.code}"><span data-wish-grip title="Перетащить страну">⠿ ${country.flag} ${escape(country.name)}</span><button type="button" class="btn btn-secondary" data-add-wish="${country.code}" aria-label="Добавить ${escape(country.name)}">${icon('plus', 16)}</button></div>`).join('');
      }
      function add(code: string) {
        const country = getCountry(code);
        if (!country) return;
        const previous = state.countries[country.code];
        if (previous?.status === 'visited' || previous?.status === 'planned') {
          notify('У страны уже есть отметка. Измените её в карточке страны.');
          return;
        }
        update(data => { data.countries[country.code] = { ...previous, status: 'wish', who: 'both' }; });
        wishDialog();
        notify(`${country.name} добавлена в список желаний`);
      }
      input.addEventListener('input', paint);
      paint();
      search.addEventListener('click', event => {
        const button = (event.target as Element).closest<HTMLElement>('[data-add-wish]');
        if (button) add(button.dataset.addWish);
      });
      search.addEventListener('pointerdown', (event: PointerEvent) => {
        const grip = (event.target as Element).closest<HTMLElement>('[data-wish-grip]');
        if (!grip || event.button !== 0) return;
        event.preventDefault();
        const code = grip.parentElement.dataset.dragCountry;
        const { pointerId, clientX, clientY } = event;
        grip.setPointerCapture(pointerId);
        let ghost: HTMLElement;
        const listeners = new AbortController();
        const options = { signal: listeners.signal };
        const overDrop = (e: PointerEvent) => {
          const bounds = drop.getBoundingClientRect();
          return e.clientX >= bounds.left && e.clientX <= bounds.right &&
            e.clientY >= bounds.top && e.clientY <= bounds.bottom;
        };
        grip.addEventListener('pointermove', e => {
          if (!ghost && Math.hypot(e.clientX - clientX, e.clientY - clientY) < 5) return;
          if (!ghost) {
            ghost = document.createElement('span');
            ghost.className = 'wish-ghost';
            ghost.textContent = grip.textContent;
            content.append(ghost);
          }
          ghost.style.left = e.clientX + 'px';
          ghost.style.top = e.clientY + 'px';
          drop.classList.toggle('hover', overDrop(e));
        }, options);
        const finish = (e: PointerEvent) => {
          const accepted = ghost && e.type === 'pointerup' && overDrop(e);
          listeners.abort();
          ghost?.remove();
          drop.classList.remove('hover');
          if (accepted) add(code);
        };
        grip.addEventListener('pointerup', finish, options);
        grip.addEventListener('pointercancel', finish, options);
        grip.addEventListener('lostpointercapture', finish, options);
      });
    }
  });
}
function achievements() {
  const count = visited().length;
  const together = visited().filter(item => item.who === 'both').length;
  const stops = state.tours.flatMap(tour => tour.stops || []);
  return [
    { id: 'first', glyph: 'mapPin', title: 'Первая страна', detail: 'Отметить первую посещённую страну', done: count >= 1 },
    { id: 'ten', glyph: 'trophy', title: 'Десять вместе', detail: 'Побывать вместе в десяти странах', done: together >= 10 },
    { id: 'flight', glyph: 'plane', title: 'Первый перелёт', detail: 'Отметить в маршруте день с перелётом', done: stops.some(stop => stop.visited && /перел[её]т|рейс/i.test(stop.title || '')) },
    { id: 'balloon', glyph: 'spark', title: 'Выше облаков', detail: 'Отметить полёт на воздушном шаре', done: stops.some(stop => (stop.visited && /шар/i.test(stop.title || '')) || (stop.attractions || []).some(item => item.visited && /шар/i.test(item.name))) }
  ];
}
function achievementsDialog() {
  openDialog({ title: 'Достижения', body: `<div class="achievements-grid">${achievements().map(item => `<article class="achievement ${item.done ? 'unlocked' : ''}">
      <div>${icon(item.glyph, 29)}</div><h3>${item.title}</h3><p>${item.detail}</p><small>${item.done ? 'Открыто' : 'Впереди'}</small>
    </article>`).join('')}</div>` });
}

function settingsDialog() {
  const { profile } = state;
  openDialog({ title: 'Настройки атласа', body: `
    <form class="stack-form">
      <div class="form-grid"><label>Ваше имя<input name="me" required maxlength="20" value="${escape(profile.me)}"></label><label>Имя партнёра<input name="her" required maxlength="20" value="${escape(profile.her)}"></label></div>
      <div class="form-grid"><label>Ваш цвет<input name="meColor" type="color" value="${escape(profile.meColor || '#77dbce')}"></label><label>Цвет партнёра<input name="herColor" type="color" value="${escape(profile.herColor || '#ff987c')}"></label></div>
      <label>С какой даты вы вместе<input name="since" type="date" value="${escape(profile.since || '')}"></label>
      <div class="dialog-actions left"><button type="submit" class="btn btn-primary">Сохранить профиль</button></div>
    </form>
    <div class="dialog-separator"></div>
    <div class="inline-heading"><div><h3>Атмосферный звук</h3><p>Фоновый эмбиент и звук отметки.</p></div><button type="button" class="btn btn-secondary" data-action="audio">${icon('music', 17)} ${ambient.playing ? 'Выключить' : 'Включить'}</button></div>
    <label class="sound-field">Звуковой фон<select id="soundscape">${Object.entries(soundscapes).map(([key, title]) => `<option value="${key}" ${key === ambient.preset ? 'selected' : ''}>${title}</option>`).join('')}</select></label>
    <div class="dialog-separator"></div>
    <h3>Резервная копия</h3><p class="dialog-intro">Атлас хранится на этом устройстве. Скачайте JSON, чтобы перенести страны, маршруты и загруженные фото на другое устройство.</p>
    <div class="dialog-actions left"><button type="button" class="btn btn-secondary" data-action="export">${icon('download', 17)} Скачать JSON</button><button type="button" class="btn btn-secondary" data-action="import">${icon('upload', 17)} Загрузить JSON</button></div>
`, onMount(content) {
      content.querySelector<HTMLSelectElement>('#soundscape').addEventListener('change', event => {
        ambient.select((event.currentTarget as HTMLSelectElement).value);
      });
      content.querySelector('form').addEventListener('submit', event => {
        event.preventDefault();
        const incoming = new FormData(event.currentTarget as HTMLFormElement);
        if (!String(incoming.get('me')).trim() || !String(incoming.get('her')).trim()) return;
        update(data => { data.profile = Object.fromEntries([...incoming.entries()].map(([key, value]) => [key, String(value).trim()])); });
        notify('Настройки сохранены');
        closeDialog();
      });
    }
  });
}

function backup() {
  const url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'vmeste-atlas.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  notify('Резервная копия скачана');
}
function validateBackup(data) {
  const isColor = value => typeof value === 'string' && /^#[a-f0-9]{6}$/i.test(value);
  const isDate = value => value === '' || (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(dateValue(value)));
  const photoList = images => Array.isArray(images) && images.every(item => item && safePhoto(item.src) && typeof (item.caption ?? '') === 'string');
  const coordinate = value => value == null || Number.isFinite(value);
  if (data?.version !== 1 || !Array.isArray(data.tours) || !data.countries || Array.isArray(data.countries) || typeof data.countries !== 'object') return false;
  if (!data.profile || !['me','her'].every(key => typeof data.profile[key] === 'string' && data.profile[key].trim()) || !isDate(data.profile.since) || !isColor(data.profile.meColor) || !isColor(data.profile.herColor)) return false;
  if (data.savedPlaces !== undefined && (!Array.isArray(data.savedPlaces) || !data.savedPlaces.every(place =>
    place && ['id', 'title', 'location', 'note', 'photo'].every(key => typeof place[key] === 'string') &&
    place.id && place.title.trim() && safePhoto(place.photo)
  ))) return false;
  const recordsValid = Object.entries(data.countries as Record<string, CountryRecord>).every(([code, item]) => {
    if (getCountry(code)?.code !== code || !item) return false;
    const hasMark = Object.hasOwn(labels, item.status) && Object.hasOwn(placeLabels, item.who);
    if (!hasMark && (item.status != null || item.who != null || !item.memories?.length)) return false;
    return Array.isArray(item.memories ?? []) && (item.memories ?? []).every(memory =>
      memory && typeof memory.id === 'string' && typeof memory.title === 'string' &&
      coordinate(memory.lat) && coordinate(memory.lng) && photoList(memory.photos ?? [])
    );
  });
  const toursValid = data.tours.every(tour => {
    if (!tour || typeof tour.id !== 'string' || typeof tour.title !== 'string' || !['planned','dream','completed'].includes(tour.status) || !isDate(tour.startDate || '') || !isDate(tour.endDate || '')) return false;
    if (tour.currency && !/^[a-z]{3}$/i.test(tour.currency)) return false;
    if ((tour.cover && !safePhoto(tour.cover)) || !photoList(tour.photos ?? []) || !Array.isArray(tour.stops) || !Array.isArray(tour.checklist ?? [])) return false;
    return tour.stops.every(stop => stop && typeof stop.id === 'string' && typeof stop.name === 'string' && Number.isFinite(stop.day) && coordinate(stop.lat) && coordinate(stop.lng) && photoList(stop.photos ?? []) && Array.isArray(stop.attractions ?? []) && Array.isArray(stop.expenses ?? []));
  });
  return recordsValid && toursValid;
}
root.querySelector<HTMLInputElement>('#backup-file').addEventListener('change', async event => {
  const file = (event.currentTarget as HTMLInputElement).files[0];
  (event.currentTarget as HTMLInputElement).value = '';
  if (!file) return;
  try {
    const candidate = JSON.parse(await file.text());
    if (!validateBackup(candidate)) throw new Error('Unsupported backup');
    openDialog({ title: 'Восстановить атлас?', body: `<p class="dialog-intro">Загрузка заменит текущие отметки, маршруты и настройки данными из файла.</p><div class="dialog-actions"><button class="btn btn-secondary" data-action="settings">Назад</button><button class="btn btn-primary" id="restore-confirm">Заменить данные</button></div>`,
      onMount(content) {
        content.querySelector('#restore-confirm').addEventListener('click', () => {
          state = candidate;
          mood = state.mood || 'night';
          theme = state.theme === 'light' ? 'light' : 'dark';
          applyTheme();
          filter = 'all'; save(); render(); closeDialog(); notify('Атлас восстановлен');
        });
      }
    });
  } catch { notify('Не удалось прочитать резервную копию атласа.'); }
});
async function toggleAudio() {
  try {
    await ambient.toggle();
    settingsDialog();
    dialog.querySelector<HTMLElement>('[data-action="audio"]')?.focus();
  } catch { notify('Не удалось включить звук'); }
}
function chime() {
  const context = ambient.context;
  if (!ambient.playing || !context) return;
  const wave = context.createOscillator();
  const gain = context.createGain();
  wave.frequency.value = 587;
  gain.gain.setValueAtTime(0.14, context.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.3);
  wave.connect(gain).connect(context.destination);
  wave.start();
  wave.stop(context.currentTime + 0.32);
}
function discoverCountry() {
  const choices = countryCatalog.filter(country => !state.countries[country.code]?.status && Number.isFinite(country.lat) && Number.isFinite(country.lng) && country.code !== 'AQ');
  const country = choices[Math.floor(Math.random() * choices.length)];
  if (!country) { notify('Все страны уже отмечены'); return; }
  focusPoint(country);
  setTimeout(() => countryDialog(country), prefersReducedMotion.matches ? 20 : 600);
}

root.addEventListener('click', event => {
  const button = (event.target as Element).closest<HTMLElement>('button');
  if (!button) return;
  const data = button.dataset;
  if (data.filter) { filter = button.closest('.map-legend') && filter === data.filter ? 'all' : data.filter; render(); return; }
  if (data.tripId) { trips.detail(data.tripId); return; }
  if (data.stop !== undefined) { const point = routeFor(activeTrip())[Number(data.stop)]; if (point) focusPoint(point); return; }
  if (data.country) { countryDialog(getCountry(data.country)); return; }
  if (data.newMemory || data.editMemory) { editMemory(data.newMemory || data.countryCode, data.editMemory); return; }
  if (data.memoryPhotos) {
    const record = state.countries[data.countryCode]?.memories?.find(item => item.id === data.memoryPhotos);
    if (record?.photos?.length) trips.lightbox(record.photos, 0);
    return;
  }
  if (data.place) {
    if (data.kind === 'country') {
      const country = getCountry(data.place);
      if (country) { focusPoint(country); countryDialog(country); }
    } else {
      const location = searchCities(button.querySelector('b').textContent).find(item => item.id === data.place);
      if (location) {
        foundCity = location;
        closeDialog(); render(); focusPoint(location);
        notify(`На глобусе · ${location.name}`, 'mapPin');
      }
    }
    return;
  }
  if (data.unmark) {
    update(current => {
      const record = current.countries[data.unmark];
      if (record?.memories?.length) current.countries[data.unmark] = { memories: record.memories };
      else delete current.countries[data.unmark];
    });
    closeDialog(); notify('Отметка снята'); return;
  }
  if (!data.action) return;
  if (nav.some(([id]) => id === data.action) || data.action === 'settings') section(data.action);
  if (data.action !== 'menu') root.classList.remove('menu-open');
  const actions = {
    atlas: () => { closeDialog(); window.scrollTo({ top: 0, behavior: 'instant' }); },
    trips: () => trips.browse(), wish: wishDialog, 'saved-places': savedPlacesDialog, cloud: cloudDialog, 'add-saved-place': () => editSavedPlace(), memories: memoriesDialog, achievements: achievementsDialog, settings: settingsDialog,
    search: () => searchDialog(), mark: () => searchDialog(true), 'new-trip': () => trips.edit(), 'close-dialog': closeDialog,
    'zoom-in': () => globe?.zoom(1), 'zoom-out': () => globe?.zoom(-1),
    'reset-globe': () => { foundCity = null; render(); globe?.reset(); },
    random: discoverCountry,
    mood: () => { mood = mood === 'night' ? 'day' : 'night'; state.mood = mood; save(); render(); },
    theme: () => { theme = theme === 'dark' ? 'light' : 'dark'; state.theme = theme; applyTheme(); save(); },
    fullscreen: () => mapView.toggle(),
    menu: () => root.classList.toggle('menu-open'), audio: toggleAudio,
    'play-route': () => {
      closeDialog();
      root.querySelector('#map-panel').scrollIntoView({ block: 'start', behavior: prefersReducedMotion.matches ? 'instant' : 'smooth' });
      journey.start();
    },
    'show-wishes': () => { filter = 'wish'; closeDialog(); render(); globe?.reset(); },
    export: backup, import: () => root.querySelector<HTMLInputElement>('#backup-file').click()
  };
  actions[data.action]?.();
});
document.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault(); searchDialog();
  }
});
applyTheme();
render();
import('./globe').then(({ createGlobe }) => {
  globe = createGlobe(globeHost, {
    onCountry(country) { globe?.focus(country.lat, country.lng); countryDialog(country); },
    onPoint(point) { pointDialog(point); }
  });
  render();
}).catch(error => {
  console.error(error);
  globeHost.innerHTML = '<p class="map-error">Глобус не загрузился. Попробуйте обновить страницу.</p>';
});

enablePwa();
