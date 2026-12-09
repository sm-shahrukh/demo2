// Shared hotel search controls used on the listing and options pages.
window.initHotelSearchPickers = ({ checkIn, checkOut, selects }) => {
  const $ = (selector) => document.querySelector(selector);
  const parseDate = (value) => new Date(`${value}T12:00:00`);
  function renderSearchDate(input) {
    const output = document.querySelector(`[data-date-display="${input.id}"]`);
    output.replaceChildren();
    if (!input.value) return;
    const date = parseDate(input.value);
    output.append(document.createTextNode(`${date.getDate()} `));
    const suffix = document.createElement('span');
    suffix.textContent = `${new Intl.DateTimeFormat('en', { month: 'short' }).format(date)} ’${String(date.getFullYear()).slice(-2)}`;
    output.append(suffix);
  }
  [checkIn, checkOut].forEach((input) => {
    input.addEventListener('change', () => renderSearchDate(input));
  });
  renderSearchDate(checkIn);
  renderSearchDate(checkOut);
  // Reuse the flight search popup surface while keeping native values for the search logic.
  function makePicker(title) {
    const popup = document.createElement('div');
    popup.className = 'popup booking-popup service-picker hotel-listing-popup';
    popup.setAttribute('popover', 'auto'); popup.setAttribute('role', 'dialog'); popup.setAttribute('aria-label', title);
    const header = document.createElement('div'); header.className = 'hotel-picker-heading';
    const heading = document.createElement('h2'); heading.textContent = title;
    const close = document.createElement('button'); close.type = 'button'; close.className = 'hotel-picker-close'; close.textContent = '×'; close.setAttribute('aria-label', `Close ${title}`);
    close.addEventListener('click', () => popup.hidePopover()); header.append(heading, close);
    const body = document.createElement('div'); body.className = 'hotel-picker-body';
    popup.append(header, body); document.body.append(popup);
    popup.addEventListener('toggle', () => { if (!popup.matches(':popover-open') && popup.activeTrigger) popup.activeTrigger.setAttribute('aria-expanded', 'false'); });
    return { popup, body, heading };
  }
  function showPicker(picker, trigger) {
    if (picker.popup.matches(':popover-open')) return;
    picker.popup.activeTrigger = trigger;
    picker.popup.showPopover();
    const rect = trigger.closest('.hotel-search-cell').getBoundingClientRect();
    const width = Math.min(350, innerWidth - 32);
    const height = picker.popup.offsetHeight;
    const bottomSpace = innerHeight - rect.bottom - 12;
    const top = bottomSpace >= Math.min(height, 240) || bottomSpace >= rect.top - 12 ? rect.bottom + 6 : rect.top - height - 6;
    picker.popup.style.left = `${Math.max(16, Math.min(rect.left, innerWidth - width - 16))}px`;
    picker.popup.style.top = `${Math.max(12, Math.min(top, innerHeight - Math.min(height, innerHeight - 24) - 12))}px`;
    trigger.setAttribute('aria-expanded', 'true');
  }
  for (const [id, title] of selects) {
    const select = $(`#${id}`);
    const picker = makePicker(`Choose ${title.toLowerCase()}`);
    const trigger = document.createElement('button'); trigger.type = 'button'; trigger.className = 'hotel-picker-trigger';
    trigger.setAttribute('aria-haspopup', 'dialog'); trigger.setAttribute('aria-expanded', 'false'); trigger.setAttribute('aria-label', `Choose ${title.toLowerCase()}`);
    trigger.textContent = select.selectedOptions[0].textContent;
    select.classList.add('hotel-picker-input'); select.tabIndex = -1;
    select.after(trigger);
    const render = () => {
      picker.body.replaceChildren();
      [...select.options].forEach((option) => {
        const button = document.createElement('button'); button.type = 'button'; button.className = 'service-picker-option'; button.textContent = option.textContent;
        button.setAttribute('aria-pressed', String(option.selected));
        button.addEventListener('click', () => { select.value = option.value; trigger.textContent = option.textContent; select.dispatchEvent(new Event('change', { bubbles: true })); picker.popup.hidePopover(); trigger.focus(); });
        picker.body.append(button);
      });
    };
    trigger.addEventListener('click', () => { render(); showPicker(picker, trigger); });
  }
  const datePicker = makePicker('Choose date');
  datePicker.popup.classList.add('calendar-popup');
  let dateField, dateTrigger, dateMonth;
  function renderCalendar() {
    datePicker.body.replaceChildren();
    const header = document.createElement('div'); header.className = 'hotel-picker-month';
    const previous = document.createElement('button'); previous.type = 'button'; previous.textContent = '‹'; previous.setAttribute('aria-label', 'Previous month');
    const next = document.createElement('button'); next.type = 'button'; next.textContent = '›'; next.setAttribute('aria-label', 'Next month');
    const month = document.createElement('strong'); month.textContent = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' }).format(dateMonth);
    previous.addEventListener('click', () => { dateMonth = new Date(dateMonth.getFullYear(), dateMonth.getMonth() - 1, 1); renderCalendar(); });
    next.addEventListener('click', () => { dateMonth = new Date(dateMonth.getFullYear(), dateMonth.getMonth() + 1, 1); renderCalendar(); });
    header.append(previous, month, next); datePicker.body.append(header);
    const grid = document.createElement('div'); grid.className = 'calendar-grid';
    ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].forEach((label) => { const day = document.createElement('span'); day.className = 'calendar-weekday'; day.textContent = label; grid.append(day); });
    const first = new Date(dateMonth.getFullYear(), dateMonth.getMonth(), 1);
    for (let i = 0; i < (first.getDay() + 6) % 7; i++) grid.append(document.createElement('span'));
    for (let day = 1; day <= new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate(); day++) {
      const date = new Date(first.getFullYear(), first.getMonth(), day);
      const value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const button = document.createElement('button'); button.type = 'button'; button.className = 'hotel-picker-day'; button.textContent = String(day);
      button.setAttribute('aria-label', new Intl.DateTimeFormat('en', { dateStyle: 'full' }).format(date)); button.setAttribute('aria-pressed', String(value === dateField.value));
      button.disabled = dateField === checkOut && Boolean(checkIn.value) && value <= checkIn.value;
      button.addEventListener('click', () => { dateField.value = value; dateField.dispatchEvent(new Event('change', { bubbles: true })); datePicker.popup.hidePopover(); dateTrigger.focus(); });
      grid.append(button);
    }
    datePicker.body.append(grid);
  }
  [checkIn, checkOut].forEach((input) => {
    const trigger = document.createElement('button'); trigger.type = 'button'; trigger.className = 'hotel-date-picker-trigger';
    trigger.setAttribute('aria-label', `Choose ${input === checkIn ? 'check-in' : 'check-out'} date`); trigger.setAttribute('aria-haspopup', 'dialog'); trigger.setAttribute('aria-expanded', 'false');
    input.classList.add('hotel-picker-input'); input.tabIndex = -1; input.parentElement.append(trigger);
    trigger.addEventListener('click', () => { dateField = input; dateTrigger = trigger; const current = parseDate(input.value); dateMonth = new Date(current.getFullYear(), current.getMonth(), 1); datePicker.heading.textContent = input === checkIn ? 'Check-in date' : 'Check-out date'; renderCalendar(); showPicker(datePicker, trigger); });
  });
  window.addEventListener('resize', () => { document.querySelectorAll('.hotel-listing-popup:popover-open').forEach((popup) => popup.hidePopover()); });
};
