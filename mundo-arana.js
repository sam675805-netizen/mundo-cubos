/* ============================================================================
   mundo-arana.js — "Ciudad Araña" para Mundo Cubos.
   Modulo aparte: NO toca index.html (solo se carga con una etiqueta <script>),
   ni mundos.js, ni pad, ni lobby, ni personaje, ni misiones, ni monturas, ni
   emotes, ni el mapa. Se registra solo al cargar, igual que mundo-fortnite.js.

   Lo que hace:
     - Ciudad vertical: manzanas de rascacielos, azoteas, calles, plazas.
     - Telarana: apuntas a un edificio, disparas, la telarana se pega y te
       columpias. Aceleras al bajar, sales volando al soltar y puedes encadenar
       otra telarana sin tocar el suelo.
     - Trepar paredes: al llegar a una pared te pegas, subes/bajas por ella y
       saltas desde ahi.
     - Su tarjeta en el selector (LISTA_MUNDOS + PORTADAS) y su mapa declarado.

   Contrato del motor que usa (index.html):
     MUNDOS.gen.arana(ctx)      genera el mundo
     MUNDOS.spawn.arana         punto de aparicion
     MUNDOS.cielo/noche.arana   colores del cielo
     window.__w.me              jugador (x,y,z,vx,vy,vz,yaw,pitch,fly,peak)
     window.__w.get(x,y,z)      lectura de bloque
     window.__w.solidBox(x,y,z,r)
     window.__w.raycast(max)    apuntado: {x,y,z} del bloque tocado
     window.__w.camera          camara (para la telarana)
     window.__joy               rueda de movimiento del pad
   ============================================================================ */
(function () {
'use strict';
var win = (typeof window !== 'undefined') ? window : {};
var M = win.MUNDOS = win.MUNDOS || {};
if (M.__aranaCargado) return;
M.__aranaCargado = 1;

var SX = 320, SZ = 320, SY = 48, SEA = 10;

/* ids de bloque del motor (TYPES de index.html) */
var B = { AIRE: 0, PASTO: 1, TIERRA: 2, PIEDRA: 3, TRONCO: 4, HOJAS: 5, ARENA: 6,
  LADRILLO: 7, CRISTAL: 8, LANA: 9, AGUA: 10, TABLON: 11, ADOQUIN: 12, LAMPARA: 13,
  NIEVE: 14, COFRE: 15, SBRICK: 19, MARMOL: 20, HORMIGON: 21, TINT: 22, TERRACOTA: 23,
  ORO: 24, MADERAOSC: 25, NEON: 26, ANTORCHA: 27, LINTERNA: 28, LUZ: 29, PUERTA: 30 };

/* ------------------------------ registro ---------------------------------- */
M.nombres = M.nombres || {}; M.cielo = M.cielo || {}; M.noche = M.noche || {};
M.clima = M.clima || {}; M.semillas = M.semillas || {}; M.spawn = M.spawn || {};
M.lugares = M.lugares || {}; M.gen = M.gen || {}; M.yaGenerado = M.yaGenerado || {};
M.mobs = M.mobs || {};

M.nombres.arana = 'Ciudad Araña';
M.cielo.arana = 0x8fb6dc;
M.noche.arana = 0x0a1226;
M.clima.arana = 'clear';
M.semillas.arana = 2024;
M.yaGenerado.arana = true;
/* sin bichos del motor: la ciudad la habitan los vigilantes de las calles */
M.mobs.arana = { suelo: [B.ADOQUIN, B.HORMIGON], pasivos: [], hostiles: [],
  aldeano: { k: 'villager', n: 'Vigilante', t: 0x6a86b8 } };

/* --------------------------- ruido determinista ---------------------------- */
function sh(x, z, s) {
  var h = (x * 374761393 + z * 668265263 + s * 1442695041) | 0;
  h = (h ^ (h >>> 13)) * 1274126177 | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
function entre(x, z, s, a, b) { return a + sh(x, z, s) * (b - a); }
function ent(x, z, s, a, b) { return a + Math.floor(sh(x, z, s) * (b - a + 1)); }

/* ------------------------------ la ciudad --------------------------------- */
/* manzanas de 17x17 separadas por calles de 9; 12x12 manzanas = 312 + margen */
var CALLE = 9, MANZANA = 17, CELDA = 26, OFF = 4, NMAN = 12;
var CITY = { torre: null, plazas: [], calles: [], techoMax: 0, roofs: [] };

var ESTILO = [
  { muro: B.HORMIGON, ven: B.CRISTAL, banda: B.NEON, denso: 1 },   /* torre de cristal */
  { muro: B.LADRILLO, ven: B.TINT, banda: 0, denso: 0 },            /* ladrillo clasico */
  { muro: B.MARMOL, ven: B.CRISTAL, banda: B.ORO, denso: 0 },       /* banco de marmol */
  { muro: B.SBRICK, ven: B.CRISTAL, banda: 0, denso: 0 },           /* piedra gris */
  { muro: B.TERRACOTA, ven: B.CRISTAL, banda: B.LANA, denso: 0 },   /* bajo de terracota */
  { muro: B.HORMIGON, ven: B.TINT, banda: B.ORO, denso: 1 },        /* oficinas */
  { muro: B.LADRILLO, ven: B.CRISTAL, banda: B.NEON, denso: 1 },    /* art deco */
  { muro: B.PIEDRA, ven: B.TINT, banda: 0, denso: 0 }               /* piedra vieja */
];

M.gen.arana = function (ctx) {
  var world = ctx.world, hm = ctx.heightMap;
  var SXc = ctx.SX || SX, SYc = ctx.SY || SY, SZc = ctx.SZ || SZ;
  var IDX = ctx.idx || function (x, y, z) { return (y * SZ + z) * SX + x; };
  var sd = 2024, x, y, z, i, j;

  function set(px, py, pz, t) {
    if (px < 0 || px >= SXc || pz < 0 || pz >= SZc || py < 0 || py >= SYc) return;
    world[IDX(px, py, pz)] = t;
  }
  function leer(px, py, pz) {
    if (px < 0 || px >= SXc || pz < 0 || pz >= SZc || py < 0 || py >= SYc) return -1;
    return world[IDX(px, py, pz)];
  }
  function caja(x0, y0, z0, x1, y1, z1, t) {
    for (var yy = y0; yy <= y1; yy++) for (var zz = z0; zz <= z1; zz++)
      for (var xx = x0; xx <= x1; xx++) set(xx, yy, zz, t);
  }
  function esCalle(px, pz) {
    var ax = px - OFF, az = pz - OFF;
    if (ax < 0 || az < 0) return true;
    var mx = ax % CELDA, mz = az % CELDA;
    if (ax >= CELDA * NMAN || az >= CELDA * NMAN) return true;
    return mx < CALLE || mz < CALLE;
  }

  /* ---- 1. suelo: losa de piedra y calzada ---- */
  for (z = 0; z < SZc; z++) for (x = 0; x < SXc; x++) {
    for (y = 0; y < SEA; y++) set(x, y, z, y >= SEA - 3 ? B.HORMIGON : B.PIEDRA);
    set(x, SEA, z, esCalle(x, z) ? B.HORMIGON : B.ADOQUIN);
    hm[z * SXc + x] = SEA;
  }

  /* ---- 2. aceras, lineas y pasos de cebra ---- */
  for (z = OFF; z < OFF + CELDA * NMAN; z++) for (x = OFF; x < OFF + CELDA * NMAN; x++) {
    var ax = (x - OFF) % CELDA, az = (z - OFF) % CELDA;
    var enCalleX = ax < CALLE, enCalleZ = az < CALLE;
    if (enCalleX && enCalleZ) continue;                       /* cruce */
    if (enCalleX) {                                           /* calle norte-sur */
      if (ax === 1 || ax === CALLE - 2) set(x, SEA, z, B.ADOQUIN);        /* acera */
      else if (ax === 4 && (z % 6 < 3)) set(x, SEA, z, B.LANA);           /* eje */
    } else if (enCalleZ) {
      if (az === 1 || az === CALLE - 2) set(x, SEA, z, B.ADOQUIN);
      else if (az === 4 && (x % 6 < 3)) set(x, SEA, z, B.LANA);
    }
  }
  /* pasos de cebra en cada esquina de manzana */
  for (i = 0; i < NMAN; i++) for (j = 0; j < NMAN; j++) {
    var cx = OFF + i * CELDA, cz = OFF + j * CELDA;
    for (var k = 0; k < 4; k++) {
      for (var q = 1; q < CALLE - 1; q += 2) {
        set(cx + q, SEA, cz - 2, B.LANA); set(cx + q, SEA, cz - 3, B.LANA);
        set(cx + q, SEA, cz + CELDA + 1, B.LANA); set(cx + q, SEA, cz + CELDA + 2, B.LANA);
        set(cx - 2, SEA, cz + q, B.LANA); set(cx - 3, SEA, cz + q, B.LANA);
        set(cx + CELDA + 1, SEA, cz + q, B.LANA); set(cx + CELDA + 2, SEA, cz + q, B.LANA);
      }
    }
  }

  /* ---- 3. un edificio ---- */
  function edificio(x0, z0, w, d, alto, est, sem) {
    var E = ESTILO[est % ESTILO.length], base = SEA + 1;
    var y2, xx, zz, borde;
    /* cuerpo hueco: solo fachada y techo (asi la ciudad pesa menos) */
    for (y2 = base; y2 <= alto; y2++) {
      for (xx = x0; xx < x0 + w; xx++) for (zz = z0; zz < z0 + d; zz++) {
        borde = (xx === x0 || xx === x0 + w - 1 || zz === z0 || zz === z0 + d - 1);
        if (y2 === alto) { set(xx, y2, zz, E.muro); continue; }
        if (!borde) continue;
        var dy = y2 - base, t = E.muro;
        var esq = (xx === x0 || xx === x0 + w - 1) && (zz === z0 || zz === z0 + d - 1);
        if (esq) { set(xx, y2, zz, E.muro); continue; }          /* pilastra de esquina */
        if (E.denso) {
          if (E.ven && (xx % 3 !== 0 && zz % 3 !== 0)) t = E.ven;
        } else if (E.ven && (dy % 4 === 1 || dy % 4 === 2) && ((xx + zz) % 3 !== 0)) t = E.ven;
        if (E.banda && dy > 0 && dy % 9 === 0) t = E.banda;
        set(xx, y2, zz, t);
      }
    }
    /* banda decorativa al pie y bajo el techo, a ras de fachada (sin voladizo:
       un voladizo corta la trepada y el columpio en las calles estrechas) */
    for (xx = x0; xx < x0 + w; xx++) {
      set(xx, base + 3, z0, E.banda || E.muro); set(xx, base + 3, z0 + d - 1, E.banda || E.muro);
      set(xx, alto - 1, z0, E.banda || E.muro); set(xx, alto - 1, z0 + d - 1, E.banda || E.muro);
    }
    for (zz = z0; zz < z0 + d; zz++) {
      set(x0, base + 3, zz, E.banda || E.muro); set(x0 + w - 1, base + 3, zz, E.banda || E.muro);
      set(x0, alto - 1, zz, E.banda || E.muro); set(x0 + w - 1, alto - 1, zz, E.banda || E.muro);
    }
    /* planta baja: puerta y toldo hacia la calle */
    var pz = z0 + (d >> 1), px = x0 + (w >> 1);
    if (leer(px, base, z0 - 1) === B.AIRE || z0 - 1 < 0) {
      set(px, base, z0, B.PUERTA); set(px, base + 1, z0, B.PUERTA);
      set(px - 1, base + 2, z0 - 1, B.NEON); set(px + 1, base + 2, z0 - 1, B.NEON);
    } else {
      set(x0, base, pz, B.PUERTA); set(x0, base + 1, pz, B.PUERTA);
      set(x0 - 1, base + 2, pz - 1, B.NEON); set(x0 - 1, base + 2, pz + 1, B.NEON);
    }
    /* remate: peto de azotea */
    for (xx = x0; xx < x0 + w; xx++) { set(xx, alto + 1, z0, E.muro); set(xx, alto + 1, z0 + d - 1, E.muro); }
    for (zz = z0; zz < z0 + d; zz++) { set(x0, alto + 1, zz, E.muro); set(x0 + w - 1, alto + 1, zz, E.muro); }

    /* escalon: torres altas se estrechan arriba */
    var techo = alto;
    if (alto - base > 22 && w >= 9 && d >= 9 && sh(x0, z0, sem + 5) > 0.45) {
      var w2 = Math.max(5, w - 4), d2 = Math.max(5, d - 4);
      var x2 = x0 + ((w - w2) >> 1), z2 = z0 + ((d - d2) >> 1);
      var alto2 = Math.min(SYc - 5, alto + 5 + Math.floor(sh(x0, z0, sem + 6) * 5));
      for (y2 = alto + 1; y2 <= alto2; y2++) {
        for (xx = x2; xx < x2 + w2; xx++) for (zz = z2; zz < z2 + d2; zz++) {
          borde = (xx === x2 || xx === x2 + w2 - 1 || zz === z2 || zz === z2 + d2 - 1);
          if (y2 === alto2) { set(xx, y2, zz, E.muro); continue; }
          if (!borde) continue;
          var dy2 = y2 - alto, t2 = E.muro;
          if (E.ven && (dy2 % 3 === 1) && ((xx + zz) % 3 !== 0)) t2 = E.ven;
          set(xx, y2, zz, t2);
        }
      }
      for (xx = x2; xx < x2 + w2; xx++) { set(xx, alto2 + 1, z2, E.muro); set(xx, alto2 + 1, z2 + d2 - 1, E.muro); }
      for (zz = z2; zz < z2 + d2; zz++) { set(x2, alto2 + 1, zz, E.muro); set(x2 + w2 - 1, alto2 + 1, zz, E.muro); }
      techo = alto2;
      x0 = x2; z0 = z2; w = w2; d = d2;
    }

    /* azotea: antena, tanque, valla o helipuerto */
    var cx = x0 + (w >> 1), cz = z0 + (d >> 1), r = sh(x0, z0, sem + 11);
    var t3;
    if (r < 0.34) {                                   /* antena */
      var ap = 3 + Math.floor(sh(x0, z0, sem + 12) * 5);
      for (var q1 = 1; q1 <= ap; q1++) set(cx, techo + 1 + q1, cz, q1 === ap ? B.LUZ : B.MADERAOSC);
      set(cx, techo + 1, cz, B.MADERAOSC);
      set(cx + 1, techo + ap, cz, B.NEON); set(cx - 1, techo + ap, cz, B.NEON);
    } else if (r < 0.55) {                            /* tanque de agua */
      for (y2 = techo + 1; y2 <= techo + 3; y2++)
        for (xx = cx - 1; xx <= cx + 1; xx++) for (zz = cz - 1; zz <= cz + 1; zz++)
          set(xx, y2, zz, (xx === cx && zz === cz) ? B.AIRE : B.MADERAOSC);
      set(cx, techo + 4, cz, B.MADERAOSC);
    } else if (r < 0.75) {                            /* valla publicitaria */
      var al = Math.min(techo + 5, SYc - 2);
      for (xx = x0 + 1; xx < x0 + w - 1; xx++) for (y2 = techo + 2; y2 <= al; y2++)
        set(xx, y2, cz, ((xx + y2) % 3 === 0) ? B.NEON : B.LANA);
      set(x0 + 1, techo + 1, cz, B.MADERAOSC); set(x0 + w - 2, techo + 1, cz, B.MADERAOSC);
    } else if (w >= 9 && d >= 9) {                    /* helipuerto */
      for (xx = x0 + 1; xx < x0 + w - 1; xx++) for (zz = z0 + 1; zz < z0 + d - 1; zz++)
        if (Math.abs(xx - cx) + Math.abs(zz - cz) <= Math.min(w, d) / 2 - 1) set(xx, techo, zz, B.ADOQUIN);
      for (xx = cx - 1; xx <= cx + 1; xx++) set(xx, techo, cz, B.LANA);
      set(cx, techo, cz - 1, B.LANA); set(cx, techo, cz + 1, B.LANA);
      set(cx, techo + 1, cz, B.LUZ);
    }
    /* cajas de aire acondicionado */
    t3 = techo + 1;
    for (var q2 = 0; q2 < 3; q2++) {
      var ax2 = x0 + 1 + Math.floor(sh(x0 + q2, z0, sem + 20) * Math.max(1, w - 3));
      var az2 = z0 + 1 + Math.floor(sh(x0, z0 + q2, sem + 21) * Math.max(1, d - 3));
      if (ax2 === cx && az2 === cz) continue;
      set(ax2, t3, az2, B.HORMIGON); set(ax2 + 1, t3, az2, B.HORMIGON);
    }
    if (techo > CITY.techoMax) CITY.techoMax = techo;
    CITY.roofs.push({ x0: x0, z0: z0, w: w, d: d, techo: techo });
    return techo;
  }

  /* ---- 4. manzanas ---- */
  var r = sh(3, 7, sd);
  var plazaA = [2 + Math.floor(sh(11, 4, sd) * 8), 2 + Math.floor(sh(13, 9, sd) * 8)];
  var plazaB = [2 + Math.floor(sh(21, 5, sd) * 8), 2 + Math.floor(sh(23, 8, sd) * 8)];
  var torreCel = [6, 6];

  for (j = 0; j < NMAN; j++) for (i = 0; i < NMAN; i++) {
    var bx = OFF + i * CELDA + CALLE, bz = OFF + j * CELDA + CALLE;
    var esPlaza = (i === plazaA[0] && j === plazaA[1]) || (i === plazaB[0] && j === plazaB[1]);
    var esTorre = (i === torreCel[0] && j === torreCel[1]);
    var sx2 = i * 31 + 7, sz2 = j * 17 + 3;

    if (esPlaza) { plaza(bx, bz, sx2); continue; }
    if (esTorre) {
      var th = 40;
      var tt = edificio(bx + 1, bz + 1, 15, 15, th, 0, sx2);
      for (var sp = 1; sp <= 4; sp++) set(bx + 8, tt + sp, bz + 8, sp === 4 ? B.LUZ : B.NEON);
      CITY.torre = [bx + 8, tt + 4, bz + 8];
      if (ctx.wonders) ctx.wonders.push(['Torre Arana', bx + 8, bz + 8]);
      continue;
    }

    var tipo = sh(sx2, sz2, sd + 1);
    var hBase = ent(sx2, sz2, sd + 2, 14, 30);
    if (sh(sx2, sz2, sd + 3) > 0.78) hBase += 8;

    if (tipo < 0.30) {
      /* una torre que ocupa la manzana */
      var an = 13 + (sh(sx2, sz2, sd + 4) > 0.5 ? 2 : 0);
      edificio(bx + ((MANZANA - an) >> 1), bz + ((MANZANA - an) >> 1), an, an,
        hBase, Math.floor(sh(sx2, sz2, sd + 5) * 6), sx2);
    } else if (tipo < 0.68) {
      /* dos edificios pegados */
      var hA = hBase, hB = hBase + ent(sx2, sz2, sd + 6, -6, 10);
      var est1 = Math.floor(sh(sx2, sz2, sd + 7) * 6), est2 = Math.floor(sh(sx2, sz2, sd + 8) * 6);
      edificio(bx, bz, 7, MANZANA, Math.max(12, hA), est1, sx2 + 1);
      edificio(bx + 10, bz, 7, MANZANA, Math.max(12, hB), est2, sx2 + 2);
    } else {
      /* cuatro lotes */
      var hs = [hBase, hBase - 4, hBase + 3, hBase - 7];
      var kk = 0;
      for (var a2 = 0; a2 < 2; a2++) for (var b2 = 0; b2 < 2; b2++) {
        var hh = Math.max(11, hs[kk] + ent(sx2 + kk, sz2, sd + 9, -3, 5));
        edificio(bx + a2 * 9, bz + b2 * 9, 8, 8, hh,
          Math.floor(sh(sx2 + kk, sz2, sd + 10) * 6), sx2 + kk);
        kk++;
      }
    }
  }

  /* plaza con arboles, fuente y bancos */
  function plaza(px0, pz0, sem) {
    var cx = px0 + 8, cz = pz0 + 8, xx, zz, yy;
    for (xx = px0; xx < px0 + MANZANA; xx++) for (zz = pz0; zz < pz0 + MANZANA; zz++) {
      var d2 = Math.hypot(xx - cx, zz - cz);
      if (d2 < 4.2) { set(xx, SEA, zz, B.AGUA); set(xx, SEA - 1, zz, B.MARMOL); set(xx, SEA + 1, zz, B.AIRE); }
      else if (d2 < 4.8) { set(xx, SEA, zz, B.MARMOL); set(xx, SEA + 1, zz, B.MARMOL); }
      else set(xx, SEA, zz, B.PASTO);
    }
    for (yy = SEA + 1; yy <= SEA + 3; yy++) set(cx, yy, cz, B.MARMOL);
    set(cx, SEA + 4, cz, B.AGUA);
    for (var t = 0; t < 5; t++) {
      var a = t * 1.2566 + 0.4, rr = 6.2;
      var tx = Math.round(cx + Math.cos(a) * rr), tz = Math.round(cz + Math.sin(a) * rr);
      if (tx < 1 || tz < 1 || tx >= SXc - 1 || tz >= SZc - 1) continue;
      var alt = 3 + Math.floor(sh(tx, tz, sem) * 2);
      for (var hh2 = 1; hh2 <= alt; hh2++) set(tx, SEA + hh2, tz, B.TRONCO);
      for (var dx = -2; dx <= 2; dx++) for (var dz = -2; dz <= 2; dz++)
        for (var dy = 0; dy <= 1; dy++) {
          if (Math.abs(dx) === 2 && Math.abs(dz) === 2 && dy === 0) continue;
          set(tx + dx, SEA + alt + dy, tz + dz, B.HOJAS);
        }
    }
    for (var b3 = 0; b3 < 4; b3++) {
      var bx2 = px0 + 2 + b3 * 4, bz2 = pz0 + 1;
      set(bx2, SEA + 1, bz2, B.TABLON); set(bx2 + 1, SEA + 1, bz2, B.TABLON);
    }
    set(cx + 5, SEA + 1, cz + 5, B.MADERAOSC); set(cx + 5, SEA + 2, cz + 5, B.MADERAOSC);
    set(cx + 5, SEA + 3, cz + 5, B.LUZ);
    CITY.plazas.push([cx, cz]);
    if (ctx.wonders) ctx.wonders.push(['Plaza de la ciudad', cx, cz]);
  }

  /* ---- 5. farolas en las esquinas ---- */
  for (j = 0; j <= NMAN; j++) for (i = 0; i <= NMAN; i++) {
    if ((i + j) % 2) continue;
    var fx = OFF + i * CELDA - 2, fz = OFF + j * CELDA - 2;
    if (fx < 2 || fz < 2 || fx >= SXc - 2 || fz >= SZc - 2) continue;
    set(fx, SEA + 1, fz, B.MADERAOSC); set(fx, SEA + 2, fz, B.MADERAOSC);
    set(fx, SEA + 3, fz, B.MADERAOSC); set(fx, SEA + 4, fz, B.LUZ);
  }

  /* ---- 5b. coches aparcados en las calles ---- */
  var COCHES = [B.LANA, B.TERRACOTA, B.TINT, B.NEON, B.ORO, B.CRISTAL];
  for (j = 0; j < NMAN; j++) for (i = 0; i < NMAN; i++) {
    for (var cc = 0; cc < 3; cc++) {
      if (sh(i * 13 + cc, j * 7, 91) > 0.42) continue;
      var vertical = sh(i * 5 + cc, j * 3, 92) > 0.5;
      var cx2 = OFF + i * CELDA + (vertical ? (sh(i, j + cc, 93) > 0.5 ? 2 : CALLE - 3) : 2 + Math.floor(sh(i, j + cc, 94) * (CALLE - 5)));
      var cz2 = OFF + j * CELDA + (vertical ? 3 + Math.floor(sh(i + cc, j, 95) * (CELDA - 8)) : (sh(i, j + cc, 96) > 0.5 ? 2 : CELDA - 4));
      if (cx2 < 2 || cz2 < 2 || cx2 >= SXc - 3 || cz2 >= SZc - 3) continue;
      var col = COCHES[Math.floor(sh(cx2, cz2, 97) * COCHES.length)];
      if (vertical) {
        set(cx2, SEA + 1, cz2, col); set(cx2, SEA + 1, cz2 + 1, col); set(cx2, SEA + 1, cz2 + 2, col);
        set(cx2, SEA + 2, cz2 + 1, B.CRISTAL);
      } else {
        set(cx2, SEA + 1, cz2, col); set(cx2 + 1, SEA + 1, cz2, col); set(cx2 + 2, SEA + 1, cz2, col);
        set(cx2 + 1, SEA + 2, cz2, B.CRISTAL);
      }
    }
  }

  /* ---- 5c. puentes entre torres, a media altura ---- */
  for (j = 1; j < NMAN - 1; j++) for (i = 1; i < NMAN - 1; i++) {
    if (sh(i * 17, j * 23, 61) < 0.62) continue;
    var hy = 22 + Math.floor(sh(i, j, 62) * 10);
    var bx0 = OFF + i * CELDA + CALLE, bz0 = OFF + j * CELDA + CALLE;
    var alto = hy;
    if (sh(i, j, 63) > 0.5) {
      /* puente hacia la manzana de al lado en x */
      var x1 = bx0 + MANZANA, x2 = x1 + CALLE;
      var paso1 = true;
      for (var px2 = x1; px2 < x2; px2++) for (var yy3 = alto; yy3 <= alto + 2; yy3++)
        if (leer(px2, yy3, bz0 + 8)) paso1 = false;
      if (paso1) {
        for (var px3 = x1; px3 < x2; px3++) {
          for (var yy4 = alto; yy4 <= alto + 2; yy4++) {
            set(px3, yy4, bz0 + 7, yy4 === alto + 2 ? B.HORMIGON : B.CRISTAL);
            set(px3, yy4, bz0 + 8, yy4 === alto + 2 ? B.HORMIGON : B.AIRE);
            set(px3, yy4, bz0 + 9, yy4 === alto + 2 ? B.HORMIGON : B.CRISTAL);
          }
          set(px3, alto, bz0 + 8, B.HORMIGON);
        }
      }
    } else {
      var z1 = bz0 + MANZANA, z2 = z1 + CALLE;
      var paso2 = true;
      for (var pz2 = z1; pz2 < z2; pz2++) for (var yy5 = alto; yy5 <= alto + 2; yy5++)
        if (leer(bx0 + 8, yy5, pz2)) paso2 = false;
      if (paso2) {
        for (var pz3 = z1; pz3 < z2; pz3++) {
          for (var yy6 = alto; yy6 <= alto + 2; yy6++) {
            set(bx0 + 7, yy6, pz3, yy6 === alto + 2 ? B.HORMIGON : B.CRISTAL);
            set(bx0 + 8, yy6, pz3, yy6 === alto + 2 ? B.HORMIGON : B.AIRE);
            set(bx0 + 9, yy6, pz3, yy6 === alto + 2 ? B.HORMIGON : B.CRISTAL);
          }
          set(bx0 + 8, alto, pz3, B.HORMIGON);
        }
      }
    }
  }

  /* ---- 6. aparicion: azotea amplia y despejada, mirando a la ciudad ---- */
  function huecoLibre(x0, y0, z0, w, h, d) {
    for (var yy = y0; yy < y0 + h; yy++)
      for (var zz = z0; zz < z0 + d; zz++)
        for (var xx = x0; xx < x0 + w; xx++) {
          var b2 = leer(xx, yy, zz);
          if (b2 !== 0 && b2 !== B.AGUA) return false;
        }
    return true;
  }
  var mejor = null, mejorP = -1e9;
  for (var ri = 0; ri < CITY.roofs.length; ri++) {
    var rf = CITY.roofs[ri];
    if (rf.w < 11 || rf.d < 11) continue;
    if (rf.techo < 24 || rf.techo > 40) continue;
    var rx = rf.x0 + (rf.w >> 1), rz = rf.z0 + (rf.d >> 1);
    if (!huecoLibre(rx - 2, rf.techo + 1, rz - 2, 5, 3, 5)) continue;
    if (rx < 20 || rz < 20 || rx > SXc - 20 || rz > SZc - 20) continue;
    var pt = rf.techo * 1.4 - Math.hypot(rx - 160, rz - 160) * 0.10;
    if (pt > mejorP) { mejorP = pt; mejor = [rx, rf.techo, rz]; }
  }
  if (!mejor) {
    for (var rj = 0; rj < CITY.roofs.length; rj++) {
      var r2 = CITY.roofs[rj];
      var cx3 = r2.x0 + (r2.w >> 1), cz3 = r2.z0 + (r2.d >> 1);
      if (!huecoLibre(cx3 - 1, r2.techo + 1, cz3 - 1, 3, 3, 3)) continue;
      if (r2.techo > mejorP) { mejorP = r2.techo; mejor = [cx3, r2.techo, cz3]; }
    }
  }
  if (!mejor) mejor = [160, 30, 160];
  M.spawn.arana = [mejor[0], mejor[2]];
  CITY.spawn = mejor;

  /* la direccion con mas ciudad a la vista desde esa azotea */
  var vista = 0, mejorVista = -1;
  for (var a3 = 0; a3 < 48; a3++) {
    var ya = a3 * Math.PI / 24;
    var dx3 = -Math.sin(ya), dz3 = -Math.cos(ya), dist = 0, tope = 0;
    while (dist < 70 && tope === 0) {
      dist += 1.2;
      var sx3 = Math.floor(mejor[0] + dx3 * dist), sz3 = Math.floor(mejor[2] + dz3 * dist);
      if (sx3 < 1 || sz3 < 1 || sx3 > SXc - 2 || sz3 > SZc - 2) { dist = 0; break; }
      for (var sy3 = mejor[1] + 1; sy3 <= mejor[1] + 7; sy3++) {
        var b3 = leer(sx3, sy3, sz3);
        if (b3 !== 0 && b3 !== B.AGUA) { tope = 1; break; }
      }
    }
    var haciaCentro = Math.abs(Math.atan2(Math.sin(ya - Math.atan2(mejor[0] - 160, mejor[2] - 160)),
      Math.cos(ya - Math.atan2(mejor[0] - 160, mejor[2] - 160))));
    var punt = Math.min(dist, 55) - haciaCentro * 6;
    if (punt > mejorVista) { mejorVista = punt; vista = ya; }
  }
  CITY.vista = vista;
  CITY.vistaDist = mejorVista;
  M.lugares.arana = { centro: [160, 160], plaza: CITY.plazas[0] || [160, 160],
    torre: CITY.torre ? [CITY.torre[0], CITY.torre[2]] : [160, 160],
    azotea: [mejor[0], mejor[2]], vista: +vista.toFixed(3) };

  /* altura del mapa: la punta de cada columna */
  for (z = 0; z < SZc; z++) for (x = 0; x < SXc; x++) {
    var hh3 = SEA;
    for (y = SYc - 1; y > SEA; y--) { var bb = world[IDX(x, y, z)]; if (bb !== 0 && bb !== B.AGUA) { hh3 = y; break; } }
    hm[z * SXc + x] = hh3;
  }
  M._aranaCiudad = CITY;
  return true;
};
/* ============================================================================
   parte 2: telarana, paredes y HUD de "Ciudad Arana"
   ============================================================================ */

/* ------------------------------ estado ------------------------------------ */
var W = null;
var RT = { listo: 0, ultimo: 0, modo: 'suelo', t: 0, aviso: 0, fps: 0 };
var P = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 };   /* posicion autoritativa */
var RED = { activa: 0, ax: 0, ay: 0, az: 0, largo: 0, t: 0 };
var PARED = { pegada: 0, nx: 0, nz: 0, lado: '' };
var K = {};                                            /* teclas que veo yo */
var G = 26;                                            /* gravedad del motor */
var MAXLARGO = 62;
var VUELO = { t: 0 };

/* ------------------------------ utilidades -------------------------------- */
function me() { return W && W.me; }
function num(v, d) { return (typeof v === 'number' && isFinite(v)) ? v : d; }
function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

function choque(x, y, z) {
  try { return W.solidBox(x, y + 0.05, z, 0.3) || W.solidBox(x, y + 1.0, z, 0.3); }
  catch (e) { return false; }
}
function choqueCol(x, y, z) {
  return bloque(x, y + 0.1, z) !== 0 || bloque(x, y + 1.0, z) !== 0 || bloque(x, y + 1.75, z) !== 0;
}
function bloque(x, y, z) {
  try { return W.get(Math.floor(x), Math.floor(y), Math.floor(z)) | 0; } catch (e) { return 0; }
}
function inputDir() {
  var m = me(), j = win.__joy || { x: 0, y: 0 };
  var fx = 0, fz = 0;
  if (K.KeyW || K.ArrowUp) fz -= 1;
  if (K.KeyS || K.ArrowDown) fz += 1;
  if (K.KeyA || K.ArrowLeft) fx -= 1;
  if (K.KeyD || K.ArrowRight) fx += 1;
  fx += num(j.x, 0); fz += num(j.y, 0);
  var l = Math.hypot(fx, fz);
  if (l > 1) { fx /= l; fz /= l; }
  var s = Math.sin(m.yaw), c = Math.cos(m.yaw);
  return { x: fx * c + fz * s, z: -fx * s + fz * c, f: -fz, lr: fx, mag: Math.min(1, l) };
}
function delante() { var m = me(); return { x: -Math.sin(m.yaw), z: -Math.cos(m.yaw) }; }

/* rayo de apuntado desde los ojos del jugador (no desde la camara: en 3a
   persona la camara puede quedar dentro de una pared) */
function rayoOjos(maxd) {
  var m = me(); if (!m) return null;
  var ox = m.x, oy = m.y + 1.55, oz = m.z;
  var cp = Math.cos(m.pitch || 0);
  var dx = -Math.sin(m.yaw) * cp, dy = Math.sin(m.pitch || 0), dz = -Math.cos(m.yaw) * cp;
  var x = Math.floor(ox), y = Math.floor(oy), z = Math.floor(oz);
  var sx = dx > 0 ? 1 : (dx < 0 ? -1 : 0), sy = dy > 0 ? 1 : (dy < 0 ? -1 : 0), sz = dz > 0 ? 1 : (dz < 0 ? -1 : 0);
  var tdx = sx ? Math.abs(1 / dx) : 1e9, tdy = sy ? Math.abs(1 / dy) : 1e9, tdz = sz ? Math.abs(1 / dz) : 1e9;
  var tx = sx ? ((sx > 0 ? x + 1 - ox : ox - x) * tdx) : 1e9;
  var ty = sy ? ((sy > 0 ? y + 1 - oy : oy - y) * tdy) : 1e9;
  var tz = sz ? ((sz > 0 ? z + 1 - oz : oz - z) * tdz) : 1e9;
  var t = 0, guard = 0;
  while (t <= maxd && guard++ < 500) {
    var b = bloque(x, y, z);
    if (b && b !== 10 && b !== 27 && b !== 28 && b !== 31) return { x: x, y: y, z: z, t: t };
    if (tx < ty && tx < tz) { x += sx; t = tx; tx += tdx; }
    else if (ty < tz) { y += sy; t = ty; ty += tdy; }
    else { z += sz; t = tz; tz += tdz; }
  }
  return null;
}

/* ------------------------------ escena ------------------------------------ */
var escena = null, lineaRed = null, puntaRed = null, marcaAim = null;

function crearEscena() {
  try {
    escena = W.camera && W.camera.parent;
    if (!escena || !win.THREE) return;
    var T = win.THREE;
    var geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(new Float32Array(6), 3));
    lineaRed = new T.Line(geo, new T.LineBasicMaterial({ color: 0xf4f8ff, transparent: true, opacity: 0.95 }));
    lineaRed.frustumCulled = false;
    lineaRed.visible = false;
    escena.add(lineaRed);
    puntaRed = new T.Mesh(new T.BoxGeometry(0.45, 0.45, 0.45),
      new T.MeshBasicMaterial({ color: 0xffffff }));
    puntaRed.visible = false;
    escena.add(puntaRed);
    marcaAim = new T.Mesh(new T.BoxGeometry(0.5, 0.5, 0.5),
      new T.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.55 }));
    marcaAim.visible = false;
    escena.add(marcaAim);
  } catch (e) { }
}
function pintarRed() {
  if (!lineaRed || !me()) return;
  var m = me();
  if (!RED.activa) { lineaRed.visible = false; puntaRed.visible = false; return; }
  var arr = lineaRed.geometry.attributes.position;
  var fw = delante(), rx = -fw.z, rz = fw.x;
  arr.setXYZ(0, m.x + rx * 0.34 - fw.x * 0.1, m.y + 1.35, m.z + rz * 0.34 - fw.z * 0.1);
  arr.setXYZ(1, RED.ax, RED.ay, RED.az);
  arr.needsUpdate = true;
  lineaRed.visible = true;
  puntaRed.position.set(RED.ax, RED.ay, RED.az);
  puntaRed.visible = true;
}

/* ------------------------------ telarana ---------------------------------- */
function disparar() {
  var m = me();
  if (!m || !W.raycast) return { ok: 0, motivo: 'sin jugador' };
  if (RED.activa) return { ok: 0, motivo: 'ya columpiando' };
  var h = rayoOjos(MAXLARGO + 8);
  if (!h) { try { h = W.raycast(MAXLARGO + 8); } catch (e) { h = null; } }
  if (!h) { avisar('Apunta a un edificio'); return { ok: 0, motivo: 'sin blanco' }; }
  var ax = h.x + 0.5, ay = h.y + 0.5, az = h.z + 0.5;
  if (h.y <= SEA + 2) { avisar('Apunta mas alto: a un edificio'); return { ok: 0, motivo: 'muy bajo' }; }
  var dx = ax - m.x, dy = ay - (m.y + 1.2), dz = az - m.z;
  var d = Math.sqrt(dx * dx + dy * dy + dz * dz);
  if (d < 3.5) { avisar('Muy cerca: apunta mas lejos'); return { ok: 0, motivo: 'muy cerca' }; }
  if (d > MAXLARGO + 8) { avisar('Demasiado lejos'); return { ok: 0, motivo: 'muy lejos' }; }
  RED.activa = 1; RED.ax = ax; RED.ay = ay; RED.az = az;
  RED.largo = clamp(d * 0.94, 6, MAXLARGO);
  RED.t = 0;
  P.x = m.x; P.y = m.y; P.z = m.z;
  P.vx = num(m.vx, 0); P.vy = num(m.vy, 0); P.vz = num(m.vz, 0);
  RT.modo = 'red';
  try { m.fly = true; } catch (e) { }
  sonar(420, 0.07);
  avisar('Telarana pegada');
  return { ok: 1, ax: ax, ay: ay, az: az, largo: RED.largo };
}
function soltar(impulso) {
  if (!RED.activa) return { ok: 0 };
  var m = me();
  RED.activa = 0; RED.largo = 0;
  lineaRed && (lineaRed.visible = false);
  puntaRed && (puntaRed.visible = false);
  RT.modo = 'vuelo';
  VUELO.t = 0.85;
  var k = impulso === false ? 1 : 1.14;
  P.vx *= k; P.vz *= k;
  P.vy = P.vy * 0.96 + (impulso === false ? 0 : 4.6);
  try { m.fly = false; } catch (e) { }
  return { ok: 1, vx: P.vx, vy: P.vy, vz: P.vz };
}
function pasoRed(dt) {
  var m = me(), inp = inputDir();
  RED.t += dt;
  /* gravedad + direccion: columpiarse acelera al bajar y frena al subir */
  P.vy -= G * dt;
  if (inp.mag > 0.05) { P.vx += inp.x * 16 * dt; P.vz += inp.z * 16 * dt; }
  /* tirar de la telarana: acorta la cuerda y ganas altura */
  if (K.Space || K.ShiftLeft) RED.largo = Math.max(6, RED.largo - 9 * dt);
  P.x += P.vx * dt; P.y += P.vy * dt; P.z += P.vz * dt;
  /* choques por eje */
  if (choque(P.x, P.y, P.z)) {
    P.x -= P.vx * dt; P.z -= P.vz * dt;
    if (choque(P.x, P.y, P.z)) { P.x += P.vx * dt * 0.5; P.z += P.vz * dt * 0.5; }
    if (choque(P.x, P.y, P.z)) { soltar(false); aterrizar(); return; }
  }
  /* cuerda: el punto de amarre es el pecho */
  var dx = P.x - RED.ax, dy = (P.y + 1.2) - RED.ay, dz = P.z - RED.az;
  var d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 0.001;
  if (d > RED.largo) {
    var nx = dx / d, ny = dy / d, nz = dz / d;
    P.x = RED.ax + nx * RED.largo;
    P.y = RED.ay + ny * RED.largo - 1.2;
    P.z = RED.az + nz * RED.largo;
    var vr = P.vx * nx + P.vy * ny + P.vz * nz;
    if (vr > 0) { P.vx -= nx * vr; P.vy -= ny * vr; P.vz -= nz * vr; }
  }
  P.y = clamp(P.y, 2, SY - 2);
  aplicar();
  /* si voy contra una pared, me pego: asi el columpio termina trepando */
  var hsp = Math.hypot(P.vx, P.vz);
  if (hsp > 2.2) {
    var ux = P.vx / hsp, uz = P.vz / hsp;
    if (choqueCol(P.x + ux * 0.85, P.y, P.z + uz * 0.85) && !choqueCol(P.x, P.y, P.z)) {
      var nn = { nx: -ux, nz: -uz };
      RED.activa = 0; RED.largo = 0;
      lineaRed && (lineaRed.visible = false);
      puntaRed && (puntaRed.visible = false);
      P.vx = 0; P.vy = 0; P.vz = 0;
      pegarPared(nn);
      return;
    }
  }
  if (P.y <= SEA + 1.2 && Math.abs(P.vy) < 1) { soltar(false); aterrizar(); }
}
function pasoVuelo(dt) {
  var inp = inputDir();
  VUELO.t = Math.max(0, VUELO.t - dt);
  var g = VUELO.t > 0 ? G * 0.35 : G;
  P.vy -= g * dt;
  if (inp.mag > 0.05) { P.vx += inp.x * 22 * dt; P.vz += inp.z * 22 * dt; }
  P.vx *= (1 - 0.35 * dt); P.vz *= (1 - 0.35 * dt);
  var sp = Math.hypot(P.vx, P.vz);
  if (sp > 34) { P.vx *= 34 / sp; P.vz *= 34 / sp; }
  P.x += P.vx * dt; P.y += P.vy * dt; P.z += P.vz * dt;
  if (choque(P.x, P.y, P.z)) {
    var y0 = P.y;
    P.x -= P.vx * dt;
    if (choque(P.x, y0, P.z)) { P.x += P.vx * dt; P.z -= P.vz * dt; }
    if (choque(P.x, y0, P.z)) { P.y = y0; aterrizar(); return; }
    if (choque(P.x, y0, P.z)) { aterrizar(); return; }
  }
  P.y = clamp(P.y, 2, SY - 2);
  aplicar();
  if (P.y <= SEA + 1.4 && P.vy <= 0) aterrizar();
}
function aterrizar() {
  var m = me();
  RT.modo = 'suelo';
  RED.activa = 0;
  VUELO.t = 0;
  lineaRed && (lineaRed.visible = false);
  puntaRed && (puntaRed.visible = false);
  P.vx = P.vy = P.vz = 0;
  try {
    m.fly = false;
    m.x = P.x; m.y = P.y; m.z = P.z;
    m.vx = m.vy = m.vz = 0;
    m.peak = P.y;
    m.ground = true;
  } catch (e) { }
  PARED.pegada = 0;
  sonar(220, 0.05);
}
function aplicar() {
  var m = me();
  m.x = P.x; m.y = P.y; m.z = P.z;
  m.vx = P.vx; m.vy = P.vy; m.vz = P.vz;
  m.peak = P.y;
  m.fly = true;
}

/* ------------------------------- paredes ---------------------------------- */
function paredCerca() {
  var m = me(), fw = delante();
  var probe = 0.95, y = m.y + 0.9;
  var px = m.x + fw.x * probe, pz = m.z + fw.z * probe;
  if (choque(px, y - 0.85, pz)) {
    /* normal: la cara de la pared que miro */
    if (Math.abs(fw.x) > Math.abs(fw.z)) return { nx: -Math.sign(fw.x), nz: 0 };
    return { nx: 0, nz: -Math.sign(fw.z) };
  }
  return null;
}
function pegarPared(forzada) {
  var m = me(), n = forzada || paredCerca();
  if (!n) return false;
  PARED.pegada = 1; PARED.nx = n.nx; PARED.nz = n.nz;
  RT.modo = 'pared';
  P.x = m.x; P.y = m.y; P.z = m.z; P.vx = 0; P.vy = 0; P.vz = 0;
  try { m.fly = true; } catch (e) { }
  /* pegado a la cara de la pared: la columna de la pared queda a 0.72 */
  var bx = Math.floor(P.x - n.nx * 0.9), bz = Math.floor(P.z - n.nz * 0.9);
  PARED.wx = bx; PARED.wz = bz;
  if (n.nx) P.x = (n.nx < 0) ? bx - 0.72 : bx + 1.72;
  if (n.nz) P.z = (n.nz < 0) ? bz - 0.72 : bz + 1.72;
  /* si la cabeza quedaria dentro de un bloque, se acomoda */
  var guard = 0;
  while (choqueCol(P.x, P.y, P.z) && guard++ < 6) P.y -= 1;
  if (choqueCol(P.x, P.y, P.z)) { P.y += 6; guard = 0; while (choqueCol(P.x, P.y, P.z) && guard++ < 6) P.y += 1; }
  aplicar();
  sonar(520, 0.05);
  avisar('Pegado a la pared: arriba/abajo para trepar, SALTAR para saltar');
  return true;
}
function pasoPared(dt) {
  var m = me(), inp = inputDir();
  /* arriba/abajo y de lado por la pared */
  var subir = 0;
  if (K.KeyW || K.ArrowUp || (win.__joy && num(win.__joy.y, 0) < -0.35)) subir += 1;
  if (K.KeyS || K.ArrowDown || (win.__joy && num(win.__joy.y, 0) > 0.35)) subir -= 1;
  var lado = 0;
  if (K.KeyA || K.ArrowLeft || (win.__joy && num(win.__joy.x, 0) < -0.35)) lado -= 1;
  if (K.KeyD || K.ArrowRight || (win.__joy && num(win.__joy.x, 0) > 0.35)) lado += 1;
  var vSub = 4.6, vLado = 3.4;
  var ny = P.y + subir * vSub * dt;
  var fw = delante(), rx = -fw.z, rz = fw.x;
  var nx = P.x + rx * lado * vLado * dt, nz = P.z + rz * lado * vLado * dt;
  /* la pared sigue ahi? (se mira la columna guardada, no un sondeo corto) */
  var sigue = bloque(PARED.wx + 0.5, P.y + 0.9, PARED.wz + 0.5) !== 0;
  if (!sigue) { soltarPared(); return; }
  var n = { nx: PARED.nx, nz: PARED.nz };
  /* salto desde la pared */
  if (K.Space) {
    soltarPared();
    P.vx = n.nx * 7.2; P.vz = n.nz * 7.2; P.vy = 6.6;
    aplicar();
    RT.modo = 'vuelo'; VUELO.t = 0.35;
    try { m.fly = false; } catch (e) { }
    sonar(600, 0.06);
    return;
  }
  /* subir: al llegar al borde de la azotea, se sube a ella */
  if (subir > 0) {
    var tope = -1;
    for (var ty2 = SY - 2; ty2 > P.y - 2; ty2--) {
      if (bloque(PARED.wx + 0.5, ty2, PARED.wz + 0.5) !== 0) { tope = ty2; break; }
    }
    if (tope > 0 && P.y + 1.6 >= tope) {
      var tx = P.x + fw.x * 1.25, tz = P.z + fw.z * 1.25, ty = tope + 1.02;
      if (bloque(tx, ty, tz) === 0 && bloque(tx, ty + 1, tz) === 0 && bloque(tx, ty + 2, tz) === 0) {
        P.x = tx; P.y = ty; P.z = tz;
        PARED.pegada = 0;
        RT.modo = 'suelo';
        try { m.fly = false; m.x = P.x; m.y = P.y; m.z = P.z; m.vy = 0; m.peak = P.y; m.ground = true; } catch (e) { }
        avisar('Arriba: azotea');
        sonar(700, 0.06);
        return;
      }
    }
  }
  if (!choqueCol(nx, ny, nz)) { P.x = nx; P.y = ny; P.z = nz; }
  else if (!choqueCol(P.x, ny, P.z)) { P.y = ny; }
  else if (!choqueCol(P.x, ny, nz)) { P.y = ny; P.z = nz; }
  else if (subir > 0) {
    /* reborde en el camino: se sube de un tiron si arriba hay hueco */
    var paso1 = Math.floor(P.y) + 1.05;
    if (!choqueCol(P.x, paso1, P.z) && !choqueCol(P.x, paso1 + 1.1, P.z)) {
      P.y = paso1;
      sonar(560, 0.05);
    }
  }
  P.y = clamp(P.y, 2, SY - 2);
  aplicar();
  if (P.y <= SEA + 1.1) { soltarPared(); aterrizar(); }
}
function soltarPared() {
  PARED.pegada = 0;
  if (RT.modo === 'pared') RT.modo = 'suelo';
  var m = me();
  try { m.fly = false; } catch (e) { }
  P.x = m.x; P.y = m.y; P.z = m.z;
}

/* ------------------------------- paso ------------------------------------- */
function paso(dt) {
  var m = me();
  if (!m) return;
  if (m.dead) { if (RT.modo !== 'suelo') aterrizar(); return; }
  if (RT.modo === 'red') { pasoRed(dt); pintarRed(); return; }
  if (RT.modo === 'pared') { pasoPared(dt); pintarRed(); return; }
  if (RT.modo === 'vuelo') { pasoVuelo(dt); return; }
  /* en el suelo manda el motor; solo miro si toco pared */
  if (!m.ground) {
    var n = paredCerca();
    var inp = inputDir();
    if (n && inp.mag > 0.2 && (m.vy < 3.5)) pegarPared();
  }
  if (m.vy < -14 && !m.fly && !m.ground) { /* cayendo fuerte: nada que hacer */ }
}

/* ------------------------- traje de arana --------------------------------- */
/* El traje lo define el editor de personaje (otro agente, window.PERSONAJE).
   Aqui solo se pide al entrar y se pinta el muñeco articulado del mundo, que el
   motor colorea con me.hue y no se entera de los colores del traje. */
function vestirArana() {
  var pintados = 0;
  try {
    var camisa = 0xc8102e, pantalon = 0x1b3fa0;
    if (escena && escena.traverse) {
      escena.traverse(function (o) {
        var u = o.userData;
        if (!u || !u.headG) return;
        for (var i = 0; i < o.children.length; i++) {
          var c = o.children[i];
          if (c.isMesh && c.material && c.material.color && !c.material.map) { c.material.color.setHex(camisa); pintados++; }
        }
        var brazos = [u.armL, u.armR], piernas = [u.legL, u.legR], k, q;
        for (k = 0; k < brazos.length; k++) {
          q = brazos[k] && brazos[k].children[0];
          if (q && q.material && q.material.color) { q.material.color.setHex(camisa); pintados++; }
        }
        for (k = 0; k < piernas.length; k++) {
          q = piernas[k] && piernas[k].children[0];
          if (q && q.material && q.material.color) { q.material.color.setHex(pantalon); pintados++; }
        }
      });
    }
    var m = me();
    if (m) m.hue = 352;
  } catch (e) { }
  return pintados;
}
function pedirTraje() {
  var r = { pedido: 0, actual: null, pintados: 0 };
  try {
    if (win.PERSONAJE && win.PERSONAJE.aplicarTraje) { win.PERSONAJE.aplicarTraje('arana'); r.pedido = 1; }
    if (win.PERSONAJE && win.PERSONAJE.trajeActual) r.actual = win.PERSONAJE.trajeActual();
  } catch (e) { }
  r.pintados = vestirArana();
  RT.traje = r;
  return r;
}

/* -------------------------------- HUD ------------------------------------- */
var hud = null, btn = null, estadoEl = null, toastEl = null, toastT = 0;

function sonar(f, d) {
  try {
    var a = win.__w && win.__w.audio;
    if (!a) return;
    var o = a.createOscillator(), g = a.createGain();
    o.frequency.value = f; g.gain.value = 0.05;
    o.connect(g); g.connect(a.destination); o.start();
    setTimeout(function () { try { o.stop(); } catch (e) { } }, (d || 0.06) * 1000);
  } catch (e) { }
}
function avisar(txt) {
  if (!toastEl) return;
  toastEl.textContent = txt;
  toastEl.style.opacity = '1';
  toastT = performance.now() + 2200;
}
function crearHud() {
  if (document.getElementById('araHud')) return;
  hud = document.createElement('div');
  hud.id = 'araHud';
  hud.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9;display:none;font-family:system-ui,sans-serif';
  btn = document.createElement('div');
  btn.id = 'araTel';
  btn.style.cssText = 'position:absolute;right:14px;top:130px;width:104px;height:104px;border-radius:50%;' +
    'background:radial-gradient(circle at 35% 30%,#ff5a5a,#a3121c 70%);border:4px solid #fff;' +
    'box-shadow:0 3px 12px #000a;pointer-events:auto;touch-action:none;display:flex;flex-direction:column;' +
    'align-items:center;justify-content:center;color:#fff;font:900 12px/1.1 system-ui;text-align:center;' +
    'user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent';
  btn.innerHTML = '<svg viewBox="0 0 24 24" width="40" height="40" aria-hidden="true">' +
    '<path d="M12 3v6M12 9l6 3M12 9L6 12M12 15l5 6M12 15l-5 6M12 9v6" fill="none" stroke="#fff" ' +
    'stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="3" r="1.8" fill="#fff"/></svg>' +
    '<span style="margin-top:2px">TELARANA</span>';
  hud.appendChild(btn);

  estadoEl = document.createElement('div');
  estadoEl.id = 'araEstado';
  estadoEl.style.cssText = 'position:absolute;right:10px;top:240px;width:120px;text-align:center;' +
    'color:#fff;font:800 11px system-ui;text-shadow:0 1px 3px #000;pointer-events:none';
  hud.appendChild(estadoEl);

  toastEl = document.createElement('div');
  toastEl.id = 'araToast';
  toastEl.style.cssText = 'position:absolute;left:50%;bottom:26%;transform:translateX(-50%);' +
    'background:#000b;color:#fff;font:700 13px system-ui;padding:8px 14px;border-radius:14px;' +
    'opacity:0;transition:opacity .2s;pointer-events:none;max-width:80%;text-align:center';
  hud.appendChild(toastEl);

  document.body.appendChild(hud);

  function abajo(e) {
    e.preventDefault(); e.stopPropagation();
    btn.style.transform = 'scale(.94)';
    var r = disparar();
    if (!r.ok && r.motivo) { }
  }
  function arriba(e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    btn.style.transform = '';
    soltar();
  }
  btn.addEventListener('pointerdown', abajo);
  btn.addEventListener('pointerup', arriba);
  btn.addEventListener('pointercancel', arriba);
  btn.addEventListener('pointerleave', function (e) { if (RED.activa) arriba(e); });
}

/* ------------------------------- teclado ---------------------------------- */
function enlazarTeclas() {
  if (win.__aranaTeclas) return;
  win.__aranaTeclas = 1;
  win.addEventListener('keydown', function (e) {
    K[e.code] = 1;
    if (e.code === 'Space' && RT.modo === 'pared') { /* salto desde la pared */ }
  });
  win.addEventListener('keyup', function (e) { K[e.code] = 0; });
}

/* ------------------------------- bucle ------------------------------------ */
function iniciar() {
  if (RT.listo) return;
  if (!W || !W.camera || !W.camera.parent) return;
  crearEscena();
  crearHud();
  enlazarTeclas();
  RT.listo = 1;
  try {
    var m = me(), lg = M.lugares && M.lugares.arana, ciudad = M._aranaCiudad || {};
    try { W.setWeather && W.setWeather('clear'); } catch (e) { }
    if (m && ciudad.vista != null) { m.yaw = ciudad.vista; m.pitch = -0.12; }
    else if (m && lg && lg.centro) {
      m.yaw = Math.atan2(-(lg.centro[0] - m.x), -(lg.centro[1] - m.z));
      m.pitch = -0.06;
    }
  } catch (e) { }
  pedirTraje();
  avisar('Toca TELARANA mirando a un edificio');
}
function tick(ts) {
  var dt = RT.ultimo ? Math.min(0.05, (ts - RT.ultimo) / 1000) : 0.016;
  RT.ultimo = ts;
  try {
    var w = win.__w;
    if (w && w.WORLD === 'arana') {
      W = w;
      if (!RT.listo) iniciar();
      if (RT.listo) {
        var nm = document.getElementById('nm');
        var jugando = nm && getComputedStyle(nm).display === 'none';
        if (hud) hud.style.display = jugando ? 'block' : 'none';
        if (jugando) paso(dt);
      }
    } else if (hud && hud.style.display !== 'none') {
      hud.style.display = 'none';
    }
  } catch (e) { if (!win.__aranaErr) { win.__aranaErr = 1; try { console.warn('[arana]', e); } catch (_) { } } }
  /* estado y avisos */
  try {
    if (estadoEl) {
      var txt = RT.modo === 'red' ? 'COLUMPIANDO' : (RT.modo === 'pared' ? 'EN LA PARED' :
        (RT.modo === 'vuelo' ? 'EN EL AIRE' : 'TELARANA lista'));
      estadoEl.textContent = txt;
    }
    if (toastEl && toastT && performance.now() > toastT) { toastEl.style.opacity = '0'; toastT = 0; }
  } catch (e) { }
  win.requestAnimationFrame(tick);
}
win.requestAnimationFrame(tick);

/* --------------------------- API de pruebas ------------------------------- */
win.ARANA = {
  version: '1.0',
  estado: function () {
    var m = me() || {};
    return {
      mundo: W ? W.WORLD : null, modo: RT.modo,
      x: +num(m.x, 0).toFixed(2), y: +num(m.y, 0).toFixed(2), z: +num(m.z, 0).toFixed(2),
      vy: +num(m.vy, 0).toFixed(2), vel: +Math.hypot(num(P.vx, 0), num(P.vy, 0), num(P.vz, 0)).toFixed(2),
      red: { activa: RED.activa, largo: +RED.largo.toFixed(1), ax: RED.ax, ay: RED.ay, az: RED.az },
      pared: PARED.pegada, hud: !!(hud && hud.style.display === 'block')
    };
  },
  tirar: disparar,
  soltar: function () { return soltar(); },
  mirar: function (yaw, pitch) {
    var m = me(); if (!m) return null;
    m.yaw = yaw; if (pitch != null) m.pitch = pitch; return { yaw: m.yaw, pitch: m.pitch };
  },
  ir: function (x, y, z) {
    var m = me(); if (!m) return null;
    aterrizar();
    m.x = x; m.y = y; m.z = z; m.vx = m.vy = m.vz = 0; m.peak = y; m.fly = false;
    P.x = x; P.y = y; P.z = z;
    return this.estado();
  },
  /* columpio de prueba: busca una torre, se pone en el aire con la linea
     despejada y dispara la telarana (mismo camino que el boton) */
  prueba: function (opts) {
    opts = opts || {};
    var m = me(); if (!m) return { ok: 0 };
    var o = opts.desde;
    if (!o) {
      var ciudad = M._aranaCiudad || {};
      var sp = ciudad.spawn || [160, 30, 160];
      o = [sp[0] + 0.5, sp[1] + 1, sp[2] + 0.5];
    }
    function linea(x1, y1, z1, x2, y2, z2) {
      for (var q = 1; q < 24; q++) {
        var f = q / 24;
        if (bloque(x1 + (x2 - x1) * f, y1 + (y2 - y1) * f, z1 + (z2 - z1) * f) !== 0) return false;
      }
      return true;
    }
    var cands = [];
    for (var dz = -44; dz <= 44; dz += 2) for (var dx = -44; dx <= 44; dx += 2) {
      var x = Math.floor(o[0] + dx), z = Math.floor(o[2] + dz);
      if (x < 3 || z < 3 || x > SX - 4 || z > SZ - 4) continue;
      var d0 = Math.hypot(dx, dz);
      if (d0 < 14 || d0 > 44) continue;
      var top = -1;
      for (var y = SY - 2; y > SEA + 8; y--) { if (bloque(x, y, z)) { top = y; break; } }
      if (top < 26) continue;
      cands.push([top * 3 - d0, x, top, z, d0]);
    }
    cands.sort(function (a, b) { return b[0] - a[0]; });
    var elegido = null;
    for (var i = 0; i < cands.length && i < 40 && !elegido; i++) {
      var c = cands[i];
      var tx = c[1] + 0.5, ty = c[2] + 0.5, tz = c[3] + 0.5;
      var ang = Math.atan2(tx - o[0], tz - o[2]);
      for (var k = 0; k < 3; k++) {
        var dist = 16 + k * 5;
        var px = tx - Math.sin(ang) * dist, pz = tz - Math.cos(ang) * dist;
        var py = Math.max(SEA + 12, c[2] - 8 - k * 2);
        if (choque(px, py, pz)) continue;
        if (!linea(px, py + 1.55, pz, tx, ty, tz)) continue;
        elegido = { px: px, py: py, pz: pz, tx: tx, ty: ty, tz: tz };
        break;
      }
    }
    if (!elegido) return { ok: 0, motivo: 'sin torre despejada' };
    this.ir(elegido.px, elegido.py, elegido.pz);
    var vx = elegido.tx - elegido.px, vy2 = elegido.ty - (elegido.py + 1.55), vz = elegido.tz - elegido.pz;
    var yaw = Math.atan2(-vx, -vz);
    var pitch = Math.atan2(vy2, Math.hypot(vx, vz));
    this.mirar(yaw, pitch);
    var r = disparar();
    return { ok: r.ok, ancla: [elegido.tx, elegido.ty, elegido.tz],
      desde: [+elegido.px.toFixed(1), +elegido.py.toFixed(1), +elegido.pz.toFixed(1)],
      yaw: +yaw.toFixed(2), pitch: +pitch.toFixed(2), r: r };
  },
  /* pegarse a una pared de prueba: busca una cara de edificio y se pega */
  pruebaPared: function (opts) {
    opts = opts || {};
    var m = me(); if (!m) return { ok: 0 };
    var y = opts.y || (Math.floor(m.y) - 2);
    var o = [m.x, m.z], hallado = null;
    for (var r = 3; r < 44 && !hallado; r += 1) {
      for (var a = 0; a < 32 && !hallado; a++) {
        var ang = a * Math.PI / 16;
        var dx = Math.cos(ang), dz = Math.sin(ang);
        var cx = Math.floor(o[0] + dx * r), cz = Math.floor(o[1] + dz * r);
        if (cx < 4 || cz < 4 || cx > SX - 5 || cz > SZ - 5) continue;
        if (!bloque(cx, y, cz)) continue;                       /* la pared */
        if (bloque(cx, y + 1, cz) === 0) continue;              /* tiene que ser alta */
        if (bloque(cx - dx, y, cz - dz) !== 0) continue;        /* delante, aire */
        if (bloque(cx - dx, y + 1, cz - dz) !== 0) continue;
        if (bloque(cx - dx, y + 2, cz - dz) !== 0) continue;
        if (bloque(cx, y + 2, cz) === 0) continue;              /* pared alta */
        hallado = { x: cx, z: cz, dx: dx, dz: dz };
      }
    }
    if (!hallado) return { ok: 0, motivo: 'sin pared' };
    var px = hallado.x + 0.5 - hallado.dx * 0.62;
    var pz = hallado.z + 0.5 - hallado.dz * 0.62;
    this.ir(px, y, pz);
    this.mirar(Math.atan2(-hallado.dx, -hallado.dz), 0);
    var ok = pegarPared();
    return { ok: ok ? 1 : 0, pared: hallado, estado: this.estado() };
  },
  dbg: function () {
    return { modo: RT.modo, K: Object.keys(K).filter(function (k) { return K[k]; }),
      joy: win.__joy ? [win.__joy.x, win.__joy.y] : null, P: [+P.x.toFixed(2), +P.y.toFixed(2), +P.z.toFixed(2)],
      pared: { wx: PARED.wx, wz: PARED.wz, nx: PARED.nx, nz: PARED.nz, pegada: PARED.pegada },
      sigue: bloque(PARED.wx + 0.5, P.y + 0.9, PARED.wz + 0.5),
      col: [bloque(P.x, P.y + 0.1, P.z), bloque(P.x, P.y + 1.0, P.z), bloque(P.x, P.y + 1.75, P.z)],
      paso: (function () { var y0 = P.y; for (var q = 0; q < 10; q++) pasoPared(1 / 60); return [+y0.toFixed(2), +P.y.toFixed(2)]; })() };
  },
  traje: function () { return pedirTraje(); },
  trepar: function (arriba) { K.KeyW = !!arriba; K.KeyS = !arriba; },
  saltarPared: function () { K.Space = 1; setTimeout(function () { K.Space = 0; }, 120); }
};
})();
/* ============================================================================
   parte 3: tarjeta en el selector, portada y mapa declarado
   ============================================================================ */
(function () {
  'use strict';
  var win = (typeof window !== 'undefined') ? window : {};
  var M = win.MUNDOS = win.MUNDOS || {};

  /* ---- tarjeta en el directorio de mundos (lista-mundos.js) ---- */
  try {
    var L = win.LISTA_MUNDOS;
    if (L && L.mundos) {
      var ya = false;
      for (var i = 0; i < L.mundos.length; i++) if (L.mundos[i] && L.mundos[i].clave === 'arana') ya = true;
      if (!ya) {
        L.mundos.push({
          clave: 'arana', nombre: 'Ciudad Araña',
          lugar: 'Rascacielos, telaraña y azoteas',
          fecha: '2026-12-11', portada: null, enlace: '?w=arana', publicado: true
        });
        /* entra a la seccion de mundos de juego (no se crea otra) */
        var cats = L.categorias || [], puesta = false;
        for (var c = 0; c < cats.length; c++) {
          var ms = cats[c] && cats[c].mundos;
          if (ms && ms.length && cats[c].nombre === 'Mundos de juego') { ms.push('arana'); puesta = true; break; }
        }
        if (!puesta && cats.length) { if (cats[cats.length - 1].mundos) cats[cats.length - 1].mundos.push('arana'); }
      }
    }
  } catch (e) { }

  /* ---- portada dibujada (portadas.js) ---- */
  try {
    win.PORTADAS = win.PORTADAS || {};
    if (!win.PORTADAS.arana) {
      var cv = document.createElement('canvas');
      cv.width = 320; cv.height = 150;
      var g = cv.getContext('2d');
      /* cielo de atardecer */
      var gr = g.createLinearGradient(0, 0, 0, 150);
      gr.addColorStop(0, '#12224a'); gr.addColorStop(.55, '#5b3a6b');
      gr.addColorStop(.78, '#c2603c'); gr.addColorStop(1, '#2a1a2e');
      g.fillStyle = gr; g.fillRect(0, 0, 320, 150);
      /* luna */
      g.fillStyle = '#f5f0d8'; g.beginPath(); g.arc(258, 34, 13, 0, 6.3); g.fill();
      /* edificios */
      var ed = [[6, 62, 34, 88], [44, 40, 28, 110], [76, 70, 30, 80], [110, 26, 34, 124],
        [148, 56, 26, 94], [178, 44, 30, 106], [212, 68, 26, 82], [242, 34, 32, 116],
        [278, 60, 36, 90]];
      for (var e = 0; e < ed.length; e++) {
        var b = ed[e];
        g.fillStyle = e % 2 ? '#1b2340' : '#222c4d';
        g.fillRect(b[0], b[1], b[2], b[3]);
        g.fillStyle = '#ffd873';
        for (var yy = b[1] + 7; yy < b[1] + b[3] - 6; yy += 9)
          for (var xx = b[0] + 4; xx < b[0] + b[2] - 3; xx += 7)
            if ((xx + yy) % 3) g.fillRect(xx, yy, 3, 4);
      }
      /* telarana en primer plano */
      g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo(8, 150); g.lineTo(96, 6); g.stroke();
      g.beginPath(); g.moveTo(8, 150); g.lineTo(150, 34); g.stroke();
      for (var t = 1; t <= 5; t++) {
        var p = t / 6;
        var ax = 8 + (96 - 8) * p, ay = 150 + (6 - 150) * p;
        var bx2 = 8 + (150 - 8) * p, by = 150 + (34 - 150) * p;
        g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx2, by); g.stroke();
      }
      /* araña colgando */
      g.fillStyle = '#d81f2a';
      g.beginPath(); g.ellipse(120, 92, 7, 9, 0, 0, 6.3); g.fill();
      g.fillStyle = '#1a2a6b';
      g.beginPath(); g.ellipse(120, 82, 4.5, 4.5, 0, 0, 6.3); g.fill();
      g.strokeStyle = '#d81f2a'; g.lineWidth = 2;
      for (var l = 0; l < 4; l++) {
        g.beginPath(); g.moveTo(120, 88 + l * 3); g.lineTo(108 - l, 84 + l * 5); g.stroke();
        g.beginPath(); g.moveTo(120, 88 + l * 3); g.lineTo(132 + l, 84 + l * 5); g.stroke();
      }
      g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1.2;
      g.beginPath(); g.moveTo(120, 78); g.lineTo(120, 4); g.stroke();
      /* etiqueta */
      g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 118, 320, 32);
      g.fillStyle = '#fff'; g.font = 'bold 19px system-ui,sans-serif';
      g.fillText('CIUDAD ARAÑA', 10, 140);
      win.PORTADAS.arana = cv.toDataURL('image/jpeg', 0.82);
    }
  } catch (e) { }

  /* ---- mapa: solo se declara lo que el mundo ofrece ----
     El mapa lo dibuja otro agente. Esto es lo que este mundo pone a su
     disposicion; no dibuja nada ni toca el mapa del motor. */
  try {
    M.mapa = M.mapa || {};
    M.mapa.arana = {
      mundo: 'arana',
      nombre: 'Ciudad Araña',
      brujula: true,        /* tiene sentido orientarse: la ciudad es vertical */
      coordenadas: true,    /* el jugador se mueve en 3 ejes (vuelo, paredes) */
      marcas: true,         /* marcas del jugador: window.__w.addMark / window.__w.marks */
      capas: ['calles', 'azoteas', 'plazas'],
      alto: { min: 10, max: 48 },
      leyenda: { torre: 'Torre Araña', plaza: 'Plaza', azotea: 'Azotea' }
    };
    win.ARANA_MAPA = M.mapa.arana;
  } catch (e) { }
})();
