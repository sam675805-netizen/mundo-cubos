/* Mundo Cubos - Adaptador para el THREE recortado del juego (r128).
   El build servido no trae LoaderUtils.resolveURL, asi que cualquier GLB cuyas
   texturas vengan por ruta relativa las pierde sin dar error de carga.
   Firma real: resolveURL(url, base). */
(function () {
  var T = window.THREE;
  if (!T || !T.LoaderUtils) return;
  if (!T.LoaderUtils.resolveURL) {
    T.LoaderUtils.resolveURL = function (url, base) {
      return (typeof url === 'string' && url) ? new URL(url, new URL(base || '.', document.baseURI)).href : '';
    };
  }
})();
