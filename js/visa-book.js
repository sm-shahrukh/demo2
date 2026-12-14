(() => {
  const params = new URLSearchParams(location.search);
  const destination = params.get("destination") || "Pakistan";
  const passport = params.get("passport") || "Pakistan (PK)";
  const purpose = params.get("purpose") || "Tourist";
  const option = params.get("option") || "Visa Extension";
  const dateParam = params.get("date") || "2027-01-16";
  const date = new Date(`${dateParam}T12:00:00`);
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const dateLabel =
    params.get("dateLabel") ||
    (Number.isNaN(date.getTime())
      ? "16 Jan 2027"
      : `${String(date.getDate()).padStart(2, "0")} ${monthNames[date.getMonth()]} ${date.getFullYear()}`);

  document.querySelectorAll("[data-visa-destination]").forEach((element) => {
    element.textContent = destination;
  });
  document.querySelectorAll("[data-visa-purpose]").forEach((element) => {
    element.textContent = purpose;
  });
  document.querySelectorAll("[data-visa-option]").forEach((element) => {
    element.textContent = option;
  });
  document.querySelectorAll("[data-visa-date]").forEach((element) => {
    element.textContent = dateLabel;
  });
  document.querySelectorAll("[data-visa-destination-input]").forEach((input) => {
    input.value = destination;
  });

  const listingParams = new URLSearchParams({ destination, passport, purpose, date: dateParam });
  const backLink = document.getElementById("visa-back-link");
  if (backLink) backLink.href = `visa-listing.html?${listingParams.toString()}`;

  const counts = { adults: 1, children: 0, infants: 0 };
  const updateCounts = () => {
    Object.entries(counts).forEach(([type, value]) => {
      const target = document.getElementById(`count-${type}`);
      if (target) target.textContent = String(value);
    });
    document.getElementById("summary-applicants").textContent =
      `${counts.adults} adult(s) · ${counts.children} child(ren) · ${counts.infants} infant(s)`;
    document.getElementById("summary-multiplier").textContent =
      `${counts.adults + counts.children + counts.infants} × On Call`;
  };
  document.querySelectorAll("[data-counter]").forEach((button) => {
    button.addEventListener("click", () => {
      const type = button.dataset.counter;
      const change = Number(button.dataset.change);
      counts[type] = Math.max(type === "adults" ? 1 : 0, counts[type] + change);
      updateCounts();
    });
  });

  const form = document.getElementById("visa-application-form");
  const submitButton = document.getElementById("submit-application");
  submitButton.addEventListener("click", () => {
    if (!form.reportValidity()) {
      form.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const payload = {
      destination,
      passport,
      purpose,
      option,
      date: dateParam,
      counts,
      fullName: form.elements.fullName.value,
      email: form.elements.email.value,
      phone: form.elements.phone.value,
    };
    try {
      sessionStorage.setItem("sparrowVisaApplication", JSON.stringify(payload));
    } catch {
      // Keep the static demo usable if storage is unavailable.
    }
    submitButton.disabled = true;
    submitButton.innerHTML = '<i class="bi bi-check2-circle" aria-hidden="true"></i> Application Submitted';
    submitButton.classList.add("is-submitted");
  });

  updateCounts();
})();
