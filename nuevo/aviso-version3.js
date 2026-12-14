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
   NOVEDADES - 14 dic 2026 (v799)
   Sam: cuando entra una version nueva quiere ver QUE trae, para ir a
   probarlo. No es un permiso para actualizar (la actualizacion es
   automatica): es la lista de lo que acaba de entrar.

   Cambio de fondo (14 dic): ya no hay una lista escrita a mano dentro del
   archivo, que se quedaba vieja. Ahora la lista sale de CAMBIOS.md, que es
   el registro que el publicador mantiene al dia.
   - Junto a la version vista se guarda la fecha del manifiesto de ese dia
     (mc_ver_vista + mc_fecha_vista).
   - Si la version que corre es mas nueva que la vista, se leen las lineas
     de CAMBIOS.md posteriores a esa fecha y se muestran solo dos cosas:
     el archivo y que cambio. Nada de sha256, ni PROBADO, ni quien lo subio.
   - Si nunca se guardo fecha (telefono viejo, o primera vez), se muestran
     los cambios de los ultimos dos dias y el titulo lo dice asi.
   - Si la version que corre es la misma que ya vio, no sale nada.
   - Primera carga (no hay version vista): no sale nada.
   ============================================================ */
(function () {
  'use strict';
  if (window.__mcNovedades) return;
  window.__mcNovedades = 1;

  var CLAVE = 'mc_ver_vista';          /* ultima version que el jugador ya vio */
  var CLAVE_FECHA = 'mc_fecha_vista';  /* fecha del manifiesto de esa version */
  var CLAVE_INST = 'mc_fecha_instalada'; /* {ver, fecha} de lo que corre ahora */
  var DIAS_SIN_FECHA = 2;

  function lee(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function guarda(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function corriendo() { try { return (typeof VER !== 'undefined') ? Number(VER) || 0 : 0; } catch (e) { return 0; } }

  /* ---------- fechas: todo en AAAA-MM-DD, que compara como texto ---------- */
  function soloFecha(t) {
    var m = /(\d{4})-(\d{2})-(\d{2})/.exec(String(t || ''));
    return m ? (m[1] + '-' + m[2] + '-' + m[3]) : '';
  }
  function resta(fecha, dias) {
    var p = /(\d{4})-(\d{2})-(\d{2})/.exec(fecha || '');
    if (!p) return '';
    var d = new Date(Date.UTC(+p[1], +p[2] - 1, +p[3]));
    d.setUTCDate(d.getUTCDate() - dias);
    return d.toISOString().slice(0, 10);
  }
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  function enPalabras(fecha) {
    var p = /(\d{4})-(\d{2})-(\d{2})/.exec(fecha || '');
    if (!p) return fecha;
    return (+p[3]) + ' de ' + MESES[+p[2] - 1];
  }

  /* ---------- CAMBIOS.md: fecha hora | archivo | que cambio | ... ---------- */
  function lineasDeCambios(texto) {
    var out = [];
    String(texto || '').split(/\r?\n/).forEach(function (l) {
      if (l.charAt(0) !== '2') return;                       /* solo renglones de fecha */
      var f = l.split('|');
      if (f.length < 3) return;
      var fecha = soloFecha(f[0]);
      if (!fecha) return;
      var archivo = (f[1] || '').replace(/\s+/g, ' ').trim();
      var que = (f[2] || '').replace(/\s+/g, ' ').trim();
      if (!archivo || !que) return;
      if (que.length > 92) que = que.slice(0, 90).replace(/[ ,;.]+$/,'') + '...';
      out.push({ fecha: fecha, archivo: archivo, que: que });
    });
    return out;
  }

  function arma(todos, desde, incluirElDia) {
    var vistas = {}, lineas = [], extra = 0;
    todos.forEach(function (c) {
      if (incluirElDia ? (c.fecha < desde) : (c.fecha <= desde)) return;
      var texto = c.archivo + '|' + c.que;
      if (vistas[texto]) return;
      vistas[texto] = 1;
      if (lineas.length >= 10) { extra++; return; }
      lineas.push({ archivo: c.archivo, que: c.que });
    });
    if (extra) lineas.push({ archivo: '', que: 'y ' + extra + ' cambio' + (extra === 1 ? '' : 's') + ' mas' });
    return lineas;
  }

  function pinta(ver, lineas, subtitulo) {
    try {
      if (document.getElementById('mcNovedades')) return;
      var capa = document.createElement('div');
      capa.id = 'mcNovedades';
      capa.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#000a;display:flex;align-items:center;justify-content:center;padding:16px;visibility:visible !important;opacity:1 !important';
      var caja = document.createElement('div');
      caja.style.cssText = 'background:linear-gradient(180deg,#16223a,#0a1120);border:3px solid #f5c211;border-radius:10px;' +
        'max-width:min(92vw,460px);max-height:80vh;overflow:auto;padding:14px 16px;color:#dfe7f5;font:700 13px system-ui';
      var h = document.createElement('div');
      h.textContent = 'Novedades de la v' + ver;
      h.style.cssText = 'font:800 16px system-ui;color:#f5c211;margin:0 0 4px';
      caja.appendChild(h);
      if (subtitulo) {
        var sub = document.createElement('div');
        sub.textContent = subtitulo;
        sub.style.cssText = 'font:600 12px system-ui;color:#9fb0cc;margin:0 0 10px';
        caja.appendChild(sub);
      }
      lineas.forEach(function (l) {
        var d = document.createElement('div');
        d.style.cssText = 'margin:0 0 8px;line-height:1.3';
        var a = document.createElement('span');
        a.textContent = '· ' + (l.archivo ? l.archivo + ':' : '');
        a.style.cssText = 'font:800 12px system-ui;color:#fff';
        var q = document.createElement('span');
        q.textContent = (l.archivo ? ' ' : '') + l.que;
        q.style.cssText = 'font:600 12px system-ui;color:#c3cfe2';
        d.appendChild(a); d.appendChild(q);
        caja.appendChild(d);
      });
      var b = document.createElement('button');
      b.textContent = 'Cerrar';
      b.style.cssText = 'margin-top:10px;width:100%;padding:11px;border-radius:8px;border:2px solid #f5c211;' +
        'background:#f5c211;color:#101820;font:800 15px system-ui;touch-action:manipulation';
      b.addEventListener('click', function () { try { capa.parentNode.removeChild(capa); } catch (e) {} });
      caja.appendChild(b);
      capa.appendChild(caja);
      /* dentro del lobby si existe: asi no lo tapa la regla que oculta todo
         lo que no sea #lobby mientras el lobby esta abierto */
      var destino = document.getElementById('lobby') || document.body;
      destino.appendChild(capa);
      window.__mcNovedadesUltima = { ver: ver, subtitulo: subtitulo, lineas: lineas };
    } catch (e) {}
  }

  var intentos = 0;
  function jugando() { try { return !!(window.__w && window.__w.me); } catch (e) { return false; } }

  function arranca() {
    var v = corriendo();
    if (!v) return;
    /* no se tapa el juego: si esta dentro de un mundo, se espera al lobby */
    if (jugando() && intentos < 5) { intentos++; setTimeout(arranca, 60000); return; }
    fetch('manifiesto-mundos2.json?v=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; })
      .then(function (man) {
        var fechaPublicada = soloFecha(man && man.fecha);
        guarda(CLAVE_INST, JSON.stringify({ ver: v, fecha: fechaPublicada }));
        var vista = Number(lee(CLAVE) || 0) || 0;
        if (!vista) { guarda(CLAVE, String(v)); if (fechaPublicada) guarda(CLAVE_FECHA, fechaPublicada); return; }
        if (v <= vista) { if (!lee(CLAVE_FECHA) && fechaPublicada) guarda(CLAVE_FECHA, fechaPublicada); return; }
        var fechaVista = soloFecha(lee(CLAVE_FECHA));
        guarda(CLAVE, String(v));
        if (fechaPublicada) guarda(CLAVE_FECHA, fechaPublicada);
        return fetch('CAMBIOS.md?v=' + Date.now(), { cache: 'no-store' })
          .then(function (r) { return r.ok ? r.text() : ''; })
          .then(function (texto) {
            var todos = lineasDeCambios(texto);
            var desde, subtitulo;
            if (fechaVista) {
              desde = fechaVista;
              subtitulo = 'desde el ' + enPalabras(fechaVista);
            } else {
              /* sin fecha guardada: los ultimos dos dias, y el titulo lo dice */
              var ref = fechaPublicada;
              if (!ref) todos.forEach(function (c) { if (c.fecha > ref) ref = c.fecha; });
              desde = resta(ref, DIAS_SIN_FECHA);
              subtitulo = 'cambios de los últimos dos días';
            }
            var lineas = arma(todos, desde, !fechaVista);
            if (lineas.length) pinta(v, lineas, subtitulo);
          });
      })
      .catch(function () {});
  }

  addEventListener('load', function () { setTimeout(arranca, 1500); });
  window.__mcNovedadesEstado = function () {
    return { corriendo: corriendo(), vista: lee(CLAVE), fechaVista: lee(CLAVE_FECHA), instalada: lee(CLAVE_INST), ultima: window.__mcNovedadesUltima || null };
  };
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
