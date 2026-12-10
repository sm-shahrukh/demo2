(() => {
  const STORAGE_KEY = "sparrowHotelBooking";

  const DEFAULT_BOOKING = {
    hotel: "Mövenpick Hotel Karachi",
    address: "Box 3918 Club Road, Karachi, Pakistan",
    stars: 5,
    rating: "9.1",
    reviews: "426",
    checkin: "2026-12-10",
    checkout: "2026-12-11",
    nights: 1,
    rooms: 1,
    adults: 1,
    children: 0,
    nationality: "Pakistan",
    roomName: "Deluxe King",
    board: "Half Board",
    price: 60666,
    cancellation: "Free cancellation",
    title: "Mr",
    firstName: "Ali",
    lastName: "Ahmed",
    email: "ali.ahmed@sparrow.pk",
    countryCode: "+92 (PK)",
    areaCode: "300",
    phone: "4128910",
    reference: "Corporate Karachi Stay — Ali Ahmed",
    paymentMethod: "Card",
    branch: "Karachi — Shahrah-e-Faisal Branch",
    bookingId: "A47979",
    supplierId: "CDEF34",
    bookingTime: "Thursday, Dec 10, 2026 5:27:10 PM",
  };

  function bindSharedNavbar() {
    const navbar = document.querySelector(".shared-navbar-frame");
    if (!navbar) return;

    const attach = () => {
      const doc = navbar.contentDocument;
      const header = doc?.querySelector(".travel-header");
      const drawer = doc?.getElementById("mobile-auth-drawer");
      if (!doc || !header || header.dataset.hotelFlowBound) return;
      header.dataset.hotelFlowBound = "true";

      doc.querySelectorAll(".travel-nav .nav-service").forEach((link) => {
        link.classList.toggle("is-current", link.dataset.service === "hotels");
        link.addEventListener(
          "click",
          (event) => {
            event.preventDefault();
            event.stopImmediatePropagation();
            const service = link.dataset.service;
            if (service === "hotels") {
              window.location.href = "hotel-listing.html";
            } else if (service === "flights") {
              window.location.href = "search-flight.html";
            } else if (service === "insurance") {
              window.location.href = "insurance-listing.html";
            } else {
              window.location.href = "index.html";
            }
          },
          true
        );
      });

      const syncHeader = () => {
        const open =
          drawer &&
          window.matchMedia("(max-width: 767px)").matches &&
          drawer.matches(":popover-open");
        navbar.style.position = open ? "fixed" : "";
        navbar.style.inset = open ? "0" : "";
        navbar.style.height = open
          ? "100dvh"
          : `${Math.ceil(header.getBoundingClientRect().bottom)}px`;
        navbar.style.zIndex = open ? "10000" : "";
        document.body.classList.toggle("site-menu-open", Boolean(open));
        doc
          .querySelector(".mobile-auth-menu-trigger")
          ?.setAttribute("aria-expanded", String(Boolean(open)));
      };

      drawer?.addEventListener("toggle", syncHeader);
      window.addEventListener("resize", syncHeader);
      if ("ResizeObserver" in window) new ResizeObserver(syncHeader).observe(header);
      syncHeader();
    };

    navbar.addEventListener("load", attach);
    if (navbar.contentDocument?.readyState === "complete") attach();
  }

  function getBookingState() {
    let stored = {};
    try {
      stored = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "{}") || {};
    } catch {
      stored = {};
    }
    const params = new URLSearchParams(window.location.search);
    const merged = { ...DEFAULT_BOOKING, ...stored };

    const paramKeys = [
      "hotel",
      "checkin",
      "checkout",
      "rooms",
      "adults",
      "children",
      "nationality",
      "roomName",
      "board",
      "price",
      "cancellation",
    ];
    for (const key of paramKeys) {
      const val = params.get(key);
      if (val !== null && val !== "") {
        if (["rooms", "adults", "children", "price"].includes(key)) {
          const parsed = Number.parseInt(val.replace(/,/g, ""), 10);
          if (!Number.isNaN(parsed)) merged[key] = parsed;
        } else {
          merged[key] = val;
        }
      }
    }

    if (merged.checkin && merged.checkout) {
      const start = new Date(`${merged.checkin}T12:00:00`);
      const end = new Date(`${merged.checkout}T12:00:00`);
      const diff = Math.round((end - start) / 86400000);
      if (!Number.isNaN(diff) && diff >= 1) merged.nights = diff;
    }

    return merged;
  }

  function saveBookingState(patch) {
    const next = { ...getBookingState(), ...patch };
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors in restricted environments
    }
    return next;
  }

  function formatShortDate(iso) {
    const d = new Date(`${iso}T12:00:00`);
    if (Number.isNaN(d.getTime())) return iso;
    return new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "short",
    }).format(d);
  }

  function formatSlashDate(iso) {
    const d = new Date(`${iso}T12:00:00`);
    if (Number.isNaN(d.getTime())) return iso;
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    return `${dd}/${mm}/${d.getFullYear()}`;
  }

  function formatPKR(amount, decimals = false) {
    const num = Number(amount) || 0;
    return `PKR ${num.toLocaleString("en-US", {
      minimumFractionDigits: decimals ? 2 : 0,
      maximumFractionDigits: decimals ? 2 : 0,
    })}`;
  }

  function populateStaySummary(state) {
    const setAll = (attr, value) => {
      document.querySelectorAll(`[data-stay="${attr}"]`).forEach((el) => {
        el.textContent = value;
      });
    };

    const nightLabel = `${state.nights} ${state.nights === 1 ? "night" : "nights"}`;
    const nightTitle = `${state.nights} ${state.nights === 1 ? "Night" : "Nights"}`;
    const roomLabel = `${state.rooms} ${state.rooms === 1 ? "room" : "rooms"}`;
    const adultLabel = `${state.adults} ${state.adults === 1 ? "adult" : "adults"}`;

    setAll("hotel", state.hotel);
    setAll("address", state.address);
    setAll("roomName", state.roomName);
    setAll("board", state.board);
    setAll("checkinShort", formatShortDate(state.checkin));
    setAll("checkoutShort", formatShortDate(state.checkout));
    setAll("checkinSlash", formatSlashDate(state.checkin));
    setAll("checkoutSlash", formatSlashDate(state.checkout));
    setAll("nightsSummary", `${nightLabel} · ${roomLabel}`);
    setAll("nightTitle", nightTitle);
    setAll("boardAdult", `${state.board} · ${adultLabel}`);
    setAll("price", formatPKR(state.price, false));
    setAll("priceDecimals", formatPKR(state.price, true));
    setAll("priceNumberDecimals", (Number(state.price) || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
    setAll("cancellationFooter", `${state.cancellation === "Non-Refundable" ? "• Non-refundable" : "✓ Free cancellation"} · Taxes included`);
    setAll("leadGuest", `${state.title.toUpperCase()} ${state.firstName} ${state.lastName}`.trim());
    setAll("email", state.email);
    const dialPrefix = (state.countryCode || "+92").split(" ")[0];
    setAll("phone", `${dialPrefix} ${state.areaCode} ${state.phone}`.trim());
    setAll("reference", state.reference || "—");
    setAll("adults", String(state.adults));
    setAll("children", String(state.children || 0));
  }

  window.HotelFlow = {
    DEFAULT_BOOKING,
    getBookingState,
    saveBookingState,
    formatShortDate,
    formatSlashDate,
    formatPKR,
    populateStaySummary,
  };

  document.addEventListener("DOMContentLoaded", bindSharedNavbar);
})();
