/* MedOne static-site API bridge.
   The customer-facing storefront is hosted on GitHub Pages / www.jinhong.cloud.
   Dynamic order + payment APIs are served by the live MedOne Node backend.
   This script discovers the current healthy backend from current.json, then
   transparently sends /api/* fetch calls and payment links to that backend.
*/
(function () {
  if (window.__medoneApiBridge) return;
  if (!/(^|\.)jinhong\.cloud$|(^|\.)github\.io$/i.test(location.hostname)) return;
  window.__medoneApiBridge = true;

  var nativeFetch = window.fetch.bind(window);
  var CURRENT = 'https://raw.githubusercontent.com/oucan32/medone-entry/main/current.json';
  var basePromise = null;

  function isStatic(u) {
    try {
      var h = new URL(u).hostname;
      return /(^|\.)oucan32\.github\.io$|(^|\.)jinhong\.cloud$/i.test(h);
    } catch (e) { return true; }
  }

  function fetchTimeout(url, opts, ms) {
    var ctl = new AbortController();
    var timer = setTimeout(function () { ctl.abort(); }, ms || 4500);
    var o = Object.assign({}, opts || {}, { signal: ctl.signal });
    return nativeFetch(url, o).then(function (r) { clearTimeout(timer); return r; },
      function (e) { clearTimeout(timer); throw e; });
  }

  function findBase() {
    return fetchTimeout(CURRENT + '?t=' + Date.now(), { cache: 'no-store' }, 5000)
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; })
      .then(function (j) {
        var list = [];
        if (j && Array.isArray(j.urls)) {
          j.urls.forEach(function (u) { if (!isStatic(u) && list.indexOf(u) < 0) list.push(String(u).replace(/\/+$/, '')); });
        }
        if (j && j.url && !isStatic(j.url) && list.indexOf(String(j.url).replace(/\/+$/, '')) < 0) {
          list.unshift(String(j.url).replace(/\/+$/, ''));
        }
        var i = 0;
        function tryNext() {
          if (i >= list.length) throw new Error('MedOne live API is offline');
          var u = list[i++];
          return fetchTimeout(u + '/api/health', { cache: 'no-store' }, 5000)
            .then(function (r) { return r.ok ? r.json() : null; })
            .then(function (h) { return (h && h.ok) ? u : tryNext(); })
            .catch(tryNext);
        }
        return tryNext();
      });
  }

  function base() {
    if (!basePromise) {
      basePromise = findBase().then(function (b) {
        window.__medoneApiBase = b;
        return b;
      }, function (err) {
        basePromise = null;
        throw err;
      });
    }
    return basePromise;
  }

  window.__medoneApiReady = base().catch(function () { return null; });

  window.fetch = function (input, init) {
    if (typeof input === 'string' && input.indexOf('/api/') === 0) {
      return base().then(function (b) {
        return nativeFetch(b + input, init);
      }).catch(function () {
        return nativeFetch(input, init);
      });
    }
    return nativeFetch(input, init);
  };

  /* "Proceed to payment" is a normal anchor; send it to the live backend too. */
  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest('a[href^="/api/pay/"]') : null;
    if (!a) return;
    var href = a.getAttribute('href');
    if (!href || href.indexOf('/api/pay/') !== 0) return;
    ev.preventDefault();
    base().then(function (b) {
      var jsonHref = href + (href.indexOf('?') >= 0 ? '&' : '?') + 'format=json';
      return fetchTimeout(b + jsonHref, {
        cache: 'no-store',
        headers: { 'Accept': 'application/json' }
      }, 8000).then(function (r) {
        if (!r.ok) throw new Error('payment start failed');
        return r.json();
      }).then(function (j) {
        if (!j || !j.url) throw new Error('no payment url');
        window.location.href = j.url;
      });
    }).catch(function () {
      alert('Payment service is temporarily unavailable. Please try again in a moment.');
    });
  }, true);
})();
