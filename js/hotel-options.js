(() => {
  const hotels = {
    'The Harbour Grand Karachi': { location: 'Club Road, Karachi', rating: '8.7', label: 'Excellent', reviews: '426', stars: 5, room: 'Classic King', price: 102357 },
    'The Pearl Court Karachi': { location: 'Civil Lines, Karachi', rating: '8.5', label: 'Very good', reviews: '392', stars: 5, room: 'Deluxe Twin', price: 96800 },
    'Palm View Towers': { location: 'Clifton, Karachi', rating: '9.1', label: 'Excellent', reviews: '618', stars: 5, room: 'Standard King', price: 110400 },
    'The Garden Residence': { location: 'Clifton, Karachi', rating: '8.3', label: 'Very good', reviews: '184', stars: 4, room: 'Studio Apartment', price: 64000 },
  };
  const params = new URLSearchParams(location.search);
  const name = Object.hasOwn(hotels, params.get('hotel')) ? params.get('hotel') : 'The Harbour Grand Karachi';
  const hotel = hotels[name];
  const $ = (selector) => document.querySelector(selector);
  const put = (selector, value) => { $(selector).textContent = value; };
  const safeDate = (value, fallback) => /^\d{4}-\d{2}-\d{2}$/.test(value || '') && !Number.isNaN(new Date(`${value}T12:00:00`).getTime()) ? value : fallback;
  const start = safeDate(params.get('checkin'), '2026-12-18');
  const end = safeDate(params.get('checkout'), '2026-12-20');
  const dateLabel = (value) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(`${value}T12:00:00`));
  const count = (key, fallback, minimum) => Math.max(minimum, Math.min(100, Number.parseInt(params.get(key), 10) || fallback));
  const rooms = count('rooms', 1, 1);
  const adults = count('adults', 2, 1);
  const children = count('children', 0, 0);
  const destination = params.get('destination')?.trim() || 'Karachi';
  const guests = `${rooms} ${rooms === 1 ? 'room' : 'rooms'} · ${adults} ${adults === 1 ? 'adult' : 'adults'}${children ? ` · ${children} ${children === 1 ? 'child' : 'children'}` : ''}`;
  const backParams = new URLSearchParams(params);
  backParams.delete('hotel');
  $('#breadcrumb-results').href = `hotel-listing.html?${backParams}`;
  $('#options-destination').value = destination;
  $('#options-checkin').value = start; $('#options-checkout').value = end;
  for (const [id, value] of [['options-rooms', rooms], ['options-adults', adults]]) {
    const select = $(`#${id}`);
    if (![...select.options].some((option) => option.value === String(value))) select.add(new Option(String(value), String(value)));
    select.value = String(value);
  }
  window.initHotelSearchPickers({ checkIn: $('#options-checkin'), checkOut: $('#options-checkout'), selects: [['options-rooms', 'Rooms'], ['options-adults', 'Guests'], ['options-nationality', 'Guest nationality']] });
  const type = params.get('type');
  if (['hotel', 'apartment', 'resort'].includes(type)) document.querySelector(`input[name="options-type"][value="${type}"]`).checked = true;
  $('#options-search-form').addEventListener('submit', (event) => {
    event.preventDefault();
    if ($('#options-checkout').value <= $('#options-checkin').value) { $('#options-error').textContent = 'Check-out must be after check-in.'; return; }
    const next = new URLSearchParams(backParams);
    next.set('destination', $('#options-destination').value.trim()); next.set('checkin', $('#options-checkin').value); next.set('checkout', $('#options-checkout').value);
    next.set('rooms', $('#options-rooms').value); next.set('adults', $('#options-adults').value); next.set('type', document.querySelector('input[name="options-type"]:checked').value);
    location.href = `hotel-listing.html?${next}`;
  });
  put('#breadcrumb-hotel', name); put('#hotel-name', name); put('#hotel-stars', '★'.repeat(hotel.stars)); put('#hotel-location', hotel.location);
  put('#hotel-score', hotel.rating); put('#hotel-rating', hotel.label); put('#hotel-reviews', hotel.reviews);
  put('#overview-location', hotel.location); put('#overview-rating', `${hotel.rating} · ${hotel.label} · ${hotel.reviews} reviews`);
  put('#chosen-dates', `${dateLabel(start)} – ${dateLabel(end)} · ${guests}`);
  const choices = [
    { name: hotel.room, price: hotel.price, features: ['Room only', 'Free Wi-Fi', 'Non-refundable', 'Pay now'] },
    { name: `${hotel.room} + Breakfast`, price: hotel.price + 10000, features: ['Breakfast for two', 'Free Wi-Fi', 'Free cancellation', 'Pay at property'] },
    { name: 'Deluxe room + Breakfast', price: hotel.price + 23443, features: ['Breakfast for two', 'City view', 'Free cancellation', 'Pay at property'] },
  ];
  const formatPrice = (price) => `PKR ${price.toLocaleString('en-US')}`;
  const list = $('#room-list');
  choices.forEach((choice, index) => {
    const card = document.createElement('article'); card.className = 'room-option';
    const badge = document.createElement('span'); badge.className = 'room-option-badge'; badge.textContent = ['Essential', 'Most popular', 'More comfort'][index];
    const title = document.createElement('h3'); title.textContent = choice.name;
    const image = document.createElement('img'); image.src = 'images/hotel-room.png'; image.alt = 'Illustrative hotel room';
    const description = document.createElement('p'); description.className = 'room-description'; description.textContent = 'Comfortable room · 2 adults';
    const rate = document.createElement('div'); rate.className = 'room-rate';
    const price = document.createElement('strong'); price.textContent = formatPrice(choice.price);
    const note = document.createElement('small'); note.textContent = 'Total for 2 nights · 1 room'; rate.append(price, note);
    const features = document.createElement('ul'); choice.features.forEach((feature) => { const item = document.createElement('li'); item.textContent = `✓ ${feature}`; features.append(item); });
    const button = document.createElement('button'); button.type = 'button'; button.className = 'outline-button'; button.textContent = 'Select room →';
    button.addEventListener('click', () => selectRoom(index));
    card.append(badge, title, image, description, rate, features, button); list.append(card);
  });
  function selectRoom(index) {
    [...list.children].forEach((card, cardIndex) => {
      const selected = index === cardIndex;
      card.classList.toggle('is-selected', selected);
      const button = card.querySelector('button'); button.className = selected ? 'primary-button' : 'outline-button'; button.textContent = selected ? '✓ Selected' : 'Select room →'; button.setAttribute('aria-pressed', String(selected));
    });
    put('#chosen-room', choices[index].name); put('#chosen-price', formatPrice(choices[index].price));
  }
  $('#continue-button').addEventListener('click', () => { $('#preview-message').hidden = false; });
  const tabs = [...document.querySelectorAll('.detail-tabs [role="tab"]')];
  function activateTab(tab, focus = false) {
    tabs.forEach((item) => {
      const selected = item === tab;
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
      document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
    });
    if (focus) tab.focus();
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateTab(tab));
    tab.addEventListener('keydown', (event) => {
      let next = index;
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault(); activateTab(tabs[next], true);
    });
  });
  document.querySelectorAll('[data-open-tab]').forEach((link) => link.addEventListener('click', (event) => {
    event.preventDefault(); activateTab(document.getElementById(link.dataset.openTab), true);
  }));
  selectRoom(0);
})();
