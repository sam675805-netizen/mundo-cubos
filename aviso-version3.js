/* aviso-version3.js - 12 dic 2026
   ------------------------------------------------------------------------
   Aviso real de version nueva para Mundo Cubos. Sustituye a aviso-version.js.

   Por que se rehizo (causa medida, 12 dic 19:52):
   - aviso-version.js comparaba manifiesto-mundos2.json "ver" contra lo visto.
     Ese campo se quedo en 613 desde las 19:13 y el juego siguio hasta 619:
     nunca hubo diferencia que avisar, por eso Sam no recibio nada en la 616.
   - pedia permiso dentro de un setTimeout, fuera del toque del jugador, y
     Chrome movil solo concede permiso si se pide dentro del gesto.

   Que hace ahora:
   1) Version publicada = la mayor entre el manifiesto (ver) y el VER del
      index.html publicado (por si el publicador olvida subir el manifiesto).
   2) Solo avisa si la publicada es MAS NUEVA que la que esta corriendo esta
      pagina: si ya abriste la ultima, no molesta.
   3) Pide el permiso DENTRO del primer toque, no en un temporizador.
   4) Texto util en espanol: dice que version hay y que cambio (nota del
      manifiesto). Al tocarla abre el juego en el panel de actualizacion.
   5) Deja el estado en window.__mcAvisoVersionEstado() para poder medirlo.
   ------------------------------------------------------------------------ */
(function () {
  'use strict';
  if (window.__mcAvisoVersion3) return;
  window.__mcAvisoVersion3 = 1;

  var CLAVE = 'mc_ver_avisada';
  var TAG = 'mc-version';
  var INTERVALO = 300000; // 5 min
  var ultima = null;

  function lee(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function guarda(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function permiso() { try { return Notification.permission; } catch (e) { return 'denied'; } }
  function puede() { return ('Notification' in window) && ('serviceWorker' in navigator); }

  /* pide permiso dentro del gesto: Chrome movil lo exige asi */
  function pidePermiso() {
    if (!puede() || permiso() !== 'default') return;
    try { Notification.requestPermission(); } catch (e) {}
  }

  function cuerpo(man, ver) {
    var nota = man && man.nota ? String(man.nota).replace(/\s+/g, ' ').trim() : '';
    if (nota) {
      if (nota.length > 100) nota = nota.slice(0, 98) + '...';
      return nota + '. Toca para actualizar.';
    }
    return 'Con los últimos arreglos. Toca para abrir el juego y actualizarte.';
  }

  function muestra(man, ver) {
    if (!('serviceWorker' in navigator)) return Promise.resolve(false);
    return navigator.serviceWorker.ready.then(function (reg) {
      if (!reg || !reg.showNotification) return false;
      return reg.showNotification('Mundo Cubos: llegó la v' + ver, {
        body: cuerpo(man, ver),
        tag: TAG,
        renotify: true,
        icon: 'app-cubo-192.svg',
        badge: 'app-cubo-192.svg',
        data: { tipo: 'version', url: './?actualizar=1&v=' + ver }
      }).then(function () { return true; });
    }).catch(function () { return false; });
  }

  /* VER del index.html publicado: solo se usa si el manifiesto no trae version */
  function verDelIndex() {
    return fetch('index.html?v=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.text(); })
      .then(function (t) { var m = t.match(/const VER\s*=\s*(\d+)\s*;/); return m ? Number(m[1]) : 0; })
      .catch(function () { return 0; });
  }

  /* versión que está corriendo esta pagina: VER es un const global del index,
     no vive en window, se lee con typeof para no romper si no existe */
  function verCorriendo() {
    try { return (typeof VER !== 'undefined') ? Number(VER) || 0 : 0; } catch (e) { return 0; }
  }

  function revisa(motivo) {
    if (!puede()) return Promise.resolve('sin-soporte');
    return fetch('manifiesto-mundos2.json?v=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (man) {
        /* 13 dic - la version ya no se escribe a mano: se lee del VER publicado
           del index.html. Si esa lectura falla, se cae al manifiesto. */
        var lector = (typeof window.__mcVerPublicada === 'function') ? window.__mcVerPublicada() : Promise.resolve(0);
        return Promise.resolve(lector).then(function (v) {
          var ver = Number(v) || Number(man && man.ver) || 0;
          var notaVale = !!(man && man.ver && String(man.ver) === String(ver));
          if (!ver) return 'sin-version';
          ultima = ver;
          var corriendo = verCorriendo();
          var avisada = Number(lee(CLAVE) || 0);
          var estado = { motivo: motivo, publicada: ver, corriendo: corriendo, avisada: avisada, permiso: permiso() };
          if (ver <= corriendo) return 'al-dia';          // esta pagina ya es la ultima
          if (ver <= avisada) return 'ya-avisada';        // no repetir la misma version
          if (permiso() !== 'granted') return 'sin-permiso';
          return muestra(notaVale ? man : null, ver).then(function (ok) {
            if (ok) guarda(CLAVE, String(ver));
            return ok ? 'avisada' : 'fallo-aviso';
          });
        });
      })
      .catch(function (e) { return 'error:' + (e && e.message ? e.message : 'x'); });
  }

  ['pointerdown', 'touchstart', 'click'].forEach(function (t) {
    document.addEventListener(t, pidePermiso, { capture: true, passive: true });
  });

  addEventListener('load', function () { setTimeout(function () { revisa('carga'); }, 3000); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) revisa('vuelta'); });
  setInterval(function () { revisa('latido'); }, INTERVALO);

  window.__mcAvisoVersionEstado = function () {
    return { permiso: permiso(), avisada: lee(CLAVE), publicada: ultima, corriendo: verCorriendo() };
  };
  window.__mcAvisoVersionRevisa = function () { return revisa('manual'); };
})();
