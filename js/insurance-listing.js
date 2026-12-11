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
  const plans = {
    goldplus: {
      name: "GOLDPLUS International",
      monogram: "GP",
      code: "SP-GOLD-100",
      provider: "Underwritten by EFU Allianz · Worldwide (WW)",
      badge: "Recommended",
      rating: "8.9",
      ratingLabel: "Excellent · 612 claims",
      excess: "Excess PKR 100",
      certificate: "Instant PDF certificate",
      medicalLimit: 50000,
      prices: {
        Individual: { total: 48500, premium: 41450 },
        Family: { total: 83950, premium: 71735 },
      },
    },
    silver: {
      name: "SILVER Sample",
      monogram: "SS",
      code: "DEMO-SILVER",
      provider: "Sample plan · Provider details to be confirmed",
      badge: "Recommended",
      rating: "8.9",
      ratingLabel: "Excellent · 612 claims",
      excess: "Sample plan · details to confirm",
      certificate: "Sample plan · details to confirm",
      medicalLimit: 25000,
      prices: {
        Individual: { total: 37500, premium: 31875 },
        Family: { total: 62500, premium: 53125 },
      },
    },
    platinum: {
      name: "PLATINUM Sample",
      monogram: "PS",
      code: "DEMO-PLATINUM",
      provider: "Sample plan · Provider details to be confirmed",
      badge: "Recommended",
      rating: "8.9",
      ratingLabel: "Excellent · 612 claims",
      excess: "Sample plan · details to confirm",
      certificate: "Sample plan · details to confirm",
      medicalLimit: 100000,
      prices: {
        Individual: { total: 68000, premium: 57800 },
        Family: { total: 112500, premium: 95625 },
      },
    },
  };
  const benefitLabels = {
    medical: "Medical Expenses & Hospitalization Abroad",
    "mortal-remains": "Repatriation of Mortal Remains",
    "family-repatriation": "Repatriation of Family Member Travelling",
    medicines: "Delivery of Medicines",
    "medical-info": "Long Distance Medical Information Service",
    "credit-card": "Loss of Credit Card",
    passport: "Loss of Passport",
    baggage: "Compensation for In-Flight Loss of Checked in Baggage",
    "accidental-death": "Accidental Death",
    "transport-repatriation": "Transport or Repatriation (Illness / Accident)",
    dental: "Emergency Dental Care",
    "family-member": "Travel of One Immediate Family Member",
    "urgent-messages": "Relay of Urgent Messages",
    "medical-referral": "Medical Referral / Local Specialist",
    "delayed-departure": "Delayed Departure",
  };
  const benefitSchedules = {
    goldplus: {
      medical: "50,000 (Excess PKR 100)",
      "mortal-remains": "Actual Expenses",
      "family-repatriation": "Actual Expenses",
      medicines: "Actual Expenses",
      "medical-info": "Unlimited",
      "credit-card": "300",
      passport: "300",
      baggage: "400",
      "accidental-death": "10,000",
      "transport-repatriation": "Actual Expenses",
      dental: "600",
      "family-member": "100/Day Max 1,000",
      "urgent-messages": "Unlimited",
      "medical-referral": "Actual Expenses",
      "delayed-departure": "300",
    },
    silver: {
      medical: "25,000 (Illustrative)",
      "mortal-remains": "Illustrative",
      "family-repatriation": "Illustrative",
      medicines: "Illustrative",
      "medical-info": "Illustrative",
      "credit-card": "200",
      passport: "200",
      baggage: "200",
      "accidental-death": "5,000",
      "transport-repatriation": "Illustrative",
      dental: "300",
      "family-member": "50/Day Max 500",
      "urgent-messages": "Illustrative",
      "medical-referral": "Illustrative",
      "delayed-departure": "200",
    },
    platinum: {
      medical: "100,000 (Illustrative)",
      "mortal-remains": "Illustrative",
      "family-repatriation": "Illustrative",
      medicines: "Illustrative",
      "medical-info": "Illustrative",
      "credit-card": "600",
      passport: "600",
      baggage: "800",
      "accidental-death": "20,000",
      "transport-repatriation": "Illustrative",
      dental: "1,200",
      "family-member": "200/Day Max 2,000",
      "urgent-messages": "Illustrative",
      "medical-referral": "Illustrative",
      "delayed-departure": "600",
    },
  };
  let selectedPlanId = "goldplus";

  const getPlanPricing = (mode, planId = selectedPlanId) => {
    if (mode === "Student") return { total: 64500, premium: 55100 };
    return plans[planId]?.prices[mode] || plans.goldplus.prices.Family;
  };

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

  function updateBenefitTables() {
    const schedule = benefitSchedules[selectedPlanId] || benefitSchedules.goldplus;

    $$("[data-benefit-key]").forEach((row) => {
      const value = schedule[row.dataset.benefitKey] || "Illustrative";
      const valueElement = row.querySelector(".ins-benefit-val");
      if (!valueElement) return;
      valueElement.textContent = value;
      valueElement.classList.toggle(
        "is-unlimited",
        value.toLowerCase() === "unlimited"
      );
    });

    const comparisonBody = $("#benefits-comparison-body");
    if (comparisonBody) {
      comparisonBody.innerHTML = Object.entries(benefitLabels)
        .map(([key, label]) => `
          <tr>
            <td>${label}</td>
            <td class="text-end fw-bold text-primary">${benefitSchedules.goldplus[key]}</td>
            <td class="text-end fw-bold text-primary">${benefitSchedules.silver[key]}</td>
            <td class="text-end fw-bold text-primary">${benefitSchedules.platinum[key]}</td>
          </tr>
        `)
        .join("");
    }

    if ($("#benefitsModalLabel")) {
      $("#benefitsModalLabel").textContent = "Compare Plan Benefits";
    }
  }

  function updateSummaryUI() {
    const mode = getCoverageMode();
    const isIndividual = mode === "Individual";
    const startIso = $("#ins-start")?.value || "2027-01-27";
    const endIso = $("#ins-end")?.value || "2030-01-01";
    const start = parseDate(startIso);
    const end = parseDate(endIso);
    const days = Math.max(1, Math.round((end - start) / 86400000) + 1);

    if (familySection) familySection.hidden = isIndividual;

    const plan = plans[selectedPlanId] || plans.goldplus;
    $$("[data-mode-switch]").forEach((button) => {
      const active = button.dataset.modeSwitch === mode;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    $$("[data-plan-choice]").forEach((button) => {
      const active = button.dataset.planChoice === selectedPlanId;
      button.classList.toggle("is-selected", active);
      button.setAttribute("aria-pressed", String(active));
      const banner = button.querySelector(".ins-plan-option-banner");
      if (banner) banner.hidden = !active;
    });
    $$("[data-plan-option-price]").forEach((price) => {
      price.textContent = formatPKR(
        getPlanPricing(mode, price.dataset.planOptionPrice).total
      );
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

    const { total, premium } = getPlanPricing(mode);
    if ($("#selected-plan-title")) $("#selected-plan-title").textContent = plan.name;
    if ($("#selected-plan-monogram")) {
      $("#selected-plan-monogram").textContent = plan.monogram;
    }
    if ($("#selected-plan-provider")) {
      $("#selected-plan-provider").textContent = plan.provider;
    }
    if ($("#selected-plan-excess")) {
      $("#selected-plan-excess").textContent = plan.excess;
    }
    if ($("#selected-plan-certificate")) {
      $("#selected-plan-certificate").textContent = plan.certificate;
    }
    if ($("#plan-code-label")) $("#plan-code-label").textContent = `#${plan.code}`;
    if ($("#plan-badge")) {
      $("#plan-badge").textContent = "Recommended";
    }
    if ($("#plan-badge-icon")) {
      $("#plan-badge-icon").className = "bi bi-shield-check";
    }
    if ($("#plan-rating-pill")) {
      $("#plan-rating-pill").hidden = !plan.rating;
    }
    if ($("#plan-rating-score")) {
      $("#plan-rating-score").textContent = plan.rating || "";
    }
    if ($("#plan-rating-label")) {
      $("#plan-rating-label").textContent = plan.ratingLabel || "";
    }
    if ($("#goldplus-benefits")) {
      $("#goldplus-benefits").hidden = false;
    }
    if ($("#sample-benefit-note")) {
      $("#sample-benefit-note").hidden = true;
    }
    if ($("#sample-benefit-title")) {
      $("#sample-benefit-title").textContent = `${plan.name} coverage preview`;
    }
    if ($("#sample-medical-limit")) {
      $("#sample-medical-limit").textContent = formatPKR(plan.medicalLimit);
    }
    if ($("#selected-plan-footer")) {
      $("#selected-plan-footer").hidden = selectedPlanId !== "goldplus";
    }
    if ($("#plan-price")) $("#plan-price").textContent = formatPKR(total);
    if ($("#sidebar-premium")) $("#sidebar-premium").textContent = formatPKR(premium);
    if ($("#sidebar-total")) $("#sidebar-total").textContent = formatPKR(total);
    updateBenefitTables();
  }

  $$("[data-mode-switch]").forEach((button) => {
    button.addEventListener("click", () => {
      const radio = document.querySelector(
        `input[name="insuranceCoverage"][value="${button.dataset.modeSwitch}"]`
      );
      if (!radio) return;
      radio.checked = true;
      radio.dispatchEvent(new Event("change", { bubbles: true }));
    });
  });

  $$("[data-plan-choice]").forEach((button) => {
    button.addEventListener("click", () => {
      if (!plans[button.dataset.planChoice]) return;
      selectedPlanId = button.dataset.planChoice;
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
    const plan = plans[selectedPlanId] || plans.goldplus;
    const startIso = $("#ins-start")?.value || "2027-01-27";
    const endIso = $("#ins-end")?.value || "2030-01-01";
    const { total, premium } = getPlanPricing(mode);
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
      planName: plan.name,
      planCode: plan.code,
      provider: plan.provider,
      badge: plan.badge,
      medicalLimit: plan.medicalLimit,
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
      premium: String(premium),
      planName: plan.name,
      planId: plan.code,
      provider: plan.provider,
      badge: plan.badge,
      rating: plan.rating || "Sample",
      ratingLabel: plan.ratingLabel || "Sample plan · rating not verified",
      medical: String(plan.medicalLimit),
      deductible: plan.excess,
    });
    window.location.href = `insurance-payment.html?${params.toString()}`;
  });

  updateChildrenCounters();
  updateSummaryUI();
})();
