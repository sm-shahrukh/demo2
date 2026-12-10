(() => {
  // Activate the Insurance tab when arriving via index.html#insurance.
  if (location.hash === '#insurance') {
    const insuranceRadio = document.getElementById('service-insurance');
    if (insuranceRadio) {
      insuranceRadio.checked = true;
      insuranceRadio.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  const form = document.getElementById('insurance-search-form');
  if (!form) return;

  const PACKAGES = [
    { value: 'single-trip', label: 'Single Trip' },
    { value: 'annual-multi-trip', label: 'Annual Multi-Trip' },
    { value: 'family-plan', label: 'Family Plan' },
    { value: 'student-plan', label: 'Student Plan' },
    { value: 'schengen-visa', label: 'Schengen Visa' },
    { value: 'umrah-ziyarat', label: 'Umrah & Ziyarat' },
  ];

  const TRAVEL_TYPES = [
    { value: 'worldwide', label: 'Worldwide' },
    { value: 'worldwide-excl-usa', label: 'Worldwide (Excl. USA & Canada)' },
    { value: 'schengen', label: 'Schengen' },
    { value: 'asia-middle-east', label: 'Asia & Middle East' },
    { value: 'domestic', label: 'Domestic' },
  ];

  const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const inputs = {
    package: document.getElementById('ins-package'),
    travelType: document.getElementById('ins-travel-type'),
    dob: document.getElementById('ins-dob'),
    start: document.getElementById('ins-start'),
    end: document.getElementById('ins-end'),
  };

  const triggers = {
    package: document.getElementById('ins-package-trigger'),
    travelType: document.getElementById('ins-travel-type-trigger'),
    dob: document.getElementById('ins-dob-trigger'),
    start: document.getElementById('ins-start-trigger'),
    end: document.getElementById('ins-end-trigger'),
  };

  const displays = {
    package: form.querySelector('[data-ins-display="package"]'),
    travelType: form.querySelector('[data-ins-display="travelType"]'),
    dob: form.querySelector('[data-ins-display="dob"]'),
    start: form.querySelector('[data-ins-display="start"]'),
    end: form.querySelector('[data-ins-display="end"]'),
  };

  const captions = {
    package: form.querySelector('[data-ins-caption="package"]'),
    travelType: form.querySelector('[data-ins-caption="travelType"]'),
    dob: form.querySelector('[data-ins-caption="dob"]'),
    start: form.querySelector('[data-ins-caption="start"]'),
    end: form.querySelector('[data-ins-caption="end"]'),
  };

  const errorEl = document.getElementById('insurance-search-error');

  const parseDate = (iso) => new Date(`${iso}T12:00:00`);
  const toIso = (date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const renderDateElement = (target, iso) => {
    if (!target) return;
    target.replaceChildren();
    if (!iso) {
      target.textContent = 'Select';
      return;
    }
    const d = parseDate(iso);
    if (Number.isNaN(d.getTime())) {
      target.textContent = 'Select';
      return;
    }
    target.append(document.createTextNode(`${String(d.getDate()).padStart(2, '0')} `));
    const suffix = document.createElement('span');
    suffix.textContent = `${new Intl.DateTimeFormat('en', { month: 'short' }).format(d)} ’${String(d.getFullYear()).slice(-2)}`;
    target.append(suffix);
  };
  const formatWeekday = (iso) => {
    const d = parseDate(iso);
    if (Number.isNaN(d.getTime())) return '';
    return new Intl.DateTimeFormat('en', { weekday: 'long' }).format(d);
  };
  const addDays = (iso, days) => {
    const d = parseDate(iso);
    d.setDate(d.getDate() + days);
    return toIso(d);
  };

  const setError = (msg) => {
    if (errorEl) errorEl.textContent = msg || '';
  };

  const syncDisplays = () => {
    const pkgMatch = PACKAGES.find((p) => p.value === inputs.package.value);
    displays.package.textContent = pkgMatch ? pkgMatch.label : 'Select';
    displays.package.classList.toggle('is-placeholder', !pkgMatch);
    if (captions.package) {
      captions.package.textContent = pkgMatch ? 'Selected package' : 'Choose coverage plan';
    }

    const typeMatch = TRAVEL_TYPES.find((t) => t.value === inputs.travelType.value);
    displays.travelType.textContent = typeMatch ? typeMatch.label : 'Select';
    displays.travelType.classList.toggle('is-placeholder', !typeMatch);
    if (captions.travelType) {
      captions.travelType.textContent = typeMatch ? 'Selected region' : 'Choose destination region';
    }

    renderDateElement(displays.dob, inputs.dob.value);
    renderDateElement(displays.start, inputs.start.value);
    renderDateElement(displays.end, inputs.end.value);

    if (captions.dob) captions.dob.textContent = formatWeekday(inputs.dob.value);
    if (captions.start) captions.start.textContent = formatWeekday(inputs.start.value);
    if (captions.end) captions.end.textContent = formatWeekday(inputs.end.value);
  };

  // Pre-fill from URL params when present (e.g. on insurance-listing.html).
  const params = new URLSearchParams(location.search);
  if (params.has('package') && PACKAGES.some((p) => p.value === params.get('package'))) {
    inputs.package.value = params.get('package');
  }
  if (params.has('travelType') && TRAVEL_TYPES.some((t) => t.value === params.get('travelType'))) {
    inputs.travelType.value = params.get('travelType');
  }
  if (params.get('dob')) inputs.dob.value = params.get('dob');
  if (params.get('startDate')) inputs.start.value = params.get('startDate');
  if (params.get('endDate')) inputs.end.value = params.get('endDate');
  if (params.get('coverage')) {
    const covInput = form.querySelector(`input[name="insuranceCoverage"][value="${CSS.escape(params.get('coverage'))}"]`);
    if (covInput) covInput.checked = true;
  }

  if (inputs.end.value < inputs.start.value) {
    inputs.end.value = addDays(inputs.start.value, 1);
  }
  syncDisplays();

  // Shared popover factory matching the Flights & Hotels picker surface.
  const popups = [];
  const createPopup = (title, extraClass = '') => {
    const popup = document.createElement('div');
    popup.className = `popup booking-popup hotel-popup border rounded-4 shadow-lg service-picker ${extraClass}`.trim();
    popup.setAttribute('popover', 'auto');
    popup.setAttribute('role', 'dialog');
    popup.setAttribute('aria-label', title);

    const heading = document.createElement('div');
    heading.className = 'hotel-popup-heading';
    const headingText = document.createElement('h2');
    headingText.textContent = title;
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'hotel-popup-close';
    closeBtn.setAttribute('aria-label', `Close ${title}`);
    closeBtn.textContent = '×';
    closeBtn.addEventListener('click', () => popup.hidePopover());
    heading.append(headingText, closeBtn);

    const body = document.createElement('div');
    body.className = 'hotel-popup-body';
    popup.append(heading, body);
    document.body.append(popup);
    popups.push(popup);
    return { popup, body, headingText };
  };

  const positionPopup = (popup, anchor) => {
    const rect = anchor.getBoundingClientRect();
    const width = Math.min(350, window.innerWidth - 32);
    popup.style.width = `${width}px`;
    const height = popup.offsetHeight || 280;
    const below = window.innerHeight - rect.bottom - 12;
    const above = rect.top - 12;
    const top =
      below >= Math.min(height, 240) || below >= above
        ? rect.bottom + 6
        : Math.max(12, rect.top - height - 6);
    popup.style.left = `${Math.max(16, Math.min(rect.left, window.innerWidth - width - 16))}px`;
    popup.style.top = `${Math.max(12, Math.min(top, window.innerHeight - Math.min(height, window.innerHeight - 24) - 12))}px`;
  };

  const bindOptionPopup = (key, title, options) => {
    const { popup, body } = createPopup(title);
    body.classList.add('hotel-popup-options');
    const trigger = triggers[key];
    const hiddenInput = inputs[key];

    const renderOptions = () => {
      body.replaceChildren();
      options.forEach((opt) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'service-picker-option';
        btn.textContent = opt.label;
        btn.setAttribute('aria-pressed', String(hiddenInput.value === opt.value));
        btn.addEventListener('click', () => {
          hiddenInput.value = opt.value;
          setError('');
          syncDisplays();
          popup.hidePopover();
          trigger.focus();
        });
        body.append(btn);
      });
    };

    popup.addEventListener('toggle', () => {
      trigger.setAttribute('aria-expanded', String(popup.matches(':popover-open')));
    });

    trigger.addEventListener('click', () => {
      if (popup.matches(':popover-open')) {
        popup.hidePopover();
        return;
      }
      renderOptions();
      popup.showPopover();
      positionPopup(popup, trigger.closest('.journey-cell') || trigger);
    });

    return { popup, renderOptions };
  };

  const packagePicker = bindOptionPopup('package', 'Choose package', PACKAGES);
  const travelTypePicker = bindOptionPopup('travelType', 'Choose travel type', TRAVEL_TYPES);

  // Calendar popup for Date of Birth, Start Date, and End Date.
  const calendar = createPopup('Choose date', 'calendar-popup');
  let activeDateKey = 'start';
  let viewDate = parseDate(inputs.start.value);

  const renderCalendar = () => {
    calendar.body.replaceChildren();
    const isDob = activeDateKey === 'dob';
    calendar.headingText.textContent =
      activeDateKey === 'dob'
        ? 'Date of Birth'
        : activeDateKey === 'start'
          ? 'Start Date'
          : 'End Date';

    if (isDob) {
      const selectors = document.createElement('div');
      selectors.className = 'insurance-dob-selectors';

      const monthSelect = document.createElement('select');
      monthSelect.setAttribute('aria-label', 'Birth month');
      MONTHS.forEach((m, idx) => {
        const opt = document.createElement('option');
        opt.value = String(idx);
        opt.textContent = m;
        opt.selected = idx === viewDate.getMonth();
        monthSelect.append(opt);
      });
      monthSelect.addEventListener('change', () => {
        viewDate = new Date(viewDate.getFullYear(), Number(monthSelect.value), 1);
        renderCalendar();
      });

      const yearSelect = document.createElement('select');
      yearSelect.setAttribute('aria-label', 'Birth year');
      const currentYear = new Date().getFullYear();
      for (let y = currentYear; y >= 1935; y -= 1) {
        const opt = document.createElement('option');
        opt.value = String(y);
        opt.textContent = String(y);
        opt.selected = y === viewDate.getFullYear();
        yearSelect.append(opt);
      }
      yearSelect.addEventListener('change', () => {
        viewDate = new Date(Number(yearSelect.value), viewDate.getMonth(), 1);
        renderCalendar();
      });

      selectors.append(monthSelect, yearSelect);
      calendar.body.append(selectors);
    } else {
      const nav = document.createElement('div');
      nav.className = 'hotel-picker-month';
      const prev = document.createElement('button');
      prev.type = 'button';
      prev.textContent = '‹';
      prev.setAttribute('aria-label', 'Previous month');
      prev.addEventListener('click', () => {
        viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1);
        renderCalendar();
      });
      const label = document.createElement('strong');
      label.textContent = new Intl.DateTimeFormat('en', {
        month: 'long',
        year: 'numeric',
      }).format(viewDate);
      const next = document.createElement('button');
      next.type = 'button';
      next.textContent = '›';
      next.setAttribute('aria-label', 'Next month');
      next.addEventListener('click', () => {
        viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1);
        renderCalendar();
      });
      nav.append(prev, label, next);
      calendar.body.append(nav);
    }

    const grid = document.createElement('div');
    grid.className = 'calendar-grid';
    ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].forEach((d) => {
      const wd = document.createElement('span');
      wd.className = 'calendar-weekday';
      wd.textContent = d;
      grid.append(wd);
    });

    const first = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1);
    const offset = (first.getDay() + 6) % 7;
    for (let i = 0; i < offset; i += 1) grid.append(document.createElement('span'));

    const daysInMonth = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    const todayIso = toIso(new Date());
    const selectedIso = inputs[activeDateKey].value;

    for (let day = 1; day <= daysInMonth; day += 1) {
      const date = new Date(first.getFullYear(), first.getMonth(), day);
      const iso = toIso(date);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hotel-picker-day';
      btn.textContent = String(day);
      btn.setAttribute('aria-label', new Intl.DateTimeFormat('en', { dateStyle: 'full' }).format(date));
      btn.setAttribute('aria-pressed', String(iso === selectedIso));

      if (isDob && iso > todayIso) {
        btn.disabled = true;
      } else if (activeDateKey === 'end' && iso < inputs.start.value) {
        btn.disabled = true;
      }

      btn.addEventListener('click', () => {
        inputs[activeDateKey].value = iso;
        if (activeDateKey === 'start' && inputs.end.value < iso) {
          inputs.end.value = addDays(iso, 1);
        }
        setError('');
        syncDisplays();
        calendar.popup.hidePopover();
        triggers[activeDateKey].focus();
      });
      grid.append(btn);
    }
    calendar.body.append(grid);
  };

  calendar.popup.addEventListener('toggle', () => {
    const open = calendar.popup.matches(':popover-open');
    ['dob', 'start', 'end'].forEach((k) => {
      triggers[k].setAttribute('aria-expanded', String(open && activeDateKey === k));
    });
  });

  ['dob', 'start', 'end'].forEach((key) => {
    triggers[key].addEventListener('click', () => {
      if (calendar.popup.matches(':popover-open') && activeDateKey === key) {
        calendar.popup.hidePopover();
        return;
      }
      activeDateKey = key;
      viewDate = parseDate(inputs[key].value || toIso(new Date()));
      renderCalendar();
      if (!calendar.popup.matches(':popover-open')) calendar.popup.showPopover();
      const anchor =
        triggers[key].closest('.insurance-range-half') ||
        triggers[key].closest('.journey-cell') ||
        triggers[key];
      positionPopup(calendar.popup, anchor);
    });
  });

  // Close popups when switching service tabs or resizing.
  document.querySelectorAll('input[name="service"]').forEach((choice) => {
    choice.addEventListener('change', () => {
      if (choice.checked && choice.id !== 'service-insurance') {
        popups.forEach((p) => {
          if (p.matches(':popover-open')) p.hidePopover();
        });
      }
    });
  });
  window.addEventListener('resize', () => {
    popups.forEach((p) => {
      if (p.matches(':popover-open')) p.hidePopover();
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!inputs.package.value) {
      setError('Please select an insurance package.');
      packagePicker.renderOptions();
      packagePicker.popup.showPopover();
      positionPopup(packagePicker.popup, triggers.package.closest('.journey-cell') || triggers.package);
      return;
    }
    if (!inputs.travelType.value) {
      setError('Please select a travel type.');
      travelTypePicker.renderOptions();
      travelTypePicker.popup.showPopover();
      positionPopup(travelTypePicker.popup, triggers.travelType.closest('.journey-cell') || triggers.travelType);
      return;
    }

    const coverageEl = form.querySelector('input[name="insuranceCoverage"]:checked');
    const specialCoverEl = form.querySelector('input[name="insuranceSpecialCover"]:checked');
    const query = new URLSearchParams({
      package: inputs.package.value,
      travelType: inputs.travelType.value,
      dob: inputs.dob.value,
      startDate: inputs.start.value,
      endDate: inputs.end.value,
      coverage: coverageEl ? coverageEl.value : 'Individual',
      specialCover: specialCoverEl ? specialCoverEl.value : 'Regular',
    });

    if (document.body.classList.contains('insurance-listing-page')) {
      history.replaceState(null, '', `?${query}`);
      window.dispatchEvent(new CustomEvent('insurance:search', { detail: Object.fromEntries(query) }));
    } else {
      window.location.href = `insurance-listing.html?${query}`;
    }
  });
})();
