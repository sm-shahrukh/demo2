(() => {
  const STORAGE_KEY = "sparrowInsuranceBooking";
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];

  // Bind shared navbar iframe for active state and mobile drawer expansion.
  const navbar = $(".shared-navbar-frame");
  const bindNavbar = () => {
    const doc = navbar?.contentDocument;
    const header = doc?.querySelector(".travel-header");
    const drawer = doc?.getElementById("mobile-auth-drawer");
    if (!doc || !header || header.dataset.insurancePageBound) return;
    header.dataset.insurancePageBound = "true";

    doc.querySelectorAll(".travel-nav .nav-service").forEach((link) => {
      const isInsurance = link.dataset.service === "insurance";
      link.classList.toggle("is-current", isInsurance);
      if (isInsurance) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");

      link.addEventListener(
        "click",
        (event) => {
          event.preventDefault();
          event.stopImmediatePropagation();
          if (isInsurance) return;
          window.location.href =
            link.dataset.service === "flights"
              ? "search-flight.html"
              : link.dataset.service === "hotels"
                ? "hotel-listing.html"
                : "index.html";
        },
        true
      );
    });

    const syncHeader = () => {
      const open =
        drawer &&
        window.matchMedia("(max-width: 767px)").matches &&
        drawer.matches(":popover-open");
      navbar.style.position = open ? "fixed" : "";
      navbar.style.inset = open ? "0" : "";
      navbar.style.height = open
        ? "100dvh"
        : `${Math.ceil(header.getBoundingClientRect().bottom)}px`;
      navbar.style.zIndex = open ? "10000" : "";
      document.body.classList.toggle("site-menu-open", Boolean(open));
      doc
        .querySelector(".mobile-auth-menu-trigger")
        ?.setAttribute("aria-expanded", String(Boolean(open)));
    };
    drawer?.addEventListener("toggle", syncHeader);
    window.addEventListener("resize", syncHeader);
    if ("ResizeObserver" in window) new ResizeObserver(syncHeader).observe(header);
    syncHeader();
  };
  navbar?.addEventListener("load", bindNavbar);
  if (navbar?.contentDocument?.readyState === "complete") bindNavbar();

  const parseDate = (iso) => new Date(`${iso}T12:00:00`);
  const formatShort = (iso) => {
    const d = parseDate(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short" }).format(d);
  };
  const formatFull = (iso) => {
    const d = parseDate(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(d);
  };
  const formatPKR = (val) => `PKR ${Number(val).toLocaleString("en-US")}`;

  const sortBar = $("#sort-bar-section");
  const familyCard = $("#family-plan-card");
  const individualEmpty = $("#individual-empty-card");
  const familySection = $("#family-section");
  const childrenContainer = $("#children-container");
  const addChildBtn = $("#add-child-btn");

  function getCoverageMode() {
    return (
      document.querySelector('input[name="insuranceCoverage"]:checked')?.value ||
      "Family"
    );
  }

  function updateChildrenCounters() {
    const childCards = $$("[data-child-card]");
    const count = childCards.length;
    const topEl = $("#children-counter-top");
    const bottomEl = $("#children-counter-bottom");
    if (topEl) topEl.textContent = `${count} of 3 children added`;
    if (bottomEl) bottomEl.textContent = `${count} of 3 children`;

    childCards.forEach((card, idx) => {
      const heading = card.querySelector("h3");
      if (heading) heading.textContent = `Child ${idx + 1}`;
    });

    if (addChildBtn) addChildBtn.disabled = count >= 3;
    updateSummaryUI();
  }

  function bindChildRemove(card) {
    card.querySelector(".remove-child-btn")?.addEventListener("click", () => {
      card.remove();
      updateChildrenCounters();
    });
  }

  $$("[data-child-card]").forEach(bindChildRemove);

  addChildBtn?.addEventListener("click", () => {
    const count = $$("[data-child-card]").length;
    if (count >= 3 || !childrenContainer) return;
    const idx = count + 1;
    const block = document.createElement("div");
    block.className = "ins-family-block d-flex flex-column gap-3";
    block.dataset.childCard = "";
    block.innerHTML = `
      <div class="d-flex align-items-center justify-content-between border-bottom pb-2" style="border-color: var(--color-border) !important;">
        <h3 class="h6 fw-bold text-primary mb-0">Child ${idx}</h3>
        <button type="button" class="btn btn-link p-0 fw-bold text-danger text-decoration-none remove-child-btn" style="font-size: 12px;">Remove</button>
      </div>
      <div class="row g-3">
        <div class="col-12 col-sm-6 col-lg-3">
          <label class="ins-field-label"><i class="bi bi-person" aria-hidden="true"></i>Full name</label>
          <input type="text" placeholder="Child ${idx} full name" class="ins-input child-name-input" />
        </div>
        <div class="col-12 col-sm-6 col-lg-3">
          <label class="ins-field-label"><i class="bi bi-calendar3" aria-hidden="true"></i>Date of birth</label>
          <input type="text" placeholder="DD MMM YYYY" class="ins-input tabular-nums" />
        </div>
        <div class="col-12 col-sm-6 col-lg-3">
          <label class="ins-field-label"><i class="bi bi-person-vcard" aria-hidden="true"></i>Passport number</label>
          <input type="text" placeholder="Passport no." class="ins-input font-monospace child-passport-input" />
        </div>
        <div class="col-12 col-sm-6 col-lg-3">
          <label class="ins-field-label"><i class="bi bi-people" aria-hidden="true"></i>Relationship</label>
          <input type="text" value="Child" readonly class="ins-input" />
        </div>
      </div>
    `;
    childrenContainer.appendChild(block);
    bindChildRemove(block);
    updateChildrenCounters();
  });

  function updateSummaryUI() {
    const mode = getCoverageMode();
    const isIndividual = mode === "Individual";
    const startIso = $("#ins-start")?.value || "2027-01-27";
    const endIso = $("#ins-end")?.value || "2030-01-01";
    const start = parseDate(startIso);
    const end = parseDate(endIso);
    const days = Math.max(1, Math.round((end - start) / 86400000) + 1);

    if (sortBar) sortBar.hidden = isIndividual;
    if (familyCard) familyCard.hidden = isIndividual;
    if (individualEmpty) individualEmpty.hidden = !isIndividual;
    if (familySection) familySection.hidden = isIndividual;

    $$("[data-mode-switch]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.modeSwitch === mode);
    });

    const startShort = formatShort(startIso);
    const endShort = formatShort(endIso);
    if ($("#card-start-short")) $("#card-start-short").textContent = startShort;
    if ($("#card-end-short")) $("#card-end-short").textContent = endShort;
    if ($("#plan-days-label")) $("#plan-days-label").textContent = String(days);
    if ($("#timeline-days-label")) $("#timeline-days-label").textContent = `${days} Days`;
    if ($("#price-meta-days")) $("#price-meta-days").textContent = `${days} days`;
    if ($("#price-meta-coverage")) $("#price-meta-coverage").textContent = mode;
    if ($("#sidebar-dates")) {
      $("#sidebar-dates").textContent = `${formatFull(startIso)} – ${formatFull(endIso)}`;
    }

    const childCount = $$("[data-child-card]").length;
    const travellersCount = isIndividual ? 1 : 2 + childCount;
    if ($("#sidebar-travellers")) {
      $("#sidebar-travellers").textContent = `${mode} · ${travellersCount} traveller(s)`;
    }

    const total = mode === "Student" ? 64500 : 83950;
    const premium = mode === "Student" ? 55100 : 71735;
    if ($("#plan-price")) $("#plan-price").textContent = formatPKR(total);
    if ($("#sidebar-premium")) $("#sidebar-premium").textContent = formatPKR(premium);
    if ($("#sidebar-total")) $("#sidebar-total").textContent = formatPKR(total);
  }

  // Sort bar interactions
  const sortTabs = $$(".ins-sort-tab");
  sortTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      sortTabs.forEach((item) => {
        const active = item === tab;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
    });
  });

  // Mode switch buttons inside Individual empty card
  $$("[data-mode-switch]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetMode = btn.dataset.modeSwitch;
      const radio = document.querySelector(
        `input[name="insuranceCoverage"][value="${targetMode}"]`
      );
      if (radio) radio.checked = true;
      updateSummaryUI();
    });
  });

  // Sync with existing insurance-search.js radio & form events
  $$('input[name="insuranceCoverage"]').forEach((radio) => {
    radio.addEventListener("change", updateSummaryUI);
  });

  $("#insurance-search-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    updateSummaryUI();
  });

  // Continue to payment -> save state & navigate
  $("#continue-payment-btn")?.addEventListener("click", () => {
    const mode = getCoverageMode();
    const startIso = $("#ins-start")?.value || "2027-01-27";
    const endIso = $("#ins-end")?.value || "2030-01-01";
    const total = mode === "Student" ? 64500 : 83950;
    const premium = mode === "Student" ? 55100 : 71735;
    const childCount = $$("[data-child-card]").length;
    const travellersCount = mode === "Individual" ? 1 : 2 + childCount;

    const firstChildCard = $("[data-child-card]");
    const childName =
      firstChildCard?.querySelector(".child-name-input")?.value.trim() || "Zayd Ahmed";
    const childPassport =
      firstChildCard?.querySelector(".child-passport-input")?.value.trim() || "EF1029384";

    const payload = {
      coverage: mode,
      package: $("#ins-package")?.value || "worldwide",
      travelType: $("#ins-travel-type")?.value || "worldwide",
      startDate: startIso,
      endDate: endIso,
      planName: `GOLDPLUS ${mode} cover`,
      planCode: "SP-GOLD-100",
      provider: "EFU Allianz",
      premium,
      total,
      travellersCount,
      insuredName: $("#insured-name")?.value.trim() || "Ali Ahmed",
      insuredPassport: $("#insured-passport")?.value.trim() || "AB9283741",
      insuredEmail: $("#insured-email")?.value.trim() || "ali.ahmed@sparrow.pk",
      insuredMobile: $("#insured-mobile")?.value.trim() || "+92 300 4128910",
      destinationCountry: $("#insured-country")?.value || "United Arab Emirates",
      benName: $("#ben-name")?.value.trim() || "Sara Ahmed",
      benRelation: $("#ben-relation")?.value || "Spouse",
      spouseName: $("#spouse-name")?.value.trim() || "Sara Ahmed",
      spousePassport: $("#spouse-passport")?.value.trim() || "CD4829103",
      childName,
      childPassport,
    };

    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage errors
    }

    const params = new URLSearchParams({
      coverage: mode,
      startDate: startIso,
      endDate: endIso,
      price: String(total),
    });
    window.location.href = `insurance-payment.html?${params.toString()}`;
  });

  updateChildrenCounters();
  updateSummaryUI();
})();
