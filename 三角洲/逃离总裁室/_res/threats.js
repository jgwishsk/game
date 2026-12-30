(()=>{
 'use strict';
 const g=BridgeGame,S=g.state,C=BridgeCore,clamp=C.clamp;
 const kit={
  magnet:{actor:'vyron',name:'威龙',title:'磁吸炸弹',wind:1.05,flight:.94,fuse:1.1,damage:25,color:'#ff8254',count:1,period:0},
  fire:{actor:'uluru',name:'乌鲁鲁',title:'燃烧弹',wind:1.14,flight:1.18,fuse:.16,damage:8,color:'#ffb24f',count:3,period:1.05},
  shock:{actor:'luna',name:'露娜',title:'电击箭',wind:1.08,flight:.52,fuse:.82,damage:11,color:'#65deff',count:2,period:1.15},
  drone:{actor:'uluru',name:'乌鲁鲁',title:'巡飞弹',wind:1.48,flight:1.42,fuse:.29,damage:28,color:'#ff9651',count:1,period:0}
 };
 let active=null,report=null,stats={},level=0,aid=0,next=0,emergency=true,sequence=0;
 const attempts=new Map();
 const ready=()=>S.mode==='playing'&&g.campaign.run&&!g.campaign.run.settled;
 const hidden=()=>S.duck&&S.duckBlend>=.9;
 function start(){
  const r=g.campaign.run;
  active=report=null;level=r.challengeLevel/8;aid=level?0:Math.min(attempts.get(r.index)||0,2);
  emergency=!level;sequence=0;next=3.4+aid;
  stats={casts:0,interrupted:0,launched:0,blocked:0,intercepts:0,dodged:0,damage:0,gun:0,rescues:0,aid,types:{}};
  if(aid)g.notice('再战支援 · 技能预警延长，掩护回血加快',3);
 }
 function end(reason){
  const r=g.campaign.run;
  if(!level&&r){
   if(reason==='dead')attempts.set(r.index,aid+1);
   if(reason==='extracted')attempts.delete(r.index);
  }
  if(active)delete active.caster.casting;
  active=null;report=null;document.body.classList.remove('threat-now');
 }
 function rescue(){
  if(S.hp>0||!emergency||!ready())return false;
  emergency=false;stats.rescues++;S.hp=Math.ceil(S.maxHp*.16);S.damageGrace=3.75;
  S.damageFlash=.24;S.lastDamageAt=S.elapsed-1.75;next=Math.max(next,S.elapsed+8);
  g.sound.play('reward');g.notice('紧急止血 · 本局仅一次！'+(S.touch?'点掩护后回血':'点按空格掩护回血'),4.2);
  return true;
 }
 function bullet(n){const raw=n*(1-aid*.09);stats.gun+=raw;return raw;}
 function regen(){return (S.hp<=S.maxHp*.35&&!level?3.05:5)-aid*.44;}
 function silenced(){return active&&!active.done&&active.launched&&active.impact-active.time<.48&&active.time<active.impact+.47;}
 function resume(){
  // Returning from a panel must not turn a warning into an unavoidable hit.
  const a=active;
  if(!a||a.done||a.resumePad)return;
  const left=a.impact+a.pulse*a.period-a.time;
  if(left<.78){a.impact+=.78-left;a.resumePad=true;}
 }
 function arm(e,key){
  e.payload=key;
  e.skillAt=S.elapsed+.3;
  e.skillUses=0;
 }
 function project(e,cam){
  const pos=C.toScreen(BridgeOperators.anchors(e).muzzle,cam);
  return {x:pos.x/S.w,y:pos.y/S.h};
 }
 function begin(e){
  const key=e.payload==='fire'&&(e.skillUses%2)?'drone':e.payload,kitEntry=kit[key];
  const wind=kitEntry.wind+.18*aid-.14*level+(S.touch?.27:0);
  const impact=wind+kitEntry.flight+kitEntry.fuse;
  const pos=project(e,g.base()),right=pos.x>.52||pos.x>.43&&sequence%2;
  const x=right?.706:.294,y=key==='shock'?.60:key==='magnet'?.646:.717;
  const a=active={...kitEntry,key,wind,impact,time:0,caster:e,x,y,side:right?1:-1,
   pulse:0,dealt:0,seed:(++sequence)*37,launched:false,done:false,block:false,loc:pos};
  document.body.classList.add('threat-now');e.casting=a;e.skillUses++;e.moving=false;e.fireFlash=0;e.aimLeft=e.aimDuration;e.shotGap=Math.max(.65,e.shotGap);
  e.skillAt=S.elapsed+14-2*level;
  stats.casts++;stats.types[key]=(stats.types[key]||0)+1;
  g.sound.play(key==='shock'?'charge':'pin',a.side*.5);
 }
 function outcome(a,msg,success,linger=1.05){
  a.done=true;a.doneAt=a.time;
  if(a.caster.casting===a)delete a.caster.casting;
  report={text:msg,success,until:S.elapsed+linger};
  next=S.elapsed+(a.launched?5.05:2.45)+aid*.62-1.35*level;
  if(S.hp<=S.maxHp*.38)next+=2.8;
 }
 function impact(a){
  a.pulse++;
  if(a.pulse===1)g.sound.play(a.key==='shock'?'arc':a.key==='fire'?'ignite':'explosion',a.side*.54);
  else if(a.key==='shock')g.sound.play('arc');
  if(hidden()||S.free?.god){a.covered=true;}
  else if(S.barrier){
   if(!a.block){
    S.barrier.hp-=a.key==='magnet'?55:a.key==='drone'?60:34;
    S.barrier.flash=.3;stats.blocked++;a.block=true;
    if(S.barrier.hp<=0)S.barrier=null;
    g.sound.play('cover');
   }
  } else if(!a.block&&S.damageGrace<=0){
   const raw=a.damage*(1+.26*level)*(1-aid*.09),guard=Math.min(S.armor||0,raw*.6);
   const health=Math.max(0,Math.min(S.hp,raw-guard));
   S.armor=Math.max(0,(S.armor||0)-guard);S.hp=Math.max(0,S.hp-health);
   stats.damage+=health;a.dealt+=health;
   S.damageFlash=.51;S.damageDirection=a.side;S.lastDamageAt=S.elapsed;
   S.damageGrace=a.count>1?.87:1.25;
   S.lastAttacker=a.name+' · '+a.title;S.lastAttackRoute=a.caster.originalRoute.name;
   g.sound.play('hurt');
   if(S.hp<=0){if(!rescue()){g.finish('dead');return;}a.saved=true;}
  }
  if(a.pulse>=a.count||a.block){
   if(a.covered&&!a.dealt)stats.dodged++;
   const msg=a.saved?'紧急止血 · 立即掩护回血':a.dealt?'损失 '+Math.ceil(a.dealt)+' 生命':a.block?'速凝掩体已拦截':a.covered?'已避开'+a.title:'未受伤害';
   outcome(a,msg,!a.dealt,1.05);
  }
 }
 function tick(dt){
  if(!ready())return;
  for(const e of S.enemies){
   if(e.releasePose&&S.elapsed>=e.poseUntil)delete e.releasePose;
  }
  if(report&&S.elapsed>=report.until){report=null;document.body.classList.remove('threat-now');}
  const a=active;
  if(a){
   a.time+=dt;
   if(a.done){if(a.time-a.doneAt>1.25)active=null;return;}
   if(!a.launched){
    const e=a.caster;
    if(e.dead||e.escaped||!S.enemies.includes(e)||!g.combat.canAttack(e)){
     stats.interrupted++;a.cancelled=true;outcome(a,e.dead?'击倒打断 · '+a.title:'已脱离锁定',true);return;
    }
    if(a.time>=a.wind){
     a.launched=true;stats.launched++;a.loc=project(e,g.camera());
     a.loc.x=clamp(a.loc.x,.035,.965);a.loc.y=clamp(a.loc.y,.1,.89);
     delete e.casting;e.releasePose={key:a.key,actor:a.actor};e.poseUntil=S.elapsed+.27;
     e.shotGap=Math.max(1.36,e.shotGap);e.aimLeft=e.aimDuration;
     g.sound.play(a.key==='shock'?'loose':'launch',a.side*.55);
    }
   }
   if(!a.landed&&a.time>=a.wind+a.flight){
    a.landed=true;g.sound.play(a.key==='magnet'?'latch':a.key==='shock'?'arc':'cover',a.side*.5);
   }
   if(a.key==='magnet'&&a.landed&&a.impact-a.time>.12&&(!a.blinked||a.time-a.blinked>.33)){
    a.blinked=a.time;g.sound.play('blip');
   }
   if(a.time>=a.impact+a.pulse*a.period)impact(a);
   return;
  }
  const r=g.campaign.run;
  if(S.elapsed<next||S.hp<=S.maxHp*.23||S.elapsed-S.lastDamageAt<1.18||S.duck||S.phone||g.campaign.busy()||r.extract!=null||S.basicExhausted)return;
  const visible=S.enemies.filter(e=>!e.dead&&!e.escaped&&e.brain!=='retreat'&&e.tactic!=='runner'&&g.combat.canAttack(e));
  const candidates=visible.filter(e=>e.payload&&e.skillAt<=S.elapsed).sort((a,b)=>a.skillUses-b.skillUses||a.skillAt-b.skillAt);
  let caster=candidates[0];
  if(!caster&&S.elapsed>=9&&S.elapsed>=next+1.4&&!visible.some(e=>e.payload)){
   caster=visible.find(e=>!e.incident&&!e.task&&!e.required&&['patrol','guard','elite'].includes(e.role));
   if(caster){
    const key=['magnet','shock','fire'][(sequence+r.index)%3];arm(caster,key);
    caster.skin='field-'+kit[key].actor;caster.specialist=true;caster.label=kit[key].name;window.BridgeOperators?.ensure(caster.skin);
   }
  }
  if(caster)begin(caster);
 }
 function point(a){
  const t=clamp((a.time-a.wind)/a.flight,0,1),arc=a.key==='shock'?.038:a.key==='drone'?.39:.296;
  const q=t*(.49+.51*t);
  return {x:S.w*(a.loc.x+(a.x-a.loc.x)*q), y:S.h*(a.loc.y+(a.y-a.loc.y)*q-4*arc*t*(1-t)),t};
 }
 function intercept(aim){
  const a=active;if(!a||a.done||!a.launched||a.key==='drone'||a.key==='fire'&&a.landed)return false;
  const p=point(a),radius=Math.max(S.touch?29:22,Math.min(S.w,S.h)*.047)*(.7+.3*p.t);
  if(p.t<.12||Math.hypot(aim.x-p.x,aim.y-p.y)>radius)return false;
  a.defused=p;stats.intercepts++;outcome(a,'击毁'+a.title+'  ·  嘉豪值 +8',true,1.35);
  S.hits++;S.hitMark=.24;S.hitType='body';S.score+=80;Jiahao.intercept();g.sound.play('snap',a.side*.5);return true;
 }
 function draw(ctx,cam){if(active||report)TacticalFX.render(ctx,S,cam,active,report,point);}
 window.EnemySkills={arm,start,tick,end,draw,intercept,rescue,resume,bullet,regen,silenced,get active(){return active;},get stats(){return stats;}};
})();
