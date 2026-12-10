(() => {
  const $ = (selector) => document.querySelector(selector);
  const cards = [...document.querySelectorAll('.hotel-card')];
  const cardList = $('#hotel-cards');
  const search = $('#hotel-search');
  const checkIn = $('#check-in');
  const checkOut = $('#check-out');
  const dateOptions = $('#date-options');
  const budget = $('#budget');
  const filterPanel = $('#hotel-filters');
  const filterToggle = $('#filter-toggle');
  let destination = 'karachi';
  let stayType = 'hotel';
  let dateOffset = 0;
  const params = new URLSearchParams(location.search);
  let children = Math.max(0, Math.min(100, Number.parseInt(params.get('children'), 10) || 0));

  // The shared navbar lives in an iframe; let its mobile drawer expand over the page.
  const navbar = document.querySelector('.shared-navbar-frame');
  const bindNavbar = () => {
    const doc = navbar.contentDocument;
    const header = doc?.querySelector('.travel-header');
    const drawer = doc?.getElementById('mobile-auth-drawer');
    if (!doc || !header || header.dataset.hotelPageBound) return;
    header.dataset.hotelPageBound = 'true';
    doc.querySelectorAll('.travel-nav .nav-service').forEach((link) => {
      link.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopImmediatePropagation();
        if (link.dataset.service === 'hotels') return;
        window.location.href = link.dataset.service === 'flights'
          ? 'search-flight.html'
          : link.dataset.service === 'insurance'
            ? 'insurance-listing.html'
            : 'index.html';
      }, true);
    });
    const syncHeader = () => {
      const open = drawer && matchMedia('(max-width: 767px)').matches && drawer.matches(':popover-open');
      navbar.style.position = open ? 'fixed' : '';
      navbar.style.inset = open ? '0' : '';
      navbar.style.height = open ? '100dvh' : `${Math.ceil(header.getBoundingClientRect().bottom)}px`;
      navbar.style.zIndex = open ? '10000' : '';
      document.body.classList.toggle('site-menu-open', Boolean(open));
      doc.querySelector('.mobile-auth-menu-trigger')?.setAttribute('aria-expanded', String(Boolean(open)));
    };
    drawer?.addEventListener('toggle', syncHeader);
    window.addEventListener('resize', syncHeader);
    if ('ResizeObserver' in window) new ResizeObserver(syncHeader).observe(header);
    syncHeader();
  };
  navbar.addEventListener('load', bindNavbar);
  if (navbar.contentDocument?.readyState === 'complete') bindNavbar();

  const parseDate = (value) => new Date(`${value}T12:00:00`);
  const isoDate = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const addDays = (date, days) => { const result = new Date(date); result.setDate(result.getDate() + days); return result; };
  const nights = () => Math.round((parseDate(checkOut.value) - parseDate(checkIn.value)) / 86400000);
  const formatDate = (date) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(date);
  const dateRange = (start, end) => `${formatDate(start)} – ${formatDate(end)}`;

  function renderDates() {
    const start = parseDate(checkIn.value);
    const length = nights();
    dateOptions.replaceChildren();
    for (let i = -2; i <= 2; i++) {
      const offset = i + dateOffset;
      const button = document.createElement('button');
      const from = addDays(start, offset);
      button.type = 'button';
      button.setAttribute('aria-pressed', String(offset === 0));
      button.textContent = dateRange(from, addDays(from, length));
      const caption = document.createElement('small');
      caption.textContent = `${length} ${length === 1 ? 'night' : 'nights'}`;
      button.append(caption);
      button.addEventListener('click', () => {
        checkIn.value = isoDate(from);
        checkOut.value = isoDate(addDays(from, length));
        dateOffset = 0;
        renderDates();
        updateResults();
      });
      dateOptions.append(button);
    }
  }

  function updateResults() {
    const name = $('#hotel-name').value.trim().toLowerCase();
    const stars = [...document.querySelectorAll('input[name="stars"]:checked')].map((input) => input.value);
    const amenities = [...document.querySelectorAll('input[name="amenity"]:checked')].map((input) => input.value);
    const meals = [...document.querySelectorAll('input[name="meal"]:checked')].map((input) => input.value);
    const rating = Number(document.querySelector('input[name="rating"]:checked')?.value || 0);
    let count = 0;
    for (const card of cards) {
      const visible = card.dataset.city.includes(destination) && card.dataset.type === stayType &&
        card.dataset.name.toLowerCase().includes(name) && Number(card.dataset.price) <= Number(budget.value) &&
        (!stars.length || stars.includes(card.dataset.stars)) &&
        amenities.every((amenity) => card.dataset.amenities.split(' ').includes(amenity)) &&
        (!meals.length || meals.includes(card.dataset.meal)) && Number(card.dataset.rating) >= rating;
      card.hidden = !visible;
      if (visible) count++;
    }
    const sort = document.querySelector('input[name="sort"]:checked').value;
    const sorted = [...cards].sort((a, b) => sort === 'price' ? Number(a.dataset.price) - Number(b.dataset.price) : sort === 'rating' ? Number(b.dataset.rating) - Number(a.dataset.rating) : Number(a.dataset.rank) - Number(b.dataset.rank));
    sorted.forEach((card) => cardList.append(card));
    $('#empty-results').hidden = count !== 0;
    const city = $('#destination').value.trim();
    const typeLabel = { hotel: 'Hotels', apartment: 'Apartments', resort: 'Resorts' }[stayType];
    $('#results-title').textContent = `${typeLabel} in ${city}`;
    $('#breadcrumb-destination').textContent = city;
    $('#results-summary').textContent = `${count} ${count === 1 ? 'stay' : 'stays'} · ${dateRange(parseDate(checkIn.value), parseDate(checkOut.value))} · ${$('#guests').value} ${$('#guests').value === '1' ? 'adult' : 'adults'}${children ? ` · ${children} ${children === 1 ? 'child' : 'children'}` : ''}`;
    $('#budget-value').textContent = `PKR ${Number(budget.value).toLocaleString('en-US')}`;
  }

  function closeFilters() {
    filterPanel.classList.remove('is-open');
    filterToggle.setAttribute('aria-expanded', 'false');
  }
  function resetFilters() {
    $('#hotel-name').value = '';
    budget.value = budget.max;
    filterPanel.querySelectorAll('input[type="checkbox"], input[type="radio"]').forEach((input) => { input.checked = false; });
    updateResults();
  }

  search.addEventListener('submit', (event) => {
    event.preventDefault();
    if (nights() < 1) { $('#search-error').textContent = 'Check-out must be after check-in.'; return; }
    $('#search-error').textContent = '';
    destination = $('#destination').value.trim().toLowerCase();
    stayType = document.querySelector('input[name="stay-type"]:checked').value;
    dateOffset = 0;
    renderDates();
    updateResults();
  });
  filterPanel.addEventListener('input', updateResults);
  document.querySelector('.sort-options').addEventListener('change', updateResults);
  $('#reset-filters').addEventListener('click', resetFilters);
  $('#empty-reset').addEventListener('click', resetFilters);
  filterToggle.addEventListener('click', () => {
    const open = filterPanel.classList.toggle('is-open');
    filterToggle.setAttribute('aria-expanded', String(open));
  });
  $('#filter-done').addEventListener('click', closeFilters);
  $('#previous-dates').addEventListener('click', () => { dateOffset--; renderDates(); });
  $('#next-dates').addEventListener('click', () => { dateOffset++; renderDates(); });
  document.querySelectorAll('.room-button').forEach((button) => button.addEventListener('click', () => {
    const details = new URLSearchParams({ hotel: button.dataset.hotel, destination: $('#destination').value.trim(), checkin: checkIn.value, checkout: checkOut.value, rooms: $('#rooms').value, adults: $('#guests').value, children: String(children), type: stayType, cancellation: String(document.querySelector('input[name="amenity"][value="cancellation"]').checked) });
    location.href = `hotel-options.html?${details}`;
  }));
  const suppliedDestination = params.get('destination')?.trim();
  if (suppliedDestination) $('#destination').value = suppliedDestination;
  if (/^\d{4}-\d{2}-\d{2}$/.test(params.get('checkin') || '')) checkIn.value = params.get('checkin');
  if (/^\d{4}-\d{2}-\d{2}$/.test(params.get('checkout') || '')) checkOut.value = params.get('checkout');
  if (!checkIn.value || !checkOut.value || nights() < 1) { checkIn.value = '2026-12-18'; checkOut.value = '2026-12-20'; }
  for (const [id, key] of [['rooms', 'rooms'], ['guests', 'adults']]) {
    const value = Math.max(1, Math.min(100, Number.parseInt(params.get(key), 10) || (id === 'rooms' ? 1 : 2)));
    const select = $(`#${id}`);
    if (![...select.options].some((option) => option.value === String(value))) select.add(new Option(String(value), String(value)));
    select.value = String(value);
  }
  const suppliedType = params.get('type');
  if (['hotel', 'apartment', 'resort'].includes(suppliedType)) document.querySelector(`input[name="stay-type"][value="${suppliedType}"]`).checked = true;
  destination = $('#destination').value.trim().toLowerCase();
  stayType = document.querySelector('input[name="stay-type"]:checked').value;
  if (params.get('cancellation') === 'true') document.querySelector('input[name="amenity"][value="cancellation"]').checked = true;
  renderDates();
  updateResults();
})();
