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
  const rawCity = params.get("from") || "Sialkot";
  const rawCode = (params.get("fromCode") || "").toUpperCase();
  const fromCode = /^[A-Z]{3}$/.test(rawCode)
    ? rawCode
    : codeByCity[rawCity.toLowerCase()] || "SKT";
  const fromCity = params.get("from") || cityByCode[fromCode] || "Sialkot";
  const nights = ["7", "10", "14", "21", "28"].includes(params.get("nights"))
    ? params.get("nights")
    : "14";
  const travelers = params.get("travelers") || "1 Traveler";
  const transfers = ["true", "1", "yes"].includes(
    (params.get("transfers") || "").toLowerCase(),
  );

  let activeSector = "all";
  const cardsList = document.getElementById("umrah-cards-list");
  const cards = () => [...document.querySelectorAll(".umrah-card")];

  const applyFilters = () => {
    const query = (document.getElementById("search-group")?.value || "")
      .toLowerCase()
      .trim();
    const duration = document.getElementById("filter-duration")?.value || "all";
    const month = document.getElementById("filter-month")?.value || "all";
    const sortBy = document.getElementById("sort-by")?.value || "default";
    const maxPrice = Number(document.getElementById("price-range")?.value || 300000);
    const makkah = document.getElementById("filter-makkah")?.value || "all";
    const madinah = document.getElementById("filter-madinah")?.value || "all";
    const checkedAirlines = [...document.querySelectorAll(".airline-cb")]
      .filter((checkbox) => checkbox.checked)
      .map((checkbox) => checkbox.value);

    const priceLabel = document.getElementById("price-cap-label");
    if (priceLabel) priceLabel.textContent = `PKR ${maxPrice.toLocaleString("en-US")}`;

    const sortedCards = cards();
    if (sortBy === "price-asc") {
      sortedCards.sort(
        (a, b) => Number(a.dataset.price) - Number(b.dataset.price),
      );
    } else if (sortBy === "seats-desc") {
      sortedCards.sort(
        (a, b) => Number(b.dataset.seats) - Number(a.dataset.seats),
      );
    }
    sortedCards.forEach((card) => cardsList.appendChild(card));

    let visible = 0;
    cards().forEach((card) => {
      const matches =
        (!query || (card.dataset.search || "").includes(query)) &&
        (activeSector === "all" || card.dataset.sector === activeSector) &&
        (duration === "all" || card.dataset.duration === duration) &&
        (month === "all" || card.dataset.month === month) &&
        checkedAirlines.includes(card.dataset.airline) &&
        Number(card.dataset.price) <= maxPrice &&
        (makkah === "all" || card.dataset.makkah === makkah) &&
        (madinah === "all" || card.dataset.madinah === madinah);
      card.hidden = !matches;
      if (matches) visible += 1;
    });
    const count = document.getElementById("visible-count");
    if (count) count.textContent = String(visible);
  };

  document.getElementById("search-group")?.addEventListener("input", applyFilters);
  ["filter-duration", "filter-month", "sort-by", "price-range", "filter-makkah", "filter-madinah"]
    .forEach((id) => document.getElementById(id)?.addEventListener("change", applyFilters));
  document.getElementById("price-range")?.addEventListener("input", applyFilters);

  document.querySelectorAll(".sector-pill").forEach((button) => {
    button.addEventListener("click", () => {
      activeSector = button.dataset.sector;
      document.querySelectorAll(".sector-pill").forEach((pill) =>
        pill.classList.remove("is-active"),
      );
      button.classList.add("is-active");
      applyFilters();
    });
  });

  const airlineAll = document.getElementById("airline-all");
  airlineAll?.addEventListener("change", () => {
    document.querySelectorAll(".airline-cb").forEach((checkbox) => {
      checkbox.checked = airlineAll.checked;
    });
    applyFilters();
  });
  document.querySelectorAll(".airline-cb").forEach((checkbox) => {
    checkbox.addEventListener("change", () => {
      const all = [...document.querySelectorAll(".airline-cb")];
      airlineAll.checked = all.every((item) => item.checked);
      applyFilters();
    });
  });

  document.querySelectorAll(".umrah-details-toggle").forEach((button) => {
    button.addEventListener("click", () => {
      const details = document.getElementById(button.dataset.details);
      if (!details) return;
      details.hidden = !details.hidden;
      const label = button.querySelector("span");
      const icon = button.querySelector("i");
      if (label) label.textContent = details.hidden ? "Show details" : "Hide details";
      if (icon) {
        icon.classList.toggle("bi-chevron-down", details.hidden);
        icon.classList.toggle("bi-chevron-up", !details.hidden);
      }
    });
  });

  document.getElementById("reset-filters")?.addEventListener("click", () => {
    document.getElementById("search-group").value = "";
    document.getElementById("filter-duration").value = "all";
    document.getElementById("filter-month").value = "all";
    document.getElementById("sort-by").value = "default";
    document.getElementById("price-range").value = "300000";
    document.getElementById("filter-makkah").value = "all";
    document.getElementById("filter-madinah").value = "all";
    airlineAll.checked = true;
    document.querySelectorAll(".airline-cb").forEach((checkbox) => {
      checkbox.checked = true;
    });
    activeSector = "all";
    document.querySelectorAll(".sector-pill").forEach((pill) =>
      pill.classList.toggle("is-active", pill.dataset.sector === "all"),
    );
    applyFilters();
  });

  const isoDate = /^\d{4}-\d{2}-\d{2}$/.test(params.get("date") || "")
    ? params.get("date")
    : "2026-12-20";
  document.querySelectorAll("[data-umrah-book-link]").forEach((link) => {
    const nextParams = new URLSearchParams({
      package: link.dataset.umrahPackage || "1",
      from: fromCity,
      fromCode,
      date: isoDate,
      nights,
      travelers,
      transfers: String(transfers),
    });
    link.href = `umrah-book.html?${nextParams.toString()}`;
  });

  document.title = `Umrah Packages from ${fromCity} — Sparrow Flights`;
  applyFilters();
})();
