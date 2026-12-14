(() => {
  const params = new URLSearchParams(location.search);
  const hasTravelQuery = [
    "package",
    "from",
    "fromCode",
    "date",
    "nights",
    "adults",
    "children",
    "infants",
    "total",
  ].some((key) => params.has(key));
  const requestedBooking = params.get("booking");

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
  const packageData = {
    1: {
      name: "Flynas · Package 1",
      makkah: "SAFWA AL MIAD / SIMILAR",
      madinah: "RABWA TUL SAFWA",
      prices: {
        Sharing: 223000,
        Quad: 227500,
        Triple: 235500,
        Double: 251500,
      },
    },
    2: {
      name: "Flynas · Package 2",
      makkah: "DIWAN BAIT / MELLA 2",
      madinah: "KARAM GOLDEN / SIMILAR",
      prices: {
        Sharing: 247500,
        Quad: 253500,
        Triple: 265500,
        Double: 296000,
      },
    },
    3: {
      name: "Flynas · Package 3",
      makkah: "AREEJ AL ZAHBI / SIMILAR",
      madinah: "BURJ MUKHTARA / SIMILAR",
      prices: {
        Sharing: 262000,
        Quad: 269500,
        Triple: 283500,
        Double: 322500,
      },
    },
  };
  const validRooms = new Set(["Sharing", "Quad", "Triple", "Double"]);
  const allowedNights = new Set([7, 10, 14, 21, 28]);

  const formatPkr = (amount) =>
    `PKR ${Number(amount).toLocaleString("en-US")}`;
  const formatLegDate = (date) =>
    new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      timeZone: "UTC",
    })
      .format(date)
      .replace(" ", "-");
  const formatSlashDate = (value) => {
    const [year, month, day] = value.split("-");
    return `${month}/${day}/${year}`;
  };

  let state;
  if (requestedBooking === "17" && !hasTravelQuery) {
    state = {
      bookingNumber: "17",
      createdAt: "2026-07-07 11:14:24",
      createdDate: "2026-07-07",
      holdDate: "07/07/2026",
      route: "ISB-MED-ISB",
      fromCode: "ISB",
      fromCity: "Islamabad",
      durationLabel: "15 Days",
      carrier: "PIA",
      pnr: "BF73ND",
      flightOut: "PK713",
      flightReturn: "PK742",
      outboundDate: new Date("2026-07-19T12:00:00Z"),
      returnDate: new Date("2026-08-02T12:00:00Z"),
      outboundDeparture: "02:20",
      outboundArrival: "05:20",
      outboundDestination: "MED",
      returnOrigin: "JED",
      returnDeparture: "02:30",
      returnArrival: "10:00",
      makkahHotel: "RUKAN AL ZAWIA / SIMILAR",
      madinahHotel: "DIYAR SAFA / SIMILAR",
      roomType: "Sharing",
      counts: { adults: 1, children: 0, infants: 0 },
      rates: { adult: 282000, child: 282000, infant: 80500 },
      total: 272000,
      transfersIncluded: false,
      seats: 0,
      released: true,
    };
  } else if (!hasTravelQuery) {
    state = {
      bookingNumber: "140",
      createdAt: "2026-12-14 15:28:55",
      createdDate: "2026-12-14",
      holdDate: "12/14/2026",
      route: "LHE-JED-LHE",
      fromCode: "LHE",
      fromCity: "Lahore",
      durationLabel: "21 Days",
      carrier: "FlyJinnah",
      pnr: "48QWMR",
      flightOut: "9P586",
      flightReturn: "9P587",
      outboundDate: new Date("2026-12-19T12:00:00Z"),
      returnDate: new Date("2027-01-08T12:00:00Z"),
      outboundDeparture: "17:30",
      outboundArrival: "21:45",
      outboundDestination: "JED",
      returnOrigin: "JED",
      returnDeparture: "22:45",
      returnArrival: "05:35",
      makkahHotel: "SAFWA AL MIAD / SIMILAR",
      madinahHotel: "RABWA TUL SAFWA",
      roomType: "Triple",
      counts: { adults: 3, children: 0, infants: 0 },
      rates: { adult: 255500, child: 210000, infant: 70000 },
      total: 751500,
      transfersIncluded: false,
      seats: 3,
      released: false,
    };
  } else {
    const packageKey = packageData[params.get("package")]
      ? params.get("package")
      : "1";
    const packageInfo = packageData[packageKey];
    const roomType = validRooms.has(params.get("roomType"))
      ? params.get("roomType")
      : "Sharing";
    const adultRate = packageInfo.prices[roomType];
    const rates = {
      adult: adultRate,
      child: Math.max(0, adultRate - 20500),
      infant: 70000,
    };
    const parseCount = (key, minimum, fallback) => {
      if (!params.has(key)) return fallback;
      const value = parseInt(params.get(key), 10);
      return Number.isFinite(value) ? Math.max(minimum, value) : fallback;
    };
    const travelersParam = params.get("travelers") || "";
    const fallbackAdults = travelersParam.startsWith("5+")
      ? 5
      : Math.max(1, parseInt(travelersParam, 10) || 1);
    const counts = {
      adults: parseCount("adults", 1, clampAdults(fallbackAdults)),
      children: parseCount("children", 0, 0),
      infants: parseCount("infants", 0, 0),
    };
    const parsedNights = Number(params.get("nights"));
    const nights = allowedNights.has(parsedNights) ? parsedNights : 14;
    const durationLabel = params.has("nights") ? `${nights} Nights` : "15 Days";
    const dateParam = /^\d{4}-\d{2}-\d{2}$/.test(params.get("date") || "")
      ? params.get("date")
      : "2026-12-20";
    const outboundDate = new Date(`${dateParam}T12:00:00Z`);
    const safeOutboundDate = Number.isNaN(outboundDate.getTime())
      ? new Date("2026-12-20T12:00:00Z")
      : outboundDate;
    const returnDate = new Date(safeOutboundDate);
    returnDate.setUTCDate(returnDate.getUTCDate() + nights);
    const requestedCode = (params.get("fromCode") || "").toUpperCase();
    const requestedCity = params.get("from") || "";
    const fromCode = cityByCode[requestedCode]
      ? requestedCode
      : codeByCity[requestedCity.toLowerCase()] || "SKT";
    const fromCity = requestedCity || cityByCode[fromCode] || "Sialkot";
    const calculatedTotal =
      counts.adults * rates.adult +
      counts.children * rates.child +
      counts.infants * rates.infant;
    const requestedTotal = Number(params.get("total"));
    state = {
      bookingNumber: "140",
      createdAt: "2026-12-14 15:28:55",
      createdDate: "2026-12-14",
      holdDate: "12/14/2026",
      route: `${fromCode}-JED-${fromCode}`,
      fromCode,
      fromCity,
      durationLabel,
      carrier: "Flynas",
      pnr: "48QWMR",
      flightOut: "XY 586",
      flightReturn: "XY 587",
      outboundDate: safeOutboundDate,
      returnDate,
      outboundDeparture: "12:10",
      outboundArrival: "16:50",
      outboundDestination: "JED",
      returnOrigin: "JED",
      returnDeparture: "04:15",
      returnArrival: "11:20",
      makkahHotel: packageInfo.makkah,
      madinahHotel: packageInfo.madinah,
      roomType,
      counts,
      rates,
      total:
        Number.isFinite(requestedTotal) && requestedTotal > 0
          ? requestedTotal
          : calculatedTotal,
      transfersIncluded: ["true", "1", "yes"].includes(
        (params.get("transfers") || "").toLowerCase(),
      ),
      released: false,
    };
  }

  function clampAdults(value) {
    return Math.min(9, Math.max(1, value));
  }

  const setText = (selector, value) => {
    document.querySelectorAll(selector).forEach((element) => {
      element.textContent = value;
    });
  };
  const totalTravelers =
    state.counts.adults + state.counts.children + state.counts.infants;
  const seats = Number.isFinite(state.seats)
    ? state.seats
    : Math.max(1, state.counts.adults + state.counts.children);
  const travelerSummary =
    state.counts.children === 0 && state.counts.infants === 0
      ? `${state.counts.adults} ${
          state.counts.adults === 1 ? "Adult" : "Adults"
        } · ${seats} Seats`
      : `${totalTravelers} Travelers · ${seats} Seats`;

  setText("[data-booking-number]", state.bookingNumber);
  setText("[data-created-on]", state.createdAt);
  setText(
    "[data-details-route]",
    `${state.route} · ${state.durationLabel}`,
  );
  setText(
    "[data-details-carrier-pnr]",
    `${state.carrier} · ${state.pnr}`,
  );
  setText("[data-details-travelers]", travelerSummary);
  setText("[data-details-total]", formatPkr(state.total));

  setText(
    "[data-outbound-label]",
    `Outbound · ${formatLegDate(state.outboundDate)}`,
  );
  setText("[data-outbound-origin]", state.fromCode);
  setText("[data-outbound-departure]", state.outboundDeparture);
  setText("[data-outbound-flight]", `Flight #${state.flightOut}`);
  setText(
    "[data-outbound-route]",
    `${state.fromCode}-${state.outboundDestination}`,
  );
  setText("[data-outbound-destination]", state.outboundDestination);
  setText("[data-outbound-arrival]", state.outboundArrival);

  setText(
    "[data-return-label]",
    `Return · ${formatLegDate(state.returnDate)}`,
  );
  setText("[data-return-departure]", state.returnDeparture);
  setText("[data-return-flight]", `Flight #${state.flightReturn}`);
  setText(
    "[data-return-route]",
    `${state.returnOrigin}-${state.fromCode}`,
  );
  setText("[data-return-origin]", state.returnOrigin);
  setText("[data-return-destination]", state.fromCode);
  setText("[data-return-arrival]", state.returnArrival);

  setText("[data-room-tag]", state.roomType.toLowerCase());
  setText("[data-makkah-hotel]", state.makkahHotel);
  setText("[data-madinah-hotel]", state.madinahHotel);
  setText("[data-makkah-room]", `${state.roomType} room · Makkah stay`);
  setText("[data-madinah-room]", `${state.roomType} room · Madinah stay`);

  setText("[data-summary-adults]", String(state.counts.adults));
  setText("[data-summary-children]", String(state.counts.children));
  setText("[data-summary-infants]", String(state.counts.infants));
  setText("[data-summary-seats]", String(seats));
  setText("[data-passenger-seats]", String(seats));
  setText("[data-summary-created-date]", state.createdDate);
  setText("[data-summary-adult-price]", formatPkr(state.rates.adult));
  setText("[data-summary-child-price]", formatPkr(state.rates.child));
  setText("[data-summary-infant-price]", formatPkr(state.rates.infant));
  setText("[data-summary-total]", formatPkr(state.total));
  setText(
    "[data-confirmation-label]",
    state.released ? "RELEASED" : "CONFIRMED",
  );
  document.querySelectorAll("[data-confirmation-badge]").forEach((badge) => {
    badge.classList.toggle("is-released", state.released);
  });

  const passengerRows = document.getElementById("umrah-passenger-rows");
  const passengerTypes = [
    ...Array.from({ length: state.counts.adults }, () => ({
      label: "Adult",
      placeholder: "Adult age",
    })),
    ...Array.from({ length: state.counts.children }, () => ({
      label: "Child",
      placeholder: "Child age",
    })),
    ...Array.from({ length: state.counts.infants }, () => ({
      label: "Infant",
      placeholder: "Infant age",
    })),
  ];

  const savePassenger = (button) => {
    const row = button.closest("tr");
    if (!row) return;
    const values = [...row.querySelectorAll("input[type='text']")].map(
      (input) => input.value.trim(),
    );
    const passenger = {
      id: row.dataset.passengerId,
      type: row.dataset.passengerType,
      holdDate: values[0],
      name: values[1],
      surname: values[2],
      age: values[3],
      dob: values[4],
      passport: values[5],
      doe: values[6],
    };
    try {
      const saved = JSON.parse(
        sessionStorage.getItem("sparrowUmrahPassengers") || "[]",
      );
      const next = [
        ...saved.filter((item) => item.id !== passenger.id),
        passenger,
      ];
      sessionStorage.setItem(
        "sparrowUmrahPassengers",
        JSON.stringify(next),
      );
    } catch {
      // Keep the static table usable if session storage is unavailable.
    }
    button.textContent = "Saved ✓";
    button.classList.add("is-saved");
    row.dataset.saved = "true";
  };

  if (passengerRows) {
    passengerRows.replaceChildren();
    passengerTypes.forEach((passenger, index) => {
      const row = document.createElement("tr");
      const id = String(37306 + index);
      row.dataset.passengerId = id;
      row.dataset.passengerType = passenger.label;
      row.innerHTML = `
        <td>${id}</td>
        <td><input type="text" value="${state.holdDate}" aria-label="Hold date for passenger ${index + 1}" /></td>
        <td><input type="text" placeholder="Name" aria-label="Name for passenger ${index + 1}" /></td>
        <td><input type="text" placeholder="Surname" aria-label="Surname for passenger ${index + 1}" /></td>
        <td><input type="text" placeholder="${passenger.placeholder}" aria-label="Age for passenger ${index + 1}" /></td>
        <td><input type="text" value="${state.holdDate}" aria-label="Date of birth for passenger ${index + 1}" /></td>
        <td><input type="text" placeholder="Passport" aria-label="Passport number for passenger ${index + 1}" /></td>
        <td><input type="text" value="${state.holdDate}" aria-label="Passport expiry for passenger ${index + 1}" /></td>
        <td>
          <label class="umrah-file-picker">
            <span>Choose File</span>
            <input type="file" aria-label="Passport attachment for passenger ${index + 1}" />
          </label>
        </td>
        <td><button type="button" class="umrah-passenger-save">Save</button></td>
      `;
      passengerRows.append(row);
    });

    passengerRows.addEventListener("click", (event) => {
      const button = event.target.closest(".umrah-passenger-save");
      if (button) savePassenger(button);
    });
    passengerRows.addEventListener("change", (event) => {
      const input = event.target.closest('.umrah-file-picker input[type="file"]');
      if (!input) return;
      const label = input.closest(".umrah-file-picker")?.querySelector("span");
      if (label) {
        label.textContent = input.files?.[0]?.name || "Choose File";
      }
    });
  }

  document.title = `Umrah Booking Details — Booking #${state.bookingNumber} — Sparrow Flights`;
})();
