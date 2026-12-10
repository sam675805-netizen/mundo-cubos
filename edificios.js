/*! edificios.js - generador reutilizable de edificios habitables para Mundo Cubos
 *  Modulo aparte: NO modifica index.html.
 *  Carga:  <script src="edificios.js?v=1"></script>   (despues del script del juego)
 *  Expone: window.MundoEdificios
 *
 *  Que resuelve: los edificios salian como cascarones (muro y vidrio, sin puerta a
 *  nivel de calle, sin pisos, sin escalera y sin nada adentro). Aqui hay UNA funcion
 *  que construye un edificio completo a partir de su tamano, mas dos ayudas:
 *  revisar() para saber como esta uno que ya existe y reparar() para arreglarlo sin
 *  tirar lo que ya funciona.
 *
 *  Escala: todo se mide contra el cine del Pueblo de Cubos (15 de ancho, 25 de fondo,
 *  7 de alto). escala() devuelve que tan lejos esta un edificio de esa referencia.
 *
 *  Uso rapido:
 *    MundoEdificios.construir({x0:60,z0:100,w:15,d:15,pisos:3,paso:5,estilo:'piedra'})
 *    MundoEdificios.revisar({x0:78,z0:228,w:4,d:6})
 *    MundoEdificios.reparar({x0:78,z0:228,w:4,d:6,puerta:'sur'})
 */
(function(){
'use strict';
if(window.MundoEdificios&&window.MundoEdificios.cargado)return;

/* ---------------- ids de bloque (TYPES de index.html) ---------------- */
var B={AIRE:0,PASTO:1,TIERRA:2,PIEDRA:3,TRONCO:4,HOJAS:5,ARENA:6,LADRILLO:7,CRISTAL:8,
  LANA:9,AGUA:10,TABLON:11,ADOQUIN:12,LAMPARA:13,NIEVE:14,COFRE:15,SBRICK:19,MARMOL:20,
  HORMIGON:21,TINT:22,TERRACOTA:23,ORO:24,DWOOD:25,NEON:26,ANTORCHA:27,LINTERNA:28,
  GLOW:29,PUERTA:30,PUERTA_AB:31};

/* materiales por estilo: muro, ventana, esquina, piso, techo, escalon, marco */
var PAL={
  piedra:  {n:'piedra',  muro:B.SBRICK,   ventana:B.TINT,     esquina:B.MARMOL,   piso:B.HORMIGON, techo:B.HORMIGON, escalon:B.ADOQUIN, marco:B.DWOOD},
  hormigon:{n:'hormigon',muro:B.HORMIGON, ventana:B.CRISTAL,  esquina:B.MARMOL,   piso:B.HORMIGON, techo:B.HORMIGON, escalon:B.ADOQUIN, marco:B.DWOOD},
  ladrillo:{n:'ladrillo',muro:B.LADRILLO, ventana:B.CRISTAL,  esquina:B.SBRICK,   piso:B.TABLON,   techo:B.SBRICK,   escalon:B.TABLON,  marco:B.DWOOD},
  madera:  {n:'madera',  muro:B.TABLON,   ventana:B.CRISTAL,  esquina:B.TRONCO,   piso:B.TABLON,   techo:B.LADRILLO, escalon:B.TABLON,  marco:B.DWOOD},
  marmol:  {n:'marmol',  muro:B.MARMOL,   ventana:B.TINT,     esquina:B.SBRICK,   piso:B.MARMOL,   techo:B.MARMOL,   escalon:B.ADOQUIN, marco:B.DWOOD}
};

/* el cine del Pueblo de Cubos: c0..c1 = 15 de ancho, f0..f1 = 25 de fondo, by..by+6 */
var CINE={ancho:15,fondo:25,alto:7};
var registro={};       /* clave -> resumen del edificio ya construido */
var EXCL=null;         /* caja que no se toca (para envolver algo que ya funciona) */
var log=[];            /* bitacora corta para reportar */

/* ---------------- acceso al motor ---------------- */
var W=null;
function motor(){W=window.__w;return !!(W&&W.setBlock&&W.get);}
function get(x,y,z){return motor()?W.get(x,y,z):0;}
function pon(x,y,z,t){
  if(!motor())return 0;
  if(enSitioElevador(x,y,z))return 0;          /* guarda: sitio del elevador */
  if(EXCL&&x>=EXCL.x0&&x<=EXCL.x1&&z>=EXCL.z0&&z<=EXCL.z1)return 0;
  if(W.get(x,y,z)===t)return 0;
  W.setBlock(x,y,z,t);return 1;
}
function ponSi(x,y,z,t){ /* solo si esta vacio: nunca tapa algo que ya funciona */
  if(!motor())return 0;
  if(enSitioElevador(x,y,z))return 0;          /* guarda: sitio del elevador */
  if(EXCL&&x>=EXCL.x0&&x<=EXCL.x1&&z>=EXCL.z0&&z<=EXCL.z1)return 0;
  if(W.get(x,y,z)!==B.AIRE)return 0;
  W.setBlock(x,y,z,t);return 1;
}
function caja(x0,y0,z0,x1,y1,z1,t,siVacio){
  var n=0;
  for(var y=y0;y<=y1;y++)for(var x=x0;x<=x1;x++)for(var z=z0;z<=z1;z++)n+=siVacio?ponSi(x,y,z,t):pon(x,y,z,t);
  return n;
}

/* ---------------- detectar el predio desde un punto de adentro ----------------
 * Toma una celda de adentro del edificio y devuelve {x0,z0,w,d,hb} del cuarto.
 * El relleno se hace justo debajo del techo, no a la altura de la calle: asi la
 * puerta no deja escapar el relleno hacia la calle. Sirve para no memorizar
 * coordenadas cuando el publicador rehaga el trazado de la ciudad.
 */
function detectar(px,pz,py){
  if(!motor())return null;
  px=Math.round(px);pz=Math.round(pz);
  var x,z,y;
  var techo=-1;
  for(y=Math.max(py||0,1);y<48;y++){if(get(px,y,pz)){techo=y;break;}}
  if(techo<3)return null;
  var hb=techo-1;
  while(hb>0&&!get(px,hb,pz))hb--;
  var yf=techo-1;
  while(yf>hb&&(get(px,yf,pz)!==B.AIRE))yf--;
  if(get(px,yf,pz)!==B.AIRE)return null;
  var visto={},cola=[[px,pz]],xmin=px,xmax=px,zmin=pz,zmax=pz,n=0;
  while(cola.length&&n<8000){
    var c=cola.pop(),cx2=c[0],cz2=c[1],k=cx2+','+cz2;
    if(visto[k])continue;
    if(Math.abs(cx2-px)>45||Math.abs(cz2-pz)>45)continue;
    var t=get(cx2,yf,cz2);
    if(t!==B.AIRE&&t!==B.PUERTA_AB&&t!==B.AGUA)continue;
    visto[k]=1;n++;
    if(cx2<xmin)xmin=cx2;if(cx2>xmax)xmax=cx2;
    if(cz2<zmin)zmin=cz2;if(cz2>zmax)zmax=cz2;
    cola.push([cx2+1,cz2],[cx2-1,cz2],[cx2,cz2+1],[cx2,cz2-1]);
  }
  if(n<6)return null;
  return {x0:xmin-1,z0:zmin-1,w:(xmax-xmin)+3,d:(zmax-zmin)+3,hb:hb,techo:techo,punto:[px,pz],celdas:n};
}

/* ---------------- escala contra el cine ---------------- */
function escala(w,d,alto){
  var r={ancho:+(w/CINE.ancho).toFixed(2),fondo:+(d/CINE.fondo).toFixed(2),alto:+(alto/CINE.alto).toFixed(2)};
  var minimo=Math.min(r.ancho,r.fondo);
  r.bajoEscala=minimo<0.6;
  r.aviso=r.bajoEscala?('mide '+w+'x'+d+', '+Math.round(minimo*100)+'% del cine: se ve reducido'):'';
  return r;
}

/* ---------------- suelo firme del predio ----------------
 * Se mira el anillo de afuera del predio (la calle), no lo de adentro: asi no se
 * confunde el techo del edificio con el suelo cuando ya esta construido.
 */
function suelo(x0,z0,w,d){
  var cuenta={},best=14,bn=-1,i,y,t,px,pz;
  var pts=[];
  for(var x=x0-1;x<=x0+w;x++){pts.push([x,z0-1]);pts.push([x,z0+d]);}
  for(var z=z0;z<=z0+d-1;z++){pts.push([x0-1,z]);pts.push([x0+w,z]);}
  for(i=0;i<pts.length;i++){
    px=pts[i][0];pz=pts[i][1];y=44;
    while(y>0){t=get(px,y,pz);if(t&&t!==B.AGUA&&t!==B.HOJAS&&t!==B.TRONCO)break;y--;}
    cuenta[y]=(cuenta[y]||0)+1;
  }
  for(var k in cuenta){if(cuenta[k]>bn){bn=cuenta[k];best=+k;}}
  return best;
}

/* ---------------- anillo interior (recorrido de la escalera) ---------------- */
function anillo(x0,z0,x1,z1){
  var r=[],x,z;
  for(x=x0;x<=x1;x++)r.push([x,z0]);
  for(z=z0+1;z<=z1;z++)r.push([x1,z]);
  for(x=x1-1;x>=x0;x--)r.push([x,z1]);
  for(z=z1-1;z>z0;z--)r.push([x0,z]);
  return r;
}


/* ---------------- hueco de paso que ya existe en un muro ----------------
 * Devuelve {lado,desde,hasta,y} del tramo de 2 o mas celdas vacias seguidas en
 * las dos filas bajas del perimetro, para enmarcarlo sin picar pared.
 */
function hallarHueco(x0,z0,w,d,hb){
  var lados=['norte','sur','oeste','este'];
  for(var li=0;li<4;li++){
    var lado=lados[li],n=(lado==='norte'||lado==='sur')?w:d;
    var ini=-1;
    for(var i=0;i<=n;i++){
      var px,pz;
      if(lado==='norte'){px=x0+i;pz=z0;}
      else if(lado==='sur'){px=x0+i;pz=z0+d-1;}
      else if(lado==='oeste'){px=x0;pz=z0+i;}
      else {px=x0+w-1;pz=z0+i;}
      var libre=(i<n)&&get(px,hb+1,pz)===B.AIRE&&get(px,hb+2,pz)===B.AIRE;
      if(libre&&ini<0)ini=i;
      if(!libre&&ini>=0){
        if(i-ini>=2)return {lado:lado,desde:ini,hasta:i-1,y:hb+1};
        ini=-1;
      }
    }
  }
  return null;
}

/* ---------------- puerta de calle con marco y dintel ----------------
 * Hueco de 2 de ancho por 3 de alto, con jambas, dintel, umbral y dos faroles.
 * Las dos hojas bajas son PUERTA_ABIERTA (31): no son solidas, se entra caminando.
 */
function puerta(ctx,lado){
  var x0=ctx.x0,x1=ctx.x1,z0=ctx.z0,z1=ctx.z1,hb=ctx.hb,pal=ctx.pal;
  var cx=(x0+x1)>>1, cz=(z0+z1)>>1, dx0,dz0,ax=0,az=0,n=0;
  lado=lado||'sur';
  if(lado==='sur'){dx0=cx-1;dz0=z1;az=-1;}
  else if(lado==='norte'){dx0=cx-1;dz0=z0;az=1;}
  else if(lado==='este'){dz0=cz-1;dx0=x1;ax=-1;}
  else {dz0=cz-1;dx0=x0;ax=1;}
  var horiz=(lado==='sur'||lado==='norte');
  var ancho=2,altoPuerta=3;
  /* hueco: se quita el muro y se deja paso libre */
  for(var a=0;a<ancho;a++)for(var y=hb+1;y<=hb+altoPuerta;y++){
    n+=pon(horiz?dx0+a:dx0,y,horiz?dz0:dz0+a,B.AIRE);
  }
  /* marco: jambas a los lados y dintel arriba */
  for(var y2=hb+1;y2<=hb+altoPuerta;y2++){
    n+=pon(horiz?dx0-1:dx0,y2,horiz?dz0:dz0-1,pal.marco);
    n+=pon(horiz?dx0+ancho:dx0,y2,horiz?dz0:dz0+ancho,pal.marco);
  }
  for(var b=0;b<ancho;b++)n+=pon(horiz?dx0+b:dx0,hb+altoPuerta+1,horiz?dz0:dz0+b,pal.marco);
  /* hojas abiertas: los dos bloques bajos de cada columna, no solidos */
  for(var c=0;c<ancho;c++){
    n+=pon(horiz?dx0+c:dx0,hb+1,horiz?dz0:dz0+c,B.PUERTA_AB);
    n+=pon(horiz?dx0+c:dx0,hb+2,horiz?dz0:dz0+c,B.PUERTA_AB);
  }
  /* umbral y banqueta de 3x2 afuera, al mismo nivel del piso */
  for(var q=0;q<3;q++)for(var a2=0;a2<ancho;a2++){
    var px=horiz?dx0+a2:dx0-ax*q, pz=horiz?dz0-az*q:dz0+a2;
    n+=pon(px,hb,pz,pal.piso);
  }
  /* faroles a los lados de la puerta */
  n+=pon(horiz?dx0-2:dx0+ax,hb+3,horiz?dz0-az:dz0-2,pal.marco);
  n+=pon(horiz?dx0-2:dx0+ax,hb+2,horiz?dz0-az:dz0-2,B.LINTERNA);
  n+=pon(horiz?dx0+ancho+1:dx0+ax,hb+3,horiz?dz0-az:dz0+ancho+1,pal.marco);
  n+=pon(horiz?dx0+ancho+1:dx0+ax,hb+2,horiz?dz0-az:dz0+ancho+1,B.LINTERNA);
  /* paso libre hacia adentro: dos celdas por delante del umbral */
  for(var k=1;k<=2;k++)for(var a3=0;a3<ancho;a3++){
    var ix=horiz?dx0+a3:dx0-ax*k, iz=horiz?dz0-az*k:dz0+a3;
    for(var y3=hb+1;y3<=hb+3;y3++)n+=pon(ix,y3,iz,B.AIRE);
  }
  ctx.prohibido={};
  for(var a4=0;a4<ancho;a4++)for(var k2=0;k2<=2;k2++){
    var px2=horiz?dx0+a4:dx0-ax*k2, pz2=horiz?dz0-az*k2:dz0+a4;
    ctx.prohibido[px2+','+pz2]=1;
  }
  return {x:horiz?dx0:dx0,y:hb+1,z:horiz?dz0:dz0,lado:lado,celdas:n};
}


/* ---------------- enmarcar un hueco que ya existe ----------------
 * Pone jambas, dintel, umbral, faroles y hojas abiertas sin tocar la pared que
 * ya esta: solo escribe en las celdas del hueco y en las de al lado.
 */
function enmarcarHueco(ctx,hueco){
  var x0=ctx.x0,z0=ctx.z0,w=ctx.w,d=ctx.d,hb=ctx.hb,pal=ctx.pal;
  var lado=hueco.lado, a=hueco.desde, b=hueco.hasta, n=0, horiz=(lado==='norte'||lado==='sur');
  var cel=function(i){ /* celda del perimetro en la posicion i */
    if(lado==='norte')return [x0+i,z0];
    if(lado==='sur')return [x0+i,z0+d-1];
    if(lado==='oeste')return [x0,z0+i];
    return [x0+w-1,z0+i];
  };
  var dentro=function(i){ /* celda de adentro, pegada al muro */
    if(lado==='norte')return [x0+i,z0+1];
    if(lado==='sur')return [x0+i,z0+d-2];
    if(lado==='oeste')return [x0+1,z0+i];
    return [x0+w-2,z0+i];
  };
  var fuera=function(i){
    if(lado==='norte')return [x0+i,z0-1];
    if(lado==='sur')return [x0+i,z0+d];
    if(lado==='oeste')return [x0-1,z0+i];
    return [x0+w,z0+i];
  };
  /* jambas a los dos lados del hueco */
  var A=cel(a-1),Bc=cel(b+1);
  for(var y=hb+1;y<=hb+3;y++){n+=pon(A[0],y,A[1],pal.marco);n+=pon(Bc[0],y,Bc[1],pal.marco);}
  /* dintel sobre todo el hueco */
  for(var i=a;i<=b;i++){var c=cel(i);n+=pon(c[0],hb+3,c[1],pal.marco);}
  /* hojas abiertas en las dos filas de abajo (no son solidas: se entra caminando) */
  for(var i2=a;i2<=b;i2++){var c2=cel(i2);n+=pon(c2[0],hb+1,c2[1],B.PUERTA_AB);n+=pon(c2[0],hb+2,c2[1],B.PUERTA_AB);}
  /* umbral y banqueta de 2 de fondo, al mismo nivel del piso */
  for(var q=1;q<=2;q++)for(var i3=a;i3<=b;i3++){var f=fuera(i3);n+=pon(f[0],hb,f[1],pal.piso);}
  /* faroles a los lados, por fuera */
  var f1=fuera(a-1),f2=fuera(b+1);
  n+=pon(f1[0],hb+2,f1[1],B.LINTERNA);n+=pon(f2[0],hb+2,f2[1],B.LINTERNA);
  /* paso libre hacia adentro: dos celdas por delante */
  for(var k=1;k<=2;k++)for(var i4=a;i4<=b;i4++){
    var d1=dentro(i4),ix=d1[0],iz=d1[1];
    var dx=(lado==='este')?-1:(lado==='oeste')?1:0, dz=(lado==='sur')?-1:(lado==='norte')?1:0;
    for(var y3=hb+1;y3<=hb+3;y3++)n+=pon(ix+dx*(k-1),y3,iz+dz*(k-1),B.AIRE);
  }
  ctx.prohibido=ctx.prohibido||{};
  for(var i5=a;i5<=b;i5++){var c5=cel(i5);ctx.prohibido[c5[0]+','+c5[1]]=1;}
  return {x:cel(a)[0],y:hb+1,z:cel(a)[1],lado:lado,celdas:n,ancho:b-a+1,enmarcado:true};
}

/* ---------------- escalera interior ----------------
 * Caracol por el anillo interior: un escalon por celda, sube 1 por bloque, da la
 * vuelta a la planta y sale por un hueco en la losa de arriba. Cabe en cualquier
 * edificio con interior de 2x3 o mas, que es lo que fallaba en las torres angostas.
 */
function escalera(ctx){
  var i0x=ctx.x0+1,i0z=ctx.z0+1,i1x=ctx.x1-1,i1z=ctx.z1-1;
  if(i1x-i0x<1||i1z-i0z<1)return {ok:false,motivo:'interior de menos de 3x3'};
  var ring,k;
  /* si hay espacio, la escalera va al centro y deja las paredes libres para amueblar */
  if(!ctx.forzarAnillo&&i1x-i0x+1>=5&&i1z-i0z+1>=5){
    var ncx=Math.floor((i0x+i1x)/2),ncz=Math.floor((i0z+i1z)/2);
    ring=anillo(ncx-1,ncz-1,ncx+1,ncz+1);
    ctx.nucleo=[ncx,ncz];
  }else{
    ring=anillo(i0x,i0z,i1x,i1z);
  }
  var libre=[];
  for(k=0;k<ring.length;k++){
    var c=ring[k];
    if(ctx.prohibido&&ctx.prohibido[c[0]+','+c[1]])continue;
    libre.push(c);
  }
  if(libre.length<ctx.paso+1)return {ok:false,motivo:'anillo interior muy corto ('+libre.length+' celdas)'};
  var idx=0,n=0,primer=null,ultimo=null,usadas=[];
  for(var f=0;f<ctx.pisos-1;f++){
    var yBase=ctx.hb+f*ctx.paso;
    for(var s=1;s<=ctx.paso;s++){
      var cel=libre[idx%libre.length];idx++;
      var y=yBase+s;
      n+=pon(cel[0],y,cel[1],ctx.pal.escalon);
      usadas.push([cel[0],y,cel[1]]);
      if(!primer)primer=[cel[0],y,cel[1]];
      /* aire para la cabeza en los tres escalones de arriba y hueco en la losa */
      if(s>=ctx.paso-2){
        n+=pon(cel[0],y+1,cel[1],B.AIRE);
        n+=pon(cel[0],y+2,cel[1],B.AIRE);
        n+=pon(cel[0],yBase+ctx.paso,cel[1],B.AIRE);
      }
      ultimo=[cel[0],y,cel[1]];
    }
  }
  /* poste central del hueco de la escalera */
  if(ctx.nucleo){
    for(var yy=ctx.hb+1;yy<=ctx.hb+ctx.alto;yy++)pon(ctx.nucleo[0],yy,ctx.nucleo[1],ctx.pal.esquina);
  }
  /* las celdas de la escalera y el aire de arriba quedan vetadas para el mobiliario */
  ctx.anillo=ctx.anillo||{};
  for(var u=0;u<usadas.length;u++){
    ctx.anillo[usadas[u][0]+','+usadas[u][2]]=1;
  }
  return {ok:true,escalones:n,desde:primer,hasta:ultimo,celdas:libre.length,usadas:usadas.length};
}

/* ---------------- mobiliario de una planta ----------------
 * Solo escribe en celdas vacias y nunca sobre el anillo de la escalera ni el paso
 * de la puerta. Devuelve cuantas piezas puso.
 */
function amueblar(ctx,f){
  var y=ctx.hb+f*ctx.paso+1;                 /* piso de la planta */
  var x0=ctx.x0+1,x1=ctx.x1-1,z0=ctx.z0+1,z1=ctx.z1-1;
  var cx=(x0+x1)>>1,cz=(z0+z1)>>1;
  var libre=function(x,z){
    if(x<x0||x>x1||z<z0||z>z1)return false;
    if(ctx.prohibido&&ctx.prohibido[x+','+z])return false;
    if(ctx.anillo&&ctx.anillo[x+','+z])return false;
    return get(x,y,z)===B.AIRE;
  };
  var n=0;
  var poner=function(x,z,t){if(!libre(x,z))return false;ponSi(x,y,z,t);n++;return true;};
  /* la escalera ocupa una franja: el mobiliario se corre a donde hay lugar */
  var anclas=[[cx,z0],[cx,z1],[x0,cz],[x1,cz],[cx-2,z0],[cx+2,z1],[x0+1,z1-1],
              [x1-1,z0+1],[cx+2,z0],[cx-2,z1],[x0+1,z0+2],[x1-1,z1-2]];
  /* 1. mesa con dos sillas */
  for(var i=0;i<anclas.length;i++){
    var ax=anclas[i][0],az=anclas[i][1];
    if(libre(ax,az)&&libre(ax-1,az)&&libre(ax+1,az)){
      poner(ax,az,B.TABLON);poner(ax-1,az,B.DWOOD);poner(ax+1,az,B.DWOOD);
      break;
    }
  }
  /* 2. cofre con cosas adentro */
  for(var j=0;j<anclas.length;j++){
    var bx=anclas[j][0],bz=anclas[j][1];
    if(poner(bx,bz,B.COFRE)){
      try{
        if(window.__w&&window.__w.chests&&window.__w.chests.set)
          window.__w.chests.set(bx+','+y+','+bz,[B.LANA,B.TABLON,B.ANTORCHA,B.COFRE,B.CRISTAL,0,0,0,0]);
      }catch(e){}
      break;
    }
  }
  /* 3. cama de dos bloques contra una pared */
  for(var k=0;k<anclas.length;k++){
    var mx=anclas[k][0],mz=anclas[k][1];
    if(libre(mx,mz)&&libre(mx,mz+1)){poner(mx,mz,B.LANA);poner(mx,mz+1,B.LANA);break;}
  }
  /* 4. banco, planta y cuadro: adornos que nunca tapan el paso */
  for(var q=0;q<anclas.length;q++){
    var px=anclas[q][0],pz=anclas[q][1];
    if(libre(px,pz)&&get(px,y+1,pz)===B.AIRE){poner(px,pz,B.DWOOD);break;}
  }
  for(var r=0;r<anclas.length;r++){
    var sx=anclas[r][0],sz=anclas[r][1];
    if(libre(sx,sz)){poner(sx,sz,B.HOJAS);break;}
  }
  /* 5. lampara colgada al centro del techo y neon en una esquina */
  var techo=ctx.hb+(f+1)*ctx.paso-1;
  ponSi(cx,techo,cz,B.LAMPARA);
  ponSi(x0,techo,z0,B.NEON);
  /* 6. alfombra: se cambia el acabado del piso, no se pone un bloque encima */
  for(var ax2=cx-1;ax2<=cx;ax2++)for(var az2=cz-1;az2<=cz;az2++)
    if(ax2>x0&&ax2<x1&&az2>z0&&az2<z1)pon(ax2,ctx.hb+f*ctx.paso,az2,B.LANA);
  return n;
}

/* ================= construir ================= */
function construir(op){
  op=op||{};
  if(!motor())return {ok:false,motivo:'el motor del juego no esta listo'};
  var w=Math.max(7,Math.round(op.w||15)), d=Math.max(7,Math.round(op.d||15));
  var x0=(op.x0!==undefined)?Math.round(op.x0):Math.round(W.me.x)-(w>>1);
  var z0=(op.z0!==undefined)?Math.round(op.z0):Math.round(W.me.z)-(d>>1);
  var paso=Math.max(4,Math.min(6,Math.round(op.paso||5)));
  var pisos=Math.max(1,Math.min(6,Math.round(op.pisos||3)));
  var alto=paso*pisos;
  var hb=(op.hb!==undefined)?Math.round(op.hb):suelo(x0,z0,w,d);
  var pal=PAL[op.estilo]||PAL.piedra;
  if(op.excluir){EXCL={x0:Math.round(op.excluir.x0),z0:Math.round(op.excluir.z0),x1:Math.round(op.excluir.x1),z1:Math.round(op.excluir.z1)};}
  var clave=[x0,z0,w,d,hb,paso,pisos,pal.n].join('|')+(EXCL?('|ex'+EXCL.x0+','+EXCL.z0):'');
  if(registro[clave]&&!op.forzar)return {ok:true,saltado:true,motivo:'ya estaba construido',clave:clave,edificio:registro[clave]};
  var ctx={x0:x0,z0:z0,x1:x0+w-1,z1:z0+d-1,hb:hb,paso:paso,pisos:pisos,alto:alto,pal:pal,
    forzarAnillo:!!op.escaleraAnillo};
  var n=0,x,y,z,f;

  /* 1. terreno del predio: base firme y aire arriba (solo dentro del predio) */
  n+=caja(x0,hb,z0,x0+w-1,hb,z0+d-1,pal.piso);
  for(y=hb+1;y<=hb+alto+4;y++)n+=caja(x0,y,z0,x0+w-1,y,z0+d-1,B.AIRE,false);

  /* 2. muros con franja de ventanas por planta */
  for(f=0;f<pisos;f++){
    var yb=hb+1+f*paso, yt=hb+paso*(f+1);
    for(y=yb;y<=yt;y++){
      var fila=y-yb, ventana=(fila>=1&&fila<=2);
      for(x=x0;x<=x0+w-1;x++)for(z=z0;z<=z0+d-1;z++){
        var ex=(x===x0||x===x0+w-1), ez=(z===z0||z===z0+d-1);
        if(!ex&&!ez)continue;
        n+=pon(x,y,z,(ex&&ez)?pal.esquina:(ventana?pal.ventana:pal.muro));
      }
    }
    /* losa de entrepiso (y el techo en la ultima) */
    n+=caja(x0,yb+paso-1,z0,x0+w-1,yb+paso-1,z0+d-1,pal.piso);
  }

  /* 3. puerta de calle */
  var pu=puerta(ctx,op.puerta||'sur');

  /* 4. escalera interior que llega hasta arriba */
  var es=escalera(ctx);   /* deja marcadas en ctx.anillo las celdas que no se amueblan */

  /* 5. contenido en cada piso */
  var muebles=0;
  for(f=0;f<pisos;f++)muebles+=amueblar(ctx,f);

  /* 6. remate: pretil, luces y antena */
  var yt2=hb+alto;
  for(x=x0;x<=x0+w-1;x++){n+=pon(x,yt2+1,z0,pal.esquina);n+=pon(x,yt2+1,z0+d-1,pal.esquina);}
  for(z=z0;z<=z0+d-1;z++){n+=pon(x0,yt2+1,z,pal.esquina);n+=pon(x0+w-1,yt2+1,z,pal.esquina);}
  for(var gx=1;gx<w-1;gx+=3)n+=pon(x0+gx,yt2+2,z0+1,B.GLOW);
  n+=pon(x0+((w-1)>>1),yt2+2,z0+((d-1)>>1),B.GLOW);
  n+=pon(x0+((w-1)>>1),yt2+3,z0+((d-1)>>1),B.ORO);

  EXCL=null;
  var res={ok:true,clave:clave,x0:x0,z0:z0,w:w,d:d,hb:hb,alto:alto,pisos:pisos,paso:paso,
    estilo:pal.n,bloques:n,puerta:pu,escalera:es,muebles:muebles,escala:escala(w,d,alto)};
  registro[clave]=res;
  log.push('construido '+w+'x'+d+' en '+x0+','+z0+' ('+n+' bloques)');
  return res;
}

/* ================= revisar: como esta un edificio que ya existe ================= */
function revisar(op){
  op=op||{};
  if(!motor())return {ok:false,motivo:'el motor del juego no esta listo'};
  var x0=Math.round(op.x0),z0=Math.round(op.z0),w=Math.round(op.w),d=Math.round(op.d);
  var x1=x0+w-1,z1=z0+d-1;
  var hb=(op.hb!==undefined)?Math.round(op.hb):suelo(x0,z0,w,d);
  var altoMax=0,y,x,z;
  for(y=hb;y<48;y++)for(x=x0;x<=x1;x++)for(z=z0;z<=z1;z++)if(get(x,y,z))altoMax=y-hb;
  /* puerta: bloques 30/31 en el perimetro a la altura de la calle, o hueco de paso
   * de 2 o mas celdas seguidas en el muro (puerta sin hoja) */
  var puerta=false,hoja=0,hueco=0;
  for(y=hb+1;y<=hb+3;y++)for(x=x0;x<=x1;x++)for(z=z0;z<=z1;z++){
    var ex=(x===x0||x===x1),ez=(z===z0||z===z1);
    if(!ex&&!ez)continue;
    var t=get(x,y,z);
    if(t===B.PUERTA||t===B.PUERTA_AB){puerta=true;hoja++;}
  }
  var corrida=0;
  for(var lado=0;lado<4;lado++){
    corrida=0;
    for(var i=0;i<=(lado<2?(w-1):(d-1));i++){
      var px=(lado===0)?x0+i:(lado===1)?x1-i:(lado===2)?x0:x1;
      var pz=(lado===0)?z0:(lado===1)?z1:(lado===2)?z0+i:z1-i;
      var libre2=(get(px,hb+1,pz)===B.AIRE&&get(px,hb+2,pz)===B.AIRE);
      if(libre2){corrida++;if(corrida>hueco)hueco=corrida;}
      else corrida=0;
    }
  }
  /* un hueco en el muro NO es una puerta: es un agujero. Puerta = hoja colocada. */
  var puertaReal=puerta;puerta=puertaReal;
  /* pisos: cuantas losas hay dentro (celdas interiores macizas por nivel). Se
   * cuentan despues de detectar las losas, en el bloque de la escalera. */
  var pisos=0;
  /* escalera: escalones sueltos (solido con aire encima) que suben pegados uno de otro */
  var porAltura={},escalones=0,losas={};
  for(y=hb+1;y<=hb+altoMax;y++){
    var sol=0,tot=0;
    for(x=x0+1;x<x1;x++)for(z=z0+1;z<z1;z++){tot++;if(get(x,y,z))sol++;}
    if(tot&&sol/tot>0.75)losas[y]=1;
  }
  for(var ky in losas){if(+ky>hb+1)pisos++;}
  for(y=hb+1;y<=hb+altoMax;y++){
    if(losas[y])continue;
    for(x=x0+1;x<x1;x++)for(z=z0+1;z<z1;z++){
      if(get(x,y,z)&&!get(x,y+1,z)&&!get(x,y+2,z)){(porAltura[y]=porAltura[y]||[]).push([x,z]);escalones++;}
    }
  }
  var alturasEsc=Object.keys(porAltura).map(Number).sort(function(a,b){return a-b;});
  var escalera=false;
  if(alturasEsc.length>=3){
    for(var e=0;e+2<alturasEsc.length&&!escalera;e++){
      var A=porAltura[alturasEsc[e]],B2=porAltura[alturasEsc[e+1]],C=porAltura[alturasEsc[e+2]];
      if(alturasEsc[e+1]-alturasEsc[e]!==1||alturasEsc[e+2]-alturasEsc[e+1]!==1)continue;
      for(var ia=0;ia<A.length&&!escalera;ia++)for(var ib=0;ib<B2.length&&!escalera;ib++){
        if(Math.abs(A[ia][0]-B2[ib][0])>1||Math.abs(A[ia][1]-B2[ib][1])>1)continue;
        for(var ic=0;ic<C.length;ic++){
          if(Math.abs(C[ic][0]-B2[ib][0])<=1&&Math.abs(C[ic][1]-B2[ib][1])<=1){escalera=true;break;}
        }
      }
    }
  }
  /* contenido: muebles y adornos adentro */
  var muebles=0;
  var MUEBLE={};MUEBLE[B.TABLON]=1;MUEBLE[B.COFRE]=1;MUEBLE[B.LANA]=1;MUEBLE[B.LAMPARA]=1;
  MUEBLE[B.DWOOD]=1;MUEBLE[B.HOJAS]=1;MUEBLE[B.NEON]=1;MUEBLE[B.ANTORCHA]=1;MUEBLE[B.LINTERNA]=1;
  for(y=hb+1;y<=hb+altoMax;y++)for(x=x0+1;x<x1;x++)for(z=z0+1;z<z1;z++)if(MUEBLE[get(x,y,z)])muebles++;
  var r={ok:true,x0:x0,z0:z0,w:w,d:d,hb:hb,alto:altoMax,
    puerta:puertaReal,hojas:hoja,hueco:hueco,pisos:pisos,escalera:escalera,muebles:muebles,
    escala:escala(w,d,altoMax)};
  r.huecoSinMarco=(!puertaReal&&hueco>=2);
  r.cascarones=!puertaReal&&pisos<=1;
  r.resumen=(puertaReal?'con puerta de hoja':(r.huecoSinMarco?('SIN puerta: hueco de '+hueco+' sin marco'):'SIN puerta'))+', '+(pisos>1?pisos+' losas':'sin losas')+
    ', '+(escalera?'con escalera':'SIN escalera')+', '+(muebles?'con contenido ('+muebles+')':'vacio')+
    ', alto '+altoMax+', '+w+'x'+d+(r.escala.bajoEscala?' (bajo la escala del cine)':'');
  return r;
}

/* ---------------- vanos: columnas de puerta del predio ----------------
 * Devuelve cada columna de puerta con su direccion hacia adentro. Se busca en el
 * perimetro del predio, asi sirve igual para una puerta nueva y para una que ya estaba.
 */
function vanosDe(ctx){
  var x0=ctx.x0,z0=ctx.z0,x1=ctx.x1,z1=ctx.z1,hb=ctx.hb;
  var out=[],visto={},pts=[];
  for(var x=x0;x<=x1;x++){pts.push([x,z0,0,1]);pts.push([x,z1,0,-1]);}
  for(var z=z0+1;z<=z1-1;z++){pts.push([x0,z,1,0]);pts.push([x1,z,-1,0]);}
  for(var i=0;i<pts.length;i++){
    var px=pts[i][0],pz=pts[i][1],k=px+','+pz;
    if(visto[k])continue;
    var a=get(px,hb+1,pz),b=get(px,hb+2,pz);
    if(a===B.PUERTA||a===B.PUERTA_AB||b===B.PUERTA||b===B.PUERTA_AB){visto[k]=1;out.push({x:px,z:pz,ix:pts[i][2],iz:pts[i][3]});}
  }
  return out;
}

/* ---------------- proteger el paso: dos celdas adentro del vano ----------------
 * Se llama ANTES de amueblar: asi no se pone un mueble en la entrada, exista la
 * puerta desde antes o se acabe de abrir.
 */
function protegerPaso(ctx){
  var v=vanosDe(ctx),n=0;
  for(var i=0;i<v.length;i++)for(var k=1;k<=2;k++){
    ctx.prohibido[(v[i].x+v[i].ix*k)+','+(v[i].z+v[i].iz*k)]=1;n++;
  }
  return n;
}

/* ---------------- curar vanos: las dos hojas y el paso libre ----------------
 * 1) toda columna de puerta tiene que tener sus dos hojas (30/31). Si falta una y
 *    la celda esta vacia, se pone abierta (31): no es solida, se entra caminando.
 * 2) las dos celdas de adentro del vano no pueden tener un mueble solido (tablon,
 *    cofre, lana, nieve, hojas, arena, madera oscura): se despejan.
 * Solo toca celdas con defecto; no toca piso, muro ni marco.
 */
function curarVanos(ctx){
  var v=vanosDe(ctx),r={vanos:v.length,hojasPuestas:0,despejadas:0,en:[]};
  var MUEBLE={};MUEBLE[B.TABLON]=1;MUEBLE[B.COFRE]=1;MUEBLE[B.LANA]=1;MUEBLE[B.NIEVE]=1;MUEBLE[B.HOJAS]=1;MUEBLE[B.ARENA]=1;MUEBLE[B.DWOOD]=1;
  for(var i=0;i<v.length;i++){
    var px=v[i].x,pz=v[i].z;
    for(var y=ctx.hb+1;y<=ctx.hb+2;y++){
      var t=get(px,y,pz);
      if(t===B.AIRE||t===B.AGUA){pon(px,y,pz,B.PUERTA_AB);r.hojasPuestas++;r.en.push([px,y,pz]);}
    }
    for(var k=1;k<=2;k++)for(var y2=ctx.hb+1;y2<=ctx.hb+2;y2++){
      var qx=px+v[i].ix*k,qz=pz+v[i].iz*k;
      if(MUEBLE[get(qx,y2,qz)]){pon(qx,y2,qz,B.AIRE);r.despejadas++;r.en.push([qx,y2,qz]);}
    }
  }
  return r;
}

/* ================= reparar: arreglar un edificio existente sin tirarlo ================= */
function reparar(op){
  op=op||{};
  if(!motor())return {ok:false,motivo:'el motor del juego no esta listo'};
  if(op.punto&&op.x0===undefined){
    var det=detectar(op.punto[0],op.punto[1],op.punto[2]);
    if(!det)return {ok:false,motivo:'no encontre el edificio en ese punto'};
    op={x0:det.x0,z0:det.z0,w:det.w,d:det.d,hb:det.hb,estilo:op.estilo,puerta:op.puerta,paso:op.paso};
  }
  var antes=revisar(op);
  var x0=antes.x0,z0=antes.z0,w=antes.w,d=antes.d,hb=antes.hb,alto=antes.alto||0;
  var pal=PAL[op.estilo]||PAL.piedra;
  var paso=Math.max(4,Math.min(6,Math.round(op.paso||5)));
  var pisos=Math.max(1,Math.floor(alto/paso));
  var ctx={x0:x0,z0:z0,x1:x0+w-1,z1:z0+d-1,w:w,d:d,hb:hb,paso:paso,pisos:pisos,alto:alto,pal:pal,prohibido:{}};
  var hecho={puerta:false,pisos:0,escalera:false,muebles:0,omitido:[]};
  var n=0,f,x,z;

  /* 1. puerta: si ya hay un hueco de paso se enmarca; si no, se abre uno */
  if(!antes.puerta){
    var hueco=hallarHueco(x0,z0,w,d,hb);
    if(hueco){
      var pu=enmarcarHueco(ctx,hueco);
      hecho.puerta=true;hecho.puertaEn=[pu.x,pu.y,pu.z];hecho.anchoPuerta=pu.ancho;n+=pu.celdas;
      hecho.como='marco el hueco que ya existia';
    }else{
      var pu2=puerta(ctx,op.puerta||'sur');
      hecho.puerta=true;hecho.puertaEn=[pu2.x,pu2.y,pu2.z];n+=pu2.celdas;
      hecho.como='abra puerta nueva';
    }
  }else{
    hecho.como='ya tenia puerta';
  }
  /* el paso queda protegido exista la puerta desde antes o se acabe de abrir */
  hecho.pasoProtegido=protegerPaso(ctx);

  /* 2. losas y escalera: SOLO si el edificio esta hueco por dentro.
   * Si ya tiene muebles o es una sola planta alta, no se le mete una losa en
   * medio: eso seria tirar lo que funciona. */
  var interiorVacio=(antes.muebles<=2);
  var cabe=(alto>=paso*2+1);
  if(!antes.escalera&&interiorVacio&&cabe){
    for(f=1;f<pisos;f++){
      var yl=hb+f*paso,solido=0,total=0;
      for(x=x0+1;x<x0+w-1;x++)for(z=z0+1;z<z0+d-1;z++){total++;if(get(x,yl,z))solido++;}
      if(total&&solido/total<0.5){
        for(x=x0+1;x<x0+w-1;x++)for(z=z0+1;z<z0+d-1;z++)n+=ponSi(x,yl,z,pal.piso);
        hecho.pisos++;
      }
    }
    var es=escalera(ctx);
    if(es.ok){hecho.escalera=true;hecho.escalones=es.escalones;n+=es.escalones;}
    else hecho.escaleraMotivo=es.motivo;
  }else if(!antes.escalera){
    hecho.omitido.push(interiorVacio?('no cabe escalera: alto '+alto+' con paso '+paso):'tiene muebles adentro: no se le mete losa');
  }

  /* 3. contenido: solo en plantas vacias, y solo en celdas vacias */
  for(f=0;f<Math.max(1,pisos);f++){
    var yy=hb+f*paso+1,mueble=0;
    for(x=x0+1;x<x0+w-1;x++)for(z=z0+1;z<z0+d-1;z++){
      var t=get(x,yy,z);
      if(t===B.TABLON||t===B.COFRE||t===B.LANA||t===B.DWOOD||t===B.HOJAS)mueble++;
    }
    if(mueble<=2)hecho.muebles+=amueblar(ctx,f);
  }

  hecho.vanos=curarVanos(ctx);
  hecho.bloques=n;
  hecho.antes=antes.resumen;
  hecho.despues=revisar(op).resumen;
  return {ok:true,reparado:hecho,antes:antes};
}

/* ================= ambientar: hacer habitable un edificio ya construido =================
 * Solo escribe en celdas vacias (el piso y las paredes solo se retocan de acabado).
 * Respeta el hueco del elevador (excluir + 1 celda de respeto), la banda de la escalera
 * (anilloPerimetro) y los pasos de las puertas.
 * Planta baja: recepcion con mostrador y taburetes, bancas contra pared, plantas.
 * Cada planta: placa con el numero de piso, bancas, planta, alfombra y lampara de techo.
 */
var DIG3={
 '0':['XXX','X.X','XXX'],
 '1':['.X.','XX.','.X.'],
 '2':['XXX','.XX','XXX'],
 '3':['XXX','.XX','XXX'],
 '4':['X.X','XXX','..X'],
 '5':['XXX','XX.','XXX'],
 '6':['XXX','XX.','XXX'],
 '7':['XXX','..X','..X'],
 '8':['XXX','XXX','XXX'],
 '9':['XXX','XXX','..X']
};
function ambientar(op){
  op=op||{};
  if(!motor())return {ok:false,motivo:'el motor del juego no esta listo'};
  var x0=Math.round(op.x0),z0=Math.round(op.z0),w=Math.round(op.w),d=Math.round(op.d);
  var hb=(op.hb!==undefined)?Math.round(op.hb):suelo(x0,z0,w,d);
  var paso=Math.max(4,Math.min(6,Math.round(op.paso||4)));
  var pisos=Math.max(1,Math.round(op.pisos||4));
  var x1=x0+w-1,z1=z0+d-1;
  var prohibido={},i,x,z,f,c,r;
  var marca=function(a,b){prohibido[a+','+b]=1;};
  if(op.excluir){var e=op.excluir;
    for(x=e.x0-1;x<=e.x1+1;x++)for(z=e.z0-1;z<=e.z1+1;z++)marca(x,z);}
  if(op.anilloPerimetro){
    for(x=x0+1;x<=x1-1;x++){marca(x,z0+1);marca(x,z1-1);}
    for(z=z0+1;z<=z1-1;z++){marca(x0+1,z);marca(x1-1,z);}
  }
  var s=op.salida;
  if(s){var dir=s.dir||'norte';
    for(i=0;i<3;i++)for(c=-1;c<=2;c++){
      if(dir==='norte')marca(s.x+c,s.z-i);
      else if(dir==='sur')marca(s.x+c,s.z+i);
      else if(dir==='oeste')marca(s.x-i,s.z+c);
      else marca(s.x+i,s.z+c);
    }}
  var p=op.puerta;
  if(p){var dp=p.dir||'sur';
    for(i=0;i<3;i++)for(c=-1;c<=2;c++){
      if(dp==='sur')marca(p.x+c,p.z-i);
      else if(dp==='norte')marca(p.x+c,p.z+i);
      else if(dp==='este')marca(p.x-i,p.z+c);
      else marca(p.x+i,p.z+c);
    }}
  var n=0,detalle={placas:[],recepcion:0,bancas:0,plantas:0,alfombras:0,luces:0,notas:[]};
  var dentro=function(a,b){return a>x0&&a<x1&&b>z0&&b<z1;};
  var libreEn=function(a,b,y){if(!dentro(a,b))return false;if(prohibido[a+','+b])return false;return get(a,y,b)===B.AIRE;};
  var put=function(a,y,b,t){if(!libreEn(a,b,y))return 0;ponSi(a,y,b,t);n++;return 1;};
  var solido=function(a,y,b){return get(a,y,b)!==B.AIRE;};
  var yp=function(ff){return hb+ff*paso+1;};

  /* ---------- una planta ---------- */
  for(f=0;f<pisos;f++){
    var yf=yp(f),techo=hb+(f+1)*paso-1;
    /* 1. placa con el numero de piso: panel de 3x3 pegado a una pared, mirando al pasillo */
    var pat=DIG3[String(f+1)]||DIG3['1'],puesta=false;
    var cand=[];
    if(s){cand.push([s.x-4,s.z-1],[s.x+2,s.z-1],[s.x-4,s.z],[s.x+2,s.z],[s.x-4,s.z+1],[s.x+2,s.z+1],[s.x-1,s.z-3],[s.x-1,s.z+2]);}
    cand.push([x0+2,z0+2],[x1-4,z0+2],[x0+2,z1-4],[x1-4,z1-4]);
    for(i=0;i<cand.length&&!puesta;i++){
      var ax=cand[i][0],az=cand[i][1],okc=true;
      for(r=0;r<3;r++)for(c=0;c<3;c++)if(!libreEn(ax+c,az,yf+r))okc=false;
      if(!okc)continue;
      var k=0;
      for(r=0;r<3;r++)for(c=0;c<3;c++)k+=put(ax+c,yf+2-r,az,(pat[r].charAt(c)==='X')?B.LANA:B.TERRACOTA);
      detalle.placas.push([ax,yf,az,f+1,k]);puesta=true;
    }
    if(!puesta)detalle.notas.push('piso '+(f+1)+': sin hueco para la placa');
    /* 2. bancas: 3 de largo, pegadas a una pared (pared detras, no en mitad del salon) */
    var nb=0;
    for(z=z0+2;z<=z1-2&&nb<2;z++)for(x=x0+2;x<=x1-3&&nb<2;x++){
      if(!libreEn(x,z,yf)||!libreEn(x+1,z,yf)||!libreEn(x+2,z,yf))continue;
      var pared=(solido(x,yf,z-1)&&solido(x,yf,z+1))||(solido(x-1,yf,z)&&solido(x+3,yf,z));
      if(!pared)continue;
      if(solido(x,yf,z+1)||solido(x,yf,z-1)){
        put(x,yf,z,B.TABLON);put(x+1,yf,z,B.TABLON);put(x+2,yf,z,B.TABLON);
      }else{
        put(x,yf,z,B.TABLON);put(x,yf,z+1,B.TABLON);put(x,yf,z+2,B.TABLON);
      }
      detalle.bancas++;nb++;
    }
    /* 3. plantas en las esquinas del salon */
    var np=0;
    var esq=[[x0+2,z0+2],[x1-2,z0+2],[x0+2,z1-2],[x1-2,z1-2],[x0+2,(z0+z1)>>1],[x1-2,(z0+z1)>>1]];
    for(i=0;i<esq.length&&np<2;i++){
      var px=esq[i][0],pz=esq[i][1];
      if(libreEn(px,pz,yf)&&libreEn(px,pz,yf+1)){put(px,yf,pz,B.TERRACOTA);put(px,pz===pz?yf+1:yf+1,pz,B.HOJAS);detalle.plantas++;np++;}
    }
    /* 4. techo: lampara en el pasillo, no en el centro (el centro es el hueco del elevador) */
    var candL=[];
    if(s){candL.push([s.x,yf-1+paso-1,s.z-1],[s.x-3,techo,s.z],[s.x+2,techo,s.z]);}
    candL.push([(x0+x1)>>1,techo,z0+2],[(x0+x1)>>1,techo,z1-2]);
    for(i=0;i<candL.length;i++){
      var L=candL[i];
      if(L[1]===techo&&put(L[0],techo,L[2],B.LAMPARA)){detalle.luces++;break;}
    }
    detalle.luces+=put(x0+2,techo,z0+2,B.NEON);
    detalle.luces+=put(x1-2,techo,z1-2,B.NEON);
  }

  /* ---------- planta baja: recepcion, mostrador, taburetes ---------- */
  var y0p=yp(0);
  var hechoRec=false;
  for(var zr=z0+2;zr<=z1-2&&!hechoRec;zr++)for(var xr=x0+2;xr<=x1-6&&!hechoRec;xr++){
    var okc2=true;
    for(i=0;i<4;i++)if(!libreEn(xr+i,zr,y0p))okc2=false;
    if(!okc2)continue;
    for(i=0;i<4;i++){put(xr+i,y0p,zr,B.TABLON);n+=0;}
    put(xr,y0p+1,zr,B.LINTERNA);put(xr+3,y0p+1,zr,B.LINTERNA);put(xr+1,y0p+1,zr,B.COFRE);
    put(xr+1,y0p,zr+1,B.DWOOD);put(xr+2,y0p,zr+1,B.DWOOD);
    detalle.recepcion=1;hechoRec=true;detalle.mostrador=[xr,y0p,zr];
  }
  if(!hechoRec)detalle.notas.push('planta baja: sin hueco para el mostrador');
  /* alfombra de llegada del elevador: se cambia el acabado del piso, no se pone bloque */
  if(s){
    var cont=0;
    for(i=0;i<3;i++)for(c=-1;c<=1;c++){
      var fx=s.x+c,fz=(s.dir==='sur')?s.z+i:s.z-i;
      if(!dentro(fx,fz))continue;
      if(get(fx,y0p-1,fz)===B.AIRE)continue;
      pon(fx,y0p-1,fz,B.LANA);cont++;
    }
    detalle.alfombras=cont;
  }
  return {ok:true,bloques:n,detalle:detalle};
}


/* ---------------- placa de piso en la pared ----------------
 * Escribe el numero de piso en una pared que ya existe (cambia el acabado de 9
 * celdas, no abre huecos ni pone bloques flotantes). Queda siempre a la vista y
 * no estorba el paso. op:{x,y,z,digito,pal}
 */
function placaPared(op){
  op=op||{};
  if(!motor())return {ok:false,motivo:'el motor del juego no esta listo'};
  var x=Math.round(op.x),y=Math.round(op.y),z=Math.round(op.z);
  var pat=DIG3[String(op.digito)]||DIG3['1'],r,c,t,n=0,vacias=0;
  for(r=0;r<3;r++)for(c=0;c<3;c++){
    t=get(x+c,y+2-r,z);
    if(t===B.AIRE){vacias++;continue;}
    pon(x+c,y+2-r,z,(pat[r].charAt(c)==='X')?B.LANA:B.DWOOD);n++;
  }
  /* lampara justo encima: la placa se ve tambien en las plantas en sombra */
  if(op.luz!==false&&get(x+1,y+3,z)!==B.AIRE){pon(x+1,y+3,z,B.LAMPARA);n++;}
  return {ok:true,celdas:n,vacias:vacias,x:x,y:y,z:z,digito:op.digito};
}


/* NOTA IMPORTANTE: el motor NO deja reemplazar un bloque que ya existe si no es
 * tuyo (fuera de tu zona). Si intentas escribir el marco sobre la pared, la
 * escritura se rechaza en silencio y parece que la funcion falla. Por eso el marco
 * se pone recercado: una celda por delante del muro, en el aire. No lo cambies a
 * escribir sobre la pared.
 */
/* ---------------- marco de una puerta que ya existe ----------------
 * Las casas de la aldea tienen hoja de puerta (bloque 30, cerrada: no se puede
 * pasar) pero no marco. Esta funcion:
 *   1. abre la hoja (31) para que se pueda entrar caminando,
 *   2. deja jambas, dintel y umbral a la vista cambiando el acabado de las celdas
 *      de pared que ya existen (no abre huecos ni tapa nada),
 *   3. pone dos faroles en el aire de al lado si hay hueco.
 * op:{x,y,z} celda de la hoja de abajo.
 */
function marcoPuerta(op){
  op=op||{};
  if(!motor())return {ok:false,motivo:'el motor del juego no esta listo'};
  var x=Math.round(op.x),y=Math.round(op.y),z=Math.round(op.z),i;
  var LAMPA={};LAMPA[B.LAMPARA]=1;LAMPA[B.LINTERNA]=1;LAMPA[B.ANTORCHA]=1;LAMPA[B.ORO]=1;LAMPA[B.NEON]=1;
  var hoja=function(a,b,yy){var t=get(a,yy,b);return t===B.PUERTA||t===B.PUERTA_AB;};
  if(!hoja(x,z,y)&&!hoja(x,z,y+1))return {ok:false,motivo:'en esa celda no hay hoja de puerta'};
  var pared=function(a,b,yy){var t=get(a,yy,b);return t!==B.AIRE&&!LAMPA[t]&&t!==B.AGUA;};
  /* eje del muro: el par de lados donde hay pared maciza (no lampara) en las dos
   * alturas de la hoja. Se prueban los dos ejes y gana el que tenga mas pared. */
  var cuenta=function(dx,dz){var c=0;for(var yy=y;yy<=y+1;yy++){var t=get(x+dx,yy,z+dz);if(t!==B.AIRE&&!LAMPA[t]&&t!==B.AGUA)c++;}return c;};
  var cx1=cuenta(-1,0),cx2=cuenta(1,0),cz1=cuenta(0,-1),cz2=cuenta(0,1);
  var px=cx1+cx2,pz=cz1+cz2;
  var eje=(px>=pz)?'x':'z';
  var lados=eje==='x'?[[-1,0],[1,0]]:[[0,-1],[0,1]];
  var mat=op.material||B.DWOOD,n=0,jambas=0,dintel=0,tocadas=[];
  /* 1. abrir la hoja: se entra caminando */
  var abiertas=0;
  for(i=0;i<2;i++){if(hoja(x,z,y+i)&&get(x,y+i,z)===B.PUERTA){pon(x,y+i,z,B.PUERTA_AB);abiertas++;tocadas.push([x,y+i,z,'hoja abierta']);}}
  /* 1b. hoja ancha (3 celdas o mas): se dejan abiertas las hojas de los extremos
   * y se despeja el centro. Tres hojas seguidas se ven como una puerta cerrada,
   * y la imagen tiene que ensenar que se entra caminando. */
  var despeje=0;
  (function(){
    var esHoja=function(t){return t===B.PUERTA_AB||t===B.PUERTA;};
    var px2=(eje==='x')?1:0, pz2=(eje==='x')?0:1;
    var i0=0,i1=0,k,yy,cx,cz;
    while(i0>-6&&esHoja(get(x+px2*(i0-1),y,z+pz2*(i0-1))))i0--;
    while(i1<6&&esHoja(get(x+px2*(i1+1),y,z+pz2*(i1+1))))i1++;
    if((i1-i0+1)>=3){
      for(k=i0+1;k<=i1-1;k++){
        cx=x+px2*k;cz=z+pz2*k;
        for(yy=y;yy<=y+1;yy++){
          if(esHoja(get(cx,yy,cz))){pon(cx,yy,cz,B.AIRE);despeje++;tocadas.push([cx,yy,cz,'paso despejado']);}
        }
      }
    }
  })();
  /* 2. jambas: las dos celdas de pared junto a la hoja, del piso al dintel */
  var pon2=function(a,b,yy,t){if(a<0||b<0||yy<0)return 0;var v=get(a,yy,b);if(v===B.AIRE||LAMPA[v]||v===B.AGUA)return 0;pon(a,yy,b,t);n++;tocadas.push([a,yy,b]);return 1;};
  /* el motor no deja reemplazar bloques que ya existen fuera de tu zona, asi que
   * el marco se pone como recercado: mismas celdas si se puede, y si no, una celda
   * por delante del muro (en el aire), que es como se ve un marco de verdad. */
  var nz=0,nx=0;
  if(eje==='x'){nz=(get(x,y+1,z+1)===B.AIRE)?1:((get(x,y+1,z-1)===B.AIRE)?-1:0);}
  else{nx=(get(x+1,y+1,z)===B.AIRE)?1:((get(x-1,y+1,z)===B.AIRE)?-1:0);}
  for(i=0;i<2;i++){
    var lx=x+lados[i][0],lz=z+lados[i][1],puestas=0;
    for(var yy=y;yy<=y+2;yy++)puestas+=pon2(lx,yy,lz,mat);
    if(puestas===0&&(nx||nz)){
      for(var y2=y;y2<=y+2;y2++){
        var ax=lx+nx,az=lz+nz;
        if(get(ax,y2,az)===B.AIRE){ponSi(ax,y2,az,mat);n++;jambas++;tocadas.push([ax,y2,az,'jamba']);}
      }
    } else jambas+=puestas;
  }
  dintel+=pon2(x,z,y+2,mat);
  dintel+=pon2(x,z,y-1,mat);
  /* 3. faroles en el aire junto a la puerta */
  var faroles=0;
  for(i=0;i<2;i++){
    var fx=x+lados[i][0]*2,fz=z+lados[i][1]*2;
    if(fx>=0&&fz>=0&&get(fx,y+2,fz)===B.AIRE&&get(fx,y+1,fz)===B.AIRE){ponSi(fx,y+2,fz,B.LAMPARA);n++;faroles++;tocadas.push([fx,y+2,fz,'farol']);}
  }
  return {ok:true,eje:eje,celdas:n,jambas:jambas,dintelUmbral:dintel,faroles:faroles,hojasAbiertas:abiertas,despeje:despeje,tocadas:tocadas,puerta:[x,y,z]};
}

/* ---------------- templo grande: terraza de columnas a la medida del cine --------------
 * El templo del generador mide 13x13, el 52% del cine (15x25). Esto le agrega la
 * terraza y la columnata que lo llevan a la huella del cine SIN tocar el nucleo:
 * todo se escribe con ponSi, o sea solo en celdas vacias. Si algo ya esta, se respeta.
 * El eje del portal queda en el centro del ancho, alineado con la puerta del templo. */
function temploGrande(op){
  op=op||{};
  if(!motor())return {ok:false,motivo:'el motor del juego no esta listo'};
  var w=Math.max(15,Math.round(op.w||15)),d=Math.max(25,Math.round(op.d||25));
  var x0=(op.x0!==undefined)?Math.round(op.x0):Math.round(W.me.x)-(w>>1);
  var z0=(op.z0!==undefined)?Math.round(op.z0):Math.round(W.me.z)-(d>>1);
  var hb=(op.hb!==undefined)?Math.round(op.hb):suelo(x0,z0,w,d);
  var col=op.columna||B.SBRICK, cap=op.capitel||B.MARMOL, luz=op.luz||B.ANTORCHA;
  var cx=x0+(w>>1), cz=z0+(d>>1);
  var n=0,plataforma=0,columnas=0,luces=0,x,y,z,i;
  /* 1. la plaza: el piso del recinto, 15x25, solo donde hay aire */
  for(x=x0;x<=x0+w-1;x++)for(z=z0;z<=z0+d-1;z++){if(ponSi(x,hb,z,op.piso||B.MARMOL)){n++;plataforma++;}}
  /* 2. dos filas de columnas flanqueando la entrada, del borde sur al templo.
   *    Van abiertas a proposito: una columnata cerrada tapa el santuario. */
  var filas=[cx-4,cx+4];
  for(i=0;i<filas.length;i++){
    for(z=z0+d-1;z>=z0+d-5;z-=2){
      var px=filas[i],alto=0;
      for(y=hb+1;y<=hb+2;y++){if(ponSi(px,y,z,col)){n++;alto++;}}
      if(alto===2){
        columnas++;
        if(ponSi(px,hb+3,z,cap))n++;
        if(ponSi(px,hb+4,z,luz)){n++;luces++;}
      }
    }
  }
  /* 3. umbral de entrada: escalon de piedra en el borde sur */
  for(x=cx-2;x<=cx+2;x++){if(ponSi(x,hb,z0+d,B.ADOQUIN))n++;}
  /* medida real del conjunto: hasta donde llega lo construido */
  var tope=hb;
  for(x=x0;x<=x0+w-1;x++)for(z=z0;z<=z0+d-1;z++)for(y=hb+1;y<=hb+30;y++){if(get(x,y,z)){if(y>tope)tope=y;break;}}
  var medida={ancho:w,fondo:d,alto:tope-hb};
  var esc=escala(w,d,medida.alto);
  var r={ok:true,x0:x0,z0:z0,w:w,d:d,hb:hb,medida:medida,escala:esc,
    plataforma:plataforma,columnas:columnas,luces:luces,celdas:n};
  log.push(['temploGrande',r]);
  return r;
}


/* ---------------- sitio del elevador: celdas prohibidas ----------------
 * El elevador vive en x 76..79, z 227..232, y 13..29. El modulo no escribe
 * NINGUNA celda de esa caja, ni siquiera si le pasan esas coordenadas.
 */
var SITIO_ELEVADOR={x0:76,x1:79,z0:227,z1:232,y0:13,y1:29};
function enSitioElevador(x,y,z){
  if(!SITIO_ELEVADOR)return false;
  return x>=SITIO_ELEVADOR.x0&&x<=SITIO_ELEVADOR.x1&&
         z>=SITIO_ELEVADOR.z0&&z<=SITIO_ELEVADOR.z1&&
         y>=SITIO_ELEVADOR.y0&&y<=SITIO_ELEVADOR.y1;
}

/* ---------------- auto: enmarca las puertas cerradas que ya existen ----------------
 * Se llama UNA vez despues del arranque. Espera a que el mundo este generado de
 * verdad (no solo a que exista __w), recorre las hojas cerradas (bloque 30) y a
 * cada una le pone marco con marcoPuerta(). No toca el templo: temploGrande va aparte.
 * Es idempotente: la segunda vez ya no encuentra hojas cerradas y escribe 0 celdas.
 */
function dimensiones(){
  if(!motor()||!W.world||!W.idx)return null;
  var a=W.idx(0,0,0);
  var pasoX=W.idx(1,0,0)-a, pasoZ=W.idx(0,0,1)-a, pasoY=W.idx(0,1,0)-a;
  if(pasoX!==1||pasoZ<2||pasoY<=pasoZ)return null;
  var SX=pasoZ, SXZ=pasoY, SZ=Math.round(SXZ/SX), SY=Math.round(W.world.length/(SX*SZ));
  if(SX*SZ*SY!==W.world.length)return null;
  return {SX:SX,SZ:SZ,SY:SY,SXZ:SXZ};
}
function puertasCerradas(){
  var d=dimensiones(); if(!d)return [];
  var arr=W.world,SX=d.SX,SXZ=d.SXZ,out=[],i,y,rem,z,x;
  for(i=0;i<arr.length;i++){
    if(arr[i]!==B.PUERTA)continue;
    if(i-SXZ>=0&&arr[i-SXZ]===B.PUERTA)continue;   /* solo la celda de abajo de la hoja */
    y=Math.floor(i/SXZ); rem=i-y*SXZ; z=Math.floor(rem/SX); x=rem-z*SX;
    out.push([x,y,z]);
  }
  return out;
}
/* ---------------- todas las puertas: hoja de abajo, cerrada o abierta ----------------
 * auto() necesita ver tambien las puertas que ya estan abiertas (31): si solo
 * mira las cerradas, en una carga donde ya estan abiertas no encuentra ninguna
 * y no despeja el paso.
 */
function puertasTodas(){
  var d=dimensiones(); if(!d)return [];
  var arr=W.world,SX=d.SX,SXZ=d.SXZ,out=[],i,y,rem,z,x,t;
  for(i=0;i<arr.length;i++){
    t=arr[i];
    if(t!==B.PUERTA&&t!==B.PUERTA_AB)continue;
    if(i-SXZ>=0&&(arr[i-SXZ]===B.PUERTA||arr[i-SXZ]===B.PUERTA_AB))continue;  /* solo la celda de abajo de la hoja */
    y=Math.floor(i/SXZ); rem=i-y*SXZ; z=Math.floor(rem/SX); x=rem-z*SX;
    out.push([x,y,z]);
  }
  return out;
}

/* ---------------- despejar el paso de una puerta ya puesta ----------------
 * Mira a los cuatro lados del vano, 1 y 2 celdas, a la altura de la hoja y una
 * arriba, y saca los muebles que tapan la entrada. No toca cofres (guardan
 * cosas), ni el piso, ni el muro, ni el marco de madera oscura, ni la hoja.
 * Si falta la hoja de arriba, la pone abierta.
 */
function despejarPaso(x,y,z){
  var M={};M[B.TABLON]=1;M[B.LANA]=1;M[B.NIEVE]=1;M[B.HOJAS]=1;M[B.ARENA]=1;
  var r={hojasPuestas:0,despejadas:0,en:[]},lados=[[1,0],[-1,0],[0,1],[0,-1]],i,k,yy;
  for(i=0;i<lados.length;i++)for(k=1;k<=2;k++)for(yy=y;yy<=y+1;yy++){
    var qx=x+lados[i][0]*k,qz=z+lados[i][1]*k;
    if(M[get(qx,yy,qz)]){pon(qx,yy,qz,B.AIRE);r.despejadas++;r.en.push([qx,yy,qz]);}
  }
  if(get(x,y+1,z)===B.AIRE||get(x,y+1,z)===B.AGUA){pon(x,y+1,z,B.PUERTA_AB);r.hojasPuestas++;r.en.push([x,y+1,z]);}
  return r;
}
function autoCorrer(){
  var det=puertasTodas(),enmarcadas=0,celdas=0,enSitio=0,paso=0,hojas=0,lista=[],i,k,c;
  for(i=0;i<det.length;i++){
    var x=det[i][0],y=det[i][1],z=det[i][2];
    if(enSitioElevador(x,y,z))continue;             /* guarda del sitio del elevador */
    if(get(x,y,z)===B.PUERTA){
      var r=marcoPuerta({x:x,y:y,z:z});
      if(r&&r.ok){
        enmarcadas++; celdas+=r.celdas;
        for(k=0;k<r.tocadas.length;k++){c=r.tocadas[k]; if(enSitioElevador(c[0],c[1],c[2]))enSitio++;}
        lista.push({x:x,y:y,z:z,jambas:r.jambas,dintel:r.dintelUmbral,hojasAbiertas:r.hojasAbiertas,despeje:r.despeje||0});
      }
    }
    var dp=despejarPaso(x,y,z);
    paso+=dp.despejadas; hojas+=dp.hojasPuestas;
    if(dp.despejadas||dp.hojasPuestas)lista.push({x:x,y:y,z:z,paso:dp.despejadas,hojas:dp.hojasPuestas,en:dp.en});
  }
  var rep={ok:true,puertasDetectadas:det.length,puertasEnmarcadas:enmarcadas,
    celdasEscritas:celdas,celdasEnSitioElevador:enSitio,celdasPasoDespejadas:paso,hojasPuestas:hojas,puertas:lista};
  log.push(['auto',rep]);
  return rep;
}
function auto(op){
  op=op||{};
  var limite=op.limiteMs||20000;
  return new Promise(function(res){
    var t0=Date.now(),intentos=0;
    function listo(){
      return motor()&&!!W.world&&!!W.idx&&!!(window.MUNDOS&&window.MUNDOS.yaGenerado);
    }
    function paso(){
      intentos++;
      if(!listo()){
        if(Date.now()-t0>=limite){
          var e='el mundo no termino de generarse en '+Math.round(limite/1000)+'s (motor:'+
            !!window.__w+', MUNDOS:'+!!window.MUNDOS+', yaGenerado:'+!!(window.MUNDOS&&window.MUNDOS.yaGenerado)+')';
          window.MundoEdificios.autoError=e;
          res({ok:false,motivo:e,intentos:intentos});
          return;
        }
        setTimeout(paso,500);return;
      }
      var r=autoCorrer();
      window.MundoEdificios.autoError=null;
      window.MundoEdificios.autoReporte=r;
      res(r);
    }
    paso();
  });
}

/* ---------------- api ---------------- */
window.MundoEdificios={
  cargado:true,version:'3.6',
  B:B,PAL:PAL,CINE:CINE,
  escala:escala,construir:construir,revisar:revisar,reparar:reparar,ambientar:ambientar,placaPared:placaPared,marcoPuerta:marcoPuerta,temploGrande:temploGrande,auto:auto,enSitioElevador:enSitioElevador,SITIO_ELEVADOR:SITIO_ELEVADOR,
  suelo:suelo,detectar:detectar,
  get registro(){return registro;},
  get bitacora(){return log.slice(-40);}
};
try{console.log('[edificios] listo: MundoEdificios.construir / revisar / reparar');}catch(e){}
})();
