/* ============================================================================
   mundo-bob.js — Mundo "Bob Esponja" (Fondo de Bikini) para Mundo Cubos.
   Módulo aparte: NO toca mundos.js ni index.html. Se registra solo al cargar
   (window.MUNDOS.gen.bob) y añade su propio mundo, su tarjeta y su canal.

   Cómo lo usa el motor (index.html):
     linea 270  genWorld()      -> MUNDOS.generar(WORLD, ctx) -> M.gen.bob(ctx)
     linea 424  spawnC          -> MUNDOS.spawn.bob
     linea 425  wonders         -> MUNDOS.aplicar() (lo hace mundos.js)
     linea 519  genStructures   -> MUNDOS.yaGeneradoEn(WORLD) (aldea/castillo no)
     linea 690  cielo/noche     -> MUNDOS.cielo.bob / MUNDOS.noche.bob
     linea 1095 PFX             -> '...-v3-bob'  (canal propio del mundo)
     linea 1714 mobs            -> MUNDOS.mobs.bob (sin mobs del motor)

   Determinista: misma semilla (M.semillas.bob / ?seed=) = mismo mundo, byte a
   byte. Sin Math.random en la generación.
   ============================================================================ */
(function(){
'use strict';
var M=window.MUNDOS=window.MUNDOS||{};
if(M.gen&&M.gen.bob)return;          // ya registrado (recarga de módulo)
M.gen=M.gen||{};M.nombres=M.nombres||{};M.cielo=M.cielo||{};M.noche=M.noche||{};
M.clima=M.clima||{};M.semillas=M.semillas||{};M.spawn=M.spawn||{};
M.lugares=M.lugares||{};M.yaGenerado=M.yaGenerado||{};

var SX=320,SZ=320,SY=48,SEA=10;
// ids de bloque del motor (TYPES de index.html)
var B={AIRE:0,PASTO:1,TIERRA:2,PIEDRA:3,TRONCO:4,HOJAS:5,ARENA:6,LADRILLO:7,CRISTAL:8,
 LANA:9,AGUA:10,TABLON:11,ADOQUIN:12,LAMPARA:13,NIEVE:14,COFRE:15,SBRICK:19,MARMOL:20,
 HORMIGON:21,TINT:22,TERRACOTA:23,ORO:24,MADERAOSC:25,NEON:26,ANTORCHA:27,LINTERNA:28,
 LUZ:29,PUERTA:30};

M.nombres.bob='Bob Esponja';
M.cielo.bob=0x1e6fa8;      // azul hondo de fondo de mar (cielo y niebla)
M.noche.bob=0x123a5e;
M.clima.bob='clear';       // sin lluvia: el mundo ya está bajo el agua
M.semillas.bob=4242;
// Sin mobs del motor en este mundo: la fauna la pone el módulo (medusas, peces,
// burbujas). suelo:[] hace que poblar() no encuentre dónde poner nada, así que
// tampoco aparecen aldeanos ni zombis nocturnos.
M.mobs.bob={suelo:[],pasivos:[],hostiles:[],aldeano:{k:'villager',n:'Habitante de Fondo de Bikini',t:0x9fd8ff}};

/* ------------------------------ azar determinista -------------------------- */
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);
 t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
function sh(x,z,s){var h=(x*374761393+z*668265263+s*1442695041)|0;h=(h^(h>>>13))*1274126177|0;
 return ((h^(h>>>16))>>>0)/4294967295}
function sm(t){return t*t*(3-2*t)}
function vn(x,z,s){var xi=Math.floor(x),zi=Math.floor(z),xf=sm(x-xi),zf=sm(z-zi);
 var a=sh(xi,zi,s),b=sh(xi+1,zi,s),c=sh(xi,zi+1,s),d=sh(xi+1,zi+1,s);
 return a+(b-a)*xf+(c-a)*zf+(a-b-c+d)*xf*zf}
function huella(w){var h=2166136261;for(var i=0;i<w.length;i++){h^=w[i];h=Math.imul(h,16777619)}return (h>>>0).toString(16)}

/* ================================ GENERADOR =============================== */
// Sitios del mundo (x,z). Se usan también para el mapa y para las pruebas.
var LUG={
 pina:[150,214], cala:[184,216], pato:[130,201], crust:[160,172], chum:[196,176],
 arco:[160,200], medusas:[80,150], spawn:[160,250]
};
M.lugares.bob={pina:LUG.pina,calamardo:LUG.cala,patricio:LUG.pato,
 crustaceo:LUG.crust,cubo:LUG.chum,campoMedusas:LUG.medusas};
M.spawn.bob=[LUG.spawn[0],LUG.spawn[1]];

var LETREROS=[];   // {t,sub,x,y,z,w,h,rot} -> el runtime los dibuja en el mundo
var HU='';

M.gen.bob=function(ctx){
 var W=ctx.world,HM=ctx.heightMap,IDX=ctx.idx;
 var sd=M.semilla('bob')|0, R=mulberry32((sd^0x5bd1e995)>>>0);
 var x,y,z,i,a,d;

 function put(x,y,z,t){if(x<0||x>=SX||z<0||z>=SZ||y<0||y>=SY)return;W[IDX(x,y,z)]=t}
 function get(x,y,z){if(x<0||x>=SX||z<0||z>=SZ||y<0||y>=SY)return -1;return W[IDX(x,y,z)]}
 function lvl(x,z){x=Math.max(0,Math.min(SX-1,x|0));z=Math.max(0,Math.min(SZ-1,z|0));return HM[z*SX+x]}
 function box(x0,y0,z0,x1,y1,z1,t){for(y=y0;y<=y1;y++)for(x=x0;x<=x1;x++)for(z=z0;z<=z1;z++)put(x,y,z,t)}

 /* ---- 1. suelo de arena con dunas ---- */
 W.fill(0);
 for(z=0;z<SZ;z++)for(x=0;x<SX;x++){
  var n1=vn(x/31,z/31,sd+1),n2=vn(x/13,z/13,sd+2),n3=vn(x/5,z/5,sd+3);
  var h=12+Math.round((n1-.5)*6+(n2-.5)*2.4+(n3-.5)*1.2);
  if(h<10)h=10;if(h>16)h=16;
  HM[z*SX+x]=h;
  for(y=0;y<=h;y++)put(x,y,z,y===h?B.ARENA:(y>=h-2?B.ARENA:B.PIEDRA));
 }
 /* ---- 2. el mar: SIN bloques de agua a la altura del cuerpo ----
    Antes se llenaba de agua cada columna desde el suelo hasta arriba.
    El motor decide si nadas mirando el bloque a los pies (index.html,
    physics: me.swim = get(x, y+0.4, z)===WATER). Con agua ahi, todo el
    suelo fuera de las explanadas ponia al jugador a nadar: 2.6 de
    velocidad en vez de 4.8, salto de 3.4 en vez de 8.4 y burbujas
    gastandose. El fondo de mar se ve igual con el cielo, la niebla y la
    lamina de agua (RT.sup); el mar no necesita ocupar bloques.
    Medido el 9 dic sobre la v268 servida: 4.8 en la explanada, 2.6 en la
    duna, 100% de fotogramas nadando. */

 /* ---- 3. explanadas: suelo llano y agua encima, para caminar y construir ---- */
 var RECTS=[];   // zonas reservadas (no se decoran)
 function nivelar(x0,z0,w,d,pad,piso){
  for(x=x0-1;x<=x0+w;x++)for(z=z0-1;z<=z0+d;z++){
   if(x<1||z<1||x>=SX-1||z>=SZ-1)continue;
   for(y=0;y<=pad;y++)put(x,y,z,y<pad?B.TIERRA:piso);
   for(y=pad+1;y<SY;y++)put(x,y,z,0);   /* bolsa de aire: la ciudad se camina */
   HM[z*SX+x]=pad;
  }
  RECTS.push([x0-1,z0-1,x0+w,z0+d]);
 }
 function camino(x0,z0,x1,z1,ancho){
  var w=Math.abs(x1-x0)+ancho,d=Math.abs(z1-z0)+ancho;
  var rx=Math.min(x0,x1)-(ancho>>1),rz=Math.min(z0,z1)-(ancho>>1);
  nivelar(rx,rz,w,d,13,B.ARENA);
  for(var cx2=rx+1;cx2<rx+w-1;cx2++)for(var cz2=rz+1;cz2<rz+d-1;cz2++){
   if(((cx2+cz2)%4)===0)put(cx2,13,cz2,B.TERRACOTA);
  }
 }
 // calle principal norte-sur + ramales a cada casa
 camino(LUG.spawn[0],LUG.spawn[1]+6,LUG.crust[0],LUG.crust[1]+11,3);
 camino(LUG.spawn[0]+1,LUG.cala[1],LUG.cala[0]-8,LUG.cala[1],3);
 camino(LUG.pina[0]-2,LUG.pato[1],LUG.pato[0]+8,LUG.pato[1],3);
 camino(LUG.spawn[0]+1,LUG.chum[1]+10,LUG.chum[0],LUG.chum[1]+10,3);
 camino(LUG.medusas[0]+36,LUG.medusas[1],LUG.spawn[0]-1,LUG.medusas[1],3);
 // solares de los edificios
 nivelar(LUG.pina[0]-8,LUG.pina[1]-8,17,17,13,B.ARENA);
 nivelar(LUG.cala[0]-9,LUG.cala[1]-7,19,15,13,B.ARENA);
 nivelar(LUG.pato[0]-9,LUG.pato[1]-9,19,19,13,B.ARENA);
 nivelar(LUG.crust[0]-14,LUG.crust[1]-11,29,23,13,B.ARENA);
 nivelar(LUG.chum[0]-9,LUG.chum[1]-9,19,19,13,B.ARENA);
 nivelar(LUG.arco[0]-9,LUG.arco[1]-1,19,3,13,B.ARENA);
 nivelar(LUG.medusas[0]+32,LUG.medusas[1]-3,7,7,13,B.ARENA);

 function reservado(x,z){
  for(var k=0;k<RECTS.length;k++){var r=RECTS[k];
   if(x>=r[0]&&x<=r[2]&&z>=r[1]&&z<=r[3])return true}
  return false}

 /* ---- 4. rocas, algas y corales (fuera de las zonas reservadas) ---- */
 for(i=0;i<330;i++){
  var rx=6+Math.floor(R()*(SX-12)),rz=6+Math.floor(R()*(SZ-12));
  if(reservado(rx,rz))continue;
  var base=lvl(rx,rz),tipo=R();
  if(tipo<0.34){                              // roca redonda
   var rad=1.5+R()*2.6,alt=1.2+R()*2.2;
   for(y=0;y<=alt;y++)for(x=-3;x<=3;x++)for(z=-3;z<=3;z++){
    var dd=Math.hypot(x,z),rr=rad*(1-y/(alt+1.2));
    if(dd<=rr)put(rx+x,base+1+y,rz+z,(y===alt&&R()<.4)?B.ADOQUIN:B.PIEDRA)}
  }else if(tipo<0.62){                        // alga alta (kelp)
   var alto=5+Math.floor(R()*8);
   for(y=1;y<=alto;y++)put(rx,base+y,rz,B.HOJAS);
   if(alto>6){put(rx+1,base+alto-2,rz,B.HOJAS);put(rx-1,base+alto-4,rz,B.HOJAS)}
  }else if(tipo<0.86){                        // coral en abanico
   var col=[B.LADRILLO,B.TERRACOTA,B.NEON,B.HIELO,B.ORO,B.LUZ,B.LANA][Math.floor(R()*7)];
   var alto2=2+Math.floor(R()*4);
   for(y=1;y<=alto2;y++)put(rx,base+y,rz,col);
   for(var k2=0;k2<4;k2++){var aa=R()*6.283,rr2=1+Math.floor(R()*2);
    put(rx+Math.round(Math.cos(aa)*rr2),base+1+Math.floor(R()*alto2),rz+Math.round(Math.sin(aa)*rr2),col)}
  }else{                                      // estrella de mar / concha
   put(rx,base+1,rz,B.LADRILLO);put(rx+1,base+1,rz,B.TERRACOTA);
   put(rx,base+1,rz+1,B.TERRACOTA);put(rx-1,base+1,rz,B.LANA);}
 }
 // conchas y arena suelta junto al camino
 for(i=0;i<180;i++){
  var sx2=6+Math.floor(R()*(SX-12)),sz2=6+Math.floor(R()*(SZ-12));
  if(reservado(sx2,sz2))continue;
  put(sx2,lvl(sx2,sz2)+1,sz2,R()<.5?B.LANA:B.ORO);
 }

 /* ---- 5. los edificios ---- */
 pina(ctx,put,get,LUG.pina[0],LUG.pina[1],R);
 calamardo(ctx,put,get,LUG.cala[0],LUG.cala[1]);
 patricio(ctx,put,get,LUG.pato[0],LUG.pato[1]);
 crustaceo(ctx,put,get,LUG.crust[0],LUG.crust[1]);
 cubo(ctx,put,get,LUG.chum[0],LUG.chum[1]);

 /* ---- 6. faroles del camino ---- */
 for(i=0;i<7;i++){
  var fz=LUG.spawn[1]+2-i*13;
  [LUG.spawn[0]-3,LUG.spawn[0]+3].forEach(function(fx){
   var fy=lvl(fx,fz);
   put(fx,fy+1,fz,B.MADERAOSC);put(fx,fy+2,fz,B.MADERAOSC);
   put(fx,fy+3,fz,B.LINTERNA);put(fx,fy+4,fz,B.LUZ);
  });
 }

 /* ---- 7. arco de bienvenida "FONDO DE BIKINI" ---- */
 (function(){
  var ax=LUG.arco[0],az=LUG.arco[1];
  for(i=0;i<2;i++){var px=ax+(i?8:-8);
   for(y=1;y<=4;y++)put(px,lvl(px,az)+y,az,B.MADERAOSC);
   put(px,lvl(px,az)+5,az,B.LUZ)}
  box(ax-8,lvl(ax,az)+5,az,ax+8,lvl(ax,az)+7,az,B.MADERAOSC);
  LETREROS.push({t:'FONDO DE BIKINI',sub:'MUNDO DE BOB ESPONJA',x:ax+.5,y:lvl(ax,az)+6.0,z:az+1.06,w:17,h:2.9,rot:0});
 })();

 /* ---- 8. cartel del campo de medusas ---- */
 (function(){
  var cx=LUG.medusas[0]+33,cz=LUG.medusas[1],fy=lvl(cx,cz);
  put(cx,fy+1,cz,B.MADERAOSC);put(cx,fy+2,cz,B.MADERAOSC);put(cx,fy+3,cz,B.MADERAOSC);
  box(cx,fy+3,cz-1,cx,fy+5,cz+1,B.MADERAOSC);
  LETREROS.push({t:'CAMPO DE',sub:'MEDUSAS',x:cx+1.06,y:fy+4.4,z:cz+0.5,w:6.5,h:3.2,rot:Math.PI/2});
 })();

 /* ---- 9. nacimiento y marcadores del mapa ---- */
 M.spawn.bob=[LUG.spawn[0],LUG.spawn[1]];
 /* nada de agua en los bloques del mundo: la isla se camina seca */
 for(y=0;y<SY;y++)for(z=0;z<SZ;z++)for(x=0;x<SX;x++){if(W[IDX(x,y,z)]===B.AGUA)W[IDX(x,y,z)]=0}
 if(ctx.wonders){
  ctx.wonders.push(['Piña de Bob',LUG.pina[0],LUG.pina[1]]);
  ctx.wonders.push(['Casa de Calamardo',LUG.cala[0],LUG.cala[1]]);
  ctx.wonders.push(['Roca de Patricio',LUG.pato[0],LUG.pato[1]]);
  ctx.wonders.push(['Crustáceo Cascarudo',LUG.crust[0],LUG.crust[1]]);
  ctx.wonders.push(['Cubo de Chum',LUG.chum[0],LUG.chum[1]]);
  ctx.wonders.push(['Campo de medusas',LUG.medusas[0],LUG.medusas[1]]);
 }
 M.yaGenerado.bob=true;
 HU=huella(W);
 window.__bobHuella=HU;
 window.__bobLetreros=LETREROS;
 return true;
};

/* ============================ LOS EDIFICIOS =============================== */
// Todas las construcciones se apoyan en el suelo llano y=13 (pad) y se sellan
// arriba: el agua del mar no entra en las habitaciones (son bolsas de aire).

function cofre(ctx,x,y,z,cont){if(ctx.structChests)ctx.structChests.push([x,y,z,cont])}

/* --- la piña de Bob: barril dorado con malla de terracota y corona de hojas --- */
function pina(ctx,put,get,cx,cz,R){
 var x,y,z,i,k;
 function rad(y){var t=(y-22)/8.4;return 4.4+2.4*Math.sqrt(Math.max(0,1-t*t))}
 for(y=14;y<=30;y++){
  var r=rad(y);
  for(x=Math.floor(cx-r)-1;x<=Math.ceil(cx+r)+1;x++)
  for(z=Math.floor(cz-r)-1;z<=Math.ceil(cz+r)+1;z++){
   var d=Math.hypot(x-cx,z-cz);
   if(d>r)continue;
   if(y===30||d>r-1.35){
    var lat=((((x+z)%4)+4)%4===0)||((((x-z)%4)+4)%4===0);
    put(x,y,z,lat?B.TERRACOTA:B.ORO);
   }else put(x,y,z,B.AIRE);
  }
 }
 for(x=cx-7;x<=cx+7;x++)for(z=cz-7;z<=cz+7;z++)
  if(Math.hypot(x-cx,z-cz)<rad(14)-0.6)put(x,13,z,B.TABLON);
 for(y=14;y<=16;y++)for(z=cz-1;z<=cz+1;z++)for(x=cx;x<=cx+9;x++){
  var t=get(x,y,z);
  if(t===B.ORO||t===B.TERRACOTA)put(x,y,z,B.AIRE);
 }
 for(y=14;y<=17;y++){put(cx+6,y,cz-2,B.TERRACOTA);put(cx+6,y,cz+2,B.TERRACOTA)}
 for(z=cz-2;z<=cz+2;z++)put(cx+6,17,z,B.TERRACOTA);
 for(y=19;y<=20;y++)for(x=cx-7;x<=cx+7;x++)for(z=cz-7;z<=cz+7;z++){
  var tt=get(x,y,z);
  if(tt!==B.ORO&&tt!==B.TERRACOTA)continue;
  if((Math.abs(x-cx)<=1&&z>=cz+3)||(Math.abs(z-cz)<=1&&x<=cx-3))put(x,y,z,B.CRISTAL);
 }
 for(k=0;k<10;k++){
  var ang=k*0.6283,len=4+(k%3);
  for(i=1;i<=len;i++){
   var lx=cx+Math.round(Math.cos(ang)*i*0.8),lz=cz+Math.round(Math.sin(ang)*i*0.8),ly=30+Math.round(i*1.05);
   put(lx,ly,lz,B.HOJAS);
   if(i<len-1)put(lx,ly+1,lz,B.HOJAS);
  }
 }
 for(y=31;y<=36;y++)put(cx,y,cz,B.HOJAS);
 put(cx,37,cz,B.HOJAS);
 put(cx,29,cz,B.LINTERNA);
 for(i=0;i<3;i++)put(cx-3+i,14,cz-4,B.LANA);
 put(cx-3,15,cz-4,B.LANA);
 put(cx+2,14,cz-4,B.TABLON);put(cx+3,14,cz-4,B.TABLON);
 put(cx+2,14,cz+3,B.COFRE);cofre(ctx,cx+2,14,cz+3,[90,91,92,0,0,0,0,0,0]); /* red, cangreburger, mermelada */
 put(cx-4,14,cz+3,B.LINTERNA);
}

/* --- la casa de Calamardo: cabeza moái de piedra, mira al oeste --- */
function calamardo(ctx,put,get,cx,cz){
 var x,y,z;
 for(y=14;y<=31;y++){
  var t=(y-14)/17,enc=1-Math.pow(Math.max(0,(t-0.70)/0.30),2)*0.5;
  var hw=7*enc,hd=6*enc;
  for(x=Math.floor(cx-hw);x<=Math.ceil(cx+hw);x++)for(z=Math.floor(cz-hd);z<=Math.ceil(cz+hd);z++){
   var dx=Math.abs(x-cx),dz=Math.abs(z-cz);
   if(dx>hw||dz>hd)continue;
   if(dx>hw-1.6&&dz>hd-1.6)continue;
   var borde=(dx>=hw-1.3||dz>=hd-1.3||y===31);
   if(borde)put(x,y,z,((x+y+z)%7===0)?B.ADOQUIN:B.SBRICK);
   else put(x,y,z,B.AIRE);
  }
 }
 for(x=cx-6;x<=cx+6;x++)for(z=cz-5;z<=cz+5;z++)put(x,13,z,B.TABLON);
 for(x=cx-10;x<=cx-6;x++)for(z=cz-1;z<=cz+1;z++)for(y=19;y<=24;y++){
  if(x===cx-10&&(z===cz-1||z===cz+1))continue;
  put(x,y,z,B.SBRICK);
 }
 for(z=cz-4;z<=cz+4;z++){put(cx-7,26,z,B.ADOQUIN);put(cx-8,26,z,B.ADOQUIN)}
 put(cx-7,27,cz-3,B.MADERAOSC);put(cx-7,28,cz-3,B.MADERAOSC);
 put(cx-7,27,cz+3,B.MADERAOSC);put(cx-7,28,cz+3,B.MADERAOSC);
 for(z=cz-2;z<=cz+2;z++)put(cx-7,17,z,B.MADERAOSC);
 for(y=14;y<=16;y++)for(z=cz-1;z<=cz+1;z++)for(x=cx-9;x<=cx;x++){
  var tt=get(x,y,z);
  if(tt===B.SBRICK||tt===B.ADOQUIN)put(x,y,z,B.AIRE);
 }
 put(cx-6,17,cz-2,B.ADOQUIN);put(cx-6,17,cz+2,B.ADOQUIN);put(cx-6,17,cz,B.ADOQUIN);
 put(cx,30,cz,B.LINTERNA);
 put(cx+2,14,cz-2,B.COFRE);cofre(ctx,cx+2,14,cz-2,[92,93,90,0,0,0,0,0,0]); /* mermelada, medusa atrapada, red */
 put(cx+3,14,cz+2,B.TABLON);put(cx+2,14,cz+2,B.TABLON);
 put(cx-2,14,cz+3,B.LANA);put(cx-1,14,cz+3,B.LANA);
}

/* --- la roca de Patricio: cúpula con antena, puerta al este --- */
function patricio(ctx,put,get,cx,cz){
 var x,y,z;
 for(y=14;y<=21;y++){
  var t=(y-14)/8,r=8*Math.sqrt(Math.max(0,1-t*t))+1.1;
  for(x=Math.floor(cx-r);x<=Math.ceil(cx+r);x++)for(z=Math.floor(cz-r);z<=Math.ceil(cz+r);z++){
   var d=Math.hypot(x-cx,z-cz);
   if(d>r)continue;
   if(y===21||d>r-1.35)put(x,y,z,B.TERRACOTA);
   else put(x,y,z,B.AIRE);
  }
 }
 for(x=cx-6;x<=cx+6;x++)for(z=cz-6;z<=cz+6;z++)
  if(Math.hypot(x-cx,z-cz)<7)put(x,13,z,B.TABLON);
 for(y=14;y<=15;y++)for(z=cz-1;z<=cz+1;z++)for(x=cx;x<=cx+9;x++){
  var tt=get(x,y,z);
  if(tt===B.TERRACOTA)put(x,y,z,B.AIRE);
 }
 put(cx+7,16,cz-2,B.MADERAOSC);put(cx+7,16,cz+2,B.MADERAOSC);put(cx+7,16,cz,B.MADERAOSC);
 put(cx+7,17,cz,B.MADERAOSC);
 put(cx,22,cz,B.MADERAOSC);put(cx,23,cz,B.MADERAOSC);put(cx,24,cz,B.MADERAOSC);
 put(cx,25,cz,B.LADRILLO);put(cx,26,cz,B.LADRILLO);
 put(cx,20,cz,B.LINTERNA);
 put(cx-3,14,cz-3,B.HORMIGON);put(cx-3,15,cz-3,B.TINT);
 put(cx-3,14,cz-2,B.HORMIGON);put(cx-3,15,cz-2,B.TINT);
 put(cx-1,14,cz+3,B.LANA);put(cx,14,cz+3,B.LANA);put(cx+1,14,cz+3,B.LANA);
 put(cx+3,14,cz-2,B.COFRE);cofre(ctx,cx+3,14,cz-2,[91,92,93,0,0,0,0,0,0]); /* cangreburger, mermelada, medusa */
}

/* --- el Crustáceo Cascarudo: barco de madera con techo abovedado y cartel --- */
function crustaceo(ctx,put,get,cx,cz){
 var x,y,z,i;
 var x0=cx-13,x1=cx+13,z0=cz-10,z1=cz+10;
 for(x=x0;x<=x1;x++)for(z=z0;z<=z1;z++)put(x,13,z,B.TABLON);
 for(y=14;y<=26;y++)for(x=x0+1;x<=x1-1;x++)for(z=z0+1;z<=z1-1;z++)put(x,y,z,B.AIRE);
 for(y=14;y<=26;y++)for(x=x0;x<=x1;x++)for(z=z0;z<=z1;z++){
  var ex=(x===x0||x===x1),ez=(z===z0||z===z1);
  if(!ex&&!ez)continue;
  var post=ex&&ez;
  if(!post&&(x-x0)%4===0&&ez)post=true;
  if(!post&&(z-z0)%4===0&&ex)post=true;
  put(x,y,z,post?B.MADERAOSC:B.TABLON);
 }
 for(y=27;y<=32;y++){
  var k=(y-27)/5.2,hz=Math.round(10.6*Math.sqrt(Math.max(0,1-k*k)));
  for(x=x0-1;x<=x1+1;x++)for(z=cz-hz;z<=cz+hz;z++){
   if(y===32||Math.abs(z-cz)>=hz-1)put(x,y,z,B.MADERAOSC);
  }
 }
 for(y=14;y<=17;y++)for(x=cx-2;x<=cx+2;x++)for(z=z1-2;z<=z1+1;z++)put(x,y,z,B.AIRE);
 for(y=14;y<=18;y++){put(cx-3,y,z1,B.MADERAOSC);put(cx+3,y,z1,B.MADERAOSC)}
 for(x=cx-3;x<=cx+3;x++)put(x,18,z1,B.MADERAOSC);
 for(y=20;y<=21;y++){
  for(x=x0+2;x<=x1-2;x+=4){put(x,y,z0,B.CRISTAL);put(x,y,z1,B.CRISTAL)}
  for(z=z0+2;z<=z1-2;z+=4){put(x0,y,z,B.CRISTAL);put(x1,y,z,B.CRISTAL)}
 }
 for(y=18;y<=25;y++){put(cx-9,y,z1+1,B.MADERAOSC);put(cx+9,y,z1+1,B.MADERAOSC)}
 for(x=cx-10;x<=cx+10;x++)for(y=20;y<=25;y++)put(x,y,z1+1,B.MADERAOSC);
 for(x=cx-10;x<=cx+10;x++)put(x,26,z1+1,B.LUZ);
 LETREROS.push({t:'CRUSTÁCEO',sub:'CASCARUDO',x:cx+.5,y:22.5,z:z1+2.06,w:19,h:5.0,rot:0});
 for(y=33;y<=37;y++)put(cx-11,y,cz,B.MADERAOSC);
 put(cx-10,37,cz,B.LADRILLO);put(cx-9,37,cz,B.LADRILLO);put(cx-10,36,cz,B.LADRILLO);
 for(x=cx-8;x<=cx+8;x++){put(x,14,z0+2,B.TABLON);put(x,15,z0+2,B.TABLON)}
 for(x=cx-8;x<=cx+8;x+=3)put(x,14,z0+3,B.MADERAOSC);
 put(cx+6,14,z0+1,B.COFRE);cofre(ctx,cx+6,14,z0+1,[90,92,0,0,0,0,0,0,0]); /* red, mermelada */
 var mesas=[[cx-6,cz+3],[cx+6,cz+3],[cx-6,cz-4],[cx+6,cz-4]];
 for(i=0;i<mesas.length;i++){
  var mx=mesas[i][0],mz=mesas[i][1];
  put(mx,14,mz,B.MADERAOSC);put(mx,15,mz,B.TABLON);
  put(mx+1,14,mz,B.LANA);put(mx-1,14,mz,B.LANA);
 }
 for(i=0;i<4;i++)put(cx-8+i*5,25,cz,B.LINTERNA);
 put(cx,25,cz+6,B.LINTERNA);put(cx,25,cz-6,B.LINTERNA);
 for(i=0;i<3;i++){put(cx-2+i,16,z0+2,B.TERRACOTA);put(cx-2+i,17,z0+2,B.ORO)}
}

/* --- el Cubo de Chum: cubo de metal con tapa, asa y cartel de neón --- */
function cubo(ctx,put,get,cx,cz){
 var x,y,z;
 for(y=14;y<=28;y++)for(x=cx-8;x<=cx+8;x++)for(z=cz-8;z<=cz+8;z++){
  var dx=Math.abs(x-cx),dz=Math.abs(z-cz);
  if(dx>7||dz>7||dx+dz>11)continue;
  var borde=(dx>=6||dz>=6||dx+dz>=10);
  if(!borde){put(x,y,z,B.AIRE);continue}
  put(x,y,z,(y>=21&&y<=22)?B.NEON:B.HORMIGON);
 }
 for(x=cx-6;x<=cx+6;x++)for(z=cz-6;z<=cz+6;z++)
  if(Math.abs(x-cx)+Math.abs(z-cz)<=9)put(x,13,z,B.HORMIGON);
 for(x=cx-9;x<=cx+9;x++)for(z=cz-9;z<=cz+9;z++)
  if(Math.abs(x-cx)+Math.abs(z-cz)<=13)put(x,29,z,B.HORMIGON);
 for(x=cx-9;x<=cx+9;x++){put(x,30,cz-9,B.HORMIGON);put(x,30,cz+9,B.HORMIGON)}
 for(y=30;y<=32;y++){put(cx-9,y,cz-9,B.NEON);put(cx+9,y,cz-9,B.NEON);put(cx-9,y,cz+9,B.NEON);put(cx+9,y,cz+9,B.NEON)}
 for(x=cx-9;x<=cx+9;x++)put(x,32,cz-9,B.NEON);
 for(y=14;y<=16;y++)for(x=cx-1;x<=cx+1;x++)for(z=cz+4;z<=cz+9;z++)put(x,y,z,B.AIRE);
 for(y=14;y<=17;y++){put(cx-2,y,cz+7,B.NEON);put(cx+2,y,cz+7,B.NEON)}
 LETREROS.push({t:'CUBO DE CHUM',sub:'EL CHICO PERCEBE',x:cx+.5,y:20.5,z:cz+8.06,w:11,h:3.4,rot:0});
 for(x=cx-5;x<=cx+5;x++)for(y=18;y<=23;y++)put(x,y,cz+7,B.MADERAOSC);
 put(cx,27,cz,B.LINTERNA);
 for(x=cx-4;x<=cx+4;x++)put(x,14,cz-4,B.TABLON);
 put(cx+3,14,cz-2,B.COFRE);cofre(ctx,cx+3,14,cz-2,[91,93,0,0,0,0,0,0,0]); /* cangreburger, medusa atrapada */
 put(cx-3,14,cz+2,B.LANA);put(cx-2,14,cz+2,B.LANA);
}

/* ============================ PARTE VIVA / JUEGO ==========================
   Solo se activa en el mundo 'bob'. Añade a la escena del motor: la lámina de
   agua vista desde abajo, los carteles con letras, las medusas que se mueven,
   peces, burbujas; y el HUD con la red para atrapar medusas.
   ========================================================================= */
var RT={listo:false,grupo:null,medusas:[],peces:[],atrapadas:0,total:0,actx:null,avisoT:0,burb:null,
 chispazos:0,danio:0,bloqHasta:0,enfados:0,mermelada:0,cebos:0,atraidas:0};

/* ================== v9: columna izquierda de paneles ======================
   Regla del publicador (Sam, 9 dic 2026) para TODOS los mundos: el motor se
   queda con el centro de la pantalla, el minimapa (arriba a la derecha), el
   joystick (abajo a la izquierda), la barra de objetos y los corazones (abajo)
   y la columna derecha de botones. Los paneles del mundo viven SOLO en la
   columna izquierda, apilados, sin encimarse entre ellos ni con nada del motor.

   Este bloque mide el motor en vivo (joystick, aviso de objetivo del motor al
   16% de alto, tip al 22%, nombre y etiqueta de version) y coloca los paneles
   de Bob en la franja libre de la izquierda. Se recalcula al crear, al girar o
   cambiar de tamano y en el tick (cada 400 ms), asi que tambien aguanta el
   notch y la barra del navegador. Ningun panel se come el toque: todos van con
   pointer-events:none salvo los dos botones. */
var COL={x:8,w:142,gap:6,top:0,bottom:0};
var COL_PANELES=['bobHud','bobMisiones','bobAviso','bobMision'];
var COL_BOTONES=['bobPedir','bobEntregar'];

function colRectVisible(e){
 if(!e)return null;
 var cs;try{cs=getComputedStyle(e)}catch(x){return null}
 if(!cs||cs.display==='none'||cs.visibility==='hidden'||+cs.opacity===0)return null;
 var r;try{r=e.getBoundingClientRect()}catch(x){return null}
 if(!r||r.width<2||r.height<2)return null;
 return r;
}
function colMedir(){
 var W=window.innerWidth||360,H=window.innerHeight||800;
 var x=COL.x,w=Math.min(COL.w,Math.max(110,Math.round(W*0.42)));
 if(x+w>W-116)w=Math.max(96,W-116-x);      /* nunca llegar al minimapa (100 px + margen) */
 /* arriba: debajo del aviso de objetivo del motor (top 16%) y del tip (22%) */
 var arriba=Math.round(H*0.22)+50;
 var abajo=H-8;
 var st=colRectVisible(document.getElementById('stick'));
 if(st&&st.top>arriba)abajo=Math.min(abajo,st.top-8);
 var arribaIzq=['verTag','hud','tip'];
 for(var i=0;i<arribaIzq.length;i++){
  var r=colRectVisible(document.getElementById(arribaIzq[i]));
  if(!r)continue;
  if(r.right>x&&r.left<x+w&&r.bottom>arriba-2)arriba=r.bottom+6;
 }
 if(abajo-arriba<150)abajo=Math.min(H-6,arriba+150);
 return {x:x,w:w,top:arriba,bottom:abajo};
}
function colEstilo(el,w){
 el.style.position='fixed';el.style.left=COL.x+'px';el.style.right='auto';
 el.style.width=w+'px';el.style.maxWidth=w+'px';el.style.transform='none';
 el.style.margin='0';el.style.boxSizing='border-box';
}
function colocarPaneles(){
 if(typeof document==='undefined')return;
 var c=colMedir(),i,el,r;
 COL.x=c.x;COL.w=c.w;COL.top=c.top;COL.bottom=c.bottom;
 /* botones: pegados al fondo de la columna, de abajo hacia arriba */
 var b=c.bottom,btop=c.top;
 for(i=COL_BOTONES.length-1;i>=0;i--){
  el=document.getElementById(COL_BOTONES[i]);if(!el)continue;
  colEstilo(el,c.w);el.style.top='0px';
  r=colRectVisible(el);
  if(!r)continue;
  b=Math.max(btop,b-r.height);
  el.style.top=b+'px';
  b=Math.max(btop,b-COL.gap);
 }
 var techoBotones=b;                      /* lo que queda libre para los paneles */
 /* paneles: de arriba hacia abajo, apilados */
 var y=c.top,alt=[],total=0;
 for(i=0;i<COL_PANELES.length;i++){
  el=document.getElementById(COL_PANELES[i]);if(!el)continue;
  colEstilo(el,c.w);el.style.top='0px';
  r=colRectVisible(el);
  if(!r)continue;
  alt.push({el:el,h:r.height});
  total+=r.height+COL.gap;
 }
 if(alt.length&&y+total>techoBotones-4)y=Math.max(4,techoBotones-4-total);
 for(i=0;i<alt.length;i++){
  alt[i].el.style.top=y+'px';
  y+=alt[i].h+COL.gap;
 }
}
var colT=0;
function colocarSi(){                 /* version barata para el tick */
 var n=performance.now();
 if(n-colT<400)return;
 colT=n;colocarPaneles();
}
/* Medusas: tres tamaños. El aro de la red mide 0.10 de radio; una chica (0.34)
   cabe de sobra, la grande (0.78) no entra y cuesta. El color cambia con el
   tamaño para distinguirlas de lejos. */
var TAMS=[{t:0.28,c:0xffb3e0,n:'chica'},{t:0.45,c:0xff5fc8,n:'mediana'},{t:0.68,c:0xb44bff,n:'grande'}];
var DANIO_MEDUSA=2;      // puntos de vida por descarga (me.hp arranca en 20 = 10 corazones)
var ENFADO_SEG=8;        // segundos que persigue una medusa enojada
var ALCANCE_RED=30;      // alcance del lanzamiento de la red
var CHISPA_ESPERA=2.5;   // segundos entre descargas de la misma medusa
var CALMA_SEG=12;        // segundos que una medusa queda tranquila con la cangreburger
var MERMELADA=[1,2,3];
var ARO_R=0.115;          // radio del aro de la red (mundo), para la proporción con la medusa   // mermelada que da cada tamaño: chica, mediana, grande

function mundoActual(){try{return (window.__w&&window.__w.WORLD)||''}catch(e){return ''}}

function cartel(L){
 var cv=document.createElement('canvas');cv.width=1024;cv.height=256;
 var g=cv.getContext('2d');
 g.fillStyle='#181005';g.fillRect(0,0,1024,256);
 g.strokeStyle='#f2c14e';g.lineWidth=14;g.strokeRect(9,9,1006,238);
 g.textAlign='center';g.textBaseline='middle';
 var fs=L.sub?118:150;
 var fuente=function(s){return 'bold '+s+'px system-ui,"Segoe UI",Arial,sans-serif'};
 g.font=fuente(fs);
 var wpx=g.measureText(L.t).width;
 if(wpx>930){fs=Math.floor(fs*930/wpx);g.font=fuente(fs)}
 g.fillStyle='#ffe07a';g.fillText(L.t,512,L.sub?96:128);
 if(L.sub){g.font=fuente(92);g.fillStyle='#8fe3ff';g.fillText(L.sub,512,200)}
 var tex=new THREE.CanvasTexture(cv);
 tex.magFilter=THREE.LinearFilter;
 var malla=new THREE.Mesh(new THREE.PlaneGeometry(L.w,L.h),new THREE.MeshBasicMaterial({map:tex,fog:true}));
 malla.position.set(L.x,L.y,L.z);malla.rotation.y=L.rot||0;
 RT.grupo.add(malla);
}

function medusa(x,y,z,tam,col){
 var T=tam||TAMS[0], esc=T.t||0.34, colr=col||T.c;
 var g=new THREE.Group();
 var mat=new THREE.MeshBasicMaterial({color:colr,transparent:true,opacity:0.9,fog:true});
 var mat2=new THREE.MeshBasicMaterial({color:0xffd3f2,transparent:true,opacity:0.95,fog:true});
 var campana=new THREE.Mesh(new THREE.SphereGeometry(1,10,8,0,Math.PI*2,0,Math.PI*0.62),mat);
 campana.scale.set(1,0.92,1);g.add(campana);
 var borde=new THREE.Mesh(new THREE.TorusGeometry(0.96,0.14,6,14),mat2);
 borde.rotation.x=Math.PI/2;borde.position.y=-0.12;g.add(borde);
 var tent=[];
 for(var i=0;i<5;i++){
  var a=i*1.2566;
  var tb=new THREE.Mesh(new THREE.BoxGeometry(0.15,1.6,0.15),mat);
  tb.position.set(Math.cos(a)*0.62,-1.05,Math.sin(a)*0.62);
  g.add(tb);tent.push(tb);
 }
 g.scale.setScalar(esc);
 g.position.set(x,y,z);
 RT.grupo.add(g);
 return {g:g,campana:campana,tent:tent,base:y,fase:Math.random()*6.28,va:Math.random()*6.28,
  cx:x,cz:z,radio:2+Math.random()*4,viva:true,tam:esc,color:colr,tamNom:T.n,
  vel:2.8-esc*1.4,modo:'ronda',enfado:0,vuelta:0,proxChispa:0,calma:0};
}

function pez(x,y,z,col){
 var g=new THREE.Group();
 var m=new THREE.MeshBasicMaterial({color:col,fog:true});
 var cuerpo=new THREE.Mesh(new THREE.BoxGeometry(0.55,0.42,1.0),m);
 g.add(cuerpo);
 var cola=new THREE.Mesh(new THREE.BoxGeometry(0.1,0.45,0.35),m);
 cola.position.set(0,0,-0.6);g.add(cola);
 var ojo=new THREE.Mesh(new THREE.BoxGeometry(0.1,0.1,0.1),new THREE.MeshBasicMaterial({color:0x101010,fog:true}));
 ojo.position.set(0.2,0.1,0.42);g.add(ojo);
 g.position.set(x,y,z);
 RT.grupo.add(g);
 return {g:g,cx:x,cz:z,radio:3+Math.random()*6,v:0.35+Math.random()*0.5,fase:Math.random()*6.28,y:y};
}

function burbujas(n){
 var cv=document.createElement('canvas');cv.width=cv.height=32;
 var g=cv.getContext('2d');
 var gr=g.createRadialGradient(16,16,1,16,16,15);
 gr.addColorStop(0,'rgba(255,255,255,0.95)');
 gr.addColorStop(0.55,'rgba(190,235,255,0.45)');
 gr.addColorStop(1,'rgba(190,235,255,0)');
 g.fillStyle=gr;g.beginPath();g.arc(16,16,15,0,6.2832);g.fill();
 var tex=new THREE.CanvasTexture(cv);
 var pos=new Float32Array(n*3);
 for(var i=0;i<n;i++){pos[i*3]=Math.random()*120;pos[i*3+1]=14+Math.random()*32;pos[i*3+2]=Math.random()*120}
 var geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
 var mat=new THREE.PointsMaterial({size:0.5,map:tex,transparent:true,depthWrite:false,opacity:0.75,fog:true,sizeAttenuation:true});
 var pts=new THREE.Points(geo,mat);
 pts.frustumCulled=false;
 RT.grupo.add(pts);
 return {pts:pts,pos:pos,n:n};
}

function texturaAgua(){
 var cv=document.createElement('canvas');cv.width=cv.height=256;
 var g=cv.getContext('2d');
 g.fillStyle='#3f93c8';g.fillRect(0,0,256,256);
 for(var i=0;i<28;i++){
  var yy=i*9.3+Math.sin(i*0.9)*4;
  g.strokeStyle='rgba(190,235,255,'+(0.07+0.07*Math.abs(Math.sin(i*1.7))).toFixed(3)+')';
  g.lineWidth=2+(i%3);
  g.beginPath();
  for(var x=0;x<=256;x+=8)g.lineTo(x,yy+Math.sin(x/26+i)*5);
  g.stroke();
 }
 var t=new THREE.CanvasTexture(cv);
 t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(5,5);
 return t;
}
function plancton(n){
 var pos=new Float32Array(n*3);
 for(var i=0;i<n;i++){pos[i*3]=100+Math.random()*120;pos[i*3+1]=14+Math.random()*30;pos[i*3+2]=160+Math.random()*120}
 var geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
 var mat=new THREE.PointsMaterial({color:0xd8f4ff,size:0.16,transparent:true,opacity:0.5,depthWrite:false,fog:true});
 var pts=new THREE.Points(geo,mat);pts.frustumCulled=false;
 RT.grupo.add(pts);
 return {pts:pts,pos:pos,n:n};
}
function aviso(txt,ms){
 var el=document.getElementById('bobAviso');
 if(!el)return;
 el.textContent=txt;el.style.display='block';el.style.opacity='1';
 colocarPaneles();
 clearTimeout(RT.avisoT);clearTimeout(RT.avisoO);
 RT.avisoT=setTimeout(function(){
  el.style.opacity='0';
  RT.avisoO=setTimeout(function(){el.style.display='none';colocarPaneles()},380);
 },ms||2200);
}
function pitido(freq,dur){
 try{
  if(!RT.actx)RT.actx=new (window.AudioContext||window.webkitAudioContext)();
  var a=RT.actx,o=a.createOscillator(),g=a.createGain();
  o.type='sine';o.frequency.value=freq;
  g.gain.setValueAtTime(0.12,a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001,a.currentTime+(dur||0.18));
  o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+(dur||0.18));
 }catch(e){}
}
function pintarHud(){
 var el=document.getElementById('bobHud');
 if(!el)return;
 el.innerHTML=imgIcono(ICONO_MEDUSA,15)+'Medusas '+RT.atrapadas+'/'+RT.total;
}
/* ------------------------- atrapar y descargar ----------------------------- */
function distJugador(m){
 var W=window.__w,me=W&&W.me;if(!me||!m)return 1e9;
 var p=m.g.position;
 return Math.hypot(p.x-me.x,p.y-(me.y+1.1),p.z-me.z);
}
function atraparMedusa(m){
 if(!m||!m.viva)return false;
 m.viva=false;m.modo='atrapada';m.catchT=0.8;
 RT.atrapadas++;RT.sweepT=0.8;
 var mer=(m.tam<=0.36?MERMELADA[0]:(m.tam<=0.6?MERMELADA[1]:MERMELADA[2]));
 RT.mermelada+=mer;
 pintarHud();pitido(880,0.16);setTimeout(function(){pitido(1320,0.12)},90);
 if(RT.atrapadas>=RT.total){
  completarMision('medusas','¡Misión cumplida! Atrapaste las '+RT.total+' medusas');
 }else aviso('¡Medusa atrapada! '+RT.atrapadas+' de '+RT.total+' · +'+mer+' de mermelada');
 return true;
}
/* la cangreburger como señoelo: las medusas se acercan tranquilas */
function ofrecerBurger(){
 if(!RT.burgers){aviso('No tienes cangreburgers: pídelas en el mostrador del Crustáceo');pitido(200,0.12);return false}
 RT.burgers--;pintarHud();
 var n=0,i;
 for(i=0;i<RT.medusas.length;i++){
  var m=RT.medusas[i];if(!m.viva)continue;
  if(distJugador(m)<=30){m.modo='calma';m.calmaFin=(performance.now()/1000)+CALMA_SEG;m.proxChispa=0;n++}
 }
 RT.cebos=(RT.cebos||0)+1;RT.atraidas=(RT.atraidas||0)+n;
 aviso('Ofreces la cangreburger: '+n+' medusas se acercan tranquilas · quedan '+RT.burgers,2800);
 pitido(660,0.1);setTimeout(function(){pitido(880,0.1)},110);
 return true;
}
/* compatibilidad: la red lanza al más cercano dentro del alcance */
function atrapar(){
 var mejor=null,md=1e9,i;
 for(i=0;i<RT.medusas.length;i++){
  var m=RT.medusas[i];if(!m.viva)continue;
  var d=distJugador(m);
  if(d<md){md=d;mejor=m}
 }
 if(!mejor||md>ALCANCE_RED){aviso('Acércate a una medusa: brillan de rosa y flotan');pitido(180,0.1);return false}
 return atraparMedusa(mejor);
}
/* enojar: persigue al jugador un rato y luego vuelve a su ronda */
function enfadar(m,seg){
 if(!m||!m.viva)return false;
 if(m.modo!=='enfado')RT.enfados=(RT.enfados||0)+1;
 m.modo='enfado';m.enfadoFin=(performance.now()/1000)+(seg||ENFADO_SEG);m.proxChispa=0;
 aviso('¡La medusa se enojó! Usa la red o aléjate',1800);
 pitido(320,0.1);setTimeout(function(){pitido(240,0.1)},110);
 return true;
}
/* descarga eléctrica: rayo visible, chispas y vida */
function chispazo(m){
 var W=window.__w,me=W&&W.me;if(!me||!m||!m.viva)return false;
 var ahora=performance.now()/1000;
 if(ahora<m.proxChispa)return false;
 m.proxChispa=ahora+CHISPA_ESPERA;
 var p=m.g.position;
 try{
  var pts=[],n=7,i,f;
  for(i=0;i<=n;i++){
   f=i/n;
   var x=p.x+(me.x-p.x)*f,y=p.y+(me.y+1.1-p.y)*f,z=p.z+(me.z-p.z)*f;
   if(i>0&&i<n){x+=(Math.random()-0.5)*0.4;y+=(Math.random()-0.5)*0.4;z+=(Math.random()-0.5)*0.4}
   pts.push(new THREE.Vector3(x,y,z));
  }
  var geo=new THREE.BufferGeometry().setFromPoints(pts);
  var ln=new THREE.Line(geo,new THREE.LineBasicMaterial({color:0xaef0ff,transparent:true,opacity:0.95,fog:false}));
  RT.grupo.add(ln);
  setTimeout(function(){try{RT.grupo.remove(ln);geo.dispose();ln.material.dispose()}catch(e){}},340);
 }catch(e){}
 try{var c0=m.color;m.campana.material.color.setHex(0xffffff);
  setTimeout(function(){try{m.campana.material.color.setHex(c0)}catch(e){}},180)}catch(e){}
 chispas(p);
 RT.chispazos++;RT.danio+=DANIO_MEDUSA;
 pitido(140,0.12);setTimeout(function(){pitido(90,0.16)},80);
 /* el daño va por el motor: window.__w.hurt (la función global 'hurt' no existe) */
 var H=window.__w&&window.__w.hurt;
 if(typeof H==='function'){try{H(DANIO_MEDUSA)}catch(e){}}
 else{me.hp=Math.max(0,me.hp-DANIO_MEDUSA)}
 if(m.modo!=='enfado')enfadar(m);
 return true;
}
/* chispas: trocitos que salen de la medusa y se apagan */
function chispas(p){
 RT.chispas=RT.chispas||[];
 for(var i=0;i<7;i++){
  var mm=new THREE.Mesh(new THREE.BoxGeometry(0.09,0.09,0.09),
   new THREE.MeshBasicMaterial({color:0xd8f6ff,fog:false,transparent:true,opacity:1}));
  mm.position.set(p.x,p.y,p.z);
  RT.grupo.add(mm);
  RT.chispas.push({m:mm,t:0.45,
   vx:(Math.random()-0.5)*3.4,vy:(Math.random()-0.2)*3.4,vz:(Math.random()-0.5)*3.4});
 }
}
/* proyección de una medusa a la pantalla: centro y radio de toque en px */
function puntoMedusa(m){
 var W=window.__w;if(!W||!W.camera||!m)return null;
 var cam=W.camera,p=m.g.position;
 var v=new THREE.Vector3(p.x,p.y,p.z);
 var d=cam.position.distanceTo(v);
 v.project(cam);
 if(v.z>1)return null;
 var w=window.innerWidth,h=window.innerHeight;
 var fov=cam.fov*Math.PI/180;
 var rpx=(m.tam/d)*(h/2)/Math.tan(fov/2);
 return {x:(v.x*0.5+0.5)*w,y:(-v.y*0.5+0.5)*h,r:Math.max(26,rpx*1.1),d:d};
}
function medusaEnPunto(cx,cy){
 var mejor=null,md=1e9,i;
 for(i=0;i<RT.medusas.length;i++){
  var m=RT.medusas[i];if(!m.viva)continue;
  var s=puntoMedusa(m);if(!s)continue;
  var dd=Math.hypot(s.x-cx,s.y-cy);
  if(dd<=s.r&&dd<md){md=dd;mejor=m}
 }
 return mejor;
}
function vivaMasCerca(radio){
 var mejor=null,md=radio,i;
 for(i=0;i<RT.medusas.length;i++){
  var m=RT.medusas[i];if(!m.viva)continue;
  var d=distJugador(m);
  if(d<md){md=d;mejor=m}
 }
 return mejor;
}

function crearHud(){
 if(document.getElementById('bobHud'))return;
 /* v9: los paneles nacen sin coordenadas; colocarPaneles() las pone en la
    columna izquierda (left/top los calcula el medidor, no el CSS). */
 var hud=document.createElement('div');hud.id='bobHud';
 hud.style.cssText='position:fixed;z-index:6;font-family:system-ui,sans-serif;'+
  'background:#0a2b4acc;color:#fff;padding:6px 8px;border-radius:12px;font-weight:800;font-size:11px;'+
  'line-height:1.42;border:2px solid #7fe3ff88;display:none;pointer-events:none;'+
  'text-shadow:0 1px 2px #000;text-align:left;overflow:hidden';
 document.body.appendChild(hud);
 /* Sin boton "RED" en pantalla: Sam quiere cargar la red en la mano y atrapar
    con ella. La unica forma de lanzar la red es tenerla elegida en la barra. */
 var av=document.createElement('div');av.id='bobAviso';
 av.style.cssText='position:fixed;z-index:6;font-family:system-ui,sans-serif;'+
  'background:#0a2b4add;color:#fff;padding:7px 8px;border-radius:12px;font-weight:800;font-size:11px;'+
  'line-height:1.4;text-align:left;opacity:0;transition:opacity .35s;pointer-events:none;'+
  'border:2px solid #7fe3ff66;display:none';
 document.body.appendChild(av);
 colocarPaneles();
}

function arrancar(){
 var W=window.__w;
 if(!W||!W.WORLD||!W.camera){setTimeout(arrancar,250);return}
 if(mundoActual()!=='bob')return;
 if(RT.listo)return;
 var scene=W.camera.parent;
 if(!scene||typeof THREE==='undefined'){setTimeout(arrancar,300);return}
 RT.listo=true;
 /* v9: la columna izquierda se recalcula al girar, al cambiar de tamano y cada
    poco por si el motor mueve el joystick o aparece la barra del navegador */
 try{
  window.addEventListener('resize',colocarPaneles);
  window.addEventListener('orientationchange',function(){setTimeout(colocarPaneles,260)});
  setInterval(colocarPaneles,1500);
 }catch(e){}
 /* barridos del mundo entero al entrar: las ediciones retenidas del canal
    (agua incluida) llegan al conectar, unos segundos despues de arrancar */
 [1500,4000,9000,16000,30000].forEach(function(ms){setTimeout(function(){try{secarTodo(window.__w)}catch(e){}},ms)});
 RT.grupo=new THREE.Group();scene.add(RT.grupo);
 var i;

 // 1) lámina del mar vista desde abajo (el motor solo pinta la cara de arriba)
 var texAgua=texturaAgua();
 var sup=new THREE.Mesh(new THREE.PlaneGeometry(360,360),
  new THREE.MeshBasicMaterial({map:texAgua,color:0x9fd6f5,transparent:true,opacity:0.82,side:THREE.DoubleSide,depthWrite:false,fog:true}));
 sup.rotation.x=-Math.PI/2;sup.position.set(160,47.5,160);sup.renderOrder=1;
 RT.grupo.add(sup);RT.sup=sup;RT.texAgua=texAgua;
 // sin nubes ni estrellas: aquí se mira desde el fondo del mar
 try{scene.traverse(function(o){
  if(o.isMesh&&o.material&&o.material.fog===false&&Math.abs((o.material.opacity||0)-0.88)<0.001)o.visible=false;
  if(o.isPoints&&o.material&&o.material.fog===false&&o.material.size===2.2)o.visible=false;
 })}catch(e){}

 // 2) carteles con letras
 var Ls=(window.__bobLetreros||[]);for(i=0;i<Ls.length;i++){try{cartel(Ls[i])}catch(e){}}

 // 3) medusas: 8 en el campo + 4 cerca del camino
 /* tamaños: 8 chicas fáciles, 3 medianas y 1 grande que cuesta */
 var TAM_CAMPO=[0,0,1,0,0,1,0,2];
 var campo=[];
 for(i=0;i<8;i++){
  var mx=LUG.medusas[0]-28+((i%4)*19)+Math.floor(Math.random()*10);
  var mz=LUG.medusas[1]-44+Math.floor(i/4)*52+Math.floor(Math.random()*16);
  campo.push([mx,16+Math.random()*9,mz,TAMS[TAM_CAMPO[i]]]);
 }
 campo.push([LUG.spawn[0]-12,17,LUG.spawn[1]-14,TAMS[0]]);
 campo.push([LUG.pina[0]+11,18,LUG.pina[1]-6,TAMS[1]]);
 campo.push([LUG.crust[0]+18,17,LUG.crust[1]+4,TAMS[0]]);
 campo.push([LUG.pato[0]-12,19,LUG.pato[1]+6,TAMS[0]]);
 for(i=0;i<campo.length;i++)RT.medusas.push(medusa(campo[i][0],campo[i][1],campo[i][2],campo[i][3]));
 RT.total=RT.medusas.length;

 // 4) peces
 var cols=[0xffa733,0xff6b4a,0x7ee8ff,0xffe066,0xff9ad5,0x9dff8a];
 for(i=0;i<10;i++){
  var px=LUG.spawn[0]-40+Math.random()*80,pz=LUG.spawn[1]-70+Math.random()*80;
  RT.peces.push(pez(px,15+Math.random()*6,pz,cols[i%cols.length]));
 }
 // 5) burbujas
 RT.burb=burbujas(340);RT.plancton=plancton(700);

 // posición de salida: en la calle, delante del arco, mirando al pueblo
 try{var me0=W.me;me0.x=LUG.spawn[0]+.5;me0.y=14.2;me0.z=LUG.spawn[1]-.5;
  me0.yaw=0.14;me0.pitch=0.02;me0.vx=0;me0.vy=0;me0.vz=0}catch(e){}

 crearHud();pintarHud();

 // 6) bucle propio
 var t0=performance.now();
 function paso(t){
  var dt=Math.min(0.05,(t-t0)/1000);t0=t;
  try{tick(dt,t/1000)}catch(e){}
  requestAnimationFrame(paso);
 }
 requestAnimationFrame(paso);
}

/* la mano del nucleo es un cubo de color: con la red o la cangreburger en la
   mano se esconde ese cubo y se dibuja el icono del objeto, para que se vea lo
   que se lleva. */
var MANO={cubos:[],sprites:{},red:null};
/* la red de verdad, en 3D en la mano: mango, aro y copa de malla */
function red3D(){
 var g=new THREE.Group();
 var madera=new THREE.MeshBasicMaterial({color:0x8a5a2b,fog:false});
 var mango=new THREE.Mesh(new THREE.BoxGeometry(0.024,0.024,0.32),madera);
 mango.position.set(0,0,0.06);g.add(mango);
 var aro=new THREE.Mesh(new THREE.TorusGeometry(0.115,0.012,6,18),
  new THREE.MeshBasicMaterial({color:0xdff3ff,fog:false}));
 aro.rotation.x=Math.PI/2;aro.position.set(0,0,-0.13);g.add(aro);
 var copa=new THREE.Mesh(new THREE.CylinderGeometry(0.112,0.02,0.20,12,1,true),
  new THREE.MeshBasicMaterial({color:0x9fd6f5,transparent:true,opacity:0.42,side:THREE.DoubleSide,fog:false}));
 copa.rotation.x=-Math.PI/2;copa.position.set(0,0,-0.225);g.add(copa);
 for(var i=1;i<=3;i++){
  var rr=0.112*(1-i/4.2);
  var an=new THREE.Mesh(new THREE.TorusGeometry(rr,0.0045,4,12),
   new THREE.MeshBasicMaterial({color:0xcdeeff,fog:false}));
  an.rotation.x=Math.PI/2;an.position.set(0,0,-0.13-0.047*i);g.add(an);
 }
 return g;
}
function ajustarMano(W){
 try{
  var cam=W&&W.camera;if(!cam||!cam.children)return;
  var me=W.me;if(!me||!me.hot)return;
  var t=me.hot[me.slot]|0;
  var nuestro=(t===ID_RED||t===ID_BURGER);
  var i,c;
  for(i=0;i<cam.children.length;i++){
   c=cam.children[i];
   if(!c.geometry||!c.geometry.parameters)continue;
   var w=c.geometry.parameters.width;
   if(typeof w==='number'&&Math.abs(w-0.2)<1e-6&&MANO.cubos.indexOf(c)<0)MANO.cubos.push(c);
  }
  /* el nucleo vuelve a poner hand.visible=true en cada fotograma: se apaga por
     material (opacidad 0), que el nucleo no toca */
  for(i=0;i<MANO.cubos.length;i++){
   var cu=MANO.cubos[i];
   if(cu.material){
    if(cu.material.transparent!==true){cu.material.transparent=true;cu.material.needsUpdate=true}
    cu.material.opacity=nuestro?0:1;
   }else{cu.visible=!nuestro}
  }
  for(var k in MANO.sprites)MANO.sprites[k].visible=false;
  if(!nuestro){if(MANO.red)MANO.red.visible=false;return}
  if(t===ID_RED){
   if(!MANO.red)MANO.red=red3D();
   if(MANO.red.parent!==cam)cam.add(MANO.red);
   /* en vertical el campo de visión es estrecho: a x=0.30 la red queda FUERA de
      pantalla (por eso Sam no veía nada en la mano). Aquí sí entra. */
   /* barrido: al atrapar, la red pasa por delante del punto de mira para que la
      medusa se vea DENTRO del aro; luego vuelve a su sitio */
   var sw=RT.sweepT||0,f=0;
   if(sw>0){
    if(sw>0.58)f=(0.8-sw)/0.22;
    else if(sw>0.34)f=1;
    else f=sw/0.34;
    if(f<0)f=0;if(f>1)f=1;
   }
   MANO.red.position.set(0.115+(0.0-0.115)*f,-0.235+(-0.02+0.235)*f,-0.55+(-0.50+0.55)*f);
   MANO.red.rotation.set(0.12+(0.02-0.12)*f,-0.30+0.30*f,0.16-0.16*f);
   MANO.red.scale.setScalar(0.95+0.05*f);
   MANO.red.visible=true;
  }else if(MANO.red)MANO.red.visible=false;
  if(t!==ID_BURGER)return;
  var sp=MANO.sprites[t];
  if(!sp){
   var tex=new THREE.TextureLoader().load(t===ID_RED?ICONO_RED:ICONO_BURGER);
   tex.magFilter=THREE.NearestFilter;tex.minFilter=THREE.NearestFilter;
   sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthTest:false,depthWrite:false}));
   sp.scale.set(.3,.3,1);sp.position.set(.12,-.26,-.5);
   MANO.sprites[t]=sp;cam.add(sp);
  }
  sp.visible=true;
 }catch(e){}
}

function tick(dt,t){
 var W=window.__w;if(!W||mundoActual()!=='bob')return;
 if(RT.sweepT>0)RT.sweepT=Math.max(0,RT.sweepT-dt);
 RT.t=t;   // reloj del juego (segundos), para medir sin depender de los FPS
 var me=W.me,i;
 RT.tMano=(RT.tMano||0)+dt;
 if(RT.tMano>0.05){RT.tMano=0;ajustarMano(W)}
 var nm=document.getElementById('nm');
 var jugando=nm&&getComputedStyle(nm).display==='none';
 var hud=document.getElementById('bobHud');
 if(hud)hud.style.display=jugando?'block':'none';
 colocarSi();

 // aire: traje de buceo (sin esto el motor ahoga a los 15 s bajo el agua)
 if(me&&typeof me.air==='number'&&me.air<4)me.air=10;

 for(i=0;i<RT.medusas.length;i++){
  var m=RT.medusas[i];if(!m.viva)continue;
  var p=m.g.position;
  if(m.modo==='atrapada'){
   /* la red barre y se la lleva: se ve dentro del aro y luego desaparece */
   m.catchT-=dt;
   var camA=W.camera,fw=new THREE.Vector3();
   camA.getWorldDirection(fw);
   var tx=camA.position.x+fw.x*1.55,ty=camA.position.y+fw.y*1.55-0.075,tz=camA.position.z+fw.z*1.55;
   var kk=Math.min(1,dt*7);
   p.x+=(tx-p.x)*kk;p.y+=(ty-p.y)*kk;p.z+=(tz-p.z)*kk;
   m.g.scale.setScalar(m.tam*Math.max(0.35,m.catchT/0.6));
   m.g.rotation.y+=dt*6;
   if(m.catchT<=0){try{RT.grupo.remove(m.g)}catch(e){}m.modo='muerta'}
   continue;
  }
  if(m.modo==='calma'){
   /* tranquila con la cangreburger: se acerca al jugador y flota cerca */
   var kx=me.x-p.x,kz=me.z-p.z,ky=(me.y+1.1)-p.y;
   var kL=Math.hypot(kx,kz)||1;
   if(kL>1.6){p.x+=kx/kL*Math.min(2.4,kL*1.2)*dt;p.z+=kz/kL*Math.min(2.4,kL*1.2)*dt}
   p.y+=Math.max(-1.0,Math.min(1.0,ky))*dt*0.8;
   if(performance.now()/1000>m.calmaFin){m.modo='vuelta';m.vuelta=0}
  }else if(m.modo==='enfado'){
   /* enojada: persigue al jugador */
   var ex=me.x-p.x,ez=me.z-p.z,ey=(me.y+1.1)-p.y;
   var eL=Math.hypot(ex,ez)||1;
   if(eL>0.85){p.x+=ex/eL*m.vel*dt;p.z+=ez/eL*m.vel*dt}
   p.y+=Math.max(-1.4,Math.min(1.4,ey))*dt*1.1;
   if(performance.now()/1000>m.enfadoFin){m.modo='vuelta';m.vuelta=0}
  }else if(m.modo==='vuelta'){
   /* se calma: regresa a su ronda */
   var ox=m.cx+Math.cos(t*0.35+m.va)*m.radio;
   var oy=m.base+Math.sin(t*1.2+m.fase)*0.7;
   var oz=m.cz+Math.sin(t*0.35+m.va)*m.radio;
   var ff=Math.min(1,dt*1.3);
   p.x+=(ox-p.x)*ff;p.y+=(oy-p.y)*ff;p.z+=(oz-p.z)*ff;
   m.vuelta+=dt;
   if(Math.hypot(ox-p.x,oy-p.y,oz-p.z)<0.4||m.vuelta>4)m.modo='ronda';
  }else{
   p.y=m.base+Math.sin(t*1.2+m.fase)*0.7;
   p.x=m.cx+Math.cos(t*0.35+m.va)*m.radio;
   p.z=m.cz+Math.sin(t*0.35+m.va)*m.radio;
  }
  m.g.rotation.y=t*0.4+m.fase;
  m.campana.scale.set(1,0.9+0.1*Math.sin(t*2.4+m.fase),1);
  for(var k=0;k<m.tent.length;k++)m.tent[k].rotation.x=Math.sin(t*1.6+m.fase+k)*0.35;
  /* contacto: con red se atrapa, sin red descarga */
  if(me){
   var dd=distJugador(m);
   if(dd<m.tam+1.05){
    if(conRed()){atraparMedusa(m);continue}
    if(m.modo!=='calma')chispazo(m);
   }
  }
 }
 /* chispas de las descargas */
 if(RT.chispas&&RT.chispas.length){
  for(i=RT.chispas.length-1;i>=0;i--){
   var c=RT.chispas[i];
   c.t-=dt;
   if(c.t<=0){try{RT.grupo.remove(c.m)}catch(e){}RT.chispas.splice(i,1);continue}
   c.m.position.x+=c.vx*dt;c.m.position.y+=c.vy*dt;c.m.position.z+=c.vz*dt;
   c.vy-=6*dt;
   c.m.material.opacity=Math.max(0,c.t/0.45);
  }
 }
 for(i=0;i<RT.peces.length;i++){
  var f=RT.peces[i],q=f.g.position;
  q.x=f.cx+Math.cos(t*f.v+f.fase)*f.radio;
  q.z=f.cz+Math.sin(t*f.v+f.fase)*f.radio;
  q.y=f.y+Math.sin(t*0.8+f.fase)*0.5;
  f.g.rotation.y=-t*f.v-f.fase+Math.PI/2;
 }
 if(RT.texAgua){RT.texAgua.offset.x=(t*0.006)%1;RT.texAgua.offset.y=(t*0.004)%1}
 if(RT.plancton){
  var PP=RT.plancton,ps=PP.pos,px2=me?me.x:160,pz2=me?me.z:160;
  for(i=0;i<PP.n;i++){
   ps[i*3]+=Math.sin(t*0.5+i)*dt*0.15;
   ps[i*3+1]+=Math.sin(t*0.35+i*1.7)*dt*0.12;
   ps[i*3+2]+=Math.cos(t*0.45+i*0.7)*dt*0.15;
   if(Math.abs(ps[i*3]-px2)>40)ps[i*3]=px2-40+Math.random()*80;
   if(Math.abs(ps[i*3+2]-pz2)>40)ps[i*3+2]=pz2-40+Math.random()*80;
   if(ps[i*3+1]>44||ps[i*3+1]<14)ps[i*3+1]=14+Math.random()*30;
  }
  PP.pts.geometry.attributes.position.needsUpdate=true;
 }
 if(RT.burb){
  var B2=RT.burb,pos=B2.pos;
  var cx=me?me.x:160,cz=me?me.z:160;
  for(i=0;i<B2.n;i++){
   pos[i*3+1]+=dt*(1.2+((i%7)*0.22));
   if(pos[i*3+1]>46.5){pos[i*3+1]=14;pos[i*3]=cx-60+Math.random()*120;pos[i*3+2]=cz-60+Math.random()*120}
   if(Math.abs(pos[i*3]-cx)>62)pos[i*3]=cx-60+Math.random()*120;
   if(Math.abs(pos[i*3+2]-cz)>62)pos[i*3+2]=cz-60+Math.random()*120;
  }
  B2.pts.geometry.attributes.position.needsUpdate=true;
 }
}

/* ================== v2: personajes, monedas, cangreburguer, ambiente ================== */
function matB(c,op){return new THREE.MeshBasicMaterial({color:c,fog:true,transparent:(op!=null),opacity:(op==null?1:op)})}
function caja(w,h,d,c,op){return new THREE.Mesh(new THREE.BoxGeometry(w,h,d),matB(c,op))}
function esf(r,c,op){return new THREE.Mesh(new THREE.SphereGeometry(r,12,10),matB(c,op))}

/* ---- Patricio: cuerpo de estrella rosa ---- */
function figPatricio(){
 var g=new THREE.Group(),i;
 var s=new THREE.Shape(),R=1.0,r=0.46;
 for(i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,rr=(i%2===0)?R:r,x=Math.cos(a)*rr,y=Math.sin(a)*rr;
  if(i===0)s.moveTo(x,y);else s.lineTo(x,y)}
 s.closePath();
 var geo=new THREE.ExtrudeGeometry(s,{depth:0.44,bevelEnabled:false});geo.translate(0,0,-0.22);
 g.add(new THREE.Mesh(geo,matB(0xff9ec4)));
 var pant=caja(0.62,0.52,0.5,0x54c96a);pant.position.set(0,-0.6,0);g.add(pant);
 [-0.19,0.19].forEach(function(dx){
  var o=caja(0.22,0.25,0.1,0xffffff);o.position.set(dx,0.18,0.25);g.add(o);
  var p=caja(0.1,0.12,0.06,0x111111);p.position.set(dx,0.16,0.31);g.add(p);
 });
 var b=caja(0.32,0.06,0.06,0x8a2b4a);b.position.set(0,-0.12,0.25);g.add(b);
 g.userData.alto=2.4;
 return g;
}

/* ---- Calamardo: cabeza grande, nariz larga, camisa café ---- */
function figCalamardo(){
 var g=new THREE.Group();
 var t=0x9ad9c6;
 var cuerpo=caja(0.86,0.95,0.62,t);cuerpo.position.y=0.62;g.add(cuerpo);
 var camisa=caja(0.94,0.52,0.68,0xa9713f);camisa.position.y=0.5;g.add(camisa);
 var cabeza=caja(0.9,0.95,0.66,t);cabeza.position.y=1.62;g.add(cabeza);
 var nariz=caja(0.26,0.26,0.95,t);nariz.position.set(0,1.6,0.72);g.add(nariz);
 [-0.24,0.24].forEach(function(dx){
  var o=caja(0.26,0.3,0.1,0xffffff);o.position.set(dx,1.82,0.34);g.add(o);
  var p=caja(0.1,0.13,0.06,0x111111);p.position.set(dx,1.8,0.4);g.add(p);
  var cj=caja(0.3,0.07,0.08,0x6b3b1f);cj.position.set(dx,2.0,0.34);g.add(cj);
 });
 var boca=caja(0.4,0.07,0.06,0x4a2334);boca.position.set(0,1.34,0.34);g.add(boca);
 var brazo1=caja(0.2,0.75,0.2,t);brazo1.position.set(-0.55,0.7,0);g.add(brazo1);
 var brazo2=brazo1.clone();brazo2.position.x=0.55;g.add(brazo2);
 g.userData.alto=2.6;g.userData.brazos=[brazo1,brazo2];
 return g;
}

/* ---- Don Cangrejo: rojo, pinzas, ojos en palitos, pantalón azul ---- */
function figCangrejo(){
 var g=new THREE.Group(),R=0xe23b3b;
 var cuerpo=caja(1.0,0.95,0.7,R);cuerpo.position.y=0.95;g.add(cuerpo);
 var pant=caja(1.02,0.5,0.72,0x2f6fd0);pant.position.y=0.4;g.add(pant);
 [-0.26,0.26].forEach(function(dx){
  var pal=caja(0.14,0.34,0.14,R);pal.position.set(dx,1.6,0.1);g.add(pal);
  var o=esf(0.19,0xffffff);o.position.set(dx,1.84,0.12);g.add(o);
  var p=caja(0.1,0.12,0.06,0x111111);p.position.set(dx,1.85,0.28);g.add(p);
 });
 var boca=caja(0.46,0.1,0.08,0x7a1414);boca.position.set(0,0.78,0.36);g.add(boca);
 [-1,1].forEach(function(s){
  var br=caja(0.18,0.6,0.18,R);br.position.set(s*0.62,0.95,0.1);g.add(br);
  var pz=esf(0.3,R);pz.position.set(s*0.72,0.58,0.14);pz.scale.set(1,0.8,1);g.add(pz);
  var hue=caja(0.16,0.24,0.16,R);hue.position.set(s*0.72,0.36,0.14);g.add(hue);
 });
 var pinza=caja(0.5,0.4,0.4,R);pinza.position.set(0.0,0.0,0);g.userData.pinza=pinza;
 g.userData.alto=2.3;
 return g;
}

/* ---- Arenita: traje de buceo con casco y flor ---- */
function figArenita(){
 var g=new THREE.Group();
 var traje=0xdfe7ee;
 var cuerpo=caja(0.8,1.0,0.6,traje);cuerpo.position.y=0.85;g.add(cuerpo);
 var pierna1=caja(0.3,0.6,0.32,traje);pierna1.position.set(-0.2,0.3,0);g.add(pierna1);
 var pierna2=pierna1.clone();pierna2.position.x=0.2;g.add(pierna2);
 var casco=esf(0.62,0xc9d6e2,0.42);casco.position.y=1.75;g.add(casco);
 var cara=esf(0.42,0xc98b5a);cara.position.y=1.72;g.add(cara);
 [-0.15,0.15].forEach(function(dx){
  var o=caja(0.16,0.18,0.08,0xffffff);o.position.set(dx,1.78,0.34);g.add(o);
  var p=caja(0.08,0.09,0.05,0x111111);p.position.set(dx,1.77,0.39);g.add(p);
 });
 var oreja1=esf(0.15,0xc98b5a);oreja1.position.set(-0.44,1.95,0);g.add(oreja1);
 var oreja2=oreja1.clone();oreja2.position.x=0.44;g.add(oreja2);
 var flor=esf(0.13,0xba5fc8);flor.position.set(0.3,2.12,0.16);g.add(flor);
 var brazo1=caja(0.2,0.7,0.2,traje);brazo1.position.set(-0.5,0.95,0);g.add(brazo1);
 var brazo2=brazo1.clone();brazo2.position.x=0.5;g.add(brazo2);
 g.userData.alto=2.5;g.userData.brazos=[brazo1,brazo2];
 return g;
}

/* ---- burbuja de diálogo ---- */
function burbujaTexto(){
 var cv=document.createElement('canvas');cv.width=512;cv.height=160;
 var tex=new THREE.CanvasTexture(cv);
 var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthTest:false,fog:false}));
 sp.scale.set(3.4,1.06,1);sp.visible=false;sp.renderOrder=9;
 return {sp:sp,cv:cv,tex:tex,texto:''};
}
function pintarBurbuja(bb,txt){
 if(bb.texto===txt)return;bb.texto=txt;
 var cv=bb.cv,g=cv.getContext('2d');
 g.clearRect(0,0,cv.width,cv.height);
 g.fillStyle='#fffdf2';g.strokeStyle='#2b2b2b';g.lineWidth=7;
 var r=26,w=cv.width-10,h=cv.height-30;
 g.beginPath();
 g.moveTo(10+r,10);g.lineTo(10+w-r,10);g.quadraticCurveTo(10+w,10,10+w,10+r);
 g.lineTo(10+w,10+h-r);g.quadraticCurveTo(10+w,10+h,10+w-r,10+h);
 g.lineTo(cv.width/2+18,10+h);g.lineTo(cv.width/2,10+h+24);g.lineTo(cv.width/2-18,10+h);
 g.lineTo(10+r,10+h);g.quadraticCurveTo(10,10+h,10,10+h-r);
 g.lineTo(10,10+r);g.quadraticCurveTo(10,10,10+r,10);
 g.closePath();g.fill();g.stroke();
 g.fillStyle='#1b2733';g.font='bold 34px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';
 var lineas=txt.split('\n');
 for(var i=0;i<lineas.length;i++)g.fillText(lineas[i],cv.width/2,54+i*40);
 bb.tex.needsUpdate=true;
}

/* ---- personaje con patrulla, saludo y frases ---- */
function crearPersonaje(cfg){
 var g;
 if(cfg.tipo==='patricio')g=figPatricio();
 else if(cfg.tipo==='calamardo')g=figCalamardo();
 else if(cfg.tipo==='cangrejo')g=figCangrejo();
 else g=figArenita();
 g.position.set(cfg.x,14,cfg.z);
 RT.grupo.add(g);
 var bb=burbujaTexto();RT.grupo.add(bb.sp);
 var p={g:g,bb:bb,cfg:cfg,x:cfg.x,z:cfg.z,tx:cfg.x,tz:cfg.z,espera:Math.random()*2,
  fase:Math.random()*6.28,dijo:0,frase:-1,alto:g.userData.alto||2.4,
  brazoL:(g.userData.brazos||[])[0],brazoR:(g.userData.brazos||[])[1]};
 RT.personajes.push(p);
 return p;
}

function puntoLibre(x,z){
 var W=window.__w;if(!W||!W.get)return false;
 return W.get(Math.floor(x),13,Math.floor(z))!==0&&W.get(Math.floor(x),14,Math.floor(z))===0&&W.get(Math.floor(x),15,Math.floor(z))===0;
}
function lineaLibre(a,b){
 var n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/0.5),i,f;
 for(i=1;i<n;i++){f=i/n;if(!puntoLibre(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f))return false}
 return true;
}
function construirRuta(home,seed){
 var cands=[],i,a,r,x,z;
 var CENTRO=[160,205];
 for(i=0;i<200;i++){
  a=(i*2.399+seed*0.7)%6.283;r=4+((i*7+seed*13)%13);
  x=home[0]+Math.cos(a)*r;z=home[1]+Math.sin(a)*r;
  if(puntoLibre(x,z))cands.push([+x.toFixed(1),+z.toFixed(1)]);
 }
 for(i=0;i<120;i++){
  x=156+((i*5+seed)%9);z=186+((i*11+seed*3)%46);
  if(puntoLibre(x,z))cands.push([x,z]);
 }
 for(var f=0.3;f<=1.001;f+=0.14){
  x=home[0]+(CENTRO[0]-home[0])*f;z=home[1]+(CENTRO[1]-home[1])*f;
  if(puntoLibre(x,z))cands.push([+x.toFixed(1),+z.toFixed(1)]);
 }
 if(puntoLibre(CENTRO[0],CENTRO[1]))cands.push(CENTRO.slice());
 var ruta=[home.slice()],cur=home.slice(),k;
 function repetido(c){
  for(var q=0;q<ruta.length;q++)if(Math.hypot(ruta[q][0]-c[0],ruta[q][1]-c[1])<6)return true;
  return false;
 }
 for(k=0;k<7;k++){
  var opts=[];
  for(i=0;i<cands.length;i++){
   var c=cands[i],d=Math.hypot(c[0]-cur[0],c[1]-cur[1]);
   if(d<8||d>16)continue;
   if(repetido(c))continue;
   if(!lineaLibre(cur,c))continue;
   opts.push(c);
  }
  if(!opts.length)break;
  var pick=opts[(seed*3+k*5)%opts.length];
  ruta.push(pick);cur=pick;
 }
 var ult=ruta[ruta.length-1];
 if(Math.hypot(ult[0]-CENTRO[0],ult[1]-CENTRO[1])>10){
  var cerca=null,cd=1e9;
  for(i=0;i<cands.length;i++){
   var cc=cands[i],ddc=Math.hypot(cc[0]-ult[0],cc[1]-ult[1]);
   if(ddc<8||ddc>16)continue;if(!lineaLibre(ult,cc))continue;
   var alC=Math.hypot(cc[0]-CENTRO[0],cc[1]-CENTRO[1]);
   if(alC<cd){cd=alC;cerca=cc}
  }
  if(cerca&&cd<Math.hypot(ult[0]-CENTRO[0],ult[1]-CENTRO[1]))ruta.push(cerca);
 }
 if(ruta.length>2)ruta.push(home.slice());
 return ruta;
}

function cercaDeJugador(p){
 var me=window.__w.me;
 return Math.hypot(me.x-p.x,me.z-p.z)<p.cfg.radioSaludo;
}
function tickPersonajes(dt,t){
 var W=window.__w,me=W.me,i,j;
 var enc=RT.encuentro;
 if(enc&&t>enc.hasta){var q0=RT.personajes[enc.quien];if(q0)q0.bb.sp.visible=false;RT.encuentro=null;enc=null}
 for(i=0;i<RT.personajes.length;i++){
  var p=RT.personajes[i],cfg=p.cfg,g=p.g;
  var enCharla=false;
  if(enc&&(enc.a===i||enc.b===i))enCharla=true;
  var d=Math.hypot(me.x-p.x,me.z-p.z);
  var cerca=d<cfg.radioSaludo;
  if(enCharla){
   var otro=RT.personajes[enc.a===i?enc.b:enc.a];
   if(otro){
    var ang0=Math.atan2(otro.x-p.x,otro.z-p.z);
    g.rotation.y+=((ang0-g.rotation.y+Math.PI*3)%(Math.PI*2)-Math.PI)*Math.min(1,dt*5);
   }
   g.position.y=14+Math.sin(t*2.2+p.fase)*0.05;
  }else if(cerca){
   var ang=Math.atan2(me.x-p.x,me.z-p.z);
   g.rotation.y+=((ang-g.rotation.y+Math.PI*3)%(Math.PI*2)-Math.PI)*Math.min(1,dt*4);
   if(t-p.dijo>cfg.cadaFrase){
    p.dijo=t;p.frase=(p.frase+1)%cfg.frases.length;
    pintarBurbuja(p.bb,cfg.frases[p.frase]);
    p.bb.sp.visible=true;
    aviso(cfg.nombre+': '+cfg.frases[p.frase].replace('\n',' '),3400);
    pitido(520+Math.random()*120,0.08);
   }
   g.position.y=14+Math.sin(t*2.2+p.fase)*0.05;
  }else{
   p.bb.sp.visible=false;
   if(p.espera>0){p.espera-=dt}
   else{
    var ruta=p.ruta||[[cfg.x,cfg.z]];
    if(p.rIdx===undefined)p.rIdx=0;
    var dest=ruta[p.rIdx%ruta.length];
    var dx=dest[0]-p.x,dz=dest[1]-p.z,dd=Math.hypot(dx,dz);
    if(dd<0.45){p.rIdx=(p.rIdx+1)%ruta.length;p.espera=0.3+Math.random()*1.2}
    else{
     var v=cfg.vel*dt;
     p.x+=dx/dd*v;p.z+=dz/dd*v;
     g.position.x=p.x;g.position.z=p.z;
     var ang2=Math.atan2(dx,dz);
     g.rotation.y+=((ang2-g.rotation.y+Math.PI*3)%(Math.PI*2)-Math.PI)*Math.min(1,dt*6);
     g.position.y=14+Math.abs(Math.sin(t*7+p.fase))*0.09;
     if(p.brazoL)p.brazoL.rotation.x=Math.sin(t*7+p.fase)*0.5;
     if(p.brazoR)p.brazoR.rotation.x=-Math.sin(t*7+p.fase)*0.5;
    }
   }
  }
  var yb=g.position.y+p.alto+1.05;
  p.bb.sp.position.set(g.position.x,yb,g.position.z);
 }
 if(!RT.encuentro){
  for(i=0;i<RT.personajes.length;i++)for(j=i+1;j<RT.personajes.length;j++){
   var a=RT.personajes[i],b=RT.personajes[j];
   if(cercaDeJugador(a)||cercaDeJugador(b))continue;
   var dd2=Math.hypot(a.x-b.x,a.z-b.z);
   var key=i+'|'+j,ult=RT.parCharla[key]||-99;
   if(dd2<5&&t-ult>20){
    RT.parCharla[key]=t;
    var quien=(RT.nCharlas%2===0)?i:j;
    var q=RT.personajes[quien];
    var sal=q.cfg.saludos||['¡Hola!','¿Cómo va todo?'];
    var f=sal[RT.nCharlas%sal.length];
    pintarBurbuja(q.bb,f);q.bb.sp.visible=true;
    aviso(q.cfg.nombre+': '+f.replace('\n',' '),3600);
    pitido(620+Math.random()*90,0.07);
    RT.encuentro={a:i,b:j,quien:quien,hasta:t+3.8};
    RT.nCharlas++;
    break;
   }
  }
 }
}

function tickMonedas(dt,t){
 var me=window.__w.me;
 for(var i=0;i<RT.monedas3.length;i++){
  var c=RT.monedas3[i];if(!c.viva)continue;
  c.g.rotation.y=t*2.6+c.fase;
  c.g.position.y=c.y+Math.sin(t*2+c.fase)*0.14;
  if(Math.hypot(me.x-c.x,me.z-c.z)<2.0&&Math.abs(me.y-c.y)<3){
   c.viva=false;RT.grupo.remove(c.g);RT.monedas++;
   pintarHud();pitido(1180,0.09);setTimeout(function(){pitido(1560,0.07)},70);
  }
 }
}
function recogerCercana(){
 var me=window.__w.me,mejor=null,md=1e9;
 for(var i=0;i<RT.monedas3.length;i++){var c=RT.monedas3[i];if(!c.viva)continue;
  var d=Math.hypot(me.x-c.x,me.z-c.z);if(d<md){md=d;mejor=c}}
 if(mejor&&md<3.2){mejor.viva=false;RT.grupo.remove(mejor.g);RT.monedas++;pintarHud();pitido(1180,0.09);return true}
 return false;
}

/* ---- algas que se mueven ---- */
function texturaAlga(){
 var cv=document.createElement('canvas');cv.width=64;cv.height=128;
 var g=cv.getContext('2d');
 g.clearRect(0,0,64,128);
 for(var i=0;i<5;i++){
  var x=8+i*11+((i*37)%7);
  var grd=g.createLinearGradient(0,128,0,0);
  grd.addColorStop(0,'#1d6b3a');grd.addColorStop(0.5,'#3fa457');grd.addColorStop(1,'#79d06a');
  g.strokeStyle=grd;g.lineWidth=7;g.lineCap='round';
  g.beginPath();g.moveTo(x,128);
  g.quadraticCurveTo(x+10,90,x+4,58);
  g.quadraticCurveTo(x-2,34,x+8,6);
  g.stroke();
 }
 var t=new THREE.CanvasTexture(cv);t.magFilter=THREE.LinearFilter;return t;
}
/* ----------------------------- monedas del pueblo -------------------------
   v9: crearMoneda no existia y v2Init se cortaba ahi (ReferenceError en la
   linea del bucle de monedas): no nacian las monedas, no nacia el boton de
   pedir, no se creaban las algas y la mision de la cangreburger no se podia
   completar ("Te faltan monedas: necesitas 2"). Se repone con el contrato que
   ya esperaban tickMonedas() y recogerCercana(): {g,x,y,z,fase,viva}, con g
   colgado de RT.grupo. 24 monedas de oro, una por punto de la ruta del pueblo. */
var MONEDA_N=0;
function crearMoneda(x,y,z){
 var g=new THREE.Group();
 var oro=new THREE.MeshBasicMaterial({color:0xffd23f,fog:true});
 var canto=new THREE.MeshBasicMaterial({color:0xb8860b,fog:true});
 var disco=new THREE.Mesh(new THREE.CylinderGeometry(0.19,0.19,0.055,14),oro);
 disco.rotation.x=Math.PI/2;g.add(disco);
 var aro=new THREE.Mesh(new THREE.TorusGeometry(0.19,0.03,6,16),canto);
 g.add(aro);
 var brillo=new THREE.Mesh(new THREE.BoxGeometry(0.035,0.12,0.07),
  new THREE.MeshBasicMaterial({color:0xfff3b0,fog:true}));
 brillo.position.set(-0.06,0.03,0.03);g.add(brillo);
 g.position.set(x,y,z);
 RT.grupo.add(g);
 var m={g:g,x:x,y:y,z:z,fase:(MONEDA_N++)*0.7,viva:true};
 RT.monedas3.push(m);
 return m;
}
function crearAlgas(){
 var tex=texturaAlga();
 var mat=new THREE.MeshBasicMaterial({map:tex,transparent:true,side:THREE.DoubleSide,fog:true,alphaTest:0.2,opacity:0.92});
 var geo=new THREE.PlaneGeometry(1.15,2.5);
 var puntos=[[144,220],[145,221],[157,224],[176,226],[184,222],[190,214],[122,196],[124,206],
  [176,186],[180,184],[146,168],[174,170],[192,182],[204,180],[96,146],[100,144],
  [118,152],[122,150],[84,156],[90,158]];
 for(var i=0;i<puntos.length;i++){
  var m=new THREE.Mesh(geo,mat);
  m.position.set(puntos[i][0]+0.5,14+1.15,puntos[i][1]+0.5);
  m.rotation.y=Math.random()*3.14;
  RT.grupo.add(m);
  RT.algas.push({m:m,fase:Math.random()*6.28,base:m.rotation.y});
 }
}
function tickAlgas(t){
 for(var i=0;i<RT.algas.length;i++){
  var a=RT.algas[i];
  a.m.rotation.z=Math.sin(t*1.1+a.fase)*0.16;
  a.m.rotation.y=a.base+Math.sin(t*0.6+a.fase)*0.18;
 }
}

/* ---- sonido de fondo ---- */
function audioMar(){
 if(RT.audio)return;
 try{
  var AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  var ac=new AC();RT.audio=ac;
  var ma=ac.createGain();ma.gain.value=0.0;ma.connect(ac.destination);RT.audioGain=ma;
  var o1=ac.createOscillator();o1.type='sine';o1.frequency.value=54;
  var o2=ac.createOscillator();o2.type='sine';o2.frequency.value=81;
  var g2=ac.createGain();g2.gain.value=0.45;
  o1.connect(ma);o2.connect(g2);g2.connect(ma);o1.start();o2.start();
  var lfo=ac.createOscillator();lfo.type='sine';lfo.frequency.value=0.09;
  var lg=ac.createGain();lg.gain.value=0.012;lfo.connect(lg);lg.connect(ma.gain);lfo.start();
  var bp=ac.createBiquadFilter();bp.type='bandpass';bp.frequency.value=420;bp.Q.value=0.8;
  var ng=ac.createGain();ng.gain.value=0.0;bp.connect(ng);ng.connect(ac.destination);
  var buf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=buf.getChannelData(0);
  for(var i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*0.5;
  var src=ac.createBufferSource();src.buffer=buf;src.loop=true;src.connect(bp);src.start();
  RT.audioRuido=ng;
  try{ma.gain.setTargetAtTime(0.05,ac.currentTime,2.0)}catch(e){ma.gain.value=0.05}
  RT.audioT=0;
 }catch(e){RT.audio=null}
}
function tickAudio(dt,t){
 if(!RT.audio||!RT.audioRuido)return;
 RT.audioT=(RT.audioT||0)+dt;
 if(RT.audioT>1.4+Math.random()*3){
  RT.audioT=0;
  try{RT.audioRuido.gain.setTargetAtTime(0.02+Math.random()*0.03,RT.audio.currentTime,0.25);
   setTimeout(function(){try{RT.audioRuido.gain.setTargetAtTime(0.0,RT.audio.currentTime,0.4)}catch(e){}},420);
  }catch(e){}
 }
}

/* ---- pedir cangreburguer ---- */
function pedirBurger(){
 var W=window.__w,me=W.me;
 var d=Math.hypot(me.x-160.5,me.z-166);
 if(d>7){aviso('Acércate al mostrador del Crustáceo para pedir');pitido(180,0.1);return false}
 if(RT.monedas<2){aviso('Te faltan monedas: necesitas 2 (llevas '+RT.monedas+')');pitido(200,0.14);return false}
 RT.monedas-=2;RT.burgers++;
 pintarHud();pitido(700,0.1);setTimeout(function(){pitido(1000,0.12)},110);
 aviso('Don Cangrejo: ¡Aquí tienes tu cangreburguer! ('+RT.burgers+')',3200);
 var kr=RT.personajes[2];
 if(kr){pintarBurbuja(kr.bb,'¡Marchando una\ncangreburguer!');kr.bb.sp.visible=true;kr.dijo=performance.now()/1000}
 return true;
}

function v2Init(){
 if(RT.v2)return;RT.v2=true;
 var i;
 RT.personajes=[];RT.monedas3=[];RT.algas=[];
 RT.monedas=0;RT.burgers=0;
 RT.mis={medusas:false,burger:false};RT.parCharla={};RT.nCharlas=0;RT.encuentro=null;RT.misT=0;
 try{crearUiMisiones();crearPuntoEntrega()}catch(e){}

 crearPersonaje({tipo:'patricio',nombre:'Patricio',x:133,z:201,rango:4.5,vel:1.15,
  radioSaludo:6,cadaFrase:5.5,frases:['¿Vamos a atrapar\nmedusas?','Estoy en mi roca,\n¿o no?','¡Es el mejor día\ndel fondo del mar!']});
 crearPersonaje({tipo:'calamardo',nombre:'Calamardo',x:178,z:216,rango:4,vel:1.0,
  radioSaludo:6,cadaFrase:6,frases:['Baja la voz,\npor favor','Yo no pedí\nesta fiesta','¿Puedo volver\na mi casa?']});
 crearPersonaje({tipo:'cangrejo',nombre:'Don Cangrejo',x:160,z:167,rango:3.2,vel:0.9,
  radioSaludo:6.5,cadaFrase:5,frases:['¡Dinero! ¡Dinero!','¿Ya pagaste?','Una cangreburguer\npor 2 monedas']});
 crearPersonaje({tipo:'arenita',nombre:'Arenita',x:112,z:150,rango:3.5,vel:1.1,
  radioSaludo:6,cadaFrase:5.5,frases:['¡Las medusas son\nfascinantes!','Necesito mi\ntraje de buceo','¡Hola, Bob!']});
 /* v4: rutas propias por el pueblo y saludos al cruzarse */
 var SALUDOS=[['¡Hola, vecino!','¿Viste las medusas?','¡Qué buen día!'],
              ['Baja la voz, por favor','Otro día en el fondo del mar','Yo no pedí esta fiesta'],
              ['¡Dinero! ¡Dinero!','¿Ya pagaste?','¡Marchando otra!'],
              ['¡La ciencia es genial!','Esto hay que medirlo','¡Hola, terrícola!']];
 for(i=0;i<RT.personajes.length;i++){
  var pp=RT.personajes[i];
  pp.cfg.saludos=SALUDOS[i]||['¡Hola!'];
  pp.ruta=construirRuta([pp.cfg.x,pp.cfg.z],3+i*4);
  pp.rIdx=0;
 }
 pintarMisiones();

 var pos=[[160,246],[160,240],[160,234],[160,228],[160,222],[160,216],[160,210],[160,204],
  [160,198],[160,192],[160,186],[156,232],[164,226],[156,220],[164,214],
  [152,214],[148,218],[168,216],[176,212],[182,208],[186,204],[186,198],[190,192],[194,186]];
 for(i=0;i<pos.length;i++)crearMoneda(pos[i][0]+0.5,14.6,pos[i][1]+0.5);
 crearAlgas();

 // botón de pedir (v9: vive en la columna izquierda, encima del joystick)
 var b=document.createElement('button');b.id='bobPedir';
 b.style.cssText='position:fixed;z-index:6;display:none;align-items:center;justify-content:center;gap:4px;'+
  'height:40px;padding:0 8px;border-radius:14px;border:3px solid #fff8;background:#ffd23f;color:#3a2400;'+
  'font:800 12px system-ui;touch-action:manipulation;box-shadow:0 2px 10px #0006;white-space:nowrap;overflow:hidden';
 b.innerHTML='<span style="font-size:18px">&#127828;</span>Pedir (2 &#129689;)';
 b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();pedirBurger()});
 document.body.appendChild(b);
 RT.btnPedir=b;

 // audio: se arranca con el primer toque (el navegador lo exige)
 function primerToque(){audioMar();document.removeEventListener('pointerdown',primerToque);document.removeEventListener('keydown',primerToque)}
 document.addEventListener('pointerdown',primerToque);document.addEventListener('keydown',primerToque);

 // niebla un poco más cerrada: se siente el agua
 try{var sc=window.__w.camera.parent;if(sc&&sc.fog){sc.fog.color.setHex(0x1b6fa8);if(sc.fog.far>0&&sc.fog.far<400)sc.fog.far=Math.min(sc.fog.far,170)}}catch(e){}

 pintarHud();
}


/* ===== v4: misiones y vida en el pueblo ===== */
var PUNTO_ENTREGA=[168.5,176];
function misionesHechas(){var n=0;if(!RT.mis)return 0;if(RT.mis.medusas)n++;if(RT.mis.burger)n++;return n}
function completarMision(id,txt){
 if(!RT.mis||RT.mis[id])return;
 RT.mis[id]=true;
 /* v9.1: un solo mensaje al completar. Antes salian el aviso azul y el cartel
    amarillo con el mismo texto, uno encima del otro. Se queda el amarillo,
    que es el que mejor se lee en la columna izquierda. */
 var b=document.getElementById('bobMision');
 if(b){b.innerHTML=imgIcono(ICONO_CHECK,15)+' '+txt;b.style.display='block';colocarPaneles();clearTimeout(RT.misT);
  RT.misT=setTimeout(function(){b.style.display='none';colocarPaneles()},6500)}
 pitido(880,0.18);setTimeout(function(){pitido(1180,0.18)},150);setTimeout(function(){pitido(1560,0.3)},300);
 pintarHud();pintarMisiones();
}
function pintarMisiones(){
 var el=document.getElementById('bobMisiones');if(!el)return;
 var tot=(RT.total||0),hecho=(RT.mis||{});
 var l1=imgIcono(hecho.medusas?ICONO_CHECK:ICONO_NO,13)+' Atrapa las '+(tot?tot+' ':'')+'medusas';
 var l2=imgIcono(hecho.burger?ICONO_CHECK:ICONO_NO,13)+' Lleva la cangreburger a la mesa del Crustáceo';
 el.innerHTML='<div style="margin:0 0 3px">'+l1+'</div><div>'+l2+'</div>';
 colocarSi();
}
function crearUiMisiones(){
 if(document.getElementById('bobMisiones'))return;
 /* v9: lista de objetivos y aviso de mision, en la columna izquierda */
 var p=document.createElement('div');p.id='bobMisiones';
 p.style.cssText='position:fixed;z-index:6;background:rgba(8,40,64,.82);color:#eaf7ff;'+
  'font:700 11px/1.42 system-ui,sans-serif;padding:6px 8px;border-radius:12px;'+
  'pointer-events:none;text-align:left;border:2px solid #7fe3ff44';
 document.body.appendChild(p);
 var b=document.createElement('div');b.id='bobMision';
 b.style.cssText='position:fixed;z-index:6;display:none;'+
  'background:rgba(255,214,10,.96);color:#123;font:800 11.5px/1.4 system-ui,sans-serif;padding:8px;'+
  'border-radius:12px;text-align:left;box-shadow:0 4px 14px rgba(0,0,0,.35);pointer-events:none';
 document.body.appendChild(b);
 var e=document.createElement('div');e.id='bobEntregar';e.textContent='Entregar la cangreburger';
 e.style.cssText='position:fixed;z-index:6;display:none;background:#ffd60a;color:#123;'+
  'font:800 12px/1.25 system-ui,sans-serif;padding:9px 8px;border-radius:14px;border:3px solid #fff8;'+
  'box-shadow:0 3px 10px rgba(0,0,0,.35);text-align:center;'+
  'touch-action:manipulation;user-select:none;-webkit-user-select:none';
 e.addEventListener('pointerdown',function(ev){ev.preventDefault();entregarBurger()});
 document.body.appendChild(e);
 colocarPaneles();
}
function crearPuntoEntrega(){
 if(RT.aroEntrega||typeof THREE==='undefined')return;
 var an=new THREE.Mesh(new THREE.RingGeometry(0.85,1.15,24),
  new THREE.MeshBasicMaterial({color:0xffd60a,transparent:true,opacity:.8,side:THREE.DoubleSide,fog:true}));
 an.rotation.x=-Math.PI/2;an.position.set(PUNTO_ENTREGA[0],14.06,PUNTO_ENTREGA[1]);
 RT.grupo.add(an);RT.aroEntrega=an;
}
function entregarBurger(){
 var W=window.__w,me=W.me;
 if(!RT.mis)return false;
 if(RT.mis.burger){aviso('La cangreburger ya se entregó');return false}
 if(RT.burgers<1){aviso('Primero pide una cangreburger en el mostrador');pitido(200,0.12);return false}
 if(Math.hypot(me.x-PUNTO_ENTREGA[0],me.z-PUNTO_ENTREGA[1])>3.2){aviso('Lleva la cangreburger al aro amarillo del Crustáceo');return false}
 RT.burgers--;pintarHud();
 completarMision('burger','¡Misión cumplida! Entregaste la cangreburger en el Crustáceo');
 return true;
}
function tickMisiones(t){
 var W=window.__w;if(!W||!W.me)return;
 var me=W.me;
 var btn=document.getElementById('bobEntregar');
 if(btn){
  var cerca=Math.hypot(me.x-PUNTO_ENTREGA[0],me.z-PUNTO_ENTREGA[1])<3.2&&RT.burgers>0&&!RT.mis.burger;
  btn.style.display=cerca?'block':'none';
 }
 if(RT.aroEntrega){
  RT.aroEntrega.rotation.z=(t*0.6)%6.283;
  RT.aroEntrega.material.opacity=RT.mis.burger?0.22:(0.55+0.3*Math.sin(t*3));
 }
 if(RT.mis&&!RT.mis.medusas&&RT.total&&RT.atrapadas>=RT.total)
  completarMision('medusas','¡Misión cumplida! Atrapaste las '+RT.total+' medusas');
}

function secarMapa(W){var n=0;if(!W||!W.edMap)return 0;
 try{var q=[];W.edMap.forEach(function(v,k){if(v===B.AGUA)q.push(k)});
  for(var i=0;i<q.length;i++){W.edMap.delete(q[i]);n++}}catch(e){}
 return n}
function secarTodo(W){var n=0,i,x,y,z;if(!W||!W.world||!W.idx)return 0;
 secarMapa(W);
 for(y=0;y<SY;y++)for(z=0;z<SZ;z++)for(x=0;x<SX;x++){
  if(W.world[W.idx(x,y,z)]!==B.AGUA)continue;
  try{W.setBlock(x,y,z,0)}catch(e){}
  n++}
 return n}
function secarCerca(W,r){var n=0,x,y,z,me=W.me;if(!me)return 0;
 secarMapa(W);
 var x0=Math.max(0,Math.floor(me.x-r)),x1=Math.min(SX-1,Math.floor(me.x+r));
 var z0=Math.max(0,Math.floor(me.z-r)),z1=Math.min(SZ-1,Math.floor(me.z+r));
 for(z=z0;z<=z1;z++)for(x=x0;x<=x1;x++)for(y=0;y<SY;y++){
  if(W.world[W.idx(x,y,z)]!==B.AGUA)continue;
  try{W.setBlock(x,y,z,0)}catch(e){}
  n++}
 return n}

function v2Tick(dt,t){
 if(!RT.listo||mundoActual()!=='bob')return;
 if(!RT.v2)v2Init();
 try{tickMisiones(t)}catch(e){}
 /* la ciudad es una bolsa de aire: no dejamos que el motor meta agua en ella */
 try{var W0=window.__w;if(W0&&W0.flowQ&&W0.flowQ.length)W0.flowQ.length=0}catch(e){}
 /* el canal del mundo es compartido y al conectar llegan ediciones retenidas de
    otras sesiones, con bloques de agua entre ellas. Un bloque de agua a los pies
    vuelve a poner al motor en modo nadar (2.6 en vez de 4.8), asi que aqui no
    dejamos agua: barremos la zona del jugador cada medio segundo y, al entrar,
    el mundo entero unas cuantas veces. */
 try{var Wq=window.__w,meq=Wq.me;
  var f1=Math.floor(meq.y+0.4),f2=Math.floor(meq.y+1.62),cx2=Math.floor(meq.x),cz2=Math.floor(meq.z);
  if(Wq.get(cx2,f1,cz2)===B.AGUA)Wq.setBlock(cx2,f1,cz2,0);
  if(Wq.get(cx2,f2,cz2)===B.AGUA)Wq.setBlock(cx2,f2,cz2,0);
 }catch(e){}
 RT.tSec=(RT.tSec||0)+dt;
 if(RT.tSec>0.5){RT.tSec=0;try{secarCerca(window.__w,20)}catch(e){}}
 /* movimiento suave: aceleracion y frenado con inercia */
 try{tickPersonajes(dt,t)}catch(e){}
 try{tickMonedas(dt,t)}catch(e){}
 try{tickAlgas(t)}catch(e){}
 try{tickAudio(dt,t)}catch(e){}
 var W=window.__w,me=W.me;
 var nm=document.getElementById('nm');
 var jugando=nm&&getComputedStyle(nm).display==='none';
 if(RT.btnPedir){
  var cerca=jugando&&Math.hypot(me.x-160.5,me.z-166)<7;
  RT.btnPedir.style.display=cerca?'flex':'none';
 }
 colocarSi();
}

var _tickV1=tick;
tick=function(dt,t){_tickV1(dt,t);v2Tick(dt,t)};
pintarHud=function(){
 var h=document.getElementById('bobHud');if(!h)return;
 var atr=(RT.atrapadas||0),tot=(RT.total||0),mon=(RT.monedas||0),bur=(RT.burgers||0);
 /* v9: una linea por dato, valor a la derecha: cabe en la columna izquierda
    sin envolverse raro y se lee de un vistazo */
 var fila=function(icono,txt,val){
  return '<div style="display:flex;align-items:center;gap:4px;white-space:nowrap;margin-bottom:2px">'+
   imgIcono(icono,14)+'<span>'+txt+'</span><b style="margin-left:auto">'+val+'</b></div>';
 };
 h.innerHTML=fila(ICONO_MEDUSA,'Medusas',atr+'/'+tot)+
  fila(ICONO_MERMELADA,'Mermelada',(RT.mermelada||0))+
  '<div style="display:flex;align-items:center;gap:4px;white-space:nowrap">'+
   imgIcono(ICONO_MONEDA,13)+'<b>'+mon+'</b>'+imgIcono(ICONO_BURGER,14)+'<b>'+bur+'</b>'+
   imgIcono(ICONO_CHECK,13)+'<b>'+misionesHechas()+'/2</b></div>';
 colocarSi();
};

/* ------------------------- barra de la mano (Bob) -------------------------- */
/* Sam pidio la barra con la red de medusas y la cangreburger: con la red en la
   mano se atrapan las medusas (cuenta la mision de las 12), y la cangreburger
   es el objeto que se lleva a la mesa. Nada de pico, hacha ni pala en este mundo.

   Contrato con el nucleo (window.MUNDOS.barra):
     MUNDOS.barra[mundo]      = [idRed, idBurger]  ids numericos de TYPES
     MUNDOS.barraIconos[mundo]= {id: dataURL PNG 32x32}
   El nucleo pinta el icono con TYPES[id].icono (data URL) cuando existe, y no
   dibuja barra de durabilidad si el tipo trae sinBarra:true. */
var ID_RED=90, ID_BURGER=91, ID_MERMELADA=92, ID_MEDUSA=93;
var ICONO_RED='', ICONO_BURGER='', ICONO_MERMELADA='', ICONO_MEDUSA='', ICONO_MONEDA='', ICONO_CHECK='', ICONO_NO='';
function imgIcono(src,px){return src?'<img src="'+src+'" width="'+px+'" height="'+px+'" style="width:'+px+'px;height:'+px+'px;vertical-align:-2px;margin-right:3px">':''}
function pintarIcono(fn){
 try{
  var c=document.createElement('canvas');c.width=c.height=32;
  var g=c.getContext('2d');fn(g);return c.toDataURL('image/png');
 }catch(e){return ''}
}
ICONO_RED=pintarIcono(function(g){
 g.clearRect(0,0,32,32);
 /* mango */
 g.strokeStyle='#8a5a2b';g.lineWidth=4;g.lineCap='round';
 g.beginPath();g.moveTo(6,29);g.lineTo(20,15);g.stroke();
 /* aro de la red */
 g.strokeStyle='#dff3ff';g.lineWidth=3;
 g.beginPath();g.ellipse(21,11,9,8,-0.5,0,6.2832);g.stroke();
 /* malla */
 g.strokeStyle='#9fd6f5';g.lineWidth=1;
 for(var i=-6;i<=6;i+=3){
  g.beginPath();g.moveTo(21+i,4);g.lineTo(21+i+3,19);g.stroke();
  g.beginPath();g.moveTo(13,11+i);g.lineTo(29,11+i+2);g.stroke();
 }
 /* medusa atrapada */
 g.fillStyle='#ff9ad5';
 g.beginPath();g.arc(21,11,3.4,Math.PI,0);g.fill();
 g.strokeStyle='#ff9ad5';g.lineWidth=1.2;
 for(var k=-2;k<=2;k++){g.beginPath();g.moveTo(21+k*1.4,11);g.lineTo(21+k*1.4,15);g.stroke()}
});
ICONO_MONEDA=pintarIcono(function(g){
 g.clearRect(0,0,32,32);
 g.fillStyle='#f2c14e';g.beginPath();g.arc(16,16,11,0,6.3);g.fill();
 g.strokeStyle='#b8860b';g.lineWidth=2.5;g.beginPath();g.arc(16,16,11,0,6.3);g.stroke();
 g.fillStyle='#fff3c4';g.beginPath();g.arc(12,12,3.2,0,6.3);g.fill();
});
ICONO_CHECK=pintarIcono(function(g){
 g.clearRect(0,0,32,32);
 g.strokeStyle='#3ddc6b';g.lineWidth=5;g.lineCap='round';g.lineJoin='round';
 g.beginPath();g.moveTo(7,17);g.lineTo(13,24);g.lineTo(25,8);g.stroke();
});
ICONO_NO=pintarIcono(function(g){
 g.clearRect(0,0,32,32);
 g.strokeStyle='#8fb6cc';g.lineWidth=3.5;g.strokeRect(6,6,20,20);
});
ICONO_MERMELADA=pintarIcono(function(g){
 g.clearRect(0,0,32,32);
 /* frasco */
 g.fillStyle='#e8f4ff';g.fillRect(9,8,14,20);
 g.fillStyle='#ff8fd0';g.fillRect(10,15,12,12);
 g.fillStyle='#ff5fc8';g.beginPath();g.ellipse(16,15,6,2.6,0,0,6.3);g.fill();
 g.strokeStyle='#8fb6cc';g.lineWidth=2;g.strokeRect(9,8,14,20);
 g.fillStyle='#c94a2b';g.fillRect(8,5,16,4);
 g.fillStyle='#fff';g.fillRect(12,3,8,3);
 /* gota */
 g.fillStyle='#ffd3f2';g.beginPath();g.arc(23,25,2.2,0,6.3);g.fill();
});
ICONO_MEDUSA=pintarIcono(function(g){
 g.clearRect(0,0,32,32);
 g.fillStyle='#ff9ad5';g.beginPath();g.arc(16,13,8,Math.PI,0);g.fill();
 g.fillStyle='#ffd3f2';g.fillRect(8,13,16,2);
 g.strokeStyle='#ff9ad5';g.lineWidth=1.6;
 for(var i=-3;i<=3;i++){g.beginPath();g.moveTo(16+i*2.1,15);g.lineTo(16+i*2.4,23);g.stroke()}
 g.strokeStyle='#dff3ff';g.lineWidth=1.6;g.beginPath();g.arc(16,16,13,0,6.3);g.stroke();
});
ICONO_BURGER=pintarIcono(function(g){
 g.clearRect(0,0,32,32);
 /* pan de arriba */
 g.fillStyle='#e8a94b';g.beginPath();g.ellipse(16,11,12,7,0,Math.PI,0);g.fill();
 g.fillStyle='#f6d79a';g.fillRect(4,11,24,2);
 /* semillas */
 g.fillStyle='#fff3d0';
 g.beginPath();g.arc(11,8,1.2,0,6.3);g.fill();
 g.beginPath();g.arc(17,6.6,1.2,0,6.3);g.fill();
 g.beginPath();g.arc(22,8.6,1.2,0,6.3);g.fill();
 /* lechuga */
 g.fillStyle='#4fae4a';g.beginPath();
 for(var x=4;x<=28;x+=4){g.arc(x,14,2.4,0,Math.PI)}g.fill();
 /* carne */
 g.fillStyle='#7a3b1e';g.fillRect(4,15,24,4);
 /* queso */
 g.fillStyle='#f2c14e';g.fillRect(4,19,24,2);
 /* pan de abajo */
 g.fillStyle='#d99539';g.beginPath();g.ellipse(16,25,12,5,0,0,Math.PI);g.fill();
 g.fillStyle='#f6d79a';g.fillRect(4,23,24,1.6);
});
function registrarTiposBob(){
 var T=null;
 try{ if(typeof TYPES!=='undefined'&&TYPES)T=TYPES }catch(e){}
 if(!T){try{T=window.__w&&window.__w.TYPES}catch(e){}}
 if(!T)return false;
 if(T[ID_RED]&&T[ID_BURGER]&&T[ID_MERMELADA])return true;
 T[ID_RED]={n:'Red de medusas',hard:0,snd:'dirt',tiles:[0,0,0,0,0,0],icon:0,tool:true,
  icono:ICONO_RED,avg:[.62,.85,1],sinBarra:true,noBloque:true,barra:true};
 T[ID_BURGER]={n:'Cangreburger',hard:0,snd:'dirt',tiles:[0,0,0,0,0,0],icon:0,tool:true,
  icono:ICONO_BURGER,avg:[.85,.6,.35],sinBarra:true,noBloque:true,barra:true};
 T[ID_MERMELADA]={n:'Mermelada',hard:0,snd:'dirt',tiles:[0,0,0,0,0,0],icon:0,tool:true,
  icono:ICONO_MERMELADA,avg:[.95,.55,.8],sinBarra:true,noBloque:true,barra:true};
 T[ID_MEDUSA]={n:'Medusa atrapada',hard:0,snd:'dirt',tiles:[0,0,0,0,0,0],icon:0,tool:true,
  icono:ICONO_MEDUSA,avg:[1,.62,.84],sinBarra:true,noBloque:true,barra:true};
 try{T.length=Math.max(T.length,ID_MEDUSA+1)}catch(e){}
 return true;
}
M.barra=M.barra||{};
M.barraIconos=M.barraIconos||{};
M.barraIconos.bob={};M.barraIconos.bob[ID_RED]=ICONO_RED;M.barraIconos.bob[ID_BURGER]=ICONO_BURGER;
/* los tipos tienen que existir antes de que el nucleo lea MUNDOS.barra al
   arrancar: el script del motor define TYPES enseguida, asi que esperamos */
(function esperarTipos(n){
 if(registrarTiposBob()){try{M.barra.bob=[ID_RED,ID_BURGER]}catch(e){}return}
 if(n>600)return;
 setTimeout(function(){esperarTipos(n+1)},5);
})(0);
function barraBob(){registrarTiposBob();return [ID_RED,ID_BURGER]}
function conRed(){
 try{var W=window.__w;if(!W||!W.me||mundoActual()!=='bob')return false;
  return W.me.hot[W.me.slot]===ID_RED}catch(e){return false}
}
function conBurger(){
 try{var W=window.__w;if(!W||!W.me||mundoActual()!=='bob')return false;
  return W.me.hot[W.me.slot]===ID_BURGER}catch(e){return false}
}
/* la red en la mano es la que atrapa: el toque en el mundo con la red elegida
   lanza la red en vez de romper bloque */
/* El toque tiene que llegar a #zone, que es el div que está ENCIMA del canvas
   (#gl). Escuchar solo el canvas no servía: ningún toque de Sam llegaba ahí. */
function toqueMundo(e){
 try{
  if(!window.__w||mundoActual()!=='bob')return;
  var nm=document.getElementById('nm');
  if(nm&&getComputedStyle(nm).display!=='none')return;
  if(typeof e.clientX!=='number')return;
  var cx=e.clientX,cy=e.clientY;
  var hit=medusaEnPunto(cx,cy);
  /* con la cangreburger en la mano: junto al aro se entrega, si no se ofrece de señoelo */
  if(conBurger()){
   RT.bloqHasta=performance.now()+600;
   e.preventDefault();e.stopPropagation();
   var W2=window.__w,me2=W2&&W2.me;
   var juntoAro=me2&&Math.hypot(me2.x-PUNTO_ENTREGA[0],me2.z-PUNTO_ENTREGA[1])<=3.2;
   if(juntoAro&&RT.mis&&!RT.mis.burger)entregarBurger();
   else ofrecerBurger();
   return;
  }
  if(hit){
   RT.bloqHasta=performance.now()+600;
   e.preventDefault();e.stopPropagation();
   if(conRed()){
    if(distJugador(hit)<=ALCANCE_RED)atraparMedusa(hit);
    else{enfadar(hit);aviso('Acércate a una medusa: brillan de rosa y flotan')}
   }else if(hit.modo==='calma'){
    aviso('Está tranquila: usa la red para atraparla');
   }else{
    if(distJugador(hit)<=4.5)chispazo(hit);
    else enfadar(hit);
   }
   return;
  }
  if(conRed()){
   /* con la red en la mano el toque no rompe ni pone bloques */
   RT.bloqHasta=performance.now()+600;
   e.preventDefault();e.stopPropagation();
   var cerca=vivaMasCerca(6);
   if(cerca)enfadar(cerca);
   else{aviso('Lanza la red tocando una medusa');pitido(200,0.08)}
   return;
  }
 }catch(_){}
}
function engancharBarra(){
 var z=document.getElementById('zone'),cv=document.querySelector('canvas');
 [z,cv].forEach(function(el){
  if(!el||el.__bobTap)return;
  el.__bobTap=true;
  el.addEventListener('pointerdown',toqueMundo,true);
 });
 if(!window.__bobBloqueo){
  window.__bobBloqueo=true;
  ['touchstart','touchend','touchmove','mousedown','mouseup'].forEach(function(ev){
   document.addEventListener(ev,function(e){
    if(RT.bloqHasta&&performance.now()<RT.bloqHasta){e.stopPropagation();if(e.cancelable)e.preventDefault()}
   },true);
  });
 }
}
setTimeout(engancharBarra,300);setTimeout(engancharBarra,1200);setTimeout(engancharBarra,4000);

/* ---------------------------- registro y arranque ------------------------- */
window.__bob={
 juntar:function(i,j){var a=RT.personajes[i],b=RT.personajes[j];if(!a||!b)return false;a.x=b.x+2;a.z=b.z+0.5;a.g.position.x=a.x;a.g.position.z=a.z;return true},
 darMonedas:function(n){RT.monedas+=(n||1);pintarHud();return RT.monedas},
 darBurger:function(){RT.burgers=(RT.burgers||0)+1;pintarHud();return RT.burgers},
 medusasPos:function(){return RT.medusas.filter(function(m){return m.viva}).map(function(m){return [+m.g.position.x.toFixed(1),+m.g.position.y.toFixed(1),+m.g.position.z.toFixed(1)]})},
 misiones:function(){return {medusas:!!(RT.mis&&RT.mis.medusas),burger:!!(RT.mis&&RT.mis.burger),hechas:misionesHechas()}},
 entregar:function(){return entregarBurger()},
 charlas:function(){return RT.nCharlas||0},
 rutas:function(){return RT.personajes.map(function(p){return {n:p.cfg.nombre,ruta:p.ruta,puntos:(p.ruta||[]).length}})},
 version:'2.0',mundo:'bob',huella:function(){return HU},
 atrapadas:function(){return RT.atrapadas},
 reloj:function(){return RT.t||0},
 mermelada:function(){return RT.mermelada||0},
 cebos:function(){return RT.cebos||0},
 atraidas:function(){return RT.atraidas||0},
 calmadas:function(){return RT.medusas.filter(function(m){return m.viva&&m.modo==='calma'}).length},
 ofrecer:function(){return ofrecerBurger()},
 burger:function(){return RT.burgers||0},
 probar:function(x,y){var m=medusaEnPunto(x,y);return m?{tam:m.tam,d:+distJugador(m).toFixed(2)}:null},
 chispazos:function(){return RT.chispazos||0},
 danio:function(){return RT.danio||0},
 vida:function(){try{return window.__w.me.hp}catch(e){return null}},
 enfados:function(){return RT.enfados||0},
 enfadadas:function(){return RT.medusas.filter(function(m){return m.viva&&m.modo==='enfado'}).length},
 medusasTam:function(){return RT.medusas.map(function(m){return {tam:m.tam,nom:m.tamNom,viva:m.viva,modo:m.modo}})},
 total:function(){return RT.total},
 medusas:function(){return RT.medusas.filter(function(m){return m.viva}).map(function(m){
  return [+m.g.position.x.toFixed(2),+m.g.position.y.toFixed(2),+m.g.position.z.toFixed(2)]})},
 red:function(){return atrapar()},
 recoger:function(){return recogerCercana()},
 pedir:function(){return pedirBurger()},
 monedas:function(){return RT.monedas},
 burgers:function(){return RT.burgers},
 personajes:function(){return (RT.personajes||[]).map(function(p){return {n:p.cfg.nombre,x:+p.g.position.x.toFixed(2),y:+p.g.position.y.toFixed(2),z:+p.g.position.z.toFixed(2),burbuja:p.bb.sp.visible,frase:p.bb.texto}})},
 hud:function(){return {atrapadas:RT.atrapadas,total:RT.total,listo:RT.listo,
  hudVisible:(function(){var h=document.getElementById('bobHud');return !!(h&&h.style.display==='block')})()}}
};

if(document.readyState==='complete'||document.readyState==='interactive')setTimeout(arrancar,0);
else window.addEventListener('DOMContentLoaded',function(){setTimeout(arrancar,0)});

/* asegura que la tarjeta del menú use la miniatura propia aunque otro script la pinte antes */
function fixCard(){try{var ims=document.querySelectorAll('#w_bob img');var p=window.PORTADAS&&window.PORTADAS.bob;if(p)for(var i=0;i<ims.length;i++){if(ims[i].getAttribute('src')!==p)ims[i].setAttribute('src',p)}}catch(e){}}
setTimeout(fixCard,0);setTimeout(fixCard,800);setTimeout(fixCard,2500);

/* miniatura propia para la tarjeta del menú (no hace falta tocar index.html) */
try{window.PORTADAS=window.PORTADAS||{};window.PORTADAS.bob='data:image/jpeg;base64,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';}catch(e){}

})();
