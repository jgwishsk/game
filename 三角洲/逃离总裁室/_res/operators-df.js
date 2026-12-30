/* 三角洲风格干员与投掷技能（本地追加模块） */
(function(){
 'use strict';
 if(!window.BridgeGame||!window.BridgeCore)return;
 const g=BridgeGame,S=g.state,C=BridgeCore,$=id=>document.getElementById(id);
 const canvas=$('game');
 const _st=document.createElement('style');
 _st.textContent='#df-operators .character-card.locked{opacity:.62}#df-operators .character-card.locked small{color:#ffcf9d}';
 document.head.appendChild(_st);

 const OPS=[
  {id:'vyron',name:'威龙',tag:'突击 · 磁吸炸弹',art:'assets/operators/team-vyron.webp',
   skill:'磁吸炸弹',key:'Q',cd:15,price:0,hp:20,armor:20,dmg:1.05,
   desc:'左键投出磁吸炸弹；准星压住敌人可吸附其身，1.1 秒后起爆并波及周边。'},
  {id:'uluru',name:'乌鲁鲁',tag:'工程 · 燃烧弹',art:'assets/operators/team-uluru.webp',
   skill:'燃烧弹',key:'Q',cd:15,price:2500,hp:40,armor:30,dmg:1,
   desc:'左键把燃烧弹扔到准星位置，落地三段火墙，站进去的敌兵持续被烧倒。'},
  {id:'luna',name:'露娜',tag:'侦察 · 电箭',art:'assets/operators/cast-luna.webp',
   skill:'电箭',key:'Q',cd:15,price:4000,hp:0,armor:10,dmg:1.1,
   desc:'左键射出电箭，命中点两段放电，范围内敌兵连续麻痹倒地。'},
  {id:'shepherd',name:'牧羊人（老黑）',tag:'重装 · 高爆手雷',art:'assets/operators/field-shepherd.webp',
   skill:'高爆手雷',key:'Q',cd:15,price:3000,hp:50,armor:40,dmg:1,
   desc:'左键把手雷扔到准星位置，1.6 秒后大范围爆炸，范围内全清。'},
  {id:'stinger',name:'蜂医',tag:'支援 · 医疗无人机',art:'assets/operators/field-stinger.webp',
   skill:'医疗无人机',key:'Q',cd:15,price:3500,hp:30,armor:15,dmg:.95,
   desc:'左键放出医疗无人机，在你所在位置持续回血修甲 5 秒。'}
 ];
 const ownedKey='exec-toy-operators-v1';
 let owned=new Set(['vyron']);
 try{const o=JSON.parse(localStorage.getItem(ownedKey));if(Array.isArray(o))for(const id of o)if(OPS.some(x=>x.id===id))owned.add(id);}catch{}
 const saveOwned=()=>{try{localStorage.setItem(ownedKey,JSON.stringify([...owned]));}catch{}};
 const isOwned=id=>owned.has(id);
 let cur=OPS.find(x=>owned.has(x.id))||OPS[0], aiming=false, cd=0, fx=[], lastRun=null, applied=false, last=performance.now();
 let audio=null;

 /* ---------- 大厅：替换干员选择 ---------- */
 const grid=$('character-grid');
 if(grid){grid.style.display='none';}
 const bar=document.createElement('div');
 bar.id='df-operators';
 bar.style.cssText='display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:8px;margin-top:8px';
 (grid&&grid.parentNode?grid.parentNode:document.body).insertBefore(bar,grid?grid.nextSibling:null);
 const BLANK='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
 function renderCards(){
  bar.innerHTML='';
  for(const op of OPS){
   const locked=!owned.has(op.id);
   const b=document.createElement('button');
   b.className='character-card'+(op.id===cur.id?' selected':'')+(locked?' locked':'');
   b.style.cssText='padding:0;overflow:hidden;text-align:left';
   b.innerHTML='<img data-src="'+op.art+'" src="'+BLANK+'" alt="" style="width:100%;height:86px;object-fit:cover;object-position:50% 22%">'+
    '<div style="padding:6px 8px"><b style="display:block;font-size:13px">'+op.name+'</b>'+
    '<small style="display:block;font-size:11px;opacity:.8">'+(locked?'🔒 ¥'+op.price:op.tag)+'</small></div>';
   const load=()=>{const i=b.querySelector('img');if(i.dataset.src){i.src=i.dataset.src;delete i.dataset.src;}};
   b.addEventListener('mouseenter',load,{once:true});
   b.addEventListener('focus',load,{once:true});
   b.onclick=()=>{
    if(locked){
     if(!g.campaign.spend(op.price)){g.notice('资金不足，无法解锁 '+op.name,3);return;}
     owned.add(op.id);saveOwned();g.notice('已解锁 '+op.name,3);
    }
    cur=op;renderCards();try{g.selectCharacter('basic');}catch(e){};hintLobby();
   };
   if(op.id===cur.id)load();
   bar.appendChild(b);
  }
 }
 function unlockAll(){for(const op of OPS)owned.add(op.id);saveOwned();renderCards();}
 function hintLobby(){
  const box=document.querySelector('.loot-risk');
  if(box)box.textContent=cur.name+'：'+cur.desc;
 }
 renderCards();hintLobby();

 /* ---------- 界面元素 ---------- */
 const layer=document.createElement('div');
 layer.id='df-layer';
 layer.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:60';
 document.body.appendChild(layer);

 const reticle=document.createElement('div');
 reticle.style.cssText='position:fixed;display:none;width:66px;height:66px;margin:-33px 0 0 -33px;border:2px dashed #ff6a5a;border-radius:50%;pointer-events:none;transition:border-color .12s';
 reticle.innerHTML='<span style="position:absolute;left:50%;top:100%;transform:translate(-50%,6px);font:12px Microsoft YaHei;color:#ffd0c8;white-space:nowrap">左键投出 · 右键取消</span>';
 layer.appendChild(reticle);

 const btn=document.createElement('button');
 btn.id='df-skill';
 btn.style.cssText='margin-left:6px';
 const actions=document.querySelector('.hud-actions');
 if(actions)actions.insertBefore(btn,actions.firstChild);

 const chip=document.createElement('div');
 chip.style.cssText='position:fixed;left:50%;bottom:46px;transform:translateX(-50%);font:12px Microsoft YaHei;color:#ffd9d2;background:rgba(10,14,18,.62);border:1px solid rgba(255,120,100,.35);border-radius:999px;padding:3px 12px;display:none;pointer-events:none;z-index:61';
 layer.appendChild(chip);

 function beep(freq,dur,vol,type){
  try{
   audio=audio||new (window.AudioContext||window.webkitAudioContext)();
   if(audio.state==='suspended')audio.resume();
   const o=audio.createOscillator(),gn=audio.createGain();
   o.type=type||'square';o.frequency.value=freq;gn.gain.value=vol||.05;
   o.connect(gn);gn.connect(audio.destination);
   const t=audio.currentTime;o.start(t);gn.gain.setValueAtTime(vol||.05,t);
   gn.gain.exponentialRampToValueAtTime(.001,t+dur);o.stop(t+dur+.02);
  }catch(e){}
 }
 function notice(t){try{g.notice(t);}catch(e){}}
 function rect(){return canvas.getBoundingClientRect();}
 function toCss(p){const r=rect(),sx=r.width/S.w,sy=r.height/S.h;const q=C.toScreen(p,g.camera());return {x:r.left+q.x*sx,y:r.top+q.y*sy};}
 function worldFromAim(){return C.toWorld(S.aim,g.camera());}
 function playing(){return S.mode==='playing'&&!g.campaign.busy();}
 function enemyUnderAim(){const hit=C.trace(S.scene,S.enemies,worldFromAim());return hit&&(hit.type==='head'||hit.type==='body')&&hit.enemy&&!hit.enemy.dead?hit.enemy:null;}
 function kill(e){try{g.combat.damageEnemy(e,1,'head','df');}catch(err){}}
 function hit(e){try{g.combat.damageEnemy(e,1,'body','df');}catch(err){}}

 /* ---------- 技能 ---------- */
 function setAim(on){
  aiming=on;
  reticle.style.display=on?'block':'none';
  if(on){chip.style.display='block';chip.textContent=cur.skill+' · 左键投出 / 右键取消';}
  else chip.style.display=cd>0?'block':'none';
 }
 function arm(){
  if(!playing()){notice('现在不能使用技能。');return;}
  if(cd>0){notice(cur.skill+'冷却中 '+Math.ceil(cd)+' 秒');return;}
  if(aiming){setAim(false);return;}
  if(S.phone||S.duck)return;
  setAim(true);
 }
 function throwIt(){
  if(!aiming)return;
  const p=worldFromAim(), foe=enemyUnderAim();
  setAim(false);cd=cur.cd;
  if(cur.id==='vyron'){
   fx.push({kind:'bomb',t:2,next:.6,enemy:foe,x:p.x,y:p.y});
   beep(foe?900:520,.06,.05);
   notice(foe?'磁吸炸弹已贴在目标身上 · 2 秒后起爆':'磁吸炸弹已贴地 · 2 秒后起爆');
  }else if(cur.id==='uluru'){
   fx.push({kind:'fire',t:3.15,x:p.x,y:p.y,tick:1.05});
   beep(260,.18,.06,'sawtooth');
   notice('燃烧弹已投出 · 三段火墙覆盖目标点');
  }else if(cur.id==='luna'){
   fx.push({kind:'zap',t:2.3,x:p.x,y:p.y,tick:1.15});
   beep(1400,.12,.05,'sawtooth');beep(1000,.12,.04,'sawtooth');
   notice('电箭已射出 · 命中点两段放电');
  }else if(cur.id==='stinger'){
   fx.push({kind:'heal',t:5,x:S.x||0,y:S.y||0});
   beep(760,.2,.04,'sine');
   notice('医疗无人机已放出 · 持续回血 5 秒');
  }else{
   fx.push({kind:'grenade',t:1.6,x:p.x,y:p.y});
   beep(420,.06,.05);
   notice('高爆手雷已投出 · 1.6 秒后爆炸');
  }
 }

 /* ---------- 干员加成 ---------- */
 function applyBonus(){
  const run=g.campaign.run;
  if(!run){lastRun=null;applied=false;return;}
  if(run.id===lastRun&&applied)return;
  lastRun=run.id;applied=true;
  const st=BridgeCampaignModel.stats(g.campaign.profile);
  S.maxHp=st.maxHp+cur.hp;S.hp=S.maxHp;
  S.maxArmor=st.maxArmor+cur.armor;S.armor=S.maxArmor;
  S.damageMultiplier=(S.damageMultiplier||1)*cur.dmg;
  notice(cur.name+' 出战 · 生命 '+Math.round(S.maxHp)+' / 护甲 '+Math.round(S.maxArmor)+' / 技能 '+cur.skill);
 }

 /* ---------- 事件 ---------- */
 btn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();arm();});
 window.addEventListener('keydown',e=>{
  if(e.code!=='KeyQ'||e.repeat||S.mode!=='playing')return;
  e.preventDefault();arm();
 },true);
 window.addEventListener('keydown',e=>{if(e.code==='Escape'&&aiming)setAim(false);},true);
 window.addEventListener('mousedown',e=>{
  if(!aiming)return;
  e.preventDefault();e.stopPropagation();
  if(e.button===0)throwIt();else if(e.button===2){setAim(false);notice('已取消投掷');}
 },true);
 window.addEventListener('mouseup',e=>{if(aiming&&e.button===2)e.stopPropagation();},true);

 /* ---------- 特效循环 ---------- */
 function zoneEl(color,size,text){
  const d=document.createElement('div');
  d.style.cssText='position:fixed;border-radius:50%;pointer-events:none;display:flex;align-items:center;justify-content:center;'+
   'width:'+size+'px;height:'+size+'px;margin:'+(-size/2)+'px 0 0 '+(-size/2)+'px;background:'+color+';box-shadow:0 0 24px '+color+';'+
   'font:11px Microsoft YaHei;color:#fff8ee;text-shadow:0 0 6px #000';
  d.textContent=text||'';
  layer.appendChild(d);return d;
 }
 function frame(now){
  const dt=Math.min((now-last)/1000,.1);last=now;
  if(cd>0)cd=Math.max(0,cd-dt);
  if(S.mode!=='playing'){
   aiming=false;reticle.style.display='none';chip.style.display='none';
   for(const f of fx)if(f.el)f.el.remove();
   fx.length=0;
   requestAnimationFrame(frame);return;
  }
  applyBonus();
  btn.textContent=cur.key+' '+cur.skill+(cd>0?' '+Math.ceil(cd)+'s':'');
  btn.title=cur.desc;
  if(aiming){
   reticle.style.left=S.aim.x*(rect().width/S.w)+'px';
   reticle.style.top=S.aim.y*(rect().height/S.h)+'px';
   const lock=!!enemyUnderAim();
   reticle.style.borderColor=lock?'#7dffb0':'#ff6a5a';
  }else if(cd>0){chip.style.display='block';chip.textContent=cur.skill+'冷却 '+Math.ceil(cd)+' 秒';}
  else chip.style.display='none';

  for(let i=fx.length-1;i>=0;i--){
   const f=fx[i];f.t-=dt;
   const scr=toCss({x:f.x,y:f.y});
   if(f.kind==='bomb'){
    const pos=f.enemy&&!f.enemy.dead&&!f.enemy.escaped?{x:f.enemy.x,y:f.enemy.y-40}:{x:f.x,y:f.y};
    const s=toCss(pos);
    if(!f.el)f.el=zoneEl('rgba(255,90,60,.85)',16,'');
    f.el.style.left=s.x+'px';f.el.style.top=s.y+'px';
    if(f.t<=f.next){beep(1200,.05,.06);f.next=f.t-.4;}
    if(f.t<=0){
     if(f.enemy&&!f.enemy.dead&&!f.enemy.escaped)kill(f.enemy);
     try{g.combat.explode({x:f.enemy?f.enemy.x:f.x,y:f.enemy?f.enemy.y:f.y});}catch(e){}
     for(const e of S.enemies){if(e.dead||e.escaped||e===f.enemy)continue;
      if(Math.hypot(e.x-f.x,e.y-f.y)<120)kill(e);}
     beep(120,.3,.08,'sawtooth');
    }
   }else if(f.kind==='fire'){
    f.tick-=dt;
    if(!f.el)f.el=zoneEl('radial-gradient(circle,rgba(255,150,40,.75),rgba(220,60,20,.35))',190,'燃烧');
    f.el.style.left=scr.x+'px';f.el.style.top=scr.y+'px';
    f.el.style.opacity=f.t<1?f.t:1;
    if(f.tick<=0){f.tick=1.05;
     for(const e of S.enemies){if(e.dead||e.escaped)continue;
      if(Math.hypot(e.x-f.x,e.y-f.y)<130)kill(e);}
     beep(180,.08,.03,'sawtooth');
    }
   }else if(f.kind==='zap'){
    f.tick-=dt;
    if(!f.el)f.el=zoneEl('radial-gradient(circle,rgba(120,200,255,.7),rgba(40,110,255,.28))',160,'电');
    f.el.style.left=scr.x+'px';f.el.style.top=scr.y+'px';
    f.el.style.opacity=Math.max(0,f.t);
    if(f.tick<=0){f.tick=1.15;
     for(const e of S.enemies){if(e.dead||e.escaped)continue;
      if(Math.hypot(e.x-f.x,e.y-f.y)<115)kill(e);}
     beep(1500,.05,.05,'sawtooth');
    }
   }else if(f.kind==='grenade'){
    if(!f.el)f.el=zoneEl('rgba(255,190,90,.9)',14,'');
    f.el.style.left=scr.x+'px';f.el.style.top=scr.y+'px';
    const k=Math.max(0,1-f.t/1.6);
    f.el.style.transform='scale('+(1+k*.6)+')';
    if(f.t<=0){
     try{g.combat.explode({x:f.x,y:f.y});}catch(e){}
     for(const e of S.enemies){if(e.dead||e.escaped)continue;
      if(Math.hypot(e.x-f.x,e.y-f.y)<165)kill(e);}
     beep(90,.4,.1,'sawtooth');
    }
   }else if(f.kind==='heal'){
    if(!f.el)f.el=zoneEl('radial-gradient(circle,rgba(120,255,180,.55),rgba(40,200,120,.2))',150,'治疗');
    f.el.style.left=(rect().left+rect().width*.5)+'px';
    f.el.style.top=(rect().top+rect().height*.62)+'px';
    f.el.style.opacity=Math.max(0,f.t);
    S.hp=Math.min(S.maxHp||100,(S.hp||0)+9*dt);
    S.armor=Math.min(S.maxArmor||75,(S.armor||0)+7*dt);
    if(f.t<=0)beep(900,.12,.04,'sine');
   }
   if(f.t<=0){if(f.el)f.el.remove();fx.splice(i,1);}
  }
  requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
 window.BridgeDF={operators:OPS,current:()=>cur,arm,unlockAll,
  isOwned:id=>owned.has(id),get owned(){return [...owned];},
  setOwned(arr){owned=new Set(arr.filter(x=>OPS.some(o=>o.id===x)));if(!owned.has(cur.id))cur=OPS.find(o=>owned.has(o.id))||OPS[0];saveOwned();renderCards();},
  state(){return{aiming,cd,fx:fx.length,op:cur.id};}};
})();