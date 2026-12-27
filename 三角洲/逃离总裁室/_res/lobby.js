(() => {
 const $=id=>document.getElementById(id);
 const icons={
  music:'M9 17V5l11-2v12M9 9l11-2M9 17a3 3 0 1 1-3-3h3zm11-2a3 3 0 1 1-3-3h3z',
  settings:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0zm6 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0z',
  gold:'M3 7l9-5 9 5v10l-9 5-9-5zM7 9l5-3 5 3v6l-5 3-5-3z',
  bag:'M3 7h18v13H3zM8 7V4h8v3M3 12h18M9 11v3m6-3v3',
  reward:'M3 7h18v12H3zM8 7V4h8v3M3 12h18M8 10v4m8-4v4',
  lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3',
  ok:'M4 12l5 5L20 6',
  help:'M4 4h12l4 4v12H4zM8 9h5M8 13h8M8 17h6'
 };
 const svg=key=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[key]+'"/></svg>';
 const top=document.querySelector('#menu .menu-top');
 top.insertBefore($('base-economy'),$('menu-music'));
 $('repeat-slot').append($('challenge-option'));
 $('rewards-slot').prepend($('menu-rewards'));
 for(const [id,image,txt] of [['menu-music','music','音乐'],['menu-input-settings','settings','设置'],['open-growth','bag','基地整备'],['menu-rewards','reward','奖励'],['menu-armory','bag','军械库'],['guide-open','help','玩法说明']]){
  $(id).innerHTML=svg(image)+'<span>'+txt+'</span>';$(id).title=txt;$(id).setAttribute('aria-label',txt);
 }
 $('base-balance').parentNode.innerHTML=svg('gold')+'<span>基地资金</span> <b id="base-balance">'+$('base-balance').textContent+'</b>';
 
 if(!window.BridgeAccess){ $('m-access').hidden=true;document.body.classList.add('local'); }
 for(const card of $('scene-grid').children){
  const mark=card.querySelector('.selected-mark');
  mark.innerHTML='<i class="icon-lock">'+svg('lock')+'</i><i class="icon-ok">'+svg('ok')+'</i>';
 }
 for(const card of $('character-grid').children){
  card.insertAdjacentHTML('beforeend','<i class="chosen">'+svg('ok')+'</i>');
  card.querySelector('b').insertAdjacentHTML('afterend','<em>'+(card.dataset.id==='basic'?'精准射击':'巡飞弹 · 速凝掩体')+'</em>');
 }
 $('guide-open').onclick=()=>$('guide').showModal();
 $('guide-close').onclick=()=>$('guide').close();
 $('guide').onclick=e=>{
  const r=$('guide').getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('guide').close();
 };
 window.addEventListener('keydown',e=>{if($('guide').open){e.stopImmediatePropagation();if(e.code==='Escape')$('guide').close();}},true);
 const particles=document.querySelector('.embers');
 for(let i=0;i<19;i++){
  const dot=document.createElement('i');
  dot.style.cssText='left:'+((i*137)%101)+'%;top:'+((i*73)%98)+'%;animation-delay:-'+(i*.77)+'s;animation-duration:'+(5+i%7)+'s';
  particles.append(dot);
 }
})();
