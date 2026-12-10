(function(){
try{
 var q='';
 try{q=(new URLSearchParams(location.search).get('w')||'').toLowerCase()}catch(e){q=''}
 var css='';
 if(q==='harry'){
  css+='#bChat{left:308px!important;top:370px!important;right:auto!important;bottom:auto!important;width:44px!important;height:44px!important}';
  css+='#mcSalir{left:308px!important;top:318px!important;right:auto!important;bottom:auto!important;width:44px!important;height:44px!important}';
 }
 if(q==='fortnite'){
  css+='#bChat{left:308px!important;top:370px!important;right:auto!important;bottom:auto!important;width:44px!important;height:44px!important}';
  css+='#mcSalir{left:308px!important;top:318px!important;right:auto!important;bottom:auto!important;width:44px!important;height:44px!important}';
  css+='#bMenu{left:308px!important;top:418px!important;right:auto!important;bottom:auto!important;width:44px!important;height:44px!important}';
  css+='#bJump{left:262px!important;top:520px!important;right:auto!important;bottom:auto!important;width:78px!important;height:78px!important;font-size:34px!important}';
  css+='#fntObj{top:100px!important}';
  css+='#fntTirar{top:410px!important;left:144px!important;right:auto!important;bottom:auto!important}';
 }
 if(q==='backyardigans'){
  css+='#bPos{top:330px!important}';
  css+='#bTex{top:330px!important}';
  css+='#recBtn{top:330px!important}';
 }
 css+='body.menuOpen #ambQ,body.menuOpen #bDron{display:none!important}';css+='body.menuMundos #ambQ,body.menuMundos #bDron,body.menuMundos #bVistaSam,body.menuMundos #bMenuBib{display:none!important}';
 var s=document.createElement('style');
 s.id='ctlFix';
 s.textContent=css;
 (document.head||document.documentElement).appendChild(s);
 function syncMenu(){
  try{
   var mb=document.getElementById('bMenu');
   var open=!!(mb&&mb.classList&&mb.classList.contains('on'));
   if(document.body) document.body.classList.toggle('menuOpen',open);var nm=document.getElementById('nm');var abierto=!!(nm&&getComputedStyle(nm).display!=='none'&&nm.getBoundingClientRect().height>50);if(document.body) document.body.classList.toggle('menuMundos',abierto);
  }catch(e){}
 }
 function colocarMk(){
  try{
   if(q!=='mario'&&q!=='mario2')return;
   var b=document.getElementById('mkSubir');
   if(!b)return;
   var barTop=624;
   var bar=document.getElementById('bar');
   if(bar){var r=bar.getBoundingClientRect();if(r.width>4&&r.height>4&&r.top>300)barTop=Math.round(r.top);}
   var h=44,y=Math.max(8,barTop-8-h);
   function choca(yy){
    var r=b.getBoundingClientRect();
    var otros=['stick','bJump','hearts','bMenuBib','bChat','bMenu','mcSalir'];
    for(var i=0;i<otros.length;i++){
     var o=document.getElementById(otros[i]);
     if(!o||getComputedStyle(o).display==='none')continue;
     var q2=o.getBoundingClientRect();
     if(q2.width<4||q2.height<4)continue;
     if(r.left<q2.right&&q2.left<r.right&&yy<q2.bottom&&q2.top<yy+h)return true;
    }
    return false;
   }
   if(choca(y))y=420;
   b.style.setProperty('left','50%','important');
   b.style.setProperty('right','auto','important');
   b.style.setProperty('transform','translateX(-50%)','important');
   b.style.setProperty('top',y+'px','important');
   b.style.setProperty('bottom','auto','important');
   b.style.setProperty('height','44px','important');
   b.style.setProperty('width','auto','important');
   b.style.setProperty('padding','0 16px','important');
   b.style.setProperty('border-radius','22px','important');
   b.style.setProperty('white-space','nowrap','important');
   b.style.setProperty('font-size','13px','important');
  }catch(e){}
 }
 var t=null;
 function tick(){clearTimeout(t);t=setTimeout(function(){syncMenu();colocarMk();},120);}
 try{
  var mo=new MutationObserver(tick);
  mo.observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['class','style']});
 }catch(e){}
 setInterval(function(){syncMenu();colocarMk();},900);
 document.addEventListener('DOMContentLoaded',tick);
 window.addEventListener('resize',tick);
 tick();
}catch(e){}
})();
