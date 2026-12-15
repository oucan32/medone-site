/* =========================================================
   Merchant console: payment channels / orders / settings / import-export
   ========================================================= */
(function (M) {
  M.boot(function () {

  M.chrome('admin');
  M.fillIcons();

  const main = document.getElementById('adminMain');
  const mask = document.getElementById('modalMask');
  const modal = document.getElementById('modalBox');
  let tab = 'pay';

  const ICONS = ['bank', 'card', 'qr', 'wallet', 'invoice', 'crypto', 'split', 'cod', 'link', 'building', 'chart', 'globe'];
  const TYPES = [['offline', 'Bank transfer'], ['qr', 'QR payment'], ['redirect', 'Hosted checkout'], ['crypto', 'Crypto'],
                 ['installment', 'Instalments'], ['cod', 'Cash on delivery'], ['invoice', 'Account terms']];
  const STATUSES = ['Awaiting payment', 'Awaiting quote', 'Awaiting review', 'Payment received', 'Shipped', 'Completed', 'Cancelled'];

  function bindNav() {
    document.getElementById('adminNav').addEventListener('click', (e) => {
      const a = e.target.closest('[data-tab]');
      if (!a) return;
      e.preventDefault();
      document.querySelectorAll('#adminNav a').forEach(x => x.classList.remove('is-active'));
      a.classList.add('is-active');
      tab = a.getAttribute('data-tab');
      render();
    });
  }

  /* ---------- auth ---------- */
  function renderLogin(msg) {
    const nav0 = document.getElementById('adminNav');
    if (nav0) nav0.style.display = 'none';
    if (main.parentElement) main.parentElement.style.gridTemplateColumns = '1fr';
    main.innerHTML =
      '<div class="panel" style="max-width:440px;margin:6vh auto;padding:26px">' +
        '<span class="eyebrow">Merchant console</span>' +
        '<h1 style="font-size:23px;margin:12px 0 6px">Sign in</h1>' +
        '<p class="tiny muted">Orders, payment channels and settings are stored on the server. Enter the admin password to continue.</p>' +
        '<div class="field" style="margin-top:16px"><label>Admin password</label>' +
          '<input id="loginPass" type="password" autocomplete="current-password" placeholder="••••••••"></div>' +
        (msg ? '<p class="tiny" style="color:var(--danger);margin-top:8px">' + M.esc(msg) + '</p>' : '') +
        '<button class="btn btn--block" id="loginBtn" style="margin-top:14px">Sign in</button>' +
        '<p class="tiny muted" style="margin-top:14px">Set the password with <code>MEDONE_ADMIN_PASSWORD</code> when starting the server (default <code>medone-admin</code> — change it in production).</p>' +
      '</div>';

    const input = document.getElementById('loginPass');
    const btn = document.getElementById('loginBtn');
    const go = () => {
      const pass = input.value;
      if (!pass) { input.focus(); return; }
      btn.disabled = true; btn.textContent = 'Signing in…';
      M.api.call('/api/login', { method: 'POST', body: { password: pass } })
        .then(r => { M.api.setToken(r.token); location.reload(); })
        .catch(err => {
          btn.disabled = false; btn.textContent = 'Sign in';
          renderLogin(err.status === 429 ? 'Too many attempts — wait a few minutes.' : (err.message || 'Sign-in failed'));
        });
    };
    btn.addEventListener('click', go);
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
    input.focus();
  }

  function logout() {
    if (M.api.online) M.api.call('/api/logout', { method: 'POST' }).catch(() => {});
    M.api.setToken('');
    location.reload();
  }

  function start() {
    if (!M.api.online) return initAdmin();               // static demo mode
    if (!M.api.token()) return renderLogin();
    M.api.call('/api/session')
      .then(d => (d && d.ok) ? initAdmin() : (M.api.setToken(''), renderLogin('Session expired — please sign in again.')))
      .catch(() => renderLogin('The server did not respond.'));
  }

  function initAdmin() {
    const nav0 = document.getElementById('adminNav');
    if (nav0) nav0.style.display = '';
    if (main.parentElement) main.parentElement.style.gridTemplateColumns = '';
    bindNav();
    if (M.api.online) {
      const nav = document.getElementById('adminNav');
      const a = document.createElement('a');
      a.href = '#';
      a.innerHTML = '<span data-ic="lock"></span>Sign out';
      a.addEventListener('click', (e) => { e.preventDefault(); logout(); });
      nav.appendChild(a);
      M.fillIcons(nav);
    }
    const want = new URLSearchParams(location.search).get('tab');
    if (want && ['pay', 'orders', 'settings', 'data'].indexOf(want) > -1) {
      tab = want;
      document.querySelectorAll('#adminNav a').forEach(x =>
        x.classList.toggle('is-active', x.getAttribute('data-tab') === tab));
    }
    render();
    const deep = (location.hash || '').match(/^#edit=(.+)$/);
    if (deep) openEditor(decodeURIComponent(deep[1]));
  }

  function render() {
    if (tab === 'pay') renderPay();
    if (tab === 'orders') renderOrders();
    if (tab === 'settings') renderSettings();
    if (tab === 'data') renderData();
  }

  /* =================== Payment channels =================== */
  function renderPay() {
    const list = M.payments();
    const active = list.filter(x => x.enabled).length;
    main.innerHTML =
      '<div class="admin-head">' +
        '<div><h1>Payment channels</h1><p>Custom checkout: availability, fees, limits, beneficiary details and required fields — saved here and live at checkout instantly.</p></div>' +
        '<div class="row" style="gap:8px">' +
          '<button class="btn btn--ghost" id="payPreview" type="button">' + M.icon('external') + ' Preview checkout</button>' +
          '<button class="btn" id="payAdd" type="button">' + M.icon('plus') + ' Add channel</button>' +
        '</div>' +
      '</div>' +
      '<div class="row row--wrap" style="gap:8px;margin-bottom:14px">' +
        '<span class="chip">' + M.icon('layers') + list.length + ' channels</span>' +
        '<span class="chip">' + M.icon('check') + active + ' enabled</span>' +
        '<span class="chip">' + M.icon('chart') + list.filter(x => Number(x.feePercent) || Number(x.feeFixed)).length + ' with a fee</span>' +
      '</div>' +
      '<div class="list-card" style="padding:16px 8px">' +
        '<table class="pay-table"><thead><tr>' +
          '<th style="width:26%">Channel</th><th>Type</th><th>Fee</th><th>Limits</th><th>Fields</th><th style="width:64px">Status</th><th style="width:150px">Actions</th>' +
        '</tr></thead><tbody id="payTbody"></tbody></table>' +
      '</div>';

    document.getElementById('payTbody').innerHTML = list.map((m) =>
      '<tr>' +
        '<td><div class="row" style="gap:10px"><span class="pay-ic">' + M.icon(m.icon) + '</span>' +
          '<span style="min-width:0"><b style="font-size:13.5px">' + M.esc(m.name) + '</b>' +
          '<span class="tiny muted" style="display:block">' + M.esc(m.id) + '</span></span></div></td>' +
        '<td><span class="tag">' + (M.payTypeLabel[m.type] || m.type) + '</span></td>' +
        '<td>' + (Number(m.feePercent) ? m.feePercent + '%' : '') + (Number(m.feePercent) && Number(m.feeFixed) ? ' + ' : '') +
          (Number(m.feeFixed) ? '¥' + M.money(m.feeFixed, false) : '') + (!Number(m.feePercent) && !Number(m.feeFixed) ? '<span class="muted">No fee</span>' : '') + '</td>' +
        '<td class="tiny">' + (m.minAmount ? 'min ¥' + M.money(m.minAmount, false) : 'no minimum') +
          '<br>' + (m.maxAmount ? 'max ¥' + M.money(m.maxAmount, false) : 'no maximum') + '</td>' +
        '<td class="tiny muted">' + (m.fields || []).length + ' fields' + ((m.fields || []).filter(f => f.required).length ? ' / ' + (m.fields || []).filter(f => f.required).length + ' required' : '') + '</td>' +
        '<td><button class="switch' + (m.enabled ? ' is-on' : '') + '" data-toggle="' + m.id + '" aria-label="Toggle channel"></button></td>' +
        '<td><div class="row" style="gap:4px">' +
          '<button class="btn btn--ghost btn--sm" data-edit="' + m.id + '">Edit</button>' +
          '<button class="btn btn--ghost btn--sm" data-dup="' + m.id + '">Duplicate</button>' +
          '<button class="del-btn" data-del="' + m.id + '" title="Delete">' + M.icon('trash') + '</button>' +
        '</div></td>' +
      '</tr>').join('');

    main.querySelectorAll('[data-toggle]').forEach(b => b.addEventListener('click', () => {
      const list2 = M.payments();
      const m = list2.find(x => x.id === b.getAttribute('data-toggle'));
      m.enabled = !m.enabled;
      M.savePayments(list2);
      renderPay();
      M.toast(m.name + (m.enabled ? ' enabled' : ' disabled'));
    }));
    main.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => openEditor(b.getAttribute('data-edit'))));
    main.querySelectorAll('[data-dup]').forEach(b => b.addEventListener('click', () => {
      const list2 = M.payments();
      const src = list2.find(x => x.id === b.getAttribute('data-dup'));
      const copy = M.clone(src);
      copy.id = src.id + '_copy' + M.uid(3).toLowerCase();
      copy.name = src.name + ' (copy)';
      copy.enabled = false;
      list2.push(copy);
      M.savePayments(list2);
      renderPay();
      M.toast('Channel duplicated');
    }));
    main.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => {
      const id = b.getAttribute('data-del');
      const m = M.payments().find(x => x.id === id);
      confirmBox('Delete payment channel', 'Remove "' + m.name + '"? It disappears from checkout; existing orders are unaffected.', () => {
        M.savePayments(M.payments().filter(x => x.id !== id));
        renderPay(); M.toast('Channel deleted');
      });
    }));
    document.getElementById('payAdd').addEventListener('click', () => openEditor(null));
    document.getElementById('payPreview').addEventListener('click', () => window.open('checkout.html', '_blank'));
    M.fillIcons(main);
  }

  /* =================== Channel editor =================== */
  function openEditor(id) {
    const list = M.payments();
    const isNew = !id;
    const m = isNew ? {
      id: 'channel_' + Date.now().toString(36), enabled: true, name: '', type: 'offline',
      icon: 'bank', desc: '', feePercent: 0, feeFixed: 0, minAmount: 0, maxAmount: 0,
      badge: '', badgeTone: '', note: '', instructions: '', qrText: '', redirectUrl: '',
      account: {}, fields: []
    } : M.clone(list.find(x => x.id === id));

    const acctText = Object.keys(m.account || {}).map(k => k + '=' + m.account[k]).join('\n');

    modal.innerHTML =
      '<div class="spread"><h3>' + (isNew ? 'Add payment channel' : 'Edit: ' + M.esc(m.name)) + '</h3>' +
        '<button class="icon-btn" id="mClose" type="button">' + M.icon('close') + '</button></div>' +
      '<div class="form-grid" style="margin-top:16px">' +
        '<div class="field field--full"><label>Channel name<em>*</em></label><input id="eName" value="' + M.esc(m.name) + '" placeholder="e.g. Bank transfer / wire"></div>' +
        '<div class="field"><label>Identifier</label><input id="eId" value="' + M.esc(m.id) + '"' + (isNew ? '' : ' readonly') + '></div>' +
        '<div class="field"><label>Type</label><select id="eType">' + TYPES.map(([k, v]) =>
          '<option value="' + k + '"' + (m.type === k ? ' selected' : '') + '>' + v + '</option>').join('') + '</select></div>' +
        '<div class="field"><label>Icon</label><select id="eIcon">' + ICONS.map(k =>
          '<option value="' + k + '"' + (m.icon === k ? ' selected' : '') + '>' + k + '</option>').join('') + '</select></div>' +
        '<div class="field"><label>Badge label</label><input id="eBadge" value="' + M.esc(m.badge || '') + '" placeholder="e.g. Instant / Contract customers"></div>' +
        '<div class="field field--full"><label>One-line description</label><input id="eDesc" value="' + M.esc(m.desc || '') + '" placeholder="Shown under the channel name at checkout"></div>' +
        '<div class="field"><label>Fee (%)</label><input id="eFeeP" type="number" step="0.01" min="0" value="' + (m.feePercent || 0) + '"></div>' +
        '<div class="field"><label>Fixed fee (CNY)</label><input id="eFeeF" type="number" step="1" min="0" value="' + (m.feeFixed || 0) + '"></div>' +
        '<div class="field"><label>Minimum order (0 = none)</label><input id="eMin" type="number" min="0" value="' + (m.minAmount || 0) + '"></div>' +
        '<div class="field"><label>Maximum order (0 = none)</label><input id="eMax" type="number" min="0" value="' + (m.maxAmount || 0) + '"></div>' +
        '<div class="field field--full"><label>Channel note (red line at checkout)</label><input id="eNote" value="' + M.esc(m.note || '') + '" placeholder="e.g. Single order limit ¥50,000"></div>' +
        '<div class="field field--full"><label>Payment instructions (shown after submission)</label><textarea id="eInstr" placeholder="Tell the buyer what to do next">' + M.esc(m.instructions || '') + '</textarea></div>' +
        '<div class="field field--full"><label>Beneficiary details (one "key=value" per line)</label>' +
          '<textarea id="eAcct" placeholder="Beneficiary=SURPRISE TALENT LIMITED&#10;Account No.=002780163&#10;SWIFT/BIC=DHBKHKHHXXX">' + M.esc(acctText) + '</textarea>' +
          '<span class="hint">Rendered as copyable rows on the payment instruction page.</span></div>' +
        '<div class="field field--full"><label>QR payload (QR channels)</label><input id="eQr" value="' + M.esc(m.qrText || '') + '" placeholder="ALIPAY:your-account or a payment link"></div>' +
        '<div class="field field--full"><label>Redirect URL (supports {ORDER_NO} / {AMOUNT})</label><input id="eUrl" value="' + M.esc(m.redirectUrl || '') + '" placeholder="https://gateway.example.com/pay?order={ORDER_NO}&amount={AMOUNT}"></div>' +
        '<div class="field field--full"><label>Instalment terms (comma separated)</label><input id="eTerms" value="' + ((m.installments || [6, 12]).join(',')) + '"></div>' +
      '</div>' +

      '<div style="margin-top:18px;padding-top:16px;border-top:1px solid var(--line)">' +
        '<div class="spread"><b style="font-size:14px">Fields the buyer must complete</b>' +
          '<button class="btn btn--ghost btn--sm" id="eAddField" type="button">' + M.icon('plus') + ' Add field</button></div>' +
        '<div id="eFields" style="display:grid;gap:8px;margin-top:12px"></div>' +
      '</div>' +

      '<label class="chk" style="margin-top:18px"><input type="checkbox" id="eEnabled"' + (m.enabled ? ' checked' : '') + '> Channel enabled</label>' +
      '<div class="modal-foot"><button class="btn btn--ghost" id="mCancel" type="button">Cancel</button>' +
        '<button class="btn" id="mSave" type="button">Save channel</button></div>';

    mask.classList.add('is-open');
    const fieldsBox = modal.querySelector('#eFields');
    let fields = (m.fields || []).map(f => Object.assign({}, f));

    function drawFields() {
      fieldsBox.innerHTML = fields.map((f, i) =>
        '<div class="row" style="gap:6px;align-items:center" data-fi="' + i + '">' +
          '<input value="' + M.esc(f.label || '') + '" data-k="label" placeholder="Label" style="flex:1.2;height:34px;border:1px solid var(--line);border-radius:8px;padding:0 10px;background:var(--surface-2)">' +
          '<input value="' + M.esc(f.key || '') + '" data-k="key" placeholder="key" style="flex:1;height:34px;border:1px solid var(--line);border-radius:8px;padding:0 10px;background:var(--surface-2)">' +
          '<select data-k="type" style="height:34px;border:1px solid var(--line);border-radius:8px;padding:0 6px;background:var(--surface-2)">' +
            [['text', 'Text'], ['tel', 'Phone'], ['email', 'Email'], ['select', 'Select'], ['textarea', 'Text area']].map(([k, v]) =>
              '<option value="' + k + '"' + (f.type === k ? ' selected' : '') + '>' + v + '</option>').join('') + '</select>' +
          '<label class="chk" style="font-size:11.5px"><input type="checkbox" data-k="required"' + (f.required ? ' checked' : '') + '>Required</label>' +
          '<button class="del-btn" type="button" data-fdel="' + i + '">' + M.icon('trash') + '</button>' +
        '</div>').join('') || '<p class="tiny muted">No fields — checkout collects nothing extra for this channel.</p>';

      fieldsBox.querySelectorAll('[data-fi]').forEach(row => {
        const i = Number(row.getAttribute('data-fi'));
        row.querySelectorAll('[data-k]').forEach(inp => {
          const sync = () => {
            const k = inp.getAttribute('data-k');
            fields[i][k] = inp.type === 'checkbox' ? inp.checked : inp.value;
            if (k === 'type' && fields[i].type === 'select' && !fields[i].options) fields[i].options = ['Option 1', 'Option 2'];
          };
          inp.addEventListener('input', sync);
          inp.addEventListener('change', () => { sync(); if (inp.getAttribute('data-k') === 'type') drawFields(); });
        });
      });
      fieldsBox.querySelectorAll('[data-fdel]').forEach(b => b.addEventListener('click', () => {
        fields.splice(Number(b.getAttribute('data-fdel')), 1); drawFields();
      }));
    }
    drawFields();

    modal.querySelector('#eAddField').addEventListener('click', () => {
      fields.push({ key: 'field_' + (fields.length + 1), label: 'New field', type: 'text', required: false, placeholder: '' });
      drawFields();
    });

    const close = () => mask.classList.remove('is-open');
    modal.querySelector('#mClose').addEventListener('click', close);
    modal.querySelector('#mCancel').addEventListener('click', close);

    modal.querySelector('#mSave').addEventListener('click', () => {
      const name = modal.querySelector('#eName').value.trim();
      if (!name) { M.toast('Please enter a channel name', 'warn'); return; }
      const acct = {};
      modal.querySelector('#eAcct').value.split('\n').forEach(line => {
        const i = line.indexOf('=');
        if (i > 0) acct[line.slice(0, i).trim()] = line.slice(i + 1).trim();
      });
      const next = {
        id: modal.querySelector('#eId').value.trim() || ('channel_' + Date.now().toString(36)),
        enabled: modal.querySelector('#eEnabled').checked,
        name: name,
        type: modal.querySelector('#eType').value,
        icon: modal.querySelector('#eIcon').value,
        desc: modal.querySelector('#eDesc').value.trim(),
        badge: modal.querySelector('#eBadge').value.trim(),
        badgeTone: '',
        feePercent: Number(modal.querySelector('#eFeeP').value) || 0,
        feeFixed: Number(modal.querySelector('#eFeeF').value) || 0,
        minAmount: Number(modal.querySelector('#eMin').value) || 0,
        maxAmount: Number(modal.querySelector('#eMax').value) || 0,
        note: modal.querySelector('#eNote').value.trim(),
        instructions: modal.querySelector('#eInstr').value.trim(),
        account: acct,
        qrText: modal.querySelector('#eQr').value.trim(),
        redirectUrl: modal.querySelector('#eUrl').value.trim(),
        installments: modal.querySelector('#eTerms').value.split(',').map(x => Number(x.trim())).filter(Boolean),
        fields: fields.filter(f => f.label && f.key)
      };

      const list2 = M.payments();
      const idx = list2.findIndex(x => x.id === next.id);
      if (idx > -1) list2[idx] = next; else list2.push(next);
      M.savePayments(list2);
      close();
      renderPay();
      M.toast('Channel saved — checkout updated');
    });
  }

  /* =================== Orders =================== */
  function renderOrders() {
    if (M.api.online) {
      main.innerHTML = '<div class="panel empty-hint">Loading orders…</div>';
      M.orders.refresh()
        .then(paintOrders)
        .catch(err => { main.innerHTML = '<div class="panel empty-hint">' + M.esc(err.message || 'Could not load orders') + '</div>'; });
      return;
    }
    paintOrders();
  }

  function paintOrders() {
    const list = M.orders.all();
    const sum = list.reduce((a, b) => a + (b.total || 0), 0);
    main.innerHTML =
      '<div class="admin-head"><div><h1>Orders</h1><p>' + (M.api.online
        ? 'Stored on the server (data/db.json). Status changes are saved immediately.'
        : 'Static demo mode — orders live in localStorage. Run server.js for real storage.') + '</p></div>' +
        '<button class="btn btn--ghost" id="ordReload" type="button">' + M.icon('refresh') + ' Refresh</button></div>' +
      '<div class="row row--wrap" style="gap:8px;margin-bottom:14px">' +
        '<span class="chip">' + list.length + ' orders</span>' +
        '<span class="chip">' + M.money(sum) + ' total</span>' +
        '<span class="chip">' + list.filter(o => ['Awaiting payment', 'Awaiting review', 'Awaiting quote'].indexOf(o.status) > -1).length + ' open</span>' +
        '<span class="chip">' + list.filter(o => o.receipt).length + ' with receipt</span>' +
      '</div>' +
      (list.length ? '<div class="list-card" style="padding:16px 8px"><table class="pay-table"><thead><tr>' +
        '<th>Order</th><th>Date</th><th>Customer</th><th>Payment</th><th>Amount</th><th>Status</th><th style="width:130px">Actions</th>' +
        '</tr></thead><tbody>' + list.map(o =>
          '<tr><td><b style="font-size:13px">' + o.no + '</b><br><span class="tiny muted">' + (o.quote ? 'quote-only items' : 'online order') + '</span></td>' +
          '<td class="tiny">' + M.dateTime(o.ts) + '</td>' +
          '<td class="tiny">' + M.esc((o.buyer && o.buyer.org) || '-') + '<br><span class="muted">' + M.esc((o.buyer && o.buyer.contact) || '') + ' ' + M.esc((o.buyer && o.buyer.phone) || '') + '</span></td>' +
          '<td class="tiny">' + M.esc(o.methodName) + (o.receipt ? '<br><span class="tag tag--on">receipt</span>' : '') + '</td>' +
          '<td><b>' + M.money(o.total) + '</b></td>' +
          '<td><select data-ost="' + o.no + '" style="height:30px;border:1px solid var(--line);border-radius:7px;background:var(--surface-2);font-size:12px">' +
            STATUSES.map(s => '<option' + (o.status === s ? ' selected' : '') + '>' + s + '</option>').join('') + '</select></td>' +
          '<td><div class="row" style="gap:4px"><button class="btn btn--ghost btn--sm" data-oview="' + o.no + '">Details</button>' +
            '<button class="del-btn" data-odel="' + o.no + '">' + M.icon('trash') + '</button></div></td></tr>').join('') +
        '</tbody></table></div>'
        : '<div class="panel empty-hint">No orders yet. Place one on the storefront and it appears here.</div>');

    const rl = document.getElementById('ordReload');
    if (rl) rl.addEventListener('click', renderOrders);
    main.querySelectorAll('[data-ost]').forEach(sel => sel.addEventListener('change', () => {
      const no = sel.getAttribute('data-ost');
      if (M.api.online) {
        M.orders.setStatus(no, sel.value)
          .then(() => { M.toast('Status set to "' + sel.value + '"'); renderOrders(); })
          .catch(err => M.toast(err.message, 'warn'));
        return;
      }
      M.orders.update(no, { status: sel.value });
      M.toast('Status set to "' + sel.value + '"');
    }));
    main.querySelectorAll('[data-odel]').forEach(b => b.addEventListener('click', () => {
      const no = b.getAttribute('data-odel');
      if (M.api.online) {
        M.orders.removeRemote(no).then(renderOrders).catch(err => M.toast(err.message, 'warn'));
        return;
      }
      M.orders.remove(no); renderOrders();
    }));
    main.querySelectorAll('[data-oview]').forEach(b => b.addEventListener('click', () => {
      showOrder(M.orders.all().find(x => x.no === b.getAttribute('data-oview')));
    }));
    M.fillIcons(main);
  }

  function showOrder(o) {
    if (!o) return;
    modal.innerHTML =
      '<div class="spread"><h3>Order ' + o.no + '</h3><button class="icon-btn" id="mClose" type="button">' + M.icon('close') + '</button></div>' +
      '<p class="tiny muted" style="margin-top:4px">' + M.dateTime(o.ts) + ' · ' + o.status + ' · ' + M.esc(o.methodName) + '</p>' +
      '<div class="acct-list" style="margin-top:14px">' +
        (o.items || []).map(it => '<div class="acct-row"><span>' + M.esc(it.brand || '') + '</span><b style="font-family:inherit;font-weight:600">' +
          M.esc(it.name) + ' × ' + it.qty + ' ' + M.units(it.unit, it.qty) + '</b><span style="min-width:auto;margin-left:auto;color:var(--ink)">' +
          (it.price == null ? 'On request' : M.money(it.price * it.qty)) + '</span></div>').join('') +
      '</div>' +
      '<div class="acct-list" style="margin-top:10px">' +
        '<div class="acct-row"><span>Subtotal</span><b>' + M.money(o.subtotal) + '</b></div>' +
        '<div class="acct-row"><span>Shipping</span><b>' + M.money(o.shipping) + '</b></div>' +
        '<div class="acct-row"><span>Payment fee</span><b>' + M.money(o.fee) + '</b></div>' +
        '<div class="acct-row"><span>Total</span><b>' + M.money(o.total) + '</b></div>' +
      '</div>' +
      '<p class="tiny muted" style="margin-top:14px">Buyer details</p>' +
      '<div class="acct-list">' + Object.keys(o.buyer || {}).filter(k => o.buyer[k]).map(k =>
        '<div class="acct-row"><span>' + k + '</span><b style="font-family:inherit">' + M.esc(o.buyer[k]) + '</b></div>').join('') + '</div>' +
      (Object.keys(o.fields || {}).length ? '<p class="tiny muted" style="margin-top:12px">Channel fields</p><div class="acct-list">' +
        Object.keys(o.fields).filter(k => o.fields[k]).map(k =>
          '<div class="acct-row"><span>' + k + '</span><b style="font-family:inherit">' + M.esc(o.fields[k]) + '</b></div>').join('') + '</div>' : '') +
      '<div class="modal-foot">' +
        (o.receipt && M.api.online ? '<button class="btn" id="mReceipt" type="button">' + M.icon('file') + ' View receipt</button>' : '') +
        '<button class="btn btn--ghost" id="mClose2" type="button">Close</button></div>';
    mask.classList.add('is-open');
    modal.querySelectorAll('#mClose,#mClose2').forEach(b => b.addEventListener('click', () => mask.classList.remove('is-open')));
    const rb = modal.querySelector('#mReceipt');
    if (rb) rb.addEventListener('click', () => {
      rb.disabled = true;
      fetch('/api/receipts/' + encodeURIComponent(o.receipt), { headers: { Authorization: 'Bearer ' + M.api.token() }, cache: 'no-store' })
        .then(r => { if (!r.ok) throw new Error('Receipt not found'); return r.blob(); })
        .then(blob => window.open(URL.createObjectURL(blob), '_blank'))
        .catch(err => M.toast(err.message, 'warn'))
        .finally(() => { rb.disabled = false; });
    });
  }

  /* =================== Store settings =================== */
  function renderSettings() {
    const s = M.settings();
    const row = (k, label, opt) => {
      opt = opt || {};
      return '<div class="field' + (opt.full ? ' field--full' : '') + '"><label>' + label + '</label>' +
        (opt.area ? '<textarea id="s_' + k + '">' + M.esc(s[k]) + '</textarea>'
          : '<input id="s_' + k + '" type="' + (opt.type || 'text') + '" value="' + M.esc(s[k]) + '">') +
        (opt.hint ? '<span class="hint">' + opt.hint + '</span>' : '') + '</div>';
    };
    main.innerHTML =
      '<div class="admin-head"><div><h1>Store settings</h1><p>Brand, company details, exchange rates and shipping rules — the header, footer and checkout read these.</p></div>' +
        '<button class="btn" id="sSave" type="button">' + M.icon('check') + ' Save settings</button></div>' +
      '<div class="list-card"><div class="form-grid">' +
        row('storeName', 'Store name') + row('storeSub', 'Sub-line (uppercase)') +
        row('hotline', 'Hotline') + row('email', 'Email', { type: 'email' }) +
        row('companyEn', 'Company (English)') + row('companyCn', 'Company (Chinese)') +
        row('brNo', 'Business registration no.') + row('crNo', 'Certificate of incorporation no.') +
        row('address', 'Registered address', { full: true }) +
        row('usdRate', 'USD reference rate', { type: 'number' }) +
        row('hkdRate', 'HKD reference rate', { type: 'number' }) +
        row('shippingFee', 'Fixed shipping fee (CNY)', { type: 'number' }) +
        row('freeShipOver', 'Free shipping over (0 = off)', { type: 'number' }) +
        row('deliveryNote', 'Checkout delivery note', { area: true, full: true }) +
        row('quoteNote', 'Price-on-request note', { area: true, full: true }) +
      '</div></div>' +
      '<div class="panel" style="margin-top:16px;background:var(--surface-2)">' +
        '<b style="font-size:13px">Tip</b><p class="tiny muted" style="margin-top:6px">Shipping and channel fees both roll into the total due; channel fees follow the percentage and fixed amounts configured per channel.</p>' +
      '</div>';

    document.getElementById('sSave').addEventListener('click', () => {
      const next = M.settings();
      ['storeName', 'storeSub', 'hotline', 'email', 'companyEn', 'companyCn', 'brNo', 'crNo', 'address', 'deliveryNote', 'quoteNote'].forEach(k => {
        const el = document.getElementById('s_' + k);
        if (el) next[k] = el.value;
      });
      ['usdRate', 'hkdRate', 'shippingFee', 'freeShipOver'].forEach(k => {
        const el = document.getElementById('s_' + k);
        if (el) next[k] = Number(el.value) || 0;
      });
      M.saveSettings(next);
      M.toast('Store settings saved');
      M.chrome('admin');
      M.fillIcons();
    });
    M.fillIcons(main);
  }

  /* =================== Import / export =================== */
  function renderData() {
    main.innerHTML =
      '<div class="admin-head"><div><h1>Import / export</h1><p>Back the payment configuration up as JSON, or copy it into another environment.</p></div></div>' +
      '<div class="grid" style="grid-template-columns:1fr 1fr">' +
        '<div class="panel"><b style="font-size:14px">Export</b>' +
          '<p class="tiny muted" style="margin:6px 0 14px">Download a snapshot to hand to your developer or keep for rollback.</p>' +
          '<div class="row" style="gap:8px;flex-wrap:wrap">' +
            '<button class="btn" id="expPay" type="button">' + M.icon('download') + ' Payment config</button>' +
            '<button class="btn btn--ghost" id="expAll" type="button">' + M.icon('download') + ' Everything</button>' +
          '</div>' +
          '<pre style="margin-top:14px;background:var(--surface-2);border:1px solid var(--line);border-radius:10px;padding:12px;font-size:11px;max-height:220px;overflow:auto" id="expPreview"></pre>' +
        '</div>' +
        '<div class="panel"><b style="font-size:14px">Import</b>' +
          '<p class="tiny muted" style="margin:6px 0 10px">Paste a JSON payload and import — it overwrites the current payment configuration.</p>' +
          '<textarea id="impBox" placeholder=\'{"payments":[...]}\' style="width:100%;min-height:150px;border:1px solid var(--line);border-radius:10px;padding:10px;font-size:11.5px;background:var(--surface-2)"></textarea>' +
          '<div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap">' +
            '<button class="btn" id="impGo" type="button">' + M.icon('upload') + ' Import</button>' +
            '<button class="btn btn--ghost" id="resetAll" type="button">' + M.icon('refresh') + ' Restore defaults</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.getElementById('expPreview').textContent = JSON.stringify({ payments: M.payments().map(p => ({ id: p.id, name: p.name, enabled: p.enabled })) }, null, 2);

    const download = (name, obj) => {
      const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      M.toast('Exported ' + name);
    };
    document.getElementById('expPay').addEventListener('click', () => download('medone-payments.json', { payments: M.payments() }));
    document.getElementById('expAll').addEventListener('click', () => download('medone-config.json', { payments: M.payments(), settings: M.settings(), exportedAt: new Date().toISOString() }));
    document.getElementById('impGo').addEventListener('click', () => {
      try {
        const raw = JSON.parse(document.getElementById('impBox').value);
        const pays = raw.payments || raw;
        if (!Array.isArray(pays) || !pays.length) throw new Error('Unexpected format');
        M.savePayments(pays);
        if (raw.settings) M.saveSettings(Object.assign(M.settings(), raw.settings));
        renderData(); M.chrome('admin'); M.fillIcons();
        M.toast('Imported ' + pays.length + ' channels');
      } catch (err) { M.toast('Could not parse the JSON: ' + err.message, 'warn'); }
    });
    document.getElementById('resetAll').addEventListener('click', () => {
      confirmBox('Restore default configuration', 'This clears the saved payment channels and store settings and restores the built-in defaults. Continue?', () => {
        M.resetPayments(); M.resetSettings();
        renderData(); M.chrome('admin'); M.fillIcons(); M.toast('Defaults restored');
      });
    });
    M.fillIcons(main);
  }

  /* =================== Confirm dialog =================== */
  function confirmBox(title, text, onOk) {
    modal.innerHTML =
      '<h3>' + title + '</h3><p style="margin-top:8px">' + text + '</p>' +
      '<div class="modal-foot"><button class="btn btn--ghost" id="cNo" type="button">Cancel</button>' +
        '<button class="btn btn--danger" id="cYes" type="button">Confirm</button></div>';
    mask.classList.add('is-open');
    modal.querySelector('#cNo').addEventListener('click', () => mask.classList.remove('is-open'));
    modal.querySelector('#cYes').addEventListener('click', () => {
      mask.classList.remove('is-open'); onOk && onOk();
    });
  }

  mask.addEventListener('click', (e) => { if (e.target === mask) mask.classList.remove('is-open'); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') mask.classList.remove('is-open'); });

  start();
  });
})(window.MED);
