(() => {
  const state = window.HotelFlow.getBookingState();
  window.HotelFlow.populateStaySummary(state);

  const form = document.getElementById("hotel-guest-form");
  const titleEl = document.getElementById("guest-title");
  const firstEl = document.getElementById("guest-first");
  const lastEl = document.getElementById("guest-last");
  const emailEl = document.getElementById("guest-email");
  const countryEl = document.getElementById("guest-country");
  const areaEl = document.getElementById("guest-area");
  const phoneEl = document.getElementById("guest-phone");
  const refEl = document.getElementById("guest-ref");
  const errorEl = document.getElementById("guest-form-error");

  if (titleEl) titleEl.value = state.title || "Mr";
  if (firstEl) firstEl.value = state.firstName || "Ali";
  if (lastEl) lastEl.value = state.lastName || "Ahmed";
  if (emailEl) emailEl.value = state.email || "ali.ahmed@sparrow.pk";
  if (countryEl) countryEl.value = state.countryCode || "+92 (PK)";
  if (areaEl) areaEl.value = state.areaCode || "300";
  if (phoneEl) phoneEl.value = state.phone || "4128910";
  if (refEl) refEl.value = state.reference || "";

  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    const required = [firstEl, lastEl, emailEl, areaEl, phoneEl];
    let valid = true;

    required.forEach((input) => {
      const empty = !input || !input.value.trim();
      input?.classList.toggle("is-invalid", empty);
      if (empty) valid = false;
    });

    if (!valid) {
      if (errorEl) errorEl.textContent = "Please complete all required guest and contact fields.";
      return;
    }

    if (errorEl) errorEl.textContent = "";
    window.HotelFlow.saveBookingState({
      title: titleEl?.value || "Mr",
      firstName: firstEl.value.trim(),
      lastName: lastEl.value.trim(),
      email: emailEl.value.trim(),
      countryCode: countryEl?.value || "+92 (PK)",
      areaCode: areaEl.value.trim(),
      phone: phoneEl.value.trim(),
      reference: refEl?.value.trim() || "",
    });

    window.location.href = "hotel-payment.html";
  });
})();
