(()=>{
 'use strict';
 const $=id=>document.getElementById(id),g=BridgeGame,S=g.state,F=BRIDGE_CONFIG,
   list=F.weapons,find=id=>list.find(w=>w.id===id),storage='exec-toy-loadout-v1';
 const shop={g17:0,r93:1000,m700:2600,sr25:5200,m14:8500,m7:14000};
 const free=new Set(['awm','awp','barrett']);
 const ownedKey='exec-toy-owned-v1';
 const pistolSvg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 120"><rect width="200" height="120" fill="#e9ecec"/><g fill="#2b3033" stroke="#111a1d" stroke-width="2"><rect x="42" y="38" width="108" height="18" rx="3"/><rect x="150" y="42" width="16" height="10" rx="2"/><rect x="42" y="56" width="74" height="11" rx="2"/><path d="M58 67 L82 67 L74 102 L52 102 Z"/><path d="M84 67 L104 67 L100 82 L88 82 Z" fill="#1a1e20"/></g><rect x="62" y="34" width="18" height="5" rx="2" fill="#171b1d"/><circle cx="50" cy="47" r="3.5" fill="#0a0c0d"/></svg>';
 const pistolPreview='data:image/svg+xml;utf8,'+encodeURIComponent(pistolSvg);
 let owned=new Set(['g17']);
 try{const o=JSON.parse(localStorage.getItem(ownedKey));if(Array.isArray(o))for(const id of o)if(find(id))owned.add(id);}catch{}
 const saveOwned=()=>{try{localStorage.setItem(ownedKey,JSON.stringify([...owned]));}catch{}};
 const available=id=>owned.has(id)||free.has(id);
 let selected='g17',preview='g17',resume=false,focus=null;
 try{const cache=JSON.parse(localStorage.getItem(storage));if(cache){
   if(find(cache.selected)&&available(cache.selected))selected=cache.selected;
 }}catch{}
 const save=()=>{try{localStorage.setItem(storage,JSON.stringify({selected}));}catch{}};
 const live=()=>g.campaign.run&&!g.campaign.run.settled;
 const balance=()=>g.campaign?.profile?.balance||0;
 const ids=['g17','r93','m700','sr25','m14','m7','awm','awp','barrett'];
 document.body.insertAdjacentHTML('beforeend',`
 <dialog id="armory" aria-label="军械库">
  <header><h2>军械库</h2><span>已解锁 <b id="arm-count"></b></span><button id="arm-close" aria-label="关闭军械库">×</button></header>
  <div class="arm-body">
   <div class="arm-grid">
    <section class="arm-hero">
     <div class="arm-model"><div class="arm-tag"><small id="arm-kind"></small><strong id="arm-name"></strong></div><img id="arm-art" alt=""></div>
     <div class="arm-stats"></div>
     <div class="arm-audio"><small id="arm-source"></small><button id="arm-listen"><svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M2 7h3l5-4v14l-5-4H2zM13 7q3 3 0 6M16 4q6 6 0 12"/></svg>试听枪声</button></div>
    </section>
    <div class="arm-items">${ids.map((id,i)=>{const w=find(id);return '<button data-weapon="'+id+'"><i>0'+(i+1)+'</i><b>'+w.name+'</b><small>'+w.kind+'</small><em>已装备</em></button>'}).join('')}</div>
   </div>
   <div id="reward-info"></div>
   <div id="arm-tip" aria-live="polite"></div>
   <details id="own-sounds"><summary>使用本地枪声</summary><div><small>为所选武器载入自己的单发录音。文件只在本机使用。</small><label>选取音频<input type="file" hidden accept="audio/*,.wav,.mp3,.ogg,.m4a" id="arm-file"></label><button id="arm-reset">还原</button></div><small id="audio-status"></small></details>
  </div>
  <footer><span id="arm-now"></span><button class="primary" id="arm-equip"></button></footer>
 </dialog>`);
 const dialog=$('armory');
 function badge(){
  const pair=[selected,'more'];
  $('quick-loadout').innerHTML=pair.map(id=>id==='more'?'<button data-fast="more">全部武器　›</button>':'<button data-fast="'+id+'" aria-pressed="'+(selected===id)+'"><img alt="" src="'+(find(id).hip||pistolPreview)+'"><b>'+find(id).name+'</b><i>'+(selected===id?'已装备':'切换')+'</i></button>').join('');
 }
 function render(id){
  preview=id;
  const w=find(id),equipped=selected===id,locked=!available(id),price=shop[id]||0,bal=balance(),affordable=bal>=price;
  $('arm-count').textContent='0'+ids.filter(available).length+' / 09';
  $('arm-kind').textContent=w.kind+'　/　'+(w.auto?'按住连射':w.semi?'半自动':'单发');
  $('arm-name').textContent=w.name;
  if($('arm-art').dataset.gun!==id){
   $('arm-art').src=w.hip||pistolPreview;$('arm-art').dataset.gun=id;$('arm-art').alt=w.name+' 第一人称持枪';
  }
  document.querySelector('.arm-stats').innerHTML=[['基础伤害',w.damage],['弹匣',w.mag+' 发'],['瞄具',w.zoom+'×'],['装填',w.reload+' s']].map(([label,value])=>'<div><small>'+label+'</small><b>'+value+'</b></div>').join('');
  $('arm-source').textContent=g.sound.userClips?.has(id)?'本机自选录音':w.artLabel;
  $('arm-now').textContent='当前装备　'+find(selected).name+'　·　资金 '+bal;
  $('arm-equip').disabled=locked&&!affordable;
  $('arm-equip').textContent=locked?(affordable?'购买 ¥'+price:'需要 ¥'+price):equipped?(live()?'返回战斗':'完成整备'):'装备 '+w.name;
  for(const b of dialog.querySelectorAll('[data-weapon]')){
   const bid=b.dataset.weapon;b.setAttribute('aria-pressed',bid===id);
   const em=b.querySelector('em');em.hidden=false;
   em.textContent=bid===selected?'已装备':available(bid)?'已拥有':'¥'+(shop[bid]||0);
   if(bid==='awp')b.querySelector('small').textContent=available('awp')?'重型狙击':'15 杀奖励';
   if(bid==='barrett')b.querySelector('small').textContent=Jiahao.available('barrett')?'反器材狙击':Jiahao.goal+' 嘉豪值';
  }
  $('arm-tip').textContent=locked?'资金不足：回基地出售物资，或继续战斗积累资金。':'按 3 切换 M7，按 4 切换 M14。';
  $('reward-info').textContent='武器逐档解锁：G17 → R93 → M700 → SR-25 → M14 → M7；AWM / AWP / 巴雷特为奖励武器。';
 }
 function buy(id){const price=shop[id]||0;if(available(id))return true;if(!g.campaign.spend(price))return false;owned.add(id);saveOwned();return true;}
 function equip(id,fresh=false){
  if(!find(id)||!available(id))return;Jiahao.cancel();
  selected=id;save();badge();
  if(!live())return;
  if(!fresh){g.campaign.closeLoot(true);if(S.phone)g.setPhone(false);}
  Object.assign(S,{weaponIndex:list.indexOf(find(id)),rewardWeapon:id==='awp'?'awp':null,ammo:find(id).mag,scope:false,targeting:false,
    held:false,reload:0,cooldown:0,recoil:0,flash:0});
  if(!fresh){g.sound.play('reload');g.notice(find(id).name+' · '+find(id).kind+'已装备',1.6);}
  g.updateHUD();
 }
 function show(part){
  if(dialog.open||BridgeMilestones.isOpen||BridgeAccess.isOpen||S.basicExhausted||S.mode==='result')return false;
  focus=document.activeElement;resume=S.mode==='playing';
  if(resume)g.pause('军械库已打开，战斗暂停。');
  render(selected);
  $('own-sounds').open=false;$('audio-status').textContent='';
  dialog.showModal();dialog.querySelector('.arm-body').scrollTop=0;
  return true;
 }
 function hide(back=true){
  if(!dialog.open)return;
  dialog.close();if(focus&&focus.isConnected)focus.blur();
  if(back&&resume&&S.mode==='paused')g.resume();
  resume=false;
 }
 dialog.oncancel=e=>{e.preventDefault();hide();};
 dialog.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.weapon){render(b.dataset.weapon);$('audio-status').textContent='';}
 };
 $('arm-listen').onclick=()=>{g.sound.init();g.sound.shot(find(preview));};
 $('arm-close').onclick=()=>hide();
 $('arm-equip').onclick=()=>{if(!available(preview)&&!buy(preview))return;if(preview!==selected)equip(preview);hide();};
 $('quick-loadout').onclick=e=>{let id=e.target.closest('button')?.dataset.fast;if(id==='more'||id===selected)show();else equip(id);};
 $('menu-armory').onclick=()=>show();
 window.addEventListener('keydown',e=>{
  if(dialog.open){e.stopImmediatePropagation();if(e.code==='Escape'||e.code==='KeyU'){e.preventDefault();hide();}return;}
  if(e.repeat||e.ctrlKey||e.altKey||e.metaKey||S.mode!=='playing'||e.target.matches?.('input,select'))return;
  if(e.code==='Digit3'||e.code==='Digit4'){
   const id=e.code==='Digit3'?'m7':'m14';if(selected!==id)equip(id);
  }
 },true);
 function start(){hide(false);equip(available(selected)?selected:'g17',true);}
 window.OfficeArmory={show,hide,start,award:()=>equip('awp',true),get isOpen(){return dialog.open},get selected(){return selected}};
 badge();
 // Optional local sound overrides. IndexedDB is not required to play.
 const status=$('audio-status');
 function database(){
  return new Promise((resolve,reject)=>{
   const request=indexedDB.open('executive-range-shots-v2',1);
   request.onupgradeneeded=()=>request.result.createObjectStore('recordings');
   request.onsuccess=()=>resolve(request.result);
   request.onerror=()=>reject(request.error);
  });
 }
 async function persist(id,data){
  const db=await database();try{await new Promise((ok,no)=>{
   const t=db.transaction('recordings','readwrite'),store=t.objectStore('recordings');
   if(data)store.put(data,id);else store.delete(id);
   t.oncomplete=ok;t.onabort=()=>no(t.error);
  })}finally{db.close()}
 }
 database().then(db=>{
  const req=db.transaction('recordings').objectStore('recordings').openCursor();
  req.onsuccess=()=>{const c=req.result;if(!c){db.close();return;}
   if(find(c.key)&&!g.sound.userClips.has(c.key))g.sound.userClips.set(c.key,c.value);
   c.continue();
  };
 }).catch(()=>{});
 $('arm-file').onchange=async e=>{
  const clip=e.target.files[0],id=preview;if(!clip)return;e.target.value='';
  g.sound.init();status.textContent='正在读取录音…';
  try{
   const data=await clip.arrayBuffer(),buffer=await g.sound.ctx.decodeAudioData(data.slice(0));
   g.sound.userClips.set(id,data);g.sound.buffers.set(id,buffer);
   render(preview);g.sound.shot(find(id));status.textContent=find(id).name+' 已使用自选录音。';
   await persist(id,data).catch(()=>status.textContent='录音已生效，浏览器仅允许本次使用。');
  }catch{status.textContent='无法解码，请选用 WAV 或 MP3 单发录音。'}
 };
 $('arm-reset').onclick=()=>{
  const id=preview;g.sound.userClips.delete(id);g.sound.buffers.delete(id);render(id);
  status.textContent='已还原 '+find(id).name+' 的内置枪声。';
  persist(id,null).catch(()=>status.textContent='本次已还原，浏览器未允许保存。');
 };
})();
