(()=>{
 'use strict';
 const $=id=>document.getElementById(id),g=BridgeGame,S=g.state,c=g.campaign,C=BridgeCore,L=BRIDGE_LOOT;
 const fmt=v=>v.toLocaleString('zh-CN');
 const cards={
  magnet:['磁吸威龙','投出磁吸炸弹，红灯闪烁时射爆装置，或在爆炸前躲入掩体。','vyron'],
  shock:['电箭露娜','电击箭放电两次。打断拉弓、射断箭头，或保持掩护。','luna'],
  assault:['六套猛攻哥','红狼带队，威龙和蜂医左右包夹。每人独立判定金甲或红甲。','wolf'],
  mouse:['跑刀鼠鼠','交出一件非红物资，35% 概率升值。最多换两次，附近开枪会吓跑鼠鼠。','hackclaw'],
  bridge:['堵桥乌鲁鲁','交替投掷燃烧弹和呼叫巡飞弹。等火焰熄灭后再探头。','uluru'],
  medic:['外勤医护','用一件价值至少 1,000 的非红物资恢复 60 生命。满血不扣物资。','stinger',1000],
  mechanic:['撤离维修员','用一件价值至少 2,000 的非红物资修复 35 点护甲。满甲不扣物资。','shepherd',2000],
  courier:['藏货线人','交出一件估值至少 5,000 的非红物资，取得金色藏货箱坐标。瞄准菱形标记回收。','vyron',5000]
 };
 const armor=[
  {id:'11050005001',name:'精英防弹背心',rarity:5,type:'value',image:'assets/loot/11050005001.webp',value:5800},
  {id:'11050006002',name:'HA-2 防弹装甲',rarity:6,type:'value',image:'assets/loot/11050006002.webp',value:12800}
 ];
 const actor=id=>BridgeOperators.catalog['field-'+id],hostile=id=>['assault','magnet','shock','bridge'].includes(id);
 const supply=['medic','mechanic','courier'];
 let chosen='random',queue=[],contact=null,events=[],back=false,tradeMode=false;
 const seed={key:'field-priority-v1'};
 try{const id=localStorage.getItem(seed.key);if(id&&Object.hasOwn(cards,id))chosen=id;}catch{}
 document.body.insertAdjacentHTML('beforeend',`
 <button id="field-talk" hidden></button>
 <dialog id="field-dialog" aria-label="特殊事件">
  <header><h2 id="field-title">特殊事件</h2><button id="field-close" aria-label="返回">×</button></header>
  <div class="field-scroll">
   <p id="field-desc"></p><div id="field-list"></div><div id="field-feed" aria-live="polite"></div>
  </div>
  <footer><button id="field-random">随机遭遇</button><button id="field-done">返回</button></footer>
 </dialog>`);
 const panel=$('field-dialog'),talk=$('field-talk'),list=$('field-list');
 const live=()=>c.run&&!c.run.settled;
 function label(){
  $('event-open').textContent=chosen==='random'?'特殊事件':'事件 · '+cards[chosen][0];
 }
 function pause(){
  back=S.mode==='playing';if(back)g.pause('战术通信中，战斗暂停。');
  panel.showModal();panel.querySelector('.field-scroll').scrollTop=0;
 }
 function close(resume=true){
  if(panel.open)panel.close();
  if(back&&resume&&S.mode==='paused')g.resume();
  back=false;tradeMode=false;
 }
 function show(){
  if(panel.open||BridgeMilestones.isOpen||!(S.mode==='playing'||S.mode==='menu'))return;
  tradeMode=false;const fighting=live();
  $('field-title').textContent='特殊事件';
  $('field-desc').textContent=fighting?'点选事件，返回战斗后立即呼叫。红色为敌袭，绿色可交谈。':'选择每局优先遇到的事件，其余事件会在持续交火时陆续出现。';
  list.className='field-options';
  list.innerHTML=Object.entries(cards).map(([id,[name,tip,skin]])=>
   '<button data-incident="'+id+'" class="'+(hostile(id)?'hostile':'neutral')+'" aria-pressed="'+(!fighting&&chosen===id)+'"><img src="'+actor(skin).src+'" alt=""><span><small>'+(hostile(id)?'敌袭':'中立')+'</small><b>'+name+'</b><em>'+tip+'</em></span></button>').join('');
  $('field-feed').textContent=fighting?'本局遭遇　'+(events.join(' / ')||'尚无'):'猛攻队每人有 20% 概率携带金甲、4% 概率携带红甲。';
  $('field-random').hidden=false;$('field-random').textContent=fighting?'随机呼叫':chosen==='random'?'✓ 随机遭遇':'恢复随机';
  $('field-done').textContent=fighting?'返回战斗':'返回大厅';
  pause();
 }
 function request(id){
  if(live()){
   const kind=id==='random'?pick(Object.keys(cards)):id;
   queue=queue.filter(v=>v.kind!==kind||v.member!=null);
   queue.unshift({kind,at:S.elapsed+.08,manual:true});close();
  }else{
   chosen=id;try{localStorage.setItem(seed.key,id)}catch{}label();close();
  }
 }
 function updateTalk(){
  talk.hidden=!contact||!live()||S.mode!=='playing'||S.lootOpen||S.phone;
  if(!contact)return;
  const time=Math.max(0,Math.ceil(contact.until-S.elapsed));
  const title=cards[contact.kind][0]+'　'+(S.touch?'交谈':'G 交谈')+' · '+time+'s';
  if(title!==talk.textContent)talk.textContent=title;
 }
 function trade(){
  if(!contact||!live()||panel.open||S.mode!=='playing'||S.lootOpen)return;
  if(c.busy()){g.notice('等回收或补给结束后再交谈。');return}
  tradeMode=true;$('field-random').hidden=true;$('field-done').textContent='返回战斗';
  renderTrade();pause();
 }
 function renderTrade(message=''){
  const {kind,left}=contact,[name,tip,,limit=0]=cards[kind];
  $('field-title').textContent=name+' · '+(kind==='mouse'?'交换摊':'现场支援');
  $('field-desc').textContent=tip;
  list.className='field-inventory';
  const options=c.run.pack.filter(it=>it.rarity<6&&it.type==='value'&&it.value>=limit);
  list.innerHTML=left?options.map(it=>'<button data-give="'+it.uid+'"><img src="'+it.image+'" alt=""><span><b style="color:'+L.colors[it.rarity-1]+'">'+it.name+'</b><em>'+fmt(it.value)+'</em></span><strong>交出 ›</strong></button>').join(''):'';
  if(!options.length&&left)list.innerHTML='<p>背包里没有符合条件的物资。先回收敌人的盒子，把战利品装入背包后再来。</p>';
  $('field-feed').textContent=(message?message+'　':'')+(left?'还可交换 '+left+' 次':'交易完成，对方已离开。');
 }
 function make(base,value=base.value){return {...base,uid:c.run.id+'-evt-'+(++c.run.itemSeq),value,claimed:false}}
 function give(uid){
  if(!contact||!contact.left||!tradeMode||!panel.open||!live())return;
  const run=c.run,n=contact,kind=n.kind,slot=run.pack.findIndex(o=>o.uid===uid),it=run.pack[slot];
  if(!it||it.rarity>=6||it.type!=='value'||it.value<(cards[kind][3]||0))return;
  let text='';
  if(kind==='mouse'){
   const up=Math.random()<.35,values=L.items.filter(a=>a.type==='value');
   const pool=values.filter(a=>a.id!==it.id&&(up?a.value>it.value:a.value<=it.value));
   const base=pool.length?pick(pool):up?values.at(-1):values[0];
   const price=up?Math.max(base.value,Math.round(it.value*1.25)):Math.min(base.value,it.value);
   const reward=make(base,price);reward.claimed=true;run.pack[slot]=reward;
   text=it.name+' 换得 '+reward.name+'，估值 '+fmt(price)+'（'+(price>it.value?'+':'')+fmt(price-it.value)+'）';
  }else{
   if(kind==='medic'){
    if(S.hp>=S.maxHp){renderTrade('生命已满，未扣除物资。');return;}
    const heal=Math.min(60,S.maxHp-S.hp);S.hp+=heal;text='恢复 '+Math.ceil(heal)+' 生命。';
   }else if(kind==='mechanic'){
    if(S.armor>=S.maxArmor){renderTrade('护甲已满，未扣除物资。');return;}
    const heal=Math.min(35,S.maxArmor-S.armor);S.armor+=heal;text='修复 '+Math.ceil(heal)+' 护甲。';
   }else{
    const point=C.toWorld({x:S.w*.48,y:S.h*.66},g.base());
    run.boxes.push({id:'cache-'+(++run.itemSeq),...point,h:n.h,label:'线人藏货箱',items:[make(L.items[4],Math.max(7500,it.value+2000))],opened:false,stash:true});
    text='已标记线人藏货箱，返回战斗后回收。';
   }
   run.pack.splice(slot,1);
  }
  n.left--;g.sound.play('reward');renderTrade(text);if(!n.left)contact=null;updateTalk();g.updateHUD();
 }
 function pick(pool){return pool[Math.floor(Math.random()*pool.length)];}
 function clear(){close(false);contact=null;queue=[];talk.hidden=true;}
 function start(){
  clear();events=[];
  const first=chosen==='random'?pick(['mouse','magnet','bridge','shock','assault']):chosen;
  const plan=[first,...['shock','bridge','magnet','mouse','assault',pick(supply)].filter(id=>id!==first&&!(supply.includes(id)&&supply.includes(first)))];
  plan.forEach((kind,i)=>queue.push({kind,at:i===0?(chosen==='random'?3.6:1.65):4+i*15}));
  c.run.eventLog=events;
 }
 function spawn(kind,index){
  const a=kind==='assault';
  const routePool=C.eligible(S.scene,g.base()),routes=routePool.length?routePool:S.scene.routes;
  const count=r=>S.enemies.filter(e=>!e.escaped&&!e.dead&&e.originalRoute===r).length;
  const route=[...routes].sort((p,q)=>count(p)-count(q))[0];
  const e=g.spawn(route),name=a?['六套猛攻哥','猛攻队 · 威龙','猛攻队 · 蜂医'][index]:cards[kind][0];
  c.attach(e,{role:'elite',incident:kind,label:name,route:S.scene.routes.indexOf(route),tactic:a?['flank','peek','hold'][index]:'hold'});
  const def=a?65:75,hp=(a?125:155)+c.run.challengeLevel*3,roll=Math.random();
  Object.assign(e,{skin:'field-'+(a?['wolf','vyron','stinger'][index]:cards[kind][2]),
   hp,maxHp:hp,maxArmor:def,armor:def,damage:a?12:15,accuracy:a?.48:.52,
   reaction:a?1.35:2,aimDuration:a?.89:1.2,approachBoost:1.8,
   armorPrize:a?(roll<.04?1:roll<.24?0:-1):-1,speed:e.speed*(a?1.27:1),
   medic:a&&index===2});
  window.BridgeOperators?.ensure(e.skin);
  if(!a||index===1){
   const key=kind==='bridge'?'fire':kind==='shock'?'shock':'magnet';
   EnemySkills.arm(e,key);
   if(!a){e.hp=e.maxHp=(key==='fire'?146:120)+c.run.challengeLevel*3;e.armor=e.maxArmor=key==='fire'?52:30;e.damage=12;e.accuracy=.41;e.approachBoost=2;}
  }
  return e;
 }
 function arrive(kind){
  const [name,tip,skin]=cards[kind];events.push(name);g.sound.play('notify');
  if(hostile(kind)){
   g.notice(kind==='assault'?'敌袭 · 六套猛攻哥带队突入！优先压制蜂医。':'敌袭 · '+cards[kind][0]+'入场，注意技能预警。',2.4);
   for(let i=0;i<(kind==='assault'?3:1);i++)queue.push({kind,member:i,at:S.elapsed+.8+i*.87});
  }else{
   const pos=C.toWorld({x:S.w*.175,y:S.h*.735},g.base());
   contact={...pos,from:C.toWorld({x:-50,y:S.h*.735},g.base()).x,to:pos.x,skin:'field-'+skin,kind,left:kind==='mouse'?2:1,h:S.h*.184/g.base().scale,until:S.elapsed+45,since:S.elapsed,phase:0};
   window.BridgeOperators?.ensure(contact.skin);
   g.notice(name+' 到达左侧，'+(S.touch?'点交谈':'按 G 交谈')+'。附近枪声会把对方吓跑。',4);
  }
 }
 function alert(p){
  if(!contact||!contact.left)return;
  if(Math.hypot(p.x-contact.x,p.y-contact.y+contact.h*.5)<contact.h*.85){
   g.notice(cards[contact.kind][0]+' 听到附近枪声，已撤离。',3);contact=null;updateTalk();
  }
 }
 function tick(dt){
  for(const task of queue.slice()){
   if(S.elapsed<task.at)continue;
   if(task.member!=null&&S.enemies.filter(e=>!e.dead&&!e.escaped&&e.incident).length>=6)continue;
   if(contact&&!hostile(task.kind)&&!task.manual&&contact.until-S.elapsed>25)continue;
   queue.splice(queue.indexOf(task),1);
   if(task.member!=null)spawn(task.kind,task.member);else arrive(task.kind);
  }
  if(!queue.length)queue.push({kind:pick(Object.keys(cards)),at:S.elapsed+24});
  if(contact){
    const t=Math.min(1,(S.elapsed-contact.since)/1.35);
    contact.x=contact.from+(contact.to-contact.from)*(1-(1-t)**2);contact.moving=t<1;contact.phase+=dt*13;
    if(S.elapsed>contact.until)contact=null;
  }
  for(const e of S.enemies){
   if(!e.incident||e.dead||e.escaped)continue;
   if(e.medic&&!e.healed&&g.combat.canAttack(e)){
    const mate=S.enemies.find(o=>o.incident==='assault'&&!o.dead&&!o.escaped&&o.hp<o.maxHp*.65);
    if(mate){mate.hp=Math.min(mate.maxHp,mate.hp+35);e.healed=true;g.notice('猛攻队蜂医为队员恢复了生命。',2);}
   }
  }
  updateTalk();
 }
 function draw(ctx){
  if(!contact||!live())return;
  const n=contact,a=actor(n.skin.slice(6));
  ctx.save();ctx.fillStyle='#0005';ctx.beginPath();ctx.ellipse(n.x,n.y,n.h*.2,n.h*.042,0,0,Math.PI*2);ctx.fill();
  for(const p of BridgeOperators.parts(n))ctx.drawImage(a.image,p.sx,p.sy,p.sw,p.sh,p.x,p.y,p.w,p.h);
  const k=g.camera().scale;
  ctx.translate(n.x,n.y-n.h-8/k);ctx.scale(1/k,1/k);ctx.font='bold '+(S.touch?10:13)+'px Microsoft YaHei';ctx.textAlign='center';
  const title='◇ '+cards[n.kind][0],w=ctx.measureText(title).width+15;
  ctx.fillStyle='#072723ee';ctx.fillRect(-w/2,-17,w,22);ctx.fillStyle='#8effcb';ctx.fillText(title,0,-2);ctx.restore();
 }
 function roll(run,e){
  if(!e.incident)return null;
  const loot=BridgeCampaignModel.roll(run,e);
  if(e.armorPrize>=0)loot.unshift(make(armor[e.armorPrize]));
  return loot;
 }
 $('event-open').onclick=show;$('event-live').onclick=show;talk.onclick=trade;
 $('field-random').onclick=()=>request('random');$('field-close').onclick=$('field-done').onclick=()=>close();
 panel.oncancel=e=>{e.preventDefault();close()};
 list.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.give)give(b.dataset.give);else if(b.dataset.incident)request(b.dataset.incident)};
 window.addEventListener('keydown',e=>{
  if(panel.open){e.stopImmediatePropagation();if(e.code==='Escape'){e.preventDefault();close()}return;}
  if(S.mode!=='playing'||e.repeat||e.ctrlKey||e.altKey||e.metaKey||BridgeMilestones.isOpen)return;
  if(e.code==='KeyT')show();if(e.code==='KeyG')trade();
 },true);
 window.FieldEvents={start,tick,alert,clear,draw,roll,show,get isOpen(){return panel.open},get contact(){return contact}};
 label();
})();
