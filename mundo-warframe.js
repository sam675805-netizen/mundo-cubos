/* ============================================================================
   mundo-warframe.js — Mundo "Warframe" para Mundo Cubos.
   Misión de hordas en una nave: aguantar 5 oleadas, melee y disparo, y
   extracción al llegar a la oleada 5. Se gana si llegas a la extracción vivo;
   se pierde si caes.

   Módulo aparte y autocontenido. Se registra solo (MUNDOS.gen.warframe) y se
   abre con ?w=warframe. Mismo contrato que mundo-fortnite.js:
     jugador en window.__w.me, escena en W.camera.parent, sólidos con W.get,
     bucle propio y HUD propio en DOM.
   ============================================================================ */
(function(){
'use strict';
var win=(typeof window!=='undefined')?window:{};
var M=win.MUNDOS=win.MUNDOS||{};
if(M.__warframeCargado)return;
M.__warframeCargado=1;

var B={AIRE:0,PASTO:1,TIERRA:2,PIEDRA:3,TRONCO:4,HOJAS:5,ARENA:6,LADRILLO:7,CRISTAL:8,
 LANA:9,AGUA:10,TABLON:11,ADOQUIN:12,LAMPARA:13,NIEVE:14,COFRE:15,SBRICK:19,MARMOL:20,
 HORMIGON:21,HIELO:22,TERRACOTA:23,ORO:24,MADERAOSC:25,NEON:26,ANTORCHA:27,LINTERNA:28,
 LUZ:29,PUERTA:30};

/* ------------------------------ registro ---------------------------------- */
M.nombres=M.nombres||{};M.cielo=M.cielo||{};M.noche=M.noche||{};M.clima=M.clima||{};
M.semillas=M.semillas||{};M.spawn=M.spawn||{};M.lugares=M.lugares||{};
M.gen=M.gen||{};M.yaGenerado=M.yaGenerado||{};M.mobs=M.mobs||{};
M.nombres.warframe='Warframe';
M.cielo.warframe=0x1b2233;
M.noche.warframe=0x0a0e18;
M.clima.warframe='clear';
M.semillas.warframe=1999;
M.spawn.warframe=[160,60];
M.lugares.warframe={entrada:[160,60],extraccion:[160,44]};
M.mobs.warframe={suelo:[],pasivos:[],hostiles:[],aldeano:{k:'villager',n:'Aldeano',t:0xffffff}};
M.bots=M.bots||{};M.bots.warframe={n:0,mina:0,construye:0};
try{win.CUBOS_DRONES_AUTO=false}catch(e){}
M.yaGenerado.warframe=true;

/* --------------------------------- la nave -------------------------------- */
var FY=22;                      /* suelo de la nave */
var X0=132,X1=188,Z0=34,Z1=150; /* zona jugable */
var CX=160;
var OLEADAS=[4,5,6,6,7];
var EXTRACCION=[160,44];

M.gen.warframe=function(ctx){
 var world=ctx.world,idx=ctx.idx,SX=ctx.SX,SY=ctx.SY,SZ=ctx.SZ,HM=ctx.heightMap;
 var x,y,z;
 function put(x,y,z,t){if(x<0||x>=SX||z<0||z>=SZ||y<0||y>=SY)return;world[idx(x,y,z)]=t}
 function box(x0,y0,z0,x1,y1,z1,t){
  for(var yy=y0;yy<=y1;yy++)for(var xx=x0;xx<=x1;xx++)for(var zz=z0;zz<=z1;zz++)put(xx,yy,zz,t);
 }
 /* suelo metálico de toda la nave */
 for(z=Z0-1;z<=Z1+1;z++)for(x=X0-1;x<=X1+1;x++){
  for(y=0;y<FY;y++)put(x,y,z,B.HORMIGON);
  put(x,FY,z,B.HORMIGON);
  HM[z*SX+x]=FY;
 }
 /* muros y techo de la nave (techo alto: se ve el casco y las vigas) */
 box(X0-1,FY+1,Z0-1,X1+1,FY+7,Z0-1,B.HORMIGON);
 box(X0-1,FY+1,Z1+1,X1+1,FY+7,Z1+1,B.HORMIGON);
 box(X0-1,FY+1,Z0-1,X0-1,FY+7,Z1+1,B.HORMIGON);
 box(X1+1,FY+1,Z0-1,X1+1,FY+7,Z1+1,B.HORMIGON);
 /* franjas de neón en los muros y vigas del techo */
 for(z=Z0+4;z<=Z1-4;z+=8){
  put(X0,FY+3,z,B.NEON);put(X1,FY+3,z,B.NEON);
  put(X0,FY+5,z,B.LAMPARA);put(X1,FY+5,z,B.LAMPARA);
 }
 for(z=Z0+6;z<=Z1-6;z+=12)box(X0+2,FY+7,z,X1-2,FY+7,z,B.MADERAOSC);
 /* cajas de carga como cobertura, repartidas */
 var CAJAS=[[142,70],[178,70],[142,92],[178,92],[136,112],[184,112],[144,128],[176,128],
  [150,80],[170,80],[160,110],[160,132]];
 for(var i=0;i<CAJAS.length;i++){
  var cx2=CAJAS[i][0],cz=CAJAS[i][1],alto=2+((i%3));
  box(cx2,FY+1,cz,cx2+2,FY+alto,cz+2,(i%2)?B.HORMIGON:B.MADERAOSC);
  put(cx2,FY+alto+1,cz,B.NEON);
 }
 /* plataforma de extracción al fondo, marcada con neón */
 box(EXTRACCION[0]-4,FY+1,EXTRACCION[1]-4,EXTRACCION[0]+4,FY+1,EXTRACCION[1]+4,B.MARMOL);
 for(x=EXTRACCION[0]-4;x<=EXTRACCION[0]+4;x++){put(x,FY+1,EXTRACCION[1]-4,B.NEON);put(x,FY+1,EXTRACCION[1]+4,B.NEON)}
 for(z=EXTRACCION[1]-4;z<=EXTRACCION[1]+4;z++){put(EXTRACCION[0]-4,FY+1,z,B.NEON);put(EXTRACCION[0]+4,FY+1,z,B.NEON)}
 return true;
};

/* ================================ ESTADO ================================== */
var W=null,escena=null,RT={listo:false,bloq:false,err:0};
var fase='fuera';                 /* fuera | oleada | extraccion | victoria | derrota */
var oleada=0,vida=120,vidaMax=120,escudo=150,escudoMax=150,tSinDano=0;
var matados=0,enemigos=[],proys=[],chispas=[],ultimoT=0,hudT=0,avisT=0;
var golpeT=0,disparoT=0,recarga=0,balas=30,BALAS_MAX=30,recargas=0;
var extraccionAbierta=false,enemigosOleada=0;

function clamp(v,a,b){return v<a?a:(v>b?b:v)}
function dist2(ax,az,bx,bz){var dx=ax-bx,dz=az-bz;return dx*dx+dz*dz}
function mmss(ms){var s=Math.max(0,Math.floor(ms/1000));return Math.floor(s/60)+':'+('0'+(s%60)).slice(-2)}

/* ================================= HUD ==================================== */
var hudEl=null,finEl=null;
function css(){
 if(document.getElementById('wfCss'))return;
 var st=document.createElement('style');st.id='wfCss';
 st.textContent=
  '#wfHud{position:fixed;inset:0;z-index:7;pointer-events:none;font-family:system-ui,sans-serif;display:none}'+
  '#wfVida{position:absolute;left:10px;top:calc(max(8px,env(safe-area-inset-top)) + 44px);width:150px}'+
  '#wfVidaT{position:absolute;left:10px;top:calc(max(8px,env(safe-area-inset-top)) + 26px);color:#fff;font:800 11px system-ui;'+
   'text-shadow:0 1px 3px #000;background:#000a;padding:2px 6px;border-radius:6px;z-index:9}'+
  '#wfObj{position:absolute;left:50%;transform:translateX(-50%);top:calc(max(6px,env(safe-area-inset-top)) + 4px);'+
   'color:#fff;font:800 12px system-ui;text-align:center;text-shadow:0 1px 3px #000;line-height:1.35;max-width:70vw}'+
  '#wfInfo{position:absolute;left:10px;top:calc(max(8px,env(safe-area-inset-top)) + 62px);color:#fff;'+
   'font:800 10px system-ui;line-height:1.4;text-shadow:0 1px 2px #000;width:150px}'+
  '#wfMsg{position:absolute;left:50%;transform:translateX(-50%);top:30%;max-width:80vw;text-align:center;'+
   'color:#fff;padding:6px 12px;border-radius:10px;background:#0009;font:800 13px system-ui;opacity:0;transition:opacity .25s}'+
  '.wfBtn{position:fixed;z-index:8;border-radius:50%;border:3px solid #ffffff99;background:#141b2acc;color:#fff;'+
   'display:none;flex-direction:column;align-items:center;justify-content:center;line-height:1;padding:0;'+
   'box-sizing:border-box;touch-action:manipulation;pointer-events:auto;box-shadow:0 3px 10px #0007;font-family:system-ui,sans-serif}'+
  '.wfBtn b{font-size:14px;font-weight:900;letter-spacing:.5px}'+
  '.wfBtn s{font-size:9px;font-weight:800;opacity:.9;margin-top:2px;text-decoration:none}'+
  '#wfDisp{width:92px;height:92px;right:6px;bottom:calc(max(6px,env(safe-area-inset-bottom)) + 6px);background:#12405fdd;border-color:#8fd8ff}'+
  '#wfGolpe{width:64px;height:64px;right:104px;bottom:calc(max(6px,env(safe-area-inset-bottom)) + 6px);background:#5f1f2add;border-color:#ffb4a2}'+
  '#wfRec{width:56px;height:56px;right:6px;bottom:calc(max(6px,env(safe-area-inset-bottom)) + 104px);background:#2a3a2add}'+
  '#wfFin{position:fixed;inset:0;z-index:12;display:none;flex-direction:column;align-items:center;justify-content:center;'+
   'gap:10px;font-family:system-ui,sans-serif;color:#fff;text-align:center;padding:18px;box-sizing:border-box}'+
  '#wfFin h1{margin:0;font:900 34px system-ui;letter-spacing:-1px}'+
  '#wfFin p{margin:0;font:800 14px system-ui;opacity:.92;line-height:1.4}'+
  '#wfFin button{padding:15px 24px;border-radius:14px;border:4px solid #fff;background:#2f8f4a;color:#fff;'+
   'font:900 17px system-ui;touch-action:manipulation}'+
  '#wfFin .salir{padding:11px 18px;border-radius:12px;border:3px solid #fff8;background:#0007;font:800 14px system-ui}'+
  '#padF .pf[data-k]:not([data-k="mover"]){display:none!important}'+
  '#bar,#hearts,#mm,#status,#stick,#padMira,#padPanel,#bChat,#bMenu,#bJump,#bDown,#bFly,#bInv,#bMic,#bBuild,#bMenuBib,#mcArmar,#bDron,#bAcc,#bVistaSam,#bPos,#bTex,#recBtn{display:none!important}';
 document.head.appendChild(st);
}
function crearHud(){
 css();
 if(document.getElementById('wfHud'))return;
 var d=document.createElement('div');d.id='wfHud';
 d.innerHTML='<div id="wfVidaT">VIDA 100 · ESCUDO 100</div>'+
  '<div id="wfVida" style="height:14px;background:#0008;border:2px solid #ffffff88;border-radius:7px;overflow:hidden">'+
   '<div id="wfVidaF" style="height:100%;width:100%;background:linear-gradient(90deg,#c0392b,#e74c3c)"></div></div>'+
  '<div id="wfObj">Oleada 1/5</div>'+
  '<div id="wfInfo"></div>'+
  '<div id="wfMsg"></div>';
 document.body.appendChild(d);hudEl=d;
 var mk=function(id,sup,sub){
  var b=document.createElement('button');b.id=id;b.className='wfBtn';
  b.innerHTML='<b>'+sup+'</b><s>'+sub+'</s>';
  document.body.appendChild(b);return b;
 };
 mk('wfDisp','DISPARO','30');
 mk('wfGolpe','MELEE','—');
 mk('wfRec','RECARGA','R');
 document.getElementById('wfDisp').addEventListener('click',function(e){e.preventDefault();e.stopPropagation();disparar()});
 document.getElementById('wfGolpe').addEventListener('click',function(e){e.preventDefault();e.stopPropagation();golpe()});
 document.getElementById('wfRec').addEventListener('click',function(e){e.preventDefault();e.stopPropagation();empezarRecarga()});
}
function mostrarBtns(on){
 var ids=['wfDisp','wfGolpe','wfRec'];
 for(var i=0;i<ids.length;i++){var e=document.getElementById(ids[i]);if(e)e.style.display=on?'flex':'none'}
 if(hudEl)hudEl.style.display=on?'block':'none';
}
function limpiarHud(){
 var ids=['wfHud','wfDisp','wfGolpe','wfRec','wfFin'];
 for(var i=0;i<ids.length;i++){var e=document.getElementById(ids[i]);if(e&&e.parentNode)e.parentNode.removeChild(e)}
 hudEl=null;
 var c=document.getElementById('wfCss');if(c&&c.parentNode)c.parentNode.removeChild(c);
}
function aviso(txt,ms){
 var el=document.getElementById('wfMsg');if(!el)return;
 el.textContent=txt;el.style.opacity='1';
 clearTimeout(avisT);avisT=setTimeout(function(){el.style.opacity='0'},ms||1800);
}
var AC=null;
function beep(f,d,tipo,vol){
 try{
  if(!AC)AC=new (win.AudioContext||win.webkitAudioContext)();
  var o=AC.createOscillator(),g=AC.createGain();
  o.type=tipo||'square';o.frequency.value=f;g.gain.value=vol||.06;
  o.connect(g);g.connect(AC.destination);o.start();
  g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+(d||.1));
  o.stop(AC.currentTime+(d||.1)+.02);
 }catch(e){}
}

/* ============================ ESCENA / ENEMIGOS =========================== */
var GEO=null,MAT=null;
function crearGeo(){
 if(GEO)return;
 GEO={
  cuerpo:new THREE.BoxGeometry(.9,1.1,.7),
  cabeza:new THREE.BoxGeometry(.62,.62,.62),
  brazo:new THREE.BoxGeometry(.24,.8,.24),
  pie:new THREE.BoxGeometry(.34,.55,.36),
  arma:new THREE.BoxGeometry(.16,.16,.9),
  anillo:new THREE.RingGeometry(.5,1,18),
  esfera:new THREE.SphereGeometry(.22,7,5),
  caja:new THREE.BoxGeometry(.7,.7,.7),
  pad:new THREE.BoxGeometry(9,.15,9)
 };
 MAT={
  grineer:new THREE.MeshLambertMaterial({color:0x7a6a4a}),
  grineerO:new THREE.MeshLambertMaterial({color:0x3a3222}),
  grineerE:new THREE.MeshLambertMaterial({color:0xff5a3c,emissive:0x551505}),
  elite:new THREE.MeshLambertMaterial({color:0x8a3a3a,emissive:0x2a0808}),
  bala:new THREE.MeshBasicMaterial({color:0x7fd8ff}),
  balaEnem:new THREE.MeshBasicMaterial({color:0xff8a3d}),
  chispa:new THREE.MeshBasicMaterial({color:0xfff2c0,transparent:true,opacity:.55,side:THREE.DoubleSide}),
  extra:new THREE.MeshBasicMaterial({color:0x4de1ff,transparent:true,opacity:.35,side:THREE.DoubleSide})
 };
}
function solido(x,z,y){
 try{return W.get(Math.floor(x),Math.floor(y),Math.floor(z))!==0}catch(e){return false}
}
function nuevoEnemigo(tipo,x,z){
 var g=new THREE.Group();
 var esc=(tipo==='elite')?1.3:1;
 var mat=(tipo==='elite')?MAT.elite:MAT.grineer;
 var cuerpo=new THREE.Mesh(GEO.cuerpo,mat);cuerpo.position.y=.95;g.add(cuerpo);
 var cabeza=new THREE.Mesh(GEO.cabeza,MAT.grineerO);cabeza.position.y=1.78;g.add(cabeza);
 var ojo=new THREE.Mesh(GEO.caja,MAT.grineerE);ojo.scale.set(.16,.1,.1);ojo.position.set(0,1.8,.32);g.add(ojo);
 var b1=new THREE.Mesh(GEO.brazo,mat);b1.position.set(-.58,1.05,0);g.add(b1);
 var b2=new THREE.Mesh(GEO.brazo,mat);b2.position.set(.58,1.05,0);g.add(b2);
 var arma=new THREE.Mesh(GEO.arma,MAT.grineerO);arma.position.set(.55,1.05,.35);g.add(arma);
 var p1=new THREE.Mesh(GEO.pie,MAT.grineerO);p1.position.set(-.24,.26,0);g.add(p1);
 var p2=new THREE.Mesh(GEO.pie,MAT.grineerO);p2.position.set(.24,.26,0);g.add(p2);
 g.scale.set(esc,esc,esc);
 g.position.set(x,FY+1,z);
 escena.add(g);
 var cfg=(tipo==='elite')?{hp:66,vel:1.7,dmg:7,cdDis:2.6,cdMel:2.6,r:2.3}
  :{hp:34,vel:2.0,dmg:4,cdDis:3.0,cdMel:2.8,r:2.2};
 return {tipo:tipo,x:x,z:z,g:g,hp:cfg.hp,hpMax:cfg.hp,vel:cfg.vel,dmg:cfg.dmg,r:cfg.r,
  cdDis:cfg.cdDis,cdMel:cfg.cdMel,tDis:1.2+Math.random()*1.4,tMel:1.4+Math.random(),
  vivo:true,yaw:0,bob:Math.random()*6.28};
}
function quitarEnemigo(e){
 if(e.g&&e.g.parent)e.g.parent.remove(e.g);
 e.vivo=false;
}
function moverA(e,tx,tz,dt){
 var dx=tx-e.x,dz=tz-e.z,d=Math.hypot(dx,dz)||1;
 var ang=Math.atan2(dx,dz),cand=[0,.6,-.6,1.2,-1.2,2.0,-2.0,2.8],i;
 for(i=0;i<cand.length;i++){
  var a=ang+cand[i];
  var nx=e.x+Math.sin(a)*e.vel*dt,nz=e.z+Math.cos(a)*e.vel*dt;
  if(!solido(nx,nz,FY+1)&&!solido(nx,nz,FY+2)){
   e.x=nx;e.z=nz;e.yaw=a;e.sinAvance=0;
   if(d<e.dPrev-0.02)e.atasco=0;
   e.dPrev=d;
   return true
  }
 }
 /* atascado: se desliza hacia el jugador aunque roce una caja, y si sigue
    atascado se aparta de lado. Nunca se queda clavado en una esquina. */
 e.atasco=(e.atasco||0)+dt;
 var ux=dx/d,uz=dz/d;
 if(e.atasco>1.2){
  var sx=e.x+(-uz)*e.vel*dt*1.4,sz=e.z+ux*e.vel*dt*1.4;
  if(!solido(sx,sz,FY+1)&&!solido(sx,sz,FY+2)){e.x=sx;e.z=sz}
  else{e.x=clamp(e.x+ux*e.vel*dt*.6,X0+2,X1-2);e.z=clamp(e.z+uz*e.vel*dt*.6,Z0+2,Z1-2)}
  if(e.atasco>3){e.atasco=0}
 }else{
  var mx=e.x+ux*e.vel*dt*.5,mz=e.z+uz*e.vel*dt*.5;
  e.x=clamp(mx,X0+2,X1-2);e.z=clamp(mz,Z0+2,Z1-2);e.yaw=ang;
 }
 e.dPrev=d;
 return true;
}
function lanzarProy(x,y,z,vx,vy,vz,dmg,deJugador){
 if(!escena)return;
 var m=new THREE.Mesh(GEO.esfera,deJugador?MAT.bala:MAT.balaEnem);
 m.position.set(x,y,z);escena.add(m);
 proys.push({m:m,x:x,y:y,z:z,vx:vx,vy:vy,vz:vz,dmg:dmg,jug:deJugador,t:0,dur:1.4});
}
function golpeVisual(x,z,r,mat){
 if(!escena)return;
 var m=new THREE.Mesh(GEO.anillo,mat||MAT.chispa);
 m.rotation.x=-Math.PI/2;m.scale.set(r,r,r);m.position.set(x,FY+1.1,z);
 escena.add(m);chispas.push({m:m,t:0,dur:.18});
}
function fwd(){var m=W.me;return {x:-Math.sin(m.yaw),z:-Math.cos(m.yaw)}}
function vivos(){var n=0;for(var i=0;i<enemigos.length;i++)if(enemigos[i].vivo)n++;return n}

/* ================================ COMBATE ================================= */
function golpe(){
 if(fase==='victoria'||fase==='derrota'||!W||!W.me)return;
 if(golpeT>0)return;
 golpeT=.45;
 var me=W.me,f=fwd(),dmg=26;
 golpeVisual(me.x+f.x*1.6,me.z+f.z*1.6,2.2);
 beep(240,.07,'square',.05);
 for(var i=0;i<enemigos.length;i++){
  var e=enemigos[i];if(!e.vivo)continue;
  var dx=e.x-me.x,dz=e.z-me.z,d=Math.hypot(dx,dz);
  if(d>3.4)continue;
  if((dx/d)*f.x+(dz/d)*f.z<-0.35)continue;
  danoEnemigo(e,dmg);
 }
}
function disparar(){
 if(fase==='victoria'||fase==='derrota'||!W||!W.me)return;
 if(recarga>0){aviso('Recargando…',700);return}
 if(disparoT>0)return;
 if(balas<=0){empezarRecarga();return}
 disparoT=.14;balas--;
 var me=W.me,f=fwd();
 lanzarProy(me.x+f.x*.9,FY+1.5,me.z+f.z*.9,f.x*26,0,f.z*26,20,true);
 beep(720,.05,'square',.04);
 if(balas<=0)empezarRecarga();
}
function empezarRecarga(){
 if(recarga>0||balas>=BALAS_MAX)return;
 recarga=1.3;recargas++;
 beep(300,.1,'triangle',.05);
}
function danoEnemigo(e,n){
 if(!e.vivo)return;
 e.hp-=n;
 if(e.hp<=0){
  quitarEnemigo(e);matados++;
  beep(120,.1,'square',.05);
  if(enemigosOleada>0)enemigosOleada--;
 }
}
function dmgJugador(n){
 if(fase==='victoria'||fase==='derrota')return;
 tSinDano=0;
 if(escudo>0){
  escudo-=n;
  if(escudo<0){vida+=escudo;escudo=0}
 }else vida-=n;
 beep(150,.09,'square',.05);
 if(vida<=0){vida=0;derrota()}
}
/* ------------------------------- oleadas ---------------------------------- */
function tirarEnemigos(){
 for(var i=enemigos.length-1;i>=0;i--)quitarEnemigo(enemigos[i]);
 enemigos.length=0;
}
function limpiarSuelo(){
 var i;
 for(i=proys.length-1;i>=0;i--){if(proys[i].m.parent)proys[i].m.parent.remove(proys[i].m)}
 proys.length=0;
 for(i=chispas.length-1;i>=0;i--){if(chispas[i].m.parent)chispas[i].m.parent.remove(chispas[i].m)}
 chispas.length=0;
}
function empezarOleada(){
 var n=OLEADAS[Math.min(oleada,OLEADAS.length-1)],i;
 enemigosOleada=n;
 for(i=0;i<n;i++){
  var tipo=(oleada>=2&&i%4===3)?'elite':'grineer';
  var lado=(i%2)?1:-1;
  /* aparecen delante del jugador, a 12-30 bloques, para que la accion empiece ya */
  var m0=W&&W.me?W.me:{x:CX,z:60};
  var ex=clamp(m0.x+lado*(5+(i%4)*4),X0+3,X1-3);
  var ez=clamp(m0.z+12+((i%5)*4),Z0+3,Z1-3);
  if(solido(ex,ez,FY+1)||solido(ex,ez,FY+2)){ex=clamp(m0.x+lado*6,X0+3,X1-3);ez=clamp(m0.z+10,Z0+3,Z1-3)}
  enemigos.push(nuevoEnemigo(tipo,ex,ez));
 }
 fase='oleada';
 aviso('Oleada '+(oleada+1)+'/'+OLEADAS.length+' · '+n+' enemigos',2000);
 beep(520,.14,'triangle',.07);
 pintarObjetivo();
}
function abrirExtraccion(){
 extraccionAbierta=true;fase='extraccion';
 if(escena){
  var m=new THREE.Mesh(GEO.pad,MAT.extra);
  m.position.set(EXTRACCION[0],FY+1.1,EXTRACCION[1]);
  escena.add(m);chispas.push({m:m,t:0,dur:99999,fijo:1});
 }
 aviso('¡Oleadas limpias! Corre a la extracción (norte)',3200);
 beep(880,.2,'triangle',.08);
 pintarObjetivo();
}
function victoria(){if(fase==='victoria')return;fase='victoria';beep(1046,.3,'triangle',.09);pantallaFin(true)}
function derrota(){
 if(fase==='derrota'||fase==='victoria')return;
 fase='derrota';beep(120,.5,'sawtooth',.1);pantallaFin(false);
}
function pantallaFin(gano){
 if(finEl&&finEl.parentNode)finEl.parentNode.removeChild(finEl);
 var d=document.createElement('div');d.id='wfFin';d.style.display='flex';
 d.style.background=gano?'radial-gradient(circle at 50% 40%,#123c55ee,#05080ff7)':'#2a0b12ee';
 d.innerHTML='<h1 style="color:'+(gano?'#7fd8ff':'#ff6b6b')+'">'+(gano?'EXTRAÍDO':'HAS CAÍDO')+'</h1>'+
  '<p>'+(gano?'Saliste de la nave con vida':'Los Grineer te tumbaron')+'</p>'+
  '<p style="opacity:.8;font-size:13px">Oleadas: '+Math.min(oleada+1,OLEADAS.length)+'/'+OLEADAS.length+
  ' · Bajas: '+matados+'</p>';
 var b1=document.createElement('button');b1.id='wfOtra';b1.textContent='VOLVER A JUGAR';
 b1.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();reiniciar()});
 var b2=document.createElement('button');b2.className='salir';b2.textContent='Salir del mundo';
 b2.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();salir()});
 d.appendChild(b1);d.appendChild(b2);
 document.body.appendChild(d);finEl=d;
 mostrarBtns(false);
}

/* ================================ HUD VIVO ================================ */
function pintarObjetivo(){
 var o=document.getElementById('wfObj');if(!o)return;
 var t='';
 if(fase==='oleada')t='Oleada '+(oleada+1)+'/'+OLEADAS.length+' · quedan '+vivos();
 else if(fase==='extraccion')t='¡Corre a la extracción! '+Math.round(Math.hypot(W.me.x-EXTRACCION[0],W.me.z-EXTRACCION[1]))+' m';
 else if(fase==='victoria')t='Extraído';
 else if(fase==='derrota')t='Has caído';
 if(o.getAttribute('data-t')!==t){o.setAttribute('data-t',t);o.textContent=t}
 var vt=document.getElementById('wfVidaT');
 if(vt){var s='VIDA '+Math.max(0,Math.round(vida))+' · ESCUDO '+Math.max(0,Math.round(escudo));
  if(vt.textContent!==s)vt.textContent=s}
 var vf=document.getElementById('wfVidaF');
 if(vf)vf.style.width=Math.max(0,vida/vidaMax*100)+'%';
 var inf=document.getElementById('wfInfo');
 if(inf){
  var txt='Balas '+balas+'/'+BALAS_MAX+(recarga>0?' · recargando':'')+'<br>Bajas '+matados;
  if(inf.getAttribute('data-t')!==txt){inf.setAttribute('data-t',txt);inf.innerHTML=txt}
 }
 var bd=document.getElementById('wfDisp');
 if(bd){var sb=bd.querySelector('s');var st2=recarga>0?'…':(''+balas);
  if(sb&&sb.textContent!==st2)sb.textContent=st2;bd.style.opacity=recarga>0?'.5':'1'}
}

/* ================================= BUCLE ================================== */
var frames=0,fpsT=0,fps=0;
function paso(dt){
 var me=W.me,i,e;
 if(!me)return;
 if(me.dead&&fase!=='derrota'){vida=0;derrota();return}
 if(golpeT>0)golpeT-=dt;
 if(disparoT>0)disparoT-=dt;
 if(recarga>0){recarga-=dt;if(recarga<=0){recarga=0;balas=BALAS_MAX;aviso('Cargador lleno',800)}}
 /* escudo: se regenera si no te dan en 4 s */
 tSinDano+=dt;
 if(tSinDano>3.5&&escudo<escudoMax&&fase!=='derrota')escudo=Math.min(escudoMax,escudo+28*dt);
 /* si se sale de la nave, vuelve al pasillo */
 if(me.y<FY-1||me.y>FY+7||me.x<X0-1||me.x>X1+1||me.z<Z0-1||me.z>Z1+1){
  ponerJugador(CX+.5,60,Math.PI);aviso('Vuelves a la nave',900);
 }
 /* enemigos */
 for(i=0;i<enemigos.length;i++){
  e=enemigos[i];if(!e.vivo)continue;
  var dx=me.x-e.x,dz=me.z-e.z,d=Math.hypot(dx,dz)||1;
  e.tDis-=dt;e.tMel-=dt;
  if(d>2.0)moverA(e,me.x,me.z,dt);
  if(d<e.r&&e.tMel<=0){
   e.tMel=e.cdMel;dmgJugador(e.dmg);golpeVisual(me.x,me.z,1.1);
  }else if(d>2.6&&d<16&&e.tDis<=0){
   e.tDis=e.cdDis;
   var l=d||1;
   lanzarProy(e.x,FY+1.5,e.z,(me.x-e.x)/l*13,0,(me.z-e.z)/l*13,e.dmg,false);
   beep(420,.06,'square',.04);
  }
  e.g.position.set(e.x,FY+1,e.z);
  e.g.rotation.y=e.yaw+Math.PI;
 }
 /* separacion */
 for(i=0;i<enemigos.length;i++){
  var a1=enemigos[i];if(!a1.vivo)continue;
  for(var j=i+1;j<enemigos.length;j++){
   var a2=enemigos[j];if(!a2.vivo)continue;
   var ddx=a2.x-a1.x,ddz=a2.z-a1.z,dd=Math.hypot(ddx,ddz);
   if(dd<1.15&&dd>0.001){
    var emp=(1.15-dd)/2,ux=ddx/dd,uz=ddz/dd;
    a1.x-=ux*emp;a1.z-=uz*emp;a2.x+=ux*emp;a2.z+=uz*emp;
   }
  }
 }
 /* proyectiles */
 for(i=proys.length-1;i>=0;i--){
  var p=proys[i];p.t+=dt;
  p.x+=p.vx*dt;p.z+=p.vz*dt;
  p.m.position.set(p.x,p.y,p.z);
  var fuera=p.t>p.dur||solido(p.x,p.z,p.y);
  if(!fuera&&p.jug){
   for(var k=0;k<enemigos.length;k++){
    var ee=enemigos[k];
    if(ee.vivo&&dist2(p.x,p.z,ee.x,ee.z)<2.2){danoEnemigo(ee,p.dmg);fuera=true;break}
   }
  }else if(!fuera&&!p.jug){
   if(dist2(p.x,p.z,me.x,me.z)<1.5){dmgJugador(p.dmg);fuera=true}
  }
  if(fuera){if(p.m.parent)p.m.parent.remove(p.m);proys.splice(i,1)}
 }
 /* chispas */
 for(i=chispas.length-1;i>=0;i--){
  var c=chispas[i];c.t+=dt;
  if(c.fijo)continue;
  if(c.t>=c.dur){if(c.m.parent)c.m.parent.remove(c.m);chispas.splice(i,1)}
  else c.m.scale.setScalar(c.m.scale.x*(1+dt*2));
 }
 /* fin de oleada */
 if(fase==='oleada'&&vivos()===0){
  if(oleada<OLEADAS.length-1){
   oleada++;
   setTimeout(function(){if(fase!=='fuera'&&fase!=='victoria'&&fase!=='derrota')empezarOleada()},1400);
   fase='pausa';
   aviso('Oleada '+(oleada)+' limpia',1200);
   beep(760,.15,'triangle',.07);
  }else{
   abrirExtraccion();
  }
 }
 /* extraccion: llegar a la plataforma */
 if(fase==='extraccion'){
  if(dist2(me.x,me.z,EXTRACCION[0],EXTRACCION[1])<20)victoria();
 }
 if(hudT<=0){hudT=.12;pintarObjetivo()}
 else hudT-=dt;
}
/* ------------------------------ arranque ---------------------------------- */
function ponerJugador(x,z,yaw){
 if(!W||!W.me)return false;
 var m=W.me;
 m.x=x;m.z=z;m.y=FY+1;m.vx=0;m.vz=0;m.vy=0;m.peak=FY+1;
 if(yaw!=null)m.yaw=yaw;
 return true;
}
function quitarBotsMotor(){
 try{if(win.CUBOS_DRONES&&win.CUBOS_DRONES.parar)win.CUBOS_DRONES.parar()}catch(e){}
 try{
  var bs=W&&W.bots;
  if(bs){
   for(var i=0;i<bs.length;i++){var b=bs[i];if(b&&b.g&&b.g.parent)b.g.parent.remove(b.g);if(b)b.caido=true}
   bs.length=0;
  }
 }catch(e){}
}
function iniciar(){
 if(RT.listo)return false;
 if(!win.__w||!win.THREE)return false;
 W=win.__w;
 if(!W.camera||!W.camera.parent)return false;
 escena=W.camera.parent;
 quitarBotsMotor();
 crearGeo();crearHud();
 RT.listo=true;
 try{reiniciar()}catch(e){RT.err=1;try{console.warn('[warframe] arranque',e)}catch(_){}}
 return true;
}
function reiniciar(){
 if(!W||!escena)return false;
 tirarEnemigos();limpiarSuelo();
 fase='fuera';oleada=0;vida=vidaMax;escudo=escudoMax;tSinDano=0;matados=0;
 golpeT=0;disparoT=0;recarga=0;balas=BALAS_MAX;extraccionAbierta=false;enemigosOleada=0;
 if(finEl&&finEl.parentNode)finEl.parentNode.removeChild(finEl);
 finEl=null;
 ponerJugador(CX+.5,60,Math.PI);
 mostrarBtns(true);pintarObjetivo();
 empezarOleada();
 return true;
}
function salir(irAlMenu){
 fase='fuera';RT.listo=false;RT.bloq=true;
 tirarEnemigos();limpiarSuelo();limpiarHud();
 try{win.__w&&win.__w.setCamView&&win.__w.setCamView(0)}catch(e){}
 if(irAlMenu===false)return true;
 try{var r=(win.location&&win.location.pathname)||'';if(r)win.location.href=r}catch(e){}
 return true;
}
function tick(ts){
 var dt=ultimoT?Math.min(.1,(ts-ultimoT)/1000):.016;
 ultimoT=ts;frames++;
 if(ts-fpsT>1000){fps=Math.round(frames*1000/(ts-fpsT));frames=0;fpsT=ts}
 try{
  if(win.__w&&win.__w.WORLD==='warframe'){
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
 }catch(e){if(!RT.err){RT.err=1;try{console.warn('[warframe]',e)}catch(_){}}}
 win.requestAnimationFrame(tick);
}
if(document.readyState==='complete')setTimeout(function(){win.requestAnimationFrame(tick)},0);
else win.addEventListener('DOMContentLoaded',function(){win.requestAnimationFrame(tick)});
setTimeout(function(){win.requestAnimationFrame(tick)},1500);

/* ============================== API DE PRUEBAS ============================ */
win.WARFRAME={
 version:'1.0',
 estado:function(){
  var m=W&&W.me;
  return {fase:fase,oleada:oleada+1,oleadas:OLEADAS.length,vida:+vida.toFixed(1),escudo:+escudo.toFixed(1),
   matados:matados,enemigos:vivos(),balas:balas,recarga:+recarga.toFixed(1),fps:fps,
   extraccion:extraccionAbierta?{x:EXTRACCION[0],z:EXTRACCION[1]}:null,
   cerca:(function(){var b=null,bd=1e9,i;
    for(i=0;i<enemigos.length;i++){var e=enemigos[i];if(!e.vivo)continue;
     var d=Math.hypot(e.x-m.x,e.z-m.z);if(d<bd){bd=d;b=e}}
    return b?{x:+b.x.toFixed(1),z:+b.z.toFixed(1),d:+bd.toFixed(1),hp:b.hp,tipo:b.tipo}:null})(),
   jugador:m?{x:+m.x.toFixed(1),y:+m.y.toFixed(1),z:+m.z.toFixed(1),yaw:+m.yaw.toFixed(2)}:null};
 },
 disparar:disparar,golpe:golpe,recargar:empezarRecarga,reiniciar:reiniciar,
 salir:function(ir){return salir(ir)},
 fpsReset:function(){frames=0;fpsT=performance.now();return 1},
 bajarVida:function(n){dmgJugador(n);return vida},
 irA:function(x,z){ponerJugador(x,z,null);return [x,z]}
};
})();
