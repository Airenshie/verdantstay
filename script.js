/* =========================================================
   VerdantStay — Nature Airbnb Reservation System Logic
   ========================================================= */

// 1. Sample Nature Retreats Catalog (with Real Photography)
const NATURE_STAYS = [
  {
    id: "stay-pine-aframe",
    title: "Whispering Pine A-Frame",
    category: "Forest Cabin",
    location: "Sagada Pine Ridge, Mountain Province",
    rate: 4200,
    maxGuests: 4,
    rating: "4.95",
    image: "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Cozy wooden A-frame cabin surrounded by tall forest pine trees",
    description: "Solar-powered cedar A-frame surrounded by towering Benguet pines with a private stargazing deck."
  },
  {
    id: "stay-bamboo-canopy",
    title: "Canopy Bamboo Treehouse",
    category: "Treehouse",
    location: "Tanay Highlands, Rizal",
    rate: 3800,
    maxGuests: 2,
    rating: "4.92",
    image: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Elevated wooden treehouse nestled among lush green tropical canopy",
    description: "Elevated woven bamboo sanctuary overlooking misty Sierra Madre valleys and morning sea of clouds."
  },
  {
    id: "stay-lake-glass",
    title: "Mirror Lake Glass Cabin",
    category: "Lakeside",
    location: "Lake Lumot, Cavinti, Laguna",
    rate: 5500,
    maxGuests: 6,
    rating: "4.98",
    image: "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Modern timber cabin overlooking a tranquil forest lake at dusk",
    description: "Floor-to-ceiling woodland views right beside calm waters, complete with private kayaks and firepit."
  },
  {
    id: "stay-cloud-dome",
    title: "Moss & Mist Geodesic Dome",
    category: "Mountain Glamping",
    location: "Baguio Eco-Reserve, Benguet",
    rate: 4600,
    maxGuests: 3,
    rating: "4.89",
    image: "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Luxury glamping tent glowing warmly inside a misty mountain forest",
    description: "Insulated eco-glamping dome nestled in a mossy fern forest with heated blankets and organic coffee bar."
  },
  {
    id: "stay-river-stone",
    title: "Fern Creek Stone Cottage",
    category: "Forest Cabin",
    location: "Majayjay Falls Trail, Laguna",
    rate: 3500,
    maxGuests: 4,
    rating: "4.87",
    image: "https://images.unsplash.com/photo-1542718610-a1d656d1884c?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Rustic woodland cabin nestled beside green ferns and mossy rocks",
    description: "Handcrafted river-stone cottage beside a fresh mountain stream with outdoor rain shower."
  },
  {
    id: "stay-mangrove-villa",
    title: "Tidal Mangrove Eco-Pavilion",
    category: "Lakeside",
    location: "El Nido Cove, Palawan",
    rate: 6200,
    maxGuests: 5,
    rating: "4.96",
    image: "https://images.unsplash.com/photo-1439066615861-d1af74d74000?auto=format&fit=crop&w=800&q=80",
    imageAlt: "Wooden water villa above calm emerald lagoon waters",
    description: "Open-air timber pavilion perched above tranquil mangrove lagoons with direct paddleboard access."
  }
];

const STORAGE_KEY = "verdantstay_reservations_v1";
const ADMIN_SESSION_KEY = "verdantstay_admin_logged_in";
const ECO_FEE = 500;

// Simple Demo Admin Credentials
const ADMIN_CREDENTIALS = {
  username: "hanna",
  password: "hct321_"
};

let reservations = [];
let isAdmin = false;

// 2. Date Helpers
function getTodayISO() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().split("T")[0];
}

function addDaysISO(baseISO, days) {
  const date = new Date(baseISO + "T00:00:00");
  date.setDate(date.getDate() + days);
  return date.toISOString().split("T")[0];
}

function calculateNights(checkIn, checkOut) {
  if (!checkIn || !checkOut) return 0;
  const start = new Date(checkIn + "T00:00:00");
  const end = new Date(checkOut + "T00:00:00");
  const diff = Math.round((end - start) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 0;
}

function formatPeso(amount) {
  return "\u20B1" + Number(amount).toLocaleString("en-PH");
}

// 3. LocalStorage Safe Load & Seed Data
function loadReservations() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      seedInitialReservations();
      return;
    }
    const parsed = JSON.parse(raw);
    reservations = Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.warn("Corrupted localStorage data recovered:", err);
    reservations = [];
    saveReservations();
  }
}

function saveReservations() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reservations));
  updateDashboardStats();
}

function seedInitialReservations() {
  const today = getTodayISO();
  reservations = [
    {
      refId: "VS-1042",
      stayId: "stay-pine-aframe",
      stayTitle: "Whispering Pine A-Frame",
      guestName: "Maya Alcantara",
      guestEmail: "maya.alcantara@example.com",
      guestPhone: "09178823410",
      checkIn: addDaysISO(today, 3),
      checkOut: addDaysISO(today, 5),
      guests: 2,
      nights: 2,
      total: 4200 * 2 + ECO_FEE,
      requests: "Extra firewood bundle for stargazing",
      status: "Confirmed"
    },
    {
      refId: "VS-1089",
      stayId: "stay-bamboo-canopy",
      stayTitle: "Canopy Bamboo Treehouse",
      guestName: "Liam Mendoza",
      guestEmail: "liam.mendoza@example.com",
      guestPhone: "09184459012",
      checkIn: addDaysISO(today, 7),
      checkOut: addDaysISO(today, 10),
      guests: 2,
      nights: 3,
      total: 3800 * 3 + ECO_FEE,
      requests: "Early morning brewed coffee setup",
      status: "Pending"
    }
  ];
  saveReservations();
}

// 4. Toast Notification Helper
let toastTimer = null;
function showToast(message, isError = false) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.toggle("error", isError);
  toast.classList.remove("hidden");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.add("hidden");
  }, 3400);
}

// 5. Single-Page Navigation
function switchView(viewName) {
  document.querySelectorAll(".view-section").forEach((sec) => {
    sec.classList.toggle("active", sec.id === `view-${viewName}`);
  });

  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.nav === viewName);
  });

  if (viewName === "records") renderRecordsTable();
  if (viewName === "dashboard") updateDashboardStats();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// 6. Render Nature Stays Cards (Real Images with Graceful Fallback)
function createStayCardHTML(stay) {
  return `
    <article class="stay-card">
      <div class="stay-media">
        <img
          src="${stay.image}"
          alt="${stay.imageAlt}"
          class="stay-img"
          loading="lazy"
          onerror="this.style.display='none'"
        />
        <span class="stay-tag">${stay.category} &bull; Up to ${stay.maxGuests} guests</span>
      </div>
      <div class="stay-body">
        <div class="stay-title-row">
          <h3 class="stay-title">${stay.title}</h3>
          <span class="stay-rating">&#9733; ${stay.rating}</span>
        </div>
        <div class="stay-loc">${stay.location}</div>
        <p class="stay-desc">${stay.description}</p>
        <div class="stay-footer">
          <div class="stay-price">
            <strong>${formatPeso(stay.rate)}</strong> <span>/ night</span>
          </div>
          <button type="button" class="btn btn-primary btn-sm book-stay-btn" data-stay-id="${stay.id}">
            Reserve Stay
          </button>
        </div>
      </div>
    </article>
  `;
}

function renderStays() {
  const featuredGrid = document.getElementById("featured-grid");
  const listingsGrid = document.getElementById("listings-grid");
  const category = document.getElementById("category-filter").value;

  featuredGrid.innerHTML = NATURE_STAYS.slice(0, 3).map(createStayCardHTML).join("");

  const filtered = category === "All"
    ? NATURE_STAYS
    : NATURE_STAYS.filter((s) => s.category === category);

  listingsGrid.innerHTML = filtered.map(createStayCardHTML).join("");

  // Populate select dropdown in reservation form
  const staySelect = document.getElementById("stay-select");
  const currentVal = staySelect.value;
  staySelect.innerHTML = NATURE_STAYS.map(
    (s) => `<option value="${s.id}">${s.title} (${formatPeso(s.rate)}/night &bull; Max ${s.maxGuests} guests)</option>`
  ).join("");
  if (currentVal) staySelect.value = currentVal;
}

// 7. Live Price Preview & Conflict Checker
function hasDateConflict(stayId, checkIn, checkOut, ignoreRefId = "") {
  return reservations.some((r) => {
    if (r.status === "Cancelled") return false;
    if (r.stayId !== stayId) return false;
    if (ignoreRefId && r.refId === ignoreRefId) return false;
    return checkIn < r.checkOut && checkOut > r.checkIn;
  });
}

function updateBookingPreview() {
  const stayId = document.getElementById("stay-select").value;
  const checkIn = document.getElementById("checkin-date").value;
  const checkOut = document.getElementById("checkout-date").value;
  const editRefId = document.getElementById("edit-ref-id").value;
  const conflictAlert = document.getElementById("conflict-alert");

  const stay = NATURE_STAYS.find((s) => s.id === stayId) || NATURE_STAYS[0];
  const prevImg = document.getElementById("prev-image");
  prevImg.src = stay.image;
  prevImg.alt = stay.imageAlt;

  document.getElementById("prev-title").textContent = stay.title;
  document.getElementById("prev-location").textContent = stay.location;
  document.getElementById("prev-capacity").textContent = `Max ${stay.maxGuests} guests`;
  document.getElementById("prev-rate").textContent = formatPeso(stay.rate);
  document.getElementById("guest-count").max = stay.maxGuests;

  const nights = calculateNights(checkIn, checkOut);
  document.getElementById("prev-nights").textContent = `${nights} night${nights === 1 ? "" : "s"}`;
  document.getElementById("prev-fee").textContent = formatPeso(ECO_FEE);

  const total = nights > 0 ? stay.rate * nights + ECO_FEE : 0;
  document.getElementById("prev-total").textContent = formatPeso(total);

  if (nights > 0 && hasDateConflict(stay.id, checkIn, checkOut, editRefId)) {
    conflictAlert.textContent = `Unavailable: ${stay.title} already has an active reservation overlapping ${checkIn} to ${checkOut}.`;
    conflictAlert.classList.remove("hidden");
  } else {
    conflictAlert.classList.add("hidden");
  }
}

// 8. Reservation Form Validation & Submission
function clearFormErrors() {
  document.querySelectorAll(".error-msg").forEach((el) => (el.textContent = ""));
}

function handleReservationSubmit(e) {
  e.preventDefault();
  clearFormErrors();

  const editRefId = document.getElementById("edit-ref-id").value;
  const stayId = document.getElementById("stay-select").value;
  const checkIn = document.getElementById("checkin-date").value;
  const checkOut = document.getElementById("checkout-date").value;
  const guestName = document.getElementById("guest-name").value.trim();
  const guestEmail = document.getElementById("guest-email").value.trim();
  const guestPhone = document.getElementById("guest-phone").value.trim();
  const guests = parseInt(document.getElementById("guest-count").value, 10);
  const requests = document.getElementById("special-requests").value.trim();

  const stay = NATURE_STAYS.find((s) => s.id === stayId);
  const today = getTodayISO();
  let isValid = true;

  if (!stay) {
    document.getElementById("err-stay").textContent = "Please choose a valid nature stay.";
    isValid = false;
  }

  if (!checkIn) {
    document.getElementById("err-checkin").textContent = "Check-in date is required.";
    isValid = false;
  } else if (checkIn < today) {
    document.getElementById("err-checkin").textContent = "Past dates are not allowed.";
    isValid = false;
  }

  if (!checkOut) {
    document.getElementById("err-checkout").textContent = "Check-out date is required.";
    isValid = false;
  } else if (checkIn && checkOut <= checkIn) {
    document.getElementById("err-checkout").textContent = "Check-out must be at least 1 night after check-in.";
    isValid = false;
  }

  if (guestName.length < 2) {
    document.getElementById("err-name").textContent = "Enter the guest's full name.";
    isValid = false;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail)) {
    document.getElementById("err-email").textContent = "Enter a valid email address.";
    isValid = false;
  }

  if (!/^[0-9+\-\s]{7,15}$/.test(guestPhone)) {
    document.getElementById("err-phone").textContent = "Enter a valid contact number (7-15 digits).";
    isValid = false;
  }

  if (isNaN(guests) || guests < 1 || (stay && guests > stay.maxGuests)) {
    document.getElementById("err-guests").textContent = `Guests must be between 1 and ${stay ? stay.maxGuests : 10}.`;
    isValid = false;
  }

  if (!isValid) {
    showToast("Please fix the highlighted errors in the form.", true);
    return;
  }

  // Business Rule: Prevent double-booking on the same stay
  if (hasDateConflict(stay.id, checkIn, checkOut, editRefId)) {
    updateBookingPreview();
    showToast("Date conflict detected! Choose different dates or another cabin.", true);
    return;
  }

  const nights = calculateNights(checkIn, checkOut);
  const total = stay.rate * nights + ECO_FEE;

  if (editRefId) {
    const index = reservations.findIndex((r) => r.refId === editRefId);
    if (index !== -1) {
      reservations[index] = {
        ...reservations[index],
        stayId: stay.id,
        stayTitle: stay.title,
        guestName,
        guestEmail,
        guestPhone,
        checkIn,
        checkOut,
        guests,
        nights,
        total,
        requests
      };
      saveReservations();
      resetReservationForm();
      showToast(`Reservation ${editRefId} updated successfully!`);
      switchView("records");
      return;
    }
  }

  const newRefId = "VS-" + Math.floor(1000 + Math.random() * 9000);
  const newBooking = {
    refId: newRefId,
    stayId: stay.id,
    stayTitle: stay.title,
    guestName,
    guestEmail,
    guestPhone,
    checkIn,
    checkOut,
    guests,
    nights,
    total,
    requests,
    status: "Confirmed"
  };

  reservations.unshift(newBooking);
  saveReservations();
  resetReservationForm();
  renderConfirmation(newBooking);
  switchView("confirmation");
  showToast(`Reservation ${newRefId} confirmed!`);
}

function resetReservationForm() {
  document.getElementById("reservation-form").reset();
  document.getElementById("edit-ref-id").value = "";
  document.getElementById("form-heading").textContent = "Create a Nature Stay Reservation";
  document.getElementById("submit-booking-btn").textContent = "Confirm Reservation";
  document.getElementById("cancel-edit-btn").classList.add("hidden");
  clearFormErrors();

  const today = getTodayISO();
  document.getElementById("checkin-date").min = today;
  document.getElementById("checkin-date").value = addDaysISO(today, 1);
  document.getElementById("checkout-date").min = addDaysISO(today, 2);
  document.getElementById("checkout-date").value = addDaysISO(today, 3);
  updateBookingPreview();
}

function renderConfirmation(booking) {
  document.getElementById("confirmation-details").innerHTML = `
    <div class="receipt-row"><span>Reference Number:</span><strong>${booking.refId}</strong></div>
    <div class="receipt-row"><span>Nature Stay:</span><strong>${booking.stayTitle}</strong></div>
    <div class="receipt-row"><span>Guest Name:</span><span>${booking.guestName} (${booking.guests} guest${booking.guests > 1 ? "s" : ""})</span></div>
    <div class="receipt-row"><span>Dates:</span><span>${booking.checkIn} to ${booking.checkOut} (${booking.nights} night${booking.nights > 1 ? "s" : ""})</span></div>
    <div class="receipt-row"><span>Status:</span><strong>${booking.status}</strong></div>
    <hr />
    <div class="receipt-row"><span>Total Amount (Simulated):</span><strong>${formatPeso(booking.total)}</strong></div>
  `;
}

// 9. Records Management (Search, Filter, Edit, Cancel, Admin Delete/Status)
function renderRecordsTable() {
  const tbody = document.getElementById("records-tbody");
  const emptyState = document.getElementById("empty-records");
  const query = document.getElementById("search-records").value.trim().toLowerCase();
  const statusFilter = document.getElementById("status-filter").value;

  const filtered = reservations.filter((r) => {
    const matchesQuery =
      r.refId.toLowerCase().includes(query) ||
      r.guestName.toLowerCase().includes(query) ||
      r.stayTitle.toLowerCase().includes(query);
    const matchesStatus = statusFilter === "All" || r.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = "";
    emptyState.classList.remove("hidden");
    return;
  }

  emptyState.classList.add("hidden");
  tbody.innerHTML = filtered
    .map((r) => {
      const adminStatusSelect = isAdmin
        ? `<select class="status-select-sm admin-status-change" data-ref="${r.refId}" aria-label="Change status for ${r.refId}">
            <option value="Pending" ${r.status === "Pending" ? "selected" : ""}>Pending</option>
            <option value="Confirmed" ${r.status === "Confirmed" ? "selected" : ""}>Confirmed</option>
            <option value="Checked-In" ${r.status === "Checked-In" ? "selected" : ""}>Checked-In</option>
            <option value="Cancelled" ${r.status === "Cancelled" ? "selected" : ""}>Cancelled</option>
          </select>`
        : "";

      const deleteBtn = isAdmin
        ? `<button type="button" class="btn btn-danger btn-sm delete-rec-btn" data-ref="${r.refId}">Delete</button>`
        : "";

      const cancelBtn =
        !isAdmin && r.status !== "Cancelled"
          ? `<button type="button" class="btn btn-outline btn-sm cancel-rec-btn" data-ref="${r.refId}">Cancel</button>`
          : "";

      const editBtn =
        r.status !== "Cancelled"
          ? `<button type="button" class="btn btn-secondary btn-sm edit-rec-btn" data-ref="${r.refId}">Edit</button>`
          : "";

      return `
        <tr>
          <td><strong>${r.refId}</strong></td>
          <td>${r.stayTitle}</td>
          <td>
            <div><strong>${r.guestName}</strong></div>
            <small class="subtitle">${r.guestEmail}</small>
          </td>
          <td>${r.checkIn} &rarr; ${r.checkOut}<br><small class="subtitle">${r.nights} night(s)</small></td>
          <td>${r.guests}</td>
          <td><strong>${formatPeso(r.total)}</strong></td>
          <td><span class="status-pill status-${r.status}">${r.status}</span></td>
          <td>
            <div class="action-cell">
              ${editBtn}
              ${cancelBtn}
              ${adminStatusSelect}
              ${deleteBtn}
            </div>
          </td>
        </tr>
      `;
    })
    .join("");
}

function startEditReservation(refId) {
  const record = reservations.find((r) => r.refId === refId);
  if (!record) return;

  document.getElementById("edit-ref-id").value = record.refId;
  document.getElementById("stay-select").value = record.stayId;
  document.getElementById("checkin-date").value = record.checkIn;
  document.getElementById("checkout-date").value = record.checkOut;
  document.getElementById("guest-name").value = record.guestName;
  document.getElementById("guest-email").value = record.guestEmail;
  document.getElementById("guest-phone").value = record.guestPhone;
  document.getElementById("guest-count").value = record.guests;
  document.getElementById("special-requests").value = record.requests || "";

  document.getElementById("form-heading").textContent = `Update Reservation (${record.refId})`;
  document.getElementById("submit-booking-btn").textContent = "Save Changes";
  document.getElementById("cancel-edit-btn").classList.remove("hidden");

  updateBookingPreview();
  switchView("reserve");
}

function updateDashboardStats() {
  document.getElementById("stat-stays").textContent = NATURE_STAYS.length;
  document.getElementById("stat-total").textContent = reservations.length;
  document.getElementById("stat-confirmed").textContent = reservations.filter(
    (r) => r.status === "Confirmed" || r.status === "Checked-In"
  ).length;
  document.getElementById("stat-role").textContent = isAdmin ? "Administrator" : "Guest User";
}

// 10. Simple Admin Login & Session State
function syncAdminUI() {
  document.getElementById("admin-badge").classList.toggle("hidden", !isAdmin);
  document.getElementById("open-admin-btn").classList.toggle("hidden", isAdmin);
  document.getElementById("logout-admin-btn").classList.toggle("hidden", !isAdmin);
  document.getElementById("admin-toolbar").classList.toggle("hidden", !isAdmin);
  updateDashboardStats();
  renderRecordsTable();
}

function initAdminAuth() {
  isAdmin = sessionStorage.getItem(ADMIN_SESSION_KEY) === "true";
  syncAdminUI();

  const modal = document.getElementById("admin-modal");
  const openBtn = document.getElementById("open-admin-btn");
  const closeBtn = document.getElementById("close-admin-modal");
  const logoutBtn = document.getElementById("logout-admin-btn");
  const loginForm = document.getElementById("admin-login-form");

  openBtn.addEventListener("click", () => {
    document.getElementById("admin-login-error").textContent = "";
    loginForm.reset();
    modal.classList.remove("hidden");
    document.getElementById("admin-user").focus();
  });

  closeBtn.addEventListener("click", () => modal.classList.add("hidden"));
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.add("hidden");
  });

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const user = document.getElementById("admin-user").value.trim();
    const pass = document.getElementById("admin-pass").value;

    if (user === ADMIN_CREDENTIALS.username && pass === ADMIN_CREDENTIALS.password) {
      isAdmin = true;
      sessionStorage.setItem(ADMIN_SESSION_KEY, "true");
      modal.classList.add("hidden");
      syncAdminUI();
      showToast("Logged in as Admin. Management controls unlocked.");
    } else {
      document.getElementById("admin-login-error").textContent = "Invalid admin username or password.";
    }
  });

  logoutBtn.addEventListener("click", () => {
    isAdmin = false;
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    syncAdminUI();
    showToast("Logged out of Admin Mode.");
  });
}

// 11. Initialize Event Listeners on DOM Ready
document.addEventListener("DOMContentLoaded", () => {
  loadReservations();
  renderStays();
  resetReservationForm();
  initAdminAuth();

  // Navigation buttons
  document.addEventListener("click", (e) => {
    const navTrigger = e.target.closest("[data-nav]");
    if (navTrigger) {
      e.preventDefault();
      switchView(navTrigger.dataset.nav);
      return;
    }

    // "Reserve Stay" button on stay cards
    const bookBtn = e.target.closest(".book-stay-btn");
    if (bookBtn) {
      resetReservationForm();
      document.getElementById("stay-select").value = bookBtn.dataset.stayId;
      updateBookingPreview();
      switchView("reserve");
      return;
    }

    // Edit record
    const editBtn = e.target.closest(".edit-rec-btn");
    if (editBtn) {
      startEditReservation(editBtn.dataset.ref);
      return;
    }

    // Guest Cancel record
    const cancelBtn = e.target.closest(".cancel-rec-btn");
    if (cancelBtn) {
      const ref = cancelBtn.dataset.ref;
      if (confirm(`Are you sure you want to cancel reservation ${ref}?`)) {
        const rec = reservations.find((r) => r.refId === ref);
        if (rec) {
          rec.status = "Cancelled";
          saveReservations();
          renderRecordsTable();
          showToast(`Reservation ${ref} has been cancelled.`);
        }
      }
      return;
    }

    // Admin Permanent Delete
    const deleteBtn = e.target.closest(".delete-rec-btn");
    if (deleteBtn && isAdmin) {
      const ref = deleteBtn.dataset.ref;
      if (confirm(`Permanently delete reservation ${ref}? This cannot be undone.`)) {
        reservations = reservations.filter((r) => r.refId !== ref);
        saveReservations();
        renderRecordsTable();
        showToast(`Reservation ${ref} deleted.`);
      }
    }
  });

  // Admin status dropdown change
  document.getElementById("records-tbody").addEventListener("change", (e) => {
    if (e.target.classList.contains("admin-status-change") && isAdmin) {
      const ref = e.target.dataset.ref;
      const rec = reservations.find((r) => r.refId === ref);
      if (rec) {
        rec.status = e.target.value;
        saveReservations();
        renderRecordsTable();
        showToast(`Status for ${ref} updated to ${rec.status}.`);
      }
    }
  });

  // Category filter & search/status filters
  document.getElementById("category-filter").addEventListener("change", renderStays);
  document.getElementById("search-records").addEventListener("input", renderRecordsTable);
  document.getElementById("status-filter").addEventListener("change", renderRecordsTable);

  // Live form updates
  ["stay-select", "checkin-date", "checkout-date"].forEach((id) => {
    document.getElementById(id).addEventListener("change", () => {
      if (id === "checkin-date") {
        const ci = document.getElementById("checkin-date").value;
        if (ci) document.getElementById("checkout-date").min = addDaysISO(ci, 1);
      }
      updateBookingPreview();
    });
  });

  document.getElementById("reservation-form").addEventListener("submit", handleReservationSubmit);
  document.getElementById("cancel-edit-btn").addEventListener("click", () => {
    resetReservationForm();
    switchView("records");
  });

  document.getElementById("reset-demo-btn").addEventListener("click", () => {
    if (confirm("Reset all reservations back to the default sample bookings?")) {
      seedInitialReservations();
      renderRecordsTable();
      showToast("Sample reservations restored.");
    }
  });
});