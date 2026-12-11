/* ============================================================================
   mundos.js — Mundos extra para Mundo Cubos (desierto, nieve, islas flotantes)
   Módulo aparte: no toca index.html. El contrato de integración está en
   INTEGRACION.md. Todo se genera de forma determinista con una semilla.
   ============================================================================ */
(function(){
'use strict';
var M=window.MUNDOS=window.MUNDOS||{};
M.version='1.0';
var SX=320,SZ=320,SY=48,SEA=10;
// ids de bloque del motor (TYPES de index.html)
var B={AIRE:0,PASTO:1,TIERRA:2,PIEDRA:3,TRONCO:4,HOJAS:5,ARENA:6,LADRILLO:7,CRISTAL:8,
 LANA:9,AGUA:10,TABLON:11,ADOQUIN:12,LAMPARA:13,NIEVE:14,COFRE:15,SBRICK:19,MARMOL:20,
 HORMIGON:21,HIELO:22,TERRACOTA:23,ORO:24,MADERAOSC:25,NEON:26,ANTORCHA:27,LINTERNA:28,
 LUZ:29,PUERTA:30};

M.nombres={desierto:'Desierto',nieve:'Mundo nevado',flotantes:'Islas flotantes'};
M.cielo={desierto:0xb6d4e8,nieve:0xcfe6f5,flotantes:0x93d4ff};
M.noche={desierto:0x201430,nieve:0x0d1830,flotantes:0x0e1a3c};
M.clima={desierto:'clear',nieve:'snow',flotantes:'clear'};
M.semillas={desierto:811,nieve:4127,flotantes:977};
M.spawn={};            // lo llena cada generador: [x,z]
M.lugares={};          // puntos vistosos de cada mundo (oasis, lago, cascada)
M.gen={};              // generador de terreno por mundo
M.yaGenerado={};       // mundos que este módulo generó (para saltar genStructures)

/* ---------------------------- ruido determinista --------------------------- */
function sh(x,z,s){var h=(x*374761393+z*668265263+s*1442695041)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967295}
function sm(t){return t*t*(3-2*t)}
function vn(x,z,s){var xi=Math.floor(x),zi=Math.floor(z),xf=sm(x-xi),zf=sm(z-zi);
 var a=sh(xi,zi,s),b=sh(xi+1,zi,s),c=sh(xi,zi+1,s),d=sh(xi+1,zi+1,s);
 return a+(b-a)*xf+(c-a)*zf+(a-b-c+d)*xf*zf}

M.semilla=function(mundo){
 try{var q=new URLSearchParams(location.search).get('seed');
  if(q&&+q)return((+q|0)+({desierto:0,nieve:101,flotantes:202}[mundo]||0))|0}catch(e){}
 try{var v=localStorage.getItem('mc_seed_'+mundo);if(v&&+v)return +v|0}catch(e){}
 return M.semillas[mundo]||1};

// huella del terreno: sirve para comprobar que la misma semilla da el mismo mundo
M.huella=function(ctx){
 var w=ctx.world,h=2166136261,i;
 for(i=0;i<w.length;i+=7){h^=w[i];h=Math.imul(h,16777619)}
 if(ctx.heightMap)for(i=0;i<ctx.heightMap.length;i++){h^=ctx.heightMap[i];h=Math.imul(h,16777619)}
 return (h>>>0).toString(16)};

/* ------------------------------ utilidades -------------------------------- */
function nivel(ctx,x,z){x=Math.max(0,Math.min(SX-1,x|0));z=Math.max(0,Math.min(SZ-1,z|0));return ctx.heightMap[z*SX+x]}
function poner(ctx,x,y,z,t){if(x<0||x>=SX||z<0||z>=SZ||y<0||y>=SY)return;ctx.world[ctx.idx(x,y,z)]=t}
function mirar(ctx,x,y,z){if(x<0||x>=SX||z<0||z>=SZ||y<0||y>=SY)return -1;return ctx.world[ctx.idx(x,y,z)]}

// aplana un rectángulo: deja el suelo en hb, tierra debajo y aire arriba
function explanar(ctx,x0,z0,w,d,hb,piso){
 piso=piso||B.PASTO;
 for(var x=x0-1;x<x0+w+1;x++)for(var z=z0-1;z<z0+d+1;z++){
  if(x<1||z<1||x>=SX-1||z>=SZ-1)continue;
  for(var y=0;y<=hb;y++)poner(ctx,x,y,z,y<hb?B.TIERRA:piso);
  for(var y2=hb+1;y2<Math.min(SY,hb+16);y2++)poner(ctx,x,y2,z,B.AIRE);
  ctx.heightMap[z*SX+x]=hb}}

// casa genérica: muros, ventanas, puerta mirando al centro, techo y cofre
function casa(ctx,x0,z0,w,d,hb,muro,techo,cx,cz,cofre,piso){
 explanar(ctx,x0,z0,w,d,hb,piso);
 for(var x=x0;x<x0+w;x++)for(var z=z0;z<z0+d;z++)poner(ctx,x,hb,z,B.TABLON);
 for(var y=hb+1;y<=hb+3;y++)for(var x2=x0;x2<x0+w;x2++)for(var z2=z0;z2<z0+d;z2++){
  var ex=(x2===x0||x2===x0+w-1),ez=(z2===z0||z2===z0+d-1);
  if(!ex&&!ez)continue;
  poner(ctx,x2,y,z2,(ex&&ez)?B.MADERAOSC:muro)}
 var mx=x0+(w>>1),mz=z0+(d>>1);
 // ventanas
 poner(ctx,mx,hb+2,z0,B.CRISTAL);poner(ctx,mx,hb+2,z0+d-1,B.CRISTAL);
 poner(ctx,x0,hb+2,mz,B.CRISTAL);poner(ctx,x0+w-1,hb+2,mz,B.CRISTAL);
 // puerta hacia el centro de la aldea
 var dx=cx-(x0+w/2),dz=cz-(z0+d/2),dx2,dz2;
 if(Math.abs(dx)>Math.abs(dz)){dx2=dx>0?x0+w-1:x0;dz2=mz}else{dz2=dz>0?z0+d-1:z0;dx2=mx}
 poner(ctx,dx2,hb+1,dz2,B.PUERTA);poner(ctx,dx2,hb+2,dz2,B.PUERTA);
 // techo escalonado
 for(var k=0;k<3;k++){
  var a=x0-1+k,b=x0+w-k,c=z0-1+k,e=z0+d-k;
  if(a>b||c>e)break;
  for(var xx=a;xx<=b;xx++)for(var zz=c;zz<=e;zz++)poner(ctx,xx,hb+4+k,zz,techo)}
 poner(ctx,mx,hb+4,mz,B.LAMPARA);
 if(cofre!==false){poner(ctx,x0+1,hb+1,z0+1,B.COFRE);
  if(ctx.structChests)ctx.structChests.push([x0+1,hb+1,z0+1,cofre||[6,6,19,23,25,11,0,0,0]])}
 return[dx2,hb+1,dz2]}

// pozo de aldea
function pozo(ctx,cx,cz,hb,mat,piso){
 explanar(ctx,cx-1,cz-1,3,3,hb,piso);
 for(var x=cx-2;x<=cx+2;x++)for(var z=cz-2;z<=cz+2;z++){
  var borde=(x===cx-2||x===cx+2||z===cz-2||z===cz+2);
  if(borde){poner(ctx,x,hb+1,z,mat)}else{poner(ctx,x,hb,z,B.AGUA);poner(ctx,x,hb+1,z,B.AIRE)}
  poner(ctx,x,hb+2,z,(x===cx&&z===cz)?B.AIRE:B.AIRE)}
 for(var y=hb+2;y<=hb+3;y++){poner(ctx,cx-2,y,cz-2,mat);poner(ctx,cx+2,y,cz-2,mat);poner(ctx,cx-2,y,cz+2,mat);poner(ctx,cx+2,y,cz+2,mat)}
 for(var xx=cx-2;xx<=cx+2;xx++)for(var zz=cz-2;zz<=cz+2;zz++)poner(ctx,xx,hb+4,zz,B.TABLON)}

// busca un sitio llano cerca de (cx,cz); devuelve [x0,z0,hb] o null
function sitio(ctx,cx,cz,w,d,rango,holgura){
 var mejor=null,mejorD=1e9;
 for(var t=0;t<600;t++){
  var a=sh(t,7,99)*6.283,r=sh(t,13,77)*rango;
  var x0=Math.round(cx+Math.cos(a)*r),z0=Math.round(cz+Math.sin(a)*r);
  if(x0<6||z0<6||x0+w>=SX-6||z0+d>=SZ-6)continue;
  var mx=-1,mn=99,ok=true;
  for(var x=x0-1;x<=x0+w;x++)for(var z=z0-1;z<=z0+d;z++){
   var h=nivel(ctx,x,z);if(h<SEA+1||h>SY-12){ok=false;break}
   if(h>mx)mx=h;if(h<mn)mn=h}
  if(!ok)continue;
  if(mx-mn>holgura)continue;
  var dd=Math.hypot(x0-cx,z0-cz);
  if(dd<mejorD){mejorD=dd;mejor=[x0,z0,mx]}
 }
 return mejor}

/* =============================== DESIERTO ================================= */
M.gen.desierto=function(ctx){
 var sd=M.semilla('desierto'),x,z,y,i;
 ctx.world.fill(0);
 for(z=0;z<SZ;z++)for(x=0;x<SX;x++){
  var r1=vn(x/44+3,z/19+7,sd+1),r2=vn(x/14,z/10,sd+2),r3=vn(x/5,z/5,sd+3);
  var duna=1-Math.abs(2*r1-1);
  var h=5+duna*11+r2*4+r3*1.4-2;
  var mesa=vn(x/52+21,z/47+9,sd+4);
  if(mesa>0.75)h=18+vn(x/6,z/6,sd+5)*4;
  h=Math.max(3,Math.min(SY-10,Math.round(h)));
  ctx.heightMap[z*SX+x]=h;
  for(y=0;y<=h;y++){
   var t=B.PIEDRA;
   if(y===h||y>=h-3)t=B.ARENA;
   else if(y>=h-7)t=(mesa>0.75&&(y%3===0))?B.TERRACOTA:B.ARENA;
   ctx.world[ctx.idx(x,y,z)]=t}
 }
 // oasis: un lago pequeño con palmeras, siempre en el mismo sitio de la semilla
 var ocx=52+Math.floor(sh(3,5,sd)*36),ocz=52+Math.floor(sh(9,11,sd)*36);
 for(z=ocz-13;z<=ocz+13;z++)for(x=ocx-13;x<=ocx+13;x++){
  if(x<2||z<2||x>=SX-2||z>=SZ-2)continue;
  var d=Math.hypot(x-ocx,z-ocz);
  if(d>13)continue;
  var hb=d<6?6:(d<9?7:Math.max(6,nivel(ctx,x,z)-1));
  for(y=0;y<=hb;y++)ctx.world[ctx.idx(x,y,z)]=(y<hb)?B.ARENA:B.ARENA;
  for(y=hb+1;y<SY;y++)ctx.world[ctx.idx(x,y,z)]=B.AIRE;
  if(d<5.4){for(y=7;y<=7;y++)ctx.world[ctx.idx(x,y,z)]=B.AGUA}
  ctx.heightMap[z*SX+x]=d<5.4?6:hb}
 for(i=0;i<5;i++){
  var a=sh(i,3,sd)*6.283,r=8+sh(i,8,sd)*3;
  var px=Math.round(ocx+Math.cos(a)*r),pz=Math.round(ocz+Math.sin(a)*r);
  palmera(ctx,px,nivel(ctx,px,pz)+1,pz,sd+i)}

 // aldea de adobe
 var vx=Math.max(30,Math.min(SX-30,Math.round(ocx+40))),vz=Math.max(30,Math.min(SZ-30,Math.round(ocz+34)));
 var base=sitio(ctx,vx,vz,9,9,26,6);
 if(!base){base=[vx,vz,Math.max(8,nivel(ctx,vx,vz))]}
 var bcx=base[0]+4,bcz=base[1]+4,bh=base[2];
 pozo(ctx,bcx,bcz,bh,B.SBRICK,B.ARENA);
 var puestos=0;
 for(i=0;i<7&&puestos<6;i++){
  var ang=i*1.047+0.4,rad=11+(i%2)*3;
  var w=(i%2)?5:7,d2=(i%3)?7:5;
  var hx=Math.round(bcx+Math.cos(ang)*rad-w/2),hz=Math.round(bcz+Math.sin(ang)*rad-d2/2);
  var s2=sitio(ctx,hx+Math.floor(w/2),hz+Math.floor(d2/2),w,d2,7,5);
  if(!s2)continue;
  casa(ctx,s2[0],s2[1],w,d2,s2[2],B.TERRACOTA,B.ARENA,bcx,bcz,[B.ARENA,B.TERRACOTA,B.SBRICK,B.TABLON,B.CRISTAL,0,0,0,0],B.ARENA);
  puestos++}
 for(i=0;i<6;i++){
  var a2=sh(i,21,sd)*6.283,r2=14+sh(i,23,sd)*6;
  var px2=Math.round(bcx+Math.cos(a2)*r2),pz2=Math.round(bcz+Math.sin(a2)*r2);
  if(Math.abs(px2-bcx)<10&&Math.abs(pz2-bcz)<10)continue;
  palmera(ctx,px2,nivel(ctx,px2,pz2)+1,pz2,sd+50+i)}

 // cactus y arbustos secos, lejos de la aldea y del oasis
 for(z=4;z<SZ-4;z++)for(x=4;x<SX-4;x++){
  if(Math.hypot(x-bcx,z-bcz)<17)continue;
  if(Math.hypot(x-ocx,z-ocz)<15)continue;
  var h2=nivel(ctx,x,z);
  if(mirar(ctx,x,h2,z)!==B.ARENA)continue;
  var q=sh(x*3+1,z*7+5,sd+31);
  if(q>0.986){
   var alto=2+Math.floor(sh(x,z,sd+41)*3);
   for(y=1;y<=alto;y++)poner(ctx,x,h2+y,z,B.HOJAS);
   if(alto>1)poner(ctx,x+1,h2+1,z,B.HOJAS)}
  else if(q>0.972){poner(ctx,x,h2+1,z,B.HOJAS)}
 }
 M.spawn.desierto=[bcx,bcz];
 M.lugares.desierto={oasis:[ocx,ocz],aldea:[bcx,bcz]};
 if(ctx.wonders){ctx.wonders.push(['Aldea del desierto',bcx,bcz]);ctx.wonders.push(['Oasis',ocx,ocz])}
 M.yaGenerado.desierto=true;
 return true};

function palmera(ctx,x,y,z,sd){
 var alto=4+Math.floor(sh(x,z,sd)*3),i;
 for(i=0;i<alto;i++)poner(ctx,x,y+i,z,B.MADERAOSC);
 var ty=y+alto;
 poner(ctx,x,ty,z,B.HOJAS);
 for(var d of [[1,0],[-1,0],[0,1],[0,-1]]){
  poner(ctx,x+d[0],ty,z+d[1],B.HOJAS);
  poner(ctx,x+d[0]*2,ty-1,z+d[1]*2,B.HOJAS)}
 poner(ctx,x+1,ty+1,z,B.HOJAS);poner(ctx,x-1,ty+1,z,B.HOJAS);
 poner(ctx,x,ty+1,z+1,B.HOJAS);poner(ctx,x,ty+1,z-1,B.HOJAS)}

/* ============================== MUNDO NEVADO ============================== */
M.gen.nieve=function(ctx){
 var sd=M.semilla('nieve'),x,z,y;
 ctx.world.fill(0);
 for(z=0;z<SZ;z++)for(x=0;x<SX;x++){
  var n1=vn(x/36,z/36,sd+1),n2=vn(x/13,z/13,sd+2),n3=vn(x/5,z/5,sd+3);
  var h=4+n1*15+n2*6+n3*2;
  if(n1>0.63)h+=(n1-0.63)*46;
  var lago=vn(x/26+11,z/26+5,sd+4);
  var esLago=lago<0.255;
  if(esLago)h=7;
  h=Math.max(2,Math.min(SY-9,Math.round(h)));
  ctx.heightMap[z*SX+x]=h;
  for(y=0;y<=h;y++){
   var t=B.PIEDRA;
   if(esLago)t=(y===h)?B.PIEDRA:B.PIEDRA;
   else if(y===h)t=B.NIEVE;
   else if(y>=h-3)t=B.TIERRA;
   else if(h>26&&y>=h-2)t=B.NIEVE;
   ctx.world[ctx.idx(x,y,z)]=t}
  if(esLago){for(y=h+1;y<SEA;y++)ctx.world[ctx.idx(x,y,z)]=B.AGUA;
   ctx.world[ctx.idx(x,SEA,z)]=B.HIELO;ctx.heightMap[z*SX+x]=SEA}
 }
 // abetos: tronco alto y copa de hojas en cono, con nieve en la punta
 for(z=5;z<SZ-5;z++)for(x=5;x<SX-5;x++){
  var h2=nivel(ctx,x,z);
  if(mirar(ctx,x,h2,z)!==B.NIEVE)continue;
  if(sh(x*5+3,z*11+7,sd+21)<0.955)continue;
  var alto=5+Math.floor(sh(x,z,sd+22)*4),i;
  for(i=1;i<=alto;i++)poner(ctx,x,h2+i,z,B.TRONCO);
  for(i=2;i<=alto;i++){
   var rad=(i>=alto-1)?0:((i>=alto-3)?1:2);
   for(var dx=-rad;dx<=rad;dx++)for(var dz=-rad;dz<=rad;dz++){
    if(Math.abs(dx)+Math.abs(dz)>rad+1)continue;
    if(dx===0&&dz===0)continue;
    poner(ctx,x+dx,h2+i,z+dz,B.HOJAS)}}
  poner(ctx,x,h2+alto+1,z,B.NIEVE);
  poner(ctx,x,h2+alto,z,B.HOJAS)}

 // aldea de cabañas de madera oscura con techo de nieve
 var vx=60+Math.floor(sh(2,3,sd)*30),vz=60+Math.floor(sh(4,9,sd)*30);
 var base=sitio(ctx,vx,vz,9,9,24,6)||[vx,vz,Math.max(9,nivel(ctx,vx,vz))];
 var bcx=base[0]+4,bcz=base[1]+4,bh=base[2];
 pozo(ctx,bcx,bcz,bh,B.ADOQUIN,B.NIEVE);
 for(var i=0;i<7;i++){
  var ang=i*1.047+0.5,rad=11+(i%2)*3;
  var w=(i%2)?5:7,d=(i%3)?7:5;
  var s2=sitio(ctx,Math.round(bcx+Math.cos(ang)*rad),Math.round(bcz+Math.sin(ang)*rad),w,d,7,5);
  if(!s2)continue;
  casa(ctx,s2[0],s2[1],w,d,s2[2],B.MADERAOSC,B.NIEVE,bcx,bcz,[B.MADERAOSC,B.TABLON,B.NIEVE,B.LINTERNA,B.CRISTAL,0,0,0,0],B.NIEVE);
  poner(ctx,s2[0]+1,s2[2]+5,s2[1]+1,B.LINTERNA)}
 var lago=null,mejorD=1e9;
 for(var lz=Math.max(6,bcz-70);lz<Math.min(SZ-6,bcz+70);lz++)for(var lx=Math.max(6,bcx-70);lx<Math.min(SX-6,bcx+70);lx++){
  if(mirar(ctx,lx,SEA,lz)!==B.HIELO)continue;
  if(mirar(ctx,lx,SEA-1,lz)!==B.AGUA)continue;
  var dl=Math.hypot(lx-bcx,lz-bcz);if(dl<22)continue;
  if(dl<mejorD){mejorD=dl;lago=[lx,lz]}}
 M.spawn.nieve=[bcx,bcz];
 M.lugares.nieve={lago:lago,aldea:[bcx,bcz]};
 if(ctx.wonders){ctx.wonders.push(['Aldea nevada',bcx,bcz]);if(lago)ctx.wonders.push(['Lago helado',lago[0],lago[1]])}
 M.yaGenerado.nieve=true;
 return true};

/* =========================== ISLAS FLOTANTES ============================== */
M.gen.flotantes=function(ctx){
 var sd=M.semilla('flotantes'),x,z,y;
 ctx.world.fill(0);ctx.heightMap.fill(0);
 var islas=[];   // [cx,cz,radio,techo,espesor]

 function isla(cx,cz,rad,techo,esp){
  for(z=cz-rad;z<=cz+rad;z++)for(x=cx-rad;x<=cx+rad;x++){
   if(x<2||z<2||x>=SX-2||z>=SZ-2)continue;
   var d=Math.hypot(x-cx,z-cz)/rad;
   if(d>1)continue;
   var borde=1-d;
   var t=techo+Math.round(vn(x/7,z/7,sd+rad)*2*(1-d));
   var fondo=t-Math.max(2,Math.round(esp*(0.25+borde*0.9)));
   for(y=fondo;y<=t;y++){
    var bl=B.PIEDRA;
    if(y===t)bl=B.PASTO;
    else if(y>=t-2)bl=B.TIERRA;
    else if(y<fondo+1)bl=B.ADOQUIN;
    ctx.world[ctx.idx(x,y,z)]=bl}
   if(t>ctx.heightMap[z*SX+x])ctx.heightMap[z*SX+x]=t}
  return[Math.round(cx),Math.round(cz),techo]}

 // isla central, la más grande
 var mc=isla(160,160,34,20,16);
 islas.push(mc);
 // islas menores alrededor, a distintas alturas
 for(var i=0;i<10;i++){
  var a=sh(i,3,sd)*6.283,r=44+sh(i,5,sd)*46;
  var cx=Math.round(160+Math.cos(a)*r),cz=Math.round(160+Math.sin(a)*r);
  if(cx<16||cz<16||cx>SX-16||cz>SZ-16)continue;
  var rad=5+Math.floor(sh(i,7,sd)*6);
  var techo=24+Math.floor(sh(i,11,sd)*13);
  islas.push(isla(cx,cz,rad,techo,7))}

 // árboles en las islas
 for(var k=0;k<islas.length;k++){
  var is=islas[k],n=3+Math.floor(sh(k,17,sd)*4);
  for(var j=0;j<n;j++){
   var aa=sh(k*7+j,19,sd)*6.283,rr=sh(k*7+j,23,sd)*(is[2]-2);
   var tx=Math.round(is[0]+Math.cos(aa)*rr),tz=Math.round(is[1]+Math.sin(aa)*rr);
   var ty=nivel(ctx,tx,tz);
   if(mirar(ctx,tx,ty,tz)!==B.PASTO)continue;
   arbol(ctx,tx,ty+1,tz,sd+j)}}

 // cascadas: columna de agua de 10 bloques que cae al vacío
 for(var c=0;c<4&&c<islas.length;c++){
  var isl=islas[c===0?0:c*2%islas.length];
  var ang2=sh(c,29,sd)*6.283;
  var wx=Math.round(isl[0]+Math.cos(ang2)*(isl[2]-2)),wz=Math.round(isl[1]+Math.sin(ang2)*(isl[2]-2));
  var wt=nivel(ctx,wx,wz);
  if(wt<8)continue;
  // pileta en la cima
  for(var px=wx-1;px<=wx+1;px++)for(var pz=wz-1;pz<=wz+1;pz++){
   if(mirar(ctx,px,wt,pz)===B.AIRE)continue;
   poner(ctx,px,wt,pz,B.AGUA);poner(ctx,px,wt+1,pz,B.AGUA)}
  for(var wy=wt-1;wy>=wt-14;wy--)poner(ctx,wx,wy,wz,B.AGUA);
  poner(ctx,wx,wt+1,wz,B.AGUA);
  if(!M.lugares.flotantes)M.lugares.flotantes={cascada:[wx,wz],altura:wt};}

 // aldea del cielo en la isla central
 var bcx=mc[0]+2,bcz=mc[1]+2,bh=nivel(ctx,bcx,bcz);
 pozo(ctx,bcx,bcz,bh,B.MARMOL,B.PASTO);
 for(var h=0;h<5;h++){
  var an=h*1.256+0.3,rd=9+(h%2)*4;
  var w=(h%2)?5:7,d=(h%3)?7:5;
  var hx=Math.round(bcx+Math.cos(an)*rd-w/2),hz=Math.round(bcz+Math.sin(an)*rd-d/2);
  var s2=sitio(ctx,hx+2,hz+2,w,d,6,4);
  if(!s2)continue;
  casa(ctx,s2[0],s2[1],w,d,s2[2],B.MARMOL,B.HORMIGON,bcx,bcz,[B.MARMOL,B.HIELO,B.NEON,B.LAMPARA,B.CRISTAL,0,0,0,0]);
  poner(ctx,s2[0]+1,s2[2]+5,s2[1]+1,B.NEON)}
 M.spawn.flotantes=[mc[0],mc[1]];
 if(!M.lugares.flotantes)M.lugares.flotantes={cascada:[islas[0][0]+8,islas[0][1]],altura:nivel(ctx,islas[0][0],islas[0][1])};
 M.lugares.flotantes.aldea=[bcx,bcz];
 if(ctx.wonders){ctx.wonders.push(['Aldea del cielo',bcx,bcz]);ctx.wonders.push(['Cascada',M.lugares.flotantes.cascada[0],M.lugares.flotantes.cascada[1]])}
 M.yaGenerado.flotantes=true;
 return true};

function arbol(ctx,x,y,z,sd){
 var alto=4+Math.floor(sh(x,z,sd)*3),i;
 for(i=0;i<alto;i++)poner(ctx,x,y+i,z,B.TRONCO);
 var ty=y+alto-1;
 for(var dx=-2;dx<=2;dx++)for(var dz=-2;dz<=2;dz++)for(var dy=0;dy<=1;dy++){
  if(Math.abs(dx)===2&&Math.abs(dz)===2&&dy===0)continue;
  poner(ctx,x+dx,ty+dy,z+dz,B.HOJAS)}
 poner(ctx,x,ty+2,z,B.HOJAS)}

/* ------------------------- gancho del motor -------------------------------- */
M.pend={};   // cofres y lugares que se aplican cuando el motor ya los tiene
M.generar=function(mundo,ctx){
 if(!mundo||!M.gen[mundo])return false;
 ctx.structChests=ctx.structChests||[];ctx.wonders=ctx.wonders||[];
 M._mundo=mundo;
 try{M.gen[mundo](ctx)}catch(e){console.warn('[mundos] fallo al generar '+mundo,e);return false}
 M.pend[mundo]={cofres:ctx.structChests,wonders:ctx.wonders};
 return true};
// el motor llama esto cuando ya existen wonders y structChests
M.aplicar=function(wonders,structChests){
 var p=M.pend[M._mundoActual()];if(!p)return;
 if(wonders&&p.wonders)for(var i=0;i<p.wonders.length;i++)wonders.push(p.wonders[i]);
 if(structChests&&p.cofres)for(var j=0;j<p.cofres.length;j++)structChests.push(p.cofres[j])};
M._mundoActual=function(){try{return window.__w&&window.__w.WORLD||M._mundo}catch(e){return M._mundo}};
M._mundo=null;
M.yaGeneradoEn=function(mundo){return !!M.yaGenerado[mundo]};

/* ====================== MOBS Y ALDEANOS DE CADA MUNDO ===================== */
// kind: modelo del motor que se reutiliza; t: color con el que se tiñe
M.mobs={
 desierto:{
  suelo:[B.ARENA,B.TERRACOTA,B.SBRICK],
  pasivos:[{k:'cow',n:'Camello',t:0xd9b273},{k:'sheep',n:'Oveja del desierto',t:0xe6dcc2}],
  hostiles:[{k:'zombie',n:'Momia',t:0xc9a878}],
  aldeano:{k:'villager',n:'Aldeano del desierto',t:0xe0b070}},
 nieve:{
  suelo:[B.NIEVE,B.TIERRA,B.HIELO],
  pasivos:[{k:'sheep',n:'Oso polar',t:0xf4f8ff},{k:'pig',n:'Zorro ártico',t:0xe2ecf6}],
  hostiles:[{k:'zombie',n:'Zombi helado',t:0xa9d9f2}],
  aldeano:{k:'villager',n:'Aldeano del norte',t:0xc8dcf0}},
 flotantes:{
  suelo:[B.PASTO,B.TIERRA],
  pasivos:[{k:'sheep',n:'Oveja de las nubes',t:0xf2f8ff},{k:'unicorn',n:'Unicornio celeste',t:0xdce8ff}],
  hostiles:[{k:'spider',n:'Araña del cielo',t:0x93a6c8},{k:'dragon',n:'Dragón de las islas',t:0x2e8a3e}],
  aldeano:{k:'villager',n:'Aldeano del cielo',t:0xd8e4f4}}
};

/* ================== QUE ANIMALES VIVEN EN CADA MUNDO ======================
   El motor solo crea los bichos de la lista de su mundo. Un mundo con lista
   vacia no tiene animales: ni cerdos, ni vacas, ni ovejas, ni aldeanos.
   Los mundos con generador propio (desierto, nieve, flotantes, pueblo) ya
   crean los suyos en M.mobs, asi que aqui van vacios y mobsMotor los marca. */
M.animales={
 principal:['pig','cow','sheep','villager','unicorn','zombie','spider','dragon'],
 plano:['pig','cow','sheep','villager'],
 islas:['pig','cow','sheep','villager','unicorn'],
 pueblo:[],
 desierto:[],nieve:[],flotantes:[],
 dragonball:[],pocoyo:[],harry:[],panales:[],backyardigans:[]
};
M.animalesDe=function(mundo){
 var a=M.animales[mundo];
 return a?a:[];
};

function teñir(m,hex){
 if(!m||!m.mats||!window.THREE)return;
 var c=new THREE.Color(hex);
 for(var i=0;i<m.mats.length;i++){try{m.mats[i].base.lerp(c,0.72)}catch(e){}}}

function sitioMob(suelo){
 var W=window.__w;if(!W)return null;
 var me=W.me;
 for(var t=0;t<50;t++){
  var a=Math.random()*6.283,r=7+Math.random()*20;
  var x=Math.floor(me.x+Math.cos(a)*r),z=Math.floor(me.z+Math.sin(a)*r);
  if(x<3||z<3||x>=SX-3||z>=SZ-3)continue;
  for(var y=SY-3;y>2;y--){
   var b=W.get(x,y,z);
   if(b===0||b===B.AGUA)continue;
   if(suelo.indexOf(b)<0)break;
   if(W.get(x,y+1,z)===0&&W.get(x,y+2,z)===0)return[x+.5,y+1,z+.5];
   break}}
 return null}

function poblar(mundo){
 var W=window.__w;if(!W||!W.mobs||!W.spawnMob)return;
 var cfg=M.mobs[mundo];if(!cfg)return;
 if(!W.amHost())return;
 var permitidos={},i,m;
 for(i=0;i<cfg.pasivos.length;i++)permitidos[cfg.pasivos[i].k]=cfg.pasivos[i];
 for(i=0;i<cfg.hostiles.length;i++)permitidos[cfg.hostiles[i].k]=cfg.hostiles[i];
 permitidos.villager=cfg.aldeano;
 // sin bucle de limpieza: cada mundo genera lo suyo desde el principio

 // cuántos hay de cada uno
 var cuenta={};for(i=0;i<W.mobs.length;i++){cuenta[W.mobs[i].kind]=(cuenta[W.mobs[i].kind]||0)+1}
 var noche=W.light<=0.55;
 var lista=[];
 for(i=0;i<cfg.pasivos.length;i++)lista.push([cfg.pasivos[i],2]);
 lista.push([cfg.aldeano,5]);
 if(noche)for(i=0;i<cfg.hostiles.length;i++)lista.push([cfg.hostiles[i],cfg.hostiles[i].k==='dragon'?1:2]);
 for(i=0;i<lista.length;i++){
  var def=lista[i][0],max=lista[i][1];
  if((cuenta[def.k]||0)>=max)continue;
  var p=sitioMob(cfg.suelo);if(!p)continue;
  W.spawnMob(def.k,p[0],p[1],p[2]);
  var nuevo=W.mobs[W.mobs.length-1];
  if(nuevo&&nuevo.kind===def.k){
   teñir(nuevo,def.t);
   if(def.k==='villager'&&M.spawn[mundo])nuevo.home=[M.spawn[mundo][0],M.spawn[mundo][1]]}
  cuenta[def.k]=(cuenta[def.k]||0)+1}}

/* ============================ MENÚ Y ARRANQUE ============================= */
M.menu=function(){
 var ws=document.getElementById('wsel');if(!ws)return;
 var actual=null;try{actual=window.__w&&window.__w.WORLD}catch(e){}
 for(var k in M.nombres){
  if(document.getElementById('w_'+k))continue;
  var b=document.createElement('button');
  b.id='w_'+k;
  b.textContent=(k===actual?'✔ ':'')+M.nombres[k];
  var c=M.cielo[k]||0x4a6a8a;
  b.style.cssText='padding:12px;font-size:17px;font-weight:800;border:4px solid #373737;border-radius:6px;touch-action:manipulation;color:#fff;'+
   'background:linear-gradient(180deg,#'+('000000'+c.toString(16)).slice(-6)+',#'+('000000'+((M.noche[k]||c)>>>0).toString(16)).slice(-6)+')';
  b.addEventListener('click',function(w){return function(){
   try{localStorage.setItem('mc_world',w)}catch(e){}
   try{var nm=document.getElementById('nmIn');if(nm&&nm.value.trim())localStorage.setItem('mc_name',nm.value.trim())}catch(e){}
   var u=new URL(location.href);u.searchParams.set('w',w);u.searchParams.set('v',Date.now());
   location.href=u.toString()}}(k));
  ws.appendChild(b)}}

M.ponerLetreros=function(){
 try{
  var sc=(window.__w&&window.__w.mobs&&window.__w.mobs[0]&&window.__w.mobs[0].g&&window.__w.mobs[0].g.parent)||(window.__w&&window.__w.camera&&window.__w.camera.parent)||null;
  if(!sc)return false;
  if(window.__letreros&&window.__letreros.length)return true;
  // Letreros grandes: arriba en el borde del techo, ancho de fachada, letras de 2+ bloques, fondo oscuro y letras claras
  var mk=function(txt,px,py,pz,rot,ancho,alto){
   var cv=document.createElement('canvas');cv.width=1024;cv.height=256;
   var g=cv.getContext('2d');g.fillStyle='#101010';g.fillRect(0,0,1024,256);
   g.strokeStyle='#f2c14e';g.lineWidth=14;g.strokeRect(8,8,1008,240);
   g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ffe07a';
   var fs=168;g.font='bold '+fs+'px system-ui,sans-serif';
   var wpx=g.measureText(txt).width;if(wpx>950){fs=Math.floor(fs*950/wpx);g.font='bold '+fs+'px system-ui,sans-serif'}
   g.fillText(txt,512,138);
   var hh=alto||ancho*0.24;
   var mh=new THREE.Mesh(new THREE.PlaneGeometry(ancho,hh),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv)}));
   mh.position.set(px,py,pz);mh.rotation.y=rot;sc.add(mh);return mh};
  window.__letreros=[];
  if(mk('CINE',80,22.4,191.05,0,15,3.8))window.__letreros.push('CINE');
  if(mk('RESTAURANTE',55.05,23.4,208,1.5708,16,3.8))window.__letreros.push('RESTAURANTE');
  if(mk('TIENDA',55.05,23.4,237,1.5708,16,3.8))window.__letreros.push('TIENDA');
  return true}catch(e){return false}};

M.init=function(){
 var intentos=0;
 function paso(){
  var W=window.__w;
  if(!W||!W.WORLD){if(++intentos<600)return setTimeout(paso,100);return}
  var mundo=W.WORLD;
  M.menu();
  setTimeout(function(){try{M.ponerLetreros()}catch(e){}},1500);
  if(!M.nombres[mundo])return;
  try{if(M.clima[mundo])W.setWeather(M.clima[mundo])}catch(e){}
  if(M._timer)clearInterval(M._timer);
  M._timer=setInterval(function(){try{poblar(mundo)}catch(e){}},2200);
  try{poblar(mundo)}catch(e){}
  window.__mundosEstado={mundo:mundo,semilla:M.semilla(mundo),huella:M.huella({world:W.world})};
 }
 paso()};

if(document.readyState==='complete'||document.readyState==='interactive')setTimeout(M.init,0);
else window.addEventListener('DOMContentLoaded',function(){setTimeout(M.init,0)});

/* ============================ PUEBLO DE CUBOS ============================= */
M.nombres.pueblo='Pueblo de Cubos';
M.cielo.pueblo=0x9ec9e8;
M.noche.pueblo=0x101a2e;
M.clima.pueblo='clear';
M.semillas.pueblo=777;
M.gen.pueblo=function(ctx){
 var x,z,y,n=0,cx=80,cz=200,by=14,i2;
 ctx.world.fill(0);
 for(z=0;z<SZ;z++)for(x=0;x<SX;x++){
  ctx.heightMap[z*SX+x]=13;
  for(y=0;y<=13;y++)ctx.world[ctx.idx(x,y,z)]=(y>=12)?B.PASTO:B.TIERRA;
 }
 function dentro(x,y,z){return x>=0&&z>=0&&x<SX&&z<SZ&&y>=0&&y<SY}
 function set(x,y,z,t){if(!dentro(x,y,z))return;ctx.world[ctx.idx(x,y,z)]=t;n++}
 function air(x,y,z){return dentro(x,y,z)&&ctx.world[ctx.idx(x,y,z)]===0}
 function P(x,y,z,t){if(air(x,y,z))set(x,y,z,t)}
 function S(x,y,z,t){set(x,y,z,t)}
 function F(x,z,t){if(!dentro(x,13,z))return;var c=ctx.world[ctx.idx(x,13,z)];if(c===B.PASTO||c===B.TIERRA||c===B.ADOQUIN)set(x,13,z,t)}
 function box(x0,y0,z0,x1,y1,z1,t){for(y=y0;y<=y1;y++)for(x=x0;x<=x1;x++)for(z=z0;z<=z1;z++)P(x,y,z,t)}
 function walls(x0,z0,x1,z1,y0,y1,t){for(y=y0;y<=y1;y++){for(x=x0;x<=x1;x++){P(x,y,z0,t);P(x,y,z1,t)}for(z=z0;z<=z1;z++){P(x0,y,z,t);P(x1,y,z,t)}}}
 function piso(x0,z0,x1,z1,t){for(x=x0;x<=x1;x++)for(z=z0;z<=z1;z++)F(x,z,t)}
 piso(cx-18,cz-18,cx+18,cz+26,B.ADOQUIN);
 walls(cx-3,cz-3,cx+3,cz+3,by,by+1,B.PIEDRA);
 box(cx-2,by,cz-2,cx+2,by,cz+2,B.AGUA);
 box(cx,by+1,cz,cx,by+2,cz,B.PIEDRA);S(cx,by+3,cz,B.AGUA);
 for(i2=0;i2<4;i2++){
  var bx=[cx+12,cx+8,cx+10,cx+6][i2],bz=[cz+18,cz+6,cz-14,cz+8][i2],h=i2>1;
  for(var k=0;k<3;k++){if(!h){P(bx+k,by,bz,B.TABLON);P(bx+k,by+1,bz-1,B.TABLON)}else{P(bx,by,bz+k,B.TABLON);P(bx-1,by+1,bz+k,B.TABLON)}}
 }
 var faroles=[[-15,-15],[15,-15],[-15,15],[15,15],[-15,0],[15,0],[-10,-15],[0,15]];
 for(i2=0;i2<faroles.length;i2++){var fx=cx+faroles[i2][0],fz=cz+faroles[i2][1];
  P(fx,by,fz,B.PIEDRA);P(fx,by+1,fz,B.PIEDRA);P(fx,by+2,fz,B.PIEDRA);P(fx,by+3,fz,B.LUZ)}
 var arbs=[[-12,-12],[12,-12],[16,22],[12,12],[-16,-14],[12,4]];
 for(i2=0;i2<arbs.length;i2++){var ax=cx+arbs[i2][0],az=cz+arbs[i2][1];
  for(y=by;y<by+4;y++)P(ax,y,az,B.TRONCO);
  box(ax-2,by+4,az-2,ax+2,by+4,az+2,B.HOJAS);box(ax-1,by+5,az-1,ax+1,by+5,az+1,B.HOJAS);P(ax,by+6,az,B.HOJAS)}
 var c0=cx-7,c1=cx+7,f0=cz-34,f1=cz-10;
 for(y=by;y<=by+6;y++)for(x=c0;x<=c1;x++)for(z=f0;z<=f1;z++)S(x,y,z,B.AIRE);
 piso(c0,f0,c1,f1,B.SBRICK);walls(c0,f0,c1,f1,by,by+5,B.TABLON);box(c0,by+6,f0,c1,by+6,f1,B.SBRICK);
 for(x=cx-1;x<=cx+1;x++)for(y=by+2;y<=by+4;y++)S(x,y,f1,B.AIRE);
 for(x=cx-1;x<=cx+1;x++)S(x,by,f1+1,B.SBRICK);
 for(x=c0+1;x<=c1-1;x++)for(y=by+1;y<=by+5;y++)S(x,y,f0,B.HIELO);
 for(var fz=0;fz<3;fz++){
  var zr=f1-6+fz*2;
  for(x=c0+1;x<=c1-1;x++){
   for(var yy=by;yy<by+fz;yy++){S(x,yy,zr,B.PIEDRA);S(x,yy,zr+1,B.PIEDRA)}
   if(x>=cx-1&&x<=cx+1)continue;
   S(x,by+fz,zr,B.HIELO);P(x,by+fz+1,zr+1,B.TABLON)}}
 for(x=c0+1;x<=c1-1;x++){S(x,by,f1-1,B.PIEDRA);S(x,by+1,f1-1,B.PIEDRA);S(x,by,f1,B.PIEDRA);S(x,by+1,f1,B.PIEDRA)}
 S(cx-4,by+5,f0+4,B.LUZ);S(cx+4,by+5,f0+4,B.LUZ);S(cx-4,by+5,f1-6,B.LUZ);S(cx+4,by+5,f1-6,B.LUZ);S(cx-4,by+5,f1-2,B.LUZ);S(cx+4,by+5,f1-2,B.LUZ);
 // RESTAURANTE a escala del cine: 15x24, techo interior de 7 (techo en y=21), puerta 2x3, ventanas, banqueta y calle
 var r0x=cx-40,r1x=cx-26,r0z=cz-4,r1z=cz+20;
 for(y=by;y<=by+8;y++)for(x=r0x;x<=r1x;x++)for(z=r0z;z<=r1z;z++)S(x,y,z,B.AIRE);
 piso(r0x,r0z,r1x,r1z,B.SBRICK);
 walls(r0x,r0z,r1x,r1z,by,by+6,B.TABLON);
 box(r0x,by+7,r0z,r1x,by+7,r1z,B.SBRICK);
 for(z=cz+5;z<=cz+6;z++)for(y=by;y<=by+2;y++)S(r1x,y,z,B.AIRE);
 for(z=cz+1;z<=cz+3;z++)for(y=by+3;y<=by+4;y++)S(r1x,y,z,B.HIELO);
 for(z=cz+10;z<=cz+12;z++)for(y=by+3;y<=by+4;y++)S(r1x,y,z,B.HIELO);
 for(x=r0x+2;x<=r0x+3;x++)for(z=cz+2;z<=cz+11;z++)S(x,by,z,B.PIEDRA);
 S(r0x+2,by+1,cz+4,B.LADRILLO);S(r0x+3,by+1,cz+4,B.LADRILLO);S(r0x+2,by+1,cz+9,B.LADRILLO);S(r0x+3,by+1,cz+9,B.LADRILLO);
 var mesas=[[cx-36,cz+3],[cx-33,cz+3],[cx-30,cz+3],[cx-36,cz+7],[cx-33,cz+7],[cx-30,cz+7],[cx-36,cz+11],[cx-33,cz+11],[cx-30,cz+11]];
 for(i2=0;i2<mesas.length;i2++){var mx=mesas[i2][0],mz=mesas[i2][1];
  S(mx,by,mz,B.TABLON);P(mx+1,by,mz,B.HIELO);P(mx-1,by,mz,B.HIELO);P(mx,by,mz+1,B.HIELO);P(mx,by,mz-1,B.HIELO)}
 S(cx-36,by+6,cz+2,B.LUZ);S(cx-30,by+6,cz+2,B.LUZ);S(cx-36,by+6,cz+12,B.LUZ);S(cx-30,by+6,cz+12,B.LUZ);
 piso(r1x+1,r0z,r1x+2,cz+52,B.SBRICK);
 piso(r1x+3,r0z,r1x+7,cz+52,B.HORMIGON);
 piso(r1x+8,r0z,r1x+8,cz+52,B.ADOQUIN);
 // TIENDA a escala del cine: 15x24 en su manzana al sur, sobre la misma calle que el restaurante
 var t0x=cx-40,t1x=cx-26,t0z=cz+26,t1z=cz+49;
 for(y=by;y<=by+8;y++)for(x=t0x;x<=t1x;x++)for(z=t0z;z<=t1z;z++)S(x,y,z,B.AIRE);
 piso(t0x,t0z,t1x,t1z,B.SBRICK);
 walls(t0x,t0z,t1x,t1z,by,by+6,B.TABLON);
 box(t0x,by+7,t0z,t1x,by+7,t1z,B.SBRICK);
 for(z=cz+36;z<=cz+37;z++)for(y=by;y<=by+2;y++)S(t1x,y,z,B.AIRE);
 for(z=cz+29;z<=cz+31;z++)for(y=by+3;y<=by+4;y++)S(t1x,y,z,B.HIELO);
 for(z=cz+42;z<=cz+44;z++)for(y=by+3;y<=by+4;y++)S(t1x,y,z,B.HIELO);
 for(z=t0z+2;z<=t1z-2;z++){S(t0x+2,by,z,B.TABLON);S(t0x+2,by+1,z,B.TABLON)}
 for(x=t0x+3;x<=t0x+5;x++){S(x,by,t0z+2,B.PIEDRA);S(x,by+1,t0z+2,B.COFRE)}
 for(x=t0x+3;x<=t0x+5;x++){S(x,by,t1z-2,B.PIEDRA);S(x,by+1,t1z-2,B.COFRE)}
 S(t1x-2,by,t0z+6,B.PIEDRA);S(t1x-2,by+1,t0z+6,B.COFRE);S(t1x-2,by,t1z-6,B.PIEDRA);S(t1x-2,by+1,t1z-6,B.COFRE);
 S(cx-36,by+6,cz+28,B.LUZ);S(cx-30,by+6,cz+28,B.LUZ);S(cx-36,by+6,cz+47,B.LUZ);S(cx-30,by+6,cz+47,B.LUZ);
M.spawn.pueblo=[80,220];
 M.lugares.pueblo={plaza:[cx,cz]};
 if(ctx.wonders)ctx.wonders.push(['Plaza de Cubos',cx,cz]);
 try{window.__plazaListo={cx:cx,cz:cz,by:by,bloques:n,desde:'mundos.js'}}catch(e){}
};
M.mobs.pueblo={suelo:[B.PASTO,B.ADOQUIN],
 pasivos:[{k:'cow',n:'Vaca',t:0x8a5a2b},{k:'sheep',n:'Oveja',t:0xf2f2f2}],
 hostiles:[],
 aldeano:{k:'villager',n:'Aldeano del pueblo',t:0xdfc08a}};
})();
