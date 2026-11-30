/* ==========================================================
   FLORA — script.js
   Sections:
   1. Product data
   2. State + localStorage
   3. Helpers
   4. Render: catalog
   5. Cart CRUD (create / read / update / delete)
   6. Cart drawer + checkout modal open/close
   7. Checkout validation + confirmation
   8. Contact form (+ 8b. Accounts and order history)
   9. Navigation + init
   ========================================================== */

/* ---------- 1. Product data ---------- */
const PRODUCTS = [
  {
    id: "spring-meadow",
    name: "Spring Meadow",
    description: "Pastel roses, stock and delphinium tied with a cream satin bow.",
    price: 2450,
    image: "images/spring-meadow.jpg",
    alt: "Pastel bouquet of cream roses, pink stock and blue delphinium with a cream ribbon"
  },
  {
    id: "noir-rouge",
    name: "Noir Rouge",
    description: "Fifty velvet-red roses wrapped in black tissue and dotted tulle.",
    price: 5800,
    image: "images/noir-rouge.jpg",
    alt: "Round bouquet of red roses in black wrapping with polka-dot tulle"
  },
  {
    id: "lilac-reverie",
    name: "Lilac Reverie",
    description: "Hydrangea, hyacinth, white lilies and lily of the valley in mauve paper.",
    price: 2950,
    image: "images/lilac-reverie.jpg",
    alt: "Bouquet of lilac hydrangea, pink hyacinth, white lilies and lily of the valley"
  },
  {
    id: "cloud-nine",
    name: "Cloud Nine",
    description: "White carnations, gerberas and soft blue delphinium in sage wrap.",
    price: 2650,
    image: "images/cloud-nine.jpg",
    alt: "White and powder-blue bouquet in sage and white tissue wrapping"
  },
  {
    id: "carnation-blush",
    name: "Carnation Blush",
    description: "A full round of pink and white carnations with dusty miller and baby’s breath.",
    price: 2100,
    image: "images/carnation-blush.jpg",
    alt: "Round bouquet of pink and white carnations with silver foliage and a pink ribbon"
  },
  {
    id: "violet-whisper",
    name: "Violet Whisper",
    description: "Lavender roses and fragrant stock, wrapped in pale pink with eucalyptus.",
    price: 2350,
    image: "images/violet-whisper.jpg",
    alt: "Bouquet of lavender roses and purple stock in pink wrapping"
  },
  {
    id: "peach-garden",
    name: "Peach Garden",
    description: "Garden roses, spray roses and carnations in peach, coral and blush.",
    price: 3200,
    image: "images/peach-garden.jpg",
    alt: "Peach and coral roses with eucalyptus in kraft and blush wrapping"
  },
  {
    id: "peony-dream",
    name: "Peony Dream",
    description: "Lush, hand-gathered peonies in shades of pink and cream, tied with raffia.",
    price: 4500,
    image: "images/peony-dream.jpg",
    alt: "Hand-tied bouquet of pink and white peonies tied with raffia"
  },
  {
    id: "dahlia-blush",
    name: "Dahlia Blush",
    description: "One statement dahlia with garden roses and astilbe in rose-pink paper.",
    price: 2750,
    image: "images/dahlia-blush.jpg",
    alt: "Single large peach dahlia with cream roses and pink astilbe in pink wrapping"
  },
  {
    id: "cream-calla",
    name: "Cream & Calla",
    description: "Ivory roses, white calla lilies and baby’s breath in crinkled ivory paper.",
    price: 2600,
    image: "images/cream-calla.jpg",
    alt: "Bouquet of cream roses and white calla lilies with eucalyptus in ivory wrapping"
  },
  {
    id: "pink-parlour",
    name: "Pink Parlour",
    description: "Roses, tulips and lilac stock in layered blush paper and a wide satin ribbon.",
    price: 3400,
    image: "images/pink-parlour.jpg",
    alt: "Pink and peach bouquet of roses, tulips and lilac stock with a satin ribbon"
  },
  {
    id: "sandstone-rose",
    name: "Sandstone Rose",
    description: "Cream roses and blush lisianthus with veronica, in taupe and tissue.",
    price: 2300,
    image: "images/sandstone-rose.jpg",
    alt: "Cream and blush bouquet with green foliage in taupe wrapping"
  }
];

/* ---------- 2. State + localStorage ---------- */
const STORAGE_KEY = "flora_cart_v1";

// cart = [{ id: "spring-meadow", qty: 2 }, ...]
let cart = loadCart();

// Set to false if visitors should be able to shop without an account
const REQUIRE_LOGIN = true;
const USERS_KEY = "flora_users_v1";
const SESSION_KEY = "flora_session_v1";
const ORDERS_KEY = "flora_orders_v1";
let currentUser = null;      // { name, email } when logged in, otherwise null
let pendingAction = null;    // what to do right after the visitor logs in

function loadCart() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(raw)) return [];
    // Keep only valid items that still exist in the catalog
    return raw.filter(item =>
      item && PRODUCTS.some(p => p.id === item.id) &&
      Number.isInteger(item.qty) && item.qty > 0
    ).map(item => ({ id: item.id, qty: item.qty }));
  } catch (err) {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch (err) {
    /* Storage unavailable (private mode, etc.): cart still works this session */
  }
}

/* ---------- 3. Helpers ---------- */
const $ = (selector) => document.querySelector(selector);

const peso = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0
});
const formatPrice = (n) => peso.format(n);

const getProduct = (id) => PRODUCTS.find(p => p.id === id);
const cartCount = () => cart.reduce((sum, item) => sum + item.qty, 0);
const cartTotal = () => cart.reduce((sum, item) => sum + getProduct(item.id).price * item.qty, 0);

let toastTimer;
function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

/* ---------- 4. Render: catalog ---------- */
function renderProducts() {
  const grid = $("#product-grid");
  grid.innerHTML = PRODUCTS.map(p => `
    <article class="card">
      <figure class="card-media">
        <img src="${p.image}" alt="${p.alt}" width="800" height="1000" loading="lazy">
      </figure>
      <div class="card-body">
        <h3>${p.name}</h3>
        <p>${p.description}</p>
        <div class="card-foot">
          <span class="price">${formatPrice(p.price)}</span>
          <button type="button" class="btn btn-primary" data-add="${p.id}" aria-label="Add ${p.name} to cart">Add to Cart</button>
        </div>
      </div>
    </article>
  `).join("");
}

/* ---------- 5. Cart CRUD ---------- */

// CREATE: add a product, or increase quantity if it is already in the cart
function addToCart(id) {
  const existing = cart.find(item => item.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id, qty: 1 });
  }
  saveCart();
  renderCart(true);
  showToast(`${getProduct(id).name} added to your cart`);
}

// UPDATE: change quantity by +1 / -1; remove the item when it reaches zero
function changeQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    removeFromCart(id);
    return;
  }
  saveCart();
  renderCart();
}

// DELETE: remove a product regardless of its quantity
function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  saveCart();
  renderCart();
}

// READ: draw the cart drawer, counter, and totals
function renderCart(bump = false) {
  const list = $("#cart-list");
  const empty = $("#cart-empty");
  const checkoutBtn = $("#checkout-btn");

  list.innerHTML = cart.map(item => {
    const p = getProduct(item.id);
    return `
      <li class="cart-item">
        <img src="${p.image}" alt="${p.alt}" width="84" height="105">
        <div>
          <h3>${p.name}</h3>
          <div class="unit">${formatPrice(p.price)} each</div>
          <div class="qty" role="group" aria-label="Quantity for ${p.name}">
            <button type="button" data-dec="${p.id}" aria-label="Decrease quantity of ${p.name}">&minus;</button>
            <span aria-live="polite">${item.qty}</span>
            <button type="button" data-inc="${p.id}" aria-label="Increase quantity of ${p.name}">+</button>
          </div>
          <div class="subtotal">${formatPrice(p.price * item.qty)}</div>
        </div>
        <button type="button" class="remove-btn" data-remove="${p.id}" aria-label="Remove ${p.name} from cart">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a1 1 0 0 0 1 .9h8a1 1 0 0 0 1-.9L18 7M9 7V4.5h6V7"/>
          </svg>
        </button>
      </li>`;
  }).join("");

  const isEmpty = cart.length === 0;
  empty.hidden = !isEmpty;
  checkoutBtn.disabled = isEmpty;           // checkout blocked when cart is empty

  $("#cart-total").textContent = formatPrice(cartTotal());

  const counter = $("#cart-count");
  counter.textContent = cartCount();
  if (bump) {
    counter.classList.remove("bump");
    void counter.offsetWidth;               // restart the animation
    counter.classList.add("bump");
  }
}

/* ---------- 6. Drawer + modal open/close ---------- */
let lastFocus = null;

function lockScroll(lock) {
  document.body.classList.toggle("no-scroll", lock);
}

function openCart() {
  lastFocus = document.activeElement;
  $("#overlay").hidden = false;
  const drawer = $("#cart-drawer");
  drawer.classList.add("is-open");
  drawer.setAttribute("aria-hidden", "false");
  lockScroll(true);
  $("#cart-close").focus();
}

function closeCart() {
  $("#overlay").hidden = true;
  const drawer = $("#cart-drawer");
  drawer.classList.remove("is-open");
  drawer.setAttribute("aria-hidden", "true");
  lockScroll(false);
  if (lastFocus) lastFocus.focus();
}

function openCheckout() {
  if (cart.length === 0) {                  // guard: no checkout with an empty cart
    showToast("Your cart is empty. Add a bouquet first.");
    return;
  }
  if (REQUIRE_LOGIN && !currentUser) {      // guests must log in before ordering
    pendingAction = openCheckout;
    openAuth("login", "Please log in or sign up to place your order.");
    return;
  }
  closeCartSilently();
  resetCheckoutForm();
  if (currentUser) {                        // save the customer some typing
    $("#co-name").value = currentUser.name;
    $("#co-email").value = currentUser.email;
  }
  renderCheckoutSummary();
  $("#checkout-view").hidden = false;
  $("#confirmation").hidden = true;
  $("#checkout-modal").hidden = false;
  lockScroll(true);
  $("#co-name").focus();
}

// Close the drawer without restoring focus/scroll (used when moving to checkout)
function closeCartSilently() {
  $("#overlay").hidden = true;
  const drawer = $("#cart-drawer");
  drawer.classList.remove("is-open");
  drawer.setAttribute("aria-hidden", "true");
}

function closeCheckout() {
  $("#checkout-modal").hidden = true;
  lockScroll(false);
  if (lastFocus) lastFocus.focus();
}

/* ---------- 7. Checkout validation + confirmation ---------- */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function renderCheckoutSummary() {
  $("#checkout-items").innerHTML = cart.map(item => {
    const p = getProduct(item.id);
    return `
      <li class="summary-line">
        <span>${p.name}<small>${item.qty} × ${formatPrice(p.price)}</small></span>
        <span>${formatPrice(p.price * item.qty)}</span>
      </li>`;
  }).join("");
  $("#checkout-total").textContent = formatPrice(cartTotal());
}

function setError(inputId, message) {
  const input = $("#" + inputId);
  const error = $("#" + inputId + "-error");
  error.textContent = message;
  if (input) input.setAttribute("aria-invalid", message ? "true" : "false");
}

function clearErrors(ids) {
  ids.forEach(id => setError(id, ""));
}

function resetCheckoutForm() {
  $("#checkout-form").reset();
  clearErrors(["co-name", "co-email", "co-phone", "co-address"]);
  $("#co-payment-error").textContent = "";
}

function validateCheckout() {
  const name = $("#co-name").value.trim();
  const email = $("#co-email").value.trim();
  const phone = $("#co-phone").value.trim();
  const address = $("#co-address").value.trim();
  const payment = document.querySelector('input[name="payment"]:checked');
  let firstInvalid = null;

  const fail = (id, msg) => {
    setError(id, msg);
    if (!firstInvalid) firstInvalid = $("#" + id);
  };

  clearErrors(["co-name", "co-email", "co-phone", "co-address"]);
  $("#co-payment-error").textContent = "";

  if (name.length < 2) fail("co-name", "Please enter your full name.");
  if (!email) fail("co-email", "Please enter your email address.");
  else if (!EMAIL_PATTERN.test(email)) fail("co-email", "Enter a valid email, like name@example.com.");
  if (!/^\+?[0-9][0-9\s-]{6,15}$/.test(phone)) fail("co-phone", "Enter a valid contact number, like 0917 123 4567.");
  if (address.length < 10) fail("co-address", "Please enter your full shipping address (street, barangay, city).");
  if (!payment) {
    $("#co-payment-error").textContent = "Please choose a payment method.";
    if (!firstInvalid) firstInvalid = document.querySelector('input[name="payment"]');
  }

  if (firstInvalid) {
    firstInvalid.focus();
    return null;
  }
  return { name, email, phone, address, payment: payment.value };
}

function handleCheckoutSubmit(event) {
  event.preventDefault();

  if (cart.length === 0) {
    showToast("Your cart is empty. Add a bouquet first.");
    closeCheckout();
    return;
  }

  if (REQUIRE_LOGIN && !currentUser) {      // e.g. logged out in another tab
    closeCheckout();
    pendingAction = openCheckout;
    openAuth("login", "Please log in to place your order.");
    return;
  }

  const customer = validateCheckout();
  if (!customer) return;

  // Snapshot the order BEFORE clearing the cart
  const order = {
    number: "FLORA-" + Date.now().toString(36).toUpperCase().slice(-6),
    date: new Date().toISOString(),
    customer,
    lines: cart.map(item => {
      const p = getProduct(item.id);
      return { name: p.name, qty: item.qty, subtotal: p.price * item.qty };
    }),
    total: cartTotal()
  };

  showConfirmation(order);
  if (currentUser) {                        // keep it in the account's order history
    saveOrder(currentUser.email, order);
    renderOrders();
  }

  // Clear the cart after a successful checkout
  cart = [];
  saveCart();
  renderCart();
}

function showConfirmation(order) {
  $("#confirm-name").textContent = order.customer.name;
  $("#confirm-number").textContent = order.number;
  $("#confirm-payment").textContent = order.customer.payment;
  $("#confirm-phone").textContent = order.customer.phone;
  $("#confirm-address").textContent = order.customer.address;
  $("#confirm-total").textContent = formatPrice(order.total);

  $("#confirm-items").innerHTML = order.lines.map(line => `
    <li class="summary-line">
      <span>${line.name}<small>Quantity: ${line.qty}</small></span>
      <span>${formatPrice(line.subtotal)}</span>
    </li>`).join("");

  $("#checkout-view").hidden = true;
  $("#confirmation").hidden = false;
  $("#checkout-modal").querySelector(".modal-card").scrollTop = 0;
  $("#confirm-title").focus();
}

/* ---------- 8. Contact form (simulated send) ---------- */
function handleContactSubmit(event) {
  event.preventDefault();
  const name = $("#contact-name").value.trim();
  const email = $("#contact-email").value.trim();
  const message = $("#contact-message").value.trim();
  const success = $("#contact-success");
  let valid = true;

  success.hidden = true;
  clearErrors(["contact-name", "contact-email", "contact-message"]);

  if (name.length < 2) { setError("contact-name", "Please enter your name."); valid = false; }
  if (!EMAIL_PATTERN.test(email)) { setError("contact-email", "Enter a valid email, like name@example.com."); valid = false; }
  if (message.length < 10) { setError("contact-message", "Please write a message of at least 10 characters."); valid = false; }
  if (!valid) return;

  success.textContent = `Thank you, ${name}. Your message has been received and we’ll reply soon.`;
  success.hidden = false;
  event.target.reset();
}

/* ---------- 8b. Accounts + order history (demo: stored in this browser only) ---------- */
function escapeHTML(str) {
  return String(str).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function readJSON(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value === null || value === undefined ? fallback : value;
  } catch (err) {
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    return false;
  }
}

function randomSalt() {
  const bytes = new Uint8Array(8);
  if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(bytes);
  else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  return Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
}

// Passwords are never stored as plain text: we store a salted SHA-256 hash.
async function hashPassword(password, salt) {
  const text = salt + password;
  if (window.crypto && crypto.subtle) {
    const buffer = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buffer), b => b.toString(16).padStart(2, "0")).join("");
  }
  let h = 5381;                                   // simple fallback for very old browsers
  for (const ch of text) h = ((h << 5) + h + ch.charCodeAt(0)) >>> 0;
  return "x" + h.toString(16);
}

const getUsers = () => readJSON(USERS_KEY, {});

function loadSession() {
  const email = readJSON(SESSION_KEY, null);
  const user = email ? getUsers()[email] : null;
  currentUser = user ? { name: user.name, email: user.email } : null;
}

function updateAuthUI() {
  const loggedIn = Boolean(currentUser);
  $("#greeting").textContent = loggedIn ? `Hi, ${currentUser.name.split(" ")[0]}!` : "Hi, Guest!";
  $("#login-btn").hidden = loggedIn;
  $("#signup-btn").hidden = loggedIn;
  $("#logout-btn").hidden = !loggedIn;
  $("#nav-orders").hidden = !loggedIn;
  $("#orders").hidden = !loggedIn;
  if (loggedIn) renderOrders();
}

function showAuthTab(tab) {
  const isLogin = tab === "login";
  $("#login-form").hidden = !isLogin;
  $("#signup-form").hidden = isLogin;
  $("#tab-login").setAttribute("aria-selected", String(isLogin));
  $("#tab-signup").setAttribute("aria-selected", String(!isLogin));
  $("#auth-title").textContent = isLogin ? "Welcome back" : "Create your account";
  clearErrors(["login-email", "login-password", "su-name", "su-email", "su-password", "su-confirm"]);
}

function openAuth(tab = "login", note = "") {
  lastFocus = document.activeElement;
  closeCartSilently();                         // in case we came from the cart drawer
  showAuthTab(tab);
  const noteEl = $("#auth-note");
  noteEl.textContent = note;
  noteEl.hidden = !note;
  $("#auth-modal").hidden = false;
  lockScroll(true);
  $(tab === "login" ? "#login-email" : "#su-name").focus();
}

function closeAuth(cancelled = false) {
  if (cancelled) pendingAction = null;         // forget what they wanted to do
  $("#auth-modal").hidden = true;
  lockScroll(false);
  if (lastFocus) lastFocus.focus();
}

// Runs after a successful log in or sign up
function finishLogin(message) {
  const action = pendingAction;
  pendingAction = null;
  loadSession();
  closeAuth();
  updateAuthUI();
  showToast(message);
  if (action) action();                        // e.g. add the bouquet they clicked, or open checkout
}

async function handleSignup(event) {
  event.preventDefault();
  const name = $("#su-name").value.trim();
  const email = $("#su-email").value.trim().toLowerCase();
  const password = $("#su-password").value;
  const confirm = $("#su-confirm").value;
  let valid = true;

  clearErrors(["su-name", "su-email", "su-password", "su-confirm"]);
  if (name.length < 2) { setError("su-name", "Please enter your full name."); valid = false; }
  if (!EMAIL_PATTERN.test(email)) { setError("su-email", "Enter a valid email, like name@example.com."); valid = false; }
  if (password.length < 6) { setError("su-password", "Use at least 6 characters."); valid = false; }
  if (confirm !== password) { setError("su-confirm", "The passwords don’t match."); valid = false; }
  if (!valid) return;

  const users = getUsers();
  if (users[email]) {
    setError("su-email", "An account with this email already exists. Try logging in instead.");
    return;
  }

  const salt = randomSalt();
  users[email] = { name, email, salt, hash: await hashPassword(password, salt) };
  if (!writeJSON(USERS_KEY, users)) {
    setError("su-email", "Couldn’t save your account. Check that browser storage is allowed.");
    return;
  }
  writeJSON(SESSION_KEY, email);
  finishLogin(`Welcome to FLORA, ${name.split(" ")[0]}!`);
}

async function handleLogin(event) {
  event.preventDefault();
  const email = $("#login-email").value.trim().toLowerCase();
  const password = $("#login-password").value;
  let valid = true;

  clearErrors(["login-email", "login-password"]);
  if (!email) { setError("login-email", "Please enter your email address."); valid = false; }
  if (!password) { setError("login-password", "Please enter your password."); valid = false; }
  if (!valid) return;

  const user = getUsers()[email];
  if (!user || (await hashPassword(password, user.salt)) !== user.hash) {
    setError("login-password", "Incorrect email or password. If you’re new, use Sign up.");
    return;
  }
  writeJSON(SESSION_KEY, email);
  event.target.reset();
  finishLogin(`Welcome back, ${user.name.split(" ")[0]}!`);
}

function handleLogout() {
  try { localStorage.removeItem(SESSION_KEY); } catch (err) { /* ignore */ }
  currentUser = null;
  updateAuthUI();
  showToast("You have been logged out");
}

// Order history, saved per account
function saveOrder(email, order) {
  const all = readJSON(ORDERS_KEY, {});
  (all[email] = all[email] || []).unshift(order);   // newest first
  writeJSON(ORDERS_KEY, all);
}

function renderOrders() {
  const list = $("#orders-list");
  const orders = currentUser ? (readJSON(ORDERS_KEY, {})[currentUser.email] || []) : [];

  if (orders.length === 0) {
    list.innerHTML = `<p class="orders-empty">No orders yet. Your completed orders will appear here.</p>`;
    return;
  }

  list.innerHTML = orders.map(o => `
    <article class="order-card">
      <header>
        <div>
          <h3>${escapeHTML(o.number)}</h3>
          <span class="order-date">${new Date(o.date).toLocaleDateString("en-PH", { year: "numeric", month: "long", day: "numeric" })}</span>
        </div>
        <strong>${formatPrice(o.total)}</strong>
      </header>
      <ul>
        ${o.lines.map(l => `<li><span>${escapeHTML(l.name)} × ${l.qty}</span><span>${formatPrice(l.subtotal)}</span></li>`).join("")}
      </ul>
      <p class="order-meta">Payment: ${escapeHTML(o.customer.payment)}<br>Delivery address: ${escapeHTML(o.customer.address)}</p>
    </article>`).join("");
}

/* ---------- 9. Navigation + init ---------- */
function setupNav() {
  const header = $("#site-header");
  const links = $("#nav-links");
  const menuBtn = $("#menu-toggle");

  // Add a hairline under the sticky header once the page scrolls
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  function setMenu(open) {
    links.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  menuBtn.addEventListener("click", () => setMenu(!links.classList.contains("is-open")));
  links.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
}

function setupEvents() {
  // Add to Cart buttons (event delegation on the grid)
  $("#product-grid").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-add]");
    if (!btn) return;
    const id = btn.dataset.add;
    if (REQUIRE_LOGIN && !currentUser) {    // guests are asked to log in first
      pendingAction = () => addToCart(id);
      openAuth("login", "Please log in or sign up to add bouquets to your cart.");
      return;
    }
    addToCart(id);
  });

  // +, -, and remove buttons inside the cart (event delegation)
  $("#cart-list").addEventListener("click", (e) => {
    const inc = e.target.closest("[data-inc]");
    const dec = e.target.closest("[data-dec]");
    const rem = e.target.closest("[data-remove]");
    if (inc) changeQty(inc.dataset.inc, 1);
    else if (dec) changeQty(dec.dataset.dec, -1);
    else if (rem) removeFromCart(rem.dataset.remove);
  });

  // Cart open/close
  $("#cart-toggle").addEventListener("click", openCart);
  $("#cart-close").addEventListener("click", closeCart);
  $("#overlay").addEventListener("click", closeCart);
  $("#empty-browse").addEventListener("click", () => {
    closeCart();
    $("#shop").scrollIntoView({ behavior: "smooth" });
  });

  // Checkout
  $("#checkout-btn").addEventListener("click", openCheckout);
  $("#checkout-close").addEventListener("click", closeCheckout);
  $("#checkout-modal").addEventListener("click", (e) => {
    if (e.target.id === "checkout-modal") closeCheckout();
  });
  $("#checkout-form").addEventListener("submit", handleCheckoutSubmit);
  $("#confirm-done").addEventListener("click", () => {
    closeCheckout();
    $("#shop").scrollIntoView({ behavior: "smooth" });
  });

  // Clear a field's error as soon as the customer edits it
  ["co-name", "co-email", "co-phone", "co-address"].forEach(id => {
    $("#" + id).addEventListener("input", () => setError(id, ""));
  });
  document.querySelectorAll('input[name="payment"]').forEach(r => {
    r.addEventListener("change", () => { $("#co-payment-error").textContent = ""; });
  });

  // Contact form
  $("#contact-form").addEventListener("submit", handleContactSubmit);

  // Log in / sign up
  $("#login-btn").addEventListener("click", () => openAuth("login"));
  $("#signup-btn").addEventListener("click", () => openAuth("signup"));
  $("#logout-btn").addEventListener("click", handleLogout);
  $("#auth-close").addEventListener("click", () => closeAuth(true));
  $("#auth-modal").addEventListener("click", (e) => {
    if (e.target.id === "auth-modal") closeAuth(true);
  });
  document.querySelectorAll("[data-auth-tab]").forEach(tab => {
    tab.addEventListener("click", () => showAuthTab(tab.dataset.authTab));
  });
  $("#login-form").addEventListener("submit", handleLogin);
  $("#signup-form").addEventListener("submit", handleSignup);
  ["login-email", "login-password", "su-name", "su-email", "su-password", "su-confirm"].forEach(id => {
    $("#" + id).addEventListener("input", () => setError(id, ""));
  });

  // Escape closes whichever panel is open
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!$("#auth-modal").hidden) closeAuth(true);
    else if (!$("#checkout-modal").hidden) closeCheckout();
    else if ($("#cart-drawer").classList.contains("is-open")) closeCart();
  });

  // Keep the cart in sync if it changes in another browser tab
  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEY) {
      cart = loadCart();
      renderCart();
    }
    if (e.key === SESSION_KEY) {            // logged in or out in another tab
      loadSession();
      updateAuthUI();
    }
  });
}

function init() {
  renderProducts();
  loadSession();           // restores the logged-in account, if any
  updateAuthUI();
  renderCart();            // restores the saved cart from localStorage
  setupNav();
  setupEvents();
  $("#year").textContent = new Date().getFullYear();
}

document.addEventListener("DOMContentLoaded", init);
