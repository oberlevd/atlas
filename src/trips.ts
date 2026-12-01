import { enhanceFields } from './fields';
import './trips.css';

const STATUSES = {
  dream: 'Мечта',
  planned: 'Запланирован',
  completed: 'Пройден',
};

const PRIORITIES = { want: 'Хочу', high: 'Хочу очень' };
const ASSIGNEES = { me: 'Ты', her: 'Она', both: 'Вместе' };
const SEASONS = [
  ['winter', 'Зима'],
  ['spring', 'Весна'],
  ['summer', 'Лето'],
  ['autumn', 'Осень'],
];

const ICONS = {
  plus: '<path d="M12 5v14M5 12h14"/>',
  arrow: '<path d="M7 17 17 7M7 7h10v10"/>',
  pin: '<path d="M20 10c0 5-8 10-8 10S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  left: '<path d="m15 18-6-6 6-6"/>',
  right: '<path d="m9 18 6-6-6-6"/>',
  up: '<path d="m7 14 5-5 5 5"/>',
  down: '<path d="m7 10 5 5 5-5"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>',
  camera: '<path d="M4 6h3l2-3h6l2 3h3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="3"/>',
  route: '<circle cx="5" cy="18" r="2"/><path d="M7 18h10a3 3 0 0 0 0-6h-9a3 3 0 0 1 0-6h9"/><circle cx="19" cy="6" r="2"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  edit: '<path d="m13.5 6.5 4 4M4 20l4-.8L20 7l-4-4L4.8 15Z"/>',
  trash: '<path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  upload: '<path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4"/>',
  wallet: '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M18 6V3L5 6m16 5h-5a2 2 0 0 0 0 4h5"/>',
};

const icon = (name, size = 16) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
const uid = () => globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
const number = value => Number(value) || 0;
const items = value => Array.isArray(value) ? value : [];
const stopLabel = (stop, index) => `День ${stop.day || index + 1}`;
const isCoordinate = (value, limit) => value !== '' && value != null && Number.isFinite(Number(value)) && Math.abs(Number(value)) <= limit;
const canFocus = point => isCoordinate(point.lat, 90) && isCoordinate(point.lng, 180);
const absoluteDate = value => Date.parse(`${value}T00:00:00Z`);

function formatDays(days) {
  const category = new Intl.PluralRules('ru').select(days);
  return `${days} ${{ one: 'день', few: 'дня', many: 'дней', other: 'дня' }[category]}`;
}

function countTours(count) {
  const category = new Intl.PluralRules('ru').select(count);
  return `${count} ${{ one: 'маршрут', few: 'маршрута', many: 'маршрутов', other: 'маршрута' }[category]}`;
}

function duration(trip) {
  const dates = [trip.startDate, trip.endDate].map(absoluteDate);
  const days = (dates[1] - dates[0]) / 86400000 + 1;
  return days > 0 ? days : Math.max(0, ...items(trip.stops).map((stop, index) => number(stop.day) || index + 1));
}

function seasonOf(date) {
  const month = Number(String(date ?? '').split('-')[1]);
  return month >= 1 && month <= 12 ? SEASONS[Math.floor((month % 12) / 3)][0] : '';
}

function flags(stops) {
  const codes = Array.from(new Set(items(stops).map(stop => stop.code || stop.country).filter(code => /^[a-z]{2}$/i.test(code))));
  return codes.map(code => Array.from(String(code).toUpperCase(), character => String.fromCodePoint(character.charCodeAt(0) + 127397)).join('')).join(' ');
}

function photosOf(photos) {
  return items(photos)
    .map(photo => typeof photo === 'string' ? { src: photo, caption: '' } : photo)
    .filter(photo => photo && typeof photo.src === 'string' && safeImage(photo.src));
}

function addTabsKeys(list) {
  list.addEventListener('keydown', event => {
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const current = tabs.indexOf(event.target);
    if (current < 0) return;
    const moves = { ArrowLeft: (current + tabs.length - 1) % tabs.length, ArrowRight: (current + 1) % tabs.length, Home: 0, End: tabs.length - 1 };
    const index = moves[event.key];
    if (!Number.isInteger(index)) return;
    event.preventDefault();
    tabs[index].click();
    tabs[index].focus();
  });
}

function safeImage(src) {
  if (!src || typeof src !== 'string') return '';
  if (/^data:image\/(?:jpeg|png|webp|avif|gif);base64,[a-z0-9+\/=]+$/i.test(src)) return src;
  try {
    const url = new URL(src, window.location.href);
    return /^https?:$/.test(url.protocol) ? src : '';
  } catch {
    return '';
  }
}

function photoFiles(files: ArrayLike<File>) {
  return Array.from(files || []).filter(file => /^image\//.test(file.type));
}

async function compressPhoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement('canvas');
    const ratio = Math.min(1, 1440 / Math.max(image.naturalWidth, image.naturalHeight));
    canvas.width = Math.max(1, Math.round(image.naturalWidth * ratio));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * ratio));
    const context = canvas.getContext('2d');
    context.fillStyle = '#101824';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    let src = canvas.toDataURL('image/jpeg', 0.82);
    if (src.length > 260000) src = canvas.toDataURL('image/jpeg', 0.67);
    return { src, caption: file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ') };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function mountTrips(_host, {
  getState, update, openDialog, closeDialog, focusPoint, selectTour, notify, escape: escapeHtml, formatDate, formatMoney, citySearch,
}) {
  const E = value => escapeHtml(String(value ?? ''));
  const find = id => items(getState().tours).find(tour => String(tour.id) === String(id));
  const button = (label, attrs = '', symbol = '', style = 'secondary') => `<button class="trip-button trip-button--${style}" type="button" ${attrs}>${symbol ? icon(symbol) : ''}${E(label)}</button>`;
  const iconButton = (label, attrs, symbol) => `<button class="trip-icon-button" type="button" aria-label="${E(label)}" title="${E(label)}" ${attrs}>${icon(symbol)}</button>`;
  const options = (entries, selected?: string) => Object.entries(entries).map(([value, label]) => `<option value="${E(value)}"${value === selected ? ' selected' : ''}>${E(label)}</option>`).join('');
  const wrapEmpty = (symbol, title, description, action = '') => `<div class="trip-empty"><span>${icon(symbol, 24)}</span><strong>${E(title)}</strong><p>${E(description)}</p>${action}</div>`;
  const statusBadge = status => `<span class="trip-status trip-status--${E(status)}">${E(STATUSES[status] || STATUSES.dream)}</span>`;
  const galleryFor = trip => {
    const photos = photosOf([...items(trip.photos), ...items(trip.stops).flatMap(stop => items(stop.photos)), trip.cover]);
    const unique = new Map();
    photos.forEach(photo => {
      if (!unique.get(photo.src)?.caption) unique.set(photo.src, photo);
    });
    return [...unique.values()];
  };
  const money = (value, currency) => {
    const amount = number(value);
    const code = /^[a-z]{3}$/i.test(currency) ? currency : 'RUB';
    return Number.isInteger(amount) ? formatMoney(amount, code) : new Intl.NumberFormat('ru-RU', { style: 'currency', currency: code, maximumFractionDigits: 2 }).format(amount);
  };
  const tabsMarkup = (tabs, active, group, label) => `<div class="trip-tabs" role="tablist" aria-label="${E(label)}">${Object.entries(tabs).map(([value, text]) => `<button type="button" role="tab" id="trip-${group}-${value}" aria-controls="trip-${group}-panel" data-${group}-tab="${value}" tabindex="${active === value ? '0' : '-1'}" aria-selected="${active === value}">${E(text)}</button>`).join('')}</div>`;
  function selectTab(root, panel, group, selected) {
    root.querySelectorAll(`[data-${group}-tab]`).forEach(tab => {
      const active = tab.getAttribute(`data-${group}-tab`) === selected;
      tab.setAttribute('aria-selected', active);
      tab.tabIndex = active ? 0 : -1;
    });
    panel.setAttribute('aria-labelledby', `trip-${group}-${selected}`);
  }

  function tripDates(trip) {
    const start = trip.startDate ? formatDate(trip.startDate) : '';
    const end = trip.endDate && trip.endDate !== trip.startDate ? formatDate(trip.endDate) : '';
    if (start && end) return `${start} — ${end}`;
    return start || end || 'Даты уточняются';
  }

  function imageTag(src, alt = '', className = '') {
    src = safeImage(src);
    return src ? `<img class="${className}" src="${E(src)}" alt="${E(alt)}" loading="lazy" decoding="async">` : '';
  }

  function card(trip) {
    const photo = trip.cover || galleryFor(trip)[0]?.src;
    const days = duration(trip);
    const flagText = flags(trip.stops);
    const cities = [...new Set(items(trip.stops).map(stop => stop.name).filter(Boolean))];
    const routeLabel = cities.slice(0, 3).join(' · ');
    return `<button type="button" class="trip-card" data-trip-id="${E(trip.id)}">
      <span class="trip-card-image">${imageTag(photo)}${statusBadge(trip.status)}
        <span class="trip-card-arrow">${icon('arrow')}</span>
      </span>
      <span class="trip-card-content">
        ${routeLabel ? `<span class="trip-card-route">${E(routeLabel)}${cities.length > 3 ? ` · +${cities.length - 3}` : ''}</span>` : ''}
        <span class="trip-card-name">${flagText ? `<span class="trip-flag">${flagText}</span>` : ''}<strong>${E(trip.title)}</strong></span>
        <span class="trip-card-values"><span>${icon('calendar', 14)}${E(days ? formatDays(days) : tripDates(trip))}</span><span>${icon('wallet', 14)}${E(number(trip.budget) ? money(trip.budget, trip.currency) : 'Бюджет уточняется')}</span></span>
      </span>
    </button>`;
  }

  function browse() {
    const currencies = ['RUB', ...new Set(items(getState().tours).map(trip => trip.currency).filter(currency => currency && currency !== 'RUB'))];
    openDialog({
      title: 'Маршруты',
      wide: true,
      body: `<div class="trip-browser">
        <div class="trip-browser-header"><p data-trip-count aria-live="polite"></p>${button('Добавить тур', 'data-trip-add', 'plus', 'primary')}</div>
        <div class="trip-filters">
          <label>Статус<select data-filter="status"><option value="">Все статусы</option>${options(STATUSES)}</select></label>
          <label>Сезон<select data-filter="season"><option value="">Все сезоны</option>${options(Object.fromEntries(SEASONS))}</select></label>
          <label>Желание<select data-filter="priority"><option value="">Любое</option>${options(PRIORITIES)}</select></label>
          <label>Бюджет до<span class="trip-budget-filter"><input type="number" min="0" placeholder="Любой" data-filter="budget"><select aria-label="Валюта" data-filter="currency">${currencies.map(currency => `<option>${E(currency)}</option>`).join('')}</select></span></label>
        </div>
        <div class="trip-grid" data-trip-list></div>
      </div>`,
      onMount(root) {
        function render() {
          const query = Object.fromEntries(Array.from(root.querySelectorAll('[data-filter]') as NodeListOf<HTMLInputElement | HTMLSelectElement>, input => [input.dataset.filter, input.value]));
          const allTours = items(getState().tours);
          const trips = allTours.filter(trip =>
            (!query.status || trip.status === query.status)
            && (!query.season || seasonOf(trip.startDate) === query.season)
            && (!query.priority || trip.priority === query.priority)
            && (!query.budget || ((trip.currency || 'RUB') === query.currency && number(trip.budget) <= Number(query.budget)))
          );
          const hasTours = allTours.length > 0;
          root.querySelector('[data-trip-count]').textContent = trips.length === allTours.length ? countTours(trips.length) : `Показано ${trips.length} из ${allTours.length}`;
          root.querySelector('[data-trip-list]').innerHTML = trips.length
            ? trips.map(card).join('')
            : wrapEmpty('route', hasTours ? 'Туры не найдены' : 'Здесь будут ваши путешествия', hasTours ? 'Попробуйте изменить фильтры.' : 'Добавьте маршрут, чтобы собрать города, бюджет и фотографии.');
        }
        root.addEventListener('input', event => {
          if (event.target.matches('[data-filter]')) render();
        });
        root.addEventListener('click', event => {
          if (event.target.closest('[data-trip-add]')) edit();
          const cardTarget = event.target.closest('[data-trip-id]');
          if (cardTarget) {
            event.stopPropagation();
            detail(cardTarget.dataset.tripId);
          }
        });
        render();
      },
    });
  }

  function updateTour(id, mutate) {
    update(state => {
      const trip = items(state.tours).find(tour => String(tour.id) === String(id));
      if (trip) mutate(trip);
    });
  }

  function revealPoint(trip, point) {
    if (!canFocus(point)) return;
    selectTour(trip.id);
    closeDialog();
    focusPoint({ ...point, lat: Number(point.lat), lng: Number(point.lng) });
  }

  function itinerary(trip, openStops) {
    const stops = items(trip.stops);
    if (!stops.length) return wrapEmpty('pin', 'Маршрут пока пуст', 'Добавьте первый город или день поездки.', button('Редактировать', 'data-trip-edit', 'edit'));
    return `<div class="trip-itinerary">${stops.map((stop, index) => {
      const attractions = items(stop.attractions);
      const stopPhotos = photosOf(stop.photos);
      return `<details class="trip-day"${openStops.has(index) ? ' open' : ''} data-day="${index}">
        <summary>
          <span class="trip-day-badge${stop.visited ? ' is-visited' : ''}">${stop.visited ? icon('check', 17) : E(String(stop.day || index + 1).padStart(2, '0'))}</span>
          <span class="trip-day-heading"><strong>${E(stop.title || stop.name || stopLabel(stop, index))}</strong><small>${E(stop.title && stop.name ? stop.name : stopLabel(stop, index))}${stop.date ? ` · ${E(formatDate(stop.date))}` : ''}</small></span>
          ${icon('chevron', 18)}
        </summary>
        <div class="trip-day-body">
          ${stop.description ? `<p>${E(stop.description)}</p>` : ''}
          ${attractions.length ? `<div class="trip-attractions">${attractions.map((attraction, indexAttraction) => `<div class="trip-attraction">
            <button type="button" data-trip-attraction="${index}:${indexAttraction}"${!canFocus(attraction) && !canFocus(stop) ? ' disabled' : ''}>${icon('pin', 14)}${E(attraction.name)}</button>
            <label title="Отметить место как посещённое"><input type="checkbox" aria-label="${E(`Посетили ${attraction.name}`)}" data-attraction-visited="${index}:${indexAttraction}"${attraction.visited ? ' checked' : ''}></label>
          </div>`).join('')}</div>` : ''}
          ${stopPhotos.length ? `<div class="trip-mini-gallery">${stopPhotos.map((photo, photoIndex) => `<button type="button" data-stop-photo="${index}:${photoIndex}" aria-label="${E(photo.caption || `Фото ${photoIndex + 1}`)}">${imageTag(photo.src, photo.caption)}</button>`).join('')}</div>` : ''}
          <div class="trip-day-actions">
            <label class="trip-check"><input type="checkbox" data-stop-visited="${index}"${stop.visited ? ' checked' : ''}> Посетили</label>
            ${canFocus(stop) ? button('На глобусе', `data-trip-stop="${index}"`, 'pin') : ''}
          </div>
        </div>
      </details>`;
    }).join('')}</div>`;
  }

  function finances(trip) {
    const stops = items(trip.stops);
    const rows = stops.flatMap((stop, index) => items(stop.expenses).map((expense, expenseIndex) => ({ stop, index, expense, expenseIndex })));
    const totals = rows.reduce((sum, row) => [sum[0] + number(row.expense.planned), sum[1] + number(row.expense.actual)], [0, 0]);
    const cost = value => E(money(value, trip.currency));
    return `<div class="trip-finances">
      <div class="trip-totals">
        <div><small>Бюджет тура</small><strong>${cost(number(trip.budget))}</strong></div>
        <div><small>Запланировано по дням</small><strong>${cost(totals[0])}</strong></div>
        <div><small>Потрачено</small><strong>${cost(totals[1])}</strong></div>
      </div>
      ${rows.length ? `<div class="trip-table-wrap"><table class="trip-table"><thead><tr><th scope="col">День</th><th scope="col">Расход</th><th scope="col">План</th><th scope="col">Факт</th><th scope="col"><span class="trip-visually-hidden">Действия</span></th></tr></thead>
      <tbody>${rows.map(({ stop, index, expense, expenseIndex }) => `<tr><td>${E(stopLabel(stop, index))}</td><td>${E(expense.title)}</td><td>${cost(number(expense.planned))}</td><td>${cost(number(expense.actual))}</td><td><span class="trip-table-actions">${iconButton('Изменить расход', `data-expense-edit="${index}:${expenseIndex}"`, 'edit')}${iconButton('Удалить расход', `data-expense-remove="${index}:${expenseIndex}"`, 'trash')}</span></td></tr>`).join('')}</tbody></table></div>` : '<p class="trip-muted">Расходы по дням пока не добавлены.</p>'}
      ${stops.length ? `<form class="trip-inline-form trip-expense-form" data-expense-form>
        <label class="trip-expense-day">День<select name="stopIndex">${stops.map((stop, index) => `<option value="${index}">${E(stopLabel(stop, index))} · ${E(stop.name || 'Маршрут')}</option>`).join('')}</select></label>
        <label class="trip-expense-name">Расход<input name="title" required maxlength="120" placeholder="Билеты, отель, еда"></label>
        <label>План<input name="planned" type="number" min="0" step="0.01" placeholder="0"></label>
        <label>Факт<input name="actual" type="number" min="0" step="0.01" placeholder="0"></label>
        <button type="submit" class="trip-button trip-button--primary">${icon('plus')}<span>Добавить</span></button>
      </form>` : button('Добавить день', 'data-trip-edit', 'plus')}
    </div>`;
  }

  function checklist(trip) {
    const list = items(trip.checklist);
    const count = list.filter(task => task.done).length;
    const profile = getState().profile;
    const labels = { ...ASSIGNEES, me: profile?.me || ASSIGNEES.me, her: profile?.her || ASSIGNEES.her };
    return `<div class="trip-tasks">
      <div class="trip-task-progress"><div><strong>${count} из ${list.length}</strong><span>выполнено</span></div><progress value="${count}" max="${Math.max(list.length, 1)}"></progress></div>
      <ul class="trip-checklist">${list.length ? list.map((task, index) => `<li>
        <label class="trip-check"><input type="checkbox" data-task-done="${index}"${task.done ? ' checked' : ''}><span>${E(task.title)}</span></label>
        <span class="trip-assignee trip-assignee--${E(task.assignee)}">${E(labels[task.assignee] || labels.both)}</span>
        ${iconButton('Удалить задачу', `data-task-remove="${index}"`, 'x')}
      </li>`).join('') : '<li class="trip-muted">Добавьте бронь, страховку или любое дело перед поездкой.</li>'}</ul>
      <form class="trip-inline-form trip-checklist-form" data-task-form>
        <label>Задача<input name="title" maxlength="120" placeholder="Например, купить билеты" required></label>
        <label>Кто<select name="assignee">${options(labels, 'both')}</select></label>
        <button type="submit" class="trip-button trip-button--primary">${icon('plus')}Добавить</button>
      </form>
    </div>`;
  }

  function gallery(trip) {
    const photos = galleryFor(trip);
    return photos.length
      ? `<div class="trip-gallery">${photos.map((photo, index) => `<button type="button" data-trip-photo="${index}" aria-label="${E(photo.caption || `Фото ${index + 1}`)}">${imageTag(photo.src, photo.caption)}${photo.caption ? `<span>${E(photo.caption)}</span>` : ''}</button>`).join('')}</div>`
      : wrapEmpty('camera', 'Фото пока нет', 'Добавьте фотографии, чтобы сохранить детали поездки.', button('Добавить фото', 'data-trip-edit="photos"', 'plus'));
  }

  function detail(id, initialTab = 'route', initialStops = new Set([0])) {
    const active = find(id);
    if (!active) return;
    let tab = initialTab;
    let pendingExpense;
    const openStops = new Set(initialStops);
    const cover = active.cover || galleryFor(active)[0]?.src;
    const dayCount = duration(active);
    const currentRoute = items(active.stops).find(canFocus);
    const tabs = { route: 'Маршрут', budget: 'Бюджет', checklist: 'Чек-лист', photos: 'Фото' };
    const renderTab = { route: itinerary, budget: finances, checklist, photos: gallery };
    openDialog({
      title: 'Дневник тура',
      wide: true,
      body: `<div class="trip-detail">
        <div class="trip-detail-hero">${imageTag(cover)}<div>
          ${statusBadge(active.status)}
          <h3>${E(active.title)}</h3>
          <p>${E(flags(active.stops))} ${E(tripDates(active))}${dayCount ? ` · ${E(formatDays(dayCount))}` : ''}</p>
        </div></div>
        ${active.description ? `<p class="trip-description">${E(active.description)}</p>` : ''}
        <div class="trip-detail-commands">
          <span>${button('Все туры', 'data-trip-back', 'left', 'plain')}</span>
          <span>${currentRoute ? button('Маршрут на глобусе', 'data-trip-globe', 'route', 'primary') : ''}${button('Изменить', 'data-trip-edit', 'edit')}</span>
        </div>
        ${tabsMarkup(tabs, tab, 'trip', 'Информация о туре')}
        <div class="trip-detail-content" role="tabpanel" id="trip-trip-panel" data-trip-panel></div>
      </div>`,
      onMount(root) {
        const panel = root.querySelector('[data-trip-panel]');
        addTabsKeys(root.querySelector('.trip-tabs'));
        function rememberStops() {
          if (tab !== 'route') return;
          openStops.clear();
          panel.querySelectorAll('[data-day][open]').forEach(element => openStops.add(Number(element.dataset.day)));
        }
        function render() {
          const trip = find(id);
          if (!trip) return;
          selectTab(root, panel, 'trip', tab);
          panel.innerHTML = renderTab[tab](trip, openStops);
          enhanceFields(panel);
        }
        function change(mutate) {
          rememberStops();
          updateTour(id, mutate);
          render();
        }
        root.addEventListener('click', event => {
          const trigger = event.target.closest('button');
          if (!trigger) return;
          const options = trigger.dataset;
          const trip = find(id);
          if (options.tripBack !== undefined) browse();
          if (options.tripEdit !== undefined) edit(id, options.tripEdit || 'info');
          if (options.tripGlobe !== undefined) revealPoint(trip, currentRoute);
          if (options.tripTab) {
            rememberStops();
            tab = options.tripTab;
            pendingExpense = undefined;
            render();
          }
          if (options.tripPhoto !== undefined) lightbox(galleryFor(trip), Number(options.tripPhoto), () => detail(id, tab, openStops));
          if (options.stopPhoto !== undefined) {
            rememberStops();
            const [stopIndex, photoIndex] = options.stopPhoto.split(':').map(Number);
            lightbox(trip.stops[stopIndex].photos, photoIndex, () => detail(id, tab, openStops));
          }
          if (options.tripStop !== undefined) revealPoint(trip, trip.stops[Number(options.tripStop)]);
          if (options.tripAttraction) {
            const [stopIndex, attractionIndex] = options.tripAttraction.split(':').map(Number);
            const stop = trip.stops[stopIndex];
            const attraction = stop.attractions[attractionIndex];
            revealPoint(trip, canFocus(attraction) ? attraction : stop);
          }
          if (options.taskRemove !== undefined) change(tour => tour.checklist.splice(Number(options.taskRemove), 1));
          if (options.expenseRemove) {
            const [stopIndex, expenseIndex] = options.expenseRemove.split(':').map(Number);
            pendingExpense = undefined;
            change(tour => tour.stops[stopIndex].expenses.splice(expenseIndex, 1));
          }
          if (options.expenseEdit) {
            const [stopIndex, expenseIndex] = options.expenseEdit.split(':').map(Number);
            const expense = trip.stops[stopIndex].expenses[expenseIndex];
            const form = panel.querySelector('[data-expense-form]');
            pendingExpense = { stopIndex, expenseIndex };
            form.elements.stopIndex.value = stopIndex;
            form.elements.title.value = expense.title;
            form.elements.planned.value = expense.planned;
            form.elements.actual.value = expense.actual;
            form.querySelector('button span').textContent = 'Сохранить';
            form.elements.title.focus();
          }
        });
        root.addEventListener('change', event => {
          const input = event.target;
          if (input.dataset.stopVisited !== undefined) {
            change(trip => { trip.stops[Number(input.dataset.stopVisited)].visited = input.checked; });
          }
          if (input.dataset.attractionVisited) {
            const [stopIndex, attractionIndex] = input.dataset.attractionVisited.split(':').map(Number);
            change(trip => { trip.stops[stopIndex].attractions[attractionIndex].visited = input.checked; });
          }
          if (input.dataset.taskDone !== undefined) {
            change(trip => { trip.checklist[Number(input.dataset.taskDone)].done = input.checked; });
          }
        });
        root.addEventListener('submit', event => {
          const form = event.target;
          const data = new FormData(form);
          if (form.matches('[data-task-form]')) {
            event.preventDefault();
            const title = String(data.get('title')).trim();
            if (!title) return;
            change(trip => {
              trip.checklist ||= [];
              trip.checklist.push({ id: uid(), title, assignee: data.get('assignee'), done: false });
            });
            panel.querySelector('[data-task-form] input').focus();
          }
          if (form.matches('[data-expense-form]')) {
            event.preventDefault();
            const title = String(data.get('title')).trim();
            if (!title) return;
            const expense = { title, planned: number(data.get('planned')), actual: number(data.get('actual')) };
            const stopIndex = Number(data.get('stopIndex'));
            change(trip => {
              const list = trip.stops[stopIndex].expenses ||= [];
              if (pendingExpense?.stopIndex === stopIndex) {
                list[pendingExpense.expenseIndex] = expense;
              } else {
                if (pendingExpense) trip.stops[pendingExpense.stopIndex].expenses.splice(pendingExpense.expenseIndex, 1);
                list.push(expense);
              }
            });
            pendingExpense = undefined;
            panel.querySelector('[data-expense-form] input').focus();
          }
        });
        render();
      },
    });
  }

  function lightbox(list, initialIndex = 0, back?: () => void) {
    const photos = photosOf(list);
    if (!photos.length) return;
    let index = Math.max(0, Math.min(initialIndex, photos.length - 1));
    openDialog({
      title: 'Фотографии',
      wide: true,
      body: `<div class="trip-lightbox" tabindex="0">
        <figure><div><img alt="" data-photo-image></div><figcaption data-photo-caption></figcaption></figure>
        ${photos.length > 1 ? `<div class="trip-lightbox-controls">${iconButton('Предыдущее фото', 'data-slide="-1"', 'left')}<span aria-live="polite" data-photo-counter></span>${iconButton('Следующее фото', 'data-slide="1"', 'right')}</div>` : ''}
        ${back ? button('Назад к туру', 'data-photo-back', 'left', 'plain') : ''}
      </div>`,
      onMount(root) {
        const stage = root.querySelector('.trip-lightbox');
        const image = root.querySelector('[data-photo-image]');
        const caption = root.querySelector('[data-photo-caption]');
        const counter = root.querySelector('[data-photo-counter]');
        function render() {
          image.src = photos[index].src;
          image.alt = photos[index].caption || `Фотография ${index + 1}`;
          caption.textContent = photos[index].caption || '';
          if (counter) counter.textContent = `${index + 1} / ${photos.length}`;
        }
        stage.addEventListener('click', event => {
          const target = event.target.closest('button');
          if (target?.dataset.photoBack !== undefined) back?.();
          if (target?.dataset.slide) {
            index = (index + Number(target.dataset.slide) + photos.length) % photos.length;
            render();
          }
        });
        stage.addEventListener('keydown', event => {
          if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
          event.preventDefault();
          index = (index + (event.key === 'ArrowLeft' ? -1 : 1) + photos.length) % photos.length;
          render();
        });
        render();
        stage.focus();
      },
    });
  }

  const blankStop = day => ({
    id: uid(), day, name: '', title: '', code: '', country: '', lat: '', lng: '', date: '',
    description: '', visited: false, photos: [], attractions: [], expenses: [],
  });

  function edit(id?, initialTab = 'info') {
    const existing = id == null ? null : find(id);
    const draft = existing ? structuredClone(existing) : {
      id: uid(), title: '', description: '', status: 'dream', priority: 'want', startDate: '', endDate: '',
      currency: 'RUB', budget: 0, cover: '', photos: [], stops: [], checklist: [],
    };
    draft.stops = items(draft.stops).map((stop, index) => ({
      ...blankStop(index + 1), ...stop,
      name: String(stop.name ?? ''), title: String(stop.title ?? ''),
      photos: photosOf(stop.photos), attractions: items(stop.attractions),
    }));
    draft.photos = photosOf(draft.photos);
    let tab = initialTab;
    let uploads = 0;
    let confirmDelete = false;
    const openDays = new Set();
    const tabs = { info: 'О туре', route: 'Дни маршрута', photos: 'Фото' };
    const textField = (label, name, fieldValue, extra = '') => `<label>${E(label)}<input name="${E(name)}" value="${E(fieldValue)}" ${extra}></label>`;
    const photoEditor = (photos, bucket) => photos.length ? `<div class="trip-photo-editor">${photos.map((photo, index) => `<div>
      ${imageTag(photo.src, photo.caption)}
      <input aria-label="Подпись к фото ${index + 1}" placeholder="Подпись к фото" data-photo-caption-edit="${bucket}:${index}" value="${E(photo.caption)}">
      ${bucket === 'gallery' ? button('На обложку', `data-photo-cover="${index}"`, 'camera', 'plain') : ''}
      ${iconButton('Удалить фото', `data-photo-remove="${bucket}:${index}"`, 'trash')}
    </div>`).join('')}</div>` : '';
    const dropzone = (bucket, label, multiple = true) => `<label class="trip-dropzone" data-drop="${bucket}">
      ${icon('upload', 21)}<strong>${E(label)}</strong><small>Выбрать файлы или перетащить сюда</small>
      <input type="file" accept="image/*" data-photos-upload="${bucket}"${multiple ? ' multiple' : ''}>
    </label>`;

    function basicFields() {
      const currencies = { RUB: 'RUB · Российский рубль', USD: 'USD · Доллар США', EUR: 'EUR · Евро', TRY: 'TRY · Турецкая лира', GBP: 'GBP · Фунт стерлингов', JPY: 'JPY · Иена', GEL: 'GEL · Лари', AED: 'AED · Дирхам', THB: 'THB · Бат' };
      if (draft.currency && !currencies[draft.currency]) currencies[draft.currency] = draft.currency;
      return `<div class="trip-editor-grid">
        <label class="trip-field-wide">Название тура <span aria-hidden="true">*</span><input required maxlength="120" name="title" placeholder="Например, каникулы в Турции" value="${E(draft.title)}"></label>
        <label>Статус<select name="status">${options(STATUSES, draft.status)}</select></label>
        <label>Желание<select name="priority">${options(PRIORITIES, draft.priority)}</select></label>
        ${textField('Начало поездки', 'startDate', draft.startDate, 'type="date"')}
        ${textField('Конец поездки', 'endDate', draft.endDate, 'type="date"')}
        ${textField('Плановый бюджет', 'budget', draft.budget || '', 'type="number" min="0" step="0.01" placeholder="0"')}
        <label>Валюта<select name="currency">${options(currencies, draft.currency || 'RUB')}</select></label>
        <label class="trip-field-wide">Описание<textarea name="description" rows="4" maxlength="5000" placeholder="Что хочется увидеть и запомнить?">${E(draft.description)}</textarea></label>
      </div>`;
    }

    function stopFields() {
      return `<div class="trip-editor-stops">
        ${draft.stops.length ? draft.stops.map((stop, index) => {
          const prefix = `data-stop-index="${index}"`;
          const field = (label, name, extra = '') => `<label>${E(label)}<input ${prefix} data-stop-field="${name}" value="${E(stop[name])}" ${extra}></label>`;
          return `<div class="trip-editor-stop">
            <div class="trip-editor-stop-header">
              <button class="trip-stop-toggle" type="button" data-open-stop="${index}" aria-expanded="${openDays.has(stop.id)}"><span class="trip-day-badge">${E(stop.day || index + 1)}</span><strong>${E(stop.title || stop.name || 'Новый день')}</strong>${icon('chevron')}</button>
              <span class="trip-stop-tools">
                ${iconButton('Передвинуть выше', `data-move-stop="${index}:-1"${index === 0 ? ' disabled' : ''}`, 'up')}
                ${iconButton('Передвинуть ниже', `data-move-stop="${index}:1"${index === draft.stops.length - 1 ? ' disabled' : ''}`, 'down')}
                ${iconButton('Удалить день', `data-remove-stop="${index}"`, 'trash')}
              </span>
            </div>
            <div class="trip-editor-stop-body"${openDays.has(stop.id) ? '' : ' hidden'}>
              <div class="trip-editor-grid">
                ${field('Номер дня', 'day', 'type="number" min="1" max="999"')}
                ${field('Дата', 'date', 'type="date"')}
                <div class="trip-city-field"><label>Город или место<input ${prefix} data-stop-field="name" value="${E(stop.name)}" placeholder="Начните вводить название" autocomplete="off" aria-autocomplete="list" aria-expanded="false" aria-controls="trip-city-${index}" role="combobox"></label><ul class="trip-city-suggestions" role="listbox" id="trip-city-${index}" hidden></ul></div>
                ${field('Название дня', 'title', 'maxlength="120" placeholder="Прогулка по городу"')}
                ${field('Широта', 'lat', 'type="number" min="-90" max="90" step="any" placeholder="41.0082"')}
                ${field('Долгота', 'lng', 'type="number" min="-180" max="180" step="any" placeholder="28.9784"')}
                ${field('Страна', 'country', 'maxlength="80" placeholder="Турция"')}
                ${field('Код страны', 'code', 'maxlength="2" placeholder="TR"')}
                <label class="trip-field-wide">План на день<textarea rows="3" maxlength="3000" ${prefix} data-stop-field="description" placeholder="Поездки, места и впечатления">${E(stop.description)}</textarea></label>
                <label class="trip-check trip-field-wide"><input type="checkbox" ${prefix} data-stop-field="visited"${stop.visited ? ' checked' : ''}> День пройден</label>
              </div>
              <div class="trip-attraction-editor">
                <div class="trip-editor-subheading"><strong>Что посмотреть</strong>${button('Добавить место', `data-add-attraction="${index}"`, 'plus', 'plain')}</div>
                ${items(stop.attractions).map((attraction, attractionIndex) => {
                  const attrPrefix = `data-attraction-index="${index}:${attractionIndex}"`;
                  return `<div class="trip-attraction-row">
                    <input aria-label="Достопримечательность" placeholder="Название места" ${attrPrefix} data-attraction-field="name" value="${E(attraction.name)}">
                    <input aria-label="Широта места" placeholder="Широта" type="number" min="-90" max="90" step="any" ${attrPrefix} data-attraction-field="lat" value="${E(attraction.lat)}">
                    <input aria-label="Долгота места" placeholder="Долгота" type="number" min="-180" max="180" step="any" ${attrPrefix} data-attraction-field="lng" value="${E(attraction.lng)}">
                    ${iconButton('Удалить место', `data-remove-attraction="${index}:${attractionIndex}"`, 'trash')}
                  </div>`;
                }).join('')}
              </div>
              ${photoEditor(stop.photos, `stop-${index}`)}
              ${dropzone(`stop-${index}`, 'Фото дня')}
            </div>
          </div>`;
        }).join('') : wrapEmpty('route', 'Добавьте первый день', 'Укажите город и места, которые хотите увидеть.')}
        ${button('Добавить день', 'data-add-stop', 'plus')}
      </div>`;
    }

    function imageFields() {
      return `<div class="trip-editor-photos">
        <div class="trip-editor-subheading"><strong>Обложка</strong>${draft.cover ? button('Убрать', 'data-cover-remove', 'x', 'plain') : ''}</div>
        ${draft.cover ? `<div class="trip-editor-cover">${imageTag(draft.cover, 'Обложка тура')}</div>` : ''}
        ${dropzone('cover', draft.cover ? 'Заменить обложку' : 'Загрузить обложку', false)}
        <div class="trip-editor-subheading"><strong>Галерея</strong></div>
        ${photoEditor(draft.photos, 'gallery')}
        ${dropzone('gallery', 'Загрузить фотографии')}
      </div>`;
    }

    const renderTab = { info: basicFields, route: stopFields, photos: imageFields };
    const photoBucket = bucket => bucket.startsWith('stop-') ? draft.stops[Number(bucket.slice(5))]?.photos : draft.photos;

    openDialog({
      title: existing ? 'Редактировать тур' : 'Новый тур',
      wide: true,
      body: `<form class="trip-editor" novalidate>
        ${tabsMarkup(tabs, tab, 'editor', 'Раздел редактора')}
        <div class="trip-editor-panel" role="tabpanel" id="trip-editor-panel" data-editor-panel></div>
        <p class="trip-editor-message" role="status" data-editor-message hidden></p>
        <div class="trip-editor-footer">
          <span data-editor-delete>${existing ? button('Удалить тур', 'data-tour-delete', 'trash', 'danger') : ''}</span>
          <span>${button('Отмена', 'data-tour-cancel', '', 'plain')}<button class="trip-button trip-button--primary" type="submit">${icon('check')} ${existing ? 'Сохранить' : 'Создать тур'}</button></span>
        </div>
      </form>`,
      onMount(root) {
        const form = root.querySelector('.trip-editor');
        const panel = form.querySelector('[data-editor-panel]');
        const message = form.querySelector('[data-editor-message]');
        addTabsKeys(form.querySelector('.trip-tabs'));
        const memo = new WeakMap();
        let searchTimer;
        let searchVersion = 0;
        const regionName = new Intl.DisplayNames(['ru'], { type: 'region' });

        function report(text = '', failure = true) {
          message.textContent = text;
          message.hidden = !text;
          message.dataset.failure = String(failure);
        }

        function render() {
          clearTimeout(searchTimer);
          searchVersion++;
          selectTab(form, panel, 'editor', tab);
          panel.innerHTML = renderTab[tab]();
          enhanceFields(panel);
        }

        function cityBox(input) {
          return input.closest('.trip-city-field').querySelector('.trip-city-suggestions');
        }

        function showCities(input, results) {
          const box = cityBox(input);
          memo.set(input, results);
          input.dataset.cityActive = '-1';
          input.removeAttribute('aria-activedescendant');
          input.setAttribute('aria-expanded', String(results.length > 0));
          box.hidden = !results.length;
          box.innerHTML = results.map((city, index) => `<li role="option" id="${box.id}-${index}" data-city-choice="${index}" aria-selected="false"><strong>${E(city.name)}</strong><small>${E(city.country ? regionName.of(city.country) : '')}</small></li>`).join('');
        }

        function chooseCity(input, index) {
          const city = memo.get(input)?.[index];
          if (!city) return;
          const stop = draft.stops[Number(input.dataset.stopIndex)];
          Object.assign(stop, { name: city.name, lat: city.lat, lng: city.lng, country: city.country ? regionName.of(city.country) : '', code: city.country });
          render();
          panel.querySelector(`[data-stop-index="${input.dataset.stopIndex}"][data-stop-field="name"]`)?.focus();
        }

        async function upload(bucket, fileList) {
          const files = photoFiles(fileList);
          if (!files.length) {
            report('Выберите файл изображения.');
            return;
          }
          const target = photoBucket(bucket);
          uploads++;
          form.querySelector('[type="submit"]').disabled = true;
          report('Подготавливаем фотографии…', false);
          const results = await Promise.allSettled((bucket === 'cover' ? files.slice(0, 1) : files).map(compressPhoto));
          const photos = results.filter(result => result.status === 'fulfilled').map(result => result.value);
          if (bucket === 'cover' && photos[0]) draft.cover = photos[0].src;
          if (bucket !== 'cover' && target) target.push(...photos);
          uploads--;
          form.querySelector('[type="submit"]').disabled = uploads > 0;
          render();
          if (!photos.length) report('Не удалось открыть изображения. Проверьте формат файлов.');
          else report(photos.length < results.length ? 'Часть файлов не удалось открыть. Проверьте формат изображений.' : '');
        }

        panel.addEventListener('input', event => {
          const input = event.target;
          const { stopIndex, stopField, attractionIndex, attractionField, photoCaptionEdit } = input.dataset;
          const value = input.type === 'checkbox' ? input.checked : input.value;
          if (input.name && Object.hasOwn(draft, input.name)) {
            draft[input.name] = input.name === 'budget' ? number(value) : value;
          }
          if (stopField) {
            const stop = draft.stops[Number(stopIndex)];
            stop[stopField] = value;
            if (stopField === 'name' || stopField === 'title' || stopField === 'day') {
              const heading = input.closest('.trip-editor-stop').querySelector('.trip-stop-toggle');
              heading.querySelector('strong').textContent = stop.title || stop.name || 'Новый день';
              heading.querySelector('.trip-day-badge').textContent = stop.day || Number(stopIndex) + 1;
            }
            if (stopField === 'name') {
              clearTimeout(searchTimer);
              const query = String(value).trim();
              const version = ++searchVersion;
              if (query.length < 2) showCities(input, []);
              else searchTimer = setTimeout(async () => {
                try {
                  const cities = await citySearch(query);
                  if (version === searchVersion && input.isConnected && document.activeElement === input) showCities(input, items(cities).slice(0, 7));
                } catch {
                  if (version === searchVersion && input.isConnected) showCities(input, []);
                }
              }, 120);
            }
          }
          if (attractionField) {
            const [stop, attraction] = attractionIndex.split(':').map(Number);
            draft.stops[stop].attractions[attraction][attractionField] = value;
          }
          if (photoCaptionEdit) {
            const [bucket, index] = photoCaptionEdit.split(':');
            photoBucket(bucket)[Number(index)].caption = value;
          }
        });

        panel.addEventListener('focusout', event => {
          if (event.target.dataset.stopField === 'name') showCities(event.target, []);
        });
        panel.addEventListener('keydown', event => {
          const input = event.target;
          if (input.dataset.stopField !== 'name' || cityBox(input).hidden) return;
          const choices = [...cityBox(input).querySelectorAll('[data-city-choice]')];
          const active = Number(input.dataset.cityActive);
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            const index = event.key === 'ArrowDown' ? (active + 1) % choices.length : (active > 0 ? active - 1 : choices.length - 1);
            input.dataset.cityActive = index;
            input.setAttribute('aria-activedescendant', choices[index].id);
            choices.forEach((choice, i) => choice.setAttribute('aria-selected', i === index));
          }
          if (event.key === 'Enter' && active >= 0) {
            event.preventDefault();
            chooseCity(input, active);
          }
          if (event.key === 'Escape') {
            event.stopPropagation();
            showCities(input, []);
          }
        });
        panel.addEventListener('pointerdown', event => {
          const target = event.target.closest('[data-city-choice]');
          if (!target) return;
          event.preventDefault();
          chooseCity(target.closest('.trip-city-field').querySelector('input'), Number(target.dataset.cityChoice));
        });
        panel.addEventListener('change', event => {
          if (event.target.dataset.photosUpload) upload(event.target.dataset.photosUpload, event.target.files);
        });
        panel.addEventListener('dragover', event => {
          const zone = event.target.closest('[data-drop]');
          if (!zone) return;
          event.preventDefault();
          zone.classList.add('is-dragging');
        });
        panel.addEventListener('dragleave', event => {
          const zone = event.target.closest('[data-drop]');
          if (zone && !zone.contains(event.relatedTarget)) zone.classList.remove('is-dragging');
        });
        panel.addEventListener('drop', event => {
          const zone = event.target.closest('[data-drop]');
          if (!zone) return;
          event.preventDefault();
          zone.classList.remove('is-dragging');
          upload(zone.dataset.drop, event.dataTransfer.files);
        });

        form.addEventListener('click', event => {
          const trigger = event.target.closest('button');
          if (!trigger) return;
          const data = trigger.dataset;
          if (data.editorTab) {
            tab = data.editorTab;
            render();
          }
          if (data.tourCancel !== undefined) existing ? detail(id) : browse();
          if (data.tourDelete !== undefined) {
            if (!confirmDelete) {
              confirmDelete = true;
              report('Удалить этот тур, фотографии и расходы? Нажмите «Подтвердить удаление».');
              trigger.textContent = 'Подтвердить удаление';
            } else {
              update(state => { state.tours = items(state.tours).filter(tour => String(tour.id) !== String(id)); });
              notify('Тур удалён');
              browse();
            }
          }
          if (data.openStop !== undefined) {
            const stop = draft.stops[Number(data.openStop)];
            const expanded = !openDays.has(stop.id);
            if (expanded) openDays.add(stop.id);
            else openDays.delete(stop.id);
            trigger.setAttribute('aria-expanded', String(expanded));
            trigger.closest('.trip-editor-stop').querySelector('.trip-editor-stop-body').hidden = !expanded;
          }
          if (data.addStop !== undefined) {
            const day = Math.max(0, ...draft.stops.map(stop => number(stop.day))) + 1;
            const stop = blankStop(day);
            draft.stops.push(stop);
            openDays.add(stop.id);
            render();
            panel.querySelector(`[data-stop-index="${draft.stops.length - 1}"][data-stop-field="name"]`).focus();
          }
          if (data.removeStop !== undefined) {
            const [removed] = draft.stops.splice(Number(data.removeStop), 1);
            openDays.delete(removed.id);
            render();
          }
          if (data.moveStop) {
            const [index, direction] = data.moveStop.split(':').map(Number);
            const destination = index + direction;
            const stop = draft.stops[index];
            const other = draft.stops[destination];
            [stop.day, other.day] = [other.day, stop.day];
            [stop.date, other.date] = [other.date, stop.date];
            [draft.stops[index], draft.stops[destination]] = [other, stop];
            render();
          }
          if (data.addAttraction !== undefined) {
            const index = Number(data.addAttraction);
            const list = draft.stops[index].attractions;
            list.push({ name: '', lat: '', lng: '', visited: false });
            render();
            panel.querySelector(`[data-attraction-index="${index}:${list.length - 1}"]`).focus();
          }
          if (data.removeAttraction) {
            const [stop, attraction] = data.removeAttraction.split(':').map(Number);
            draft.stops[stop].attractions.splice(attraction, 1);
            render();
          }
          if (data.photoCover !== undefined) {
            draft.cover = draft.photos[Number(data.photoCover)].src;
            render();
          }
          if (data.coverRemove !== undefined) {
            draft.cover = '';
            render();
          }
          if (data.photoRemove) {
            const [bucket, index] = data.photoRemove.split(':');
            photoBucket(bucket).splice(Number(index), 1);
            render();
          }
        });

        function validatePoint(point) {
          const hasCoordinate = value => value !== '' && value != null;
          return (!hasCoordinate(point.lat) && !hasCoordinate(point.lng)) || canFocus(point);
        }

        function fail(section, messageText, selector, stop?) {
          tab = section;
          if (stop) openDays.add(stop.id);
          render();
          report(messageText);
          form.querySelector(selector)?.focus();
        }

        form.addEventListener('submit', event => {
          event.preventDefault();
          if (uploads) return;
          draft.title = String(draft.title ?? '').trim();
          if (!draft.title) return fail('info', 'Укажите название тура.', '[name="title"]');
          if (draft.startDate && draft.endDate && draft.endDate < draft.startDate) {
            return fail('info', 'Дата окончания должна быть в день начала поездки или позже.', '[name="endDate"]');
          }
          if (draft.budget < 0) return fail('info', 'Бюджет должен быть не меньше нуля.', '[name="budget"]');
          for (const [index, stop] of draft.stops.entries()) {
            if (!stop.name.trim() && !stop.title.trim()) return fail('route', 'Укажите город или название дня.', `[data-stop-index="${index}"][data-stop-field="name"]`, stop);
            if (!validatePoint(stop)) return fail('route', 'Укажите широту от −90 до 90 и долготу от −180 до 180.', `[data-stop-index="${index}"][data-stop-field="lat"]`, stop);
            const attraction = stop.attractions.findIndex(place => !validatePoint(place));
            if (attraction >= 0) return fail('route', 'Проверьте широту и долготу достопримечательности.', `[data-attraction-index="${index}:${attraction}"][data-attraction-field="lat"]`, stop);
          }
          const withCoordinates = point => ({ ...point, lat: canFocus(point) ? Number(point.lat) : null, lng: canFocus(point) ? Number(point.lng) : null });
          const stops = draft.stops.map((stop, index) => {
            const day = Math.max(1, Math.min(999, Math.round(number(stop.day) || index + 1)));
            const date = draft.startDate && !stop.date ? new Date(absoluteDate(draft.startDate) + (day - 1) * 86400000).toISOString().slice(0, 10) : stop.date;
            return withCoordinates({
              ...stop, day, date, name: stop.name.trim(), title: stop.title.trim(), code: (stop.code || '').toUpperCase().trim(),
              attractions: stop.attractions.filter(place => String(place.name ?? '').trim()).map(place => withCoordinates({ ...place, name: String(place.name).trim() })),
            });
          }).sort((first, second) => first.day - second.day);
          const saved = { ...draft, stops };
          const next = update(state => {
            state.tours ||= [];
            const index = state.tours.findIndex(tour => String(tour.id) === String(saved.id));
            if (index >= 0) state.tours[index] = saved;
            else state.tours.push(saved);
          });
          if (next === false) return;
          selectTour(saved.id);
          notify(existing ? 'Изменения сохранены' : 'Тур добавлен');
          detail(saved.id);
        });
        render();
      },
    });
  }

  return { browse, detail, edit, lightbox, card };
}
