/* ============================================================================
   mundo-fortnite.js — Mundo "Isla Fortnite" para Mundo Cubos.
   Módulo aparte: NO toca mundos.js ni index.html. Se registra solo al cargar
   (window.MUNDOS.gen.fortnite) y añade su mundo, su tarjeta y su canal.

   Cómo lo usa el motor (index.html, v268):
     linea 253  WORLDS          -> Object.assign(WORLDS, MUNDOS.nombres)
     linea 272  genWorld()      -> MUNDOS.generar(WORLD, ctx) -> M.gen.fortnite(ctx)
     linea 426  spawnC          -> MUNDOS.spawn.fortnite
     linea 521  genStructures   -> MUNDOS.yaGeneradoEn(WORLD)  (sin aldea ni castillo)
     linea 692  cielo/noche     -> MUNDOS.cielo.fortnite / MUNDOS.noche.fortnite
     linea 1097 PFX             -> canal propio automatico: ...-fortnite
     linea 1780 mobs            -> MUNDOS.mobs.fortnite (listas vacias: sin bichos del motor)

   Contrato que copia de mundo-mario.js / mundo-bob.js:
     - registro por M.nombres/M.gen/M.spawn/... y bandera de "ya cargado"
     - el jugador se lee y se mueve por window.__w.me
     - colision de consulta: window.__w.solidBox(x,y,z,r)
     - escena: W.camera.parent; bloqueo por W.setBlock / lectura por W.get
     - bucle propio con requestAnimationFrame y HUD propio en DOM
     - boton de salir que limpia todo el HUD al salir
   Determinista: misma semilla (?seed= o M.semillas.fortnite) = misma isla.
   ============================================================================ */
(function(){
'use strict';
var win=(typeof window!=='undefined')?window:{};
var M=win.MUNDOS=win.MUNDOS||{};
if(M.__fortniteCargado)return;
M.__fortniteCargado=1;

var SX=320,SZ=320,SY=48,SEA=10;
/* ids de bloque del motor (TYPES de index.html) */
var B={AIRE:0,PASTO:1,TIERRA:2,PIEDRA:3,TRONCO:4,HOJAS:5,ARENA:6,LADRILLO:7,CRISTAL:8,
 LANA:9,AGUA:10,TABLON:11,ADOQUIN:12,LAMPARA:13,NIEVE:14,COFRE:15,SBRICK:19,MARMOL:20,
 HORMIGON:21,HIELO:22,TERRACOTA:23,ORO:24,MADERAOSC:25,NEON:26,ANTORCHA:27,LINTERNA:28,
 LUZ:29,PUERTA:30};

/* ------------------------------ registro ---------------------------------- */
M.nombres=M.nombres||{};M.cielo=M.cielo||{};M.noche=M.noche||{};M.clima=M.clima||{};
M.semillas=M.semillas||{};M.spawn=M.spawn||{};M.lugares=M.lugares||{};
M.gen=M.gen||{};M.yaGenerado=M.yaGenerado||{};M.mobs=M.mobs||{};
M.nombres.fortnite='Isla Fortnite';
M.cielo.fortnite=0x8ec6ea;
M.noche.fortnite=0x0d1630;
M.clima.fortnite='clear';
M.semillas.fortnite=1997;

/* zonas con nombre: centro [x,z] y radio de la explanada */
var ZONA={
 ciudad:{c:[108,108],r:26,n:'Ciudad'},
 granja:{c:[216,114],r:22,n:'Granja'},
 colina:{c:[110,216],r:24,n:'Colina'},
 lago:{c:[214,214],r:20,n:'Lago'}
};
M.lugares.fortnite={ciudad:ZONA.ciudad.c,granja:ZONA.granja.c,colina:ZONA.colina.c,lago:ZONA.lago.c};
M.spawn.fortnite=[160,262];
/* sin fauna del motor: la isla la pueblan los bots del módulo */
M.mobs.fortnite={suelo:[],pasivos:[],hostiles:[],aldeano:{k:'villager',n:'Aldeano',t:0xffffff}};
M.yaGenerado.fortnite=true;

/* ---------------------------- azar determinista ---------------------------- */
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);
 t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
function sh(x,z,s){var h=(x*374761393+z*668265263+s*1442695041)|0;h=(h^(h>>>13))*1274126177|0;
 return ((h^(h>>>16))>>>0)/4294967295}
function sm(t){return t*t*(3-2*t)}
function vn(x,z,s){var xi=Math.floor(x),zi=Math.floor(z),xf=sm(x-xi),zf=sm(z-zi);
 var a=sh(xi,zi,s),b=sh(xi+1,zi,s),c=sh(xi,zi+1,s),d=sh(xi+1,zi+1,s);
 return a+(b-a)*xf+(c-a)*zf+(a-b-c+d)*xf*zf}
function clamp(v,a,b){return v<a?a:(v>b?b:v)}
function huella(w){var h=2166136261,i;for(i=0;i<w.length;i++){h^=w[i];h=Math.imul(h,16777619)}return (h>>>0).toString(16)}

/* altura del terreno de la isla (la comparten generador y runtime) */
var H=new Int16Array(SX*SZ);
function alturaIsla(x,z,sd){
 var dx=x-160,dz=z-160,d=Math.hypot(dx,dz);
 var n1=vn(x/34,z/34,sd+1),n2=vn(x/13,z/13,sd+2),n3=vn(x/5,z/5,sd+3);
 var t=Math.min(1.4,d/116);
 var h=16-Math.pow(t,2.1)*13.5+(n1-.5)*4.2+(n2-.5)*1.8+(n3-.5)*.8;
 /* colina: monticulo suave en la zona de la colina */
 var cdx=x-ZONA.colina.c[0],cdz=z-ZONA.colina.c[1],cd=Math.hypot(cdx,cdz);
 if(cd<34)h+=9.5*Math.pow(1-cd/34,1.7);
 /* lago: hondonada */
 var ldx=x-ZONA.lago.c[0],ldz=z-ZONA.lago.c[1],ld=Math.hypot(ldx,ldz);
 if(ld<23)h-=Math.min(6.5,6.5*(1-ld/23));
 /* la granja y la ciudad se allanan en el generador */
 return Math.max(2,Math.min(SY-10,Math.round(h)));
}

/* ================================ GENERADOR =============================== */
var COFRES=[];   /* {x,y,z,zona} cofres repartidos por la isla */
M.gen.fortnite=function(ctx){
 var W=ctx.world,IDX=ctx.idx;
 var sd=(M.semilla?M.semilla('fortnite'):M.semillas.fortnite)|0;
 var R=mulberry32((sd^0x9e3779b9)>>>0);
 var x,y,z,i,k;
 COFRES.length=0;
 function put(x,y,z,t){if(x<0||x>=SX||z<0||z>=SZ||y<0||y>=SY)return;W[IDX(x,y,z)]=t}
 function box(x0,y0,z0,x1,y1,z1,t){for(y=y0;y<=y1;y++)for(x=x0;x<=x1;x++)for(z=z0;z<=z1;z++)put(x,y,z,t)}
 function lvl(x,z){x=clamp(x,0,SX-1)|0;z=clamp(z,0,SZ-1)|0;return H[z*SX+x]}
 function cofre(x,z,zona){var gy=lvl(x,z);if(gy<SEA)return;COFRES.push({x:x,y:gy+1,z:z,zona:zona});put(x,gy+1,z,B.COFRE)}

 /* ---- 1. isla: hierba, tierra, piedra, arena en la orilla y mar alrededor ---- */
 W.fill(0);
 for(z=0;z<SZ;z++)for(x=0;x<SX;x++){
  var h=alturaIsla(x,z,sd);
  H[z*SX+x]=h;
  for(y=0;y<=h;y++){
   var t=B.PIEDRA;
   if(y===h)t=(h<=SEA+1)?B.ARENA:B.PASTO;
   else if(y>=h-3)t=B.TIERRA;
   put(x,y,z,t);
  }
  for(y=h+1;y<=SEA;y++)put(x,y,z,B.AGUA);
 }

 /* ---- 2. explanadas de las zonas: suelo llano y aire encima ---- */
 function explanar(x0,z0,w,d,hb,piso){
  for(x=x0-1;x<=x0+w;x++)for(z=z0-1;z<=z0+d;z++){
   if(x<2||z<2||x>=SX-2||z>=SZ-2)continue;
   for(y=0;y<=hb;y++)put(x,y,z,y<hb?B.TIERRA:piso);
   for(y=hb+1;y<SY;y++)put(x,y,z,B.AIRE);
   H[z*SX+x]=hb;
  }
 }
 var CZ=ZONA.ciudad.c,GZ=ZONA.granja.c,CZ2=ZONA.colina.c,LZ=ZONA.lago.c;
 explanar(CZ[0]-26,CZ[1]-26,52,52,17,B.PASTO);
 explanar(GZ[0]-22,GZ[1]-20,44,40,17,B.PASTO);
 var cima=lvl(CZ2[0],CZ2[1]);
 explanar(CZ2[0]-7,CZ2[1]-7,14,14,cima,B.PASTO);
 for(x=LZ[0]-24;x<=LZ[0]+24;x++)for(z=LZ[1]-24;z<=LZ[1]+24;z++){
  if(x<2||z<2||x>=SX-2||z>=SZ-2)continue;
  var ld=Math.hypot(x-LZ[0],z-LZ[1]);
  if(ld<20){
   var fondo=ld<12?12:13;
   for(y=0;y<=fondo;y++)put(x,y,z,y<fondo-1?B.PIEDRA:B.ARENA);
   for(y=fondo+1;y<=15;y++)put(x,y,z,B.AGUA);
   for(y=16;y<SY;y++)put(x,y,z,B.AIRE);
   H[z*SX+x]=fondo;
  }else if(ld<23){
   for(y=0;y<=16;y++)put(x,y,z,y<16?B.ARENA:B.AIRE);
   for(y=17;y<SY;y++)put(x,y,z,B.AIRE);
   H[z*SX+x]=16;
  }
 }

 /* ---- 3. CIUDAD: calles, torres con ventanas, plaza con fuente ---- */
 var calle=B.ADOQUIN;
 for(x=CZ[0]-24;x<=CZ[0]+24;x++)for(z=CZ[1]-24;z<=CZ[1]+24;z++){
  if((Math.abs(x-CZ[0])%8===0)||(Math.abs(z-CZ[1])%8===0))put(x,17,z,calle);
 }
 function torre(cx,cz,w,d,alto,muro,vent){
  var x0=cx-(w>>1),z0=cz-(d>>1);
  box(x0,18,z0,x0+w-1,17+alto,z0+d-1,muro);
  for(var yy=20;yy<17+alto;yy+=3)for(var xx=x0+1;xx<x0+w-1;xx+=2){
   put(xx,yy,z0,vent);put(xx,yy,z0+d-1,vent);
  }
  for(var zz=z0+1;zz<z0+d-1;zz+=2){put(x0,20,zz,vent);put(x0+w-1,20,zz,vent)}
  box(x0,17+alto+1,z0,x0+w-1,17+alto+1,z0+d-1,B.HORMIGON);
  put(cx,17+alto+2,cz,B.NEON);put(cx,17+alto+3,cz,B.LAMPARA);
 }
 var TORRES=[[CZ[0]-19,CZ[1]-19,7,7,10,B.LADRILLO,B.CRISTAL],
  [CZ[0]-4,CZ[1]-19,6,6,16,B.MARMOL,B.CRISTAL],
  [CZ[0]+13,CZ[1]-18,8,8,13,B.HORMIGON,B.NEON],
  [CZ[0]-19,CZ[1]-3,6,8,12,B.HORMIGON,B.CRISTAL],
  [CZ[0]+12,CZ[1]-3,8,6,18,B.LADRILLO,B.CRISTAL],
  [CZ[0]-19,CZ[1]+12,8,8,9,B.MARMOL,B.NEON],
  [CZ[0]-3,CZ[1]+12,7,7,14,B.LADRILLO,B.CRISTAL],
  [CZ[0]+13,CZ[1]+13,7,7,11,B.HORMIGON,B.CRISTAL]];
 for(i=0;i<TORRES.length;i++){var T=TORRES[i];torre(T[0],T[1],T[2],T[3],T[4],T[5],T[6])}
 box(CZ[0]-3,18,CZ[1]-3,CZ[0]+3,18,CZ[1]+3,B.MARMOL);
 box(CZ[0]-2,19,CZ[1]-2,CZ[0]+2,19,CZ[1]+2,B.AGUA);
 put(CZ[0],20,CZ[1],B.MARMOL);put(CZ[0],21,CZ[1],B.LUZ);
 for(k=0;k<4;k++){
  var lx=CZ[0]+(k<2?-6:6),lz=CZ[1]+((k%2)?-6:6);
  put(lx,18,lz,B.PIEDRA);put(lx,19,lz,B.PIEDRA);put(lx,20,lz,B.LAMPARA);
 }
 cofre(CZ[0]-6,CZ[1]+6,'ciudad');cofre(CZ[0]+6,CZ[1]-6,'ciudad');
 cofre(CZ[0]+19,CZ[1]+4,'ciudad');

 /* ---- 4. GRANJA: granero rojo, silo, cercados y sembrados ---- */
 var gx=GZ[0]-12,gz=GZ[1]-12;
 box(gx,18,gz,gx+11,23,gz+9,B.LADRILLO);
 box(gx+1,18,gz+1,gx+10,22,gz+8,B.AIRE);
 box(gx+1,18,gz+1,gx+10,18,gz+8,B.TABLON);
 box(gx,24,gz,gx+11,24,gz+9,B.MADERAOSC);
 for(k=1;k<=3;k++)box(gx+k,24+k,gz+k,gx+11-k,24+k,gz+9-k,B.MADERAOSC);
 for(y=18;y<=21;y++){put(gx+5,y,gz,B.PUERTA);put(gx+6,y,gz,B.PUERTA)}
 put(gx+2,21,gz,B.CRISTAL);put(gx+9,21,gz,B.CRISTAL);
 var sx0=GZ[0]+12,sz0=GZ[1]-13;
 box(sx0,18,sz0,sx0+5,27,sz0+5,B.HORMIGON);
 box(sx0+1,18,sz0+1,sx0+4,26,sz0+4,B.AIRE);
 box(sx0+1,28,sz0+1,sx0+4,28,sz0+4,B.MARMOL);
 put(sx0+2,29,sz0+2,B.MARMOL);put(sx0+3,29,sz0+3,B.MARMOL);
 function parcela(px,pz,w,d){
  for(x=px;x<px+w;x++)for(z=pz;z<pz+d;z++){
   var fila=(z-pz)%3;
   put(x,17,z,fila===0?B.TIERRA:B.PASTO);
   if(fila===1)put(x,18,z,B.HOJAS);
  }
  for(x=px-1;x<=px+w;x++){put(x,18,pz-1,B.TRONCO);put(x,18,pz+d,B.TRONCO)}
  for(z=pz-1;z<=pz+d;z++){put(px-1,18,z,B.TRONCO);put(px+w,18,z,B.TRONCO)}
 }
 parcela(GZ[0]-16,GZ[1]+6,12,9);
 parcela(GZ[0]-1,GZ[1]+6,12,9);
 parcela(GZ[0]+14,GZ[1]+8,9,7);
 cofre(GZ[0]+3,GZ[1]-2,'granja');cofre(GZ[0]+18,GZ[1]+11,'granja');

 /* ---- 5. COLINA: atalaya de madera con bandera ---- */
 var tx=CZ2[0],tz=CZ2[1],by=cima+1;
 box(tx-3,by,tz-3,tx+3,by+1,tz+3,B.PIEDRA);
 for(y=by+2;y<=by+8;y++){
  put(tx-2,y,tz-2,B.TRONCO);put(tx+2,y,tz-2,B.TRONCO);
  put(tx-2,y,tz+2,B.TRONCO);put(tx+2,y,tz+2,B.TRONCO);
 }
 box(tx-3,by+9,tz-3,tx+3,by+9,tz+3,B.TABLON);
 box(tx-2,by+10,tz-2,tx+2,by+10,tz+2,B.AIRE);
 for(k=-2;k<=2;k++){put(tx+k,by+10,tz-3,B.TABLON);put(tx+k,by+10,tz+3,B.TABLON);
  put(tx-3,by+10,tz+k,B.TABLON);put(tx+3,by+10,tz+k,B.TABLON)}
 put(tx,by+11,tz,B.TRONCO);put(tx,by+12,tz,B.TRONCO);
 for(k=1;k<=3;k++){put(tx+k,by+12,tz,B.LANA);put(tx+k,by+11,tz,B.LANA)}
 put(tx-2,by+9,tz,B.LAMPARA);put(tx+2,by+9,tz,B.LAMPARA);
 cofre(tx+4,tz+4,'colina');

 /* ---- 6. LAGO: muelle, rocas y un cofre sobre las tablas ---- */
 var mx0=LZ[0]-22,mz=LZ[1];
 for(x=mx0;x<=mx0+13;x++){put(x,15,mz,B.TABLON);put(x,15,mz+1,B.TABLON)}
 for(x=mx0+2;x<=mx0+13;x+=4){put(x,14,mz,B.TRONCO);put(x,14,mz+1,B.TRONCO)}
 cofre(mx0+12,mz,'lago');
 for(k=0;k<10;k++){
  var rx=LZ[0]-16+Math.floor(R()*32),rz=LZ[1]-16+Math.floor(R()*32);
  if(Math.hypot(rx-LZ[0],rz-LZ[1])<17)continue;
  put(rx,17,rz,B.PIEDRA);if(R()>0.5)put(rx,18,rz,B.PIEDRA);
 }

 /* ---- 7. arboles fuera de las zonas ---- */
 function dentroZona(x,z,pad){
  return (Math.abs(x-CZ[0])<28+pad&&Math.abs(z-CZ[1])<28+pad)||
   (Math.abs(x-GZ[0])<24+pad&&Math.abs(z-GZ[1])<22+pad)||
   (Math.hypot(x-LZ[0],z-LZ[1])<25+pad)||
   (Math.hypot(x-CZ2[0],z-CZ2[1])<26+pad);
 }
 for(k=0;k<130;k++){
  var ax=6+Math.floor(R()*(SX-12)),az=6+Math.floor(R()*(SZ-12));
  var ah=H[az*SX+ax];
  if(ah<=SEA+1||dentroZona(ax,az,1))continue;
  if(Math.abs(ax-160)<6&&Math.abs(az-262)<6)continue;
  var th=4+Math.floor(R()*3);
  for(y=1;y<=th;y++)put(ax,ah+y,az,B.TRONCO);
  for(y=th-1;y<=th+1;y++)for(var dx=-2;dx<=2;dx++)for(var dz=-2;dz<=2;dz++){
   if(Math.abs(dx)+Math.abs(dz)>3)continue;
   if(dx===0&&dz===0&&y<=th)continue;
   put(ax+dx,ah+y,az+dz,B.HOJAS);
  }
 }

 /* ---- 8. cofres al aire libre: repartidos por la isla ---- */
 cofre(160,236,'campo');cofre(160,120,'campo');cofre(96,160,'campo');
 cofre(232,164,'campo');cofre(146,74,'campo');cofre(178,246,'campo');
 cofre(78,196,'campo');cofre(248,196,'campo');

 M.yaGenerado.fortnite=true;
 M.__fortniteHuella=huella(W);
 M.__fortniteCofres=COFRES.slice();
 return true;
};

/* ============================== ESTADO DEL JUEGO =========================== */
var W=null,G=null,escena=null;
var fase='fuera';            /* fuera | bus | caida | suelo | victoria | derrota */
var vida=100,escudo=0,material=0,matados=0;
var TOTALBOTS=12;
var arma={n:'sin arma',dmg:0,cad:.5,alc:0};
var bots=[],cofres=[],trazos=[];
var bus={t:0,x:0,y:0,z:0};
var storm={f:0,t:0,x:160,z:160,r:150,aviso:-1};
var FSTORM=[{r:150,t:0},{r:92,t:40},{r:56,t:85},{r:24,t:130}];
var ultimoT=0,avisoT=0;
var ARMAS=[{n:'Pistola',dmg:14,cad:.42,alc:38},{n:'Rifle',dmg:22,cad:.34,alc:52},{n:'Escopeta',dmg:38,cad:.85,alc:16}];
var NOMBRES=['Trueno','Chispa','Rayo','Furia','Sombra','Cometa','Viento','Roca','Lobo','Tigre','Halcón','Cobra','Zorro','Puma'];
var COLORES=[0xe74c3c,0x3498db,0x2ecc71,0xf1c40f,0x9b59b6,0xe67e22,0x1abc9c,0xecf0f1];

function aviso(txt,ms){
 var el=document.getElementById('fntMsg');if(!el)return;
 if(fase==='bus'){el.style.top='auto';el.style.bottom='calc(max(10px,env(safe-area-inset-bottom)) + 168px)'}
 else{el.style.bottom='auto';el.style.top='22%'}
 el.textContent=txt;el.style.opacity='1';
 clearTimeout(avisoT);avisoT=setTimeout(function(){el.style.opacity='0'},ms||2000);
}
function pitido(f,d){try{
 if(!win.__fntAC)win.__fntAC=new (win.AudioContext||win.webkitAudioContext)();
 var a=win.__fntAC,o=a.createOscillator(),g=a.createGain();
 o.type='square';o.frequency.value=f;g.gain.setValueAtTime(.08,a.currentTime);
 g.gain.exponentialRampToValueAtTime(.001,a.currentTime+(d||.12));
 o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+(d||.12));
}catch(e){}}

/* --------------------------------- HUD ------------------------------------ */
function css(){return 'position:fixed;z-index:7;font-family:system-ui,sans-serif;pointer-events:none;'}
function crearHud(){
 if(document.getElementById('fntHud'))return;
 var d=document.createElement('div');d.id='fntHud';
 d.style.cssText='position:fixed;inset:0;z-index:7;pointer-events:none;font-family:system-ui,sans-serif;display:none';
 d.innerHTML=
  '<div id="fntTop" style="position:absolute;left:50%;transform:translateX(-50%);bottom:calc(max(10px,env(safe-area-inset-bottom)) + 62px);'+
   'background:#0b1a2ecc;color:#fff;padding:5px 12px;border-radius:12px;font-weight:800;font-size:13px;'+
   'border:2px solid #ffffff33;white-space:nowrap;text-shadow:0 1px 2px #000">Quedan 0</div>'+
  '<div id="fntVit" style="position:absolute;left:50%;transform:translateX(-50%);bottom:calc(max(10px,env(safe-area-inset-bottom)) + 12px);width:196px;background:#0b1a2ecc;padding:6px 10px 5px;border-radius:10px;border:2px solid #ffffff22">'+
   '<div style="height:12px;background:#0006;border:2px solid #fff8;border-radius:6px;overflow:hidden">'+
    '<div id="fntVidaB" style="height:100%;width:100%;background:#43d17a;transition:width .18s"></div></div>'+
   '<div style="height:10px;margin-top:3px;background:#0006;border:2px solid #fff8;border-radius:6px;overflow:hidden">'+
    '<div id="fntEscB" style="height:100%;width:0%;background:#4aa8ff;transition:width .18s"></div></div>'+
   '<div id="fntVitT" style="color:#fff;font:800 11px system-ui;margin-top:2px;text-shadow:0 1px 2px #000">100 + 0 escudo</div>'+
  '</div>'+
  '<div id="fntMsg" style="position:absolute;left:50%;transform:translateX(-50%);top:22%;max-width:82vw;text-align:center;'+
   'background:#0b1a2edd;color:#fff;padding:9px 15px;border-radius:12px;font:800 14px system-ui;'+
   'border:2px solid #ffffff44;opacity:0;transition:opacity .3s"></div>';
 document.body.appendChild(d);

 var mk=function(id,label,sub,left,bottom){
  var b=document.createElement('button');b.id=id;
  b.style.cssText='position:fixed;z-index:8;left:'+left+'px;bottom:calc(max(10px,env(safe-area-inset-bottom)) + '+bottom+'px);'+
   'width:66px;height:66px;border-radius:50%;border:3px solid #fff9;background:#1b2a44cc;color:#fff;'+
   'font:800 10px system-ui;display:none;flex-direction:column;align-items:center;justify-content:center;'+
   'gap:0;line-height:1.05;touch-action:manipulation;pointer-events:auto;box-shadow:0 2px 10px #0007';
  b.innerHTML='<span style="font-size:21px">'+label+'</span>'+sub;
  document.body.appendChild(b);return b;
 };
 mk('fntPico','&#9935;','PICO',12,178);
 mk('fntPared','&#129521;','PARED',12,250);
 mk('fntDisparo','&#128299;','DISPARO',12,322);
 mk('fntAbrir','&#128230;','ABRIR',12,394);
 var tir=document.createElement('button');tir.id='fntTirar';
 tir.style.cssText='position:fixed;z-index:9;left:50%;transform:translateX(-50%);bottom:calc(max(10px,env(safe-area-inset-bottom)) + 96px);'+
  'padding:16px 30px;border-radius:16px;border:4px solid #fff;background:#e8462d;color:#fff;font:900 22px system-ui;'+
  'display:none;touch-action:manipulation;pointer-events:auto;box-shadow:0 4px 16px #0008';
 tir.textContent='TIRARSE';
 document.body.appendChild(tir);
 var sal=document.createElement('button');sal.id='fntSalir';
 sal.style.cssText='position:fixed;z-index:9;right:10px;bottom:calc(max(10px,env(safe-area-inset-bottom)) + 240px);'+
  'padding:8px 12px;border-radius:10px;border:2px solid #fff9;background:#1b2a44dd;color:#fff;font:800 12px system-ui;'+
  'display:none;touch-action:manipulation;pointer-events:auto';
 sal.textContent='SALIR';
 document.body.appendChild(sal);
}
function pintarHud(){
 var t=document.getElementById('fntTop');if(!t)return;
 var vivos=0,i;for(i=0;i<bots.length;i++)if(bots[i].vivo)vivos++;
 var seg=0;
 if(fase==='suelo'||fase==='caida'){
  var prox=FSTORM[Math.min(storm.f+1,FSTORM.length-1)];
  seg=Math.max(0,Math.ceil(prox.t-storm.t));
 }
 var txt='Quedan '+vivos;
 if(fase==='suelo'&&storm.f<FSTORM.length-1)txt+=' · Tormenta '+seg+'s';
 if(fase==='bus')txt='Autobús · elige dónde caer';
 t.textContent=txt;
 var vb=document.getElementById('fntVidaB'),eb=document.getElementById('fntEscB'),vt=document.getElementById('fntVitT');
 if(vb)vb.style.width=Math.max(0,Math.min(100,vida))+'%';
 if(eb)eb.style.width=Math.max(0,Math.min(100,escudo))+'%';
 if(vt)vt.textContent=Math.round(Math.max(0,vida))+' + '+Math.round(Math.max(0,escudo))+' escudo';
 var ab=document.getElementById('fntAbrir');
 if(ab){var cerca=false;
  for(i=0;i<cofres.length;i++){var cc=cofres[i];if(!cc.abierto&&Math.hypot(cc.x-W.me.x,cc.z-W.me.z)<=3.2){cerca=true;break}}
  ab.style.display=(fase==='suelo'&&cerca)?'flex':'none';}
}
function mostrarBotones(on){
 ['fntPico','fntPared','fntDisparo','fntAbrir','fntSalir'].forEach(function(id){
  var e=document.getElementById(id);if(e)e.style.display=on?'flex':'none'});
 var h=document.getElementById('fntHud');if(h)h.style.display=on?'block':'none';
 var t=document.getElementById('fntTirar');if(t)t.style.display=(on&&fase==='bus')?'block':'none';
}
function limpiarHud(){
 var ids=['fntHud','fntPico','fntPared','fntDisparo','fntAbrir','fntTirar','fntSalir','fntFin'];
 for(var i=0;i<ids.length;i++){var e=document.getElementById(ids[i]);if(e&&e.parentNode)e.parentNode.removeChild(e)}
 var m=document.getElementById('fntMsg');if(m&&m.parentNode)m.parentNode.removeChild(m);
}

/* ================================ ESCENA ================================== */
function mat(c,op){return new THREE.MeshBasicMaterial({color:c,fog:true,transparent:(op!=null),opacity:(op==null?1:op)})}
function caja(w,h,d,c,op){return new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c,op))}
function sueloY(x,z){
 for(var y=46;y>=0;y--){var t=W.get(Math.floor(x),y,Math.floor(z));if(t&&t!==10)return y+1}
 return 1;
}
/* suelo rapido para los bots: sale del mapa de alturas de la isla */
function sueloBot(x,z){
 var xi=Math.floor(x),zi=Math.floor(z);
 if(xi<0||xi>=SX||zi<0||zi>=SZ)return 1;
 return H[zi*SX+xi]+1;
}
function texturaTexto(t){
 var cv=document.createElement('canvas');cv.width=256;cv.height=76;
 var g=cv.getContext('2d');
 g.fillStyle='#0b1a2ee0';g.fillRect(0,0,256,76);
 g.strokeStyle='#ffe066';g.lineWidth=6;g.strokeRect(3,3,250,70);
 g.fillStyle='#fff';g.font='900 40px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';
 g.fillText(t,128,40);
 return new THREE.CanvasTexture(cv);
}
function crearCabina(){
 try{
  var cam=W.camera;
  var g=new THREE.Group();
  var piso=caja(3.2,.12,2.6,0x2b3a4d);piso.position.set(0,-.62,-1.1);g.add(piso);
  var barL=caja(.1,1.2,.1,0x8fa3bb);barL.position.set(-1.5,-.05,-1.9);g.add(barL);
  var barR=caja(.1,1.2,.1,0x8fa3bb);barR.position.set(1.5,-.05,-1.9);g.add(barR);
  var techo=caja(3.2,.1,1.0,0x1d2836);techo.position.set(0,.66,-1.6);g.add(techo);
  var asiento=caja(.7,.5,.5,0x3f5a7a);asiento.position.set(-.9,-.32,-1.2);g.add(asiento);
  var asiento2=caja(.7,.5,.5,0x3f5a7a);asiento2.position.set(.9,-.32,-1.2);g.add(asiento2);
  cam.add(g);RT.cabina=g;
 }catch(e){}
}
function quitarCabina(){try{if(RT.cabina&&RT.cabina.parent)RT.cabina.parent.remove(RT.cabina)}catch(e){}RT.cabina=null}
function crearEscena(){
 escena=W.camera.parent;
 G=new THREE.Group();escena.add(G);
 var cw=new THREE.Mesh(new THREE.CylinderGeometry(1,1,64,64,1,true),
  new THREE.MeshBasicMaterial({color:0xa855f7,transparent:true,opacity:.3,side:THREE.DoubleSide,depthWrite:false,fog:false}));
 cw.position.set(160,32,160);cw.scale.set(150,1,150);G.add(cw);
 var ring=new THREE.Mesh(new THREE.RingGeometry(.97,1,72),
  new THREE.MeshBasicMaterial({color:0xc084fc,transparent:true,opacity:.75,side:THREE.DoubleSide,depthWrite:false,fog:false}));
 ring.rotation.x=-Math.PI/2;ring.position.set(160,16.2,160);ring.scale.set(150,150,1);G.add(ring);
 RT.muro=cw;RT.anillo=ring;

 cofres=[];
 var lista=(M.__fortniteCofres||[]);
 for(var i=0;i<lista.length;i++){
  var c=lista[i];
  var g=new THREE.Group();
  var cuerpo=caja(.9,.55,.62,0xd9a521);cuerpo.position.y=.28;g.add(cuerpo);
  var tapa=caja(.94,.18,.66,0x2f7fd0);tapa.position.y=.62;g.add(tapa);
  var brillo=caja(1.06,.06,.78,0xfff2a8);brillo.position.y=.5;g.add(brillo);
  g.position.set(c.x+.5,c.y+.02,c.z+.5);G.add(g);
  cofres.push({x:c.x+.5,y:c.y+.02,z:c.z+.5,zona:c.zona,g:g,abierto:false});
 }

 var nombres=[['CIUDAD',ZONA.ciudad.c],['GRANJA',ZONA.granja.c],['COLINA',ZONA.colina.c],['LAGO',ZONA.lago.c]];
 for(var k=0;k<nombres.length;k++){
  var nm=nombres[k],cx=nm[1][0],cz=nm[1][1];
  var gy=sueloY(cx,cz+11);
  var sp=new THREE.Mesh(new THREE.PlaneGeometry(7,2.1),
   new THREE.MeshBasicMaterial({map:texturaTexto(nm[0]),transparent:true,side:THREE.DoubleSide,fog:false}));
  sp.position.set(cx+.5,gy+3.4,cz+11.5);G.add(sp);
  var p1=caja(.18,3.4,.18,0x6b4a2a);p1.position.set(cx-2.6,gy+1.7,cz+11.5);G.add(p1);
  var p2=caja(.18,3.4,.18,0x6b4a2a);p2.position.set(cx+3.6,gy+1.7,cz+11.5);G.add(p2);
 }
}
function crearBots(){
 var i;
 for(i=0;i<bots.length;i++){try{G.remove(bots[i].g)}catch(e){}}
 bots=[];
 var puntos=[[ZONA.ciudad.c[0],ZONA.ciudad.c[1]],[ZONA.granja.c[0],ZONA.granja.c[1]],
  [ZONA.colina.c[0],ZONA.colina.c[1]],[ZONA.lago.c[0],ZONA.lago.c[1]],
  [160,160],[130,180],[190,140],[150,90],[200,220],[90,150],[120,240],[210,90]];
 for(i=0;i<TOTALBOTS;i++){
  var p=puntos[i%puntos.length];
  var bx=p[0]+((i%3)-1)*4,bz=p[1]+((((i/3)|0)%3)-1)*4;
  var g=new THREE.Group();
  var col=COLORES[i%COLORES.length];
  var cuerpo=caja(.62,.9,.42,col);cuerpo.position.y=.95;g.add(cuerpo);
  var cabeza=caja(.46,.46,.46,0xf1c27d);cabeza.position.y=1.6;g.add(cabeza);
  var pelo=caja(.48,.14,.48,0x2b2b2b);pelo.position.y=1.82;g.add(pelo);
  var pl=caja(.2,.6,.24,0x2f3b52);pl.position.set(-.16,.3,0);g.add(pl);
  var pr=caja(.2,.6,.24,0x2f3b52);pr.position.set(.16,.3,0);g.add(pr);
  var bl=caja(.16,.62,.2,col);bl.position.set(-.4,1,0);g.add(bl);
  var br=caja(.16,.62,.2,col);br.position.set(.4,1,0);g.add(br);
  var gy=sueloBot(bx,bz);
  g.position.set(bx+.5,gy,bz+.5);G.add(g);
  bots.push({id:i,nombre:NOMBRES[i%NOMBRES.length]+' '+(1+((i/NOMBRES.length)|0)),x:bx+.5,z:bz+.5,y:gy,
   hp:100,hpMax:100,vivo:true,cd:1+((i%5)*.3),obj:null,g:g,brazoR:br,yaw:0});
 }
}

/* ============================== FLUJO DE PARTIDA ========================== */
var RT={listo:false,muro:null,anillo:null,cabina:null,bloqueado:false,inmune:false,oculto:false};
var RB=mulberry32(777);
var disparoCd=0;
function vivoJugador(){return fase==='suelo'||fase==='caida'||fase==='bus'}
function vivos(){var n=0,i;for(i=0;i<bots.length;i++)if(bots[i].vivo)n++;return n}

function reiniciarPartida(){
 vida=100;escudo=0;material=0;matados=0;arma={n:'sin arma',dmg:0,cad:.5,alc:0};
 disparoCd=0;storm={f:0,t:0,x:160,z:160,r:150,aviso:-1};
 crearBots();
 for(var i=0;i<cofres.length;i++){
  cofres[i].abierto=false;cofres[i].g.visible=true;
  if(cofres[i].g.parent!==G)G.add(cofres[i].g);
 }
 var m=document.getElementById('fntFin');if(m&&m.parentNode)m.parentNode.removeChild(m);
 fase='bus';bus.t=0;bus.x=104;bus.y=44;bus.z=104;
 var me=W.me;
 me.x=bus.x;me.z=bus.z;me.y=bus.y;me.vx=0;me.vy=0;me.vz=0;me.fly=true;me.peak=me.y;
 me.pitch=-1.02;me.yaw=-Math.PI*0.75;
 try{W.setCamView(0)}catch(e){}
 crearHud();mostrarBotones(true);pintarHud();instalarDron();
}
function tirarse(){
 if(fase!=='bus')return false;
 fase='caida';
 aviso('¡A caer! Dirígete a una zona',2000);
 var t=document.getElementById('fntTirar');if(t)t.style.display='none';
 return true;
}
function aterrizar(){
 quitarCabina();
 fase='suelo';W.me.fly=false;W.me.vy=0;W.me.peak=W.me.y;
 try{W.setCamView(1)}catch(e){}
 aviso('En el suelo: abre cofres dorados y pelea',2400);
}
function dano(n){
 if(fase!=='suelo')return;
 if(RT.inmune)return;
 if(escudo>0){var a=Math.min(escudo,n);escudo-=a;n-=a}
 vida-=n;
 if(vida<=0){vida=0;derrota()}
}
function matarBot(b,porJugador){
 if(!b.vivo)return;
 b.vivo=false;b.hp=0;
 try{G.remove(b.g)}catch(e){}
 if(porJugador)matados++;
 if(fase==='suelo'&&porJugador){
  aviso('Eliminaste a '+b.nombre,1400);pitido(520,.1);
 }
 if(vivos()===0&&fase==='suelo')victoria();
}
function disparar(){
 if(fase!=='suelo')return false;
 if(!arma.dmg){aviso('Sin arma: abre un cofre dorado',1600);return false}
 if(disparoCd>0)return false;
 disparoCd=arma.cad;
 var me=W.me,i,b,mejor=null,md=1e9;
 for(i=0;i<bots.length;i++){
  b=bots[i];if(!b.vivo)continue;
  var dx=b.x-me.x,dz=b.z-me.z,d=Math.hypot(dx,dz);
  if(d>arma.alc)continue;
  var ang=Math.abs(((Math.atan2(-dx,-dz)-me.yaw+Math.PI*3)%(Math.PI*2))-Math.PI);
  if(ang>0.75)continue;
  if(d<md){md=d;mejor=b}
 }
 if(!mejor){aviso('Sin objetivo delante',900);return false}
 mejor.hp-=arma.dmg;
 trazo(me.x,me.y+1.4,me.z,mejor.x,mejor.y+1.1,mejor.z);
 if(mejor.hp<=0)matarBot(mejor,true);
 else aviso(mejor.nombre+': '+Math.max(0,Math.round(mejor.hp))+' de vida',700);
 pitido(300,.06);
 return true;
}
function trazo(x0,y0,z0,x1,y1,z1){
 if(RT.rapido)return;
 try{
  var geo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x0,y0,z0),new THREE.Vector3(x1,y1,z1)]);
  var ln=new THREE.Line(geo,new THREE.LineBasicMaterial({color:0xffe066,fog:false}));
  G.add(ln);trazos.push({l:ln,t:0.14});
 }catch(e){}
}
function abrirCofre(){
 if(fase!=='suelo')return false;
 var me=W.me,i,mejor=null,md=1e9;
 for(i=0;i<cofres.length;i++){
  var c=cofres[i];if(c.abierto)continue;
  var d=Math.hypot(c.x-me.x,c.z-me.z);
  if(d<md){md=d;mejor=c}
 }
 if(!mejor||md>3.2){aviso('Acércate a un cofre dorado',1200);return false}
 mejor.abierto=true;mejor.g.visible=false;
 var a=ARMAS[Math.floor(RB()*ARMAS.length)];
 arma=a;
 escudo=Math.min(100,escudo+50);
 aviso('¡Cofre! '+a.n+' y +50 de escudo',2400);pitido(880,.12);
 pintarHud();
 return true;
}
function picar(){
 if(fase!=='suelo')return false;
 var me=W.me,cp=Math.cos(me.pitch),dx=-Math.sin(me.yaw)*cp,dy=Math.sin(me.pitch),dz=-Math.cos(me.yaw)*cp;
 var x0=me.x,y0=me.y+1.4,z0=me.z,t;
 for(var s=0.6;s<=4.4;s+=0.3){
  var bx=Math.floor(x0+dx*s),by=Math.floor(y0+dy*s),bz=Math.floor(z0+dz*s);
  t=W.get(bx,by,bz);
  if(t&&t!==10){
   if(!W.setBlock(bx,by,bz,0))return false;
   material+=1;
   aviso('Material: '+material,900);pitido(620,.07);
   pintarHud();
   return true;
  }
 }
 aviso('Apunta a un bloque para picar',1000);
 return false;
}
function construirPared(){
 if(fase!=='suelo')return false;
 if(material<3){aviso('Necesitas 3 de material: pica con el pico',1500);return false}
 var me=W.me,fx=-Math.sin(me.yaw),fz=-Math.cos(me.yaw);
 var px=-fz,pz=fx;
 var bx=me.x+fx*2.2,bz=me.z+fz*2.2,by=Math.floor(me.y),n=0;
 for(var i=-1;i<=1;i++)for(var h=0;h<3;h++){
  var X=Math.floor(bx+px*i),Z=Math.floor(bz+pz*i),Y=by+h;
  if(W.get(X,Y,Z)===0){if(W.setBlock(X,Y,Z,B.TABLON))n++}
 }
 if(!n){aviso('No hay hueco para la pared',1000);return false}
 material-=3;
 aviso('Pared puesta ('+n+' bloques) · material '+material,1500);pitido(420,.09);
 return true;
}

/* --------------------------- pantallas de final --------------------------- */
function pantallaFin(gano){
 var viejo=document.getElementById('fntFin');if(viejo&&viejo.parentNode)viejo.parentNode.removeChild(viejo);
 var d=document.createElement('div');d.id='fntFin';
 d.style.cssText='position:fixed;inset:0;z-index:12;display:flex;flex-direction:column;align-items:center;justify-content:center;'+
  'gap:12px;font-family:system-ui,sans-serif;color:#fff;text-align:center;padding:20px;box-sizing:border-box;'+
  (gano?'background:radial-gradient(circle at 50% 40%,#1b3a6be8,#050b18f7)':'background:#2a0b12ee');
 var big=document.createElement('div');
 big.textContent=gano?'#1':'ELIMINADO';
 big.style.cssText='font:900 '+(gano?'112px':'52px')+' system-ui;letter-spacing:-3px;line-height:1;'+
  'color:'+(gano?'#ffd54a':'#ff6b6b')+';text-shadow:0 7px 0 #0007';
 d.appendChild(big);
 var t1=document.createElement('div');
 t1.textContent=gano?'¡Victoria! El último en pie':'Te eliminaron';
 t1.style.cssText='font:900 24px system-ui';
 d.appendChild(t1);
 var t2=document.createElement('div');
 t2.textContent=gano?('Eliminaciones: '+matados):('Quedaste #'+(vivos()+1)+' de '+(TOTALBOTS+1)+' · eliminaciones: '+matados);
 t2.style.cssText='font:700 15px system-ui;opacity:.88';
 d.appendChild(t2);
 var jugar=document.createElement('button');jugar.id='fntOtra';
 jugar.textContent='VOLVER A JUGAR';
 jugar.style.cssText='margin-top:10px;padding:16px 26px;border-radius:14px;border:4px solid #fff;background:#2f8f4a;'+
  'color:#fff;font:900 19px system-ui;touch-action:manipulation';
 jugar.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();reiniciarPartida()});
 d.appendChild(jugar);
 var sal=document.createElement('button');sal.id='fntSalir2';
 sal.textContent='Salir del mundo';
 sal.style.cssText='padding:12px 20px;border-radius:12px;border:3px solid #fff8;background:#0006;color:#fff;'+
  'font:800 15px system-ui;touch-action:manipulation';
 sal.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();salir()});
 d.appendChild(sal);
 document.body.appendChild(d);
 var h=document.getElementById('fntHud');if(h)h.style.display='none';
 var ids=['fntPico','fntPared','fntDisparo','fntAbrir','fntTirar','fntSalir'];
 for(var i=0;i<ids.length;i++){var e=document.getElementById(ids[i]);if(e)e.style.display='none'}
}
function victoria(){if(fase!=='suelo')return;fase='victoria';pitido(1046,.25);pantallaFin(true)}
function derrota(){if(fase==='derrota'||fase==='victoria')return;fase='derrota';pitido(160,.4);pantallaFin(false)}

/* -------------------------------- bots ----------------------------------- */
/* movimiento de un bot: prueba varios rumbos y, si todo esta tapado, empuja
   igual. Nunca se queda clavado. */
function moverBot(b,ang,sp,dt){
 var cand=[0,.7,-.7,1.4,-1.4,2.1,-2.1,3.14],i;
 for(i=0;i<cand.length;i++){
  var a=ang+cand[i];
  var nx=b.x+Math.sin(a)*sp*dt,nz=b.z+Math.cos(a)*sp*dt;
  if(W.get(Math.floor(nx),Math.floor(b.y),Math.floor(nz))===10)continue;
  b.x=clamp(nx,3,SX-3);b.z=clamp(nz,3,SZ-3);b.yaw=a;return true;
 }
 var fx=b.x+Math.sin(ang)*sp*dt,fz=b.z+Math.cos(ang)*sp*dt;
 b.x=clamp(fx,3,SX-3);b.z=clamp(fz,3,SZ-3);b.yaw=ang;return true;
}

function botsTick(dt){
 var me=W.me,i,j;
 for(i=0;i<bots.length;i++){
  var b=bots[i];if(!b.vivo)continue;
  b.cd-=dt;
  var tx=null,tz=null,td=1e9,obj=null;
  if(fase==='suelo'&&!RT.oculto){
   var dj=Math.hypot(me.x-b.x,me.z-b.z);
   if(dj<36&&dj<td){td=dj;tx=me.x;tz=me.z;obj='jugador'}
  }
  for(j=0;j<bots.length;j++){
   var o=bots[j];if(o===b||!o.vivo)continue;
   var d2=Math.hypot(o.x-b.x,o.z-b.z);
   if(d2<td){td=d2;tx=o.x;tz=o.z;obj=o}
  }
  if(tx!==null){
   var dx=tx-b.x,dz=tz-b.z;
   var ang=Math.atan2(dx,dz);
   moverBot(b,ang,3.3,dt);
   if(td<26&&b.cd<=0){
    b.cd=1.3+RB()*0.9;
    if(obj==='jugador'){
     trazo(b.x,b.y+1.3,b.z,me.x,me.y+1.2,me.z);
     dano(5+Math.floor(RB()*5));
    }else if(obj&&obj.vivo){
     obj.hp-=16+Math.floor(RB()*14);
     trazo(b.x,b.y+1.3,b.z,obj.x,obj.y+1.1,obj.z);
     if(obj.hp<=0)matarBot(obj,false);
    }
   }
  }else{
   /* sin objetivo: todos van al centro de la isla, así se encuentran */
   var cx=160-b.x,cz=160-b.z,cl=Math.hypot(cx,cz)||1;
   if(cl>4)moverBot(b,Math.atan2(cx,cz),1.9,dt);
   else moverBot(b,RB()*6.283,1.1,dt);
  }
  b.y=sueloBot(b.x,b.z);
  b.g.position.set(b.x,b.y,b.z);b.g.rotation.y=b.yaw;
 }
}

/* ------------------------------- tormenta -------------------------------- */
function stormTick(dt){
 if(fase!=='suelo')return;
 storm.t+=dt;
 var prox=FSTORM[storm.f+1];
 if(prox){
  if(storm.aviso<0&&storm.t>=prox.t-8){storm.aviso=1;aviso('¡La tormenta se cierra en 8 segundos!',2400);pitido(220,.2)}
  if(storm.t>=prox.t){storm.f++;storm.aviso=-1;aviso('La tormenta se cerró: ¡entra al círculo!',2200);pitido(180,.3)}
 }
 var a=FSTORM[storm.f],b2=FSTORM[Math.min(storm.f+1,FSTORM.length-1)];
 var prog=b2.t>a.t?Math.min(1,(storm.t-a.t)/(b2.t-a.t)):1;
 storm.r=a.r+(b2.r-a.r)*prog;
 if(RT.muro){RT.muro.scale.set(storm.r,1,storm.r);RT.muro.position.set(storm.x,32,storm.z)}
 if(RT.anillo){RT.anillo.scale.set(storm.r,storm.r,1);RT.anillo.position.set(storm.x,16.2,storm.z)}
 var d=Math.hypot(W.me.x-storm.x,W.me.z-storm.z);
 if(d>storm.r){dano([4,6,9,14][Math.min(storm.f,3)]*dt)}
}

/* ------------------------------ bucle del juego --------------------------- */
function paso(dt){
 if(!W||!G)return;
 var me=W.me,i;
 disparoCd=Math.max(0,disparoCd-dt);cdDron=Math.max(0,cdDron-dt);
 if(fase==='bus'){
  bus.t=Math.min(1,bus.t+dt/20);
  me.x=104+112*bus.t;me.z=104+112*bus.t;me.y=44;
  if(bus.t<0.08){me.pitch=-1.02;me.yaw=-Math.PI*0.75}
  me.vx=0;me.vy=0;me.vz=0;me.fly=true;
  if(bus.t>=1)tirarse();
 }else if(fase==='caida'){
  me.fly=true;me.vy=0;
  var gy=sueloY(me.x,me.z);
  me.y-=17*dt;
  if(me.y<=gy){me.y=gy;aterrizar()}
 }else if(fase==='suelo'){
  stormTick(dt);botsTick(dt);
 }
 for(i=trazos.length-1;i>=0;i--){
  trazos[i].t-=dt;
  if(trazos[i].t<=0){try{G.remove(trazos[i].l)}catch(e){}trazos.splice(i,1)}
 }
 for(i=0;i<cofres.length;i++)if(!cofres[i].abierto)cofres[i].g.rotation.y+=dt*0.8;
 if(fase!=='fuera'&&!RT.rapido)pintarHud();
}

/* ============================== ENTRADA Y SALIDA =========================== */
function enlazarBotones(){
 function on(id,fn){
  var b=document.getElementById(id);if(!b||b.__fnt)return;b.__fnt=1;
  b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();fn()});
  b.addEventListener('touchstart',function(e){e.preventDefault();e.stopPropagation();fn()},{passive:false});
 }
 on('fntPico',picar);on('fntPared',construirPared);on('fntDisparo',disparar);on('fntAbrir',abrirCofre);
 on('fntTirar',tirarse);on('fntSalir',salir);
}
function iniciar(){
 if(RT.listo)return false;
 if(!win.__w||!win.THREE)return false;
 W=win.__w;
 if(!W.camera||!W.camera.parent)return false;
 escena=W.camera.parent;
 RT.listo=true;
 crearEscena();crearHud();enlazarBotones();reiniciarPartida();
 return true;
}
function salir(){
 fase='fuera';RT.listo=false;RT.bloqueado=true;quitarCabina();
 limpiarHud();
 try{delete win.MUNDO_DRON}catch(e){}
 if(G&&escena){try{escena.remove(G)}catch(e){}}
 G=null;bots=[];cofres=[];trazos=[];
 RT.muro=null;RT.anillo=null;
 if(win.__w){
  try{win.__w.me.fly=false;win.__w.me.vy=0;win.__w.setCamView(0)}catch(e){}
 }
 return true;
}


/* --------------------------- puente con los drones ------------------------ */
/* Contrato del motor: window.MUNDO_DRON. Todas las funciones son opcionales;
   el dron llama a lo que exista y se calla lo que no. Aquí no se mueve nada
   del dron: solo se le da lo que hay que vigilar y, si dispara, el daño. */
var municionDron=30,cdDron=0;
function cofreCercano(){
 if(!W||!W.me)return null;
 var i,mejor=null,md=1e9;
 for(i=0;i<cofres.length;i++){
  var c=cofres[i];if(c.abierto)continue;
  var d=Math.hypot(c.x-W.me.x,c.z-W.me.z);
  if(d<md){md=d;mejor=c}
 }
 return mejor?{c:mejor,d:md}:null;
}
function capZona(z){z=''+z;return z.charAt(0).toUpperCase()+z.slice(1)}
function instalarDron(){
 win.MUNDO_DRON={
  fase:function(){return fase},
  jugador:function(){var m=W&&W.me;return m?{x:m.x,y:m.y,z:m.z,yaw:m.yaw}:{x:0,y:0,z:0,yaw:0}},
  enemigos:function(){
   var o=[],i;
   for(i=0;i<bots.length;i++){var b=bots[i];if(!b.vivo)continue;
    o.push({x:b.x,y:b.y,z:b.z,hp:b.hp,vivo:true,nombre:b.nombre})}
   return o},
  objetivos:function(){
   var o=[],i;
   for(i=0;i<cofres.length;i++){var c=cofres[i];if(c.abierto)continue;
    o.push({x:c.x,y:sueloY(c.x,c.z),z:c.z,nombre:'Cofre de '+capZona(c.zona)})}
   return o},
  peligros:function(){
   var o=[],i,m=W&&W.me;if(!m)return o;
   for(i=0;i<bots.length;i++){var b=bots[i];if(!b.vivo)continue;
    var d=Math.hypot(b.x-m.x,b.z-m.z);if(d>40)continue;
    o.push({tipo:'bot',x:b.x,z:b.z,dist:+d.toFixed(1),hp:Math.round(b.hp),meAtaca:b.obj==='jugador'})}
   o.sort(function(a,b2){return a.dist-b2.dist});
   return o.slice(0,6)},
  mision:function(){
   var cc=cofreCercano(),ab=0,i;
   for(i=0;i<cofres.length;i++)if(cofres[i].abierto)ab++;
   var fin=(fase==='victoria'||fase==='derrota'||fase==='fuera');
   var av='Quedan '+vivos();
   var fuera=false,m=W&&W.me;
   if(m&&fase==='suelo')fuera=Math.hypot(m.x-storm.x,m.z-storm.z)>storm.r;
   if(fase==='bus')av='Autobús: elige dónde caer';
   else if(fase==='caida')av='Cae y busca un cofre dorado';
   else if(fase==='suelo'&&fuera)av='¡Tormenta! Entra al círculo · quedan '+vivos();
   else if(fase==='suelo'&&cc)av='Quedan '+vivos()+' · cofre a '+Math.round(cc.d)+' m';
   else if(fase==='victoria')av='¡Victoria! El último en pie';
   else if(fase==='derrota')av='Eliminado';
   return {aviso:av,destino:cc?{x:cc.c.x,z:cc.c.z,nombre:'Cofre de '+capZona(cc.c.zona)}:null,
    hechos:ab,total:cofres.length,fin:fin}},
  municion:function(){return municionDron},
  disparar:function(id){
   if(fase!=='suelo'||municionDron<=0||cdDron>0)return false;
   var i,b=null;
   for(i=0;i<bots.length;i++)if(bots[i].id===id&&bots[i].vivo){b=bots[i];break}
   if(!b)return false;
   municionDron--;cdDron=.8;b.hp-=6;
   if(b.hp<=0)matarBot(b,true);
   return true}
 };
}

/* --------------------------------- arranque ------------------------------- */
function tick(ts){
 var dt=ultimoT?Math.min(.05,(ts-ultimoT)/1000):.016;
 ultimoT=ts;
 try{
  if(win.__w&&win.__w.WORLD==='fortnite'){
   W=win.__w;
   var nm=document.getElementById('nm');
   var jugando=nm&&getComputedStyle(nm).display==='none';
   if(jugando){
    if(!RT.listo&&!RT.bloqueado)iniciar();
    if(RT.listo&&G)paso(dt);
   }else{
    RT.bloqueado=false;
    if(RT.listo)mostrarBotones(false);
   }
  }
 }catch(e){if(!win.__fntErr){win.__fntErr=1;try{console.warn('[fortnite]',e)}catch(_){}}}
 win.requestAnimationFrame(tick);
}

/* ============================== API DE PRUEBAS ============================ */
win.FORTNITE={
 version:'1.0',
 estado:function(){
  return {fase:fase,vida:+vida.toFixed(1),escudo:+escudo.toFixed(1),material:material,
   arma:arma.n,danoArma:arma.dmg,vivos:vivos(),matados:matados,
   stormFase:storm.f,stormT:+storm.t.toFixed(1),stormR:+storm.r.toFixed(1),
   cofres:cofres.length,cofresAbiertos:(function(){var n=0,i;for(i=0;i<cofres.length;i++)if(cofres[i].abierto)n++;return n})(),
   jugador:{x:+(win.__w?win.__w.me.x:0).toFixed(1),y:+(win.__w?win.__w.me.y:0).toFixed(1),z:+(win.__w?win.__w.me.z:0).toFixed(1)}};
 },
 iniciar:iniciar,salir:salir,reiniciar:reiniciarPartida,
 forzar:function(f){storm.f=f;storm.t=FSTORM[f].t;storm.aviso=-1;return storm.f},
 matarTodos:function(){for(var i=0;i<bots.length;i++)if(bots[i].vivo)matarBot(bots[i],true);return vivos()},
 danar:function(n){dano(n);return {vida:vida,escudo:escudo}},
 tirar:tirarse,paso:paso,disparo:disparar,picar:picar,pared:construirPared,cofre:abrirCofre,
 inmune:function(v){RT.inmune=!!v;return RT.inmune},
 oculto:function(v){RT.oculto=!!v;return RT.oculto},
 simular:function(n,dt){var d=dt||1/60;for(var i=0;i<n;i++)paso(d);ultimoT=0;return this.estado()},
 mat:function(n){material=n;return material},
 poner:function(x,z,y){var me=win.__w.me;me.x=x;me.z=z;me.y=(y!=null?y:sueloY(x,z));me.vx=0;me.vy=0;me.vz=0;me.fly=false;me.peak=me.y;return this.estado()},
 mirar:function(yaw){win.__w.me.yaw=yaw;return win.__w.me.yaw},
 bots:function(){return bots.map(function(b){return {n:b.nombre,x:+b.x.toFixed(1),z:+b.z.toFixed(1),hp:Math.round(b.hp),vivo:b.vivo}})},
 cofresLista:function(){return cofres.map(function(c){return {x:c.x,z:c.z,zona:c.zona,abierto:c.abierto}})},
 /* lanza la partida entera desde el autobús hasta el final, sin dibujar */
 medir:medirTodo
};

/* ============================== MEDICIÓN ================================== */
function medirTodo(){
 var t0=Date.now(),r={};
 RT.rapido=true;
 var H0=M.__fortniteHuella||'';
 r.huella=H0;
 r.cofres=cofres.length;
 r.cofresPorZona=(function(){var m={},i;for(i=0;i<cofres.length;i++){m[cofres[i].zona]=(m[cofres[i].zona]||0)+1}return m})();
 /* 1. autobús -> caída -> suelo */
 reiniciarPartida();
 var est0=this.estado();
 var y0=win.__w.me.y;
 r.bus={fase:est0.fase,yInicio:+y0.toFixed(1),x:+win.__w.me.x.toFixed(1)};
 var caida=false,suelo=false,tCaida=0;
 for(var i=0;i<60*40&&!suelo;i++){
  paso(1/60);
  if(fase==='caida'&&!caida){caida=true;tCaida=i/60;tirarse()}
  if(fase==='suelo')suelo=true;
 }
 r.salto={seTiro:caida,faseFinal:fase,ySuelo:+win.__w.me.y.toFixed(1),suelo:suelo};
 /* 2. tormenta: vida antes/después fuera del círculo */
 var me=win.__w.me;
 me.x=20;me.z=20;me.y=sueloY(20,20);me.fly=false;
 vida=100;escudo=0;storm={f:0,t:0,x:160,z:160,r:150,aviso:-1};
 var vAntes=vida;
 /* fuerza la fase 2 de la tormenta y pone al jugador lejos del centro */
 storm.f=2;storm.t=FSTORM[2].t;
 for(i=0;i<60*4;i++)paso(1/60);
 r.tormenta={vidaAntes:vAntes,vidaDespues:+vida.toFixed(1),escudoDespues:+escudo.toFixed(1),
  radio:+storm.r.toFixed(1),distanciaCentro:+Math.hypot(me.x-storm.x,me.z-storm.z).toFixed(1),
  fase:storm.f,haceDano:vida<vAntes};
 /* 3. cofre: da arma y escudo */
 reiniciarPartida();paso(1/60);
 for(i=0;i<60*40&&fase!=='suelo';i++){if(fase==='bus')tirarse();paso(1/60)}
 var c=cofres[0];
 me.x=c.x;me.z=c.z;me.y=sueloY(c.x,c.z);me.fly=false;
 var armaAntes=arma.n,escAntes=escudo;
 var ok=abrirCofre();
 r.cofre={abierto:ok,armaAntes:armaAntes,armaDespues:arma.n,dano:arma.dmg,
  escudoAntes:escAntes,escudoDespues:escudo,cofresAbiertos:this.estado().cofresAbiertos};
 /* 4. pico: suma material */
 material=0;
 me.x=160;me.z=245;me.y=sueloY(160,245);me.pitch=-1.2;me.yaw=0;
 var matAntes=material,pico=picar();
 r.pico={materialAntes:matAntes,materialDespues:material,pico:!!pico};
 /* 5. pared: se construye con material */
 material=9;
 me.x=160;me.z=240;me.y=sueloY(160,240);me.yaw=0;me.pitch=0;
 var bloquesAntes=0,i2;
 for(i2=-1;i2<=1;i2++)for(var h=0;h<3;h++){
  var X=Math.floor(me.x+Math.sin(0)*-2.2),Z=Math.floor(me.z-Math.cos(0)*2.2);
  if(win.__w.get(Math.floor(me.x)+i2,Math.floor(me.y)+h,Math.floor(me.z-2.2))===B.TABLON)bloquesAntes++;
 }
 var paredOk=construirPared();
 var puestos=0;
 for(i2=-1;i2<=1;i2++)for(var h2=0;h2<3;h2++){
  if(win.__w.get(Math.floor(me.x)+i2,Math.floor(me.y)+h2,Math.floor(me.z-2.2))===B.TABLON)puestos++;
 }
 r.pared={construida:!!paredOk,bloquesPuestos:puestos,materialDespues:material};
 /* 6. bots: bajan de número hasta que queda uno */
 reiniciarPartida();paso(1/60);
 for(i=0;i<60*40&&fase!=='suelo';i++){if(fase==='bus')tirarse();paso(1/60)}
 /* el jugador se aparta para que los bots peleen entre ellos */
 me.x=24;me.z=24;me.y=sueloY(24,24);me.fly=false;
 vida=100;escudo=0;
 RT.inmune=true;RT.oculto=true;
 var hist=[vivos()],tt=0;
 for(i=0;i<60*180;i++){
  paso(1/60);
  if(i%300===0)hist.push(vivos());
  if(fase==='victoria'||fase==='derrota')break;
 }
 tt=i/60;
 RT.inmune=false;RT.oculto=false;
 r.bots={inicio:TOTALBOTS,historial:hist,final:vivos(),fase:fase,
  bajan:hist[hist.length-1]<hist[0],segundos:+tt.toFixed(1),
  quedaUno:vivos()<=1};
 /* 6b. un bot dispara al jugador: la vida baja */
 reiniciarPartida();paso(1/60);
 for(i=0;i<60*40&&fase!=='suelo';i++){if(fase==='bus')tirarse();paso(1/60)}
 var bb=null;for(i=0;i<bots.length;i++)if(bots[i].vivo){bb=bots[i];break}
 me.x=bb.x+4;me.z=bb.z;me.y=sueloY(me.x,me.z);me.fly=false;
 vida=100;escudo=0;
 var v0=vida,esc0=escudo;
 for(i=0;i<60*8;i++)paso(1/60);
 r.botsContraJugador={vidaAntes:v0,vidaDespues:+vida.toFixed(1),escudoDespues:+escudo.toFixed(1),
  bot:bb.nombre,baja:vida<v0};
 /* 7. victoria con "#1" */
 reiniciarPartida();paso(1/60);
 for(i=0;i<60*40&&fase!=='suelo';i++){if(fase==='bus')tirarse();paso(1/60)}
 for(i=0;i<bots.length;i++)if(bots[i].vivo)matarBot(bots[i],true);
 var finEl=document.getElementById('fntFin');
 r.victoria={fase:fase,pantalla:!!finEl,texto:finEl?finEl.textContent.slice(0,60):''};
 /* 8. derrota */
 reiniciarPartida();paso(1/60);
 for(i=0;i<60*40&&fase!=='suelo';i++){if(fase==='bus')tirarse();paso(1/60)}
 vida=8;escudo=0;dano(20);
 var fin2=document.getElementById('fntFin');
 r.derrota={fase:fase,pantalla:!!fin2,texto:fin2?fin2.textContent.slice(0,60):''};
 /* 9. salir limpia el HUD */
 salir();
 r.salida={hudQueda:!!document.getElementById('fntHud'),finQueda:!!document.getElementById('fntFin'),
  botonesQuedan:['fntPico','fntPared','fntDisparo','fntAbrir','fntTirar','fntSalir'].filter(function(id){return !!document.getElementById(id)}),
  fase:fase};
 r.ms=Date.now()-t0;
 RT.rapido=false;
 return r;
}

/* --------------------- miniatura del menú (window.PORTADAS) --------------- */
(function(){
 try{
  if(typeof document==='undefined')return;
  win.PORTADAS=win.PORTADAS||{};
  if(win.PORTADAS.fortnite)return;
  var cv=document.createElement('canvas');cv.width=320;cv.height=150;
  var g=cv.getContext('2d');
  var sky=g.createLinearGradient(0,0,0,150);
  sky.addColorStop(0,'#4a90d9');sky.addColorStop(.55,'#a8d8f0');sky.addColorStop(1,'#cfe9f7');
  g.fillStyle=sky;g.fillRect(0,0,320,150);
  g.fillStyle='#ffffffcc';
  for(var i=0;i<4;i++){g.beginPath();g.ellipse(40+i*78,18+(i%2)*8,24,8,0,0,6.3);g.fill()}
  /* mar */
  g.fillStyle='#2f8fc4';g.fillRect(0,104,320,46);
  g.fillStyle='#3fa4d8';g.fillRect(0,110,320,40);
  /* isla */
  g.fillStyle='#5aa84a';g.beginPath();g.moveTo(60,108);g.quadraticCurveTo(160,74,262,108);g.lineTo(250,116);g.quadraticCurveTo(160,96,72,116);g.closePath();g.fill();
  g.fillStyle='#4a9440';g.fillRect(74,100,190,10);
  /* ciudad: torres */
  g.fillStyle='#8b8b8b';g.fillRect(104,74,16,28);g.fillRect(126,64,14,38);g.fillRect(146,80,18,22);
  g.fillStyle='#9b9b9b';g.fillRect(168,70,15,32);
  g.fillStyle='#ffe066';for(i=0;i<5;i++){g.fillRect(107+i*4,78+i*3,3,3);g.fillRect(130,68+i*5,3,3)}
  /* granja: granero rojo y silo */
  g.fillStyle='#b03a2e';g.fillRect(206,84,26,18);
  g.fillStyle='#7a2b22';g.beginPath();g.moveTo(202,84);g.lineTo(219,74);g.lineTo(236,84);g.closePath();g.fill();
  g.fillStyle='#cfd8dc';g.fillRect(236,80,10,22);
  /* colina con atalaya */
  g.fillStyle='#4f9a44';g.beginPath();g.moveTo(56,108);g.quadraticCurveTo(76,86,96,108);g.closePath();g.fill();
  g.fillStyle='#8a5a2b';g.fillRect(72,84,8,14);g.fillStyle='#c0392b';g.fillRect(80,82,10,5);
  /* lago */
  g.fillStyle='#2f7fd0';g.beginPath();g.ellipse(268,100,20,7,0,0,6.3);g.fill();
  /* tormenta: círculo morado */
  g.strokeStyle='#a855f7';g.lineWidth=3;g.beginPath();g.arc(160,96,104,Math.PI*0.06,Math.PI*0.94);g.stroke();
  /* autobús azul en el cielo */
  g.fillStyle='#2c5f9e';g.fillRect(38,34,74,20);
  g.fillStyle='#1d4470';g.fillRect(38,50,74,5);
  g.fillStyle='#bfe3ff';g.fillRect(42,38,12,9);g.fillRect(58,38,12,9);g.fillRect(74,38,12,9);g.fillRect(90,38,12,9);
  g.fillStyle='#111';g.beginPath();g.arc(52,56,5,0,6.3);g.fill();g.beginPath();g.arc(98,56,5,0,6.3);g.fill();
  g.fillStyle='#e8462d';g.fillRect(108,36,10,10);
  win.PORTADAS.fortnite=cv.toDataURL('image/jpeg',0.82);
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
