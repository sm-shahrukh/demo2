(() => {
  const $ = (selector) => document.querySelector(selector);
  const cardList = $('#insurance-cards');
  const cards = [...document.querySelectorAll('.insurance-card')];
  const planSearch = $('#plan-search');
  const budget = $('#budget');
  const budgetValue = $('#budget-value');
  const summary = $('#results-summary');
  const emptyState = $('#empty-results');
  const filterPanel = $('#insurance-filters');
  const filterToggle = $('#filter-toggle');
  const filterOverlay = $('#filter-overlay');
  const durationButtons = [...document.querySelectorAll('.duration-option')];

  // Bind shared navbar iframe for active state and mobile drawer expansion.
  const navbar = document.querySelector('.shared-navbar-frame');
  const bindNavbar = () => {
    const doc = navbar?.contentDocument;
    const header = doc?.querySelector('.travel-header');
    const drawer = doc?.getElementById('mobile-auth-drawer');
    if (!doc || !header || header.dataset.insurancePageBound) return;
    header.dataset.insurancePageBound = 'true';

    doc.querySelectorAll('.travel-nav .nav-service').forEach((link) => {
      const isInsurance = link.dataset.service === 'insurance';
      link.classList.toggle('is-current', isInsurance);
      if (isInsurance) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');

      link.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopImmediatePropagation();
        if (isInsurance) return;
        window.location.href =
          link.dataset.service === 'flights'
            ? 'search-flight.html'
            : link.dataset.service === 'hotels'
              ? 'hotel-listing.html'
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
  navbar?.addEventListener('load', bindNavbar);
  if (navbar?.contentDocument?.readyState === 'complete') bindNavbar();

  const parseDate = (iso) => new Date(`${iso}T12:00:00`);
  const toIso = (date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const formatShortDate = (iso) => {
    const d = parseDate(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short' }).format(d);
  };
  const formatNumber = (num) => new Intl.NumberFormat('en-PK').format(num);

  const getSearchState = () => {
    const pkg = $('#ins-package')?.value || '';
    const travelType = $('#ins-travel-type')?.value || '';
    const dob = $('#ins-dob')?.value || '1995-08-14';
    const startDate = $('#ins-start')?.value || '2026-11-24';
    const endDate = $('#ins-end')?.value || '2026-12-01';
    const coverage = document.querySelector('input[name="insuranceCoverage"]:checked')?.value || 'Individual';
    const start = parseDate(startDate);
    const end = parseDate(endDate);
    const days = Math.max(1, Math.round((end - start) / 86400000) + 1);
    return { pkg, travelType, dob, startDate, endDate, coverage, days };
  };

  const computePrice = (card, state) => {
    const base = Number(card.dataset.basePrice) || 12000;
    const dayFactor = state.days <= 8 ? 1 - (8 - state.days) * 0.04 : 1 + (state.days - 8) * 0.08;
    const coverageFactor = state.coverage === 'Family' ? 1.85 : state.coverage === 'Student' ? 0.9 : 1;
    return Math.max(2500, Math.round((base * dayFactor * coverageFactor) / 50) * 50);
  };

  const syncDurationStrip = (days) => {
    durationButtons.forEach((btn) => {
      const btnDays = Number(btn.dataset.days);
      btn.setAttribute('aria-pressed', String(btnDays === days));
    });
  };

  const updateResults = () => {
    const state = getSearchState();
    const query = planSearch?.value.trim().toLowerCase() || '';
    const maxBudget = Number(budget?.value || 60000);
    const medicalFilters = [...document.querySelectorAll('input[name="medical"]:checked')].map((el) => Number(el.value));
    const benefitFilters = [...document.querySelectorAll('input[name="benefit"]:checked')].map((el) => el.value);
    const minRating = Number(document.querySelector('input[name="rating"]:checked')?.value || 0);
    const sortBy = document.querySelector('input[name="sort"]:checked')?.value || 'recommended';

    if (budgetValue) budgetValue.textContent = `PKR ${formatNumber(maxBudget)}`;
    syncDurationStrip(state.days);

    let visibleCount = 0;
    const startLabel = formatShortDate(state.startDate);
    const endLabel = formatShortDate(state.endDate);

    const pricedCards = cards.map((card) => {
      const price = computePrice(card, state);
      card.dataset.computedPrice = String(price);
      card.querySelector('[data-plan-price]').textContent = formatNumber(price);
      card.querySelector('[data-duration-label]').textContent =
        `${state.days} ${state.days === 1 ? 'day' : 'days'} · ${state.coverage} · taxes included`;

      const startEl = card.querySelector('[data-timeline-start]');
      const endEl = card.querySelector('[data-timeline-end]');
      const metaEl = card.querySelector('[data-timeline-meta]');
      if (startEl) startEl.textContent = startLabel;
      if (endEl) endEl.textContent = endLabel;
      if (metaEl) {
        const excessText = (card.dataset.benefits || '').includes('zero-deductible') ? 'Zero excess' : 'Standard excess';
        metaEl.textContent = `${state.days} ${state.days === 1 ? 'Day' : 'Days'} · ${excessText}`;
      }

      const nameText = `${card.dataset.name} ${card.dataset.provider}`.toLowerCase();
      const packages = (card.dataset.packages || '').split(' ');
      const travelTypes = (card.dataset.travelTypes || '').split(' ');
      const benefits = (card.dataset.benefits || '').split(' ');
      const medical = Number(card.dataset.medical) || 0;
      const rating = Number(card.dataset.rating) || 0;

      const matchesSearch = !query || nameText.includes(query);
      const matchesPkg = !state.pkg || packages.includes(state.pkg);
      const matchesType = !state.travelType || travelTypes.includes(state.travelType);
      const matchesBudget = price <= maxBudget;
      const matchesMedical = medicalFilters.length === 0 || medicalFilters.some((min) => medical >= min);
      const matchesBenefits = benefitFilters.length === 0 || benefitFilters.every((b) => benefits.includes(b));
      const matchesRating = rating >= minRating;

      const visible =
        matchesSearch && matchesPkg && matchesType && matchesBudget && matchesMedical && matchesBenefits && matchesRating;
      card.hidden = !visible;
      if (visible) visibleCount += 1;
      return { card, price, medical, rank: Number(card.dataset.rank) || 99 };
    });

    pricedCards.sort((a, b) => {
      if (sortBy === 'price') return a.price - b.price;
      if (sortBy === 'coverage') return b.medical - a.medical || a.price - b.price;
      return a.rank - b.rank;
    });
    pricedCards.forEach(({ card }) => cardList.append(card));

    const pkgLabel = document.querySelector('[data-ins-display="package"]')?.textContent || 'All packages';
    const typeLabel = document.querySelector('[data-ins-display="travelType"]')?.textContent || 'All regions';
    summary.textContent = `${visibleCount} ${visibleCount === 1 ? 'plan' : 'plans'} found · ${pkgLabel} · ${typeLabel} · ${state.days} ${state.days === 1 ? 'day' : 'days'}`;
    emptyState.hidden = visibleCount > 0;
  };

  // 7-option duration quick-compare strip
  durationButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetDays = Number(btn.dataset.days) || 8;
      const startInput = $('#ins-start');
      const endInput = $('#ins-end');
      if (startInput && endInput) {
        const start = parseDate(startInput.value || '2026-11-24');
        const nextEnd = new Date(start);
        nextEnd.setDate(nextEnd.getDate() + Math.max(0, targetDays - 1));
        endInput.value = toIso(nextEnd);
        const endDisplay = document.querySelector('[data-ins-display="end"]');
        const endCaption = document.querySelector('[data-ins-caption="end"]');
        if (endDisplay) {
          endDisplay.replaceChildren(document.createTextNode(`${String(nextEnd.getDate()).padStart(2, '0')} `));
          const span = document.createElement('span');
          span.textContent = `${new Intl.DateTimeFormat('en', { month: 'short' }).format(nextEnd)} ’${String(nextEnd.getFullYear()).slice(-2)}`;
          endDisplay.append(span);
        }
        if (endCaption) {
          endCaption.textContent = new Intl.DateTimeFormat('en', { weekday: 'long' }).format(nextEnd);
        }
      }
      updateResults();
    });
  });

  // Filter & sort listeners.
  planSearch?.addEventListener('input', updateResults);
  budget?.addEventListener('input', updateResults);
  document.querySelectorAll('input[name="medical"], input[name="benefit"], input[name="rating"], input[name="sort"], input[name="insuranceCoverage"]').forEach((el) => {
    el.addEventListener('change', updateResults);
  });

  const resetAll = () => {
    if (planSearch) planSearch.value = '';
    if (budget) budget.value = budget.max;
    document.querySelectorAll('input[name="medical"], input[name="benefit"], input[name="rating"]').forEach((el) => {
      el.checked = false;
    });
    const rec = document.querySelector('input[name="sort"][value="recommended"]');
    if (rec) rec.checked = true;
    updateResults();
  };
  $('#reset-filters')?.addEventListener('click', resetAll);
  $('#empty-reset')?.addEventListener('click', resetAll);

  // Mobile filter drawer.
  const setFiltersOpen = (open) => {
    filterPanel?.classList.toggle('is-open', open);
    filterOverlay?.classList.toggle('is-open', open);
    filterToggle?.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  };
  filterToggle?.addEventListener('click', () => setFiltersOpen(true));
  filterOverlay?.addEventListener('click', () => setFiltersOpen(false));
  $('#filter-done')?.addEventListener('click', () => setFiltersOpen(false));

  // Navigate to insurance-payment.html with selected plan & search context.
  cards.forEach((card) => {
    card.querySelector('.select-plan-btn')?.addEventListener('click', () => {
      const state = getSearchState();
      const params = new URLSearchParams({
        planId: card.dataset.id || 'SP-CARE-100',
        planName: card.dataset.name || 'Sparrow Care Comprehensive',
        provider: card.dataset.provider || 'EFU Allianz',
        badge: card.dataset.badge || 'Recommended',
        rating: card.dataset.rating || '8.9',
        medical: card.dataset.medical || '100000',
        price: card.dataset.computedPrice || card.dataset.basePrice || '18450',
        package: state.pkg,
        travelType: state.travelType,
        dob: state.dob,
        startDate: state.startDate,
        endDate: state.endDate,
        coverage: state.coverage,
      });
      window.location.href = `insurance-payment.html?${params}`;
    });
  });

  window.addEventListener('insurance:search', updateResults);
  updateResults();
})();
