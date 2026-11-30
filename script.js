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
   8. Contact form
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
  closeCartSilently();
  resetCheckoutForm();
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
  clearErrors(["co-name", "co-email", "co-address"]);
  $("#co-payment-error").textContent = "";
}

function validateCheckout() {
  const name = $("#co-name").value.trim();
  const email = $("#co-email").value.trim();
  const address = $("#co-address").value.trim();
  const payment = document.querySelector('input[name="payment"]:checked');
  let firstInvalid = null;

  const fail = (id, msg) => {
    setError(id, msg);
    if (!firstInvalid) firstInvalid = $("#" + id);
  };

  clearErrors(["co-name", "co-email", "co-address"]);
  $("#co-payment-error").textContent = "";

  if (name.length < 2) fail("co-name", "Please enter your full name.");
  if (!email) fail("co-email", "Please enter your email address.");
  else if (!EMAIL_PATTERN.test(email)) fail("co-email", "Enter a valid email, like name@example.com.");
  if (address.length < 10) fail("co-address", "Please enter your full shipping address (street, barangay, city).");
  if (!payment) {
    $("#co-payment-error").textContent = "Please choose a payment method.";
    if (!firstInvalid) firstInvalid = document.querySelector('input[name="payment"]');
  }

  if (firstInvalid) {
    firstInvalid.focus();
    return null;
  }
  return { name, email, address, payment: payment.value };
}

function handleCheckoutSubmit(event) {
  event.preventDefault();

  if (cart.length === 0) {
    showToast("Your cart is empty. Add a bouquet first.");
    closeCheckout();
    return;
  }

  const customer = validateCheckout();
  if (!customer) return;

  // Snapshot the order BEFORE clearing the cart
  const order = {
    number: "FLORA-" + Date.now().toString(36).toUpperCase().slice(-6),
    customer,
    lines: cart.map(item => {
      const p = getProduct(item.id);
      return { name: p.name, qty: item.qty, subtotal: p.price * item.qty };
    }),
    total: cartTotal()
  };

  showConfirmation(order);

  // Clear the cart after a successful checkout
  cart = [];
  saveCart();
  renderCart();
}

function showConfirmation(order) {
  $("#confirm-name").textContent = order.customer.name;
  $("#confirm-number").textContent = order.number;
  $("#confirm-payment").textContent = order.customer.payment;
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
    if (btn) addToCart(btn.dataset.add);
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
  ["co-name", "co-email", "co-address"].forEach(id => {
    $("#" + id).addEventListener("input", () => setError(id, ""));
  });
  document.querySelectorAll('input[name="payment"]').forEach(r => {
    r.addEventListener("change", () => { $("#co-payment-error").textContent = ""; });
  });

  // Contact form
  $("#contact-form").addEventListener("submit", handleContactSubmit);

  // Escape closes whichever panel is open
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (!$("#checkout-modal").hidden) closeCheckout();
    else if ($("#cart-drawer").classList.contains("is-open")) closeCart();
  });

  // Keep the cart in sync if it changes in another browser tab
  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEY) {
      cart = loadCart();
      renderCart();
    }
  });
}

function init() {
  renderProducts();
  renderCart();            // restores the saved cart from localStorage
  setupNav();
  setupEvents();
  $("#year").textContent = new Date().getFullYear();
}

document.addEventListener("DOMContentLoaded", init);
