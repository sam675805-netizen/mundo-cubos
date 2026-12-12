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
/* 11 dic 21:57 · Sam (18:46) pide el mundo "Luck Royale": la tarjeta LUCK ROYALE
   del lobby abre este mismo mundo (?w=fortnite) y aqui se presenta con ese
   nombre, en el HUD y en las pantallas de final. La isla no cambia. */
M.nombres.fortnite='Luck Royale';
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
var vida=100,escudo=0,matados=0;
var TOTALBOTS=12;
var bots=[],cofres=[],trazos=[];
var bus={t:0,x:0,y:0,z:0};
/* autobús de batalla: cruza la isla en línea recta, con globo y ruta en el mapa */
var AGACHADO=false;
var BUS={x0:24,z0:160,x1:296,z1:160,y:56,dur:26,t:0,g:null,paraca:null,ruta:[],cayendo:false}; /* la ruta se queda DENTRO de la isla (0..319): antes iba de -26 a 346 y el jugador podia saltar y caer fuera del mapa */
var storm={f:0,t:0,x:160,z:160,r:150,aviso:-1};
var FSTORM=[{r:150,t:0},{r:92,t:40},{r:56,t:85},{r:24,t:130}];
var ultimoT=0,avisoT=0;

/* ======================= ARMAS, MUNICIÓN E INVENTARIO ===================== */
/* Rarezas: 1 común gris, 2 rara verde, 3 épica azul, 4 legendaria morada,
   5 mítica dorada. Cada arma tiene daño, cadencia, cargador, recarga,
   dispersión, alcance y su tipo de munición. */
var ARMAS={
 pistola:{n:'Pistola',ab:'PST',dmg:24,cad:.35,cap:16,rec:1.4,disp:.02,alc:60,am:'ligera',pel:1},
 subfusil:{n:'Subfusil',ab:'SUB',dmg:17,cad:.09,cap:30,rec:2.0,disp:.07,alc:40,am:'ligera',pel:1},
 escopeta:{n:'Escopeta',ab:'ESC',dmg:88,cad:.90,cap:5,rec:2.6,disp:.16,alc:18,am:'escopeta',pel:8},
 rifle:{n:'Rifle de asalto',ab:'RIF',dmg:30,cad:.16,cap:30,rec:2.2,disp:.04,alc:80,am:'media',pel:1},
 francotirador:{n:'Francotirador',ab:'FRN',dmg:105,cad:1.6,cap:5,rec:3.0,disp:.004,alc:200,am:'pesada',pel:1}
};
var RAR={1:{n:'Común',c:'#b0b6bd'},2:{n:'Rara',c:'#4ad66d'},3:{n:'Épica',c:'#4a9bff'},4:{n:'Legendaria',c:'#b56cff'},5:{n:'Mítica',c:'#ffc93c'}};
var CURAS={
 mini:{n:'Mini escudo',tipo:'escudo',q:25,dur:2.0,ab:'MINI'},
 grande:{n:'Escudo grande',tipo:'escudo',q:50,dur:4.0,ab:'ESC+'},
 vendas:{n:'Vendas',tipo:'vida',q:15,dur:3.5,ab:'VEN'},
 botiquin:{n:'Botiquín',tipo:'vida',q:60,dur:6.0,ab:'BOT'}
};
var MUNI=['ligera','media','pesada','escopeta'];
var INV=[null,null,null,null,null];   /* 5 huecos: {tipo:'arma',k,rareza,balas} o {tipo:'cura',k,n} */
var SEL=0;                            /* hueco elegido 0..4, -1 = pico */
var PICO={desgaste:100};
var AM={ligera:0,media:0,pesada:0,escopeta:0};
var MAT={madera:0,piedra:0,metal:0};
var MATSEL='madera';
var PIEZA='pared';
var MODO=false;                        /* modo construir */
var usando=null;                       /* {slot,t,dur,nombre} */
var recargando=0;
var loot=[];                           /* {tipo,x,y,z,g,it} */
var PIEZAS=['pared','rampa','piso','techo'];
var COSTE=10;                          /* material por pieza */
var BLOQUEMAT={madera:11,piedra:12,metal:21};
var TOTALBOTS0=12;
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
var ICO={
 pistola:'<path d="M2 7h15v3.4h-3.6l-1.7 2.6h-3l-.9-2.6H2z" fill="#fff"/><rect x="3.2" y="11" width="3.4" height="6.6" rx="1" fill="#fff"/>',
 ladrillo:'<rect x="2.5" y="5.5" width="19" height="13" rx="1" fill="none" stroke="#fff" stroke-width="1.8"/><path d="M2.5 12h19M12 5.5V12M7 12v6.5M17 12v6.5" stroke="#fff" stroke-width="1.8" fill="none"/>',
 abajo:'<path d="M12 3.5v11M6 9.5l6 6 6-6" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
 bala:'<path d="M12 2.5c2.6 3 3.6 5.6 3.6 8.2a3.6 3.6 0 1 1-7.2 0c0-2.6 1-5.2 3.6-8.2z" fill="#fff"/><rect x="10.6" y="14.5" width="2.8" height="7" fill="#fff"/>',
 aviso:'<path d="M12 3 2 21h20z" fill="none" stroke="#fff" stroke-width="2"/><rect x="11" y="9" width="2" height="6" fill="#fff"/><rect x="11" y="17" width="2" height="2" fill="#fff"/>',
 entrar:'<path d="M4 12h11M11 7l5 5-5 5" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M19 4v16" stroke="#fff" stroke-width="2.4"/>',
 salir:'<path d="M20 12H9M13 7l-5 5 5 5" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 4v16" stroke="#fff" stroke-width="2.4"/>',
 pico:'<path d="M3 20 14 9" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><path d="M9 4c5-1 10 2 12 7-4-3-8-3-12-2z" fill="#fff"/>',
 mano:'<rect x="5.5" y="9" width="13" height="7.5" rx="3.2" fill="#fff"/><rect x="6.6" y="4" width="2.2" height="6" rx="1" fill="#fff"/><rect x="9.6" y="2.8" width="2.2" height="7.2" rx="1" fill="#fff"/><rect x="12.6" y="3.6" width="2.2" height="6.4" rx="1" fill="#fff"/><rect x="15.4" y="6" width="2.2" height="4.6" rx="1" fill="#fff"/>'
};
var rotulo=function(size,icono,txt){
 var fs=size>=80?10:(size>=60?8:7);
 var ic=Math.round(size*0.34);
 return '<svg viewBox="0 0 24 24" width="'+ic+'" height="'+ic+'" style="display:block">'+(ICO[icono]||ICO.pistola)+'</svg>'+
  '<span style="display:block;width:'+(size-6)+'px;font-size:'+fs+'px;line-height:1;white-space:nowrap;overflow:hidden;text-align:center;font-weight:800">'+txt+'</span>';
};
/* piezas del motor que no van en el modo Fortnite */
function ocultarMotor(){
 if(!win.__w||win.__w.WORLD!=='fortnite')return;
 if(!document.getElementById('fntCss')){
  var st=document.createElement('style');st.id='fntCss';
  st.textContent='#hearts,#mm,#status,#recBtn,#verTag,#stick .arr{display:none!important}'+
   '.mcdr-btn{left:auto!important;right:8px!important;top:auto!important;bottom:calc(max(6px,env(safe-area-inset-bottom)) + 282px)!important;'+
   'width:52px!important;height:52px!important;border-radius:50%!important;padding:0!important;font-size:8px!important;'+
   'line-height:1!important;background:#0b1a2e55!important;border:2px solid #ffffff88!important;color:#fff!important;'+
   'box-shadow:0 2px 8px #0005!important;z-index:8!important;overflow:hidden!important;text-align:center!important}';
  document.head.appendChild(st);
 }
 function hide(id){var e=document.getElementById(id);if(e)e.style.display='none'}
 hide('hearts');hide('mm');hide('status');hide('recBtn');hide('verTag');
 var st=document.getElementById('stick');
 if(st){var a=st.querySelectorAll('.arr');for(var i=0;i<a.length;i++)a[i].style.display='none'}
 var jb=document.getElementById('bJump');
 if(jb){jb.style.left='auto';jb.style.right='104px';jb.style.top='auto';
  jb.style.bottom='calc(max(6px,env(safe-area-inset-bottom)) + 8px)';jb.style.width='66px';jb.style.height='66px'}
 var bc=document.getElementById('bChat');
 if(bc){bc.style.left='auto';bc.style.right='58px';bc.style.bottom='auto';
  bc.style.top='calc(max(8px,env(safe-area-inset-top)) + 6px)';bc.style.width='40px';bc.style.height='40px'}
 var bm=document.getElementById('bMenu');
 if(bm){bm.style.left='auto';bm.style.right='10px';bm.style.bottom='auto';
  bm.style.top='calc(max(8px,env(safe-area-inset-top)) + 6px)';bm.style.width='40px';bm.style.height='40px'}
}
function taparCharlaBots(){
 var els=document.querySelectorAll('body div'),i,e,t,b;
 for(i=0;i<els.length;i++){
  e=els[i];
  if(e.children.length>3)continue;
  t=(e.textContent||'');
  if(!t||t.length>140)continue;
  if(!/^[A-ZÁÉÍÓÚÑ][a-záéíóúñ]{2,11}:\s/.test(t))continue;
  if(getComputedStyle(e).display==='none')continue;
  b=e.getBoundingClientRect();
  if(b.width<20||b.width>330)continue;
  e.style.display='none';
 }
}
function crearHud(){
 if(!win.__w||win.__w.WORLD!=='fortnite')return;
 if(document.getElementById('fntHud'))return;
 ocultarMotor();
 var d=document.createElement('div');d.id='fntHud';
 d.style.cssText='position:fixed;inset:0;z-index:7;pointer-events:none;font-family:system-ui,sans-serif;display:none';
 d.innerHTML=
  '<canvas id="fntMiniC" width="184" height="184" style="position:absolute;left:8px;top:calc(max(8px,env(safe-area-inset-top)) + 0px);width:92px;height:92px;border-radius:12px;border:2px solid #ffffff55;background:#0d2137cc;pointer-events:auto"></canvas>'+
  '<div id="fntConta" style="position:absolute;left:8px;top:calc(max(8px,env(safe-area-inset-top)) + 98px);width:96px;color:#fff;font:800 9px system-ui;line-height:1.35;text-shadow:0 1px 2px #000;text-align:left"></div>'+
  '<canvas id="fntBruj" width="240" height="40" style="position:absolute;left:50%;transform:translateX(-50%);top:calc(max(6px,env(safe-area-inset-top)) + 0px);width:120px;height:20px"></canvas>'+
  '<div id="fntObj" style="position:absolute;left:50%;transform:translateX(-50%);top:calc(max(6px,env(safe-area-inset-top)) + 24px);width:150px;color:#fff;font:800 10px system-ui;line-height:1.3;text-align:center;text-shadow:0 1px 3px #000"></div>'+
  '<div id="fntMsg" style="position:absolute;left:50%;transform:translateX(-50%);top:26%;max-width:80vw;text-align:center;pointer-events:none;color:#fff;padding:6px 12px;border-radius:10px;font:800 13px system-ui;text-shadow:0 1px 3px #000;opacity:0;transition:opacity .3s"></div>'+
  '<div id="fntVit" style="position:absolute;left:38px;bottom:calc(max(6px,env(safe-area-inset-bottom)) + 262px);width:196px">'+
   '<div style="height:6px;background:#0008;border:1px solid #ffffff55;border-radius:4px;overflow:hidden">'+
    '<div id="fntEscB" style="height:100%;width:0%;background:#4aa8ff"></div></div>'+
   '<div style="height:9px;margin-top:2px;background:#0008;border:1px solid #ffffff66;border-radius:5px;overflow:hidden">'+
    '<div id="fntVidaB" style="height:100%;width:100%;background:#4cd964"></div></div>'+
  '</div>'+
  '<div id="fntVitT" style="position:absolute;left:38px;bottom:calc(max(6px,env(safe-area-inset-bottom)) + 280px);color:#fff;font:800 9px system-ui;text-shadow:0 1px 2px #000;width:196px">100 + 0</div>'+
  '<div id="fntVeh" style="position:absolute;left:50%;transform:translateX(-50%);top:calc(max(6px,env(safe-area-inset-top)) + 62px);color:#fff;font:800 10px system-ui;text-shadow:0 1px 3px #000;white-space:nowrap"></div>'+
  '<div id="fntMat" style="position:absolute;left:258px;bottom:calc(max(6px,env(safe-area-inset-bottom)) + 230px);color:#fff;font:800 9px system-ui;line-height:1.35;text-shadow:0 1px 2px #000"></div>';
 document.body.appendChild(d);
 var mk=function(id,label,sub,size){
  var b=document.createElement('button');b.id=id;
  b.style.cssText='position:fixed;z-index:8;border-radius:50%;border:2px solid #ffffff88;background:#0b1a2e55;color:#fff;'+
   'display:none;flex-direction:column;align-items:center;justify-content:center;gap:1px;line-height:1;padding:2px;'+
   'box-sizing:border-box;overflow:hidden;text-align:center;touch-action:manipulation;pointer-events:auto;'+
   'box-shadow:0 2px 8px #0005;backdrop-filter:blur(1px)';
  b.style.width=size+'px';b.style.height=size+'px';
  b.innerHTML=rotulo(size,label,sub);
  document.body.appendChild(b);return b;
 };
 var put=function(b,rightPx,bottomPx){b.style.left='auto';b.style.right=rightPx+'px';b.style.top='auto';b.style.bottom='calc(max(6px,env(safe-area-inset-bottom)) + '+bottomPx+'px)'};
 put(mk('fntDisparo','pistola','DISPARO',96),4,4);
 put(mk('fntConstruir','ladrillo','CONSTRUIR',56),8,106);
 put(mk('fntAgachar','abajo','AGACHARSE',56),72,106);
 put(mk('fntRecargar','bala','RECARGAR',56),8,170);
 put(mk('fntCoger','mano','COGER',56),72,170);
 var ag=document.getElementById('fntAgachar');
 if(ag)ag.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();agacharse()});
 var tir=document.createElement('button');tir.id='fntTirar';
 tir.style.cssText='position:fixed;z-index:9;right:calc(env(safe-area-inset-right) + 106px);bottom:calc(max(12px,env(safe-area-inset-bottom)) + 6px);'+
  'padding:12px 18px;border-radius:14px;border:3px solid #fff;background:#e8462d;color:#fff;font:900 17px system-ui;'+
  'display:none;touch-action:manipulation;pointer-events:auto;box-shadow:0 4px 16px #0008';
 tir.textContent='TIRARSE';
 /* biblioteca/controles.js lo manda a top:410px (fuera de pantalla en horizontal): se fija abajo a la derecha */
 tir.style.setProperty('top','auto','important');
 tir.style.setProperty('left','auto','important');
 tir.style.setProperty('bottom','calc(max(12px,env(safe-area-inset-bottom)) + 6px)','important');
 tir.style.setProperty('right','calc(env(safe-area-inset-right) + 106px)','important');
 document.body.appendChild(tir);
 /* 12 dic · PARCHE 3 (solo vertical). En vertical el engranaje de ajustes del
    motor (⚙, z-index 12, x 232-276 y 794-838) caia encima de TIRARSE
    (x 236-284 y 778-826) y le tapaba media etiqueta. Aqui solo se mueve
    TIRARSE, y solo cuando la pantalla es vertical: centrado y mas grande,
    por encima de los pulgares. En horizontal se queda exactamente donde
    estaba. No se toca el engranaje ni pad-final.js: este boton es de este
    modulo. Va con una rama por orientacion en vez de @media porque los
    valores de posicion de TIRARSE ya van con setProperty(...,'important')
    en linea, y un estilo en linea con !important le gana a cualquier regla
    de hoja de estilos, tambien a una con @media. */
 function colocaTirar(){
  var t=document.getElementById('fntTirar');if(!t)return;
  var vertical=win.innerHeight>win.innerWidth;
  if(vertical){
   t.style.setProperty('left','50%','important');
   t.style.setProperty('right','auto','important');
   t.style.setProperty('transform','translateX(-50%)','important');
   t.style.setProperty('bottom','calc(max(6px,env(safe-area-inset-bottom)) + 150px)','important');
   t.style.setProperty('width','104px','important');
   t.style.setProperty('height','58px','important');
   t.style.setProperty('font-size','19px','important');
   t.style.setProperty('z-index','10','important');
  }else{
   t.style.setProperty('left','auto','important');
   t.style.setProperty('right','calc(env(safe-area-inset-right) + 106px)','important');
   t.style.setProperty('transform','none','important');
   t.style.setProperty('bottom','calc(max(12px,env(safe-area-inset-bottom)) + 6px)','important');
   t.style.setProperty('width','','important');
   t.style.setProperty('height','','important');
   t.style.setProperty('font-size','','important');
   t.style.setProperty('z-index','9','important');
  }
 }
 colocaTirar();
 win.addEventListener('resize',colocaTirar);
 win.addEventListener('orientationchange',colocaTirar);
 /* la salida al menú vive en la raíz (icono global): aquí no se dibuja ✕ */
 /* hotbar de 6 abajo al centro, con el bote de basura al final */
 var bar=document.createElement('div');bar.id='fntBar';
 bar.style.cssText='position:fixed;left:38px;bottom:calc(max(6px,env(safe-area-inset-bottom)) + 230px);z-index:8;'+
  'display:flex;gap:3px;pointer-events:auto;align-items:flex-end';
 document.body.appendChild(bar);
 for(var i=0;i<6;i++){
  var sl=document.createElement('div');sl.id='fntS'+i;sl.setAttribute('data-i',i);
  sl.style.cssText='width:30px;height:32px;border-radius:6px;border:2px solid #ffffff55;background:#0b1a2e55;'+
   'color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;'+
   'font:800 11px system-ui;line-height:1;touch-action:manipulation;position:relative';
  bar.appendChild(sl);
 }
 var trash=document.createElement('div');trash.id='fntTrash';trash.setAttribute('data-i','6');
 trash.style.cssText='width:18px;height:32px;border-radius:6px;border:2px solid #ffffff33;background:#0b1a2e44;'+
  'color:#ffb4b4;display:flex;align-items:center;justify-content:center;font:800 11px system-ui;touch-action:manipulation';
 trash.innerHTML='&#10005;';
 bar.appendChild(trash);
 bar.addEventListener('click',function(e){
  var t=e.target;while(t&&t!==bar&&!t.getAttribute('data-i'))t=t.parentNode;
  if(!t||t===bar)return;
  e.preventDefault();e.stopPropagation();
  var k=+t.getAttribute('data-i');
  if(k===6){soltar();return}
  if(MODO){if(k<4)ponerPiezaSel(PIEZAS[k])}
  else cambiar(k===5?-1:k);
 });
 crearMapa();
 var mi=document.getElementById('fntMiniC');
 if(mi)mi.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();abrirMapa()});
}

/* hotbar: inventario o piezas, con la municion en la esquina */
var barraSig='';
function pintarBarra(){
 var bar=document.getElementById('fntBar');if(!bar)return;
 var sig='',i,sl,it;
 for(i=0;i<6;i++){
  it=(i<5)?INV[i]:null;
  sig+=MODO+'|'+PIEZA+'|'+SEL+'|'+(it?it.tipo+it.k+(it.balas||it.n):'-')+'|'+(i===5?PICO.desgaste:'')+'|';
 }
 if(sig===barraSig)return;
 barraSig=sig;
 for(i=0;i<6;i++){
  sl=document.getElementById('fntS'+i);if(!sl)continue;
  var txt='',sub='',col='#8fa0b3',on=false;
  if(MODO){
   if(i<4){txt=PIEZAS[i].slice(0,3).toUpperCase();col=(PIEZA===PIEZAS[i])?'#ffd166':'#9fb0c4';on=(PIEZA===PIEZAS[i])}
   else{sl.style.display='none';continue}
  }else if(i===5){
   txt='&#9935;';sub=PICO.desgaste+'%';col=(SEL<0)?'#ffd166':'#9fb0c4';on=(SEL<0);
  }else{
   it=INV[i];
   if(it){txt=abItem(it);sub=(it.tipo==='arma')?(''+it.balas):('x'+it.n);col=colorItem(it);on=(SEL===i)}
   else{sl.style.display='none';continue}
  }
  sl.style.display='flex';
  sl.style.borderColor=on?'#ffd166':'#ffffff55';
  sl.style.background=on?'#1d355788':'#0b1a2e55';
  sl.innerHTML='<span style="color:'+col+';font-size:11px">'+txt+'</span>'+
   (sub?'<span style="position:absolute;right:1px;bottom:0;font:800 8px system-ui;color:#cfe0f0">'+sub+'</span>':'');
 }
}
function cofreCerca(){
 if(!W||!W.me)return null;
 var i,mejor=null,md=3.2;
 for(i=0;i<cofres.length;i++){
  var c=cofres[i];if(c.abierto)continue;
  var d=Math.hypot(c.x-W.me.x,c.z-W.me.z);
  if(d<md){md=d;mejor=c}
 }
 return mejor;
}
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
function mmss(ms){var s=Math.max(0,Math.floor(ms/1000));return Math.floor(s/60)+':'+('0'+(s%60)).slice(-2)}
function pintarHud(){
 if(RT.hudRoto)return;
 if(!document.getElementById('fntHud'))return;
 var i,vivos=0;for(i=0;i<bots.length;i++)if(bots[i].vivo)vivos++;
 var seg=0;
 if(fase==='suelo'||fase==='caida'){
  var prox=FSTORM[Math.min(storm.f+1,FSTORM.length-1)];seg=Math.max(0,Math.ceil(prox.t-storm.t));
 }
 if(fase==='suelo'&&!RT.tIni)RT.tIni=Date.now();
 /* objetivo: debajo de la brujula, arriba al centro */
 var obj=document.getElementById('fntObj');
 if(obj){
  var abiertos=0;for(i=0;i<cofres.length;i++)if(cofres[i].abierto)abiertos++;
  var l1='',l2='';
  if(fase==='bus'){l1='Salta del dron';l2='Elige dónde caer'}
  else if(fase==='caida'){l1='Cayendo';l2='Abre el paracaídas con SALTO'}
  else if(fase==='suelo'){l1='Cofres '+abiertos+'/3 · Bajas '+matados;l2='Quedan '+vivos+' · Tormenta '+seg+'s'}
  else {l1='';l2=''}
  var txt=l1?(l1+'<br>'+l2):l2;
  if(obj.getAttribute('data-t')!==txt){obj.setAttribute('data-t',txt);obj.innerHTML=txt}
 }
 /* vida y escudo */
 var vb=document.getElementById('fntVidaB'),eb=document.getElementById('fntEscB'),vt=document.getElementById('fntVitT');
 if(vb)vb.style.width=Math.max(0,Math.min(100,vida))+'%';
 if(eb)eb.style.width=Math.max(0,Math.min(100,escudo))+'%';
 if(vt){var tv=Math.round(Math.max(0,vida))+' + '+Math.round(Math.max(0,escudo));
  if(usando)tv='Usando '+usando.nombre+' '+Math.round(100*(1-usando.t/usando.dur))+'%';
  if(vt.textContent!==tv)vt.textContent=tv}
 /* materiales a la derecha del hotbar */
 var mt=document.getElementById('fntMat');
 if(mt){var tm='<span style="color:#c89b6a">MAD '+MAT.madera+'</span><br><span style="color:#a9b4bf">PIE '+MAT.piedra+'</span><br><span style="color:#8fb8e0">MET '+MAT.metal+'</span>';
  if(mt.getAttribute('data-t')!==tm){mt.setAttribute('data-t',tm);mt.innerHTML=tm}}
 /* contadores bajo el minimapa: materiales, municion y reloj */
 var ct=document.getElementById('fntConta');
 if(ct){
  var balas=0,ar0;for(i=0;i<5;i++){ar0=INV[i];if(ar0&&ar0.tipo==='arma')balas+=ar0.balas}
  var tc='<span style="color:#c89b6a">'+MAT.madera+'</span> <span style="color:#a9b4bf">'+MAT.piedra+'</span> <span style="color:#8fb8e0">'+MAT.metal+'</span><br>'+
   '&#9201; '+mmss(RT.tIni?Date.now()-RT.tIni:0)+' · '+balas+' balas';
  if(ct.getAttribute('data-t')!==tc){ct.setAttribute('data-t',tc);ct.innerHTML=tc}
 }
 /* botones (con el mapa abierto el HUD queda oculto) */
 if(MAPA.ab){pintarBarra();return}
 var suelo=(fase==='suelo');
 var d=document.getElementById('fntDisparo'),c2=document.getElementById('fntConstruir'),
     cg=document.getElementById('fntCoger'),rc=document.getElementById('fntRecargar'),
     ag2=document.getElementById('fntAgachar');
 var ar=armaActual(),df=ar?ARMAS[ar.k]:null;
 if(d){
  d.style.display=suelo?'flex':'none';
  var lab=MODO?'PONER':(ar?'DISPARO':(SEL<0?'GOLPEAR':(curaActual()?'USAR':'SIN ARMA')));
  if(d.getAttribute('data-lab')!==lab){d.setAttribute('data-lab',lab);
   d.innerHTML=rotulo(96,(MODO?'ladrillo':(ar?'pistola':(SEL<0?'pico':'aviso'))),lab);
   d.style.borderColor=(lab==='SIN ARMA')?'#ff9a9a':'#ffffff88'}
 }
 if(c2){c2.style.display=suelo?'flex':'none';
  if(!c2.getAttribute('data-lab')){c2.setAttribute('data-lab','1');c2.innerHTML=rotulo(56,'ladrillo','CONSTRUIR')}}
 if(ag2){ag2.style.display=suelo?'flex':'none';
  var labA=AGACHADO?'DE PIE':'AGACHARSE';
  if(ag2.getAttribute('data-lab')!==labA){ag2.setAttribute('data-lab',labA);
   ag2.innerHTML=rotulo(56,'abajo',labA);ag2.style.background=AGACHADO?'#2f8f4a88':'#0b1a2e55'}}
 if(cg){var vc=vehCerca(),hay=(lootCercano()||cofreCerca()||vc||VEHACT);
  cg.style.display=(suelo&&hay)?'flex':'none';
  var labC=VEHACT?'BAJAR':(vc?'ENTRAR':(cofreCerca()?'ABRIR':'COGER'));
  if(cg.getAttribute('data-lab')!==labC){cg.setAttribute('data-lab',labC);cg.innerHTML=rotulo(56,(VEHACT?'salir':(vc?'entrar':'mano')),labC)}}
 if(rc){rc.style.display=(suelo&&df&&recargando<=0&&ar.balas<df.cap)?'flex':'none';
  if(!rc.getAttribute('data-lab')){rc.setAttribute('data-lab','1');rc.innerHTML=rotulo(56,'bala','RECARGAR')}}
 var ve=document.getElementById('fntVeh');
 if(ve){
  var tv2=VEHACT?(VEHACT.n+' · BAJAR'):'';
  if(ve.getAttribute('data-t')!==tv2){ve.setAttribute('data-t',tv2);ve.innerHTML=VEHACT?('<span style="color:#59e0ff">'+VEHACT.n+'</span> <span style="color:#cfe0f0">BAJAR</span>'):''}
 }
 pintarBarra();
 if(!RT.hudT||Date.now()-RT.hudT>110){RT.hudT=Date.now();pintarMini();pintarBrujula();actualizarGuia();if(MAPA.ab)pintarMapa()}
}

/* ------------------------------- minimapa --------------------------------- */
var MINGRID=null,MARKS=[],MAPA={ab:false,k:1.125,ox:0,oz:0,sel:-1,t0:0,sx:0,sy:0,pinch:0,zoom:1};
function rejillaIsla(){
 if(MINGRID)return MINGRID;
 var N=64,c=SX/N,g=[],i,j;
 for(j=0;j<N;j++){g.push([]);for(i=0;i<N;i++){
  var x=i*c+c/2,z=j*c+c/2,y=1;
  try{y=sueloBot(x,z)}catch(e){y=1}
  g[j].push(y>SEA+0.5?1:0);
 }}
 MINGRID=g;return g;
}
function islaMini(ctx,X,Y,W,H){
 var g=rejillaIsla(),N=g.length,cx=W/N,cy=H/N,i,j;
 for(j=0;j<N;j++)for(i=0;i<N;i++){
  if(!g[j][i])continue;
  var borde=(i===0||j===0||i===N-1||j===N-1||!g[j][i-1]||!g[j][i+1]||!g[j-1][i]||!g[j+1][i]);
  ctx.fillStyle=borde?'#7fbf6a':'#4f8f47';
  ctx.fillRect(X+i*cx,Y+j*cy,cx+0.6,cy+0.6);
 }
}
function pintarMini(){
 var cv=document.getElementById('fntMiniC');if(!cv||!W||!W.me)return;
 var ctx=cv.getContext('2d'),W0=cv.width,H0=cv.height;
 ctx.clearRect(0,0,W0,H0);
 ctx.fillStyle='#123a5a';ctx.fillRect(0,0,W0,H0);
 var k=W0/SX;
 islaMini(ctx,0,0,W0,H0);
 /* tormenta */
 if(storm&&storm.r>0){
  ctx.save();ctx.beginPath();ctx.arc(storm.x*k,storm.z*k,storm.r*k,0,Math.PI*2);
  ctx.strokeStyle='#c07bff';ctx.lineWidth=3;ctx.stroke();
  ctx.fillStyle='#a24bff33';ctx.fill();ctx.restore();
 }
 /* cofres sin abrir */
 var i,c;
 ctx.fillStyle='#ffd166';
 for(i=0;i<cofres.length;i++){c=cofres[i];if(c.abierto)continue;
  ctx.fillRect(c.x*k-2,c.z*k-2,4,4)}
 /* zonas */
 ctx.font='800 9px system-ui';ctx.textAlign='center';ctx.fillStyle='#ffffffcc';
 for(var z in ZONA){if(!ZONA.hasOwnProperty(z))continue;
  ctx.fillText(ZONA[z].n,ZONA[z].c[0]*k,ZONA[z].c[1]*k+3)}
 /* marcas */
 for(i=0;i<MARKS.length;i++){
  var m=MARKS[i],mx=m.x*k,mz=m.z*k;
  ctx.beginPath();ctx.arc(mx,mz,5,0,Math.PI*2);
  ctx.fillStyle=(i===MAPA.sel)?'#59e0ff':'#ffffff';ctx.fill();
  ctx.strokeStyle='#0b1a2e';ctx.lineWidth=2;ctx.stroke();
 }
 /* jugador */
 var me=W.me,px=me.x*k,pz=me.z*k;
 ctx.save();ctx.translate(px,pz);ctx.rotate(-me.yaw);
 ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(5,6);ctx.lineTo(0,3);ctx.lineTo(-5,6);ctx.closePath();
 ctx.fillStyle='#ffd166';ctx.fill();ctx.strokeStyle='#0b1a2e';ctx.lineWidth=1.5;ctx.stroke();ctx.restore();
 /* letras de brujula alrededor */
 ctx.font='800 9px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillStyle='#ffffffdd';
 ctx.fillText('N',W0/2,10);ctx.fillText('S',W0/2,H0-10);
 ctx.fillText('E',W0-11,H0/2);ctx.fillText('O',11,H0/2);
 ctx.font='700 7px system-ui';ctx.fillStyle='#ffffff99';
 ctx.fillText('NE',W0-16,14);ctx.fillText('NO',16,14);
 ctx.fillText('SE',W0-16,H0-14);ctx.fillText('SO',16,H0-14);
}
function pintarBrujula(){
 var cv=document.getElementById('fntBruj');if(!cv||!W||!W.me)return;
 var ctx=cv.getContext('2d'),W0=cv.width,H0=cv.height;
 ctx.clearRect(0,0,W0,H0);
 var grad=ctx.createLinearGradient(0,0,W0,0);
 grad.addColorStop(0,'#0b1a2e00');grad.addColorStop(.2,'#0b1a2e88');grad.addColorStop(.8,'#0b1a2e88');grad.addColorStop(1,'#0b1a2e00');
 ctx.fillStyle=grad;ctx.fillRect(0,0,W0,H0-8);
 var head=((-W.me.yaw*180/Math.PI)%360+360)%360;
 var letras=[[0,'N'],[45,'NE'],[90,'E'],[135,'SE'],[180,'S'],[225,'SO'],[270,'O'],[315,'NO']];
 var pxDeg=4.0,cx=W0/2,i,d;
 ctx.textAlign='center';ctx.textBaseline='middle';
 for(i=0;i<letras.length;i++){
  d=((letras[i][0]-head+540)%360)-180;
  if(Math.abs(d)>52)continue;
  var x=cx+d*pxDeg;
  ctx.font=(letras[i][1].length>1?'700 9px':'800 13px')+' system-ui';
  ctx.fillStyle=(letras[i][1]==='N')?'#ffd166':'#ffffffdd';
  ctx.fillText(letras[i][1],x,H0/2-2);
 }
 ctx.fillStyle='#ffffff';ctx.beginPath();
 ctx.moveTo(cx,H0-8);ctx.lineTo(cx-5,H0-1);ctx.lineTo(cx+5,H0-1);ctx.closePath();ctx.fill();
}
/* -------------------------------- mapa ------------------------------------ */
var GUIA=null;
function crearMapa(){
 if(document.getElementById('fntMapa'))return;
 var d=document.createElement('div');d.id='fntMapa';
 d.style.cssText='position:fixed;inset:0;z-index:22;display:none;background:#0b1b2b;pointer-events:auto;touch-action:none';
 d.innerHTML='<canvas id="fntMapaC" style="position:absolute;left:0;top:0;width:100%;height:100%"></canvas>'+
  '<button id="fntMapaX" style="position:absolute;right:10px;top:calc(max(8px,env(safe-area-inset-top)) + 6px);width:46px;height:46px;border-radius:50%;'+
   'border:2px solid #ffffff99;background:#0b1a2eaa;color:#fff;font:800 22px system-ui;line-height:1;z-index:2">&#10005;</button>'+
  '<div style="position:absolute;left:0;right:0;bottom:calc(max(8px,env(safe-area-inset-bottom)) + 8px);text-align:center;'+
   'color:#ffffffaa;font:700 9px system-ui;text-shadow:0 1px 2px #000;white-space:nowrap">Toca para marcar · toca la marca para quitarla · arrastra o pellizca</div>';
 document.body.appendChild(d);
 var cv=document.getElementById('fntMapaC');
 var x=document.getElementById('fntMapaX');
 x.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();cerrarMapa()});
 cv.addEventListener('touchstart',mapaDown,{passive:false});
 cv.addEventListener('touchmove',mapaMove,{passive:false});
 cv.addEventListener('touchend',mapaUp,{passive:false});
 cv.addEventListener('mousedown',mapaDown);
 cv.addEventListener('mousemove',mapaMove);
 cv.addEventListener('mouseup',mapaUp);
}
function mapaXY(t){var r=document.getElementById('fntMapaC').getBoundingClientRect();return {x:t.clientX-r.left,y:t.clientY-r.top}}
function mapaDown(e){
 e.preventDefault();
 MAPA.downs=(MAPA.downs||0)+1;
 var ts=e.touches?e.touches:[e];
 MAPA.t0=Date.now();MAPA.n=ts.length;MAPA.mov=0;
 if(ts.length>=2){
  MAPA.pinch=Math.hypot(ts[0].clientX-ts[1].clientX,ts[0].clientY-ts[1].clientY);
  MAPA.pz=MAPA.zoom;MAPA.mov=99;return;
 }
 var p=mapaXY(ts[0]);MAPA.sx=p.x;MAPA.sy=p.y;MAPA.lx=p.x;MAPA.ly=p.y;
}
function mapaMove(e){
 if(!MAPA.ab)return;e.preventDefault();
 var ts=e.touches?e.touches:[e];
 if(ts.length>=2){
  var d=Math.hypot(ts[0].clientX-ts[1].clientX,ts[0].clientY-ts[1].clientY);
  if(MAPA.pinch>10){MAPA.zoom=Math.max(0.8,Math.min(4,MAPA.pz*d/MAPA.pinch));pintarMapa()}
  MAPA.mov=99;return;
 }
 var p=mapaXY(ts[0]);
 var dx=p.x-MAPA.lx,dy=p.y-MAPA.ly;
 MAPA.mov+=Math.abs(dx)+Math.abs(dy);
 MAPA.ox-=dx/MAPA.k;MAPA.oz-=dy/MAPA.k;
 MAPA.lx=p.x;MAPA.ly=p.y;
 pintarMapa();
}
function mapaUp(e){
 if(!MAPA.ab)return;
 e.preventDefault();
 MAPA.ups=(MAPA.ups||0)+1;
 var dt=Date.now()-MAPA.t0;
 if(dt<400&&MAPA.mov<12){
  var p={x:MAPA.sx,y:MAPA.sy};
  if(e.changedTouches&&e.changedTouches[0]){var r=document.getElementById('fntMapaC').getBoundingClientRect();
   p={x:e.changedTouches[0].clientX-r.left,y:e.changedTouches[0].clientY-r.top}}
  else if(e.clientX!=null){p=mapaXY(e)}
  toqueMapa(p.x,p.y);
 }
 MAPA.mov=0;
}
function toqueMapa(sx,sy){
 MAPA.taps=(MAPA.taps||0)+1;
 var wx=MAPA.ox+sx/MAPA.k,wz=MAPA.oz+sy/MAPA.k,i;
 for(i=0;i<MARKS.length;i++){
  var m=MARKS[i];
  if(Math.hypot((m.x-MAPA.ox)*MAPA.k-sx,(m.z-MAPA.oz)*MAPA.k-sy)<18){
   MARKS.splice(i,1);MAPA.sel=MARKS.length-1;pintarMapa();actualizarGuia();return;
  }
 }
 if(MARKS.length>=8)MARKS.shift();
 MARKS.push({x:Math.max(1,Math.min(SX-1,wx)),z:Math.max(1,Math.min(SZ-1,wz))});
 MAPA.sel=MARKS.length-1;
 pintarMapa();actualizarGuia();
}
function abrirMapa(){
 crearMapa();
 var d=document.getElementById('fntMapa');if(!d)return;
 var mo=document.getElementById('mapov');if(mo)mo.style.display='none';
 d.style.display='block';
 MAPA.ab=true;MAPA.zoom=1;
 var cv=document.getElementById('fntMapaC');
 var dpr=Math.min(2,window.devicePixelRatio||1);
 cv.width=Math.round(innerWidth*dpr);cv.height=Math.round(innerHeight*dpr);
 MAPA.w=innerWidth;MAPA.h=innerHeight;
 MAPA.k=Math.min(MAPA.w/SX,MAPA.h/SZ)*MAPA.zoom;
 MAPA.ox=(SX-MAPA.w/MAPA.k)/2;
 MAPA.oz=(SZ-MAPA.h/MAPA.k)/2;
 MAPA.dpr=dpr;
 mostrarBotones(false);
 pintarMapa();
}
function cerrarMapa(){
 var d=document.getElementById('fntMapa');if(d)d.style.display='none';
 MAPA.ab=false;
 if(fase==='suelo'||fase==='bus'||fase==='caida')mostrarBotones(true);
}
function pintarMapa(){
 if(!MAPA.ab)return;
 var cv=document.getElementById('fntMapaC');if(!cv||!W||!W.me)return;
 var ctx=cv.getContext('2d'),k=MAPA.k,dpr2=MAPA.dpr||1,W0=MAPA.w||cv.width,H0=MAPA.h||cv.height;
 ctx.setTransform(dpr2,0,0,dpr2,0,0);
 ctx.fillStyle='#123a5a';ctx.fillRect(0,0,W0,H0);
 ctx.save();
 ctx.translate(-MAPA.ox*k,-MAPA.oz*k);
 ctx.strokeStyle='#ffffff10';ctx.lineWidth=1;
 for(i=0;i<=SX;i+=32){ctx.beginPath();ctx.moveTo(i*k,0);ctx.lineTo(i*k,SZ*k);ctx.stroke();
  ctx.beginPath();ctx.moveTo(0,i*k);ctx.lineTo(SX*k,i*k);ctx.stroke()}
 /* isla */
 var g=rejillaIsla(),N=g.length,c=SX/N,i,j;
 for(j=0;j<N;j++)for(i=0;i<N;i++){
  if(!g[j][i])continue;
  var borde=(i===0||j===0||i===N-1||j===N-1||!g[j][i-1]||!g[j][i+1]||!g[j-1][i]||!g[j+1][i]);
  ctx.fillStyle=borde?'#7fbf6a':'#4f8f47';
  ctx.fillRect(i*c*k,j*c*k,c*k+1,c*k+1);
 }
 /* tormenta */
 if(storm&&storm.r>0){
  ctx.beginPath();ctx.rect(-4000,-4000,8000+W0/k*0,0);ctx.closePath();
  ctx.save();ctx.beginPath();ctx.arc(storm.x*k,storm.z*k,storm.r*k,0,Math.PI*2);
  ctx.fillStyle='#a24bff22';ctx.fill();
  ctx.strokeStyle='#c07bff';ctx.lineWidth=3;ctx.stroke();ctx.restore();
 }
 /* zonas */
 ctx.textAlign='center';ctx.textBaseline='middle';
 for(var z in ZONA){if(!ZONA.hasOwnProperty(z))continue;
  var zx=ZONA[z].c[0]*k,zy=ZONA[z].c[1]*k;
  ctx.font='800 11px system-ui';
  ctx.fillStyle='#000000aa';ctx.fillText(ZONA[z].n,zx+1,zy+1);
  ctx.fillStyle='#ffffff';ctx.fillText(ZONA[z].n,zx,zy);
 }
 /* cofres */
 for(i=0;i<cofres.length;i++){var cf=cofres[i];if(cf.abierto)continue;
  ctx.fillStyle='#ffd166';ctx.fillRect(cf.x*k-2.5,cf.z*k-2.5,5,5)}
 /* marcas con su distancia */
 var me=W.me;
 for(i=0;i<MARKS.length;i++){
  var m=MARKS[i],mx=m.x*k,mz=m.z*k;
  var dist=Math.round(Math.hypot(m.x-me.x,m.z-me.z));
  ctx.beginPath();ctx.arc(mx,mz,7,0,Math.PI*2);
  ctx.fillStyle=(i===MAPA.sel)?'#59e0ff':'#ffffff';ctx.fill();
  ctx.strokeStyle='#0b1a2e';ctx.lineWidth=2;ctx.stroke();
  ctx.font='800 10px system-ui';ctx.textAlign='left';
  ctx.fillStyle='#000000aa';ctx.fillText(dist+'m',mx+11,mz+1);
  ctx.fillStyle='#ffffff';ctx.fillText(dist+'m',mx+10,mz);
 }
 /* jugador */
 ctx.save();ctx.translate(me.x*k,me.z*k);ctx.rotate(-me.yaw);
 ctx.beginPath();ctx.moveTo(0,-10);ctx.lineTo(7,8);
 ctx.lineTo(0,4);ctx.lineTo(-7,8);ctx.closePath();
 ctx.fillStyle='#ffd166';ctx.fill();ctx.strokeStyle='#0b1a2e';ctx.lineWidth=2;ctx.stroke();
 ctx.restore();
 ctx.restore();
}
/* flecha de guia en el mundo sobre la marca resaltada */
function actualizarGuia(){
 if(!escena||!win.THREE)return;
 var m=(MAPA.sel>=0&&MARKS[MAPA.sel])?MARKS[MAPA.sel]:null;
 if(!m){if(GUIA){try{escena.remove(GUIA)}catch(e){}GUIA=null}return}
 if(!GUIA){
  GUIA=new THREE.Group();
  var haz=new THREE.Mesh(new THREE.BoxGeometry(.5,14,.5),
   new THREE.MeshBasicMaterial({color:0x59e0ff,transparent:true,opacity:.35}));
  haz.position.y=7;GUIA.add(haz);
  var pun=new THREE.Mesh(new THREE.ConeGeometry(1.1,1.8,4),
   new THREE.MeshBasicMaterial({color:0x59e0ff}));
  pun.position.y=14;pun.rotation.x=Math.PI;GUIA.add(pun);
  escena.add(GUIA);
 }
 var y=1;try{y=sueloBot(m.x,m.z)}catch(e){y=1}
 GUIA.position.set(m.x,y,m.z);GUIA.visible=true;
}

function mostrarBotones(on){
 ['fntDisparo','fntConstruir','fntCoger','fntRecargar','fntAgachar'].forEach(function(id){
  var e=document.getElementById(id);if(e)e.style.display=on?'flex':'none'});
 var h=document.getElementById('fntHud');if(h)h.style.display=on?'block':'none';
 var b=document.getElementById('fntBar');if(b)b.style.display=on?'flex':'none';
 var mm2=document.getElementById('fntMiniC');if(mm2)mm2.style.display=on?'block':'none';
 var ct2=document.getElementById('fntConta');if(ct2)ct2.style.display=on?'block':'none';
 var bj2=document.getElementById('fntBruj');if(bj2)bj2.style.display=on?'block':'none';
 var oj2=document.getElementById('fntObj');if(oj2)oj2.style.display=on?'block':'none';
 /* ojo: combate-hud.js trae '#fntTirar{display:none !important}': el inline normal no gana */
 var t=document.getElementById('fntTirar');if(t)t.style.setProperty('display',(on&&fase==='bus')?'block':'none','important');
}
function restaurarMotor(){
 var css=document.getElementById('fntCss');if(css&&css.parentNode)css.parentNode.removeChild(css);
 function show(id){var e=document.getElementById(id);if(e)e.style.display=''}
 show('hearts');show('mm');show('status');show('recBtn');show('verTag');
 var st=document.getElementById('stick');
 if(st){var a=st.querySelectorAll('.arr');for(var i=0;i<a.length;i++)a[i].style.display=''}
 ['bJump','bChat','bMenu'].forEach(function(id){var e=document.getElementById(id);if(!e)return;
  e.style.left='';e.style.right='';e.style.top='';e.style.bottom='';e.style.width='';e.style.height=''});
}
function limpiarHud(){
 restaurarMotor();
 if(RT.chatT){clearInterval(RT.chatT);RT.chatT=null}
 if(GUIA){try{escena.remove(GUIA)}catch(e){}GUIA=null}
 MINGRID=null;MARKS=[];MAPA.ab=false;MAPA.sel=-1;
 var ids=['fntHud','fntBar','fntMat','fntVeh','fntMiniC','fntConta','fntBruj','fntObj','fntVit','fntVitT','fntMapa','fntDisparo','fntConstruir','fntCoger',
  'fntRecargar','fntAgachar','fntTirar','fntFin'];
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
function crearAutobus(){
 if(!escena||!win.THREE)return null;
 var g=new THREE.Group(),i;
 /* cuerpo central del dron */
 var cuerpo=caja(4.6,1.5,4.6,0x2b3442);cuerpo.position.y=0;g.add(cuerpo);
 var tapa=caja(4.9,.35,4.9,0x3f4b5c);tapa.position.y=.9;g.add(tapa);
 var panza=caja(3.6,.5,3.6,0x1d242e);panza.position.y=-.9;g.add(panza);
 var nucleo=new THREE.Mesh(new THREE.SphereGeometry(1.1,16,12),mat(0x59e0ff));
 nucleo.position.y=-1.15;g.add(nucleo);
 /* cuatro brazos en diagonal con su rotor */
 var brazos=[[1,1],[-1,1],[1,-1],[-1,-1]];
 BUS.rotors=[];
 for(i=0;i<4;i++){
  var sx=brazos[i][0],sz=brazos[i][1];
  var brazo=caja(5.2,.45,.7,0x39465a);
  brazo.position.set(sx*3.1,.15,sz*3.1);
  brazo.rotation.y=Math.atan2(sx,sz);
  g.add(brazo);
  var motor=caja(.9,.6,.9,0x1d242e);motor.position.set(sx*5.6,.35,sz*5.6);g.add(motor);
  var rotor=new THREE.Mesh(new THREE.CylinderGeometry(2.5,2.5,.16,18),
   new THREE.MeshBasicMaterial({color:0xcfe6ff,transparent:true,opacity:.55,fog:true}));
  rotor.position.set(sx*5.6,.75,sz*5.6);g.add(rotor);
  BUS.rotors.push(rotor);
  var aspa=caja(4.6,.1,.22,0x8fa3bb);aspa.position.set(sx*5.6,.75,sz*5.6);
  g.add(aspa);BUS.rotors.push(aspa);
  var luz=caja(.5,.3,.5,0xff5a5a);luz.position.set(sx*5.6,-.1,sz*5.6);g.add(luz);
 }
 g.position.set(BUS.x0,BUS.y,BUS.z0);
 try{escena.add(g)}catch(e){return null}
 BUS.g=g;return g;
}
var GUN=null,GUNK='';
function crearArmaMano(k){
 if(!escena||!win.THREE)return null;
 if(GUN){try{escena.remove(GUN)}catch(e){}GUN=null}
 var d=ARMAS[k]||{},g=new THREE.Group();
 var L=d.pel>1?1.05:(k==='francotirador'?1.4:(k==='pistola'?0.62:0.95));
 function bx(w,h,l,col,x,y,z){var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,l),new THREE.MeshBasicMaterial({color:col}));
  m.position.set(x,y,z);g.add(m);return m}
 bx(.10,.10,L*.60,0x6b7b93,0,0,-L*.32);
 bx(.15,.18,L*.36,0x2b3442,0,0,L*.04);
 bx(.11,.15,L*.26,0x1b2129,0,-.01,L*.33);
 bx(.10,.21,.12,0x1b2129,0,-.18,L*.13);
 bx(.10,.17,.14,0x3a4657,0,-.15,-L*.02);
 if(k==='francotirador'||d.pel>1)bx(.07,.09,.26,k==='francotirador'?0x59e0ff:0x8fa3bb,0,.14,-L*.06);
 escena.add(g);GUN=g;GUNK=k;return g;
}
function crearParacaidas(){
 if(!escena||!win.THREE)return null;
 var g=new THREE.Group();
 var tela=new THREE.Mesh(new THREE.ConeGeometry(2.3,1.5,14,1,true),
  new THREE.MeshBasicMaterial({color:0xff8a3d,side:THREE.DoubleSide,fog:true}));
 tela.position.y=0;g.add(tela);
 var tela2=new THREE.Mesh(new THREE.ConeGeometry(1.35,.9,14,1,true),
  new THREE.MeshBasicMaterial({color:0xffd166,side:THREE.DoubleSide,fog:true}));
 tela2.position.y=-.35;g.add(tela2);
 for(var i=0;i<4;i++){
  var a=i*Math.PI/2+0.78;
  var c=caja(.07,2.6,.07,0xf2f5f8);
  c.position.set(Math.cos(a)*1.5,-1.3,Math.sin(a)*1.5);g.add(c);
 }
 g.visible=false;
 try{escena.add(g)}catch(e){return null}
 BUS.paraca=g;return g;
}
function quitarAutobus(){
 if(BUS.g){try{if(BUS.g.parent)BUS.g.parent.remove(BUS.g)}catch(e){}BUS.g=null}
 if(BUS.paraca){try{if(BUS.paraca.parent)BUS.paraca.parent.remove(BUS.paraca)}catch(e){}BUS.paraca=null}
 quitarRuta();
}
/* ruta marcada en el mapa del motor (marcas temporales, se quitan al aterrizar) */
function marcarRuta(){
 quitarRuta();
 if(!W||!W.marks)return;
 var i,m;
 for(i=0;i<=8;i++){
  var t=i/8,x=BUS.x0+(BUS.x1-BUS.x0)*t,z=BUS.z0+(BUS.z1-BUS.z0)*t;
  if(x<2||x>SX-2)continue;
  m={n:'Ruta',x:Math.round(x),z:Math.round(z)};
  W.marks.push(m);BUS.ruta.push(m);
 }
}
function quitarRuta(){
 if(!W||!W.marks||!BUS.ruta)return;
 for(var i=BUS.ruta.length-1;i>=0;i--){
  var j=W.marks.indexOf(BUS.ruta[i]);if(j>=0)W.marks.splice(j,1);
 }
 BUS.ruta=[];
}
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
 /* el boton MOCHILA del pad visible abre un cofre si __w.structChests tiene uno
    cerca y __w.openChest existe (pad-final.js 609-631). Se le da esa interfaz
    sin tocar pad-final: primero los cofres de esta partida y, si no hay, lo que
    ya hiciera el mundo (los cofres del motor siguen funcionando). */
 try{
  if(win.__w){
   var dSC=Object.getOwnPropertyDescriptor(win.__w,'structChests'),oOpen=win.__w.openChest;
   var listaVieja=function(){
    try{
     if(!dSC)return [];
     if(dSC.get)return dSC.get.call(win.__w)||[];
     return dSC.value||[];
    }catch(e){return []}
   };
   win.__w.openChest=function(x,y,z){
    if(abrirCofreEn(x,z))return true;
    if(typeof oOpen==='function'){try{return oOpen.call(win.__w,x,y,z)}catch(e){}}
    return false;
   };
   try{
    Object.defineProperty(win.__w,'structChests',{configurable:true,enumerable:true,get:function(){
     var r=listaVieja().slice(0),k;
     for(k=0;k<cofres.length;k++){var c2=cofres[k];if(c2.abierto)continue;
      r.push([Math.floor(c2.x),Math.floor(c2.y),Math.floor(c2.z)])}
     return r;
    }});
   }catch(e){}
  }
 }catch(e){}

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
 vida=100;escudo=0;matados=0;
 INV=[null,null,null,null,null];SEL=0;AM={ligera:0,media:0,pesada:0,escopeta:0};
 MAT={madera:0,piedra:0,metal:0};MATSEL='madera';PIEZA='pared';MODO=false;
 usando=null;recargando=0;PICO={desgaste:100};disparoCd=0;barraSig='';
 storm={f:0,t:0,x:160,z:160,r:150,aviso:-1};
 var li;for(li=loot.length-1;li>=0;li--)quitarLoot(loot[li]);
 loot=[];RB=mulberry32(777);
 crearBots();crearLootSuelo();
 for(var i=0;i<cofres.length;i++){
  cofres[i].abierto=false;cofres[i].g.visible=true;
  if(cofres[i].g.parent!==G)G.add(cofres[i].g);
 }
 var m=document.getElementById('fntFin');if(m&&m.parentNode)m.parentNode.removeChild(m);
 /* arranque de la partida: en el autobús de batalla */
 BUS.t=0;BUS.cayendo=false;
 quitarAutobus();
 crearAutobus();crearParacaidas();marcarRuta();
 fase='bus';
 var me=W.me;
 me.x=BUS.x0;me.z=BUS.z0;me.y=BUS.y+1.15;me.vx=0;me.vy=0;me.vz=0;me.fly=true;me.peak=me.y;
 me.pitch=-0.62;me.yaw=-Math.PI/2;
 try{W.setCamView(1)}catch(e){}
 crearHud();mostrarBotones(true);pintarHud();instalarDron();
 /* 11 dic 21:58 · Sam pide que el mundo se presente como "Luck Royale": el
   nombre va en el aviso de arranque de cada partida (el nombre del mundo ya
   sale en el lobby y en la lista de jugadores). */
 try{aviso('LUCK ROYALE',2600)}catch(e){}
 if(RT.chatT)clearInterval(RT.chatT);RT.chatT=setInterval(taparCharlaBots,800);taparCharlaBots();
}
function tirarse(){
 if(fase!=='bus')return false;
 fase='caida';BUS.cayendo=true;
 aviso('¡A caer! Mueve el joystick para dirigirte',2200);
 var t=document.getElementById('fntTirar');if(t)t.style.display='none';
 try{W.me.fly=true;W.me.vy=0}catch(e){}
 return true;
}
/* ---------------- guardia de aterrizaje (11 dic 20:20) ----------------
   Si caes dentro de un arbol o de una estructura, la camara se queda dentro y
   la pantalla se tapa. Aqui se comprueba el cuerpo al tocar suelo y, si esta
   tapado, se busca el hueco libre mas cercano. Reglas que pidio Sam:
   - el aviso es una linea corta abajo, no el recuadro grande;
   - a menos de 1 bloque de empujon no se avisa;
   - si dos huecos empatan, gana el mas cerca del centro de la zona segura;
   - si no hay hueco en 8 bloques, no te mueve: te deja donde caiste y lo dice.
   Primero se busca hueco seco; si no hay ninguno, se acepta uno mojado antes
   que dejarte dentro de una piedra. */
function libreAqui(x,y,z){
 try{ if(W.solidBox)return !W.solidBox(x,y,z,0.34) }catch(e){}
 try{ if(W.get){var bx=Math.floor(x),by=Math.floor(y),bz=Math.floor(z);
  return !W.get(bx,by,bz)&&!W.get(bx,by+1,bz)} }catch(e){}
 return true;
}
function buscarHueco(x,z,seco){
 var cx=(storm&&storm.x!=null)?storm.x:160,cz=(storm&&storm.z!=null)?storm.z:160;
 for(var r=0;r<=8;r++){
  var mejor=null,md=1e9,i;
  var cuantos=r===0?1:16;
  for(i=0;i<cuantos;i++){
   var a=i*Math.PI*2/16;
   var px=r===0?x:x+Math.cos(a)*r, pz=r===0?z:z+Math.sin(a)*r;
   if(px<1||px>SX-2||pz<1||pz>SZ-2)continue;
   var gy=sueloY(px,pz);
   if(gy>SY-3)continue;                  /* fuera del alto del mundo: no vale */
   if(seco&&gy<SEA+1)continue;           /* primera pasada: solo suelo seco */
   if(!libreAqui(px,gy+0.06,pz))continue;
   var d=Math.hypot(px-cx,pz-cz);        /* empate: mas cerca de la zona segura */
   if(d<md){md=d;mejor={x:px,y:gy,z:pz}}
  }
  if(mejor)return mejor;
 }
 return null;
}
function huecoLibreCerca(x,z){
 return buscarHueco(x,z,true)||buscarHueco(x,z,false);
}
function avisoGuardia(txt,ms){
 var el=document.getElementById('fntGuardia');
 if(!el){
  el=document.createElement('div');el.id='fntGuardia';
  el.style.cssText='position:fixed;left:50%;transform:translateX(-50%);'+
   'bottom:calc(max(6px,env(safe-area-inset-bottom)) + 76px);max-width:62vw;padding:2px 8px;'+
   'border-radius:6px;background:#0009;color:#fff;font:700 10px system-ui;line-height:1.15;'+
   'text-align:center;pointer-events:none;z-index:7;opacity:0;transition:opacity .25s';
  document.body.appendChild(el);
 }
 el.textContent=txt;el.style.opacity='1';
 clearTimeout(avisoGuardia._t);
 avisoGuardia._t=setTimeout(function(){el.style.opacity='0'},ms||2600);
}
function guardiaAterrizaje(){
 var me=W&&W.me;if(!me)return false;
 if(libreAqui(me.x,me.y+0.06,me.z))return false;
 var h=huecoLibreCerca(me.x,me.z);
 if(!h){avisoGuardia('Aterrizaste dentro de algo y no hay hueco cerca',3200);return false}
 var d=Math.hypot(h.x-me.x,h.z-me.z);
 me.x=h.x;me.z=h.z;me.y=h.y;me.vx=0;me.vy=0;me.vz=0;me.peak=h.y;
 if(d>=1)avisoGuardia('Te saqué de dentro de algo',2600);
 return true;
}
function aterrizar(){
 quitarCabina();
 if(!armaActual()&&!INV[0]&&!INV[1]&&!INV[2]&&!INV[3]&&!INV[4]){
  INV[0]={tipo:'arma',k:'pistola',rareza:1,balas:ARMAS.pistola.cap};
  AM.ligera=Math.max(AM.ligera,36);SEL=0;
  aviso('Empiezas con pistola común · munición ligera 36',2400);
 }
 if(BUS.paraca)BUS.paraca.visible=false;
 try{guardiaAterrizaje()}catch(e){}
 quitarRuta();
 fase='suelo';W.me.fly=false;W.me.vy=0;W.me.peak=W.me.y;
 try{W.setCamView(1)}catch(e){}
 aviso('En el suelo: abre cofres, coge armas y pelea',2400);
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
 if(fase==='suelo')crearBolsa(b);
 if(porJugador)matados++;
 if(fase==='suelo'&&porJugador){
  aviso('Eliminaste a '+b.nombre,1400);pitido(520,.1);
 }
 if(vivos()===0&&fase==='suelo')victoria();
}
/* ------------------------------ inventario -------------------------------- */
function defArma(it){return it&&it.tipo==='arma'?ARMAS[it.k]:null}
function armaActual(){var it=INV[SEL];return it&&it.tipo==='arma'?it:null}
function curaActual(){var it=INV[SEL];return it&&it.tipo==='cura'?it:null}
function abItem(it){
 if(!it)return '';
 if(it.tipo==='arma')return ARMAS[it.k].ab;
 if(it.tipo==='cura')return CURAS[it.k].ab;
 return '?';
}
function colorItem(it){
 if(!it)return '#6d7b88';
 if(it.tipo==='arma')return RAR[it.rareza].c;
 return '#6fd3a8';
}
function nombreItem(it){
 if(!it)return 'vacío';
 if(it.tipo==='arma')return RAR[it.rareza].n+' '+ARMAS[it.k].n;
 if(it.tipo==='cura')return CURAS[it.k].n+' x'+it.n;
 return '?';
}
function meter(it){
 var i;
 for(i=0;i<5;i++)if(!INV[i]){INV[i]=it;return i}
 var j=SEL<0?0:SEL,viejo=INV[j];
 INV[j]=it;if(viejo)soltarItem(viejo);
 return j;
}
function soltarItem(it){
 if(!it||!W)return;
 RT.noAuto=Date.now()+1800;   /* no vuelvas a coger lo que acabas de soltar */
 crearLoot({tipo:'item',it:it},W.me.x,W.me.z);
}
function soltar(){
 if(fase!=='suelo')return false;
 if(SEL<0){aviso('El pico no se suelta',1000);return false}
 var it=INV[SEL];
 if(!it){aviso('Ese hueco está vacío',900);return false}
 soltarItem(it);INV[SEL]=null;pintarBarra();
 aviso('Soltaste '+nombreItem(it),1200);
 return true;
}
function cambiar(i){
 if(i<-1||i>4)return false;
 SEL=i;pintarBarra();
 aviso(i<0?'Pico':nombreItem(INV[i]),900);
 return true;
}

/* --------------------------------- loot ----------------------------------- */
function crearLoot(d,x,z){
 if(!G||!W)return null;
 var y=sueloY(x,z)+0.45,col=0xffffff;
 if(d.it&&d.it.tipo==='arma')col=parseInt(RAR[d.it.rareza].c.slice(1),16);
 else if(d.it&&d.it.tipo==='cura')col=0x6fd3a8;
 else if(d.tipo==='municion')col=0xd8b04a;
 var g=new THREE.Group();
 var caj=caja(.72,.42,.72,col);g.add(caj);
 var haz=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,4.2,8,1,true),
  new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.5,side:THREE.DoubleSide,fog:true}));
 haz.position.y=2.2;g.add(haz);
 g.position.set(x,y,z);
 try{G.add(g)}catch(e){}
 var o={tipo:d.tipo,it:d.it||null,am:d.am||null,n:d.n||0,bolsa:d.bolsa||null,x:x,z:z,y:y,g:g};
 loot.push(o);return o;
}
function crearBolsa(b){
 var tipos=['pistola','subfusil','escopeta','rifle','francotirador'];
 var t=tipos[Math.floor(Math.random()*tipos.length)];
 var arma={tipo:'arma',k:t,rareza:1+Math.floor(Math.random()*3),balas:ARMAS[t].cap};
 var am=MUNI[Math.floor(Math.random()*MUNI.length)];
 var bo={arma:arma,am:am,amN:20+Math.floor(Math.random()*20),
  madera:20+Math.floor(Math.random()*40),piedra:10+Math.floor(Math.random()*30),metal:5+Math.floor(Math.random()*20),
  cura:(Math.random()<0.6?{tipo:'cura',k:'mini',n:1}:null)};
 var l=crearLoot({tipo:'bolsa',it:arma,bolsa:bo},b.x,b.z);
 if(l)l.nace=Date.now();
 return l;
}
function caducarBolsas(){
 var i,l;
 for(i=loot.length-1;i>=0;i--){
  l=loot[i];
  if(l.tipo==='bolsa'&&l.nace&&Date.now()-l.nace>180000)quitarLoot(l);
 }
}
function lootCercano(){
 if(!W||!W.me)return null;
 var i,mejor=null,md=2.6;
 for(i=0;i<loot.length;i++){
  var l=loot[i],d=Math.hypot(l.x-W.me.x,l.z-W.me.z);
  if(d<md){md=d;mejor=l}
 }
 return mejor;
}
function quitarLoot(l){
 var i=loot.indexOf(l);if(i>=0)loot.splice(i,1);
 try{if(l.g&&l.g.parent)l.g.parent.remove(l.g)}catch(e){}
}
function coger(){
 if(fase!=='suelo')return false;
 var l=lootCercano();
 if(!l){aviso('No hay nada cerca que coger',1000);return false}
 if(l.tipo==='bolsa'){
  var bo=l.bolsa||{},q=[],idx2;
  if(bo.arma){idx2=meter(bo.arma);SEL=idx2;q.push(nombreItem(bo.arma))}
  if(bo.am&&bo.amN){AM[bo.am]+=bo.amN;q.push(bo.amN+' de '+bo.am)}
  if(bo.madera)MAT.madera+=bo.madera;
  if(bo.piedra)MAT.piedra+=bo.piedra;
  if(bo.metal)MAT.metal+=bo.metal;
  if(bo.cura){meter(bo.cura);q.push(nombreItem(bo.cura))}
  if(bo.madera||bo.piedra||bo.metal)q.push('materiales');
  aviso('Bolsa: '+q.join(', '),2000);pitido(700,.09);
 }else if(l.tipo==='municion'){
  AM[l.am]+=l.n;
  aviso('+'+l.n+' de munición '+l.am,1400);pitido(760,.08);
 }else{
  var idx=meter(l.it);
  aviso('Cogiste '+nombreItem(l.it),1400);pitido(700,.09);
  SEL=idx;
 }
 quitarLoot(l);pintarBarra();
 return true;
}
/* 11 dic 19:55 · recoger al pasar: en el telefono no hay boton COGER visible
   (combate-hud.js esconde #fntCoger con display:none !important y el pad no
   tiene ese boton), asi que las armas y la municion del suelo no se podian
   coger. Se recoge solo lo que pisas, y solo si hay hueco libre: asi nunca
   cambia el arma que llevas en la mano ni suelta nada al suelo. */
function autoLoot(){
 if(!W||!W.me||fase!=='suelo')return false;
 if(RT.noAuto&&Date.now()<RT.noAuto)return false;
 var i,l,me=W.me,hecho=false;
 for(i=loot.length-1;i>=0;i--){
  l=loot[i];
  if(!l)continue;
  if(Math.hypot(l.x-me.x,l.z-me.z)>1.25)continue;
  if(Math.abs((l.y||0)-me.y)>2.2)continue;
  if(l.tipo==='municion'){
   AM[l.am]+=l.n;aviso('+'+l.n+' de munición '+l.am,1200);pitido(760,.08);
  }else if(l.tipo==='item'){
   if(INV.indexOf(null)<0)continue;          /* sin hueco: se queda en el suelo */
   var idx=meter(l.it);aviso('Cogiste '+nombreItem(l.it),1200);pitido(700,.09);
   if(armaActual()||SEL<0)SEL=idx;
  }else continue;                            /* bolsas: a mano */
  quitarLoot(l);hecho=true;
 }
 if(hecho)pintarBarra();
 return hecho;
}
function crearLootSuelo(){
 var i,z,k,rar,zonas=[ZONA.ciudad,ZONA.granja,ZONA.colina,ZONA.lago];
 var tipos=['pistola','subfusil','escopeta','rifle','francotirador'];
 for(i=0;i<zonas.length;i++){
  for(k=0;k<7;k++){
   var zn=zonas[i];
   var a=RB()*6.283,r=3+RB()*(zn.r-4);
   var x=clamp(zn.c[0]+Math.cos(a)*r,4,SX-4),zz=clamp(zn.c[1]+Math.sin(a)*r,4,SZ-4);
   var q=k%4;
   if(q===0){var t=tipos[Math.floor(RB()*tipos.length)];crearLoot({tipo:'item',it:{tipo:'arma',k:t,rareza:1+Math.floor(RB()*4),balas:ARMAS[t].cap}},x,zz)}
   else if(q===1){crearLoot({tipo:'municion',am:MUNI[Math.floor(RB()*4)],n:18+Math.floor(RB()*18)},x,zz)}
   else if(q===2){crearLoot({tipo:'item',it:{tipo:'cura',k:RB()<0.6?'mini':'vendas',n:1}},x,zz)}
   else {crearLoot({tipo:'item',it:{tipo:'arma',k:tipos[Math.floor(RB()*tipos.length)],rareza:1+Math.floor(RB()*3),balas:ARMAS[tipos[0]].cap}},x,zz)}
  }
 }
}

/* -------------------------------- disparo --------------------------------- */
function disparar(){
 if(fase!=='suelo')return false;
 if(MODO)return ponerPieza();
 var it=armaActual();
 if(!it&&SEL<0)return picar();
 if(!it){aviso('Sin arma: coge una del suelo o abre un cofre',1800);return false}
 var d=ARMAS[it.k],me=W.me,i,p;
 if(recargando>0)return false;
 if(disparoCd>0)return false;
 if(it.balas<=0){recargar();return false}
 disparoCd=d.cad;it.balas--;RT.tiros=(RT.tiros||0)+1;
 var total=0,ultimo=null;
 for(p=0;p<d.pel;p++){
  var yaw=me.yaw+(RB()*2-1)*d.disp;
  var mejor=null,md=1e9;
  for(i=0;i<bots.length;i++){
   var b=bots[i];if(!b.vivo)continue;
   var dx=b.x-me.x,dz=b.z-me.z,dist=Math.hypot(dx,dz);
   if(dist>d.alc)continue;
   var ang=Math.abs(((Math.atan2(-dx,-dz)-yaw+Math.PI*3)%(Math.PI*2))-Math.PI);
   if(ang>0.30)continue;
   if(dist<md){md=dist;mejor=b}
  }
  if(mejor){
   /* la rareza sube el daño, como en Fortnite: +5% por nivel */
   var dd=d.dmg/d.pel*(1-0.35*Math.min(1,md/d.alc))*(1+0.05*((it.rareza||1)-1));
   mejor.hp-=dd;total+=dd;ultimo=mejor;
   trazo(me.x,me.y+1.4,me.z,mejor.x,mejor.y+1.1,mejor.z);
   if(mejor.hp<=0)matarBot(mejor,true);
  }else{
   trazo(me.x,me.y+1.4,me.z,me.x-Math.sin(yaw)*Math.min(d.alc,30)*0.5,me.y+1.4,me.z-Math.cos(yaw)*Math.min(d.alc,30)*0.5);
  }
 }
 pitido(it.k==='escopeta'?180:320,it.k==='escopeta'?.12:.05);
 if(ultimo&&ultimo.vivo)aviso(ultimo.nombre+': '+Math.max(0,Math.round(ultimo.hp))+' de vida',700);
 pintarBarra();
 return total>0;
}
function trazo(x0,y0,z0,x1,y1,z1){
 if(RT.rapido)return;
 try{
  var geo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x0,y0,z0),new THREE.Vector3(x1,y1,z1)]);
  var ln=new THREE.Line(geo,new THREE.LineBasicMaterial({color:0xffe066,fog:false}));
  G.add(ln);trazos.push({l:ln,t:0.14});
 }catch(e){}
}
function recargar(){
 if(fase!=='suelo')return false;
 var it=armaActual();if(!it)return false;
 var d=ARMAS[it.k];
 if(recargando>0)return false;
 if(it.balas>=d.cap)return false;
 if(AM[d.am]<=0){aviso('Sin munición '+d.am+' para '+d.n,1300);return false}
 recargando=d.rec;aviso('Recargando '+d.n+'…',700);
 return true;
}
function finRecarga(){
 var it=armaActual();if(!it)return;
 var d=ARMAS[it.k];
 var toma=Math.min(d.cap-it.balas,AM[d.am]);
 it.balas+=toma;AM[d.am]-=toma;
 aviso(d.n+': '+it.balas+'/'+d.cap,1000);pintarBarra();
}

/* ------------------------------ escudos y curas --------------------------- */
function usar(){
 if(fase!=='suelo')return false;
 var it=curaActual();
 if(!it){aviso('Elige un escudo o una cura en la barra',1300);return false}
 if(usando)return false;
 var c=CURAS[it.k];
 usando={slot:SEL,t:c.dur,dur:c.dur,nombre:c.n};
 aviso('Usando '+c.n+'…',Math.round(c.dur*1000));
 return true;
}
function finUso(){
 if(!usando)return;
 var it=INV[usando.slot];
 if(it&&it.tipo==='cura'){
  var c=CURAS[it.k];
  if(c.tipo==='escudo')escudo=Math.min(100,escudo+c.q);
  else vida=Math.min(100,vida+c.q);
  it.n--;if(it.n<=0)INV[usando.slot]=null;
  aviso(c.n+' usado',1200);pitido(900,.1);
 }
 usando=null;pintarBarra();
}

/* --------------------------------- cofres --------------------------------- */
function abrirCofre(){
 if(fase!=='suelo')return false;
 var me=W.me,i,mejor=null,md=1e9;
 for(i=0;i<cofres.length;i++){
  var c=cofres[i];if(c.abierto)continue;
  var d=Math.hypot(c.x-me.x,c.z-me.z);
  if(d<md){md=d;mejor=c}
 }
 if(!mejor||md>3.2){aviso('Acércate a un cofre dorado',1200);return false}
 return abrirEse(mejor);
}
/* abre el cofre que esté a menos de 2,2 bloques de (x,z): es la interfaz
   __w.openChest que pide el boton MOCHILA del pad visible (pad-final.js 609-631) */
function abrirCofreEn(x,z){
 if(fase!=='suelo')return false;
 var i,mejor=null,md=1e9;
 for(i=0;i<cofres.length;i++){
  var c=cofres[i];if(c.abierto)continue;
  var d=Math.hypot(c.x-x,c.z-z);
  if(d<md){md=d;mejor=c}
 }
 if(!mejor||md>2.2)return false;
 return abrirEse(mejor);
}
function abrirEse(mejor){
 mejor.abierto=true;mejor.g.visible=false;
 var tipos=['pistola','subfusil','escopeta','rifle','francotirador'];
 var k=tipos[Math.floor(RB()*tipos.length)];
 var rar=1+Math.floor(RB()*4);
 crearLoot({tipo:'item',it:{tipo:'arma',k:k,rareza:rar,balas:ARMAS[k].cap}},mejor.x+0.8,mejor.z+0.4);
 crearLoot({tipo:'municion',am:ARMAS[k].am,n:30},mejor.x-0.8,mejor.z+0.5);
 crearLoot({tipo:'municion',am:'ligera',n:24},mejor.x+0.3,mejor.z-0.9);
 crearLoot({tipo:'item',it:{tipo:'cura',k:RB()<0.5?'mini':'grande',n:1}},mejor.x-0.4,mejor.z-0.9);
 aviso('¡Cofre abierto! En el suelo: arma, munición y escudo',2400);pitido(880,.12);
 return true;
}


/* ------------------------------- vehiculos -------------------------------- */
var VEH=[],VEHACT=null,VEHLAST=null;
var TIPOSVEH={
 tabla:{n:'Tabla de surf',v:2.4,col:0x2f9be0,agua:1,tierra:0.35,y:0.35},
 auto:{n:'Auto',v:2.9,col:0xd23c3c,agua:0,tierra:1,y:0.75},
 moto:{n:'Moto',v:3.3,col:0xf0a020,agua:0,tierra:1,y:0.6},
 dron:{n:'Dron tripulado',v:2.6,col:0x59e0ff,agua:1,tierra:1,y:2.2,vuela:1},
 planeador:{n:'Planeador',v:3.0,col:0xffd166,agua:1,tierra:1,y:2.4,vuela:1,baja:0.9}
};
function crearVehiculos(){
 if(!escena||!win.THREE)return;
 var sitios=[['auto',150,178],['moto',176,158],['tabla',124,196],['dron',196,204],['planeador',140,132]];
 for(var i=0;i<sitios.length;i++){
  var t=sitios[i][0],d=TIPOSVEH[t],x=sitios[i][1],z=sitios[i][2];
  var g=new THREE.Group();
  var cuerpo=caja(t==='auto'?1.7:(t==='moto'?0.5:1.1),t==='auto'?0.7:0.3,t==='tabla'?2.2:1.6,d.col);
  cuerpo.position.y=d.y;g.add(cuerpo);
  if(t==='auto'){
   var cab=caja(1.1,0.6,0.9,0x22303f);cab.position.set(0,d.y+0.55,-0.1);g.add(cab);
   for(var w=0;w<4;w++){var r=caja(0.34,0.34,0.34,0x111111);
    r.position.set(w<2?-0.8:0.8,d.y-0.35,w%2?-0.55:0.55);g.add(r)}
  }else if(t==='moto'){
   var as=caja(0.8,0.1,0.1,0x22303f);as.position.set(0,d.y+0.35,-0.6);g.add(as);
   for(var w2=0;w2<2;w2++){var r2=caja(0.4,0.4,0.4,0x111111);
    r2.position.set(0,d.y-0.25,w2?0.6:-0.6);g.add(r2)}
  }else if(t==='tabla'){
   var quilla=caja(0.2,0.5,0.3,d.col);quilla.position.set(0,d.y-0.35,0.4);g.add(quilla);
  }else if(t==='dron'){
   for(var b=0;b<4;b++){var br=caja(0.16,0.16,0.9,0x8fa3bb);
    br.position.set(b<2?-0.55:0.55,d.y,b%2?0.45:-0.45);g.add(br)}
  }else{
   var ala=caja(3.0,0.08,0.8,d.col);ala.position.set(0,d.y+0.2,0);g.add(ala);
  }
  var gy=sueloY(x,z);
  var esc=d.vuela?0.5:(t==='auto'?0.58:0.7);
  g.scale.set(esc,esc,esc);
  g.position.set(x,gy,z);
  try{G.add(g)}catch(e){}
  VEH.push({t:t,n:d.n,x:x,z:z,y:gy,g:g,def:d});
 }
}
function vehCerca(){
 if(!W||!W.me)return null;
 var i,mejor=null,md=3.0;
 for(i=0;i<VEH.length;i++){
  var v=VEH[i],d=Math.hypot(v.x-W.me.x,v.z-W.me.z);
  if(d<md){md=d;mejor=v}
 }
 return mejor;
}
function entrarVehiculo(v){
 if(!v||VEHACT)return false;
 VEHACT=v;VEHLAST={x:W.me.x,z:W.me.z};
 aviso('Entraste: '+v.n,1400);pitido(520,.08);
 return true;
}
function salirVehiculo(){
 if(!VEHACT)return false;
 var v=VEHACT;VEHACT=null;
 W.me.x=v.x+1.2;W.me.z=v.z;W.me.fly=false;
 aviso('Bajaste: '+v.n,1200);pitido(420,.08);
 return true;
}
function pasoVehiculo(dt){
 if(!VEHACT||!W||!W.me)return;
 var v=VEHACT,me=W.me;
 var dx=me.x-(VEHLAST.x!=null?VEHLAST.x:me.x),dz=me.z-(VEHLAST.z!=null?VEHLAST.z:me.z);
 var vel=v.def.v;
 var suelo=1;try{suelo=sueloY(v.x,v.z)}catch(e){suelo=1}
 var enAgua=suelo<=SEA+0.5;
 var factor=v.def.vuela?1:(enAgua?(v.def.agua?1:0.05):(v.def.tierra||1));
 v.x+=dx*vel*factor;v.z+=dz*vel*factor;
 v.x=Math.max(2,Math.min(SX-2,v.x));v.z=Math.max(2,Math.min(SZ-2,v.z));
 var gy=sueloY(v.x,v.z);
 if(v.def.vuela){
  var piso=gy+(v.def.baja?0.6:2.2);
  v.y=Math.max(piso,(v.y||gy+2.2)-((v.def.baja||0)*dt));
 }else{
  v.y=enAgua?SEA+0.1:gy;
 }
 v.g.position.set(v.x,v.y,v.z);
 v.g.rotation.y=me.yaw;
 me.x=v.x;me.z=v.z;me.y=v.y+(v.def.y||0.6);
 me.fly=true;me.vy=0;
 VEHLAST={x:me.x,z:me.z};
}
function limpiarVehiculos(){
 var i;
 for(i=0;i<VEH.length;i++){try{if(VEH[i].g&&VEH[i].g.parent)VEH[i].g.parent.remove(VEH[i].g)}catch(e){}}
 VEH=[];VEHACT=null;VEHLAST=null;
}

/* ------------------------------- recolección ------------------------------ */
function golpearBot(){
 var me=W.me,i,mejor=null,md=1e9;
 for(i=0;i<bots.length;i++){
  var b=bots[i];if(!b.vivo)continue;
  var dx=b.x-me.x,dz=b.z-me.z,d=Math.hypot(dx,dz);
  if(d>2.9)continue;
  var ang=Math.abs(((Math.atan2(-dx,-dz)-me.yaw+Math.PI*3)%(Math.PI*2))-Math.PI);
  if(ang>0.8)continue;
  if(d<md){md=d;mejor=b}
 }
 if(!mejor)return false;
 var dmg=20+Math.floor(Math.random()*10);
 mejor.hp-=dmg;
 trazo(me.x,me.y+1.3,me.z,mejor.x,mejor.y+1.1,mejor.z);
 pitido(300,.06);
 if(mejor.hp<=0){matarBot(mejor,true);aviso('Eliminaste a '+mejor.nombre+' a golpes',1400)}
 else aviso('Golpe: '+dmg+' a '+mejor.nombre,900);
 return true;
}
function picar(){
 if(fase!=='suelo')return false;
 if(golpearBot())return true;
 if(PICO.desgaste<=0){aviso('Pico gastado: no saca material',1300);return false}
 var me=W.me,cp=Math.cos(me.pitch),dx=-Math.sin(me.yaw)*cp,dy=Math.sin(me.pitch),dz=-Math.cos(me.yaw)*cp;
 var x0=me.x,y0=me.y+1.4,z0=me.z,t;
 for(var s=0.6;s<=4.4;s+=0.3){
  var bx=Math.floor(x0+dx*s),by=Math.floor(y0+dy*s),bz=Math.floor(z0+dz*s);
  t=W.get(bx,by,bz);
  if(!t||t===10)continue;
  var tipo=null,base=0;
  if(t===B.TRONCO||t===B.HOJAS||t===B.MADERAOSC){tipo='madera';base=12}
  else if(t===B.PIEDRA||t===B.ADOQUIN||t===B.SBRICK||t===B.LADRILLO||t===B.MARMOL){tipo='piedra';base=10}
  else if(t===B.ORO||t===B.HORMIGON||t===B.NEON){tipo='metal';base=8}
  if(!tipo){aviso('Eso no da material: pica árbol, piedra o metal',1300);return false}
  var mult=PICO.desgaste>60?1:(PICO.desgaste>30?0.7:(PICO.desgaste>0?0.4:0));
  var gana=Math.max(1,Math.round(base*mult));
  if(!W.setBlock(bx,by,bz,0))return false;
  MAT[tipo]+=gana;PICO.desgaste=Math.max(0,PICO.desgaste-1);
  aviso('+'+gana+' '+tipo+' ('+MAT[tipo]+') · pico '+PICO.desgaste+'%',1300);
  pitido(620,.07);pintarBarra();
  return true;
 }
 aviso('Apunta a un bloque para picar',1000);
 return false;
}

/* ------------------------------- construcción ----------------------------- */
function ponerPieza(){
 if(fase!=='suelo')return false;
 var m=MATSEL,bloq=BLOQUEMAT[m];
 if(MAT[m]<COSTE){aviso('Necesitas '+COSTE+' de '+m+' (tienes '+MAT[m]+')',1600);return false}
 var me=W.me,fx=-Math.sin(me.yaw),fz=-Math.cos(me.yaw);
 var px=-fz,pz=fx,by=Math.floor(me.y),n=0,i,h,base=2.2;
 var pon=function(X,Y,Z){
  if(W.get(X,Y,Z)===0){if(W.setBlock(X,Y,Z,bloq)){n++;return true}}
  return false;
 };
 if(PIEZA==='pared'){
  for(i=-1;i<=1;i++)for(h=0;h<3;h++)pon(Math.floor(me.x+fx*base+px*i),by+h,Math.floor(me.z+fz*base+pz*i));
 }else if(PIEZA==='rampa'){
  for(h=0;h<3;h++)for(i=-1;i<=1;i++)pon(Math.floor(me.x+fx*(base+h*0.9)+px*i),by+h,Math.floor(me.z+fz*(base+h*0.9)+pz*i));
 }else if(PIEZA==='piso'){
  for(i=-1;i<=1;i++)for(h=-1;h<=1;h++)pon(Math.floor(me.x+fx*base+px*i),by-1,Math.floor(me.z+fz*base+pz*h));
 }else{
  for(i=-1;i<=1;i++)for(h=-1;h<=1;h++)pon(Math.floor(me.x+fx*base+px*i),by+3,Math.floor(me.z+fz*base+pz*h));
 }
 if(!n){aviso('No hay hueco para la '+PIEZA,1200);return false}
 MAT[m]-=COSTE;
 aviso(PIEZA+' puesta ('+n+' bloques) · '+m+' '+MAT[m],1600);pitido(420,.09);pintarBarra();
 return true;
}
function agacharse(){
 AGACHADO=!AGACHADO;
 aviso(AGACHADO?'Agachado: más difícil de dar y más lento':'De pie',1400);
 pintarHud();return AGACHADO;
}
function construir(){
 MODO=!MODO;
 aviso(MODO?'Construir: elige pieza y material en la barra':'Modo construir fuera',1500);
 pintarBarra();return MODO;
}
function ponerPiezaSel(p){PIEZA=p;pintarBarra();aviso('Pieza: '+p,900)}
function matSel(m){MATSEL=m;pintarBarra();aviso('Material: '+m+' ('+MAT[m]+')',900)}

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
 var marca=document.createElement('div');
 marca.textContent='LUCK ROYALE';
 marca.style.cssText='font:900 13px system-ui;letter-spacing:3px;color:#ffd54a;opacity:.95';
 d.appendChild(marca);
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
 var ids=['fntPico','fntPared','fntDisparo','fntAbrir','fntTirar'];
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
   var cercaP=vivos()<=2?0:(vivos()<=3?12:22);
   if(dj<cercaP&&dj<td){td=dj;tx=me.x;tz=me.z;obj='jugador'}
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
   if(td>(b.dPrev||1e9)-0.05)b.trabado=(b.trabado||0)+dt;else b.trabado=0;
   b.dPrev=td;
   var alcanza=(td<26)||((b.trabado||0)>3.5&&obj!=='jugador');
   if(alcanza&&b.cd<=0){
    b.cd=1.3+RB()*0.9;
    if(obj==='jugador'){
     trazo(b.x,b.y+1.3,b.z,me.x,me.y+1.2,me.z);
     dano(Math.max(1,Math.round((5+Math.floor(RB()*5))*(AGACHADO?0.55:1))));
    }else if(obj&&obj.vivo){
     obj.hp-=16+Math.floor(RB()*14);
     trazo(b.x,b.y+1.3,b.z,obj.x,obj.y+1.1,obj.z);
     if(obj.hp<=0)matarBot(obj,false);
    }
   }
  }else{
   /* sin objetivo: patrulla hacia un punto cercano al centro de la tormenta */
   if(!b.wx||Math.hypot(b.wx-b.x,b.wz-b.z)<5||RB()<0.004){
    var ang=RB()*6.283,rad=RB()*storm.r*0.7;
    b.wx=storm.x+Math.cos(ang)*rad;b.wz=storm.z+Math.sin(ang)*rad;
   }
   moverBot(b,Math.atan2(b.wx-b.x,b.wz-b.z),2.4,dt);
  }
  b.y=sueloBot(b.x,b.z);
  b.g.position.set(b.x,b.y,b.z);b.g.rotation.y=b.yaw;
 }
 /* separacion: los bots no se atraviesan entre ellos ni con el jugador */
 for(i=0;i<bots.length;i++){
  var s1=bots[i];if(!s1.vivo)continue;
  for(var j2=i+1;j2<bots.length;j2++){
   var s2=bots[j2];if(!s2.vivo)continue;
   var ddx=s2.x-s1.x,ddz=s2.z-s1.z,dd=Math.hypot(ddx,ddz);
   if(dd<1.1&&dd>0.0001){
    var emp=(1.1-dd)/2,ux=ddx/dd,uz=ddz/dd;
    s1.x-=ux*emp;s1.z-=uz*emp;s2.x+=ux*emp;s2.z+=uz*emp;
    s1.g.position.set(s1.x,s1.y,s1.z);s2.g.position.set(s2.x,s2.y,s2.z);
   }
  }
  var dxm=W.me.x-s1.x,dzm=W.me.z-s1.z,dm=Math.hypot(dxm,dzm);
  if(dm<1.0&&dm>0.0001){
   var e2=1.0-dm;
   s1.x-=dxm/dm*e2;s1.z-=dzm/dm*e2;
   s1.g.position.set(s1.x,s1.y,s1.z);
  }
 }
 if(!RT.cad||Date.now()-RT.cad>2000){RT.cad=Date.now();caducarBolsas()}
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
 var dps=[4,6,9,14][Math.min(storm.f,3)];
 var d=Math.hypot(W.me.x-storm.x,W.me.z-storm.z);
 if(d>storm.r){dano(dps*dt)}
 /* 12 dic · los bots aguantan la tormenta igual que el jugador. Antes el daño
    fuera de zona solo se aplicaba al jugador, así que un bot podía quedarse
    vivo fuera del círculo para siempre y la partida no cerraba nunca. */
 for(var bi=0;bi<bots.length;bi++){
  var bb=bots[bi];if(!bb.vivo)continue;
  if(Math.hypot(bb.x-storm.x,bb.z-storm.z)>storm.r){
   bb.hp-=dps*dt;
   if(bb.hp<=0)matarBot(bb,false);
  }
 }
}

/* ------------------------------ bucle del juego --------------------------- */
function paso(dt){
 /* arma en la mano */
 try{
  var meW=W&&W.me,arM=armaActual();
  if(meW&&escena){
   if(arM&&!MODO){
    if(!GUN||GUNK!==arM.k)crearArmaMano(arM.k);
    if(GUN){
     var fx=-Math.sin(meW.yaw),fz=-Math.cos(meW.yaw),rx=-fz,rz=fx;
     GUN.position.set(meW.x+fx*0.34-rx*0.64,meW.y+1.02,meW.z+fz*0.34-rz*0.64);
     GUN.rotation.y=meW.yaw+0.30;GUN.scale.set(1.35,1.35,1.35);GUN.visible=true;
    }
   }else if(GUN)GUN.visible=false;
  }
 }catch(e){}
 try{pasoVehiculo(dt)}catch(e){}
 try{
  if(W&&W.camera){
   if(RT.fov0==null)RT.fov0=W.camera.fov||70;
   if(W.camera.fov!==RT.fov0+18){W.camera.fov=RT.fov0+18;W.camera.updateProjectionMatrix()}
   /* camara un poco mas alta: el cuerpo baja en pantalla y el centro queda libre */
   W.camera.position.y+=(VEHACT?2.3:1.15);
  }
 }catch(e){}
 RT.frames=(RT.frames||0)+1;RT.seg=(RT.seg||0)+dt;
 if(!W||!G)return;
 var me=W.me,i;
 disparoCd=Math.max(0,disparoCd-dt);cdDron=Math.max(0,cdDron-dt);
 if(recargando>0){recargando-=dt;if(recargando<=0){recargando=0;finRecarga()}}
 if(usando){usando.t-=dt;if(usando.t<=0)finUso()}
 if(fase==='bus'){
  BUS.t=Math.min(1,BUS.t+dt/BUS.dur);
  var bx=BUS.x0+(BUS.x1-BUS.x0)*BUS.t,bz=BUS.z0+(BUS.z1-BUS.z0)*BUS.t;
  bus.x=bx;bus.z=bz;bus.y=BUS.y;bus.t=BUS.t;
  if(BUS.g){BUS.g.position.set(bx,BUS.y,bz);BUS.g.rotation.y=0}
  if(BUS.rotors)for(var ri=0;ri<BUS.rotors.length;ri++)BUS.rotors[ri].rotation.y+=dt*14;
  if(BUS.t<0.06){me.x=bx-5.0;me.z=bz;me.y=BUS.y+1.15;me.pitch=-0.10;me.yaw=-Math.PI/2;}
  else {me.x=bx;me.z=bz;me.y=BUS.y+1.15;}
  me.vx=0;me.vy=0;me.vz=0;me.fly=true;
  if(BUS.t>=1)tirarse();
 }else if(fase==='caida'){
  /* el autobús sigue su ruta aunque ya te hayas tirado */
  if(BUS.g&&BUS.t<1){
   BUS.t=Math.min(1,BUS.t+dt/BUS.dur);
   BUS.g.position.set(BUS.x0+(BUS.x1-BUS.x0)*BUS.t,BUS.y,BUS.z0+(BUS.z1-BUS.z0)*BUS.t);
  }else if(BUS.g&&BUS.t>=1){try{if(BUS.g.parent)BUS.g.parent.remove(BUS.g)}catch(e){}BUS.g=null}
  me.fly=true;me.vy=0;
  var gy=sueloY(me.x,me.z),alto=me.y-gy;
  var chute=alto<13;
  if(BUS.paraca){
   BUS.paraca.visible=chute;
   if(chute)BUS.paraca.position.set(me.x,me.y+3.4,me.z);
  }
  me.y-=(chute?5:17)*dt;
  /* elegir donde caer: el joystick del pad (win.__joy) inclina el descenso */
  var jj=win.__joy||null;
  if(jj&&(jj.x||jj.y)){
   var cc=Math.cos(me.yaw),ss=Math.sin(me.yaw),vcaer=(chute?8:11);
   me.x=Math.max(1,Math.min(SX-2,me.x+(jj.x*cc+jj.y*ss)*vcaer*dt));
   me.z=Math.max(1,Math.min(SZ-2,me.z+(-jj.x*ss+jj.y*cc)*vcaer*dt));
  }
  if(me.y<=gy){me.y=gy;aterrizar()}
 }else if(fase==='suelo'){
  stormTick(dt);botsTick(dt);
  try{autoLoot()}catch(e){}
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
 on('fntDisparo',disparar);on('fntConstruir',construir);
 on('fntCoger',function(){if(VEHACT)salirVehiculo();else{var v=vehCerca();if(v)entrarVehiculo(v);else if(cofreCerca())abrirCofre();else coger()}});
 on('fntRecargar',recargar);
 on('fntTirar',tirarse);
 /* el SALTAR del pad tambien tira del dron cuando estas en el aire (en captura, para no depender del pad) */
 (function(){var pj=document.querySelector('#padF [data-k="saltar"]');if(pj&&!pj.__fntTirar){pj.__fntTirar=1;
  ['click','touchstart'].forEach(function(t){pj.addEventListener(t,function(){if(fase==='bus')tirarse()},true)})}})();
 /* teclado: 1-5 huecos, 6 pico, E coger, G soltar, R recargar, B construir, F usar */
 if(!win.__fntTeclas){
  win.__fntTeclas=1;
  win.addEventListener('keydown',function(e){
   if(fase!=='suelo'&&fase!=='bus')return;
   var k=e.key;
   if(k>='1'&&k<='5'){cambiar(+k-1);e.preventDefault();return}
   if(k==='6'){cambiar(-1);e.preventDefault();return}
   if(k==='e'||k==='E'){coger();e.preventDefault();return}
   if(k==='g'||k==='G'){soltar();e.preventDefault();return}
   if(k==='r'||k==='R'){recargar();e.preventDefault();return}
   if(k==='b'||k==='B'){construir();e.preventDefault();return}
   if((k===' '||k==='Spacebar'||e.code==='Space')&&fase==='bus'){tirarse();e.preventDefault();return}
   if(k==='f'||k==='F'){usar();e.preventDefault();return}
   if(k==='q'||k==='Q'){if(MODO){var j=PIEZAS.indexOf(PIEZA);ponerPiezaSel(PIEZAS[(j+1)%4])}e.preventDefault();return}
  });
 }
}
function iniciar(){
 if(RT.listo)return false;
 if(!win.__w||!win.THREE)return false;
 W=win.__w;
 if(!W.camera||!W.camera.parent)return false;
 escena=W.camera.parent;
 RT.listo=true;
 /* blindaje: si el HUD o el arranque fallan, se deja el motor como estaba */
 try{
  crearEscena();crearHud();enlazarBotones();reiniciarPartida();crearVehiculos();
  if(RT.chatT)clearInterval(RT.chatT);
  RT.chatT=setInterval(function(){try{taparCharlaBots()}catch(e){}},300);
  try{taparCharlaBots()}catch(e){}
 }catch(e){
  RT.hudRoto=1;
  try{console.warn('fortnite: arranque a medias, se restaura el motor',e&&e.message)}catch(e2){}
  try{restaurarMotor()}catch(e3){}
  try{limpiarHud()}catch(e4){}
 }
 return true;
}
function salir(irAlMenu){
 fase='fuera';RT.listo=false;RT.bloqueado=true;quitarCabina();quitarAutobus();
 limpiarHud();limpiarVehiculos();
 try{if(win.__w&&win.__w.camera&&RT.fov0!=null){win.__w.camera.fov=RT.fov0;win.__w.camera.updateProjectionMatrix()}}catch(e){}
 RT.fov0=null;
 try{delete win.MUNDO_DRON}catch(e){}
 if(G&&escena){try{escena.remove(G)}catch(e){}}
 G=null;bots=[];cofres=[];trazos=[];
 RT.muro=null;RT.anillo=null;
 if(win.__w){
  try{win.__w.me.fly=false;win.__w.me.vy=0;win.__w.setCamView(0)}catch(e){}
 }
 /* salir del mundo deja al jugador en el MENÚ de mundos, no en el mundo del
    motor: se recarga la misma página sin la parte ?w=... . El nombre de
    usuario vive en localStorage, así que no se pierde. */
 if(irAlMenu===false)return true;
 try{
  var ruta=(win.location&&win.location.pathname)||'';
  if(ruta){RT.yendoMenu=1;win.location.href=ruta}
 }catch(e){try{console.warn('fortnite: no pude volver al menú',e&&e.message)}catch(e2){}}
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
   if(fase==='bus')av='Dron gigante: elige dónde saltar';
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
   /* entrar con ?w=fortnite deja la portada (lobby) encima: la partida espera a que se cierre,
      si no el dron vuela y te tira solo mientras sigues viendo el lobby */
   var lob=document.getElementById('lobby');
   var tapado=!!(lob&&getComputedStyle(lob).display!=='none');
   if(jugando){
    if(!RT.listo&&!RT.bloqueado)iniciar();
    if(RT.listo&&G){
     if(tapado){if(!RT.tapado)RT.tapado=1}
     else{
      if(RT.tapado){RT.tapado=0;if(fase==='bus'||fase==='suelo'||fase==='caida')mostrarBotones(true)}
      paso(dt);
     }
    }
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
 version:'2.0',
 estado:function(){
  var inv=[],i,it;
  for(i=0;i<5;i++){it=INV[i];inv.push(it?(it.tipo==='arma'?(it.k+'/'+it.rareza+'/'+it.balas):(it.k+'x'+it.n)):null)}
  return {fase:fase,vida:+vida.toFixed(1),escudo:+escudo.toFixed(1),
   sel:SEL,inv:inv,arma:(armaActual()?ARMAS[armaActual().k].n:'pico'),
   municion:{ligera:AM.ligera,media:AM.media,pesada:AM.pesada,escopeta:AM.escopeta},
   material:{madera:MAT.madera,piedra:MAT.piedra,metal:MAT.metal},
   pico:PICO.desgaste,modo:MODO,pieza:PIEZA,matSel:MATSEL,
   loot:loot.length,vivos:vivos(),matados:matados,
   stormFase:storm.f,stormT:+storm.t.toFixed(1),stormR:+storm.r.toFixed(1),
   cofres:cofres.length,cofresAbiertos:(function(){var n=0,i;for(i=0;i<cofres.length;i++)if(cofres[i].abierto)n++;return n})(),
   jugador:{x:+(win.__w?win.__w.me.x:0).toFixed(1),y:+(win.__w?win.__w.me.y:0).toFixed(1),z:+(win.__w?win.__w.me.z:0).toFixed(1)}};
 },
 iniciar:iniciar,salir:function(irAlMenu){return salir(irAlMenu)},reiniciar:reiniciarPartida,
 fpsReset:function(){RT.frames=0;RT.seg=0;RT.tiros=0;return 1},
 tiros:function(){return RT.tiros||0},
 armaManoObj:function(){return GUN},
 abrirMapa:function(){abrirMapa();return this.mapa()},
 cerrarMapa:function(){cerrarMapa();return this.mapa()},
 mapa:function(){return {ab:MAPA.ab,downs:MAPA.downs||0,ups:MAPA.ups||0,taps:MAPA.taps||0,zoom:+MAPA.zoom.toFixed(2),ox:+MAPA.ox.toFixed(1),oz:+MAPA.oz.toFixed(1),marks:MARKS.length,sel:MAPA.sel,marcas:MARKS.map(function(m){return {x:Math.round(m.x),z:Math.round(m.z)}})}},
 armaMano:function(){return GUN?{visible:!!GUN.visible,x:+GUN.position.x.toFixed(2),y:+GUN.position.y.toFixed(2),z:+GUN.position.z.toFixed(2),k:GUNK,hijos:GUN.children.length}:null},
 fps:function(){return {pasos:RT.frames||0,segundos:+(RT.seg||0).toFixed(2),porSegundo:+(((RT.frames||0)/Math.max(0.001,RT.seg||0))).toFixed(1)}},
 forzar:function(f){storm.f=f;storm.t=FSTORM[f].t;storm.aviso=-1;return storm.f},
 bolsas:function(){var r=[],i;for(i=0;i<loot.length;i++)if(loot[i].tipo==='bolsa')r.push({x:Math.round(loot[i].x),z:Math.round(loot[i].z),arma:loot[i].it?loot[i].it.k:null,rareza:loot[i].it?loot[i].it.rareza:null,viejo:loot[i].nace?Math.round((Date.now()-loot[i].nace)/1000):0});return r},
 lootTotal:function(){return loot.length},
 traerBot:function(){var i,m=null,md=1e9;for(i=0;i<bots.length;i++){if(!bots[i].vivo)continue;var d=Math.hypot(bots[i].x-W.me.x,bots[i].z-W.me.z);if(d<md){md=d;m=bots[i]}}
  if(!m)return null;var me=W.me,fx=-Math.sin(me.yaw),fz=-Math.cos(me.yaw);
  m.x=me.x+fx*4;m.z=me.z+fz*4;m.y=sueloBot(m.x,m.z);m.g.position.set(m.x,m.y,m.z);
  return {x:Math.round(m.x),z:Math.round(m.z)}},
 bloques:function(){return B},
 hpCerca:function(){var i,m=null,md=1e9;for(i=0;i<bots.length;i++){if(!bots[i].vivo)continue;var d=Math.hypot(bots[i].x-W.me.x,bots[i].z-W.me.z);if(d<md){md=d;m=bots[i]}}return m?{nombre:m.nombre,hp:+m.hp.toFixed(1),dist:+md.toFixed(1)}:null},
 matarCerca:function(){var i,m=null,md=1e9;for(i=0;i<bots.length;i++){if(!bots[i].vivo)continue;var d=Math.hypot(bots[i].x-W.me.x,bots[i].z-W.me.z);if(d<md){md=d;m=bots[i]}}if(!m)return null;matarBot(m,true);return {nombre:m.nombre,dist:+md.toFixed(1)}},
 vehiculos:function(){var r=[],i;for(i=0;i<VEH.length;i++)r.push({t:VEH[i].t,n:VEH[i].n,x:Math.round(VEH[i].x),z:Math.round(VEH[i].z),y:+VEH[i].y.toFixed(1)});return r},
 montado:function(){return VEHACT?{t:VEHACT.t,x:+VEHACT.x.toFixed(1),z:+VEHACT.z.toFixed(1),y:+VEHACT.y.toFixed(1)}:null},
 entrar:function(){var v=vehCerca();return v?entrarVehiculo(v):false},
 bajar:function(){return salirVehiculo()},
 matarTodos:function(){for(var i=0;i<bots.length;i++)if(bots[i].vivo)matarBot(bots[i],true);return vivos()},
 danar:function(n){dano(n);return {vida:vida,escudo:escudo}},
 tirar:tirarse,paso:paso,disparo:disparar,picar:picar,cofre:abrirCofre,
 coger:coger,soltar:soltar,recargar:recargar,usar:usar,
 construir:construir,pieza:ponerPiezaSel,mat:matSel,ponerPieza:ponerPieza,
 cambiar:cambiar,
 darArma:darArma,darCura:darCura,darMunicion:darMunicion,darMaterial:darMaterial,
 soltarLoot:function(x,z){return crearLoot({tipo:'item',it:{tipo:'arma',k:'rifle',rareza:3,balas:30}},x,z)},
 inmune:function(v){RT.inmune=!!v;return RT.inmune},
 oculto:function(v){RT.oculto=!!v;return RT.oculto},
 simular:function(n,dt){var d=dt||1/60;for(var i=0;i<n;i++)paso(d);ultimoT=0;return this.estado()},
 poner:function(x,z,y){var me=win.__w.me;me.x=x;me.z=z;me.y=(y!=null?y:sueloY(x,z));me.vx=0;me.vy=0;me.vz=0;me.fly=false;me.peak=me.y;return this.estado()},
 mirar:function(yaw,pitch){var me=win.__w.me;me.yaw=yaw;if(pitch!=null)me.pitch=pitch;return me.yaw},
 bots:function(){return bots.map(function(b){return {n:b.nombre,x:+b.x.toFixed(1),z:+b.z.toFixed(1),hp:Math.round(b.hp),vivo:b.vivo}})},
 cofresLista:function(){return cofres.map(function(c){return {x:c.x,z:c.z,zona:c.zona,abierto:c.abierto}})},
 lootLista:function(){return loot.map(function(l){return {tipo:l.tipo,x:+l.x.toFixed(1),z:+l.z.toFixed(1),it:l.it?nombreItem(l.it):null,am:l.am,n:l.n}})},
 dron:function(){return win.MUNDO_DRON},
 bus:function(){return {t:+BUS.t.toFixed(2),y:BUS.y,x0:BUS.x0,x1:BUS.x1,visible:!!BUS.g,ruta:BUS.ruta.length}},
 /* solo pruebas: coloca una copia del dron delante del jugador para verlo de cerca */
 dronDemo:function(){var me=win.__w.me;var g=crearAutobus();if(!g)return null;BUS.g=null;
  var a=me.yaw-0.20,fx=-Math.sin(a),fz=-Math.cos(a);
  g.position.set(me.x+fx*24,me.y+9,me.z+fz*24);g.rotation.y=a+0.35;
  return {x:+g.position.x.toFixed(1),y:+g.position.y.toFixed(1),z:+g.position.z.toFixed(1)}},
 /* lanza la partida entera desde el dron hasta el final, sin dibujar */
 medir:medirTodo
};
/* atajos para probar y medir (los usa la API y medirTodo) */
function darArma(k,rar,balas){
 k=k||'pistola';
 var it={tipo:'arma',k:k,rareza:rar||2,balas:(balas==null?ARMAS[k].cap:balas)};
 var i=meter(it);SEL=i;pintarBarra();return i;
}
function darCura(k,n){var it={tipo:'cura',k:k||'mini',n:n||1};var i=meter(it);SEL=i;pintarBarra();return i}
function darMunicion(t,n){AM[t]=(AM[t]||0)+(n||30);pintarBarra();return AM[t]}
function darMaterial(m,n){MAT[m]=(MAT[m]||0)+(n||50);pintarBarra();return MAT[m]}

function medirTodo(){
 RT.rapido=true;
 var t0=Date.now(),r={},i,j,x,z,y,blk;
 function pasos(n,dt){for(var q=0;q<n;q++)paso(dt||1/30)}
 var vistoParaca=false;
 function hastaSuelo(lim){var q=0;while(fase==='caida'&&q<lim){paso(1/30);if(BUS.paraca&&BUS.paraca.visible)vistoParaca=true;q++}return q}
 function caraA(tx,tz){var me=W.me;me.yaw=Math.atan2(-(tx-me.x),-(tz-me.z));return me.yaw}

 /* 0. dron gigante: se ve, vuela y deja saltar cuando quieras */
 reiniciarPartida();
 r.dron={visible:!!BUS.g,altura:BUS.y,rutaEnMapa:BUS.ruta.length,fase:fase,
  rotores:(BUS.rotors?BUS.rotors.length:0),yJugador:+W.me.y.toFixed(1)};
 pasos(60);
 var xMedio=+W.me.x.toFixed(1);
 r.dron.avanza=(xMedio>BUS.x0);
 tirarse();
 r.salto={seTiro:fase==='caida',y:+W.me.y.toFixed(1),x:xMedio};
 var q=hastaSuelo(900);
 r.salto.pasos=q;r.salto.ySuelo=+W.me.y.toFixed(1);r.salto.faseFinal=fase;
 r.paracaidas={seAbrio:vistoParaca,visibleAlFinal:!!(BUS.paraca&&BUS.paraca.visible),pasosCaida:q};

 /* 1. arma en el suelo -> cogerla */
 var me=W.me;
 me.x=160;me.z=160;me.y=sueloY(160,160);me.vx=0;me.vy=0;me.vz=0;
 var lAntes=loot.length;
 crearLoot({tipo:'item',it:{tipo:'arma',k:'rifle',rareza:3,balas:30}},me.x,me.z+1);
 var okCoger=coger();
 r.coger={ok:okCoger,lootAntes:lAntes,lootDespues:loot.length,
  hueco:SEL,arma:nombreItem(INV[SEL]),balas:INV[SEL]?INV[SEL].balas:null};

 /* 2. disparar con munición: gasta bala y hace daño */
 var b0=null;
 for(i=0;i<bots.length;i++)if(bots[i].vivo){b0=bots[i];break}
 b0.x=me.x;b0.z=me.z+9;b0.y=sueloBot(b0.x,b0.z);
 caraA(b0.x,b0.z);
 var hpAntes=b0.hp,balasAntes=INV[SEL].balas;
 var okDisp=disparar();
 r.disparo={ok:okDisp,hpAntes:hpAntes,hpDespues:+b0.hp.toFixed(1),balasAntes:balasAntes,
  balasDespues:INV[SEL].balas,alcance:ARMAS[INV[SEL].k].alc,cadencia:ARMAS[INV[SEL].k].cad};

 /* 3. cambiar de arma en la barra */
 darArma('escopeta',2);
 var cadRifle=ARMAS[INV[0].k].cad;
 cambiar(0);
 var cadEsc=ARMAS[INV[1].k].cad;
 cambiar(1);
 r.cambio={huecos:[nombreItem(INV[0]),nombreItem(INV[1])],cadRifle:cadRifle,cadEscopeta:cadEsc,
  distintas:cadRifle!==cadEsc,seleccionado:SEL};
 cambiar(0);

 /* 4. pico: picar un árbol y sacar madera */
 var arbol=null;
 for(x=40;x<300&&!arbol;x+=2)for(z=40;z<300&&!arbol;z+=2){
  var top=sueloY(x,z);
  for(y=top;y>=top-9&&y>1;y--){blk=W.get(x,y,z);if(blk===B.TRONCO||blk===B.HOJAS){arbol={x:x,y:y,z:z};break}}
 }
 var matAntes=MAT.madera,desgAntes=PICO.desgaste,okPica=false;
 if(arbol){
  me.x=arbol.x+2.5;me.z=arbol.z+2.5;me.y=sueloY(me.x,me.z);
  me.vx=0;me.vy=0;me.vz=0;
  var dxa=arbol.x+0.5-me.x,dza=arbol.z+0.5-me.z,la=Math.hypot(dxa,dza)||1;
  me.yaw=Math.atan2(-dxa/la,-dza/la);
  me.pitch=Math.atan2((arbol.y+0.5)-(me.y+1.4),la);
  okPica=picar();
 }
 r.pico={encontroArbol:!!arbol,ok:okPica,maderaAntes:matAntes,maderaDespues:MAT.madera,
  desgasteAntes:desgAntes,desgasteDespues:PICO.desgaste};

 /* 5. construir una pared con la madera recogida */
 if(MAT.madera<COSTE)MAT.madera=COSTE;
 me.x=160;me.z=150;me.y=sueloY(160,150);me.vx=0;me.vy=0;me.vz=0;me.yaw=0;me.pitch=0;
 MODO=true;PIEZA='pared';MATSEL='madera';
 var mAntes=MAT.madera;
 var okPared=ponerPieza();
 var puestos=0;
 for(i=-1;i<=1;i++)for(j=0;j<3;j++)if(W.get(160+i,Math.floor(me.y)+j,150-3)===BLOQUEMAT.madera)puestos++;
 r.pared={ok:okPared,maderaAntes:mAntes,maderaDespues:MAT.madera,bloquesPuestos:puestos};
 MODO=false;

 /* 6. munición: recoger y recargar */
 var amTipo=ARMAS[INV[0].k].am;
 darMunicion(amTipo,30);
 cambiar(0);
 disparoCd=0;
 INV[0].balas=1;
 var resAntes=AM[amTipo];
 disparar();
 var rec=recargar();
 pasos(Math.ceil(ARMAS[INV[0].k].rec*30)+2);
 r.recarga={tipo:amTipo,recargo:rec,reservaAntes:resAntes,reservaDespues:AM[amTipo],balas:INV[0].balas,cap:ARMAS[INV[0].k].cap};

 /* 7. escudo y curación */
 dano(30);
 var vidaAntes=vida,escAntes=escudo;
 darCura('mini',1);
 var okUsar=usar();
 pasos(Math.ceil(CURAS.mini.dur*30)+4);
 r.escudo={usado:okUsar,vidaAntes:vidaAntes,vidaDespues:vida,escudoAntes:escAntes,escudoDespues:escudo};

 /* 8. cofre: suelta arma, munición y escudo */
 var c0=cofres[0];
 me.x=c0.x+1.2;me.z=c0.z+1.2;me.y=sueloY(me.x,me.z);me.vx=0;me.vy=0;me.vz=0;
 var lc=loot.length;
 var okCofre=abrirCofre();
 r.cofre={abierto:okCofre,lootAntes:lc,lootDespues:loot.length,soltado:loot.length-lc};

 /* 9. tormenta: daño real fuera del círculo */
 RT.inmune=false;
 vida=100;escudo=0;
 storm.f=2;storm.t=FSTORM[2].t;storm.aviso=-1;
 me.x=20;me.z=20;me.y=sueloY(20,20);
 var vAntes=vida;
 pasos(120);
 r.tormenta={vidaAntes:vAntes,vidaDespues:+vida.toFixed(1),radio:+storm.r.toFixed(1),
  distancia:Math.round(Math.hypot(me.x-storm.x,me.z-storm.z)),haceDano:vida<vAntes};

 /* 10. bots: pelean y el contador baja */
 reiniciarPartida();
 pasos(10);tirarse();hastaSuelo(900);
 W.me.x=160;W.me.z=160;W.me.y=sueloY(160,160);
 RT.inmune=true;
 var hist=[];
 for(i=0;i<90;i++){pasos(30);hist.push(vivos())}
 r.bots={historial:hist,inicio:hist[0],fin:hist[hist.length-1],cuentaBaja:hist[hist.length-1]<hist[0]};

 /* 11. victoria y derrota */
 for(i=0;i<bots.length;i++)if(bots[i].vivo)matarBot(bots[i],true);
 pasos(5);
 r.victoria={pantalla:!!document.getElementById('fntFin'),texto:(document.getElementById('fntFin')||{}).textContent||''};
 reiniciarPartida();pasos(10);tirarse();hastaSuelo(900);
 RT.inmune=false;vida=100;escudo=0;
 dano(999);pasos(5);
 r.derrota={pantalla:!!document.getElementById('fntFin'),texto:(document.getElementById('fntFin')||{}).textContent||''};

 /* 12. salida limpia */
 salir(false);
 r.salida={hudQueda:!!document.getElementById('fntHud'),finQueda:!!document.getElementById('fntFin'),
  barraQueda:!!document.getElementById('fntBar'),fase:fase,
  botonesQuedan:['fntDisparo','fntConstruir','fntCoger','fntRecargar','fntAgachar','fntTirar'].filter(function(id){return !!document.getElementById(id)})};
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
