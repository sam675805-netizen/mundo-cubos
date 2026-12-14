/* aviso-version.js - 12 dic 2026
   ------------------------------------------------------------------------
   Sam: "Debe notificarme cuando hay actualizaciones" y "la aplicacion debe
   enviar la notificacion", sin depender de que nadie se la mande a mano.

   Que hace, sin tocar el motor ni el lobby:
   1) Compara la version publicada (manifiesto-mundos2.json) con la ultima que
      el jugador ya vio en este dispositivo (localStorage mc_ver_visto).
   2) Si hay una mas nueva, lanza una notificacion REAL del sistema con
      registration.showNotification, con texto util: dice que hay version nueva
      y que cambio (campo "nota" del manifiesto, o los dos ultimos cambios).
   3) El permiso se pide en un momento sensato: cuando el jugador ya esta en el
      lobby y ha tocado algo, nunca al cargar de golpe.
   4) Al tocar la notificacion se abre el juego en el panel de actualizacion
      (?actualizar=1), que ya existe.

   Limite honesto: esto avisa con el juego abierto o cuando el sistema despierta
   al service worker. Con el juego cerrado del todo hace falta que algo envie el
   push (cron), que va aparte.
   ------------------------------------------------------------------------ */
(function () {
  'use strict';
  if (window.__mcAvisoVersion) return;
  window.__mcAvisoVersion = 1;

  var CLAVE = 'mc_ver_visto';
  var TAG = 'mc-version';
  var pedido = false;

  function leido(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function guarda(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  function permiso() {
    try { return Notification && Notification.permission; } catch (e) { return 'denied'; }
  }

  function pidePermiso() {
    if (pedido) return;
    pedido = true;
    try {
      if (!('Notification' in window) || Notification.permission !== 'default') return;
      Notification.requestPermission().catch(function () {});
    } catch (e) {}
  }

  function texto(man) {
    var nota = man && man.nota ? String(man.nota) : '';
    if (nota) return nota.length > 90 ? nota.slice(0, 88) + '...' : nota;
    return 'Toca para abrir el juego y actualizarlo.';
  }

  function avisa(man) {
    if (!('serviceWorker' in navigator)) return;
    navigator.serviceWorker.ready.then(function (reg) {
      if (!reg || !reg.showNotification) return;
      reg.showNotification('Mundo Cubos: hay version nueva (v' + man.ver + ')', {
        body: texto(man),
        tag: TAG,
        renotify: true,
        icon: 'app-cubo-192.svg',
        badge: 'app-cubo-192.svg',
        data: { url: './?actualizar=1&v=' + man.ver }
      }).catch(function () {});
    }).catch(function () {});
  }

  function revisa() {
    var url = 'manifiesto-mundos2.json';
    fetch(url, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (man) {
      if (!man || !man.ver) return;
      var visto = leido(CLAVE);
      if (!visto) { guarda(CLAVE, String(man.ver)); return; }   // primera vez: no molesta
      if (String(visto) === String(man.ver)) return;
      if (permiso() !== 'granted') return;                       // sin permiso no hay nada que mostrar
      avisa(man);
      guarda(CLAVE, String(man.ver));
    }).catch(function () {});
  }

  /* el permiso, cuando el jugador ya esta dentro del lobby y ha tocado algo */
  var tocado = false;
  ['pointerdown', 'touchstart', 'click'].forEach(function (t) {
    document.addEventListener(t, function () {
      if (tocado) return;
      tocado = true;
      setTimeout(pidePermiso, 1200);
    }, { capture: true, passive: true });
  });

  /* revisar al entrar, al volver a la pestana y cada 10 minutos */
  addEventListener('load', function () { setTimeout(revisa, 4000); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) revisa(); });
  setInterval(revisa, 600000);

  window.__mcAvisoVersionEstado = function () {
    return { permiso: permiso(), visto: leido(CLAVE), pedido: pedido };
  };
})();
