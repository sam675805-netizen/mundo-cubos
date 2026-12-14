/* Armador de mundos por frase, dentro del juego.
   Panel con un campo de texto: el jugador escribe lo que quiere y el mundo se arma con bloques
   del propio juego sobre el mundo que ya esta cargado. No borra nada: solo agrega.
   Se guarda en el telefono y se comparte por enlace (la frase va en el enlace, pesa nada).
   No usa servicios externos. Si algo no se entiende, se dice en pantalla. */
(function () {
  if (window.__armadorUI) return;
  window.__armadorUI = 1;

  var B = { DIRT: 2, STONE: 3, LOGT: 4, LEAF: 5, SAND: 6, BRICK: 7, PLANK: 11, COBBLE: 12, TORCH: 27, GLASS: 8 };

  var PALABRAS = [
    { k: 'arbol',   p: ['arbol', 'arboles', 'pino', 'pinos', 'abeto', 'abedul', 'roble'], forma: 'arbol' },
    { k: 'roca',    p: ['roca', 'rocas', 'piedra', 'piedras', 'penasco'], forma: 'roca' },
    { k: 'casa',    p: ['casa', 'casas', 'casita', 'vivienda', 'choza', 'cabana'], forma: 'casa' },
    { k: 'camino',  p: ['camino', 'senda', 'vereda', 'andador', 'calle'], forma: 'camino' },
    { k: 'cerca',   p: ['cerca', 'valla', 'cerco', 'reja'], forma: 'cerca' },
    { k: 'torre',   p: ['torre','torres','castillo','castillos','atalaya','atalayas'], forma: 'torre' },
    { k: 'mesa',    p: ['mesa', 'mesas', 'banca'], forma: 'mesa' },
    { k: 'río', p: ['rio','rios','arroyo'],forma: 'rio' },
    { k: 'agua', p: ['agua','lago','mar','estanque'],forma: 'agua' },
    { k: 'plaza', p: ['plaza','plazas'],forma: 'plaza' },
    { k: 'arena',   p: ['arena', 'playa', 'duna', 'dunas'], forma: 'arena' },
    { k: 'flor',    p: ['flor', 'flores', 'jardin'], forma: 'flor' }
  ];
  var NUM = { un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12, quince: 15, veinte: 20, unos: 3, unas: 3, varios: 3, varias: 3, muchos: 6, muchas: 6 };
  var ZONAS = [['izquierda', ['izquierda', 'izq']], ['derecha', ['derecha', 'der']], ['atras', ['atras', 'detras', 'fondo']], ['delante', ['delante', 'frente', 'adelante']], ['centro', ['centro', 'medio']], ['alrededor', ['alrededor', 'rodeando']]];

  function plano(s) {
    var t = (s || '').toString().toLowerCase();
    return t.normalize ? t.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : t;
  }
  function sing(w) { if (w.length > 4 && /es$/.test(w)) return w.slice(0, -2); if (w.length > 3 && /s$/.test(w)) return w.slice(0, -1); return w; }

  function leer(frase) {
    var r = { items: [], avisos: [] };
    var usado={};
    function poner(P,cant,zona){
      cant=Math.max(0,Math.min(cant,20,80-r.items.length));
      var i0=usado[zona]||0;
      for(var u=0;u<cant;u++)r.items.push({forma:P.forma,clave:P.k,zona:zona,i:i0+u,n:cant});
      usado[zona]=i0+cant;
    }
    var partes=plano(frase.slice(0,320)).replace(/[^a-z0-9,; ]+/g,' ').split(/\s*(?:,|;|\b(?:y|con)\b)\s*/).filter(Boolean);
    for(var i=0;i<partes.length;i++){
      var ws=partes[i].trim().split(/\s+/), hallados=[];
      for(var j=0;j<ws.length;j++){
        var palabra=ws[j], P=PALABRAS.find(function(p){return p.p.indexOf(palabra)>=0||p.p.indexOf(sing(palabra))>=0});
        if(P)hallados.push([j,P]);
      }
      if(!hallados.length){
        if(/\bpueblo\b/.test(partes[i])&&partes.slice(i+1).some(function(p){return /\bcasas?\b/.test(p)}))continue;
        r.avisos.push('No reconocí «'+partes[i].trim()+'».');continue;
      }
      for(var k=0;k<hallados.length;k++){
        var at=hallados[k][0], P=hallados[k][1], prev=ws[at-1], zona='centro';
        var n=NUM[prev];if(n==null&&/^\d+$/.test(prev))n=Number(prev);
        if(n==null)n=/s$/.test(ws[at])?3:1;
        var stop=k+1<hallados.length?hallados[k+1][0]:ws.length;
        for(var z=at+1;z<stop;z++)for(var zi=0;zi<ZONAS.length;zi++)if(ZONAS[zi][1].indexOf(ws[z])>=0)zona=ZONAS[zi][0];
        poner(P,n,zona);
      }
    }
    if(!r.items.length&&!r.avisos.length)r.avisos.push('Escribe una frase. Ejemplo: una casa con árboles y un río.');
    return r;
  }

  function punto(zona, i, sep) {
    var R = 15, fila = Math.floor(i / 4), col = i % 4, off = (col - 1.5) * sep;
    if (zona === 'alrededor') { var a = (i * 2 * Math.PI) / 8 - Math.PI/2; return [Math.round(Math.cos(a) * R), Math.round(Math.sin(a) * R)]; }
    if (zona === 'izquierda') return [-R - fila * sep, off];
    if (zona === 'derecha')   return [ R + fila * sep, off];
    if (zona === 'atras')     return [off, -R - fila * sep];
    if (zona === 'delante')   return [off,  R + fila * sep];
    return [off, -6 - fila * sep];
  }

  function sueldo(x, z) {
    var w = window.__w; if (!w || !w.get) return null;
    for (var y = 44; y > 1; y--) { try { if (w.get(x, y, z)) return y + 1; } catch (e) {} }
    return null;
  }

  function bloques(forma, x, z) {
    x=Math.round(x);z=Math.round(z);
    var y = sueldo(x, z); if (y == null) return [];
    var L = [];
    function b(dx, dy, dz, t) { L.push([x + dx, y + dy, z + dz, t]); }
    if (forma === 'arbol') {
      for (var i = 0; i < 5; i++) b(0, i, 0, B.LOGT);
      for (var dx = -2; dx <= 2; dx++) for (var dz = -2; dz <= 2; dz++) for (var dy = 4; dy <= 6; dy++) {
        if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
        if (dy === 6 && (Math.abs(dx) === 2 || Math.abs(dz) === 2)) continue;
        b(dx, dy, dz, B.LEAF);
      }
    } else if (forma === 'roca') {
      for (var a = -1; a <= 1; a++) for (var c = -1; c <= 1; c++) { b(a, 0, c, B.STONE); b(a, 1, c, B.STONE); }
      b(0, 2, 0, B.STONE);
    } else if (forma === 'casa') {
      for (var hx = -2; hx <= 2; hx++) for (var hz = -2; hz <= 2; hz++) for (var hy = 0; hy < 3; hy++) {
        var borde = (Math.abs(hx) === 2 || Math.abs(hz) === 2);
        if (hy === 2 && borde) b(hx, hy, hz, B.BRICK);
        else if (borde) { if (!(hz === 2 && hx === 0 && hy < 2)) b(hx, hy, hz, B.PLANK); }
      }
      for (var rx = -2; rx <= 2; rx++) for (var rz = -2; rz <= 2; rz++) b(rx, 3, rz, B.BRICK);
    } else if (forma === 'camino') {
      for (var s = 0; s < 8; s++) b(0, 0, s - 4, B.COBBLE);
    } else if (forma === 'cerca') {
      for (var f = -3; f <= 3; f++) { b(f, 0, 0, B.PLANK); b(f, 1, 0, B.PLANK); }
    } else if (forma === 'torre') {
      for (var tx = -1; tx <= 1; tx++) for (var tz = -1; tz <= 1; tz++) for (var ty = 0; ty < 8; ty++) b(tx, ty, tz, B.STONE);
    } else if (forma === 'mesa') {
      b(0, 0, 0, B.PLANK); b(1, 0, 0, B.PLANK); b(0, 1, 0, B.PLANK); b(1, 1, 0, B.PLANK);
    } else if (forma === 'rio') {
      for(var d=-9;d<=9;d++)for(var q=-1;q<=1;q++)b(q+Math.round(2*Math.sin(d/4)),-1,d,10);
    } else if (forma === 'plaza') {
      for(var a=-4;a<=4;a++)for(var c=-4;c<=4;c++)b(a,0,c,B.COBBLE);
    } else if (forma === 'agua') {
      for (var wx = -2; wx <= 2; wx++) for (var wz = -2; wz <= 2; wz++) b(wx, -1, wz, 10);
    } else if (forma === 'arena') {
      for (var sx = -3; sx <= 3; sx++) for (var sz = -3; sz <= 3; sz++) b(sx, 0, sz, B.SAND);
    } else if (forma === 'flor') {
      b(0, 0, 0, B.LEAF);
    }
    return L;
  }

  var cola = [], armando = false, cambios = new Map(), ultima = null;
  function armar(items) {
    var w = window.__w;
    if (!w || !w.setBlock || w.WORLD!=='plano') { estado('El mundo todavia no esta listo. Espera a que cargue.', true); return; }
    var me = w.me || { x: 0, z: 0 };
    var ox = Math.round(me.x), oz = Math.round(me.z);
    if(armando)return;
    if(!document.getElementById('mcReabrirArmador')){
      var botonVolver=document.createElement('button');botonVolver.id='mcReabrirArmador';botonVolver.type='button';botonVolver.textContent='Crea tu mundo';
      botonVolver.style.cssText='position:fixed;z-index:2147482990;top:8px;left:50%;transform:translateX(-50%);padding:8px 12px;color:white;background:#162238;border:1px solid #9eb6cf;border-radius:8px';
      botonVolver.onclick=abrir;document.body.appendChild(botonVolver);
    }
    cola = [];cambios=new Map();
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      if(it.forma==='plaza'){cola.push.apply(cola,bloques('plaza',ox,oz-6));continue;}
      if(it.forma==='rio'){cola.push.apply(cola,bloques('rio',ox+14+it.i*5,oz-5));continue;}
      var sep = it.forma === 'casa' ? 7 : (it.forma === 'torre' ? 5 : 4);
      var pt = punto(it.zona, it.i, sep);
      if(it.zona==='alrededor')pt[1]-=6;
      var L = bloques(it.forma, ox + pt[0], oz + pt[1]);
      for (var j = 0; j < L.length; j++) cola.push(L[j]);
    }
    if (!cola.length) { estado('No pude colocar nada aqui.', true); return; }
    if (!armando) { armando = true; paso(); }
  }
  function paso() {
    var w = window.__w, n = 0;
    while (cola.length && n < 60) {
      var b = cola.shift();
      try { var key=b.slice(0,3).join(',');var old=w.get(b[0],b[1],b[2]);if(w.setBlock(b[0],b[1],b[2],b[3])){if(!cambios.has(key))cambios.set(key,[b[0],b[1],b[2],old,b[3]]);else cambios.get(key)[4]=b[3];} } catch (e) {}
      n++;
    }
    if (cola.length) requestAnimationFrame(paso);
    else { armando = false; ultima=cambios; priorizaMallas(w,cambios); estado('Listo. Ya puedes recorrer lo que armaste.', false); }
  }

  function priorizaMallas(w,ediciones){
    var d=w.MI&&w.MI.dirty;if(!d)return;
    var cercanos=new Set();
    ediciones.forEach(function(b){
      for(var dz=-1;dz<=1;dz++)for(var dx=-1;dx<=1;dx++){
        var cx=Math.floor((b[0]+dx)/16),cz=Math.floor((b[2]+dz)/16);
        cercanos.add(cx>=0&&cx<20&&cz>=0&&cz<20?cz*20+cx:cx+','+cz);
      }
    });
    var resto=Array.from(d);d.clear();cercanos.forEach(function(c){d.add(c)});resto.forEach(function(c){d.add(c)});
  }
  function deshacer(){
    var w=window.__w;
    if(armando||!ultima||!w||w.WORLD!=='plano'){estado('No hay un armado que se pueda deshacer.',true);return;}
    ultima.forEach(function(b){if(w.get(b[0],b[1],b[2])===b[4])w.setBlock(b[0],b[1],b[2],b[3]);});
    priorizaMallas(w,ultima);ultima=null;estado('Se deshizo el último armado.',false);
  }
  function resumen(r){
    var c={};r.items.forEach(function(x){var k=x.clave+' · '+x.zona;c[k]=(c[k]||0)+1;});
    return Object.keys(c).map(function(k){return c[k]+' × '+k;}).join(' / ');
  }
  var bloque = null, campo = null, linea = null, msg = null, panelPropio = null;

  function estado(t, mal) { if (!msg) return; msg.textContent = t; msg.style.color = mal ? '#ffb4b4' : '#bff5c0'; }

  function guardar(frase) {
    try { localStorage.setItem('mc_frase', frase); } catch (e) {}
  }
  function enlace(frase) {
    var u = new URL(location.href);
    u.searchParams.set('w','plano');
    u.searchParams.set('f', frase);
    return u.toString();
  }

  /* Un solo bloque: el campo de la frase. Va arriba del panel de materiales. */
  function crearBloque() {
    if (bloque) return bloque;
    var caja = document.createElement('div');
    caja.id = 'mcFrase';
    caja.style.cssText = 'padding:8px 12px 6px;border-bottom:1px solid rgba(255,255,255,.10)';
    var t = document.createElement('div');
    t.textContent = 'Crea tu mundo con una frase';
    t.style.cssText = 'font:800 14px system-ui;margin-bottom:6px';
    caja.appendChild(t);

    campo = document.createElement('textarea');
    campo.maxLength=320;
    try{campo.value=localStorage.getItem('mc_frase')||'';}catch(e){}
    campo.oninput=function(){var r=leer(campo.value);linea.textContent=resumen(r);estado(r.avisos.join(' '),!r.items.length);};
    campo.placeholder = 'Ejemplo: tres pinos a la izquierda y una casa al centro';
    campo.style.cssText = 'width:100%;height:54px;box-sizing:border-box;border-radius:10px;border:1px solid #ffffff33;background:#0d1114;color:#fff;font:600 14px system-ui;padding:8px;resize:none';
    caja.appendChild(campo);

    var fila = document.createElement('div');
    fila.style.cssText = 'display:flex;gap:8px;margin-top:8px;flex-wrap:wrap';
    function boton(txt, fn) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = txt;
      b.style.cssText = 'flex:1 1 auto;padding:10px 12px;border-radius:10px;border:0;background:#2f7fd0;color:#fff;font:800 13px system-ui;touch-action:manipulation';
      b.onclick = fn; fila.appendChild(b); return b;
    }
    boton('Armar', function () {
      var frase = (campo.value || '').trim();
      if (!frase) {
        try { campo.focus(); } catch (e) {}
        estado('Escribe tu frase arriba. Ejemplo: tres pinos a la izquierda y una casa al centro.', false);
        if (msg) msg.style.color = '#ffe9a8';
        return;
      }
      var revisado=leer(frase);linea.textContent=resumen(revisado);
      if(!revisado.items.length){estado(revisado.avisos.join(' '),true);return;}
      guardar(frase);
      var w = window.__w;
      if (!w || !w.setBlock) {
        estado('Abriendo tu mundo con esa frase...', false);
        var r0=leer(frase);
        if(!r0.items.length){estado(r0.avisos.join(' '),true);return;}
        if(typeof window.__mcIniciarArmador!=='function'||!window.__mcIniciarArmador(r0.items)){estado('El mundo no esta listo para arrancar.',true);return;}
        cerrar();
        return;
      }
      if(w.WORLD!=='plano'){estado('Para armar, abre Mundo plano desde el selector.',true);return;}
      var r=revisado;
      estado(r.avisos.length ? r.avisos.join(' ') : 'Armando ' + r.items.length + ' pieza(s)...', r.avisos.length > 0 && !r.items.length);
      armar(r.items);
    });
    boton('Deshacer',deshacer);
    boton('Volver a empezar',function(){if(ultima)deshacer();campo.value='';linea.textContent='';campo.focus();});
    boton('Guardar', function () { guardar((campo.value || '').trim()); estado('Guardado en este telefono.', false); });
    boton('Compartir', function () {
      var frase = (campo.value || '').trim();
      if (!frase) { try { campo.focus(); } catch (e) {} estado('Escribe tu frase para compartirla.', false); if (msg) msg.style.color = '#ffe9a8'; return; }
      var u = enlace(frase);
      var wa = 'https://wa.me/?text=' + encodeURIComponent('Mira el mundo que arme en Mundo Cubos: ' + u);
      try { window.open(wa, '_blank'); } catch (e) {}
      estado('Enlace de ' + u.length + ' caracteres.', false);
    });
    caja.appendChild(fila);
    linea = document.createElement('div');
    linea.style.cssText = 'margin-top:8px;font:700 12px system-ui;color:#ffe9a8;min-height:14px';
    caja.appendChild(linea);
    msg = document.createElement('div');
    msg.style.cssText = 'margin-top:4px;font:600 12px system-ui;color:#bff5c0;min-height:14px';
    caja.appendChild(msg);
    bloque = caja;
    return caja;
  }

  /* La puerta: el panel de materiales con el campo de la frase arriba. */
  function abrir() {
    var mb = panelPropio ? null : window.__menuBiblioteca;
    if (mb && typeof mb.abrir === 'function') {
      try { mb.abrir(); } catch (e) {}
      var mp = document.getElementById('mbPanel');
      if (mp) {
        var bl = crearBloque();
        if (bl.parentNode !== mp) mp.insertBefore(bl, mp.children[1] || null);
        meterEstructuras(mp, bl);
        return;
      }
    }
    if (!panelPropio) {
      panelPropio = document.createElement('div');
      panelPropio.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);top:10vh;z-index:70;width:min(92vw,420px);max-height:80vh;overflow:auto;background:#14181cf2;border:2px solid #ffffff33;border-radius:14px;padding:8px;font:600 14px system-ui;color:#fff;box-shadow:0 10px 30px #0008';
      panelPropio.appendChild(crearBloque());
      var x = document.createElement('button');
      x.type = 'button';
      x.textContent = '\u2715';
      x.setAttribute('aria-label', 'Cerrar');
      x.style.cssText = 'position:absolute;top:6px;right:8px;width:32px;height:32px;border-radius:9px;border:0;background:#ffffff1f;color:#fff;font:800 16px system-ui;line-height:1';
      x.onclick = function (e) { e.preventDefault(); e.stopPropagation(); cerrar(); };
      panelPropio.appendChild(x);
      (document.getElementById('lobby')||document.body).appendChild(panelPropio);
      document.addEventListener('pointerdown', fuera, true);
    }
    (window.__w?document.body:(document.getElementById('lobby')||document.body)).appendChild(panelPropio);
    panelPropio.style.display = 'block';
  }
  function cerrar() { if (panelPropio) panelPropio.style.display = 'none'; }
  function fuera(e) {
    if (!panelPropio || panelPropio.style.display === 'none') return;
    if (panelPropio.contains(e.target)) return;
    cerrar();
  }

  /* La grua (estructuras precargadas) vive en el mismo panel, debajo de la frase. */
  function meterEstructuras(mp, despuesDe) {
    if (!mp || document.getElementById('mcEstructuras')) return;
    var lista = document.getElementById('bmList');
    if (!lista) return;
    var sec = document.createElement('div');
    sec.id = 'mcEstructuras';
    sec.style.cssText = 'padding:8px 12px 6px;border-bottom:1px solid rgba(255,255,255,.10)';
    var h = document.createElement('div');
    h.textContent = 'Estructuras';
    h.style.cssText = 'font:800 14px system-ui;margin-bottom:6px';
    sec.appendChild(h);
    sec.appendChild(lista);
    if (despuesDe && despuesDe.parentNode === mp) mp.insertBefore(sec, despuesDe.nextSibling);
    else mp.insertBefore(sec, mp.children[1] || null);
    if (!mp.__mcObs) {
      mp.__mcObs = new MutationObserver(function () { renombrar(mp); });
      mp.__mcObs.observe(mp, { childList: true, subtree: true, characterData: true });
    }
    renombrar(mp);
  }

  /* El panel se llama como lo llama Sam y el boton dice lo que hace. */
  function renombrar(mp) {
    if (!mp) return;
    var cab = mp.firstElementChild;
    if (cab) {
      var t = cab.firstElementChild;
      if (t && /^Biblioteca/i.test((t.textContent || '').trim())) t.textContent = 'Construir';
    }
    var bs = mp.querySelectorAll('button');
    for (var i = 0; i < bs.length; i++) {
      var b = bs[i];
      if (!b.dataset.mcArmar && (b.textContent || '').trim() === 'Armar') {
        b.dataset.mcArmar = '1';
        b.textContent = 'Crear el mundo';
      }
    }
  }

  /* Un solo boton de construir por mundo que construye: se va la grua suelta
     y se va la cuadricula suelta; las dos viven en el panel de arriba. */
  var MUNDO = (function () { try { return (new URLSearchParams(location.search).get('w') || 'principal').toLowerCase(); } catch (e) { return 'principal'; } })();
  var BATALLA = { fortnite: 1, re: 1, inframundo: 1 };

  function botonConstruir() {
    if (BATALLA[MUNDO]) return false;   /* los mundos de batalla tienen su propio control */
    var grua = document.getElementById('bBuild');
    if (!grua) return false;
    if (!document.getElementById('bConstruir')) {
      var b = document.createElement('button');
      b.id = 'bConstruir';
      b.type = 'button';
      b.textContent = 'Construir';
      b.setAttribute('aria-label', 'Construir: frase, estructuras y materiales');
      b.style.cssText = 'position:fixed;right:8px;top:524px;width:48px;height:48px;border-radius:14px;border:1px solid rgba(255,255,255,.28);background:rgba(18,22,30,.78);color:#fff;font:800 10px system-ui;line-height:1.05;padding:0;z-index:40;touch-action:manipulation';
      b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); abrir(); };
      document.body.appendChild(b);
    }
    return true;
  }
  /* El juego reescribe el style de esos botones a cada rato, asi que display:none
     por atributo no aguanta: la regla con !important si. */
  function ocultarPuertasViejas() {
    if (!document.getElementById('bBuild')) return;
    var css = '#bBuild,#bMenuBib{display:none !important}' +
      '#bMenu{top:412px !important}#bConstruir{top:468px !important}';
    var st = document.getElementById('mcOcultar');
    if (st) { if (st.textContent !== css) st.textContent = css; return; }
    st = document.createElement('style');
    st.id = 'mcOcultar';
    st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  }

  /* El cuadro "+" en la lista de mundos, junto a los demas mundos. */
  function cuadroCrear() {
    if (document.getElementById('w_crear')) return true;
    var ws = document.getElementById('wsel');
    if (!ws) return false;
    var grid = ws.querySelector('#lbMundosNuevos') || ws;
    var b = document.createElement('button');
    b.id = 'w_crear';
    b.type = 'button';
    b.setAttribute('aria-label', 'Crea tu mundo');
    b.style.cssText = 'position:relative;padding:0;border:4px dashed #8fb7d8;border-radius:10px;overflow:hidden;touch-action:manipulation;background:linear-gradient(180deg,#2a3a4a,#1a2430);height:96px;width:100%;text-align:left;color:#fff';
    var mas = document.createElement('div');
    mas.textContent = '+';
    mas.style.cssText = 'position:absolute;top:6px;right:10px;font:900 30px system-ui;line-height:1;opacity:.9';
    b.appendChild(mas);
    var cap = document.createElement('div');
    cap.style.cssText = 'position:absolute;left:0;right:0;bottom:0;padding:8px 10px;background:linear-gradient(180deg,#0000,#000b);color:#fff;font:800 15px system-ui';
    cap.textContent = 'Crea tu mundo';
    var sub = document.createElement('div');
    sub.style.cssText = 'font:600 11px system-ui;opacity:.92;margin-top:2px';
    sub.textContent = 'Con una frase y tus materiales';
    cap.appendChild(sub);
    b.appendChild(cap);
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); abrir(); });
    grid.appendChild(b);
    return true;
  }

  window.__mcMontarArmador=cuadroCrear;
  window.__mcAplicarArmador=armar;

  /* El mundo dice si construye con el estilo en linea de la grua. Mi propia regla
     tambien la esconde, asi que el estilo calculado no sirve como senal. */
  function sincronizarConstruir() {
    var grua = document.getElementById('bBuild');
    var b = document.getElementById('bConstruir');
    if (!b || !grua) return;
    var hay = grua.style.display !== 'none';
    b.style.display = hay ? 'block' : 'none';
    if (hay) ocultarPuertasViejas();
    else {
      var st = document.getElementById('mcOcultar');
      if (st && st.parentNode) st.parentNode.removeChild(st);
    }
  }

  function inicio() {
    var n = 0;
    var iv = setInterval(function () {
      var ws = document.getElementById('wsel');
      var visible = ws && getComputedStyle(ws).display !== 'none' && ws.getBoundingClientRect().height > 20;
      if (visible && !document.getElementById('w_crear')) cuadroCrear();
      if (botonConstruir()) sincronizarConstruir();
      if (++n > 400) clearInterval(iv);
    }, 500);
    var f = new URLSearchParams(location.search).get('f');
    if (f) {
      var m = 0;
      var iv2 = setInterval(function () {
        if (window.__ready === 1 && window.__w && window.__w.setBlock) {
          clearInterval(iv2);
          setTimeout(function () { var r = leer(f); armar(r.items); }, 1200);
        }
        if (++m > 600) clearInterval(iv2);
      }, 200);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inicio); else inicio();
})();
