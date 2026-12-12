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

var mode=mk('div',null,L,'<div><div class="t1">MUNDO CUBOS</div><div class="t2"><span id="lbMundo">Mundo</span></div></div><div class="side tap">'+ic('list')+'</div>');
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
 '<div class="cats" id="lbAvaCat"></div><div id="lbAvaFilas"></div>'+
 '<div class="pacc"><div class="tap" id="lbAvaAzar">Al azar</div><div class="tap" id="lbAvaOk">Listo</div></div>');
per.id='lbPanel4';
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
var ATLAS_MASCOTAS_IMG = "data:image/webp;base64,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";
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
    var px=Math.round(Math.min(innerWidth,innerHeight)*0.075);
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
    'background-color:#1b2434;border:.2vh solid #37455e;image-rendering:pixelated}'+
    '#lbPanel4 .fila .mni.sin{display:flex;align-items:center;justify-content:center;color:#8fa3bf;font:900 16px system-ui}'+
    '#lbPanel4 .pvw{position:relative}'+
    '#lbAvaMascota{position:absolute;right:3%;bottom:3%;background-repeat:no-repeat;background-color:#1b2434;'+
    'border:.2vh solid #37455e;border-radius:.8vh;image-rendering:pixelated;display:none;z-index:2}';
  document.head.appendChild(st);
})();

function pintaCat(){
 var h='';CATS.forEach(function(c){h+='<div class="cat tap'+(c[0]===catAct?' on':'')+'" data-cat="'+c[0]+'">'+c[1]+'</div>'});
 document.getElementById('lbAvaCat').innerHTML=h;
 var cfg=PJ().leer(),filas='';
 if(catAct==='personaje'){
  PJ().PERSONAJES.forEach(function(p){filas+='<div class="fila"><div class="tt">'+p.nombre+(p.ropa?'':' <i>tal cual</i>')+'</div><div class="sw">'+
   '<div class="op tap'+(cfg.personaje===p.id?' on':'')+'" data-campo="personaje" data-valor="'+p.id+'">'+(cfg.personaje===p.id?'✓':'')+'</div></div></div>'});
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
   La portada sale de window.PORTADAS[id] si el mundo la dejo; si no, queda el color. */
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
function rejillaNuevos(){
  if(gridNuevos) return gridNuevos;
  var g=document.createElement('div');
  g.id='lbMundosNuevos';
  g.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%;margin-top:10px';
  MUNDOS_NUEVOS.forEach(function(m){
    var b=document.createElement('button');
    b.id='w_'+m[0];
    var port=null;
    try{ if(window.PORTADAS && window.PORTADAS[m[0]]) port=window.PORTADAS[m[0]]; }catch(e){}
    b.style.cssText='position:relative;padding:0;border:4px solid #373737;border-radius:10px;overflow:hidden;'+
      'text-align:left;touch-action:manipulation;height:96px;'+
      'background:'+(port?('#101820 url("'+port+'") center/cover no-repeat'):m[2]);
    var cap=document.createElement('div');
    cap.style.cssText='position:absolute;left:0;right:0;bottom:0;padding:7px 9px;'+
      'background:linear-gradient(180deg,#0000,#000c);color:#fff;font:800 14px system-ui;line-height:1.15';
    var nom=document.createElement('div');
    nom.className='lbNom';
    nom.textContent=m[1];
    cap.appendChild(nom);
    if(m[3]){
      var des=document.createElement('div');
      des.textContent=m[3];
      des.style.cssText='font:600 10px system-ui;color:#dbe6f5;margin-top:2px';
      cap.appendChild(des);
    }
    b.appendChild(cap);
    b.addEventListener('click',function(){
      if(window.__ready){
        try{var u=new URL(location.href);u.searchParams.set('w',m[0]);u.searchParams.set('v',Date.now());location.href=u.toString();}catch(e){}
      } else {
        var p=document.getElementById('__prog');
        if(p)p.textContent='Todavia cargando el juego, espera un momento';
      }
    });
    g.appendChild(b);
  });
  gridNuevos=g;
  return g;
}
function pintaMundosNuevos(){
  try{
    var w=document.getElementById('wsel');
    if(!w) return false;
    var g=rejillaNuevos();
    if(g.parentNode!==w) w.appendChild(g);
    return true;
  }catch(e){ return false; }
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
mode.addEventListener('click',function(){closeP();panel.style.display='block'});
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
start.addEventListener('click',function(){tried=true;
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
function paint(){var w=window.innerWidth,h=window.innerHeight;cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}
function loop(ts){var c=cv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);scene(c,window.innerWidth,window.innerHeight,ts);requestAnimationFrame(loop)}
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
