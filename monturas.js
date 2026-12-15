/* monturas.js - Mundo Cubos
   Monturas: caballo, cerdo y oveja (pedido de Sam, 11 dic 2026 04:19).

   POR QUE SON OBJETOS NUESTROS Y NO ANIMALES DEL MOTOR
   El motor es anfitrion de los animales: si aparece otro jugador en el mundo,
   amHost() pasa a false y mobsTick() saca TODOS los animales de la escena y
   vacia la lista (mobs.length=0) hasta que vuelve a ser anfitrion. Con una
   montura que fuera un animal del motor, el boton parpadeaba y Sam se bajaba
   solo cada pocos segundos. Por eso las tres monturas son objetos THREE
   nuestros, colgados de la escena del juego, como el coche de conducir.js:
   el motor no los toca nunca.

   QUE HACE
   - Al entrar al mundo aparecen tres monturas cerca: caballo, cerdo y oveja,
     con silla puesta para distinguirlas de los animales salvajes.
   - A 3.6 bloques sale un boton con una silla dibujada (SVG, nada de emoji).
     Al tocarlo te subes: la montura se pega a ti (posicion, giro y patas) y la
     camara sube al lomo. Velocidad: caballo x1.9 (igual que el coche), oveja
     x1.5, cerdo x1.35.
   - Al bajar, la montura queda a tu lado. No te baja sola: solo si te mueres.
   - Si te alejas mas de 30 bloques, la montura te alcanza (se coloca detras).
   - No se puede golpear: no esta en la lista de animales del motor, asi que
     mobTarget() no la ve. Sin trucos.
   - No fuerza tercera persona. En tercera se sube el cuerpo de bloques del
     motor al lomo y se sienta; en primera solo sube la camara.

   NO TOCA: el pad, el motor, el index (salvo la linea del script), emotes, el
   editor de avatar ni el coche de conducir.js.

   DIAGNOSTICO: window.__monturas.estado() dice que montas, que hay cerca, donde
   esta el boton y si el motor te quito el anfitrion (para el barrido de mobs).
*/
(function () {
  'use strict';
  if (window.__monturas) return;

  var M = window.__monturas = {
    v: 2, listo: false, montado: null, cerca: null, alto: 0, lomo: 0,
    error: null, monturas: [],
    subir: subir, bajar: bajar, alternar: alternar, estado: estado, lista: lista,
    montura: montura
  };

  /* 13 dic - doma del caballo, como Minecraft: sin domar, al montarte se encabrita
     y te tira; cada intento tiene su suerte y con unos cuantos se doma. El cerdo y
     la oveja no se doman (en Minecraft tampoco). Se guarda por mundo en el telefono. */
  var DOMA_CLAVE = 'mc_caballos_domados';
  var domados = {};
  try { var dg = JSON.parse(localStorage.getItem(DOMA_CLAVE) || '{}'); if (dg && typeof dg === 'object') domados = dg; } catch (e) {}
  function claveMontura(m) {
    if (!m) return '';
    if (m.__clave) return m.__clave;
    m.__clave = (m.tipo || 'montura') + '@' + Math.round((m.x || 0) * 10) + ',' + Math.round((m.z || 0) * 10);
    return m.__clave;
  }
  function estaDomada(m) { return m && m.tipo === 'caballo' ? !!domados[claveMontura(m)] : true; }
  function marcarDomada(m) {
    domados[claveMontura(m)] = 1;
    try { localStorage.setItem(DOMA_CLAVE, JSON.stringify(domados)); } catch (e) {}
  }
  var RADIO = 3.6;
  var TIPOS = {
    caballo: { alto: 0.72, lomo: 1.42, vel: 1.9 },
    oveja:   { alto: 0.45, lomo: 1.12, vel: 1.5 },
    cerdo:   { alto: 0.18, lomo: 0.88, vel: 1.35 }
  };
  var POS_RETRATO = { left: 8, top: 250, lado: 62 };
  var POS_PAISAJE = { left: 170, bottom: 26, lado: 56 };

  function W() { return window.__w || null; }
  function T3() { return window.THREE || null; }
  var ultimoMe = null;
  function ME() {
    var w = W();
    if (w && w.me) { ultimoMe = w.me; return w.me; }
    return ultimoMe;                      // el motor nunca cambia el objeto, pero por si acaso
  }
  function tip(t) { try { if (typeof window.showTip === 'function') window.showTip(t); } catch (e) {} }

  function escena() {
    try {
      if (window.__biblioteca && window.__biblioteca.escena) return window.__biblioteca.escena;
      var w = W(), c = w && w.camera;
      if (c && c.parent) return c.parent;
      if (window.__samAvatar && window.__samAvatar.escena) return window.__samAvatar.escena;
    } catch (e) {}
    return null;
  }

  /* ---------------- modelos (cajas, como los del motor) ---------------- */
  function modelo(tipo) {
    var T = T3();
    if (!T) return null;
    var g = new T.Group(), mats = [], legs = [];
    function mat(c) { var m = new T.MeshBasicMaterial({ color: c }); mats.push({ m: m, base: new T.Color(c) }); return m; }
    function caja(w, h, d, m, x, y, z) {
      var b = new T.Mesh(new T.BoxGeometry(w, h, d), m);
      b.position.set(x, y, z); b.frustumCulled = false; g.add(b); return b;
    }
    function pata(x, top, z, w, len, m) {
      var l = new T.Group(); l.position.set(x, top, z);
      var b = new T.Mesh(new T.BoxGeometry(w, len, w), m);
      b.position.y = -len / 2; b.frustumCulled = false; l.add(b); g.add(l); legs.push(l);
      return l;
    }
    if (tipo === 'caballo') {
      var cue = mat(0x8a5a3a), cri = mat(0x33251a), cas = mat(0x7a4a2a), ojo = mat(0x1a1208), casco = mat(0x2b1a10);
      caja(.62, .66, 1.30, cue, 0, 1.06, 0);                 // cuerpo
      caja(.30, .68, .30, cue, 0, 1.52, .62);                // cuello
      caja(.34, .40, .62, cue, 0, 1.88, .92);                // cabeza
      caja(.10, .46, .12, cri, 0, 1.60, .50);                // crin
      caja(.06, .06, .02, ojo, -.15, 1.94, 1.22);
      caja(.06, .06, .02, ojo, .15, 1.94, 1.22);
      caja(.08, .20, .08, cue, -.12, 2.14, .80);             // orejas
      caja(.08, .20, .08, cue, .12, 2.14, .80);
      caja(.12, .70, .14, cri, 0, 1.02, -.70);               // cola
      pata(-.20, .76, .46, .16, .76, cas); pata(.20, .76, .46, .16, .76, cas);
      pata(-.20, .76, -.46, .16, .76, cas); pata(.20, .76, -.46, .16, .76, cas);
      caja(.18, .10, .18, casco, -.20, .05, .46); caja(.18, .10, .18, casco, .20, .05, .46);
      caja(.18, .10, .18, casco, -.20, .05, -.46); caja(.18, .10, .18, casco, .20, .05, -.46);
    } else if (tipo === 'cerdo') {
      var pk = mat(0xf0a0a8), dk = mat(0xd87a86), oj = mat(0x111111);
      caja(.60, .55, .95, pk, 0, .60, 0);
      caja(.46, .46, .42, pk, 0, .70, .62);
      caja(.22, .16, .10, dk, 0, .64, .86);
      caja(.07, .07, .02, oj, -.12, .78, .84);
      caja(.07, .07, .02, oj, .12, .78, .84);
      caja(.10, .16, .10, dk, -.16, .90, .52); caja(.10, .16, .10, dk, .16, .90, .52);
      pata(-.20, .35, .30, .20, .35, pk); pata(.20, .35, .30, .20, .35, pk);
      pata(-.20, .35, -.30, .20, .35, pk); pata(.20, .35, -.30, .20, .35, pk);
    } else {
      var wo = mat(0xf2f2f2), dk2 = mat(0x4a3a30), oj2 = mat(0xffffff);
      caja(.80, .70, 1.00, wo, 0, .85, 0);
      caja(.40, .40, .40, dk2, 0, 1.00, .65);
      caja(.06, .06, .02, oj2, -.10, 1.05, .86);
      caja(.06, .06, .02, oj2, .10, 1.05, .86);
      caja(.50, .30, .40, wo, 0, 1.20, .50);
      pata(-.22, .50, .35, .16, .50, dk2); pata(.22, .50, .35, .16, .50, dk2);
      pata(-.22, .50, -.35, .16, .50, dk2); pata(.22, .50, -.35, .16, .50, dk2);
    }
    // silla, para que se distinga de los animales salvajes
    var cuero = mat(0x6b3f22), manta = mat(0x9a2f2f), hierro = mat(0x2b1a10);
    var alto = TIPOS[tipo].lomo;
    caja(.70, .08, .66, manta, 0, alto - .10, .02);
    caja(.58, .12, .52, cuero, 0, alto - .02, .02);
    caja(.16, .16, .14, cuero, 0, alto + .06, .26);
    caja(.06, .22, .06, hierro, -.38, alto - .22, .06);
    caja(.06, .22, .06, hierro, .38, alto - .22, .06);
    return { g: g, mats: mats, legs: legs };
  }

  /* ---------------- boton ---------------- */
  var btn = null, btnEstado = '';

  function svgSilla(bajando) {
    var flecha = bajando
      ? '<path d="M24 2.5v9M19.5 7 24 11.5 28.5 7" stroke="currentColor" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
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
      if (performance.now() - (M.ultimoTap || 0) < 350) return;   // ya lo atendio el toque de document
      alternar();
    });
    btn.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
    document.body.appendChild(btn);
    /* 11 dic: el boton quedaba muerto con la mira sobre una pared pintable.
       biblioteca/pintar.js engancha pointerdown en CAPTURA sobre document y hace
       stopPropagation cuando el rayo pega en un bloque que se puede pintar, asi
       que el toque nunca llegaba al boton (se veia "bajar" y no bajaba, ni subia).
       Se atiende aqui, tambien en captura sobre document: los listeners del mismo
       nodo siguen corriendo aunque otro haya cortado la propagacion. */
    if (!M.tapDoc) {
      M.tapDoc = true;
      document.addEventListener('pointerdown', function (ev) {
        var t = ev.target;
        if (!t || !t.closest || !t.closest('#bMontar')) return;
        if (!btn || btn.style.display === 'none') return;
        try { ev.preventDefault(); ev.stopPropagation(); } catch (e) {}
        try { if (ev.stopImmediatePropagation) ev.stopImmediatePropagation(); } catch (e) {}
        M.ultimoTap = performance.now();
        alternar();
      }, true);
    }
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

  /* Karts: en los mundos de kart manda el kart. Se detectan por la caja del
     chasis que arma mundo-mario.js (1.7 x 0.3 x 2.6), sin tocar ese archivo. */
  var kartsCache = [], kartMundo = null;
  function buscarKarts() {
    var sc = escena();
    kartsCache = [];
    if (!sc || !sc.traverse) return;
    sc.traverse(function (o) {
      if (!o.isMesh || !o.geometry || !o.geometry.parameters || !o.parent) return;
      var q = o.geometry.parameters;
      if (q.width === 1.7 && q.height === 0.3 && q.depth === 2.6 && kartsCache.indexOf(o.parent) < 0) {
        kartsCache.push(o.parent);
      }
    });
  }

  function kartCerca() {
    var p = ME(), w = W();
    if (!p || !w) return false;
    try {
      var mk = window.__mkPuente;
      if (mk && mk.estado && mk.estado() === 'kart') return true;   // ya estas en la carrera
    } catch (e) {}
    if (!window.__mkPuente) return false;                            // mundo sin karts
    if (kartMundo !== w.WORLD) { kartMundo = w.WORLD; buscarKarts(); }
    if (!kartsCache.length) return true;                             // no pude medirlos: manda el kart
    for (var i = 0; i < kartsCache.length; i++) {
      var k = kartsCache[i];
      if (!k || !k.position) continue;
      if (Math.hypot(k.position.x - p.x, k.position.z - p.z) < 9) return true;
    }
    return false;
  }

  function enJuego() {
    try {
      var w = W(), p = ME();
      if (!w || !p) return false;
      var sel = document.getElementById('wsel');
      if (sel && sel.offsetParent !== null) return false;
      return window.__enMundo === true || p.y > 1;
    } catch (e) { return false; }
  }

  function ponerIcono(est) {
    var b = crearBoton();
    if (btnEstado === est) return;
    btnEstado = est;
    b.innerHTML = svgSilla(est === 'bajar');
    b.style.borderColor = est === 'bajar' ? 'rgba(255,214,10,.92)' : 'rgba(255,255,255,.55)';
    b.style.background = est === 'bajar' ? 'rgba(130,90,30,.72)' : 'rgba(12,16,22,.58)';
  }

  function ensenar(si) {
    var b = crearBoton();
    if (si) {
      M.ocultarDesde = 0;
      ponerIcono(M.montado ? 'bajar' : 'subir');
      if (b.style.display !== 'flex') { b.style.display = 'flex'; colocar(); }
      return;
    }
    if (!M.ocultarDesde) M.ocultarDesde = performance.now();
    if (performance.now() - M.ocultarDesde > 600 && b.style.display !== 'none') b.style.display = 'none';
  }

  var ultimoAvisoDoma = 0;
  function pintar() {
    var p = ME();
    // montado: el boton de bajarse NO se apaga nunca (ni un cuadro)
    if (M.montado) { ensenar(true); return; }
    ponerIcono('subir');                       // si se cayo la montura, el icono vuelve a montar
    var cerca = !!(M.cerca && p && !p.dead && enJuego() && !cocheCerca() && !kartCerca());
    ensenar(cerca);
  }

  /* ---------------- crear y colocar las monturas ---------------- */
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
    var niveles = [2, 5];
    for (var k = 0; k < niveles.length; k++) {
      for (var n = 0; n < 20; n++) {
        var a = Math.random() * 6.283, r = rmin + Math.random() * (rmax - rmin);
        var x = Math.floor(cx + Math.cos(a) * r), z = Math.floor(cz + Math.sin(a) * r);
        var y = sueloEn(x, z, Math.floor(p.y) + 1);
        if (y === null) continue;
        if (Math.abs(y - p.y) > niveles[k]) continue;
        if (w.get(x, y, z) !== 0 || w.get(x, y + 1, z) !== 0) continue;
        if (w.solidBox && w.solidBox(x + 0.5, y, z + 0.5, 0.9)) continue;
        if (Math.hypot(x + 0.5 - p.x, z + 0.5 - p.z) < 2.8) continue;
        return { x: x + 0.5, y: y, z: z + 0.5 };
      }
    }
    return null;
  }

  function ponerMontura(tipo, x, y, z, yaw) {
    var md = modelo(tipo);
    if (!md) return null;
    var m = {
      tipo: tipo, g: md.g, mats: md.mats, legs: md.legs,
      x: x, y: y, z: z, yaw: yaw || Math.random() * 6.283, ph: Math.random() * 6, montada: false
    };
    md.g.position.set(x, y, z);
    md.g.rotation.y = m.yaw;
    var sc = escena();
    if (!sc) return null;
    sc.add(md.g);
    M.monturas.push(m);
    return m;
  }

  var mundoCargado = null;
  function asegurarMonturas() {
    var w = W(), p = ME();
    if (!w || !p || !enJuego() || !escena()) return;
    if (w.WORLD !== mundoCargado) {
      for (var i = M.monturas.length - 1; i >= 0; i--) {
        try { if (M.monturas[i].g.parent) M.monturas[i].g.parent.remove(M.monturas[i].g); } catch (e) {}
      }
      M.monturas.length = 0;
      M.montado = null; M.alto = 0; M.lomo = 0;
      quitarVel();
      btnEstado = '';
      mundoCargado = w.WORLD;
    }
    if (M.monturas.length) return;
    /* 15 dic - Sam, probando el modo carreras: «ya aparecen animales adentro de
       la pista, no deberian estar ahi». Estas tres monturas (caballo, cerdo y
       oveja) se ponian al entrar a CUALQUIER mundo, y en la pista de karts
       sobran. En los mundos de carrera no se ponen. */
    try{
     var nomMundo = String((w && w.WORLD) || window.__mundoActual || '').toLowerCase();
     if (nomMundo.indexOf('mario') >= 0 || nomMundo.indexOf('kart') >= 0) return;
    }catch(e){}
    var tipos = ['caballo', 'cerdo', 'oveja'], hechos = 0;
    for (var t = 0; t < tipos.length; t++) {
      var s = sitioLibre(p.x, p.z, 3.5, 8);
      if (!s) continue;
      if (ponerMontura(tipos[t], s.x, s.y, s.z, p.yaw + Math.PI + (t - 1) * 0.7)) hechos++;
    }
    if (hechos) tip('Tus monturas: acercate y toca la silla para subir');
  }

  /* aviso del estado del caballo cuando lo tienes cerca */
  function avisoEstado() {
    var m = cercano(RADIO);
    if (!m || m.tipo !== 'caballo') return;
    if (estaDomada(m)) tip('Caballo domado: toca la silla para montar');
    else tip('Caballo sin domar: si te montas puede tirarte');
  }

  function cercano(radio) {
    var p = ME();
    if (!p) return null;
    var mejor = null, mejorD = radio;
    for (var i = 0; i < M.monturas.length; i++) {
      var m = M.monturas[i];
      if (m.montada) continue;
      var d = Math.hypot(m.x - p.x, m.z - p.z);
      if (d <= mejorD) { mejorD = d; mejor = m; }
    }
    return mejor;
  }

  /* ---------------- velocidad ---------------- */
  function instalarVel(mult) {
    var p = ME();
    if (!p) return;
    quitarVel();
    var dx = Object.getOwnPropertyDescriptor(p, 'vx');
    var dz = Object.getOwnPropertyDescriptor(p, 'vz');
    var est = {
      mult: mult, dx: dx, dz: dz,
      lx: (dx && dx.get) ? dx.get.call(p) : p.vx,
      lz: (dz && dz.get) ? dz.get.call(p) : p.vz
    };
    Object.defineProperty(p, 'vx', {
      configurable: true, enumerable: true,
      get: function () { var v = (est.dx && est.dx.get) ? est.dx.get.call(p) : est.lx; return v * est.mult; },
      set: function (v) { est.lx = v; if (est.dx && est.dx.set) est.dx.set.call(p, v); }
    });
    Object.defineProperty(p, 'vz', {
      configurable: true, enumerable: true,
      get: function () { var v = (est.dz && est.dz.get) ? est.dz.get.call(p) : est.lz; return v * est.mult; },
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

  /* ---------------- subir / bajar ---------------- */
  function subir() {
    var w = W(), p = ME();
    if (!w || !p || M.montado) return false;
    try { if (window.__conducir && window.__conducir.conduciendo) { tip('Bajate del coche primero'); return false; } } catch (e) {}
    if (kartCerca()) { tip('Aqui manda el kart: subete al kart'); return false; }
    var m = cercano(RADIO);
    if (!m) { tip('Acercate a un caballo, un cerdo o una oveja'); return false; }
    if (!estaDomada(m)) {
      /* caballo sin domar: se encabrita y te tira; una de cada cinco veces se doma */
      if (Math.random() < 0.2) {
        marcarDomada(m);
        try { window.__mcSonidoAnimal && window.__mcSonidoAnimal('caballo'); } catch (e) {}
        tip('Caballo domado: ahora lo llevas tu');
      } else {
        try { window.__mcSonidoAnimal && window.__mcSonidoAnimal('caballo'); } catch (e) {}
        tip('El caballo se encabrito y te tiro. Prueba otra vez');
        return false;
      }
    }
    var cfg = TIPOS[m.tipo];
    m.montada = true;
    M.montado = m;
    M.alto = cfg.alto;
    M.lomo = cfg.lomo;
    instalarVel(cfg.vel);
    tip(m.tipo === 'caballo' ? 'Montado en el caballo: el joystick lo lleva'
      : m.tipo === 'oveja' ? 'Montado en la oveja: el joystick la lleva'
      : 'Montado en el cerdo: el joystick lo lleva');
    btnEstado = '';
    pintar();
    return true;
  }

  function sitioAlLado(x, z, y) {
    var w = W();
    if (!w || !w.get) return null;
    var cand = [[1.7, 0], [-1.7, 0], [0, 1.7], [0, -1.7], [1.3, 1.3], [-1.3, 1.3], [1.3, -1.3], [-1.3, -1.3]];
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
      var s = sitioAlLado(p.x, p.z, p.y);
      if (s) { m.x = s.x; m.y = s.y; m.z = s.z; m.g.position.set(m.x, m.y, m.z); }
    }
    m.montada = false;
    M.montado = null; M.alto = 0; M.lomo = 0;
    quitarVel();
    var g0 = cuerpoCache;
    if (g0 && g0.userData) {
      if (g0.userData.legL) g0.userData.legL.rotation.z = 0;
      if (g0.userData.legR) g0.userData.legR.rotation.z = 0;
    }
    btnEstado = '';
    tip('Te bajaste');
    pintar();
    return true;
  }

  function alternar() { return M.montado ? bajar() : subir(); }

  /* ---------------- cada cuadro ---------------- */
  function pegar() {
    var w = W(), p = ME(), m = M.montado;
    if (!w || !p || !m) return;
    if (p.dead) { bajar(); return; }
    m.x = p.x; m.z = p.z; m.y = p.y;
    /* v729 - Sam: "al montar un animal, el animal ve a la camara y no enfrente".
       El modelo del animal mira al reves que la camara: se le suma media vuelta
       para que vaya de frente, de espaldas a ti, como en Minecraft. */
    m.yaw = p.yaw + Math.PI;
    m.g.position.set(m.x, m.y, m.z);
    m.g.rotation.y = m.yaw;
    var v = Math.hypot(p.vx || 0, p.vz || 0);
    m.ph += Math.min(v, 12) * 0.016 * 3.2;
    var sw = Math.sin(m.ph) * (v > 0.4 ? 0.7 : 0);
    for (var i = 0; i < m.legs.length; i++) m.legs[i].rotation.x = (i === 1 || i === 2) ? -sw : sw;
    var cam = w.camera;
    if (w.camView === 0) {
      if (cam && cam.position && M.alto) cam.position.y += M.alto;
    } else {
      var g = cuerpo();
      if (g) {
        g.position.y = p.y + M.lomo - 0.62;
        var u = g.userData || {};
        if (u.legL) { u.legL.rotation.x = -0.55; u.legL.rotation.z = 0.42; }
        if (u.legR) { u.legR.rotation.x = -0.55; u.legR.rotation.z = -0.42; }
        if (u.armL) u.armL.rotation.x = -0.35;
        if (u.armR) u.armR.rotation.x = -0.35;
      }
    }
  }

  function sueltas(dt) {
    var p = ME(), w = W();
    if (!p) return;
    for (var i = 0; i < M.monturas.length; i++) {
      var m = M.monturas[i];
      if (m.montada) continue;
      // si se queda atras, aparece detras de ti
      if (Math.hypot(m.x - p.x, m.z - p.z) > 30) {
        var s = sitioLibre(p.x, p.z, 2.6, 4.5);
        if (s) { m.x = s.x; m.y = s.y; m.z = s.z; m.ph = 0; }
      }
      m.g.position.set(m.x, m.y, m.z);
      m.g.rotation.y = m.yaw;
      m.ph += dt * 0.9;
      var sw2 = Math.sin(m.ph) * 0.06;
      for (var j = 0; j < m.legs.length; j++) m.legs[j].rotation.x = (j === 1 || j === 2) ? -sw2 : sw2;
    }
    // la luz del dia/noche del motor
    var luz = (w && typeof w.light === 'number') ? w.light : 1;
    for (var k = 0; k < M.monturas.length; k++) {
      var mm = M.monturas[k];
      for (var q = 0; q < mm.mats.length; q++) mm.mats[q].m.color.copy(mm.mats[q].base).multiplyScalar(luz);
    }
  }

  var ultimo = 0, ultimoBusca = 0;
  function paso() {
    var w = W(), p = ME();
    if (!w || !p) { if (btn && !M.ocultarDesde) M.ocultarDesde = performance.now(); return; }
    var ahora = performance.now();
    var dt = Math.min(0.1, (ahora - ultimo) / 1000) || 0.016;
    ultimo = ahora;
    M.listo = true;
    asegurarMonturas();
    if (M.montado && M.monturas.indexOf(M.montado) < 0) {
      M.montado = null; M.alto = 0; M.lomo = 0; quitarVel(); btnEstado = '';
    }
    if (M.montado) pegar(); else sueltas(dt);
    if (M.montado) { pintar(); return; }
    if (ahora - ultimoBusca > 150) { ultimoBusca = ahora; M.cerca = cercano(RADIO); }
    pintar();
    /* estado del caballo cerca: se avisa de vez en cuando, no en cada cuadro */
    if (ahora - ultimoAvisoDoma > 6000) {
      ultimoAvisoDoma = ahora;
      try { avisoEstado(); } catch (e) {}
    }
  }

  function cuadro() {
    requestAnimationFrame(cuadro);
    try { paso(); } catch (e) { M.error = String(e && e.stack || e); }
  }

  /* lista de monturas con su posicion, para probar desde la consola */
  function lista() {
    var p = ME();
    var out = [];
    for (var i = 0; i < M.monturas.length; i++) {
      var m = M.monturas[i];
      out.push({
        tipo: m.tipo,
        x: +m.x.toFixed(1), y: +m.y.toFixed(1), z: +m.z.toFixed(1),
        distancia: p ? +Math.hypot(m.x - p.x, m.z - p.z).toFixed(1) : null,
        montada: !!m.montada
      });
    }
    return out;
  }

  /* para el agente del personaje: cuanto subir el muñeco cuando va montado */
  function montura() {
    return M.montado ? { tipo: M.montado.tipo, subir: +(M.lomo - 0.62).toFixed(2), lomo: M.lomo } : null;
  }

  function estado() {
    var w = W(), p = ME();
    var anfitrion = true;
    try { anfitrion = w && w.amHost ? !!w.amHost() : true; } catch (e) {}
    return {
      listo: M.listo, montado: M.montado ? M.montado.tipo : null, alto: M.alto, lomo: M.lomo,
      cerca: M.cerca ? M.cerca.tipo : null,
      monturas: M.monturas.length,
      mundo: w ? w.WORLD : null,
      anfitrion: anfitrion,
      barridoMotor: (w && w.mobs ? w.mobs.length : -1),
      pos: p ? { x: +p.x.toFixed(2), y: +p.y.toFixed(2), z: +p.z.toFixed(2) } : null,
      camView: w ? w.camView : null,
      cuerpoY: (function () { var c = cuerpo(); return c ? +c.position.y.toFixed(2) : null; })(),
      monturaY: M.montado ? +M.montado.y.toFixed(2) : null,
      vx: p && isFinite(p.vx) ? +p.vx.toFixed(2) : String(p && p.vx),
      vz: p && isFinite(p.vz) ? +p.vz.toFixed(2) : String(p && p.vz),
      montadoRef: !!M.montado,
      boton: btn ? { visible: btn.style.display !== 'none', left: btn.style.left, top: btn.style.top, bottom: btn.style.bottom } : null,

      error: M.error
    };
  }

  window.addEventListener('resize', colocar);

  var espera = setInterval(function () {
    if (ME() && escena()) {
      clearInterval(espera);
      crearBoton();
      requestAnimationFrame(cuadro);
    }
  }, 400);
})();
