(() => {
  const state = window.HotelFlow.getBookingState();
  window.HotelFlow.populateStaySummary(state);

  document.getElementById("download-pdf-btn")?.addEventListener("click", () => {
    window.print();
  });

  const cancelModalEl = document.getElementById("cancelBookingModal");
  const cancelModal =
    cancelModalEl && window.bootstrap?.Modal
      ? new window.bootstrap.Modal(cancelModalEl)
      : null;

  document.getElementById("cancel-booking-btn")?.addEventListener("click", () => {
    cancelModal?.show();
  });

  document.getElementById("confirm-cancel-btn")?.addEventListener("click", () => {
    const heroBadge = document.getElementById("booking-hero-badge");
    const heroTitle = document.getElementById("booking-hero-title");
    const statusPill = document.getElementById("voucher-status-pill");
    const cancelBtn = document.getElementById("cancel-booking-btn");

    if (heroBadge) {
      heroBadge.classList.add("hbd-status-cancelled");
      heroBadge.innerHTML =
        '<i class="bi bi-x-circle-fill" aria-hidden="true"></i><span>BOOKING CANCELLED</span>';
    }
    if (heroTitle) heroTitle.textContent = "Your booking has been cancelled.";
    if (statusPill) {
      statusPill.textContent = "Cancelled";
      statusPill.classList.add("hbd-status-cancelled");
    }
    if (cancelBtn) cancelBtn.disabled = true;
    cancelModal?.hide();
  });
})();
