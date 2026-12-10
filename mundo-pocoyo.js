/* ============================================================================
   mundo-pocoyo.js — Mundo Pocoyó para Mundo Cubos
   Módulo aparte: NO toca index.html ni mundos.js. Se registra solo al cargar.

   Qué trae (todo propio de este módulo, nada del motor ni de otro mundo):
     - Objetivo con victoria y derrota: reunir a Pato, Elly, Loula y Nina y
       sentarlos en la manta del picnic antes de que se acabe la tarde.
     - Barra propia: globo (te eleva y planeas), pelota (se lanza y rueda),
       cubo de juguete (se coloca), bocadillo (recupera ánimo) y mapa de amigos.
     - Cinco personajes con malla propia: Pocoyó, Pato, Elly, Loula y Nina.
       Caminan, hablan y te siguen cuando los encuentras.
     - Construcciones propias: patio con fuente, casa de Pocoyó, árbol con
       columpio, colina con bandera, arenero y manta del picnic.
     - HUD del mundo: amigos encontrados de cuatro y tiempo restante.
     - Cero contenido del motor: MUNDOS.mobs vacío, sin bots del motor
       (MUNDOS.bots.pocoyo=false), terreno generado aquí.

   Cómo lo usa el motor (index.html):
     genWorld()    -> MUNDOS.generar(WORLD,ctx) -> M.gen.pocoyo(ctx)
     spawnC        -> MUNDOS.spawn.pocoyo
     genStructures -> se salta el mundo (MUNDOS.yaGenerado.pocoyo)
     cielo/noche   -> MUNDOS.cielo.pocoyo / MUNDOS.noche.pocoyo
     barra         -> MUNDOS.barra.pocoyo (5 casillas propias + 4 vacías)

   Determinista: misma semilla (M.semillas.pocoyo / ?seed=) = mismo mundo.
   ============================================================================ */
(function(){
'use strict';
var win=(typeof window!=='undefined')?window:{};
var M=win.MUNDOS=win.MUNDOS||{};
if(M.__pocoyoCargado)return;
M.__pocoyoCargado=1;

var SX=320,SZ=320,SY=48;
/* ids de bloque del motor (TYPES de index.html) */
var B={AIRE:0,PASTO:1,TIERRA:2,PIEDRA:3,TRONCO:4,HOJAS:5,ARENA:6,LADRILLO:7,CRISTAL:8,
 LANA:9,AGUA:10,TABLON:11,ADOQUIN:12,LAMPARA:13,NIEVE:14,COFRE:15,SBRICK:19,MARMOL:20,
 HORMIGON:21,TINT:22,TERRACOTA:23,ORO:24,MADERAOSC:25,NEON:26,ANTORCHA:27,LINTERNA:28,
 LUZ:29,PUERTA:30};

/* ------------------------------- registro -------------------------------- */
M.nombres=M.nombres||{};M.cielo=M.cielo||{};M.noche=M.noche||{};M.clima=M.clima||{};
M.semillas=M.semillas||{};M.spawn=M.spawn||{};M.lugares=M.lugares||{};M.gen=M.gen||{};
M.yaGenerado=M.yaGenerado||{};M.mobs=M.mobs||{};

M.nombres.pocoyo='Mundo Pocoyó';
M.cielo.pocoyo=0xa8dcff;
M.noche.pocoyo=0x27406b;
M.clima.pocoyo='clear';
M.semillas.pocoyo=7311;
M.yaGenerado.pocoyo=true;
/* nada de animales ni aldeanos del motor en este mundo */
M.mobs.pocoyo={suelo:[],pasivos:[],hostiles:[]};
/* registro aprobado por el publicador: por defecto ningún mundo recibe bots */
M.bots=M.bots||{};
M.bots.pocoyo=false;

/* -------------------------------- lugares -------------------------------- */
var LUG={
 patio:{x:160,z:160,h:16},
 casa:{x:134,z:141,h:16},
 arbol:{x:188,z:141,h:16},
 colina:{x:122,z:192,r:16,alto:9},
 arenero:{x:197,z:186,h:16},
 manta:{x:160,z:188,h:16}
};
M.spawn.pocoyo=[160,170];
M.lugares.pocoyo={patio:[160,160],casa:[134,141],arbol:[188,141],colina:[122,192],arenero:[197,186],manta:[160,188]};

/* sitios de los cuatro amigos y su asiento en la manta */
var AMIGOS_DEF={
 pato:{n:'Pato',x:171,z:169},
 elly:{n:'Elly',x:186,z:150},
 loula:{n:'Loula',x:199,z:181},
 nina:{n:'Nina',x:122,z:192}
};
var ASIENTOS={
 pato:{x:158,z:186},elly:{x:162,z:186},loula:{x:158,z:190},nina:{x:162,z:190}
};

/* ---------------------------- azar determinista --------------------------- */
function sh(x,z,s){var h=(x*374761393+z*668265263+s*1442695041)|0;h=(h^(h>>>13))*1274126177|0;
 return ((h^(h>>>16))>>>0)/4294967295}
function sm(t){return t*t*(3-2*t)}
function vn(x,z,s){var xi=Math.floor(x),zi=Math.floor(z),xf=sm(x-xi),zf=sm(z-zi);
 var a=sh(xi,zi,s),b=sh(xi+1,zi,s),c=sh(xi,zi+1,s),d=sh(xi+1,zi+1,s);
 return a+(b-a)*xf+(c-a)*zf+(a-b-c+d)*xf*zf}

var HU='';
var FLORES=[];      /* posiciones de flor para la parte viva */
var NUBES=[];
var CAMINO=[];
/* ================================ GENERADOR =============================== */
M.gen.pocoyo=function(ctx){
 var W=ctx.world,HM=ctx.heightMap,IDX=ctx.idx;
 var sd=((M.semilla?M.semilla('pocoyo'):M.semillas.pocoyo)|0);
 var x,y,z,i,d,h,t;
 var PLAT=new Uint8Array(SX*SZ);   /* 1 = altura fija (plataforma llana) */
 var TOPMAT=new Uint8Array(SX*SZ); /* material de la cara de arriba de cada columna */

 function put(x,y,z,t){if(x<0||x>=SX||z<0||z>=SZ||y<0||y>=SY)return;W[IDX(x,y,z)]=t}
 function mirar(x,y,z){if(x<0||x>=SX||z<0||z>=SZ||y<0||y>=SY)return -1;return W[IDX(x,y,z)]}
 function lvl(x,z){x=Math.max(0,Math.min(SX-1,x|0));z=Math.max(0,Math.min(SZ-1,z|0));return HM[z*SX+x]}
 function aplanar(x0,z0,w,dd,hh,piso){
  for(x=x0-1;x<=x0+w;x++)for(z=z0-1;z<=z0+dd;z++){
   if(x<1||z<1||x>=SX-1||z>=SZ-1)continue;
   for(y=0;y<=hh;y++)put(x,y,z,y<hh?B.TIERRA:piso);
   for(y=hh+1;y<Math.min(SY,hh+15);y++)put(x,y,z,B.AIRE);
   HM[z*SX+x]=hh}}

 W.fill(0);

 /* ---- 1. pradera: suelo llano con ondulación suave y una colina ---- */
 for(z=0;z<SZ;z++)for(x=0;x<SX;x++){
  var n1=vn(x/48,z/48,sd+1),n2=vn(x/16,z/16,sd+2),n3=vn(x/6,z/6,sd+3);
  h=16+Math.round((n1-0.5)*3.2+(n2-0.5)*1.1);
  /* la colina del oeste, redonda y con la cima plana */
  d=Math.hypot(x-LUG.colina.x,z-LUG.colina.z);
  if(d<LUG.colina.r){
   var f=1-d/LUG.colina.r,sub=f*f*(1.55-0.55*f);
   var alto=16+Math.round(LUG.colina.alto*sub);
   if(alto>h)h=alto;
  }
  if(h>27)h=27;if(h<13)h=13;
  HM[z*SX+x]=h;
  for(y=0;y<=h;y++){
   if(y===h)t=B.PASTO;
   else if(y>=h-3)t=B.TIERRA;
   else t=B.PIEDRA;
   /* manchas de arena clara: el suelo no es un plano verde infinito */
   if(y===h&&n3>0.82&&d>LUG.colina.r)t=B.ARENA;
   put(x,y,z,t)}
  TOPMAT[z*SX+x]=t;
 }

 /* ---- 1b. escalones de un bloque: ninguna pared en el suelo ---- */
 /* El motor sube un escalón de una casilla y solo uno: con dos bloques de
    desnivel el jugador se traba. Se fijan primero las plataformas llanas del
    mundo (las mismas que luego aplana cada construcción) y después se suaviza
    el terreno para que ninguna columna quede a más de un bloque de su vecina:
    lo que sube se rellena de tierra y lo que baja se recorta. */
 var PLATS=[
  [LUG.patio.x-8,LUG.patio.z-8,17,17,LUG.patio.h],
  [LUG.casa.x-5,LUG.casa.z-4,11,9,LUG.casa.h],
  [LUG.arbol.x-4,LUG.arbol.z-4,9,9,LUG.arbol.h],
  [LUG.arenero.x-5,LUG.arenero.z-4,11,9,LUG.arenero.h],
  [LUG.manta.x-5,LUG.manta.z-5,11,11,LUG.manta.h]
 ];
 /* la cima de la colina queda a la altura del borde de su meseta, que es la
    que ya tiene el terreno de alrededor: así el llano de la bandera no queda
    colgando sobre una pared */
 var CX0=LUG.colina.x-3,CZ0=LUG.colina.z-3,chCima=999;
 for(x=CX0-1;x<=CX0+7;x++)for(z=CZ0-1;z<=CZ0+7;z++){
  var bordeC=(x===CX0-1||x===CX0+7||z===CZ0-1||z===CZ0+7);
  if(bordeC&&HM[z*SX+x]<chCima)chCima=HM[z*SX+x];
 }
 if(!(chCima<999))chCima=LUG.colina.h;
 PLATS.push([CX0,CZ0,7,7,chCima]);
 LUG.colina.h=chCima;
 function fijarPlataforma(x0,z0,w,dd,hh){
  for(var xx=x0-1;xx<=x0+w;xx++)for(var zz=z0-1;zz<=z0+dd;zz++){
   if(xx<1||zz<1||xx>=SX-1||zz>=SZ-1)continue;
   PLAT[zz*SX+xx]=1;HM[zz*SX+xx]=hh;
  }
 }
 for(i=0;i<PLATS.length;i++)fijarPlataforma(PLATS[i][0],PLATS[i][1],PLATS[i][2],PLATS[i][3],PLATS[i][4]);
 var H0=HM.slice();
 (function suavizar(){
  var cola=[],enCola=new Uint8Array(SX*SZ),k,xx,zz,vuel=0;
  function empujar(q){if(q<0||q>=SX*SZ||PLAT[q]||enCola[q])return;enCola[q]=1;cola.push(q)}
  for(zz=1;zz<SZ-1;zz++)for(xx=1;xx<SX-1;xx++){k=zz*SX+xx;if(!PLAT[k])empujar(k)}
  while(cola.length&&vuel<4000000){
   k=cola.pop();enCola[k]=0;vuel++;
   if(PLAT[k])continue;
   var h0=HM[k],a1=HM[k-1],b1=HM[k+1],c1=HM[k-SX],d1=HM[k+SX];
   var mx=Math.max(a1,b1,c1,d1),mn=Math.min(a1,b1,c1,d1);
   var lo=mx-1,hi=mn+1,nh;
   if(lo>hi)nh=(mx+mn)>>1;else nh=h0<lo?lo:(h0>hi?hi:h0);
   if(nh!==h0){HM[k]=nh;empujar(k-1);empujar(k+1);empujar(k-SX);empujar(k+SX)}
  }
 })();
 (function rellenar(){
  function columna(xx,zz){
   var hh2=HM[zz*SX+xx],sup=TOPMAT[zz*SX+xx]||B.PASTO,yy;
   for(yy=0;yy<=hh2;yy++)put(xx,yy,zz,yy===hh2?sup:(yy>=hh2-3?B.TIERRA:B.PIEDRA));
   for(yy=hh2+1;yy<Math.min(SY,hh2+16);yy++)put(xx,yy,zz,B.AIRE);
  }
  for(z=1;z<SZ-1;z++)for(x=1;x<SX-1;x++)if(HM[z*SX+x]!==H0[z*SX+x])columna(x,z);
 })();

 /* ---- 2. caminos de adoquín que unen los sitios ---- */
 function camino(ax,az,bx,bz,mat){
  var n=Math.max(Math.abs(bx-ax),Math.abs(bz-az))||1;
  for(i=0;i<=n;i++){
   var px=Math.round(ax+(bx-ax)*i/n),pz=Math.round(az+(bz-az)*i/n);
   for(var dx=-1;dx<=1;dx++)for(var dz=-1;dz<=1;dz++){
    if(Math.abs(dx)+Math.abs(dz)>1)continue;
    var qx=px+dx,qz=pz+dz;
    if(qx<2||qz<2||qx>=SX-2||qz>=SZ-2)continue;
    var qh=lvl(qx,qz),c0=mirar(qx,qh,qz);
    if(c0===B.PASTO||c0===B.ARENA){
     put(qx,qh,qz,mat);
     for(var yy=qh+1;yy<qh+4;yy++)if(mirar(qx,yy,qz)!==B.AIRE)put(qx,yy,qz,B.AIRE);
     CAMINO.push([qx,qz]);
    }
   }
  }
 }
 camino(160,172,160,161,B.ARENA);
 camino(160,160,134,147,B.ARENA);
 camino(160,160,186,147,B.ARENA);
 camino(160,160,160,187,B.ARENA);
 camino(160,166,196,186,B.ARENA);
 camino(160,166,127,190,B.ARENA);

 /* ---- 3. patio con fuente ---- */
 (function patio(){
  var cx=LUG.patio.x,cz=LUG.patio.z,hb=LUG.patio.h;
  aplanar(cx-8,cz-8,17,17,hb,B.LANA);
  /* borde de terracota con las esquinas redondeadas */
  for(i=-8;i<=8;i++){
   put(cx+i,hb,cz-8,B.TERRACOTA);put(cx+i,hb,cz+8,B.TERRACOTA);
   put(cx-8,hb,cz+i,B.TERRACOTA);put(cx+8,hb,cz+i,B.TERRACOTA)}
  for(i=0;i<3;i++){
   put(cx-8+i,hb,cz-8,B.LANA);put(cx+8-i,hb,cz-8,B.LANA);
   put(cx-8+i,hb,cz+8,B.LANA);put(cx+8-i,hb,cz+8,B.LANA);
   put(cx-8,hb,cz-8+i,B.LANA);put(cx-8,hb,cz+8-i,B.LANA);
   put(cx+8,hb,cz-8+i,B.LANA);put(cx+8,hb,cz+8-i,B.LANA)}
  /* fuente: pileta redonda y baja, agua azul y un caño corto */
  for(var dx=-4;dx<=4;dx++)for(var dz=-4;dz<=4;dz++){
   var dd=Math.hypot(dx,dz);
   if(dd<=3.6){
    put(cx+dx,hb,cz+dz,B.MARMOL);
    for(var yy=hb+1;yy<=hb+3;yy++)put(cx+dx,yy,cz+dz,B.AIRE);
   }
   if(dd>2.7&&dd<=3.6)put(cx+dx,hb+1,cz+dz,B.SBRICK);      /* brocal */
   if(dd<=2.6)put(cx+dx,hb+1,cz+dz,B.TINT);                /* agua */
  }
  put(cx,hb+1,cz,B.MARMOL);put(cx,hb+2,cz,B.TINT);
  /* cuatro macetas de terracota con flores en las esquinas del patio */
  var ESQ=[[-6,-6],[6,-6],[-6,6],[6,6]];
  for(i=0;i<ESQ.length;i++){
   var ex=cx+ESQ[i][0],ez=cz+ESQ[i][1];
   put(ex,hb+1,ez,B.TERRACOTA);
   FLORES.push([ex+0.5,hb+2,ez+0.5]);
   FLORES.push([ex+0.5,hb+2,ez+0.5]);
  }
 })();

 /* ---- 4. casa de Pocoyó ---- */
 (function casa(){
  var x0=LUG.casa.x-5,z0=LUG.casa.z-4,w=11,d=9,hb=LUG.casa.h;
  aplanar(x0,z0,w,d,hb,B.PASTO);
  /* jardincito delante */
  for(x=x0;x<x0+w;x++)for(z=z0+d;z<z0+d+3;z++)if(mirar(x,hb,z)===B.PASTO&&sh(x,z,sd+9)>0.86)
   FLORES.push([x+0.5,hb+1,z+0.5]);
  /* suelo de tablón */
  for(x=x0;x<x0+w;x++)for(z=z0;z<z0+d;z++)put(x,hb,z,B.TABLON);
  /* paredes de mármol, tres de alto, esquinas comidas arriba (redondeada) */
  for(y=hb+1;y<=hb+3;y++)for(x=x0;x<x0+w;x++)for(z=z0;z<z0+d;z++){
   var ex=(x===x0||x===x0+w-1),ez=(z===z0||z===z0+d-1);
   if(!ex&&!ez)continue;
   if(y===hb+3&&((x===x0&&z===z0)||(x===x0+w-1&&z===z0)||(x===x0&&z===z0+d-1)||(x===x0+w-1&&z===z0+d-1)))continue;
   put(x,y,z,B.MARMOL);
  }
  /* ventanas de cristal azul */
  for(var k=2;k<=3;k++){put(x0+k,hb+2,z0+d-1,B.TINT);put(x0+w-1-k,hb+2,z0+d-1,B.TINT)}
  put(x0,hb+2,z0+3,B.TINT);put(x0,hb+2,z0+4,B.TINT);
  put(x0+w-1,hb+2,z0+3,B.TINT);put(x0+w-1,hb+2,z0+4,B.TINT);
  /* ventana grande del testero norte */
  put(x0+4,hb+2,z0,B.TINT);put(x0+5,hb+2,z0,B.TINT);put(x0+6,hb+2,z0,B.TINT);
  put(x0+4,hb+1,z0,B.MARMOL);put(x0+6,hb+1,z0,B.MARMOL);
  /* puerta doble al sur */
  put(x0+5,hb+1,z0+d-1,B.AIRE);put(x0+6,hb+1,z0+d-1,B.AIRE);
  put(x0+5,hb+2,z0+d-1,B.AIRE);put(x0+6,hb+2,z0+d-1,B.AIRE);
  put(x0+5,hb+3,z0+d-1,B.MARMOL);put(x0+6,hb+3,z0+d-1,B.MARMOL);
  /* techo a dos aguas de lana blanca, escalonado */
  for(var kk=0;kk<4;kk++){
   var a=x0-1+kk,b2=x0+w-kk,c=z0-1+kk,e2=z0+d-kk;
   if(a>b2||c>e2)break;
   for(x=a;x<=b2;x++)for(z=c;z<=e2;z++)put(x,hb+4+kk,z,B.LANA);
  }
  /* chimenea de ladrillo con humo de lana */
  put(x0+8,hb+5,z0+2,B.LADRILLO);put(x0+8,hb+6,z0+2,B.LADRILLO);
  put(x0+8,hb+7,z0+2,B.LANA);put(x0+8,hb+8,z0+2,B.LANA);
  /* dentro: cama, mesa, lámpara y estantería */
  put(x0+1,hb+1,z0+1,B.LANA);put(x0+2,hb+1,z0+1,B.LANA);
  put(x0+1,hb+1,z0+2,B.LANA);put(x0+2,hb+1,z0+2,B.TERRACOTA);
  put(x0+3,hb+1,z0+1,B.TABLON);put(x0+3,hb+2,z0+1,B.TABLON);
  put(x0+7,hb+1,z0+1,B.TABLON);put(x0+7,hb+2,z0+1,B.TABLON);
  put(x0+7,hb+3,z0+1,B.LAMPARA);
  put(x0+1,hb+1,z0+d-2,B.TABLON);put(x0+1,hb+2,z0+d-2,B.LANA);
  put(x0+2,hb+1,z0+d-2,B.TABLON);
  /* macetas a los lados de la puerta */
  put(x0+3,hb+1,z0+d,B.TERRACOTA);put(x0+8,hb+1,z0+d,B.TERRACOTA);
 })();

 /* ---- 5. árbol grande con columpio ---- */
 (function arbol(){
  var cx=LUG.arbol.x,cz=LUG.arbol.z,hb=LUG.arbol.h;
  aplanar(cx-4,cz-4,9,9,hb,B.PASTO);
  LUG.arbol.h=hb;
  /* tronco grueso */
  for(x=cx-1;x<=cx+1;x++)for(z=cz-1;z<=cz+1;z++)for(y=hb+1;y<=hb+7;y++)put(x,y,z,B.MADERAOSC);
  /* raíces */
  put(cx+2,hb,cz,B.MADERAOSC);put(cx-2,hb,cz,B.MADERAOSC);
  put(cx,hb,cz+2,B.MADERAOSC);put(cx,hb,cz-2,B.MADERAOSC);
  /* copa: dos bolas de hojas */
  var COPAS=[[cx,hb+10,cz,6.4],[cx+4,hb+8,cz-2,4.4],[cx-4,hb+8,cz+2,4.2]];
  for(i=0;i<COPAS.length;i++){
   var C=COPAS[i];
   for(y=Math.floor(C[1]-C[3]);y<=Math.ceil(C[1]+C[3]);y++)
    for(x=Math.floor(C[0]-C[3]);x<=Math.ceil(C[0]+C[3]);x++)
     for(z=Math.floor(C[2]-C[3]);z<=Math.ceil(C[2]+C[3]);z++){
      var dd=Math.hypot(x-C[0],y-C[1],z-C[2]);
      if(dd>C[3])continue;
      if(dd>C[3]-0.9&&sh(x*3+z,y*5,sd+11)>0.55)continue;   /* borde irregular */
      put(x,y,z,B.HOJAS);
     }
  }
  /* columpio: rama hacia el patio, dos cuerdas y el asiento */
  for(i=1;i<=4;i++)put(cx-i,hb+6,cz,B.MADERAOSC);
  put(cx-4,hb+5,cz-1,B.MADERAOSC);put(cx-4,hb+5,cz+1,B.MADERAOSC);
  for(i=1;i<=2;i++){put(cx-4,hb+5-i,cz-1,B.MADERAOSC);put(cx-4,hb+5-i,cz+1,B.MADERAOSC)}
  /* el asiento cuelga a tres bloques del suelo: se pasa por debajo caminando,
     no es un tropiezo a la altura del pecho */
  put(cx-5,hb+3,cz-1,B.TABLON);put(cx-4,hb+3,cz-1,B.TABLON);put(cx-3,hb+3,cz-1,B.TABLON);
  put(cx-5,hb+3,cz,B.TABLON);put(cx-4,hb+3,cz,B.TABLON);put(cx-3,hb+3,cz,B.TABLON);
  put(cx-5,hb+3,cz+1,B.TABLON);put(cx-4,hb+3,cz+1,B.TABLON);put(cx-3,hb+3,cz+1,B.TABLON);
  /* banco de piedra bajo el árbol */
  for(i=-1;i<=1;i++)put(cx+2+i,hb+1,cz+3,B.MARMOL);
 })();

 /* ---- 6. colina: sendero y bandera en la cima ---- */
 (function colina(){
  var cx=LUG.colina.x,cz=LUG.colina.z;
  /* sendero que sube en curva por el lado sur */
  var prev=null;
  for(i=0;i<=22;i++){
   var a=Math.PI*0.5+i*0.16;
   var rr=LUG.colina.r*(1-i/26);
   var px=Math.round(cx+Math.cos(a)*rr),pz=Math.round(cz+Math.sin(a)*rr*1.02);
   var ph=lvl(px,pz);
   for(var dx=-1;dx<=1;dx++)for(var dz=-1;dz<=1;dz++){
    var qx=px+dx,qz=pz+dz,qh=lvl(qx,qz);
    if(Math.abs(qh-ph)>2)continue;
    put(qx,qh,qz,B.ADOQUIN);
    for(y=qh+1;y<qh+4;y++)if(mirar(qx,y,qz)!==B.AIRE)put(qx,y,qz,B.AIRE);
   }
   prev=[px,pz];
  }
  /* cima llana con la bandera */
  var ch=lvl(cx,cz);
  aplanar(cx-3,cz-3,7,7,ch,B.PASTO);
  LUG.colina.h=ch;
  put(cx,ch+1,cz,B.MARMOL);put(cx,ch+2,cz,B.MARMOL);put(cx,ch+3,cz,B.MARMOL);
  put(cx,ch+4,cz,B.MARMOL);put(cx,ch+5,cz,B.LUZ);
  put(cx+1,ch+4,cz,B.LANA);put(cx+2,ch+4,cz,B.LANA);put(cx+2,ch+3,cz,B.LANA);
  put(cx+1,ch+3,cz,B.TERRACOTA);
  /* dos piedras para sentarse */
  put(cx-2,ch+1,cz+2,B.MARMOL);put(cx+2,ch+1,cz+2,B.MARMOL);
 })();

 /* ---- 7. arenero con castillo de arena ---- */
 (function arenero(){
  var cx=LUG.arenero.x,cz=LUG.arenero.z,hb=LUG.arenero.h;
  aplanar(cx-5,cz-4,11,9,hb,B.PASTO);
  /* borde de tablón y arena dentro, un bloque hundida */
  for(x=cx-4;x<=cx+4;x++)for(z=cz-3;z<=cz+3;z++){
   var borde=(x===cx-4||x===cx+4||z===cz-3||z===cz+3);
   if(borde)put(x,hb,z,B.TABLON);
   else{put(x,hb,z,B.AIRE);put(x,hb-1,z,B.ARENA)}
   for(y=hb+1;y<hb+4;y++)put(x,y,z,B.AIRE);
  }
  /* castillo: tres torres y almenas */
  for(var tt=0;tt<3;tt++){
   var tx=cx-1+tt*2,tz=cz;
   var al=2+(tt===1?1:0);
   for(y=hb;y<=hb-1+al;y++)put(tx,y,tz,B.ARENA);
   put(tx,hb-1+al+1,tz,B.TERRACOTA);
  }
  put(cx-2,hb-1,cz-1,B.ARENA);put(cx+2,hb-1,cz+1,B.ARENA);
  /* cubo y pala */
  put(cx+3,hb-1,cz+2,B.TERRACOTA);
  put(cx-3,hb-1,cz+2,B.TABLON);put(cx-3,hb-1,cz+1,B.MADERAOSC);
 })();

 /* ---- 8. manta del picnic ---- */
 (function manta(){
  var cx=LUG.manta.x,cz=LUG.manta.z,hb=LUG.manta.h;
  aplanar(cx-5,cz-5,11,11,hb,B.PASTO);
  /* cuadros de lana blanca y terracota */
  for(x=cx-4;x<=cx+4;x++)for(z=cz-4;z<=cz+4;z++){
   var cuadro=((x-cx+8)%2===0)!==((z-cz+8)%2===0);
   put(x,hb,z,cuadro?B.LANA:B.TERRACOTA);
   for(y=hb+1;y<hb+4;y++)put(x,y,z,B.AIRE);
  }
  /* cesta con asa */
  put(cx+3,hb+1,cz-3,B.TABLON);put(cx+4,hb+1,cz-3,B.TABLON);
  put(cx+3,hb+1,cz-2,B.TABLON);put(cx+4,hb+1,cz-2,B.TABLON);
  put(cx+3,hb+2,cz-3,B.MADERAOSC);put(cx+4,hb+2,cz-3,B.MADERAOSC);
  put(cx+3,hb+2,cz-2,B.LANA);put(cx+4,hb+2,cz-2,B.LANA);
  /* platos y bocadillos sobre la manta */
  put(cx-1,hb+1,cz-1,B.MARMOL);put(cx+1,hb+1,cz-1,B.MARMOL);
  put(cx-1,hb+1,cz+1,B.MARMOL);put(cx+1,hb+1,cz+1,B.MARMOL);
  put(cx-1,hb+2,cz-1,B.TERRACOTA);put(cx+1,hb+2,cz+1,B.TERRACOTA);
  put(cx,hb+1,cz,B.ORO);
  /* farolillos alrededor */
  for(i=0;i<4;i++){
   var lx=cx+(i<2?-5:5),lz=cz+(i%2?5:-5);
   var lh=lvl(lx,lz);
   put(lx,lh+1,lz,B.MADERAOSC);put(lx,lh+2,lz,B.MADERAOSC);put(lx,lh+3,lz,B.LAMPARA);
  }
 })();

 /* ---- 9. flores, matas y nubes del cielo ---- */
 for(z=6;z<SZ-6;z++)for(x=6;x<SX-6;x++){
  h=lvl(x,z);
  if(mirar(x,h,z)!==B.PASTO)continue;
  if(mirar(x,h+1,z)!==B.AIRE)continue;
  var cerca=false;
  for(i=0;i<CAMINO.length;i++)if(Math.abs(CAMINO[i][0]-x)<2&&Math.abs(CAMINO[i][1]-z)<2){cerca=true;break}
  if(cerca)continue;
  var r=sh(x*5+1,z*7+3,sd+21);
  if(r>0.965)FLORES.push([x+0.5,h+1,z+0.5]);

 }
 for(i=0;i<14;i++){
  NUBES.push([20+i*22+sh(i,3,sd+31)*12,34+sh(i,7,sd+32)*4,30+sh(i,11,sd+33)*240]);
 }

 /* ---- huella (determinismo) ---- */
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
  if(win.PORTADAS.pocoyo)return;
  var cv=document.createElement('canvas');cv.width=320;cv.height=150;
  var g=cv.getContext('2d');
  var gr=g.createLinearGradient(0,0,0,150);
  gr.addColorStop(0,'#8fd0ff');gr.addColorStop(.55,'#c9ecff');gr.addColorStop(1,'#eaf8e6');
  g.fillStyle=gr;g.fillRect(0,0,320,150);
  /* nubes */
  g.fillStyle='#ffffffdd';
  for(var i=0;i<4;i++){g.beginPath();g.ellipse(46+i*82,26+(i%2)*12,28,9,0,0,6.3);g.fill()}
  /* colina */
  g.fillStyle='#a8dc8e';g.beginPath();g.ellipse(70,150,110,60,0,Math.PI,0);g.fill();
  g.fillStyle='#93d47e';g.beginPath();g.ellipse(250,150,120,44,0,Math.PI,0);g.fill();
  /* hierba */
  g.fillStyle='#b8e6a0';g.fillRect(0,124,320,26);
  /* arbol */
  g.fillStyle='#8a5a34';g.fillRect(246,104,8,28);
  g.fillStyle='#5fbf6a';g.beginPath();g.arc(250,96,22,0,6.3);g.fill();
  g.fillStyle='#7ed07f';g.beginPath();g.arc(238,102,13,0,6.3);g.fill();
  /* casa */
  g.fillStyle='#fdfaf2';g.fillRect(28,96,54,34);
  g.fillStyle='#f4a261';g.beginPath();g.moveTo(22,96);g.lineTo(55,72);g.lineTo(88,96);g.closePath();g.fill();
  g.fillStyle='#4a90d9';g.fillRect(48,108,14,22);
  g.fillStyle='#bfe6ff';g.fillRect(34,102,10,8);g.fillRect(66,102,10,8);
  /* fuente */
  g.fillStyle='#e8eef5';g.beginPath();g.ellipse(150,132,22,8,0,0,6.3);g.fill();
  g.fillStyle='#9fd6f5';g.beginPath();g.ellipse(150,130,16,5,0,0,6.3);g.fill();
  g.fillStyle='#d8e4ef';g.fillRect(147,112,6,18);
  /* Pocoyó */
  g.fillStyle='#3f7fd6';g.fillRect(178,104,26,26);          /* cuerpo */
  g.beginPath();g.arc(191,92,17,0,6.3);g.fill();             /* cabeza */
  g.fillStyle='#2f6bbd';g.beginPath();g.ellipse(191,78,15,7,0,0,6.3);g.fill(); /* gorro */
  g.fillStyle='#ffffff';g.beginPath();g.arc(186,92,5.4,0,6.3);g.fill();
  g.beginPath();g.arc(197,92,5.4,0,6.3);g.fill();
  g.fillStyle='#10233f';g.beginPath();g.arc(187,92,2.4,0,6.3);g.fill();
  g.beginPath();g.arc(198,92,2.4,0,6.3);g.fill();
  g.fillStyle='#2f6bbd';g.fillRect(172,106,7,14);g.fillRect(203,106,7,14); /* brazos */
  g.fillStyle='#f6c445';g.fillRect(180,130,8,12);g.fillRect(194,130,8,12);  /* pies */
  /* Pato */
  g.fillStyle='#ffd23f';g.fillRect(96,110,18,20);
  g.beginPath();g.arc(105,102,11,0,6.3);g.fill();
  g.fillStyle='#ff8c1a';g.beginPath();g.moveTo(114,101);g.lineTo(126,105);g.lineTo(114,109);g.closePath();g.fill();
  g.fillStyle='#10233f';g.beginPath();g.arc(109,99,2,0,6.3);g.fill();
  g.fillStyle='#ff8c1a';g.fillRect(99,130,6,10);g.fillRect(107,130,6,10);
  /* Elly */
  g.fillStyle='#f19cc4';g.fillRect(286,112,22,18);
  g.beginPath();g.arc(297,104,11,0,6.3);g.fill();
  g.fillStyle='#e07ba9';g.beginPath();g.ellipse(288,102,7,9,0,0,6.3);g.fill();
  g.fillStyle='#e07ba9';g.fillRect(292,108,4,12);
  g.fillStyle='#10233f';g.beginPath();g.arc(302,101,1.8,0,6.3);g.fill();
  win.PORTADAS.pocoyo=cv.toDataURL('image/jpeg',0.82);
 }catch(e){}
})();

/* ------------------------------- herramientas ----------------------------- */
var ID_GLOBO=210,ID_PELOTA=211,ID_CUBO=212,ID_BOCADILLO=213,ID_MAPA=214,ID_CUBITO=215;
function icono(fn){
 try{var c=document.createElement('canvas');c.width=c.height=32;var g=c.getContext('2d');
  fn(g);return c.toDataURL('image/png')}catch(e){return ''}
}
var ICO_GLOBO=icono(function(g){
 g.fillStyle='#e8503f';g.beginPath();g.ellipse(16,12,9,11,0,0,6.3);g.fill();
 g.fillStyle='#ff7b6b';g.beginPath();g.ellipse(13,9,3.4,4.6,-0.4,0,6.3);g.fill();
 g.strokeStyle='#c33a2c';g.lineWidth=1.4;
 g.beginPath();g.moveTo(16,23);g.lineTo(16,26);g.stroke();
 g.strokeStyle='#7a5a3a';g.lineWidth=1.6;
 g.beginPath();g.moveTo(16,26);g.quadraticCurveTo(20,29,17,32);g.stroke();
});
var ICO_PELOTA=icono(function(g){
 g.fillStyle='#ffd23f';g.beginPath();g.arc(16,17,11,0,6.3);g.fill();
 g.fillStyle='#e8503f';g.beginPath();g.arc(16,17,11,-0.5,0.5);g.lineTo(16,17);g.closePath();g.fill();
 g.fillStyle='#3f7fd6';g.beginPath();g.arc(16,17,11,2.1,3.1);g.lineTo(16,17);g.closePath();g.fill();
 g.fillStyle='#5fbf6a';g.beginPath();g.arc(16,17,11,4.1,5.1);g.lineTo(16,17);g.closePath();g.fill();
 g.fillStyle='#ffffff';g.beginPath();g.arc(16,17,4.6,0,6.3);g.fill();
});
var ICO_CUBO=icono(function(g){
 g.fillStyle='#ffb3c8';g.fillRect(5,7,20,20);
 g.fillStyle='#ffd0dd';g.fillRect(5,7,20,6);
 g.fillStyle='#e88aa6';g.fillRect(5,25,20,2);
 g.fillStyle='#ffffff';g.font='bold 15px system-ui';g.textAlign='center';g.textBaseline='middle';
 g.fillText('A',15,18);
});
var ICO_BOCADILLO=icono(function(g){
 g.fillStyle='#e8b25a';g.beginPath();g.moveTo(4,22);g.lineTo(28,22);g.lineTo(24,10);g.quadraticCurveTo(16,4,8,10);g.closePath();g.fill();
 g.fillStyle='#f6e2b8';g.fillRect(6,20,20,4);
 g.fillStyle='#5fbf6a';g.fillRect(7,18,18,3);
 g.fillStyle='#e8503f';g.fillRect(8,16,16,2.4);
 g.fillStyle='#f6e2b8';g.fillRect(6,24,20,5);
});
var ICO_MAPA=icono(function(g){
 g.fillStyle='#fff8e6';g.fillRect(4,6,24,20);
 g.strokeStyle='#c9a24a';g.lineWidth=1.6;g.strokeRect(4,6,24,20);
 g.strokeStyle='#c9a24a';g.beginPath();g.moveTo(12,6);g.lineTo(12,26);g.stroke();
 g.beginPath();g.moveTo(20,6);g.lineTo(20,26);g.stroke();
 g.fillStyle='#e8503f';g.beginPath();g.arc(9,12,2.6,0,6.3);g.fill();
 g.fillStyle='#3f7fd6';g.beginPath();g.arc(24,18,2.6,0,6.3);g.fill();
 g.fillStyle='#5fbf6a';g.beginPath();g.arc(16,22,2.6,0,6.3);g.fill();
 g.strokeStyle='#e8503f';g.lineWidth=2;
 g.beginPath();g.moveTo(15,15);g.lineTo(19,13);g.stroke();
});
var ICO_CUBITO=icono(function(g){
 g.fillStyle='#b8e0ff';g.fillRect(5,7,20,20);
 g.fillStyle='#d9f0ff';g.fillRect(5,7,20,6);
 g.fillStyle='#8ec8ee';g.fillRect(5,25,20,2);
 g.fillStyle='#ffffff';g.font='bold 15px system-ui';g.textAlign='center';g.textBaseline='middle';
 g.fillText('P',15,18);
});

function registrarTiposPocoyo(){
 var T=null;
 try{if(typeof TYPES!=='undefined'&&TYPES)T=TYPES}catch(e){}
 if(!T){try{T=win.__w&&win.__w.TYPES}catch(e){}}
 if(!T)return false;
 if(T[ID_GLOBO]&&T[ID_PELOTA]&&T[ID_CUBO]&&T[ID_BOCADILLO]&&T[ID_MAPA]&&T[ID_CUBITO])return true;
 function herr(n,ico,avg){return {n:n,tool:'pocoyo',dur:0,hard:0,snd:'dirt',tiles:[0,0,0,0,0,0],icon:0,
  icono:ico,avg:avg,sinBarra:true,noBloque:true,opaque:false}}
 T[ID_GLOBO]=herr('Globo',ICO_GLOBO,[.91,.36,.28]);
 T[ID_PELOTA]=herr('Pelota',ICO_PELOTA,[1,.82,.25]);
 T[ID_CUBO]=herr('Cubo de juguete',ICO_CUBO,[1,.70,.78]);
 T[ID_BOCADILLO]=herr('Bocadillo',ICO_BOCADILLO,[.90,.70,.36]);
 T[ID_MAPA]=herr('Mapa de amigos',ICO_MAPA,[.85,.80,.62]);
 /* bloque de juguete: cubo pastel que se coloca de verdad */
 var base=(T[9]&&T[9].tiles)?T[9].tiles.slice():[0,0,0,0,0,0];
 T[ID_CUBITO]={n:'Cubo de juguete',hard:.4,tiles:base,icon:0,icono:ICO_CUBITO,avg:[.72,.88,1],
  snd:'dirt',opaque:true,noBloque:false};
 try{T.length=Math.max(T.length,ID_CUBITO+1)}catch(e){}
 return true;
}
M.barra=M.barra||{};
M.barraIconos=M.barraIconos||{};
M.barraIconos.pocoyo={};
M.barraIconos.pocoyo[ID_GLOBO]=ICO_GLOBO;M.barraIconos.pocoyo[ID_PELOTA]=ICO_PELOTA;
M.barraIconos.pocoyo[ID_CUBO]=ICO_CUBO;M.barraIconos.pocoyo[ID_BOCADILLO]=ICO_BOCADILLO;
M.barraIconos.pocoyo[ID_MAPA]=ICO_MAPA;
var BARRA=[ID_GLOBO,ID_PELOTA,ID_CUBO,ID_BOCADILLO,ID_MAPA,0,0,0,0];
(function esperarTipos(n){
 if(registrarTiposPocoyo()){try{M.barra.pocoyo=BARRA.slice()}catch(e){}return}
 if(n>800)return;
 setTimeout(function(){esperarTipos(n+1)},5);
})(0);
/* =============================== PARTE VIVA =============================== */
var TOTAL=480;              /* la tarde dura 8 minutos */
var RT={listo:false,grupo:null,amigos:[],pocoyo:null,flores:[],nubes:[],mariposas:[],
 fase:'menu',tiempo:TOTAL,avisoT:0,tic:0,globo:{on:false,t:0,obj:null,y0:0,maxY:0,dist:0},
 pelota:null,mapaT:0,cubos:0,bocadillos:0,globos:0,pelotas:0,mapas:0,
 mano:null,manoSel:-1,cubosMotor:[],fin:false,ganado:false,sonido:null,botsPark:0};

function mundoActual(){try{return (win.__w&&win.__w.WORLD)||''}catch(e){return ''}}
function mat(c){return new THREE.MeshBasicMaterial({color:c,fog:true})}
function caja(g,w,h,d,c,x,y,z){
 var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);g.add(m);return m}
function esfera(g,r,c,x,y,z,seg){
 var m=new THREE.Mesh(new THREE.SphereGeometry(r,seg||12,seg||10),mat(c));m.position.set(x,y,z);g.add(m);return m}
function cil(g,rt,rb,h,c,x,y,z,seg){
 var m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg||12),mat(c));m.position.set(x,y,z);g.add(m);return m}

/* ------------------------------ personajes -------------------------------- */
/* Todos miran hacia +z, como el resto de modelos del juego: para orientarlos
   basta rotation.y = atan2(dx,dz). */
function mallaPocoyo(){
 var g=new THREE.Group();
 var azul=0x3f7fd6,azul2=0x2f6bbd,amarillo=0xf6c445,blanco=0xffffff,negro=0x10233f;
 var pl=caja(g,.17,.4,.17,amarillo,-.13,.2,0),pr=caja(g,.17,.4,.17,amarillo,.13,.2,0);
 var cuerpo=caja(g,.52,.6,.36,azul,0,.72,0);
 var al=new THREE.Group();al.position.set(-.33,.96,0);g.add(al);
 caja(al,.14,.44,.14,azul,0,-.2,0);
 var ar=new THREE.Group();ar.position.set(.33,.96,0);g.add(ar);
 caja(ar,.14,.44,.14,azul,0,-.2,0);
 var cab=new THREE.Group();cab.position.set(0,1.24,0);g.add(cab);
 esfera(cab,.34,azul,0,.12,0,14);
 esfera(cab,.115,blanco,-.12,.2,-.26);esfera(cab,.115,blanco,.12,.2,-.26);
 esfera(cab,.05,negro,-.12,.2,-.34);esfera(cab,.05,negro,.12,.2,-.34);
 /* gorro azul con pompón */
 cil(cab,.26,.3,.14,azul2,0,.42,0,14);
 esfera(cab,.1,azul2,0,.54,0,8);
 return {g:g,piernas:[pl,pr],brazos:[al,ar],cabeza:cab,alto:1.75};
}
function mallaPato(){
 var g=new THREE.Group();
 var am=0xffd23f,am2=0xf0b81f,nar=0xff8c1a,negro=0x10233f,blanco=0xffffff;
 var pl=caja(g,.12,.34,.12,nar,-.1,.17,0),pr=caja(g,.12,.34,.12,nar,.1,.17,0);
 caja(g,.42,.66,.34,am,0,.72,0);
 var al=new THREE.Group();al.position.set(-.26,.94,0);g.add(al);caja(al,.09,.34,.2,am2,0,-.16,0);
 var ar=new THREE.Group();ar.position.set(.26,.94,0);g.add(ar);caja(ar,.09,.34,.2,am2,0,-.16,0);
 var cab=new THREE.Group();cab.position.set(0,1.22,0);g.add(cab);
 esfera(cab,.26,am,0,.1,0,12);
 var pico=new THREE.Mesh(new THREE.ConeGeometry(.11,.3,8),mat(nar));
 pico.rotation.x=Math.PI/2;pico.position.set(0,.06,-.32);cab.add(pico);
 esfera(cab,.055,blanco,-.1,.16,-.22,8);esfera(cab,.055,blanco,.1,.16,-.22,8);
 esfera(cab,.028,negro,-.1,.16,-.26,6);esfera(cab,.028,negro,.1,.16,-.26,6);
 /* penacho */
 caja(cab,.06,.16,.06,am2,0,.36,0);esfera(cab,.06,am2,0,.46,0,6);
 return {g:g,piernas:[pl,pr],brazos:[al,ar],cabeza:cab,alto:1.6};
}
function mallaElly(){
 var g=new THREE.Group();
 var rosa=0xf19cc4,rosa2=0xe07ba9,blanco=0xffffff,negro=0x10233f;
 var pl=caja(g,.24,.4,.24,rosa2,-.24,.2,0),pr=caja(g,.24,.4,.24,rosa2,.24,.2,0);
 caja(g,.86,.76,.72,rosa,0,.82,0);
 var al=new THREE.Group();al.position.set(-.5,1.02,0);g.add(al);caja(al,.18,.4,.22,rosa,0,-.18,0);
 var ar=new THREE.Group();ar.position.set(.5,1.02,0);g.add(ar);caja(ar,.18,.4,.22,rosa,0,-.18,0);
 var cab=new THREE.Group();cab.position.set(0,1.3,0);g.add(cab);
 esfera(cab,.36,rosa,0,.1,0,14);
 /* orejas grandes, bien fuera de la cabeza para que se vean de lejos */
 var ol=caja(cab,.12,.52,.58,rosa2,-.44,.18,-.02),orr=caja(cab,.12,.52,.58,rosa2,.44,.18,-.02);
 ol.rotation.z=.14;orr.rotation.z=-.14;
 /* trompa por tramos */
 var tr1=caja(cab,.16,.16,.3,rosa,0,.02,-.36);
 var tr2=caja(cab,.13,.13,.3,rosa,0,-.1,-.5);
 var tr3=caja(cab,.1,.1,.24,rosa,0,-.24,-.58);
 esfera(cab,.05,negro,-.14,.2,-.3,6);esfera(cab,.05,negro,.14,.2,-.3,6);
 esfera(cab,.045,blanco,-.14,.22,-.34,6);esfera(cab,.045,blanco,.14,.22,-.34,6);
 caja(g,.09,.09,.26,rosa2,0,.92,.44);            /* rabo */
 return {g:g,piernas:[pl,pr],brazos:[al,ar],cabeza:cab,trompa:[tr1,tr2,tr3],alto:2.0};
}
function mallaLoula(){
 var g=new THREE.Group();
 var mar=0xd98b45,mar2=0xb06a2e,blanco=0xfff3e0,negro=0x10233f;
 var patas=[];
 for(var i=-1;i<=1;i+=2)for(var k=-1;k<=1;k+=2){
  var p=caja(g,.14,.34,.14,mar2,i*.2,.17,k*.32);patas.push(p);
 }
 caja(g,.5,.42,.9,mar,0,.55,0);
 var cab=new THREE.Group();cab.position.set(0,.78,-.42);g.add(cab);
 caja(cab,.4,.38,.4,mar,0,0,-.08);
 caja(cab,.24,.2,.26,mar2,0,-.06,-.32);           /* hocico */
 esfera(cab,.07,negro,0,-.02,-.44,8);             /* nariz */
 esfera(cab,.05,negro,-.12,.08,-.2,6);esfera(cab,.05,negro,.12,.08,-.2,6);
 caja(cab,.08,.24,.14,mar2,-.2,.12,0);caja(cab,.08,.24,.14,mar2,.2,.12,0);  /* orejas */
 caja(g,.1,.1,.3,mar2,0,.66,.5);                  /* cola */
 return {g:g,piernas:patas,brazos:[],cabeza:cab,alto:1.15};
}
function mallaNina(){
 var g=new THREE.Group();
 var piel=0xf7cfae,pelo=0x6b3f2a,vest=0x8ecae6,blanco=0xffffff,negro=0x10233f;
 var pl=caja(g,.13,.32,.13,piel,-.1,.16,0),pr=caja(g,.13,.32,.13,piel,.1,.16,0);
 var falda=new THREE.Mesh(new THREE.ConeGeometry(.32,.5,10),mat(vest));
 falda.position.y=.55;g.add(falda);
 caja(g,.34,.34,.24,vest,0,.88,0);
 var al=new THREE.Group();al.position.set(-.22,1.0,0);g.add(al);caja(al,.1,.34,.1,piel,0,-.16,0);
 var ar=new THREE.Group();ar.position.set(.22,1.0,0);g.add(ar);caja(ar,.1,.34,.1,piel,0,-.16,0);
 var cab=new THREE.Group();cab.position.set(0,1.22,0);g.add(cab);
 esfera(cab,.24,piel,0,.06,0,12);
 esfera(cab,.25,pelo,0,.14,.04,12);               /* pelo */
 caja(cab,.15,.42,.15,pelo,-.28,-.06,.04);caja(cab,.15,.42,.15,pelo,.28,-.06,.04);  /* trenzas */
 caja(cab,.08,.08,.08,0xe86a8a,-.28,-.28,.04);caja(cab,.08,.08,.08,0xe86a8a,.28,-.28,.04); /* coletas */
 esfera(cab,.05,negro,-.09,.06,-.2,6);esfera(cab,.05,negro,.09,.06,-.2,6);
 caja(cab,.1,.04,.04,0xe08a8a,0,-.06,-.22);
 return {g:g,piernas:[pl,pr],brazos:[al,ar],cabeza:cab,alto:1.5};
}
var MALLAS={pocoyo:mallaPocoyo,pato:mallaPato,elly:mallaElly,loula:mallaLoula,nina:mallaNina};

/* --------------------------- burbujas de hablar --------------------------- */
function texturaBurbuja(txt){
 try{
  var cv=document.createElement('canvas');cv.width=256;cv.height=88;
  var g=cv.getContext('2d');
  g.fillStyle='#fffdf5';g.strokeStyle='#e08a3c';g.lineWidth=6;
  var r=22;
  g.beginPath();
  g.moveTo(10+r,10);g.lineTo(246-r,10);g.quadraticCurveTo(246,10,246,10+r);
  g.lineTo(246,58-r);g.quadraticCurveTo(246,58,246-r,58);
  g.lineTo(140,58);g.lineTo(124,80);g.lineTo(118,58);
  g.lineTo(10+r,58);g.quadraticCurveTo(10,58,10,58-r);
  g.lineTo(10,10+r);g.quadraticCurveTo(10,10,10+r,10);
  g.closePath();g.fill();g.stroke();
  g.fillStyle='#4a2f14';g.font='bold 26px system-ui';g.textAlign='center';g.textBaseline='middle';
  g.fillText(txt,128,34);
  var tx=new THREE.CanvasTexture(cv);tx.needsUpdate=true;return tx;
 }catch(e){return null}
}
function ponerBurbuja(a,txt,seg){
 try{
  var tx=texturaBurbuja(txt);if(!tx)return;
  if(!a.bb){
   var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,transparent:true,depthTest:false,depthWrite:false}));
   sp.scale.set(1.7,.58,1);sp.position.set(0,a.alto+0.75,0);
   a.g.add(sp);a.bb=sp;
  }else{a.bb.material.map=tx;a.bb.material.needsUpdate=true}
  a.bb.visible=true;a.bbT=seg||3;
 }catch(e){}
}
/* --------------------------------- HUD ------------------------------------ */
function crearHud(){
 if(document.getElementById('pocHud'))return;
 var h=document.createElement('div');h.id='pocHud';
 h.style.cssText='position:fixed;z-index:7;font-family:system-ui,sans-serif;left:50%;transform:translateX(-50%);'+
  'top:calc(max(8px,env(safe-area-inset-top)) + 76px);background:#2f6bbddd;color:#fff;padding:7px 15px;'+
  'border-radius:18px;font-weight:800;font-size:14px;border:2px solid #ffffffaa;display:none;'+
  'pointer-events:none;text-shadow:0 1px 2px #000;white-space:nowrap;text-align:center;line-height:1.35';
 document.body.appendChild(h);
 /* El aviso va en la franja de arriba, pegado debajo del marcador de amigos y
    tarde, y se va solo: el centro de la pantalla queda libre. */
 var av=document.createElement('div');av.id='pocAviso';
 av.style.cssText='position:fixed;z-index:7;font-family:system-ui,sans-serif;left:50%;transform:translateX(-50%);'+
  'top:calc(max(8px,env(safe-area-inset-top)) + 138px);width:max-content;background:#fff8e6ee;color:#4a2f14;'+
  'padding:5px 11px;border-radius:13px;font-weight:800;font-size:12px;max-width:84vw;line-height:1.25;text-align:center;'+
  'opacity:0;transition:opacity .35s;pointer-events:none;border:3px solid #e08a3c';
 document.body.appendChild(av);
 var mp=document.createElement('div');mp.id='pocMapa';
 mp.style.cssText='position:fixed;z-index:7;font-family:system-ui,sans-serif;left:10px;'+
  'bottom:calc(max(10px,env(safe-area-inset-bottom)) + 90px);background:#fffdf5ee;border:3px solid #e08a3c;'+
  'border-radius:14px;padding:6px;display:none;pointer-events:none';
 var cv=document.createElement('canvas');cv.id='pocMapaCv';cv.width=196;cv.height=196;
 cv.style.cssText='display:block;width:196px;height:196px;border-radius:10px';
 mp.appendChild(cv);document.body.appendChild(mp);
 var fin=document.createElement('div');fin.id='pocFin';
 fin.style.cssText='position:fixed;z-index:20;left:0;right:0;top:0;bottom:0;display:none;'+
  'background:rgba(14,34,64,.38);color:#fff;font-family:system-ui,sans-serif;flex-direction:column;'+
  'align-items:center;justify-content:center;text-align:center;padding:24px';
 fin.innerHTML='<div style="background:#2f6bbdf2;border-radius:24px;padding:22px 18px;max-width:330px;'+
  'box-shadow:0 10px 0 #0006,0 0 0 5px #ffffff44">'+
  '<div id="pocFinT" style="font-size:34px;font-weight:900;text-shadow:0 3px 0 #1f4a86;line-height:1.15"></div>'+
  '<div id="pocFinS" style="font-size:16px;font-weight:700;margin-top:12px;max-width:280px;line-height:1.4;margin-left:auto;margin-right:auto"></div>'+
  '<button id="pocFinB" style="margin-top:26px;font:900 18px system-ui;padding:14px 26px;border-radius:16px;'+
  'border:4px solid #fff;background:#f6c445;color:#4a2f14">Jugar otra vez</button></div>';
 document.body.appendChild(fin);
 document.getElementById('pocFinB').addEventListener('click',function(){location.reload()});
}
function pintarHud(){
 var h=document.getElementById('pocHud');if(!h)return;
 var n=0,i;for(i=0;i<RT.amigos.length;i++)if(RT.amigos[i].estado==='sentado')n++;
 var s=Math.max(0,Math.ceil(RT.tiempo));
 var mm=Math.floor(s/60),ss=s%60;
 h.innerHTML='Amigos '+n+'/4 &nbsp;·&nbsp; Tarde '+mm+':'+(ss<10?'0':'')+ss+
  '<div style="font-size:11px;font-weight:700;opacity:.92;margin-top:1px">Busca a Pato, Elly, Loula y Nina</div>';
}
function aviso(txt,ms){
 var el=document.getElementById('pocAviso');if(!el)return;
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
var MAPA={cx:160,cz:178,r:64};
function dibujarMapa(){
 var cv=document.getElementById('pocMapaCv');if(!cv)return;
 var g=cv.getContext('2d'),W=cv.width,H=cv.height,i;
 var esc=W/(MAPA.r*2);
 function px(x){return (x-(MAPA.cx-MAPA.r))*esc}
 function pz(z){return (z-(MAPA.cz-MAPA.r))*esc}
 g.fillStyle='#e8f6d8';g.fillRect(0,0,W,H);
 /* sitios */
 function punto(x,z,c,r){g.fillStyle=c;g.beginPath();g.arc(px(x),pz(z),r||5,0,6.3);g.fill()}
 punto(LUG.casa.x,LUG.casa.z,'#f4a261',7);
 punto(LUG.arbol.x,LUG.arbol.z,'#5fbf6a',7);
 punto(LUG.arenero.x,LUG.arenero.z,'#e8d59a',7);
 punto(LUG.colina.x,LUG.colina.z,'#a8dc8e',8);
 punto(LUG.patio.x,LUG.patio.z,'#b8c6d6',7);
 /* la manta: cuadros */
 for(var a=0;a<4;a++)for(var b=0;b<4;b++){
  g.fillStyle=((a+b)%2)?'#ffffff':'#f4a261';
  g.fillRect(px(LUG.manta.x-4+a*2),pz(LUG.manta.z-4+b*2),2*esc,2*esc);
 }
 /* amigos */
 var COL={pato:'#ffd23f',elly:'#f19cc4',loula:'#d98b45',nina:'#8ecae6'};
 for(i=0;i<RT.amigos.length;i++){
  var am=RT.amigos[i];
  if(am.estado==='quieto'){
   g.fillStyle='#9aa4ad';g.beginPath();g.arc(px(am.x),pz(am.z),6,0,6.3);g.fill();
   g.fillStyle='#fff';g.font='bold 10px system-ui';g.textAlign='center';g.textBaseline='middle';
   g.fillText('?',px(am.x),pz(am.z)+.5);
  }else{
   g.fillStyle=COL[am.id]||'#fff';g.beginPath();g.arc(px(am.x),pz(am.z),6,0,6.3);g.fill();
   g.strokeStyle='#4a2f14';g.lineWidth=2;g.stroke();
  }
 }
 /* tú */
 var W2=win.__w;
 if(W2&&W2.me){
  var me=W2.me;
  g.save();g.translate(px(me.x),pz(me.z));g.rotate(-me.yaw);
  g.fillStyle='#e8503f';g.beginPath();g.moveTo(0,-9);g.lineTo(6,7);g.lineTo(0,3);g.lineTo(-6,7);g.closePath();g.fill();
  g.strokeStyle='#fff';g.lineWidth=2;g.stroke();g.restore();
 }
 g.strokeStyle='#e08a3c';g.lineWidth=3;g.strokeRect(1.5,1.5,W-3,H-3);
}

/* ------------------------------ herramientas ------------------------------ */
function conItem(id){
 try{var W=win.__w;if(!W||!W.me||!W.me.hot)return false;return W.me.hot[W.me.slot]===id}catch(e){return false}
}
function usarGlobo(){
 var W=win.__w;if(!W||!W.me)return false;
 if(RT.globo.on){aviso('El globo ya te lleva: deja que te baje');return false}
 var me=W.me;
 if(me.fly){try{me.fly=false}catch(e){}}
 RT.globo.on=true;RT.globo.t=0;RT.globo.y0=me.y;RT.globo.maxY=me.y;
 RT.globo.x0=me.x;RT.globo.z0=me.z;RT.globo.dist=0;
 var g=new THREE.Group();
 esfera(g,.44,0xe8503f,0,0,0,14);
 esfera(g,.16,0xff8b7a,-.18,.16,-.22,8);
 cil(g,.06,.06,.1,0xc33a2c,0,-.46,0,6);
 caja(g,.03,.7,.03,0x7a5a3a,0,-.86,0);
 g.position.set(me.x,me.y+2.6,me.z);
 RT.grupo.add(g);RT.globo.obj=g;
 RT.globos++;
 aviso('¡Arriba! El globo te sube y luego planeas',2800);
 pitido(520,.12);setTimeout(function(){pitido(720,.12)},110);
 return true;
}
function quitarPelota(){
 if(!RT.pelota)return;
 try{RT.grupo.remove(RT.pelota.g)}catch(e){}
 RT.pelota=null;
}
function usarPelota(){
 var W=win.__w;if(!W||!W.me)return false;
 var me=W.me;
 quitarPelota();
 var g=new THREE.Group();
 esfera(g,.24,0xffd23f,0,0,0,12);
 esfera(g,.09,0xe8503f,-.12,.16,-.14,8);
 esfera(g,.09,0x3f7fd6,.13,.14,-.13,8);
 esfera(g,.08,0x5fbf6a,0,-.15,-.17,8);
 var dx=-Math.sin(me.yaw)*Math.cos(me.pitch),dy=Math.sin(me.pitch),dz=-Math.cos(me.yaw)*Math.cos(me.pitch);
 RT.pelota={g:g,x:me.x+dx*0.9,y:me.y+1.45+dy*0.5,z:me.z+dz*0.9,
  vx:dx*13,vy:dy*13+3.4,vz:dz*13,t:0,dist:0,botes:0,quieta:0};
 g.position.set(RT.pelota.x,RT.pelota.y,RT.pelota.z);
 RT.grupo.add(g);
 RT.pelotas++;
 aviso('Pelota lanzada: rueda y vuelve sola',1800);
 pitido(620,.09);
 return true;
}
function usarCubo(){
 var W=win.__w;if(!W||!W.me)return false;
 var me=W.me;
 var fx=-Math.sin(me.yaw),fz=-Math.cos(me.yaw);
 var bx=Math.floor(me.x+fx*2.6),bz=Math.floor(me.z+fz*2.6);
 var by=null,y;
 for(y=Math.floor(me.y+2.4);y>=1;y--){if((W.get(bx,y,bz)|0)!==0){by=y+1;break}}
 if(by===null||by>=SY-1){aviso('Aquí no cabe el cubo de juguete');pitido(200,.1);return false}
 if((W.get(bx,by,bz)|0)!==0){aviso('Ya hay algo en ese hueco');pitido(200,.1);return false}
 try{W.setBlock(bx,by,bz,ID_CUBITO)}catch(e){return false}
 RT.cubos++;
 aviso('Cubo de juguete colocado',1400);
 pitido(700,.08);
 return true;
}
function usarBocadillo(){
 var W=win.__w;if(!W||!W.me)return false;
 var me=W.me,antes=me.hp||20;
 me.hp=20;
 me.vy=Math.max(me.vy,5.4);
 RT.bocadillos++;
 aviso(antes<20?'¡Ñam! Ánimo al máximo otra vez':'¡Ñam! Ya tienes mucho ánimo',2200);
 pitido(880,.1);setTimeout(function(){pitido(1180,.12)},100);
 return true;
}
function usarMapa(){
 RT.mapaT=6;RT.mapas++;
 aviso('Mapa de amigos: seis segundos',1600);
 pitido(980,.08);
 dibujarMapa();
 return true;
}
function usarSeleccion(){
 if(conItem(ID_GLOBO))return usarGlobo();
 if(conItem(ID_PELOTA))return usarPelota();
 if(conItem(ID_CUBO))return usarCubo();
 if(conItem(ID_BOCADILLO))return usarBocadillo();
 if(conItem(ID_MAPA))return usarMapa();
 return false;
}

/* ---------------------------- objeto en la mano --------------------------- */
function crearMano(){
 var W=win.__w,cam=W&&W.camera;
 if(!cam||typeof THREE==='undefined'||RT.mano)return;
 var g=new THREE.Group();
 g.position.set(.30,-.28,-.52);
 var i;
 /* globo */
 var gl=new THREE.Group();
 esfera(gl,.12,0xe8503f,0,.1,0,10);cil(gl,.02,.02,.03,0xc33a2c,0,.0,0,6);
 caja(gl,.012,.2,.012,0x7a5a3a,0,-.11,0);
 gl.position.set(.02,.02,0);g.add(gl);gl.name='globo';
 /* pelota */
 var pe=new THREE.Group();
 esfera(pe,.11,0xffd23f,0,0,0,10);esfera(pe,.04,0xe8503f,-.05,.06,-.06,6);
 pe.name='pelota';g.add(pe);
 /* cubo */
 var cu=new THREE.Group();
 caja(cu,.17,.17,.17,0xb8e0ff,0,0,0);
 caja(cu,.05,.05,.05,0xffffff,.04,.05,-.09);
 cu.name='cubo';g.add(cu);
 /* bocadillo */
 var bo=new THREE.Group();
 caja(bo,.17,.05,.12,0xf6e2b8,0,-.03,0);
 caja(bo,.17,.03,.12,0x5fbf6a,0,.01,0);
 caja(bo,.17,.04,.12,0xe8503f,0,.045,0);
 caja(bo,.17,.05,.12,0xf6e2b8,0,.09,0);
 bo.name='bocadillo';g.add(bo);
 /* mapa */
 var mp=new THREE.Group();
 caja(mp,.17,.02,.2,0xfff8e6,0,0,0);
 caja(mp,.02,.025,.2,0xc9a24a,-.04,.005,0);
 mp.name='mapa';g.add(mp);
 for(i=0;i<g.children.length;i++)g.children[i].visible=false;
 cam.add(g);RT.mano=g;
}
function ajustarMano(){
 try{
  var W=win.__w;if(!W||!W.camera||!W.me)return;
  var cam=W.camera,t=W.me.hot[W.me.slot]|0;
  var nuestro=(t===ID_GLOBO||t===ID_PELOTA||t===ID_CUBO||t===ID_BOCADILLO||t===ID_MAPA);
  var i,c;
  /* el cubo del motor mide 0,2: se apaga por opacidad, que el motor no toca */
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
  var nombres={210:'globo',211:'pelota',212:'cubo',213:'bocadillo',214:'mapa'};
  var cual=nombres[t]||'';
  for(i=0;i<RT.mano.children.length;i++)RT.mano.children[i].visible=(RT.mano.children[i].name===cual);
  RT.mano.visible=nuestro;
 }catch(e){}
}
/* ------------------------------- mundo vivo ------------------------------- */
function sueloRef(x,z,ref){
 var W=win.__w;if(!W||!W.get)return 18;
 var top=Math.min(SY-2,Math.floor((ref===undefined?18:ref)+2));
 for(var y=top;y>=1;y--){var t=W.get(Math.floor(x),y,Math.floor(z));if(t&&t!==B.AGUA)return y+1}
 return 18;
}
function contarSiguiendo(){var n=0,i;for(i=0;i<RT.amigos.length;i++)if(RT.amigos[i].estado!=='quieto')n++;return n}
function contarSentados(){var n=0,i;for(i=0;i<RT.amigos.length;i++)if(RT.amigos[i].estado==='sentado')n++;return n}

function crearAmigo(id){
 var def=AMIGOS_DEF[id],m=MALLAS[id]();
 var a={id:id,nombre:def.n,g:m.g,piernas:m.piernas,brazos:m.brazos,cabeza:m.cabeza,alto:m.alto,
  x:def.x,z:def.z,y:18,estado:'quieto',fase:Math.random()*6.28,vel:0,bb:null,bbT:0};
 a.y=sueloRef(a.x,a.z,18);
 m.g.position.set(a.x,a.y,a.z);
 m.g.rotation.y=Math.atan2(LUG.patio.x-a.x,LUG.patio.z-a.z);
 RT.grupo.add(m.g);
 return a;
}
function sentar(a){
 var s=ASIENTOS[a.id];
 a.estado='sentado';
 a.x=s.x;a.z=s.z;a.y=sueloRef(s.x,s.z,LUG.manta.h+1);
 a.g.position.set(a.x,a.y,a.z);
 a.g.rotation.y=Math.atan2(LUG.manta.x-a.x,LUG.manta.z-a.z);
 if(a.piernas)for(var i=0;i<a.piernas.length;i++)a.piernas[i].rotation.x=-1.35;
 if(a.brazos)for(var i=0;i<a.brazos.length;i++)a.brazos[i].rotation.x=0.25;
 ponerBurbuja(a,'¡Qué rico!',3.2);
 aviso(a.nombre+' se sentó en la manta · '+contarSentados()+' de 4',2600);
 pitido(660,.1);setTimeout(function(){pitido(990,.13)},120);
}
function animarAmigo(a,dt,t,me,W){
 var d=Math.hypot(me.x-a.x,me.z-a.z),i;
 if(a.bbT>0){a.bbT-=dt;if(a.bbT<=0&&a.bb)a.bb.visible=false}
 if(a.estado==='quieto'){
  a.fase+=dt;
  if(d<16&&RT.fase==='juego')a.g.rotation.y=Math.atan2(me.x-a.x,me.z-a.z);
  a.g.position.y=a.y+Math.sin(a.fase*1.7)*0.045;
  if(a.cabeza)a.cabeza.rotation.y=Math.sin(a.fase*0.8)*0.45;
  if(a.piernas)for(i=0;i<a.piernas.length;i++)a.piernas[i].rotation.x=0;
  if(a.brazos)for(i=0;i<a.brazos.length;i++)a.brazos[i].rotation.x=0;
  if(d<5.5&&RT.fase==='juego'){
   a.estado='sigue';
   ponerBurbuja(a,'¡Hola!',2.8);
   aviso('¡'+a.nombre+' te sigue! '+contarSiguiendo()+' de 4',2600);
   pitido(760,.12);setTimeout(function(){pitido(1020,.12)},110);
  }
  return;
 }
 if(a.estado==='sigue'){
  var enManta=Math.hypot(me.x-LUG.manta.x,me.z-LUG.manta.z)<6.5;
  var tx,tz;
  if(enManta){var s=ASIENTOS[a.id];tx=s.x;tz=s.z}
  else{tx=me.x+Math.sin(me.yaw)*2.2;tz=me.z+Math.cos(me.yaw)*2.2}
  var dx=tx-a.x,dz=tz-a.z,dd=Math.hypot(dx,dz);
  var sp=dd>12?5.6:3.4;
  if(dd>0.55){
   var st=Math.min(sp*dt,dd);
   var nx=a.x+dx/dd*st,nz=a.z+dz/dd*st;
   /* se mira a la altura del pecho: un escalon de un bloque no lo para,
      un arbol o una pared si */
   var bloq=false;
   /* en la manta no hay choques: es llano y solo hay platos y la cesta */
   var llano=enManta&&Math.hypot(a.x-LUG.manta.x,a.z-LUG.manta.z)<9;
   if(!llano){try{if(W.solidBox)bloq=!!W.solidBox(nx,a.y+1.15,nz,0.35)}catch(e){}}
   if(!bloq){a.x=nx;a.z=nz;a.atasco=0}
   else{
    var bx=false,bz=false;
    try{if(W.solidBox)bx=!!W.solidBox(nx,a.y+1.15,a.z,0.35)}catch(e){}
    try{if(W.solidBox)bz=!!W.solidBox(a.x,a.y+1.15,nz,0.35)}catch(e){}
    if(!bx){a.x=nx;a.atasco=0}else if(!bz){a.z=nz;a.atasco=0}
    else{
     /* encajado: se aparta y salta el obstaculo en vez de quedarse quieto */
     a.atasco=(a.atasco||0)+dt;
     if(a.atasco>0.5){a.x=nx;a.z=nz;a.y+=1.3;a.atasco=0}
    }
   }
   a.g.rotation.y=Math.atan2(dx,dz);
   a.vel=sp;
  }else a.vel=0;
  a.y+=(sueloRef(a.x,a.z,a.y)-a.y)*Math.min(1,dt*8);
  a.g.position.set(a.x,a.y,a.z);
  a.fase+=dt*(a.vel>0?9:2.2);
  var sw=Math.sin(a.fase)*(a.vel>0?0.62:0.04);
  if(a.piernas)for(i=0;i<a.piernas.length;i++)a.piernas[i].rotation.x=(i%2?sw:-sw);
  if(a.brazos)for(i=0;i<a.brazos.length;i++)a.brazos[i].rotation.x=(i%2?-sw*0.7:sw*0.7);
  if(a.cabeza)a.cabeza.rotation.y=0;
  if(enManta&&Math.hypot(a.x-ASIENTOS[a.id].x,a.z-ASIENTOS[a.id].z)<1.7)sentar(a);
  return;
 }
 if(a.estado==='sentado'){
  a.fase+=dt;
  a.g.position.y=a.y+Math.sin(a.fase*2.2)*0.02;
  if(a.cabeza)a.cabeza.rotation.y=Math.sin(a.fase*0.9)*0.3;
 }
}
function animarPocoyo(dt,t,me){
 var p=RT.pocoyo;if(!p)return;
 p.fase+=dt;
 var d=Math.hypot(me.x-p.x,me.z-p.z);
 p.g.rotation.y=Math.atan2(me.x-p.x,me.z-p.z);
 p.g.position.y=p.y+Math.sin(p.fase*1.9)*0.03;
 if(p.brazos)p.brazos[1].rotation.x=Math.sin(p.fase*2.4)*0.25-1.1;   /* saluda */
 if(RT.fin&&RT.ganado){
  p.g.position.y=p.y+Math.abs(Math.sin(p.fase*4))*0.35;               /* salta de alegría */
  if(p.brazos){p.brazos[0].rotation.x=-2.2;p.brazos[1].rotation.x=-2.2}
 }else if(d<6&&p.bbT<=0&&RT.fase==='juego'){
  ponerBurbuja(p,'¡Trae a los cuatro!',4);
 }
 if(p.bbT>0){p.bbT-=dt;if(p.bbT<=0&&p.bb)p.bb.visible=false}
}
function aparcarBots(W){
 try{
  var Bs=W.bots;if(!Bs||!Bs.length)return;
  for(var i=0;i<Bs.length;i++){
   var b=Bs[i];
   if(!b.__pocPark){b.__pocPark=1;RT.botsPark++}
   /* se aparcan lejos: sin malla, sin trabajo y con su etiqueta fuera de
      pantalla (la etiqueta se esconde sola cuando el bot está a más de 30) */
   b.x=-600-i*4;b.z=-600;b.y=20;
   b.wait=1e12;b.job={type:'look',until:1e12,x:b.x,z:b.z};
   b.rescT=performance.now()+1e12;
   if(b.g){b.g.visible=false;b.g.position.set(b.x,b.y,b.z)}
  }
 }catch(e){}
}
function animarGlobo(dt,me){
 var g=RT.globo;if(!g.on)return;
 g.t+=dt;
 if(g.obj){
  g.obj.position.set(me.x,me.y+2.55+Math.sin(g.t*2)*0.08,me.z);
  g.obj.rotation.z=Math.sin(g.t*1.7)*0.14;
 }
 if(g.t<3.2){me.ground=false;me.vy=Math.max(me.vy,3.6)}
 else if(g.t<7.6){me.vy=Math.max(me.vy,-1.05)}
 else{
  g.on=false;
  if(g.obj){try{RT.grupo.remove(g.obj)}catch(e){}g.obj=null}
  aviso('El globo subió '+Math.round(g.maxY-g.y0)+' bloques y planeaste '+Math.round(g.dist)+' bloques',3000);
 }
 if(me.y>g.maxY)g.maxY=me.y;
 g.dist=Math.hypot(me.x-g.x0,me.z-g.z0);
}
function animarPelota(dt){
 var p=RT.pelota;if(!p)return;
 p.t+=dt;
 var ox=p.x,oz=p.z;
 p.vy-=20*dt;
 p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
 var s=sueloRef(p.x,p.z,p.y)+0.24;
 if(p.y<=s){
  p.y=s;
  if(p.vy<-1.6){p.vy=-p.vy*0.46;p.botes++;if(p.botes<3)pitido(420-p.botes*40,.06)}
  else p.vy=0;
  p.vx*=0.86;p.vz*=0.86;
  if(Math.hypot(p.vx,p.vz)<0.5)p.quieta+=dt;
 }
 p.dist+=Math.hypot(p.x-ox,p.z-oz);
 p.g.position.set(p.x,p.y,p.z);
 if(p.t>7.5||p.quieta>1.8){
  var d=Math.round(p.dist),b=p.botes;
  quitarPelota();
  aviso('La pelota vuelve a tu mano · '+d+' bloques y '+b+' botes',2600);
 }
}
function animarMapa(dt){
 var mp=document.getElementById('pocMapa');
 if(!mp)return;
 if(RT.mapaT>0){
  RT.mapaT-=dt;
  mp.style.display='block';
  if(Math.floor(RT.mapaT*5)!==RT._mpDraw){RT._mpDraw=Math.floor(RT.mapaT*5);dibujarMapa()}
  if(RT.mapaT<=0)mp.style.display='none';
 }else if(mp.style.display!=='none')mp.style.display='none';
}
function animarMundo(dt,t){
 var i;
 for(i=0;i<RT.nubes.length;i++){
  var n=RT.nubes[i];
  n.obj.position.x=n.x+((t*n.v)%260);
  if(n.obj.position.x>250)n.obj.position.x-=260;
 }
 for(i=0;i<RT.mariposas.length;i++){
  var m=RT.mariposas[i],a=t*m.v+m.fase;
  m.obj.position.set(m.cx+Math.cos(a)*m.r,m.cy+Math.sin(a*2.3)*0.6,m.cz+Math.sin(a)*m.r);
  m.obj.rotation.y=-a;
  m.obj.rotation.z=Math.sin(a*3)*0.3;
 }
}

/* ----------------------------- fin de partida ----------------------------- */
function victoria(){
 if(RT.fin)return;
 RT.fin=true;RT.ganado=true;RT.fase='victoria';
 var s=Math.max(0,Math.ceil(RT.tiempo)),mm=Math.floor(s/60),ss=s%60;
 var T=document.getElementById('pocFinT'),S=document.getElementById('pocFinS'),F=document.getElementById('pocFin');
 if(T)T.textContent='¡Picnic completo!';
 if(S)S.textContent='Sentaste a Pato, Elly, Loula y Nina en la manta con '+(mm+':'+(ss<10?'0':'')+ss)+' de tarde todavía.';
 if(F)F.style.display='flex';
 aviso('¡Ganaste! Los cuatro amigos están en la manta',4000);
 pitido(660,.14);setTimeout(function(){pitido(880,.14)},140);setTimeout(function(){pitido(1180,.22)},300);
}
function derrota(){
 if(RT.fin)return;
 RT.fin=true;RT.ganado=false;RT.fase='derrota';
 var n=contarSentados();
 var T=document.getElementById('pocFinT'),S=document.getElementById('pocFinS'),F=document.getElementById('pocFin');
 if(T)T.textContent='Se acabó la tarde';
 if(S)S.textContent=n===0?'No llegó ninguno de los cuatro amigos a la manta. Vuelve a intentarlo.':
  ('Llegaron '+n+' de 4 amigos a la manta. Vuelve a intentarlo.');
 if(F)F.style.display='flex';
 pitido(300,.2,'triangle');setTimeout(function(){pitido(220,.3,'triangle')},200);
}
function comprobarVictoria(){
 if(RT.fase!=='juego')return;
 if(contarSentados()>=4)victoria();
}

/* ---------------------------------- tick ---------------------------------- */
function tick(dt,t){
 var W=win.__w;if(!W||mundoActual()!=='pocoyo')return;
 var me=W.me;if(!me)return;
 var nm=document.getElementById('nm');
 var jugando=!!(nm&&getComputedStyle(nm).display==='none');
 var hud=document.getElementById('pocHud');
 if(hud)hud.style.display=(jugando&&!RT.fin)?'block':'none';
 try{
  var sc=W.camera&&W.camera.parent;
  if(sc&&sc.fog){sc.fog.near=58;sc.fog.far=138;sc.fog.color.setHex(0xbfe6ff)}
  if(sc&&sc.background&&sc.background.setHex)sc.background.setHex(0xa8dcff);
  if(W.uLight)W.uLight.value=1;
  if(RT.estrellas)for(var si=0;si<RT.estrellas.length;si++)RT.estrellas[si].visible=false;
 }catch(e){}
 aparcarBots(W);
 if(!win.MUNDO_DRON||win.MUNDO_DRON.__mundo!=='pocoyo')dronInstalar();
 RT.tic+=dt;
 if(RT.tic>0.05){RT.tic=0;ajustarMano()}
 animarMundo(dt,t);
 if(!jugando||RT.fin)return;
 if(RT.fase==='menu'){
  RT.fase='juego';
  aviso('Pato, Elly, Loula y Nina andan por el mundo. Encuéntralos y siéntalos en la manta',4200);
  ponerBurbuja(RT.pocoyo,'¡Vamos al picnic!',6);
 }
 if(RT.fase==='juego'){
  RT.tiempo-=dt;
  if(RT.tiempo<=0){RT.tiempo=0;derrota();pintarHud();return}
 }
 animarGlobo(dt,me);
 animarPelota(dt);
 animarMapa(dt);
 var i;
 for(i=0;i<RT.amigos.length;i++)animarAmigo(RT.amigos[i],dt,t,me,W);
 animarPocoyo(dt,t,me);
 pintarHud();
 comprobarVictoria();
}

/* -------------------------------- arranque -------------------------------- */
function crearMundoVivo(W,scene){
 var i;
 RT.grupo=new THREE.Group();scene.add(RT.grupo);
 /* flores: malla pequeña, no bloque. Todas las flores del mundo van en UNA
    sola malla fusionada con el color de cada flor por vértice: los mismos
    tallos, pétalos y centros, en las mismas posiciones, tamaños y colores,
    pero en un solo dibujo por fotograma. Antes era una malla y un material
    por flor (más de 9.000) y el teléfono se quedaba en pocos fotogramas por
    segundo, así que caminar se sentía trabado. */
 var COLS=[0xff9ec7,0xffe066,0xff8f6b,0xa8d8ff,0xd9b3ff,0xfff3f3];
 var mallaFlores=(function(){
  var nF=FLORES.length;
  if(!nF||!THREE.BufferGeometry)return null;
  /* tallo, pétalo y centro: las mismas piezas de antes, un poco menos
     redondeadas para que la malla no pese en el teléfono */
  var partes=[
   {g:new THREE.BoxGeometry(.045,.28,.045),dy:-.14,c:0x5fbf6a,per:false},
   {g:new THREE.SphereGeometry(.11,5,4),dy:.02,c:0,per:true},
   {g:new THREE.SphereGeometry(.05,4,3),dy:.04,c:0xfff3a0,per:false}
  ];
  var nv=0,ni=0,p2;
  for(p2=0;p2<partes.length;p2++){
   nv+=partes[p2].g.attributes.position.count;
   ni+=partes[p2].g.index?partes[p2].g.index.count:partes[p2].g.attributes.position.count;
  }
  var pos=new Float32Array(nF*nv*3),col=new Uint8Array(nF*nv*3),idx=new Uint32Array(nF*ni);
  var vo=0,io=0,colr=new THREE.Color();
  for(i=0;i<nF;i++){
   var f=FLORES[i],base=f[1]+0.14;
   var ci=Math.floor(sh(Math.floor(f[0]),Math.floor(f[2]),7)*COLS.length)%COLS.length;
   for(p2=0;p2<partes.length;p2++){
    var pa=partes[p2],gp=pa.g,ap=gp.attributes.position.array,ain=gp.index?gp.index.array:null;
    var cnt=gp.attributes.position.count,q,v;
    colr.setHex(pa.per?COLS[ci]:pa.c);
    for(v=0;v<cnt;v++){
     pos[(vo+v)*3]=ap[v*3]+f[0];
     pos[(vo+v)*3+1]=ap[v*3+1]+base+pa.dy;
     pos[(vo+v)*3+2]=ap[v*3+2]+f[2];
     col[(vo+v)*3]=colr.r*255;col[(vo+v)*3+1]=colr.g*255;col[(vo+v)*3+2]=colr.b*255;
    }
    if(ain)for(q=0;q<ain.length;q++)idx[io+q]=ain[q]+vo;
    else for(q=0;q<cnt;q++)idx[io+q]=vo+q;
    vo+=cnt;io+=(ain?ain.length:cnt);
   }
  }
  var geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  geo.setAttribute('color',new THREE.BufferAttribute(col,3,true));
  geo.setIndex(new THREE.BufferAttribute(idx,1));
  var malla=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,fog:true}));
  malla.frustumCulled=false;
  return malla;
 })();
 if(mallaFlores){RT.grupo.add(mallaFlores);RT.flores.push(mallaFlores)}
 /* nubes: el motor ya pinta las suyas, aquí no se duplican */
 /* mariposas */
 var MC=[0xffd23f,0xff9ec7,0xa8d8ff,0xffe066];
 for(i=0;i<8;i++){
  var mg=new THREE.Group();
  caja(mg,.34,.03,.26,MC[i%MC.length],-.17,0,0);
  caja(mg,.34,.03,.26,MC[i%MC.length],.17,0,0);
  caja(mg,.07,.07,.16,0x4a2f14,0,0,.02);
  mg.position.set(150+i*4,19+i*0.3,170+i*2);
  RT.grupo.add(mg);
  RT.mariposas.push({obj:mg,cx:150+i*5,cy:19+i*0.7,cz:172+i*3,r:5+i*0.7,fase:i*1.1,v:0.5+i*0.08});
 }
 /* personajes */
 var poc=MALLAS.pocoyo();
 RT.pocoyo={id:'pocoyo',nombre:'Pocoyó',g:poc.g,piernas:poc.piernas,brazos:poc.brazos,cabeza:poc.cabeza,
  alto:poc.alto,x:LUG.manta.x,z:LUG.manta.z-5.5,y:18,fase:0,bb:null,bbT:0};
 RT.pocoyo.y=sueloRef(RT.pocoyo.x,RT.pocoyo.z,LUG.manta.h+1);
 RT.pocoyo.g.position.set(RT.pocoyo.x,RT.pocoyo.y,RT.pocoyo.z);
 RT.pocoyo.g.rotation.y=Math.PI;
 RT.grupo.add(RT.pocoyo.g);
 RT.amigos=[crearAmigo('pato'),crearAmigo('elly'),crearAmigo('loula'),crearAmigo('nina')];
}
function arrancar(){
 var W=win.__w;
 if(!W||!W.WORLD||!W.camera){setTimeout(arrancar,250);return}
 if(mundoActual()!=='pocoyo')return;
 if(RT.listo)return;
 var scene=W.camera.parent;
 if(!scene||typeof THREE==='undefined'){setTimeout(arrancar,300);return}
 RT.listo=true;
 /* El motor recalcula el cielo y la luz justo antes de pintar (updateSky, ciclo
    de 5 minutos), así que fijarlos desde el tick no sirve. Aquí se fijan en el
    gancho que corre dentro del propio render, y solo en este mundo: la tarde de
    Pocoyó se queda clara de principio a fin. */
 try{
  scene.onBeforeRender=function(){
   try{
    if(scene.background&&scene.background.isColor)scene.background.setHex(0xa8dcff);
    if(scene.fog)scene.fog.color.setHex(0xbfe6ff);
    if(W.uLight)W.uLight.value=1;
   }catch(e){}
  };
 }catch(e){}
 try{crearMundoVivo(W,scene)}catch(e){console.warn('[pocoyo] mundo vivo',e)}
 /* el jugador empieza en el patio, mirando a la fuente */
 try{
  var me=W.me;
  me.x=156.5;me.z=174.5;me.y=sueloRef(156.5,174.5,18);
  var fx=LUG.patio.x-me.x,fz=LUG.patio.z-me.z;
  me.yaw=Math.atan2(-fx,-fz);me.pitch=0.02;me.vx=0;me.vy=0;me.vz=0;
  for(var i=0;i<9;i++){me.hot[i]=BARRA[i];me.dur[i]=0}
 }catch(e){}
 crearHud();pintarHud();dronInstalar();
 var t0=performance.now();
 function paso(t){
  var dt=Math.min(0.05,(t-t0)/1000);t0=t;
  try{tick(dt,t/1000)}catch(e){}
  requestAnimationFrame(paso);
 }
 requestAnimationFrame(paso);
}
function engancharBarra(){
 var cv=document.querySelector('canvas');
 if(!cv||cv.__pocBarra)return;
 cv.__pocBarra=true;
 cv.addEventListener('pointerdown',function(e){
  try{
   if(mundoActual()!=='pocoyo')return;
   if(RT.fin)return;
   if(usarSeleccion()){e.preventDefault();e.stopPropagation();return}
  }catch(_){}
 },true);
}
setTimeout(engancharBarra,1200);
setTimeout(engancharBarra,4500);

/* --------------------------- contrato del dron ---------------------------- */
/* Lo que el dron de este mundo necesita saber para avisar y marcar el sitio.
   El mundo no pinta nada: solo dice qué falta y dónde. La marca es del dron. */
var OFICIOS_DRON={
 recreativo:{texto:'Da vueltas sobre el patio y el arenero'},
 vigilancia:{texto:'Se queda sobre la manta y dice qué falta'},
 entrega:{texto:'Deja un bocadillo a tus pies'},
 tripulado:{texto:'Te sube a ver el mundo desde arriba'}
};
function dronObjetivos(){
 var out=[],i,a;
 for(i=0;i<RT.amigos.length;i++){a=RT.amigos[i];
  if(a.estado!=='quieto')continue;
  out.push({x:a.x,y:a.y,z:a.z,nombre:a.nombre});
 }
 if(!out.length)out.push({x:LUG.manta.x,y:LUG.manta.h+1,z:LUG.manta.z,nombre:'la manta'});
 return out;
}
function dronMision(){
 var me=win.__w&&win.__w.me,i,a,sentados=contarSentados();
 if(RT.fin){
  return {aviso:RT.ganado?'¡Picnic completo!':'Se acabó la tarde',
   destino:null,hechos:sentados,total:4,fin:true};
 }
 if(RT.fase==='menu'){
  return {aviso:'Reúne a los cuatro en la manta',
   destino:{x:LUG.manta.x,z:LUG.manta.z,nombre:'la manta'},hechos:0,total:4,fin:false};
 }
 var quietos=0,mejor=null,md=1e9;
 for(i=0;i<RT.amigos.length;i++){
  a=RT.amigos[i];
  if(a.estado!=='quieto')continue;
  quietos++;
  var d=me?Math.hypot(me.x-a.x,me.z-a.z):0;
  if(d<md){md=d;mejor=a}
 }
 if(quietos>0&&mejor){
  return {aviso:'Busca a '+mejor.nombre,
   destino:{x:mejor.x,z:mejor.z,nombre:mejor.nombre},
   hechos:4-quietos,total:4,fin:false};
 }
 var enManta=!!(me&&Math.hypot(me.x-LUG.manta.x,me.z-LUG.manta.z)<6.5);
 if(!enManta){
  return {aviso:'Todos contigo: vamos a la manta',
   destino:{x:LUG.manta.x,z:LUG.manta.z,nombre:'la manta'},hechos:4-quietos,total:4,fin:false};
 }
 for(i=0;i<RT.amigos.length;i++){
  a=RT.amigos[i];
  if(a.estado==='sigue'){
   var s=ASIENTOS[a.id];
   return {aviso:'Siéntalos en la manta',
    destino:{x:s.x,z:s.z,nombre:'la manta'},hechos:4-quietos,total:4,fin:false};
  }
 }
 return {aviso:'Siéntalos en la manta',
  destino:{x:LUG.manta.x,z:LUG.manta.z,nombre:'la manta'},hechos:4-quietos,total:4,fin:false};
}
function dronInstalar(){
 if(mundoActual()!=='pocoyo')return;
 var D=win.MUNDO_DRON;
 if(D&&D.__mundo==='pocoyo')return;
 /* en Pocoyó nadie ataca: sin peligros, sin enemigos y sin disparo */
 win.MUNDO_DRON={
  __mundo:'pocoyo',
  mision:dronMision,
  peligros:function(){return []},
  enemigos:function(){return []},
  objetivos:dronObjetivos,
  fase:function(){return RT.fase},
  jugador:function(){var me=win.__w&&win.__w.me;
   return me?{x:me.x,y:me.y,z:me.z,yaw:me.yaw}:null},
  oficios:function(){return OFICIOS_DRON}
 };
}

/* ------------------------------- registro API ----------------------------- */
win.__pocoyo={
 version:'1.0',mundo:'pocoyo',
 huella:function(){return HU},
 lugares:function(){return M.lugares.pocoyo},
 manta:function(){return LUG.manta},
 asientos:function(){return ASIENTOS},
 barra:function(){return M.barra.pocoyo},
 estado:function(){
  return {fase:RT.fase,fin:RT.fin,ganado:RT.ganado,tiempo:+RT.tiempo.toFixed(1),
   siguiendo:contarSiguiendo(),sentados:contarSentados(),
   amigos:RT.amigos.map(function(a){return {id:a.id,n:a.nombre,estado:a.estado,
    x:+a.x.toFixed(1),y:+a.y.toFixed(1),z:+a.z.toFixed(1)}}),
   pocoyo:RT.pocoyo?[+RT.pocoyo.x.toFixed(1),+RT.pocoyo.y.toFixed(1),+RT.pocoyo.z.toFixed(1)]:null,
   botsPark:RT.botsPark}
 },
 contadores:function(){return {globos:RT.globos,pelotas:RT.pelotas,cubos:RT.cubos,bocadillos:RT.bocadillos,mapas:RT.mapas}},
 globo:function(){return {on:RT.globo.on,t:+RT.globo.t.toFixed(2),y0:+RT.globo.y0.toFixed(2),
  maxY:+RT.globo.maxY.toFixed(2),dist:+RT.globo.dist.toFixed(2)}},
 pelota:function(){return RT.pelota?{x:+RT.pelota.x.toFixed(2),y:+RT.pelota.y.toFixed(2),z:+RT.pelota.z.toFixed(2),
  dist:+RT.pelota.dist.toFixed(2),botes:RT.pelota.botes,t:+RT.pelota.t.toFixed(2)}:null},
 usarGlobo:usarGlobo,usarPelota:usarPelota,usarCubo:usarCubo,usarBocadillo:usarBocadillo,usarMapa:usarMapa,
 ponerTiempo:function(s){RT.tiempo=s;return RT.tiempo},
 recoger:function(id){var i;for(i=0;i<RT.amigos.length;i++)if(RT.amigos[i].id===id&&RT.amigos[i].estado==='quieto'){
  RT.amigos[i].estado='sigue';return true}return false},
 recogerTodos:function(){var i;for(i=0;i<RT.amigos.length;i++)if(RT.amigos[i].estado==='quieto')RT.amigos[i].estado='sigue';return contarSiguiendo()},
 teletransporte:function(x,z){try{var me=win.__w.me;me.x=x;me.z=z;me.y=sueloRef(x,z,20);me.vx=me.vy=me.vz=0;return true}catch(e){return false}},
 mirar:function(yaw,pitch){try{var me=win.__w.me;me.yaw=yaw;me.pitch=pitch||0;return true}catch(e){return false}},
 fase:function(){return RT.fase},
 forzarDerrota:function(){RT.tiempo=0.05;return true},
 lista:function(){return FLORES.length}
};

if(typeof document!=='undefined'){
 if(document.readyState==='complete'||document.readyState==='interactive')setTimeout(arrancar,0);
 else window.addEventListener('DOMContentLoaded',function(){setTimeout(arrancar,0)});
}
})();
