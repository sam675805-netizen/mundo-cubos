/* ============================================================================
   mundo-dragonball.js — Mundo "Dragón Ball" para Mundo Cubos
   Módulo aparte: NO toca index.html ni mundos.js. Se registra solo al cargar.

   Cómo lo usa el motor (index.html):
     genWorld()      -> MUNDOS.generar(WORLD, ctx) -> M.gen.dragonball(ctx)
     spawnC          -> MUNDOS.spawn.dragonball
     genStructures   -> se salta el mundo (MUNDOS.yaGenerado.dragonball)
     cielo/noche     -> MUNDOS.cielo.dragonball / MUNDOS.noche.dragonball
     mobs del motor  -> MUNDOS.mobsMotor.dragonball NO existe: cero vacas, cerdos,
                        ovejas, aldeanos, zombis ni dragones del motor
     elevador        -> MUNDOS.elevador.dragonball = false
     barra           -> MUNDOS.barra.dragonball (nube, bastón, ráfaga, senzu, radar, esfera)

   El mundo: islas propias (Casa de Kame, Corporación Cápsula, Estadio del Torneo,
   Monte Paoz y tres isletas), siete esferas del dragón repartidas, radar que las
   marca, vuelo en nube que gasta ki, saibamanes y un jefe que persigue, aliados
   que hablan y dan cosas, y Shenron con tres deseos al juntar las siete.

   Determinista: misma semilla (M.semillas.dragonball / ?seed=) = mismo mundo.
   ============================================================================ */
(function(){
'use strict';
var win=(typeof window!=='undefined')?window:{};
var M=win.MUNDOS=win.MUNDOS||{};
if(M.__dbCargado)return;
M.__dbCargado=1;

var SX=320,SZ=320,SY=48,SEA=10;
var B={AIRE:0,PASTO:1,TIERRA:2,PIEDRA:3,TRONCO:4,HOJAS:5,ARENA:6,LADRILLO:7,CRISTAL:8,
 LANA:9,AGUA:10,TABLON:11,ADOQUIN:12,LAMPARA:13,NIEVE:14,COFRE:15,SBRICK:19,MARMOL:20,
 HORMIGON:21,TINT:22,TERRACOTA:23,ORO:24,DWOOD:25,NEON:26,ANTORCHA:27,LINTERNA:28,
 GLOW:29,PUERTA:30};

/* ---------------- protección del decorado del mundo -----------------------
   Todo lo que el generador coloca como decorado (casa de Kame, Corporación
   Cápsula, Estadio, casa de Goku, palmeras, isletas, cofres, carteles y las
   plataformas de cada sitio) queda apuntado en PROT con su tipo. Ese decorado
   no se rompe: si el jugador mantiene el dedo encima se cancela el golpe y se
   avisa, y si algo lo borra (bots que minan, agua, un estado viejo del mundo)
   se repone solo. El terreno natural (arena, tierra, piedra, mar) sí se puede
   cavar: es lo único que se rompe. */
var PROT=null,PISO_MIN=-1,MARCAR=false,PROT_T=0,PROT_AVISO=0,PROT_REP=0;
function pkey(x,y,z){return x+','+y+','+z}

/* ------------------------------- registro --------------------------------- */
M.nombres=M.nombres||{};M.cielo=M.cielo||{};M.noche=M.noche||{};M.clima=M.clima||{};
M.semillas=M.semillas||{};M.spawn=M.spawn||{};M.lugares=M.lugares||{};M.gen=M.gen||{};
M.yaGenerado=M.yaGenerado||{};M.mobs=M.mobs||{};

M.nombres.dragonball='Dragón Ball';
M.cielo.dragonball=0x8ed0f5;
M.noche.dragonball=0x2c4a72;
M.clima.dragonball='clear';
M.semillas.dragonball=7777;
M.yaGenerado.dragonball=true;
/* este mundo no recibe NADA del motor: ni bichos, ni aldeanos, ni elevador.
   Sin entrada en M.mobs (y sin MUNDOS.mobsMotor.dragonball) el motor no
   engendra nada aquí. */

M.elevador=M.elevador||{};
M.elevador.dragonball=false;

/* ------------------------- azar determinista ------------------------------ */
function sh(x,z,s){var h=(x*374761393+z*668265263+s*1442695041)|0;h=(h^(h>>>13))*1274126177|0;
 return ((h^(h>>>16))>>>0)/4294967295}
function sm(t){return t*t*(3-2*t)}
function vn(x,z,s){var xi=Math.floor(x),zi=Math.floor(z),xf=sm(x-xi),zf=sm(z-zi);
 var a=sh(xi,zi,s),b=sh(xi+1,zi,s),c=sh(xi,zi+1,s),d=sh(xi+1,zi+1,s);
 return a+(b-a)*xf+(c-a)*zf+(a-b-c+d)*xf*zf}

/* mundos.js pone los letreros CINE / RESTAURANTE / TIENDA en la escena de
   cualquier mundo (no comprueba el mundo). En éste no pintan nada: se evita. */
(function(){
 var orig=M.ponerLetreros;
 if(typeof orig!=='function')return;
 M.ponerLetreros=function(){
  try{if((win.__w&&win.__w.WORLD)==='dragonball')return false}catch(e){}
  return orig.apply(this,arguments);
 };
})();

/* ------------------------------- islas ------------------------------------ */
/* cx,cz centro | r radio de tierra firme | alto de la meseta | tipo */
var ISLAS=[
 {k:'kame',   cx:74,  cz:74,  r:23, alto:14, tipo:'kame'},
 {k:'capsula',cx:243, cz:88,  r:33, alto:15, tipo:'capsula'},
 {k:'torneo', cx:168, cz:244, r:29, alto:15, tipo:'torneo'},
 {k:'paoz',   cx:62,  cz:238, r:26, alto:15, tipo:'paoz'},
 {k:'isla1',  cx:152, cz:56,  r:9,  alto:12, tipo:'isleta'},
 {k:'isla2',  cx:118, cz:172, r:8,  alto:12, tipo:'isleta'},
 {k:'isla3',  cx:252, cz:182, r:10, alto:12, tipo:'isleta'}
];
var PAOZ={cx:62,cz:238,r:15,pico:30};

/* altura del terreno en una columna (determinista, sin estado) */
function altura(x,z){
 var h=5,i;
 for(i=0;i<ISLAS.length;i++){
  var I=ISLAS[i],d=Math.hypot(x-I.cx,z-I.cz);
  if(d>I.r+7)continue;
  var hh;
  if(d<=I.r){
   var t=1-d/I.r;
   hh=SEA+1+(I.alto-(SEA+1))*Math.pow(t,0.8);
  }else{
   hh=SEA+1-((d-I.r)/7)*(SEA+1-4);
  }
  if(hh>h)h=hh;
 }
 /* Monte Paoz: un pico de verdad pegado a su isla */
 var dp=Math.hypot(x-PAOZ.cx,z-PAOZ.cz);
 if(dp<PAOZ.r){
  var f=1-dp/PAOZ.r;
  var pico=SEA+1+PAOZ.pico*Math.pow(f,1.7);
  if(pico>h)h=pico;
 }
 /* fondo marino con algo de relieve */
 var n=vn(x/26,z/26,31);
 if(h<SEA+1)h=Math.max(3,h+(n-0.5)*2.2);
 return Math.round(h);
}

/* --------------------------- estado del módulo ---------------------------- */
var HU='',COFRES=0;
var BALES_POS=[],LUG={};
/* sitios del mundo (los usan el generador y la parte viva) */
var KH={x:66,z:74,y:14};
var CC={x:243,z:88,y:15};
var TO={x:168,z:244,y:15};
var GK={x:62,z:250,y:15};

/* ================================ GENERADOR =============================== */
M.gen.dragonball=function(ctx){
 var W=ctx.world,HM=ctx.heightMap,IDX=ctx.idx;
 var sd=((M.semilla?M.semilla('dragonball'):M.semillas.dragonball)|0);
 var x,y,z,i,nCofres=0;
 PROT=new Map();MARCAR=false;PISO_MIN=-1;

 function put(x,y,z,t){if(x<0||x>=SX||z<0||z>=SZ||y<0||y>=SY)return;W[IDX(x,y,z)]=t;
  if(MARCAR&&t&&y>=PISO_MIN)PROT.set(pkey(x,y,z),t)}
 function mirar(x,y,z){if(x<0||x>=SX||z<0||z>=SZ||y<0||y>=SY)return -1;return W[IDX(x,y,z)]}
 function lvl(x,z){x=Math.max(0,Math.min(SX-1,x|0));z=Math.max(0,Math.min(SZ-1,z|0));return HM[z*SX+x]}
 function box(x0,y0,z0,x1,y1,z1,t){for(y=y0;y<=y1;y++)for(x=x0;x<=x1;x++)for(z=z0;z<=z1;z++)put(x,y,z,t)}
 function disco(cx,cz,radio,y,t,relleno){
  for(var dz=-radio;dz<=radio;dz++)for(var dx=-radio;dx<=radio;dx++){
   if(Math.hypot(dx,dz)>radio)continue;
   put(cx+dx,y,cz+dz,relleno?t:t)}
 }
 function cofre(x,y,z,cont){put(x,y,z,B.COFRE);nCofres++;
  if(ctx.structChests)ctx.structChests.push([x,y,z,cont||[24,24,29,13,0,0,0,0,0]])}
 function aplanar(x0,z0,w,d,hh,piso){
  PISO_MIN=hh-1;
  for(x=x0-1;x<=x0+w;x++)for(z=z0-1;z<=z0+d;z++){
   if(x<1||z<1||x>=SX-1||z>=SZ-1)continue;
   for(y=0;y<=hh;y++)put(x,y,z,y<hh?(hh<=SEA+2?B.ARENA:B.TIERRA):piso);
   for(y=hh+1;y<Math.min(SY,hh+16);y++)put(x,y,z,B.AIRE);
   HM[z*SX+x]=hh}
  PISO_MIN=-1}

 W.fill(0);

 /* ---- 1. mar y islas ---- */
 for(z=0;z<SZ;z++)for(x=0;x<SX;x++){
  var h=altura(x,z);
  HM[z*SX+x]=h;
  var playa=h<=SEA+2;
  var alto=h>SEA+16;
  for(y=0;y<=h;y++){
   var t;
   if(y===h)t=playa?B.ARENA:(alto?(h>SEA+24?B.PIEDRA:B.PIEDRA):B.PASTO);
   else if(y>=h-3)t=playa?B.ARENA:(alto?B.PIEDRA:B.TIERRA);
   else t=B.PIEDRA;
   put(x,y,z,t);
  }
  for(y=h+1;y<=SEA;y++)put(x,y,z,B.AGUA);
  /* nieve en la punta del Monte Paoz */
  if(h>SEA+26)put(x,h,z,B.NIEVE);
 }

 /* ---- 2. palmeras en las islas ---- */
 MARCAR=true;
 for(z=4;z<SZ-4;z++)for(x=4;x<SX-4;x++){
  h=lvl(x,z);
  if(h<SEA+2||h>SEA+9)continue;
  if(mirar(x,h,z)!==B.PASTO&&mirar(x,h,z)!==B.ARENA)continue;
  if(sh(x,z,sd+5)<0.9905)continue;
  var alto2=3+Math.floor(sh(x+1,z+2,sd+6)*3);
  var bien=true;
  for(i=1;i<=alto2;i++)if(mirar(x,h+i,z)!==B.AIRE)bien=false;
  if(!bien)continue;
  for(i=1;i<=alto2;i++)put(x,h+i,z,B.TRONCO);
  /* copa de palmera: seis brazos que suben y caen, y dos cocos */
  var hy=h+alto2+1;
  put(x,hy,z,B.HOJAS);put(x,hy+1,z,B.HOJAS);
  var BRAZOS=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1]];
  for(var bz=0;bz<BRAZOS.length;bz++){
   var ddx=BRAZOS[bz][0],ddz=BRAZOS[bz][1];
   for(var paso=1;paso<=3;paso++){
    var yy=hy+(paso===1?1:0);
    put(x+ddx*paso,yy,z+ddz*paso,B.HOJAS);
    if(paso===2&&ddx!==0&&ddz!==0){put(x+ddx*paso+ddx,yy,z+ddz*paso,B.HOJAS)}
   }
  }
  put(x+1,hy-1,z,B.MADERAOSC);put(x-1,hy-1,z,B.MADERAOSC);
 }

 /* ---- 3. Casa de Kame ---- */
 (function kame(){
  var hb=altura(KH.x,KH.z);
  aplanar(KH.x-7,KH.z-6,15,13,hb,B.ARENA);
  KH.y=hb;
  /* base de roca */
  for(var dz=-5;dz<=5;dz++)for(var dx=-5;dx<=5;dx++){
   if(Math.hypot(dx,dz)>5.4)continue;
   put(KH.x+dx,hb,KH.z+dz,B.PIEDRA);
  }
  /* casa redonda: paredes blancas, ventanas y techo rojo */
  var R=4;
  for(var yy=1;yy<=4;yy++){
   for(dz=-R;dz<=R;dz++)for(dx=-R;dx<=R;dx++){
    var dd=Math.hypot(dx,dz);
    if(dd>R+0.35||dd<R-0.9)continue;
    var t=B.MARMOL;
    if(yy===2&&(Math.abs(dx)>=3||Math.abs(dz)>=3))t=B.CRISTAL;
    put(KH.x+dx,hb+yy,KH.z+dz,t);
   }
  }
  /* techo: discos que se cierran */
  put(KH.x,hb+5,KH.z,B.AIRE);
  for(var rr=0;rr<=R;rr++){
   for(dz=-R;dz<=R;dz++)for(dx=-R;dx<=R;dx++){
    var d3=Math.hypot(dx,dz);
    if(d3>R-rr+0.3)continue;
    put(KH.x+dx,hb+5+rr,KH.z+dz,B.TERRACOTA);
   }
  }
  put(KH.x,hb+9,KH.z,B.LUZ);
  /* puerta al sur */
  put(KH.x,hb+1,KH.z+R,B.AIRE);put(KH.x,hb+2,KH.z+R,B.AIRE);
  put(KH.x,hb+1,KH.z+R-1,B.PUERTA);put(KH.x,hb+2,KH.z+R-1,B.PUERTA);
  put(KH.x-3,hb+1,KH.z+R+1,B.ANTORCHA);put(KH.x+3,hb+1,KH.z+R+1,B.ANTORCHA);
  /* colchoneta y mesa dentro */
  put(KH.x-2,hb+1,KH.z-2,B.LANA);put(KH.x-1,hb+1,KH.z-2,B.LANA);
  put(KH.x+2,hb+1,KH.z-1,B.TABLON);
  put(KH.x+2,hb+2,KH.z-1,B.COFRE);
  if(ctx.structChests)ctx.structChests.push([KH.x+2,hb+2,KH.z-1,[24,29,13,0,0,0,0,0,0]]);nCofres++;
  /* arena de la playa delante */
  for(dz=5;dz<=11;dz++)for(dx=-6;dx<=6;dx++)put(KH.x+dx,hb,KH.z+dz,B.ARENA);
  if(ctx.wonders)ctx.wonders.push(['Casa de Kame',KH.x,KH.z]);
  LUG.kame=[KH.x,KH.z];
 })();

 /* ---- 4. Corporación Cápsula ---- */
 (function capsula(){
  var hb=altura(CC.x,CC.z);
  aplanar(CC.x-15,CC.z-12,31,25,hb,B.PASTO);
  CC.y=hb;
  /* plaza de adoquín */
  for(var dz=-11;dz<=11;dz++)for(var dx=-13;dx<=13;dx++){
   if(Math.hypot(dx/1.2,dz)>11.6)continue;
   put(CC.x+dx,hb,CC.z+dz,B.ADOQUIN);
  }
  /* edificio principal: 21x15, seis de alto, ventanas azules */
  var x0=CC.x-10,z0=CC.z-7,w=21,d=15;
  for(var yy=1;yy<=6;yy++)for(dx=0;dx<w;dx++)for(dz=0;dz<d;dz++){
   var ex=(dx===0||dx===w-1),ez=(dz===0||dz===d-1);
   if(!ex&&!ez)continue;
   var t=B.MARMOL;
   if(yy===2||yy===4)t=B.TINT;
   if(ex&&ez)t=B.HORMIGON;
   put(x0+dx,hb+yy,z0+dz,t);
  }
  /* puerta doble al sur */
  put(CC.x,hb+1,z0+d-1,B.AIRE);put(CC.x,hb+2,z0+d-1,B.AIRE);
  put(CC.x-1,hb+1,z0+d-1,B.AIRE);put(CC.x-1,hb+2,z0+d-1,B.AIRE);
  /* cúpula */
  for(var rr2=1;rr2<=5;rr2++){
   var rad=8-rr2;
   for(dz=-rad;dz<=rad;dz++)for(dx=-rad;dx<=rad;dx++){
    if(Math.hypot(dx,dz)>rad)continue;
    put(CC.x+dx,hb+6+rr2,z0+7+dz,B.MARMOL);
   }
  }
  /* cápsula dorada sobre la cúpula (cuerpo recto y dos puntas) */
  for(var dxc=-3;dxc<=3;dxc++){
   if(Math.abs(dxc)<=2){
    for(var zc=z0+6;zc<=z0+8;zc++){put(CC.x+dxc,hb+12,zc,B.ORO);put(CC.x+dxc,hb+13,zc,B.ORO)}
   }else{
    put(CC.x+dxc,hb+12,z0+7,B.ORO);
   }
  }
  put(CC.x,hb+14,z0+7,B.GLOW);
  /* interior: suelo, mostrador y cofre */
  for(dz=1;dz<d-1;dz++)for(dx=1;dx<w-1;dx++)put(x0+dx,hb,z0+dz,B.MARMOL);
  put(x0+3,hb+1,z0+3,B.TABLON);put(x0+4,hb+1,z0+3,B.TABLON);
  put(x0+3,hb+1,z0+10,B.COFRE);
  if(ctx.structChests)ctx.structChests.push([x0+3,hb+1,z0+10,[24,29,22,0,0,0,0,0,0]]);nCofres++;
  /* torre-cápsula horizontal al lado */
  var tx=CC.x+13,tz=CC.z-2;
  for(dx=0;dx<9;dx++)for(dz=-2;dz<=2;dz++)for(yy=1;yy<=5;yy++){
   var dd2=Math.hypot(dz,(yy-3)*1.1);
   if(dd2>2.3)continue;
   put(tx+dx,hb+yy,tz+dz,dx<2||dx>6?B.TERRACOTA:B.MARMOL);
  }
  /* plataforma de aterrizaje */
  for(dz=-5;dz<=5;dz++)for(dx=-5;dx<=5;dx++){
   var r3=Math.hypot(dx,dz);
   if(r3>5)continue;
   put(CC.x-13+dx,hb,CC.z+10+dz,r3>4?B.ORO:B.HORMIGON);
  }
  put(CC.x-13,hb+1,CC.z+10,B.LINTERNA);
  if(ctx.wonders)ctx.wonders.push(['Corporación Cápsula',CC.x,CC.z]);
  LUG.capsula=[CC.x,CC.z];
 })();

 /* ---- 5. Estadio del Torneo ---- */
 (function torneo(){
  var hb=altura(TO.x,TO.z);
  aplanar(TO.x-14,TO.z-14,29,29,hb,B.PASTO);
  TO.y=hb;
  var R2=13;
  /* suelo de piedra */
  for(var dz=-R2;dz<=R2;dz++)for(var dx=-R2;dx<=R2;dx++){
   if(Math.hypot(dx,dz)>R2+0.4)continue;
   put(TO.x+dx,hb,TO.z+dz,B.SBRICK);
  }
  /* graderío: cuenco de escalones que suben hacia la pared */
  for(dz=-R2;dz<=R2;dz++)for(dx=-R2;dx<=R2;dx++){
   var m2=Math.max(Math.abs(dx),Math.abs(dz));
   if(m2>R2)continue;
   var hg=0;
   if(m2>=R2-8)hg=Math.min(4,1+Math.floor((m2-(R2-8))/2));
   for(var yy2=1;yy2<=hg;yy2++)put(TO.x+dx,hb+yy2,TO.z+dz,yy2===hg?B.MARMOL:B.SBRICK);
  }
  /* muro exterior */
  for(var a=-R2;a<=R2;a++){
   for(var yy3=1;yy3<=5;yy3++){
    put(TO.x+a,hb+yy3,TO.z-R2,B.SBRICK);put(TO.x+a,hb+yy3,TO.z+R2,B.SBRICK);
    put(TO.x-R2,hb+yy3,TO.z+a,B.SBRICK);put(TO.x+R2,hb+yy3,TO.z+a,B.SBRICK);
   }
  }
  /* entrada sur */
  for(var a2=-2;a2<=2;a2++)for(var yy4=1;yy4<=3;yy4++)put(TO.x+a2,hb+yy4,TO.z+R2,B.AIRE);
  /* cuadrilátero central elevado */
  for(dz=-4;dz<=4;dz++)for(dx=-4;dx<=4;dx++)put(TO.x+dx,hb+2,TO.z+dz,B.MARMOL);
  for(dx=-4;dx<=4;dx++){put(TO.x+dx,hb+1,TO.z-4,B.TERRACOTA);put(TO.x+dx,hb+1,TO.z+4,B.TERRACOTA);
   put(TO.x-4,hb+1,TO.z+dx,B.TERRACOTA);put(TO.x+4,hb+1,TO.z+dx,B.TERRACOTA)}
  /* cuatro columnas con luz */
  var esq=[[-11,-11],[11,-11],[-11,11],[11,11]];
  for(i=0;i<esq.length;i++){
   var px=TO.x+esq[i][0],pz=TO.z+esq[i][1];
   for(var yy5=1;yy5<=7;yy5++)put(px,hb+yy5,pz,B.MARMOL);
   put(px,hb+8,pz,B.LUZ);
  }
  /* cofre en las gradas */
  put(TO.x+9,hb+2,TO.z-9,B.COFRE);
  if(ctx.structChests)ctx.structChests.push([TO.x+9,hb+2,TO.z-9,[24,29,13,0,0,0,0,0,0]]);nCofres++;
  if(ctx.wonders)ctx.wonders.push(['Estadio del Torneo',TO.x,TO.z]);
  LUG.torneo=[TO.x,TO.z];
 })();

 /* ---- 6. Casa de Goku al pie del Monte Paoz ---- */
 (function paoz(){
  var hb=altura(GK.x,GK.z);
  aplanar(GK.x-6,GK.z-5,13,11,hb,B.PASTO);
  GK.y=hb;
  var R4=4;
  for(var yy=1;yy<=3;yy++)for(var dz=-R4;dz<=R4;dz++)for(var dx=-R4;dx<=R4;dx++){
   var d5=Math.hypot(dx,dz);
   if(d5>R4+0.3||d5<R4-0.9)continue;
   var t2=B.MARMOL;
   if(yy===2&&(Math.abs(dx)>=3||Math.abs(dz)>=3))t2=B.CRISTAL;
   put(GK.x+dx,hb+yy,GK.z+dz,t2);
  }
  for(var rr4=0;rr4<=R4;rr4++)for(var dz2=-R4;dz2<=R4;dz2++)for(var dx2=-R4;dx2<=R4;dx2++){
   if(Math.hypot(dx2,dz2)>R4-rr4+0.3)continue;
   put(GK.x+dx2,hb+4+rr4,GK.z+dz2,B.TERRACOTA);
  }
  put(GK.x,hb+1,GK.z+R4,B.AIRE);put(GK.x,hb+2,GK.z+R4,B.AIRE);
  put(GK.x,hb+1,GK.z+R4-1,B.PUERTA);put(GK.x,hb+2,GK.z+R4-1,B.PUERTA);
  put(GK.x+2,hb+1,GK.z-1,B.TABLON);
  /* huerto y valla */
  for(var dx3=-5;dx3<=5;dx3++){put(GK.x+dx3,hb+1,GK.z-4,B.TABLON)}
  put(GK.x-5,hb+1,GK.z+1,B.COFRE);
  if(ctx.structChests)ctx.structChests.push([GK.x-5,hb+1,GK.z+1,[24,29,13,0,0,0,0,0,0]]);nCofres++;
  /* camino de adoquín hacia la playa */
  for(var zz=GK.z+5;zz<=GK.z+12;zz++)for(var xx=GK.x-1;xx<=GK.x+1;xx++)put(xx,lvl(xx,zz),zz,B.ADOQUIN);
  if(ctx.wonders)ctx.wonders.push(['Casa de Goku',GK.x,GK.z]);
  LUG.paoz=[GK.x,GK.z];
 })();

 /* ---- 7. isletas: arena, roca y una palmera cada una ---- */
 (function isletas(){
  for(var k=4;k<ISLAS.length;k++){
   var I=ISLAS[k],hb2=altura(I.cx,I.cz);
   aplanar(I.cx-3,I.cz-3,7,7,hb2,B.ARENA);
   put(I.cx+2,hb2+1,I.cz+2,B.PIEDRA);put(I.cx+2,hb2+2,I.cz+2,B.PIEDRA);
   put(I.cx-2,hb2+1,I.cz-1,B.TRONCO);put(I.cx-2,hb2+2,I.cz-1,B.TRONCO);
   put(I.cx-2,hb2+3,I.cz-1,B.HOJAS);
   put(I.cx+1,hb2+1,I.cz-2,B.HOJAS);
   LUG[I.k]=[I.cx,I.cz];
  }
 })();

 MARCAR=false;PISO_MIN=-1;

 /* ---- 8. las siete esferas: dónde están ---- */
 BALES_POS=[
  [KH.x+11,KH.z+9,'Casa de Kame'],
  [CC.x-13,CC.z+10,'Corporación Cápsula'],
  [TO.x+9,TO.z-9,'Estadio del Torneo'],
  [PAOZ.cx,PAOZ.cz,'cima del Monte Paoz'],
  [ISLAS[4].cx,ISLAS[4].cz,'isleta del norte'],
  [ISLAS[5].cx,ISLAS[5].cz,'isleta del centro'],
  [ISLAS[6].cx,ISLAS[6].cz,'isleta del este']
 ];
 for(i=0;i<BALES_POS.length;i++){
  var bp=BALES_POS[i];
  bp[3]=lvl(bp[0],bp[1])+1;
  if(i===2)bp[3]=TO.y+3;          /* en las gradas */
  if(i===3)bp[3]=lvl(bp[0],bp[1])+1; /* cima del Paoz */
 }

 /* ---- 8b. poda: el generador manda, y las puertas son del motor ----
   Se quitan del registro: lo que el generador dejó en aire, los bloques de
   puerta (se abren y se cierran con un toque) y las celdas que el motor
   despeja al cargar en el paso de cada puerta (fixDoorways). */
 (function podar(){
  function solido(t){return t&&t!==B.AGUA}
  function quitar(x,y,z){if(x<0||x>=SX||z<0||z>=SZ||y<0||y>=SY)return;PROT.delete(pkey(x,y,z))}
  var fuera=[];
  PROT.forEach(function(t,k){
   var p=k.split(','),x=+p[0],y=+p[1],z=+p[2];
   if(!W[IDX(x,y,z)])fuera.push(k);
  });
  for(var j=0;j<fuera.length;j++)PROT.delete(fuera[j]);
  for(var y2=1;y2<SY-1;y2++)for(var x2=1;x2<SX-1;x2++)for(var z2=1;z2<SZ-1;z2++){
   var td=W[IDX(x2,y2,z2)];
   if(td!==30&&td!==31)continue;
   quitar(x2,y2,z2);quitar(x2,y2-1,z2);quitar(x2,y2-2,z2);quitar(x2,y2+1,z2);quitar(x2,y2+2,z2);
   var xw=solido(W[IDX(x2-1,y2,z2)])&&solido(W[IDX(x2+1,y2,z2)]);
   var zw=solido(W[IDX(x2,y2,z2-1)])&&solido(W[IDX(x2,y2,z2+1)]);
   if(xw&&!zw){for(var dd=-1;dd<=1;dd+=2){quitar(x2,y2,z2+dd);quitar(x2,y2+1,z2+dd)}}
   else if(zw&&!xw){for(var dd2=-1;dd2<=1;dd2+=2){quitar(x2+dd2,y2,z2);quitar(x2+dd2,y2+1,z2)}}
  }
 })();

 /* ---- 9. huella (determinismo) ---- */
 var hh2=2166136261;
 for(i=0;i<W.length;i+=7){hh2^=W[i];hh2=Math.imul(hh2,16777619)}
 for(i=0;i<HM.length;i+=3){hh2^=HM[i];hh2=Math.imul(hh2,16777619)}
 HU=(hh2>>>0).toString(16);COFRES=nCofres;

 LUG.esferas=BALES_POS.map(function(b){return [b[0],b[1]]});
 M.lugares.dragonball={kame:LUG.kame,capsula:LUG.capsula,torneo:LUG.torneo,paoz:LUG.paoz,
  isleta1:LUG.isla1,isleta2:LUG.isla2,isleta3:LUG.isla3,esferas:LUG.esferas};
 M.spawn.dragonball=[KH.x+1,KH.z+17];
};

/* ------------------------------- miniatura -------------------------------- */
(function portada(){
 try{
  if(typeof document==='undefined')return;
  win.PORTADAS=win.PORTADAS||{};
  if(win.PORTADAS.dragonball)return;
  var cv=document.createElement('canvas');cv.width=320;cv.height=150;
  var g=cv.getContext('2d');
  var gr=g.createLinearGradient(0,0,0,150);
  gr.addColorStop(0,'#3f8fd8');gr.addColorStop(.5,'#8ecdf2');gr.addColorStop(1,'#bfe6ff');
  g.fillStyle=gr;g.fillRect(0,0,320,150);
  /* nubes */
  g.fillStyle='#ffffffcc';for(var i=0;i<4;i++){g.beginPath();g.ellipse(40+i*76,28+(i%2)*12,28,9,0,0,6.3);g.fill()}
  /* mar */
  g.fillStyle='#2f7fc0';g.fillRect(0,104,320,46);
  g.fillStyle='#5aa8dd';for(var w=0;w<5;w++){g.fillRect(0,110+w*8,320,3)}
  /* isla de la casa de Kame */
  g.fillStyle='#e8d9a8';g.beginPath();g.ellipse(78,112,52,16,0,0,6.3);g.fill();
  g.fillStyle='#f4f4f4';g.fillRect(52,84,52,26);
  g.fillStyle='#e0574a';g.beginPath();g.moveTo(46,86);g.lineTo(78,62);g.lineTo(110,86);g.closePath();g.fill();
  g.fillStyle='#9fd4f0';g.fillRect(62,92,12,10);g.fillRect(84,92,12,10);
  /* montaña al fondo */
  g.fillStyle='#6d7f8c';g.beginPath();g.moveTo(200,104);g.lineTo(262,26);g.lineTo(320,104);g.closePath();g.fill();
  g.fillStyle='#f0f7ff';g.beginPath();g.moveTo(246,48);g.lineTo(262,26);g.lineTo(278,48);g.closePath();g.fill();
  /* esfera del dragón */
  g.fillStyle='#ff9d1e';g.beginPath();g.arc(150,104,17,0,6.3);g.fill();
  g.fillStyle='#ffd24a';g.beginPath();g.arc(145,99,9,0,6.3);g.fill();
  g.fillStyle='#c8102e';for(var s=0;s<4;s++){var a=s*1.57+0.4;
   g.beginPath();g.arc(150+Math.cos(a)*8,104+Math.sin(a)*8,3.4,0,6.3);g.fill()}
  win.PORTADAS.dragonball=cv.toDataURL('image/jpeg',0.82);
 }catch(e){}
})();

/* ------------------------------- herramientas ----------------------------- */
var ID_NUBE=300,ID_BASTON=301,ID_KI=302,ID_SENZU=303,ID_RADAR=304,ID_ESFERA=305;
function icono(fn){
 try{var c=document.createElement('canvas');c.width=c.height=32;var g=c.getContext('2d');
  fn(g);return c.toDataURL('image/png')}catch(e){return ''}
}
var ICO_NUBE=icono(function(g){
 g.fillStyle='#ffffff';g.beginPath();g.arc(11,20,7,0,6.3);g.arc(19,18,8,0,6.3);g.arc(24,22,6,0,6.3);g.fill();
 g.fillStyle='#cfe3f2';g.beginPath();g.arc(11,23,5,0,6.3);g.arc(20,24,5,0,6.3);g.fill();
 g.fillStyle='#ffcf3a';g.fillRect(6,13,3,3);
});
var ICO_BASTON=icono(function(g){
 g.strokeStyle='#b8352c';g.lineWidth=4;g.lineCap='round';
 g.beginPath();g.moveTo(8,28);g.lineTo(24,6);g.stroke();
 g.strokeStyle='#e0c07a';g.lineWidth=3;
 g.beginPath();g.moveTo(6,26);g.lineTo(11,31);g.stroke();
 g.beginPath();g.moveTo(22,4);g.lineTo(27,9);g.stroke();
});
var ICO_KI=icono(function(g){
 var gr=g.createRadialGradient(16,16,2,16,16,14);
 gr.addColorStop(0,'#ffffff');gr.addColorStop(.45,'#9fe8ff');gr.addColorStop(1,'#1f6fd0');
 g.fillStyle=gr;g.beginPath();g.arc(16,16,12,0,6.3);g.fill();
 g.strokeStyle='#ffffffcc';g.lineWidth=2;g.beginPath();g.arc(16,16,14,0,6.3);g.stroke();
});
var ICO_SENZU=icono(function(g){
 g.fillStyle='#5fbf4a';g.beginPath();g.ellipse(16,17,11,7,0.5,0,6.3);g.fill();
 g.fillStyle='#8fe07a';g.beginPath();g.ellipse(14,15,7,4,0.5,0,6.3);g.fill();
 g.strokeStyle='#3c8a2f';g.lineWidth=2;g.beginPath();g.moveTo(24,11);g.lineTo(29,7);g.stroke();
});
var ICO_RADAR=icono(function(g){
 g.fillStyle='#dfe7ee';g.beginPath();g.arc(16,15,11,0,6.3);g.fill();
 g.fillStyle='#0f3d24';g.beginPath();g.arc(16,15,8,0,6.3);g.fill();
 g.strokeStyle='#4bff9a';g.lineWidth=2;
 for(var r=3;r<=7;r+=2){g.beginPath();g.arc(16,15,r,0,6.3);g.stroke()}
 g.strokeStyle='#4bff9a';g.beginPath();g.moveTo(16,15);g.lineTo(22,9);g.stroke();
 g.fillStyle='#ff9d1e';g.beginPath();g.arc(21,10,2,0,6.3);g.fill();
});
var ICO_ESFERA=icono(function(g){
 var gr=g.createRadialGradient(13,12,2,16,16,13);
 gr.addColorStop(0,'#ffe08a');gr.addColorStop(.55,'#ff9d1e');gr.addColorStop(1,'#d97a00');
 g.fillStyle=gr;g.beginPath();g.arc(16,16,12,0,6.3);g.fill();
 g.fillStyle='#c8102e';
 g.beginPath();g.arc(12,12,2.4,0,6.3);g.fill();g.beginPath();g.arc(20,12,2.4,0,6.3);g.fill();
 g.beginPath();g.arc(12,20,2.4,0,6.3);g.fill();g.beginPath();g.arc(20,20,2.4,0,6.3);g.fill();
});
function registrarTipos(){
 var T=null;
 try{if(typeof TYPES!=='undefined'&&TYPES)T=TYPES}catch(e){}
 if(!T){try{T=win.__w&&win.__w.TYPES}catch(e){}}
 if(!T)return false;
 if(T[ID_NUBE]&&T[ID_ESFERA])return true;
 T[ID_NUBE]={n:'Nube voladora',hard:0,tiles:[0,0,0,0,0,0],icon:0,icono:ICO_NUBE,noBloque:true,sinBarra:true,avg:[.95,.97,1]};
 T[ID_BASTON]={n:'Bastón',hard:0,tiles:[0,0,0,0,0,0],icon:0,icono:ICO_BASTON,noBloque:true,sinBarra:true,avg:[.72,.2,.18]};
 T[ID_KI]={n:'Ráfaga de ki',hard:0,tiles:[0,0,0,0,0,0],icon:0,icono:ICO_KI,noBloque:true,sinBarra:true,avg:[.62,.9,1]};
 T[ID_SENZU]={n:'Senzu',hard:0,tiles:[0,0,0,0,0,0],icon:0,icono:ICO_SENZU,noBloque:true,sinBarra:true,avg:[.37,.75,.29]};
 T[ID_RADAR]={n:'Radar de esferas',hard:0,tiles:[0,0,0,0,0,0],icon:0,icono:ICO_RADAR,noBloque:true,sinBarra:true,avg:[.3,.85,.55]};
 T[ID_ESFERA]={n:'Esfera del dragón',hard:0,tiles:[0,0,0,0,0,0],icon:0,icono:ICO_ESFERA,noBloque:true,sinBarra:true,avg:[1,.62,.12]};
 try{T.length=Math.max(T.length,ID_ESFERA+1)}catch(e){}
 return true;
}
M.barra=M.barra||{};
(function esperarTipos(n){
 if(registrarTipos()){
  try{M.barra.dragonball=[ID_NUBE,ID_BASTON,ID_KI,ID_SENZU,ID_RADAR,ID_ESFERA,0,0,0]}catch(e){}
  return}
 if(n>800)return;
 setTimeout(function(){esperarTipos(n+1)},5);
})(0);

/* =============================== PARTE VIVA =============================== */
var RT={listo:false,grupo:null,ki:100,kiMax:100,esferas:0,bajas:0,senzus:2,
 jefeActivo:false,jefeVisto:false,fin:null,invocado:false,deseo:null,
 t0:0,tiempo:720,vidaMax:20,radarPing:0,avisoT:0,aliados:[],enemigos:[],
 proyectiles:[],balas:[],jefe:null,shenron:null,nube:null,mano:null,manoId:0,
 jugando:false,ultimoPitido:0,regalo:{},burbujas:[]};

function mundoActual(){try{return (win.__w&&win.__w.WORLD)||''}catch(e){return ''}}

/* En este mundo no vuelan los drones del pueblo: drones.js se monta solo en
   cuanto existe el juego, asi que se le dice que no antes de que cargue. */
try{win.CUBOS_DRONES_AUTO=false}catch(e){}
function W_(){return win.__w||null}

function suelo(x,z){
 var W=W_();if(!W||!W.get)return SEA+1;
 for(var y=SY-2;y>=1;y--){var t=W.get(Math.floor(x),y,Math.floor(z));if(t&&t!==B.AGUA)return y+1}
 return SEA+1;
}
function mat(c,op){return new THREE.MeshBasicMaterial({color:c,fog:true,transparent:(op!=null),opacity:(op==null?1:op)})}
function caja(w,h,d,c,op){return new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c,op))}
function esf(r,c,op,seg){return new THREE.Mesh(new THREE.SphereGeometry(r,seg||10,seg||8),mat(c,op))}

/* --------------------------- modelos de rivales --------------------------- */
function saibaman(x,z){
 var g=new THREE.Group();
 var verde=mat(0x4f9b3a),osc=mat(0x357026),rojo=mat(0xd42a2a),blanco=mat(0xf2f2e8);
 var cuerpo=caja(.62,.8,.42,0x4f9b3a);cuerpo.position.y=.95;g.add(cuerpo);
 var cabeza=caja(.5,.45,.45,0x4f9b3a);cabeza.position.y=1.55;g.add(cabeza);
 for(var s=-1;s<=1;s+=2){
  var ojo=caja(.1,.08,.04,0xd42a2a);ojo.position.set(s*.13,1.6,.24);g.add(ojo);
  var pua=caja(.08,.26,.08,0x357026);pua.position.set(s*.12,1.84,0);pua.rotation.z=s*0.35;g.add(pua);
  var brazo=caja(.16,.55,.16,0x357026);brazo.position.set(s*.4,1.0,0);g.add(brazo);
 }
 var boca=caja(.26,.08,.04,0x8a2a2a);boca.position.set(0,1.44,.23);g.add(boca);
 var piernas=[];
 for(var p=-1;p<=1;p+=2){
  var pi=caja(.18,.55,.18,0x357026);pi.position.set(p*.17,.28,0);g.add(pi);piernas.push(pi);
 }
 var cola=caja(.14,.5,.14,0x4f9b3a);cola.position.set(0,.75,-.3);cola.rotation.x=0.6;g.add(cola);
 g.position.set(x,suelo(x,z),z);
 return {g:g,piernas:piernas,hp:26,hpMax:26,vivo:true,x:x,z:z,y:g.position.y,
  vy:0,atk:0,hop:0,fase:(x*7+z*3)%628/100,tipo:'saibaman'};
}
function jefeModelo(x,y,z){
 var g=new THREE.Group();
 var blanco=mat(0xf4f2ea),morado=mat(0x8a4bc8),morado2=mat(0x6a2fa8),rojo=mat(0xd42a2a);
 var cuerpo=caja(.9,1.1,.6,0xf4f2ea);cuerpo.position.y=1.5;g.add(cuerpo);
 var pecho=caja(.94,.45,.64,0x8a4bc8);pecho.position.y=1.75;g.add(pecho);
 var cabeza=caja(.55,.5,.5,0xf4f2ea);cabeza.position.y=2.25;g.add(cabeza);
 var casco=caja(.6,.26,.54,0x8a4bc8);casco.position.y=2.46;g.add(casco);
 for(var s=-1;s<=1;s+=2){
  var ojo=caja(.1,.08,.04,0xd42a2a);ojo.position.set(s*.13,2.28,.26);g.add(ojo);
  var cuerno=caja(.09,.3,.09,0x6a2fa8);cuerno.position.set(s*.2,2.66,0);g.add(cuerno);
  var hombro=caja(.3,.3,.4,0x6a2fa8);hombro.position.set(s*.55,1.95,0);g.add(hombro);
  var brazo=caja(.22,.8,.22,0xf4f2ea);brazo.position.set(s*.6,1.35,0);g.add(brazo);
  var pierna=caja(.26,.9,.26,0xf4f2ea);pierna.position.set(s*.22,.5,0);g.add(pierna);
 }
 var cola=caja(.2,.2,1.1,0x8a4bc8);cola.position.set(0,1.1,-.6);g.add(cola);
 g.position.set(x,y,z);
 return {g:g,hp:240,hpMax:240,vivo:true,x:x,z:z,y:y,atk:0,disparo:2.5,tipo:'jefe'};
}

/* ----------------------------- modelos de aliados ------------------------- */
function kameSennin(x,z){
 var g=new THREE.Group();
 var piel=mat(0xe8c39a),caparazon=mat(0xd9a441),blanco=mat(0xf2f2f2),gafas=mat(0x2a2a2a);
 var cuerpo=caja(.6,.7,.42,0xe8c39a);cuerpo.position.y=.85;g.add(cuerpo);
 var capar=caja(.7,.55,.3,0xd9a441);capar.position.set(0,.95,-.24);g.add(capar);
 var cabeza=caja(.42,.42,.42,0xe8c39a);cabeza.position.y=1.4;g.add(cabeza);
 var barba=caja(.3,.28,.12,0xf2f2f2);barba.position.set(0,1.22,.22);g.add(barba);
 var gafa=caja(.4,.1,.06,0x2a2a2a);gafa.position.set(0,1.47,.21);g.add(gafa);
 var baston=caja(.07,1.3,.07,0xb8352c);baston.position.set(.42,.9,.1);g.add(baston);
 for(var s=-1;s<=1;s+=2){var p=caja(.16,.5,.16,0xe8c39a);p.position.set(s*.16,.25,0);g.add(p)}
 g.position.set(x,suelo(x,z),z);
 return g;
}
function bulma(x,z){
 var g=new THREE.Group();
 var piel=mat(0xf0c9a0),pelo=mat(0x2fa8e0),vestido=mat(0xe86aa8),blanco=mat(0xf2f2f2);
 var cuerpo=caja(.5,.8,.4,0xe86aa8);cuerpo.position.y=.85;g.add(cuerpo);
 var cabeza=caja(.4,.4,.4,0xf0c9a0);cabeza.position.y=1.42;g.add(cabeza);
 var melena=caja(.46,.34,.46,0x2fa8e0);melena.position.y=1.62;g.add(melena);
 var coleta=caja(.14,.5,.14,0x2fa8e0);coleta.position.set(0,1.5,-.28);g.add(coleta);
 for(var s=-1;s<=1;s+=2){var ojo=caja(.06,.06,.02,0x1a1a1a);ojo.position.set(s*.1,1.45,.21);g.add(ojo)}
 for(var p2=-1;p2<=1;p2+=2){var pi=caja(.14,.5,.14,0xf0c9a0);pi.position.set(p2*.13,.25,0);g.add(pi)}
 g.position.set(x,suelo(x,z),z);
 return g;
}
function goku(x,z){
 var g=new THREE.Group();
 var piel=mat(0xf0c9a0),naranja=mat(0xe8742a),azul=mat(0x2a5ac8),pelo=mat(0x1a1a1a);
 var cuerpo=caja(.58,.8,.4,0xe8742a);cuerpo.position.y=.95;g.add(cuerpo);
 var cinto=caja(.6,.12,.42,0x2a5ac8);cinto.position.y=.62;g.add(cinto);
 var cabeza=caja(.4,.4,.4,0xf0c9a0);cabeza.position.y=1.5;g.add(cabeza);
 var pelo1=caja(.46,.22,.44,0x1a1a1a);pelo1.position.y=1.74;g.add(pelo1);
 for(var k=-1;k<=1;k++){var pua=caja(.12,.3,.12,0x1a1a1a);pua.position.set(k*.15,1.9,0);pua.rotation.z=k*0.4;g.add(pua)}
 for(var s2=-1;s2<=1;s2+=2){
  var ojo2=caja(.07,.07,.02,0x1a1a1a);ojo2.position.set(s2*.1,1.53,.21);g.add(ojo2);
  var brazo2=caja(.16,.6,.16,0xe8742a);brazo2.position.set(s2*.38,.95,0);g.add(brazo2);
  var pi2=caja(.18,.6,.18,0xe8742a);pi2.position.set(s2*.16,.3,0);g.add(pi2);
 }
 g.position.set(x,suelo(x,z),z);
 return g;
}
function krillin(x,z){
 var g=new THREE.Group();
 var piel=mat(0xe8b98a),naranja=mat(0xe8742a),blanco=mat(0xf2f2f2);
 var cuerpo=caja(.5,.72,.38,0xe8742a);cuerpo.position.y=.8;g.add(cuerpo);
 var cabeza=caja(.38,.38,.38,0xe8b98a);cabeza.position.y=1.34;g.add(cabeza);
 for(var d=0;d<6;d++){var p3=caja(.05,.05,.02,0x8a4a2a);p3.position.set(-.1+d*.04,1.48,.2);g.add(p3)}
 for(var s3=-1;s3<=1;s3+=2){
  var ojo3=caja(.06,.06,.02,0x1a1a1a);ojo3.position.set(s3*.1,1.37,.2);g.add(ojo3);
  var pi3=caja(.15,.5,.15,0xe8742a);pi3.position.set(s3*.13,.25,0);g.add(pi3);
 }
 g.position.set(x,suelo(x,z),z);
 return g;
}

/* ------------------------------ esfera del dragón ------------------------- */
function esferaMesh(stars){
 var g=new THREE.Group();
 var b=esf(.55,0xff9d1e,null,14);
 b.material=new THREE.MeshBasicMaterial({color:0xff9d1e,fog:true});
 g.add(b);
 var brillo=esf(.62,0xffd24a,0.28,12);g.add(brillo);
 var rojo=mat(0xc8102e);
 for(var i=0;i<stars;i++){
  var a=i*6.283/stars+0.3,rr=(stars===1?0:0.3);
  var s=esf(.09,0xc8102e,null,8);
  s.position.set(Math.cos(a)*rr,Math.sin(a)*rr,0.48);
  g.add(s);
 }
 return g;
}

/* ---------------------------------- HUD ----------------------------------- */
function crearHud(){
 if(document.getElementById('dbHud'))return;
 try{
  document.body.id='db-mundo';
  var st=document.createElement('style');
  st.textContent='#db-mundo #bar button>div{display:none!important}'+
   '#db-mundo #bar button{opacity:1!important}'+
   '#db-mundo .mcdr-btn,#db-mundo .mcdr-panel,#db-mundo .mcg-barra{display:none!important}';
  document.head.appendChild(st);
 }catch(e){}
 function mk(id,css,txt){
  var d=document.createElement('div');d.id=id;d.style.cssText=css;
  if(txt)d.textContent=txt;document.body.appendChild(d);return d;
 }
 mk('dbHud','position:fixed;z-index:7;left:50%;transform:translateX(-50%);bottom:calc(max(6px,env(safe-area-inset-bottom)) + 96px);'+
  'background:#0a1a2e8c;color:#eaf6ff;padding:2px 9px;border-radius:10px;font:700 10.5px system-ui;letter-spacing:.2px;'+
  'border:1px solid #8fd8ff4d;white-space:nowrap;pointer-events:none;display:none;text-shadow:0 1px 2px #000','');
 mk('dbRadar','position:fixed;z-index:7;left:50%;transform:translateX(-50%);bottom:calc(max(6px,env(safe-area-inset-bottom)) + 122px);'+
  'background:#04140b8c;color:#7dffb0;padding:2px 9px;border-radius:10px;font:700 10.5px system-ui;'+
  'border:1px solid #4bff9a4d;white-space:nowrap;pointer-events:none;display:none;text-shadow:0 1px 2px #000','');
 mk('dbAviso','position:fixed;z-index:8;left:50%;transform:translateX(-50%);bottom:calc(max(6px,env(safe-area-inset-bottom)) + 150px);'+
  'background:#0a1a2ed9;color:#fff;padding:6px 13px;border-radius:11px;font:800 12px system-ui;max-width:86vw;'+
  'text-align:center;opacity:0;transition:opacity .35s;pointer-events:none;border:1px solid #8fd8ff66','');
 var jb=mk('dbJefe','position:fixed;z-index:7;left:50%;transform:translateX(-50%);top:calc(max(8px,env(safe-area-inset-top)) + 200px);'+
  'width:170px;background:#1a0a1add;border:2px solid #c86aff99;border-radius:10px;padding:4px 6px;display:none;pointer-events:none','');
 var jl=document.createElement('div');jl.id='dbJefeT';
 jl.style.cssText='font:800 11px system-ui;color:#fff;text-align:center;text-shadow:0 1px 2px #000';
 jb.appendChild(jl);
 var jbar=document.createElement('div');jbar.style.cssText='height:7px;background:#3a2a4a;border-radius:4px;margin-top:3px;overflow:hidden';
 var jfill=document.createElement('div');jfill.id='dbJefeF';jfill.style.cssText='height:100%;width:100%;background:#c86aff';
 jbar.appendChild(jfill);jb.appendChild(jbar);
 mk('dbFin','position:fixed;inset:0;z-index:31;background:#000000cc;display:none;align-items:center;justify-content:center;'+
  'font-family:system-ui,sans-serif','');
}
function hudEl(id){return document.getElementById(id)}
/* el HUD del mundo va pegado abajo, justo encima del joystick y de la barra */
function colocarHud(){
 try{
  var h=win.innerHeight||0;if(!h)return;
  var alto=h;
  ['stick','bar','hearts'].forEach(function(id){
   var el=document.getElementById(id);if(!el)return;
   var r=el.getBoundingClientRect();
   if(r.height>2&&r.top>0&&r.top<alto)alto=r.top;
  });
  var base=Math.max(4,h-alto)+6;
  var hud=hudEl('dbHud'),rad=hudEl('dbRadar'),av=hudEl('dbAviso');
  if(hud)hud.style.bottom=base+'px';
  if(rad)rad.style.bottom=(base+25)+'px';
  if(av)av.style.bottom=(base+50)+'px';
 }catch(e){}
}
function pintarHud(){
 var h=hudEl('dbHud');if(!h)return;
 var W=W_();var hp=W&&W.me?Math.round(W.me.hp):0;
 var mm=Math.max(0,Math.floor(RT.tiempo/60)),ss=Math.max(0,Math.floor(RT.tiempo%60));
 h.textContent='Esferas '+RT.esferas+'/7 · Ki '+Math.round(RT.ki)+' · Vida '+hp+
  ' · Senzu '+RT.senzus+' · '+mm+':'+(ss<10?'0':'')+ss;
}
function aviso(txt,ms){
 var el=hudEl('dbAviso');if(!el)return;
 el.textContent=txt;el.style.opacity='1';
 clearTimeout(RT.avisoT);RT.avisoT=setTimeout(function(){el.style.opacity='0'},ms||2600);
}
function pitido(f,dur,tipo){
 try{
  if(!RT.actx)RT.actx=new (win.AudioContext||win.webkitAudioContext)();
  var a=RT.actx,o=a.createOscillator(),g=a.createGain();
  o.type=tipo||'sine';o.frequency.value=f;
  g.gain.setValueAtTime(0.09,a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001,a.currentTime+(dur||0.15));
  o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+(dur||0.15));
 }catch(e){}
}

/* ------------------------------- arranque --------------------------------- */
var ENEMIGOS_POS=[[104,64],[68,60],[236,96],[252,80],[160,236],[176,252],[168,232],
 [56,244],[74,246],[152,60],[118,172],[252,182]];

function arrancar(){
 var W=W_();
 if(!W||!W.WORLD||!W.camera){setTimeout(arrancar,250);return}
 if(mundoActual()!=='dragonball')return;
 if(RT.listo)return;
 var scene=W.camera.parent;
 if(!scene||typeof THREE==='undefined'){setTimeout(arrancar,300);return}
 RT.listo=true;
 try{if(scene.fog){scene.fog.near=75;scene.fog.far=215}}catch(e){}
 RT.grupo=new THREE.Group();scene.add(RT.grupo);
 limpiarAjenos();setTimeout(limpiarAjenos,1200);setTimeout(limpiarAjenos,4000);setTimeout(limpiarAjenos,9000);
 engancharHudMotor();[200,800,2000,5000].forEach(function(ms){setTimeout(ocultarHudMotor,ms)});
 setTimeout(ponerCarteles,200);

 /* las siete esferas */
 var i;
 for(i=0;i<BALES_POS.length;i++){
  var bp=BALES_POS[i];
  var m=esferaMesh(i+1);
  m.position.set(bp[0]+0.5,bp[3]+0.9,bp[1]+0.5);
  RT.grupo.add(m);
  RT.balas.push({n:i+1,x:bp[0]+0.5,y:bp[3]+0.9,z:bp[1]+0.5,lugar:bp[2],
   m:m,cogida:false,fase:i*0.9});
 }
 /* aliados */
 var al=[
  {k:'kame',n:'Kame Sennin',x:KH.x-3,z:KH.z+8,linea:'¡Bienvenido! Aquí empieza todo. Toma tres senzu y usa el radar: la primera esfera está en esta misma isla.'},
  {k:'bulma',n:'Bulma',x:CC.x-4,z:CC.z+9,linea:'Soy Bulma. Mi radar marca la esfera más cercana en todo el mapa: úsalo y no te pierdas.'},
  {k:'goku',n:'Goku',x:GK.x+4,z:GK.z+4,linea:'¡Hola! Yo soy Goku. Con la nube vuelas, pero gasta ki. Si entrenas conmigo te aguanta más el ki.'},
  {k:'krillin',n:'Krilin',x:TO.x,z:TO.z+2,linea:'Krilin, del Torneo. Te enseño a pegar con el bastón: pega más fuerte si entrenas conmigo.'}
 ];
 for(i=0;i<al.length;i++){
  var A=al[i],g=null;
  if(A.k==='kame')g=kameSennin(A.x,A.z);
  else if(A.k==='bulma')g=bulma(A.x,A.z);
  else if(A.k==='goku')g=goku(A.x,A.z);
  else g=krillin(A.x,A.z);
  RT.grupo.add(g);
  var bub=burbuja(A.n);
  bub.position.set(A.x,g.position.y+2.5,A.z);
  bub.visible=false;RT.grupo.add(bub);
  RT.aliados.push({k:A.k,n:A.n,x:A.x,z:A.z,g:g,linea:A.linea,burbuja:bub,dado:false,tBurbuja:0});
 }
 /* rivales propios */
 for(i=0;i<ENEMIGOS_POS.length;i++){
  var e=saibaman(ENEMIGOS_POS[i][0],ENEMIGOS_POS[i][1]);
  RT.grupo.add(e.g);RT.enemigos.push(e);
 }
 /* el jefe espera dormido en el Monte Paoz */
 var j=jefeModelo(PAOZ.cx,altura(PAOZ.cx,PAOZ.cz)+3,PAOZ.cz);
 j.g.visible=false;RT.grupo.add(j.g);RT.jefe=j;

 /* nube bajo los pies */
 var nube=new THREE.Group();
 for(var nb=0;nb<5;nb++){
  var es=esf(0.55-nb*0.05,0xffffff,null,10);
  es.position.set((nb-2)*0.34,(nb%2)*0.08,0);nube.add(es);
 }
 nube.visible=false;scene.add(nube);RT.nube=nube;

 /* posición de salida: playa de la Casa de Kame, mirando a la casa */
 try{
  var me0=W.me;me0.x=KH.x+1.5;me0.y=altura(KH.x,KH.z+16)+1;me0.z=KH.z+16.5;
  me0.yaw=0;me0.pitch=0.02;me0.vx=0;me0.vy=0;me0.vz=0;me0.hp=RT.vidaMax;
  if(typeof win.drawHearts==='function')win.drawHearts();
 }catch(e){}

 /* el mundo entra entero: si algo del decorado estaba roto, se repone */
 repararMundo(W);
 [300,900,1800,3500,7000,12000].forEach(function(ms){setTimeout(function(){try{repararMundo(W_())}catch(e){}},ms)});

 crearHud();pintarHud();colocarHud();
 try{win.addEventListener('resize',colocarHud)}catch(e){}
 [300,1200,3000].forEach(function(ms){setTimeout(colocarHud,ms)});
 try{if(W.setWeather)W.setWeather('clear')}catch(e){}
 RT.t0=performance.now();RT.municion=24;
 instalarMundoDron();
 setTimeout(arreglarCielo,600);setTimeout(arreglarCielo,2500);
 aviso('Siete esferas del dragón. Encuéntralas y pide un deseo.',4200);
 setTimeout(function(){aviso('Los edificios y el decorado están protegidos: no se pueden romper',4800)},5000);

 var t0=performance.now();
 function paso(t){
  var dt=Math.min(0.05,(t-t0)/1000);t0=t;
  try{tick(dt,t/1000)}catch(e){}
  requestAnimationFrame(paso);
 }
 requestAnimationFrame(paso);
}

/* --------------------------- burbujas de diálogo -------------------------- */
function burbuja(txt){
 var cv=document.createElement('canvas');cv.width=512;cv.height=128;
 var g=cv.getContext('2d');
 g.fillStyle='#ffffffee';g.strokeStyle='#2a2a2a';g.lineWidth=6;
 g.beginPath();g.roundRect?g.roundRect(6,6,500,96,18):g.rect(6,6,500,96);g.fill();g.stroke();
 g.fillStyle='#1a1a1a';g.font='700 26px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';
 g.fillText(txt,256,54,470);
 var tex=new THREE.CanvasTexture(cv);
 tex.magFilter=THREE.LinearFilter;
 var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthTest:false,depthWrite:false}));
 sp.scale.set(3.6,0.9,1);
 return sp;
}

/* ------------------------------ daño al jugador --------------------------- */
function daño(n,motivo){
 var W=W_();if(!W||!W.me||RT.fin)return;
 var me=W.me;
 if(me.dead)return;
 me.hp=Math.max(0,me.hp-n);
 try{if(typeof win.drawHearts==='function')win.drawHearts()}catch(e){}
 try{var d=document.getElementById('dmg');if(d){d.style.opacity=1;setTimeout(function(){d.style.opacity=0},220)}}catch(e){}
 try{win.navigator&&win.navigator.vibrate&&win.navigator.vibrate(80)}catch(e){}
 pitido(180,0.16,'square');
 if(me.hp<=0)derrota(motivo||'Te han noqueado');
}
function curar(n){
 var W=W_();if(!W||!W.me)return;
 W.me.hp=Math.min(RT.vidaMax,W.me.hp+n);
 try{if(typeof win.drawHearts==='function')win.drawHearts()}catch(e){}
 pintarHud();
}

/* ------------------------------ esfera cogida ----------------------------- */
function recoger(b){
 if(b.cogida)return false;
 b.cogida=true;b.m.visible=false;
 RT.esferas++;
 pitido(880,0.12);setTimeout(function(){pitido(1240,0.14)},110);
 aviso('¡Esfera de '+b.n+' estrellas!  '+RT.esferas+' de 7',3000);
 if(RT.esferas===7){
  setTimeout(function(){aviso('¡Las siete esferas están juntas! Toca la esfera en la barra para invocar a Shenron',6000)},1200);
 }
 if(RT.esferas>=4&&!RT.jefeActivo&&!RT.jefeMuerto)activarJefe();
 pintarHud();
 return true;
}
function activarJefe(){
 var j=RT.jefe;if(!j||RT.jefeActivo||RT.jefeMuerto)return;
 RT.jefeActivo=true;j.g.visible=true;
 var W=W_(),me=W&&W.me;
 j.x=me?me.x-14:PAOZ.cx;j.z=me?me.z-14:PAOZ.cz;j.y=(me?me.y:20)+8;
 j.g.position.set(j.x,j.y,j.z);
 aviso('¡Algo enorme se ha despertado y te persigue!',4200);
 pitido(120,0.5,'sawtooth');
 var jb=document.getElementById('dbJefe');if(jb)jb.style.display='block';
}

/* ------------------------ contrato del dron (motor) ----------------------- */
/* El motor pregunta por window.MUNDO_DRON; aqui va lo que este mundo sabe.
   Todas las funciones son opcionales: el dron llama a las que existen. */
function esferaCercana(){
 var W=W_(),me=W&&W.me,mejor=null,dm=1e9,i,b,d;
 if(!me)return null;
 for(i=0;i<RT.balas.length;i++){
  b=RT.balas[i];if(b.cogida)continue;
  d=Math.hypot(b.x-me.x,b.z-me.z);
  if(d<dm){dm=d;mejor={x:b.x,z:b.z,d:d,n:b.n,lugar:b.lugar}}
 }
 return mejor;
}
function disparoDron(id){
 var W=W_(),me=W&&W.me,d,k,e;
 if(!me||RT.fin)return false;
 if((RT.municion||0)<1)return false;
 if(id==='jefe'){
  if(!RT.jefe||!RT.jefe.vivo||!RT.jefeActivo)return false;
  d=Math.hypot(RT.jefe.x-me.x,RT.jefe.z-me.z);
  if(d>34)return false;
  RT.municion-=1;RT.jefe.hp-=10;golpearJefe();return true;
 }
 k=parseInt((''+id).replace(/[^0-9]/g,''),10);
 if(isNaN(k)||!RT.enemigos[k])return false;
 e=RT.enemigos[k];
 if(!e.vivo)return false;
 d=Math.hypot(e.x-me.x,e.z-me.z);
 if(d>34)return false;
 RT.municion-=1;e.hp-=10;golpearEnemigo(e);return true;
}
function instalarMundoDron(){
 try{
  win.MUNDO_DRON={
   mision:function(){
    var ob=esferaCercana(),aviso,destino=null;
    if(RT.fin==='victoria')aviso='Ya has pedido tu deseo';
    else if(RT.fin==='derrota')aviso='Has caido: vuelve a empezar';
    else if(RT.jefeActivo)aviso='El jefe te persigue';
    else if(ob){aviso='Esfera de '+ob.n+(ob.n===1?' estrella':' estrellas')+' a '+Math.round(ob.d)+' m';destino={x:ob.x,z:ob.z,nombre:ob.lugar||('Esfera '+ob.n)}}
    else aviso='Busca las siete esferas';
    if(!destino&&RT.jefeActivo&&RT.jefe)destino={x:RT.jefe.x,z:RT.jefe.z,nombre:'El jefe'};
    return {aviso:aviso,destino:destino,hechos:RT.esferas,total:RT.balas.length,fin:RT.fin||null};
   },
   peligros:function(){
    var W=W_(),me=W&&W.me,out=[],i,e,d;
    if(!me)return out;
    for(i=0;i<RT.enemigos.length;i++){
     e=RT.enemigos[i];if(!e.vivo)continue;
     d=Math.hypot(e.x-me.x,e.z-me.z);
     out.push({id:'e'+i,tipo:'saibaman',x:+e.x.toFixed(1),z:+e.z.toFixed(1),dist:+d.toFixed(1),hp:e.hp,meAtaca:d<14});
    }
    if(RT.jefe&&RT.jefe.vivo&&RT.jefeActivo){
     d=Math.hypot(RT.jefe.x-me.x,RT.jefe.z-me.z);
     out.push({id:'jefe',tipo:'jefe',x:+RT.jefe.x.toFixed(1),z:+RT.jefe.z.toFixed(1),dist:+d.toFixed(1),hp:RT.jefe.hp,meAtaca:true});
    }
    out.sort(function(a,b){return ((b.meAtaca?1:0)-(a.meAtaca?1:0))||(a.dist-b.dist)});
    return out;
   },
   enemigos:function(){
    var out=[],i,e;
    for(i=0;i<RT.enemigos.length;i++){
     e=RT.enemigos[i];
     out.push({x:+e.x.toFixed(1),y:+(e.y||0).toFixed(1),z:+e.z.toFixed(1),hp:e.hp,vivo:!!e.vivo,nombre:'Saibaman'});
    }
    if(RT.jefe)out.push({x:+RT.jefe.x.toFixed(1),y:+(RT.jefe.y||0).toFixed(1),z:+RT.jefe.z.toFixed(1),hp:RT.jefe.hp,vivo:!!(RT.jefe.vivo&&RT.jefeActivo),nombre:'Jefe'});
    return out;
   },
   objetivos:function(){
    var out=[],i,b;
    for(i=0;i<RT.balas.length;i++){
     b=RT.balas[i];if(b.cogida)continue;
     out.push({x:+b.x.toFixed(1),y:+(b.y||0).toFixed(1),z:+b.z.toFixed(1),nombre:'Esfera de '+b.n+(b.n===1?' estrella':' estrellas')});
    }
    if(RT.jefeActivo&&RT.jefe&&RT.jefe.vivo)out.push({x:+RT.jefe.x.toFixed(1),y:+(RT.jefe.y||0).toFixed(1),z:+RT.jefe.z.toFixed(1),nombre:'Jefe'});
    return out;
   },
   fase:function(){
    if(RT.fin)return RT.fin;
    if(RT.jefeActivo)return 'jefe';
    if(RT.esferas>0)return 'busqueda';
    return 'inicio';
   },
   jugador:function(){
    var W=W_(),me=W&&W.me;
    if(!me)return null;
    return {x:+me.x.toFixed(1),y:+me.y.toFixed(1),z:+me.z.toFixed(1),yaw:+(me.yaw||0).toFixed(2)};
   },
   disparar:disparoDron,
   municion:function(){return Math.round(RT.municion||0)},
   oficios:{
    recreativo:{hace:'vuela en circulo sobre la isla y saluda'},
    vigilancia:{hace:'avisa de rivales y marca la esfera o el jefe',peligro:12},
    entrega:{hace:'te lleva un senzu cuando vas corto de vida'},
    tripulado:{hace:'te subes y ves desde arriba; dispara si hay jefe',defiende:true}
   }
  };
 }catch(e){}
}

/* --------------------- el sol y la luna: discos, no cuadros --------------- */
function discoCielo(color){
 var cv=document.createElement('canvas');cv.width=128;cv.height=128;
 var g=cv.getContext('2d');
 var gr=g.createRadialGradient(64,64,8,64,64,62);
 gr.addColorStop(0,color);gr.addColorStop(0.74,color);gr.addColorStop(1,'rgba(255,255,255,0)');
 g.fillStyle=gr;g.beginPath();g.arc(64,64,62,0,6.29);g.fill();
 var t=new THREE.CanvasTexture(cv);t.magFilter=THREE.LinearFilter;return t;
}
function arreglarCielo(){
 try{
  if(RT.cieloOk)return;
  var W=W_(),sc=W&&W.camera&&W.camera.parent;
  if(!sc)return;
  var sol=null,luna=null;
  sc.traverse(function(o){
   if(!o||!o.isMesh||!o.geometry||!o.geometry.parameters)return;
   if(o.geometry.type!=='PlaneGeometry')return;
   if(!o.material||!o.material.color)return;
   var w=o.geometry.parameters.width;
   if(w===36)sol=o;else if(w===26)luna=o;
  });
  /* las nubes del motor son cajas blancas planas: en este mundo no van */
  sc.traverse(function(o){
   if(!o||!o.isMesh||!o.geometry||!o.geometry.parameters)return;
   if(o.geometry.type!=='BoxGeometry')return;
   var h=o.geometry.parameters.height,d=o.geometry.parameters.depth;
   if(h===2.2&&d>=9)o.visible=false;
  });
  if(sol){sol.material.map=discoCielo('#fff2a0');sol.material.color.setHex(0xffffff);sol.material.transparent=true;sol.material.needsUpdate=true}
  if(luna){luna.material.map=discoCielo('#e8ecff');luna.material.color.setHex(0xffffff);luna.material.transparent=true;luna.material.needsUpdate=true}
  RT.cieloOk=true;
 }catch(e){}
}

/* --------------- sprites de otros modulos: fuera de este mundo ------------- */
function ocultarSpritesAjenos(){
 try{
  var W=W_(),sc=W&&W.camera&&W.camera.parent;
  if(!sc||!RT.grupo)return;
  var fuera=[];
  sc.traverse(function(o){
   if(!o||!o.isSprite||!o.visible)return;
   var p=o.parent,g=0,mio=false;
   while(p&&g++<10){if(p===RT.grupo){mio=true;break}p=p.parent}
   if(!mio)fuera.push(o);
  });
  for(var i=0;i<fuera.length;i++)fuera[i].visible=false;
 }catch(e){}
}

/* ---------------------- carteles de las construcciones -------------------- */
function topeDe(x,z){
 var W=W_(),i,b;
 if(!W||!W.get)return 14;
 for(i=70;i>2;i--){try{b=W.get(x|0,i,z|0)}catch(e){b=0}if(b)return i}
 return 14;
}
function cartel(txt,x,z,extra){
 try{
  var y=topeDe(x,z)+(extra||5);
  var cv=document.createElement('canvas');cv.width=512;cv.height=128;
  var g=cv.getContext('2d');
  g.fillStyle='#0b1a2be6';g.strokeStyle='#8fd8ff';g.lineWidth=8;
  g.beginPath();g.roundRect?g.roundRect(8,8,496,112,26):g.rect(8,8,496,112);g.fill();g.stroke();
  g.fillStyle='#ffffff';g.font='900 44px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';
  g.fillText(txt,256,66,468);
  var tex=new THREE.CanvasTexture(cv);tex.magFilter=THREE.LinearFilter;
  var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthTest:true,depthWrite:false}));
  sp.position.set(x+0.5,y,z+0.5);sp.scale.set(7,1.75,1);
  RT.grupo.add(sp);return sp;
 }catch(e){return null}
}
function ponerCarteles(){
 cartel('CASA DE KAME',KH.x,KH.z,5);
 cartel('CORPORACION CAPSULA',CC.x,CC.z,5);
 cartel('ESTADIO DEL TORNEO',TO.x,TO.z,5);
 cartel('MONTE PAOZ',PAOZ.cx,PAOZ.cz,4);
}

/* --------- la burbuja del aire del motor: se dibuja como cuadros ---------- */
/* El indicador de aire bajo el agua usa emojis de burbuja que en muchos
   telefonos salen como cuadros vacios. Aqui se cambian por puntos. */
function arreglarAire(){
 try{
  if(!RT.aire){
   var bs=document.body.children,i,o,t,j,ok;
   for(i=0;i<bs.length;i++){
    o=bs[i];
    if(!o||o.tagName!=='DIV'||o.children.length)continue;
    t=o.textContent||'';
    var arr=Array.from(t);
    if(arr.length<3||arr.length>20)continue;
    ok=true;
    for(j=1;j<arr.length;j++)if(arr[j]!==arr[0]){ok=false;break}
    if(ok&&arr[0].charCodeAt(0)>127){RT.aire=o;break}
   }
   if(!RT.aire)return;
  }
  var txt=RT.aire.textContent||'';
  if(txt&&txt.charCodeAt(0)>127){
   var n=Array.from(txt).length,puntos='',k;
   for(k=0;k<n;k++)puntos+='\u25CF';
   RT.aire.textContent=puntos;
  }
 }catch(e){}
}

/* ------------- HUD del motor que sobra en un mundo de un jugador -----------
   La placa "Eres: …", el panel de jugadores ("1 jugador / Sam (tú)") y el
   distintivo de conexión son interfaz del multijugador del motor: en este
   mundo no pinta nada. Se ocultan sólo esos tres, con un MutationObserver
   sobre el documento (para que no haya ni un fotograma en que se vean) y
   otra vez en cada fotograma. Al salir del mundo se desconecta el observer
   y los tres vuelven a como estaban. */
var AJ_HUD={obs:null};
function hudMotorEls(){
 var a=[],ids=['me','plist','status'];
 for(var i=0;i<ids.length;i++){var el=document.getElementById(ids[i]);if(el)a.push(el)}
 return a;
}
function ocultarHudMotor(){
 try{
  var a=hudMotorEls();
  for(var i=0;i<a.length;i++)if(a[i].style.display!=='none')a[i].style.display='none';
 }catch(e){}
}
function engancharHudMotor(){
 try{
  ocultarHudMotor();
  if(AJ_HUD.obs||typeof MutationObserver==='undefined')return;
  AJ_HUD.obs=new MutationObserver(function(){ocultarHudMotor()});
  AJ_HUD.obs.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['style','class']});
 }catch(e){}
}
function soltarHudMotor(){
 try{if(AJ_HUD.obs){AJ_HUD.obs.disconnect();AJ_HUD.obs=null}}catch(e){}
 try{
  var a=hudMotorEls();
  for(var i=0;i<a.length;i++)a[i].style.display='';
 }catch(e){}
}

/* ------------------- silenciar el chat de los bots del motor -------------- */
function esNombreBot(txt){
 var W=W_();
 if(!W||!W.bots||!txt)return false;
 var t=(''+txt).trim(),i,b,n;
 for(i=0;i<W.bots.length;i++){
  b=W.bots[i];if(!b)continue;
  n=(b.name||'')+':';
  if(t===n||t.indexOf(n)===0){
   /* si un jugador de verdad se llama igual, su chat se queda */
   try{
    if(W.peers&&W.peers.forEach){var real=false;W.peers.forEach(function(q){if(q&&q.name===b.name)real=true});if(real)return false}
   }catch(e){}
   return true;
  }
 }
 return false;
}
function silenciarChatBots(){
 try{
  if(!RT.chatLog){
   var bs=document.body.children,i,o;
   for(i=0;i<bs.length;i++){
    o=bs[i];
    if(o.style&&o.style.position==='fixed'&&o.style.bottom==='210px'&&o.style.display==='flex'){RT.chatLog=o;break}
   }
   if(!RT.chatLog)return;
   RT.chatObs=new MutationObserver(function(ms){
    var m,k,n;
    for(m=0;m<ms.length;m++)for(k=0;k<ms[m].addedNodes.length;k++){
     n=ms[m].addedNodes[k];
     if(!n||n.nodeType!==1)continue;
     if(esNombreBot(n.firstChild?n.firstChild.textContent:n.textContent)){try{n.remove()}catch(e){}}
    }
   });
   RT.chatObs.observe(RT.chatLog,{childList:true});
  }
  var rows=RT.chatLog.children,j;
  for(j=rows.length-1;j>=0;j--){
   if(esNombreBot(rows[j].firstChild?rows[j].firstChild.textContent:rows[j].textContent)){try{rows[j].remove()}catch(e){}}
  }
 }catch(e){}
}

/* --------------- fuera los drones que se montan en todos los mundos -------- */
function limpiarAjenos(){
 try{if(win.CUBOS_DRONES&&win.CUBOS_DRONES.parar)win.CUBOS_DRONES.parar()}catch(e){}
 try{
  var W=W_(),sc=W&&W.camera&&W.camera.parent;
  if(sc){
   var fuera=[],i,o;
   for(i=0;i<sc.children.length;i++){o=sc.children[i];
    if(o&&o.isGroup&&o.userData&&(o.userData.rotores||o.userData.mcdr))fuera.push(o)}
   for(i=0;i<fuera.length;i++){try{sc.remove(fuera[i])}catch(e){}}
  }
 }catch(e){}
 try{var b=document.querySelectorAll('.mcdr-btn,.mcdr-panel');
  for(var k=0;k<b.length;k++){b[k].style.display='none';if(b[k].parentNode)b[k].parentNode.removeChild(b[k])}}catch(e){}
}

/* ------------------- los jugadores del motor, de visita ------------------- */
/* En este mundo no hay jugadores del motor: se quedan quietos y ocultos para
   que no minen el terreno ni levanten torres en las islas. */
function calmarBots(){
 var W=W_();if(!W||!W.bots)return;
 var bs=W.bots,i,b,ahora=performance.now();
 for(i=0;i<bs.length;i++){
  b=bs[i];if(!b)continue;
  try{
   if(b.g&&b.g.visible)b.g.visible=false;
   if(!b.job||b.job.tipo!=='quieto'){b.job={type:'look',porque:'quieto',until:ahora+1e9};b.job.tipo='quieto'}
   b.wait=1e9;b.tx=b.x;b.tz=b.z;
  }catch(e){}
 }
}

/* ---------------------------------- tick ---------------------------------- */
/* --------------------- proteger el decorado del mundo --------------------- */
function esProtegido(x,y,z){return !!(PROT&&PROT.size&&PROT.has(pkey(x,y,z)))}
/* repone cualquier bloque protegido que falte o haya cambiado de tipo */
function repararMundo(W){
 if(!W||!PROT||!PROT.size)return 0;
 var n=0;
 PROT.forEach(function(t,k){
  var p=k.split(','),x=+p[0],y=+p[1],z=+p[2],hay;
  try{hay=W.get(x,y,z)}catch(e){return}
  if(hay!==t){try{if(W.setBlock2(x,y,z,t))n++}catch(e){}}
 });
 PROT_REP+=n;
 return n;
}
/* cancela el golpe sobre decorado y repasa la integridad cada 1,2 s */
function protegerMundo(W,dt){
 try{
  var brk=W.brk;
  if(brk&&brk.holding){
   var h=null;try{h=W.raycast(5.5)}catch(e){}
   var tv=0;try{tv=h?W.get(h.x,h.y,h.z):0}catch(e){}
   if(h&&(tv===30||tv===31)){        /* la puerta se abre con un toque, no se rompe */
    brk.holding=false;brk.prog=0;brk.tx=-1;brk.cool=0.2;
   }else if(h&&esProtegido(h.x,h.y,h.z)){
    brk.holding=false;brk.prog=0;brk.tx=-1;brk.cool=0.2;
    var tn=performance.now();
    if(tn-(PROT_AVISO||0)>3000){PROT_AVISO=tn;
     aviso('Aquí no se rompe: los edificios y el decorado están protegidos',2800);
     pitido(180,0.12,'square')}
   }
  }
  PROT_T+=dt;
  if(PROT_T>1.2){PROT_T=0;repararMundo(W)}
 }catch(e){}
}

function tick(dt,t){
 var W=W_();if(!W||mundoActual()!=='dragonball'){soltarHudMotor();return}
 ocultarHudMotor();
 var me=W.me;if(!me)return;
 protegerMundo(W,dt);
 calmarBots();silenciarChatBots();arreglarAire();
 RT.tHud=(RT.tHud||0)+dt;
 if(RT.tHud>1){RT.tHud=0;colocarHud()}
 RT.tOculto=(RT.tOculto||0)+dt;
 if(RT.tOculto>1.5){RT.tOculto=0;ocultarSpritesAjenos()}
 if(!RT.fin)RT.municion=Math.min(24,(RT.municion||0)+dt*0.4);
 var nm=document.getElementById('nm');
 RT.jugando=!!(nm&&getComputedStyle(nm).display==='none');
 var h=hudEl('dbHud');if(h)h.style.display=RT.jugando?'block':'none';
 var r=hudEl('dbRadar');
 try{var sc=W.camera&&W.camera.parent;if(sc&&sc.fog){sc.fog.near=75;sc.fog.far=215}}catch(e){}

 /* esferas flotando */
 var i,b;
 for(i=0;i<RT.balas.length;i++){
  b=RT.balas[i];if(b.cogida)continue;
  b.m.position.y=b.y+Math.sin(t*1.6+b.fase)*0.22;
  b.m.rotation.y=t*0.9+b.fase;
 }
 /* aliados: burbujas y regalos */
 for(i=0;i<RT.aliados.length;i++){
  var a=RT.aliados[i];
  if(a.tBurbuja>0){a.tBurbuja-=dt;if(a.tBurbuja<=0)a.burbuja.visible=false}
  var da=Math.hypot(a.x-me.x,a.z-me.z);
  if(da<6&&!a.dado){a.dado=true;darRegalo(a);a.tBurbuja=6;a.burbuja.visible=true}
  else if(da<6&&a.tBurbuja<=0&&t-(a.tUltimo||0)>16){a.tUltimo=t;a.tBurbuja=5;a.burbuja.visible=true}
 }

 if(RT.fin){pintarHud();return}
 if(RT.menu){pintarHud();ajustarMano(W);return}

 /* reloj */
 RT.tiempo-=dt;
 if(RT.tiempo<=0){derrota('Se acabó el tiempo');return}

 /* ki y vuelo */
 var enMano=me.hot?me.hot[me.slot]:0;
 if(RT.vuelo){
  if(enMano!==ID_NUBE||!me.fly){RT.vuelo=false;if(me.fly&&enMano!==ID_NUBE)me.fly=false}
  else{
   RT.ki-=6*dt;
   if(RT.ki<=0){RT.ki=0;RT.vuelo=false;me.fly=false;aviso('Te has quedado sin ki: la nube baja',2400);pitido(200,0.3,'square')}
  }
 }else{
  var regen=me.ground?14:(me.fly?0:3);
  if(RT.fuerza)regen*=2;
  RT.ki=Math.min(RT.kiMax,RT.ki+regen*dt);
 }
 if(RT.nube)RT.nube.visible=!!(RT.vuelo&&me.fly);
 if(RT.nube&&RT.vuelo&&me.fly)RT.nube.position.set(me.x,me.y-0.35,me.z);

 /* recoger esferas */
 for(i=0;i<RT.balas.length;i++){
  b=RT.balas[i];if(b.cogida)continue;
  var dx=b.x-me.x,dz=b.z-me.z,dy=b.m.position.y-(me.y+0.9);
  if(Math.hypot(dx,dz)<1.9&&Math.abs(dy)<2.4)recoger(b);
 }

 /* radar */
 var cerca=null,dcerca=1e9;
 for(i=0;i<RT.balas.length;i++){
  b=RT.balas[i];if(b.cogida)continue;
  var d2=Math.hypot(b.x-me.x,b.z-me.z);
  if(d2<dcerca){dcerca=d2;cerca=b}
 }
 if(r){
  if(enMano===ID_RADAR&&RT.jugando&&!RT.fin){
   r.style.display='block';
   if(cerca){
    var fx=-Math.sin(me.yaw),fz=-Math.cos(me.yaw);
    var rx=Math.cos(me.yaw),rz=-Math.sin(me.yaw);
    var ang=Math.atan2((cerca.x-me.x)*rx+(cerca.z-me.z)*rz,(cerca.x-me.x)*fx+(cerca.z-me.z)*fz);
    var grados=Math.round(ang*180/Math.PI);
    var flecha=grados>20?'➤':(grados<-20?'◀':'▲');
    var esf2=cerca.lugar?' · '+cerca.lugar:'';
    r.textContent=flecha+' '+Math.round(dcerca)+' m · '+cerca.n+(cerca.n===1?' estrella':' estrellas')+esf2;
    if(t-RT.ultimoPitido>Math.max(0.13,Math.min(1.15,dcerca/42))){
     RT.ultimoPitido=t;pitido(1100+Math.max(0,600-dcerca*10),0.05);
    }
   }else r.textContent='Todas las esferas están contigo';
  }else r.style.display='none';
 }

 /* rivales: saibamanes */
 for(i=0;i<RT.enemigos.length;i++){
  var e=RT.enemigos[i];if(!e.vivo)continue;
  var de=Math.hypot(me.x-e.x,me.z-e.z);
  if(de<20){
   if(de>1.5){
    var vx=(me.x-e.x)/de*2.5*dt,vz=(me.z-e.z)/de*2.5*dt;
    var nx=e.x+vx,nz=e.z+vz;
    if(suelo(nx,nz)>SEA+1){e.x=nx;e.z=nz}
   }
   e.hop-=dt;
   if(e.hop<=0&&de>2.2&&de<9){e.vy=5.0;e.hop=1.9}
   e.atk-=dt;
   if(de<1.9&&Math.abs(me.y-e.y)<2.2&&e.atk<=0){e.atk=1.35;daño(2,'Te han noqueado los saibamanes')}
  }
  var gy=suelo(e.x,e.z);
  if(e.vy!==0||e.y>gy+0.02){
   e.vy-=22*dt;e.y+=e.vy*dt;
   if(e.y<=gy){e.y=gy;e.vy=0}
  }else e.y=gy;
  e.g.position.set(e.x,e.y,e.z);
  e.g.rotation.y=Math.atan2(me.x-e.x,me.z-e.z);
  var sw=Math.sin(t*8+e.fase)*0.4;
  for(var k2=0;k2<e.piernas.length;k2++)e.piernas[k2].rotation.x=(k2%2?sw:-sw);
 }

 /* el jefe */
 if(RT.jefeActivo&&RT.jefe&&RT.jefe.vivo){
  var j=RT.jefe;
  var dj=Math.hypot(me.x-j.x,me.z-j.z);
  var objetivo=me.y+3.2+Math.sin(t*1.1)*0.6;
  if(dj>6){
   j.x+=(me.x-j.x)/dj*3.1*dt;j.z+=(me.z-j.z)/dj*3.1*dt;
  }else if(dj<3.4){
   j.x-=(me.x-j.x)/(dj||1)*1.6*dt;j.z-=(me.z-j.z)/(dj||1)*1.6*dt;
  }
  j.y+=(objetivo-j.y)*Math.min(1,dt*1.6);
  j.g.position.set(j.x,j.y,j.z);
  j.g.rotation.y=Math.atan2(me.x-j.x,me.z-j.z);
  j.atk-=dt;
  if(dj<3.0&&Math.abs(me.y-j.y)<3&&j.atk<=0){j.atk=1.5;daño(5,'El jefe te ha derrotado')}
  j.disparo-=dt;
  if(j.disparo<=0&&dj<34){
   j.disparo=2.3;
   lanzar(j.x,j.y-0.3,j.z,me.x,me.y+0.9,me.z,'jefe',4,13);
  }
  var jf=document.getElementById('dbJefeF'),jt=document.getElementById('dbJefeT');
  if(jf)jf.style.width=Math.max(0,(j.hp/j.hpMax*100))+'%';
  if(jt)jt.textContent='JEFE  '+Math.max(0,Math.round(j.hp))+' / '+j.hpMax;
 }

 /* proyectiles */
 for(i=RT.proyectiles.length-1;i>=0;i--){
  var p=RT.proyectiles[i];
  p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vida-=dt;
  p.m.position.set(p.x,p.y,p.z);
  var choca=false;
  try{if(W.get(Math.floor(p.x),Math.floor(p.y),Math.floor(p.z)))choca=true}catch(e){}
  if(p.vida<=0||choca||p.x<1||p.x>SX-1||p.z<1||p.z>SZ-1){
   RT.grupo.remove(p.m);RT.proyectiles.splice(i,1);continue;
  }
  if(p.owner==='yo'){
   var tocado=false;
   for(var q=0;q<RT.enemigos.length;q++){
    var en=RT.enemigos[q];if(!en.vivo)continue;
    if(Math.hypot(en.x-p.x,en.z-p.z)<1.3&&Math.abs(en.y+1-p.y)<2){en.hp-=p.dmg;tocado=true;golpearEnemigo(en);break}
   }
   if(!tocado&&RT.jefeActivo&&RT.jefe.vivo){
    var jj=RT.jefe;
    if(Math.hypot(jj.x-p.x,jj.z-p.z)<1.9&&Math.abs(jj.y-p.y)<2.6){jj.hp-=p.dmg;tocado=true;golpearJefe()}
   }
   if(tocado){RT.grupo.remove(p.m);RT.proyectiles.splice(i,1)}
  }else{
   if(Math.hypot(me.x-p.x,me.z-p.z)<1.2&&Math.abs(me.y+0.9-p.y)<1.8){
    daño(p.dmg,'El jefe te ha derrotado');
    RT.grupo.remove(p.m);RT.proyectiles.splice(i,1);
   }
  }
 }

 /* deseo de vida eterna */
 if(RT.deseoVida&&me.hp<RT.vidaMax&&!me.dead)curar(Math.min(RT.vidaMax-me.hp,2*dt));

 /* HUD */
 var jb=document.getElementById('dbJefe');
 if(jb)jb.style.display=(RT.jefeActivo&&!RT.fin)?'block':'none';
 pintarHud();
 ajustarMano(W);
}

/* ------------------------------ combate del jugador ----------------------- */
function golpearEnemigo(en){
 if(en.hp<=0&&en.vivo){
  en.vivo=false;en.g.visible=false;RT.bajas++;
  pitido(320,0.14,'square');setTimeout(function(){pitido(220,0.16,'square')},90);
  pintarHud();
 }else{
  en.g.scale.set(1.12,0.92,1.12);
  setTimeout(function(){try{en.g.scale.set(1,1,1)}catch(e){}},110);
 }
}
function golpearJefe(){
 var j=RT.jefe;if(!j)return;
 if(j.hp<=0&&j.vivo){
  j.vivo=false;j.g.visible=false;RT.jefeActivo=false;RT.jefeMuerto=true;
  RT.ki=RT.kiMax;
  aviso('¡Has derrotado al jefe! El camino a las esferas queda libre',4200);
  pitido(660,0.2);setTimeout(function(){pitido(990,0.25)},140);
 }else{
  j.g.scale.set(1.08,0.94,1.08);
  setTimeout(function(){try{j.g.scale.set(1,1,1)}catch(e){}},110);
 }
}
function lanzar(x0,y0,z0,x1,y1,z1,owner,dmg,vel){
 var dx=x1-x0,dy=y1-y0,dz=z1-z0,L=Math.hypot(dx,dy,dz)||1;
 var m;
 if(owner==='yo'){
  m=new THREE.Group();
  m.add(esf(0.3,0x9fe8ff,null,10));
  m.add(esf(0.44,0x4fb8ff,0.45,10));
 }else{
  m=new THREE.Group();
  m.add(esf(0.32,0xd08aff,null,10));
  m.add(esf(0.46,0x8a4bc8,0.45,10));
 }
 m.position.set(x0,y0,z0);
 RT.grupo.add(m);
 RT.proyectiles.push({m:m,x:x0,y:y0,z:z0,vx:dx/L*(vel||26),vy:dy/L*(vel||26),vz:dz/L*(vel||26),
  vida:2.6,owner:owner,dmg:dmg});
}
function frente(){
 var W=W_(),me=W.me;
 return {x:-Math.sin(me.yaw),z:-Math.cos(me.yaw),y:Math.sin(me.pitch||0)};
}
function golpeBaston(){
 var W=W_(),me=W.me,i,mejor=null,md=1e9;
 var f=frente();
 for(i=0;i<RT.enemigos.length;i++){
  var e=RT.enemigos[i];if(!e.vivo)continue;
  var dx=e.x-me.x,dz=e.z-me.z,d=Math.hypot(dx,dz);
  if(d>4.2||Math.abs(e.y-me.y)>2.6)continue;
  var dot=(dx/d)*f.x+(dz/d)*f.z;
  if(dot<0.25)continue;
  if(d<md){md=d;mejor=e}
 }
 var dmg=16+(RT.bastonExtra||0);
 if(RT.fuerza)dmg*=2;
 if(mejor){mejor.hp-=dmg;golpearEnemigo(mejor);pitido(520,0.08,'square');return true}
 if(RT.jefeActivo&&RT.jefe.vivo){
  var j=RT.jefe,dxj=j.x-me.x,dzj=j.z-me.z,dj=Math.hypot(dxj,dzj);
  if(dj<4.6&&Math.abs(j.y-me.y)<3.6){
   var dotj=(dxj/dj)*f.x+(dzj/dj)*f.z;
   if(dotj>0.2){j.hp-=dmg;golpearJefe();pitido(420,0.1,'square');return true}
  }
 }
 pitido(300,0.05,'triangle');
 return false;
}
function rafaga(){
 var W=W_(),me=W.me;
 if(RT.ki<10){aviso('Sin ki para la ráfaga',1600);pitido(200,0.14,'square');return false}
 RT.ki-=10;
 var cam=W.camera;
 var d=new THREE.Vector3();
 cam.getWorldDirection(d);
 var px=cam.position.x+d.x*0.9,py=cam.position.y+d.y*0.9,pz=cam.position.z+d.z*0.9;
 var dmg=12;if(RT.fuerza)dmg*=2;
 lanzar(px,py,pz,px+d.x*10,py+d.y*10,pz+d.z*10,'yo',dmg,30);
 pitido(900,0.09,'sine');setTimeout(function(){pitido(1300,0.07)},60);
 return true;
}
function usarSenzu(){
 var W=W_(),me=W.me;
 if(RT.senzus<=0){aviso('No te quedan senzu',1800);pitido(200,0.12,'square');return false}
 if(me.hp>=RT.vidaMax&&RT.ki>=RT.kiMax){aviso('Ya estás entero: guarda el senzu',2000);return false}
 RT.senzus--;
 curar(RT.vidaMax);RT.ki=RT.kiMax;
 aviso('Senzu: vida y ki al máximo (te quedan '+RT.senzus+')',2400);
 pitido(760,0.12);setTimeout(function(){pitido(1140,0.14)},100);
 return true;
}
function pingRadar(){
 RT.radarPing=3.2;
 var cerca=null,d=1e9,i;
 for(i=0;i<RT.balas.length;i++){
  var b=RT.balas[i];if(b.cogida)continue;
  var dd=Math.hypot(b.x-(W_().me.x),b.z-(W_().me.z));
  if(dd<d){d=dd;cerca=b}
 }
 if(cerca)aviso('Radar: '+cerca.n+' estrellas · '+Math.round(d)+' m · '+(cerca.lugar||''),3200);
 else aviso('Radar: las siete esferas ya son tuyas',2600);
 pitido(1400,0.08);setTimeout(function(){pitido(1000,0.08)},120);
 return true;
}
function toggleVuelo(){
 var W=W_(),me=W.me;
 if(RT.vuelo){RT.vuelo=false;me.fly=false;aviso('Nube recogida',1500);pitido(300,0.1);return}
 if(RT.ki<10){aviso('Sin ki para volar: espera a recuperarlo',2000);pitido(200,0.14,'square');return}
 RT.vuelo=true;me.fly=true;me.vy=0;
 aviso('¡Nube voladora! Salta para subir, baja con ⤓. Cuesta ki.',3200);
 pitido(700,0.1);setTimeout(function(){pitido(1050,0.12)},90);
}

/* --------------------------------- aliados -------------------------------- */
function darRegalo(a){
 if(a.k==='kame'){
  RT.senzus+=3;RT.ki=RT.kiMax;
  aviso('Kame Sennin: «Toma tres senzu. Y usa el radar, que sin él no encuentras nada.»',4200);
 }else if(a.k==='bulma'){
  RT.radarMejorado=true;
  aviso('Bulma: «Radar mejorado. Ahora te marca el sitio exacto de cada esfera.»',4200);
 }else if(a.k==='goku'){
  RT.kiMax=150;RT.ki=150;
  aviso('Goku: «Tu ki aguanta más: 150. Y la nube te lleva a donde quieras.»',4200);
 }else if(a.k==='krillin'){
  RT.bastonExtra=8;
  aviso('Krilin: «Con el bastón pegas más fuerte. Y el jefe no se cae de un golpe.»',4200);
 }
 pitido(880,0.12);setTimeout(function(){pitido(1180,0.14)},100);
 pintarHud();
}

/* ------------------------------ victoria y derrota ------------------------ */
function derrota(motivo){
 if(RT.fin)return;
 RT.fin='derrota';
 var W=W_(),me=W&&W.me;
 if(RT.vuelo&&me){me.fly=false;RT.vuelo=false}
 pantallaFin(false,motivo||'Te han noqueado');
 pitido(200,0.5,'sawtooth');
}
function victoria(deseoTxt){
 if(RT.fin)return;
 RT.fin='victoria';
 pantallaFin(true,deseoTxt||'');
 pitido(660,0.2);setTimeout(function(){pitido(880,0.2)},150);setTimeout(function(){pitido(1180,0.3)},320);
}
function pantallaFin(gano,texto){
 var el=document.getElementById('dbFin');if(!el)return;
 var mins=Math.max(0,Math.floor((720-RT.tiempo)/60)),segs=Math.max(0,Math.floor((720-RT.tiempo)%60));
 var titulo=gano?'¡VICTORIA!':'HAS SIDO DERROTADO';
 var color=gano?'#ffd24a':'#ff6a6a';
 el.innerHTML='';
 var box=document.createElement('div');
 box.style.cssText='background:'+(gano?'#0d2a12f2':'#2a0d0df2')+';border:4px solid '+color+';border-radius:16px;'+
  'padding:20px 18px;max-width:88vw;text-align:center;color:#fff';
 var h1=document.createElement('div');
 h1.textContent=titulo;h1.style.cssText='font:900 26px system-ui;color:'+color+';margin-bottom:8px';
 box.appendChild(h1);
 var p1=document.createElement('div');
 p1.textContent=texto;p1.style.cssText='font:700 14px system-ui;line-height:1.4;margin-bottom:10px';
 box.appendChild(p1);
 var p2=document.createElement('div');
 p2.textContent='Esferas '+RT.esferas+'/7 · Rivales '+RT.bajas+' · Tiempo '+mins+':'+(segs<10?'0':'')+segs;
 p2.style.cssText='font:700 13px system-ui;opacity:.9;margin-bottom:14px';
 box.appendChild(p2);
 var b=document.createElement('button');
 b.textContent='Jugar otra vez';
 b.style.cssText='padding:12px 22px;font:900 16px system-ui;border:0;border-radius:10px;background:'+color+';color:#111;touch-action:manipulation';
 b.addEventListener('click',function(){reiniciar()});
 box.appendChild(b);
 el.appendChild(box);
 el.style.display='flex';
}
function reiniciar(){
 var W=W_(),me=W&&W.me;
 RT.fin=null;RT.invocado=false;RT.esferas=0;RT.bajas=0;RT.senzus=2;RT.kiMax=100;RT.ki=100;
 RT.tiempo=720;RT.vuelo=false;RT.fuerza=false;RT.deseoVida=false;RT.bastonExtra=0;
 RT.radarMejorado=false;RT.jefeActivo=false;RT.jefeMuerto=false;RT.proyectiles.length=0;
 var i;
 for(i=0;i<RT.balas.length;i++){var b=RT.balas[i];b.cogida=false;b.m.visible=true}
 for(i=0;i<RT.enemigos.length;i++){
  var e=RT.enemigos[i];
  e.vivo=true;e.hp=e.hpMax;e.x=ENEMIGOS_POS[i][0];e.z=ENEMIGOS_POS[i][1];
  e.y=suelo(e.x,e.z);e.vy=0;e.g.visible=true;
 }
 if(RT.jefe){RT.jefe.vivo=true;RT.jefe.hp=RT.jefe.hpMax;RT.jefe.g.visible=false}
 for(i=0;i<RT.aliados.length;i++){RT.aliados[i].dado=false;RT.aliados[i].burbuja.visible=false;RT.aliados[i].tBurbuja=0}
 if(RT.shenron&&RT.shenron.parent)RT.shenron.parent.remove(RT.shenron);
 RT.shenron=null;
 if(me){me.x=KH.x+1.5;me.z=KH.z+16.5;me.y=altura(KH.x,KH.z+16)+1;me.hp=RT.vidaMax;me.fly=false;
  me.vx=me.vy=me.vz=0;try{if(typeof win.drawHearts==='function')win.drawHearts()}catch(e){}}
 var el=document.getElementById('dbFin');if(el){el.style.display='none';el.innerHTML=''}
 pintarHud();
 aviso('Otra vez: siete esferas, un deseo.',3000);
}

/* -------------------------------- Shenron --------------------------------- */
function crearShenron(){
 var g=new THREE.Group();
 var verde=mat(0x2f9b4a),verde2=mat(0x1f7a36),amarillo=mat(0xf2d24a),rojo=mat(0xd42a2a),blanco=mat(0xf6f6f0);
 var seg=[];
 for(var i=0;i<14;i++){
  var r=0.85-i*0.03;
  var s=esf(r,i%2?0x2f9b4a:0x2a8c43,null,10);
  s.position.set(0,0,-i*1.15);
  g.add(s);seg.push(s);
 }
 /* cabeza */
 var cab=new THREE.Group();cab.position.set(0,0,1.4);
 var hocico=caja(1.5,1.0,2.0,0x2f9b4a);cab.add(hocico);
 var frente=caja(1.6,0.7,0.9,0x2a8c43);frente.position.set(0,0.75,-0.3);cab.add(frente);
 for(var s2=-1;s2<=1;s2+=2){
  var ojo=esf(0.22,0xd42a2a,null,8);ojo.position.set(s2*0.5,0.5,0.7);cab.add(ojo);
  var pupila=esf(0.1,0x1a1a1a,null,6);pupila.position.set(s2*0.5,0.5,0.88);cab.add(pupila);
  var cuerno=caja(0.16,1.0,0.16,amarillo);cuerno.position.set(s2*0.5,1.1,-0.2);cuerno.rotation.z=s2*0.3;cab.add(cuerno);
  var bigote=caja(0.1,0.1,1.6,amarillo);bigote.position.set(s2*0.7,-0.2,1.3);bigote.rotation.y=s2*0.35;cab.add(bigote);
 }
 var dientes=caja(1.2,0.14,0.12,blanco);dientes.position.set(0,-0.4,1.9);cab.add(dientes);
 g.add(cab);
 /* patas */
 for(var p=-1;p<=1;p+=2){
  var pat=new THREE.Group();pat.position.set(p*1.0,-0.5,-6);
  var brazo=caja(0.35,1.4,0.35,0x2a8c43);brazo.position.y=-0.6;pat.add(brazo);
  for(var u=-1;u<=1;u++){var garra=caja(0.12,0.4,0.12,amarillo);garra.position.set(u*0.2,-1.35,0.1);pat.add(garra)}
  g.add(pat);
 }
 return {g:g,seg:seg,cab:cab,fase:0};
}
function invocar(){
 if(RT.fin||RT.menu)return false;
 if(RT.esferas<7){aviso('Faltan '+(7-RT.esferas)+' esferas del dragón',2200);pitido(220,0.14,'square');return false}
 if(RT.invocado)return false;
 RT.invocado=true;RT.menu=true;
 var W=W_(),me=W.me;
 var sh=crearShenron();
 sh.g.position.set(me.x,me.y+9,me.z-6);
 sh.g.rotation.y=Math.PI;
 RT.grupo.add(sh.g);RT.shenron=sh;
 aviso('¡SHENRON HA APARECIDO! Pide un deseo.',4000);
 pitido(160,0.5,'sawtooth');setTimeout(function(){pitido(240,0.6,'sawtooth')},300);
 menuDeseo();
 return true;
}
function menuDeseo(){
 var el=document.getElementById('dbFin');if(!el)return;
 el.innerHTML='';
 var box=document.createElement('div');
 box.style.cssText='background:#0b2a12f4;border:4px solid #ffd24a;border-radius:16px;padding:18px;max-width:90vw;color:#fff;text-align:center';
 var h=document.createElement('div');
 h.textContent='Shenron: «He oído tu llamada. Pide un deseo.»';
 h.style.cssText='font:800 15px system-ui;margin-bottom:12px;color:#ffe066';
 box.appendChild(h);
 var ops=[
  ['Vida eterna','Nunca vuelves a caer: la vida se regenera sola y te da tres senzu más.'],
  ['Fuerza infinita','La ráfaga y el bastón pegan el doble, y el ki se recupera al doble.'],
  ['Tesoros del mundo','Diez cofres de oro aparecen a tu alrededor y el ki se llena.']
 ];
 ops.forEach(function(o,i){
  var b=document.createElement('button');
  b.style.cssText='display:block;width:100%;margin:8px 0;padding:11px 12px;font:800 14px system-ui;border:3px solid #ffd24a88;'+
   'border-radius:10px;background:#123a1c;color:#fff;text-align:left;touch-action:manipulation';
  var t1=document.createElement('div');t1.textContent=(i+1)+'. '+o[0];t1.style.cssText='font:900 15px system-ui;color:#ffe066';
  var t2=document.createElement('div');t2.textContent=o[1];t2.style.cssText='font:600 12px system-ui;opacity:.9;margin-top:2px';
  b.appendChild(t1);b.appendChild(t2);
  b.addEventListener('click',function(){pedirDeseo(i)});
  box.appendChild(b);
 });
 el.appendChild(box);el.style.display='flex';
}
function pedirDeseo(i){
 var W=W_(),me=W.me;
 RT.menu=false;
 if(i===0){
  RT.deseoVida=true;RT.senzus+=3;curar(RT.vidaMax);
  victoria('Has pedido la vida eterna: tu vida se regenera sola y tienes '+RT.senzus+' senzu.');
 }else if(i===1){
  RT.fuerza=true;RT.ki=RT.kiMax;
  victoria('Has pedido fuerza infinita: ráfaga y bastón pegan el doble y el ki se recupera al doble.');
 }else{
  RT.ki=RT.kiMax;
  var puestos=0;
  for(var k=0;k<10;k++){
   var a=k*0.628,r=3+(k%2)*2;
   var cx=Math.round(me.x+Math.cos(a)*r),cz=Math.round(me.z+Math.sin(a)*r);
   var cy=suelo(cx,cz);
   try{
    W.setBlock(cx,cy,cz,15);
    if(W.chests)W.chests.set(cx+','+cy+','+cz,[24,24,24,29,29,13,0,0,0]);
    puestos++;
   }catch(e){}
  }
  victoria('Has pedido tesoros: '+puestos+' cofres de oro han aparecido a tu alrededor.');
 }
 pintarHud();
}

/* el motor pone una chapa con el número de inventario en cada casilla; en las
   nuestras (nube, bastón, ráfaga...) no hay número que enseñar: se quita */
function limpiarBadges(){
 try{
  var bar=document.getElementById('bar');if(!bar||!bar.children)return;
  var W=W_();if(!W||!W.me||!W.me.hot)return;
  for(var i=0;i<bar.children.length;i++){
   var t=W.me.hot[i]|0;
   if(t<ID_NUBE||t>ID_ESFERA)continue;
   var b=bar.children[i];
   b.style.opacity=1;
   var last=b.lastElementChild;
   if(last&&last.tagName==='DIV'&&last.textContent!==''&&!last.querySelector('canvas'))last.style.display='none';
  }
 }catch(e){}
}
function envolverBarra(){
 try{
  if(win.__dbBarraEnvuelta)return true;
  var orig=win.refreshBar;
  if(typeof orig!=='function')return false;
  win.__dbBarraEnvuelta=1;
  win.refreshBar=function(){orig.apply(this,arguments);limpiarBadges()};
  return true;
 }catch(e){return false}
}
setTimeout(envolverBarra,1200);setTimeout(envolverBarra,4000);

/* ------------------------- objeto dibujado en la mano --------------------- */
/* el motor pinta la mano como un cubo de 0.2: con una herramienta del mundo
   se apaga ese cubo (por opacidad, que el motor no toca) y se dibuja el objeto */
var MANO={cubos:[],items:{}};
function crearItemMano(t){
 var cam=W_().camera;
 var g=new THREE.Group();
 if(t===ID_NUBE){
  for(var i=0;i<4;i++){
   var e=esf(0.075-i*0.008,0xffffff,null,8);
   e.position.set((i-1.5)*0.055,(i%2)*0.012,0);g.add(e);
  }
 }else if(t===ID_BASTON){
  var palo=caja(0.045,0.62,0.045,0xb8352c);palo.position.y=0.12;g.add(palo);
  var aro=caja(0.075,0.03,0.075,0xe0c07a);aro.position.y=-0.18;g.add(aro);
  var aro2=caja(0.075,0.03,0.075,0xe0c07a);aro2.position.y=0.42;g.add(aro2);
  g.rotation.z=0.35;g.rotation.x=-0.2;
 }else if(t===ID_KI){
  g.add(esf(0.085,0x9fe8ff,null,10));
  g.add(esf(0.125,0x4fb8ff,0.42,10));
 }else if(t===ID_SENZU){
  var bean=new THREE.Mesh(new THREE.SphereGeometry(0.085,10,8),mat(0x5fbf4a));
  bean.scale.set(1.35,0.85,0.9);g.add(bean);
  var hi=new THREE.Mesh(new THREE.SphereGeometry(0.045,8,6),mat(0x8fe07a));
  hi.position.set(-0.02,0.03,0.05);g.add(hi);
 }else if(t===ID_RADAR){
  var cuerpo=new THREE.Mesh(new THREE.CylinderGeometry(0.105,0.09,0.035,12),mat(0xdfe7ee));
  cuerpo.rotation.x=Math.PI/2;g.add(cuerpo);
  var lente=new THREE.Mesh(new THREE.CylinderGeometry(0.075,0.075,0.012,12),mat(0x0f3d24));
  lente.rotation.x=Math.PI/2;lente.position.z=0.022;g.add(lente);
  var anillo=new THREE.Mesh(new THREE.TorusGeometry(0.062,0.008,6,14),mat(0x4bff9a));
  anillo.position.z=0.03;g.add(anillo);
 }else if(t===ID_ESFERA){
  g.add(esf(0.095,0xff9d1e,null,12));
  var br=esf(0.11,0xffd24a,0.3,10);g.add(br);
  for(var s=0;s<4;s++){
   var a=s*1.57;
   var st=esf(0.016,0xc8102e,null,6);
   st.position.set(Math.cos(a)*0.045,Math.sin(a)*0.045,0.085);g.add(st);
  }
 }
 g.position.set(0.34,-0.3,-0.55);
 cam.add(g);
 return g;
}
function ajustarMano(W){
 try{
  var cam=W&&W.camera;if(!cam||!cam.children)return;
  var me=W.me;if(!me||!me.hot)return;
  var t=me.hot[me.slot]|0;
  var nuestro=(t>=ID_NUBE&&t<=ID_ESFERA);
  var i,c;
  for(i=0;i<cam.children.length;i++){
   c=cam.children[i];
   if(!c.geometry||!c.geometry.parameters)continue;
   var w=c.geometry.parameters.width;
   if(typeof w==='number'&&Math.abs(w-0.2)<1e-6&&MANO.cubos.indexOf(c)<0)MANO.cubos.push(c);
  }
  for(i=0;i<MANO.cubos.length;i++){
   var cu=MANO.cubos[i];
   if(cu.material){
    if(cu.material.transparent!==true){cu.material.transparent=true;cu.material.needsUpdate=true}
    cu.material.opacity=nuestro?0:1;
   }else cu.visible=!nuestro;
  }
  for(var k in MANO.items)MANO.items[k].visible=false;
  if(!nuestro)return;
  var g=MANO.items[t]||crearItemMano(t);
  if(g){MANO.items[t]=g;g.visible=true}
 }catch(e){}
}

/* ------------------------- tocar con el objeto en mano -------------------- */
var TOQUE={activo:false,x:0,y:0,t0:0};
function usarSeleccion(){
 var W=W_();if(!W||!W.me)return false;
 if(RT.fin||RT.menu)return false;
 var t=W.me.hot[W.me.slot]|0;
 if(t===ID_NUBE){toggleVuelo();return true}
 if(t===ID_BASTON){return golpeBaston()}
 if(t===ID_KI){return rafaga()}
 if(t===ID_SENZU){return usarSenzu()}
 if(t===ID_RADAR){return pingRadar()}
 if(t===ID_ESFERA){return invocar()}
 return false;
}
function engancharToques(){
 if(typeof document==='undefined')return;
 function esZona(el){try{return el&&(el.id==='zone'||el.id==='gl'||el.tagName==='CANVAS')}catch(e){return false}}
 document.addEventListener('touchstart',function(e){
  try{
   if(mundoActual()!=='dragonball')return;
   if(!esZona(e.target))return;
   var t=e.changedTouches&&e.changedTouches[0];if(!t)return;
   TOQUE={activo:true,x:t.clientX,y:t.clientY,t0:performance.now()};
  }catch(err){}
 },true);
 document.addEventListener('touchend',function(e){
  try{
   if(!TOQUE.activo||mundoActual()!=='dragonball')return;
   TOQUE.activo=false;
   if(!esZona(e.target))return;
   var t=e.changedTouches&&e.changedTouches[0];if(!t)return;
   var mov=Math.hypot(t.clientX-TOQUE.x,t.clientY-TOQUE.y);
   var dur=performance.now()-TOQUE.t0;
   if(mov>14||dur>620)return;              /* fue mirada o mantener: no es toque */
   if(usarSeleccion()){e.preventDefault();e.stopPropagation()}
  }catch(err){}
 },true);
 var raton=null;
 document.addEventListener('mousedown',function(e){
  try{if(mundoActual()!=='dragonball')return;if(!esZona(e.target))return;
   raton={x:e.clientX,y:e.clientY,t0:performance.now()}}catch(err){}
 },true);
 document.addEventListener('mouseup',function(e){
  try{
   if(!raton||mundoActual()!=='dragonball')return;
   var r=raton;raton=null;
   if(!esZona(e.target))return;
   if(Math.hypot(e.clientX-r.x,e.clientY-r.y)>10||performance.now()-r.t0>600)return;
   if(usarSeleccion()){e.preventDefault();e.stopPropagation()}
  }catch(err){}
 },true);
}
setTimeout(engancharToques,900);

/* ----------------------------- API de prueba ------------------------------ */
win.__dragonball={
 version:'1.0',mundo:'dragonball',
 huella:function(){return HU},
 cofres:function(){return COFRES},
 semilla:function(){return M.semilla?M.semilla('dragonball'):M.semillas.dragonball},
 lugares:function(){return M.lugares.dragonball},
 esferas:function(){
  return {cogidas:RT.esferas,total:RT.balas.length,
   detalle:RT.balas.map(function(b){return {n:b.n,x:b.x,y:b.y,z:b.z,cogida:!!b.cogida,lugar:b.lugar}})}
 },
 estado:function(){
  var W=W_(),me=W&&W.me;
  return {ki:Math.round(RT.ki),kiMax:RT.kiMax,vida:me?Math.round(me.hp):0,vidaMax:RT.vidaMax,
   esferas:RT.esferas,bajas:RT.bajas,senzus:RT.senzus,vuelo:!!RT.vuelo,fin:RT.fin,
   invocado:!!RT.invocado,deseoVida:!!RT.deseoVida,fuerza:!!RT.fuerza,radarMejorado:!!RT.radarMejorado,
   bastonExtra:RT.bastonExtra||0,tiempo:Math.round(RT.tiempo),
   jefeActivo:!!RT.jefeActivo,jefeHp:RT.jefe?Math.round(RT.jefe.hp):0,
   jefe:RT.jefe?{x:+RT.jefe.x.toFixed(2),y:+RT.jefe.y.toFixed(2),z:+RT.jefe.z.toFixed(2),hp:Math.round(RT.jefe.hp)}:null,
   enemigosVivos:RT.enemigos.filter(function(e){return e.vivo}).length,
   proyectiles:RT.proyectiles.length};
 },
 enemigos:function(){return RT.enemigos.map(function(e){return {tipo:e.tipo,x:+e.x.toFixed(2),y:+e.y.toFixed(2),z:+e.z.toFixed(2),hp:e.hp,vivo:!!e.vivo}})},
 aliados:function(){return RT.aliados.map(function(a){return {n:a.n,x:a.x,z:a.z,dado:!!a.dado}})},
 recoger:function(i){var b=RT.balas[i];return b?recoger(b):false},
 recogerTodas:function(){var n=0;for(var i=0;i<RT.balas.length;i++)if(recoger(RT.balas[i]))n++;return n},
 usar:function(){return usarSeleccion()},
 volar:function(){return toggleVuelo()},
 deseo:function(i){pedirDeseo(i);return RT.fin},
 activarJefe:function(){activarJefe();return !!RT.jefeActivo},
 dañoPrueba:function(n){daño(n,'prueba');return RT.fin},
 darRegalo:function(k){for(var i=0;i<RT.aliados.length;i++)if(RT.aliados[i].k===k){darRegalo(RT.aliados[i]);return true}return false},
 reiniciar:function(){reiniciar()},
 tiempoPrueba:function(s){RT.tiempo=(s==null?0:+s);return RT.tiempo},
 hudMotor:function(){return hudMotorEls().map(function(e){return e.id+':'+e.style.display})},
 cajas:function(){
  var ids=['dbHud','dbRadar','dbAviso','dbJefe','stick','bar','hearts','bJump'],o={};
  for(var i=0;i<ids.length;i++){var el=document.getElementById(ids[i]);
   if(!el)continue;var r=el.getBoundingClientRect();
   if(r.width<2||r.height<2)continue;
   o[ids[i]]=[Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)]}
  return o},
 jugando:function(){return !!RT.jugando},
 protegidos:function(){return PROT?PROT.size:0},
 reparados:function(){return PROT_REP},
 esProtegido:function(x,y,z){return esProtegido(x,y,z)},
 reparar:function(){return repararMundo(W_())},
 mano:function(){var W=W_();return W&&W.me?(W.me.hot[W.me.slot]|0):0}
};

/* -------------------------------- arranque -------------------------------- */
if(typeof document!=='undefined'){
 if(document.readyState==='complete'||document.readyState==='interactive')setTimeout(arrancar,0);
 else win.addEventListener('DOMContentLoaded',function(){setTimeout(arrancar,0)});
 setTimeout(arrancar,3000);
}
})();
