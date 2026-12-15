/* ============================================================================
   ambiente.js — capa de ambiente para Mundo Cubos (v2)
   Texturas procedurales (atlas), cielo con degradado y nubes, antorchas que
   alumbrar, niebla por mundo y ciclo día/noche. No toca el motor: se engancha
   desde fuera con window.__w y recorriendo la escena.
   Todo se genera en el teléfono (canvas). 0 bytes de imágenes descargadas.
   ========================================================================== */
(function(){
'use strict';
if(window.__AMBIENTE)return;
var A=window.__AMBIENTE={v:2,estado:'esperando',calidad:'media'};

/* ================= 0. ENCENDIDO POR MUNDO (bandera ?amb=) =================
   Sin bandera se enciende en todos los mundos de MUNDOS_SIN_BANDERA.
   ?amb=0 lo apaga en el mundo que sea; ?amb=mundo1,mundo2 enciende esos.
   ?amb=1  o  ?amb=principal   -> solo el principal
   ?amb=principal,fortnite     -> esos dos
   ========================================================================= */
var MUNDOS_SIN_BANDERA=['pueblo','principal','plano','flotantes','nieve','desierto','islas','mario','bob','mario2','mario3','mario4','mario5','futurista','re','montanas','inframundo','fortnite','dragonball','pocoyo','harry','panales','backyardigans','poe2','warframe','gtavi']; /* mundos que van encendidos sin bandera; vacio = apagado */
var MUNDOS=[];
(function(){
  var q='';
  try{var _ra=new URLSearchParams(location.search).get('amb');q=String(_ra===null?MUNDOS_SIN_BANDERA.join(','):_ra).trim().toLowerCase()}catch(e){q=MUNDOS_SIN_BANDERA.join(',')}
  if(!q||q==='0'||q==='no'||q==='off')return;
  var lista=q.split(',');
  for(var i=0;i<lista.length;i++){
    var n=lista[i].trim();if(!n)continue;
    if(n==='1'||n==='si'||n==='on')n='principal';
    if(MUNDOS.indexOf(n)<0)MUNDOS.push(n);
  }
})();
var MUNDO_ACTUAL='';
try{MUNDO_ACTUAL=String(WORLD||'').toLowerCase()}catch(e){}
if(!MUNDO_ACTUAL){try{MUNDO_ACTUAL=String((new URLSearchParams(location.search).get('w')||'principal')).toLowerCase()}catch(e){MUNDO_ACTUAL='principal'}}
var ACTIVO=MUNDOS.length>0&&MUNDOS.indexOf(MUNDO_ACTUAL)>=0;
A.mundos=MUNDOS;A.mundo=MUNDO_ACTUAL;A.activo=ACTIVO;
if(!ACTIVO){A.estado='apagado';return}

/* ------------------------------- utilidades ------------------------------- */
function mul(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function clamp(v,a,b){return v<a?a:(v>b?b:v)}
function log(){try{console.log.apply(console,['[ambiente]'].concat([].slice.call(arguments)))}catch(e){}}

/* ============================ 1. ATLAS DE TEXTURAS ========================
   Mismo reparto que el motor: atlas de 6x6 casillas (TS=16, AT=6) y los
   mismos índices de casilla, así los UV que ya traen las mallas siguen
   valiendo. Aquí se pintan con más resolución y más detalle.
   ========================================================================= */
var TS=16,AT=6;
function F(g,S){var u=S/16;return function(x,y,w,h,col){
  var X=Math.round(x*u),Y=Math.round(y*u),W=Math.max(1,Math.round(w*u)),H=Math.max(1,Math.round(h*u));
  g.fillStyle=col;g.fillRect(X,Y,W,H)}}

/* --- materiales base --- */
function pDirt(g,S,r){var f=F(g,S);
  f(0,0,16,16,'#8a6141');
  for(var i=0;i<20;i++)f(r()*15,r()*15,.9+r()*2.4,.9+r()*2.2,
    ['#7c5535','#95694a','#6f4c30','#9d7452','#845c3c'][(r()*5)|0]);
  for(i=0;i<9;i++){var x=r()*15,y=r()*14.4;f(x,y,1.1,1,'#a89684');f(x,y+.9,1.1,.7,'#5c3f28');}
  for(i=0;i<14;i++)f(r()*16,r()*16,.6,.6,r()<.5?'#6a4a2e':'#a0785a');
}
function pStone(g,S,r){var f=F(g,S);
  f(0,0,16,16,'#8e8e94');
  for(var i=0;i<7;i++)f(r()*12.5,r()*12.5,2+r()*4.5,1.6+r()*3.4,
    ['#898990','#95959b','#85858c','#9b9ba1'][(r()*4)|0]);
  for(i=0;i<3;i++){var x=r()*12,y=r()*12,l=3+r()*5;
    for(var k=0;k<l;k++){f(x+k*.85,y+(r()*1.4-.4),.75,.75,'#6d6d74');
      if(r()<.35)f(x+k*.85+.75,y+(r()*1.4-.4),.5,.5,'#a2a2a8')}}
  for(i=0;i<16;i++)f(r()*16,r()*16,.7,.7,r()<.5?'#a4a4ab':'#76767d');
}
function pSand(g,S,r){var f=F(g,S);
  f(0,0,16,16,'#ded29a');
  for(var i=0;i<70;i++)f(r()*16,r()*16,.55,.55,['#e8dca8','#d2c68c','#efe6bc'][(r()*3)|0]);
  for(i=0;i<4;i++){var y=1+r()*14;for(var x=0;x<16;x+=.6)f(x,y+Math.sin(x*.7+i)*.5,.6,.6,'#cabd85');}
}
function pPlanks(g,S,r,vertical){
  var f=F(g,S);f(0,0,16,16,'#a98453');
  var boards=4,bh=16/boards;
  for(var b=0;b<boards;b++){
    var y0=b*bh,col=['#a98453','#9e7a4b','#b08a58','#a37f4e'][(r()*4)|0];
    f(0,y0,16,bh,col);
    f(0,y0+bh-.75,16,.75,'#6b4f2c');
    for(var i=0;i<4;i++){var yy=y0+.6+r()*(bh-1.6);
      for(var x=0;x<16;x+=.7)f(x,yy+Math.sin(x*.6+i)*.35,.7,.55,'#8c6a3f')}
    f(.6+r()*1.2,y0+.5,.9,.9,'#6a4d2b');f(13.6+r()*1,y0+.5,.9,.9,'#6a4d2b');
  }
  if(vertical){var t=document.createElement('canvas');t.width=t.height=S;var g2=t.getContext('2d');
    g2.translate(S/2,S/2);g2.rotate(Math.PI/2);g2.drawImage(g.canvas,-S/2,-S/2);
    g.clearRect(0,0,S,S);g.drawImage(t,0,0)}
}
function pCobble(g,S,r){var f=F(g,S);
  f(0,0,16,16,'#585860');
  var pts=[[1,1,5,4],[7,1,5,5],[12.5,1,3.5,4],[1,6,4,4],[5.5,6.5,5,4.5],[11,6,4.5,5],
           [1,11,5,4],[6.5,11.5,4.5,4],[11.5,11,4,4.5]];
  for(var i=0;i<pts.length;i++){var p=pts[i],c=['#8f8f95','#84848b','#999aa0','#7e7e85'][(r()*4)|0];
    f(p[0],p[1],p[2],p[3],c);
    f(p[0],p[1],p[2],.7,'#a6a6ad');f(p[0],p[1],.7,p[3],'#a2a2a9');
    f(p[0],p[1]+p[3]-.7,p[2],.7,'#5f5f66');f(p[0]+p[2]-.7,p[1],.7,p[3],'#63636a');
    for(var k=0;k<3;k++)f(p[0]+r()*(p[2]-1),p[1]+r()*(p[3]-1),.6,.6,r()<.5?'#9d9da4':'#77777e');
  }
}
function pBrick(g,S,r){var f=F(g,S);
  f(0,0,16,16,'#b9b3a8');
  var rows=4,rh=4;
  for(var row=0;row<rows;row++){
    var off=(row%2)?4:0;
    for(var b=-1;b<3;b++){
      var x=b*8+off+1,y=row*rh;
      f(x,y,6.6,rh-1,['#9d5040','#a9584a','#93483a','#b0604e'][(r()*4)|0]);
      f(x,y,6.6,.7,'#b9695a');f(x,y+rh-1.7,6.6,.7,'#7d3d31');
      for(var i=0;i<3;i++)f(x+r()*6,y+r()*(rh-1),.6,.6,r()<.5?'#b2685a':'#8a4436');
    }
  }
}
function pSnow(g,S,r){var f=F(g,S);
  f(0,0,16,16,'#f4f8ff');
  for(var i=0;i<22;i++)f(r()*15,r()*15,1+r()*2.4,1+r()*2,['#e9f0fb','#fbfdff','#dfe8f6'][(r()*3)|0]);
  for(i=0;i<14;i++)f(r()*16,r()*16,.6,.6,'#ffffff');
}
function pWool(g,S,r){var f=F(g,S);
  f(0,0,16,16,'#ececec');
  for(var i=0;i<40;i++){var x=r()*15,y=r()*15;f(x,y,1.4,.6,['#f7f7f7','#dedede','#e6e6e6'][(r()*3)|0])}
  for(i=0;i<16;i++)f(r()*16,r()*16,.6,1.1,'#d5d5d5');
}
function pWater(g,S,r){var f=F(g,S);
  f(0,0,16,16,'#2a63c8');
  for(var i=0;i<4;i++){var y=1+i*4;
    for(var x=0;x<16;x+=.5){var yy=y+Math.sin(x*.55+i*1.7)*1.1;
      f(x,yy,.5,1.1,'#3f7ad8');f(x,yy+.9,.5,.7,'#5a94e8')}}
  for(i=0;i<8;i++)f(r()*15,r()*15,1,.5,'#9cc4f5');
}
function pGlass(g,S,r,blue){var f=F(g,S);
  f(0,0,16,16,blue?'#3f7fb0':'#bcd8e6');
  f(1,1,14,14,blue?'#7fb8d8':'#e2f1f8');
  for(var i=0;i<14;i++)f(2+i*.9,2+i*.55,.9,.9,blue?'#a8d8ee':'#ffffff');
  f(0,0,16,.8,'#5f7f92');f(0,0,.8,16,'#6f8f9f');
  f(0,15.2,16,.8,'#93b3c2');f(15.2,0,.8,16,'#93b3c2');
  for(i=0;i<6;i++)f(2+r()*11,2+r()*11,.8,.8,blue?'#d8f0ff':'#ffffff');
}
/* Silueta de hojas IDENTICA a la del motor: su atlas pinta 256 pixeles con la
   misma secuencia mulberry (semilla ti*977+13) y deja 18% de huecos. Aqui se
   reproduce esa secuencia, asi que la cobertura y los huecos son los mismos
   pixel por pixel. Solo cambia el color y el sombreado. */
var MASCARA_HOJA=(function(){
  var r=mul(6*977+13),a=new Uint8Array(TS*TS);
  for(var y=0;y<TS;y++)for(var x=0;x<TS;x++){
    if(r()<0.18){a[y*TS+x]=0;continue}
    r();r();   /* el motor gasta dos numeros mas por pixel (color y jitter) */
    a[y*TS+x]=1;
  }
  return a;
})();
function alfaHoja(x,y){return MASCARA_HOJA[y*TS+x]===1}
function pLeaf(g,S,r){var f=F(g,S),u=S/16;
  g.clearRect(0,0,S,S);
  for(var y=0;y<16;y++)for(var x=0;x<16;x++){
    if(!alfaHoja(x,y))continue;                 /* mismos huecos que el motor */
    var h=(Math.imul(x+1,374761393)+Math.imul(y+1,668265263))>>>0,t=h%100;
    var col=t<24?'#2c6f25':(t<50?'#37802c':(t<72?'#439034':(t<90?'#4f9e3c':'#5cab48')));
    if(y<3&&t>16)col='#57ad47';                 /* copa mas clara arriba */
    else if(y>12&&t<72)col='#28641f';           /* mas oscura abajo */
    if(u<2){f(x,y,1,1,col);continue}
    for(var sy=0;sy<2;sy++)for(var sx=0;sx<2;sx++){
      var h2=(h+Math.imul(sx+1,2246822519)+Math.imul(sy+1,3266489917))>>>0,q=h2%100;
      f(x+sx*.5,y+sy*.5,.5,.5,q<14?'#54a844':(q>92?'#2a6a22':col));
    }
  }
}
function pLogSide(g,S,r){var f=F(g,S);
  f(0,0,16,16,'#6d4a2a');
  for(var x=0;x<16;x++){var t=(x*1.7+r()*1.6)%4;
    f(x,0,1,16,t<1?'#5a3c20':(t<2.2?'#7c5731':(t<3.1?'#664426':'#8a6338')))}
  for(var i=0;i<2;i++){var x=2+r()*11,y=2+r()*10;
    f(x,y,2.2,1.4,'#4d3319');f(x+.4,y+.3,1.4,.8,'#3f2a14')}
  for(i=0;i<10;i++)f(r()*16,r()*16,.7,1.6,r()<.5?'#4f3519':'#8f6a3c');
}
function pLogTop(g,S,r){var f=F(g,S);
  f(0,0,16,16,'#8a6338');
  for(var i=0;i<5;i++){var d=1.2+i*1.35;
    for(var x=0;x<16;x+=.6)for(var y=0;y<16;y+=.6){
      var dd=Math.max(Math.abs(x-7.5),Math.abs(y-7.5));
      if(dd>d-1.35&&dd<=d&&((x*2|0)+(y*2|0))%2===0)f(x,y,.6,.6,i%2?'#a07a4a':'#77532e')}}
  f(0,0,16,.8,'#5a3c20');f(0,15.2,16,.8,'#5a3c20');f(0,0,.8,16,'#5a3c20');f(15.2,0,.8,16,'#5a3c20');
  f(6.6,6.6,2.8,2.8,'#5f4322');
}
function pMarble(g,S,r){var f=F(g,S);
  f(0,0,16,16,'#eef0f4');
  for(var i=0;i<10;i++)f(r()*15,r()*15,1+r()*2.5,1+r()*2,['#f6f7fa','#e4e7ee','#dfe3ea'][(r()*3)|0]);
  for(i=0;i<4;i++){var x=r()*14,y=r()*14;
    for(var k=0;k<7;k++)f(x+k*.8,y+Math.sin(k*.8+i)*1.1,.6,.6,'#b9bfcc')}
}
function pConc(g,S,r){var f=F(g,S);
  f(0,0,16,16,'#9a9c9e');
  for(var i=0;i<40;i++)f(r()*16,r()*16,.6,.6,['#a6a8aa','#8e9092','#b0b2b4'][(r()*3)|0]);
  f(0,0,16,.7,'#7c7e80');f(0,0,.7,16,'#7c7e80');
  for(i=0;i<6;i++)f(r()*15,r()*15,1.1,.6,'#8a8c8e');
}
function pTerra(g,S,r){var f=F(g,S);
  f(0,0,16,16,'#c26c3e');
  for(var i=0;i<4;i++)f(0,i*4,16,1.4,['#b56239','#cd7748','#a95733','#d3804f'][(r()*4)|0]);
  for(i=0;i<20;i++)f(r()*16,r()*16,.7,.7,r()<.5?'#d98a58':'#a95a35');
}
function pGold(g,S,r){var f=F(g,S);
  f(0,0,16,16,'#c99a1e');
  f(1,1,14,14,'#f2c93c');
  for(var i=0;i<12;i++)f(2+r()*11,2+r()*11,1+r()*2,1+r()*2,['#f8dc6a','#e0b62c','#ffe98a'][(r()*3)|0]);
  f(2,2,5,1.6,'#fff3b0');f(2,2,1.6,5,'#fff3b0');
  f(0,0,16,.8,'#a87c12');f(0,15.2,16,.8,'#a87c12');
}
function pNeon(g,S,r){var f=F(g,S);
  f(0,0,16,16,'#17313a');
  f(1,1,14,14,'#2a5f70');
  for(var i=0;i<3;i++)f(2+i*4.4,2,1.4,12,'#9ff0ff');
  for(i=0;i<3;i++)f(2,2+i*4.4,12,1.4,'#9ff0ff');
  f(2,2,12,12,'#d8fbff');
}
function pGlow(g,S,r){var f=F(g,S);
  f(0,0,16,16,'#c98a26');
  for(var i=0;i<14;i++)f(r()*14,r()*14,1.4+r()*2,1.4+r()*2,['#ffd968','#ffc247','#ffe9a0'][(r()*3)|0]);
  for(i=0;i<6;i++)f(1+r()*12,1+r()*12,1.6,1.6,'#fff6c8');
}
function pLamp(g,S,r){var f=F(g,S);
  f(0,0,16,16,'#6a4f2a');
  f(1.6,1.6,12.8,12.8,'#ffd76a');
  f(3,3,10,10,'#fff0b0');
  f(4.6,4.6,6.8,6.8,'#fffbe0');
  f(0,0,16,1,'#4f3a1e');f(0,15,16,1,'#4f3a1e');
}
function pChest(g,S,r){var f=F(g,S);
  f(0,0,16,16,'#6b4520');
  f(1,1,14,14,'#a5702f');
  for(var i=0;i<8;i++)f(1.6+r()*12,1.6+r()*12,1.4,.7,'#b8813a');
  f(1,5.4,14,.9,'#5d3d1c');
  f(2,1,1.2,14,'#5f6068');f(12.8,1,1.2,14,'#5f6068');
  f(6.8,4.6,2.4,3.2,'#e8c24a');f(7.6,5.8,.9,1.2,'#3a2a10');
  f(0,0,16,.8,'#4d3116');f(0,15.2,16,.8,'#4d3116');
}
function pTorch(g,S,r){var f=F(g,S);
  g.clearRect(0,0,S,S);
  for(var y=0;y<16;y++)for(var x=0;x<16;x++){
    if(x>=7&&x<=8&&y>=6){f(x,y,1,1,x===7?'#8f6338':'#5f3f22');continue}
    if(x>=6&&x<=9&&y>=2&&y<=5){
      var cen=(x>=7&&x<=8&&y>=3&&y<=4);
      f(x,y,1,1,cen?'#fff3b0':(y<=3?'#ffd24a':'#ff9a1e'));continue}
  }
}
function pLant(g,S,r){var f=F(g,S);
  g.clearRect(0,0,S,S);
  for(var y=0;y<16;y++)for(var x=0;x<16;x++){
    if(x>=2&&x<=13&&y>=1&&y<=14){
      if(y===1||y===14||x===2||x===13){f(x,y,1,1,'#5a5a62');continue}
      var m=(x>=5&&x<=10&&y>=5&&y<=10);
      f(x,y,1,1,m?'#fffbe0':(y<=3?'#fff0b0':'#ffd76a'));continue}
    if(x>=6&&x<=9&&y===0)f(x,y,1,1,'#5a5a62');
  }
}
function pDoor(g,S,r,top){var f=F(g,S);
  f(0,0,16,16,'#6a4423');
  f(1,0,14,16,'#a9712f');
  for(var i=0;i<3;i++)f(1.4+i*4.6,0,1,16,'#8f5e26');
  f(1,0,14,1.4,'#7a4d22');
  if(!top){f(1,7,14,1.2,'#7a4d22');f(10.4,9,3,3,'#2a1a08');f(11.4,10,1.6,1.4,'#f4c94a')}
  f(0,0,1,16,'#4d3116');f(15,0,1,16,'#4d3116');
}
function pDoorOpen(g,S,r){var f=F(g,S);
  g.clearRect(0,0,S,S);
  for(var y=0;y<16;y++)for(var x=0;x<=3;x++){
    var e=(x===0||x===3);
    f(x,y,1,1,e?'#6a4423':((y===6||y===7)?'#8f5e26':'#a9712f'));
  }
}
function pEgg(g,S,r,c1,c2){var f=F(g,S);
  f(0,0,16,16,'#3a3a48');
  for(var y=0;y<16;y++)for(var x=0;x<16;x++){
    var e=Math.pow((x-7.5)/5.2,2)+Math.pow((y-8.5)/6.6,2);
    if(e>1)continue;
    f(x,y,1,1,(x*7+y*13)%11<2||(x*3+y*5)%13===0?c2:c1);
  }
  f(5.6,5.4,1.6,1.6,'#ffffff');
}
function pCrack(g,S,r){var f=F(g,S);
  f(0,0,16,16,'#000000');
}

var PINTORES=[];
PINTORES[0]=function(g,S,r){var f=F(g,S);
  f(0,0,16,16,'#5b9a3a');
  for(var i=0;i<16;i++)f(r()*14.5,r()*14.5,1.2+r()*2.6,1.2+r()*2.2,
    ['#579435','#61a23e','#528c31','#68a945'][(r()*4)|0]);
  for(i=0;i<30;i++)f(r()*16,r()*16,.55,1.1,r()<.5?'#497f2f':'#79bb55');
};
PINTORES[1]=function(g,S,r){var f=F(g,S);
  pDirt(g,S,r);
  for(var x=0;x<16;x++){
    var d=3+Math.floor(r()*2);
    f(x,0,1,d,'#5b9a3a');f(x,0,1,Math.max(1,d-1),'#6cae4a');f(x,d-.6,1,.6,'#3f7a2a');
    if(r()<.22)f(x,d,.8,1+r(),'#4d8a33');
  }
  for(var i=0;i<6;i++)f(r()*16,2+r()*2,.6,.6,'#7cc95e');
};
PINTORES[2]=pDirt;
PINTORES[3]=pStone;
PINTORES[4]=pLogSide;
PINTORES[5]=pLogTop;
PINTORES[6]=pLeaf;
PINTORES[7]=pSand;
PINTORES[8]=pBrick;
PINTORES[9]=function(g,S,r){pGlass(g,S,r,false)};
PINTORES[10]=pWool;
PINTORES[11]=pWater;
PINTORES[12]=function(g,S,r){pPlanks(g,S,r,false)};
PINTORES[13]=pCobble;
PINTORES[14]=pLamp;
PINTORES[15]=pSnow;
PINTORES[16]=pChest;
PINTORES[17]=function(g,S,r){var f=F(g,S);
  f(0,0,16,16,'#5f5f66');
  for(var row=0;row<2;row++)for(var b=0;b<2;b++){
    var x=b*8+(row%2?4:0),y=row*8;
    f(x+1,y+1,6.4,6.4,['#8c8c93','#828289','#96969d'][(r()*3)|0]);
    f(x+1,y+1,6.4,.8,'#a2a2a9');f(x+1,y+6.4,6.4,.8,'#6e6e75');
    for(var i=0;i<4;i++)f(x+1+r()*5.4,y+1+r()*5.4,.7,.7,r()<.5?'#9d9da4':'#76767d');
  }
  for(var i=0;i<6;i++)f(r()*15,r()*15,.8,.8,'#7a7a81');
};
PINTORES[18]=pMarble;
PINTORES[19]=pConc;
PINTORES[20]=function(g,S,r){pGlass(g,S,r,true)};
PINTORES[21]=pTerra;
PINTORES[22]=pGold;
PINTORES[23]=function(g,S,r){var f=F(g,S);
  f(0,0,16,16,'#4a2f18');
  for(var b=0;b<4;b++){var y0=b*4;
    f(0,y0,16,4,['#54351b','#4d3018','#5b3a1e'][(r()*3)|0]);
    f(0,y0+3.2,16,.8,'#2e1c0c');
    for(var i=0;i<3;i++)f(r()*15,y0+.5+r()*2,2.4,.6,'#3d2612');
  }
};
PINTORES[24]=pNeon;
PINTORES[25]=pTorch;
PINTORES[26]=pLant;
PINTORES[27]=pGlow;
PINTORES[28]=function(g,S,r){pDoor(g,S,r,false)};
PINTORES[29]=pDoorOpen;
PINTORES[30]=function(g,S,r){pEgg(g,S,r,'#a06a3c','#f0c896')};
PINTORES[31]=function(g,S,r){pEgg(g,S,r,'#f0a0aa','#ffffff')};
PINTORES[32]=function(g,S,r){pEgg(g,S,r,'#5aa046','#28481f')};
PINTORES[33]=function(g,S,r){pEgg(g,S,r,'#3c2830','#e62828')};
PINTORES[34]=function(g,S,r){pEgg(g,S,r,'#c86ee6','#ffdc50')};
PINTORES[35]=function(g,S,r){pDoor(g,S,r,true)};

function pintarAtlas(S){
  var cv=document.createElement('canvas');cv.width=cv.height=S*AT;
  var c=cv.getContext('2d');c.imageSmoothingEnabled=false;
  var t=document.createElement('canvas');t.width=t.height=S;var g=t.getContext('2d');
  for(var i=0;i<36;i++){
    g.clearRect(0,0,S,S);g.imageSmoothingEnabled=false;
    var p=PINTORES[i]||PINTORES[2];
    try{p(g,S,mul(1337+i*97))}catch(e){}
    c.drawImage(t,(i%AT)*S,Math.floor(i/AT)*S);
  }
  return cv;
}
A.pintarAtlas=pintarAtlas;

/* ======================== 2. ENGANCHE CON EL MOTOR ======================== */
var W=null,escena=null,camara=null,matO=null,matW=null,atlasViejo=null;
var sombreadores=[],nivel='media',aplicado=false;

var CFG={
  baja:{ts:16,luces:0,cielo:false,nubes:false,llamas:false},
  media:{ts:32,luces:2,cielo:true,nubes:true,llamas:true},
  alta:{ts:64,luces:4,cielo:true,nubes:true,llamas:true}
};
var ORDEN=['baja','media','alta'];

function esMallaBloques(o){
  try{return !!(o&&o.isMesh&&o.geometry&&o.geometry.attributes&&o.geometry.attributes.bl&&o.material)}catch(e){return false}
}
function cogerMateriales(o){
  if(!esMallaBloques(o))return;
  var m=o.material;
  if(m&&!matO){matO=m;atlasViejo=m.map||null}
  else if(m&&m!==matO&&!matW&&m.transparent){matW=m}
}

/* textura del atlas con la resolución del nivel de calidad */
var texturaAtlas=null;
function ponerAtlas(ts){
  var cv=pintarAtlas(ts);
  var tex=new THREE.CanvasTexture(cv);
  tex.magFilter=THREE.NearestFilter;
  try{tex.minFilter=THREE.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.anisotropy=4}
  catch(e){tex.minFilter=THREE.NearestFilter;tex.generateMipmaps=false}
  tex.wrapS=tex.wrapT=THREE.ClampToEdgeWrapping;
  tex.needsUpdate=true;
  if(texturaAtlas&&texturaAtlas.dispose)try{texturaAtlas.dispose()}catch(e){}
  texturaAtlas=tex;
  [matO,matW].forEach(function(m){if(!m)return;m.map=tex;m.needsUpdate=true});
  /* los iconos del HUD y el ascensor usan el atlas de 16 px del motor:
     se repinta con el mismo dibujo para que todo combine */
  try{
    if(atlasViejo&&atlasViejo.image&&atlasViejo.image.width===96){
      var cv16=pintarAtlas(16),c=atlasViejo.image.getContext('2d');
      c.clearRect(0,0,96,96);c.drawImage(cv16,0,0);atlasViejo.needsUpdate=true;
    }
  }catch(e){}
  A.ts=ts;
}

/* luces de antorcha dentro del shader de bloques (sin mallas nuevas) */
function inyectarLuces(m){
  if(!m||m.__ambLuces)return;m.__ambLuces=true;
  var prev=m.onBeforeCompile;
  m.onBeforeCompile=function(sh,rend){
    if(prev)prev.call(this,sh,rend);
    sh.uniforms.uTL={value:[new THREE.Vector3(0,-999,0),new THREE.Vector3(0,-999,0),new THREE.Vector3(0,-999,0),new THREE.Vector3(0,-999,0)]};
    sh.uniforms.uTI={value:[0,0,0,0]};
    sh.uniforms.uTC={value:new THREE.Color(1.0,.68,.34)};
    try{
      sh.vertexShader='varying vec3 vAmbW;\n'+sh.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nvAmbW=(modelMatrix*vec4(transformed,1.0)).xyz;');
      var add='\n{vec3 ambAcc=vec3(0.0);for(int ambI=0;ambI<4;ambI++){vec3 ambD=vAmbW-uTL[ambI];ambAcc+=uTI[ambI]/(1.0+dot(ambD,ambD)*0.55);}diffuseColor.rgb+=uTC*ambAcc;}\n';
      var fs=sh.fragmentShader,hecho=false;
      if(fs.indexOf('diffuseColor.rgb*=uLight')>=0){
        fs=fs.replace('diffuseColor.rgb*=uLight+(1.0-uLight)*vBl;','diffuseColor.rgb*=uLight+(1.0-uLight)*vBl;'+add);hecho=true;
      }
      if(!hecho&&fs.indexOf('#include <fog_fragment>')>=0)fs=fs.replace('#include <fog_fragment>',add+'#include <fog_fragment>');
      sh.fragmentShader='uniform vec3 uTL[4];uniform float uTI[4];uniform vec3 uTC;varying vec3 vAmbW;\n'+fs;
    }catch(e){}
    sombreadores.push(sh);
  };
  m.needsUpdate=true;
}

/* ------------------------------- cielo ---------------------------------- */
var cielo=null,nubes=null;
function hacerCielo(){
  var g=new THREE.SphereGeometry(250,20,14);
  var m=new THREE.ShaderMaterial({
    uniforms:{cZen:{value:new THREE.Color(0x2f6fc0)},cHor:{value:new THREE.Color(0xcfe6ff)},
      cSol:{value:new THREE.Color(0xfff0b4)},uSol:{value:0.55},dirSol:{value:new THREE.Vector3(0,1,0)}},
    vertexShader:'varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'uniform vec3 cZen;uniform vec3 cHor;uniform vec3 cSol;uniform vec3 dirSol;uniform float uSol;varying vec3 vD;'+
      'void main(){float h=vD.y;vec3 c=mix(cHor,cZen,pow(clamp(h,0.0,1.0),0.65));c=mix(c,cHor*0.88,clamp(-h*2.2,0.0,1.0));'+
      'float d=max(dot(normalize(vD),normalize(dirSol)),0.0);c+=cSol*pow(d,20.0)*uSol;'+
      'gl_FragColor=vec4(c,1.0);}',
    side:THREE.BackSide,depthWrite:false,fog:false
  });
  var malla=new THREE.Mesh(g,m);malla.frustumCulled=false;malla.renderOrder=-100;malla.name='ambCielo';
  return malla;
}
function texturaNube(){
  /* nubes de BLOQUE: celdas duras, borde pixelado, sin degradado */
  var N=64,cv=document.createElement('canvas');cv.width=cv.height=N;
  var c=cv.getContext('2d'),r=mul(4242),K=8,G=[],i;
  for(i=0;i<K*K;i++)G.push(r());
  function vn(x,y){return G[(((y%K)+K)%K)*K+(((x%K)+K)%K)]}
  var img=c.createImageData(N,N),d=img.data;
  for(var y=0;y<N;y++)for(var x=0;x<N;x++){
    var v=vn(x>>3,y>>3)*0.72+vn(x>>1,y>>1)*0.28,o=(y*N+x)*4;
    if(v<0.46){d[o+3]=0;continue}
    var sh=v>0.60?255:232;
    d[o]=sh;d[o+1]=sh;d[o+2]=255;d[o+3]=255;
  }
  c.putImageData(img,0,0);
  return cv;
}
function hacerNubes(){
  var tex=new THREE.CanvasTexture(texturaNube());
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.magFilter=THREE.NearestFilter;tex.minFilter=THREE.NearestFilter;tex.generateMipmaps=false;
  var mat=new THREE.ShaderMaterial({
    uniforms:{map:{value:tex},uCol:{value:new THREE.Color(0xffffff)},uOp:{value:.9},
      uRep:{value:new THREE.Vector2(6,6)},uOff:{value:new THREE.Vector2(0,0)},uFade:{value:new THREE.Vector2(235,296)}},
    vertexShader:'varying vec2 vUv;varying float vD;void main(){vUv=uv;vec4 mv=modelViewMatrix*vec4(position,1.0);vD=-mv.z;gl_Position=projectionMatrix*mv;}',
    fragmentShader:'uniform sampler2D map;uniform vec3 uCol;uniform float uOp;uniform vec2 uRep;uniform vec2 uOff;uniform vec2 uFade;varying vec2 vUv;varying float vD;'+
      'void main(){vec4 t=texture2D(map,vUv*uRep+uOff);if(t.a<0.5)discard;float f=1.0-smoothstep(uFade.x,uFade.y,vD);gl_FragColor=vec4(uCol*t.rgb,t.a*uOp*f);}',
    transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false
  });
  var malla=new THREE.Mesh(new THREE.PlaneGeometry(2400,2400),mat);
  malla.rotation.x=-Math.PI/2;malla.position.y=150;malla.renderOrder=-90;malla.name='ambNubes';
  malla.frustumCulled=false;
  return malla;
}
function ocultarNubesMotor(){
  var n=0;
  try{escena.traverse(function(o){
    if(!o.isMesh||!o.geometry||o.geometry.type!=='BoxGeometry')return;
    var m=o.material;if(!m||m.fog!==false||!m.transparent)return;
    var p=o.geometry.parameters||{};if(!(p.width>=10))return;
    o.visible=false;n++;
  })}catch(e){}
  return n;
}

/* ----------------------------- antorchas -------------------------------- */
var llamas=null,LUCES=[],ultimoEscaneo=0;
function texturaLlama(){
  var S=64,cv=document.createElement('canvas');cv.width=cv.height=S;var c=cv.getContext('2d');
  var g=c.createRadialGradient(S/2,S/2,0,S/2,S/2,S/2);
  g.addColorStop(0,'rgba(255,250,220,1)');g.addColorStop(.25,'rgba(255,206,110,.95)');
  g.addColorStop(.55,'rgba(255,140,40,.45)');g.addColorStop(1,'rgba(255,110,20,0)');
  c.fillStyle=g;c.fillRect(0,0,S,S);return cv;
}
function hacerLlamas(){
  var N=160;
  var pos=new Float32Array(N*3);
  var geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
  geo.setDrawRange(0,0);
  var tex=new THREE.CanvasTexture(texturaLlama());
  var mat=new THREE.PointsMaterial({size:1.05,map:tex,transparent:true,depthWrite:false,
    blending:THREE.AdditiveBlending,sizeAttenuation:true,alphaTest:0.02});
  var pts=new THREE.Points(geo,mat);pts.frustumCulled=false;pts.renderOrder=4;pts.name='ambLlamas';
  return pts;
}
function escanearLuces(){
  if(!W||!W.me||!W.get)return;
  var me=W.me,cx=Math.floor(me.x),cy=Math.floor(me.y),cz=Math.floor(me.z),R=12;
  var found=[];
  for(var x=cx-R;x<=cx+R;x++)for(var z=cz-R;z<=cz+R;z++){
    var d2=(x-cx)*(x-cx)+(z-cz)*(z-cz);if(d2>R*R)continue;
    var top=0;try{if(W.roofY)top=W.roofY(x,z)|0}catch(e){}
    var y0,y1;
    if(top>1&&top<47){y0=Math.max(0,top-16);y1=Math.min(47,top+1)}else{y0=0;y1=47}
    for(var y=y0;y<=y1;y++){
      var t=W.get(x,y,z);
      if(t===27||t===28||t===13||t===29||t===26)found.push([x,y,z,t,d2]);
    }
  }
  found.sort(function(a,b){return a[4]-b[4]});
  A.scan={cx:cx,cz:cz,n:found.length};
  LUCES=found;
  if(llamas){
    var n=0,N=llamas.geometry.attributes.position.count,arr=llamas.geometry.attributes.position.array;
    for(var i=0;i<found.length&&i<N;i++){
      var f=found[i];if(f[3]!==27&&f[3]!==28)continue;
      arr[n*3]=f[0]+.5;arr[n*3+1]=f[1]+(f[3]===27?.72:.55);arr[n*3+2]=f[2]+.5;n++;
    }
    llamas.geometry.setDrawRange(0,n);
    llamas.geometry.attributes.position.needsUpdate=true;
    A.llamas=n;
  }
}

/* --------------------------- niebla por mundo --------------------------- */
var FACTOR_NIEBLA={principal:1,fortnite:1.45,backyardigans:.82,pocoyo:.8,panales:.8,mario:1.1,mario2:1.25,mario3:1.15,mario4:1.3,mario5:1.2,
  bob:1,re:.72,futurista:1.15,montanas:1.5,inframundo:.6,dragonball:1.25,harry:.9,plano:1.35,islas:1.2,
  desierto:1.4,nieve:.85,flotantes:1.25,pueblo:.95};
function engancharNiebla(){
  try{
    var fog=escena.fog;if(!fog||fog.__ambFog)return;
    var f=FACTOR_NIEBLA[(W&&W.WORLD)||'principal']||1;
    var n=fog.near,far=fog.far;
    Object.defineProperty(fog,'near',{configurable:true,get:function(){return n*f},set:function(v){n=v}});
    Object.defineProperty(fog,'far',{configurable:true,get:function(){return far*f},set:function(v){far=v}});
    fog.__ambFog=true;A.niebla=f;
  }catch(e){}
}

/* =========================== 3. CALIDAD Y BOTÓN ========================== */
var btn=null,aviso=null,avisoT=0;
function pintarBoton(){
  /* 12 dic · Sam: «pon ese boton, pero ponlo como un icono, no como una palabra.
     Ponlo unico nada mas para cambiar el ambiente». Solo dibujo: un altavoz y
     uno, dos o tres arcos segun el nivel (baja, media, alta). Sin texto. */
  if(!btn)return;
  var n={baja:1,media:2,alta:3}[nivel]||2,i,arcos='';
  for(i=1;i<=3;i++){
    arcos+='<path d="M'+(11+i*2.8)+' '+(11-i*1.9)+'a'+(i*3.4)+' '+(i*3.4)+' 0 0 1 0 '+(i*3.8)+'" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity="'+(i<=n?1:0.22)+'"/>';
  }
  btn.innerHTML='<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M2.6 8.2h3.1L10 4.6v12.8L5.7 13.8H2.6z" fill="#fff"/>'+arcos+'</svg>';
  btn.setAttribute('aria-label','Calidad de ambiente: '+nivel);
}
function avisar(txt){
  try{
    if(!aviso){aviso=document.createElement('div');aviso.id='ambAviso';
      aviso.style.cssText='position:fixed;left:50%;top:38%;transform:translateX(-50%);z-index:41;background:rgba(0,0,0,.72);color:#fff;font:800 15px system-ui;padding:10px 16px;border-radius:12px;pointer-events:none;opacity:0;transition:opacity .25s';
      document.body.appendChild(aviso)}
    aviso.textContent=txt;aviso.style.opacity='1';avisoT=performance.now()+1400;
  }catch(e){}
}
function cicloCalidad(){
  var i=ORDEN.indexOf(nivel);aplicar(ORDEN[(i+1)%ORDEN.length]);
  avisar('Calidad '+({baja:'baja',media:'media',alta:'alta'}[nivel]));
}
function botonCalidad(){
  if(btn)return;
  btn=document.createElement('button');btn.id='ambQ';btn.setAttribute('aria-label','Calidad de ambiente');
  btn.style.cssText='position:fixed;right:8px;top:52px;z-index:31;width:30px;height:26px;padding:0;display:flex;align-items:center;justify-content:center;border:0;border-radius:11px;background:rgba(0,0,0,.45);color:#fff;font:700 10px system-ui;touch-action:manipulation;cursor:pointer';
  btn.addEventListener('touchstart',function(e){e.stopPropagation()},{passive:true});
  btn.addEventListener('touchend',function(e){e.stopPropagation();e.preventDefault();cicloCalidad()},{passive:false});
  btn.addEventListener('click',function(e){e.stopPropagation();if(performance.now()-(btn.__t||0)<400)return;btn.__t=performance.now();cicloCalidad()});
  document.body.appendChild(btn);pintarBoton();
}

function aplicar(n){
  if(!CFG[n])n='media';
  nivel=n;A.calidad=n;var c=CFG[n];
  try{localStorage.setItem('mc_ambiente_calidad',n)}catch(e){}
  try{ponerAtlas(c.ts)}catch(e){}
  if(cielo)cielo.visible=c.cielo;
  if(nubes)nubes.visible=c.nubes;
  if(llamas){llamas.visible=c.llamas;if(!c.llamas)llamas.geometry.setDrawRange(0,0)}
  A.luces=c.luces;
  pintarBoton();
}

/* ============================== 4. ARRANQUE ============================== */
var sol=null,ultimoPaso=0,ultimaPos=[1e9,1e9],fpsMuestras=[],bajado=false;

function buscarSol(){
  try{escena.traverse(function(o){
    if(sol)return;
    if(o.isMesh&&o.geometry&&o.geometry.type==='PlaneGeometry'&&o.material&&o.material.fog===false&&o.material.color&&o.material.color.getHex()===0xfff2a0)sol=o;
  })}catch(e){}
}

function arrancar(){
  if(aplicado)return;
  if(!window.__w||!window.__w.camera||!window.__w.camera.parent)return false;
  W=window.__w;camara=W.camera;escena=camara.parent;
  /* 1. enganchar el alta de mallas para no perder ningún trozo */
  try{
    var addOrig=escena.add;
    escena.add=function(){for(var i=0;i<arguments.length;i++)cogerMateriales(arguments[i]);
      return addOrig.apply(escena,arguments)};
  }catch(e){}
  escena.traverse(cogerMateriales);
  if(!matO){A.estado='esperando mallas';return false}

  /* 2. materiales: atlas nuevo + luces de antorcha en el shader */
  try{
    if(String(W.WORLD||'')!=='bob')inyectarLuces(matO);
    if(matW&&String(W.WORLD||'')!=='bob')inyectarLuces(matW);
    var guardado=null;
    try{guardado=localStorage.getItem('mc_ambiente_calidad')}catch(e){}
    nivel=CFG[guardado]?guardado:'media';
    ponerAtlas(CFG[nivel].ts);
  }catch(e){log('materiales',e)}

  /* 3. cielo y nubes */
  try{
    cielo=hacerCielo();escena.add(cielo);
    nubes=hacerNubes();escena.add(nubes);
    buscarSol();
    A.nubesMotorOcultas=ocultarNubesMotor();
  }catch(e){log('cielo',e)}
  /* 4. antorchas */
  try{llamas=hacerLlamas();escena.add(llamas)}catch(e){log('llamas',e)}
  /* 5. niebla por mundo */
  engancharNiebla();
  /* 6. interfaz */
  botonCalidad();aplicar(nivel);
  aplicado=true;A.estado='activo';
  log('activo · atlas '+CFG[nivel].ts+'px · mundo '+(W.WORLD||'?'));
  return true;
}

/* -------------------------------- bucle --------------------------------- */
var _sky=new THREE.Color(),_tmp=new THREE.Vector3();
function paso(){
  requestAnimationFrame(paso);
  if(!aplicado){arrancar();return}
  var t=performance.now(),dt=Math.min(.05,(t-(ultimoPaso||t))/1000);ultimoPaso=t;
  pasoAmbiente(t,dt);
}

var tickEma=0;
function pasoAmbiente(t,dt){
  var _t0=performance.now();
  try{_pasoAmbiente(t,dt)}catch(e){A.err=String(e&&e.stack||e).slice(0,160)}
  var d=performance.now()-_t0;tickEma=tickEma?tickEma*0.9+d*0.1:d;A.tickMs=+tickEma.toFixed(2);
}
function _pasoAmbiente(t,dt){
  A.ticks=(A.ticks||0)+1;A.tLast=t|0;
  if(!camara||!escena)return;
  var k=1;try{k=clamp(((W.light||1)-0.5)/0.5,0,1)}catch(e){}

  /* cielo: degradado a partir del color que ya calcula el motor */
  if(cielo&&cielo.visible){
    var bg=escena.background;
    if(bg&&bg.isColor){
      var u=cielo.material.uniforms;
      var fogc=escena.fog&&escena.fog.color?escena.fog.color:bg;
      u.cHor.value.copy(fogc);
      u.cZen.value.copy(bg).multiplyScalar(0.55);
      u.uSol.value=0.35+0.5*k;
      if(sol){
        _tmp.copy(sol.position).sub(camara.position).normalize();
        u.dirSol.value.copy(_tmp);
      }
    }
    cielo.position.copy(camara.position);
  }
  /* nubes: capa infinita que sigue al jugador */
  if(nubes&&nubes.visible){
    nubes.position.x=camara.position.x;nubes.position.z=camara.position.z;
    nubes.position.y=Math.max(150,camara.position.y+110);
    var nu=nubes.material.uniforms;
    if(nu){
      nu.uOff.value.x=(nu.uOff.value.x+dt*0.004)%1;
      var br=0.16+0.80*k;
      nu.uCol.value.setRGB(br,br,Math.min(1,br*1.02));
      nu.uOp.value=0.30+0.62*k;
    }
  }
  /* noche un poco más oscura: así las antorchas alumbran de verdad */
  try{if(W.uLight)W.uLight.value*=(0.72+0.28*k)}catch(e){}

  /* antorchas cercanas */
  if(t-ultimoEscaneo>1200||Math.abs(W.me.x-ultimaPos[0])+Math.abs(W.me.z-ultimaPos[1])>3){
    ultimoEscaneo=t;ultimaPos=[W.me.x,W.me.z];
    try{escanearLuces()}catch(e){A.err=String(e)}
  }
  /* luces dentro del shader */
  if(sombreadores.length){
    var nl=CFG[nivel].luces;
    for(var s=0;s<sombreadores.length;s++){
      var u2=sombreadores[s].uniforms;if(!u2||!u2.uTL)continue;
      for(var i=0;i<4;i++){
        var L=LUCES[i];
        if(L&&i<nl){
          u2.uTL.value[i].set(L[0]+.5,L[1]+.6,L[2]+.5);
          u2.uTI.value[i]=0.55+0.25*Math.sin(t*0.006+i*2.1);
        }else{u2.uTI.value[i]=0}
      }
    }
  }
  /* parpadeo de las llamas */
  if(llamas&&llamas.visible){
    var fl=0.92+0.13*Math.sin(t*0.011)+0.06*Math.sin(t*0.031);
    llamas.material.size=1.05*fl;
    llamas.material.opacity=0.75+0.2*fl;
  }
  if(aviso&&avisoT&&t>avisoT){aviso.style.opacity='0';avisoT=0}

  /* ajuste automático si el teléfono va justo */
  if(!bajado&&t>8000&&!/ambiente=fijo/.test(location.search)){
    fpsMuestras.push(dt);
    if(fpsMuestras.length>=120){
      var suma=0;for(var q=0;q<fpsMuestras.length;q++)suma+=fpsMuestras[q];
      var medio=suma/fpsMuestras.length;
      A.msMedio=+(medio*1000).toFixed(1);
      if(medio>0.050&&nivel!=='baja'){bajado=true;var idx=ORDEN.indexOf(nivel);aplicar(ORDEN[Math.max(0,idx-1)]);avisar('Va justo: calidad '+nivel)}
      fpsMuestras=[];
    }
  }
}

/* ------------------------------- arranque ------------------------------- */
var intentos=0;
(function esperar(){
  if(arrancar())return;
  if(++intentos<600)setTimeout(esperar,300);
})();
requestAnimationFrame(paso);

/* vista de depuración: ?ambiente=atlas  (o #ambiente-atlas) */
try{
  if(/[?&]ambiente=atlas/.test(location.search)){
    var cvv=pintarAtlas(64);cvv.style.cssText='position:fixed;left:0;top:0;z-index:99999;width:384px;height:384px;image-rendering:pixelated;background:#222';
    document.body.appendChild(cvv);
  }
}catch(e){}

A.aplicar=aplicar;A.ciclo=cicloCalidad;A.dbgLuces=function(){try{escanearLuces()}catch(e){return String(e)}return{n:LUCES.length,llamas:A.llamas,me:[W.me.x,W.me.y,W.me.z]}};
A.info=function(){return{estado:A.estado,calidad:nivel,ts:CFG[nivel].ts,llamas:A.llamas||0,
  luces:CFG[nivel].luces,sombreadores:sombreadores.length,niebla:A.niebla||1,
  cielo:!!(cielo&&cielo.visible),nubes:!!(nubes&&nubes.visible),nubesMotor:A.nubesMotorOcultas||0,lucesCerca:(LUCES||[]).length,tickMs:A.tickMs||0,scan:A.scan||null,err:A.err||null,msMedio:A.msMedio||null}};
})();
