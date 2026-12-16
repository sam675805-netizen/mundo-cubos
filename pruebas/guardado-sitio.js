/* guardado-sitio.js v1 - 11 dic 2026
   ------------------------------------------------------------------------
   Guarda donde estabas, por mundo, y lo devuelve al recargar.

   Hoy el juego guarda el nombre, el mundo, el inventario y el modo, pero NO la
   posicion: al recargar volvias al punto de aparicion. Esto agrega una ranura
   por mundo (la clave lleva el mundo dentro) con posicion, hacia donde miras,
   vida, inventario y vista de camara.

   La vista se guarda por NOMBRE (1RA / 3RA / 2DA), no por numero, para que si
   cambia el orden o el comportamiento de la 2DA la ranura no se rompa.

   No restaura si el sitio no es seguro: dentro de un bloque, sin piso solido
   debajo, o a mas de 3 bloques de altura sobre el piso. Tampoco restaura a un
   jugador muerto: si moriste, se reinicia como siempre.

   No toca el juego: solo lee y escribe la ranura. La posicion se aplica sobre
   me.x/me.y/me.z despues de entrar al mundo, y la camara con setCamView. */
(function () {
  'use strict';
  if (window.__mcSitio) return;
  window.__mcSitio = true;

  var CADA = 2500;
  var NOMBRE = { 0: '1RA', 1: '3RA', 2: '2DA' };
  var INDICE = { '1RA': 0, '3RA': 1, '2DA': 2 };

  function mundo() {
    try {
      if (window.__w && window.__w.WORLD) return window.__w.WORLD;
      var q = new URLSearchParams(location.search).get('w');
      return q || localStorage.getItem('mc_world') || 'principal';
    } catch (e) { return 'principal'; }
  }
  function clave() { return 'mc_sitio_' + mundo(); }
  function canal() {
    try { var q = new URLSearchParams(location.search).get('w'); if (q === 'pueblo2') return '-pueblo2'; } catch (e) {}
    return '';
  }
  function ranuraDe(k) { try { return JSON.parse(localStorage.getItem('mc_sitio_' + k) || 'null'); } catch (e) { return null; } }

  /* 15 dic 2026 - Sam: «en el mundo de kart la pista no puede usar la rejilla
     destructible del mundo principal» y el arranque lo manda la parrilla del
     modulo del kart. Este guardado devolvia la posicion y la camara VIEJAS del
     mundo principal 300 ms despues de entrar, asi que el jugador aparecia
     dentro del terreno (el agujero de la pista) y en primera persona. En los
     mundos de kart no se guarda ni se restaura nada: ni posicion, ni camara, ni
     inventario. Cada mundo de kart se anuncia solo con MUNDOS.kart[mundo], asi
     que los demas mundos siguen exactamente igual. */
  function esMundoKart() {
    try {
      var M = window.MUNDOS;
      if (!M || !M.kart) return false;
      return !!M.kart[mundo()];
    } catch (e) { return false; }
  }

  function solido(x, y, z) {
    try { var b = window.__w.get(x, y, z); return b !== 0 && b !== 10; } catch (e) { return true; }
  }

  function seguro(d) {
    if (!d) return false;
    var x = Math.floor(d.x), z = Math.floor(d.z), y = Math.floor(d.y);
    if (solido(x, y, z) || solido(x, y + 1, z)) return false;
    var suelo = -1;
    for (var k = 1; k <= 6; k++) { if (solido(x, y - k, z)) { suelo = y - k; break; } }
    if (suelo < 0) return false;
    if (y - (suelo + 1) > 3) return false;
    return true;
  }

  /* en el lobby __w.me YA existe, pero son coordenadas de la previsualizacion,
     no de juego (41,5/18/49,5). Si se guardaran, se pisaria la ranura buena con
     basura. Por eso no se guarda en el lobby, y ademas solo se guarda un sitio
     que pasaria el mismo control de seguridad que se usa al restaurar. */
  function enLobby() {
    try { if (document.body.classList.contains('lb-on')) return true; } catch (e) {}
    try { var lb = document.getElementById('lb'); if (lb && getComputedStyle(lb).display !== 'none') return true; } catch (e) {}
    return false;
  }

  function guardar() {
    var w = window.__w, me = w && w.me;
    if (!me || me.dead) return;
    if (enLobby()) return;
    if (esMundoKart()) return;          /* el kart no usa esta ranura */
    var cam = '1RA';
    try { cam = NOMBRE[w.camView] || '1RA'; } catch (e) {}
    var d = {
      v: 1, x: +me.x.toFixed(2), y: +me.y.toFixed(2), z: +me.z.toFixed(2),
      yaw: +(me.yaw || 0).toFixed(3), hp: Math.round(me.hp), cam: cam,
      inv: me.inv || null, mundo: mundo(), canal: canal(), t: Date.now()
    };
    if (!seguro(d)) return;              // sitio raro (dentro de bloque, sin piso, o en el aire): no se guarda
    try { localStorage.setItem(clave(), JSON.stringify(d)); } catch (e) {}
  }

  function restaurar() {
    var w = window.__w, me = w && w.me;
    if (!me || me.dead) return false;
    if (esMundoKart()) return false;    /* la parrilla del kart manda */
    var d = null;
    try { d = JSON.parse(localStorage.getItem(clave()) || 'null'); } catch (e) {}
    if (!d || d.v !== 1 || !seguro(d)) return false;
    me.x = d.x; me.y = d.y; me.z = d.z;
    me.vx = me.vy = me.vz = 0; me.peak = d.y;
    if (typeof d.yaw === 'number') me.yaw = d.yaw;
    if (d.hp > 0) me.hp = Math.min(20, d.hp);
    if (d.inv) me.inv = d.inv;
    var v = INDICE[d.cam];
    try { w.setCamView(v === undefined ? 0 : v); } catch (e) {}
    return true;
  }

  /* la posicion solo se puede aplicar cuando ya hay mundo y ya saliste del lobby */
  var aplicado = false, intentos = 0;
  var esperar = setInterval(function () {
    if (aplicado || ++intentos > 200) { clearInterval(esperar); return; }
    var w = window.__w;
    if (!w || !w.me) return;
    if (enLobby()) return;
    restaurar();
    aplicado = true;
  }, 300);

  setInterval(guardar, CADA);
  addEventListener('pagehide', guardar);
  addEventListener('beforeunload', guardar);
  document.addEventListener('visibilitychange', function () { if (document.hidden) guardar(); });

  /* ---------------------------------------------------------------------
     Reentrada: si hay partida guardada, al cargar la pagina se entra solo al
     mundo guardado en vez de esperar a que el jugador pulse INICIAR. Usa el
     mecanismo que ya existe: sessionStorage mc_auto hace que el juego pulse
     el boton de entrar solo. Solo se intenta UNA vez por pestaña, para no
     entrar en un bucle de recargas si algo falla. */
  (function reentrar() {
    /* OJO: aqui NO va una bandera "una vez por pestaña". La puse y la prueba la
       tumbo: si el jugador recarga dos veces, la segunda ya no entraba sola y
       volvia a caer en el menu. No hay bucle posible porque la unica recarga
       que hace este bloque es para poner el ?w=, y despues de ponerlo la URL
       ya lo trae y el bloque no vuelve a recargar. */
    var wGuardado = null;
    try { wGuardado = localStorage.getItem('mc_world') || null; } catch (e) {}
    var d = wGuardado ? ranuraDe(wGuardado) : null;
    if (!d || d.v !== 1) return;                     // sin partida guardada: menu de siempre
    var q = '';
    try { q = new URLSearchParams(location.search).get('w') || ''; } catch (e) {}
    try { sessionStorage.setItem('mc_auto', '1'); } catch (e) { return; }
    if (!q) {
      try {
        var u = new URL(location.href);
        u.searchParams.set('w', wGuardado);
        u.searchParams.set('v', Date.now());
        /* 605: aqui habia un location.replace, que RECARGA la pagina. Esa recarga
           caia en el primer toque de INICIAR (este bloque corre al inyectarse el
           archivo, y eso pasa con la primera interaccion), mataba el arranque que
           ya iba en marcha y obligaba a tocar dos veces. Con replaceState la URL
           queda igual de bien y no se recarga nada. */
        history.replaceState(null, '', u.toString());
        /* 608: aqui NO se recarga nada. La red de seguridad de 2,5 s recargaba
           la pagina si el motor aun no estaba listo, y esa recarga caia justo
           cuando el jugador tocaba INICIAR (14-19 s de espera y sensacion de
           tener que tocar dos veces). El mc_auto de arriba hace la reentrada
           automatica sin recargar: el motor arranca solo cuando esta listo. */
      } catch (e) {}
    }
  })();

  /* para medir desde fuera sin adivinar */
  window.__mcSitioVer = function () {
    var d = null; try { d = JSON.parse(localStorage.getItem(clave()) || 'null'); } catch (e) {}
    return { mundo: mundo(), clave: clave(), guardado: d, aplicado: aplicado, esKart: esMundoKart() };
  };
})();
