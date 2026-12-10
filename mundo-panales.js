/* ============================================================================
   mundo-panales.js — Mundo "Aventuras en pañales" para Mundo Cubos
   Módulo aparte: NO toca index.html ni barras.js. Se registra solo al cargar.

   Qué trae (todo propio de este módulo, nada del motor ni de otro mundo):
     - Objetivo con victoria y derrota: Angelica escondió el chupón de Tommy en
       lo alto de la mesa del jardín. Hay que reunir las cuatro pistas (una por
       bebé), apilar tres juguetes para hacer la torre y subir antes de que se
       acabe la siesta.
     - Barra propia: sonaja, galleta, cobija, biberón, mapa del patio y bloque
       de juguete (se coloca de verdad).
     - Seis personajes con malla propia: Tommy, Chuckie, Phil, Lil, Angelica y
       Spike. Caminan, hablan y hacen lo suyo: los gemelos no trabajan solos,
       Spike olfatea, Angelica persigue y roba pistas.
     - Escenario a escala de bebé: la casa con su puerta enorme, la mesa del
       jardín, el sofá, el columpio, el arenero, la manguera y la caseta de
       Spike, con cosas de adultos gigantes por todas partes.
     - HUD del mundo: pistas, torre y siesta.
     - Cero contenido del motor: MUNDOS.mobs vacío, sin bots del motor
       (MUNDOS.bots.panales=false), sin letreros del pueblo, terreno propio.
     - El escenario NO se rompe: todo lo que pone el mundo está protegido y el
       jugador no puede picarlo ni de un golpe ni por accidente.

   Cómo lo usa el motor (index.html):
     genWorld()    -> MUNDOS.generar(WORLD,ctx) -> M.gen.panales(ctx)
     spawnC        -> MUNDOS.spawn.panales
     genStructures -> se salta el mundo (MUNDOS.yaGenerado.panales)
     cielo/noche   -> MUNDOS.cielo.panales / MUNDOS.noche.panales
     barra         -> MUNDOS.barra.panales (6 casillas propias + 3 vacías)
     portada       -> window.PORTADAS.panales

   Determinista: misma semilla (M.semillas.panales / ?seed=) = mismo mundo.
   ============================================================================ */
(function(){
'use strict';
var win=(typeof window!=='undefined')?window:{};
var M=win.MUNDOS=win.MUNDOS||{};
if(M.__panalesCargado)return;
M.__panalesCargado=1;

var SX=320,SZ=320,SY=48;
/* ids de bloque del motor (TYPES de index.html) */
var B={AIRE:0,PASTO:1,TIERRA:2,PIEDRA:3,TRONCO:4,HOJAS:5,ARENA:6,LADRILLO:7,CRISTAL:8,
 LANA:9,AGUA:10,TABLON:11,ADOQUIN:12,LAMPARA:13,NIEVE:14,COFRE:15,SBRICK:19,MARMOL:20,
 HORMIGON:21,TINT:22,TERRACOTA:23,ORO:24,MADERAOSC:25,NEON:26,ANTORCHA:27,LINTERNA:28,
 LUZ:29,PUERTA:30};

/* ------------------------------- registro -------------------------------- */
M.nombres=M.nombres||{};M.cielo=M.cielo||{};M.noche=M.noche||{};M.clima=M.clima||{};
M.semillas=M.semillas||{};M.spawn=M.spawn||{};M.lugares=M.lugares||{};M.gen=M.gen||{};
M.yaGenerado=M.yaGenerado||{};M.mobs=M.mobs||{};M.elevador=M.elevador||{};

M.nombres.panales='Aventuras en pañales';
M.cielo.panales=0xa9e2ff;
M.noche.panales=0x2b3f6b;
M.clima.panales='clear';
M.semillas.panales=8419;
M.yaGenerado.panales=true;
/* este mundo no recibe NADA del motor: ni vacas, ni aldeanos, ni bichos */
M.mobs.panales={suelo:[],pasivos:[],hostiles:[]};
M.bots=M.bots||{};
M.bots.panales=false;
M.elevador.panales=false;

/* mundos.js pone los letreros CINE / RESTAURANTE / TIENDA en la escena de
   cualquier mundo (no comprueba el mundo). En este patio no pintan nada. */
(function(){
 var orig=M.ponerLetreros;
 if(typeof orig!=='function')return;
 M.ponerLetreros=function(){
  try{if((win.__w&&win.__w.WORLD)==='panales')return false}catch(e){}
  return orig.apply(this,arguments);
 };
})();

/* -------------------------------- lugares -------------------------------- */
/* El patio, a escala de bebé: la casa ocupa el norte y todo lo demás es yarda. */
var LUG={
 casa:{x:108,z:78,h:16},
 puerta:{x:108,z:109,h:16},
 mesa:{x:204,z:124,h:23},
 sofa:{x:96,z:152,h:16},
 columpio:{x:248,z:206,h:16},
 arenero:{x:150,z:228,h:16},
 manguera:{x:258,z:124,h:16},
 caseta:{x:110,z:244,h:16},
 toldo:{x:60,z:170,h:16},
 charco:{x:262,z:126,h:16}
};
M.spawn.panales=[160,182];
M.lugares.panales={
 casa:[108,104],mesa:[204,124],sofa:[96,152],columpio:[248,206],
 arenero:[150,228],manguera:[258,124],caseta:[110,244]
};

/* las cuatro pistas: qué bebé trabaja en qué sitio */
var PISTAS_DEF={
 tommy:{n:'Tommy',sitio:'sofa',x:96,z:145,ini:[96,142],texto:'debajo del sofá'},
 chuckie:{n:'Chuckie',sitio:'columpio',x:248,z:200,ini:[244,196],texto:'en el columpio'},
 phil:{n:'Phil',sitio:'arenero',x:150,z:222,ini:[150,222],texto:'en el arenero'},
 lil:{n:'Lil',sitio:'manguera',x:258,z:118,ini:[157,226],texto:'junto a la manguera'}
};

/* ---------------------------- azar determinista --------------------------- */
function sh(x,z,s){var h=(x*374761393+z*668265263+s*1442695041)|0;h=(h^(h>>>13))*1274126177|0;
 return ((h^(h>>>16))>>>0)/4294967295}
function sm(t){return t*t*(3-2*t)}
function vn(x,z,s){var xi=Math.floor(x),zi=Math.floor(z),xf=sm(x-xi),zf=sm(z-zi);
 var a=sh(xi,zi,s),b=sh(xi+1,zi,s),c=sh(xi,zi+1,s),d=sh(xi+1,zi+1,s);
 return a+(b-a)*xf+(c-a)*zf+(a-b-c+d)*xf*zf}

/* ---------- candado del escenario ----------------------------------------
   El motor rompe cualquier bloque manteniendo pulsado: prog += dt/(hard*0.75)
   (x60 en creativo). El mundo no puede enganchar doBreakAt porque el motor
   vive dentro de su propio cierre. Solución: cada material del escenario se
   registra como un tipo gemelo con dureza enorme y el generador escribe esos
   ids. Los juguetes que pone el jugador (id 240) quedan con su dureza normal
   para poder quitarlos. */
var PROT={};        /* id original -> id gemelo protegido */
var PROT_IDS=[];
function idLibre(){
 var T=win.TYPES;if(!T)return 0;
 for(var i=70;i<200;i++){if(!T[i]&&PROT_IDS.indexOf(i)<0){PROT_IDS.push(i);return i}}
 return 0;
}
function protegido(t){
 if(!t||t===B.AGUA||t===B.AIRE)return t;
 if(PROT[t])return PROT[t];
 try{
  var T=win.TYPES,src=T&&T[t];if(!src)return t;
  var id=idLibre();if(!id)return t;
  var o={},k;for(k in src)if(Object.prototype.hasOwnProperty.call(src,k))o[k]=src[k];
  o.hard=1e9;o.panalesProt=1;
  T[id]=o;T.length=Math.max(T.length,id+1);
  PROT[t]=id;return id;
 }catch(e){return t}
}
function esProtegido(t){
 try{var T=win.TYPES;return !!(T&&T[t]&&T[t].panalesProt)}catch(e){return false}
}

var HU='';
var FLORES=[];      /* posiciones de flor para la parte viva */
var ARBUSTOS=[];
var COLUMPIOS=[];   /* asientos colgantes (malla) */
var RIEGO=[];       /* aspersores de la manguera */

/* ================================ GENERADOR =============================== */
M.gen.panales=function(ctx){
 var W=ctx.world,HM=ctx.heightMap,IDX=ctx.idx;
 var sd=((M.semilla?M.semilla('panales'):M.semillas.panales)|0);
 var x,y,z,i,d,h,t;

 function put(x,y,z,t){if(x<0||x>=SX||z<0||z>=SZ||y<0||y>=SY)return;W[IDX(x,y,z)]=protegido(t)}
 function mirar(x,y,z){if(x<0||x>=SX||z<0||z>=SZ||y<0||y>=SY)return -1;return W[IDX(x,y,z)]}
 function lvl(x,z){x=Math.max(0,Math.min(SX-1,x|0));z=Math.max(0,Math.min(SZ-1,z|0));return HM[z*SX+x]}
 function caja(x0,y0,z0,x1,y1,z1,t){
  var a,b,c;for(a=x0;a<=x1;a++)for(b=y0;b<=y1;b++)for(c=z0;c<=z1;c++)put(a,b,c,t)}
 function planchar(x0,z0,x1,z1,hh,piso){
  var a,b,c;
  for(a=x0-1;a<=x1+1;a++)for(b=z0-1;b<=z1+1;b++){
   if(a<1||b<1||a>=SX-1||b>=SZ-1)continue;
   for(c=0;c<=hh;c++)put(a,c,b,c<hh?B.TIERRA:piso);
   for(c=hh+1;c<Math.min(SY,hh+16);c++)put(a,c,b,B.AIRE);
   HM[b*SX+a]=hh}}
 /* zonas donde no se planta nada: las casas y los muebles del patio */
 function libre(x,z){
  if(x>58&&x<158&&z<120)return false;         /* casa y porche */
  if(x>192&&x<216&&z>112&&z<136)return false; /* mesa */
  if(x>84&&x<108&&z>144&&z<160)return false;  /* sofá */
  if(x>136&&x<164&&z>214&&z<242)return false; /* arenero */
  if(x>234&&x<260&&z>194&&z<218)return false; /* columpio */
  if(x>98&&x<122&&z>232&&z<256)return false;  /* caseta de Spike */
  if(x>244&&x<266&&z>114&&z<134)return false; /* manguera */
  if(x>170&&x<182&&z>162&&z<202)return false; /* tendedero */
  if(Math.hypot(x-160,z-182)<11)return false; /* la salida del jugador */
  return true}

 W.fill(0);

 /* ---- 1. la yarda: hierba casi llana (un patio, no una montaña) ---- */
 for(z=0;z<SZ;z++)for(x=0;x<SX;x++){
  var n1=vn(x/46,z/46,sd+1),n2=vn(x/14,z/14,sd+2),n3=vn(x/5,z/5,sd+3);
  h=16+Math.round((n1-0.5)*1.8+(n2-0.5)*0.6);
  if(n3>0.86)h+=1;
  if(h<15)h=15;if(h>18)h=18;
  for(y=0;y<=h;y++)put(x,y,z,y===h?B.PASTO:(y>=h-2?B.TIERRA:B.PIEDRA));
  HM[z*SX+x]=h;
  for(y=h+1;y<SY;y++)put(x,y,z,B.AIRE);
 }

 /* ---- 2. la casa (enorme, de adultos) ---- */
 planchar(64,48,152,108,16,B.ADOQUIN);
 planchar(100,109,116,114,16,B.ADOQUIN);   /* porche al mismo nivel que la casa */
 /* paredes: 10 de alto para que se vea de adulto */
 caja(64,17,48,152,26,48,B.LADRILLO);          /* fondo norte */
 caja(64,17,48,64,26,108,B.LADRILLO);          /* lateral oeste */
 caja(152,17,48,152,26,108,B.LADRILLO);        /* lateral este */
 caja(64,17,108,152,26,108,B.LADRILLO);        /* frente sur */
 /* puerta: hueco de 6 de ancho y 4 de alto, con marco de madera oscura */
 caja(104,17,108,111,20,108,B.AIRE);
 caja(103,17,108,103,21,108,B.MADERAOSC);
 caja(112,17,108,112,21,108,B.MADERAOSC);
 caja(104,21,108,111,21,108,B.MADERAOSC);
 /* ventanas con cristal azul, dos a cada lado de la puerta */
 caja(76,20,108,88,23,108,B.TINT);
 caja(126,20,108,140,23,108,B.TINT);
 caja(76,19,108,88,19,108,B.MADERAOSC);caja(76,24,108,88,24,108,B.MADERAOSC);
 caja(126,19,108,140,19,108,B.MADERAOSC);caja(126,24,108,140,24,108,B.MADERAOSC);
 /* techo a dos aguas */
 for(i=0;i<10;i++){
  var zz0=46+i,zz1=110-i;
  if(zz0>zz1)break;
  caja(62+i,27+i,zz0,154-i,27+i,zz1,B.TERRACOTA);
 }
 /* chimenea */
 caja(138,27,58,144,35,64,B.LADRILLO);
 /* porche: un escalón de adulto, el único que un bebé sube */
 caja(100,17,113,116,17,114,B.MARMOL);
 /* muebles gigantes dentro: nevera y sillón */
 caja(66,17,50,74,25,58,B.MARMOL);
 caja(66,17,50,74,17,58,B.MARMOL);
 caja(120,17,52,140,19,70,B.LANA);
 caja(120,17,52,140,23,54,B.LANA);
 caja(120,17,70,140,21,70,B.LANA);

 /* ---- 3. la mesa del jardín: la meta, seis bloques por encima del bebé ---- */
 for(i=0;i<4;i++){
  var lx=(i%2)?210:198,lz=(i<2)?118:130;
  caja(lx,17,lz,lx+1,22,lz+1,B.SBRICK);
 }
 caja(196,23,117,212,23,131,B.MADERAOSC);
 caja(196,23,117,212,23,117,B.MADERAOSC);
 /* el plato y el vaso de adulto sobre la mesa */
 caja(200,24,120,208,24,128,B.MARMOL);
 caja(202,24,122,206,24,126,B.LANA);

 /* ---- 4. el sofá del jardín ---- */
 caja(88,17,148,104,18,156,B.TERRACOTA);
 caja(88,19,148,104,19,156,B.LANA);
 caja(88,17,156,104,21,157,B.TERRACOTA);
 caja(88,17,148,89,20,156,B.TERRACOTA);
 caja(103,17,148,104,20,156,B.TERRACOTA);
 /* cojines sueltos */
 caja(90,20,149,96,20,154,B.LANA);
 caja(98,20,150,103,20,155,B.LANA);

 /* ---- 5. el arenero ---- */
 planchar(142,220,158,236,16,B.ARENA);
 caja(141,17,219,141,17,237,B.TABLON);
 caja(159,17,219,159,17,237,B.TABLON);
 caja(141,17,219,159,17,219,B.TABLON);
 caja(141,17,237,159,17,237,B.TABLON);
 caja(142,16,220,158,16,236,B.ARENA);

 /* ---- 6. el columpio ---- */
 caja(240,17,200,241,24,201,B.TRONCO);
 caja(240,17,211,241,24,212,B.TRONCO);
 caja(255,17,200,256,24,201,B.TRONCO);
 caja(255,17,211,256,24,212,B.TRONCO);
 caja(240,24,200,256,24,201,B.TRONCO);
 caja(240,24,211,256,24,212,B.TRONCO);
 /* el asiento se cuelga con malla (no es bloque: se mece) */
 COLUMPIOS.push({x:244.5,z:206,y:23.4});
 COLUMPIOS.push({x:252.5,z:206,y:23.4});

 /* ---- 7. la manguera y su charco ---- */
 for(i=0;i<12;i++){
  var ang=i/12*3.4;
  var hx=Math.round(252+Math.cos(ang)*7),hz=Math.round(124+Math.sin(ang)*7);
  put(hx,16,hz,B.AGUA);
 }
 caja(249,16,121,259,16,127,B.AGUA);
 /* el grifo, pegado a la casa */
 caja(150,19,112,152,21,114,B.MARMOL);
 caja(151,19,115,152,19,117,B.PIEDRA);
 RIEGO.push({x:252,z:124});

 /* ---- 8. la caseta de Spike ---- */
 planchar(104,238,116,250,16,B.TABLON);
 caja(104,17,238,104,21,250,B.TABLON);
 caja(116,17,238,116,21,250,B.TABLON);
 caja(104,17,238,116,21,238,B.TABLON);
 caja(104,22,238,116,22,250,B.SBRICK);
 caja(106,23,240,114,23,248,B.SBRICK);
 /* el cartel con su hueso */
 caja(110,17,251,110,20,251,B.MADERAOSC);
 caja(109,21,251,111,21,251,B.TABLON);

 /* ---- 9. la valla del patio ---- */
 for(i=32;i<=288;i++){
  if(i%4<2){put(i,17,44,B.TABLON);put(i,18,44,B.TABLON);put(i,17,284,B.TABLON);put(i,18,284,B.TABLON)}
  put(i,18,44,B.TABLON);put(i,18,284,B.TABLON);
 }
 for(i=44;i<=284;i++){
  if(i%4<2){put(32,17,i,B.TABLON);put(32,18,i,B.TABLON);put(288,17,i,B.TABLON);put(288,18,i,B.TABLON)}
  put(32,18,i,B.TABLON);put(288,18,i,B.TABLON);
 }
 /* portón abierto al sur */
 caja(156,17,284,166,20,284,B.AIRE);

 /* ---- 10. árboles y arbustos del decorado ---- */
 var ARBOLES=[[54,126],[70,214],[196,60],[226,166],[268,244],[186,258],[44,262],[274,74]];
 for(i=0;i<ARBOLES.length;i++){
  var ax=ARBOLES[i][0],az=ARBOLES[i][1];
  var g0=lvl(ax,az),alto=4+Math.floor(sh(ax,az,sd+5)*3);
  for(y=1;y<=alto;y++)put(ax,g0+y,az,B.TRONCO);
  for(var dx=-2;dx<=2;dx++)for(var dz=-2;dz<=2;dz++)for(var dy=0;dy<=3;dy++){
   d=Math.hypot(dx,dy*0.9,dz);
   if(d>2.6)continue;
   put(ax+dx,g0+alto+dy,az+dz,B.HOJAS);
  }
 }
 for(i=0;i<26;i++){
  var bx=40+Math.floor(sh(i,7,sd+11)*240),bz=50+Math.floor(sh(i,13,sd+12)*228);
  if(!libre(bx,bz))continue;
  var gb=lvl(bx,bz);
  put(bx,gb+1,bz,B.HOJAS);
  put(bx+1,gb+1,bz,B.HOJAS);
  put(bx,gb+2,bz,B.HOJAS);
  ARBUSTOS.push([bx,gb+1,bz]);
 }

 /* ---- 11. macetas, flores y el tendedero ---- */
 /* la manta de picnic, en medio del patio */
 caja(146,17,164,154,17,172,B.LANA);
 caja(148,17,166,150,17,168,B.TERRACOTA);
 caja(151,17,169,153,17,171,B.TERRACOTA);
 var MACETAS=[[118,116],[92,116],[220,96],[86,192],[212,196],[130,206]];
 for(i=0;i<MACETAS.length;i++){
  var mx=MACETAS[i][0],mz=MACETAS[i][1],gm=lvl(mx,mz);
  caja(mx,gm+1,mz,mx+1,gm+2,mz+1,B.TERRACOTA);
  FLORES.push([mx+0.5,gm+2.6,mz+0.5]);
  FLORES.push([mx+0.5,gm+2.6,mz-0.4]);
 }
 for(i=0;i<70;i++){
  var fx=36+Math.floor(sh(i,3,sd+21)*250),fz=48+Math.floor(sh(i,9,sd+22)*232);
  if(!libre(fx,fz))continue;
  var gf=lvl(fx,fz);
  if(mirar(fx,gf+1,fz)!==B.AIRE)continue;
  FLORES.push([fx+0.5,gf+1.05,fz+0.5]);
 }
 /* tendedero: dos postes y la cuerda con sábanas (malla) */
 caja(176,17,168,177,24,169,B.TRONCO);
 caja(176,17,196,177,24,197,B.TRONCO);
 caja(176,25,168,177,25,169,B.TABLON);
 caja(176,25,196,177,25,197,B.TABLON);

 /* ---- 12. huella (determinismo) ---- */
 var hh=2166136261;
 for(i=0;i<W.length;i+=7){hh^=W[i];hh=Math.imul(hh,16777619)}
 for(i=0;i<HM.length;i+=3){hh^=HM[i];hh=Math.imul(hh,16777619)}
 HU=(hh>>>0).toString(16);
};

/* ------------------------------- miniatura -------------------------------- */
(function portada(){
 try{
  if(typeof document==='undefined')return;
  win.PORTADAS=win.PORTADAS||{};
  if(win.PORTADAS.panales)return;
  var cv=document.createElement('canvas');cv.width=320;cv.height=150;
  var g=cv.getContext('2d');
  var gr=g.createLinearGradient(0,0,0,150);
  gr.addColorStop(0,'#9fdcff');gr.addColorStop(.6,'#d9f2ff');gr.addColorStop(1,'#cdeaa8');
  g.fillStyle=gr;g.fillRect(0,0,320,150);
  g.fillStyle='#ffffffdd';
  for(var i=0;i<3;i++){g.beginPath();g.ellipse(60+i*100,24+(i%2)*10,26,8,0,0,6.3);g.fill()}
  /* césped */
  g.fillStyle='#a8dc7a';g.fillRect(0,104,320,46);
  g.fillStyle='#93cc66';g.beginPath();g.ellipse(70,150,120,34,0,Math.PI,0);g.fill();
  /* casa enorme a la izquierda */
  g.fillStyle='#f6f1e2';g.fillRect(14,58,96,58);
  g.fillStyle='#d8b48a';g.beginPath();g.moveTo(8,58);g.lineTo(62,32);g.lineTo(116,58);g.closePath();g.fill();
  g.fillStyle='#8a5a34';g.fillRect(50,84,26,32);
  g.fillStyle='#bfe6ff';g.fillRect(24,68,18,14);g.fillRect(84,68,18,14);
  /* mesa gigante a la derecha */
  g.fillStyle='#8a5a34';g.fillRect(232,96,8,40);g.fillRect(292,96,8,40);
  g.fillStyle='#b5793a';g.fillRect(224,86,88,12);
  /* chupón sobre la mesa */
  g.fillStyle='#f7a8c4';g.beginPath();g.arc(268,74,12,0,6.3);g.fill();
  g.fillStyle='#fff2b8';g.beginPath();g.arc(268,74,5.5,0,6.3);g.fill();
  g.fillStyle='#e88aa6';g.fillRect(264,84,8,8);
  /* bebés */
  function bebe(x,y,cam,pelo){
   g.fillStyle=cam;g.fillRect(x-7,y+10,14,14);            /* cuerpo */
   g.fillStyle='#fffaf0';g.fillRect(x-7,y+22,14,9);       /* pañal */
   g.fillStyle='#f7cfae';g.beginPath();g.arc(x,y+2,11,0,6.3);g.fill();
   if(pelo){g.fillStyle=pelo;g.beginPath();g.arc(x,y-2,10,Math.PI,0);g.fill()}
   g.fillStyle='#10233f';g.beginPath();g.arc(x-4,y+2,1.9,0,6.3);g.fill();
   g.beginPath();g.arc(x+4,y+2,1.9,0,6.3);g.fill();
  }
  bebe(140,108,'#3f7fd6',null);
  bebe(166,112,'#7fc94a','#d2601a');
  bebe(190,108,'#8e5ad6','#6b3f2a');
  bebe(214,112,'#e86a9a','#6b3f2a');
  /* perro */
  g.fillStyle='#d9a066';g.fillRect(118,124,20,12);
  g.beginPath();g.arc(112,120,9,0,6.3);g.fill();
  g.fillStyle='#8a5a2b';g.beginPath();g.arc(105,118,5,0,6.3);g.fill();
  g.fillStyle='#10233f';g.beginPath();g.arc(110,119,1.6,0,6.3);g.fill();
  win.PORTADAS.panales=cv.toDataURL('image/jpeg',0.82);
 }catch(e){}
})();

/* ------------------------------- herramientas ----------------------------- */
var ID_SONAJA=400,ID_GALLETA=401,ID_COBIJA=402,ID_BIBERON=403,ID_MAPA=404,ID_BLOQUE=240;
function icono(fn){
 try{var c=document.createElement('canvas');c.width=c.height=32;var g=c.getContext('2d');
  fn(g);return c.toDataURL('image/png')}catch(e){return ''}
}
var ICO_SONAJA=icono(function(g){
 g.fillStyle='#f6c445';g.fillRect(14,16,4,12);            /* mango */
 g.fillStyle='#e8503f';g.beginPath();g.arc(16,11,8.5,0,6.3);g.fill();
 g.fillStyle='#ffd9d2';g.beginPath();g.arc(13,8,2.6,0,6.3);g.fill();
 g.fillStyle='#ffffff';g.beginPath();g.arc(20,12,1.7,0,6.3);g.fill();
 g.beginPath();g.arc(15,15,1.7,0,6.3);g.fill();
 g.strokeStyle='#c33a2c';g.lineWidth=1.4;g.beginPath();g.arc(16,11,10.5,-0.6,0.6);g.stroke();
});
var ICO_GALLETA=icono(function(g){
 g.fillStyle='#d9a45a';g.beginPath();g.arc(16,16,11,0,6.3);g.fill();
 g.fillStyle='#c08a3e';g.beginPath();g.arc(16,16,11,0,6.3);g.stroke();
 g.fillStyle='#5a3a15';
 g.beginPath();g.arc(12,12,2.2,0,6.3);g.fill();
 g.beginPath();g.arc(20,14,2.2,0,6.3);g.fill();
 g.beginPath();g.arc(14,20,2.2,0,6.3);g.fill();
 g.beginPath();g.arc(21,21,1.8,0,6.3);g.fill();
});
var ICO_COBIJA=icono(function(g){
 g.fillStyle='#8ecae6';g.beginPath();g.moveTo(4,9);g.lineTo(28,7);g.lineTo(28,24);g.lineTo(4,26);g.closePath();g.fill();
 g.fillStyle='#c9e8f7';g.beginPath();g.moveTo(4,9);g.lineTo(28,7);g.lineTo(28,13);g.lineTo(4,15);g.closePath();g.fill();
 g.strokeStyle='#5a9ec4';g.lineWidth=1.6;
 g.beginPath();g.moveTo(4,19);g.lineTo(28,17);g.stroke();
 g.fillStyle='#fff2b8';g.beginPath();g.arc(20,21,2.4,0,6.3);g.fill();
});
var ICO_BIBERON=icono(function(g){
 g.fillStyle='#ffffff';g.fillRect(11,10,10,18);
 g.fillStyle='#f7e2c4';g.fillRect(12,16,8,11);      /* leche */
 g.strokeStyle='#9fb6c9';g.lineWidth=1.4;g.strokeRect(11,10,10,18);
 g.fillStyle='#f2a3bd';g.beginPath();g.moveTo(13,10);g.lineTo(13,6);g.lineTo(19,6);g.lineTo(19,10);g.closePath();g.fill();
 g.fillStyle='#f6c445';g.beginPath();g.arc(16,5,3,0,6.3);g.fill();
 g.strokeStyle='#9fb6c9';g.lineWidth=1;g.beginPath();g.moveTo(13,20);g.lineTo(19,20);g.stroke();
 g.beginPath();g.moveTo(13,23);g.lineTo(19,23);g.stroke();
});
var ICO_MAPA=icono(function(g){
 g.fillStyle='#fffdf0';g.fillRect(4,6,24,21);
 g.strokeStyle='#c9a24a';g.lineWidth=1.6;g.strokeRect(4,6,24,21);
 g.strokeStyle='#8ecae6';g.lineWidth=1.4;g.beginPath();g.moveTo(6,22);g.quadraticCurveTo(14,10,26,16);g.stroke();
 g.fillStyle='#5fbf6a';g.fillRect(7,8,5,4);
 g.strokeStyle='#e8503f';g.lineWidth=2.4;
 g.beginPath();g.moveTo(20,10);g.lineTo(24,14);g.moveTo(24,10);g.lineTo(20,14);g.stroke();
});
var ICO_BLOQUE=icono(function(g){
 g.fillStyle='#f2a3bd';g.fillRect(5,8,22,20);
 g.fillStyle='#ffc6d8';g.fillRect(5,8,22,6);
 g.fillStyle='#d9849f';g.fillRect(5,26,22,2);
 g.fillStyle='#ffffff';
 g.beginPath();
 for(var i=0;i<5;i++){
  var a=-Math.PI/2+i*2*Math.PI/5,a2=a+Math.PI/5;
  g.lineTo(16+Math.cos(a)*7,18+Math.sin(a)*7);
  g.lineTo(16+Math.cos(a2)*3.2,18+Math.sin(a2)*3.2);
 }
 g.closePath();g.fill();
});

function registrarTiposPanales(){
 var T=null;
 try{if(typeof TYPES!=='undefined'&&TYPES)T=TYPES}catch(e){}
 if(!T){try{T=win.__w&&win.TYPES}catch(e){}}
 if(!T)return false;
 if(T[ID_SONAJA]&&T[ID_GALLETA]&&T[ID_COBIJA]&&T[ID_BIBERON]&&T[ID_MAPA]&&T[ID_BLOQUE])return true;
 function herr(n,ico,avg){return {n:n,tool:'panales',dur:0,hard:0,snd:'dirt',tiles:[0,0,0,0,0,0],icon:0,
  icono:ico,avg:avg,sinBarra:true,noBloque:true,opaque:false}}
 T[ID_SONAJA]=herr('Sonaja',ICO_SONAJA,[.96,.77,.27]);
 T[ID_GALLETA]=herr('Galleta',ICO_GALLETA,[.85,.64,.35]);
 T[ID_COBIJA]=herr('Cobija',ICO_COBIJA,[.56,.79,.90]);
 T[ID_BIBERON]=herr('Biberón',ICO_BIBERON,[1,.95,.86]);
 T[ID_MAPA]=herr('Mapa del patio',ICO_MAPA,[1,.99,.94]);
 /* bloque de juguete: cubo de verdad, se coloca y se puede volver a coger */
 var base=(T[9]&&T[9].tiles)?T[9].tiles.slice():[0,0,0,0,0,0];
 T[ID_BLOQUE]={n:'Bloque de juguete',hard:.35,tiles:base,icon:0,icono:ICO_BLOQUE,avg:[.95,.64,.74],
  snd:'dirt',opaque:true,noBloque:false};
 try{T.length=Math.max(T.length,ID_BLOQUE+1)}catch(e){}
 return true;
}
M.barra=M.barra||{};
M.barraIconos=M.barraIconos||{};
M.barraIconos.panales={};
M.barraIconos.panales[ID_SONAJA]=ICO_SONAJA;M.barraIconos.panales[ID_GALLETA]=ICO_GALLETA;
M.barraIconos.panales[ID_COBIJA]=ICO_COBIJA;M.barraIconos.panales[ID_BIBERON]=ICO_BIBERON;
M.barraIconos.panales[ID_MAPA]=ICO_MAPA;M.barraIconos.panales[ID_BLOQUE]=ICO_BLOQUE;
var BARRA=[ID_SONAJA,ID_GALLETA,ID_COBIJA,ID_BIBERON,ID_MAPA,ID_BLOQUE,0,0,0];
(function esperarTipos(n){
 if(registrarTiposPanales()){try{M.barra.panales=BARRA.slice()}catch(e){}return}
 if(n>800)return;
 setTimeout(function(){esperarTipos(n+1)},5);
})(0);

/* =============================== PARTE VIVA =============================== */
var TOTAL=360;              /* la siesta dura 6 minutos */
var RT={listo:false,grupo:null,bebes:[],angelica:null,spike:null,chupon:null,
 fase:'menu',tiempo:TOTAL,avisoT:0,tic:0,fin:false,ganado:false,sonido:null,
 pistas:0,torre:0,trepando:false,trepaT:0,sustos:0,robos:0,
 cobija:{on:false,t:0,obj:null},galleta:{t:0,x:0,z:0,n:'',obj:null},
 mapaT:0,sonajas:0,galletas:0,cobijas:0,biberones:0,mapas:0,bloques:0,
 bloquesPuestos:{},mariposas:[],nubes:[],aspersor:[],hojas:[],mano:null,manoSel:-1,
 botsPark:0,dicho:{},globoT:0};

function mundoActual(){try{return (win.__w&&win.__w.WORLD)||''}catch(e){return ''}}
function mat(c){return new THREE.MeshBasicMaterial({color:c,fog:true})}
function caja3(g,w,h,d,c,x,y,z){
 var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);g.add(m);return m}
function esfera3(g,r,c,x,y,z,seg){
 var m=new THREE.Mesh(new THREE.SphereGeometry(r,seg||12,seg||10),mat(c));m.position.set(x,y,z);g.add(m);return m}
function cil3(g,rt2,rb,h,c,x,y,z,seg){
 var m=new THREE.Mesh(new THREE.CylinderGeometry(rt2,rb,h,seg||12),mat(c));m.position.set(x,y,z);g.add(m);return m}

/* ------------------------------ personajes -------------------------------- */
/* Todos miran hacia +z, como el resto de modelos del juego: para orientarlos
   basta rotation.y = atan2(dx,dz). Cabeza grande y pañal: son bebés. */
function cuerpoBebe(g,cam,piel){
 var pl=caja3(g,.17,.26,.17,piel,-.14,.13,0),pr=caja3(g,.17,.26,.17,piel,.14,.13,0);
 caja3(g,.62,.34,.44,0xfffaf0,0,.42,0);            /* pañal */
 caja3(g,.56,.46,.4,cam,0,.78,0);                  /* camiseta */
 var al=new THREE.Group();al.position.set(-.36,.9,0);g.add(al);
 caja3(al,.14,.34,.14,piel,0,-.16,0);
 var ar=new THREE.Group();ar.position.set(.36,.9,0);g.add(ar);
 caja3(ar,.14,.34,.14,piel,0,-.16,0);
 var cab=new THREE.Group();cab.position.set(0,1.28,0);g.add(cab);
 return {pl:pl,pr:pr,al:al,ar:ar,cab:cab};
}
function ojos(cab,dx,dy,dz){
 esfera3(cab,.1,0xffffff,-dx,dy,dz-0.02,10);esfera3(cab,.1,0xffffff,dx,dy,dz-0.02,10);
 esfera3(cab,.045,0x10233f,-dx,dy,dz-0.1,8);esfera3(cab,.045,0x10233f,dx,dy,dz-0.1,8);
}
function mallaTommy(){
 var g=new THREE.Group(),piel=0xf7cfae;
 var b=cuerpoBebe(g,0x3f7fd6,piel);
 esfera3(b.cab,.4,piel,0,.12,0,16);
 ojos(b.cab,.14,.16,-.3);
 caja3(b.cab,.12,.03,.04,0xd08a6a,0,-.1,-.36);
 /* el mechón de Tommy */
 caja3(b.cab,.05,.16,.05,piel,0,.44,0);
 esfera3(b.cab,.05,piel,0,.54,0,6);
 return {g:g,piernas:[b.pl,b.pr],brazos:[b.al,b.ar],cabeza:b.cab,alto:1.72};
}
function mallaChuckie(){
 var g=new THREE.Group(),piel=0xf3c9a4;
 var b=cuerpoBebe(g,0x7fc94a,piel);
 esfera3(b.cab,.38,piel,0,.12,0,16);
 /* pelo naranja despeinado */
 esfera3(b.cab,.37,0xd2601a,0,.22,.03,14);
 esfera3(b.cab,.14,0xd2601a,-.22,.34,.02,8);
 esfera3(b.cab,.14,0xd2601a,.2,.36,.02,8);
 /* gafas */
 var gl=new THREE.Mesh(new THREE.TorusGeometry(.1,.022,6,12),mat(0x2a2a2a));
 gl.position.set(-.14,.16,-.34);b.cab.add(gl);
 var gr2=new THREE.Mesh(new THREE.TorusGeometry(.1,.022,6,12),mat(0x2a2a2a));
 gr2.position.set(.14,.16,-.34);b.cab.add(gr2);
 caja3(b.cab,.09,.02,.02,0x2a2a2a,0,.16,-.34);
 ojos(b.cab,.14,.16,-.3);
 caja3(b.cab,.1,.03,.04,0xc07a5a,0,-.1,-.35);
 return {g:g,piernas:[b.pl,b.pr],brazos:[b.al,b.ar],cabeza:b.cab,alto:1.62};
}
function mallaPhil(){
 var g=new THREE.Group(),piel=0xf3c9a4;
 var b=cuerpoBebe(g,0x8e5ad6,piel);
 esfera3(b.cab,.38,piel,0,.12,0,16);
 esfera3(b.cab,.35,0x6b3f2a,0,.26,.03,12);       /* pelo */
 ojos(b.cab,.14,.16,-.3);
 caja3(b.cab,.1,.03,.04,0xc07a5a,0,-.1,-.35);
 return {g:g,piernas:[b.pl,b.pr],brazos:[b.al,b.ar],cabeza:b.cab,alto:1.6};
}
function mallalil(){
 var g=new THREE.Group(),piel=0xf3c9a4;
 var b=cuerpoBebe(g,0xe86a9a,piel);
 esfera3(b.cab,.38,piel,0,.12,0,16);
 esfera3(b.cab,.35,0x6b3f2a,0,.26,.03,12);
 /* el moño rosa de Lil */
 caja3(b.cab,.2,.1,.06,0xff8fb0,-.2,.42,0);
 caja3(b.cab,.2,.1,.06,0xff8fb0,.2,.42,0);
 esfera3(b.cab,.07,0xff8fb0,0,.44,0,8);
 ojos(b.cab,.14,.16,-.3);
 caja3(b.cab,.1,.03,.04,0xc07a5a,0,-.1,-.35);
 return {g:g,piernas:[b.pl,b.pr],brazos:[b.al,b.ar],cabeza:b.cab,alto:1.6};
}
function mallaAngelica(){
 var g=new THREE.Group(),piel=0xf7cfae;
 var pl=caja3(g,.18,.3,.18,piel,-.15,.15,0),pr=caja3(g,.18,.3,.18,piel,.15,.15,0);
 var falda=new THREE.Mesh(new THREE.ConeGeometry(.44,.6,12),mat(0xf08a3c));
 falda.position.y=.62;g.add(falda);
 caja3(g,.56,.44,.38,0x8e4bbf,0,1.02,0);
 var al=new THREE.Group();al.position.set(-.34,1.14,0);g.add(al);
 caja3(al,.13,.38,.13,piel,0,-.18,0);
 var ar=new THREE.Group();ar.position.set(.34,1.14,0);g.add(ar);
 caja3(ar,.13,.38,.13,piel,0,-.18,0);
 var cab=new THREE.Group();cab.position.set(0,1.54,0);g.add(cab);
 esfera3(cab,.4,piel,0,.1,0,16);
 /* melena rubia y su moño */
 esfera3(cab,.4,0xf6d867,0,.2,.04,14);
 caja3(cab,.22,.12,.08,0xff8fb0,-.24,.44,0);
 caja3(cab,.22,.12,.08,0xff8fb0,.24,.44,0);
 esfera3(cab,.09,0xff8fb0,0,.46,0,8);
 esfera3(cab,.11,0xf6d867,0,-.28,.16,8);
 ojos(cab,.15,.14,-.32);
 caja3(cab,.14,.04,.04,0xd0566a,0,-.12,-.36);
 return {g:g,piernas:[pl,pr],brazos:[al,ar],cabeza:cab,alto:1.95};
}
function mallaSpike(){
 var g=new THREE.Group();
 var marron=0xd9a066,oscuro=0x8a5a2b,crema=0xfff3e0;
 var patas=[];
 for(var i=-1;i<=1;i+=2)for(var k=-1;k<=1;k+=2){
  var p=caja3(g,.13,.32,.13,oscuro,i*.18,.16,k*.34);patas.push(p);
 }
 caja3(g,.46,.4,.86,marron,0,.5,0);
 var cab=new THREE.Group();cab.position.set(0,.72,-.42);g.add(cab);
 caja3(cab,.38,.36,.4,marron,0,0,-.06);
 caja3(cab,.24,.2,.26,crema,0,-.06,-.32);
 esfera3(cab,.07,0x2a1a10,0,-.02,-.44,8);
 esfera3(cab,.05,0x10233f,-.12,.08,-.2,6);esfera3(cab,.05,0x10233f,.12,.08,-.2,6);
 caja3(cab,.09,.26,.14,oscuro,-.19,.1,0);caja3(cab,.09,.26,.14,oscuro,.19,.1,0);
 caja3(g,.1,.1,.3,oscuro,0,.62,.48);
 return {g:g,piernas:patas,brazos:[],cabeza:cab,alto:1.2};
}
var MALLAS={tommy:mallaTommy,chuckie:mallaChuckie,phil:mallaPhil,lil:mallalil,
 angelica:mallaAngelica,spike:mallaSpike};

/* --------------------------- burbujas de hablar --------------------------- */
function texturaBurbuja(txt){
 try{
  var cv=document.createElement('canvas');cv.width=256;cv.height=88;
  var g=cv.getContext('2d');
  g.fillStyle='#fffdf5';g.strokeStyle='#c98a3c';g.lineWidth=6;
  var r=20;
  g.beginPath();
  g.moveTo(10+r,10);g.lineTo(246-r,10);g.quadraticCurveTo(246,10,246,10+r);
  g.lineTo(246,58-r);g.quadraticCurveTo(246,58,246-r,58);
  g.lineTo(140,58);g.lineTo(124,80);g.lineTo(118,58);
  g.lineTo(10+r,58);g.quadraticCurveTo(10,58,10,58-r);
  g.lineTo(10,10+r);g.quadraticCurveTo(10,10,10+r,10);
  g.closePath();g.fill();g.stroke();
  g.fillStyle='#4a2f14';g.font='bold 24px system-ui';g.textAlign='center';g.textBaseline='middle';
  var t2=String(txt);
  g.fillText(t2.length>17?t2.slice(0,16)+'…':t2,128,34);
  var tx=new THREE.CanvasTexture(cv);tx.needsUpdate=true;return tx;
 }catch(e){return null}
}
function ponerBurbuja(a,txt,seg){
 try{
  if(!a||!a.g)return;
  var tx=texturaBurbuja(txt);if(!tx)return;
  if(!a.bb){
   var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthTest:false,depthWrite:false}));
   sp.scale.set(1.8,.62,1);sp.position.set(0,(a.alto||1.6)+0.7,0);
   a.g.add(sp);a.bb=sp;
  }else{a.bb.material.map=tx;a.bb.material.needsUpdate=true}
  a.bb.visible=true;a.bbT=seg||3;
 }catch(e){}
}

/* --------------------------------- HUD ------------------------------------ */
function crearHud(){
 if(document.getElementById('panHud'))return;
 var h=document.createElement('div');h.id='panHud';
 h.style.cssText='position:fixed;z-index:7;font-family:system-ui,sans-serif;left:50%;transform:translateX(-50%);'+
  'top:auto;bottom:calc(max(10px,env(safe-area-inset-bottom)) + 222px);background:#c9587cdd;color:#fff;padding:7px 11px;'+
  'border-radius:18px;font-weight:800;font-size:13px;max-width:calc(100vw - 16px);border:2px solid #ffffffaa;display:none;'+
  'pointer-events:none;text-shadow:0 1px 2px #000;white-space:nowrap;text-align:center;line-height:1.35';
 document.body.appendChild(h);
 var av=document.createElement('div');av.id='panAviso';
 av.style.cssText='position:fixed;z-index:7;font-family:system-ui,sans-serif;left:50%;transform:translateX(-50%);'+
  'bottom:calc(max(10px,env(safe-area-inset-bottom)) + 292px);background:#fffdf5ee;color:#4a2f14;'+
  'padding:9px 15px;border-radius:16px;font-weight:800;font-size:14px;max-width:268px;text-align:center;'+
  'opacity:0;transition:opacity .35s;pointer-events:none;border:3px solid #c98a3c';
 document.body.appendChild(av);
 var mp=document.createElement('div');mp.id='panMapa';
 mp.style.cssText='position:fixed;z-index:7;font-family:system-ui,sans-serif;right:10px;top:322px;'+
  'background:#fffdf0ee;border:3px solid #c98a3c;border-radius:14px;padding:5px;display:none;pointer-events:none';
 var cv=document.createElement('canvas');cv.id='panMapaCv';cv.width=152;cv.height=152;
 cv.style.cssText='display:block;width:152px;height:152px;border-radius:10px';
 mp.appendChild(cv);document.body.appendChild(mp);
 var fin=document.createElement('div');fin.id='panFin';
 fin.style.cssText='position:fixed;z-index:20;left:0;right:0;top:0;bottom:0;display:none;'+
  'background:rgba(40,20,40,.42);color:#fff;font-family:system-ui,sans-serif;flex-direction:column;'+
  'align-items:center;justify-content:center;text-align:center;padding:24px';
 fin.innerHTML='<div style="background:#c9587cf2;border-radius:24px;padding:22px 18px;max-width:330px;'+
  'box-shadow:0 10px 0 #0006,0 0 0 5px #ffffff44">'+
  '<div id="panFinT" style="font-size:32px;font-weight:900;text-shadow:0 3px 0 #96385a;line-height:1.15"></div>'+
  '<div id="panFinS" style="font-size:16px;font-weight:700;margin-top:12px;max-width:285px;line-height:1.4;margin-left:auto;margin-right:auto"></div>'+
  '<button id="panFinB" style="margin-top:26px;font:900 18px system-ui;padding:14px 26px;border-radius:16px;'+
  'border:4px solid #fff;background:#f6c445;color:#4a2f14">Jugar otra vez</button></div>';
 document.body.appendChild(fin);
 document.getElementById('panFinB').addEventListener('click',function(){location.reload()});
}
function pintarHud(){
 var h=document.getElementById('panHud');if(!h)return;
 var s=Math.max(0,Math.ceil(RT.tiempo));
 var mm=Math.floor(s/60),ss=s%60;
 var sub=RT.pistas<4?'Lleva a los 4 bebés a su sitio':
  (RT.torre<3?'Apila tres juguetes junto a la mesa':'¡Sube a la mesa por el chupón!');
 h.innerHTML='Pistas '+RT.pistas+'/4 &nbsp;·&nbsp; Torre '+RT.torre+'/3 &nbsp;·&nbsp; Siesta '+
  mm+':'+(ss<10?'0':'')+ss+
  '<div style="font-size:11px;font-weight:700;opacity:.92;margin-top:1px;white-space:normal;line-height:1.25;text-align:center">'+sub+'</div>';
}
function aviso(txt,ms){
 var el=document.getElementById('panAviso');if(!el)return;
 if(RT.mapaT>0){RT.avisoPend={txt:txt,ms:ms};return}
 el.style.display='block';
 el.textContent=txt;el.style.opacity='1';
 clearTimeout(RT.avisoT);RT.avisoT=setTimeout(function(){el.style.opacity='0'},ms||2400);
}
function pitido(f,dur,tipo){
 try{
  if(!RT.sonido)RT.sonido=new (window.AudioContext||window.webkitAudioContext)();
  var a=RT.sonido,o=a.createOscillator(),g=a.createGain();
  o.type=tipo||'sine';o.frequency.value=f;
  g.gain.setValueAtTime(0.09,a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001,a.currentTime+(dur||0.16));
  o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+(dur||0.16));
 }catch(e){}
}

/* -------------------------------- mapa ------------------------------------ */
var MAPA={cx:160,cz:164,r:136};
function dibujarMapa(){
 var cv=document.getElementById('panMapaCv');if(!cv)return;
 var g=cv.getContext('2d'),W=cv.width,H=cv.height,i;
 var esc=W/(MAPA.r*2);
 function px(x){return (x-(MAPA.cx-MAPA.r))*esc}
 function pz(z){return (z-(MAPA.cz-MAPA.r))*esc}
 g.fillStyle='#e3f2c8';g.fillRect(0,0,W,H);
 /* la valla del patio */
 g.strokeStyle='#a8813f';g.lineWidth=3;g.strokeRect(px(32),pz(44),(288-32)*esc,(284-44)*esc);
 g.fillStyle='#cfe4ab';g.fillRect(px(32),pz(44),(288-32)*esc,(284-44)*esc);
 /* casa */
 g.fillStyle='#f6f1e2';g.fillRect(px(64),pz(48),88*esc,60*esc);
 g.strokeStyle='#c98a3c';g.lineWidth=2;g.strokeRect(px(64),pz(48),88*esc,60*esc);
 g.fillStyle='#8a5a34';g.fillRect(px(104),pz(104),8*esc,6*esc);
 /* mesa: la meta */
 g.fillStyle='#8a5a34';g.fillRect(px(196),pz(117),16*esc,14*esc);
 g.fillStyle='#f7a8c4';g.beginPath();g.arc(px(204),pz(124),6,0,6.3);g.fill();
 g.strokeStyle='#c9587c';g.lineWidth=2;g.stroke();
 /* sofá, arenero, columpio, caseta, charco */
 g.fillStyle='#d97a52';g.fillRect(px(88),pz(148),16*esc,9*esc);
 g.fillStyle='#e8d59a';g.fillRect(px(142),pz(220),16*esc,16*esc);
 g.strokeStyle='#a8813f';g.lineWidth=1.6;g.strokeRect(px(142),pz(220),16*esc,16*esc);
 g.fillStyle='#8a5a34';g.fillRect(px(240),pz(200),4*esc,12*esc);g.fillRect(px(252),pz(200),4*esc,12*esc);
 g.fillStyle='#b5793a';g.fillRect(px(104),pz(238),12*esc,12*esc);
 g.fillStyle='#8ecae6';g.beginPath();g.arc(px(255),pz(124),6,0,6.3);g.fill();
 /* pistas pendientes */
 var COL={tommy:'#3f7fd6',chuckie:'#7fc94a',phil:'#8e5ad6',lil:'#e86a9a'};
 for(i=0;i<RT.bebes.length;i++){
  var b=RT.bebes[i],c=COL[b.id]||'#888';
  if(b.estado==='listo'){
   g.fillStyle=c;g.beginPath();g.arc(px(b.x),pz(b.z),5,0,6.3);g.fill();
  }else{
   g.fillStyle=c;g.beginPath();g.arc(px(b.x),pz(b.z),6,0,6.3);g.fill();
   g.strokeStyle='#4a2f14';g.lineWidth=2;g.stroke();
  }
 }
 /* Spike */
 if(RT.spike){g.fillStyle='#d9a066';g.beginPath();g.arc(px(RT.spike.x),pz(RT.spike.z),5,0,6.3);g.fill();
  g.strokeStyle='#4a2f14';g.lineWidth=1.6;g.stroke()}
 /* Angelica */
 if(RT.angelica){g.fillStyle='#8e4bbf';g.beginPath();g.arc(px(RT.angelica.x),pz(RT.angelica.z),6,0,6.3);g.fill();
  g.strokeStyle='#fff';g.lineWidth=2;g.stroke()}
 /* la marca de Spike */
 if(RT.galleta.t>0){
  g.strokeStyle='#e8503f';g.lineWidth=3;
  g.beginPath();g.moveTo(px(RT.galleta.x)-7,pz(RT.galleta.z)-7);g.lineTo(px(RT.galleta.x)+7,pz(RT.galleta.z)+7);
  g.moveTo(px(RT.galleta.x)+7,pz(RT.galleta.z)-7);g.lineTo(px(RT.galleta.x)-7,pz(RT.galleta.z)+7);g.stroke();
 }
 /* tú */
 var W2=win.__w;
 if(W2&&W2.me){
  var me=W2.me;
  g.save();g.translate(px(me.x),pz(me.z));g.rotate(-me.yaw);
  g.fillStyle='#e8503f';g.beginPath();g.moveTo(0,-9);g.lineTo(6,7);g.lineTo(0,3);g.lineTo(-6,7);g.closePath();g.fill();
  g.strokeStyle='#fff';g.lineWidth=2;g.stroke();g.restore();
 }
 g.strokeStyle='#c98a3c';g.lineWidth=3;g.strokeRect(1.5,1.5,W-3,H-3);
}

/* ------------------------------ herramientas ------------------------------ */
function conItem(id){
 try{var W=win.__w;if(!W||!W.me||!W.me.hot)return false;return W.me.hot[W.me.slot]===id}catch(e){return false}
}
function sueloRef(x,z,ref){
 var W=win.__w;if(!W||!W.get)return 16;
 var top=Math.min(SY-2,Math.floor((ref===undefined?18:ref)+2));
 for(var y=top;y>=1;y--){var t=W.get(Math.floor(x),y,Math.floor(z));if(t&&t!==B.AGUA)return y+1}
 return 16;
}
function usarSonaja(){
 var me=win.__w&&win.__w.me;if(!me)return false;
 var n=0,i,b;
 for(i=0;i<RT.bebes.length;i++){
  b=RT.bebes[i];
  if(b.estado!=='quieto')continue;
  if(Math.hypot(me.x-b.x,me.z-b.z)>28)continue;
  b.estado='sigue';b.avisoT=0;n++;
  ponerBurbuja(b,'¡Ya voy!',2.6);
 }
 RT.sonajas++;
 if(n>0){aviso('¡Sonaja! '+n+(n===1?' bebé te oyó':' bebés te oyeron')+' y te siguen',2600);
  pitido(880,.1);setTimeout(function(){pitido(1180,.1)},90)}
 else{aviso('La sonaja suena, pero no hay ningún bebé cerca',2200);pitido(660,.1)}
 return true;
}
function pistaPendienteCerca(x,z){
 var mejor=null,md=1e9,i,k;
 for(k in PISTAS_DEF){
  if(!PISTAS_DEF.hasOwnProperty(k))continue;
  var b=bebePorId(k);
  if(!b||b.estado==='listo')continue;
  var d=Math.hypot(x-PISTAS_DEF[k].x,z-PISTAS_DEF[k].z);
  if(d<md){md=d;mejor=k}
 }
 return mejor?{k:mejor,d:md}:null;
}
function usarGalleta(){
 var me=win.__w&&win.__w.me;if(!me)return false;
 RT.galletas++;
 var p=pistaPendienteCerca(me.x,me.z);
 if(!p){
  aviso('Spike olfatea y mueve la cola: ya tienes las cuatro pistas',2600);
  ponerBurbuja(RT.spike,'¡Guau!',2.4);pitido(760,.1);return true;
 }
 var d=PISTAS_DEF[p.k];
 RT.galleta={t:8,x:d.x,z:d.z,n:d.n,obj:null};
 if(RT.spike){ponerBurbuja(RT.spike,'¡Guau guau!',3);RT.spike.olfato=p.k}
 aviso('Spike huele la pista de '+d.n+': '+Math.round(p.d)+' bloques',3200);
 pitido(720,.09);setTimeout(function(){pitido(980,.09)},90);
 return true;
}
function usarCobija(){
 var me=win.__w&&win.__w.me;if(!me)return false;
 RT.cobijas++;
 RT.cobija.on=true;RT.cobija.t=6;
 if(!RT.cobija.obj){
  var g=new THREE.Group();
  caja3(g,1.5,.06,1.5,0x8ecae6,0,0,0);
  caja3(g,1.5,.06,.3,0xc9e8f7,0,.01,-.6);
  caja3(g,.3,.06,1.5,0xc9e8f7,0,.01,.6);
  RT.cobija.obj=g;
  if(RT.grupo)RT.grupo.add(g);
 }
 aviso('Bajo la cobija: Angelica no te ve durante seis segundos',2800);
 if(RT.angelica&&RT.angelica.estado==='persigue'){RT.angelica.estado='pasea';ponerBurbuja(RT.angelica,'¿Dónde está?',2.4)}
 pitido(420,.12);setTimeout(function(){pitido(360,.14)},110);
 return true;
}
function usarBiberon(){
 var W=win.__w,me=W&&W.me;if(!me)return false;
 RT.biberones++;
 me.hp=20;
 var emp=0;
 if(RT.angelica){
  var d=Math.hypot(me.x-RT.angelica.x,me.z-RT.angelica.z);
  if(d<9){
   var dx=RT.angelica.x-me.x,dz=RT.angelica.z-me.z,l=Math.hypot(dx,dz)||1;
   RT.angelica.x=Math.max(40,Math.min(280,RT.angelica.x+dx/l*10));
   RT.angelica.z=Math.max(50,Math.min(280,RT.angelica.z+dz/l*10));
   RT.angelica.g.position.set(RT.angelica.x,RT.angelica.y,RT.angelica.z);
   RT.angelica.estado='aturdida';RT.angelica.t=5;emp=1;
   ponerBurbuja(RT.angelica,'¡Puaj!',2.6);
  }
 }
 aviso(emp?'¡Biberón! Angelica sale disparada y se queda atontada':'¡Biberón! Ánimo al máximo otra vez',2600);
 pitido(880,.1);setTimeout(function(){pitido(1120,.12)},100);
 return true;
}
function usarMapa(){
 RT.mapas++;
 RT.mapaT=6;
 aviso('Mapa del patio: seis segundos',1600);
 pitido(980,.08);
 dibujarMapa();
 return true;
}
function usarBloque(){
 var W=win.__w,me=W&&W.me;if(!me)return false;
 var dMesa=Math.hypot(me.x-LUG.mesa.x,me.z-LUG.mesa.z);
 if(RT.pistas>=4&&RT.torre<3&&dMesa<13){
  var ty=17+RT.torre;
  try{W.setBlock(204,ty,133,ID_BLOQUE)}catch(e){return false}
  RT.torre++;
  RT.bloques++;
  aviso('Juguete apilado: torre '+RT.torre+' de 3',1800);
  pitido(560+RT.torre*120,.1);
  if(RT.torre>=3){
   aviso('¡La torre está lista! Sube a la mesa',3000);
   if(RT.bebes[0])ponerBurbuja(RT.bebes[0],'¡Súbete!',3);
  }
  return true;
 }
 var fx=-Math.sin(me.yaw),fz=-Math.cos(me.yaw);
 var bx=Math.floor(me.x+fx*2.4),bz=Math.floor(me.z+fz*2.4);
 var by=null,y;
 for(y=Math.floor(me.y+2.4);y>=1;y--){if((W.get(bx,y,bz)|0)!==0){by=y+1;break}}
 if(by===null||by>=SY-1){aviso('Aquí no cabe el bloque de juguete');pitido(200,.1);return false}
 if((W.get(bx,by,bz)|0)!==0){aviso('Ya hay algo en ese hueco');pitido(200,.1);return false}
 try{W.setBlock(bx,by,bz,ID_BLOQUE)}catch(e){return false}
 RT.bloques++;
 RT.bloquesPuestos[bx+','+by+','+bz]=1;
 aviso('Bloque de juguete colocado',1400);
 pitido(700,.08);
 return true;
}
function usarSeleccion(){
 if(conItem(ID_SONAJA))return usarSonaja();
 if(conItem(ID_GALLETA))return usarGalleta();
 if(conItem(ID_COBIJA))return usarCobija();
 if(conItem(ID_BIBERON))return usarBiberon();
 if(conItem(ID_MAPA))return usarMapa();
 if(conItem(ID_BLOQUE))return usarBloque();
 return false;
}

/* ---------------------------- objeto en la mano --------------------------- */
function crearMano(){
 var W=win.__w,cam=W&&W.camera;
 if(!cam||typeof THREE==='undefined'||RT.mano)return;
 var g=new THREE.Group();
 g.position.set(.30,-.28,-.52);
 var so=new THREE.Group();
 cil3(so,.035,.035,.2,0xf6c445,0,-.1,0,8);
 esfera3(so,.11,0xe8503f,0,.06,0,10);
 esfera3(so,.04,0xffffff,-.04,.1,-.08,6);
 so.name='sonaja';g.add(so);
 var ga=new THREE.Group();
 cil3(ga,.1,.1,.035,0xd9a45a,0,0,0,12);ga.rotation.x=Math.PI/2;
 esfera3(ga,.022,0x5a3a15,-.03,.02,-.05,6);esfera3(ga,.022,0x5a3a15,.03,.02,-.05,6);
 ga.name='galleta';g.add(ga);
 var co=new THREE.Group();
 caja3(co,.24,.03,.18,0x8ecae6,0,0,0);caja3(co,.24,.03,.05,0xc9e8f7,0,.01,.06);
 co.name='cobija';g.add(co);
 var bi=new THREE.Group();
 cil3(bi,.05,.05,.16,0xffffff,0,0,0,10);
 cil3(bi,.03,.04,.05,0xf2a3bd,0,.1,0,8);
 bi.name='biberon';g.add(bi);
 var mp=new THREE.Group();
 caja3(mp,.18,.02,.22,0xfffdf0,0,0,0);caja3(mp,.02,.025,.22,0xc9a24a,-.04,.005,0);
 mp.name='mapa';g.add(mp);
 var bl=new THREE.Group();
 caja3(bl,.18,.18,.18,0xf2a3bd,0,0,0);
 caja3(bl,.05,.05,.05,0xffffff,.04,.05,-.1);
 bl.name='bloque';g.add(bl);
 for(var i=0;i<g.children.length;i++)g.children[i].visible=false;
 cam.add(g);RT.mano=g;
}
function ajustarMano(){
 try{
  var W=win.__w;if(!W||!W.camera||!W.me)return;
  var cam=W.camera,t=W.me.hot[W.me.slot]|0;
  var nuestro=(t===ID_SONAJA||t===ID_GALLETA||t===ID_COBIJA||t===ID_BIBERON||t===ID_MAPA||t===ID_BLOQUE);
  var i,c;
  for(i=0;i<cam.children.length;i++){
   c=cam.children[i];
   if(!c.geometry||!c.geometry.parameters)continue;
   if(typeof c.geometry.parameters.width!=='number')continue;
   if(Math.abs(c.geometry.parameters.width-0.2)>1e-6)continue;
   if(c===RT.mano)continue;
   if(!c.material)continue;
   if(c.material.transparent!==true){c.material.transparent=true;c.material.needsUpdate=true}
   c.material.opacity=nuestro?0:1;
  }
  if(!RT.mano)crearMano();
  if(!RT.mano)return;
  var nombres={400:'sonaja',401:'galleta',402:'cobija',403:'biberon',404:'mapa',240:'bloque'};
  var cual=nombres[t]||'';
  for(i=0;i<RT.mano.children.length;i++)RT.mano.children[i].visible=(RT.mano.children[i].name===cual);
  RT.mano.visible=nuestro;
 }catch(e){}
}

/* ------------------------------- mundo vivo ------------------------------- */
function bebePorId(id){
 for(var i=0;i<RT.bebes.length;i++)if(RT.bebes[i].id===id)return RT.bebes[i];
 return null;
}
function contarListos(){var n=0,i;for(i=0;i<RT.bebes.length;i++)if(RT.bebes[i].estado==='listo')n++;return n}
function crearBebe(id){
 var def=PISTAS_DEF[id],m=MALLAS[id]();
 var b={id:id,nombre:def.n,g:m.g,piernas:m.piernas,brazos:m.brazos,cabeza:m.cabeza,alto:m.alto,
  x:def.ini[0],z:def.ini[1],y:16,estado:'quieto',fase:Math.random()*6.28,vel:0,bb:null,bbT:0,
  sitio:def.sitio,avisoT:0,trabajo:0};
 b.y=sueloRef(b.x,b.z,16);
 m.g.position.set(b.x,b.y,b.z);
 m.g.rotation.y=Math.atan2(160-b.x,180-b.z);
 RT.grupo.add(m.g);
 return b;
}
function darPista(b){
 var def=PISTAS_DEF[b.id];
 b.estado='listo';b.trabajo=0;
 RT.pistas=contarListos();
 ponerBurbuja(b,'¡Aquí está!',3);
 aviso('Pista '+RT.pistas+' de 4: '+def.texto,3200);
 pitido(700,.1);setTimeout(function(){pitido(940,.1)},100);setTimeout(function(){pitido(1180,.14)},210);
 if(RT.pistas>=4){
  aviso('¡Las cuatro pistas! Corre a la mesa y apila tres juguetes',4200);
  ponerBurbuja(b,'¡A la mesa!',4);
 }
}
function animarBebe(b,dt,t,me,W){
 var i;
 if(b.bbT>0){b.bbT-=dt;if(b.bbT<=0&&b.bb)b.bb.visible=false}
 if(b.avisoT>0)b.avisoT-=dt;
 var d=Math.hypot(me.x-b.x,me.z-b.z);

 if(b.estado==='quieto'){
  b.fase+=dt;
  b.g.position.y=b.y+Math.sin(b.fase*1.7)*0.04;
  if(b.cabeza)b.cabeza.rotation.y=Math.sin(b.fase*0.8)*0.4;
  if(b.piernas)for(i=0;i<b.piernas.length;i++)b.piernas[i].rotation.x=0;
  if(b.brazos)for(i=0;i<b.brazos.length;i++)b.brazos[i].rotation.x=0;
  if(d<5.5&&RT.fase==='juego'){
   b.estado='sigue';
   ponerBurbuja(b,'¡Hola!',2.6);
   aviso(b.nombre+' te sigue',2000);
   pitido(760,.1);
  }
  return;
 }

 if(b.estado==='sigue'){
  var def=PISTAS_DEF[b.id];
  var suSitio=Math.hypot(b.x-def.x,b.z-def.z)<4.6;
  var otro=(b.id==='phil')?'lil':(b.id==='lil'?'phil':null);
  if(suSitio){
   if(otro){
    var g=bebePorId(otro);
    if(g&&g.estado==='quieto'){
     if(b.avisoT<=0){
      b.avisoT=6;
      ponerBurbuja(b,'Necesito a mi gemelo',3);
      aviso(b.nombre+' no trabaja sin '+(otro==='phil'?'Phil':'Lil')+': búscalo',3000);
     }
     /* se queda esperando en el sitio */
     b.g.rotation.y=Math.atan2(me.x-b.x,me.z-b.z);
     return;
    }
   }
   if(b.trabajo<=0){b.trabajo=(otro&&bebePorId(otro)&&bebePorId(otro).estado!=='quieto')?1.0:1.8;
    ponerBurbuja(b,'¡Manos a la obra!',2.6)}
   b.trabajo-=dt;
   b.fase+=dt*10;
   if(b.brazos)for(i=0;i<b.brazos.length;i++)b.brazos[i].rotation.x=Math.sin(b.fase*1.6)*0.9-0.4;
   if(b.piernas)for(i=0;i<b.piernas.length;i++)b.piernas[i].rotation.x=0;
   if(b.trabajo<=0)darPista(b);
   return;
  }
  /* seguir al jugador */
  var tx=me.x+Math.sin(me.yaw+2.4)*1.9,tz=me.z+Math.cos(me.yaw+2.4)*1.9;
  var dx=tx-b.x,dz=tz-b.z,dd=Math.hypot(dx,dz);
  var sp=dd>13?6.2:3.6;
  if(dd>0.7){
   var st=Math.min(sp*dt,dd);
   var nx=b.x+dx/dd*st,nz=b.z+dz/dd*st;
   var bloq=false;
   try{if(W.solidBox)bloq=!!W.solidBox(nx,b.y+1.05,nz,0.3)}catch(e){}
   if(!bloq){b.x=nx;b.z=nz;b.atasco=0}
   else{
    var bx=false,bz=false;
    try{if(W.solidBox)bx=!!W.solidBox(nx,b.y+1.05,b.z,0.3)}catch(e){}
    try{if(W.solidBox)bz=!!W.solidBox(b.x,b.y+1.05,nz,0.3)}catch(e){}
    if(!bx){b.x=nx;b.atasco=0}else if(!bz){b.z=nz;b.atasco=0}
    else{b.atasco=(b.atasco||0)+dt;if(b.atasco>0.5){b.x=nx;b.z=nz;b.y+=1.3;b.atasco=0}}
   }
   b.g.rotation.y=Math.atan2(dx,dz);
   b.vel=sp;
  }else b.vel=0;
  b.y+=(sueloRef(b.x,b.z,b.y)-b.y)*Math.min(1,dt*8);
  b.g.position.set(b.x,b.y,b.z);
  b.fase+=dt*(b.vel>0?9:2.2);
  var sw=Math.sin(b.fase)*(b.vel>0?0.6:0.04);
  if(b.piernas)for(i=0;i<b.piernas.length;i++)b.piernas[i].rotation.x=(i%2?sw:-sw);
  if(b.brazos)for(i=0;i<b.brazos.length;i++)b.brazos[i].rotation.x=(i%2?-sw*0.7:sw*0.7);
  if(b.cabeza)b.cabeza.rotation.y=0;
  return;
 }

 if(b.estado==='listo'){
  b.fase+=dt;
  b.g.position.y=b.y+Math.abs(Math.sin(b.fase*2.4))*0.16;
  if(b.brazos){b.brazos[0].rotation.x=-2.1;b.brazos[1].rotation.x=-2.1}
  if(b.cabeza)b.cabeza.rotation.y=Math.sin(b.fase*0.9)*0.35;
  return;
 }
}

/* Angelica: pasea cerca de la mesa, persigue y roba */
function animarAngelica(dt,t,me,W){
 var a=RT.angelica;if(!a)return;
 var i,d=Math.hypot(me.x-a.x,me.z-a.z);
 if(a.t>0)a.t-=dt;
 if(a.bbT>0){a.bbT-=dt;if(a.bbT<=0&&a.bb)a.bb.visible=false}
 if(a.estado==='aturdida'){
  a.fase+=dt*3;
  a.g.rotation.z=Math.sin(a.fase*2)*0.25;
  if(a.t<=0){a.estado='pasea';a.g.rotation.z=0}
  return;
 }
 if(a.estado==='pasea'){
  if(!RT.cobija.on&&d<15&&RT.fase==='juego'&&a.t<=0){
   a.estado='persigue';
   ponerBurbuja(a,'¡Te vi!',2.6);
   pitido(300,.14,'square');
  }
 }
 if(a.estado==='persigue'){
  if(RT.cobija.on||d>24){a.estado='pasea';a.t=1.2;a.wp=null;return}
 }
 var tx,tz,sp;
 if(a.estado==='persigue'){tx=me.x;tz=me.z;sp=4.0}
 else{
  if(!a.wp||Math.hypot(a.x-a.wp[0],a.z-a.wp[1])<1.6){
   var ang=Math.random()*6.283,r=8+Math.random()*14;
   a.wp=[LUG.mesa.x+Math.cos(ang)*r,LUG.mesa.z+Math.sin(ang)*r];
  }
  tx=a.wp[0];tz=a.wp[1];sp=2.1;
 }
 var dx=tx-a.x,dz=tz-a.z,dd=Math.hypot(dx,dz);
 if(dd>0.5){
  var st=Math.min(sp*dt,dd);
  var nx=a.x+dx/dd*st,nz=a.z+dz/dd*st;
  var bloq=false;
  try{if(W.solidBox)bloq=!!W.solidBox(nx,a.y+1.1,nz,0.32)}catch(e){}
  if(!bloq){a.x=nx;a.z=nz;a.atasco=0}
  else{
   var bx=false,bz=false;
   try{if(W.solidBox)bx=!!W.solidBox(nx,a.y+1.1,a.z,0.32)}catch(e){}
   try{if(W.solidBox)bz=!!W.solidBox(a.x,a.y+1.1,nz,0.32)}catch(e){}
   if(!bx){a.x=nx;a.atasco=0}else if(!bz){a.z=nz;a.atasco=0}
   else{a.atasco=(a.atasco||0)+dt;if(a.atasco>0.6){a.x=nx;a.z=nz;a.y+=1.3;a.atasco=0}}
  }
  a.g.rotation.y=Math.atan2(dx,dz);
  a.vel=sp;
 }else a.vel=0;
 a.y+=(sueloRef(a.x,a.z,a.y)-a.y)*Math.min(1,dt*8);
 a.g.position.set(a.x,a.y,a.z);
 a.fase+=dt*(a.vel>0?9:2);
 var sw=Math.sin(a.fase)*(a.vel>0?0.66:0.04);
 if(a.piernas)for(i=0;i<a.piernas.length;i++)a.piernas[i].rotation.x=(i%2?sw:-sw);
 if(a.brazos)for(i=0;i<a.brazos.length;i++)a.brazos[i].rotation.x=(i%2?-sw*0.8:sw*0.8);
 if(a.estado==='persigue'&&d<1.6&&a.t<=0)robar(me);
}
function robar(me){
 var a=RT.angelica;
 a.t=5;a.estado='pasea';a.wp=null;
 RT.sustos++;
 var robada=null,i;
 for(i=RT.bebes.length-1;i>=0;i--){
  if(RT.bebes[i].estado==='listo'){robada=RT.bebes[i];break}
 }
 if(robada){
  robada.estado='sigue';
  RT.pistas=contarListos();
  RT.robos++;
  RT.tiempo=Math.max(1,RT.tiempo-20);
  ponerBurbuja(a,'¡Mío, bebé!',3);
  ponerBurbuja(robada,'¡Devuélvelo!',2.6);
  aviso('Angelica te quitó la pista de '+robada.nombre+' y te robó 20 segundos de siesta',3600);
  pitido(240,.18,'square');setTimeout(function(){pitido(200,.22,'square')},160);
 }else{
  RT.tiempo=Math.max(1,RT.tiempo-10);
  ponerBurbuja(a,'¡No tienes nada!',2.6);
  aviso('Angelica te empujó: 10 segundos menos de siesta',2600);
  pitido(240,.16,'square');
 }
 try{
  var dx=me.x-a.x,dz=me.z-a.z,l=Math.hypot(dx,dz)||1;
  me.x+=dx/l*2.2;me.z+=dz/l*2.2;
 }catch(e){}
}

/* Spike: sigue, olfatea y avisa */
function animarSpike(dt,t,me,W){
 var s=RT.spike;if(!s)return;
 var i,d=Math.hypot(me.x-s.x,me.z-s.z);
 if(s.bbT>0){s.bbT-=dt;if(s.bbT<=0&&s.bb)s.bb.visible=false}
 if(s.ladridoT>0)s.ladridoT-=dt;
 if(RT.galleta.t>0&&!s.olfato){s.olfato=RT.galleta.n}
 var tx,tz,sp;
 if(RT.galleta.t>0){tx=RT.galleta.x;tz=RT.galleta.z;sp=5.2}
 else if(d<22){tx=me.x+Math.sin(me.yaw+2.9)*2.6;tz=me.z+Math.cos(me.yaw+2.9)*2.6;sp=d>7?5.4:3.2}
 else{tx=112;tz=246;sp=2.6}
 var dx=tx-s.x,dz=tz-s.z,dd=Math.hypot(dx,dz);
 if(dd>0.8){
  var st=Math.min(sp*dt,dd);
  var nx=s.x+dx/dd*st,nz=s.z+dz/dd*st;
  var bloq=false;
  try{if(W.solidBox)bloq=!!W.solidBox(nx,s.y+0.7,nz,0.28)}catch(e){}
  if(!bloq){s.x=nx;s.z=nz;s.atasco=0}
  else{
   var bx=false,bz=false;
   try{if(W.solidBox)bx=!!W.solidBox(nx,s.y+0.7,s.z,0.28)}catch(e){}
   try{if(W.solidBox)bz=!!W.solidBox(s.x,s.y+0.7,nz,0.28)}catch(e){}
   if(!bx){s.x=nx;s.atasco=0}else if(!bz){s.z=nz;s.atasco=0}
   else{s.atasco=(s.atasco||0)+dt;if(s.atasco>0.6){s.x=nx;s.z=nz;s.y+=1.3;s.atasco=0}}
  }
  s.g.rotation.y=Math.atan2(dx,dz);
  s.vel=sp;
 }else s.vel=0;
 s.y+=(sueloRef(s.x,s.z,s.y)-s.y)*Math.min(1,dt*8);
 s.g.position.set(s.x,s.y,s.z);
 s.fase+=dt*(s.vel>0?11:2);
 var sw=Math.sin(s.fase)*(s.vel>0?0.6:0.05);
 if(s.piernas)for(i=0;i<s.piernas.length;i++)s.piernas[i].rotation.x=(i%2?sw:-sw);
 /* ladra si Angelica se acerca */
 if(RT.angelica&&!RT.cobija.on&&s.ladridoT<=0){
  var da=Math.hypot(me.x-RT.angelica.x,me.z-RT.angelica.z);
  if(da<11){s.ladridoT=4;ponerBurbuja(s,'¡Guau guau!',2.4);pitido(520,.07,'square');setTimeout(function(){pitido(520,.07,'square')},120)}
 }
}

/* ------------------------------- objetos vivos ---------------------------- */
function animarMundo(dt,t){
 var i;
 for(i=0;i<RT.balanceo.length;i++){
  var b=RT.balanceo[i];
  b.obj.rotation.x=Math.sin(t*1.5+b.fase)*0.22;
 }
 for(i=0;i<RT.mariposas.length;i++){
  var m=RT.mariposas[i],a=t*m.v+m.fase;
  m.obj.position.set(m.cx+Math.cos(a)*m.r,m.cy+Math.sin(a*2.3)*0.6,m.cz+Math.sin(a)*m.r);
  m.obj.rotation.y=-a;
  m.obj.rotation.z=Math.sin(a*3)*0.3;
 }
 if(RT.chupon){
  RT.chupon.rotation.y=t*0.9;
  RT.chupon.position.y=24.45+Math.sin(t*1.6)*0.08;
 }
 if(RT.estrella){
  RT.estrella.rotation.y=t*1.4;
  RT.estrella.position.y=29+Math.sin(t*1.9)*0.35;
 }
 if(RT.cobija.on){
  RT.cobija.t-=dt;
  var W=win.__w,me=W&&W.me;
  if(RT.cobija.obj&&me)RT.cobija.obj.position.set(me.x,me.y+1.95,me.z);
  if(RT.cobija.t<=0){
   RT.cobija.on=false;
   if(RT.cobija.obj)RT.cobija.obj.visible=false;
   aviso('Sales de la cobija',1800);
  }
 }
 if(RT.galleta.t>0){
  RT.galleta.t-=dt;
  if(RT.galleta.t<=0){RT.galleta.n='';if(RT.spike)RT.spike.olfato=null}
 }
}

/* ----------------------------- fin de partida ----------------------------- */
function victoria(){
 if(RT.fin)return;
 RT.fin=true;RT.ganado=true;RT.fase='victoria';RT.trepando=false;
 var s=Math.max(0,Math.ceil(RT.tiempo)),mm=Math.floor(s/60),ss=s%60;
 var T=document.getElementById('panFinT'),S=document.getElementById('panFinS'),F=document.getElementById('panFin');
 if(T)T.textContent='¡Chupón rescatado!';
 if(S)S.textContent='Los cuatro bebés dieron su pista, la torre aguantó y subiste a la mesa con '+
  (mm+':'+(ss<10?'0':'')+ss)+' de siesta. Angelica te atrapó '+RT.sustos+
  (RT.sustos===1?' vez.':' veces.');
 if(F)F.style.display='flex';
 aviso('¡Ganaste! El chupón de Tommy está a salvo',4200);
 pitido(660,.14);setTimeout(function(){pitido(880,.14)},140);setTimeout(function(){pitido(1180,.24)},300);
}
function derrota(){
 if(RT.fin)return;
 RT.fin=true;RT.ganado=false;RT.fase='derrota';
 var T=document.getElementById('panFinT'),S=document.getElementById('panFinS'),F=document.getElementById('panFin');
 if(T)T.textContent='Se acabó la siesta';
 if(S)S.textContent='Llegaste con '+RT.pistas+' de 4 pistas y '+RT.torre+' de 3 juguetes. '+
  'Angelica se quedó con el chupón. Vuelve a intentarlo.';
 if(F)F.style.display='flex';
 pitido(300,.2,'triangle');setTimeout(function(){pitido(220,.3,'triangle')},200);
}
function empezarTrepa(me){
 if(RT.trepando||RT.fin)return;
 RT.trepando=true;RT.trepaT=0;
 RT.trepa={x0:me.x,y0:me.y,z0:me.z};
 if(RT.bebes[0])ponerBurbuja(RT.bebes[0],'¡Súbete!',3);
 aviso('Subiendo la torre de juguetes...',2200);
 pitido(520,.1);setTimeout(function(){pitido(700,.1)},120);
}
function animarTrepa(dt,me){
 if(!RT.trepando)return;
 RT.trepaT+=dt;
 var k=Math.min(1,RT.trepaT/1.9);
 var s=RT.trepa||{x0:me.x,y0:me.y,z0:me.z};
 /* primero sube en vertical junto a la torre, y solo arriba se corre a la mesa:
    así no atraviesa el tablero */
 var kv=Math.min(1,k/0.55),kh=Math.max(0,(k-0.55)/0.45);
 me.x=s.x0+(204-s.x0)*kh;
 me.z=s.z0+(124-s.z0)*kh;
 me.y=s.y0+(24.6-s.y0)*(kv*kv*(3-2*kv));
 if(k>=1)me.y=24.02;
 me.vy=0;me.vx=0;me.vz=0;me.ground=false;
 if(k>=1){
  RT.trepando=false;
  if(RT.chupon)RT.chupon.visible=false;
  if(RT.estrella)RT.estrella.visible=false;
  victoria();
 }
}

/* ---------------------------------- tick ---------------------------------- */
function tick(dt,t){
 var W=win.__w;if(!W||mundoActual()!=='panales')return;
 var me=W.me;if(!me)return;
 var nm=document.getElementById('nm');
 var jugando=!!(nm&&getComputedStyle(nm).display==='none');
 var hud=document.getElementById('panHud');
 if(hud)hud.style.display=(jugando&&!RT.fin)?'block':'none';
 try{
  var sc=W.camera&&W.camera.parent;
  if(sc&&sc.fog){sc.fog.near=62;sc.fog.far=150;sc.fog.color.setHex(0xcfe9ff)}
  if(sc&&sc.background&&sc.background.setHex)sc.background.setHex(0xa9e2ff);
  if(W.uLight)W.uLight.value=1;
 }catch(e){}
 aparcarBots(W);
 if(!win.MUNDO_DRON||win.MUNDO_DRON.__mundo!=='panales')dronInstalar();
 RT.tic+=dt;
 if(RT.tic>0.05){RT.tic=0;ajustarMano()}
 animarMundo(dt,t);
 if(!jugando||RT.fin)return;
 if(RT.fase==='menu'){
  RT.fase='juego';
  aviso('Angelica escondió el chupón de Tommy en la mesa. Busca a los cuatro bebés',5400);
  if(RT.bebes[0])ponerBurbuja(RT.bebes[0],'¡Vamos!',6);
 }
 RT.tiempo-=dt;
 if(RT.tiempo<=0){RT.tiempo=0;derrota();pintarHud();return}
 var i;
 for(i=0;i<RT.bebes.length;i++)animarBebe(RT.bebes[i],dt,t,me,W);
 animarAngelica(dt,t,me,W);
 animarSpike(dt,t,me,W);
 animarTrepa(dt,me);
 /* mapa encendido */
 var mp=document.getElementById('panMapa');
 var av=document.getElementById('panAviso');
 if(mp){
  if(RT.mapaT>0){
   RT.mapaT-=dt;mp.style.display='block';
   if(av)av.style.display='none';
   if(Math.floor(RT.mapaT*5)!==RT._mpDraw){RT._mpDraw=Math.floor(RT.mapaT*5);dibujarMapa()}
   if(RT.mapaT<=0)mp.style.display='none';
  }else if(mp.style.display!=='none'){
   mp.style.display='none';
   if(av)av.style.display='block';
   if(RT.avisoPend){var p=RT.avisoPend;RT.avisoPend=null;aviso(p.txt,p.ms)}
  }
 }
 /* la torre lista y el jugador junto a la mesa: a subir */
 if(RT.pistas>=4&&RT.torre>=3&&!RT.trepando&&Math.hypot(me.x-LUG.mesa.x,me.z-LUG.mesa.z)<10){
  empezarTrepa(me);
 }
 pintarHud();
}

/* -------------------------------- arranque -------------------------------- */
function aparcarBots(W){
 try{
  var Bs=W.bots;if(!Bs||!Bs.length)return;
  for(var i=0;i<Bs.length;i++){
   var b=Bs[i];
   if(!b.__panPark){b.__panPark=1;RT.botsPark++}
   b.x=-600-i*4;b.z=-600;b.y=20;
   b.wait=1e12;b.job={type:'look',until:1e12,x:b.x,z:b.z};
   b.rescT=performance.now()+1e12;
   if(b.g){b.g.visible=false;b.g.position.set(b.x,b.y,b.z)}
  }
 }catch(e){}
}
function crearMundoVivo(W,scene){
 var i;
 RT.grupo=new THREE.Group();scene.add(RT.grupo);
 RT.balanceo=[];RT.mariposas=[];
 /* flores */
 var COLS=[0xff9ec7,0xffe066,0xff8f6b,0xa8d8ff,0xd9b3ff,0xfff3f3];
 for(i=0;i<FLORES.length;i++){
  var f=FLORES[i],g=new THREE.Group();
  caja3(g,.045,.26,.045,0x5fbf6a,0,-.13,0);
  var col=COLS[Math.floor(sh(Math.floor(f[0]),Math.floor(f[2]),7)*COLS.length)%COLS.length];
  esfera3(g,.1,col,0,.02,0,7);
  esfera3(g,.045,0xfff3a0,0,.04,0,6);
  g.position.set(f[0],f[1]+0.13,f[2]);
  RT.grupo.add(g);
 }
 /* mariposas */
 var MC=[0xffd23f,0xff9ec7,0xa8d8ff,0xffe066];
 for(i=0;i<8;i++){
  var mg=new THREE.Group();
  caja3(mg,.32,.03,.24,MC[i%MC.length],-.16,0,0);
  caja3(mg,.32,.03,.24,MC[i%MC.length],.16,0,0);
  caja3(mg,.07,.07,.15,0x4a2f14,0,0,.02);
  mg.position.set(150+i*4,19+i*0.3,170+i*2);
  RT.grupo.add(mg);
  RT.mariposas.push({obj:mg,cx:150+i*5,cy:19+i*0.7,cz:172+i*3,r:5+i*0.7,fase:i*1.1,v:0.5+i*0.08});
 }
 /* columpios */
 for(i=0;i<COLUMPIOS.length;i++){
  var c=COLUMPIOS[i],cg=new THREE.Group();
  caja3(cg,.025,1.7,.025,0x9a9a9a,-.36,-.85,0);
  caja3(cg,.025,1.7,.025,0x9a9a9a,.36,-.85,0);
  caja3(cg,.95,.08,.42,0xf08a3c,0,0,0);
  cg.position.set(c.x,c.y,c.z);
  RT.grupo.add(cg);
  RT.balanceo.push({obj:cg,fase:i*1.4});
 }
 /* tendedero: dos sábanas colgadas */
 for(i=0;i<2;i++){
  var sh2=new THREE.Group();
  caja3(sh2,4.2,3.2,.06,i?0xfff6d8:0xd8f0ff,0,-1.7,0);
  caja3(sh2,4.2,.12,.1,0xffffff,0,-0.1,0);
  sh2.position.set(176.5+(i?0:0),25.2,172+i*13);
  sh2.rotation.y=0.02*(i?1:-1);
  RT.grupo.add(sh2);
  RT.balanceo.push({obj:sh2,fase:1+i});
 }
 /* ---- cosas de adultos, enormes al lado de un bebé ---- */
 /* zapato */
 var zap=new THREE.Group();
 caja3(zap,2.6,.9,1.4,0x6a4a8a,0,.45,0);
 esfera3(zap,.75,0x6a4a8a,1.35,.42,0,12);
 caja3(zap,1.2,1.3,1.2,0x6a4a8a,0,1.4,.2);
 caja3(zap,1.5,.18,1.6,0x3a2a52,0,.09,0);
 zap.position.set(72,16.1,168);zap.rotation.y=.5;
 RT.grupo.add(zap);
 /* pelota de playa */
 var pel=new THREE.Group();
 esfera3(pel,1.5,0xffffff,0,0,0,16);
 var fr=[0xe8503f,0x3f7fd6,0xf6c445];
 for(i=0;i<3;i++){
  var seg=new THREE.Mesh(new THREE.SphereGeometry(1.52,16,12,0,Math.PI/3,i*Math.PI/3,Math.PI/3),mat(fr[i]));
  pel.add(seg);
 }
 pel.position.set(74,17.6,200);
 RT.grupo.add(pel);
 RT.balanceo.push({obj:pel,fase:2});
 /* triciclo */
 var tri=new THREE.Group();
 var r1=new THREE.Mesh(new THREE.TorusGeometry(.62,.12,8,16),mat(0x2a2a2a));
 r1.position.set(0,.62,-1.1);tri.add(r1);
 var r2=new THREE.Mesh(new THREE.TorusGeometry(.42,.1,8,14),mat(0x2a2a2a));
 r2.position.set(0,.42,1.15);tri.add(r2);
 caja3(tri,.5,.16,2.1,0xe8503f,0,.9,0);
 caja3(tri,.16,.7,.16,0x9a9a9a,0,1.3,-1.0);
 caja3(tri,.9,.1,.1,0x9a9a9a,0,1.66,-1.0);
 caja3(tri,.5,.1,.5,0xe8503f,0,1.2,1.0);
 tri.position.set(224,16.2,172);tri.rotation.y=-.7;
 RT.grupo.add(tri);
 /* taza volcada */
 var tz=new THREE.Group();
 cil3(tz,.85,.7,1.4,0xffffff,0,.7,0,14);
 var asa=new THREE.Mesh(new THREE.TorusGeometry(.42,.1,8,12),mat(0xffffff));
 asa.position.set(.85,.7,0);asa.rotation.y=Math.PI/2;tz.add(asa);
 tz.position.set(176,16.4,146);tz.rotation.z=Math.PI/2.2;tz.rotation.y=.4;
 RT.grupo.add(tz);
 /* pato de goma en el charco */
 var pato=new THREE.Group();
 esfera3(pato,.5,0xf6c445,0,.5,0,14);
 esfera3(pato,.3,0xf6c445,0,.95,-.34,12);
 var pico=new THREE.Mesh(new THREE.ConeGeometry(.18,.36,8),mat(0xf08a3c));
 pico.rotation.x=Math.PI/2;pico.position.set(0,.92,-.66);pato.add(pico);
 esfera3(pato,.06,0x10233f,-.14,1.02,-.52,6);esfera3(pato,.06,0x10233f,.14,1.02,-.52,6);
 pato.position.set(255,16.1,126);
 RT.grupo.add(pato);
 RT.balanceo.push({obj:pato,fase:0.7});
 /* coche de juguete */
 var coche=new THREE.Group();
 caja3(coche,1.9,.7,1.0,0xe8503f,0,.55,0);
 caja3(coche,1.0,.55,.95,0xf6c445,0,1.15,.05);
 var ru1=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.2,12),mat(0x2a2a2a));
 ru1.rotation.z=Math.PI/2;ru1.position.set(.65,.34,.55);coche.add(ru1);
 var ru2=ru1.clone();ru2.position.set(-.65,.34,.55);coche.add(ru2);
 var ru3=ru1.clone();ru3.position.set(.65,.34,-.55);coche.add(ru3);
 var ru4=ru1.clone();ru4.position.set(-.65,.34,-.55);coche.add(ru4);
 coche.position.set(176,16.2,214);coche.rotation.y=.5;
 RT.grupo.add(coche);
 /* torre de bloques de colores */
 var tor=new THREE.Group();
 var BC=[0xe8503f,0x3f7fd6,0x5fbf6a,0xf6c445];
 for(i=0;i<4;i++)caja3(tor,.9,.9,.9,BC[i],0,.45+i*.9,0);
 tor.position.set(132,16.1,196);tor.rotation.y=.4;
 RT.grupo.add(tor);
 /* regadera */
 var reg=new THREE.Group();
 cil3(reg,.55,.65,1.2,0x5fbf6a,0,.6,0,12);
 caja3(reg,.9,.12,.14,0x5fbf6a,.7,.85,0);
 caja3(reg,.3,.5,.1,0x5fbf6a,1.15,.6,0);
 reg.position.set(168,16.1,236);
 RT.grupo.add(reg);
 /* pelota pequeña */
 var pel2=new THREE.Group();
 esfera3(pel2,.55,0xe8503f,0,0,0,14);
 esfera3(pel2,.2,0xffffff,0,.42,-.2,8);
 pel2.position.set(200,16.6,180);
 RT.grupo.add(pel2);
 RT.balanceo.push({obj:pel2,fase:1.3});
 /* cesta del picnic */
 var ces=new THREE.Group();
 caja3(ces,1.0,.7,.7,0xb5793a,0,.35,0);
 caja3(ces,1.1,.12,.8,0x8a5a2a,0,.74,0);
 caja3(ces,.14,.5,.14,0x8a5a2a,-.3,.6,0);
 ces.position.set(150,17.1,166);ces.rotation.y=.3;
 RT.grupo.add(ces);
 /* gnomito del jardín */
 var gno=new THREE.Group();
 cil3(gno,.36,.42,.7,0x3f7fd6,0,.35,0,10);
 esfera3(gno,.24,0xf7cfae,0,.85,0,12);
 esfera3(gno,.34,0xe8503f,0,.95,0,10);
 esfera3(gno,.09,0xffffff,0,1.15,0,8);
 gno.position.set(128,16.1,172);
 RT.grupo.add(gno);
 /* cubo y pala del arenero */
 var cub=new THREE.Group();
 caja3(cub,.7,.6,.7,0xf6c445,0,.3,0);
 caja3(cub,.76,.08,.76,0xe8503f,0,.62,0);
 cub.position.set(157,16.6,232);cub.rotation.y=.6;
 RT.grupo.add(cub);
 /* manguera: tramos cortos siguiendo una curva */
 var hx0=150,hz0=114;
 for(i=0;i<16;i++){
  var ang2=i/16*3.2;
  var px2=hx0+(i/16)*(252-hx0)+Math.cos(ang2)*3.5;
  var pz2=hz0+(i/16)*(124-hz0)+Math.sin(ang2)*3.5;
  var seg2=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,.75,8),mat(0x2f7a3a));
  seg2.position.set(px2,16.5,pz2);
  seg2.rotation.z=Math.PI/2;
  seg2.rotation.y=ang2;
  RT.grupo.add(seg2);
 }
 /* el chupón, la meta, sobre la mesa: grande para que se vea desde el suelo */
 var chu=new THREE.Group();
 var aro=new THREE.Mesh(new THREE.TorusGeometry(.9,.24,10,20),mat(0xf7a8c4));
 aro.rotation.x=Math.PI/2;chu.add(aro);
 cil3(chu,.3,.3,.3,0xe88aa6,0,.2,0,12);
 esfera3(chu,.52,0xfff2b8,0,.72,0,14);
 esfera3(chu,.3,0xffffff,0,.86,0,10);
 chu.position.set(204,24.45,124);
 RT.grupo.add(chu);RT.chupon=chu;
 /* la estrella que marca la meta desde lejos */
 var est=new THREE.Mesh(new THREE.OctahedronGeometry(.55),mat(0xffe066));
 est.position.set(204,29,124);
 RT.grupo.add(est);RT.estrella=est;
 /* el vaso de adulto sobre la mesa, de cristal */
 var vas=new THREE.Group();
 cil3(vas,.75,.65,1.9,0xbfe6ff,0,.95,0,14);
 cil3(vas,.62,.55,1.2,0x8ecae6,0,.7,0,14);
 vas.position.set(198.5,24,129);
 RT.grupo.add(vas);
 /* ---- personajes ---- */
 RT.bebes=[crearBebe('tommy'),crearBebe('chuckie'),crearBebe('phil'),crearBebe('lil')];
 var am=MALLAS.angelica();
 RT.angelica={id:'angelica',nombre:'Angelica',g:am.g,piernas:am.piernas,brazos:am.brazos,
  cabeza:am.cabeza,alto:am.alto,x:204,z:152,y:16,estado:'pasea',fase:0,vel:0,bb:null,bbT:0,
  t:2,wp:null,atasco:0};
 RT.angelica.y=sueloRef(204,152,16);
 am.g.position.set(RT.angelica.x,RT.angelica.y,RT.angelica.z);
 RT.grupo.add(am.g);
 var sm=MALLAS.spike();
 RT.spike={id:'spike',nombre:'Spike',g:sm.g,piernas:sm.piernas,brazos:[],cabeza:sm.cabeza,
  alto:sm.alto,x:112,z:246,y:16,estado:'sigue',fase:0,vel:0,bb:null,bbT:0,ladridoT:0,olfato:null,atasco:0};
 RT.spike.y=sueloRef(112,246,16);
 sm.g.position.set(RT.spike.x,RT.spike.y,RT.spike.z);
 RT.grupo.add(sm.g);
}
function arrancar(){
 var W=win.__w;
 if(!W||!W.WORLD||!W.camera){setTimeout(arrancar,250);return}
 if(mundoActual()!=='panales')return;
 if(RT.listo)return;
 var scene=W.camera.parent;
 if(!scene||typeof THREE==='undefined'){setTimeout(arrancar,300);return}
 RT.listo=true;
 /* el motor recalcula cielo y luz antes de pintar: se fija en su propio gancho */
 try{
  scene.onBeforeRender=function(){
   try{
    if(scene.background&&scene.background.isColor)scene.background.setHex(0xa9e2ff);
    if(scene.fog)scene.fog.color.setHex(0xcfe9ff);
    if(W.uLight)W.uLight.value=1;
   }catch(e){}
  };
 }catch(e){}
 try{crearMundoVivo(W,scene)}catch(e){console.warn('[panales] mundo vivo',e)}
 try{
  var me=W.me;
  me.x=160.5;me.z=182.5;me.y=sueloRef(160.5,182.5,18);
  var fx=LUG.mesa.x-me.x,fz=LUG.mesa.z-me.z;
  me.yaw=Math.atan2(-fx,-fz);me.pitch=0.02;me.vx=0;me.vy=0;me.vz=0;
  for(var i=0;i<9;i++){me.hot[i]=BARRA[i];me.dur[i]=0}
 }catch(e){}
 crearHud();pintarHud();dronInstalar();
 engancharAvisoRomper();
 var t0=performance.now();
 function paso(t){
  var dt=Math.min(0.05,(t-t0)/1000);t0=t;
  try{tick(dt,t/1000)}catch(e){}
  requestAnimationFrame(paso);
 }
 requestAnimationFrame(paso);
}
function engancharBarra(){
 if(typeof document==='undefined')return;
 var cv=document.querySelector('canvas');
 if(!cv||cv.__panBarra)return;
 cv.__panBarra=true;
 cv.addEventListener('pointerdown',function(e){
  try{
   if(mundoActual()!=='panales')return;
   if(RT.fin)return;
   if(usarSeleccion()){e.preventDefault();e.stopPropagation();return}
  }catch(_){}
 },true);
}
setTimeout(engancharBarra,1200);
setTimeout(engancharBarra,4500);

/* ---------------------- el escenario no se rompe --------------------------- */
/* Todo lo que puso el mundo (casa, mesa, sofá, columpio, vallas, árboles,
   macetas) queda por encima del suelo natural: si el jugador intenta picarlo,
   se le avisa y no se rompe. Solo se pueden quitar los juguetes que él mismo
   colocó. */
function esDelMundo(x,y,z){
 try{
  var W=win.__w;if(!W||!W.get)return false;
  var h=16;
  for(var yy=SY-3;yy>=1;yy--){
   var t=W.get(x,yy,z);
   if(t&&t!==B.AGUA){h=yy;break}
  }
  return y>h;
 }catch(e){return false}
}
function esJuguetePuesto(x,y,z){return !!RT.bloquesPuestos[x+','+y+','+z]}
/* los bots de compañía del motor (Mateo, Valeria, Santiago...) no son de este
   mundo: se ocultan sus figuras mientras se juega aquí. Los jugadores reales
   siguen visibles. */
function ocultarBotsMotor(){
 try{
  var W=win.__w;if(!W||!W.bots||mundoActual()!=='panales')return;
  var bs=W.bots,i,b;
  for(i=0;i<bs.length;i++){
   b=bs[i];
   if(!b||!b.bot)continue;
   if(b.g&&b.g.visible!==false)b.g.visible=false;
  }
 }catch(e){}
}
function engancharAvisoRomper(){
 try{
  var cv=document.getElementById('gl')||document.querySelector('canvas')||document.body;
  if(!cv||cv.__panalesAviso)return;
  cv.__panalesAviso=1;
  var tmr=0,px=0,py=0;
  function soltar(){if(tmr){clearTimeout(tmr);tmr=0}cv.removeEventListener('pointerup',soltar);cv.removeEventListener('pointercancel',soltar)}
  (document.addEventListener?document:cv).addEventListener('pointerdown',function(ev){
   if(mundoActual()!=='panales')return;
   var tg=ev.target;
   if(tg&&tg.closest&&tg.closest('#stick,#bJump,#bar,#hud,#hearts,#panHud,#panAviso,#panMapa,#panInv,button,.btn'))return;
   px=ev.clientX;py=ev.clientY;
   if(tmr)clearTimeout(tmr);
   tmr=setTimeout(function(){
    tmr=0;
    if(!RT||RT.fin)return;
    if(RT.avisoRomper&&performance.now()-RT.avisoRomper<9000)return;
    RT.avisoRomper=performance.now();
    aviso('El patio no se rompe: es el escenario. Solo puedes quitar los juguetes que pongas',2600);
    pitido(190,.1,'square');
   },450);
   cv.addEventListener('pointerup',soltar);
   cv.addEventListener('pointercancel',soltar);
  },{passive:true,capture:true});
  (document.addEventListener?document:cv).addEventListener('pointermove',function(ev){
   if(tmr&&(Math.abs(ev.clientX-px)>14||Math.abs(ev.clientY-py)>14))soltar();
  },{passive:true});
 }catch(e){}
}
setTimeout(engancharAvisoRomper,1200);
setInterval(ocultarBotsMotor,900);
setTimeout(engancharAvisoRomper,4000);

/* --------------------------- contrato del dron ---------------------------- */
/* Lo que el dron de este mundo necesita saber para avisar y marcar el sitio.
   El mundo no pinta nada: solo dice qué falta y dónde. La marca es del dron. */
function dronObjetivos(){
 var out=[],i,b;
 for(i=0;i<RT.bebes.length;i++){
  b=RT.bebes[i];
  if(b.estado==='listo')continue;
  out.push({x:b.x,y:b.y,z:b.z,nombre:b.nombre});
 }
 if(RT.pistas>=4)out=[{x:LUG.mesa.x,y:LUG.mesa.h,z:LUG.mesa.z,nombre:'la mesa'}];
 else if(!out.length)out.push({x:LUG.mesa.x,y:LUG.mesa.h,z:LUG.mesa.z,nombre:'la mesa'});
 return out;
}
function dronMision(){
 var me=win.__w&&win.__w.me,i,b,hechos=RT.pistas;
 if(RT.fin){
  return {aviso:RT.ganado?'¡Chupón rescatado!':'Se acabó la siesta',
   destino:null,hechos:hechos,total:4,fin:true};
 }
 if(RT.pistas>=4){
  if(RT.torre<3){
   return {aviso:'Apila '+(3-RT.torre)+' juguete'+(RT.torre===2?'':'s')+' junto a la mesa',
    destino:{x:LUG.mesa.x,z:LUG.mesa.z,nombre:'la mesa'},hechos:hechos,total:4,fin:false};
  }
  return {aviso:'¡Sube a la mesa por el chupón!',
   destino:{x:LUG.mesa.x,z:LUG.mesa.z,nombre:'la mesa'},hechos:hechos,total:4,fin:false};
 }
 var mejor=null,md=1e9;
 for(i=0;i<RT.bebes.length;i++){
  b=RT.bebes[i];
  if(b.estado==='listo')continue;
  var d=me?Math.hypot(me.x-b.x,me.z-b.z):0;
  if(d<md){md=d;mejor=b}
 }
 if(mejor){
  return {aviso:'Busca a '+mejor.nombre,
   destino:{x:mejor.x,z:mejor.z,nombre:mejor.nombre},
   hechos:hechos,total:4,fin:false};
 }
 return {aviso:'Todos contigo: cada uno a su sitio',
  destino:{x:LUG.mesa.x,z:LUG.mesa.z,nombre:'la mesa'},hechos:hechos,total:4,fin:false};
}
function dronPeligros(){
 var out=[],a=RT.angelica,me=win.__w&&win.__w.me;
 if(!a)return out;
 var d=me?Math.hypot(me.x-a.x,me.z-a.z):0;
 out.push({tipo:'angelica',x:a.x,y:a.y,z:a.z,dist:+d.toFixed(1),hp:1,
  meAtaca:!RT.cobija.on&&(a.estado==='persigue')});
 return out;
}
function dronEnemigos(){
 var out=[],a=RT.angelica;
 if(a)out.push({x:a.x,y:a.y,z:a.z,hp:1,vivo:a.estado!=='aturdida',nombre:'Angelica'});
 return out;
}
function dronInstalar(){
 if(mundoActual()!=='panales')return;
 var D=win.MUNDO_DRON;
 if(D&&D.__mundo==='panales')return;
 win.MUNDO_DRON={
  __mundo:'panales',
  mision:dronMision,
  peligros:dronPeligros,
  enemigos:dronEnemigos,
  objetivos:dronObjetivos,
  fase:function(){return RT.fase},
  jugador:function(){var me=win.__w&&win.__w.me;
   return me?{x:me.x,y:me.y,z:me.z,yaw:me.yaw}:null},
  oficios:function(){return {recreativo:{texto:'Da vueltas sobre el patio'},
   vigilancia:{texto:'Se queda sobre la mesa y dice qué falta'},
   entrega:{texto:'Deja una galleta a tus pies'},
   tripulado:{texto:'Te sube a ver el patio desde arriba'}}}
 };
}

/* ------------------------------- registro API ----------------------------- */
win.__panales={
 version:'1.0',mundo:'panales',
 huella:function(){return HU},
 lugares:function(){return M.lugares.panales},
 barra:function(){return M.barra.panales},
 pistasDef:function(){return PISTAS_DEF},
 estado:function(){
  return {fase:RT.fase,fin:RT.fin,ganado:RT.ganado,tiempo:+RT.tiempo.toFixed(1),
   pistas:RT.pistas,torre:RT.torre,sustos:RT.sustos,robos:RT.robos,
   cobija:RT.cobija.on,trepando:RT.trepando,
   galleta:RT.galleta.t>0?{n:RT.galleta.n,x:+RT.galleta.x.toFixed(1),z:+RT.galleta.z.toFixed(1),t:+RT.galleta.t.toFixed(1)}:null,
   hp:(win.__w&&win.__w.me)?win.__w.me.hp:null,
   bebes:RT.bebes.map(function(b){return {id:b.id,n:b.nombre,estado:b.estado,
    x:+b.x.toFixed(1),y:+b.y.toFixed(1),z:+b.z.toFixed(1)}}),
   angelica:RT.angelica?{x:+RT.angelica.x.toFixed(1),y:+RT.angelica.y.toFixed(1),
    z:+RT.angelica.z.toFixed(1),estado:RT.angelica.estado}:null,
   spike:RT.spike?{x:+RT.spike.x.toFixed(1),y:+RT.spike.y.toFixed(1),z:+RT.spike.z.toFixed(1)}:null,
   botsPark:RT.botsPark}
 },
 contadores:function(){return {sonajas:RT.sonajas,galletas:RT.galletas,cobijas:RT.cobijas,
  biberones:RT.biberones,mapas:RT.mapas,bloques:RT.bloques}},
 usarSonaja:usarSonaja,usarGalleta:usarGalleta,usarCobija:usarCobija,usarBiberon:usarBiberon,
 usarMapa:usarMapa,usarBloque:usarBloque,
 ponerTiempo:function(s){RT.tiempo=s;return RT.tiempo},
 ponerPistas:function(n){var i;for(i=0;i<RT.bebes.length;i++)RT.bebes[i].estado=(i<n)?'listo':'quieto';
  RT.pistas=contarListos();return RT.pistas},
 ponerTorre:function(n){RT.torre=Math.max(0,Math.min(3,n|0));return RT.torre},
 recoger:function(id){var b=bebePorId(id);if(b&&b.estado==='quieto'){b.estado='sigue';return true}return false},
 teletransporte:function(x,z){try{var me=win.__w.me;me.x=x;me.z=z;me.y=sueloRef(x,z,20);me.vx=me.vy=me.vz=0;return true}catch(e){return false}},
 mirar:function(yaw,pitch){try{var me=win.__w.me;me.yaw=yaw;me.pitch=pitch||0;return true}catch(e){return false}},
 fase:function(){return RT.fase},
 forzarDerrota:function(){RT.tiempo=0.05;return true},
 medir:function(){
  var out={};
  try{
   var bar=document.getElementById('bar'),hud=document.getElementById('panHud'),
    av=document.getElementById('panAviso'),mp=document.getElementById('panMapa');
   function r(el){if(!el)return null;var q=el.getBoundingClientRect();
    return {x:+q.left.toFixed(1),y:+q.top.toFixed(1),w:+q.width.toFixed(1),h:+q.height.toFixed(1),
     bottom:+q.bottom.toFixed(1),right:+q.right.toFixed(1)}}
   out.barra=r(bar);out.hud=r(hud);out.aviso=r(av);out.mapa=r(mp);
   out.botones=[];
   if(bar){var bs=bar.querySelectorAll('button');
    for(var i=0;i<bs.length;i++)out.botones.push({i:i,vis:getComputedStyle(bs[i]).visibility,r:r(bs[i])})}
  }catch(e){out.error=String(e)}
  return out;
 },
 /* prueba del candado del escenario: qué bloque es y cuánto tardaría en romperse */
 infoBloque:function(x,y,z){
  var W=win.__w;if(!W)return null;
  var t=W.get(x,y,z),T=W.TYPES[t]||{};
  return {x:x,y:y,z:z,id:t,n:T.n||'',hard:T.hard,protegido:!!T.panalesProt,
   segRomper:T.hard?Math.round(T.hard*0.75*100)/100:null};
 },
 solapes:function(){
  var out=[];
  try{
   var ids=['bar','panHud','panAviso','panMapa'];
   var rs={};
   for(var i=0;i<ids.length;i++){
    var el=document.getElementById(ids[i]);
    if(!el||getComputedStyle(el).display==='none')continue;
    rs[ids[i]]=el.getBoundingClientRect();
   }
   var ks=Object.keys(rs);
   for(var a=0;a<ks.length;a++)for(var b=a+1;b<ks.length;b++){
    var A=rs[ks[a]],B=rs[ks[b]];
    var ov=!(A.right<=B.left||B.right<=A.left||A.bottom<=B.top||B.bottom<=A.top);
    if(ov)out.push([ks[a],ks[b]]);
   }
  }catch(e){}
  return out;
 }
};

if(typeof document!=='undefined'){
 if(document.readyState==='complete'||document.readyState==='interactive')setTimeout(arrancar,0);
 else window.addEventListener('DOMContentLoaded',function(){setTimeout(arrancar,0)});
}
})();
