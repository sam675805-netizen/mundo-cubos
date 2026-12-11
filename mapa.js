/* mapa.js v2 - mapa de Mundo Cubos con funciones por mundo (estilo Free Fire).
   ------------------------------------------------------------------------
   Cambios de la v2 sobre la v1 (medidos a 360x608 y 390x844):
     - el mapa ya no queda debajo de la placa de nombre: sube a z-index 11 y el
       modal del mapa grande sube a 50 (su overlay a 51) para seguir tapando
       el HUD del juego mientras esta abierto.
     - las coordenadas pasan a una pastilla DENTRO del circulo, abajo, a todo
       el ancho interior y con la letra ajustada: 9 px a 360x608 y 10 px a
       390x844. Antes medían 56 px dentro de un interior de 50 y se salian.
     - el mapa crece a 92-104 px (antes 72) y el anillo de brujula baja a 8 px:
       el terreno pasa de 0,78 px por bloque a 2,09-2,24 con el zoom.
     - el terreno GIRA con el jugador (antes giraba el anillo sobre un mapa
       fijo, asi que la N del anillo y el norte del mapa se contradecian).
     - la ruta va al punto que el jugador esta guiando ("Guiar" del mapa
       grande) y, si no hay guia, a la ultima marca.
     - con el mapa grande abierto, el modal queda por encima del HUD del
       juego en vez de dejar pasar los chips.

   Funciones por mundo (tabla FUNCIONES, una linea por mundo):
     brujula, coords, ruta, zona (circulo que se achica), altura (vuelo).

   No modifica ningun otro archivo: se engancha a #mm, #mapov y #mapBig cuando
   existen. Estado y pruebas: window.__mapaFF.estado() / .forzarFase(n). */
(function () {
  'use strict';
  var W = window, D = document;
  if (W.__mapaFFCargado) return;
  W.__mapaFFCargado = 1;

  /* ---------------- funciones de mapa por mundo ---------------- */
  var FUNCIONES = {
    principal:     { brujula: 1, coords: 1, ruta: 1, zona: 1, altura: 0 }, // supervivencia
    islas:         { brujula: 1, coords: 1, ruta: 1, zona: 1, altura: 0 }, // aventura / BR
    fortnite:      { brujula: 1, coords: 1, ruta: 1, zona: 1, altura: 0 }, // battle royale
    plano:         { brujula: 1, coords: 1, ruta: 1, zona: 0, altura: 0 }, // construir
    dragonball:    { brujula: 1, coords: 1, ruta: 1, zona: 0, altura: 1 },
    pocoyo:        { brujula: 1, coords: 1, ruta: 1, zona: 0, altura: 0 },
    harry:         { brujula: 1, coords: 1, ruta: 1, zona: 0, altura: 1 },
    panales:       { brujula: 1, coords: 1, ruta: 1, zona: 0, altura: 0 },
    backyardigans: { brujula: 1, coords: 1, ruta: 1, zona: 0, altura: 0 },
    aviones:       { brujula: 1, coords: 1, ruta: 0, zona: 0, altura: 1 }, // vuelo
    _def:          { brujula: 1, coords: 1, ruta: 1, zona: 0, altura: 0 }
  };

  /* ---------------- configuracion ---------------- */
  var VENTANA = 64;          // bloques que abarca la ventana del minimapa (igual que index.html)
  var MUNDO = 320;           // SX y SZ del mundo
  var ZOOM = 1.42;           // se dibuja el mapa un 42% mas grande: asi el circulo
                             // queda lleno al girar y se ve mas terreno por pixel
  var CHIP = 0;              // la pastilla de coordenadas va DENTRO del circulo (abajo)
                             // y se ajusta sola: si el texto no cabe, baja la letra
  var ZONA_CENTRO = { x: 160, z: 160 };
  var ZONA_R0 = 224;
  var ZONA_FASES = [
    { espera: 150, dur: 70, hasta: 190 },
    { espera: 50, dur: 50, hasta: 130 },
    { espera: 40, dur: 40, hasta: 78 },
    { espera: 30, dur: 32, hasta: 40 },
    { espera: 25, dur: 28, hasta: 16 }
  ];

  var mm = null, ov = null, ovc = null, hud = null;
  var big = null, bigc = null;
  var geo = { size: 0, left: 0, top: 0 };
  var sel = -1, nMarcas = -1;
  var guia = null;                 // punto al que el jugador esta guiando
  var avisoEl = null, avisoT = 0, fueraEl = null;

  var zona = {
    activa: false, cx: ZONA_CENTRO.x, cz: ZONA_CENTRO.z,
    r: ZONA_R0, rIni: ZONA_R0, fase: 0,
    espera: 0, dur: 0, cerrando: false, avisada: false, terminada: false
  };

  function juego() { return W.__w || null; }
  function yo() { var g = juego(); return g && g.me ? g.me : null; }
  function marcas() { var g = juego(); return g && g.marks ? g.marks : []; }
  function mundoId() { var g = juego(); return (g && g.WORLD) || 'principal'; }

  function funciones() {
    var id = mundoId();
    var base = FUNCIONES[id] || FUNCIONES._def;
    var f = { brujula: !!base.brujula, coords: !!base.coords, ruta: !!base.ruta, zona: !!base.zona, altura: !!base.altura };
    var o = W.__mapaFFconfig;
    if (o) for (var k in o) if (f.hasOwnProperty(k)) f[k] = !!o[k];
    return f;
  }

  function rumbo(yaw) { var d = (-yaw * 180 / Math.PI) % 360; return (d + 360) % 360; }
  function cardinal(h) { return ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'][Math.round(h / 45) % 8]; }

  function redondo(c, x, y, w, h, r, fill) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  }

  /* ---------------- avisos en pantalla ---------------- */
  function avisar(txt, rojo) {
    if (!avisoEl) {
      avisoEl = D.createElement('div');
      avisoEl.id = 'mapaFFaviso';
      avisoEl.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);top:calc(max(8px,env(safe-area-inset-top)) + 78px);' +
        'background:rgba(12,16,22,.9);color:#fff;padding:8px 14px;border-radius:10px;font:800 13px system-ui,sans-serif;' +
        'z-index:8;pointer-events:none;max-width:86vw;text-align:center;display:none;border:2px solid #ffffff33';
      D.body.appendChild(avisoEl);
    }
    avisoEl.textContent = txt;
    avisoEl.style.borderColor = rojo ? '#ff5252' : '#ffffff33';
    avisoEl.style.display = 'block';
    avisoT = performance.now() + 4200;
  }

  function avisoTick() {
    if (avisoEl && avisoT && performance.now() > avisoT) { avisoEl.style.display = 'none'; avisoT = 0; }
    var fuera = zona.activa && yo() && fueraDeZona();
    if (fuera) {
      if (!fueraEl) {
        fueraEl = D.createElement('div');
        fueraEl.id = 'mapaFFfuera';
        fueraEl.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);top:calc(max(8px,env(safe-area-inset-top)) + 112px);' +
          'background:rgba(150,20,20,.92);color:#fff;padding:6px 12px;border-radius:9px;font:800 12px system-ui,sans-serif;' +
          'z-index:8;pointer-events:none;display:none;border:2px solid #ff8a8a';
        D.body.appendChild(fueraEl);
      }
      fueraEl.textContent = 'Fuera de la zona: vuelve al circulo';
      fueraEl.style.display = 'block';
    } else if (fueraEl) fueraEl.style.display = 'none';
  }

  /* ---------------- zona que se cierra ---------------- */
  function iniciarZona() {
    zona.activa = true; zona.cx = ZONA_CENTRO.x; zona.cz = ZONA_CENTRO.z;
    zona.r = ZONA_R0; zona.rIni = ZONA_R0; zona.fase = 0; zona.cerrando = false;
    zona.avisada = false; zona.terminada = false;
    zona.espera = ZONA_FASES[0].espera; zona.dur = ZONA_FASES[0].dur;
  }

  function tickZona(dt) {
    if (!zona.activa || zona.terminada) return;
    var f = ZONA_FASES[zona.fase];
    if (!f) { zona.terminada = true; return; }
    if (!zona.cerrando) {
      zona.espera -= dt;
      if (zona.espera <= 0) {
        zona.cerrando = true; zona.dur = f.dur; zona.rIni = zona.r; zona.avisada = false;
        avisar('La zona se cierra', true);
      }
      return;
    }
    zona.dur -= dt;
    var p = 1 - Math.max(0, zona.dur) / f.dur;
    zona.r = zona.rIni + (f.hasta - zona.rIni) * p;
    if (zona.dur <= 0) {
      zona.r = f.hasta;
      zona.fase++;
      zona.cerrando = false;
      var sig = ZONA_FASES[zona.fase];
      if (sig) { zona.espera = sig.espera; zona.dur = sig.dur; }
      else zona.terminada = true;
    }
  }

  function distZona() {
    var m = yo();
    if (!m) return 0;
    return Math.hypot(m.x - zona.cx, m.z - zona.cz);
  }
  function fueraDeZona() { return zona.activa && distZona() > zona.r; }

  /* ---------------- guia: el punto que el jugador manda seguir ----------------
     El indice guarda la guia en una variable suya (wpActive) que no expone.
     Se engancha su setActive para recordar el punto sin tocar su archivo. */
  function engancharGuia() {
    var g = juego();
    if (!g || typeof g.setActive !== 'function' || g.__mapaFFGuia) return;
    var orig = g.setActive;
    g.setActive = function (w) {
      guia = w && (w.x || w.x === 0) ? { n: w.n || 'Marca', x: w.x, z: w.z } : null;
      return orig.apply(this, arguments);
    };
    g.__mapaFFGuia = 1;
  }

  /* ---------------- geometria ---------------- */
  function medir() {
    var vw = W.innerWidth || 390, vh = W.innerHeight || 844;
    var size = Math.round(Math.min(vw, vh) * 0.26);
    size = Math.max(92, Math.min(104, size));
    return { size: size, left: 4, top: 4 };
  }

  function aplicarGeo() {
    var g = medir();
    var cambio = (g.size !== geo.size || g.left !== geo.left || g.top !== geo.top);
    geo = g;
    if (mm) {
      var s = mm.style;
      s.setProperty('position', 'fixed', 'important');
      s.setProperty('left', g.left + 'px', 'important');
      s.setProperty('top', g.top + 'px', 'important');
      s.setProperty('right', 'auto', 'important');
      s.setProperty('width', g.size + 'px', 'important');
      s.setProperty('height', g.size + 'px', 'important');
      s.setProperty('border-radius', '50%', 'important');
      /* sin borde: asi el canvas del overlay mide exactamente lo mismo que #mm
         y el terreno girado queda alineado al pixel. El aro se dibuja encima. */
      s.setProperty('border', '0', 'important');
      s.setProperty('background', 'rgba(6,10,16,.75)', 'important');
      s.setProperty('box-shadow', '0 2px 10px rgba(0,0,0,.55)', 'important');
      /* por encima de la placa de nombre (.mcg-barra va en z 8) */
      s.setProperty('z-index', '11', 'important');
      if (ov) {
        ov.style.left = g.left + 'px'; ov.style.top = g.top + 'px';
        ov.style.width = g.size + 'px'; ov.style.height = (g.size + CHIP) + 'px';
        ov.style.zIndex = '11';
      }
      /* el modal del mapa grande tiene que seguir por encima del mapa chico */
      var mo = D.getElementById('mapov');
      if (mo) mo.style.setProperty('z-index', '50', 'important');
    }
    colocarHud();
    if (cambio && typeof W.__padEmotes === 'function') { try { W.__padEmotes(); } catch (e) {} }
  }

  /* #hud (nombre, vida y lista) se corre a la derecha del mapa y de EMOTES */
  function colocarHud() {
    if (hud) hud.style.setProperty('left', (geo.left + geo.size + 6) + 'px', 'important');
  }

  /* el barrido de conectar.js apaga todo lo fixed que no conoce; con esta
     marca lo deja en paz (es su propio mecanismo, no tocamos su archivo). */
  function proteger(el, deseado) {
    if (!el) return;
    try {
      if (!el.__padOculto) el.__padOculto = true;
      if (el.style && el.style.getPropertyPriority('display') === 'important') el.style.setProperty('display', deseado || 'block', '');
    } catch (e) {}
  }

  function crearOverlay() {
    if (ov) return;
    ov = D.createElement('canvas');
    ov.id = 'mapaFF';
    ov.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none;z-index:11';
    D.body.appendChild(ov);
    ovc = ov.getContext('2d');
  }

  /* ---------------- minimapa ---------------- */
  function dibujarMini() {
    var m = yo();
    if (!m) return;
    var f = funciones();
    var size = geo.size, R = size / 2;
    var dpr = Math.min(2, W.devicePixelRatio || 1);
    var px = Math.round(size * dpr), ph = Math.round((size + CHIP) * dpr);
    if (ov.width !== px || ov.height !== ph) { ov.width = px; ov.height = ph; }
    var c = ovc;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, size, size + CHIP);

    var h = rumbo(m.yaw);
    var anillo = f.brujula ? Math.max(8, Math.round(size * 0.09)) : 3;
    var rin = R - anillo;

    /* ventana del mapa: la misma que usa index.html para #mm */
    var Dd = size * ZOOM;
    var sx = Math.max(0, Math.min(MUNDO - VENTANA, m.x - VENTANA / 2));
    var sz = Math.max(0, Math.min(MUNDO - VENTANA, m.z - VENTANA / 2));
    var kk = Dd / VENTANA;
    var th = m.yaw || 0, co = Math.cos(th), si = Math.sin(th);
    /* un desplazamiento en el mundo (dx,dz) cae en pantalla girado con el jugador */
    function P(x, z) {
      var dx = (x - m.x) * kk, dz = (z - m.z) * kk;
      return { x: R + dx * co - dz * si, y: R + dx * si + dz * co };
    }

    /* terreno: se dibuja girado con el jugador, recortado al circulo */
    c.save();
    c.beginPath(); c.arc(R, R, rin, 0, 6.2832); c.clip();
    c.fillStyle = '#0b1218'; c.fillRect(0, 0, size, size);
    try {
      c.translate(R, R);
      c.rotate(th);
      c.drawImage(mm, -(m.x - sx) * kk, -(m.z - sz) * kk, Dd, Dd);
    } catch (e) {}
    c.restore();

    /* zona segura: se pinta el exterior dentro del circulo */
    if (zona.activa) {
      c.save();
      c.beginPath(); c.arc(R, R, rin, 0, 6.2832); c.clip();
      var zp = P(zona.cx, zona.cz), zr = zona.r * kk;
      c.beginPath();
      c.rect(0, 0, size, size);
      c.arc(zp.x, zp.y, zr, 0, 6.2832, true);
      c.fillStyle = fueraDeZona() ? 'rgba(190,30,30,.34)' : 'rgba(40,90,200,.30)';
      c.fill();
      c.beginPath(); c.arc(zp.x, zp.y, zr, 0, 6.2832);
      c.strokeStyle = fueraDeZona() ? '#ff7b7b' : '#8fb6ff';
      c.lineWidth = 1.6; c.stroke();
      c.restore();
    }

    /* ruta al punto guiado (o a la ultima marca) */
    var ms = f.ruta ? marcas() : [];
    if (ms.length !== nMarcas) { sel = ms.length - 1; nMarcas = ms.length; }
    if (sel < 0 || sel >= ms.length) sel = ms.length - 1;
    var obj = null;
    if (guia) obj = { n: guia.n || 'Guia', x: guia.x, z: guia.z, guiado: true };
    else if (ms.length && sel >= 0) obj = { n: ms[sel].n || 'Marca', x: ms[sel].x, z: ms[sel].z, guiado: false };

    if (obj) {
      var p = P(obj.x, obj.z);
      var dx2 = p.x - R, dy2 = p.y - R, d2 = Math.hypot(dx2, dy2), max2 = rin - 5;
      if (d2 > max2 && d2 > 0) { p.x = R + dx2 / d2 * max2; p.y = R + dy2 / d2 * max2; }
      c.save();
      c.setLineDash([4, 3]);
      c.strokeStyle = obj.guiado ? 'rgba(120,235,140,.95)' : 'rgba(255,214,64,.95)';
      c.lineWidth = 2;
      c.beginPath(); c.moveTo(R, R); c.lineTo(p.x, p.y); c.stroke();
      c.restore();
      c.beginPath();
      c.arc(p.x, p.y, 4.6, 0, 6.2832);
      c.fillStyle = obj.guiado ? '#6ee08a' : '#ffd23f';
      c.fill();
      c.lineWidth = 1.3; c.strokeStyle = 'rgba(0,0,0,.75)'; c.stroke();
      var dist = Math.round(Math.hypot(obj.x + 0.5 - m.x, obj.z + 0.5 - m.z));
      c.font = '700 ' + Math.round(size * 0.1) + 'px system-ui,sans-serif';
      c.fillStyle = '#ffe9a8';
      c.textAlign = 'center';
      c.fillText(dist + 'b', p.x, p.y - 9);
    }

    /* banda de la brujula: gira con el jugador, la N dice donde esta el norte */
    if (f.brujula) {
      c.beginPath();
      c.arc(R, R, R - 1, 0, 6.2832);
      c.arc(R, R, rin, 0, 6.2832, true);
      c.fillStyle = 'rgba(8,12,18,.74)';
      c.fill();

      for (var i = 0; i < 16; i++) {
        var a = (i * 22.5 - h) * Math.PI / 180;
        var mayor = (i % 4 === 0);
        var r1 = R - 1.5, r2 = R - (mayor ? anillo * 0.5 : anillo * 0.3);
        c.beginPath();
        c.moveTo(R + Math.sin(a) * r1, R - Math.cos(a) * r1);
        c.lineTo(R + Math.sin(a) * r2, R - Math.cos(a) * r2);
        c.strokeStyle = mayor ? 'rgba(255,255,255,.85)' : 'rgba(255,255,255,.32)';
        c.lineWidth = mayor ? 1.7 : 1;
        c.stroke();
      }

      c.font = '700 ' + Math.round(size * 0.095) + 'px system-ui,-apple-system,sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      var L = [['N', 0], ['E', 90], ['S', 180], ['O', 270]];
      for (var j = 0; j < 4; j++) {
        var an = (L[j][1] - h) * Math.PI / 180, rr = R - anillo * 0.42;
        c.fillStyle = L[j][0] === 'N' ? '#ff6b6b' : 'rgba(255,255,255,.93)';
        c.fillText(L[j][0], R + Math.sin(an) * rr, R - Math.cos(an) * rr + 0.5);
      }
    }

    /* aro del mapa (antes era el borde de #mm) */
    c.beginPath(); c.arc(R, R, R - 1, 0, 6.2832);
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.stroke();

    /* fuera de la zona: aro rojo pulsante */
    if (zona.activa && fueraDeZona()) {
      var pulso = 0.55 + 0.45 * Math.sin(performance.now() / 240);
      c.beginPath(); c.arc(R, R, R - 1.5, 0, 6.2832);
      c.strokeStyle = 'rgba(255,70,70,' + pulso.toFixed(2) + ')';
      c.lineWidth = 3; c.stroke();
    }

    /* coordenadas: pastilla dentro del circulo, abajo, encogiendo la letra
       hasta que quepa (a 360x608 el interior mide 78 px y el texto 70) */
    if (f.coords) {
      var txt = f.altura
        ? 'ALT ' + Math.round(m.y) + ' X' + Math.round(m.x) + ' Z' + Math.round(m.z)
        : 'X' + Math.round(m.x) + ' Y' + Math.round(m.y) + ' Z' + Math.round(m.z);
      var maxW = 2 * rin - 8;
      var fs = size >= 100 ? 10 : 9;
      var tw = 0;
      for (;;) {
        c.font = '700 ' + fs + 'px ui-monospace,Menlo,monospace';
        tw = c.measureText(txt).width;
        if (tw <= maxW || fs <= 6) break;
        fs--;
      }
      var hh = 14;
      var by = R + rin - hh - 3;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      redondo(c, R - tw / 2 - 4, by, tw + 8, hh, 4, 'rgba(8,12,18,.78)');
      c.fillStyle = '#e9f2ff';
      c.fillText(txt, R, by + hh / 2 + 0.5);
    }
  }

  /* ---------------- mapa grande ---------------- */
  function dibujarGrande() {
    var mo = D.getElementById('mapov'), mb = D.getElementById('mapBig');
    if (!mo || !mb || mo.style.display !== 'flex') { if (big) big.style.display = 'none'; return; }
    var m = yo();
    if (!m) return;
    var f = funciones();
    if (!big) {
      big = D.createElement('canvas');
      big.id = 'mapaFFbig';
      big.style.cssText = 'position:fixed;pointer-events:none;z-index:51;display:block';
      D.body.appendChild(big);
      bigc = big.getContext('2d');
    }
    var r = mb.getBoundingClientRect();
    if (r.width < 20) { big.style.display = 'none'; return; }
    big.style.display = 'block';
    big.style.left = r.left + 'px'; big.style.top = r.top + 'px';
    big.style.width = r.width + 'px'; big.style.height = r.height + 'px';
    var dpr = Math.min(2, W.devicePixelRatio || 1);
    var px = Math.round(r.width * dpr);
    if (big.width !== px) { big.width = px; big.height = px; }
    var c = bigc;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, r.width, r.height);

    var k = r.width / MUNDO;
    function P(x, z) { return { x: (x + 0.5) * k, y: (z + 0.5) * k }; }
    var pj = P(m.x, m.z);

    if (zona.activa) {
      var zc = P(zona.cx, zona.cz);
      c.beginPath();
      c.rect(0, 0, r.width, r.height);
      c.arc(zc.x, zc.y, zona.r * k, 0, 6.2832, true);
      c.fillStyle = fueraDeZona() ? 'rgba(190,30,30,.28)' : 'rgba(40,90,200,.24)';
      c.fill();
      c.beginPath(); c.arc(zc.x, zc.y, zona.r * k, 0, 6.2832);
      c.strokeStyle = fueraDeZona() ? '#ff7b7b' : '#8fb6ff';
      c.lineWidth = 2; c.stroke();
    }

    /* jugador */
    c.beginPath(); c.arc(pj.x, pj.y, 4, 0, 6.2832);
    c.fillStyle = '#ffffff'; c.fill();
    c.lineWidth = 1.6; c.strokeStyle = '#0b0f14'; c.stroke();

    var h = rumbo(m.yaw);
    var ms = f.ruta ? marcas() : [];
    if (sel < 0 || sel >= ms.length) sel = ms.length - 1;
    var obj = null;
    if (guia) obj = { n: guia.n || 'Guia', x: guia.x, z: guia.z, guiado: true };
    else if (ms.length && sel >= 0) obj = { n: ms[sel].n || 'Marca', x: ms[sel].x, z: ms[sel].z, guiado: false };
    if (obj) {
      var pt = P(obj.x, obj.z);
      var dist = Math.hypot(obj.x + 0.5 - m.x, obj.z + 0.5 - m.z);
      c.save();
      c.setLineDash([6, 4]);
      c.strokeStyle = obj.guiado ? 'rgba(120,235,140,.95)' : 'rgba(255,214,64,.95)';
      c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(pj.x, pj.y); c.lineTo(pt.x, pt.y); c.stroke();
      c.restore();
      c.beginPath(); c.arc(pt.x, pt.y, 6, 0, 6.2832);
      c.fillStyle = 'rgba(255,210,63,.25)'; c.fill();
      c.beginPath(); c.arc(pt.x, pt.y, 4, 0, 6.2832);
      c.fillStyle = obj.guiado ? '#6ee08a' : '#ffd23f'; c.fill();
      c.lineWidth = 1.6; c.strokeStyle = '#0b0f14'; c.stroke();
      var et = Math.round(dist) + ' bloques';
      c.font = '700 11px system-ui,sans-serif';
      c.textAlign = 'center';
      var ew = c.measureText(et).width + 10;
      redondo(c, pt.x - ew / 2, pt.y + 9, ew, 15, 7, 'rgba(0,0,0,.72)');
      c.fillStyle = '#ffe9a8';
      c.fillText(et, pt.x, pt.y + 16.5);
    }

    /* panel de datos */
    var l1 = f.brujula ? ('Rumbo ' + Math.round(h) + ' grados ' + cardinal(h)) : '';
    var l2 = f.altura
      ? ('Alt ' + Math.round(m.y) + '   X ' + Math.round(m.x) + '   Z ' + Math.round(m.z))
      : ('X ' + Math.round(m.x) + '   Y ' + Math.round(m.y) + '   Z ' + Math.round(m.z));
    var l3 = '';
    if (zona.activa) {
      var falta = zona.cerrando ? Math.max(0, Math.round(zona.dur)) : Math.max(0, Math.round(zona.espera));
      l3 = zona.terminada ? ('Zona final: ' + Math.round(zona.r) + ' bloques')
        : ((zona.cerrando ? 'Zona cerrándose · ' : 'Zona se cierra en ') + falta + 's · radio ' + Math.round(zona.r));
    } else if (obj) {
      l3 = (obj.n || 'Marca') + ' · ' + Math.round(Math.hypot(obj.x + 0.5 - m.x, obj.z + 0.5 - m.z)) + ' bloques';
    } else if (f.ruta) {
      l3 = 'Toca el mapa para marcar';
    }
    var lineas = [l1, l2, l3].filter(function (x) { return x; });
    c.font = '700 11px system-ui,sans-serif';
    var wmax = 0;
    for (var i = 0; i < lineas.length; i++) wmax = Math.max(wmax, c.measureText(lineas[i]).width);
    var ph2 = 14 * lineas.length + 8;
    redondo(c, 6, 6, wmax + 14, ph2, 7, 'rgba(8,12,18,.82)');
    c.textAlign = 'left';
    c.textBaseline = 'alphabetic';
    for (var j2 = 0; j2 < lineas.length; j2++) {
      c.fillStyle = j2 === 0 ? '#ffffff' : (j2 === 1 ? '#cfe0ff' : '#ffe9a8');
      c.fillText(lineas[j2], 13, 20 + j2 * 14);
    }
  }

  /* ---------------- bucle ---------------- */
  function tick() {
    requestAnimationFrame(tick);
    var ahora = performance.now();
    var dt = Math.min(0.1, (ahora - ultimo) / 1000);
    ultimo = ahora;

    if (!mm || !D.body.contains(mm)) {
      mm = D.getElementById('mm');
      if (!mm) return;
      hud = D.getElementById('hud');
      crearOverlay();
      aplicarGeo();
    }
    if (!hud) hud = D.getElementById('hud');
    engancharGuia();
    proteger(D.getElementById('mapov'), 'none');
    proteger(ov, 'block'); proteger(big, 'none'); proteger(avisoEl, 'none'); proteger(fueraEl, 'none');
    var r = mm.getBoundingClientRect();
    if (r.width < 6) {
      if (ov) ov.style.display = 'none';
      if (big) big.style.display = 'none';
      return;
    }
    if (ov) ov.style.display = 'block';
    if (mm.style.width !== geo.size + 'px' || mm.style.left !== geo.left + 'px') aplicarGeo();
    colocarHud();

    var f = funciones();
    if (f.zona && !zona.activa && yo()) iniciarZona();
    tickZona(dt);
    avisoTick();

    try { dibujarMini(); } catch (e) {}
    try { dibujarGrande(); } catch (e) {}
  }

  var ultimo = performance.now();

  function arrancar() {
    if (!D.body) { setTimeout(arrancar, 100); return; }
    mm = D.getElementById('mm');
    if (!mm) { setTimeout(arrancar, 200); return; }
    hud = D.getElementById('hud');
    crearOverlay();
    aplicarGeo();
    engancharGuia();
    ultimo = performance.now();
    tick();
    W.addEventListener('resize', function () { aplicarGeo(); });
    W.addEventListener('orientationchange', function () { setTimeout(aplicarGeo, 250); });
  }

  /* ---------------- API para comprobar sin adivinar ---------------- */
  W.__mapaFF = {
    mundo: mundoId,
    funciones: funciones,
    estado: function () {
      var m = yo() || {};
      return {
        mundo: mundoId(), funciones: funciones(),
        jugador: { x: Math.round(m.x), y: Math.round(m.y), z: Math.round(m.z), rumbo: Math.round(rumbo(m.yaw || 0)) },
        zona: zona.activa ? {
          radio: Math.round(zona.r), centro: { x: zona.cx, z: zona.cz }, fase: zona.fase,
          cerrando: zona.cerrando, terminada: zona.terminada, fuera: fueraDeZona(),
          faltan: Math.round(zona.cerrando ? zona.dur : zona.espera)
        } : null,
        marcas: marcas().length, seleccionada: sel,
        guia: guia ? { n: guia.n, x: guia.x, z: guia.z } : null,
        mapa: geo,
        giro: { terreno: !!yo() && typeof yo().yaw === 'number', anillo: true }
      };
    },
    forzarFase: function (n) {
      if (!zona.activa) iniciarZona();
      zona.fase = Math.max(0, Math.min(ZONA_FASES.length - 1, n | 0));
      var f = ZONA_FASES[zona.fase];
      zona.r = f.hasta; zona.rIni = f.hasta; zona.cerrando = false;
      zona.espera = f.espera; zona.dur = f.dur; zona.terminada = false;
      return this.estado();
    },
    cerrarZona: function () { zona.cerrando = true; zona.rIni = zona.r; zona.dur = ZONA_FASES[zona.fase] ? ZONA_FASES[zona.fase].dur : 30; return this.estado(); }
  };

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', arrancar);
  else arrancar();
})();
