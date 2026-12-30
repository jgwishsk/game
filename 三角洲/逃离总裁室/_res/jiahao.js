(() => {
 'use strict';
 const g=BridgeGame,S=g.state,$=id=>document.getElementById(id);
 const key='executive-toy-jiahao-v1', duration=.56, cadence=1.20;
 const perks=[
  [30,'金色曳光','腰射时点亮金色准星，子弹带有金色曳光。','M4 20 14 10M3 14 11 6M10 21 18 13M17 2v8M13 6h8'],
  [80,'抖枪回弹','每次抖完补充 20% 弹匣，可在交火间隙补弹。','M4 15a9 9 0 0 0 16-1M20 18v-5h-5M20 9A9 9 0 0 0 4 10M4 6v5h5M12 9v6M9 12h6'],
  [150,'嘉豪时刻','抖枪连招触发 8 秒无限子弹，枪械伤害提高 50%。每 20 秒可触发一次。','M14 2 4 14h7l-1 8L20 9h-7z'],
  [240,'巴雷特','解锁 10 发重狙，基础伤害 520。进入军械库即可装备。','M2 11h20v3h-6l-3 4h-3l2-4H8l-5 3H2zM8 7h9M10 6v5M16 6v5M20 10v5']
 ];
 const goal=perks[3][0],svg=path=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+path+'"/></svg>';
 const badge=svg('M12 2 22 8l-3 9-7 5-7-5-3-9zM6 9l6-3 6 3M7 13l5-3 5 3M10 16l2 1 2-1');
 let points=0,sessionOnly=false;
 try{const n=Number(localStorage.getItem(key));if(Number.isSafeInteger(n)&&n>=0)points=n;}catch{sessionOnly=true;}
 let begin=0,shakes=0,combos=0,anim=-1,wait=0,chain=0,cool=0,tracer=0,muzzleX=0,muzzleY=0,held=false,pointer=null;
 let noteTime=0,levelTime=0,back=false;
 const menu=document.querySelector('#menu .agents');
 menu.insertAdjacentHTML('afterbegin','<button id="jh-menu" class="jh-track" aria-label="嘉豪值与解锁奖励">'+badge+'<strong>嘉豪值</strong><b></b><span></span><em>›</em><i></i></button>');
 $('hud').insertAdjacentHTML('beforeend',
 '<div id="jh-play"><button id="jh-shake" aria-label="抖枪，按住连续抖枪"><kbd>V</kbd>抖枪<i></i></button>'+
 '<button id="jh-meter" class="jh-track" aria-label="查看嘉豪值和解锁奖励"><strong>嘉豪值</strong><b></b><i></i></button>'+
 '<div id="jh-status"></div><div id="jh-gain"></div></div><div id="jh-unlock" role="status" hidden></div>');
 document.body.insertAdjacentHTML('beforeend',
 '<dialog id="jh-panel" aria-labelledby="jh-title"><header>'+badge+'<h2 id="jh-title">嘉豪值</h2><b id="jh-sum"></b><button id="jh-close" aria-label="关闭">×</button></header>'+
 '<div class="jh-body"><div class="jh-formula"><span>抖枪 <b>+5</b></span><span>击败 <b>+12</b></span><span>爆头额外 <b>+6</b></span></div>'+
 '<p>按 <kbd>V</kbd> 或点「抖枪」，按住可连续抖枪。动作完成后 <b>2.5 秒</b> 内首次用枪击败敌人，触发抖枪连招，额外 <b>+8</b>。</p>'+
 '<ol>'+perks.map(([n,label,info,d])=>'<li>'+svg(d)+'<div><b>'+label+'</b><p>'+info+'</p></div><strong>'+n+'<small></small></strong></li>').join('')+'</ol>'+
 '<p id="jh-save"></p></div><footer><span id="jh-next"></span><button id="jh-action" class="primary">继续积累</button></footer></dialog>');
 const dialog=$('jh-panel'),btn=$('jh-shake'),meter=$('jh-meter'),lobby=$('jh-menu'),hud=$('jh-play'),info=$('jh-status');
 function refresh(){
  const next=perks.find(p=>points<p[0]),target=next?.[0];
  for(const el of [meter,lobby]){
   el.querySelector('b').textContent=points+(next?' / '+target:'');
   el.querySelector('i').style.width=(next?100*points/target:100)+'%';
  }
  lobby.querySelector('span').textContent=next?next[1]:'全部解锁';
  $('jh-sum').textContent=points;
  [...dialog.querySelectorAll('li')].forEach((el,i)=>{
   const unlocked=points>=perks[i][0];
   el.className=unlocked?'earned':perks[i]===next?'next':'';
   el.querySelector('small').textContent=unlocked?'已解锁':perks[i]===next?'下一档':'未解锁';
  });
  $('jh-next').textContent=next?'还差 '+(target-points)+' 点解锁'+next[1]:'全部奖励已解锁';
  $('jh-save').textContent=sessionOnly?'浏览器未允许存储，进度仅本次有效。':'进度自动保存在此浏览器中，撤离失败也保留。';
  $('jh-action').textContent=next?(back?'继续战斗':'知道了'):'进入军械库';
 }
 function open(){
  if(!['menu','playing','paused'].includes(S.mode)||dialog.open||document.querySelector('dialog[open]'))return;
  back=S.mode==='playing';if(back)g.pause('查看嘉豪值奖励，战斗已暂停。');
  refresh();dialog.showModal();dialog.querySelector('.jh-body').scrollTop=0;
 }
 function close(armory=false){
  if(!dialog.open)return;
  dialog.close();
  if(back&&S.mode==='paused')g.resume();
  back=false;
  if(armory){OfficeArmory.show();document.querySelector('[data-weapon="barrett"]').click();}
 }
 lobby.onclick=meter.onclick=open;$('jh-close').onclick=()=>close();
 $('jh-action').onclick=()=>close(points>=goal);
 dialog.oncancel=e=>{e.preventDefault();close();};
 function announce(text){
  $('jh-unlock').textContent=text;$('jh-unlock').hidden=false;levelTime=2.6;
  const c=g.sound.ctx;if(!c||!g.sound.master)return;
  [523.25,659.26,783.99,1046.5].forEach((f,i)=>{
   const t=c.currentTime+i*.069,o=c.createOscillator(),v=c.createGain();o.frequency.value=f;
   v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(.106,t+.012);v.gain.exponentialRampToValueAtTime(.0001,t+.43);
   o.connect(v).connect(g.sound.master);o.start(t);o.stop(t+.45);
  });
 }
 function gain(n,label){
  const prior=points;points+=n;
  try{localStorage.setItem(key,String(points));}catch{sessionOnly=true;}
  const prize=perks.find(([amount])=>amount>prior&&points>=amount);
  if(prize)announce('已解锁　'+prize[1]+(prize[0]===goal?'　·　军械库可装备':''));
  refresh();
  $('jh-gain').textContent=label+' +'+n;
  $('jh-gain').hidden=false;noteTime=1.15;
  $('jh-gain').animate?.([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:125});
 }
 function canShake(){
  return S.mode==='playing'&&S.hp>0&&!S.reload&&!S.scope&&!S.phone&&!S.held&&!S.targeting&&!S.duck&&S.duckBlend<=.05&&!g.campaign.busy()&&window.BridgeTouch?.pointers.fire==null;
 }
 function press(){
  if(!canShake())return;
  held=true;
  if(wait<=0&&anim<0){anim=0;wait=cadence;g.sound.play('reload');}
 }
 function cancel(){
  held=false;pointer=null;
  if(anim>=0)wait=0;
  anim=-1;btn.classList.remove('moving');
 }
 function completed(){
  shakes++;chain=2.5;
  const mag=g.combat.weapon().mag,restore=points+5>=80?Math.min(mag-S.ammo,Math.ceil(mag*.2)):0;
  S.ammo+=restore;
  gain(5,restore>0?'补弹 '+restore+' 发 · 抖枪':'抖枪');
 }
 function kill(zone,source){
  if(S.mode!=='playing')return;
  const head=zone==='head',combo=chain>0&&source==='gun';
  if(combo){chain=0;combos++;}
  gain(12+(head?6:0)+(combo?8:0),(combo?'抖枪':'')+(head?'爆头':'击败'));
  if(combo&&points>=150&&!cool){
   S.jiaRush=8;cool=20;S.ammo=Math.max(1,S.ammo);
   if(!levelTime)announce('嘉豪时刻　·　无限子弹　伤害 +50%');
  }
 }
 function tick(dt){
  S.jiaRush=Math.max(0,(S.jiaRush||0)-dt);
  wait=Math.max(0,wait-dt);chain=Math.max(0,chain-dt);cool=Math.max(0,cool-dt);
  noteTime=Math.max(0,noteTime-dt);levelTime=Math.max(0,levelTime-dt);tracer=Math.max(0,tracer-dt);
  if((held||anim>=0)&&!canShake())cancel();
  if(anim>=0){anim+=dt;if(anim>=duration){anim=-1;completed();}}
  if(held&&wait<=0)press();
  const status=S.jiaRush?'嘉豪时刻 '+S.jiaRush.toFixed(1)+'s':chain?'连招 +8  '+chain.toFixed(1)+'s':cool?'冷却 '+Math.ceil(cool)+'s':'';
  if(info.textContent!==status)info.textContent=status;
  hud.classList.toggle('rushing',!!S.jiaRush);
  btn.classList.toggle('moving',anim>=0);
  btn.style.setProperty('--left',100*(1-wait/cadence)+'%');
  $('jh-unlock').hidden=!levelTime;$('jh-gain').hidden=!noteTime;
 }
 function pose(c,w,h,muzzle){
  if(anim>=0){
   const p=anim/duration,peak=Math.sin(Math.PI*p),lift=peak*(.66+.34*Math.sin(2*Math.PI*p)),roll=peak*Math.sin(4*Math.PI*p-.32);
   const angle=lift*.30+roll*.11;
   c.translate(w*(.65-.065*lift),h*(.89+.13*lift));c.rotate(angle);
   c.scale(1+.08*peak,1+.14*peak);c.translate(-w*.65,-h*.89);
  }
  if(tracer>0){
   const m=c.getTransform(),x=w*muzzle[0],y=h*muzzle[1];
   muzzleX=(m.a*x+m.c*y+m.e)/S.dpr;muzzleY=(m.b*x+m.d*y+m.f)/S.dpr;
  }
 }
 function draw(c){
  const {x,y}=S.aim;
  c.save();
  if(tracer>0&&!S.scope){
   const a=tracer/.095,l=c.createLinearGradient(muzzleX,muzzleY,x,y);
   l.addColorStop(0,'#ffad2400');l.addColorStop(.38,'#ffb32e');l.addColorStop(.95,'#ffef94');l.addColorStop(1,'#fff2b000');
   c.strokeStyle=l;c.lineWidth=S.jiaRush?2.4:1.35;c.globalAlpha=a*.86;
   c.shadowBlur=6;c.shadowColor='#ffab2a';c.beginPath();c.moveTo(muzzleX,muzzleY);c.lineTo(x,y);c.stroke();
   c.globalAlpha=1;c.shadowBlur=0;
  }
  if(chain||anim>=0){
   c.lineWidth=2;c.strokeStyle=anim>=0?'#fff1cc':'#ffcb60';c.beginPath();
   c.arc(x,y,21,-Math.PI/2,Math.PI*2*(anim>=0?anim/duration:chain/2.5)-Math.PI/2);c.stroke();
  }
  if(S.jiaRush){
   const gradient=c.createLinearGradient(0,0,S.w,0);
   gradient.addColorStop(0,'#ffb32b46');gradient.addColorStop(.09,'#ffb32b00');gradient.addColorStop(.91,'#ffb32b00');gradient.addColorStop(1,'#ffb32b46');
   c.fillStyle=gradient;c.fillRect(0,0,S.w,S.h);
  }
  c.restore();
 }
 function stop(){
  cancel();wait=chain=cool=tracer=levelTime=noteTime=S.jiaRush=0;
  $('jh-unlock').hidden=$('jh-gain').hidden=true;info.textContent='';
  hud.classList.remove('rushing');btn.style.removeProperty('--left');
 }
 function start(){stop();shakes=combos=0;begin=points;refresh();}
 function result(){
  stop();
  $('mission-result').insertAdjacentHTML('afterbegin','<p class="jh-receipt">嘉豪值 +'+(points-begin)+'　·　抖枪 '+shakes+' 次　·　连招 '+combos+' 次</p>');
 }
 window.addEventListener('keydown',e=>{
  if(dialog.open){e.stopImmediatePropagation();if(e.code==='Escape'){e.preventDefault();close();}return;}
  if(e.code!=='KeyV'||e.altKey||e.ctrlKey||e.metaKey||e.target.matches?.('input,select,textarea')||S.mode!=='playing')return;
  e.preventDefault();if(!e.repeat)press();
 },true);
 window.addEventListener('keyup',e=>{if(e.code==='KeyV')held=false;});
 btn.addEventListener('pointerdown',e=>{
  if(e.button!==0||pointer!==null)return;
  e.preventDefault();e.stopPropagation();pointer=e.pointerId;btn.setPointerCapture(pointer);press();
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture'])btn.addEventListener(type,e=>{
  if(e.pointerId===pointer){pointer=null;held=false;}
 });
 btn.onclick=e=>{if(!e.detail){press();held=false;}};
 window.Jiahao={intercept:()=>gain(8,'拦截'),start,stop,cancel,result,kill,tick,pose,draw,goal,
  setPoints(n){points=Math.max(0,Math.floor(n||0));try{localStorage.setItem(key,String(points));}catch{}refresh();},
  fire(){cancel();if(points>=30)tracer=.095;},
  available:id=>id!=='barrett'||points>=goal,
  get banner(){return levelTime>0&&!S.touch;},get gold(){return points>=30;},get points(){return points;},get isOpen(){return dialog.open;}};
 refresh();
})();
