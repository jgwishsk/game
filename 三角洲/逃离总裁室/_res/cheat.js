/* 斜杠命令台 + 创造模式金手指（本地单机，所有改动写入正常存档） */
(()=>{
 'use strict';
 if(!window.BridgeGame)return;
 const g=BridgeGame,S=g.state,C=BridgeCore,$=id=>document.getElementById(id);
 const BIG=999999999;
 // 持续开关：不写入存档，重开游戏后需重新 /gamemode 1 开启
 const flags={aim:false,autoLoot:false,infBag:false,infAmmo:false};
 document.head.insertAdjacentHTML('beforeend',`
 <style>
 #cmd-bar{position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:200;display:flex;align-items:center;gap:8px;background:#0b1817ee;border:1px solid #edc17a66;border-radius:8px;padding:8px 12px;width:min(560px,90vw);box-shadow:0 8px 24px #0009}
 #cmd-bar[hidden]{display:none}
 #cmd-bar>span{color:#edc17a;font:16px Consolas,monospace}
 #cmd-input{flex:1;background:#0b1817;border:0;color:#f0ecd9;font:15px Consolas,monospace;outline:none}
 #cheat-dialog{background:#111e20ef;padding:22px;width:min(600px,94vw);max-height:90dvh;color:#f8f4ea;border:1px solid #69757b;border-top:3px solid #edc17a;overscroll-behavior:contain}
 #cheat-dialog::backdrop{background:#000a;backdrop-filter:blur(7px)}
 #cheat-dialog header{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}
 #cheat-dialog h2{margin:0;font-size:20px;letter-spacing:.1em}
 #cheat-close{width:38px;height:38px;font-size:22px;padding:0}
 .cheat-body{display:flex;flex-direction:column;gap:14px}
 .cheat-sec{background:#0b1817;border:1px solid #ffffff1a;border-radius:8px;padding:12px}
 .cheat-sec h3{margin:0 0 8px;font-size:14px;color:#e7c783}
 .cheat-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
 .cheat-row input{width:110px;background:#0b1817;border:1px solid #ffffff2e;color:#f0ecd9;border-radius:4px;padding:7px 9px;font:13px Consolas,monospace}
 .cheat-row button{white-space:nowrap}
 .cheat-note{font-size:12px;color:#c8d2cf;margin:0}
 .cheat-toggle{display:flex;gap:9px;align-items:center;font:14px/1.5 'Microsoft YaHei',sans-serif;cursor:pointer}
 .cheat-toggle input{width:16px;height:16px;accent-color:#edc17a}
 #cheat-float{position:fixed;top:96px;right:14px;z-index:150;background:#111e20ee;border:1px solid #69757b;border-radius:10px;width:172px;color:#f8f4ea;box-shadow:0 8px 24px #0009;user-select:none}
 #cheat-float[hidden]{display:none}
 #cheat-float header{display:flex;justify-content:space-between;align-items:center;padding:8px 10px;background:#0b1817;border-radius:10px 10px 0 0;cursor:move;font-size:13px;letter-spacing:.05em;color:#e7c783}
 #cheat-float-body{padding:9px 10px;display:flex;flex-direction:column;gap:9px;font:13px/1.4 'Microsoft YaHei',sans-serif}
 #cheat-float-body label{display:flex;gap:8px;align-items:center;cursor:pointer}
 #cheat-float-body input{width:15px;height:15px;accent-color:#edc17a}
 #cheat-float.min #cheat-float-body{display:none}
 #cheat-float-min{width:26px;height:26px;font-size:16px;padding:0;background:transparent;border:0;color:#f8f4ea;cursor:pointer}
 </style>`);
 document.body.insertAdjacentHTML('beforeend',`
 <div id="cmd-bar" hidden><span>/</span><input id="cmd-input" autocomplete="off" spellcheck="false"></div>
 <dialog id="cheat-dialog" aria-label="创造模式金手指">
  <header><h2>创造模式 · 金手指</h2><button id="cheat-close" aria-label="关闭">×</button></header>
  <div class="cheat-body">
   <div class="cheat-sec"><h3>持续开关</h3><div class="cheat-row" style="flex-direction:column;align-items:flex-start;gap:9px">
     <label class="cheat-toggle"><input type="checkbox" data-flag="aim"> 自动锁头（开火瞬间吸附到单个敌人，平时准星归你自己）</label>
     <label class="cheat-toggle"><input type="checkbox" data-flag="autoLoot"> 自动搜刮（物品静默入包，不打开背包界面）</label>
     <label class="cheat-toggle"><input type="checkbox" data-flag="infBag"> 无限背包容量</label>
     <label class="cheat-toggle"><input type="checkbox" data-flag="infAmmo"> 无限子弹（不扣弹 · 弹匣保持满）</label>
   </div></div>
   <div class="cheat-sec"><h3>基地资金</h3><div class="cheat-row">
     <input id="cheat-balance" type="number" min="0" step="1000">
     <button id="cheat-balance-set">设定资金</button>
     <button id="cheat-balance-add">+10000</button>
     <button id="cheat-balance-infinite">设为无限</button>
   </div></div>
   <div class="cheat-sec"><h3>嘉豪值</h3><div class="cheat-row">
     <input id="cheat-jiahao" type="number" min="0" step="10">
     <button id="cheat-jiahao-set">设定嘉豪值</button>
   </div></div>
   <div class="cheat-sec"><h3>战斗积分</h3><div class="cheat-row">
     <input id="cheat-score" type="number" min="0" step="100">
     <button id="cheat-score-set">设定积分</button>
     <button id="cheat-score-add">+1000</button>
   </div></div>
   <div class="cheat-sec"><h3>基地养成</h3><div class="cheat-row">
     <button id="cheat-max-growth">全部养成一键满级</button>
     <button id="cheat-bag-infinite">背包容量拉满</button>
   </div><p class="cheat-note">背包/医疗无上限，数值按 99 级处理；生命/护甲/装填/技能拉到各自上限。</p></div>
   <div class="cheat-sec"><h3>解锁</h3><div class="cheat-row">
     <button id="cheat-unlock-ops">全干员解锁</button>
     <button id="cheat-unlock-maps">全地图解锁</button>
   </div></div>
   <p class="cheat-note">改动直接写入本机正常存档；持续开关不保存，关闭面板后可在悬浮窗切换，重开游戏需重新输入 /gamemode 1。</p>
  </div>
 </dialog>
 <div id="cheat-float" hidden>
  <header id="cheat-float-drag"><span>金手指</span><button id="cheat-float-min" aria-label="折叠">–</button></header>
  <div id="cheat-float-body">
   <label><input type="checkbox" data-flag="aim"> 自动锁头</label>
   <label><input type="checkbox" data-flag="autoLoot"> 自动搜刮</label>
   <label><input type="checkbox" data-flag="infBag"> 无限背包</label>
   <label><input type="checkbox" data-flag="infAmmo"> 无限子弹</label>
  </div>
 </div>`);

 const bar=$('cmd-bar'),input=$('cmd-input'),dialog=$('cheat-dialog'),float=$('cheat-float');
 const campaign=g.campaign,combat=g.combat;
 const capOf=id=>{const u=BRIDGE_CAMPAIGN.upgrades.find(x=>x.id===id);return u&&Number.isFinite(u.cap)?u.cap:99;};

 function openConsole(){bar.hidden=false;input.value='';setTimeout(()=>input.focus(),0);}
 function closeConsole(){bar.hidden=true;input.blur();}

 function pauseIfPlaying(){if(S.mode==='playing')g.pause('金手指已打开，战斗暂停。');}

 function refreshPanel(){
  $('cheat-balance').value=campaign.profile.balance;
  $('cheat-jiahao').value=window.Jiahao?Jiahao.points:0;
  $('cheat-score').value=Math.round(S.score||0);
 }
 function openCheat(){pauseIfPlaying();refreshPanel();float.hidden=false;dialog.showModal();}
 function closeCheat(){dialog.close();}

 function syncFlags(){
  document.querySelectorAll('[data-flag]').forEach(el=>{el.checked=!!flags[el.dataset.flag];});
 }
 function setFlag(k,v){flags[k]=!!v;syncFlags();}
 document.querySelectorAll('[data-flag]').forEach(el=>{
  el.addEventListener('change',()=>{flags[el.dataset.flag]=el.checked;syncFlags();});
 });

 let lockTarget=null;
 function headScreen(e){
  const a=BridgeOperators.anchors(e).eye;
  const sc=C.toScreen(a,g.camera());
  if(sc.x<0||sc.x>S.w||sc.y<0||sc.y>S.h)return null;
  return sc;
 }
 function validTarget(e){
  return e&&!e.dead&&!e.escaped&&combat.canAttack(e)&&headScreen(e);
 }
 function pickNearest(){
  let best=null,bd=Infinity;
  for(const e of S.enemies){
   const h=headScreen(e);if(!h)continue;
   if(e.dead||e.escaped||!combat.canAttack(e))continue;
   const d=Math.hypot(h.x-S.aim.x,h.y-S.aim.y);
   if(d<bd){bd=d;best=e;}
  }
  return best;
 }
 // 同步金手指锁头状态到游戏状态：开关、当前锁定目标；命中由 fireShot 直接打到该目标，不靠准星落点
 function syncAssist(){
  S.aimAssist=!!flags.aim;
  if(!flags.aim){lockTarget=null;S.assistTarget=null;return;}
  if(!validTarget(lockTarget))lockTarget=pickNearest();
  S.assistTarget=lockTarget||null;
 }
 // 开火瞬间才把准星吸附到当前目标头部；平时不碰玩家准星
 function snapToTarget(){
  syncAssist();
  if(!lockTarget)return false;
  const h=headScreen(lockTarget);if(!h)return false;
  S.aim.x=h.x;S.aim.y=h.y;return true;
 }
 function lootable(){return S.mode==='playing'&&!campaign.busy()&&!S.phone&&!S.targeting&&!S.duck;}
 function silentLoot(){
  const run=campaign.run;if(!run)return;
  const supplyCap=BRIDGE_CAMPAIGN.supply.limit;
  const takeValue=it=>{if(run.pack.length>=run.capacity)return;it.claimed=true;run.pack.push({...it});};
  for(const box of run.boxes){
   if(box.task&&!run.tasks.includes(box.task))run.tasks.push(box.task);
   for(const it of box.items){
    if(it.claimed)continue;
    if(it.type!=='value'){if(run.supplies[it.type]>=supplyCap)continue;run.supplies[it.type]++;it.claimed=true;}
    else takeValue(it);
   }
  }
  for(const it of run.cache){if(!it.claimed&&it.type==='value')takeValue(it);}
 }

 function applyFlags(){
  if(S.mode!=='playing'){ S.aimAssist=false; S.assistTarget=null; return; }
  const run=campaign.run;
  // 自动锁头：先刷新当前锁定目标；按住开火（连发）时把准星吸到目标头上，点射在 mousedown 瞬间吸附，平时准星自由
  syncAssist();
  if(flags.aim&&lootable()&&S.held)snapToTarget();
  // 无限背包
  if(flags.infBag&&run)run.capacity=Infinity;
  // 无限子弹：复用 jiaRush 无限弹药，顶高倒计时并保持满弹匣
  if(flags.infAmmo&&lootable()){S.jiaRush=Math.max(S.jiaRush||0,999999);S.ammo=combat.weapon().mag;}
  // 自动搜刮：物品静默入包，不打开背包/回收面板
  if(flags.autoLoot&&run&&lootable()){
   silentLoot();
  }
 }
 (function loop(){applyFlags();requestAnimationFrame(loop);})();

 // 点射开火瞬间吸附（capture 阶段先于游戏开火监听）
 window.addEventListener('mousedown',e=>{
  if(e.button!==0||e.repeat)return;
  if(!flags.aim||!lootable())return;
  snapToTarget();
 },true);

 function runCommand(raw){
  const cmd=String(raw||'').trim().replace(/^\//,'').toLowerCase();
  closeConsole();
  if(!cmd)return;
  const parts=cmd.split(/\s+/),head=parts[0],rest=parts.slice(1);
  if(head==='gamemode'||head==='creative'||head==='创造'){openCheat();return;}
  if(head==='money'||head==='gold'||head==='资金'){
   if(rest[0]==='无限'||rest[0]==='infinite'||rest[0]==='∞')campaign.applyCheat({balance:BIG});
   else{const n=Number(rest[0]);campaign.applyCheat({balance:Number.isFinite(n)?n:0});}
   g.notice('资金已调整',3);return;
  }
  if(head==='jiahao'||head==='jh'||head==='嘉豪值'){
   const n=Number(rest[0]);if(window.Jiahao&&Number.isFinite(n))Jiahao.setPoints(n);g.notice('嘉豪值已调整',3);return;
  }
  if(head==='score'||head==='credits'||head==='积分'){
   const n=Number(rest[0]);if(Number.isFinite(n)){S.score=Math.max(0,Math.floor(n));g.updateHUD();}g.notice('战斗积分已调整',3);return;
  }
  if(head==='help'){g.notice('指令：/gamemode 1 · /money 10000 · /jiahao 500 · /score 5000',4);return;}
  g.notice('未知指令',3);
 }

 window.addEventListener('keydown',e=>{
  if(e.target instanceof HTMLInputElement||e.target instanceof HTMLTextAreaElement||e.target instanceof HTMLSelectElement)return;
  if(e.code==='Slash'&&!dialog.open){e.preventDefault();openConsole();}
 },true);
 input.addEventListener('keydown',e=>{
  e.stopPropagation();
  if(e.code==='Enter')runCommand(input.value);
  else if(e.code==='Escape')closeConsole();
 });
 input.addEventListener('pointerdown',e=>e.stopPropagation());

 $('cheat-close').onclick=closeCheat;
 dialog.onclick=e=>{const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeCheat();};
 $('cheat-balance-set').onclick=()=>campaign.applyCheat({balance:Number($('cheat-balance').value)||0});
 $('cheat-balance-add').onclick=()=>campaign.applyCheat({balance:campaign.profile.balance+10000});
 $('cheat-balance-infinite').onclick=()=>campaign.applyCheat({balance:BIG});
 $('cheat-jiahao-set').onclick=()=>{if(window.Jiahao)Jiahao.setPoints(Number($('cheat-jiahao').value)||0);};
 $('cheat-score-set').onclick=()=>{const n=Math.max(0,Math.floor(Number($('cheat-score').value)||0));S.score=n;$('cheat-score').value=n;g.updateHUD();g.notice('战斗积分已设定 '+n,3);};
 $('cheat-score-add').onclick=()=>{S.score+=1000;$('cheat-score').value=Math.round(S.score);g.updateHUD();g.notice('战斗积分 +1000',3);};
 $('cheat-max-growth').onclick=()=>{
  const levels={};for(const u of BRIDGE_CAMPAIGN.upgrades)levels[u.id]=capOf(u.id);
  campaign.applyCheat({levels});
 };
 $('cheat-bag-infinite').onclick=()=>campaign.applyCheat({levels:{pack:99}});
 $('cheat-unlock-ops').onclick=()=>window.BridgeDF?.unlockAll();
 $('cheat-unlock-maps').onclick=()=>campaign.applyCheat({unlocked:BRIDGE_CAMPAIGN.chapters.length});

 // 悬浮窗拖动
 const dragHeader=$('cheat-float-drag');
 let drag=null;
 dragHeader.addEventListener('pointerdown',e=>{
  if(e.target.closest('#cheat-float-min'))return;
  drag={x:e.clientX-float.offsetLeft,y:e.clientY-float.offsetTop};
  dragHeader.setPointerCapture(e.pointerId);
 });
 dragHeader.addEventListener('pointermove',e=>{
  if(!drag)return;
  float.style.left=(e.clientX-drag.x)+'px';
  float.style.top=(e.clientY-drag.y)+'px';
  float.style.right='auto';
 });
 dragHeader.addEventListener('pointerup',()=>drag=null);
 $('cheat-float-min').onclick=()=>float.classList.toggle('min');
})();
