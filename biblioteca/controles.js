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
 }
 if(!css) return;
 var s=document.createElement('style');
 s.id='ctlFix';
 s.textContent=css;
 (document.head||document.documentElement).appendChild(s);
}catch(e){}
})();
