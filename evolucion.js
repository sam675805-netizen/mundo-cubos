/* Mundo Cubos - EL BOTON EVOLUCION TRANSFORMA AL PERSONAJE
   ------------------------------------------------------------------
   Antes el boton solo contaba: el pad pedia los aciertos
   (window.__mcImpacto), nadie los avisaba, y al elegir la mejora no habia
   con que aplicarla (window.__mcEvolucion no existia). Aqui se cierran las
   dos mitades, sin tocar el combate ni el pad:

   1. ACIERTOS. Se miran las vidas de los bichos y de los jugadores cada
      100 ms. Si a uno le baja la vida estando tu a menos de 3,2 bloques,
      cuenta como acierto y se avisa al pad, que es quien pinta la barra.
      Es solo mirar: no se cambia ninguna regla del juego.
   2. TRANSFORMACION. Al elegir una forma el personaje crece de verdad
      (con animacion de medio segundo), se le encienden un aura del color
      de la forma, un anillo en el suelo y una luz, y su cuerpo cambia de
      brillo. Al acabarse el tiempo vuelve solo a su tamano y a su color.
      - Forma que empuja: crece x1,30 y lo que se te acerque sale volando.
      - Forma enorme: crece x1,55 y dura 18 s.
      Si algo falla, se dice en claro y NO se cobra el enfriamiento.
   3. LOS DEMAS LO VEN. Se avisa por MQTT en el canal del mundo, y el
      evolucion.js de cada jugador pinta la transformacion del otro.

   Se carga con una linea al final del body, despues de modo-creativo.js:
     <script src="evolucion.js?v=1"></script>
*/
(function () {
  if (window.__mcEvolucion) return;

  var ENFRIAMIENTO = 30000;    /* lo que hay que esperar para repetir la forma */
  var ALCANCE = 3.2;           /* a cuantos bloques un golpe cuenta como tuyo */
  var RADIO_EMPUJE = 2.2;      /* a cuantos bloques empuja la forma que empuja */

  var FORMAS = {
    rebote: { c: 0x36c8ff, nombre: 'forma que empuja', escala: 1.15, ms: 12000, empuja: 6.0 },
    aturde: { c: 0xb15cff, nombre: 'forma enorme',    escala: 1.25, ms: 18000, empuja: 0 }
  };
  var FORMA_DEFECTO = { c: 0x36c8ff, nombre: 'forma nueva', escala: 1.15, ms: 12000, empuja: 0 };

  var est = {
    activa: false, desde: 0, hasta: 0, enfria: 0, opcion: '',
    forma: FORMA_DEFECTO, cuerpo: null, base: 1, piezas: [], mats: [], chip: null
  };
  var vidas = {};              /* ultima vida vista, por bicho y por jugador */
  var ultimoAviso = 0;
  var toast = null, tToast = 0;

  function W() { return window.__w || null; }
  function T3() { return window.THREE || null; }
  function escena() { var a = window.__samAvatar; return (a && a.escena) ? a.escena : null; }
  function ahora() { return performance.now(); }

  /* ---------------- 1. los aciertos ---------------- */
  function avisarAcierto(tipo) {
    var t = ahora();
    if (t - ultimoAviso < 120) return;          /* el mismo golpe no se cuenta dos veces */
    ultimoAviso = t;
    try {
      var i = window.__mcImpacto;
      if (i && typeof i._avisar === 'function') i._avisar({ tipo: tipo });
    } catch (e) {}
  }
  function vigilar() {
    var w = W();
    if (!w || !w.me || w.me.dead) return;
    var me = w.me, i, k, antes;
    var mobs = w.mobs || [];
    for (i = 0; i < mobs.length; i++) {
      var m = mobs[i];
      if (!m || typeof m.hp !== 'number') continue;
      k = 'm' + (m.id !== undefined ? m.id : i);
      antes = vidas[k];
      vidas[k] = m.hp;
      if (antes === undefined) continue;
      if (m.hp < antes - 0.4 && Math.hypot(m.x - me.x, m.z - me.z) < ALCANCE) avisarAcierto('mob');
    }
    var bots = w.bots || [];
    for (i = 0; i < bots.length; i++) {
      var b = bots[i];
      if (!b || typeof b.hp !== 'number' || b.caido) continue;
      k = 'j' + (b.id !== undefined ? b.id : i);
      antes = vidas[k];
      vidas[k] = b.hp;
      if (antes === undefined) continue;
      if (b.hp < antes - 0.4 && Math.hypot(b.x - me.x, b.z - me.z) < ALCANCE) avisarAcierto('jugador');
    }
  }

  /* ---------------- 2. el personaje ---------------- */
  /* El cuerpo del jugador es el grupo pegado a ti, visible, con las cajas del
     torso, la cabeza, los brazos y las piernas. Se descartan los grupos de
     otros jugadores y de los bots para no agrandar al vecino. */
  function cuerpoPropio() {
    var w = W(), es = escena();
    if (!w || !w.me || !es) return null;
    var me = w.me, hijos = es.children || [], i, o;
    var ajenos = [];
    try { if (w.peers && w.peers.forEach) w.peers.forEach(function (p) { if (p && p.g) ajenos.push(p.g); }); } catch (e) {}
    try { (w.bots || []).forEach(function (b) { if (b && b.g) ajenos.push(b.g); }); } catch (e) {}
    var mejor = null, mejorN = 0;
    for (i = 0; i < hijos.length; i++) {
      o = hijos[i];
      if (!o || !o.position) continue;
      if (o.isMesh || o.isPoints || o.isLight || o.isCamera || o.isSprite) continue;
      if (ajenos.indexOf(o) >= 0) continue;
      if (Math.hypot(o.position.x - me.x, o.position.z - me.z) > 0.7) continue;
      if (Math.abs(o.position.y - me.y) > 1.2) continue;
      var n = 0;
      try { o.traverse(function (q) { if (q.isMesh) n++; }); } catch (e) {}
      if (n >= 6 && n > mejorN) { mejor = o; mejorN = n; }
    }
    return mejor;
  }

  function tintar(grupo, color) {
    var T = T3();
    if (!T || !grupo) return [];
    var puestos = [], c = new T.Color(color);
    try {
      grupo.traverse(function (o) {
        if (!o.isMesh || !o.material) return;
        var ms = Array.isArray(o.material) ? o.material : [o.material];
        for (var i = 0; i < ms.length; i++) {
          var mt = ms[i];
          if (!mt || !mt.color || mt.__evBase) continue;
          mt.__evBase = mt.color.clone();
          mt.color.copy(mt.__evBase).lerp(c, 0.5);
          puestos.push(mt);
        }
      });
    } catch (e) {}
    return puestos;
  }
  function destintar(puestos) {
    for (var i = 0; i < (puestos || []).length; i++) {
      var mt = puestos[i];
      if (mt && mt.__evBase) { mt.color.copy(mt.__evBase); delete mt.__evBase; }
    }
  }

  function montarAura(color) {
    var T = T3(), es = escena();
    if (!T || !es) return;
    var c = new T.Color(color);
    var aura = new T.Mesh(
      new T.SphereGeometry(1.05, 18, 14),
      new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.22, blending: T.AdditiveBlending, depthWrite: false })
    );
    aura.name = 'evAura';
    var anillo = new T.Mesh(
      new T.RingGeometry(0.62, 0.98, 28),
      new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.7, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false })
    );
    anillo.name = 'evAnillo'; anillo.rotation.x = -Math.PI / 2;
    var luz = new T.PointLight(color, 1.1, 7);
    luz.name = 'evLuz';
    es.add(aura); es.add(anillo); es.add(luz);
    est.piezas = [aura, anillo, luz];
  }
  /* el aura cuelga de la escena, no del cuerpo: en primera persona el juego
     esconde tu cuerpo y el aura se iria con el. Se coloca cada cuadro. */
  function colocarAura() {
    var w = W();
    if (!w || !w.me) return;
    var me = w.me;
    for (var i = 0; i < est.piezas.length; i++) {
      var o = est.piezas[i];
      if (o.name === 'evAnillo') o.position.set(me.x, me.y + 0.06, me.z);
      else if (o.name === 'evLuz') o.position.set(me.x, me.y + 1.2, me.z);
      else o.position.set(me.x, me.y + 0.95, me.z);
    }
  }
  function quitarAura() {
    for (var i = 0; i < est.piezas.length; i++) {
      var o = est.piezas[i];
      try { if (o.parent) o.parent.remove(o); } catch (e) {}
    }
    est.piezas = [];
  }

  /* la forma que empuja usa el mismo empujon que da un golpe (kx, kz) */
  function empujar(me, fuerza) {
    var w = W();
    var mobs = (w && w.mobs) || [];
    for (var i = 0; i < mobs.length; i++) {
      var m = mobs[i];
      if (!m || typeof m.hp !== 'number') continue;
      var dx = m.x - me.x, dz = m.z - me.z, d = Math.hypot(dx, dz);
      if (d > RADIO_EMPUJE || d < 0.01) continue;
      if (Math.abs(m.y - me.y) > 2) continue;
      m.kx = dx / d * fuerza;
      m.kz = dz / d * fuerza;
      m.vy = Math.max(m.vy || 0, 2.5);
      m.flash = 0.2;
    }
  }

  /* ---------------- avisos en pantalla ---------------- */
  function chip(txt) {
    if (!est.chip) {
      var d = document.createElement('div');
      d.id = 'evChip';
      d.style.cssText = 'position:fixed;left:10px;top:calc(max(8px, env(safe-area-inset-top)) + 146px);' +
        'z-index:2147482000;background:rgba(0,0,0,.62);color:#fff;font:800 11px system-ui,sans-serif;' +
        'padding:4px 9px;border-radius:10px;pointer-events:none;letter-spacing:.4px;opacity:0;transition:opacity .2s';
      document.body.appendChild(d);
      est.chip = d;
    }
    est.chip.textContent = txt || '';
    est.chip.style.opacity = txt ? 1 : 0;
  }
  function decir(txt) {
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'evAviso';
      toast.style.cssText = 'position:fixed;left:50%;bottom:16%;transform:translateX(-50%);z-index:2147482001;' +
        'background:rgba(0,0,0,.78);color:#fff;font:800 12px system-ui,sans-serif;padding:6px 12px;' +
        'border-radius:12px;pointer-events:none;opacity:0;transition:opacity .15s;max-width:80vw;text-align:center';
      document.body.appendChild(toast);
    }
    toast.textContent = txt;
    toast.style.opacity = 1;
    clearTimeout(tToast);
    tToast = setTimeout(function () { toast.style.opacity = 0; }, 1600);
  }

  /* ---------------- 3. la red ---------------- */
  var cli = null, pidiendo = false;
  function prefijo() {
    var w = W(), mundo = (w && w.WORLD) || 'principal';
    return 'mundocubos-sam675805-v3' + (mundo === 'principal' ? '' : '-' + mundo);
  }
  function conectar() {
    if (cli || pidiendo) return;
    if (typeof window.mqtt === 'undefined') return;
    pidiendo = true;
    try {
      var w = W(), id = (w && w.me && w.me.id) || 'ev';
      cli = window.mqtt.connect('wss://broker.hivemq.com:8884/mqtt', {
        clientId: 'mcev_' + id + '_' + Math.random().toString(36).slice(2, 7),
        reconnectPeriod: 4000, connectTimeout: 8000, clean: true
      });
      cli.on('connect', function () { try { cli.subscribe(prefijo() + '/ev', { qos: 0 }); } catch (e) {} });
      cli.on('message', function (topico, buf) { recibir(buf ? buf.toString() : ''); });
      cli.on('error', function () {});
    } catch (e) { cli = null; pidiendo = false; }
  }
  function publicar(op, ms) {
    try {
      conectar();
      var w = W();
      if (!cli || !cli.connected) return;
      cli.publish(prefijo() + '/ev', JSON.stringify({ i: (w && w.me ? w.me.id : ''), o: op, ms: ms }), { qos: 0 });
    } catch (e) {}
  }
  function recibir(txt) {
    var d;
    try { d = JSON.parse(txt); } catch (e) { return; }
    var w = W();
    if (!w || !d || !d.i || (w.me && d.i === w.me.id)) return;
    var p = null;
    try { p = w.peers && w.peers.get ? w.peers.get(d.i) : null; } catch (e) {}
    if (!p || !p.g) return;
    var g = p.g;
    if (!d.o) {                                   /* se le acabo: vuelve a su tamano */
      try { g.scale.setScalar(p.__evBase || 1); } catch (e) {}
      destintar(p.__evMats); p.__evMats = null; p.__evBase = null;
      return;
    }
    var forma = FORMAS[d.o] || FORMA_DEFECTO;
    if (!p.__evBase) p.__evBase = g.scale.x || 1;
    try { g.scale.setScalar(p.__evBase * forma.escala); } catch (e) {}
    p.__evMats = tintar(g, forma.c);
    clearTimeout(p.__evT);
    p.__evT = setTimeout(function () {
      try { g.scale.setScalar(p.__evBase || 1); } catch (e) {}
      destintar(p.__evMats); p.__evMats = null; p.__evBase = null;
    }, Math.max(1000, (d.ms | 0) || forma.ms) + 500);
  }

  /* ---------------- la forma, paso a paso ---------------- */
  function aplicar(cuerpo, op) {
    var forma = FORMAS[op] || FORMA_DEFECTO;
    est.cuerpo = cuerpo;
    est.base = cuerpo.scale.x || 1;
    est.opcion = op;
    est.forma = forma;
    est.desde = ahora();
    est.hasta = est.desde + forma.ms;
    est.activa = true;
    est.mats = tintar(cuerpo, forma.c);
    montarAura(forma.c);
    colocarAura();
    /* en primera persona tu cuerpo esta escondido y no verias la forma:
       se pasa a tercera persona mientras dura y al final se devuelve. */
    var w = W();
    est.camAntes = (w && typeof w.camView === 'number') ? w.camView : null;
    if (est.camAntes === 0 && w && typeof w.setCamView === 'function') {
      try { w.setCamView(1); } catch (e) {}
    }
    publicar(op, forma.ms);
  }
  function deshacer() {
    var cuerpo = est.cuerpo;
    if (est.camAntes === 0) {
      try { var ww = W(); if (ww && typeof ww.setCamView === 'function') ww.setCamView(0); } catch (e) {}
    }
    est.camAntes = null;
    if (cuerpo) {
      quitarAura();
      try { cuerpo.scale.setScalar(est.base); } catch (e) {}
    }
    destintar(est.mats);
    est.mats = [];
    est.cuerpo = null;
    est.activa = false;
    chip('');
  }
  function terminar() {
    deshacer();
    est.enfria = ahora() + ENFRIAMIENTO;
    publicar('', 0);
  }

  function elegir(op) {
    op = String(op || '').toLowerCase();
    if (est.activa) { decir('Evolucion: ya estas transformado'); return false; }
    if (est.enfria > ahora()) {
      decir('Evolucion: recarga ' + Math.ceil((est.enfria - ahora()) / 1000) + ' s');
      return false;
    }
    var cuerpo = cuerpoPropio();
    if (!cuerpo) { decir('Evolucion: no encontre tu personaje, no se aplico'); return false; }
    try {
      aplicar(cuerpo, op);
    } catch (e) {
      try { deshacer(); } catch (x) {}
      decir('Evolucion: fallo al aplicarse' + (e && e.message ? ' (' + e.message + ')' : ''));
      return false;                                /* sin enfriamiento: se puede reintentar */
    }
    decir('Evolucion: ' + est.forma.nombre + ' por ' + Math.round(est.forma.ms / 1000) + ' s');
    return true;
  }

  function estado() {
    return {
      activa: est.activa,
      opcion: est.opcion,
      forma: est.forma.nombre,
      restaMs: est.activa ? Math.max(0, Math.round(est.hasta - ahora())) : 0,
      enfriaMs: Math.max(0, Math.round(est.enfria - ahora())),
      cuerpo: !!est.cuerpo,
      escala: est.cuerpo ? +est.cuerpo.scale.x.toFixed(3) : 0,
      aciertos: !!window.__mcImpacto
    };
  }

  /* ---------------- bucle ---------------- */
  var ultimoEmpuje = 0;
  function paso() {
    var t = ahora();
    if (est.activa && est.cuerpo) {
      var p = Math.min(1, (t - est.desde) / 500);
      var k = 1 + (est.forma.escala - 1) * (1 - Math.pow(1 - p, 3));
      try { est.cuerpo.scale.setScalar(est.base * k); } catch (e) {}
      var pulso = 0.5 + 0.5 * Math.sin((t - est.desde) / 170);
      colocarAura();
      var aura = est.piezas[0], anillo = est.piezas[1], luz = est.piezas[2];
      if (aura) aura.material.opacity = 0.14 + 0.16 * pulso;
      if (anillo) { anillo.rotation.z = (t - est.desde) / 900; anillo.material.opacity = 0.42 + 0.34 * pulso; }
      if (luz) luz.intensity = 0.7 + 0.7 * pulso;
      var w = W();
      if (est.forma.empuja && w && w.me && t - ultimoEmpuje > 250) {
        ultimoEmpuje = t;
        try { empujar(w.me, est.forma.empuja); } catch (e) {}
      }
      var resta = Math.max(0, est.hasta - t);
      chip('EVOLUCION ' + Math.ceil(resta / 1000) + ' s');
      if (resta <= 0) terminar();
    } else if (est.chip && est.chip.style.opacity !== '0') {
      chip('');
    }
    requestAnimationFrame(paso);
  }

  setInterval(vigilar, 100);
  requestAnimationFrame(paso);
  window.__mcEvolucion = { elegir: elegir, estado: estado, formas: FORMAS };
  window.__evolucion = window.__mcEvolucion;
})();
