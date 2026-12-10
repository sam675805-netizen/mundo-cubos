/* ============================================================================
   mundo-futurista.js — Mundo "Mundo futurista" (ciudad de neón) para Mundo Cubos
   Módulo aparte: NO toca index.html ni mundos.js. Se registra solo al cargar
   (window.MUNDOS.gen.futurista), añade su mundo, su tarjeta del menú y su
   miniatura. El movimiento, la cámara y el HUD son los del motor, sin cambios.

   Cómo lo usa el motor (index.html):
     genWorld()      -> MUNDOS.generar(WORLD, ctx) -> M.gen.futurista(ctx)
     spawnC          -> MUNDOS.spawn.futurista
     genStructures   -> se salta el mundo (MUNDOS.yaGenerado.futurista)
     cielo/noche     -> MUNDOS.cielo.futurista / MUNDOS.noche.futurista
     PFX             -> canal propio del mundo ('...-futurista')

   Determinista: misma semilla (M.semillas.futurista / ?seed=) = mismo mundo,
   byte a byte. Sin Math.random en la generación.
   ============================================================================ */
(function(){
'use strict';
var win=(typeof window!=='undefined')?window:{};
var M=win.MUNDOS=win.MUNDOS||{};
if(M.__futCargado)return;            // ya registrado (recarga del módulo)
M.__futCargado=1;

var SX=320,SZ=320,SY=48;
// ids de bloque del motor (TYPES de index.html)
var B={AIRE:0,PASTO:1,TIERRA:2,PIEDRA:3,TRONCO:4,HOJAS:5,ARENA:6,LADRILLO:7,CRISTAL:8,
 LANA:9,AGUA:10,TABLON:11,ADOQUIN:12,LAMPARA:13,NIEVE:14,COFRE:15,SBRICK:19,MARMOL:20,
 HORMIGON:21,TINT:22,TERRACOTA:23,ORO:24,MADERAOSC:25,NEON:26,ANTORCHA:27,LINTERNA:28,
 LUZ:29,PUERTA:30};

/* ------------------------------- registro --------------------------------- */
M.nombres=M.nombres||{};M.cielo=M.cielo||{};M.noche=M.noche||{};M.clima=M.clima||{};
M.semillas=M.semillas||{};M.spawn=M.spawn||{};M.lugares=M.lugares||{};M.gen=M.gen||{};
M.yaGenerado=M.yaGenerado||{};M.mobs=M.mobs||{};

M.nombres.futurista='Mundo futurista';
M.cielo.futurista=0x2b1a55;      // violeta profundo de cielo de ciudad
M.noche.futurista=0x06030f;
M.clima.futurista='clear';       // sin lluvia: el neón manda
M.semillas.futurista=7719;
M.yaGenerado.futurista=true;     // la ciudad la pone este módulo, no el motor
// Sin fauna del motor: ni aldeanos ni zombis paseando por la ciudad
M.mobs.futurista={suelo:[],pasivos:[],hostiles:[],aldeano:{k:'villager',n:'Habitante de la ciudad',t:0xcfe4ff}};

var LX=160,LZ=160;               // centro de la ciudad
M.spawn.futurista=[160,240];     // avenida, mirando a la torre central
M.lugares.futurista={torreCentral:[160,160],plazaNeon:[160,192],estacionMaglev:[160,252],
 muelleNorte:[108,104],muelleEste:[212,104]};

/* ------------------------------ azar determinista -------------------------- */
function sh(x,z,s){var h=(x*374761393+z*668265263+s*1442695041)|0;h=(h^(h>>>13))*1274126177|0;
 return ((h^(h>>>16))>>>0)/4294967295}
function sm(t){return t*t*(3-2*t)}
function vn(x,z,s){var xi=Math.floor(x),zi=Math.floor(z),xf=sm(x-xi),zf=sm(z-zi);
 var a=sh(xi,zi,s),b=sh(xi+1,zi,s),c=sh(xi,zi+1,s),d=sh(xi+1,zi+1,s);
 return a+(b-a)*xf+(c-a)*zf+(a-b-c+d)*xf*zf}

/* ================================ GENERADOR =============================== */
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
  if(dc>=38&&(x%14===0||z%14===0))put(x,h,z,B.NEON);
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
  if(d2>=10.5&&d2<=11.5)put(x,PLZ,z,(((x+z)%4)===0)?B.LUZ:B.NEON);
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
    if(anillo)put(x,y,z,B.NEON);else put(x,y,z,banda?B.TINT:B.HORMIGON)}}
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
   var banda=((y-hb)%6===0),anillo=((y-hb)%10===5),remate=(y===alto);
   for(var xx=x0;xx<=x1;xx++)for(var zz=z0;zz<=z1;zz++){
    var ex=(xx===x0||xx===x1),ez=(zz===z0||zz===z1);
    if(!ex&&!ez)continue;
    if(ex&&ez){put(xx,y,zz,B.NEON);continue}
    if(remate)put(xx,y,zz,B.ORO);
    else if(anillo)put(xx,y,zz,B.NEON);
    else put(xx,y,zz,banda?B.TINT:mat)}}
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
  return {cx:cx,cz:cz,hb:hb,alto:alto};
 }
 var T=[],MATS=[B.MARMOL,B.HORMIGON,B.SBRICK];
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

 /* ---- 7b. arco de entrada a la plaza sobre la avenida ---- */
 (function arco(){
  var za=212;
  for(i=0;i<2;i++){
   var px=(i===0?144:176);
   for(var y=lvl(px,za);y<=24;y++)for(var x=px;x<=px+2;x++)for(var z=za;z<=za+2;z++)
    put(x,y,z,(y>20?B.NEON:B.HORMIGON));
  }
  for(var x=144;x<=178;x++){put(x,25,za,B.ORO);put(x,26,za,B.NEON);put(x,25,za+1,B.ORO);put(x,26,za+1,B.NEON)}
 })();

 /* ---- 7c. pasarela de cristal entre dos torres ---- */
 (function pasarela(){
  var y0=26,x0=129,x1=199,z0=200,z1=202;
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

/* ------------------------------ pruebas ---------------------------------- */
win.__fut={
 version:'1.0',mundo:'futurista',
 huella:function(){return HU},
 cofres:function(){return COFRES},
 lugares:function(){return M.lugares.futurista},
 semilla:function(){return M.semilla?M.semilla('futurista'):M.semillas.futurista}
};
})();
