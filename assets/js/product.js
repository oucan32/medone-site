/* =========================================================
   Product detail
   ========================================================= */
(function (M) {
  M.boot(function () {

  M.chrome('shop');
  M.fillIcons();

  const id = new URLSearchParams(location.search).get('id');
  const p = M.prodOf(id) || M.products[0];
  const cat = M.catOf(p.cat);
  document.title = p.name + ' · ' + p.brand + ' · MedOne';

  document.getElementById('crumb').innerHTML =
    '<a href="index.html">Home</a>' + M.icon('chevron') +
    '<a href="shop.html">Catalogue</a>' + M.icon('chevron') +
    '<a href="shop.html?cat=' + p.cat + '">' + cat.name + '</a>' + M.icon('chevron') +
    '<span class="muted">' + M.esc(p.name.slice(0, 34)) + '</span>';

  /* Instalment parameters come from the admin payment configuration */
  const inst = M.payments().find(x => x.type === 'installment' && x.enabled);
  const instTerms = (inst && inst.installments) || [6, 12];
  const instFee = inst ? (Number(inst.feePercent) || 0) : 3.5;

  const priceBlock = p.price == null
    ? '<div class="pd-price"><b>Price on request</b><span>Turnkey system · duty paid · configuration to be confirmed</span></div>' +
      '<div class="pd-price-note"><i>' + M.icon('file') + 'Tender specification support</i><i>' + M.icon('shield') + 'Installation and training included</i></div>'
    : '<div class="pd-price"><b>' + M.money(p.price) + '</b><span>/ ' + p.unit + ' · duty paid, freight quoted separately</span></div>' +
      '<div class="pd-price-note">' +
        '<i>' + M.icon('chart') + 'Volume pricing: 3% off from 5 ' + p.unit + '</i>' +        '<i>' + M.icon('split') + 'Instalments: ' + instTerms.join(' / ') + ' months, ' + instFee + '% fee</i>' +
        '<i>' + M.icon('invoice') + 'Net 30 terms available</i>' +
      '</div>';

  const attrs = [
    ['Brand', p.brand], ['Category', cat.name], ['MOQ', p.moq + ' ' + M.units(p.unit, p.moq)],
    ['Availability', p.stock], ['Certification', p.certs.join(' / ')], ['Units shipped', p.sold.toLocaleString('en-US')]
  ];

  /* gallery: real photos when available (product + category), SVG otherwise */
  const galleryImgs = [];
  const photoMap = M.images || {};
  if (photoMap[p.id]) galleryImgs.push(photoMap[p.id]);
  if (p.gallery && Array.isArray(p.gallery)) p.gallery.forEach(g => { if (galleryImgs.indexOf(g) === -1) galleryImgs.push(g); });

  const mainHtml = galleryImgs.length
    ? '<img class="ph" id="gImg" src="' + galleryImgs[0] + '" alt="' + M.esc(p.name) + '">'
    : M.thumb(p, 0);

  document.getElementById('pdRoot').innerHTML =
    '<div class="pd-layout">' +
      '<div class="gallery">' +
        '<div class="gallery-main" id="gMain">' + mainHtml + '</div>' +
        '<div class="gallery-thumbs" id="gThumbs">' +
          (galleryImgs.length
            ? galleryImgs.map((src, i) =>
                '<button type="button" data-src="' + src + '" class="' + (i === 0 ? 'is-active' : '') + '">' +
                  '<img class="ph" src="' + src + '" alt=""></button>').join('')
            : [0, 1, 2, 3].map(i => '<button type="button" data-v="' + i + '" class="' + (i === 0 ? 'is-active' : '') + '">' + M.thumb(p, i) + '</button>').join('')) +
        '</div>' +
      '</div>' +
      '<div class="pd-info">' +
        '<div class="row row--wrap" style="gap:6px">' +
          '<span class="badge badge--brand">' + cat.name + '</span>' +
          (p.badge ? '<span class="badge badge--gold">' + p.badge + '</span>' : '') +
          '<span class="badge badge--ok">' + (p.stock.indexOf('In stock') === 0 ? 'Ready to ship' : 'Lead time') + '</span>' +
        '</div>' +
        '<h1>' + M.esc(p.name) + '</h1>' +
        '<p class="muted" style="margin-top:8px;font-size:13.5px">' + M.esc(p.spec) + '</p>' +
        '<div class="pd-price-box">' + priceBlock + '</div>' +
        '<div class="pd-attrs">' + attrs.map(([k, v]) =>
          '<div class="pd-attr"><span>' + k + '</span><b>' + M.esc(v) + '</b></div>').join('') + '</div>' +
        '<div class="pd-buy">' +
          '<div class="qty"><button type="button" id="qMinus">' + M.icon('minus') + '</button>' +
            '<input id="qty" type="number" value="' + p.moq + '" min="1" aria-label="Quantity">' +
            '<button type="button" id="qPlus">' + M.icon('plus') + '</button></div>' +
          '<button class="btn" id="addCart" type="button">' + M.icon('cart') + ' Add to order list</button>' +
          '<button class="btn btn--dark" id="buyNow" type="button">' + M.icon('zap') + ' Checkout now</button>' +
        '</div>' +
        '<div class="pd-trust">' +
          '<div>' + M.icon('shield') + '<span>Authenticity tracking<br>serial level</span></div>' +
          '<div>' + M.icon('truck') + '<span>Worldwide shipping<br>cold chain optional</span></div>' +
          '<div>' + M.icon('tools') + '<span>Installation<br>annual service</span></div>' +
        '</div>' +
      '</div>' +
    '</div>';

  /* Gallery */
  document.getElementById('gThumbs').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    document.querySelectorAll('#gThumbs button').forEach(x => x.classList.remove('is-active'));
    b.classList.add('is-active');
    const main = document.getElementById('gMain');
    if (b.hasAttribute('data-src')) {
      main.innerHTML = '<img class="ph" id="gImg" src="' + b.getAttribute('data-src') + '" alt="' + M.esc(p.name) + '">';
    } else {
      main.innerHTML = M.thumb(p, Number(b.getAttribute('data-v')));
    }
  });

  /* Quantity */
  const qty = document.getElementById('qty');
  document.getElementById('qMinus').addEventListener('click', () => { qty.value = Math.max(1, Number(qty.value) - 1); });
  document.getElementById('qPlus').addEventListener('click', () => { qty.value = Math.max(1, Number(qty.value) + 1); });
  document.getElementById('addCart').addEventListener('click', () => {
    M.cart.add(p.id, Math.max(1, Number(qty.value) || p.moq));
    M.toast('Added to order list');
  });
  document.getElementById('buyNow').addEventListener('click', () => {
    M.cart.add(p.id, Math.max(1, Number(qty.value) || p.moq));
    location.href = 'checkout.html';
  });

  /* Tabs */
  const specRows = (p.specs || []).map(([k, v]) => '<tr><td>' + k + '</td><td>' + v + '</td></tr>').join('');
  document.getElementById('pdTabs').innerHTML =
    '<div class="tabs" id="tabBar">' +
      '<button class="is-active" data-t="0">Specifications</button>' +
      '<button data-t="1">Certification</button>' +
      '<button data-t="2">Delivery &amp; warranty</button>' +
      '<button data-t="3">Payment</button>' +
    '</div>' +
    '<div class="tab-panel" data-p="0">' +
      '<table class="spec-table"><tbody>' + specRows +
      '<tr><td>Packaging</td><td>' + (p.cat === 'consumable' ? 'Carton, ambient, protect from direct sunlight' : 'Wooden or flight case with transport locks; insurance available') + '</td></tr>' +
      '<tr><td>Documents supplied</td><td>Registration certificate copy, certificate of conformity, manual, packing list, warranty card</td></tr>' +
      '</tbody></table>' +
    '</div>' +
    '<div class="tab-panel hidden" data-p="1">' +
      '<div class="panel"><div class="spec-table" style="border:0">' +
        '<p style="font-size:13.5px;color:var(--muted);margin-bottom:14px">The following documents ship with the equipment; stamped copies and authorisation letters are available for tenders:</p>' +
        '<div class="row row--wrap" style="gap:8px">' +
          p.certs.map(c => '<span class="chip">' + M.icon('award') + c + ' certification</span>').join('') +
          '<span class="chip">' + M.icon('file') + 'Factory inspection report</span>' +
          '<span class="chip">' + M.icon('shield') + 'Distribution authorisation</span>' +
          '<span class="chip">' + M.icon('globe') + 'Import declaration (imported goods)</span>' +
        '</div>' +
        '<p style="font-size:12.5px;color:var(--muted-2);margin-top:16px">The registration number and expiry on the certificate match the delivered batch; originals can be provided for verification on request.</p>' +
      '</div></div>' +
    '</div>' +
    '<div class="tab-panel hidden" data-p="2">' +
      '<div class="grid" style="grid-template-columns:repeat(3,1fr)">' +
        '<div class="panel"><b>Lead time</b><p class="muted tiny" style="margin-top:8px">' + p.stock + '. Equipment requiring installation is booked with an engineer, 1–2 working days on site.</p></div>' +
        '<div class="panel"><b>Warranty</b><p class="muted tiny" style="margin-top:8px">12–24 months manufacturer warranty on capital equipment; consumables covered by the batch shelf-life commitment.</p></div>' +
        '<div class="panel"><b>Service response</b><p class="muted tiny" style="margin-top:8px">Mon–Sat hotline, 4-hour response in major metros, 24-hour nationwide, loan unit on request.</p></div>' +
      '</div>' +
    '</div>' +
    '<div class="tab-panel hidden" data-p="3">' +
      '<div class="panel" id="pdPay"></div>' +
    '</div>';

  document.getElementById('tabBar').addEventListener('click', (e) => {
    const b = e.target.closest('[data-t]');
    if (!b) return;
    document.querySelectorAll('#tabBar button').forEach(x => x.classList.remove('is-active'));
    b.classList.add('is-active');
    document.querySelectorAll('[data-p]').forEach(x => x.classList.toggle('hidden', x.getAttribute('data-p') !== b.getAttribute('data-t')));
  });

  /* Payment tab — rendered from the live channel configuration */
  const pays = M.payments();
  document.getElementById('pdPay').innerHTML =
    '<b style="font-size:14.5px">Accepted payment methods</b>' +
    '<p class="muted tiny" style="margin:6px 0 14px">Checkout filters these by order value automatically. Configure them in the <a class="link" href="admin.html">merchant console</a>.</p>' +
    '<div class="pay-list">' + pays.map(x => {
      const fee = M.payFee(x, p.price || 100000);
      return '<div class="pay-card ' + (x.enabled ? '' : 'is-disabled') + '" style="cursor:default">' +
        '<div class="pay-card-top"><span class="pay-ic">' + M.icon(x.icon) + '</span>' +
          '<span><b>' + M.esc(x.name) + '</b><span class="pay-desc">' + M.esc(x.desc || '') + '</span></span>' +
          '<span class="pay-right"><span class="pay-fee ' + (fee > 0 ? '' : 'pay-fee--muted') + '">' + (fee > 0 ? 'Fee ' + M.money(fee) : 'No fee') + '</span>' +
          '<span class="tiny muted">' + (x.enabled ? (M.payTypeLabel[x.type] || '') : 'Disabled') + '</span></span>' +
        '</div>' +
        (x.minAmount ? '<div class="pay-note">Minimum order ' + M.money(x.minAmount) + (x.maxAmount ? ' · max ' + M.money(x.maxAmount) : '') + '</div>' : '') +
      '</div>';
    }).join('') + '</div>';

  /* Related */
  const rel = M.products.filter(x => x.cat === p.cat && x.id !== p.id).slice(0, 4);
  const pool = rel.length >= 4 ? rel : rel.concat(M.products.filter(x => x.id !== p.id && x.cat !== p.cat).slice(0, 4 - rel.length));
  const relBox = document.getElementById('related');
  relBox.innerHTML = pool.map(M.productCard).join('');
  M.bindAdd(relBox);
  });
})(window.MED);
