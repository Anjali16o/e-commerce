import { PRODUCTS, CATEGORIES, PROMOS, imgUrl } from "./data.js";

/* ===================== State ===================== */
const LS = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
};

const state = {
  theme: LS.get("lumen.theme", "light"),
  users: LS.get("lumen.users", []),
  session: LS.get("lumen.session", null),
  cart: LS.get("lumen.cart", []),
  wishlist: LS.get("lumen.wishlist", []),
  orders: LS.get("lumen.orders", []),
  notifications: LS.get("lumen.notifications", [
    { id: 1, t: "Welcome to Lumen", m: "Use code WELCOME10 for 10% off.", time: "just now", ico: "✨" },
    { id: 2, t: "New collection", m: "Halo lighting just dropped.", time: "2h", ico: "💡" },
  ]),
  settings: LS.get("lumen.settings", { newsletter: true, motion: true }),
  recentlyViewed: LS.get("lumen.recent", []),
  promo: null,
};

const save = () => {
  LS.set("lumen.theme", state.theme);
  LS.set("lumen.users", state.users);
  LS.set("lumen.session", state.session);
  LS.set("lumen.cart", state.cart);
  LS.set("lumen.wishlist", state.wishlist);
  LS.set("lumen.orders", state.orders);
  LS.set("lumen.notifications", state.notifications);
  LS.set("lumen.settings", state.settings);
  LS.set("lumen.recent", state.recentlyViewed);
};

/* ===================== Helpers ===================== */
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));
const money = (n) => "$" + n.toFixed(2);
const escape = (s="") => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const byId = (id) => PRODUCTS.find(p => p.id === id);

const toast = (msg, type="") => {
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.textContent = msg;
  $("#toasts").appendChild(el);
  setTimeout(() => { el.style.opacity = "0"; el.style.transform = "translateY(20px)"; el.style.transition = "all .4s"; }, 2400);
  setTimeout(() => el.remove(), 2900);
};

const modal = ({ title, message, icon = "✓", cta = "Continue", onClose, autoClose = 0 }) => {
  const root = $("#modal-root");
  root.innerHTML = `
    <div class="modal" id="m">
      <div class="modal-card">
        <div class="icon">${icon}</div>
        <h3>${escape(title)}</h3>
        <p>${escape(message)}</p>
        <button class="btn block" id="m-ok">${escape(cta)}</button>
      </div>
    </div>`;
  const close = () => { root.innerHTML = ""; onClose?.(); };
  $("#m-ok").onclick = close;
  $("#m").onclick = (e) => { if (e.target.id === "m") close(); };
  if (autoClose) setTimeout(close, autoClose);
};

const confetti = () => {
  const c = document.createElement("div");
  c.className = "confetti";
  const colors = ["#c6a26b","#1f2937","#7be0a8","#f3f0ea","#d6b27c"];
  for (let i=0;i<80;i++){
    const s = document.createElement("span");
    s.style.left = Math.random()*100 + "vw";
    s.style.background = colors[i%colors.length];
    s.style.animationDelay = (Math.random()*.6) + "s";
    s.style.transform = `rotate(${Math.random()*360}deg)`;
    c.appendChild(s);
  }
  document.body.appendChild(c);
  setTimeout(() => c.remove(), 3000);
};

/* ===================== Theme ===================== */
const applyTheme = () => {
  document.documentElement.setAttribute("data-theme", state.theme);
};
$("#btn-theme").onclick = () => {
  state.theme = state.theme === "dark" ? "light" : "dark";
  save(); applyTheme();
};

/* ===================== Badges ===================== */
const updateBadges = () => {
  const c = state.cart.reduce((s,i) => s+i.qty, 0);
  const w = state.wishlist.length;
  const n = state.notifications.length;
  const setB = (sel, v) => { const el = $(sel); el.hidden = v === 0; el.textContent = v; };
  setB("#cart-badge", c); setB("#wish-badge", w); setB("#notif-badge", n);
  // auth link
  const link = $("#auth-link");
  if (state.session) {
    link.textContent = state.session.name.split(" ")[0];
    link.setAttribute("href", "#/dashboard");
  } else {
    link.textContent = "Sign in";
    link.setAttribute("href", "#/login");
  }
};

/* ===================== Cart ===================== */
const cartTotals = () => {
  const subtotal = state.cart.reduce((s,i) => s + i.price * i.qty, 0);
  const discount = state.promo ? subtotal * state.promo.off : 0;
  const shipping = subtotal === 0 || subtotal > 200 ? 0 : 12;
  const tax = (subtotal - discount) * 0.08;
  const total = subtotal - discount + shipping + tax;
  return { subtotal, discount, shipping, tax, total };
};

const addToCart = (id, qty = 1, opts = {}) => {
  const p = byId(id); if (!p) return;
  const key = `${id}|${opts.color||""}|${opts.size||""}`;
  const existing = state.cart.find(i => i.key === key);
  if (existing) existing.qty += qty;
  else state.cart.push({ key, id, qty, color: opts.color, size: opts.size, name: p.name, price: p.price, img: p.img });
  save(); updateBadges(); renderCartDrawer(); openCart();
  toast(`${p.name} added to bag`, "success");
};

const removeFromCart = (key) => {
  const removed = state.cart.find(i => i.key === key);
  state.cart = state.cart.filter(i => i.key !== key);
  save(); updateBadges(); renderCartDrawer();
  if (removed) {
    toast(`Removed — click to undo`, "");
    const last = $$("#toasts .toast").pop();
    if (last) last.onclick = () => { state.cart.push(removed); save(); updateBadges(); renderCartDrawer(); last.remove(); };
  }
};

const setQty = (key, delta) => {
  const item = state.cart.find(i => i.key === key); if (!item) return;
  item.qty = Math.max(1, item.qty + delta);
  save(); updateBadges(); renderCartDrawer();
};

const toggleWish = (id) => {
  if (state.wishlist.includes(id)) state.wishlist = state.wishlist.filter(x => x !== id);
  else { state.wishlist.push(id); toast("Saved to wishlist", "success"); }
  save(); updateBadges();
  document.querySelectorAll(`[data-wish="${id}"]`).forEach(b => b.classList.toggle("active", state.wishlist.includes(id)));
};

/* ===================== Cart drawer ===================== */
const openCart = () => { $("#cart-drawer").hidden = false; renderCartDrawer(); };
const closeCart = () => { $("#cart-drawer").hidden = true; };
$("#btn-cart").onclick = openCart;
document.addEventListener("click", (e) => { if (e.target.matches("[data-close-cart]")) closeCart(); });

const renderCartDrawer = () => {
  const items = $("#cart-items");
  const foot = $("#cart-foot");
  if (state.cart.length === 0) {
    items.innerHTML = `<div class="empty-state"><div class="ico">🛍️</div><h3 style="font-family:var(--font-display);font-weight:400">Your bag is empty</h3><p class="muted">Add a few quiet things.</p><a class="btn small" href="#/products" data-link onclick="document.getElementById('cart-drawer').hidden=true">Shop products</a></div>`;
    foot.innerHTML = "";
    return;
  }
  items.innerHTML = state.cart.map(i => `
    <div class="cart-row">
      <img src="${imgUrl(i.img, 200)}" alt="${escape(i.name)}" loading="lazy"/>
      <div>
        <h4>${escape(i.name)}</h4>
        <div class="muted" style="font-size:12px">${i.size||""} ${i.color?`· <span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${i.color};vertical-align:middle"></span>`:""}</div>
        <div class="qty" style="margin-top:8px">
          <button data-q="${i.key}" data-d="-1">−</button>
          <span>${i.qty}</span>
          <button data-q="${i.key}" data-d="1">+</button>
        </div>
      </div>
      <div style="text-align:right">
        <div class="price">${money(i.price * i.qty)}</div>
        <button class="ghost-btn small" style="padding:4px 10px;font-size:11px;margin-top:8px" data-rm="${i.key}">Remove</button>
      </div>
    </div>`).join("");
  const t = cartTotals();
  foot.innerHTML = `
    <div class="cart-line"><span>Subtotal</span><span>${money(t.subtotal)}</span></div>
    ${t.discount ? `<div class="cart-line"><span>Discount</span><span>−${money(t.discount)}</span></div>` : ""}
    <div class="cart-line"><span>Shipping</span><span>${t.shipping === 0 ? "Free" : money(t.shipping)}</span></div>
    <div class="cart-line"><span>Tax (8%)</span><span>${money(t.tax)}</span></div>
    <div class="cart-line total"><span>Total</span><span>${money(t.total)}</span></div>
    ${t.subtotal < 200 ? `<div class="muted" style="font-size:12px;margin:8px 0">Spend ${money(200-t.subtotal)} more for free shipping.</div>` : ""}
    <a href="#/checkout" data-link class="btn block" style="margin-top:14px" onclick="document.getElementById('cart-drawer').hidden=true">Checkout</a>
  `;
};

document.addEventListener("click", (e) => {
  const q = e.target.closest("[data-q]"); if (q) setQty(q.dataset.q, parseInt(q.dataset.d));
  const rm = e.target.closest("[data-rm]"); if (rm) removeFromCart(rm.dataset.rm);
});

/* ===================== Search overlay ===================== */
const openSearch = () => {
  $("#search-overlay").hidden = false;
  setTimeout(() => $("#search-input").focus(), 50);
  renderSearchResults("");
};
const closeSearch = () => { $("#search-overlay").hidden = true; $("#search-input").value = ""; };
$("#btn-search").onclick = openSearch;
$("#search-close").onclick = closeSearch;
$("#search-overlay").addEventListener("click", e => { if (e.target.id === "search-overlay") closeSearch(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") { closeSearch(); $("#notif-panel").hidden = true; } });

const renderSearchResults = (q) => {
  q = q.toLowerCase().trim();
  const results = (q ? PRODUCTS.filter(p => p.name.toLowerCase().includes(q) || p.cat.includes(q)) : PRODUCTS.slice(0,6));
  $("#search-results").innerHTML = results.map(p => `
    <a class="search-result" href="#/product/${p.id}" data-link onclick="document.getElementById('search-overlay').hidden=true">
      <img src="${imgUrl(p.img, 200)}" alt=""/>
      <div><div style="font-weight:500">${escape(p.name)}</div><div class="muted" style="font-size:12px;text-transform:uppercase;letter-spacing:.1em">${p.cat}</div></div>
      <div class="price">${money(p.price)}</div>
    </a>`).join("");
};
$("#search-input").addEventListener("input", e => renderSearchResults(e.target.value));

/* ===================== Notification panel ===================== */
$("#btn-notif").onclick = (e) => { e.stopPropagation(); $("#notif-panel").hidden = !$("#notif-panel").hidden; renderNotif(); };
document.addEventListener("click", (e) => { if (!$("#notif-panel").hidden && !$("#notif-panel").contains(e.target) && e.target.id !== "btn-notif") $("#notif-panel").hidden = true; });
$("#notif-clear").onclick = () => { state.notifications = []; save(); updateBadges(); renderNotif(); };

const renderNotif = () => {
  const list = $("#notif-list");
  if (state.notifications.length === 0) {
    list.innerHTML = `<div class="empty-state"><div class="ico">🔔</div><p class="muted">All caught up.</p></div>`;
    return;
  }
  list.innerHTML = state.notifications.map(n => `
    <div class="notif-item">
      <div class="ico">${n.ico}</div>
      <div><strong style="font-size:14px;display:block">${escape(n.t)}</strong><span style="font-size:13px;color:var(--ink-2)">${escape(n.m)}</span><small style="display:block;margin-top:4px">${n.time}</small></div>
    </div>`).join("");
};

/* ===================== Router ===================== */
const routes = {
  "/":               renderHome,
  "/products":       renderProducts,
  "/categories":     renderCategories,
  "/cart":           renderCartPage,
  "/checkout":       renderCheckout,
  "/wishlist":       renderWishlist,
  "/login":          renderLogin,
  "/signup":         renderSignup,
  "/dashboard":      renderDashboard,
  "/profile":        renderProfile,
  "/orders":         renderOrders,
  "/notifications":  renderNotifPage,
  "/settings":       renderSettings,
  "/about":          renderAbout,
  "/contact":        renderContact,
  "/faq":            renderFaq,
};

const navigate = () => {
  const hash = location.hash.replace(/^#/, "") || "/";
  const [path, ...rest] = hash.split("/").filter(Boolean);
  let render, params;
  const full = "/" + (path || "");
  if (path === "product") { render = renderProductDetail; params = { id: rest[0] }; }
  else if (path === "category") { render = renderCategoryDetail; params = { slug: rest[0] }; }
  else if (path === "order") { render = renderOrderDetail; params = { id: rest[0] }; }
  else render = routes[full] || renderNotFound;
  $("#view").innerHTML = "";
  render(params || {});
  window.scrollTo({ top: 0, behavior: "instant" });
  // Mark active nav
  $$(".nav-links a").forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#"+full));
  observeReveal();
};

window.addEventListener("hashchange", navigate);

/* ===================== Reveal animation ===================== */
let io;
const observeReveal = () => {
  io?.disconnect();
  io = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .08 });
  $$(".reveal, [data-anim]").forEach(el => io.observe(el));
};

/* ===================== Product card ===================== */
const card = (p) => `
  <article class="product-card" data-anim>
    <div class="product-media">
      <a href="#/product/${p.id}" data-link><img src="${imgUrl(p.img, 600)}" alt="${escape(p.name)}" loading="lazy"/></a>
      ${p.old ? `<span class="product-tag discount">−${Math.round((1-p.price/p.old)*100)}%</span>` : `<span class="product-tag">${p.cat}</span>`}
      <div class="product-actions">
        <button data-wish="${p.id}" class="${state.wishlist.includes(p.id)?'active':''}" aria-label="Wishlist" title="Wishlist">
          <svg viewBox="0 0 24 24"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 1 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z"/></svg>
        </button>
        <button data-quick="${p.id}" aria-label="Quick view" title="Quick view">
          <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/></svg>
        </button>
      </div>
      <button class="product-bottom-add" data-add="${p.id}">Add to bag — ${money(p.price)}</button>
    </div>
    <div class="product-info">
      <div>
        <div class="cat">${p.cat}</div>
        <h3>${escape(p.name)}</h3>
        <div class="rating"><span class="star">★</span> ${p.rating} · ${p.stock} in stock</div>
      </div>
      <div class="price">${p.old?`<span class="strike">${money(p.old)}</span>`:""}${money(p.price)}</div>
    </div>
  </article>`;

document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-add]"); if (a) { e.preventDefault(); addToCart(a.dataset.add); }
  const w = e.target.closest("[data-wish]"); if (w) { e.preventDefault(); toggleWish(w.dataset.wish); }
  const qv = e.target.closest("[data-quick]"); if (qv) { e.preventDefault(); location.hash = "#/product/" + qv.dataset.quick; }
});

/* ===================== Pages ===================== */
function renderHome() {
  const v = $("#view");
  const featured = PRODUCTS.slice(0, 8);
  const banners = [
    { t: "Autumn collection", h: "Quiet objects, warm light.", img: PRODUCTS[6].img },
    { t: "Sound, refined", h: "The new Aura is here.", img: PRODUCTS[0].img },
    { t: "Made to last", h: "Furniture in solid walnut.", img: PRODUCTS[8].img },
  ];
  v.innerHTML = `
    <section class="hero">
      <div class="hero-grid">
        <div>
          <span class="hero-eyebrow"><span class="dot"></span> New · Autumn 2026</span>
          <h1 class="hero-title">
            <span class="word" style="animation-delay:.05s">Designed</span>
            <span class="word" style="animation-delay:.15s">for</span>
            <span class="word" style="animation-delay:.25s">the</span><br/>
            <span class="word" style="animation-delay:.35s"><em>quiet life</em>.</span>
          </h1>
          <p class="hero-sub">A curated catalog of premium objects — audio, lighting, furniture and rituals — for people who notice details.</p>
          <div class="hero-cta">
            <a href="#/products" data-link class="btn">Shop the collection</a>
            <a href="#/about" data-link class="btn secondary">Our story</a>
          </div>
          <div class="hero-meta">
            <div><strong>20+</strong><span>products</span></div>
            <div><strong>4.8★</strong><span>average rating</span></div>
            <div><strong>30d</strong><span>free returns</span></div>
          </div>
          <div class="cat-strip">
            ${CATEGORIES.map(c => `<a class="cat-chip" href="#/category/${c.slug}" data-link>${c.name}</a>`).join("")}
          </div>
        </div>
        <div class="hero-stage" id="hero-stage">
          <div class="hero-card main"><img src="${imgUrl(PRODUCTS[0].img, 1000)}" alt=""/></div>
          <div class="hero-card alt"><img src="${imgUrl(PRODUCTS[6].img, 600)}" alt=""/></div>
          <div class="hero-card tag"><strong>${PRODUCTS[0].name}</strong><span>${money(PRODUCTS[0].price)} · New release</span></div>
        </div>
      </div>
      <div class="hero-scroll">Scroll</div>
    </section>

    <section class="banner reveal">
      <div class="banner-inner">
        <div class="banner-slides" id="banner-slides">
          ${banners.map((b,i) => `<div class="banner-slide ${i===0?'active':''}"><img src="${imgUrl(b.img,1600)}" alt=""/></div>`).join("")}
        </div>
        <div class="banner-dots" id="banner-dots">${banners.map((_,i) => `<span class="${i===0?'active':''}"></span>`).join("")}</div>
        <div class="banner-content">
          <span class="eyebrow" id="b-tag">${banners[0].t}</span>
          <h2 id="b-title">${banners[0].h}</h2>
          <a href="#/products" data-link class="btn accent" style="margin-top:8px">Explore</a>
        </div>
      </div>
    </section>

    <section class="section reveal">
      <div class="section-head">
        <div><span class="eyebrow">Featured</span><h2>Quiet favorites</h2></div>
        <a href="#/products" data-link class="ghost-btn">View all →</a>
      </div>
      <div class="product-grid">${featured.map(card).join("")}</div>
    </section>

    <section class="section reveal">
      <div class="section-head">
        <div><span class="eyebrow">By category</span><h2>Find your shape</h2></div>
      </div>
      <div class="product-grid">
        ${CATEGORIES.map(c => `
          <a href="#/category/${c.slug}" data-link class="product-card" data-anim>
            <div class="product-media"><img src="${imgUrl(c.img, 600)}" alt=""/></div>
            <div class="product-info"><div><div class="cat">${PRODUCTS.filter(p=>p.cat===c.slug).length} items</div><h3>${c.name}</h3></div><span class="muted">→</span></div>
          </a>`).join("")}
      </div>
    </section>
  `;

  // Hero parallax
  const stage = $("#hero-stage");
  if (stage) {
    stage.addEventListener("mousemove", (e) => {
      const r = stage.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5;
      const y = (e.clientY - r.top) / r.height - .5;
      stage.querySelector(".hero-card.main").style.transform = `translate3d(${x*-10}px, ${y*-10}px, 0)`;
      stage.querySelector(".hero-card.alt").style.transform = `translate3d(${x*20}px, ${y*20}px, 0) rotate(2deg)`;
    });
    stage.addEventListener("mouseleave", () => {
      stage.querySelector(".hero-card.main").style.transform = "";
      stage.querySelector(".hero-card.alt").style.transform = "rotate(2deg)";
    });
  }

  // Banner rotator
  let bi = 0;
  const rotate = setInterval(() => {
    bi = (bi + 1) % banners.length;
    $$("#banner-slides .banner-slide").forEach((s,i) => s.classList.toggle("active", i===bi));
    $$("#banner-dots span").forEach((s,i) => s.classList.toggle("active", i===bi));
    $("#b-tag").textContent = banners[bi].t;
    $("#b-title").textContent = banners[bi].h;
  }, 4500);
  // stop on route change
  window.addEventListener("hashchange", () => clearInterval(rotate), { once: true });
}

function renderProducts() {
  const v = $("#view");
  const params = new URLSearchParams(location.hash.split("?")[1] || "");
  v.innerHTML = `
    <div class="page">
      <div class="section-head">
        <div><span class="eyebrow">All products</span><h2>The complete catalog</h2></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap" id="filters">
          <button class="cat-chip active" data-filter="all">All</button>
          ${CATEGORIES.map(c => `<button class="cat-chip" data-filter="${c.slug}">${c.name}</button>`).join("")}
          <select id="sort" class="cat-chip" style="border:1px solid var(--line)">
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price low→high</option>
            <option value="price-desc">Price high→low</option>
            <option value="rating">Top rated</option>
          </select>
        </div>
      </div>
      <div id="grid" class="product-grid"></div>
    </div>`;
  let filter = "all", sort = "featured";
  const render = () => {
    let list = PRODUCTS.slice();
    if (filter !== "all") list = list.filter(p => p.cat === filter);
    if (sort === "price-asc") list.sort((a,b)=>a.price-b.price);
    if (sort === "price-desc") list.sort((a,b)=>b.price-a.price);
    if (sort === "rating") list.sort((a,b)=>b.rating-a.rating);
    $("#grid").innerHTML = list.map(card).join("");
    observeReveal();
  };
  render();
  $("#filters").addEventListener("click", e => {
    const b = e.target.closest("[data-filter]"); if (!b) return;
    $$("#filters [data-filter]").forEach(x => x.classList.remove("active"));
    b.classList.add("active");
    filter = b.dataset.filter; render();
  });
  $("#sort").onchange = (e) => { sort = e.target.value; render(); };
}

function renderProductDetail({ id }) {
  const p = byId(id);
  if (!p) return renderNotFound();
  // recently viewed
  state.recentlyViewed = [id, ...state.recentlyViewed.filter(x => x !== id)].slice(0, 6);
  save();
  let color = p.colors[0], size = p.sizes[0];
  const v = $("#view");
  v.innerHTML = `
    <div class="page">
      <div class="pd-grid">
        <div class="pd-media">
          <div class="pd-thumbs">
            ${[p.img, p.img, p.img, p.img].map((im,i) => `<img src="${imgUrl(im, 200)}" class="${i===0?'active':''}" data-th="${i}"/>`).join("")}
          </div>
          <div class="pd-main"><img id="pd-main-img" src="${imgUrl(p.img, 1200)}" alt="${escape(p.name)}"/></div>
        </div>
        <div class="pd-info">
          <div class="eyebrow">${p.cat}</div>
          <h1>${escape(p.name)}</h1>
          <div class="rating"><span class="star">★★★★★</span> &nbsp;${p.rating} · ${p.stock} in stock</div>
          <div class="pd-price">${p.old?`<span class="strike" style="margin-right:10px">${money(p.old)}</span>`:""}${money(p.price)}</div>
          <p class="pd-desc">${escape(p.desc)}</p>
          <div class="pd-section">
            <h4>Color</h4>
            <div class="swatches" id="sw">${p.colors.map((c,i) => `<button class="swatch ${i===0?'active':''}" style="background:${c}" data-c="${c}" aria-label="${c}"></button>`).join("")}</div>
          </div>
          <div class="pd-section">
            <h4>Size</h4>
            <div class="sizes" id="sz">${p.sizes.map((s,i) => `<button class="size ${i===0?'active':''}" data-s="${s}">${s}</button>`).join("")}</div>
          </div>
          <div class="pd-cta">
            <button class="btn" id="add">Add to bag</button>
            <button class="btn secondary" data-wish="${p.id}">${state.wishlist.includes(p.id)?'Saved':'Wishlist'}</button>
          </div>
          <div class="pd-section muted" style="font-size:13px">Free shipping over $200 · 30-day returns · Lifetime support</div>
        </div>
      </div>

      <section class="section" style="padding-left:0;padding-right:0">
        <div class="section-head"><div><span class="eyebrow">You may also like</span><h2>From the same shelf</h2></div></div>
        <div class="product-grid">${PRODUCTS.filter(x => x.cat === p.cat && x.id !== p.id).slice(0,4).map(card).join("")}</div>
      </section>
    </div>`;

  $("#sw").addEventListener("click", e => { const b = e.target.closest("[data-c]"); if (!b) return; $$("#sw .swatch").forEach(x=>x.classList.remove("active")); b.classList.add("active"); color = b.dataset.c; });
  $("#sz").addEventListener("click", e => { const b = e.target.closest("[data-s]"); if (!b) return; $$("#sz .size").forEach(x=>x.classList.remove("active")); b.classList.add("active"); size = b.dataset.s; });
  $("#add").onclick = () => addToCart(p.id, 1, { color, size });
  $$(".pd-thumbs img").forEach(t => t.onclick = () => { $$(".pd-thumbs img").forEach(x=>x.classList.remove("active")); t.classList.add("active"); $("#pd-main-img").src = t.src.replace("w=200","w=1200"); });
}

function renderCategories() {
  $("#view").innerHTML = `
    <div class="page">
      <div class="section-head"><div><span class="eyebrow">Categories</span><h2>Browse by shape</h2></div></div>
      <div class="product-grid">
        ${CATEGORIES.map(c => `
          <a href="#/category/${c.slug}" data-link class="product-card" data-anim>
            <div class="product-media"><img src="${imgUrl(c.img,600)}" alt=""/></div>
            <div class="product-info"><div><div class="cat">${PRODUCTS.filter(p=>p.cat===c.slug).length} items</div><h3>${c.name}</h3></div><span class="muted">→</span></div>
          </a>`).join("")}
      </div>
    </div>`;
}

function renderCategoryDetail({ slug }) {
  const c = CATEGORIES.find(x => x.slug === slug);
  if (!c) return renderNotFound();
  const items = PRODUCTS.filter(p => p.cat === slug);
  $("#view").innerHTML = `
    <div class="page">
      <div class="section-head"><div><span class="eyebrow">Category</span><h2>${c.name}</h2><p class="muted" style="margin:8px 0 0">${items.length} carefully chosen objects.</p></div></div>
      <div class="product-grid">${items.map(card).join("")}</div>
    </div>`;
}

function renderCartPage() {
  if (state.cart.length === 0) {
    $("#view").innerHTML = `<div class="page-narrow"><div class="empty-state"><div class="ico" style="width:80px;height:80px;font-size:36px">🛍️</div><h1>Your bag is empty</h1><p class="muted">Add a few quiet things.</p><a class="btn" href="#/products" data-link>Shop products</a></div></div>`;
    return;
  }
  const t = cartTotals();
  $("#view").innerHTML = `
    <div class="page">
      <h1 style="margin:0 0 24px;font-size:48px">Your bag</h1>
      <div class="checkout">
        <div>
          ${state.cart.map(i => `
            <div class="list-card">
              <div style="display:flex;gap:16px;align-items:center"><img src="${imgUrl(i.img,200)}" style="width:80px;height:96px;object-fit:cover;border-radius:12px"/><div><h4 style="margin:0 0 4px">${escape(i.name)}</h4><div class="muted" style="font-size:13px">${i.size||""} ${i.color?`· <span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${i.color};vertical-align:middle"></span>`:""}</div><div class="qty" style="margin-top:8px"><button data-q="${i.key}" data-d="-1">−</button><span>${i.qty}</span><button data-q="${i.key}" data-d="1">+</button></div></div></div>
              <div style="text-align:right"><div class="price">${money(i.price*i.qty)}</div><button class="ghost-btn small" data-rm="${i.key}" style="margin-top:8px">Remove</button></div>
            </div>`).join("")}
        </div>
        <div class="summary">
          <h3>Summary</h3>
          <div class="cart-line"><span>Subtotal</span><span>${money(t.subtotal)}</span></div>
          ${t.discount ? `<div class="cart-line"><span>Discount</span><span>−${money(t.discount)}</span></div>` : ""}
          <div class="cart-line"><span>Shipping</span><span>${t.shipping===0?"Free":money(t.shipping)}</span></div>
          <div class="cart-line"><span>Tax</span><span>${money(t.tax)}</span></div>
          <div class="cart-line total"><span>Total</span><span>${money(t.total)}</span></div>
          <div class="field" style="margin-top:18px"><label>Promo code</label><div style="display:flex;gap:8px"><input id="promo" placeholder="WELCOME10"/><button class="btn small" id="promo-apply">Apply</button></div><div class="muted" style="font-size:12px;margin-top:6px">Try ${PROMOS.map(p=>p.code).join(", ")}</div></div>
          <a href="#/checkout" data-link class="btn block" style="margin-top:16px">Checkout</a>
        </div>
      </div>
    </div>`;
  $("#promo-apply").onclick = () => {
    const code = $("#promo").value.trim().toUpperCase();
    const found = PROMOS.find(p => p.code === code);
    if (found) { state.promo = found; toast(found.label, "success"); navigate(); }
    else toast("Invalid code", "error");
  };
}

function renderCheckout() {
  if (state.cart.length === 0) { location.hash = "#/cart"; return; }
  let step = 1;
  const t = cartTotals();
  const render = () => {
    $("#view").innerHTML = `
    <div class="page">
      <h1 style="margin:0 0 24px;font-size:42px">Checkout</h1>
      <div class="steps">
        ${["Address","Delivery","Payment","Review"].map((s,i) => `<div class="step ${i+1===step?'active':i+1<step?'done':''}"><span class="n">${i+1}</span> ${s}</div>`).join("")}
      </div>
      <div class="checkout">
        <div>
          ${stepHtml()}
        </div>
        <div class="summary">
          <h3>Order summary</h3>
          ${state.cart.map(i => `<div class="cart-line"><span>${escape(i.name)} ×${i.qty}</span><span>${money(i.price*i.qty)}</span></div>`).join("")}
          <div class="cart-line"><span>Shipping</span><span>${t.shipping===0?"Free":money(t.shipping)}</span></div>
          <div class="cart-line"><span>Tax</span><span>${money(t.tax)}</span></div>
          <div class="cart-line total"><span>Total</span><span>${money(t.total)}</span></div>
        </div>
      </div>
    </div>`;
    bindStep();
  };
  const stepHtml = () => {
    if (step === 1) return `
      <form class="form" id="step-form">
        <h3 style="font-family:var(--font-display);font-weight:400">Shipping address</h3>
        <div class="row-2"><div class="field"><label>First name</label><input required name="first"/></div><div class="field"><label>Last name</label><input required name="last"/></div></div>
        <div class="field"><label>Street</label><input required name="street"/></div>
        <div class="row-2"><div class="field"><label>City</label><input required name="city"/></div><div class="field"><label>Postal code</label><input required name="zip"/></div></div>
        <div class="field"><label>Country</label><select name="country"><option>Denmark</option><option>Germany</option><option>USA</option><option>UK</option><option>Japan</option></select></div>
        <button class="btn" type="submit">Continue to delivery →</button>
      </form>`;
    if (step === 2) return `
      <form class="form" id="step-form">
        <h3 style="font-family:var(--font-display);font-weight:400">Delivery</h3>
        ${[["Standard","3–5 days","Free"],["Express","1–2 days","$14"],["Same day","Today","$29"]].map((d,i) => `
          <label class="list-card" style="cursor:pointer"><div style="display:flex;gap:14px;align-items:center"><input type="radio" name="d" ${i===0?'checked':''}/><div><strong>${d[0]}</strong><div class="muted" style="font-size:13px">${d[1]}</div></div></div><div class="price">${d[2]}</div></label>`).join("")}
        <div style="display:flex;gap:10px"><button class="btn secondary" type="button" data-back>← Back</button><button class="btn" type="submit">Continue to payment →</button></div>
      </form>`;
    if (step === 3) return `
      <form class="form" id="step-form">
        <h3 style="font-family:var(--font-display);font-weight:400">Payment</h3>
        <div class="field"><label>Card number</label><input required placeholder="4242 4242 4242 4242" pattern="[0-9 ]{14,}"/></div>
        <div class="row-2"><div class="field"><label>Expiry</label><input required placeholder="MM/YY"/></div><div class="field"><label>CVC</label><input required placeholder="123" pattern="[0-9]{3,4}"/></div></div>
        <div class="field"><label>Name on card</label><input required/></div>
        <div style="display:flex;gap:10px"><button class="btn secondary" type="button" data-back>← Back</button><button class="btn" type="submit">Review order →</button></div>
      </form>`;
    return `
      <div>
        <h3 style="font-family:var(--font-display);font-weight:400">Review &amp; confirm</h3>
        <p class="muted">Please review your order. You can still go back and make changes.</p>
        ${state.cart.map(i => `<div class="list-card"><div style="display:flex;gap:12px;align-items:center"><img src="${imgUrl(i.img,200)}" style="width:60px;height:72px;object-fit:cover;border-radius:10px"/><div><strong>${escape(i.name)}</strong><div class="muted" style="font-size:13px">Qty ${i.qty} ${i.size?'· '+i.size:''}</div></div></div><div class="price">${money(i.price*i.qty)}</div></div>`).join("")}
        <div style="display:flex;gap:10px;margin-top:14px"><button class="btn secondary" type="button" data-back>← Back</button><button class="btn accent" type="button" id="place">Place order — ${money(t.total)}</button></div>
      </div>`;
  };
  const bindStep = () => {
    const f = $("#step-form");
    if (f) f.addEventListener("submit", e => { e.preventDefault(); step++; render(); });
    $$("[data-back]").forEach(b => b.onclick = () => { step--; render(); });
    const place = $("#place");
    if (place) place.onclick = () => {
      const total = cartTotals().total;
      const items = state.cart.slice();
      const order = { id: "LMN-" + Math.random().toString(36).slice(2,8).toUpperCase(), date: new Date().toISOString(), items, total, status: "Confirmed" };
      state.orders.unshift(order);
      state.cart = []; state.promo = null;
      state.notifications.unshift({ id: Date.now(), t: "Order confirmed", m: `${order.id} · ${money(total)}`, time: "just now", ico: "📦" });
      save(); updateBadges();
      confetti();
      modal({ title: "Order placed", message: `Thank you! Your order ${order.id} for ${money(total)} is confirmed. We've sent a receipt.`, icon: "✓", cta: "View order", onClose: () => location.hash = "#/order/" + order.id });
    };
  };
  render();
}

function renderWishlist() {
  const items = state.wishlist.map(byId).filter(Boolean);
  $("#view").innerHTML = `
    <div class="page">
      <div class="section-head"><div><span class="eyebrow">Saved</span><h2>Your wishlist</h2></div></div>
      ${items.length === 0
        ? `<div class="empty-state"><div class="ico" style="width:80px;height:80px;font-size:36px">❤</div><p class="muted">Nothing saved yet.</p><a class="btn" href="#/products" data-link>Browse products</a></div>`
        : `<div class="product-grid">${items.map(card).join("")}</div>`}
    </div>`;
}

/* ===================== Auth ===================== */
function validate(form, rules) {
  let ok = true;
  for (const [name, fns] of Object.entries(rules)) {
    const f = form.elements[name];
    const wrap = f.closest(".field");
    const err = wrap.querySelector(".error-msg");
    wrap.classList.remove("invalid"); err.textContent = "";
    for (const fn of fns) {
      const r = fn(f.value, form);
      if (r) { wrap.classList.add("invalid"); err.textContent = r; ok = false; break; }
    }
  }
  return ok;
}
const required = (v) => !v.trim() ? "Required" : null;
const email = (v) => !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "Invalid email" : null;
const min = (n) => (v) => v.length < n ? `Min ${n} chars` : null;
const phone = (v) => !/^\+?[0-9 ()-]{7,}$/.test(v) ? "Invalid phone" : null;

function renderLogin() {
  $("#view").innerHTML = `
    <div class="auth-wrap">
      <div class="auth-card">
        <h1>Welcome back</h1>
        <p class="muted">Sign in to continue your quiet shopping.</p>
        <form class="form" id="login-form" novalidate>
          <div class="field"><label>Email</label><input name="email" type="email"/><span class="error-msg"></span></div>
          <div class="field"><label>Password</label><input name="password" type="password"/><span class="error-msg"></span></div>
          <label style="display:flex;align-items:center;gap:8px;font-size:13px;color:var(--muted)"><input type="checkbox" name="remember"/> Remember me</label>
          <button class="btn block">Sign in</button>
          <a href="#" class="muted" style="text-align:center;font-size:13px" id="forgot">Forgot password?</a>
        </form>
        <div class="auth-foot">No account? <a href="#/signup" data-link>Create one</a></div>
      </div>
    </div>`;
  $("#login-form").onsubmit = (e) => {
    e.preventDefault();
    const f = e.target;
    if (!validate(f, { email: [required, email], password: [required, min(6)] })) return;
    const user = state.users.find(u => u.email === f.email.value);
    if (!user || user.password !== f.password.value) { toast("Invalid credentials", "error"); return; }
    state.session = { email: user.email, name: user.name, phone: user.phone }; save(); updateBadges();
    modal({ title: "Signed in", message: `Welcome back, ${user.name.split(' ')[0]}.`, autoClose: 1400, onClose: () => location.hash = "#/dashboard" });
  };
  $("#forgot").onclick = (e) => {
    e.preventDefault();
    modal({ title: "Check your inbox", message: "We've sent a password-reset link to your email.", icon: "✉" });
  };
}

function renderSignup() {
  $("#view").innerHTML = `
    <div class="auth-wrap">
      <div class="auth-card">
        <h1>Create account</h1>
        <p class="muted">A quiet account for quiet things.</p>
        <form class="form" id="signup-form" novalidate>
          <div class="field"><label>Full name</label><input name="name"/><span class="error-msg"></span></div>
          <div class="field"><label>Email</label><input name="email" type="email"/><span class="error-msg"></span></div>
          <div class="field"><label>Phone</label><input name="phone" type="tel"/><span class="error-msg"></span></div>
          <div class="field"><label>Password</label><input name="password" type="password" id="pw"/><div class="strength"><div id="pw-bar"></div></div><span class="error-msg"></span></div>
          <div class="field"><label>Confirm password</label><input name="confirm" type="password"/><span class="error-msg"></span></div>
          <button class="btn block">Create account</button>
        </form>
        <div class="auth-foot">Already a member? <a href="#/login" data-link>Sign in</a></div>
      </div>
    </div>`;
  $("#pw").addEventListener("input", e => {
    const v = e.target.value;
    let s = 0;
    if (v.length >= 6) s++;
    if (/[A-Z]/.test(v)) s++;
    if (/[0-9]/.test(v)) s++;
    if (/[^A-Za-z0-9]/.test(v)) s++;
    const bar = $("#pw-bar");
    bar.style.width = (s/4*100) + "%";
    bar.style.background = ["var(--danger)","#e08a3c","#e0c43c","var(--ok)"][s-1] || "var(--danger)";
  });
  $("#signup-form").onsubmit = (e) => {
    e.preventDefault();
    const f = e.target;
    if (!validate(f, {
      name: [required, min(2)],
      email: [required, email],
      phone: [required, phone],
      password: [required, min(6)],
      confirm: [required, (v) => v !== f.password.value ? "Doesn't match" : null],
    })) return;
    if (state.users.find(u => u.email === f.email.value)) { toast("Email already in use", "error"); return; }
    const user = { name: f.name.value, email: f.email.value, phone: f.phone.value, password: f.password.value };
    state.users.push(user);
    state.session = { name: user.name, email: user.email, phone: user.phone };
    save(); updateBadges();
    modal({ title: "Welcome to Lumen", message: `Your account is ready, ${user.name.split(' ')[0]}.`, autoClose: 1600, onClose: () => location.hash = "#/dashboard" });
  };
}

/* ===================== Dashboard ===================== */
function requireAuth() {
  if (!state.session) { location.hash = "#/login"; return false; }
  return true;
}

function dashShell(activeKey, inner) {
  const u = state.session;
  return `
    <div class="page">
      <div class="dash">
        <aside class="dash-side">
          <div class="me"><div class="avatar">${u.name[0].toUpperCase()}</div><div><strong style="font-size:14px;display:block">${escape(u.name)}</strong><span class="muted" style="font-size:12px">${escape(u.email)}</span></div></div>
          <a href="#/dashboard" data-link class="${activeKey==='home'?'active':''}">🏠 Dashboard</a>
          <a href="#/profile" data-link class="${activeKey==='profile'?'active':''}">👤 Profile</a>
          <a href="#/orders" data-link class="${activeKey==='orders'?'active':''}">🛒 Orders</a>
          <a href="#/wishlist" data-link class="${activeKey==='wish'?'active':''}">❤ Wishlist</a>
          <a href="#/notifications" data-link class="${activeKey==='notif'?'active':''}">🔔 Notifications</a>
          <a href="#/settings" data-link class="${activeKey==='settings'?'active':''}">⚙ Settings</a>
          <a href="#" id="logout">🚪 Logout</a>
        </aside>
        <section>${inner}</section>
      </div>
    </div>`;
}

function bindDashCommon() {
  $("#logout")?.addEventListener("click", e => {
    e.preventDefault();
    state.session = null; save(); updateBadges();
    toast("Signed out", "success");
    location.hash = "#/";
  });
}

function renderDashboard() {
  if (!requireAuth()) return;
  const ordersN = state.orders.length;
  const cartN = state.cart.reduce((s,i)=>s+i.qty,0);
  const saved = state.orders.reduce((s,o) => s + o.items.reduce((a,i) => a + (byId(i.id)?.old ? (byId(i.id).old - i.price) * i.qty : 0), 0), 0);
  $("#view").innerHTML = dashShell("home", `
    <h1 style="margin:0 0 8px;font-family:var(--font-display);font-weight:400;font-size:42px">Hello, ${escape(state.session.name.split(' ')[0])}</h1>
    <p class="muted" style="margin:0 0 28px">Here's what's happening with your account.</p>
    <div class="dash-stats">
      <div class="stat-card"><div class="v">${ordersN}</div><div class="l">Total orders</div></div>
      <div class="stat-card"><div class="v">${cartN}</div><div class="l">In bag</div></div>
      <div class="stat-card"><div class="v">${PROMOS.length}</div><div class="l">Coupons</div></div>
      <div class="stat-card"><div class="v">${money(saved)}</div><div class="l">Saved</div></div>
    </div>
    <h3 style="font-family:var(--font-display);font-weight:400;margin:8px 0 14px">Recent orders</h3>
    ${state.orders.slice(0,3).map(o => `
      <div class="list-card"><div><strong>${o.id}</strong><div class="muted" style="font-size:13px">${new Date(o.date).toLocaleDateString()} · ${o.items.length} items</div></div><div style="display:flex;gap:14px;align-items:center"><span class="price">${money(o.total)}</span><a class="ghost-btn small" href="#/order/${o.id}" data-link>View</a></div></div>`).join("") || `<p class="muted">No orders yet — <a href="#/products" data-link>start shopping</a>.</p>`}
    ${state.recentlyViewed.length ? `<h3 style="font-family:var(--font-display);font-weight:400;margin:32px 0 14px">Recently viewed</h3><div class="product-grid">${state.recentlyViewed.map(byId).filter(Boolean).slice(0,4).map(card).join("")}</div>` : ""}
  `);
  bindDashCommon();
}

function renderProfile() {
  if (!requireAuth()) return;
  const u = state.session;
  $("#view").innerHTML = dashShell("profile", `
    <h1 style="margin:0 0 24px;font-family:var(--font-display);font-weight:400;font-size:36px">Profile</h1>
    <div style="display:flex;gap:24px;align-items:center;margin-bottom:32px">
      <div id="avatar-big" style="width:96px;height:96px;border-radius:50%;background:linear-gradient(135deg,var(--accent-2),var(--ink));display:grid;place-items:center;color:#fff;font-size:36px;font-weight:600">${u.name[0].toUpperCase()}</div>
      <div>
        <button class="btn small">Upload photo</button>
        <div class="muted" style="font-size:12px;margin-top:6px">JPG or PNG, max 2MB</div>
      </div>
    </div>
    <form class="form" id="profile-form" novalidate>
      <div class="row-2"><div class="field"><label>Name</label><input name="name" value="${escape(u.name)}"/><span class="error-msg"></span></div><div class="field"><label>Email</label><input name="email" type="email" value="${escape(u.email)}"/><span class="error-msg"></span></div></div>
      <div class="field"><label>Phone</label><input name="phone" value="${escape(u.phone||'')}"/><span class="error-msg"></span></div>
      <button class="btn" style="justify-self:start">Save changes</button>
    </form>
    <h3 style="font-family:var(--font-display);font-weight:400;margin:32px 0 14px">Saved address</h3>
    <div class="list-card"><div><strong>Home</strong><div class="muted" style="font-size:13px">Bredgade 36 · Copenhagen · Denmark</div></div><button class="ghost-btn small">Edit</button></div>
  `);
  bindDashCommon();
  $("#profile-form").onsubmit = e => {
    e.preventDefault();
    if (!validate(e.target, { name: [required], email: [required, email], phone: [required, phone] })) return;
    state.session.name = e.target.name.value;
    state.session.email = e.target.email.value;
    state.session.phone = e.target.phone.value;
    save(); updateBadges();
    toast("Profile saved", "success");
  };
}

function renderOrders() {
  if (!requireAuth()) return;
  $("#view").innerHTML = dashShell("orders", `
    <h1 style="margin:0 0 24px;font-family:var(--font-display);font-weight:400;font-size:36px">Orders</h1>
    ${state.orders.length === 0 ? `<p class="muted">No orders yet.</p>` :
      state.orders.map(o => `<div class="list-card"><div><strong>${o.id}</strong><div class="muted" style="font-size:13px">${new Date(o.date).toLocaleString()} · ${o.items.length} items · <span style="color:var(--ok)">${o.status}</span></div></div><div style="display:flex;gap:14px;align-items:center"><span class="price">${money(o.total)}</span><a class="ghost-btn small" href="#/order/${o.id}" data-link>Details</a></div></div>`).join("")}
  `);
  bindDashCommon();
}

function renderOrderDetail({ id }) {
  if (!requireAuth()) return;
  const o = state.orders.find(x => x.id === id);
  if (!o) return renderNotFound();
  $("#view").innerHTML = dashShell("orders", `
    <a href="#/orders" data-link class="muted" style="font-size:13px">← All orders</a>
    <h1 style="margin:12px 0 8px;font-family:var(--font-display);font-weight:400;font-size:36px">${o.id}</h1>
    <p class="muted">${new Date(o.date).toLocaleString()} · <span style="color:var(--ok)">${o.status}</span></p>
    <div style="margin-top:24px">
      ${o.items.map(i => `<div class="list-card"><div style="display:flex;gap:14px;align-items:center"><img src="${imgUrl(i.img,200)}" style="width:60px;height:72px;object-fit:cover;border-radius:10px"/><div><strong>${escape(i.name)}</strong><div class="muted" style="font-size:13px">Qty ${i.qty}</div></div></div><div class="price">${money(i.price*i.qty)}</div></div>`).join("")}
    </div>
    <div class="summary" style="margin-top:24px;position:static">
      <div class="cart-line total"><span>Order total</span><span>${money(o.total)}</span></div>
    </div>
  `);
  bindDashCommon();
}

function renderNotifPage() {
  if (!requireAuth()) return;
  $("#view").innerHTML = dashShell("notif", `
    <h1 style="margin:0 0 24px;font-family:var(--font-display);font-weight:400;font-size:36px">Notifications</h1>
    ${state.notifications.length === 0 ? `<p class="muted">All caught up.</p>` :
      state.notifications.map(n => `<div class="list-card"><div style="display:flex;gap:14px;align-items:center"><div style="width:40px;height:40px;border-radius:50%;background:var(--surface-2);display:grid;place-items:center">${n.ico}</div><div><strong>${escape(n.t)}</strong><div class="muted" style="font-size:13px">${escape(n.m)} · ${n.time}</div></div></div></div>`).join("")}
  `);
  bindDashCommon();
}

function renderSettings() {
  if (!requireAuth()) return;
  const s = state.settings;
  $("#view").innerHTML = dashShell("settings", `
    <h1 style="margin:0 0 24px;font-family:var(--font-display);font-weight:400;font-size:36px">Settings</h1>
    <div class="list-card"><div><strong>Theme</strong><div class="muted" style="font-size:13px">Light or dark interface.</div></div><button class="ghost-btn" id="s-theme">${state.theme === 'dark' ? 'Dark' : 'Light'}</button></div>
    <div class="list-card"><div><strong>Newsletter</strong><div class="muted" style="font-size:13px">Quiet emails, once a month.</div></div><label style="display:inline-flex;gap:8px;align-items:center"><input type="checkbox" id="s-news" ${s.newsletter?'checked':''}/> ${s.newsletter?'On':'Off'}</label></div>
    <div class="list-card"><div><strong>Reduced motion</strong><div class="muted" style="font-size:13px">Disable some transitions.</div></div><label style="display:inline-flex;gap:8px;align-items:center"><input type="checkbox" id="s-motion" ${!s.motion?'checked':''}/> ${!s.motion?'On':'Off'}</label></div>
    <h3 style="font-family:var(--font-display);font-weight:400;margin:32px 0 14px">Change password</h3>
    <form class="form" id="cp" novalidate>
      <div class="field"><label>Current password</label><input name="cur" type="password"/><span class="error-msg"></span></div>
      <div class="field"><label>New password</label><input name="np" type="password"/><span class="error-msg"></span></div>
      <button class="btn" style="justify-self:start">Update password</button>
    </form>
  `);
  bindDashCommon();
  $("#s-theme").onclick = () => { state.theme = state.theme === "dark" ? "light" : "dark"; save(); applyTheme(); renderSettings(); };
  $("#s-news").onchange = e => { state.settings.newsletter = e.target.checked; save(); };
  $("#s-motion").onchange = e => { state.settings.motion = !e.target.checked; save(); };
  $("#cp").onsubmit = e => {
    e.preventDefault();
    if (!validate(e.target, { cur: [required], np: [required, min(6)] })) return;
    const u = state.users.find(x => x.email === state.session.email);
    if (!u || u.password !== e.target.cur.value) { toast("Wrong current password", "error"); return; }
    u.password = e.target.np.value; save();
    toast("Password updated", "success"); e.target.reset();
  };
}

function renderAbout() {
  $("#view").innerHTML = `
    <div class="page-narrow">
      <div class="about-hero">
        <span class="eyebrow">Our story</span>
        <h1>We make <em style="font-style:italic;color:var(--accent-2)">quiet</em> things.</h1>
        <p class="muted" style="font-size:18px;max-width:560px;margin:8px auto 0;line-height:1.6">Lumen is a small studio in Copenhagen that curates premium objects designed to disappear into your life — not demand attention.</p>
      </div>
      <img src="${imgUrl(PRODUCTS[14].img,1400)}" style="width:100%;border-radius:var(--radius-lg);margin:24px 0"/>
      <div class="reveal" style="display:grid;grid-template-columns:1fr 1fr;gap:32px;margin-top:48px">
        <div><h3 style="font-family:var(--font-display);font-weight:400">Designed slowly</h3><p class="muted" style="line-height:1.7">Every product spends months in development. We prototype, live with the prototypes, then refine. Slow is the only way to make something that lasts.</p></div>
        <div><h3 style="font-family:var(--font-display);font-weight:400">Built to last</h3><p class="muted" style="line-height:1.7">Materials matter. We choose solid wood, full-grain leather, anodised aluminium and natural fibres — never plastic when we can avoid it.</p></div>
      </div>
    </div>`;
}

function renderContact() {
  $("#view").innerHTML = `
    <div class="page-narrow">
      <span class="eyebrow">Get in touch</span>
      <h1 style="font-family:var(--font-display);font-weight:400;font-size:48px;margin:8px 0 16px">We'd love to hear from you</h1>
      <p class="muted" style="font-size:16px;margin-bottom:32px">Questions about a product, an order, or a collaboration — write to us.</p>
      <form class="form" id="contact-form" novalidate>
        <div class="row-2"><div class="field"><label>Name</label><input name="name"/><span class="error-msg"></span></div><div class="field"><label>Email</label><input name="email" type="email"/><span class="error-msg"></span></div></div>
        <div class="field"><label>Subject</label><input name="subject"/><span class="error-msg"></span></div>
        <div class="field"><label>Message</label><textarea name="message" rows="6"></textarea><span class="error-msg"></span></div>
        <button class="btn" style="justify-self:start">Send message</button>
      </form>
    </div>`;
  $("#contact-form").onsubmit = e => {
    e.preventDefault();
    if (!validate(e.target, { name: [required], email: [required, email], subject: [required], message: [required, min(10)] })) return;
    modal({ title: "Message sent", message: "Thanks — we'll reply within one business day.", autoClose: 1800 });
    e.target.reset();
  };
}

function renderFaq() {
  const faqs = [
    ["How long does shipping take?", "Standard shipping is 3–5 business days within EU. Express is 1–2 days. Free on orders over $200."],
    ["What's your return policy?", "30 days, no questions asked. Returns are free for unused items in original packaging."],
    ["Do you ship internationally?", "Yes — to 80+ countries. Duties and taxes are calculated at checkout."],
    ["How do I track my order?", "You'll get a tracking link by email when your order ships. You can also view it in your dashboard."],
    ["Can I change my order?", "Within 1 hour of placing it, yes — contact us. After that, we may already be packing."],
    ["Do you offer gift wrapping?", "Yes, every order includes signature Lumen packaging. Add a note at checkout."],
  ];
  $("#view").innerHTML = `
    <div class="page-narrow">
      <span class="eyebrow">Help center</span>
      <h1 style="font-family:var(--font-display);font-weight:400;font-size:48px;margin:8px 0 24px">Frequently asked</h1>
      ${faqs.map(([q,a]) => `<details class="faq-item"><summary>${escape(q)}</summary><p>${escape(a)}</p></details>`).join("")}
    </div>`;
}

function renderNotFound() {
  $("#view").innerHTML = `<div class="page-narrow" style="text-align:center;padding:120px 24px"><h1 style="font-family:var(--font-display);font-size:120px;font-weight:400;margin:0">404</h1><p class="muted" style="font-size:18px">This page is lost in the noise.</p><a class="btn" href="#/" data-link style="margin-top:20px">Back home</a></div>`;
}

/* ===================== Init ===================== */
applyTheme();
updateBadges();
$("#year").textContent = new Date().getFullYear();

// Loader hide
window.addEventListener("load", () => setTimeout(() => $("#loader").classList.add("hidden"), 400));

// Navbar scrolled + scroll progress + back to top
window.addEventListener("scroll", () => {
  const sc = window.scrollY;
  $("#navbar").classList.toggle("scrolled", sc > 10);
  const h = document.documentElement.scrollHeight - window.innerHeight;
  $("#scroll-progress").style.width = (sc / h * 100) + "%";
  $("#to-top").hidden = sc < 600;
}, { passive: true });
$("#to-top").onclick = () => window.scrollTo({ top: 0, behavior: "smooth" });

// Cursor
const cur = $("#cursor"), dot = $("#cursor-dot");
document.addEventListener("mousemove", e => {
  cur.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%,-50%)`;
  dot.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%,-50%)`;
});
document.addEventListener("mouseover", e => {
  if (e.target.closest("a, button, [data-link], input, .product-card")) cur.classList.add("hover");
  else cur.classList.remove("hover");
});

// Keyboard shortcut: / for search
document.addEventListener("keydown", e => {
  if (e.key === "/" && !["INPUT","TEXTAREA"].includes(document.activeElement.tagName)) {
    e.preventDefault(); openSearch();
  }
});

if (!location.hash) location.hash = "#/";
navigate();
