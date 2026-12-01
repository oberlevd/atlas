import './journey.css';

const DURATION = 6000;
const symbols = {
  play: '<path d="m9 5 11 7-11 7Z" fill="currentColor" stroke="none"/>',
  pause: '<path d="M9 6v12M16 6v12" stroke-width="3"/>',
  previous: '<path d="m15 6-6 6 6 6"/>',
  next: '<path d="m9 6 6 6-6 6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  replay: '<path d="M5 7v5h5M5.5 11a7 7 0 1 1 1 6"/>',
  pin: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2"/>',
};
const glyph = name => `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${symbols[name]}</svg>`;
const imageSource = value => typeof value === 'string' && /^(\/images\/[\w./-]+|https?:\/\/[^\s]+|data:image\/(?:jpeg|png|webp|gif);base64,[a-z\d+/=]+)$/i.test(value) ? value : '';

export function createJourneyPlayer(host, { getTour, focusPoint, notify, escape, formatDate }) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let cities = [];
  let tour;
  let index = 0;
  let playing = false;
  let completed = false;
  let elapsed = 0;
  let lastFrame = 0;
  let frame;
  let opener;
  let destroyed = false;

  host.classList.add('journey-player');
  host.hidden = true;
  host.setAttribute('role', 'region');
  host.setAttribute('aria-label', 'Просмотр маршрута');

  function pause() {
    playing = false;
    cancelAnimationFrame(frame);
    if (!host.hidden) updateControls();
  }

  function updateControls() {
    const toggle = host.querySelector('[data-journey="toggle"]');
    if (!toggle) return;
    toggle.innerHTML = glyph(completed ? 'replay' : playing ? 'pause' : 'play');
    toggle.setAttribute('aria-label', completed ? 'Посмотреть маршрут снова' : playing ? 'Пауза' : 'Продолжить просмотр');
    toggle.title = toggle.getAttribute('aria-label');
    host.querySelector('[data-journey="previous"]').disabled = index === 0;
    host.querySelector('[data-journey="next"]').disabled = index === cities.length - 1;
    host.querySelector('.journey-state').textContent = completed ? 'Маршрут просмотрен' : playing ? 'Путешествуем по маршруту' : 'Просмотр на паузе';
    host.classList.toggle('is-playing', playing);
  }

  function render() {
    const city = cities[index];
    const focusedAction = host.contains(document.activeElement) ? (document.activeElement as HTMLElement).dataset.journey : null;
    const photo = imageSource(city.photos?.[0]?.src || tour.cover);
    const days = city.firstDay === city.lastDay ? `День ${city.firstDay}` : `Дни ${city.firstDay}–${city.lastDay}`;
    host.innerHTML = `
      <div class="journey-progress" aria-label="Остановки маршрута">
        ${cities.map((point, step) => `<button type="button" data-journey="step" data-step="${step}" class="journey-segment ${step < index ? 'is-complete' : ''} ${step === index ? 'is-current' : ''}" aria-label="${escape(point.name)}, остановка ${step + 1}" ${step === index ? 'aria-current="step"' : ''}><span></span></button>`).join('')}
      </div>
      <div class="journey-row">
        <div class="journey-photo">${photo ? `<img src="${escape(photo)}" alt="" loading="eager">` : glyph('pin')}</div>
        <div class="journey-description" aria-live="polite" aria-atomic="true">
          <span class="journey-day">${days}${city.date ? ' · ' + escape(formatDate(city.date)) : ''}</span>
          <strong>${escape(city.name)}</strong>
          <span class="journey-state"></span>
        </div>
        <button type="button" class="journey-close" data-journey="close" aria-label="Закрыть просмотр маршрута" title="Закрыть просмотр">${glyph('close')}</button>
      </div>
      <div class="journey-bottom">
        <span class="journey-tour" title="${escape(tour.title)}">${escape(tour.title)}</span>
        <div class="journey-controls">
          <button type="button" data-journey="previous" aria-label="Предыдущий город" title="Предыдущий город">${glyph('previous')}</button>
          <button type="button" class="journey-toggle" data-journey="toggle"></button>
          <button type="button" data-journey="next" aria-label="Следующий город" title="Следующий город">${glyph('next')}</button>
        </div>
      </div>`;
    host.style.setProperty('--journey-progress', `${elapsed / DURATION * 100}%`);
    updateControls();
    if (focusedAction) {
      const nextFocus = host.querySelector(`[data-journey="${focusedAction}"]:not(:disabled)`) || host.querySelector('[data-journey="toggle"]');
      nextFocus?.focus({ preventScroll: true });
    }
  }

  function visit(nextIndex) {
    index = Math.max(0, Math.min(nextIndex, cities.length - 1));
    elapsed = 0;
    completed = false;
    lastFrame = performance.now();
    render();
    focusPoint({ ...cities[index], tripId: tour.id });
  }

  function tick(timestamp) {
    if (!playing || host.hidden || destroyed) return;
    elapsed += timestamp - lastFrame;
    lastFrame = timestamp;
    if (elapsed >= DURATION) {
      if (index < cities.length - 1) visit(index + 1);
      else {
        elapsed = DURATION;
        completed = true;
        pause();
      }
    }
    host.style.setProperty('--journey-progress', `${Math.min(100, elapsed / DURATION * 100)}%`);
    if (playing) frame = requestAnimationFrame(tick);
  }

  function play() {
    if (document.hidden) return;
    if (completed) visit(0);
    playing = true;
    lastFrame = performance.now();
    updateControls();
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(tick);
  }

  function start() {
    if (destroyed) return;
    pause();
    tour = getTour();
    cities = [];
    for (const point of tour?.stops ?? []) {
      if (!Number.isFinite(point.lat) || !Number.isFinite(point.lng)) continue;
      const previous = cities.at(-1);
      if (previous && Math.abs(previous.lat - point.lat) < 0.0001 && Math.abs(previous.lng - point.lng) < 0.0001) {
        previous.lastDay = point.day || previous.lastDay;
        if (!previous.photos?.length && point.photos?.length) previous.photos = point.photos;
      } else {
        cities.push({ ...point, firstDay: point.day || cities.length + 1, lastDay: point.day || cities.length + 1 });
      }
    }
    if (!cities.length) {
      stop();
      notify('Добавьте города с координатами в маршрут, чтобы начать просмотр.');
      return;
    }
    if (host.hidden) opener = document.activeElement;
    host.hidden = false;
    visit(0);
    if (!reduced.matches) play();
    host.querySelector('[data-journey="toggle"]').focus({ preventScroll: true });
  }

  function stop() {
    const restoreFocus = host.contains(document.activeElement);
    pause();
    host.hidden = true;
    host.replaceChildren();
    if (restoreFocus) opener?.focus?.({ preventScroll: true });
  }

  function handleClick(event) {
    const button = event.target.closest('[data-journey]');
    if (!button || !host.contains(button)) return;
    event.stopPropagation();
    const action = button.dataset.journey;
    if (action === 'close') stop();
    if (action === 'toggle') playing ? pause() : play();
    if (action === 'previous') visit(index - 1);
    if (action === 'next') visit(index + 1);
    if (action === 'step') visit(Number(button.dataset.step));
  }

  function handleKey(event) {
    if (event.key === 'Escape') { event.preventDefault(); stop(); }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      visit(index + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  }

  function visibilityChanged() {
    if (document.hidden) pause();
  }

  function motionChanged() {
    if (reduced.matches) pause();
  }

  host.addEventListener('click', handleClick);
  host.addEventListener('keydown', handleKey);
  document.addEventListener('visibilitychange', visibilityChanged);
  reduced.addEventListener('change', motionChanged);

  function destroy() {
    stop();
    destroyed = true;
    host.removeEventListener('click', handleClick);
    host.removeEventListener('keydown', handleKey);
    document.removeEventListener('visibilitychange', visibilityChanged);
    reduced.removeEventListener('change', motionChanged);
  }

  return { start, stop, destroy };
}
