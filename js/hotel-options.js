(() => {
  const state = window.HotelFlow.getBookingState();
  const params = new URLSearchParams(window.location.search);

  // Sync header hotel name if passed from hotel-listing.html
  const hotelName = params.get("hotel")?.trim() || state.hotel;
  document.querySelectorAll("[data-options-hotel]").forEach((el) => {
    el.textContent = hotelName;
  });

  const filterButtons = [...document.querySelectorAll(".hotel-filter-pill")];
  const freeCancelCheckbox = document.getElementById("filter-free-cxl");
  const rows = [...document.querySelectorAll("#room-options-body tr")];
  const emptyNotice = document.getElementById("room-options-empty");
  let activeBoard = "all";

  function applyFilters() {
    const requireFreeCancel = Boolean(freeCancelCheckbox?.checked);
    let visibleCount = 0;

    rows.forEach((row) => {
      const board = row.dataset.board;
      const isFreeCancel = row.dataset.cxl === "free";
      const matchesBoard = activeBoard === "all" || board === activeBoard;
      const matchesCxl = !requireFreeCancel || isFreeCancel;
      const show = matchesBoard && matchesCxl;
      row.hidden = !show;
      if (show) visibleCount += 1;
    });

    if (emptyNotice) emptyNotice.hidden = visibleCount > 0;
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeBoard = btn.dataset.boardFilter || "all";
      filterButtons.forEach((item) => {
        const isActive = item === btn;
        item.classList.toggle("is-active", isActive);
        item.setAttribute("aria-pressed", String(isActive));
      });
      applyFilters();
    });
  });

  freeCancelCheckbox?.addEventListener("change", applyFilters);

  // Cancellation policy modal
  const cxlModalEl = document.getElementById("cxlPolicyModal");
  const cxlRoomEl = document.getElementById("cxlModalRoom");
  const cxlTextEl = document.getElementById("cxlModalText");
  const cxlModal =
    cxlModalEl && window.bootstrap?.Modal
      ? new window.bootstrap.Modal(cxlModalEl)
      : null;

  document.querySelectorAll(".cxl-view-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const row = btn.closest("tr");
      const roomName = row?.dataset.room || "Selected Room";
      const isFree = row?.dataset.cxl === "free";
      if (cxlRoomEl) cxlRoomEl.textContent = `${roomName} · ${row?.dataset.boardLabel || ""}`;
      if (cxlTextEl) {
        cxlTextEl.textContent = isFree
          ? "Free cancellation is available up to 24 hours before check-in (14:00 local hotel time). Cancellations after that deadline or no-shows incur a 1-night charge."
          : "This promotional rate is non-refundable. Full stay charges apply upon booking confirmation and cannot be modified or refunded.";
      }
      cxlModal?.show();
    });
  });

  // View Hotel Details link preserves current hotel state
  document.getElementById("view-hotel-details-link")?.addEventListener("click", () => {
    window.HotelFlow.saveBookingState({ hotel: hotelName });
  });

  // Book Now buttons save room selection and proceed to Step 2 (hotel-book.html)
  document.querySelectorAll(".room-book-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const row = btn.closest("tr");
      if (!row) return;
      const roomName = row.dataset.room || "Classic King";
      const board = row.dataset.boardLabel || "Room Only";
      const price = Number(row.dataset.price) || 54335;
      const cancellation =
        row.dataset.cxl === "free" ? "Free cancellation" : "Non-Refundable";

      window.HotelFlow.saveBookingState({
        hotel: hotelName,
        roomName,
        board,
        price,
        cancellation,
      });

      const nextParams = new URLSearchParams({
        hotel: hotelName,
        roomName,
        board,
        price: String(price),
        cancellation,
      });
      window.location.href = `hotel-book.html?${nextParams.toString()}`;
    });
  });
})();
