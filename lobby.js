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
   26 modelos en el telefono. La imagen se sirve como mascotas-atlas.png al lado del
   juego. Nova sale con marcador neutro porque su modelo esta roto y hay que volver a
   subirlo; las mascotas que no estan en el atlas tambien llevan el marcador. */
var ATLAS_MASCOTAS = {"cell":96,"cols":7,"rows":4,"celdas":{"ninguna":{"x":0,"y":0},"astronaut":{"x":96,"y":0},"bao-samurai":{"x":192,"y":0},"cactus-boy":{"x":288,"y":0},"cool-alien":{"x":384,"y":0},"cool-bee":{"x":480,"y":0},"cool-pineapple":{"x":576,"y":0},"cool-taco":{"x":0,"y":96},"crimsom":{"x":96,"y":96},"cyberpal":{"x":192,"y":96},"eugenia":{"x":288,"y":96},"froggy":{"x":384,"y":96},"juanita":{"x":480,"y":96},"kiba":{"x":576,"y":96},"megan-the-fox":{"x":0,"y":192},"mushroom-fairy":{"x":96,"y":192},"old-moustache":{"x":192,"y":192},"robothead":{"x":288,"y":192},"shark-person":{"x":384,"y":192},"skull":{"x":480,"y":192},"teddy":{"x":576,"y":192},"two-tails":{"x":0,"y":288},"ember":{"x":96,"y":288},"kai":{"x":192,"y":288},"nova":{"x":288,"y":288},"sky":{"x":384,"y":288}}};
var ATLAS_MASC_URL = 'mascotas-atlas.png?v=1';
function ATLAS_MASC(id,px){
  try{
    if(!id) id='ninguna';          /* la mascota vacia usa la celda "ninguna" del atlas */
    var c=ATLAS_MASCOTAS.celdas[id];
    if(!c) return '';
    if(id==='nova') return '';   /* su modelo esta roto: marcador neutro, no imagen rota */
    var f=px/ATLAS_MASCOTAS.cell;
    var w=ATLAS_MASCOTAS.cols*ATLAS_MASCOTAS.cell*f, h=ATLAS_MASCOTAS.rows*ATLAS_MASCOTAS.cell*f;
    return 'width:'+px+'px;height:'+px+'px;background-image:url('+ATLAS_MASC_URL+');'+
      'background-size:'+Math.round(w)+'px '+Math.round(h)+'px;'+
      'background-position:'+Math.round(-c.x*f)+'px '+Math.round(-c.y*f)+'px';
  }catch(e){ return ''; }
}
function pintaMascotaArriba(id){
  try{
    var d=document.getElementById('lbAvaMascota'); if(!d) return;
    var px=Math.round(Math.min(innerWidth,innerHeight)*0.075);
    var mini=ATLAS_MASC(id,px);
    if(!mini){ d.style.display='none'; return; }
    d.style.cssText+=';'+mini; d.style.display='block';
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
   var mini=ATLAS_MASC(m.id,34);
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
