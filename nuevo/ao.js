/*!
 * ao.js - Mundo Cubos
 * Oclusion en las esquinas (ambient occlusion por vertice), sin tocar el motor.
 *
 * Se enciende con la bandera:   index.html?ao=1
 * Sin la bandera no toca nada: el archivo sale en la primera linea.
 * Ajuste fino: ?ao=1&aof=0.45   (fuerza de 0 a 1; por defecto 0.45)
 *
 * Como funciona: recorre las mallas de chunk que el motor ya construyo
 * (geometria con atributo "bl") y multiplica el color de cada vertice por un
 * factor de oclusion segun los tres bloques que tocan esa esquina. No cambia
 * vertices ni triangulos: solo el color por vertice, que ya lo usa el motor
 * para el sombreado por cara (arriba 1.0, laterales 0.82/0.68, abajo 0.5).
 *
 * No reemplaza nada: es un pase de acabado sobre la malla existente.
 */
(function () {
  'use strict';
  var Q = new URLSearchParams(location.search);
  var MUNDOS_SIN_BANDERA_AO = ['pueblo','principal','plano','flotantes','nieve','desierto','islas','mario','bob','mario2','futurista','re','montanas','inframundo','fortnite','dragonball','pocoyo','harry','panales','backyardigans'];
  var ON = Q.get('ao');
  if (ON === null) ON = MUNDOS_SIN_BANDERA_AO.join(',');
  ON = String(ON).trim().toLowerCase();
  if (!ON || ON === '0' || ON === 'off' || ON === 'no') return;
  var MUNDO_AO = 'principal';
  try { MUNDO_AO = String((typeof WORLD !== 'undefined' && WORLD) ? WORLD : (Q.get('w') || 'principal')).toLowerCase(); } catch (e) {}
  var _l = ON.split(','), _vale = false;
  for (var _i = 0; _i < _l.length; _i++) { var _n = _l[_i].trim(); if (_n === '1' || _n === 'si' || _n === 'on') _n = 'principal'; if (_n === MUNDO_AO) _vale = true; }
  if (!_vale) return;

  var FUERZA = parseFloat(Q.get('aof') || '0.60');
  if (!isFinite(FUERZA) || FUERZA < 0) FUERZA = 0.60;
  if (FUERZA > 1) FUERZA = 1;

  var w = null, scene = null, arrancado = false;
  var AGUA = 11;   // tipo de bloque agua en el motor

  function arrancar() {
    w = window.__w;
    if (!w || !w.camera || !w.camera.parent || !w.get) return false;
    scene = w.camera.parent;
    arrancado = true;
    barrido();
    setInterval(barrido, 250);
    return true;
  }

  // un bloque tapa la luz si es opaco (hojas, cristal y agua no)
  function tapa(x, y, z) {
    var t = w.get(x, y, z);
    if (!t) return false;
    var T = w.TYPES[t];
    return !(T && T.opaque === false);
  }

  function procesar(m) {
    var g = m.geometry;
    if (!g || !g.attributes || !g.attributes.position || !g.attributes.color || !g.attributes.bl) return false;
    var pos = g.attributes.position, col = g.attributes.color;
    var n = pos.count;
    var x0, y0, z0, x1, y1, z1, x2, y2, z2;
    var ax, ay, az, bx, by, bz, nx, ny, nz, L;
    var t0 = performance.now();

    for (var i = 0; i + 3 < n; i += 4) {
      // los 4 vertices de una cara son consecutivos en esta geometria
      x0 = pos.getX(i); y0 = pos.getY(i); z0 = pos.getZ(i);
      x1 = pos.getX(i + 1); y1 = pos.getY(i + 1); z1 = pos.getZ(i + 1);
      x2 = pos.getX(i + 2); y2 = pos.getY(i + 2); z2 = pos.getZ(i + 2);

      ax = x1 - x0; ay = y1 - y0; az = z1 - z0;
      bx = x2 - x0; by = y2 - y0; bz = z2 - z0;
      nx = ay * bz - az * by; ny = az * bx - ax * bz; nz = ax * by - ay * bx;
      L = Math.sqrt(nx * nx + ny * ny + nz * nz);
      if (!L) continue;
      nx /= L; ny /= L; nz /= L;

      var eje = Math.abs(nx) > 0.5 ? 0 : (Math.abs(ny) > 0.5 ? 1 : 2);
      var cx = (x0 + x1 + x2 + pos.getX(i + 3)) / 4;
      var cy = (y0 + y1 + y2 + pos.getY(i + 3)) / 4;
      var cz = (z0 + z1 + z2 + pos.getZ(i + 3)) / 4;

      // bloque al que pertenece la cara: centro menos media normal
      var BX = Math.floor(cx - nx * 0.5), BY = Math.floor(cy - ny * 0.5), BZ = Math.floor(cz - nz * 0.5);
      if (w.get(BX, BY, BZ) === AGUA) continue;   // el agua se deja como esta

      var u = (eje + 1) % 3, v = (eje + 2) % 3;
      var fuera = [BX + nx, BY + ny, BZ + nz];   // celda delante de la cara

      for (var k = 0; k < 4; k++) {
        var px = pos.getX(i + k), py = pos.getY(i + k), pz = pos.getZ(i + k);
        var o = [px - BX, py - BY, pz - BZ];
        var su = o[u] > 0.5 ? 1 : -1;
        var sv = o[v] > 0.5 ? 1 : -1;

        var s1 = fuera.slice(); s1[u] += su;
        var s2 = fuera.slice(); s2[v] += sv;
        var cr = fuera.slice(); cr[u] += su; cr[v] += sv;

        var l1 = tapa(s1[0], s1[1], s1[2]) ? 1 : 0;
        var l2 = tapa(s2[0], s2[1], s2[2]) ? 1 : 0;
        var lc = tapa(cr[0], cr[1], cr[2]) ? 1 : 0;

        var ao = (l1 && l2) ? 0 : (3 - (l1 + l2 + lc)) / 3;   // 0 = esquina cerrada
        var f = 1 - FUERZA * (1 - ao);

        col.setXYZ(i + k, col.getX(i + k) * f, col.getY(i + k) * f, col.getZ(i + k) * f);
      }
    }
    col.needsUpdate = true;
    m.userData = m.userData || {};
    m.userData.__ao = 1;
    m.userData.__aoMs = performance.now() - t0;
    return true;
  }

  var caras = 0, mallas = 0, ms = 0;
  function barrido() {
    if (!arrancado) return;
    var hijos = scene.children, hechas = 0, t0 = performance.now();
    for (var i = 0; i < hijos.length; i++) {
      var m = hijos[i];
      if (!m || !m.geometry || !m.geometry.attributes || !m.geometry.attributes.bl) continue;
      if (m.userData && m.userData.__ao) continue;
      if (procesar(m)) { hechas++; mallas++; caras += m.geometry.attributes.position.count / 4; }
    }
    ms += performance.now() - t0;
    window.__ao = { mallas: mallas, caras: caras, msTotal: Math.round(ms), ultimoMs: Math.round(performance.now() - t0), fuerza: FUERZA, encendido: true };
  }

  var intentos = 0;
  var iv = setInterval(function () {
    try { if (arrancar()) { clearInterval(iv); return; } } catch (e) { clearInterval(iv); return; }
    if (++intentos > 600) clearInterval(iv);
  }, 250);
})();
