/* ============================================================================
   mundo-inframundo.js — Mundo "Inframundo" para Mundo Cubos
   Módulo aparte: NO toca index.html ni mundos.js. Se registra solo al cargar
   (window.MUNDOS.gen.inframundo), añade su mundo, su tarjeta, su barra y su HUD.

   Cómo lo usa el motor (index.html):
     genWorld()      -> MUNDOS.generar(WORLD, ctx) -> M.gen.inframundo(ctx)
     spawnC          -> MUNDOS.spawn.inframundo
     genStructures   -> se salta el mundo (MUNDOS.yaGenerado.inframundo)
     cielo/noche     -> MUNDOS.cielo.inframundo / MUNDOS.noche.inframundo
     barra           -> MUNDOS.barra.inframundo (pico, farol, brasa, corona)

   Determinista: misma semilla (M.semillas.inframundo / ?seed=) = mismo mundo.
   ============================================================================ */
(function(){
'use strict';
var win=(typeof window!=='undefined')?window:{};
var M=win.MUNDOS=win.MUNDOS||{};
if(M.__infraCargado)return;
M.__infraCargado=1;

var SX=320,SZ=320,SY=48;
var B={AIRE:0,PASTO:1,TIERRA:2,PIEDRA:3,TRONCO:4,HOJAS:5,ARENA:6,LADRILLO:7,CRISTAL:8,
 LANA:9,AGUA:10,TABLON:11,ADOQUIN:12,LAMPARA:13,NIEVE:14,COFRE:15,SBRICK:19,MARMOL:20,
 HORMIGON:21,HIELO:22,TERRACOTA:23,ORO:24,MADERAOSC:25,NEON:26,ANTORCHA:27,LINTERNA:28,
 LUZ:29,PUERTA:30};

M.nombres=M.nombres||{};M.cielo=M.cielo||{};M.noche=M.noche||{};M.clima=M.clima||{};
M.semillas=M.semillas||{};M.spawn=M.spawn||{};M.lugares=M.lugares||{};M.gen=M.gen||{};
M.yaGenerado=M.yaGenerado||{};M.mobs=M.mobs||{};

M.nombres.inframundo='Inframundo';
M.cielo.inframundo=0x3a1410;
M.noche.inframundo=0x0a0403;
M.clima.inframundo='clear';
M.semillas.inframundo=6661;
M.yaGenerado.inframundo=true;
M.mobs.inframundo={suelo:[],pasivos:[],hostiles:[]};

M.spawn.inframundo=[160,239];
M.lugares.inframundo={puerta:[160,246],puente:[160,154],trono:[160,86],pozo:[112,204],cripta:[212,212],portal2:[176,134]};

function sh(x,z,s){var h=(x*374761393+z*668265263+s*1442695041)|0;h=(h^(h>>>13))*1274126177|0;
 return ((h^(h>>>16))>>>0)/4294967295}
function sm(t){return t*t*(3-2*t)}
function vn(x,z,s){var xi=Math.floor(x),zi=Math.floor(z),xf=sm(x-xi),zf=sm(z-zi);
 var a=sh(xi,zi,s),b=sh(xi+1,zi,s),c=sh(xi,zi+1,s),d=sh(xi+1,zi+1,s);
 return a+(b-a)*xf+(c-a)*zf+(a-b-c+d)*xf*zf}

var HU='',COFRES=0,TRONO={x:160.5,y:0,z:86.5},PORTON={x0:155,x1:165,z:120,y0:0,y1:0};
var BRASEROS=[],POZO={x:112,z:204},LAVA={z0:148,z1:160,y:17},PORTAL={x:160,z:246,y:0};
var LAVAS=[],LAVA_Y=18,PORTALES=[],PORTAL2={x:176,z:134,y:21};

M.gen.inframundo=function(ctx){
 var W=ctx.world,HM=ctx.heightMap,IDX=ctx.idx;
 var sd=((M.semilla?M.semilla('inframundo'):M.semillas.inframundo)|0);
 var x,y,z,i,d,h,nCofres=0;

 function put(x,y,z,t){if(x<0||x>=SX||z<0||z>=SZ||y<0||y>=SY)return;W[IDX(x,y,z)]=t}
 function mirar(x,y,z){if(x<0||x>=SX||z<0||z>=SZ||y<0||y>=SY)return -1;return W[IDX(x,y,z)]}
 function lvl(x,z){x=Math.max(0,Math.min(SX-1,x|0));z=Math.max(0,Math.min(SZ-1,z|0));return HM[z*SX+x]}
 function box(x0,y0,z0,x1,y1,z1,t){for(y=y0;y<=y1;y++)for(x=x0;x<=x1;x++)for(z=z0;z<=z1;z++)put(x,y,z,t)}
 function cofre(x,y,z,cont){put(x,y,z,B.COFRE);nCofres++;
  if(ctx.structChests)ctx.structChests.push([x,y,z,cont||[25,19,24,29,26,27,0,0,0]])}
 function aplanar(x0,z0,w,dd,hh,piso){
  for(x=x0-1;x<=x0+w;x++)for(z=z0-1;z<=z0+dd;z++){
   if(x<1||z<1||x>=SX-1||z>=SZ-1)continue;
   for(y=0;y<=hh;y++)put(x,y,z,y<hh?B.PIEDRA:piso);
   for(y=hh+1;y<Math.min(SY,hh+14);y++)put(x,y,z,B.AIRE);
   HM[z*SX+x]=hh}}

 W.fill(0);

 /* ---- 1. suelo de basalto con vetas y costras de lava ---- */
 for(z=0;z<SZ;z++)for(x=0;x<SX;x++){
  var n1=vn(x/37,z/37,sd+1),n2=vn(x/11,z/11,sd+2),n3=vn(x/4,z/4,sd+3);
  h=19+Math.round((n1-0.5)*4+(n2-0.5)*2);
  if(h<16)h=16;if(h>23)h=23;
  /* meseta central del trono, llana */
  d=Math.hypot(x-160,z-100);
  if(d<46)h=20;
  if(d<26)h=21;
  HM[z*SX+x]=h;
  for(y=0;y<=h;y++){
   var t=B.PIEDRA;
   if(y===h)t=(n3>0.72?B.TERRACOTA:B.SBRICK);
   else if(y>=h-2)t=B.SBRICK;
   put(x,y,z,t)}
  if(n3>0.9&&h>0)put(x,h,z,B.ORO);
 }

 /* ---- 2. mar de lava y ríos entre la piedra ---- */
 LAVAS.length=0;
 function mar(x0,z0,x1,z1){LAVAS.push({x0:x0,z0:z0,x1:x1,z1:z1,y:LAVA_Y})}
 mar(16,160,304,235);      /* mar de lava que se ve nada mas entrar */
 mar(16,148,304,160);      /* rio del Puente de los Muertos */
 mar(52,58,66,152);        /* rio que baja del bosque de obsidiana */
 mar(252,58,266,152);      /* rio del este */
 mar(16,86,44,100);        /* poza al oeste de la sala */
 mar(276,86,304,100);      /* poza al este */
 for(var m=0;m<LAVAS.length;m++){
  var R=LAVAS[m],yL=R.y;
  for(z=R.z0;z<=R.z1;z++)for(x=R.x0;x<=R.x1;x++){
   if(x<1||z<1||x>=SX-1||z>=SZ-1)continue;
   var borde=(x===R.x0||x===R.x1||z===R.z0||z===R.z1);
   for(y=0;y<=yL-1;y++)put(x,y,z,B.PIEDRA);
   for(y=yL;y<=yL+6;y++)put(x,y,z,B.AIRE);
   if(borde){put(x,yL-1,z,B.SBRICK);HM[z*SX+x]=yL-1}
   else HM[z*SX+x]=yL-1;
  }
 }
 /* pasos de salida a ambos lados del puente */
 for(i=0;i<2;i++){
  var sx=(i?168:152);
  for(var dz=-1;dz<=1;dz++)for(var yy=0;yy<=2;yy++)put(sx+dz,lvl(sx,LAVA.z0-1)+yy,LAVA.z0-1,B.ADOQUIN);
 }

 /* ---- 3. Puerta del Inframundo (spawn) ---- */
 (function puerta(){
  var gx=PORTAL.x,gz=PORTAL.z,gy=19;
  aplanar(gx-11,236,23,19,gy,B.SBRICK);
  PORTAL.y=gy;
  for(i=0;i<2;i++){
   var px=gx-6+i*12;
   for(y=gy+1;y<=gy+11;y++)for(x=px;x<=px+2;x++)for(z=gz-2;z<=gz+2;z++)
    put(x,y,z,(y>gy+9)?B.NEON:B.MADERAOSC);
  }
  for(x=gx-6;x<=gx+8;x++){put(x,gy+12,gz-2,B.MADERAOSC);put(x,gy+13,gz-2,B.NEON);
   put(x,gy+12,gz+2,B.MADERAOSC);put(x,gy+13,gz+2,B.NEON)}
  for(x=gx-5;x<=gx+7;x++)for(z=gz-1;z<=gz+1;z++)put(x,gy+12,z,B.MADERAOSC);
  /* runas del dintel */
  for(x=gx-4;x<=gx+6;x+=2){put(x,gy+10,gz-3,B.LUZ);put(x,gy+9,gz-3,B.NEON)}
  /* dos braseros flanqueando la puerta (cuentan para los cinco) */
  var PLZ=[[gx-9,gz+4],[gx+9,gz+4],[gx-9,gz-6],[gx+9,gz-6],[gx,gz+8]];
  for(i=0;i<PLZ.length;i++){
   var bx=PLZ[i][0],bz=PLZ[i][1];
   put(bx,gy+1,bz,B.SBRICK);put(bx,gy+2,bz,B.TERRACOTA);
   BRASEROS.push({x:bx+0.5,y:gy+3,z:bz+0.5,bx:bx,by:gy+2,bz:bz,encendido:false});
  }
  if(ctx.wonders)ctx.wonders.push(['Puerta del Inframundo',gx,gz]);
 })();

 /* ---- 4. calzada de mármol de la puerta al puente y al trono ---- */
 (function calzada(){
  function tramo(x0,z0,x1,z1,w){
   var n=Math.max(Math.abs(x1-x0),Math.abs(z1-z0));
   for(var k=0;k<=n;k++){
    var px=Math.round(x0+(x1-x0)*k/n),pz=Math.round(z0+(z1-z0)*k/n);
    for(var dx=-w;dx<=w;dx++)for(var dz=-w;dz<=w;dz++){
     var qx=px+dx,qz=pz+dz;if(qx<1||qz<1||qx>=SX-1||qz>=SZ-1)continue;
     var qh=lvl(qx,qz);
     for(y=0;y<=qh;y++)put(qx,y,qz,y<qh?B.PIEDRA:B.SBRICK);
     put(qx,qh+1,qz,B.AIRE);put(qx,qh+2,qz,B.AIRE);put(qx,qh+3,qz,B.AIRE);
     HM[qz*SX+qx]=qh}
   }
  }
  tramo(160,242,160,236,2);
  /* calzada elevada sobre el mar de lava */
  for(z=161;z<=235;z++){
   for(x=159;x<=161;x++){put(x,19,z,B.SBRICK);put(x,20,z,B.AIRE);put(x,21,z,B.AIRE);HM[z*SX+x]=19}
   put(158,19,z,B.SBRICK);put(162,19,z,B.SBRICK);
   if(z%9===0){for(x=159;x<=161;x++)for(y=17;y<=18;y++)put(x,y,z,B.SBRICK)}
  }
  tramo(160,144,160,124,1);
  tramo(160,136,176,134,1);
 })();

 /* ---- 5. Puente de los Muertos sobre el río de lava ---- */
 (function puente(){
  var yD=21;
  for(z=LAVA.z0-2;z<=LAVA.z1+2;z++)for(x=156;x<=164;x++){
   put(x,yD,z,B.SBRICK);
   put(x,yD+1,z,B.AIRE);put(x,yD+2,z,B.AIRE);put(x,yD+3,z,B.AIRE);
   if(x===156||x===164)put(x,yD+1,z,B.MADERAOSC);
  }
  for(z=LAVA.z0;z<=LAVA.z1;z+=4){
   put(156,yD+1,z,B.ANTORCHA);put(164,yD+1,z,B.ANTORCHA);
  }
  for(z=LAVA.z0+1;z<=LAVA.z1-1;z+=4)for(x=156;x<=164;x+=4)
   for(y=18;y<yD;y++)put(x,y,z,B.SBRICK);
  if(ctx.wonders)ctx.wonders.push(['Puente de los Muertos',160,154]);
 })();

 /* ---- 6. Sala del Trono ---- */
 (function sala(){
  var x0=138,x1=182,z0=78,z1=122,hy=21;
  for(y=0;y<=hy;y++)for(x=x0-1;x<=x1+1;x++)for(z=z0-1;z<=z1+1;z++)put(x,y,z,y<hy?B.PIEDRA:B.SBRICK);
  for(y=hy+1;y<=hy+9;y++)for(x=x0-1;x<=x1+1;x++)for(z=z0-1;z<=z1+1;z++)put(x,y,z,B.AIRE);
  HM[z1*SX+x0]=hy;
  for(y=hy+1;y<=hy+7;y++)for(x=x0;x<=x1;x++)for(z=z0;z<=z1;z++){
   var ex=(x===x0||x===x1),ez=(z===z0||z===z1);
   if(!ex&&!ez)continue;
   var t=B.MADERAOSC;
   if(ex&&ez)t=B.NEON;
   else if(y===hy+7)t=B.NEON;
   else if(y===hy+4&&((x+z)%6===0))t=B.LUZ;
   put(x,y,z,t)}
  for(x=x0;x<=x1;x++)for(z=z0;z<=z1;z++)put(x,hy+8,z,B.MADERAOSC);
  var PIL=[[146,86],[174,86],[146,114],[174,114]];
  for(i=0;i<PIL.length;i++){
   for(y=hy+1;y<=hy+7;y++){put(PIL[i][0],y,PIL[i][1],B.MADERAOSC);put(PIL[i][0]+1,y,PIL[i][1],B.NEON)}
   put(PIL[i][0],hy+7,PIL[i][1],B.LUZ);
  }
  var tx=160,tz=86;
  for(x=tx-2;x<=tx+2;x++)for(z=tz-2;z<=tz+2;z++)put(x,hy+1,z,B.MARMOL);
  for(x=tx-1;x<=tx+1;x++)put(x,hy+2,tz-2,B.ORO);
  for(y=hy+2;y<=hy+5;y++){put(tx-2,y,tz-2,B.MADERAOSC);put(tx+2,y,tz-2,B.MADERAOSC);
   put(tx-2,y,tz+2,B.MADERAOSC);put(tx+2,y,tz+2,B.MADERAOSC)}
  for(x=tx-2;x<=tx+2;x++)for(z=tz-2;z<=tz+2;z++)put(x,hy+6,z,B.ORO);
  put(tx,hy+7,tz-2,B.LUZ);
  put(tx,hy+2,tz,B.ORO);put(tx,hy+3,tz,B.NEON);
  TRONO={x:tx+0.5,y:hy+2,z:tz+0.5};
  var BR=[[146,110],[174,110],[160,98]];
  for(i=0;i<BR.length;i++){
   put(BR[i][0],hy+1,BR[i][1],B.SBRICK);
   put(BR[i][0],hy+2,BR[i][1],B.TERRACOTA);
   put(BR[i][0],hy+3,BR[i][1],B.TERRACOTA);
   FUEGOS.push({x:BR[i][0]+0.5,y:hy+3.6,z:BR[i][1]+0.5,fase:(i*2.1)%6.28});
  }
  for(x=155;x<=165;x++)for(y=hy+1;y<=hy+4;y++)put(x,y,z1,B.NEON);
  PORTON={x0:155,x1:165,z:z1,y0:hy+1,y1:hy+4};
  cofre(144,hy+1,82,[24,25,29,26,27,0,0,0,0]);
  cofre(176,hy+1,82,[24,25,29,26,27,0,0,0,0]);
  if(ctx.wonders)ctx.wonders.push(['Sala del Trono',160,100]);
 })();

 /* ---- 7. Pozo de las almas ---- */
 (function pozo(){
  var px=POZO.x,pz=POZO.z,py=20;
  for(x=px-5;x<=px+5;x++)for(z=pz-5;z<=pz+5;z++){
   d=Math.max(Math.abs(x-px),Math.abs(z-pz));
   for(y=0;y<=py;y++)put(x,y,z,B.PIEDRA);
   if(d<=3){for(y=py-3;y<=py;y++)put(x,y,z,B.AIRE);put(x,py-4,z,B.LUZ)}
   else put(x,py,z,B.MARMOL);
   put(x,py+1,z,B.AIRE);put(x,py+2,z,B.AIRE);put(x,py+3,z,B.AIRE);
   HM[z*SX+x]=py}
  for(i=0;i<4;i++){var zz=pz+4-i,yy=py-i;
   for(x=px-1;x<=px+1;x++){put(x,yy,zz,B.MARMOL);put(x,yy+1,zz,B.AIRE);put(x,yy+2,zz,B.AIRE)}}
  put(px-4,py+1,pz-4,B.LUZ);put(px+4,py+1,pz-4,B.LUZ);
  put(px-4,py+1,pz+4,B.LUZ);put(px+4,py+1,pz+4,B.LUZ);
  cofre(px+3,py-3,pz-3,[29,24,25,0,0,0,0,0,0]);
  if(ctx.wonders)ctx.wonders.push(['Pozo de las almas',px,pz]);
 })();

 /* ---- 8. Bosque de obsidiana ---- */
 for(z=50;z<150;z++)for(x=40;x<130;x++){
  if(sh(x,z,sd+11)<0.988)continue;
  h=lvl(x,z);
  var alto=3+Math.floor(sh(x+1,z+2,sd+12)*7);
  for(y=1;y<=alto;y++)put(x,h+y,z,B.MADERAOSC);
  put(x,h+alto+1,z,B.LUZ);
  put(x-1,h+1,z,B.MADERAOSC);put(x+1,h+1,z,B.MADERAOSC);
 }

 /* ---- 9. Cripta al este ---- */
 (function cripta(){
  var cx=212,cz=212,cy=19;
  aplanar(cx-5,cz-4,11,9,cy,B.SBRICK);
  for(y=cy+1;y<=cy+4;y++)for(x=cx-4;x<=cx+4;x++)for(z=cz-3;z<=cz+3;z++){
   var ex=(x===cx-4||x===cx+4),ez=(z===cz-3||z===cz+3);
   if(!ex&&!ez)continue;
   put(x,y,z,(ex&&ez)?B.NEON:B.SBRICK)}
  for(x=cx-4;x<=cx+4;x++)for(z=cz-3;z<=cz+3;z++)put(x,cy+5,z,B.MADERAOSC);
  for(x=cx-1;x<=cx+1;x++){put(x,cy+1,cz+3,B.AIRE);put(x,cy+2,cz+3,B.AIRE)}
  put(cx-2,cy+1,cz-1,B.MARMOL);put(cx+2,cy+1,cz-1,B.MARMOL);
  put(cx,cy+2,cz-2,B.LUZ);
  cofre(cx-2,cy+2,cz-1,[25,24,29,26,0,0,0,0,0]);
  cofre(cx+2,cy+2,cz-1,[25,24,29,26,0,0,0,0,0]);
  if(ctx.wonders)ctx.wonders.push(['Cripta',cx,cz]);
 })();

 /* ---- 9b. columnas de hueso, grietas que brillan y braseros encendidos ---- */
 FUEGOS.length=0;
 (function decorado(){
  var COLS=[[152,232],[168,232],[152,198],[168,198],[152,172],[168,172],[150,152],[170,152],
   [148,112],[172,112],[144,96],[176,96],[124,196],[196,196]];
  for(i=0;i<COLS.length;i++){
   var cx=COLS[i][0],cz=COLS[i][1],cy=lvl(cx,cz);
   if(cy<19)continue;
   put(cx,cy,cz,B.SBRICK);put(cx,cy+1,cz,B.MARMOL);put(cx,cy+2,cz,B.MARMOL);
   put(cx,cy+3,cz,B.MARMOL);put(cx,cy+4,cz,B.MARMOL);put(cx,cy+5,cz,B.SBRICK);
   put(cx,cy+6,cz,B.LUZ);
   if(ctx.wonders)ctx.wonders.push(['Columna de hueso',cx,cz]);
  }
  /* grietas que brillan en el basalto */
  for(i=0;i<16;i++){
   var gx0=26+Math.floor(sh(i,3,sd+31)*268),gz0=40+Math.floor(sh(i,9,sd+32)*190);
   var lg=5+Math.floor(sh(i,7,sd+33)*11),dir=sh(i,5,sd+34)>0.5?1:0;
   for(var k=0;k<lg;k++){
    var gx=gx0+(dir?k:0),gz=gz0+(dir?0:k);
    if(gx<1||gz<1||gx>=SX-1||gz>=SZ-1)continue;
    var gy=lvl(gx,gz);
    if(gy<18)continue;
    if(mirar(gx,gy,gz)===B.AIRE)put(gx,gy,gz,B.LUZ);
   }
  }
  /* braseros encendidos que iluminan la calzada y el puente */
  function brasero(x,z){
   var y=lvl(x,z);if(y<19)return;
   put(x,y,z,B.SBRICK);put(x,y+1,z,B.TERRACOTA);put(x,y+2,z,B.TERRACOTA);
   FUEGOS.push({x:x+0.5,y:y+2.6,z:z+0.5,fase:(x*3+z*5)%628/100});
  }
  var bz;
  brasero(156,241);brasero(165,241);
  for(bz=144;bz>=126;bz-=6){brasero(156,bz);brasero(164,bz)}
  brasero(174,132);brasero(178,132);brasero(176,138);
 })();

 /* ---- 9c. Portal del fondo: plataforma y marco ---- */
 (function portal2(){
  var px=PORTAL2.x,pz=PORTAL2.z,py=PORTAL2.y;
  aplanar(px-5,pz-5,11,11,py,B.SBRICK);
  PORTAL2.y=py;
  for(y=py+1;y<=py+7;y++){put(px-3,y,pz,B.MADERAOSC);put(px+3,y,pz,B.MADERAOSC);
   put(px-3,y,pz,B.NEON);put(px+3,y,pz,B.NEON)}
  for(x=px-3;x<=px+3;x++)put(x,py+8,pz,B.MADERAOSC);
  for(x=px-3;x<=px+3;x++)put(x,py+9,pz,B.NEON);
  for(x=px-2;x<=px+2;x++)for(y=py+1;y<=py+7;y++)put(x,y,pz,B.AIRE);
  put(px,py+9,pz,B.LUZ);put(px-2,py+9,pz,B.LUZ);put(px+2,py+9,pz,B.LUZ);
  if(ctx.wonders)ctx.wonders.push(['Portal del fondo',px,pz]);
 })();

 /* ---- 10. huella (determinismo) ---- */
 var hh=2166136261;
 for(i=0;i<W.length;i+=7){hh^=W[i];hh=Math.imul(hh,16777619)}
 for(i=0;i<HM.length;i+=3){hh^=HM[i];hh=Math.imul(hh,16777619)}
 HU=(hh>>>0).toString(16);COFRES=nCofres;
};

/* ------------------------------- miniatura -------------------------------- */
(function portada(){
 try{
  if(typeof document==='undefined')return;
  win.PORTADAS=win.PORTADAS||{};
  if(win.PORTADAS.inframundo)return;
  var cv=document.createElement('canvas');cv.width=320;cv.height=150;
  var g=cv.getContext('2d');
  var gr=g.createLinearGradient(0,0,0,150);
  gr.addColorStop(0,'#1a0a08');gr.addColorStop(.5,'#3d1510');gr.addColorStop(1,'#0b0504');
  g.fillStyle=gr;g.fillRect(0,0,320,150);
  g.fillStyle='#ff6a1a';for(var i=0;i<9;i++){g.globalAlpha=.35+((i*7)%5)/10;
   g.beginPath();g.ellipse(18+i*36,132+(i%3)*5,22,7,0,0,6.3);g.fill()}
  g.globalAlpha=1;
  g.fillStyle='#ffb347';g.fillRect(0,138,320,12);
  g.fillStyle='#241010';g.fillRect(96,40,18,100);g.fillRect(206,40,18,100);
  g.fillStyle='#2f1414';g.fillRect(96,34,128,12);
  g.fillStyle='#ff3a1a';for(var k=0;k<5;k++)g.fillRect(104+k*22,30,6,4);
  g.fillStyle='#8a2a12';for(var t2=0;t2<7;t2++){g.beginPath();g.moveTo(30+t2*40,150);g.lineTo(44+t2*40,96);g.lineTo(58+t2*40,150);g.closePath();g.fill()}
  g.fillStyle='#ffd24a';for(var s2=0;s2<7;s2++){g.beginPath();g.arc(44+s2*40,94,3,0,6.3);g.fill()}
  win.PORTADAS.inframundo=cv.toDataURL('image/jpeg',0.8);
 }catch(e){}
})();

/* ------------------------------- herramientas ----------------------------- */
var ID_PICO=210,ID_FAROL=211,ID_BRASA=212,ID_CORONA=213;
function icono(fn){
 try{var c=document.createElement('canvas');c.width=c.height=32;var g=c.getContext('2d');
  fn(g);return c.toDataURL('image/png')}catch(e){return ''}
}
var ICO_PICO=icono(function(g){
 g.strokeStyle='#3a2a3a';g.lineWidth=4;g.lineCap='round';
 g.beginPath();g.moveTo(21,29);g.lineTo(12,15);g.stroke();
 g.strokeStyle='#6b4a7a';g.lineWidth=4;
 g.beginPath();g.moveTo(6,17);g.lineTo(12,15);g.lineTo(20,8);g.stroke();
 g.strokeStyle='#ff5a2a';g.lineWidth=2;
 g.beginPath();g.moveTo(9,13);g.lineTo(16,7);g.stroke();
});
var ICO_FAROL=icono(function(g){
 g.fillStyle='#4a2a1a';g.fillRect(14,4,4,5);
 g.fillStyle='#ffb347';g.beginPath();g.arc(16,17,8,0,6.3);g.fill();
 g.fillStyle='#fff0c0';g.beginPath();g.arc(16,17,4,0,6.3);g.fill();
 g.strokeStyle='#8a5a2a';g.lineWidth=2;
 g.beginPath();g.moveTo(8,17);g.lineTo(24,17);g.stroke();
 g.beginPath();g.moveTo(16,9);g.lineTo(16,25);g.stroke();
});
var ICO_BRASA=icono(function(g){
 g.fillStyle='#5a1a0a';g.beginPath();g.arc(16,20,9,0,6.3);g.fill();
 g.fillStyle='#ff6a1a';g.beginPath();g.arc(16,19,6,0,6.3);g.fill();
 g.fillStyle='#ffd24a';g.beginPath();g.arc(16,18,3,0,6.3);g.fill();
 g.fillStyle='#ff9a3a';g.beginPath();g.moveTo(16,2);g.lineTo(21,12);g.lineTo(11,12);g.closePath();g.fill();
});
var ICO_CORONA=icono(function(g){
 g.fillStyle='#e8b83a';
 g.beginPath();g.moveTo(4,24);g.lineTo(6,10);g.lineTo(11,17);g.lineTo(16,7);g.lineTo(21,17);g.lineTo(26,10);g.lineTo(28,24);g.closePath();g.fill();
 g.fillStyle='#ff3a1a';g.beginPath();g.arc(16,20,2.4,0,6.3);g.fill();
 g.fillStyle='#8a2a12';g.fillRect(4,24,24,3);
});
function registrarTiposInfra(){
 var T=null;
 try{if(typeof TYPES!=='undefined'&&TYPES)T=TYPES}catch(e){}
 if(!T){try{T=win.__w&&win.__w.TYPES}catch(e){}}
 if(!T)return false;
 if(T[ID_PICO]&&T[ID_FAROL]&&T[ID_BRASA]&&T[ID_CORONA])return true;
 T[ID_PICO]={n:'Pico de obsidiana',tool:'pick',dur:180,tiles:[0,0,0,0,0,0],icon:0,icono:ICO_PICO,snd:'stone',avg:[.45,.35,.5]};
 T[ID_FAROL]={n:'Farol de almas',hard:0,tiles:[0,0,0,0,0,0],icon:0,icono:ICO_FAROL,noBloque:true,sinBarra:true,avg:[.95,.75,.4]};
 T[ID_BRASA]={n:'Brasa eterna',hard:0,tiles:[0,0,0,0,0,0],icon:0,icono:ICO_BRASA,noBloque:true,sinBarra:true,avg:[.95,.45,.15]};
 T[ID_CORONA]={n:'Corona de obsidiana',hard:0,tiles:[0,0,0,0,0,0],icon:0,icono:ICO_CORONA,noBloque:true,sinBarra:true,avg:[.85,.7,.25]};
 try{T.length=Math.max(T.length,ID_CORONA+1)}catch(e){}
 return true;
}
M.barra=M.barra||{};
(function esperarTipos(n){
 if(registrarTiposInfra()){try{M.barra.inframundo=[ID_FAROL,ID_BRASA,ID_CORONA]}catch(e){}return}
 if(n>600)return;
 setTimeout(function(){esperarTipos(n+1)},5);
})(0);

/* =============================== PARTE VIVA =============================== */
var RT={listo:false,grupo:null,almas:[],murcielagos:[],celadores:[],braseros:0,almasAtrapadas:0,trono:false,portonAbierto:false,lava:null,avisoT:0,hurtT:0};
var FUEGOS=[],PORTALVIS=[],LAVAPLANOS=[],CENIZA=null,CADENAS=[],viajes=0,tpT=0,limpioT=0;

function mundoActual(){try{return (win.__w&&win.__w.WORLD)||''}catch(e){return ''}}
function suelo(x,z){
 var W=win.__w;if(!W||!W.get)return 20;
 for(var y=SY-2;y>=1;y--){var t=W.get(Math.floor(x),y,Math.floor(z));if(t&&t!==B.AGUA)return y+1}
 return 20;
}
function mat(c,op){return new THREE.MeshBasicMaterial({color:c,fog:true,transparent:op!==undefined,opacity:op===undefined?1:op})}

function alma(x,y,z){
 var g=new THREE.Group();
 var m=new THREE.Mesh(new THREE.SphereGeometry(0.42,10,8),mat(0x9fe8ff,0.72));
 var o=new THREE.Mesh(new THREE.SphereGeometry(0.22,8,6),mat(0xe8ffff,0.9));
 o.position.y=0.05;g.add(m);g.add(o);
 var cola=new THREE.Mesh(new THREE.ConeGeometry(0.26,0.9,6),mat(0x6fc8ff,0.5));
 cola.position.y=-0.62;cola.rotation.x=Math.PI;g.add(cola);
 g.position.set(x,y,z);
 return {g:g,cx:x,cy:y,cz:z,fase:(x*3+z*7)%628/100,r:1.4+((x+z)%5)*0.35,viva:true};
}
function murcielago(x,y,z,r){
 var g=new THREE.Group();
 var cuerpo=mat(0x2a1a22),ala=mat(0x3d2430);
 var b=new THREE.Mesh(new THREE.BoxGeometry(0.28,0.22,0.42),cuerpo);g.add(b);
 var ojos=mat(0xff4a2a);
 var o1=new THREE.Mesh(new THREE.BoxGeometry(0.06,0.06,0.06),ojos);o1.position.set(0.08,0.05,0.2);g.add(o1);
 var o2=new THREE.Mesh(new THREE.BoxGeometry(0.06,0.06,0.06),ojos);o2.position.set(-0.08,0.05,0.2);g.add(o2);
 var alas=[];
 for(var s=-1;s<=1;s+=2){
  var a=new THREE.Group();a.position.set(s*0.14,0.02,0);
  var m=new THREE.Mesh(new THREE.BoxGeometry(0.85,0.05,0.3),ala);m.position.x=s*0.42;a.add(m);
  g.add(a);alas.push(a);
 }
 g.position.set(x,y,z);
 return {g:g,alas:alas,cx:x,cy:y,cz:z,r:r,fase:(x+z)%628/100,v:0.8+((x*z)%5)/6};
}
function celador(x,y,z,z0,z1){
 var g=new THREE.Group();
 var cuerpo=mat(0x241826),brasa=mat(0xff5a1a),ojo=mat(0xffd24a);
 var torso=new THREE.Mesh(new THREE.BoxGeometry(1.0,1.7,0.7),cuerpo);torso.position.y=1.3;g.add(torso);
 var cab=new THREE.Mesh(new THREE.BoxGeometry(0.62,0.6,0.6),cuerpo);cab.position.y=2.45;g.add(cab);
 var o1=new THREE.Mesh(new THREE.BoxGeometry(0.12,0.1,0.06),ojo);o1.position.set(0.16,2.5,0.31);g.add(o1);
 var o2=new THREE.Mesh(new THREE.BoxGeometry(0.12,0.1,0.06),ojo);o2.position.set(-0.16,2.5,0.31);g.add(o2);
 var pecho=new THREE.Mesh(new THREE.BoxGeometry(0.3,0.3,0.08),brasa);pecho.position.set(0,1.6,0.36);g.add(pecho);
 for(var s=-1;s<=1;s+=2){
  var br=new THREE.Mesh(new THREE.BoxGeometry(0.26,1.3,0.26),cuerpo);br.position.set(s*0.66,1.3,0);g.add(br);
  var lg=new THREE.Mesh(new THREE.BoxGeometry(0.34,1.0,0.34),cuerpo);lg.position.set(s*0.26,0.5,0);g.add(lg);
 }
 g.position.set(x,y,z);
 return {g:g,z0:z0,z1:z1,dir:1,x:x,pecho:pecho,atk:0};
}
function texturaLava(){
 var cv=document.createElement('canvas');cv.width=cv.height=128;
 var g=cv.getContext('2d');
 g.fillStyle='#b8330a';g.fillRect(0,0,128,128);
 for(var i=0;i<560;i++){
  var r=Math.random(),x=(i*37)%128,y=(i*53)%128,s=2+r*8;
  g.fillStyle='rgba(255,'+(110+Math.floor(r*70))+',20,'+(0.18+r*0.35)+')';
  g.fillRect(x,y,s,s);
 }
 for(i=0;i<26;i++){
  var rx=(i*29)%128,ry=(i*61)%128;
  g.fillStyle='rgba(48,8,0,'+(0.5+((i*7)%4)/10)+')';
  g.beginPath();g.ellipse(rx,ry,6+((i*3)%7),4+((i*5)%6),0,0,6.3);g.fill();
 }
 var tex=new THREE.CanvasTexture(cv);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
 return tex;
}
function planosLava(){
 var out=[];
 for(var i=0;i<LAVAS.length;i++){
  var R=LAVAS[i],w=R.x1-R.x0+1,d=R.z1-R.z0+1;
  var tex=texturaLava();tex.repeat.set(Math.max(3,w/7),Math.max(3,d/7));
  var malla=new THREE.Mesh(new THREE.PlaneGeometry(w,d),
   new THREE.MeshBasicMaterial({map:tex,color:0xb45838,transparent:true,opacity:0.96,fog:true,depthWrite:false}));
  malla.rotation.x=-Math.PI/2;
  malla.position.set((R.x0+R.x1)/2+0.5,R.y+0.14,(R.z0+R.z1)/2+0.5);
  out.push({malla:malla,tex:tex});
 }
 return out;
}
function enLavaAhora(x,y,z){
 for(var i=0;i<LAVAS.length;i++){var R=LAVAS[i];
  if(x>=R.x0&&x<=R.x1+1&&z>=R.z0&&z<=R.z1+1&&y<=R.y+1.25)return true}
 return false;
}
function portalVisual(px,py,pz){
 var g=new THREE.Group();
 var cv=document.createElement('canvas');cv.width=cv.height=128;
 var c2=cv.getContext('2d');
 var gr=c2.createRadialGradient(64,64,3,64,64,64);
 gr.addColorStop(0,'rgba(255,246,214,0.98)');gr.addColorStop(.42,'rgba(255,124,36,0.8)');
 gr.addColorStop(.75,'rgba(190,40,90,0.45)');gr.addColorStop(1,'rgba(60,0,30,0)');
 c2.fillStyle=gr;c2.fillRect(0,0,128,128);
 for(var i=0;i<8;i++){
  c2.strokeStyle='rgba(255,'+(170+i*10)+',70,'+(0.55-i*0.05)+')';c2.lineWidth=3;
  c2.beginPath();c2.arc(64,64,9+i*7,i*0.55,i*0.55+3.7);c2.stroke();
 }
 var tex=new THREE.CanvasTexture(cv);
 var plano=new THREE.Mesh(new THREE.PlaneGeometry(4.8,6.6),
  new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:0.92,depthWrite:false,side:THREE.DoubleSide}));
 plano.position.set(px,py+3.3,pz);g.add(plano);
 for(var k=0;k<12;k++){
  var a=k/12*6.2832;
  var m=new THREE.Mesh(new THREE.BoxGeometry(0.26,0.26,0.26),mat(0xffc46a));
  m.position.set(px+Math.cos(a)*2.2,py+3.3+Math.sin(a)*3.2,pz);g.add(m);
 }
 return {g:g,plano:plano,tex:tex,px:px,py:py,pz:pz};
}
function ceniza(){
 var n=760,geo=new THREE.BufferGeometry(),pos=new Float32Array(n*3),vel=new Float32Array(n);
 for(var i=0;i<n;i++){
  pos[i*3]=(Math.random()-0.5)*76;pos[i*3+1]=Math.random()*28;pos[i*3+2]=(Math.random()-0.5)*76;
  vel[i]=0.7+Math.random()*1.2;
 }
 geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
 var cv=document.createElement('canvas');cv.width=cv.height=32;
 var cg=cv.getContext('2d');
 var rg=cg.createRadialGradient(16,16,1,16,16,15);
 rg.addColorStop(0,'rgba(255,236,214,1)');rg.addColorStop(.45,'rgba(240,200,168,0.75)');
 rg.addColorStop(1,'rgba(200,150,120,0)');
 cg.fillStyle=rg;cg.fillRect(0,0,32,32);
 var tex=new THREE.CanvasTexture(cv);
 var pts=new THREE.Points(geo,new THREE.PointsMaterial({map:tex,color:0xf4dcc2,size:0.30,transparent:true,opacity:0.8,depthWrite:false,fog:true}));
 return {pts:pts,pos:pos,vel:vel,n:n,geo:geo};
}
function cadenas(scene){
 var out=[];
 function cadena(x,y0,z,len,rot){
  var g=new THREE.Group();
  for(var i=0;i<len;i++){
   var m=new THREE.Mesh(new THREE.BoxGeometry(0.15,0.36,0.15),mat(0x5a4e56));
   m.position.set(x,y0-i*0.42,z);m.rotation.y=rot+i*0.5;g.add(m);
   if(i%2===0){var e=new THREE.Mesh(new THREE.BoxGeometry(0.26,0.1,0.26),mat(0x6a5c64));
    e.position.set(x,y0-i*0.42-0.2,z);g.add(e)}
  }
  scene.add(g);out.push(g);
 }
 cadena(158.5,31,246,7,0);cadena(161.5,31,246,5,0.8);
 cadena(174.5,30,134,6,0.3);cadena(177.5,30,134,8,1.1);
 cadena(150,30,96,6,0.5);cadena(170,30,96,6,0.2);
 cadena(160.5,32,120,5,0.9);
 return out;
}
function crearHud(){
 if(document.getElementById('infraHud'))return;
 var hud=document.createElement('div');hud.id='infraHud';
 hud.style.cssText='position:fixed;z-index:6;font-family:system-ui,sans-serif;left:50%;transform:translateX(-50%);'+
  'top:calc(max(8px,env(safe-area-inset-top)) + 74px);background:#2a0b08cc;color:#fff;padding:6px 14px;'+
  'border-radius:14px;font-weight:800;font-size:14px;border:2px solid #ff7a3a88;display:none;'+
  'pointer-events:none;text-shadow:0 1px 2px #000;white-space:nowrap';
 document.body.appendChild(hud);
 var av=document.createElement('div');av.id='infraAviso';
 av.style.cssText='position:fixed;z-index:6;font-family:system-ui,sans-serif;left:50%;transform:translateX(-50%);'+
  'bottom:calc(max(10px,env(safe-area-inset-bottom)) + 300px);background:#2a0b08dd;color:#fff;'+
  'padding:10px 16px;border-radius:14px;font-weight:800;font-size:14px;max-width:80vw;text-align:center;'+
  'opacity:0;transition:opacity .4s;pointer-events:none;border:2px solid #ff7a3a66';
 document.body.appendChild(av);
}
function pintarHud(){
 var h=document.getElementById('infraHud');if(!h)return;
 h.textContent='Braseros '+RT.braseros+'/5  ·  Almas '+RT.almasAtrapadas+'/'+RT.almas.length+'  ·  Trono '+(RT.trono?'reclamado':(RT.portonAbierto?'abierto':'sellado'));
}
function aviso(txt,ms){
 var el=document.getElementById('infraAviso');if(!el)return;
 el.textContent=txt;el.style.opacity='1';
 clearTimeout(RT.avisoT);RT.avisoT=setTimeout(function(){el.style.opacity='0'},ms||2400);
}
function pitido(f,dur){
 try{
  if(!RT.actx)RT.actx=new (window.AudioContext||window.webkitAudioContext)();
  var a=RT.actx,o=a.createOscillator(),g=a.createGain();
  o.type='sawtooth';o.frequency.value=f;
  g.gain.setValueAtTime(0.07,a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001,a.currentTime+(dur||0.16));
  o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+(dur||0.16));
 }catch(e){}
}

function conFaro(){try{var W=win.__w;return !!(W&&W.me&&W.me.hot[W.me.slot]===ID_FAROL)}catch(e){return false}}
function conBrasa(){try{var W=win.__w;return !!(W&&W.me&&W.me.hot[W.me.slot]===ID_BRASA)}catch(e){return false}}
function conCorona(){try{var W=win.__w;return !!(W&&W.me&&W.me.hot[W.me.slot]===ID_CORONA)}catch(e){return false}}

function encenderBrasero(){
 var W=win.__w;if(!W||!W.me)return false;
 var me=W.me,mejor=-1,md=1e9,i;
 for(i=0;i<BRASEROS.length;i++){
  if(BRASEROS[i].encendido)continue;
  var d=Math.hypot(BRASEROS[i].x-me.x,BRASEROS[i].z-me.z);
  if(d<md){md=d;mejor=i}
 }
 if(mejor<0){aviso('Los cinco braseros ya están encendidos');return false}
 if(md>8){aviso('Acércate a un brasero apagado');pitido(120,0.1);return false}
 var br=BRASEROS[mejor];br.encendido=true;
 try{W.setBlock(br.bx,br.by,br.bz,B.LUZ)}catch(e){}
 var g=new THREE.Group();
 var m1=new THREE.Mesh(new THREE.SphereGeometry(0.36,8,6),mat(0xff7a2a,0.92));
 var m2=new THREE.Mesh(new THREE.SphereGeometry(0.2,8,6),mat(0xffd24a,0.95));
 m2.position.y=0.16;g.add(m1);g.add(m2);
 g.position.set(br.x,br.y+0.4,br.z);RT.grupo.add(g);
 br.llama={g:g,m1:m1,m2:m2,fase:(br.bx*5+br.bz*3)%628/100};
 RT.braseros++;pintarHud();pitido(420,0.14);setTimeout(function(){pitido(560,0.12)},90);
 if(RT.braseros>=5)abrirPorton();
 else aviso('Brasero encendido: '+RT.braseros+' de 5');
 return true;
}
function abrirPorton(){
 if(RT.portonAbierto)return;
 var W=win.__w;if(!W||!W.setBlock)return;
 RT.portonAbierto=true;
 for(var x=PORTON.x0;x<=PORTON.x1;x++)for(var y=PORTON.y0;y<=PORTON.y1;y++){
  try{W.setBlock(x,y,PORTON.z,B.AIRE)}catch(e){}
 }
 pintarHud();pitido(220,0.4);
 setTimeout(function(){aviso('Los cinco braseros arden: el portón de la Sala del Trono se abrió',4200)},300);
}
function atraparAlma(){
 var W=win.__w;if(!W||!W.me)return false;
 var me=W.me,mejor=null,md=1e9,i;
 for(i=0;i<RT.almas.length;i++){
  var a=RT.almas[i];if(!a.viva)continue;
  var d=Math.hypot(a.g.position.x-me.x,a.g.position.y-(me.y+1.2),a.g.position.z-me.z);
  if(d<md){md=d;mejor=a}
 }
 if(!mejor){aviso('No quedan almas sueltas: todas están en el farol');return false}
 if(md>9){aviso('Acércate a un alma: flotan como luces azules');pitido(150,0.1);return false}
 mejor.viva=false;RT.grupo.remove(mejor.g);RT.almasAtrapadas++;
 pintarHud();pitido(880,0.12);setTimeout(function(){pitido(1180,0.1)},80);
 if(RT.almasAtrapadas>=RT.almas.length)aviso('Todas las almas recogidas: '+RT.almas.length);
 else aviso('Alma recogida: '+RT.almasAtrapadas+' de '+RT.almas.length);
 return true;
}
function reclamarTrono(){
 var W=win.__w;if(!W||!W.me)return false;
 if(!RT.portonAbierto){aviso('El portón sigue sellado: enciende los cinco braseros');pitido(130,0.12);return false}
 if(RT.trono){aviso('La corona ya es tuya');return false}
 var me=W.me;
 if(Math.hypot(TRONO.x-me.x,TRONO.z-me.z)>7){aviso('La corona se reclama en el trono, al fondo de la sala');pitido(130,0.1);return false}
 RT.trono=true;
 var g=new THREE.Group();
 var aro=new THREE.Mesh(new THREE.CylinderGeometry(0.5,0.5,0.24,10),mat(0xe8b83a));
 g.add(aro);
 for(var k=0;k<5;k++){
  var p=new THREE.Mesh(new THREE.ConeGeometry(0.1,0.34,4),mat(0xe8b83a));
  var a=k/5*6.2832;p.position.set(Math.cos(a)*0.42,0.26,Math.sin(a)*0.42);g.add(p);
 }
 var joya=new THREE.Mesh(new THREE.SphereGeometry(0.14,8,6),mat(0xff3a1a));
 joya.position.y=0.1;g.add(joya);
 g.position.set(TRONO.x,TRONO.y+1.6,TRONO.z);
 RT.grupo.add(g);RT.corona=g;
 pintarHud();pitido(300,0.2);setTimeout(function(){pitido(450,0.24)},140);
 aviso('Corona de obsidiana reclamada: el Inframundo es tuyo',3600);
 return true;
}
function engancharBarra(){
 var cv=document.querySelector('canvas');if(!cv||cv.__infraBarra)return;
 cv.__infraBarra=true;
 cv.addEventListener('pointerdown',function(e){
  try{
   if(mundoActual()!=='inframundo')return;
   if(conFaro()){atraparAlma();e.preventDefault();e.stopPropagation();return}
   if(conBrasa()){encenderBrasero();e.preventDefault();e.stopPropagation();return}
   if(conCorona()){reclamarTrono();e.preventDefault();e.stopPropagation();return}
  }catch(_){}
 },true);
}
setTimeout(engancharBarra,1200);setTimeout(engancharBarra,4500);

function arrancar(){
 var W=win.__w;
 if(!W||!W.WORLD||!W.camera){setTimeout(arrancar,250);return}
 if(mundoActual()!=='inframundo')return;
 if(RT.listo)return;
 var scene=W.camera.parent;
 if(!scene||typeof THREE==='undefined'){setTimeout(arrancar,300);return}
 RT.listo=true;
 try{if(scene.fog){scene.fog.near=34;scene.fog.far=140}}catch(e){}
 RT.grupo=new THREE.Group();scene.add(RT.grupo);
 /* fuera las nubes del motor: en el Inframundo solo hay ceniza */
 try{var nubes=[];scene.traverse(function(o){
   if(o.isMesh&&o.geometry&&o.geometry.parameters&&o.geometry.parameters.height===2.2&&o.geometry.parameters.width>=14)nubes.push(o)});
  for(i=0;i<nubes.length;i++)nubes[i].visible=false;}catch(e){}
 var i;
 LAVAPLANOS=planosLava();
 for(i=0;i<LAVAPLANOS.length;i++)RT.grupo.add(LAVAPLANOS[i].malla);
 /* portales: marco encendido y remolino que gira */
 PORTALVIS.length=0;
 PORTALVIS.push(portalVisual(PORTAL.x+0.5,(PORTAL.y||19)+1,PORTAL.z));
 PORTALVIS.push(portalVisual(PORTAL2.x+0.5,PORTAL2.y+1,PORTAL2.z));
 for(i=0;i<PORTALVIS.length;i++)RT.grupo.add(PORTALVIS[i].g);
 /* ceniza que cae y cadenas colgando */
 CENIZA=ceniza();RT.grupo.add(CENIZA.pts);
 CADENAS=cadenas(RT.grupo);
 /* braseros encendidos: llama viva sobre cada uno */
 for(i=0;i<FUEGOS.length;i++){
  var fg=FUEGOS[i],fl=new THREE.Group();
  var f1=new THREE.Mesh(new THREE.SphereGeometry(0.34,8,6),mat(0xff7a2a,0.9));
  var f2=new THREE.Mesh(new THREE.SphereGeometry(0.18,8,6),mat(0xffe08a,0.95));
  f2.position.y=0.16;fl.add(f1);fl.add(f2);fl.position.set(fg.x,fg.y,fg.z);
  RT.grupo.add(fl);fg.llama={g:fl,m1:f1,m2:f2,fase:fg.fase};
 }
 /* almas: pozo, calzada y sala */
 var AL=[[112,18,200],[108,18,208],[116,18,206],[112,22,204],[150,22,230],[170,22,232],
  [158,23,170],[162,23,166],[152,23,140],[168,23,136],[148,23,104],[172,23,104]];
 for(i=0;i<AL.length;i++)RT.almas.push(alma(AL[i][0],AL[i][1],AL[i][2]));
 /* murciélagos alrededor de pilares y del bosque */
 var MU=[[146,26,100],[174,26,100],[160,28,120],[100,24,120],[220,24,210],[60,26,100]];
 for(i=0;i<MU.length;i++)RT.murcielagos.push(murcielago(MU[i][0],MU[i][1],MU[i][2],4+i*1.5));
 /* dos celadores patrullando el puente y la calzada */
 RT.celadores.push(celador(158,22,152,146,160));
 RT.celadores.push(celador(162,22,168,162,176));
 try{var me0=W.me;me0.x=PORTAL.x+0.5;me0.y=suelo(PORTAL.x+0.5,PORTAL.z-3.5)+0.2;
  me0.z=PORTAL.z-3.5;me0.yaw=0;me0.pitch=0.03;me0.vx=0;me0.vy=0;me0.vz=0}catch(e){}
 crearHud();pintarHud();
 /* el motor recoloca la vista al entrar: la fijamos hacia el mundo */
 try{
  var fijar=function(){try{if(mundoActual()!=='inframundo')return;var m=win.__w&&win.__w.me;
   if(!m)return;m.x=PORTAL.x+0.5;m.z=PORTAL.z-7.5;m.y=suelo(PORTAL.x+0.5,PORTAL.z-7.5)+0.2;
   m.yaw=0;m.pitch=0.03;m.vy=0;m.vx=0;m.vz=0;}catch(e){}};
  setTimeout(fijar,500);setTimeout(fijar,1200);setTimeout(fijar,2400);
 }catch(e){}
 /* CSS del mundo: nada del motor (etiquetas de bots, Drones, lista de jugadores) */
 try{
  if(!document.getElementById('infraCss')){
   var stl=document.createElement('style');stl.id='infraCss';
   stl.textContent='body.infra .mcg-barra,body.infra .mcg-ko,body.infra #plist{display:none!important}body.infra #bar{bottom:calc(max(6px,env(safe-area-inset-bottom)) + 14px)!important}';
   document.head.appendChild(stl);
  }
  document.body.classList.add('infra');
 }catch(e){}
 var t0=performance.now();
 function paso(t){
  var dt=Math.min(0.05,(t-t0)/1000);t0=t;
  try{tick(dt,t/1000)}catch(e){}
  requestAnimationFrame(paso);
 }
 requestAnimationFrame(paso);
}

function limpiarMotor(){
 var W=win.__w;if(!W)return;
 try{var bs=document.querySelectorAll('.mcg-barra,.mcg-ko');
  for(var k=0;k<bs.length;k++)bs[k].style.display='none'}catch(e){}
 try{var B=W.bots||[];
  for(var j=0;j<B.length;j++){var b=B[j];if(!b)continue;
   if(b.g)b.g.visible=false;}}catch(e){}
 try{document.body.classList.add('infra')}catch(e){}
 try{var mc=document.querySelectorAll('.mcg-barra,.mcg-ko');for(var mi=0;mi<mc.length;mi++){if(mc[mi].parentNode)mc[mi].parentNode.removeChild(mc[mi])}}catch(e){}
 try{var kids=document.body.children;
  for(var m=0;m<kids.length;m++){var el=kids[m];
   if(el&&el.style&&el.style.bottom==='210px')el.style.display='none'}}catch(e){}
}

function tick(dt,t){
 var W=win.__w;if(!W||mundoActual()!=='inframundo')return;
 var me=W.me,i;
 var nm=document.getElementById('nm');
 var jugando=nm&&getComputedStyle(nm).display==='none';
 var hud=document.getElementById('infraHud');
 if(hud)hud.style.display=jugando?'block':'none';
 try{var sc=W.camera&&W.camera.parent;if(sc&&sc.fog){sc.fog.near=34;sc.fog.far=140}}catch(e){}

 for(i=0;i<LAVAPLANOS.length;i++){LAVAPLANOS[i].tex.offset.x=(t*0.035)%1;LAVAPLANOS[i].tex.offset.y=(t*0.014)%1}
 for(i=0;i<PORTALVIS.length;i++){var pv=PORTALVIS[i];
  pv.plano.rotation.z=t*0.8*(i?-1:1);
  pv.plano.material.opacity=0.78+0.16*Math.sin(t*2.4+i);
  pv.g.children[1+((i*3)%12)].scale.setScalar(1+0.4*Math.sin(t*5+i));}
 for(i=0;i<FUEGOS.length;i++){var fg2=FUEGOS[i];if(!fg2.llama)continue;
  var sf=0.8+0.28*Math.sin(t*9+fg2.fase);
  fg2.llama.m1.scale.set(sf,sf*1.25,sf);fg2.llama.m2.scale.set(sf*1.1,sf,sf*1.1);}
 if(CENIZA){var cp=CENIZA.pos;
  for(i=0;i<CENIZA.n;i++){cp[i*3+1]-=CENIZA.vel[i]*dt;
   cp[i*3]+=Math.sin(t*0.7+i)*dt*0.35;
   if(cp[i*3+1]<-1){cp[i*3+1]=26;cp[i*3]=(Math.random()-0.5)*76;cp[i*3+2]=(Math.random()-0.5)*76}}
  CENIZA.geo.attributes.position.needsUpdate=true;
  CENIZA.pts.position.set(me.x,me.y,me.z);}
 for(i=0;i<CADENAS.length;i++)CADENAS[i].rotation.z=Math.sin(t*0.9+i)*0.05;
 /* clima del motor apagado: en el Inframundo solo cae ceniza */
 try{if(W.wx&&W.wx.t&&W.wx.t!=='clear'&&W.setWeather)W.setWeather('clear')}catch(e){}
 try{if(W.setWet)W.setWet(0,0)}catch(e){}
 /* lo del motor fuera de este mundo */
 limpioT-=dt;
 if(limpioT<=0){limpioT=0.25;limpiarMotor()}
 /* portales: entrar te lleva al otro */
 tpT-=dt;
 if(tpT<=0){
  for(i=0;i<2;i++){
   var PP=PORTALVIS[i];if(!PP)continue;
   if(Math.hypot(me.x-PP.px,me.z-PP.pz)<1.8&&Math.abs(me.y-(PP.py+1))<3.5){
    var dx0=(i===0?PORTAL2.x+0.5:PORTAL.x+0.5),dz0=(i===0?PORTAL2.z+6.5:PORTAL.z-5.5);
    var dy0=suelo(dx0,dz0);
    me.x=dx0;me.z=dz0;me.y=dy0+0.2;me.vy=0;
    if(i===0)me.yaw=Math.PI*0.5;else me.yaw=0;
    tpT=4;viajes++;
    pitido(320,0.16);setTimeout(function(){pitido(200,0.2)},110);
    aviso(i===0?'El portal te deja al pie de la Sala del Trono':'El portal te devuelve a la entrada',2400);
    break;
   }
  }
 }
 for(i=0;i<RT.almas.length;i++){
  var a=RT.almas[i];if(!a.viva)continue;
  var b=t*0.5+a.fase;
  a.g.position.set(a.cx+Math.cos(b)*a.r,a.cy+Math.sin(b*1.6)*0.45,a.cz+Math.sin(b)*a.r);
  a.g.rotation.y=b;
 }
 for(i=0;i<RT.murcielagos.length;i++){
  var q=RT.murcielagos[i],ang=t*q.v+q.fase;
  q.g.position.set(q.cx+Math.cos(ang)*q.r,q.cy+Math.sin(ang*2.3)*0.9,q.cz+Math.sin(ang)*q.r);
  q.g.rotation.y=-ang;
  var fl=Math.sin(t*11+q.fase)*0.9;
  q.alas[0].rotation.z=fl;q.alas[1].rotation.z=-fl;
 }
 for(i=0;i<RT.celadores.length;i++){
  var c=RT.celadores[i];
  c.g.position.z+=dt*c.dir*0.7;
  if(c.g.position.z>c.z1){c.g.position.z=c.z1;c.dir=-1}
  if(c.g.position.z<c.z0){c.g.position.z=c.z0;c.dir=1}
  c.g.rotation.y=c.dir>0?0:Math.PI;
  c.g.position.y=suelo(c.g.position.x,c.g.position.z);
  c.pecho.material.color.setHex(0x6a1a0a+Math.floor(40*Math.abs(Math.sin(t*3))));
 }
 for(i=0;i<BRASEROS.length;i++){
  var br=BRASEROS[i];if(!br.llama)continue;
  var s=0.85+0.22*Math.sin(t*8+br.llama.fase);
  br.llama.m1.scale.set(s,s*1.2,s);br.llama.m2.scale.set(s*1.1,s,s*1.1);
 }
 if(!me)return;
 /* lava: daño al que se mete en el mar o en los ríos */
 RT.hurtT-=dt;
 if(enLavaAhora(me.x,me.y,me.z)&&RT.hurtT<=0){
  RT.hurtT=1.2;
  try{W.hurt(2)}catch(e){}
  try{me.vy=Math.max(me.vy,4)}catch(e){}
  aviso('¡La lava quema! Sal por la calzada o por el Puente de los Muertos',1800);
 }
 /* los celadores apartan al jugador */
 for(i=0;i<RT.celadores.length;i++){
  var cc=RT.celadores[i];
  if(Math.hypot(cc.g.position.x-me.x,cc.g.position.z-me.z)<1.5&&Math.abs(cc.g.position.y-me.y)<2.5&&RT.hurtT<=0){
   RT.hurtT=1.6;try{W.hurt(1)}catch(e){}
   var dx=me.x-cc.g.position.x,dz=me.z-cc.g.position.z,l=Math.hypot(dx,dz)||1;
   me.x+=dx/l*0.9;me.z+=dz/l*0.9;
   aviso('El celador de obsidiana te aparta del paso');
  }
 }
 if(!RT.trono&&RT.portonAbierto&&conCorona()&&Math.hypot(TRONO.x-me.x,TRONO.z-me.z)<7)aviso('Toca el mundo para reclamar la corona',2600);
}

/* -------------------------------- registro -------------------------------- */
win.__inframundo={
 version:'1.0',mundo:'inframundo',
 huella:function(){return HU},
 cofres:function(){return COFRES},
 braseros:function(){return BRASEROS.map(function(b){return {x:b.x,y:b.y,z:b.z,encendido:!!b.encendido}})},
 almas:function(){return RT.almas.map(function(a){return {x:+a.g.position.x.toFixed(2),y:+a.g.position.y.toFixed(2),z:+a.g.position.z.toFixed(2),viva:!!a.viva}})},
 murcielagos:function(){return RT.murcielagos.map(function(q){return [+q.g.position.x.toFixed(2),+q.g.position.y.toFixed(2),+q.g.position.z.toFixed(2)]})},
 celadores:function(){return RT.celadores.map(function(c){return [+c.g.position.x.toFixed(2),+c.g.position.y.toFixed(2),+c.g.position.z.toFixed(2)]})},
 misiones:function(){return {braseros:RT.braseros,almas:RT.almasAtrapadas,totalAlmas:RT.almas.length,porton:RT.portonAbierto,trono:RT.trono}},
 usarBrasa:function(){return encenderBrasero()},
 usarFarol:function(){return atraparAlma()},
 usarCorona:function(){return reclamarTrono()},
 trono:function(){return TRONO},
 porton:function(){return PORTON},
 lava:function(){return LAVA},
 lavas:function(){return LAVAS.map(function(R){return {x0:R.x0,z0:R.z0,x1:R.x1,z1:R.z1,y:R.y}})},
 portales:function(){return PORTALVIS.map(function(P){return {x:P.px,y:P.py,z:P.pz}})},
 portal2:function(){return {x:PORTAL2.x,y:PORTAL2.y,z:PORTAL2.z}},
 viajes:function(){return viajes},
 braserosEncendidos:function(){return FUEGOS.length},
 semilla:function(){return M.semilla?M.semilla('inframundo'):M.semillas.inframundo}
};

if(typeof document!=='undefined'){
 if(document.readyState==='complete'||document.readyState==='interactive')setTimeout(arrancar,0);
 else window.addEventListener('DOMContentLoaded',function(){setTimeout(arrancar,0)});
}

/* ---- contrato del dron: window.MUNDO_DRON (lo consume barras.js) ---- */
function drBraseroApagado(){
 var me=win.__w&&win.__w.me,mejor=null,md=1e9,i;
 for(i=0;i<BRASEROS.length;i++){var b=BRASEROS[i];if(b.encendido)continue;
  var d=me?Math.hypot(b.x-me.x,b.z-me.z):0;if(d<md){md=d;mejor=b}}
 return mejor;
}
function drPeligros(){
 var me=win.__w&&win.__w.me,out=[];
 if(!me)return out;
 for(var i=0;i<LAVAS.length;i++){
  var R=LAVAS[i];
  var cx=Math.max(R.x0,Math.min(R.x1,me.x)),cz=Math.max(R.z0,Math.min(R.z1,me.z));
  var d=Math.hypot(cx-me.x,cz-me.z);
  out.push({tipo:'lava',x:cx+0.5,z:cz+0.5,dist:+d.toFixed(1),hp:0,meAtaca:false});
 }
 for(var j=0;j<RT.celadores.length;j++){
  var c=RT.celadores[j],dx=c.g.position.x-me.x,dz=c.g.position.z-me.z;
  out.push({tipo:'celador',x:+c.g.position.x.toFixed(1),z:+c.g.position.z.toFixed(1),
   dist:+Math.hypot(dx,dz).toFixed(1),hp:3,meAtaca:Math.hypot(dx,dz)<4});
 }
 out.sort(function(a,b){return a.dist-b.dist});
 return out.slice(0,4);
}
var DRON_API={
 mision:function(){
  var hechos=Math.min(RT.braseros,5)+(RT.portonAbierto?1:0)+(RT.trono?1:0),total=7;
  var destino,aviso='';
  if(RT.trono){destino={x:PORTAL2.x+0.5,z:PORTAL2.z+4,nombre:'Portal de vuelta'};aviso='El Inframundo es tuyo: vuelve por el portal'}
  else if(RT.braseros<5){var b=drBraseroApagado();
   destino=b?{x:b.x,z:b.z,nombre:'Brasero apagado'}:{x:PORTAL.x+0.5,z:PORTAL.z,nombre:'Puerta'};
   aviso='Braseros '+RT.braseros+' de 5: enciende el siguiente'}
  else if(!RT.portonAbierto){destino={x:PORTON.x0+5,z:PORTON.z,nombre:'Porton de la Sala del Trono'};aviso='Los cinco braseros arden: entra en la sala'}
  else{destino={x:TRONO.x,z:TRONO.z,nombre:'Trono'};aviso='Reclama la corona en el trono'}
  return {aviso:aviso,destino:destino,hechos:hechos,total:total,fin:!!RT.trono};
 },
 peligros:function(){return drPeligros()},
 enemigos:function(){
  var out=[];
  for(var i=0;i<RT.celadores.length;i++){var c=RT.celadores[i];
   out.push({x:+c.g.position.x.toFixed(1),y:+c.g.position.y.toFixed(1),z:+c.g.position.z.toFixed(1),hp:3,vivo:true,nombre:'Celador de obsidiana'})}
  return out;
 },
 objetivos:function(){
  var out=[],i;
  for(i=0;i<BRASEROS.length;i++){var b=BRASEROS[i];if(b.encendido)continue;
   out.push({x:b.x,y:b.y,z:b.z,nombre:'Brasero apagado'})}
  out.push({x:PORTON.x0+5,y:PORTON.y0,z:PORTON.z,nombre:'Porton'});
  out.push({x:TRONO.x,y:TRONO.y,z:TRONO.z,nombre:'Trono'});
  out.push({x:PORTAL2.x+0.5,y:PORTAL2.y+1,z:PORTAL2.z,nombre:'Portal del fondo'});
  return out;
 },
 fase:function(){
  var me=win.__w&&win.__w.me;
  if(RT.trono)return 'victoria';
  if(me&&me.hp!==undefined&&me.hp<=0)return 'derrota';
  return RT.portonAbierto?'sala':'peregrinacion';
 },
 jugador:function(){var me=win.__w&&win.__w.me;return me?{x:me.x,y:me.y,z:me.z,yaw:me.yaw}:null}
};
(function publicarDron(){
 function pub(){try{if(((win.__w&&win.__w.WORLD)||'')!=='inframundo')return;win.MUNDO_DRON=DRON_API}catch(e){}}
 pub();setInterval(pub,500);
})();
})();
