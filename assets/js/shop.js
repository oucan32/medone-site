/* =========================================================
   Catalogue: filters / sorting / search / load more
   ========================================================= */
(function (M) {
  M.boot(function () {

  M.chrome('shop');
  M.fillIcons();

  const qs = new URLSearchParams(location.search);
  const state = {
    cat: qs.get('cat') || 'all',
    cert: qs.get('cert') || '',
    q: (qs.get('q') || '').trim(),
    sort: qs.get('sort') || 'default',
    stock: qs.get('stock') === '1',
    min: null, max: null,
    page: 1, pageSize: 12
  };

  /* Categories */
  const catBox = document.getElementById('fCat');
  catBox.innerHTML =
    '<button class="filter-btn' + (state.cat === 'all' ? ' is-active' : '') + '" data-cat="all">All categories<span>' + M.products.length + '</span></button>' +
    M.categories.map(c => {
      const n = M.products.filter(p => p.cat === c.id).length;
      return '<button class="filter-btn' + (state.cat === c.id ? ' is-active' : '') + '" data-cat="' + c.id + '">' +
        c.name + '<span>' + n + '</span></button>';
    }).join('');

  /* Certifications */
  const certs = ['NMPA', 'CE', 'FDA'];
  document.getElementById('fCert').innerHTML = certs.map(c =>
    '<label class="chk"><input type="checkbox" data-cert="' + c + '"' + (state.cert === c ? ' checked' : '') + '> ' + c + '</label>'
  ).join('');

  /* Price shortcuts */
  const ranges = [[0, 1000, 'Under ¥1,000'], [1000, 20000, '¥1k–20k'], [20000, 100000, '¥20k–100k'], [100000, 0, '¥100k+']];
  document.getElementById('fRanges').innerHTML = ranges.map(([a, b, t]) =>
    '<button class="chip" type="button" data-range="' + a + '-' + b + '" style="cursor:pointer">' + t + '</button>'
  ).join('');

  function updateHead() {
    const c = M.catOf(state.cat);
    document.getElementById('shopTitle').textContent = state.cat === 'all' ? 'All products' : c.name;
    document.getElementById('crumbCat').textContent = state.cat === 'all' ? 'Catalogue' : c.name;
    document.getElementById('shopDesc').textContent = state.cat === 'all'
      ? '10 categories · ' + M.products.length + ' SKUs, from turnkey systems to bulk consumables.'
      : (c.intro || '') + ' · ' + M.products.filter(p => p.cat === state.cat).length + ' SKUs';
  }

  function result() {
    let list = M.products.slice();
    if (state.cat !== 'all') list = list.filter(p => p.cat === state.cat);
    if (state.cert) list = list.filter(p => p.certs.indexOf(state.cert) > -1);
    if (state.stock) list = list.filter(p => p.stock.indexOf('In stock') === 0);
    if (state.min != null) list = list.filter(p => p.price != null && p.price >= state.min);
    if (state.max != null) list = list.filter(p => p.price != null && p.price <= state.max);
    if (state.q) {
      const q = state.q.toLowerCase();
      list = list.filter(p => (p.name + ' ' + p.brand + ' ' + p.spec + ' ' + M.catOf(p.cat).name).toLowerCase().indexOf(q) > -1);
    }
    if (state.sort === 'sold') list.sort((a, b) => b.sold - a.sold);
    else if (state.sort === 'asc') list.sort((a, b) => (a.price == null ? Infinity : a.price) - (b.price == null ? Infinity : b.price));
    else if (state.sort === 'desc') list.sort((a, b) => (b.price == null ? -1 : b.price) - (a.price == null ? -1 : a.price));
    else list.sort((a, b) => (b.badge ? 1 : 0) - (a.badge ? 1 : 0));
    return list;
  }

  function chips() {
    const out = [];
    if (state.cat !== 'all') out.push(['Category: ' + M.catOf(state.cat).name, 'cat']);
    if (state.cert) out.push(['Certification: ' + state.cert, 'cert']);
    if (state.q) out.push(['Keyword: ' + state.q, 'q']);
    if (state.stock) out.push(['In stock only', 'stock']);
    if (state.min != null || state.max != null) out.push(['Price: ' + (state.min != null ? state.min : 'any') + '–' + (state.max ? state.max : 'any'), 'range']);
    document.getElementById('activeChips').innerHTML = out.map(([t, k]) =>
      '<span class="chip">' + M.esc(t) + '<button type="button" data-clear="' + k + '">' + M.icon('close') + '</button></span>'
    ).join('');
  }

  function render(reset) {
    const list = result();
    if (reset) state.page = 1;
    document.getElementById('resCount').textContent = list.length;
    const shown = list.slice(0, state.page * state.pageSize);
    const grid = document.getElementById('shopGrid');
    grid.innerHTML = shown.length
      ? shown.map(M.productCard).join('')
      : '<div class="empty-state" style="grid-column:1/-1">' + M.icon('search') +
        '<b>No products match those filters</b><span>Try a different keyword or widen the criteria.</span></div>';
    M.bindAdd(grid);
    chips();
    const more = document.getElementById('loadMore');
    more.style.display = shown.length < list.length ? '' : 'none';
    more.textContent = 'Load more (' + Math.max(0, list.length - shown.length) + ' remaining)';
    updateHead();

    const u = new URLSearchParams();
    if (state.cat !== 'all') u.set('cat', state.cat);
    if (state.cert) u.set('cert', state.cert);
    if (state.q) u.set('q', state.q);
    if (state.sort !== 'default') u.set('sort', state.sort);
    if (state.stock) u.set('stock', '1');
    history.replaceState(null, '', location.pathname + (u.toString() ? '?' + u.toString() : ''));
  }

  /* Events */
  catBox.addEventListener('click', (e) => {
    const b = e.target.closest('[data-cat]');
    if (!b) return;
    state.cat = b.getAttribute('data-cat');
    catBox.querySelectorAll('.filter-btn').forEach(x => x.classList.remove('is-active'));
    b.classList.add('is-active');
    render(true);
  });
  document.getElementById('fCert').addEventListener('change', (e) => {
    const t = e.target;
    if (!t.dataset.cert) return;
    document.querySelectorAll('[data-cert]').forEach(x => { if (x !== t) x.checked = false; });
    state.cert = t.checked ? t.dataset.cert : '';
    render(true);
  });
  document.getElementById('fStock').addEventListener('change', (e) => { state.stock = e.target.checked; render(true); });
  document.getElementById('fRanges').addEventListener('click', (e) => {
    const b = e.target.closest('[data-range]');
    if (!b) return;
    const [a, z] = b.getAttribute('data-range').split('-').map(Number);
    state.min = a || null; state.max = z || null;
    document.getElementById('fMin').value = a || '';
    document.getElementById('fMax').value = z || '';
    render(true);
  });
  function applyRange() {
    const a = document.getElementById('fMin').value.trim();
    const z = document.getElementById('fMax').value.trim();
    state.min = a ? Number(a) : null;
    state.max = z ? Number(z) : null;
    render(true);
  }
  document.getElementById('fMin').addEventListener('input', applyRange);
  document.getElementById('fMax').addEventListener('input', applyRange);
  document.getElementById('fReset').addEventListener('click', () => {
    Object.assign(state, { cat: 'all', cert: '', q: '', stock: false, min: null, max: null, sort: 'default', page: 1 });
    document.getElementById('fMin').value = ''; document.getElementById('fMax').value = '';
    document.getElementById('fStock').checked = false;
    document.querySelectorAll('[data-cert]').forEach(x => x.checked = false);
    catBox.querySelectorAll('.filter-btn').forEach((x, i) => x.classList.toggle('is-active', i === 0));
    document.querySelectorAll('#sortTabs .sort-tab').forEach((x, i) => x.classList.toggle('is-active', i === 0));
    render(true);
  });
  document.getElementById('sortTabs').addEventListener('click', (e) => {
    const b = e.target.closest('[data-sort]');
    if (!b) return;
    document.querySelectorAll('#sortTabs .sort-tab').forEach(x => x.classList.remove('is-active'));
    b.classList.add('is-active');
    state.sort = b.getAttribute('data-sort');
    render(true);
  });
  document.getElementById('activeChips').addEventListener('click', (e) => {
    const b = e.target.closest('[data-clear]');
    if (!b) return;
    const k = b.getAttribute('data-clear');
    if (k === 'cat') { state.cat = 'all'; catBox.querySelectorAll('.filter-btn').forEach((x, i) => x.classList.toggle('is-active', i === 0)); }
    if (k === 'cert') { state.cert = ''; document.querySelectorAll('[data-cert]').forEach(x => x.checked = false); }
    if (k === 'q') state.q = '';
    if (k === 'stock') { state.stock = false; document.getElementById('fStock').checked = false; }
    if (k === 'range') { state.min = state.max = null; document.getElementById('fMin').value = ''; document.getElementById('fMax').value = ''; }
    render(true);
  });
  document.getElementById('loadMore').addEventListener('click', () => { state.page++; render(false); });

  document.querySelectorAll('#sortTabs .sort-tab').forEach(x =>
    x.classList.toggle('is-active', x.getAttribute('data-sort') === state.sort));
  document.getElementById('fStock').checked = state.stock;
  render(true);
  });
})(window.MED);
