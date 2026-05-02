// =====================================================
//  CampusMart — script.js  (PHP backend version)
//  All data now persisted to MySQL via API calls
// =====================================================

"use strict";

// ---- STATE ----
let state = {
  user: null,
  products: [],
  wishlist: [],
  activeCategory: "all",
  searchQuery: "",
  sortBy: "newest"
};

// ---- UTILS ----
function formatPrice(n) {
  return "৳" + Number(n).toLocaleString("en-IN");
}

function timeAgo(ts) {
  const diff = Date.now() - ts;
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  return days + " days ago";
}

function getCategoryEmoji(cat) {
  const map = { books: "📚", electronics: "💻", furniture: "🪑", gadgets: "🎧", other: "📦" };
  return map[cat] || "📦";
}

function showToast(msg, duration = 2800) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.remove("hidden");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.add("hidden"), duration);
}

// ---- SESSION HELPERS (sessionStorage — tab-level only) ----
function saveSession(user) {
  sessionStorage.setItem("campusmart_user", JSON.stringify(user));
}

function loadSession() {
  const s = sessionStorage.getItem("campusmart_user");
  return s ? JSON.parse(s) : null;
}

function clearSession() {
  sessionStorage.removeItem("campusmart_user");
}

// ---- API HELPERS ----
async function apiFetch(url, options = {}) {
  try {
    const res = await fetch(url, options);
    return await res.json();
  } catch (err) {
    console.error("API error:", url, err);
    showToast("⚠ Network error. Is XAMPP running?", 4000);
    return null;
  }
}

// ---- AUTH ----
function initLogin() {
  const btnLogin = document.getElementById("btn-login");
  const togglePw = document.getElementById("toggle-pw");
  const pwInput  = document.getElementById("login-password");
  const errEl    = document.getElementById("login-error");

  togglePw.addEventListener("click", () => {
    const isText = pwInput.type === "text";
    pwInput.type = isText ? "password" : "text";
    togglePw.textContent = isText ? "👁" : "🙈";
  });

  pwInput.addEventListener("keydown", (e) => { if (e.key === "Enter") attemptLogin(); });
  document.getElementById("login-username").addEventListener("keydown", (e) => {
    if (e.key === "Enter") attemptLogin();
  });
  btnLogin.addEventListener("click", attemptLogin);

  async function attemptLogin() {
    const username = document.getElementById("login-username").value.trim();
    const password = pwInput.value.trim();
    errEl.classList.add("hidden");

    if (!username) {
      errEl.innerHTML = "<span>⚠</span> Please enter your name.";
      errEl.classList.remove("hidden");
      return;
    }
    if (!password) {
      errEl.innerHTML = "<span>⚠</span> Please enter access code.";
      errEl.classList.remove("hidden");
      return;
    }

    btnLogin.textContent = "Checking…";
    btnLogin.disabled = true;

    const data = await apiFetch("api/login.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: username, password })
    });

    btnLogin.textContent = "Enter Marketplace →";
    btnLogin.disabled = false;

    if (!data || !data.success) {
      errEl.innerHTML = "<span>⚠</span> " + (data?.message || "Incorrect access code. Please try again.");
      errEl.classList.remove("hidden");
      pwInput.value = "";
      pwInput.focus();
      return;
    }

    state.user = data.user;
    saveSession(data.user);
    startApp();
  }
}

function logout() {
  state.user = null;
  state.products = [];
  state.wishlist = [];
  clearSession();
  document.getElementById("app").classList.add("hidden");
  document.getElementById("login-screen").classList.remove("hidden");
  document.getElementById("login-password").value = "";
  document.getElementById("login-username").value = "";
}

// ---- APP INIT ----
async function startApp() {
  document.getElementById("login-screen").classList.add("hidden");
  document.getElementById("app").classList.remove("hidden");

  const name    = state.user.name;
  const initial = state.user.initial;

  document.getElementById("display-username").textContent = name;
  document.getElementById("user-avatar").textContent      = initial;
  document.getElementById("hero-username").textContent    = name.split(" ")[0];
  document.getElementById("profile-name").textContent     = name;
  document.getElementById("profile-avatar").textContent   = initial;

  // Load from DB
  await loadProductsFromDB();
  await loadWishlistFromDB();

  updateStats();
  renderProducts();
  renderWishlistPanel();
  renderMyListings();
  updateWishlistCount();
}

// ---- DB LOADERS ----
async function loadProductsFromDB() {
  const data = await apiFetch("api/products.php");
  state.products = Array.isArray(data) ? data : [];
}

async function loadWishlistFromDB() {
  const data = await apiFetch("api/wishlist.php?user=" + encodeURIComponent(state.user.name));
  state.wishlist = Array.isArray(data) ? data : [];
}

// ---- STATS ----
function updateStats() {
  document.getElementById("stat-total").textContent = state.products.length;
}

// ---- FILTER & SORT ----
function getFilteredProducts() {
  let list = [...state.products];

  if (state.activeCategory !== "all") {
    list = list.filter(p => p.category === state.activeCategory);
  }

  if (state.searchQuery) {
    const q = state.searchQuery.toLowerCase();
    list = list.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  }

  if (state.sortBy === "newest") {
    list.sort((a, b) => b.created_at - a.created_at);
  } else if (state.sortBy === "price-asc") {
    list.sort((a, b) => a.price - b.price);
  } else if (state.sortBy === "price-desc") {
    list.sort((a, b) => b.price - a.price);
  }

  return list;
}

// ---- RENDER PRODUCTS ----
function renderProducts() {
  const grid       = document.getElementById("products-grid");
  const emptyState = document.getElementById("empty-state");
  const countEl    = document.getElementById("results-count");
  const labelEl    = document.getElementById("results-label");

  const filtered = getFilteredProducts();

  const catLabel = state.activeCategory === "all" ? "All Listings" :
    getCategoryEmoji(state.activeCategory) + " " +
    state.activeCategory.charAt(0).toUpperCase() + state.activeCategory.slice(1);
  labelEl.textContent = catLabel;
  countEl.textContent = filtered.length + " item" + (filtered.length !== 1 ? "s" : "");

  if (filtered.length === 0) {
    grid.innerHTML = "";
    emptyState.classList.remove("hidden");
    return;
  }
  emptyState.classList.add("hidden");
  grid.innerHTML = filtered.map((p, i) => createProductCardHTML(p, i)).join("");

  bindCardEvents(grid);
}

function createProductCardHTML(p, animIndex = 0) {
  const isWished = state.wishlist.includes(p.id);
  const isOwn    = p.seller === state.user.name;
  const imgSrc   = p.image || `https://via.placeholder.com/600x400/1e1e1e/f5a623?text=${encodeURIComponent(p.name)}`;

  return `
    <div class="product-card" data-id="${p.id}" style="animation-delay:${animIndex * 0.04}s">
      <div class="card-img">
        <img src="${imgSrc}" alt="${p.name}" loading="lazy"
          onerror="this.src='https://via.placeholder.com/600x400/1e1e1e/f5a623?text=No+Image'" />
        <span class="card-cat-badge">${getCategoryEmoji(p.category)} ${p.category}</span>
        <span class="card-condition-badge">${p.condition || "Good"}</span>
        <button class="btn-wish-card ${isWished ? "wished" : ""}" data-id="${p.id}" title="${isWished ? "Remove from wishlist" : "Add to wishlist"}">
          ${isWished ? "❤" : "♡"}
        </button>
      </div>
      <div class="card-body">
        <div class="card-title">${p.name}</div>
        <div class="card-desc">${p.description}</div>
        <div class="card-footer">
          <div class="card-price">${formatPrice(p.price)}</div>
          <div class="card-seller">by ${p.seller || "Anonymous"} · ${timeAgo(p.created_at)}</div>
        </div>
        <div class="card-actions">
          <button class="btn-contact" data-id="${p.id}">📞 Contact</button>
          ${isOwn ? `<button class="btn-delete" data-id="${p.id}">🗑 Delete</button>` : ""}
        </div>
      </div>
    </div>
  `;
}

function bindCardEvents(grid) {
  grid.querySelectorAll(".product-card").forEach(card => {
    card.addEventListener("click", (e) => {
      if (e.target.closest(".btn-wish-card") || e.target.closest(".btn-contact") || e.target.closest(".btn-delete")) return;
      openProductDetail(card.dataset.id);
    });
  });
  grid.querySelectorAll(".btn-wish-card").forEach(btn => {
    btn.addEventListener("click", (e) => { e.stopPropagation(); toggleWishlist(btn.dataset.id, btn); });
  });
  grid.querySelectorAll(".btn-contact").forEach(btn => {
    btn.addEventListener("click", (e) => { e.stopPropagation(); contactSeller(btn.dataset.id); });
  });
  grid.querySelectorAll(".btn-delete").forEach(btn => {
    btn.addEventListener("click", (e) => { e.stopPropagation(); deleteProduct(btn.dataset.id); });
  });
}

// ---- PRODUCT DETAIL ----
function openProductDetail(id) {
  const p = state.products.find(x => x.id === id);
  if (!p) return;

  const isWished = state.wishlist.includes(p.id);
  const imgSrc   = p.image || `https://via.placeholder.com/600x400/1e1e1e/f5a623?text=${encodeURIComponent(p.name)}`;

  document.getElementById("detail-content").innerHTML = `
    <div class="detail-grid">
      <div class="detail-img">
        <img src="${imgSrc}" alt="${p.name}"
          onerror="this.src='https://via.placeholder.com/600x400/1e1e1e/f5a623?text=No+Image'" />
      </div>
      <div class="detail-info">
        <div class="detail-cat">${getCategoryEmoji(p.category)} ${p.category.toUpperCase()}</div>
        <div class="detail-title">${p.name}</div>
        <div class="detail-price">${formatPrice(p.price)}</div>
        <div class="detail-meta">
          <span>🏷 ${p.condition || "Good"}</span>
          <span>📅 ${timeAgo(p.created_at)}</span>
        </div>
        <div class="detail-desc">${p.description}</div>
        <div class="detail-seller">👤 Listed by <strong>${p.seller || "Anonymous"}</strong></div>
        <div class="detail-btns">
          <button class="btn-contact-big" id="detail-contact-btn">📞 Contact Seller</button>
          <button class="btn-wish-big ${isWished ? "wished" : ""}" id="detail-wish-btn">${isWished ? "❤" : "♡"}</button>
        </div>
      </div>
    </div>
  `;

  document.getElementById("detail-overlay").classList.remove("hidden");
  document.getElementById("detail-contact-btn").addEventListener("click", () => contactSeller(p.id));
  document.getElementById("detail-wish-btn").addEventListener("click", async (e) => {
    await toggleWishlist(p.id, e.currentTarget);
    e.currentTarget.textContent = state.wishlist.includes(p.id) ? "❤" : "♡";
  });
}

// ---- WISHLIST ----
async function toggleWishlist(id, btnEl) {
  const data = await apiFetch("api/wishlist.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user: state.user.name, productId: id })
  });

  if (!data) return;

  if (data.action === "added") {
    state.wishlist.push(id);
    btnEl.innerHTML = "❤";
    btnEl.classList.add("wished");
    showToast("❤ Added to wishlist");
  } else {
    state.wishlist = state.wishlist.filter(wid => wid !== id);
    btnEl.innerHTML = "♡";
    btnEl.classList.remove("wished");
    showToast("Removed from wishlist");
  }

  updateWishlistCount();
  renderWishlistPanel();
  document.getElementById("wishlist-stat").textContent = state.wishlist.length;
}

function updateWishlistCount() {
  document.getElementById("wishlist-count").textContent = state.wishlist.length;
  document.getElementById("wishlist-stat").textContent  = state.wishlist.length;
}

function renderWishlistPanel() {
  const container = document.getElementById("wishlist-items");
  if (state.wishlist.length === 0) {
    container.innerHTML = '<p class="empty-wish">No items in wishlist yet.</p>';
    return;
  }
  const items = state.wishlist.map(id => state.products.find(p => p.id === id)).filter(Boolean);
  container.innerHTML = items.map(p => {
    const imgSrc = p.image || "https://via.placeholder.com/100";
    return `
      <div class="wishlist-item" data-id="${p.id}">
        <img src="${imgSrc}" alt="${p.name}" onerror="this.src='https://via.placeholder.com/100'" />
        <div class="wishlist-item-info">
          <h4>${p.name}</h4>
          <span>${formatPrice(p.price)}</span>
        </div>
        <button class="btn-rm-wish" data-id="${p.id}" title="Remove">✕</button>
      </div>
    `;
  }).join("");

  container.querySelectorAll(".btn-rm-wish").forEach(btn => {
    btn.addEventListener("click", () => {
      const cardBtn = document.querySelector(`.btn-wish-card[data-id="${btn.dataset.id}"]`);
      toggleWishlist(btn.dataset.id, cardBtn || btn);
    });
  });
  container.querySelectorAll(".wishlist-item").forEach(item => {
    item.addEventListener("click", (e) => {
      if (e.target.closest(".btn-rm-wish")) return;
      openProductDetail(item.dataset.id);
    });
  });
}

// ---- CONTACT SELLER ----
function contactSeller(id) {
  const p = state.products.find(x => x.id === id);
  if (!p) return;
  showToast(`📞 Contact ${p.seller}: ${p.contact || "No contact info"}`, 4000);
}

// ---- DELETE PRODUCT ----
async function deleteProduct(id) {
  const p = state.products.find(x => x.id === id);
  if (!p) return;
  if (p.seller !== state.user.name) {
    showToast("⚠ You can only delete your own listings.");
    return;
  }
  if (!confirm(`Delete "${p.name}"? This cannot be undone.`)) return;

  const data = await apiFetch(
    `api/products.php?id=${encodeURIComponent(id)}&seller=${encodeURIComponent(state.user.name)}`,
    { method: "DELETE" }
  );

  if (data && data.success) {
    state.products = state.products.filter(x => x.id !== id);
    state.wishlist = state.wishlist.filter(wid => wid !== id);
    updateStats();
    renderProducts();
    renderWishlistPanel();
    renderMyListings();
    updateWishlistCount();
    showToast("🗑 Listing deleted.");
  } else {
    showToast("⚠ Could not delete listing.");
  }
}

// ---- ADD PRODUCT MODAL ----
function openModal() {
  document.getElementById("modal-overlay").classList.remove("hidden");
  document.getElementById("modal-error").classList.add("hidden");
  ["prod-name","prod-price","prod-image","prod-desc","prod-contact"].forEach(id => {
    document.getElementById(id).value = "";
  });
  document.getElementById("prod-category").value = "";
  document.getElementById("prod-condition").value = "Like New";
}

function closeModal() {
  document.getElementById("modal-overlay").classList.add("hidden");
}

async function submitProduct() {
  const name      = document.getElementById("prod-name").value.trim();
  const price     = document.getElementById("prod-price").value.trim();
  const category  = document.getElementById("prod-category").value;
  const condition = document.getElementById("prod-condition").value;
  const image     = document.getElementById("prod-image").value.trim();
  const desc      = document.getElementById("prod-desc").value.trim();
  const contact   = document.getElementById("prod-contact").value.trim();
  const errEl     = document.getElementById("modal-error");

  if (!name || !price || !category || !desc) {
    errEl.classList.remove("hidden");
    return;
  }
  errEl.classList.add("hidden");

  const btn = document.getElementById("btn-submit-product");
  btn.textContent = "Publishing…";
  btn.disabled = true;

  const data = await apiFetch("api/products.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name, price: parseFloat(price), category, condition,
      image, description: desc, seller: state.user.name, contact
    })
  });

  btn.textContent = "📦 Publish Listing";
  btn.disabled = false;

  if (data && data.id) {
    state.products.unshift(data);
    updateStats();
    renderProducts();
    renderMyListings();
    closeModal();
    showToast("✅ Listing published successfully!");
  } else {
    showToast("⚠ Failed to publish. Check all fields.");
  }
}

// ---- MY LISTINGS ----
function renderMyListings() {
  const grid    = document.getElementById("my-listings-grid");
  const emptyEl = document.getElementById("my-listings-empty");
  const countEl = document.getElementById("my-listings-count");

  const myItems = state.products.filter(p => p.seller === state.user.name);
  countEl.textContent = myItems.length;

  if (myItems.length === 0) {
    grid.innerHTML = "";
    emptyEl.classList.remove("hidden");
    return;
  }
  emptyEl.classList.add("hidden");
  grid.innerHTML = myItems.map((p, i) => createProductCardHTML(p, i)).join("");
  bindCardEvents(grid);
}

// ---- EVENT LISTENERS ----
function initEventListeners() {
  document.getElementById("btn-logout").addEventListener("click", logout);
  document.getElementById("btn-open-modal").addEventListener("click", openModal);
  document.getElementById("modal-close").addEventListener("click", closeModal);
  document.getElementById("modal-overlay").addEventListener("click", (e) => {
    if (e.target === document.getElementById("modal-overlay")) closeModal();
  });
  document.getElementById("btn-submit-product").addEventListener("click", submitProduct);

  document.getElementById("detail-close").addEventListener("click", () => {
    document.getElementById("detail-overlay").classList.add("hidden");
  });
  document.getElementById("detail-overlay").addEventListener("click", (e) => {
    if (e.target === document.getElementById("detail-overlay")) {
      document.getElementById("detail-overlay").classList.add("hidden");
    }
  });

  document.getElementById("search-input").addEventListener("input", (e) => {
    state.searchQuery = e.target.value.trim();
    renderProducts();
  });

  document.getElementById("category-tabs").addEventListener("click", (e) => {
    const tab = e.target.closest(".tab");
    if (!tab) return;
    document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    state.activeCategory = tab.dataset.cat;
    renderProducts();
  });

  document.getElementById("sort-select").addEventListener("change", (e) => {
    state.sortBy = e.target.value;
    renderProducts();
  });

  document.getElementById("btn-wishlist-toggle").addEventListener("click", () => {
    document.getElementById("wishlist-panel").classList.toggle("hidden");
  });
  document.getElementById("btn-close-wishlist").addEventListener("click", () => {
    document.getElementById("wishlist-panel").classList.add("hidden");
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal();
      document.getElementById("detail-overlay").classList.add("hidden");
      document.getElementById("wishlist-panel").classList.add("hidden");
    }
  });
}

// ---- BOOT ----
function boot() {
  initLogin();
  initEventListeners();

  // Restore session if exists
  const saved = loadSession();
  if (saved) {
    state.user = saved;
    startApp();
  }
}

document.addEventListener("DOMContentLoaded", boot);
