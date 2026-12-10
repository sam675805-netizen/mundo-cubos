/* ============================================================================
   mundo-backyardigans.js — Mundo "Los Backyardigans" para Mundo Cubos
   Módulo aparte: NO toca index.html ni mundos.js ni barras.js.

   La aventura: los cinco amigos juegan en su patio y se inventan una aventura
   de piratas. Hay que reunir las cinco pistas del mapa (una por amigo), cruzar
   el foso del arenero con tablas y cavar en la X para sacar el tesoro antes de
   que se haga de noche.

   Cómo lo usa el motor (index.html):
     WORLDS        -> Object.assign(WORLDS, MUNDOS.nombres)   (nombre propio)
     genWorld()    -> MUNDOS.generar(WORLD, ctx) -> M.gen.backyardigans(ctx)
     spawnC        -> MUNDOS.spawn.backyardigans
     genStructures -> MUNDOS.yaGeneradoEn(WORLD)  (sin aldea ni castillo)
     cielo/noche   -> MUNDOS.cielo / MUNDOS.noche
     PFX           -> canal propio automatico: ...-backyardigans
     mobsMotor     -> sin fauna del motor (no se declara)
     barra         -> MUNDOS.barra.backyardigans (5 casillas propias)
     dron          -> window.MUNDO_DRON + MUNDOS.drones.backyardigans

   Nada de otros mundos dentro: sin Mateo/Valeria/Santiago (los bots del motor
   se aparcan lejos), sin placas de otros mundos, sin bloques en cofres del
   motor (aquí no hay cofres del motor: el tesoro es propio) y sin animales
   del motor. Determinista: misma semilla (?seed= o M.semillas) = mismo patio.
   ============================================================================ */
(function(){
'use strict';
var win=(typeof window!=='undefined')?window:{};
var M=win.MUNDOS=win.MUNDOS||{};
if(M.__backyardigansCargado)return;
M.__backyardigansCargado=1;

var SX=320,SZ=320,SY=48,SEA=10;
/* ids de bloque del motor (TYPES de index.html) */
var B={AIRE:0,PASTO:1,TIERRA:2,PIEDRA:3,TRONCO:4,HOJAS:5,ARENA:6,LADRILLO:7,CRISTAL:8,
 LANA:9,AGUA:10,TABLON:11,ADOQUIN:12,LAMPARA:13,NIEVE:14,COFRE:15,SBRICK:19,MARMOL:20,
 HORMIGON:21,TINT:22,TERRACOTA:23,ORO:24,MADERAOSC:25,NEON:26,ANTORCHA:27,LINTERNA:28,
 LUZ:29,PUERTA:30};

/* ------------------------------ registro ---------------------------------- */
M.nombres=M.nombres||{};M.cielo=M.cielo||{};M.noche=M.noche||{};M.clima=M.clima||{};
M.semillas=M.semillas||{};M.spawn=M.spawn||{};M.lugares=M.lugares||{};M.gen=M.gen||{};
M.yaGenerado=M.yaGenerado||{};M.mobs=M.mobs||{};
M.nombres.backyardigans='Los Backyardigans';
M.cielo.backyardigans=0x9fd8f5;
M.noche.backyardigans=0x1d2a52;
M.clima.backyardigans='clear';
M.semillas.backyardigans=5150;
M.yaGenerado.backyardigans=true;
/* ni animales ni aldeanos del motor: el patio lo pueblan los cinco amigos */
M.mobs.backyardigans={suelo:[],pasivos:[],hostiles:[]};

/* --------------------------- patio y aventura ----------------------------- */
var H0=16;                                  /* altura del patio */
var PATIO={x0:112,z0:120,x1:208,z1:200};    /* la valla del patio */
var ARENA={x0:130,z0:142,x1:190,z1:190};    /* el arenero (mar de arena) */
var ISLA={x:160,z:181,r:6.2};               /* isla del tesoro dentro del arenero */
var FOSO={r0:6.2,r1:9.4};                   /* foso de agua alrededor de la isla */
var XMARCA={x:160,z:181,y:20};              /* la X, encima de la isla */
var LUG={
 patio:{x:160,z:160,h:H0},
 barco:{x:139,z:157},
 maderas:{x:119,z:191},
 arbol:{x:202,z:143},
 tobogan:{x:118,z:145},
 pablo:{x:121,z:130},
 uniqua:{x:199,z:130},
 tyrone:{x:119,z:170},
 tasha:{x:201,z:170},
 austin:{x:160,z:132},
 puerta:{x:160,z:199}
};
M.spawn.backyardigans=[160,193];
M.lugares.backyardigans={patio:[160,160],barco:[139,157],isla:[160,181],maderas:[119,191]};

/* ---------------------------- azar determinista --------------------------- */
function sh(x,z,s){var h=(x*374761393+z*668265263+s*1442695041)|0;h=(h^(h>>>13))*1274126177|0;
 return ((h^(h>>>16))>>>0)/4294967295}
function sm(t){return t*t*(3-2*t)}
function vn(x,z,s){var xi=Math.floor(x),zi=Math.floor(z),xf=sm(x-xi),zf=sm(z-zi);
 var a=sh(xi,zi,s),b=sh(xi+1,zi,s),c=sh(xi,zi+1,s),d=sh(xi+1,zi+1,s);
 return a+(b-a)*xf+(c-a)*zf+(a-b-c+d)*xf*zf}
function clamp(v,a,b){return v<a?a:(v>b?b:v)}
function huella(w){var h=2166136261,i;for(i=0;i<w.length;i++){h^=w[i];h=Math.imul(h,16777619)}return (h>>>0).toString(16)}

/* ================================ GENERADOR =============================== */
M.gen.backyardigans=function(ctx){
 var W=ctx.world,IDX=ctx.idx,HM=ctx.heightMap;
 var sd=((M.semilla&&M.semilla('backyardigans'))||M.semillas.backyardigans)|0;
 var x,y,z,i,k;
 function put(x,y,z,t){if(x<0||x>=SX||z<0||z>=SZ||y<0||y>=SY)return;W[IDX(x,y,z)]=t}
 function get(x,y,z){if(x<0||x>=SX||z<0||z>=SZ||y<0||y>=SY)return -1;return W[IDX(x,y,z)]}
 function hset(x,z,h){if(x<0||x>=SX||z<0||z>=SZ)return;HM[z*SX+x]=h}

 /* ---- 1. terreno: pradera suave alrededor y el patio llano en el centro ---- */
 W.fill(0);
 for(z=0;z<SZ;z++)for(x=0;x<SX;x++){
  var n1=vn(x/38,z/38,sd+1),n2=vn(x/12,z/12,sd+2),n3=vn(x/5,z/5,sd+3);
  var h=H0+Math.round((n1-.5)*5+(n2-.5)*2+(n3-.5)*1);
  var dentro=(x>=PATIO.x0-6&&x<=PATIO.x1+6&&z>=PATIO.z0-6&&z<=PATIO.z1+6);
  if(dentro)h=H0;
  h=Math.max(6,Math.min(SY-12,h));
  hset(x,z,h);
  for(y=0;y<=h;y++){
   var t=B.PIEDRA;
   if(y===h)t=B.PASTO;else if(y>=h-3)t=B.TIERRA;
   put(x,y,z,t);
  }
 }

 /* ---- 2. el patio: explanada de pasto y su valla ---- */
 function explanar(x0,z0,x1,z1,hb,piso){
  for(x=x0-1;x<=x1+1;x++)for(z=z0-1;z<=z1+1;z++){
   if(x<2||z<2||x>=SX-2||z>=SZ-2)continue;
   for(y=0;y<=hb;y++)put(x,y,z,y<hb?B.TIERRA:piso);
   for(y=hb+1;y<SY;y++)put(x,y,z,B.AIRE);
   hset(x,z,hb);
  }
 }
 explanar(PATIO.x0,PATIO.z0,PATIO.x1,PATIO.z1,H0,B.PASTO);

 /* valla de tablones con portón al sur */
 for(x=PATIO.x0;x<=PATIO.x1;x++){
  if(Math.abs(x-LUG.puerta.x)<=2)continue;
  if((x-PATIO.x0)%3===0){put(x,H0+1,PATIO.z0,B.TABLON);put(x,H0+2,PATIO.z0,B.TABLON);put(x,H0+3,PATIO.z0,B.TABLON)}
  else{put(x,H0+1,PATIO.z0,B.TABLON);put(x,H0+2,PATIO.z0,B.TABLON)}
  if((x-PATIO.x0)%3===0){put(x,H0+1,PATIO.z1,B.TABLON);put(x,H0+2,PATIO.z1,B.TABLON);put(x,H0+3,PATIO.z1,B.TABLON)}
  else{put(x,H0+1,PATIO.z1,B.TABLON);put(x,H0+2,PATIO.z1,B.TABLON)}
 }
 for(z=PATIO.z0;z<=PATIO.z1;z++){
  if((z-PATIO.z0)%3===0){put(PATIO.x0,H0+1,z,B.TABLON);put(PATIO.x0,H0+2,z,B.TABLON);put(PATIO.x0,H0+3,z,B.TABLON)}
  else{put(PATIO.x0,H0+1,z,B.TABLON);put(PATIO.x0,H0+2,z,B.TABLON)}
  if((z-PATIO.z0)%3===0){put(PATIO.x1,H0+1,z,B.TABLON);put(PATIO.x1,H0+2,z,B.TABLON);put(PATIO.x1,H0+3,z,B.TABLON)}
  else{put(PATIO.x1,H0+1,z,B.TABLON);put(PATIO.x1,H0+2,z,B.TABLON)}
 }
 /* postes del portón */
 for(k=-3;k<=3;k+=6){put(LUG.puerta.x+k,H0+1,PATIO.z1,B.MADERAOSC);put(LUG.puerta.x+k,H0+2,PATIO.z1,B.MADERAOSC);
  put(LUG.puerta.x+k,H0+3,PATIO.z1,B.MADERAOSC);put(LUG.puerta.x+k,H0+4,PATIO.z1,B.LAMPARA)}

 /* ---- 3. el arenero: arena, borde de tablones ---- */
 for(x=ARENA.x0;x<=ARENA.x1;x++)for(z=ARENA.z0;z<=ARENA.z1;z++){
  put(x,H0,z,B.ARENA);hset(x,z,H0);
  var borde=(x===ARENA.x0||x===ARENA.x1||z===ARENA.z0||z===ARENA.z1);
  if(borde&&((x+z)%2===0))put(x,H0+1,z,B.TABLON);
 }

 /* ---- 4. foso de agua e isla del tesoro ---- */
 for(x=ARENA.x0;x<=ARENA.x1;x++)for(z=ARENA.z0;z<=ARENA.z1;z++){
  var d=Math.hypot(x-ISLA.x,z-ISLA.z);
  if(d<FOSO.r0){
   /* isla: montículo de arena de tres escalones */
   var t=Math.max(0,1-d/FOSO.r0);
   var alto=1+Math.round(t*2.6);
   for(y=H0+1;y<=H0+alto;y++)put(x,y,z,B.ARENA);
   for(y=H0+alto+1;y<H0+alto+6;y++)put(x,y,z,B.AIRE);
   hset(x,z,H0+alto);
  }else if(d<FOSO.r1){
   /* foso: pared de piedra, agua azul de cristal y aire encima
      (cristal azul y no agua del motor: así no se filtra ni se seca) */
   for(y=0;y<=H0-3;y++)put(x,y,z,B.PIEDRA);
   put(x,H0-2,z,B.TINT);put(x,H0-1,z,B.TINT);put(x,H0,z,B.AIRE);put(x,H0+1,z,B.AIRE);
   hset(x,z,H0-3);
  }
 }
 /* la X, marcada con arena oscura y una tabla cruzada */
 put(XMARCA.x,H0+3,XMARCA.z,B.MADERAOSC);
 for(k=-1;k<=1;k++){put(XMARCA.x+k,H0+2,XMARCA.z,B.MADERAOSC);put(XMARCA.x,H0+2,XMARCA.z+k,B.MADERAOSC)}

 /* ---- 5. el barco pirata, hecho de tablones en la arena ---- */
 (function barco(){
  var bx=LUG.barco.x,bz=LUG.barco.z;
  for(x=bx-5;x<=bx+5;x++)for(z=bz-2;z<=bz+2;z++){
   var bordeZ=(z===bz-2||z===bz+2);
   put(x,H0,z,B.TABLON);
   if(bordeZ)for(y=H0+1;y<=H0+3;y++)put(x,y,z,B.TABLON);
  }
  /* proa y popa levantadas */
  for(z=bz-2;z<=bz+2;z++){put(bx-6,H0+1,z,B.TABLON);put(bx+6,H0+1,z,B.TABLON);
   put(bx-7,H0+2,z,B.TABLON);put(bx+7,H0+2,z,B.TABLON)}
  /* cubierta y mástil */
  for(x=bx-5;x<=bx+5;x++)for(z=bz-1;z<=bz+1;z++)put(x,H0+1,z,B.TABLON);
  for(y=H0+2;y<=H0+12;y++)put(bx,y,bz,B.MADERAOSC);
  /* vela mayor de lana, mástil alto y bandera */
  for(y=H0+4;y<=H0+9;y++)for(z=bz-2;z<=bz+2;z++)put(bx+1,y,z,B.LANA);
  for(y=H0+6;y<=H0+8;y++)for(z=bz-1;z<=bz+1;z++)put(bx+2,y,z,B.LANA);
  put(bx,H0+13,bz,B.LADRILLO);put(bx+1,H0+13,bz,B.LADRILLO);
  /* palo de proa */
  for(x=bx-8;x<=bx-6;x++)put(x,H0+3,bz,B.MADERAOSC);
  /* cañones de madera oscura */
  for(k=-1;k<=1;k+=2){put(bx-4,H0+1,bz+k*3,B.MADERAOSC);put(bx+4,H0+1,bz+k*3,B.MADERAOSC)}
 })();

 /* ---- 5b. decorado pirata del arenero: torres de arena y banderines ---- */
 (function areneroPirata(){
  var i2;
  for(i2=0;i2<4;i2++){
   var a=i2*1.5708+0.78,r=12.5;
   var tx=Math.round(ISLA.x+Math.cos(a)*r),tz=Math.round(ISLA.z+Math.sin(a)*r);
   if(tz>ARENA.z1-2||tx<ARENA.x0+2||tx>ARENA.x1-2||tz<ARENA.z0+2)continue;
   for(x=tx-1;x<=tx+1;x++)for(z=tz-1;z<=tz+1;z++){put(x,H0+1,z,B.ARENA);put(x,H0+2,z,B.ARENA)}
   put(tx,H0+3,tz,B.ARENA);put(tx,H0+4,tz,B.LANA);
  }
  /* banderines de colores alrededor del arenero */
  var cols=[B.LADRILLO,B.TINT,B.ORO,B.NEON,B.TERRACOTA,B.LANA];
  for(i2=0;i2<6;i2++){
   var bx2=ARENA.x0+6+i2*9,bz2=(i2%2?ARENA.z0+3:ARENA.z1-3);
   for(y=H0+1;y<=H0+3;y++)put(bx2,y,bz2,B.MADERAOSC);
   put(bx2,H0+4,bz2,cols[i2%cols.length]);
  }
 })();

 /* ---- 6. las cinco casas, una por amigo ---- */
 function casa(cx,cz,muro,techo,color){
  var x0=cx-3,z0=cz-3;
  explanar(x0,z0,x0+6,z0+6,H0,B.PASTO);
  for(x=x0;x<=x0+6;x++)for(z=z0;z<=z0+6;z++)put(x,H0,z,B.TABLON);
  for(y=H0+1;y<=H0+4;y++)for(x=x0;x<=x0+6;x++)for(z=z0;z<=z0+6;z++){
   var ex=(x===x0||x===x0+6),ez=(z===z0||z===z0+6);
   if(!ex&&!ez)continue;
   put(x,y,z,(ex&&ez)?B.MADERAOSC:muro);
  }
  /* techo a dos aguas del color del amigo */
  for(k=0;k<=2;k++){
   var a=x0-1+k,b=x0+7-k;
   if(a>b)break;
   for(x=a;x<=b;x++)for(z=z0-1+k;z<=z0+7-k;z++)put(x,H0+5+k,z,techo);
  }
  /* puerta hacia el centro del patio y ventanas */
  var dx=(cx<160)?x0+6:x0;
  for(y=H0+1;y<=H0+3;y++)put(dx,y,cz,B.PUERTA);
  put(cx,H0+3,z0,B.CRISTAL);put(cx,H0+3,z0+6,B.CRISTAL);
  put(x0,H0+3,cz-2,B.CRISTAL);put(x0+6,H0+3,cz-2,B.CRISTAL);
  /* maceta con color del amigo en la puerta */
  put(dx+(cx<160?-1:1),H0+1,cz,B.LANA);put(dx+(cx<160?-1:1),H0+2,cz,color);
 }
 casa(LUG.pablo.x,LUG.pablo.z,B.TABLON,B.TINT,B.TINT);
 casa(LUG.uniqua.x,LUG.uniqua.z,B.MARMOL,B.TERRACOTA,B.TERRACOTA);
 casa(LUG.tyrone.x,LUG.tyrone.z,B.TABLON,B.LADRILLO,B.LADRILLO);
 casa(LUG.tasha.x,LUG.tasha.z,B.MARMOL,B.ORO,B.ORO);
 casa(LUG.austin.x,LUG.austin.z,B.TABLON,B.NEON,B.NEON);

 /* ---- 7. decorado: árbol con llanta, tobogán, tendedero, pila de tablas ---- */
 (function arbol(){
  var ax=LUG.arbol.x,az=LUG.arbol.z;
  for(y=H0+1;y<=H0+5;y++)put(ax,y,az,B.TRONCO);
  for(var dy=0;dy<=2;dy++)for(var dx2=-2;dx2<=2;dx2++)for(var dz2=-2;dz2<=2;dz2++){
   if(Math.abs(dx2)+Math.abs(dz2)>3)continue;
   put(ax+dx2,H0+6+dy,az+dz2,B.HOJAS);
  }
  /* llanta colgada */
  put(ax-1,H0+3,az,B.MADERAOSC);put(ax-1,H0+2,az,B.LANA);
 })();
 (function tobogan(){
  var tx=LUG.tobogan.x,tz=LUG.tobogan.z;
  for(y=H0+1;y<=H0+4;y++)put(tx,y,tz,B.MADERAOSC);
  for(k=1;k<=4;k++)put(tx+k,H0+5-k,tz,B.TINT);
  put(tx+1,H0+5,tz,B.TABLON);put(tx+2,H0+5,tz,B.TABLON);
 })();
 (function tendedero(){
  var z=PATIO.z0+6;
  put(126,H0+1,z,B.MADERAOSC);put(126,H0+2,z,B.MADERAOSC);put(126,H0+3,z,B.MADERAOSC);
  put(146,H0+1,z,B.MADERAOSC);put(146,H0+2,z,B.MADERAOSC);put(146,H0+3,z,B.MADERAOSC);
  for(x=127;x<146;x++){if(x%3===0)put(x,H0+3,z,B.LANA);else put(x,H0+3,z,B.AIRE)}
 })();
 (function maderas(){
  var mx=LUG.maderas.x,mz=LUG.maderas.z;
  for(x=mx;x<=mx+2;x++)for(z=mz;z<=mz+1;z++){put(x,H0+1,z,B.TABLON);put(x,H0+2,z,B.TABLON)}
  put(mx,H0+3,mz,B.MADERAOSC);
 })();

 /* ---- 8. el vecindario: árboles y casas lejanas, fuera de la valla ---- */
 for(z=8;z<SZ-8;z++)for(x=8;x<SX-8;x++){
  if(x>=PATIO.x0-3&&x<=PATIO.x1+3&&z>=PATIO.z0-3&&z<=PATIO.z1+3)continue;
  var hh=HM[z*SX+x];
  if(get(x,hh,z)!==B.PASTO)continue;
  var q=sh(x*3+1,z*7+5,sd+31);
  if(q>0.995){
   for(y=1;y<=4;y++)put(x,hh+y,z,B.TRONCO);
   for(var d2=0;d2<=2;d2++)for(var ax2=-1;ax2<=1;ax2++)for(var az2=-1;az2<=1;az2++)
    put(x+ax2,hh+5+d2,z+az2,B.HOJAS);
  }else if(q>0.988){put(x,hh+1,z,B.HOJAS)}
 }
 /* setos que marcan el paso al patio desde el portón */
 for(z=PATIO.z1+1;z<=PATIO.z1+10;z++){
  put(PATIO.x0+18,H0+1,z,B.HOJAS);put(PATIO.x1-18,H0+1,z,B.HOJAS);
 }

 if(ctx.wonders){ctx.wonders.push(['Patio de los Backyardigans',160,160]);ctx.wonders.push(['Isla del tesoro',ISLA.x,ISLA.z])}
 M.spawn.backyardigans=[LUG.puerta.x,193];
 M.__byHuella=huella(W);
 return true;
};

/* =========================== BARRA PROPIA ================================= */
/* Cinco acciones del mundo, con icono dibujado aquí. Son "herramientas" del
   motor con dur 0: se pueden elegir en la barra y no gastan ni rompen nada. */
var ID_HABLAR=240,ID_MAPA=241,ID_PALA=242,ID_TABLA=243,ID_LIMONADA=244;
function icono(fn){
 try{var c=document.createElement('canvas');c.width=c.height=32;var g=c.getContext('2d');
  fn(g);return c.toDataURL('image/png')}catch(e){return ''}
}
var ICO_HABLAR=icono(function(g){
 g.fillStyle='#ffffff';g.strokeStyle='#1d3a6b';g.lineWidth=2;
 g.beginPath();g.moveTo(4,6);g.lineTo(28,6);g.lineTo(28,21);g.lineTo(15,21);g.lineTo(9,27);g.lineTo(9,21);g.lineTo(4,21);g.closePath();
 g.fill();g.stroke();
 g.fillStyle='#1d3a6b';g.beginPath();g.arc(11,13,2,0,6.3);g.fill();
 g.beginPath();g.arc(16,13,2,0,6.3);g.fill();g.beginPath();g.arc(21,13,2,0,6.3);g.fill();
});
var ICO_MAPA=icono(function(g){
 g.fillStyle='#f6e7c1';g.fillRect(3,5,26,22);
 g.strokeStyle='#8a6a34';g.lineWidth=2;g.strokeRect(3,5,26,22);
 g.strokeStyle='#b48a44';g.lineWidth=1.2;
 g.beginPath();g.moveTo(12,5);g.lineTo(12,27);g.moveTo(21,5);g.lineTo(21,27);g.stroke();
 g.strokeStyle='#c0392b';g.lineWidth=2.6;
 g.beginPath();g.moveTo(24,10);g.lineTo(29,15);g.moveTo(29,10);g.lineTo(24,15);g.stroke();
 g.fillStyle='#2e7d32';g.beginPath();g.arc(8,20,3,0,6.3);g.fill();
});
var ICO_PALA=icono(function(g){
 g.strokeStyle='#8a5a2b';g.lineWidth=3.4;g.beginPath();g.moveTo(24,5);g.lineTo(14,17);g.stroke();
 g.fillStyle='#9aa4ae';g.beginPath();g.moveTo(13,16);g.lineTo(19,22);g.lineTo(15,28);g.lineTo(8,27);g.lineTo(7,21);g.closePath();g.fill();
 g.strokeStyle='#6f7a84';g.lineWidth=1.4;g.stroke();
});
var ICO_TABLA=icono(function(g){
 g.fillStyle='#c08a4a';g.fillRect(3,12,26,8);
 g.fillStyle='#a5713a';g.fillRect(3,17,26,3);
 g.strokeStyle='#7c5228';g.lineWidth=1.6;g.strokeRect(3,12,26,8);
 g.fillStyle='#8a5a2b';g.fillRect(9,14,2,4);g.fillRect(21,14,2,4);
});
var ICO_LIMONADA=icono(function(g){
 g.fillStyle='#f2f6ff';g.beginPath();g.moveTo(8,10);g.lineTo(24,10);g.lineTo(22,28);g.lineTo(10,28);g.closePath();g.fill();
 g.strokeStyle='#b9c6d8';g.lineWidth=1.6;g.stroke();
 g.fillStyle='#ffd23f';g.fillRect(9,13,14,9);
 g.fillStyle='#fff3a8';g.beginPath();g.arc(16,13,2.4,0,6.3);g.fill();
 g.fillStyle='#ff5b5b';g.beginPath();g.arc(20,7,3,0,6.3);g.fill();
 g.strokeStyle='#2e7d32';g.lineWidth=2;g.beginPath();g.moveTo(20,7);g.lineTo(23,4);g.stroke();
});
function registrarTiposBy(){
 var T=null;
 try{if(typeof TYPES!=='undefined'&&TYPES)T=TYPES}catch(e){}
 if(!T){try{T=win.__w&&win.__w.TYPES}catch(e){}}
 if(!T)return false;
 if(T[ID_HABLAR]&&T[ID_MAPA]&&T[ID_PALA]&&T[ID_TABLA]&&T[ID_LIMONADA])return true;
 function acc(n,ico,avg){return {n:n,tool:'backyardigans',dur:0,hard:0,snd:'dirt',tiles:[0,0,0,0,0,0],
  icon:0,icono:ico,avg:avg,sinBarra:true,noBloque:true,opaque:false}}
 T[ID_HABLAR]=acc('Hablar',ICO_HABLAR,[.95,.95,1]);
 T[ID_MAPA]=acc('Mapa del tesoro',ICO_MAPA,[.96,.90,.75]);
 T[ID_PALA]=acc('Pala',ICO_PALA,[.60,.64,.68]);
 T[ID_TABLA]=acc('Tabla',ICO_TABLA,[.75,.55,.30]);
 T[ID_LIMONADA]=acc('Limonada',ICO_LIMONADA,[1,.86,.35]);
 try{T.length=Math.max(T.length,ID_LIMONADA+1)}catch(e){}
 return true;
}
M.barra=M.barra||{};
M.barraIconos=M.barraIconos||{};
M.barraIconos.backyardigans={};
M.barraIconos.backyardigans[ID_HABLAR]=ICO_HABLAR;
M.barraIconos.backyardigans[ID_MAPA]=ICO_MAPA;
M.barraIconos.backyardigans[ID_PALA]=ICO_PALA;
M.barraIconos.backyardigans[ID_TABLA]=ICO_TABLA;
M.barraIconos.backyardigans[ID_LIMONADA]=ICO_LIMONADA;
var BARRA=[ID_HABLAR,ID_MAPA,ID_PALA,ID_TABLA,ID_LIMONADA,0,0,0,0];
(function esperarTipos(n){
 if(registrarTiposBy()){try{M.barra.backyardigans=BARRA.slice()}catch(e){}return}
 if(n>800)return;
 setTimeout(function(){esperarTipos(n+1)},5);
})(0);

/* ============================ AYUDAS DE ESCENA ============================ */
function mat(c,op){return new THREE.MeshBasicMaterial({color:c,fog:true,transparent:(op!=null),opacity:(op==null?1:op)})}
function caja(g,w,h,d,c,x,y,z,op){var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c,op));
 m.position.set(x,y,z);g.add(m);return m}
/* cartel de dos caras: dos planos espalda con espalda para que el texto se
   lea derecho desde los dos lados (DoubleSide lo mostraba al reves por detras) */
function cartelDoble(grupo,tex,w,h,x,y,z){
 var m1=new THREE.Mesh(new THREE.PlaneGeometry(w,h),
  new THREE.MeshBasicMaterial({map:tex,transparent:true,fog:false}));
 m1.position.set(x,y,z+0.03);grupo.add(m1);
 var m2=new THREE.Mesh(new THREE.PlaneGeometry(w,h),
  new THREE.MeshBasicMaterial({map:tex,transparent:true,fog:false}));
 m2.position.set(x,y,z-0.03);m2.rotation.y=Math.PI;grupo.add(m2);
 return [m1,m2];
}
function esfera(g,r,c,x,y,z,seg){var m=new THREE.Mesh(new THREE.SphereGeometry(r,seg||10,seg||8),mat(c));
 m.position.set(x,y,z);g.add(m);return m}
function cil(g,rt,rb,h,c,x,y,z,seg){var m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg||10),mat(c));
 m.position.set(x,y,z);g.add(m);return m}
function cono(g,r,h,c,x,y,z,seg){var m=new THREE.Mesh(new THREE.ConeGeometry(r,h,seg||8),mat(c));
 m.position.set(x,y,z);g.add(m);return m}
function sueloY(x,z){
 try{var W=win.__w;for(var y=SY-2;y>=0;y--){var t=W.get(Math.floor(x),y,Math.floor(z));if(t&&t!==B.AGUA)return y+1}}catch(e){}
 return H0+1;
}
/* Cartel de texto: mide el texto y encoge la fuente hasta que quepa entero,
   sin cortar ni una letra. El ancho de la textura fija la proporción del panel. */
function textoTextura(txt,bg,fg){
 var AN=512,AL=112;
 var cv=document.createElement('canvas');cv.width=AN;cv.height=AL;
 var g=cv.getContext('2d');
 g.fillStyle=bg||'#101a2be0';g.fillRect(0,0,AN,AL);
 g.strokeStyle=fg||'#ffe066';g.lineWidth=7;g.strokeRect(4,4,AN-8,AL-8);
 var l=(txt||'').toUpperCase(),size=58;
 function fuente(n){return '900 '+n+'px system-ui,sans-serif'}
 g.font=fuente(size);g.textAlign='center';g.textBaseline='middle';
 var anchoTexto=g.measureText(l).width;
 while(anchoTexto>AN-46&&size>14){size-=2;g.font=fuente(size);anchoTexto=g.measureText(l).width}
 g.fillStyle='#ffffff';
 g.fillText(l,AN/2,AL/2+2);
 var tex=new THREE.CanvasTexture(cv);
 tex.userData={texto:l,fuente:size,ancho:Math.round(anchoTexto),cabe:anchoTexto<=AN-46};
 return tex;
}

/* ============================== PERSONAJES ================================ */
/* Cada amigo con su color y su forma: Pablo pingüino azul, Uniqua hormiga
   rosa, Tyrone alce rojo, Tasha hipopótamo amarilla, Austin canguro morado.
   Todos miran hacia +z, así que basta rotation.y=atan2(dx,dz). */
var DEF={
 pablo:{n:'Pablo',color:0x2f6fd0,color2:0x1f4fa0,piel:0xf6c445,linea:'¡Al abordaje! Soy Pablo, el pingüino capitán.'},
 uniqua:{n:'Uniqua',color:0xe86aa8,color2:0xc74d8b,piel:0xf5a7c8,linea:'Soy Uniqua. Yo cuento los escalones: uno, dos, tres.'},
 tyrone:{n:'Tyrone',color:0xd9632a,color2:0xb34c1c,piel:0xf0a06a,linea:'Tyrone al habla: sin las cinco pistas no hay tesoro.'},
 tasha:{n:'Tasha',color:0xf2c230,color2:0xd0a01a,piel:0xf7d97a,linea:'Tasha dice: la X está en la isla del arenero.'},
 austin:{n:'Austin',color:0x8a5ec8,color2:0x6d47a5,piel:0xb08ee0,linea:'Austin: yo vi brillar algo entre la arena.'}
};
var ORDEN=['pablo','uniqua','tyrone','tasha','austin'];
var VOZ={pablo:520,uniqua:660,tyrone:420,tasha:740,austin:600};

function mallaPablo(){
 var g=new THREE.Group(),D=DEF.pablo;
 var cuerpo=caja(g,.78,.95,.58,D.color,0,1.0,0);
 caja(g,.5,.62,.06,0xffffff,0,1.02,.30);          /* panza */
 var cabeza=esfera(g,.40,D.color,0,1.72,0,12);
 cono(g,.13,.30,D.piel,0,1.60,.40);                /* pico */
 esfera(g,.10,0xffffff,-.16,1.82,.30,8);esfera(g,.10,0xffffff,.16,1.82,.30,8);
 esfera(g,.045,0x10233f,-.16,1.82,.38,6);esfera(g,.045,0x10233f,.16,1.82,.38,6);
 cil(g,.30,.30,.10,0xd93a2c,0,2.10,0,12);          /* gorra con hélice */
 caja(g,.34,.03,.05,0xf6c445,0,2.18,0);
 caja(g,.05,.14,.05,0x8a8a8a,0,2.02,.16);
 caja(g,.10,.30,.06,0xd93a2c,-.22,1.42,.22);       /* moño */
 var brazoI=caja(g,.14,.52,.16,D.color2,-.46,1.05,0),brazoD=caja(g,.14,.52,.16,D.color2,.46,1.05,0);
 var pI=caja(g,.22,.14,.30,D.piel,-.20,.12,.06),pD=caja(g,.22,.14,.30,D.piel,.20,.12,.06);
 return {g:g,cabeza:cabeza,brazos:[brazoI,brazoD],piernas:[pI,pD],alto:2.3};
}
function mallaUniqua(){
 var g=new THREE.Group(),D=DEF.uniqua;
 var cuerpo=caja(g,.70,.92,.52,D.color,0,.98,0);
 esfera(g,.10,D.color2,-.18,1.10,.28,8);esfera(g,.08,D.color2,.16,.88,.28,8);
 esfera(g,.07,D.color2,0,1.28,.27,8);
 var cabeza=esfera(g,.36,D.piel,0,1.68,0,12);
 cil(g,.03,.03,.34,D.color2,-.12,2.02,0,6);esfera(g,.07,D.color2,-.14,2.20,0,8);
 cil(g,.03,.03,.34,D.color2,.12,2.02,0,6);esfera(g,.07,D.color2,.14,2.20,0,8);
 esfera(g,.11,0xffffff,-.13,1.74,.28,8);esfera(g,.11,0xffffff,.13,1.74,.28,8);
 esfera(g,.05,0x10233f,-.13,1.74,.36,6);esfera(g,.05,0x10233f,.13,1.74,.36,6);
 caja(g,.20,.05,.06,0xc74d8b,0,1.55,.33);          /* boca */
 var brazoI=caja(g,.12,.44,.14,D.color2,-.42,1.05,0),brazoD=caja(g,.12,.44,.14,D.color2,.42,1.05,0);
 var pI=caja(g,.16,.42,.18,D.color2,-.16,.22,0),pD=caja(g,.16,.42,.18,D.color2,.16,.22,0);
 return {g:g,cabeza:cabeza,brazos:[brazoI,brazoD],piernas:[pI,pD],alto:2.3};
}
function mallaTyrone(){
 var g=new THREE.Group(),D=DEF.tyrone;
 var cuerpo=caja(g,.82,.95,.60,D.color,0,1.0,0);
 caja(g,.44,.55,.06,D.piel,0,1.02,.31);
 var cabeza=caja(g,.56,.52,.56,D.color,0,1.72,0);
 caja(g,.34,.24,.30,D.piel,0,1.60,.34);            /* hocico */
 caja(g,.14,.10,.10,0x1a1a1a,0,1.60,.50);
 esfera(g,.09,0xffffff,-.15,1.80,.28,8);esfera(g,.09,0xffffff,.15,1.80,.28,8);
 esfera(g,.04,0x10233f,-.15,1.80,.35,6);esfera(g,.04,0x10233f,.15,1.80,.35,6);
 /* astas grandes, la seña de Tyrone */
 cil(g,.05,.05,.34,0x8a5a2b,-.20,2.10,0,6);cil(g,.05,.05,.34,0x8a5a2b,.20,2.10,0,6);
 caja(g,.30,.06,.06,0x8a5a2b,-.30,2.28,0);caja(g,.30,.06,.06,0x8a5a2b,.30,2.28,0);
 caja(g,.06,.18,.06,0x8a5a2b,-.44,2.36,0);caja(g,.06,.18,.06,0x8a5a2b,.44,2.36,0);
 var brazoI=caja(g,.14,.50,.16,D.color2,-.48,1.05,0),brazoD=caja(g,.14,.50,.16,D.color2,.48,1.05,0);
 var pI=caja(g,.20,.30,.26,0x7a4a22,-.18,.18,0),pD=caja(g,.20,.30,.26,0x7a4a22,.18,.18,0);
 return {g:g,cabeza:cabeza,brazos:[brazoI,brazoD],piernas:[pI,pD],alto:2.5};
}
function mallaTasha(){
 var g=new THREE.Group(),D=DEF.tasha;
 var cuerpo=caja(g,.86,.92,.64,D.color,0,.98,0);
 caja(g,.92,.40,.68,0x9b59c9,0,.66,0);             /* vestido morado */
 caja(g,.50,.52,.06,D.piel,0,1.02,.33);
 var cabeza=caja(g,.62,.54,.62,D.color,0,1.70,0);
 caja(g,.44,.26,.28,D.piel,0,1.58,.40);            /* hocico ancho */
 esfera(g,.04,0x8a6a1a,-.10,1.62,.55,6);esfera(g,.04,0x8a6a1a,.10,1.62,.55,6);
 esfera(g,.10,0xffffff,-.18,1.80,.31,8);esfera(g,.10,0xffffff,.18,1.80,.31,8);
 esfera(g,.045,0x10233f,-.18,1.80,.39,6);esfera(g,.045,0x10233f,.18,1.80,.39,6);
 esfera(g,.07,D.color2,-.28,1.94,0,6);esfera(g,.07,D.color2,.28,1.94,0,6);   /* orejas */
 caja(g,.26,.12,.10,0x9b59c9,0,2.02,.10);          /* moño morado */
 var brazoI=caja(g,.14,.46,.16,D.color2,-.50,1.02,0),brazoD=caja(g,.14,.46,.16,D.color2,.50,1.02,0);
 var pI=caja(g,.20,.28,.24,D.color2,-.20,.16,0),pD=caja(g,.20,.28,.24,D.color2,.20,.16,0);
 return {g:g,cabeza:cabeza,brazos:[brazoI,brazoD],piernas:[pI,pD],alto:2.3};
}
function mallaAustin(){
 var g=new THREE.Group(),D=DEF.austin;
 var cuerpo=caja(g,.74,.92,.56,D.color,0,.98,0);
 caja(g,.42,.55,.06,0xe8dcf6,0,1.0,.30);
 var cabeza=caja(g,.52,.46,.50,D.color,0,1.70,0);
 caja(g,.30,.18,.20,D.piel,0,1.62,.32);
 /* orejas largas de canguro */
 cil(g,.06,.06,.34,D.color,-.16,2.02,0,6);cil(g,.06,.06,.34,D.color,.16,2.02,0,6);
 caja(g,.16,.10,.06,D.piel,-.16,2.22,0);caja(g,.16,.10,.06,D.piel,.16,2.22,0);
 esfera(g,.09,0xffffff,-.14,1.76,.26,8);esfera(g,.09,0xffffff,.14,1.76,.26,8);
 esfera(g,.04,0x10233f,-.14,1.76,.33,6);esfera(g,.04,0x10233f,.14,1.76,.33,6);
 caja(g,.08,.08,.08,0x1a1a1a,0,1.62,.42);
 /* pies largos y cola */
 var pI=caja(g,.18,.14,.44,D.color2,-.18,.12,.06),pD=caja(g,.18,.14,.44,D.color2,.18,.12,.06);
 var cola=caja(g,.16,.16,.52,D.color2,0,.70,-.42);
 var brazoI=caja(g,.13,.42,.15,D.color2,-.42,1.02,0),brazoD=caja(g,.13,.42,.15,D.color2,.42,1.02,0);
 return {g:g,cabeza:cabeza,brazos:[brazoI,brazoD],piernas:[pI,pD],alto:2.4};
}
var MALLAS={pablo:mallaPablo,uniqua:mallaUniqua,tyrone:mallaTyrone,tasha:mallaTasha,austin:mallaAustin};

/* burbuja de texto sobre la cabeza (sprite de canvas) */
function hacerBurbuja(txt){
 var cv=document.createElement('canvas');cv.width=512;cv.height=128;
 var g=cv.getContext('2d');
 g.fillStyle='#ffffff';g.strokeStyle='#1d3a6b';g.lineWidth=8;
 g.beginPath();
 if(g.roundRect)g.roundRect(6,6,500,96,26);else g.rect(6,6,500,96);
 g.fill();g.stroke();
 g.beginPath();g.moveTo(230,102);g.lineTo(256,128);g.lineTo(282,102);g.closePath();g.fill();
 g.strokeStyle='#1d3a6b';g.beginPath();g.moveTo(230,102);g.lineTo(256,128);g.lineTo(282,102);g.stroke();
 g.fillStyle='#10233f';g.textAlign='center';g.textBaseline='middle';
 var l=txt||'',fsB=34;
 /* la frase se mide y se encoge hasta caber entera en la burbuja */
 do{g.font='800 '+fsB+'px system-ui,sans-serif'}while(g.measureText(l).width>470&&fsB>14&&(fsB--));
 g.fillText(l,256,54);
 var tex=new THREE.CanvasTexture(cv);
 var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false,fog:false}));
 sp.scale.set(2.4,0.6,1);sp.visible=false;
 return sp;
}

/* ================================ ESTADO ================================= */
var TOTAL=360;   /* seis minutos de tarde */
var RT={listo:false,grupo:null,fase:'menu',tiempo:TOTAL,animo:100,nPistas:0,pistas:{},
 maderas:6,limonadas:3,mapaT:0,cavado:false,avisoT:0,chars:[],crabs:[],remolinos:[],
 burbujas:[],tablasPuestas:0,botsPark:0,ultimoT:0,mano:null,cofre:null,ganado:false,
 bloqueado:false,dronCd:0,dronMun:12,ayudaT:0};

function mundoActual(){try{return (win.__w&&win.__w.WORLD)||''}catch(e){return ''}}
function me(){try{return win.__w&&win.__w.me}catch(e){return null}}

/* -------------------------------- HUD ------------------------------------ */
function crearHud(){
 if(document.getElementById('byHud'))return;
 var d=document.createElement('div');d.id='byHud';
 d.style.cssText='position:fixed;left:50%;transform:translateX(-50%);top:calc(max(8px,env(safe-area-inset-top)) + 74px);'+
  'z-index:5;background:#10233fd9;color:#fff;padding:5px 12px;border-radius:12px;font:800 12px system-ui,sans-serif;'+
  'border:2px solid #ffffff44;white-space:nowrap;pointer-events:none;text-shadow:0 1px 2px #000;display:none';
 d.textContent='Pistas 0/5 · Tablas 6 · 6:00 · Lim 3';
 document.body.appendChild(d);
 var m=document.createElement('div');m.id='byMsg';
 m.style.cssText='position:fixed;left:50%;transform:translateX(-50%);top:31%;max-width:84vw;text-align:center;'+
  'z-index:6;background:#10233fee;color:#fff;padding:9px 15px;border-radius:12px;font:800 14px system-ui,sans-serif;'+
  'border:2px solid #ffe06688;opacity:0;transition:opacity .3s;pointer-events:none';
 document.body.appendChild(m);
}
function aviso(txt,ms){
 var m=document.getElementById('byMsg');if(!m)return;
 m.textContent=txt;m.style.opacity='1';RT.avisoT=(ms||1800)/1000;
}
function pintarHud(){
 var d=document.getElementById('byHud');if(!d)return;
 var t=Math.max(0,Math.ceil(RT.tiempo));
 var mm=Math.floor(t/60),ss=t%60;
 d.textContent='Pistas '+RT.nPistas+'/5 · Tablas '+RT.maderas+' · '+(mm+':'+(ss<10?'0':'')+ss)+
  ' · Lim '+RT.limonadas;
 d.style.borderColor=RT.tiempo<45?'#ff6b6b':'#ffffff44';
}
function limpiarHud(){
 var ids=['byHud','byMsg','byMapa','byFin','byTitulo'];
 for(var i=0;i<ids.length;i++){var e=document.getElementById(ids[i]);if(e&&e.parentNode)e.parentNode.removeChild(e)}
}

/* ------- barra de 5 huecos arriba a la izquierda (fuera de los pulgares) --
   En el telefono los pulgares viven abajo: el izquierdo en el joystick
   (18..150 x 600..732 en 360x800) y el derecho en el salto (262..340 x
   650..728). La barra del motor va abajo al centro y ahi estorba, asi que en
   este mundo se sube arriba a la izquierda, debajo de la placa del jugador,
   con las cinco casillas a 44 px (minimo tactil). Al salir se devuelve todo. */
var BARRA_ANT=null,RT_uiT=0;
function barraArriba(){
 var bar=document.getElementById('bar');if(!bar)return;
 if(!BARRA_ANT)BARRA_ANT={css:bar.getAttribute('style')||''};
 var base=8;
 try{ /* debajo de la placa del jugador; su texto puede ocupar dos o tres
        lineas segun el nombre, asi que se mide de verdad */
  var hs=[document.getElementById('hud'),document.getElementById('me')];
  for(var k=0;k<hs.length;k++){var h0=hs[k];if(!h0)continue;
   var rb0=h0.getBoundingClientRect();
   if(rb0.width<2)continue;
   base=Math.max(base,rb0.bottom,h0.scrollTop+rb0.top+h0.scrollHeight);
  }
 }catch(e){}
 base=Math.min(Math.max(base+6,66),200);
 if(bar.getAttribute('data-byTop')!==String(base)){
  /* el motor fija la barra abajo con !important en pantallas <=520px
     (#barraFix), asi que aqui hace falta !important en linea para subirla */
  bar.style.left='8px';bar.style.right='auto';bar.style.transform='none';
  bar.style.setProperty('top',Math.round(base)+'px','important');
  bar.style.setProperty('bottom','auto','important');
  bar.setAttribute('data-by','1');bar.setAttribute('data-byTop',String(base));
 }
 var W=win.__w,hot=(W&&W.me&&W.me.hot)||[];
 var bs=bar.querySelectorAll('button'),i;
 for(i=0;i<bs.length;i++){
  var el=bs[i],vacio=(i>4)||!(hot[i]|0);
  if(vacio){if(el.style.display!=='none')el.style.display='none'}
  else{
   if(el.style.display==='none')el.style.display='';
   if(el.getAttribute('data-by')!=='1'){
    el.style.width='44px';el.style.height='44px';el.setAttribute('data-by','1');
   }
   if(el.getAttribute('data-byTap')!=='1'){
    el.setAttribute('data-byTap','1');
    el.addEventListener('click',function(){try{if(RT.fase==='juego')usarSeleccion()}catch(_){}});
   }
  }
 }
 var h=document.getElementById('byHud');
 if(h){var rb=bar.getBoundingClientRect(),t=Math.round(rb.bottom+6)+'px';
  if(h.style.top!==t)h.style.top=t}
}
function barraAbajo(){
 var bar=document.getElementById('bar');
 if(bar){
  if(BARRA_ANT)bar.setAttribute('style',BARRA_ANT.css);
  else{bar.style.left='';bar.style.right='';bar.style.top='';bar.style.bottom='';bar.style.transform=''}
  bar.removeAttribute('data-by');bar.removeAttribute('data-byTop');
  var bs=bar.querySelectorAll('button');
  for(var i=0;i<bs.length;i++){bs[i].style.display='';bs[i].style.width='';bs[i].style.height='';bs[i].removeAttribute('data-by')}
 }
 BARRA_ANT=null;
}

/* ------------------------------ ESCENA ----------------------------------- */
function crearEscena(){
 var W=win.__w;if(!W||!W.camera||!W.camera.parent)return false;
 RT.grupo=new THREE.Group();W.camera.parent.add(RT.grupo);
 var i;

 /* los cinco amigos, cada uno junto a su casa */
 RT.chars=[];
 for(i=0;i<ORDEN.length;i++){
  var id=ORDEN[i],def=DEF[id],m=MALLAS[id]();
  var casa=LUG[id];
  var px=casa.x+(casa.x<160?7:-7),pz=casa.z+(casa.z<150?7:-6);
  var a={id:id,nombre:def.n,color:def.color,g:m.g,piernas:m.piernas,brazos:m.brazos,cabeza:m.cabeza,
   alto:m.alto,x:px,z:pz,y:sueloY(px,pz),fase:Math.random()*6.28,vx:0,vz:0,estado:'pasea',
   casa:casa,espera:1+Math.random()*2,tx:px,tz:pz,dicho:false,bb:hacerBurbuja(def.linea)};
  a.bb.position.set(0,a.alto+.62,0);m.g.add(a.bb);
  m.g.position.set(a.x,a.y,a.z);
  RT.grupo.add(m.g);
  RT.chars.push(a);
 }

 /* el cofre del tesoro, escondido bajo la arena hasta que se cave */
 var cf=new THREE.Group();
 var c1=caja(cf,1.6,1.0,1.1,0x8a5a2b,0,.5,0);
 caja(cf,1.7,.25,1.2,0xf2c230,0,1.05,0);
 caja(cf,1.72,.12,1.22,0xfff2a8,0,.55,0);
 var cofre={g:cf,x:XMARCA.x,y:XMARCA.y,z:XMARCA.z,visible:false};
 cf.position.set(XMARCA.x,XMARCA.y-1.2,XMARCA.z);cf.visible=false;
 RT.grupo.add(cf);RT.cofre=cofre;

 /* cangrejos del arenero (propios, no del motor) */
 RT.crabs=[];
 for(i=0;i<4;i++){
  var ang=i*1.6+.4,r=11+ (i%2)*2.5;
  var cx=ISLA.x+Math.cos(ang)*r,cz=ISLA.z+Math.sin(ang)*r;
  var g=new THREE.Group();
  caja(g,.62,.30,.46,0xe2552f,0,.22,0);
  caja(g,.16,.16,.16,0xf27a4a,-.24,.42,.14);caja(g,.16,.16,.16,0xf27a4a,.24,.42,.14);
  esfera(g,.05,0x10233f,-.12,.30,.24,6);esfera(g,.05,0x10233f,.12,.30,.24,6);
  for(var k2=0;k2<3;k2++){caja(g,.06,.06,.22,0xc9482a,-.34,.14,-.14+k2*.16);caja(g,.06,.06,.22,0xc9482a,.34,.14,-.14+k2*.16)}
  var cy=sueloY(cx,cz);
  g.position.set(cx,cy,cz);RT.grupo.add(g);
  RT.crabs.push({id:i,nombre:'Cangrejo '+(i+1),g:g,x:cx,z:cz,y:cy,vivo:true,hp:1,
   ang:Math.random()*6.28,cd:1+Math.random()*2,asustado:0});
 }

 /* remolinos de arena (peligros del dron) */
 RT.remolinos=[];
 for(i=0;i<3;i++){
  var a2=i*2.1+.8,r2=12+(i%2)*3;
  var rx=ISLA.x+Math.cos(a2)*r2,rz=ISLA.z+Math.sin(a2)*r2;
  var gg=new THREE.Group();
  for(var k3=0;k3<4;k3++){
   var cono1=cono(gg,.55-k3*.1,1.1,0xe8c98a,0,.6+k3*.7,0,10);
   cono1.rotation.y=k3;
  }
  var ry=sueloY(rx,rz);
  gg.position.set(rx,ry,rz);RT.grupo.add(gg);
  RT.remolinos.push({g:gg,x:rx,z:rz,y:ry,ang:a2,r:r2,base:r2,fase:Math.random()*6.28});
 }

 /* cartel del patio y del barco (texto propio del mundo) */
 var texP=textoTextura('PATIO DE LOS BACKYARDIGANS','#10233fee','#ffe066');
 RT.texP=texP;
 cartelDoble(RT.grupo,texP,6.0,1.31,160,sueloY(160,124)+5.2,124.5);
 var p1=caja(RT.grupo,.2,5.4,.2,0x6b4a2a,155.6,sueloY(160,124)+2.7,124.5);
 var p2=caja(RT.grupo,.2,5.4,.2,0x6b4a2a,164.4,sueloY(160,124)+2.7,124.5);

 var texI=textoTextura('LA ISLA DEL TESORO','#1d3a6bee','#f2c230');
 RT.texI=texI;
 cartelDoble(RT.grupo,texI,5.4,1.18,ISLA.x,sueloY(ISLA.x,ISLA.z)+4.6,ISLA.z+2);
 var q1=caja(RT.grupo,.16,4.4,.16,0x6b4a2a,ISLA.x-2.6,sueloY(ISLA.x,ISLA.z+2)+2.2,ISLA.z+2);
 var q2=caja(RT.grupo,.16,4.4,.16,0x6b4a2a,ISLA.x+2.6,sueloY(ISLA.x,ISLA.z+2)+2.2,ISLA.z+2);

 /* X pintada en el suelo de la isla */
 var xg=new THREE.Group();
 caja(xg,2.4,.12,.34,0xd93a2c,0,0,0);caja(xg,2.4,.12,.34,0xd93a2c,0,0,0).rotation.y=Math.PI/2;
 xg.rotation.y=Math.PI/4;xg.position.set(XMARCA.x,XMARCA.y+.1,XMARCA.z);
 RT.grupo.add(xg);RT.xg=xg;
 return true;
}

/* --------------------------- movimiento de amigos ------------------------- */
function moverAmigo(a,dt,t){
 var W=win.__w;if(!W)return;
 var d=Math.hypot(W.me.x-a.x,W.me.z-a.z);
 a.espera-=dt;
 if(a.espera<=0){
  a.espera=2.5+Math.random()*3.5;
  if(Math.random()<0.65){
   var ang=Math.random()*6.283,rr=2+Math.random()*7;
   a.tx=clamp(a.casa.x+Math.cos(ang)*rr,ARENA.x0-8,ARENA.x1+8);
   a.tz=clamp(a.casa.z+Math.sin(ang)*rr,PATIO.z0+3,PATIO.z1-3);
  }else{a.tx=a.x;a.tz=a.z}
 }
 var dx=a.tx-a.x,dz=a.tz-a.z,dd=Math.hypot(dx,dz);
 if(dd>0.6){
  var sp=1.5;
  a.x+=dx/dd*sp*dt;a.z+=dz/dd*sp*dt;
  a.g.rotation.y=Math.atan2(dx,dz);
  a.fase+=dt*7;
  if(a.piernas)for(var i=0;i<a.piernas.length;i++)a.piernas[i].rotation.x=Math.sin(a.fase+(i?Math.PI:0))*0.6;
  if(a.brazos)for(var j=0;j<a.brazos.length;j++)a.brazos[j].rotation.x=Math.sin(a.fase+(j?Math.PI:0))*0.45;
 }else{
  a.fase+=dt*1.6;
  if(a.piernas)for(var k=0;k<a.piernas.length;k++)a.piernas[k].rotation.x*=0.85;
  if(a.brazos)for(var m2=0;m2<a.brazos.length;m2++)a.brazos[m2].rotation.x*=0.85;
  if(d<9)a.g.rotation.y=Math.atan2(W.me.x-a.x,W.me.z-a.z);
 }
 a.y=sueloY(a.x,a.z);
 a.g.position.set(a.x,a.y+Math.sin(a.fase*1.4)*0.03,a.z);
 if(a.cabeza)a.cabeza.rotation.y=Math.sin(a.fase*0.5)*0.25;
}
function hablarCon(id){
 var W=win.__w,me=W&&W.me;if(!me)return false;
 var a=null,i;
 if(id){for(i=0;i<RT.chars.length;i++)if(RT.chars[i].id===id){a=RT.chars[i];break}}
 else{ /* sin id: el amigo mas cercano, para que "Hablar" hable con quien tienes al lado */
  var md=1e9;
  for(i=0;i<RT.chars.length;i++){var q=RT.chars[i],dq=Math.hypot(me.x-q.x,me.z-q.z);
   if(dq<md){md=dq;a=q}}
 }
 if(!a)return false;
 var d=Math.hypot(me.x-a.x,me.z-a.z);
 if(d>6){aviso('Acércate a '+a.nombre+' para hablarle',1400);return false}
 pitido(VOZ[a.id]||600,.1);
 if(RT.pistas[a.id]){mostrarBurbuja(a,'Ya te di mi pista. ¡A cavar en la X!');aviso(a.nombre+': ya te dio su pista',1600);return false}
 RT.pistas[a.id]=1;RT.nPistas++;
 mostrarBurbuja(a,DEF[a.id].linea);
 aviso('¡Pista de '+a.nombre+'! Mapa '+RT.nPistas+'/5',2400);
 pintarHud();
 if(RT.nPistas>=5)setTimeout(function(){aviso('¡Mapa completo! Ve a la isla y cava en la X',3000)},2500);
 return true;
}
function mostrarBurbuja(a,txt){
 if(!a.bb)return;
 try{
  if(txt&&a.bb.material&&a.bb.material.map){
   var cv=a.bb.material.map.image;
   var g=cv.getContext('2d');
   g.clearRect(0,0,cv.width,cv.height);
   g.fillStyle='#ffffff';g.strokeStyle='#1d3a6b';g.lineWidth=8;
   g.beginPath();if(g.roundRect)g.roundRect(6,6,500,96,26);else g.rect(6,6,500,96);
   g.fill();g.stroke();
   g.beginPath();g.moveTo(230,102);g.lineTo(256,128);g.lineTo(282,102);g.closePath();g.fill();g.stroke();
   g.fillStyle='#10233f';g.textAlign='center';g.textBaseline='middle';
   var l=txt,fsC=34;
   do{g.font='800 '+fsC+'px system-ui,sans-serif'}while(g.measureText(l).width>470&&fsC>14&&(fsC--));
   g.fillText(l,256,54);
   a.bb.material.map.needsUpdate=true;
  }
  a.bb.visible=true;a.bbT=3.6;
 }catch(e){}
}
function pitido(f,dur){
 try{
  if(!win.AudioContext&&!win.webkitAudioContext)return;
  var AC=win.AudioContext||win.webkitAudioContext;
  if(!RT.ac)RT.ac=new AC();
  var ac=RT.ac;if(ac.state==='suspended')ac.resume();
  var o=ac.createOscillator(),g=ac.createGain();
  o.frequency.value=f;o.type='sine';o.connect(g);g.connect(ac.destination);
  g.gain.setValueAtTime(.06,ac.currentTime);
  g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+(dur||.1));
  o.start();o.stop(ac.currentTime+(dur||.1));
 }catch(e){}
}

/* ------------------------------ mapa del mundo ---------------------------- */
function dibujarMapa(){
 var cv=document.getElementById('byMapaCv');if(!cv)return;
 var g=cv.getContext('2d'),W=cv.width,Hh=cv.height;
 g.clearRect(0,0,W,Hh);
 g.fillStyle='#123a22';g.fillRect(0,0,W,Hh);
 /* el patio */
 var esc=W/(PATIO.x1-PATIO.x0+8);
 function px(x){return (x-PATIO.x0+4)*esc}
 function pz(z){return (z-PATIO.z0+4)*esc}
 g.fillStyle='#4a9a4a';g.fillRect(px(PATIO.x0),pz(PATIO.z0),(PATIO.x1-PATIO.x0)*esc,(PATIO.z1-PATIO.z0)*esc);
 g.strokeStyle='#c9a24a';g.lineWidth=4;g.strokeRect(px(PATIO.x0),pz(PATIO.z0),(PATIO.x1-PATIO.x0)*esc,(PATIO.z1-PATIO.z0)*esc);
 /* arenero */
 g.fillStyle='#e8d6a0';g.fillRect(px(ARENA.x0),pz(ARENA.z0),(ARENA.x1-ARENA.x0)*esc,(ARENA.z1-ARENA.z0)*esc);
 /* foso e isla */
 g.fillStyle='#3f8fd0';g.beginPath();g.arc(px(ISLA.x),pz(ISLA.z),FOSO.r1*esc,0,6.3);g.fill();
 g.fillStyle='#e8d6a0';g.beginPath();g.arc(px(ISLA.x),pz(ISLA.z),FOSO.r0*esc,0,6.3);g.fill();
 /* barco */
 g.fillStyle='#8a5a2b';g.fillRect(px(LUG.barco.x-6),pz(LUG.barco.z-2),12*esc,4*esc);
 /* los amigos */
 for(var i=0;i<RT.chars.length;i++){
  var a=RT.chars[i];
  g.fillStyle='#'+('000000'+a.color.toString(16)).slice(-6);
  g.beginPath();g.arc(px(a.x),pz(a.z),5,0,6.3);g.fill();
  g.strokeStyle=RT.pistas[a.id]?'#3c3':'#fff';g.lineWidth=2;g.stroke();
 }
 /* la X, solo si el mapa está completo */
 if(RT.nPistas>=5){
  g.strokeStyle='#e8302a';g.lineWidth=5;
  g.beginPath();g.moveTo(px(XMARCA.x)-9,pz(XMARCA.z)-9);g.lineTo(px(XMARCA.x)+9,pz(XMARCA.z)+9);
  g.moveTo(px(XMARCA.x)+9,pz(XMARCA.z)-9);g.lineTo(px(XMARCA.x)-9,pz(XMARCA.z)+9);g.stroke();
 }else{
  g.fillStyle='#ffffffcc';g.font='700 12px system-ui';g.textAlign='center';
  g.fillText('la X aparece con las 5 pistas',W/2,Hh-8);
 }
 /* tú */
 var me2=me();
 if(me2){
  g.save();g.translate(px(me2.x),pz(me2.z));g.rotate(-me2.yaw);
  g.fillStyle='#fff';g.beginPath();g.moveTo(0,-9);g.lineTo(6,7);g.lineTo(0,3);g.lineTo(-6,7);g.closePath();g.fill();
  g.strokeStyle='#10233f';g.lineWidth=2;g.stroke();g.restore();
 }
 g.strokeStyle='#ffe066';g.lineWidth=4;g.strokeRect(2,2,W-4,Hh-4);
}
function usarMapa(){
 if(!document.getElementById('byMapa'))crearMapa();
 var d=document.getElementById('byMapa');
 d.style.display='flex';RT.mapaT=9;
 dibujarMapa();
 aviso(RT.nPistas>=5?'Mapa completo: la X está en la isla':'Mapa: te faltan '+(5-RT.nPistas)+' pistas',2000);
 pitido(880,.08);
 return true;
}
function crearMapa(){
 var d=document.createElement('div');d.id='byMapa';
 d.style.cssText='position:fixed;inset:0;z-index:9;display:none;align-items:center;justify-content:center;background:#0008';
 var box=document.createElement('div');
 box.style.cssText='background:#10233fee;border:3px solid #ffe066;border-radius:14px;padding:10px;text-align:center;font:800 13px system-ui';
 var t=document.createElement('div');t.textContent='MAPA DE LA AVENTURA';t.style.cssText='color:#ffe066;margin-bottom:8px';
 box.appendChild(t);
 var cv=document.createElement('canvas');cv.id='byMapaCv';cv.width=300;cv.height=280;
 cv.style.cssText='display:block;border-radius:8px;width:min(74vw,300px);height:auto';
 box.appendChild(cv);
 var b=document.createElement('button');b.id='byMapaCerrar';b.textContent='CERRAR';
 b.style.cssText='margin-top:8px;padding:10px 18px;border-radius:10px;border:3px solid #fff;background:#2f8f4a;'+
  'color:#fff;font:800 14px system-ui;touch-action:manipulation';
 b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();d.style.display='none';RT.mapaT=0});
 box.appendChild(b);
 d.appendChild(box);
 d.addEventListener('pointerdown',function(e){e.stopPropagation()});
 document.body.appendChild(d);
}

/* ------------------------------- acciones -------------------------------- */
function cavar(){
 var W=win.__w,me2=W&&W.me;if(!me2)return false;
 if(RT.cavado){aviso('El tesoro ya es tuyo',1500);return false}
 var d=Math.hypot(me2.x-XMARCA.x,me2.z-XMARCA.z);
 if(d>4.5){aviso('Aquí no hay nada enterrado: busca la X en la isla',1800);return false}
 if(RT.nPistas<5){aviso('Faltan pistas: '+RT.nPistas+' de 5',1800);pitido(220,.12);return false}
 RT.cavado=true;
 if(RT.cofre){RT.cofre.g.visible=true;RT.cofre.g.position.set(XMARCA.x,XMARCA.y-0.2,XMARCA.z)}
 aviso('¡Tesoro de los Backyardigans!',2600);
 pitido(660,.12);setTimeout(function(){pitido(880,.14)},120);setTimeout(function(){pitido(1180,.18)},260);
 victoria();
 return true;
}
function ponerTabla(){
 var W=win.__w,me2=W&&W.me;if(!me2)return false;
 if(RT.maderas<=0){aviso('No quedan tablas: recoge en la pila del rincón',1800);return false}
 var fx=-Math.sin(me2.yaw),fz=-Math.cos(me2.yaw);
 var bx=Math.floor(me2.x+fx*2.2),bz=Math.floor(me2.z+fz*2.2);
 var by=null,y;
 for(y=Math.floor(me2.y+2);y>=1;y--){
  var t=W.get(bx,y,bz)|0;
  if(t!==0&&t!==B.AGUA){by=y+1;break}
 }
 if(by===null)by=Math.floor(me2.y);
 if(by>=SY-1){aviso('Aquí no cabe la tabla',1200);return false}
 var puestas=0,i;
 for(i=0;i<2;i++){
  var X=bx+Math.round(fx*i),Z=bz+Math.round(fz*i);
  if((W.get(X,by,Z)|0)===0||(W.get(X,by,Z)|0)===B.AGUA){
   if(W.setBlock(X,by,Z,B.TABLON))puestas++;
  }
 }
 if(!puestas){aviso('Ya hay algo puesto ahí',1200);return false}
 RT.maderas--;RT.tablasPuestas+=puestas;
 aviso('Tabla puesta ('+puestas+' bloques) · quedan '+RT.maderas,1600);
 pitido(420,.09);pintarHud();
 return true;
}
function beberLimonada(){
 if(RT.limonadas<=0){aviso('No queda limonada',1400);return false}
 if(RT.animo>=100){aviso('Ya estás a tope de ánimo',1400);return false}
 RT.limonadas--;RT.animo=Math.min(100,RT.animo+35);
 aviso('¡Limonada! Ánimo '+Math.round(RT.animo),1600);
 pitido(980,.1);pintarHud();
 return true;
}
function usarSeleccion(){
 var W=win.__w;if(!W||!W.me)return false;
 var t=W.me.hot[W.me.slot]|0;
 if(t===ID_HABLAR)return hablarCon(null);
 if(t===ID_MAPA)return usarMapa();
 if(t===ID_PALA)return cavar();
 if(t===ID_TABLA)return ponerTabla();
 if(t===ID_LIMONADA)return beberLimonada();
 return false;
}

/* --------------------------- pantallas de final --------------------------- */
function pantallaFin(gano){
 var viejo=document.getElementById('byFin');if(viejo&&viejo.parentNode)viejo.parentNode.removeChild(viejo);
 var d=document.createElement('div');d.id='byFin';
 d.style.cssText='position:fixed;inset:0;z-index:12;display:flex;flex-direction:column;align-items:center;justify-content:center;'+
  'gap:10px;font-family:system-ui,sans-serif;color:#fff;text-align:center;padding:20px;box-sizing:border-box;'+
  (gano?'background:radial-gradient(circle at 50% 40%,#1f6b3ae8,#07160cf7)':'background:#2a1030ee');
 var big=document.createElement('div');
 big.textContent=gano?'¡TESORO!':'SE HIZO DE NOCHE';
 big.style.cssText='font:900 '+(gano?'46px':'34px')+' system-ui;line-height:1.05;'+
  'color:'+(gano?'#ffd54a':'#ff9bd0')+';text-shadow:0 6px 0 #0007';
 d.appendChild(big);
 var t1=document.createElement('div');
 t1.textContent=gano?'Los cinco amigos encontraron el cofre de los piratas':'Los papás llaman a cenar y el tesoro se queda enterrado';
 t1.style.cssText='font:800 16px system-ui;max-width:86vw';
 d.appendChild(t1);
 var t2=document.createElement('div');
 t2.textContent=gano?('Pistas '+RT.nPistas+'/5 · tablas puestas '+RT.tablasPuestas+' · ánimo '+Math.round(RT.animo)):
  ('Pistas '+RT.nPistas+'/5 · tablas puestas '+RT.tablasPuestas);
 t2.style.cssText='font:700 13px system-ui;opacity:.9';
 d.appendChild(t2);
 var jugar=document.createElement('button');jugar.id='byOtra';
 jugar.textContent='VOLVER A JUGAR';
 jugar.style.cssText='margin-top:8px;padding:15px 24px;border-radius:14px;border:4px solid #fff;background:#2f8f4a;'+
  'color:#fff;font:900 18px system-ui;touch-action:manipulation';
 jugar.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();reiniciar()});
 d.appendChild(jugar);
 var sal=document.createElement('button');sal.id='bySalir2';
 sal.textContent='Volver al menú';
 sal.style.cssText='padding:11px 18px;border-radius:12px;border:3px solid #fff8;background:#0006;color:#fff;'+
  'font:800 14px system-ui;touch-action:manipulation';
 sal.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();volverAlMenu()});
 d.appendChild(sal);
 document.body.appendChild(d);
 var h=document.getElementById('byHud');if(h)h.style.display='none';
}
function victoria(){if(RT.fase==='victoria'||RT.fase==='derrota')return;RT.fase='victoria';RT.ganado=true;pantallaFin(true)}
function derrota(motivo){
 if(RT.fase==='victoria'||RT.fase==='derrota')return;
 RT.fase='derrota';pantallaFin(false);
 if(motivo)aviso(motivo,2200);
}
function volverAlMenu(){
 salir();
 try{
  var nm=document.getElementById('nm');
  if(nm){nm.style.display='flex'}
 }catch(e){}
}

/* ---------------------------- bichos y peligros --------------------------- */
function tickCrabs(dt){
 var W=win.__w,me2=W&&W.me,i;
 for(i=0;i<RT.crabs.length;i++){
  var c=RT.crabs[i];if(!c.vivo)continue;
  c.cd-=dt;
  if(c.asustado>0){
   c.asustado-=dt;
   c.x+=Math.cos(c.ang)*3.2*dt;c.z+=Math.sin(c.ang)*3.2*dt;
  }else{
   c.ang+=Math.sin(performance.now()/900+i)*dt*1.6;
   c.x+=Math.cos(c.ang)*0.7*dt;c.z+=Math.sin(c.ang)*0.7*dt;
  }
  c.x=clamp(c.x,ARENA.x0+1,ARENA.x1-1);c.z=clamp(c.z,ARENA.z0+1,ARENA.z1-1);
  var dIsla=Math.hypot(c.x-ISLA.x,c.z-ISLA.z);
  if(dIsla<FOSO.r1+0.4){c.ang+=dt*2}
  c.y=sueloY(c.x,c.z);
  c.g.position.set(c.x,c.y,c.z);
  c.g.rotation.y=-c.ang;
  if(me2&&c.cd<=0&&c.asustado<=0){
   var d=Math.hypot(me2.x-c.x,me2.z-c.z);
   if(d<2.4&&Math.abs(me2.y-c.y)<3){
    c.cd=2.2;RT.animo=Math.max(0,RT.animo-6);
    aviso('¡Un cangrejo te pinzó! Ánimo '+Math.round(RT.animo),1500);
    pitido(300,.08);
    if(RT.animo<=0)derrota('Te quedaste sin ánimo en el arenero');
   }
  }
 }
}
function tickRemolinos(dt){
 var W=win.__w,me2=W&&W.me,i;
 for(i=0;i<RT.remolinos.length;i++){
  var r=RT.remolinos[i];
  r.fase+=dt*1.4;
  r.ang+=dt*0.35;
  var rr=r.base+Math.sin(r.fase*0.6)*2.2;
  r.x=ISLA.x+Math.cos(r.ang)*rr;r.z=ISLA.z+Math.sin(r.ang)*rr;
  r.y=sueloY(r.x,r.z);
  r.g.position.set(r.x,r.y+Math.sin(r.fase*3)*0.12,r.z);
  r.g.rotation.y+=dt*3.4;
  if(me2){
   var d=Math.hypot(me2.x-r.x,me2.z-r.z);
   if(d<3.4){
    RT.animo=Math.max(0,RT.animo-7*dt);
    if(RT.animo<=0)derrota('El remolino de arena te dejó sin ánimo');
   }
  }
 }
}
function tickBurbujas(dt){
 var i;
 for(i=RT.burbujas.length-1;i>=0;i--){
  var b=RT.burbujas[i];
  b.t-=dt;b.y+=dt*2.2;
  if(b.g){b.g.position.set(b.x,b.y,b.z);b.g.scale.setScalar(1+ (1-b.t/1.2)*0.8)}
  if(b.t<=0){try{RT.grupo.remove(b.g)}catch(e){}RT.burbujas.splice(i,1)}
 }
}

/* ------------------------------ bucle del juego --------------------------- */
function paso(dt){
 if(!RT.listo||!RT.grupo)return;
 var W=win.__w;if(!W||!W.me)return;
 var i;
 if(RT.fase==='juego'){
  RT.tiempo-=dt;
  if(RT.tiempo<=0){RT.tiempo=0;derrota('Se hizo de noche: los papás llaman a cenar')}
  tickCrabs(dt);tickRemolinos(dt);
 }
 tickBurbujas(dt);
 for(i=0;i<RT.chars.length;i++){
  var a=RT.chars[i];
  if(RT.fase==='juego')moverAmigo(a,dt);
  if(a.bbT>0){a.bbT-=dt;if(a.bbT<=0&&a.bb)a.bb.visible=false}
 }
 if(RT.xg)RT.xg.rotation.z=0;
 if(RT.cofre&&RT.cofre.g.visible)RT.cofre.g.rotation.y+=dt*0.8;
 if(RT.mapaT>0){RT.mapaT-=dt;if(RT.mapaT<=0){var mm=document.getElementById('byMapa');if(mm)mm.style.display='none'}}
 if(RT.avisoT>0){RT.avisoT-=dt;if(RT.avisoT<=0){var ms=document.getElementById('byMsg');if(ms)ms.style.opacity='0'}}
 /* el panel de jugadores del motor sobra en un mundo de un jugador */
 try{var pl=document.getElementById('plist');if(pl&&pl.style.display!=='none')pl.style.display='none'}catch(e){}
 /* el motor repone sus bots de jugador: aquí se aparcan lejos, sin malla */
 try{
  var Bs=W.bots;
  if(Bs&&Bs.length){
   for(i=0;i<Bs.length;i++){
    var b=Bs[i];
    if(!b.__byPark){b.__byPark=1;RT.botsPark++}
    b.x=-700-i*5;b.z=-700;b.y=20;b.wait=1e12;
    b.job={type:'look',until:1e12,x:b.x,z:b.z};b.rescT=performance.now()+1e12;
    if(b.g){b.g.visible=false;b.g.position.set(b.x,b.y,b.z)}
   }
  }
 }catch(e){}
 pintarHud();
 RT_uiT-=dt;
 if(RT_uiT<=0){RT_uiT=0.4;barraArriba()}
}

/* ============================== ENTRADA/SALIDA =========================== */
function esUI(el){
 try{return !!(el&&el.closest&&el.closest('#bar,#stick,#knob,.pbtn,#byHud,#byMsg,#byMapa,#byFin,#byTitulo,#inv,#chest,#nm,#smenu,#bmenu,#mapov,#bBuild,#invgrid,#verTag'))}catch(e){return false}
}
function enlazarEntrada(){
 if(RT.enlazado)return;RT.enlazado=1;
 /* Toque corto en el mundo = usar la casilla elegida. El motor pone #zone
    encima del lienzo, asi que el toque nunca llega a #gl: se escucha en el
    documento, se descartan los toques sobre la interfaz y los arrastres
    (mirar alrededor no debe disparar la accion). */
 var tap=null;
 document.addEventListener('pointerdown',function(e){
  if(RT.fase!=='juego'){tap=null;return}
  if(esUI(e.target)){tap=null;return}
  tap={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now()};
 },true);
 document.addEventListener('pointerup',function(e){
  if(!tap||e.pointerId!==tap.id)return;
  var dx=e.clientX-tap.x,dy=e.clientY-tap.y,dt=performance.now()-tap.t;
  tap=null;
  if(Math.hypot(dx,dy)>14||dt>450)return;
  if(RT.fase!=='juego'||esUI(e.target))return;
  try{if(usarSeleccion()){e.preventDefault();e.stopPropagation()}}catch(_){}
 },true);
}
function iniciar(){
 if(RT.listo)return false;
 if(!win.__w||!win.THREE)return false;
 if(!win.__w.camera||!win.__w.camera.parent)return false;
 if(mundoActual()!=='backyardigans')return false;
 RT.listo=true;
 try{win.__w.setNoBreak(true)}catch(e){}
 try{var tp=document.getElementById('tip');if(tp)tp.style.opacity='0'}catch(e){}
 setTimeout(function(){try{var tp2=document.getElementById('tip');if(tp2)tp2.style.opacity='0'}catch(e){}},1200);
 crearEscena();crearHud();enlazarEntrada();instalarDron();
 try{win.__w.refreshBar&&win.__w.refreshBar()}catch(e){}
 barraArriba();
 reiniciar();
 aviso('Habla con los cinco amigos y cava en la X antes de que anochezca',3200);
 return true;
}
function reiniciar(){
 RT.fase='juego';RT.tiempo=TOTAL;RT.animo=100;RT.nPistas=0;RT.pistas={};
 RT.maderas=6;RT.limonadas=3;RT.cavado=false;RT.tablasPuestas=0;RT.mapaT=0;RT.ganado=false;
 RT.dronMun=12;
 var fin=document.getElementById('byFin');if(fin&&fin.parentNode)fin.parentNode.removeChild(fin);
 var h=document.getElementById('byHud');if(h)h.style.display='block';
 var i;
 for(i=0;i<RT.chars.length;i++){
  var a=RT.chars[i];
  RT.pistas[a.id]=0;
  a.x=a.casa.x+(a.casa.x<160?7:-7);a.z=a.casa.z+(a.casa.z<150?7:-6);
  a.y=sueloY(a.x,a.z);a.g.position.set(a.x,a.y,a.z);
  if(a.bb)a.bb.visible=false;
 }
 for(i=0;i<RT.crabs.length;i++){RT.crabs[i].vivo=true;RT.crabs[i].hp=1;RT.crabs[i].asustado=0;
  if(RT.crabs[i].g)RT.crabs[i].g.visible=true}
 if(RT.cofre){RT.cofre.g.visible=false;RT.cofre.g.rotation.y=0}
 pintarHud();
 return true;
}
function salir(){
 RT.fase='menu';RT.listo=false;RT.bloqueado=true;
 barraAbajo();
 limpiarHud();
 try{delete win.MUNDO_DRON}catch(e){}
 if(RT.grupo){try{win.__w.camera.parent.remove(RT.grupo)}catch(e){}RT.grupo=null}
 RT.chars=[];RT.crabs=[];RT.remolinos=[];RT.burbujas=[];RT.cofre=null;
 try{win.__w.setNoBreak(false)}catch(e){}
 return true;
}

/* =========================== CONTRATO DEL DRON =========================== */
var OFICIOS_DRON={recreativo:'orbita el patio y saluda',vigilancia:'vigila los remolinos y avisa',
 entrega:'lleva una limonada al jugador',tripulado:'se monta y se pilota'};
function amigoSinPista(){
 var i,mejor=null,md=1e9,me2=me();if(!me2)return null;
 for(i=0;i<RT.chars.length;i++){
  var a=RT.chars[i];if(RT.pistas[a.id])continue;
  var d=Math.hypot(me2.x-a.x,me2.z-a.z);
  if(d<md){md=d;mejor={a:a,d:d}}
 }
 return mejor;
}
function instalarDron(){
 if(mundoActual()!=='backyardigans')return;
 var D=win.MUNDO_DRON;
 if(D&&D.__mundo==='backyardigans')return;
 win.MUNDO_DRON={
  __mundo:'backyardigans',
  fase:function(){return RT.fase},
  jugador:function(){var m=me();return m?{x:m.x,y:m.y,z:m.z,yaw:m.yaw}:null},
  mision:function(){
   var faltan=5-RT.nPistas,am=amigoSinPista(),fin=(RT.fase==='victoria'||RT.fase==='derrota');
   var avisoTxt='',destino=null;
   if(RT.fase==='victoria'){avisoTxt='¡Tesoro encontrado!'}
   else if(RT.fase==='derrota'){avisoTxt='Se hizo de noche'}
   else if(faltan>0&&am){
    avisoTxt='Habla con '+am.a.nombre+' (a '+Math.round(am.d)+' m)';
    destino={x:am.a.x,z:am.a.z,nombre:am.a.nombre};
   }else if(!RT.cavado){
    avisoTxt='Mapa completo: cava en la X de la isla';
    destino={x:XMARCA.x,z:XMARCA.z,nombre:'la X'};
   }else{avisoTxt='Tesoro a la vista'}
   return {aviso:avisoTxt,destino:destino,hechos:RT.nPistas,total:5,fin:fin};
  },
  peligros:function(){
   var o=[],i,m=me();if(!m)return o;
   for(i=0;i<RT.remolinos.length;i++){
    var r=RT.remolinos[i],d=Math.hypot(r.x-m.x,r.z-m.z);
    o.push({tipo:'remolino',x:r.x,z:r.z,dist:+d.toFixed(1),meAtaca:d<3.4});
   }
   for(i=0;i<RT.crabs.length;i++){
    var c=RT.crabs[i];if(!c.vivo)continue;
    var d2=Math.hypot(c.x-m.x,c.z-m.z);
    o.push({tipo:'cangrejo',x:c.x,z:c.z,dist:+d2.toFixed(1),meAtaca:d2<2.4&&c.asustado<=0});
   }
   o.sort(function(a,b){return a.dist-b.dist});
   return o.slice(0,6);
  },
  enemigos:function(){
   var o=[],i;
   for(i=0;i<RT.crabs.length;i++){
    var c=RT.crabs[i];
    o.push({id:c.id,x:c.x,y:c.y,z:c.z,hp:c.hp,vivo:c.vivo,nombre:c.nombre});
   }
   return o;
  },
  objetivos:function(){
   var o=[],i;
   for(i=0;i<RT.chars.length;i++){
    var a=RT.chars[i];
    o.push({x:a.x,y:a.y,z:a.z,nombre:a.nombre+(RT.pistas[a.id]?' (pista dada)':'')});
   }
   o.push({x:XMARCA.x,y:XMARCA.y,z:XMARCA.z,nombre:'la X del tesoro'});
   return o;
  },
  municion:function(){return RT.dronMun},
  disparar:function(id){
   if(RT.dronMun<=0)return false;
   var i,c=null;
   for(i=0;i<RT.crabs.length;i++)if(RT.crabs[i].id===id&&RT.crabs[i].vivo){c=RT.crabs[i];break}
   if(!c)return false;
   RT.dronMun--;c.vivo=false;c.hp=0;
   if(c.g)c.g.visible=false;
   var m=me();
   if(m){
    var g=new THREE.Group();
    esfera(g,.34,0xbfe9ff,0,0,0,10);
    esfera(g,.18,0xffffff,-.1,.12,-.1,8);
    g.position.set(c.x,c.y+1,c.z);
    RT.grupo.add(g);
    RT.burbujas.push({g:g,x:c.x,y:c.y+1,z:c.z,t:1.2});
   }
   aviso('¡Burbuja! El cangrejo se fue',1500);
   pitido(760,.08);
   return true;
  },
  oficios:function(){return OFICIOS_DRON}
 };
}
try{
 M.drones=M.drones||{};
 M.drones.backyardigans={api:'MUNDO_DRON',radioPeligro:10,segundosAviso:6,alturaMin:22,
  fasesDron:['juego'],disparo:'disparar',municion:'municion',defiende:true,
  oficio:{recreativo:'orbita el patio y saluda',vigilancia:'vigila los remolinos y avisa',
   entrega:'lleva una limonada al jugador',tripulado:'se monta y se pilota'}};
}catch(e){}

/* ============================== BUCLE PRINCIPAL =========================== */
function tick(ts){
 var dt=RT.ultimoT?Math.min(.05,(ts-RT.ultimoT)/1000):.016;
 RT.ultimoT=ts;
 try{
  if(mundoActual()==='backyardigans'){
   var nm=document.getElementById('nm');
   var jugando=nm&&getComputedStyle(nm).display==='none';
   if(jugando){
    if(!RT.listo&&!RT.bloqueado)iniciar();
    if(RT.listo)paso(dt);
   }else{
    RT.bloqueado=false;
    if(RT.listo){salir();RT.listo=false}
   }
  }
 }catch(e){if(!win.__byErr){win.__byErr=1;try{console.warn('[backyardigans]',e)}catch(_){}}}
 win.requestAnimationFrame(tick);
}

/* ============================== API DE PRUEBAS ============================ */
function rects(){
 function r(el){if(!el)return null;var b=el.getBoundingClientRect();
  return {x:+b.left.toFixed(1),y:+b.top.toFixed(1),w:+b.width.toFixed(1),h:+b.height.toFixed(1),
   x2:+b.right.toFixed(1),y2:+b.bottom.toFixed(1)}}
 var bar=document.getElementById('bar');
 var btns=[];
 if(bar){var bs=bar.querySelectorAll('button');for(var i=0;i<bs.length;i++){
  if(getComputedStyle(bs[i]).visibility==='hidden')continue;
  btns.push(r(bs[i]))}}
 return {bar:r(bar),botones:btns,corazones:r(document.getElementById('hearts')),
  hudMotor:r(document.getElementById('hud')),estadoMotor:r(document.getElementById('status')),
  miChip:r(document.getElementById('byHud')),miAviso:r(document.getElementById('byMsg')),
  vista:{w:innerWidth,h:innerHeight}};
}
function solapan(a,b){
 if(!a||!b)return false;
 return !(a.x2<=b.x+0.5||b.x2<=a.x+0.5||a.y2<=b.y+0.5||b.y2<=a.y+0.5);
}
win.__backyardigans={
 version:'1.1',mundo:'backyardigans',
 huella:function(){return M.__byHuella||''},
 estado:function(){
  var m=me();
  return {fase:RT.fase,tiempo:+RT.tiempo.toFixed(1),animo:+RT.animo.toFixed(1),
   pistas:RT.nPistas,cavado:RT.cavado,maderas:RT.maderas,limonadas:RT.limonadas,
   tablasPuestas:RT.tablasPuestas,ganado:RT.ganado,botsPark:RT.botsPark,
   cofreVisible:!!(RT.cofre&&RT.cofre.g.visible),
   jugador:m?{x:+m.x.toFixed(1),y:+m.y.toFixed(1),z:+m.z.toFixed(1),yaw:+m.yaw.toFixed(2)}:null,
   cangrejosVivos:(function(){var n=0,i;for(i=0;i<RT.crabs.length;i++)if(RT.crabs[i].vivo)n++;return n})(),
   remolinos:RT.remolinos.length};
 },
 personajes:function(){
  return RT.chars.map(function(a){return {id:a.id,nombre:a.nombre,pista:!!RT.pistas[a.id],
   x:+a.x.toFixed(1),y:+a.y.toFixed(1),z:+a.z.toFixed(1),alto:a.alto}});
 },
 barra:function(){return M.barra.backyardigans?M.barra.backyardigans.slice():null},
 tipos:function(){return [ID_HABLAR,ID_MAPA,ID_PALA,ID_TABLA,ID_LIMONADA].map(function(id){
  var T=null;try{T=win.__w&&win.__w.TYPES}catch(e){}
  return {id:id,nombre:T&&T[id]?T[id].n:null,icono:!!(T&&T[id]&&T[id].icono)}})},
 hablar:hablarCon,mapa:usarMapa,cavar:cavar,tabla:ponerTabla,limonada:beberLimonada,
 usarSeleccion:usarSeleccion,
 elegir:function(id){try{var W=win.__w;for(var i=0;i<9;i++)if((W.me.hot[i]|0)===id){W.me.slot=i;W.refreshBar();return true}}catch(e){}return false},
 ponerTiempo:function(s){RT.tiempo=s;return RT.tiempo},
 ponerAnimo:function(n){RT.animo=n;return RT.animo},
 teleport:function(x,z,y){try{var m=win.__w.me;m.x=x;m.z=z;m.y=(y!=null?y:sueloY(x,z));m.vx=m.vy=m.vz=0;m.fly=false;m.peak=m.y;return true}catch(e){return false}},
 mirar:function(yaw,pitch){try{var m=win.__w.me;m.yaw=yaw;m.pitch=pitch||0;return true}catch(e){return false}},
 iniciar:iniciar,salir:salir,reiniciar:reiniciar,
 forzarVictoria:function(){RT.nPistas=5;RT.cavado=true;if(RT.cofre){RT.cofre.g.visible=true}victoria();return RT.fase},
 forzarDerrota:function(){derrota('prueba');return RT.fase},
 simular:function(n,dt){var d=dt||1/60;for(var i=0;i<n;i++)paso(d);RT.ultimoT=0;return this.estado()},
 rects:rects,solapan:solapan,
 dron:function(){
  var D=win.MUNDO_DRON;
  if(!D)return null;
  return {mundo:D.__mundo,fase:D.fase(),mision:D.mision(),peligros:D.peligros(),
   enemigos:D.enemigos(),objetivos:D.objetivos(),municion:D.municion(),jugador:D.jugador(),
   declarado:M.drones&&M.drones.backyardigans?M.drones.backyardigans:null};
 },
 fps:function(seg){
  return new Promise(function(res){
   var t0=performance.now(),n=0;
   function f(){n++;var t=performance.now();
    if(t-t0>=(seg||5)*1000)res({fotogramas:n,segundos:+((t-t0)/1000).toFixed(2),fps:+(n/((t-t0)/1000)).toFixed(1)});
    else requestAnimationFrame(f)}
   requestAnimationFrame(f);
  });
 }
};

/* --------------------- miniatura del menú (window.PORTADAS) --------------- */
(function(){
 try{
  if(typeof document==='undefined')return;
  win.PORTADAS=win.PORTADAS||{};
  if(win.PORTADAS.backyardigans)return;
  var cv=document.createElement('canvas');cv.width=320;cv.height=150;
  var g=cv.getContext('2d');
  var sky=g.createLinearGradient(0,0,0,150);
  sky.addColorStop(0,'#8fd6ff');sky.addColorStop(.6,'#c9ecff');sky.addColorStop(1,'#dff3c8');
  g.fillStyle=sky;g.fillRect(0,0,320,150);
  g.fillStyle='#ffffffdd';
  for(var i=0;i<3;i++){g.beginPath();g.ellipse(52+i*104,22+(i%2)*10,26,8,0,0,6.3);g.fill()}
  /* valla */
  g.fillStyle='#c08a4a';g.fillRect(0,104,320,7);
  for(var x=6;x<320;x+=26){g.fillStyle='#a5713a';g.fillRect(x,88,7,22)}
  /* pasto */
  g.fillStyle='#5fb84a';g.fillRect(0,110,320,40);
  /* arenero */
  g.fillStyle='#e8d6a0';g.fillRect(96,112,150,34);
  /* foso e isla */
  g.fillStyle='#3f8fd0';g.beginPath();g.ellipse(214,128,42,13,0,0,6.3);g.fill();
  g.fillStyle='#e8d6a0';g.beginPath();g.ellipse(214,126,26,9,0,0,6.3);g.fill();
  /* X */
  g.strokeStyle='#d93a2c';g.lineWidth=4;
  g.beginPath();g.moveTo(208,122);g.lineTo(220,132);g.moveTo(220,122);g.lineTo(208,132);g.stroke();
  /* barco */
  g.fillStyle='#8a5a2b';g.beginPath();g.moveTo(24,132);g.lineTo(84,132);g.lineTo(76,144);g.lineTo(32,144);g.closePath();g.fill();
  g.fillStyle='#6b4a2a';g.fillRect(52,86,4,46);
  g.fillStyle='#ffffff';g.beginPath();g.moveTo(56,90);g.lineTo(56,120);g.lineTo(84,105);g.closePath();g.fill();
  g.fillStyle='#d93a2c';g.fillRect(52,84,14,6);
  /* los cinco amigos, cada uno con su color */
  function amigo(px,py,c,c2){
   g.fillStyle=c;g.fillRect(px-8,py-10,16,18);
   g.beginPath();g.arc(px,py-16,8,0,6.3);g.fill();
   g.fillStyle=c2;g.fillRect(px-8,py+8,6,7);g.fillRect(px+2,py+8,6,7);
   g.fillStyle='#fff';g.beginPath();g.arc(px-3,py-17,2.6,0,6.3);g.fill();
   g.beginPath();g.arc(px+3,py-17,2.6,0,6.3);g.fill();
   g.fillStyle='#10233f';g.beginPath();g.arc(px-3,py-17,1.2,0,6.3);g.fill();
   g.beginPath();g.arc(px+3,py-17,1.2,0,6.3);g.fill();
  }
  amigo(24,116,'#2f6fd0','#1f4fa0');       /* Pablo */
  amigo(62,120,'#e86aa8','#c74d8b');       /* Uniqua */
  amigo(100,116,'#d9632a','#b34c1c');      /* Tyrone */
  amigo(258,118,'#f2c230','#d0a01a');      /* Tasha */
  amigo(292,122,'#8a5ec8','#6d47a5');      /* Austin */
  /* cartel */
  var cartelTxt='LOS BACKYARDIGANS',cartelX=92,cartelW=136;
  g.fillStyle='#10233fee';g.fillRect(cartelX,8,cartelW,22);
  g.strokeStyle='#ffe066';g.lineWidth=2;g.strokeRect(cartelX,8,cartelW,22);
  g.fillStyle='#ffe066';g.textAlign='center';g.textBaseline='middle';
  var fs2=13;
  do{g.font='800 '+fs2+'px system-ui'}while(g.measureText(cartelTxt).width>cartelW-12&&fs2>6&&(fs2--));
  g.fillText(cartelTxt,cartelX+cartelW/2,19);
  win.PORTADAS.backyardigans=cv.toDataURL('image/jpeg',0.84);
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
