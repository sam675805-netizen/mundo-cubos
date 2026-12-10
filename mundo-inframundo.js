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

M.spawn.inframundo=[160,252];
M.lugares.inframundo={puerta:[160,246],puente:[160,154],trono:[160,86],pozo:[112,204],cripta:[212,212]};

function sh(x,z,s){var h=(x*374761393+z*668265263+s*1442695041)|0;h=(h^(h>>>13))*1274126177|0;
 return ((h^(h>>>16))>>>0)/4294967295}
function sm(t){return t*t*(3-2*t)}
function vn(x,z,s){var xi=Math.floor(x),zi=Math.floor(z),xf=sm(x-xi),zf=sm(z-zi);
 var a=sh(xi,zi,s),b=sh(xi+1,zi,s),c=sh(xi,zi+1,s),d=sh(xi+1,zi+1,s);
 return a+(b-a)*xf+(c-a)*zf+(a-b-c+d)*xf*zf}

var HU='',COFRES=0,TRONO={x:160.5,y:0,z:86.5},PORTON={x0:155,x1:165,z:120,y0:0,y1:0};
var BRASEROS=[],POZO={x:112,z:204},LAVA={z0:148,z1:160,y:17},PORTAL={x:160,z:246,y:0};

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

 /* ---- 2. río de lava (canal de un bloque de hondura) ---- */
 for(z=LAVA.z0;z<=LAVA.z1;z++)for(x=0;x<SX;x++){
  var hb=lvl(x,z);
  put(x,hb,z,B.TERRACOTA);put(x,hb-1,z,B.TERRACOTA);
  for(y=hb+1;y<=hb+3;y++)put(x,y,z,B.AIRE);
  HM[z*SX+x]=hb;
  if(z===LAVA.z0||z===LAVA.z1)put(x,hb,z,B.SBRICK);
 }
 /* pasos de salida a ambos lados del puente */
 for(i=0;i<2;i++){
  var sx=(i?168:152);
  for(var dz=-1;dz<=1;dz++)for(var yy=0;yy<=2;yy++)put(sx+dz,lvl(sx,LAVA.z0-1)+yy,LAVA.z0-1,B.ADOQUIN);
 }

 /* ---- 3. Puerta del Inframundo (spawn) ---- */
 (function puerta(){
  var gx=PORTAL.x,gz=PORTAL.z,gy=19;
  aplanar(gx-11,gz-7,23,15,gy,B.SBRICK);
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
  for(i=0;i<2;i++){
   var bx=gx-9+i*18,bz=gz+4;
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
     for(y=0;y<=qh;y++)put(qx,y,qz,y<qh?B.PIEDRA:B.MARMOL);
     put(qx,qh+1,qz,B.AIRE);put(qx,qh+2,qz,B.AIRE);put(qx,qh+3,qz,B.AIRE);
     HM[qz*SX+qx]=qh}
   }
  }
  tramo(160,238,160,164,1);
  tramo(160,144,160,124,1);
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
  for(y=0;y<=hy;y++)for(x=x0-1;x<=x1+1;x++)for(z=z0-1;z<=z1+1;z++)put(x,y,z,y<hy?B.PIEDRA:B.MARMOL);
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
   BRASEROS.push({x:BR[i][0]+0.5,y:hy+3,z:BR[i][1]+0.5,bx:BR[i][0],by:hy+2,bz:BR[i][1],encendido:false});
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
 if(registrarTiposInfra()){try{M.barra.inframundo=[ID_PICO,ID_FAROL,ID_BRASA,ID_CORONA,B.SBRICK,B.MADERAOSC,B.ORO,B.NEON,B.ANTORCHA]}catch(e){}return}
 if(n>600)return;
 setTimeout(function(){esperarTipos(n+1)},5);
})(0);

/* =============================== PARTE VIVA =============================== */
var RT={listo:false,grupo:null,almas:[],murcielagos:[],celadores:[],braseros:0,almasAtrapadas:0,trono:false,portonAbierto:false,lava:null,avisoT:0,hurtT:0};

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
function planoLava(){
 var cv=document.createElement('canvas');cv.width=cv.height=128;
 var g=cv.getContext('2d');
 g.fillStyle='#c23a0a';g.fillRect(0,0,128,128);
 for(var i=0;i<420;i++){
  var r=Math.random(),x=(i*37)%128,y=(i*53)%128,s=2+r*7;
  g.fillStyle='rgba(255,'+(120+Math.floor(r*110))+',30,'+(0.25+r*0.5)+')';
  g.fillRect(x,y,s,s);
 }
 var tex=new THREE.CanvasTexture(cv);tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(26,3);
 var malla=new THREE.Mesh(new THREE.PlaneGeometry(320,(LAVA.z1-LAVA.z0+1)),
  new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:0.95,fog:true,depthWrite:false}));
 malla.rotation.x=-Math.PI/2;
 malla.position.set(160,LAVA.y+0.18,(LAVA.z0+LAVA.z1)/2+0.5);
 return {malla:malla,tex:tex};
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
 var i;
 RT.lava=planoLava();RT.grupo.add(RT.lava.malla);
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
 try{var me0=W.me;me0.x=PORTAL.x+0.5;me0.y=(PORTAL.y||19)+1;me0.z=PORTAL.z-8.5;
  me0.yaw=0;me0.pitch=0.02;me0.vx=0;me0.vy=0;me0.vz=0}catch(e){}
 crearHud();pintarHud();
 var t0=performance.now();
 function paso(t){
  var dt=Math.min(0.05,(t-t0)/1000);t0=t;
  try{tick(dt,t/1000)}catch(e){}
  requestAnimationFrame(paso);
 }
 requestAnimationFrame(paso);
}

function tick(dt,t){
 var W=win.__w;if(!W||mundoActual()!=='inframundo')return;
 var me=W.me,i;
 var nm=document.getElementById('nm');
 var jugando=nm&&getComputedStyle(nm).display==='none';
 var hud=document.getElementById('infraHud');
 if(hud)hud.style.display=jugando?'block':'none';
 try{var sc=W.camera&&W.camera.parent;if(sc&&sc.fog){sc.fog.near=34;sc.fog.far=140}}catch(e){}

 if(RT.lava){RT.lava.tex.offset.x=(t*0.03)%1;RT.lava.tex.offset.y=(t*0.012)%1}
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
 /* lava: daño al que se mete en el río */
 RT.hurtT-=dt;
 var enLava=(me.z>=LAVA.z0&&me.z<=LAVA.z1+1&&me.y<=LAVA.y+1);
 if(enLava&&RT.hurtT<=0){
  RT.hurtT=1.2;
  try{W.hurt(2)}catch(e){}
  try{me.vy=Math.max(me.vy,4)}catch(e){}
  aviso('¡La lava quema! Sal del río por los escalones del puente',1800);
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
 semilla:function(){return M.semilla?M.semilla('inframundo'):M.semillas.inframundo}
};

if(typeof document!=='undefined'){
 if(document.readyState==='complete'||document.readyState==='interactive')setTimeout(arrancar,0);
 else window.addEventListener('DOMContentLoaded',function(){setTimeout(arrancar,0)});
}
})();
