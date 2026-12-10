/* ============================================================================
   mundo-re.js — Mundo "Resident Evil" (mansión Spencer y calles de Raccoon City)
   para Mundo Cubos.

   Módulo aparte: NO toca mundos.js ni index.html. Se registra solo al cargar
   (window.MUNDOS.gen.re) y añade su mundo, su tarjeta, su canal y su ambiente.

   Cómo lo usa el motor (index.html, línea aprox.):
     genWorld()      -> MUNDOS.generar(WORLD, ctx) -> M.gen.re(ctx)
     spawnC          -> MUNDOS.spawn.re
     wonders         -> MUNDOS.aplicar()
     genStructures   -> MUNDOS.yaGeneradoEn(WORLD)
     cielo/noche     -> MUNDOS.cielo.re / MUNDOS.noche.re
     PFX             -> '...-re' (canal propio del mundo, lo pone el motor)

   Determinista: misma semilla (M.semillas.re / ?seed=) = mismo mundo byte a byte.
   Sin Math.random en la generación.
   ============================================================================ */
(function(){
'use strict';
var win=(typeof window!=='undefined')?window:{};
var M=win.MUNDOS=win.MUNDOS||{};
if(M.gen&&M.gen.re)return;                    // ya registrado (recarga del módulo)
M.gen=M.gen||{};M.nombres=M.nombres||{};M.cielo=M.cielo||{};M.noche=M.noche||{};
M.clima=M.clima||{};M.semillas=M.semillas||{};M.spawn=M.spawn||{};
M.lugares=M.lugares||{};M.yaGenerado=M.yaGenerado||{};

var SX=320,SZ=320,SY=48;
// ids de bloque del motor (TYPES de index.html)
var B={AIRE:0,PASTO:1,TIERRA:2,PIEDRA:3,TRONCO:4,HOJAS:5,ARENA:6,LADRILLO:7,CRISTAL:8,
 LANA:9,AGUA:10,TABLON:11,ADOQUIN:12,LAMPARA:13,NIEVE:14,COFRE:15,SBRICK:19,MARMOL:20,
 HORMIGON:21,CRISTALAZUL:22,TERRACOTA:23,ORO:24,MADERAOSC:25,NEON:26,ANTORCHA:27,
 LINTERNA:28,LUZ:29,PUERTA:30,PUERTAAB:31};

M.nombres.re='Resident Evil';
// Ni un bicho del motor en este mundo: ni vacas, ni cerdos, ni ovejas, ni
// aldeanos, ni zombis suyos. El motor deja de poblar en cuanto el mundo
// aparece en MUNDOS.mobs (index.html, updateMobs), así que esta entrada vacía
// es la que apaga su fauna; los enemigos los pone el módulo.
M.mobs=M.mobs||{};
// Entrada vacia: su unico papel es apagar el poblamiento del motor. Los
// enemigos de este mundo los pone el modulo (mas abajo, enemigos propios).
M.mobs.re={};
// Personajes de este mundo, declarados para que la raiz los recoja:
// supervivientes con nombre propio, sin oficio de obra y con vida.
M.bots=M.bots||{};
M.bots.re={nombres:['Jill','Carlos','Ada'],mina:0,construye:0,hp:20,cuantos:3};
M.cielo.re=0x1a2233;      // cielo de día: plomizo, nunca luminoso
M.noche.re=0x05070c;      // noche casi negra
M.clima.re='rain';
M.semillas.re=1996;

var PAD=13;               // y del bloque de superficie (se anda a 14)
var LUG={
 spawn:[160,290],
 calle:[160,250],
 cruce:[160,234],
 bar:[124,170],
 comisaria:[122,208],
 gasolinera:[196,255],
 capilla:[193,166],
 cementerio:[195,134],
 reja:[160,110],
 fuente:[160,100],
 mansion:[160,89],
 salon:[160,80],
 escalera:[167,79],
 piso2:[160,52],
 torre:[123,85]
};
M.spawn.re=[LUG.spawn[0],LUG.spawn[1]];
M.lugares.re={
 mansion:LUG.mansion, salon:LUG.salon, fuente:LUG.fuente, reja:LUG.reja,
 calle:LUG.calle, comisaria:LUG.comisaria, bar:LUG.bar, gasolinera:LUG.gasolinera,
 capilla:LUG.capilla, cementerio:LUG.cementerio
};

/* ------------------------------ azar determinista -------------------------- */
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);
 t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
function sh(x,z,s){var h=(x*374761393+z*668265263+s*1442695041)|0;h=(h^(h>>>13))*1274126177|0;
 return ((h^(h>>>16))>>>0)/4294967295}
function sm(t){return t*t*(3-2*t)}
function vn(x,z,s){var xi=Math.floor(x),zi=Math.floor(z),xf=sm(x-xi),zf=sm(z-zi);
 var a=sh(xi,zi,s),b=sh(xi+1,zi,s),c=sh(xi,zi+1,s),d=sh(xi+1,zi+1,s);
 return a+(b-a)*xf+(c-a)*zf+(a-b-c+d)*xf*zf}
function huella(w){var h=2166136261;for(var i=0;i<w.length;i++){h^=w[i];h=Math.imul(h,16777619)}
 return (h>>>0).toString(16)}

var LETREROS=[];   // {t,sub,x,y,z,w,h,rot}
var LUCES=[];      // puntos con llama: {x,y,z,tipo}
var HU='';

/* ================================ EL MUNDO ================================= */
M.gen.re=function(ctx){
 var W=ctx.world,HM=ctx.heightMap,IDX=ctx.idx;
 var sd=M.semilla('re')|0,R=mulberry32((sd^0x5bd1e995)>>>0);
 var x,y,z,i;
 LETREROS.length=0;LUCES.length=0;

 function put(x,y,z,t){if(x<0||x>=SX||z<0||z>=SZ||y<0||y>=SY)return;W[IDX(x,y,z)]=t}
 function get(x,y,z){if(x<0||x>=SX||z<0||z>=SZ||y<0||y>=SY)return -1;return W[IDX(x,y,z)]}
 function lvl(x,z){x=Math.max(0,Math.min(SX-1,x|0));z=Math.max(0,Math.min(SZ-1,z|0));return HM[z*SX+x]}
 function box(x0,y0,z0,x1,y1,z1,t){for(y=y0;y<=y1;y++)for(x=x0;x<=x1;x++)for(z=z0;z<=z1;z++)put(x,y,z,t)}

 /* ---- 1. terreno: explanada oscura y laderas en el borde ---- */
 W.fill(0);
 for(z=0;z<SZ;z++)for(x=0;x<SX;x++){
  var n1=vn(x/46,z/46,sd+1),n2=vn(x/19,z/19,sd+2);
  var edge=Math.min(x,z,SX-1-x,SZ-1-z);
  var h=PAD;
  if(edge<16)h=PAD+Math.round((16-edge)*(0.6+0.55*n1));
  if(h>SY-10)h=SY-10;
  HM[z*SX+x]=h;
  for(y=0;y<=h;y++)put(x,y,z,y===h?(h>PAD+1?B.PIEDRA:(n2>0.62?B.TIERRA:B.PASTO)):B.TIERRA);
 }

 /* ---- 2. carretera, aceras y cruce ---- */
 function asfalto(x0,x1,z0,z1){
  for(x=x0;x<=x1;x++)for(z=z0;z<=z1;z++)put(x,PAD,z,B.HORMIGON);
 }
 asfalto(152,168,112,300);          // calle principal (norte-sur)
 asfalto(40,280,230,238);           // cruce (este-oeste)
 for(z=112;z<=300;z++){             // aceras
  for(x=148;x<=151;x++)put(x,PAD,z,B.ADOQUIN);
  for(x=169;x<=172;x++)put(x,PAD,z,B.ADOQUIN);
 }
 for(x=40;x<=280;x++){
  for(z=227;z<=229;z++)put(x,PAD,z,B.ADOQUIN);
  for(z=239;z<=241;z++)put(x,PAD,z,B.ADOQUIN);
 }
 for(z=116;z<=298;z+=6){            // línea discontinua
  put(159,PAD,z,B.NIEVE);put(160,PAD,z,B.NIEVE);
 }
 for(x=44;x<=276;x+=6){             // línea del cruce
  put(x,PAD,233,B.NIEVE);put(x,PAD,234,B.NIEVE);
 }
 // paso de cebra en el cruce
 for(x=153;x<=167;x+=2){put(x,PAD,228,B.NIEVE);put(x,PAD,229,B.NIEVE);put(x,PAD,239,B.NIEVE);put(x,PAD,240,B.NIEVE)}

 /* ---- 3. camino a la mansión, patio y fuente ---- */
 for(x=154;x<=166;x++)for(z=90;z<=112;z++)put(x,PAD,z,B.ADOQUIN);
 for(x=130;x<=190;x++)for(z=90;z<=112;z++)put(x,PAD,z,B.ADOQUIN);
 for(x=130;x<=190;x++){put(x,PAD,90,B.MARMOL);put(x,PAD,112,B.MARMOL)}
 for(z=90;z<=112;z++){put(130,PAD,z,B.MARMOL);put(190,PAD,z,B.MARMOL)}
 (function fuente(){
  var cx=LUG.fuente[0],cz=LUG.fuente[1],r=4,dx,dz;
  for(dx=-r;dx<=r;dx++)for(dz=-r;dz<=r;dz++){
   var d=Math.hypot(dx,dz);
   if(d<=r+0.4&&d>=r-0.9)put(cx+dx,PAD,cz+dz,B.MARMOL);
   else if(d<r-0.9){put(cx+dx,PAD,cz+dz,B.AGUA);put(cx+dx,PAD-1,cz+dz,B.AGUA)}
  }
  for(dx=-1;dx<=1;dx++)for(dz=-1;dz<=1;dz++)put(cx+dx,PAD,cz+dz,B.AGUA);
  put(cx,PAD+1,cz,B.MARMOL);put(cx,PAD+2,cz,B.MARMOL);
  put(cx,PAD+3,cz,B.CRISTALAZUL);put(cx,PAD+4,cz,B.CRISTALAZUL);
  LUCES.push({x:cx+0.5,y:PAD+4.6,z:cz+0.5,tipo:'agua'});
 })();

 /* ---- 4. reja de la finca ---- */
 function rejaH(x0,x1,z){
  for(x=x0;x<=x1;x++){
   if(x%5===0){for(y=PAD+1;y<=PAD+4;y++)put(x,y,z,B.MADERAOSC)}
   else{put(x,PAD+1,z,B.MADERAOSC);put(x,PAD+2,z,B.MADERAOSC)}
  }
 }
 function rejaV(z0,z1,x){
  for(z=z0;z<=z1;z++){
   if(z%5===0){for(y=PAD+1;y<=PAD+4;y++)put(x,y,z,B.MADERAOSC)}
   else{put(x,PAD+1,z,B.MADERAOSC);put(x,PAD+2,z,B.MADERAOSC)}
  }
 }
 rejaH(100,153,110);rejaH(167,220,110);       // portón abierto en 154..166
 rejaV(42,109,100);rejaV(42,109,220);
 for(x=100;x<=220;x++)put(x,PAD,110,B.MARMOL);
 for(z=42;z<=110;z++){put(100,PAD,z,B.MARMOL);put(220,PAD,z,B.MARMOL)}
 // pilares del portón
 for(y=PAD+1;y<=PAD+6;y++){
  put(153,y,110,B.SBRICK);put(167,y,110,B.SBRICK);
 }
 put(153,PAD+7,110,B.LUZ);put(167,PAD+7,110,B.LUZ);
 LUCES.push({x:153.5,y:PAD+7.5,z:110.5,tipo:'farol'});
 LUCES.push({x:167.5,y:PAD+7.5,z:110.5,tipo:'farol'});

 /* ---- 5. LA MANSIÓN ---- */
 (function mansion(){
  var x0=118,x1=202,z0=42,z1=90;
  var yb=PAD+1,yTop=PAD+8;          // muros de planta baja: 14..21
  var losa=PAD+9;                   // losa del piso 2: 22
  var y2=yb+9,y2Top=y2+6;           // paredes piso 2: 23..29 (ajustado abajo)
  var techo=losa+7;                 // techo: 29
  var dx,dz,xx,zz;
  y2=yb+9;                          // 23
  y2Top=y2+5;                       // 28
  techo=y2Top+1;                    // 29

  // suelo de mármol en todo el solar
  for(xx=x0;xx<=x1;xx++)for(zz=z0;zz<=z1;zz++)put(xx,PAD,zz,B.MARMOL);

  // muros exteriores planta baja
  for(y=yb;y<=yTop;y++){
   for(xx=x0;xx<=x1;xx++){put(xx,y,z0,B.SBRICK);put(xx,y,z1,B.SBRICK)}
   for(zz=z0;zz<=z1;zz++){put(x0,y,zz,B.SBRICK);put(x1,y,zz,B.SBRICK)}
  }
  // zócalo y cornisa
  for(xx=x0;xx<=x1;xx++){for(zz=z0;zz<=z1;zz++){
   if(xx===x0||xx===x1||zz===z0||zz===z1){put(xx,yTop,z0===zz||z1===zz||xx===x0||xx===x1?B.MARMOL:0)}}}
  for(xx=x0;xx<=x1;xx++){put(xx,yTop,z0,B.MARMOL);put(xx,yTop,z1,B.MARMOL)}
  for(zz=z0;zz<=z1;zz++){put(x0,yTop,zz,B.MARMOL);put(x1,yTop,zz,B.MARMOL)}

  // portón de entrada (abierto) en el muro sur
  for(xx=157;xx<=163;xx++)for(y=yb;y<=yb+3;y++)put(xx,y,z1,B.PUERTAAB);
  for(y=yb;y<=yb+3;y++){put(156,y,z1,B.MARMOL);put(164,y,z1,B.MARMOL)}
  put(160,yb+4,z1,B.MARMOL);
  LETREROS.push({t:'SPENCER',sub:'MANSION',x:160.5,y:yb+5.2,z:z1+1.02,w:4.2,h:1.25,rot:0});

  // ventanas exteriores con tablones
  function ventanaSur(px){
   for(y=yb+2;y<=yb+4;y++)put(px,y,z1,B.CRISTALAZUL);
   put(px,yb+2,z1,B.MADERAOSC);put(px,yb+4,z1,B.MADERAOSC);
  }
  function ventanaLado(pz,lado){
   for(y=yb+2;y<=yb+4;y++)put(lado,y,pz,B.CRISTALAZUL);
   put(lado,yb+2,pz,B.MADERAOSC);put(lado,yb+4,pz,B.MADERAOSC);
  }
  [128,136,144,176,184,192].forEach(ventanaSur);
  [50,58,66,74,82].forEach(function(pz){ventanaLado(pz,x0);ventanaLado(pz,x1)});

  // pórtico con columnas
  for(xx=138;xx<=182;xx+=8){
   for(y=yb;y<=yTop;y++)put(xx,y,z1+1,B.MARMOL);
   put(xx,yTop+1,z1+1,B.MARMOL);
  }
  for(xx=136;xx<=184;xx++)for(zz=z1+1;zz<=z1+3;zz++)put(xx,yTop+1,zz,B.MARMOL);
  for(xx=136;xx<=184;xx++)put(xx,yTop+1,z1+3,B.TERRACOTA);

  // ------- interior planta baja -------
  // muro norte del salón (z=58) con puerta al corredor
  for(y=yb;y<=yTop;y++){
   for(xx=119;xx<=201;xx++)if(xx<157||xx>163)put(xx,y,58,B.SBRICK);
  }
  // paredes laterales del salón (x=147 y x=173)
  for(y=yb;y<=yTop;y++){
   for(zz=59;zz<=89;zz++){
    if(!(zz>=67&&zz<=69)){put(147,y,zz,B.SBRICK);put(173,y,zz,B.MADERAOSC)}
   }
  }
  // puertas del salón a las alas
  for(y=yb;y<=yb+2;y++){for(zz=67;zz<=69;zz++){put(147,y,zz,B.PUERTAAB);put(173,y,zz,B.PUERTAAB)}}
  // corredor norte (z 52..57) separado de las alas por muros con puerta
  for(y=yb;y<=yTop;y++){
   for(zz=52;zz<=57;zz++){
    if(!(zz>=53&&zz<=54)){put(147,y,zz,B.SBRICK);put(173,y,zz,B.MADERAOSC)}
   }
  }
  for(y=yb;y<=yb+2;y++){for(zz=53;zz<=54;zz++){put(147,y,zz,B.PUERTAAB);put(173,y,zz,B.PUERTAAB)}}
  // divisiones de las alas (z=74) con paso
  for(y=yb;y<=yTop;y++){
   for(xx=119;xx<=146;xx++)if(xx<131||xx>133)put(xx,y,74,B.SBRICK);
   for(xx=174;xx<=201;xx++)if(xx<187||xx>189)put(xx,y,74,B.SBRICK);
  }
  for(y=yb;y<=yb+2;y++){for(xx=131;xx<=133;xx++)put(xx,y,74,B.PUERTAAB);for(xx=187;xx<=189;xx++)put(xx,y,74,B.PUERTAAB)}
  // muro norte del corredor: separa el corredor del pasillo del fondo (z=42..51)
  for(y=yb;y<=yTop;y++)for(xx=119;xx<=201;xx++)if(xx<150||xx>154)put(xx,y,51,B.SBRICK);
  for(y=yb;y<=yb+2;y++)for(xx=150;xx<=154;xx++)put(xx,y,51,B.PUERTAAB);

  // escalera del salón: de z=86 (abajo) a z=72 (arriba), x 164..170
  for(zz=86;zz>=72;zz--){
   var hh=yb+Math.max(0,Math.min(7,Math.floor((87-zz)/2)));
   for(xx=164;xx<=170;xx++)for(y=yb;y<=hh;y++)put(xx,y,zz,B.MARMOL);
  }
  // pasamanos de la escalera
  for(zz=86;zz>=72;zz--){
   var hh2=yb+Math.max(0,Math.min(7,Math.floor((87-zz)/2)));
   put(163,hh2+1,zz,B.MADERAOSC);put(163,hh2+2,zz,B.MADERAOSC);
  }

  // losa del piso 2 (todo menos el hueco del salón sobre la escalera)
  for(xx=119;xx<=201;xx++)for(zz=42;zz<=89;zz++){
   var hueco=(xx>=148&&xx<=172&&zz>=72&&zz<=89);
   if(!hueco)put(xx,losa,zz,B.MADERAOSC);
  }
  // barandilla del borde del hueco
  for(xx=148;xx<=163;xx++){put(xx,losa+1,72,B.MADERAOSC);put(xx,losa+2,72,B.MADERAOSC)}
  for(zz=72;zz<=89;zz++){put(147,losa+1,zz,B.MADERAOSC);put(147,losa+2,zz,B.MADERAOSC);put(173,losa+1,zz,B.MADERAOSC);put(173,losa+2,zz,B.MADERAOSC)}

  // paredes del piso 2
  for(y=y2;y<=y2Top;y++){
   for(xx=x0;xx<=x1;xx++){put(xx,y,z0,B.SBRICK);put(xx,y,z1,B.SBRICK)}
   for(zz=z0;zz<=z1;zz++){put(x0,y,zz,B.SBRICK);put(x1,y,zz,B.SBRICK)}
  }
  // pasillo central del piso 2 y cuartos
  for(y=y2;y<=y2Top;y++){
   for(xx=119;xx<=201;xx++)if(xx<157||xx>163)put(xx,y,66,B.SBRICK);
   for(zz=43;zz<=65;zz++)if(zz<52||zz>54){put(147,y,zz,B.SBRICK);put(173,y,zz,B.MADERAOSC)}
   for(zz=67;zz<=89;zz++)if(zz<77||zz>79){put(147,y,zz,B.SBRICK);put(173,y,zz,B.MADERAOSC)}
  }
  for(y=y2;y<=y2+2;y++){
   for(xx=157;xx<=163;xx++)put(xx,y,66,B.PUERTAAB);
   for(zz=52;zz<=54;zz++){put(147,y,zz,B.PUERTAAB);put(173,y,zz,B.PUERTAAB)}
   for(zz=77;zz<=79;zz++){put(147,y,zz,B.PUERTAAB);put(173,y,zz,B.PUERTAAB)}
  }
  // techo y pretil
  for(xx=x0;xx<=x1;xx++)for(zz=z0;zz<=z1;zz++)put(xx,techo,zz,B.TERRACOTA);
  for(xx=x0;xx<=x1;xx++){put(xx,techo+1,z0,B.SBRICK);put(xx,techo+1,z1,B.SBRICK)}
  for(zz=z0;zz<=z1;zz++){put(x0,techo+1,zz,B.SBRICK);put(x1,techo+1,zz,B.SBRICK)}

  // torres delanteras
  function torre(tx0,tz0){
   var tx1=tx0+9,tz1=tz0+9,ty;
   for(y=yb;y<=techo+4;y++){
    for(xx=tx0;xx<=tx1;xx++){put(xx,y,tz0,B.SBRICK);put(xx,y,tz1,B.SBRICK)}
    for(zz=tz0;zz<=tz1;zz++){put(tx0,y,zz,B.SBRICK);put(tx1,y,zz,B.SBRICK)}
   }
   for(xx=tx0;xx<=tx1;xx++)for(zz=tz0;zz<=tz1;zz++)put(xx,techo+5,zz,B.TERRACOTA);
   // tejadillo escalonado
   for(var k=1;k<=3;k++){
    for(xx=tx0+k;xx<=tx1-k;xx++)for(zz=tz0+k;zz<=tz1-k;zz++)put(xx,techo+5+k,zz,B.TERRACOTA);
   }
   // ventana iluminada
   for(ty=yb+4;ty<=yb+6;ty++){put(tx0+4,ty,tz1,B.LUZ);put(tx0+5,ty,tz1,B.LUZ)}
   LUCES.push({x:tx0+5,y:yb+5.5,z:tz1+0.4,tipo:'ventana'});
  }
  torre(118,80);torre(192,80);

  // luces interiores: velas y arañas
  function vela(px,py,pz){put(px,py,pz,B.ANTORCHA);LUCES.push({x:px+0.5,y:py+0.6,z:pz+0.5,tipo:'vela'})}
  vela(148,yb+2,62);vela(172,yb+2,62);vela(148,yb+2,84);vela(172,yb+2,84);
  vela(120,yb+2,60);vela(120,yb+2,80);vela(200,yb+2,60);vela(200,yb+2,80);
  vela(160,yb+2,44);vela(140,yb+2,54);vela(180,yb+2,54);
  for(zz=62;zz<=88;zz+=7){vela(148,yb+3,zz);vela(172,yb+3,zz)}
  for(xx=123;xx<=143;xx+=7){vela(xx,yb+3,61);vela(xx,yb+3,86)}
  for(xx=177;xx<=197;xx+=7){vela(xx,yb+3,61);vela(xx,yb+3,86)}
  // faroles a los lados de la puerta, para que la fachada se lea de noche
  put(155,yb+3,z1+1,B.LINTERNA);put(165,yb+3,z1+1,B.LINTERNA);
  put(155,yb+4,z1+1,B.LUZ);put(165,yb+4,z1+1,B.LUZ);
  LUCES.push({x:155.5,y:yb+3.6,z:z1+1.4,tipo:'farol'});
  LUCES.push({x:165.5,y:yb+3.6,z:z1+1.4,tipo:'farol'});
  // araña del salón
  for(xx=158;xx<=162;xx++)for(zz=76;zz<=80;zz++)if((xx+zz)%2===0)put(xx,PAD+7,zz,B.LUZ);
  // luces del techo: el salón es muy grande y sin esto se anda a ciegas
  for(xx=151;xx<=169;xx+=6)for(zz=62;zz<=86;zz+=8){put(xx,PAD+8,zz,B.LINTERNA)}
  for(xx=123;xx<=143;xx+=6)for(zz=62;zz<=86;zz+=8){put(xx,PAD+8,zz,B.LINTERNA);put(xx+40,PAD+8,zz,B.LINTERNA)}
  for(xx=123;xx<=197;xx+=6)put(xx,PAD+8,54,B.LINTERNA);
  LUCES.push({x:160.5,y:PAD+6.6,z:78.5,tipo:'arania'});
  // lámparas del piso 2
  for(xx=150;xx<=170;xx+=10)for(zz=46;zz<=86;zz+=20){put(xx,y2+5,zz,B.LINTERNA);LUCES.push({x:xx+0.5,y:y2+5.4,z:zz+0.5,tipo:'lampara'})}

  // cofres dentro de la mansión
  function cofre(px,py,pz,cont){put(px,py,pz,B.COFRE);if(ctx.structChests)ctx.structChests.push([px,py,pz,cont])}
  cofre(126,yb,66,[11,11,13,24,26,0,0,0,0]);
  cofre(194,yb,66,[9,11,12,13,8,0,0,0,0]);
  cofre(126,yb,82,[20,21,22,23,25,0,0,0,0]);
  cofre(194,yb,82,[24,24,26,11,15,0,0,0,0]);
  cofre(160,losa+1,46,[24,20,20,19,19,22,23,26,0]);

  // marcador del mapa
  if(ctx.wonders){
   ctx.wonders.push(['Mansión Spencer',160,89]);
   ctx.wonders.push(['Salón principal',160,80]);
   ctx.wonders.push(['Fuente del patio',160,100]);
  }
 })();

/* ================================ EL PUEBLO ================================ */
 /* ---- 6. edificios de la calle ---- */
 function ventanaT(pz,px,lado,py0){   // ventana lateral tapada
  for(y=py0;y<=py0+2;y++)put(lado,y,pz,B.CRISTALAZUL);
  put(lado,py0,pz,B.MADERAOSC);put(lado,py0+2,pz,B.MADERAOSC);
 }
 function casa(x0,z0,w,d,alto,matMuro,matTecho,opts){
  opts=opts||{};
  var x1=x0+w-1,z1=z0+d-1,yb=PAD+1,y1=yb+alto-1;
  for(x=x0;x<=x1;x++)for(z=z0;z<=z1;z++)put(x,PAD,z,opts.piso||B.ADOQUIN);
  for(y=yb;y<=y1;y++){
   for(x=x0;x<=x1;x++){put(x,y,z0,matMuro);put(x,y,z1,matMuro)}
   for(z=z0;z<=z1;z++){put(x0,y,z,matMuro);put(x1,y,z,matMuro)}
  }
  for(x=x0;x<=x1;x++)for(z=z0;z<=z1;z++)put(x,y1+1,z,matTecho);
  var dx=x0+Math.floor(w/2);
  for(y=yb;y<=yb+2;y++){put(dx,y,z1,B.PUERTAAB);if(opts.doble)put(dx+1,y,z1,B.PUERTAAB)}
  // ventanas tapadas
  var pz=z0+Math.floor(d/2);
  ventanaT(pz,x0,x0,yb+2);ventanaT(pz,x1,x1,yb+2);
  if(w>14){for(x=x0+3;x<=x1-3;x+=6){for(y=yb+2;y<=yb+4;y++)put(x,y,z1,B.CRISTALAZUL);
   put(x,yb+2,z1,B.MADERAOSC);put(x,yb+4,z1,B.MADERAOSC)}}
  // luz interior
  put(x0+2,y1-1,z0+2,B.LINTERNA);
  LUCES.push({x:x0+2.5,y:y1-0.6,z:z0+2.5,tipo:'lampara'});
  if(opts.cartel)LETREROS.push({t:opts.cartel[0],sub:opts.cartel[1]||'',x:x0+w/2,y:y1+1.6,z:z1+1.02,w:Math.min(w*0.62,9),h:2.0,rot:0});
  if(opts.cofre){put(opts.cofre[0],yb,opts.cofre[1],B.COFRE);
   if(ctx.structChests)ctx.structChests.push([opts.cofre[0],yb,opts.cofre[1],opts.cofre[2]])}
 }

 casa(112,160,26,20,6,B.SBRICK,B.MADERAOSC,{cartel:['BAR','EL CIERVO HERIDO'],cofre:[118,168,[11,12,13,26,0,0,0,0,0]]});
 casa(108,196,30,26,7,B.HORMIGON,B.SBRICK,{cartel:['POLICIA','RACCOON CITY'],doble:true,cofre:[112,214,[8,12,15,24,0,0,0,0,0]]});
 casa(114,252,22,18,5,B.MADERAOSC,B.TERRACOTA,{cofre:[120,262,[11,11,13,0,0,0,0,0,0]]});
 casa(182,156,24,22,8,B.SBRICK,B.TERRACOTA,{cartel:['CAPILLA','SAN MIGUEL'],cofre:[188,166,[20,8,26,0,0,0,0,0,0]]});
 casa(182,196,22,20,5,B.MADERAOSC,B.MADERAOSC,{cofre:[190,206,[11,12,13,0,0,0,0,0,0]]});

 /* ---- 7. gasolinera (marquesina abierta) ---- */
 (function gasolinera(){
  var x0=180,z0=244,x1=211,z1=267;
  for(x=x0;x<=x1;x++)for(z=z0;z<=z1;z++)put(x,PAD,z,B.HORMIGON);
  // pilares
  [[x0+2,z0+3],[x1-2,z0+3],[x0+2,z1-3],[x1-2,z1-3]].forEach(function(p){
   for(y=PAD+1;y<=PAD+5;y++)put(p[0],y,p[1],B.HORMIGON);
  });
  // marquesina
  for(x=x0;x<=x1;x++)for(z=z0;z<=z1;z++)put(x,PAD+6,z,B.HORMIGON);
  for(x=x0;x<=x1;x++)put(x,PAD+6,z1,B.NEON);
  for(x=x0+4;x<=x1-4;x++)put(x,PAD+5,z0+4,B.LUZ);
  LUCES.push({x:(x0+x1)/2,y:PAD+5.2,z:z0+4.5,tipo:'neon'});
  LUCES.push({x:(x0+x1)/2,y:PAD+5.2,z:z1-3.5,tipo:'neon'});
  // surtidores
  for(z=z0+6;z<=z1-6;z+=6){
   for(y=PAD+1;y<=PAD+2;y++)put(x0+8,y,z,B.HORMIGON);
   put(x0+8,PAD+3,z,B.NEON);
  }
  // caseta de cobro
  for(y=PAD+1;y<=PAD+4;y++){
   for(x=x1-6;x<=x1;x++){put(x,y,z0,B.SBRICK);put(x,y,z0+5,B.SBRICK)}
   for(z=z0;z<=z0+5;z++){put(x1-6,y,z,B.SBRICK);put(x1,y,z,B.SBRICK)}
  }
  for(x=x1-6;x<=x1;x++)for(z=z0;z<=z0+5;z++)put(x,PAD+5,z,B.TERRACOTA);
  for(y=PAD+1;y<=PAD+2;y++)put(x1-3,y,z0+5,B.PUERTAAB);
  put(x1-2,PAD+4,z0+1,B.LINTERNA);
  if(ctx.structChests)ctx.structChests.push([x1-2,PAD+1,z0+2,[8,12,15,24,26,0,0,0,0]]);
  put(x1-2,PAD+1,z0+2,B.COFRE);
  LETREROS.push({t:'GAS',sub:'ABIERTO 24 H',x:(x0+x1)/2,y:PAD+8.2,z:z0+0.5,w:7,h:1.9,rot:0});
 })();

 /* ---- 8. cementerio ---- */
 (function cementerio(){
  var x0=176,z0=118,x1=214,z1=150,dx,dz;
  for(x=x0;x<=x1;x++)for(z=z0;z<=z1;z++)put(x,PAD,z,B.PIEDRA);
  for(x=x0;x<=x1;x++){put(x,PAD+1,z0,B.MADERAOSC);put(x,PAD+2,z0,B.MADERAOSC);
   if(x!==194&&x!==195)put(x,PAD+1,z1,B.MADERAOSC);
   if(x%5===0){put(x,PAD+3,z0,B.MADERAOSC)}}
  for(z=z0;z<=z1;z++){put(x0,PAD+1,z,B.MADERAOSC);put(x1,PAD+1,z,B.MADERAOSC)}
  // tumbas
  for(dz=z0+4;dz<=z1-4;dz+=6)for(dx=x0+4;dx<=x1-4;dx+=6){
   var rr=R();
   if(rr<0.62){for(y=PAD+1;y<=PAD+2;y++)put(dx,y,dz,B.SBRICK);
    put(dx,PAD+3,dz,B.SBRICK);put(dx-1,PAD+2,dz,B.SBRICK);put(dx+1,PAD+2,dz,B.SBRICK)}
   else if(rr<0.82){put(dx,PAD+1,dz,B.MADERAOSC);put(dx,PAD+2,dz,B.MADERAOSC);
    put(dx-1,PAD+2,dz,B.MADERAOSC);put(dx+1,PAD+2,dz,B.MADERAOSC)}
   else{put(dx,PAD+1,dz,B.PIEDRA)}       // tumba caída
  }
  // cripta
  for(y=PAD+1;y<=PAD+4;y++){
   for(x=196;x<=204;x++){put(x,y,z0+3,B.MARMOL);put(x,y,z0+9,B.MARMOL)}
   for(z=z0+3;z<=z0+9;z++){put(196,y,z,B.MARMOL);put(204,y,z,B.MARMOL)}
  }
  for(x=196;x<=204;x++)for(z=z0+3;z<=z0+9;z++)put(x,PAD+5,z,B.TERRACOTA);
  for(y=PAD+1;y<=PAD+3;y++){put(200,y,z0+9,B.PUERTAAB)}
  put(200,PAD+4,z0+9,B.ANTORCHA);
  LUCES.push({x:200.5,y:PAD+4.6,z:z0+9.5,tipo:'vela'});
  LETREROS.push({t:'CEMENTERIO',sub:'',x:195,y:PAD+4.2,z:z1+1.02,w:9,h:1.9,rot:0});
 })();

 /* ---- 9. árboles muertos, farolas, coches y trastos ---- */
 function arbol(x,z){
  var base=lvl(x,z),alto=5+Math.floor(R()*5),k;
  for(y=1;y<=alto;y++)put(x,base+y,z,B.MADERAOSC);
  for(k=0;k<3;k++){
   var aa=R()*6.283,r1=1+Math.floor(R()*2),hy=base+2+Math.floor(R()*(alto-2));
   for(var s=1;s<=r1;s++)put(x+Math.round(Math.cos(aa)*s),hy+s-1,z+Math.round(Math.sin(aa)*s),B.MADERAOSC);
  }
  put(x,base+alto+1,z,B.TRONCO);
 }
 function farol(x,z){
  var base=lvl(x,z);
  for(y=1;y<=4;y++)put(x,base+y,z,B.MADERAOSC);
  put(x,base+5,z,B.LINTERNA);
  put(x,base+6,z,B.LUZ);
  LUCES.push({x:x+0.5,y:base+5.6,z:z+0.5,tipo:'farol'});
 }
 function coche(x,z,rot){
  var a,b,px,pz;
  for(a=-2;a<=2;a++)for(b=-1;b<=1;b++){
   px=rot?x+b:x+a;pz=rot?z+a:z+b;
   put(px,PAD+1,pz,(a===0||Math.abs(a)===2)?B.TERRACOTA:B.MADERAOSC);
  }
  for(a=-1;a<=1;a++){
   px=rot?x:x+a;pz=rot?z+a:z;
   put(px,PAD+2,pz,B.CRISTALAZUL);
  }
  put(x,PAD+3,z,B.MADERAOSC);
  // ruedas
  for(a=-1;a<=1;a+=2)for(b=-1;b<=1;b+=2){
   px=rot?x+b:x+a;pz=rot?z+a:z+b;
   put(px,PAD+1,pz,B.PIEDRA);
  }
 }
 for(z=126;z<=286;z+=20){arbol(143+Math.floor(R()*3),z);arbol(176+Math.floor(R()*3),z+7)}
 for(z=124;z<=296;z+=24){farol(147,z);farol(173,z+11)}
 for(z=140;z<=280;z+=36)arbol(60+Math.floor(R()*20),z);
 for(z=132;z<=284;z+=34)arbol(250+Math.floor(R()*22),z);
 coche(158,214,0);coche(163,186,0);coche(156,262,0);coche(60,234,1);coche(240,233,1);
 coche(200,236,1);
 // barriles y cajas junto a las aceras
 for(i=0;i<40;i++){
  var bx=6+Math.floor(R()*(SX-12)),bz=6+Math.floor(R()*(SZ-12));
  if(bx>146&&bx<175)continue;
  if(bz>89&&bz<113)continue;
  var bb=lvl(bx,bz);
  if(get(bx,bb+1,bz)!==0)continue;
  if(R()<0.5){put(bx,bb+1,bz,B.MADERAOSC);put(bx,bb+2,bz,B.TRONCO)}
  else{put(bx,bb+1,bz,B.TABLON)}
 }
 // vallas de obra y señales
 for(z=150;z<=270;z+=40){
  for(x=144;x<=145;x++){put(x,PAD+1,z,B.TABLON);put(x,PAD+2,z,B.MADERAOSC)}
 }
 if(ctx.wonders){
  ctx.wonders.push(['Bar El Ciervo',124,170]);
  ctx.wonders.push(['Comisaría',122,208]);
  ctx.wonders.push(['Gasolinera',196,255]);
  ctx.wonders.push(['Capilla',193,166]);
  ctx.wonders.push(['Cementerio',195,134]);
 }

 /* ---- 10. carteles de la calle y nacimiento ---- */
 LETREROS.push({t:'RACCOON CITY',sub:'',x:160.5,y:PAD+7.1,z:286.06,w:14,h:2.6,rot:0});
 (function porticoCiudad(){
  for(y=PAD+1;y<=PAD+6;y++){put(150,y,286,B.MADERAOSC);put(170,y,286,B.MADERAOSC)}
  for(x=150;x<=170;x++)put(x,PAD+6,286,B.MADERAOSC);
  put(150,PAD+7,286,B.LUZ);put(170,PAD+7,286,B.LUZ);
  LUCES.push({x:150.5,y:PAD+6.6,z:286.5,tipo:'farol'});
  LUCES.push({x:170.5,y:PAD+6.6,z:286.5,tipo:'farol'});
 })();
 LETREROS.push({t:'NO PASAR',sub:'ZONA EN CUARENTENA',x:160.5,y:PAD+4.2,z:250.06,w:9,h:2.2,rot:0});

 /* ---- 11. muro de cuarentena y portón de salida (sur) ---- */
 (function cuarentena(){
  var z=298,x,y2;
  for(x=2;x<=SX-3;x++){
   if(x>=154&&x<=166)continue;                       // hueco del portón
   for(y2=PAD+1;y2<=PAD+5;y2++)put(x,y2,z,(y2===PAD+5)?B.HORMIGON:B.SBRICK);
  }
  for(x=154;x<=166;x++)for(y2=PAD+1;y2<=PAD+4;y2++)put(x,y2,z,B.MADERAOSC); // hoja cerrada
  for(x=152;x<=168;x++)put(x,PAD+5,z,B.HORMIGON);   // dintel
  for(y2=PAD+1;y2<=PAD+6;y2++){put(153,y2,z,B.SBRICK);put(167,y2,z,B.SBRICK)}
  // soporte de la caja de control, en la cara interior del muro
  for(y2=PAD+1;y2<=PAD+2;y2++)put(170,y2,z-1,B.HORMIGON);
  put(170,PAD+3,z-1,B.LINTERNA);
  LUCES.push({x:170.5,y:PAD+2.4,z:z-0.5,tipo:'farol'});
  LETREROS.push({t:'SALIDA',sub:'PORTON DE CUARENTENA',x:160.5,y:PAD+7.4,z:z-0.06,w:10,h:2.2,rot:Math.PI});
  // tierra de nadie al sur del muro: el minimapa no debe salir como una losa
  // blanca vacia. Suelo variado, arboles muertos y escombros.
  for(var zz=299;zz<SZ;zz++)for(var xx=0;xx<SX;xx++){
   var hh=lvl(xx,zz);
   put(xx,hh,zz,vn(xx/7,zz/7,sd+21)>0.5?B.TIERRA:B.PIEDRA);
   if(vn(xx/9+3,zz/9+7,sd+23)>0.66){put(xx,hh+1,zz,B.MADERAOSC);if(vn(xx/3,zz/3,sd+27)>0.55)put(xx,hh+2,zz,B.MADERAOSC)}
   else if(vn(xx/5+9,zz/5+1,sd+29)>0.8)put(xx,hh+1,zz,B.PIEDRA);
  }
 })();
 M.spawn.re=[LUG.spawn[0],LUG.spawn[1]];
 M.yaGenerado.re=true;
 HU=huella(W);
 window.__reHuella=HU;
 window.__reLetreros=LETREROS;
 window.__reLuces=LUCES;
 return true;
};

/* =============================== AMBIENTE ==================================
   Se monta solo cuando se entra al mundo: niebla densa, luna, bruma baja,
   polvo en suspensión, halos de vela y sonido de ambiente.
   ========================================================================= */
var RT={listo:false,grupo:null,brumas:[],halos:[],polvo:null,luna:null,relampago:null,
 audio:null,audioOn:false,ac:null,tCreak:0,tThunder:0,thunderT:18,relT:0};

function mundoActual(){try{return (window.__w&&window.__w.WORLD)||''}catch(e){return ''}}

function texturaBruma(){
 var cv=document.createElement('canvas');cv.width=128;cv.height=128;
 var g=cv.getContext('2d');
 var gr=g.createRadialGradient(64,64,4,64,64,62);
 gr.addColorStop(0,'rgba(190,205,225,0.55)');
 gr.addColorStop(0.55,'rgba(160,180,205,0.22)');
 gr.addColorStop(1,'rgba(140,160,190,0)');
 g.fillStyle=gr;g.beginPath();g.arc(64,64,62,0,6.3);g.fill();
 var t=new THREE.CanvasTexture(cv);t.magFilter=THREE.LinearFilter;return t;
}
function texturaHalo(){
 var cv=document.createElement('canvas');cv.width=128;cv.height=128;
 var g=cv.getContext('2d');
 var gr=g.createRadialGradient(64,64,2,64,64,60);
 gr.addColorStop(0,'rgba(255,214,140,0.95)');
 gr.addColorStop(0.25,'rgba(255,170,80,0.45)');
 gr.addColorStop(1,'rgba(255,120,40,0)');
 g.fillStyle=gr;g.beginPath();g.arc(64,64,60,0,6.3);g.fill();
 var t=new THREE.CanvasTexture(cv);t.magFilter=THREE.LinearFilter;return t;
}
function cartel(L){
 var cv=document.createElement('canvas');cv.width=1024;cv.height=256;
 var g=cv.getContext('2d');
 g.fillStyle='#100e0c';g.fillRect(0,0,1024,256);
 g.strokeStyle='#3b352c';g.lineWidth=12;g.strokeRect(8,8,1008,240);
 g.textAlign='center';g.textBaseline='middle';
 var fuente=function(s){return '900 '+s+'px "Arial Narrow",Arial,system-ui,sans-serif'};
 var fs=L.sub?112:142;
 g.font=fuente(fs);
 var wpx=g.measureText(L.t).width;
 if(wpx>920){fs=Math.floor(fs*920/wpx);g.font=fuente(fs)}
 g.fillStyle='#ddd4bd';g.fillText(L.t,512,L.sub?94:128);
 if(L.sub){g.font=fuente(84);g.fillStyle='#9c8f74';g.fillText(L.sub,512,196)}
 var tex=new THREE.CanvasTexture(cv);tex.magFilter=THREE.LinearFilter;
 var malla=new THREE.Mesh(new THREE.PlaneGeometry(L.w,L.h),
  new THREE.MeshBasicMaterial({map:tex,fog:true,transparent:true,opacity:0.97}));
 malla.position.set(L.x,L.y,L.z);malla.rotation.y=L.rot||0;
 RT.grupo.add(malla);
}
// La bruma va solo por la calle y el patio (nunca dentro de la mansión) y
// pegada al suelo: a la altura de los ojos tapaba el suelo y se veían los bordes.
var BRUMA_C={x0:50,x1:270,z0:92,z1:300};
function crearBruma(n){
 var tex=texturaBruma();
 for(var i=0;i<n;i++){
  var w=16+Math.random()*14;
  var m=new THREE.Mesh(new THREE.PlaneGeometry(w,w*0.8),
   new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:0.10,depthWrite:false,fog:true,color:0x9fb0c8}));
  m.rotation.x=-Math.PI/2;
  m.position.set(BRUMA_C.x0+Math.random()*(BRUMA_C.x1-BRUMA_C.x0),PAD+0.9,
   BRUMA_C.z0+Math.random()*(BRUMA_C.z1-BRUMA_C.z0));
  m.userData={vx:(Math.random()-0.5)*0.3,vz:(Math.random()-0.5)*0.3,fase:Math.random()*6.28};
  RT.grupo.add(m);RT.brumas.push(m);
 }
}
function crearPolvo(n){
 var geo=new THREE.BufferGeometry(),pos=new Float32Array(n*3),i;
 for(i=0;i<n;i++){pos[i*3]=120+Math.random()*80;pos[i*3+1]=15+Math.random()*12;pos[i*3+2]=60+Math.random()*220}
 geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
 var mat=new THREE.PointsMaterial({color:0xcfd8e6,size:1.6,sizeAttenuation:false,transparent:true,opacity:0.5,fog:true,depthWrite:false});
 var p=new THREE.Points(geo,mat);p.frustumCulled=false;
 RT.grupo.add(p);RT.polvo={pts:p,pos:pos,n:n};
}
function crearHalos(){
 var tex=texturaHalo(),i;
 for(i=0;i<LUCES.length;i++){
  var L=LUCES[i];
  var col=L.tipo==='neon'?0x7fd4ff:(L.tipo==='ventana'?0xffd9a0:0xffb066);
  var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,color:col,transparent:true,opacity:0.75,
   depthWrite:false,blending:THREE.AdditiveBlending,fog:true}));
  var tam=L.tipo==='arania'?5.5:(L.tipo==='farol'?4.2:3);
  sp.scale.set(tam,tam,1);
  sp.position.set(L.x,L.y,L.z);
  RT.grupo.add(sp);
  RT.halos.push({sp:sp,fase:Math.random()*6.28,base:tam,vel:0.7+Math.random()*1.3});
 }
}
function crearLuna(){
 var cv=document.createElement('canvas');cv.width=128;cv.height=128;
 var g=cv.getContext('2d');
 var gr=g.createRadialGradient(64,64,10,64,64,62);
 gr.addColorStop(0,'rgba(228,236,255,0.95)');
 gr.addColorStop(0.35,'rgba(190,208,240,0.35)');
 gr.addColorStop(1,'rgba(160,180,220,0)');
 g.fillStyle=gr;g.beginPath();g.arc(64,64,62,0,6.3);g.fill();
 g.fillStyle='rgba(245,248,255,0.98)';g.beginPath();g.arc(64,64,26,0,6.3);g.fill();
 g.fillStyle='rgba(205,215,235,0.55)';g.beginPath();g.arc(55,58,6,0,6.3);g.fill();
 g.beginPath();g.arc(72,70,4,0,6.3);g.fill();
 var tex=new THREE.CanvasTexture(cv);
 var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,opacity:0.9,
  depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));
 sp.scale.set(34,34,1);
 RT.grupo.add(sp);RT.luna=sp;
}
function crearRelampago(){
 var sp=new THREE.Sprite(new THREE.SpriteMaterial({color:0xdce6ff,transparent:true,opacity:0,
  depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));
 sp.scale.set(320,320,1);
 RT.grupo.add(sp);RT.relampago=sp;
}

function audioAmbiente(){
 if(RT.audioOn)return;
 var a=RT.ac;
 if(!a){
  try{var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
   a=new AC();RT.ac=a}catch(e){RT.ac=null;return}
 }
 // el contexto nace suspendido hasta que el jugador toca la pantalla
 if(a.state!=='running'){try{a.resume()}catch(e){}return}
 try{
  var g=a.createGain();g.gain.value=0.0;g.connect(a.destination);
  RT.audioGain=g;
  // zumbido grave
  var o1=a.createOscillator();o1.type='sine';o1.frequency.value=46;
  var o2=a.createOscillator();o2.type='triangle';o2.frequency.value=69;
  var lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=210;
  var g2=a.createGain();g2.gain.value=0.35;
  o1.connect(lp);o2.connect(g2);g2.connect(lp);lp.connect(g);
  o1.start();o2.start();
  // viento: ruido filtrado
  var buf=a.createBuffer(1,a.sampleRate*3,a.sampleRate),d=buf.getChannelData(0),i;
  for(i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  var src=a.createBufferSource();src.buffer=buf;src.loop=true;
  var bp=a.createBiquadFilter();bp.type='bandpass';bp.frequency.value=380;bp.Q.value=0.6;
  var gw=a.createGain();gw.gain.value=0.05;
  src.connect(bp);bp.connect(gw);gw.connect(a.destination);
  var lfo=a.createOscillator();lfo.type='sine';lfo.frequency.value=0.07;
  var lg=a.createGain();lg.gain.value=0.03;lfo.connect(lg);lg.connect(gw.gain);lfo.start();
  src.start();
  try{g.gain.setTargetAtTime(0.055,a.currentTime,3.0)}catch(e){g.gain.value=0.055}
  RT.audio=a;RT.audioOn=true;RT.audioViento=gw;
 }catch(e){RT.audio=null}
}
// ruido propio: las funciones noise()/tone() del motor no son accesibles
// desde un módulo aparte, así que el ambiente trae su propio generador.
function ruido(freq,q,dur,vol,tipo,sweep){
 var a=RT.ac;if(!a||a.state!=='running'||vol<=0.002)return;
 try{
  var n=a.createBuffer(1,Math.max(1,Math.floor(a.sampleRate*dur)),a.sampleRate);
  var d=n.getChannelData(0),i;for(i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  var s=a.createBufferSource();s.buffer=n;
  var f=a.createBiquadFilter();f.type=tipo||'bandpass';f.frequency.value=freq;f.Q.value=q||1;
  if(sweep)f.frequency.exponentialRampToValueAtTime(Math.max(40,freq*sweep),a.currentTime+dur);
  var g=a.createGain();g.gain.setValueAtTime(vol,a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0008,a.currentTime+dur);
  s.connect(f);f.connect(g);g.connect(a.destination);s.start();s.stop(a.currentTime+dur+0.02);
 }catch(e){}
}
function sonarCrujido(){ruido(300,1.1,1.1,0.10,'bandpass',1.7)}
function sonarTrueno(){ruido(64,0.5,3.4,0.30,'lowpass',0.55);ruido(150,0.5,2.2,0.16,'lowpass',0.5);
 if(RT.relampago)RT.relT=1;
}

function arrancar(){
 var W=window.__w;
 if(!W||!W.WORLD||!W.camera){setTimeout(arrancar,250);return}
 if(mundoActual()!=='re')return;
 if(RT.listo)return;
 var scene=W.camera.parent;
 if(!scene||typeof THREE==='undefined'){setTimeout(arrancar,300);return}
 RT.listo=true;
 RT.grupo=new THREE.Group();scene.add(RT.grupo);
 var i;

 // lluvia fija: el mundo siempre está bajo la tormenta (setWeather es el
 // camino público del motor para fijar el clima; WX_OVR no es accesible)
 try{if(W.setWeather)W.setWeather('rain')}catch(e){}

 crearLuna();crearBruma(26);crearPolvo(220);crearHalos();crearRelampago();
 var Ls=(window.__reLetreros||[]);
 for(i=0;i<Ls.length;i++){try{cartel(Ls[i])}catch(e){}}

 // posición de salida: en la calle, mirando a la mansión
 try{var me0=W.me;me0.x=LUG.spawn[0]+.5;me0.y=PAD+1.2;me0.z=LUG.spawn[1]+.5;
  me0.yaw=0;me0.pitch=0.03;me0.vx=0;me0.vy=0;me0.vz=0}catch(e){}

 // el navegador deja el audio en pausa hasta que el jugador toca la pantalla
 function despertar(){try{if(RT.ac&&RT.ac.state!=='running')RT.ac.resume()}catch(e){}}
 ['pointerdown','touchstart','keydown','click'].forEach(function(ev){
  try{document.addEventListener(ev,despertar,true)}catch(e){}
 });

 instalarGanchos();
 try{juegoArrancar()}catch(e){}

 // El juego no corre hasta que el jugador sale del menu del mundo: antes,
 // los infectados llegaban a matarlo mientras elegia mundo.
 try{
  var m0=W.me;m0.hp=20;m0.dead=false;m0.peak=m0.y;m0.vx=0;m0.vy=0;m0.vz=0;
  if(window.drawHearts)drawHearts();
  var dn0=document.getElementById('death');if(dn0)dn0.style.display='none';
  if(J.hud)J.hud.style.display='none';if(J.btn)J.btn.style.display='none';
  if(J.msg)J.msg.style.opacity=0;J.avisoT=0;
 }catch(e){}

 var t0=performance.now();
 function paso(t){
  var dt=Math.min(0.05,(t-t0)/1000);t0=t;
  try{tick(dt,t/1000)}catch(e){}
  requestAnimationFrame(paso);
 }
 requestAnimationFrame(paso);
}

function tick(dt,t){
 var W=window.__w;if(!W||mundoActual()!=='re')return;
 var scene=W.camera&&W.camera.parent;
 var me=W.me,i;

 // niebla densa y luz baja: el mundo siempre es de noche
 if(scene&&scene.fog){
  scene.fog.near=6;scene.fog.far=62;
  try{scene.fog.color.setHex(0x0b1018)}catch(e){}
 }
 try{if(W.uLight&&W.uLight.value>0.5)W.uLight.value=0.5}catch(e){}

 // luna pegada al jugador
 if(RT.luna&&W.camera){
  var cp=W.camera.position;
  RT.luna.position.set(cp.x-90,cp.y+120,cp.z-150);
 }
 if(RT.relampago){
  if(RT.relT>0){RT.relT=Math.max(0,RT.relT-dt*3.2);
   RT.relampago.material.opacity=RT.relT*0.55;
   if(W.camera)RT.relampago.position.copy(W.camera.position)}
  else RT.relampago.material.opacity=0;
 }

 // bruma baja a la deriva
 for(i=0;i<RT.brumas.length;i++){
  var b=RT.brumas[i],u=b.userData;
  b.position.x+=u.vx*dt;b.position.z+=u.vz*dt;
  if(b.position.x<BRUMA_C.x0-20)b.position.x=BRUMA_C.x1+18;
  if(b.position.x>BRUMA_C.x1+20)b.position.x=BRUMA_C.x0-18;
  if(b.position.z<BRUMA_C.z0-20)b.position.z=BRUMA_C.z1+18;
  if(b.position.z>BRUMA_C.z1+20)b.position.z=BRUMA_C.z0-18;
  b.material.opacity=0.07+0.04*Math.sin(t*0.4+u.fase);
 }
 // polvo
 if(RT.polvo){
  var PP=RT.polvo,ps=PP.pos;
  var px=me?me.x:160,pz=me?me.z:200;
  for(i=0;i<PP.n;i++){
   ps[i*3]+=Math.sin(t*0.4+i)*dt*0.25;
   ps[i*3+1]+=Math.sin(t*0.3+i*1.3)*dt*0.12;
   ps[i*3+2]+=Math.cos(t*0.35+i*0.7)*dt*0.25;
   if(Math.abs(ps[i*3]-px)>44)ps[i*3]=px-40+Math.random()*80;
   if(Math.abs(ps[i*3+2]-pz)>44)ps[i*3+2]=pz-40+Math.random()*80;
   if(ps[i*3+1]>27||ps[i*3+1]<14.5)ps[i*3+1]=14.5+Math.random()*10;
  }
  PP.pts.geometry.attributes.position.needsUpdate=true;
 }
 // halos que parpadean como velas
 for(i=0;i<RT.halos.length;i++){
  var h=RT.halos[i];
  var f=0.72+0.28*Math.sin(t*h.vel*3.1+h.fase)+0.08*Math.sin(t*11.3+h.fase*2);
  h.sp.material.opacity=Math.max(0.25,Math.min(1,f));
  var s=h.base*(0.94+0.08*Math.sin(t*h.vel*2.3+h.fase));
  h.sp.scale.set(s,s,1);
 }

 // sonido de ambiente (arranca tras el primer toque del jugador)
 if(!RT.audioOn)audioAmbiente();
 if(RT.ac&&!RT.audioOn&&RT.ac.state!=='running'){try{RT.ac.resume()}catch(e){}}
 if(RT.audioOn){
  RT.tCreak+=dt;RT.tThunder+=dt;
  if(RT.tCreak>22+Math.random()*40){RT.tCreak=0;sonarCrujido()}
  if(RT.tThunder>RT.thunderT){RT.tThunder=0;RT.thunderT=34+Math.random()*70;sonarTrueno()}
 }

 try{
  var nmEl=document.getElementById('nm');
  var enMenu=!!(nmEl&&getComputedStyle(nmEl).display!=='none');
  if(enMenu)pausaMenu();
  else{
   if(!J.enPartida){J.enPartida=true;empezarPartida()}
   juegoTick(dt,t);
  }
 }catch(e){}
}

/* ------------------- partida: entrada, pausa y congelado ------------------
   El motor deja correr el mundo detras del menu de mundos y, al morir, su
   propia pantalla reaparece a los 2,2 s. Aqui se manda el ritmo: el juego no
   empieza hasta que el menu se cierra, la muerte congela de verdad al jugador
   y el reintento deja todo limpio.
   ------------------------------------------------------------------------ */
function pausaMenu(){
 J.enPartida=false;
 if(J.hud)J.hud.style.display='none';
 if(J.btn)J.btn.style.display='none';
 if(J.msg)J.msg.style.opacity=0;
 if(J.over)J.over.style.display='none';
 var dn=document.getElementById('death');if(dn)dn.style.display='none';
}
function empezarPartida(){
 var W=window.__w;if(!W||!W.me)return;
 if(!J.on)try{juegoArrancar()}catch(e){}
 if(J.hud)J.hud.style.display='';
 if(J.btn)J.btn.style.display='';
 reiniciar(true);
 aviso('Encuentra los 3 fusibles y devuelve la corriente al portón',4.5);
}
function congelar(){
 var W=window.__w,me=W&&W.me;if(!me)return;
 me.vx=0;me.vz=0;me.vy=0;
 if(J.estado==='perdido')me.hp=0;
 if(J.muertePos){me.x=J.muertePos.x;me.y=J.muertePos.y;me.z=J.muertePos.z}
 me.peak=me.y;
 var dn=document.getElementById('death');if(dn&&dn.style.display!=='none')dn.style.display='none';
}
function ocupadoCam(x,y,z){
 try{var W=window.__w;if(!W)return false;var t=W.get(Math.floor(x),Math.floor(y),Math.floor(z));return !(t===0)}catch(e){return false}
}
/* La camara no puede quedarse dentro de un bloque: puertas, tablones, tejados
   y techos bajos tapaban media pantalla. Se corrige justo antes de cada
   render (ver instalarGanchos), en primera y en tercera persona. */
function arreglarCamara(cam){
 var W=window.__w;if(!W)return;
 cam=cam||W.camera;var me=W.me;if(!cam||!me)return;
 var p=cam.position;
 if(!ocupadoCam(p.x,p.y,p.z))return;
 var hx=me.x,hy=me.y+1.62,hz=me.z;
 if(W.camView===0){
  // 1) techo bajo o tejado justo encima: bajar el ojo al hueco libre
  var y=Math.floor(p.y)-0.03,k=0;
  while(ocupadoCam(hx,y,hz)&&k<6&&y>me.y+0.5){y-=0.25;k++}
  if(!ocupadoCam(hx,y,hz)&&y>=me.y+0.5){cam.position.set(hx,y,hz);return}
  // 2) bloque de paso (puerta, tablon, hoja): salir por delante o por detras
  var d=new THREE.Vector3(0,0,-1);
  try{d.applyQuaternion(cam.quaternion)}catch(e){}
  var L=Math.hypot(d.x,d.z)||1,s2;
  for(k=1;k<=9;k++){
   s2=k*0.13;
   if(!ocupadoCam(p.x+d.x/L*s2,p.y,p.z+d.z/L*s2)){cam.position.set(p.x+d.x/L*s2,p.y,p.z+d.z/L*s2);return}
   if(!ocupadoCam(p.x-d.x/L*s2,p.y,p.z-d.z/L*s2)){cam.position.set(p.x-d.x/L*s2,p.y,p.z-d.z/L*s2);return}
  }
  cam.position.set(hx,Math.max(me.y+0.5,y),hz);
 }else{
  var t;
  for(t=0.9;t>=0.1;t-=0.1){
   var x=hx+(p.x-hx)*t,yy=hy+(p.y-hy)*t,z=hz+(p.z-hz)*t;
   if(!ocupadoCam(x,yy,z)){cam.position.set(x,yy,z);break}
  }
 }
}
function instalarGanchos(){
 if(window.__reGanchos)return;window.__reGanchos=true;window.__reCamFix=0;
 try{
  if(typeof THREE!=='undefined'&&THREE.Object3D&&!THREE.Object3D.prototype.updateMatrixWorld.__reCam){
   var UM=THREE.Object3D.prototype.updateMatrixWorld;
   var U2=function(force){
    if(this.isCamera){try{window.__reCamFix++;arreglarCamara(this)}catch(e){}}
    return UM.apply(this,arguments);
   };
   U2.__reCam=true;THREE.Object3D.prototype.updateMatrixWorld=U2;
  }
 }catch(e){}
}

/* ================================= JUEGO ==================================
   Resident Evil, completo y jugable:
     - Se entra, se camina y hay un objetivo: devolver la corriente al portón
       de cuarentena y salir de la zona.
     - Tres fusibles (mansión, piso superior, capilla). Con los tres se acciona
       la caja de control del portón y el portón se abre.
     - Herramientas propias del mundo en la barra, todas con función real:
       cuchillo, pistola, linterna y hierba curativa. Nada de pico, hacha ni
       pala del motor, y ninguna casilla decorativa.
     - Se puede perder: los infectados pegan y la vida llega a cero.
   Los enemigos son propios: zombi, licker, cerbero y Nemesis, dibujados con
   cajas en el módulo y movidos por actualizarBichos. Del motor no sale ni uno.
   ========================================================================= */
var J={on:false,estado:'juego',fus:0,balas:16,hierbas:2,luz:false,muertes:0,
 t:0,chequeo:0,tic:0,avisoT:0,cajaOk:false,bichos:[],proxSpawn:0,ultimoUso:0,llave:false,manoSel:-1,mano:null,ruido:-99,nid:0,
 hud:null,btn:null,msg:null,over:null,items:[],caja:null,interact:null,
 notas:0,vida:20,enPartida:false,muertePos:null,gracia:0};

var ITEM={cuchillo:40,pistola:41,linterna:42,hierba:43,llave:44,vacio:45};
// Barra propia del mundo, declarada para el motor y aplicada aqui mismo.
M.barra=M.barra||{};
M.barra.re=[
 {k:'cuchillo',n:'Cuchillo',tipo:'arma',accion:'Ataca a corta distancia: 4 de dano'},
 {k:'pistola',n:'Pistola',tipo:'arma',accion:'Dispara a lo que apunta: 9 de dano, gasta bala'},
 {k:'linterna',n:'Linterna',tipo:'luz',accion:'Enciende y apaga la luz de mano'},
 {k:'hierba',n:'Hierba curativa',tipo:'cura',accion:'Cura 8 de vida, dos usos'},
 {k:'llave',n:'Llave de la caja',tipo:'objeto',accion:'Abre la caja de control del porton'}
];
var BARRA=[40,41,42,43,44,45,45,45,45];  // 5 cosas utiles y 4 casillas vacias de verdad

var FUSIBLES=[
 {x:160.5,y:14.6,z:80.5,n:'salón de la mansión'},
 {x:160.5,y:23.6,z:52.5,n:'piso superior'},
 {x:193.5,y:14.6,z:166.5,n:'capilla del cementerio'}
];
var MUNICION=[
 {x:196.5,y:14.6,z:252.5,n:'gasolinera'},
 {x:122.5,y:14.6,z:214.5,n:'comisaría'}
];
var NOTA={x:166.5,y:14.6,z:288.5,n:'nota junto al arco de entrada'};
var LLAVE={x:122.5,y:14.6,z:208.5,n:'comisaría'};
var PUERTA={x0:154,x1:166,z:298,y0:14,y1:17};
var CAJA={x:170.5,y:15.4,z:297.6};
var SALIDA_Z=299.5;
var ZOMBIS_POS=[[160,272],[140,244],[184,228],[160,206],[122,232],[200,252],[160,150],[160,120]];

/* --------------------------------- sonido -------------------------------- */
function pitido(f,d,v,tipo){
 try{
  if(!RT.ac)return;
  var ac=RT.ac,t0=ac.currentTime;
  if(tipo==='ruido'){
   var n=ac.createBufferSource(),len=Math.floor(ac.sampleRate*d),buf=ac.createBuffer(1,len,ac.sampleRate),ch=buf.getChannelData(0),i;
   for(i=0;i<len;i++)ch[i]=(Math.random()*2-1)*(1-i/len);
   n.buffer=buf;var f2=ac.createBiquadFilter();f2.type='lowpass';f2.frequency.value=f||900;
   var g2=ac.createGain();g2.gain.value=v||0.2;
   n.connect(f2);f2.connect(g2);g2.connect(ac.destination);n.start(t0);n.stop(t0+d);
   return;
  }
  var o=ac.createOscillator(),g=ac.createGain();
  o.type='square';o.frequency.value=f;
  g.gain.value=v||0.1;
  o.connect(g);g.connect(ac.destination);
  o.frequency.setValueAtTime(f,t0);
  o.frequency.exponentialRampToValueAtTime(Math.max(40,f*0.45),t0+d);
  g.gain.setValueAtTime(v||0.1,t0);
  g.gain.exponentialRampToValueAtTime(0.0001,t0+d);
  o.start(t0);o.stop(t0+d+0.02);
 }catch(e){}
}

/* ----------------------------------- HUD --------------------------------- */
/* Deja libre la esquina inferior derecha para el boton de ataque.
   - #bJump (motor): sale de la esquina y se coloca a la izquierda del ataque.
   - #bar (motor): se recoge a la izquierda para no quedar debajo del ataque.
   - #hearts (motor): se corre 10 px para que el ultimo corazon no toque el ataque.
   Solo aplica en este mundo: crearHUD corre unicamente en re. */
function acomodarMotor(){
 if(document.getElementById('reCss'))return;
 var st=document.createElement('style');st.id='reCss';
 st.textContent=
  '#bJump{right:120px!important;bottom:calc(max(10px,env(safe-area-inset-bottom)) + 112px)!important}'+
  '#bar{left:8px!important;transform:none!important}'+
  '#bar button{width:26px!important;height:26px!important}'+
  '#hearts{left:calc(50% - 10px)!important}';
 try{document.head.appendChild(st)}catch(e){}
}

function crearHUD(){
 if(J.hud)return;
 acomodarMotor();
 var d=document.createElement('div');d.id='reHud';
 /* esquina superior izquierda, sin tocar la placa del nombre (.mcg-barra, x 142) */
 d.style.cssText='position:fixed;left:6px;top:36px;z-index:7;font:700 10px/11px system-ui,sans-serif;'+
  'color:#e9e4da;background:rgba(9,11,16,.8);border:1px solid #4a2222;border-radius:8px;'+
  'padding:3px 6px;width:134px;box-sizing:border-box;pointer-events:none;'+
  'text-shadow:1px 1px 0 #000;overflow:hidden';
 document.body.appendChild(d);J.hud=d;

 var b=document.createElement('button');b.id='reBtn';
 /* mismo rectangulo que el boton DISPARO de Fortnite: 96x96, right 4, bottom max(6,safe)+4 */
 b.style.cssText='position:fixed;left:auto;top:auto;right:4px;'+
  'bottom:calc(max(6px,env(safe-area-inset-bottom)) + 4px);width:96px;height:96px;z-index:9;'+
  'padding:0 5px;font:900 14px/1.1 system-ui,sans-serif;border:2px solid #3a1414;border-radius:50%;'+
  'background:#8c1f1f;color:#fff;box-sizing:border-box;display:flex;align-items:center;'+
  'justify-content:center;text-align:center;touch-action:manipulation;box-shadow:0 2px 8px #0005';
 b.textContent='ACCIÓN';
 b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();accion()});
 b.addEventListener('touchstart',function(e){e.preventDefault();e.stopPropagation();accion()},{passive:false});
 document.body.appendChild(b);J.btn=b;

 var m=document.createElement('div');m.id='reMsg';
 /* avisos arriba, justo debajo del marcador de objetivo (motor: top 16%) */
 m.style.cssText='position:fixed;left:50%;top:calc(16% + 42px);transform:translateX(-50%);z-index:8;'+
  'font:800 12px/15px system-ui,sans-serif;color:#fff;background:rgba(20,10,10,.9);'+
  'border:2px solid #6a2a2a;border-radius:8px;padding:5px 9px;max-width:140px;text-align:center;'+
  'opacity:0;transition:opacity .3s;pointer-events:none;text-shadow:1px 1px 0 #000';
 document.body.appendChild(m);J.msg=m;

 var o=document.createElement('div');o.id='reOver';
 o.style.cssText='position:fixed;inset:0;z-index:30;display:none;flex-direction:column;'+
  'align-items:center;justify-content:center;gap:12px;background:rgba(4,5,8,.93);'+
  'font-family:system-ui,sans-serif;color:#e9e4da;text-align:center;padding:24px';
 o.innerHTML='<div id="reOverT" style="font:900 34px/38px system-ui;letter-spacing:2px"></div>'+
  '<div id="reOverS" style="font:700 15px/21px system-ui;color:#b9b2a6;max-width:300px"></div>'+
  '<button id="reOverB" style="margin-top:8px;padding:14px 22px;font:900 16px system-ui;'+
  'border:4px solid #3a1414;border-radius:10px;background:#8c1f1f;color:#fff;touch-action:manipulation">'+
  'Jugar otra vez</button>';
 document.body.appendChild(o);J.over=o;
 o.querySelector('#reOverB').addEventListener('click',function(e){e.preventDefault();reiniciar()});
}

function aviso(txt,seg){
 if(!J.msg)return;
 J.msg.textContent=txt;J.msg.style.opacity=1;J.avisoT=seg||2.4;
}

function actualizarHUD(){
 if(!J.hud)return;
 var W=window.__w,me=W&&W.me;if(!me)return;
 var ob=J.cajaOk?'Sal del área por el portón':'Devuelve la corriente al portón';
 /* panel recogido: objetivo, fusibles, balas y hierbas de un vistazo.
    La vida ya la muestran los corazones y la barra del motor. */
 var v='<div style="color:#d8b48a;font-size:8.5px;line-height:9px;letter-spacing:.4px">RESIDENT EVIL'+
   (J.llave?' <span style="color:#e0cc7a">· llave</span>':'')+'</div>'+
  '<div style="color:#e8c07a;font-size:10px;line-height:11px;margin:0 0 1px">'+ob+'</div>'+
  '<div style="font-size:9px;line-height:11px;white-space:nowrap">Fusibles '+J.fus+'/3 · Balas '+J.balas+'</div>'+
  '<div style="font-size:9px;line-height:11px;white-space:nowrap">Hierbas '+J.hierbas+' · Abatidos '+J.muertes+'</div>';
 if(J.hud.__v!==v){J.hud.__v=v;J.hud.innerHTML=v}
}

function actualizarBoton(){
 if(!J.btn)return;
 var txt='ACCIÓN';
 if(J.interact){
  txt=J.interact.tipo==='fusible'?'RECOGER':J.interact.tipo==='caja'?'ACCIONAR':
      J.interact.tipo==='municion'?'RECOGER':J.interact.tipo==='nota'?'LEER':'USAR';
 }else{
  var W=window.__w,sel=W&&W.me?W.me.hot[W.me.slot]:0;
  txt=sel===40?'ATACAR':sel===41?'DISPARAR':sel===42?'LUZ':sel===43?'CURAR':'ACCIÓN';
 }
 if(J.btn.textContent!==txt)J.btn.textContent=txt;
 J.btn.style.background=J.interact?'#2f6a3a':'#8c1f1f';
}

/* ------------------------- barra: iconos propios ------------------------- */
function dibujarIcono(g,S,t){
 g.clearRect(0,0,S,S);
 var u=S/16,px=function(x,y,w,h,c){g.fillStyle=c;g.fillRect(x*u,y*u,w*u,h*u)};
 if(t===0||t===45)return;
 if(t===44){ // llave
  px(7,3,2,10,'#c8b25a');px(9,10,2,1,'#c8b25a');px(9,12,2,1,'#c8b25a');px(6,2,4,2,'#e0cc7a');
 }else if(t===40){ // cuchillo
  px(3,11,4,2,'#5a3a15');px(4,10,2,1,'#8a6a2a');
  px(6,10,2,1,'#d8dde4');px(8,9,2,1,'#c8ced6');px(10,8,2,1,'#eef2f7');px(12,7,1,1,'#eef2f7');
  px(6,11,1,1,'#9aa2ac');px(8,10,1,1,'#9aa2ac');px(10,9,1,1,'#9aa2ac');
 }else if(t===41){ // pistola
  px(4,6,9,2,'#3a3f46');px(4,8,4,1,'#2a2e34');px(4,9,2,3,'#24272c');
  px(12,7,2,1,'#2a2e34');px(5,5,1,1,'#7a828c');px(11,5,1,1,'#7a828c');
  px(4,8,9,1,'#4a5058');
 }else if(t===42){ // linterna
  px(3,7,6,3,'#4a4f57');px(9,6,3,5,'#8a9099');px(12,7,2,3,'#fff2b0');
  px(14,6,1,5,'#ffe07a');px(3,7,6,1,'#6a707a');
 }else if(t===43){ // hierba curativa
  px(7,9,2,5,'#2f6a34');
  px(4,5,4,4,'#3f9a48');px(9,4,4,5,'#4fae58');px(6,3,3,3,'#3f9a48');
  px(5,6,1,1,'#7fd48a');px(10,5,1,1,'#7fd48a');
 }
}

function vigilarBarra(){
 var bar=document.getElementById('bar');if(!bar)return;
 var pintar=function(){
  for(var i=0;i<9;i++){
   var b=bar.children[i];if(!b)continue;
   var ds=b.querySelectorAll('div'),k;
   for(k=0;k<ds.length;k++)ds[k].parentNode.removeChild(ds[k]);
   b.style.opacity=1;
   if(BARRA[i]<40)continue;                 // los bloques llevan el icono del motor
   var cv=b.querySelector('canvas');if(!cv)continue;
   var g=cv.getContext('2d');if(!g)continue;
   dibujarIcono(g,cv.width,BARRA[i]);
  }
 };
 pintar();
 try{
  var mo=new MutationObserver(function(){pintar()});
  mo.observe(bar,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
 }catch(e){}
}

/* ------------------------- objetos del mundo 3D ------------------------- */
function halo(tex,color,esc){
 var s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,color:color,transparent:true,
  opacity:.85,depthWrite:false,blending:THREE.AdditiveBlending}));
 s.scale.set(esc,esc,1);return s;
}
function crearObjetos(){
 var W=window.__w,scene=W&&W.camera&&W.camera.parent;
 if(!scene||typeof THREE==='undefined')return;
 var tex=null;try{tex=texturaHalo()}catch(e){}
 var caja=function(x,y,z,col,esc){
  var g=new THREE.Mesh(new THREE.BoxGeometry(esc,esc,esc),
   new THREE.MeshBasicMaterial({color:col}));
  g.position.set(x,y,z);scene.add(g);
  if(tex){var h=halo(tex,col,esc*2.4);h.material.opacity=.45;h.position.set(x,y,z);scene.add(h);g.userData.h=h}
  return g;
 };
 var i,o;
 for(i=0;i<FUSIBLES.length;i++){
  o=caja(FUSIBLES[i].x,FUSIBLES[i].y,FUSIBLES[i].z,0x8fd8ff,.34);
  FUSIBLES[i].obj=o;
 }
 for(i=0;i<MUNICION.length;i++){
  o=caja(MUNICION[i].x,MUNICION[i].y,MUNICION[i].z,0xffc247,.3);
  MUNICION[i].obj=o;
 }
 o=caja(NOTA.x,NOTA.y,NOTA.z,0xf2ecd8,.26);NOTA.obj=o;
 o=caja(LLAVE.x,LLAVE.y,LLAVE.z,0xe0cc7a,.3);LLAVE.obj=o;
 J.caja=caja(CAJA.x,CAJA.y,CAJA.z,0xff3a2a,.62);
 try{J.caja.scale.set(0.5,1.5,0.3)}catch(e){}
}

function ocultar(o){if(!o)return;o.visible=false;if(o.userData&&o.userData.h)o.userData.h.visible=false}
function mostrar(o){if(!o)return;o.visible=true;if(o.userData&&o.userData.h)o.userData.h.visible=true}

/* -------------------------- mano en primera persona ----------------------
   El motor pinta un cubo de 0,2 delante de la camara (index.html, setHand).
   Aqui se oculta y se dibuja el objeto que llevas en la mano.
   ---------------------------------------------------------------------- */
function ocultarManoMotor(){
 var cam=window.__w&&window.__w.camera,i;
 if(!cam)return;
 // El motor cuelga su cubo de la camara y lo vuelve a mostrar cada frame
 // (index.html: hand.visible=(camView===0)), asi que se apaga por escala y
 // opacidad, que nadie reescribe.
 for(i=0;i<cam.children.length;i++){
  var c=cam.children[i];
  try{
   if(c&&c.isMesh){
    c.scale.set(0.0001,0.0001,0.0001);
    if(c.material){c.material.transparent=true;c.material.opacity=0}
   }
  }catch(e){}
 }
}
function crearMano(){
 var cam=window.__w&&window.__w.camera;
 if(!cam||typeof THREE==='undefined'||J.mano)return;
 var g=new THREE.Group();
 colocarMano(cam,g);
 cam.add(g);J.mano=g;
}
/* La camara del motor es 75 grados verticales: en vertical (telefono) el
   ancho visible es la mitad que el alto, asi que la mano se coloca segun la
   relacion de aspecto para que no se salga de la pantalla. */
function colocarMano(cam,g){
 var z=0.62,fov=(cam.fov||75)*Math.PI/360,hh=z*Math.tan(fov),hw=hh*(cam.aspect||1);
 g.position.set(hw*0.62,-hh*0.42,-z);
 g.rotation.set(0.08,0.85,0);
 g.scale.setScalar(0.42);
}
function pintarMano(){
 var W=window.__w,me=W&&W.me;
 if(!me||!J.mano)return;
 var sel=me.hot[me.slot];
 if(J.manoSel===sel)return;
 J.manoSel=sel;
 var g=J.mano,i;
 while(g.children.length)g.remove(g.children[0]);
 var caja=function(w,h,d,col,x,y,z,rx){
  var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:col}));
  m.position.set(x,y,z);if(rx)m.rotation.x=rx;g.add(m);return m;
 };
 var PIEL=0x9a7458;
 if(sel===40){ // cuchillo
  caja(.045,.055,.26,0xc2cad3,0,.01,-.10);
  caja(.07,.075,.13,0x53341b,0,0,.06);
  caja(.09,.09,.10,PIEL,0,-.025,.09);
 }else if(sel===41){ // pistola
  caja(.085,.07,.24,0x8e97a1,0,.035,-.06);
  caja(.035,.035,.05,0x5a626b,0,.035,-.20);
  caja(.07,.13,.07,0x24272c,0,-.09,.02,-0.18);
  caja(.105,.10,.11,PIEL,0,-.10,.035);
 }else if(sel===42){ // linterna
  caja(.085,.085,.22,0x6d747c,0,0,-.02);
  caja(.105,.105,.05,0xfff3b8,0,0,-.15);
  caja(.09,.09,.10,PIEL,0,-.02,.04);
 }else if(sel===43){ // hierba
  caja(.09,.10,.15,0x3f9a48,0,.01,-.03);
  caja(.05,.05,.10,0x2f6a34,0,.07,-.06);
  caja(.09,.09,.10,PIEL,0,-.03,.03);
 }else if(sel===44){ // llave
  caja(.035,.16,.035,0xc8b25a,0,.02,-.01);
  caja(.10,.045,.035,0xc8b25a,.02,-.08,-.01);
  caja(.09,.09,.10,PIEL,0,-.02,.05);
 }
}

/* ------------------------------- arranque ------------------------------- */
function juegoArrancar(){
 var W=window.__w;if(!W||!W.TYPES)return;
 if(J.on)return;
 var T=W.TYPES;
 var AV=[0.62,0.66,0.72];
 T[40]={n:'Cuchillo',tool:'knife',dur:1,icon:0,hard:1,opaque:true,avg:AV};
 T[41]={n:'Pistola',tool:'pistol',dur:1,icon:0,hard:1,opaque:true,avg:AV};
 T[42]={n:'Linterna',tool:'lamp',dur:1,icon:0,hard:1,opaque:true,avg:AV};
 T[43]={n:'Hierba curativa',tool:'herb',dur:1,icon:0,hard:1,opaque:true,avg:[0.35,0.62,0.38]};
 T[44]={n:'Llave de la caja',tool:'key',dur:1,icon:0,hard:1,opaque:true,avg:[0.7,0.62,0.35]};
 T[45]={n:'Vacío',tool:'empty',dur:1,icon:0,hard:1,opaque:true,avg:[0,0,0]};
 var me=W.me,i;
 for(i=0;i<9;i++){me.hot[i]=BARRA[i];me.dur[i]=BARRA[i]?1:0}
 me.slot=0;
 J.on=true;
 instalarNoche();
 crearHUD();vigilarBarra();crearObjetos();ocultarManoMotor();crearMano();instalarDron();
 try{W.refreshBar()}catch(e){}
 aviso('Encuentra los 3 fusibles y devuelve la corriente al portón',4.5);
 setTimeout(function(){try{W.refreshBar()}catch(e){}},400);
 setTimeout(function(){try{W.refreshBar()}catch(e){}},1500);
}

/* ------------------------------- combate -------------------------------- */
function camDir(){
 var W=window.__w,v=new THREE.Vector3();
 try{W.camera.getWorldDirection(v)}catch(e){}
 return v;
}
function bichoApun(maxD,cosMin){
 var W=window.__w,o=W.camera.position,d=camDir(),i,mejor=null,mejorC=cosMin;
 for(i=0;i<J.bichos.length;i++){
  var m=J.bichos[i];if(!m||m.hp<=0)continue;
  var vx=m.x-o.x,vy=(m.y+0.9)-o.y,vz=m.z-o.z,L=Math.sqrt(vx*vx+vy*vy+vz*vz);
  if(L<0.3||L>maxD)continue;
  var c=(vx*d.x+vy*d.y+vz*d.z)/L;
  if(c<mejorC)continue;
  try{if(!W.losClear(o.x,o.y,o.z,m.x,m.y+1,m.z))continue}catch(e){}
  mejorC=c;mejor=m;
 }
 return mejor;
}
function herir(m,d){
 if(!m||m.hp<=0)return 0;
 var E=ENEM[m.tipo]||{},dmg=Math.max(1,Math.round(d-(E.armor||0)));
 m.hp-=dmg;m.flash=.22;
 var W=window.__w,me=W.me;
 var dx=m.x-me.x,dz=m.z-me.z,l=Math.hypot(dx,dz)||1;
 m.kx=dx/l*1.2;m.kz=dz/l*1.2;
 if(m.hp<=0)matarBicho(m);
 return dmg;
}
function bichoCerca(maxD){
 var W=window.__w,me=W.me,i,mejor=null,mejorD=maxD;
 for(i=0;i<J.bichos.length;i++){
  var m=J.bichos[i];if(!m||m.hp<=0)continue;
  var d=Math.hypot(m.x-me.x,m.z-me.z);
  if(d<mejorD&&Math.abs(m.y-me.y)<2.6){mejorD=d;mejor=m}
 }
 return mejor;
}
function cuchillo(){
 var m=bichoApun(3.2,0.5)||bichoCerca(2.4);
 pitido(300,.08,.12,'ruido');
 if(!m){aviso('El cuchillo corta el aire');return 'aire'}
 var d=herir(m,6);
 return 'golpe:'+(m.hp>0?m.hp:0);
}
function pistola(){
 if(J.balas<=0){pitido(120,.06,.08);aviso('Sin balas. Usa el cuchillo');return 'sinbalas'}
 J.balas--;
 J.ruido=J.t;
 pitido(1400,.16,.3,'ruido');pitido(220,.12,.18);
 var m=bichoApun(34,0.972);
 if(m){herir(m,12);return 'impacto'}
 aviso('Fallo');
 return 'fallo';
}
function hierba(){
 var W=window.__w,me=W.me;
 if(J.hierbas<=0){aviso('No te quedan hierbas');return 'sinhierbas'}
 if(me.hp>=19.5){aviso('Estás entero');return 'lleno'}
 J.hierbas--;
 me.hp=Math.min(19.9,me.hp+8);
 pitido(520,.18,.14);pitido(780,.14,.1);
 aviso('Hierba curativa: +8 de vida');
 return 'curado';
}
function linterna(){
 J.luz=!J.luz;
 pitido(J.luz?720:300,.08,.12);
 aviso(J.luz?'Linterna encendida':'Linterna apagada');
 return 'luz:'+J.luz;
}

/* ----------------------------- interacciones ---------------------------- */
function buscarInteract(){
 var W=window.__w,me=W.me,i,o;
 var d=function(x,z){return Math.hypot(x-me.x,z-me.z)};
 for(i=0;i<FUSIBLES.length;i++){o=FUSIBLES[i];
  if(o.tomado)continue;
  if(d(o.x,o.z)<2.8&&Math.abs(me.y-o.y)<3)return {tipo:'fusible',i:i,o:o,n:o.n}}
 for(i=0;i<MUNICION.length;i++){o=MUNICION[i];
  if(o.tomado)continue;
  if(d(o.x,o.z)<2.8&&Math.abs(me.y-o.y)<3)return {tipo:'municion',i:i,o:o,n:o.n}}
 if(!LLAVE.tomado&&d(LLAVE.x,LLAVE.z)<2.8&&Math.abs(me.y-LLAVE.y)<3)return {tipo:'llave',o:LLAVE,n:LLAVE.n};
 if(!NOTA.tomado&&d(NOTA.x,NOTA.z)<2.8&&Math.abs(me.y-NOTA.y)<3)return {tipo:'nota',o:NOTA,n:NOTA.n};
 if(!J.cajaOk&&d(CAJA.x,CAJA.z)<3.2&&Math.abs(me.y-CAJA.y)<3)return {tipo:'caja',n:'caja de control'};
 return null;
}

function accion(){
 var W=window.__w;
 if(!W||!J.on||J.estado!=='juego')return 'no';
 var ahora=performance.now();
 if(ahora-J.ultimoUso<250)return 'espera';
 J.ultimoUso=ahora;
 var it=J.interact;
 if(it){
  if(it.tipo==='fusible'){
   it.o.tomado=true;ocultar(it.o.obj);J.fus++;
   pitido(880,.14,.16);pitido(1180,.12,.1);
   aviso('Fusible '+J.fus+'/3 · '+it.n);
   return 'fusible:'+J.fus;
  }
  if(it.tipo==='municion'){
   it.o.tomado=true;ocultar(it.o.obj);J.balas+=6;
   pitido(660,.12,.14);
   aviso('Caja de munición: +6 balas');
   return 'municion:'+J.balas;
  }
  if(it.tipo==='nota'){
   NOTA.tomado=true;J.notas++;
   aviso('Nota: "La corriente del portón está cortada. Tres fusibles: el salón, el piso de arriba y la capilla del cementerio. Sin luz no se sale."',7);
   pitido(420,.1,.1);
   try{
    var W2=window.__w;
    W2.addMark(FUSIBLES[0].x,FUSIBLES[0].z);
    W2.addMark(FUSIBLES[1].x,FUSIBLES[1].z);
    W2.addMark(FUSIBLES[2].x,FUSIBLES[2].z);
   }catch(e){}
   return 'nota';
  }
  if(it.tipo==='llave'){
   it.o.tomado=true;ocultar(it.o.obj);J.llave=true;
   pitido(760,.12,.14);aviso('Llave de la caja de control · '+it.n);
   return 'llave';
  }
  if(it.tipo==='caja'){
   if(!J.llave){pitido(180,.16,.16);aviso('La caja está cerrada con llave');return 'cerrada'}
   if(J.fus<3){pitido(180,.16,.16);aviso('Faltan fusibles: '+J.fus+'/3');return 'faltan'}
   J.cajaOk=true;
   abrirPorton();
   pitido(520,.2,.18);setTimeout(function(){pitido(700,.2,.18)},140);
   aviso('Corriente restablecida. El portón está abierto: sal del área',5);
   return 'caja';
  }
 }
 var sel=W.me.hot[W.me.slot];
 if(sel===40)return cuchillo();
 if(sel===41)return pistola();
 if(sel===42)return linterna();
 if(sel===43)return hierba();
 aviso('Elige una herramienta en la barra');
 return 'nada';
}

function abrirPorton(){
 var W=window.__w,x,y;
 for(x=PUERTA.x0;x<=PUERTA.x1;x++)for(y=PUERTA.y0;y<=PUERTA.y1;y++){
  try{W.setBlock(x,y,PUERTA.z,0)}catch(e){}
 }
 try{if(J.caja)J.caja.material.color.setHex(0x54ff6a)}catch(e){}
}

/* --------------------------- enemigos propios ---------------------------
   Ni un solo bicho del motor: los zombis, lickers, cerberos y Nemesis se
   dibujan aqui con cajas y se mueven con la logica de actualizarBichos.
   ---------------------------------------------------------------------- */
var ENEM={
 zombi:{hp:24,vel:1.6,dmg:3,alc:1.7,esp:1.5,n:'Zombi'},
 licker:{hp:18,vel:3.4,dmg:6,alc:7.0,esp:2.6,n:'Licker'},
 cerbero:{hp:12,vel:5.2,dmg:4,alc:1.9,esp:1.2,n:'Cerbero'},
 nemesis:{hp:130,vel:2.2,dmg:8,alc:2.6,esp:1.8,n:'Nemesis',armor:3}
};
var LICKER_POS=[[160,84],[160,56],[178,160]];
var CERBERO_POS=[[146,238],[176,214],[160,282]];
var NEMESIS_POS=[[160,118]];

function cajaM(g,w,h,d,col,x,y,z,rx){
 var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:col}));
 m.position.set(x,y,z);if(rx)m.rotation.x=rx;g.add(m);return m;
}
function mallaBicho(tipo){
 var g=new THREE.Group(),m;
 var caja=function(w,h,d,col,x,y,z,rx,rz){
  var b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:col}));
  b.position.set(x,y,z);
  if(rx)b.rotation.x=rx;if(rz)b.rotation.z=rz;
  g.add(b);return b;
 };
 if(tipo==='zombi'){
  // humanoide encorvado, brazos colgando, ropa rota
  caja(.17,.7,.19,0x4a4a3e,-.14,.35,0);            // piernas
  caja(.17,.7,.19,0x4a4a3e,.14,.35,.06);
  caja(.5,.56,.28,0x3c4650,0,.98,.02,.26);          // tronco encorvado
  caja(.56,.18,.32,0x2f3841,0,1.18,-.02,.26);       // hombros
  caja(.3,.3,.3,0x8d9066,0,1.36,-.16,.34);          // cabeza caida
  caja(.12,.62,.12,0x8d9066,-.32,1.0,-.1,.42);      // brazos colgando
  caja(.12,.62,.12,0x8d9066,.32,1.0,-.1,.42);
  caja(.14,.14,.14,0x8d9066,-.32,.66,-.24);         // manos
  caja(.14,.14,.14,0x8d9066,.32,.66,-.24);
  caja(.3,.22,.06,0x2f3841,.05,.78,-.15,0);         // jiron de camisa
  caja(.18,.14,.05,0x6f2a22,-.12,1.06,-.15);        // mancha
 }else if(tipo==='licker'){
  // cuerpo bajo, sin ojos, lengua larga y garras delanteras
  caja(.95,.28,.5,0x9c3a33,0,.45,0);                // cuerpo pegado al suelo
  caja(.5,.2,.34,0x6d2622,0,.62,.1);                // lomo
  caja(.42,.3,.4,0xa8473d,0,.5,-.42);               // cabeza sin ojos
  caja(.3,.1,.26,0xe8a39a,0,.68,-.44);              // cerebro al aire
  caja(.32,.1,.12,0x4a1512,0,.42,-.62);             // boca abierta
  caja(.1,.1,.55,0x6d2622,-.32,.44,-.3);            // brazos
  caja(.1,.1,.55,0x6d2622,.32,.44,-.3);
  caja(.05,.05,.2,0xd8d0c0,-.32,.36,-.62,.5);       // garras
  caja(.05,.05,.2,0xd8d0c0,-.22,.34,-.62,.5);
  caja(.05,.05,.2,0xd8d0c0,.32,.36,-.62,.5);
  caja(.05,.05,.2,0xd8d0c0,.22,.34,-.62,.5);
  caja(.12,.5,.12,0x6d2622,-.28,.24,.16);           // patas
  caja(.12,.5,.12,0x6d2622,.28,.24,.16);
  g.userData.lengua=caja(.07,.07,1.1,0xff8f88,0,.4,-1.1);
 }else if(tipo==='cerbero'){
  // perro: cuatro patas, lomo bajo, mandibula abierta
  caja(.9,.3,.36,0x60676e,0,.62,0);                 // lomo
  caja(.24,.22,.3,0x6a7178,0,.64,-.42);             // cuello
  caja(.28,.24,.34,0x6a7178,0,.64,-.62);            // cabeza
  caja(.26,.1,.3,0x5f666c,0,.74,-.78,-.22);         // mandibula arriba
  caja(.24,.09,.28,0x4e5359,0,.54,-.76,.3);         // mandibula abajo
  caja(.2,.06,.1,0x8c2a26,0,.63,-.8);               // boca
  caja(.05,.05,.05,0xe6e2d4,-.07,.7,-.88);          // colmillos
  caja(.05,.05,.05,0xe6e2d4,.07,.7,-.88);
  caja(.08,.09,.06,0x3a3f44,-.12,.8,-.58);          // orejas
  caja(.08,.09,.06,0x3a3f44,.12,.8,-.58);
  caja(.07,.07,.07,0xff3b2a,-.09,.68,-.76);         // ojos
  caja(.07,.07,.07,0xff3b2a,.09,.68,-.76);
  caja(.11,.55,.11,0x3a3f44,-.3,.28,-.26);          // cuatro patas
  caja(.11,.55,.11,0x3a3f44,.3,.28,-.26);
  caja(.11,.55,.11,0x3a3f44,-.3,.28,.3);
  caja(.11,.55,.11,0x3a3f44,.3,.28,.3);
  caja(.13,.09,.13,0x2b2f33,-.3,.06,-.26);          // patas
  caja(.13,.09,.13,0x2b2f33,.3,.06,-.26);
  caja(.13,.09,.13,0x2b2f33,-.3,.06,.3);
  caja(.13,.09,.13,0x2b2f33,.3,.06,.3);
  caja(.07,.07,.42,0x3a3f44,0,.72,.46,.5);          // cola
 }else if(tipo==='nemesis'){
  // el perseguidor: mas alto y ancho que el jugador, abrigo largo, botas y
  // un brazo desproporcionado
  caja(.3,.34,.32,0x14160f,-.24,.17,0);             // botas
  caja(.3,.34,.32,0x14160f,.24,.17,0);
  caja(.26,.5,.26,0x23281f,-.22,.6,0);              // piernas
  caja(.26,.5,.26,0x23281f,.22,.6,0);
  caja(.92,.78,.56,0x33392b,0,1.16,0);              // abrigo hasta la rodilla
  caja(.98,.72,.52,0x3d4536,0,1.72,0);              // tronco
  caja(1.12,.2,.58,0x33392b,0,2.08,0);              // hombros anchos
  caja(.34,.36,.34,0x6b6f52,0,2.36,-.04);           // cabeza
  caja(.06,.07,.07,0xff2a1a,-.09,2.4,-.2);          // ojos
  caja(.06,.07,.07,0xff2a1a,.09,2.4,-.2);
  caja(.24,.86,.24,0x33392b,-.66,1.6,0);            // brazo normal
  caja(.26,.26,.26,0x6b6f52,-.66,1.12,0);           // mano
  caja(.4,.4,.4,0x3d4536,.66,1.94,0);               // brazo monstruoso
  caja(.36,.36,.36,0x6b6f52,.7,1.5,-.06);
  caja(.3,.3,.3,0x6b6f52,.74,1.08,-.12);            // puno enorme
  caja(.16,.5,.16,0x6b6f52,.74,.72,-.16);           // tentaculo colgando
 }
 return g;
}
function escena(){
 var W=window.__w;
 try{return W.camera.parent}catch(e){return null}
}
function crearBicho(tipo,x,z){
 var W=window.__w,E=ENEM[tipo],sc=escena();
 if(!W||!E||!sc||typeof THREE==='undefined')return null;
 var g=mallaBicho(tipo);
 var y0=PAD+1;
 g.position.set(x,y0,z);
 sc.add(g);
 var m={id:'re'+(++J.nid),tipo:tipo,x:x,y:y0,z:z,hp:E.hp,hpMax:E.hp,atk:0.8,g:g,yaw:0,
  estado:'suelo',flash:0,fase:Math.random()*6.28,tongue:0,kx:0,kz:0};
 if(tipo==='licker'){m.estado='techo';m.y=PAD+4.2;g.position.y=m.y}
 J.bichos.push(m);
 return m;
}
function matarBicho(m){
 J.muertes++;
 var i=J.bichos.indexOf(m);if(i>=0)J.bichos.splice(i,1);
 try{m.g.parent.remove(m.g)}catch(e){}
 pitido(90,.4,.2,'ruido');
}
function limpiarBichos(){
 var i,n=J.bichos.length;
 for(i=0;i<J.bichos.length;i++){try{J.bichos[i].g.parent.remove(J.bichos[i].g)}catch(e){}}
 J.bichos=[];return n;
}
function contarBichos(){
 var c={zombi:0,licker:0,cerbero:0,nemesis:0},i;
 for(i=0;i<J.bichos.length;i++){var t=J.bichos[i].tipo;if(c[t]!=null)c[t]++}
 return c;
}
function pasoBicho(m,dx,dz,vel,dt){
 var L=Math.hypot(dx,dz)||1,px=dx/L*vel*dt,pz=dz/L*vel*dt;
 var nx=m.x+px,nz=m.z+pz,y=m.y;
 var alto=(m.tipo==='nemesis')?3:2;
 var libreA=function(x,z){
  for(var k=0;k<alto;k++)if(solido(x,y+k,z))return false;
  return true;
 };
 if(libreA(nx,nz)){m.x=nx;m.z=nz;return true}
 if(libreA(nx,m.z)){m.x=nx;return true}
 if(libreA(m.x,nz)){m.z=nz;return true}
 return false;
}
function atacar(m,E,me,dist){
 if(m.atk>0)return false;
 if(m.distraido>0)return false;
 if(dist>E.alc||Math.abs(me.y-m.y)>2.8)return false;
 try{if(!window.__w.losClear(m.x,m.y+1,m.z,me.x,me.y+1,me.z))return false}catch(e){}
 m.atk=E.esp;
 m.pegaT=J.t;
 try{window.__w.hurt(E.dmg)}catch(e){}
 pitido(m.tipo==='nemesis'?80:m.tipo==='licker'?300:130,.18,.22,'ruido');
 return true;
}
function actualizarBichos(dt){
 var W=window.__w,me=W&&W.me;
 if(!me||J.estado!=='juego'||!J.bichos.length)return;
 var i,m,E,dx,dz,dist;
 for(i=J.bichos.length-1;i>=0;i--){
  m=J.bichos[i];E=ENEM[m.tipo];
  dx=me.x-m.x;dz=me.z-m.z;dist=Math.hypot(dx,dz);
  m.atk-=dt;m.flash=Math.max(0,m.flash-dt);m.tongue=Math.max(0,m.tongue-dt);
  if(m.distraido>0)m.distraido-=dt;
  if(m.kx||m.kz){m.x+=m.kx*dt;m.z+=m.kz*dt;m.kx*=0.82;m.kz*=0.82;if(Math.abs(m.kx)<0.02)m.kx=0;if(Math.abs(m.kz)<0.02)m.kz=0}
  if(m.tipo==='zombi'){
   if(dist<30&&!me.dead){
    m.yaw=Math.atan2(dx,dz);
    pasoBicho(m,dx,dz,E.vel*(dist>14?0.7:1),dt);
    atacar(m,E,me,dist);
   }
  }else if(m.tipo==='licker'){
   var despierto=dist<16||(J.t-J.ruido)<6;
   if(m.estado==='techo'){
    m.y+=(PAD+4.2-m.y)*Math.min(1,dt*3);
    if(despierto&&!me.dead){
     m.yaw=Math.atan2(dx,dz);
     pasoBicho(m,dx,dz,E.vel*1.25,dt);
     if(dist<7.5)m.estado='suelo';
    }
   }else{
    m.y+=(PAD+1-m.y)*Math.min(1,dt*6);
    if(despierto&&!me.dead){
     m.yaw=Math.atan2(dx,dz);
     pasoBicho(m,dx,dz,E.vel,dt);
     if(dist>13)m.estado='techo';
    }
   }
   if(m.estado==='suelo'&&despierto&&atacar(m,E,me,dist)){m.tongue=.45}
  }else if(m.tipo==='cerbero'){
   if(dist<36&&!me.dead){
    m.yaw=Math.atan2(dx,dz);
    pasoBicho(m,dx,dz,E.vel*(dist<9?1.5:1),dt);
    atacar(m,E,me,dist);
   }
  }else if(m.tipo==='nemesis'){
   if(!me.dead){
    m.yaw=Math.atan2(dx,dz);
    pasoBicho(m,dx,dz,E.vel*(dist>10?1.25:1),dt);
    atacar(m,E,me,dist);
    if(m.atk<=0){   // tambien levanta a los supervivientes que pilla
     try{
      var bs=window.__w.bots,j2;
      for(j2=0;j2<bs.length;j2++){
       var bb=bs[j2];
       if(Math.hypot(bb.x-m.x,bb.z-m.z)<2.4){
        window.__w.golpearJugador(bb.id,E.dmg);
        m.atk=E.esp;
        pitido(80,.2,.22,'ruido');
        break;
       }
      }
     }catch(e){}
    }
   }
  }
  m.fase+=dt*(m.tipo==='cerbero'?16:m.tipo==='licker'?9:6);
  m.g.position.set(m.x,m.y+Math.abs(Math.sin(m.fase))*0.05,m.z);
  m.g.rotation.y=m.yaw+Math.PI;   // las cajas miran a -z: giro medio vuelta
  if(m.tipo==='licker'&&m.g.userData.lengua){
   var L=m.g.userData.lengua;
   L.visible=m.tongue>0;
   if(L.visible)L.scale.z=1+6*(m.tongue/0.45);
  }
  try{
   var j,cs=m.g.children;
   for(j=0;j<cs.length;j++){
    var mt=cs[j].material;if(!mt)continue;
    if(!mt.userData.base)mt.userData.base=mt.color.getHex();
    if(m.flash>0)mt.color.setHex(0xff4030);
    else if(mt.color.getHex()===0xff4030)mt.color.setHex(mt.userData.base);
   }
  }catch(e){}
 }
}
function sitioLibre(x,z,minD){
 var W=window.__w,me=W.me;
 if(Math.hypot(x-me.x,z-me.z)<(minD||14))return false;
 if(!(solido(x,PAD,z)&&libre(x,PAD+1,z)&&libre(x,PAD+2,z)))return false;
 return true;
}
function sinMobsMotor(){
 var W=window.__w,n=0,i;
 try{
  if(!W||!W.mobs)return 0;
  for(i=W.mobs.length-1;i>=0;i--){
   try{W.mobs[i].g.parent.remove(W.mobs[i].g)}catch(e){}
   W.mobs.splice(i,1);n++;
  }
 }catch(e){}
 return n;
}
function poblar(){
 var W=window.__w,me=W&&W.me,i,c=contarBichos();
 if(!me)return;
 if(J.t-J.proxSpawn<3)return;
 J.proxSpawn=J.t;
 // zombis comunes, repartidos por calles y mansion (con margen al entrar)
 if(c.zombi<5){
  var minD=J.t<J.gracia?24:15;
  var cand=null;
  for(i=0;i<ZOMBIS_POS.length;i++){
   var p=ZOMBIS_POS[i];
   if(sitioLibre(p[0],p[1],minD)){cand=p;break}
  }
  if(!cand){
   for(i=0;i<30;i++){
    var a=Math.random()*6.283,r=(J.t<J.gracia?26:18)+Math.random()*24;
    var x=Math.round(me.x+Math.cos(a)*r),z=Math.round(me.z+Math.sin(a)*r);
    if(x<40||x>280||z<115||z>294)continue;
    if(sitioLibre(x,z,minD)){cand=[x,z];break}
   }
  }
  if(cand)crearBicho('zombi',cand[0],cand[1]);
 }
 // licker: dos como mucho, dentro de la mansion
 if(c.licker<2&&Math.random()<0.6){
  for(i=0;i<LICKER_POS.length;i++){
   var q=LICKER_POS[i];
   if(sitioLibre(q[0],q[1],12)){crearBicho('licker',q[0],q[1]);break}
  }
 }
 // cerbero: una jauria de tres
 if(c.cerbero===0&&J.t>20&&Math.random()<0.5){
  for(i=0;i<3;i++){
   var q2=CERBERO_POS[i];
   if(sitioLibre(q2[0],q2[1],12))crearBicho('cerbero',q2[0],q2[1]);
  }
 }
 // Nemesis: uno, y sale cuando ya has tocado un fusible
 if(c.nemesis===0&&J.fus>=1){
  for(i=0;i<NEMESIS_POS.length;i++){
   var q3=NEMESIS_POS[i];
   if(sitioLibre(q3[0],q3[1],10)){crearBicho('nemesis',q3[0],q3[1]);aviso('Algo grande te sigue. No corre: no para.',5);break}
  }
 }
}

function cronometro(){
 var s=Math.floor(J.t),m=Math.floor(s/60);
 s=s%60;
 return m+':'+(s<10?'0':'')+s;
}
function terminar(titulo,texto,boton){
 if(!J.over)return;
 J.over.style.display='flex';
 J.over.querySelector('#reOverT').textContent=titulo;
 J.over.querySelector('#reOverS').innerHTML=texto;
 J.over.querySelector('#reOverB').textContent=boton;
}
function ganar(){
 if(J.estado!=='juego')return;
 var W=window.__w,me=W&&W.me;
 if(me){J.muertePos={x:me.x,y:me.y,z:me.z};me.vx=0;me.vy=0;me.vz=0;me.dead=false;}
 J.estado='ganado';
 var dn=document.getElementById('death');if(dn)dn.style.display='none';
 J.over.querySelector('#reOverT').style.color='#8fe0a0';
 terminar('ESCAPASTE',
  'Saliste de la zona en cuarentena en '+cronometro()+'.<br>Infectados abatidos: '+J.muertes+
  '.<br>Fusibles: 3/3.','Jugar otra vez');
 pitido(600,.2,.2);setTimeout(function(){pitido(900,.3,.2)},200);
}
function perder(){
 if(J.estado!=='juego')return;
 var W=window.__w,me=W&&W.me;
 if(me){J.muertePos={x:me.x,y:me.y,z:me.z};me.vx=0;me.vy=0;me.vz=0;me.hp=0;me.dead=false;me.peak=me.y;}
 J.estado='perdido';
 var dn=document.getElementById('death');if(dn)dn.style.display='none';
 J.over.querySelector('#reOverT').style.color='#e05a4a';
 terminar('HAS MUERTO','Los infectados te alcanzaron.<br>Infectados abatidos: '+J.muertes+
  '.<br>Fusibles: '+J.fus+'/3.','Reintentar');
 pitido(120,.7,.3,'ruido');
}
function reiniciar(silencioso){
 var W=window.__w,me=W.me,i,x,y;
 J.estado='juego';J.fus=0;J.balas=16;J.hierbas=2;J.muertes=0;J.luz=false;
 J.t=0;J.cajaOk=false;J.proxSpawn=0;J.ultimoUso=0;J.chequeo=0;J.tic=0;J.avisoT=0;
 J.muertePos=null;J.interact=null;J.ruido=-99;J.llave=false;J.gracia=8;
 J.manoSel=-1;SUP.aviso={};
 DRON.balas=12;DRON.ultimo=0;DRON.recT=0;DRON.tiros=0;DRON.aciertos=0;
 if(J.over)J.over.style.display='none';
 var dn0=document.getElementById('death');if(dn0)dn0.style.display='none';
 for(x=PUERTA.x0;x<=PUERTA.x1;x++)for(y=PUERTA.y0;y<=PUERTA.y1;y++){
  try{W.setBlock(x,y,PUERTA.z,25)}catch(e){}
 }
 try{if(J.caja)J.caja.material.color.setHex(0xff3a2a)}catch(e){}
 for(i=0;i<FUSIBLES.length;i++){FUSIBLES[i].tomado=false;mostrar(FUSIBLES[i].obj)}
 for(i=0;i<MUNICION.length;i++){MUNICION[i].tomado=false;mostrar(MUNICION[i].obj)}
 NOTA.tomado=false;mostrar(NOTA.obj);
 LLAVE.tomado=false;mostrar(LLAVE.obj);
 limpiarBichos();
 try{
  me.x=LUG.spawn[0]+.5;me.y=PAD+1.2;me.z=LUG.spawn[1]+.5;
  me.yaw=0;me.pitch=0.03;me.vx=0;me.vy=0;me.vz=0;
  me.dead=false;me.hp=20;me.peak=me.y;
  if(window.drawHearts)drawHearts();
 }catch(e){}
 if(!silencioso)aviso('Otra vez: 3 fusibles y a la calle',4);
}

/* ------------------------- noche fija de este mundo ---------------------
   El motor calcula el dia con Date.now()%300 (index.html, updateSky). Este
   mundo es siempre de noche: dentro de cada frame se corre el reloj lo justo
   para que la fase caiga en la noche, y se devuelve al salir. Asi la luz, el
   cielo y el comportamiento de los bichos son los de noche a cualquier hora.
   ---------------------------------------------------------------------- */
var RELOJ=Date.now,RAF0=window.requestAnimationFrame;
function desfaseNoche(){
 var ms=Date.now(),fase=(ms/1000)%300;         // 0..300 s de ciclo
 var s=Math.sin(fase/300*Math.PI*2);
 if(s<-0.2)return 0;                            // ya es de noche
 var obj=232;                                   // fase bien nocturna
 return Math.round((((obj-fase)+300)%300)*1000);
}
function instalarNoche(){
 if(!RAF0||window.__reNoche)return;
 window.__reNoche=true;
 window.requestAnimationFrame=function(cb){
  return RAF0.call(window,function(t){
   var off=desfaseNoche(),real=Date.now;
   if(off>0)Date.now=function(){return real()+off};
   try{cb(t)}finally{Date.now=real}
  });
 };
}

/* --------------------------------- tick --------------------------------- */
function taparAjeno(){
 try{
  var bs=document.querySelectorAll('button'),i;
  for(i=0;i<bs.length;i++){
   var b=bs[i];
   if(b.id==='reBtn')continue;
   if(b.style.display==='none')continue;
   var t=(b.textContent||'');
   if(t.indexOf('Drones')>=0||t.indexOf('🛩')>=0)b.style.display='none';
  }
 }catch(e){}
}

function juegoTick(dt,t){
 var W=window.__w;
 if(!W||!J.on||mundoActual()!=='re')return;
 var me=W.me;if(!me)return;
 if(J.estado!=='juego'){congelar();actualizarHUD();return}
 J.t+=dt;
 try{if(W.uLight)W.uLight.value=J.luz?0.9:0.5}catch(e){}
 J.interact=J.estado==='juego'?buscarInteract():null;
 actualizarBoton();actualizarHUD();pintarMano();
 arreglarBots();
 dronTick(dt);
 actualizarBichos(dt);
 J.chequeo+=dt;
 if(J.chequeo>0.6){J.chequeo=0;sinMobsMotor();if(J.estado==='juego')poblar()}
 J.tic+=dt;
 if(J.tic>1){J.tic=0;taparAjeno();ocultarManoMotor();if(J.mano&&window.__w)colocarMano(window.__w.camera,J.mano)}
 if(J.avisoT>0){J.avisoT-=dt;if(J.avisoT<=0&&J.msg)J.msg.style.opacity=0}
 if(me.dead)perder();
 else if(J.cajaOk&&me.z>=SALIDA_Z)ganar();
}


/* ---------------------------- supervivientes ----------------------------
   El motor mete tres bots con nombres genericos y oficio de obra (pican y
   ponen tablones). Aqui se convierten en Jill, Carlos y Ada: nombre propio,
   sin picar ni construir, patrullan, avisan cuando ven un bicho y huyen del
   Nemesis. Vida 20 y pueden caer.
   ---------------------------------------------------------------------- */
var SUP={nombres:['Jill','Carlos','Ada'],aviso:{},t:0};
function etiquetaNombre(nombre){
 try{
  var c=document.createElement('canvas');c.width=256;c.height=64;
  var g=c.getContext('2d');
  g.clearRect(0,0,256,64);
  g.font='bold 38px sans-serif';g.textAlign='center';g.textBaseline='middle';
  g.fillStyle='rgba(0,0,0,0.55)';
  g.fillRect(10,12,236,40);
  g.fillStyle='#ffffff';g.fillText(nombre,128,33);
  var tx=new THREE.CanvasTexture(c);
  return tx;
 }catch(e){return null}
}
function nemesisCercaDe(x,z,maxD){
 var i,best=null,bd=maxD||14;
 for(i=0;i<J.bichos.length;i++){
  var m=J.bichos[i];
  if(m.tipo!=='nemesis')continue;
  var d=Math.hypot(m.x-x,m.z-z);
  if(d<bd){bd=d;best=m}
 }
 return best;
}
function limpiarCharlaObra(){
 try{
  var d=null,ch=document.body.children,i,e;
  for(i=0;i<ch.length;i++){
   e=ch[i];
   if(e.style&&e.style.position==='fixed'&&e.style.bottom==='210px'){d=e;break}
  }
  if(!d)return 0;
  var n=0;
  for(i=d.children.length-1;i>=0;i--){
   var t=d.children[i].textContent||'';
   if(/^(Jill|Carlos|Ada):/.test(t)&&/(picar|picando|tabla|bloque|mina|minando|constru|obra|madera|piedra)/i.test(t)){d.children[i].remove();n++}
  }
  return n;
 }catch(e){return 0}
}
var BOT_MIN=10;      // un superviviente no se pega al jugador
function sitioBueno(x,z,me,minJ){
 if(x<45||x>275||z<118||z>292)return false;
 if(!(solido(x,PAD,z)&&libre(x,PAD+1,z)&&libre(x,PAD+2,z)))return false;
 if(me&&minJ&&Math.hypot(x-me.x,z-me.z)<minJ)return false;
 return true;
}
function puntoPatrulla(b,me){
 var i,x,z,minJ=BOT_MIN;
 for(i=0;i<16;i++){
  var a=Math.random()*6.283,r=8+Math.random()*9;
  x=Math.round(b.x+Math.cos(a)*r);z=Math.round(b.z+Math.sin(a)*r);
  if(!sitioBueno(x,z,me,minJ))continue;
  return [x+.5,z+.5];
 }
 return null;
}
function sitioLejos(me,minD,maxD){
 var i,x,z;
 for(i=0;i<60;i++){
  var a=Math.random()*6.283,r=minD+Math.random()*(maxD-minD);
  x=Math.round(me.x+Math.cos(a)*r);z=Math.round(me.z+Math.sin(a)*r);
  if(!sitioBueno(x,z,null,0))continue;
  return [x+.5,z+.5];
 }
 return null;
}
function arreglarBots(){
 var W=window.__w,bs=W&&W.bots,i,b,me=W&&W.me;
 if(!bs||!bs.length||!me)return;
 var ahora=performance.now();
 for(i=0;i<bs.length;i++){
  b=bs[i];
  if(!b.reNom){
   b.reNom=SUP.nombres[i%SUP.nombres.length];
   try{b.name=b.reNom}catch(e){}
   b.hp=20;b.hpMax=20;
   b.obra=null;
   try{b.g.scale.setScalar(0.92)}catch(e){}
   // lejos del punto donde aparece el jugador, para que no se lo coma la camara
   var lejos=sitioLejos(me,18,30);
   if(lejos){b.x=lejos[0];b.z=lejos[1];b.y=PAD+1;try{b.g.position.set(b.x,b.y,b.z)}catch(e){}b.job=null}
   try{
    var ch=b.g.children,k;
    for(k=0;k<ch.length;k++){
     if(ch[k].isSprite&&ch[k].material){
      var tx=etiquetaNombre(b.reNom);
      if(tx){ch[k].material.map=tx;ch[k].material.needsUpdate=true}
      break;
     }
    }
   }catch(e){}
  }
  // sin oficio de obra: se les quita el trabajo de picar o poner
  if(b.job&&(b.job.type==='mine'||b.job.type==='place'))b.job=null;
  b.obra=null;
  // ni se acercan a estorbar: si el destino esta cerca del jugador, se cambia
  if(b.job&&b.job.x!=null&&Math.hypot(b.job.x-me.x,b.job.z-me.z)<BOT_MIN)b.job=null;
  if(Math.hypot(b.x-me.x,b.z-me.z)<BOT_MIN-2){
   var ux2=b.x-me.x,uz2=b.z-me.z,L2=Math.hypot(ux2,uz2)||1;
   b.job={type:'follow',x:b.x+ux2/L2*9,z:b.z+uz2/L2*9,until:ahora+1500,porque:'apartarse'};
  }
  // y en vez de quedarse plantados, patrullan la calle
  if(!b.job){
   var pt=puntoPatrulla(b,me);
   if(pt)b.job={type:'follow',x:pt[0],z:pt[1],until:ahora+2600,porque:'patrullar'};
  }
  // huyen del Nemesis
  var nm=nemesisCercaDe(b.x,b.z,14);
  if(nm){
   var ux=b.x-nm.x,uz=b.z-nm.z,L=Math.hypot(ux,uz)||1;
   b.job={type:'follow',x:b.x+ux/L*10,z:b.z+uz/L*10,until:ahora+900,porque:'huir del Nemesis'};
   if(!SUP.aviso[b.reNom]||ahora-SUP.aviso[b.reNom]>9000){
    SUP.aviso[b.reNom]=ahora;
    aviso(b.reNom+': ¡el Nemesis! ¡Corre!',3);
   }
   continue;
  }
  // avisan cuando ven un bicho
  var i2,cerca=null,cd=11;
  for(i2=0;i2<J.bichos.length;i2++){
   var d2=Math.hypot(J.bichos[i2].x-b.x,J.bichos[i2].z-b.z);
   if(d2<cd){cd=d2;cerca=J.bichos[i2]}
  }
  if(cerca&&(!SUP.aviso[b.reNom]||ahora-SUP.aviso[b.reNom]>9000)){
   SUP.aviso[b.reNom]=ahora;
   aviso(b.reNom+': hay algo a '+Math.round(cd)+' bloques',3);
  }
 }
 if(ahora-(SUP.t||0)>500){SUP.t=ahora;limpiarCharlaObra()}
}

/* -------------------------------- dron ---------------------------------
   Contrato MUNDO_DRON del motor: el dron pide y el mundo resuelve. Aqui se
   declara la mision (fusibles, caja, porton), los peligros, los objetivos y
   la defensa: dardos con municion y cadencia propias, y distraccion.
   ---------------------------------------------------------------------- */
var DRON={balas:12,max:12,ultimo:0,recT:0,tiros:0,aciertos:0};
function dronDestino(){
 var W=window.__w,me=W&&W.me,i,best=null,bd=1e9;
 for(i=0;i<FUSIBLES.length;i++){
  var f=FUSIBLES[i];if(f.tomado)continue;
  var d=me?Math.hypot(f.x-me.x,f.z-me.z):0;
  if(d<bd){bd=d;best={x:f.x,z:f.z,nombre:'fusible · '+f.n}}
 }
 if(best)return best;
 if(!J.cajaOk)return {x:CAJA.x,z:CAJA.z,nombre:'caja de control del portón'};
 return {x:160.5,z:302,nombre:'el portón: sal de la zona'};
}
function dronPeligros(){
 var W=window.__w,me=W&&W.me,out=[],i;
 for(i=0;i<J.bichos.length;i++){
  var m=J.bichos[i];if(!m||m.hp<=0)continue;
  var d=me?Math.hypot(m.x-me.x,m.z-me.z):999;
  out.push({id:m.id,tipo:m.tipo,x:+m.x.toFixed(1),z:+m.z.toFixed(1),
   dist:+d.toFixed(1),hp:m.hp,hpMax:m.hpMax,
   meAtaca:!!((m.pegaT!=null&&(J.t-m.pegaT)<3)||(d<6&&m.tipo!=='licker'))});
 }
 out.sort(function(a,b){return (b.meAtaca?1:0)-(a.meAtaca?1:0)||a.dist-b.dist});
 return out;
}
function dronEnemigos(){
 var out=[],i;
 for(i=0;i<J.bichos.length;i++){
  var m=J.bichos[i];if(!m)continue;
  out.push({x:+m.x.toFixed(1),y:+m.y.toFixed(1),z:+m.z.toFixed(1),hp:m.hp,vivo:m.hp>0,
   nombre:(ENEM[m.tipo]?ENEM[m.tipo].n:m.tipo),tipo:m.tipo,id:m.id});
 }
 return out;
}
function dronObjetivos(){
 var out=[],i;
 for(i=0;i<FUSIBLES.length;i++){
  var f=FUSIBLES[i];
  if(!f.tomado)out.push({x:f.x,y:f.y,z:f.z,nombre:'fusible · '+f.n});
 }
 out.push({x:CAJA.x,y:CAJA.y,z:CAJA.z,nombre:'caja de control'});
 out.push({x:160.5,y:PAD+1,z:302,nombre:'salida del portón'});
 return out;
}
function dronDisparar(id){
 var W=window.__w,me=W&&W.me,i,m=null;
 if(!me)return {ok:false,motivo:'sin_jugador'};
 if(J.estado!=='juego')return {ok:false,motivo:'no_juego'};
 for(i=0;i<J.bichos.length;i++)if(J.bichos[i].id===id&&J.bichos[i].hp>0)m=J.bichos[i];
 if(!m)return {ok:false,motivo:'sin_blancos'};
 var ahora=performance.now();
 var d=Math.hypot(m.x-me.x,m.z-me.z);
 if(d>16)return {ok:false,motivo:'fuera_de_alcance'};
 if(d<2)return {ok:false,motivo:'demasiado_cerca'};
 var cobertura=(me.hp<8&&d<6);
 var cad=cobertura?1500:2500;
 if(ahora-DRON.ultimo<cad)return {ok:false,motivo:'recarga'};
 if(DRON.balas<=0)return {ok:false,motivo:'sin_municion'};
 try{if(!W.losClear(me.x,me.y+1,me.z,m.x,m.y+1,m.z))return {ok:false,motivo:'sin_linea'}}catch(e){}
 DRON.balas--;DRON.ultimo=ahora;DRON.tiros++;
 var dmg=herir(m,3);
 DRON.aciertos++;
 var murio=(m.hp<=0);
 var distraido=false;
 if(!murio&&(ahora-(m.distraT||0))>(m.tipo==='nemesis'?20000:10000)&&Math.random()<0.4){
  m.distraido=2.5;m.distraT=ahora;distraido=true;
 }
 return {ok:true,dmg:dmg,hp:Math.max(0,m.hp),muerto:murio,distraido:distraido,
  balas:DRON.balas,cobertura:cobertura};
}
function dronMunicion(){
 var falta=Math.max(0,6-(J.t-DRON.recT));
 return {balas:DRON.balas,max:DRON.max,recargaEn:+falta.toFixed(1)};
}
function dronTick(dt){
 if(J.estado!=='juego')return;
 if(J.t-DRON.recT>=6){DRON.recT=J.t;if(DRON.balas<DRON.max)DRON.balas++}
}
function instalarDron(){
 try{
  window.MUNDO_DRON={
   mision:function(){
    var o=dronDestino();
    return {aviso:(J.estado==='ganado'?'Saliste de la zona':J.estado==='perdido'?'Has caído':(o?'Ve a '+o.nombre:'')),
     destino:o?{x:o.x,z:o.z,nombre:o.nombre}:null,
     hechos:J.fus,total:3,fin:J.estado!=='juego'};
   },
   peligros:dronPeligros,
   enemigos:dronEnemigos,
   objetivos:dronObjetivos,
   fase:function(){return J.estado},
   jugador:function(){
    var W=window.__w,me=W&&W.me;
    return me?{x:+me.x.toFixed(1),y:+me.y.toFixed(1),z:+me.z.toFixed(1),yaw:+me.yaw.toFixed(2)}:null;
   },
   disparar:dronDisparar,
   municion:dronMunicion
  };
  var M=window.MUNDOS=window.MUNDOS||{};
  M.drones=M.drones||{};
  M.drones.re={api:'MUNDO_DRON',radioPeligro:12,segundosAviso:8,alturaMin:20,
   fasesDron:['juego'],disparo:'disparar',municion:'municion',defiende:true,
   oficio:{recreativo:'orbita la calle y decora',vigilancia:'vigila, avisa del Nemesis y defiende',
    entrega:'lleva un paquete a tu marca',tripulado:'se monta y se pilota'}};
 }catch(e){}
}

/* ============================== API DE PRUEBAS ============================= */
function solido(x,y,z){
 try{var W=window.__w;var t=W.get(Math.floor(x),Math.floor(y),Math.floor(z));
  return !(t===0||t===31)}catch(e){return true}
}
function libre(x,y,z){
 try{var W=window.__w;var t=W.get(Math.floor(x),Math.floor(y),Math.floor(z));
  return (t===0||t===31)}catch(e){return false}
}
function pruebaCamino(pts){
 var y=PAD+1,pasos=0,subidas=0,fallos=[],i,k;
 for(i=1;i<pts.length;i++){
  var a=pts[i-1],b=pts[i];
  var dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),n=Math.max(1,Math.ceil(L*2));
  for(k=1;k<=n;k++){
   var x=a[0]+dx*k/n,z=a[1]+dz*k/n;
   pasos++;
   if(libre(x,y,z)&&libre(x,y+1,z))continue;
   if(libre(x,y+1,z)&&libre(x,y+2,z)){y+=1;subidas++;continue}
   if(libre(x,y+2,z)&&libre(x,y+3,z)){y+=2;subidas+=2;continue}
   fallos.push([+x.toFixed(2),+z.toFixed(2),y]);
   if(fallos.length>12)return {pasos:pasos,subidas:subidas,fallos:fallos,y:y};
  }
 }
 return {pasos:pasos,subidas:subidas,fallos:fallos,y:y};
}

window.__re={
 version:'1.0',mundo:'re',
 huella:function(){return HU},
 lugares:function(){return M.lugares.re},
 spawn:function(){return M.spawn.re.slice()},
 estado:function(){
  var W=window.__w,me=W&&W.me,sc=W&&W.camera&&W.camera.parent;
  return {world:(W&&W.WORLD)||'',listo:RT.listo,
   jugador:me?{x:+me.x.toFixed(2),y:+me.y.toFixed(2),z:+me.z.toFixed(2),yaw:+me.yaw.toFixed(2)}:null,
   niebla:sc&&sc.fog?{near:+sc.fog.near.toFixed(1),far:+sc.fog.far.toFixed(1),color:'#'+sc.fog.color.getHexString()}:null,
   luz:W&&W.uLight?+W.uLight.value.toFixed(2):null,
   clima:(typeof wxType==='function')?wxType():'?',
   lluviaVisible:!!(W&&W.rainVisible),gotas:W?W.rainDrops:0,
   brumas:RT.brumas.length,halos:RT.halos.length,carteles:(window.__reLetreros||[]).length,
   audio:RT.audioOn,halosEncendidos:RT.halos.filter(function(h){return h.sp.material.opacity>0.4}).length};
 },
 solido:solido,libre:libre,pruebaCamino:pruebaCamino,
 ir:function(x,z,y){try{var me=window.__w.me;me.x=x;me.z=z;me.y=(y==null?PAD+1.2:y);me.vy=0;me.peak=me.y;return true}catch(e){return false}},
 mirar:function(yaw,pitch){try{var me=window.__w.me;me.yaw=yaw;if(pitch!=null)me.pitch=pitch;return true}catch(e){return false}},
 trueno:function(){sonarTrueno();return true},
 juego:function(){
  var W=window.__w,me=W&&W.me;
  return {estado:J.estado,on:J.on,fusibles:J.fus,balas:J.balas,hierbas:J.hierbas,
   linterna:J.luz,muertes:J.muertes,bichos:J.bichos.length,porTipo:contarBichos(),t:+(+J.t.toFixed(1)),
   vida:me?+me.hp.toFixed(1):null,caja:J.cajaOk,
   barra:me?me.hot.slice():[],slot:me?me.slot:null,
   interact:J.interact?J.interact.tipo:null,llave:J.llave,barraDeclarada:(M.barra.re||[]).map(function(b){return b.k}),
   fase:+(function(){var f=(Date.now()/1000)%300;return +f.toFixed(1)})(),
   noche:!!window.__reNoche,
   porton:function(){var i,c=0;for(i=154;i<=166;i++)if(window.__w.get(i,14,298)===0)c++;return c},
   fusiblesPos:FUSIBLES.map(function(f){return {x:f.x,y:f.y,z:f.z,n:f.n,tomado:!!f.tomado}}),
   bichosDet:J.bichos.map(function(m){return {tipo:m.tipo,x:+m.x.toFixed(1),y:+m.y.toFixed(1),z:+m.z.toFixed(1),hp:m.hp,estado:m.estado}})}
 },
 accion:function(){return accion()},
 /* rectangulos del HUD de este mundo y choques entre ellos (prueba de vista) */
 hud:function(){
  var ids=['reHud','reBtn','reMsg','stick','bJump','mm','bChat','bMenu','mcSalir','bar','hearts','status','recBtn'];
  var caja={},i,e,b,cs;
  for(i=0;i<ids.length;i++){
   e=document.getElementById(ids[i]);if(!e)continue;
   b=e.getBoundingClientRect();cs=getComputedStyle(e);
   if(b.width<1||b.height<1||cs.display==='none'||cs.visibility==='hidden')continue;
   caja[ids[i]]={x:Math.round(b.x),y:Math.round(b.y),w:Math.round(b.width),h:Math.round(b.height),
    r:Math.round(b.right),b:Math.round(b.bottom)};
  }
  var sujetos=['reHud','reBtn','reMsg','bJump'],k,j,p,q,cruces=[],claves=Object.keys(caja);
  for(i=0;i<sujetos.length;i++)for(j=0;j<claves.length;j++){
   if(sujetos[i]===claves[j])continue;
   p=caja[sujetos[i]];q=caja[claves[j]];if(!p||!q)continue;
   if(p.x<q.r&&q.x<p.r&&p.y<q.b&&q.y<p.b)cruces.push(sujetos[i]+' x '+claves[j]);
  }
  return {vw:innerWidth,vh:innerHeight,caja:caja,cruces:cruces};
 },
 reiniciar:function(){reiniciar();return J.estado},
 matarBicho:function(){if(J.bichos[0]){herir(J.bichos[0],999);return true}return false},
 herir:function(n){try{window.__w.hurt(n);return +window.__w.me.hp.toFixed(1)}catch(e){return null}},
 forzarBicho:function(t,x,z){var m=crearBicho(t,x,z);return m?true:false},
 limpiarBichos:limpiarBichos,
 bichos:function(){return JSON.stringify(J.bichos.map(function(m){return {tipo:m.tipo,hp:m.hp,x:+m.x.toFixed(1),y:+m.y.toFixed(1),z:+m.z.toFixed(1),estado:m.estado}}))},
 mobsMotor:function(){try{return window.__w.mobs.length}catch(e){return -1}}
};

/* miniatura de la tarjeta del menú (no hace falta tocar index.html) */
(function portada(){
 try{
  if(typeof document==='undefined')return;
  win.PORTADAS=win.PORTADAS||{};
  if(win.PORTADAS.re)return;
  var cv=document.createElement('canvas');cv.width=320;cv.height=150;
  var g=cv.getContext('2d'),i;
  var gr=g.createLinearGradient(0,0,0,150);
  gr.addColorStop(0,'#1a2233');gr.addColorStop(0.55,'#0e131c');gr.addColorStop(1,'#05070c');
  g.fillStyle=gr;g.fillRect(0,0,320,150);
  // luna tras las nubes
  g.fillStyle='rgba(220,230,250,0.55)';g.beginPath();g.arc(250,36,20,0,6.3);g.fill();
  g.fillStyle='rgba(10,14,20,0.75)';
  g.beginPath();g.ellipse(232,30,60,11,0,0,6.3);g.fill();
  g.beginPath();g.ellipse(286,44,54,10,0,0,6.3);g.fill();
  // colinas y árboles muertos
  g.fillStyle='#0a0f16';g.beginPath();g.moveTo(0,104);g.quadraticCurveTo(80,86,160,102);
  g.quadraticCurveTo(240,116,320,98);g.lineTo(320,150);g.lineTo(0,150);g.closePath();g.fill();
  g.strokeStyle='#05070a';g.lineWidth=3;
  for(i=0;i<6;i++){var tx=18+i*54,ty=104;
   g.beginPath();g.moveTo(tx,ty);g.lineTo(tx,ty-26);g.moveTo(tx,ty-18);g.lineTo(tx-8,ty-28);
   g.moveTo(tx,ty-22);g.lineTo(tx+8,ty-32);g.stroke()}
  // la mansión al fondo
  g.fillStyle='#232b38';g.fillRect(112,62,96,44);
  g.fillStyle='#1a2029';g.fillRect(112,62,96,6);
  g.fillStyle='#171d26';g.fillRect(104,54,18,52);g.fillRect(198,54,18,52);
  g.fillStyle='#101620';g.beginPath();g.moveTo(100,54);g.lineTo(113,40);g.lineTo(126,54);g.closePath();g.fill();
  g.beginPath();g.moveTo(194,54);g.lineTo(207,40);g.lineTo(220,54);g.closePath();g.fill();
  // ventanas encendidas
  g.fillStyle='#ffb066';
  var vv=[[120,72],[132,72],[176,72],[188,72],[124,88],[184,88]];
  for(i=0;i<vv.length;i++){g.fillRect(vv[i][0],vv[i][1],7,9)}
  g.fillStyle='#ffd9a0';g.fillRect(154,92,10,14);
  // reja y camino
  g.strokeStyle='#2a2a24';g.lineWidth=2;
  for(i=0;i<=320;i+=10){g.beginPath();g.moveTo(i,126);g.lineTo(i,138);g.stroke()}
  g.fillStyle='#1b1f26';g.fillRect(0,138,320,12);
  g.fillStyle='#23262c';g.beginPath();g.moveTo(148,150);g.lineTo(158,126);g.lineTo(166,126);g.lineTo(178,150);g.closePath();g.fill();
  // farol
  g.fillStyle='#2a2a24';g.fillRect(40,96,4,42);
  g.fillStyle='#ffb066';g.fillRect(36,90,12,8);
  g.fillStyle='rgba(255,176,102,0.25)';g.beginPath();g.arc(42,94,16,0,6.3);g.fill();
  win.PORTADAS.re=cv.toDataURL('image/jpeg',0.82);
 }catch(e){}
})();

if(document.readyState==='complete'||document.readyState==='interactive')setTimeout(arrancar,0);
else document.addEventListener('DOMContentLoaded',function(){setTimeout(arrancar,0)});

// la tarjeta del menú usa la miniatura propia aunque otro script la pinte antes
function fixCard(){try{var ims=document.querySelectorAll('#w_re img');var p=window.PORTADAS&&window.PORTADAS.re;
 if(p)for(var i=0;i<ims.length;i++){if(ims[i].getAttribute('src')!==p)ims[i].setAttribute('src',p)}}catch(e){}}
setTimeout(fixCard,0);setTimeout(fixCard,800);setTimeout(fixCard,2600);

})();
