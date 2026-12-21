/* OGAI Collection: data layer.
   Live mode  (Supabase keys set in config.js): products, photos, videos and settings
              come from her Supabase project, and the dashboard saves there.
   Demo mode  (no keys yet): starter products from products.js; dashboard changes are
              saved only in this browser, so the dashboard can be shown before setup. */
(function () {
  "use strict";

  const CFG = window.OGAI_CONFIG || {};
  const STARTER = window.OGAI_STARTER_PRODUCTS || [];
  const STARTER_SETTINGS = window.OGAI_STARTER_SETTINGS || {};
  const LIVE = Boolean(CFG.supabaseUrl && CFG.supabaseAnonKey);
  const SUPABASE_JS = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/dist/umd/supabase.min.js";
  const DEMO_KEY = "ogai-demo-v1";
  const BUCKET = "media";

  const clone = (x) => JSON.parse(JSON.stringify(x));
  const bySort = (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0) || String(b.created_at || "").localeCompare(String(a.created_at || ""));

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src; s.onload = resolve; s.onerror = () => reject(new Error("Could not load " + src));
      document.head.appendChild(s);
    });
  }

  // One shared connection, even when several parts of the page ask at the same moment
  let sbPromise = null;
  function client() {
    if (!LIVE) return Promise.resolve(null);
    if (!sbPromise) {
      sbPromise = (window.supabase ? Promise.resolve() : loadScript(SUPABASE_JS))
        .then(() => window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey))
        .catch((e) => { sbPromise = null; throw e; });
    }
    return sbPromise;
  }

  /* ---------- Demo storage ---------- */
  function readDemo() {
    try { return JSON.parse(localStorage.getItem(DEMO_KEY)) || {}; } catch (e) { return {}; }
  }
  function writeDemo(data) {
    try { localStorage.setItem(DEMO_KEY, JSON.stringify(data)); }
    catch (e) { throw new Error("This browser is out of space for demo photos. Connect Supabase to save for real."); }
  }
  function demoProducts() { return clone(readDemo().products || STARTER); }
  function demoSettings() { return Object.assign({}, STARTER_SETTINGS, readDemo().settings || {}); }

  function withFallbacks(s) {
    const out = Object.assign({}, STARTER_SETTINGS, s || {});
    out.whatsapp = String(out.whatsapp || CFG.whatsapp || "").replace(/\D/g, "");
    out.instagram = String(out.instagram || CFG.instagram || "").replace(/^@/, "").trim();
    out.currency = out.currency || CFG.currency || "$";
    return out;
  }

  /* ---------- Public store ---------- */
  const OG = {
    live: LIVE,
    products: [],
    settings: withFallbacks({}),
    categories: window.OGAI_CATEGORIES || [],
    loadError: null
  };

  OG.ready = (async () => {
    try {
      if (LIVE) {
        const c = await client();
        const [p, s] = await Promise.all([
          c.from("products").select("*").eq("active", true).order("sort_order").order("created_at", { ascending: false }),
          c.from("store_settings").select("*").eq("id", 1).maybeSingle()
        ]);
        if (p.error) throw p.error;
        OG.products = p.data || [];
        OG.settings = withFallbacks(s.data);
      } else {
        OG.products = demoProducts().filter((p) => p.active !== false).sort(bySort);
        OG.settings = withFallbacks(demoSettings());
      }
    } catch (e) {
      console.error(e);
      OG.loadError = e;
      OG.products = [];
    }
    return OG;
  })();

  OG.byId = (id) => {
    const hit = OG.products.find((p) => String(p.id) === String(id));
    if (hit) return hit;
    // Old links used short names (e.g. "magenta-gold-dress"); match them by their first photo
    const old = STARTER.find((p) => p.id === id);
    const img = old && old.images && old.images[0];
    return img ? OG.products.find((p) => (p.images || [])[0] === img) : undefined;
  };
  OG.catName = (id) => (OG.categories.find((c) => c.id === id) || {}).name || (id ? id.replace(/-/g, " ") : "");

  OG.money = (price) => {
    if (price === null || price === undefined || price === "") return null;
    const n = Number(price);
    const txt = n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
    const c = OG.settings.currency || "$";
    return c.length <= 1 ? c + txt : txt + " " + c;
  };

  OG.productUrl = (p) => new URL("product.html?id=" + encodeURIComponent(p.id), location.href).href;

  // WhatsApp link with a ready-made message (null if no number is set yet)
  OG.waLink = (text) => OG.settings.whatsapp ? "https://wa.me/" + OG.settings.whatsapp + (text ? "?text=" + encodeURIComponent(text) : "") : null;
  OG.igLink = () => OG.settings.instagram ? "https://www.instagram.com/" + OG.settings.instagram + "/" : null;
  OG.igDm = () => OG.settings.instagram ? "https://ig.me/m/" + OG.settings.instagram : null;

  OG.orderText = (p) => {
    const price = OG.money(p.price);
    return "Hello OGAI Collection! I would like to order:\n" +
      "• " + p.name + (price ? " (" + price + ")" : "") + "\n" +
      OG.productUrl(p);
  };

  /* ---------- Admin (dashboard) ---------- */
  function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "item"; }

  async function resizeImage(file, maxSide, quality) {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((resolve, reject) => {
        const i = new Image(); i.onload = () => resolve(i); i.onerror = () => reject(new Error("This file is not a photo we can read.")); i.src = url;
      });
      const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.naturalWidth * scale);
      canvas.height = Math.round(img.naturalHeight * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      return await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
    } finally { URL.revokeObjectURL(url); }
  }
  const blobToDataUrl = (blob) => new Promise((resolve) => { const r = new FileReader(); r.onload = () => resolve(r.result); r.readAsDataURL(blob); });

  OG.admin = {
    live: LIVE,

    async session() {
      if (!LIVE) return { demo: true, email: "demo" };
      const { data } = await (await client()).auth.getSession();
      return data.session ? { email: data.session.user.email, id: data.session.user.id } : null;
    },
    async signIn(email, password) {
      const { error } = await (await client()).auth.signInWithPassword({ email, password });
      if (error) throw new Error(error.message === "Invalid login credentials" ? "Wrong email or password." : error.message);
    },
    async signOut() { if (LIVE) await (await client()).auth.signOut(); },
    async resetPassword(email) {
      const { error } = await (await client()).auth.resetPasswordForEmail(email, { redirectTo: new URL("admin.html", location.href).href });
      if (error) throw error;
    },
    async updatePassword(password) {
      const { error } = await (await client()).auth.updateUser({ password });
      if (error) throw error;
    },
    async isAdmin() {
      if (!LIVE) return true;
      const { data, error } = await (await client()).rpc("is_admin");
      if (error) throw error;
      return Boolean(data);
    },

    async listProducts() {
      if (!LIVE) return demoProducts().sort(bySort);
      const { data, error } = await (await client()).from("products").select("*").order("sort_order").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },

    async saveProduct(p) {
      const row = {
        name: p.name.trim(),
        category: p.category,
        price: p.price === "" || p.price === null || p.price === undefined ? null : Number(p.price),
        description: (p.description || "").trim(),
        details: (p.details || [])
          .map((d) => ({ label: String(d.label || "").trim(), value: String(d.value || "").trim() }))
          .filter((d) => d.value),
        images: p.images || [],
        video: p.video || null,
        tag: p.tag || "",
        active: p.active !== false,
        sort_order: Number(p.sort_order) || 0
      };
      if (!LIVE) {
        const list = demoProducts();
        if (p.id) {
          const i = list.findIndex((x) => x.id === p.id);
          if (i >= 0) list[i] = Object.assign(list[i], row); else list.push(Object.assign({ id: p.id }, row));
        } else {
          list.push(Object.assign({ id: slug(row.name) + "-" + Date.now().toString(36), created_at: new Date().toISOString() }, row));
        }
        writeDemo(Object.assign(readDemo(), { products: list }));
        return;
      }
      const c = await client();
      const res = p.id ? await c.from("products").update(row).eq("id", p.id) : await c.from("products").insert(row);
      if (res.error) throw res.error;
    },

    async deleteProduct(id) {
      if (!LIVE) {
        writeDemo(Object.assign(readDemo(), { products: demoProducts().filter((x) => x.id !== id) }));
        return;
      }
      const { error } = await (await client()).from("products").delete().eq("id", id);
      if (error) throw error;
    },

    async reorder(ids) {
      if (!LIVE) {
        const list = demoProducts();
        ids.forEach((id, i) => { const p = list.find((x) => x.id === id); if (p) p.sort_order = (i + 1) * 10; });
        writeDemo(Object.assign(readDemo(), { products: list }));
        return;
      }
      const c = await client();
      for (let i = 0; i < ids.length; i++) {
        const { error } = await c.from("products").update({ sort_order: (i + 1) * 10 }).eq("id", ids[i]);
        if (error) throw error;
      }
    },

    // Photos are resized in the browser first (fast pages, small storage use)
    async uploadImage(file) {
      if (!LIVE) return blobToDataUrl(await resizeImage(file, 900, 0.8));
      const blob = await resizeImage(file, 1600, 0.85);
      const c = await client();
      const path = "products/" + Date.now() + "-" + Math.random().toString(36).slice(2, 8) + ".jpg";
      const { error } = await c.storage.from(BUCKET).upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000" });
      if (error) throw error;
      return c.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
    },

    async uploadVideo(file) {
      if (!LIVE) throw new Error("Videos can be uploaded once the dashboard is connected (Supabase). In demo mode only photos are saved.");
      if (file.size > 50 * 1024 * 1024) throw new Error("This video is larger than 50 MB. Please send a shorter video (under about 1 minute).");
      const c = await client();
      const ext = (file.name.split(".").pop() || "mp4").toLowerCase().replace(/[^a-z0-9]/g, "") || "mp4";
      const path = "videos/" + Date.now() + "-" + Math.random().toString(36).slice(2, 8) + "." + ext;
      const { error } = await c.storage.from(BUCKET).upload(path, file, { contentType: file.type || "video/mp4", cacheControl: "31536000" });
      if (error) throw error;
      return c.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
    },

    async getSettings() {
      if (!LIVE) return withFallbacks(demoSettings());
      const { data, error } = await (await client()).from("store_settings").select("*").eq("id", 1).maybeSingle();
      if (error) throw error;
      return withFallbacks(data);
    },

    async saveSettings(s) {
      const row = {
        whatsapp: String(s.whatsapp || "").replace(/\D/g, ""),
        instagram: String(s.instagram || "").replace(/^@/, "").trim(),
        currency: (s.currency || "$").trim(),
        topbar: (s.topbar || "").trim(),
        hero_title: (s.hero_title || "").trim(),
        hero_text: (s.hero_text || "").trim(),
        about_text: (s.about_text || "").trim()
      };
      if (!LIVE) { writeDemo(Object.assign(readDemo(), { settings: row })); return; }
      const { error } = await (await client()).from("store_settings").upsert(Object.assign({ id: 1 }, row));
      if (error) throw error;
    },

    // First-time setup: copy the starter products into her empty database
    async importStarter() {
      if (!LIVE) { writeDemo(Object.assign(readDemo(), { products: clone(STARTER) })); return; }
      const c = await client();
      const { count, error: countErr } = await c.from("products").select("id", { count: "exact", head: true });
      if (countErr) throw countErr;
      if (count > 0) throw new Error("Your products are already there. Pull down or reload the page to see them.");
      const rows = STARTER.map((p) => ({
        name: p.name, category: p.category, price: null, description: p.description,
        images: p.images.slice(), video: null, // site-relative paths, so they work on any domain
        tag: p.tag, active: true, sort_order: p.sort_order
      }));
      const { error } = await (await client()).from("products").insert(rows);
      if (error) throw error;
    },

    resetDemo() { try { localStorage.removeItem(DEMO_KEY); } catch (e) { /* ignore */ } }
  };

  window.OG = OG;
})();
