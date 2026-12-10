(() => {
  const state = window.HotelFlow.getBookingState();
  window.HotelFlow.populateStaySummary(state);

  const railLinks = [...document.querySelectorAll(".hd-rail-link")];
  railLinks.forEach((link) => {
    link.addEventListener("click", () => {
      railLinks.forEach((item) => item.classList.remove("is-active"));
      link.classList.add("is-active");
    });
  });

  const roomButtons = [...document.querySelectorAll("[data-select-room]")];
  function updateSelectedUI(selectedName, selectedBoard, selectedPrice, selectedCxl) {
    roomButtons.forEach((btn) => {
      const matches =
        btn.dataset.selectRoom === selectedName &&
        btn.dataset.selectBoard === selectedBoard;
      if (btn.classList.contains("is-compact")) {
        btn.textContent = matches ? "✓ Selected" : "Select";
      } else {
        btn.textContent = matches ? "✓ Selected" : "Select room →";
      }
      btn.setAttribute("aria-pressed", String(matches));
    });

    const updated = window.HotelFlow.saveBookingState({
      roomName: selectedName,
      board: selectedBoard,
      price: Number(selectedPrice),
      cancellation: selectedCxl || "Free cancellation",
    });
    window.HotelFlow.populateStaySummary(updated);
  }

  roomButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      updateSelectedUI(
        btn.dataset.selectRoom,
        btn.dataset.selectBoard,
        btn.dataset.selectPrice,
        btn.dataset.selectCxl
      );
    });
  });

  // Rate & conditions toggle
  document.querySelectorAll("[data-rate-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.dataset.rateToggle);
      if (!target) return;
      target.hidden = !target.hidden;
    });
  });

  // Reserve CTA -> Step 2 (hotel-book.html)
  document.getElementById("reserve-room-btn")?.addEventListener("click", () => {
    const current = window.HotelFlow.getBookingState();
    const params = new URLSearchParams({
      hotel: current.hotel,
      roomName: current.roomName,
      board: current.board,
      price: String(current.price),
      cancellation: current.cancellation,
    });
    window.location.href = `hotel-book.html?${params.toString()}`;
  });
})();
