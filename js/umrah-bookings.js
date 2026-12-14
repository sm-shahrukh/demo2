(() => {
  const tabs = [...document.querySelectorAll("[data-booking-filter]")];
  const cards = [...document.querySelectorAll("[data-booking-status]")];
  if (!tabs.length || !cards.length) return;

  const counts = cards.reduce(
    (totals, card) => {
      const status = card.dataset.bookingStatus;
      totals.all += 1;
      totals[status] = (totals[status] || 0) + 1;
      return totals;
    },
    { all: 0, confirmed: 0, released: 0 },
  );

  Object.entries(counts).forEach(([status, count]) => {
    document
      .querySelectorAll(`[data-filter-count="${status}"]`)
      .forEach((target) => {
        target.textContent = String(count);
      });
  });

  const validFilters = new Set(tabs.map((tab) => tab.dataset.bookingFilter));
  const applyFilter = (status, updateUrl = true) => {
    const filter = validFilters.has(status) ? status : "all";
    tabs.forEach((tab) => {
      const active = tab.dataset.bookingFilter === filter;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-pressed", String(active));
    });
    cards.forEach((card) => {
      card.hidden =
        filter !== "all" && card.dataset.bookingStatus !== filter;
    });
    if (updateUrl) {
      const next = new URLSearchParams(location.search);
      if (filter === "all") next.delete("filter");
      else next.set("filter", filter);
      const query = next.toString();
      history.replaceState(
        null,
        "",
        `${location.pathname}${query ? `?${query}` : ""}${location.hash}`,
      );
    }
  };

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      applyFilter(tab.dataset.bookingFilter);
    });
  });

  const requestedFilter = new URLSearchParams(location.search).get("filter");
  applyFilter(requestedFilter || "all", false);
})();
