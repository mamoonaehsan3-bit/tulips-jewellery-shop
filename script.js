// ===== State =====
let activeCategory = "All";
let searchTerm = "";
let sortBy = "featured";
let cart = loadCart();

const $ = id => document.getElementById(id);
const formatPrice = n => "Rs. " + n.toLocaleString("en-PK");
const findProduct = id => PRODUCTS.find(p => p.id === id);

// Shows the photo if one is set, otherwise the emoji placeholder
function visual(p) {
  return p.image ? `<img src="${p.image}" alt="${p.name}" loading="lazy">` : p.emoji;
}

// ===== Categories =====
function renderCategories() {
  const cats = ["All", ...new Set(PRODUCTS.map(p => p.category))];
  $("categories").innerHTML = cats.map(c =>
    `<button class="cat ${c === activeCategory ? "active" : ""}" data-cat="${c}">${c}</button>`
  ).join("");
}
$("categories").addEventListener("click", e => {
  const btn = e.target.closest(".cat");
  if (!btn) return;
  activeCategory = btn.dataset.cat;
  renderCategories();
  renderProducts();
});

// ===== Products =====
function renderProducts() {
  let list = PRODUCTS.filter(p =>
    (activeCategory === "All" || p.category === activeCategory) &&
    p.name.toLowerCase().includes(searchTerm)
  );
  if (sortBy === "low") list = [...list].sort((a, b) => a.price - b.price);
  if (sortBy === "high") list = [...list].sort((a, b) => b.price - a.price);

  $("emptyMsg").hidden = list.length > 0;
  $("products").innerHTML = list.map(p => `
    <article class="product">
      <div class="thumb" style="background:${p.tone}" data-view="${p.id}">
        ${p.badge ? `<span class="badge">${p.badge}</span>` : ""}
        ${visual(p)}
      </div>
      <div class="info">
        <span class="cat-name">${p.category}</span>
        <h3>${p.name}</h3>
        <p class="price">${formatPrice(p.price)}${p.oldPrice ? `<s>${formatPrice(p.oldPrice)}</s>` : ""}</p>
        <button class="add-btn" data-add="${p.id}">Add to cart</button>
      </div>
    </article>
  `).join("");
}

$("products").addEventListener("click", e => {
  const add = e.target.closest("[data-add]");
  const view = e.target.closest("[data-view]");
  if (add) addToCart(+add.dataset.add);
  if (view) openModal(+view.dataset.view);
});
$("searchInput").addEventListener("input", e => { searchTerm = e.target.value.trim().toLowerCase(); renderProducts(); });
$("sortSelect").addEventListener("change", e => { sortBy = e.target.value; renderProducts(); });

// ===== Quick view modal =====
let modalQty = 1;
function openModal(id) {
  const p = findProduct(id);
  modalQty = 1;
  $("modalBody").innerHTML = `
    <div class="thumb" style="background:${p.tone}">${visual(p)}</div>
    <div class="details">
      <span class="cat-name">${p.category}</span>
      <h2>${p.name}</h2>
      <p class="price">${formatPrice(p.price)}${p.oldPrice ? `<s>${formatPrice(p.oldPrice)}</s>` : ""}</p>
      <p>${p.desc}</p>
      <div class="qty">
        <button data-mq="-1" aria-label="Less">−</button><span id="modalQty">1</span><button data-mq="1" aria-label="More">+</button>
      </div>
      <button class="btn" data-modal-add="${p.id}">Add to cart</button>
    </div>`;
  $("productModal").showModal();
}
$("productModal").addEventListener("click", e => {
  if (e.target === $("productModal") || e.target.closest("[data-close]")) return $("productModal").close();
  const mq = e.target.closest("[data-mq]");
  if (mq) { modalQty = Math.max(1, modalQty + +mq.dataset.mq); $("modalQty").textContent = modalQty; }
  const add = e.target.closest("[data-modal-add]");
  if (add) { addToCart(+add.dataset.modalAdd, modalQty); $("productModal").close(); }
});

// ===== Cart =====
function loadCart() {
  try { return JSON.parse(localStorage.getItem("tulips-cart")) || []; } catch { return []; }
}
function saveCart() {
  try { localStorage.setItem("tulips-cart", JSON.stringify(cart)); } catch {}
}
function addToCart(id, qty = 1) {
  const item = cart.find(i => i.id === id);
  if (item) item.qty += qty; else cart.push({ id, qty });
  saveCart(); renderCart();
  showToast(`${findProduct(id).name} added to cart 🛍️`);
  $("cartCount").classList.remove("bump"); void $("cartCount").offsetWidth; $("cartCount").classList.add("bump");
}
function changeQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(i => i.id !== id);
  saveCart(); renderCart();
}
function cartTotal() {
  return cart.reduce((sum, i) => sum + findProduct(i.id).price * i.qty, 0);
}
function renderCart() {
  $("cartCount").textContent = cart.reduce((n, i) => n + i.qty, 0);
  $("cartTotal").textContent = formatPrice(cartTotal());
  if (!cart.length) {
    $("cartItems").innerHTML = `<li class="cart-empty">Your cart is empty 🌷</li>`;
    return;
  }
  $("cartItems").innerHTML = cart.map(i => {
    const p = findProduct(i.id);
    return `
      <li class="cart-item">
        <div class="mini" style="background:${p.tone}">${visual(p)}</div>
        <div>
          <h4>${p.name}</h4>
          <span class="price">${formatPrice(p.price * i.qty)}</span>
          <div class="qty"><button data-q="-1" data-id="${p.id}">−</button>${i.qty}<button data-q="1" data-id="${p.id}">+</button></div>
        </div>
        <button class="remove" data-remove="${p.id}" aria-label="Remove">🗑</button>
      </li>`;
  }).join("");
}
$("cartItems").addEventListener("click", e => {
  const q = e.target.closest("[data-q]");
  const r = e.target.closest("[data-remove]");
  if (q) changeQty(+q.dataset.id, +q.dataset.q);
  if (r) { cart = cart.filter(i => i.id !== +r.dataset.remove); saveCart(); renderCart(); }
});
$("clearCart").addEventListener("click", () => { cart = []; saveCart(); renderCart(); });

// Open / close drawer
const openCart = () => { $("cart").classList.add("open"); $("overlay").classList.add("show"); };
const closeCart = () => { $("cart").classList.remove("open"); $("overlay").classList.remove("show"); };
$("cartBtn").addEventListener("click", openCart);
$("closeCart").addEventListener("click", closeCart);
$("overlay").addEventListener("click", closeCart);
document.addEventListener("keydown", e => { if (e.key === "Escape") closeCart(); });

// ===== WhatsApp checkout =====
$("checkoutBtn").addEventListener("click", () => {
  if (!cart.length) return showToast("Your cart is empty");
  const lines = cart.map(i => {
    const p = findProduct(i.id);
    return `• ${p.name} × ${i.qty} = ${formatPrice(p.price * i.qty)}`;
  });
  const message = `Assalam o Alaikum Tulips! I'd like to order:\n\n${lines.join("\n")}\n\nTotal: ${formatPrice(cartTotal())}\n\nName:\nAddress:\nCity:`;
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, "_blank");
});

// ===== Toast =====
let toastTimer;
function showToast(text) {
  $("toast").textContent = text;
  $("toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("toast").classList.remove("show"), 2200);
}

// ===== Start =====
$("year").textContent = new Date().getFullYear();
renderCategories();
renderProducts();
renderCart();
