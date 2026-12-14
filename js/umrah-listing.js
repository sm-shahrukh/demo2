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
  const allowedNights = new Set([7, 10, 14, 21, 28]);
  const hasNightParam = params.has("nights");
  const parsedNights = Number(params.get("nights"));
  const nights = allowedNights.has(parsedNights) ? parsedNights : 14;

  const rawCity = params.get("from") || "Sialkot";
  const rawCode = (params.get("fromCode") || "").toUpperCase();
  const fromCode = /^[A-Z]{3}$/.test(rawCode)
    ? rawCode
    : codeByCity[rawCity.toLowerCase()] || "SKT";
  const fromCity =
    params.get("from") || cityByCode[fromCode] || "Sialkot";
  const fromCodeResolved =
    /^[A-Z]{3}$/.test(rawCode) && cityByCode[rawCode]
      ? rawCode
      : codeByCity[fromCity.toLowerCase()] || fromCode;

  const isoDate = /^\d{4}-\d{2}-\d{2}$/.test(params.get("date") || "")
    ? params.get("date")
    : "2026-12-20";
  const parseDate = (value) => new Date(`${value}T12:00:00Z`);
  const departureDate = parseDate(isoDate);
  const safeDepartureDate = Number.isNaN(departureDate.getTime())
    ? parseDate("2026-12-20")
    : departureDate;
  const returnDate = new Date(safeDepartureDate);
  returnDate.setUTCDate(returnDate.getUTCDate() + nights);

  const formatShort = (date) =>
    new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      timeZone: "UTC",
    }).format(date);
  const formatSchedule = (date) =>
    new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      timeZone: "UTC",
    })
      .format(date)
      .replace(" ", "-");
  const formatFull = (date) =>
    new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }).format(date);

  const durationLabel = hasNightParam ? `${nights} Nights` : "15 Days";
  const route = `${fromCodeResolved}-JED-${fromCodeResolved}`;
  const routeOut = `${fromCodeResolved}-JED`;
  const routeIn = `JED-${fromCodeResolved}`;
  const cities = `${fromCity} · Jeddah · ${fromCity}`;
  const travelDates = `${formatShort(safeDepartureDate)} – ${formatShort(returnDate)}`;
  const travelers = params.get("travelers") || "1 Traveler";
  const transfersIncluded = ["true", "1", "yes"].includes(
    (params.get("transfers") || "").toLowerCase(),
  );

  const setText = (selector, value) => {
    document.querySelectorAll(selector).forEach((element) => {
      element.textContent = value;
    });
  };

  setText("[data-umrah-route]", route);
  setText("[data-umrah-route-out]", routeOut);
  setText("[data-umrah-route-in]", routeIn);
  setText("[data-umrah-cities]", cities);
  setText("[data-umrah-origin-city]", fromCity);
  setText("[data-umrah-travel-dates]", travelDates);
  setText("[data-umrah-departure-full]", formatFull(safeDepartureDate));
  setText("[data-umrah-duration]", durationLabel);
  setText("[data-umrah-travelers]", travelers);
  setText("[data-umrah-departure-short]", formatSchedule(safeDepartureDate));
  setText("[data-umrah-return-short]", formatSchedule(returnDate));

  const secondaryCode = fromCodeResolved === "LHE" ? "SKT" : "LHE";
  const secondaryCity = cityByCode[secondaryCode];
  setText(
    "[data-umrah-secondary-route]",
    `${secondaryCode}-JED-${secondaryCode}`,
  );
  setText(
    "[data-umrah-secondary-cities]",
    `${secondaryCity} · Jeddah · ${secondaryCity}`,
  );

  const transferChip = document.querySelector("[data-umrah-transfers]");
  if (transferChip) transferChip.hidden = !transfersIncluded;

  document.querySelectorAll("[data-umrah-book-link]").forEach((link) => {
    const bookingParams = new URLSearchParams({
      package: link.dataset.umrahPackage || "1",
      from: fromCity,
      fromCode: fromCodeResolved,
      date: safeDepartureDate.toISOString().slice(0, 10),
      nights: String(nights),
      travelers,
      transfers: String(transfersIncluded),
    });
    link.href = `umrah-book.html?${bookingParams.toString()}`;
  });

  document.title = `Umrah Packages from ${fromCity} — Sparrow Flights`;
})();
