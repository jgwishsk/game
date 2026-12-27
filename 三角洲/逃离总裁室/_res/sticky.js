(function(){
 'use strict';
 if(!window.BridgeGame||!window.BridgeCore)return;
 const g=BridgeGame,S=g.state,C=BridgeCore,$=id=>document.getElementById(id);
 const canvas=$('game');
 const COOLDOWN=9, FUSE=2.0, RADIUS=170;
 let aiming=false, bombs=[], cd=0, last=performance.now(), audio=null;
 const layer=document.createElement('div');
 layer.id='sticky-layer';
 layer.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:60';
 document.body.appendChild(layer);
 const reticle=document.createElement('div');
 reticle.style.cssText='position:fixed;display:none;width:64px;height:64px;margin:-32px 0 0 -32px;border:2px dashed #ff6a5a;border-radius:50%;box-shadow:0 0 12px rgba(255,90,80,.55) inset;pointer-events:none';
 reticle.innerHTML='<span style="position:absolute;left:50%;top:100%;transform:translate(-50%,6px);font:12px Microsoft YaHei;color:#ffd0c8;white-space:nowrap">左键投出 · 右键取消</span>';
 layer.appendChild(reticle);
 const btn=document.createElement('button');
 btn.id='sticky-button';
 btn.style.cssText='margin-left:6px';
 btn.textContent='C 磁吸炸弹';
 btn.title='磁吸炸弹：按 C 进入投掷，准星压住敌人左键贴上去，2 秒后爆炸';
 const actions=document.querySelector('.hud-actions');
 if(actions)actions.insertBefore(btn,actions.firstChild);
 const chip=document.createElement('div');
 chip.style.cssText='position:fixed;left:50%;bottom:46px;transform:translateX(-50%);font:12px Microsoft YaHei;color:#ffd9d2;background:rgba(10,14,18,.62);border:1px solid rgba(255,120,100,.35);border-radius:999px;padding:3px 12px;display:none;pointer-events:none;z-index:61';
 layer.appendChild(chip);

 function beep(freq,dur,vol){
  try{
   audio=audio||new (window.AudioContext||window.webkitAudioContext)();
   if(audio.state==='suspended')audio.resume();
   const o=audio.createOscillator(),gn=audio.createGain();
   o.type='square';o.frequency.value=freq;gn.gain.value=vol||.05;
   o.connect(gn);gn.connect(audio.destination);
   const t=audio.currentTime;o.start(t);gn.gain.setValueAtTime(vol||.05,t);
   gn.gain.exponentialRampToValueAtTime(.001,t+dur);o.stop(t+dur+.02);
  }catch(e){}
 }
 function anchorOf(e){
  try{const a=window.BridgeOperators&&BridgeOperators.anchors(e);if(a&&a.eye)return {x:a.eye.x,y:a.eye.y-18};}catch(err){}
  return {x:e.x,y:e.y-(e.h||60)*.72};
 }
 function playing(){return S.mode==='playing'&&!g.campaign.busy();}
 function setAim(on){
  aiming=on;
  reticle.style.display=on?'block':'none';
  if(on){chip.style.display='block';chip.textContent='磁吸炸弹 · 左键投出 / 压在敌人身上可直接吸附';}
  else{chip.style.display=cd>0?'block':'none';}
 }
 function arm(){
  if(!playing()||cd>0){if(cd>0)notify('磁吸炸弹冷却中 '+Math.ceil(cd)+'s');return;}
  if(aiming){setAim(false);return;}
  if(S.phone||S.targeting||S.duck)return;
  setAim(true);
 }
 function notify(text){try{g.notice(text);}catch(e){}}
 function throwAt(){
  if(!aiming)return;
  const p=C.toWorld(S.aim,g.camera());
  const hit=C.trace(S.scene,S.enemies,p);
  let target=null;
  if(hit&&(hit.type==='head'||hit.type==='body')&&hit.enemy&&!hit.enemy.dead)target=hit.enemy;
  const from={x:p.x,y:p.y};
  bombs.push({enemy:target,x:p.x,y:p.y,t:FUSE,next:.55,beeps:0});
  beep(target?880:520,.06,.05);
  setAim(false);
  notify(target?'磁吸炸弹已吸附目标 · 2 秒后起爆':'磁吸炸弹已贴地 · 2 秒后起爆');
  cd=COOLDOWN;
 }
 function explodeAt(b){
  const pos=b.enemy&&!b.enemy.dead&&!b.enemy.escaped?anchorOf(b.enemy):{x:b.x,y:b.y};
  if(b.enemy&&!b.enemy.dead&&!b.enemy.escaped){
   try{g.combat.damageEnemy(b.enemy,1,'head','sticky');}catch(e){}
  }
  try{g.combat.explode({x:pos.x,y:pos.y});}catch(e){}
  for(const e of S.enemies){
   if(e===b.enemy||e.dead||e.escaped)continue;
   if(Math.hypot(e.x-pos.x,e.y-pos.y)>RADIUS)continue;
   try{g.combat.damageEnemy(e,1,'head','sticky');}catch(err){}
  }
  beep(120,.35,.09);
 }
 btn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();arm();});
 window.addEventListener('keydown',e=>{
  if(e.code!=='KeyC'||e.repeat)return;
  if(S.mode!=='playing')return;
  e.preventDefault();
  arm();
 },true);
 window.addEventListener('mousedown',e=>{
  if(!aiming)return;
  e.preventDefault();e.stopPropagation();
  if(e.button===0)throwAt();
  else if(e.button===2){setAim(false);notify('已取消投掷');}
 },true);
 window.addEventListener('contextmenu',()=>{});
 window.addEventListener('keydown',e=>{
  if(e.code==='Escape'&&aiming){setAim(false);}
 },true);

 function frame(now){
  const dt=Math.min((now-last)/1000,.1);last=now;
  if(cd>0){cd=Math.max(0,cd-dt);}
  if(S.mode!=='playing'){
   aiming=false;reticle.style.display='none';chip.style.display='none';
   bombs.length=0;layer.querySelectorAll('.sticky-bomb').forEach(n=>n.remove());
   requestAnimationFrame(frame);return;
  }
  if(aiming){
   reticle.style.left=S.aim.x+'px';reticle.style.top=S.aim.y+'px';
   const over=C.trace(S.scene,S.enemies,C.toWorld(S.aim,g.camera()));
   const lock=!!(over&&(over.type==='head'||over.type==='body')&&over.enemy&&!over.enemy.dead);
   reticle.style.borderColor=lock?'#7dffb0':'#ff6a5a';
   reticle.style.boxShadow=lock?'0 0 16px rgba(120,255,170,.65) inset':'0 0 12px rgba(255,90,80,.55) inset';
  }else if(cd>0){
   chip.style.display='block';chip.textContent='磁吸炸弹冷却 '+Math.ceil(cd)+'s';
  }else{
   chip.style.display='none';
  }
  const cam=g.camera();
  for(let i=bombs.length-1;i>=0;i--){
   const b=bombs[i];
   b.t-=dt;
   const pos=b.enemy&&!b.enemy.dead&&!b.enemy.escaped?anchorOf(b.enemy):{x:b.x,y:b.y};
   const s=C.toScreen(pos,cam);
   let marker=b.el;
   if(!marker){
    marker=document.createElement('div');
    marker.className='sticky-bomb';
    marker.style.cssText='position:fixed;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffd9a8,#ff5a4a 60%,#8a1a12);box-shadow:0 0 10px rgba(255,90,70,.85);pointer-events:none';
    b.el=marker;layer.appendChild(marker);
   }
   marker.style.left=s.x+'px';marker.style.top=s.y+'px';
   marker.style.opacity=b.t<.5?(b.t/.5):1;
   if(b.t<=b.next){
    b.beeps++;beep(b.beeps%2?1180:1480,.05,.06);
    b.next=b.t-0.42+b.beeps*0.06;
   }
   if(b.t<=0){if(b.el)b.el.remove();bombs.splice(i,1);explodeAt(b);}
  }
  requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
 window.BridgeSticky={arm,state(){return{aiming,cd,bombs:bombs.length};}};
})();