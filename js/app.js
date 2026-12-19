/* OGAI Collection: shared site code (header, footer, order list, wishlist, cards, WhatsApp). */
(function () {
  "use strict";

  const OG = window.OG;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  window.OG_ESC = esc;

  const icons = {
    bag: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    menu: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M3 7h18M3 12h18M3 17h12"/></svg>',
    close: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    heart: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M12 20s-7-4.4-9-9.2C1.7 7.5 3.8 4.5 7 4.5c2 0 3.3 1.1 5 3 1.7-1.9 3-3 5-3 3.2 0 5.3 3 4 6.3C19 15.6 12 20 12 20Z"/></svg>',
    whatsapp: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>',
    insta: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8" fill="currentColor"/></svg>',
    crown: '<svg class="crown" viewBox="0 0 32 14" aria-hidden="true"><path d="M2 13 1 3l7 5 8-7 8 7 7-5-1 10Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>'
  };
  window.OG_ICONS = icons;
  $$("[data-icon]").forEach((el) => { el.innerHTML = icons[el.dataset.icon] || ""; });

  /* ---------- Header + footer ---------- */
  const page = document.body.dataset.page || "";
  const params = new URLSearchParams(location.search);
  const here = params.get("c") || (params.get("tag") === "new" ? "new" : "") || page;
  const navLinks = [
    ["shop.html", "Shop All", "shop"],
    ["shop.html?tag=new", "New Arrivals", "new"],
    ["shop.html?c=dresses", "Afghan Dresses", "dresses"],
    ["shop.html?c=vests-coats", "Vests & Coats", "vests-coats"],
    ["shop.html?c=jewelry", "Jewelry", "jewelry"],
    ["custom.html", "Made to Measure", "custom"],
    ["contact.html", "Contact", "contact"]
  ];
  const linkHTML = (list) => list.map(([href, label, key]) =>
    `<a href="${href}"${key === here ? ' aria-current="page"' : ""}>${label}</a>`).join("");
  const brandHTML = `<span class="brand-name">${icons.crown}<span class="bn-main">OGAI</span><span class="bn-sub">Collection</span></span>`;
  const searchForm = (cls) => `<form class="search ${cls}" action="shop.html" role="search">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <input type="search" name="q" placeholder="Search dresses, colours…" aria-label="Search the collection">
    </form>`;

  function headerHTML() {
    return `
      <div class="topbar" data-topbar>${esc(OG.settings.topbar)}</div>
      <header class="site-header">
        <div class="hdr">
          <button class="icon-btn menu-btn" aria-label="Open menu" data-open-menu>${icons.menu}</button>
          <a class="brand" href="index.html" aria-label="OGAI Collection home">${brandHTML}</a>
          <nav class="nav" aria-label="Shop">${linkHTML(navLinks)}</nav>
          ${searchForm("search-desktop")}
          <div class="header-actions">
            <a class="icon-btn" href="wishlist.html" aria-label="Wishlist" title="Wishlist">${icons.heart}<span class="bag-count" data-wish-count>0</span></a>
            <button class="icon-btn" aria-label="Open order list" title="Order list" data-open-cart>${icons.bag}<span class="bag-count" data-bag-count>0</span></button>
          </div>
        </div>
        ${searchForm("search-mobile")}
      </header>
      <div class="mobile-menu" id="mobile-menu" aria-hidden="true">
        <div class="close-row">
          ${brandHTML}
          <button class="icon-btn" aria-label="Close menu" data-close-menu>${icons.close}</button>
        </div>
        <nav aria-label="Mobile">
          <a href="index.html">Home</a>
          ${linkHTML(navLinks)}
          <a href="wishlist.html"${page === "wishlist" ? ' aria-current="page"' : ""}>Wishlist</a>
          <a href="contact.html#how">How to Order</a>
        </nav>
        <div class="mm-foot">
          <a class="btn btn-wa btn-block" href="#" data-wa-general>${icons.whatsapp} Chat on WhatsApp</a>
        </div>
      </div>`;
  }

  function footerHTML() {
    return `
      <footer class="site-footer">
        <div class="wrap footer-top">
          <div class="footer-brand">
            ${brandHTML}
            <p class="ps-name" lang="ps" dir="rtl">اوږۍ</p>
            <p data-about-short>Afghan dresses, embroidered vests and coats, and jewelry for weddings, Eid, engagements and every special day.</p>
          </div>
          <div class="footer-col">
            <h4>Shop</h4>
            <ul>
              <li><a href="shop.html?tag=new">New arrivals</a></li>
              ${OG.categories.map((c) => `<li><a href="shop.html?c=${c.id}">${c.name}</a></li>`).join("")}
              <li><a href="shop.html">Shop all</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h4>Help</h4>
            <ul>
              <li><a href="custom.html">Made to measure</a></li>
              <li><a href="contact.html#how">How to order</a></li>
              <li><a href="wishlist.html">Your wishlist</a></li>
              <li><a href="contact.html">Contact</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h4>Talk to OGAI</h4>
            <ul>
              <li><a href="#" data-wa-general>WhatsApp</a></li>
              <li><a href="#" data-ig-link target="_blank" rel="noopener">Instagram</a></li>
            </ul>
          </div>
        </div>
        <div class="wrap footer-bottom">
          <span>© ${new Date().getFullYear()} OGAI Collection. All rights reserved.</span>
          <span>Website by Nickyar Web Design</span>
        </div>
      </footer>
      <a class="wa-float" href="#" data-wa-general aria-label="Chat with OGAI on WhatsApp">${icons.whatsapp}</a>
      <div class="overlay" data-overlay></div>
      <aside class="drawer" id="cart" aria-label="Order list" aria-hidden="true">
        <div class="drawer-head">
          <h3>Your order list</h3>
          <button class="icon-btn" aria-label="Close order list" data-close-cart>${icons.close}</button>
        </div>
        <div class="drawer-body" data-cart-body></div>
        <div class="drawer-foot" data-cart-foot></div>
      </aside>
      <div class="toast" role="status" data-toast></div>`;
  }

  const headerSlot = $("[data-header]");
  const footerSlot = $("[data-footer]");
  if (headerSlot) headerSlot.outerHTML = headerHTML();
  if (footerSlot) footerSlot.outerHTML = footerHTML();

  /* ---------- Toast ---------- */
  let toastTimer;
  function toast(msg) {
    const t = $("[data-toast]");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 3600);
  }
  window.OG_TOAST = toast;

  /* ---------- Send a message: WhatsApp first, Instagram as a fallback ---------- */
  async function sendMessage(text) {
    const wa = OG.waLink(text);
    if (wa) { window.open(wa, "_blank", "noopener"); return; }
    const dm = OG.igDm();
    if (dm) {
      try { await navigator.clipboard.writeText(text); toast("Message copied. Paste it in the Instagram chat that opens."); } catch (e) { /* clipboard blocked */ }
      window.open(dm, "_blank", "noopener");
      return;
    }
    toast("OGAI's WhatsApp number will be added soon.");
  }
  window.OG_SEND = sendMessage;

  /* ---------- Order list (works like a bag, but is sent on WhatsApp) ---------- */
  const CART_KEY = "ogai-order-v1";
  let memoryCart = [];
  let cart = (() => { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { return []; } })();
  function saveCart() {
    memoryCart = cart;
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) { /* private mode */ }
  }
  const cartCount = () => cart.reduce((n, l) => n + l.qty, 0);

  function addToCart(id, qty = 1) {
    const p = OG.byId(id);
    if (!p) return;
    if (p.tag === "sold") { toast("This piece is sold out. Message OGAI to ask about similar styles."); return; }
    const line = cart.find((l) => l.id === id);
    if (line) line.qty = Math.min(line.qty + qty, 10);
    else cart.push({ id, qty });
    saveCart();
    renderCart();
    openCart();
  }
  window.OG_ADD = addToCart;

  function setQty(id, qty) {
    if (qty <= 0) cart = cart.filter((l) => l.id !== id);
    else { const l = cart.find((x) => x.id === id); if (l) l.qty = Math.min(qty, 10); }
    saveCart();
    renderCart();
  }

  function cartMessage() {
    const lines = cart.map((l) => {
      const p = OG.byId(l.id);
      const price = OG.money(p.price);
      return "• " + p.name + (l.qty > 1 ? " × " + l.qty : "") + (price ? " (" + price + " each)" : "") + "\n  " + OG.productUrl(p);
    });
    return "Hello OGAI Collection! I would like to order:\n" + lines.join("\n") + sizeText() + "\n\nPlease let me know the total price and delivery.";
  }

  function renderCart() {
    cart = cart.filter((l) => OG.byId(l.id));
    const badge = $("[data-bag-count]");
    if (badge) { badge.textContent = cartCount(); badge.classList.toggle("show", cartCount() > 0); }
    const body = $("[data-cart-body]");
    const foot = $("[data-cart-foot]");
    if (!body) return;
    if (!cart.length) {
      body.innerHTML = `<div class="drawer-empty"><h4>Your order list is empty</h4><p>Add the pieces you like, then send the whole list to OGAI on WhatsApp in one message.</p><a class="btn btn-ink" href="shop.html">Shop the collection</a></div>`;
      foot.innerHTML = "";
      return;
    }
    body.innerHTML = cart.map((l) => {
      const p = OG.byId(l.id);
      const price = OG.money(p.price);
      return `<div class="line-item">
        <a href="product.html?id=${encodeURIComponent(p.id)}"><img src="${esc(p.images[0] || "")}" alt="${esc(p.name)}"></a>
        <div>
          <h5><a href="product.html?id=${encodeURIComponent(p.id)}">${esc(p.name)}</a></h5>
          <div class="li-cat">${esc(OG.catName(p.category))}</div>
          <div class="qty" role="group" aria-label="Quantity">
            <button aria-label="Decrease" data-qty="${esc(p.id)}" data-d="-1">−</button>
            <span>${l.qty}</span>
            <button aria-label="Increase" data-qty="${esc(p.id)}" data-d="1">+</button>
          </div>
        </div>
        <div class="li-side">
          <span class="price">${price ? esc(price) : "Ask for price"}</span>
          <button class="remove" data-remove="${esc(p.id)}">Remove</button>
        </div>
      </div>`;
    }).join("");
    const allPriced = cart.every((l) => OG.byId(l.id).price !== null && OG.byId(l.id).price !== undefined && OG.byId(l.id).price !== "");
    const total = cart.reduce((n, l) => n + l.qty * Number(OG.byId(l.id).price || 0), 0);
    foot.innerHTML = `
      <div class="row-between subtotal"><span>${allPriced ? "Estimated total" : "Pieces"}</span><span>${allPriced ? esc(OG.money(total)) : cartCount()}</span></div>
      <div class="size-line">${hasSize()
        ? `✓ Your size is added to the message. <a class="u" href="custom.html#size">Edit</a>`
        : `Need it in your size? <a class="u" href="custom.html#size">Add your measurements</a>`}</div>
      <small>Final price and delivery are confirmed with OGAI on WhatsApp.</small>
      <button class="btn btn-wa btn-block" data-send-order>${icons.whatsapp} Send order on WhatsApp</button>`;
  }

  const drawer = () => $("#cart");
  const overlay = () => $("[data-overlay]");
  function openCart() {
    drawer().classList.add("open"); drawer().setAttribute("aria-hidden", "false");
    overlay().classList.add("open"); document.body.classList.add("locked");
    setTimeout(() => $("[data-close-cart]").focus(), 50);
  }
  function closeCart() {
    drawer().classList.remove("open"); drawer().setAttribute("aria-hidden", "true");
    overlay().classList.remove("open"); document.body.classList.remove("locked");
  }
  function openMenu() { $("#mobile-menu").classList.add("open"); $("#mobile-menu").setAttribute("aria-hidden", "false"); document.body.classList.add("locked"); }
  function closeMenu() { $("#mobile-menu").classList.remove("open"); $("#mobile-menu").setAttribute("aria-hidden", "true"); document.body.classList.remove("locked"); }

  /* ---------- Wishlist ---------- */
  const WISH_KEY = "ogai-wish-v1";
  let wish = (() => { try { return JSON.parse(localStorage.getItem(WISH_KEY)) || []; } catch (e) { return []; } })();
  function saveWish() { try { localStorage.setItem(WISH_KEY, JSON.stringify(wish)); } catch (e) { /* private mode */ } }
  const isWished = (id) => wish.includes(String(id));
  function renderWish() {
    wish = wish.filter((id) => OG.byId(id));
    const badge = $("[data-wish-count]");
    if (badge) { badge.textContent = wish.length; badge.classList.toggle("show", wish.length > 0); }
    $$("[data-wish]").forEach((b) => {
      const on = isWished(b.dataset.wish);
      b.setAttribute("aria-pressed", String(on));
      b.setAttribute("aria-label", on ? "Remove from wishlist" : "Save to wishlist");
      const label = b.querySelector("[data-wish-label]");
      if (label) label.textContent = on ? "Saved" : "Save";
    });
  }
  function toggleWish(id) {
    id = String(id);
    const on = !isWished(id);
    wish = on ? [...wish, id] : wish.filter((x) => x !== id);
    saveWish();
    renderWish();
    document.dispatchEvent(new CustomEvent("og-wish-change"));
    toast(on ? "Saved to your wishlist." : "Removed from your wishlist.");
  }
  window.OG_WISH = { list: () => [...wish], has: isWished, toggle: toggleWish, refresh: renderWish };

  /* ---------- Size & measurements (saved on this device, added to every order message) ---------- */
  const SIZE_KEY = "ogai-size-v1";
  const SIZE_FIELDS = [
    ["height", "Height"], ["bust", "Bust / chest"], ["waist", "Waist"], ["hips", "Hips"],
    ["shoulder", "Shoulder width"], ["sleeve", "Sleeve length"], ["armhole", "Upper arm (around)"],
    ["length", "Dress length (shoulder to hem)"], ["trouser", "Trouser length"]
  ];
  const USUAL_SIZES = ["XS", "S", "M", "L", "XL", "XXL", "3XL", "Child (tell us the age in the notes)"];
  function getSize() { try { return JSON.parse(localStorage.getItem(SIZE_KEY)) || {}; } catch (e) { return {}; } }
  function setSize(s) { try { localStorage.setItem(SIZE_KEY, JSON.stringify(s)); } catch (e) { /* private mode */ } }
  const hasSize = (s = getSize()) => Boolean(s.usual || s.sample || s.notes || SIZE_FIELDS.some(([k]) => s[k]));

  function sizeText() {
    const s = getSize();
    if (!hasSize(s)) return "";
    const unit = s.unit === "in" ? "in" : "cm";
    const lines = [];
    if (s.usual) lines.push("Usual size: " + s.usual);
    SIZE_FIELDS.forEach(([k, label]) => { if (s[k]) lines.push(label + ": " + s[k] + " " + unit); });
    if (s.sample) lines.push("I have a sample dress that fits me well. I will send photos of it and its measurements here.");
    if (s.notes) lines.push("Notes: " + s.notes);
    return "\n\nMy size:\n• " + lines.join("\n• ");
  }

  function sizeFormHTML() {
    const s = getSize();
    const unit = s.unit === "in" ? "in" : "cm";
    return `<div class="size-form" data-size-form>
      <div class="size-row">
        <div class="pills" role="radiogroup" aria-label="Units">
          <label><input type="radio" name="unit" value="cm"${unit === "cm" ? " checked" : ""}> cm</label>
          <label><input type="radio" name="unit" value="in"${unit === "in" ? " checked" : ""}> inches</label>
        </div>
        <label class="field usual"><span class="field-label">Usual size <span class="opt">(optional)</span></span>
          <select name="usual"><option value="">Choose</option>${USUAL_SIZES.map((u) => `<option${s.usual === u ? " selected" : ""}>${esc(u)}</option>`).join("")}</select>
        </label>
      </div>
      <div class="size-grid">
        ${SIZE_FIELDS.map(([k, label]) => `<label class="field"><span class="field-label">${esc(label)}</span>
          <span class="unit-input"><input name="${k}" inputmode="decimal" autocomplete="off" value="${esc(s[k] || "")}"><b data-unit>${unit}</b></span></label>`).join("")}
      </div>
      <label class="check"><input type="checkbox" name="sample"${s.sample ? " checked" : ""}> I have a sample dress that fits me well. I'll send photos of it on WhatsApp so OGAI can copy the size.</label>
      <label class="field"><span class="field-label">Notes <span class="opt">(optional)</span></span>
        <textarea name="notes" rows="2" placeholder="e.g. longer sleeves, loose fit, for a 6 year old">${esc(s.notes || "")}</textarea></label>
      <p class="size-saved" data-size-saved${hasSize(s) ? "" : " hidden"}>✓ Saved on this phone. It will be added to your WhatsApp order. <button type="button" class="u" data-size-clear>Clear</button></p>
    </div>`;
  }

  function readSizeForm(root) {
    const s = { unit: (root.querySelector('input[name="unit"]:checked') || {}).value || "cm" };
    s.usual = root.querySelector('[name="usual"]').value;
    SIZE_FIELDS.forEach(([k]) => { s[k] = root.querySelector(`[name="${k}"]`).value.trim().slice(0, 12); });
    s.sample = root.querySelector('[name="sample"]').checked;
    s.notes = root.querySelector('[name="notes"]').value.trim().slice(0, 300);
    return s;
  }
  function onSizeInput(e) {
    const root = e.target.closest("[data-size-form]");
    if (!root) return;
    const s = readSizeForm(root);
    setSize(s);
    $$("[data-unit]", root).forEach((b) => { b.textContent = s.unit; });
    root.querySelector("[data-size-saved]").hidden = !hasSize(s);
    document.dispatchEvent(new CustomEvent("og-size-change"));
  }
  document.addEventListener("input", onSizeInput);
  document.addEventListener("change", onSizeInput);
  window.OG_SIZE = { formHTML: sizeFormHTML, text: sizeText, has: () => hasSize(), get: getSize };

  /* ---------- Clicks ---------- */
  document.addEventListener("click", (e) => {
    const t = e.target.closest("button, a");
    if (!t) { if (e.target.matches("[data-overlay]")) closeCart(); return; }
    if (t.matches("[data-wish]")) { e.preventDefault(); toggleWish(t.dataset.wish); }
    else if (t.matches("[data-open-cart]")) openCart();
    else if (t.matches("[data-close-cart]")) closeCart();
    else if (t.matches("[data-open-menu]")) openMenu();
    else if (t.matches("[data-close-menu]")) closeMenu();
    else if (t.matches("[data-add]")) { e.preventDefault(); addToCart(t.dataset.add); }
    else if (t.matches("[data-qty]")) { const l = cart.find((x) => x.id === t.dataset.qty); if (l) setQty(t.dataset.qty, l.qty + Number(t.dataset.d)); }
    else if (t.matches("[data-remove]")) setQty(t.dataset.remove, 0);
    else if (t.matches("[data-send-order]")) sendMessage(cartMessage());
    else if (t.matches("[data-order]")) { e.preventDefault(); const p = OG.byId(t.dataset.order); if (p) sendMessage(OG.orderText(p) + (sizeText() || "\n\nIs it available in my size?")); }
    else if (t.matches("[data-size-clear]")) {
      localStorage.removeItem(SIZE_KEY);
      const root = t.closest("[data-size-form]");
      if (root) root.outerHTML = sizeFormHTML();
      document.dispatchEvent(new CustomEvent("og-size-change"));
      toast("Measurements cleared.");
    }
    else if (t.matches("[data-wa-general]")) { e.preventDefault(); sendMessage("Hello OGAI Collection! I have a question."); }
    else if (t.matches("[data-ig-link]") && !OG.igLink()) { e.preventDefault(); toast("Instagram link coming soon."); }
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { closeCart(); closeMenu(); } });
  document.addEventListener("og-size-change", () => renderCart());

  /* ---------- Product cards ---------- */
  function cardHTML(p) {
    const [main, alt] = p.images || [];
    const price = OG.money(p.price);
    const tag = p.tag === "new" ? "New" : p.tag === "sold" ? "Sold out" : "";
    return `<article class="card${p.tag === "sold" ? " is-sold" : ""}">
      <div class="card-media">
        <a class="media-link" href="product.html?id=${encodeURIComponent(p.id)}" tabindex="-1" aria-hidden="true">
          ${main ? `<img class="main" src="${esc(main)}" alt="" loading="lazy">` : ""}
          ${alt ? `<img class="alt" src="${esc(alt)}" alt="" loading="lazy">` : ""}
        </a>
        ${tag ? `<span class="card-tag${p.tag === "sold" ? " sold" : ""}">${tag}</span>` : ""}
        <button class="wish-btn" data-wish="${esc(p.id)}" aria-pressed="${isWished(p.id)}" aria-label="${isWished(p.id) ? "Remove from wishlist" : "Save to wishlist"}">${icons.heart}</button>
        ${p.video ? `<span class="card-video-badge" title="Has video" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4v16l13-8z"/></svg></span>` : ""}
        ${p.tag === "sold" ? "" : `<button class="quick-add" data-order="${esc(p.id)}" aria-label="Order ${esc(p.name)} on WhatsApp">${icons.whatsapp} Order</button>`}
      </div>
      <div class="card-info">
        <h3 class="card-name"><a href="product.html?id=${encodeURIComponent(p.id)}">${esc(p.name)}</a></h3>
        <span class="price${price ? "" : " ask"}">${price ? esc(price) : "Ask for price"}</span>
      </div>
    </article>`;
  }
  window.OG_CARD = cardHTML;

  /* ---------- Shared behaviour ---------- */
  const header = $(".site-header");
  const hero = $(".hero3");
  let hovering = false;
  function placeHero() { if (hero && header) document.documentElement.style.setProperty("--hdr-total", header.offsetHeight + "px"); }
  const onScroll = () => {
    if (!header) return;
    if (hero) {
      const overHero = hero.getBoundingClientRect().bottom > header.getBoundingClientRect().bottom + 8;
      header.classList.toggle("over", overHero && !hovering && !header.contains(document.activeElement) && !document.body.classList.contains("locked"));
    }
  };
  if (hero && header) {
    document.body.classList.add("has-over-header");
    header.addEventListener("mouseenter", () => { hovering = true; onScroll(); });
    header.addEventListener("mouseleave", () => { hovering = false; onScroll(); });
    header.addEventListener("focusin", onScroll);
    header.addEventListener("focusout", () => setTimeout(onScroll, 0));
    window.addEventListener("resize", () => { placeHero(); onScroll(); });
    placeHero();
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Videos play only while on screen (saves data)
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function setupVideos(root = document) {
    $$("video.auto-video:not([data-ready])", root).forEach((v) => {
      v.dataset.ready = "1";
      v.muted = true;
      if (calm) { v.removeAttribute("autoplay"); v.pause(); return; }
      if (!("IntersectionObserver" in window)) { v.play().catch(() => {}); return; }
      new IntersectionObserver(([en]) => { if (en.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.25 }).observe(v);
    });
  }
  window.OG_VIDEOS = setupVideos;

  // When the products and settings have loaded
  OG.ready.then(() => {
    const tb = $("[data-topbar]");
    if (tb) { tb.textContent = OG.settings.topbar || ""; tb.hidden = !OG.settings.topbar; }
    $$("[data-ig-link]").forEach((a) => { const l = OG.igLink(); if (l) a.href = l; });
    renderCart();
    renderWish();
    setupVideos();
    placeHero();
    onScroll();
    if (OG.loadError) toast("We couldn't load the collection right now. Please refresh the page.");
  });
})();
