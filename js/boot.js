/* Marca el documento como "con JS" antes de pintar (evita parpadeos). Archivo externo por la CSP. */
document.documentElement.classList.add('js');

/* Introducción del mapache (js/intro.js): una vez por pestaña, al abrir la web por la portada.
   No sale si se entra por un enlace a una sección (#precios…) ni en navegadores automatizados (pruebas),
   salvo con ?intro en la dirección, que sirve para revisarla. */
(function () {
  const forced = /[?&]intro\b/.test(location.search);
  let seen = false;
  try { seen = sessionStorage.getItem('9s-intro') === '1'; sessionStorage.setItem('9s-intro', '1'); } catch (e) { /* sin almacenamiento: se muestra igual */ }
  if (forced || (!seen && !location.hash && !navigator.webdriver)) document.documentElement.classList.add('intro');
})();
