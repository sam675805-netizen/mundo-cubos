/* monturas.js - Mundo Cubos
   Monturas: caballo, cerdo y oveja (pedido de Sam, 11 dic 2026 04:19).

   QUE HACE
   - Caballo: no existia en el juego. Al entrar al mundo aparece uno cerca de ti.
     Es el unicornio del motor (mismo cuerpo de caballo) pero sin cuerno, con el
     pelo castaño y una silla puesta, para que se lea como caballo.
   - Cerdo y oveja: los salvajes que ya andan por el mundo, tal cual. No se
     duplica ninguno ni se inventan animales nuevos.
   - Montar: a 3.6 bloques o menos sale un boton con una silla dibujada (SVG, nada
     de emoji). Al tocarlo el animal deja de pasearse, se pega a ti (posicion,
     giro y patas) y la camara sube al lomo. La velocidad se multiplica: caballo
     x1.9 (el mismo numero que el coche de biblioteca/conducir.js), oveja x1.5,
     cerdo x1.35.
   - Bajar: el animal queda a tu lado y vuelve a pasearse.
   - Si matan al caballo o se aleja mas de 70 bloques (el motor lo borra), trae
     otro cerca, sin soltarlo encima de ti ni dentro de una pared.

   DETALLES QUE IMPORTAN
   - Mientras lo montas el animal no se puede golpear: se le pone la altura del
     blanco (m.h) en negativo para que mobTarget() no lo vea. Envolver
     window.__w.mobTarget no bastaba: el motor llama a su mobTarget local.
   - No fuerza tercera persona. Se monta con la camara que tengas; en primera se
     ve el lomo y la cabeza del animal delante.
   - No toca el pad, ni el index (salvo la linea del script), ni emotes, ni el
     editor de avatar, ni el coche de conducir.js, ni el motor.

   DIAGNOSTICO
   window.__monturas.estado() devuelve si hay animal cerca, que montas y donde
   esta el boton. __monturas.subir() / .bajar() hacen lo mismo que el boton.
*/
(function () {
  'use strict';
  if (window.__monturas) return;

  var M = window.__monturas = {
    v: 1, listo: false, montado: null, tipo: null, cerca: null, alto: 0,
    error: null, sitioCaballo: null,
    subir: subir, bajar: bajar, alternar: alternar, estado: estado
  };

  /* --- ajustes --- */
  var RADIO = 3.6;                                  // distancia para que salga el boton
  var TIPOS = {
    caballo: { alto: 0.72, lomo: 1.44, vel: 1.9 },
    oveja:   { alto: 0.45, lomo: 1.15, vel: 1.5 },
    cerdo:   { alto: 0.18, lomo: 0.88, vel: 1.35 }
  };
  /* Sitio del boton, medido en la pagina viva a 390x844 y 844x390 para que no
     choque con la lista de usuarios (arriba a la izquierda), el mapa, la columna
     de EMOTES/MOCHILA (izquierda) ni el grupo de accion (derecha).
     Vertical: debajo de EMOTES, que queda en y=178..236.
     Horizontal: hueco libre entre MOCHILA/CHAT y el grupo de accion. */
  var POS_RETRATO = { left: 8, top: 250, lado: 62 };
  var POS_PAISAJE = { left: 170, bottom: 26, lado: 56 };

  /* colores del unicornio -> colores de caballo (base, no color de pantalla) */
  var PELO = { 0xf5f0ff: 0x8a5a3a, 0xe060d0: 0x33251a, 0xdddddd: 0x6b4a2a };
  var CUERNO = 0xffd040;

  function W() { return window.__w || null; }
  function T3() { return window.THREE || null; }
  function ME() { var w = W(); return w && w.me ? w.me : null; }
  function tip(t) { try { if (typeof window.showTip === 'function') window.showTip(t); } catch (e) {} }

  function tipoDe(m) {
    if (!m) return null;
    if (m.__caballo) return 'caballo';
    if (m.kind === 'sheep') return 'oveja';
    if (m.kind === 'pig') return 'cerdo';
    return null;
  }

  /* ---------------- boton ---------------- */
  var btn = null, btnEstado = '';

  function svgSilla(bajando) {
    var flecha = bajando
      ? '<path d="M24 3v9M19.5 7.5 24 12l4.5-4.5" stroke="currentColor" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
      : '';
    return '<svg width="34" height="34" viewBox="0 0 48 48" fill="none" aria-hidden="true">' +
      '<path d="M6.5 21.5c0-3.4 4.6-5.6 9.2-5.6h16.6c4.6 0 9.2 2.2 9.2 5.6 0 4.4-4.6 6.6-9.6 6.6H16.1c-5 0-9.6-2.2-9.6-6.6z" fill="currentColor"/>' +
      '<path d="M14.4 16.6c0-3 1.9-4.6 4-4.6 2.2 0 3.2 1.2 3.2 3.2v3.4h-7.2z" fill="currentColor"/>' +
      '<path d="M24 28.2v6.4" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>' +
      '<path d="M16.6 34.2h14.8v7.2H16.6z" stroke="currentColor" stroke-width="3.2" fill="none" stroke-linejoin="round"/>' +
      flecha + '</svg>';
  }

  function crearBoton() {
    if (btn) return btn;
    btn = document.createElement('button');
    btn.id = 'bMontar';
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Montar o bajarse del animal');
    btn.innerHTML = svgSilla(false);
    btn.style.cssText = 'position:fixed;z-index:47;width:62px;height:62px;border-radius:50%;' +
      'border:2px solid rgba(255,255,255,.55);background:rgba(12,16,22,.58);color:#fff;' +
      'display:none;align-items:center;justify-content:center;padding:0;margin:0;' +
      'touch-action:manipulation;-webkit-tap-highlight-color:transparent;' +
      'backdrop-filter:blur(6px);box-shadow:0 2px 10px rgba(0,0,0,.35)';
    btn.addEventListener('pointerdown', function (ev) {
      try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {}
      alternar();
    });
    btn.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
    document.body.appendChild(btn);
    btnEstado = '';
    colocar();
    return btn;
  }

  function colocar() {
    if (!btn) return;
    var retrato = window.innerHeight > window.innerWidth * 1.15;
    var pos = retrato ? POS_RETRATO : POS_PAISAJE;
    btn.style.left = pos.left + 'px';
    btn.style.top = pos.top === undefined ? 'auto' : pos.top + 'px';
    btn.style.right = 'auto';
    btn.style.bottom = pos.bottom === undefined ? 'auto' : pos.bottom + 'px';
    btn.style.width = pos.lado + 'px';
    btn.style.height = pos.lado + 'px';
  }

  function cocheCerca() {
    try {
      var c = window.__conducir;
      if (!c) return false;
      if (c.conduciendo) return true;
      var e = c.estadoCompleto ? c.estadoCompleto() : null;
      return !!(e && e.cerca);
    } catch (e) { return false; }
  }

  function enJuego() {
    try {
      var w = W(), p = ME();
      if (!w || !p) return false;
      var sel = document.getElementById('wsel');
      if (sel && sel.offsetParent !== null) return false;      // menu de mundos abierto
      return window.__enMundo === true || p.y > 1;
    } catch (e) { return false; }
  }

  function pintar() {
    var b = crearBoton();
    var p = ME();
    var mostrar = false;
    if (p && !p.dead && enJuego()) {
      if (M.montado) mostrar = true;
      else if (M.cerca) mostrar = !cocheCerca();
    }
    if (!mostrar) {
      if (b.style.display !== 'none') b.style.display = 'none';
      return;
    }
    var est = M.montado ? 'bajar' : 'subir';
    if (btnEstado !== est) {
      btnEstado = est;
      b.innerHTML = svgSilla(est === 'bajar');
      b.style.borderColor = est === 'bajar' ? 'rgba(255,214,10,.92)' : 'rgba(255,255,255,.55)';
      b.style.background = est === 'bajar' ? 'rgba(130,90,30,.72)' : 'rgba(12,16,22,.58)';
    }
    if (b.style.display !== 'flex') { b.style.display = 'flex'; colocar(); }
  }

  /* ---------------- animales ---------------- */
  function cercano(radio) {
    var w = W(), p = ME();
    if (!w || !p || !w.mobs) return null;
    var lista = w.mobs, mejor = null, mejorD = radio;
    for (var i = 0; i < lista.length; i++) {
      var m = lista[i];
      if (!m || !m.g || !tipoDe(m) || m.__montado) continue;
      if (typeof m.hp === 'number' && m.hp <= 0) continue;
      var d = Math.hypot(m.x - p.x, m.z - p.z);
      if (d <= mejorD) { mejorD = d; mejor = m; }
    }
    return mejor;
  }

  function sueloEn(x, z, desde) {
    var w = W();
    if (!w || !w.get) return null;
    for (var y = desde; y >= desde - 12; y--) {
      if (y < 0) return null;
      if (w.get(x, y, z) !== 0) return y + 1;
    }
    return null;
  }

  function sitioLibre(cx, cz, rmin, rmax) {
    var w = W(), p = ME();
    if (!w || !p || !w.get) return null;
    // primero cerca del mismo nivel que Sam; si no hay, se acepta un desnivel mayor
    var niveles = [2, 5];
    for (var intento = 0; intento < niveles.length; intento++) {
      var tope = niveles[intento];
      for (var n = 0; n < 20; n++) {
        var a = Math.random() * 6.283, r = rmin + Math.random() * (rmax - rmin);
        var x = Math.floor(cx + Math.cos(a) * r), z = Math.floor(cz + Math.sin(a) * r);
        var y = sueloEn(x, z, Math.floor(p.y) + 1);
        if (y === null) continue;
        if (Math.abs(y - p.y) > tope) continue;                     // ni en un barranco ni en un tejado
        if (w.get(x, y, z) !== 0 || w.get(x, y + 1, z) !== 0) continue;
        if (w.solidBox && w.solidBox(x + 0.5, y, z + 0.5, 0.9)) continue;
        if (Math.hypot(x + 0.5 - p.x, z + 0.5 - p.z) < 2.8) continue;
        return { x: x + 0.5, y: y, z: z + 0.5 };
      }
    }
    return null;
  }

  function silla(m) {
    var T = T3();
    if (!T || !m.g) return;
    var mats = m.mats = m.mats || [];
    function caja(w, h, d, col, x, y, z) {
      var mat = new T.MeshBasicMaterial({ color: col });
      var b = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
      b.position.set(x, y, z);
      b.frustumCulled = false;
      m.g.add(b);
      mats.push({ m: mat, base: new T.Color(col) });
      return b;
    }
    caja(0.66, 0.10, 0.62, 0x6b3f22, 0, 1.44, 0.02);       // asiento
    caja(0.78, 0.06, 0.72, 0x9a2f2f, 0, 1.37, 0.02);       // manta
    caja(0.07, 0.22, 0.07, 0x2b1a10, -0.37, 1.26, 0.12);   // estribo izquierdo
    caja(0.07, 0.22, 0.07, 0x2b1a10, 0.37, 1.26, 0.12);    // estribo derecho
  }

  function convertirEnCaballo(m) {
    if (!m || m.__caballo || !m.g) return;
    m.__caballo = true;
    var mats = m.mats || [], mapa = {}, i;
    for (i = 0; i < mats.length; i++) {
      var base = mats[i].base.getHex();
      if (base === CUERNO) { mapa[i] = 'ocultar'; continue; }
      if (PELO[base] !== undefined) { mapa[i] = PELO[base]; mats[i].base.setHex(PELO[base]); }
    }
    m.g.traverse(function (o) {
      if (!o.isMesh) return;
      for (var j = 0; j < mats.length; j++) {
        if (mats[j].m !== o.material) continue;
        if (mapa[j] === 'ocultar') o.visible = false;
        else if (mapa[j] !== undefined) o.material.color.setHex(mapa[j]);
      }
    });
    silla(m);
  }

  var mundoCaballo = null, faltas = 0, ultimoChequeo = 0;
  function asegurarCaballo(ahora) {
    var w = W(), p = ME();
    if (!w || !p || !w.spawnMob || !enJuego()) return;
    try { if (w.amHost && !w.amHost()) return; } catch (e) {}   // en multijugador manda el anfitrion
    if (w.WORLD !== mundoCaballo) { mundoCaballo = w.WORLD; faltas = 0; ultimoChequeo = 0; }
    if (ahora - ultimoChequeo < 1500) return;
    ultimoChequeo = ahora;
    var lista = w.mobs || [], hay = false, i;
    for (i = 0; i < lista.length; i++) if (lista[i] && lista[i].__caballo) { hay = true; break; }
    if (hay) { faltas = 0; return; }
    if (++faltas < 2) return;                                  // ~3 s sin caballo
    var sitio = sitioLibre(p.x, p.z, 3.5, 9);
    if (!sitio) return;
    try { w.spawnMob('unicorn', sitio.x, sitio.y, sitio.z); } catch (e) { M.error = String(e); return; }
    var nuevas = w.mobs || [];
    for (i = nuevas.length - 1; i >= 0; i--) {
      var mm = nuevas[i];
      if (mm && mm.kind === 'unicorn' && !mm.__caballo && !mm.__montado) {
        convertirEnCaballo(mm);
        M.sitioCaballo = { x: +mm.x.toFixed(1), y: +mm.y.toFixed(1), z: +mm.z.toFixed(1) };
        break;
      }
    }
    faltas = 0;
  }

  /* ---------------- velocidad ---------------- */
  function instalarVel(mult) {
    var p = ME();
    if (!p) return;
    quitarVel();
    var dx = Object.getOwnPropertyDescriptor(p, 'vx');
    var dz = Object.getOwnPropertyDescriptor(p, 'vz');
    var est = {
      mult: mult, on: true, dx: dx, dz: dz,
      lx: (dx && dx.get) ? dx.get.call(p) : p.vx,
      lz: (dz && dz.get) ? dz.get.call(p) : p.vz
    };
    Object.defineProperty(p, 'vx', {
      configurable: true, enumerable: true,
      get: function () { var v = (est.dx && est.dx.get) ? est.dx.get.call(p) : est.lx; return est.on ? v * est.mult : v; },
      set: function (v) { est.lx = v; if (est.dx && est.dx.set) est.dx.set.call(p, v); }
    });
    Object.defineProperty(p, 'vz', {
      configurable: true, enumerable: true,
      get: function () { var v = (est.dz && est.dz.get) ? est.dz.get.call(p) : est.lz; return est.on ? v * est.mult : v; },
      set: function (v) { est.lz = v; if (est.dz && est.dz.set) est.dz.set.call(p, v); }
    });
    p.__montVel = est;
  }

  function quitarVel() {
    var p = ME();
    if (!p) return;
    var est = p.__montVel;
    if (!est) return;
    try { delete p.vx; delete p.vz; } catch (e) {}
    if (est.dx) { try { Object.defineProperty(p, 'vx', est.dx); } catch (e) {} } else { p.vx = est.lx; }
    if (est.dz) { try { Object.defineProperty(p, 'vz', est.dz); } catch (e) {} } else { p.vz = est.lz; }
    try { delete p.__montVel; } catch (e) {}
  }

  /* ---------------- subir / bajar ---------------- */
  function subir() {
    var w = W(), p = ME();
    if (!w || !p) return false;
    if (M.montado) return false;
    try {
      if (window.__conducir && window.__conducir.conduciendo) { tip('Bajate del coche primero'); return false; }
    } catch (e) {}
    var m = cercano(RADIO);
    if (!m) { tip('Acercate a un caballo, un cerdo o una oveja'); return false; }
    var tipo = tipoDe(m), cfg = TIPOS[tipo];
    if (!cfg) return false;
    m.__montado = true;
    m.__guardado = { dirT: m.dirT, mv: m.mv, h: m.h };
    m.dirT = 1e9;                 // que no se pasee
    m.mv = false;
    m.h = -1000;                  // que mobTarget() no lo vea: no se puede golpear
    M.montado = m;
    M.tipo = tipo;
    M.alto = cfg.alto;
    M.lomo = cfg.lomo;
    instalarVel(cfg.vel);
    tip(tipo === 'caballo' ? 'Montado en el caballo: el joystick lo lleva'
      : tipo === 'oveja' ? 'Montado en la oveja: el joystick la lleva'
      : 'Montado en el cerdo: el joystick lo lleva');
    btnEstado = '';
    pintar();
    return true;
  }

  function soltar() {
    var m = M.montado;
    quitarVel();
    var g0 = cuerpoCache;
    if (g0 && g0.userData) {
      if (g0.userData.legL) g0.userData.legL.rotation.z = 0;
      if (g0.userData.legR) g0.userData.legR.rotation.z = 0;
    }
    if (m) {
      var g = m.__guardado;
      if (g) {
        if (g.dirT !== undefined) m.dirT = g.dirT;
        if (g.mv !== undefined) m.mv = g.mv;
        if (g.h !== undefined) m.h = g.h;
      }
      m.__montado = false;
      m.__guardado = null;
    }
    M.montado = null;
    M.tipo = null;
    M.alto = 0;
    M.lomo = 0;
    btnEstado = '';
  }

  function sitioAlLado(x, z, y) {
    var w = W();
    if (!w || !w.get) return null;
    var cand = [[1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6], [1.2, 1.2], [-1.2, 1.2], [1.2, -1.2], [-1.2, -1.2]];
    for (var i = 0; i < cand.length; i++) {
      var px = x + cand[i][0], pz = z + cand[i][1], iy = Math.floor(y);
      if (w.get(Math.floor(px), iy, Math.floor(pz)) === 0 && w.get(Math.floor(px), iy + 1, Math.floor(pz)) === 0) {
        return { x: px, y: y, z: pz };
      }
    }
    return null;
  }

  function bajar() {
    var m = M.montado, p = ME();
    if (!m) return false;
    if (p) {
      var sitio = sitioAlLado(p.x, p.z, p.y);
      if (sitio) {
        m.x = sitio.x; m.y = sitio.y; m.z = sitio.z;
        if (m.g) m.g.position.set(m.x, m.y, m.z);
      }
    }
    soltar();
    tip('Te bajaste');
    pintar();
    return true;
  }

  function alternar() { return M.montado ? bajar() : subir(); }

  /* ---------------- cuerpo del jugador (3a persona) ---------------- */
  var cuerpoCache = null;
  function cuerpo() {
    if (cuerpoCache && cuerpoCache.userData && cuerpoCache.userData.headG) return cuerpoCache;
    var w = W(), cam = w && w.camera, raiz = cam && cam.parent;
    if (!raiz || !raiz.traverse) return null;
    cuerpoCache = null;
    raiz.traverse(function (o) { if (!cuerpoCache && o.userData && o.userData.headG) cuerpoCache = o; });
    return cuerpoCache;
  }

  /* ---------------- cada cuadro ---------------- */
  function pegar() {
    var w = W(), p = ME(), m = M.montado;
    if (!w || !p || !m) return;
    if (p.dead) { soltar(); return; }
    if ((w.mobs || []).indexOf(m) < 0) { soltar(); return; }   // lo mataron o el motor lo borro
    m.x = p.x; m.z = p.z; m.y = p.y;
    m.yaw = p.yaw; m.vy = 0; m.kx = 0; m.kz = 0;
    if (m.g) { m.g.position.set(m.x, m.y, m.z); m.g.rotation.y = m.yaw; }
    var v = Math.hypot(p.vx || 0, p.vz || 0);
    m.ph = (m.ph || 0) + Math.min(v, 9) * 0.016 * 3.2;
    var sw = Math.sin(m.ph) * (v > 0.4 ? 0.7 : 0);
    if (m.legs) for (var i = 0; i < m.legs.length; i++) m.legs[i].rotation.x = (i === 1 || i === 2) ? -sw : sw;
    var cam = w.camera;
    if (w.camView === 0) {
      // primera persona: sube la vista al lomo
      if (cam && cam.position && M.alto) cam.position.y += M.alto;
    } else {
      // tercera persona: el cuerpo de bloques del motor se sube al lomo y se sienta
      var g = cuerpo();
      if (g) {
        g.position.y = p.y + (M.lomo || 0) - 0.62;
        var u = g.userData || {};
        if (u.legL) { u.legL.rotation.x = -0.55; u.legL.rotation.z = 0.42; }
        if (u.legR) { u.legR.rotation.x = -0.55; u.legR.rotation.z = -0.42; }
        if (u.armL) u.armL.rotation.x = -0.35;
        if (u.armR) u.armR.rotation.x = -0.35;
      }
    }
  }

  var ultimoBusca = 0;
  function paso() {
    var w = W(), p = ME();
    if (!w || !p) { if (btn) btn.style.display = 'none'; return; }
    var ahora = performance.now();
    M.listo = true;
    asegurarCaballo(ahora);
    if (M.montado) { pegar(); pintar(); return; }
    if (ahora - ultimoBusca > 150) { ultimoBusca = ahora; M.cerca = cercano(RADIO); }
    pintar();
  }

  function cuadro(ts) {
    requestAnimationFrame(cuadro);
    try { paso(); } catch (e) { M.error = String(e && e.stack || e); }
  }

  function estado() {
    var w = W(), p = ME();
    var caballos = 0, animales = 0;
    if (w && w.mobs) {
      animales = w.mobs.length;
      for (var i = 0; i < w.mobs.length; i++) if (w.mobs[i] && w.mobs[i].__caballo) caballos++;
    }
    return {
      listo: M.listo, montado: !!M.montado, tipo: M.tipo, alto: M.alto,
      cerca: M.cerca ? tipoDe(M.cerca) : null,
      caballos: caballos, animales: animales,
      pos: p ? { x: +p.x.toFixed(2), y: +p.y.toFixed(2), z: +p.z.toFixed(2) } : null,
      boton: btn ? { visible: btn.style.display !== 'none', right: btn.style.right, bottom: btn.style.bottom } : null,
      sitioCaballo: M.sitioCaballo, error: M.error
    };
  }

  window.addEventListener('resize', colocar);

  var espera = setInterval(function () {
    if (ME() && W().mobs) {
      clearInterval(espera);
      crearBoton();
      requestAnimationFrame(cuadro);
    }
  }, 400);
})();
