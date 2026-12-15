/*!
 * golpeBots.js - Mundo Cubos
 * Solo lo visual: la barra de vida encima de la cabeza de cada bot jugador,
 * que baja con cada golpe y desaparece cuando el bot cae.
 * No toca la pelea: el juego ya lleva la vida (bot.hp / bot.hpMax) y el bot.caido.
 *
 *   CUBOS_GOLPE.montar(api) -> { empezar(), parar(), estado() }
 *
 * api:
 *   bots()            -> personajes del juego (arreglo bots de __w)
 *   camera()          -> cámara del juego
 *   vidaBot(bot)      -> opcional; si no, se lee bot.hp
 *   hpMaxBot(bot)     -> opcional; si no, se lee bot.hpMax
 *
 * Nada de dinero real, ni cuentas, ni red.
 */
(function () {
  'use strict';

  var ANCHO = 76, ALTO = 10, LEJOS = 30, CAIDA_MS = 2500, ALTO_CABEZA = 2.2;

  // Zonas de la pantalla donde hay controles: las barras de los personajes se ocultan
  // si caen encima, para que no tapen la palanca, el salto, la barra de objetos ni los botones.
  var ZONAS_IDS = ['stick', 'bJump', 'hearts', 'bar', 'hud', 'bPos', 'bTex', 'recBtn', 'ambQ', 'status', 'mm', 'tip',
    'bDron', 'bAcc', 'bVistaSam', 'mcSalir', 'bChat', 'bConstruir', 'bMenu', 'bMenuBib', 'mcArmar', 'cross'];
  var zonasCache = null, zonasHasta = 0;
  // al girar la pantalla o cambiar de tamano las cajas del pad se mueven: la cache se tira
  try { window.addEventListener('resize', function () { zonasCache = null; zonasHasta = 0; }); } catch (e) {}
  function zonas() {
    if (zonasCache && Date.now() < zonasHasta) return zonasCache;
    var out = [], i, e, cs, r;
    for (i = 0; i < ZONAS_IDS.length; i++) {
      e = document.getElementById(ZONAS_IDS[i]);
      if (!e) continue;
      cs = getComputedStyle(e);
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      r = e.getBoundingClientRect();
      if (r.width < 4 || r.height < 4) continue;
      out.push({ x: r.left - 8, y: r.top - 8, x2: r.right + 8, y2: r.bottom + 8 });
    }
    var mcdr = document.querySelectorAll('.mcdr-btn');
    for (i = 0; i < mcdr.length; i++) {
      r = mcdr[i].getBoundingClientRect();
      if (r.width >= 4) out.push({ x: r.left - 8, y: r.top - 8, x2: r.right + 8, y2: r.bottom + 8 });
    }
    /* 11 dic 2026 (Sam): los botones del pad (pad-final.js) no estaban en la
       lista y las placas caian encima de MOVERSE y de la columna derecha. Se
       mide cada boton del pad, uno por uno. OJO: no vale meter '#padF' a
       secas, porque es position:fixed;inset:0 y en vertical va de y=64 a 844:
       esconderia TODAS las placas. */
    var pad = document.querySelectorAll('#padF .pf');
    for (i = 0; i < pad.length; i++) {
      r = pad[i].getBoundingClientRect();
      if (r.width >= 4 && r.height >= 4) out.push({ x: r.left - 8, y: r.top - 8, x2: r.right + 8, y2: r.bottom + 8 });
    }
    // franjas reservadas: columna de botones a la derecha y borde inferior
    out.push({ x: innerWidth - 64, y: 0, x2: innerWidth, y2: innerHeight });
    out.push({ x: 0, y: innerHeight - 52, x2: innerWidth, y2: innerHeight });
    zonasCache = out; zonasHasta = Date.now() + 800;
    return out;
  }
  function enZona(sx, sy) {
    var z = zonas();
    for (var i = 0; i < z.length; i++) if (sx > z[i].x && sx < z[i].x2 && sy > z[i].y && sy < z[i].y2) return true;
    return false;
  }
  /* 11 dic 2026 (Sam): antes solo se probaba el punto central de la placa, asi
     que una placa centrada fuera de la zona seguia tapandola con el resto de
     su caja. Ahora se prueba la caja entera. */
  function enZonaCaja(x1, y1, x2, y2) {
    var z = zonas();
    for (var i = 0; i < z.length; i++) {
      if (x2 > z[i].x && x1 < z[i].x2 && y2 > z[i].y && y1 < z[i].y2) return true;
    }
    return false;
  }

  var CSS = [
    /* 11 dic 2026 (Sam): la caja era de 76 px fijos, asi que un nombre largo
       salia recortado ("INSTINCT UNIVERSE" se leia "INSTINCT...") y si la
       placa caia junto al borde se veia solo un trozo. Ahora la caja mide lo
       que mide el nombre (hasta 86vw) y la barra de vida sigue en 76 px. */
    '.mcg-barra{position:fixed;z-index:8;transform:translate(-50%,-50%);pointer-events:none;display:none;flex-direction:column;align-items:center;width:max-content;max-width:86vw}',
    '.mcg-barra .nombre{font:800 12px system-ui;color:#fff;text-shadow:1px 1px 0 #000,-1px 1px 0 #000;text-align:left;margin-bottom:2px;white-space:nowrap;max-width:86vw;overflow:hidden;text-overflow:ellipsis}',
    '.mcg-barra .fondo{height:' + ALTO + 'px;width:' + (ANCHO - 4) + 'px;box-sizing:content-box;background:#000a;border:2px solid #00000090;border-radius:5px;overflow:hidden}',
    '.mcg-barra .relleno{height:100%;width:100%;background:#3ec73e;transition:width .12s linear}',
    '.mcg-barra.medio .relleno{background:#e8c020}',
    '.mcg-barra.bajo .relleno{background:#d33}',
    '.mcg-ko{position:fixed;z-index:9;transform:translate(-50%,-50%);pointer-events:none;font:900 14px system-ui;color:#fff;background:#c01818;border:2px solid #0009;border-radius:8px;padding:4px 10px;text-shadow:1px 1px 0 #000;white-space:nowrap;display:none}'
  ].join('');

  function inyectar() {
    if (document.getElementById('mcg-css')) return;
    var s = document.createElement('style');
    s.id = 'mcg-css'; s.textContent = CSS; document.head.appendChild(s);
  }
  function el(t, c, x) { var n = document.createElement(t); if (c) n.className = c; if (x != null) n.textContent = x; return n; }

  function montar(api) {
    api = api || {};
    inyectar();
    var tic = null, fichas = [], v = null;

    function vida(b) { return api.vidaBot ? api.vidaBot(b) : b.hp; }
    function tope(b) { var m = api.hpMaxBot ? api.hpMaxBot(b) : b.hpMax; return m || 20; }

    function crear(b, i) {
      var caja = el('div', 'mcg-barra');
      caja.appendChild(el('div', 'nombre', b.name || ('Bot ' + (i + 1))));
      var fondo = el('div', 'fondo');
      var relleno = el('div', 'relleno');
      fondo.appendChild(relleno);
      caja.appendChild(fondo);
      document.body.appendChild(caja);
      var ko = el('div', 'mcg-ko', (b.name || 'Bot') + ' cayó');
      document.body.appendChild(ko);
      // tamano real de la placa (nombre + barra): se mide una vez, oculta
      var ancho = ANCHO, alto = ALTO + 18;
      try {
        caja.style.visibility = 'hidden'; caja.style.display = 'flex';
        ancho = caja.offsetWidth || ANCHO; alto = caja.offsetHeight || (ALTO + 18);
        caja.style.display = 'none'; caja.style.visibility = '';
      } catch (e) {}
      return { bot: b, caja: caja, relleno: relleno, ko: ko, koHasta: 0, caido: false, ancho: ancho, alto: alto,
               rect: null, d2: 0, vis: false, ultimoX: innerWidth / 2, ultimoY: innerHeight / 2 };
    }

    function sincronizar() {
      var lista = (api.bots && api.bots()) || [];
      var igual = lista.length === fichas.length;
      if (igual) for (var i = 0; i < lista.length; i++) if (fichas[i].bot !== lista[i]) igual = false;
      if (igual) return;
      fichas.forEach(function (f) { f.caja.remove(); f.ko.remove(); });
      fichas = lista.map(crear);
    }

    function pintar(f) {
      var b = f.bot;
      var cam = api.camera ? api.camera() : null;
      if (!cam) return;
      var caido = !!b.caido;
      var hp = caido ? 0 : (vida(b) === undefined ? tope(b) : vida(b));
      var max = tope(b) || 20;
      var pct = Math.max(0, Math.min(1, hp / max));

      v = v || new THREE.Vector3();
      v.set(b.x, b.y + ALTO_CABEZA, b.z).project(cam);
      var lejos = v.z > 1;
      var dx = b.x - cam.position.x, dz = b.z - cam.position.z;
      if (lejos || Math.hypot(dx, dz) > LEJOS) {
        f.caja.style.display = 'none';
        if (caido) f.ko.style.display = 'none';
        return;
      }
      var W = innerWidth, H = innerHeight;
      var ancho = f.ancho || ANCHO, alto = f.alto || (ALTO + 18);
      /* 15 dic - con la camara dentro de la cabeza del propio jugador la placa
         se calculaba con valores no finitos y se iba fuera de la pantalla (se
         veia cortada en el borde izquierdo). Se sanean el tamaño y el punto. */
      if (!isFinite(ancho) || ancho <= 0) ancho = ANCHO;
      if (!isFinite(alto) || alto <= 0) alto = ALTO + 18;
      f.vis = false; f.rect = null;
      // si la placa entera no cabe a lo ancho, no se dibuja a medias: se oculta
      if (ancho > W - 8) {
        f.caja.style.display = 'none';
        f.ko.style.display = 'none';
        return;
      }
      var sx = (v.x * 0.5 + 0.5) * W, sy = (-v.y * 0.5 + 0.5) * H;
      if (!isFinite(sx)) sx = W / 2;
      if (!isFinite(sy)) sy = 50 + alto / 2;
      // se queda dentro de la pantalla aunque la cabeza salga del cuadro
      sx = Math.max(ancho / 2 + 4, Math.min(W - ancho / 2 - 4, sx));
      sy = Math.max(50, Math.min(H - alto / 2 - 6, sy));
      f.d2 = dx * dx + dz * dz;
      // si la caja de la placa cae sobre un control, se oculta en vez de encimarse
      if (enZonaCaja(sx - ancho / 2, sy - alto / 2, sx + ancho / 2, sy + alto / 2)) {
        f.caja.style.display = 'none';
        f.ko.style.display = 'none';
        return;
      }

      if (caido) {
        f.caja.style.display = 'none';
        if (f.koHasta > Date.now()) {
          f.ko.style.display = 'block';
          f.ko.style.left = f.ultimoX + 'px'; f.ko.style.top = f.ultimoY + 'px';
        } else f.ko.style.display = 'none';
        return;
      }
      f.ultimoX = sx; f.ultimoY = sy;
      f.ko.style.display = 'none';
      f.relleno.style.width = (pct * 100) + '%';
      f.caja.className = 'mcg-barra' + (pct <= 0.25 ? ' bajo' : (pct <= 0.55 ? ' medio' : ''));
      f.caja.style.display = 'flex';
      f.caja.style.left = sx + 'px';
      f.caja.style.top = sy + 'px';
      f.rect = { x1: sx - ancho / 2, y1: sy - alto / 2, x2: sx + ancho / 2, y2: sy + alto / 2 };
      f.vis = true;
    }

    function latido() {
      sincronizar();
      var ahora = Date.now();
      for (var i = 0; i < fichas.length; i++) {
        var f = fichas[i];
        var caido = !!f.bot.caido;
        if (caido && !f.caido) f.koHasta = ahora + CAIDA_MS;
        f.caido = caido;
        pintar(f);
      }
      /* 11 dic 2026 (Sam): dos placas en el mismo punto se leian encimadas
         ("INSTINCTR2R"). Se queda la del jugador mas cerca de la camara y la
         otra se oculta. */
      var vis = [], i2, j2;
      for (i2 = 0; i2 < fichas.length; i2++) if (fichas[i2].vis && fichas[i2].rect) vis.push(fichas[i2]);
      vis.sort(function (a, b) { return a.d2 - b.d2; });
      var puestas = [];
      for (i2 = 0; i2 < vis.length; i2++) {
        var fv = vis[i2], r = fv.rect, cruza = false;
        for (j2 = 0; j2 < puestas.length; j2++) {
          var q = puestas[j2];
          if (!(r.x2 <= q.x1 || r.x1 >= q.x2 || r.y2 <= q.y1 || r.y1 >= q.y2)) { cruza = true; break; }
        }
        if (cruza) { fv.caja.style.display = 'none'; fv.vis = false; }
        else puestas.push(r);
      }
    }

    function empezar() {
      parar();
      sincronizar();
      tic = setInterval(latido, 60);
      return { ok: true, bots: fichas.length };
    }
    function parar() {
      if (tic) { clearInterval(tic); tic = null; }
      fichas.forEach(function (f) { f.caja.style.display = 'none'; f.ko.style.display = 'none'; });
    }

    return {
      empezar: empezar,
      parar: parar,
      estado: function () {
        return {
          activo: !!tic,
          bots: fichas.map(function (f) {
            var hp = f.bot.caido ? 0 : vida(f.bot), max = tope(f.bot);
            return { nombre: f.bot.name, hp: hp === undefined ? max : hp, max: max, caido: !!f.bot.caido,
                     barra: f.relleno.style.width, visible: f.caja.style.display !== 'none',
                     etiquetaCaida: f.ko.style.display !== 'none' };
          })
        };
      }
    };
  }

  window.CUBOS_GOLPE = { version: 4, montar: montar };
})();

