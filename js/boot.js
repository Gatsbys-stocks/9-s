/* Marca el documento como "con JS" antes de pintar (evita parpadeos). Archivo externo por la CSP. */
document.documentElement.classList.add('js');

/* Introducción del mapache (js/intro.js): sale cada vez que se abre o se recarga la portada, como en el agente de 9’s.
   No sale si se entra por un enlace a una sección (#precios…), al volver atrás con el navegador
   ni en navegadores automatizados (pruebas), salvo con ?intro en la dirección, que sirve para revisarla. */
(function () {
  const forced = /[?&]intro\b/.test(location.search);
  let backForward = false;
  try { const nav = performance.getEntriesByType('navigation')[0]; backForward = !!nav && nav.type === 'back_forward'; } catch (e) { /* sin datos de navegación */ }
  if (forced || (!location.hash && !backForward && !navigator.webdriver)) document.documentElement.classList.add('intro');
})();
