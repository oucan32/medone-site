/* =========================================================
   Checkout: order list → buyer details → custom payment → instructions
   ========================================================= */
(function (M) {
  M.boot(function () {

  M.chrome('checkout');
  M.fillIcons();

  const S = M.settings();
  const root = document.getElementById('coRoot');
  const stepsBox = document.getElementById('coSteps');

  const state = {
    invoice: 'invoice',
    method: null,
    form: { org: '', contact: '', phone: '', email: '', address: '', delivery: 'Weekday 09:00–18:00', remark: '', taxId: '' },
    fields: {}
  };

  /* Demo helpers: ?demo=1 fills the order list, ?demo=result submits a sample order */
  const demoMode = new URLSearchParams(location.search).get('demo');
  if (demoMode && !M.cart.count()) {
    M.cart.add('us-s9', 1);
    M.cart.add('umec-12', 2);
    M.cart.add('mask-surgical', 10);
  }
  if (demoMode === 'result') {
    Object.assign(state.form, {
      org: 'Shanghai First People\'s Hospital', contact: 'Michael Chen', phone: '+852 9123 4567',
      email: 'procurement@hospital.example',
      address: '100 Wujin Road, Hongkou District, Shanghai', remark: 'Please deliver in the morning; on-site installation required.',
      taxId: '91310000MA1FL0000X'
    });
    state.method = 'bank_transfer';
    state.fields.bank_transfer = { currency: 'HKD', po: 'PO-2026-0417', payer: 'Shanghai First People\'s Hospital' };
    const forced = new URLSearchParams(location.search).get('method');
    if (forced) state.method = forced;
  }

  const F = (k, label, opt) => {
    opt = opt || {};
    return '<div class="field' + (opt.full ? ' field--full' : '') + '" data-f="' + k + '">' +
      '<label>' + label + (opt.req ? '<em>*</em>' : '') + '</label>' +
      (opt.area
        ? '<textarea id="f_' + k + '" placeholder="' + (opt.ph || '') + '">' + M.esc(state.form[k]) + '</textarea>'
        : '<input id="f_' + k + '" type="' + (opt.type || 'text') + '" value="' + M.esc(state.form[k]) + '" placeholder="' + (opt.ph || '') + '">') +
      (opt.hint ? '<span class="hint">' + opt.hint + '</span>' : '') +
    '</div>';
  };

  function setStep(n) {
    stepsBox.querySelectorAll('.step').forEach(el => {
      const k = Number(el.getAttribute('data-step'));
      el.classList.toggle('is-active', k === n);
      el.classList.toggle('is-done', k < n);
      const i = el.querySelector('i');
      if (k < n) i.innerHTML = M.icon('check'); else i.textContent = k;
    });
  }

  function totals() {
    const items = M.cart.all();
    const subtotal = items.reduce((s, it) => s + (it.p.price == null ? 0 : it.p.price * it.qty), 0);
    const shipping = subtotal >= (S.freeShipOver || 0) && subtotal > 0 ? 0 : (Number(S.shippingFee) || 0);
    const m = M.payments().find(x => x.id === state.method);
    const fee = m ? M.payFee(m, subtotal + shipping) : 0;
    const total = subtotal + shipping + fee;
    return { items, subtotal, shipping, fee, total, method: m, hasQuote: items.some(it => it.p.price == null) };
  }

  /* ---------------- Layout ---------------- */
  function render() {
    const items = M.cart.all();
    if (!items.length) {
      root.innerHTML =
        '<div class="panel" style="max-width:640px;margin:0 auto">' +
          '<div class="empty-state">' + M.icon('cart') +
            '<b>Your order list is empty</b>' +
            '<span>Add equipment or consumables from the catalogue. Price-on-request systems can be submitted as an RFQ.</span>' +
            '<div style="margin-top:18px"><a class="btn" href="shop.html">Browse the catalogue <span data-ic="arrow"></span></a></div>' +
          '</div>' +
        '</div>';
      setStep(1);
      return;
    }

    const t = totals();
    const payList = M.payments();
    if (!state.method || !payList.find(x => x.id === state.method)) {
      const first = payList.find(x => M.eligible(x, t.subtotal + t.shipping).ok);
      state.method = first ? first.id : (payList[0] || {}).id;
    }

    root.innerHTML =
      '<div class="co-layout">' +
        '<div>' +
          /* order list */
          '<div class="panel">' +
            '<div class="panel-head"><h3>Review your order</h3><span>' + M.cart.count() + ' items</span></div>' +
            items.map(it => {
              const p = it.p;
              return '<div class="cart-line">' +
                '<div class="cart-thumb">' + M.thumb(p, M.hashOf(p.id) % 4) + '</div>' +
                '<div class="cart-info"><b>' + M.esc(p.name) + '</b>' +
                  '<span>' + M.esc(p.brand) + ' · MOQ ' + p.moq + ' ' + M.units(p.unit, p.moq) + ' · ' + p.stock + '</span></div>' +
                '<div class="cart-controls">' +
                  '<div class="qty qty--sm"><button type="button" data-q="-1" data-id="' + p.id + '">' + M.icon('minus') + '</button>' +
                  '<input type="number" value="' + it.qty + '" min="1" data-qin="' + p.id + '" aria-label="Quantity">' +
                  '<button type="button" data-q="1" data-id="' + p.id + '">' + M.icon('plus') + '</button></div>' +
                  '<span class="cart-price">' + (p.price == null ? 'On request' : M.money(p.price * it.qty)) + '</span>' +
                  '<button class="del-btn" type="button" data-del="' + p.id + '" title="Remove">' + M.icon('trash') + '</button>' +
                '</div>' +
              '</div>';
            }).join('') +
            '<div class="row" style="justify-content:space-between;margin-top:14px">' +
              '<a class="link" href="shop.html">Continue shopping ' + M.icon('arrow') + '</a>' +
              '<button class="btn btn--ghost btn--sm" type="button" id="clearCart">Clear list</button>' +
            '</div>' +
          '</div>' +

          /* buyer */
          '<div class="panel">' +
            '<div class="panel-head"><h3>Buyer &amp; delivery details</h3><span>Used for the contract, invoice and shipping</span></div>' +
            '<div class="form-grid">' +
              F('org', 'Company / hospital', { req: true, ph: 'e.g. St. Mary\'s Hospital', full: true }) +
              F('contact', 'Contact person', { req: true, ph: 'Full name' }) +
              F('phone', 'Phone', { req: true, ph: '+852 …', type: 'tel' }) +
              F('email', 'Email', { ph: 'For e-receipts and order updates', type: 'email' }) +
              F('address', 'Delivery address', { req: true, ph: 'Street, city, postal code, country', full: true }) +
              '<div class="field"><label>Preferred delivery</label><select id="f_delivery">' +
                ['Weekday 09:00–18:00', 'Morning', 'Afternoon', 'Weekend (surcharge applies)'].map(v =>
                  '<option' + (state.form.delivery === v ? ' selected' : '') + '>' + v + '</option>').join('') +
              '</select></div>' +
              F('remark', 'Order notes', { area: true, ph: 'Phased delivery, alternative brand, installation window…', full: true }) +
            '</div>' +
          '</div>' +

          /* invoice */
          '<div class="panel">' +
            '<div class="panel-head"><h3>Invoice</h3><span>Issued by SURPRISE TALENT LIMITED</span></div>' +
            '<div class="seg" id="invSeg">' +
              ['invoice|Commercial invoice', 'proforma|Proforma invoice', 'none|No invoice'].map(s => {
                const [k, v] = s.split('|');
                return '<button type="button" class="' + (state.invoice === k ? 'is-active' : '') + '" data-inv="' + k + '">' + v + '</button>';
              }).join('') +
            '</div>' +
            (state.invoice === 'none' ? '<p class="tiny muted" style="margin-top:12px">Finance can issue the invoice later — just send us your company name and address.</p>' :
              '<div class="form-grid" style="margin-top:14px">' +
                F('taxId', 'Company registration / VAT number', { ph: 'Optional, printed on the invoice', full: true }) +
                '<p class="tiny muted" style="grid-column:1/-1">A commercial invoice is issued by the Hong Kong entity, with a proforma invoice available for your prepayment approval. If you need a mainland VAT invoice, tell us in advance — it is issued by our cooperating entity.</p>' +
              '</div>') +
          '</div>' +

          /* payment */
          '<div class="panel">' +
            '<div class="panel-head"><h3>Payment method</h3><span>' + payList.filter(x => x.enabled).length + ' channels available · fees recalculated live</span></div>' +
            '<div class="pay-list" id="payList"></div>' +
            (t.hasQuote ? '<div class="notice-box" style="margin-top:14px">' + M.icon('file') +
              ' <b>This order includes price-on-request items.</b> Submitting creates an RFQ record; sales confirms the configuration and duty-paid price, then issues the contract. Online channels are recorded as payment intent only.</div>' : '') +
          '</div>' +
        '</div>' +

        /* summary */
        '<aside class="summary">' +
          '<div class="panel">' +
            '<div class="panel-head"><h3>Order summary</h3><span>' + items.length + ' SKUs</span></div>' +
            '<div id="sumItems"></div>' +
            '<div class="sum-lines" id="sumLines"></div>' +
            '<button class="btn btn--block btn--lg" style="margin-top:16px" id="submitOrder" type="button">' +
              (t.hasQuote ? 'Submit RFQ for quotation' : 'Place order · ' + M.money(t.total)) + '</button>' +
            '<p class="sum-note">By submitting you accept our terms of sale. ' + M.esc(S.deliveryNote) + '</p>' +
            '<div class="row" style="gap:8px;margin-top:12px;flex-wrap:wrap">' +
              '<span class="chip">' + M.icon('shield') + 'Documents included</span>' +
              '<span class="chip">' + M.icon('truck') + 'Worldwide shipping</span>' +
              '<span class="chip">' + M.icon('invoice') + 'Commercial invoice</span>' +
            '</div>' +
          '</div>' +
          '<div class="panel" style="background:var(--surface-2)">' +
            '<b style="font-size:13px">Need help?</b>' +
            '<p class="tiny muted" style="margin-top:6px"><a href="tel:' + String(S.hotline).replace(/\s/g, '') + '">' + S.hotline + '</a> · ' +
              '<a href="mailto:' + S.email + '">' + S.email + '</a><br>Mon–Sat 09:00–18:00 HKT, replies within 15 minutes.</p>' +
          '</div>' +
        '</aside>' +
      '</div>';

    renderPayList();
    renderSummary();
    bindLayout();
  }

  /* ---------------- Payment list ---------------- */
  function renderPayList() {
    const box = document.getElementById('payList');
    if (!box) return;
    const t = totals();
    const amount = t.subtotal + t.shipping;
    const list = M.payments();

    box.innerHTML = list.map(m => {
      const el = M.eligible(m, amount);
      const quoteBlocked = t.hasQuote && ['qr', 'redirect', 'crypto', 'cod'].indexOf(m.type) > -1;
      const ok = el.ok && !quoteBlocked;
      const reason = quoteBlocked ? 'Quote-only items — handled offline' : el.reason;
      const active = state.method === m.id;
      const fee = M.payFee(m, amount);
      const fields = (m.fields || []).map(f => {
        const v = (state.fields[m.id] || {})[f.key] || '';
        const id = 'pf_' + m.id + '_' + f.key;
        let input;
        if (f.type === 'select') {
          input = '<select id="' + id + '" data-pf="' + m.id + '|' + f.key + '">' +
            '<option value="">Please select</option>' +
            (f.options || []).map(o => '<option' + (v === o ? ' selected' : '') + '>' + M.esc(o) + '</option>').join('') +
          '</select>';
        } else if (f.type === 'textarea') {
          input = '<textarea id="' + id + '" data-pf="' + m.id + '|' + f.key + '" placeholder="' + M.esc(f.placeholder || '') + '">' + M.esc(v) + '</textarea>';
        } else {
          input = '<input id="' + id + '" type="' + (f.type === 'email' ? 'email' : 'text') + '" data-pf="' + m.id + '|' + f.key + '" value="' + M.esc(v) + '" placeholder="' + M.esc(f.placeholder || '') + '">';
        }
        return '<div class="field' + (f.type === 'textarea' ? ' field--full' : '') + '">' +
          '<label>' + M.esc(f.label) + (f.required ? '<em>*</em>' : '') + '</label>' + input + '</div>';
      }).join('');

      return '<div class="pay-card' + (active ? ' is-active' : '') + (ok ? '' : ' is-disabled') + '" data-pay="' + m.id + '">' +
        '<div class="pay-card-top">' +
          '<span class="pay-radio"></span>' +
          '<span class="pay-ic">' + M.icon(m.icon) + '</span>' +
          '<span><b>' + M.esc(m.name) + '</b><span class="pay-desc">' + M.esc(m.desc || '') + '</span></span>' +
          '<span class="pay-right">' +
            (m.badge ? '<span class="tag ' + (m.badgeTone === 'ok' ? 'tag--on' : '') + '">' + M.esc(m.badge) + '</span>' : '') +
            '<span class="pay-fee ' + (fee > 0 ? '' : 'pay-fee--muted') + '">' + (fee > 0 ? '+' + M.money(fee) : 'No fee') + '</span>' +
          '</span>' +
        '</div>' +
        (active ? '<div class="pay-extra" data-extra="' + m.id + '">' + fields + '</div>' +
          (m.note ? '<div class="pay-note">' + M.icon('zap') + ' <b>Note:</b> ' + M.esc(m.note) + '</div>' : '') : '') +
        (ok ? '' : '<div class="pay-note" style="color:var(--danger)">Unavailable: ' + M.esc(reason) + '</div>') +
      '</div>';
    }).join('');

    box.querySelectorAll('[data-pf]').forEach(inp => {
      const save = () => {
        const [mid, key] = inp.getAttribute('data-pf').split('|');
        state.fields[mid] = state.fields[mid] || {};
        state.fields[mid][key] = inp.value;
      };
      inp.addEventListener('input', save);
      inp.addEventListener('change', save);
    });
  }

  /* ---------------- Summary ---------------- */
  function renderSummary() {
    const box = document.getElementById('sumItems');
    if (!box) return;
    const t = totals();
    box.innerHTML = t.items.map(it =>
      '<div class="sum-item"><div class="sum-thumb">' + M.thumb(it.p, M.hashOf(it.p.id) % 4) + '</div>' +
        '<div style="min-width:0"><b>' + M.esc(it.p.name.slice(0, 30)) + '</b>' +
        '<span>' + (it.p.price == null ? 'On request' : M.money(it.p.price) + ' × ' + it.qty) + '</span></div>' +
        '<span class="sum-price">' + (it.p.price == null ? 'On request' : M.money(it.p.price * it.qty)) + '</span>' +
      '</div>').join('');

    const lines = document.getElementById('sumLines');
    const m = t.method;
    lines.innerHTML =
      '<div class="sum-line"><span>Subtotal</span><b>' + M.money(t.subtotal) + '</b></div>' +
      '<div class="sum-line"><span>Shipping</span><b>' + (t.shipping ? M.money(t.shipping) : 'Included') + '</b></div>' +
      '<div class="sum-line"><span>Payment fee' + (m ? ' (' + M.esc(m.name) + ')' : '') + '</span><b>' + (t.fee ? M.money(t.fee) : '—') + '</b></div>' +
      '<div class="sum-line sum-line--total"><span>Total due</span><b>' + M.money(t.total) + '</b></div>' +
      '<div class="sum-line"><span>Approx. USD (rate ' + S.usdRate + ')</span><b>$' + M.usd(t.total, S.usdRate) + '</b></div>' +
      '<div class="sum-line"><span>Approx. HKD (rate ' + (S.hkdRate || 1.085) + ')</span><b>HK$' + M.hkd(t.total, S.hkdRate) + '</b></div>';

    const btn = document.getElementById('submitOrder');
    if (btn) btn.textContent = t.hasQuote ? 'Submit RFQ for quotation' : 'Place order · ' + M.money(t.total);
  }

  /* ---------------- Events ---------------- */
  function bindLayout() {
    ['org', 'contact', 'phone', 'email', 'address', 'remark', 'taxId'].forEach(k => {
      const el = root.querySelector('#f_' + k);
      if (el) el.addEventListener('input', () => { state.form[k] = el.value; });
    });
    const dl = root.querySelector('#f_delivery');
    if (dl) dl.addEventListener('change', () => { state.form.delivery = dl.value; });

    root.querySelectorAll('[data-q]').forEach(b => b.addEventListener('click', () => {
      const id = b.getAttribute('data-id');
      const cur = M.cart.all().find(x => x.id === id);
      M.cart.setQty(id, Math.max(1, cur.qty + Number(b.getAttribute('data-q'))));
      render();
    }));
    root.querySelectorAll('[data-qin]').forEach(inp => inp.addEventListener('change', () => {
      M.cart.setQty(inp.getAttribute('data-qin'), Math.max(1, Number(inp.value) || 1));
      render();
    }));
    root.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => {
      M.cart.remove(b.getAttribute('data-del')); render();
    }));
    const cc = root.querySelector('#clearCart');
    if (cc) cc.addEventListener('click', () => { M.cart.clear(); render(); });

    const seg = root.querySelector('#invSeg');
    if (seg) seg.addEventListener('click', (e) => {
      const b = e.target.closest('[data-inv]');
      if (!b) return;
      state.invoice = b.getAttribute('data-inv');
      render();
    });

    const pl = root.querySelector('#payList');
    if (pl) {
      pl.addEventListener('click', (e) => {
        const card = e.target.closest('[data-pay]');
        if (!card || card.classList.contains('is-disabled')) return;
        if (e.target.closest('[data-extra]')) return;
        state.method = card.getAttribute('data-pay');
        renderPayList();
        renderSummary();
      });
    }

    const submit = root.querySelector('#submitOrder');
    if (submit) submit.addEventListener('click', submitOrder);
  }

  /* ---------------- Validation + submit ---------------- */
  function markError(key) {
    const el = root.querySelector('[data-f="' + key + '"]');
    if (el) {
      el.classList.add('has-error');
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const inp = el.querySelector('input,textarea,select');
      if (inp) inp.focus({ preventScroll: true });
    }
  }

  function submitOrder() {
    const t = totals();
    if (!t.items.length) return;
    root.querySelectorAll('.field.has-error').forEach(x => x.classList.remove('has-error'));

    const need = [['org', 'Please enter your company or hospital'], ['contact', 'Please enter a contact person'], ['phone', 'Please enter a phone number'], ['address', 'Please enter the delivery address']];
    for (const [k, msg] of need) {
      if (!String(state.form[k] || '').trim()) { markError(k); M.toast(msg, 'warn'); return; }
    }
    if (!/^[+()\d][\d\s()\-]{5,}$/.test(state.form.phone.trim())) { markError('phone'); M.toast('That phone number does not look valid', 'warn'); return; }

    const m = t.method;
    if (!m) { M.toast('Please choose a payment method', 'warn'); return; }
    const el = M.eligible(m, t.subtotal + t.shipping);
    if (!el.ok) { M.toast('That payment method is unavailable: ' + el.reason, 'warn'); return; }
    if (t.hasQuote && ['qr', 'redirect', 'crypto', 'cod'].indexOf(m.type) > -1) {
      M.toast('This order contains quote-only items — please use bank transfer, instalments or account terms', 'warn'); return;
    }

    const vals = state.fields[m.id] || {};
    for (const f of (m.fields || [])) {
      if (f.required && !String(vals[f.key] || '').trim()) {
        const inp = root.querySelector('[data-pf="' + m.id + '|' + f.key + '"]');
        if (inp) {
          const wrap = inp.closest('.field');
          if (wrap) wrap.classList.add('has-error');
          inp.scrollIntoView({ behavior: 'smooth', block: 'center' });
          inp.focus({ preventScroll: true });
        }
        M.toast('Please complete "' + f.label + '"', 'warn');
        return;
      }
    }

    /* Server mode: the backend validates items, prices and fees, then issues the order number */
    if (M.api.online) {
      const btn = root.querySelector('#submitOrder');
      if (btn) { btn.disabled = true; btn.textContent = 'Submitting…'; }
      M.orders.create({
        items: t.items.map(it => ({ id: it.p.id, qty: it.qty })),
        buyer: Object.assign({}, state.form),
        invoice: state.invoice,
        methodId: m.id,
        fields: vals
      }).then(res => {
        M.cart.clear();
        renderResult(res.order);
        refreshOrders();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }).catch(err => {
        M.toast(err.message || 'Could not submit the order', 'warn');
        if (btn) btn.disabled = false;
        renderSummary();
      });
      return;
    }

    const order = {
      no: M.newOrderNo(),
      ts: Date.now(),
      items: t.items.map(it => ({ id: it.p.id, name: it.p.name, brand: it.p.brand, qty: it.qty, price: it.p.price, unit: it.p.unit })),
      quote: t.hasQuote,
      subtotal: t.subtotal, shipping: t.shipping, fee: t.fee, total: t.total,
      methodId: m.id, methodName: m.name, methodType: m.type,
      fields: vals, buyer: Object.assign({}, state.form), invoice: state.invoice,
      status: t.hasQuote ? 'Awaiting quote' : (['offline', 'invoice', 'cod'].indexOf(m.type) > -1 ? 'Awaiting review' : 'Awaiting payment')
    };
    M.orders.add(order);
    M.cart.clear();
    renderResult(order);
    renderOrders();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------------- Payment instructions ---------------- */
  function renderResult(order) {
    setStep(3);
    const m = M.payments().find(x => x.id === order.methodId) || { icon: 'card', name: order.methodName, type: order.methodType, instructions: '', fields: [] };
    const tone = M.statusTone(order.status);
    const isQuote = order.quote;

    let accountRows = '';
    if (m.account) {
      accountRows = Object.keys(m.account).map(k =>
        '<div class="acct-row"><span>' + k + '</span><b>' + M.esc(m.account[k]) + '</b>' +
        '<button class="copy-btn" type="button" data-copy="' + M.esc(m.account[k]) + '">Copy</button></div>').join('');
    }
    if (m.qrText) {
      accountRows += '<div class="acct-row"><span>Payment ID</span><b>' + M.esc(m.qrText) + '</b>' +
        '<button class="copy-btn" type="button" data-copy="' + M.esc(m.qrText) + '">Copy</button></div>';
    }

    const qrBox = (m.type === 'qr' || m.type === 'crypto')
      ? '<div class="qr-box">' + M.qrSvg(m.qrText || ('MEDONE:' + order.no), 208) +
        '<p>Scan to pay · ' + M.money(order.total) + '<br>Demo graphic — replace with your live merchant QR</p></div>'
      : '';

    const redirect = m.type === 'redirect' && m.redirectUrl
      ? '<div class="panel" style="margin-top:14px;background:var(--surface-2)">' +
          '<div class="spread"><div><b style="font-size:14px">Continue to the hosted checkout</b>' +
            '<p class="tiny muted" style="margin-top:4px">The URL supports {ORDER_NO} and {AMOUNT}; edit it in the console.</p></div>' +
            '<a class="btn" target="_blank" rel="noopener" href="' +
              M.esc(m.redirectUrl.replace('{ORDER_NO}', order.no).replace('{AMOUNT}', order.total)) + '">Proceed to payment ' + M.icon('external') + '</a></div>' +
        '</div>'
      : '';

    const fieldRecap = Object.keys(order.fields || {}).filter(k => order.fields[k]).length
      ? '<p class="tiny muted" style="margin-top:16px">Submitted details</p><div class="acct-list">' +
        (m.fields || []).filter(f => order.fields[f.key]).map(f =>
          '<div class="acct-row"><span>' + M.esc(f.label) + '</span><b style="font-family:inherit">' + M.esc(order.fields[f.key]) + '</b></div>').join('') + '</div>'
      : '';

    root.innerHTML =
      '<div class="pay-result">' +
        '<div class="result-hero">' +
          '<div class="result-ic">' + M.icon('check') + '</div>' +
          '<h2>' + (isQuote ? 'Request received — awaiting quotation' : 'Order submitted') + '</h2>' +
          '<p>' + (isQuote
            ? 'Price-on-request equipment needs a confirmed configuration and duty-paid price. Sales will contact you within 24 hours and issue the contract.'
            : 'Complete the payment using the instructions below. Orders ship within 1 business day of funds clearing.') + '</p>' +
          '<div class="order-no">Order <b>' + order.no + '</b>' +
            '<button class="copy-btn" type="button" data-copy="' + order.no + '">Copy</button>' +
            '<span class="tag ' + (tone === 'ok' ? 'tag--on' : '') + '">' + order.status + '</span></div>' +
        '</div>' +

        '<div class="panel" style="padding:24px">' +
          '<div class="pay-instruct">' +
            '<div>' +
              '<div class="spread" style="margin-bottom:14px">' +
                '<div><b style="font-size:15px">' + M.esc(m.name) + '</b>' +
                  '<p class="tiny muted" style="margin-top:3px">' + M.esc(M.payTypeLabel[m.type] || '') + ' · ' +
                  (order.fee > 0 ? 'includes ' + M.money(order.fee) + ' fee' : 'no fee') + '</p></div>' +
                '<div style="text-align:right"><span class="tiny muted">Amount due</span>' +
                  '<div style="font-size:26px;font-weight:800;letter-spacing:-.03em">' + M.money(order.total) + '</div>' +
                  '<span class="tiny muted">≈ $' + M.usd(order.total, S.usdRate) + '</span>' +
                  (['offline', 'cod'].indexOf(order.methodType) > -1
                    ? '<br><span class="tiny muted">≈ HK$ ' + M.hkd(order.total, S.hkdRate) + ' · rate ' + (S.hkdRate || 1.085) + '</span>'
                    : '') + '</div>' +
              '</div>' +
              (m.instructions ? '<div class="notice-box" style="margin-bottom:14px">' + M.icon('zap') + ' ' + M.esc(m.instructions) + '</div>' : '') +
              (accountRows ? '<div class="acct-list">' + accountRows + '</div>' : '') +
              fieldRecap +
              redirect +
              (order.items.length ? '<div class="acct-list" style="margin-top:16px">' +
                order.items.map(it => '<div class="acct-row"><span>' + M.esc(it.brand.split(' ')[0]) + '</span><b style="font-family:inherit;font-weight:600">' +
                  M.esc(it.name.slice(0, 34)) + ' × ' + it.qty + ' ' + M.units(it.unit, it.qty) + '</b><span style="min-width:auto;margin-left:auto;color:var(--ink);font-weight:700">' +
                  (it.price == null ? 'On request' : M.money(it.price * it.qty)) + '</span></div>').join('') +
                '</div>' : '') +
            '</div>' +
            (qrBox ? '<div>' + qrBox + '</div>' : '') +
          '</div>' +

          '<div class="row" style="gap:10px;margin-top:22px;flex-wrap:wrap">' +
            (['offline', 'cod', 'qr', 'crypto'].indexOf(order.methodType) > -1
              ? '<button class="btn" id="paidBtn" type="button">' + M.icon('check') + ' I have paid</button>' +
                '<button class="btn btn--ghost" id="receiptBtn" type="button">' + M.icon('upload') + ' Upload payment proof</button>' +
                '<input type="file" id="receiptFile" accept="image/png,image/jpeg,image/webp,application/pdf" style="display:none">'
              : '') +
            '<button class="btn btn--ghost" id="printBtn" type="button">' + M.icon('file') + ' Print receipt</button>' +
            '<a class="btn btn--ghost" href="shop.html">Continue shopping ' + M.icon('arrow') + '</a>' +
            '<a class="btn btn--ghost" href="admin.html">Open in console</a>' +
          '</div>' +
          '<p class="demo-tip">' + (M.api.online
            ? 'This order is stored on the server. Finance verifies the transfer and updates the status in the console.'
            : 'Static demo: orders live in browser localStorage and payment is simulated. Run server.js for real order storage.') + '</p>' +
        '</div>' +
      '</div>';

    root.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', () => M.copy(b.getAttribute('data-copy'))));

    const paid = root.querySelector('#paidBtn');
    if (paid) paid.addEventListener('click', () => {
      const finish = (updated) => {
        M.toast('Payment confirmation sent — finance will verify');
        renderResult(updated || Object.assign({}, order, { status: 'Awaiting review' }));
        refreshOrders();
      };
      if (M.api.online) {
        paid.disabled = true;
        M.orders.markPaid(order.no, order.buyer.phone)
          .then(res => finish(res.order))
          .catch(err => { paid.disabled = false; M.toast(err.message, 'warn'); });
        return;
      }
      const next = order.quote ? 'Awaiting quote' : (['offline', 'invoice', 'cod', 'qr', 'crypto'].indexOf(order.methodType) > -1 ? 'Awaiting review' : 'Payment received');
      M.orders.update(order.no, { status: next, paidAt: Date.now() });
      finish(Object.assign({}, order, { status: next }));
    });

    const rbtn = root.querySelector('#receiptBtn');
    const rfile = root.querySelector('#receiptFile');
    if (rbtn && rfile) {
      rbtn.addEventListener('click', () => rfile.click());
      rfile.addEventListener('change', () => {
        const file = rfile.files && rfile.files[0];
        if (!file) return;
        if (!M.api.online) { M.toast('Receipt upload needs the server: run "node server.js"', 'warn'); return; }
        if (file.size > 4 * 1024 * 1024) { M.toast('Please choose a file smaller than 4 MB', 'warn'); return; }
        const reader = new FileReader();
        reader.onload = () => {
          rbtn.disabled = true;
          M.orders.uploadReceipt(order.no, order.buyer.phone, String(reader.result))
            .then(res => { M.toast('Receipt uploaded — thank you'); renderResult(res.order); refreshOrders(); })
            .catch(err => { rbtn.disabled = false; M.toast(err.message, 'warn'); });
        };
        reader.readAsDataURL(file);
      });
    }

    const pr = root.querySelector('#printBtn');
    if (pr) pr.addEventListener('click', () => window.print());
  }

  /* Refresh the order list from the server when available */
  function refreshOrders() {
    if (!M.api.online) return renderOrders();
    M.orders.refresh().then(renderOrders).catch(() => renderOrders());
  }

  /* ---------------- Order history ---------------- */
  function renderOrders() {
    const box = document.getElementById('orderList');
    const list = M.orders.all();
    if (!list.length) {
      box.innerHTML = '<div class="panel empty-hint">No orders yet. Completed checkouts are stored in this browser.</div>';
      return;
    }
    box.innerHTML = '<div class="panel" style="padding:8px 20px">' + list.map(o => {
      const tone = M.statusTone(o.status);
      const n = (o.items || []).reduce((a, b) => a + b.qty, 0);
      return '<div class="cart-line" style="padding:16px 0">' +
        '<div class="cart-info"><b>' + o.no + ' <span class="tag ' + (tone === 'ok' ? 'tag--on' : '') + '">' + o.status + '</span>' +
          (o.receipt ? ' <span class="tag">receipt attached</span>' : '') + '</b>' +
          '<span>' + M.dateTime(o.ts) + ' · ' + n + ' items · ' + M.esc(o.methodName) + ' · ' + (o.quote ? 'quote-only items' : 'online order') + '</span></div>' +
        '<div class="cart-controls">' +
          '<span class="cart-price">' + M.money(o.total) + '</span>' +
          '<button class="btn btn--ghost btn--sm" type="button" data-view="' + o.no + '">View</button>' +
          '<button class="del-btn" type="button" data-odel="' + o.no + '" title="Remove record">' + M.icon('trash') + '</button>' +
        '</div>' +
      '</div>';
    }).join('') + '</div>';

    box.querySelectorAll('[data-view]').forEach(b => b.addEventListener('click', () => {
      const o = M.orders.all().find(x => x.no === b.getAttribute('data-view'));
      if (o) { renderResult(o); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    }));
    box.querySelectorAll('[data-odel]').forEach(b => b.addEventListener('click', () => {
      const no = b.getAttribute('data-odel');
      if (M.api.online) {
        M.orders.removeRemote(no).then(refreshOrders).catch(err => M.toast(err.message, 'warn'));
        return;
      }
      M.orders.remove(no); renderOrders();
    }));
  }

  document.getElementById('clearOrders').addEventListener('click', () => {
    if (M.api.online) {
      M.orders.all().forEach(o => M.orders.removeRemote(o.no).catch(() => {}));
      setTimeout(refreshOrders, 250);
    } else {
      M.store.del(M.keys.orders);
      renderOrders();
    }
    M.toast('Order history cleared');
  });

  render();
  renderOrders();
  if (M.api.online) refreshOrders();
  if (demoMode === 'result') setTimeout(submitOrder, 120);
  });
})(window.MED);
