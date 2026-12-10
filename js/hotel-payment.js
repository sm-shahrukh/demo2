(() => {
  const state = window.HotelFlow.getBookingState();
  window.HotelFlow.populateStaySummary(state);

  // Countdown timer starting at 06:33 (393 seconds)
  let remainingSeconds = 6 * 60 + 33;
  const holdBadge = document.getElementById("hold-timer-badge");
  const holdRemaining = document.getElementById("hold-timer-remaining");
  const ctaRemaining = document.getElementById("cta-timer-remaining");

  function renderTimer() {
    const mins = String(Math.floor(remainingSeconds / 60)).padStart(2, "0");
    const secs = String(remainingSeconds % 60).padStart(2, "0");
    const formatted = `${mins}:${secs}`;
    if (holdBadge) holdBadge.textContent = `Held for ${formatted}`;
    if (holdRemaining) holdRemaining.textContent = `Remaining: ${formatted}`;
    if (ctaRemaining) ctaRemaining.textContent = formatted;
  }

  renderTimer();
  window.setInterval(() => {
    if (remainingSeconds > 0) {
      remainingSeconds -= 1;
      renderTimer();
    }
  }, 1000);

  // Payment method toggle (Card vs Pay at Branch)
  const payOptions = [...document.querySelectorAll(".hc-pay-option")];
  const cardInfoBox = document.getElementById("pay-card-info");
  const branchInfoBox = document.getElementById("pay-branch-info");
  const branchSelect = document.getElementById("branch-select");
  let selectedMethod = state.paymentMethod || "Card";

  function syncPayMethod(method) {
    selectedMethod = method;
    payOptions.forEach((opt) => {
      const isMatch = opt.dataset.payMethod === method;
      opt.classList.toggle("is-selected", isMatch);
      const radio = opt.querySelector('input[type="radio"]');
      if (radio) radio.checked = isMatch;
    });
    if (cardInfoBox) cardInfoBox.hidden = method !== "Card";
    if (branchInfoBox) branchInfoBox.hidden = method !== "Pay at Branch";
  }

  syncPayMethod(selectedMethod);

  payOptions.forEach((opt) => {
    opt.addEventListener("click", () => {
      syncPayMethod(opt.dataset.payMethod || "Card");
    });
  });

  // Terms & Pay Now CTA
  const termsCheckbox = document.getElementById("terms-checkbox");
  const termsError = document.getElementById("payment-terms-error");
  const payNowBtn = document.getElementById("pay-now-btn");

  payNowBtn?.addEventListener("click", () => {
    if (!termsCheckbox?.checked) {
      if (termsError) termsError.textContent = "Please agree to the Sparrow Flights Terms & Conditions before proceeding.";
      termsCheckbox?.focus();
      return;
    }

    if (termsError) termsError.textContent = "";
    window.HotelFlow.saveBookingState({
      paymentMethod: selectedMethod,
      branch: branchSelect?.value || state.branch,
    });
    window.location.href = "hotel-booking-details.html";
  });
})();
