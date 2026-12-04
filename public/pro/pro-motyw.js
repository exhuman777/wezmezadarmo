'use strict';
// Styl pro sieci tuKamil: motyw przed pierwszym malowaniem. Wpięcie w <head> BEZ defer: <script src="/pro/pro-motyw.js"></script>.
// Domyślnie jasny (jak tukamil.com), ciemny po kliknięciu .tkp-motyw; wybór w localStorage (klucz z data-tkp-klucz na <html>).
// Strona, która ma być zawsze ciemna (np. yesno.events), ustawia <html data-theme="dark" data-tkp-staly> i ten skrypt jej nie zmienia.
(() => {
  const html = document.documentElement;
  if (html.hasAttribute('data-tkp-staly')) return;
  let z = null;
  try { z = localStorage.getItem(html.dataset.tkpKlucz || 'tkp-motyw'); } catch (e) { z = null; }
  html.dataset.theme = z === 'dark' ? 'dark' : 'light';
})();
