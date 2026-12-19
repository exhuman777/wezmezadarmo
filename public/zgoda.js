/*! zgoda.js 1.2 · pasek zgody na cookies + tag Google (Consent Mode v2)
 * Użycie (jeden plik, bez skryptów inline, działa z CSP script-src 'self'):
 *   <script src="/zgoda.js" data-ga="G-XXXXXXX" data-polityka="/polityka-prywatnosci/" async></script>
 * Opcje: data-ga (wiele ID po przecinku, np. G-AAA,AW-123), data-polityka, data-jezyk="pl|en".
 * Ponowne otwarcie: dowolny element z atrybutem data-zgoda-zmien albo window.zgodaCookies().
 * CSP: script-src https://www.googletagmanager.com; connect-src https://*.google-analytics.com
 *      https://*.analytics.google.com https://*.googletagmanager.com; img-src https://*.google-analytics.com https://*.googletagmanager.com
 */
(function () {
  var s = document.currentScript || document.querySelector('script[src*="zgoda.js"]');
  if (!s) return;
  var ids = (s.getAttribute('data-ga') || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean);
  var polityka = s.getAttribute('data-polityka') || '/polityka-prywatnosci/';
  var KLUCZ = 'zgoda-cookies-v1';
  // Język ustalany dopiero przy pokazaniu paska (strony przełączają lang skryptem po załadowaniu).
  // Kolejność: data-jezyk > język przełączony na żywo (zmiana <html lang> po starcie) > ?lang= > <html lang>.
  var jezykNaZywo = null;
  function jezykEn() {
    var j = s.getAttribute('data-jezyk') || jezykNaZywo;
    if (!j) { try { j = new URLSearchParams(location.search).get('lang'); } catch (e) {} }
    return (j || document.documentElement.lang || 'pl').slice(0, 2).toLowerCase() === 'en';
  }
  function teksty(en) {
    return en
      ? { txt: 'I use Google Analytics cookies to count visits and measure ads.', pol: 'Privacy policy', ok: 'Accept', no: 'Reject' }
      : { txt: 'Używam cookies Google Analytics do statystyk odwiedzin i mierzenia reklam.', pol: 'Polityka prywatności', ok: 'Akceptuję', no: 'Odrzucam' };
  }

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  var NIE = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' };
  var TAK = { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted' };
  var zapis = null;
  try { zapis = localStorage.getItem(KLUCZ); } catch (e) {}

  gtag('consent', 'default', Object.assign({ wait_for_update: 500 }, NIE));
  gtag('set', 'ads_data_redaction', true);
  if (zapis === 'tak') gtag('consent', 'update', TAK);

  if (ids.length) {
    var g = document.createElement('script');
    g.async = true;
    g.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ids[0]);
    document.head.appendChild(g);
    gtag('js', new Date());
    ids.forEach(function (id) { gtag('config', id); });
  }

  var pasek = null;
  function zapisz(w) {
    try { localStorage.setItem(KLUCZ, w); } catch (e) {}
    gtag('consent', 'update', w === 'tak' ? TAK : NIE);
    if (pasek) { pasek.remove(); pasek = null; }
  }
  function przycisk(tekst, ciemny, w) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = tekst;
    b.style.cssText = 'flex:1;min-width:0;padding:9px 12px;font-weight:600;font-size:14px;line-height:1.2;font-family:inherit;border-radius:6px;cursor:pointer;border:1px solid #1a1a1a;' +
      (ciemny ? 'background:#1a1a1a;color:#fff;' : 'background:#fff;color:#1a1a1a;');
    b.addEventListener('click', function () { zapisz(w); });
    return b;
  }
  function pokaz() {
    if (pasek || !document.body) return;
    var en = jezykEn(), T = teksty(en);
    pasek = document.createElement('div');
    pasek.setAttribute('role', 'dialog');
    pasek.setAttribute('aria-label', en ? 'Cookies' : 'Zgoda na cookies');
    pasek.style.cssText = 'position:fixed;left:16px;bottom:16px;z-index:2147483000;max-width:340px;width:calc(100% - 32px);box-sizing:border-box;' +
      'background:#fff;color:#1a1a1a;border:1px solid #d6d6d6;border-radius:10px;padding:14px 14px 12px;box-shadow:0 6px 24px rgba(0,0,0,.12);' +
      'font:14px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;';
    var p = document.createElement('p');
    p.style.cssText = 'margin:0 0 10px;';
    p.appendChild(document.createTextNode(T.txt + ' '));
    var a = document.createElement('a');
    a.href = polityka;
    a.textContent = T.pol;
    a.style.cssText = 'color:inherit;text-decoration:underline;';
    p.appendChild(a);
    var rz = document.createElement('div');
    rz.style.cssText = 'display:flex;gap:8px;';
    rz.appendChild(przycisk(T.no, false, 'nie'));
    rz.appendChild(przycisk(T.ok, true, 'tak'));
    pasek.appendChild(p);
    pasek.appendChild(rz);
    document.body.appendChild(pasek);
  }
  window.zgodaCookies = pokaz;
  // Strona przełącza język bez przeładowania (np. wybór z localStorage, przycisk PL/EN): pasek tłumaczy się sam.
  try {
    new MutationObserver(function () {
      jezykNaZywo = document.documentElement.lang || null;
      if (pasek) { pasek.remove(); pasek = null; pokaz(); }
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  } catch (e) {}
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest && e.target.closest('[data-zgoda-zmien]');
    if (t) { e.preventDefault(); pokaz(); }
  });
  if (zapis !== 'tak' && zapis !== 'nie') {
    if (document.readyState === 'complete') setTimeout(pokaz, 0);
    else window.addEventListener('load', function () { setTimeout(pokaz, 0); });
  }
})();
