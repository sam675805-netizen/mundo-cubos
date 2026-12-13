/* Mundo Cubos - EL AVATAR DEL LOBBY SE MUEVE (saluda y baila)
   ------------------------------------------------------------------
   El lobby dibuja su muñeco en un canvas 2D (lobby596.js, funcion avatar()):
   rectangulos fijos, con un solo vaiven vertical de todo el cuerpo. Aqui ese
   MISMO muñeco se dibuja articulado (brazos que giran desde el hombro, piernas
   desde la cadera, torso y cabeza que se inclinan) y con un guion que arranca
   solo al abrir el lobby, como en Free Fire: saluda, baila, respira y vuelve a
   empezar. No hace falta tocar nada en la pantalla.

   Las medidas, los colores y el sitio del muñeco son los mismos de siempre:
   con la pose en cero el dibujo sale igual, rectangulo por rectangulo. Lo
   unico nuevo es que se mueve.

   Como se engancha sin tocar el lobby: avatar() pregunta primero a
   window.__personajeLobby.pinta(); si devuelve true, no dibuja su muñeco.
   Este archivo se pone ahi DESPUES de personaje-lobby.js (el que pinta el
   personaje de la biblioteca) y dibuja el muñeco de bloques articulado. El
   personaje de la biblioteca, si algun dia se usa en el lobby, se le deja a
   personaje-lobby.js tal como estaba. Si algo falla, se cae al dibujo de
   siempre: el lobby nunca se queda vacio.

   Se carga despues de personaje-lobby.js:
     <script src="avatar-lobby-anim.js?v=1"></script>
*/
(function () {
  if (window.__avatarLobbyAnim) return;
  window.__avatarLobbyAnim = 1;

  var PREV = window.__personajeLobby || null;   /* personaje-lobby.js */

  /* Guion del lobby: arranca con el saludo (se nota a los dos segundos de
     entrar), sigue el baile y termina con un respiro antes de repetir. */
  var CICLO = [
    { k: 'saludo', dur: 3.0 },
    { k: 'baile',  dur: 6.5 },
    { k: 'reposo', dur: 1.5 }
  ];
  var TOTAL = 0, i;
  for (i = 0; i < CICLO.length; i++) TOTAL += CICLO[i].dur;
  var T0 = 0;

  function ahora() {
    return (window.performance && performance.now) ? performance.now() : Date.now();
  }
  function pj() {
    try { return (window.PERSONAJE && window.PERSONAJE.leer) ? window.PERSONAJE.leer() : null; }
    catch (e) { return null; }
  }
  function pal() {
    return pj() || { piel: '#e0ac69', pelo: '#2a2118', camisa: '#2b2f3a', pantalon: '#192b3e',
                     zapatos: '#14161c', gorro: '', gafas: '' };
  }
  function osc(h, k) {
    try { if (window.PERSONAJE && window.PERSONAJE.oscuro) return window.PERSONAJE.oscuro(h, k); } catch (e) {}
    return h;
  }
  function claro(h, k) {
    try { if (window.PERSONAJE && window.PERSONAJE.claro) return window.PERSONAJE.claro(h, k); } catch (e) {}
    return h;
  }
  /* sube de 0 a 1 suave: para que el brazo entre al saludo sin dar un salto */
  function rampa(x) {
    if (x < 0) return 0;
    if (x > 1) return 1;
    return x * x * (3 - 2 * x);
  }

  /* ---------- el guion ---------- */
  var FIJO = null;          /* solo para pruebas: deja el guion en un segundo */
  function fase() {
    if (!T0) T0 = ahora();
    var t = (FIJO !== null ? FIJO : ((ahora() - T0) / 1000)) % TOTAL;
    var acc = 0;
    for (var j = 0; j < CICLO.length; j++) {
      if (t < acc + CICLO[j].dur) return { k: CICLO[j].k, s: t - acc, t: t, dur: CICLO[j].dur };
      acc += CICLO[j].dur;
    }
    return { k: CICLO[CICLO.length - 1].k, s: 0, t: t, dur: 1 };
  }

  /* ---------- la pose ----------
     Angulos en radianes. 0 = brazo o pierna colgando.
     aR/aL: brazo derecho/izquierdo. aR negativo sube el brazo derecho hacia
     afuera; aL positivo sube el izquierdo. lR/lL: piernas. */
  var CERO = { lean: 0, sway: 0, bob: 0, head: 0, aL: 0, aR: 0, lL: 0, lR: 0, mano: 0, habla: 0 };

  function poseDe(f) {
    var P = {}, k;
    for (k in CERO) P[k] = CERO[k];
    var s = f.s;

    if (f.k === 'saludo') {
      /* el brazo entra en 0.35 s, se menea y se baja al final del tramo */
      var e = rampa(s / 0.35) * rampa((f.dur - 0.45 - s) / 0.45);
      P.aR = -2.42 * e;
      P.mano = Math.sin(s * 10) * 0.34 * e;
      P.head = 0.06 * e;
      P.sway = Math.sin(s * 3) * 0.05 * e;
      P.bob = -Math.abs(Math.sin(s * 6)) * 0.014 * e;
      P.habla = e;
      P.aL = 0.12 * e;
      P.lL = 0.04 * e;
      P.lR = -0.04 * e;

    } else if (f.k === 'baile') {
      var w = s * 6.0;
      P.bob = -Math.abs(Math.sin(w)) * 0.032;
      P.sway = Math.sin(w) * 0.13;
      P.lean = Math.sin(w) * 0.055;
      P.head = Math.sin(w) * 0.12;
      P.aR = -1.35 + Math.sin(w) * 0.95;
      P.aL = 1.35 - Math.sin(w) * 0.95;
      P.lR = Math.sin(w) * 0.26;
      P.lL = -Math.sin(w) * 0.26;
      P.mano = Math.sin(w * 2) * 0.16;

    } else {
      var r = s * 2.2;
      P.bob = Math.sin(r) * 0.006;
      P.sway = Math.sin(r) * 0.04;
      P.head = Math.sin(r * 0.7) * 0.03;
      P.aL = -0.05 + Math.sin(r) * 0.03;
      P.aR = 0.05 - Math.sin(r) * 0.03;
    }
    if (f.k === 'cero' || window.__avatarLobbyPoseCero) { for (k in CERO) P[k] = CERO[k]; }
    return P;
  }

  /* ---------- muñeco de bloques, articulado ----------
     Mismas medidas que avatar() de lobby596.js:
       Hh = alto del muñeco; cabeza .175, torso .30, pierna .395;
       torso .27 de ancho, pierna .42 del torso, brazo .085 de Hh.
     Con todos los angulos en cero los rectangulos caen exactamente donde
     caian antes. */
  function dibujarBloques(c, w, h, bob, p, f) {
    p = p || pal();
    var P = poseDe(f);
    var port = h > w;
    var Hh = port ? h * 0.17 : h * 0.66;
    var feet = (port ? h * 0.71 : h * 0.885) + (bob || 0);
    var cx = w * 0.5;
    var headH = Hh * 0.175, torsoH = Hh * 0.30, legH = Hh * 0.395, hipGap = Hh * 0.025;
    var torsoW = Hh * 0.27, legW = torsoW * 0.42, armW = Hh * 0.085;
    var yHip = feet - legH;
    var oscuro = 'rgba(0,0,0,.20)';

    var hx = cx + P.sway * Hh;          /* la cadera se corre a los lados */
    var hy = yHip + P.bob * Hh;

    /* piernas: giran enteras desde la cadera, como el muñeco de Minecraft */
    [-1, 1].forEach(function (s) {
      c.save();
      c.translate(hx + s * (hipGap / 2) + s * (legW / 2), hy);
      c.rotate(s < 0 ? P.lL : P.lR);
      c.fillStyle = p.pantalon; c.fillRect(-legW / 2, 0, legW, legH);
      c.fillStyle = p.zapatos;  c.fillRect(-legW / 2, legH * 0.78, legW, legH * 0.22);
      c.fillStyle = 'rgba(255,255,255,.06)'; c.fillRect(-legW / 2, legH * 0.38, legW, legH * 0.03);
      c.fillStyle = oscuro; c.fillRect(-legW / 2 + legW * 0.7, 0, legW * 0.3, legH);
      c.restore();
    });

    /* torso, brazos y cabeza cuelgan de la cadera: si el torso se inclina,
       se van con el */
    c.save();
    c.translate(hx, hy);
    c.rotate(P.lean);

    c.fillStyle = p.camisa; c.fillRect(-torsoW / 2, -torsoH, torsoW, torsoH);
    c.fillStyle = osc(p.camisa, .45); c.fillRect(-torsoW * .12, -torsoH, torsoW * .24, torsoH);
    c.fillStyle = claro(p.camisa, .55);
    c.fillRect(-torsoW * .09, -torsoH + torsoH * .18, torsoW * .07, torsoH * .16);
    c.fillStyle = oscuro; c.fillRect(torsoW * .32, -torsoH, torsoW * .18, torsoH);

    /* brazos: manga + antebrazo, girando enteros desde el hombro.
       El giro va en la esquina de arriba pegada al torso (la coyuntura), no en
       el centro del brazo: asi el hombro no se despega del cuerpo al levantarlo. */
    [-1, 1].forEach(function (s) {
      c.save();
      c.translate(s * (torsoW / 2), -torsoH + headH * 0.06);
      c.rotate(s < 0 ? P.aL : P.aR + (s > 0 ? P.mano : 0));
      var x0 = s < 0 ? -armW : 0;
      var l1 = torsoH * 0.34, l2 = torsoH * 0.48;
      c.fillStyle = p.camisa; c.fillRect(x0, 0, armW, l1);
      c.fillStyle = p.piel;   c.fillRect(x0, l1, armW, l2);
      c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(x0 + armW * 0.65, 0, armW * 0.35, l1 + l2);
      c.restore();
    });

    /* cabeza */
    c.save();
    c.translate(0, -torsoH);
    c.rotate(P.head);
    var headW = headH * 0.92;
    c.fillStyle = p.piel; c.fillRect(-headW / 2, -headH, headW, headH);
    c.fillStyle = p.pelo;
    c.fillRect(-headW / 2, -headH, headW, headH * .26);
    c.fillRect(-headW / 2, -headH, headW * .10, headH * .50);
    c.fillStyle = osc(p.pelo, .25); c.fillRect(-headW * .34, -headH + headH * .64, headW * .68, headH * .14);
    c.fillStyle = '#fff';
    c.fillRect(-headW * .30, -headH + headH * .40, headW * .22, headH * .10);
    c.fillRect(headW * .08, -headH + headH * .40, headW * .22, headH * .10);
    c.fillStyle = '#1a1410';
    c.fillRect(-headW * .24, -headH + headH * .42, headW * .10, headH * .07);
    c.fillRect(headW * .14, -headH + headH * .42, headW * .10, headH * .07);
    c.fillStyle = p.pelo;
    c.fillRect(-headW * .32, -headH + headH * .34, headW * .24, headH * .035);
    c.fillRect(headW * .08, -headH + headH * .34, headW * .24, headH * .035);
    c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(headW * .28, -headH, headW * .22, headH);
    if (p.gorro) {
      c.fillStyle = p.gorro;
      c.fillRect(-headW * .58, -headH - headH * .16, headW * 1.16, headH * .18);
      c.fillRect(-headW * .58, -headH + headH * .02, headW * 1.30, headH * .06);
    }
    if (p.gafas) {
      c.fillStyle = p.gafas;
      c.fillRect(-headW * .34, -headH + headH * .38, headW * .28, headH * .14);
      c.fillRect(headW * .06, -headH + headH * .38, headW * .28, headH * .14);
      c.fillRect(-headW * .06, -headH + headH * .42, headW * .12, headH * .05);
    }
    c.restore();          /* cabeza */
    c.restore();          /* torso */

    /* globo del saludo: se lee aunque el muñeco salga chiquito en vertical */
    if (P.habla > 0.02) globo(c, cx + P.sway * Hh, yHip - torsoH - headH * 1.30, Hh, P.habla);
  }

  function globo(c, x, y, Hh, a) {
    var txt = '¡Hola!';
    var fs = Math.max(9, Math.round(Hh * 0.095));
    c.save();
    c.globalAlpha = Math.min(1, a);
    c.font = '900 ' + fs + 'px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    var wT = c.measureText(txt).width, pad = fs * 0.55, bh = fs * 1.5, bw = wT + pad * 2;
    var r = bh * 0.42;
    var bx = x - bw / 2, by = y - bh - fs * 0.55;
    c.fillStyle = 'rgba(255,255,255,.94)';
    c.beginPath();
    if (c.roundRect) { c.roundRect(bx, by, bw, bh, r); }
    else {
      c.moveTo(bx + r, by); c.lineTo(bx + bw - r, by); c.quadraticCurveTo(bx + bw, by, bx + bw, by + r);
      c.lineTo(bx + bw, by + bh - r); c.quadraticCurveTo(bx + bw, by + bh, bx + bw - r, by + bh);
      c.lineTo(bx + r, by + bh); c.quadraticCurveTo(bx, by + bh, bx, by + bh - r);
      c.lineTo(bx, by + r); c.quadraticCurveTo(bx, by, bx + r, by);
    }
    c.fill();
    /* piquito del globo hacia la cabeza */
    c.beginPath();
    c.moveTo(x - fs * 0.42, by + bh - 1);
    c.lineTo(x, by + bh + fs * 0.55);
    c.lineTo(x + fs * 0.42, by + bh - 1);
    c.closePath(); c.fill();
    c.fillStyle = '#111827';
    c.fillText(txt, x, by + bh / 2 + fs * 0.04);
    c.restore();
  }

  /* ---------- personaje de la biblioteca (.glb) ----------
     personaje-lobby.js ya sabe pintar el muñeco de la biblioteca cuando Sam
     elige uno (Rana, Robot, Calavera...). Ese dibujo se deja TAL CUAL: aqui
     solo se le pasa la llamada. En el lobby el juego todavia no ha cargado
     PERSONAJE ni THREE, asi que ese camino casi nunca se usa; tocarlo sin
     poder probarlo seria arriesgar el muñeco que si se ve. */

  /* ---------- lo que el lobby llama ---------- */
  function pinta(c, w, h, bob, p) {
    var cfg = pj();
    var bib = !!(cfg && cfg.personaje && cfg.personaje !== 'sam');
    if (bib) {
      try { if (PREV && PREV.pinta && PREV.pinta(c, w, h, bob, p)) return true; } catch (e) {}
    }
    try { dibujarBloques(c, w, h, bob, p, fase()); return true; } catch (e) { return false; }
  }

  window.__personajeLobby = {
    pinta: pinta,
    estado: function () {
      var f = fase();
      return { fase: f.k, s: +f.s.toFixed(2), t: +f.t.toFixed(2),
               biblioteca: !!(PREV && PREV.estado) };
    }
  };
  /* para probar: window.__avatarLobbyPoseCero = true deja la pose en cero */
  window.__avatarLobbyAnim = {
    fase: fase,
    pose: function () { return poseDe(fase()); },
    estado: function () { return window.__personajeLobby.estado(); },
    /* para pruebas: salta a un segundo del guion, o lo deja fijo */
    salta: function (seg) { FIJO = null; T0 = ahora() - seg * 1000; return fase(); },
    fija: function (seg) { FIJO = (seg === undefined || seg === null) ? null : seg; return fase(); }
  };
})();
