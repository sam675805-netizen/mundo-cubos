/* ============================================================================
   mundo-futurista.js — Mundo "Mundo futurista" (ciudad de neón) · v2
   Módulo aparte: NO toca index.html ni mundos.js. Se registra solo al cargar.

   Lo que trae este mundo, además del mapa:
     · Su propia barra: Reactor de bolsillo, Cañón de plasma y Garfio magnético
       (iconos dibujados aquí; el motor no aporta herramientas a este mundo).
     · Objetivo: encender los 6 nodos de energía de la ciudad con el reactor.
       Al sexto, la aguja central se enciende y suelta la recompensa.
     · Circuito de aros: 6 aros de neón entre las torres para cruzar volando.
     · Centinelas: 5 drones de vigilancia que patrullan y disparan; se derriban
       con el cañón de plasma.
     · Nada de otros mundos: sin animales del motor, sin aldea, sin aldeanos,
       sin elevador del pueblo (no encuentra suelo natural aquí), sin barra de
       construcción genérica.

   Cómo lo usa el motor (index.html):
     genWorld()      -> MUNDOS.generar(WORLD, ctx) -> M.gen.futurista(ctx)
     spawnC          -> MUNDOS.spawn.futurista
     genStructures   -> se salta el mundo (MUNDOS.yaGenerado.futurista)
     barra           -> MUNDOS.barra.futurista (ids propios, registrados abajo)
     cielo/noche     -> MUNDOS.cielo.futurista / MUNDOS.noche.futurista

   Determinista: misma semilla (M.semillas.futurista / ?seed=) = mismo mundo,
   byte a byte. Sin Math.random en la generación.
   ============================================================================ */
(function(){
'use strict';
var win=(typeof window!=='undefined')?window:{};
var M=win.MUNDOS=win.MUNDOS||{};
if(M.__futCargado)return;
M.__futCargado=1;

var VER='2.0';
var SX=320,SZ=320,SY=48;
/* ids de bloque del motor (TYPES de index.html) */
var B={AIRE:0,PASTO:1,TIERRA:2,PIEDRA:3,TRONCO:4,HOJAS:5,ARENA:6,LADRILLO:7,CRISTAL:8,
 LANA:9,AGUA:10,TABLON:11,ADOQUIN:12,LAMPARA:13,NIEVE:14,COFRE:15,SBRICK:19,MARMOL:20,
 HORMIGON:21,TINT:22,TERRACOTA:23,ORO:24,MADERAOSC:25,NEON:26,ANTORCHA:27,LINTERNA:28,
 LUZ:29,PUERTA:30};

/* --- herramientas propias del mundo (ids fuera del rango del motor y de MCX) --- */
var ID_REACTOR=910,ID_CANON=911,ID_GARFIO=912,ID_ESCANER=913;

/* ------------------------------- registro --------------------------------- */
M.nombres=M.nombres||{};M.cielo=M.cielo||{};M.noche=M.noche||{};M.clima=M.clima||{};
M.semillas=M.semillas||{};M.spawn=M.spawn||{};M.lugares=M.lugares||{};M.gen=M.gen||{};
M.yaGenerado=M.yaGenerado||{};M.mobs=M.mobs||{};M.barra=M.barra||{};

M.nombres.futurista='Mundo futurista';
M.cielo.futurista=0x3a2270;
M.noche.futurista=0x1b1038;
M.clima.futurista='clear';
M.semillas.futurista=7719;
M.yaGenerado.futurista=true;
/* Sin fauna del motor: ni aldeanos, ni vacas, ni zombis en la ciudad. */
M.mobs.futurista={suelo:[],pasivos:[],hostiles:[]};

var LX=160,LZ=160;
M.spawn.futurista=[160,224];
M.lugares.futurista={torreCentral:[160,160],plazaNeon:[160,192],estacionMaglev:[160,252],
 muelleNorte:[108,104],muelleEste:[212,104]};

/* ------------------------------ azar determinista -------------------------- */
function sh(x,z,s){var h=(x*374761393+z*668265263+s*1442695041)|0;h=(h^(h>>>13))*1274126177|0;
 return ((h^(h>>>16))>>>0)/4294967295}
function sm(t){return t*t*(3-2*t)}
function vn(x,z,s){var xi=Math.floor(x),zi=Math.floor(z),xf=sm(x-xi),zf=sm(z-zi);
 var a=sh(xi,zi,s),b=sh(xi+1,zi,s),c=sh(xi,zi+1,s),d=sh(xi+1,zi+1,s);
 return a+(b-a)*xf+(c-a)*zf+(a-b-c+d)*xf*zf}

/* -------------------------------- iconos ---------------------------------- */
/* Cada herramienta trae su icono dibujado aquí (data URL). El motor lo usa tal
   cual en la barra; si no existiera, pintaría el icono genérico de pico. */
function icono(pintar){
 try{
  var cv=document.createElement('canvas');cv.width=cv.height=32;
  var g=cv.getContext('2d');g.clearRect(0,0,32,32);pintar(g);
  return cv.toDataURL('image/png');
 }catch(e){return null}
}
var ICO_REACTOR=icono(function(g){
 /* hexágono de energía con núcleo encendido */
 g.strokeStyle='#0a2a33';g.lineWidth=2;g.beginPath();
 for(var i=0;i<6;i++){var a=Math.PI/6+i*Math.PI/3,x=16+Math.cos(a)*12,y=16+Math.sin(a)*12;
  if(i===0)g.moveTo(x,y);else g.lineTo(x,y)}
 g.closePath();g.fillStyle='#123a46';g.fill();g.stroke();
 g.strokeStyle='#4de1ff';g.lineWidth=1.4;g.beginPath();
 for(var j=0;j<6;j++){var b2=Math.PI/6+j*Math.PI/3,x2=16+Math.cos(b2)*8.5,y2=16+Math.sin(b2)*8.5;
  if(j===0)g.moveTo(x2,y2);else g.lineTo(x2,y2)}
 g.closePath();g.stroke();
 g.fillStyle='#9df3ff';g.beginPath();g.arc(16,16,4.6,0,6.3);g.fill();
 g.fillStyle='#ffffff';g.beginPath();g.arc(14.6,14.4,1.7,0,6.3);g.fill();
 /* rayos */
 g.strokeStyle='#4de1ff';g.lineWidth=1.2;
 g.beginPath();g.moveTo(16,1.5);g.lineTo(16,4.5);g.moveTo(16,27.5);g.lineTo(16,30.5);
 g.moveTo(1.5,16);g.lineTo(4.5,16);g.moveTo(27.5,16);g.lineTo(30.5,16);g.stroke();
});
var ICO_CANON=icono(function(g){
 /* cañón de plasma: culata, cañón y celda verde */
 g.fillStyle='#2a3340';g.fillRect(5,15,20,6);
 g.fillStyle='#3f4d5e';g.fillRect(7,13,16,3);
 g.fillStyle='#1a212b';g.fillRect(23,14,5,8);
 g.fillStyle='#5cf08a';g.beginPath();g.arc(27.5,18,3,0,6.3);g.fill();
 g.fillStyle='#d9fff0';g.beginPath();g.arc(27.5,18,1.2,0,6.3);g.fill();
 g.fillStyle='#2a3340';g.fillRect(10,20,5,7);
 g.fillStyle='#3f4d5e';g.fillRect(9,25,7,3);
 g.strokeStyle='#4de1ff';g.lineWidth=1.2;g.beginPath();g.moveTo(5,18);g.lineTo(2,18);g.stroke();
});
var ICO_ESCANER=icono(function(g){
 /* pantalla de escáner con ondas y un nodo marcado */
 g.fillStyle='#0d2a33';g.fillRect(5,6,22,20);
 g.strokeStyle='#4de1ff';g.lineWidth=2;g.strokeRect(5,6,22,20);
 g.strokeStyle='#9df3ff';g.lineWidth=1;
 for(var r=4;r<=9;r+=3){g.beginPath();g.arc(16,17,r,Math.PI*1.15,Math.PI*1.85);g.stroke()}
 g.fillStyle='#ffd36b';g.beginPath();g.arc(19,14,2.2,0,6.3);g.fill();
 g.strokeStyle='#4de1ff';g.beginPath();g.moveTo(16,26);g.lineTo(16,30);g.stroke();
});
var ICO_GARFIO=icono(function(g){
 /* electroimán en U con chispa */
 g.strokeStyle='#c9d3e0';g.lineWidth=5;g.lineCap='butt';
 g.beginPath();g.moveTo(9,6);g.lineTo(9,18);g.arc(16,18,7,Math.PI,0,true);g.lineTo(23,6);g.stroke();
 g.strokeStyle='#4de1ff';g.lineWidth=2;
 g.beginPath();g.moveTo(9,6);g.lineTo(9,14);g.moveTo(23,6);g.lineTo(23,14);g.stroke();
 g.fillStyle='#ffd36b';g.beginPath();g.arc(16,26,2.6,0,6.3);g.fill();
 g.strokeStyle='#ffd36b';g.lineWidth=1.2;
 g.beginPath();g.moveTo(11,27);g.lineTo(8,30);g.moveTo(21,27);g.lineTo(24,30);g.stroke();
});
var HB=12,PLZ=14;                // suelo de la ciudad / altura de la plaza
var HU='';                       // huella del terreno (prueba de determinismo)
var COFRES=0;                    // cofres colocados (para el reporte)

// torres: x0,z0,ancho,fondo,altura (bloques por encima del suelo)
var TORRES=[[160,100,11,11,26],[104,120,9,9,20],[216,120,9,9,22],
 [120,196,9,9,24],[200,196,9,9,18],
 [96,230,11,11,28],[224,230,11,11,28],
 [80,160,11,11,28],[240,160,11,11,28],[160,72,13,13,18]];
var MUELLES=[[108,104],[212,104]];

M.gen.futurista=function(ctx){
 var W=ctx.world,HM=ctx.heightMap,IDX=ctx.idx;
 var sd=((M.semilla?M.semilla('futurista'):M.semillas.futurista)|0);
 var x,y,z,i,d,h,t;
 var nCofres=0;

 function put(x,y,z,t){if(x<0||x>=SX||z<0||z>=SZ||y<0||y>=SY)return;W[IDX(x,y,z)]=t}
 function box(x0,y0,z0,x1,y1,z1,t){for(y=y0;y<=y1;y++)for(x=x0;x<=x1;x++)for(z=z0;z<=z1;z++)put(x,y,z,t)}
 function lvl(x,z){x=Math.max(0,Math.min(SX-1,x|0));z=Math.max(0,Math.min(SZ-1,z|0));return HM[z*SX+x]}
 function cofre(x,y,z){put(x,y,z,B.COFRE);nCofres++;
  if(ctx.structChests)ctx.structChests.push([x,y,z,[16,17,18,26,26,29,8,15,0]])}
 function aplanar(x0,z0,w,dd,hh,piso){
  for(x=x0-1;x<=x0+w;x++)for(z=z0-1;z<=z0+dd;z++){
   if(x<1||z<1||x>=SX-1||z>=SZ-1)continue;
   for(y=0;y<=hh;y++)put(x,y,z,y<hh?B.PIEDRA:piso);
   for(y=hh+1;y<Math.min(SY,hh+18);y++)put(x,y,z,B.AIRE);
   HM[z*SX+x]=hh}}

 W.fill(0);

 /* ---- 1. suelo: placas de hormigón con rejilla de neón ---- */
 for(z=0;z<SZ;z++)for(x=0;x<SX;x++){
  var dc=Math.hypot(x-LX,z-LZ);
  var n1=vn(x/37,z/37,sd+1),n2=vn(x/9,z/9,sd+2);
  h=HB+Math.round((n1-0.5)*3+(n2-0.5));
  if(dc<80)h=(dc<38?PLZ:HB+1);          // centro: calles llanas, sin escalones
  else if(dc<96)h=Math.round((h+HB+1)/2);
  if(h<HB-2)h=HB-2;if(h>HB+3)h=HB+3;
  for(y=0;y<=h;y++){
   t=B.PIEDRA;
   if(y===h)t=(dc<38?B.MARMOL:B.HORMIGON);
   else if(y>=h-2)t=B.HORMIGON;
   put(x,y,z,t)}
  HM[z*SX+x]=h;
  if(dc>=38&&(x%7===0||z%7===0))put(x,h,z,(((x+z)%21)===0)?B.LUZ:B.NEON);
 }

 /* ---- 2. muro de contención del borde con remate de neón ---- */
 for(i=5;i<SX-5;i++){
  var hz=lvl(i,5),hz2=lvl(i,SZ-6);
  for(y=1;y<=6;y++){put(i,hz+y,5,B.SBRICK);put(i,hz2+y,SZ-6,B.SBRICK)}
  put(i,hz+7,5,B.NEON);put(i,hz2+7,SZ-6,B.NEON);
  var hx=lvl(5,i),hx2=lvl(SX-6,i);
  for(y=1;y<=6;y++){put(5,hx+y,i,B.SBRICK);put(SX-6,hx2+y,i,B.SBRICK)}
  put(5,hx+7,i,B.NEON);put(SX-6,hx2+7,i,B.NEON);
 }

 /* ---- 3. plaza central: mármol, anillo y baldosas encendidas ---- */
 for(z=LZ-40;z<=LZ+40;z++)for(x=LX-40;x<=LX+40;x++){
  d=Math.hypot(x-LX,z-LZ);
  if(d>38)continue;
  if(d>36)put(x,PLZ,z,B.NEON);
  else if(d>33.5)put(x,PLZ,z,B.ADOQUIN);
  else if((Math.abs(x-LX)%12===0&&Math.abs(z-LZ)%12===0))put(x,PLZ,z,B.NEON);
 }

 /* ---- 3b. anillo luminoso alrededor de la aguja ---- */
 for(z=LZ-13;z<=LZ+13;z++)for(x=LX-13;x<=LX+13;x++){
  var d2=Math.hypot(x-LX,z-LZ);
  if(d2>=10.5&&d2<=11.5)put(x,PLZ,z,(((x+z)%2)===0)?B.LUZ:B.NEON);
 }

 /* ---- 4. pilares holográficos de la plaza ---- */
 var PIL=[[-20,0],[20,0],[0,-20],[0,20]];
 for(i=0;i<PIL.length;i++){
  var px=LX+PIL[i][0],pz=LZ+PIL[i][1];
  box(px-1,PLZ+1,pz-1,px+1,PLZ+1,pz+1,B.SBRICK);
  for(y=PLZ+2;y<=PLZ+9;y++)put(px,y,pz,B.NEON);
  put(px,PLZ+10,pz,B.LUZ);
 }

 /* ---- 5. torre central (aguja de la ciudad) ---- */
 (function aguja(cx,cz){
  var hb=PLZ;
  // base 13x13 hueca: vestíbulo de cristal con anillo de neón y puerta al sur
  box(cx-6,hb+1,cz-6,cx+6,hb+6,cz+6,B.HORMIGON);
  box(cx-5,hb+1,cz-5,cx+5,hb+5,cz+5,B.AIRE);
  for(y=hb+1;y<=hb+6;y++)for(x=cx-6;x<=cx+6;x++)for(z=cz-6;z<=cz+6;z++){
   var ex0=(x===cx-6||x===cx+6),ez0=(z===cz-6||z===cz+6);
   if(!ex0&&!ez0)continue;
   if(ex0&&ez0)put(x,y,z,B.NEON);
   else if(y===hb+3)put(x,y,z,B.NEON);
   else if(y===hb+2||y===hb+5)put(x,y,z,B.TINT);
   else put(x,y,z,B.HORMIGON);
  }
  for(x=cx-1;x<=cx+1;x++)for(y=hb+1;y<=hb+3;y++)put(x,y,cz+6,B.AIRE);
  put(cx,hb+5,cz+5,B.LUZ);put(cx-4,hb+5,cz+5,B.LUZ);put(cx+4,hb+5,cz+5,B.LUZ);
  put(cx,hb+1,cz-3,B.COFRE);if(ctx.structChests)ctx.structChests.push([cx,hb+1,cz-3,[16,17,18,26,26,29,8,15,0]]);nCofres++;
  // fuste 9x9 con bandas de cristal
  for(y=hb+7;y<=hb+22;y++){
   var banda=((y-hb)%4===0),anillo=((y-hb)%8===0);
   for(x=cx-4;x<=cx+4;x++)for(z=cz-4;z<=cz+4;z++){
    var ex=(x===cx-4||x===cx+4),ez=(z===cz-4||z===cz+4);
    if(!ex&&!ez)continue;
    if(ex&&ez){put(x,y,z,B.NEON);continue}
    if(anillo)put(x,y,z,B.NEON);else put(x,y,z,banda?B.NEON:B.TINT)}}
  // corona
  box(cx-5,hb+23,cz-5,cx+5,hb+23,cz+5,B.HORMIGON);
  for(x=cx-5;x<=cx+5;x++){put(x,hb+24,cz-5,B.NEON);put(x,hb+24,cz+5,B.NEON)}
  for(z=cz-5;z<=cz+5;z++){put(cx-5,hb+24,z,B.NEON);put(cx+5,hb+24,z,B.NEON)}
  box(cx-2,hb+24,cz-2,cx+2,hb+27,cz+2,B.MARMOL);
  for(x=cx-2;x<=cx+2;x++){put(x,hb+28,cz-2,B.NEON);put(x,hb+28,cz+2,B.NEON)}
  for(z=cz-2;z<=cz+2;z++){put(cx-2,hb+28,z,B.NEON);put(cx+2,hb+28,z,B.NEON)}
  for(y=hb+28;y<=hb+31;y++)put(cx,y,cz,B.NEON);
  put(cx,hb+32,cz,B.LUZ);
 })(LX,LZ);

 /* ---- 6. anillo de torres ---- */
 function torre(x0,z0,w,dd,alt,mat){
  var x1=x0+w-1,z1=z0+dd-1,cx=x0+(w>>1),cz=z0+(dd>>1);
  var hb=lvl(cx,cz);
  for(var qx=x0;qx<=x1;qx++)for(var qz=z0;qz<=z1;qz++){var ql=lvl(qx,qz);if(ql>hb)hb=ql}
  var alto=Math.min(hb+alt,SY-6);
  for(var y=hb+1;y<=alto;y++){
   var banda=((y-hb)%6===0),anillo=((y-hb)%10===5),remate=(y===alto),luzB=((y-hb)%20===10);
   for(var xx=x0;xx<=x1;xx++)for(var zz=z0;zz<=z1;zz++){
    var ex=(xx===x0||xx===x1),ez=(zz===z0||zz===z1);
    if(!ex&&!ez)continue;
    if(ex&&ez){put(xx,y,zz,B.NEON);continue}
    if(remate)put(xx,y,zz,B.ORO);
    else if(anillo)put(xx,y,zz,B.NEON);
    else if(luzB)put(xx,y,zz,B.LUZ);
    else put(xx,y,zz,banda?B.NEON:mat)}}
  // techo con remate encendido
  box(x0,alto+1,z0,x1,alto+1,z1,B.HORMIGON);
  for(var xx2=x0;xx2<=x1;xx2++){put(xx2,alto+2,z0,B.NEON);put(xx2,alto+2,z1,B.NEON)}
  for(var zz2=z0;zz2<=z1;zz2++){put(x0,alto+2,zz2,B.NEON);put(x1,alto+2,zz2,B.NEON)}
  // antena
  for(var k=1;k<=4;k++)put(cx,alto+2+k,cz,B.NEON);
  put(cx,alto+7,cz,B.LUZ);
  // puerta hacia el centro de la ciudad
  var dx=LX-cx,dz=LZ-cz;
  if(Math.abs(dx)>Math.abs(dz)){
   var dxs=(dx>0?x1:x0);
   for(var k2=0;k2<2;k2++)for(var y2=hb+1;y2<=hb+2;y2++)put(dxs,y2,cz+k2,B.AIRE);
  }else{
   var dzs=(dz>0?z1:z0);
   for(var k3=0;k3<2;k3++)for(var y3=hb+1;y3<=hb+2;y3++)put(cx+k3,y3,dzs,B.AIRE);
  }
  put(cx,hb+4,cz,B.LUZ);
  put(x0,hb+1,z0,B.LUZ);put(x1,hb+1,z0,B.LUZ);
  put(x0,hb+1,z1,B.LUZ);put(x1,hb+1,z1,B.LUZ);
  return {cx:cx,cz:cz,hb:hb,alto:alto};
 }
 var T=[],MATS=[B.TINT,B.MARMOL,B.TINT];
 for(i=0;i<TORRES.length;i++){
  var q=TORRES[i];T.push(torre(q[0],q[1],q[2],q[3],q[4],MATS[i%3]));
 }

 /* ---- 7. pantallas de neón en dos torres, mirando a la plaza ---- */
 function pantalla(x0,y0,z0,w,hh,plano){
  for(var a=0;a<w;a++)for(var b=0;b<hh;b++){
   var borde=(a===0||a===w-1||b===0||b===hh-1);
   var t2=borde?B.LUZ:(((a*3+b*5)%11<2)?B.LUZ:B.NEON);
   if(plano==='z')put(x0+a,y0+b,z0,t2);else put(x0,y0+b,z0+a,t2)}}
 // caras sur de las torres que dan a la avenida
 pantalla(120,20,205,9,8,'z');
 pantalla(200,20,205,9,8,'z');
 pantalla(96,20,241,11,8,'z');
 pantalla(224,20,241,11,8,'z');

 /* ---- 6b. farolas de neón de la avenida ---- */
 for(i=184;i<=300;i+=10){
  var LF=[[150,i],[170,i]];
  for(var lf=0;lf<2;lf++){
   var lx=LF[lf][0],lz2=LF[lf][1];
   if(Math.abs(lz2-212)<3||Math.abs(lz2-252)<5)continue;   /* ni el arco ni el viaducto */
   var hl=lvl(lx,lz2);
   put(lx,hl+1,lz2,B.SBRICK);put(lx,hl+2,lz2,B.SBRICK);
   put(lx,hl+3,lz2,B.LUZ);put(lx,hl+4,lz2,B.NEON);
  }
 }

 /* ---- 7b. arco de entrada a la plaza sobre la avenida ---- */
 (function arco(){
  var za=212;
  for(i=0;i<2;i++){
   var px=(i===0?144:176);
   for(var y=lvl(px,za);y<=24;y++)for(var x=px;x<=px+2;x++)for(var z=za;z<=za+2;z++)
    put(x,y,z,(y>20?B.NEON:((y%4===0)?B.NEON:B.HORMIGON)));
  }
  for(var x=144;x<=178;x++){put(x,25,za,B.ORO);put(x,26,za,B.NEON);put(x,25,za+1,B.ORO);put(x,26,za+1,B.NEON)}
 })();

 /* ---- 7c. pasarela de cristal entre dos torres ---- */
 (function pasarela(){
  var y0=32,x0=129,x1=199,z0=198,z1=199;
  for(var x=x0;x<=x1;x++)for(var z=z0;z<=z1;z++){
   var borde=(z===z0||z===z1);
   put(x,y0,z,borde?B.NEON:B.TINT);
  }
 })();

 /* ---- 8. muelles de naves ---- */
 for(i=0;i<MUELLES.length;i++){
  (function(mx,mz){
   var hb=PLZ;
   aplanar(mx-6,mz-6,13,13,hb,B.HORMIGON);
   for(x=mx-6;x<=mx+6;x++)for(z=mz-6;z<=mz+6;z++){
    var e=(x===mx-6||x===mx+6||z===mz-6||z===mz+6);
    put(x,hb,z,e?B.NEON:B.MARMOL)}
   // balizas
   for(x=mx-6;x<=mx+6;x+=12)for(z=mz-6;z<=mz+6;z+=12){put(x,hb+1,z,B.SBRICK);put(x,hb+2,z,B.LUZ)}
   // nave: fuselaje, alas y cabina
   box(mx-3,hb+1,mz-1,mx+3,hb+2,mz+1,B.MARMOL);
   put(mx-4,hb+1,mz,B.NEON);put(mx+4,hb+1,mz,B.NEON);
   box(mx-1,hb+3,mz-1,mx+2,hb+3,mz+1,B.TINT);
   put(mx-3,hb+2,mz+2,B.NEON);put(mx+3,hb+2,mz-2,B.NEON);
   cofre(mx+5,hb+1,mz+5);
   if(ctx.wonders)ctx.wonders.push([i===0?'Muelle Norte':'Muelle Este',mx,mz]);
  })(MUELLES[i][0],MUELLES[i][1]);
 }

 /* ---- 9. viaducto elevado y estación de maglev ---- */
 (function viaducto(){
  var yD=24,x0=20,x1=300,zc=252;
  for(x=x0;x<=x1;x++){
   for(z=zc-3;z<=zc+3;z++)put(x,yD,z,B.HORMIGON);
   put(x,yD,zc-3,B.NEON);put(x,yD,zc+3,B.NEON);
  }
  for(x=36;x<=288;x+=18){
   var hb=lvl(x,zc);
   for(y=hb+1;y<yD;y++){put(x,y,zc,B.SBRICK);put(x+1,y,zc,B.SBRICK);
    put(x,y,zc+1,B.SBRICK);put(x+1,y,zc+1,B.SBRICK)}}
  // estación: andén ancho, techo y columnas
  for(x=146;x<=174;x++)for(z=zc-6;z<=zc+6;z++)put(x,yD,z,B.MARMOL);
  for(x=146;x<=174;x++){put(x,yD,zc-6,B.NEON);put(x,yD,zc+6,B.NEON)}
  for(x=146;x<=174;x++)for(z=zc-6;z<=zc+6;z++)put(x,yD+5,z,B.HORMIGON);
  for(x=146;x<=174;x+=14)for(z=zc-6;z<=zc+6;z+=12)
   for(y=yD+1;y<=yD+4;y++)put(x,y,z,B.SBRICK);
  for(x=152;x<=168;x+=8)for(z=zc-4;z<=zc+4;z+=8)put(x,yD+4,z,B.LUZ);
  // escalera desde la calle hasta el andén
  for(i=0;i<=10;i++){
   var zz=269-i,yy=13+i,hb2=lvl(160,zz);
   for(x=157;x<=161;x++)for(y=hb2;y<=yy;y++)put(x,y,zz,B.ADOQUIN);
   put(157,yy,zz,B.NEON);
  }
  if(ctx.wonders)ctx.wonders.push(['Estación Maglev',160,zc]);
 })();

 /* ---- 10. cofres y puntos del mapa ---- */
 var CS=[[LX-12,LZ-12],[LX+12,LZ-12],[LX-12,LZ+12],[LX+12,LZ+12]];
 for(i=0;i<CS.length;i++){
  put(CS[i][0],PLZ+1,CS[i][1],B.SBRICK);
  cofre(CS[i][0],PLZ+2,CS[i][1]);
 }
 for(i=0;i<T.length;i+=3)cofre(T[i].cx,T[i].alto+2,T[i].cz);
 cofre(160,25,246);
 if(ctx.wonders){
  ctx.wonders.push(['Torre Central',LX,LZ]);
  ctx.wonders.push(['Plaza de Neón',LX,LZ+32]);
 }



 /* ---- 10b. construcciones propias de la ciudad (solo de este mundo) ---- */
 (function cupula(cx,cz,rad){
  var hb=lvl(cx,cz);
  for(x=cx-rad;x<=cx+rad;x++)for(z=cz-rad;z<=cz+rad;z++){
   var dd=Math.hypot(x-cx,z-cz);
   if(dd>rad+.6)continue;
   for(y=hb+1;y<=hb+rad;y++)put(x,y,z,B.AIRE);
   put(x,hb,z,dd>rad-1?B.NEON:B.MARMOL);
  }
  for(var a=0;a<=rad;a++){
   var rr=Math.sqrt(Math.max(0,rad*rad-a*a));
   for(var ang=0;ang<64;ang++){
    var t2=ang/64*6.2832;
    var px=Math.round(cx+Math.cos(t2)*rr),pz=Math.round(cz+Math.sin(t2)*rr),py=hb+a;
    if(Math.hypot(px-cx,pz-cz)>rad-.5&&a<rad-1)continue;
    var cost=(ang%8===0);
    put(px,py,pz,cost?B.NEON:B.TINT);
   }
  }
  for(y=hb+1;y<=hb+3;y++)put(cx,y,cz,B.LUZ);
  for(var ang2=0;ang2<4;ang2++){
   var px2=Math.round(cx+Math.cos(ang2*1.5708)*(rad-3)),pz2=Math.round(cz+Math.sin(ang2*1.5708)*(rad-3));
   put(px2,hb+1,pz2,B.SBRICK);put(px2,hb+2,pz2,B.NEON);
  }
  if(ctx.wonders)ctx.wonders.push(['Cúpula de datos',cx,cz]);
 })(268,72,10);

 (function atraque(cx,cz){
  var hb=lvl(cx,cz);
  for(x=cx-5;x<=cx+5;x++)for(z=cz-5;z<=cz+5;z++){
   for(y=hb+1;y<=hb+9;y++)put(x,y,z,B.AIRE);
   var borde=(x===cx-5||x===cx+5||z===cz-5||z===cz+5);
   put(x,hb,z,borde?B.NEON:B.MARMOL);
  }
  for(x=cx-5;x<=cx+5;x+=5)for(z=cz-5;z<=cz+5;z+=5){
   put(x,hb+1,z,B.SBRICK);put(x,hb+2,z,B.SBRICK);put(x,hb+3,z,B.LUZ);
  }
  /* anillo de atraque vertical */
  for(var ang=0;ang<24;ang++){
   var t3=ang/24*6.2832;
   put(Math.round(cx+Math.cos(t3)*4),hb+5,Math.round(cz+Math.sin(t3)*4),B.NEON);
  }
  for(y=hb+4;y<=hb+4;y++)put(cx,y,cz,B.LUZ);
  /* nave de carga posada */
  box(cx-2,hb+1,cz-1,cx+2,hb+2,cz+1,B.MARMOL);
  put(cx-3,hb+1,cz,B.TINT);put(cx+3,hb+1,cz,B.TINT);
  put(cx,hb+3,cz,B.TINT);put(cx,hb+3,cz+1,B.TINT);put(cx,hb+3,cz-1,B.TINT);
  if(ctx.wonders)ctx.wonders.push(['Anillo de atraque',cx,cz]);
 })(56,64);

 (function jardin(cx,cz){
  var hb=lvl(cx,cz),alto=16;
  for(x=cx-3;x<=cx+3;x++)for(z=cz-3;z<=cz+3;z++){
   for(y=hb+1;y<=hb+alto+2;y++)put(x,y,z,B.AIRE);
   put(x,hb,z,B.HORMIGON);
  }
  for(y=hb+1;y<=hb+alto;y++){
   var esq=((y-hb)%4===0);
   for(x=cx-3;x<=cx+3;x++)for(z=cz-3;z<=cz+3;z++){
    var borde2=(x===cx-3||x===cx+3||z===cz-3||z===cz+3);
    if(!borde2)continue;
    var verde=(((x+z+y)%5)===0);
    put(x,y,z,verde?B.HOJAS:(esq?B.NEON:B.TINT));
   }
  }
  for(y=hb+1;y<=hb+alto;y++)put(cx,y,cz,y%4===0?B.LUZ:B.HORMIGON);
  box(cx-4,hb+alto+1,cz-4,cx+4,hb+alto+1,cz+4,B.MARMOL);
  for(x=cx-4;x<=cx+4;x++){put(x,hb+alto+2,cz-4,B.HOJAS);put(x,hb+alto+2,cz+4,B.HOJAS)}
  if(ctx.wonders)ctx.wonders.push(['Jardín hidropónico',cx,cz]);
 })(272,272);

 (function portal(cx,cz){
  var hb=lvl(cx,cz);
  for(x=cx-6;x<=cx+6;x++)for(z=cz-2;z<=cz+2;z++)for(y=hb+1;y<=hb+12;y++)put(x,y,z,B.AIRE);
  for(x=cx-6;x<=cx+6;x++)for(z=cz-2;z<=cz+2;z++)put(x,hb,z,B.MARMOL);
  for(var s2=-1;s2<=1;s2+=2){
   for(y=hb+1;y<=hb+8;y++)for(var w2=0;w2<2;w2++){
    put(cx+s2*5,y,cz+w2-1,B.SBRICK);
    if(y%3===0)put(cx+s2*5,y,cz+w2-1,B.NEON);
   }
  }
  for(x=cx-5;x<=cx+5;x++){put(x,hb+9,cz-1,B.NEON);put(x,hb+9,cz,B.NEON);put(x,hb+10,cz,B.LUZ)}
  for(var ang3=0;ang3<16;ang3++){
   var t4=ang3/16*6.2832;
   put(Math.round(cx+Math.cos(t4)*2),hb+4+Math.round(Math.sin(t4)*2),cz,B.NEON);
  }
  if(ctx.wonders)ctx.wonders.push(['Portal de datos',cx,cz]);
 })(160,44);

 /* ---- 12. subestación oeste (edificio del nodo exterior) ---- */
 (function subestacion(){
  var sx=48,sz=160,hb=lvl(sx,sz);
  for(x=sx-4;x<=sx+4;x++)for(z=sz-4;z<=sz+4;z++){
   for(y=hb+1;y<=hb+7;y++)put(x,y,z,B.AIRE);
   put(x,hb,z,B.HORMIGON);
  }
  for(x=sx-4;x<=sx+4;x++)for(z=sz-4;z<=sz+4;z++){
   var borde=(x===sx-4||x===sx+4||z===sz-4||z===sz+4);
   if(!borde)continue;
   for(y=hb+1;y<=hb+4;y++){
    var esq=((x===sx-4||x===sx+4)&&(z===sz-4||z===sz+4));
    put(x,y,z,esq?B.SBRICK:(y===hb+2?B.TINT:B.HORMIGON));
   }
  }
  for(x=sx-4;x<=sx+4;x++)for(z=sz-4;z<=sz+4;z++)put(x,hb+5,z,B.HORMIGON);
  for(x=sx-4;x<=sx+4;x++){put(x,hb+6,sz-4,B.NEON);put(x,hb+6,sz+4,B.NEON)}
  for(z=sz-4;z<=sz+4;z++){put(sx-4,hb+6,z,B.NEON);put(sx+4,hb+6,z,B.NEON)}
  // puerta al este (hacia la avenida)
  for(y=hb+1;y<=hb+3;y++)for(z=sz-1;z<=sz+1;z++)put(sx+4,y,z,B.AIRE);
  // mástil de antena
  for(y=hb+6;y<=hb+12;y++)put(sx,y,sz,B.SBRICK);
  put(sx,hb+13,sz,B.LUZ);
 })(ctx);

 /* ---- 11. nodos de energía: el objetivo del mundo ---- */
 NODOS=[];
 var NDEF=[['Plaza de Neón',LX-16,LZ+16,'calle'],
  ['Muelle Norte',108,100,'calle'],
  ['Muelle Este',212,100,'calle'],
  ['Subestación Oeste',48,166,'calle'],
  ['Estación Maglev',168,246,'plataforma'],
  ['Corona de la Aguja',LX+3,LZ+3,'cima']];
 for(i=0;i<NDEF.length;i++){
  var nd=NDEF[i],nx=nd[1],nz=nd[2],ny;
  if(nd[3]==='plataforma')ny=25;          // andén del maglev (yD=24)
  else if(nd[3]==='cima')ny=PLZ+24;       // techo de la corona de la aguja
  else ny=lvl(nx,nz)+1;
  // pedestal y hueco limpio alrededor
  for(x=nx-1;x<=nx+1;x++)for(z=nz-1;z<=nz+1;z++){
   for(y=ny;y<=ny+4;y++)put(x,y,z,B.AIRE);
   put(x,ny-1,z,B.SBRICK);
  }
  // cuatro postes de cristal con punta de neón: se ven desde lejos
  var ESQ=[[-2,-2],[2,-2],[-2,2],[2,2]];
  for(var q=0;q<4;q++){
   var ex=nx+ESQ[q][0],ez=nz+ESQ[q][1];
   for(y=ny;y<=ny+3;y++)put(ex,y,ez,B.TINT);
   put(ex,ny+4,ez,B.NEON);
  }
  for(q=0;q<4;q++){
   var ex2=nx+ESQ[q][0],ez2=nz+ESQ[q][1];
   for(y=ny;y<=ny+3;y++)if((y-ny)%2===1)put(ex2,y,ez2,B.NEON);
  }
  // núcleo: apagado al empezar (piedra), se enciende con el reactor
  put(nx,ny,nz,B.SBRICK);
  put(nx,ny+1,nz,B.SBRICK);
  put(nx,ny+2,nz,B.NEON);
  put(nx,ny+3,nz,B.NEON);
  put(nx,ny+4,nz,B.AIRE);
  NODOS.push({n:nd[0],x:nx,y:ny+1,z:nz,on:false});
  if(ctx.wonders)ctx.wonders.push(['Nodo · '+nd[0],nx,nz]);
 }


 /* ---- huella del terreno (determinismo) ---- */
 var hh2=2166136261;
 for(i=0;i<W.length;i+=7){hh2^=W[i];hh2=Math.imul(hh2,16777619)}
 for(i=0;i<HM.length;i+=3){hh2^=HM[i];hh2=Math.imul(hh2,16777619)}
 HU=(hh2>>>0).toString(16);
 COFRES=nCofres;
};
/* ------------------------------- miniatura -------------------------------- */
(function portada(){
 try{
  if(typeof document==='undefined')return;
  win.PORTADAS=win.PORTADAS||{};
  if(win.PORTADAS.futurista)return;
  var cv=document.createElement('canvas');cv.width=320;cv.height=150;
  var g=cv.getContext('2d');
  var gr=g.createLinearGradient(0,0,0,150);
  gr.addColorStop(0,'#190e38');gr.addColorStop(.55,'#3b1c6e');gr.addColorStop(1,'#0a0518');
  g.fillStyle=gr;g.fillRect(0,0,320,150);
  for(var i=0;i<70;i++){g.fillStyle='rgba(255,255,255,'+(0.12+((i*7)%9)/22)+')';g.fillRect((i*97)%320,(i*53)%92,1,1)}
  g.fillStyle='#cbb8ff';g.globalAlpha=.85;g.beginPath();g.arc(262,30,12,0,6.3);g.fill();g.globalAlpha=1;
  var tw=[[10,60,26],[44,42,32],[82,68,20],[108,26,44],[148,54,30],[184,34,42],[220,62,24],[250,46,32],[288,70,20]];
  for(var k=0;k<tw.length;k++){
   var x0=tw[k][0],top=tw[k][1],w0=tw[k][2];
   g.fillStyle='#110926';g.fillRect(x0,top,w0,150-top);
   g.strokeStyle='#4de1ff';g.lineWidth=1;g.strokeRect(x0+.5,top+.5,w0-1,150-top-1);
   for(var yy=top+5;yy<144;yy+=7)for(var xx=x0+3;xx<x0+w0-3;xx+=5){
    g.fillStyle=(((xx+yy)%3)===0)?'#ffd36b':'rgba(77,225,255,.55)';
    g.fillRect(xx,yy,2,2)}
  }
  g.fillStyle='#0a0618';g.fillRect(0,132,320,18);
  g.strokeStyle='rgba(77,225,255,.55)';g.lineWidth=1;
  for(var i2=0;i2<11;i2++){g.beginPath();g.moveTo(i2*32,132);g.lineTo(i2*32,150);g.stroke()}
  g.beginPath();g.moveTo(0,141);g.lineTo(320,141);g.stroke();
  win.PORTADAS.futurista=cv.toDataURL('image/jpeg',0.78);
 }catch(e){}
})();

/* --------------------------- tarjeta en el menú ---------------------------- */
// El menú lo arma el motor con su lista LANZAMIENTO (index.html); la tarjeta se
// pinta con window.PORTADAS.futurista, que este módulo ya dejó puesta al cargar.
// Por si otro script pintó la tarjeta antes, se corrige la miniatura.
function fijarTarjeta(){
 try{
  var b=document.getElementById('w_futurista');if(!b)return;
  var im=b.querySelector('img');
  if(im&&win.PORTADAS&&win.PORTADAS.futurista&&im.getAttribute('src')!==win.PORTADAS.futurista)
   im.setAttribute('src',win.PORTADAS.futurista);
 }catch(e){}
}
if(typeof document!=='undefined'){
 if(document.readyState==='complete'||document.readyState==='interactive')setTimeout(fijarTarjeta,0);
 else window.addEventListener('DOMContentLoaded',function(){setTimeout(fijarTarjeta,0)});
 setTimeout(fijarTarjeta,900);setTimeout(fijarTarjeta,2600);
}


/* ============================ herramientas propias ========================= */
/* El motor pinta en la barra lo que diga TYPES[id].icono (data URL propio). */
var TIPOS=[
 {id:ID_REACTOR,n:'Reactor de bolsillo',ico:ICO_REACTOR,avg:[.35,.85,1]},
 {id:ID_CANON,  n:'Cañón de plasma',    ico:ICO_CANON,  avg:[.55,.95,.65]},
 {id:ID_GARFIO, n:'Garfio magnético',   ico:ICO_GARFIO, avg:[.82,.86,.92]},
 {id:ID_ESCANER,n:'Escáner de red',     ico:ICO_ESCANER,avg:[.55,.9,1]}];

function registrarTipos(){
 var T=null;
 try{ if(typeof TYPES!=='undefined'&&TYPES)T=TYPES }catch(e){}
 if(!T){try{T=win.__w&&win.__w.TYPES}catch(e){}}
 if(!T)return false;
 if(T[ID_REACTOR]&&T[ID_CANON]&&T[ID_GARFIO]&&T[ID_ESCANER])return true;
 for(var i=0;i<TIPOS.length;i++){
  var d=TIPOS[i];
  T[d.id]={n:d.n,hard:0,snd:'stone',tiles:[0,0,0,0,0,0],icon:0,icono:d.ico,avg:d.avg,
   noBloque:true,barra:true,sinBarra:true,opaque:false};
 }
 try{T.length=Math.max(T.length,ID_ESCANER+1)}catch(e){}
 return true;
}
/* barra del mundo: sus tres herramientas y dos bloques de la ciudad */
var BARRA_FUT=[ID_REACTOR,ID_CANON,ID_GARFIO,ID_ESCANER];
(function esperarTipos(n){
 if(registrarTipos()){try{M.barra.futurista=BARRA_FUT.slice()}catch(e){}return}
 if(n>900)return;
 setTimeout(function(){esperarTipos(n+1)},5);
})(0);

/* ================================== estado ================================= */
var NODOS=[],AROS=[],COFRES=0,HU='';
var RED=0,AROS_OK=0,SENT=[],SENT_TOTAL=5;
var listo=false,arrancado=false,W=null,escena=null,reloj=0,ultimo=0;
var AROS_DEF=[[96,26,120],[160,30,92],[232,26,120],[240,28,200],[176,26,268],[86,26,232]];

/* ---------------------------------- HUD ----------------------------------- */
var hudEl=null,tipT=0;
function tip(t){
 var e=document.getElementById('tip');
 if(!e)return;
 e.textContent=t;e.style.opacity=1;
 clearTimeout(tipT);tipT=setTimeout(function(){e.style.opacity=0},4200);
}
function montarHud(){
 if(hudEl||typeof document==='undefined')return;
 var st=document.createElement('style');
 st.textContent='#futHud{position:fixed;left:50%;transform:translateX(-50%);'+
  'bottom:calc(max(6px,env(safe-area-inset-bottom)) + 130px);z-index:6;display:none;'+
  'gap:6px;padding:4px 8px;background:#05010fcc;border:2px solid #4de1ff66;border-radius:12px;'+
  'font:800 12px system-ui,sans-serif;color:#e9f7ff;pointer-events:none;white-space:nowrap;'+
  'text-shadow:0 1px 2px #000}'+
  '#futHud b{color:#4de1ff}#futHud span{margin-right:9px}'+
  '#status{right:auto!important;left:8px!important;top:auto!important;'+
  'bottom:calc(max(6px,env(safe-area-inset-bottom)) + 200px)!important;'+
  'max-width:44vw;font-size:12px!important}';
 document.head.appendChild(st);
 hudEl=document.createElement('div');hudEl.id='futHud';
 document.body.appendChild(hudEl);
}
function contarSentinela(){var n=0;for(var i=0;i<SENT.length;i++)if(SENT[i].vivo)n++;return n}
function pintarHud(){
 if(!hudEl)return;
 hudEl.innerHTML='<span>Red <b>'+RED+'/6</b></span>'+
  '<span>Aros <b>'+AROS_OK+'/6</b></span>'+
  '<span>Centinelas <b>'+contarSentinela()+'/'+SENT_TOTAL+'</b></span>';
 hudEl.style.display=(W&&W.WORLD==='futurista')?'flex':'none';
}

/* ============================ centinelas y aros =========================== */
var SENT_DEF=[[160,160,30,26],[96,230,27,13],[224,230,27,13],[80,160,25,11],[240,160,25,11]];
var BALAS=[];
function matL(c,e,op){
 return new THREE.MeshLambertMaterial({color:c,emissive:e||0x000000,transparent:!!op,opacity:op||1});
}
function crearCentinela(i){
 var d=SENT_DEF[i],g=new THREE.Group();
 g.add(new THREE.Mesh(new THREE.BoxGeometry(1.5,.55,1.5),matL(0x2b3340,0x101820)));
 var ojo=new THREE.Mesh(new THREE.BoxGeometry(.5,.22,.3),matL(0xff3b3b,0xff2020));
 ojo.position.set(0,.02,.8);g.add(ojo);
 var aro=new THREE.Mesh(new THREE.TorusGeometry(.95,.09,6,14),matL(0x4de1ff,0x1a6f88));
 aro.rotation.x=Math.PI/2;g.add(aro);
 for(var k=0;k<4;k++){
  var bra=new THREE.Mesh(new THREE.BoxGeometry(1.05,.08,.16),matL(0x3c4757,0x0a1018));
  bra.position.set(Math.cos(k*Math.PI/2)*.85,.2,Math.sin(k*Math.PI/2)*.85);
  bra.rotation.y=-k*Math.PI/2;g.add(bra);
 }
 escena.add(g);
 return {i:i,cx:d[0],cz:d[1],y:d[2],r:d[3],ang:i*1.2566,hp:2,vivo:true,g:g,ojo:ojo,aro:aro,
  recarga:1.6+i*.5,flash:0,x:d[0]+d[3],z:d[1],yy:d[2]};
}
function crearAros(){
 for(var i=0;i<AROS_DEF.length;i++){
  var a=AROS_DEF[i];
  var m=new THREE.Mesh(new THREE.TorusGeometry(4,.3,8,22),matL(0x9a4dff,0x5a1fa8,true));
  m.position.set(a[0],a[1],a[2]);
  m.rotation.y=(i%2)?Math.PI/2:0;
  escena.add(m);
  AROS.push({i:i,x:a[0],y:a[1],z:a[2],m:m,ok:false});
 }
}
function esHerramienta(id){return id===ID_REACTOR||id===ID_CANON||id===ID_GARFIO||id===ID_ESCANER}

/* -------------------------------- sonido ---------------------------------- */
var AC=null;
function beep(f,d,type,vol){
 try{
  if(!AC)AC=new (win.AudioContext||win.webkitAudioContext)();
  var o=AC.createOscillator(),g=AC.createGain();
  o.type=type||'sine';o.frequency.value=f;g.gain.value=vol||.1;
  o.connect(g);g.connect(AC.destination);o.start();
  g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+(d||.15));
  o.stop(AC.currentTime+(d||.15)+.02);
 }catch(e){}
}

/* --------------------------------- balas ---------------------------------- */
function bala(x,y,z,tx,ty,tz,color,hurt){
 var m=new THREE.Mesh(new THREE.SphereGeometry(.22,6,6),
  new THREE.MeshBasicMaterial({color:color||0xff5a3c}));
 m.position.set(x,y,z);escena.add(m);
 BALAS.push({m:m,x0:x,y0:y,z0:z,x1:tx,y1:ty,z1:tz,t:0,dur:.55,hurt:hurt!==false});
}
function pasoBalas(dt){
 for(var i=BALAS.length-1;i>=0;i--){
  var b=BALAS[i];b.t+=dt/b.dur;
  var f=Math.min(1,b.t);
  b.m.position.set(b.x0+(b.x1-b.x0)*f,b.y0+(b.y1-b.y0)*f,b.z0+(b.z1-b.z0)*f);
  if(f>=1){
   escena.remove(b.m);BALAS.splice(i,1);
   var me=W&&W.me;
   if(b.hurt&&me&&!me.dead&&Math.hypot(me.x-b.x1,me.y+1-b.y1,me.z-b.z1)<2.4){W.hurtM(1);beep(120,.12,'square',.08)}
  }
 }
}


/* ========================= objeto en la mano (vista) ======================= */
/* El motor dibuja una caja gris de 0.2 delante de la cámara como "mano". Con
   herramienta del mundo esa caja sobra: se oculta y en su lugar se dibuja el
   objeto que el jugador lleva (reactor, cañón o garfio). */
var manoMotor=null,manoFut=null;
function buscarManoMotor(){
 try{
  var k=W.camera.children||[];
  for(var i=0;i<k.length;i++){
   var o=k[i];
   if(o&&o.isMesh&&o.geometry&&o.geometry.type==='BoxGeometry'&&o.geometry.parameters&&
      Math.abs((o.geometry.parameters.width||0)-0.2)<1e-6){manoMotor=o;return true}
  }
 }catch(e){}
 return false;
}
function piezaVM(id){
 var g=new THREE.Group();
 if(id===ID_ESCANER){
  var pn=new THREE.Mesh(new THREE.BoxGeometry(.16,.12,.03),
   new THREE.MeshBasicMaterial({color:0x0d2a33}));
  pn.position.set(0,.02,-.22);g.add(pn);
  var on=new THREE.Mesh(new THREE.TorusGeometry(.045,.012,6,12),
   new THREE.MeshBasicMaterial({color:0x9df3ff}));
  on.position.set(0,.03,-.22);g.add(on);
  var cuerpo2=new THREE.Mesh(new THREE.BoxGeometry(.09,.14,.09),
   new THREE.MeshLambertMaterial({color:0x123a46,emissive:0x0a2630}));
  cuerpo2.position.set(0,-.12,-.14);g.add(cuerpo2);
 }else if(id===ID_REACTOR){
  var aro=new THREE.Mesh(new THREE.TorusGeometry(.11,.028,8,16),
   new THREE.MeshBasicMaterial({color:0x4de1ff}));
  aro.position.set(0,.02,-.2);g.add(aro);
  var nucleo=new THREE.Mesh(new THREE.SphereGeometry(.055,10,10),
   new THREE.MeshBasicMaterial({color:0x9df3ff}));
  nucleo.position.set(0,.02,-.2);g.add(nucleo);
  var cuerpo=new THREE.Mesh(new THREE.BoxGeometry(.1,.16,.1),
   new THREE.MeshLambertMaterial({color:0x123a46,emissive:0x0a2630}));
  cuerpo.position.set(0,-.12,-.12);g.add(cuerpo);
 }else if(id===ID_CANON){
  var cano=new THREE.Mesh(new THREE.BoxGeometry(.1,.1,.5),
   new THREE.MeshLambertMaterial({color:0x2a3340,emissive:0x0b1218}));
  cano.position.set(0,.02,-.24);g.add(cano);
  var celda=new THREE.Mesh(new THREE.SphereGeometry(.055,10,10),
   new THREE.MeshBasicMaterial({color:0x5cf08a}));
  celda.position.set(0,.02,-.5);g.add(celda);
  var emp=new THREE.Mesh(new THREE.BoxGeometry(.09,.18,.1),
   new THREE.MeshLambertMaterial({color:0x3f4d5e,emissive:0x0a1018}));
  emp.position.set(0,-.13,-.08);g.add(emp);
 }else{
  var br1=new THREE.Mesh(new THREE.BoxGeometry(.05,.05,.32),
   new THREE.MeshLambertMaterial({color:0xc9d3e0,emissive:0x2a3340}));
  br1.position.set(-.07,0,-.22);g.add(br1);
  var br2=br1.clone();br2.position.x=.07;g.add(br2);
  var base=new THREE.Mesh(new THREE.BoxGeometry(.19,.06,.06),
   new THREE.MeshLambertMaterial({color:0xc9d3e0,emissive:0x2a3340}));
  base.position.set(0,0,-.06);g.add(base);
  var chispa=new THREE.Mesh(new THREE.SphereGeometry(.045,8,8),
   new THREE.MeshBasicMaterial({color:0xffd36b}));
  chispa.position.set(0,-.02,-.36);g.add(chispa);
 }
 g.position.set(.16,-.27,-1.0);
 g.rotation.set(.08,-.45,.10);
 g.scale.set(.6,.6,.6);
 g.visible=false;
 return g;
}
function montarMano(){
 if(manoFut)return;
 try{
  manoFut={};
  for(var i=0;i<TIPOS.length;i++){
   var g=piezaVM(TIPOS[i].id);
   W.camera.add(g);manoFut[TIPOS[i].id]=g;
  }
 }catch(e){manoFut=null}
}
function pasoMano(){
 if(!manoMotor)buscarManoMotor();
 if(!manoFut)montarMano();
 var sel=W.me.hot[W.me.slot],esH=esHerramienta(sel);
 if(manoMotor&&manoMotor.visible&&esH)manoMotor.visible=false;
 if(!manoFut)return;
 for(var i=0;i<TIPOS.length;i++){
  var id=TIPOS[i].id,g=manoFut[id];
  if(g)g.visible=(id===sel);
 }
}

/* ========================= personajes del mundo =========================== */
/* La ciudad tiene sus propios personajes. Los bots genéricos del motor
   (Mateo, Valeria, Santiago...) no aparecen aquí: se apagan y se sacan de la
   lista de jugadores. Los de este mundo son:
     · 3 vigías holográficos: flotan en la plaza, el maglev y la subestación y
       dicen cuál es el nodo que falta más cerca.
     · 1 dron de reparto: da vueltas sobre la avenida y canta el avance.
     · 5 centinelas: los drones hostiles de arriba. */
var PERSONAJES=[],ultimoApagon=0,ultimoBarrido=0;
var NOMBRES_MOTOR=['Mateo','Valeria','Santiago','Camila','Emilio','Renata','Leo','Sofía'];
function topeSuelo(x,z){
 try{for(var y=44;y>1;y--){if(W.get(x,y,z))return y}}catch(e){}
 return 16;
}
function crearVigia(x,z,nombre){
 var hb=topeSuelo(x,z),g=new THREE.Group();
 var mat=new THREE.MeshBasicMaterial({color:0x4de1ff,transparent:true,opacity:.4});
 var cuerpo=new THREE.Mesh(new THREE.BoxGeometry(.38,.72,.24),mat);cuerpo.position.y=.48;g.add(cuerpo);
 var cabeza=new THREE.Mesh(new THREE.BoxGeometry(.24,.24,.24),mat);cabeza.position.y=1.0;g.add(cabeza);
 var halo=new THREE.Mesh(new THREE.TorusGeometry(.34,.03,6,16),
  new THREE.MeshBasicMaterial({color:0x9df3ff,transparent:true,opacity:.7}));
 halo.rotation.x=Math.PI/2;halo.position.y=1.26;g.add(halo);
 g.position.set(x+.5,hb+1,z+.5);
 g.scale.set(.85,.85,.85);
 escena.add(g);
 PERSONAJES.push({tipo:'vigia',g:g,x:x+.5,z:z+.5,base:hb+1,n:nombre,cd:0,halo:halo});
}
function crearDronAmigo(){
 var g=new THREE.Group();
 g.add(new THREE.Mesh(new THREE.BoxGeometry(.9,.34,.9),
  new THREE.MeshLambertMaterial({color:0x2b3340,emissive:0x101820})));
 var ojo=new THREE.Mesh(new THREE.SphereGeometry(.16,8,8),new THREE.MeshBasicMaterial({color:0x5cf08a}));
 ojo.position.set(0,0,.5);g.add(ojo);
 for(var k=0;k<4;k++){
  var bra=new THREE.Mesh(new THREE.BoxGeometry(.7,.06,.12),
   new THREE.MeshLambertMaterial({color:0x3c4757,emissive:0x0a1018}));
  bra.position.set(Math.cos(k*Math.PI/2)*.6,.14,Math.sin(k*Math.PI/2)*.6);
  bra.rotation.y=-k*Math.PI/2;g.add(bra);
 }
 escena.add(g);
 PERSONAJES.push({tipo:'dron',g:g,x:LX,z:LZ+26,base:20,n:'Tilín',cd:0,ang:0,ojo:ojo});
}
function crearPersonajes(){
 crearVigia(174,184,'Vigía de la plaza');
 crearVigia(148,256,'Vigía del maglev');
 crearVigia(42,174,'Vigía de la subestación');
 crearDronAmigo();
}
function nodoPendienteCerca(x,z){
 var best=null,bd=1e9;
 for(var i=0;i<NODOS.length;i++){
  var n=NODOS[i];if(n.on)continue;
  var d=Math.hypot(n.x-x,n.z-z);
  if(d<bd){bd=d;best=n}
 }
 return best;
}
function pasoPersonajes(dt){
 for(var i=0;i<PERSONAJES.length;i++){
  var p=PERSONAJES[i];
  if(p.cd>0)p.cd-=dt;
  if(p.tipo==='vigia'){
   p.g.position.y=p.base+Math.sin(reloj*1.2+i)*0.16;
   p.g.rotation.y+=dt*0.6;
   if(p.halo)p.halo.rotation.z+=dt*1.4;
   if(p.cd<=0&&Math.hypot(W.me.x-p.x,W.me.z-p.z)<7){
    p.cd=26;
    var n=nodoPendienteCerca(p.x,p.z);
    tip(n?(p.n+': falta '+n.n+'. Enciéndelo con el reactor.'):(p.n+': la red está completa.'));
    beep(660,.1,'sine',.05);
   }
  }else if(p.tipo==='dron'){
   p.ang+=dt*0.35;
   p.g.position.set(LX+Math.cos(p.ang)*15,p.base+Math.sin(reloj*1.6)*0.5,LZ+26+Math.sin(p.ang)*15);
   p.g.rotation.y=-p.ang;
   if(p.cd<=0&&Math.hypot(W.me.x-p.g.position.x,W.me.z-p.g.position.z)<9){
    p.cd=30;
    tip('Tilín, dron de reparto: la red va '+RED+'/6 y los aros '+AROS_OK+'/6.');
    beep(520,.08,'triangle',.05);
   }
  }
 }
}
/* fuera los bots genéricos del motor y el botón Construir heredado */
var obsLista=null;
function vigilarLista(){
 try{
  var pl=document.getElementById('plist');
  if(!pl||obsLista)return;
  obsLista=new MutationObserver(function(){filtrarLista()});
  obsLista.observe(pl,{childList:true,subtree:true,characterData:true});
  filtrarLista();
 }catch(e){}
}
function filtrarLista(){
 try{
  var pl=document.getElementById('plist');if(!pl)return;
  var vivos=0;
  for(var k=0;k<pl.children.length;k++){
   var tx=pl.children[k].textContent||'';
   var esBot=false;
   for(var m2=0;m2<NOMBRES_MOTOR.length;m2++){
    if(tx.indexOf(NOMBRES_MOTOR[m2])>=0){esBot=true;break}
   }
   if(esBot)pl.children[k].style.display='none';
   else if(k>0)vivos++;
  }
  /* la cabecera cuenta a los bots del motor: se corrige al número real */
  var cab=pl.children[0];
  if(cab&&cab.textContent&&cab.textContent.indexOf('jugando')>=0){
   var t2=cab.textContent.replace(/(\d+)\s*jugando/,(vivos)+" jugando");
   if(t2!==cab.textContent)cab.textContent=t2;
  }
 }catch(e){}
}
function apagarHeredado(){
 try{
  var b=W.bots||[];
  for(var i=0;i<b.length;i++){
   var o=b[i];
   if(o.g){
    o.g.visible=false;o.g.position.set(-600,-80,-600);
    /* la etiqueta con el nombre va como sprite dentro del grupo: fuera también */
    if(!o.__futSinEtiqueta){
     o.__futSinEtiqueta=1;
     var quitar=[];
     o.g.traverse(function(h){if(h&&h.isSprite)quitar.push(h)});
     for(var q2=0;q2<quitar.length;q2++){try{o.g.remove(quitar[q2])}catch(e){}}
    }
   }
   o.x=-600;o.z=-600;o.y=-80;
  }
  /* las etiquetas con nombre del motor (jugadores y bots) se dibujan con un
     lienzo de 256x64: se apagan todas menos la mía */
  if(reloj-ultimoBarrido>.5){
   ultimoBarrido=reloj;
   var esc2=(W.camera&&W.camera.parent)?W.camera.parent:null;
   if(esc2){
    var v3=new THREE.Vector3();
    esc2.traverse(function(h){
     if(!h||!h.isSprite||h.__futEtiqueta)return;
     var im=h.material&&h.material.map&&h.material.map.image;
     if(!im||im.width!==256||im.height!==64)return;
     h.__futEtiqueta=1;
     try{h.getWorldPosition(v3)}catch(e){return}
     if(Math.hypot(v3.x-W.me.x,v3.z-W.me.z)>3)h.visible=false;
    });
   }
  }
 }catch(e){}
 try{var bb=document.getElementById('bBuild');if(bb&&bb.style.display!=='none')bb.style.display='none'}catch(e){}
 /* el combate con bots del motor pinta su nombre y su barra en el aire:
   en esta ciudad no hay bots, así que esas etiquetas también se apagan */
 try{
  var etq=document.querySelectorAll('.mcg-barra,.mcg-ko');
  for(var e1=0;e1<etq.length;e1++){
   var tx1=etq[e1].textContent||'';
   for(var e2=0;e2<NOMBRES_MOTOR.length;e2++){
    if(tx1.indexOf(NOMBRES_MOTOR[e2])>=0){etq[e1].style.display='none';break}
   }
  }
 }catch(e){}
 vigilarLista();filtrarLista();
}
/* ---------------------------- escáner de red ------------------------------ */
function escanear(){
 var me=W.me,n=nodoPendienteCerca(me.x,me.z);
 if(!n){tip('Escáner: los 6 nodos están encendidos, la red está completa');beep(990,.14,'sine',.07);return}
 var dx=n.x-me.x,dz=n.z-me.z,d=Math.hypot(dx,dz);
 var rumbo=(Math.abs(dx)>Math.abs(dz))?(dx>0?'este':'oeste'):(dz>0?'sur':'norte');
 beep(880,.08,'sine',.06);setTimeout(function(){beep(1180,.1,'sine',.05)},90);
 tip('Escáner: '+n.n+' a '+Math.round(d)+' bloques al '+rumbo);
}

/* --------------------------------- bucle ---------------------------------- */
function paso(t){
 win.requestAnimationFrame(paso);
 if(!listo)return;
 var dt=Math.min(.05,Math.max(0,(t-ultimo)/1000));ultimo=t;reloj+=dt;
 var me=W.me;if(!me)return;
 /* con herramienta propia en la mano, el toque no rompe bloques */
 var sel=me.hot[me.slot];
 if(esHerramienta(sel)&&W.brk)W.brk.holding=false;
 pasoMano();
 for(var i=0;i<SENT.length;i++){
  var s=SENT[i];if(!s.vivo)continue;
  s.ang+=dt*.3;
  var x=s.cx+Math.cos(s.ang)*s.r,z=s.cz+Math.sin(s.ang)*s.r;
  var y=s.y+Math.sin(reloj*1.3+i*1.1)*.75;
  s.x=x;s.z=z;s.yy=y;
  s.g.position.set(x,y,z);
  s.g.rotation.y=Math.atan2(me.x-x,me.z-z);
  s.aro.rotation.z+=dt*2.6;
  if(s.flash>0){s.flash-=dt;s.ojo.material.color.setHex(s.flash>0?0xffffff:0xff3b3b)}
  var dist=Math.hypot(me.x-x,me.z-z);
  if(dist<19&&!me.dead){
   s.recarga-=dt;
   if(s.recarga<=0){
    s.recarga=3.6+(i%3)*.5;
    bala(x,y,z,me.x,me.y+1,me.z,0xff5a3c);
    beep(320,.08,'square',.05);
   }
  }
 }
 pasoBalas(dt);
 pasoPersonajes(dt);
 if(dronBalas<DRON_TOPE)dronBalas=Math.min(DRON_TOPE,dronBalas+dt/DRON_REC);
 if(reloj-ultimoApagon>.08){ultimoApagon=reloj;apagarHeredado()}
 /* aros del circuito */
 for(var k=0;k<AROS.length;k++){
  var a=AROS[k];if(a.ok)continue;
  a.m.rotation.z+=dt*.5;
  if(Math.hypot(me.x-a.x,me.y+1-a.y,me.z-a.z)<4.2){
   a.ok=true;AROS_OK++;
   a.m.material.color.setHex(0x5cf08a);a.m.material.emissive.setHex(0x2f8a4a);
   a.m.scale.set(1.25,1.25,1.25);
   beep(880,.16,'triangle',.1);beep(1320,.2,'triangle',.07);
   tip(AROS_OK>=AROS.length?'Circuito de aros completo · '+AROS_OK+'/6':'Aro cruzado · '+AROS_OK+'/6');
   pintarHud();
  }
 }
 pintarHud();
}

/* ------------------------------ interacción ------------------------------- */
function nodoCerca(maxd){
 var me=W.me,best=null,bd=maxd;
 for(var i=0;i<NODOS.length;i++){
  var n=NODOS[i];if(n.on)continue;
  var d=Math.hypot(me.x-n.x,me.z-n.z);
  if(d<bd){bd=d;best=n}
 }
 return best;
}
function encenderNodo(n){
 n.on=true;RED++;
 W.setBlock(n.x,n.y,n.z,B.LUZ);
 W.setBlock(n.x,n.y+1,n.z,B.LUZ);
 W.setBlock(n.x,n.y+2,n.z,B.LUZ);
 W.setBlock(n.x,n.y+3,n.z,B.LUZ);
 beep(520,.18,'sine',.12);setTimeout(function(){beep(780,.22,'sine',.08)},90);
 tip('Nodo encendido: '+n.n+' · red '+RED+'/6');
 pintarHud();
 if(RED>=6)ciudadEnLinea();
}
function ciudadEnLinea(){
 try{
  var haz=new THREE.Mesh(new THREE.CylinderGeometry(.7,.7,42,10,1,true),
   new THREE.MeshBasicMaterial({color:0x9df3ff,transparent:true,opacity:.3,side:THREE.DoubleSide}));
  haz.position.set(LX,PLZ+34,LZ);escena.add(haz);
 }catch(e){}
 try{W.addInv(B.ORO,3);W.addInv(B.NEON,10);W.addInv(B.TINT,8)}catch(e){}
 beep(660,.3,'sine',.14);setTimeout(function(){beep(990,.45,'sine',.12)},180);
 tip('¡Ciudad en línea! La aguja quedó encendida y la recompensa está en tu inventario');
}
function dispararPlasma(){
 var me=W.me,dir=new THREE.Vector3();
 try{W.camera.getWorldDirection(dir)}catch(e){return}
 var best=null,bd=1e9,i,s;
 for(i=0;i<SENT.length;i++){
  s=SENT[i];if(!s.vivo)continue;
  var dx=s.x-me.x,dy=s.yy-(me.y+1.4),dz=s.z-me.z,d=Math.hypot(dx,dy,dz);
  if(d<.01||d>48)continue;
  var dot=(dx*dir.x+dy*dir.y+dz*dir.z)/d;
  if(dot<.5)continue;
  if(d<bd){bd=d;best=s}
 }
 var ox=me.x+dir.x*1.2,oy=me.y+1.4+dir.y*1.2,oz=me.z+dir.z*1.2;
 if(best){
  bala(ox,oy,oz,best.x,best.yy,best.z,0x5cf08a,false);
  best.hp--;best.flash=.12;best.ojo.material.color.setHex(0xffffff);
  beep(700,.1,'square',.08);
  if(best.hp<=0)derribar(best);
 }else{
  bala(ox,oy,oz,me.x+dir.x*40,me.y+1.4+dir.y*40,me.z+dir.z*40,0x5cf08a,false);
  beep(240,.08,'sawtooth',.05);
 }
}
function derribar(s){
 s.vivo=false;
 try{escena.remove(s.g)}catch(e){}
 for(var k=0;k<6;k++)
  bala(s.x,s.yy,s.z,s.x+(Math.random()-.5)*4,s.yy+(Math.random()-.5)*3,s.z+(Math.random()-.5)*4,0x9df3ff,false);
 beep(180,.25,'sawtooth',.12);
 var vivos=contarSentinela();
 tip(vivos?('Centinela derribado · quedan '+vivos):'Centinelas fuera de servicio · la ciudad es tuya');
 pintarHud();
}
function usarReactor(cx,cy){
 var n=nodoCerca(8);
 if(!n){
  var r=null;
  try{W.setAim(cx,cy);r=W.raycast(14)}catch(e){}
  try{W.setAim(null)}catch(e){}
  if(r)for(var i=0;i<NODOS.length;i++){
   var q=NODOS[i];
   if(!q.on&&q.x===r.x&&q.z===r.z&&Math.abs(q.y-r.y)<=2){n=q;break}
  }
 }
 if(!n){tip('Acércate a un nodo de energía (están marcados en el mapa) y toca con el reactor');beep(200,.1,'sawtooth',.06);return}
 encenderNodo(n);
}
function lanzarGarfio(cx,cy){
 var r=null;
 try{W.setAim(cx,cy);r=W.raycast(56)}catch(e){}
 try{W.setAim(null)}catch(e){}
 if(!r){tip('Apunta a una torre con el garfio');beep(200,.1,'sawtooth',.06);return}
 beep(520,.12,'triangle',.08);
 W.teleportTo(r.x,r.z);
}
function accion(cx,cy){
 if(!listo||!W||!W.me)return;
 var id=W.me.hot[W.me.slot];
 if(id===ID_REACTOR)usarReactor(cx,cy);
 else if(id===ID_CANON)dispararPlasma();
 else if(id===ID_GARFIO)lanzarGarfio(cx,cy);
 else if(id===ID_ESCANER)escanear();
}
var tAp=null;
function engancharToques(){
 var z=document.getElementById('zone');
 if(!z||z.__futTap)return;
 z.__futTap=1;
 z.addEventListener('touchstart',function(e){
  if(!listo||!W||W.WORLD!=='futurista')return;
  if(!esHerramienta(W.me.hot[W.me.slot]))return;
  var t=e.changedTouches[0];
  tAp={id:t.identifier,x:t.clientX,y:t.clientY,t0:performance.now(),mov:0};
 },{passive:true});
 z.addEventListener('touchmove',function(e){
  if(!tAp)return;
  for(var i=0;i<e.changedTouches.length;i++){
   var t=e.changedTouches[i];
   if(t.identifier===tAp.id&&Math.hypot(t.clientX-tAp.x,t.clientY-tAp.y)>14)tAp.mov=1;
  }
 },{passive:true});
 z.addEventListener('touchend',function(e){
  if(!tAp)return;
  for(var i=0;i<e.changedTouches.length;i++){
   var t=e.changedTouches[i];
   if(t.identifier!==tAp.id)continue;
   var ok=(performance.now()-tAp.t0<520)&&!tAp.mov;
   var cx=t.clientX,cy=t.clientY;tAp=null;
   if(ok)accion(cx,cy);
  }
 });
 z.addEventListener('mousedown',function(e){
  if(!listo||!W||W.WORLD!=='futurista'||e.button!==0)return;
  if(!esHerramienta(W.me.hot[W.me.slot]))return;
  if(document.pointerLockElement===z){accion(win.innerWidth/2,win.innerHeight/2);return}
  accion(e.clientX,e.clientY);
 });
}

/* -------------------------------- arranque -------------------------------- */
function arrancar(){
 if(arrancado)return;
 var w=win.__w;
 if(!w||!w.me||!w.camera||typeof win.THREE==='undefined'){setTimeout(arrancar,120);return}
 W=w;escena=w.camera.parent;
 if(!escena){setTimeout(arrancar,120);return}
 if(w.WORLD!=='futurista')return;      /* este módulo solo vive en su mundo */
 arrancado=true;
 try{if(Math.abs(w.me.yaw||0)<0.001)w.me.yaw=Math.PI}catch(e){}
 montarHud();
 for(var i=0;i<SENT_TOTAL;i++)SENT.push(crearCentinela(i));
 crearAros();
 crearPersonajes();
 apagarHeredado();
 montarDron();
 listo=true;ultimo=performance.now();
 pintarHud();engancharToques();
 win.requestAnimationFrame(paso);
 /* los drones del motor se quedan: aquí vuelan con MUNDO_DRON */
 setTimeout(function(){
  tip('Ciudad futurista · enciende los 6 nodos de energía con el reactor');
  beep(520,.12,'sine',.08);
 },1400);
}
if(typeof document!=='undefined'){
 if(document.readyState==='complete')setTimeout(arrancar,0);
 else window.addEventListener('DOMContentLoaded',function(){setTimeout(arrancar,0)});
 setTimeout(arrancar,1200);
}

/* ====================== el dron del motor (MUNDO_DRON) ==================== */
/* El motor monta un dron por mundo y le pregunta a este objeto qué hay que
   hacer. Todo es opcional: lo que no exista, el dron se calla. La misión de
   esta ciudad es encender los 6 nodos; el destino es el nodo que falta más
   cerca, y los centinelas son los peligros. */
function nodoPendienteDesde(x,z){
 var best=null,bd=1e9;
 for(var i=0;i<NODOS.length;i++){
  var n=NODOS[i];if(n.on)continue;
  var d=Math.hypot(x-n.x,z-n.z);
  if(d<bd){bd=d;best=n}
 }
 return best;
}
function dronMision(){
 var me=(W&&W.me)?W.me:{x:LX,z:LZ};
 var fin=RED>=6,falta=fin?null:nodoPendienteDesde(me.x,me.z);
 var aviso;
 if(fin)aviso=(AROS_OK<AROS.length)?('Red completa · faltan los aros '+AROS_OK+'/'+AROS.length):'Ciudad en línea: red y aros completos';
 else if(falta)aviso='Falta '+falta.n+' · red '+RED+'/6';
 else aviso='Red '+RED+'/6';
 return {
  aviso:aviso,
  destino:fin?{x:LX,z:LZ,nombre:'La aguja'}:{x:falta.x,z:falta.z,nombre:falta.n},
  hechos:RED,total:6,fin:fin
 };
}
function dronPeligros(){
 var me=(W&&W.me)?W.me:{x:LX,z:LZ},out=[];
 for(var i=0;i<SENT.length;i++){
  var s=SENT[i];if(!s.vivo)continue;
  out.push({tipo:'centinela',id:s.i,x:s.x,z:s.z,
   dist:+Math.hypot(s.x-me.x,s.z-me.z).toFixed(1),hp:s.hp,meAtaca:true});
 }
 return out;
}
function dronEnemigos(){
 var out=[];
 for(var i=0;i<SENT.length;i++){
  var s=SENT[i];
  out.push({x:s.x,y:s.yy,z:s.z,hp:s.hp,vivo:!!s.vivo,nombre:'Centinela '+(s.i+1)});
 }
 return out;
}
function dronObjetivos(){
 var out=[];
 for(var i=0;i<NODOS.length;i++){
  var n=NODOS[i];if(n.on)continue;
  out.push({x:n.x,y:n.y,z:n.z,nombre:n.n});
 }
 return out;
}
function dronFase(){
 if(RED>=6)return 'victoria';
 return 'red';
}
function dronJugador(){
 var me=(W&&W.me)?W.me:{x:LX,y:PLZ,z:LZ,yaw:0};
 return {x:me.x,y:me.y,z:me.z,yaw:me.yaw||0};
}
function dronDisparar(id){
 var s=null,i;
 if(typeof id==='number')s=SENT[id]||null;
 else if(typeof id==='string'){
  var m3=/(\d+)\s*$/.exec(id);
  if(m3)s=SENT[(+m3[1])-1]||null;
 }
 if(!s){
  for(i=0;i<SENT.length;i++)if(SENT[i].vivo){s=SENT[i];break}
 }
 if(!s||!s.vivo)return false;
 if(dronBalas<1){beep(200,.07,'sawtooth',.04);return false}
 dronBalas-=1;
 s.hp--;s.flash=.12;
 try{s.ojo.material.color.setHex(0xffffff)}catch(e){}
 beep(760,.07,'square',.05);
 if(s.hp<=0)derribar(s);
 return true;
}
/* munición del dron: 40 disparos y recarga de 1 cada 1,2 s, para que no
   gane la pelea solo */
var DRON_TOPE=40,DRON_REC=1.2,dronBalas=DRON_TOPE;
function dronMunicion(){return Math.floor(dronBalas)}
function montarDron(){
 win.MUNDO_DRON={
  mision:dronMision,
  peligros:dronPeligros,
  enemigos:dronEnemigos,
  objetivos:dronObjetivos,
  fase:dronFase,
  jugador:dronJugador,
  disparar:dronDisparar,
  municion:dronMunicion
 };
}
/* ------------------------------ pruebas ---------------------------------- */
win.__fut={
 version:VER,mundo:'futurista',
 huella:function(){return HU},
 cofres:function(){return COFRES},
 listo:function(){return listo},
 estado:function(){
  return {red:RED,aros:AROS_OK,sentinelas:contarSentinela(),total:SENT_TOTAL,
   nodos:NODOS.map(function(n){return {n:n.n,x:n.x,y:n.y,z:n.z,on:n.on}}),
   arosDef:AROS.map(function(a){return {x:a.x,y:a.y,z:a.z,ok:a.ok}}),
   barra:(M.barra&&M.barra.futurista)||null,
   herramientas:TIPOS.map(function(t){return {id:t.id,n:t.n,icono:!!t.ico}}),
   personajes:PERSONAJES.map(function(p){return p.tipo+':'+p.n}),
   botsMotor:(W&&W.bots)?W.bots.length:-1,
   escena:!!escena};
 },
 encender:function(i){if(NODOS[i]&&!NODOS[i].on)encenderNodo(NODOS[i])},
 derribarTodas:function(){for(var i=0;i<SENT.length;i++)if(SENT[i].vivo)derribar(SENT[i])}
};
})();
