/* cuevas.js - Mundo Cubos
   Cuevas de verdad bajo el Mundo principal, con oscuridad alla abajo.

   Que hace:
   - Al entrar al mundo, abre tuneles y cavernas dentro de la piedra. Solo se
     quita piedra (y sus menas), nunca tierra, pasto, arena ni bloques de
     construccion, y siempre dejando 4 bloques de terreno encima: la superficie,
     los edificios y el agua quedan como estaban.
   - El dibujo se rehace solo: los trozos de terreno que toca la cueva se marcan
     como sucios y el motor los vuelve a construir, igual que cuando se rompe un
     bloque a mano.
   - Bajo tierra la luz del mundo baja (hasta 30%): la cueva se ve oscura y las
     antorchas siguen iluminando alrededor. A cielo abierto no cambia nada.
   - Todo es igual en cada telefono: la cueva sale de una semilla fija, no del
     azar, asi que todos los jugadores ven las mismas cuevas.

   No toca el pad, ni la barra de 9, ni los controles, ni el lobby, ni otros
   mundos. Se carga con defer desde index.html y espera a que el motor exista.
*/
(function () {
  if (window.__mcCuevasMod) return;
  window.__mcCuevasMod = 1;

  var K = 320, S = 320, C = 48, R = 16, ST = 20;   // medidas del mundo principal
  var SEMILLA = 20261213;
  var ALT = null;          // altura de cada columna (la de arriba de todo)
  var TOPE = null;         // terreno real: hasta donde llega la pila solida del fondo
  var HECHO = false;

  function juego() { try { return window.__w || null; } catch (e) { return null; } }
  function idx(x, y, z) { return (y * S + z) * K + x; }
  function rnd() { SEMILLA = (SEMILLA * 1664525 + 1013904223) | 0; return (SEMILLA >>> 0) / 4294967296; }

  // ---------- 1. abrir las cuevas ----------
  function cavar(g) {
    var P = g.world;
    if (!P || P.length !== K * C * S) return false;

    // altura de cada columna: el bloque mas alto que hay
    var V = new Int16Array(K * S);
    // y el terreno de verdad: hasta donde llega la pila solida que arranca en el
    // fondo del mundo. La copa de un arbol no cuenta como techo; si el techo se
    // mide con V, donde hay arboles la cueva queda a 1-2 bloques de la superficie.
    var T2 = new Int16Array(K * S);
    for (var z = 0; z < S; z++) {
      for (var x = 0; x < K; x++) {
        var h = 0;
        for (var y = C - 1; y >= 0; y--) { if (P[idx(x, y, z)] !== 0) { h = y; break; } }
        V[z * K + x] = h;
        var tt = -1;
        for (var yt = 0; yt < C; yt++) { if (P[idx(x, yt, z)] === 0) break; tt = yt; }
        T2[z * K + x] = tt;
      }
    }
    ALT = V;
    TOPE = T2;

    // no se cava debajo de edificios ni de las maravillas (aldea, castillo...)
    var prot = [];
    try { (g.STRUCTS || []).forEach(function (t) { if (t && typeof t[1] === 'number') prot.push([t[1], t[2], 6]); }); } catch (e) {}
    try { (g.wonders || []).forEach(function (t) { if (t && typeof t[1] === 'number') prot.push([t[1], t[2], 6]); }); } catch (e) {}
    function protegido(x, z) {
      for (var i = 0; i < prot.length; i++) {
        var p = prot[i];
        if (Math.abs(x - p[0]) <= p[2] && Math.abs(z - p[1]) <= p[2]) return true;
      }
      return false;
    }

    // ni debajo del punto de aparicion: ahi el jugador se cae al entrar
    var ax0 = 0, az0 = 0;
    try { ax0 = Math.floor(g.me.x); az0 = Math.floor(g.me.z); } catch (e) {}
    function cercaAparicion(x, z) { return Math.abs(x - ax0) <= 6 && Math.abs(z - az0) <= 6; }

    var sucios = {}, tocadas = {};
    function p0(x, y, z) {
      if (x < 2 || z < 2 || x >= K - 2 || z >= S - 2 || y < 3 || y >= C - 3) return;
      var i = idx(x, y, z), b = P[i];
      if (b !== 3 && b !== 41 && b !== 42 && b !== 56) return;   // solo piedra y menas
      if (y > T2[z * K + x] - 4) return;                         // 4 bloques de techo sobre el terreno real
      if (protegido(x, z)) return;
      if (cercaAparicion(x, z)) return;
      P[i] = 0;
      tocadas[z * K + x] = 1;
      sucios[((z >> 4) * ST) + (x >> 4)] = 1;
    }

    // tuneles: gusanos que van girando bajo la superficie
    for (var n = 0; n < 260; n++) {
      var x = 6 + rnd() * (K - 12), z = 6 + rnd() * (S - 12);
      var h0 = V[(z | 0) * K + (x | 0)] || 20;
      var ymax = Math.min(h0 - 6, 30);
      if (ymax < 5) continue;
      var y = 4 + rnd() * (ymax - 4);
      var dx = rnd() * 2 - 1, dz = rnd() * 2 - 1, dy = (rnd() * 2 - 1) * 0.4;
      var len = 40 + rnd() * 110, rad = 1.2 + rnd() * 1.6;
      for (var c = 0; c < len; c++) {
        var ri = Math.ceil(rad), bx = Math.floor(x), by = Math.floor(y), bz = Math.floor(z);
        for (var ax = -ri; ax <= ri; ax++)
          for (var ay = -ri; ay <= ri; ay++)
            for (var az = -ri; az <= ri; az++)
              if (ax * ax + ay * ay + az * az <= rad * rad) p0(bx + ax, by + ay, bz + az);
        dx += (rnd() - 0.5) * 0.7; dz += (rnd() - 0.5) * 0.7; dy += (rnd() - 0.5) * 0.35;
        var m = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1; dx /= m; dy /= m; dz /= m;
        x += dx * 1.5; y += dy * 1.5; z += dz * 1.5;
        if (x < 4 || z < 4 || x > K - 5 || z > S - 5) break;
        var hh = V[(z | 0) * K + (x | 0)];
        if (y > hh - 5) dy = -Math.abs(dy) - 0.1;
        if (y < 3.5) dy = Math.abs(dy) + 0.1;
      }
    }

    // cavernas: salas mas anchas, de vez en cuando
    for (var q = 0; q < 26; q++) {
      var cx = 12 + rnd() * (K - 24), cz = 12 + rnd() * (S - 24);
      var ch = V[(cz | 0) * K + (cx | 0)] || 20;
      if (ch < 14) continue;
      var cy = 6 + rnd() * Math.max(2, Math.min(ch - 12, 12));
      var rad2 = 3.5 + rnd() * 3.5, r2 = Math.ceil(rad2);
      for (var ax2 = -r2; ax2 <= r2; ax2++)
        for (var ay2 = -r2; ay2 <= r2; ay2++)
          for (var az2 = -r2; az2 <= r2; az2++)
            if (ax2 * ax2 + ay2 * ay2 * 1.6 + az2 * az2 <= rad2 * rad2)
              p0(Math.floor(cx) + ax2, Math.floor(cy) + ay2, Math.floor(cz) + az2);
    }

    // sellar: en cada columna que se toco, si quedo menos de 4 bloques de techo
    // (porque otro modulo movio el terreno despues), se rellena de piedra hasta la
    // altura original de esa columna. Asi la cueva no abre a la superficie.
    function sellar() {
      var P2 = juego() && juego().world;
      if (!P2 || !ALT) return 0;
      var puestas = 0;
      for (var kk in tocadas) {
        if (!tocadas.hasOwnProperty(kk)) continue;
        var cc = +kk, x3 = cc % K, z3 = (cc - x3) / K;
        var alto = ALT[cc];
        if (alto < 4) continue;
        var yc = -1, y3;
        for (y3 = alto; y3 >= 3; y3--) { if (P2[idx(x3, y3, z3)] === 0) { yc = y3; break; } }
        if (yc < 0) continue;
        for (y3 = yc + 1; y3 <= alto; y3++) {
          if (P2[idx(x3, y3, z3)] === 0) { P2[idx(x3, y3, z3)] = 3; puestas++; }
        }
        if (puestas) sucios[((z3 >> 4) * ST) + (x3 >> 4)] = 1;
      }
      return puestas;
    }
    sellar();

    // que el motor vuelva a dibujar los trozos tocados
    try {
      var d = g.MI && g.MI.dirty;
      if (d) { for (var kk in sucios) if (sucios.hasOwnProperty(kk)) d.add(+kk); }
    } catch (e) {}
    window.__mcCuevas = { listo: 1, columnas: V.length, tocadas: Object.keys(tocadas).length };
    // revisa el techo un rato mas, por si el terreno cambia despues de cavar
    var vueltas = 0;
    var reloj = setInterval(function () {
      vueltas++;
      var p2 = sellar();
      try {
        var dd = g.MI && g.MI.dirty;
        if (p2 && dd) { for (var k3 in sucios) if (sucios.hasOwnProperty(k3)) dd.add(+k3); }
      } catch (e) {}
      if (vueltas >= 10) clearInterval(reloj);
    }, 2000);
    return true;
  }

  // ---------- 2. oscuridad bajo tierra ----------
  function ponerOscuro() {
    var g = juego();
    var esc = g && g.camera && g.camera.parent;
    if (!esc) return false;
    window.__mcOsc = window.__mcOsc || { value: 1 };
    esc.traverse(function (o) {
      var m = o.material;
      if (!m || !m.onBeforeCompile || m.__mcOsc) return;
      var antes = m.onBeforeCompile;
      m.onBeforeCompile = function (t) {
        antes(t);
        try {
          t.uniforms.uOsc = window.__mcOsc;
          t.fragmentShader = 'uniform float uOsc;\n' + t.fragmentShader.replace(
            'diffuseColor.rgb*=uLight+(1.0-uLight)*vBl;',
            'diffuseColor.rgb*=uOsc*(uLight+(1.0-uLight)*vBl);');
        } catch (e) {}
      };
      m.__mcOsc = 1;
      m.needsUpdate = true;
    });
    return true;
  }

  var ultimoOscuro = 0;
  function cuadro() {
    var g = juego();
    if (g && g.me && window.__mcOsc) {
      var f = 1;
      try {
        var x = Math.floor(g.me.x), y = Math.floor(g.me.y), z = Math.floor(g.me.z);
        if (ALT && x >= 0 && z >= 0 && x < K && z < S && y > 0 && y < C - 3) {
          var h = ALT[z * K + x];
          if (h && h > y + 2 && g.get(x, y + 2, z) !== 0) {
            var d = Math.min(1, (h - y - 2) / 8);
            f = 1 - 0.28 * d;
            if (f < 0.72) f = 0.72;   // con 45% la cueva quedaba en negro absoluto
          }
        }
      } catch (e) {}
      window.__mcOsc.value = f;
      // algun material nuevo (trozos que se dibujan despues) tambien recibe la oscuridad
      var ahora = performance.now();
      if (ahora - ultimoOscuro > 3000) { ultimoOscuro = ahora; ponerOscuro(); }
    }
    requestAnimationFrame(cuadro);
  }

  // ---------- 3. arranque ----------
  function firma(P) {
    var s = 0;
    for (var i = 0; i < P.length; i += 997) s = (s * 31 + P[i]) | 0;
    return s;
  }
  var firmaPrev = 0, estable = 0, esperando = 0;
  var intentos = 0;
  function intentar() {
    var g = juego();
    if (!g || !g.world || !g.me) {
      if (++intentos < 300) setTimeout(intentar, 400);
      return;
    }
    if (!HECHO) {
      // esperar a que el terreno deje de cambiar: otros modulos lo tocan despues
      // de que exista el mundo, y cavar antes deja la cueva con menos techo
      if (g.WORLD === 'principal') {
        esperando += 250;
        var fs = firma(g.world);
        if (fs === firmaPrev) estable += 250; else estable = 0;
        firmaPrev = fs;
        if (estable < 750 && esperando < 12000) { setTimeout(intentar, 250); return; }
      }
      HECHO = true;
      if (g.WORLD === 'principal') {
        try { cavar(g); } catch (e) { try { console.warn('cuevas:', e); } catch (x) {} }
      }
    }
    ponerOscuro();
    if (!window.__mcOscListo) { window.__mcOscListo = 1; requestAnimationFrame(cuadro); }
  }
  intentar();
})();
