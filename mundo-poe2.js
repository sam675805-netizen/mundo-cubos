/* ============================================================================
   mundo-poe2.js — Mundo "Path of Exile 2" para Mundo Cubos.
   Mazmorra por salas: 3 salas con oleadas y una sala de jefe. Botin que cae y
   se equipa (arma, armadura, anillo), tres habilidades con recarga y un jefe
   con dos ataques. Se gana matando al jefe; se pierde al quedarse sin vida.

   Módulo aparte, autocontenido: no toca index.html ni ningun otro archivo.
   Se registra solo al cargarse (MUNDOS.gen.poe2) y se abre con ?w=poe2.
   Mismo contrato que mundo-fortnite.js:
     - registro por M.nombres/M.gen/M.spawn/M.mobs/... y bandera de "ya cargado"
     - el jugador se lee por window.__w.me y se mueve con el pad del motor
     - escena: W.camera.parent; consulta de solido: W.get(x,y,z)
     - bucle propio con requestAnimationFrame, HUD propio en DOM
   ============================================================================ */
(function(){
'use strict';
var win=(typeof window!=='undefined')?window:{};
var M=win.MUNDOS=win.MUNDOS||{};
if(M.__poe2Cargado)return;
M.__poe2Cargado=1;

/* ids de bloque del motor (TYPES de index.html) */
var B={AIRE:0,PASTO:1,TIERRA:2,PIEDRA:3,TRONCO:4,HOJAS:5,ARENA:6,LADRILLO:7,CRISTAL:8,
 LANA:9,AGUA:10,TABLON:11,ADOQUIN:12,LAMPARA:13,NIEVE:14,COFRE:15,SBRICK:19,MARMOL:20,
 HORMIGON:21,HIELO:22,TERRACOTA:23,ORO:24,MADERAOSC:25,NEON:26,ANTORCHA:27,LINTERNA:28,
 LUZ:29,PUERTA:30};

/* ------------------------------ registro ---------------------------------- */
M.nombres=M.nombres||{};M.cielo=M.cielo||{};M.noche=M.noche||{};M.clima=M.clima||{};
M.semillas=M.semillas||{};M.spawn=M.spawn||{};M.lugares=M.lugares||{};
M.gen=M.gen||{};M.yaGenerado=M.yaGenerado||{};M.mobs=M.mobs||{};
M.nombres.poe2='Path of Exile 2';
M.cielo.poe2=0x2b3550;
M.noche.poe2=0x121724;
M.clima.poe2='clear';
M.semillas.poe2=2026;
M.spawn.poe2=[160,64];
M.lugares.poe2={entrada:[160,64],jefe:[160,186]};
/* sin fauna del motor: los bichos los pone este módulo */
M.mobs.poe2={suelo:[],pasivos:[],hostiles:[],aldeano:{k:'villager',n:'Aldeano',t:0xffffff}};
M.bots=M.bots||{};M.bots.poe2={n:0,mina:0,construye:0};   /* sin bots del motor: la sala la llena el juego */
/* sin drones: en una mazmorra no pintan nada y se comen los fps */
try{win.CUBOS_DRONES_AUTO=false}catch(e){}
M.yaGenerado.poe2=true;

/* ------------------------------- mazmorra --------------------------------- */
var FY=20;                       /* altura del suelo de la mazmorra */
var ZX0=122,ZX1=198,ZZ0=30,ZZ1=216;   /* zona jugable: plataforma de piedra */
var SALAS=[
 {z:64,  r:10, tipo:'oleada', n:3},
 {z:104, r:10, tipo:'oleada', n:4},
 {z:144, r:10, tipo:'oleada', n:4},
 {z:186, r:12, tipo:'jefe',   n:1}
];
var CX=160;

M.gen.poe2=function(ctx){
 var world=ctx.world,idx=ctx.idx,SX=ctx.SX,SY=ctx.SY,SZ=ctx.SZ,HM=ctx.heightMap;
 var x,y,z,i;
 function put(x,y,z,t){if(x<0||x>=SX||z<0||z>=SZ||y<0||y>=SY)return;world[idx(x,y,z)]=t}
 function box(x0,y0,z0,x1,y1,z1,t){
  /* variables propias: si no, el relleno se come los contadores del que llama */
  for(var yy=y0;yy<=y1;yy++)for(var xx=x0;xx<=x1;xx++)for(var zz=z0;zz<=z1;zz++)put(xx,yy,zz,t);
 }
 /* 1. plataforma de piedra solo en la zona de la mazmorra (fuera no hay nada:
    asi el motor no malla 320x320 de piedra y el mundo va fino) */
 for(z=ZZ0-1;z<=ZZ1+1;z++)for(x=ZX0-1;x<=ZX1+1;x++){
  for(y=0;y<FY;y++)put(x,y,z,B.PIEDRA);
  put(x,FY,z,B.ADOQUIN);
  HM[z*SX+x]=FY;
 }
 /* 2. muro perimetral: no se puede salir de la zona */
 box(ZX0-1,FY+1,ZZ0-1,ZX1+1,FY+4,ZZ0-1,B.SBRICK);
 box(ZX0-1,FY+1,ZZ1+1,ZX1+1,FY+4,ZZ1+1,B.SBRICK);
 box(ZX0-1,FY+1,ZZ0-1,ZX0-1,FY+4,ZZ1+1,B.SBRICK);
 box(ZX1+1,FY+1,ZZ0-1,ZX1+1,FY+4,ZZ1+1,B.SBRICK);
 /* 3. salas: muros de sillería, pilares, antorchas y braseros */
 function sala(s){
  var x0=CX-s.r,x1=CX+s.r,z0=s.z-s.r,z1=s.z+s.r;
  box(x0-1,FY+1,z0-1,x1+1,FY+5,z1+1,B.SBRICK);
  box(x0,FY+1,z0,x1,FY+5,z1,B.AIRE);
  var esq=[[x0+2,z0+2],[x1-2,z0+2],[x0+2,z1-2],[x1-2,z1-2]];
  for(i=0;i<esq.length;i++){
   box(esq[i][0],FY+1,esq[i][1],esq[i][0],FY+4,esq[i][1],B.MARMOL);
   put(esq[i][0],FY+5,esq[i][1],B.LAMPARA);
  }
  for(x=x0+3;x<=x1-3;x+=6){put(x,FY+3,z0-1,B.ANTORCHA);put(x,FY+3,z1+1,B.ANTORCHA)}
  for(z=z0+3;z<=z1-3;z+=6){put(x0-1,FY+3,z,B.ANTORCHA);put(x1+1,FY+3,z,B.ANTORCHA)}
  put(x0+1,FY+1,z0+1,B.LUZ);put(x1-1,FY+1,z1-1,B.LUZ);
  /* puertas de paso: hueco de 3 de ancho y 3 de alto en el muro sur y en el norte */
  box(CX-3,FY+1,z0-1,CX+3,FY+3,z0-1,B.AIRE);
  if(s.tipo!=='jefe')box(CX-3,FY+1,z1+1,CX+3,FY+3,z1+1,B.AIRE);
 }
 for(i=0;i<SALAS.length;i++)sala(SALAS[i]);
 /* 4. pasillos de 3 de ancho entre salas, con muros a los lados */
 function pasillo(za,zb){
  var x0=CX-3,x1=CX+3;
  for(z=za;z<=zb;z++){
   box(x0-1,FY+1,z,x1+1,FY+5,z,B.SBRICK);
   box(x0,FY+1,z,x1,FY+5,z,B.AIRE);
   if((z-za)%7===3){put(x0-1,FY+3,z,B.ANTORCHA);put(x1+1,FY+3,z,B.ANTORCHA)}
  }
 }
 for(i=0;i<SALAS.length-1;i++)pasillo(SALAS[i].z+SALAS[i].r+1,SALAS[i+1].z-SALAS[i+1].r-1);
 /* 5. puertas: el paso a cada sala queda tapado hasta limpiar la anterior */
 for(i=1;i<SALAS.length;i++){
  var zg=SALAS[i].z-SALAS[i].r-1;
  box(CX-3,FY+1,zg,CX+3,FY+3,zg,B.CRISTAL);
  put(CX,FY+4,zg,B.NEON);
 }
 return true;
};

/* ============================== ESTADO ==================================== */
var W=null,escena=null,RT={listo:false,arrancado:false,bloq:false,fov0:null};
var fase='fuera';                 /* fuera | oleada | puerta | jefe | victoria | derrota */
var sala=0,vida=120,vidaMax=120,matados=0;
var enemigos=[],proys=[],loot=[],telegrafos=[],chispas=[];
var jefe=null,jefeT=0;
var equipo={arma:8,armadura:0,anillo:0};
var equipoNom={arma:'Filo oxidado',armadura:'Harapos',anillo:'Sin anillo'};
var HAB=[{n:'Fuego',cd:4,t:0},{n:'Torbellino',cd:7,t:0},{n:'Poción',cd:12,t:0}];
var golpeT=0,tIni=0,avisT=0,hudT=0,golpesDados=0;

function clamp(v,a,b){return v<a?a:(v>b?b:v)}
function dist2(ax,az,bx,bz){var dx=ax-bx,dz=az-bz;return dx*dx+dz*dz}
function mmss(ms){var s=Math.max(0,Math.floor(ms/1000));return Math.floor(s/60)+':'+('0'+(s%60)).slice(-2)}

/* ============================== HUD ====================================== */
var hudEl=null,finEl=null;
function css(){
 if(document.getElementById('poeCss'))return;
 var st=document.createElement('style');st.id='poeCss';
 st.textContent=
  '#poeHud{position:fixed;inset:0;z-index:7;pointer-events:none;font-family:system-ui,sans-serif;display:none}'+
  '#poeVida{position:absolute;left:10px;top:calc(max(8px,env(safe-area-inset-top)) + 44px);width:150px}'+
  '#poeVidaT{position:absolute;left:10px;top:calc(max(8px,env(safe-area-inset-top)) + 28px);color:#fff;font:800 11px system-ui;text-shadow:0 1px 3px #000}'+
  '#poeObj{position:absolute;left:50%;transform:translateX(-50%);top:calc(max(6px,env(safe-area-inset-top)) + 4px);'+
   'color:#fff;font:800 12px system-ui;text-align:center;text-shadow:0 1px 3px #000;line-height:1.35;max-width:70vw}'+
  '#poeJefe{position:absolute;left:50%;transform:translateX(-50%);top:calc(max(6px,env(safe-area-inset-top)) + 40px);width:min(64vw,320px);display:none}'+
  '#poeJefeB{height:9px;background:#0008;border:2px solid #ffffff77;border-radius:6px;overflow:hidden}'+
  '#poeJefeF{height:100%;width:100%;background:linear-gradient(90deg,#ff6b3d,#ffd166)}'+
  '#poeEquipo{position:absolute;left:10px;bottom:calc(max(6px,env(safe-area-inset-bottom)) + 96px);color:#fff;'+
   'font:800 9px system-ui;line-height:1.4;text-shadow:0 1px 2px #000;width:150px}'+
  '#poeMsg{position:absolute;left:50%;transform:translateX(-50%);top:30%;max-width:80vw;text-align:center;'+
   'color:#fff;padding:6px 12px;border-radius:10px;background:#0009;font:800 13px system-ui;opacity:0;transition:opacity .25s}'+
  '.poeBtn{position:fixed;z-index:8;border-radius:50%;border:3px solid #ffffff99;background:#141b2acc;color:#fff;'+
   'display:none;flex-direction:column;align-items:center;justify-content:center;line-height:1;padding:0;'+
   'box-sizing:border-box;touch-action:manipulation;pointer-events:auto;box-shadow:0 3px 10px #0007;font-family:system-ui,sans-serif}'+
  '.poeBtn b{font-size:15px;font-weight:900;letter-spacing:.5px}'+
  '.poeBtn s{font-size:9px;font-weight:800;opacity:.9;margin-top:2px;text-decoration:none}'+
  '.poeBtn .cd{position:absolute;inset:-3px;border-radius:50%;border:3px solid #ffffff22;pointer-events:none}'+
  '#poeAta{width:92px;height:92px;right:6px;bottom:calc(max(6px,env(safe-area-inset-bottom)) + 6px);background:#6b1f1fdd;border-color:#ffb4a2}'+
  '#poeH1{width:62px;height:62px;right:104px;bottom:calc(max(6px,env(safe-area-inset-bottom)) + 6px);background:#3a2a5fdd}'+
  '#poeH2{width:62px;height:62px;right:6px;bottom:calc(max(6px,env(safe-area-inset-bottom)) + 104px);background:#1f3f6bdd}'+
  '#poeH3{width:62px;height:62px;right:76px;bottom:calc(max(6px,env(safe-area-inset-bottom)) + 82px);background:#1f5b3add}'+
  '#poeFin{position:fixed;inset:0;z-index:12;display:none;flex-direction:column;align-items:center;justify-content:center;'+
   'gap:10px;font-family:system-ui,sans-serif;color:#fff;text-align:center;padding:18px;box-sizing:border-box}'+
  '#poeFin h1{margin:0;font:900 34px system-ui;letter-spacing:-1px}'+
  '#poeFin p{margin:0;font:800 14px system-ui;opacity:.92;line-height:1.4}'+
  '#poeFin button{padding:15px 24px;border-radius:14px;border:4px solid #fff;background:#2f8f4a;color:#fff;'+
   'font:900 17px system-ui;touch-action:manipulation}'+
  '#poeFin .salir{padding:11px 18px;border-radius:12px;border:3px solid #fff8;background:#0007;font:800 14px system-ui}'+
  '#padF .pf[data-k]:not([data-k="mover"]){display:none!important}'+
  '#bar,#hearts,#mm,#status,#stick,#padMira,#padPanel,#bChat,#bMenu,#bJump,#bDown,#bFly,#bInv,#bMic,#bBuild,#bMenuBib,#mcArmar,#bDron,#bAcc,#bVistaSam,#bPos,#bTex,#recBtn{display:none!important}'+
  '#padF .pf[data-k="mover"]{opacity:.92}';
 document.head.appendChild(st);
}
/* apaga los botones del motor que en esta mazmorra estorban y deja el pad */
function limpiarPad(){
 var ids=['hearts','mm','status','bar','bChat','bMenu','bJump','bDown','bFly','bInv','bMic','bBuild','bMenuBib',
  'mcArmar','bDron','bAcc','bVistaSam','bPos','bTex','recBtn','stick','padMira','padPanel','bManejar'];
 for(var i=0;i<ids.length;i++){var e=document.getElementById(ids[i]);if(e)e.style.display='none'}
 var bt=document.querySelectorAll('#padF [data-k]');
 for(i=0;i<bt.length;i++){
  var k=bt[i].getAttribute('data-k');
  if(k!=='mover')bt[i].style.display='none';
 }
 var st=document.getElementById('stick');if(st)st.style.display='none';
}
function crearHud(){
 css();
 if(document.getElementById('poeHud'))return;
 limpiarPad();
 var d=document.createElement('div');d.id='poeHud';
 d.innerHTML='<div id="poeVidaT">VIDA 100/100</div>'+
  '<div id="poeVida" style="height:12px;background:#0008;border:2px solid #ffffff88;border-radius:7px;overflow:hidden">'+
   '<div id="poeVidaF" style="height:100%;width:100%;background:linear-gradient(90deg,#c0392b,#e74c3c)"></div></div>'+
  '<div id="poeObj">Sala 1/4</div>'+
  '<div id="poeJefe"><div style="color:#ffd166;font:800 10px system-ui;text-align:center;margin-bottom:2px">EL VERDUGO</div>'+
   '<div id="poeJefeB"><div id="poeJefeF"></div></div></div>'+
  '<div id="poeEquipo"></div>'+
  '<div id="poeMsg"></div>';
 document.body.appendChild(d);hudEl=d;
 var mk=function(id,sub){
  var b=document.createElement('button');b.id=id;b.className='poeBtn';
  b.innerHTML='<b>'+sub[0]+'</b><s>'+sub[1]+'</s><i class="cd"></i>';
  document.body.appendChild(b);return b;
 };
 mk('poeAta',['GOLPE','ATACAR']);
 mk('poeH1',['FUEGO','4s']);
 mk('poeH2',['TORBE','7s']);
 mk('poeH3',['POCIÓN','15s']);
 document.getElementById('poeAta').addEventListener('click',function(e){e.preventDefault();e.stopPropagation();golpe()});
 document.getElementById('poeH1').addEventListener('click',function(e){e.preventDefault();e.stopPropagation();habilidad(0)});
 document.getElementById('poeH2').addEventListener('click',function(e){e.preventDefault();e.stopPropagation();habilidad(1)});
 document.getElementById('poeH3').addEventListener('click',function(e){e.preventDefault();e.stopPropagation();habilidad(2)});
}
function mostrarBtns(on){
 var ids=['poeAta','poeH1','poeH2','poeH3'];
 for(var i=0;i<ids.length;i++){var e=document.getElementById(ids[i]);if(e)e.style.display=on?'flex':'none'}
 if(hudEl)hudEl.style.display=on?'block':'none';
}
function limpiarHud(){
 var ids=['poeHud','poeAta','poeH1','poeH2','poeH3','poeFin'];
 for(var i=0;i<ids.length;i++){var e=document.getElementById(ids[i]);if(e&&e.parentNode)e.parentNode.removeChild(e)}
 hudEl=null;
 var c=document.getElementById('poeCss');if(c&&c.parentNode)c.parentNode.removeChild(c);
}
function aviso(txt,ms){
 var el=document.getElementById('poeMsg');if(!el)return;
 el.textContent=txt;el.style.opacity='1';
 clearTimeout(avisT);avisT=setTimeout(function(){el.style.opacity='0'},ms||1800);
}
/* -------------------------------- sonido --------------------------------- */
var AC=null;
function beep(f,d,tipo,vol){
 try{
  if(!AC)AC=new (win.AudioContext||win.webkitAudioContext)();
  var o=AC.createOscillator(),g=AC.createGain();
  o.type=tipo||'square';o.frequency.value=f;g.gain.value=vol||.07;
  o.connect(g);g.connect(AC.destination);o.start();
  g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+(d||.12));
  o.stop(AC.currentTime+(d||.12)+.02);
 }catch(e){}
}

/* ============================ ESCENA / OBJETOS ============================ */
var GEO=null,MAT=null;
function crearGeo(){
 if(GEO)return;
 GEO={
  cuerpo:new THREE.BoxGeometry(.86,1.05,.66),
  cabeza:new THREE.BoxGeometry(.56,.56,.56),
  brazo:new THREE.BoxGeometry(.2,.72,.2),
  pie:new THREE.BoxGeometry(.3,.5,.34),
  capa:new THREE.BoxGeometry(.94,.7,.12),
  anillo:new THREE.RingGeometry(.55,1,18),
  esfera:new THREE.SphereGeometry(.3,8,6),
  caja:new THREE.BoxGeometry(.7,.7,.7),
  moneda:new THREE.BoxGeometry(.42,.42,.42)
 };
 MAT={
  ahogado:new THREE.MeshLambertMaterial({color:0x6b8f7a}),
  ahogadoO:new THREE.MeshLambertMaterial({color:0x2f4a3c}),
  espectro:new THREE.MeshLambertMaterial({color:0x9a7bff,emissive:0x3a2a80}),
  bruto:new THREE.MeshLambertMaterial({color:0x8d4b3a}),
  jefe:new THREE.MeshLambertMaterial({color:0x2a2230,emissive:0x120a18}),
  jefeO:new THREE.MeshLambertMaterial({color:0xd9a520,emissive:0x4a3200}),
  fuego:new THREE.MeshBasicMaterial({color:0xff8a3d}),
  enemProy:new THREE.MeshBasicMaterial({color:0xc23bff}),
  rojo:new THREE.MeshBasicMaterial({color:0xff3b3b,transparent:true,opacity:.42,side:THREE.DoubleSide}),
  arma:new THREE.MeshLambertMaterial({color:0xd9d9e0,emissive:0x222228}),
  armadura:new THREE.MeshLambertMaterial({color:0x5a86c8,emissive:0x10203a}),
  anilloL:new THREE.MeshLambertMaterial({color:0xffc93c,emissive:0x4a3500}),
  cofre:new THREE.MeshLambertMaterial({color:0x8a6a2a,emissive:0x241a00}),
  cofreT:new THREE.MeshLambertMaterial({color:0xffd166,emissive:0x4a3800})
 };
}
function matDe(tipo){
 if(tipo==='espectro')return MAT.espectro;
 if(tipo==='bruto')return MAT.bruto;
 if(tipo==='jefe')return MAT.jefe;
 return MAT.ahogado;
}
function nuevoEnemigo(tipo,x,z){
 var g=new THREE.Group();
 var esc=(tipo==='bruto')?1.35:(tipo==='jefe'?2.6:(tipo==='espectro'?.95:1));
 var cuerpo=new THREE.Mesh(GEO.cuerpo,matDe(tipo));cuerpo.position.y=.95;g.add(cuerpo);
 var cabeza=new THREE.Mesh(GEO.cabeza,matDe(tipo));cabeza.position.y=1.75;g.add(cabeza);
 var b1=new THREE.Mesh(GEO.brazo,matDe(tipo));b1.position.set(-.55,1.05,0);g.add(b1);
 var b2=new THREE.Mesh(GEO.brazo,matDe(tipo));b2.position.set(.55,1.05,0);g.add(b2);
 var p1=new THREE.Mesh(GEO.pie,matDe(tipo));p1.position.set(-.22,.25,0);g.add(p1);
 var p2=new THREE.Mesh(GEO.pie,matDe(tipo));p2.position.set(.22,.25,0);g.add(p2);
 if(tipo==='espectro'){
  var cap=new THREE.Mesh(GEO.capa,MAT.espectro);cap.position.set(0,1.0,-.32);g.add(cap);
 }
 if(tipo==='jefe'){
  var ojo1=new THREE.Mesh(GEO.caja,MAT.jefeO);ojo1.scale.set(.12,.12,.12);ojo1.position.set(-.14,1.78,.3);g.add(ojo1);
  var ojo2=new THREE.Mesh(GEO.caja,MAT.jefeO);ojo2.scale.set(.12,.12,.12);ojo2.position.set(.14,1.78,.3);g.add(ojo2);
  var hombro=new THREE.Mesh(GEO.caja,MAT.jefeO);hombro.scale.set(1.5,.25,.6);hombro.position.y=1.5;g.add(hombro);
 }
 g.scale.set(esc,esc,esc);
 g.position.set(x,FY+1,z);
 escena.add(g);
 var cfg={
  ahogado:{hp:26,vel:1.9,dmg:4,r:2.1,cd:2.6},
  espectro:{hp:18,vel:2.7,dmg:2,r:2.0,cd:2.4},
  bruto:{hp:46,vel:1.4,dmg:6,r:2.3,cd:3.0},
  jefe:{hp:320,vel:1.35,dmg:9,r:3.0,cd:2.4}
 }[tipo]||{hp:24,vel:2,dmg:5,r:2.1,cd:1.7};
 return {tipo:tipo,x:x,z:z,g:g,hp:cfg.hp,hpMax:cfg.hp,vel:cfg.vel,dmg:cfg.dmg,r:cfg.r,cdBase:cfg.cd,
  cd:1.2+Math.random()*.6,flash:0,vivo:true,yaw:0,bob:Math.random()*6.28};
}
function quitarEnemigo(e){
 if(e.g&&e.g.parent)e.g.parent.remove(e.g);
 e.vivo=false;
}
function solido(x,z,y){
 try{return W.get(Math.floor(x),Math.floor(y),Math.floor(z))!==0}catch(e){return false}
}
function moverA(e,tx,tz,dt){
 var dx=tx-e.x,dz=tz-e.z,d=Math.hypot(dx,dz)||1;
 var ang=Math.atan2(dx,dz);
 var cand=[0,.6,-.6,1.2,-1.2,2.0,-2.0,2.8];
 for(var i=0;i<cand.length;i++){
  var a=ang+cand[i];
  var nx=e.x+Math.sin(a)*e.vel*dt,nz=e.z+Math.cos(a)*e.vel*dt;
  if(!solido(nx,nz,FY+1)&&!solido(nx,nz,FY+2)){e.x=nx;e.z=nz;e.yaw=a;return true}
 }
 return false;
}
/* ------------------------------ proyectiles ------------------------------- */
function lanzarProy(x,y,z,vx,vy,vz,dmg,deJugador,color){
 if(!escena)return;
 var m=new THREE.Mesh(GEO.esfera,deJugador?MAT.fuego:MAT.enemProy);
 m.position.set(x,y,z);
 if(color)m.material=new THREE.MeshBasicMaterial({color:color});
 escena.add(m);
 proys.push({m:m,x:x,y:y,z:z,vx:vx,vy:vy,vz:vz,dmg:dmg,jug:deJugador,t:0,dur:1.6});
}
/* -------------------------------- telegrafo ------------------------------- */
function telegrafo(x,z,r,dur,dmg){
 var m=new THREE.Mesh(GEO.anillo,MAT.rojo);
 m.rotation.x=-Math.PI/2;
 m.scale.set(r,r,r);
 m.position.set(x,FY+1.05,z);
 escena.add(m);
 telegrafos.push({x:x,z:z,r:r,t:0,dur:dur,dmg:dmg,m:m});
}
/* ---------------------------------- botin --------------------------------- */
var NOM_ARMA=['Filo oxidado','Hacha de carnicero','Espada rúnica','Mandoble de obsidiana','Filo del exilio','Hoz de sangre'];
var NOM_ARM=['Harapos','Cota de malla','Coraza de placas','Peto rúnico','Armadura de hueso'];
var NOM_ANI=['Sin anillo','Anillo de cobre','Anillo de rubí','Sello del exilio','Anillo de ceniza'];
function soltarBotin(x,z,forzado){
 var r=Math.random(),tipo,p,nom;
 if(forzado){tipo=['arma','armadura','anillo'][Math.floor(Math.random()*3)]}
 else if(r<0.34)tipo='arma';
 else if(r<0.68)tipo='armadura';
 else if(r<0.9)tipo='anillo';
 else return;
 if(tipo==='arma'){p=6+Math.floor(Math.random()*14);nom=NOM_ARMA[Math.min(NOM_ARMA.length-1,Math.floor(p/4))]}
 else if(tipo==='armadura'){p=5+Math.floor(Math.random()*26);nom=NOM_ARM[Math.min(NOM_ARM.length-1,Math.floor(p/7))]}
 else{p=2+Math.floor(Math.random()*9);nom=NOM_ANI[Math.min(NOM_ANI.length-1,Math.floor(p/3))]}
 var m=new THREE.Mesh(GEO.moneda,tipo==='arma'?MAT.arma:(tipo==='armadura'?MAT.armadura:MAT.anilloL));
 m.position.set(x,FY+1.3,z);escena.add(m);
 loot.push({x:x,z:z,tipo:tipo,p:p,nom:nom,m:m,t:0});
}
function equipar(it){
 var viejo=equipo[it.tipo];
 if(it.p<=viejo){aviso('Botín peor: '+it.nom+' +'+it.p,1400);return false}
 equipo[it.tipo]=it.p;equipoNom[it.tipo]=it.nom;
 aviso('¡Equipado! '+it.nom+' +'+it.p,1800);
 beep(880,.1,'triangle',.08);pintarEquipo();
 return true;
}
function pintarEquipo(){
 var e=document.getElementById('poeEquipo');if(!e)return;
 e.innerHTML='<span style="color:#d9d9e0">'+equipoNom.arma+' +'+equipo.arma+'</span><br>'+
  '<span style="color:#8fb8e0">'+equipoNom.armadura+' +'+equipo.armadura+'</span><br>'+
  '<span style="color:#ffc93c">'+equipoNom.anillo+' +'+equipo.anillo+'</span>';
}
/* --------------------------------- cofres --------------------------------- */
var cofres=[];
function crearCofre(x,z){
 var g=new THREE.Group();
 var c=new THREE.Mesh(GEO.caja,MAT.cofre);c.scale.set(1.1,.9,.9);c.position.y=.45;g.add(c);
 var t=new THREE.Mesh(GEO.caja,MAT.cofreT);t.scale.set(1.15,.18,.95);t.position.y=.95;g.add(t);
 g.position.set(x,FY+1,z);escena.add(g);
 cofres.push({x:x,z:z,abierto:false,g:g});
}
function abrirCofres(me){
 for(var i=0;i<cofres.length;i++){
  var c=cofres[i];if(c.abierto)continue;
  if(dist2(me.x,me.z,c.x,c.z)<2.6){
   c.abierto=true;c.g.rotation.z=.5;c.g.position.y-=0.1;
   soltarBotin(c.x,c.z,true);
   aviso('Cofre abierto',1200);beep(520,.12,'triangle',.07);
  }
 }
}

/* ================================ COMBATE ================================= */
function fwd(){
 var m=W.me;return {x:-Math.sin(m.yaw),z:-Math.cos(m.yaw)};
}
function golpeVisual(x,z,r){
 if(!escena)return;
 var m=new THREE.Mesh(GEO.anillo,new THREE.MeshBasicMaterial({color:0xfff2c0,transparent:true,opacity:.5,side:THREE.DoubleSide}));
 m.rotation.x=-Math.PI/2;m.scale.set(r,r,r);m.position.set(x,FY+1.1,z);
 escena.add(m);chispas.push({m:m,t:0,dur:.18});
}
function golpe(){
 if(fase==='victoria'||fase==='derrota'||!W||!W.me)return;
 if(golpeT>0)return;
 golpeT=.4;golpesDados++;
 var me=W.me,f=fwd(),dmg=12+equipo.arma+Math.round(equipo.anillo*.6);
 golpeVisual(me.x+f.x*1.6,me.z+f.z*1.6,2.2);
 beep(300,.07,'square',.06);
 var golpeados=0;
 for(var i=0;i<enemigos.length;i++){
  var e=enemigos[i];if(!e.vivo)continue;
  var dx=e.x-me.x,dz=e.z-me.z,d=Math.hypot(dx,dz);
  if(d>3.5)continue;
  var dot=(dx/d)*f.x+(dz/d)*f.z;
  if(dot<-0.35)continue;      /* arco ancho: pegado al jugador no se falla */
  danoEnemigo(e,dmg);golpeados++;
 }
 if(golpeados)beep(520,.06,'triangle',.05);
}
/* bicho mas cercano dentro del cono de la mirada: sirve para apuntar con el pulgar */
function blancoCerca(me,maxD,minDot){
 var f=fwd(),mejor=null,bd=1e9,i;
 for(i=0;i<enemigos.length;i++){
  var e=enemigos[i];if(!e.vivo)continue;
  var dx=e.x-me.x,dz=e.z-me.z,d=Math.hypot(dx,dz);
  if(d>maxD||d<0.01)continue;
  if((dx/d)*f.x+(dz/d)*f.z<minDot)continue;
  if(d<bd){bd=d;mejor=e}
 }
 if(!mejor)return null;
 var l=Math.hypot(mejor.x-me.x,mejor.z-me.z)||1;
 return {e:mejor,dir:{x:(mejor.x-me.x)/l,z:(mejor.z-me.z)/l}};
}
function habilidad(k){
 if(fase==='victoria'||fase==='derrota'||!W||!W.me)return;
 var h=HAB[k];if(h.t>0){aviso(h.n+': faltan '+Math.ceil(h.t)+'s',900);return}
 var me=W.me,f=fwd();
 if(k===0){
  h.t=h.cd;
  var obj=blancoCerca(me,16,0.9),dir=obj?obj.dir:f;
  lanzarProy(me.x+f.x*.8,FY+1.5,me.z+f.z*.8,dir.x*17,0,dir.z*17,26+Math.round(equipo.arma*.7),true);
  beep(680,.12,'sawtooth',.07);aviso('Bola de fuego',900);
 }else if(k===1){
  h.t=h.cd;
  golpeVisual(me.x,me.z,4.6);
  var dmg=20+Math.round(equipo.arma*.5);
  for(var i=0;i<enemigos.length;i++){
   var e=enemigos[i];if(!e.vivo)continue;
   if(dist2(me.x,me.z,e.x,e.z)<22)danoEnemigo(e,dmg);
  }
  beep(220,.2,'sawtooth',.09);aviso('Torbellino',900);
 }else{
  if(vida>=vidaMax){aviso('Vida al máximo',900);return}
  h.t=h.cd;vida=Math.min(vidaMax,vida+50);
  beep(880,.16,'sine',.09);aviso('+50 de vida',900);
 }
}
function danoEnemigo(e,n){
 if(!e.vivo)return;
 e.hp-=n;e.flash=.12;
 if(e.hp<=0){
  quitarEnemigo(e);matados++;
  beep(140,.12,'square',.06);
  if(e.tipo==='jefe'){jefeMuerto();return}
  soltarBotin(e.x,e.z,false);
 }
}
function dmgJugador(n){
 if(fase==='victoria'||fase==='derrota')return;
 var red=Math.min(.55,equipo.armadura/95);
 n=n*(1-red);
 vida-=n;
 var vf=document.getElementById('poeVidaF');
 if(vf)vf.style.width=Math.max(0,vida/vidaMax*100)+'%';
 beep(150,.1,'square',.05);
 if(vida<=0){vida=0;derrota()}
}
/* ------------------------------- oleadas ---------------------------------- */
function abrirPuerta(i){
 var zg=SALAS[i].z-SALAS[i].r-1;
 for(var x=CX-3;x<=CX+3;x++)for(var y=FY+1;y<=FY+3;y++){
  try{W.setBlock(x,y,zg,0)}catch(e){}
 }
}
function cerrarPuertas(){
 for(var i=1;i<SALAS.length;i++){
  var zg=SALAS[i].z-SALAS[i].r-1;
  for(var x=CX-3;x<=CX+3;x++)for(var y=FY+1;y<=FY+3;y++){
   try{W.setBlock(x,y,zg,B.CRISTAL)}catch(e){}
  }
 }
}
function tirarEnemigos(){
 for(var i=enemigos.length-1;i>=0;i--){quitarEnemigo(enemigos[i])}
 enemigos.length=0;jefe=null;
}
function limpiarSuelo(){
 var i;
 for(i=proys.length-1;i>=0;i--){if(proys[i].m.parent)proys[i].m.parent.remove(proys[i].m)}
 proys.length=0;
 for(i=telegrafos.length-1;i>=0;i--){if(telegrafos[i].m.parent)telegrafos[i].m.parent.remove(telegrafos[i].m)}
 telegrafos.length=0;
 for(i=chispas.length-1;i>=0;i--){if(chispas[i].m.parent)chispas[i].m.parent.remove(chispas[i].m)}
 chispas.length=0;
 for(i=loot.length-1;i>=0;i--){if(loot[i].m.parent)loot[i].m.parent.remove(loot[i].m)}
 loot.length=0;
}
function empezarOleada(){
 var s=SALAS[sala],i,n=s.n,lista=[];
 for(i=0;i<n;i++){
  var t='ahogado';
  if(sala>=1&&i%3===1)t='espectro';
  if(sala>=2&&i%4===2)t='bruto';
  lista.push(t);
 }
 if(s.tipo==='jefe'){
  var b=nuevoEnemigo('jefe',CX,s.z+6);
  b.t1=3;b.t2=5;b.fase='quieto';
  enemigos.push(b);jefe=b;fase='jefe';
  var jb=document.getElementById('poeJefe');if(jb)jb.style.display='block';
  aviso('¡El Verdugo!',2200);beep(90,.4,'sawtooth',.12);
 }else{
  for(i=0;i<lista.length;i++){
   var a=(i/lista.length)*6.28+Math.random();
   var rr=s.r-3;
   var ex=CX+Math.cos(a)*rr,ez=s.z+Math.sin(a)*rr;
   if(solido(ex,ez,FY+1)){ex=CX;ez=s.z+2}
   enemigos.push(nuevoEnemigo(lista[i],ex,ez));
  }
  fase='oleada';
  aviso('Sala '+(sala+1)+'/'+SALAS.length+' · oleada',1800);
 }
 pintarObjetivo();
}
function vivos(){var n=0;for(var i=0;i<enemigos.length;i++)if(enemigos[i].vivo)n++;return n}
function jefeMuerto(){
 jefe=null;
 fase='victoria';beep(1046,.3,'triangle',.1);
 pantallaFin(true);
}
function victoria(){if(fase==='victoria')return;fase='victoria';pantallaFin(true)}
function derrota(){
 if(fase==='derrota'||fase==='victoria')return;
 fase='derrota';beep(120,.5,'sawtooth',.12);
 pantallaFin(false);
}
function pantallaFin(gano){
 if(finEl&&finEl.parentNode)finEl.parentNode.removeChild(finEl);
 var d=document.createElement('div');d.id='poeFin';
 d.style.display='flex';
 d.style.background=gano?'radial-gradient(circle at 50% 40%,#1d3b63ee,#050a14f7)':'#2a0b12ee';
 d.innerHTML='<h1 style="color:'+(gano?'#ffd166':'#ff6b6b')+'">'+(gano?'VICTORIA':'HAS CAÍDO')+'</h1>'+
  '<p>'+(gano?'Mataste a El Verdugo':'La mazmorra te ha vencido')+'</p>'+
  '<p style="opacity:.8;font-size:13px">Bajas: '+matados+' · Sala '+Math.min(sala+1,SALAS.length)+'/'+SALAS.length+
  ' · Arma +'+equipo.arma+' · Armadura +'+equipo.armadura+'</p>';
 var b1=document.createElement('button');b1.id='poeOtra';b1.textContent='VOLVER A JUGAR';
 b1.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();reiniciar()});
 var b2=document.createElement('button');b2.className='salir';b2.textContent='Salir del mundo';
 b2.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();salir()});
 d.appendChild(b1);d.appendChild(b2);
 document.body.appendChild(d);finEl=d;
 mostrarBtns(false);
}

/* ================================ HUD VIVO ================================ */
function pintarObjetivo(){
 var o=document.getElementById('poeObj');if(!o)return;
 var t='';
 if(fase==='oleada')t='Sala '+(sala+1)+'/'+SALAS.length+' · quedan '+vivos();
 else if(fase==='paso')t='Sala '+(sala+1)+' limpia · sube a la sala '+(sala+2);
 else if(fase==='jefe')t='Jefe: El Verdugo';
 else if(fase==='victoria')t='Victoria';
 else if(fase==='derrota')t='Has caído';
 if(o.getAttribute('data-t')!==t){o.setAttribute('data-t',t);o.textContent=t}
 var vt=document.getElementById('poeVidaT');
 if(vt){var s='VIDA '+Math.max(0,Math.round(vida))+'/'+vidaMax;if(vt.textContent!==s)vt.textContent=s}
 var vf=document.getElementById('poeVidaF');
 if(vf)vf.style.width=Math.max(0,vida/vidaMax*100)+'%';
 for(var i=0;i<HAB.length;i++){
  var b=document.getElementById('poeH'+(i+1));if(!b)continue;
  var s2=b.querySelector('s');
  var txt=HAB[i].t>0?Math.ceil(HAB[i].t)+'s':(i===0?'4s':(i===1?'7s':'15s'));
  if(s2&&s2.textContent!==txt)s2.textContent=txt;
  b.style.opacity=HAB[i].t>0?'.45':'1';
 }
 var jb=document.getElementById('poeJefe'),jf=document.getElementById('poeJefeF');
 if(jb)jb.style.display=(fase==='jefe'&&jefe)?'block':'none';
 if(jf&&jefe)jf.style.width=Math.max(0,jefe.hp/jefe.hpMax*100)+'%';
}

/* ================================= BUCLE ================================== */
var ultimo=0,frames=0,fpsT=0,fps=0;
function paso(dt){
 var me=W.me,i,e;
 if(golpeT>0)golpeT-=dt;
 for(i=0;i<HAB.length;i++)if(HAB[i].t>0)HAB[i].t-=dt;
 /* jugador */
 if(!me)return;
 if(me.dead&&fase!=='derrota'){vida=0;derrota();return}
 /* si se sale de la plataforma (caida al vacio), vuelve a la sala */
 if(me.y<FY-1||me.y>FY+7||me.z<ZZ0-2||me.z>ZZ1+2||me.x<ZX0-2||me.x>ZX1+2){
  ponerJugador(CX+.5,SALAS[Math.min(sala,SALAS.length-1)].z-6.5,Math.PI);
  aviso('Vuelves a la sala',1000);
 }
 /* enemigos */
 for(i=0;i<enemigos.length;i++){
  e=enemigos[i];if(!e.vivo)continue;
  e.cd-=dt;
  var dx=me.x-e.x,dz=me.z-e.z,d=Math.hypot(dx,dz)||1;
  if(e.tipo==='jefe'){
   if(d>e.r*.8)moverA(e,me.x,me.z,dt);
   e.t1-=dt;e.t2-=dt;
   if(e.t1<=0){e.t1=4.6;telegrafo(me.x,me.z,4.6,1.1,16);beep(180,.25,'sawtooth',.08)}
   if(e.t2<=0){
    e.t2=6.2;
    var base=Math.atan2(dx,dz);
    for(var k=-2;k<=2;k++){
     var a=base+k*0.22;
     lanzarProy(e.x,FY+2.4,e.z,Math.sin(a)*9,0,Math.cos(a)*9,7,false);
    }
    beep(420,.16,'square',.06);
   }
   if(d<e.r&&e.cd<=0){e.cd=e.cdBase;dmgJugador(e.dmg);golpeVisual(me.x,me.z,1.4)}
  }else{
   if(d>e.r*.92)moverA(e,me.x,me.z,dt);
   else if(e.cd<=0){e.cd=e.cdBase+Math.random()*.5;dmgJugador(e.dmg);golpeVisual(me.x,me.z,1.2)}
  }
  e.g.position.set(e.x,FY+1+(e.tipo==='espectro'?Math.sin(e.bob+performance.now()*.003)*.15:0),e.z);
  e.g.rotation.y=e.yaw+Math.PI;
  e.bob+=dt;
 }
 /* separacion entre bichos */
 for(i=0;i<enemigos.length;i++){
  var a1=enemigos[i];if(!a1.vivo)continue;
  for(var j=i+1;j<enemigos.length;j++){
   var a2=enemigos[j];if(!a2.vivo)continue;
   var ddx=a2.x-a1.x,ddz=a2.z-a1.z,dd=Math.hypot(ddx,ddz);
   var min=(a1.tipo==='jefe'||a2.tipo==='jefe')?2.4:1.1;
   if(dd<min&&dd>0.001){
    var emp=(min-dd)/2,ux=ddx/dd,uz=ddz/dd;
    a1.x-=ux*emp;a1.z-=uz*emp;a2.x+=ux*emp;a2.z+=uz*emp;
   }
  }
 }
 /* proyectiles */
 for(i=proys.length-1;i>=0;i--){
  var p=proys[i];p.t+=dt;
  p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=p.vy*dt;
  p.m.position.set(p.x,p.y,p.z);
  var fuera=p.t>p.dur||solido(p.x,p.z,p.y);
  if(!fuera&&p.jug){
   for(var k2=0;k2<enemigos.length;k2++){
    var ee=enemigos[k2];
    if(ee.vivo&&dist2(p.x,p.z,ee.x,ee.z)<2.4){danoEnemigo(ee,p.dmg);fuera=true;break}
   }
  }else if(!fuera&&!p.jug){
   if(dist2(p.x,p.z,me.x,me.z)<1.6&&Math.abs(p.y-(me.y+1))<2){dmgJugador(p.dmg);fuera=true}
  }
  if(fuera){if(p.m.parent)p.m.parent.remove(p.m);proys.splice(i,1)}
 }
 /* telegrafos del jefe */
 for(i=telegrafos.length-1;i>=0;i--){
  var g=telegrafos[i];g.t+=dt;
  var f=Math.min(1,g.t/g.dur);
  g.m.material.opacity=.18+.34*f;
  if(g.t>=g.dur){
   if(dist2(me.x,me.z,g.x,g.z)<g.r*g.r)dmgJugador(g.dmg);
   golpeVisual(g.x,g.z,g.r);
   if(g.m.parent)g.m.parent.remove(g.m);telegrafos.splice(i,1);
  }
 }
 /* chispas de golpe */
 for(i=chispas.length-1;i>=0;i--){
  var c=chispas[i];c.t+=dt;
  if(c.t>=c.dur){if(c.m.parent)c.m.parent.remove(c.m);chispas.splice(i,1)}
  else c.m.scale.setScalar(c.m.scale.x*(1+dt*2));
 }
 /* botin en el suelo */
 for(i=loot.length-1;i>=0;i--){
  var it=loot[i];it.t+=dt;
  it.m.position.y=FY+1.25+Math.sin(it.t*3)*.12;
  it.m.rotation.y+=dt*1.6;
  if(dist2(me.x,me.z,it.x,it.z)<2.2){
   equipar(it);
   if(it.m.parent)it.m.parent.remove(it.m);loot.splice(i,1);
  }
 }
 abrirCofres(me);
 /* avance de sala */
 if(fase==='oleada'&&vivos()===0){
  if(sala<SALAS.length-1){
   abrirPuerta(sala+1);
   fase='paso';
   aviso('Sala '+(sala+1)+' limpia · sube al norte',2000);
   beep(760,.15,'triangle',.08);
  }
 }
 if(fase==='paso'){
  var sig=SALAS[sala+1];
  if(sig&&me.z>sig.z-sig.r+1){sala++;empezarOleada()}
 }
 if(hudT<=0){hudT=.12;pintarObjetivo();pintarEquipo()}
 else hudT-=dt;
}
/* ------------------------------ arranque ---------------------------------- */
function iniciar(){
 if(RT.listo)return false;
 if(!win.__w||!win.THREE)return false;
 W=win.__w;
 if(!W.camera||!W.camera.parent)return false;
 escena=W.camera.parent;
 quitarBotsMotor();
 crearGeo();crearHud();
 RT.listo=true;
 try{reiniciar()}catch(e){RT.roto=1;try{console.warn('[poe2] arranque',e)}catch(_){}}
 return true;
}
/* saca del mundo los bots y los drones del motor: esta mazmorra es del juego */
function quitarBotsMotor(){
 try{
  if(win.CUBOS_DRONES&&win.CUBOS_DRONES.parar){try{win.CUBOS_DRONES.parar()}catch(e){}}
 }catch(e){}
 try{
  var bs=W&&W.bots;
  if(bs){
   for(var i=0;i<bs.length;i++){
    var b=bs[i];
    if(b&&b.g&&b.g.parent)b.g.parent.remove(b.g);
    if(b)b.caido=true;
   }
   bs.length=0;
  }
 }catch(e){}
}
function ponerJugador(x,z,yaw){
 if(!W||!W.me)return false;
 var m=W.me;
 m.x=x;m.z=z;m.y=FY+1;m.vx=0;m.vz=0;m.vy=0;m.peak=FY+1;
 if(yaw!=null)m.yaw=yaw;
 return true;
}
function reiniciar(){
 if(!W||!escena)return false;
 tirarEnemigos();limpiarSuelo();
 for(var i=cofres.length-1;i>=0;i--){if(cofres[i].g&&cofres[i].g.parent)cofres[i].g.parent.remove(cofres[i].g)}
 cofres.length=[];
 vida=vidaMax;matados=0;sala=0;golpeT=0;
 equipo={arma:8,armadura:0,anillo:0};
 equipoNom={arma:'Filo oxidado',armadura:'Harapos',anillo:'Sin anillo'};
 for(i=0;i<HAB.length;i++)HAB[i].t=0;
 var jb=document.getElementById('poeJefe');if(jb)jb.style.display='none';
 if(finEl&&finEl.parentNode)finEl.parentNode.removeChild(finEl);
 finEl=null;
 cerrarPuertas();
 /* cofres: dos en la primera sala, uno por sala siguiente */
 crearCofre(CX-7,SALAS[0].z-7);crearCofre(CX+7,SALAS[0].z+7);
 crearCofre(CX-7,SALAS[1].z+7);crearCofre(CX+7,SALAS[2].z-7);
 crearCofre(CX-9,SALAS[3].z-9);crearCofre(CX+9,SALAS[3].z+9);
 /* jugador al fondo de la primera sala, mirando al norte */
 ponerJugador(CX+.5,SALAS[0].z-6.5,Math.PI);
 mostrarBtns(true);
 pintarEquipo();pintarObjetivo();
 empezarOleada();
 return true;
}
function salir(irAlMenu){
 fase='fuera';RT.listo=false;RT.bloq=true;
 tirarEnemigos();limpiarSuelo();
 for(var i=cofres.length-1;i>=0;i--){if(cofres[i].g&&cofres[i].g.parent)cofres[i].g.parent.remove(cofres[i].g)}
 cofres.length=0;
 limpiarHud();
 try{win.__w&&win.__w.setCamView&&win.__w.setCamView(0)}catch(e){}
 if(irAlMenu===false)return true;
 try{var r=(win.location&&win.location.pathname)||'';if(r)win.location.href=r}catch(e){}
 return true;
}
function tick(ts){
 var dt=ultimo?Math.min(.1,(ts-ultimo)/1000):.016;   /* 0.1: en un movil lento el juego no va a camara lenta */
 ultimo=ts;frames++;
 if(ts-fpsT>1000){fps=Math.round(frames*1000/(ts-fpsT));frames=0;fpsT=ts}
 try{
  if(win.__w&&win.__w.WORLD==='poe2'){
   W=win.__w;
   var nm=document.getElementById('nm');
   var jugando=nm&&getComputedStyle(nm).display==='none';
   if(jugando){
    if(!RT.listo&&!RT.bloq)iniciar();
    if(RT.listo)paso(dt);
   }else{
    RT.bloq=false;
    if(RT.listo)mostrarBtns(false);
   }
  }
 }catch(e){if(!RT.err){RT.err=1;try{console.warn('[poe2]',e)}catch(_){}}}
 win.requestAnimationFrame(tick);
}
if(document.readyState==='complete')setTimeout(function(){win.requestAnimationFrame(tick)},0);
else win.addEventListener('DOMContentLoaded',function(){win.requestAnimationFrame(tick)});
setTimeout(function(){win.requestAnimationFrame(tick)},1500);

/* ============================== API DE PRUEBAS ============================ */
win.POE2={
 version:'1.0',
 estado:function(){
  var m=W&&W.me;
  return {fase:fase,sala:sala+1,salas:SALAS.length,vida:+vida.toFixed(1),matados:matados,
   enemigos:vivos(),jefe:jefe?+jefe.hp.toFixed(0):null,jefeMax:jefe?jefe.hpMax:null,
   equipo:{arma:equipo.arma,armadura:equipo.armadura,anillo:equipo.anillo},
   hab:[+HAB[0].t.toFixed(1),+HAB[1].t.toFixed(1),+HAB[2].t.toFixed(1)],
   loot:loot.length,cofres:cofres.length,fps:fps,golpes:golpesDados,
   cerca:(function(){var m=W&&W.me,b=null,bd=1e9,i;
    for(i=0;i<enemigos.length;i++){var e=enemigos[i];if(!e.vivo)continue;
     var d=Math.hypot(e.x-m.x,e.z-m.z);if(d<bd){bd=d;b=e}}
    return b?{x:+b.x.toFixed(1),z:+b.z.toFixed(1),d:+bd.toFixed(1),hp:b.hp,tipo:b.tipo}:null})(),
   jugador:m?{x:+m.x.toFixed(1),y:+m.y.toFixed(1),z:+m.z.toFixed(1),yaw:+m.yaw.toFixed(2)}:null};
 },
 atacar:golpe,habilidad:habilidad,reiniciar:reiniciar,
 irA:function(x,z){try{W.teleportTo(x,FY+1,z)}catch(e){}var m=W.me;m.x=x;m.z=z;m.y=FY+1;return [x,z]},
 salir:function(ir){return salir(ir)},
 fpsReset:function(){frames=0;fpsT=performance.now();return 1},
 proyectiles:function(){return proys.length},
 bajarVida:function(n){dmgJugador(n);return vida}
};
})();
