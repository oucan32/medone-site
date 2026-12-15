/* =========================================================
   MedOne · core: icons, storage, cart, payment config, shell (English)
   ========================================================= */
window.MED = window.MED || {};
(function (M) {
  'use strict';

  /* ---------- Icons (payload comes from data.js → MED_ICONS) ---------- */
  M.iconRaw = function (name) {
    const map = window.MED_ICONS || {};
    return map[name] || map.grid || '<rect x="3" y="3" width="18" height="18" rx="4"/>';
  };
  M.icon = function (name, cls) {
    return '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.7" ' +
      'stroke-linecap="round" stroke-linejoin="round"' + (cls ? ' class="' + cls + '"' : '') + '>' +
      M.iconRaw(name) + '</svg>';
  };

  /* Surface runtime errors on the demo pages */
  window.addEventListener('error', function (e) {
    try {
      if (M.__errShown) return;
      M.__errShown = true;
      M.toast('Script error: ' + (e.message || 'unknown'), 'warn');
      console.error('[MedOne]', e.error || e.message);
    } catch (_) {}
  });

  /* ---------- Helpers ---------- */
  const clone = (o) => JSON.parse(JSON.stringify(o));
  M.clone = clone;
  M.uid = function (n) { return Math.random().toString(36).slice(2, 2 + (n || 8)).toUpperCase(); };
  M.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  };
  M.money = function (n, withCur) {
    if (n == null || isNaN(n)) return 'On request';
    const v = Number(n);
    const s = v.toLocaleString('en-US', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 });
    return (withCur === false ? '' : '¥') + s;
  };
  M.usd = function (cny, rate) { return (cny / (rate || 7.2)).toFixed(2); };
  M.hkd = function (cny, rate) { return Math.round(cny * (rate || 1.085)).toLocaleString('en-US'); };
  M.units = function (unit, qty) {
    if (Number(qty) === 1) return unit;
    const map = { box: 'boxes', pc: 'pcs', lens: 'lenses', set: 'sets', unit: 'units', pack: 'packs' };
    return map[unit] || unit + 's';
  };
  M.dateTime = function (ts) {
    const d = new Date(ts);
    const p = (x) => String(x).padStart(2, '0');
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  };
  M.catOf = function (id) { return M.categories.find(c => c.id === id) || { name: 'Other', id: id, icon: 'box' }; };
  M.prodOf = function (id) { return M.products.find(p => p.id === id); };

  /* ---------- Storage ---------- */
  const store = {
    get(k, fb) {
      try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch (e) { return fb; }
    },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  };
  M.store = store;

  /* ---------- API layer (optional: works with server.js, falls back to localStorage) ---------- */
  M.api = {
    online: false,
    token: function () { try { return localStorage.getItem('medone.token') || ''; } catch (e) { return ''; } },
    setToken: function (t) {
      try { if (t) localStorage.setItem('medone.token', t); else localStorage.removeItem('medone.token'); } catch (e) {}
    },
    call: async function (url, opts) {
      opts = opts || {};
      const headers = Object.assign({}, opts.headers || {});
      if (opts.body !== undefined) headers['Content-Type'] = 'application/json';
      const t = M.api.token();
      if (t) headers['Authorization'] = 'Bearer ' + t;
      const res = await fetch(url, {
        method: opts.method || 'GET',
        headers: headers,
        cache: 'no-store',
        body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined
      });
      let data = null;
      try { data = await res.json(); } catch (e) {}
      if (!res.ok) {
        const err = new Error((data && data.error) || ('HTTP ' + res.status));
        err.status = res.status;
        err.data = data;
        throw err;
      }
      return data;
    }
  };

  /* Boot: sync server config, then run the page */
  M.boot = function (cb) {
    let finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      try { cb && cb(); } catch (e) { console.error(e); }
    };
    const timer = setTimeout(done, 2500);
    fetch('/api/health', { cache: 'no-store' })
      .then(r => (r.ok ? r.json() : null))
      .then(h => {
        if (!h || !h.ok) { M.api.online = false; return null; }
        M.api.online = true;
        return fetch('/api/bootstrap', { cache: 'no-store' })
          .then(r => (r.ok ? r.json() : null))
          .then(b => {
            if (b && b.settings) store.set(M.keys.settings, b.settings);
            if (b && Array.isArray(b.payments) && b.payments.length) store.set(M.keys.payments, b.payments);
          });
      })
      .catch(() => { M.api.online = false; })
      .then(() => { clearTimeout(timer); done(); });
  };


  /* ---------- Settings ---------- */
  M.settings = function () { return Object.assign({}, M.defaultSettings, store.get(M.keys.settings, {})); };
  M.saveSettings = function (s) {
    store.set(M.keys.settings, s);
    if (M.api.online) {
      M.api.call('/api/settings', { method: 'PUT', body: { settings: s } })
        .catch(e => M.toast('Server save failed: ' + e.message, 'warn'));
    }
  };
  M.resetSettings = function () { store.del(M.keys.settings); };

  /* ---------- Payment channels ---------- */
  M.payments = function () {
    const saved = store.get(M.keys.payments, null);
    if (!Array.isArray(saved) || !saved.length) return clone(M.defaultPayments);
    return saved;
  };
  M.savePayments = function (list) {
    store.set(M.keys.payments, list);
    window.dispatchEvent(new CustomEvent('med:payments'));
    if (M.api.online) {
      M.api.call('/api/payments', { method: 'PUT', body: { payments: list } })
        .catch(e => M.toast('Server save failed: ' + e.message, 'warn'));
    }
  };
  M.resetPayments = function () { store.del(M.keys.payments); window.dispatchEvent(new CustomEvent('med:payments')); };
  M.payTypeLabel = {
    offline: 'Bank transfer', qr: 'QR payment', redirect: 'Hosted checkout', crypto: 'Crypto',
    installment: 'Instalments', cod: 'Cash on delivery', invoice: 'Account terms'
  };
  M.eligible = function (m, amount) {
    if (!m.enabled) return { ok: false, reason: 'Disabled' };
    if (m.minAmount && amount < m.minAmount) return { ok: false, reason: 'Available from ¥' + M.money(m.minAmount, false) };
    if (m.maxAmount && amount > m.maxAmount) return { ok: false, reason: 'Single order limit ¥' + M.money(m.maxAmount, false) };
    return { ok: true, reason: '' };
  };
  M.payFee = function (m, amount) {
    const pct = (Number(m.feePercent) || 0) / 100 * amount;
    const fix = Number(m.feeFixed) || 0;
    return Math.round((pct + fix) * 100) / 100;
  };

  /* ---------- Cart ---------- */
  const cart = {
    all() {
      const raw = store.get(M.keys.cart, []);
      return (Array.isArray(raw) ? raw : [])
        .map(it => ({ id: it.id, qty: Math.max(1, Number(it.qty) || 1), p: M.prodOf(it.id) }))
        .filter(it => !!it.p);
    },
    count() { return cart.all().reduce((a, b) => a + b.qty, 0); },
    pricedTotal() {
      return cart.all().reduce((sum, it) => sum + (it.p.price == null ? 0 : it.p.price * it.qty), 0);
    },
    hasQuote() { return cart.all().some(it => it.p.price == null); },
    add(id, qty) {
      const list = cart.all().map(it => ({ id: it.id, qty: it.qty }));
      const hit = list.find(x => x.id === id);
      if (hit) hit.qty += (qty || 1); else list.push({ id: id, qty: qty || 1 });
      store.set(M.keys.cart, list); cart.sync();
      return cart.count();
    },
    setQty(id, qty) {
      const list = cart.all().map(it => ({ id: it.id, qty: it.id === id ? Math.max(1, qty) : it.qty }));
      store.set(M.keys.cart, list); cart.sync();
    },
    remove(id) {
      store.set(M.keys.cart, cart.all().filter(it => it.id !== id).map(it => ({ id: it.id, qty: it.qty })));
      cart.sync();
    },
    clear() { store.set(M.keys.cart, []); cart.sync(); },
    sync() {
      const n = cart.count();
      document.querySelectorAll('[data-cart-count]').forEach(el => {
        el.textContent = n;
        el.classList.toggle('is-empty', n === 0);
      });
      window.dispatchEvent(new CustomEvent('med:cart'));
    }
  };
  M.cart = cart;

  /* ---------- Orders ---------- */
  M.orders = {
    all() { const r = store.get(M.keys.orders, []); return Array.isArray(r) ? r : []; },
    add(o) { const l = M.orders.all(); l.unshift(o); store.set(M.keys.orders, l); return o; },
    update(no, patch) {
      const l = M.orders.all().map(o => o.no === no ? Object.assign({}, o, patch) : o);
      store.set(M.keys.orders, l); return l;
    },
    remove(no) { store.set(M.keys.orders, M.orders.all().filter(o => o.no !== no)); },

    /* --- server-backed operations (no-ops on a static host) --- */
    create(payload) { return M.api.call('/api/orders', { method: 'POST', body: payload }); },
    refresh() {
      if (!M.api.online) return Promise.resolve(M.orders.all());
      return M.api.call('/api/orders').then(d => {
        store.set(M.keys.orders, d.orders || []);
        return M.orders.all();
      });
    },
    setStatus(no, status) { return M.api.call('/api/orders/' + no, { method: 'PATCH', body: { status } }); },
    removeRemote(no) { return M.api.call('/api/orders/' + no, { method: 'DELETE' }); },
    markPaid(no, phone) { return M.api.call('/api/orders/' + no + '/paid', { method: 'POST', body: { phone } }); },
    uploadReceipt(no, phone, data) { return M.api.call('/api/orders/' + no + '/receipt', { method: 'POST', body: { phone, data } }); }
  };
  M.newOrderNo = function () {
    const d = new Date(), p = x => String(x).padStart(2, '0');
    return 'MD' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + M.uid(5);
  };

  /* ---------- Toast ---------- */
  M.toast = function (msg, type) {
    let box = document.querySelector('.toasts');
    if (!box) { box = document.createElement('div'); box.className = 'toasts'; document.body.appendChild(box); }
    const el = document.createElement('div');
    el.className = 'toast' + (type === 'warn' ? ' toast--warn' : '');
    el.innerHTML = M.icon(type === 'warn' ? 'zap' : 'check') + '<span>' + M.esc(msg) + '</span>';
    box.appendChild(el);
    setTimeout(() => { el.style.transition = 'opacity .25s, transform .25s'; el.style.opacity = '0'; el.style.transform = 'translateY(8px)'; }, 2100);
    setTimeout(() => el.remove(), 2450);
  };

  M.copy = async function (text) {
    try {
      await navigator.clipboard.writeText(text);
      M.toast('Copied to clipboard');
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); M.toast('Copied to clipboard'); } catch (err) { M.toast('Copy failed — please select manually', 'warn'); }
      ta.remove();
    }
  };

  /* ---------- Category palette ---------- */
  M.catTone = {
    imaging:    ['#0d6273', '#7fd3d8', '#eaf7f8'],
    monitor:    ['#1c5f9e', '#7fc0ea', '#eaf3fb'],
    surgery:    ['#0f6f64', '#7ed6c2', '#e8f8f3'],
    ivd:        ['#5b4a9e', '#b7a7ea', '#f0edfb'],
    dental:     ['#0b7f95', '#8ad7e2', '#e9f8fa'],
    ophthal:    ['#22558f', '#8fbce8', '#eaf2fc'],
    rehab:      ['#a06a1c', '#f0c184', '#fdf4e6'],
    lab:        ['#2f6f52', '#8fd2ae', '#ecf7f1'],
    home:       ['#a8532a', '#f2b795', '#fdf1ea'],
    consumable: ['#3f6070', '#a9c6d3', '#eef4f7']
  };
  M.catToneOf = function (cat) { return M.catTone[cat] || ['#0e7c8c', '#8ad7e2', '#eaf7f8']; };

  /* ---------- Product artwork: real photo when available, SVG otherwise ---------- */
  M.imageFor = function (p) {
    const map = M.images || {};
    return map[p.id] || '';
  };
  M.hashOf = function (s) {
    let h = 0;
    s = String(s);
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return h;
  };
  let uid = 0;
  M.thumb = function (p, variant) {
    const src = M.imageFor(p);
    if (src) {
      return '<img class="ph" src="' + src + '" alt="' + M.esc(p.name) + '" loading="lazy" decoding="async">';
    }
    const v = variant || 0;
    const [c1, c2, c3] = M.catToneOf(p.cat);
    const cat = M.catOf(p.cat);
    const ic = M.iconRaw(cat.icon);
    const gid = 'g' + (++uid);
    const shift = [0, 18, -14, 10][v % 4];
    const iconSize = [104, 92, 112, 96][v % 4];
    const rot = [-2, 2.5, -1.5, 3][v % 4];
    return '<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + M.esc(p.name) + '">' +
      '<defs>' +
        '<linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0" stop-color="' + c3 + '"/><stop offset="1" stop-color="#ffffff"/>' +
        '</linearGradient>' +
        '<radialGradient id="' + gid + 'r" cx="30%" cy="20%" r="80%">' +
          '<stop offset="0" stop-color="#ffffff" stop-opacity=".85"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/>' +
        '</radialGradient>' +
      '</defs>' +
      '<rect width="400" height="300" fill="url(#' + gid + ')"/>' +
      '<g opacity=".5" stroke="' + c2 + '" stroke-width="1">' +
        '<path d="M0 60h400M0 120h400M0 180h400M0 240h400M60 0v300M140 0v300M220 0v300M300 0v300"/>' +
      '</g>' +
      '<circle cx="' + (300 + shift) + '" cy="58" r="96" fill="' + c2 + '" opacity=".22"/>' +
      '<circle cx="' + (300 + shift) + '" cy="58" r="62" fill="' + c2 + '" opacity=".22"/>' +
      '<circle cx="' + (86 + shift) + '" cy="248" r="74" fill="' + c1 + '" opacity=".1"/>' +
      '<g transform="translate(' + (148 + shift) + ' 62) rotate(' + rot + ' 52 62)">' +
        '<rect x="0" y="0" width="104" height="124" rx="20" fill="#fff" opacity=".96"/>' +
        '<rect x="0" y="0" width="104" height="124" rx="20" fill="none" stroke="' + c1 + '" stroke-opacity=".16"/>' +
        '<g transform="translate(' + ((104 - iconSize) / 2) + ' ' + ((124 - iconSize) / 2) + ') scale(' + (iconSize / 24) + ')" ' +
          'fill="none" stroke="' + c1 + '" stroke-opacity=".92" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">' +
          ic.replace(/<svg[^>]*>|<\/svg>/g, '') +
        '</g>' +
      '</g>' +
      '<rect width="400" height="300" fill="url(#' + gid + 'r)"/>' +
      '<g font-family="Inter,Helvetica,Arial" fill="' + c1 + '">' +
        '<text x="22" y="34" font-size="11" font-weight="700" letter-spacing="2.4" opacity=".55">' + M.esc((p.brand.split(' ')[0] || '').toUpperCase()) + '</text>' +
        '<text x="22" y="280" font-size="10.5" letter-spacing="1.6" opacity=".45">' + M.esc(cat.name.toUpperCase()) + ' · MEDONE</text>' +
      '</g>' +
    '</svg>';
  };

  /* ---------- Placeholder QR (demo graphic, not scannable) ---------- */
  M.qrSvg = function (text, size) {
    const n = 25, cell = 100 / n;
    let h = 2166136261;
    for (let i = 0; i < String(text).length; i++) { h ^= String(text).charCodeAt(i); h = Math.imul(h, 16777619); }
    const rand = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return (h >>> 0) / 4294967296; };
    let cells = '';
    const finder = (x, y) => {
      cells += '<rect x="' + (x * cell) + '" y="' + (y * cell) + '" width="' + (7 * cell) + '" height="' + (7 * cell) + '" fill="#0b2130"/>';
      cells += '<rect x="' + ((x + 1) * cell) + '" y="' + ((y + 1) * cell) + '" width="' + (5 * cell) + '" height="' + (5 * cell) + '" fill="#fff"/>';
      cells += '<rect x="' + ((x + 2) * cell) + '" y="' + ((y + 2) * cell) + '" width="' + (3 * cell) + '" height="' + (3 * cell) + '" fill="#0b2130"/>';
    };
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const inFinder = (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9);
        if (inFinder) continue;
        const blank = (x < 9 && y < 9) || (x > n - 10 && y < 9) || (x < 9 && y > n - 10) || x === 7 || y === 7;
        if (blank) continue;
        if (rand() > 0.52) cells += '<rect x="' + (x * cell) + '" y="' + (y * cell) + '" width="' + cell + '" height="' + cell + '" fill="#0b2130"/>';
      }
    }
    finder(0, 0); finder(n - 7, 0); finder(0, n - 7);
    const px = size || 200;
    return '<svg viewBox="-2 -2 104 104" width="' + px + '" height="' + px + '" shape-rendering="crispEdges">' +
      '<rect x="-2" y="-2" width="104" height="104" fill="#fff"/>' + cells +
      '<rect x="' + (10.2 * cell) + '" y="' + (10.2 * cell) + '" width="' + (4.6 * cell) + '" height="' + (4.6 * cell) + '" rx="1" fill="#fff" stroke="#dfe9ec"/>' +
      '<text x="50" y="' + (13.1 * cell) + '" text-anchor="middle" font-size="4.6" font-family="Inter,Arial" font-weight="700" fill="#0e7c8c">MEDONE</text>' +
    '</svg>';
  };

  /* ---------- Header / footer ---------- */
  M.chrome = function (active) {
    const s = M.settings();
    const cats = M.categories.map(c => {
      const n = M.products.filter(p => p.cat === c.id).length;
      return '<a class="mega-item" href="shop.html?cat=' + c.id + '">' +
        '<span class="mega-ic">' + M.icon(c.icon) + '</span>' +
        '<span><b>' + c.name + '</b><span>' + c.desc + ' · ' + n + ' SKUs</span></span></a>';
    }).join('');

    const head =
      '<div class="topbar"><div class="container">' +
        '<ul class="topbar-list">' +
          '<li>' + M.icon('phone') + '<a href="tel:' + String(s.hotline).replace(/\s/g, '') + '">' + s.hotline + '</a></li>' +
          '<li>' + M.icon('shield') + 'Hong Kong entity · BR ' + M.esc((s.brNo || '').slice(0, 8)) + '</li>' +
          '<li>' + M.icon('truck') + 'Cold-chain delivery, 31 provinces</li>' +
          '<li>' + M.icon('clock') + 'Mon–Sat 09:00–18:00 HKT</li>' +
        '</ul>' +
        '<div class="topbar-right">' +
          '<a href="shop.html?cert=NMPA">Tender catalogue</a>' +
          '<a href="checkout.html">My orders</a>' +
          '<a href="admin.html" style="color:#7fe3d6;font-weight:700">Merchant console</a>' +
        '</div>' +
      '</div></div>' +
      '<header class="site-head"><div class="container">' +
        '<a class="brand" href="index.html">' +
          '<span class="brand-mark">' + M.icon('plus') + '</span>' +
          '<span class="brand-text"><b>' + M.esc(s.storeName.split(' ')[0]) + '</b><span>' + M.esc(s.storeSub) + '</span></span>' +
        '</a>' +
        '<nav class="nav">' +
          '<div class="nav-item" data-mega>' +
            '<a class="nav-link' + (active === 'shop' ? ' is-active' : '') + '" href="shop.html">All categories ' + M.icon('chevron') + '</a>' +
            '<div class="mega">' + cats +
              '<div class="mega-foot"><span>10 categories · 47 SKUs in stock and turnkey</span><a class="link" href="shop.html">View the full catalogue ' + M.icon('arrow') + '</a></div>' +
            '</div>' +
          '</div>' +
          '<a class="nav-link" href="shop.html?sort=sold">Best sellers</a>' +
          '<a class="nav-link" href="index.html#services">Solutions</a>' +
          '<a class="nav-link" href="index.html#pay">Payment</a>' +
          '<a class="nav-link" href="index.html#faq">Support</a>' +
        '</nav>' +
        '<div class="head-actions">' +
          '<button class="nav-toggle" id="navToggle" type="button" aria-label="Open menu" aria-expanded="false">' +
            '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>' +
          '</button>' +
          '<form class="head-search" id="headSearch">' + M.icon('search') +
            '<input type="search" name="q" placeholder="Search CT, monitor, reagent…" aria-label="Search products">' +
          '</form>' +
          '<a class="cart-btn" href="checkout.html">' + M.icon('cart') +
            '<span class="cart-label">Order list</span><span class="cart-count is-empty" data-cart-count>0</span>' +
          '</a>' +
        '</div>' +
      '</div></header>' +
      '<div class="mnav-mask" id="mnavMask"></div>' +
      '<aside class="mnav" id="mnav" aria-label="Mobile menu">' +
        '<div class="mnav-head"><b>' + M.esc(s.storeName) + '</b>' +
          '<button class="icon-btn" id="mnavClose" type="button" aria-label="Close menu">' + M.icon('close') + '</button></div>' +
        '<form class="mnav-search" id="mnavSearch">' + M.icon('search') +
          '<input type="search" placeholder="Search products…" aria-label="Search products"></form>' +
        '<div class="mnav-links">' +
          '<a href="shop.html">All categories</a>' +
          '<a href="shop.html?sort=sold">Best sellers</a>' +
          '<a href="index.html#services">Solutions</a>' +
          '<a href="index.html#pay">Payment</a>' +
          '<a href="checkout.html">My orders</a>' +
          '<a href="admin.html">Merchant console</a>' +
        '</div>' +
        '<p class="mnav-title">Categories</p>' +
        '<div class="mnav-cats">' + M.categories.map(c =>
          '<a href="shop.html?cat=' + c.id + '">' + M.icon(c.icon) + '<span>' + c.name + '</span></a>').join('') + '</div>' +
        '<div class="mnav-foot"><a href="tel:' + String(s.hotline).replace(/\s/g, '') + '">' + M.icon('phone') + s.hotline + '</a>' +
          '<a href="mailto:' + s.email + '">' + M.icon('mail') + s.email + '</a></div>' +
      '</aside>';

    const payChips = M.payments().filter(x => x.enabled).slice(0, 6)
      .map(x => '<span>' + ({ bank: 'Bank transfer', qr: 'QR payment', card: 'Card', crypto: 'USDT', split: 'Instalments', cod: 'Cash on delivery', invoice: 'Account terms', link: 'Custom' }[x.icon] || 'Online payment') + '</span>').join('');

    const foot =
      '<footer class="site-foot"><div class="container">' +
        '<div class="foot-grid">' +
          '<div class="foot-brand">' +
            '<div class="brand"><span class="brand-mark">' + M.icon('plus') + '</span>' +
              '<span class="brand-text" style="color:#fff"><b>' + M.esc(s.storeName.split(' ')[0]) + '</b><span>' + M.esc(s.storeSub) + '</span></span></div>' +
            '<p>' + M.esc(s.companyEn || '') + ' (' + M.esc(s.companyCn || '') + ')<br>' +
              'BR ' + M.esc(s.brNo || '') + ' · CR ' + M.esc(s.crNo || '') + '<br>' +
              M.esc(s.address) + '<br>Hotline <a href="tel:' + String(s.hotline).replace(/\s/g, '') + '">' + s.hotline + '</a> · ' +
              '<a href="mailto:' + s.email + '">' + s.email + '</a></p>' +
            '<div class="foot-badges"><span>HK Business Registration</span><span>Certificate of Incorporation</span><span>DBS Hong Kong</span><span>Cold chain &amp; installation</span></div>' +
          '</div>' +
          '<div><h5>Categories</h5><ul>' + M.categories.slice(0, 5).map(c => '<li><a href="shop.html?cat=' + c.id + '">' + c.name + '</a></li>').join('') + '</ul></div>' +
          '<div><h5>More categories</h5><ul>' + M.categories.slice(5).map(c => '<li><a href="shop.html?cat=' + c.id + '">' + c.name + '</a></li>').join('') + '</ul></div>' +
          '<div><h5>Procurement</h5><ul>' +
            '<li><a href="index.html#pay">Custom payment channels</a></li><li><a href="index.html#pay">Instalments &amp; terms</a></li>' +
            '<li><a href="index.html#faq">Tender support</a></li><li><a href="index.html#services">Installation &amp; training</a></li>' +
            '<li><a href="admin.html">Merchant console</a></li><li><a href="credits.html">Image credits</a></li></ul></div>' +
          '<div><h5>Contact</h5><ul>' +
            '<li>' + s.hotline + ' (Mon–Sat)</li><li><a href="mailto:' + s.email + '">' + s.email + '</a></li>' +
            '<li>Invoicing: commercial invoice / proforma</li><li>09:00–18:00 HKT</li></ul></div>' +
        '</div>' +
        '<div class="foot-bottom">' +
          '<span>© ' + new Date().getFullYear() + ' ' + M.esc(s.storeName) + ' · Demo storefront — prices and account details are sample data</span>' +
          '<span class="foot-pay">Accepts ' + (payChips || '<span>Bank transfer</span>') + '</span>' +
        '</div>' +
      '</div></footer>';

    const h = document.getElementById('site-header');
    if (h) h.innerHTML = head;
    const f = document.getElementById('site-footer');
    if (f) f.innerHTML = foot;

    const mega = document.querySelector('[data-mega]');
    if (mega) {
      mega.addEventListener('mouseenter', () => mega.classList.add('is-open'));
      mega.addEventListener('mouseleave', () => mega.classList.remove('is-open'));
      mega.querySelector('.nav-link').addEventListener('click', (e) => {
        if (window.matchMedia('(min-width:821px)').matches) { e.preventDefault(); mega.classList.toggle('is-open'); }
      });
    }
    const hs = document.getElementById('headSearch');
    if (hs) hs.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = hs.querySelector('input').value.trim();
      location.href = 'shop.html' + (q ? '?q=' + encodeURIComponent(q) : '');
    });

    /* mobile drawer */
    const drawer = document.getElementById('mnav');
    const maskEl = document.getElementById('mnavMask');
    const toggle = document.getElementById('navToggle');
    const openNav = (on) => {
      if (!drawer) return;
      drawer.classList.toggle('is-open', on);
      if (maskEl) maskEl.classList.toggle('is-open', on);
      document.body.classList.toggle('nav-open', on);
      if (toggle) toggle.setAttribute('aria-expanded', on ? 'true' : 'false');
    };
    if (toggle) toggle.addEventListener('click', () => openNav(!drawer.classList.contains('is-open')));
    const closeBtn = document.getElementById('mnavClose');
    if (closeBtn) closeBtn.addEventListener('click', () => openNav(false));
    if (maskEl) maskEl.addEventListener('click', () => openNav(false));
    drawer && drawer.querySelectorAll('a').forEach(a => a.addEventListener('click', () => openNav(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') openNav(false); });
    const ms = document.getElementById('mnavSearch');
    if (ms) ms.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = ms.querySelector('input').value.trim();
      location.href = 'shop.html' + (q ? '?q=' + encodeURIComponent(q) : '');
    });

    cart.sync();
  };

  M.statusTone = function (s) {
    return ({ 'Awaiting payment':'gold', 'Awaiting review':'gold', 'Awaiting quote':'gold',
              'Payment received':'ok', 'Shipped':'ok', 'Completed':'ok', 'Cancelled':'' })[s] || '';
  };

  /* Replace <span data-ic="arrow"></span> placeholders with icons */
  M.fillIcons = function (root) {
    (root || document).querySelectorAll('[data-ic]').forEach(el => {
      el.innerHTML = M.icon(el.getAttribute('data-ic'));
      el.style.display = 'inline-flex';
      el.style.alignItems = 'center';
    });
  };

  /* ---------- Product card ---------- */
  M.productCard = function (p) {
    const badges = [];
    const tone = (p.badge === 'Best seller' || p.badge === 'Top seller') ? 'badge--brand'
      : (p.badge === 'Turnkey' || p.badge === 'Tenders' || p.badge === 'Flagship') ? 'badge--gold' : '';
    if (p.badge && p.badge !== 'In stock') badges.push('<span class="badge ' + tone + '">' + M.esc(p.badge) + '</span>');
    if (p.stock.indexOf('In stock') === 0) badges.push('<span class="badge badge--ok">In stock</span>');
    if (p.certs.indexOf('CE') > -1 || p.certs.indexOf('FDA') > -1) badges.push('<span class="badge">CE/FDA</span>');
    if (!(M.images || {})[p.id]) badges.push('<span class="badge">Image coming soon</span>');

    const priceHtml = p.price == null
      ? '<span class="price price--ask">Price on request</span>'
      : '<span class="price"><small>¥</small>' + M.money(p.price, false) + '<small>/' + p.unit + '</small></span>';

    return '<article class="prod">' +
      '<div class="prod-media">' +
        '<a href="product.html?id=' + p.id + '" aria-label="' + M.esc(p.name) + '">' + M.thumb(p, M.hashOf(p.id) % 4) + '</a>' +
        '<div class="prod-badges">' + badges.join('') + '</div>' +
        '<div class="prod-quick">' +
          '<button type="button" title="Add to order list" data-add="' + p.id + '">' + M.icon('plus') + '</button>' +
          '<a href="product.html?id=' + p.id + '" title="View details" style="display:grid;place-items:center;width:34px;height:34px;border-radius:9px;border:1px solid var(--line);background:#fff;box-shadow:var(--sh-1);color:var(--ink-2)">' + M.icon('arrow') + '</a>' +
        '</div>' +
      '</div>' +
      '<div class="prod-body">' +
        '<span class="prod-brand">' + M.esc(p.brand) + '</span>' +
        '<a class="prod-name" href="product.html?id=' + p.id + '">' + M.esc(p.name) + '</a>' +
        '<span class="prod-spec">' + M.esc(p.spec) + '</span>' +
        '<div class="prod-foot">' + priceHtml +
          '<span class="prod-meta">' + M.esc(p.stock) + '<br>MOQ ' + p.moq + ' ' + M.units(p.unit, p.moq) + '</span>' +
        '</div>' +
      '</div>' +
    '</article>';
  };

  /* Bind "add to order list" on rendered cards */
  M.bindAdd = function (root) {
    (root || document).querySelectorAll('[data-add]').forEach(btn => {
      if (btn.dataset.bound) return;
      btn.dataset.bound = '1';
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const id = btn.getAttribute('data-add');
        const p = M.prodOf(id);
        M.cart.add(id, p ? p.moq : 1);
        M.toast('Added to order list: ' + (p ? p.name.slice(0, 26) : ''));
      });
    });
  };

})(window.MED);
