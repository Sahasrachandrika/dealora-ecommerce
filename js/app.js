/* =========================================================
   DEALORA — main application logic
   Data persistence: browser LocalStorage (no backend)
   ========================================================= */

// ---------- PRODUCT CATALOG (static demo data) ----------
const PRODUCTS = [
  { id: 1, name: "Wireless Headphones", price: 2499, emoji: "🎧", desc: "Over-ear wireless headphones with 30-hour battery life and active noise cancellation." },
  { id: 2, name: "Smart Watch", price: 4999, emoji: "⌚", desc: "Fitness tracking smart watch with heart-rate monitor and 7-day battery." },
  { id: 3, name: "Running Shoes", price: 1899, emoji: "👟", desc: "Lightweight breathable running shoes, ideal for daily training." },
  { id: 4, name: "Backpack", price: 1299, emoji: "🎒", desc: "Water-resistant 25L backpack with padded laptop compartment." },
  { id: 5, name: "Coffee Maker", price: 3299, emoji: "☕", desc: "Automatic drip coffee maker with programmable timer." },
  { id: 6, name: "Desk Lamp", price: 899, emoji: "💡", desc: "Adjustable LED desk lamp with 3 brightness modes." },
  { id: 7, name: "Bluetooth Speaker", price: 1599, emoji: "🔊", desc: "Portable waterproof speaker with 12-hour playback." },
  { id: 8, name: "Sunglasses", price: 999, emoji: "🕶️", desc: "UV-protected polarized sunglasses with lightweight frame." },
];

// ---------- STORAGE HELPERS ----------
const DB = {
  getUsers: () => JSON.parse(localStorage.getItem("dealora_users") || "[]"),
  saveUsers: (users) => localStorage.setItem("dealora_users", JSON.stringify(users)),

  getCurrentUser: () => JSON.parse(localStorage.getItem("dealora_current_user") || "null"),
  setCurrentUser: (user) => localStorage.setItem("dealora_current_user", JSON.stringify(user)),
  clearCurrentUser: () => localStorage.removeItem("dealora_current_user"),

  // cart/wishlist are keyed by email so each user has their own
  getCart: (email) => JSON.parse(localStorage.getItem(`dealora_cart_${email}`) || "[]"),
  saveCart: (email, cart) => localStorage.setItem(`dealora_cart_${email}`, JSON.stringify(cart)),

  getWishlist: (email) => JSON.parse(localStorage.getItem(`dealora_wishlist_${email}`) || "[]"),
  saveWishlist: (email, list) => localStorage.setItem(`dealora_wishlist_${email}`, JSON.stringify(list)),
};

// Guest users (not logged in) get a temporary "guest" bucket so cart still works before login
const GUEST_KEY = "guest";

function activeKey() {
  const user = DB.getCurrentUser();
  return user ? user.email : GUEST_KEY;
}

// ---------- VIEW ROUTING ----------
function showView(name) {
  document.querySelectorAll(".view").forEach(v => v.style.display = "none");
  document.getElementById(`view-${name}`).style.display = "block";

  if (name === "home") renderProducts(PRODUCTS);
  if (name === "cart") renderCart();
  if (name === "wishlist") renderWishlist();
  if (name === "dashboard") renderDashboard();

  window.scrollTo(0, 0);
}

// ---------- AUTH ----------
function updateNavForAuth() {
  const user = DB.getCurrentUser();
  document.getElementById("loginBtn").style.display = user ? "none" : "inline-block";
  document.getElementById("logoutBtn").style.display = user ? "inline-block" : "none";
  document.getElementById("dashboardBtn").style.display = user ? "inline-block" : "none";
}

document.getElementById("signupForm").addEventListener("submit", function (e) {
  e.preventDefault();
  const name = document.getElementById("signupName").value.trim();
  const email = document.getElementById("signupEmail").value.trim().toLowerCase();
  const password = document.getElementById("signupPassword").value;
  const errorEl = document.getElementById("signupError");

  const users = DB.getUsers();
  if (users.some(u => u.email === email)) {
    errorEl.textContent = "An account with this email already exists.";
    return;
  }

  const newUser = { name, email, password }; // NOTE: plain-text password — fine for a demo, never do this in production
  users.push(newUser);
  DB.saveUsers(users);

  // migrate any guest cart/wishlist into the new account
  DB.saveCart(email, DB.getCart(GUEST_KEY));
  DB.saveWishlist(email, DB.getWishlist(GUEST_KEY));

  DB.setCurrentUser({ name, email });
  errorEl.textContent = "";
  updateNavForAuth();
  refreshCounts();
  showView("dashboard");
});

document.getElementById("loginForm").addEventListener("submit", function (e) {
  e.preventDefault();
  const email = document.getElementById("loginEmail").value.trim().toLowerCase();
  const password = document.getElementById("loginPassword").value;
  const errorEl = document.getElementById("loginError");

  const users = DB.getUsers();
  const match = users.find(u => u.email === email && u.password === password);

  if (!match) {
    errorEl.textContent = "Invalid email or password.";
    return;
  }

  DB.setCurrentUser({ name: match.name, email: match.email });
  errorEl.textContent = "";
  updateNavForAuth();
  refreshCounts();
  showView("dashboard");
});

function logout() {
  DB.clearCurrentUser();
  updateNavForAuth();
  refreshCounts();
  showView("home");
}

// ---------- PRODUCTS ----------
function renderProducts(list) {
  const grid = document.getElementById("productGrid");
  const wishlist = DB.getWishlist(activeKey());

  if (list.length === 0) {
    grid.innerHTML = `<p class="empty-msg">No products match your search.</p>`;
    return;
  }

  grid.innerHTML = list.map(p => `
    <div class="product-card">
      <div class="product-img" onclick="viewProduct(${p.id})" style="cursor:pointer">${p.emoji}</div>
      <h3 onclick="viewProduct(${p.id})" style="cursor:pointer">${p.name}</h3>
      <div class="price">₹${p.price}</div>
      <div class="card-actions">
        <button class="btn-primary" onclick="addToCart(${p.id})">Add to Cart</button>
        <button class="btn-secondary ${wishlist.includes(p.id) ? 'active' : ''}" onclick="toggleWishlist(${p.id})">♥</button>
      </div>
    </div>
  `).join("");
}

function viewProduct(id) {
  const p = PRODUCTS.find(x => x.id === id);
  document.getElementById("productDetail").innerHTML = `
    <div class="product-img">${p.emoji}</div>
    <div class="product-detail-info">
      <h1>${p.name}</h1>
      <div class="price">₹${p.price}</div>
      <p>${p.desc}</p>
      <div class="card-actions">
        <button class="btn-primary" onclick="addToCart(${p.id})">Add to Cart</button>
        <button class="btn-secondary" onclick="toggleWishlist(${p.id})">♥ Wishlist</button>
      </div>
    </div>
  `;
  showView("product");
}

document.getElementById("searchInput").addEventListener("input", function (e) {
  const q = e.target.value.toLowerCase();
  const filtered = PRODUCTS.filter(p => p.name.toLowerCase().includes(q));
  renderProducts(filtered);
});

// ---------- CART ----------
function addToCart(id) {
  const key = activeKey();
  const cart = DB.getCart(key);
  const existing = cart.find(item => item.id === id);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id, qty: 1 });
  }

  DB.saveCart(key, cart);
  refreshCounts();
}

function changeQty(id, delta) {
  const key = activeKey();
  const cart = DB.getCart(key);
  const item = cart.find(i => i.id === id);
  if (!item) return;

  item.qty += delta;
  const updated = cart.filter(i => i.qty > 0);

  DB.saveCart(key, updated);
  renderCart();
  refreshCounts();
}

function removeFromCart(id) {
  const key = activeKey();
  const updated = DB.getCart(key).filter(i => i.id !== id);
  DB.saveCart(key, updated);
  renderCart();
  refreshCounts();
}

function renderCart() {
  const cart = DB.getCart(activeKey());
  const container = document.getElementById("cartItems");

  if (cart.length === 0) {
    container.innerHTML = `<p class="empty-msg">Your cart is empty.</p>`;
    document.getElementById("cartTotal").textContent = "0";
    return;
  }

  let total = 0;
  container.innerHTML = cart.map(item => {
    const p = PRODUCTS.find(x => x.id === item.id);
    total += p.price * item.qty;
    return `
      <div class="cart-item">
        <div class="product-img">${p.emoji}</div>
        <div class="cart-item-info">
          <h4>${p.name}</h4>
          <div class="price">₹${p.price}</div>
        </div>
        <div class="qty-controls">
          <button onclick="changeQty(${p.id}, -1)">−</button>
          <span>${item.qty}</span>
          <button onclick="changeQty(${p.id}, 1)">+</button>
        </div>
        <button class="remove-btn" onclick="removeFromCart(${p.id})">Remove</button>
      </div>
    `;
  }).join("");

  document.getElementById("cartTotal").textContent = total;
}

function checkout() {
  const user = DB.getCurrentUser();
  if (!user) {
    alert("Please log in to checkout.");
    showView("login");
    return;
  }
  const cart = DB.getCart(user.email);
  if (cart.length === 0) {
    alert("Your cart is empty.");
    return;
  }
  alert("Order placed! (This is a demo checkout — no payment is processed.)");
  DB.saveCart(user.email, []);
  renderCart();
  refreshCounts();
}

// ---------- WISHLIST ----------
function toggleWishlist(id) {
  const key = activeKey();
  let list = DB.getWishlist(key);

  if (list.includes(id)) {
    list = list.filter(x => x !== id);
  } else {
    list.push(id);
  }

  DB.saveWishlist(key, list);
  refreshCounts();
  // re-render whichever view is currently visible so the heart icon updates
  if (document.getElementById("view-home").style.display !== "none") renderProducts(PRODUCTS);
  if (document.getElementById("view-wishlist").style.display !== "none") renderWishlist();
}

function renderWishlist() {
  const ids = DB.getWishlist(activeKey());
  const items = PRODUCTS.filter(p => ids.includes(p.id));
  const container = document.getElementById("wishlistItems");

  if (items.length === 0) {
    container.innerHTML = `<p class="empty-msg">Your wishlist is empty.</p>`;
    return;
  }

  container.innerHTML = items.map(p => `
    <div class="product-card">
      <div class="product-img">${p.emoji}</div>
      <h3>${p.name}</h3>
      <div class="price">₹${p.price}</div>
      <div class="card-actions">
        <button class="btn-primary" onclick="addToCart(${p.id})">Add to Cart</button>
        <button class="btn-secondary active" onclick="toggleWishlist(${p.id})">♥</button>
      </div>
    </div>
  `).join("");
}

// ---------- DASHBOARD ----------
function renderDashboard() {
  const user = DB.getCurrentUser();
  if (!user) { showView("login"); return; }

  document.getElementById("dashName").textContent = `Name: ${user.name}`;
  document.getElementById("dashEmail").textContent = `Email: ${user.email}`;
  document.getElementById("dashWishlistCount").textContent = `${DB.getWishlist(user.email).length} items saved`;
  document.getElementById("dashCartCount").textContent = `${DB.getCart(user.email).length} items in cart`;
}

// ---------- SHARED COUNTS ----------
function refreshCounts() {
  const key = activeKey();
  const cart = DB.getCart(key);
  const wishlist = DB.getWishlist(key);

  document.getElementById("cartCount").textContent = `(${cart.reduce((sum, i) => sum + i.qty, 0)})`;
  document.getElementById("wishlistCount").textContent = `(${wishlist.length})`;
}

// ---------- INIT ----------
updateNavForAuth();
refreshCounts();
showView("home");
