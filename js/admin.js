/* OGAI dashboard: sign in, products (photos, video, price), settings. */
(function () {
  "use strict";

  const A = window.OG.admin;
  const CATS = window.OGAI_CATEGORIES || [];
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const catName = (id) => (CATS.find((c) => c.id === id) || {}).name || id || "";
  // Read this before Supabase tidies the address bar
  const isRecovery = /type=recovery/.test(location.hash);

  /* ---------- Small helpers ---------- */
  let toastTimer;
  function toast(msg, bad) {
    const t = $("[data-toast]");
    t.textContent = msg; t.classList.toggle("bad", !!bad); t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), bad ? 6000 : 3000);
  }
  function busy(text) {
    $("[data-busy]").hidden = !text;
    if (text) $("[data-busy-text]").textContent = text;
  }
  const errText = (e) => (e && (e.message || e.error_description)) || "Something went wrong. Please try again.";
  function show(view) { $$("[data-view]").forEach((v) => { v.hidden = v.dataset.view !== view; }); }

  /* ---------- Start ---------- */
  async function start() {
    try {
      if (isRecovery && A.live) { await A.session(); show("newpass"); return; }
      const s = await A.session();
      if (!s) { show("signin"); return; }
      if (!(await A.isAdmin())) { show("denied"); return; }
      openApp();
    } catch (e) {
      show("signin");
      toast(errText(e), true);
    }
  }

  // Sign in
  $("[data-signin]").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target, err = $("[data-err]", f);
    err.hidden = true;
    busy("Signing in…");
    try {
      await A.signIn(f.email.value.trim(), f.password.value);
      busy();
      start();
    } catch (ex) { busy(); err.textContent = errText(ex); err.hidden = false; }
  });
  $("[data-forgot]").addEventListener("click", async () => {
    const email = $("[data-signin]").email.value.trim();
    if (!email) { toast("Type your email first, then tap “Forgot password?” again."); $("[data-signin]").email.focus(); return; }
    busy("Sending email…");
    try { await A.resetPassword(email); toast("Check your email for a link to choose a new password."); }
    catch (ex) { toast(errText(ex), true); }
    busy();
  });
  $("[data-newpass]").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target, err = $("[data-err]", f);
    busy("Saving…");
    try {
      await A.updatePassword(f.password.value);
      history.replaceState(null, "", location.pathname);
      busy(); toast("Password saved."); start();
    } catch (ex) { busy(); err.textContent = errText(ex); err.hidden = false; }
  });
  $$("[data-signout]").forEach((b) => b.addEventListener("click", async () => { await A.signOut(); location.reload(); }));

  /* ---------- App ---------- */
  let products = [];
  let opened = false;

  function openApp() {
    show("app");
    if (opened) return;
    opened = true;
    $("[data-demo]").hidden = A.live;
    $("[data-password]").hidden = !A.live;
    $("[data-filter]").insertAdjacentHTML("beforeend", CATS.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join("") + `<option value="__hidden">Hidden from website</option>`);
    $("[data-cat-select]").innerHTML = CATS.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join("");
    loadProducts();
    loadSettings();
  }

  // Tabs
  $$("[data-tab]").forEach((t) => t.addEventListener("click", () => {
    $$("[data-tab]").forEach((x) => x.setAttribute("aria-selected", String(x === t)));
    $$("[data-panel]").forEach((p) => { p.hidden = p.dataset.panel !== t.dataset.tab; });
  }));

  $("[data-reset-demo]").addEventListener("click", () => {
    if (!confirm("Reset the demo? Your demo changes in this browser will be removed.")) return;
    A.resetDemo(); location.reload();
  });

  /* ---------- Products list ---------- */
  async function loadProducts() {
    try { products = await A.listProducts(); }
    catch (e) { toast(errText(e), true); products = []; }
    renderList();
  }

  let currency = "$";
  const money = (price) => {
    if (price === null || price === undefined || price === "") return null;
    const n = Number(price);
    const txt = n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
    return currency.length <= 1 ? currency + txt : txt + " " + currency;
  };

  function renderList() {
    const q = $("[data-search]").value.trim().toLowerCase();
    const f = $("[data-filter]").value;
    $("[data-total]").textContent = products.length ? "(" + products.length + ")" : "";
    $("[data-empty]").hidden = products.length > 0;
    const filtering = q || f;
    const list = products.filter((p) =>
      (!q || (p.name + " " + (p.description || "")).toLowerCase().includes(q)) &&
      (!f || (f === "__hidden" ? p.active === false : p.category === f)));
    $("[data-list]").innerHTML = list.map((p) => {
      const i = products.indexOf(p);
      const price = money(p.price);
      return `<li class="pitem${p.active === false ? " off" : ""}">
        ${p.images && p.images[0] ? `<img class="pthumb" src="${esc(p.images[0])}" alt="" loading="lazy">` : `<span class="pthumb"></span>`}
        <button class="pmain" data-edit="${esc(p.id)}">
          <span class="pname">${esc(p.name)}</span>
          <span class="pmeta">
            <span>${esc(catName(p.category))}</span> ·
            <span class="${price ? "" : "ask"}">${price ? esc(price) : "Ask for price"}</span>
            ${p.tag === "new" ? `<span class="badge new">New</span>` : ""}
            ${p.tag === "sold" ? `<span class="badge sold">Sold out</span>` : ""}
            ${p.video ? `<span class="badge">Video</span>` : ""}
            ${p.active === false ? `<span class="badge hidden">Hidden</span>` : ""}
          </span>
        </button>
        <span class="pactions">
          ${filtering ? "" : `<button class="iconbtn" data-move="${i}" data-d="-1" aria-label="Move up" ${i === 0 ? "disabled" : ""}>↑</button>
          <button class="iconbtn" data-move="${i}" data-d="1" aria-label="Move down" ${i === products.length - 1 ? "disabled" : ""}>↓</button>`}
          <button class="iconbtn" data-edit="${esc(p.id)}" aria-label="Edit ${esc(p.name)}">✎</button>
        </span>
      </li>`;
    }).join("") || (products.length ? `<li class="muted">No products match.</li>` : "");
  }
  $("[data-search]").addEventListener("input", renderList);
  $("[data-filter]").addEventListener("change", renderList);

  $("[data-list]").addEventListener("click", async (e) => {
    const ed = e.target.closest("[data-edit]");
    if (ed) { openEditor(products.find((p) => String(p.id) === ed.dataset.edit)); return; }
    const mv = e.target.closest("[data-move]");
    if (mv) {
      const i = Number(mv.dataset.move), j = i + Number(mv.dataset.d);
      if (j < 0 || j >= products.length) return;
      [products[i], products[j]] = [products[j], products[i]];
      renderList();
      try { await A.reorder(products.map((p) => p.id)); }
      catch (ex) { toast(errText(ex), true); loadProducts(); }
    }
  });
  $$("[data-new]").forEach((b) => b.addEventListener("click", () => openEditor(null)));
  $("[data-import]").addEventListener("click", async () => {
    busy("Adding starter products…");
    try { await A.importStarter(); await loadProducts(); toast("Starter products added. Now add your prices!"); }
    catch (e) { toast(errText(e), true); }
    busy();
  });

  /* ---------- Editor ---------- */
  const sheet = $("[data-sheet]");
  const form = $("[data-editor]");
  let draft = null;
  let dirty = false;

  function openEditor(p) {
    draft = p ? JSON.parse(JSON.stringify(p)) : { id: null, name: "", category: CATS[0] ? CATS[0].id : "", price: null, description: "", details: [], images: [], video: null, tag: "new", active: true, sort_order: 0 };
    if (!draft.images) draft.images = [];
    if (!Array.isArray(draft.details)) draft.details = [];
    $("#ed-title").textContent = p ? "Edit product" : "New product";
    form.name.value = draft.name || "";
    form.category.value = draft.category || (CATS[0] && CATS[0].id) || "";
    form.price.value = draft.price === null || draft.price === undefined ? "" : draft.price;
    form.description.value = draft.description || "";
    $$('input[name="tag"]', form).forEach((r) => { r.checked = r.value === (draft.tag || ""); });
    form.active.checked = draft.active !== false;
    $("[data-cur]").textContent = currency;
    $("[data-delete]").hidden = !p;
    renderPhotos(); renderVideo(); renderDetails();
    dirty = false;
    sheet.classList.add("open"); sheet.setAttribute("aria-hidden", "false"); document.body.classList.add("locked");
    $(".sheet-body").scrollTop = 0;
  }
  function closeEditor(force) {
    if (!force && dirty && !confirm("Close without saving your changes?")) return;
    sheet.classList.remove("open"); sheet.setAttribute("aria-hidden", "true"); document.body.classList.remove("locked");
    draft = null;
  }
  form.addEventListener("input", () => { dirty = true; });
  $("[data-close]").addEventListener("click", () => closeEditor());
  sheet.addEventListener("click", (e) => { if (e.target === sheet) closeEditor(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && sheet.classList.contains("open")) closeEditor(); });

  /* Details: simple "label: value" rows, e.g. Fabric: Velvet */
  const DETAIL_HINTS = {
    "Fabric": "e.g. Velvet, chiffon",
    "Colours": "e.g. Red, green, navy",
    "Sizes": "e.g. S to XL, or made to measure",
    "Includes": "e.g. Dress, trousers and shawl",
    "Embroidery": "e.g. Hand embroidered, gold thread",
    "Making time": "e.g. 2 to 3 weeks",
    "Care": "e.g. Dry clean only"
  };
  const detailsBox = $("[data-details]");
  function readDetails() {
    return $$(".detail-row", detailsBox).map((r) => ({
      label: $("[data-d-label]", r).value, value: $("[data-d-value]", r).value
    }));
  }
  function renderDetails(focusLast) {
    const rows = draft.details;
    detailsBox.innerHTML = rows.length ? rows.map((d, i) => `
      <div class="detail-row">
        <input data-d-label maxlength="40" placeholder="Title" value="${esc(d.label || "")}" aria-label="Detail title">
        <input data-d-value maxlength="200" placeholder="${esc(DETAIL_HINTS[d.label] || "Write the detail")}" value="${esc(d.value || "")}" aria-label="Detail">
        <span class="detail-tools">
          <button type="button" data-d-move="${i}" data-d="-1" aria-label="Move up" ${i === 0 ? "disabled" : ""}>↑</button>
          <button type="button" data-d-move="${i}" data-d="1" aria-label="Move down" ${i === rows.length - 1 ? "disabled" : ""}>↓</button>
          <button type="button" data-d-del="${i}" aria-label="Remove detail">✕</button>
        </span>
      </div>`).join("") : `<p class="details-empty">No details yet. Tap a button below to add one.</p>`;
    if (focusLast && rows.length) {
      const last = $$(".detail-row", detailsBox).pop();
      $(rows[rows.length - 1].label ? "[data-d-value]" : "[data-d-label]", last).focus();
    }
  }
  $$("[data-add-detail]").forEach((b) => b.addEventListener("click", () => {
    draft.details = readDetails();
    draft.details.push({ label: b.dataset.addDetail, value: "" });
    dirty = true; renderDetails(true);
  }));
  detailsBox.addEventListener("click", (e) => {
    const mv = e.target.closest("[data-d-move]");
    const del = e.target.closest("[data-d-del]");
    if (!mv && !del) return;
    draft.details = readDetails();
    if (mv) {
      const i = Number(mv.dataset.dMove), j = i + Number(mv.dataset.d);
      [draft.details[i], draft.details[j]] = [draft.details[j], draft.details[i]];
    } else draft.details.splice(Number(del.dataset.dDel), 1);
    dirty = true; renderDetails();
  });

  function renderPhotos() {
    const n = draft.images.length;
    $("[data-photos]").innerHTML = draft.images.map((src, i) => `
      <div class="ph">
        <img src="${esc(src)}" alt="Photo ${i + 1}">
        ${i === 0 ? `<span class="cover">Cover</span>` : ""}
        <div class="ph-tools">
          <button type="button" data-ph-move="${i}" data-d="-1" aria-label="Move photo left" ${i === 0 ? "disabled" : ""}>←</button>
          <button type="button" data-ph-del="${i}" aria-label="Remove photo">✕</button>
          <button type="button" data-ph-move="${i}" data-d="1" aria-label="Move photo right" ${i === n - 1 ? "disabled" : ""}>→</button>
        </div>
      </div>`).join("");
  }
  $("[data-photos]").addEventListener("click", (e) => {
    const mv = e.target.closest("[data-ph-move]");
    const del = e.target.closest("[data-ph-del]");
    if (mv) {
      const i = Number(mv.dataset.phMove), j = i + Number(mv.dataset.d);
      [draft.images[i], draft.images[j]] = [draft.images[j], draft.images[i]];
    } else if (del) {
      draft.images.splice(Number(del.dataset.phDel), 1);
    } else return;
    dirty = true; renderPhotos();
  });

  async function addPhotos(files) {
    files = [...files].filter((f) => f.type.startsWith("image/"));
    if (!files.length) return;
    let done = 0;
    for (const f of files) {
      busy(`Uploading photo ${done + 1} of ${files.length}…`);
      try { draft.images.push(await A.uploadImage(f)); dirty = true; renderPhotos(); }
      catch (e) { toast(errText(e), true); }
      done++;
    }
    busy();
  }
  $("[data-add-photos]").addEventListener("change", (e) => { addPhotos(e.target.files); e.target.value = ""; });

  function renderVideo() {
    $("[data-video-box]").innerHTML = draft.video
      ? `<video src="${esc(draft.video)}" controls muted playsinline preload="metadata"></video><button type="button" class="btn btn-sm" data-video-del>Remove</button>`
      : "";
    $("[data-video-drop]").hidden = !!draft.video;
  }
  $("[data-video-box]").addEventListener("click", (e) => {
    if (e.target.closest("[data-video-del]")) { draft.video = null; dirty = true; renderVideo(); }
  });
  $("[data-add-video]").addEventListener("change", async (e) => {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f) return;
    busy("Uploading video… this can take a minute");
    try { draft.video = await A.uploadVideo(f); dirty = true; renderVideo(); toast("Video added."); }
    catch (ex) { toast(errText(ex), true); }
    busy();
  });

  // Drag and drop photos on a computer
  $$(".drop").forEach((d) => {
    d.addEventListener("dragover", (e) => { e.preventDefault(); d.classList.add("over"); });
    d.addEventListener("dragleave", () => d.classList.remove("over"));
    d.addEventListener("drop", (e) => {
      e.preventDefault(); d.classList.remove("over");
      if (d.querySelector("[data-add-photos]")) addPhotos(e.dataTransfer.files);
    });
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = form.name.value.trim();
    if (!name) { toast("Please give the product a name.", true); form.name.focus(); return; }
    if (!draft.images.length && !confirm("This product has no photo yet. Save anyway?")) return;
    const price = form.price.value.trim();
    if (price !== "" && !(Number(price) >= 0)) { toast("The price must be a number.", true); form.price.focus(); return; }
    Object.assign(draft, {
      name,
      category: form.category.value,
      price,
      description: form.description.value,
      details: readDetails(),
      tag: ($('input[name="tag"]:checked', form) || {}).value || "",
      active: form.active.checked
    });
    if (!draft.id) draft.sort_order = products.length ? Math.min(...products.map((p) => Number(p.sort_order) || 0)) - 10 : 10; // new items go first
    busy("Saving…");
    try {
      await A.saveProduct(draft);
      closeEditor(true);
      await loadProducts();
      toast("Saved. It's on the website now.");
    } catch (ex) { toast(errText(ex), true); }
    busy();
  });

  $("[data-delete]").addEventListener("click", async () => {
    if (!draft || !draft.id) return;
    if (!confirm(`Delete “${draft.name}”? This cannot be undone.\n\nTip: to hide it for a while instead, untick “Show on the website”.`)) return;
    busy("Deleting…");
    try { await A.deleteProduct(draft.id); closeEditor(true); await loadProducts(); toast("Deleted."); }
    catch (ex) { toast(errText(ex), true); }
    busy();
  });

  /* ---------- Settings ---------- */
  const sForm = $("[data-settings]");
  const fields = ["whatsapp", "instagram", "currency", "topbar", "hero_title", "hero_text", "about_text"];
  function updateWaTest() {
    const n = sForm.whatsapp.value.replace(/\D/g, "");
    const a = $("[data-wa-test]");
    a.hidden = n.length < 8;
    a.href = "https://wa.me/" + n + "?text=" + encodeURIComponent("Test from the OGAI website");
  }
  async function loadSettings() {
    try {
      const s = await A.getSettings();
      fields.forEach((k) => { sForm[k].value = s[k] || ""; });
      if (s.whatsapp) sForm.whatsapp.value = "+" + s.whatsapp;
      currency = s.currency || "$";
      updateWaTest();
      renderList();
    } catch (e) { toast(errText(e), true); }
  }
  sForm.whatsapp.addEventListener("input", updateWaTest);
  sForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const n = sForm.whatsapp.value.replace(/\D/g, "");
    if (n && n.startsWith("0")) { toast("Start the WhatsApp number with the country code (for example 93), not 0.", true); sForm.whatsapp.focus(); return; }
    const s = {};
    fields.forEach((k) => { s[k] = sForm[k].value; });
    busy("Saving…");
    try { await A.saveSettings(s); await loadSettings(); toast("Settings saved."); }
    catch (ex) { toast(errText(ex), true); }
    busy();
  });

  $("[data-password]").addEventListener("submit", async (e) => {
    e.preventDefault();
    busy("Saving…");
    try { await A.updatePassword(e.target.password.value); e.target.reset(); toast("Password changed."); }
    catch (ex) { toast(errText(ex), true); }
    busy();
  });

  start();
})();
