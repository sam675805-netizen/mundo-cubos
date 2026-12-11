/*!
 * drones.js - Mundo Cubos
 * Drones de todo tipo en el pueblo: de entrega, de vigilancia, recreativos y
 * tripulados. Cada jugador tiene los suyos, cada uno vuela su ruta y todos se
 * marcan en el mapa (el chico y el grande).
 *
 *   CUBOS_DRONES.montar(api) -> { empezar(), parar(), estado(), llamar(tipo) }
 *   CUBOS_DRONES.estado()    -> que hay volando ahora mismo
 *
 * Se registra solo: no toca index.html ni mundos.js. Si vigilancia.js ya puso
 * sus drones, este modulo los quita para que no haya dos juegos de drones.
 *
 * Reglas de vuelo:
 *  - cada dron vuela a la altura del techo mas alto de su ruta + 2 bloques,
 *    asi nunca cruza una pared ni un techo;
 *  - si el mundo cambia debajo, sube hasta quedar libre;
 *  - si queda dentro de un bloque, se cuenta como choque (estado().choques).
 */
(function () {
  'use strict';

  if (window.CUBOS_DRONES && window.CUBOS_DRONES.cargado) return;

  var VERSION = 4;

  // ------------------------------ ajustes ---------------------------------
  var MAX_DUENOS = 3;          // cuantos jugadores tienen flota completa
  var MAX_DRONES = 14;         // tope duro de drones en el aire
  var ALTO_MIN = 17;           // nunca mas bajo que esto (el suelo del pueblo es 14)
  var ALTO_MAX = 46;   // el cine y la torre llegan alto: la ruta tiene que poder pasar por encima
  var MARGEN_TECHO = 3.4;      // bloques por encima del techo mas alto de la ruta
  var VEL = 0.34;              // vueltas por minuto base

  var TIPOS = {
    entrega:    { n: 'Entrega',    color: 0xd8762f, radio: 6.5, giro: 1.15, led: 0xffa53a, alto: 0 },
    vigilancia: { n: 'Vigilancia', color: 0x2f6bd8, radio: 9.5, giro: 0.80, led: 0x59a8ff, alto: 2 },
    recreativo: { n: 'Recreativo', color: 0xd83a8a, radio: 4.5, giro: 1.70, led: 0xff4bd0, alto: 0 },
    tripulado:  { n: 'Tripulado',  color: 0x2f9e5a, radio: 11.5, giro: 0.55, led: 0x7dff8a, alto: 3 }
  };
  var ORDEN = ['entrega', 'vigilancia', 'recreativo', 'tripulado'];

  var CSS = [
    '.mcdr-btn{position:fixed;width:auto;min-width:56px;height:44px;padding:0 10px;display:flex;align-items:center;justify-content:center;font:800 13px system-ui,sans-serif;line-height:1;letter-spacing:.5px;left:8px;right:auto;top:calc(max(8px,env(safe-area-inset-top)) + 128px);bottom:auto;z-index:7;border:3px solid #373737;border-radius:22px;background:#1f4b8a;color:#fff;box-shadow:0 2px 0 #0006;touch-action:manipulation}',
    '.mcdr-panel.abierto{display:block!important}',
    '.mcdr-panel{position:fixed;left:8px;right:8px;bottom:calc(env(safe-area-inset-bottom) + 84px);z-index:40;background:#14181f;color:#e8eef6;border:3px solid #0008;border-radius:12px;padding:6px 7px;font:600 13px system-ui,sans-serif;display:none;max-height:60vh;overflow:auto}',
    '.mcdr-panel h4{margin:0 0 4px;font:800 14px system-ui,sans-serif;line-height:1.15}',
    '.mcdr-panel .rejilla{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:4px 5px;margin:0 0 4px}',
    '.mcdr-panel .rejilla .fila{margin:0;gap:5px;min-width:0}',
    '.mcdr-panel .rejilla .nom{font-size:10.5px;line-height:1.1;overflow:hidden;min-width:0}',
    '.mcdr-panel .rejilla .nom b{display:block;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.mcdr-panel .rejilla .nom i{display:block;font-style:normal;font-weight:600;font-size:10px;color:#9fb0c4;white-space:nowrap}',
    '.mcdr-panel .rejilla button{padding:5px 4px;font-size:10.5px;border-radius:6px;letter-spacing:0}',
    '.mcdr-panel .rejilla button.ico{width:28px;min-width:28px;padding:4px 0;display:flex;align-items:center;justify-content:center}',
    '.mcdr-panel .rejilla .punto{width:9px;height:9px}',
    '.mcdr-panel .rejilla .viene{font-size:11px}',
    '.mcdr-panel .fila{display:flex;align-items:center;gap:8px;margin:6px 0}',
    '.mcdr-panel .punto{width:12px;height:12px;border-radius:3px;flex:0 0 auto;border:1px solid #0008}',
    '.mcdr-panel .nom{flex:1 1 auto}',
    '.mcdr-panel button{padding:9px 11px;font:800 13px system-ui,sans-serif;border:0;border-radius:8px;background:#2d6bbf;color:#fff;touch-action:manipulation}',
    '.mcdr-panel button.cerrar{background:#3a3f47}',
    '.mcdr-panel button.bajar{background:#b3261e}',
    '.mcdr-panel .acciones button{flex:1 1 0;min-width:0;font-size:12px;padding:9px 4px;white-space:nowrap}',
    '.mcdr-panel .nota{color:#9fb0c4;font:600 11px system-ui,sans-serif;margin-top:8px;line-height:1.35}',
    '.mcdr-volver{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom) + 148px);z-index:42;padding:12px 18px;font:800 14px system-ui,sans-serif;border:0;border-radius:12px;background:#b3261e;color:#fff;box-shadow:0 3px 0 #0007;touch-action:manipulation}',
    '.mcdr-capa{position:fixed;left:0;top:0;right:0;bottom:0;z-index:41;background:transparent;touch-action:manipulation}',
    '.mcdr-capa .pista{position:absolute;left:50%;top:11%;transform:translateX(-50%);max-width:78vw;background:#000c;color:#fff;padding:9px 13px;border-radius:10px;font:800 13px system-ui,sans-serif;text-align:center;line-height:1.35}',
    '.mcdr-soltar{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom) + 202px);z-index:42;padding:12px 18px;font:800 14px system-ui,sans-serif;border:0;border-radius:12px;background:#1f7a3a;color:#fff;box-shadow:0 3px 0 #0007;touch-action:manipulation}',
    '.mcdr-recoger{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom) + 202px);z-index:42;padding:12px 18px;font:800 14px system-ui,sans-serif;border:0;border-radius:12px;background:#b3261e;color:#fff;box-shadow:0 3px 0 #0007;touch-action:manipulation}'
  ].join('');

  // ---------------------------- acceso al juego ----------------------------
  var api = null, W = null, scene = null, raiz = null;
  var drones = [], dueños = [], panel = null, boton = null, montado = false;
  var t0 = 0, choques = 0, marcasPintadas = 0, ultimoError = null, llamados = 0, _panelDesde = 0;
  var ultimoMotivo = '', _intentosEscena = 0, _ivBtn = 0, _sinAvisoVuelta = false;
  var paquetes = [], entregas = 0, recogidos = 0, vista = null, botonVolver = null, gancho = false;
  var capa = null, botonSoltar = null, botonRecoger = null, marca3d = null, destino = null, cerca = null;

  function datos() {
    if (api && api.datos) return api.datos();
    return window.__w || null;
  }
  function juego() { if (!W) W = datos(); return W; }
  function escena() {
    var w = juego();
    if (!w) return null;
    var c = w.camera;
    // la camara nunca es la escena: si todavia no tiene padre, se espera
    if (raiz && raiz !== c && raiz.parent) return raiz;
    try {
      if (c && c.parent) { raiz = c.parent; return raiz; }
      var o = c;
      while (o && o.parent) o = o.parent;
      if (o && o.add && o !== c) { raiz = o; return raiz; }
    } catch (e) { }
    return null;
  }
  function bloque(x, y, z) {
    var w = juego();
    if (!w || !w.get) return 0;
    try { return w.get(x | 0, y | 0, z | 0) || 0; } catch (e) { return 0; }
  }
  function techoEn(x, z) {
    var w = juego();
    if (w && w.roofY) { try { return w.roofY(x | 0, z | 0) || 14; } catch (e) { } }
    for (var y = 44; y >= 0; y--) if (bloque(x, y, z)) return y + 1;
    return 14;
  }
  function yo() {
    var w = juego();
    if (api && api.yo) { try { return api.yo(); } catch (e) { } }
    return w ? w.me : null;
  }
  function color(hex) { return '#' + ('000000' + hex.toString(16)).slice(-6); }
  function caja(w, h, d, col, x, y, z) {
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: col }));
    m.position.set(x || 0, y || 0, z || 0);
    return m;
  }

  // Caja con una cara de cada tono: sin luces, esto es lo que hace que se vea el volumen.
  function cajaCara(w, h, d, cols, x, y, z) {
    var mats = [], i;
    for (i = 0; i < 6; i++) mats.push(new THREE.MeshBasicMaterial({ color: cols[i] || cols[0] }));
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats);
    m.position.set(x || 0, y || 0, z || 0);
    return m;
  }

  // ------------------------------- duenos ---------------------------------
  // Cada jugador con los suyos: yo, los bots y los otros jugadores conectados.
  function duenos() {
    var out = [], w = juego(), me = yo(), i, b;
    try {
      if (me) out.push({ nombre: me.name || 'Tu', obj: me, hue: me.hue == null ? 200 : me.hue, yo: true });
      var bots = (w && w.bots) || [];
      for (i = 0; i < bots.length; i++) {
        b = bots[i];
        if (!b || typeof b.x !== 'number' || b.caido) continue;
        out.push({ nombre: b.name || ('Jugador ' + (i + 1)), obj: b, hue: b.hue == null ? 40 : b.hue, yo: false });
      }
      if (w && w.peers && w.peers.forEach) {
        w.peers.forEach(function (p, id) {
          if (!p || typeof p.x !== 'number') return;
          out.push({ nombre: p.name || 'Jugador', obj: p, hue: p.hue == null ? 160 : p.hue, yo: false });
        });
      }
    } catch (e) { ultimoError = 'duenos: ' + e.message; }
    return out;
  }

  // ------------------------------- modelos --------------------------------
  function modelo(tipo) {
    var cfg = TIPOS[tipo] || TIPOS.recreativo;
    var esc = tipo === 'recreativo' ? 0.66 : (tipo === 'tripulado' ? 1.3 : 1);
    var g = new THREE.Group(), rotores = [], i;
    var oscuro = 0x22252a, claro = 0xdfe6ee;
    var ancho = 1.15 * esc, largo = 1.15 * esc;

    g.add(caja(ancho * 0.62, 0.32 * esc, largo * 0.62, cfg.color, 0, 0, 0));
    g.add(caja(ancho * 0.34, 0.12 * esc, largo * 0.34, oscuro, 0, 0.19 * esc, 0));

    var brazos = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
    for (i = 0; i < 4; i++) {
      var bx = brazos[i][0] * ancho * 0.46, bz = brazos[i][1] * largo * 0.46;
      var brazo = caja(0.1 * esc, 0.08 * esc, ancho * 0.52, oscuro, bx * 0.5, 0, bz * 0.5);
      brazo.rotation.y = Math.atan2(brazos[i][0], brazos[i][1]);
      g.add(brazo);
      g.add(caja(0.16 * esc, 0.12 * esc, 0.16 * esc, claro, bx, 0.02, bz));
      var rotor = caja(0.62 * esc, 0.03, 0.09 * esc, 0x9aa4b0, bx, 0.1 * esc, bz);
      rotor.userData.vel = 0.9 + (i % 3) * 0.12;
      g.add(rotor); rotores.push(rotor);
    }
    g.add(caja(0.1, 0.1, 0.1, cfg.led, 0, -0.2 * esc, 0.3 * esc));

    if (tipo === 'entrega') {
      g.add(caja(0.42 * esc, 0.36 * esc, 0.42 * esc, 0xc98a3a, 0, -0.42 * esc, 0));
      g.add(caja(0.06, 0.24, 0.06, 0x6a6f77, 0.16 * esc, -0.18 * esc, 0.16 * esc));
      g.add(caja(0.06, 0.24, 0.06, 0x6a6f77, -0.16 * esc, -0.18 * esc, -0.16 * esc));
      g.add(caja(0.44 * esc, 0.05, 0.06, 0xe8e8e8, 0, -0.26 * esc, 0.22 * esc));
    } else if (tipo === 'vigilancia') {
      var domo = new THREE.Mesh(new THREE.SphereGeometry(0.26 * esc, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2),
        new THREE.MeshBasicMaterial({ color: 0x1a2430 }));
      domo.rotation.x = Math.PI;
      domo.position.set(0, -0.22 * esc, 0.1);
      g.add(domo);
      g.add(caja(0.1, 0.1, 0.06, 0x8fd8ff, 0, -0.3 * esc, 0.28));
      g.add(caja(0.04, 0.5, 0.04, 0x9aa4b0, 0.3 * esc, 0.42 * esc, -0.2));
      g.add(caja(0.12, 0.12, 0.12, cfg.led, 0.3 * esc, 0.68 * esc, -0.2));
    } else if (tipo === 'tripulado') {
      g.add(caja(0.5 * esc, 0.1 * esc, 0.5 * esc, oscuro, 0, 0.22 * esc, 0));
      g.add(caja(0.34 * esc, 0.34 * esc, 0.3 * esc, 0x3f6fa8, 0, 0.44 * esc, 0));
      g.add(caja(0.28 * esc, 0.26 * esc, 0.26 * esc, 0xd8a878, 0, 0.72 * esc, 0));
      g.add(caja(0.3 * esc, 0.08 * esc, 0.3 * esc, 0x2a3a52, 0, 0.86 * esc, 0));
      g.add(caja(0.08, 0.2 * esc, 0.08, 0x3f6fa8, 0.18 * esc, 0.36 * esc, 0.1));
      g.add(caja(0.08, 0.2 * esc, 0.08, 0x3f6fa8, -0.18 * esc, 0.36 * esc, 0.1));
    } else {
      g.add(caja(0.9 * esc, 0.05, 0.05, cfg.led, 0, 0.18 * esc, 0.3 * esc));
      g.add(caja(0.05, 0.05, 0.9 * esc, cfg.led, 0.3 * esc, 0.18 * esc, 0));
      g.add(caja(0.05, 0.05, 0.9 * esc, cfg.led, -0.3 * esc, 0.18 * esc, 0));
    }
    g.userData.rotores = rotores;
    return g;
  }

  // ------------------------- altura libre de la ruta ----------------------
  // Se mira el techo mas alto de toda la vuelta y se vuela por encima: asi el
  // dron no atraviesa ninguna pared ni techo en ningun punto del recorrido.
  function alturaDeRuta(cx, cz, radio) {
    var alto = 0, i, a, x, z, t;
    for (i = 0; i < 48; i++) {
      a = i / 48 * Math.PI * 2;
      for (t = 0.4; t <= 1.001; t += 0.3) {
        x = Math.floor(cx + Math.cos(a) * radio * t);
        z = Math.floor(cz + Math.sin(a) * radio * t);
        var y = techoEn(x, z);
        if (y > alto) alto = y;
      }
    }
    return Math.min(ALTO_MAX, Math.max(ALTO_MIN, alto + MARGEN_TECHO));
  }

  // sube la ruta hasta que quede libre de verdad (replanificar, no solo esquivar)
  function replanificar(d) {
    var alto = alturaDeRuta(d.centro[0], d.centro[1], d.radio);
    d.alto = Math.min(ALTO_MAX, Math.max(d.alto, alto + 2.2, d.y + 2.2));
  }

  // ------------------------------- flota ----------------------------------
  function crear() {
    var sc = escena();
    if (!sc) return false;
    var ds = duenos(), i, k, tipo, d, g, cfg;
    if (!ds.length) return false;
    dueños = ds;
    for (i = 0; i < ds.length && drones.length < MAX_DRONES; i++) {
      var o = ds[i], cuantos = i < MAX_DUENOS ? ORDEN.length : 1;
      for (k = 0; k < cuantos && drones.length < MAX_DRONES; k++) {
        tipo = i < MAX_DUENOS ? ORDEN[k] : 'recreativo';
        cfg = TIPOS[tipo];
        try {
          g = modelo(tipo);
          sc.add(g);
          var radio = cfg.radio * (0.9 + 0.2 * ((i + k) % 3) / 2);
          drones.push({
            id: 'DRN-' + (drones.length + 1), tipo: tipo, cfg: cfg, dueno: o, g: g,
            fase: (drones.length * 1.7) % 6.283, radio: radio,
            alto: alturaDeRuta(o.obj.x, o.obj.z, radio) + cfg.alto,
            centro: [o.obj.x, o.obj.z], x: o.obj.x,
            y: alturaDeRuta(o.obj.x, o.obj.z, radio) + cfg.alto, z: o.obj.z,
            choques: 0, vueltas: 0, llamado: 0
          });
        } catch (e) { ultimoError = 'dron ' + tipo + ': ' + e.message; }
      }
    }
    return drones.length > 0;
  }

  // ------------------------------- vuelo ----------------------------------
  function mover(dt, t) {
    var i, d, ang, vaiven, x, z, y, celda;
    // si el mundo se recargo, los grupos vuelven a la escena buena
    var sc = escena();
    if (sc) for (i = 0; i < drones.length; i++) if (drones[i].g.parent !== sc) sc.add(drones[i].g);
    for (i = 0; i < drones.length; i++) {
      d = drones[i];
      var o = d.dueno.obj;
      if (o && typeof o.x === 'number') { d.centro[0] = o.x; d.centro[1] = o.z; }

      if (d.destino) {
        var tg = d.destino, dx = tg.x - d.x, dz = tg.z - d.z, dd = Math.sqrt(dx * dx + dz * dz);
        if (dd > 1.2) {
          var av = Math.min(dd, dt * 9);
          d.x += dx / dd * av; d.z += dz / dd * av;
          var despeje = techoEn(Math.floor(d.x), Math.floor(d.z)) + 3;
          if (d.y < despeje) d.y = Math.min(despeje, d.y + dt * 9);
        } else if (d.y > tg.alto + 0.8) {
          d.y -= Math.min(d.y - (tg.alto + 0.8), dt * 6);
        } else {
          soltarPaquete(d);
          d.destino = null;
          d.alto = Math.max(d.alto, alturaDeRuta(d.centro[0], d.centro[1], d.radio));
        }
      } else if (d.llamado > 0) {
        // el dron viene a quedarse al lado del jugador; aparece delante de la camara
        d.llamado -= dt;
        if (d.spawn) {
          d.spawn = false;
          try {
            var cam2 = juego().camera;
            if (cam2 && cam2.isCamera) {
              var dir = new THREE.Vector3(0, -0.12, 0.5).unproject(cam2).sub(cam2.position).normalize();
              var sx = cam2.position.x + dir.x * 3, sy = cam2.position.y + dir.y * 3, sz = cam2.position.z + dir.z * 3, g2 = 0;
              while (bloque(Math.floor(sx), Math.floor(sy), Math.floor(sz)) && g2 < 14) { sy += 0.6; g2++; }
              d.x = sx; d.y = sy; d.z = sz;
            }
          } catch (e5) { }
        }
        // el punto de reposo se calcula desde la CAMARA: siempre cae dentro del encuadre
        var cam3 = juego().camera, tx = null, ty = null, tz = null;
        if (cam3 && cam3.isCamera) {
          // punto fijo EN PANTALLA, a 3,6 m: asi nunca cae fuera de cuadro ni debajo del pad
          var an3 = window.innerWidth || 390, al3 = window.innerHeight || 844, vert = al3 > an3;
          var nx = vert ? -0.35 : 0.12, ny = vert ? -0.25 : -0.18;
          var dir3 = new THREE.Vector3(nx, ny, 0.5).unproject(cam3).sub(cam3.position).normalize();
          var dist3 = vert ? 3.0 : 2.6;   // cerca: casi nada puede quedar en medio
          tx = cam3.position.x + dir3.x * dist3;
          ty = cam3.position.y + dir3.y * dist3;
          tz = cam3.position.z + dir3.z * dist3;
          var g3 = 0;
          while (bloque(Math.floor(tx), Math.floor(ty), Math.floor(tz)) && g3 < 14) { ty += 0.6; g3++; }
        }
        if (tx === null) { var me = yo(); if (me) { tx = me.x; ty = (me.y || 14) + 2; tz = me.z; } }
        if (tx !== null) {
          var kk = Math.min(1, dt * 3.2);        // viene volando, no se teletransporta
          d.x += (tx - d.x) * kk;
          d.z += (tz - d.z) * kk;
          d.y += (ty - d.y) * kk;
        }
      } else {
        ang = d.fase + t * d.cfg.giro * VEL;
        vaiven = d.tipo === 'recreativo' ? 1.6 : 0.7;
        x = d.centro[0] + Math.cos(ang) * d.radio;
        z = d.centro[1] + Math.sin(ang) * d.radio;
        y = d.alto + Math.sin(t * 1.6 + d.fase) * vaiven * 0.5;
        d.x = x; d.z = z; d.y = y;
      }

      // nada de atravesar paredes: si la celda esta ocupada, sube
      celda = bloque(Math.floor(d.x), Math.floor(d.y), Math.floor(d.z));
      var arriba = bloque(Math.floor(d.x), Math.floor(d.y) + 1, Math.floor(d.z));
      if (celda || arriba) {
        d.choques++; choques++;
        var libre = Math.floor(d.y) + 1, guardia = 0;
        while ((bloque(Math.floor(d.x), libre, Math.floor(d.z)) || bloque(Math.floor(d.x), libre + 1, Math.floor(d.z))) && guardia < 24) { libre++; guardia++; }
        d.y = libre + 0.6;
        replanificar(d);
      }

      d.g.position.set(d.x, d.y, d.z);
      var giro = Math.atan2(d.x - d.centro[0], d.z - d.centro[1]);
      d.g.rotation.y = giro + Math.PI;
      d.g.rotation.z = Math.sin(t * 1.1 + d.fase) * 0.06;
      var rots = d.g.userData.rotores || [], k;
      for (k = 0; k < rots.length; k++) rots[k].rotation.y += rots[k].userData.vel * dt * 30;
    }
    moverPaquetes(dt);
  }

  // ------------------------------ paquetes --------------------------------
  function soltarPaquete(d) {
    var sc = escena(); if (!sc) return;
    var m = cajaCara(1.3, 1.0, 1.3, [0xd9822b, 0xc4761f, 0xe09a4a, 0x8f5210, 0xdd8a34, 0xc97a22], 0, 0, 0);
    m.add(cajaCara(1.44, 0.14, 1.44, [0xc9781f, 0xbb6f1a, 0xf3d9a8, 0x9a5510, 0xd18a2e, 0xbb6f1a], 0, 0.57, 0));
    m.add(caja(0.3, 0.08, 1.46, 0xf7e7bd, 0, 0.66, 0));
    m.add(caja(1.46, 0.08, 0.3, 0xf7e7bd, 0, 0.66, 0));
    m.add(caja(0.56, 0.4, 0.03, 0xfffaf0, 0, 0.05, 0.66));
    m.position.set(d.x, d.y - 0.9, d.z);
    sc.add(m);
    paquetes.push({ m: m, x: d.x, y: d.y - 0.9, z: d.z, vy: 0, quieto: false, dron: d.id });
    entregas++;
    aviso('Paquete soltado');
  }

  function moverPaquetes(dt) {
    var me = yo(), i, p, suelo;
    for (i = 0; i < paquetes.length; i++) {
      p = paquetes[i];
      if (!p.quieto) {
        p.vy -= 18 * dt;
        p.y += p.vy * dt;
        suelo = techoEn(Math.floor(p.x), Math.floor(p.z)) + 0.52;
        if (p.y <= suelo) { p.y = suelo; p.vy = 0; p.quieto = true; p.m.rotation.y = 0.4; }
        p.m.position.set(p.x, p.y, p.z);
      }
      // ya no se recoge solo al pasar: se recoge con el boton "Recoger paquete"
      if (me && p.quieto) {
        var d2 = Math.sqrt(Math.pow(me.x - p.x, 2) + Math.pow(me.z - p.z, 2));
        if (d2 < 6 && (!cerca || d2 < cerca.d)) cerca = { i: i, d: d2 };
      }
    }
  }

  function aviso(txt) {
    try {
      var viejos = document.querySelectorAll('.mcdr-aviso'), v;
      for (v = 0; v < viejos.length; v++) if (viejos[v].parentNode) viejos[v].parentNode.removeChild(viejos[v]);
      // si la capa de destino esta puesta, el aviso va debajo de su pista para no encimarse
      var top = 96, pista = document.querySelector('.mcdr-capa .pista');
      if (pista) { try { top = Math.round(pista.getBoundingClientRect().bottom) + 10; } catch (e3) { } }
      var d = document.createElement('div');
      d.textContent = txt;
      d.className = 'mcdr-aviso';
      d.style.cssText = 'position:fixed;left:50%;top:' + top + 'px;transform:translateX(-50%);z-index:45;background:#000b;color:#fff;padding:8px 12px;border-radius:10px;font:800 13px system-ui,sans-serif;max-width:82vw;text-align:center;box-sizing:border-box;pointer-events:none';
      document.body.appendChild(d);
      setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 1800);
    } catch (e) { }
  }

  // -------------------------------- mapa ----------------------------------
  function simbolo(c, X, Y, col, tipo, grande) {
    var r = grande ? 4.2 : 2.4;
    c.fillStyle = col; c.strokeStyle = '#000'; c.lineWidth = 1;
    c.beginPath();
    if (tipo === 'entrega') c.rect(X - r, Y - r, r * 2, r * 2);
    else if (tipo === 'vigilancia') { c.arc(X, Y, r, 0, 6.3); }
    else if (tipo === 'recreativo') { c.moveTo(X, Y - r); c.lineTo(X + r, Y + r); c.lineTo(X - r, Y + r); c.closePath(); }
    else { c.moveTo(X, Y - r); c.lineTo(X + r, Y); c.lineTo(X, Y + r); c.lineTo(X - r, Y); c.closePath(); }
    c.fill(); c.stroke();
  }

  function pintarMapa() {
    try {
      var w = juego(), me = yo();
      if (!w || !me || !drones.length) return;
      var i, X, Y, d, n = 0;
      var mm = document.getElementById('mm');
      if (mm) {
        var c = mm.getContext('2d'), k = 100 / 64;
        var sx = Math.max(0, Math.min(320 - 64, me.x - 32)), sz = Math.max(0, Math.min(320 - 64, me.z - 32));
        for (i = 0; i < drones.length; i++) {
          d = drones[i];
          X = d.x * k - sx * k; Y = d.z * k - sz * k;
          if (X < -8 || Y < -8 || X > 108 || Y > 108) continue;
          simbolo(c, X, Y, color(d.cfg.color), d.tipo, false); n++;
        }
      }
      var big = document.getElementById('mapBig');
      if (big && big.getBoundingClientRect().width > 0) {
        var c2 = big.getContext('2d');
        for (i = 0; i < drones.length; i++) {
          d = drones[i];
          simbolo(c2, d.x, d.z, color(d.cfg.color), d.tipo, true); n++;
        }
        // leyenda: franja arriba, un simbolo por tipo presente
        var cuentas = {}, j;
        for (j = 0; j < drones.length; j++) cuentas[drones[j].tipo] = (cuentas[drones[j].tipo] || 0) + 1;
        c2.fillStyle = 'rgba(0,0,0,0.66)'; c2.fillRect(4, 4, 312, 22);
        c2.font = 'bold 9px system-ui,sans-serif'; c2.textAlign = 'left';
        var px = 14;
        for (j = 0; j < ORDEN.length; j++) {
          var tp = ORDEN[j], cu = cuentas[tp] || 0;
          if (!cu) continue;
          simbolo(c2, px, 15, color(TIPOS[tp].color), tp, false);
          var lab = TIPOS[tp].n + ' ' + cu;
          c2.fillStyle = '#fff'; c2.fillText(lab, px + 7, 18);
          px += 7 + c2.measureText(lab).width + 11;
        }
      }
      marcasPintadas = n;
    } catch (e) { ultimoError = 'mapa: ' + e.message; }
  }

  // ------------------------------- panel ----------------------------------
  // Boton "Bajar drones" del panel: se lleva los drones y deja el boton DRON para volver a subirlos.
  function bajarDesdePanel() {
    var habia = drones.length;
    _sinAvisoVuelta = true;
    parar();
    _sinAvisoVuelta = false;
    montarPanel();
    aviso(habia ? 'Drones bajados. Toca DRON para volver a subirlos' : 'No habia drones volando');
  }

  // Donde cabe el boton sin quedar debajo de otro HUD (el de EMOTES estaba justo encima).
  function _tapado(b) {
    try {
      var r = b.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) return true;
      var area = innerWidth * innerHeight;
      // 1) cajas visibles que se pintan encima aunque no reciban toques (el chat, el HUD)
      var br = r, hijos = document.body.children, j;
      for (j = 0; j < hijos.length; j++) {
        var h = hijos[j];
        if (h === b || h === panel || h === capa || h === botonVolver || h === botonSoltar || h === botonRecoger) continue;
        var hc; try { hc = getComputedStyle(h); } catch (e2) { continue; }
        if (hc.display === 'none' || hc.visibility === 'hidden') continue;
        var hr = h.getBoundingClientRect();
        if (hr.width < 8 || hr.height < 8) continue;
        if (hr.width * hr.height > area * 0.5) continue;
        if (hr.left < br.right && hr.right > br.left && hr.top < br.bottom && hr.bottom > br.top) return true;
      }
      // 2) lo que de verdad recibe el toque en ese punto
      var pts = [[r.left + 4, r.top + 4], [r.right - 4, r.top + 4], [r.left + 4, r.bottom - 4], [r.right - 4, r.bottom - 4], [r.left + r.width / 2, r.top + r.height / 2]], i;
      for (i = 0; i < pts.length; i++) {
        var x = pts[i][0], y = pts[i][1];
        if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return true;
        var pila = document.elementsFromPoint(x, y) || [], k;
        for (k = 0; k < pila.length; k++) {
          var el = pila[k];
          if (!el || el === b || b.contains(el)) continue;
          if (el === document.body || el === document.documentElement) continue;
          if (el.tagName === 'CANVAS') continue;
          if (panel && (el === panel || panel.contains(el))) continue;
          if (capa && (el === capa || capa.contains(el))) continue;
          var er = el.getBoundingClientRect();
          if (er.width * er.height > area * 0.5) continue;   // capa tactil a pantalla completa: no es un boton
          return true;
        }
      }
      return false;
    } catch (e) { return false; }
  }
  function _colBtn() {
    if (!boton || !boton.parentNode) return;
    if (document.body.classList.contains('lb-on')) return;   // con el lobby abierto todo el HUD esta oculto
    try {
      var z = document.getElementById('hudZone'), r = z ? z.getBoundingClientRect() : null;
      var t0y = (r && r.height > 0 ? Math.round(r.bottom) : 128) + 8; if (t0y < 60) t0y = 60;
      var alto = Math.max(44, Math.round(boton.getBoundingClientRect().height) || 44);
      var i, t, puesto = false;
      boton.style.left = '8px'; boton.style.right = 'auto'; boton.style.bottom = 'auto';
      for (i = 0; i < 14; i++) {
        t = t0y + i * (alto + 8);
        if (t + alto > innerHeight - 8) break;
        boton.style.top = t + 'px';
        if (!_tapado(boton)) { puesto = true; break; }
      }
      if (!puesto) {
        var alturas = [0.30, 0.42, 0.54, 0.66];
        boton.style.left = 'auto'; boton.style.right = '8px';
        for (i = 0; i < alturas.length; i++) {
          boton.style.top = Math.round(innerHeight * alturas[i]) + 'px';
          if (!_tapado(boton)) { puesto = true; break; }
        }
        if (!puesto) boton.style.top = Math.round(innerHeight * 0.42) + 'px';
      }
    } catch (e) { }
  }

  function montarPanel() {
    if (panel) return;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

    boton = document.createElement('button');
    boton.className = 'mcdr-btn';
    boton.textContent = 'DRON';
    boton.setAttribute('aria-label','Drones: abrir panel');
    boton.title = 'Drones';
    boton.addEventListener('click', function () {
      window.__mcdrBtnClicks = (window.__mcdrBtnClicks || 0) + 1;
      if (!montado || !drones.length) { montarPublico(null); return; }
      if (panelAbierto()) { cerrarPanel('boton DRON'); }
      else { panel.style.display = 'block'; pintarPanel(); abrirPanel(); }
    });
    boton.__padOculto = 1;
    document.body.appendChild(boton);
    _colBtn(); addEventListener('resize', _colBtn); if (!_ivBtn) _ivBtn = setInterval(_colBtn, 1500);

    panel = document.createElement('div');
    panel.className = 'mcdr-panel';
    document.body.appendChild(panel);

    // tocar fuera del panel lo cierra, sin comerse el toque: se escucha en captura y no
    // se llama a preventDefault, asi el pad recibe el mismo toque que cierra el panel
    document.addEventListener('pointerdown', function (ev) {
      if (!panelAbierto()) return;
      if (!ev.isTrusted) return;                              // el juego dispara toques sinteticos: no cuentan
      var t = ev.target;
      if (panel.contains(t) || (boton && (t === boton || boton.contains(t)))) return;
      // los botones del pad no cierran el panel: se puede caminar y picar con el panel abierto
      try {
        if (t.closest && (t.closest('.pf') || t.closest('[id^="pad"]') || t.closest('#padCarro'))) return;
      } catch (e2) { }
      if (performance.now() - _panelDesde < 400) return;   // no cerrarlo con el mismo toque que lo abrio
      window.__mcdrCierre = { t: Math.round(performance.now()), quien: (t && (t.className || t.tagName)) || '?' };
      cerrarPanel('toque fuera');
    }, true);
    addEventListener('resize', function () { if (panelAbierto()) colocarPanel(); });
  }

  // geometria, no capas: el panel se pone donde no hay ningun boton del pad
  function rectsPad() {
    var out = [], i, r, e, cs;
    var ps = document.querySelectorAll('.pf, .pill, #padCarro button');
    for (i = 0; i < ps.length; i++) {
      e = ps[i];
      if (panel && (e === panel || panel.contains(e))) continue;
      try { cs = getComputedStyle(e); } catch (x) { continue; }
      if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) continue;
      r = e.getBoundingClientRect();
      if (r.width < 10 || r.height < 10) continue;
      out.push({ x: r.x, y: r.y, w: r.width, h: r.height, pil: /(^|\s)pill(\s|$)/.test(e.className || '') });
    }
    return out;
  }

  // borde inferior libre de una columna vertical, sin tocar botones del pad
  function libreHasta(pads, x0, x1, y0, al) {
    var lim = al - 8, i, r;
    for (i = 0; i < pads.length; i++) {
      r = pads[i];
      if (r.x + r.w < x0 || r.x > x1) continue;
      if (r.y + r.h < y0) continue;
      if (r.y < lim) lim = r.y - 16;
    }
    return lim;
  }

  function colocarPanel() {
    if (!panel) return;
    panel.style.display = 'block';          // colocar tambien abre: nunca queda colocado y oculto
    var an = innerWidth || 390, al = innerHeight || 844;
    var todos = rectsPad();
    var ancho = Math.min(330, Math.round(an * 0.62));
    var y0 = Math.max(48, Math.round(al * 0.04));
    // la franja donde el pad pone sus pildoras ("Subir al kart", "Bajarte", "Manejar"):
    // se reserva desde el principio, para que el panel no tenga que saltar cuando aparece
    var pils = [], pads = [], i0;
    for (i0 = 0; i0 < todos.length; i0++) (todos[i0].pil ? pils : pads).push(todos[i0]);
    var p0 = Math.round(al * 0.20), p1 = Math.round(al * 0.30);
    for (i0 = 0; i0 < pils.length; i0++) if (pils[i0].y + pils[i0].h > p1) p1 = Math.round(pils[i0].y + pils[i0].h);
    var lim = libreHasta(pads, 8, 8 + ancho, y0, al);
    var hAbajo = lim - (p1 + 8);
    var hArriba = p0 - 16 - y0;
    var top, alto;
    if (hArriba >= 96) { top = y0; alto = Math.min(hArriba, Math.round(al * 0.55)); }
    else if (hAbajo >= 96) { top = p1 + 8; alto = Math.min(hAbajo, Math.round(al * 0.55)); }
    else { top = y0; alto = Math.max(120, Math.min(lim - y0, Math.round(al * 0.55))); }
    panel.style.left = '8px';
    panel.style.right = 'auto';
    panel.style.top = top + 'px';
    panel.style.bottom = 'auto';
    panel.style.width = ancho + 'px';
    panel.style.maxHeight = Math.round(alto) + 'px';
    panel.setAttribute('data-lado', 'izq');
    panel.setAttribute('data-zona', 'p0=' + p0 + ' p1=' + p1 + ' lim=' + Math.round(lim));
  }

  function panelRect() {
    try { return panel ? panel.getBoundingClientRect() : null; } catch (e) { return null; }
  }

  // el mismo panel sirve en todos los mundos: el titulo dice en cual estas
  var _ivPanel = 0;
  function reafirmarPanel() {
    if (!panelAbierto()) { if (_ivPanel) { clearInterval(_ivPanel); _ivPanel = 0; } return; }
    // algo en la pagina escribe display:none !important sobre elementos fijos; el panel
    // se reafirma mientras esta abierto para que no desaparezca sin que nadie lo cierre
    try {
      panel.style.setProperty('display', 'block', 'important');
      panel.style.visibility = 'visible';
      panel.style.pointerEvents = 'auto';
    } catch (e) { }
  }
  function abrirPanel() {
    if (!panel) return;
    panel.classList.add('abierto');
    panel.__padOculto = 1;
    _panelDesde = performance.now();
    colocarPanel();
    reafirmarPanel();
    if (!_ivPanel) _ivPanel = setInterval(function () { reafirmarPanel(); colocarPanel(); }, 300);
  }
  function cerrarPanel(motivo) {
    if (!panel) return;
    window.__mcdrOculto = motivo || 'cerrar';
    panel.classList.remove('abierto');
    if (_ivPanel) { clearInterval(_ivPanel); _ivPanel = 0; }
    panel.style.setProperty('display', 'none', 'important');
  }
  function panelAbierto() { return !!(panel && panel.classList.contains('abierto')); }

  function tituloPanel() {
    try {
      var WK = new URLSearchParams(location.search).get('w') || 'principal';
      if (WK === 'principal') return 'Drones del pueblo';
      var M = window.MUNDOS;
      if (M && M.nombres && M.nombres[WK]) return 'Drones · ' + M.nombres[WK];
      return 'Drones';
    } catch (e) { return 'Drones'; }
  }

  function pintarPanel() {
    if (!panel) return;
    var yo2 = yo(), html = '<h4>' + tituloPanel() + '</h4>', i, d, rejilla = '';
    for (i = 0; i < ORDEN.length; i++) {
      var tipo = ORDEN[i], mios = drones.filter(function (x) { return x.tipo === tipo && x.dueno.yo; })[0];
      rejilla += '<div class="fila" style="border-left:4px solid ' + color(TIPOS[tipo].color) + ';padding-left:5px">'
        + '<span class="nom"><b>' + TIPOS[tipo].n + '</b><i>' + (mios ? ('alto ' + mios.y.toFixed(0)) : 'sin dron') + '</i></span>'
        + (mios ? (mios.llamado > 0
          ? '<span class="viene">viene · ' + Math.ceil(mios.llamado) + ' s</span>'
          : '<button data-llamar="' + tipo + '" class="ico" aria-label="Llamar dron ' + tipo + '" title="Llamar">'
            + '<svg viewBox="0 0 24 24" aria-hidden="true" style="width:15px;height:15px;display:block;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round">'
            + '<path d="M4 8h4M16 8h4M4 16h4M16 16h4"/><rect x="8" y="8" width="8" height="8" rx="1.6"/>'
            + '<circle cx="3" cy="8" r="1.4" fill="#fff"/><circle cx="21" cy="8" r="1.4" fill="#fff"/>'
            + '<circle cx="3" cy="16" r="1.4" fill="#fff"/><circle cx="21" cy="16" r="1.4" fill="#fff"/></svg></button>') : '') + '</div>';
    }
    html += '<div class="rejilla">' + rejilla + '</div>';
    html += '<div class="fila acciones"><button id="mcdrEntrega">Paquete a mi marca</button><button id="mcdrVista">Ver desde arriba</button></div>';
    html += '<div class="fila"><button id="mcdrMapa">Ver mapa</button><button class="cerrar" id="mcdrCerrar">Cerrar</button></div>';
    html += '<div class="fila"><button class="bajar" id="mcdrBajar">Bajar drones</button></div>';
    html += '<div class="nota">' + drones.length + ' drones en el aire, de ' + dueños.length + ' jugadores. '
      + 'Cada uno vuela por encima del techo mas alto de su ruta. Los simbolos del mapa son los mismos que en el mapa grande.</div>';
    panel.innerHTML = html;
    var bs = panel.querySelectorAll('[data-llamar]'), k;
    for (k = 0; k < bs.length; k++) bs[k].addEventListener('click', function () { llamar(this.getAttribute('data-llamar')); });
    var bm = panel.querySelector('#mcdrMapa'), bc = panel.querySelector('#mcdrCerrar');
    if (bm) bm.addEventListener('click', function () { var w = juego(); if (w && w.openMap) { try { w.openMap(); } catch (e) { } } });
    if (bc) bc.addEventListener('click', function () { cerrarPanel('boton cerrar'); });
    var bb2 = panel.querySelector('#mcdrBajar');
    if (bb2) bb2.addEventListener('click', function () { bajarDesdePanel(); });
    var be = panel.querySelector('#mcdrEntrega'), bv = panel.querySelector('#mcdrVista');
    if (be) be.addEventListener('click', function () { enviarEntrega(); });
    if (bv) bv.addEventListener('click', function () { alternarVista(); });
  }

  // punto marcado en el mapa (el juego guarda w.marks)
  function marcaActual() {
    var w = juego(); if (!w) return null;
    var ms = w.marks;
    if (!ms || !ms.length) return null;
    var m = ms[ms.length - 1], x = null, z = null;
    if (m && typeof m === 'object') {
      x = (typeof m.x === 'number') ? m.x : (m[0] !== undefined ? m[0] : null);
      z = (typeof m.z === 'number') ? m.z : (m[1] !== undefined ? m[1] : null);
    }
    if (x === null || z === null) return null;
    return { x: x, z: z };
  }

  function enviarEntrega() {
    var m = marcaActual();
    if (!m) { aviso('Primero marca un punto con MARCAR; despues Paquete a mi marca'); return false; }
    var i, d = null;
    for (i = 0; i < drones.length; i++) if (drones[i].tipo === 'entrega' && drones[i].dueno.yo) { d = drones[i]; break; }
    if (!d) { aviso('No hay dron de entrega tuyo'); return false; }
    d.destino = { x: m.x, z: m.z, alto: techoEn(Math.floor(m.x), Math.floor(m.z)) };
    d.llamado = 0;
    aviso('Dron de entrega en camino');
    return true;
  }

  // vista desde arriba: se pinta la camara en el dron justo antes de dibujar
  function engancharRender() {
    if (gancho) return;
    try {
      var w = juego(), cam = w && w.camera;
      if (!cam || !cam.position || !cam.position.set) return;
      var pos = cam.position, orig = pos.set;
      pos.set = function (x, y, z) {
        if (vista) return orig.call(pos, vista.x, Math.min(vista.y - 0.5, 27), vista.z);  // debajo de las nubes
        return orig.call(pos, x, y, z);
      };
      gancho = true;
    } catch (e) { ultimoError = 'vista: ' + e.message; }
  }

  // desde el aire: el jugador mira al dron que lo vigila (no hay teclas)
  function mirarDesdeDron() {
    var w = juego(), me = yo();
    if (!vista || !me) return;
    var dx = me.x - vista.x, dz = me.z - vista.z, dh = Math.sqrt(dx * dx + dz * dz) || 1;
    me.yaw = Math.atan2(-dx, -dz);
    me.pitch = -Math.atan2(vista.y - (me.y + 1.6), dh);
  }

  function alternarVista() {
    var w = juego();
    if (vista) { apagarVista(); return false; }
    var i, d = null;
    for (i = 0; i < drones.length; i++) if (drones[i].tipo === 'vigilancia' && drones[i].dueno.yo) { d = drones[i]; break; }
    if (!d) { aviso('No hay dron de vigilancia tuyo'); return false; }
    var me = yo() || { x: 0, y: 14, z: 0 };
    vista = { dron: d, x: d.x, y: d.y, z: d.z, mx: me.x, my: me.y + 1, mz: me.z };
    engancharRender();
    mirarDesdeDron();
    if (!botonVolver) {
      botonVolver = document.createElement('button');
      botonVolver.className = 'mcdr-volver';
      botonVolver.textContent = '⬇ Volver al jugador';
      botonVolver.addEventListener('click', function () { apagarVista(); });
      document.body.appendChild(botonVolver);
    }
    if (panel) cerrarPanel('vista desde arriba');
    montarCapa();
    aviso('Vista desde el dron de vigilancia');
    return true;
  }

  function apagarVista() {
    vista = null;
    quitarCapa();
    if (botonVolver && botonVolver.parentNode) botonVolver.parentNode.removeChild(botonVolver);
    botonVolver = null;
    if (!_sinAvisoVuelta) aviso('De vuelta al jugador');
  }

  function llamar(tipo) {
    var i;
    for (i = 0; i < drones.length; i++) {
      if (drones[i].tipo === tipo && drones[i].dueno.yo) {
        drones[i].llamado = 12;
        drones[i].spawn = true;                 // aparece delante de la camara y de ahi viene
        llamados++;
        var n = (TIPOS[tipo] && TIPOS[tipo].n) || tipo;
        aviso('Dron ' + n.toLowerCase() + ' en camino: viene hacia ti');
        if (panelAbierto()) pintarPanel();
        return true;
      }
    }
    aviso('No hay dron ' + tipo + ' tuyo que llamar');
    return false;
  }

  // ------------------- elegir destino desde el aire -----------------------
  // Un toque en la pantalla se convierte en un punto del suelo: se camina el rayo
  // por la rejilla de bloques hasta topar con algo solido.
  function puntoEnPantalla(cx, cy) {
    var w = juego(), cam = w && w.camera;
    if (!cam || !w.get) return null;
    var an = window.innerWidth || 1280, al = window.innerHeight || 720;
    var v = null;
    try { v = new THREE.Vector3((cx / an) * 2 - 1, -(cy / al) * 2 + 1, 0.5).unproject(cam).sub(cam.position).normalize(); }
    catch (e) { return null; }
    if (!v || (!v.x && !v.y && !v.z)) return null;
    var px = cam.position.x, py = cam.position.y, pz = cam.position.z, t = 0, paso = 0.3, b, bx, by, bz;
    while (t < 300) {
      px += v.x * paso; py += v.y * paso; pz += v.z * paso; t += paso;
      if (py < -2 || py > 80) break;
      bx = Math.floor(px); by = Math.floor(py); bz = Math.floor(pz);
      b = 0; try { b = w.get(bx, by, bz); } catch (e) { b = 0; }
      if (b) return { x: bx + 0.5, y: by + 1, z: bz + 0.5 };
    }
    return null;
  }

  function ponerDestino(p) {
    var w = juego(), sc = escena();
    if (!p) { aviso('Toca el suelo para elegir el destino'); return false; }
    destino = { x: p.x, y: p.y, z: p.z };
    try {
      var ms = w.marks || (w.marks = []);
      if (ms.length && ms[ms.length - 1] && ms[ms.length - 1].mcdr) ms.pop();
      ms.push({ n: 'Destino', x: p.x, z: p.z, mcdr: true });
    } catch (e) { }
    if (sc) {
      if (marca3d && marca3d.parent) marca3d.parent.remove(marca3d);
      marca3d = new THREE.Group();
      marca3d.userData.mcdr = true;
      marca3d.add(caja(2.2, 0.12, 2.2, 0xffe14d, 0, 0.08, 0));
      marca3d.add(caja(0.18, 5, 0.18, 0xffe14d, 0, 2.5, 0));
      marca3d.add(caja(0.9, 0.9, 0.9, 0xffe14d, 0, 5.4, 0));
      marca3d.position.set(p.x, p.y, p.z);
      sc.add(marca3d);
    }
    if (!botonSoltar) {
      botonSoltar = document.createElement('button');
      botonSoltar.className = 'mcdr-soltar';
      botonSoltar.textContent = '⬇ Soltar paquete aquí';
      botonSoltar.addEventListener('click', function () {
        if (enviarEntrega()) { apagarVista(); aviso('Paquete en camino a tu marca'); }
      });
      document.body.appendChild(botonSoltar);
    }
    aviso('Destino marcado');
    return true;
  }

  function montarCapa() {
    if (capa) return;
    capa = document.createElement('div');
    capa.className = 'mcdr-capa';
    var pista = document.createElement('div');
    pista.className = 'pista';
    pista.textContent = 'Toca el suelo para elegir el destino del paquete';
    capa.appendChild(pista);
    capa.addEventListener('pointerdown', function (ev) {
      ev.preventDefault();
      ponerDestino(puntoEnPantalla(ev.clientX, ev.clientY));
    });
    document.body.appendChild(capa);
  }

  function quitarCapa() {
    if (capa && capa.parentNode) capa.parentNode.removeChild(capa);
    capa = null;
    if (botonSoltar && botonSoltar.parentNode) botonSoltar.parentNode.removeChild(botonSoltar);
    botonSoltar = null;
  }

  // --------------------------- recoger el paquete -------------------------
  function recogerCerca() {
    var me = yo();
    if (!paquetes.length) { aviso('No hay paquetes en el suelo'); return false; }
    if (!cerca) { aviso('Acércate al paquete para recogerlo'); return false; }
    var p = paquetes[cerca.i];
    if (!p) { cerca = null; return false; }
    try { if (p.m && p.m.parent) p.m.parent.remove(p.m); } catch (e) { }
    paquetes.splice(cerca.i, 1);
    cerca = null;
    recogidos++;
    aviso('Paquete recogido');
    return true;
  }

  function actualizarRecoger() {
    var hay = !!cerca;
    if (hay && !botonRecoger) {
      botonRecoger = document.createElement('button');
      botonRecoger.className = 'mcdr-recoger';
      botonRecoger.textContent = '📦 Recoger paquete';
      botonRecoger.addEventListener('click', function () { recogerCerca(); });
      document.body.appendChild(botonRecoger);
    } else if (!hay && botonRecoger) {
      if (botonRecoger.parentNode) botonRecoger.parentNode.removeChild(botonRecoger);
      botonRecoger = null;
    }
  }

  // -------------------------------- bucle ---------------------------------
  var raf = 0, ultimo = 0, reintento = 0;

  function paso(ts) {
    raf = requestAnimationFrame(paso);
    if (!ultimo) ultimo = ts;
    var dt = Math.min(0.05, (ts - ultimo) / 1000); ultimo = ts;
    t0 += dt;
    if (!drones.length) {
      if (!crear()) { return; }
    }
    cerca = null;
    mover(dt, t0);
    actualizarRecoger();
    pintarMapa();
    if (vista) {
      vista.x = vista.dron.x; vista.y = vista.dron.y; vista.z = vista.dron.z;
      mirarDesdeDron();
    }
  }

  function empezar() {
    if (!escena()) {
      if (++_intentosEscena > 40) { ultimoMotivo = 'sin escena 3D: la camara del mundo nunca tuvo padre'; return; }
      setTimeout(empezar, 800); return;
    }
    _intentosEscena = 0;
    engancharRender();
    montarPanel();
    if (!drones.length) crear();
    if (!raf) { ultimo = 0; raf = requestAnimationFrame(paso); }
  }

  function parar() {
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    for (var i = 0; i < drones.length; i++) { try { if (drones[i].g.parent) drones[i].g.parent.remove(drones[i].g); } catch (e) { } }
    drones = [];
    if (boton && boton.parentNode) boton.parentNode.removeChild(boton);
    if (panel && panel.parentNode) panel.parentNode.removeChild(panel);
    boton = null; panel = null;
    apagarVista();
    if (botonRecoger && botonRecoger.parentNode) botonRecoger.parentNode.removeChild(botonRecoger);
    botonRecoger = null; cerca = null; destino = null;
    if (marca3d && marca3d.parent) marca3d.parent.remove(marca3d);
    marca3d = null;
    for (var j = 0; j < paquetes.length; j++) { try { if (paquetes[j].m.parent) paquetes[j].m.parent.remove(paquetes[j].m); } catch (e) { } }
    paquetes = [];
    if (_ivBtn) { clearInterval(_ivBtn); _ivBtn = 0; }
    montado = false; _intentosEscena = 0; ultimo = 0; t0 = 0;
    ultimoMotivo = '';
  }

  function estado() {
    return {
      version: VERSION,
      drones: drones.length,
      choques: choques,
      marcas: marcasPintadas,
      paquetes: paquetes.length,
      entregas: entregas,
      recogidos: recogidos,
      vista: !!vista,
      destino: destino ? [+destino.x.toFixed(1), +destino.y.toFixed(1), +destino.z.toFixed(1)] : null,
      capa: !!capa,
      botonSoltar: !!botonSoltar,
      botonRecoger: !!botonRecoger,
      marca: (function () { var m = marcaActual(); return m ? [+m.x.toFixed(1), +m.z.toFixed(1)] : null; })(),
      duenos: dueños.map(function (d) { return d.nombre + (d.yo ? ' (tu)' : ''); }),
      tipos: drones.reduce(function (a, d) { a[d.tipo] = (a[d.tipo] || 0) + 1; return a; }, {}),
      llamados: llamados,
      lista: drones.map(function (d) {
        return { id: d.id, tipo: d.tipo, dueno: d.dueno.nombre, x: +d.x.toFixed(1), y: +d.y.toFixed(1), z: +d.z.toFixed(1), alto: +d.alto.toFixed(1), choques: d.choques, llamado: +d.llamado.toFixed(1) };
      }),
      error: ultimoError,
      motivo: ultimoMotivo,
      montado: montado
    };
  }

  // Quita los drones de vigilancia.js para que no haya dos juegos.
  function quitarAjenos() {
    var sc = escena();
    if (!sc) return 0;
    var fuera = [], i;
    for (i = 0; i < sc.children.length; i++) {
      var o = sc.children[i];
      if (o && o.isGroup && o.userData && o.userData.rotores && !o.userData.mcdr) fuera.push(o);
    }
    for (i = 0; i < fuera.length; i++) { try { sc.remove(fuera[i]); } catch (e) { } }
    return fuera.length;
  }

  function montar(a) {
    api = a || {};
    W = datos();
    if (!montado) {
      montado = true;
      var quitados = quitarAjenos();
      setTimeout(quitarAjenos, 2500);
      setTimeout(quitarAjenos, 6000);
      if (quitados) ultimoError = null;
    }
    empezar();
    return { empezar: empezar, parar: parar, estado: estado, llamar: llamar };
  }

  // Interfaz de consola: montar() de verdad monta y abre el panel; si no puede, false con motivo.
  function montarPublico(tipo) {
    ultimoMotivo = '';
    var w = datos();
    if (!w || !w.me) { ultimoMotivo = 'el mundo todavia no tiene jugador (window.__w.me)'; return false; }
    if (!escena()) { ultimoMotivo = 'la escena 3D no esta lista (la camara no tiene padre)'; return false; }
    montar({});
    if (!drones.length && !crear()) { ultimoMotivo = 'no se pudo crear ningun dron' + (ultimoError ? ': ' + ultimoError : ''); return false; }
    montarPanel();
    if (panel) { panel.style.display = 'block'; pintarPanel(); abrirPanel(); }
    if (tipo && !llamar(tipo)) {
      ultimoMotivo = 'no hay dron ' + tipo + ' tuyo (hay ' + drones.filter(function (d) { return d.dueno.yo; }).length + ' drones tuyos)';
    }
    return true;
  }


  // --------- avisos y guia (raiz de drones v4) ---------
  var _avT={enem:0,peli:0,obj:0};
  function _dist(a,b){var dx=a.x-b.x,dz=a.z-b.z;return Math.sqrt(dx*dx+dz*dz)}
  function _avisos(){
    try{
      if(!montado) return;
      var w=juego(), me=yo(); if(!w||!me) return;
      var ahora=performance.now();
      var cfg=null; try{var M=window.MUNDOS;var WK=new URLSearchParams(location.search).get('w')||'principal';cfg=M&&M.drones&&M.drones[WK]}catch(e){}
      var rad=(cfg&&cfg.radioPeligro)||20;
      var bots=(w.bots||[]), i, dmin=1e9, quien=null;
      for(i=0;i<bots.length;i++){var b=bots[i];if(!b||typeof b.x!=='number'||b.caido)continue;var dd=_dist(me,b);if(dd<dmin){dmin=dd;quien=b.name||'enemigo'}}
      if(dmin<rad&&ahora-_avT.enem>8000){_avT.enem=ahora;aviso('Enemigo cerca: '+quien+' a '+dmin.toFixed(0)+' m')}
      if(w.aguaNivel!=null&&me.y<w.aguaNivel-0.5&&ahora-_avT.peli>10000){_avT.peli=ahora;aviso('Peligro: bajo el agua')}
      var m=marcaActual();
      if(m&&ahora-_avT.obj>3000){_avT.obj=ahora;var dm=_dist(me,{x:m.x,z:m.z});aviso('Objetivo a '+dm.toFixed(0)+' m')}
    }catch(e){}
  }
  (function(){ if(window.__mcdrAvisos) return; window.__mcdrAvisos=1; setInterval(_avisos,2000); })();

  window.CUBOS_DRONES = { version: VERSION, cargado: true, montar: montar, estado: estado, llamar: llamar, parar: parar };
  window.DRONES = {
    montar: montarPublico,
    bajar: function () { parar(); return true; },
    vista: function (on) { if (on === false) { apagarVista(); return false; } return alternarVista(); },
    estado: estado,
    llamar: llamar,
    diag: function () { var q=document.querySelector('.mcdr-panel'); var r=panelRect(); return {n:document.querySelectorAll('.mcdr-panel').length, mismo:(q===panel), abierto:panelAbierto(), inline:panel?panel.style.display:'-', clase:panel?panel.className:'-', rect:r?[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)]:null, oculto:window.__mcdrOculto||null, clics:window.__mcdrBtnClicks||0}; },
    panelRect: function () { var r = panelRect(); return r ? [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)] : null; },
    colocar: function () { colocarPanel(); return true; },
    motivo: function () { return ultimoMotivo; }
  };

  // Se monta solo, salvo que alguien ponga window.CUBOS_DRONES_AUTO = false.
  (function auto() {
    if (window.CUBOS_DRONES_AUTO === false) return;
    var inst = null;
    function intentar() {
      if (window.__w && window.__w.me) { try { inst = montar({}); } catch (e) { ultimoError = 'montar: ' + e.message; } return; }
      if (++reintento > 200) return;
      setTimeout(intentar, 300);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(intentar, 300); });
    else setTimeout(intentar, 300);
  })();
})();


