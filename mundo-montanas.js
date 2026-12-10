/* ============================================================================
   mundo-montanas.js — Mundo "Mundo Montañas" (picos nevados) para Mundo Cubos
   Módulo aparte: NO toca index.html ni mundos.js. Se registra solo al cargar
   (window.MUNDOS.gen.montanas), añade su mundo, su tarjeta, su barra y su HUD.
   El movimiento, la cámara y el HUD del motor se usan sin cambios.

   Cómo lo usa el motor (index.html):
     genWorld()      -> MUNDOS.generar(WORLD, ctx) -> M.gen.montanas(ctx)
     spawnC          -> MUNDOS.spawn.montanas
     genStructures   -> se salta el mundo (MUNDOS.yaGenerado.montanas)
     cielo/noche     -> MUNDOS.cielo.montanas / MUNDOS.noche.montanas
     barra           -> MUNDOS.barra.montanas (piolet, yesca, bandera + bloques)

   Determinista: misma semilla (M.semillas.montanas / ?seed=) = mismo mundo.
   ============================================================================ */
(function(){
'use strict';
var win=(typeof window!=='undefined')?window:{};
var M=win.MUNDOS=win.MUNDOS||{};
if(M.__montCargado)return;
M.__montCargado=1;

var SX=320,SZ=320,SY=48;
var B={AIRE:0,PASTO:1,TIERRA:2,PIEDRA:3,TRONCO:4,HOJAS:5,ARENA:6,LADRILLO:7,CRISTAL:8,
 LANA:9,AGUA:10,TABLON:11,ADOQUIN:12,LAMPARA:13,NIEVE:14,COFRE:15,SBRICK:19,MARMOL:20,
 HORMIGON:21,HIELO:22,TERRACOTA:23,ORO:24,MADERAOSC:25,NEON:26,ANTORCHA:27,LINTERNA:28,
 LUZ:29,PUERTA:30};

M.nombres=M.nombres||{};M.cielo=M.cielo||{};M.noche=M.noche||{};M.clima=M.clima||{};
M.semillas=M.semillas||{};M.spawn=M.spawn||{};M.lugares=M.lugares||{};M.gen=M.gen||{};
M.yaGenerado=M.yaGenerado||{};M.mobs=M.mobs||{};

M.nombres.montanas='Mundo Montañas';
M.cielo.montanas=0x8ec6ec;
M.noche.montanas=0x0e1a30;
M.clima.montanas='snow';
M.semillas.montanas=4409;
M.yaGenerado.montanas=true;
/* nada de animales del motor: la fauna de este mundo la pone este módulo */
M.mobs.montanas={suelo:[],pasivos:[],hostiles:[]};

var LUG={refugios:[]};
M.spawn.montanas=[160,240];
M.lugares.montanas={campamento:[160,240],cumbre:[160,180],lago:[221,239],mina:[122,214],refugios:[]};

/* ---------------------------- azar determinista --------------------------- */
function sh(x,z,s){var h=(x*374761393+z*668265263+s*1442695041)|0;h=(h^(h>>>13))*1274126177|0;
 return ((h^(h>>>16))>>>0)/4294967295}
function sm(t){return t*t*(3-2*t)}
function vn(x,z,s){var xi=Math.floor(x),zi=Math.floor(z),xf=sm(x-xi),zf=sm(z-zi);
 var a=sh(xi,zi,s),b=sh(xi+1,zi,s),c=sh(xi,zi+1,s),d=sh(xi+1,zi+1,s);
 return a+(b-a)*xf+(c-a)*zf+(a-b-c+d)*xf*zf}

var HU='',COFRES=0,CUMBRE={x:160,z:180,y:0},TRL={add:function(k){TRL[k]=1},has:function(k){return !!TRL[k]}};
var REFUGIOS=[],HOGUERAS=[],CAMP={x:160,z:240,y:0};
var LAGO={x0:198,z0:226,x1:244,z1:252,y:17};
var MINA={x:122,z:214,y:0};

/* ================================ GENERADOR =============================== */
var PICOS=[[160,178,52,26],[104,196,40,15],[216,200,38,13],[196,186,30,9]];
var RUTA=[[160,236],[154,226],[166,218],[152,210],[164,202],[156,194],[162,188],[159,183],[160,180]];

M.gen.montanas=function(ctx){
 var W=ctx.world,HM=ctx.heightMap,IDX=ctx.idx;
 var sd=((M.semilla?M.semilla('montanas'):M.semillas.montanas)|0);
 var x,y,z,i,d,h,t,nCofres=0;

 function put(x,y,z,t){if(x<0||x>=SX||z<0||z>=SZ||y<0||y>=SY)return;W[IDX(x,y,z)]=t}
 function mirar(x,y,z){if(x<0||x>=SX||z<0||z>=SZ||y<0||y>=SY)return -1;return W[IDX(x,y,z)]}
 function lvl(x,z){x=Math.max(0,Math.min(SX-1,x|0));z=Math.max(0,Math.min(SZ-1,z|0));return HM[z*SX+x]}
 function box(x0,y0,z0,x1,y1,z1,t){for(y=y0;y<=y1;y++)for(x=x0;x<=x1;x++)for(z=z0;z<=z1;z++)put(x,y,z,t)}
 function cofre(x,y,z,cont){put(x,y,z,B.COFRE);nCofres++;
  if(ctx.structChests)ctx.structChests.push([x,y,z,cont||[14,3,4,13,24,11,0,0,0]])}
 function aplanar(x0,z0,w,dd,hh,piso){
  for(x=x0-1;x<=x0+w;x++)for(z=z0-1;z<=z0+dd;z++){
   if(x<1||z<1||x>=SX-1||z>=SZ-1)continue;
   for(y=0;y<=hh;y++)put(x,y,z,y<hh?B.PIEDRA:piso);
   for(y=hh+1;y<Math.min(SY,hh+14);y++)put(x,y,z,B.AIRE);
   HM[z*SX+x]=hh}}

 W.fill(0);

 /* ---- 1. terreno: pradera alpina + tres picos ---- */
 for(z=0;z<SZ;z++)for(x=0;x<SX;x++){
  var n1=vn(x/41,z/41,sd+1),n2=vn(x/13,z/13,sd+2),n3=vn(x/5,z/5,sd+3);
  h=16+Math.round((n1-0.5)*5+(n2-0.5)*2+(n3-0.5));
  for(i=0;i<PICOS.length;i++){
   var P=PICOS[i],dd=Math.hypot(x-P[0],z-P[1]);
   if(dd<P[2]){
    var f=1-dd/P[2],sub=f*f*(1.9-0.9*f);
    var alto=16+Math.round(P[3]*sub+ (n2-0.5)*3*sub);
    if(alto>h)h=alto}}
  if(h>SY-5)h=SY-5;if(h<12)h=12;
  HM[z*SX+x]=h;
  var nieve=h>=35,roca=h>=27;
  for(y=0;y<=h;y++){
   if(y===h)t=nieve?B.NIEVE:(roca?B.PIEDRA:B.PASTO);
   else if(y>=h-3)t=(nieve||roca)?B.PIEDRA:B.TIERRA;
   else t=B.PIEDRA;
   if(roca&&!nieve&&y===h&&n3>0.66)t=B.NIEVE;
   put(x,y,z,t)}
 }

 /* ---- 2. lago helado ---- */
 for(z=LAGO.z0;z<=LAGO.z1;z++)for(x=LAGO.x0;x<=LAGO.x1;x++){
  d=Math.hypot((x-(LAGO.x0+LAGO.x1)/2)/((LAGO.x1-LAGO.x0)/2),(z-(LAGO.z0+LAGO.z1)/2)/((LAGO.z1-LAGO.z0)/2));
  if(d>1)continue;
  var hb=LAGO.y;
  for(y=0;y<hb;y++)put(x,y,z,B.PIEDRA);
  put(x,hb,z,B.HIELO);put(x,hb+1,z,B.AIRE);put(x,hb+2,z,B.AIRE);put(x,hb+3,z,B.AIRE);
  HM[z*SX+x]=hb;
  if(d>0.86)put(x,hb,z,B.NIEVE);
 }

 /* ---- 3. campamento base ---- */
 var cbx=CAMP.x,cbz=CAMP.z,cby=17;
 aplanar(cbx-8,cbz-6,17,13,cby,B.NIEVE);
 CAMP.y=cby;
 /* cabaña 7x5 con puerta al sur */
 (function cabana(){
  var x0=cbx-13,z0=cbz-5;
  for(x=x0;x<=x0+6;x++)for(z=z0;z<=z0+4;z++)put(x,cby,z,B.TABLON);
  for(y=cby+1;y<=cby+3;y++)for(x=x0;x<=x0+6;x++)for(z=z0;z<=z0+4;z++){
   var ex=(x===x0||x===x0+6),ez=(z===z0||z===z0+4);
   if(!ex&&!ez)continue;
   put(x,y,z,(ex&&ez)?B.MADERAOSC:B.TABLON)}
  for(x=x0+1;x<=x0+5;x++)put(x,cby+4,z0,B.MADERAOSC);
  for(x=x0+1;x<=x0+5;x++)put(x,cby+4,z0+4,B.MADERAOSC);
  for(x=x0;x<=x0+6;x++)put(x,cby+4,z0+2,B.MADERAOSC);
  put(x0+3,cby+1,z0+4,B.AIRE);put(x0+3,cby+2,z0+4,B.AIRE);put(x0+3,cby+3,z0+4,B.AIRE);
  put(x0+1,cby+2,z0,B.CRISTAL);put(x0+5,cby+2,z0,B.CRISTAL);
  put(x0+1,cby+2,z0+4,B.CRISTAL);put(x0+5,cby+2,z0+4,B.CRISTAL);
  put(x0+3,cby+3,z0+2,B.LAMPARA);
  put(x0+1,cby+1,z0+1,B.TABLON);put(x0+2,cby+1,z0+1,B.TABLON);
  cofre(x0+5,cby+1,z0+1,[14,3,4,13,11,24,0,0,0]);
  LUG.campamento=[cbx,cbz];
  if(ctx.wonders)ctx.wonders.push(['Campamento base',cbx,cbz]);
 })();

 /* ---- 4. tres hogueras apagadas alrededor del campamento ---- */
 var HG=[[cbx-10,cbz+2],[cbx+9,cbz+1],[cbx,cbz+7]];
 for(i=0;i<HG.length;i++){
  var hx=HG[i][0],hz=HG[i][1],hy=lvl(hx,hz);
  aplanar(hx-2,hz-2,5,5,hy,B.NIEVE);
  put(hx,hy,hz,B.MADERAOSC);put(hx+1,hy,hz,B.MADERAOSC);
  put(hx,hy,hz+1,B.MADERAOSC);put(hx+1,hy,hz+1,B.MADERAOSC);
  put(hx,hy+1,hz,B.TERRACOTA);put(hx+1,hy+1,hz,B.TERRACOTA);
  put(hx,hy+1,hz+1,B.TERRACOTA);put(hx+1,hy+1,hz+1,B.TERRACOTA);
  HOGUERAS.push({x:hx+0.5,y:hy+1,z:hz+0.5,encendida:false,i:i});
  if(ctx.wonders)ctx.wonders.push(['Hoguera '+(i+1),hx,hz]);
 }

 /* ---- 5. sendero de subida con tres refugios ---- */
 (function sendero(){
  var prev=null;
  for(i=0;i<RUTA.length;i++){
   var wx=RUTA[i][0],wz=RUTA[i][1],wh=lvl(wx,wz);
   if(prev){
    var n=Math.max(Math.abs(wx-prev[0]),Math.abs(wz-prev[1]));
    for(var k=0;k<=n;k++){
     var px=Math.round(prev[0]+(wx-prev[0])*k/n),pz=Math.round(prev[1]+(wz-prev[1])*k/n);
     var ph=lvl(px,pz);
     for(var dx=-1;dx<=1;dx++)for(var dz=-1;dz<=1;dz++){
      var qx=px+dx,qz=pz+dz;
      if(qx<1||qz<1||qx>=SX-1||qz>=SZ-1)continue;
      var qh=lvl(qx,qz);
      if(Math.abs(qh-ph)>3)continue;
      for(y=0;y<=qh;y++)put(qx,y,qz,y<qh?B.PIEDRA:B.ADOQUIN);
      put(qx,qh+1,qz,B.AIRE);put(qx,qh+2,qz,B.AIRE);put(qx,qh+3,qz,B.AIRE);put(qx,qh+4,qz,B.AIRE);
      HM[qz*SX+qx]=qh;
      TRL.add(qx+','+qz);}
    }
   }
   prev=[wx,wz];
   /* refugio en los puntos 2, 4 y 6 */
   if(i===2||i===4||i===6){
    var ry=lvl(wx,wz);
    aplanar(wx-3,wz-3,7,7,ry,B.ADOQUIN);
    for(x=wx-2;x<=wx+2;x++)for(z=wz-2;z<=wz+2;z++)put(x,ry,z,B.SBRICK);
    for(y=ry+1;y<=ry+2;y++)for(x=wx-2;x<=wx+2;x++)for(z=wz-2;z<=wz+2;z++){
     var ex2=(x===wx-2||x===wx+2),ez2=(z===wz-2||z===wz+2);
     if(!ex2&&!ez2)continue;
     if(z===wz+2&&Math.abs(x-wx)<=1)continue;
     put(x,y,z,ex2&&ez2?B.MADERAOSC:B.SBRICK)}
    box(wx-2,ry+3,wz-2,wx+2,ry+3,wz+2,B.MADERAOSC);
    put(wx,ry+1,wz,B.LINTERNA);
    put(wx-1,ry+1,wz+1,B.TABLON);
    REFUGIOS.push({x:wx+0.5,y:ry+1,z:wz+0.5,i:REFUGIOS.length});
    LUG.refugios.push([wx,wz]);
    if(ctx.wonders)ctx.wonders.push(['Refugio '+(REFUGIOS.length),wx,wz]);
   }
  }
 })();

 /* ---- 6. cima: plataforma, bandera y cofre ---- */
 (function cima(){
  var cx=160,cz=180,cy=lvl(cx,cz);
  aplanar(cx-4,cz-4,9,9,cy,B.MARMOL);
  CUMBRE={x:cx+0.5,y:cy+1,z:cz+0.5};
  for(i=0;i<4;i++)put(cx-3+i,cy+1,cz-3,B.SBRICK);
  /* pedestal de la bandera: el mastil lo pone la bandera al plantarse */
  put(cx,cy+1,cz-3,B.MARMOL);put(cx,cy+2,cz-3,B.LUZ);
  put(cx+2,cy+1,cz+2,B.COFRE);nCofres++;
  if(ctx.structChests)ctx.structChests.push([cx+2,cy+1,cz+2,[14,3,24,29,13,8,0,0,0]]);
  if(ctx.wonders)ctx.wonders.push(['Cumbre',cx,cz]);
 })();

 /* ---- 7. mina en la ladera ---- */
 (function mina(){
  var mx=MINA.x,mz=MINA.z,my=lvl(mx,mz);
  MINA.y=my;
  aplanar(mx-3,mz-3,7,5,my,B.PIEDRA);
  for(z=mz-4;z<=mz+6;z++)for(x=mx-1;x<=mx+1;x++)for(y=my+1;y<=my+3;y++)put(x,y,z,B.AIRE);
  for(z=mz-4;z<=mz+6;z++){put(mx-2,my+1,z,B.MADERAOSC);put(mx-2,my+2,z,B.MADERAOSC);
   put(mx+2,my+1,z,B.MADERAOSC);put(mx+2,my+2,z,B.MADERAOSC)}
  for(z=mz-4;z<=mz+6;z++){put(mx-1,my+3,z,B.MADERAOSC);put(mx,my+3,z,B.MADERAOSC);put(mx+1,my+3,z,B.MADERAOSC)}
  for(x=mx-1;x<=mx+1;x++){put(x,my+4,mz-4,B.SBRICK);put(x,my+4,mz+6,B.SBRICK)}
  put(mx-1,my+1,mz-2,B.ORO);put(mx+1,my+1,mz+1,B.ORO);put(mx-1,my+1,mz+3,B.ORO);
  put(mx,my+1,mz+5,B.ORO);put(mx+1,my+1,mz+5,B.LUZ);
  put(mx,my+2,mz-1,B.ANTORCHA);put(mx,my+2,mz+3,B.ANTORCHA);
  cofre(mx,my+1,mz+5,[24,3,16,17,0,0,0,0,0]);
  LUG.mina=[mx,mz];
  if(ctx.wonders)ctx.wonders.push(['Mina',mx,mz]);
 })();

 /* ---- 8. isla y santuario en el lago ---- */
 (function isla(){
  var ix=221,iz=239,iy=LAGO.y;
  for(z=iz-3;z<=iz+3;z++)for(x=ix-3;x<=ix+3;x++){
   d=Math.hypot(x-ix,z-iz);if(d>3.4)continue;
   put(x,iy,z,B.NIEVE);put(x,iy+1,z,B.AIRE);put(x,iy+2,z,B.AIRE);put(x,iy+3,z,B.AIRE);
   HM[z*SX+x]=iy}
  for(x=ix-1;x<=ix+1;x++)for(z=iz-1;z<=iz+1;z++)put(x,iy+1,z,B.MARMOL);
  put(ix,iy+2,iz,B.MARMOL);put(ix,iy+3,iz,B.LUZ);
  cofre(ix+2,iy+1,iz,[14,22,13,24,0,0,0,0,0]);
  /* pasarela de tablones del embarcadero a la isla */
  for(z=iz+4;z<=LAGO.z1-1;z++)for(x=ix-1;x<=ix+1;x++){put(x,LAGO.y,z,B.TABLON);put(x,LAGO.y+1,z,B.AIRE)}
  for(z=LAGO.z1;z<=LAGO.z1+4;z++)for(x=ix-1;x<=ix+1;x++)put(x,LAGO.y,z,B.TABLON);
  if(ctx.wonders)ctx.wonders.push(['Santuario del lago',ix,iz]);
 })();

 /* ---- 9. pinar y rocas ---- */
 for(z=4;z<SZ-4;z++)for(x=4;x<SX-4;x++){
  h=lvl(x,z);
  if(h<15||h>30)continue;
  if(mirar(x,h,z)!==B.PASTO)continue;
  if(sh(x,z,sd+7)<0.9855)continue;
  if(Math.hypot(x-160,z-240)<20)continue;
  if(TRL.has(x+','+z)||TRL.has((x+1)+','+z)||TRL.has((x-1)+','+z)||TRL.has(x+','+(z+1))||TRL.has(x+','+(z-1))||TRL.has((x+2)+','+z)||TRL.has((x-2)+','+z)||TRL.has(x+','+(z+2))||TRL.has(x+','+(z-2))||TRL.has((x+1)+','+(z+1))||TRL.has((x-1)+','+(z-1))||TRL.has((x+1)+','+(z-1))||TRL.has((x-1)+','+(z+1)))continue;
  var cR=false;
  for(var rr=0;rr<REFUGIOS.length;rr++)if(Math.hypot(x-REFUGIOS[rr].x,z-REFUGIOS[rr].z)<9)cR=true;
  if(cR)continue;
  var alto=4+Math.floor(sh(x+3,z+5,sd+8)*3);
  for(y=1;y<=alto;y++)put(x,h+y,z,B.TRONCO);
  for(var dy=alto-2;dy<=alto+1;dy++)for(var dz=-2;dz<=2;dz++)for(var dx2=-2;dx2<=2;dx2++){
   if(Math.abs(dx2)+Math.abs(dz)>2+(dy>alto?1:0))continue;
   if(dx2===0&&dz===0&&dy<=alto)continue;
   put(x+dx2,h+dy,z+dz,B.HOJAS)}
  put(x,h+alto+2,z,B.NIEVE);
 }

 /* ---- 10. cofres sueltos y puntos del mapa ---- */
 cofre(146,18,244,[14,3,4,0,0,0,0,0,0]);
 cofre(174,18,244,[14,13,24,0,0,0,0,0,0]);

 /* ---- huella (determinismo) ---- */
 var hh=2166136261;
 for(i=0;i<W.length;i+=7){hh^=W[i];hh=Math.imul(hh,16777619)}
 for(i=0;i<HM.length;i+=3){hh^=HM[i];hh=Math.imul(hh,16777619)}
 HU=(hh>>>0).toString(16);COFRES=nCofres;
 M.lugares.montanas.refugios=LUG.refugios.slice();
};

/* ------------------------------- miniatura -------------------------------- */
(function portada(){
 try{
  if(typeof document==='undefined')return;
  win.PORTADAS=win.PORTADAS||{};
  if(win.PORTADAS.montanas)return;
  var cv=document.createElement('canvas');cv.width=320;cv.height=150;
  var g=cv.getContext('2d');
  var gr=g.createLinearGradient(0,0,0,150);
  gr.addColorStop(0,'#5fa8dc');gr.addColorStop(.55,'#a9d3ee');gr.addColorStop(1,'#e8f4ff');
  g.fillStyle=gr;g.fillRect(0,0,320,150);
  g.fillStyle='#ffffffcc';for(var i=0;i<4;i++){g.beginPath();g.ellipse(50+i*78,26+(i%2)*10,26,8,0,0,6.3);g.fill()}
  var pk=[[70,150,120,34],[180,150,96,18],[262,150,70,10]];
  for(var k=0;k<pk.length;k++){
   var bx=pk[k][0],by=pk[k][1],hh=pk[k][2],ww=pk[k][3];
   g.fillStyle='#5b6b7a';g.beginPath();g.moveTo(bx-ww,by);g.lineTo(bx,by-hh);g.lineTo(bx+ww,by);g.closePath();g.fill();
   g.fillStyle='#f4fbff';g.beginPath();g.moveTo(bx-ww*0.32,by-hh*0.72);g.lineTo(bx,by-hh);g.lineTo(bx+ww*0.32,by-hh*0.72);g.closePath();g.fill();
  }
  g.fillStyle='#dfeefb';g.fillRect(0,120,320,30);
  g.fillStyle='#8a5a2b';g.fillRect(150,112,3,14);
  g.fillStyle='#e23b3b';g.fillRect(153,112,14,8);
  g.fillStyle='#2f6b3a';for(var t2=0;t2<7;t2++){g.beginPath();g.moveTo(14+t2*20,120);g.lineTo(22+t2*20,102);g.lineTo(30+t2*20,120);g.closePath();g.fill()}
  win.PORTADAS.montanas=cv.toDataURL('image/jpeg',0.8);
 }catch(e){}
})();

/* ------------------------------- herramientas ----------------------------- */
var ID_PIOLET=200,ID_YESCA=201,ID_BANDERA=202;
function icono(fn){
 try{var c=document.createElement('canvas');c.width=c.height=32;var g=c.getContext('2d');
  fn(g);return c.toDataURL('image/png')}catch(e){return ''}
}
var ICO_PIOLET=icono(function(g){
 g.strokeStyle='#6b4a2a';g.lineWidth=4;g.lineCap='round';
 g.beginPath();g.moveTo(22,28);g.lineTo(11,13);g.stroke();
 g.strokeStyle='#cfd8e3';g.lineWidth=4;
 g.beginPath();g.moveTo(11,13);g.lineTo(19,7);g.stroke();
 g.strokeStyle='#9fb3c8';g.lineWidth=3;
 g.beginPath();g.moveTo(6,20);g.lineTo(15,11);g.stroke();
});
var ICO_YESCA=icono(function(g){
 g.fillStyle='#8d8d95';g.beginPath();g.ellipse(13,20,8,5,0.4,0,6.3);g.fill();
 g.fillStyle='#c9ccd2';g.beginPath();g.ellipse(12,19,6,3.4,0.4,0,6.3);g.fill();
 g.strokeStyle='#e3b23c';g.lineWidth=3;g.lineCap='round';
 g.beginPath();g.moveTo(22,12);g.lineTo(27,6);g.stroke();
 g.fillStyle='#ff8a1f';g.beginPath();g.moveTo(25,10);g.lineTo(29,4);g.lineTo(31,10);g.closePath();g.fill();
 g.fillStyle='#ffd24a';g.beginPath();g.arc(26,9,1.6,0,6.3);g.fill();
});
var ICO_BANDERA=icono(function(g){
 g.strokeStyle='#8a8f96';g.lineWidth=3;g.lineCap='round';
 g.beginPath();g.moveTo(10,30);g.lineTo(10,3);g.stroke();
 g.fillStyle='#e23b3b';g.beginPath();g.moveTo(11,4);g.lineTo(29,8);g.lineTo(11,13);g.closePath();g.fill();
 g.fillStyle='#fff';g.fillRect(14,7,4,2);
});
function registrarTiposMont(){
 var T=null;
 try{if(typeof TYPES!=='undefined'&&TYPES)T=TYPES}catch(e){}
 if(!T){try{T=win.__w&&win.__w.TYPES}catch(e){}}
 if(!T)return false;
 if(T[ID_PIOLET]&&T[ID_YESCA]&&T[ID_BANDERA])return true;
 T[ID_PIOLET]={n:'Piolet',tool:'pick',dur:140,tiles:[0,0,0,0,0,0],icon:0,icono:ICO_PIOLET,snd:'stone',avg:[.62,.68,.74]};
 T[ID_YESCA]={n:'Yesca',hard:0,tiles:[0,0,0,0,0,0],icon:0,icono:ICO_YESCA,noBloque:true,sinBarra:true,avg:[.85,.7,.4]};
 T[ID_BANDERA]={n:'Bandera de cima',hard:0,tiles:[0,0,0,0,0,0],icon:0,icono:ICO_BANDERA,noBloque:true,sinBarra:true,avg:[.8,.3,.3]};
 try{T.length=Math.max(T.length,ID_BANDERA+1)}catch(e){}
 return true;
}
M.barra=M.barra||{};
(function esperarTipos(n){
 if(registrarTiposMont()){try{M.barra.montanas=[ID_PIOLET,ID_YESCA,ID_BANDERA]}catch(e){}return}
 if(n>600)return;
 setTimeout(function(){esperarTipos(n+1)},5);
})(0);

/* =============================== PARTE VIVA =============================== */
var RT={listo:false,grupo:null,cabras:[],aguilas:[],refugios:0,hogueras:0,cima:false,avisoT:0};

function mundoActual(){try{return (win.__w&&win.__w.WORLD)||''}catch(e){return ''}}

function suelo(x,z){
 var W=win.__w;if(!W||!W.get)return 18;
 for(var y=SY-2;y>=1;y--){var t=W.get(Math.floor(x),y,Math.floor(z));if(t&&t!==B.AGUA)return y+1}
 return 18;
}
function mat(c){return new THREE.MeshBasicMaterial({color:c,fog:true})}

function cabra(x,z){
 var g=new THREE.Group();
 var cuerpo=mat(0xe6dfd0),osc=mat(0x8a6a4a),cuerno=mat(0x4a3a2a);
 var b=new THREE.Mesh(new THREE.BoxGeometry(0.7,0.55,1.2),cuerpo);b.position.y=0.75;g.add(b);
 var h=new THREE.Mesh(new THREE.BoxGeometry(0.42,0.42,0.5),cuerpo);h.position.set(0,1.0,0.72);g.add(h);
 var hocico=new THREE.Mesh(new THREE.BoxGeometry(0.24,0.22,0.22),osc);hocico.position.set(0,0.94,1.0);g.add(hocico);
 for(var s=-1;s<=1;s+=2){
  var c1=new THREE.Mesh(new THREE.BoxGeometry(0.08,0.3,0.08),cuerno);
  c1.position.set(s*0.12,1.28,0.66);c1.rotation.x=-0.4;c1.rotation.z=s*0.35;g.add(c1);
  var ojo=new THREE.Mesh(new THREE.BoxGeometry(0.06,0.06,0.06),mat(0x101010));
  ojo.position.set(s*0.17,1.06,0.92);g.add(ojo);
 }
 var patas=[];
 for(var px=-1;px<=1;px+=2)for(var pz=-1;pz<=1;pz+=2){
  var p=new THREE.Mesh(new THREE.BoxGeometry(0.14,0.55,0.14),osc);
  p.position.set(px*0.22,0.28,pz*0.42);g.add(p);patas.push(p);
 }
 g.position.set(x,suelo(x,z),z);
 return {g:g,patas:patas,hx:x,hz:z,radio:2+((x*7+z*3)%40)/10,fase:(x*13+z*7)%628/100,vel:0.12+((x+z)%5)*0.02};
}

function aguila(x,y,z,r){
 var g=new THREE.Group();
 var pluma=mat(0x4a3423),blanca=mat(0xf2f2ee),pico=mat(0xe8b93a);
 var b=new THREE.Mesh(new THREE.BoxGeometry(0.34,0.26,0.9),pluma);g.add(b);
 var cab=new THREE.Mesh(new THREE.BoxGeometry(0.24,0.24,0.28),blanca);cab.position.set(0,0.1,0.5);g.add(cab);
 var pic=new THREE.Mesh(new THREE.BoxGeometry(0.1,0.1,0.2),pico);pic.position.set(0,0.06,0.72);g.add(pic);
 var alas=[];
 for(var s=-1;s<=1;s+=2){
  var a=new THREE.Group();a.position.set(s*0.18,0.06,0);
  var m=new THREE.Mesh(new THREE.BoxGeometry(1.5,0.07,0.5),pluma);m.position.x=s*0.75;a.add(m);
  var tip=new THREE.Mesh(new THREE.BoxGeometry(0.5,0.06,0.34),blanca);tip.position.x=s*1.5;a.add(tip);
  g.add(a);alas.push(a);
 }
 g.position.set(x,y,z);
 return {g:g,alas:alas,cx:x,cy:y,cz:z,r:r,fase:(x+z)%628/100,v:0.22+((x*z)%7)/40};
}

function crearHud(){
 if(document.getElementById('montHud'))return;
 var hud=document.createElement('div');hud.id='montHud';
 hud.style.cssText='position:fixed;z-index:6;font-family:system-ui,sans-serif;left:50%;transform:translateX(-50%);'+
  'top:calc(max(8px,env(safe-area-inset-top)) + 74px);background:#0b2d4acc;color:#fff;padding:6px 14px;'+
  'border-radius:14px;font-weight:800;font-size:14px;border:2px solid #bfe6ff88;display:none;'+
  'pointer-events:none;text-shadow:0 1px 2px #000;white-space:nowrap';
 document.body.appendChild(hud);
 var av=document.createElement('div');av.id='montAviso';
 av.style.cssText='position:fixed;z-index:6;font-family:system-ui,sans-serif;left:50%;transform:translateX(-50%);'+
  'bottom:calc(max(10px,env(safe-area-inset-bottom)) + 300px);background:#0b2d4add;color:#fff;'+
  'padding:10px 16px;border-radius:14px;font-weight:800;font-size:14px;max-width:80vw;text-align:center;'+
  'opacity:0;transition:opacity .4s;pointer-events:none;border:2px solid #bfe6ff66';
 document.body.appendChild(av);
}
function pintarHud(){
 var h=document.getElementById('montHud');if(!h)return;
 h.textContent='Refugios '+RT.refugios+'/3  ·  Hogueras '+RT.hogueras+'/3  ·  '+(RT.cima?'Cima con bandera':'Cima sin bandera');
}
function aviso(txt,ms){
 var el=document.getElementById('montAviso');if(!el)return;
 el.textContent=txt;el.style.opacity='1';
 clearTimeout(RT.avisoT);RT.avisoT=setTimeout(function(){el.style.opacity='0'},ms||2400);
}
function pitido(f,dur){
 try{var A=win.__w&&win.__w.audio?null:null;
  if(!RT.actx)RT.actx=new (window.AudioContext||window.webkitAudioContext)();
  var a=RT.actx,o=a.createOscillator(),g=a.createGain();
  o.type='sine';o.frequency.value=f;
  g.gain.setValueAtTime(0.1,a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001,a.currentTime+(dur||0.16));
  o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+(dur||0.16));
 }catch(e){}
}
function conYesca(){
 try{var W=win.__w;if(!W||!W.me)return false;return W.me.hot[W.me.slot]===ID_YESCA}catch(e){return false}
}
function conBandera(){
 try{var W=win.__w;if(!W||!W.me)return false;return W.me.hot[W.me.slot]===ID_BANDERA}catch(e){return false}
}
function llama(x,y,z){
 var g=new THREE.Group();
 var m1=new THREE.Mesh(new THREE.SphereGeometry(0.34,8,6),new THREE.MeshBasicMaterial({color:0xff9a2a,transparent:true,opacity:0.92,fog:true}));
 var m2=new THREE.Mesh(new THREE.SphereGeometry(0.2,8,6),new THREE.MeshBasicMaterial({color:0xffe066,transparent:true,opacity:0.95,fog:true}));
 m2.position.y=0.12;g.add(m1);g.add(m2);
 g.position.set(x,y+0.35,z);
 RT.grupo.add(g);
 return {g:g,m1:m1,m2:m2,fase:(x*7+z*3)%628/100};
}
function encenderHoguera(){
 var W=win.__w;if(!W||!W.me)return false;
 var me=W.me,mejor=-1,md=1e9,i;
 for(i=0;i<HOGUERAS.length;i++){
  if(HOGUERAS[i].encendida)continue;
  var f=HOGUERAS[i];
  var d=Math.hypot(f.x-me.x,f.z-me.z);
  if(d<md){md=d;mejor=i}
 }
 if(mejor<0){aviso('Ya estan encendidas las tres hogueras');return false}
 if(md>8){aviso('Acercate a una hoguera apagada: la lena junto al campamento');pitido(180,0.1);return false}
 var f2=HOGUERAS[mejor];f2.encendida=true;
 try{W.setBlock(Math.floor(f2.x),f2.y,Math.floor(f2.z),B.LUZ)}catch(e){}
 f2.llama=llama(f2.x,f2.y,f2.z);
 RT.hogueras++;pintarHud();pitido(760,0.14);setTimeout(function(){pitido(1040,0.12)},90);
 if(RT.hogueras>=3)aviso('Las tres hogueras encendidas: el campamento esta listo');
 else aviso('Hoguera encendida: '+RT.hogueras+' de 3');
 return true;
}
function plantarBandera(){
 var W=win.__w;if(!W||!W.me)return false;
 var me=W.me;
 var d=Math.hypot(CUMBRE.x-me.x,CUMBRE.z-me.z);
 if(d>8){aviso('La bandera se planta en la cima: sube por el sendero hasta la plataforma');pitido(180,0.1);return false}
 if(RT.cima){aviso('La bandera ya ondea en la cima');return false}
 RT.cima=true;
 var g=new THREE.Group();
 var palo=new THREE.Mesh(new THREE.BoxGeometry(0.12,2.6,0.12),mat(0x8a8f96));
 palo.position.y=1.3;g.add(palo);
 var tela=new THREE.Mesh(new THREE.BoxGeometry(1.5,0.9,0.08),new THREE.MeshBasicMaterial({color:0xe23b3b,fog:true,side:THREE.DoubleSide}));
 tela.position.set(0.78,2.1,0);g.add(tela);
 var blanco=new THREE.Mesh(new THREE.BoxGeometry(0.4,0.22,0.1),new THREE.MeshBasicMaterial({color:0xffffff,fog:true,side:THREE.DoubleSide}));
 blanco.position.set(0.6,2.1,0.02);g.add(blanco);
 g.position.set(CUMBRE.x,CUMBRE.y,CUMBRE.z-3.5);
 RT.grupo.add(g);RT.bandera=g;
 pintarHud();pitido(660,0.16);setTimeout(function(){pitido(990,0.2)},120);
 aviso('Bandera plantada en la cumbre: Montanas conquistado',3200);
 return true;
}
function engancharBarra(){
 var cv=document.querySelector('canvas');if(!cv||cv.__montBarra)return;
 cv.__montBarra=true;
 cv.addEventListener('pointerdown',function(e){
  try{
   if(mundoActual()!=='montanas')return;
   if(conYesca()){encenderHoguera();e.preventDefault();e.stopPropagation();return}
   if(conBandera()){plantarBandera();e.preventDefault();e.stopPropagation();return}
  }catch(_){}
 },true);
}
setTimeout(engancharBarra,1200);setTimeout(engancharBarra,4500);

function arrancar(){
 var W=win.__w;
 if(!W||!W.WORLD||!W.camera){setTimeout(arrancar,250);return}
 if(mundoActual()!=='montanas')return;
 if(RT.listo)return;
 var scene=W.camera.parent;
 if(!scene||typeof THREE==='undefined'){setTimeout(arrancar,300);return}
 RT.listo=true;
 /* este mundo se mira de lejos: los picos tienen que verse desde el campamento */
 try{if(scene.fog){scene.fog.near=60;scene.fog.far=175}}catch(e){}
 RT.grupo=new THREE.Group();scene.add(RT.grupo);
 var i;
 var ZON=[[150,232],[170,228],[148,222],[168,212],[150,204],[164,196],[156,188],[162,182]];
 for(i=0;i<ZON.length;i++)RT.cabras.push(cabra(ZON[i][0],ZON[i][1]));
 for(i=0;i<5;i++)RT.aguilas.push(aguila(160+(i-2)*9,42+i,180+i*3,12+i*2));
 try{var me0=W.me;me0.x=CAMP.x+2.5;me0.y=CAMP.y+1;me0.z=CAMP.z+6.5;
  me0.yaw=0;me0.pitch=0.04;me0.vx=0;me0.vy=0;me0.vz=0}catch(e){}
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
 var W=win.__w;if(!W||mundoActual()!=='montanas')return;
 var me=W.me,i;
 var nm=document.getElementById('nm');
 var jugando=nm&&getComputedStyle(nm).display==='none';
 var hud=document.getElementById('montHud');
 if(hud)hud.style.display=jugando?'block':'none';
 /* niebla larga cada fotograma: el motor la reajusta con el clima y los picos
    del fondo se perderían a 115 bloques */
 try{var sc=W.camera&&W.camera.parent;if(sc&&sc.fog){sc.fog.near=60;sc.fog.far=175}}catch(e){}

 for(i=0;i<RT.cabras.length;i++){
  var c=RT.cabras[i],a=t*c.vel+c.fase;
  var nx=c.hx+Math.cos(a)*c.radio,nz=c.hz+Math.sin(a)*c.radio*0.8;
  c.g.position.x=nx;c.g.position.z=nz;
  c.g.position.y=suelo(nx,nz);
  c.g.rotation.y=-a+Math.PI/2;
  var sw=Math.sin(t*5+c.fase)*0.35;
  for(var k=0;k<c.patas.length;k++)c.patas[k].rotation.x=(k%2?sw:-sw);
 }
 for(i=0;i<RT.aguilas.length;i++){
  var q=RT.aguilas[i],b=t*q.v+q.fase;
  q.g.position.set(q.cx+Math.cos(b)*q.r,q.cy+Math.sin(b*1.7)*1.6,q.cz+Math.sin(b)*q.r);
  q.g.rotation.y=-b+Math.PI/2;
  var fl=Math.sin(t*6+q.fase)*0.55;
  q.alas[0].rotation.z=fl;q.alas[1].rotation.z=-fl;
 }
 for(i=0;i<HOGUERAS.length;i++){
  var f=HOGUERAS[i];if(!f.llama)continue;
  var s=0.85+0.25*Math.sin(t*7+f.llama.fase);
  f.llama.m1.scale.set(s,s*1.15,s);f.llama.m2.scale.set(s*1.1,s,s*1.1);
  f.llama.m1.position.y=0.35+0.06*Math.sin(t*9+f.llama.fase);
 }
 if(!me)return;
 for(i=0;i<REFUGIOS.length;i++){
  var r=REFUGIOS[i];if(r.hecho)continue;
  if(Math.hypot(r.x-me.x,r.z-me.z)<8&&Math.abs(r.y-me.y)<6){
   r.hecho=true;RT.refugios++;pintarHud();pitido(880,0.12);
   aviso('Refugio alcanzado: '+RT.refugios+' de 3');
  }
 }
 if(!RT.cima&&conBandera()&&Math.hypot(CUMBRE.x-me.x,CUMBRE.z-me.z)<8)aviso('Toca el mundo para plantar la bandera',2600);
}

/* -------------------------------- registro -------------------------------- */
win.__montanas={
 version:'1.0',mundo:'montanas',
 huella:function(){return HU},
 cofres:function(){return COFRES},
 refugios:function(){return REFUGIOS.map(function(r){return {x:r.x,y:r.y,z:r.z,hecho:!!r.hecho}})},
 hogueras:function(){return HOGUERAS.map(function(f){return {x:f.x,y:f.y,z:f.z,encendida:!!f.encendida}})},
 cabras:function(){return RT.cabras.map(function(c){return [+c.g.position.x.toFixed(2),+c.g.position.y.toFixed(2),+c.g.position.z.toFixed(2)]})},
 aguilas:function(){return RT.aguilas.map(function(q){return [+q.g.position.x.toFixed(2),+q.g.position.y.toFixed(2),+q.g.position.z.toFixed(2)]})},
 misiones:function(){return {refugios:RT.refugios,hogueras:RT.hogueras,cima:!!RT.cima}},
 usarYesca:function(){return encenderHoguera()},
 usarBandera:function(){return plantarBandera()},
 cumbre:function(){return CUMBRE},
 campamento:function(){return {x:CAMP.x,y:CAMP.y,z:CAMP.z}},
 lugares:function(){return M.lugares.montanas},
 semilla:function(){return M.semilla?M.semilla('montanas'):M.semillas.montanas}
};

if(typeof document!=='undefined'){
 if(document.readyState==='complete'||document.readyState==='interactive')setTimeout(arrancar,0);
 else window.addEventListener('DOMContentLoaded',function(){setTimeout(arrancar,0)});
}

/* ---- nada del motor dentro de Montanas: etiquetas de bots, lista, nubes ---- */
(function limpiarMontanas(){
 if(typeof document==='undefined')return;
 function mundo(){try{return (win.__w&&win.__w.WORLD)||''}catch(e){return ''}}
 function paso(){
  if(mundo()!=='montanas')return;
  try{
   if(!document.getElementById('montCss')){
    var st=document.createElement('style');st.id='montCss';
    st.textContent='body.mont .mcg-barra,body.mont .mcg-ko,body.mont #plist{display:none!important}';
    document.head.appendChild(st);
   }
   document.body.classList.add('mont');
   var mc=document.querySelectorAll('.mcg-barra,.mcg-ko');
   for(var i=0;i<mc.length;i++)if(mc[i].parentNode)mc[i].parentNode.removeChild(mc[i]);
   var W=win.__w;if(W&&W.bots)for(var j=0;j<W.bots.length;j++){var b=W.bots[j];if(b&&b.g)b.g.visible=false}
   var kids=document.body.children;
   for(var m=0;m<kids.length;m++){var el=kids[m];if(el&&el.style&&el.style.bottom==='210px')el.style.display='none'}
  }catch(e){}
 }
 setInterval(paso,300);setTimeout(paso,1200);
 setTimeout(function(){
  try{var W=win.__w;if(!W||!W.camera)return;var sc=W.camera.parent,nb=[];
   sc.traverse(function(o){if(o.isMesh&&o.geometry&&o.geometry.parameters&&o.geometry.parameters.height===2.2&&o.geometry.parameters.width>=14)nb.push(o)});
   for(var i=0;i<nb.length;i++)nb[i].visible=false;
  }catch(e){}
 },3500);
})();

/* ---- contrato del dron: window.MUNDO_DRON ---- */
var DRON_API={
 mision:function(){
  var hechos=Math.min(RT.hogueras,3)+Math.min(RT.refugios,3)+(RT.cima?1:0),total=7;
  var destino,aviso='';
  var cima=M.lugares.montanas&&M.lugares.montanas.cumbre?M.lugares.montanas.cumbre:[160,180];
  if(RT.cima){destino={x:cima[0]+0.5,z:cima[1]+0.5,nombre:'Cima'};aviso='La bandera ondea en la cima'}
  else if(RT.hogueras<3){destino={x:160.5,z:240.5,nombre:'Hogueras del campamento'};aviso='Hogueras '+RT.hogueras+' de 3'}
  else if(RT.refugios<3){destino={x:160.5,z:214.5,nombre:'Refugios del sendero'};aviso='Refugios '+RT.refugios+' de 3'}
  else {destino={x:cima[0]+0.5,z:cima[1]+0.5,nombre:'Cima'};aviso='Sube a la cima y planta la bandera'}
  return {aviso:aviso,destino:destino,hechos:hechos,total:total,fin:!!RT.cima};
 },
 peligros:function(){
  var me=win.__w&&win.__w.me,out=[];
  if(!me)return out;
  var cima=M.lugares.montanas&&M.lugares.montanas.cumbre?M.lugares.montanas.cumbre:[160,180];
  out.push({tipo:'frio',x:cima[0]+0.5,z:cima[1]+0.5,dist:+Math.hypot(cima[0]-me.x,cima[1]-me.z).toFixed(1),hp:0,meAtaca:false});
  return out;
 },
 enemigos:function(){return []},
 objetivos:function(){
  var out=[],i;
  var cima=M.lugares.montanas&&M.lugares.montanas.cumbre?M.lugares.montanas.cumbre:[160,180];
  out.push({x:160.5,y:18,z:240.5,nombre:'Hogueras del campamento'});
  if(M.lugares.montanas&&M.lugares.montanas.refugios)for(i=0;i<M.lugares.montanas.refugios.length;i++){
   var r=M.lugares.montanas.refugios[i];out.push({x:r[0]+0.5,y:0,z:r[1]+0.5,nombre:'Refugio'})}
  out.push({x:cima[0]+0.5,y:42,z:cima[1]+0.5,nombre:'Cima'});
  return out;
 },
 fase:function(){
  var me=win.__w&&win.__w.me;
  if(RT.cima)return 'victoria';
  if(me&&me.hp!==undefined&&me.hp<=0)return 'derrota';
  return RT.hogueras>=3?'ascension':'campamento';
 },
 jugador:function(){var me=win.__w&&win.__w.me;return me?{x:me.x,y:me.y,z:me.z,yaw:me.yaw}:null}
};
(function publicarDron(){
 function pub(){try{if(((win.__w&&win.__w.WORLD)||'')!=='montanas')return;win.MUNDO_DRON=DRON_API}catch(e){}}
 pub();setInterval(pub,500);
})();
})();
