/* juego.js - arranque del mundo. Solo se carga cuando se pulsa INICIAR (orden de Sam
   12 dic): en la carga inicial no se pide nada del mundo, solo se pinta el lobby. */
(function(){
 var SCRIPTS=["three.min.js?v=1", "sam-avatar/sam-avatar.js", "sam-avatar/movimientos.js?v=11", "capa-comun.js?v=6", "creditos.js?v=6", "gltfloader.js?v=1", "brazos.js?v=1", "gltf-adaptador.js?v=1", "mundo-highland.js?v=2", "mundo-canyon.js?v=1", "mundo-arana.js?v=1", "biblioteca/biblioteca.js", "biblioteca/menu-biblioteca.js", "dron/dron.js", "biblioteca/conducir.js", "biblioteca/entrar.js", "biblioteca/pintar.js?v=3", "biblioteca/avatares.js?v=2", "biblioteca/controles.js?v=5", "mqtt.min.js?v=1", "mundo-infinito.js?v=1", "bloques-extra.js?v=5", "elevador.js?v=3", "golpeBots.js?v=4", "combate.js?v=3", "combate-hud.js?v=4", "vigilancia.js?v=3", "drones.js?v=14", "edificios.js?v=36", "ambiente.js?v=8", "texturas-selector.js?v=1", "texturas-biblioteca.js?v=1", "texturas-panel.js?v=1", "biblioteca.js?v=2", "ao.js?v=3", "sam-avatar/control/conectar.js?v=41", "personaje.js?v=17", "equipo.js?v=1", "pad-final.js?v=64", "camara.js?v=2", "mochila.js?v=2", "golpe-cerca.js?v=2", "parche-picar.js?v=1", "piedra-bots.js?v=1", "emotes-panel.js?v=8", "personaje-mundo.js?v=4", "vitrina-3d.js?v=1", "monturas.js?v=6", "mapa.js?v=9", "fps-contador.js?v=1", "guardado-sitio.js?v=2"];
 /* eleccion del archivo del mundo (antes estaba en el index y hacia document.write) */
(function(){
var q='principal';try{q=new URLSearchParams(location.search).get('w')||localStorage.getItem('mc_world')||'principal'}catch(e){}
if(q==='pueblo2')q='pueblo';
var M=window.MUNDOS;
if(M&&M.nombres){var N={mario:'Mario Kart',mario2:'Mario Kart \u00b7 Pista del desierto',bob:'Bob Esponja',re:'Resident Evil',futurista:'Mundo futurista',montanas:'Mundo Monta\u00f1as',inframundo:'Inframundo',fortnite:'Isla Fortnite',dragonball:'Drag\u00f3n Ball',pocoyo:'Mundo Pocoy\u00f3',harry:'Harry Potter',panales:'Aventuras en pa\u00f1ales',backyardigans:'Los Backyardigans'};for(var k in N){if(!M.nombres[k])M.nombres[k]=N[k]}}
var S={mario:'mundo-mario.js?v=20',mario2:'mundo-mario.js?v=20',bob:'mundo-bob.js?v=12',re:'mundo-re.js?v=10',futurista:'mundo-futurista.js?v=3',montanas:'mundo-montanas.js?v=2',inframundo:'mundo-inframundo.js?v=3',fortnite:'mundo-fortnite.js?v=19',dragonball:'mundo-dragonball.js?v=6',pocoyo:'mundo-pocoyo.js?v=4',harry:'mundo-harry.js?v=3',panales:'mundo-panales.js?v=1',backyardigans:'mundo-backyardigans.js?v=2',cs2:'mundo-cs2.js?v=1',deadlock:'mundo-deadlock.js?v=1',poe2:'mundo-poe2.js?v=1',warframe:'mundo-warframe.js?v=1',gtavi:'mundo-gtavi.js?v=3'};
var f=S[q]||'';
if(f)window.__mcArchivoMundo=f;
window.__cargaMundos={pedido:q,archivo:f,mapa:S};
})();
 if(window.__mcArchivoMundo){SCRIPTS.push(window.__mcArchivoMundo)}
 var MUNDO_SEL=null;
 function cargar(i){
  if(i>=SCRIPTS.length){ arrancar(); return; }
  var s=document.createElement('script'); s.src=SCRIPTS[i];
  s.onload=function(){cargar(i+1)}; s.onerror=function(){cargar(i+1)};
  document.head.appendChild(s);
 }
 function arrancar(){

(()=>{
"use strict";
const $=id=>document.getElementById(id);
if(typeof THREE==='undefined'){$('loadmsg').textContent='No se pudo cargar Three.js. Revisa tu conexión y recarga.';return}
const isTouch=('ontouchstart' in window)||navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches;
let lastTouch=0;

// ================= Texturas pixel-art propias =================
const TS=16,AT=6;
const atlasCv=document.createElement('canvas');atlasCv.width=atlasCv.height=TS*AT;
const actx=atlasCv.getContext('2d');
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function paint(ti,fn,seed){
 const r=mulberry(seed||ti*977+13);const img=actx.createImageData(TS,TS);
 for(let y=0;y<TS;y++)for(let x=0;x<TS;x++){const c=fn(x,y,r);const o=(y*TS+x)*4;img.data[o]=c[0];img.data[o+1]=c[1];img.data[o+2]=c[2];img.data[o+3]=c.length>3?c[3]:255}
 actx.putImageData(img,(ti%AT)*TS,Math.floor(ti/AT)*TS);
}
const jit=(c,r,a)=>{const d=(r()-.5)*a;return[c[0]+d,c[1]+d,c[2]+d]};
const T={GT:0,GS:1,DIRT:2,STONE:3,LOGS:4,LOGT:5,LEAF:6,SAND:7,BRICK:8,GLASS:9,WOOL:10,WATER:11,PLANK:12,COBBLE:13,LAMP:14,SNOW:15,CHEST:16,SBRICK:17,MARBLE:18,CONC:19,TINT:20,TERRA:21,GOLD:22,DWOOD:23,NEON:24,TORCH:25,LANT:26,GLOW:27,DOOR:28,DOOROP:29,EGG0:30,EGG1:31,EGG2:32,EGG3:33,EGG4:34,DOORT:35};
paint(T.GT,(x,y,r)=>jit(r()<.2?[80,150,50]:[95,170,60],r,26));
paint(T.DIRT,(x,y,r)=>jit(r()<.15?[100,70,45]:[134,96,64],r,24));
paint(T.GS,(x,y,r)=>{const edge=3+Math.floor(((x*7+3)%5)/2);if(y<edge)return jit([95,170,60],r,24);return jit(r()<.15?[100,70,45]:[134,96,64],r,24)});
paint(T.STONE,(x,y,r)=>{const b=((x>>2)+(y>>2))%2?128:140;return jit(r()<.12?[100,100,104]:[b,b,b+2],r,18)});
paint(T.LOGS,(x,y,r)=>{const g=(x%4===0||x%4===3)?-22:0;const c=[104+g,76+g,42+g];return jit(c,r,16)});
paint(T.LOGT,(x,y,r)=>{const d=Math.max(Math.abs(x-7.5),Math.abs(y-7.5));const ring=Math.floor(d)%2;const e=d>6.5;return e?jit([88,62,34],r,12):jit(ring?[170,132,80]:[150,114,66],r,12)});
paint(T.LEAF,(x,y,r)=>{if(r()<.18)return[0,0,0,0];return[...jit(r()<.4?[40,110,36]:[56,140,48],r,24),255]});
paint(T.SAND,(x,y,r)=>jit(r()<.15?[205,190,130]:[224,212,152],r,16));
paint(T.BRICK,(x,y,r)=>{const row=Math.floor(y/4);const off=row%2?4:0;const mortar=(y%4===3)||((x+off)%8===7);return mortar?jit([185,180,170],r,12):jit([158,64,52],r,24)});
paint(T.GLASS,(x,y,r)=>{const e=x===0||y===0||x===TS-1||y===TS-1;const mul=(x===7||x===8||y===7||y===8);if(e)return jit([128,166,188],r,6).concat([255]);if(mul)return jit([156,194,214],r,6).concat([255]);if((x===3&&y>=3&&y<=6)||(x===4&&y===5)||(x===5&&y===4)||(x===6&&y===3))return[248,253,255,255];return jit([198,226,240],r,8).concat([255])});
paint(T.WOOL,(x,y,r)=>jit([236,236,236],r,16));
paint(T.WATER,(x,y,r)=>{const w=Math.sin((x+y*0.6)*0.9)*10;return[50+w,100+w,200+w,255]});
paint(T.PLANK,(x,y,r)=>{const g=(y%4===3)?-26:0;const nail=((x===2||x===13)&&(y%8===1));const c=nail?[90,70,40]:[176+g,138+g,84+g];return jit(c,r,14)});
paint(T.COBBLE,(x,y,r)=>{const cx=Math.floor(x/5),cy=Math.floor(y/5);const edge=(x%5===4)||(y%5===4);const b=110+((cx*37+cy*91)%5)*8;return edge?jit([70,70,72],r,10):jit([b,b,b+3],r,16)});
paint(T.TORCH,(x,y,r)=>{if(x>=7&&x<=8&&y>=6)return jit([110,74,36],r,12).concat([255]);if(x>=6&&x<=9&&y>=2&&y<=5){const c=(x>=7&&x<=8&&y>=3&&y<=4);return c?[255,245,150,255]:[255,150,30,255]}return[0,0,0,0]});
paint(T.LANT,(x,y,r)=>{const fr=(x<=3||x>=12||y<=2||y>=13);if(x>=2&&x<=13&&y>=1&&y<=14){if(y===1||y===14||x===2||x===13)return[60,60,66,255];const m=x>=5&&x<=10&&y>=5&&y<=10;return m?[255,248,190,255]:[255,200,70,255]}if(x>=6&&x<=9&&y===0)return[60,60,66,255];return[0,0,0,0]});
paint(T.GLOW,(x,y,r)=>{const v=((x*13+y*7)%9===0)||((x*5+y*11)%13===0);return v?jit([225,160,40],r,16):jit([255,226,120],r,22)});
function doorPaint(x,y,r,handle){
 const fr=(x<2||x>13||y<1||y>14);
 const rail=(y===7||y===8);
 if(handle&&x>=10&&x<=13&&y>=8&&y<=11)return[32,18,6,255];
 if(handle&&x>=11&&x<=12&&y>=9&&y<=10)return[252,214,72,255];
 if(fr||rail)return jit([56,34,14],r,8).concat([255]);
 const groove=(x%4===0);
 if(groove)return jit([112,70,32],r,8).concat([255]);
 return jit([164,110,54],r,12).concat([255]);
}
paint(T.DOOR,(x,y,r)=>doorPaint(x,y,r,true));
paint(T.DOORT,(x,y,r)=>doorPaint(x,y,r,true));
function eggTile(c1,c2){return (x,y,r)=>{const e=((x-7.5)/5)**2+((y-8.5)/6.6)**2;if(e>1)return[58,58,72,255];const sp=((x*7+y*13)%11)<2||((x*3+y*5)%13)===0;return sp?c2.concat([255]):jit(c1,r,10).concat([255])}}
paint(T.EGG0,eggTile([150,100,60],[240,200,150]));paint(T.EGG1,eggTile([240,160,170],[255,255,255]));paint(T.EGG2,eggTile([90,160,70],[40,90,40]));paint(T.EGG3,eggTile([60,40,50],[230,40,40]));paint(T.EGG4,eggTile([200,110,230],[255,220,80]));
paint(T.DOOROP,(x,y,r)=>{if(x<=3)return jit((x===0||x===3)?[56,34,14]:[164,110,54],r,9).concat([255]);return[0,0,0,0]});
paint(T.LAMP,(x,y,r)=>{const e=x<2||y<2||x>13||y>13;const m=(x>5&&x<10)&&(y>5&&y<10);return e?jit([150,110,40],r,16):(m?[255,250,200]:jit([255,215,100],r,24))});
paint(T.CHEST,(x,y,r)=>{const e=x<1||y<1||x>14||y>14;const band=(y>=6&&y<=7);const lock=(x>=7&&x<=8&&y>=5&&y<=9);if(lock)return[230,200,70];if(e)return jit([70,40,15],r,10);if(band)return jit([60,60,64],r,10);return jit([150,100,45],r,22)});
paint(T.SBRICK,(x,y,r)=>{const row=Math.floor(y/4);const off=(row%2)*4;const mort=(y%4===3)||((x+off)%8===7);return mort?jit([95,95,98],r,8):jit([128,128,132],r,14)});
paint(T.MARBLE,(x,y,r)=>{const v=((x*3+y*5)%19===0)||((x*7-y*2+40)%23===0);return v?jit([196,200,208],r,8):jit([238,238,242],r,6)});
paint(T.CONC,(x,y,r)=>{const e=(x%8===0)||(y%8===0);return e?jit([118,120,124],r,5):jit([150,152,156],r,5)});
paint(T.TINT,(x,y,r)=>{const e=x<1||y<1||x>14||y>14;if(e)return jit([40,70,100],r,6);const g=(x+y)%9===0;return g?[170,220,255,150]:[70,140,200,150]});
paint(T.TERRA,(x,y,r)=>{const b=(y%8<2);return b?jit([160,80,45],r,10):jit([198,108,62],r,12)});
paint(T.GOLD,(x,y,r)=>{const e=x<1||y<1||x>14||y>14;if(e)return jit([190,145,30],r,8);const h=Math.abs(x-y)<2||(x+y>12&&x+y<15&&x<8);return h?jit([255,240,150],r,8):jit([250,205,55],r,10)});
paint(T.DWOOD,(x,y,r)=>{const e=(y%5===4);return e?jit([40,24,10],r,6):jit([84,54,28],r,14)});
paint(T.NEON,(x,y,r)=>{const e=(x%8===0)||(y%8===0);return e?jit([120,190,215],r,6):jit([225,250,255],r,6)});
paint(T.SNOW,(x,y,r)=>jit(r()<.15?[225,232,245]:[246,249,255],r,10));
const atlasTex=new THREE.CanvasTexture(atlasCv);
atlasTex.magFilter=THREE.NearestFilter;atlasTex.minFilter=THREE.NearestFilter;atlasTex.generateMipmaps=false;
function tileAvg(ti){const d=actx.getImageData((ti%AT)*TS,Math.floor(ti/AT)*TS,TS,TS).data;let r=0,g=0,b=0,n=0;for(let i=0;i<d.length;i+=4){if(d[i+3]<128)continue;r+=d[i];g+=d[i+1];b+=d[i+2];n++}return[r/n/255,g/n/255,b/n/255]}

// ================= Bloques =================
// caras: +x,-x,+y,-y,+z,-z
const S=(t)=>[t,t,t,t,t,t];
const TYPES=[null,
 {n:'Pasto',hard:.6,tiles:[T.GS,T.GS,T.GT,T.DIRT,T.GS,T.GS],icon:T.GT,snd:'dirt'},
 {n:'Tierra',hard:.5,tiles:S(T.DIRT),icon:T.DIRT,snd:'dirt'},
 {n:'Piedra',hard:1.6,tiles:S(T.STONE),icon:T.STONE,snd:'stone'},
 {n:'Tronco',hard:1.1,tiles:[T.LOGS,T.LOGS,T.LOGT,T.LOGT,T.LOGS,T.LOGS],icon:T.LOGS,snd:'wood'},
 {n:'Hojas',hard:.25,tiles:S(T.LEAF),icon:T.LEAF,snd:'dirt',opaque:false},
 {n:'Arena',hard:.45,tiles:S(T.SAND),icon:T.SAND,snd:'dirt'},
 {n:'Ladrillo',hard:1.8,tiles:S(T.BRICK),icon:T.BRICK,snd:'stone'},
 {n:'Cristal',hard:.3,tiles:S(T.GLASS),icon:T.GLASS,snd:'stone',opaque:false},
 {n:'Lana',hard:.35,tiles:S(T.WOOL),icon:T.WOOL,snd:'dirt'},
 {n:'Agua',hard:99,tiles:S(T.WATER),icon:T.WATER,snd:'dirt',opaque:false,liquid:true},
 {n:'Tablones',hard:.9,tiles:S(T.PLANK),icon:T.PLANK,snd:'wood'},
 {n:'Adoquín',hard:1.7,tiles:S(T.COBBLE),icon:T.COBBLE,snd:'stone'},
 {n:'Lámpara',hard:.4,tiles:S(T.LAMP),icon:T.LAMP,snd:'stone'},
 {n:'Nieve',hard:.3,tiles:[T.SNOW,T.SNOW,T.SNOW,T.DIRT,T.SNOW,T.SNOW],icon:T.SNOW,snd:'dirt'},
 {n:'Cofre',hard:1.2,tiles:S(T.CHEST),icon:T.CHEST,snd:'wood',chest:true},
 {n:'Pico',tool:'pick',dur:60,tiles:S(T.COBBLE),icon:T.COBBLE,snd:'stone'},
 {n:'Hacha',tool:'axe',dur:50,tiles:S(T.PLANK),icon:T.PLANK,snd:'wood'},
 {n:'Pala',tool:'shovel',dur:50,tiles:S(T.SAND),icon:T.SAND,snd:'dirt'},
 {n:'Ladrillo piedra',hard:1.7,tiles:S(T.SBRICK),icon:T.SBRICK,snd:'stone'},
 {n:'Mármol',hard:1.4,tiles:S(T.MARBLE),icon:T.MARBLE,snd:'stone'},
 {n:'Hormigón',hard:1.6,tiles:S(T.CONC),icon:T.CONC,snd:'stone'},
 {n:'Cristal azul',hard:.3,tiles:S(T.TINT),icon:T.TINT,snd:'stone',opaque:false},
 {n:'Terracota',hard:1.2,tiles:S(T.TERRA),icon:T.TERRA,snd:'stone'},
 {n:'Oro',hard:2.0,tiles:S(T.GOLD),icon:T.GOLD,snd:'stone'},
 {n:'Madera oscura',hard:.9,tiles:S(T.DWOOD),icon:T.DWOOD,snd:'wood'},
 {n:'Panel neón',hard:.4,tiles:S(T.NEON),icon:T.NEON,snd:'stone'},
 {n:'Antorcha',hard:.1,tiles:S(T.TORCH),icon:T.TORCH,snd:'wood',opaque:false},
 {n:'Linterna',hard:.2,tiles:S(T.LANT),icon:T.LANT,snd:'stone',opaque:false},
 {n:'Piedra luminosa',hard:.5,tiles:S(T.GLOW),icon:T.GLOW,snd:'stone'},
 {n:'Puerta',hard:.6,tiles:S(T.DOOR),icon:T.DOOR,snd:'wood',opaque:false},
 {n:'Puerta abierta',hard:.6,tiles:S(T.DOOROP),icon:T.DOOR,snd:'wood',opaque:false},
 {n:'Huevo: Aldeano',egg:'villager',hard:.1,tiles:S(T.EGG0),icon:T.EGG0,snd:'dirt'},
 {n:'Huevo: Cerdo',egg:'pig',hard:.1,tiles:S(T.EGG1),icon:T.EGG1,snd:'dirt'},
 {n:'Huevo: Vaca',egg:'cow',hard:.1,tiles:S(T.EGG1),icon:T.EGG1,snd:'dirt'},
 {n:'Huevo: Oveja',egg:'sheep',hard:.1,tiles:S(T.EGG1),icon:T.EGG1,snd:'dirt'},
 {n:'Huevo: Zombi',egg:'zombie',hard:.1,tiles:S(T.EGG2),icon:T.EGG2,snd:'dirt'},
 {n:'Huevo: Araña',egg:'spider',hard:.1,tiles:S(T.EGG3),icon:T.EGG3,snd:'dirt'},
 {n:'Huevo: Unicornio',egg:'unicorn',hard:.1,tiles:S(T.EGG4),icon:T.EGG4,snd:'dirt'},
 {n:'Huevo: Dragón',egg:'dragon',hard:.1,tiles:S(T.EGG4),icon:T.EGG4,snd:'dirt'}
];
const TOOLOF={30:'axe',31:'axe',19:'pick',20:'pick',21:'pick',23:'pick',24:'pick',26:'pick',25:'axe',3:'pick',12:'pick',7:'pick',13:'pick',4:'axe',11:'axe',15:'axe',1:'shovel',2:'shovel',6:'shovel',14:'shovel'};
const WATER=10;
const aguaLvl=new Map();
function aguaKey(x,y,z){return x+','+y+','+z}
function aguaNivel(x,y,z){const v=aguaLvl.get(aguaKey(x,y,z));return v===undefined?8:v}
function aguaAltura(lvl){return 0.12+0.095*Math.max(1,Math.min(8,lvl))}
window.TYPES=TYPES;
for(let i=1;i<TYPES.length;i++){const t=TYPES[i]||{};if(t.opaque===undefined)t.opaque=true;t.avg=tileAvg(t.tiles[4])}
window.__recalcMapa=function(){try{var T=window.__texturas,sel={};if(T&&T.elegidas&&T.tipos){var el=T.elegidas(),ts=T.tipos();for(var q=0;q<ts.length;q++){var tp=ts[q];if(!el[tp.id])continue;for(var w=0;w<tp.celdas.length;w++)sel[tp.celdas[w]]=1}}var cv=null,esc=window.__w&&window.__w.camera&&window.__w.camera.parent;if(esc){esc.traverse(function(o){if(cv)return;var ms=o.material?(o.material.length?o.material:[o.material]):null;if(!ms)return;for(var i=0;i<ms.length;i++){var t=ms[i]&&ms[i].map;if(t&&t.image&&t.image.getContext&&t.image.width===t.image.height&&t.image.width%AT===0&&t.image.width>=96){cv=t.image;return}}})}if(cv){var CS=cv.width/AT,c=cv.getContext('2d');for(var i=1;i<TYPES.length;i++){var tt=TYPES[i]||{};var ti=tt.tiles&&tt.tiles[4];if(ti===undefined||ti===null||!sel[ti])continue;var d=c.getImageData((ti%AT)*CS,Math.floor(ti/AT)*CS,CS,CS).data,rr=0,gg=0,bb=0,n=0;for(var k=0;k<d.length;k+=4){if(d[k+3]<128)continue;rr+=d[k];gg+=d[k+1];bb+=d[k+2];n++}if(n)tt.avg=[rr/n/255,gg/n/255,bb/n/255]}}mapDirty=true}catch(e){}};
const isSolidT=t=>t!==0&&t!==WATER&&t!==27&&t!==28&&t!==31;const isTarg=t=>t!==0&&t!==WATER;
const EMIT={13:14,26:9,27:13,28:14,29:15};

// ================= Mundo =================
const SX=320,SZ=320,SY=48,CH=16,SEA=10;
const WORLDS={principal:'Mundo principal',plano:'Mundo plano (construir)',islas:'Mundo de islas (aventura)',dragonball:'Dragón Ball',pocoyo:'Pocoyó',harry:'Harry Potter',panales:'Aventuras en pañales',backyardigans:'Los Backyardigans',cs2:'Counter-Strike',deadlock:'Deadlock',warframe:'Warframe',poe2:'Path of Exile 2',gtavi:'GTA VI'};
if(window.MUNDOS)Object.assign(WORLDS,MUNDOS.nombres);
let WORLD='principal',CANAL='';try{const q=new URLSearchParams(location.search).get('w');if(q==='pueblo2'){WORLD='pueblo';CANAL='-pueblo2'}else{WORLD=q||localStorage.getItem('mc_world')||'principal'}}catch(e){} // ?w=pueblo2: mundo oculto de medicion (mismo pueblo, canal MQTT propio)
const enListaMundos=function(k){try{const L=window.LISTA_MUNDOS;if(!L)return false;const ms=L.mundos||[];for(let i=0;i<ms.length;i++)if(ms[i]&&ms[i].clave===k)return true;const cs=L.categorias||[];for(let i=0;i<cs.length;i++){const a=(cs[i]&&cs[i].mundos)||[];for(let j=0;j<a.length;j++)if(a[j]===k)return true}}catch(e){}return false};if(!WORLDS[WORLD]&&!enListaMundos(WORLD)){let k=((WORLD||'')+'').replace(/[^A-Za-z0-9_-]/g,'').slice(0,24)||'desconocido';CANAL='-'+k;WORLD='principal'} // mundo inventado: cae al principal pero en su propio canal, nunca en el de Sam
window.__mundoActual=WORLD;window.__mundoCanal=CANAL;
const world=new Uint8Array(SX*SY*SZ);
const idx=(x,y,z)=>(y*SZ+z)*SX+x;
const inb=(x,y,z)=>x>=0&&x<SX&&z>=0&&z<SZ&&y>=0&&y<SY;
// etapa 1: en plano el mundo se expande solo al explorar — terreno virtual determinista fuera del núcleo + ediciones en ext
const ext=new Map();
const vg=(x,y,z)=>{if(y<0||y>SEA+4)return 0;if(y===SEA+4)return 1;if(y>=SEA+1)return 2;return 3};
const get=(x,y,z)=>{
 if(inb(x,y,z))return world[idx(x,y,z)];
 if(window.__MI)return __MI.get(x,y,z);
 if(WORLD==='plano'&&y>=0&&y<SY&&x>-20000&&x<20160&&z>-20000&&z<20160){const e=ext.get(x+','+y+','+z);return e!==undefined?e:vg(x,y,z)}
 return 0};
function hash(x,z){let h=(x*374761393+z*668265263)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967295}
const sm=t=>t*t*(3-2*t);
function vnoise(x,z){const xi=Math.floor(x),zi=Math.floor(z),xf=sm(x-xi),zf=sm(z-zi);
 const a=hash(xi,zi),b=hash(xi+1,zi),c=hash(xi,zi+1),d=hash(xi+1,zi+1);return a+(b-a)*xf+(c-a)*zf+(a-b-c+d)*xf*zf}
const heightMap=new Int16Array(SX*SZ);
function genWorld(){
 if(window.MUNDOS&&MUNDOS.generar(WORLD,{world:world,heightMap:heightMap,idx:idx,SX:SX,SY:SY,SZ:SZ,SEA:SEA,Sb:Sb}))return;
 for(let z=0;z<SZ;z++)for(let x=0;x<SX;x++){
  const n1=vnoise(x/34+9,z/34+4),n2=vnoise(x/15,z/15),n3=vnoise(x/6,z/6),n4=vnoise(x/3,z/3);
  let h=5+n1*15+n2*9*(0.4+n1)+n3*3+n4;
  if(n1>0.66)h+=(n1-0.66)*45;
  h=Math.max(2,Math.min(SY-8,Math.floor(h)));
  if(WORLD==='plano')h=SEA+4;
  else if(WORLD==='islas'){const q=vnoise(x/20+50,z/20+70);h=q>0.52?Math.floor(SEA+1+(q-0.52)*40+n3*2):Math.floor(3+n4*2+n2*2);h=Math.max(2,Math.min(SY-8,h))}
  heightMap[z*SX+x]=h;
  for(let y=0;y<=h;y++){
   let t=3;
   if(y===h)t=h<=SEA+1?6:(h>=34?14:(h>=30?3:1));
   else if(y>=h-3&&h<30)t=h<=SEA+1?6:2;
   world[idx(x,y,z)]=t;
  }
  for(let y=h+1;y<=SEA;y++)world[idx(x,y,z)]=WATER;
 }
 for(let z=3;z<SZ-3;z++)for(let x=3;x<SX-3;x++){
  const h=heightMap[z*SX+x];
  if(WORLD!=='plano'&&h>SEA+1&&h<27&&hash(x*7+1,z*13+5)>0.972){
   const th=4+Math.floor(hash(x,z)*3);
   for(let y=1;y<=th;y++)world[idx(x,h+y,z)]=4;
   for(let dy=th-2;dy<=th+1;dy++)for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){
    const top=dy>th-1;const lim=top?1:3;
    if(Math.abs(dx)+Math.abs(dz)>lim+(top?0:0)&&!(Math.abs(dx)===2&&Math.abs(dz)===2&&false))continue;
    if(Math.abs(dx)===2&&Math.abs(dz)===2)continue;
    if(inb(x+dx,h+dy+1,z+dz)&&world[idx(x+dx,h+dy+1,z+dz)]===0)world[idx(x+dx,h+dy+1,z+dz)]=5;
   }
  }
 }
}
genWorld();
var _sp=null;
if(WORLD==='islas'){let bd=1e9;for(let z=10;z<SZ-10;z++)for(let x=10;x<SX-10;x++){if(heightMap[z*SX+x]>SEA+3&&heightMap[z*SX+x]<24){const d=Math.hypot(x-80,z-80);if(d<bd){bd=d;_sp=[x,z]}}}}

// ================= Estructuras (aldea, torres, templo) =================
const structChests=[];
function Sb(x,y,z,t){if(inb(x,y,z))world[idx(x,y,z)]=t}
function fillBox(x0,y0,z0,x1,y1,z1,t){for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)Sb(x,y,z,t)}
function flat(x0,z0,w,d,hb,m){for(let x=x0-m;x<x0+w+m;x++)for(let z=z0-m;z<z0+d+m;z++){if(x<1||z<1||x>=SX-1||z>=SZ-1)continue;
 for(let y=0;y<=hb;y++){const c=world[idx(x,y,z)];if(y<hb){if(c===0||c===WATER)world[idx(x,y,z)]=2}else world[idx(x,y,z)]=1}
 for(let y=hb+1;y<Math.min(SY,hb+18);y++)world[idx(x,y,z)]=0;heightMap[z*SX+x]=hb}}
function siteOk(x0,z0,w,d,m){let mx=0,mn=99;for(let x=x0-m;x<x0+w+m;x++)for(let z=z0-m;z<z0+d+m;z++){if(x<3||z<3||x>=SX-3||z>=SZ-3)return null;const h=heightMap[z*SX+x];if(h<=SEA+2||h>26)return null;mx=Math.max(mx,h);mn=Math.min(mn,h)}return mx-mn<=5?[mx,mn]:null}
const baseOf=r=>Math.floor((r[0]+r[1])/2)+1;
function furn(x,y,z,t){if(!inb(x,y,z))return;if(world[idx(x,y,z)]!==0)return;Sb(x,y,z,t)}
// muebles y decoración de una habitación (solo pone en celdas vacías y deja libre el paso de la puerta)
function furnishRoom(x0,z0,x1,z1,hb,ceilY,doorX,doorZ){
 // muebles pegados a la pared del fondo y a los lados: el paso desde la puerta queda libre
 const cx=Math.floor((x0+x1)/2),cz=Math.floor((z0+z1)/2);
 const zDoor=(doorZ<=z0||doorZ>=z1);
 if(zDoor){
  const fz=(doorZ>=z1)?z0+1:z1-1;
  furn(cx,hb+1,fz,11);furn(cx+1,hb+1,fz,11);        // mesa
  furn(cx-1,hb+1,fz,25);furn(cx+2,hb+1,fz,25);      // sillas
  furn(x0+1,hb+1,fz,25);furn(x0+2,hb+1,fz,9);furn(x0+3,hb+1,fz,9); // cama con cabecera
  furn(x1,hb+1,fz,15);                              // cofre
  furn(x1,hb+1,z1-1,25);furn(x1,hb+2,z1-1,25);      // ropero
  if(inb(x0-1,hb+3,cz))Sb(x0-1,hb+3,cz,26);if(inb(x1+1,hb+3,cz))Sb(x1+1,hb+3,cz,26); // luces en la pared
  for(let x=cx-1;x<=cx+2;x++)for(let z=fz;z<=fz+1;z++)if(inb(x,hb,z))Sb(x,hb,z,9); // alfombra
  {const wz=(doorZ>=z1)?z0:z1;Sb(cx-1,hb+3,wz,25);Sb(cx,hb+3,wz,22);Sb(cx+1,hb+3,wz,25)} // cuadro
 }else{
  const fx=(doorX>=x1)?x0+1:x1-1;
  furn(fx,hb+1,cz,11);furn(fx,hb+1,cz+1,11);
  furn(fx,hb+1,cz-1,25);furn(fx,hb+1,cz+2,25);
  furn(cx,hb+1,z0+1,9);furn(cx,hb+1,z0+2,9);
  furn(cx-1,hb+1,z0+1,14);
  furn(fx,z1,15);
  furn(x0,hb+1,z1-1,25);furn(x0,hb+2,z1-1,25);
  if(inb(cx,hb+3,z0-1))Sb(cx,hb+3,z0-1,26);if(inb(cx,hb+3,z1+1))Sb(cx,hb+3,z1+1,26);
  for(let z=cz-1;z<=cz+2;z++)for(let x=fx;x<=fx+1;x++)if(inb(x,hb,z))Sb(x,hb,z,9);
  {const wx=(doorX>=x1)?x0:x1;Sb(wx,hb+3,cz-1,25);Sb(wx,hb+3,cz,22);Sb(wx,hb+3,cz+1,25)}
 }
 if(ceilY-1>hb+1)furn(cx,ceilY-1,cz,13);           // lámpara del techo
}

function furnishTowerFloor(x0,z0,hb){
 // planta de torre 7x7: pocos muebles y bien puestos, pegados a la pared
 const X=x0,Z=z0;
 // cama contra la pared oeste: marco de tablones + colchon de lana
 furn(X,hb+1,Z+2,11);furn(X,hb+1,Z+3,11);furn(X,hb+2,Z+2,9);furn(X,hb+2,Z+3,9);
 // mesa contra la pared norte, con una silla a cada lado
 furn(X+3,hb+1,Z,11);furn(X+4,hb+1,Z,11);furn(X+2,hb+1,Z,25);furn(X+5,hb+1,Z,25);
 // cofre contra la pared oeste, al fondo
 furn(X,hb+1,Z+5,15);
 // luz pequena enrasada en la esquina del techo (panel neon, sin bloque de madera)
 Sb(X+1,hb+4,Z+1,26);
}
function house(x0,z0,w,d,hb,cx,cz){
 flat(x0,z0,w,d,hb,1);
 fillBox(x0,hb,z0,x0+w-1,hb,z0+d-1,11);
 for(let y=hb+1;y<=hb+3;y++)for(let x=x0;x<x0+w;x++)for(let z=z0;z<z0+d;z++){const ex=x===x0||x===x0+w-1,ez=z===z0||z===z0+d-1;if(!ex&&!ez)continue;Sb(x,y,z,ex&&ez?4:11)}
 const mx=x0+(w>>1),mz=z0+(d>>1);
 Sb(mx,hb+2,z0,8);Sb(mx,hb+2,z0+d-1,8);Sb(x0,hb+2,mz,8);Sb(x0+w-1,hb+2,mz,8);
 const dx=cx-(x0+w/2),dz=cz-(z0+d/2);let doorx,doorz,px,pz;
 if(Math.abs(dx)>Math.abs(dz)){doorx=dx>0?x0+w-1:x0;doorz=mz;px=doorx+(dx>0?1:-1);pz=doorz}else{doorz=dz>0?z0+d-1:z0;doorx=mx;px=doorx;pz=doorz+(dz>0?1:-1)}
 Sb(doorx,hb+1,doorz,30);Sb(doorx,hb+2,doorz,30);
 {const xw=(doorx===x0||doorx===x0+w-1);for(const o of[-1,1]){const jx=xw?doorx:doorx+o,jz=xw?doorz+o:doorz;Sb(jx,hb+1,jz,23);Sb(jx,hb+2,jz,23)}Sb(doorx,hb+3,doorz,23);const ox=xw?(doorx===x0?-1:1):0,oz=xw?0:(doorz===z0?-1:1);Sb(doorx+ox+(xw?0:1),hb+1,doorz+oz+(xw?1:0),13);Sb(doorx+ox+(xw?0:-1),hb+1,doorz+oz+(xw?-1:0),13)}
 for(let k=0;k<6;k++){const a=x0-1+k,b=x0+w-k,c=z0-1+k,e=z0+d-k;if(a>b||c>e)break;fillBox(a,hb+4+k,c,b,hb+4+k,e,7)}
 Sb(mx,hb+3,mz,13);
 Sb(x0+1,hb+1,z0+1,15);structChests.push([x0+1,hb+1,z0+1,[9,11,12,13,8,0,0,0,0]]);
 Sb(x0+w-2,hb+1,z0+1,9);Sb(x0+w-2,hb+1,z0+2,9);
 Sb(doorx+(doorx===x0?-1:doorx===x0+w-1?1:0),hb+1,doorz+(doorz===z0?-1:doorz===z0+d-1?1:0),0);
 // detalles v21: contraventanas, chimenea, cama y mesa, linterna de entrada
 for(const [sx,sz] of [[mx-1,z0],[mx+1,z0],[mx-1,z0+d-1],[mx+1,z0+d-1],[x0,mz-1],[x0,mz+1],[x0+w-1,mz-1],[x0+w-1,mz+1]]){if(inb(sx,hb+2,sz)&&world[idx(sx,hb+2,sz)]===11)Sb(sx,hb+2,sz,25)}
 for(let y=hb+4;y<=hb+8;y++)Sb(x0+1,y,z0+1,12);Sb(x0+1,hb+9,z0+1,12);
 Sb(x0+1,hb+1,z0+d-2,9);Sb(x0+2,hb+1,z0+d-2,9);Sb(x0+w-3,hb+1,z0+d-2,11);Sb(x0+w-3,hb+2,z0+d-2,27);
 {const onZ=(doorz===z0||doorz===z0+d-1);let ex,ez;
  if(onZ){ez=doorz+(doorz===z0?-2:2);ex=doorx+((doorx+2<=x0+w-1)?2:-2)}
  else{ex=doorx+(doorx===x0?-2:2);ez=doorz+((doorz+2<=z0+d-1)?2:-2)}
  if(inb(ex,hb+1,ez)&&world[idx(ex,hb+1,ez)]===0){Sb(ex,hb+1,ez,25);Sb(ex,hb+2,ez,28)}}
 furnishRoom(x0+1,z0+1,x0+w-2,z0+d-2,hb,hb+4,doorx,doorz);
 return [px,pz];
}
function tower(x0,z0,hb){
 flat(x0,z0,5,5,hb,1);
 fillBox(x0,hb,z0,x0+4,hb,z0+4,11);
 for(let y=hb+1;y<=hb+13;y++)for(let x=x0;x<x0+5;x++)for(let z=z0;z<z0+5;z++){if(x===x0||x===x0+4||z===z0||z===z0+4)Sb(x,y,z,12)}
 for(let x=x0;x<x0+5;x+=2){Sb(x,hb+14,z0,12);Sb(x,hb+14,z0+4,12)}for(let z=z0;z<z0+5;z+=2){Sb(x0,hb+14,z,12);Sb(x0+4,hb+14,z,12)}
 Sb(x0+2,hb+1,z0+4,30);Sb(x0+2,hb+2,z0+4,30);
 const ring=[[1,1],[2,1],[3,1],[3,2],[3,3],[2,3],[1,3]];
 ring.forEach((c,i)=>{for(let y=hb+1;y<=hb+1+i;y++)Sb(x0+c[0],y,z0+c[1],11)});
 for(let x=1;x<=3;x++)for(let z=1;z<=3;z++){const skip=ring.slice(3).some(c=>c[0]===x&&c[1]===z);if(!skip)Sb(x0+x,hb+8,z0+z,11)}
 for(const y of [hb+10]){Sb(x0+2,y,z0,8);Sb(x0+2,y,z0+4,8);Sb(x0,y,z0+2,8);Sb(x0+4,y,z0+2,8)}
 Sb(x0+2,hb+4,z0,8);Sb(x0+1,hb+12,z0+2,13);Sb(x0+3,hb+12,z0+2,13);
 Sb(x0+1,hb+9,z0+1,15);structChests.push([x0+1,hb+9,z0+1,[16,13,12,12,8,0,0,0,0]]);
 Sb(x0+2,hb+2,z0+5,13);
 // detalles v21: antorchas en almenas, ventanas extra, bandera dorada
 for(const [a,b] of [[0,0],[4,0],[0,4],[4,4]])Sb(x0+a,hb+15,z0+b,27);
 for(const y of [hb+6,hb+12]){Sb(x0,y,z0+2,8);Sb(x0+4,y,z0+2,8);Sb(x0+2,y,z0,8)}
 Sb(x0+1,hb+4,z0+4,27);Sb(x0+3,hb+4,z0+4,27);
 for(let y=hb+15;y<=hb+18;y++)Sb(x0+2,y,z0+2,25);Sb(x0+3,hb+18,z0+2,24);Sb(x0+3,hb+17,z0+2,24);Sb(x0+4,hb+18,z0+2,24);
}
function temple(x0,z0,hb){
 flat(x0,z0,13,13,hb,1);
 for(let k=0;k<=6;k++)fillBox(x0+k,hb+1+k,z0+k,x0+12-k,hb+1+k,z0+12-k,7);
 for(let k=0;k<=3;k++){for(let i=k;i<=12-k;i++){Sb(x0+i,hb+1+k,z0+k,8);Sb(x0+i,hb+1+k,z0+12-k,8);Sb(x0+k,hb+1+k,z0+i,8);Sb(x0+12-k,hb+1+k,z0+i,8)}}
 fillBox(x0+4,hb+1,z0+4,x0+8,hb+3,z0+8,0);
 fillBox(x0+5,hb+1,z0+9,x0+7,hb+2,z0+12,0);
 fillBox(x0+4,hb,z0+4,x0+8,hb,z0+8,11);
 Sb(x0+4,hb+2,z0+4,13);Sb(x0+8,hb+2,z0+4,13);Sb(x0+4,hb+2,z0+8,13);Sb(x0+8,hb+2,z0+8,13);
 Sb(x0+6,hb+1,z0+6,15);structChests.push([x0+6,hb+1,z0+6,[16,17,18,13,13,8,15,9,0]]);
 Sb(x0+6,hb+8,z0+6,13);
 fillBox(x0+4,hb,z0+4,x0+8,hb,z0+8,20);fillBox(x0+5,hb,z0+9,x0+7,hb,z0+12,20);Sb(x0+6,hb,z0+6,24);
 Sb(x0+6,hb+9,z0+6,24);Sb(x0+5,hb+1,z0+11,27);Sb(x0+7,hb+1,z0+11,27);Sb(x0+4,hb+3,z0+6,29);Sb(x0+8,hb+3,z0+6,29);
}
function well(cx,cz,hb){
 flat(cx-2,cz-2,5,5,hb,0);
 for(let x=cx-1;x<=cx+1;x++)for(let z=cz-1;z<=cz+1;z++){Sb(x,hb+1,z,12);Sb(x,hb+4,z,11)}
 Sb(cx,hb+1,cz,0);Sb(cx,hb,cz,WATER);
 for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]]){Sb(cx+a,hb+2,cz+b,4);Sb(cx+a,hb+3,cz+b,4)}
 Sb(cx-1,hb+1,cz,12);
}
function pathTo(x,z,cx,cz){let n=0;const step=(a,b)=>{if(a<2||b<2||a>=SX-2||b>=SZ-2)return;const h=heightMap[b*SX+a];const c=world[idx(a,h,b)];if(c===1||c===2||c===6)world[idx(a,h,b)]=12;n++;if(n%6===0&&inb(a,h+1,b)&&world[idx(a,h+1,b)]===0)world[idx(a,h+1,b)]=13};
 while(x!==cx){step(x,z);x+=x<cx?1:-1}while(z!==cz){step(x,z);z+=z<cz?1:-1}}
const wonders=[];let spawnC=_sp||(window.MUNDOS&&MUNDOS.spawn[WORLD])||[48,48];
if(window.MUNDOS&&MUNDOS.aplicar)MUNDOS.aplicar(wonders,structChests);

function castle(x0,z0,hb){
 flat(x0,z0,33,33,hb,2);
 fillBox(x0,hb,z0,x0+32,hb,z0+32,19);
 for(let y=hb+1;y<=hb+7;y++)for(let i=0;i<33;i++){Sb(x0+i,y,z0,19);Sb(x0+i,y,z0+32,19);Sb(x0,y,z0+i,19);Sb(x0+32,y,z0+i,19)}
 for(let i=0;i<33;i+=2){Sb(x0+i,hb+8,z0,19);Sb(x0+i,hb+8,z0+32,19);Sb(x0,hb+8,z0+i,19);Sb(x0+32,hb+8,z0+i,19)}
 for(const [cx,cz] of [[0,0],[28,0],[0,28],[28,28]]){const tx=x0+cx,tz=z0+cz;
  for(let y=hb+1;y<=hb+13;y++)for(let x=tx;x<tx+5;x++)for(let z=tz;z<tz+5;z++){if(x===tx||x===tx+4||z===tz||z===tz+4)Sb(x,y,z,12)}
  fillBox(tx+1,hb+14,tz+1,tx+3,hb+14,tz+3,11);
  for(let i=0;i<5;i+=2){Sb(tx+i,hb+14,tz,12);Sb(tx+i,hb+14,tz+4,12);Sb(tx,hb+14,tz+i,12);Sb(tx+4,hb+14,tz+i,12)}
  Sb(tx+2,hb+6,tz,22);Sb(tx+2,hb+6,tz+4,22);Sb(tx,hb+6,tz+2,22);Sb(tx+4,hb+6,tz+2,22);
  Sb(tx+2,hb+15,tz+2,13)}
 fillBox(x0+14,hb+1,z0+32,x0+18,hb+5,z0+32,0);
 for(let x=x0+14;x<=x0+18;x++)Sb(x,hb+6,z0+32,23);
 Sb(x0+13,hb+1,z0+33,13);Sb(x0+19,hb+1,z0+33,13);
 for(let z=z0+33;z<z0+36;z++)for(let x=x0+15;x<=x0+17;x++)if(inb(x,hb,z))Sb(x,hb,z,12);
 // keep
 const kx=x0+10,kz=z0+10;
 for(let y=hb+1;y<=hb+16;y++)for(let x=kx;x<kx+13;x++)for(let z=kz;z<kz+13;z++){if(x===kx||x===kx+12||z===kz||z===kz+12)Sb(x,y,z,y%5===0&&y<hb+15?20:19)}
 fillBox(kx,hb+17,kz,kx+12,hb+17,kz+12,19);
 for(let i=0;i<13;i+=2){Sb(kx+i,hb+18,kz,19);Sb(kx+i,hb+18,kz+12,19);Sb(kx,hb+18,kz+i,19);Sb(kx+12,hb+18,kz+i,19)}
 for(const y of [hb+4,hb+5,hb+11,hb+12])for(const o of [3,6,9]){Sb(kx+o,y,kz,22);Sb(kx+o,y,kz+12,22);Sb(kx,y,kz+o,22);Sb(kx+12,y,kz+o,22)}
 fillBox(kx+5,hb+1,kz+12,kx+7,hb+3,kz+12,0);
 fillBox(kx+1,hb,kz+1,kx+11,hb,kz+11,11);
 for(let i=0;i<8;i++){for(let y=hb+1;y<=hb+1+i;y++)Sb(kx+1,y,kz+1+i,11)}
 fillBox(kx+1,hb+9,kz+9,kx+11,hb+9,kz+11,11);
 fillBox(kx+2,hb+9,kz+1,kx+11,hb+9,kz+8,0);
 fillBox(kx+2,hb+9,kz+1,kx+11,hb+9,kz+5,11);
 Sb(kx+6,hb+10,kz+10,24);Sb(kx+5,hb+10,kz+10,13);Sb(kx+7,hb+10,kz+10,13);
 Sb(kx+10,hb+10,kz+10,15);structChests.push([kx+10,hb+10,kz+10,[16,17,18,24,24,26,26,20,21]]);
 Sb(kx+6,hb+8,kz+6,13);
 Sb(kx+10,hb+1,kz+2,15);structChests.push([kx+10,hb+1,kz+2,[24,20,20,19,19,22,23,26,0]]);
 Sb(kx+6,hb+14,kz+6,13);
 for(let i=1;i<=3;i++){fillBox(kx+3,hb+3+i,kz+1,kx+3,hb+3+i,kz+1,9)}
 // patio
 for(let z=z0+3;z<z0+30;z+=6){Sb(x0+4,hb+1,z,13);Sb(x0+28,hb+1,z,13)}
 Sb(x0+16,hb+1,z0+6,13);
 for(const [a,b] of [[7,8],[24,8],[7,24],[24,24]]){fillBox(x0+a,hb+1,z0+b,x0+a+1,hb+3,z0+b+1,23)}
 for(let z=z0+33;z>z0+22;z--)Sb(x0+16,hb,z-1,12)
}
function wPyramid(x0,z0,hb){
 flat(x0,z0,35,35,hb,1);
 for(let k=0;k<=17;k++)fillBox(x0+k,hb+1+k,z0+k,x0+34-k,hb+1+k,z0+34-k,7);
 for(let k=0;k<=17;k+=3){for(let i=k;i<=34-k;i++){Sb(x0+i,hb+1+k,z0+k,21);Sb(x0+i,hb+1+k,z0+34-k,21);Sb(x0+k,hb+1+k,z0+i,21);Sb(x0+34-k,hb+1+k,z0+i,21)}}
 for(let k=15;k<=17;k++)fillBox(x0+k,hb+1+k,z0+k,x0+34-k,hb+1+k,z0+34-k,24);
 Sb(x0+17,hb+19,z0+17,13);
 fillBox(x0+14,hb+1,z0+14,x0+20,hb+5,z0+20,0);
 fillBox(x0+16,hb+1,z0+21,x0+18,hb+3,z0+34,0);
 fillBox(x0+14,hb,z0+14,x0+20,hb,z0+20,20);
 for(const [a,b] of [[14,14],[20,14],[14,20],[20,20]]){fillBox(x0+a,hb+1,z0+b,x0+a,hb+4,z0+b,24);Sb(x0+a,hb+5,z0+b,13)}
 Sb(x0+17,hb+1,z0+17,24);Sb(x0+17,hb+2,z0+17,15);structChests.push([x0+17,hb+2,z0+17,[16,17,18,24,24,24,26,20,0]]);
 for(const [a,b] of [[-1,-1],[35,-1],[-1,35],[35,35]]){if(inb(x0+a,hb+1,z0+b)){fillBox(x0+a,hb+1,z0+b,x0+a,hb+9,z0+b,20);Sb(x0+a,hb+10,z0+b,13)}}
}
function wLighthouse(x0,z0,hb){
 flat(x0,z0,11,11,hb,1);
 fillBox(x0,hb,z0,x0+10,hb,z0+10,19);
 for(let y=1;y<=26;y++){const m=Math.min(3,Math.floor(y/9));const a=x0+2+m,b=x0+8-m,c=z0+2+m,e=z0+8-m;for(let x=a;x<=b;x++)for(let z=c;z<=e;z++){if(x===a||x===b||z===c||z===e)Sb(x,hb+y,z,(y%4<2)?20:23)}}
 fillBox(x0+3,hb+27,z0+3,x0+7,hb+27,z0+7,19);
 for(let x=x0+3;x<=x0+7;x++)for(let z=z0+3;z<=z0+7;z++){if(x===x0+3||x===x0+7||z===z0+3||z===z0+7)fillBox(x,hb+28,z,x,hb+30,z,x%2==z%2?13:22)}
 fillBox(x0+4,hb+31,z0+4,x0+6,hb+31,z0+6,19);Sb(x0+5,hb+32,z0+5,13);Sb(x0+5,hb+33,z0+5,24);
 fillBox(x0+4,hb+1,z0+8,x0+6,hb+2,z0+8,0);
 const RING=[[5,6],[4,6],[4,5],[4,4],[5,4],[6,4],[6,5],[6,6]];
 for(let i=0;i<15;i++){const c=RING[i%8];Sb(x0+c[0],hb+1+i,z0+c[1],11)}
 fillBox(x0+5,hb+1,z0+5,x0+5,hb+16,z0+5,11);
}
function wArch(x0,z0,hb){
 flat(x0,z0,21,9,hb,1);
 for(const px of [0,16]){fillBox(x0+px,hb+1,z0+2,x0+px+4,hb+17,z0+6,20);fillBox(x0+px+1,hb+1,z0+3,x0+px+3,hb+14,z0+5,0)}
 fillBox(x0+5,hb+14,z0+2,x0+15,hb+19,z0+6,20);
 fillBox(x0+6,hb+14,z0+3,x0+14,hb+15,z0+5,0);
 for(let i=0;i<=20;i+=2){Sb(x0+i,hb+20,z0+2,19);Sb(x0+i,hb+20,z0+6,19)}
 for(let x=x0;x<=x0+20;x++)Sb(x,hb+18,z0+2,24);
 fillBox(x0+4,hb+6,z0+3,x0+16,hb+13,z0+5,0);
 fillBox(x0+5,hb+1,z0+3,x0+15,hb+13,z0+5,0);
 for(let x=x0+6;x<=x0+14;x++){const t=Math.abs(x-(x0+10));const hgt=hb+14-(t>=4?3:t>=3?2:t>=2?1:0)-0;for(let y=hb+1;y<=hb+11;y++)Sb(x,y,z0+3,0)}
 for(let z=z0+3;z<=z0+5;z++)for(let x=x0+5;x<=x0+15;x++)Sb(x,hb,z,12);
 Sb(x0+10,hb+21,z0+4,13);
}
function wColossus(x0,z0,hb){
 flat(x0,z0,15,15,hb,1);
 fillBox(x0,hb,z0,x0+14,hb,z0+14,19);
 fillBox(x0+2,hb+1,z0+2,x0+12,hb+3,z0+12,20);
 fillBox(x0+4,hb+4,z0+4,x0+10,hb+5,z0+10,20);
 for(const px of [5,9]){fillBox(x0+px,hb+6,z0+6,x0+px+1,hb+16,z0+8,19)}
 fillBox(x0+5,hb+17,z0+5,x0+10,hb+25,z0+9,20);
 fillBox(x0+4,hb+21,z0+6,x0+4,hb+27,z0+8,20);fillBox(x0+11,hb+21,z0+6,x0+11,hb+25,z0+8,20);
 fillBox(x0+6,hb+26,z0+6,x0+9,hb+31,z0+8,24);
 fillBox(x0+4,hb+27,z0+7,x0+4,hb+31,z0+7,24);Sb(x0+4,hb+32,z0+7,13);Sb(x0+4,hb+33,z0+7,24);
 Sb(x0+7,hb+30,z0+9,26);Sb(x0+8,hb+30,z0+9,26);
 fillBox(x0+7,hb+1,z0+12,x0+7,hb+2,z0+12,0);
 Sb(x0+1,hb+1,z0+1,13);Sb(x0+13,hb+1,z0+13,13);Sb(x0+1,hb+1,z0+13,13);Sb(x0+13,hb+1,z0+1,13);
}
function genStructures(){
 if(window.MUNDOS&&MUNDOS.yaGeneradoEn(WORLD))return;
 if(WORLD==='plano'){spawnC=[80,80];return}
 const rng=mulberry(31337);const placed=[];
 const free=(x,z,r)=>placed.every(p=>Math.hypot(p[0]-x,p[1]-z)>p[2]+r);

 const siteT=(x0,z0,w,d,tol)=>{let mx=0,mn=99;for(let x=x0-1;x<x0+w+1;x++)for(let z=z0-1;z<z0+d+1;z++){if(x<3||z<3||x>=SX-3||z>=SZ-3)return null;const h=heightMap[z*SX+x];if(h<=SEA+2||h>27)return null;mx=Math.max(mx,h);mn=Math.min(mn,h)}return mx-mn<=tol?[mx,mn]:null};
 const best=(w,d,tol,gap)=>{let b=null;for(let t=0;t<2500;t++){const x0=6+Math.floor(rng()*(SX-w-12)),z0=6+Math.floor(rng()*(SZ-d-12));if(!free(x0+w/2,z0+d/2,gap))continue;const r=siteT(x0,z0,w,d,tol);if(r){const sc=r[0]-r[1];if(!b||sc<b.sc)b={x0,z0,r,sc}}}return b};
 let vc=null,plan=null;
 for(let t=0;t<400&&!vc;t++){const wide=t>150?14:0;const cx=40-wide+Math.floor(rng()*(17+2*wide)),cz=40-wide+Math.floor(rng()*(17+2*wide));
  if(!siteOk(cx-2,cz-2,5,5,1)||!free(cx,cz,26))continue;
  const pl=[];for(let k=0;k<6;k++){const a=k*1.0472+0.3,R=12+(k%2)*2;const w=k%2?7:5,d=k%3?5:7;const x0=Math.round(cx+Math.cos(a)*R-w/2),z0=Math.round(cz+Math.sin(a)*R-d/2);const r=siteOk(x0,z0,w,d,1);if(r)pl.push([x0,z0,w,d,baseOf(r)])}
  if(pl.length>=4){vc=[cx,cz];plan=pl}}

 if(vc){spawnC=vc.slice();wonders.push(['Aldea',vc[0],vc[1]]);const r=siteOk(vc[0]-2,vc[1]-2,5,5,1);const wb=baseOf(r);well(vc[0],vc[1],wb);placed.push([vc[0],vc[1],18]);
  const doors=[];for(const h of plan){doors.push(house(h[0],h[1],h[2],h[3],h[4],vc[0],vc[1]))}
  for(const dr of doors)pathTo(dr[0],dr[1],vc[0],vc[1]);
  const ta=2.2,TR=22,tx=Math.round(vc[0]+Math.cos(ta)*TR-2),tz=Math.round(vc[1]+Math.sin(ta)*TR-2);const tr=siteOk(tx,tz,5,5,1);if(tr){tower(tx,tz,baseOf(tr));placed.push([tx+2,tz+2,6])}}
 {const b=best(33,33,11,14);if(b){castle(b.x0,b.z0,baseOf(b.r));placed.push([b.x0+16,b.z0+16,22]);wonders.push(['Castillo',b.x0+16,b.z0+16])}}
 const WON=[['Gran Pirámide',35,wPyramid],['Faro de Alejandría',11,wLighthouse],['Gran Arco',21,wArch],['Coloso',15,wColossus]];
 for(const [nm,sz,fn] of WON){const b=best(sz,sz,sz>30?14:9,sz*0.35+2);if(b){fn(b.x0,b.z0,baseOf(b.r));placed.push([b.x0+sz/2,b.z0+sz/2,sz*0.6]);wonders.push([nm,Math.floor(b.x0+sz/2),Math.floor(b.z0+sz/2)])}}
 for(let n=0;n<3;n++)for(let t=0;t<300;t++){const x0=6+Math.floor(rng()*(SX-20)),z0=6+Math.floor(rng()*(SZ-20));if(!free(x0+6,z0+6,12))continue;const r=siteOk(x0,z0,13,13,1);if(r){temple(x0,z0,baseOf(r));placed.push([x0+6,z0+6,12]);break}}
 for(let n=0;n<2;n++)for(let t=0;t<300;t++){const x0=6+Math.floor(rng()*(SX-14)),z0=6+Math.floor(rng()*(SZ-14));if(!free(x0+2,z0+2,8))continue;const r=siteOk(x0,z0,5,5,1);if(r){tower(x0,z0,baseOf(r));placed.push([x0+2,z0+2,8]);break}}
 for(let n=0;n<3;n++)for(let t=0;t<300;t++){const x0=6+Math.floor(rng()*(SX-16)),z0=6+Math.floor(rng()*(SZ-16));if(!free(x0+3,z0+3,8))continue;const w=5+2*(n%2),d=5;const r=siteOk(x0,z0,w,d,1);if(r){house(x0,z0,w,d,baseOf(r),x0+w/2,z0+d+4);placed.push([x0+3,z0+3,8]);break}}
}
genStructures();
if(window.MUNDOS&&MUNDOS.spawn&&MUNDOS.spawn[WORLD])spawnC=MUNDOS.spawn[WORLD].slice();
// deja libre el paso de cada puerta: si hay muro pegado por dentro o por fuera, se quita
function fixDoorways(){
 for(let y=1;y<SY-1;y++)for(let x=1;x<SX-1;x++)for(let z=1;z<SZ-1;z++){
  const t=world[idx(x,y,z)];if(t!==30&&t!==31)continue;
  const xw=isSolidT(world[idx(x-1,y,z)])&&isSolidT(world[idx(x+1,y,z)]);
  const zw=isSolidT(world[idx(x,y,z-1)])&&isSolidT(world[idx(x,y,z+1)]);
  if(xw&&!zw){for(const dz of[-1,1])for(const dy of[0,1]){const yy=y+dy;if(yy<SY&&isSolidT(world[idx(x,yy,z+dz)]))world[idx(x,yy,z+dz)]=0}}
  else if(zw&&!xw){for(const dx of[-1,1])for(const dy of[0,1]){const yy=y+dy;if(yy<SY&&isSolidT(world[idx(x+dx,yy,z)]))world[idx(x+dx,yy,z)]=0}}
 }
}
try{fixDoorways()}catch(e){}

// ================= Three =================
const renderer=new THREE.WebGLRenderer({canvas:$('gl'),antialias:false});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
const scene=new THREE.Scene();
const skyCol=new THREE.Color(0x79b8ff);
scene.background=skyCol;
scene.fog=new THREE.Fog(0x79b8ff,40,115);
const camera=new THREE.PerspectiveCamera(75,1,0.05,300);
camera.rotation.order='YXZ';scene.add(camera);
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
addEventListener('resize',resize);resize();

const uLight={value:1};
function litMat(m){m.onBeforeCompile=sh=>{sh.uniforms.uLight=uLight;
 sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float bl;varying float vBl;').replace('#include <begin_vertex>','#include <begin_vertex>\nvBl=bl;');
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vBl;uniform float uLight;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=uLight+(1.0-uLight)*vBl;')};return m}
const matO=litMat(new THREE.MeshBasicMaterial({map:atlasTex,vertexColors:true,alphaTest:0.5}));
const matW=litMat(new THREE.MeshBasicMaterial({map:atlasTex,vertexColors:true,transparent:true,opacity:0.62,depthWrite:false}));
const chunks=[];const NCX=SX/CH,NCZ=SZ/CH;const dirty=new Set();let builtN=0,dropN=0,streamT=0;
function streamTick(dt){
 streamT-=dt;if(streamT>0)return;streamT=0.5;
 const pcx=Math.floor(camera.position.x/CH),pcz=Math.floor(camera.position.z/CH);const R=7;
 for(let a=pcx-R;a<=pcx+R;a++)for(let b=pcz-R;b<=pcz+R;b++){if(a<0||b<0||a>=NCX||b>=NCZ)continue;const ch=chunks[b*NCX+a];if(!ch.mo&&!ch.mw)dirty.add(b*NCX+a)}
 for(let ci=0;ci<chunks.length;ci++){const ch=chunks[ci];
  if(Math.abs(ch.cx-pcx)>R+2||Math.abs(ch.cz-pcz)>R+2){if(ch.mo||ch.mw){dropMesh(ch.mo);dropMesh(ch.mw);ch.mo=null;ch.mw=null;dirty.delete(ci);dropN++}}}
}
for(let cz=0;cz<NCZ;cz++)for(let cx=0;cx<NCX;cx++){chunks.push({cx,cz,mo:null,mw:null});dirty.add(cz*NCX+cx)}
const FACES=[
 {d:[1,0,0],s:.82,v:[[1,0,1],[1,0,0],[1,1,0],[1,1,1]]},
 {d:[-1,0,0],s:.82,v:[[0,0,0],[0,0,1],[0,1,1],[0,1,0]]},
 {d:[0,1,0],s:1,v:[[0,1,1],[1,1,1],[1,1,0],[0,1,0]]},
 {d:[0,-1,0],s:.5,v:[[0,0,0],[1,0,0],[1,0,1],[0,0,1]]},
 {d:[0,0,1],s:.68,v:[[0,0,1],[1,0,1],[1,1,1],[0,1,1]]},
 {d:[0,0,-1],s:.68,v:[[1,0,0],[0,0,0],[0,1,0],[1,1,0]]}
];
const UVc=[[0,0],[1,0],[1,1],[0,1]];
function newBuf(){return{pos:[],col:[],bl:[],uv:[],ind:[],vi:0}}
const lmap=new Uint8Array(SX*SY*SZ);let lightDirty=true;
function computeLight(){lightDirty=false;lmap.fill(0);const q=[];
 for(let i=0;i<world.length;i++){const e=EMIT[world[i]];if(e){lmap[i]=e;q.push(i)}}
 const DX=[1,-1,0,0,0,0],DY=[0,0,1,-1,0,0],DZ=[0,0,0,0,1,-1];
 for(let h=0;h<q.length;h++){const i=q[h],L=lmap[i];if(L<=1)continue;
  const cx0=i%SX,rr=(i-cx0)/SX,cz0=rr%SZ,cy0=(rr-cz0)/SZ;const c=[cx0,cy0,cz0];
  for(let k=0;k<6;k++){const nx=c[0]+DX[k],ny=c[1]+DY[k],nz=c[2]+DZ[k];if(!inb(nx,ny,nz))continue;const j=idx(nx,ny,nz);const tt=world[j];if(tt!==0&&(TYPES[tt]||{}).opaque)continue;if(lmap[j]<L-1){lmap[j]=L-1;q.push(j)}}}
}
function lightAt(x,y,z){return inb(x,y,z)?lmap[idx(x,y,z)]:15}
function mkMesh(b,mat){
 if(!b.vi)return null;const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(b.pos,3));
 g.setAttribute('color',new THREE.Float32BufferAttribute(b.col,3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute(b.uv,2));g.setAttribute('bl',new THREE.Float32BufferAttribute(b.bl,1));
 g.setIndex(b.ind);g.computeBoundingSphere();const m=new THREE.Mesh(g,mat);scene.add(m);return m;
}
function dropMesh(m){if(m){scene.remove(m);m.geometry.dispose()}}
const vchunks=new Map();
function buildChunk(ci){
 if(lightDirty)computeLight();
 let ch;
 if(typeof ci==='string'){ch=vchunks.get(ci);if(!ch){const p=ci.split(',');ch={cx:+p[0],cz:+p[1],mo:null,mw:null};vchunks.set(ci,ch)}}
 else ch=chunks[ci];
 const bo=newBuf(),bw=newBuf();
 const x0=ch.cx*CH,z0=ch.cz*CH;const e=0.002;
 for(let y=0;y<SY;y++)for(let z=z0;z<z0+CH;z++)for(let x=x0;x<x0+CH;x++){
  const t=get(x,y,z);if(!t)continue;const TY=TYPES[t]||{};
  for(let f=0;f<6;f++){
   const F=FACES[f];const nb=get(x+F.d[0],y+F.d[1],z+F.d[2]);
   let draw;
   let aguaEscalon=0;
   if(t===WATER){
    if(nb===0)draw=true;
    else if(nb===WATER&&F.d[1]===0){const ln=aguaNivel(x+F.d[0],y,z);if(ln<aguaNivel(x,y,z)){draw=true;aguaEscalon=aguaAltura(ln)}else draw=false}
    else draw=false;
   }
   else draw=(nb===0)||(!(TYPES[nb]||{}).opaque&&nb!==t);
   if(!draw)continue;
   const B=t===WATER?bw:bo;let ti=TY.tiles[f];
   // puerta de 2 bloques: la mitad de arriba usa su propia textura (sin manija duplicada)
   const u0=(ti%AT)/AT+e,v1=1-Math.floor(ti/AT)/AT-e,u1=u0+1/AT-2*e,v0=v1-1/AT+2*e;
   const blv=EMIT[t]?1:Math.pow(lightAt(x+F.d[0],y+F.d[1],z+F.d[2])/15,1.3);
   const lowTop=t===WATER&&get(x,y+1,z)===0;
   const wTop=t===WATER?aguaAltura(aguaNivel(x,y,z)):1;
   for(let k=0;k<4;k++){
    const v=F.v[k];let vy=v[1];
    if(t===WATER){if(vy===1)vy=wTop;else if(vy===0&&aguaEscalon>0)vy=aguaEscalon}
    B.pos.push(x+v[0],y+vy,z+v[2]);B.col.push(F.s,F.s,F.s);B.bl.push(blv);
    B.uv.push(UVc[k][0]?u1:u0,UVc[k][1]?v1:v0);
   }
   B.ind.push(B.vi,B.vi+1,B.vi+2,B.vi,B.vi+2,B.vi+3);B.vi+=4;
  }
 }
 dropMesh(ch.mo);dropMesh(ch.mw);ch.mo=mkMesh(bo,matO);ch.mw=mkMesh(bw,matW);if(ch.mw)ch.mw.renderOrder=2;
}
function markDirty(x,z){
 const cx=Math.floor(x/CH),cz=Math.floor(z/CH);
 const add=(a,b)=>{if(a>=0&&a<NCX&&b>=0&&b<NCZ)dirty.add(b*NCX+a);else dirty.add(a+','+b)};
 add(cx,cz);if(x%CH===0)add(cx-1,cz);if(x%CH===CH-1)add(cx+1,cz);if(z%CH===0)add(cx,cz-1);if(z%CH===CH-1)add(cx,cz+1);
}
var mapDirty=true;
function setBlock(x,y,z,t){
 if(!inb(x,y,z)){
  if(window.__MI&&__MI.set(x,y,z,t))return true;
  if(WORLD==='plano'&&y>=0&&y<SY&&x>-20000&&x<20160&&z>-20000&&z<20160){ext.set(x+','+y+','+z,t);markDirty(x,z);return true}
  return false}
 const old=world[idx(x,y,z)];world[idx(x,y,z)]=t;markDirty(x,z);mapDirty=true;
 if(t!==WATER)aguaLvl.delete(aguaKey(x,y,z));
 if(t===0&&y<SY-1){try{if(get(x,y+1,z)===WATER&&flowQ.length<400)flowQ.push({x:x,y:y+1,z:z})}catch(e){}}
 const oo=old?!!(TYPES[old]||{}).opaque:false,no=t?!!(TYPES[t]||{}).opaque:false;
 if(EMIT[old]||EMIT[t]||oo!==no){lightDirty=true;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const cx=Math.floor((x+a*15)/CH),cz=Math.floor((z+b*15)/CH);if(cx>=0&&cx<NCX&&cz>=0&&cz<NCZ)dirty.add(cz*NCX+cx)}}
 return true}

// seleccion + grietas
const selBox=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.01,1.01,1.01)),new THREE.LineBasicMaterial({color:0x000000}));
selBox.visible=false;scene.add(selBox);
const crackCv=document.createElement('canvas');crackCv.width=TS*10;crackCv.height=TS;
{const g=crackCv.getContext('2d');const r=mulberry(4242);g.fillStyle='#000';
 const pts=[];for(let i=0;i<10;i++){let x=8,y=8;for(let k=0;k<(i+1)*7;k++){x+=Math.floor(r()*3)-1;y+=Math.floor(r()*3)-1;x=Math.max(0,Math.min(15,x));y=Math.max(0,Math.min(15,y));pts.push([i,x,y])}}
 for(let i=0;i<10;i++){g.globalAlpha=.75;for(const p of pts)if(p[0]<=i)g.fillRect(i*TS+p[1],p[2],1,1);
  // ramas
  for(let b=0;b<4;b++){let x=8,y=8;const dx=[-1,1,0,0][b],dy=[0,0,-1,1][b];for(let k=0;k<(i+1)*1.6;k++){x+=dx;y+=dy+Math.floor(r()*3)-1;if(x<0||x>15||y<0||y>15)break;g.fillRect(i*TS+x,y,1,1)}}}}
const crackTex=new THREE.CanvasTexture(crackCv);crackTex.magFilter=THREE.NearestFilter;crackTex.minFilter=THREE.NearestFilter;crackTex.generateMipmaps=false;crackTex.repeat.set(0.1,1);
const crackMesh=new THREE.Mesh(new THREE.BoxGeometry(1.006,1.006,1.006),new THREE.MeshBasicMaterial({map:crackTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
crackMesh.visible=false;scene.add(crackMesh);

// ================= Cielo: sol, luna, estrellas, nubes =================
const DAY=300;
const sunM=new THREE.Mesh(new THREE.PlaneGeometry(36,36),new THREE.MeshBasicMaterial({color:0xfff2a0,fog:false,depthWrite:false,transparent:true}));
const moonM=new THREE.Mesh(new THREE.PlaneGeometry(26,26),new THREE.MeshBasicMaterial({color:0xe8ecff,fog:false,depthWrite:false,transparent:true}));
scene.add(sunM);scene.add(moonM);
const starGeo=new THREE.BufferGeometry();{const p=[];const r=mulberry(77);for(let i=0;i<260;i++){const a=r()*6.283,b=Math.acos(r()*0.95);p.push(Math.sin(b)*Math.cos(a)*220,Math.cos(b)*220,Math.sin(b)*Math.sin(a)*220)}starGeo.setAttribute('position',new THREE.Float32BufferAttribute(p,3))}
const starMat=new THREE.PointsMaterial({color:0xffffff,size:2.2,sizeAttenuation:false,fog:false,transparent:true,opacity:0,depthWrite:false});
const stars=new THREE.Points(starGeo,starMat);scene.add(stars);
const clouds=[];const cloudMat=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0.88,fog:false,depthWrite:false});
{const r=mulberry(99);for(let i=0;i<16;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(14+r()*22,2.2,9+r()*12),cloudMat);m.position.set(r()*220-60,SY+10+r()*6,r()*220-60);scene.add(m);clouds.push(m)}}
const night=new THREE.Color(0x0b1233),dayC=new THREE.Color(0x79b8ff),dusk=new THREE.Color(0xf08a4b);
if(window.MUNDOS&&MUNDOS.cielo[WORLD]){dayC.set(MUNDOS.cielo[WORLD]);if(MUNDOS.noche[WORLD])night.set(MUNDOS.noche[WORLD])}
let light=1;
function updateSky(dt){
 const ph=((Date.now()/1000)%DAY)/DAY*Math.PI*2;
 const s=Math.sin(ph);const k=Math.max(0,Math.min(1,(s+0.12)/0.45));
 light=0.5+0.5*k;
 skyCol.copy(night).lerp(dayC,k);
 const dk=Math.max(0,1-Math.abs(s)/0.22);if(dk>0)skyCol.lerp(dusk,dk*0.55);
 scene.fog.color.copy(skyCol);
 uLight.value=light;cloudMat.color.setScalar(0.4+0.6*k);
 const cp=camera.position;const sx=Math.cos(ph),sy=s;
 sunM.position.set(cp.x+sx*200,cp.y+sy*200,cp.z+40);sunM.lookAt(cp);
 moonM.position.set(cp.x-sx*200,cp.y-sy*200,cp.z-40);moonM.lookAt(cp);
 stars.position.copy(cp);starMat.opacity=Math.max(0,1-k*1.4);
 for(const c of clouds){c.position.x+=dt*1.6;if(c.position.x>SX+140)c.position.x=-140}
 return k;
}


// ================= Clima =================
let wxSn=0,WX_OVR=null,wxW=null,wxStorm=0,flash=0,thT=8,thPend=-1,rainSnd=0;
const WXN=['auto','clear','rain','storm'];
function wxSlot(){const sl=Math.floor(Date.now()/240000);let h=(sl*2654435761)>>>0;h=((h^(h>>>13))*1274126177)>>>0;const r=(h%1000)/1000;return r<0.5?'clear':r<0.78?'rain':r<0.9?'storm':r<0.96?'snow':'blizzard'}
function wxType(){return WX_OVR||wxSlot()}
const RN=1500,rainGeo=new THREE.BufferGeometry(),rainPos=new Float32Array(RN*6),rainOff=new Float32Array(RN*3);
{const r=mulberry(5);for(let i=0;i<RN;i++){rainOff[i*3]=r()*28-14;rainOff[i*3+1]=r()*18;rainOff[i*3+2]=r()*28-14}}
rainGeo.setAttribute('position',new THREE.BufferAttribute(rainPos,3));
const rainMat=new THREE.LineBasicMaterial({color:0xb4c8ff,transparent:true,opacity:0.55,fog:false,depthWrite:false});
const rainL=new THREE.LineSegments(rainGeo,rainMat);rainL.frustumCulled=false;rainL.visible=false;scene.add(rainL);
const snowC=new THREE.Color(0xdfe6ee),grayC=new THREE.Color(0x6b7380),darkC=new THREE.Color(0x2b3039);
const FN=1400,flakeGeo=new THREE.BufferGeometry(),flakePos=new Float32Array(FN*3);
flakeGeo.setAttribute('position',new THREE.BufferAttribute(flakePos,3));
const flakes=new THREE.Points(flakeGeo,new THREE.PointsMaterial({color:0xffffff,size:3.2,sizeAttenuation:false,transparent:true,opacity:0.9,fog:false,depthWrite:false}));flakes.frustumCulled=false;flakes.visible=false;scene.add(flakes);
let rainT=0;const roofC=new Map();let roofT=0;
const boltGeo=new THREE.BufferGeometry();const boltPos=new Float32Array(12*6);
boltGeo.setAttribute('position',new THREE.BufferAttribute(boltPos,3));
const boltL=new THREE.LineSegments(boltGeo,new THREE.LineBasicMaterial({color:0xf4f8ff,transparent:true,opacity:0.95,fog:false,depthWrite:false}));
boltL.frustumCulled=false;boltL.visible=false;scene.add(boltL);let boltT=0;
function strikeBolt(fx,fz){
 const cp=camera.position;const bx=(fx!==undefined)?Math.floor(fx):Math.floor(cp.x+(Math.random()*30-15)),bz=(fz!==undefined)?Math.floor(fz):Math.floor(cp.z+(Math.random()*30-15));
 const gy=Math.max(2,roofY(bx,bz)||2);const top=Math.max(gy+20,SY-6);let x=bx+0.5,z=bz+0.5,y=top;
 for(let i=0;i<12;i++){const ny=top-(top-gy)*(i+1)/12;const nx=x+(Math.random()*2-1)*1.2,nz=z+(Math.random()*2-1)*1.2;
  boltPos[i*6]=x;boltPos[i*6+1]=y;boltPos[i*6+2]=z;boltPos[i*6+3]=nx;boltPos[i*6+4]=ny;boltPos[i*6+5]=nz;x=nx;y=ny;z=nz}
 boltGeo.attributes.position.needsUpdate=true;boltL.visible=true;boltT=0.3}

function roofY(x,z){const k=(x+32768)*65536+(z+32768);let v=roofC.get(k);if(v!==undefined)return v;v=0;for(let y=SY-1;y>=0;y--){const t=get(x,y,z);if(t&&t!==WATER){v=y+1;break}}roofC.set(k,v);return v}

// charcos y nieve acumulada
const DN=1100;
function mkDecal(color){const g=new THREE.PlaneGeometry(1,1);g.rotateX(-Math.PI/2);const m=new THREE.MeshBasicMaterial({color:color,transparent:true,opacity:0.5,depthWrite:false,fog:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});const im=new THREE.InstancedMesh(g,m,DN);im.count=0;im.frustumCulled=false;scene.add(im);return im}
const puddleIM=mkDecal(0x3d6fb0),snowIM=mkDecal(0xffffff);snowIM.material.opacity=0.95;
let wxWet=0,snowAcc=0,decT=0;const dMat=new THREE.Matrix4(),dQ=new THREE.Quaternion(),dP=new THREE.Vector3(),dS=new THREE.Vector3();
function decalTick(dt,w,st,snowT){
 floodTick(dt);waterSettle(dt);drainTick(dt);
 const rainy=w>0.3&&!snowT;
 if(rainy)wxWet=Math.min(1,wxWet+dt/(st>0.5?25:45));else wxWet=Math.max(0,wxWet-dt/45);
 if(snowT&&w>0.3)snowAcc=Math.min(1,snowAcc+dt/(st>0.5?20:40));else snowAcc=Math.max(0,snowAcc-dt/(w>0.05?200:90));
 decT-=dt;if(decT>0)return;decT=0.5;
 puddleIM.material.opacity=Math.min(0.42,wxWet*0.5);
 const cp=camera.position,cx=Math.floor(cp.x),cz=Math.floor(cp.z);
 let np=0,ns=0;
 if(wxWet>0.04||snowAcc>0.04){
  for(let dx=-18;dx<=18;dx++)for(let dz=-18;dz<=18;dz++){
   const x=cx+dx,z=cz+dz;const ry=roofY(x,z);if(ry<=1)continue;
   const tt=get(x,ry-1,z);if(tt===5||tt===10||tt===0)continue;
   if(get(x,ry,z)===WATER)continue;
   const h=(((x*73856093)^(z*19349663))>>>0)%1000;
   const nat=(tt===1||tt===2||tt===3||tt===6||tt===14||tt===12||tt===19);
   if(wxWet>0.25&&nat&&np<DN&&h<14*Math.min(1,wxWet*1.2)){dP.set(x+.5,ry+0.03,z+.5);const sz=0.45+((h*7)%10)/25;dS.set(sz,1,sz);dMat.compose(dP,dQ,dS);puddleIM.setMatrixAt(np++,dMat)}
   if(snowAcc>0.04&&ns<DN&&h<(900*snowAcc)){dP.set(x+.5,ry+0.04,z+.5);dS.set(1.02,1,1.02);dMat.compose(dP,dQ,dS);snowIM.setMatrixAt(ns++,dMat)}
  }
 }
 puddleIM.count=np;snowIM.count=ns;puddleIM.instanceMatrix.needsUpdate=true;snowIM.instanceMatrix.needsUpdate=true;
}


// gravedad del agua: el agua colocada que queda flotando cae hasta el suelo
let settleT=0;
let aguaQ=[],aguaRing=0,aguaStats={ciclos:0,bloques:0,ms:0,maxMs:0,cola:0,llenado:0};
function aguaEncolar(){
 const px=Math.floor(me.x),pz=Math.floor(me.z);
 for(let i=0;i<6;i++){
  const a=aguaRing*0.9,r=2+((aguaRing*5)%11);
  const x=px+Math.round(Math.cos(a)*r),z=pz+Math.round(Math.sin(a)*r);
  aguaRing++;
  if(x<1||z<1||x>=SX-1||z>=SZ-1)continue;
  aguaQ.push(x+','+z);
 }
 if(aguaQ.length>400)aguaQ.length=400;
}
function waterSettle(dt){
 if(typeof amHost!=='function'||!amHost())return;
 settleT-=dt;if(settleT>0)return;settleT=0.6;
 const t0=performance.now();let n=0;
 for(const [k,t] of edMap){
  if(n>=8||performance.now()-t0>1)break;
  if(t!==WATER)continue;
  const q=k.split(',');const x=+q[0],y=+q[1],z=+q[2];
  if(y<=1||get(x,y-1,z)!==0)continue;
  let near=false;for(const p of livePlayers()){if(Math.abs(p.x-x)<48&&Math.abs(p.z-z)<48){near=true;break}}
  if(!near)continue;
  setBlock(x,y,z,0);pub(PFX+'/b/'+x+'/'+y+'/'+z,'0',true);
  setWaterAt(x,y-1,z);
  n++;
 }
 aguaEncolar();
 while(aguaQ.length&&n<8&&(performance.now()-t0)<2){
  const k=aguaQ.shift();const q=k.split(',');const x=+q[0],z=+q[1];
  for(let y=SY-3;y>1;y--){
   if(get(x,y,z)!==WATER)continue;
   if(get(x,y-1,z)===0){setBlock(x,y,z,0);pub(PFX+'/b/'+x+'/'+y+'/'+z,'0',true);setWaterAt(x,y-1,z);n++}
   break
  }
 }
 const ms=performance.now()-t0;
 aguaStats.ciclos++;aguaStats.bloques+=n;aguaStats.ms+=ms;aguaStats.cola=aguaQ.length;
 if(ms>aguaStats.maxMs)aguaStats.maxMs=ms;
}
// inundación real: el host coloca agua que fluye (compartida por MQTT) y se retira al secar
let floodF=0,floodOn=false,floodT=0;const floodCells=new Set();
const FLOODMAX=260;
const NATB=new Set([1,2,3,6,14]);
function setWaterR(x,y,z){setWaterAt(x,y,z);floodCells.add(x+','+y+','+z)}
function floodFlow(x,y,z){flowQ.push({x:x,y:y,z:z,d:0,b:{n:45}})}
function floodTick(dt){
 const st=wxStorm;
 if((st>0.5&&wxWet>0.55)||wxWet>0.94)floodF=Math.min(1,floodF+dt/25);
 else floodF=Math.max(0,floodF-dt/20);
 if(floodF>0.05)floodOn=true;
 if(false&&floodF>0.25&&typeof amHost==='function'&&amHost()){ // desactivado: la lluvia no pone bloques de agua
  floodT-=dt;
  if(floodT<=0){floodT=4;
   if(floodCells.size<FLOODMAX){
    const cx=Math.floor(me.x),cz=Math.floor(me.z);let placed=0;
    for(let tries=0;tries<60&&placed<3;tries++){
     const x=cx+((Math.random()*52)|0)-26,z=cz+((Math.random()*52)|0)-26;
     if(x<2||z<2||x>=SX-2||z>=SZ-2)continue;
     const ry=roofY(x,z);if(ry<=1)continue;
     let yw=ry;while(yw<SY-2&&get(x,yw,z)===WATER)yw++;
     if(yw>ry){
      // lluvia no sube el nivel de lagos/mar (Minecraft): nunca colocar sobre columna de agua
     }else{
      let low=0,mxh=0;
      for(const dd of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const g2=roofY(x+dd[0],z+dd[1]);if(g2>ry)low++;if(g2>mxh)mxh=g2}
      if(low>=3&&mxh-ry<=3&&st>0.5&&get(x,ry,z)===0&&NATB.has(get(x,ry-1,z))){
       // Minecraft: el agua rellena la depresión nivelada, sin huecos ni bloques colgados
       setWaterR(x,ry,z);
       let filled=1;const fq=[[x,z]],fseen=new Set([x+','+z]);
       while(fq.length&&filled<24){const fp=fq.shift();
        for(const dd of [[1,0],[-1,0],[0,1],[0,-1]]){const fx=fp[0]+dd[0],fz=fp[1]+dd[1],fk=fx+','+fz;
         if(fseen.has(fk)||filled>=24)continue;fseen.add(fk);
         if(!inb(fx,ry,fz)||get(fx,ry,fz)!==0)continue;
         const fbl=get(fx,ry-1,fz);if(fbl===0||fbl===WATER)continue;
         setWaterR(fx,ry,fz);filled++;fq.push([fx,fz])}}
       floodFlow(x,ry,z);placed++}
     }
    }
   }
  }
 }
 if(floodOn&&floodF<=0.02){
  let n=0;
  for(const k of floodCells){const p=k.split(',');const x=+p[0],y=+p[1],z=+p[2];
   if(get(x,y,z)===WATER){setBlock(x,y,z,0);pub(PFX+'/b/'+x+'/'+y+'/'+z,'0',true)}
   floodCells.delete(k);if(++n>=14)break}
  if(!floodCells.size)floodOn=false;
 }
}
let rainSrc=null,rainG=null,rainF=null;
function rainAudio(w,under,st,snow){const a=actxA;if(!a||!noiseBuf)return;
 if(!rainSrc){rainSrc=a.createBufferSource();rainSrc.buffer=noiseBuf;rainSrc.loop=true;rainF=a.createBiquadFilter();rainF.type='bandpass';rainF.frequency.value=2800;rainF.Q.value=.35;rainG=a.createGain();rainG.gain.value=0;rainSrc.connect(rainF);rainF.connect(rainG);rainG.connect(a.destination);rainSrc.start()}
 const tgt=(w>0.05?0.04+0.05*w+0.05*st:0)*(under?0.35:1);rainG.gain.setTargetAtTime(tgt,a.currentTime,0.4);rainF.frequency.setTargetAtTime(snow?(st>0.5?500:900):(under?1200:2800),a.currentTime,0.3)}
function weatherTick(dt,k){
 const t=wxType();const tg=t==='clear'?0:1;const ts=(t==='storm'||t==='blizzard')?1:0;const snowT=(t==='snow'||t==='blizzard');wxSn+=((snowT?1:0)-wxSn)*Math.min(1,dt*0.3);
 if(wxW===null){wxW=tg;wxStorm=ts}
 wxW+=(tg-wxW)*Math.min(1,dt*0.25);wxStorm+=(ts-wxStorm)*Math.min(1,dt*0.25);
 const w=wxW,st=wxStorm;
 if(w>0.02){
  const gc=grayC.clone().lerp(darkC,st*0.7*(1-wxSn)).lerp(snowC,wxSn*0.8).multiplyScalar(0.35+0.65*k);
  skyCol.lerp(gc,Math.min(1,w*0.85));scene.fog.color.copy(skyCol);
  scene.fog.near=40-w*30;scene.fog.far=115-w*50-st*15-wxSn*(st>0.5?15:0);
  light=Math.max(0.35,light*(1-0.3*w-0.15*st));
  cloudMat.color.lerp(gc,w*0.8);cloudMat.opacity=0.88+0.1*w;
 }else{scene.fog.near=40;scene.fog.far=115;cloudMat.opacity=0.88}
 if(t==='storm'&&st>0.5){thT-=dt;if(thT<=0){thT=5+Math.random()*10;flash=1;thPend=0.3+Math.random()*2.7;strikeBolt()}}
 if(boltT>0){boltT-=dt;if(boltT<=0)boltL.visible=false}
 if(thPend>=0){thPend-=dt;if(thPend<0){noise(70,.5,3.5,.55,'lowpass',.6);noise(160,.5,2.5,.3,'lowpass',.5);noise(1800,.8,.3,.12,'bandpass',.4)}}
 if(flash>0){flash=Math.max(0,flash-dt*3.5);skyCol.lerp(new THREE.Color(0xe8eeff),flash*0.8);scene.fog.color.copy(skyCol);light=Math.min(1,light+flash*0.6)}
 uLight.value=light;
 decalTick(dt,w,st,snowT);
 {const cp0=camera.position;rainAudio(snowT?w*0.5:w,roofY(Math.floor(cp0.x),Math.floor(cp0.z))>cp0.y+1,st,snowT)}
 rainL.visible=w>0.15&&!snowT;flakes.visible=w>0.15&&snowT;
 if(flakes.visible){
  rainT+=dt;roofT-=dt;if(roofT<=0){roofT=1;roofC.clear()}const cp=camera.position;const bz=st>0.5;const fall=bz?7:2.6;const wind=bz?9:0;
  for(let i=0;i<FN;i++){const o=i%RN*3;const y=((rainOff[o+1]*1.0+ (i/RN|0)*5.3 - rainT*fall)%18+18)%18;const sw=Math.sin(rainT*1.3+i)*0.8;
   const x=cp.x+rainOff[o]+sw+((rainT*wind+i*0.37)%28)-14*(bz?1:0)*0+0,z=cp.z+rainOff[o+2]+(bz?0:Math.cos(rainT+i)*0.6),yy=cp.y-6+y;
   if(yy<roofY(Math.floor(x),Math.floor(z))){flakePos[i*3]=flakePos[i*3+1]=flakePos[i*3+2]=0;continue}
   flakePos[i*3]=bz?cp.x-14+((rainOff[o]+14+rainT*wind)%28):x;flakePos[i*3+1]=yy;flakePos[i*3+2]=z}
  flakeGeo.attributes.position.needsUpdate=true}
 if(rainL.visible){
  rainT+=dt;roofT-=dt;if(roofT<=0){roofT=1;roofC.clear()}const cp=camera.position;const sp=st>0.5?30:22;const dens=Math.floor(RN*Math.min(1,w*(0.6+0.4*st)));
  for(let i=0;i<RN;i++){const o=i*3,p=i*6;
   if(i>=dens){for(let j=0;j<6;j++)rainPos[p+j]=0;continue}
   const y=((rainOff[o+1]-rainT*sp)%18+18)%18;
   const x=cp.x+rainOff[o]+(st>0.5?y*0.08:0),z=cp.z+rainOff[o+2],yy=cp.y-6+y;
   if(yy-0.9<roofY(Math.floor(x),Math.floor(z))){for(let j=0;j<6;j++)rainPos[p+j]=0;continue}
   rainPos[p]=x;rainPos[p+1]=yy;rainPos[p+2]=z;rainPos[p+3]=x+(st>0.5?0.1:0.03);rainPos[p+4]=yy-0.9;rainPos[p+5]=z}
  rainGeo.attributes.position.needsUpdate=true;
  
 }
}
function setWeather(v){WX_OVR=(v==='auto'||!v)?null:v;refreshSet();showTip('Clima: '+({auto:'automático',clear:'despejado',rain:'lluvia',storm:'tormenta',snow:'nieve',blizzard:'ventisca'}[v||'auto']))}

// ================= Audio =================
let actxA=null,noiseBuf=null;
function audio(){if(actxA)return actxA;try{actxA=new (window.AudioContext||window.webkitAudioContext)();
 noiseBuf=actxA.createBuffer(1,actxA.sampleRate*0.5,actxA.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){}return actxA}
function resumeAudio(){const a=audio();if(a&&a.state==='suspended')a.resume()}
function noise(freq,q,dur,vol,type,sweep){
 const a=audio();if(!a||vol<=0.002)return;
 const s=a.createBufferSource();s.buffer=noiseBuf;const f=a.createBiquadFilter();f.type=type||'bandpass';f.frequency.value=freq;f.Q.value=q||1;
 if(sweep)f.frequency.exponentialRampToValueAtTime(Math.max(60,freq*sweep),a.currentTime+dur);
 const g=a.createGain();g.gain.setValueAtTime(vol,a.currentTime);g.gain.exponentialRampToValueAtTime(0.001,a.currentTime+dur);
 s.connect(f);f.connect(g);g.connect(a.destination);s.start();s.stop(a.currentTime+dur+0.02);
}
function tone(f,dur,vol,slide){const a=audio();if(!a||vol<=0.002)return;const o=a.createOscillator(),g=a.createGain();o.type='triangle';o.frequency.setValueAtTime(f,a.currentTime);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(40,f*slide),a.currentTime+dur);g.gain.setValueAtTime(vol,a.currentTime);g.gain.exponentialRampToValueAtTime(0.001,a.currentTime+dur);o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+dur)}
const SND={dirt:[420,.8],stone:[900,1.2],wood:[260,1.4]};
function sBreak(t,v){const s=SND[TYPES[t]?(TYPES[t]||{}).snd:'dirt'];noise(s[0],s[1],.22,.5*v);tone(s[0]/3,.12,.25*v,.5)}
function sPlace(t,v){const s=SND[TYPES[t]?(TYPES[t]||{}).snd:'dirt'];noise(s[0]*.7,s[1],.1,.35*v);tone(s[0]/2.5,.09,.3*v,.6)}
function sStep(v){noise(300+Math.random()*120,.8,.07,.16*v,'lowpass')}
function sSplash(v){noise(2200,.6,.35,.3*v,'highpass')}
function sBreakTick(t){const s=SND[TYPES[t]?(TYPES[t]||{}).snd:'dirt'];noise(s[0],s[1],.06,.18)}
function distVol(x,y,z){const d=Math.hypot(x+.5-me.x,y-me.y,z+.5-me.z);return Math.max(0,1-d/28)}

// ================= Particulas =================
const parts=[];const pGeo=new THREE.BoxGeometry(.11,.11,.11);
for(let i=0;i<48;i++){const m=new THREE.Mesh(pGeo,new THREE.MeshBasicMaterial({color:0xffffff}));m.visible=false;scene.add(m);parts.push({m,v:new THREE.Vector3(),t:0,l:0})}
let pCur=0;
function burst(x,y,z,t,n){
 const c=(TYPES[t]||TYPES[2]).avg;
 for(let i=0;i<(n||14);i++){const p=parts[pCur++%parts.length];
  p.m.visible=true;p.m.material.color.setRGB(c[0]*(0.7+Math.random()*.5),c[1]*(0.7+Math.random()*.5),c[2]*(0.7+Math.random()*.5));
  p.m.position.set(x+.15+Math.random()*.7,y+.15+Math.random()*.7,z+.15+Math.random()*.7);
  p.v.set((Math.random()-.5)*4,Math.random()*4+1,(Math.random()-.5)*4);p.t=0;p.l=.5+Math.random()*.5}
}
// ================= DISPARAR: lanzamiento de piedra =================
var PROY=[], PVP=false;
function lanzarProyectil(){
 try{
  var dir=new THREE.Vector3(); camera.getWorldDirection(dir);
  var m=new THREE.Mesh(new THREE.BoxGeometry(.3,.3,.3), new THREE.MeshLambertMaterial({color:0x9a9a9a}));
  m.position.copy(camera.position).addScaledVector(dir,1);
  scene.add(m);
  PROY.push({m:m,v:dir.clone().multiplyScalar(26),t:0});
  showTip('Lanzamiento');
 }catch(e){}
}
function tickProyectiles(dt){
 for(var i=PROY.length-1;i>=0;i--){
  var p=PROY[i]; p.t+=dt; p.v.y-=22*dt;
  var nx=p.m.position.x+p.v.x*dt, ny=p.m.position.y+p.v.y*dt, nz=p.m.position.z+p.v.z*dt;
  var ch=null;
  for(var j=0;j<mobs.length;j++){var b=mobs[j]; if(b.hp<=0)continue;
   var dx=b.x-nx, dy=(b.y+(b.h||1)*0.5)-ny, dz=b.z-nz;
   if(dx*dx+dy*dy+dz*dz<1.0){ch={mob:b};break}}
  if(!ch){var bx=Math.floor(nx),by=Math.floor(ny),bz=Math.floor(nz);
   if(inb(bx,by,bz)&&get(bx,by,bz)!==0){ch={x:bx,y:by,z:bz,t:get(bx,by,bz)}}}
  if(ch){
   if(ch.mob){applyHit(ch.mob,6,p.m.position.x,p.m.position.z)}
   else{var tt=TYPES[ch.t]||{}; if((tt.hard||9)<=0.6)doBreakAt(ch.x,ch.y,ch.z)}
   scene.remove(p.m); PROY.splice(i,1); continue;
  }
  p.m.position.set(nx,ny,nz); p.m.rotation.x+=7*dt; p.m.rotation.y+=5*dt;
  if(p.t>6){scene.remove(p.m);PROY.splice(i,1)}
 }
}
function updateParts(dt){for(const p of parts){if(!p.m.visible)continue;p.t+=dt;if(p.t>p.l){p.m.visible=false;continue}
 p.v.y-=16*dt;p.m.position.addScaledVector(p.v,dt);p.m.scale.setScalar(1-p.t/p.l*0.6)}}

// ================= Jugador local =================
const ADJ=['Veloz','Audaz','Bravo','Alegre','Sabio','Ágil','Feliz','Valiente','Astuto','Genial'];
const ANI=['Zorro','Panda','Tigre','Lobo','Búho','Koala','Gato','Oso','Rana','Pulpo'];
const me={id:(function(){var b='';try{b=localStorage.getItem('mc_pid')||'';if(!b){b=Math.random().toString(36).slice(2,10);localStorage.setItem('mc_pid',b)}}catch(e){b=Math.random().toString(36).slice(2,10)}var s='';try{s=sessionStorage.getItem('mc_pid_t')||'';if(!s){s=Math.random().toString(36).slice(2,3);sessionStorage.setItem('mc_pid_t',s)}}catch(e){s=''}return b+s})(),
 name:ANI[(Math.random()*ANI.length)|0]+' '+ADJ[(Math.random()*ADJ.length)|0],
 hue:Math.floor(Math.random()*360),
 x:0,y:0,z:0,vx:0,vy:0,vz:0,yaw:0,pitch:0,ground:false,fly:false,slot:0,hot:[0,0,0,30,27,1,2,3,4],dur:[0,0,0,0,0,0,0,0,0],k:0,swim:false};
;window.__aplicarBarra=function(){try{const B=(window.MUNDOS&&window.MUNDOS.barra&&window.MUNDOS.barra[WORLD])||null;if(!B){if(window.__barRef!==0){window.__barRef=0;for(let i=0;i<9;i++){me.hot[i]=0;me.dur[i]=0}}return;}if(window.__barRef===B)return;window.__barRef=B;for(let i=0;i<9;i++){const t=B[i]|0;const __esH=!!(t&&TYPES[t]&&(TYPES[t]||{}).tool);me.hot[i]=__esH?0:t;me.dur[i]=(!__esH&&t&&TYPES[t]&&(TYPES[t]||{}).dur)||0}}catch(e){}};
function colTop(x,z){for(let y=SY-2;y>=0;y--){const t=get(x,y,z);if(t!==0&&t!==WATER&&isSolidT(t)&&!(TYPES[t]&&!(TYPES[t]||{}).opaque&&t===5&&false))return y}return -1}
// primer hueco libre de una columna: suelo solido debajo y tres celdas libres encima, con los
// cuatro costados de los pies libres. Devuelve la y del hueco, o -1 si no hay.
function huecoLibreEnColumna(x,z){
 for(let y=Math.max(SEA+1,colTop(x,z)+1);y<SY-4;y++){
  if(get(x,y,z)===0&&get(x,y+1,z)===0&&get(x,y+2,z)===0&&get(x,y+3,z)===0&&
     get(x+1,y,z)===0&&get(x-1,y,z)===0&&get(x,y,z+1)===0&&get(x,y,z-1)===0&&
     isSolidT(get(x,y-1,z)))return y;
 }
 return -1;
}
let ultimoSpawnP=null,ultimoSpawnT=0;
function pickSpawn(){let tries=0,sx,sz,gy=-1;
 // Sam (11 dic): si la zona que se cierra esta activa, no se puede reaparecer fuera del circulo.
 let zn=null;try{const e=window.__mapaFF&&window.__mapaFF.estado?window.__mapaFF.estado():null;const z=e&&e.zona;if(z&&z.radio>0&&z.centro)zn={cx:z.centro.x,cz:z.centro.z,r:z.radio}}catch(e){}
 const enZona=(x,z)=>!zn||Math.hypot(x-zn.cx,z-zn.cz)<=zn.r*0.9;
 do{const R=tries<120?4:(tries<200?12:60);sx=Math.max(3,Math.min(SX-4,Math.floor(spawnC[0]-R+Math.random()*2*R)));sz=Math.max(3,Math.min(SZ-4,Math.floor(spawnC[1]-R+Math.random()*2*R)));tries++;gy=colTop(sx,sz);
  var ok=gy>SEA&&gy<SY-4&&world[idx(sx,gy,sz)]!==5&&get(sx,gy+1,sz)===0&&get(sx,gy+2,sz)===0&&get(sx,gy+3,sz)===0&&get(sx+1,gy+1,sz)===0&&get(sx-1,gy+1,sz)===0&&get(sx,gy+1,sz+1)===0&&get(sx,gy+1,sz-1)===0&&enZona(sx+.5,sz+.5)}while(tries<500&&!ok);
 if(!ok){
  // Sam (11 dic): si los 500 intentos fallan, antes se colocaba al jugador sin comprobar nada
  // y podia aparecer dentro de un tronco. Ahora: 1) primer hueco libre hacia arriba en esa
  // misma columna, 2) columnas mas lejos, 3) si no hay nada, se queda donde estaba.
  // Sam (11 dic, 17:08): ademas el punto se elige AL AZAR entre todos los huecos validos del
  // mismo barrido, para que la reaparicion no caiga siempre en el mismo sitio.
  const cands=[],visto=new Set();
  const mete=(x,z)=>{const y=huecoLibreEnColumna(x,z);if(y<0)return;const k=x+','+y+','+z;if(visto.has(k))return;visto.add(k);cands.push([x,y,z])};
  mete(sx,sz);
  for(let R=8;R<=64;R+=8)for(let a=0;a<16;a++){
   const nx=Math.max(3,Math.min(SX-4,Math.floor(sx+Math.cos(a*0.3927)*R))),nz=Math.max(3,Math.min(SZ-4,Math.floor(sz+Math.sin(a*0.3927)*R)));
   mete(nx,nz);
  }
  const ahora=performance.now();
  if(ultimoSpawnP&&ahora-ultimoSpawnT<1000)return ultimoSpawnP;   // ni a media caida ni dos veces en el mismo segundo
  // Sam (11 dic): si la zona que se cierra esta activa, no se puede reaparecer fuera del circulo,
  // porque la zona lo mata otra vez y el cartel de muerte se vuelve a encender solo.
  let usar=cands;
  if(zn&&cands.length){
   const dentro=cands.filter(c=>enZona(c[0]+.5,c[2]+.5));
   if(dentro.length)usar=dentro;
   else{let best=null,bd=1e9;for(const c of cands){const d=Math.hypot(c[0]+.5-zn.cx,c[2]+.5-zn.cz);if(d<bd){bd=d;best=c}}if(best)usar=[best]}
  }
  if(usar.length){const c=usar[(Math.random()*usar.length)|0];ultimoSpawnP=[c[0]+.5,c[1],c[2]+.5];ultimoSpawnT=ahora;return ultimoSpawnP}
  return[me.x,me.y,me.z];
 }
 return[sx+.5,gy+1,sz+.5]}
{const p=pickSpawn();me.x=p[0];me.y=p[1];me.z=p[2];me.hp=20;me.peak=me.y;me.dead=false}
$('me').textContent='Eres: '+me.name;$('me').style.background='hsl('+me.hue+',60%,35%)';
const keys={};let joy={x:0,y:0};window.__joy=joy;window.__accion={salto:function(on){keys['Space']=on;if(on){jLatchT=performance.now();}},abajo:function(on){keys['_down']=on;if(on)dLatchT=performance.now();},volar:function(){toggleFly()}};window.__accion.disparar=function(){try{lanzarProyectil()}catch(e){}};window.__accion.poner=function(){try{if(typeof doPlace==='function'){doPlace();return true}return false}catch(e){return false}};try{setInterval(function(){try{var e=window.__mapaFF&&window.__mapaFF.estado?window.__mapaFF.estado():null;var z=e&&e.zona;window.__zona=z?{cx:z.centro.x,cz:z.centro.z,r:z.radio,activa:true,fase:z.fase,fuera:!!z.fuera}:{activa:false};}catch(err){window.__zona={activa:false}}},1000)}catch(e){}
const HALF=0.3;let HGT=1.8,EYE=1.62,POST=0;
window.__postura={get:function(){return POST},set:function(v){POST=(v|0);return POST},ciclo:function(){var n=(POST+1)%3;if(n===0&&collides(me.x,me.y,me.z,HALF,1.8)){try{showTip('No cabes de pie aqui')}catch(e){}return POST}POST=n;return POST}};
function solidAt(bx,by,bz){bx=Math.floor(bx);by=Math.floor(by);bz=Math.floor(bz);if(bx<0||bx>=SX||bz<0||bz>=SZ){if(window.__MI&&__MI.hay(bx,bz))return isSolidT(get(bx,by,bz));if(WORLD==='plano'&&by>=0&&by<SY)return isSolidT(get(bx,by,bz));return true}if(by<0)return true;if(by>=SY)return false;return isSolidT(get(bx,by,bz))}
function collides(px,py,pz,half,hgt){
 half=half||HALF;hgt=hgt||HGT;
 for(let y=Math.floor(py+0.001);y<=Math.floor(py+hgt-0.001);y++)
  for(let z=Math.floor(pz-half);z<=Math.floor(pz+half);z++)
   for(let x=Math.floor(px-half);x<=Math.floor(px+half);x++)if(solidAt(x,y,z))return true;
 return false;
}
let stepAcc=0,wasSwim=false,trepC=0,trepFrio=0,agarre=false;
function physics(dt){
 if(me.dead)return;
 let fx=0,fz=0;
 if(keys['KeyW']||keys['ArrowUp'])fz-=1;if(keys['KeyS']||keys['ArrowDown'])fz+=1;
 if(keys['KeyA']||keys['ArrowLeft'])fx-=1;if(keys['KeyD']||keys['ArrowRight'])fx+=1;
 fx+=joy.x;fz+=joy.y;
 const l=Math.hypot(fx,fz);if(l>1){fx/=l;fz/=l}
 const _pt=POST===0?[1.8,1.62]:(POST===1?[1.1,0.78]:[0.6,0.32]);HGT+=(_pt[0]-HGT)*Math.min(1,dt*12);EYE+=(_pt[1]-EYE)*Math.min(1,dt*12);
 const sprint=(keys['ControlLeft']||l>0.93&&Math.hypot(joy.x,joy.y)>0.93)&&!me.swim&&POST===0;
 const feetW=get(Math.floor(me.x),Math.floor(me.y+0.4),Math.floor(me.z))===WATER;
 me.swim=feetW&&!me.fly;
 if(me.swim&&!wasSwim)sSplash(.8);wasSwim=me.swim;
 let sp=me.fly?10:(me.swim?2.6:(POST===2?1.2:(POST===1?2.4:(sprint?6.4:4.8))));
 const s=Math.sin(me.yaw),c=Math.cos(me.yaw);
 me.vx=(fx*c+fz*s)*sp;me.vz=(-fx*s+fz*c)*sp;
 const _tn=performance.now();const jump=(keys['Space']||(_tn-jLatchT<50))&&POST!==2,jumpBuf=jump||(_tn-jLatchT<140),down=keys['ShiftLeft']||keys['KeyQ']||keys['_down']||(_tn-dLatchT<50);
 if(me.fly){me.vy=jump?8:(down?-8:0)}
 else if(me.swim){me.vy-=9*dt;if(me.vy<-3)me.vy=-3;if(jump)me.vy=3.4}
 else{if(jumpBuf&&me.ground){me.vy=8.4;me.ground=false;jLatchT=-1e9}me.vy-=26*dt;if(me.vy<-45)me.vy=-45}
 let nx=me.x+me.vx*dt,chocaX=false;
 if(collides(nx,me.y,me.z,HALF,HGT)){if(me.ground&&!me.fly&&!collides(nx,me.y+HGT-0.79,me.z,HALF,HGT)&&!collides(me.x,me.y+HGT-0.79,me.z,HALF,HGT)){me.y+=1.01}else{nx=me.x;chocaX=true}}
 me.x=nx;
 let nz=me.z+me.vz*dt,chocaZ=false;
 if(collides(me.x,me.y,nz,HALF,HGT)){if(me.ground&&!me.fly&&!collides(me.x,me.y+HGT-0.79,nz,HALF,HGT)){me.y+=1.01}else{nz=me.z;chocaZ=true}}
 me.z=nz;
 let ny=me.y+me.vy*dt;const prevG=me.ground;
 if(!agarre){
 if(collides(me.x,ny,me.z,HALF,HGT)){
  if(me.vy<0){const sy=Math.floor(ny)+1;if(!collides(me.x,sy,me.z))me.y=sy;me.ground=true}
  me.vy=0;
 }else{me.y=ny;me.ground=false}
 }
 // trepada: empuje sostenido 1,5 s contra una pared que se acaba a 4 bloques o menos de los pies
 // (saca de un pozo de 1, 2 o 3 y sube una barda baja; un muro alto NO se escala). Enfriamiento 2 s.
 // Mientras sigue empujando se queda agarrado y no resbala, para que dos trepadas se encadenen.
 let altoPared=0;
 if(chocaX||chocaZ){const ax=Math.floor(me.x+(chocaX?(me.vx>0?0.45:-0.45):0)),az=Math.floor(me.z+(chocaZ?(me.vz>0?0.45:-0.45):0)),y0=Math.floor(me.y+0.001);while(altoPared<9&&solidAt(ax,y0+altoPared,az))altoPared++}
 if((chocaX||chocaZ)&&(fx!==0||fz!==0)&&me.ground&&!me.fly&&!me.swim&&POST===0&&!jump&&altoPared>0&&altoPared<=4){trepC+=dt}else{trepC=0;agarre=false}
 if(trepC>=1.5&&_tn>=trepFrio){trepC=0;if(!collides(me.x,me.y+1,me.z,HALF,HGT)){me.y+=1;me.ground=true;agarre=true;trepFrio=_tn+2000}}
 if(agarre)me.vy=0;
 if(me.fly||me.swim||me.ground&&!prevG===false&&false){}
 if(me.fly||me.swim){me.peak=me.y}
 else if(me.ground){if(!prevG){const dmg=Math.floor(me.peak-me.y-3);if(dmg>0)hurt(dmg*2);}me.peak=me.y}
 else if(me.y>me.peak)me.peak=me.y;
 if(me.fly&&me.ground&&!jump)me.fly=me.fly;
 if(me.y<-10){const p=(window.__MI&&__MI.reaparecer(me))||pickSpawn();me.x=p[0];me.y=p[1];me.z=p[2];me.vx=me.vy=me.vz=0;me.peak=me.y;showTip('Caíste del mundo: de vuelta al inicio')}
 if(WORLD!=='plano'&&!(window.__MI&&__MI.activo)){me.x=Math.max(1.6,Math.min(SX-1.6,me.x));me.z=Math.max(1.6,Math.min(SZ-1.6,me.z))}
 // anillo de chunks virtuales (solo plano): genera terreno nuevo alrededor del jugador y retira el lejano
 if(WORLD==='plano'){
  const pcx=Math.floor(me.x/CH),pcz=Math.floor(me.z/CH);
  for(let b=pcz-5;b<=pcz+5;b++)for(let a=pcx-5;a<=pcx+5;a++){
   if(a>=0&&a<NCX&&b>=0&&b<NCZ)continue;
   const k=a+','+b;if(!vchunks.has(k)){vchunks.set(k,{cx:a,cz:b,mo:null,mw:null});dirty.add(k)}
  }
  for(const [k,ch] of vchunks)if(Math.abs(ch.cx-pcx)>7||Math.abs(ch.cz-pcz)>7){dropMesh(ch.mo);dropMesh(ch.mw);vchunks.delete(k);dirty.delete(k)}
 }
 // anti-atrapamiento: si el jugador queda dentro de bloques sólidos (p.ej. al colocar una construcción), empujarlo al espacio libre más cercano
 if(collides(me.x,me.y,me.z,HALF,HGT)){
  let freed=false;
  for(let r=0.7;r<=9&&!freed;r+=0.45)for(let a=0;a<10;a++){
   const anx=me.x+Math.cos(a*0.6283)*r,anz=me.z+Math.sin(a*0.6283)*r;
   if(!collides(anx,me.y,anz,HALF,HGT)){me.x=anx;me.z=anz;freed=true;break}
  }
  if(!freed)for(let yy=me.y+1;yy<SY-2;yy++){if(!collides(me.x,yy,me.z,HALF,HGT)){me.y=yy;freed=true;break}}
  if(freed){me.vx=me.vz=0;showTip('Te saqué de los bloques')}
 }
 const hs=Math.hypot(me.vx,me.vz);
 if(me.ground&&hs>1&&!me.fly){stepAcc+=hs*dt;if(stepAcc>2.0){stepAcc=0;sStep(1)}}
}
// --- camara: 3 vistas, como Minecraft (tecla F5 o V, y en Ajustes) ---
let camView=0;const CAMD=4.0;let meModel=null;
function buildMeModel(){
 const g=new THREE.Group();
 const B=(w,h,dd,m)=>new THREE.Mesh(new THREE.BoxGeometry(w,h,dd),m);
 const C=c=>new THREE.MeshBasicMaterial({color:c});
 const shirt=new THREE.Color().setHSL(((me.hue||200)%360)/360,.62,.5).getHex();
 const skinC='#e8b98f',hairC='#4a3220',pantsC='#35507a';
 const torso=B(.5,.7,.26,C(shirt));torso.position.y=1.0;g.add(torso);
 const headG=new THREE.Group();headG.position.y=1.35;g.add(headG);
 const sk=C(skinC),hr=C(hairC);
 const faceM=new THREE.MeshBasicMaterial({map:faceTex(skinC,hairC)});
 const head=new THREE.Mesh(new THREE.BoxGeometry(.5,.5,.5),[sk,sk,hr,sk,faceM,hr]);head.position.y=.25;headG.add(head);
 const mkArm=sx=>{const a=new THREE.Group();a.position.set(sx*.35,1.33,0);const b=B(.2,.7,.22,C(shirt));b.position.y=-.3;a.add(b);const h=B(.2,.14,.22,sk);h.position.y=-.66;a.add(h);g.add(a);return a};
 const armL=mkArm(-1),armR=mkArm(1);
 const mkLeg=sx=>{const a=new THREE.Group();a.position.set(sx*.13,.68,0);const b=B(.24,.68,.26,C(pantsC));b.position.y=-.34;a.add(b);g.add(a);return a};
 const legL=mkLeg(-1),legR=mkLeg(1);
 g.userData={headG,armL,armR,legL,legR,ph:0};
 scene.add(g);g.visible=false;return g;
}
function cycleCam(){setCamView((camView+1)%3)}
function setCamView(v){camView=((v|0)%3+3)%3;
 showTip(camView===0?'Cámara: 1RA':(camView===1?'Cámara: 3RA (atrás)':'Cámara: 2DA (atrás, cerca)'));
 try{refreshSet()}catch(e){}}
function setCam(t){
 const bob=(me.ground&&Math.hypot(me.vx,me.vz)>1)?Math.sin(t*0.012)*0.03:0;
 const hy=me.y+EYE+bob;
 if(camView===0){
  camera.position.set(me.x,hy,me.z);camera.rotation.y=me.yaw;camera.rotation.x=me.pitch;
 }else{
  const cp=Math.cos(me.pitch);
  const fx=-Math.sin(me.yaw)*cp,fy=Math.sin(me.pitch),fz=-Math.cos(me.yaw)*cp;
  // Sam (11 dic): las dos terceras personas van DETRAS; no hay vista de frente. La 2DA es la
  // tercera mas cercana (2,8) y algo mas alta que la 3RA, que se queda a 4,0 sin subir.
  const sg=-1;
  const d2=(camView===2)?2.8:CAMD;
  let sube2=(camView===2)?1.0:0;
  let d=(camView===1)?CAMD:d2;
  const libreCam=(dd,uu)=>get(Math.floor(me.x+fx*dd*sg),Math.floor(hy+fy*dd*sg+uu),Math.floor(me.z+fz*dd*sg))===0;
  for(;d>0.7;d-=0.25){if(libreCam(d,sube2))break}
  // Sam (11 dic): en 2DA la camara no se pega al personaje. Si hay terreno detras, se queda
  // a 2,5 como minimo y sube hasta encontrar hueco, en vez de acercarse a la cara.
  if(camView===2&&d<2.5){d=2.5;let k=0;while(!libreCam(d,sube2)&&k<30){sube2+=0.25;k++}}
  camera.position.set(me.x+fx*d*sg,hy+fy*d*sg+sube2,me.z+fz*d*sg);
  camera.lookAt(me.x,me.y+1.35,me.z);
 }
 if(!meModel)meModel=buildMeModel();
 meModel.visible=(camView!==0);
 meModel.position.set(me.x,me.y,me.z);meModel.rotation.y=me.yaw+Math.PI;
 const u=meModel.userData,sp=Math.hypot(me.vx,me.vz);
 u.ph+=sp*0.016*2.0;const sw=Math.sin(u.ph)*Math.min(sp/3.5,1)*0.9;
 u.legL.rotation.x=sw;u.legR.rotation.x=-sw;u.armL.rotation.x=-sw;u.armR.rotation.x=sw;
 meModel.rotation.x=0;u.legL.scale.y=1;u.legR.scale.y=1;
 if(POST===1){meModel.position.y=me.y-0.45;u.legL.scale.y=0.34;u.legR.scale.y=0.34;u.armL.rotation.x=-0.5;u.armR.rotation.x=-0.5;}
 else if(POST===2){meModel.rotation.x=-Math.PI/2;meModel.position.y=me.y+0.15;}
 // Sam (11 dic, 04:02): agacharse y cuerpo a tierra tienen que verse en el cuerpo, no solo en la camara.
 try{
  if(POST===1){meModel.rotation.x=0;meModel.position.y=me.y-0.45;u.legL.scale.y=0.34;u.legR.scale.y=0.34;u.armL.rotation.x=-0.5;u.armR.rotation.x=-0.5;}
  else if(POST===2){meModel.rotation.x=-Math.PI/2;meModel.position.y=me.y+0.15;u.legL.scale.y=1;u.legR.scale.y=1;}
  else{meModel.rotation.x=0;u.legL.scale.y=1;u.legR.scale.y=1;}
 }catch(e){}
 try{hand.visible=(camView===0)}catch(e){}
}
// mano en primera persona
const hand=new THREE.Mesh(new THREE.BoxGeometry(.2,.2,.2),new THREE.MeshBasicMaterial({color:0xffffff}));
camera.add(hand);hand.position.set(.34,-.3,-.55);hand.rotation.set(.2,.6,0);
let swing=0;
function setHand(){const t=me.hot[me.slot];const T2=TYPES[t]||{};if(!T2.avg){if(hand)hand.visible=false;return}if(hand)hand.visible=true;const c=T2.avg;hand.material.color.setRGB(c[0]*light,c[1]*light,c[2]*light)}

// raycast DDA (ignora agua)
let aim=null;
function aimDir(dir){if(aim){dir.set(aim.x/innerWidth*2-1,-(aim.y/innerHeight*2-1),0.5).unproject(camera).sub(camera.position).normalize()}else camera.getWorldDirection(dir)}
function setAim(x,y){aim=x===null?null:{x,y};const c=document.getElementById('cross');if(c){c.style.left=aim?x+'px':'50%';c.style.top=aim?y+'px':'50%'}}
function raycast(maxd){
 // Sam (11 dic): en 3RA y 2DA la camara mira a la cabeza del jugador (lookAt), asi que su
 // direccion no lleva el pitch y no se podia apuntar ni arriba ni abajo. Fuera de 1RA el rayo
 // sale del ojo del jugador y va por yaw/pitch. Si hay mira puesta (setAim), manda la mira.
 let o=camera.position;
 const dir=new THREE.Vector3();
 if(camView!==0&&!aim){
  o=new THREE.Vector3(me.x,me.y+EYE,me.z);
  const _cp=Math.cos(me.pitch);
  dir.set(-Math.sin(me.yaw)*_cp,Math.sin(me.pitch),-Math.cos(me.yaw)*_cp).normalize();
 }else aimDir(dir);
 let x=Math.floor(o.x),y=Math.floor(o.y),z=Math.floor(o.z);
 const sx=Math.sign(dir.x),sy=Math.sign(dir.y),sz=Math.sign(dir.z);
 const tdx=sx?Math.abs(1/dir.x):1e9,tdy=sy?Math.abs(1/dir.y):1e9,tdz=sz?Math.abs(1/dir.z):1e9;
 let tx=sx?((sx>0?x+1-o.x:o.x-x)*tdx):1e9,ty=sy?((sy>0?y+1-o.y:o.y-y)*tdy):1e9,tz=sz?((sz>0?z+1-o.z:o.z-z)*tdz):1e9;
 let px=x,py=y,pz=z,t=0;
 while(t<=maxd){
  if(isTarg(get(x,y,z)))return{x,y,z,px,py,pz};
  px=x;py=y;pz=z;
  if(tx<ty&&tx<tz){x+=sx;t=tx;tx+=tdx}else if(ty<tz){y+=sy;t=ty;ty+=tdy}else{z+=sz;t=tz;tz+=tdz}
 }
 return null;
}

// ================= Red (MQTT publico, sin cuenta) =================
const PFX='mundocubos-sam675805-v3'+(CANAL||(WORLD==='principal'?'':'-'+WORLD));
let client=null,connected=false,connT=0;const peers=new Map();
function netStatus(t,ok){const s=$('status');s.textContent=t;s.style.background=ok?'#1a7f3caa':'#7f1a1aaa'}
const edMap=new Map();
function pub(topic,payload,retain){if(topic.indexOf('/b/')>0){const q=topic.split('/'),tv=parseInt(payload,10);if(!isNaN(tv))edMap.set(q[2]+','+q[3]+','+q[4],tv)}if(client&&connected)client.publish(topic,payload,{qos:0,retain:!!retain})}
function onMsg(topic,buf){
 const p=topic.split('/');
 if(p[1]==='b'){
  const x=+p[2],y=+p[3],z=+p[4];const t=parseInt(buf.toString(),10);
  if(isNaN(t))return;
  if(!inb(x,y,z)){if(window.__MI&&__MI.remoto(x,y,z,t)){edMap.set(x+','+y+','+z,t);return}if(WORLD==='plano'&&y>=0&&y<SY){edMap.set(x+','+y+','+z,t);setBlock(x,y,z,t)}return}
  edMap.set(x+','+y+','+z,t);
  const old=get(x,y,z);
  if(old===t)return;
  setBlock(x,y,z,t);
  if(t===0){try{settleWater(x,z,6,180)}catch(e){}}
  if(performance.now()-connT>3000){const v=distVol(x,y,z);
   if(t===0){burst(x,y,z,old,10);sBreak(old,v)}else sPlace(t,v)}
 }else if(p[1]==='c'){
  const k=p[2]+','+p[3]+','+p[4];const str=buf.toString();if(!str){chests.delete(k);return}
  try{const a=JSON.parse(str);if(Array.isArray(a)){chests.set(k,a);if(chestKey===k&&$('chest').style.display==='flex')chestRender()}}catch(e){}
 }else if(p[1]==='s'){const nm=buf.toString();const cx0=parseInt(p[2]),cz0=parseInt(p[3]);if(nm==='DEL'){const e=builtList.find(q=>q.cx0===cx0&&q.cz0===cz0);if(e)removeStruct(e,true)}else if(nm){const pr=nm.split('|');const hbR=pr[1]===undefined?undefined:(pr[2]==='2'?parseInt(pr[1]):parseInt(pr[1])-1);buildStruct(pr[0],cx0,cz0,true,hbR)}
 }else if(p[1]==='g'){const gs=buf.toString();
  if(p[2]==='nb'){NOBREAK=(gs==='1');try{refreshSet()}catch(e){}}
  else if(p[2]==='p'&&p[3]){try{const o=JSON.parse(gs);PERM.set(decodeURIComponent(p[3]),{r:o.r!==false,p:o.p!==false});try{refreshSet()}catch(e){}}catch(e){}}
 }else if(p[1]==='d'){const v=parseInt(buf.toString(),10);if(v>=0&&v<=3){DIFF=v;try{refreshSet()}catch(e){}}
 }else if(p[1]==='mk'){if(amHost()){let d;try{d=JSON.parse(buf.toString())}catch(e){return}if(d&&KD[d.k]&&isFinite(d.x))spawnMob(d.k,d.x,d.y,d.z)}
 }else if(p[1]==='ph'){onPlayerHit(buf)
 }else if(p[1]==='m'){onMobSnap(buf)
 }else if(p[1]==='mh'){onMobHit(buf)
 }else if(p[1]==='ch'){let d;try{d=JSON.parse(buf.toString())}catch(e){return}if(d&&d.i!==me.id&&d.t){chatAdd(d.n||'Jugador',String(d.t).slice(0,140),false);try{botHearChat(d.n||'Jugador',String(d.t),/^bot\d+$/.test(d.i||''))}catch(e){}}
 }else if(p[1]==='rtc'){
  let d;try{d=JSON.parse(buf.toString())}catch(e){return}handleSignal(d);
 }else if(p[1]==='voz'){
  onVozMsg(buf);
 }else if(p[1]==='p'){
  const id=p[2];if(id===me.id)return;
  if(/^bot\d+$/.test(id)&&bots.length){if(peers.has(id))removePeer(id);return}
  if(!buf||buf.length===0){removePeer(id);return}
  let d;try{d=JSON.parse(buf.toString())}catch(e){return}
  let pr=peers.get(id);if(!pr){pr=addPeer(id,d);if(d.dv!=='bot'&&typeof RTCPeerConnection!=='undefined'&&me.id<id)ensurePc(id)}
  pr.dv=d.dv;pr.v=d.v||0;pr.tx=d.x;pr.ty=d.y;pr.tz=d.z;pr.tyaw=d.r;pr.tpitch=d.q||0;pr.seen=performance.now();if(d.n&&d.n!==pr.name)pr.name=cleanName(d.n);if(d.hp!==undefined&&(!pr.hpTs||(d.ts||0)>=pr.hpTs)){pr.hp=d.hp;pr.hpTs=d.ts||0}if(pr.hp===undefined)pr.hp=pr.hpMax||20;pr.hpMax=d.mx||pr.hpMax||20;pr.caido=!!d.mu;
  if(d.k!==undefined&&d.k!==pr.k){if(pr.k!==undefined)pr.act=1;pr.k=d.k}
 }
}
function connect(){
 if(typeof mqtt==='undefined'){netStatus('sin red (solo local)',false);return}
 client=mqtt.connect('wss://broker.hivemq.com:8884/mqtt',{clientId:'mc2_'+me.id+'_'+Math.random().toString(36).slice(2,7),reconnectPeriod:2000,connectTimeout:8000,clean:true,browserBufferSize:Number.MAX_SAFE_INTEGER,
  will:{topic:PFX+'/p/'+me.id,payload:'',qos:0,retain:false}});
 client.on('connect',()=>{connected=true;connT=performance.now();netStatus('en línea',true);setTimeout(()=>{try{purgeGhosts()}catch(e){}},9000);client.subscribe([PFX+'/b/#',PFX+'/c/#',PFX+'/s/#',PFX+'/m',PFX+'/mh',PFX+'/mk',PFX+'/d',PFX+'/p/+',PFX+'/voz/+',PFX+'/rtc/'+me.id,PFX+'/ph/'+me.id,PFX+'/ch'],{qos:0})});
 client.on('reconnect',()=>{connected=false;netStatus('reconectando…',false)});
 client.on('offline',()=>{connected=false;netStatus('sin conexión',false)});
 client.on('error',()=>{netStatus('error de red',false)});
 client.on('close',()=>{connected=false;netStatus('sin conexión',false)});
 client.on('message',onMsg);
 setTimeout(()=>{try{if(!connected&&client){client.end(true);connect()}}catch(e){}},8000);
}



// ================= Chat de voz (WebRTC, senalizacion por MQTT) =================
const pcs=new Map();let micTrack=null,micStream=null,micOn=false,micLevel=0,micAn=null,micBuf=null,voiceT=0;
const RTC_CFG={iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'},{urls:['turn:openrelay.metered.ca:80','turn:openrelay.metered.ca:443','turn:openrelay.metered.ca:443?transport=tcp','turns:openrelay.metered.ca:443?transport=tcp'],username:'openrelayproject',credential:'openrelayproject'}],iceCandidatePoolSize:2};
let voiceEnabled=false;
function sig(to,obj){obj.f=me.id;pub(PFX+'/rtc/'+to,JSON.stringify(obj),false)}
function attachRemote(e,stream){
 if(e.an)return;const a=audio();if(!a)return;
 try{e.audioEl=new Audio();e.audioEl.srcObject=stream;e.audioEl.muted=true;e.audioEl.play().catch(()=>{});
  const src=a.createMediaStreamSource(stream);e.gain=a.createGain();e.gain.gain.value=0;
  e.an=a.createAnalyser();e.an.fftSize=512;e.anPost=a.createAnalyser();e.anPost.fftSize=512;
  e.buf=new Uint8Array(e.an.fftSize);e.bufPost=new Uint8Array(e.anPost.fftSize);
  src.connect(e.gain);e.gain.connect(a.destination);e.gain.connect(e.anPost);src.connect(e.an)}catch(err){}
}
function ensurePc(id){
 let e=pcs.get(id);if(e)return e;
 const pc=new RTCPeerConnection(RTC_CFG);
 e={pc,sender:null,initiator:me.id<id,level:0,talk:false,t0:performance.now(),retries:0,pend:[],remoteSet:false,an:null};
 pcs.set(id,e);
 pc.onicecandidate=ev=>{if(ev.candidate)sig(id,{t:'ice',c:ev.candidate})};
 pc.oniceconnectionstatechange=()=>{e.ice=pc.iceConnectionState;if(pc.iceConnectionState==='failed'){try{pc.restartIce()}catch(err){}}};
 pc.ontrack=ev=>{attachRemote(e,ev.streams&&ev.streams[0]?ev.streams[0]:new MediaStream([ev.track]));try{aplicarRutas()}catch(x){}};
 if(e.initiator){
  const tr=pc.addTransceiver('audio',{direction:'sendrecv'});e.sender=tr.sender;
  if(micTrack&&micEnviaA(id))e.sender.replaceTrack(micTrack).catch(()=>{});
  pc.onnegotiationneeded=async()=>{try{const o=await pc.createOffer();await pc.setLocalDescription(o);sig(id,{t:'offer',s:pc.localDescription})}catch(err){}};
 }
 return e;
}
function closePc(id){const e=pcs.get(id);if(!e)return;try{e.pc.close()}catch(err){}try{if(e.audioEl){e.audioEl.srcObject=null;e.audioEl.remove()}}catch(err){}pcs.delete(id)}

// ============ VOZ: un solo silencio (microfono/bocina) + llamada privada 1 a 1 ============
// El silencio es UNO: el microfono. Apagado no te oye nadie; prendido te oyen los
// cercanos (bocina) o, en llamada, solo el contacto. La llamada se termina colgando.
// callState: idle | calling | ringing | incall. En 'incall' el audio va SOLO con callPeer.
let callPeer=null,callState='idle',callId=null,callTimer=null,callT0=0,callPeerName='',callBadT=0;
// Volumen por persona, recordado por nombre (sobrevive recargas y cambios de id).
let vols={};try{vols=JSON.parse(localStorage.getItem('mc_vols')||'{}')||{}}catch(e){vols={}}
function volDe(id){
 const p=peers.get(id);const n=(p&&p.name)?p.name:'';
 const v=(n&&vols[n]!==undefined)?+vols[n]:1;
 return isFinite(v)?Math.max(0,Math.min(1.5,v)):1;
}
function setVolumen(id,v){
 const p=peers.get(id);if(!p||!p.name)return false;
 const q=Math.max(0,Math.min(1.5,Math.round(v*10)/10));
 vols[p.name]=q;
 try{localStorage.setItem('mc_vols',JSON.stringify(vols))}catch(e){}
 aplicarRutas();pintarVolumenes();
 showTip('Volumen de '+p.name+': '+Math.round(q*100)+'%');
 return true;
}
function volumenDeNombre(nombre,v){const id=peerPorNombre(nombre);if(!id)return false;return setVolumen(id,v)}
function nombreDe(id){const p=peers.get(id);return(p&&p.name)?p.name:(id||'')}
function micEnviaA(id){
 if(!micTrack)return false;
 if(callState==='calling')return false;         // todavia no contesta: nadie me oye
 if(callState==='incall')return id===callPeer;  // llamada: solo esa persona
 return true;                                   // bocina/proximidad: todos los cercanos
}
function gananciaDe(id){
 if(callState==='incall')return id===callPeer?volDe(id):0;
 const pr=peers.get(id);if(!pr)return 0;
 const d=Math.hypot(pr.x-me.x,pr.y-me.y,pr.z-me.z);
 return Math.max(0,Math.min(1,1.15-d/55))*volDe(id);
}
function aplicarRutas(){
 for(const [id,e] of pcs){
  if(!e.sender)continue;
  const q=micEnviaA(id),t=!!e.sender.track;
  if(q&&!t){if(micTrack)e.sender.replaceTrack(micTrack).catch(()=>{})}
  else if(!q&&t){e.sender.replaceTrack(null).catch(()=>{})}
 }
 for(const [id,e] of pcs){if(e.gain)e.gain.gain.value=gananciaDe(id)}
 pintarVoz();
}
// voz por MQTT: mantener BOCINA para grabar y enviar
let vzRec=null,vzChunks=[],vzT0=0,vzEl=null;
function vzUI(txt,on){
 if(!vzEl){vzEl=document.createElement('div');vzEl.style.cssText='position:fixed;left:50%;top:12%;transform:translateX(-50%);z-index:70;background:rgba(0,0,0,.8);color:#fff;font:800 13px system-ui,sans-serif;padding:8px 14px;border-radius:14px;pointer-events:none;display:none;white-space:nowrap';document.body.appendChild(vzEl)}
 vzEl.textContent=txt;vzEl.style.display=txt?'block':'none';vzEl.style.background=on?'rgba(190,20,20,.88)':'rgba(0,0,0,.8)';
}
async function vzStart(){
 if(vzRec)return;
 try{
  const st=await navigator.mediaDevices.getUserMedia({audio:true});
  const mt=(window.MediaRecorder&&MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported('audio/webm;codecs=opus'))?'audio/webm;codecs=opus':'';
  vzChunks=[];vzRec=new MediaRecorder(st,mt?{mimeType:mt}:undefined);
  vzRec.ondataavailable=e=>{if(e.data&&e.data.size)vzChunks.push(e.data)};
  vzRec.__st=st;vzT0=performance.now();vzRec.start(200);vzUI('\u25CF Grabando\u2026',true);
 }catch(e){vzUI('Sin micr\u00F3fono',false);setTimeout(()=>vzUI('',false),1400)}
}
async function vzStop(){
 const m=vzRec;if(!m)return;vzRec=null;
 const ms=Math.round(performance.now()-vzT0);
 await new Promise(r=>{m.onstop=r;try{m.stop()}catch(e){r()}});
 try{m.__st.getTracks().forEach(t=>t.stop())}catch(e){}
 const blob=new Blob(vzChunks,{type:m.mimeType||'audio/webm'});
 if(!blob.size){vzUI('Nada grabado',false);setTimeout(()=>vzUI('',false),1400);return}
 const b64=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(String(fr.result).split(',')[1]||'');fr.readAsDataURL(blob)});
 const id='v'+me.id+'-'+Date.now().toString(36);
 const partes=[];for(let i=0;i<b64.length;i+=8000)partes.push(b64.slice(i,i+8000));
 const nm=(me.n||me.name||me.nom||'Jugador');
 for(let i=0;i<partes.length;i++)pub(PFX+'/voz/'+me.id,JSON.stringify({n:nm,id:id,f:me.id,p:i,t:partes.length,m:blob.type||'audio/webm',ms:ms,d:partes[i]}));
 vzUI('Voz enviada \u00B7 '+(ms/1000).toFixed(1)+' s',false);setTimeout(()=>vzUI('',false),1600);
}
window.__vozGrabar=function(on){ if(on) vzStart(); else vzStop(); };
const VOZIN=new Map();
function onVozMsg(buf){
 let d;try{d=JSON.parse(buf.toString())}catch(e){return}
 if(!d||!d.id||d.p===undefined||!d.t||d.f===me.id)return;
 let e=VOZIN.get(d.id);
 if(!e){e={t:d.t,m:d.m||'audio/ogg',n:d.n||'Jugador',partes:new Array(d.t),t0:performance.now()};VOZIN.set(d.id,e)}
 e.partes[d.p]=d.d;
 for(const [k,v] of VOZIN){if(performance.now()-v.t0>20000)VOZIN.delete(k)}
 for(let i=0;i<e.t;i++)if(!e.partes[i])return;
 VOZIN.delete(d.id);
 try{
  const b64=e.partes.join(''),bin=atob(b64),u=new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
  const a=new Audio(URL.createObjectURL(new Blob([u],{type:e.m})));
  a.play().catch(()=>{});
  chatAdd(e.n,'🔊',false);
 }catch(err){}
}
async function handleSignal(d){
 const id=d.f;if(!id||id===me.id)return;
 try{
  if(d.t==='call-invite'){
   if(callState!=='idle'){sig(id,{t:'call-reject',cid:d.cid,why:'ocupado'});return}
   if(!pcs.has(id))ensurePc(id);
   callPeer=id;callPeerName=nombreDe(id);callId=d.cid;callState='ringing';
   mostrarEntrante(callPeerName);pintarVoz();
   clearTimeout(callTimer);callTimer=setTimeout(()=>{if(callState==='ringing'&&callId===d.cid){sig(id,{t:'call-end',cid:d.cid,why:'sin respuesta'});finLlamada('Llamada perdida')}},35000);
   return;
  }
  if(d.t==='call-accept'){
   if(callPeer!==id||callState!=='calling')return;
   callId=d.cid||callId;callState='incall';callT0=performance.now();
   clearTimeout(callTimer);ocultarEntrante();
   encenderMic();aplicarRutas();
   showTip('Llamada con '+callPeerName+': solo ustedes dos se oyen');
   return;
  }
  if(d.t==='call-reject'){
   if(callPeer!==id)return;
   finLlamada(d.why==='ocupado'?callPeerName+' está en otra llamada':'No contestó');return;
  }
  if(d.t==='call-end'){
   if(callPeer!==id)return;
   finLlamada(d.why==='sin respuesta'?'No contestó':'Llamada terminada');return;
  }
  if(d.t==='offer'){
   closePc(id);const e=ensurePc(id);const pc=e.pc;
   await pc.setRemoteDescription(d.s);e.remoteSet=true;
   const tr=pc.getTransceivers().find(t=>t.receiver&&t.receiver.track&&t.receiver.track.kind==='audio');
   if(tr){tr.direction='sendrecv';e.sender=tr.sender;if(micTrack&&micEnviaA(id))tr.sender.replaceTrack(micTrack)}
   const an=await pc.createAnswer();await pc.setLocalDescription(an);sig(id,{t:'answer',s:pc.localDescription});
   for(const c of e.pend)await pc.addIceCandidate(c).catch(()=>{});e.pend=[];
  }else if(d.t==='answer'){
   const e=pcs.get(id);if(!e)return;await e.pc.setRemoteDescription(d.s);e.remoteSet=true;
   for(const c of e.pend)await e.pc.addIceCandidate(c).catch(()=>{});e.pend=[];
  }else if(d.t==='ice'){
   const e=pcs.get(id);if(!e)return;if(e.remoteSet)await e.pc.addIceCandidate(d.c).catch(()=>{});else e.pend.push(d.c);
  }
 }catch(err){}
}
function setMicTrack(track,stream){
 micTrack=track;micStream=stream;micOn=!!track;
 try{if(track)track.enabled=true}catch(e){}
 const bm=$('bMic');if(bm)bm.classList.toggle('on',micOn);
 micAn=null;
 if(track&&stream){const a=audio();if(a){try{const src=a.createMediaStreamSource(stream);micAn=a.createAnalyser();micAn.fftSize=512;micBuf=new Uint8Array(micAn.fftSize);src.connect(micAn)}catch(err){}}}
 aplicarRutas();
}
async function encenderMic(){
 if(micTrack)return true;
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||typeof RTCPeerConnection==='undefined'){showTip('Este navegador no permite micrófono aquí');return false}
 try{const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false});
  setMicTrack(st.getAudioTracks()[0],st);return true}
 catch(err){showTip('No se pudo activar el micrófono (permiso denegado)');return false}
}
async function toggleMic(){
 resumeAudio();
 if(micOn){const tr=micTrack;setMicTrack(null,null);try{tr.stop()}catch(err){}showTip('Micrófono apagado');return}
 const ok=await encenderMic();
 if(ok)showTip('Micrófono encendido: te oyen los cercanos');
}
// Un solo silencio: el del microfono (la bocina). Apagado no te oye nadie,
// ni los cercanos ni el contacto de una llamada.
async function toggleMicBocina(){
 resumeAudio();
 if(micOn){const tr=micTrack;setMicTrack(null,null);try{tr.stop()}catch(e){}
  showTip('Micrófono apagado: no te oye nadie');return}
 const ok=await encenderMic();
 if(ok)showTip(callState==='incall'?'Micrófono encendido: te oye '+callPeerName:'Micrófono encendido: te oyen los cercanos');
}
function showTip(t){tip.textContent=t;tip.style.opacity=1;clearTimeout(showTip.t);showTip.t=setTimeout(()=>{tip.style.opacity=0},3500)}
function rms(an,buf){an.getByteTimeDomainData(buf);let s=0;for(let i=0;i<buf.length;i++){const v=(buf[i]-128)/128;s+=v*v}return Math.sqrt(s/buf.length)}
function updateVoice(dt){
 voiceT+=dt;
 for(const [id,e] of pcs){
  if(e.gain){const g=gananciaDe(id),c=e.gain.gain.value;e.gain.gain.value=c+(g-c)*0.25}
  if(e.an){const r=rms(e.an,e.buf);e.level=e.level*.7+r*.3;e.talk=e.level>0.02}
  if(e.anPost&&e.bufPost){const r2=rms(e.anPost,e.bufPost);e.levelPost=(e.levelPost||0)*.7+r2*.3}
 }
 if(micAn){micLevel=micLevel*.7+rms(micAn,micBuf)*.3}else micLevel=0;
 try{pintarHabla()}catch(e){}
 if(voiceT>1){voiceT=0;const now=performance.now();
  for(const [id,e] of [...pcs]){if(e.initiator&&e.pc.connectionState!=='connected'&&now-e.t0>12000&&e.retries<5&&peers.has(id)){const r=e.retries+1;closePc(id);const n=ensurePc(id);n.retries=r}}}
}
const _bMicViejo=$('bMic');if(_bMicViejo)_bMicViejo.addEventListener('click',toggleMic);
function voiceState(){return [...pcs].map(([id,e])=>({id,conn:e.pc.connectionState,ice:e.ice||e.pc.iceConnectionState,gather:e.pc.iceGatheringState,hasAudioEl:!!e.audioEl,blocked:!!e.blocked,sending:!!(e.sender&&e.sender.track),talk:e.talk}))}

// ---- Llamada privada desde Contactos ----
function peerPorNombre(n){
 const q=String(n||'').trim().toLowerCase();
 let hit=null;
 for(const [id,p] of peers){if(!p||!p.name)continue;if(p.name.trim().toLowerCase()===q){hit=id;break}}
 return hit;
}
function llamarA(id){
 if(!id||!peers.has(id)){showTip('Ese contacto ya no está conectado');return{ok:false,error:'Ese contacto ya no está conectado'}}
 if(callState==='incall'){showTip('Ya estás en una llamada');return{ok:false,error:'Ya estás en una llamada'}}
 if(callState==='calling'){showTip('Espera a que contesten');return{ok:false,error:'Espera a que contesten'}}
 if(callState==='ringing'){showTip('Te está entrando una llamada');return{ok:false,error:'Te está entrando una llamada'}}
 callPeer=id;callPeerName=nombreDe(id);callState='calling';callId='c'+me.id+'-'+Date.now().toString(36);
 if(!pcs.has(id))ensurePc(id);
 sig(id,{t:'call-invite',cid:callId,nm:me.name});
 encenderMic();aplicarRutas();pintarVoz();
 showTip('Llamando a '+callPeerName+'… en llamada solo lo oye él');
 clearTimeout(callTimer);callTimer=setTimeout(()=>{if(callState==='calling'){sig(id,{t:'call-end',cid:callId,why:'sin respuesta'});finLlamada('No contestó')}},30000);
 return{ok:true,id,peer:callPeerName}
}
function llamarPorNombre(n){
 const q=String(n||'').trim();
 if(!q)return{ok:false,error:'Falta el contacto'};
 if(peers.has(q))return llamarA(q);
 const id=peerPorNombre(q);
 if(id)return llamarA(id);
 showTip('No hay nadie conectado con ese nombre ahora');
 return{ok:false,error:'No hay nadie conectado con ese nombre ahora'}
}
function aceptarLlamada(){
 if(callState!=='ringing'||!callPeer)return;
 callState='incall';callT0=performance.now();clearTimeout(callTimer);ocultarEntrante();
 sig(callPeer,{t:'call-accept',cid:callId});
 encenderMic();aplicarRutas();
 showTip('Llamada con '+callPeerName+': solo ustedes dos se oyen');
}
function rechazarLlamada(){
 if(callState!=='ringing'||!callPeer)return;
 sig(callPeer,{t:'call-reject',cid:callId,why:'rechazada'});
 finLlamada('Llamada rechazada');
}
function colgar(){
 if(callState==='idle')return;
 const id=callPeer,cid=callId;
 if(id)sig(id,{t:'call-end',cid:cid});
 finLlamada('Llamada terminada');
}
function finLlamada(msg){
 clearTimeout(callTimer);callTimer=null;
 callPeer=null;callPeerName='';callId=null;callState='idle';callT0=0;
 ocultarEntrante();aplicarRutas();pintarVoz();
 if(msg){showTip(msg);try{if(window.__franja)window.__franja(msg,{ms:4500,prio:3,rojo:true})}catch(e){}}
}
// Si el otro se cae o se corta la conexion, el que llama tiene que ver
// "Se cortó la llamada", no "No contestó".
function vigilarLlamada(){
 if(!callPeer)return;
 if(callState==='ringing'){const en=document.getElementById('vzEntra');if(en&&getComputedStyle(en).display==='none'){en.__lbOculto=1;en.style.setProperty('display','flex','important')}}
 const p=peers.get(callPeer);
 if(!p){finLlamada('Se cortó la llamada');return}
 if(callState==='incall'){
  const e=pcs.get(callPeer);
  const st=e?e.pc.connectionState:'closed';
  if(st==='failed'||st==='closed'){finLlamada('Se cortó la llamada');return}
  if(st==='disconnected'){callBadT++;if(callBadT>=3)finLlamada('Se cortó la llamada');return}
  callBadT=0;
 }else if(callState==='calling'||callState==='ringing'){
  const visto=p.seen?performance.now()-p.seen:0;
  if(visto>9000){finLlamada('Se cortó la llamada');return}
 }
}
setInterval(vigilarLlamada,1000);
function estadoVoz(){return{mic:micOn,callState:callState,callPeer:callPeer,callPeerName:callPeerName,enviando:micOn&&callState!=='calling',oyendo:true,hablando:hablaTxt,vols:vols}}

// ---- Interfaz de voz: dos botones distintos con su estado a la vista ----
function montarVozUI(){
 if(document.getElementById('vozDock'))return;
 if(!document.getElementById('vozCSS')){
  const st=document.createElement('style');st.id='vozCSS';st.textContent=
   '#vozDock{position:fixed;right:64px;top:calc(max(8px,env(safe-area-inset-top)) + 8px);z-index:7;display:flex;flex-direction:column;gap:6px;pointer-events:auto}'+
   '#vozDock .vzBtn{display:flex;align-items:center;gap:5px;width:104px;padding:5px 7px;border-radius:12px;border:3px solid #373737;background:#2a2f36;color:#fff;font:800 11px system-ui,sans-serif;cursor:pointer;touch-action:manipulation;box-shadow:0 2px 8px #0006;line-height:1.05;text-align:left}'+
   '#vozDock .vzBtn .vzIco{font-size:16px;line-height:1}'+
   '#vozDock .vzBtn .vzCol{flex:1 1 auto;min-width:0}'+
   '#vozDock .vzBtn .vzTxt{display:block;font:800 11px system-ui,sans-serif}'+
   '#vozDock .vzBtn .vzSt{display:block;font:800 8.5px system-ui,sans-serif;opacity:.95;letter-spacing:.03em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
   '#vozDock .vzBtn.on{background:#1f8a45;border-color:#bff5cf}'+
   '#vozDock .vzBtn.off{background:#8a1f1f;border-color:#ffc9c9}'+
   '#vzCall{position:fixed;left:50%;top:calc(max(8px,env(safe-area-inset-top)) + 4px);transform:translateX(-50%);z-index:9;display:none;align-items:center;gap:8px;background:rgba(12,40,22,.95);border:2px solid #57d98a;border-radius:16px;padding:6px 10px;color:#fff;font:800 12px system-ui,sans-serif;box-shadow:0 4px 16px #0007;max-width:86vw}'+
   '#vzCall #vzCallTxt{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
   '#vzHabla{position:fixed;left:50%;top:calc(max(8px,env(safe-area-inset-top)) + 40px);transform:translateX(-50%);z-index:9;display:none;align-items:center;gap:6px;background:rgba(10,16,26,.9);border:2px solid #57d98a;border-radius:14px;padding:4px 10px;color:#eaffef;font:800 11px system-ui,sans-serif;box-shadow:0 3px 12px #0006;max-width:80vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none}'+
   '#vzPanel .vols{margin:8px 0 2px}'+
   '#vzPanel .vols h4{margin:0 0 4px;font:800 12px system-ui,sans-serif}'+
   '#vzPanel .vol{display:flex;align-items:center;gap:6px;padding:4px 6px;background:#b3b3b3;border-radius:6px;margin:4px 0}'+
   '#vzPanel .vol .vn{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:700 12px system-ui,sans-serif}'+
   '#vzPanel .vol .vv{min-width:44px;text-align:center;font:800 12px system-ui,sans-serif}'+
   '#vzPanel .vol .vm{width:30px;height:28px;border:0;border-radius:5px;background:#3f6b46;color:#fff;font:800 16px system-ui,sans-serif;cursor:pointer;touch-action:manipulation}'+
   '#vzPanel .vol .vm.menos{background:#7a3b3b}'+
   '#vzCall button{border:0;border-radius:10px;padding:6px 10px;font:800 11px system-ui,sans-serif;color:#fff;background:#a32626;cursor:pointer;touch-action:manipulation}'+
   '#vzEntra{position:fixed;left:50%;top:26%;transform:translateX(-50%);z-index:70;display:none;flex-direction:column;gap:8px;align-items:center;background:rgba(14,18,26,.96);border:3px solid #57d98a;border-radius:16px;padding:14px 16px;color:#fff;font:800 14px system-ui,sans-serif;box-shadow:0 10px 30px #000a;text-align:center}'+
   '#vzEntra .row{display:flex;gap:10px}'+
   '#vzEntra button{border:0;border-radius:12px;padding:12px 18px;font:800 14px system-ui,sans-serif;color:#fff;cursor:pointer;touch-action:manipulation}'+
   '#vzEntra #vzSi{background:#1f8a45}#vzEntra #vzNo{background:#a32626}'+
   '#vzPanel{position:fixed;inset:0;z-index:80;display:none;align-items:center;justify-content:center;background:#000a}'+
   '#vzPanel .card{background:#c6c6c6;border:4px solid #373737;border-radius:8px;padding:14px;width:min(92vw,360px);color:#222;font:700 14px system-ui,sans-serif}'+
   '#vzPanel h3{margin:0 0 8px;font-size:17px}'+
   '#vzPanel .op{display:flex;align-items:center;gap:8px;justify-content:space-between;margin:8px 0;padding:8px;background:#b3b3b3;border-radius:6px}'+
   '#vzPanel .op b{font-size:13px}'+
   '#vzPanel .op small{display:block;font-weight:600;font-size:11px;color:#333}'+
   '#vzPanel .tg{min-width:96px;padding:10px;border:0;border-radius:6px;font:800 12px system-ui,sans-serif;color:#fff;background:#5a5a5a;cursor:pointer;touch-action:manipulation}'+
   '#vzPanel .tg.on{background:#1f8a45}#vzPanel .tg.off{background:#a32626}'+
   '#vzPanel .nota{font:600 11px system-ui,sans-serif;color:#333;margin:8px 0}'+
   '#vzPanel .cerrar{width:100%;padding:12px;border:0;border-radius:6px;background:#373737;color:#fff;font:800 15px system-ui,sans-serif;cursor:pointer;touch-action:manipulation}';
  document.head.appendChild(st);
 }
 const d=document.createElement('div');d.id='vozDock';
 d.innerHTML='<button id="bMicYo" class="vzBtn off" aria-pressed="false" aria-label="Microfono: prender o silenciar"><span class="vzIco">🔇</span><span class="vzCol"><span class="vzTxt">MIC</span><span class="vzSt">APAGADO</span></span></button>';
 document.body.appendChild(d);
 document.getElementById('bMicYo').addEventListener('click',function(e){if(e)e.stopPropagation();toggleMicBocina()});
 const hb=document.createElement('div');hb.id='vzHabla';document.body.appendChild(hb);
 const cb=document.createElement('div');cb.id='vzCall';
 cb.innerHTML='<span id="vzCallTxt">En llamada</span><button id="vzColgar">Colgar</button>';
 document.body.appendChild(cb);
 document.getElementById('vzColgar').addEventListener('click',function(e){if(e)e.stopPropagation();colgar()});
 const en=document.createElement('div');en.id='vzEntra';
 en.innerHTML='<div id="vzEntraTxt">Llamada</div><div class="row"><button id="vzSi">Aceptar</button><button id="vzNo">Rechazar</button></div>';
 document.body.appendChild(en);
 document.getElementById('vzSi').addEventListener('click',function(e){if(e)e.stopPropagation();aceptarLlamada()});
 document.getElementById('vzNo').addEventListener('click',function(e){if(e)e.stopPropagation();rechazarLlamada()});
 const pn=document.createElement('div');pn.id='vzPanel';
 pn.innerHTML='<div class="card"><h3>Voz</h3>'+
  '<div class="op"><span><b>Micrófono (bocina)</b><small>Prendido te oyen los cercanos; apagado no te oye nadie</small></span><button class="tg" id="vzPm">APAGADO</button></div>'+
  '<div class="vols"><h4>Volumen por persona</h4><div id="vzVols"></div></div>'+
  '<div class="nota">En una llamada desde Contactos solo se oyen entre los dos: los demás cercanos no escuchan ni hablan. La llamada se termina con Colgar.</div>'+
  '<button class="cerrar" id="vzCerrar">Cerrar</button></div>';
 document.body.appendChild(pn);
 document.getElementById('vzPm').addEventListener('click',function(e){if(e)e.stopPropagation();toggleMicBocina()});
 document.getElementById('vzCerrar').addEventListener('click',function(e){if(e)e.stopPropagation();pn.style.display='none'});
 pn.addEventListener('click',function(e){if(e.target===pn)pn.style.display='none'});
 const vb=document.getElementById('vzVols');
 if(vb)vb.addEventListener('click',function(e){
  const b=e.target.closest?e.target.closest('button[data-v]'):null;
  if(!b)return;
  e.stopPropagation();
  const id=b.getAttribute('data-v'),d=+b.getAttribute('data-d');
  setVolumen(id,volDe(id)+d*0.1);
 });
 pintarVoz();
}
window.__vozPanel=function(){
 montarVozUI();
 const pn=document.getElementById('vzPanel');if(!pn)return false;
 const abierto=pn.style.display==='flex';
 pn.style.display=abierto?'none':'flex';
 pintarVoz();
 return !abierto;
};
function mostrarEntrante(nombre){
 montarVozUI();
 const en=document.getElementById('vzEntra');if(!en)return;
 const t=document.getElementById('vzEntraTxt');
 if(t)t.textContent='Llamada de '+nombre;
 en.__lbOculto=1;
 en.style.setProperty('display','flex','important');
}
function ocultarEntrante(){const en=document.getElementById('vzEntra');if(en){en.__lbOculto=1;en.style.setProperty('display','none','important')}}
function pintarVolumenes(){
 const box=document.getElementById('vzVols');if(!box)return;
 const pn=document.getElementById('vzPanel');
 if(!pn||pn.style.display!=='flex')return;
 const lista=[...peers].filter(([id,p])=>p&&p.name).map(([id,p])=>[id,p.name]).sort((a,b)=>a[1].localeCompare(b[1]));
 if(!lista.length){box.textContent='Nadie conectado todavía';return}
 let h='';
 for(const [id,nm] of lista){
  const v=Math.round(volDe(id)*100);
  h+='<div class="vol"><span class="vn">'+nm+'</span>'+
     '<button class="vm menos" data-v="'+id+'" data-d="-1" aria-label="Bajar volumen de '+nm+'">−</button>'+
     '<span class="vv">'+v+'%</span>'+
     '<button class="vm" data-v="'+id+'" data-d="1" aria-label="Subir volumen de '+nm+'">+</button></div>';
 }
 box.innerHTML=h;
}
let hablaTxt='';
function pintarHabla(){
 const el=document.getElementById('vzHabla');if(!el)return;
 const quien=[];
 for(const [id,e] of pcs){if(e.talk&&(e.level||0)>0.02)quien.push(nombreDe(id))}
 const txt=quien.length?'🎙 '+quien.join(' · '):'';
 if(txt===hablaTxt)return;
 hablaTxt=txt;
 el.textContent=txt;
 el.style.display=txt?'flex':'none';
}
function pintarVoz(){
 const bm=document.getElementById('bMicYo');
 const on=micOn&&callState!=='calling';
 if(bm){
  bm.classList.toggle('on',on);bm.classList.toggle('off',!on);
  bm.setAttribute('aria-pressed',on?'true':'false');
  const ic=bm.querySelector('.vzIco'),tx=bm.querySelector('.vzSt');
  if(ic)ic.textContent=on?'🎤':'🔇';
  if(tx)tx.textContent=!on?'APAGADO':(callState==='incall'?'SOLO '+String(callPeerName||'').toUpperCase().slice(0,9):'TE OYEN');
 }
 const pm=document.getElementById('vzPm');
 if(pm){pm.textContent=on?'ENCENDIDO':'APAGADO';pm.classList.toggle('on',on);pm.classList.toggle('off',!on)}
 const cb=document.getElementById('vzCall'),ct=document.getElementById('vzCallTxt');
 if(cb){
  if(callState==='incall'){cb.style.display='flex';if(ct)ct.textContent='🔒 Llamada con '+callPeerName}
  else if(callState==='calling'){cb.style.display='flex';if(ct)ct.textContent='Llamando a '+callPeerName+'…'}
  else cb.style.display='none';
 }
 try{const el=document.querySelector('#padF [data-k="voz"] .t');if(el)el.textContent=on?'MIC ON':'MIC OFF'}catch(e){}
 try{pintarVolumenes()}catch(e){}
}
const bVoice=document.createElement('button');bVoice.id='bVoice';bVoice.textContent='🔊';bVoice.title='Activar voz';
bVoice.style.cssText='position:fixed;right:8px;z-index:6;padding:0;border:3px solid #373737;border-radius:50%;background:#d9822b;color:#fff;font:800 20px sans-serif;touch-action:manipulation;display:none;line-height:1';
document.body.appendChild(bVoice);
bVoice.addEventListener('click',async()=>{resumeAudio();voiceEnabled=true;for(const e of pcs.values()){if(e.audioEl)e.audioEl.play().then(()=>{e.blocked=false}).catch(()=>{})}
 if(!micOn)await toggleMic();updateVoiceBtn()});
function updateVoiceBtn(){const n=[...pcs.values()].filter(e=>e.pc.connectionState==='connected').length;const t=pcs.size;
 if(callPeer&&callState!=='idle'&&!peers.has(callPeer)){finLlamada('Se cortó la llamada')}
 if(!voiceEnabled){bVoice.style.display=(isTouch||true)&&peers.size>0?'block':'none';bVoice.textContent='🔊';placeVoice();
  if(peers.size>0&&!window.__avisoVoz){window.__avisoVoz=1;try{showTip('Toca 🔊 a la derecha para activar la voz')}catch(e){}}return}
 bVoice.style.display='block';bVoice.style.background=micOn?'#2fd16a':'#7a7a7a';
 bVoice.textContent=micOn?'🎙':'🔇';
 bVoice.title=(micOn?'Voz activa':'Micrófono apagado')+' · '+n+'/'+Math.max(t,peers.size)+' conectados';placeVoice()}
setInterval(updateVoiceBtn,1000);
bVoice.addEventListener('contextmenu',e=>e.preventDefault());
montarVozUI();
setInterval(pintarVoz,1000);
document.addEventListener('click',resumeAudio);document.addEventListener('touchend',resumeAudio);

// ================= Otros jugadores =================
function nameSprite(text){
 const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d');
 g.fillStyle='rgba(0,0,0,.55)';g.fillRect(0,8,256,48);g.fillStyle='#fff';g.font='bold 28px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(text,128,33);
 const t=new THREE.CanvasTexture(c);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true,fog:false}));
 s.scale.set(1.6,0.4,1);s.renderOrder=10;return s;
}
function faceTex(skin,hair){
 const c=document.createElement('canvas');c.width=c.height=8;const g=c.getContext('2d');
 g.fillStyle=skin;g.fillRect(0,0,8,8);g.fillStyle=hair;g.fillRect(0,0,8,2);g.fillRect(0,2,1,2);g.fillRect(7,2,1,2);
 g.fillStyle='#fff';g.fillRect(1,3,2,1);g.fillRect(5,3,2,1);g.fillStyle='#3b2a6b';g.fillRect(2,3,1,1);g.fillRect(5,3,1,1);
 g.fillStyle='#a8554a';g.fillRect(3,6,2,1);
 const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;return t;
}
const SKINS=['#f1c27d','#e0ac69','#c68642','#8d5524','#ffdbac'],HAIRS=['#2b1b10','#5a3a1a','#d9b44a','#111111','#8a3b12'];
function cleanName(n){return String(n||'Jugador').replace(/[^\p{L}\p{N} _.\-]/gu,'').trim().slice(0,14)||'Jugador'}
function addPeer(id,d){
 const hue=d.h||0;const mats=[];
 const mk=(col)=>{const m=new THREE.MeshBasicMaterial({color:col});mats.push({m,base:new THREE.Color(col)});return m};
 const shirt=new THREE.Color('hsl('+hue+',70%,52%)'),pants=new THREE.Color('hsl('+((hue+200)%360)+',45%,30%)');
 const skin=SKINS[hue%5],hair=HAIRS[(hue>>3)%5];
 const g=new THREE.Group();
 const box=(w,h,dd,m)=>new THREE.Mesh(new THREE.BoxGeometry(w,h,dd),m);
 const torso=box(.5,.7,.26,mk(shirt));torso.position.y=1.0;g.add(torso);
 // cabeza
 const headG=new THREE.Group();headG.position.y=1.35;g.add(headG);
 const sk=mk(skin),hr=mk(hair);
 const faceM=new THREE.MeshBasicMaterial({map:faceTex(skin,hair)});mats.push({m:faceM,base:new THREE.Color(0xffffff)});
 const head=new THREE.Mesh(new THREE.BoxGeometry(.5,.5,.5),[sk,sk,hr,sk,faceM,hr]);head.position.y=.25;headG.add(head);
 // brazos
 const mkArm=(sx)=>{const a=new THREE.Group();a.position.set(sx*.35,1.33,0);const b=box(.2,.7,.22,mk(shirt));b.position.y=-.3;a.add(b);const h=box(.2,.14,.22,sk);h.position.y=-.66;a.add(h);g.add(a);return a};
 const armL=mkArm(-1),armR=mkArm(1);
 const mkLeg=(sx)=>{const a=new THREE.Group();a.position.set(sx*.13,.68,0);const b=box(.24,.68,.26,mk(pants));b.position.y=-.34;a.add(b);g.add(a);return a};
 const legL=mkLeg(-1),legR=mkLeg(1);
 scene.add(g);
 const p={id,name:cleanName(d.n),hue,g,headG,armL,armR,legL,legR,mats,x:d.x,y:d.y,z:d.z,yaw:d.r||0,pitch:0,tx:d.x,ty:d.y,tz:d.z,tyaw:d.r||0,tpitch:0,seen:performance.now(),ph:0,act:0,k:undefined};
 g.position.set(p.x,p.y,p.z);peers.set(id,p);return p;
}
// --- jugadores virtuales autonomos (con nombre y etiqueta como cualquier jugador) ---
const bots=[];const __BOTSCFG=(window.MUNDOS&&window.MUNDOS.bots&&window.MUNDOS.bots[WORLD])||{n:0};const BOTNAMES=(__BOTSCFG.nombres&&__BOTSCFG.nombres.length)?__BOTSCFG.nombres:['Mateo','Valeria','Santiago','Camila','Emilio','Renata','Leo','Sofía'];
function botPlace(p){const a=Math.random()*6.283,r=6+Math.random()*10;
 const x=Math.max(4,Math.min(SX-5,Math.floor(me.x+Math.cos(a)*r))),z=Math.max(4,Math.min(SZ-5,Math.floor(me.z+Math.sin(a)*r)));
 const tp=topAt(x,z);p.x=x+.5;p.z=z+.5;p.y=(tp?tp.y:14)+1;p.tx=0;p.tz=0;p.wait=.5+Math.random()*1.5;
 if(p.g)p.g.position.set(p.x,p.y,p.z)}
// --- casa propia de cada aldeano: punto fijo en la aldea, distinto por indice ---
function botHome(p){
 if(p._home)return p._home;
 const vv=(typeof wonders!=='undefined')?wonders.find(w=>w[0]==='Aldea'):null;
 const bx=vv?vv[1]:spawnC[0],bz=vv?vv[2]:spawnC[1];
 const i=(p.bi===undefined?0:p.bi);
 const a=i*2.0944+0.6;            // 120 grados por aldeano, fijo
 const r=7+(i%2)*1.5;             // 7 o 8.5 bloques del centro de la aldea
 const suelo=t=>t===1||t===2||t===3||t===12||t===13;
 const vale=(xx,zz,estricto)=>{
  if(xx<4||zz<4||xx>=SX-4||zz>=SZ-4)return 0;
  const tp=topAt(xx,zz);if(!tp||tp.y<2||tp.y>20)return 0;
  if(!suelo(get(xx,tp.y,zz)))return 0;
  if(solidBox(xx+.5,tp.y+1,zz+.5,.5))return 0;
  if(solidBox(xx+.5,tp.y+2,zz+.5,.5))return 0;
  for(const q of bots){if(q===p||!q._home)continue;if(Math.hypot(xx-q._home.bx,zz-q._home.bz)<6)return 0}
  let libres=0;
  for(const e of [[1,0],[-1,0],[0,1],[0,-1]]){
   const tn=topAt(xx+e[0],zz+e[1]);if(!tn)continue;
   if(!suelo(get(xx+e[0],tn.y,zz+e[1])))continue;
   if(estricto&&tn.y!==tp.y)continue;
   if(solidBox(xx+e[0]+.5,tn.y+1,zz+e[1]+.5,.5))continue;
   libres++;
  }
  return libres>=2?libres:0;
 };
 const ix=bx+Math.cos(a)*r,iz=bz+Math.sin(a)*r;
 let hx=Math.floor(ix),hz=Math.floor(iz),ok=false;
 for(const estricto of [true,false]){
  let mejor=-1e9;
  for(let dx=-20;dx<=20;dx++)for(let dz=-20;dz<=20;dz++){
   const xx=Math.floor(bx+dx),zz=Math.floor(bz+dz);
   const libres=vale(xx,zz,estricto);if(!libres)continue;
   const dd=Math.hypot(xx+.5-ix,zz+.5-iz);
   const sc=libres*100-dd;
   if(sc>mejor){mejor=sc;hx=xx;hz=zz;ok=true}
  }
  if(ok)break;
 }
 p._home={x:hx+.5,z:hz+.5,bx:hx,bz:hz,a:a};
 return p._home;
}
function botHomePlace(p){
 const h=botHome(p);const tp=topAt(h.bx,h.bz);
 p.x=h.x;p.z=h.z;p.y=(tp?tp.y:14)+1;p.tx=0;p.tz=0;p.vy=0;
 p.wait=0.4+Math.random()*0.8;p.job=null;
 if(p.g)p.g.position.set(p.x,p.y,p.z);
 return h;
}
const BOTLINES=['Voy a picar aqui.','Ya tengo madera.','Te sigo.','Aqui hay piedra.','Estoy minando, un momento.','Ya vuelvo.','Voy a poner una tabla.'];
const BOTPERS=['trabajador','curioso','charlatan','prudente'];
function botPersOf(p){if(!p.pers)p.pers=BOTPERS[(p.name.length+p.hue)%4];return p.pers}
function botChatRecent(){try{return chatRows.slice(-3).map(d=>d.textContent).join(' | ').slice(0,120)}catch(e){return ''}}
function botSee(p){const out=[];try{for(const m of mobs){const d=Math.hypot(m.x-p.x,m.z-p.z);if(d<14)out.push(m.kind+'@'+d.toFixed(0))}}catch(e){}for(const q of bots)if(q!==p){const d=Math.hypot(q.x-p.x,q.z-p.z);if(d<14)out.push('bot:'+q.name+'@'+d.toFixed(0))}try{for(const q of peers.values()){const d=Math.hypot(q.x-p.x,q.z-p.z);if(d<14)out.push('jugador:'+q.name+'@'+d.toFixed(0))}}catch(e){}return out.slice(0,6)}
function botContext(p){
 const dp=Math.hypot(me.x-p.x,me.z-p.z);
 let haciendo='quieto';try{if(brk.holding)haciendo='rompiendo';else if(Math.hypot(me.vx||0,me.vz||0)>0.4)haciendo='caminando'}catch(e){}
 return {yo:p.name,caracter:botPersOf(p),veo:botSee(p),jugador:{dist:+dp.toFixed(1),haciendo:haciendo},yoAhora:(p.job?p.job.type:'nada'),ultimos:(p.trace||[]).slice(-3).map(t=>t.type),fallos:p.fails||0,traigo:((me.inv&&me.inv[11])?('tablones '+me.inv[11]):'sin tablones'),chat:botChatRecent(),mundo:{dia:(typeof dayK!=='undefined'&&dayK>0.4)?'dia':'noche',clima:(typeof wxType==='function'?wxType():'?'),hp:Math.round(me.hp)}}
}
const BOTOBRAS=[];
function botObraNew(p,now){
 const hm=botHome(p);
 let x0=0,z0=0,hallado=false;
 for(let tr=0;tr<6&&!hallado;tr++){
  const a=hm.a+tr*1.1+Math.random()*0.9,rr=6+(tr%3)*2+Math.random()*2;
  x0=Math.floor(hm.bx+Math.cos(a)*rr);z0=Math.floor(hm.bz+Math.sin(a)*rr);
  if(x0<4||z0<4||x0+2>=SX-4||z0+2>=SZ-4)continue;
  const tt=topAt(x0+1,z0+1);if(!tt||tt.y<2||!(tt.t===1||tt.t===2||tt.t===3||tt.t===12||tt.t===13))continue;
  if(typeof inBuilt==="function"&&inBuilt(x0+1,tt.y+1,z0+1))continue;
  hallado=true;
 }
 if(!hallado)return null;
 const t0=topAt(x0+1,z0+1);if(!t0||t0.y<2||!(t0.t===1||t0.t===2||t0.t===3||t0.t===12||t0.t===13))return null;
 if(typeof inBuilt==="function"&&inBuilt(x0+1,t0.y+1,z0+1))return null;
 const cells=[];
 for(let dx=0;dx<3;dx++)for(let dz=0;dz<3;dz++){
  if(dx!==0&&dx!==2&&dz!==0&&dz!==2)continue;
  const tp=topAt(x0+dx,z0+dz);if(!tp||tp.y!==t0.y||!(tp.t===1||tp.t===2||tp.t===3||tp.t===12||tp.t===13))return null;
  cells.push({x:x0+dx,y:tp.y+1,z:z0+dz});
 }
 const base=cells.slice();
 for(const c of base)cells.push({x:c.x,y:c.y+1,z:c.z});
 p.obra={x0:x0,z0:z0,y0:t0.y,n:"torre",cells:cells,i:0,t:now};
 BOTOBRAS.push({x0:x0,z0:z0,y0:t0.y});
 return p.obra;
}
function botObraNext(p,now){
 now=now||performance.now();
 if(!p.obra||p.obra.i>=p.obra.cells.length||now-(p.obra.t||0)>90000){if(!botObraNew(p,now))return null}
 const o=p.obra;
 for(let k=0;k<o.cells.length;k++){
  const i=(o.i+k)%o.cells.length,c=o.cells[i];
  if(get(c.x,c.y,c.z)!==0)continue;
  if(!get(c.x,c.y-1,c.z))continue;
  if(typeof inBuilt==="function"&&inBuilt(c.x,c.y,c.z))continue;
  o.i=i+1;return {x:c.x,y:c.y,z:c.z,i:i+1};
 }
 o.i=o.cells.length;
 return null;
}
function botLimpia(p,now){
 now=now||performance.now();
 if(WORLD!=="plano")return false;
 if(!amHost()||NOBREAK)return false;
 if(now-(p.cleanT||0)<1200)return false;
 p.cleanT=now;
 const R=18,px=Math.floor(p.x),pz=Math.floor(p.z);
 for(let x=px-R;x<=px+R;x++)for(let z=pz-R;z<=pz+R;z++){
  const tp=topAt(x,z);if(!tp)continue;
  for(let y=tp.y;y>=tp.y-2;y--){
   if(get(x,y,z)!==11)break;
   if(typeof inBuilt==="function"&&inBuilt(x,y,z))continue;
   let enObra=false;for(const q of bots){if(q.obra&&q.obra.cells.some(c=>c.x===x&&c.y===y&&c.z===z)){enObra=true;break}}
   if(enObra)continue;
   let enTorre=false;for(const b of BOTOBRAS){if(x>=b.x0&&x<=b.x0+2&&z>=b.z0&&z<=b.z0+2&&y>=b.y0&&y<=b.y0+3){enTorre=true;break}}
   if(enTorre)continue;
   let nb=0;
   if(get(x+1,y,z)===11)nb++;if(get(x-1,y,z)===11)nb++;if(get(x,y+1,z)===11)nb++;
   if(get(x,y,z+1)===11)nb++;if(get(x,y,z-1)===11)nb++;
   if(nb>1)continue;
   setBlock(x,y,z,0);pub(PFX+"/b/"+x+"/"+y+"/"+z,"0",true);
   p.limpio=(p.limpio||0)+1;
   return true;
  }
 }
 return false;
}
function botDecide(p){
 const ctx=botContext(p);const now=performance.now();
 const bad=p.bad||(p.bad={});const fails=p.fails||0;const prev=p.lastType;
 const hm=botHome(p);const dpJ=Math.hypot(me.x-p.x,me.z-p.z);
 const pers=ctx.caracter;
 const w={mine:0.42,place:0.3,follow:0.2,talk:0.08,look:0.05};{const __BC=(window.MUNDOS&&window.MUNDOS.bots&&window.MUNDOS.bots[WORLD])||{n:0};if(__BC.mina===0)w.mine=0;if(__BC.construye===0)w.place=0;}
 if(pers==='trabajador'){w.mine+=0.25;w.place+=0.2}
 if(pers==='charlatan'){w.talk+=0.3;w.follow+=0.1}
 if(pers==='curioso'){w.follow+=0.25;w.mine+=0.05}
 if(pers==='prudente'){w.look+=0.22;w.mine=Math.max(0.05,w.mine-0.1)}
 if(ctx.veo.some(v=>v.indexOf('zombie')===0||v.indexOf('spider')===0))w.look+=0.2;
 if(dpJ<=10)w.follow=0;            // solo sigue si de verdad esta lejos
 const pick=()=>{let total=0;for(const k in w)total+=Math.max(0,w[k]);let r=Math.random()*total;for(const k in w){r-=Math.max(0,w[k]);if(r<=0)return k}return 'look'};
 for(let t=0;t<8;t++){
  let type=pick();
  if(type==='look'&&prev==='look')continue;
  if(type===prev&&fails>=1&&Math.random()<0.85)continue;
  if(type==='mine'||type==='place'){
   for(let it=0;it<6;it++){
    const a=hm.a+(Math.random()-0.5)*1.5,rr=2+it*1.1+Math.random()*1.5;
    const x=Math.floor(hm.bx+Math.cos(a)*rr),z=Math.floor(hm.bz+Math.sin(a)*rr);
    if(x<3||z<3||x>=SX-3||z>=SZ-3)continue;
    const kk=x+','+z;if(bad[kk]&&now<bad[kk])continue;
    const tp=topAt(x,z);if(!tp||tp.y<2)continue;
    const tt=get(x,tp.y,z);
    if(type==='mine'){
     if(Math.hypot(x-p.x,z-p.z)<2.5)continue;                       // que camine, no picar a su lado
     if(!(tt===1||tt===2||tt===3||tt===6||tt===7||tt===10))continue;
     if(typeof inBuilt==='function'&&inBuilt(x,tp.y,z))continue;
     if(p.lastKey===x+','+tp.y+','+z)continue;
     p.lastKey=x+','+tp.y+','+z;
     return {type:'mine',x:x+.5,z:z+.5,bx:x,by:tp.y,bz:z,until:now+9000,porque:'bloque '+tt+' a '+rr.toFixed(0)+' bloques'};
    }
    {const oc=botObraNext(p,now);if(!oc)continue;return {type:'place',x:oc.x+.5,z:oc.z+.5,bx:oc.x,by:oc.y,bz:oc.z,until:now+9000,porque:'construir '+p.obra.n+' '+oc.i+'/'+p.obra.cells.length};}
   }
   continue;
  }
  if(type==='follow'){if(dpJ<=10)continue;const a=hm.a,rr=2.5+(p.bi%2)*1.2;return {type:'follow',x:me.x+Math.cos(a)*rr,z:me.z+Math.sin(a)*rr,until:now+6000,porque:'acercarse al jugador ('+ctx.jugador.haciendo+')'}}
  if(type==='talk')return {type:'talk',x:p.x,z:p.z,until:now+2500,porque:'hablar'};
  return {type:'look',x:p.x,z:p.z,until:now+3000+Math.random()*4000,porque:'mirar el entorno'};
 }
 const dH=Math.hypot(p.x-hm.bx,p.z-hm.bz);
 return dH>2.5?{type:'home',x:hm.x,z:hm.z,until:now+12000,porque:'volver a casa'}:{type:'look',x:p.x,z:p.z,until:now+2500,porque:'sin nada que hacer'};
}
// Sam (11 dic): ningun bot quita el bloque que esta debajo de un jugador, ni los de al lado.
function bloqueBajoJugador(x,y,z){
 try{
  const lista=[me];try{for(const q of livePlayers())if(q&&q!==me)lista.push(q)}catch(e){}
  for(const p of lista){
   if(!p||p.dead)continue;
   if(Math.floor(p.y)-1!==y)continue;
   if(Math.abs(p.x-(x+0.5))<=1.6&&Math.abs(p.z-(z+0.5))<=1.6)return true;
  }
 }catch(e){}
 return false;
}
function botStartJob(p){
 const j=botDecide(p);
 p.job=j;p.lastType=j.type;p.stuck=0;p.walked=0;
 p.trace=p.trace||[];p.trace.push({t:Math.round(performance.now()/100)/10,type:j.type,porque:j.porque});
 if(p.trace.length>10)p.trace.shift();
 return j;
}
function addBot(i){
 const hue=(i*67+40)%360;const mats=[];
 const mk=(col)=>{const m=new THREE.MeshBasicMaterial({color:col});mats.push({m,base:new THREE.Color(col)});return m};
 const shirt=new THREE.Color('hsl('+hue+',70%,52%)'),pants=new THREE.Color('hsl('+((hue+200)%360)+',45%,30%)');
 const skin=SKINS[hue%5],hair=HAIRS[(hue>>3)%5];
 const g=new THREE.Group();const box=(w,h,dd,m)=>new THREE.Mesh(new THREE.BoxGeometry(w,h,dd),m);
 const torso=box(.5,.7,.26,mk(shirt));torso.position.y=1.0;g.add(torso);
 const headG=new THREE.Group();headG.position.y=1.35;g.add(headG);
 const sk=mk(skin),hr=mk(hair);
 const faceM=new THREE.MeshBasicMaterial({map:faceTex(skin,hair)});mats.push({m:faceM,base:new THREE.Color(0xffffff)});
 const head=new THREE.Mesh(new THREE.BoxGeometry(.5,.5,.5),[sk,sk,hr,sk,faceM,hr]);head.position.y=.25;headG.add(head);
 const mkArm=(sx)=>{const a=new THREE.Group();a.position.set(sx*.35,1.33,0);const b=box(.2,.7,.22,mk(shirt));b.position.y=-.3;a.add(b);const h=box(.2,.14,.22,sk);h.position.y=-.66;a.add(h);g.add(a);return a};
 const armL=mkArm(-1),armR=mkArm(1);
 const mkLeg=(sx)=>{const a=new THREE.Group();a.position.set(sx*.13,.68,0);const b=box(.24,.68,.26,mk(pants));b.position.y=-.34;a.add(b);g.add(a);return a};
 const legL=mkLeg(-1),legR=mkLeg(1);
 scene.add(g);
 const p={id:'bot'+i,name:BOTNAMES[i%BOTNAMES.length],hue,g,headG,armL,armR,legL,legR,mats,x:0,y:0,z:0,yaw:0,pitch:0,ph:0,bot:true,tx:0,tz:0,wait:0,hp:20,hpMax:20,caido:false};
 p.bi=i;bots.push(p);botHomePlace(p);return p}
function spawnBots(n){n=n||3;for(let i=bots.length;i<n;i++)addBot(i);return bots.map(b=>b.name)}
const botPlaced=[];
function botWork(p){
 if(!amHost())return;
 const vv=wonders.find(w=>w[0]==='Aldea');
 const bx=vv?vv[1]:Math.floor(p.x),bz=vv?vv[2]:Math.floor(p.z);
 const a=Math.random()*6.283,r=2+Math.random()*5;
 const x=Math.floor(bx+Math.cos(a)*r),z=Math.floor(bz+Math.sin(a)*r);
 if(x<2||z<2||x>=SX-2||z>=SZ-2)return;
 const tp=topAt(x,z);if(!tp||tp.y<2)return;
 const t=get(x,tp.y,z);
 if(t!==1&&t!==2&&t!==3)return;
 if(typeof inBuilt==='function'&&inBuilt(x,tp.y,z))return;
 if(bloqueBajoJugador(x,tp.y,z))return;
 setBlock(x,tp.y,z,0);pub(PFX+'/b/'+x+'/'+tp.y+'/'+z,'0',true);
 botPlaced.push({x:x,y:tp.y,z:z,t:t,until:performance.now()+2200});
}
function botWorkTick(){
 if(!botPlaced.length)return;
 const now=performance.now();
 for(let i=botPlaced.length-1;i>=0;i--){const q=botPlaced[i];
  if(now<q.until)continue;
  if(get(q.x,q.y,q.z)===0){setBlock(q.x,q.y,q.z,q.t);pub(PFX+'/b/'+q.x+'/'+q.y+'/'+q.z,String(q.t),true)}
  botPlaced.splice(i,1)}
}
let botChatCd=0;let BOTSPEAK_UNTIL=0;
let botSayCd=0,botQuiet=0;
function botSay(p,t){const now=performance.now();if(now<BOTSPEAK_UNTIL)return;BOTSPEAK_UNTIL=now+2000;pub(PFX+'/ch',JSON.stringify({i:p.id,n:p.name,t:t}),false)}
function botHearChat(n,t,fromBot){
 if(!amHost()||!bots.length)return;
 if(fromBot)return;
 botQuiet=performance.now()+9000;
 const now=performance.now();
 const low=(''+t).toLowerCase();
 const named=bots.find(b=>low.indexOf(b.name.toLowerCase())>=0);
 if(!named&&now<botChatCd)return;
 const b=named||bots[Math.floor(Math.random()*bots.length)];if(b){b.preg=null;b.pregT=performance.now();}
 if(!b)return;
 botChatCd=now+2500;
 const rep=named?['Aquí estoy, '+n+'.','Dime, '+n+'.','Te escucho, '+n+'.','¿Qué necesitas, '+n+'?']:['Hola, '+n+'.','Buenas, '+n+'.','Estoy por aquí, '+n+'.','Saludos, '+n+'.'];
 const msg=rep[Math.floor(Math.random()*rep.length)];
 setTimeout(()=>{try{if(amHost())botSay(b,msg)}catch(e){}},800+Math.random()*1000);
}
function botNearest(p){
 let best=null,bd=1e9;
 const cand=[{name:me.name,x:me.x,z:me.z}];
 for(const q of peers.values())cand.push({name:q.name||'Jugador',x:q.x,z:q.z});
 for(const q of bots)if(q!==p)cand.push({name:q.name,x:q.x,z:q.z,bot:1});
 for(const c of cand){const d=Math.hypot(c.x-p.x,c.z-p.z);if(d<bd){bd=d;best=c}}
 return best?{who:best,d:bd}:null;
}
function updateBots(dt){
 if(!nameOK){return}
 if(!amHost()){if(bots.length){for(const b of bots)try{scene.remove(b.g)}catch(e){}bots.length=0}return}
 if(!bots.length){try{const __BN=(window.MUNDOS&&window.MUNDOS.bots&&window.MUNDOS.bots[WORLD])||{n:0};const __nn=(__BN.n!=null?__BN.n:(__BN.cuantos!=null?__BN.cuantos:0))|0;if(__nn>0&&document.getElementById('nm').style.display==='none')spawnBots(__nn)}catch(e){}return}
 botWorkTick();
 for(const p of bots){
  if((Math.hypot(p.x-me.x,p.z-me.z)>42||solidBox(p.x,p.y+.1,p.z,.45))&&performance.now()-(p.rescT||0)>1000){p.rescT=performance.now();botHomePlace(p)}
  if(p.wait>0){p.wait-=dt}
  if(!p.job||performance.now()>p.job.until){botStartJob(p)}
  const j=p.job;
  if(j.type==='look'){p.ph+=dt*0.5}
  else{
   const dx=j.x-p.x,dz=j.z-p.z,dd=Math.hypot(dx,dz);
   if(dd<0.9){
    if(!j.done){
     j.done=true;
     try{
      if(j.type==='mine'&&amHost()){const t=get(j.bx,j.by,j.bz);if(t===1||t===2||t===3||t===6||t===7||t===10){if(bloqueBajoJugador(j.bx,j.by,j.bz)){p.fails=(p.fails||0)+1}else{setBlock(j.bx,j.by,j.bz,0);pub(PFX+'/b/'+j.bx+'/'+j.by+'/'+j.bz,'0',true);if(!p.huecos)p.huecos=[];p.huecos.push({x:j.bx,y:j.by,z:j.bz,t:t,t0:performance.now()});p.ph+=2.2;p.fails=0}}}
      else if(j.type==="tapar"&&amHost()){
      if(get(j.bx,14,j.bz)===0&&get(j.bx,13,j.bz)){
        let nb=0,mat=0;const vs=[[1,0],[-1,0],[0,1],[0,-1]];
        for(const v of vs){const t2=get(j.bx+v[0],14,j.bz+v[1]);if(t2){nb++;if(!mat)mat=t2}}
        if(nb>=2&&mat){
          setBlock(j.bx,14,j.bz,mat);pub(PFX+"/b/"+j.bx+"/14/"+j.bz,String(mat),true);
          p.tapados=(p.tapados||0)+1;p.ph+=2.2;p.fails=0;
        }
      }
    } else if(j.type==='place'&&amHost()){const t=get(j.bx,j.by,j.bz);if(t===0){setBlock(j.bx,j.by,j.bz,11);pub(PFX+'/b/'+j.bx+'/'+j.by+'/'+j.bz,'11',true);p.ph+=2.2;p.fails=0}}
      else if(j.type==='talk'){if(amHost()&&performance.now()>botQuiet){botHablar(p)}}
     }catch(e){}
    }
    p.job=null;p.wait=0.5+Math.random()*0.9;
   }else{
    const sp=2.1*dt,ux=dx/dd,uz=dz/dd;
    let nx=p.x+ux*sp,nz=p.z+uz*sp;
     {const ddx=nx-me.x,ddz=nz-me.z,ddp=Math.hypot(ddx,ddz);if(ddp<2.5){const u=ddp||1;nx=me.x+ddx/u*2.5;nz=me.z+ddz/u*2.5;}}const ty=soporteFirme(Math.floor(nx),Math.floor(nz),p.y+1.4);const fy=ty?ty.y+1:p.y;
    if(!solidBox(nx,p.y+.1,nz,.5)&&!solidBox(nx,p.y+1.1,nz,.5)&&Math.abs(fy-p.y)<1.3){
     p.x=nx;p.z=nz;p.y=fy;p.ph+=sp*2.4;p.yaw=Math.atan2(dx,dz);p.walked=(p.walked||0)+sp;
     if(p.walked>0.6)p.stuck=0;
    }else{
     p.stuck=(p.stuck||0)+dt;
     if(p.stuck>0.9){
      p.bad=p.bad||{};p.bad[Math.floor(nx)+','+Math.floor(nz)]=performance.now()+2000;
      p.fails=(p.fails||0)+1;p.job=null;p.wait=0.15;p.stuck=0;
     }else p.yaw+=1.6*dt;
    }
   }
  }
  {const nb=botNearest(p);if(nb&&nb.d<7){let dy=Math.atan2(nb.who.x-p.x,nb.who.z-p.z)-p.yaw;while(dy>Math.PI)dy-=6.283;while(dy<-Math.PI)dy+=6.283;p.yaw+=dy*0.18}
   if(nb&&nb.d<5&&!nb.who.bot){p.greet=p.greet||{};const gk=nb.who.name;if(!p.greet[gk]){p.greet[gk]=1;if(amHost()&&performance.now()>botQuiet){try{botSay(p,'Hola, '+gk+'.')}catch(e){}}}}}
  if(amHost()){try{botAviso(p)}catch(e){}try{botLimpia(p)}catch(e){}try{botTapa(p)}catch(e){}}try{botPeleaTick(p)}catch(e){}try{botPiso(p,dt)}catch(e){} p.g.position.set(p.x,p.y,p.z);p.g.rotation.y=p.yaw+Math.PI;
  const sw=Math.sin(p.ph)*0.65;p.legL.rotation.x=sw;p.legR.rotation.x=-sw;p.armL.rotation.x=-sw;p.armR.rotation.x=sw;
 }
}
function removePeer(id){closePc(id);const p=peers.get(id);if(!p)return;scene.remove(p.g);peers.delete(id)}
function updatePeers(dt){
 for(const p of peers.values()){
  const k=Math.min(1,dt*10);const ox=p.x,oz=p.z;
  p.x+=(p.tx-p.x)*k;p.y+=(p.ty-p.y)*k;p.z+=(p.tz-p.z)*k;
  let dy=p.tyaw-p.yaw;while(dy>Math.PI)dy-=2*Math.PI;while(dy<-Math.PI)dy+=2*Math.PI;p.yaw+=dy*k;
  p.pitch+=(p.tpitch-p.pitch)*k;
  p.g.position.set(p.x,p.y,p.z);p.g.rotation.y=p.yaw+Math.PI;p.headG.rotation.x=-p.pitch*0.8;
  const sp=Math.hypot(p.x-ox,p.z-oz)/Math.max(dt,0.001);
  p.ph+=sp*dt*2.0;const sw=Math.sin(p.ph)*Math.min(sp/3.5,1)*0.9;
  p.legL.rotation.x=sw;p.legR.rotation.x=-sw;p.armL.rotation.x=-sw;
  p.act=Math.max(0,p.act-dt*3);
  p.armR.rotation.x=sw-Math.sin((1-p.act)*Math.PI)*(p.act>0?1.7:0);
  for(const o of p.mats)o.m.color.copy(o.base).multiplyScalar(light);
 }
}
function uniqPeers(){const seen=new Set([me.name+'|'+me.hue]),out=[];for(const p of [...peers.values(),...bots]){const k=p.name+'|'+p.hue;if(seen.has(k))continue;seen.add(k);out.push(p)}return out}
function renderList(){
 const el=$('plist');if(!el)return;const __solo=uniqPeers().length===0;const __hud=document.getElementById('hud');if(__hud)__hud.style.display=__solo?'none':'';const __me=document.getElementById('me');if(__me)__me.style.display=__solo?'none':'';if(__solo){el.innerHTML='';return}let h='<div>'+(dayK>0.4?'☀️':'🌙')+' 👥 '+(uniqPeers().length+1)+' jugando · 🌍 '+WORLDS[WORLD]+'</div>';
 h+='<div style="color:hsl('+me.hue+',90%,75%)">● '+me.name+' (tú)'+(micOn?(micLevel>0.02?' 🎙️':' 🎤'):'')+'</div>';
 let n=0;for(const p of uniqPeers()){if(n++>=5){h+='<div>…</div>';break}const e=pcs.get(p.id);h+='<div style="color:hsl('+p.hue+',90%,75%)">● '+p.name+(e&&e.talk?' 🔊':'')+'</div>'}
 el.innerHTML=h;
 // Sam (11 dic, 02:17): el HUD se repinta todo el tiempo y el scroll volvia a cero,
 // por eso la lista de conectados no se dejaba deslizar. Se conserva la posicion.

}


// ================= Salud =================
const heartsCv=$('hearts'),hctx=heartsCv.getContext('2d');
const HEART=['.XX.XX.','XXXXXXX','XXXXXXX','XXXXXXX','.XXXXX.','..XXX..','...X...'];
function drawHeart(ox,fill){
 for(let y=0;y<7;y++)for(let x=0;x<7;x++){if(HEART[y][x]!=='X')continue;
  hctx.fillStyle=(fill===0?'#3a1010':(fill===1?(x<4?'#e32626':'#3a1010'):'#e32626'));hctx.fillRect(ox+x*2,y*2+1,2,2)}
 hctx.fillStyle='#fff8';hctx.fillRect(ox+2,3,2,2);
}
function drawHearts(){hctx.clearRect(0,0,170,16);for(let i=0;i<10;i++){const v=me.hp-i*2;drawHeart(i*17,v>=2?2:(v===1?1:0))}}
drawHearts();
let dmgT=0,deathT=0,regenT=0;
let DIFF=2;const DIFFN=['Pacífico','Fácil','Normal','Difícil'];
try{me.mode=localStorage.getItem('mc_mode')==='creative'?'creative':'survival'}catch(e){me.mode='survival'}
me.inv={};me.air=10;
try{const j=localStorage.getItem('mc_inv');if(j)me.inv=JSON.parse(j);else me.inv={11:16,27:8,30:1}}catch(e){me.inv={11:16,27:8,30:1}}
let invSaveT=0;function saveInv(){clearTimeout(invSaveT);invSaveT=setTimeout(()=>{try{localStorage.setItem('mc_inv',JSON.stringify(me.inv))}catch(e){}},400)}
const DROP={1:2,3:12,10:0,31:30};
function addInv(t,n){if(!t||(TYPES[t]||{}).tool)return;me.inv[t]=(me.inv[t]||0)+(n||1);saveInv()}
function useInv(t){if(me.mode==='creative'||(TYPES[t]||{}).tool)return;me.inv[t]=Math.max(0,(me.inv[t]||0)-1);saveInv();refreshBar();if(typeof buildInv==='function')buildInv()}

function solidBox(x,y,z,r){for(const [a,b] of [[0,0],[r,0],[-r,0],[0,r],[0,-r]])for(const dy of [0,1])if(solidAt(x+a,y+dy,z+b))return true;return false}
function losClear(x0,y0,z0,x1,y1,z1){const dx=x1-x0,dy=y1-y0,dz=z1-z0,L=Math.hypot(dx,dy,dz);const n=Math.ceil(L/0.35);for(let i=1;i<n;i++){const f=i/n;if(solidAt(x0+dx*f,y0+dy*f,z0+dz*f))return false}return true}
function hurtM(n){if(DIFF===0)return;hurt(Math.max(1,Math.round(n*[0,.5,1,1.5][DIFF])))}
function hurt(n){
 if(me.dead||n<=0||me.mode==='creative')return;me.hp=Math.max(0,me.hp-n);drawHearts();$('dmg').style.opacity=1;dmgT=0.35;
 noise(500,1,.18,.4);tone(200,.18,.3,.5);try{navigator.vibrate&&navigator.vibrate(90)}catch(e){}
 if(me.hp<=0)die();
}
function die(){me.dead=true;brk.holding=false;$('death').style.display='flex';deathT=performance.now()+2200;tone(140,.6,.4,.3)}
const airEl=document.createElement('div');airEl.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(max(6px,env(safe-area-inset-bottom)) + 82px);z-index:5;font-size:14px;letter-spacing:1px;pointer-events:none;display:none;text-shadow:0 0 3px #000;white-space:nowrap';document.body.appendChild(airEl);
let airT=0,drownT=0;
function airTick(dt){
 const head=get(Math.floor(me.x),Math.floor(me.y+1.62),Math.floor(me.z))===WATER;
 if(me.mode==='creative'){me.air=10;airEl.style.display='none';return}
 if(head){airT+=dt;if(airT>=1.5){airT=0;if(me.air>0)me.air--}
  if(me.air<=0){drownT+=dt;if(drownT>=1){drownT=0;hurt(2)}}}
 else{drownT=0;airT+=dt;if(me.air<10&&airT>=0.25){airT=0;me.air++}}
 if(me.air<10||head){airEl.style.display='block';airEl.textContent='🫧'.repeat(Math.max(0,me.air))}else airEl.style.display='none';
}
function updateHealth(dt){
 if(dmgT>0){dmgT-=dt;if(dmgT<=0)$('dmg').style.opacity=0}
 if(me.dead){if(performance.now()>=deathT){const p=(window.__MI&&__MI.reaparecer(me))||pickSpawn();me.x=p[0];me.y=p[1];me.z=p[2];me.vx=me.vy=me.vz=0;me.peak=me.y;me.hp=20;me.air=10;me.dead=false;$('death').style.display='none';drawHearts()}return}
 else{const __dv=$('death');if(__dv&&__dv.style.display!=='none')__dv.style.display='none'}   // red de seguridad: vivo y con el cartel puesto, se apaga
 airTick(dt);
 if(me.hp<20){regenT+=dt;if(regenT>3.5){regenT=0;me.hp++;drawHearts()}}else regenT=0;
}

// ================= Criaturas (locales en cada dispositivo) =================
const KD={pig:{hp:6,half:.35,h:.9,sp:1.1},cow:{hp:8,half:.45,h:1.3,sp:.9},sheep:{hp:6,half:.4,h:1.1,sp:.9},villager:{hp:20,half:.3,h:1.8,sp:.9},unicorn:{hp:12,half:.45,h:1.6,sp:1.5},zombie:{hp:10,half:.3,h:1.8,sp:2.3,hostile:1},spider:{hp:8,half:.45,h:.8,sp:3.2,hostile:1},dragon:{hp:40,half:.9,h:1.8,sp:5,hostile:1,fly:1}};
const KIND_LIST=['pig','zombie','villager','cow','sheep','unicorn','spider','dragon'];
const GRASSK=new Set(['pig','cow','sheep','unicorn']);
function legsAnim(m,sw){m.legs.forEach((l,i)=>{l.rotation.x=(i===1||i===2)?-sw:sw})}
function animWings(m){const w=m.g.userData.wings;if(w){const a=Math.sin(m.flapT||0)*.6;w[0].rotation.z=a;w[1].rotation.z=-a}}
function buildMob2(kind,g,mk,box,legs){
 const leg=(x,top,z,w,len,m)=>{const l=new THREE.Group();l.position.set(x,top,z);const b=new THREE.Mesh(new THREE.BoxGeometry(w,len,w),m);b.position.y=-len/2;l.add(b);g.add(l);legs.push(l)};
 if(kind==='cow'){const wh=mk(0xeeeeee),br=mk(0x4a3a30),pk=mk(0xe0a0a0),lg=mk(0xcccccc),bk=mk(0x111111);
  box(.7,.65,1.1,wh,0,.9,0);box(.72,.3,.4,br,0,1.0,.15);box(.5,.45,.42,wh,0,1.05,.75);box(.3,.2,.1,pk,0,.95,.98);box(.06,.06,.02,bk,-.12,1.12,.97);box(.06,.06,.02,bk,.12,1.12,.97);box(.08,.18,.08,br,-.22,1.34,.7);box(.08,.18,.08,br,.22,1.34,.7);
  leg(-.2,.6,.4,.2,.6,lg);leg(.2,.6,.4,.2,.6,lg);leg(-.2,.6,-.4,.2,.6,lg);leg(.2,.6,-.4,.2,.6,lg)}
 else if(kind==='sheep'){const wo=mk(0xf2f2f2),dk=mk(0x4a3a30);
  box(.8,.7,1.0,wo,0,.85,0);box(.4,.4,.4,dk,0,1.0,.65);box(.06,.06,.02,mk(0xffffff),-.1,1.05,.86);box(.06,.06,.02,mk(0xffffff),.1,1.05,.86);box(.5,.3,.4,wo,0,1.2,.5);
  leg(-.22,.5,.35,.16,.5,dk);leg(.22,.5,.35,.16,.5,dk);leg(-.22,.5,-.35,.16,.5,dk);leg(.22,.5,-.35,.16,.5,dk)}
 else if(kind==='villager'){const sk=mk(0xd8a878),rb=mk(0x7a4a2a),dr=mk(0x4a3020),ns=mk(0xc08858),bw=mk(0x3a2a1a),ey=mk(0x2a7a3a);
  box(.55,.85,.3,rb,0,1.05,0);box(.5,.55,.5,sk,0,1.72,0);box(.12,.2,.14,ns,0,1.62,.3);box(.46,.07,.04,bw,0,1.84,.26);box(.1,.07,.02,ey,-.12,1.72,.26);box(.1,.07,.02,ey,.12,1.72,.26);box(.62,.22,.26,dr,0,1.25,.22);box(.56,.3,.32,rb,0,.62,0);
  for(const sx of [-1,1]){const l=new THREE.Group();l.position.set(sx*.13,.7,0);const b=new THREE.Mesh(new THREE.BoxGeometry(.24,.7,.26),dr);b.position.y=-.35;l.add(b);g.add(l);legs.push(l)}}
 else if(kind==='unicorn'){const wh=mk(0xf5f0ff),hn=mk(0xffd040),mn=mk(0xe060d0),lg=mk(0xdddddd),bk=mk(0x222222);
  box(.6,.65,1.2,wh,0,1.05,0);box(.3,.65,.3,wh,0,1.5,.6);box(.35,.4,.6,wh,0,1.85,.85);box(.09,.45,.09,hn,0,2.28,.98);box(.12,.55,.3,mn,0,1.6,.4);box(.14,.7,.14,mn,0,1.1,-.65);box(.06,.06,.02,bk,-.14,1.9,1.16);box(.06,.06,.02,bk,.14,1.9,1.16);
  leg(-.2,.75,.45,.16,.75,lg);leg(.2,.75,.45,.16,.75,lg);leg(-.2,.75,-.45,.16,.75,lg);leg(.2,.75,-.45,.16,.75,lg)}
 else if(kind==='spider'){const bd=mk(0x2a2020),rd=mk(0xff2020),lg=mk(0x1a1414);
  box(.9,.4,1.0,bd,0,.55,0);box(.5,.4,.45,bd,0,.6,.7);box(.1,.08,.02,rd,-.12,.68,.93);box(.1,.08,.02,rd,.12,.68,.93);
  for(const [x,z] of [[-.55,.3],[.55,.3],[-.55,-.3],[.55,-.3]]){const l=new THREE.Group();l.position.set(x,.5,z);const b=new THREE.Mesh(new THREE.BoxGeometry(.7,.1,.1),lg);b.position.set(x<0?-.3:.3,-.1,0);l.add(b);g.add(l);legs.push(l)}}
 else if(kind==='dragon'){const gr=mk(0x2e8a3e),dg=mk(0x225f2c),bl=mk(0xb8e060),wg=mk(0x1f6a30),yl=mk(0xffe040),hn=mk(0x1a3a20);
  box(1.0,.9,2.2,gr,0,1.3,0);box(.8,.2,1.8,bl,0,.9,0);box(.5,.5,.9,gr,0,1.75,1.4);box(.7,.55,.8,dg,0,1.95,2.1);box(.5,.25,.5,dg,0,1.8,2.6);box(.1,.1,.02,yl,-.2,2.1,2.5);box(.1,.1,.02,yl,.2,2.1,2.5);box(.08,.3,.08,hn,-.2,2.35,1.9);box(.08,.3,.08,hn,.2,2.35,1.9);
  box(.7,.6,.9,gr,0,1.3,-1.5);box(.5,.4,.9,dg,0,1.3,-2.3);box(.3,.3,.9,dg,0,1.35,-3.1);box(.1,.25,.2,hn,0,1.75,-.6);box(.1,.25,.2,hn,0,1.75,.2);
  const wl=new THREE.Group(),wr=new THREE.Group();wl.position.set(.5,1.8,.2);wr.position.set(-.5,1.8,.2);
  const a=new THREE.Mesh(new THREE.BoxGeometry(2.4,.08,1.5),wg);a.position.x=1.2;wl.add(a);const b=new THREE.Mesh(new THREE.BoxGeometry(2.4,.08,1.5),wg);b.position.x=-1.2;wr.add(b);g.add(wl);g.add(wr);g.userData.wings=[wl,wr]}
}
const mobs=[];let mobSpawnT=0;let mobIdC=0;const ghosts=new Map();
function livePlayers(){const a=[me],now=performance.now();for(const p of peers.values())if(now-p.seen<6000)a.push(p);return a}
function amHost(){const now=performance.now();for(const [id,p] of peers)if(now-p.seen<6000&&p.v>=4&&id<me.id)return false;return true}
let wasHost=true,snapT=0;
function desecharMob(g){try{g.traverse(function(o){if(o.geometry)o.geometry.dispose();var a=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];for(var i=0;i<a.length;i++)if(a[i]&&a[i].dispose)a[i].dispose()})}catch(e){}}
function mobModel(kind){
 const g=new THREE.Group();const mats=[];
 const mk=(c)=>{const m=new THREE.MeshBasicMaterial({color:c});mats.push({m,base:new THREE.Color(c)});return m};
 const box=(w,h,d,m,x,y,z)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);b.position.set(x,y,z);g.add(b);return b};
 const legs=[];
 if(kind==='pig'){
  const pk=mk(0xf0a0a8),dk=mk(0xd87a86);
  box(.6,.55,.95,pk,0,.6,0);box(.46,.46,.42,pk,0,.7,.62);box(.22,.16,.1,dk,0,.64,.86);
  box(.07,.07,.02,mk(0x111111),-.12,.78,.84);box(.07,.07,.02,mk(0x111111),.12,.78,.84);
  for(const [x,z] of [[-.2,.3],[.2,.3],[-.2,-.3],[.2,-.3]]){const l=new THREE.Group();l.position.set(x,.35,z);const b=new THREE.Mesh(new THREE.BoxGeometry(.2,.35,.2),pk);b.position.y=-.17;l.add(b);g.add(l);legs.push(l)}
 }else if(kind!=='zombie'){buildMob2(kind,g,mk,box,legs)}else{
  const sk=mk(0x5a9a45),sh=mk(0x2a8ea0),pn=mk(0x3a3a8a),ey=mk(0x111111);
  box(.5,.7,.26,sh,0,1.05,0);const hd=box(.5,.5,.5,sk,0,1.65,0);box(.1,.08,.02,ey,-.12,1.7,.26);box(.1,.08,.02,ey,.12,1.7,.26);
  for(const sx of [-1,1]){const a=new THREE.Group();a.position.set(sx*.36,1.33,0);a.rotation.x=-1.45;const b=new THREE.Mesh(new THREE.BoxGeometry(.2,.7,.22),sk);b.position.y=-.3;a.add(b);g.add(a)}
  for(const sx of [-1,1]){const l=new THREE.Group();l.position.set(sx*.13,.7,0);const b=new THREE.Mesh(new THREE.BoxGeometry(.24,.7,.26),pn);b.position.y=-.35;l.add(b);g.add(l);legs.push(l)}
 }
 scene.add(g);return{g,mats,legs};
}
function topAt(x,z){for(let y=SY-1;y>=0;y--){const t=get(x,y,z);if(t!==0){return{y,t}}}return null}
function spawnMob(kind,ax,ay,az){
 const kd=KD[kind];if(!kd)return;let x,z,y;let home=null;const vv=wonders.find(w=>w[0]==='Aldea');if(kind==='villager'&&vv)home=[vv[1],vv[2]];
 if(ax!==undefined){x=ax;z=az;y=ay}else{
  const pl=livePlayers(),an=pl[Math.floor(Math.random()*pl.length)];
  if(kind==='villager'){if(!vv)return;const a=Math.random()*6.283,r=2+Math.random()*5;x=Math.floor(vv[1]+Math.cos(a)*r);z=Math.floor(vv[2]+Math.sin(a)*r)}
  else{const ang=Math.random()*6.283,d=(kind==='dragon'?28:(kind==='zombie'||kind==='spider')?15:12)+Math.random()*14;x=Math.floor(an.x+Math.cos(ang)*d);z=Math.floor(an.z+Math.sin(ang)*d)}
  if(x<2||z<2||x>=SX-2||z>=SZ-2)return;
  const tp=topAt(x,z);if(!tp||tp.t===WATER||tp.t===5)return;
  if(GRASSK.has(kind)&&tp.t!==1)return;
  y=tp.y+1;if(kind==='dragon')y=Math.min(SY-6,Math.max(an.y+12,tp.y+10));
  x+=.5;z+=.5}
 const md=mobModel(kind);
 mobs.push({id:me.id+'_'+(mobIdC++),kind,g:md.g,mats:md.mats,legs:md.legs,x,y,z,vy:0,kx:0,kz:0,yaw:Math.random()*6.283,hp:kd.hp,dirT:0,mv:false,half:kd.half,h:kd.h,ph:0,flash:0,atk:0,ground:false,home});
}
function spawnEgg(kind,x,y,z){if(amHost()){spawnMob(kind,x,y,z)}else pub(PFX+'/mk',JSON.stringify({k:kind,x,y,z}),false);sPlace(11,1);showTip('Huevo: '+kind)}
function killMob(m,i){burst(Math.floor(m.x),Math.floor(m.y),Math.floor(m.z),KD[m.kind].hostile?2:9,14);if(!KD[m.kind].hostile)tone(320,.2,.3,.5);else tone(120,.25,.3,.4);scene.remove(m.g);desecharMob(m.g);mobs.splice(i,1)}
function applyHit(m,d,sx,sz){m.hp-=d;m.flash=.3;const dx=m.x-sx,dz=m.z-sz,l=Math.hypot(dx,dz)||1;m.kx=dx/l*7;m.kz=dz/l*7;m.vy=4;if(m.hp<=0)killMob(m,mobs.indexOf(m))}
function onPlayerHit(buf){let d;try{d=JSON.parse(buf.toString())}catch(e){return}if(me.dead)return;
 if(typeof losClear==='function'&&!losClear(d.x,me.y+1,d.z,me.x,me.y+1,me.z))return;const dm=Math.min(6,Math.max(1,+d.d||2));hurt(dm);const dx=me.x-d.x,dz=me.z-d.z,l=Math.hypot(dx,dz)||1;me.x+=dx/l*.5;me.z+=dz/l*.5;if(collides(me.x,me.y,me.z)){me.x-=dx/l*.5;me.z-=dz/l*.5}me.vy=Math.max(me.vy,3.5);showTip(cleanName(d.f)+' te golpeó')}
function hitMob(m){let d=3;const ct=curTool();if(ct==='axe'||ct==='pick'){d=5;useTool(1)}
 if(m.peer){const pd=(ct==="axe"||ct==="pick")?5:3;swing=1;me.k++;tone(220,.1,.25,.6);pub(PFX+'/ph/'+m.id,JSON.stringify({d:pd,x:me.x,z:me.z,f:me.name}),false);return}
 swing=1;me.k++;if(!(KD[m.kind]&&KD[m.kind].hostile))tone(520,.12,.25,.6);else tone(180,.12,.25,.6);
 if(m.ghost){m.flash=.3;pub(PFX+'/mh',JSON.stringify({id:m.id,x:me.x,z:me.z,d}),false)}else applyHit(m,d,me.x,me.z)}
function onMobHit(buf){if(!amHost())return;let d;try{d=JSON.parse(buf.toString())}catch(e){return}const m=mobs.find(o=>o.id===d.id);if(m)applyHit(m,d.d||3,d.x,d.z)}
function onMobSnap(buf){if(amHost())return;let a;try{a=JSON.parse(buf.toString())}catch(e){return}if(!Array.isArray(a))return;const seen=new Set();
 for(const r of a){const id=r[0];seen.add(id);let g=ghosts.get(id);const kind=KIND_LIST[r[1]]||'pig';
  if(!g){const md=mobModel(kind);g={ghost:true,id,kind,g:md.g,mats:md.mats,legs:md.legs,x:r[2],y:r[3],z:r[4],yaw:r[5],half:KD[kind].half,h:KD[kind].h,ph:0,flash:0,atk:0,tx:r[2],ty:r[3],tz:r[4],tyaw:r[5],hp:r[6]};ghosts.set(id,g)}
  g.tx=r[2];g.ty=r[3];g.tz=r[4];g.tyaw=r[5];g.hp=r[6];if(r[7])g.flash=.15;g.seen=performance.now()}
 for(const [id,g] of ghosts)if(!seen.has(id)){scene.remove(g.g);desecharMob(g.g);ghosts.delete(id)}}
function updateGhosts(dt,k){for(const g of ghosts.values()){const px=g.x,pz=g.z;const f=Math.min(1,dt*8);g.x+=(g.tx-g.x)*f;g.y+=(g.ty-g.y)*f;g.z+=(g.tz-g.z)*f;let dy=g.tyaw-g.yaw;while(dy>Math.PI)dy-=6.283;while(dy<-Math.PI)dy+=6.283;g.yaw+=dy*f;
  const sp=Math.hypot(g.x-px,g.z-pz)/Math.max(dt,.001);g.ph+=Math.min(sp,3)*dt*3.2;const sw=Math.sin(g.ph)*(sp>.3?.7:0);
  legsAnim(g,sw);if(g.kind==='dragon'){g.flapT=(g.flapT||0)+dt*6;animWings(g)}if(KD[g.kind].hostile){
   g.atk-=dt;const dx=me.x-g.x,dz=me.z-g.z,dist=Math.hypot(dx,dz);if(!me.dead&&dist<(g.kind==='dragon'?2.2:1.15)&&Math.abs(me.y-g.y)<(g.kind==='dragon'?3:1.6)&&g.atk<=0&&losClear(g.x,g.y+1,g.z,me.x,me.y+1,me.z)){g.atk=1.1;hurtM(3);const l=dist||1;me.x+=dx/l*.6;me.z+=dz/l*.6;if(collides(me.x,me.y,me.z)){me.x-=dx/l*.6;me.z-=dz/l*.6}me.vy=Math.max(me.vy,4)}}
  g.g.position.set(g.x,g.y,g.z);g.g.rotation.y=g.yaw;g.flash=Math.max(0,g.flash-dt);
  for(const o of g.mats){o.m.color.copy(o.base).multiplyScalar(light);if(g.flash>0)o.m.color.lerp(new THREE.Color(0xff2020),0.6)}}}
function mobsTick(dt,k){const h=amHost();
 if(h&&!wasHost){for(const g of ghosts.values()){scene.remove(g.g);desecharMob(g.g)}ghosts.clear()}
 if(!h&&wasHost){for(const m of mobs){scene.remove(m.g);desecharMob(m.g)}mobs.length=0}
 wasHost=h;
 if(h){updateMobs(dt,k);snapT-=dt;if(snapT<=0&&peers.size>0){snapT=.25;pub(PFX+'/m',JSON.stringify(mobs.map(m=>[m.id,KIND_LIST.indexOf(m.kind),+m.x.toFixed(2),+m.y.toFixed(2),+m.z.toFixed(2),+m.yaw.toFixed(2),m.hp,m.flash>0?1:0])),false)}}
 else updateGhosts(dt,k)}
function mobTarget(){
 const dir=new THREE.Vector3();aimDir(dir);const o=camera.position;let best=null,bt=1e9;
 const tgs=mobs.concat([...ghosts.values()]);{const now=performance.now();for(const [pid,p] of peers)if(now-p.seen<6000)tgs.push({peer:true,id:pid,kind:'player',x:p.x,y:p.y,z:p.z,half:.55,h:1.9})}for(const bb of bots){if(bb.caido)continue;tgs.push({bot:true,botRef:bb,id:bb.id,kind:"bot",x:bb.x,y:bb.y,z:bb.z,half:.45,h:1.85})}
 for(const m of tgs){const cx=m.x-o.x,cy=m.y+m.h/2-o.y,cz=m.z-o.z;const t=cx*dir.x+cy*dir.y+cz*dir.z;if(t<0||t>3.8)continue;
  const px=cx-dir.x*t,py=cy-dir.y*t,pz=cz-dir.z*t;if(Math.hypot(px,py,pz)<m.half+(aim?0.55:0.3)&&t<bt){bt=t;best=m}}
 if(best&&raycast(Math.max(0.2,bt-0.3)))return null;return best;
}
function mobSealed(m){
 for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]])if(!collides(m.x+dx*0.95,m.y,m.z+dz*0.95,m.half,m.h))return false;
 return true
}
function mobUnstick(m){
 for(const dy of [0,-1,1,2,-2])for(let r=1;r<=3;r++)for(let a=0;a<12;a++){const ang=a*Math.PI/6;
  const nx=m.x+Math.cos(ang)*r,nz=m.z+Math.sin(ang)*r,ny=m.y+dy;
  if(ny<2)continue;
  if(!collides(nx,ny,nz,m.half,m.h)&&solidAt(nx,ny-0.1,nz)){m.x=nx;m.y=ny;m.z=nz;m.vy=0;m.kx=0;m.kz=0;m.stuckT=0;m.avoidT=0;m.dirT=0;return true}
 }
 return false
}
function updateMobs(dt,k){
 const nightT=k<0.35;
 mobSpawnT-=dt;if(mobSpawnT<=0){mobSpawnT=2;if(!(window.MUNDOS&&MUNDOS.mobsMotor&&MUNDOS.mobsMotor[WORLD])){}else{
  const cnt=q=>{let n=0;for(const m of mobs)if(m.kind===q)n++;return n};const np=livePlayers().length;
  const ok=k=>{const A=window.MUNDOS&&MUNDOS.animales;if(!A)return true;const L=A[WORLD];return !!L&&L.indexOf(k)>=0};
  if(ok('pig')&&cnt('pig')<2+np)spawnMob('pig');if(ok('cow')&&cnt('cow')<2+np)spawnMob('cow');if(ok('sheep')&&cnt('sheep')<2+np)spawnMob('sheep');
  {const vv=wonders.find(w=>w[0]==='Aldea');if(ok('villager')&&vv&&cnt('villager')<5&&livePlayers().some(p=>Math.hypot(p.x-vv[1],p.z-vv[2])<55))spawnMob('villager')}
  if(ok('unicorn')&&!nightT&&cnt('unicorn')<1&&Math.random()<.25)spawnMob('unicorn');
  if(nightT&&DIFF>0){const f=[0,.5,1,1.5][DIFF];if(ok('zombie')&&cnt('zombie')<Math.ceil((2+2*np)*f))spawnMob('zombie');if(ok('spider')&&cnt('spider')<Math.ceil((1+np)*f))spawnMob('spider');if(ok('dragon')&&cnt('dragon')<(DIFF>=3?2:1)&&Math.random()<(DIFF===1?.15:.4))spawnMob('dragon')}}}
 for(let i=mobs.length-1;i>=0;i--){const m=mobs[i];
  let tp=me,bd=1e9;for(const q of livePlayers()){const dd=Math.hypot(q.x-m.x,q.z-m.z);if(dd<bd){bd=dd;tp=q}}
  const dx=tp.x-m.x,dz=tp.z-m.z,dist=bd;
  if(dist>70||(DIFF===0&&KD[m.kind].hostile)){scene.remove(m.g);desecharMob(m.g);mobs.splice(i,1);continue}
  if(m.kind==='dragon'){m.ang=(m.ang||Math.random()*6.28)+dt*.5;let tx,ty,tz;if(m.dive>0){m.dive-=dt;tx=tp.x;ty=tp.y+1;tz=tp.z}else{tx=tp.x+Math.cos(m.ang)*14;tz=tp.z+Math.sin(m.ang)*14;ty=tp.y+10;if(Math.random()<dt*.12)m.dive=3.5}
   const ddx=tx-m.x,ddy=ty-m.y,ddz=tz-m.z,dl=Math.hypot(ddx,ddy,ddz)||1,spd=m.dive>0?6:4;{const nx=m.x+ddx/dl*spd*dt,ny=Math.max(2,Math.min(SY-3,m.y+ddy/dl*spd*dt)),nz=m.z+ddz/dl*spd*dt;if(!solidBox(nx,ny,nz,.8)){m.x=nx;m.y=ny;m.z=nz}else if(!solidBox(m.x,m.y+spd*dt*.8,m.z,.8)){m.y=Math.min(SY-3,m.y+spd*dt*.8);m.dive=0}else{m.dive=0;m.ang=(m.ang||0)+1.5}}m.yaw=Math.atan2(ddx,ddz);
   m.atk-=dt;if(tp===me&&!me.dead&&Math.hypot(me.x-m.x,me.z-m.z)<2.2&&Math.abs(me.y-m.y)<3&&m.atk<=0&&losClear(m.x,m.y+1,m.z,me.x,me.y+1,me.z)){m.atk=1.5;hurtM(4);me.vy=Math.max(me.vy,5)}
   if(k>0.6){m.hp-=dt*1.5;m.flash=.15;if(m.hp<=0){killMob(m,i);continue}}
   m.flapT=(m.flapT||0)+dt*6;animWings(m);m.g.position.set(m.x,m.y,m.z);m.g.rotation.y=m.yaw;m.flash=Math.max(0,m.flash-dt);
   for(const o of m.mats){o.m.color.copy(o.base).multiplyScalar(light);if(m.flash>0)o.m.color.lerp(new THREE.Color(0xff2020),0.6)}
   continue}
  if(m.kind==='zombie'&&k>0.6&&get(Math.floor(m.x),Math.floor(m.y+.3),Math.floor(m.z))!==WATER){m.hp-=dt*2.2;m.flash=.15;if(Math.random()<dt*8)burst(Math.floor(m.x),Math.floor(m.y+1),Math.floor(m.z),3,2);if(m.hp<=0){killMob(m,i);continue}}
  if(collides(m.x,m.y,m.z,m.half,m.h))mobUnstick(m);
  m.sealChk=(m.sealChk||0)+dt;
  if(m.sealChk>=0.25){m.sealChk=0;if(mobSealed(m)){m.sealT=(m.sealT||0)+0.25;if(m.sealT>=2.5){mobUnstick(m);m.sealT=0;m.ax=m.x;m.az=m.z;m.noProg=0}}else m.sealT=0}
  let sp=0;
  if((m.kind==='zombie'||m.kind==='spider')&&dist<20&&(tp!==me||!me.dead)){m.yaw=Math.atan2(dx,dz);sp=KD[m.kind].sp;
   m.atk-=dt;if(tp===me&&dist<1.15&&Math.abs(me.y-m.y)<1.6&&m.atk<=0&&losClear(m.x,m.y+1,m.z,me.x,me.y+1,me.z)){m.atk=1.1;hurtM(3);me.vx+=0;const l=dist||1;me.x+=dx/l*0.6;me.z+=dz/l*0.6;if(collides(me.x,me.y,me.z)){me.x-=dx/l*0.6;me.z-=dz/l*0.6}me.vy=Math.max(me.vy,4)}}
  else if(m.kind==='villager'){
     if(!m.job){const vv=wonders.find(w=>w[0]==='Aldea');const b=vv?[vv[1],vv[2]]:[me.x,me.z];const a=Math.random()*6.283,r=5+Math.random()*6;
      m.homeP=b;m.job=[b[0]+Math.cos(a)*r,b[1]+Math.sin(a)*r];m.st='job';m.timer=7+Math.random()*4}
     const nightV=k<0.35;
     const tgt=(nightV||m.st==='home')?m.homeP:m.job;
     const vdx=tgt[0]-m.x,vdz=tgt[1]-m.z,vd=Math.hypot(vdx,vdz);
     if(vd<2.5)m.side=undefined;if(m.detourT>0){m.detourT-=dt;m.yaw=m.detourYaw;sp=KD.villager.sp*0.95}else if(vd>1.3){const base=Math.atan2(vdx,vdz);if(m.rodeoT>0){m.rodeoT-=dt;if(m.side===undefined)m.side=Math.random()<0.5?1:-1;m.yaw=base+m.side*1.35}else m.yaw=base;sp=KD.villager.sp*0.95}
     else{sp=0;if(!nightV){m.timer-=dt;if(m.timer<=0){m.st=(m.st==='home')?'job':'home';m.timer=7+Math.random()*5}}}
    }  else{m.dirT-=dt;if(m.dirT<=0){m.dirT=2+Math.random()*4;m.mv=Math.random()<(m.kind==='villager'?0.8:0.6);m.yaw=Math.random()*6.283;if(m.home&&Math.hypot(m.home[0]-m.x,m.home[1]-m.z)>11)m.yaw=Math.atan2(m.home[0]-m.x,m.home[1]-m.z)}sp=m.mv?KD[m.kind].sp:0}
  let vx=Math.sin(m.yaw)*sp+m.kx,vz=Math.cos(m.yaw)*sp+m.kz;
  if(m.ground&&(vx||vz)){const sA=soporteFirme(Math.floor(m.x+vx*0.45),Math.floor(m.z+vz*0.45),m.y+0.6);if(!sA||sA.y+1<m.y-0.9){vx=0;vz=0;m.yaw+=1.9*dt;if(m.kind==="villager"){if(m.side===undefined)m.side=Math.random()<0.5?1:-1;m.roodeoT=1.6}}}m.kx*=Math.max(0,1-dt*6);m.kz*=Math.max(0,1-dt*6);
  const inW=get(Math.floor(m.x),Math.floor(m.y+.3),Math.floor(m.z))===WATER;
  const deepW=inW&&get(Math.floor(m.x),Math.floor(m.y+m.h*0.8),Math.floor(m.z))===WATER;
  m.vy-=(inW?6:26)*dt;if(inW&&m.vy<-2)m.vy=-2;if(deepW&&m.kind!=='zombie')m.vy=Math.max(m.vy,2.6);
  if(m.air===undefined)m.air=240;
  if(deepW){m.air-=dt*20;if(m.air<=0){m.hp-=dt*2;m.flash=0.15;if(m.hp<=0){killMob(m,i);continue}}}
  else if(m.air<240)m.air=Math.min(240,m.air+dt*60);
  if(m.avoidT>0){m.avoidT-=dt;m.yaw+=m.avoidDir*2.4*dt}
  let blk=0;
  let nx=m.x+vx*dt;if(collides(nx,m.y,m.z,m.half,m.h)){if(sp>0){if(m.kind==='spider')m.vy=Math.max(m.vy,5.5);else if(m.ground&&!(inW&&m.kind==='zombie'))m.vy=inW?4:8}nx=m.x;blk=1}m.x=nx;
  let nz=m.z+vz*dt;if(collides(m.x,m.y,nz,m.half,m.h)){if(sp>0){if(m.kind==='spider')m.vy=Math.max(m.vy,5.5);else if(m.ground&&!(inW&&m.kind==='zombie'))m.vy=inW?4:8}nz=m.z;blk=1}m.z=nz;
  if(sp>0&&blk){m.stuckT=(m.stuckT||0)+dt;if(m.stuckT>0.45&&!(m.avoidT>0)){m.stuckT=0;if(m.avoidDir===undefined)m.avoidDir=Math.random()<0.5?1:-1;m.avoidT=0.7+Math.random()*0.3;if(m.kind==="villager"){if(m.side===undefined)m.side=Math.random()<0.5?1:-1;m.rodeoT=1.8}}else if(!(m.avoidT>0))m.avoidDir=undefined}else{m.stuckT=0;if(!(m.avoidT>0))m.avoidDir=undefined}
  if(m.ax===undefined){m.ax=m.x;m.az=m.z;m.anchT=0;m.noProg=0}
  m.anchT+=dt;
  if(Math.hypot(m.x-m.ax,m.z-m.az)>0.7){m.ax=m.x;m.az=m.z;m.noProg=0;m.anchT=0}
  else if(m.anchT>=1.5&&(blk||sp>0)){m.anchT=0;m.noProg++;
   if(m.noProg>=2&&mobSealed(m)){mobUnstick(m);m.noProg=0;m.ax=m.x;m.az=m.z}
   else{m.avoidT=0;m.stuckT=0;if(m.escDir===undefined)m.escDir=Math.random()<0.5?1:-1;m.yaw+=m.escDir*1.9;if(m.kind==="villager"){if(m.side===undefined)m.side=Math.random()<0.5?1:-1;m.rodeoT=1.8}if(m.ground&&!collides(m.x,m.y+1.2,m.z,m.half,m.h))m.vy=8}
  }
  let ny=m.y+m.vy*dt;if(collides(m.x,ny,m.z,m.half,m.h)){if(m.vy<0){const sy=Math.floor(ny)+1;if(!collides(m.x,sy,m.z,m.half,m.h))m.y=sy;m.ground=true}m.vy=0}else{m.y=ny;m.ground=false}
  if(m.y<-5){const hx=m.home?m.home[0]:Math.floor(me.x),hz=m.home?m.home[1]:Math.floor(me.z);const s3=soporteFirme(hx,hz);m.x=hx+0.5;m.z=hz+0.5;m.y=(s3?s3.y:14)+1.2;m.vy=0;m.ground=false;continue}
  if(WORLD!=='plano'){m.x=Math.max(1.6,Math.min(SX-1.6,m.x));m.z=Math.max(1.6,Math.min(SZ-1.6,m.z))}
  m.ph+=sp*dt*3.2;const sw=Math.sin(m.ph)*(sp>0?.7:0);
  legsAnim(m,inW?sw*0.3:sw);
  m.g.position.set(m.x,m.y,m.z);m.g.rotation.y=m.yaw;
  m.flash=Math.max(0,m.flash-dt);
  for(const o of m.mats){o.m.color.copy(o.base).multiplyScalar(light);if(m.flash>0)o.m.color.lerp(new THREE.Color(0xff2020),0.6)}
 }
}

// ================= Acciones (romper manteniendo, poner con toque) =================
const brk={holding:false,tx:-1,ty:-1,tz:-1,prog:0,tick:0,cool:0};
function curTool(){const it=TYPES[me.hot[me.slot]];return !!(it&&it.tool&&me.dur[me.slot]>0)?it.tool:null}
function useTool(n){const sl=me.slot,it=TYPES[me.hot[sl]];if(!it.tool)return;me.dur[sl]-=n;if(me.dur[sl]<=0){showTip(it.n+' roto');tone(150,.2,.3,.5);me.hot[sl]=1;me.dur[sl]=0}refreshBar()}
// --- modo sin destruccion + permisos por jugador ---
let NOBREAK=false;const PERM=new Map();
function soyAdmin(){try{return (me.name||'').trim().toLowerCase()==='sam'}catch(e){return false}}
function permOf(n){const k=(n||'').trim();if(!PERM.has(k))PERM.set(k,{r:true,p:true});return PERM.get(k)}
function puedeRomper(){if(NOBREAK)return false;return permOf(me.name).r!==false}
function puedePoner(){if(NOBREAK)return false;return permOf(me.name).p!==false}
function setNoBreak(v){NOBREAK=!!v;pub(PFX+'/g/nb',NOBREAK?'1':'0',true);try{refreshSet()}catch(e){}showTip(NOBREAK?'Romper y poner bloques: BLOQUEADO para todos':'Romper y poner bloques: PERMITIDO para todos')}
function setPerm(n,key,v){const q=permOf(n);q[key]=!!v;pub(PFX+'/g/p/'+encodeURIComponent(n),JSON.stringify(q),true);try{refreshSet()}catch(e){}showTip('Permiso de '+n+': '+key+'='+(v?'si':'no'))}
function doBreakAt(x,y,z){
 if(!puedeRomper()){brk.holding=false;showTip("Romper está bloqueado en este mundo (Ajustes)");return}
 const t=get(x,y,z);if(!t||t===WATER||y<=0)return;
 setBlock(x,y,z,0);burst(x,y,z,t,16);sBreak(t,1);me.k++;swing=1;
 if(me.mode!=='creative'){const dr=(t in DROP)?DROP[t]:t;if(dr){addInv(dr,1);showTip('+1 '+(TYPES[dr]||{}).n);refreshBar();buildInv()}}
 pub(PFX+'/b/'+x+'/'+y+'/'+z,'0',true);
 try{settleWater(x,z,6,220)}catch(e){}
 if(curTool()&&curTool()===TOOLOF[t])useTool(1);
 if(t===15){chests.delete(x+','+y+','+z);pub(PFX+'/c/'+x+'/'+y+'/'+z,'',true)}
 for(const [dx,dy,dz] of [[1,0,0],[-1,0,0],[0,1,0],[0,0,1],[0,0,-1]])if(get(x+dx,y+dy,z+dz)===WATER){startFlow(x+dx,y+dy,z+dz)}
}
// --- asentar el agua: la que tiene aire debajo cae, y la que queda colgando se quita ---
// --- agua suelta: cae, se extiende y se adelgaza hasta contenerse o desaparecer ---
const SW=new Map();let drainScan=0,drainAcc=0,drainCompT=0;
const DIRS6=[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0],[0,-1,0]];
function wIs(x,y,z){return inb(x,y,z)&&world[idx(x,y,z)]===WATER}
function inBuilt(x,y,z){for(const e of builtList){if(x>=e.x0-1&&x<=e.x0+e.w&&z>=e.z0-1&&z<=e.z0+e.d&&y>=e.hb)return true}return false}
function swKey(x,y,z){return x+','+y+','+z}
function swPut(x,y,z,life){const k=swKey(x,y,z);if(!SW.has(k)&&SW.size<200)SW.set(k,{x,y,z,life,done:false})}
function swKill(c){SW.delete(swKey(c.x,c.y,c.z));if(get(c.x,c.y,c.z)===WATER){setBlock(c.x,c.y,c.z,0);pub(PFX+'/b/'+c.x+'/'+c.y+'/'+c.z,'0',true)}}
// un bloque suelto = una vena de agua de 6 celdas o menos, toda por encima del nivel del mar
function drainCompScan(){
 const cx=Math.floor(me.x),cz=Math.floor(me.z),R=22,seen=new Set();
 for(let dx=-R;dx<=R;dx++)for(let dz=-R;dz<=R;dz++){
  const x=cx+dx,z=cz+dz;
  if(x<2||z<2||x>=SX-2||z>=SZ-2)continue;
  for(let y=SEA+1;y<SY-1;y++){
   if(!wIs(x,y,z))continue;
   const k0=swKey(x,y,z);if(seen.has(k0))continue;
   seen.add(k0);const comp=[[x,y,z]];const st=[x,y,z];let big=false;
   while(st.length){
    const cz2=st.pop(),cy2=st.pop(),cx2=st.pop();
    for(const d of DIRS6){
     const nx=cx2+d[0],ny=cy2+d[1],nz=cz2+d[2];
     if(ny<=SEA||ny>=SY-1||nx<1||nz<1||nx>=SX-1||nz>=SZ-1)continue;
     if(!wIs(nx,ny,nz))continue;
     const kk=swKey(nx,ny,nz);if(seen.has(kk))continue;
     seen.add(kk);comp.push([nx,ny,nz]);st.push(nx,ny,nz);
     if(comp.length>6){big=true;break}
    }
    if(big)break;
   }
   if(big)continue;
   if(comp.some(c=>inBuilt(c[0],c[1],c[2])))continue;
   for(const c of comp)swPut(c[0],c[1],c[2],2.2);
  }
 }
}
function drainTick(dt){
 drainAcc+=dt;if(drainAcc<0.12)return;const step=drainAcc;drainAcc=0;
 drainCompT+=step;if(drainCompT>0.5&&SW.size<120){drainCompT=0;drainCompScan()}
 let n=0;
 for(const c of [...SW.values()]){
  if(n>=6)break;n++;
  if(!wIs(c.x,c.y,c.z)){SW.delete(swKey(c.x,c.y,c.z));continue}
  if(inBuilt(c.x,c.y,c.z)){SW.delete(swKey(c.x,c.y,c.z));continue}
  const below=get(c.x,c.y-1,c.z);
  if(c.y-1>SEA&&below===0){
   setBlock(c.x,c.y-1,c.z,WATER);pub(PFX+'/b/'+c.x+'/'+(c.y-1)+'/'+c.z,String(WATER),true);
   setBlock(c.x,c.y,c.z,0);pub(PFX+'/b/'+c.x+'/'+c.y+'/'+c.z,'0',true);
   SW.delete(swKey(c.x,c.y,c.z));swPut(c.x,c.y-1,c.z,c.life);continue}
  if(below===WATER&&!SW.has(swKey(c.x,c.y-1,c.z))){SW.delete(swKey(c.x,c.y,c.z));continue}
  if(!c.done&&c.life>1.25){
   c.done=true;
   for(const dd of [[1,0],[-1,0],[0,1],[0,-1]]){
    const nx=c.x+dd[0],nz=c.z+dd[1];
    if(!inb(nx,c.y,nz)||get(nx,c.y,nz)!==0||inBuilt(nx,c.y,nz))continue;
    const nb=get(nx,c.y-1,nz);
    if(nb===0||nb===WATER)continue;
    setBlock(nx,c.y,nz,WATER);pub(PFX+'/b/'+nx+'/'+c.y+'/'+nz,String(WATER),true);
    swPut(nx,c.y,nz,c.life*0.62)}
  }
 }
 for(const c of [...SW.values()]){c.life-=step*0.75;if(c.life<=0)swKill(c)}
}
const ZONAS_AGUA_SEGURA=[];
function enZonaAguaSegura(x,z){for(const r of ZONAS_AGUA_SEGURA){if(x>=r.x0&&x<=r.x1&&z>=r.z0&&z<=r.z1)return true}return false}
function aguaProtegida(x,y,z){
 if(get(x,y-1,z)===21)return true;
 if(enZonaAguaSegura(x,z))return true;
 for(const e of builtList){if(x>=e.x0-1&&x<=e.x0+e.w&&z>=e.z0-1&&z<=e.z0+e.d&&y>=e.hb-1)return true}
 return false}
const ZONA_PRUEBAS={x0:90,x1:110,z0:90,z1:110};
function enZonaPruebas(x,z){return x>=ZONA_PRUEBAS.x0&&x<=ZONA_PRUEBAS.x1&&z>=ZONA_PRUEBAS.z0&&z<=ZONA_PRUEBAS.z1}
function limpiezaPermitida(x0,z0,x1,z1){if(WORLD!=='plano')return false;return enZonaPruebas(x0,z0)&&enZonaPruebas(x1,z1)}
function limpiarDerrame(lista){
 if(WORLD!=='plano'){console.log('[derrame] abortado: la limpieza solo corre en el mundo plano');return 0}
 const fuera=lista.filter(c=>!enZonaPruebas(c[0],c[2]));
 if(fuera.length){console.log('[derrame] abortado: '+fuera.length+' bloques fuera de la zona de pruebas');return 0}
 let n=0;const prot=[];
 for(const c of lista){const x=c[0],y=c[1],z=c[2];
  if(get(x,y,z)!==WATER)continue;
  if(aguaProtegida(x,y,z)){prot.push(x+','+y+','+z);continue}
  setBlock(x,y,z,0);pub(PFX+'/b/'+x+'/'+y+'/'+z,'0',true);n++}
 if(n||prot.length)console.log('[derrame] quitados '+n+' | protegidos '+prot.length+(prot.length?' ('+prot.join(' ')+')':''));
 return n}
function cleanStrayWater(){if(WORLD==='bob')return 0;
 // Mundo plano: la limpieza automatica queda APAGADA a proposito (el agua que pone un jugador no se toca).
 if(WORLD==='plano')return 0;
 const seen=new Set();let removed=0;const log=[];
 for(let y=SEA+1;y<SY-1;y++)for(let x=2;x<SX-2;x++)for(let z=2;z<SZ-2;z++){
  if(world[idx(x,y,z)]!==WATER)continue;
  const k0=x+','+y+','+z;if(seen.has(k0))continue;
  seen.add(k0);const comp=[[x,y,z]];const st=[x,y,z];let big=false;
  while(st.length){
   const cz2=st.pop(),cy2=st.pop(),cx2=st.pop();
   for(const d of [[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0],[0,-1,0]]){
    const nx=cx2+d[0],ny=cy2+d[1],nz=cz2+d[2];
    if(ny<=SEA||ny>=SY-1||nx<1||nz<1||nx>=SX-1||nz>=SZ-1)continue;
    if(world[idx(nx,ny,nz)]!==WATER)continue;
    const kk=nx+','+ny+','+nz;if(seen.has(kk))continue;
    seen.add(kk);comp.push([nx,ny,nz]);st.push(nx,ny,nz);
    if(comp.length>6){big=true;break}
   }
   if(big)break;
  }
  if(big)continue;
  if(comp.some(c=>inBuilt(c[0],c[1],c[2])))continue;
  for(const c of comp){setBlock(c[0],c[1],c[2],0);pub(PFX+'/b/'+c[0]+'/'+c[1]+'/'+c[2],'0',true);removed++;log.push(c.join(','))}
 }
 if(removed)console.log('[agua suelta] limpiados '+removed+' bloques: '+log.join(' '));
 return removed;
}
function settleWater(cx,cz,r,budget){
 budget=budget||250;let cambios=0;
 const x0=Math.max(1,cx-r),x1=Math.min(SX-2,cx+r),z0=Math.max(1,cz-r),z1=Math.min(SZ-2,cz+r);
 for(let pass=0;pass<4;pass++){
  let ch=0;
  for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++)for(let y=2;y<=SY-2;y++){
   if(get(x,y,z)!==WATER)continue;
   if(get(x,y-1,z)===0){setBlock(x,y,z,0);pub(PFX+'/b/'+x+'/'+y+'/'+z,'0',true);setWaterAt(x,y-1,z);ch++;cambios++;if(cambios>=budget)return cambios}
  }
  for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++)for(let y=1;y<SY-1;y++){
   if(get(x,y,z)!==WATER)continue;
   const up=get(x,y+1,z),dn=get(x,y-1,z);
   if(dn===0&&up!==WATER&&get(x+1,y,z)!==WATER&&get(x-1,y,z)!==WATER&&get(x,y,z+1)!==WATER&&get(x,y,z-1)!==WATER){
    setBlock(x,y,z,0);pub(PFX+'/b/'+x+'/'+y+'/'+z,'0',true);ch++;cambios++;if(cambios>=budget)return cambios
   }
  }
  if(!ch)break;
 }
 return cambios}
let lastSettle=0;
// agua que fluye
const flowQ=[];let flowT=0;
function startFlow(x,y,z){flowQ.push({x,y,z,d:0,b:{n:140}})}
function setWaterAt(x,y,z,lvl){setBlock(x,y,z,WATER);aguaLvl.set(aguaKey(x,y,z),lvl===undefined?8:lvl);pub(PFX+'/b/'+x+'/'+y+'/'+z,String(WATER),true);if(floodOn)floodCells.add(x+','+y+','+z);try{if(flowQ.length<400)flowQ.push({x:x,y:y,z:z})}catch(e){}}
function updateFlow(dt){
 flowT-=dt;if(flowT>0||!flowQ.length)return;flowT=.18;
 const presupuesto=8;
 for(let n=0;n<presupuesto&&flowQ.length;n++){
  const c=flowQ.shift();if(!c)continue;
  if(get(c.x,c.y,c.z)!==WATER){aguaLvl.delete(aguaKey(c.x,c.y,c.z));continue}
  const lvl=aguaNivel(c.x,c.y,c.z);
  const below=c.y>1?get(c.x,c.y-1,c.z):1;
  if(below===0){setWaterAt(c.x,c.y-1,c.z,lvl);continue}
  if(below===WATER&&lvl<8){setBlock(c.x,c.y,c.z,0);aguaLvl.delete(aguaKey(c.x,c.y,c.z));pub(PFX+'/b/'+c.x+'/'+c.y+'/'+c.z,'0',true);continue}
  if(lvl>1&&aguaLvl.size<900){
   for(const dd of [[1,0],[-1,0],[0,1],[0,-1]]){
    const nx=c.x+dd[0],nz=c.z+dd[1];
    if(!inb(nx,c.y,nz))continue;
    if(get(nx,c.y,nz)!==0)continue;
    const abajo=get(nx,c.y-1,nz);
    if(abajo===0)continue;
    const actual=aguaLvl.get(aguaKey(nx,c.y,nz));
    if(actual!==undefined&&actual>=lvl-1)continue;
    setWaterAt(nx,c.y,nz,lvl-1);
   }
  }
 }
 if(flowQ.length>600)flowQ.length=600;
}
// cofres
const chests=new Map();
for(const c of structChests){const a=c[3].slice();while(a.length<9)a.push(0);chests.set(c[0]+','+c[1]+','+c[2],a)}
function chestPub(k,a){const [x,y,z]=k.split(',');pub(PFX+'/c/'+x+'/'+y+'/'+z,JSON.stringify(a),true)}
let chestKey=null;
function chestRender(){const g=$('chgrid');g.innerHTML='';const a=chests.get(chestKey)||new Array(9).fill(0);
 a.forEach((t,i)=>{const b=document.createElement('button');if(t)b.appendChild(icon(t));b.addEventListener('click',()=>{if(!t)return;const arr=chests.get(chestKey)||new Array(9).fill(0);const tt=arr[i];if(!tt)return;arr[i]=0;chests.set(chestKey,arr);chestPub(chestKey,arr);me.hot[me.slot]=tt;me.dur[me.slot]=(TYPES[tt]||{}).dur||0;refreshBar();chestRender()});g.appendChild(b)})}
function openChest(x,y,z){chestKey=x+','+y+','+z;if(!chests.has(chestKey))chests.set(chestKey,new Array(9).fill(0));chestRender();$('chest').style.display='flex';brk.holding=false}
$('chput').addEventListener('click',()=>{if(!chestKey)return;const arr=chests.get(chestKey)||new Array(9).fill(0);const t=me.hot[me.slot];if(!t||!TYPES[t]||(TYPES[t]||{}).tool||(TYPES[t]||{}).noBloque){showTip('Las herramientas no caben');return}const i=arr.indexOf(0);if(i<0){showTip('Cofre lleno');return}arr[i]=t;chests.set(chestKey,arr);chestPub(chestKey,arr);chestRender()});
$('chclose').addEventListener('click',()=>{$('chest').style.display='none'});
function doPlace(){
 if(me.dead)return;
 if(pendingBuild){const hh=raycast(80);if(!hh){showTip('Apunta al suelo y toca');return}const nm=pendingBuild;if(nm==='__DEL__'||nm==='__MOVE__'){const e=builtList.find(q=>hh.x>=q.x0-1&&hh.x<=q.x0+q.w&&hh.z>=q.z0-1&&hh.z<=q.z0+q.d+3);if(!e){showTip('Ahí no hay una construcción tuya. Toca una construida desde 🏗');return}pendingBuild=nm==='__MOVE__'?e.name:null;if(!pendingBuild)bBuild.style.background='';removeStruct(e,false,true);if(pendingBuild)showTip('Toca el suelo del nuevo lugar para '+pendingBuild);return}pendingBuild=null;bBuild.style.background='';buildStruct(nm,hh.x,hh.z,false);return}const h=raycast(6);const mt=mobTarget();if(mt&&(!h||Math.hypot(h.x+.5-me.x,h.z+.5-me.z)>Math.hypot(mt.x-me.x,mt.z-me.z)+0.2)){if(mt.bot)hitBot(mt.botRef);else hitMob(mt);return}
 swing=1;if(!h)return;
 if(get(h.x,h.y,h.z)===15){openChest(h.x,h.y,h.z);return}
 {const g=get(h.x,h.y,h.z);if(g===30||g===31){const nt=g===30?31:30;const dcols=[[h.x,h.z]];
  // puerta doble estilo Minecraft: si hay otra puerta pegada (mismo estado), se abre/cierra junta
  for(const dd of [[1,0],[-1,0],[0,1],[0,-1]]){if(get(h.x+dd[0],h.y,h.z+dd[1])===g){dcols.push([h.x+dd[0],h.z+dd[1]]);break}}
  for(const dc of dcols)for(const dy of[-1,0,1]){const yy=h.y+dy;const gg=get(dc[0],yy,dc[1]);if(dy===0||gg===g){setBlock(dc[0],yy,dc[1],nt);pub(PFX+'/b/'+dc[0]+'/'+yy+'/'+dc[1],String(nt),true)}}
  // curar puertas viejas de 1 cubo: si abajo no hay puerta y arriba hay aire, completar el segundo bloque
  for(const dc of dcols){const blw=get(dc[0],h.y-1,dc[1]);if(blw!==30&&blw!==31&&get(dc[0],h.y+1,dc[1])===0){setBlock(dc[0],h.y+1,dc[1],nt);pub(PFX+'/b/'+dc[0]+'/'+(h.y+1)+'/'+dc[1],String(nt),true)}}
  sPlace(11,1);return}}
 const {px:x,py:y,pz:z}=h;if(!inb(x,y,z)&&!(WORLD==='plano'&&y>=0&&y<SY))return;
 const cur=get(x,y,z);if(cur!==0&&cur!==WATER)return;
 if(!puedePoner()){showTip('Poner bloques está bloqueado en este mundo (Ajustes)');return}
 const t=me.hot[me.slot];if(!t||!TYPES[t]||(TYPES[t]||{}).tool||(TYPES[t]||{}).noBloque)return;
 if(me.mode!=='creative'&&!(me.inv[t]>0)){showTip('No tienes '+(TYPES[t]||{}).n+'. Rompe bloques para conseguirlos');return}
 if((TYPES[t]||{}).egg){spawnEgg((TYPES[t]||{}).egg,x+.5,y,z+.5);me.k++;useInv(t);return}
 if(inb(x,y,z))world[idx(x,y,z)]=t;else ext.set(x+','+y+','+z,t);const hit=collides(me.x,me.y,me.z);if(inb(x,y,z))world[idx(x,y,z)]=cur;else ext.set(x+','+y+','+z,cur);if(hit)return;
 if(t===30){const up=get(x,y+1,z);if(up!==0)return;setBlock(x,y+1,z,30);pub(PFX+'/b/'+x+'/'+(y+1)+'/'+z,'30',true)}
 setBlock(x,y,z,t);sPlace(t,1);me.k++;useInv(t);try{dispatchEvent(new CustomEvent('mc:bloque',{detail:t}))}catch(e){}
 pub(PFX+'/b/'+x+'/'+y+'/'+z,String(t),true);
 if(t===WATER)startFlow(x,y,z);
}
// ================= Elegir construcciones =================
function mEntrance(xc,zw,hb){
 for(let y=1;y<=3;y++){Sb(xc-1,hb+y,zw,20);Sb(xc+1,hb+y,zw,20)}
 for(let x=xc-2;x<=xc+2;x++){Sb(x,hb+3,zw,20)}
 Sb(xc-2,hb+1,zw,20);Sb(xc-2,hb+2,zw,20);Sb(xc+2,hb+1,zw,20);Sb(xc+2,hb+2,zw,20);
 Sb(xc,hb+1,zw,30);Sb(xc,hb+2,zw,30);
 for(let x=xc-2;x<=xc+2;x++){for(let z=zw+1;z<=zw+2;z++)Sb(x,hb+4,z,21);Sb(x,hb+4,zw+3,26)}
 Sb(xc-2,hb+3,zw+1,29);Sb(xc+2,hb+3,zw+1,29);Sb(xc,hb+3,zw+1,29);
 for(let z=zw+1;z<=zw+3;z++)for(let x=xc-1;x<=xc+1;x++)Sb(x,hb,z,20);
 Sb(xc-2,hb+1,zw+2,21);Sb(xc+2,hb+1,zw+2,21);Sb(xc-2,hb+2,zw+2,28);Sb(xc+2,hb+2,zw+2,0);
}
function mHouse(x0,z0,hb){const w=13,d=11;flat(x0,z0,w,d,hb,1);
 fillBox(x0,hb,z0,x0+w-1,hb,z0+d-1,21);
 // planta baja 11x9
 for(let y=1;y<=4;y++)for(let x=x0;x<=x0+10;x++)for(let z=z0;z<=z0+8;z++){const e=(x===x0||x===x0+10||z===z0||z===z0+8);if(!e)continue;const corner=(x===x0||x===x0+10)&&(z===z0||z===z0+8);Sb(x,hb+y,z,(corner||y===4)?21:(z===z0+8||x===x0+10?22:21))}
 fillBox(x0,hb+5,z0,x0+11,hb+5,z0+9,21);fillBox(x0+1,hb+5,z0+1,x0+10,hb+5,z0+8,21);
 // piso 2 (voladizo) 7x7
 for(let y=6;y<=8;y++)for(let x=x0+3;x<=x0+12;x++)for(let z=z0+1;z<=z0+7;z++){if(!(x===x0+3||x===x0+12||z===z0+1||z===z0+7))continue;Sb(x,hb+y,z,(y===8||x===x0+3||z===z0+1)?21:22)}
 fillBox(x0+3,hb+9,z0+1,x0+12,hb+9,z0+7,21);
 // puerta frontal (z=z0+8)
 for(let y=1;y<=2;y++)Sb(x0+5,hb+y,z0+8,30);
 for(let x=x0+2;x<=x0+8;x+=3){Sb(x,hb+4,z0+7,29)}
 Sb(x0+8,hb+1,z0+4,29);Sb(x0+2,hb+1,z0+3,29);Sb(x0+8,hb+6,z0+4,29);
 for(let x=x0+1;x<=x0+9;x++)Sb(x,hb+5,z0+9,26); // luz neon en el borde
 mEntrance(x0+5,z0+8,hb);
 furnishRoom(x0+1,z0+1,x0+9,z0+7,hb,hb+5,x0+5,z0+8);
 // alberca
 fillBox(x0+11,hb-1,z0+9,x0+12,hb-1,z0+10,10);}
function mBigHouse(x0,z0,hb){const W=21,D=17,X1=x0+W-1,Z1=z0+D-1;flat(x0,z0,W,D+2,hb,1);
 fillBox(x0,hb,z0,X1,hb,Z1+2,11);
 // paredes planta baja
 for(let y=1;y<=4;y++)for(let x=x0;x<=X1;x++)for(let z=z0;z<=Z1;z++){const ex=(x===x0||x===X1),ez=(z===z0||z===Z1);if(!ex&&!ez)continue;const cor=ex&&ez;Sb(x,hb+y,z,cor?4:(y===1?12:11))}
 // ventanas planta baja
 for(const x of [x0+3,x0+4,x0+16,x0+17])for(const y of [2,3]){Sb(x,hb+y,Z1,8)}
 for(const x of [x0+4,x0+5,x0+15,x0+16])for(const y of [2,3]){Sb(x,hb+y,z0,8)}
 for(const z of [z0+4,z0+5,z0+11,z0+12])for(const y of [2,3]){Sb(x0,hb+y,z,8);Sb(X1,hb+y,z,8)}
 // marcos de madera oscura en ventanas frontales
 for(const x of [x0+2,x0+5,x0+15,x0+18])for(const y of [2,3])Sb(x,hb+y,Z1,25);
 // puerta principal
 const dx=x0+10;Sb(dx,hb+1,Z1,30);Sb(dx,hb+2,Z1,30);Sb(dx,hb+3,Z1,25);Sb(dx-1,hb+1,Z1,25);Sb(dx+1,hb+1,Z1,25);Sb(dx-1,hb+2,Z1,25);Sb(dx+1,hb+2,Z1,25);Sb(dx-1,hb+3,Z1,25);Sb(dx+1,hb+3,Z1,25);
 Sb(dx-2,hb+2,Z1+1,28);Sb(dx+2,hb+2,Z1+1,28);
 // porche
 fillBox(dx-3,hb+4,Z1+1,dx+3,hb+4,Z1+2,11);
 for(const px of [dx-3,dx+3])for(let y=1;y<=3;y++)Sb(px,hb+y,Z1+2,4);
 for(const px of [dx-1,dx+1])Sb(px,hb+4,Z1+2,25);
 for(let x=dx-1;x<=dx+1;x++){Sb(x,hb,Z1+1,12);Sb(x,hb,Z1+2,12)}
 // losa entre pisos
 fillBox(x0,hb+5,z0,X1,hb+5,Z1,11);
 // muro divisor planta baja (x0+10) con puerta, y (z0+8) mitad derecha
 for(let y=1;y<=4;y++)for(let z=z0+1;z<=Z1-1;z++){if(z>=z0+7&&z<=z0+9&&y<=3)continue;Sb(x0+8,hb+y,z,11)}
 for(let y=1;y<=4;y++)for(let x=x0+11;x<=X1-1;x++){if(x>=x0+14&&x<=x0+16&&y<=3)continue;Sb(x,hb+y,z0+8,11)}
 furnishRoom(x0+1,z0+1,x0+7,Z1-1,hb,hb+5,x0+10,Z1);
 furnishRoom(x0+9,z0+1,X1-1,Z1-1,hb,hb+5,x0+10,Z1);
 // escalera al segundo piso (sala izquierda)
 for(let i=0;i<=4;i++)for(let xx=x0+2;xx<=x0+3;xx++)fillBox(xx,hb+1,z0+2+i,xx,hb+1+i,z0+2+i,12);
 for(let z=z0+2;z<=z0+5;z++)for(let xx=x0+2;xx<=x0+3;xx++)Sb(xx,hb+5,z,0);
 for(let i=0;i<=4;i++)Sb(x0+1,hb+1+i,z0+2+i,25);
 // segundo piso
 for(let y=6;y<=9;y++)for(let x=x0+1;x<=X1-1;x++)for(let z=z0+1;z<=Z1-1;z++){const ex=(x===x0+1||x===X1-1),ez=(z===z0+1||z===Z1-1);if(!ex&&!ez)continue;const cor=ex&&ez;Sb(x,hb+y,z,cor?4:(y===6?12:11))}
 for(let x=x0+3;x<=X1-3;x+=4)for(const y of [7,8]){Sb(x,hb+y,Z1-1,8);Sb(x+1,hb+y,Z1-1,8);Sb(x,hb+y,z0+1,8);Sb(x+1,hb+y,z0+1,8)}
 for(let z=z0+4;z<=Z1-4;z+=4)for(const y of [7,8]){Sb(x0+1,hb+y,z,8);Sb(X1-1,hb+y,z,8)}
 // balcon frontal
 fillBox(x0+4,hb+5,Z1+1,X1-4,hb+5,Z1+2,11);
 for(let x=x0+4;x<=X1-4;x++){Sb(x,hb+6,Z1+2,25)}
 Sb(dx,hb+6,Z1-1,30);Sb(dx,hb+7,Z1-1,30);
 for(let y=6;y<=9;y++)for(let z=z0+2;z<=Z1-2;z++){if(z>=z0+8&&z<=z0+9&&y<=8)continue;Sb(x0+8,hb+y,z,11)}
 // techo a dos aguas
 for(let k=0;k<9;k++){const a=x0-1+k,b=X1+1-k,c=z0-1+k,e=Z1+1-k;if(a>b||c>e)break;fillBox(a,hb+10+k,c,b,hb+10+k,e,7)}
 // chimenea
 for(let y=hb+1;y<=hb+19;y++)Sb(X1-2,y,z0+3,12);
 Sb(X1-3,hb+1,z0+3,12);Sb(X1-1,hb+1,z0+3,12);Sb(X1-2,hb+1,z0+2,12);
 // muebles planta baja: sala (izq)
 fillBox(x0+4,hb+1,z0+11,x0+8,hb+1,z0+11,9);Sb(x0+4,hb+1,z0+12,9);Sb(x0+8,hb+1,z0+12,9);
 Sb(x0+6,hb+1,z0+4,11);Sb(x0+6,hb+2,z0+4,27);fillBox(x0+4,hb,z0+3,x0+8,hb,z0+5,9);
 // cocina/comedor (der)
 fillBox(x0+13,hb+1,z0+3,x0+17,hb+1,z0+3,11);Sb(x0+15,hb+2,z0+3,27);
 Sb(x0+18,hb+1,z0+6,15);structChests.push([x0+18,hb+1,z0+6,[9,11,12,13,8,0,0,0,0]]);
 Sb(x0+13,hb+1,z0+6,25);Sb(x0+14,hb+1,z0+6,25);
 // habitacion trasera derecha: mesa
 Sb(x0+15,hb+1,z0+12,11);Sb(x0+15,hb+2,z0+12,28);Sb(x0+14,hb+1,z0+12,25);Sb(x0+16,hb+1,z0+12,25);
 // luces
 for(const [lx,lz] of [[x0+5,z0+8],[x0+16,z0+5],[x0+16,z0+12],[x0+5,z0+13],[x0+5,z0+3]])Sb(lx,hb+4,lz,13);
 // segundo piso: camas y luces
 for(const [bx,bz] of [[x0+4,z0+4],[x0+14,z0+4],[x0+4,z0+12],[x0+14,z0+12]]){Sb(bx,hb+6,bz,9);Sb(bx+1,hb+6,bz,9);Sb(bx-1,hb+6,bz,25);Sb(bx,hb+7,bz+1,0)}
 for(const [lx,lz] of [[x0+6,z0+8],[x0+16,z0+8],[x0+6,z0+14],[x0+16,z0+14]])Sb(lx,hb+9,lz,13);
 for(const [cx,cz] of [[x0+7,z0+5],[x0+17,z0+5]]){Sb(cx,hb+6,cz,15);structChests.push([cx,hb+6,cz,[11,12,27,9,0,0,0,0,0]])}
 // jardin delantero: faroles
 Sb(x0+1,hb+1,Z1+2,25);Sb(x0+1,hb+2,Z1+2,28);Sb(X1-1,hb+1,Z1+2,25);Sb(X1-1,hb+2,Z1+2,28);
}
function mTower(x0,z0,hb){const w=11;flat(x0,z0,w,w,hb,2);
 fillBox(x0,hb,z0,x0+10,hb,z0+10,20);
 const H=Math.max(8,Math.min(32,Math.floor((SY-3-hb-8)/4)*4));
 for(let y=1;y<=H;y++)for(let x=x0+1;x<=x0+9;x++)for(let z=z0+1;z<=z0+9;z++){const e=(x===x0+1||x===x0+9||z===z0+1||z===z0+9);if(!e)continue;const cor=(x===x0+1||x===x0+9)&&(z===z0+1||z===z0+9);Sb(x,hb+y,z,(cor||y%4===0)?21:22)}
 for(let y=4;y<=H;y+=4)fillBox(x0+2,hb+y,z0+2,x0+8,hb+y,z0+8,21);
 // escalera interior (v103): vuelos alternados, este y oeste, 3 escalones + hueco en el piso de arriba
 for(let k=0;k<H/4-1;k++){const sx=(k%2===0)?x0+8:x0+2,y0=hb+4*k;for(let j=1;j<=3;j++){const zz=z0+8-j;for(let y=y0+1;y<=y0+j;y++)Sb(sx,y,zz,21)}fillBox(sx,y0+4,z0+5,sx,y0+4,z0+7,0)}
 // muebles en cada piso (v122): una sala amueblada por piso, sin tapar la escalera ni las ventanas
 for(let k=0;k<H/4-1;k++){const y0=hb+4*k,sx=(k%2===0)?x0+8:x0+2;
  // mobiliario retirado en v124: se rehace y se publica con captura
}
 for(let y=1;y<=H;y+=4)Sb(x0+5,hb+y,z0+5,29);
 for(let y=1;y<=H;y+=4){Sb(x0+3,hb+y,z0+3,29);Sb(x0+7,hb+y,z0+7,29)}
 for(let y=1;y<=2;y++){Sb(x0+5,hb+y,z0+9,30)}
 for(let y=1;y<=4;y++){Sb(x0+4,hb+y,z0+9,22);Sb(x0+6,hb+y,z0+9,22)}
 // ---- elevador (v126): hueco vertical en la esquina noreste interior
 const ex0=x0+4,ez0=z0+2,episos=Math.floor(H/4);
 for(let y=hb+1;y<=hb+episos*4;y++)for(let x=ex0;x<=ex0+1;x++)for(let z=ez0;z<=ez0+1;z++)Sb(x,y,z,0);
 for(let k=0;k<=episos;k++){const yy=hb+k*4;Sb(ex0,yy,ez0,21);Sb(ex0,yy,ez0,21)}
 Sb(ex0+1,hb+episos*4+1,ez0,26);Sb(ex0,hb+episos*4+1,ez0,0);Sb(ex0+1,hb+episos*4+1,ez0+1,0);Sb(ex0,hb+episos*4+1,ez0+1,0);
 LIFTS.push({sx:ex0,sz:ez0,y0:hb,top:hb+episos*4,step:4});
 mEntrance(x0+5,z0+9,hb);
 fillBox(x0+1,hb+H+1,z0+1,x0+9,hb+H+1,z0+9,21);
 fillBox(x0+4,hb+H+2,z0+4,x0+6,hb+H+2,z0+6,21);
 for(let y=H+3;y<=H+8;y++)Sb(x0+5,hb+y,z0+5,y===H+8?26:21);
 for(const [a,b] of [[1,1],[9,1],[1,9],[9,9]])Sb(x0+a,hb+H+2,z0+b,26)}
function mPlaza(x0,z0,hb){const w=15;flat(x0,z0,w,w,hb,1);
 fillBox(x0,hb,z0,x0+14,hb,z0+14,20);
 for(let i=0;i<15;i++)for(let j=0;j<15;j++){if((i+j)%2===0&&(i%7===0||j%7===0))Sb(x0+i,hb,z0+j,21)}
 // fuente
 for(let x=x0+5;x<=x0+9;x++)for(let z=z0+5;z<=z0+9;z++){const e=(x===x0+5||x===x0+9||z===z0+5||z===z0+9);Sb(x,hb+1,z,e?21:10);if(!e)Sb(x,hb,z,21)}
 for(let y=1;y<=3;y++)Sb(x0+7,hb+y,z0+7,y===3?26:21);
 // farolas
 for(const [a,b] of [[1,1],[13,1],[1,13],[13,13]]){for(let y=1;y<=4;y++)Sb(x0+a,hb+y,z0+b,21);Sb(x0+a,hb+5,z0+b,29)}
 // bancas
 for(const [a,b] of [[3,7],[11,7],[7,3],[7,11]]){Sb(x0+a,hb+1,z0+b,25)}}
const STRUCTS=[['Casa',7,5],['Torre',5,5],['Templo',13,13],['Castillo',33,33],['Pozo',5,5],['Gran Pirámide',35,35],['Faro de Alejandría',11,11],['Gran Arco',21,21],['Coloso',15,15],['Casa moderna',13,11],['Rascacielos',11,11],['Plaza moderna',15,15],['Casa grande',21,19]];
const builtKeys=new Set();let pendingBuild=null;
function groundY(x,z){let y=SY-1;while(y>0){const t=get(x,y,z);if(t!==0&&t!==WATER&&!(TYPES[t]&&!(TYPES[t]||{}).opaque))break;y--}return y}
const builtList=[];
const NATURAL=new Set([0,1,2,3,4,5,6,10,14]);
function structBlocked(x0,z0,w,d){for(let x=x0;x<x0+w;x++)for(let z=z0;z<z0+d;z++)for(let y=1;y<SY;y++){const t=get(x,y,z);if(t&&!NATURAL.has(t))return true}return false}
function purgeGhosts(){
 for(const e of [...builtList]){
  let n=0;
  for(let x=e.x0;x<e.x0+e.w&&n<4;x++)for(let z=e.z0;z<e.z0+e.d&&n<4;z++)for(let y=e.hb;y<Math.min(SY,e.hb+6)&&n<4;y++){const t=get(x,y,z);if(t&&!NATURAL.has(t))n++}
  if(n===0){const i=builtList.indexOf(e);if(i>=0)builtList.splice(i,1);builtKeys.delete(e.key);pub(PFX+'/s/'+e.cx0+'/'+e.cz0,'DEL',true)}
 }
}
// --- borrado seguro: registro recuperable + solo se borran las pruebas propias ---
const TESTLOG=[];
function logRemoval(kind,list){const rec={t:new Date().toISOString(),kind,list:list.slice()};TESTLOG.push(rec);
 try{const prev=JSON.parse(localStorage.getItem('mc_testlog')||'[]');prev.push(rec);localStorage.setItem('mc_testlog',JSON.stringify(prev.slice(-100)))}catch(e){}
 try{console.log('[mundo] borrado '+kind+': '+rec.list.join(' | '))}catch(e){}return rec}
function removeTestBuilds(confirmar){
 if(WORLD!=='plano'){showTip('La limpieza de pruebas solo corre en el mundo plano');console.log('[pruebas] abortado: mundo '+WORLD);return {ok:false,abortado:'mundo'}}
 const t=builtList.filter(e=>e.test===true&&enZonaPruebas(e.cx0,e.cz0));const names=t.map(e=>e.name+'@'+e.cx0+','+e.cz0);
 if(!t.length){showTip('No hay construcciones de prueba que quitar');return {ok:true,removed:[]}}
 if(!confirmar){logRemoval('vista-previa-pruebas',names);showTip('Se quitaran '+t.length+' pruebas: '+names.join(', '));return {ok:true,pending:names}}
 logRemoval('pruebas-quitadas',names);for(const e of t.slice())removeStruct(e,false,true);return {ok:true,removed:names}}
function removeStruct(e,remote,byUser){
 if(!e)return;
 if(byUser!==true&&!limpiezaPermitida(e.cx0-8,e.cz0-8,e.cx0+8,e.cz0+8)){console.log('[estructura] borrado automatico abortado: fuera de la zona de pruebas');return}
 if(!remote&&!byUser&&e.test!==true){logRemoval("bloqueado",[e.name+"@"+e.cx0+","+e.cz0]);showTip("Bloqueado: "+e.name+" no es una prueba. Se quita desde el menu de construcciones");return}
 // nunca quitar una construcción con un jugador adentro: primero sale, luego se quita
 if(!remote){let inside=false;try{for(const [id,pp] of peers){if(pp&&pp.x>e.x0-1&&pp.x<e.x0+e.w+1&&pp.z>e.z0-1&&pp.z<e.z0+e.d+1){inside=true;break}}}catch(err){}
  if(inside){showTip('Hay un jugador dentro de '+e.name+': no se quita');return}}
 const bx0=e.x0-2,bx1=e.x0+e.w+1,bz0=e.z0-2,bz1=e.z0+e.d+3;
 for(let x=bx0;x<=bx1;x++)for(let z=bz0;z<=bz1;z++)for(let y=e.hb;y<SY;y++){if(inb(x,y,z)&&world[idx(x,y,z)]!==0)setBlock(x,y,z,0)}
 for(const [k] of [...edMap]){const q=k.split(',').map(Number);if(q[0]>=bx0&&q[0]<=bx1&&q[2]>=bz0&&q[2]<=bz1&&q[1]>=e.hb){edMap.delete(k);if(!remote)pub(PFX+'/b/'+q[0]+'/'+q[1]+'/'+q[2],'',true)}}
 for(const [k] of [...chests]){const q=k.split(',').map(Number);if(q[0]>=bx0&&q[0]<=bx1&&q[2]>=bz0&&q[2]<=bz1&&q[1]>=e.hb){chests.delete(k);if(!remote)pub(PFX+'/c/'+q[0]+'/'+q[1]+'/'+q[2],'',true)}}
 const i=builtList.indexOf(e);if(i>=0)builtList.splice(i,1);builtKeys.delete(e.key);
 for(let a=Math.floor(bx0/CH);a<=Math.floor(bx1/CH);a++)for(let b=Math.floor(bz0/CH);b<=Math.floor(bz1/CH);b++)if(a>=0&&a<NCX&&b>=0&&b<NCZ)dirty.add(b*NCX+a);
 lightDirty=true;mapDirty=true;
 if(!remote){pub(PFX+'/s/'+e.cx0+'/'+e.cz0,'DEL',true);showTip(e.name+' quitado')}
}
function furnishExtra(name,x0,z0,hb,cx,cz){
 const F=(x,y,z,t)=>furn(x,y,z,t);
 if(name==='Torre'){F(x0+1,hb+1,z0+2,25);F(x0+2,hb+1,z0+2,11);F(x0+1,hb+9,z0+2,9);F(x0+2,hb+9,z0+2,9);F(x0+3,hb+9,z0+1,11);F(x0+2,hb+9,z0+1,25);F(x0+2,hb+10,z0+2,13)}
 else if(name==='Templo'){F(x0+5,hb+1,z0+5,11);F(x0+7,hb+1,z0+5,11);F(x0+5,hb+1,z0+7,25);F(x0+7,hb+1,z0+7,25);F(x0+5,hb+1,z0+10,25);F(x0+7,hb+1,z0+10,25);F(x0+6,hb+3,z0+4,27)}
 else if(name==='Castillo'){const kx=x0+10,kz=z0+10;
  for(let i=4;i<=8;i++){F(kx+i,hb+1,kz+6,11);F(kx+i,hb+1,kz+5,25);F(kx+i,hb+1,kz+7,25)}
  F(kx+9,hb+1,kz+10,9);F(kx+10,hb+1,kz+10,9);F(kx+9,hb+1,kz+9,25);F(kx+3,hb+1,kz+10,11);F(kx+2,hb+1,kz+10,25);
  F(kx+3,hb+10,kz+2,9);F(kx+4,hb+10,kz+2,9);F(kx+9,hb+10,kz+2,9);F(kx+10,hb+10,kz+2,9);F(kx+7,hb+10,kz+4,11);F(kx+6,hb+10,kz+4,25);F(kx+11,hb+10,kz+5,25);
  for(const [a,b] of [[0,0],[28,0],[0,28],[28,28]]){const tx=x0+a,tz=z0+b;F(tx+1,hb+1,tz+1,9);F(tx+2,hb+1,tz+1,9);F(tx+3,hb+1,tz+3,11);F(tx+3,hb+1,tz+2,25);F(tx+2,hb+2,tz+2,13)}
  F(x0+8,hb+1,z0+16,11);F(x0+8,hb+1,z0+17,25);F(x0+24,hb+1,z0+16,11);F(x0+24,hb+1,z0+17,25)}
 else if(name==='Gran Pirámide'){F(x0+15,hb+1,z0+19,24);F(x0+19,hb+1,z0+19,24);F(x0+15,hb+1,z0+15,24);F(x0+19,hb+1,z0+15,24);F(x0+16,hb+1,z0+17,25);F(x0+18,hb+1,z0+17,25);for(let z=z0+23;z<=z0+33;z+=5){F(x0+16,hb+2,z,27);F(x0+18,hb+2,z,27)}}
 else if(name==='Faro de Alejandría'){F(x0+3,hb+1,z0+3,11);F(x0+3,hb+1,z0+4,25);F(x0+3,hb+1,z0+6,9);F(x0+3,hb+1,z0+7,9);F(x0+7,hb+1,z0+7,13);F(x0+7,hb+1,z0+5,25);F(x0+7,hb+1,z0+3,15)}
 else if(name==='Gran Arco'){F(x0+7,hb+1,z0+3,25);F(x0+13,hb+1,z0+3,25);F(x0+7,hb+1,z0+5,25);F(x0+13,hb+1,z0+5,25);F(x0+10,hb+1,z0+4,11);F(x0+5,hb+3,z0+3,27);F(x0+15,hb+3,z0+3,27)}
 else if(name==='Coloso'){F(x0+7,hb+2,z0+12,27);F(x0+6,hb+4,z0+4,25);F(x0+8,hb+4,z0+4,11);F(x0+4,hb+6,z0+7,27)}
 else if(name==='Rascacielos'){for(let y=hb+1;y<=hb+29;y+=4){F(x0+7,y,z0+3,11);F(x0+6,y,z0+3,11);F(x0+5,y,z0+4,25);F(x0+4,y,z0+8,9);F(x0+4,y,z0+7,9);F(x0+8,y,z0+2,15);F(x0+5,y+2,z0+7,13)}}
 else if(name==='Plaza moderna'){for(const [a,b] of [[3,3],[11,3],[3,11],[11,11]]){F(x0+a,hb+1,z0+b,11);F(x0+a-1,hb+1,z0+b,25);F(x0+a+1,hb+1,z0+b,25)}}
 else if(name==='Pozo'){F(x0,hb+1,z0,27);F(x0+4,hb+1,z0+4,27);F(x0+4,hb+1,z0,25)}
}
function buildStruct(name,cx,cz,remote,hbIn,test){
 const def=STRUCTS.find(d=>d[0]===name);if(!def)return false;
 const w=def[1],d=def[2];const cx0=cx,cz0=cz;cx=Math.max((w>>1)+3,Math.min(SX-(w>>1)-4,cx));cz=Math.max((d>>1)+3,Math.min(SZ-(d>>1)-4,cz));
 const key=name+'@'+cx0+','+cz0;if(builtKeys.has(key))return false;
 const x0=cx-(w>>1),z0=cz-(d>>1);
 if(!remote){
  const ov=builtList.find(e=>!(x0+w<=e.x0||x0>=e.x0+e.w||z0+d<=e.z0||z0>=e.z0+e.d));
  if(ov){showTip('Ahí está '+ov.name+'. Elige otro lugar');return false}
  if(structBlocked(x0,z0,w,d)){showTip('Hay bloques puestos ahí. Quítalos o elige otro lugar');return false}
 }
 builtKeys.add(key);
 const hb=(hbIn!==undefined&&!isNaN(hbIn))?hbIn:groundY(cx,cz);const n0=structChests.length;
 builtList.push({name,key,cx0,cz0,x0,z0,w,d,hb,test:!!test});
 try{
  if(name==='Casa')house(x0,z0,7,5,hb,cx,cz+12);else if(name==='Torre')tower(x0,z0,hb);else if(name==='Templo')temple(x0,z0,hb);
  else if(name==='Castillo')castle(x0,z0,hb);else if(name==='Pozo')well(cx,cz,hb);else if(name==='Gran Pirámide')wPyramid(x0,z0,hb);
  else if(name==='Faro de Alejandría')wLighthouse(x0,z0,hb);else if(name==='Gran Arco')wArch(x0,z0,hb);else if(name==='Coloso')wColossus(x0,z0,hb);
  else if(name==='Casa moderna')mHouse(x0,z0,hb);else if(name==='Rascacielos')mTower(x0,z0,hb);else if(name==='Plaza moderna')mPlaza(x0,z0,hb);else if(name==='Casa grande')mBigHouse(x0,z0,hb);
 }catch(err){}
 try{furnishExtra(name,x0,z0,hb,cx,cz)}catch(e){}
 try{fixDoorways()}catch(e){}
 for(let i=n0;i<structChests.length;i++){const c=structChests[i];const a=c[3].slice();while(a.length<9)a.push(0);chests.set(c[0]+','+c[1]+','+c[2],a)}
 for(let a=Math.floor((x0-3)/CH);a<=Math.floor((x0+w+3)/CH);a++)for(let b=Math.floor((z0-3)/CH);b<=Math.floor((z0+d+3)/CH);b++)if(a>=0&&a<NCX&&b>=0&&b<NCZ)dirty.add(b*NCX+a);
 if(remote){const bx0=x0-2,bx1=x0+w+1,bz0=z0-2,bz1=z0+d+3;for(const [k,t] of edMap){const q=k.split(',').map(Number);if(q[0]>=bx0&&q[0]<=bx1&&q[2]>=bz0&&q[2]<=bz1&&q[1]>=hb)setBlock(q[0],q[1],q[2],t)}}
 lightDirty=true;mapDirty=true;
 if(!remote){pub(PFX+'/s/'+cx0+'/'+cz0,name+'|'+hb+'|2',true);showTip(name+' construido')}  if(remote&&/^Casa/.test(name)){try{const rr=repararCasaMaciza(x0,z0,w,d,hb);if(rr&&rr.reparada){CASAS_REP.push(name+'@'+cx0+','+cz0);agendarAvisoCasas()}else if(rr&&rr.bloqueada){console.log('[casas] no reparada '+name+'@'+cx0+','+cz0+': '+rr.motivo)}}catch(e){}}
 return true;
}
// --- casas viejas: reparacion de casas macizas que quedaron con registro ---
const CASAS_REP=[];let avisoCasasT=0;
function agendarAvisoCasas(){clearTimeout(avisoCasasT);avisoCasasT=setTimeout(()=>{if(!CASAS_REP.length)return;showTip("Casas viejas reparadas: "+CASAS_REP.length+" ("+CASAS_REP.join(" | ")+")");try{console.log("[casas] reparadas: "+CASAS_REP.join(" | "))}catch(e){}},7000)}
function jugadorDentro(x0,z0,w,d,hb){const dentro=o=>!!o&&o.x>=x0-1&&o.x<=x0+w&&o.z>=z0-1&&o.z<=z0+d&&o.y>=hb&&o.y<=hb+4;try{if(dentro(me))return true}catch(e){}try{for(const par of peers){if(dentro(par[1]))return true}}catch(e){}return false}
function repararCasaMaciza(x0,z0,w,d,hb){
 let air=0,sol=0,ajeno=0;
 for(let y=hb+1;y<=hb+3;y++)for(let x=x0+1;x<x0+w-1;x++)for(let z=z0+1;z<z0+d-1;z++){const t=get(x,y,z);if(t===0)air++;else{sol++;if(t!==11&&t!==4)ajeno++}}
 if(air>0)return {reparada:false,motivo:"ya tiene interior",air:air,sol:sol};
 if(sol<8)return {reparada:false,motivo:"nada que reparar",air:air,sol:sol};
 if(ajeno>0)return {reparada:false,bloqueada:true,motivo:"bloques de jugador adentro: "+ajeno};
 if(jugadorDentro(x0,z0,w,d,hb))return {reparada:false,bloqueada:true,motivo:"jugador adentro"};
 for(let y=hb+1;y<=hb+3;y++)for(let x=x0+1;x<x0+w-1;x++)for(let z=z0+1;z<z0+d-1;z++)setBlock(x,y,z,0);
 const mx=x0+(w>>1),mz=z0+(d>>1);
 const lados=[[mx,z0,mx,z0-1],[mx,z0+d-1,mx,z0+d],[x0,mz,x0-1,mz],[x0+w-1,mz,x0+w,mz]];
 let L=lados[0];
 for(const q of lados){if(get(q[2],hb+1,q[3])===0&&get(q[2],hb+2,q[3])===0){L=q;break}}
 const dx=L[0],dz=L[1],horiz=(dz===z0||dz===z0+d-1),ax=horiz?1:0,az=horiz?0:1;
 setBlock(dx,hb+1,dz,30);setBlock(dx,hb+2,dz,30);
 setBlock(dx-ax,hb+1,dz-az,23);setBlock(dx+ax,hb+1,dz+az,23);setBlock(dx-ax,hb+2,dz-az,23);setBlock(dx+ax,hb+2,dz+az,23);setBlock(dx,hb+3,dz,23);
 setBlock(mx,hb+3,mz,13);setBlock(x0+1,hb+1,z0+1,15);
 setBlock(x0+w-2,hb+1,z0+1,9);setBlock(x0+w-2,hb+1,z0+2,9);setBlock(x0+1,hb+1,z0+d-2,25);
 lightDirty=true;mapDirty=true;
 return {reparada:true,air:air,sol:sol};
}
// --- bots: frases con contexto, aviso de monstruos y preguntas ---
const BOTPREG=["¿Qué estás construyendo?","¿Vamos por piedra?","¿Ya viste el faro?","¿Qué hacemos ahora?","¿Tienes tablones?"];
const BOTNOMB={zombie:"un zombi",spider:"una araña",dragon:"un dragón"};const BOTPLUR={zombie:"zombis",spider:"arañas",dragon:"dragones"};const BOTREP={zombie:"Otro zombi",spider:"Otra araña",dragon:"Otro dragón"};const BOTKIND={};
function botHablar(p){
 const now=performance.now();
 if(!p.nextTalk)p.nextTalk=now+2000+Math.random()*18000;
 if(now<p.nextTalk)return;
 if(now<BOTSPEAK_UNTIL)return;
 if(now<botQuiet)return;
 const c=[];
 const dp=Math.hypot(me.x-p.x,me.z-p.z);
 let mob=null,md=99;
 for(const m of mobs){const kd=KD[m.kind];if(!kd||!kd.hostile)continue;const d=Math.hypot(m.x-p.x,m.z-p.z);if(d<md){md=d;mob=m}}
 if(mob&&md<10)c.push("Tengo "+(BOTNOMB[mob.kind]||"algo")+" a "+Math.round(md)+" bloques de mi.");
 if(dp<6)c.push("Estas aqui al lado.","Te veo cerca.");
 else if(dp>20)c.push("¿Donde andas? No te veo.","Voy hacia ti.");
 const jt=p.job?p.job.type:null;
 if(jt==="mine")c.push("Estoy picando por aqui.","Esta piedra esta dura.");
 else if(jt==="place")c.push("Estoy poniendo un bloque aqui.");
 const cl=(typeof wxType==="function")?wxType():"clear";
 if(cl==="storm"||cl==="blizzard")c.push("Con esta tormenta no se puede trabajar.");
 else if(cl==="rain"||cl==="snow")c.push("Me estoy mojando.");
 if((typeof dayK!=="undefined")&&dayK<=0.35)c.push("Se hizo de noche.","Ya es tarde, ¿seguimos?");
 const fr=botPick(p,c);
 if(!fr)return;
 p.nextTalk=now+12000+Math.random()*14000;
 botSay(p,fr);
}
function botPick(p,arr){if(!p.hist)p.hist=[];const pool=arr.filter(x=>p.hist.indexOf(x)<0&&x!==BOTULT);if(!pool.length)return null;const t=pool[Math.floor(Math.random()*pool.length)];p.hist.push(t);if(p.hist.length>12)p.hist.shift();p.ultima=t;BOTULT=t;return t;}
function botFraseCtx(p){
 const ctx=botContext(p);const c=[];
 const cl=ctx.mundo.clima,dia=ctx.mundo.dia,hp=ctx.mundo.hp,hac=ctx.jugador.haciendo;
 if(cl==="storm"||cl==="blizzard")c.push("Con esta tormenta mejor no salir.","Va a caer un rayo, cuidado.");
 else if(cl==="rain"||cl==="snow")c.push("No para de llover.","Con esta lluvia no se ve nada.");
 else if(dia==="noche")c.push("Ya es de noche, cuidado con los monstruos.","De noche salen los zombis.");
 else if(hp<=6)c.push("Estás mal herido, come algo.");
 else if(hac==="rompiendo")c.push("Le estás dando duro a eso.");
 else if(ctx.jugador.dist>12)c.push("Espérame, voy para allá.");
 return botPick(p,c.length?c:BOTLINES);
}
function botHablar(p){
 const now=performance.now();
 if(!p.nextTalk)p.nextTalk=now+2000+Math.random()*12000;
 if(now<p.nextTalk)return;
 if(now<BOTSPEAK_UNTIL)return;
 if(now<botQuiet)return;
 const c=[];
 const dp=Math.hypot(me.x-p.x,me.z-p.z);
 const pers=botPersOf(p);
 const cl=(typeof wxType==="function")?wxType():"clear";
 const noche=(typeof dayK!=="undefined")&&dayK<=0.35;
 const manana=(typeof dayK!=="undefined")&&dayK>0.72;
 if(!p.saludoT||now-(p.saludoT||0)>150000){p.saludoT=now;c.push(manana?"Buenos dias.":(noche?"Buenas noches.":"Buenas tardes."));}
 if(cl==="storm"||cl==="blizzard")c.push("Con esta tormenta no se puede trabajar.","Va a caer un rayo, cuidado.","Se esta poniendo feo el cielo.");
 else if(cl==="rain"||cl==="snow")c.push("Me estoy mojando.","No para de llover.","Con esta lluvia no se ve nada.");
 else c.push("Se esta quedando un dia bueno.","Hace buen tiempo para construir.","Ni una nube, se ve todo el horizonte.");
 if(noche)c.push("Se hizo de noche.","Ya es tarde, ¿seguimos?","De noche salen los zombis.","Mejor buscamos donde dormir.");
 else c.push("Hay luz de sobra para seguir.","El sol pega fuerte hoy.","Todavia queda dia.");
 const jt=p.job?p.job.type:null;
 if(jt==="place")c.push("Estoy levantando una torre aqui al lado.","Ya casi acabo esta pared.","Un bloque mas y sigo.");
 else if(jt==="mine")c.push("Estoy picando por aqui.","Esta piedra esta dura.","Necesito mas piedra para la base.");
 else if(jt==="follow")c.push("Voy para alla.","Esperame, ya llego.");
 let mob=null,md=99,ani=null,ad=99;
 for(const m of mobs){const kd=KD[m.kind];const d=Math.hypot(m.x-p.x,m.z-p.z);if(kd&&kd.hostile){if(d<md){md=d;mob=m}}else if(d<ad){ad=d;ani=m}}
 if(mob&&md<10)c.push("Tengo "+(BOTNOMB[mob.kind]||"algo")+" a "+Math.round(md)+" bloques de mi.");
 if(ani&&ad<8)c.push("Hay "+ani.kind+" por aqui cerca.","Se me cruzo "+ani.kind+" mientras caminaba.");
 for(const q of bots){if(q===p)continue;const d=Math.hypot(q.x-p.x,q.z-p.z);if(d<10){c.push("¿Que haces, "+q.name+"?","Estamos los dos por aqui, "+q.name+".");break}}
 try{for(const w of wonders){const d=Math.hypot(w[1]-p.x,w[2]-p.z);if(d<45){c.push("Desde aqui se ve "+w[0]+".","Estamos cerca de "+w[0]+".");break}}}catch(e){}
 if(dp<6)c.push("Estas aqui al lado.","Te veo cerca.","¿Que toca ahora?");
 else if(dp>20)c.push("¿Donde andas? No te veo.","Voy hacia ti.","No te alejes tanto.");
 try{if(me.hp<=8)c.push("Estas mal herido, come algo.","No te metas en pelea con esa vida.");}catch(e){}
 let hac="quieto";try{if(brk.holding)hac="rompiendo";else if(Math.hypot(me.vx||0,me.vz||0)>0.4)hac="caminando"}catch(e){}
 if(hac==="rompiendo")c.push("Le estas dando duro a eso.","¿Lo rompo yo tambien?","Cuidado con lo que hay debajo.");
 else if(hac==="caminando")c.push("¿A donde vamos?","Te sigo.","Esperame, camino mas lento.");
 c.push("¿Vamos por piedra?","¿Ya viste el faro?","¿Que hacemos ahora?","¿Tienes tablones?","¿Construimos algo grande?");
 if(pers==="charlatan")c.push("Cuentame algo.","¿Y despues que hacemos?","A mi me gusta hablar mientras trabajo.");
 if(pers==="trabajador")c.push("Vamos a terminar esto.","Manos a la obra.","Sin descanso hasta acabar.");
 if(pers==="curioso")c.push("¿Que hay alla lejos?","Quiero ver que hay detras de esa loma.","¿Eso de alla es nuevo?");
 if(pers==="prudente")c.push("Mejor no ir tan lejos.","Ojo con los monstruos.","Yo me quedo cerca de la casa.");
 c.push(...BOTLINES);
 const fr=botPick(p,c);
 if(!fr){p.nextTalk=now+1500;p.job=null;return}
 p.nextTalk=now+10000+Math.random()*13000;
 botSay(p,fr);
}
const BOTAVISADOS={};let BOTULT="";
function soporteFirme(x,z,yMax){
 const y0=(yMax===undefined)?SY-1:Math.min(SY-1,Math.floor(yMax));
 let top=null;
 for(let y=y0;y>=0;y--){
  const t=get(x,y,z);if(!t)continue;
  if(top===null)top={y:y,t:t};
  if(t===5||t===11){
   let ok=false;
   for(let k=1;k<=3;k++){const t2=get(x,y-k,z);if(t2&&t2!==5&&t2!==11&&t2!==10){ok=true;break}}
   return ok?top:null;
  }
  return top;
 }
 return null;
}
function botPiso(p,dt){
 const s=soporteFirme(Math.floor(p.x),Math.floor(p.z),p.y+1.4);
 if(!s){p.vy=(p.vy||0)-22*dt;p.y+=p.vy*dt;if(p.y<-8){p.vy=0;botHomePlace(p)}return}
 const suelo=s.y+1;
 if(p.y>suelo+0.05){p.vy=(p.vy||0)-22*dt;p.y+=p.vy*dt;if(p.y<=suelo){p.y=suelo;p.vy=0}}
 else {p.y=suelo;p.vy=0}
}
function botTapa(p,now){
  now=now||performance.now();
  if(WORLD!=="plano")return false;
  if(!amHost()||NOBREAK)return false;
  if(now-(p.tapaT||0)<700)return false;
  p.tapaT=now;
  const R=26,px=Math.floor(p.x),pz=Math.floor(p.z);
  const cava=(x,z)=>{
    if(get(x,14,z)!==0)return 0;
    if(!get(x,13,z))return 0;
    if(typeof inBuilt==="function"&&inBuilt(x,14,z))return 0;
    let nb=0,mat=0;const vs=[[1,0],[-1,0],[0,1],[0,-1]];
    for(const v of vs){const t2=get(x+v[0],14,z+v[1]);if(t2){nb++;if(!mat)mat=t2}}
    if(nb<2||!mat)return 0;
    return mat;
  };
  for(let x=px-R;x<=px+R;x++)for(let z=pz-R;z<=pz+R;z++){
    const mat=cava(x,z);if(!mat)continue;
    setBlock(x,14,z,mat);pub(PFX+"/b/"+x+"/14/"+z,String(mat),true);
    p.tapados=(p.tapados||0)+1;
    return true;
  }
  if(!p.job){
    let best=null,bd=1e9;const R2=60;
    for(let x=px-R2;x<=px+R2;x++)for(let z=pz-R2;z<=pz+R2;z++){
      if(!cava(x,z))continue;
      const dd=Math.hypot(x-p.x,z-p.z);
      if(dd<bd){bd=dd;best={x:x,z:z}}
    }
    if(best){
      p.job={type:"tapar",x:best.x+0.5,z:best.z+0.5,bx:best.x,by:14,bz:best.z,until:now+9000,porque:"tapar un hoyo lejano"};
      return true;
    }
  }
  return false;
}
const GOLPES=[];
function hitBot(p,dano){
 if(!p||p.caido)return null;
 if(p.hp===undefined)p.hp=p.hpMax||20;
 const ct=(typeof curTool==="function")?curTool():null;
 const d=(dano!==undefined)?dano:((ct==="axe"||ct==="pick")?5:3);
 p.hp=Math.max(0,p.hp-d);
 try{swing=1;tone(200,.12,.25,.6)}catch(e){}
 GOLPES.push({de:me.name,a:p.name,id:p.id,d:d,hp:p.hp,t:Date.now()});
 if(GOLPES.length>60)GOLPES.shift();
 p.golpeT=performance.now();
 try{showTip(p.name+" -"+d+" (vida "+p.hp+")")}catch(e){}
 if(p.hp<=0){p.caido=true;p.respawnT=performance.now()+5000;if(p.g)p.g.visible=false;try{showTip(p.name+" cayo")}catch(e){}}
 else if(botPersOf(p)!=="prudente"){
  p.enfadoHasta=performance.now()+6000;
 }
 return p.hp;
}
function botPeleaTick(p){
 if(p.caido&&performance.now()>(p.respawnT||0)){
  p.caido=false;p.hp=p.hpMax||20;botHomePlace(p);if(p.g)p.g.visible=true;try{showTip(p.name+" volvio")}catch(e){}
 }
 const now2=performance.now();
 if(p.huecos&&p.huecos.length){
  for(let k=0;k<p.huecos.length;k++){const h=p.huecos[k];
   if(now2-h.t0>20000){
    p.huecos.splice(k,1);
    if(amHost()&&get(h.x,h.y,h.z)===0){setBlock(h.x,h.y,h.z,h.t);pub(PFX+"/b/"+h.x+"/"+h.y+"/"+h.z,String(h.t),true)}
    break;
   }
  }
 }
 if(!p.caido&&p.enfadoHasta&&now2<p.enfadoHasta){
  const dd=Math.hypot(me.x-p.x,me.z-p.z);
  if(dd<2.4){
   if(now2-(p.ultimoContra||0)>1200){p.ultimoContra=now2;try{hurt(3);showTip(p.name+" te devolvio el golpe")}catch(e){}}
  }else if(!p.job||p.job.type!=="follow"){p.job={type:"follow",x:me.x,z:me.z,until:now2+2500,porque:"devolver el golpe"};p.lastType="follow"}
 }
}
function botAviso(p){
 const now=performance.now();
 const avisos=BOTAVISADOS;
 const cerca=[];
 for(const m of mobs){const kd=KD[m.kind];if(!kd||!kd.hostile)continue;const d=Math.hypot(m.x-p.x,m.z-p.z);if(d<6)cerca.push({m:m,d:d});}
 for(const id in avisos){if(!cerca.some(c=>c.m.id===id))delete avisos[id];}
 if(!cerca.length){for(const kk in BOTKIND)delete BOTKIND[kk];} cerca.sort((a,b)=>a.d-b.d); if(cerca.length){const nuevo=cerca.find(c=>!avisos[c.m.id]);
  if(nuevo){if(!p.mobD)p.mobD={};const prevD=p.mobD[nuevo.m.id];p.mobD[nuevo.m.id]=nuevo.d;
   const acerca=(prevD===undefined)||(nuevo.d<prevD-0.15); if(!acerca)return;
   avisos[nuevo.m.id]=1; if(now<botQuiet||now<BOTSPEAK_UNTIL)return; if(now-(p.avisoT||0)<60000)return;
   {const k=nuevo.m.kind;const nom=BOTNOMB[k]||"algo";const rep=BOTREP[k]||"Otro algo";const pl=BOTPLUR[k]||"más";const d=Math.round(nuevo.d);const bl=(d===1?"1 bloque":d+" bloques");const ig=cerca.filter(c=>c.m.kind===k).length;const ya=BOTKIND[k];BOTKIND[k]=1;p.avisoT=now;botSay(p,ig>1?("Cuidado, "+ig+" "+pl+" cerca."):(ya?(rep+" a "+bl+"."):("Hay "+nom+" a "+bl+".")));}
   return;}}
 if(p.preg){if(now-p.preg.t>25000){p.preg=null;p.pregT=now;p.pregEspera=now+45000;}return;}
 if(now<(p.pregEspera||0))return;
 if(now-(p.pregT||0)<60000)return;
 if(Math.hypot(me.x-p.x,me.z-p.z)>12)return;
 if(now<botQuiet)return;
 const q=botPick(p,BOTPREG);
 if(!q)return;
 p.pregUlt=q;p.pregT=now;p.preg={t:now,q:q};
 botSay(p,q);
}
// chat de texto entre jugadores
const chatLog=document.createElement('div');chatLog.style.cssText='position:fixed;left:8px;top:calc(max(8px,env(safe-area-inset-top)) + 56px);width:min(72vw,340px);max-height:30vh;overflow:auto;display:flex;flex-direction:column;gap:4px;z-index:6;pointer-events:none';
document.body.appendChild(chatLog);
const chatRows=[];
function chatAdd(n,t,own){
 const d=document.createElement('div');d.style.cssText='background:rgba(0,0,0,.55);color:#fff;font:600 13px sans-serif;padding:4px 8px;border-radius:8px;text-shadow:1px 1px 0 #000;word-break:break-word';
 d.innerHTML='<span style="color:'+(own?'#8f8':'#fd5')+'"></span> ';
 d.firstChild.textContent=n+':';
 d.appendChild(document.createTextNode(t));
 chatLog.appendChild(d);chatRows.push(d);
 if(chatRows.length>6){const o=chatRows.shift();o.remove()}
 setTimeout(()=>{d.style.transition='opacity 1s';d.style.opacity='0';setTimeout(()=>d.remove(),1100)},9000);
}
const bChat=document.createElement('button');bChat.className='pbtn';bChat.textContent='💬';bChat.setAttribute('aria-label','Chat');bChat.id='bChat';
bChat.style.cssText='position:fixed;right:8px;top:calc(max(8px,env(safe-area-inset-top)) + 420px);width:48px;height:48px;font-size:22px;z-index:6;display:flex;align-items:center;justify-content:center';
document.body.appendChild(bChat);
const chatBar=document.createElement('div');
chatBar.style.cssText='position:fixed;left:8px;right:8px;bottom:calc(env(safe-area-inset-bottom) + 10px);z-index:40;display:none;gap:8px;align-items:center;background:rgba(0,0,0,.86);padding:8px;border-radius:12px;border:2px solid #444';
const chatIn=document.createElement('input');chatIn.id='chatIn';chatIn.maxLength=140;chatIn.placeholder='Escribe un mensaje…';
chatIn.style.cssText='flex:1;min-width:0;padding:12px;font:600 16px sans-serif;border-radius:10px;border:2px solid #444;background:#000c;color:#fff';
const chatGo=document.createElement('button');chatGo.id='chatGo';chatGo.textContent='ENVIAR';
chatGo.style.cssText='flex:0 0 auto;width:88px;height:52px;border-radius:10px;border:2px solid #6a6;background:#1d3a1d;color:#fff;font:800 14px sans-serif';
chatBar.appendChild(chatIn);chatBar.appendChild(chatGo);document.body.appendChild(chatBar);
let chatLast=0;
let chatPrev='';
function chatSend(){
 const t=chatIn.value.trim();if(!t)return;
 const now=performance.now();if(now-chatLast<800)return;chatLast=now;chatPrev=t;
 chatAdd(me.name,t,true);pub(PFX+'/ch',JSON.stringify({i:me.id,n:me.name,t:t.slice(0,140)}),false);try{botHearChat(me.name,t,false)}catch(e){}
 chatIn.value='';chatIn.blur();chatBar.style.display='none';{const _p=document.getElementById('padF');if(_p)_p.style.display=''}
}
chatGo.addEventListener('click',chatSend);
chatIn.addEventListener('keydown',e=>{if(e.key==='Enter'){chatSend()}else if(e.key==='Escape'){chatIn.value='';chatIn.blur();chatBar.style.display='none'}else if(e.key==='ArrowUp'&&chatPrev){chatIn.value=chatPrev;setTimeout(()=>{try{chatIn.setSelectionRange(chatPrev.length,chatPrev.length)}catch(err){}},0)}e.stopPropagation()});
chatIn.addEventListener('keyup',e=>e.stopPropagation());
// columna derecha unica (disposicion v86): paloma, rejilla, micro, minimapa, construcciones, ajustes, chat
function placeRight(){
 try{
  const H=innerHeight,short=H<700;
  const B=short?44:48,g=short?4:8,S=short?84:106;
  const top=v=>'calc(max(8px,env(safe-area-inset-top)) + '+v+'px)';
  const put=(id,t,w)=>{const e=$(id);if(!e)return;e.style.position='fixed';e.style.right='8px';e.style.top=top(t);e.style.width=w+'px';e.style.height=w+'px';e.style.fontSize=Math.round(w*0.46)+'px';e.style.zIndex='6'};
  put('bFly',34,B);put('bInv',34+B+g,B);put('bMic',34+2*(B+g),B);
  const mmT=34+3*(B+g);
  const mm=$('mm');if(mm){mm.style.top=top(mmT);mm.style.width=(S-6)+'px';mm.style.height=(S-6)+'px'}
  const lowT=mmT+S+4;
  put('bBuild',lowT,B);put('bSet',lowT+B+g,B);put('bChat',lowT+2*(B+g),B);
  try{rightMenuLayout()}catch(e){}
 }catch(e){}
}
function placeVoice(){try{const e=$('bVoice');if(!e)return;
  const H=innerHeight,short=H<700,B=short?44:48,g=short?4:8,S=short?84:106;
  const mmT=34+3*(B+g),lowT=mmT+S+4;
  const mb=document.getElementById('bMenu'),mr=mb?mb.getBoundingClientRect():null;
  let topPx=(mr&&mr.height>0&&mr.bottom>0)?(mr.bottom+g):Math.max(8,8+lowT+4*(B+g));
  try{const dk=document.getElementById('vozDock');if(dk){const r=dk.getBoundingClientRect();if(r.height>0&&r.bottom+g>topPx)topPx=r.bottom+g}}catch(x){}
  e.style.position='fixed';e.style.right='8px';e.style.left='auto';e.style.transform='none';
  e.style.top=topPx+'px';
  e.style.width=B+'px';e.style.height=B+'px';e.style.borderRadius='50%';e.style.padding='0';
  e.style.fontSize=Math.round(B*0.46)+'px';e.style.zIndex='6'}catch(x){}}
setTimeout(()=>{placeRight();placeVoice()},0);
addEventListener('resize',()=>setTimeout(()=>{placeRight();placeVoice()},60));addEventListener('orientationchange',()=>setTimeout(()=>{placeRight();placeVoice()},200));
bChat.addEventListener('click',()=>{const v=chatBar.style.display==='none';chatBar.style.display=v?'flex':'none';const p=document.getElementById('padF');if(p)p.style.display=v?'none':'';if(v)chatIn.focus();else chatIn.blur()});
const bSet=document.createElement('button');bSet.className='pbtn';bSet.id='bSet';bSet.textContent='⚙';bSet.setAttribute('aria-label','Ajustes');
bSet.style.cssText='position:fixed;right:8px;top:calc(max(8px,env(safe-area-inset-top)) + 366px);width:48px;height:48px;font-size:22px;z-index:6;display:flex';document.body.appendChild(bSet);
const smenu=document.createElement('div');smenu.style.cssText='position:fixed;inset:0;z-index:9;background:#000b;display:none;align-items:center;justify-content:center';
smenu.innerHTML='<div id="smPanel" style="background:#c6c6c6;border:4px solid #373737;padding:14px;border-radius:6px;width:min(92vw,380px);max-height:88vh;max-height:88dvh;overflow-y:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y;overscroll-behavior:contain;box-sizing:border-box;color:#222;font:700 15px sans-serif"><div style="font-size:18px;margin-bottom:6px">Modo de juego</div><div id="smMode" style="display:flex;gap:8px"></div><div style="font-size:12px;margin:4px 0 10px;color:#444" id="smModeD"></div><div style="font-size:18px;margin-bottom:6px">Dificultad del mundo</div><div id="smDiff" style="display:grid;grid-template-columns:1fr 1fr;gap:8px"></div><div style="font-size:12px;margin:4px 0 10px;color:#444">La dificultad vale para todos los jugadores de este mundo.</div><div style="font-size:18px;margin-bottom:6px">Romper y poner bloques</div><div id="smPerm" style="display:grid;gap:6px;margin-bottom:10px"></div><div style="font-size:18px;margin-bottom:6px">Clima (solo para ti)</div><div id="smWx" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px"></div><div style="font-size:18px;margin-bottom:6px">Cámara</div><div id="smCam" style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:10px"></div><div style="font-size:18px;margin-bottom:6px">Grabar video</div><div id="smRec" style="display:grid;grid-template-columns:1fr 1fr;gap:8px"></div><div id="smRecD" style="font-size:12px;margin:4px 0 10px;color:#444">Graba lo que ves y, si el navegador da micrófono, tu voz; luego lo ves, lo guardas o lo compartes.</div><button id="smClose" style="position:sticky;bottom:-14px;width:100%;padding:14px;font:800 17px sans-serif;border:0;border-radius:6px;background:#373737;color:#fff;touch-action:manipulation">Cerrar</button></div>';
document.body.appendChild(smenu);
// ===== Grabar video con voz (clip de la partida), desde el panel de Ajustes =====
let recM=null,recChunks=[],recStream=null,recMic=null,recT0=0,recLastBytes=0;
async function recStart(){
 if(recM)return;
 if(typeof MediaRecorder==='undefined'||!renderer.domElement.captureStream){showTip('Este navegador no puede grabar video');return}
 try{
  const cs=renderer.domElement.captureStream(30);let tracks=[...cs.getVideoTracks()];
  try{const ms=await Promise.race([navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}}),new Promise(r=>setTimeout(()=>r(null),1500))]);if(ms){tracks=tracks.concat(ms.getAudioTracks());recMic=ms}}catch(e){}
  recStream=new MediaStream(tracks);recChunks=[];
  const conAudio=recStream.getAudioTracks().length>0;
  const cands=conAudio?['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm']:['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'];
  let mime='',ultErr=null;
  for(const cand of cands){try{recM=new MediaRecorder(recStream,{mimeType:cand});mime=cand;break}catch(e){recM=null;ultErr=e}}
  if(!recM){try{recM=new MediaRecorder(recStream)}catch(e){throw (ultErr||e)}}
  window.__recMime=mime;
  recM.ondataavailable=e=>{if(e.data&&e.data.size)recChunks.push(e.data)};
  recM.onstop=()=>{
   const blob=new Blob(recChunks,{type:recChunks[0]&&recChunks[0].type||'video/webm'});recLastBytes=blob.size;
   window.__vidBlob=blob;window.__recType=blob.type;
   const url=URL.createObjectURL(blob);
   const ext=(/mp4/i.test(blob.type)?'mp4':'webm');
   const fname='mundo-cubos-'+new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')+'.'+ext;
   const segs=Math.max(0.1,(performance.now()-recT0)/1000).toFixed(1);
   let box=document.getElementById('recBox');
   if(!box){box=document.createElement('div');box.id='recBox';box.style.cssText='position:fixed;right:10px;bottom:112px;z-index:41;width:min(80vw,250px);background:rgba(18,18,18,.93);border:3px solid #373737;border-radius:8px;padding:10px;display:flex;flex-direction:column;gap:8px;color:#fff;font:700 13px sans-serif;box-shadow:0 4px 14px #0007';document.body.appendChild(box)}
   box.innerHTML='';
   const ttl=document.createElement('div');ttl.textContent='Video listo  -  '+Math.round(blob.size/1024)+' KB  -  '+segs+' s';ttl.style.cssText='font:800 13px sans-serif;line-height:1.25';box.appendChild(ttl);
   const nom=document.createElement('div');nom.textContent=fname;nom.style.cssText='font:600 11px sans-serif;color:#bbb;word-break:break-all';box.appendChild(nom);
   const row=document.createElement('div');row.style.cssText='display:flex;gap:6px;flex-wrap:wrap';box.appendChild(row);
   const mkB=(t,fn)=>{const b2=document.createElement('button');b2.textContent=t;b2.style.cssText='flex:1;min-width:62px;padding:10px 6px;font:800 13px sans-serif;border:0;border-radius:6px;background:#4a6a8a;color:#fff;touch-action:manipulation';b2.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();fn()});row.appendChild(b2);return b2};
   const cerrar=()=>{box.style.display='none';try{const fv=document.getElementById('recFull');if(fv){const vv=fv.querySelector('video');if(vv)vv.pause();fv.style.display='none'}}catch(e){}};
   let auto=setTimeout(cerrar,9000);
   const toca=()=>{clearTimeout(auto);auto=setTimeout(cerrar,9000)};
   box.addEventListener('pointerdown',toca);
   mkB('Ver',()=>{toca();abrirVisor(url)});
   mkB('Guardar',()=>{toca();const a=document.createElement('a');a.href=url;a.download=fname;document.body.appendChild(a);a.click();a.remove()});
   mkB('Compartir',async()=>{toca();try{const f=new File([blob],fname,{type:blob.type||'video/webm'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Mundo Cubos'})}else{showTip('Este navegador no comparte archivos: usa Guardar y compÃ¡rtelo desde tus archivos')}}catch(e){if(!/abort/i.test(String((e&&e.name)||e)))showTip('No se pudo compartir')}});
   mkB('Cerrar',()=>{clearTimeout(auto);cerrar()});
   box.style.display='flex';
   showTip('Video listo: '+Math.round(blob.size/1024)+' KB ('+segs+' s)');
   if(recStream)recStream.getTracks().forEach(t=>t.stop());recStream=null;recM=null;recMic=null;
   try{refreshSet()}catch(e){}
  };
  recM.start(1000);recT0=performance.now();
showTip(recStream&&recStream.getAudioTracks().length?'Grabando con voz...':'Grabando video (sin micrófono)...');
  try{refreshSet()}catch(e){}
 }catch(e){showTip('No se pudo grabar: '+(e&&e.message||e))}
}
function abrirVisor(url){
 let ov=document.getElementById('recFull');
 if(!ov){ov=document.createElement('div');ov.id='recFull';ov.style.cssText='position:fixed;inset:0;z-index:46;background:rgba(0,0,0,.9);display:none;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:12px';document.body.appendChild(ov)}
 ov.innerHTML='';
 const v=document.createElement('video');v.src=url;v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');v.controls=false;v.style.cssText='max-width:94vw;max-height:74vh;border:4px solid #373737;border-radius:6px;background:#000';
 ov.appendChild(v);
 const bar=document.createElement('div');bar.style.cssText='display:flex;gap:10px';ov.appendChild(bar);
 const mk=(t,fn)=>{const b3=document.createElement('button');b3.textContent=t;b3.style.cssText='padding:12px 18px;font:800 15px sans-serif;border:0;border-radius:6px;background:#4a6a8a;color:#fff;touch-action:manipulation';b3.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();fn()});bar.appendChild(b3);return b3};
 const alt=()=>{if(v.paused){const p=v.play();if(p&&p.catch)p.catch(()=>{});play.textContent='Pausa'}else{v.pause();play.textContent='Reproducir'}};
 const play=mk('Reproducir',alt);
 v.addEventListener('click',alt);
 v.addEventListener('ended',()=>{play.textContent='Reproducir'});
 mk('Cerrar',()=>{try{v.pause()}catch(e){}ov.style.display='none'});
 ov.style.display='flex';
}
function recStop(){if(!recM)return;recM.stop();try{refreshSet()}catch(e){}}
function refreshSet(){const sb=(el,txt,on,fn)=>{const b=document.createElement('button');b.textContent=txt;b.style.cssText='flex:1;padding:12px;font:800 15px sans-serif;border:3px solid #373737;border-radius:6px;touch-action:manipulation;color:#fff;background:'+(on?'#c47a1a':'#4a6a8a');b.addEventListener('click',fn);el.appendChild(b)};
 const m=smenu.querySelector('#smMode'),d=smenu.querySelector('#smDiff'),wx=smenu.querySelector('#smWx');m.innerHTML='';d.innerHTML='';wx.innerHTML='';const pm=smenu.querySelector('#smPerm');pm.innerHTML='';
 const rc=smenu.querySelector('#smRec');if(rc){rc.innerHTML='';sb(rc,'Empezar',!!recM,()=>recStart());sb(rc,'Parar',!recM,()=>recStop());
  const rd=smenu.querySelector('#smRecD');if(rd)rd.textContent=recM?('Grabando... '+((performance.now()-recT0)/1000).toFixed(0)+' s'):'Graba lo que ves y tu voz, y lo descarga como video.'}
 const cm=smenu.querySelector('#smCam');if(cm){cm.innerHTML='';[['1RA','1RA persona',0],['3RA','3RA (atrás)',1],['2DA','2DA (atrás, cerca)',2]].forEach(([t,n,v])=>sb(cm,t,camView===v,()=>setCamView(v)))}
 const pt=document.createElement('button');pt.innerHTML='<div style="font:800 15px sans-serif">Romper y poner bloques a mano</div><div style="font:900 18px sans-serif;margin-top:3px">'+(NOBREAK?'BLOQUEADO para todos':'PERMITIDO para todos')+'</div>';pt.style.cssText='width:100%;padding:10px;border:3px solid #373737;border-radius:6px;color:#fff;touch-action:manipulation;background:'+(NOBREAK?'#a33b3b':'#2f8f4a');pt.addEventListener('click',()=>setNoBreak(!NOBREAK));pm.appendChild(pt);{const h=document.createElement('div');h.textContent=NOBREAK?'Nadie puede romper ni poner bloques a mano. Las construcciones del menú sí se pueden poner.':'Todos pueden romper y poner bloques a mano.';h.style.cssText='font:700 12px sans-serif;color:#333;line-height:1.3';pm.appendChild(h)}
 {const names=[me.name];try{for(const [id,pp] of peers)if(pp&&pp.name&&pp.name!==me.name)names.push(pp.name)}catch(e){}
  for(const n of names){const q=permOf(n);const row=document.createElement('div');row.style.cssText='border:2px solid #8a8a8a;border-radius:6px;padding:6px;background:#dedede';
   const lb=document.createElement('div');lb.textContent=n+(n===me.name?' (tú)':'');lb.style.cssText='font:800 13px sans-serif;color:#222;margin-bottom:4px;overflow:hidden;text-overflow:ellipsis';row.appendChild(lb);
   const bb=document.createElement('div');bb.style.cssText='display:flex;gap:6px';
   const mk=(txt,on,fn)=>{const bt=document.createElement('button');bt.textContent=txt;bt.style.cssText='flex:1;padding:8px;font:800 12px sans-serif;border:2px solid #373737;border-radius:5px;color:#fff;background:'+(NOBREAK?'#6b6b6b':(on?'#2f8f4a':'#a33b3b'));bt.addEventListener('click',fn);bb.appendChild(bt)};
   const eR=NOBREAK?false:(q.r!==false),eP=NOBREAK?false:(q.p!==false);
   mk('Romper: '+(eR?'permitido':'bloqueado'),eR,()=>setPerm(n,'r',q.r===false));mk('Poner: '+(eP?'permitido':'bloqueado'),eP,()=>setPerm(n,'p',q.p===false));
   row.appendChild(bb);pm.appendChild(row)}}
[['auto','Automático'],['clear','Despejado'],['rain','Lluvia'],['storm','Tormenta'],['snow','Nieve'],['blizzard','Ventisca']].forEach(([v,n])=>sb(wx,n,(WX_OVR||'auto')===v,()=>setWeather(v)));
 sb(m,'Supervivencia',me.mode!=='creative',()=>setMode('survival'));sb(m,'Creativo',me.mode==='creative',()=>setMode('creative'));
 smenu.querySelector('#smModeD').textContent=me.mode==='creative'?'Creativo: no recibes daño, rompes bloques al instante y puedes volar (🕊).':'Supervivencia: recibes daño y puedes morir.';
 DIFFN.forEach((n,i)=>sb(d,n,DIFF===i,()=>{DIFF=i;pub(PFX+'/d',String(i),true);refreshSet();showTip('Dificultad: '+n)}))}
function setMode(m){me.mode=m;try{localStorage.setItem('mc_mode',m)}catch(e){}if(m==='creative'){me.hp=20;try{drawHearts()}catch(e){}}refreshBar();buildInv();refreshSet();showTip(m==='creative'?'Modo creativo':'Modo supervivencia')}
bSet.addEventListener('click',()=>{brk.holding=false;refreshSet();smenu.style.display='flex'});smenu.querySelector('#smClose').addEventListener('click',()=>{smenu.style.display='none'});smenu.addEventListener('click',e=>{if(e.target===smenu)smenu.style.display='none'});
const bBuild=document.createElement('button');bBuild.className='pbtn';bBuild.id='bBuild';bBuild.textContent='🏗';bBuild.setAttribute('aria-label','Construcciones');
bBuild.style.cssText='position:fixed;right:8px;top:calc(max(8px,env(safe-area-inset-top)) + 312px);width:48px;height:48px;font-size:22px;z-index:6;display:flex';
document.body.appendChild(bBuild);
const bmenu=document.createElement('div');bmenu.style.cssText='position:fixed;inset:0;z-index:9;background:#000b;display:none;align-items:center;justify-content:center';
bmenu.innerHTML='<div style="background:#c6c6c6;border:4px solid #373737;padding:14px;border-radius:6px;width:min(92vw,380px);max-height:90vh;max-height:90dvh;overflow-y:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y;overscroll-behavior:contain;box-sizing:border-box;color:#222;font:700 15px sans-serif"><div style="margin-bottom:6px">Elige una construcción. Luego toca el suelo donde quieres que aparezca.</div><div id="bmList"></div><button id="bmClose" style="margin-top:10px;width:100%;padding:14px;font:800 17px sans-serif;border:0;border-radius:6px;background:#373737;color:#fff;touch-action:manipulation">Cerrar</button></div>';
bmenu.addEventListener('click',e=>{if(e.target===bmenu)bmenu.style.display='none'});document.body.appendChild(bmenu);
const bml=bmenu.querySelector('#bmList');
[['🗑 Quitar una construcción','__DEL__','Toca la construcción que quieres quitar'],['↔ Mover una construcción','__MOVE__','Toca la construcción que quieres mover']].forEach(o=>{const b=document.createElement('button');b.textContent=o[0];b.style.cssText='display:block;width:100%;margin:5px 0;padding:14px;font:800 16px sans-serif;border:3px solid #7a2a2a;border-radius:6px;background:#b05050;color:#fff;touch-action:manipulation';b.addEventListener('click',()=>{pendingBuild=o[1];bmenu.style.display='none';bBuild.style.background='#d14a2f';showTip(o[2])});bml.appendChild(b)});
function thumbFor(name){
 const _s=(window.THUMBS||{})[name];
 if(_s){const c=document.createElement('canvas');c.width=112;c.height=112;const g=c.getContext('2d');const im=new Image();im.onload=()=>{try{g.drawImage(im,30,0,180,180,0,0,112,112)}catch(e){}};im.src=_s;return c}
 const S={'Casa':[3,'tri','#c9a06a','#7c4a28'],'Torre':[9,'spire','#9a9a9a','#5c5c5c'],'Templo':[5,'flat','#e6e2d0','#b8b2a0'],'Castillo':[6,'crenel','#a8a8a8','#707070'],'Pozo':[2,'well','#9a9a9a','#7c4a28'],'Gran Pirámide':[8,'pyr','#e0d8b0','#c8c090'],'Faro de Alejandría':[10,'light','#f0f0f0','#d0a020'],'Gran Arco':[7,'arch','#d8d0b0','#c0b898'],'Coloso':[8,'statue','#c8b070','#a89050'],'Casa moderna':[4,'modern','#d2d2d2','#a8a8a8'],'Rascacielos':[11,'spire','#8ab0d0','#5a80a0'],'Plaza moderna':[1,'flat','#c8c8c8','#e0e0e0'],'Casa grande':[5,'tri','#c9a06a','#7c4a28']};
 const p=S[name]||[3,'tri','#aaa','#777'];const h=p[0],kind=p[1],wc=p[2],rc=p[3];
 const c=document.createElement('canvas');c.width=56;c.height=56;const g=c.getContext('2d');
 g.fillStyle='#5d6b7a';g.fillRect(0,0,56,56);
 const H=Math.min(42,10+h*2.9),top=50-H,bot=50,bx0=14,bx1=42;
 const rect=(x0,y0,x1,y1,col)=>{g.fillStyle=col;g.fillRect(x0,y0,x1-x0,y1-y0)};
 if(kind==='pyr'){g.fillStyle=wc;g.beginPath();g.moveTo(28,6);g.lineTo(50,bot);g.lineTo(6,bot);g.closePath();g.fill();g.fillStyle=rc;g.beginPath();g.moveTo(28,6);g.lineTo(50,bot);g.lineTo(28,bot);g.closePath();g.fill()}
 else if(kind==='tri'){rect(bx0,top+10,bx1,bot,wc);g.fillStyle=rc;g.beginPath();g.moveTo(bx0-4,top+10);g.lineTo(28,top-4);g.lineTo(bx1+4,top+10);g.closePath();g.fill();rect(26,top+16,30,top+24,'#6a4326')}
 else if(kind==='spire'){rect(bx0+6,top+8,bx1-6,bot,wc);g.fillStyle=rc;g.beginPath();g.moveTo(28,top-4);g.lineTo(bx1-6,top+8);g.lineTo(bx0+6,top+8);g.closePath();g.fill();g.fillStyle='#9ad0f0';for(let i=0;i<3;i++)g.fillRect(24,top+16+i*9,8,5)}
 else if(kind==='crenel'){rect(8,top+6,48,bot,wc);g.fillStyle=rc;for(let i=0;i<4;i++)g.fillRect(8+i*11,top,7,8);g.fillStyle='#6a4326';g.fillRect(25,bot-12,6,12)}
 else if(kind==='well'){rect(14,bot-12,42,bot,wc);rect(14,bot-22,42,bot-18,rc);g.fillStyle=wc;g.fillRect(16,bot-22,3,5);g.fillRect(37,bot-22,3,5);g.fillStyle='#3a6a9a';g.fillRect(18,bot-11,20,4)}
 else if(kind==='light'){g.fillStyle=wc;g.beginPath();g.moveTo(18,bot);g.lineTo(22,top+8);g.lineTo(34,top+8);g.lineTo(38,bot);g.closePath();g.fill();g.fillStyle=rc;g.fillRect(22,top+2,12,7);g.fillStyle='#ffe27a';g.fillRect(25,top-4,6,6)}
 else if(kind==='arch'){rect(10,top+4,20,bot,wc);rect(36,top+4,46,bot,wc);rect(10,top+4,46,top+12,wc);g.fillStyle=rc;rect(10,top+4,20,top+12,rc);rect(36,top+4,46,top+12,rc)}
 else if(kind==='statue'){g.fillStyle=wc;g.beginPath();g.arc(28,top+7,6,0,7);g.fill();rect(24,top+13,32,bot-10,wc);rect(18,top+18,20,bot-26,wc);rect(36,top+18,38,bot-26,wc);g.fillStyle=rc;rect(20,bot-10,36,bot,rc)}
 else if(kind==='modern'){rect(8,bot-28,48,bot,wc);rect(8,bot-36,34,bot-28,wc);g.fillStyle='#6ab0e0';for(let i=0;i<4;i++)g.fillRect(12+i*9,bot-24,6,8);for(let i=0;i<2;i++)g.fillRect(12+i*9,bot-34,6,5);g.fillStyle=rc;g.fillRect(8,bot-28,48,3)}
 else{rect(8,bot-10,48,bot,wc);g.fillStyle=rc;g.fillRect(8,bot-15,48,6)}
 g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=2;g.strokeRect(1,1,54,54);
 return c}
STRUCTS.forEach(d=>{const b=document.createElement('button');const th=thumbFor(d[0]);th.style.cssText='width:44px;height:44px;flex:0 0 44px;border-radius:5px';const lb=document.createElement('span');lb.textContent=d[0]+'  ('+d[1]+'x'+d[2]+')';b.style.cssText='display:flex;align-items:center;gap:10px;width:100%;margin:5px 0;padding:10px;font:800 16px sans-serif;border:3px solid #6b6b6b;border-radius:6px;background:#8b8b8b;color:#fff;text-align:left;touch-action:manipulation';b.appendChild(th);b.appendChild(lb);
 b.addEventListener('click',()=>{pendingBuild=d[0];bmenu.style.display='none';bBuild.style.background='#2fd16a';showTip('Toca el suelo para construir: '+d[0])});bml.appendChild(b)});
bBuild.addEventListener('click',()=>{if(pendingBuild){pendingBuild=null;bBuild.style.background='';showTip('Construcción cancelada');return}brk.holding=false;bmenu.style.display='flex'});
bmenu.querySelector('#bmClose').addEventListener('click',()=>{bmenu.style.display='none'});

let atkCd=0;
function updateBreaking(dt){
 if(me.dead){brk.holding=false}
 atkCd-=dt;
 if(brk.holding){const hb=raycast(6);const mt=mobTarget();if(mt&&!mt.bot&&(!hb||Math.hypot(hb.x+.5-me.x,hb.z+.5-me.z)>Math.hypot(mt.x-me.x,mt.z-me.z)+0.2)){brk.prog=0;brk.tx=-1;crackMesh.visible=false;if(atkCd<=0){atkCd=.7;if(mt.bot)hitBot(mt.botRef);else hitMob(mt)}return}}
 if(!brk.holding){brk.prog=0;brk.tx=-1;crackMesh.visible=false;return}
 swing=Math.max(swing,0.55+0.45*Math.sin(performance.now()*0.018));
 const h=raycast(5.5);
 if(!h||get(h.x,h.y,h.z)===0||h.y<=0){brk.prog=0;brk.tx=-1;crackMesh.visible=false;return}
 if(brk.cool>0){brk.cool-=dt;crackMesh.visible=false;return}
 if(h.x!==brk.tx||h.y!==brk.ty||h.z!==brk.tz){brk.tx=h.x;brk.ty=h.y;brk.tz=h.z;brk.prog=0}
 const t=get(h.x,h.y,h.z);
 brk.prog+=dt/((TYPES[t]||{}).hard*0.75)*(curTool()&&curTool()===TOOLOF[t]?4:1)*(me.mode==='creative'?60:1);brk.tick-=dt;if(brk.tick<=0){brk.tick=.22;sBreakTick(t)}
 const stage=Math.min(9,Math.floor(brk.prog*10));
 crackMesh.visible=true;crackMesh.position.set(h.x+.5,h.y+.5,h.z+.5);crackTex.offset.x=stage*0.1;
 if(brk.prog>=1){doBreakAt(h.x,h.y,h.z);try{dispatchEvent(new CustomEvent('mc:romper'))}catch(e){};brk.prog=0;brk.tx=-1;brk.cool=0.18;crackMesh.visible=false}
}

// ================= Hotbar e inventario =================
function toolIcon(t,g){const k=(TYPES[t]||{}).tool;const P=[];for(let i=0;i<16;i++)P.push(new Array(16).fill(0));
 const set=(x,y,c)=>{if(x>=0&&y>=0&&x<16&&y<16)P[y][x]=c};
 for(let i=0;i<9;i++){const x=2+i,y=14-i;set(x,y,'b');set(x+1,y,'d')}
 if(k==='pick'){for(let t2=-5;t2<=5;t2++){const off=Math.round(t2*t2/6);const x=10+t2-off,y=5+t2+off;set(x,y,'g');set(x+1,y,'w');set(x,y+1,'s')}}
 else if(k==='axe'){for(let y=2;y<=8;y++)for(let x=8;x<=13;x++){if((x-8)+(y-2)>8&&y>3)continue;set(x,y,(x<10?'w':y>6?'s':'g'))}}
 else{for(let y=1;y<=6;y++)for(let x=9;x<=13;x++){if(Math.abs(x-11)+Math.abs(y-3.5)>3.4)continue;set(x,y,x<11?'w':'g')}}
 const col={b:'#9a6a2c',d:'#5a3a15',g:'#b8bcc4',w:'#e6e9ee',s:'#80868f'};
 const O=P.map(r=>r.slice());for(let y=0;y<16;y++)for(let x=0;x<16;x++){if(P[y][x])continue;let n=false;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+dx,yy=y+dy;if(xx>=0&&yy>=0&&xx<16&&yy<16&&P[yy][xx])n=true}if(n)O[y][x]='k'}
 col.k='#1c1c1c';for(let y=0;y<16;y++)for(let x=0;x<16;x++){const c=O[y][x];if(c){g.fillStyle=col[c];g.fillRect(x,y,1,1)}}}
function icon(t){const c=document.createElement('canvas');c.width=c.height=TS;const g=c.getContext('2d');g.imageSmoothingEnabled=false;const TI=TYPES[t]||{};if(typeof TI.icono==='string'&&TI.icono.slice(0,5)==='data:'){const im=new Image();im.onload=function(){try{g.clearRect(0,0,TS,TS);g.drawImage(im,0,0,TS,TS)}catch(e){}};im.src=TI.icono;return c}if(TI.tool){toolIcon(t,g);return c}const TI2=TYPES[t]||{};const ti=TI2.icon;if(ti==null)return c;
 g.drawImage(atlasCv,(ti%AT)*TS,Math.floor(ti/AT)*TS,TS,TS,0,0,TS,TS);
 if(t===1){g.globalAlpha=1;g.drawImage(atlasCv,(T.GS%AT)*TS,Math.floor(T.GS/AT)*TS,TS,TS,0,0,TS,TS);g.drawImage(atlasCv,0,0,TS,5,0,0,TS,5)}
 return c}
const bar=$('bar');const slotBtns=[];
for(let i=0;i<9;i++){const b=document.createElement('button');b.dataset.i=i;b.setAttribute('aria-label','Casilla '+(i+1));bar.appendChild(b);slotBtns.push(b);
 b.addEventListener('click',()=>selSlot(i))}
function refreshBar(){try{window.__aplicarBarra&&window.__aplicarBarra()}catch(e){}slotBtns.forEach((b,i)=>{b.innerHTML='';const __t=me.hot[i];b.style.display=__t?'':'none';if(!__t){b.classList.remove('sel');return}b.appendChild(icon(__t));const tt=TYPES[__t]||{};if(tt.tool&&!tt.sinBarra){const d=document.createElement('div');const f=Math.max(0,me.dur[i]/tt.dur);d.style.cssText='position:absolute;left:4px;right:4px;bottom:3px;height:3px;background:#222';const e=document.createElement('div');e.style.cssText='height:3px;width:'+(f*100)+'%;background:'+(f>.5?'#3c3':f>.25?'#ec3':'#e33');d.appendChild(e);b.style.position='relative';b.appendChild(d)}b.classList.toggle('sel',i===me.slot)});setHand()}
function selSlot(i){me.slot=i;refreshBar()}
window.__juego={
 pos:function(){return{x:me.x,y:me.y,z:me.z,yaw:me.yaw,pitch:me.pitch}},
 mirar:function(pi,ya){me.pitch=pi;me.yaw=ya;return true},mirando:function(){var h=raycast(6);return h?{x:h.x,y:h.y,z:h.z}:null},
 minar:function(){var h=raycast(6);if(!h)return false;doBreakAt(h.x,h.y,h.z);return true},
 poner:function(){var h=raycast(6);if(!h)return false;var t=me.hot[me.slot];if(!t)return false;setBlock(h.x,h.y+1,h.z,t);return true},
 slot:function(i){selSlot(i);return me.slot},
 slotActual:function(){return me.slot},
 vel:function(){return Math.hypot(me.vx||0,me.vz||0)},
 empujar:function(f){me.vx=(me.vx||0)+Math.sin(me.yaw)*f;me.vz=(me.vz||0)+Math.cos(me.yaw)*f;return true}
};

refreshBar();
{const rb0=refreshBar;refreshBar=function(){rb0();slotBtns.forEach((b,i)=>{const t=me.hot[i];if(!t){return}if((TYPES[t]||{}).tool||me.mode==='creative'){b.style.opacity=1;return}const c=me.inv[t]||0;const d=document.createElement('div');d.textContent=c;d.style.cssText='position:absolute;right:3px;bottom:1px;font:800 12px sans-serif;color:#fff;text-shadow:1px 1px 0 #000';b.style.position='relative';b.appendChild(d);b.style.opacity=c?1:.45});try{bar.style.display=me.hot.some(function(t){return !!t})?'flex':'none'}catch(e){}}}
refreshBar();
(function(){try{
 var _bar=$('bar');if(!_bar||window.__barContraida)return;window.__barContraida=true;
 var _nom=document.createElement('div');_nom.id='barNom';_bar.appendChild(_nom);
 var _abierta=false,_tmr=0;
 function _vis(){var n=0;slotBtns.forEach(function(b){if(b.style.display!=='none')n++});return n||1}
 function _pintar(){try{
  if(_abierta){
   var n=_vis(),w=Math.max(26,Math.min(44,Math.floor((innerWidth-18)/n)));
   slotBtns.forEach(function(b){b.style.width=w+'px';b.style.height=w+'px'});
   var t=me.hot[me.slot],tt=(t&&TYPES[t])||{};
   _nom.textContent=tt.n||'';_nom.style.display=tt.n?'block':'none';
   _bar.classList.add('exp');
  }else{
   slotBtns.forEach(function(b){b.style.width='';b.style.height=''});
   _nom.style.display='none';_bar.classList.remove('exp');
  }
 }catch(e){}}
 function _cerrar(){if(!_abierta)return;_abierta=false;clearTimeout(_tmr);_tmr=0;_pintar()}
 function _espera(){clearTimeout(_tmr);_tmr=0;if(_abierta)_tmr=setTimeout(_cerrar,5000)}
 function _abrir(){_abierta=true;_pintar();_espera()}
 _bar.addEventListener('click',function(e){if(!_abierta){e.preventDefault();e.stopPropagation();_abrir()}},true);
 slotBtns.forEach(function(b){b.addEventListener('click',function(){if(_abierta)setTimeout(_cerrar,0)},false)});
 document.addEventListener('pointerdown',function(e){if(_abierta&&!_bar.contains(e.target))_cerrar()},true);
 var _rb=refreshBar;refreshBar=function(){_rb();_pintar()};
 window.__barraBar={abierta:function(){return _abierta},abrir:_abrir,cerrar:_cerrar};
 _pintar();
}catch(e){}})();
setInterval(function(){try{const B=(window.MUNDOS&&window.MUNDOS.barra&&window.MUNDOS.barra[WORLD])||null;if(B&&B!==window.__barRef){window.__aplicarBarra();refreshBar()}}catch(e){}},400);
const invg=$('invgrid');
const CATS=[['Herramientas',[16,17,18]],['Naturales',[1,2,3,5,6,10,14]],['Maderas',[4,11,25]],['Piedras',[3,7,12,19,20,21,23,24]],['Decoración',[8,22,9,13,26,27,28,29,15,30]],['Huevos',[32,33,34,35,36,37,38,39]]];
let invCat='Naturales';window.__invPick=null;
const invtabs=document.createElement('div');invtabs.style.cssText='display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px';invg.parentNode.insertBefore(invtabs,invg);
function buildInv(){
 invtabs.innerHTML='';invg.innerHTML='';
 CATS.forEach(([n])=>{const b=document.createElement('button');b.textContent=n;b.style.cssText='padding:8px 10px;font:800 13px sans-serif;border:3px solid #373737;border-radius:6px;touch-action:manipulation;color:#fff;background:'+(n===invCat?'#c47a1a':'#4a6a8a');b.addEventListener('click',()=>{invCat=n;buildInv()});invtabs.appendChild(b)});
 const list=CATS.find(c=>c[0]===invCat)[1];const surv=me.mode!=='creative';let shown=0;
 list.forEach(t=>{const isT=!!(TYPES[t]||{}).tool;if(surv&&!isT&&!(me.inv[t]>0))return;shown++;
  const b=document.createElement('button');b.title=(TYPES[t]||{}).n;b.style.position='relative';
  if(isT){b.style.background='#d4b25a';b.style.borderColor='#7a5a10'}
  b.appendChild(icon(t));
  const l=document.createElement('div');l.textContent=(TYPES[t]||{}).n.replace('Huevo: ','');l.style.cssText='font:800 10px/11px sans-serif;color:#fff;text-shadow:1px 1px 0 #000;position:absolute;left:1px;right:1px;bottom:1px;text-align:center;background:#0006;overflow:hidden;white-space:nowrap;text-overflow:ellipsis';b.appendChild(l);
  if(surv&&!isT){const q=document.createElement('div');q.textContent=me.inv[t];q.style.cssText='font:800 13px sans-serif;color:#fff;text-shadow:1px 1px 0 #000;position:absolute;right:3px;top:1px';b.appendChild(q)}
  b.style.outline=(window.__invPick===t)?'3px solid #7fd8ff':'none';b.addEventListener('click',()=>{window.__invPick=t;buildInv()});invg.appendChild(b)});
window.__invPinta=function(){const pie=document.getElementById('invPoner');if(!pie)return;const p=window.__invPick;pie.textContent=p?('PONER EN LA BARRA: '+((TYPES[p]||{}).n||'')):'ELIGE UN OBJETO ARRIBA';pie.disabled=!p;pie.style.background=p?'#2f7a3a':'#3a3f45'};
if(!document.getElementById('invPoner')){const pie=document.createElement('button');pie.id='invPoner';invg.parentNode.insertBefore(pie,invg.nextSibling);pie.style.cssText='margin-top:10px;width:100%;padding:14px;font:800 17px sans-serif;border:0;border-radius:6px;color:#fff;touch-action:manipulation';pie.onclick=function(){const p=window.__invPick;if(!p)return;me.hot[me.slot]=p;me.dur[me.slot]=(TYPES[p]||{}).dur||0;refreshBar();window.__invPick=null;buildInv();$('inv').style.display='none'}}
window.__invPinta();
 if(!shown){const e=document.createElement('div');e.textContent='Vacío. Rompe bloques para conseguirlos.';e.style.cssText='grid-column:1/-1;padding:14px;font:700 14px sans-serif;color:#444';invg.appendChild(e)}
}
buildInv();
$('invclose').addEventListener('click',()=>{$('inv').style.display='none'});
$('bInv').addEventListener('click',()=>{buildInv();$('inv').style.display='flex';brk.holding=false});

// ================= Entrada =================
const LOOK_T=0.0068,LOOK_M=0.0024;
function look(dx,dy,k){me.yaw-=dx*k;me.pitch-=dy*k;me.pitch=Math.max(-1.55,Math.min(1.55,me.pitch))}
addEventListener('keydown',e=>{resumeAudio();if(e.repeat)return;keys[e.code]=true;
 if(e.code==='Space'){jLatchT=performance.now();/* Sam (11 dic, 03:16): el doble toque de saltar solo vuela en CREATIVO; en supervivencia solo salta. */if(me.mode==='creative'){const n=performance.now();if(n-(window.__lastSpace||0)<300)toggleFly();window.__lastSpace=n}}
 if(e.code==='KeyF')toggleFly();
 if(e.code==='F5'||e.code==='KeyV'){e.preventDefault();cycleCam();return}
 if(e.code>='Digit1'&&e.code<='Digit9')selSlot(+e.code.slice(5)-1);
 if(e.code==='KeyE'){buildInv();$('inv').style.display=$('inv').style.display==='flex'?'none':'flex'}
 if(e.code==='KeyT'&&chatBar.style.display==='none'){const nmEl=document.getElementById('nm');if(!nmEl||nmEl.style.display==='none'){e.preventDefault();chatBar.style.display='flex';chatIn.focus();return}}});

addEventListener('keyup',e=>{keys[e.code]=false});
function toggleFly(){me.fly=!me.fly;me.vy=0;$('bFly').classList.toggle('on',me.fly);$('bDown').style.display=(me.fly&&isTouch)?'flex':'none'}
try{window.toggleFly=toggleFly}catch(e){}
const cv=$('gl'),zone=$('zone');
// escritorio: puntero bloqueado, clic izq manteniendo = romper, clic der = poner
zone.addEventListener('mousedown',e=>{
 if(performance.now()-lastTouch<800)return;resumeAudio();
 if(document.pointerLockElement!==zone){zone.requestPointerLock&&zone.requestPointerLock();return}
 if(e.button===0)brk.holding=true;else if(e.button===2)doPlace()});
addEventListener('mouseup',e=>{if(e.button===0&&performance.now()-lastTouch>800)brk.holding=false});
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===zone)look(e.movementX,e.movementY,LOOK_M)});
zone.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('contextmenu',e=>e.preventDefault(),true);
document.addEventListener('wheel',e=>{if(document.pointerLockElement!==zone)return;selSlot((me.slot+(e.deltaY>0?1:8))%9)},{passive:true});

// tactil (TouchEvent): joystick fijo a la izquierda; arrastrar en cualquier parte = mirar;
// mantener = romper (con grietas); toque corto = poner. Sin preventDefault: los botones siguen funcionando.
const stick=$('stick'),knob=$('knob');
let jId=null,lookT=null;
function stickCenter(){const r=stick.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,m:r.width/2-14}}
function stickMove(t){const c=stickCenter();let dx=t.clientX-c.x,dy=t.clientY-c.y;const r=Math.hypot(dx,dy);if(r>c.m){dx*=c.m/r;dy*=c.m/r}
 knob.style.left=(41+dx)+'px';knob.style.top=(41+dy)+'px';joy.x=dx/c.m;joy.y=dy/c.m;if(Math.hypot(joy.x,joy.y)<0.15){joy.x=0;joy.y=0}}
function stickEnd(){jId=null;joy.x=0;joy.y=0;knob.style.left='41px';knob.style.top='41px'}
stick.addEventListener('touchstart',e=>{lastTouch=performance.now();resumeAudio();if(jId!==null)return;const t=e.changedTouches[0];jId=t.identifier;stickMove(t)});
stick.addEventListener('touchmove',e=>{lastTouch=performance.now();for(const t of e.changedTouches)if(t.identifier===jId)stickMove(t)});
const jEnd=e=>{lastTouch=performance.now();for(const t of e.changedTouches)if(t.identifier===jId)stickEnd()};
stick.addEventListener('touchend',jEnd);stick.addEventListener('touchcancel',jEnd);
const HOLD_MS=560,MOVE_PX=12,MOVE_ARM=40;
zone.addEventListener('touchstart',e=>{lastTouch=performance.now();resumeAudio();if(lookT){let _v=false;for(const _t of e.touches)if(_t.identifier===lookT.id)_v=true;if(!_v){clearTimeout(lookT.timer);try{brk.holding=false}catch(x){}try{setAim(null)}catch(x){}lookT=null}}if(lookT)return;const t=e.changedTouches[0];
 lookT={id:t.identifier,x:t.clientX,y:t.clientY,sx:t.clientX,sy:t.clientY,t0:performance.now(),mode:'wait',timer:null};setAim(t.clientX,t.clientY);
 lookT.timer=setTimeout(()=>{if(lookT&&lookT.mode==='wait'){lookT.mode='break';brk.holding=true}},HOLD_MS)});
zone.addEventListener('touchmove',e=>{lastTouch=performance.now();if(!lookT)return;{let _v=false;for(const _t of e.touches)if(_t.identifier===lookT.id)_v=true;if(!_v){clearTimeout(lookT.timer);try{brk.holding=false}catch(x){}try{setAim(null)}catch(x){}lookT=null;return}}const _lid=lookT.id;for(const t of e.changedTouches)if(t.identifier===_lid){
 const mv=Math.hypot(t.clientX-lookT.sx,t.clientY-lookT.sy);
 if(lookT.mode==='wait'&&mv>MOVE_PX){lookT.mode='look';clearTimeout(lookT.timer);setAim(null)}
 if(lookT.mode==='look'){look(t.clientX-lookT.x,t.clientY-lookT.y,LOOK_T);
  // Sam (11 dic, 03:02): si el pulgar se corre mas de 12 px el mantener se cancelaba y
  // dejaba de romper. Si la deriva es menor a 40 px se vuelve a armar el mantener.
  clearTimeout(lookT.timer);
  if(mv<MOVE_ARM)lookT.timer=setTimeout(()=>{if(lookT&&lookT.mode==='look'){lookT.mode='break';brk.holding=true}},HOLD_MS);
 }else setAim(t.clientX,t.clientY);
 lookT.x=t.clientX;lookT.y=t.clientY}});
const lEnd=e=>{lastTouch=performance.now();if(!lookT)return;const _lid=lookT.id;for(const t of e.changedTouches)if(t.identifier===_lid){
 clearTimeout(lookT.timer);
 if(lookT.mode==='wait'&&performance.now()-lookT.t0<HOLD_MS+60)doPlace();
 if(lookT.mode==='break')brk.holding=false;
 setAim(null);lookT=null}if(e.touches&&e.touches.length===0&&lookT){clearTimeout(lookT.timer);try{brk.holding=false}catch(x){}setAim(null);lookT=null}};
zone.addEventListener('touchend',lEnd);zone.addEventListener('touchcancel',lEnd);
// boton saltar (toque doble = volar). Botones reales.
function press(el,down,up){let ts=0;
 el.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault();ts=performance.now();lastTouch=ts;down()},{passive:false});el.addEventListener('contextmenu',e=>e.preventDefault());
 const tu=()=>{lastTouch=performance.now();up()};el.addEventListener('touchend',tu);el.addEventListener('touchcancel',tu);
 el.addEventListener('mousedown',()=>{if(performance.now()-lastTouch<800)return;down()});
 el.addEventListener('mouseup',()=>{if(performance.now()-lastTouch<800)return;up()});
 el.addEventListener('mouseleave',()=>{if(performance.now()-lastTouch<800)return;up()})}
var jLatchT=-1e9,dLatchT=-1e9;let lastJ=0;
press($('bJump'),()=>{keys['Space']=true;jLatchT=performance.now();const n=performance.now();if(me.mode==='creative'&&n-lastJ<320)toggleFly();lastJ=n},()=>{keys['Space']=false});
press($('bDown'),()=>{keys['_down']=true;dLatchT=performance.now()},()=>{keys['_down']=false});
$('bFly').addEventListener('click',()=>{if(performance.now()-lastTouch<10)return;toggleFly()});
if(isTouch){var _pm=(typeof window.__montarPad==='function');if(_pm){try{window.__montarPad()}catch(e){}}stick.style.display=_pm?'none':'block';['bInv','bMic'].forEach(i=>$(i).style.display='flex');try{window.__montarPad&&window.__montarPad()}catch(e){}}
else{$('bInv').style.display='flex';$('bFly').style.display='flex';$('bMic').style.display='flex'}
document.addEventListener('gesturestart',e=>e.preventDefault());
const tip=$('tip');tip.textContent=isTouch?'Arrastra para mirar · Mantén para romper · Toca para poner · 🎤 voz':'Clic para jugar · WASD · Clic izq. romper · Clic der. poner · F volar · E bloques';
setTimeout(()=>{tip.style.opacity=0},7000);

// ================= Bucle =================
let dayK=1;
let last=performance.now();
function frame(t){
 const dt=Math.min(0.05,(t-last)/1000);last=t;
 physics(dt);setCam(t);updatePeers(dt);updateBots(dt);updateParts(dt);tickProyectiles(dt);try{fuenteTick(dt)}catch(e){}
 let n=0;for(const ci of dirty){buildChunk(ci);dirty.delete(ci);builtN++;if(++n>=2)break}
 const k=updateSky(dt);weatherTick(dt,k);dayK=k;
 updateHealth(dt);mobsTick(dt,k);updateFlow(dt);mapTick(dt);updateVoice(dt);streamTick(dt);
 updateBreaking(dt);
 const h=raycast(6);if(h){selBox.visible=true;selBox.position.set(h.x+.5,h.y+.5,h.z+.5)}else selBox.visible=false;
 swing=Math.max(0,swing-dt*3.2);
 hand.position.set(.34-Math.sin(swing*Math.PI)*0.12,-.3-Math.sin(swing*Math.PI)*0.08,-.55-Math.sin(swing*Math.PI)*0.12);
 hand.rotation.set(.2-Math.sin(swing*Math.PI)*1.0,.6,0);
 setHand();
 renderer.render(scene,camera);requestAnimationFrame(frame);
}
{const pcx=Math.floor(spawnC[0]/CH),pcz=Math.floor(spawnC[1]/CH);
 for(let a=pcx-5;a<=pcx+5;a++)for(let b=pcz-5;b<=pcz+5;b++){if(a<0||b<0||a>=NCX||b>=NCZ)continue;const ci=b*NCX+a;buildChunk(ci);dirty.delete(ci)}}
var _l=$('load');if(_l)_l.style.display='none';

// ================= Mapa y marcas =================
const mapCv=document.createElement('canvas');mapCv.width=SX;mapCv.height=SZ;const mapCx=mapCv.getContext('2d');let mapOx=0,mapOz=0;
function mapBuild(){try{window.__recalcMapa&&window.__recalcMapa()}catch(e){}const img=mapCx.createImageData(SX,SZ);
 mapOx=Math.floor(me.x)-160;mapOz=Math.floor(me.z)-160;try{roofC.clear()}catch(e){}
 for(let z=0;z<SZ;z++)for(let x=0;x<SX;x++){const wx=mapOx+x,wz=mapOz+z;const y=Math.min(SY-1,roofY(wx,wz)-1);const t=y>=0?get(wx,y,wz):0;let r,g,b;
  if(t===WATER){let d=0;let yy=y;while(yy>0&&get(wx,yy,wz)===WATER){d++;yy--}const k=Math.max(.45,1-d*.06);r=40*k;g=100*k;b=200*k}
  else{const a=TYPES[t]?(TYPES[t]||{}).avg:[.5,.5,.5];const sh=.65+.35*Math.min(1,y/36);r=a[0]*255*sh;g=a[1]*255*sh;b=a[2]*255*sh}
  const o=(z*SX+x)*4;img.data[o]=r;img.data[o+1]=g;img.data[o+2]=b;img.data[o+3]=255}
 mapCx.putImageData(img,0,0);mapDirty=false}
let marks=[];try{marks=JSON.parse(localStorage.getItem('mc_wp3')||'[]')}catch(e){marks=[]}
let wpActive=null;const mmC=$('mm').getContext('2d'),bigC=$('mapBig').getContext('2d');
function saveMarks(){try{localStorage.setItem('mc_wp3',JSON.stringify(marks))}catch(e){}}
const beacon=new THREE.Mesh(new THREE.BoxGeometry(.5,140,.5),new THREE.MeshBasicMaterial({color:0xffd400,transparent:true,opacity:.5,fog:false}));beacon.visible=false;scene.add(beacon);
function setActive(w){wpActive=w;if(w){beacon.position.set(w.x+.5,70,w.z+.5);beacon.visible=true;$('wpHud').style.display='block'}else{beacon.visible=false;$('wpHud').style.display='none'}}
function arrow(c,x,y,yaw,col,sz){c.save();c.translate(x,y);c.rotate(-yaw);c.fillStyle=col;c.strokeStyle='#000';c.lineWidth=1;c.beginPath();c.moveTo(0,-sz);c.lineTo(sz*.7,sz*.8);c.lineTo(0,sz*.4);c.lineTo(-sz*.7,sz*.8);c.closePath();c.fill();c.stroke();c.restore()}
function drawMarkers(c,sc,ox,oy,full){
 for(const w of wonders){const X=(w.x?w.x:w[1])*sc-ox,Z=(w.z?w.z:w[2])*sc-oy;c.fillStyle='#ffd400';c.strokeStyle='#000';c.beginPath();c.moveTo(X,Z-5);c.lineTo(X+4,Z);c.lineTo(X,Z+5);c.lineTo(X-4,Z);c.closePath();c.fill();c.stroke();if(full){c.fillStyle='#fff';c.font='bold 10px sans-serif';c.fillText(w[0],X+6,Z+3)}}
 marks.forEach(m=>{const X=m.x*sc-ox,Z=m.z*sc-oy;c.fillStyle='#ff3b3b';c.strokeStyle='#fff';c.beginPath();c.arc(X,Z,4,0,6.3);c.fill();c.stroke();if(full){c.fillStyle='#fff';c.font='bold 10px sans-serif';c.fillText(m.n,X+6,Z+3)}});
 const now=performance.now();for(const p of peers.values())if(now-p.seen<6000){c.fillStyle='hsl('+((p.hue||200))+',90%,60%)';c.beginPath();c.arc(p.x*sc-ox,p.z*sc-oy,3,0,6.3);c.fill()}
  // los bots locales tambien van en el mapa, aunque no esten en la lista de conectados
  try{for(const b of bots){if(b.caido)continue;c.fillStyle='hsl('+((b.hue||200))+',90%,60%)';c.beginPath();c.arc(b.x*sc-ox,b.z*sc-oy,3,0,6.3);c.fill()}}catch(e){}
 arrow(c,me.x*sc-ox,me.z*sc-oy,Math.atan2(Math.sin(me.yaw),Math.cos(me.yaw))*-1+0,'#fff',full?7:5);
 if(wpActive){const X=wpActive.x*sc-ox,Z=wpActive.z*sc-oy;c.strokeStyle='#ffd400';c.lineWidth=2;c.beginPath();c.arc(X,Z,7,0,6.3);c.stroke()}
}
let mapT=0;
function mapTick(dt){
 if(Math.abs(me.x-(mapOx+160))>8||Math.abs(me.z-(mapOz+160))>8)mapDirty=true;
 if(mapDirty&&(mapT-=dt)<=0){mapT=1.5;mapBuild()}
 const W=64,sx=me.x-W/2-mapOx,sz=me.z-W/2-mapOz;const k=100/W;
 mmC.clearRect(0,0,100,100);mmC.imageSmoothingEnabled=false;mmC.drawImage(mapCv,sx,sz,W,W,0,0,100,100);
 drawMarkers(mmC,k,(mapOx+sx)*k,(mapOz+sz)*k,false);
 if(wpActive){const dx=wpActive.x+.5-me.x,dz=wpActive.z+.5-me.z;const dist=Math.hypot(dx,dz);const fx=-Math.sin(me.yaw),fz=-Math.cos(me.yaw),rx=Math.cos(me.yaw),rz=-Math.sin(me.yaw);
  const ang=Math.atan2(dx*rx+dz*rz,dx*fx+dz*fz);const wa=$('wpArr'),wt=$('wpTxt');if(wa)wa.style.transform='rotate('+ang+'rad)';if(wt)wt.textContent=wpActive.n+' · '+Math.round(dist)+' m';
  if(dist<3){showTip('Llegaste a '+wpActive.n);setActive(null)}}
 const _mo=$('mapov');if(_mo&&_mo.style.display==='flex')drawBig();
}
function drawBig(){bigC.imageSmoothingEnabled=false;bigC.clearRect(0,0,320,320);bigC.drawImage(mapCv,0,0,320,320);drawMarkers(bigC,2,mapOx*2,mapOz*2,true);try{localStorage.setItem('mc_cover_'+WORLD,$('mapBig').toDataURL('image/jpeg',0.62))}catch(e){}}
function placesList(){const L=$('mapList');L.innerHTML='';
 const row=(label,x,z,del)=>{const d=document.createElement('div');d.style.cssText='display:flex;gap:4px;align-items:center;margin:4px 0;background:#d9d9d9;padding:4px 6px;border-radius:5px';
  const t=document.createElement('span');t.style.flex='1';t.textContent=label+' ('+Math.round(Math.hypot(x-me.x,z-me.z))+' m)';d.appendChild(t);
  const bt=(txt,fn,bg)=>{const b=document.createElement('button');b.textContent=txt;b.style.cssText='padding:8px 10px;font:800 13px sans-serif;border:0;border-radius:5px;color:#fff;background:'+bg+';touch-action:manipulation';b.addEventListener('click',fn);d.appendChild(b)};
  bt('Guiar',()=>{setActive({n:label,x,z});$('mapov').style.display='none'},'#2d6a9a');
  bt('Ir',()=>teleportTo(x,z),'#7a2d7a');
  if(del)bt('✕',del,'#a33');L.appendChild(d)};
 wonders.forEach(w=>row(w[0],w[1],w[2]));
 marks.forEach((m,i)=>row(m.n,m.x,m.z,()=>{marks.splice(i,1);saveMarks();placesList();drawBig()}));
}
let ultimoSuelo=null;function teleportTo(x,z){x=Math.max(2,Math.min(SX-3,Math.floor(x)));z=Math.max(2,Math.min(SZ-3,Math.floor(z)));let base=SY;for(let dx=-3;dx<=3;dx++)for(let dz=-3;dz<=3;dz++){const t=topAt(x+dx,z+dz);if(t&&t.t!==10&&t.y<base)base=t.y}const libre=(cx,cz)=>{const tp=topAt(cx,cz);if(!tp)return null;if(tp.t===10)return null;if(tp.y>base+1)return null;const suelo=tp.y+1;if(solidAt(cx,suelo,cz)||solidAt(cx,suelo+1,cz))return null;return{x:cx,z:cz,y:suelo}};let p=libre(x,z);if(!p){for(let r=1;r<=8&&!p;r++){const cand=[];for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++){if(Math.max(Math.abs(dx),Math.abs(dz))!==r)continue;cand.push({cx:Math.max(2,Math.min(SX-3,x+dx)),cz:Math.max(2,Math.min(SZ-3,z+dz)),d:dx*dx+dz*dz})}cand.sort((a,b)=>a.d-b.d);for(const c of cand){const q=libre(c.cx,c.cz);if(q){p=q;break}}}}if(!p&&ultimoSuelo&&libre(ultimoSuelo.x,ultimoSuelo.z))p={x:ultimoSuelo.x,z:ultimoSuelo.z,y:ultimoSuelo.y};if(!p){$('mapov').style.display='none';showTip('No hay un punto libre por aqui');return}me.x=p.x+.5;me.z=p.z+.5;me.y=p.y;me.vy=0;me.peak=me.y;try{const dx=x+.5-me.x,dz=z+.5-me.z;if(Math.abs(dx)+Math.abs(dz)>0.01)me.yaw=Math.atan2(dx,dz)}catch(e){}ultimoSuelo={x:p.x,z:p.z,y:p.y};$('mapov').style.display='none';showTip('Teletransportado')}
function addMark(x,z){const n='Marca '+(marks.length+1);marks.push({n,x:Math.floor(x),z:Math.floor(z)});saveMarks();placesList();drawBig()}
function openMap(){if(mapDirty)mapBuild();placesList();$('mapov').style.display='flex';brk.holding=false;drawBig()}
$('mm').addEventListener('click',openMap);$('mapClose').addEventListener('click',()=>{$('mapov').style.display='none'});
$('mapMark').addEventListener('click',()=>addMark(me.x,me.z));$('mapOff').addEventListener('click',()=>setActive(null));
$('mapBig').addEventListener('click',e=>{const r=e.target.getBoundingClientRect();const x=mapOx+(e.clientX-r.left)/r.width*SX,z=mapOz+(e.clientY-r.top)/r.height*SZ;addMark(x,z)});
addEventListener('keydown',e=>{if(e.code==='KeyM')($('mapov').style.display==='flex')?$('mapov').style.display='none':openMap()});

const VER=550;window.__VER=416;window.VERSION_JUEGO='v'+VER;
(()=>{const d=document.createElement('div');d.id='verTag';d.textContent='v'+VER;d.style.cssText='position:fixed;left:6px;top:44px;z-index:30;font:700 11px sans-serif;color:#fff;background:rgba(0,0,0,.45);padding:2px 6px;border-radius:6px;pointer-events:none';try{const _stb=document.createElement('style');_stb.id='barraFix';_stb.textContent='@media (max-width:520px){html:not(.mkMundo) #bar{top:auto!important;bottom:max(6px,env(safe-area-inset-bottom))!important}}';document.head.appendChild(_stb)}catch(e){}try{console.log('Mundo Cubos v'+VER)}catch(e){}d.style.setProperty('display','block','important');try{(function(){var g=function(){var e=document.getElementById('verTag');if(!e)return;if(getComputedStyle(e).display==='none'){e.style.setProperty('display','block','important')}};var t=document.getElementById('verTag');if(t){try{new MutationObserver(g).observe(t,{attributes:true,attributeFilter:['style']})}catch(e){}}[0,300,1200,3000,6000].forEach(function(ms){setTimeout(g,ms)})})();}catch(e){}
 const nu=document.createElement('div');nu.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(max(10px,env(safe-area-inset-bottom)) + 196px);z-index:60;display:none;background:rgba(18,22,28,.93);color:#fff;font:700 12px system-ui,sans-serif;padding:9px 14px;border-radius:20px;border:2px solid rgba(255,255,255,.55);box-shadow:0 4px 14px rgba(0,0,0,.35);pointer-events:auto;cursor:pointer;touch-action:manipulation;white-space:nowrap;max-width:92vw';nu.textContent='Hay una versión nueva · tocar para guardar y recargar';nu.setAttribute('role','button');nu.setAttribute('aria-label','Hay una versión nueva. Tocar para guardar la partida y recargar.');const __guardarAntes=function(){try{if(typeof window.__guardarAhora==='function'){window.__guardarAhora();return true}}catch(e){}return false};nu.addEventListener('click',function(){if(!__guardarAntes())return;try{go(String(Date.now()))}catch(e){location.reload()}});document.body.appendChild(nu);
 const go=v=>{const u=new URL(location.href);u.searchParams.set('v',v);location.replace(u.toString())};
 const check=async()=>{try{const r=await fetch(location.pathname,{cache:'no-cache'});const t=await r.text();const m=t.match(/const VER=(\d+)/);if(m&&+m[1]>VER){try{var __rec=function(){if(!__guardarAntes())return false;try{go(String(Date.now()))}catch(e){location.reload()}return true};var __menu=function(){try{var lb=document.getElementById('lobby');return !!lb&&getComputedStyle(lb).display!=='none'&&lb.getBoundingClientRect().height>0}catch(e){return true}};if(window.__franja){window.__franja('Hay una versión nueva',{prio:2,persist:true,estado:function(){return __menu()?{txt:'Hay versión nueva · tocar para guardar y recargar',onClick:__rec}:{txt:'Hay una versión nueva · tocar para guardar y recargar',onClick:__rec}}})}else{nu.style.display='block'}}catch(e){nu.style.display='block'}}}catch(e){}};
 setTimeout(check,1500);setInterval(check,60000)})();
const DEV=(()=>{let d='';try{d=new URLSearchParams(location.search).get('dev')||localStorage.getItem('mc_dev')||''}catch(e){}if(!d){d=Math.random().toString(36).slice(2,12)+Date.now().toString(36);try{localStorage.setItem('mc_dev',d)}catch(e){}}return d})();
function nn(t){return String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()}
function nameTaken(name){const k=nn(name),now=performance.now();
 for(const b of bots)if(nn(b.name)===k)return true;
 for(const n of BOTNAMES)if(nn(n)===k)return true;
 for(const p of peers.values())if(now-p.seen<6000&&nn(p.name)===k&&p.dv!==DEV)return true;
 return false}
function pickHue(){const used=[];for(const p of peers.values())used.push(p.hue||0);for(const b of bots)used.push(b.hue);
 let best=Math.floor(Math.random()*360),bd=-1;
 for(let t=0;t<40;t++){const h=Math.floor(Math.random()*360);let d=360;for(const u of used){const x=Math.abs(h-u)%360;d=Math.min(d,Math.min(x,360-x))}if(d>bd){bd=d;best=h}if(d>=40)return h}
 return best}
let nameOK=false,starting=false;
function nmMsg(t,bad){let e=$('nmErr');if(!e){e=document.createElement('div');e.id='nmErr';e.style.cssText='max-width:min(86vw,340px);text-align:center;font:800 16px sans-serif;padding:10px 12px;border-radius:8px;display:none';$('nmGo').insertAdjacentElement('afterend',e)}
 e.style.display=t?'block':'none';e.textContent=t||'';e.style.background=bad?'#a33b3b':'#2d6a9a';e.style.border='3px solid #fff'}
let CID='';try{CID=localStorage.getItem('mc_cid')||'';if(!CID){CID='c'+Math.random().toString(36).slice(2,10)+Date.now().toString(36);localStorage.setItem('mc_cid',CID)}}catch(e){CID='c'+Math.random().toString(36).slice(2,10)}
let __mcMenu=null;
function bumpPlay(k){
 let n=1;try{n=(+(localStorage.getItem('mc_plays_'+k)||0))+1;localStorage.setItem('mc_plays_'+k,n)}catch(e){}
 try{window.__plays=window.__plays||{};window.__plays.local=window.__plays.local||{};window.__plays.local[k]=n}catch(e){}
 try{if(typeof mqtt!=='undefined'){const c=mqtt.connect('wss://broker.hivemq.com:8884/mqtt',{clientId:'mcp_'+CID,clean:true,connectTimeout:6000,reconnectPeriod:0});c.on('connect',()=>{try{c.publish('mc/plays/'+k+'/'+CID,String(n),{qos:0,retain:true});setTimeout(()=>{try{c.end(true)}catch(e){}},600)}catch(e){}});c.on('error',()=>{try{c.end(true)}catch(e){}})}}catch(e){}
 try{if(__mcMenu){__mcMenu.end(true);__mcMenu=null}}catch(e){}
}
function startGame(){
 if(starting)return;
 const raw=$('nmIn').value.trim();const v=cleanName($('nmIn').value);
 if(typeof client==='undefined'||!client){try{connect()}catch(e){}}
 starting=true;nmMsg('Comprobando que tu nombre esté libre…',false);
 const t0=performance.now();let tc=0;
 const wait=()=>{if(connected&&!tc)tc=performance.now();if((tc&&performance.now()-tc>1600)||performance.now()-t0>9000)go();else setTimeout(wait,150)};
 const go=()=>{
  starting=false;
  let name=raw?v:me.name;
  if(nameTaken(name)){
   if(raw){nmMsg('El nombre "'+name+'" ya está en uso por otro jugador conectado. Escribe otro nombre.',true);return}
   for(let t=0;t<40&&nameTaken(name);t++)name=ANI[(Math.random()*ANI.length)|0]+' '+ADJ[(Math.random()*ADJ.length)|0]}
  me.name=name;me.hue=pickHue();nameOK=true;nmMsg('');if(!CANAL)bumpPlay(WORLD); // pueblo2 no suma partidas al contador de pueblo
  try{localStorage.setItem('mc_name',raw)}catch(e){}
  {let sm=0;const tmr=setInterval(()=>{let n=0;try{n=cleanStrayWater()}catch(e){}if(n>0)sm=0;else if(++sm>=3)clearInterval(tmr)},12000);[1500,5000,9000].forEach(ms=>setTimeout(()=>{try{cleanStrayWater()}catch(e){}},ms));}
  $('me').style.background='hsl('+me.hue+',60%,35%)';
  $('me').textContent='Eres: '+me.name+' · '+WORLDS[WORLD];$('nm').style.display='none';resumeAudio();renderList()};
 wait()}
{let sv='';try{sv=localStorage.getItem('mc_name')||''}catch(e){}$('nmIn').value=sv;$('nmIn').placeholder=me.name}
$('nmGo').addEventListener('click',startGame);window.__startGame=startGame;window.__pantallaCompletaHorizontal=function(){try{var doc=document,el2=doc.documentElement,fs=doc.fullscreenElement||doc.webkitFullscreenElement;if(!fs){var r=el2.requestFullscreen?el2.requestFullscreen({navigationUI:'hide'}):(el2.webkitRequestFullscreen?el2.webkitRequestFullscreen():null);if(r&&r.catch)r.catch(function(){})}}catch(e){}try{if(screen.orientation&&screen.orientation.lock){var p=screen.orientation.lock('landscape');if(p&&p.catch)p.catch(function(){})}}catch(e){}};window.__entrarMundo=function(){try{window.__pantallaCompletaHorizontal();window.__startGame();try{window.__enMundo=true;window.dispatchEvent(new CustomEvent('mundo:iniciado'))}catch(e){}return true}catch(e){}return false};$('nmGo').addEventListener('click',function(){try{window.__pantallaCompletaHorizontal();window.__enMundo=true;window.dispatchEvent(new CustomEvent('mundo:iniciado'))}catch(e){}});$('nmGo').addEventListener('click',function(e){try{var p=window.__mundoPend;if(!p)return;var nm=$('nmIn').value.trim();if(!nm)return;localStorage.setItem('mc_name',nm);window.__mundoPend=null;sessionStorage.setItem('mc_auto','1');var u=new URL(location.href);u.searchParams.set('w',p);u.searchParams.set('v',Date.now());e.preventDefault();e.stopPropagation();location.href=u.toString()}catch(x){}},true);$('nmIn').addEventListener('keydown',e=>{if(e.key==='Enter')startGame()});
const LM=(window.LISTA_MUNDOS&&window.LISTA_MUNDOS.mundos)||null;
const LANZAMIENTO=(LM&&LM.length)?LM.filter(m=>m&&m.clave&&m.publicado!==false).map(m=>m.clave):['pueblo','principal','plano','flotantes','nieve','desierto','islas','mario','bob','mario2','futurista','re','montanas','inframundo','fortnite','dragonball','pocoyo','harry','panales','backyardigans'];
let __playMap={};
function __playTot(){const tot={},cli={};LANZAMIENTO.forEach(k=>{tot[k]=0;cli[k]=0});Object.keys(__playMap).forEach(t=>{const p=t.split('/');const k=p[2];if(tot[k]===undefined)return;const v=__playMap[t];if(typeof v!=='number'||isNaN(v))return;tot[k]+=v;cli[k]++});return {tot:tot,cli:cli}}
function pintarCola(){const ws=$('wsel');ws.innerHTML='';
 const LUGAR={principal:'Bosque, castillo y aldea',plano:'Construir libre',islas:'Aventura entre islas',desierto:'Dunas, oasis y aldea',nieve:'Nieve, hielo y osos',flotantes:'Islas en el cielo',pueblo:'Plaza, cine, restaurante y tienda',mario:'Circuito, karts y 3 vueltas',bob:'Fondo de Bikini, medusas y el Crustaceo',mario2:'Circuito del desierto, otro trazado',futurista:'Ciudad de neón, torres y maglev',re:'Mansión Spencer y calles oscuras',montanas:'Picos nevados, refugios y cima',inframundo:'Cavernas, lava y el trono',fortnite:'Isla, autobús, tormenta y #1',dragonball:'Islas, esferas, nube y Shenron',pocoyo:'Pradera, fuente y picnic',harry:'Castillo, Quidditch y bosque',panales:'Casa, patio y mesa gigante',backyardigans:'Patio, pistas y tesoro pirata',highland:'Vereda entre pinos, cuesta arriba',canyon:'Canon de arenisca y pasarelas'};
 if(LM)LM.forEach(function(m){if(m&&m.clave&&m.lugar)LUGAR[m.clave]=m.lugar});
 const portada=(k)=>{try{
  if(LM){for(var __p=0;__p<LM.length;__p++){var __pm=LM[__p];if(__pm&&__pm.clave===k&&__pm.portada)return __pm.portada}}
  const cv=document.createElement('canvas');cv.width=320;cv.height=150;const g=cv.getContext('2d');
  const ci=(window.MUNDOS&&MUNDOS.cielo&&MUNDOS.cielo[k])||null,no=(window.MUNDOS&&MUNDOS.noche&&MUNDOS.noche[k])||null;
  const hexi=(v,d)=>'#'+('000000'+((v||d)>>>0).toString(16)).slice(-6);
  const gr=g.createLinearGradient(0,0,0,150);gr.addColorStop(0,hexi(ci,0x9ec9e8));gr.addColorStop(1,hexi(no,0x2a5a3a));
  g.fillStyle=gr;g.fillRect(0,0,320,150);
  g.fillStyle='#ffffff22';for(let i=0;i<5;i++){g.beginPath();g.ellipse(40+i*62,26+(i%2)*12,26,9,0,0,6.3);g.fill()}
  if(k==='desierto'){g.fillStyle='#e2c88e';g.fillRect(0,64,320,86);g.fillStyle='#d3b273';for(let i=0;i<4;i++){g.beginPath();g.ellipse(50+i*80,104,60,22,0,0,6.3);g.fill()}}
  else if(k==='nieve'){g.fillStyle='#eef6ff';g.fillRect(0,64,320,86);g.fillStyle='#cfe2f0';for(let i=0;i<4;i++){g.beginPath();g.ellipse(60+i*80,102,54,20,0,0,6.3);g.fill()}}
  else if(k==='islas'||k==='flotantes'){g.fillStyle='#2f6fa8';g.fillRect(0,64,320,86);g.fillStyle='#5aa04a';for(let i=0;i<5;i++){g.beginPath();g.ellipse(30+i*68,92+(i%2)*20,34,16,0,0,6.3);g.fill()}}
  else if(k==='montanas'){g.fillStyle='#6b7280';for(let i=0;i<3;i++){g.beginPath();g.moveTo(20+i*110,150);g.lineTo(90+i*110,40);g.lineTo(160+i*110,150);g.closePath();g.fill()}g.fillStyle='#e5e7eb';for(let i=0;i<3;i++){g.beginPath();g.moveTo(74+i*110,72);g.lineTo(90+i*110,40);g.lineTo(106+i*110,72);g.closePath();g.fill()}}
 else if(k==='inframundo'){g.fillStyle='#2a1210';g.fillRect(0,64,320,86);g.fillStyle='#a83a1a';for(let i=0;i<6;i++){g.beginPath();g.ellipse(30+i*54,120+(i%2)*14,26,10,0,0,6.3);g.fill()}g.fillStyle='#ff7a2a';g.fillRect(0,120,320,6)}
 else if(k==='pueblo'){g.fillStyle='#6cb84f';g.fillRect(0,64,320,86);
   g.fillStyle='#9a9a9a';g.fillRect(96,74,128,64);
   g.fillStyle='#2f7fd0';g.fillRect(148,94,24,18);
   g.fillStyle='#b5793a';g.fillRect(100,78,34,22);g.fillRect(186,78,34,22);g.fillRect(140,70,40,16);
   g.fillStyle='#4a7f4a';g.fillRect(0,132,320,18)}
  else if(k==='plano'){g.fillStyle='#7fd36a';g.fillRect(0,64,320,86);g.strokeStyle='#ffffff33';g.lineWidth=1;
   for(let i=0;i<9;i++){g.beginPath();g.moveTo(i*40,64);g.lineTo(i*40,150);g.stroke()}
   for(let j=0;j<4;j++){g.beginPath();g.moveTo(0,64+j*20);g.lineTo(320,64+j*20);g.stroke()}}
  else{g.fillStyle='#4f9a44';g.fillRect(0,64,320,86);g.fillStyle='#3d7a35';for(let i=0;i<6;i++){g.beginPath();g.arc(30+i*52,88+(i%3)*18,13,0,6.3);g.fill()}
   g.fillStyle='#8a8a8a';g.fillRect(150,96,26,30)}
  if(window.PORTADAS&&window.PORTADAS[k])return window.PORTADAS[k];
   try{const g2=localStorage.getItem('mc_cover_'+k);if(g2&&g2.length>800)return g2}catch(e){}
  return cv.toDataURL('image/jpeg',0.72)}catch(e){return 'data:image/gif;base64,R0lGODlhAQABAIAAADpkMwAAACH5BAAAAAAALAAAAAABAAEAAAICRAEAOw=='}};
 const entrar=(k)=>{if(k===WORLD)return;try{localStorage.setItem('mc_world',k)}catch(e){}try{const nm=$('nmIn').value.trim();if(nm)localStorage.setItem('mc_name',nm)}catch(e){}var _hn=false;try{_hn=!!(localStorage.getItem('mc_name')||'').trim()}catch(e){}if(!_hn){window.__mundoPend=k;try{$('nmIn').focus();$('nmIn').scrollIntoView({block:'center'})}catch(e){}try{var _g=$('nmGo');if(_g)_g.textContent='Jugar en '+(WORLDS[k]||k)}catch(e){}return}try{sessionStorage.setItem('mc_auto','1')}catch(e){}const u=new URL(location.href);u.searchParams.set('w',k);u.searchParams.set('v',Date.now());location.href=u.toString()};
 const tarjeta=(k,alto,ancho)=>{
  const b=document.createElement('button');b.id='w_'+k;
  b.style.cssText='position:relative;padding:0;border:4px solid #373737;border-radius:10px;overflow:hidden;touch-action:manipulation;background:#222;height:'+alto+'px;width:'+ancho+';text-align:left';
  const im=document.createElement('img');im.addEventListener('error',function(){im.style.background='#4a7a3f';im.removeAttribute('src')});im.src=portada(k);im.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover';b.appendChild(im);
  const cap=document.createElement('div');cap.style.cssText='position:absolute;left:0;right:0;bottom:0;padding:8px 10px;background:linear-gradient(180deg,#0000,#000b);color:#fff;font:800 15px system-ui';
  var __nom=(function(){if(!LM)return null;for(var __i=0;__i<LM.length;__i++){var __m=LM[__i];if(__m&&__m.clave===k&&__m.nombre)return __m.nombre}return null})()||WORLDS[k];
  cap.textContent=(k===WORLD?'\u2714 ':'')+__nom;
  const sub=document.createElement('div');sub.style.cssText='font:600 11px system-ui;opacity:.92;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';sub.textContent=LUGAR[k]||'Mundo';
  cap.appendChild(sub);b.appendChild(cap);
  b.addEventListener('click',()=>entrar(k));
  return b};
 ws.style.cssText='display:flex;flex-direction:column;gap:10px;width:100%;max-width:520px;margin:0 auto';
 let __saved=null;try{__saved=localStorage.getItem('mc_world')}catch(e){}
 const __hay=!!__saved||/[?&]w=/.test(location.search);
 if(__hay){const dest=document.createElement('div');dest.style.cssText='width:100%';const bigC=tarjeta(WORLD,140,'100%');dest.appendChild(bigC);const bcap=bigC.querySelector('div');if(bcap&&bcap.firstChild)bcap.firstChild.nodeValue='Continuar en '+WORLDS[WORLD];ws.appendChild(dest)}
  const LOC={};LANZAMIENTO.forEach(k=>{LOC[k]=+(localStorage.getItem('mc_plays_'+k)||0)});
 const SH=__playTot();const haySH=LANZAMIENTO.some(k=>SH.cli[k]>0);
 const PL=haySH?SH.tot:LOC;
 window.__plays={local:LOC,compartido:SH.tot,clientes:SH.cli};
 const maxP=Math.max(0,...LANZAMIENTO.map(k=>PL[k]||0));
 const DESTACADOS=maxP>0?LANZAMIENTO.filter(k=>WORLDS[k]&&(PL[k]||0)===maxP):[];
 const FECHAS={'principal':'2026-12-09','plano':'2026-12-09','islas':'2026-12-09','desierto':'2026-12-09','nieve':'2026-12-09','flotantes':'2026-12-09','pueblo':'2026-12-09','mario':'2026-12-09','mario2':'2026-12-09','bob':'2026-12-09','re':'2026-12-09','futurista':'2026-12-09','montanas':'2026-12-09','inframundo':'2026-12-09','fortnite':'2026-12-09','dragonball':'2026-12-09','pocoyo':'2026-12-09','harry':'2026-12-09','panales':'2026-12-09','backyardigans':'2026-12-09'};
 if(LM)LM.forEach(function(m){if(m&&m.clave&&m.fecha)FECHAS[m.clave]=m.fecha});
 const DIAS_NUEVO=7;
 const esNuevo=(k)=>{const f=FECHAS[k];if(!f)return false;const t=Date.parse(f+'T00:00:00');return isFinite(t)&&(Date.now()-t)<DIAS_NUEVO*86400000};
 const CAR=[];
 DESTACADOS.forEach(k=>{if(WORLDS[k]&&CAR.indexOf(k)<0)CAR.push(k)});
 LANZAMIENTO.forEach(k=>{if(WORLDS[k]&&esNuevo(k)&&CAR.indexOf(k)<0)CAR.push(k)});
 const tt=document.createElement('div');tt.textContent='Lanzado recientemente';tt.style.cssText='font:800 14px system-ui;color:#fff;margin-top:6px';
 ws.appendChild(tt);
 const rr=document.createElement('div');rr.style.cssText='display:flex;gap:10px;overflow-x:auto;padding-bottom:6px;width:100%;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch';
 CAR.forEach(k=>{const c=tarjeta(k,96,'150px');c.style.flex='0 0 150px';c.style.scrollSnapAlign='start';const esD=DESTACADOS.indexOf(k)>=0;const tg=document.createElement('div');tg.textContent=esD?'Destacado':'Nuevo';tg.style.cssText='position:absolute;top:6px;left:6px;padding:3px 7px;border-radius:6px;background:'+(esD?'#c2410c':'#d9a300')+';color:#fff;font:800 10px system-ui';c.appendChild(tg);rr.appendChild(c)});
 const rrWrap=document.createElement('div');rrWrap.style.cssText='position:relative;width:100%';const arrCss='position:absolute;top:50%;transform:translateY(-50%);z-index:5;width:34px;height:56px;border-radius:10px;border:0;background:#000a;color:#fff;font:800 26px system-ui;display:none;align-items:center;justify-content:center';const arrIzq=document.createElement('button');arrIzq.textContent='\u2039';arrIzq.setAttribute('aria-label','Anterior');arrIzq.style.cssText=arrCss+';left:-6px';const arrDer=document.createElement('button');arrDer.textContent='\u203a';arrDer.setAttribute('aria-label','Siguiente');arrDer.style.cssText=arrCss+';right:-6px';arrIzq.onclick=()=>{rr.scrollBy({left:-320,behavior:'smooth'})};arrDer.onclick=()=>{rr.scrollBy({left:320,behavior:'smooth'})};function arrUpd(){const sobra=rr.scrollWidth-rr.clientWidth>8;arrIzq.style.display=(sobra&&rr.scrollLeft>4)?'flex':'none';arrDer.style.display=(sobra&&rr.scrollLeft<rr.scrollWidth-rr.clientWidth-4)?'flex':'none'}rr.addEventListener('scroll',arrUpd);addEventListener('resize',arrUpd);setTimeout(arrUpd,400);rrWrap.appendChild(rr);rrWrap.appendChild(arrIzq);rrWrap.appendChild(arrDer);ws.appendChild(rrWrap);
 const CATS=(window.LISTA_MUNDOS&&window.LISTA_MUNDOS.categorias&&window.LISTA_MUNDOS.categorias.length)?window.LISTA_MUNDOS.categorias.map(c=>[c.nombre,(c.mundos||[]).slice()]):[['Mundos del motor',['principal','plano','islas','desierto','nieve','flotantes','pueblo']],['Mundos de juego',['mario','mario2','bob','re','futurista','montanas','inframundo','fortnite','dragonball','pocoyo','harry','panales','backyardigans']]];
 const CATDE={};CATS.forEach(c=>c[1].forEach(k=>{CATDE[k]=c[0]}));
 const ORDEN=[];CATS.forEach(c=>c[1].forEach(k=>{if(WORLDS[k]&&ORDEN.indexOf(k)<0)ORDEN.push(k)}));LANZAMIENTO.forEach(k=>{if(WORLDS[k]&&ORDEN.indexOf(k)<0)ORDEN.push(k)});
 const gr2=document.createElement('div');gr2.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%';
 let __catAct=null;
 for(const k of ORDEN){if(!WORLDS[k])continue;const __cat=CATDE[k]||'Otros';if(__cat!==__catAct){__catAct=__cat;const __hd=document.createElement('div');__hd.textContent=__cat;__hd.style.cssText='grid-column:1/-1;font:800 13px system-ui;color:#fff;opacity:.92;margin-top:6px';gr2.appendChild(__hd)}try{gr2.appendChild(tarjeta(k,96,'100%'))}catch(e){}}
 window.__menu={fechas:FECHAS,re:pintarCola,esNuevo:esNuevo};
 /* ---- JUEGOS QUE NO SON DE CUBOS: inserto, no toca el resto del selector ---- */
 try{
  LUGAR.dron='Entra al mundo y toca DRON';LUGAR.avion='Avion F16, pantalla aparte';
  WORLDS.dron='Dron (dentro del mundo)';WORLDS.avion='Juego del avion';
  window.PORTADAS=window.PORTADAS||{};
  const __cub=(dib)=>{const cv=document.createElement('canvas');cv.width=320;cv.height=150;const g=cv.getContext('2d');
   const gr=g.createLinearGradient(0,0,0,150);gr.addColorStop(0,'#7fb6e8');gr.addColorStop(.60,'#cfe6f7');gr.addColorStop(.61,'#3f6d3a');gr.addColorStop(1,'#2c4d2a');
   g.fillStyle=gr;g.fillRect(0,0,320,150);
   g.fillStyle='#ffffff55';for(let i=0;i<4;i++){g.beginPath();g.ellipse(46+i*76,24+(i%2)*14,28,10,0,0,6.3);g.fill()}
   dib(g);return cv.toDataURL('image/jpeg',.75)};
  window.PORTADAS.dron=__cub(g=>{
   g.strokeStyle='#1b2430';g.lineWidth=5;g.beginPath();
   g.moveTo(150,66);g.lineTo(114,50);g.moveTo(170,66);g.lineTo(206,50);
   g.moveTo(150,76);g.lineTo(114,92);g.moveTo(170,76);g.lineTo(206,92);g.stroke();
   g.fillStyle='#1b2430';[[114,50],[206,50],[114,92],[206,92]].forEach(p=>{g.beginPath();g.ellipse(p[0],p[1],17,5,0,0,6.3);g.fill()});
   g.fillRect(144,62,32,18);g.fillStyle='#3ecf7a';g.fillRect(156,67,9,6)});
  window.PORTADAS.avion=__cub(g=>{
   g.fillStyle='#eef2f6';g.beginPath();
   g.moveTo(160,28);g.lineTo(171,74);g.lineTo(212,94);g.lineTo(212,102);g.lineTo(171,90);g.lineTo(169,114);g.lineTo(181,122);g.lineTo(181,127);g.lineTo(160,122);g.lineTo(139,127);g.lineTo(139,122);g.lineTo(151,114);g.lineTo(149,90);g.lineTo(108,102);g.lineTo(108,94);g.lineTo(149,74);g.closePath();g.fill();
   g.fillStyle='#c3cfda';g.fillRect(156,56,8,44)});
  const __frag=document.createDocumentFragment();
  const __sec=document.createElement('div');__sec.textContent='JUEGOS QUE NO SON DE CUBOS';
  __sec.style.cssText='grid-column:1/-1;font:800 13px system-ui;color:#fff;opacity:.92;margin-top:6px';
  __frag.appendChild(__sec);
  const __nueva=(k,accion)=>{const c=tarjeta(k,96,'100%').cloneNode(true);c.addEventListener('click',accion);return c};
  __frag.appendChild(__nueva('dron',()=>{try{const __pp=document.getElementById('lbPanel');if(__pp)__pp.style.display='none'}catch(e){}if(WORLD==='principal'){try{const __b=document.getElementById('lbStart');if(__b)__b.click();else if(window.__entrarMundo)window.__entrarMundo()}catch(e){}}else{entrar('principal')}}));
  __frag.appendChild(__nueva('avion',()=>{location.href='aviones/index.html'}));
  const __pos=[].slice.call(gr2.children).filter(n=>n.textContent===((CATS&&CATS[1]&&CATS[1][0])||'Mundos de juego'))[0]||null;
  gr2.insertBefore(__frag,__pos);
 }catch(e){}

 const PROX=[];
 for(const P of PROX){const b=document.createElement('button');b.id='w_'+P.k;
  b.style.cssText='position:relative;padding:0;border:4px dashed #5a5a5a;border-radius:10px;overflow:hidden;touch-action:manipulation;background:#222;height:96px;width:100%;text-align:left;opacity:.95';
  const im=document.createElement('img');im.src=portada(P.k);im.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:grayscale(.3) brightness(.85)';b.appendChild(im);
  const tg=document.createElement('div');tg.textContent='En construcción';tg.style.cssText='position:absolute;top:6px;left:6px;padding:3px 7px;border-radius:6px;background:#7a4a12;color:#fff;font:800 10px system-ui';b.appendChild(tg);
  const cap=document.createElement('div');cap.style.cssText='position:absolute;left:0;right:0;bottom:0;padding:8px 10px;background:linear-gradient(180deg,#0000,#000b);color:#fff;font:800 15px system-ui';cap.textContent=P.n;
  const sub=document.createElement('div');sub.style.cssText='font:600 11px system-ui;opacity:.92;margin-top:2px';sub.textContent='Todavía no se puede jugar';cap.appendChild(sub);b.appendChild(cap);
  b.addEventListener('click',()=>{try{showTip(P.n+': en construcción, todavía no se puede jugar')}catch(e){}});
  gr2.appendChild(b)}
 window.__menuBuilt=1;ws.appendChild(gr2)}
pintarCola();
let __reT=0;
function __reRender(){try{clearTimeout(__reT)}catch(e){}__reT=setTimeout(()=>{try{pintarCola()}catch(e){}},700)}
// Este bloque solo cuenta partidas por mundo para el directorio. Ver a otros jugadores en vivo
// va por el canal del juego y no depende de la lista de mundos.
try{if(typeof mqtt!=='undefined'){__mcMenu=mqtt.connect('wss://broker.hivemq.com:8884/mqtt',{clientId:'mcm_'+CID,clean:true,connectTimeout:6000,reconnectPeriod:0});__mcMenu.on('connect',()=>{try{__mcMenu.subscribe(LANZAMIENTO.map(k=>'mc/plays/'+k+'/+'),{qos:0})}catch(e){}});__mcMenu.on('message',(t,b)=>{const p=t.split('/');if(p[0]!=='mc'||p[1]!=='plays')return;const vv=parseInt(b.toString(),10);if(isNaN(vv))return;if(__playMap[t]===vv)return;__playMap[t]=vv;__reRender()});__mcMenu.on('error',()=>{})}}catch(e){}
requestAnimationFrame(frame);
// ================= Elevador (v126) =================
const LIFTS=[];
let liftRide=null,liftPanel=null;
function liftHere(){
 for(const L of LIFTS){if(Math.abs(me.x-(L.sx+1))<1.9&&Math.abs(me.z-(L.sz+1))<1.9){
  const k=Math.round((me.y-1-L.y0)/L.step);
  const fy=L.y0+Math.max(0,Math.min(Math.round((L.top-L.y0)/L.step),k))*L.step;
  if(Math.abs(me.y-(fy+1))<1.6)return {L,fy};
 }}return null}
function liftGo(dir,ms){
 if(liftRide)return;
 const h=liftHere();if(!h)return;
 const ny=h.fy+dir*h.L.step;
 if(ny<h.L.y0||ny>h.L.top){showTip(dir>0?'Ya estás en el último piso':'Ya estás en la planta baja');return}
 liftRide={from:me.y,to:ny+1,t0:performance.now(),dur:ms||Math.max(500,Math.abs(ny-me.y)*110),sx:h.L.sx,sz:h.L.sz,dir:dir};
 showTip(dir>0?'Subiendo al piso '+Math.round((ny-h.L.y0)/h.L.step):'Bajando al piso '+Math.round((ny-h.L.y0)/h.L.step));
}
function liftTick(){
 const h=liftHere();
 if(liftPanel)liftPanel.style.display=h?'flex':'none';
 if(!liftRide)return;
 if(Math.abs(me.x-(liftRide.sx+1))>1.8||Math.abs(me.z-(liftRide.sz+1))>1.8){liftRide=null;return}
 const k=Math.min(1,(performance.now()-liftRide.t0)/liftRide.dur);
 const y=liftRide.from+(liftRide.to-liftRide.from)*k;
 me.y=y;me.vy=0;me.fly=false;
 if(k>=1){me.x=liftRide.sx+0.5;me.z=liftRide.sz+0.5;me.vy=0;liftRide=null}
}
function liftUI(){
 const d=document.createElement('div');d.id='liftUI';
 d.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:78px;z-index:40;display:none;flex-direction:column;gap:8px;touch-action:manipulation';
 const mk=(t,dir)=>{const b=document.createElement('button');b.textContent=t;
  b.style.cssText='width:62px;height:52px;font:800 22px sans-serif;color:#fff;background:#c47a1a;border:3px solid #373737;border-radius:8px;touch-action:manipulation';
  b.addEventListener('touchstart',e=>{e.preventDefault();liftGo(dir)},{passive:false});
  b.addEventListener('click',e=>{e.preventDefault();liftGo(dir)});
  return b};
 d.appendChild(mk('▲',1));d.appendChild(mk('▼',-1));
 try{const _stb=document.createElement('style');_stb.id='barraFix';_stb.textContent='@media (max-width:520px){html:not(.mkMundo) #bar{top:auto!important;bottom:max(6px,env(safe-area-inset-bottom))!important}}';document.head.appendChild(_stb)}catch(e){}try{console.log('Mundo Cubos v'+VER)}catch(e){}d.style.setProperty('display','block','important');try{(function(){var g=function(){var e=document.getElementById('verTag');if(!e)return;if(getComputedStyle(e).display==='none'){e.style.setProperty('display','block','important')}};var t=document.getElementById('verTag');if(t){try{new MutationObserver(g).observe(t,{attributes:true,attributeFilter:['style']})}catch(e){}}[0,300,1200,3000,6000].forEach(function(ms){setTimeout(g,ms)})})();}catch(e){}liftPanel=d;
 const loop=()=>{try{liftTick()}catch(e){}requestAnimationFrame(loop)};requestAnimationFrame(loop);
}
if(document.readyState!=='loading')liftUI();else document.addEventListener('DOMContentLoaded',liftUI);
// ================= Boton de grabar en pantalla (v128) =================
setInterval(()=>{const nm=document.getElementById('nm');const b=document.getElementById('recBtn');if(!b||!nm)return;const open=getComputedStyle(nm).display!=='none';if(open){b.style.display='none';window.__wasMenu=true}else if(window.__wasMenu){b.style.display='';window.__wasMenu=false}},400);
function recButtonUI(){
 const b=document.createElement('button');b.id='recBtn';b.title='Grabar video';b.setAttribute('aria-label','Grabar video');
 b.style.cssText='position:fixed;right:70px;top:48px;z-index:45;width:44px;height:44px;border-radius:50%;border:3px solid #373737;background:rgba(18,18,18,.72);display:flex;align-items:center;justify-content:center;padding:0;touch-action:manipulation';
 const dot=document.createElement('span');dot.id='recDot';
 dot.style.cssText='width:20px;height:20px;border-radius:50%;background:#e33;display:block';
 b.appendChild(dot);
 const tim=document.createElement('span');tim.id='recTime';tim.style.cssText='display:none;color:#fff;font:800 11px sans-serif;margin-left:4px';b.appendChild(tim);
 b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();try{if(recM)recStop();else recStart()}catch(err){showTip('No se pudo grabar')}});
 b.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();try{if(recM)recStop();else recStart()}catch(err){}},{passive:false});
 document.body.appendChild(b);
 setInterval(()=>{const d=document.getElementById('recDot');if(!d)return;
  const nm=document.getElementById('nm');const enMenu=!!(nm&&getComputedStyle(nm).display!=='none');
  b.style.display=enMenu?'none':'flex';
  const tm=document.getElementById('recTime');if(tm){if(recM){tm.style.display='inline';tm.textContent=((performance.now()-recT0)/1000).toFixed(0)+'s';b.style.width='78px'}else{tm.style.display='none';b.style.width='44px'}}

  if(recM){d.style.background='#f00';d.style.borderRadius='4px';d.style.width='18px';d.style.height='18px';d.style.boxShadow='0 0 0 4px rgba(255,0,0,.35)'}
  else{d.style.background='#e33';d.style.borderRadius='50%';d.style.width='20px';d.style.height='20px';d.style.boxShadow='none'}},400);
}
if(document.readyState!=='loading')recButtonUI();else document.addEventListener('DOMContentLoaded',recButtonUI);
// ===== Pantalla limpia (v144) =====
let rightOpen=false,hudTimer=0,hudShownOnce=false;
function rightMenuLayout(){
 try{
  const H=innerHeight,short=H<700;
  const B=short?44:48,g=short?4:8,S=short?84:106;
  const top=v=>'calc(max(8px,env(safe-area-inset-top)) + '+v+'px)';
  const mmT=34+3*(B+g),lowT=mmT+S+4;
  const m=document.getElementById('bMenu');
  if(m){m.style.position='fixed';m.style.right='8px';m.style.top=top(lowT+3*(B+g));m.style.width=B+'px';m.style.height=B+'px';m.style.fontSize=Math.round(B*0.46)+'px';m.style.zIndex='6'
   const v=document.getElementById('bVoice');if(v&&v.style.display!=='none'){v.style.top=(m.getBoundingClientRect().bottom+g)+'px'}}
  for(const id of ['bFly','bInv','bMic','bBuild','bSet']){const e=document.getElementById(id);if(e)e.style.display=rightOpen?'flex':'none'}
 }catch(e){}
}
function hudQuiet(show){
 for(const id of ['hud','status']){const e=document.getElementById(id);if(e){e.style.transition='opacity .45s';e.style.opacity=show?'1':'0';e.style.pointerEvents='none'}}
}
function hudShowFor(ms){hudQuiet(true);clearTimeout(hudTimer);hudTimer=setTimeout(()=>hudQuiet(false),ms||5000)}
function pantallaLimpiaInit(){
 const b=document.createElement('button');b.id='bMenu';b.className='pbtn';b.textContent='☰';b.setAttribute('aria-label','Menú');
 b.addEventListener('click',e=>{e.preventDefault();rightOpen=!rightOpen;b.classList.toggle('on',rightOpen);rightMenuLayout()});
 document.body.appendChild(b);
 const z=document.createElement('div');z.id='hudZone';
 z.style.cssText='position:fixed;left:0;top:0;width:190px;height:120px;z-index:5;background:transparent;pointer-events:none';
 z.addEventListener('click',e=>{e.preventDefault();hudShowFor(5000)});
 z.addEventListener('touchstart',e=>{hudShowFor(5000)},{passive:true});
 document.addEventListener('pointerdown',e=>{try{if(e.clientX<190&&e.clientY<120&&!(e.target.closest&&e.target.closest('button,.pbtn,#nm,#smPanel,#hud,#bVoice,#bMenu,#bChat')))hudShowFor(5000)}catch(x){}},{passive:true,capture:true});
 document.body.appendChild(z);
 rightMenuLayout();
 hudShowFor(6000);
 setInterval(()=>{try{const nm=document.getElementById('nm');if(nm&&nm.style.display==='none'&&!hudShownOnce){hudShownOnce=true;hudShowFor(5000)}
  const mn=document.getElementById('bMenu');if(mn)mn.style.display=(nm&&nm.style.display==='none')?'flex':'none';
  const rb=document.getElementById('recBtn');if(rb){rb.style.zIndex='4';
   const over=['nm','smPanel','inv','map','wsel','chest','liftUI','chatIn'].some(id=>{const e=document.getElementById(id);if(!e)return false;const st=getComputedStyle(e);return st.display!=='none'&&st.visibility!=='hidden'&&+st.opacity>0.05&&e.getBoundingClientRect().height>40});
   rb.style.display=(over||(nm&&getComputedStyle(nm).display!=='none'))?'none':'';const hd=document.getElementById('hud');if(hd)hd.style.visibility=(nm&&getComputedStyle(nm).display!=='none')?'hidden':''}
 }catch(e){}},600);
}
if(document.readyState!=='loading')pantallaLimpiaInit();else document.addEventListener('DOMContentLoaded',pantallaLimpiaInit);
// ---- Plaza de Cubos (v192): plaza con fuente, bancas, arboles, faroles y tres locales ----
function plazaCubos(){
 if(window.__plazaListo)return window.__plazaListo;
 if(typeof WORLD!=='undefined'&&WORLD!=='pueblo')return null;
 const cx=80,cz=200;let by=13;
 try{for(;by<26;by++){if(get(cx,by,cz)===0)break}}catch(e){return null}
 const fy=by-1;let n=0;
 const A=(x,y,z)=>{try{return get(x,y,z)===0}catch(e){return false}};
 const P=(x,y,z,t)=>{try{if(A(x,y,z)){setBlock(x,y,z,t);n++}}catch(e){}};
 const S=(x,y,z,t)=>{try{setBlock(x,y,z,t);n++}catch(e){}};
 const F=(x,z,t)=>{try{const c=get(x,fy,z);if(c===1||c===2||c===6||c===12){setBlock(x,fy,z,t);n++}}catch(e){}};
 const box=(x0,y0,z0,x1,y1,z1,t)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++)P(x,y,z,t)};
 const walls=(x0,z0,x1,z1,y0,y1,t)=>{for(let y=y0;y<=y1;y++){for(let x=x0;x<=x1;x++){P(x,y,z0,t);P(x,y,z1,t)}for(let z=z0;z<=z1;z++){P(x0,y,z,t);P(x1,y,z,t)}}};
 const piso=(x0,z0,x1,z1,t)=>{for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++)F(x,z,t)};
 piso(cx-18,cz-18,cx+18,cz+18,12);
 walls(cx-3,cz-3,cx+3,cz+3,by,by+1,3);
 box(cx-2,by,cz-2,cx+2,by,cz+2,10);
 box(cx,by+1,cz,cx,by+2,cz,3);S(cx,by+3,cz,10);
 const banca=(x,z,h)=>{for(let i=0;i<3;i++){if(h===0){P(x+i,by,z,11);P(x+i,by+1,z-1,11)}else{P(x,by,z+i,11);P(x-1,by+1,z+i,11)}}};
 banca(cx-10,cz,0);banca(cx+8,cz,0);banca(cx,cz-10,1);banca(cx,cz+8,1);
 const farol=(x,z)=>{P(x,by,z,3);P(x,by+1,z,3);P(x,by+2,z,3);P(x,by+3,z,29)};
 for(const d of [[-15,-15],[15,-15],[-15,15],[15,15],[-15,0],[15,0],[0,-15],[0,15]])farol(cx+d[0],cz+d[1]);
 const arbol=(x,z)=>{for(let y=by;y<by+4;y++)P(x,y,z,4);box(x-2,by+4,z-2,x+2,by+4,z+2,5);box(x-1,by+5,z-1,x+1,by+5,z+1,5);P(x,by+6,z,5)};
 for(const d of [[-12,-12],[12,-12],[-12,12],[12,12],[-12,4],[12,4]])arbol(cx+d[0],cz+d[1]);
 const c0=cx-6,c1=cx+6,f0=cz-18,f1=cz-10;
 piso(c0,f0,c1,f1,19);walls(c0,f0,c1,f1,by,by+3,11);box(c0,by+4,f0,c1,by+4,f1,19);
 for(let x=cx-1;x<=cx+1;x++)for(let y=by;y<=by+2;y++)S(x,y,f1,0);
 for(let x=c0+1;x<=c1-1;x++)for(let y=by+1;y<=by+3;y++)S(x,y,f0,22);
 for(let z=f0+2;z<=f1-2;z+=2)for(let x=c0+2;x<=c1-2;x++)P(x,by,z,22);
 const r0x=cx+10,r1x=cx+18;
 piso(r0x,cz-4,r1x,cz+4,19);walls(r0x,cz-4,r1x,cz+4,by,by+2,11);box(r0x,cz-4,r1x,cz+4,by+3,by+3,19);
 for(let y=by;y<=by+1;y++)for(let z=cz-1;z<=cz;z++)S(r0x,y,z,0);
 for(let z=cz-3;z<=cz+3;z++)S(r1x-2,by,z,3);
 const mesa=(x,z)=>{S(x,by,z,11);P(x+1,by,z,22);P(x-1,by,z,22);P(x,by,z+1,22);P(x,by,z-1,22)};
 mesa(cx+12,cz-2);mesa(cx+13,cz+2);mesa(cx+11,cz+3);
 const t0x=cx-18,t1x=cx-10;
 piso(t0x,cz-4,t1x,cz+4,19);walls(t0x,cz-4,t1x,cz+4,by,by+2,11);box(t0x,cz-4,t1x,cz+4,by+3,by+3,19);
 for(let y=by;y<=by+1;y++)for(let z=cz-1;z<=cz;z++)S(t1x,y,z,0);
 for(let z=cz-3;z<=cz+3;z++)S(t0x+2,by,z,3);
 for(let y=by+1;y<=by+2;y++)for(let z=cz-3;z<=cz+3;z++)S(t0x+1,y,z,11);
 try{if(!(window.MUNDOS&&MUNDOS.animales&&MUNDOS.animales[WORLD]&&MUNDOS.animales[WORLD].length===0)){spawnMob('villager',r1x-1,by+1,cz);spawnMob('villager',t0x+1,by+1,cz);spawnMob('villager',cx+2,by+1,cz-9)}}catch(e){}
 try{for(let x=cx-20;x<=cx+20;x++)for(let z=cz-20;z<=cz+20;z++)markDirty(x,z)}catch(e){}
 try{if(!wonders.some(function(w){return w[0]==='Plaza de Cubos'}))wonders.push(['Plaza de Cubos',cx,cz])}catch(e){}
 window.__plazaListo={cx:cx,cz:cz,by:by,bloques:n};
 return window.__plazaListo;
}
try{plazaCubos()}catch(e){console.warn('plaza',e)}
window.__plaza=plazaCubos;

// ================= Fuente del Pueblo (v243): chorros animados, agua viva y sonido =================
const FUENTE={grupo:null,listo:false,pts:[],rio:null,son:null,intento:0,cx:80,cz:200,by:14,im:null};
function fuenteInfo(){const d=Math.hypot(FUENTE.cx+.5-me.x,FUENTE.cz+.5-me.z);return {activa:!!FUENTE.listo,gotas:FUENTE.pts.length,sonido:!!(FUENTE.son&&FUENTE.son.g.gain.value>0.005),dist:+d.toFixed(1),by:FUENTE.by}}
function fuenteGotas(){return FUENTE.pts.slice(0,6).map(function(p){return [+p.x.toFixed(2),+p.y.toFixed(2),+p.z.toFixed(2)]})}
function fuenteSpawn(p){
 const cx=FUENTE.cx,cz=FUENTE.cz,base=FUENTE.by+4.05;
 if(p.m===0){p.x=cx+.5+(Math.random()-.5)*.30;p.z=cz+.5+(Math.random()-.5)*.30;p.y=base;
  p.vx=(Math.random()-.5)*.8;p.vy=7.4+Math.random()*.7;p.vz=(Math.random()-.5)*.8}
 else{const a=(p.m-1)*Math.PI/2+Math.PI/4;
  p.x=cx+.5;p.z=cz+.5;p.y=base-.45;
  p.vx=Math.cos(a)*(2.1+Math.random()*.4);p.vy=2.5+Math.random()*.4;p.vz=Math.sin(a)*(2.1+Math.random()*.4)}
}
function fuentePaso(p,dt){
 p.vy-=14*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
 if(p.y<=FUENTE.by+1.03||p.y<FUENTE.by)fuenteSpawn(p);
}
function fuenteBuild(){
 if(FUENTE.listo)return;
 if(typeof WORLD==='undefined'||WORLD!=='pueblo')return;
 let P=null;try{P=window.__plazaListo||null}catch(e){}
 if(P){FUENTE.cx=P.cx;FUENTE.cz=P.cz;FUENTE.by=P.by}
 const cx=FUENTE.cx,cz=FUENTE.cz,by=FUENTE.by;
 let ok=0;try{if(get(cx,by,cz-1)===WATER)ok++;if(get(cx-1,by,cz)===WATER)ok++;if(get(cx+1,by,cz+1)===WATER)ok++}catch(e){}
 if(ok<2)return;
 const g=new THREE.Group();g.name='fuente';scene.add(g);FUENTE.grupo=g;
 const geo=new THREE.BoxGeometry(.2,.2,.2);
 const mat=new THREE.MeshBasicMaterial({color:0x9fe0ff,transparent:true,opacity:.95});
 const N=180,im=new THREE.InstancedMesh(geo,mat,N);im.frustumCulled=false;g.add(im);FUENTE.im=im;
 for(let i=0;i<N;i++){const p={m:(i%5===0)?0:(1+(i%4)),x:0,y:0,z:0,vx:0,vy:0,vz:0};fuenteSpawn(p);
  const w=Math.floor(Math.random()*70);for(let k=0;k<w;k++)fuentePaso(p,1/60);
  FUENTE.pts.push(p)}
 const pg=new THREE.PlaneGeometry(4.9,4.9,18,18);pg.rotateX(-Math.PI/2);
 const pm=new THREE.MeshBasicMaterial({color:0x63c9ff,transparent:true,opacity:.5,depthWrite:false});
 const rip=new THREE.Mesh(pg,pm);rip.position.set(cx+.5,by+1.06,cz+.5);g.add(rip);FUENTE.rio=rip;
 FUENTE.listo=true;
 try{console.log('[fuente] lista: '+N+' gotas, agua animada en '+cx+','+by+','+cz)}catch(e){}
}
function fuenteAudio(){
 if(FUENTE.son)return FUENTE.son;
 try{const a=audio();if(!a||!noiseBuf)return null;if(a.state==='suspended')a.resume();
  const s=a.createBufferSource();s.buffer=noiseBuf;s.loop=true;
  const f=a.createBiquadFilter();f.type='bandpass';f.frequency.value=1500;f.Q.value=.6;
  const gn=a.createGain();gn.gain.value=0;
  s.connect(f);f.connect(gn);gn.connect(a.destination);s.start();
  const o=a.createOscillator();o.type='sine';o.frequency.value=.55;
  const og=a.createGain();og.gain.value=380;o.connect(og);og.connect(f.frequency);o.start();
  FUENTE.son={s:s,f:f,g:gn,a:a,o:o};
 }catch(e){FUENTE.son=null}
 return FUENTE.son;
}
const _fDummy=new THREE.Object3D();
function fuenteTick(dt){
 if(!FUENTE.listo){if((FUENTE.intento++%20)===1)fuenteBuild();return}
 const pueblo=(typeof WORLD!=='undefined'&&WORLD==='pueblo');
 FUENTE.grupo.visible=pueblo;if(!pueblo)return;
 for(let i=0;i<FUENTE.pts.length;i++){const p=FUENTE.pts[i];fuentePaso(p,dt);
  _fDummy.position.set(p.x,p.y,p.z);_fDummy.updateMatrix();FUENTE.im.setMatrixAt(i,_fDummy.matrix)}
 FUENTE.im.instanceMatrix.needsUpdate=true;
 if(FUENTE.rio){const t=performance.now()/1000,pos=FUENTE.rio.geometry.attributes.position;
  for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i);
   pos.setY(i,Math.sin(x*1.7+t*3.2)*.055+Math.sin(z*2.1-t*2.4)*.045)}
  pos.needsUpdate=true}
 const d=Math.hypot(FUENTE.cx+.5-me.x,FUENTE.cz+.5-me.z);
 const v=Math.max(0,1-d/26);
 if(v>0.02){const S=fuenteAudio();if(S){try{S.g.gain.setTargetAtTime(v*0.14,S.a.currentTime,0.25)}catch(e){}}}
 else if(FUENTE.son){try{FUENTE.son.g.gain.setTargetAtTime(0,FUENTE.son.a.currentTime,0.25)}catch(e){}}
}
try{fuenteBuild()}catch(e){console.warn('fuente',e)}
window.__w={fuenteInfo:()=>fuenteInfo(),fuenteGotas:()=>fuenteGotas(),botTrace:()=>bots.map(b=>({n:b.name,pers:b.pers||null,job:b.job?b.job.type:null,porque:b.job?b.job.porque:null,fails:b.fails||0,trace:(b.trace||[]).slice(-8)})),botCtx:n=>{const b=bots.find(x=>x.name===n);return b?botContext(b):null},aguaNivel:(x,y,z)=>aguaNivel(x,y,z),aguaCeldas:()=>aguaLvl.size,aguaCola2:()=>flowQ.length,aguaStats:()=>aguaStats,aguaCola:()=>aguaQ.length,get chunksDbg(){return {built:builtN,dropped:dropN,live:chunks.filter(c=>c.mo||c.mw).length,total:chunks.length,queued:dirty.size}},strikeBolt:(t,fx,fz)=>{strikeBolt(fx,fz);if(t)boltT=t},get wxDbg(){return {flash:+flash.toFixed(2),thT:+thT.toFixed(1),thPend:+thPend.toFixed(2),light:+light.toFixed(2),sky:skyCol.getHexString(),rg:rainG?+rainG.gain.value.toFixed(3):-1,type:wxType(),w:+wxW.toFixed(2),st:+wxStorm.toFixed(2)}},setWet:(a,b)=>{wxWet=a;snowAcc=b},setFlood:v=>{floodF=v},get flood(){return [floodF,floodCells.size,flowQ.length,floodOn]},mobInfo:i=>{const m=mobs[i];return m?[m.kind,m.x,m.y,m.z,m.stuckT||0,m.avoidT||0,m.ground?1:0,get(Math.floor(m.x),Math.floor(m.y+.3),Math.floor(m.z))]:null},clearWater:(x,y,z)=>{if(get(x,y,z)===WATER){setBlock(x,y,z,0);pub(PFX+'/b/'+x+'/'+y+'/'+z,'0',true);return 1}return 0},get wet(){return [wxWet,snowAcc,puddleIM.count,snowIM.count]},solidBox,losClear,roofY,get rainVisible(){return rainL.visible},get rainDrops(){let n=0;for(let i=0;i<RN;i++)if(rainPos[i*6]!==0||rainPos[i*6+1]!==0)n++;return n},addInv,get inv(){return me.inv},get air(){return me.air},buildInv,setWeather,get wx(){return {t:wxType(),w:wxW,st:wxStorm}},get fog(){return scene.fog.far},get DIFF(){return DIFF},setMode,refreshSet,hurtM,KD,spawnEgg,WORLD,builtList,removeStruct,removeTestBuilds,settleWater,cleanStrayWater,cycleCam,setCamView,recStart,recStop,get recState(){return {on:!!recM,bytes:recLastBytes,t:recM?+((performance.now()-recT0)/1000).toFixed(1):0,}},get camView(){return camView},limpiarDerrame,limpiezaPermitida,LIFTS,liftGo,liftHere,enZonaPruebas,ZONA_PRUEBAS,aguaProtegida,ZONAS_AGUA_SEGURA,SW,drainTick,bots,spawnBots,get NOBREAK(){return NOBREAK},setNoBreak,puedeRomper,puedePoner,setPerm,PERM,get testLog(){return TESTLOG},structBlocked,edMap,buildStruct,STRUCTS,voiceState,RTC_CFG,toggleMicBocina,llamarA,llamarPorNombre,colgar,aceptarLlamada,rechazarLlamada,estadoVoz,peerPorNombre,setVolumen,volumenDeNombre,vols:()=>vols,testTone:(on)=>{if(!on){try{const t=micTrack;setMicTrack(null,null);if(t)t.stop()}catch(e){}return true}try{const a=audio();const o=a.createOscillator();const d=a.createMediaStreamDestination();o.frequency.value=440;o.connect(d);o.start();setMicTrack(d.stream.getAudioTracks()[0],d.stream);return true}catch(e){return false}},uLight,setBlock2:setBlock,wonders,marks,setActive,openMap,addMark,teleportTo,structChests,mobTarget,setAim,camera,aimDir,chests,openChest,ghosts,amHost,startFlow,flowQ,useTool,curTool,refreshBar,me,peers,world,brk,TYPES,mobs,pcs,hurt,spawnMob,voice:()=>[...pcs].map(([id,e])=>({id,state:e.pc.connectionState,ice:e.pc.iceConnectionState,level:+e.level.toFixed(3),hasAudio:!!e.an,talk:e.talk})),voiceTestTone:()=>{const a=audio();const o=a.createOscillator();const d=a.createMediaStreamDestination();o.frequency.value=440;o.connect(d);o.start();setMicTrack(d.stream.getAudioTracks()[0],d.stream)},get connected(){return connected},get light(){return light},setBlock,idx,get hasMesh(){return chunks.filter(c=>c.mo).length},raycast,get:get,vidaBot:b=>b?b.hp:undefined,hpMaxBot:b=>b?b.hpMax:undefined,golpearJugador:(id,d)=>{const b=bots.find(x=>x.id===id);return b?hitBot(b,d):null},golpearon:()=>GOLPES.filter(g=>g.a===me.name).slice(-10),jugadores:()=>bots.map(b=>({id:b.id,nombre:b.name,x:b.x,z:b.z,hp:b.hp,vivo:!b.caido})),MI:{dirty:dirty,vchunks:vchunks,dropMesh:dropMesh},mapaOrigen:()=>({x:mapOx,z:mapOz})};
setInterval(()=>{
 if(nameOK&&bots.length)for(let i=0;i<bots.length;i++){const b=bots[i];pub(PFX+'/p/bot'+i,JSON.stringify({dv:'bot',n:b.name,h:b.hue,x:+b.x.toFixed(2),y:+b.y.toFixed(2),z:+b.z.toFixed(2),r:+b.yaw.toFixed(2),q:0,k:0,v:3}),false)}
 if(nameOK)pub(PFX+'/p/'+me.id,JSON.stringify({dv:DEV,n:me.name,h:me.hue,x:+me.x.toFixed(2),y:+me.y.toFixed(2),z:+me.z.toFixed(2),r:+me.yaw.toFixed(2),q:+me.pitch.toFixed(2),k:me.k,v:4,hp:Math.round(me.hp),mx:20,mu:me.dead?1:0,ts:Date.now()}),false);
 const now=performance.now();
 for(const [id,p] of peers)if(now-p.seen>6000)removePeer(id);
 renderList();
},150);
addEventListener('pagehide',()=>{try{for(let i=0;i<bots.length;i++)pub(PFX+'/p/bot'+i,'',false)}catch(e){}try{pub(PFX+'/p/'+me.id,'',false);client&&client.end(true)}catch(e){}});
})();
;
(function(){var n=0;function k(){try{var w=window.__w;if(!w||!w.me){if(++n<400)setTimeout(k,300);return}var W=new URLSearchParams(location.search).get('w')||'principal';var M=window.MUNDOS;var cfg=M&&M.drones&&M.drones[W];if(cfg&&window.CUBOS_DRONES&&window.CUBOS_DRONES.estado&&window.CUBOS_DRONES.estado().drones===0){window.CUBOS_DRONES.montar({})}if(window.CUBOS_DRONES&&!window.DRONES){window.DRONES={montar:function(t){return window.CUBOS_DRONES.llamar(t||'recreativo')},bajar:function(){try{window.CUBOS_DRONES.parar()}catch(e){}},estado:function(){return window.CUBOS_DRONES.estado()}}}}catch(e){}}setTimeout(k,1500)})();

/* barra de vida sobre la cabeza de cada bot y de cada jugador (solo lee vida y posiciones) */
try{
 if(window.CUBOS_GOLPE&&window.__w){
  var _est=new Map();
  function _uno(k,nombre,x,y,z,hp,mx,caido){
   var o=_est.get(k);
   if(!o){o={name:nombre,x:x,y:y,z:z,hp:hp,hpMax:mx,caido:caido};_est.set(k,o)}
   o.name=nombre;o.x=x;o.y=y;o.z=z;o.hp=hp;o.hpMax=mx;o.caido=caido;return o;
  }
  function _lista(){
   var L=[],W=window.__w,i,ahora=performance.now();
   try{for(i=0;i<W.bots.length;i++){var b=W.bots[i];L.push(_uno("b"+i,b.name,b.x,b.y,b.z,(b.hp===undefined?(b.hpMax||20):b.hp),b.hpMax||20,!!b.caido))}}catch(e){}
   try{W.peers.forEach(function(p,id){if(!p||!p.name)return;if(ahora-(p.seen||0)>6000)return;
    L.push(_uno("p"+id,p.name,p.x,p.y,p.z,(p.hp===undefined?(p.hpMax||20):p.hp),p.hpMax||20,!!p.caido))})}catch(e){}
   try{var m=W.me;if(m)L.push(_uno("yo",m.name||"Yo",m.x,m.y,m.z,(m.dead?0:(m.hp===undefined?20:m.hp)),20,!!m.dead))}catch(e){}
   return L;
  }
  CUBOS_GOLPE.montar({bots:_lista,camera:function(){return window.__w.camera},vidaBot:function(o){return o.hp},hpMaxBot:function(o){return o.hpMax}}).empezar();
 }
}catch(e){}
;
MundoEdificios.auto()
;
(function(){
  function init(){
    if(!window.__texturas){setTimeout(init,400);return}
    if(document.getElementById('bTex'))return;
    var b=document.createElement('button');
    b.id='bTex';b.setAttribute('aria-label','Juego de texturas');
    b.style.cssText='position:fixed;right:120px;top:calc(max(8px,env(safe-area-inset-top)) + 40px);width:44px;height:44px;border-radius:50%;border:3px solid #373737;background:#1f4b8a;color:#fff;font:800 13px system-ui,sans-serif;z-index:7;padding:0;touch-action:manipulation';
    var ABREV={original:'Orig',kenney:'Kenn',luke:'Luke',completo:'Full'};
    function et(){try{var a=window.__texturas.actual();b.textContent=ABREV[a]||String(a).slice(0,4)}catch(e){}}
    b.addEventListener('click',function(e){
      e.preventDefault();e.stopPropagation();
      try{
        var l=window.__texturas.lista(),ids=l.map(function(x){return x.id}),i=ids.indexOf(window.__texturas.actual());
        var n=ids[(i+1)%ids.length];window.__texturas.poner(n);et();
        var t=document.getElementById('texTip');
        if(!t){t=document.createElement('div');t.id='texTip';
          t.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom) + 96px);background:#000c;color:#fff;padding:8px 14px;border-radius:10px;font:800 13px system-ui,sans-serif;z-index:9;pointer-events:none;max-width:88vw;text-align:center';
          document.body.appendChild(t)}
        var nm='';for(var j=0;j<l.length;j++){if(l[j].id===n)nm=l[j].nombre}
        t.textContent=nm||n;t.style.display='block';
        clearTimeout(window.__texTipT);window.__texTipT=setTimeout(function(){t.style.display='none'},1800);
      }catch(err){}
    });
    document.body.appendChild(b);et();setInterval(et,1500);
  }
  if(document.readyState!=='loading')init();else document.addEventListener('DOMContentLoaded',init);
})();
;
(function(){function init(){if(!window.__postura){setTimeout(init,400);return}if(document.getElementById('bPos'))return;var b=document.createElement('button');b.id='bPos';b.setAttribute('aria-label','Postura');b.style.cssText='position:fixed;right:176px;top:calc(max(8px,env(safe-area-inset-top)) + 40px);height:44px;min-width:44px;padding:0 8px;border-radius:22px;border:3px solid #373737;background:#2b5d2b;color:#fff;font:800 12px system-ui,sans-serif;z-index:7;touch-action:manipulation';var NM=['De pie','Agacha','Acosta'];function et(){var p=0;try{p=window.__postura.get()}catch(e){}b.textContent=NM[p]||'De pie';b.style.background=p===0?'#2b5d2b':(p===1?'#7a5a13':'#5a2b2b')}b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();try{window.__postura.ciclo()}catch(err){}et()});document.body.appendChild(b);et();setInterval(et,1200)}if(document.readyState!=='loading')init();else document.addEventListener('DOMContentLoaded',init)})();
if(new URLSearchParams(location.search).get('tex')==='1'){var s=document.createElement('script');s.src='texturas-pack.js?v=1';s.async=false;document.head.appendChild(s);}
if(new URLSearchParams(location.search).get('tex')==='2'){var s=document.createElement('script');s.src='texturas-luke.js?v=1';s.async=false;document.head.appendChild(s);}
if(new URLSearchParams(location.search).get('tex')==='3'){var s=document.createElement('script');s.src='texturas-full.js?v=1';s.async=false;document.head.appendChild(s);};
(function(){function auto(){try{if(window.__autoInicio===false)return;if(sessionStorage.getItem('mc_auto')!=='1')return;sessionStorage.removeItem('mc_auto');var n=0;var iv=setInterval(function(){try{if(window.__autoInicio===false){clearInterval(iv);return}var g=document.getElementById('nmGo');if(window.__ready===1&&g&&!g.disabled){clearInterval(iv);g.click()}}catch(e){}if(++n>400)clearInterval(iv)},100)}catch(e){}}if(document.readyState==='complete')setTimeout(auto,0);else addEventListener('load',auto)})();
(function(){try{
if(!/[?&]zonas=1/.test(location.search))return;
function R(e){try{var r=e.getBoundingClientRect();return (r.width>1&&r.height>1)?r:null}catch(x){return null}}
function zonas(){var z=[],ids=['stick','hearts','bar','bMenu','bChat','mcdr-btn','bMic','bInv','bFly','bJump'];
 for(var i=0;i<ids.length;i++){var e=document.getElementById(ids[i]);if(!e)continue;if(getComputedStyle(e).display==='none')continue;var r=R(e);if(r)z.push({n:ids[i],x:r.x,y:r.y,w:r.width,h:r.height})}
 var mm=document.getElementById('mapa')||document.getElementById('minimapa')||document.getElementById('mm');if(mm){var r2=R(mm);if(r2)z.push({n:'minimapa',x:r2.x,y:r2.y,w:r2.width,h:r2.height})}
 return z}
function revisar(){var z=zonas(),mal=[];
 for(var i=0;i<z.length;i++)for(var j=i+1;j<z.length;j++){var a=z[i],b=z[j];
  var w=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x),h=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y);
  if(w>2&&h>2)mal.push(a.n+'/'+b.n+' '+Math.round(w)+'x'+Math.round(h))}
 window.__zonas={rects:z,cruces:mal};
 try{var d=document.getElementById('__err');if(mal.length){if(!d){d=document.createElement('div');d.id='__err';d.style.cssText='position:fixed;left:0;right:0;bottom:0;z-index:99999;background:#7a1f1f;color:#fff;font:700 12px system-ui;padding:8px;white-space:pre-wrap;max-height:40%;overflow:auto';document.body.appendChild(d)}d.textContent='[zonas] '+mal.join(' | ')+' · '+((document.getElementById('verTag')||{}).textContent||'v?')}else if(d&&/^\[zonas\]/.test(d.textContent||'')){d.textContent='[zonas] sin cruces · '+((document.getElementById('verTag')||{}).textContent||'v?')}}catch(e){}
 return mal}
window.__zonasRevisar=revisar;setInterval(revisar,1500);setTimeout(revisar,600);
}catch(e){}})();
(function(){function init(){var ws=document.getElementById('wsel');if(!ws){setTimeout(init,400);return}if(document.getElementById('w_realista'))return;var grid=ws.querySelector('div[style*="grid-template-columns"]');if(!grid){setTimeout(init,400);return}var b=document.createElement('button');b.id='w_realista';b.style.cssText='position:relative;padding:0;border:4px solid #373737;border-radius:10px;overflow:hidden;touch-action:manipulation;background:linear-gradient(180deg,#8fc0ea,#3d6a3d);height:96px;width:100%;text-align:left;color:#fff';var tg=document.createElement('div');tg.textContent='Nuevo';tg.style.cssText='position:absolute;top:6px;left:6px;padding:3px 7px;border-radius:6px;background:#d9a300;color:#fff;font:800 10px system-ui';b.appendChild(tg);var cap=document.createElement('div');cap.style.cssText='position:absolute;left:0;right:0;bottom:0;padding:8px 10px;background:linear-gradient(180deg,#0000,#000b);color:#fff;font:800 15px system-ui';cap.textContent='Mundo realista';var sub=document.createElement('div');sub.style.cssText='font:600 11px system-ui;opacity:.92;margin-top:2px';sub.textContent='Caminar por el campo';cap.appendChild(sub);b.appendChild(cap);b.addEventListener('click',function(e){e.preventDefault();try{localStorage.setItem('mc_world','realista')}catch(err){}location.href='escena-v2/'});grid.appendChild(b)}if(document.readyState!=='loading')init();else document.addEventListener('DOMContentLoaded',init);setTimeout(init,1500);setTimeout(init,4000)})();
 }
 cargar(0);
})();
