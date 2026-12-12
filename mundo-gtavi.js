/* ============================================================================
   mundo-gtavi.js — Mundo "GTA VI" para Mundo Cubos.
   Ciudad de cubos con calles, un coche que se conduce con el pad, tres
   misiones cortas de llevar un paquete de un punto a otro con tiempo límite y
   policía que te persigue si chocas o atropellas.
   Se gana completando las tres misiones; se pierde si te atrapan o se acaba
   el tiempo.

   Módulo aparte y autocontenido. Se registra solo (MUNDOS.gen.gtavi) y se abre
   con ?w=gtavi. Mismo contrato que mundo-fortnite.js: jugador en window.__w.me,
   escena en W.camera.parent, sólidos con W.get, bucle propio y HUD en DOM.
   ============================================================================ */
(function(){
'use strict';
var win=(typeof window!=='undefined')?window:{};
var M=win.MUNDOS=win.MUNDOS||{};
if(M.__gtaviCargado)return;
M.__gtaviCargado=1;

var B={AIRE:0,PASTO:1,TIERRA:2,PIEDRA:3,TRONCO:4,HOJAS:5,ARENA:6,LADRILLO:7,CRISTAL:8,
 LANA:9,AGUA:10,TABLON:11,ADOQUIN:12,LAMPARA:13,NIEVE:14,COFRE:15,SBRICK:19,MARMOL:20,
 HORMIGON:21,HIELO:22,TERRACOTA:23,ORO:24,MADERAOSC:25,NEON:26,ANTORCHA:27,LINTERNA:28,
 LUZ:29,PUERTA:30};

/* ------------------------------ registro ---------------------------------- */
M.nombres=M.nombres||{};M.cielo=M.cielo||{};M.noche=M.noche||{};M.clima=M.clima||{};
M.semillas=M.semillas||{};M.spawn=M.spawn||{};M.lugares=M.lugares||{};
M.gen=M.gen||{};M.yaGenerado=M.yaGenerado||{};M.mobs=M.mobs||{};
M.nombres.gtavi='GTA VI';
M.cielo.gtavi=0x9ec9ea;
M.noche.gtavi=0x101828;
M.clima.gtavi='clear';
M.semillas.gtavi=2025;
M.spawn.gtavi=[160,150];
M.lugares.gtavi={centro:[160,140]};
M.mobs.gtavi={suelo:[],pasivos:[],hostiles:[],aldeano:{k:'villager',n:'Aldeano',t:0xffffff}};
M.bots=M.bots||{};M.bots.gtavi={n:0,mina:0,construye:0};
try{win.CUBOS_DRONES_AUTO=false}catch(e){}
/* la bandera MUNDOS.yaGenerado.gtavi es la que usa el motor
   (MUNDOS.yaGeneradoEn) para saber si este mundo ya levanto lo suyo: se pone
   SOLO cuando la ciudad esta construida de verdad, aqui o al arrancar. */

/* --------------------------------- la ciudad ------------------------------ */
var FY=20;                       /* altura de la calle */
var X0=88,X1=232,Z0=56,Z1=232;   /* zona jugable */
var PASO=24;                     /* cada cuantas casillas va una calle */
var CX=160;

M.gen.gtavi=function(ctx){
 var world=ctx.world,idx=ctx.idx,SX=ctx.SX,SY=ctx.SY,SZ=ctx.SZ,HM=ctx.heightMap;
 ciudad(function(x,y,z,t){if(x<0||x>=SX||z<0||z>=SZ||y<0||y>=SY)return;world[idx(x,y,z)]=t},HM,SX);
 M.yaGenerado.gtavi=true;
 return true;
};
/* la ciudad, con un "poner bloque" cualquiera: sirve igual para generar el
   mundo (ctx.world) que para construirla despues sobre un mundo ya hecho */
function ciudad(put,HM,SXv0){
 var x,y,z,i;
 function box(x0,y0,z0,x1,y1,z1,t){
  for(var yy=y0;yy<=y1;yy++)for(var xx=x0;xx<=x1;xx++)for(var zz=z0;zz<=z1;zz++)put(xx,yy,zz,t);
 }
 /* aire limpio por encima de la calle: si el mundo ya venia hecho con arboles
    o colinas dentro de la ciudad, no se quedan dentro */
 box(X0-1,FY+1,Z0-1,X1+1,FY+34,Z1+1,B.AIRE);
 /* suelo de la ciudad */
 for(z=Z0-1;z<=Z1+1;z++)for(x=X0-1;x<=X1+1;x++){
  for(y=0;y<FY;y++)put(x,y,z,B.PIEDRA);
  put(x,FY,z,B.ADOQUIN);
  if(HM)HM[z*(SXv0||320)+x]=FY;
 }
 /* calles: asfalto cada PASO casillas, en las dos direcciones */
 var esCalleX=function(x){var r=(x-X0)%PASO;return r>=0&&r<7};
 var esCalleZ=function(z){var r=(z-Z0)%PASO;return r>=0&&r<7};
 for(z=Z0;z<=Z1;z++)for(x=X0;x<=X1;x++){
  if(esCalleX(x)||esCalleZ(z))put(x,FY,z,B.HORMIGON);
 }
 /* aceras: una franja clara junto a cada calle */
 for(z=Z0;z<=Z1;z++)for(x=X0;x<=X1;x++){
  if(esCalleX(x)||esCalleZ(z))continue;
  var cx3=(x-X0)%PASO,cz3=(z-Z0)%PASO;
  if(cx3===7||cz3===7)put(x,FY,z,B.MARMOL);
 }
 /* manzanas: edificios de cubos, con ventanas de cristal y neon arriba */
 var colores=[B.LADRILLO,B.HORMIGON,B.MARMOL,B.SBRICK,B.TERRACOTA];
 for(var bz=Z0;bz<=Z1-PASO;bz+=PASO){
  for(var bx=X0;bx<=X1-PASO;bx+=PASO){
   var ix0=bx+8,iz0=bz+8,ix1=bx+PASO-1,iz1=bz+PASO-1;
   if(ix1-ix0<5||iz1-iz0<5)continue;
   var nEd=2+(Math.abs(bx*bz)%2);
   for(i=0;i<nEd;i++){
    var w=6+((Math.abs(bx+bz+i*7))%6),d=6+((Math.abs(bx*3+bz+i*5))%6);
    var ex=ix0+((i*(ix1-ix0-w))/Math.max(1,nEd-1));
    var ez=iz0+((i%2)?(iz1-iz0-d):0);
    ex=Math.round(ex);ez=Math.round(ez);
    if(ex+w>ix1||ez+d>iz1)continue;
    var alto=8+((Math.abs(bx*7+bz*3+i*11))%22);
    var col=colores[(Math.abs(bx+bz)+i)%colores.length];
    box(ex,FY+1,ez,ex+w-1,FY+alto,ez+d-1,col);
    for(y=FY+4;y<FY+alto;y+=4)for(x=ex+1;x<ex+w-1;x+=2){
     put(x,y,ez,B.CRISTAL);put(x,y,ez+d-1,B.CRISTAL);
    }
    for(y=FY+4;y<FY+alto;y+=4)for(z=ez+1;z<ez+d-1;z+=2){
     put(ex,y,z,B.CRISTAL);put(ex+w-1,y,z,B.CRISTAL);
    }
    box(ex,FY+alto+1,ez,ex+w-1,FY+alto+1,ez+d-1,B.MADERAOSC);
    put(ex+1,FY+alto+2,ez+1,B.NEON);put(ex+w-2,FY+alto+2,ez+d-2,B.NEON);
   }
  }
 }
 /* farolas en las esquinas de las calles */
 for(z=Z0+6;z<=Z1;z+=PASO)for(x=X0+6;x<=X1;x+=PASO){
  put(x,FY+1,z,B.MADERAOSC);put(x,FY+2,z,B.MADERAOSC);put(x,FY+3,z,B.LAMPARA);
 }
 /* muro perimetral bajo: no se sale de la ciudad */
 box(X0-1,FY+1,Z0-1,X1+1,FY+3,Z0-1,B.HORMIGON);
 box(X0-1,FY+1,Z1+1,X1+1,FY+3,Z1+1,B.HORMIGON);
 box(X0-1,FY+1,Z0-1,X0-1,FY+3,Z1+1,B.HORMIGON);
 box(X1+1,FY+1,Z0-1,X1+1,FY+3,Z1+1,B.HORMIGON);
 return true;
}
/* El registro MUNDOS.gen.gtavi solo se usa si este archivo se carga ANTES de
   generar el mundo. Si el archivo entra con defer (como lo carga index.html),
   el mundo ya esta hecho cuando llegamos y hay que levantar la ciudad aqui. */
function construirCiudadEnVivo(){
 try{
  var wd=W&&W.world,idxF=W&&W.idx;
  if(!wd||!idxF)return false;
  var SXv=idxF(0,0,1)||320;
  var SZv=Math.round((idxF(0,1,0)||SXv*320)/SXv)||320;
  var SYv=Math.round(wd.length/(SXv*SZv))||48;
  ciudad(function(x,y,z,t){
   if(x<0||x>=SXv||z<0||z>=SZv||y<0||y>=SYv)return;
   wd[idxF(x,y,z)]=t;
  },null,SXv);
  /* rehacer los trozos de mundo que toca la ciudad (el motor rehace 2 por frame) */
  var CHv=16,NCXv=Math.round(SXv/CHv),dirty=W.MI&&W.MI.dirty;
  if(dirty){
   for(var cz=Math.floor((Z0-2)/CHv);cz<=Math.floor((Z1+2)/CHv);cz++)
    for(var cx=Math.floor((X0-2)/CHv);cx<=Math.floor((X1+2)/CHv);cx++)
     dirty.add(cz*NCXv+cx);
  }
  M.yaGenerado.gtavi=true;
  enVivoN++;
  return true;
 }catch(e){return false}
}
/* el criterio es el del motor, no uno propio: MUNDOS.yaGeneradoEn */
function ciudadHecha(){
 try{
  if(M.yaGeneradoEn)return !!M.yaGeneradoEn('gtavi');
  return !!M.yaGenerado.gtavi;
 }catch(e){return !!M.yaGenerado.gtavi}
}

/* ================================ ESTADO ================================== */
var W=null,escena=null,RT={listo:false,bloq:false,err:0};
var fase='fuera';                /* fuera | mision | victoria | derrota */
var vida=100,dinero=0,mision=0,tiempo=0,paquete=false;
var quiere=0,quiereT=0,choqueT=0,atropelloT=0;
var carro=null,policia=null,peatones=[],marCas=[];
var hudT=0,avisT=0,ultimoT=0,avisoT=0;
var MISIONES=[
 {rec:[163,152],ent:[163,203],lim:55,nota:'Paquete al norte de la ciudad'},
 {rec:[163,203],ent:[91,203],lim:62,nota:'Paquete al oeste'},
 {rec:[91,203],ent:[91,83],lim:78,nota:'Paquete al sur'}
];
var MAXV=14,ACEL=11,FRENO=18,GIRO=2.6;

function clamp(v,a,b){return v<a?a:(v>b?b:v)}
function dist2(ax,az,bx,bz){var dx=ax-bx,dz=az-bz;return dx*dx+dz*dz}
function solido(x,z,y){
 try{return W.get(Math.floor(x),Math.floor(y),Math.floor(z))!==0}catch(e){return false}
}

/* ================================= HUD ==================================== */
var hudEl=null,finEl=null;
function css(){
 if(document.getElementById('gtCss'))return;
 var st=document.createElement('style');st.id='gtCss';
 st.textContent=
  '#gtHud{position:fixed;inset:0;z-index:7;pointer-events:none;font-family:system-ui,sans-serif;display:none}'+
  '#gtObj{position:absolute;left:50%;transform:translateX(-50%);top:calc(max(6px,env(safe-area-inset-top)) + 4px);'+
   'color:#fff;font:800 13px system-ui;text-align:center;text-shadow:0 1px 3px #000;line-height:1.35;max-width:74vw;'+
   'background:#0009;padding:3px 10px;border-radius:9px}'+
  '#gtInfo{position:absolute;left:10px;top:40%;color:#fff;font:800 11px system-ui;'+
   'line-height:1.45;text-shadow:0 1px 2px #000;background:#000c;padding:4px 8px;border-radius:8px;z-index:9}'+
  '#gtMsg{position:absolute;left:50%;transform:translateX(-50%);top:32%;max-width:80vw;text-align:center;color:#fff;'+
   'padding:6px 12px;border-radius:10px;background:#0009;font:800 13px system-ui;opacity:0;transition:opacity .25s}'+
  '#gtSubir{position:fixed;z-index:8;right:6px;bottom:calc(max(6px,env(safe-area-inset-bottom)) + 6px);width:96px;height:96px;'+
   'border-radius:50%;border:3px solid #ffd166;background:#1d2b3add;color:#fff;display:none;flex-direction:column;'+
   'align-items:center;justify-content:center;font-family:system-ui,sans-serif;touch-action:manipulation;pointer-events:auto;'+
   'box-shadow:0 3px 10px #0007}'+
  '#gtSubir b{font-size:14px;font-weight:900}'+
  '#gtSubir s{font-size:9px;font-weight:800;opacity:.9;margin-top:2px;text-decoration:none}'+
  /* pad del coche, estilo Mario Kart: volante a un lado, A y B al otro */
  '#gtPad{position:fixed;inset:0;pointer-events:none;z-index:40;display:none}'+
  '#gtPad .gp{position:absolute;pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none;'+
   'display:flex;align-items:center;justify-content:center;box-sizing:border-box;color:#fff;'+
   'font-family:system-ui,sans-serif;box-shadow:0 3px 10px #0007}'+
  '#gtVolante{border-radius:50%;border:4px solid #ffffffd0;background:radial-gradient(circle,#33465ef2 0 44%,#16202cf2 46% 100%)}'+
  '#gtVolante i{position:absolute;left:50%;top:50%;width:40%;height:9px;margin:-4.5px 0 0 -20%;'+
   'border-radius:5px;background:#ffd166;display:block;transform-origin:50% 50%;transition:transform .06s linear}'+
  '#gtVolante b{position:absolute;left:0;right:0;bottom:7px;text-align:center;font:900 10px system-ui;opacity:.8}'+
  '#gtA,#gtB{border-radius:50%;border:4px solid #fff;font:900 22px system-ui}'+
  '#gtA{background:#1f9a3f}'+
  '#gtB{background:#b32d2d}'+
  '#gtA.on,#gtB.on{filter:brightness(1.35);transform:scale(.93)}'+
  /* en horizontal el volante sube hasta la altura del marcador de dinero:
     se aparta el marcador para que no quede tapado */
  '@media (orientation:landscape){#gtInfo{top:calc(max(6px,env(safe-area-inset-top)) + 40px)}}'+
  '#gtFin{position:fixed;inset:0;z-index:12;display:none;flex-direction:column;align-items:center;justify-content:center;'+
   'gap:10px;font-family:system-ui,sans-serif;color:#fff;text-align:center;padding:18px;box-sizing:border-box}'+
  '#gtFin h1{margin:0;font:900 34px system-ui;letter-spacing:-1px}'+
  '#gtFin p{margin:0;font:800 14px system-ui;opacity:.92;line-height:1.4}'+
  '#gtFin button{padding:15px 24px;border-radius:14px;border:4px solid #fff;background:#2f8f4a;color:#fff;'+
   'font:900 17px system-ui;touch-action:manipulation}'+
  '#gtFin .salir{padding:11px 18px;border-radius:12px;border:3px solid #fff8;background:#0007;font:800 14px system-ui}'+
  '#padF .pf[data-k]:not([data-k="mover"]){display:none!important}'+
  '#texPanel,#texPanelOv,#bTex,#pPaleta{display:none!important}'+
  '#bar,#hearts,#mm,#status,#stick,#padMira,#padPanel,#bChat,#bMenu,#bJump,#bDown,#bFly,#bInv,#bMic,#bBuild,#bMenuBib,#mcArmar,#bDron,#bAcc,#bVistaSam,#bPos,#bTex,#recBtn{display:none!important}';
 document.head.appendChild(st);
}
function crearHud(){
 css();
 if(document.getElementById('gtHud'))return;
 var d=document.createElement('div');d.id='gtHud';
 d.innerHTML='<div id="gtObj">Misión 1/3</div><div id="gtInfo"></div><div id="gtMsg"></div>';
 document.body.appendChild(d);hudEl=d;
 var b=document.createElement('button');b.id='gtSubir';
 b.innerHTML='<b>SUBIR</b><s>COCHE</s>';
 b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();alternarCoche()});
 document.body.appendChild(b);
 crearPad();
}
function mostrarBtns(on){
 var b=document.getElementById('gtSubir');if(b)b.style.display=on?'flex':'none';
 if(hudEl)hudEl.style.display=on?'block':'none';
 var pad=document.getElementById('gtPad');
 if(pad&&!on){pad.__ver=false;pad.style.display='none';acelPad=0;frenoPad=0;giroPad=0}
}
function limpiarHud(){
 var ids=['gtHud','gtSubir','gtFin','gtPad'];
 for(var i=0;i<ids.length;i++){var e=document.getElementById(ids[i]);if(e&&e.parentNode)e.parentNode.removeChild(e)}
 hudEl=null;
 var c=document.getElementById('gtCss');if(c&&c.parentNode)c.parentNode.removeChild(c);
}
function aviso(txt,ms){
 var el=document.getElementById('gtMsg');if(!el)return;
 el.textContent=txt;el.style.opacity='1';
 clearTimeout(avisT);avisT=setTimeout(function(){el.style.opacity='0'},ms||1800);
}
/* ---------------------- pad del coche (volante + A/B) -------------------- */
var acelPad=0,frenoPad=0,giroPad=0,enVivoN=0;
function intentarSubir(){
 if(enCarro)return true;
 var m=W&&W.me;
 if(!m||!carro)return false;
 if(Math.hypot(m.x-carro.x,m.z-carro.z)>4.5){aviso('Acércate al coche',1200);return false}
 subirCoche();return true;
}
/* el pad no tapa el joystick ni el centro: se mide el joystick y el boton de
   subir/bajar en pantalla y el pad se coloca justo por encima de ellos */
function colocarPad(){
 var pad=document.getElementById('gtPad');if(!pad)return;
 var vw=win.innerWidth||0,vh=win.innerHeight||0;
 var jd=document.querySelector('#padF [data-k="mover"] .d')||document.querySelector('#padF [data-k="mover"]');
 var sub=document.getElementById('gtSubir');
 var jr=null,sr=null;
 try{if(jd&&jd.getBoundingClientRect().height>4)jr=jd.getBoundingClientRect()}catch(e){}
 try{if(sub&&getComputedStyle(sub).display!=='none'&&sub.getBoundingClientRect().height>4)sr=sub.getBoundingClientRect()}catch(e){}
 var baseJ=jr?Math.round(vh-jr.top):0;
 var baseS=sr?Math.round(vh-sr.top):0;
 var abajo=Math.max(baseJ,baseS)+10;
 var lado=Math.round(Math.min(Math.min(vw,vh)*0.30,120));
 var ab=Math.round(lado*0.62);
 var vol=document.getElementById('gtVolante');
 if(vol){vol.style.width=lado+'px';vol.style.height=lado+'px';vol.style.left='8px';vol.style.bottom=abajo+'px'}
 var A=document.getElementById('gtA'),B=document.getElementById('gtB');
 if(B){B.style.width=ab+'px';B.style.height=ab+'px';B.style.right='8px';B.style.bottom=abajo+'px'}
 if(A){A.style.width=ab+'px';A.style.height=ab+'px';A.style.right='8px';A.style.bottom=(abajo+ab+8)+'px'}
 /* el boton de foto del motor se coloca solo en el primer hueco libre: se le
    pide que se aparte en cuanto el pad cambia de sitio */
 try{if(win.__camara&&win.__camara.coloca)win.__camara.coloca()}catch(e){}
 setTimeout(function(){try{if(win.__camara&&win.__camara.coloca)win.__camara.coloca()}catch(e){}},700);
}
function crearPad(){
 if(document.getElementById('gtPad'))return;
 var pad=document.createElement('div');pad.id='gtPad';
 pad.innerHTML='<div id="gtVolante" class="gp" role="button"><i></i><b>VOLANTE</b></div>'+
  '<button id="gtB" class="gp" type="button">B</button>'+
  '<button id="gtA" class="gp" type="button">A</button>';
 document.body.appendChild(pad);
 var vol=pad.querySelector('#gtVolante'),aguja=pad.querySelector('#gtVolante i');
 var volOn=false;
 function pintarVolante(){if(aguja)aguja.style.transform='rotate('+(giroPad*38)+'deg)'}
 function volMover(e){
  var r=vol.getBoundingClientRect(),cx=r.left+r.width/2;
  var x=(e&&e.clientX!=null)?e.clientX:cx;
  giroPad=clamp((x-cx)/(r.width*0.42),-1,1);pintarVolante();
 }
 function volSuelta(){volOn=false;giroPad=0;pintarVolante()}
 vol.addEventListener('pointerdown',function(e){e.preventDefault();e.stopPropagation();volOn=true;try{vol.setPointerCapture(e.pointerId)}catch(_){}volMover(e)});
 vol.addEventListener('pointermove',function(e){if(!volOn)return;e.preventDefault();volMover(e)});
 vol.addEventListener('pointerup',function(e){e.preventDefault();volSuelta()});
 vol.addEventListener('pointercancel',volSuelta);
 vol.addEventListener('lostpointercapture',volSuelta);
 function pulsar(el,fija){
  var on=false;
  function abajo(e){e.preventDefault();e.stopPropagation();if(on)return;on=true;el.classList.add('on');fija(1)}
  function arriba(){if(!on)return;on=false;el.classList.remove('on');fija(0)}
  el.addEventListener('pointerdown',abajo);
  el.addEventListener('pointerup',function(e){e.preventDefault();arriba()});
  el.addEventListener('pointercancel',arriba);
  el.addEventListener('pointerleave',arriba);
 }
 pulsar(pad.querySelector('#gtA'),function(v){acelPad=v;if(v)intentarSubir()});
 pulsar(pad.querySelector('#gtB'),function(v){frenoPad=v;if(v)intentarSubir()});
 try{win.addEventListener('resize',function(){if(document.getElementById('gtPad'))colocarPad()})}catch(e){}
 colocarPad();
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

/* ================================ ESCENA ================================== */
var GEO=null,MAT=null;
function crearGeo(){
 if(GEO)return;
 GEO={
  caja:new THREE.BoxGeometry(1,1,1),
  rueda:new THREE.CylinderGeometry(.42,.42,.3,10),
  anillo:new THREE.RingGeometry(.55,1,20),
  marca:new THREE.BoxGeometry(1.6,1.6,1.6),
  faro:new THREE.BoxGeometry(.35,.3,.2)
 };
 MAT={
  carroceria:new THREE.MeshLambertMaterial({color:0xc0392b}),
  techo:new THREE.MeshLambertMaterial({color:0x8e2a1f}),
  cristal:new THREE.MeshLambertMaterial({color:0x8fd8ff,emissive:0x123244}),
  rueda:new THREE.MeshLambertMaterial({color:0x1b1b1f}),
  faro:new THREE.MeshBasicMaterial({color:0xfff3c4}),
  poli:new THREE.MeshLambertMaterial({color:0x2a4a8a}),
  poliT:new THREE.MeshLambertMaterial({color:0xdddddd}),
  luzRoja:new THREE.MeshBasicMaterial({color:0xff3b3b}),
  luzAzul:new THREE.MeshBasicMaterial({color:0x3b8bff}),
  peaton:new THREE.MeshLambertMaterial({color:0xd8b48a}),
  ropa:new THREE.MeshLambertMaterial({color:0x4a6a8a}),
  recoge:new THREE.MeshLambertMaterial({color:0xffd166,emissive:0x4a3800}),
  entrega:new THREE.MeshLambertMaterial({color:0x4cd964,emissive:0x0a3a14})
 };
}
function crearCoche(){
 var g=new THREE.Group();
 var carroceria=new THREE.Mesh(GEO.caja,MAT.carroceria);
 carroceria.scale.set(2.4,.9,4.6);carroceria.position.y=.85;g.add(carroceria);
 var cabina=new THREE.Mesh(GEO.caja,MAT.cristal);
 cabina.scale.set(2.0,.85,2.0);cabina.position.set(0,1.6,-.2);g.add(cabina);
 var techo=new THREE.Mesh(GEO.caja,MAT.techo);
 techo.scale.set(2.1,.25,2.1);techo.position.set(0,2.05,-.2);g.add(techo);
 var pos=[[-1.15,1.5],[1.15,1.5],[-1.15,-1.5],[1.15,-1.5]];
 for(var i=0;i<pos.length;i++){
  var r=new THREE.Mesh(GEO.rueda,MAT.rueda);
  r.rotation.z=Math.PI/2;r.position.set(pos[i][0],.45,pos[i][1]);
  g.add(r);
 }
 var f1=new THREE.Mesh(GEO.faro,MAT.faro);f1.position.set(-.7,.95,2.35);g.add(f1);
 var f2=new THREE.Mesh(GEO.faro,MAT.faro);f2.position.set(.7,.95,2.35);g.add(f2);
 g.scale.setScalar(0.78);
 escena.add(g);
 return g;
}
/* la malla del coche va un poco por delante del jugador: la camara deja de ir
   dentro de la carroceria y el coche ocupa menos pantalla, sobre todo en vertical */
function colocarMallaCoche(){
 if(!carro||!carro.g)return;
 var fx=-Math.sin(carro.yaw),fz=-Math.cos(carro.yaw);
 carro.g.position.set(carro.x+fx*1.1,FY+1,carro.z+fz*1.1);
 carro.g.rotation.y=carro.yaw+Math.PI;
 /* con la cámara en primera persona (la de por defecto) la malla del coche
    quedaría alrededor de la cámara y taparía toda la pantalla: se oculta.
    En tercera persona se ve el coche desde fuera. */
 var primera=false;
 try{primera=(W&&(W.camView|0)===0)}catch(e){}
 carro.g.visible=!(enCarro&&primera);
}
function crearPolicia(){
 var g=new THREE.Group();
 var c1=new THREE.Mesh(GEO.caja,MAT.poli);c1.scale.set(2.4,.9,4.6);c1.position.y=.85;g.add(c1);
 var c2=new THREE.Mesh(GEO.caja,MAT.poliT);c2.scale.set(2.0,.85,2.0);c2.position.set(0,1.6,-.2);g.add(c2);
 var lr=new THREE.Mesh(GEO.caja,MAT.luzRoja);lr.scale.set(.5,.22,.5);lr.position.set(-.6,2.1,0);g.add(lr);
 var lb=new THREE.Mesh(GEO.caja,MAT.luzAzul);lb.scale.set(.5,.22,.5);lb.position.set(.6,2.1,0);g.add(lb);
 var pos=[[-1.15,1.5],[1.15,1.5],[-1.15,-1.5],[1.15,-1.5]];
 for(var i=0;i<pos.length;i++){
  var r=new THREE.Mesh(GEO.rueda,MAT.rueda);r.rotation.z=Math.PI/2;r.position.set(pos[i][0],.45,pos[i][1]);g.add(r);
 }
 escena.add(g);
 return g;
}
function enCalzada(x,z){
 var rx=(Math.floor(x)-X0)%PASO,rz=(Math.floor(z)-Z0)%PASO;
 return (rx>=0&&rx<7)||(rz>=0&&rz<7);
}
function crearPeaton(x,z){
 var g=new THREE.Group();
 var cuerpo=new THREE.Mesh(GEO.caja,MAT.ropa);cuerpo.scale.set(.55,.9,.4);cuerpo.position.y=1.0;g.add(cuerpo);
 var cabeza=new THREE.Mesh(GEO.caja,MAT.peaton);cabeza.scale.set(.4,.4,.4);cabeza.position.y=1.7;g.add(cabeza);
 var p1=new THREE.Mesh(GEO.caja,MAT.rueda);p1.scale.set(.18,.55,.2);p1.position.set(-.15,.28,0);g.add(p1);
 var p2=new THREE.Mesh(GEO.caja,MAT.rueda);p2.scale.set(.18,.55,.2);p2.position.set(.15,.28,0);g.add(p2);
 g.position.set(x,FY+1,z);
 escena.add(g);
 return {x:x,z:z,dir:Math.random()*6.28,g:g,t:0,vivo:true};
}
function crearMarca(x,z,tipo){
 var m=new THREE.Mesh(GEO.marca,tipo==='recoge'?MAT.recoge:MAT.entrega);
 m.position.set(x,FY+2.2,z);
 escena.add(m);
 return {x:x,z:z,m:m,tipo:tipo};
}

/* ============================== COCHE Y MISIONES ========================== */
var enCarro=false;
function ponerJugador(x,z,yaw){
 if(!W||!W.me)return false;
 var m=W.me;
 m.x=x;m.z=z;m.y=FY+1;m.vx=0;m.vz=0;m.vy=0;m.peak=FY+1;
 if(yaw!=null)m.yaw=yaw;
 return true;
}
function ponerCoche(x,z,yaw){
 if(!carro)return;
 carro.x=x;carro.z=z;carro.yaw=yaw||0;carro.v=0;
 colocarMallaCoche();
}
function alternarCoche(){
 if(fase==='victoria'||fase==='derrota')return;
 if(enCarro){bajarCoche();return}
 var m=W&&W.me;
 if(!m||!carro)return;
 if(Math.hypot(m.x-carro.x,m.z-carro.z)>4.5){aviso('Acércate al coche',1200);return}
 subirCoche();
}
function subirCoche(){
 enCarro=true;
 var b=document.getElementById('gtSubir');
 if(b){b.innerHTML='<b>BAJAR</b><s>COCHE</s>';b.style.borderColor='#ff8a3d'}
 ocultarAvatar(true);
 aviso('Volante para girar · A acelera · B frena',1900);
 beep(520,.1,'triangle',.06);
}
function bajarCoche(){
 enCarro=false;
 acelPad=0;frenoPad=0;giroPad=0;
 if(carro&&carro.g)carro.g.visible=true;
 var b=document.getElementById('gtSubir');
 if(b){b.innerHTML='<b>SUBIR</b><s>COCHE</s>';b.style.borderColor='#ffd166'}
 ocultarAvatar(false);
 /* salir al lado del coche, en un hueco libre */
 var lados=[[2.2,0],[-2.2,0],[0,3.2],[0,-3.2]],i;
 for(i=0;i<lados.length;i++){
  var nx=carro.x+lados[i][0],nz=carro.z+lados[i][1];
  if(!solido(nx,nz,FY+1)&&!solido(nx,nz,FY+2)){ponerJugador(nx,nz,carro.yaw);break}
 }
 aviso('Has bajado',1000);
}
var avatar=null,avatarBuscado=false;
function ocultarAvatar(on){
 try{
  if(!avatarBuscado&&escena){
   avatarBuscado=true;
   escena.traverse(function(o){if(!avatar&&o.userData&&o.userData.headG)avatar=o});
  }
  if(avatar)avatar.visible=!on;
 }catch(e){}
}
function sacarCoche(){
 if(!solido(carro.x,carro.z,FY+1)&&!solido(carro.x,carro.z,FY+2))return false;
 for(var r=1;r<=6;r++){
  for(var a=0;a<8;a++){
   var ang=a*0.7854;
   var nx=carro.x+Math.cos(ang)*r,nz=carro.z+Math.sin(ang)*r;
   if(!solido(nx,nz,FY+1)&&!solido(nx,nz,FY+2)){
    carro.x=clamp(nx,X0+1,X1-1);carro.z=clamp(nz,Z0+1,Z1-1);carro.v=0;
    return true;
   }
  }
 }
 return false;
}
function conducir(dt){
 var m=W.me,j=win.__joy||{x:0,y:0};
 /* joystick y pad suman: el pad es volante + A/B y el joystick sigue valiendo */
 var acel=Math.max(-j.y,acelPad);
 var freno=Math.max(0,j.y)+frenoPad;
 var giro=clamp(j.x+giroPad,-1,1);
 carro.v+=(acel>0?ACEL*acel:-FRENO*0.55*Math.min(1.5,freno))*dt;
 carro.v*=Math.pow(.55,dt);     /* rozamiento */
 carro.v=clamp(carro.v,-7,MAXV);
 /* giro arcade: se puede girar casi parado (en una calle estrecha hay que poder) */
 var factorGiro=Math.abs(carro.v)<1.5?0.75:Math.min(1,Math.abs(carro.v)/4);
 if(Math.abs(giro)>0.05)carro.yaw-=giro*GIRO*dt*factorGiro;
 var fx=-Math.sin(carro.yaw),fz=-Math.cos(carro.yaw);
 var nx=carro.x+fx*carro.v*dt,nz=carro.z+fz*carro.v*dt;
 /* choque con edificio */
 if(solido(nx,nz,FY+1)||solido(nx,nz,FY+2)){
  if(Math.abs(carro.v)>4){chocar();}
  carro.v*=-0.3;
  /* rebote: retrocede un poco para no quedarse clavado contra la pared */
  var bx=carro.x-fx*0.35,bz=carro.z-fz*0.35;
  if(!solido(bx,bz,FY+1)&&!solido(bx,bz,FY+2)){carro.x=bx;carro.z=bz}
  else{
   var sx2=carro.x-fz*0.3,sz2=carro.z+fx*0.3;
   if(!solido(sx2,sz2,FY+1)&&!solido(sx2,sz2,FY+2)){carro.x=sx2;carro.z=sz2}
  }
 }else{
  carro.x=clamp(nx,X0+1,X1-1);carro.z=clamp(nz,Z0+1,Z1-1);
 }
 if(sacarCoche())aviso('El coche estaba atascado: te he sacado',1200);
 colocarMallaCoche();
 /* el jugador va dentro: la posición del motor es la del coche */
 m.x=carro.x;m.z=carro.z;m.y=FY+1;m.yaw=carro.yaw;m.vx=0;m.vz=0;m.vy=0;
 /* atropellos */
 for(var i=0;i<peatones.length;i++){
  var p=peatones[i];if(!p.vivo)continue;
  if(Math.abs(carro.v)>4.5&&dist2(carro.x,carro.z,p.x,p.z)<2.6){
   p.vivo=false;p.g.visible=false;
   if(atropelloT<=0){atropelloT=2.5;subirQuiere(1);aviso('¡Has atropellado a alguien!',1600);beep(160,.2,'square',.09)}
  }
 }
}
function chocar(){
 if(choqueT>0)return;
 choqueT=1.6;subirQuiere(1);
 aviso('¡Choque!',1100);beep(120,.16,'square',.09);
}
function subirQuiere(n){
 quiere=clamp(quiere+n,0,3);quiereT=16;
 if(!policia)aparecerPolicia();
}
function aparecerPolicia(){
 if(!escena)return;
 var ang=Math.random()*6.28;
 var x=clamp(carro?carro.x+Math.cos(ang)*26:160,X0+3,X1-3);
 var z=clamp(carro?carro.z+Math.sin(ang)*26:150,Z0+3,Z1-3);
 policia={x:x,z:z,yaw:0,v:0,g:crearPolicia()};
 policia.g.position.set(x,FY+1,z);
 aviso('¡La policía te busca!',1800);
}
function quitarPolicia(){
 if(policia&&policia.g&&policia.g.parent)policia.g.parent.remove(policia.g);
 policia=null;
}
function moverPolicia(dt){
 if(!policia)return;
 var tx=enCarro?carro.x:W.me.x,tz=enCarro?carro.z:W.me.z;
 var dx=tx-policia.x,dz=tz-policia.z,d=Math.hypot(dx,dz)||1;
 var objetivo=Math.min(10.5,d*0.9);
 policia.v+=(objetivo-policia.v)*Math.min(1,dt*2.2);
 var ang=Math.atan2(-dx/d,-dz/d);
 var dif=ang-policia.yaw;
 while(dif>Math.PI)dif-=2*Math.PI;while(dif<-Math.PI)dif+=2*Math.PI;
 policia.yaw+=clamp(dif,-2.6*dt,2.6*dt);
 var fx=-Math.sin(policia.yaw),fz=-Math.cos(policia.yaw);
 var nx=policia.x+fx*policia.v*dt,nz=policia.z+fz*policia.v*dt;
 if(solido(nx,nz,FY+1)||solido(nx,nz,FY+2)){
  /* rodea el edificio */
  var sx=policia.x-fz*policia.v*dt,sz=policia.z+fx*policia.v*dt;
  if(!solido(sx,sz,FY+1)&&!solido(sx,sz,FY+2)){policia.x=sx;policia.z=sz}
  else policia.v*=.6;
 }else{policia.x=clamp(nx,X0+1,X1-1);policia.z=clamp(nz,Z0+1,Z1-1)}
 policia.g.position.set(policia.x,FY+1,policia.z);
 policia.g.rotation.y=policia.yaw+Math.PI;
 if(d<2.6&&fase==='mision'){fase='derrota';beep(100,.5,'sawtooth',.1);pantallaFin(false,'Te atrapó la policía')}
}
/* ------------------------------- misiones --------------------------------- */
function marcadorActual(){
 if(mision>=MISIONES.length)return null;
 var m=MISIONES[mision];
 return paquete?{x:m.ent[0],z:m.ent[1],tipo:'entrega'}:{x:m.rec[0],z:m.rec[1],tipo:'recoge'};
}
function pintarMarcador(){
 var i;
 for(i=marCas.length-1;i>=0;i--){if(marCas[i].m.parent)marCas[i].m.parent.remove(marCas[i].m)}
 marCas.length=[];
 var p=marcadorActual();
 if(p)marCas.push(crearMarca(p.x,p.z,p.tipo));
}
function empezarMision(){
 paquete=false;tiempo=MISIONES[mision].lim;
 pintarMarcador();
 aviso('Misión '+(mision+1)+'/3: recoge el paquete',2200);
 beep(620,.14,'triangle',.07);
 pintarObjetivo();
}
function comprobarMision(){
 if(fase!=='mision')return;
 var p=marcadorActual();if(!p)return;
 var mx=enCarro?carro.x:W.me.x,mz=enCarro?carro.z:W.me.z;
 if(dist2(mx,mz,p.x,p.z)>36)return;
 if(!paquete){
  paquete=true;dinero+=250;
  pintarMarcador();
  aviso('Paquete a bordo: llévalo al punto verde',2200);
  beep(880,.14,'triangle',.08);
 }else{
  dinero+=1000;mision++;
  beep(1046,.2,'triangle',.09);
  if(mision>=MISIONES.length){fase='victoria';pantallaFin(true);return}
  empezarMision();
 }
}
function pantallaFin(gano,motivo){
 if(finEl&&finEl.parentNode)finEl.parentNode.removeChild(finEl);
 var d=document.createElement('div');d.id='gtFin';d.style.display='flex';
 d.style.background=gano?'radial-gradient(circle at 50% 40%,#173a2bee,#050a14f7)':'#2a0b12ee';
 var titulo=gano?'MISIONES CUMPLIDAS':(/tiempo/i.test(motivo||'')?'SE ACABÓ EL TIEMPO':'TE PILLARON');
 d.innerHTML='<h1 style="color:'+(gano?'#4cd964':'#ff6b6b')+'">'+titulo+'</h1>'+
  '<p>'+(gano?'Tres entregas y a casa':(motivo||'Te atrapó la policía'))+'</p>'+
  '<p style="opacity:.8;font-size:13px">Misiones: '+mision+'/3 · Dinero: $'+dinero+'</p>';
 var b1=document.createElement('button');b1.id='gtOtra';b1.textContent='VOLVER A JUGAR';
 b1.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();reiniciar()});
 var b2=document.createElement('button');b2.className='salir';b2.textContent='Salir del mundo';
 b2.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();salir()});
 d.appendChild(b1);d.appendChild(b2);
 document.body.appendChild(d);finEl=d;
 mostrarBtns(false);
}
function pintarObjetivo(){
 var o=document.getElementById('gtObj');if(!o)return;
 var p=marcadorActual(),t='';
 if(fase==='mision'&&p){
  var mx=enCarro?carro.x:W.me.x,mz=enCarro?carro.z:W.me.z;
  var d=Math.round(Math.hypot(mx-p.x,mz-p.z));
  t='Misión '+(mision+1)+'/3 · '+(paquete?'Entrega':'Recoge')+' · '+d+' m · '+Math.ceil(tiempo)+'s';
 }else if(fase==='victoria')t='Misiones cumplidas';
 else if(fase==='derrota')t='Te pillaron';
 if(o.getAttribute('data-t')!==t){o.setAttribute('data-t',t);o.textContent=t}
 var inf=document.getElementById('gtInfo');
 if(inf){
  var estrellas='';
  for(var i=0;i<3;i++)estrellas+=(i<quiere?'★':'☆');
  var v=enCarro?Math.round(Math.abs(carro.v)*3.6):0;
  var txt='$'+dinero+'<br>'+estrellas+'<br>'+(enCarro?(v+' km/h'):'a pie');
  if(inf.getAttribute('data-t')!==txt){inf.setAttribute('data-t',txt);inf.innerHTML=txt}
 }
 var b=document.getElementById('gtSubir');
 if(b&&fase==='mision'){
  var cerca=enCarro||(W&&W.me&&carro&&Math.hypot(W.me.x-carro.x,W.me.z-carro.z)<4.5);
  b.style.display=(cerca||enCarro)?'flex':'none';
 }
 /* el pad del coche sale solo por cercania (4,5 bloques), sin tocar nada */
 var pad=document.getElementById('gtPad');
 if(pad){
  var ver=fase==='mision'&&!!(enCarro||(W&&W.me&&carro&&Math.hypot(W.me.x-carro.x,W.me.z-carro.z)<4.5));
  if(ver!==!!pad.__ver){pad.__ver=ver;pad.style.display=ver?'block':'none';if(ver)colocarPad()}
 }
}

/* ================================= BUCLE ================================== */
var frames=0,fpsT=0,fps=0;
function paso(dt){
 var me=W.me,i;
 if(!me)return;
 if(choqueT>0)choqueT-=dt;
 if(atropelloT>0)atropelloT-=dt;
 if(quiere>0){
  quiereT-=dt;
  if(quiereT<=0){quiere--;quiereT=16;if(quiere<=0)quitarPolicia()}
 }
 if(enCarro)conducir(dt);
 else{
  if(me.y<FY-1||me.y>FY+6||me.x<X0-1||me.x>X1+1||me.z<Z0-1||me.z>Z1+1){
   ponerJugador(CX+.5,150,Math.PI);aviso('Vuelves a la calle',900);
  }
 }
 for(i=0;i<peatones.length;i++){
  var p=peatones[i];if(!p.vivo)continue;
  p.t+=dt;
  var nx=p.x+Math.sin(p.dir)*1.5*dt,nz=p.z+Math.cos(p.dir)*1.5*dt;
  var aCalzada=enCalzada(nx,nz);
  if(solido(nx,nz,FY+1)||aCalzada||nx<X0+2||nx>X1-2||nz<Z0+2||nz>Z1-2)p.dir+=2.2;
  else{p.x=nx;p.z=nz}
  p.g.position.set(p.x,FY+1+Math.abs(Math.sin(p.t*6))*.08,p.z);
  p.g.rotation.y=p.dir;
 }
 if(policia)moverPolicia(dt);
 for(i=0;i<marCas.length;i++){
  var mk=marCas[i];
  mk.m.rotation.y+=dt*1.8;
  mk.m.position.y=FY+2.2+Math.sin(performance.now()*.003)*.25;
 }
 if(fase==='mision'){
  tiempo-=dt;
  if(tiempo<=0){tiempo=0;fase='derrota';pantallaFin(false,'Se te acabó el tiempo de la entrega');}
  else comprobarMision();
 }
 if(hudT<=0){hudT=.15;pintarObjetivo()}
 else hudT-=dt;
 /* el motor vuelve a colar bots de vez en cuando: fuera de esta ciudad */
 if(!RT.botsT||performance.now()-RT.botsT>2000){RT.botsT=performance.now();if(W&&W.bots&&W.bots.length)quitarBotsMotor()}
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
 /* si el mundo ya estaba generado cuando llegamos (archivo con defer), la
    ciudad no existe: se levanta aqui antes de colocar al jugador */
 if(!ciudadHecha())construirCiudadEnVivo();
 try{if(win.__texPanel&&win.__texPanel.cerrar)win.__texPanel.cerrar()}catch(e){}
 quitarBotsMotor();
 crearGeo();crearHud();
 RT.listo=true;
 try{reiniciar()}catch(e){RT.err=1;try{console.warn('[gtavi] arranque',e)}catch(_){}}
 return true;
}
function reiniciar(){
 if(!W||!escena)return false;
 var i;
 for(i=peatones.length-1;i>=0;i--){if(peatones[i].g&&peatones[i].g.parent)peatones[i].g.parent.remove(peatones[i].g)}
 peatones.length=0;
 for(i=marCas.length-1;i>=0;i--){if(marCas[i].m.parent)marCas[i].m.parent.remove(marCas[i].m)}
 marCas.length=0;
 quitarPolicia();
 if(carro&&carro.g&&carro.g.parent)carro.g.parent.remove(carro.g);
 carro={x:CX+3.6,z:152.5,yaw:Math.PI,v:0,g:crearCoche()};
 colocarMallaCoche();
 enCarro=false;ocultarAvatar(false);if(carro&&carro.g)carro.g.visible=true;
 acelPad=0;frenoPad=0;giroPad=0;
 vida=100;dinero=0;mision=0;paquete=false;quiere=0;quiereT=0;choqueT=0;atropelloT=0;
 if(finEl&&finEl.parentNode)finEl.parentNode.removeChild(finEl);
 finEl=null;
 var puestos=[[118,158],[142,110],[190,134],[166,182],[94,86],[214,158],[118,206],[166,86],[142,206],[190,62]];
 for(i=0;i<puestos.length;i++)peatones.push(crearPeaton(puestos[i][0],puestos[i][1]));
 ponerJugador(CX+.5,150,Math.PI);
 fase='mision';
 mostrarBtns(true);
 empezarMision();
 pintarObjetivo();
 return true;
}
function salir(irAlMenu){
 fase='fuera';RT.listo=false;RT.bloq=true;
 var i;
 for(i=peatones.length-1;i>=0;i--){if(peatones[i].g&&peatones[i].g.parent)peatones[i].g.parent.remove(peatones[i].g)}
 peatones.length=0;
 for(i=marCas.length-1;i>=0;i--){if(marCas[i].m.parent)marCas[i].m.parent.remove(marCas[i].m)}
 marCas.length=0;
 quitarPolicia();
 if(carro&&carro.g&&carro.g.parent)carro.g.parent.remove(carro.g);
 carro=null;enCarro=false;
 try{ocultarAvatar(false)}catch(e){}
 limpiarHud();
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
  if(win.__w&&win.__w.WORLD==='gtavi'){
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
 }catch(e){if(!RT.err){RT.err=1;try{console.warn('[gtavi]',e)}catch(_){}}}
 win.requestAnimationFrame(tick);
}
if(document.readyState==='complete')setTimeout(function(){win.requestAnimationFrame(tick)},0);
else win.addEventListener('DOMContentLoaded',function(){win.requestAnimationFrame(tick)});
setTimeout(function(){win.requestAnimationFrame(tick)},1500);

/* ============================== API DE PRUEBAS ============================ */
win.GTAVI={
 version:'1.0',
 estado:function(){
  var m=W&&W.me;
  return {fase:fase,mision:mision+1,misiones:MISIONES.length,dinero:dinero,tiempo:+tiempo.toFixed(1),
   paquete:paquete,quiere:quiere,enCarro:enCarro,fps:fps,
   carro:carro?{x:+carro.x.toFixed(1),z:+carro.z.toFixed(1),v:+carro.v.toFixed(1),yaw:+carro.yaw.toFixed(2)}:null,
   policia:policia?{x:+policia.x.toFixed(1),z:+policia.z.toFixed(1),
    d:+Math.hypot(policia.x-(enCarro?carro.x:m.x),policia.z-(enCarro?carro.z:m.z)).toFixed(1)}:null,
   marcador:marcadorActual(),
   peatones:(function(){var n=0,i;for(i=0;i<peatones.length;i++)if(peatones[i].vivo)n++;return n})(),
   jugador:m?{x:+m.x.toFixed(1),y:+m.y.toFixed(1),z:+m.z.toFixed(1),yaw:+m.yaw.toFixed(2)}:null};
 },
 subir:subirCoche,bajar:bajarCoche,alternar:alternarCoche,reiniciar:reiniciar,
 ciudad:function(){return {enVivo:enVivoN,yaGenerado:!!(M.yaGenerado&&M.yaGenerado.gtavi),
  criterio:!!(M.yaGeneradoEn&&M.yaGeneradoEn('gtavi')),bloque:W&&W.get?W.get(CX,FY,150):null}},
 pad:function(){
  var p=document.getElementById('gtPad');
  function r(id){var e=document.getElementById(id);if(!e)return null;var q=e.getBoundingClientRect();
   return [Math.round(q.left),Math.round(q.top),Math.round(q.width),Math.round(q.height)]}
  var jd=document.querySelector('#padF [data-k="mover"] .d');
  var jq=jd?jd.getBoundingClientRect():null;
  return {visible:!!(p&&getComputedStyle(p).display!=='none'),acel:acelPad,freno:frenoPad,giro:+giroPad.toFixed(2),
   volante:r('gtVolante'),A:r('gtA'),B:r('gtB'),subir:r('gtSubir'),
   joystick:jq?[Math.round(jq.left),Math.round(jq.top),Math.round(jq.width),Math.round(jq.height)]:null};
 },
 salir:function(ir){return salir(ir)},
 fpsReset:function(){frames=0;fpsT=performance.now();return 1},
 irA:function(x,z){ponerJugador(x,z,null);if(carro)ponerCoche(x,z,0);return [x,z]},
 llevarCoche:function(x,z,yaw){ponerCoche(x,z,yaw);return [x,z]}
};
})();
