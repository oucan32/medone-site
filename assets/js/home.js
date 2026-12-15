/* =========================================================
   Home page
   ========================================================= */
(function (M) {
  M.boot(function () {

  M.chrome('home');
  M.fillIcons();

  /* ---------- Hero artwork ---------- */
  document.getElementById('heroArt').innerHTML =
    '<svg viewBox="0 0 480 330" preserveAspectRatio="xMidYMid slice">' +
      '<defs>' +
        '<linearGradient id="hg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0c4d59"/><stop offset="1" stop-color="#0e8b8f"/></linearGradient>' +
        '<linearGradient id="hs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eafcfb"/><stop offset="1" stop-color="#b9eeea"/></linearGradient>' +
      '</defs>' +
      '<rect width="480" height="330" fill="url(#hg)"/>' +
      '<g stroke="#8fe8dc" stroke-opacity=".16" stroke-width="1">' +
        '<path d="M0 275h480M0 230h480M40 0v330M120 0v330M200 0v330M280 0v330M360 0v330M440 0v330"/>' +
      '</g>' +
      '<circle cx="392" cy="66" r="90" fill="#12b3a0" opacity=".13"/>' +
      '<circle cx="392" cy="66" r="58" fill="#7fe3d6" opacity=".14"/>' +
      /* monitor */
      '<g transform="translate(52 62)">' +
        '<rect x="0" y="0" width="252" height="160" rx="14" fill="#0b3540" stroke="#1f6d78" stroke-width="1.5"/>' +
        '<rect x="12" y="12" width="228" height="112" rx="8" fill="#062730"/>' +
        '<path d="M22 78h26l10-30 14 62 12-44 10 22h20l8-14h70" fill="none" stroke="#57f0c9" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<g fill="#57f0c9" font-family="Inter,Arial" font-weight="700">' +
          '<text x="22" y="36" font-size="13">72</text><text x="46" y="36" font-size="8" opacity=".7">bpm</text>' +
          '<text x="106" y="36" font-size="13" fill="#f6c26b">99%</text><text x="132" y="36" font-size="8" fill="#f6c26b" opacity=".7">SpO₂</text>' +
          '<text x="190" y="36" font-size="13" fill="#8fd8ff">118</text><text x="214" y="36" font-size="8" fill="#8fd8ff" opacity=".7">sys</text>' +
        '</g>' +
        '<g fill="#2a7c86"><rect x="18" y="136" width="44" height="8" rx="4"/><rect x="70" y="136" width="30" height="8" rx="4"/><rect x="108" y="136" width="56" height="8" rx="4"/><rect x="172" y="136" width="22" height="8" rx="4" opacity=".6"/></g>' +
        '<rect x="228" y="132" width="14" height="14" rx="4" fill="#12b3a0"/>' +
        '<path d="M96 160v22h64v-22" fill="none" stroke="#175c66" stroke-width="7"/>' +
        '<rect x="70" y="182" width="116" height="10" rx="5" fill="#0b3540"/>' +
      '</g>' +
      /* infusion pump */
      '<g transform="translate(330 118)">' +
        '<rect x="0" y="0" width="96" height="130" rx="12" fill="#0d4451" stroke="#207280" stroke-width="1.4"/>' +
        '<rect x="10" y="12" width="76" height="42" rx="7" fill="url(#hs)" opacity=".92"/>' +
        '<text x="48" y="40" text-anchor="middle" font-family="Inter,Arial" font-size="17" font-weight="800" fill="#0c5f68">4.2</text>' +
        '<text x="48" y="50" text-anchor="middle" font-family="Inter,Arial" font-size="6.5" fill="#136f79">mL/h</text>' +
        '<g stroke="#7fe3d6" stroke-width="2" stroke-linecap="round" opacity=".8">' +
          '<path d="M14 68h68M14 80h44M14 92h58"/></g>' +
        '<circle cx="26" cy="112" r="5" fill="#12b3a0"/><circle cx="44" cy="112" r="5" fill="#f6c26b" opacity=".8"/>' +
        '<rect x="60" y="108" width="26" height="8" rx="4" fill="#2a7c86"/>' +
      '</g>' +
      '<ellipse cx="240" cy="300" rx="190" ry="16" fill="#04191f" opacity=".45"/>' +
      '<g fill="#c9f3ef" font-family="Inter,Arial" font-size="9" letter-spacing="2" opacity=".62">' +
        '<text x="26" y="316">LIVE MONITORING · ICU</text>' +
        '<text x="352" y="316">INFUSION · 2CH</text>' +
      '</g>' +
    '</svg>';

  const chips = [
    ['imaging', 'Imaging · 5 SKUs'],
    ['monitor', 'Monitoring · 5 SKUs'],
    ['ivd', 'IVD & reagents'],
    ['consumable', 'Consumables, bulk']
  ];
  document.getElementById('heroChips').innerHTML = chips.map(([c, t]) =>
    '<a class="hero-chip" href="shop.html?cat=' + c + '">' + M.icon(M.catOf(c).icon) + '<span>' + t + '</span></a>'
  ).join('');

  /* ---------- Category tiles ---------- */
  document.getElementById('catGrid').innerHTML = M.categories.map(c => {
    const n = M.products.filter(p => p.cat === c.id).length;
    return '<a class="cat-tile" href="shop.html?cat=' + c.id + '">' +
      '<span class="cat-ic">' + M.icon(c.icon) + '</span>' +
      '<b>' + c.name + '</b><span>' + c.desc + '</span>' +
      '<span class="cat-count">' + n + ' SKUs · ' + c.intro + '</span>' +
    '</a>';
  }).join('');

  /* ---------- Best sellers with category tabs ---------- */
  const tabs = [
    ['all', 'All'], ['imaging', 'Imaging'], ['monitor', 'Monitoring'],
    ['surgery', 'Surgery'], ['ivd', 'IVD'], ['consumable', 'Consumables']
  ];
  const tabBox = document.getElementById('homeTabs');
  tabBox.innerHTML = tabs.map(([k, n], i) =>
    '<button class="sort-tab' + (i === 0 ? ' is-active' : '') + '" data-tab="' + k + '">' + n + '</button>'
  ).join('');

  function renderGrid(cat) {
    let list;
    if (cat === 'all') {
      // one bestseller per category so capital equipment and consumables both surface
      list = M.categories
        .map(c => M.products.filter(p => p.cat === c.id).sort((a, b) => b.sold - a.sold)[0])
        .filter(Boolean)
        .sort((a, b) => b.sold - a.sold)
        .slice(0, 8);
    } else {
      list = M.products.filter(p => p.cat === cat).sort((a, b) => b.sold - a.sold).slice(0, 8);
    }
    const grid = document.getElementById('homeGrid');
    grid.innerHTML = list.map(M.productCard).join('');
    M.bindAdd(grid);
  }
  tabBox.addEventListener('click', (e) => {
    const b = e.target.closest('[data-tab]');
    if (!b) return;
    tabBox.querySelectorAll('.sort-tab').forEach(x => x.classList.remove('is-active'));
    b.classList.add('is-active');
    renderGrid(b.getAttribute('data-tab'));
  });
  renderGrid('all');

  /* ---------- Payment channels (live from admin config) ---------- */
  function renderPay() {
    const list = M.payments();
    const active = list.filter(p => p.enabled);
    document.getElementById('payMethods').innerHTML = active.map(p => {
      const fee = M.payFee(p, 10000) > 0 ? ' · fee ' + (p.feePercent ? p.feePercent + '%' : '¥' + p.feeFixed) : ' · no fee';
      return '<span class="pay-method">' + M.icon(p.icon) + p.name.replace(/\s*\(.*?\)/g, '') + '<em style="font-style:normal;opacity:.6;font-size:11px">' + fee + '</em></span>';
    }).join('');

    document.getElementById('payMock').innerHTML =
      '<h5>Checkout · payment method</h5>' +
      active.slice(0, 5).map((p, i) => {
        const fee = M.payFee(p, 268000);
        return '<div class="pay-mock-row' + (i === 1 ? ' is-sel' : '') + '">' +
          '<span class="pm-ic">' + M.icon(p.icon) + '</span>' +
          '<span><b>' + p.name + '</b><span>' + (M.payTypeLabel[p.type] || 'Online') + (p.note ? ' · ' + p.note.slice(0, 20) : '') + '</span></span>' +
          '<span class="pm-fee">' + (fee > 0 ? '+' + M.money(fee) : 'No fee') + '</span>' +
        '</div>';
      }).join('') +
      '<div class="row" style="justify-content:space-between;margin-top:12px;padding-top:12px;border-top:1px dashed var(--line)">' +
        '<span class="tiny muted">Selected: ' + (active[1] ? active[1].name : '-') + '</span>' +
        '<b style="font-size:16px">¥' + M.money(268000, false) + '</b>' +
      '</div>' +
      '<p class="tiny muted" style="margin-top:10px">' + active.length + ' channels enabled · add or remove any time in the console</p>';
  }
  renderPay();
  window.addEventListener('med:payments', renderPay);

  /* ---------- Services ---------- */
  const svcs = [
    ['shield', 'Authenticity tracking', 'Serial-level traceability; registration certificates and factory inspection reports ship with the goods.'],
    ['truck', 'Cold chain & logistics', '2–8 °C temperature logs, dry-ice options and in-transit visibility across 31 provinces.'],
    ['wrench', 'Installation & training', 'Capital equipment includes on-site installation, clinical training and first calibration.'],
    ['headset', 'Tender support', 'Specification responses, authorisation letters, track record and configuration sheets with a named specialist.']
  ];
  document.getElementById('svcGrid').innerHTML = svcs.map(([ic, t, d]) =>
    '<div class="svc"><span class="svc-ic">' + M.icon(ic) + '</span><b>' + t + '</b><p>' + d + '</p></div>'
  ).join('');

  /* ---------- Brands ---------- */
  const brands = [...new Set(M.products.map(p => p.brand))];
  document.getElementById('brandStrip').innerHTML = brands.map(b => '<span class="brand-pill">' + M.esc(b) + '</span>').join('');

  /* ---------- FAQ ---------- */
  const faqs = [
    ['What exactly can I change under "custom payment"?',
     'In the admin console every channel exposes: on/off, display name and description, fee (percentage plus fixed), minimum and maximum order value, beneficiary details / QR payload / redirect URL, and the fields the buyer must complete at checkout (text, select, textarea). Save and the checkout page reflects it immediately — no code changes.'],
    ['How are price-on-request systems paid for?',
     'Capital equipment marked "price on request" is not paid online. Submitting the order creates an awaiting-quote record; sales confirms the configuration and duty-paid price, issues the contract, and payment follows the contract terms (wire transfer, instalments or account terms).'],
    ['Who issues the invoice?',
     'The Hong Kong entity SURPRISE TALENT LIMITED (勐鴻有限公司, BR 65969045-000-04-26-9) issues a commercial invoice, with a proforma invoice available for your prepayment approval. If you require a mainland VAT invoice, tell us in advance and it is issued by our cooperating entity.'],
    ['What is required for instalments or account terms?',
     'Instalments need a business licence, six months of bank statements and director ID. Net 30 terms require a signed annual framework agreement and completed corporate verification. Both enter a credit review queue, usually answered within one business day.'],
    ['How is shelf life protected for cold-chain consumables?',
     'Reagents ship at 2–8 °C with a temperature log and batch/shelf-life list. Remaining shelf life on arrival is at least two thirds of the total; damaged or temperature-excursed batches are replaced in full.']
  ];
  document.getElementById('faqList').innerHTML = faqs.map(([q, a], i) =>
    '<details class="panel" style="padding:0;overflow:hidden"' + (i === 0 ? ' open' : '') + '>' +
      '<summary style="cursor:pointer;padding:16px 18px;font-weight:650;font-size:14.5px;list-style:none;display:flex;justify-content:space-between;gap:12px">' +
        q + '<span style="color:var(--muted-2)">' + M.icon('chevron') + '</span></summary>' +
      '<p style="padding:0 18px 16px;color:var(--muted);font-size:13.5px">' + a + '</p>' +
    '</details>'
  ).join('');
  });
})(window.MED);
