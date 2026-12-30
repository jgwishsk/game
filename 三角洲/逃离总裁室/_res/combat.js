(function(){
 const C=BridgeCore,F=BRIDGE_CONFIG,rand=(a,b)=>a+Math.random()*(b-a);
 function barrierGeometry(w,h){return {outer:{x:w*.19,y:h*.5,w:w*.62,h:h*.5},window:{x:w*.42,y:h*.53,w:w*.16,h:h*.2}};}
 const inRect=(p,r)=>p.x>=r.x&&p.y>=r.y&&p.x<=r.x+r.w&&p.y<=r.y+r.h;
 function barrierBlocks(p,w,h){const g=barrierGeometry(w,h);return inRect(p,g.outer)&&!inRect(p,g.window);}
 window.BridgeCombat=function(S,hooks){
  const {base,camera,notice,feedback,sound,finish}=hooks;
  const weapon=()=>{const w=F.weapons[S.weaponIndex],bonus=F.milestones.welfare;return {...w,reload:w.reload*(S.reloadFactor||1)*(S.welfareActive?bonus.reload:1),interval:w.interval*(S.welfareActive?bonus.interval:1)};};
  function init(){Object.assign(S,{hp:100,rewardWeapon:null,damageMultiplier:1,duck:false,duckBlend:0,weaponIndex:0,credits:0,damageFlash:0,damageDirection:0,damageGrace:0,lastDamageAt:-100,lastAttacker:'',lastAttackRoute:'',streak:0,bestStreak:0,chainLeft:0,ribbon:null,popups:[],killFeed:[],upgradePrompt:-1,barrier:null,targeting:false,missile:null,missileCD:0,barrierCD:0,explosions:[],tracers:[],skillKills:0,resultReason:'time'});S.ammo=weapon().mag;}
  function attach(e){e.hp=F.enemy.hp;e.skin=e.id%2?'vyron':'uluru';e.brain='patrol';e.alert=0;e.reaction=rand(...F.enemy.reaction);e.aimLeft=F.enemy.aim;e.fireFlash=0;e.shotGap=F.enemy.fireGap;e.originalRoute=e.route;window.BridgeOperators?.ensure(e.skin);return e;}
  function canAttack(e){if(e.dead||e.escaped||e.hp<=0)return false;const a=BridgeOperators.anchors(e),screen=C.toScreen(a.eye,base());return screen.x>0&&screen.x<S.w&&screen.y>0&&screen.y<S.h&&!C.blocked(S.scene,e,a.eye)&&!C.blocked(S.scene,e,a.muzzle);}
  function retreat(e){if(e.brain==='retreat')return;e.brain='retreat';const passed=e.route.points.slice(0,e.index).reverse().map(p=>[p[0],p[1],p[2],0]);e.route={name:'撤回掩体',speed:e.speed,points:[[e.x,e.y,e.h],...passed]};e.index=1;e.wait=0;e.panic=0;e.speed*=F.enemy.retreatSpeed;}
  function alarm(p){for(const e of S.enemies)if(!e.dead&&e.tactic!=='runner'&&Math.hypot(e.x-p.x,e.y-p.y)<380){e.alert=Math.max(e.alert,.65);if(e.brain==='patrol')e.reaction=Math.max(1.8,e.reaction-.3);}}
  function enemyFire(e,roll=Math.random()){
   if(S.mode!=='playing'||e.casting||e.releasePose||!canAttack(e))return {type:'blocked'};const from=BridgeOperators.anchors(e).muzzle,screen=C.toScreen(from,camera());e.fireFlash=.16;e.fired=(e.fired||0)+1;sound.play('enemyShot',C.clamp(screen.x/S.w*2-1,-1,1));
   let result='miss';const accurate=roll<(e.accuracy??F.enemy.accuracy);
   if(S.duck&&S.duckBlend>=.95)result='duck';
   else if(S.barrier&&barrierBlocks(screen,S.w,S.h)){S.barrier.hp-=F.enemy.coverDamage;S.barrier.flash=.25;result='barrier';if(S.barrier.hp<=0){S.barrier=null;notice('速凝掩体已被击碎！',2.5);sound.play('cover');}}
   else if(accurate&&!EnemySkills.silenced()&&S.damageGrace<=0){const raw=EnemySkills.bullet(e.damage??F.enemy.damage),absorbed=Math.min(S.armor||0,raw*.65);S.armor=Math.max(0,(S.armor||0)-absorbed);S.hp=Math.max(0,S.hp-(raw-absorbed));S.damageGrace=F.player.damageGrace;S.lastDamageAt=S.elapsed;S.lastAttacker=e.label||'敌人';S.lastAttackRoute=e.originalRoute.name;S.damageFlash=.65;S.damageDirection=screen.x<S.w*.4?-1:screen.x>S.w*.6?1:0;result='player';sound.play('hurt');if(S.hp<=35||S.phone||S.lootOpen||S.itemAction)notice(S.hp<=35?'生命危险！点按空格躲进掩体脱战回血，H 使用医疗包。':'正在被攻击！按 1 返回战斗，点按空格掩护！',3);}
   S.tracers.push({from:{...from},life:.24,type:result,toX:S.w*(result==='miss'?rand(.08,.92):.5),toY:S.h*.88});if(S.hp<=0&&!EnemySkills.rescue()){S.resultReason='dead';S.hp=0;S.held=false;notice('你被击倒了，正在返回任务选择…',1.6);setTimeout(()=>{try{window.BridgeGame?.menu?.();}catch(_){finish();}},1400);}return{type:result};
  }
  function stepEnemy(e,dt){if(S.mode!=='playing')return;e.fireFlash=Math.max(0,(e.fireFlash||0)-dt);e.shotGap=Math.max(0,(e.shotGap||0)-dt);if(e.dead||e.brain==='retreat'){C.advance(e,dt);return;}
   if(e.casting||e.releasePose){e.moving=false;e.flash=Math.max(0,e.flash-dt);return;}
   const visible=canAttack(e),hidden=S.duck&&S.duckBlend>=.95;
   const tactic=F.tactics[e.tactic]||F.tactics.peek;
   if(e.brain==='aim'){e.moving=false;e.flash=Math.max(0,e.flash-dt);if(!visible){e.brain='patrol';e.alert=0;return;}
    if(e.shotGap>0){e.aimLeft=e.aimDuration??F.enemy.aim;return;}
    e.aimLeft-=dt;if(e.aimLeft<=0){enemyFire(e);if(S.mode!=='playing')return;e.shotGap=tactic.gap;e.aimLeft=e.aimDuration??F.enemy.aim;
     if(e.tactic==='hold')return;
     if((e.shotsLeft??1)>1)e.shotsLeft--;
     else if(e.tactic==='flank'){e.brain='patrol';e.alert=0;e.relocateLeft=tactic.shift;e.shotsLeft=tactic.burst;}
     else retreat(e);
    }return;
   }
   if(visible)e.enteredSight=true;const speed=e.speed;if(!e.enteredSight)e.speed*=e.approachBoost||1;C.advance(e,dt);e.speed=speed;
   if(e.tactic==='runner')return;
   if(e.relocateLeft>0){e.relocateLeft=Math.max(0,e.relocateLeft-dt);return;}
   if(visible&&!hidden){e.alert+=dt;if(e.alert>=e.reaction){e.brain='aim';e.aimLeft=e.aimDuration??F.enemy.aim;}}else e.alert=Math.max(0,e.alert-dt*.6);
  }
  function damageEnemy(e,damage,zone='body',source='gun'){if(e.dead||e.escaped)return 0;if(!e.maxHp)e.maxHp=e.hp||100;const tier=weapon().tier||'rifle';let dealt;
   if(tier==='sniper')dealt=e.maxHp;
   else if(tier==='pistol')dealt=zone==='head'?Math.ceil(e.maxHp/3):Math.ceil(e.maxHp/5);
   else dealt=zone==='head'?e.maxHp:Math.ceil(e.maxHp/2);
   const absorbed=zone==='head'?0:Math.min(e.armor||0,Math.ceil(e.maxHp*.08));e.armor=Math.max(0,(e.armor||0)-absorbed);dealt=Math.max(0,dealt-absorbed);e.hp=Math.max(0,e.hp-dealt);e.flash=.18;
   if(source==='gun'){S.hits++;S.combo++;S.hitMark=.28;S.hitType=zone;sound.play(zone==='head'?'head':'hit');}
   S.popups.push({x:e.x,y:e.y-e.h*.75,text:(zone==='head'?'爆头 ':'')+Math.round(dealt)+(absorbed>0?' / 破甲 '+Math.round(absorbed):''),head:zone==='head',life:1});
   if(e.hp<=0){e.dead=.001;S.kills++;const _heal=Math.min(15,(S.maxHp||S.hp||100)-S.hp);if(_heal>0)S.hp+=_heal;hooks.onKill?.(e);if(source==='missile')S.skillKills++;if(zone==='head')S.heads++;const reward=F.rewards;S.streak=S.chainLeft>0?S.streak+1:1;S.chainLeft=reward.chainWindow;S.bestStreak=Math.max(S.bestStreak,S.streak);const bonus=Math.min(reward.chainCap,(S.streak-1)*reward.chainBonus),credit=100+(zone==='head'?75:0)+bonus,points=credit+(source==='gun'?Math.min(50,(S.combo-1)*10):0);S.score+=points;S.credits+=credit;
    S.killFeed.unshift({text:(zone==='head'?'爆头 · ':'击倒 · ')+(e.label||'敌人')+(_heal>0?' · 生命 +'+Math.round(_heal):''),life:5});S.killFeed=S.killFeed.slice(0,3);
    if(S.streak>=2){S.ribbon={title:S.streak+' 连杀',sub:'连杀奖励 +'+bonus+' 战斗积分',life:2.3};sound.play('chain');}
    if(S.kills%reward.rallyEvery===0){const healed=Math.min(reward.rallyHeal,S.maxHp-S.hp);S.hp+=healed;S.credits+=reward.rallyCredits;S.cooldown=Math.min(S.cooldown,.35);S.ribbon={title:S.kills+' 杀达成 · 战斗补给',sub:'生命 +'+Math.round(healed)+' · 积分 +'+reward.rallyCredits,life:3.2};sound.play('reward');}
    feedback(`${source==='missile'?'巡飞弹击倒':zone==='head'?'爆头击倒':'确认击倒'} · +${credit} 战斗积分`,zone);
    Jiahao.kill(zone,source);hooks.afterKill?.(e);return 1;
   }
   if(source==='gun'){S.score+=25;feedback(`命中 ${Math.round(damage)}${absorbed>0?' · 护甲吸收 '+Math.round(absorbed):''} · 剩余 ${Math.ceil(e.hp)} HP`,zone);}return 0;
  }
  function upgrade(){return window.OfficeArmory?.show();}
  function hasSkill(id){return F.characters.find(c=>c.id===S.character)?.skills.includes(id);}
  function toggleMissile(){if(S.mode!=='playing'||hooks.busy?.()||!hasSkill('missile'))return false;if(S.targeting){S.targeting=false;return true;}if(S.missileCD>0||S.missile||S.duck)return false;hooks.closePhone();S.scope=false;S.targeting=true;notice('巡飞弹：左键指定目标发射，Q / 右键取消。',3);return true;}
  function launch(target){if(!S.targeting||S.mode!=='playing'||hooks.busy?.())return false;const aimScreen=C.toScreen(target,camera());if(S.duck||(S.barrier&&barrierBlocks(aimScreen,S.w,S.h))){feedback('发射方向被近处掩体挡住','cover');return false;}const origin=C.toWorld({x:S.w*.50,y:S.h*(S.barrier?.64:.84)},base());S.missile={origin,target:{...target},control:{x:(origin.x+target.x)/2,y:Math.min(origin.y,target.y)-90},pos:{...origin},age:0,trail:[{...origin}]};S.targeting=false;S.missileCD=F.skills.missile.cooldown*(S.skillFactor??1);sound.play('launch');return true;}
  function deploy(){if(S.mode!=='playing'||hooks.busy?.()||!hasSkill('barrier')||S.barrierCD>0)return false;S.targeting=false;S.scope=false;S.barrier={hp:F.skills.barrier.hp,ttl:F.skills.barrier.duration,flash:0};S.barrierCD=F.skills.barrier.cooldown*(S.skillFactor??1);notice('速凝掩体已部署 · 通过中央射击窗口开火',3);sound.play('deploy');return true;}
  function explode(p){S.explosions.push({x:p.x,y:p.y,life:.65,r:F.skills.missile.radius});sound.play('explosion');let kills=0;for(const e of S.enemies){if(e.dead||e.escaped)continue;const anchors=[BridgeOperators.anchors(e).eye,{x:e.x,y:e.y-e.h*.57},{x:e.x,y:e.y-e.h*.3}];const reachable=anchors.filter(q=>!C.segmentHit(p,q,C.masks(S.scene,e)));if(!reachable.length)continue;const distance=Math.min(...reachable.map(q=>Math.hypot(p.x-q.x,p.y-q.y)));if(distance>F.skills.missile.radius)continue;kills+=damageEnemy(e,F.skills.missile.damage*(1-.45*distance/F.skills.missile.radius),'body','missile');}feedback(kills?`巡飞弹 · 击倒 ${kills} 人`:'爆炸 · 掩体会阻挡伤害','body');alarm(p);}
  function tick(dt){S.duckBlend=C.clamp(S.duckBlend+(S.duck?1:-1)*dt/F.player.duckTime,0,1);S.damageFlash=Math.max(0,S.damageFlash-dt);S.damageGrace=Math.max(0,S.damageGrace-dt);S.chainLeft=Math.max(0,S.chainLeft-dt);S.popups.forEach(p=>p.life-=dt);S.popups=S.popups.filter(p=>p.life>0);S.killFeed.forEach(p=>p.life-=dt);S.killFeed=S.killFeed.filter(p=>p.life>0);if(S.ribbon&&!Jiahao.banner){S.ribbon.life-=dt;if(S.ribbon.life<=0)S.ribbon=null;}
   if(S.duckBlend>=.95&&S.elapsed-S.lastDamageAt>=EnemySkills.regen()&&S.hp>0&&S.hp<S.maxHp*F.player.regenCap)S.hp=Math.min(S.maxHp*F.player.regenCap,S.hp+F.player.regenRate*dt);
   S.missileCD=Math.max(0,S.missileCD-dt);S.barrierCD=Math.max(0,S.barrierCD-dt);if(S.barrier){S.barrier.ttl-=dt;S.barrier.flash=Math.max(0,S.barrier.flash-dt);if(S.barrier.ttl<=0)S.barrier=null;}
   S.tracers.forEach(t=>t.life-=dt);S.tracers=S.tracers.filter(t=>t.life>0);S.explosions.forEach(t=>t.life-=dt);S.explosions=S.explosions.filter(t=>t.life>0);
   const m=S.missile;if(m){m.age+=dt;const t=C.clamp(m.age/F.skills.missile.flight,0,1),u=1-t,next={x:u*u*m.origin.x+2*u*t*m.control.x+t*t*m.target.x,y:u*u*m.origin.y+2*u*t*m.control.y+t*t*m.target.y};const hit=C.segmentHit(m.pos,next,S.scene.covers);if(hit){const len=Math.hypot(next.x-m.pos.x,next.y-m.pos.y)||1,p={x:hit.x-(next.x-m.pos.x)/len*.8,y:hit.y-(next.y-m.pos.y)/len*.8};explode(p);S.missile=null;}else{m.pos=next;m.trail.push(next);if(t>=1){explode(next);S.missile=null;}}}
  }
  function drawWorld(c,cam){if(S.missile){c.strokeStyle='#ffe9a6';c.lineWidth=2/cam.scale;c.beginPath();S.missile.trail.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.stroke();const p=S.missile.pos;c.fillStyle='#fff4c5';c.beginPath();c.arc(p.x,p.y,4,0,6.29);c.fill();}
   for(const b of S.explosions){const t=1-b.life/.65;c.globalAlpha=1-t;const g=c.createRadialGradient(b.x,b.y,0,b.x,b.y,Math.max(1,b.r*t));g.addColorStop(0,'#fffbd2');g.addColorStop(.25,'#ffc268');g.addColorStop(.8,'#b3592d77');g.addColorStop(1,'#80442a00');c.fillStyle=g;c.beginPath();c.arc(b.x,b.y,Math.max(1,b.r*t),0,6.29);c.fill();c.globalAlpha=1;}
   for(const e of S.enemies)if(!e.casting&&e.brain==='aim'&&canAttack(e)&&!e.dead){const a=BridgeOperators.anchors(e).eye;c.strokeStyle='#ffc475';c.lineWidth=1.5/cam.scale;c.beginPath();c.arc(a.x,a.y-e.h*.15,6/cam.scale,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-e.aimLeft/(e.aimDuration??F.enemy.aim)));c.stroke();}
  }
  function drawScreen(c,cam){for(const t of S.tracers){const p=C.toScreen(t.from,cam);c.globalAlpha=t.life/.24;c.strokeStyle=t.type==='player'?'#ff9c77':'#f9db9a';c.lineWidth=1.5;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(t.toX,t.toY);c.stroke();c.globalAlpha=1;}
   c.save();c.textAlign='center';c.shadowColor='#091717';c.shadowBlur=5;
   for(const n of S.popups){const p=C.toScreen(n,cam);c.globalAlpha=Math.min(1,n.life*2);c.fillStyle=n.head?'#ffe193':'#fff8e9';c.font='bold 16px Microsoft YaHei';c.fillText(n.text,p.x,p.y-(1-n.life)*35);}c.globalAlpha=1;
   if(S.ribbon&&!S.portrait&&!Jiahao.banner){const y=S.touch?S.h-82:S.h<450?S.h*.29:S.h*.23;if(!S.touch){c.fillStyle='#0c2424e8';c.fillRect(S.w/2-128,y-24,256,66);}else{c.shadowColor='#000';c.shadowBlur=4;}c.fillStyle='#ffda8d';c.font='bold '+(S.touch?14:23)+'px Microsoft YaHei';c.fillText(S.ribbon.title,S.w/2,y+3);c.font=(S.touch?10:12)+'px Microsoft YaHei';c.fillStyle='#e9f4db';c.fillText(S.ribbon.sub,S.w/2,y+(S.touch?19:27));c.shadowBlur=0;}
   if(S.h>500){c.textAlign='right';c.font='12px Microsoft YaHei';S.killFeed.forEach((n,i)=>{c.globalAlpha=Math.min(1,n.life);c.fillStyle='#f7db9f';c.fillText(n.text,S.w-34,S.h-(S.touch?134:193)-i*21);});}c.restore();
   if(S.barrier){const g=barrierGeometry(S.w,S.h),r=g.outer,q=g.window;c.save();c.beginPath();c.rect(r.x,r.y,r.w,r.h);c.rect(q.x,q.y,q.w,q.h);c.clip('evenodd');const grad=c.createLinearGradient(0,r.y,0,S.h);grad.addColorStop(0,S.barrier.flash?'#a1a397':'#707e75');grad.addColorStop(1,'#283b38');c.fillStyle=grad;c.fillRect(r.x,r.y,r.w,r.h);c.strokeStyle='#16272488';c.lineWidth=2;for(let y=r.y+22;y<S.h;y+=48){c.beginPath();c.moveTo(r.x,y);c.lineTo(r.x+r.w,y);c.stroke();}c.restore();c.strokeStyle='#acba9f';c.lineWidth=3;c.strokeRect(q.x,q.y,q.w,q.h);c.fillStyle='#e5e9d5';c.font='13px sans-serif';c.fillText(`速凝掩体 ${Math.ceil(S.barrier.hp)} / ${F.skills.barrier.hp} · ${Math.ceil(S.barrier.ttl)}s`,r.x+18,r.y+23);}
   if(S.duckBlend>0){const y=S.h*(1-.77*S.duckBlend),g=c.createLinearGradient(0,y,0,S.h);g.addColorStop(0,'#67716a');g.addColorStop(.12,'#3b4843');g.addColorStop(1,'#182927');c.fillStyle=g;c.fillRect(0,y,S.w,S.h-y);c.fillStyle='#c9d4c4';c.font='16px sans-serif';c.textAlign='center';c.fillText(S.duckBlend>=.95?(S.touch?'掩护已生效 · 点「探头」恢复射击':'掩护已生效 · 再按空格收起'):'正在躲回掩体…',S.w/2,y+48);if(S.hp<S.maxHp*F.player.regenCap){c.fillStyle='#b5f3bf';c.font='13px sans-serif';const left=Math.max(0,Math.ceil(EnemySkills.regen()-(S.elapsed-S.lastDamageAt)));c.fillText(left?'脱战恢复 '+left+'s · '+(S.touch?'更多 → 医疗包':'H 使用医疗包'):'正在恢复生命 · 医疗包可补满',S.w/2,y+72);}c.textAlign='left';}
   if(S.targeting){c.strokeStyle='#a8ffd6';c.lineWidth=2;c.beginPath();c.arc(S.aim.x,S.aim.y,22,0,6.29);c.stroke();c.font='14px sans-serif';c.fillStyle='#c6ffe4';c.fillText('巡飞弹锁定点',C.clamp(S.aim.x+30,10,S.w-130),C.clamp(S.aim.y,30,S.h-30));}
  }
  return {init,attach,weapon,canAttack,stepEnemy,enemyFire,damageEnemy,alarm,upgrade,toggleMissile,launch,deploy,explode,tick,drawWorld,drawScreen,barrierBlocks,barrierGeometry};
 };
})();
