/* Visit counter (GoatCounter, no cookies). Loaded by every page.

   Records which page was opened and where the visitor came from. It never
   sees who the visitor is.

   Source, in order:
     1. a tag in the link, e.g. ?ref=linkedin or ?ref=mobile-de
     2. the site that sent them. index.html redirects, which would replace this
        with our own address, so index.html saves it to sessionStorage first.
   Admin visits (?admin=1) are not counted. */
(function () {
  var ENDPOINT = 'https://vikrambhadoria1995.goatcounter.com/count';
  var KEY = 'vb-source';

  function store(k, v) { try { if (v === undefined) return sessionStorage.getItem(k) || ''; sessionStorage.setItem(k, v); } catch (e) {} return ''; }

  function external(url) {
    if (!url) return '';
    try { return new URL(url).host === location.host ? '' : url; } catch (e) { return ''; }
  }

  function tidy(src) {
    if (/^(https?:\/\/([\w-]+\.)*(linkedin\.com|lnkd\.in)(\/|$)|android-app:\/\/com\.linkedin\.)/i.test(src)) return 'linkedin';
    return src;
  }

  var q = new URLSearchParams(location.search);
  var tag = (q.get('ref') || q.get('utm_source') || '').trim().toLowerCase().slice(0, 60);
  var fresh = tidy(tag || external(document.referrer));

  /* index.html: remember the source, let the redirect happen, count nothing. */
  if (window.VB_REDIRECT) { if (fresh) store(KEY, fresh); return; }

  if (fresh) store(KEY, fresh);
  var source = store(KEY);

  function admin() {
    if (q.get('admin') === '1') return true;
    if (q.get('admin') === '0') return false;
    try { return sessionStorage.getItem('vb-admin-session') === '1'; } catch (e) { return false; }
  }

  function page() {
    var p = location.pathname.replace(/^\/Vikram\.github\.io/i, '').replace(/index\.(dc\.)?html$/, '').replace(/^\/project-/, '/').replace(/(\.dc)?\.html$/, '');
    return p || '/';
  }

  window.goatcounter = {
    path: function () { return admin() ? null : page(); },
    title: function () { return page() === '/' ? 'Home' : page().replace(/^\//, ''); },
    referrer: function () { return source; }
  };

  /* Clicks on "Request my CV", with the same source, so you can see which
     link leads to requests. */
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('[data-cta*="request cv"]') : null;
    if (!a || admin() || !window.goatcounter.count) return;
    window.goatcounter.count({ path: 'cv-request', title: 'Clicked Request my CV', event: true, referrer: source });
  }, true);

  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://gc.zgo.at/count.js';
  s.setAttribute('data-goatcounter', ENDPOINT);
  document.head.appendChild(s);
})();
