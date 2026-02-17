/* =========================================================
   Raheem Travelling Agency — Prototype JS (Stage 4)
   Features:
   - Mobile nav toggle
   - Packages: render + filter chips + search + package modal
   - Build-a-Trip: 3-step wizard + validation + progress bar
   - Formspree submission + confirmation screen
   - WhatsApp deep links with prefilled message
   - Reviews carousel (simple)
   - Gallery: real online images + lightbox modal
   - Accessibility: focus trapping in modals, ESC close
   ========================================================= */

/* -----------------------------
   CONFIG (your details)
----------------------------- */
const CONFIG = {
  formspreeEndpoint: "https://formspree.io/f/xkovbyqy",
  whatsappNumber: "2347012331547",
  currencySymbol: "₦"
};

/* -----------------------------
   Helpers
----------------------------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function safeText(text) {
  // Very basic safe guard for UI insertion
  return String(text ?? "").trim();
}

function toWhatsAppLink(message) {
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${CONFIG.whatsappNumber}?text=${encoded}`;
}

function formatAddons(addonsArr) {
  if (!addonsArr || addonsArr.length === 0) return "None selected";
  return addonsArr.join(", ");
}

function getISODateTime() {
  return new Date().toISOString();
}

function scrollToEl(el) {
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* -----------------------------
   Simple image strategy (reliable online URLs)
   We use Unsplash "source" endpoints:
   - No API key needed
   - Always loads a relevant real image
----------------------------- */
function unsplash(query, w = 1200, h = 800) {
  // NOTE: Unsplash Source returns an image based on search query.
  // This is perfect for prototypes and avoids hunting exact hotlinks.
  const q = encodeURIComponent(query);
  return `https://source.unsplash.com/${w}x${h}/?${q}`;
}

/* -----------------------------
   Data (packages + reviews + gallery)
----------------------------- */
const PACKAGES = [
  {
    id: "dubai",
    title: "Dubai",
    styles: ["luxury", "adventure"],
    highlights: ["Luxury stays", "Desert safari", "City experiences", "Shopping"],
    durationHint: "3–7 days (custom)",
    image: unsplash("Dubai skyline luxury travel"),
    description:
      "Dubai is perfect for luxury, fun activities, and premium shopping. We handle flights, hotels, tours, airport pickup, and itinerary."
  },
  {
    id: "uk",
    title: "UK",
    styles: ["luxury", "budget"],
    highlights: ["City breaks", "Relocation support", "Visa guidance", "Hotel + flights"],
    durationHint: "5–14 days (custom)",
    image: unsplash("London United Kingdom travel"),
    description:
      "From London experiences to relocation planning, we tailor everything to your travel purpose and budget."
  },
  {
    id: "morocco",
    title: "Morocco",
    styles: ["adventure", "budget", "luxury"],
    highlights: ["Desert tours", "Cultural trips", "Food experiences", "Riads & resorts"],
    durationHint: "4–10 days (custom)",
    image: unsplash("Morocco desert travel"),
    description:
      "A rich mix of culture, markets, desert adventure, and beautiful stays. We arrange tours, hotels, and airport transfers."
  },
  {
    id: "sa-cpt",
    title: "South Africa (Cape Town)",
    styles: ["adventure", "luxury", "budget"],
    highlights: ["Cape coast", "Wine & food", "Nature trips", "City tours"],
    durationHint: "5–12 days (custom)",
    image: unsplash("Cape Town South Africa coast travel"),
    description:
      "Cape Town combines city vibes with nature. We handle activities, hotel, flights, airport pickup, and custom itinerary."
  },
  {
    id: "usa",
    title: "USA",
    styles: ["luxury", "budget"],
    highlights: ["City experiences", "Shopping", "Relocation support", "Visa guidance"],
    durationHint: "7–21 days (custom)",
    image: unsplash("New York USA travel city"),
    description:
      "From city travel to relocation planning, we build a clean, stress-free plan with add-ons that match your goals."
  },
  {
    id: "canada",
    title: "Canada",
    styles: ["budget", "adventure", "luxury"],
    highlights: ["Nature", "City trips", "Relocation support", "Visa guidance"],
    durationHint: "7–21 days (custom)",
    image: unsplash("Canada nature travel"),
    description:
      "Canada offers both city and nature. We tailor based on your interests, travel style, and timeline."
  }
];

const REVIEWS = [
  { name: "Aisha", city: "Lagos", text: "Smooth process from start to finish. No stress at all." },
  { name: "Daniel", city: "Abuja", text: "Their planning was sharp. Everything matched my budget and style." },
  { name: "Zainab", city: "Ibadan", text: "Fast response and clear options. Loved the itinerary structure." },
  { name: "Tunde", city: "Lekki", text: "They handled add-ons well — airport pickup and tours were seamless." }
];

const GALLERY_ITEMS = [
  { title: "Dubai skyline", img: unsplash("Dubai skyline night luxury", 1400, 900) },
  { title: "London city", img: unsplash("London city evening", 1400, 900) },
  { title: "Morocco desert", img: unsplash("Morocco desert dunes", 1400, 900) },
  { title: "Cape Town coast", img: unsplash("Cape Town coastline", 1400, 900) },
  { title: "New York", img: unsplash("New York city travel", 1400, 900) },
  { title: "Canada nature", img: unsplash("Canada mountains lake travel", 1400, 900) }
];

/* -----------------------------
   DOM references
----------------------------- */
const yearEl = $("#year");
const navToggleBtn = $("#navToggleBtn");
const primaryNav = $("#primary-nav");

const headerWhatsAppBtn = $("#headerWhatsAppBtn");
const heroWhatsAppBtn = $("#heroWhatsAppBtn");
const contactWhatsAppLink = $("#contactWhatsAppLink");

const packagesGrid = $("#packagesGrid");
const packageSearch = $("#packageSearch");
const filterChips = $$(".chip");

const packageModal = $("#packageModal");
const packageModalTitle = $("#packageModalTitle");
const packageModalBody = $("#packageModalBody");
const modalQuoteBtn = $("#modalQuoteBtn");

const galleryGrid = $("#galleryGrid");
const galleryModal = $("#galleryModal");
const galleryModalTitle = $("#galleryModalTitle");
const galleryLightbox = $("#galleryLightbox");
const galleryCaption = $("#galleryCaption");

const quoteForm = $("#quoteForm");
const wizardSteps = $$(".wizard-step", quoteForm);
const progressBar = $("#wizardProgressBar");
const submittedAt = $("#submittedAt");
const formStatus = $("#formStatus");
const confirmationSection = $("#confirmation");
const confirmationSummary = $("#confirmationSummary");
const confirmationWhatsAppBtn = $("#confirmationWhatsAppBtn");
const backToPackagesBtn = $("#backToPackagesBtn");

/* Reviews */
const reviewsCarousel = $("#reviewsCarousel");
const prevReviewBtn = $("#prevReviewBtn");
const nextReviewBtn = $("#nextReviewBtn");

/* -----------------------------
   State
----------------------------- */
const state = {
  filter: "all",
  query: "",
  activePackage: null,
  currentStep: 1,
  reviewIndex: 0,
  lastFocusedEl: null
};

/* =========================================================
   Init
========================================================= */
function init() {
  // Footer year
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // WhatsApp links
  wireWhatsAppLinks();

  // Mobile nav
  wireNav();

  // Packages
  renderPackages();
  wirePackageControls();

  // Wizard
  wireWizard();

  // Reviews
  renderReview();
  wireReviews();

  // Gallery real images
  renderGalleryImages();
  wireGallery();

  // Modals
  wireModalCloseHandlers();

  // Confirmation navigation
  wireConfirmationButtons();
}

document.addEventListener("DOMContentLoaded", init);

/* =========================================================
   WhatsApp links
========================================================= */
function wireWhatsAppLinks() {
  const defaultMsg =
    "Hi Mr Raheem 👋 I want to plan a trip. Please help me with a quote. (0 stress planning)";

  const waHref = toWhatsAppLink(defaultMsg);

  if (headerWhatsAppBtn) headerWhatsAppBtn.href = waHref;
  if (heroWhatsAppBtn) heroWhatsAppBtn.href = waHref;
  if (contactWhatsAppLink) contactWhatsAppLink.href = waHref;
}

/* =========================================================
   Mobile nav toggle
========================================================= */
function wireNav() {
  if (!navToggleBtn || !primaryNav) return;

  navToggleBtn.addEventListener("click", () => {
    const isOpen = navToggleBtn.getAttribute("aria-expanded") === "true";
    navToggleBtn.setAttribute("aria-expanded", String(!isOpen));
    primaryNav.hidden = isOpen;

    // Update label for screen readers
    navToggleBtn.setAttribute("aria-label", isOpen ? "Open menu" : "Close menu");
  });

  // Close nav when a link is clicked (mobile)
  $$(".nav-link", primaryNav).forEach((link) => {
    link.addEventListener("click", () => {
      // Only auto-close on small screens (where toggle button exists)
      if (window.matchMedia("(min-width: 900px)").matches) return;
      navToggleBtn.setAttribute("aria-expanded", "false");
      navToggleBtn.setAttribute("aria-label", "Open menu");
      primaryNav.hidden = true;
    });
  });

  // Desktop: ensure nav isn't hidden if resizing up
  window.addEventListener("resize", () => {
    if (window.matchMedia("(min-width: 900px)").matches) {
      primaryNav.hidden = false;
      navToggleBtn.setAttribute("aria-expanded", "false");
      navToggleBtn.setAttribute("aria-label", "Open menu");
    } else {
      // On mobile, keep hidden by default until user opens
      if (navToggleBtn.getAttribute("aria-expanded") !== "true") {
        primaryNav.hidden = true;
      }
    }
  });
}

/* =========================================================
   Packages render + filter/search
========================================================= */
function renderPackages() {
  if (!packagesGrid) return;

  // Remove skeletons
  packagesGrid.innerHTML = "";

  const filtered = PACKAGES.filter((p) => {
    const matchesFilter =
      state.filter === "all" ? true : p.styles.includes(state.filter);

    const q = state.query.toLowerCase();
    const matchesQuery =
      q.length === 0 ? true : p.title.toLowerCase().includes(q);

    return matchesFilter && matchesQuery;
  });

  if (filtered.length === 0) {
    packagesGrid.innerHTML = `
      <div class="card">
        <div class="card-body">
          <h3 class="card-title">No results</h3>
          <p class="card-meta">Try another search or switch filter.</p>
        </div>
      </div>
    `;
    return;
  }

  for (const pkg of filtered) {
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <div class="card-media" style="background-image: url('${pkg.image}'); background-size: cover; background-position: center;"></div>
      <div class="card-body">
        <h3 class="card-title">${safeText(pkg.title)}</h3>
        <p class="card-meta">${safeText(pkg.durationHint)} • ${pkg.styles.map(capFirst).join(" / ")}</p>
        <div class="card-actions">
          <button class="btn btn-ghost btn-sm" type="button" data-open-package="${pkg.id}">
            View details
          </button>
          <a class="btn btn-solid btn-sm" href="#build-trip" data-quote-package="${pkg.id}">
            Request quote
          </a>
        </div>
      </div>
    `;

    packagesGrid.appendChild(card);
  }

  // Wire the new buttons
  $$("[data-open-package]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-open-package");
      openPackageModalById(id);
    });
  });

  $$("[data-quote-package]").forEach((link) => {
    link.addEventListener("click", () => {
      const id = link.getAttribute("data-quote-package");
      state.activePackage = PACKAGES.find((p) => p.id === id) || null;

      // Preselect destination in form for convenience
      if (state.activePackage) prefillDestination(state.activePackage.title);
    });
  });
}

function wirePackageControls() {
  // Chips
  filterChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const filter = chip.getAttribute("data-filter");
      state.filter = filter;

      // Update aria-pressed
      filterChips.forEach((c) => c.setAttribute("aria-pressed", "false"));
      chip.setAttribute("aria-pressed", "true");

      renderPackages();
    });
  });

  // Search
  if (packageSearch) {
    packageSearch.addEventListener("input", (e) => {
      state.query = e.target.value || "";
      renderPackages();
    });
  }

  // Modal quote button should prefill destination if active package exists
  if (modalQuoteBtn) {
    modalQuoteBtn.addEventListener("click", () => {
      if (state.activePackage) {
        prefillDestination(state.activePackage.title);
        // Also jump to step 1 (helps user see prefill)
        goToStep(1);
      }
    });
  }
}

function openPackageModalById(id) {
  const pkg = PACKAGES.find((p) => p.id === id);
  if (!pkg) return;

  state.activePackage = pkg;

  packageModalTitle.textContent = pkg.title;

  const highlights = pkg.highlights
    .map((h) => `<li>${safeText(h)}</li>`)
    .join("");

  packageModalBody.innerHTML = `
    <p style="margin-top:0; color: rgba(255,255,255,0.86);">
      ${safeText(pkg.description)}
    </p>
    <div style="margin: 12px 0 0; padding: 12px; border-radius: 16px; border: 1px solid rgba(255,255,255,0.12); background: rgba(255,255,255,0.04);">
      <p style="margin:0 0 8px; color: rgba(255,255,255,0.85);"><strong>Highlights</strong></p>
      <ul style="margin:0; padding-left: 18px; color: rgba(255,255,255,0.82);">${highlights}</ul>
    </div>
    <p style="margin: 12px 0 0; color: rgba(255,255,255,0.72);">
      We’ll tailor to your budget in ${CONFIG.currencySymbol}. No fixed pricing shown.
    </p>
  `;

  // Preselect destination when user goes to quote
  prefillDestination(pkg.title);

  openModal(packageModal);
}

function prefillDestination(destinationTitle) {
  const destinationSelect = $("#destination");
  if (!destinationSelect) return;

  // Match known options
  const mapping = {
    "Dubai": "Dubai",
    "UK": "UK",
    "Morocco": "Morocco",
    "South Africa (Cape Town)": "South Africa - Cape Town",
    "USA": "USA",
    "Canada": "Canada"
  };

  const value = mapping[destinationTitle] || "";
  if (value) destinationSelect.value = value;
}

/* =========================================================
   Wizard: steps + validation + progress
========================================================= */
function wireWizard() {
  if (!quoteForm) return;

  // Progress initial
  updateProgress();

  // Next/back buttons are inside the form; use event delegation
  quoteForm.addEventListener("click", (e) => {
    const nextBtn = e.target.closest("[data-next]");
    const backBtn = e.target.closest("[data-back]");

    if (nextBtn) {
      e.preventDefault();
      if (validateCurrentStep()) {
        goToStep(state.currentStep + 1);
      }
    }

    if (backBtn) {
      e.preventDefault();
      goToStep(state.currentStep - 1);
    }
  });

  // Form submit -> Formspree
  quoteForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Validate final step fields
    if (!validateCurrentStep()) return;

    // Add timestamp
    submittedAt.value = getISODateTime();

    // Build payload (handles addons as array)
    const payload = buildFormPayload();

    // Submit to Formspree with error handling
    await submitToFormspree(payload);
  });
}

function goToStep(step) {
  const totalSteps = wizardSteps.length;
  const next = Math.max(1, Math.min(totalSteps, step));
  state.currentStep = next;

  wizardSteps.forEach((fs) => {
    const fsStep = Number(fs.getAttribute("data-step"));
    fs.hidden = fsStep !== next;
  });

  updateProgress();

  // Focus the legend of the new step (better UX for keyboard users)
  const activeFieldset = wizardSteps.find(
    (fs) => Number(fs.getAttribute("data-step")) === next
  );
  if (activeFieldset) {
    const legend = $(".wizard-legend", activeFieldset);
    if (legend) legend.focus?.(); // legends aren't usually focusable; harmless if not
    // Focus first input in step:
    const firstInput = activeFieldset.querySelector("input, select, textarea, button");
    if (firstInput) firstInput.focus({ preventScroll: true });
  }
}

function updateProgress() {
  if (!progressBar) return;
  const totalSteps = wizardSteps.length;
  const percent = ((state.currentStep - 1) / (totalSteps - 1)) * 100;
  progressBar.style.width = `${percent}%`;
}

function validateCurrentStep() {
  const active = wizardSteps.find(
    (fs) => Number(fs.getAttribute("data-step")) === state.currentStep
  );
  if (!active) return true;

  // Validate required inputs in this fieldset
  const required = $$("[required]", active);

  // Clear previous status
  if (formStatus) formStatus.textContent = "";

  let firstInvalid = null;

  required.forEach((el) => {
    const isValid = el.checkValidity();
    if (!isValid && !firstInvalid) firstInvalid = el;
  });

  if (firstInvalid) {
    // Trigger browser validation UI (where available) + our status text
    firstInvalid.reportValidity?.();

    if (formStatus) {
      formStatus.textContent = "Please complete the required fields before continuing.";
    }

    firstInvalid.focus({ preventScroll: false });
    return false;
  }

  return true;
}

function buildFormPayload() {
  const fd = new FormData(quoteForm);

  // Collect addons properly
  const addons = fd.getAll("addons"); // array of selected values

  // Create a plain object payload
  const payload = {};
  for (const [key, value] of fd.entries()) {
    // Skip addons here; we'll set it as a list below
    if (key === "addons") continue;
    payload[key] = value;
  }
  payload.addons = addons;

  // If a package was opened, include it
  if (state.activePackage) {
    payload.selected_package = state.activePackage.title;
  } else {
    payload.selected_package = "";
  }

  return payload;
}

async function submitToFormspree(payload) {
  const btn = $("#submitQuoteBtn");
  setFormStatus("Sending your request…", "info");
  setButtonLoading(btn, true);

  try {
    const res = await fetch(CONFIG.formspreeEndpoint, {
      method: "POST",
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      // Formspree typically returns JSON with errors
      let errText = "Something went wrong. Please try again.";
      try {
        const data = await res.json();
        if (data?.errors?.length) {
          errText = data.errors.map((e) => e.message).join(" ");
        }
      } catch (_) {
        // ignore json parse errors
      }
      throw new Error(errText);
    }

    setFormStatus("Request sent ✅ Redirecting…", "success");

    // Build confirmation UI + WhatsApp prefill
    showConfirmation(payload);

    // Reset form & step back to 1 for next use
    quoteForm.reset();
    state.activePackage = null;
    goToStep(1);
  } catch (err) {
    setFormStatus(err.message || "Network error. Please try again.", "error");
  } finally {
    setButtonLoading(btn, false);
  }
}

function setButtonLoading(btn, isLoading) {
  if (!btn) return;
  btn.disabled = isLoading;
  btn.style.opacity = isLoading ? "0.7" : "1";
  btn.textContent = isLoading ? "Sending…" : "Request Quote";
}

function setFormStatus(message, type = "info") {
  if (!formStatus) return;
  formStatus.textContent = message;

  // Minimal semantic coloring via inline style (keeps CSS simpler)
  if (type === "success") formStatus.style.color = "rgba(55, 211, 154, 0.95)";
  else if (type === "error") formStatus.style.color = "rgba(255, 92, 122, 0.95)";
  else formStatus.style.color = "rgba(255,255,255,0.68)";
}

/* =========================================================
   Confirmation screen + WhatsApp prefill
========================================================= */
function showConfirmation(payload) {
  if (!confirmationSection || !confirmationSummary || !confirmationWhatsAppBtn) return;

  // Build summary text
  const summaryLines = [
    `Destination: ${safeText(payload.destination || "—")}`,
    `Departure city: ${safeText(payload.departure_city || "—")}`,
    `Travel dates: ${safeText(payload.travel_dates || "—")}`,
    `Travelers: ${safeText(payload.travelers || "—")}`,
    `Budget range: ${safeText(payload.budget_range || "—")}`,
    `Style: ${safeText(payload.travel_style || "—")}`,
    `Interests: ${safeText(payload.interests || "—")}`,
    `Passport status: ${safeText(payload.passport_status || "—")}`,
    `Add-ons: ${formatAddons(payload.addons)}`,
    payload.notes ? `Notes: ${safeText(payload.notes)}` : null,
    payload.selected_package ? `Selected package: ${safeText(payload.selected_package)}` : null,
    `Name: ${safeText(payload.full_name || "—")}`,
    `Phone: ${safeText(payload.phone || "—")}`
  ].filter(Boolean);

  // Render summary card
  confirmationSummary.innerHTML = `
    <p style="margin-top:0;"><strong>Summary</strong></p>
    <ul style="margin:0; padding-left: 18px;">
      ${summaryLines.map((line) => `<li>${escapeHTML(line)}</li>`).join("")}
    </ul>
  `;

  // WhatsApp message prefill
  const waMessage =
    `Hi Mr Raheem 👋\n` +
    `I just submitted a quote request on your website.\n\n` +
    summaryLines.join("\n") +
    `\n\nPlease confirm the best options for me. Thank you.`;

  confirmationWhatsAppBtn.href = toWhatsAppLink(waMessage);

  // Show section
  confirmationSection.hidden = false;

  // Scroll to confirmation
  scrollToEl(confirmationSection);
}

function wireConfirmationButtons() {
  if (backToPackagesBtn) {
    backToPackagesBtn.addEventListener("click", () => {
      // keep confirmation visible but move user to packages
      // (you can change this later to hide confirmation if you want)
      setTimeout(() => {
        const packages = $("#packages");
        scrollToEl(packages);
      }, 50);
    });
  }
}

/* =========================================================
   Reviews carousel (simple)
========================================================= */
function wireReviews() {
  if (!prevReviewBtn || !nextReviewBtn) return;

  prevReviewBtn.addEventListener("click", () => {
    state.reviewIndex = (state.reviewIndex - 1 + REVIEWS.length) % REVIEWS.length;
    renderReview(true);
  });

  nextReviewBtn.addEventListener("click", () => {
    state.reviewIndex = (state.reviewIndex + 1) % REVIEWS.length;
    renderReview(true);
  });

  // Keyboard: left/right arrows while focused on carousel
  if (reviewsCarousel) {
    reviewsCarousel.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") prevReviewBtn.click();
      if (e.key === "ArrowRight") nextReviewBtn.click();
    });
  }
}

function renderReview(animate = false) {
  if (!reviewsCarousel) return;

  const r = REVIEWS[state.reviewIndex];
  reviewsCarousel.innerHTML = `
    <article class="review-card" ${animate ? 'style="animation: stepIn 520ms cubic-bezier(.2,.9,.2,1);"' : ""}>
      <p class="review-text">“${escapeHTML(r.text)}”</p>
      <p class="review-meta"><strong>— ${escapeHTML(r.name)}</strong>, ${escapeHTML(r.city)}</p>
    </article>
  `;
}

/* =========================================================
   Gallery: apply real online images + modal
========================================================= */
function renderGalleryImages() {
  // The HTML already has 6 .gallery-item buttons.
  const buttons = $$(".gallery-item", galleryGrid);
  buttons.forEach((btn, idx) => {
    const item = GALLERY_ITEMS[idx];
    if (!item) return;

    btn.dataset.img = item.img;
    btn.dataset.title = item.title;

    // Set real image as background
    btn.style.backgroundImage = `url('${item.img}')`;
    btn.style.backgroundSize = "cover";
    btn.style.backgroundPosition = "center";
  });
}

function wireGallery() {
  if (!galleryGrid) return;

  galleryGrid.addEventListener("click", (e) => {
    const itemBtn = e.target.closest(".gallery-item");
    if (!itemBtn) return;

    const img = itemBtn.dataset.img;
    const title = itemBtn.dataset.title || itemBtn.getAttribute("data-gallery") || "Trip photo";

    openGalleryModal({ title, img });
  });
}

function openGalleryModal({ title, img }) {
  if (!galleryModal) return;

  galleryModalTitle.textContent = title;
  galleryCaption.textContent = title;

  // Put image in the "lightbox" panel
  galleryLightbox.style.backgroundImage = `url('${img}')`;
  galleryLightbox.style.backgroundSize = "cover";
  galleryLightbox.style.backgroundPosition = "center";

  openModal(galleryModal);
}

/* =========================================================
   Modal system (package + gallery)
   - ESC closes
   - backdrop click closes
   - focus trap
========================================================= */
function wireModalCloseHandlers() {
  // Package modal close buttons / backdrop
  $$("[data-close-modal]").forEach((el) => {
    el.addEventListener("click", () => closeModal(packageModal));
  });

  // Gallery modal close buttons / backdrop
  $$("[data-close-gallery]").forEach((el) => {
    el.addEventListener("click", () => closeModal(galleryModal));
  });

  // ESC closes whichever modal is open
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!packageModal.hidden) closeModal(packageModal);
    if (!galleryModal.hidden) closeModal(galleryModal);
  });
}

function openModal(modalEl) {
  if (!modalEl) return;

  // Save last focus
  state.lastFocusedEl = document.activeElement;

  modalEl.hidden = false;

  // Focus first focusable element in modal
  const focusables = getFocusable(modalEl);
  if (focusables.length) focusables[0].focus();

  // Trap focus
  modalEl.addEventListener("keydown", trapFocus);
}

function closeModal(modalEl) {
  if (!modalEl) return;

  modalEl.hidden = true;
  modalEl.removeEventListener("keydown", trapFocus);

  // Restore focus
  if (state.lastFocusedEl && typeof state.lastFocusedEl.focus === "function") {
    state.lastFocusedEl.focus();
  }
}

function getFocusable(root) {
  const selector = [
    "a[href]",
    "button:not([disabled])",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    "[tabindex]:not([tabindex='-1'])"
  ].join(",");
  return $$(selector, root).filter((el) => !el.hasAttribute("hidden"));
}

function trapFocus(e) {
  if (e.key !== "Tab") return;

  const modalEl = e.currentTarget;
  const focusables = getFocusable(modalEl);
  if (focusables.length === 0) return;

  const first = focusables[0];
  const last = focusables[focusables.length - 1];

  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}

/* -----------------------------
   Small utility
----------------------------- */
function capFirst(s) {
  const str = String(s || "");
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function escapeHTML(str) {
  // Prevent accidental HTML injection when inserting text
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
