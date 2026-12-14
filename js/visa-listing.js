(() => {
  const params = new URLSearchParams(location.search);
  const destination = params.get("destination") || "Pakistan";
  const passport = params.get("passport") || "Pakistan (PK)";
  let purpose = params.get("purpose") || "Tourist";
  const option = params.get("option") || "Visa Extension";
  const dateParam = params.get("date") || "2027-01-16";
  const date = new Date(`${dateParam}T12:00:00`);
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const dateLabel =
    params.get("dateLabel") ||
    (Number.isNaN(date.getTime())
      ? "16 Jan 2027"
      : `${String(date.getDate()).padStart(2, "0")} ${monthNames[date.getMonth()]} ${date.getFullYear()}`);

  const syncDisplay = () => {
    document.querySelectorAll("[data-visa-destination]").forEach((element) => {
      element.textContent = element.closest(".eyebrow")
        ? destination.toUpperCase()
        : destination;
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
    document.querySelectorAll("[data-visa-book-link]").forEach((link) => {
      const next = new URLSearchParams({
        destination,
        passport,
        purpose,
        date: dateParam,
        dateLabel,
        option,
      });
      link.href = `visa-book.html?${next.toString()}`;
    });
  };

  // Sync Purpose radio buttons in the search shell
  document.querySelectorAll('input[name="listingVisaPurpose"]').forEach((radio) => {
    radio.checked = radio.value === purpose;
    radio.addEventListener("change", () => {
      if (radio.checked) {
        purpose = radio.value;
        syncDisplay();
      }
    });
  });

  const countries = [
    ["Malaysia", "my"], ["Thailand", "th"], ["Indonesia", "id"],
    ["Singapore", "sg"], ["Sri Lanka", "lk"], ["Azerbaijan (Baku)", "az"],
    ["Uzbekistan", "uz"], ["Bangladesh", "bd"], ["Kenya", "ke"],
    ["Tajikistan", "tj"], ["Dubai (UAE)", "ae"], ["Bahrain", "bh"],
    ["Philippines", "ph"], ["Nepal", "np"], ["Pakistan", "pk"],
  ];
  const countryList = document.getElementById("visa-country-list");
  countries.forEach(([name, code]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "visa-country-button";
    if (name.toLowerCase() === destination.toLowerCase()) {
      button.classList.add("is-active");
    }
    button.innerHTML = `<img src="images/flags/${code}.svg" alt="" /><span>${name}</span>`;
    button.addEventListener("click", () => {
      const next = new URLSearchParams({
        destination: name,
        passport,
        purpose,
        date: dateParam,
        dateLabel,
        option,
      });
      location.search = next.toString();
    });
    countryList?.append(button);
  });

  syncDisplay();
})();
