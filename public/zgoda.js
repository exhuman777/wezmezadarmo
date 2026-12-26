/*! zgoda.js 1.4.1 · pasek zgody na cookies + tag Google (Consent Mode v2, tryb podstawowy)
 * Użycie (jeden plik, bez skryptów inline, działa z CSP script-src 'self'):
 *   <script src="/zgoda.js" data-ga="G-XXXXXXX" data-polityka="/polityka-prywatnosci/" async></script>
 * Opcje: data-ga (wiele ID po przecinku, np. G-AAA,AW-123), data-polityka, data-jezyk="pl|en".
 * Ponowne otwarcie: dowolny element z atrybutem data-zgoda-zmien albo window.zgodaCookies().
 * Tryb podstawowy (1.4, 20.12.2026): tag Google ładuje się DOPIERO po „Akceptuję”. Przed zgodą i po odmowie
 * zero żądań do Google, zdarzenia gtag('event', …) są odrzucane, a odmowa kasuje cookies _ga*, _gid, _gcl*.
 * Wycofanie zgody na otwartej stronie (1.4.1, 26.12.2026): tag jest już wczytany, więc dostaje „denied” i wyłącznik
 * ga-disable-<ID>; po przejściu na następną stronę nie wczytuje się wcale. Ponowne „Akceptuję” włącza pomiar bez
 * przeładowania i bez drugiego wczytania tagu.
 * Zgoda wygasa po 12 miesiącach (pasek pokazuje się ponownie).
 * CSP, dopisz do dyrektyw, które już są (nie twórz script-src z samym Google, zablokuje skrypty strony):
 *      script-src https://www.googletagmanager.com; connect-src i img-src: https://*.google-analytics.com
 *      https://*.analytics.google.com https://*.googletagmanager.com https://stats.g.doubleclick.net https://*.google.com https://*.google.pl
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
  var zapis = null;
  // Zdarzenia z formularzy i linków idą tylko po zgodzie (bez zgody nic nie trafia nawet do kolejki).
  window.gtag = function () {
    if (arguments[0] === 'event' && zapis !== 'tak') return;
    window.dataLayer.push(arguments);
  };

  var NIE = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied' };
  var TAK = { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted' };
  var ROK = 365 * 24 * 3600 * 1000;
  try {
    zapis = localStorage.getItem(KLUCZ);
    var kiedy = +localStorage.getItem(KLUCZ + '-czas') || 0;
    if (zapis && kiedy && Date.now() - kiedy > ROK) zapis = null;
  } catch (e) {}

  gtag('consent', 'default', NIE);
  gtag('set', 'ads_data_redaction', true);

  // Wyłącznik Google Analytics dla już wczytanego tagu (window['ga-disable-<ID>']).
  function wylaczPomiar(tak) { ids.forEach(function (id) { window['ga-disable-' + id] = tak; }); }
  var zaladowany = false;
  function zaladujTag() {
    if (!ids.length) return;
    wylaczPomiar(false);
    gtag('consent', 'update', TAK);
    if (zaladowany) return; // ponowna zgoda po wycofaniu: tag już jest, wystarczy wyłącznik i update
    zaladowany = true;
    var g = document.createElement('script');
    g.async = true;
    g.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ids[0]);
    document.head.appendChild(g);
    gtag('js', new Date());
    ids.forEach(function (id) { gtag('config', id); });
  }
  function usunCookies() {
    var h = location.hostname.split('.'), domeny = [''];
    for (var i = 0; i < h.length - 1; i++) domeny.push(';domain=.' + h.slice(i).join('.'));
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (/^(_ga|_gid|_gat|_gcl)/.test(n)) domeny.forEach(function (d) {
        document.cookie = n + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/' + d;
      });
    });
  }
  if (zapis === 'tak') zaladujTag();

  var pasek = null;
  function zapisz(w) {
    try { localStorage.setItem(KLUCZ, w); localStorage.setItem(KLUCZ + '-czas', String(Date.now())); } catch (e) {}
    zapis = w;
    if (w === 'tak') zaladujTag();
    else { wylaczPomiar(true); if (zaladowany) gtag('consent', 'update', NIE); usunCookies(); }
    if (pasek) { pasek.remove(); pasek = null; }
  }
  function przycisk(tekst, ciemny, w) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = tekst;
    b.style.cssText = 'flex:1;min-width:0;min-height:44px;padding:9px 12px;font-weight:600;font-size:14px;line-height:1.2;font-family:inherit;border-radius:6px;cursor:pointer;border:1px solid #1a1a1a;' +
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
    a.style.cssText = 'color:inherit;text-decoration:underline;display:inline-block;padding:12px 0;margin:-12px 0;';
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
