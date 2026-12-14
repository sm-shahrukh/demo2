(() => {
  const params = new URLSearchParams(location.search);
  const cityByCode = {
    KHI: "Karachi",
    LHE: "Lahore",
    ISB: "Islamabad",
    MUX: "Multan",
    PEW: "Peshawar",
    UET: "Quetta",
    SKT: "Sialkot",
  };
  const codeByCity = Object.fromEntries(
    Object.entries(cityByCode).map(([code, city]) => [city.toLowerCase(), code]),
  );
  const packageData = {
    1: {
      name: "Flynas · Package 1",
      makkah: "SAFWA AL MIAD / SIMILAR",
      madinah: "RABWA TUL SAFWA",
      prices: {
        Sharing: 223000,
        Quad: 227500,
        Triple: 235500,
        Double: 251500,
      },
    },
    2: {
      name: "Flynas · Package 2",
      makkah: "DIWAN BAIT / MELLA 2",
      madinah: "KARAM GOLDEN / SIMILAR",
      prices: {
        Sharing: 247500,
        Quad: 253500,
        Triple: 265500,
        Double: 296000,
      },
    },
    3: {
      name: "Flynas · Package 3",
      makkah: "AREEJ AL ZAHBI / SIMILAR",
      madinah: "BURJ MUKHTARA / SIMILAR",
      prices: {
        Sharing: 262000,
        Quad: 269500,
        Triple: 283500,
        Double: 322500,
      },
    },
  };
  const allowedNights = new Set([7, 10, 14, 21, 28]);
  const parsedNights = Number(params.get("nights"));
  const nights = allowedNights.has(parsedNights) ? parsedNights : 14;
  const durationLabel = params.has("nights") ? `${nights} Nights` : "15 Days";

  const requestedCode = (params.get("fromCode") || "").toUpperCase();
  const requestedCity = params.get("from") || "";
  const fromCode = cityByCode[requestedCode]
    ? requestedCode
    : codeByCity[requestedCity.toLowerCase()] || "SKT";
  const fromCity = requestedCity || cityByCode[fromCode] || "Sialkot";
  const route = `${fromCode}-JED-${fromCode}`;

  const dateParam = /^\d{4}-\d{2}-\d{2}$/.test(params.get("date") || "")
    ? params.get("date")
    : "2026-12-20";
  const departureDate = new Date(`${dateParam}T12:00:00Z`);
  const safeDepartureDate = Number.isNaN(departureDate.getTime())
    ? new Date("2026-12-20T12:00:00Z")
    : departureDate;
  const returnDate = new Date(safeDepartureDate);
  returnDate.setUTCDate(returnDate.getUTCDate() + nights);

  const formatSchedule = (date) =>
    new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      timeZone: "UTC",
    })
      .format(date)
      .replace(" ", "-");
  const formatPkr = (amount) =>
    `PKR ${Number(amount).toLocaleString("en-US")}`;

  const packageKey = packageData[params.get("package")] ? params.get("package") : "1";
  const selectedPackage = packageData[packageKey];
  const transfersIncluded = ["true", "1", "yes"].includes(
    (params.get("transfers") || "").toLowerCase(),
  );

  const parseAdults = (value) => {
    if ((value || "").startsWith("5+")) return 5;
    const count = parseInt(value, 10);
    return Number.isFinite(count) ? Math.min(9, Math.max(1, count)) : 1;
  };
  const parseCount = (key, minimum, maximum, fallback) => {
    if (!params.has(key)) return fallback;
    const count = parseInt(params.get(key), 10);
    return Number.isFinite(count)
      ? Math.min(maximum, Math.max(minimum, count))
      : fallback;
  };
  const fallbackAdults = parseAdults(params.get("travelers"));
  const counts = {
    adults: parseCount("adults", 1, 9, fallbackAdults),
    children: parseCount("children", 0, 9, 0),
    infants: parseCount("infants", 0, 4, 0),
  };

  const packageSelect = document.getElementById("package-type");
  if (
    packageSelect &&
    Object.hasOwn(selectedPackage.prices, params.get("roomType") || "")
  ) {
    packageSelect.value = params.get("roomType");
  }
  const packageType = () => packageSelect?.value || "Sharing";
  const currentRates = () => {
    const adult = selectedPackage.prices[packageType()];
    return {
      adult,
      child: Math.max(0, adult - 20500),
      infant: 70000,
    };
  };

  const setText = (selector, value) => {
    document.querySelectorAll(selector).forEach((element) => {
      element.textContent = value;
    });
  };

  packageSelect?.querySelectorAll("option").forEach((option) => {
    const price = selectedPackage.prices[option.value];
    if (price) option.textContent = `${option.value} (Adult ${formatPkr(price)})`;
  });

  setText("[data-umrah-route]", route);
  setText("[data-umrah-route-duration]", `${route} · ${durationLabel}`);
  setText("[data-umrah-duration-carrier]", `${durationLabel} · Flynas`);
  setText(
    "[data-umrah-departure-schedule]",
    `${formatSchedule(safeDepartureDate)} · 12:10 – 16:50`,
  );
  setText(
    "[data-umrah-return-schedule]",
    `${formatSchedule(returnDate)} · 04:15 – 11:20`,
  );
  setText("[data-umrah-makkah-hotel]", selectedPackage.makkah);
  setText("[data-umrah-madinah-hotel]", selectedPackage.madinah);
  setText(
    ".umrah-summary-tag",
    transfersIncluded ? "SHARING + TRANSFERS" : "SHARING",
  );

  const queryString = params.toString();
  const listingUrl = queryString
    ? `umrah-listing.html?${queryString}`
    : "umrah-listing.html";
  const backLink = document.getElementById("umrah-back-link");
  if (backLink) backLink.href = listingUrl;
  document.querySelectorAll("[data-umrah-close-link]").forEach((link) => {
    link.href = listingUrl;
  });

  const updateCounts = () => {
    Object.entries(counts).forEach(([type, value]) => {
      const target = document.getElementById(`count-${type}`);
      if (target) target.textContent = String(value);
      document
        .querySelectorAll(`[data-counter="${type}"]`)
        .forEach((button) => {
          const change = Number(button.dataset.change);
          const minimum = type === "adults" ? 1 : 0;
          const maximum = type === "infants" ? 4 : 9;
          button.disabled =
            (change < 0 && value <= minimum) ||
            (change > 0 && value >= maximum);
        });
    });
  };

  const updateTotal = () => {
    const rates = currentRates();
    const total =
      counts.adults * rates.adult +
      counts.children * rates.child +
      counts.infants * rates.infant;
    const totalLabel = formatPkr(total);

    const values = {
      "unit-adult": rates.adult,
      "unit-child": rates.child,
      "unit-infant": rates.infant,
      "box-adult": rates.adult,
      "box-child": rates.child,
      "box-infant": rates.infant,
      "box-total": total,
      "pay-bar-total": total,
      "sidebar-total": total,
    };
    Object.entries(values).forEach(([id, amount]) => {
      const target = document.getElementById(id);
      if (target) target.textContent = formatPkr(amount);
    });

    const type = packageType();
    const typeTarget = document.getElementById("sidebar-type");
    if (typeTarget) typeTarget.textContent = type;
    const travelerTarget = document.getElementById("sidebar-travelers");
    if (travelerTarget) {
      travelerTarget.textContent = `${counts.adults} ${
        counts.adults === 1 ? "Adult" : "Adults"
      } · ${counts.children} ${
        counts.children === 1 ? "Child" : "Children"
      } · ${counts.infants} ${counts.infants === 1 ? "Infant" : "Infants"}`;
    }
    const payLabel = document.getElementById("pay-cta-label");
    if (payLabel) payLabel.textContent = `Pay ${totalLabel} & Continue`;
    updateCounts();
  };

  document.querySelectorAll("[data-counter]").forEach((button) => {
    button.addEventListener("click", () => {
      const type = button.dataset.counter;
      const change = Number(button.dataset.change);
      const minimum = type === "adults" ? 1 : 0;
      const maximum = type === "infants" ? 4 : 9;
      counts[type] = Math.min(maximum, Math.max(minimum, counts[type] + change));
      updateTotal();
    });
  });
  packageSelect?.addEventListener("change", updateTotal);

  const paymentOptions = [
    ...document.querySelectorAll('input[name="umrahPaymentMethod"]'),
  ];
  paymentOptions.forEach((input) => {
    input.addEventListener("change", () => {
      document.querySelectorAll(".umrah-payment-option").forEach((option) => {
        option.classList.toggle(
          "is-selected",
          Boolean(option.querySelector("input:checked")),
        );
      });
    });
  });

  const terms = document.getElementById("umrah-terms-check");
  const payButton = document.getElementById("pay-cta");
  const paymentPopup = document.getElementById("umrah-payment-popup");
  const paymentSteps = [
    ...document.querySelectorAll("[data-payment-step]"),
  ];
  const setPaymentStep = (currentStep) => {
    paymentSteps.forEach((step) => {
      const stepNumber = Number(step.dataset.paymentStep);
      step.classList.toggle("is-complete", stepNumber < currentStep);
      step.classList.toggle("is-current", stepNumber === currentStep);
    });
  };
  const completePaymentAndContinue = (nextUrl) => {
    if (!paymentPopup?.showPopover) {
      window.location.href = nextUrl;
      return;
    }
    if (paymentPopup.matches(":popover-open")) return;
    setPaymentStep(2);
    payButton.disabled = true;
    payButton.setAttribute("aria-busy", "true");
    paymentPopup.showPopover();
    window.setTimeout(() => {
      if (paymentPopup.matches(":popover-open")) setPaymentStep(3);
    }, 1250);
    window.setTimeout(() => {
      if (!paymentPopup.matches(":popover-open")) return;
      paymentSteps.forEach((step) => {
        step.classList.remove("is-current");
        step.classList.add("is-complete");
      });
    }, 2350);
    window.setTimeout(() => {
      if (paymentPopup.matches(":popover-open")) paymentPopup.hidePopover();
      window.location.href = nextUrl;
    }, 4000);
  };
  payButton?.addEventListener("click", () => {
    if (terms && !terms.reportValidity()) return;
    const rates = currentRates();
    const total =
      counts.adults * rates.adult +
      counts.children * rates.child +
      counts.infants * rates.infant;
    const paymentMethod =
      document.querySelector('input[name="umrahPaymentMethod"]:checked')?.value ||
      "Card";
    const booking = {
      package: packageKey,
      packageName: selectedPackage.name,
      roomType: packageType(),
      route,
      fromCity,
      fromCode,
      departureDate: safeDepartureDate.toISOString().slice(0, 10),
      returnDate: returnDate.toISOString().slice(0, 10),
      nights,
      durationLabel,
      makkahHotel: selectedPackage.makkah,
      madinahHotel: selectedPackage.madinah,
      counts: { ...counts },
      rates,
      total,
      transfersIncluded,
      paymentMethod,
      remarks: document.getElementById("umrah-remarks")?.value.trim() || "",
    };
    try {
      sessionStorage.setItem("sparrowUmrahBooking", JSON.stringify(booking));
    } catch {
      // Continue with the static flow when storage is unavailable.
    }
    const nextParams = new URLSearchParams({
      package: packageKey,
      roomType: booking.roomType,
      from: fromCity,
      fromCode,
      date: booking.departureDate,
      nights: String(nights),
      adults: String(counts.adults),
      children: String(counts.children),
      infants: String(counts.infants),
      total: String(total),
      payment: paymentMethod,
      transfers: String(transfersIncluded),
    });
    completePaymentAndContinue(
      `umrah-booking-details.html?${nextParams.toString()}`,
    );
  });

  document.title = `${selectedPackage.name} — Book Umrah Package — Sparrow Flights`;
  updateTotal();
})();
