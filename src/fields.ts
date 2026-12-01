import './fields.css';

const monthName = new Intl.DateTimeFormat('ru', { month: 'long', year: 'numeric' });
const fullDate = new Intl.DateTimeFormat('ru', { dateStyle: 'long' });
const key = (date: Date) => [date.getFullYear(), date.getMonth() + 1, date.getDate()]
  .map((part, index) => String(part).padStart(index ? 2 : 4, '0')).join('-');

export function enhanceFields(root: ParentNode) {
  for (const input of root.querySelectorAll<HTMLInputElement>('input[type=date]:not([data-calendar])')) {
    if (!HTMLElement.prototype.showPopover) continue;
    input.dataset.calendar = '';
    input.classList.add('visually-hidden');
    input.tabIndex = -1;
    input.setAttribute('aria-hidden', 'true');
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'field-control';
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-expanded', 'false');
    const popup = document.createElement('div');
    popup.popover = 'auto';
    popup.className = 'date-popup';
    popup.setAttribute('role', 'dialog');
    popup.setAttribute('aria-label', 'Календарь');
    const label = input.closest('label');
    const fieldName = label?.textContent?.trim() || 'Дата';
    const dateFor = (value: string) => new Date(value + 'T12:00:00');
    let shown = new Date();
    function sync() {
      const value = input.value ? fullDate.format(dateFor(input.value)) : 'Выбрать дату';
      trigger.textContent = value;
      trigger.setAttribute('aria-label', fieldName + ' · ' + value);
    }
    function choose(value: string) {
      input.value = value;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
      sync();
      popup.hidePopover();
      trigger.focus();
    }
    function paint() {
      const year = shown.getFullYear();
      const month = shown.getMonth();
      const blanks = (new Date(year, month, 1).getDay() + 6) % 7;
      const days = new Date(year, month + 1, 0).getDate();
      popup.innerHTML = '<div class="date-nav"><button type="button" data-month="-1" aria-label="Предыдущий месяц">‹</button><strong aria-live="polite">' +
        monthName.format(shown) + '</strong><button type="button" data-month="1" aria-label="Следующий месяц">›</button></div>' +
        '<div class="date-grid">' + ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(day => '<span>' + day + '</span>').join('') +
        '<span></span>'.repeat(blanks) + Array.from({ length: days }, (_, i) => {
          const date = new Date(year, month, i + 1);
          const value = key(date);
          const disabled = (input.min && value < input.min) || (input.max && value > input.max);
          return '<button type="button" data-date="' + value + '" aria-label="' + fullDate.format(date) +
            '" aria-pressed="' + (value === input.value) + '"' + (disabled ? ' disabled' : '') + '>' + (i + 1) + '</button>';
        }).join('') + '</div><div class="date-footer"><button type="button" data-date="' + key(new Date()) +
        '">Сегодня</button><button type="button" data-date="">Очистить</button></div>';
    }
    popup.addEventListener('click', event => {
      const button = (event.target as Element).closest('button');
      if (!button) return;
      if (button.dataset.month) {
        const direction = button.dataset.month;
        shown = new Date(shown.getFullYear(), shown.getMonth() + Number(direction), 1);
        paint();
        popup.querySelector<HTMLButtonElement>('[data-month="' + direction + '"]')?.focus();
      } else if (button.dataset.date !== undefined) choose(button.dataset.date);
    });
    popup.addEventListener('toggle', () => trigger.setAttribute('aria-expanded', String(popup.matches(':popover-open'))));
    trigger.addEventListener('click', event => {
      event.preventDefault();
      if (popup.matches(':popover-open')) return popup.hidePopover();
      shown = input.value ? dateFor(input.value) : new Date();
      paint();
      popup.showPopover();
      const rect = trigger.getBoundingClientRect();
      popup.style.left = Math.max(8, Math.min(rect.left, innerWidth - popup.offsetWidth - 8)) + 'px';
      const below = rect.bottom + 6;
      popup.style.top = Math.max(8, below + popup.offsetHeight < innerHeight ? below : rect.top - popup.offsetHeight - 6) + 'px';
      (popup.querySelector<HTMLButtonElement>('[aria-pressed=true]') ?? popup.querySelector('button'))?.focus();
    });
    input.addEventListener('change', sync);
    input.after(trigger, popup);
    sync();
  }
}

export function ratingField(value: number) {
  return '<fieldset class="rating-field"><legend>Оценка</legend><div class="rating-options">' +
    [0, 1, 2, 3, 4, 5].map(n => '<label><input type="radio" name="rating" value="' + n +
      '"' + (n === value ? ' checked' : '') + '><span>' + (n ? n + ' ★' : 'Без оценки') + '</span></label>').join('') + '</div></fieldset>';
}
