/* 12 dic - orden de Sam: en vertical el lobby va girado 90 grados dentro de un marco de
   800x412 (medidas intercambiadas). El canvas del lobby se dimensionaba con el viewport
   (innerWidth/innerHeight), asi que se dibujaba para una pantalla vertical y el muneco
   salia diminuto. Ahora usa el marco cuando el index lo publica en __mcFrameW/__mcFrameH. */
var __mcW=function(){return window.__mcFrameW||window.innerWidth};
var __mcH=function(){return window.__mcFrameH||window.innerHeight};
/* Entrada de Mundo Cubos con la distribución de la captura de Free Fire de Sam.
   Posiciones medidas en fracción de ancho y alto (captura 1600x720). */
(function(){
'use strict';
try{window.__autoInicio=false}catch(e){}
try{document.addEventListener('DOMContentLoaded',function(){if(!window.__triedLobby){try{window.__autoInicio=false}catch(e){}}})}catch(e){}
if(document.getElementById('lobby'))return;
var P={prof:{l:4.2,t:.6},bars:{l:3.6,t:29.4,w:12.9},bottom:{l:4.7,t:89.6,w:53.4,h:8.3},
 mode:{l:72.5,t:77.5,w:23.8,h:6.4},start:{l:78.4,t:84.7,w:16.6,h:12.5},slot:{l:73.4,t:84.7,w:4.7,h:12.5},
 list:{l:87.2,t:8.3,w:8.4,h:58},chat:{l:4.7,t:82.6,w:26.6,h:6.3},logo:{l:73.4,t:.8},icons:{r:2.2,t:.7}};
var IC={
 cart:'<path d="M2 3h3l3 11h11l2-7H7" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="9" cy="19" r="2"/><circle cx="18" cy="19" r="2"/>',
 clover:'<circle cx="9" cy="9" r="3.1"/><circle cx="15" cy="9" r="3.1"/><circle cx="9" cy="14" r="3.1"/><circle cx="15" cy="14" r="3.1"/><path d="M12 15v7" stroke="currentColor" stroke-width="2" fill="none"/>',
 ticket:'<path d="M3 7h18v3.5a2 2 0 0 0 0 3.5V18H3v-4a2 2 0 0 0 0-3.5z"/>',
 list:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 11h8M8 15h6" stroke="#0b0f1a" stroke-width="2"/>',
 gift:'<rect x="3" y="9" width="18" height="12" rx="1"/><rect x="2" y="4" width="20" height="5" rx="1"/><path d="M12 4v17" stroke="#0b0f1a" stroke-width="2"/>',
 pack:'<rect x="5" y="6" width="14" height="15" rx="3"/><path d="M9 6V4.5a3 3 0 0 1 6 0V6" stroke="currentColor" stroke-width="2" fill="none"/>',
 gun:'<path d="M2 10h13l2-2h5v3.5h-4.5L15 15H9l-1-3H2z"/>',
 shirt:'<path d="M8 3l4 2 4-2 5 4-3 4-2-1v11H8V10L6 11 3 7z"/>',
 bolt:'<path d="M13 2L4 14h6l-1 8 9-12h-6z"/>',
 people:'<circle cx="9" cy="8" r="3.6"/><path d="M2 20c0-3.8 3.1-6 7-6s7 2.2 7 6z"/><circle cx="17.5" cy="9" r="2.7"/><path d="M16.5 14.2c3 .3 5.5 2.1 5.5 5.8h-4.2"/>',
 mail:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2.5 7l9.5 6.5L21.5 7" stroke="#0b0f1a" stroke-width="2" fill="none"/>',
 gear:'<circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2.6"/><circle cx="12" cy="12" r="7.4" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="2.6 2.6"/>'};
function ic(n){return '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">'+(IC[n]||'')+'</svg>'}
function mk(tag,cls,parent,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;if(parent)parent.appendChild(e);return e}
function box(n,o){n.classList.add('abs');if(o.l!=null)n.style.left=o.l+'%';if(o.r!=null)n.style.right=o.r+'%';if(o.t!=null)n.style.top=o.t+'%';if(o.w!=null)n.style.width=o.w+'%';if(o.h!=null)n.style.height=o.h+'%'}
var L=mk('div',null,document.body);L.id='lobby';
var cv=mk('canvas',null,L);cv.id='lbEsc';
var prof=mk('div',null,L,'<div class="ava"><em>54</em><i></i><b></b></div><div class="id">ID 675805</div>'+
 '<div class="cur"><s>'+ic('clover')+'</s>31,960</div><div class="cur"><s style="color:#7fd8ff">'+ic('bolt')+'</s>0 <span style="opacity:.65;font-size:1.6vh">+</span></div>');
prof.id='lbProf';box(prof,P.prof);
var logo=mk('div',null,L,'MUNDO CUBOS');logo.id='lbLogo';box(logo,P.logo);
var topR=mk('div',null,L,'<div class="ic tap" data-t="Amigos: el que esté conectado sale en la lista de la derecha">'+ic('people')+'</div>'+
 '<div class="ic tap" data-t="Correo: los avisos del juego llegan aquí">'+ic('mail')+'</div>'+
 '<div class="ic tap" data-t="Ajustes: sonido y calidad se cambian dentro del mundo">'+ic('gear')+'</div>');
topR.id='lbTopR';box(topR,P.icons);topR.style.display='none';
var bars=mk('div',null,L);bars.id='lbBars';box(bars,P.bars);
[['cart','TIENDA'],['clover','LUCK ROYALE'],['ticket','PASE BOOYAH'],['list','MISIONES'],['gift','EVENTOS']].forEach(function(o){
 var b=mk('div','bar tap',bars,'<s>'+ic(o[0])+'</s><span>'+o[1]+'</span>');b.setAttribute('data-p',o[1]);});
var bottom=mk('div',null,L);bottom.id='lbBottom';box(bottom,P.bottom);
[['pack','INVENTARIO'],['gun','ARMAS'],['shirt','PRESET'],['bolt','ESPECIAL']].forEach(function(o){
 mk('div','it tap',bottom,'<s>'+ic(o[0])+'</s>'+o[1]).setAttribute('data-p',o[1]);});

var mode=mk('div',null,L,'<div><div class="t1">MUNDO CUBOS</div><div class="t2"><span id="lbMundo">Mundo</span> \u00b7 CAMBIAR \u25b8</div></div><div class="side tap">'+ic('list')+'</div>');
mode.id='lbMode';box(mode,P.mode);
var slot=mk('div',null,L,'1<small>MUNDO</small>');slot.id='lbSlot';box(slot,P.slot);slot.classList.add('tap');
var start=mk('div',null,L,'INICIAR');start.id='lbStart';box(start,P.start);
// Sam (11 dic, 01:49): el modo de juego se elige AQUI, antes de entrar. Si no se toca,
// arranca en supervivencia, que ya es el defecto del juego (localStorage mc_mode).
var modoJuego=mk('div','abs tap',L,'');
modoJuego.id='lbModo';
modoJuego.style.cssText='left:72.5%;top:70.2%;width:23.8%;height:6.4%;display:flex;align-items:center;justify-content:center;'+
 'font:800 1.7vh/1.05 system-ui,sans-serif;text-align:center;white-space:normal;word-break:break-word;min-width:0;color:#fff;background:rgba(6,10,18,.72);border:2px solid #3a4a66;border-radius:8px;z-index:20;box-sizing:border-box;padding:0 2px';
function modoActual(){var m='survival';try{m=localStorage.getItem('mc_mode')==='creative'?'creative':'survival'}catch(e){}return m}
function pintaModo(){var m=modoActual();modoJuego.textContent=m==='creative'?'MODO: CREATIVO':'MODO: SUPERVIVENCIA';modoJuego.style.borderColor=m==='creative'?'#2f8f4f':'#3a4a66'}
modoJuego.addEventListener('click',function(e){
 e.preventDefault();e.stopPropagation();
 var n=modoActual()==='creative'?'survival':'creative';
 try{localStorage.setItem('mc_mode',n)}catch(x){}
 pintaModo();
});
pintaModo();
var gear=mk('div',null,L,ic('gear'));gear.id='lbGear';gear.style.cssText='position:absolute;width:6vh;height:6vh;left:'+P.mode.l+'%;top:70%';
gear.style.display='none';
var list=mk('div',null,L);list.id='lbList';box(list,P.list);
var chat=mk('div',null,L,'<div class="mic">'+ic('people')+'</div><div><b>Sistema</b>: <span id="lbChatM">bienvenido</span></div>');chat.id='lbChat';box(chat,P.chat);
var panel=mk('div',null,L,'<div class="x tap">&#10005;</div><h4>Elige tu mundo</h4>');panel.id='lbPanel';
var host=mk('div',null,panel);
var pname=mk('div',null,L,'<div class="x tap">&#10005;</div><h4>¿Cómo te llamas?</h4>');pname.id='lbPanel2';
var toastEl=mk('div',null,L);toastEl.id='lbToast';
/* 11 dic 19:56 · la tarjeta LUCK ROYALE vuelve a entrar al mundo de fortnite.
   El commit de las 01:45Z (tarjetas de cs2/warframe/poe2) se llevo el enlace y
   la barra volvio a decir "pronto". Aqui vuelve, con la misma forma que las
   tarjetas de mundo: pone w y v en la URL y navega. */
function entraMundo(id){
 /* 12 dic · la tarjeta guarda el mundo igual que el selector del index: antes
    solo ponia la w en la URL, y al salir con la ✕ el lobby volvia a
    "Continuar en Mundo plano" porque localStorage seguia con el mundo viejo. */
 try{localStorage.setItem('mc_world',id)}catch(e){}
 if(window.__ready){
  try{var u=new URL(location.href);u.searchParams.set('w',id);u.searchParams.set('v',Date.now());location.href=u.toString();return}catch(e){}
 }
 var p=document.getElementById('__prog');
 if(p)p.textContent='Todavia cargando el juego, espera un momento';
}
var ESTADO={'TIENDA':'no','LUCK ROYALE':'si','PASE BOOYAH':'no','MISIONES':'no','EVENTOS':'no',
 'INVENTARIO':'si','ARMAS':'si','PRESET':'si','ESPECIAL':'no'};
var PAN={'TIENDA':'La tienda todavía no existe: no hay monedas que gastar ni cosas que comprar. Cuando haya bloques o trajes de verdad, se abrirá aquí.',
 'LUCK ROYALE':'La ruleta de la suerte todavía no existe: no hay premios que dar.',
 'PASE BOOYAH':'El pase de temporada todavía no existe: no hay temporada.',
 'MISIONES':'Todavía no hay misiones que cumplir. Cuando las haya, se verán aquí.',
 'EVENTOS':'No hay eventos abiertos todavía.',
 'ESPECIAL':'Todavía no hay nada especial que usar.',
 'PRESET':'Aquí eliges tu personaje, tu ropa, tu peinado, tu estilo y tu mascota. Se guarda y entras al mundo así.'};

function marcaPronto(){
 document.querySelectorAll('#lbBars .bar,#lbBottom .it').forEach(function(el){
  var k=el.getAttribute('data-p');
  if(ESTADO[k]!=='no'||el.querySelector('em'))return;
  el.classList.add('pronto');
  var em=document.createElement('em');em.textContent='pronto';el.appendChild(em);
 });
}
setTimeout(marcaPronto,0);setTimeout(marcaPronto,600);
function inventarioHTML(){
 var inv=null,T=null;
 try{var w=window.__w;if(w){inv=w.inv;T=w.TYPES}}catch(e){}
 if(!inv){try{inv=JSON.parse(localStorage.getItem('mc_inv')||'null')}catch(e){}}
 if(!inv)return '<p>Tu inventario se llena dentro del mundo.</p>';
 var f='';for(var k in inv){var n=inv[k];if(!n)continue;var nom=(T&&T[k]&&T[k].n)||('Bloque '+k);
  f+='<div class="inv"><b>'+nom+'</b><span>'+n+'</span></div>'}
 return f?'<div class="invz">'+f+'</div>':'<p>Todavía no llevas bloques. Se consiguen rompiendo bloques en el mundo.</p>';
}
function armasHTML(){
 var t=[];try{var T=window.__w&&window.__w.TYPES;if(T)for(var i=1;i<T.length;i++)if(T[i]&&T[i].tool)t.push(T[i].n)}catch(e){}
 if(!t.length)t=['Pico','Hacha','Pala'];
 return '<p>Llevas tres herramientas: <b>'+t.join(', ')+'</b>. Se eligen en la barra de abajo dentro del mundo. Cada una rompe más rápido lo suyo: el pico la piedra, el hacha la madera, la pala la tierra. Con la mano también puedes golpear.</p>';
}
var pv=mk('div',null,L,'<div class="x tap">&#10005;</div><h4 id="lbPvT"></h4><div id="lbPvB"></div><div class="volver tap">Volver al lobby</div>');
pv.id='lbPanel3';
/* ---------- TU PERSONAJE: personaje, ropa, peinado, estilo y mascota ---------- */
var per=mk('div',null,L,'<div class="x tap">&#10005;</div><h4>TU PERSONAJE</h4>'+
 '<div class="pvw"><canvas id="lbAvaCv"></canvas><div id="lbAvaMascota"></div></div>'+
 '<div class="cats" id="lbAvaCat"></div><input id="lbPBuscar" type="text" placeholder="Buscar personaje" autocomplete="off" spellcheck="false"><div id="lbAvaFilas"></div>'+
 '<div class="pacc"><div class="tap" id="lbAvaAzar">Al azar</div><div class="tap" id="lbAvaOk">Listo</div></div>');
per.id='lbPanel4';
(function(){var ib=document.getElementById('lbPBuscar');
 if(ib) ib.addEventListener('input',function(){filtroPj=normaliza(ib.value.trim());pintaCat();});})();
var CATS=[['personaje','PERSONAJE'],['ropa','ROPA'],['peinado','PEINADO'],['estilo','ESTILO'],['mascota','MASCOTA']];
var catAct='personaje';
var FILAS={ropa:[['piel','Piel'],['camisa','Camisa'],['pantalon','Pantalón'],['zapatos','Zapatos']],
 peinado:[['pelo','Color de pelo']],estilo:[['gorro','Gorra'],['gafas','Gafas']]};
function PJ(){return window.PERSONAJE}
/* ---------- miniaturas de mascota (11 dic 2026) ----------
   Se dibujan con un atlas de imagenes ya generadas (26 celdas de 96x96): nada de cargar
   26 modelos en el telefono. El atlas va como data URI dentro de este archivo (no hay
   PNG externo). Nova sale con marcador neutro porque su modelo esta roto y hay que
   volver a subirlo; las mascotas que no estan en el atlas tambien llevan el marcador. */
/* El atlas va DENTRO del archivo como data URI: no hay PNG externo (GitHub rechaza
   binarios por el camino del editor). 672x384, celdas de 96, WebP calidad 82. */
var ATLAS_MASCOTAS_IMG = "data:image/png;base64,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";
var ATLAS_MASCOTAS = {"cell":96,"cols":7,"rows":4,"celdas":{"ninguna":{"x":0,"y":0},"astronaut":{"x":96,"y":0},"bao-samurai":{"x":192,"y":0},"cactus-boy":{"x":288,"y":0},"cool-alien":{"x":384,"y":0},"cool-bee":{"x":480,"y":0},"cool-pineapple":{"x":576,"y":0},"cool-taco":{"x":0,"y":96},"crimsom":{"x":96,"y":96},"cyberpal":{"x":192,"y":96},"eugenia":{"x":288,"y":96},"froggy":{"x":384,"y":96},"juanita":{"x":480,"y":96},"kiba":{"x":576,"y":96},"megan-the-fox":{"x":0,"y":192},"mushroom-fairy":{"x":96,"y":192},"old-moustache":{"x":192,"y":192},"robothead":{"x":288,"y":192},"shark-person":{"x":384,"y":192},"skull":{"x":480,"y":192},"teddy":{"x":576,"y":192},"two-tails":{"x":0,"y":288},"ember":{"x":96,"y":288},"kai":{"x":192,"y":288},"nova":{"x":288,"y":288},"sky":{"x":384,"y":288}}};
var ATLAS_MASC_URL = ATLAS_MASCOTAS_IMG;
function ATLAS_MASC(id,px){
  try{
    if(!id) id='ninguna';          /* la mascota vacia usa la celda "ninguna" del atlas */
    var c=ATLAS_MASCOTAS.celdas[id];
    if(!c) return null;
    if(id==='nova') return null;   /* su modelo esta roto: marcador neutro, no imagen rota */
    var f=px/ATLAS_MASCOTAS.cell;
    return {
      px:px,
      size:Math.round(ATLAS_MASCOTAS.cols*ATLAS_MASCOTAS.cell*f)+'px '+Math.round(ATLAS_MASCOTAS.rows*ATLAS_MASCOTAS.cell*f)+'px',
      pos:Math.round(-c.x*f)+'px '+Math.round(-c.y*f)+'px'
    };
  }catch(e){ return null; }
}
/* estilo para el HTML del renglon: comillas SIMPLES dentro del atributo style="..." */
function ATLAS_CSS(id,px){
  var m=ATLAS_MASC(id,px); if(!m) return '';
  return 'width:'+m.px+'px;height:'+m.px+'px;background-image:url(\''+ATLAS_MASCOTAS_IMG+'\');'+
    'background-size:'+m.size+';background-position:'+m.pos+';background-repeat:no-repeat';
}
function pintaMascotaArriba(id){
  try{
    var d=document.getElementById('lbAvaMascota'); if(!d) return;
    var px=Math.round(Math.min(__mcW(),__mcH())*0.075);
    var m=ATLAS_MASC(id,px);
    if(!m){ d.style.display='none'; return; }
    d.style.width=m.px+'px';
    d.style.height=m.px+'px';
    d.style.backgroundImage="url('"+ATLAS_MASCOTAS_IMG+"')";
    d.style.backgroundSize=m.size;
    d.style.backgroundPosition=m.pos;
    d.style.backgroundRepeat='no-repeat';
    d.style.display='block';
  }catch(e){}
}

(function cssMascotas(){
  if(document.getElementById('lbMascCss')) return;
  var st=document.createElement('style'); st.id='lbMascCss';
  st.textContent=
    '#lbPanel4 .fila .mni{flex:0 0 auto;width:34px;height:34px;border-radius:.6vh;background-repeat:no-repeat;'+
    'background-color:#1b2434;border:.2vh solid #37455e}'+
    '#lbPanel4 .fila .mni.sin{display:flex;align-items:center;justify-content:center;color:#8fa3bf;font:900 16px system-ui}'+
    '#lbPanel4 .pvw{position:relative}'+
    '#lbAvaMascota{position:absolute;right:3%;bottom:3%;background-repeat:no-repeat;background-color:#1b2434;'+
    'border:.2vh solid #37455e;border-radius:.8vh;display:none;z-index:2}';
  document.head.appendChild(st);
})();

/* ---------- rejilla de personajes con monito (12 dic 2026) ----------
   Antes la pestaña PERSONAJE eran 26 renglones de puro nombre: los 25
   descargados se veian igual que Sam y parecia que solo estaba el de cubos.
   Ahora cada uno es una tarjeta con su monito (del atlas que ya esta subido),
   su nombre, y el elegido con borde y palomita. Sam se dibuja con la misma
   funcion del muñeco de cubos, asi que no hace falta ninguna imagen nueva. */
var filtroPj='';
function normaliza(t){
  try{ return String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''); }
  catch(e){ return String(t||'').toLowerCase(); }
}
/* miniatura de Sam: dibuja el muñeco de cubos en un canvas aparte y recorta
   el cuadro al muñeco, para que no salga chiquito en medio de un cuadro vacio */
function miniaturaSam(){
  try{
    var cv=document.createElement('canvas');cv.width=160;cv.height=160;
    var c=cv.getContext('2d');
    var viejo=window.__personajeLobby;
    window.__personajeLobby=null;          /* que dibuje el de cubos, no el .glb elegido */
    try{ avatar(c,160,160,0,PJ().leer()); }finally{ window.__personajeLobby=viejo; }
    try{
      var d=c.getImageData(0,0,160,160).data, x0=160,y0=160,x1=-1,y1=-1;
      for(var y=0;y<160;y++)for(var x=0;x<160;x++){
        if(d[(y*160+x)*4+3]>8){ if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; }
      }
      if(x1>x0&&y1>y0){
        var m=6, w=x1-x0+1+2*m, h=y1-y0+1+2*m;
        var lado=Math.max(w,h);
        var cv2=document.createElement('canvas');cv2.width=lado;cv2.height=lado;
        var c2=cv2.getContext('2d');
        c2.drawImage(cv, x0-m-(lado-w)/2, y0-m-(lado-h)/2, w, h, 0,0, w,h);
        return cv2.toDataURL('image/png');
      }
    }catch(e){}
    return cv.toDataURL('image/png');
  }catch(e){ return ''; }
}
(function cssRejillaPj(){
  if(document.getElementById('lbPjCss')) return;
  var st=document.createElement('style'); st.id='lbPjCss';
  st.textContent=
    '#lbPanel4 #lbPBuscar{display:none;width:100%;box-sizing:border-box;margin:0 0 .8vh;padding:.9vh 1vh;'+
    'border-radius:.6vh;background:#0b1220;border:.14vh solid #33405c;color:#dfe7f5;'+
    'font:800 1.7vh system-ui;outline:none}'+
    '#lbPanel4 #lbPBuscar::placeholder{color:#8fa3bf}'+
    '#lbPanel4 .pgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:.8vh}'+
    '@media (min-width:520px){#lbPanel4 .pgrid{grid-template-columns:repeat(4,1fr)}}'+
    '#lbPanel4 .pcel{position:relative;display:flex;flex-direction:column;align-items:center;gap:.5vh;'+
    'padding:.7vh .3vh;border-radius:.8vh;background:#141c2b;border:.2vh solid #2a3547}'+
    '#lbPanel4 .pcel.on{border-color:#f5c211;background:#1d2740;box-shadow:0 0 1vh #f5c21155}'+
    '#lbPanel4 .pcel .pimg{width:64px;height:64px;border-radius:.6vh;background-color:#1b2434;'+
    'background-repeat:no-repeat;border:.16vh solid #37455e}'+
    '#lbPanel4 .pcel .pimg.sin{display:flex;align-items:center;justify-content:center;color:#8fa3bf;font:900 20px system-ui}'+
    '#lbPanel4 .pcel .pnom{font:800 1.3vh system-ui;line-height:1.15;text-align:center;width:100%;'+
    'overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#dfe7f5}'+
    '#lbPanel4 .pcel.gris .pimg{filter:grayscale(1) brightness(.62)}'+
    '#lbPanel4 .pcel.gris .pnom{opacity:.55}'+
    '#lbPanel4 .pcel .pchk{position:absolute;right:.3vh;top:.3vh;background:#1f7a4d;color:#fff;border-radius:50%;'+
    'width:2.4vh;height:2.4vh;min-width:16px;min-height:16px;display:flex;align-items:center;'+
    'justify-content:center;font:900 1.4vh system-ui}';
  document.head.appendChild(st);
})();

function pintaCat(){
 var h='';CATS.forEach(function(c){h+='<div class="cat tap'+(c[0]===catAct?' on':'')+'" data-cat="'+c[0]+'">'+c[1]+'</div>'});
 document.getElementById('lbAvaCat').innerHTML=h;
 var cfg=PJ().leer(),filas='';
 if(catAct==='personaje'){
  var miniSamUrl=miniaturaSam(),nPj=0;
  filas='<div class="pgrid">';
  PJ().PERSONAJES.forEach(function(p){
   if(filtroPj&&normaliza(p.nombre).indexOf(filtroPj)<0&&normaliza(p.id).indexOf(filtroPj)<0) return;
   nPj++;
   var on=cfg.personaje===p.id,css=(p.id==='sam')?'':ATLAS_CSS(p.id,64),img;
   if(p.id==='sam'&&miniSamUrl) img='<div class="pimg" style="background-image:url(\''+miniSamUrl+'\');background-size:contain;background-position:center"></div>';
   else if(css) img='<div class="pimg" style="'+css+'"></div>';
   else img='<div class="pimg sin">–</div>';
   filas+='<div class="pcel tap'+(on?' on':'')+(p.id==='nova'?' gris':'')+'" data-campo="personaje" data-valor="'+p.id+'">'+
     img+'<div class="pnom">'+p.nombre+'</div>'+(on?'<div class="pchk">✓</div>':'')+'</div>';
  });
  filas+='</div>';
  if(!nPj) filas='<div class="nota">Ninguno se llama asi. Borra el buscador para ver los 26.</div>';
 }else if(catAct==='mascota'){
  PJ().MASCOTAS.forEach(function(m){
   var mini=ATLAS_CSS(m.id,34);
   filas+='<div class="fila">'+
     (mini?'<div class="mni" style="'+mini+'"></div>':'<div class="mni sin">–</div>')+
     '<div class="tt">'+m.nombre+(m.ventaja?' <i>'+m.ventaja+'</i>':'')+'</div><div class="sw">'+
   '<div class="op tap'+(cfg.mascota===m.id?' on':'')+'" data-campo="mascota" data-valor="'+m.id+'">'+(cfg.mascota===m.id?'✓':'')+'</div></div></div>'});
  pintaMascotaArriba(cfg.mascota);
 }else{
  if(cfg.personaje!=='sam'){filas='<div class="nota">'+nombrePers(cfg.personaje)+' viene tal cual: para cambiar ropa, pelo o accesorios elige el personaje Sam.</div>'}
  else (FILAS[catAct]||[]).forEach(function(f){
   filas+='<div class="fila"><div class="tt">'+f[1]+'</div><div class="sw">';
   PJ().PALETA[f[0]].forEach(function(col){
    var on=cfg[f[0]]===col;
    filas+='<div class="sw2 tap'+(on?' on':'')+'" data-campo="'+f[0]+'" data-valor="'+col+'" style="background:'+(col||'#0b0f1a')+'">'+
     (col?(on?'✓':''):'<s>sin</s>')+'</div>'});
   filas+='</div></div>'});
 }
 document.getElementById('lbAvaFilas').innerHTML=filas;
 var ib=document.getElementById('lbPBuscar');
 if(ib){ ib.style.display=(catAct==='personaje')?'block':'none';
  if(catAct!=='personaje'&&ib.value){ ib.value='';filtroPj=''; } }
}
function nombrePers(id){var p=PJ().PERSONAJES.filter(function(x){return x.id===id})[0];return p?p.nombre:id}
function pintaAva(){
 var cv=document.getElementById('lbAvaCv');if(!cv)return;
 var w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;
 var d=Math.min(2,window.devicePixelRatio||1);
 if(cv.width!==Math.round(w*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}
 var c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);
 var g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#33436b');g.addColorStop(1,'#141d33');
 c.fillStyle=g;c.fillRect(0,0,w,h);
 c.fillStyle='rgba(120,150,255,.16)';c.beginPath();c.ellipse(w*.5,h*.93,w*.34,h*.07,0,0,6.3);c.fill();
 var vw=Math.max(240,w),vh=Math.max(420,h*1.9);
 c.save();c.scale(w/vw,h/vh);
 avatar(c,vw,vh,Math.sin(performance.now()/900)*vh*.006);
 c.restore();
}
function abrePersonaje(cat){
 closeP();catAct=cat||'personaje';per.style.display='block';
 pintaCat();setTimeout(pintaAva,30);
}
per.addEventListener('click',function(e){
 var t=e.target.closest('[data-cat]');
 if(t){catAct=t.getAttribute('data-cat');pintaCat();return}
 var o=e.target.closest('[data-campo]');
 if(o){var c=o.getAttribute('data-campo'),v=o.getAttribute('data-valor');
  if(c==='mascota'&&PJ().leer().mascota===v)v='';
  PJ().cambiar(c,v);pintaCat();pintaAva();return}
 if(e.target.closest('#lbAvaAzar')){PJ().alAzar();pintaCat();pintaAva();return}
 if(e.target.closest('#lbAvaOk')){try{PJ().pedirPresentacion()}catch(x){}closeP();toast('Guardado. Entras al mundo con este personaje.');return}
});
document.getElementById('lbAvaAzar')&&0;
/* ---------- EQUIPO ---------- */
var eqp=mk('div',null,L,'<div class="x tap">&#10005;</div><h4>EQUIPO</h4><div id="lbEqCuerpo"></div>');
eqp.id='lbPanel5';
var eqColor='#f5c211';
function EQ(){return window.EQUIPO}
function eqHTML(){
 var e=EQ().leer(), eqs=EQ().equipos(), h='';
 if(e){
  var m=(eqs[e.nombre]&&eqs[e.nombre].miembros)||[EQ().nombre()];
  h+='<div class="eqyo" style="border-color:'+e.color+'">'+
   '<div class="eqnom"><i style="background:'+e.color+'"></i>'+e.nombre+'</div>'+
   '<div class="eqsub">Mundo del equipo: '+e.mundo+'</div>'+
   '<div class="eqmem">'+m.map(function(n){return '<span>'+n.replace(/[<>&]/g,'')+'</span>'}).join('')+'</div>'+
   '<div class="nota">Al pulsar INICIAR entras a ese mundo, así que caen juntos.</div>'+
   '<div class="pacc"><div class="tap" id="lbEqSalir">Salir del equipo</div></div></div>';
 }
 h+='<div class="eqcrear"><div class="tt">'+(e?'Cambiar de equipo':'Crear un equipo')+'</div>'+
  '<input id="lbEqNom" maxlength="16" placeholder="Nombre del equipo">'+
  '<div class="sw" id="lbEqCols">'+EQ().COLORES.map(function(c){return '<div class="sw2 tap'+(c===eqColor?' on':'')+'" data-eqc="'+c+'" style="background:'+c+'"></div>'}).join('')+'</div>'+
  '<div class="pacc"><div class="tap" id="lbEqCrear">Crear equipo</div></div></div>';
 var lista='';
 for(var k in eqs){var t=eqs[k];if(t.mio)continue;
  lista+='<div class="eqfila"><i style="background:'+t.color+'"></i><b>'+t.nombre+'</b><s>'+t.miembros.length+' · '+t.mundo+'</s>'+
   '<div class="tap unir" data-eqn="'+t.nombre+'" data-eqc="'+t.color+'" data-eqw="'+t.mundo+'">Unirse</div></div>'}
 h+='<div class="tt" style="margin-top:1.2vh">Equipos en línea</div>'+
  (lista||'<div class="nota">Todavía no hay otros equipos. Crea uno y pásale el nombre a tus amigos.</div>');
 return h;
}
function pintaEq(){
 var c=document.getElementById('lbEqCuerpo');if(!c)return;
 var i=document.getElementById('lbEqNom');
 if(i&&document.activeElement===i)return;   /* no borrar lo que el jugador esta escribiendo */
 var v=i?i.value:'';c.innerHTML=eqHTML();
 if(v){var n=document.getElementById('lbEqNom');if(n&&!n.value)n.value=v}
}
function abreEquipo(){closeP();pintaEq();eqp.style.display='block'}
eqp.addEventListener('click',function(ev){
 var c=ev.target.closest('[data-eqc]');
 if(c&&c.classList.contains('sw2')){eqColor=c.getAttribute('data-eqc');pintaEq();return}
 if(ev.target.closest('#lbEqCrear')){var i=document.getElementById('lbEqNom');var v=i?i.value:'';
  if(!v||!v.trim()){toast('Ponle un nombre al equipo');return}
  EQ().crear(v,eqColor);toast('Equipo creado: '+v);pintaEq();return}
 var u=ev.target.closest('[data-eqn]');
 if(u){EQ().unirse(u.getAttribute('data-eqn'),u.getAttribute('data-eqc'),u.getAttribute('data-eqw'));
  toast('Te uniste a '+u.getAttribute('data-eqn'));pintaEq();return}
 if(ev.target.closest('#lbEqSalir')){EQ().salir();toast('Saliste del equipo');pintaEq();return}
});
try{EQ().alCambiar(function(){if(eqp.style.display!=='none')pintaEq()})}catch(e){}
var ws=document.getElementById('wsel');if(ws)host.appendChild(ws);
/* ---------- nueve mundos nuevos (11 dic 2026) ----------
   Cada tarjeta entra a ?w=<id>, igual que las de siempre: pone w y v en la URL y
   navega. Si el mundo todavia no esta subido, la tarjeta va igual y el mundo carga
   cuando el publicador lo suba. Los iconos y las descripciones no los invento: van
   pendientes de lo que mande el agente de cada mundo. */
/* [id, nombre, color de respaldo, descripcion (opcional)].
   La portada sale de window.PORTADAS[id] si el mundo la dejo; si no, se dibuja una automatica. */
/* Portada automatica: el mismo dibujo que hace el index cuando un mundo no trae
   imagen propia (cielo, suelo y bultos en un canvas de 320x150). Asi ninguna
   tarjeta del lobby se queda en color plano. */
var __portadasAuto={};
function portadaAuto(k){
  try{
    if(__portadasAuto[k]) return __portadasAuto[k];
    var cv=document.createElement('canvas');cv.width=320;cv.height=150;
    var g=cv.getContext('2d');
    var ci=null,no=null;
    try{ ci=(window.MUNDOS&&window.MUNDOS.cielo&&window.MUNDOS.cielo[k])||null; }catch(e){}
    try{ no=(window.MUNDOS&&window.MUNDOS.noche&&window.MUNDOS.noche[k])||null; }catch(e){}
    var hexi=function(v,d){ return '#'+('000000'+((v||d)>>>0).toString(16)).slice(-6); };
    var gr=g.createLinearGradient(0,0,0,150);gr.addColorStop(0,hexi(ci,0x9ec9e8));gr.addColorStop(1,hexi(no,0x2a5a3a));
    g.fillStyle=gr;g.fillRect(0,0,320,150);
    g.fillStyle='#ffffff22';
    for(var i=0;i<5;i++){g.beginPath();g.ellipse(40+i*62,26+(i%2)*12,26,9,0,0,6.3);g.fill();}
    if(k==='desierto'){g.fillStyle='#e2c88e';g.fillRect(0,64,320,86);g.fillStyle='#d3b273';
      for(var i=0;i<4;i++){g.beginPath();g.ellipse(50+i*80,104,60,22,0,0,6.3);g.fill();}}
    else if(k==='nieve'){g.fillStyle='#eef6ff';g.fillRect(0,64,320,86);g.fillStyle='#cfe2f0';
      for(var i=0;i<4;i++){g.beginPath();g.ellipse(60+i*80,102,54,20,0,0,6.3);g.fill();}}
    else if(k==='islas'||k==='flotantes'){g.fillStyle='#2f6fa8';g.fillRect(0,64,320,86);g.fillStyle='#5aa04a';
      for(var i=0;i<5;i++){g.beginPath();g.ellipse(30+i*68,92+(i%2)*20,34,16,0,0,6.3);g.fill();}}
    else if(k==='montanas'){g.fillStyle='#6b7280';
      for(var i=0;i<3;i++){g.beginPath();g.moveTo(20+i*110,150);g.lineTo(90+i*110,40);g.lineTo(160+i*110,150);g.closePath();g.fill();}
      g.fillStyle='#e5e7eb';
      for(var i=0;i<3;i++){g.beginPath();g.moveTo(74+i*110,72);g.lineTo(90+i*110,40);g.lineTo(106+i*110,72);g.closePath();g.fill();}}
    else if(k==='inframundo'){g.fillStyle='#2a1210';g.fillRect(0,64,320,86);g.fillStyle='#a83a1a';
      for(var i=0;i<6;i++){g.beginPath();g.ellipse(30+i*54,120+(i%2)*14,26,10,0,0,6.3);g.fill();}
      g.fillStyle='#ff7a2a';g.fillRect(0,120,320,6);}
    else if(k==='pueblo'){g.fillStyle='#6cb84f';g.fillRect(0,64,320,86);
      g.fillStyle='#9a9a9a';g.fillRect(96,74,128,64);
      g.fillStyle='#2f7fd0';g.fillRect(148,94,24,18);
      g.fillStyle='#b5793a';g.fillRect(100,78,34,22);g.fillRect(186,78,34,22);g.fillRect(140,70,40,16);
      g.fillStyle='#4a7f4a';g.fillRect(0,132,320,18);}
    else if(k==='plano'){g.fillStyle='#7fd36a';g.fillRect(0,64,320,86);g.strokeStyle='#ffffff33';g.lineWidth=1;
      for(var i=0;i<9;i++){g.beginPath();g.moveTo(i*40,64);g.lineTo(i*40,150);g.stroke();}
      for(var j=0;j<4;j++){g.beginPath();g.moveTo(0,64+j*20);g.lineTo(320,64+j*20);g.stroke();}}
    else{g.fillStyle='#4f9a44';g.fillRect(0,64,320,86);g.fillStyle='#3d7a35';
      for(var i=0;i<6;i++){g.beginPath();g.arc(30+i*52,88+(i%3)*18,13,0,6.3);g.fill();}
      g.fillStyle='#8a8a8a';g.fillRect(150,96,26,30);}
    var url=cv.toDataURL('image/jpeg',0.72);
    __portadasAuto[k]=url;
    return url;
  }catch(e){ return null; }
}
/* Un mundo sin archivo no se muestra: una tarjeta que abre la nada es peor que
   no tener tarjeta. Estos cuatro se estan construyendo; en cuanto su
   mundo-<clave>.js responda 200, la tarjeta aparece sola, sin tocar el archivo. */
var MUNDOS_LISTOS={cs2:1,deadlock:1,warframe:1,poe2:1};
function probarMundo(k,cuando){
  try{
    if(!window.fetch) return;
    window.fetch('mundo-'+k+'.js',{method:'HEAD'}).then(function(r){
      try{ if(r&&r.ok) cuando(true); }catch(e){}
    })['catch'](function(){});
  }catch(e){}
}

var MUNDOS_NUEVOS = [
  ['cs2',      'Counter-Strike', '#8a6a2b', 'Rondas 5v5, sitio de bomba y primera a 5'],
  ['deadlock', 'Deadlock',       '#3f5f8a', ''],
  ['dota',     'Dota 2',         '#7a2b2b', ''],
  ['rivals',   'Marvel Rivals',  '#2b4f8a', ''],
  ['robrun',   'ROB RUN',        '#2b7a6a', ''],
  ['bongo',    'Bongo Cat',      '#8a5a2b', ''],
  ['poe2',     'Path of Exile 2','#5a3a2b', 'Mazmorra con botin y jefe'],
  ['warframe', 'Warframe',       '#3a3f5a', 'Aguanta 5 oleadas y sal de la nave con vida']
  /* GTA VI fuera: su mundo todavia no esta servido y una tarjeta muerta es peor que
     no tenerla. Cuando el mundo se sirva, se vuelve a poner aqui. */
];
/* OJO: el index reconstruye #wsel con innerHTML='' (lo hace en dos sitios), asi que la
   rejilla se puede quedar fuera. Por eso NO se usa una bandera de "ya dibujado": se
   guarda la rejilla y en cada revision, si no esta dentro del #wsel actual, se vuelve
   a meter. */
var gridNuevos=null;
/* 12 dic - Sam: el selector que tenia (carrusel "Lanzado recientemente", categorias por tipo
   de juego y las tarjetas de dron y avion) se fue cuando se limpio el constructor duplicado
   de juego.js. Vuelve aqui, dentro de lobby.js, encima de la rejilla y sin duplicar mundos. */
function tarjetaMundo(m,compacto,accion){
  var b=document.createElement('button');
  b.id='w_'+m[0];
  var port=null;
  try{ if(window.PORTADAS && window.PORTADAS[m[0]]) port=window.PORTADAS[m[0]]; }catch(e){}
  if(!port){ port=portadaAuto(m[0]); }
  b.style.cssText='position:relative;padding:0;border:4px solid #373737;border-radius:10px;overflow:hidden;'+
    'text-align:left;touch-action:manipulation;height:96px;'+
    'background:'+(port?('#101820 url("'+port+'") center/cover no-repeat'):m[2]);
  try{ if(port&&window.PORTADAS&&window.PORTADAS[m[0]]===port) b.__portadaAplicada=port; }catch(e){}
  var cap=document.createElement('div');
  cap.style.cssText='position:absolute;left:0;right:0;bottom:0;padding:7px 9px;'+
    'background:linear-gradient(180deg,#0000,#000c);color:#fff;font:800 '+(compacto?'12px':'14px')+' system-ui;line-height:1.15';
  var nom=document.createElement('div');
  nom.className='lbNom';
  nom.textContent=m[1];
  cap.appendChild(nom);
  if(m[3]&&!compacto){
    var des=document.createElement('div');
    des.textContent=m[3];
    des.style.cssText='font:600 10px system-ui;color:#dbe6f5;margin-top:2px';
    cap.appendChild(des);
  }
  b.appendChild(cap);
  b.addEventListener('click',function(e){
    try{e.preventDefault();e.stopPropagation()}catch(_e){}
    if(accion)accion();else seleccionaMundo(m[0],b);
  });
  return b;
}
function tituloSeccion(t){
  var d=document.createElement('div');
  d.textContent=t;
  d.style.cssText='font:800 14px system-ui;color:#fff;margin-top:8px';
  return d;
}
function rejillaNuevos(){
  if(gridNuevos) return gridNuevos;
  var g=document.createElement('div');
  g.id='lbMundosNuevos';
  g.style.cssText='display:flex;flex-direction:column;gap:8px;width:100%;margin-top:10px';
  var EXCL={'mario2':1,'fortnite-v16':1};
  var LM=(window.LISTA_MUNDOS&&window.LISTA_MUNDOS.mundos)?window.LISTA_MUNDOS.mundos:[];
  var PORCLAVE={};
  LM.forEach(function(m){ if(m&&m.clave&&!EXCL[m.clave]) PORCLAVE[m.clave]=[m.clave,m.nombre||m.clave,'#222',m.lugar||'']; });
  var PUBLICADOS=LM.filter(function(m){return m&&m.clave&&!EXCL[m.clave]&&m.publicado!==false}).map(function(m){return m.clave});
  /* ---- 1) carrusel "Lanzado recientemente": destacados primero y despues los de los ultimos 7 dias ---- */
  var FECHAS={};
  LM.forEach(function(m){ if(m&&m.clave&&m.fecha) FECHAS[m.clave]=m.fecha; });
  var esNuevo=function(k){ var f=FECHAS[k]; if(!f) return false; var t=Date.parse(f+'T00:00:00'); return isFinite(t)&&(Date.now()-t)<7*86400000; };
  var DESTACADOS=PUBLICADOS.slice().sort(function(a,b){ return (FECHAS[b]||'').localeCompare(FECHAS[a]||''); }).slice(0,4);
  var CAR=[];
  DESTACADOS.forEach(function(k){ if(PORCLAVE[k]&&CAR.indexOf(k)<0) CAR.push(k); });
  PUBLICADOS.forEach(function(k){ if(PORCLAVE[k]&&esNuevo(k)&&CAR.indexOf(k)<0) CAR.push(k); });
  if(CAR.length){
    g.appendChild(tituloSeccion('Lanzado recientemente'));
    var rr=document.createElement('div');
    rr.style.cssText='display:flex;gap:10px;overflow-x:auto;padding-bottom:6px;width:100%;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch';
    CAR.forEach(function(k){
      var c=tarjetaMundo(PORCLAVE[k]);   /* misma tarjeta que la rejilla, no miniatura */
      c.id='wcar_'+k;   /* el carrusel repite mundos que tambien estan en su categoria: id propio para no duplicar ids */
      c.style.flex='0 0 calc(50% - 5px)';c.style.minWidth='calc(50% - 5px)';c.style.maxWidth='calc(50% - 5px)';c.style.scrollSnapAlign='start';
      var esD=DESTACADOS.indexOf(k)>=0;
      var tg=document.createElement('div');
      tg.textContent=esD?'Destacado':'Nuevo';
      tg.style.cssText='position:absolute;top:6px;left:6px;padding:3px 7px;border-radius:6px;background:'+(esD?'#c2410c':'#d9a300')+';color:#fff;font:800 10px system-ui';
      c.appendChild(tg);
      rr.appendChild(c);
    });
    var rrWrap=document.createElement('div');
    rrWrap.style.cssText='position:relative;width:100%';
    var arrCss='position:absolute;top:50%;transform:translateY(-50%);z-index:5;width:34px;height:56px;border-radius:10px;border:0;background:#000a;color:#fff;font:800 26px system-ui;display:none;align-items:center;justify-content:center';
    var arrIzq=document.createElement('button');arrIzq.textContent='\u2039';arrIzq.setAttribute('aria-label','Anterior');arrIzq.style.cssText=arrCss+';left:-6px';
    var arrDer=document.createElement('button');arrDer.textContent='\u203a';arrDer.setAttribute('aria-label','Siguiente');arrDer.style.cssText=arrCss+';right:-6px';
    arrIzq.onclick=function(){rr.scrollBy({left:-320,behavior:'smooth'})};
    arrDer.onclick=function(){rr.scrollBy({left:320,behavior:'smooth'})};
    function arrUpd(){var sobra=rr.scrollWidth-rr.clientWidth>8;
      arrIzq.style.display=(sobra&&rr.scrollLeft>4)?'flex':'none';
      arrDer.style.display=(sobra&&rr.scrollLeft<rr.scrollWidth-rr.clientWidth-4)?'flex':'none';
      /* la tarjeta del carrusel tiene que medir lo mismo que la de la rejilla: se copia su alto */
      try{var gm=[].slice.call(g.querySelectorAll('button[id^="w_"]')).find(function(b){return b.offsetHeight>0});if(gm){var hh=gm.offsetHeight;
        if(hh>0)[].slice.call(rr.children).forEach(function(cc){cc.style.setProperty('height',hh+'px','important')})}}catch(e){}}
    rr.addEventListener('scroll',arrUpd);addEventListener('resize',arrUpd);setTimeout(arrUpd,400);
    g.__arrUpd=arrUpd;   /* el panel esta oculto cuando se arma: las flechas se recalculan al abrirlo */
    rrWrap.appendChild(rr);rrWrap.appendChild(arrIzq);rrWrap.appendChild(arrDer);
    g.appendChild(rrWrap);
  }
  /* ---- 2) categorias por tipo de juego: cada mundo una vez, en la suya ---- */
  var CATS=(window.LISTA_MUNDOS&&window.LISTA_MUNDOS.categorias&&window.LISTA_MUNDOS.categorias.length)
    ?window.LISTA_MUNDOS.categorias.map(function(c){return [c.nombre,(c.mundos||[]).slice()]})
    :[['Mundos del motor',['principal','plano','islas','desierto','nieve','flotantes','pueblo']],
      ['Mundos de juego',['mario','bob','re','futurista','montanas','inframundo','fortnite','dragonball','pocoyo','harry','panales','backyardigans','cs2','warframe','poe2','gtavi','deadlock']]];
  var PUESTOS={}, SECS=[];
  CATS.forEach(function(cat){
    var ks=cat[1].filter(function(k){return PORCLAVE[k]&&!PUESTOS[k]});
    if(!ks.length) return;
    var gr=document.createElement('div');
    gr.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%';
    ks.forEach(function(k){PUESTOS[k]=1;gr.appendChild(tarjetaMundo(PORCLAVE[k]))});
    SECS.push([cat[0],gr]);
  });
  var resto=Object.keys(PORCLAVE).filter(function(k){return !PUESTOS[k]});
  if(resto.length){
    var gr3=document.createElement('div');
    gr3.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%';
    resto.forEach(function(k){PUESTOS[k]=1;gr3.appendChild(tarjetaMundo(PORCLAVE[k]))});
    SECS.push(['Otros mundos',gr3]);
  }
  /* 12 dic - Sam: cada seccion en su pagina, con botones debajo del carrusel; no todas
     apiladas. La seccion elegida se recuerda. */
  var barra=document.createElement('div');
  barra.id='lbSec';
  barra.style.cssText='display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 4px';
  var secAct=0;
  try{var gs=parseInt(localStorage.getItem('mc_sec')||'0',10);if(gs>=0)secAct=gs}catch(e){}
  function pintaSec(i){
    if(!SECS.length)return;
    secAct=(i>=0&&i<SECS.length)?i:0;
    [].slice.call(barra.children).forEach(function(b,ix){
      var on=ix===secAct;
      b.setAttribute("aria-pressed",String(on));
      b.style.cssText='padding:7px 10px;border-radius:8px;border:2px solid '+(on?'#f5c211':'#3a4a66')+
        ';background:'+(on?'#f5c211':'#16223a')+';color:'+(on?'#101820':'#dfe7f5')+';font:800 12px system-ui;touch-action:manipulation';
    });
    SECS.forEach(function(sec,ix){sec[1].style.display=(ix===secAct)?'grid':'none'});
    try{localStorage.setItem('mc_sec',String(secAct))}catch(e){}
    barra.__act=secAct;
    if(g.__arrUpd)g.__arrUpd();
  }
  SECS.forEach(function(sec,ix){
    var b=document.createElement('button');
    b.textContent=sec[0];
    b.addEventListener('click',function(e){try{e.preventDefault();e.stopPropagation()}catch(_e){}pintaSec(ix)});
    barra.appendChild(b);
  });
  g.appendChild(barra);
  SECS.forEach(function(sec){g.appendChild(sec[1])});
  /* ---- 3) juegos que no son de cubos: dron y avion, con su enlace propio ---- */
  try{
    window.PORTADAS=window.PORTADAS||{};
    var __cub=function(dib){var cv=document.createElement('canvas');cv.width=320;cv.height=150;var gg=cv.getContext('2d');
      var grd=gg.createLinearGradient(0,0,0,150);grd.addColorStop(0,'#7fb6e8');grd.addColorStop(.60,'#cfe6f7');grd.addColorStop(.61,'#3f6d3a');grd.addColorStop(1,'#2c4d2a');
      gg.fillStyle=grd;gg.fillRect(0,0,320,150);
      gg.fillStyle='#ffffff55';for(var i=0;i<4;i++){gg.beginPath();gg.ellipse(46+i*76,24+(i%2)*14,28,10,0,0,6.3);gg.fill()}
      dib(gg);return cv.toDataURL('image/jpeg',.75)};
    if(!window.PORTADAS.dron) window.PORTADAS.dron=__cub(function(gg){
      gg.strokeStyle='#1b2430';gg.lineWidth=5;gg.beginPath();
      gg.moveTo(150,66);gg.lineTo(114,50);gg.moveTo(170,66);gg.lineTo(206,50);
      gg.moveTo(150,76);gg.lineTo(114,92);gg.moveTo(170,76);gg.lineTo(206,92);gg.stroke();
      gg.fillStyle='#1b2430';[[114,50],[206,50],[114,92],[206,92]].forEach(function(p){gg.beginPath();gg.ellipse(p[0],p[1],17,5,0,0,6.3);gg.fill()});
      gg.fillRect(144,62,32,18);gg.fillStyle='#3ecf7a';gg.fillRect(156,67,9,6)});
    if(!window.PORTADAS.avion) window.PORTADAS.avion=__cub(function(gg){
      gg.fillStyle='#eef2f6';gg.beginPath();
      gg.moveTo(160,28);gg.lineTo(171,74);gg.lineTo(212,94);gg.lineTo(212,102);gg.lineTo(171,90);gg.lineTo(169,114);gg.lineTo(181,122);gg.lineTo(181,127);gg.lineTo(160,122);gg.lineTo(139,127);gg.lineTo(139,122);gg.lineTo(151,114);gg.lineTo(149,90);gg.lineTo(108,102);gg.lineTo(108,94);gg.lineTo(149,74);gg.closePath();gg.fill();
      gg.fillStyle='#c3cfda';gg.fillRect(156,56,8,44)});
    var grNC=document.createElement('div');
    grNC.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%';
    var cdron=tarjetaMundo(['dron','Dron (dentro del mundo)','#222','Entra al mundo y toca DRON'],false,function(){
      pidePantallaCompleta();
      try{closeP()}catch(e){}
      seleccionaMundo('principal',null);
      try{var b=document.getElementById('lbStart');if(b)b.click()}catch(e){}
    });
    var cavion=tarjetaMundo(['avion','Juego del avión','#222','Simulador de vuelo F16'],false,abreAvion);
    grNC.appendChild(cdron);grNC.appendChild(cavion);
    /* tambien es una seccion con su boton, como las categorias */
    SECS.push(['Juegos que no son de cubos',grNC]);
    var bNC=document.createElement('button');
    bNC.textContent='Juegos que no son de cubos';
    bNC.addEventListener('click',function(e){try{e.preventDefault();e.stopPropagation()}catch(_e){}pintaSec(SECS.length-1)});
    barra.appendChild(bNC);
    g.appendChild(grNC);
  }catch(e){}
  pintaSec(secAct);
  gridNuevos=g;
  try{marcaMundo(worldKey())}catch(e){}
  return g;
}
/* 12 dic - Sam: no todos los mundos nuevos se abrian en pantalla completa. La peticion
   vivia en un solo toque del index y si ese fallaba no se volvia a pedir. Ahora se pide en
   cada toque de tarjeta y en INICIAR, para todos los mundos, dron y avion incluidos. */
function abreAvion(){
  if(document.getElementById('mcVuelo'))return;
  pidePantallaCompleta();
  closeP();
  var wrap=document.createElement('section'),frame=document.createElement('iframe'),back=document.createElement('button');
  wrap.id='mcVuelo';wrap.style.cssText='position:absolute;inset:0;z-index:2147483646;background:#08121c';
  var sealStyle=document.createElement('style');sealStyle.textContent='body:has(#mcVuelo) #selloVersion{visibility:hidden!important}';wrap.appendChild(sealStyle);
  frame.title='Juego del avión';frame.style.cssText='position:absolute;inset:0;width:100%;height:100%;border:0';
  frame.addEventListener('load',function(){
    try{var doc=frame.contentDocument;if(doc&&doc.getElementById('view')){var st=doc.createElement('style');st.textContent='#gira{display:none!important}';doc.head.appendChild(st);}}catch(e){}
  });
  frame.src='aviones/index.html';
  back.type='button';back.textContent='Volver';back.style.cssText='position:absolute;z-index:1;left:50%;transform:translateX(-50%);top:12px;padding:9px 12px;border-radius:8px;background:#0a1926;color:#fff;border:1px solid #9ab6d2';
  back.onclick=function(){wrap.remove();abreMundosPanel()};
  wrap.appendChild(frame);wrap.appendChild(back);L.appendChild(wrap);
}
function pidePantallaCompleta(){
  try{
    if(document.fullscreenElement) return true;
    var el=document.documentElement;
    var p=el.requestFullscreen?el.requestFullscreen({navigationUI:'hide'}):(el.webkitRequestFullscreen?el.webkitRequestFullscreen():null);
    if(p&&p.then)p.then(function(){if(screen.orientation&&screen.orientation.lock)return screen.orientation.lock('landscape')}).catch(function(){});
  }catch(e){}
  try{ if(screen.orientation&&screen.orientation.lock){var q=screen.orientation.lock('landscape');if(q&&q.catch)q.catch(function(){})} }catch(e){}
  return false;
}
window.__mcPantallaCompleta=pidePantallaCompleta;
/* Regla central, no una lista: cualquier toque en la pagina, de cualquier juego presente
   o futuro, pide pantalla completa y horizontal si aun no se esta en ella. */
try{document.addEventListener('click',function(){try{if(!document.fullscreenElement)pidePantallaCompleta()}catch(e){}},true)}catch(e){}
/* Marca la tarjeta del mundo elegido. Solo cambia el borde de esa tarjeta; no
   toca el dibujo, ni el tamano, ni el texto. */
function marcaMundo(id){
  try{
    var g=document.getElementById('lbMundosNuevos');if(!g)return 0;
    var n=0;
    [].slice.call(g.querySelectorAll('button[id^="w_"]')).forEach(function(b){
      if(b.id==='w_'+id){b.style.outline='3px solid #f5c211';b.style.outlineOffset='-3px';b.setAttribute('aria-current','true');n++}
      else{b.style.outline='';b.removeAttribute('aria-current')}
    });
    return n;
  }catch(e){return 0}
}
/* Selecciona un mundo sin recargar: guarda mc_world, deja la w en la URL con
   history.replaceState (para que juego.js lea ese mundo al INICIAR), marca la
   tarjeta, actualiza el nombre en la tarjeta del lobby y pasa la precarga al
   mundo nuevo soltando el anterior. La pantalla completa no se toca. */
function seleccionaMundo(id,b){
  pidePantallaCompleta();
  try{localStorage.setItem('mc_world',id)}catch(e){}
  try{var u=new URL(location.href);u.searchParams.set('w',id);u.searchParams.set('v',Date.now());history.replaceState(null,'',u.toString())}catch(e){}
  marcaMundo(id);
  var nom=id;
  try{var nm=b&&b.querySelector('.lbNom');if(nm&&nm.textContent)nom=nm.textContent}catch(e){}
  try{var m=document.getElementById('lbMundo');if(m)m.textContent=nom}catch(e){}
  try{if(window.__mcPrecargaMundo)window.__mcPrecargaMundo(id)}catch(e){}
  try{closeP()}catch(e){}
  try{toast('Mundo: '+nom)}catch(e){}
  return nom;
}
window.__mcSeleccionaMundo=seleccionaMundo;
/* Si window.PORTADAS trae el dibujo de un mundo DESPUES de que la rejilla se
   dibujo (pasa cuando el archivo de portadas carga tarde o cuando otro agente
   agrega su mundo), la tarjeta se quedaba con el color o con la portada
   automatica para siempre. Esto repasa el fondo de cada tarjeta y solo lo
   cambia cuando el dibujo es otro. */
function refrescaPortadas(){
  try{
    if(!window.PORTADAS) return 0;
    var n=0;
    for(var i=0;i<MUNDOS_NUEVOS.length;i++){
      var id=MUNDOS_NUEVOS[i][0],b=document.getElementById('w_'+id);
      if(!b) continue;
      var p=window.PORTADAS[id];
      if(!p||b.__portadaAplicada===p) continue;
      b.__portadaAplicada=p;
      b.style.background='#101820 url("'+p+'") center/cover no-repeat';
      n++;
    }
    return n;
  }catch(e){ return 0; }
}
function pintaMundosNuevos(){
  try{
    var w=document.getElementById('wsel');
    if(!w) return false;
    var g=rejillaNuevos();
    if(g.parentNode!==w) w.appendChild(g);
    try{ if(g.__arrUpd) g.__arrUpd(); }catch(e){}
    montaPestanas();
    if(window.__mcMontarArmador)window.__mcMontarArmador();
    try{var bar=document.getElementById('lbPest');
      if(bar&&bar.__act===0){var mis2=document.getElementById('lbMisiones');if(mis2&&mis2.style.display!=='none')mis2.style.display='none'}
    }catch(e){}
    refrescaPortadas();
    return true;
  }catch(e){ return false; }
}
/* 12 dic - Sam: la ventana lleva dos botones, MUNDOS y MISIONES, y las misiones ya no
   se muestran debajo de los mundos. Se mueven a su pestana; no se copian. */
function montaPestanas(){
  try{
    var p=document.getElementById('lbPanel');if(!p||p.__pest)return;
    var h4=p.querySelector('h4');if(!h4)return;
    var ws=document.getElementById('wsel');if(!ws)return;
    var wrapW=ws.parentNode;if(!wrapW||wrapW===p)return;
    var mis=document.getElementById('lbMisiones');if(!mis)return;
    var eti=mis.previousElementSibling;
    if(!(eti&&eti.tagName==='DIV'&&/MISIONES/i.test(eti.textContent||''))) eti=null;
    var bar=document.createElement('div');
    bar.id='lbPest';
    bar.style.cssText='display:flex;gap:8px;margin:6px 0 8px';
    var bM=document.createElement('button'),bMi=document.createElement('button');
    function pinta(act){
      [[bM,'MUNDOS',act===0],[bMi,'MISIONES',act===1]].forEach(function(o){
        o[0].textContent=o[1];
        o[0].style.cssText='flex:1;padding:8px 10px;border-radius:8px;border:2px solid '+(o[2]?'#f5c211':'#3a4a66')+
          ';background:'+(o[2]?'#f5c211':'#16223a')+';color:'+(o[2]?'#101820':'#dfe7f5')+';font:800 13px system-ui;touch-action:manipulation';
      });
      wrapW.style.display=(act===0)?'':'none';
      if(eti)eti.style.display=(act===1)?'':'none';
      mis.style.display=(act===1)?'':'none';
      bar.__act=act;
    }
    bM.onclick=function(e){try{e.preventDefault();e.stopPropagation()}catch(_e){}pinta(0)};
    bMi.onclick=function(e){try{e.preventDefault();e.stopPropagation()}catch(_e){}pinta(1)};
    bar.appendChild(bM);bar.appendChild(bMi);
    h4.insertAdjacentElement('afterend',bar);
    pinta(0);
    p.__pest=1;
  }catch(e){}
}
pintaMundosNuevos();
/* reintento permanente y barato: si el index reconstruye la lista, la rejilla vuelve */
setInterval(pintaMundosNuevos,600);
try{
  var ultimoIntento=0;
  new MutationObserver(function(){
    var ahora=Date.now();
    if(ahora-ultimoIntento<250) return;
    ultimoIntento=ahora;
    pintaMundosNuevos();
  }).observe(document.body,{childList:true,subtree:true});
}catch(e){}
/* El panel de mundos tiene que deslizar: con dieciseis tarjetas en dos columnas, en un
   telefono las ultimas quedan fuera. Se hace deslizar SOLO la rejilla de mundos, para
   que el titulo y la ✕ se queden quietos arriba. */
(function panelDesliza(){
  if(document.getElementById('lbPanelScroll')) return;
  var st=document.createElement('style'); st.id='lbPanelScroll';
  st.textContent='#lbPanel #wsel{max-height:62vh;overflow-y:auto;overflow-x:hidden;'+
    '-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding-right:2px}'+
    '#lbPanel #wsel::-webkit-scrollbar{width:0;height:0}';
  document.head.appendChild(st);
})();
var nmIn=document.getElementById('nmIn');if(nmIn)pname.appendChild(nmIn);
/* tocar fuera de un panel lo cierra: antes el de TU PERSONAJE se quedaba encima */
L.addEventListener('click',function(e){
 var t=e.target;
 /* si el panel se redibujo (pestanas, filas), el nodo tocado ya no cuelga de nada */
 if(!t||!t.isConnected)return;
 if(t.closest('#lbPanel,#lbPanel2,#lbPanel3,#lbPanel4,#lbPanel5,#lbMisVentana'))return;
 if(t.closest('#lbProf,.bar,#lbBottom,#lbMode,#lbSlot,#lbList,#lbTopR'))return;
 closeP();
});
var nm=document.getElementById('nm');if(nm)nm.style.display='none';
try{if(typeof startGame==='function'){var __realStart=startGame;window.startGame=function(){if(!tried)return;return __realStart.apply(this,arguments)}}}catch(e){}
var nmGoEl=document.getElementById('nmGo');
if(nmGoEl){var realClick=nmGoEl.click.bind(nmGoEl);nmGoEl.click=function(){if(!tried)return;realClick()}}
var loadEl=document.getElementById('load');
var T=null;function toast(t){toastEl.textContent=t;toastEl.style.display='block';clearTimeout(T);T=setTimeout(function(){toastEl.style.display='none'},2600)}
function nameOf(){var v='';try{v=(nmIn&&nmIn.value.trim())||localStorage.getItem('mc_name')||''}catch(e){}return v||'Jugador'}
function worldKey(){var k='';try{k=(new URL(location.href)).searchParams.get('w')||''}catch(e){}if(!k){try{k=localStorage.getItem('mc_world')||''}catch(e){}}return k||'principal'}
function worldName(){var k=worldKey();try{var b=document.getElementById('w_'+k);if(b){var cap=b.querySelector('div');var t=cap&&cap.firstChild?cap.firstChild.nodeValue:'';var nm=b.querySelector('.lbNom');if(nm)t=nm.textContent;if(!t)t=b.textContent;t=(t||'').replace(/\s+/g,' ').trim();if(t)return t}}catch(e){}
 var N={principal:'Mundo principal',plano:'Mundo plano (construir)',islas:'Mundo de islas (aventura)',desierto:'Desierto',nieve:'Mundo nevado',flotantes:'Islas flotantes',pueblo:'Pueblo de Cubos'};return N[k]||k}
function closeP(){panel.style.display='none';pname.style.display='none';pv.style.display='none';per.style.display='none';eqp.style.display='none'}
var pst='position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:24;width:min(88vw,560px);max-height:80vh;overflow:auto;display:none;background:linear-gradient(180deg,#131c2e,#0a1120);border:.24vh solid #f5c211;border-radius:1vh;box-shadow:0 1vh 3vh #000c;padding:1.6vh';
panel.style.cssText=pst;pname.style.cssText=pst;pv.style.cssText=pst+'text-align:center';
per.style.cssText=pst+'text-align:left;width:min(94vw,620px)';
eqp.style.cssText=pst+'text-align:left;width:min(92vw,540px)';
[panel,pname,pv,per,eqp].forEach(function(p){var x=p.querySelector('.x');if(x)x.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();closeP()})});
function openInfo(k){closeP();document.getElementById('lbPvT').textContent=k;
 var e=ESTADO[k]==='si',b=document.getElementById('lbPvB');
 var cuerpo=k==='INVENTARIO'?inventarioHTML():k==='ARMAS'?armasHTML():'<p>'+(PAN[k]||'')+'</p>';
 b.innerHTML='<div class="chip '+(e?'si':'no')+'">'+(e?'DISPONIBLE':'TODAVÍA NO')+'</div>'+cuerpo+
  (e?'':'<p class="nota">No se finge nada: esta opción se abre cuando exista de verdad.</p>');
 pv.style.display='block'}
pv.querySelector('.volver').addEventListener('click',closeP);
function abreMundosPanel(){
  closeP();
  try{
    var w=document.getElementById('wsel');
    /* el index se lleva #wsel de vuelta a la pantalla de entrada al empezar el
       mundo (restoreNm); sin esto el panel se abre vacio. */
    if(w&&w.parentNode!==host) host.appendChild(w);
    var g=rejillaNuevos();
    if(w&&g.parentNode!==w) w.appendChild(g);
    refrescaPortadas();
  }catch(e){}
  panel.style.display='block';
}
/* 12 dic - orden de Sam: el selector se construye ANTES de que se abra, mientras el lobby
   ya esta en pantalla, para que al tocar CAMBIAR salga completo en el primer cuadro. */
try{(function(){var g0=rejillaNuevos();var w0=document.getElementById('wsel');if(w0&&g0.parentNode!==w0)w0.appendChild(g0);refrescaPortadas();})()}catch(e){}
/* 12 dic - orden de Sam: con el lobby ya en pantalla se precarga el mundo seleccionado por
   detras, en tandas, sin arrancar nada. INICIAR funciona igual aunque la precarga falle. */
try{setTimeout(function(){var sc=document.createElement('script');sc.src='precarga.js?v=2';sc.async=true;document.head.appendChild(sc)},900)}catch(e){}
mode.addEventListener('click',abreMundosPanel);
slot.addEventListener('click',function(){abreEquipo()});
prof.addEventListener('click',function(e){closeP();if(e.target.closest('.id')){pname.style.display='block';return}abrePersonaje('personaje')});
L.addEventListener('click',function(e){
 var p=e.target.closest('[data-p]');if(p){var k=p.getAttribute('data-p');
 if(k==='LUCK ROYALE'){entraMundo('fortnite');return}
 if(k==='PRESET'){abrePersonaje('personaje')}else{openInfo(k)}return}
 var t=e.target.closest('[data-t]');if(t)toast(t.getAttribute('data-t'))},true);
function refreshList(){
 var n=nameOf(),out=[{n:n,me:1}];
 try{if(typeof peers!=='undefined'&&peers&&peers.forEach){var now=Date.now();peers.forEach(function(p){if(p&&p.name&&p.name!==n&&(now-(p.seen||0)<20000))out.push({n:p.name})})}}catch(e){}
 var h='';out.slice(0,5).forEach(function(o){var c=0;for(var i=0;i<o.n.length;i++)c=(c*31+o.n.charCodeAt(i))%360;
  h+='<div class="pl'+(o.me?' me':'')+'"><i style="background:hsl('+c+',45%,38%)">'+o.n.charAt(0).toUpperCase()+'</i><span>'+o.n.replace(/[<>&]/g,'')+'</span></div>'});
 list.innerHTML=h;
 list.onclick=function(e){
  var row=e.target.closest('.pl');if(!row)return;
  if(row.classList.contains('me')){closeP();abrePersonaje('personaje');return}
  var n=row.querySelector('span');if(n)toast('Jugador: '+n.textContent)
 };
 var m=document.getElementById('lbMundo');if(m)m.textContent=worldName();
 try{var eq=window.EQUIPO?window.EQUIPO.equipos():{},mi=window.EQUIPO?window.EQUIPO.leer():null;
  var cuantos=mi&&eq[mi.nombre]?eq[mi.nombre].miembros.length:1;
  var t1=slot.firstChild;if(t1&&t1.nodeType===3)t1.nodeValue=String(cuantos);
  var sm=slot.querySelector('small');if(sm)sm.textContent=mi?'EQUIPO':'MUNDO'}catch(e){}
 var cm=document.getElementById('lbChatM');if(cm)cm.textContent='bienvenido, '+n;
}
var lastErr='',tried=false,hudHidden=[];
try{var lbst=document.createElement('style');lbst.id='lbStyle';lbst.textContent='body.lb-on>*:not(#lobby){visibility:hidden!important}body.lb-on>#lobby{visibility:visible!important}';document.head.appendChild(lbst)}catch(e){}
/* 11 dic 2026: este barrido escondia TODO lo position:fixed que hubiera en
   body mientras el lobby esta abierto, y solo apuntaba para devolverlo lo que
   pillaba visible en ese momento. Lo que nacia despues (un aviso, un boton
   nuevo) se quedaba en display:none y no estaba en la lista de restaurar: no
   volvia nunca. Ahora solo toca lo que ya existia cuando el lobby se abrio, no
   toca nada nuevo, y devuelve cada cosa con el valor y la prioridad que tenia. */
var lbViejos=null;
function hideHud(){
 if(!lbViejos){lbViejos=[];var k0=document.body.children;for(var j=0;j<k0.length;j++)lbViejos.push(k0[j])}
 for(var i=0;i<lbViejos.length;i++){
  var e=lbViejos[i];
  if(!e||e.nodeType!==1||!e.isConnected)continue;
  if(e.id==='lobby'||e.id==='nm'||e.id==='load')continue;
  if(e.__lbOculto)continue;
  var cs=getComputedStyle(e);
  if(cs.position!=='fixed'||cs.display==='none')continue;
  hudHidden.push([e,e.style.getPropertyValue('display'),e.style.getPropertyPriority('display')]);
  e.style.setProperty('display','none','important');
  e.__lbOculto=1;
 }
}
function showHud(){
 hudHidden.forEach(function(p){
  var e=p[0];if(!e)return;
  if(p[2])e.style.setProperty('display',p[1],p[2]);else e.style.setProperty('display',p[1]||'');
  e.__lbOculto=0;
 });
 hudHidden=[];lbViejos=null;
}
setInterval(function(){
 var g=document.getElementById('nmGo');if(g)start.classList.toggle('off',!!g.disabled);
 var er=document.getElementById('nmErr');
 if(er&&er.style.display!=='none'&&er.textContent&&er.textContent!==lastErr){lastErr=er.textContent;toast(er.textContent)}
 if(L.style.display!=='none'){document.body.classList.add('lb-on');hideHud()}else{document.body.classList.remove('lb-on')}
 if(per.style.display!=='none')pintaAva();
 var me=document.getElementById('me');
 if(tried&&me&&/^Eres:/.test(me.textContent||'')){L.style.display='none';showHud();if(loadEl)loadEl.style.display='none'}
 refreshList();
},500);
function enMundo(){try{if(window.__enMundo===true)return true}catch(e){}
 var me=document.getElementById('me');return !!(me&&/^Eres:/.test(me.textContent||''))}
function esperarMundo(){var n=0;var iv=setInterval(function(){n++;if(enMundo()){clearInterval(iv);listo()}
 else if(n>12){clearInterval(iv);if(!enMundo())volverAlaEntradaVieja()}},500)}
function entrarAlJuego(){
 try{window.__autoInicio=true}catch(e){}
 var ok=false;
 try{if(typeof window.__entrarAlMundo==='function')ok=!!window.__entrarAlMundo()}catch(e){ok=false}
 if(ok){esperarMundo();return}
 try{if(typeof window.__startGame==='function'){window.__startGame();ok=true}}catch(e){ok=false}
 if(ok){esperarMundo();return}
 var g=document.getElementById('nmGo');
 try{if(g){g.click();g.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}))}}catch(e){}
 setTimeout(function(){if(enMundo()){listo()}else{volverAlaEntradaVieja()}},2500);
}
try{document.addEventListener('mundo:iniciado',function(){if(tried)listo()})}catch(e){}
function restoreNm(){try{var nm0=document.getElementById('nm');if(nm0){var wsn=document.getElementById('wsel');if(wsn&&wsn.parentNode!==nm0)nm0.appendChild(wsn);
  var inn=document.getElementById('nmIn');if(inn&&inn.parentNode!==nm0)nm0.appendChild(inn)}}catch(e){}}
function listo(){L.style.display='none';document.body.classList.remove('lb-on');showHud();restoreNm();if(loadEl)loadEl.style.display='none'}
function volverAlaEntradaVieja(){
 L.style.display='none';document.body.classList.remove('lb-on');showHud();
 try{var nm0=document.getElementById('nm');if(nm0){var wsn=document.getElementById('wsel');if(wsn&&wsn.parentNode!==nm0)nm0.appendChild(wsn);
  var inn=document.getElementById('nmIn');if(inn&&inn.parentNode!==nm0)nm0.appendChild(inn);nm0.style.display='flex'}}catch(e){}
}
window.__mcIniciarArmador=function(items){
 if(window.__w||window.__armadorPendiente||!items.length)return false;
 seleccionaMundo('plano',document.getElementById('w_plano'));
 window.__armadorPendiente=items;
 var n=0,iv=setInterval(function(){
   if(window.__w&&window.__w.WORLD==='plano'&&window.__w.me&&window.__w.hasMesh>0){
     clearInterval(iv);var ar=window.__armadorPendiente;window.__armadorPendiente=null;window.__mcAplicarArmador(ar);
   }else if(++n>=150){clearInterval(iv);window.__armadorPendiente=null;toast('No se pudo abrir el mundo plano.');}
 },200);
 start.click();return true;
};
start.addEventListener('click',function(){tried=true;
 try{pidePantallaCompleta()}catch(e){}
 try{var em=window.EQUIPO&&window.EQUIPO.mundoParaEntrar();if(em){localStorage.setItem('mc_world',em)}}catch(e){}window.__triedLobby=true;toast('Entrando a '+worldName()+'…');entrarAlJuego()});
var dpr=Math.min(2,window.devicePixelRatio||1);
function scene(c,w,h,ts){
 var bob=Math.sin((ts||0)/1000)*h*.004;
 var g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1a2140');g.addColorStop(.5,'#241b46');g.addColorStop(.62,'#1b2238');g.addColorStop(1,'#0a0e1a');
 c.fillStyle=g;c.fillRect(0,0,w,h);
 c.fillStyle='rgba(255,255,255,.05)';for(var i=0;i<7;i++)c.fillRect(w*.04,h*(.07+i*.072),w*.92,h*.011);
 c.fillStyle='rgba(140,180,255,.22)';c.fillRect(w*.44,h*.05,w*.008,h*.30);c.fillRect(w*.56,h*.05,w*.008,h*.30);
 c.fillStyle='rgba(255,200,120,.14)';c.fillRect(w*.12,h*.18,w*.16,h*.008);
 var f=c.createLinearGradient(0,h*.62,0,h);f.addColorStop(0,'#2b3350');f.addColorStop(1,'#0c1120');
 var fy=h>w?h*.60:h*.62;
 c.fillStyle=f;c.fillRect(0,fy,w,h-fy);
 c.strokeStyle='rgba(255,255,255,.07)';c.lineWidth=Math.max(1,h*.0018);
 var fy2=h>w?h*.60:h*.62;
 for(var k=-6;k<=6;k++){c.beginPath();c.moveTo(w*.5+k*w*.022,fy2);c.lineTo(w*.5+k*w*.17,h);c.stroke()}
 var rg=c.createRadialGradient(w*.5,h*.85,0,w*.5,h*.85,w*.23);
 rg.addColorStop(0,'rgba(120,150,255,.34)');rg.addColorStop(1,'rgba(120,150,255,0)');
 var gy=h>w?h*.635:h*.85;
 c.fillStyle=rg;c.beginPath();c.ellipse(w*.5,gy,h>w?w*.34:w*.23,h>w?h*.06:h*.13,0,0,6.3);c.fill();
 var port=h>w;
 if(!port){moto(c,w,h);if(pal().mascota)pet(c,w,h,pal().mascota)}
 avatar(c,w,h,bob);
}
function moto(c,w,h){
 var cx=w*.295,gy=h*.735,r=h*.062,x1=cx-w*.078,x2=cx+w*.078,y=gy-r;
 c.fillStyle='rgba(0,0,0,.42)';c.beginPath();c.ellipse(cx,gy+h*.012,w*.10,h*.015,0,0,6.3);c.fill();
 [x1,x2].forEach(function(x){
  c.fillStyle='#10131b';c.beginPath();c.arc(x,y,r,0,6.3);c.fill();
  c.strokeStyle='#3b4459';c.lineWidth=Math.max(1,r*.16);c.beginPath();c.arc(x,y,r*.9,0,6.3);c.stroke();
  c.fillStyle='#616b82';c.beginPath();c.arc(x,y,r*.34,0,6.3);c.fill();});
 /* chasis */
 c.strokeStyle='#20242f';c.lineWidth=Math.max(2,r*.30);
 c.beginPath();c.moveTo(x1,y);c.lineTo(cx+w*.005,y-r*.55);c.lineTo(x2,y);c.stroke();
 /* deposito */
 c.fillStyle='#c62828';c.beginPath();
 c.moveTo(cx-w*.035,y-r*.75);c.lineTo(cx-w*.010,y-r*1.32);c.lineTo(cx+w*.045,y-r*1.28);
 c.lineTo(cx+w*.058,y-r*.72);c.closePath();c.fill();
 c.fillStyle='rgba(255,255,255,.16)';c.fillRect(cx-w*.020,y-r*1.24,w*.045,r*.16);
 /* asiento */
 c.fillStyle='#191d26';c.beginPath();
 c.moveTo(cx-w*.095,y-r*.95);c.lineTo(cx-w*.030,y-r*.80);c.lineTo(cx-w*.030,y-r*.58);c.lineTo(cx-w*.095,y-r*.62);c.closePath();c.fill();
 /* horquilla y manillar */
 c.strokeStyle='#98a1b6';c.lineWidth=Math.max(2,r*.22);
 c.beginPath();c.moveTo(x2,y);c.lineTo(cx+w*.052,y-r*1.60);c.stroke();
 c.beginPath();c.moveTo(cx+w*.030,y-r*1.66);c.lineTo(cx+w*.080,y-r*1.60);c.stroke();
 /* faro */
 c.fillStyle='#ffe082';c.beginPath();c.arc(cx+w*.062,y-r*1.10,r*.22,0,6.3);c.fill();
 /* guardabarros y escape */
 c.strokeStyle='#8d1f1f';c.lineWidth=Math.max(2,r*.26);c.beginPath();c.arc(x2,y,r*1.22,-1.9,-0.5);c.stroke();
 c.fillStyle='#4a5265';c.fillRect(cx-w*.115,y-r*.55,w*.075,r*.16);
}
function pet(c,w,h,id){
 var cx=w*.635,gy=h*.735,u=h*.055;
 var C=id==='buho'?['#8d6e63','#4e342e','#a1887f']:id==='gatito'?['#ffb74d','#e65100','#ffe0b2']:['#b03a5b','#8e2b47','#c9577a'];
 c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(cx,gy+u*.15,u*1.3,u*.28,0,0,6.3);c.fill();
 c.fillStyle=C[0];c.fillRect(cx-u*.7,gy-u*1.5,u*1.4,u*1.4);
 c.fillStyle=C[1];c.fillRect(cx-u*.7,gy-u*1.5,u*.35,u*1.4);
 c.fillStyle=C[2];c.fillRect(cx-u*.95,gy-u*2.5,u*1.9,u*1.1);
 c.fillStyle='#8e2b47';c.beginPath();c.moveTo(cx-u*.95,gy-u*2.5);c.lineTo(cx-u*1.5,gy-u*3.3);c.lineTo(cx-u*.6,gy-u*2.7);c.closePath();c.fill();
 c.beginPath();c.moveTo(cx+u*.95,gy-u*2.5);c.lineTo(cx+u*1.5,gy-u*3.3);c.lineTo(cx+u*.6,gy-u*2.7);c.closePath();c.fill();
 c.fillStyle='#ffe14d';c.fillRect(cx-u*.6,gy-u*2.25,u*.35,u*.3);c.fillRect(cx+u*.25,gy-u*2.25,u*.35,u*.3);
 c.fillStyle='#2a0d16';c.fillRect(cx-u*.52,gy-u*2.18,u*.16,u*.16);c.fillRect(cx+u*.32,gy-u*2.18,u*.16,u*.16);
 c.fillStyle='#7a2439';c.fillRect(cx-u*.18,gy-u*1.95,u*.36,u*.16);
}
function pal(){
 var P=window.PERSONAJE;
 return P?P.leer():{piel:'#e0ac69',pelo:'#2a2118',camisa:'#2b2f3a',pantalon:'#192b3e',zapatos:'#14161c',gorro:'',gafas:''};
}
function avatar(c,w,h,bob,p){
 p=p||pal();
 /* Si Sam eligio un personaje de la biblioteca, personaje-lobby.js lo pinta
    el (el mismo que camina en el mundo) y aqui no se dibuja el de bloques. */
 try{if(window.__personajeLobby&&window.__personajeLobby.pinta(c,w,h,bob,p))return}catch(e){}
 var port=h>w;
 var Hh=port?h*.17:h*.66,feet=port?h*.71+bob:h*.885+bob,cx=w*.5;
 var headH=Hh*.175,torsoH=Hh*.30,legH=Hh*.395,hipGap=Hh*.025;
 var torsoW=Hh*.27,legW=torsoW*.42,armW=Hh*.085;
 var yHip=feet-legH,ySh=yHip-torsoH,yHead=ySh-headH;
 var skin=p.piel,shirt=p.camisa,pants=p.pantalon,shoe=p.zapatos,hair=p.pelo,dark='rgba(0,0,0,.20)';
 [-1,1].forEach(function(s){var x=cx+s*(hipGap/2)-(s<0?legW:0);
  c.fillStyle=pants;c.fillRect(x,yHip,legW,legH);
  c.fillStyle=shoe;c.fillRect(x,yHip+legH*.78,legW,legH*.22);
  c.fillStyle='rgba(255,255,255,.06)';c.fillRect(x,yHip+legH*.38,legW,legH*.03);
  c.fillStyle=dark;c.fillRect(x+legW*.7,yHip,legW*.3,legH)});
 c.fillStyle=shirt;c.fillRect(cx-torsoW/2,ySh,torsoW,torsoH);
 c.fillStyle=osc(shirt,.45);c.fillRect(cx-torsoW*.12,ySh,torsoW*.24,torsoH);
 c.fillStyle=claro(shirt,.55);c.fillRect(cx-torsoW*.09,ySh+torsoH*.18,torsoW*.07,torsoH*.16);
 c.fillStyle=dark;c.fillRect(cx+torsoW*.32,ySh,torsoW*.18,torsoH);
 [-1,1].forEach(function(s){var x=s<0?cx-torsoW/2-armW:cx+torsoW/2;
  c.fillStyle=shirt;c.fillRect(x,ySh+headH*.06,armW,torsoH*.34);
  c.fillStyle=skin;c.fillRect(x,ySh+headH*.06+torsoH*.34,armW,torsoH*.48);
  c.fillStyle='rgba(0,0,0,.16)';c.fillRect(x+armW*.65,ySh+headH*.06,armW*.35,torsoH*.82)});
 var headW=headH*.92;
 c.fillStyle=skin;c.fillRect(cx-headW/2,yHead,headW,headH);
 c.fillStyle=hair;c.fillRect(cx-headW/2,yHead,headW,headH*.26);
 c.fillRect(cx-headW/2,yHead,headW*.10,headH*.50);
 c.fillStyle=osc(hair,.25);c.fillRect(cx-headW*.34,yHead+headH*.64,headW*.68,headH*.14);
 c.fillStyle='#fff';c.fillRect(cx-headW*.30,yHead+headH*.40,headW*.22,headH*.10);c.fillRect(cx+headW*.08,yHead+headH*.40,headW*.22,headH*.10);
 c.fillStyle='#1a1410';c.fillRect(cx-headW*.24,yHead+headH*.42,headW*.10,headH*.07);c.fillRect(cx+headW*.14,yHead+headH*.42,headW*.10,headH*.07);
 c.fillStyle=hair;c.fillRect(cx-headW*.32,yHead+headH*.34,headW*.24,headH*.035);c.fillRect(cx+headW*.08,yHead+headH*.34,headW*.24,headH*.035);
 c.fillStyle='rgba(0,0,0,.18)';c.fillRect(cx+headW*.28,yHead,headW*.22,headH);
 if(p.gorro){c.fillStyle=p.gorro;c.fillRect(cx-headW*.58,yHead-headH*.16,headW*1.16,headH*.18);
  c.fillRect(cx-headW*.58,yHead+headH*.02,headW*1.30,headH*.06)}
 if(p.gafas){c.fillStyle=p.gafas;c.fillRect(cx-headW*.34,yHead+headH*.38,headW*.28,headH*.14);
  c.fillRect(cx+headW*.06,yHead+headH*.38,headW*.28,headH*.14);c.fillRect(cx-headW*.06,yHead+headH*.42,headW*.12,headH*.05)}
}
function osc(hex,k){var P=window.PERSONAJE;if(P)return P.oscuro(hex,k);return hex}
function claro(hex,k){var P=window.PERSONAJE;if(P)return P.claro(hex,k);return hex}
function paint(){var w=__mcW(),h=__mcH();cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}
function loop(ts){var c=cv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);scene(c,__mcW(),__mcH(),ts);requestAnimationFrame(loop)}
paint();refreshList();requestAnimationFrame(loop);
window.addEventListener('resize',paint);
})();

/* ---------- el lobby se aparta cuando se abre un panel del juego ----------
   El lobby va en z-index 26 y el mapa grande y el panel de drones en 9 y 8, asi que el
   lobby los tapaba. Si el lobby esta en pantalla y se abre uno de esos dos, se esconde;
   al cerrarlos vuelve. Solo esos dos, por lista. */
(function () {
  if (window.__lbTapa) return;
  window.__lbTapa = true;
  var st = document.createElement('style');
  st.id = 'lbTapadoCss';
  st.textContent = 'body.lb-tapado #lobby{display:none!important}';
  document.head.appendChild(st);
  function seVe(el) {
    if (!el) return false;
    var cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity || '1') === 0) return false;
    var r = el.getBoundingClientRect();
    return r.width > 40 && r.height > 40;
  }
  function tick() {
    var t = seVe(document.getElementById('mapov')) || seVe(document.querySelector('.mcdr-panel'));
    if (t !== document.body.classList.contains('lb-tapado')) document.body.classList.toggle('lb-tapado', t);
  }
  setInterval(tick, 250);
  window.__lbTapaTick = tick;
})();

/* ---------- mascota al arrancar (11 dic 2026) ----------
   Si el jugador no tiene mascota elegida, al entrar al lobby se abre el selector de
   mascota, el mismo del panel TU PERSONAJE, en su pestana. Si lo cierra sin elegir,
   o si algo falla, se le asigna una al azar y se guarda: nunca se queda sin mascota
   sin haber decidido. Si ya tiene mascota no se pregunta nada. Todo va en try/catch y
   con retraso, para que no frene el arranque del juego. */
(function mascotaAlArrancar(){
  if (window.__lbMascotaArranque) return;
  window.__lbMascotaArranque = true;
  function necesita(){
    try{
      if(window.PERSONAJE && typeof window.PERSONAJE.necesitaMascota==='function') return !!window.PERSONAJE.necesitaMascota();
      if(window.PERSONAJE && window.PERSONAJE.leer) return !window.PERSONAJE.leer().mascota;
    }catch(e){}
    return false;
  }
  function alAzarMascota(){
    try{
      var P=window.PERSONAJE; if(!P) return;
      var ms=(P.MASCOTAS||[]); if(!ms.length) return;
      var id=ms[Math.floor(Math.random()*ms.length)].id;
      var c=P.leer(); c.mascota=id; P.guardar(c);
    }catch(e){}
  }
  function abrir(){
    if(!necesita()) return;
    var eligio=false;
    try{
      if(window.PERSONAJE && window.PERSONAJE.alCambiar){
        window.PERSONAJE.alCambiar(function(c){ try{ if(c && c.mascota) eligio=true; }catch(e){} });
      }
    }catch(e){}
    abrePersonaje('mascota');
    var t=setInterval(function(){
      try{
        if(!per || per.style.display==='none'){
          clearInterval(t);
          if(!eligio && necesita()) alAzarMascota();
        }
      }catch(e){ clearInterval(t); alAzarMascota(); }
    },400);
    setTimeout(function(){ clearInterval(t); if(necesita()) alAzarMascota(); },120000);
  }
  setTimeout(function(){ try{ abrir(); }catch(e){} },1500);
})();
