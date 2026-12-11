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
var ESTADO={'TIENDA':'no','LUCK ROYALE':'no','PASE BOOYAH':'no','MISIONES':'no','EVENTOS':'no',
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
 '<div class="pvw"><canvas id="lbAvaCv"></canvas></div>'+
 '<div class="cats" id="lbAvaCat"></div><div id="lbAvaFilas"></div>'+
 '<div class="pacc"><div class="tap" id="lbAvaAzar">Al azar</div><div class="tap" id="lbAvaOk">Listo</div></div>');
per.id='lbPanel4';
var CATS=[['personaje','PERSONAJE'],['ropa','ROPA'],['peinado','PEINADO'],['estilo','ESTILO'],['mascota','MASCOTA']];
var catAct='personaje';
var FILAS={ropa:[['piel','Piel'],['camisa','Camisa'],['pantalon','Pantalón'],['zapatos','Zapatos']],
 peinado:[['pelo','Color de pelo']],estilo:[['gorro','Gorra'],['gafas','Gafas']]};
function PJ(){return window.PERSONAJE}
function pintaCat(){
 var h='';CATS.forEach(function(c){h+='<div class="cat tap'+(c[0]===catAct?' on':'')+'" data-cat="'+c[0]+'">'+c[1]+'</div>'});
 document.getElementById('lbAvaCat').innerHTML=h;
 var cfg=PJ().leer(),filas='';
 if(catAct==='personaje'){
  PJ().PERSONAJES.forEach(function(p){filas+='<div class="fila"><div class="tt">'+p.nombre+(p.ropa?'':' <i>tal cual</i>')+'</div><div class="sw">'+
   '<div class="op tap'+(cfg.personaje===p.id?' on':'')+'" data-campo="personaje" data-valor="'+p.id+'">'+(cfg.personaje===p.id?'✓':'')+'</div></div></div>'});
 }else if(catAct==='mascota'){
  PJ().MASCOTAS.forEach(function(m){filas+='<div class="fila"><div class="tt">'+m.nombre+(m.ventaja?' <i>'+m.ventaja+'</i>':'')+'</div><div class="sw">'+
   '<div class="op tap'+(cfg.mascota===m.id?' on':'')+'" data-campo="mascota" data-valor="'+m.id+'">'+(cfg.mascota===m.id?'✓':'')+'</div></div></div>'});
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
 if(e.target.closest('#lbAvaOk')){PJ().pedirPresentacion();toast('Guardado. Entras al mundo con este personaje.');closeP();return}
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
var lbM=document.createElement('div');lbM.id='lbMundos';host.appendChild(lbM);
if(ws)ws.style.display='none';
var ICONOS={
 cubo:'<path d="M12 2 3 7v10l9 5 9-5V7z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3 7l9 5 9-5M12 12v10" fill="none" stroke="currentColor" stroke-width="1.8"/>',
 casa:'<path d="M3 11 12 3l9 8" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M6 11v9h12v-9" fill="none" stroke="currentColor" stroke-width="1.9"/>',
 arbol:'<path d="M12 3 5 13h4l-3 5h12l-3-5h4z" fill="currentColor"/><rect x="11" y="17" width="2" height="4" fill="currentColor"/>',
 kart:'<circle cx="7" cy="17" r="3" fill="none" stroke="currentColor" stroke-width="1.9"/><circle cx="17" cy="17" r="3" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M7 14V9h7l3 5" fill="none" stroke="currentColor" stroke-width="1.9"/>',
 dron:'<rect x="9" y="9" width="6" height="6" rx="1.5" fill="currentColor"/><path d="M4 6h4M16 6h4M4 18h4M16 18h4" stroke="currentColor" stroke-width="2"/><circle cx="4" cy="6" r="1.6" fill="currentColor"/><circle cx="20" cy="6" r="1.6" fill="currentColor"/><circle cx="4" cy="18" r="1.6" fill="currentColor"/><circle cx="20" cy="18" r="1.6" fill="currentColor"/>',
 avion:'<path d="M12 2c1 0 1.6 1.4 1.6 3.2v4.4l7 4v2.2l-7-1.6v4l2.4 1.8v1.6L12 20.4 7.9 21.6V20l2.4-1.8v-4l-7 1.6V13.6l7-4V5.2C10.3 3.4 11 2 12 2z" fill="currentColor"/>'
};
function icoSVG(tipo){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+(ICONOS[tipo]||ICONOS.cubo)+'</svg>'}
var NO_CUBOS=[
 {k:'dron',n:'Dron (dentro del mundo)',s:'Entra al mundo y toca DRON',ico:'dron'},
 {k:'avion',n:'Juego del avión',s:'Avión F16, pantalla aparte',ico:'avion',url:'aviones/index.html'}
];
function entrada(k,n,s,tipo,ico){
 var listo=tipo==='listo';
 return '<div class="mun tap" data-mundo="'+k+'" data-e="'+((tipo==='avion')?'aviones/index.html':'')+'">'+
  '<div class="ic">'+icoSVG(ico)+'</div>'+
  '<div class="tx"><b>'+n+'</b><s>'+s+(listo?' <em class="est">listo</em>':'')+'</s></div>'+
  (listo?'<i class="pt" title="listo"></i>':'<i class="no">'+tipo+'</i>')+'</div>';
}
function pintaMundos(){
 var LM=(window.LISTA_MUNDOS&&window.LISTA_MUNDOS.mundos)||[];
 var cubos=LM.filter(function(m){return m&&m.clave&&m.publicado!==false});
 var h='<div class="cat-m">MUNDOS DE CUBOS</div><div class="grilla">';
 if(!cubos.length){['principal','plano','islas','desierto','nieve','flotantes','pueblo'].forEach(function(k){h+=entrada(k,k,'','listo','cubo')})}
 cubos.forEach(function(m){
  var ic=m.clave==='pueblo'?'casa':m.clave==='principal'?'arbol':m.clave.indexOf('mario')===0?'kart':'cubo';
  h+=entrada(m.clave,m.nombre,m.lugar||'','listo',ic)});
 h+='</div><div class="cat-m">JUEGOS QUE NO SON DE CUBOS</div><div class="grilla">';
 NO_CUBOS.forEach(function(o){h+=entrada(o.k,o.n,o.s,'listo',o.ico)});
 h+='</div>';
 lbM.innerHTML=h;
}
lbM.addEventListener('click',function(ev){
 var m=ev.target.closest('[data-mundo]');if(!m)return;
 var k=m.getAttribute('data-mundo');
 if(k==='avion'){location.href='aviones/index.html';return}
 try{localStorage.setItem('mc_world',k==='dron'?'principal':k)}catch(x){}
 closeP();tried=true;window.__triedLobby=true;
 toast(k==='dron'?'Dron: al entrar, el botón DRON te espera en el mundo':'Entrando a '+worldName()+'…');
 entrarAlJuego();
});
pintaMundos();

var nmIn=document.getElementById('nmIn');if(nmIn)pname.appendChild(nmIn);
var nm=document.getElementById('nm');if(nm)nm.style.display='none';
try{if(typeof startGame==='function'){var __realStart=startGame;window.startGame=function(){if(!tried)return;return __realStart.apply(this,arguments)}}}catch(e){}
var nmGoEl=document.getElementById('nmGo');
if(nmGoEl){var realClick=nmGoEl.click.bind(nmGoEl);nmGoEl.click=function(){if(!tried)return;realClick()}}
var loadEl=document.getElementById('load');
var T=null;function toast(t){toastEl.textContent=t;toastEl.style.display='block';clearTimeout(T);T=setTimeout(function(){toastEl.style.display='none'},2600)}
function nameOf(){var v='';try{v=(nmIn&&nmIn.value.trim())||localStorage.getItem('mc_name')||''}catch(e){}return v||'Jugador'}
function worldKey(){var k='';try{k=(new URL(location.href)).searchParams.get('w')||''}catch(e){}if(!k){try{k=localStorage.getItem('mc_world')||''}catch(e){}}return k||'principal'}
function worldName(){var k=worldKey();try{var b=document.getElementById('w_'+k);if(b){var cap=b.querySelector('div');var t=cap&&cap.firstChild?cap.firstChild.nodeValue:'';if(!t)t=b.textContent;t=(t||'').replace(/\s+/g,' ').trim();if(t)return t}}catch(e){}
 var N={principal:'Mundo principal',plano:'Mundo plano (construir)',islas:'Mundo de islas (aventura)',desierto:'Desierto',nieve:'Mundo nevado',flotantes:'Islas flotantes',pueblo:'Pueblo de Cubos'};return N[k]||k}
function closeP(){panel.style.display='none';pname.style.display='none';pv.style.display='none';per.style.display='none';eqp.style.display='none'}
var pst='position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:5;width:min(88vw,560px);max-height:80vh;overflow:auto;display:none;background:linear-gradient(180deg,#131c2e,#0a1120);border:.24vh solid #f5c211;border-radius:1vh;box-shadow:0 1vh 3vh #000c;padding:1.6vh';
panel.style.cssText=pst;pname.style.cssText=pst;pv.style.cssText=pst+'text-align:center';
per.style.cssText=pst+'text-align:left;width:min(94vw,620px)';
eqp.style.cssText=pst+'text-align:left;width:min(92vw,540px)';
[panel,pname,pv].forEach(function(p){p.querySelector('.x').addEventListener('click',closeP)});
function openInfo(k){closeP();document.getElementById('lbPvT').textContent=k;
 var e=ESTADO[k]==='si',b=document.getElementById('lbPvB');
 var cuerpo=k==='INVENTARIO'?inventarioHTML():k==='ARMAS'?armasHTML():'<p>'+(PAN[k]||'')+'</p>';
 b.innerHTML='<div class="chip '+(e?'si':'no')+'">'+(e?'DISPONIBLE':'TODAVÍA NO')+'</div>'+cuerpo+
  (e?'':'<p class="nota">No se finge nada: esta opción se abre cuando exista de verdad.</p>');
 pv.style.display='block'}
pv.querySelector('.volver').addEventListener('click',closeP);
mode.addEventListener('click',function(){closeP();panel.style.display='block'});
slot.addEventListener('click',function(){abreEquipo()});
prof.addEventListener('click',function(e){closeP();if(e.target.closest('.ava')){abrePersonaje('personaje')}else{pname.style.display='block'}});
L.addEventListener('click',function(e){
 var p=e.target.closest('[data-p]');if(p){var k=p.getAttribute('data-p');if(k==='PRESET'){abrePersonaje('personaje')}else{openInfo(k)}return}
 var t=e.target.closest('[data-t]');if(t)toast(t.getAttribute('data-t'))},true);
function refreshList(){
 var n=nameOf(),out=[{n:n,me:1}];
 try{if(typeof peers!=='undefined'&&peers&&peers.forEach){var now=Date.now();peers.forEach(function(p){if(p&&p.name&&p.name!==n&&(now-(p.seen||0)<20000))out.push({n:p.name})})}}catch(e){}
 var h='';out.slice(0,5).forEach(function(o){var c=0;for(var i=0;i<o.n.length;i++)c=(c*31+o.n.charCodeAt(i))%360;
  h+='<div class="pl'+(o.me?' me':'')+'"><i style="background:hsl('+c+',45%,38%)">'+o.n.charAt(0).toUpperCase()+'</i><span>'+o.n.replace(/[<>&]/g,'')+'</span></div>'});
 list.innerHTML=h;
 var m=document.getElementById('lbMundo');if(m)m.textContent=worldName();
 try{var eq=window.EQUIPO?window.EQUIPO.equipos():{},mi=window.EQUIPO?window.EQUIPO.leer():null;
  var cuantos=mi&&eq[mi.nombre]?eq[mi.nombre].miembros.length:1;
  var t1=slot.firstChild;if(t1&&t1.nodeType===3)t1.nodeValue=String(cuantos);
  var sm=slot.querySelector('small');if(sm)sm.textContent=mi?'EQUIPO':'MUNDO'}catch(e){}
 var cm=document.getElementById('lbChatM');if(cm)cm.textContent='bienvenido, '+n;
}
var lastErr='',tried=false,hudHidden=[];
try{var lbst=document.createElement('style');lbst.id='lbStyle';lbst.textContent='body.lb-on>*:not(#lobby){visibility:hidden!important}body.lb-on>#lobby{visibility:visible!important}';document.head.appendChild(lbst)}catch(e){}
function hideHud(){var k=document.body.children;for(var i=0;i<k.length;i++){var e=k[i];if(!e||e.nodeType!==1)continue;if(e.id==='lobby'||e.id==='nm'||e.id==='load')continue;
 var cs=getComputedStyle(e);if(cs.position==='fixed'){if(e.style.display!=='none'){hudHidden.push([e,e.style.display]);e.style.display='none'}}}}
function showHud(){hudHidden.forEach(function(p){p[0].style.display=p[1]||''});hudHidden=[]}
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
