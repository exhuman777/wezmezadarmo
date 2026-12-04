'use strict';
// Styl pro sieci tuKamil (03.12.2026): pasek postępu czytania, przełącznik jasny/ciemny, wjazd treści przy przewijaniu i błyszcząca karta.
// Wzór: tukamil.com/wdrozenie-ai/ (smaczki.js, motyw.js). Wpięcie: <script src="/pro/pro.js" defer></script>, a w <head> bez defer
// <script src="/pro/pro-motyw.js"></script> (ustawia data-theme przed pierwszym malowaniem). Tylko transform, opacity i zmienne CSS,
// bez przesunięć układu; przy prefers-reduced-motion ruszają się tylko pasek postępu i przełącznik.
(() => {
  const html = document.documentElement;
  const ruch = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  html.classList.add('tkp-js');

  // pasek postępu: .tkp-postep > span, scaleX od 0 do 1, jedno przeliczenie na klatkę
  // szerokość przez regułę w konstruowanym arkuszu (adoptedStyleSheets): HTML strony nie zmienia się przy przewijaniu,
  // a CSP ze style-src 'self' (bez 'unsafe-inline', z nonce albo hashem) tego nie blokuje. Bez tej obsługi: atrybut style.
  const pasek = document.querySelector('.tkp-postep span');
  if (pasek) {
    let regula = null;
    try {
      const arkusz = new CSSStyleSheet();
      arkusz.insertRule('.tkp-postep span { transform: scaleX(0); }', 0);
      document.adoptedStyleSheets = [...document.adoptedStyleSheets, arkusz];
      regula = arkusz.cssRules[0];
    } catch (e) { regula = null; }
    const cel = regula ? regula.style : pasek.style;
    let czeka = false;
    const ustaw = () => {
      czeka = false;
      const h = html.scrollHeight - innerHeight;
      cel.transform = `scaleX(${h > 0 ? Math.min(1, Math.max(0, scrollY / h)).toFixed(4) : 0})`;
    };
    const wKolejce = () => { if (!czeka) { czeka = true; requestAnimationFrame(ustaw); } };
    addEventListener('scroll', wKolejce, { passive: true });
    addEventListener('resize', wKolejce, { passive: true });
    // treść dorysowana później (aplikacje jednostronicowe, odświeżanie danych) zmienia wysokość strony
    if ('ResizeObserver' in window) new ResizeObserver(wKolejce).observe(document.body);
    ustaw();
  }

  // przełącznik motywu: .tkp-motyw, wybór w localStorage (klucz z data-tkp-klucz na <html>, domyślnie tkp-motyw)
  const KLUCZ = html.dataset.tkpKlucz || 'tkp-motyw';
  const odswiez = () => {
    const c = html.dataset.theme === 'dark';
    for (const b of document.querySelectorAll('.tkp-motyw')) { b.setAttribute('aria-pressed', String(c)); b.setAttribute('aria-label', c ? 'Tryb jasny' : 'Tryb ciemny'); }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', getComputedStyle(document.querySelector('.tkp') || document.body).backgroundColor);
  };
  for (const b of document.querySelectorAll('.tkp-motyw')) b.addEventListener('click', () => {
    const nowy = html.dataset.theme === 'dark' ? 'light' : 'dark';
    html.dataset.theme = nowy;
    try { localStorage.setItem(KLUCZ, nowy); } catch (e) { /* tryb prywatny: wybór działa do zamknięcia karty */ }
    odswiez();
    document.dispatchEvent(new CustomEvent('motyw', { detail: { ciemny: nowy === 'dark' } }));
  });
  odswiez();

  // wjazd treści: .tkp-wjazd dostaje .tkp-widac, gdy wchodzi na ekran (raz)
  // window.tkpOdswiez() i obserwator drzewa łapią treść dodaną bez przeładowania (Next.js, Astro, odświeżanie danych)
  const io = ruch && 'IntersectionObserver' in window
    ? new IntersectionObserver((w) => { for (const x of w) if (x.isIntersecting) { x.target.classList.add('tkp-widac'); io.unobserve(x.target); } },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.05 })
    : null;
  const wjazd = () => {
    for (const e of document.querySelectorAll('.tkp-wjazd:not(.tkp-widac):not([data-tkp-ob])')) {
      // to, co już widać, pokazuje się od razu (bez mrugnięcia pierwszego ekranu)
      if (!io || e.getBoundingClientRect().top < innerHeight) e.classList.add('tkp-widac');
      else { e.dataset.tkpOb = ''; io.observe(e); }
    }
  };
  window.tkpOdswiez = wjazd;
  wjazd();
  if ('MutationObserver' in window) {
    let czeka = false;
    new MutationObserver(() => { if (!czeka) { czeka = true; requestAnimationFrame(() => { czeka = false; wjazd(); }); } })
      .observe(document.body, { childList: true, subtree: true });
  }

  // błyszcząca karta: połysk za kursorem, na telefonie przelot raz, gdy karta wjeżdża na ekran
  if (!ruch) for (const k of document.querySelectorAll('.tkp-holo')) {
    k.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = k.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      k.style.setProperty('--x', (x * 100).toFixed(1) + '%'); k.style.setProperty('--y', (y * 100).toFixed(1) + '%');
      k.style.setProperty('--rx', ((.5 - y) * 6).toFixed(2) + 'deg'); k.style.setProperty('--ry', ((x - .5) * 8).toFixed(2) + 'deg');
      k.classList.add('tkp-holo-on');
    });
    k.addEventListener('pointerleave', () => { k.classList.remove('tkp-holo-on'); k.style.removeProperty('--rx'); k.style.removeProperty('--ry'); });
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((w) => { if (w[0].isIntersecting) { io.disconnect(); k.classList.add('tkp-holo-przelot'); } }, { threshold: .6 });
      io.observe(k);
    }
  }
})();
