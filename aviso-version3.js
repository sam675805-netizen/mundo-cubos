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

/* ============================================================
   NOVEDADES - 13 dic 2026
   Sam: cuando entra una version nueva quiere ver QUE trae, para ir a
   probarlo. No es un permiso para actualizar (la actualizacion es
   automatica): es una lista de lo que acaba de entrar.

   - Una entrada por version, renglones cortos.
   - Se compara la version que corre contra la ultima que el jugador ya vio
     (localStorage mc_ver_vista) y se muestran solo las entradas que le faltan.
   - Primera carga (no hay version vista) o sin novedades: no muestra nada.
   - Se cierra y no vuelve a salir hasta la siguiente version.
   ============================================================ */
(function () {
  'use strict';
  if (window.__mcNovedades) return;
  window.__mcNovedades = 1;

  var CLAVE = 'mc_ver_vista';
  var NOVEDADES = {
    697: ['Separación de 80 cm entre jugadores',
          'La vaca suelta cuero al morir',
          'Objeto Cuero y objeto Silla, con su receta'],
    698: ['La mochila muestra todo lo que llevas'],
    699: ['La mochila se repinta sola al abrirla'],
    700: ['La mochila tiene su propio espacio, sin la paleta del motor'],
    701: ['Título Mochila y cantidades sin encimarse'],
    702: ['Aviso de novedades al entrar una versión nueva'],
    704: ['Descarga completa: el juego se guarda entero para jugar sin conexión'],
    705: ['Descarga completa: ya entra también el motor del juego'],
    706: ['Lo que recoges entra en la barra de abajo si hay hueco libre'],
    707: ['La barra ya no muestra objetos que no llevas'],
    708: ['Se descargan todos los mundos, no solo el que estabas jugando'],
    709: ['Los mundos del motor también quedan listos sin conexión'],
    710: ['La mochila vuelve a tener las seis secciones del juego, con la textura real de cada bloque',
          'Sección nueva "Objetos nuevos" para el cuero, la silla, el botiquín, la manzana y los picos'],
    711: ['La barra rápida ya no borra las herramientas: el pico, el hacha y la pala se quedan en su hueco'],
    712: ['Arreglado el error que salía al cerrar la mochila'],
    713: ['La mochila se queda quieta: solo se repinta cuando cambia algo de lo que llevas'],
    714: ['Los avisos de error en pantalla salen en español'],
    715: ['El aviso de error también se ve en el lobby'],
    716: ['El lobby pide el nombre la primera vez y lo guarda'],
    717: ['El campo del nombre ya no tapa el nombre de arriba'],
    718: ['El lobby deja de dar por bueno el nombre "Jugador"'],
    719: ['El lobby vuelve a preguntar el nombre si no hay ninguno guardado'],
    720: ['La inicial del cuadrito y la línea "bienvenido" usan el nombre guardado'],
    721: ['El nombre del lobby ya no se pierde cuando el lobby se redibuja'],
    722: ['Arreglado el error de la variable que faltaba en el lobby'],
    723: ['El objeto que llevas en la mano muestra su textura real'],
    724: ['El juego no trae ningún nombre puesto: sin nombre no se entra al mundo'],
    725: ['El panel de novedades muestra los cambios de las versiones 710 a 724'],
    726: ['La barra de 9 y el inventario de 27, dentro de la ventana de la mochila'],
    727: ['Los 9 huecos de la barra se ven siempre dentro de la mochila'],
    728: ['El objeto de la mano ya no se ve en medio de la pantalla'],
    733: ['Un solo hueco por objeto en la barra: hasta 64, y lo que sobra va a la mochila'],
    734: ['La barra de abajo ya no muestra dos números en el mismo hueco'],
    737: ['Arrastrar como Minecraft: agarras un montón y lo sueltas en otro hueco'],
    740: ['La ventana de la mochila muestra la cantidad de cada hueco, no la suma'],
    747: ['La barra de 9 se ve dentro de la ventana: ahí se mueve todo'],
    753: ['El montón que llevas en la mano dice cuánto sobra al soltarlo'],
    754: ['En la ventana, la barra de 9 va primero y después la rejilla'],
    755: ['El montón desaparece de su casilla mientras lo llevas en la mano'],
    756: ['La página se recarga sola cuando hay una versión más nueva publicada'],
    758: ['Al actualizarse, el juego vuelve a abrir la pestaña con la versión nueva'],
    759: ['La copia guardada se refresca al navegar y salta sola a la versión publicada'],
    760: ['Cuadrícula chica e igual en todas las secciones de la mochila',
          'Cada sección muestra solo sus objetos',
          'La ventana de la mochila ya no tapa la barra de abajo'],
    761: ['Vuelve el panel de novedades: dice la versión que estás viendo y qué trae',
          'El panel ya no tapa la barra de 9 ni los controles']
  };

  function lee() { try { return Number(localStorage.getItem(CLAVE) || 0) || 0; } catch (e) { return 0; } }
  function guarda(v) { try { localStorage.setItem(CLAVE, String(v)); } catch (e) {} }
  function corriendo() { try { return (typeof VER !== 'undefined') ? Number(VER) || 0 : 0; } catch (e) { return 0; } }

  function pinta(ver, lineas) {
    try {
      if (document.getElementById('mcNovedades')) return;
      /* v761 - Sam: el panel no debe tapar la barra de 9 ni los controles.
         Ya no es una capa a pantalla completa con fondo oscuro: es una
         tarjeta arriba en el centro, y su alto se corta justo antes de la
         barra de abajo, asi que la barra se sigue viendo y tocando. */
      var bar = document.getElementById('bar');
      var br = bar ? bar.getBoundingClientRect() : null;
      var tope = (br && br.height > 0) ? br.top : (window.innerHeight - 78);
      var alto = Math.max(120, Math.floor(tope - 12));
      var capa = document.createElement('div');
      capa.id = 'mcNovedades';
      capa.style.cssText = 'position:fixed;left:50%;top:8px;transform:translateX(-50%);z-index:99999;' +
        'width:min(88vw,400px);pointer-events:none;visibility:visible !important;opacity:1 !important';  /* el lobby oculta con !important todo lo que no sea #lobby */
      var caja = document.createElement('div');
      caja.style.cssText = 'pointer-events:auto;background:linear-gradient(180deg,#16223a,#0a1120);border:3px solid #f5c211;border-radius:10px;' +
        'max-height:' + alto + 'px;overflow:auto;padding:10px 12px;color:#dfe7f5;font:700 12px system-ui';
      var h = document.createElement('div');
      h.textContent = 'Novedades de la v' + ver;
      h.style.cssText = 'font:800 14px system-ui;color:#f5c211;margin:0 0 8px';
      caja.appendChild(h);
      lineas.forEach(function (l) {
        var d = document.createElement('div');
        d.textContent = '· ' + l;
        d.style.cssText = 'margin:0 0 5px;line-height:1.25';
        caja.appendChild(d);
      });
      var b = document.createElement('button');
      b.textContent = 'Cerrar';
      b.style.cssText = 'margin-top:8px;width:100%;padding:9px;border-radius:8px;border:2px solid #f5c211;' +
        'background:#f5c211;color:#101820;font:800 14px system-ui;touch-action:manipulation';
      b.addEventListener('click', function () { try { capa.parentNode.removeChild(capa); } catch (e) {} });
      caja.appendChild(b);
      capa.appendChild(caja);
      /* dentro del lobby si existe: asi no lo tapa la regla que oculta todo
         lo que no sea #lobby mientras el lobby esta abierto */
      var destino = document.getElementById('lobby') || document.body;
      destino.appendChild(capa);
      window.__mcNovedadesUltima = { ver: ver, lineas: lineas };
    } catch (e) {}
  }

  function arranca() {
    var v = corriendo();
    if (!v) return;
    var vista = lee();
    if (!vista) { guarda(v); return; }
    if (v <= vista) return;
    var lineas = [];
    Object.keys(NOVEDADES).map(Number).filter(function (k) { return k > vista && k <= v; })
      .sort(function (a, b) { return a - b; })
      .forEach(function (k) { NOVEDADES[k].forEach(function (l) { lineas.push(l); }); });
    guarda(v);
    if (lineas.length) pinta(v, lineas);
  }

  addEventListener('load', function () { setTimeout(arranca, 1500); });
  window.__mcNovedadesEstado = function () { return { corriendo: corriendo(), vista: lee(), ultima: window.__mcNovedadesUltima || null }; };
})();

/* ============================================================
   ACTUALIZACION SOLA - 13 dic 2026 (v756)
   Sam: "nunca se me ve asi a mi". Su telefono estaba mostrando una copia
   guardada de antes y por eso seguia reportando fallos ya arreglados.
   Aqui la pagina mira la version publicada cada vez que se abre y cada vez
   que vuelve a primer plano; si hay una mas nueva, se recarga sola en la
   version nueva. Sin borrar cache, sin reinstalar y sin tocar nada.
   Si el jugador esta dentro de un mundo, no se interrumpe: se hace en
   cuanto salga o vuelva a la app.
   ============================================================ */
(function () {
  'use strict';
  if (window.__mcAutoVersion) return;
  window.__mcAutoVersion = 1;

  function corriendo() {
    var v = window.VERSION_JUEGO || (window.__VER ? ('v' + window.__VER) : '');
    var m = /(\d+)/.exec(String(v));
    return m ? Number(m[1]) : 0;
  }
  function jugando() {
    try { return !!(window.__w && window.__w.me); } catch (e) { return false; }
  }
  function revisa() {
    if (jugando()) return;
    var act = corriendo();
    if (!act) return;
    fetch('index.html?cb=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.text() : ''; })
      .then(function (t) {
        var m = /const VER=(\d+)/.exec(t || '');
        if (!m) return;
        var pub = Number(m[1]);
        if (pub > act) {
          try { sessionStorage.setItem('mc_auto_salto', String(pub)); } catch (e) {}
          location.replace('./?v=' + pub);
        }
      })
      .catch(function () {});
  }
  addEventListener('load', function () { setTimeout(revisa, 1200); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) setTimeout(revisa, 600); });
  setInterval(revisa, 45000);
})();
