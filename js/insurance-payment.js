(() => {
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];

  // Bind shared navbar iframe for active state and mobile drawer expansion.
  const navbar = document.querySelector('.shared-navbar-frame');
  const bindNavbar = () => {
    const doc = navbar?.contentDocument;
    const header = doc?.querySelector('.travel-header');
    const drawer = doc?.getElementById('mobile-auth-drawer');
    if (!doc || !header || header.dataset.insurancePaymentBound) return;
    header.dataset.insurancePaymentBound = 'true';

    doc.querySelectorAll('.travel-nav .nav-service').forEach((link) => {
      const isInsurance = link.dataset.service === 'insurance';
      link.classList.toggle('is-current', isInsurance);
      if (isInsurance) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');

      link.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopImmediatePropagation();
        if (isInsurance) {
          window.location.href = 'insurance-listing.html';
          return;
        }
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

  const formatNumber = (num) => new Intl.NumberFormat('en-PK').format(num);
  const formatDate = (iso) => {
    const d = new Date(`${iso}T12:00:00`);
    if (Number.isNaN(d.getTime())) return iso;
    return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).format(d);
  };

  const REGION_LABELS = {
    worldwide: 'Worldwide',
    'worldwide-excl-usa': 'Worldwide (Excl. USA & Canada)',
    schengen: 'Schengen Area',
    'asia-middle-east': 'Asia & Middle East',
    domestic: 'Domestic (Pakistan)',
  };

  const params = new URLSearchParams(location.search);
  const planName = params.get('planName') || 'GOLDPLUS Family cover';
  const provider = params.get('provider') || 'EFU Allianz';
  const planCode = params.get('planId') || 'SP-GOLD-100';
  const badge = params.get('badge') || 'Recommended';
  const rating = params.get('rating') || '8.9';
  const ratingLabel = params.get('ratingLabel') || 'Excellent · 612 claims';
  const medical = Number(params.get('medical')) || 50000;
  const deductible = params.get('deductible') || 'Excess PKR 100';
  const totalBase = Number(params.get('price')) || 83950;
  const premiumParam = params.get('premium');
  const travelType = params.get('travelType') || 'worldwide';
  const regionLabel = REGION_LABELS[travelType] || 'Worldwide';
  const startDate = params.get('startDate') || '2026-12-10';
  const endDate = params.get('endDate') || '2026-12-11';
  const dob = params.get('dob') || '2008-12-10';
  const coverage = params.get('coverage') || 'Family';

  let savedPayload = {};
  try {
    savedPayload = JSON.parse(sessionStorage.getItem('sparrowInsuranceBooking') || '{}');
  } catch {
    savedPayload = {};
  }
  const reviewValue = (key, fallback) => savedPayload[key] || fallback;
  $$('[data-review-insured]').forEach((el) => { el.textContent = reviewValue('insuredName', 'Ali Ahmed'); });
  $$('[data-review-passport]').forEach((el) => { el.textContent = reviewValue('insuredPassport', 'AB9283741'); });
  $$('[data-review-email]').forEach((el) => { el.textContent = reviewValue('insuredEmail', 'ali.ahmed@sparrow.pk'); });
  $$('[data-review-mobile]').forEach((el) => { el.textContent = reviewValue('insuredMobile', '+92 300 4128910'); });
  $$('[data-review-beneficiary]').forEach((el) => { el.textContent = `${reviewValue('benName', 'Sara Ahmed')} (${reviewValue('benRelation', 'Spouse')})`; });
  $$('[data-review-spouse]').forEach((el) => { el.textContent = `${reviewValue('spouseName', 'Sara Ahmed')} (${reviewValue('spousePassport', 'CD4829103')})`; });
  $$('[data-review-child]').forEach((el) => { el.textContent = `${reviewValue('childName', 'Zayd Ahmed')} (${reviewValue('childPassport', 'EF1029384')})`; });
  $$('[data-review-destination]').forEach((el) => { el.textContent = reviewValue('destinationCountry', 'United Arab Emirates'); });
  const travellersCount = Number(params.get('travellersCount')) || savedPayload.travellersCount || (coverage === 'Individual' ? 1 : 3);
  $$('[data-traveller-summary]').forEach((el) => {
    el.textContent = `${coverage} · ${travellersCount} traveller(s) · Verified against passport`;
  });
  $$('[data-summary-travellers-count]').forEach((el) => {
    el.textContent = String(travellersCount);
  });
  $$('[data-summary-travel-type]').forEach((el) => {
    el.textContent = travelType === 'domestic' ? 'Domestic' : 'International';
  });

  $$('[data-plan-title]').forEach((el) => { el.textContent = planName; });
  $$('[data-plan-provider]').forEach((el) => { el.textContent = provider; });
  $$('[data-plan-code]').forEach((el) => { el.textContent = planCode; });
  $$('[data-plan-badge]').forEach((el) => { el.textContent = badge; });
  $$('[data-plan-rating]').forEach((el) => { el.textContent = rating; });
  $$('[data-plan-rating-label]').forEach((el) => { el.textContent = ratingLabel; });
  $$('[data-summary-region]').forEach((el) => { el.textContent = regionLabel; });
  $$('[data-summary-coverage]').forEach((el) => { el.textContent = coverage; });
  $$('[data-summary-medical]').forEach((el) => { el.textContent = `PKR ${formatNumber(medical)}`; });
  $$('[data-summary-deductible]').forEach((el) => { el.textContent = deductible; });

  const dateRangeText = `${formatDate(startDate)} – ${formatDate(endDate)}`;
  $$('[data-summary-dates]').forEach((el) => { el.textContent = dateRangeText; });
  $$('[data-summary-bar-meta]').forEach((el) => {
    el.textContent = `${dateRangeText} · ${coverage} · ${regionLabel}`;
  });

  const dobInput = $('#checkout-dob');
  if (dobInput) dobInput.value = formatDate(dob);

  const hasValidPremium =
    premiumParam !== null &&
    Number.isFinite(Number(premiumParam)) &&
    Number(premiumParam) >= 0 &&
    Number(premiumParam) <= totalBase;
  const basePremium = hasValidPremium
    ? Number(premiumParam)
    : (totalBase === 83950 ? 71735 : Math.max(0, totalBase - Math.round((totalBase * 0.105) / 50) * 50));
  const taxes = Math.max(0, totalBase - basePremium);
  $('#summary-base').textContent = `PKR ${formatNumber(basePremium)}`;
  if ($('#summary-taxes')) $('#summary-taxes').textContent = `PKR ${formatNumber(taxes)}`;
  if ($('#summary-advance-tax')) $('#summary-advance-tax').textContent = 'PKR 0';

  const addonCheckboxes = $$('.addon-checkbox');
  const updateTotals = () => {
    const addonsTotal = addonCheckboxes.reduce(
      (sum, box) => sum + (box.checked ? Number(box.dataset.addonPrice) || 0 : 0),
      0,
    );
    const grandTotal = totalBase + addonsTotal;
    if ($('#summary-addons')) $('#summary-addons').textContent = `PKR ${formatNumber(addonsTotal)}`;
    $('#summary-total').textContent = `PKR ${formatNumber(grandTotal)}`;
    $('#bottom-total').textContent = `PKR ${formatNumber(grandTotal)}`;
    $('#pay-cta-label').textContent = `Pay PKR ${formatNumber(grandTotal)} & Issue Policy →`;
  };
  addonCheckboxes.forEach((box) => box.addEventListener('change', updateTotals));
  updateTotals();

  // Payment method tabs
  const payTabs = $$('[data-pay-tab]');
  payTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      payTabs.forEach((btn) => btn.classList.toggle('is-active', btn === tab));
    });
  });

  $$('.policy-payment-option input[name="pay-way"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      $$('.policy-payment-option').forEach((option) => {
        option.classList.toggle('is-active', option.contains(radio));
        if (option.contains(radio)) option.classList.toggle('is-active', radio.checked);
      });
    });
  });

  // Checkout submit
  const checkoutForm = $('#policy-checkout-form');
  const handleCheckout = (event) => {
    if (event) event.preventDefault();
    if (checkoutForm && !checkoutForm.reportValidity()) return;
    window.location.href = 'flight-booking-details.html';
  };
  checkoutForm?.addEventListener('submit', handleCheckout);
  $('#bottom-pay-cta')?.addEventListener('click', () => checkoutForm?.requestSubmit());
})();
