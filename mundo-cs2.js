/* ============================================================================
   mundo-cs2.js — Mundo "Counter-Strike" para Mundo Cubos.
   Autocontenido: NO toca index.html, lobby.js, pad-final.js, mapa.js ni camara.js.
   Se registra solo al cargar (window.MUNDOS.gen.cs2) y arranca su propio bucle.

   Contrato que copia de mundo-fortnite.js:
     - registro por M.nombres / M.gen / M.spawn / M.cielo / M.noche / M.semillas
       / M.mobs / M.yaGenerado
     - el jugador se lee y se mueve por window.__w.me (el pad ya lo mueve)
     - colisión de consulta: window.__w.solidBox / window.__w.get
     - escena: W.camera.parent, objetos THREE propios en un Group
     - HUD propio en DOM, bucle propio con requestAnimationFrame
     - botones: el pad existente (DISPARAR, RECARGAR, SALTAR, MOVERSE) y el
       hueco del pad (window.__mcHuecoMundo) para PLANTAR
   Reglas del juego: rondas 5 contra 5 con bots, sitio de bomba, plantar y
   desactivar con temporizador, primera a 5 rondas.
   ============================================================================ */
(function(){
'use strict';
var win=(typeof window!=='undefined')?window:{};
var M=win.MUNDOS=win.MUNDOS||{};
if(M.__cs2Cargado)return;
M.__cs2Cargado=1;

var SX=320,SZ=320,SY=48;
var B={AIRE:0,PASTO:1,PIEDRA:3,LADRILLO:7,ADOQUIN:12,HORMIGON:21,MADERAOSC:25,MARMOL:20,ARENA:6};
var ARENA={x0:112,x1:208,z0:112,z1:208,alto:20};
var SITIO={x:158,z:144,r:12};
var SPAWN_T=[160,178], SPAWN_CT=[160,122];

/* ------------------------------ registro ---------------------------------- */
M.nombres=M.nombres||{};M.cielo=M.cielo||{};M.noche=M.noche||{};
M.semillas=M.semillas||{};M.spawn=M.spawn||{};M.lugares=M.lugares||{};
M.gen=M.gen||{};M.yaGenerado=M.yaGenerado||{};M.mobs=M.mobs||{};
M.nombres.cs2='Counter-Strike';
M.cielo.cs2=0x9fb8cc;
M.noche.cs2=0x141b26;
M.semillas.cs2=2001;
M.spawn.cs2=[SPAWN_T[0],SPAWN_T[1]];
M.lugares.cs2={sitioA:[SITIO.x,SITIO.z],baseT:[SPAWN_T[0],SPAWN_T[1]],baseCT:[SPAWN_CT[0],SPAWN_CT[1]]};
M.yaGenerado.cs2=true;
M.mobs.cs2={suelo:[],pasivos:[],hostiles:[],aldeano:{k:'villager',n:'Aldeano',t:0xffffff}};
M.bots=M.bots||{};M.bots.cs2={n:0};

/* altura del suelo por columna (la comparten generador y runtime) */
var HM=new Int16Array(SX*SZ);
function idx(x,z){return z*SX+x}

/* ================================ GENERADOR =============================== */
M.gen.cs2=function(ctx){
 var W=ctx.world,IDX=ctx.idx,i,x,y,z;
 W.fill(0);
 function put(x,y,z,t){if(x<0||x>=SX||z<0||z>=SZ||y<0||y>=SY)return;W[IDX(x,y,z)]=t}
 function box(x0,y0,z0,x1,y1,z1,t){
  for(y=y0;y<=y1;y++)for(x=x0;x<=x1;x++)for(z=z0;z<=z1;z++)put(x,y,z,t);
 }
 /* suelo de cemento en toda la arena y piedra fuera (el jugador no puede salir) */
 for(z=0;z<SZ;z++)for(x=0;x<SX;x++){
  var dentro=x>=ARENA.x0-2&&x<=ARENA.x1+2&&z>=ARENA.z0-2&&z<=ARENA.z1+2;
  HM[idx(x,z)]=ARENA.alto;
  if(dentro){
   for(y=ARENA.alto-6;y<ARENA.alto;y++)put(x,y,z,B.PIEDRA);
   put(x,ARENA.alto-1,z,B.ADOQUIN);
  }else{
   for(y=0;y<ARENA.alto;y++)put(x,y,z,B.PIEDRA);
  }
 }
 /* muros perimetrales de la arena (4 de alto, sin techo) */
 var H=ARENA.alto, MUR=H+4;
 box(ARENA.x0,H,ARENA.z0,ARENA.x1,H+3,ARENA.z0,B.HORMIGON);
 box(ARENA.x0,H,ARENA.z1,ARENA.x1,H+3,ARENA.z1,B.HORMIGON);
 box(ARENA.x0,H,ARENA.z0,ARENA.x0,H+3,ARENA.z1,B.HORMIGON);
 box(ARENA.x1,H,ARENA.z0,ARENA.x1,H+3,ARENA.z1,B.HORMIGON);
 /* sitio A: plataforma marcada + cajas de cobertura */
 box(SITIO.x-2,H,SITIO.z-2,SITIO.x+2,H,SITIO.z+2,B.MARMOL);
 box(SITIO.x-9,H,SITIO.z-9,SITIO.x-7,H+1,SITIO.z-7,B.MADERAOSC);
 box(SITIO.x+7,H,SITIO.z-8,SITIO.x+9,H+1,SITIO.z-6,B.MADERAOSC);
 box(SITIO.x+8,H,SITIO.z+7,SITIO.x+10,H+1,SITIO.z+9,B.MADERAOSC);
 box(SITIO.x-10,H,SITIO.z+8,SITIO.x-8,H+1,SITIO.z+10,B.MADERAOSC);
 /* cobertura central: muro con hueco (pasillo) */
 box(160,H,152,160,H+2,164,B.LADRILLO);
 box(160,H,172,160,H+2,184,B.LADRILLO);
 /* dos bloques de cobertura a los lados del centro */
 box(140,H,158,146,H+1,164,B.HORMIGON);
 box(174,H,158,180,H+1,164,B.HORMIGON);
 box(146,H,182,152,H+1,188,B.HORMIGON);
 box(168,H,182,174,H+1,188,B.HORMIGON);
 /* base CT: parapeto bajo */
 box(148,H,124,172,H,124,B.HORMIGON);
 /* base T: parapeto bajo */
 box(148,H,196,172,H,196,B.HORMIGON);
 /* columnas decorativas para orientarse */
 for(i=0;i<4;i++){
  var cx=[126,194,126,194][i], cz=[126,194,126,194][i];
  box(cx,H,cz,cx+1,H+3,cz+1,B.MARMOL);
 }
 /* recalcular el mapa de alturas real (por si alguna caja subió el suelo) */
 for(z=ARENA.z0;z<=ARENA.z1;z++)for(x=ARENA.x0;x<=ARENA.x1;x++){
  var top=H-1;
  for(y=H;y<H+6;y++){if(W[IDX(x,y,z)])top=y}
  HM[idx(x,z)]=top+1;
 }
 /* fuera de la arena: altura del muro, así los bots no salen ni entran */
 for(z=0;z<SZ;z++)for(x=0;x<SX;x++){
  if(x<ARENA.x0||x>ARENA.x1||z<ARENA.z0||z>ARENA.z1)HM[idx(x,z)]=H+4;
 }
 return true;
};

/* ---------------------------- utilidades ------------------------------- */
function clamp(v,a,b){return v<a?a:(v>b?b:v)}
function suelo(x,z){
 x=clamp(Math.floor(x),0,SX-1);z=clamp(Math.floor(z),0,SZ-1);
 return HM[idx(x,z)];
}
function solido(x,y,z){
 try{var W=win.__w;if(!W||!W.get)return true;var t=W.get(Math.floor(x),Math.floor(y),Math.floor(z));return !!t&&t!==10}catch(e){return false}
}
/* línea de visión entre dos puntos, muestreando bloques cada 1.2 */
function ve(a,b){
 var dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;
 var d=Math.sqrt(dx*dx+dy*dy+dz*dz);
 if(d<0.4)return true;
 var n=Math.min(24,Math.ceil(d/1.2));
 for(var i=1;i<n;i++){
  var t=i/n;
  if(solido(a.x+dx*t,a.y+dy*t,a.z+dz*t))return false;
 }
 return true;
}
function azar(){return Math.random()}
function pitido(f,d,vol){
 try{
  if(!win.__cs2AC)win.__cs2AC=new (win.AudioContext||win.webkitAudioContext)();
  var a=win.__cs2AC,o=a.createOscillator(),g=a.createGain();
  o.type='square';o.frequency.value=f;
  g.gain.setValueAtTime(vol||0.06,a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001,a.currentTime+(d||0.1));
  o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+(d||0.1));
 }catch(e){}
}

/* ================================ ESTADO ================================== */
var RT={listo:false,ultimo:0,hud:null,frames:0,seg:0,fps:0,rapido:false,err:0,escala:1,ticks:0,t0real:0};
var W=null,G=null,escena=null;
var fase='espera';            /* espera | compra | ronda | bomba | finronda | victoria | derrota */
var reloj=0;                  /* segundos de la fase */
var ronda=1, ganadasT=0, ganadasCT=0;
var objetivo=5;               /* primera a 5 */
var yo={vida:100,vivo:true,arma:'fusil',cargador:30,reserva:90,recargando:0,disparoCd:0,matados:0};
var bomba={puesta:false,t:0,quien:null,desactivando:0,desactivador:null};
var tieneBomba=true;
var bots=[], balas=[], marcas=[];
var avisoT=0, feed=[];
var ARM={
 pistola:{n:'Pistola',cap:12,dmg:26,cad:0.30,alc:34,reserva:48,rec:1.1,disperso:0.05},
 fusil:{n:'Fusil',cap:30,dmg:34,cad:0.115,alc:52,reserva:90,rec:1.9,disperso:0.028}
};
var NOMBRES_T=['Ana','Beto','Caro','Dani'];
var NOMBRES_CT=['Eva','Fabi','Gus','Hugo','Iris'];

/* ------------- quitar de la vista lo que traen los otros modulos ----------- */
var ajenos=[];
function limpiarAjenos(){
 if(!escena)return;
 var i,c;
 for(i=0;i<escena.children.length;i++){
  c=escena.children[i];
  if(c===G||c.type!=='Group')continue;
  if(c.userData&&(c.userData.headG||c.userData.minY))continue;
  if(c.visible){c.visible=false;ajenos.push(c)}
 }
 try{
  var mb=document.querySelectorAll('.mcg-barra');
  for(i=0;i<mb.length;i++)mb[i].style.display='none';
  var ds=document.querySelectorAll('body>div');
  for(i=0;i<ds.length;i++){
   var e=ds[i];
   if(e.id)continue;
   if(e.children.length>3)continue;
   var t=(e.textContent||'');
   if(t.length<4||t.length>160)continue;
   if(/^[A-ZÁÉÍÓÚÑ][a-záéíóúñA-ZÁÉÍÓÚÑ ]{1,12}:\s/.test(t))e.style.display='none';
  }
 }catch(e){}
}
function restaurarAjenos(){
 for(var i=0;i<ajenos.length;i++){try{ajenos[i].visible=true}catch(e){}}
 ajenos=[];
}

/* ============================== ESCENA 3D ================================= */
var GEO={};
function geoBox(){if(!GEO.box)GEO.box=new THREE.BoxGeometry(1,1,1);return GEO.box}
var MATS={};
function mat(c){
 if(!MATS[c])MATS[c]=new THREE.MeshBasicMaterial({color:c,fog:true});
 return MATS[c];
}
function caja(w,h,d,c){
 var m=new THREE.Mesh(geoBox(),mat(c));
 m.scale.set(w,h,d);
 return m;
}
function crearBots(){
 var i;
 for(i=0;i<bots.length;i++){try{G.remove(bots[i].g)}catch(e){}}
 bots=[];
 var puntosT=[[152,170],[168,170],[156,164],[166,164]];
 var puntosCT=[[150,128],[170,128],[156,124],[164,124],[160,132]];
 for(i=0;i<9;i++){
  var esT=i<4;
  var p=esT?puntosT[i]:puntosCT[i-4];
  var col=esT?0x3d7bd6:0xd9743d;
  var g=new THREE.Group();
  var cuerpo=caja(.62,.86,.42,col);cuerpo.position.y=.95;g.add(cuerpo);
  var cabeza=caja(.44,.44,.44,0xe8bd93);cabeza.position.y=1.6;g.add(cabeza);
  var casco=caja(.48,.14,.48,esT?0x244a86:0x8a4520);casco.position.y=1.82;g.add(casco);
  var pl=caja(.2,.58,.24,0x2b3446);pl.position.set(-.15,.3,0);g.add(pl);
  var pr=caja(.2,.58,.24,0x2b3446);pr.position.set(.15,.3,0);g.add(pr);
  var arma=caja(.1,.1,.7,0x22262c);arma.position.set(.28,1.15,-.35);g.add(arma);
  g.position.set(p[0]+.5,suelo(p[0],p[1]),p[1]+.5);
  G.add(g);
  bots.push({
   id:i,equipo:esT?'T':'CT',
   nombre:(esT?NOMBRES_T[i]:NOMBRES_CT[i-4])+'·'+(esT?'T':'CT'),
   x:p[0]+.5,y:suelo(p[0],p[1]),z:p[1]+.5,
   hp:100,vivo:true,g:g,brazo:arma,
   cd:0.6+azar()*0.8, objetivo:null, mira:0,
   vel:esT?3.5:3.2, espera:0, yaw:esT?Math.PI:0,
   destino:null,patrulla:0
  });
 }
}
/* las nubes del motor se ven como losas grises con cielo oscuro: se ocultan aqui */
var nubesOcultas=[];
function ocultarNubesMotor(){
 if(!escena)return;
 for(var i=0;i<escena.children.length;i++){
  var c=escena.children[i];
  if(c.type!=='Mesh'||!c.geometry||c.geometry.type!=='BoxGeometry')continue;
  if(!c.position||c.position.y<44)continue;
  if(c.material&&c.material.fog===false&&c.visible){c.visible=false;nubesOcultas.push(c)}
 }
}
function mostrarNubesMotor(){
 for(var i=0;i<nubesOcultas.length;i++){try{nubesOcultas[i].visible=true}catch(e){}}
 nubesOcultas=[];
}
function crearEscena(){
 escena=W.camera.parent;
 G=new THREE.Group();
 escena.add(G);
 /* marcador del sitio A en el suelo */
 var disco=new THREE.Mesh(new THREE.CircleGeometry(SITIO.r,28),new THREE.MeshBasicMaterial({color:0xffcf3d,transparent:true,opacity:.22,fog:true}));
 disco.rotation.x=-Math.PI/2;
 disco.position.set(SITIO.x+.5,ARENA.alto+0.06,SITIO.z+.5);
 G.add(disco);
 /* cartel del sitio A */
 var cartel=texturaTexto('SITIO A');
 var sp=new THREE.Mesh(new THREE.PlaneGeometry(6,1.8),new THREE.MeshBasicMaterial({map:cartel,transparent:true,side:THREE.DoubleSide,fog:false}));
 sp.position.set(SITIO.x+.5,ARENA.alto+3.2,SITIO.z+.5);
 G.add(sp);
 crearBots();
}
function texturaTexto(t){
 var cv=document.createElement('canvas');cv.width=256;cv.height=80;
 var g=cv.getContext('2d');
 g.fillStyle='rgba(0,0,0,0.55)';g.fillRect(0,0,256,80);
 g.fillStyle='#ffd24a';g.font='900 46px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';
 g.fillText(t,128,42);
 var tx=new THREE.CanvasTexture(cv);
 return tx;
}
/* bomba en el suelo */
var bombMesh=null;
function ponerBombaMalla(x,z){
 if(!bombMesh){
  bombMesh=new THREE.Group();
  var c=caja(.6,.4,.6,0x2b2b2b);c.position.y=.2;bombMesh.add(c);
  var luz=caja(.22,.22,.22,0xff3b30);luz.position.y=.5;bombMesh.add(luz);
  bombMesh.userData.luz=luz;
 }
 bombMesh.position.set(x,suelo(x,z)+0.02,z);
 G.add(bombMesh);
}

/* ================================ HUD ==================================== */
function crearHud(){
 if(document.getElementById('cs2Hud'))return;
 var d=document.createElement('div');
 d.id='cs2Hud';
 d.style.cssText='position:fixed;inset:0;z-index:7;pointer-events:none;font-family:system-ui,sans-serif;display:none';
 d.innerHTML=
  '<div id="cs2Top" style="position:absolute;left:50%;transform:translateX(-50%);top:calc(max(6px,env(safe-area-inset-top)) + 2px);'+
   'display:flex;gap:8px;align-items:center;background:#0b1220cc;border:2px solid #ffffff33;border-radius:10px;padding:3px 10px;'+
   'color:#fff;font:900 13px system-ui;white-space:nowrap">'+
   '<span id="cs2T" style="color:#7fb3ff">T 0</span><span id="cs2Rel" style="opacity:.85;font-size:12px">1:30</span>'+
   '<span id="cs2CT" style="color:#ffa06b">0 CT</span></div>'+
  '<div id="cs2Obj" style="position:absolute;left:50%;transform:translateX(-50%);top:calc(max(6px,env(safe-area-inset-top)) + 32px);'+
   'max-width:86vw;text-align:center;color:#fff;font:800 11px system-ui;text-shadow:0 1px 3px #000;line-height:1.25"></div>'+
  '<div id="cs2Msg" style="position:absolute;left:50%;top:34%;transform:translateX(-50%);max-width:82vw;text-align:center;'+
   'color:#fff;font:900 15px system-ui;text-shadow:0 2px 6px #000;opacity:0;transition:opacity .25s;pointer-events:none"></div>'+
  '<div id="cs2Feed" style="position:absolute;right:8px;top:calc(max(6px,env(safe-area-inset-top)) + 44px);text-align:right;'+
   'color:#fff;font:800 10px system-ui;text-shadow:0 1px 2px #000;line-height:1.35;opacity:.95"></div>'+
  '<div id="cs2Vida" style="position:absolute;left:10px;bottom:calc(max(8px,env(safe-area-inset-bottom)) + 74px);width:120px">'+
   '<div style="height:9px;background:#0009;border:2px solid #ffffff66;border-radius:6px;overflow:hidden">'+
   '<div id="cs2VidaB" style="height:100%;width:100%;background:#4cd964"></div></div>'+
   '<div id="cs2VidaT" style="color:#fff;font:900 10px system-ui;text-shadow:0 1px 2px #000;margin-top:2px">100</div></div>'+
  '<canvas id="cs2Radar" width="150" height="150" style="position:absolute;right:8px;bottom:calc(max(8px,env(safe-area-inset-bottom)) + 148px);'+
   'width:78px;height:78px;border-radius:10px;border:2px solid #ffffff44;background:#050a12aa"></canvas>';
 document.body.appendChild(d);
 RT.hud=d;
 /* botón de arma (propio, no del pad) y de reinicio */
 var ba=document.createElement('button');ba.id='cs2Arma';
 ba.style.cssText='position:fixed;z-index:9;left:8px;bottom:calc(max(8px,env(safe-area-inset-bottom)) + 112px);'+
  'min-width:78px;height:32px;border-radius:9px;border:2px solid #ffffff88;background:#0b1a2e99;color:#fff;'+
  'font:900 11px system-ui;padding:0 8px;touch-action:manipulation;display:none';
 ba.textContent='FUSIL';
 ba.addEventListener('pointerdown',function(e){e.preventDefault();e.stopPropagation();cambiarArma()});
 document.body.appendChild(ba);
 var bp=document.createElement('button');bp.id='cs2Planta';
 bp.style.cssText='position:fixed;z-index:9;right:62px;bottom:calc(max(8px,env(safe-area-inset-bottom)) + 14px);'+
  'width:66px;height:66px;border-radius:50%;border:3px solid #ffffffaa;background:#8a1f1fcc;color:#fff;'+
  'font:900 11px system-ui;line-height:1.1;touch-action:manipulation;display:none;padding:2px';
 bp.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" style="display:block;margin:0 auto"><path d="M12 4v8M9 9l3 3 3-3" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="6" y="15" width="12" height="6" rx="1.5" fill="#fff"/></svg><span>PLANTAR</span>';
 var plantaT=null;
 bp.addEventListener('pointerdown',function(e){e.preventDefault();e.stopPropagation();accionBomba(true)});
 var suelta=function(e){if(e){e.preventDefault();e.stopPropagation()}accionBomba(false)};
 bp.addEventListener('pointerup',suelta);bp.addEventListener('pointercancel',suelta);bp.addEventListener('pointerleave',suelta);
 document.body.appendChild(bp);
 var br=document.createElement('button');br.id='cs2Otra';
 br.style.cssText='position:fixed;z-index:12;left:50%;top:62%;transform:translateX(-50%);padding:14px 26px;border-radius:12px;'+
  'border:3px solid #fff;background:#2d7a2d;color:#fff;font:900 16px system-ui;display:none;touch-action:manipulation';
 br.textContent='JUGAR OTRA VEZ';
 br.addEventListener('pointerdown',function(e){e.preventDefault();e.stopPropagation();reiniciarPartida()});
 document.body.appendChild(br);
 /* CSS: se esconde el HUD del motor que no aplica a este mundo */
 if(!document.getElementById('cs2Css')){
  var st=document.createElement('style');st.id='cs2Css';
  st.textContent='#hearts,#mm,#status,#bar,#wpHud,#hud,#plist,#tip{display:none!important}'+
   '#padF [data-k="picar"],#padF [data-k="curar"],#padF [data-k="cuerpo"],#padF [data-k="inventario"],'+
   '#padF [data-k="emotes"],#padF [data-k="w1"],#padF [data-k="w2"],#padF [data-k="w3"],#padF [data-k="w4"],'+
   '#padF [data-k="arma"],#padF [data-k="evolucion"],#padF [data-k="marcar"],#padF [data-k="apuntar"]{display:none!important}'+
   '#mcSalir2{left:8px!important;right:auto!important}'+
   '.mcg-barra,[class*="mcg-"][class*="barra"]{display:none!important}';
  document.head.appendChild(st);
 }
}
function ocultarHud(v){
 var ids=['cs2Hud','cs2Arma','cs2Otra','cs2Planta'];
 for(var i=0;i<ids.length;i++){
  var e=document.getElementById(ids[i]);
  if(e)e.style.display=v?'block':'none';
 }
}
function aviso(txt,ms){
 var e=document.getElementById('cs2Msg');
 if(!e)return;
 e.textContent=txt;e.style.opacity='1';
 clearTimeout(avisoT);
 avisoT=setTimeout(function(){e.style.opacity='0'},ms||1600);
}
function pintarHud(){
 var t=document.getElementById('cs2T'),c=document.getElementById('cs2CT'),
     r=document.getElementById('cs2Rel'),o=document.getElementById('cs2Obj');
 if(t)t.textContent='T '+ganadasT;
 if(c)c.textContent=ganadasCT+' CT';
 if(r){
  var s=Math.max(0,Math.ceil(reloj));
  r.textContent=Math.floor(s/60)+':'+('0'+(s%60)).slice(-2);
  r.style.color=(fase==='bomba')?'#ff6b6b':'#fff';
 }
 if(o){
  var txt='';
  if(fase==='compra')txt='Ronda '+ronda+' · prepárate ('+Math.ceil(reloj)+')';
  else if(fase==='ronda')txt=tieneBomba?'Ve al SITIO A y planta la bomba':'Elimina al equipo CT';
  else if(fase==='bomba')txt='Bomba puesta · '+Math.ceil(bomba.t)+'s · defiéndela';
  else if(fase==='finronda')txt='';
  else if(fase==='victoria')txt='Ganaste la partida '+ganadasT+' a '+ganadasCT;
  else if(fase==='derrota')txt='Perdiste la partida '+ganadasT+' a '+ganadasCT;
  o.textContent=txt;
 }
 var vb=document.getElementById('cs2VidaB'),vt=document.getElementById('cs2VidaT');
 if(vb)vb.style.width=Math.max(0,Math.min(100,yo.vida))+'%';
 if(vb)vb.style.background=yo.vida>60?'#4cd964':(yo.vida>30?'#ffd24a':'#ff4b3e');
 if(vt)vt.textContent=Math.max(0,Math.round(yo.vida));
 var bp2=document.getElementById('cs2Planta');
 if(bp2)bp2.style.display=(tieneBomba&&(fase==='ronda'||fase==='compra'))?'block':'none';
 var ba=document.getElementById('cs2Arma');
 if(ba){
  var a=ARM[yo.arma];
  ba.textContent=a.n.toUpperCase()+' '+yo.cargador+'/'+a.cap;
  ba.style.display=(fase==='ronda'||fase==='bomba'||fase==='compra')?'block':'none';
 }
 var f=document.getElementById('cs2Feed');
 if(f)f.innerHTML=feed.slice(-4).join('<br>');
 var br=document.getElementById('cs2Otra');
 if(br)br.style.display=(fase==='victoria'||fase==='derrota')?'block':'none';
 pintarRadar();
}
var radarSig='';
function pintarRadar(){
 var cv=document.getElementById('cs2Radar');
 if(!cv||!W||!W.me)return;
 var g=cv.getContext('2d');
 g.clearRect(0,0,150,150);
 var cx=75,cy=75,esc=150/96;  /* 48 bloques alrededor */
 g.strokeStyle='#ffffff22';g.lineWidth=2;
 g.beginPath();g.arc(cx,cy,68,0,6.3);g.stroke();
 /* sitio */
 var dxs=(SITIO.x+.5-W.me.x)*esc, dzs=(SITIO.z+.5-W.me.z)*esc;
 g.fillStyle='#ffcf3d88';
 g.beginPath();g.arc(cx+dxs,cy+dzs,SITIO.r*esc*0.7,0,6.3);g.fill();
 for(var i=0;i<bots.length;i++){
  var b=bots[i];if(!b.vivo)continue;
  var dx=(b.x-W.me.x)*esc, dz=(b.z-W.me.z)*esc;
  if(Math.abs(dx)>72||Math.abs(dz)>72)continue;
  g.fillStyle=(b.equipo==='T')?'#7fb3ff':'#ff7043';
  g.beginPath();g.arc(cx+dx,cy+dz,4.5,0,6.3);g.fill();
 }
 if(bomba.puesta){
  var bd=(bomba.x-W.me.x)*esc, be=(bomba.z-W.me.z)*esc;
  g.fillStyle='#ff3b30';
  g.beginPath();g.arc(cx+bd,cy+be,5,0,6.3);g.fill();
 }
 g.fillStyle='#fff';
 g.beginPath();g.moveTo(cx,cy-7);g.lineTo(cx-5,cy+5);g.lineTo(cx+5,cy+5);g.closePath();g.fill();
}

/* ============================== PARTIDA ================================== */
function reiniciarPartida(){
 ganadasT=0;ganadasCT=0;ronda=1;
 if(bombMesh&&bombMesh.parent)bombMesh.parent.remove(bombMesh);
 var i;for(i=0;i<balas.length;i++){try{G.remove(balas[i].m)}catch(e){}}
 balas=[];feed=[];
 crearBots();
 nuevaRonda(true);
}
function nuevaRonda(primera){
 var i,b;
 ronda=ganadasT+ganadasCT+1;
 bomba.puesta=false;bomba.t=0;bomba.desactivando=0;bomba.desactivador=null;
 if(bombMesh&&bombMesh.parent)bombMesh.parent.remove(bombMesh);
 tieneBomba=true;
 yo.vida=100;yo.vivo=true;yo.recargando=0;yo.disparoCd=0;yo.arma='fusil';
 yo.cargador=ARM.fusil.cap;yo.reserva=ARM.fusil.reserva;
 for(i=0;i<bots.length;i++){
  b=bots[i];b.vivo=true;b.hp=100;b.cd=0.8+azar()*0.9;b.espera=0;b.destino=null;b.mira=0;
  b.g.visible=true;
  var p=(b.equipo==='T')?[[152,170],[168,170],[156,164],[166,164]][i]:[[150,128],[170,128],[156,124],[164,124],[160,132]][i-4];
  b.x=p[0]+.5;b.z=p[1]+.5;b.y=suelo(b.x,b.z);
  b.g.position.set(b.x,b.y,b.z);
 }
 var me=W.me;
 me.x=SPAWN_T[0]+.5;me.z=SPAWN_T[1]+.5;me.y=suelo(me.x,me.z);
 me.vx=me.vy=me.vz=0;me.peak=me.y;me.yaw=Math.PI;me.pitch=-0.05;
 try{W.setCamView(0)}catch(e){}
 fase='compra';reloj=4;
 aviso(primera?'Ronda 1 · ve al SITIO A':'Ronda '+ronda+' · ve al SITIO A',2200);
 pitido(520,.08);
}
function finRonda(ganaT,motivo){
 if(fase==='finronda'||fase==='victoria'||fase==='derrota')return;
 if(ganaT)ganadasT++;else ganadasCT++;
 fase='finronda';reloj=3;
 aviso((ganaT?'Ronda ganada':'Ronda perdida')+(motivo?' · '+motivo:''),2600);
 pitido(ganaT?760:180,.22);
 if(ganadasT>=objetivo){fase='victoria';reloj=0;pitido(980,.3);}
 else if(ganadasCT>=objetivo){fase='derrota';reloj=0;pitido(140,.4);}
 pintarHud();
}
function vivosDe(eq){
 var n=0;for(var i=0;i<bots.length;i++)if(bots[i].vivo&&bots[i].equipo===eq)n++;
 if(eq==='T'&&yo.vivo)n++;
 return n;
}
function enSitio(x,z){
 return Math.hypot(x-SITIO.x-.5,z-SITIO.z-.5)<=SITIO.r;
}

/* ---------------------------- disparo ------------------------------- */
function disparar(){
 if(fase!=='ronda'&&fase!=='bomba')return false;
 if(!yo.vivo)return false;
 if(yo.recargando>0)return false;
 if(yo.disparoCd>0)return false;
 if(yo.cargador<=0){recargar();return false}
 var a=ARM[yo.arma];
 yo.cargador--;yo.disparoCd=a.cad;
 pitido(yo.arma==='fusil'?300:220,.05,.05);
 var me=W.me;
 var mejor=null,md=1e9,i;
 for(i=0;i<bots.length;i++){
  var b=bots[i];
  if(!b.vivo||b.equipo==='T')continue;
  var dx=b.x-me.x,dz=b.z-me.z;
  var d=Math.sqrt(dx*dx+dz*dz);
  if(d>a.alc)continue;
  var yaw=Math.atan2(-dx,-dz);
  var dif=Math.abs(((yaw-me.yaw+Math.PI*3)%(Math.PI*2))-Math.PI);
  if(dif>0.26)continue;
  var dp=Math.abs((b.y+1.2)-(me.y+1.55));
  if(dp>2.6&&dif>0.1)continue;
  if(!ve({x:me.x,y:me.y+1.55,z:me.z},{x:b.x,y:b.y+1.2,z:b.z}))continue;
  if(d<md){md=d;mejor=b}
 }
 if(mejor){
  var dano=a.dmg*(1-0.35*Math.min(1,md/a.alc))*(0.85+azar()*0.3);
  herirBot(mejor,dano,'jugador');
  trazo(me.x,me.y+1.55,me.z,mejor.x,mejor.y+1.2,mejor.z);
  marcas.push({x:mejor.x,y:mejor.y+1.4,z:mejor.z,t:0.18});
 }else{
  trazo(me.x,me.y+1.55,me.z,
   me.x-Math.sin(me.yaw)*Math.min(a.alc,24),me.y+1.55-Math.sin(me.pitch)*6,
   me.z-Math.cos(me.yaw)*Math.min(a.alc,24));
 }
 pintarHud();
 return true;
}
function recargar(){
 var a=ARM[yo.arma];
 if(yo.recargando>0)return false;
 if(yo.cargador>=a.cap)return false;
 if(yo.reserva<=0){aviso('Sin munición de reserva',1100);return false}
 yo.recargando=a.rec;
 aviso('Recargando…',Math.round(a.rec*1000));
 return true;
}
function finRecarga(){
 var a=ARM[yo.arma];
 var toma=Math.min(a.cap-yo.cargador,yo.reserva);
 yo.cargador+=toma;yo.reserva-=toma;
}
function cambiarArma(){
 if(yo.recargando>0)return false;
 yo.arma=(yo.arma==='fusil')?'pistola':'fusil';
 var a=ARM[yo.arma];
 yo.cargador=a.cap;yo.reserva=a.reserva;
 yo.recargando=0;
 aviso(a.n,900);pitido(620,.06);
 pintarHud();
 return true;
}
function trazo(x0,y0,z0,x1,y1,z1){
 if(RT.rapido)return;
 try{
  var geo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x0,y0,z0),new THREE.Vector3(x1,y1,z1)]);
  var ln=new THREE.Line(geo,new THREE.LineBasicMaterial({color:0xffe066,fog:false}));
  G.add(ln);balas.push({m:ln,t:0.09});
 }catch(e){}
}
function herirBot(b,d,quien){
 b.hp-=d;
 if(b.hp<=0&&b.vivo){
  b.vivo=false;b.g.visible=false;
  if(quien==='jugador'){yo.matados++;feed.push('<span style="color:#9fe3a1">Tú ▸ '+b.nombre+'</span>')}
  else feed.push('<span style="color:#ffb3a7">'+quien+' ▸ '+b.nombre+'</span>');
  if(feed.length>6)feed.shift();
  pitido(880,.09);
  var vT=vivosDe('T'),vCT=vivosDe('CT');
  if(vCT===0&&fase!=='finronda')finRonda(true,'equipo CT eliminado');
  else if(vT===0&&fase!=='finronda')finRonda(false,'tu equipo fue eliminado');
 }
}
function herirJugador(d,deQuien){
 if(!yo.vivo)return;
 yo.vida-=d;
 try{document.getElementById('cs2Hud').style.boxShadow='inset 0 0 120px #a00a';setTimeout(function(){var h=document.getElementById('cs2Hud');if(h)h.style.boxShadow=''},120)}catch(e){}
 if(yo.vida<=0){
  yo.vida=0;yo.vivo=false;
  feed.push('<span style="color:#ff8a7a">'+deQuien+' ▸ Tú</span>');
  aviso('Caíste · tu equipo sigue',1800);
  pitido(160,.25);
  if(vivosDe('T')===0&&fase!=='finronda')finRonda(false,'tu equipo fue eliminado');
 }
 pintarHud();
}

/* ------------------------------ IA bots ------------------------------- */
function pasoBots(dt){
 var i,j,b;
 var me=W.me;
 for(i=0;i<bots.length;i++){
  b=bots[i];
  if(!b.vivo)continue;
  /* si es CT y está pegado a la bomba, desactiva: no se mueve ni dispara */
  if(b.equipo==='CT'&&bomba.puesta&&Math.hypot(b.x-bomba.x,b.z-bomba.z)<3.0){
   b.yaw=Math.atan2(-(bomba.x-b.x),-(bomba.z-b.z));
   b.g.rotation.y=b.yaw;
   continue;
  }
  /* ¿ve a un enemigo? */
  var enemigo=null,md=1e9;
  var cands=[];
  if(b.equipo==='CT'){
   if(yo.vivo)cands.push({x:me.x,y:me.y+1.3,z:me.z,jugador:true});
   for(j=0;j<bots.length;j++)if(bots[j].vivo&&bots[j].equipo==='T')cands.push({x:bots[j].x,y:bots[j].y+1.2,z:bots[j].z,bots:bots[j]});
  }else{
   for(j=0;j<bots.length;j++)if(bots[j].vivo&&bots[j].equipo==='CT')cands.push({x:bots[j].x,y:bots[j].y+1.2,z:bots[j].z,bots:bots[j]});
  }
  for(j=0;j<cands.length;j++){
   var c=cands[j];
   var dx=c.x-b.x,dz=c.z-b.z,d=Math.sqrt(dx*dx+dz*dz);
   if(d>38||d>=md)continue;
   if(!ve({x:b.x,y:b.y+1.3,z:b.z},{x:c.x,y:c.y,z:c.z}))continue;
   md=d;enemigo=c;
  }
  if(enemigo){
   b.yaw=Math.atan2(-(enemigo.x-b.x),-(enemigo.z-b.z));
   b.cd-=dt;
   if(b.cd<=0){
    b.cd=0.55+azar()*0.6+(md>20?0.3:0);
    var acierto=md<24?0.5:0.3;
    var dmg=(b.equipo==='CT'?7:8)*(0.8+azar()*0.5);
    if(azar()<acierto){
     if(enemigo.jugador)herirJugador(dmg,b.nombre);
     else herirBot(enemigo.bots,dmg,b.nombre);
     if(!RT.rapido)trazo(b.x,b.y+1.3,b.z,enemigo.x,enemigo.y,enemigo.z);
    }else if(!RT.rapido){
     trazo(b.x,b.y+1.3,b.z,enemigo.x+(azar()-.5)*3,enemigo.y+(azar()-.5)*2,enemigo.z+(azar()-.5)*3);
    }
    pitido(b.equipo==='CT'?260:200,.04,.03);
   }
  }else{
   /* avanzar hacia su objetivo */
   var obj;
   if(b.equipo==='CT'){
    if(bomba.puesta)obj={x:bomba.x,z:bomba.z};
    else obj={x:SITIO.x+.5,z:SITIO.z+.5};
   }else{
    if(bomba.puesta)obj={x:bomba.x,z:bomba.z};
    else obj={x:SITIO.x+.5+(b.id%2?4:-4),z:SITIO.z+.5+(b.id%3?3:-3)};
   }
   var dx2=obj.x-b.x,dz2=obj.z-b.z,dd=Math.sqrt(dx2*dx2+dz2*dz2);
   if(dd>1.6){
    var vx=dx2/dd*b.vel*dt, vz=dz2/dd*b.vel*dt;
    var nx=b.x+vx, nz=b.z+vz;
    var hA=suelo(b.x,b.z), hB=suelo(nx,nz);
    if(Math.abs(hB-hA)<=1.2){
     b.x=nx;b.z=nz;b.y=hB;
    }else{
     /* rodear el obstáculo: probar en los dos sentidos */
     var s=(b.id%2?1:-1), tx=b.x-vz*s, tz=b.z+vx*s;
     if(Math.abs(suelo(tx,tz)-hA)<=1.2){b.x=tx;b.z=tz;b.y=suelo(tx,tz)}
    }
    b.yaw=Math.atan2(-dx2,-dz2);
   }
   /* CT desactiva si está pegado a la bomba */
   if(b.equipo==='CT'&&bomba.puesta&&Math.hypot(b.x-bomba.x,b.z-bomba.z)<2.2){
    if(bomba.desactivador!==b.id){bomba.desactivador=b.id;bomba.desactivando=0}
   }
  }
  b.g.position.set(b.x,b.y,b.z);
  b.g.rotation.y=b.yaw;
 }
 /* desactivación: el CT más cercano suma tiempo si está vivo y pegado */
 if(bomba.puesta&&fase==='bomba'){
  var des=null;
  for(i=0;i<bots.length;i++){
   b=bots[i];
   if(b.vivo&&b.equipo==='CT'&&Math.hypot(b.x-bomba.x,b.z-bomba.z)<3.0)des=b;
  }
  if(des){
   bomba.desactivando+=dt;
   if(Math.floor(bomba.desactivando*3)!==Math.floor((bomba.desactivando-dt)*3))pitido(420,.05,.04);
   if(bomba.desactivando>=7){
    bomba.puesta=false;fase='bomba';
    if(bombMesh&&bombMesh.parent)bombMesh.parent.remove(bombMesh);
    finRonda(false,'la bomba fue desactivada');
   }
  }else bomba.desactivando=Math.max(0,bomba.desactivando-dt*0.5);
 }
}

/* ------------------------------ plantar ------------------------------- */
var plantando=0;
function accionBomba(pulsado){
 if(!pulsado){plantando=0;return}
 if(fase!=='ronda'||!yo.vivo||!tieneBomba)return;
 if(!enSitio(W.me.x,W.me.z)){aviso('Estás fuera del SITIO A',1200);return}
 plantando=0.0001;
}
function pasoPlantar(dt){
 if(!plantando)return;
 if(fase!=='ronda'||!yo.vivo){plantando=0;return}
 if(!enSitio(W.me.x,W.me.z)){plantando=0;aviso('Saliste del sitio: plantar cancelado',1200);return}
 plantando+=dt;
 var p=Math.min(1,plantando/3);
 var e=document.getElementById('cs2Obj');
 if(e)e.textContent='Plantando… '+Math.round(p*100)+'%';
 if(p>=1){
  plantando=0;tieneBomba=false;
  bomba.puesta=true;bomba.t=32;bomba.x=W.me.x;bomba.z=W.me.z;bomba.desactivando=0;
  ponerBombaMalla(bomba.x,bomba.z);
  fase='bomba';reloj=bomba.t;
  aviso('¡Bomba puesta! Defiéndela 32 s',2200);
  pitido(700,.2);
  pintarHud();
 }
}

/* =============================== BUCLE =================================== */
function paso(dt){
 var i;
 RT.frames++;RT.seg+=dt;
 try{if(W.brk&&W.brk.holding)W.brk.holding=false}catch(e){}
 /* mantener la vida del motor fuera del camino: este mundo lleva su cuenta */
 if(W.me.hp<20)W.me.hp=20;
 if(fase==='compra'){
  reloj-=dt;
  if(reloj<=0){fase='ronda';reloj=95;aviso('¡Ronda!',900);pitido(640,.1)}
 }
 else if(fase==='ronda'){
  reloj-=dt;
  if(reloj<=0)finRonda(false,'se acabó el tiempo sin plantar');
 }
 else if(fase==='bomba'){
  bomba.t-=dt;reloj=bomba.t;
  if(bomba.t<=0){
   if(bombMesh&&bombMesh.parent)bombMesh.parent.remove(bombMesh);
   finRonda(true,'la bomba explotó');
   pitido(90,.5);
  }else{
   /* pitar cada segundo, más rápido al final */
   var seg=Math.ceil(bomba.t);
   if(seg!==bomba._seg){bomba._seg=seg;pitido(bomba.t<8?900:600,.06,.05)}
   if(bombMesh&&bombMesh.userData.luz)bombMesh.userData.luz.visible=(Math.floor(bomba.t*4)%2===0);
  }
 }
 else if(fase==='finronda'){
  reloj-=dt;
  if(reloj<=0){if(ganadasT<objetivo&&ganadasCT<objetivo)nuevaRonda(false)}
 }
 if(yo.recargando>0){
  yo.recargando-=dt;
  if(yo.recargando<=0){yo.recargando=0;finRecarga();aviso(ARM[yo.arma].n+': '+yo.cargador+'/'+ARM[yo.arma].cap,900)}
 }
 if(yo.disparoCd>0)yo.disparoCd-=dt;
 if(yo.vivo){
  /* recarga automática al vaciar el cargador */
  if(yo.cargador<=0&&yo.recargando<=0&&yo.reserva>0)recargar();
 }
 pasoPlantar(dt);
 pasoBots(dt);
 for(i=balas.length-1;i>=0;i--){
  balas[i].t-=dt;
  if(balas[i].t<=0){try{G.remove(balas[i].m)}catch(e){}balas.splice(i,1)}
 }
 for(i=marcas.length-1;i>=0;i--){
  marcas[i].t-=dt;
  if(marcas[i].t<=0)marcas.splice(i,1);
 }
 pintarHud();
}
function jugando(){
 try{
  var nm=document.getElementById('nm');
  if(!nm||getComputedStyle(nm).display!=='none')return false;
  if(document.body.classList.contains('lb-on'))return false;
  var lb=document.getElementById('lbPanel');
  if(lb&&getComputedStyle(lb).display!=='none')return false;
  return true;
 }catch(e){return false}
}
function iniciar(){
 if(RT.listo)return;
 if(!win.__w||!win.THREE)return;
 W=win.__w;
 if(!W.camera||!W.camera.parent)return;
 RT.listo=true;
 try{
  crearEscena();crearHud();
  try{W.setWeather&&W.setWeather('clear')}catch(e){}
  ocultarNubesMotor();
  if(!RT.nubesT)RT.nubesT=setInterval(ocultarNubesMotor,2000);
  instalarPad();
  reiniciarPartida();
  limpiarAjenos();
  if(!RT.ajenosT)RT.ajenosT=setInterval(limpiarAjenos,1500);
 }catch(e){
  RT.err=1;
  try{console.warn('[cs2] arranque a medias',e&&e.message)}catch(e2){}
 }
}
/* enganches con el pad que ya existe (sin tocar pad-final.js) */
var disparoOrig=null;
function instalarPad(){
 var a=win.__accion=win.__accion||{};
 if(a.disparar&&!a.__cs2){disparoOrig=a.disparar;a.disparar=function(){return disparar()};a.disparar.__cs2=1}
 win.__mcMunicion={
  leer:function(){return {mano:yo.cargador,mochila:yo.reserva,manoMax:ARM[yo.arma].cap}},
  cargar:function(){return recargar()}
 };
 win.__mcImpacto=win.__mcImpacto||{_fns:[],registrar:function(fn){this._fns.push(fn);return function(){}}, _avisar:function(){}};
 if(win.__mcHuecoMundo)win.__mcHuecoMundo.poner({
  etiqueta:'PLANTAR',
  svg:'<path d="M12 3v9M8 8l4 4 4-4" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="6" y="14" width="12" height="7" rx="1.5" fill="#fff"/>',
  alPulsar:function(p){accionBomba(p)}
 });
}
function quitarPad(){
 try{
  var a=win.__accion;
  if(a&&a.disparar&&a.disparar.__cs2&&disparoOrig){a.disparar=disparoOrig}
 }catch(e){}
 try{if(win.__mcHuecoMundo)win.__mcHuecoMundo.quitar()}catch(e){}
 try{delete win.__mcMunicion}catch(e){}
 try{var W2=win.__w;if(W2&&W2.setPerm){W2.setPerm(W2.me.name,'r',true);W2.setPerm(W2.me.name,'p',true)}}catch(e){}
}
function limpiar(){
 fase='espera';RT.listo=false;
 if(RT.ajenosT){clearInterval(RT.ajenosT);RT.ajenosT=0}
 if(RT.nubesT){clearInterval(RT.nubesT);RT.nubesT=0}
 mostrarNubesMotor();
 restaurarAjenos();
 quitarPad();
 var ids=['cs2Hud','cs2Arma','cs2Otra','cs2Planta'];
 for(var i=0;i<ids.length;i++){var e=document.getElementById(ids[i]);if(e&&e.parentNode)e.parentNode.removeChild(e)}
 var css=document.getElementById('cs2Css');if(css&&css.parentNode)css.parentNode.removeChild(css);
 if(G&&escena){try{escena.remove(G)}catch(e){}}
 G=null;bombMesh=null;bots=[];balas=[];marcas=[];feed=[];
}
function tick(ts){
 var dt=RT.ultimo?Math.min(0.05,(ts-RT.ultimo)/1000):0.016;
 RT.ultimo=ts;
 try{
  var w=win.__w;
  if(w&&w.WORLD==='cs2'){
   W=w;
   if(jugando()){
    if(!RT.listo)iniciar();
    if(RT.listo){
     var h=document.getElementById('cs2Hud');if(h)h.style.display='block';
     RT.ticks++;
     if(!RT.t0real)RT.t0real=ts;
     if(!RT.rapido){
      var rep=RT.escala>1?Math.min(12,RT.escala):1;
      for(var q=0;q<rep;q++)paso(dt);
     }
    }
   }else{
    var h2=document.getElementById('cs2Hud');if(h2)h2.style.display='none';
    var ba=document.getElementById('cs2Arma');if(ba)ba.style.display='none';
    var bo=document.getElementById('cs2Otra');if(bo)bo.style.display='none';
   }
  }else if(RT.listo){
   limpiar();
  }
 }catch(e){
  if(!RT.err){RT.err=1;try{console.warn('[cs2]',e)}catch(_){}}
 }
 win.requestAnimationFrame(tick);
}

/* ============================ API DE PRUEBAS ============================= */
win.CS2={
 version:'1.0',
 estado:function(){
  var vT=vivosDe('T'),vCT=vivosDe('CT');
  return {
   fase:fase,reloj:+reloj.toFixed(1),ronda:ronda,t:ganadasT,ct:ganadasCT,
   objetivo:objetivo,vida:+yo.vida.toFixed(1),vivo:yo.vivo,
   arma:yo.arma,cargador:yo.cargador,reserva:yo.reserva,recargando:+yo.recargando.toFixed(2),
   matados:yo.matados,vivosT:vT,vivosCT:vCT,
   bomba:{puesta:bomba.puesta,t:+bomba.t.toFixed(1),desactivando:+bomba.desactivando.toFixed(1),
    x:bomba.x?+bomba.x.toFixed(1):null,z:bomba.z?+bomba.z.toFixed(1):null},
   enSitio:!!(win.__w&&enSitio(win.__w.me.x,win.__w.me.z)),
   tieneBomba:tieneBomba,
   jugador:win.__w?{x:+win.__w.me.x.toFixed(1),y:+win.__w.me.y.toFixed(1),z:+win.__w.me.z.toFixed(1),yaw:+win.__w.me.yaw.toFixed(2)}:null,
   bots:bots.map(function(b){return {n:b.nombre,eq:b.equipo,x:+b.x.toFixed(1),z:+b.z.toFixed(1),hp:Math.round(b.hp),vivo:b.vivo}}),
   hud:!!(document.getElementById('cs2Hud')&&document.getElementById('cs2Hud').style.display==='block')
  };
 },
 iniciar:iniciar,reiniciar:reiniciarPartida,
 disparo:disparar,recargar:recargar,cambiarArma:cambiarArma,
 plantar:function(on){accionBomba(on===false?false:true);return plantando},
 fps:function(){
  var reales=RT.t0real?((performance.now()-RT.t0real)/1000):0;
  return {pasos:RT.frames||0,segundos:+(RT.seg||0).toFixed(2),
   porSegundo:+(((RT.frames||0)/Math.max(0.001,RT.seg||0))).toFixed(1),
   cuadrosReales:RT.ticks||0,segundosReales:+reales.toFixed(2),
   fpsReales:+(reales>0.5?((RT.ticks||0)/reales):0).toFixed(1)};
 },
 velocidad:function(n){RT.escala=Math.max(1,Math.min(12,n|0));return RT.escala},
 fpsReset:function(){RT.frames=0;RT.seg=0;RT.ticks=0;RT.t0real=performance.now();return 1},
 poner:function(x,z,y){var m=win.__w.me;m.x=x;m.z=z;m.y=(y!=null?y:suelo(x,z));m.vx=m.vy=m.vz=0;m.peak=m.y;return this.estado()},
 mirar:function(yaw,pitch){var m=win.__w.me;m.yaw=yaw;if(pitch!=null)m.pitch=pitch;return m.yaw},
 simular:function(n,dt){var d=dt||1/30;for(var i=0;i<n;i++)paso(d);RT.ultimo=0;return this.estado()},
 danar:function(n){herirJugador(n,'prueba');return this.estado()},
 visibles:function(){
  var m=win.__w&&win.__w.me,o=[],i,b;
  if(!m)return o;
  for(i=0;i<bots.length;i++){
   b=bots[i];
   if(!b.vivo||b.equipo!=='CT')continue;
   if(ve({x:m.x,y:m.y+1.55,z:m.z},{x:b.x,y:b.y+1.2,z:b.z}))o.push({n:b.nombre,x:b.x,z:b.z,d:+Math.hypot(b.x-m.x,b.z-m.z).toFixed(1)});
  }
  return o;
 },
 acercarCT:function(){
  var i,b=null,md=1e9;
  for(i=0;i<bots.length;i++){
   if(!bots[i].vivo||bots[i].equipo!=='CT')continue;
   var d=bomba.puesta?Math.hypot(bots[i].x-bomba.x,bots[i].z-bomba.z):0;
   if(d<md){md=d;b=bots[i]}
  }
  if(!b||!bomba.puesta)return null;
  b.x=bomba.x+0.8;b.z=bomba.z+0.8;b.y=suelo(b.x,b.z);
  b.g.position.set(b.x,b.y,b.z);
  return {x:+b.x.toFixed(1),z:+b.z.toFixed(1),nombre:b.nombre};
 },
 matarCT:function(){for(var i=0;i<bots.length;i++)if(bots[i].vivo&&bots[i].equipo==='CT')herirBot(bots[i],999,'jugador');return this.estado()},
 matarT:function(){for(var i=0;i<bots.length;i++)if(bots[i].vivo&&bots[i].equipo==='T')herirBot(bots[i],999,'CT');return this.estado()},
 /* partida completa sin dibujar: gana 5 rondas seguidas y luego pierde 5 */
 medir:function(){
  RT.rapido=true;
  var r={},i;
  reiniciarPartida();
  r.inicio=this.estado();
  /* ganar 5 rondas eliminando al CT */
  var vueltas=0;
  while(ganadasT<objetivo&&vueltas<600){
   vueltas++;
   if(fase==='compra'){reloj=0;paso(1/30)}
   else if(fase==='ronda'){this.matarCT();paso(1/30)}
   else if(fase==='finronda'){reloj=0;paso(1/30)}
   else break;
  }
  r.ganando={t:ganadasT,ct:ganadasCT,fase:fase,vueltas:vueltas};
  r.pantallaGane=!!document.getElementById('cs2Otra');
  /* perder 5 rondas dejando que el CT gane por tiempo */
  reiniciarPartida();
  vueltas=0;
  while(ganadasCT<objetivo&&vueltas<600){
   vueltas++;
   if(fase==='compra'){reloj=0;paso(1/30)}
   else if(fase==='ronda'){reloj=0.001;paso(1/30);paso(1/30)}
   else if(fase==='finronda'){reloj=0;paso(1/30)}
   else break;
  }
  r.perdiendo={t:ganadasT,ct:ganadasCT,fase:fase,vueltas:vueltas};
  /* la bomba: plantar y dejar que explote */
  reiniciarPartida();reloj=0;paso(1/30);
  var me=win.__w.me;me.x=SITIO.x+.5;me.z=SITIO.z+.5;me.y=suelo(me.x,me.z);
  accionBomba(true);
  for(i=0;i<120;i++)paso(1/30);
  r.plantada={puesta:bomba.puesta,t:+bomba.t.toFixed(1)};
  for(i=0;i<1100;i++)paso(1/30);
  r.ganarPorBomba={fase:fase,t:ganadasT,ct:ganadasCT};
  /* perder por eliminación: mueren todos los T */
  reiniciarPartida();reloj=0;paso(1/30);
  this.matarT();
  danar(999);paso(1/30);paso(1/30);
  r.perderPorEliminar={fase:fase,t:ganadasT,ct:ganadasCT,vivosT:vivosDe('T'),vivo:yo.vivo};
  /* ganar por eliminación de una ronda */
  reiniciarPartida();reloj=0;paso(1/30);
  this.matarCT();paso(1/30);paso(1/30);
  r.ganarPorEliminar={fase:fase,t:ganadasT,ct:ganadasCT};
  /* desactivación: planta y deja que un CT llegue */
  reiniciarPartida();reloj=0;paso(1/30);
  me.x=SITIO.x+.5;me.z=SITIO.z+.5;me.y=suelo(me.x,me.z);
  accionBomba(true);
  for(i=0;i<120;i++)paso(1/30);
  for(i=0;i<bots.length;i++)if(bots[i].equipo==='CT'){bots[i].x=bomba.x+.6;bots[i].z=bomba.z+.6;bots[i].y=suelo(bots[i].x,bots[i].z);break}
  for(i=0;i<400;i++)paso(1/30);
  r.perderPorDesactivar={fase:fase,puesta:bomba.puesta,t:ganadasT,ct:ganadasCT};
  r.ms=0;
  RT.rapido=false;
  return r;
 }
};

/* --------------------- miniatura del menú (window.PORTADAS) --------------- */
(function(){
 try{
  if(typeof document==='undefined')return;
  win.PORTADAS=win.PORTADAS||{};
  if(win.PORTADAS.cs2)return;
  var cv=document.createElement('canvas');cv.width=320;cv.height=150;
  var g=cv.getContext('2d');
  var sk=g.createLinearGradient(0,0,0,150);
  sk.addColorStop(0,'#22303f');sk.addColorStop(.6,'#3a4a58');sk.addColorStop(1,'#1b242c');
  g.fillStyle=sk;g.fillRect(0,0,320,150);
  /* suelo */
  g.fillStyle='#4a4a4a';g.fillRect(0,96,320,54);
  g.fillStyle='#585858';for(var i=0;i<10;i++){g.fillRect(i*34,96,30,3)}
  /* cajas */
  g.fillStyle='#8a6141';g.fillRect(38,74,34,26);g.fillRect(46,58,26,18);
  g.fillStyle='#6f4a2f';g.fillRect(38,86,34,4);
  /* muro con hueco */
  g.fillStyle='#9a6a4a';g.fillRect(120,46,14,54);g.fillRect(120,46,60,10);
  g.fillStyle='#7d553b';g.fillRect(150,56,30,44);
  /* sitio A: círculo amarillo */
  g.strokeStyle='#ffd24a';g.lineWidth=3;g.beginPath();g.arc(232,110,32,Math.PI,Math.PI*2);g.stroke();
  g.fillStyle='#ffd24a';g.font='900 13px system-ui';g.textAlign='center';g.fillText('SITIO A',232,88);
  /* bomba */
  g.fillStyle='#2b2b2b';g.fillRect(222,102,20,12);
  g.fillStyle='#ff3b30';g.fillRect(228,96,8,6);
  /* mira y silueta enemiga */
  g.strokeStyle='#ffffffaa';g.lineWidth=2;g.beginPath();g.arc(272,86,10,0,6.3);g.moveTo(262,86);g.lineTo(252,86);g.moveTo(282,86);g.lineTo(292,86);g.stroke();
  g.fillStyle='#d9743d';g.fillRect(266,66,12,20);g.fillStyle='#e8bd93';g.fillRect(268,58,8,8);
  /* munición abajo */
  g.fillStyle='#ffffffcc';g.font='900 11px system-ui';g.textAlign='left';g.fillText('30 / 90',12,142);
  win.PORTADAS.cs2=cv.toDataURL('image/jpeg',0.82);
 }catch(e){}
})();

/* ------------------------------ arranque -------------------------------- */
(function(){
 if(typeof document==='undefined')return;
 function empezar(){try{win.requestAnimationFrame(tick)}catch(e){}}
 if(document.readyState==='complete'||document.readyState==='interactive')setTimeout(empezar,0);
 else document.addEventListener('DOMContentLoaded',function(){setTimeout(empezar,0)});
})();

})();
