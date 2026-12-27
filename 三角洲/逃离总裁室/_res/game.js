(function(){
 'use strict';
 const C=BridgeCore,$=id=>document.getElementById(id),canvas=$('game'),ctx=canvas.getContext('2d',{alpha:false}),sound=new BridgeSound();
 sound.loadShots([...BRIDGE_CONFIG.weapons,...Object.values(BRIDGE_CONFIG.rewardWeapons||{})]);
 const S={mode:'menu',scene:BRIDGE_SCENES[0],selected:0,ready:false,w:innerWidth,h:innerHeight,dpr:1,aim:{x:innerWidth/2,y:innerHeight/2},scope:false,phone:false,feed:0,likes:[false,false,false],debug:false,time:0,elapsed:0,enemies:[],impacts:[],ammo:5,reload:0,cooldown:0,recoil:0,score:0,kills:0,heads:0,hits:0,shots:0,missed:0,combo:0,nextWave:2,wave:0,spawns:[],nextId:1,noticeUntil:0,notifyAt:0,feedbackUntil:0,hitMark:0,hitType:'',lastFoot:0};
 S.character='basic';S.weaponIndex=0;
 let campaign;
 const combat=BridgeCombat(S,{onKill:e=>campaign?.onKill(e),afterKill:e=>window.BridgeMilestones?.afterKill(e),busy:()=>campaign?.busy(),base:()=>base(),camera:()=>camera(),notice,feedback,sound,finish,closePhone:()=>setPhone(false)});
 campaign=BridgeCampaign(S,{spawn,notice,sound,finish,menu,selectScene,base:()=>base(),camera,canAttack:e=>combat.canAttack(e),closePhone:()=>setPhone(false)});
 const images=BRIDGE_SCENES.map(scene=>{const img=new Image();img.src=scene.image;return img;});
 const base=()=>C.camera(S.w,S.h,S.scene.focus);
 function camera(){const b=base();if(!S.scope)return b;const p=C.toWorld(S.aim,b),scale=b.scale*combat.weapon().zoom;return {...b,scale,x:p.x*scale-S.aim.x,y:p.y*scale-S.aim.y-(S.recoil||0)*4*scale};}
 function resize(){const anchor=C.toWorld(S.aim,base()),rect=canvas.getBoundingClientRect();S.w=Math.max(1,rect.width);S.h=Math.max(1,rect.height);S.portrait=!!S.touch&&innerHeight>innerWidth;S.dpr=Math.min(devicePixelRatio||1,window.BridgeTouch?.active?1.5:2);canvas.width=Math.round(S.w*S.dpr);canvas.height=Math.round(S.h*S.dpr);const aim=C.toScreen(anchor,base());S.aim.x=C.clamp(aim.x,12,S.w-12);S.aim.y=C.clamp(aim.y,12,S.h-12);window.BridgeTouch?.onResize();render();}
 function selectScene(index){if(!campaign.canStart(index))return false;S.selected=index;S.scene=BRIDGE_SCENES[index];[...$('scene-grid').children].forEach((b,i)=>{b.classList.toggle('selected',i===index);b.setAttribute('aria-pressed',String(i===index));});$('selected-note').textContent=S.scene.note;$('op-location').textContent=S.scene.name;$('op-chapter').textContent='0'+(index+1);$('stage-wall').src=images[index].src;$('stage-wall').dataset.area=index;render();}
 BRIDGE_SCENES.forEach((scene,index)=>{const b=document.createElement('button');b.className='scene-card';b.dataset.no='0'+(index+1);b.setAttribute('aria-label',`选择${scene.name}`);b.innerHTML=`<img src="${scene.image}" alt="${scene.name}截图"><span class="selected-mark">已选择</span><span class="card-copy"><b>${scene.name}</b><small>${scene.tag}</small></span>`;b.onclick=()=>selectScene(index);$('scene-grid').append(b);});campaign.refreshMenu();selectScene(0);
 Promise.all([...images.map(im=>im.decode()),BridgeOperators.ready(),TacticalFX.ready,BridgeWeaponArt.load(),FieldCases.ready]).then(()=>{S.ready=true;$('menu').classList.add('ready');$('start').disabled=false;$('start').textContent='开始行动';$('load-status').textContent='';render();}).catch(()=>{$('load-status').textContent='素材载入失败，请确认 assets 内的背景和干员图片完整，然后刷新。';});
 async function requestFull(preferLandscape=false){try{if(!document.fullscreenElement&&document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();if(preferLandscape&&window.BridgeTouch?.active&&screen.orientation?.lock)await screen.orientation.lock('landscape').catch(()=>{notice('当前窗口不能切换方向，竖屏仍可直接游玩。');});else if(!preferLandscape)screen.orientation?.unlock?.();}catch{notice('当前窗口可直接游玩，也可稍后在「更多」中尝试全屏。');}finally{resize();}}
 function notice(text,duration=4){$('notice').textContent=window.BridgeTouch?.hint(text)||text;$('notice').classList.add('show');S.noticeUntil=S.elapsed+duration;}
 function feedback(text,type){$('feedback').textContent=text;$('feedback').style.color=type==='head'?'#ffdc8d':type==='cover'?'#c5d0cf':'#faf8dd';S.feedbackUntil=S.elapsed+1.1;}
 function start(index=S.selected,full=true){if(!S.ready||!campaign.canStart(index))return;document.body.classList.add('on-duty');if(full)requestFull();sound.init();S.selected=index;S.scene=BRIDGE_SCENES[index];Object.assign(S,{mode:'playing',scope:false,phone:false,time:0,elapsed:0,enemies:[],impacts:[],ammo:5,reload:0,cooldown:0,recoil:0,score:0,kills:0,heads:0,hits:0,shots:0,missed:0,combo:0,nextWave:2,wave:0,spawns:[],nextId:1,noticeUntil:0,notifyAt:0,feedbackUntil:0,hitMark:0,lastFoot:0});combat.init();campaign.start(index);S.aim={x:S.w/2,y:S.h/2};$('menu').hidden=true;$('hud').hidden=false;$('pause-screen').hidden=true;$('results').hidden=true;setPhone(false);document.body.classList.remove('paused');$('scene-name').textContent=S.scene.name;$('feedback').textContent='';canvas.style.cursor='none';notice(BRIDGE_CAMPAIGN.chapters[index].intro,9);updateHUD();window.BridgeMusic?.activate();BridgeMilestones.onStart();OfficeArmory.start();window.FieldEvents?.start();EnemySkills.start();Jiahao.start();window.BridgeAccess?.onStart();render();}
 function pause(reason='行动计时与战斗已暂停。'){if(S.mode!=='playing')return;Jiahao.cancel();window.BridgeTouch?.cancel();S.held=false;S.mode='paused';S.scope=false;S.duck=false;S.targeting=false;$('pause-reason').textContent=reason;$('pause-screen').hidden=false;document.body.classList.add('paused');canvas.style.cursor='default';$('local-video').pause();window.BridgeMusic?.scene();}
 function resume(full=false){if(OfficeArmory.isOpen||Jiahao.isOpen||window.FieldEvents?.isOpen||window.BridgeAccess?.isOpen||window.BridgeMilestones?.isOpen||window.BridgeMilestones?.blockResume())return;if(full)requestFull();sound.init();S.mode='playing';EnemySkills.resume();$('pause-screen').hidden=true;document.body.classList.remove('paused');canvas.style.cursor=S.phone?'default':'none';if(S.phone&&!$('local-video').hidden)$('local-video').play().catch(()=>{});last=performance.now();window.BridgeMusic?.activate();}
 function menu(){EnemySkills.end();Jiahao.stop();document.body.classList.remove('on-duty');OfficeArmory.hide(false);BridgeMilestones.abort();window.FieldEvents?.clear();campaign.abort();S.mode='menu';S.scope=false;setPhone(false);S.enemies=[];S.impacts=[];$('menu').hidden=false;$('hud').hidden=true;$('pause-screen').hidden=true;$('results').hidden=true;document.body.classList.remove('paused');canvas.style.cursor='default';campaign.refreshMenu();selectScene(S.selected);window.BridgeMusic?.scene();}
 function finish(reason=S.resultReason){if(!campaign.end(reason))return;EnemySkills.end(reason);S.held=false;S.mode='result';S.scope=false;setPhone(false);$('results').hidden=false;canvas.style.cursor='default';const acc=S.shots?Math.round(S.hits/S.shots*100):0;$('result-stats').innerHTML='<div><b>'+S.kills+'</b><span>击倒</span></div><div><b>'+S.heads+'</b><span>爆头</span></div><div><b>'+acc+'%</b><span>命中率</span></div><div><b>'+S.missed+'</b><span>漏掉</span></div>';campaign.resultUI();Jiahao.result();window.FieldEvents?.clear();window.BridgeMusic?.scene();}
 function reload(){if(S.mode!=='playing'||campaign.busy()||S.phone||S.reload>0||S.ammo===combat.weapon().mag)return;S.targeting=false;Jiahao.cancel();S.reload=combat.weapon().reload;S.scope=false;sound.play('reload');updateHUD();}
 function spawn(route){const routes=C.eligible(S.scene,base());const chosen=route||routes[Math.floor(Math.random()*routes.length)]||S.scene.routes[0];const e=C.createEnemy(chosen,S.nextId++);combat.attach(e);S.enemies.push(e);return e;}
 function shotReady(){return S.hp>0&&!S.basicExhausted&&S.mode==='playing'&&!campaign.busy()&&!S.phone&&!S.targeting&&!S.duck&&S.duckBlend<=.05&&S.reload<=0&&S.cooldown<=0&&S.ammo>0;}
 function shoot(){if(S.basicExhausted||S.hp<=0||S.mode!=='playing'||campaign.busy()||S.phone||S.targeting||S.duck||S.duckBlend>.05||S.reload>0||S.cooldown>0)return {type:'disabled'};if(S.ammo<=0){sound.play('dry');feedback('弹匣已空 · 按 R 换弹','cover');return {type:'empty'};}
  const run=campaign.run,p=C.toWorld(S.aim,camera()),aim={...S.aim},blocked=S.barrier&&combat.barrierBlocks(aim,S.w,S.h);
  const id=combat.weapon().id,valid=()=>campaign.run===run&&combat.weapon().id===id&&shotReady();
  const commit=()=>valid()?fireShot(p,blocked,aim):{type:'cancelled'};
  return BridgeAccess.shoot(commit,valid);
 }
 function fireShot(p,blocked,aim){Jiahao.fire();
   const hit=blocked?{type:'cover'}:EnemySkills.intercept(aim)?{type:'device'}:C.trace(S.scene,S.enemies,p);const gun=combat.weapon();if(!S.jiaRush)S.ammo--;S.shots++;S.flash=.052;S.cooldown=gun.interval;S.recoil=gun.recoil;sound.shot(gun);S.impacts.push({x:p.x,y:p.y,type:hit.type,life:.5});
   combat.alarm(p);window.FieldEvents?.alert(p);if(hit.type==='device'){updateHUD();return hit;}
   if(hit.type==='head'||hit.type==='body'){const damage=gun.damage*(S.jiaRush?1.5:1)*(hit.type==='head'?gun.head:1)*(hit.enemy.h<48?gun.farFactor:1);combat.damageEnemy(hit.enemy,damage,hit.type);if(gun.heavy){S.hitMark=.55;S.hitType='head';}}
   else{S.combo=0;if(hit.type==='cover'){sound.play('cover');feedback('击中掩体',hit.type);}else feedback('未命中','miss' );}
   updateHUD();return hit;
 }
 function update(dt){if(S.mode!=='playing')return;S.elapsed+=dt;S.time=S.elapsed;Jiahao.tick(dt);S.cooldown=Math.max(0,S.cooldown-dt);S.recoil=Math.max(0,S.recoil-dt*5);S.flash=Math.max(0,(S.flash||0)-dt);S.hitMark=Math.max(0,S.hitMark-dt);
   if(S.reload>0){S.reload=Math.max(0,S.reload-dt);if(!S.reload){S.ammo=combat.weapon().mag;sound.play('reload');}}
   if(S.ammo===0&&S.cooldown===0&&!S.reload&&!S.phone&&!S.targeting&&!campaign.busy())reload();
   if(S.held&&(campaign.busy()||S.phone||S.duck||S.targeting))S.held=false;if(S.held&&combat.weapon().auto&&shotReady())shoot();if(S.mode!=="playing")return;campaign.tick(dt);if(S.mode==='playing')window.FieldEvents?.tick(dt);if(S.mode!=='playing')return;
   combat.tick(dt);EnemySkills.tick(dt);if(S.mode!=='playing')return;let foot=null;for(const e of S.enemies){combat.stepEnemy(e,dt);if(e.moving&&!e.dead)foot=e;}
   if(S.mode!=='playing')return;
   if(foot&&S.elapsed-S.lastFoot>.34){const screen=C.toScreen(foot,base());sound.play('step',C.clamp(screen.x/S.w*2-1,-1,1));S.lastFoot=S.elapsed;}
   for(const e of S.enemies)if(e.escaped&&!e.counted){S.missed++;e.counted=true;campaign.onEscape(e);}
   if(S.mode!=='playing')return;
   S.enemies=S.enemies.filter(e=>!e.escaped&&e.dead<1.25);S.impacts.forEach(p=>p.life-=dt);S.impacts=S.impacts.filter(p=>p.life>0);
   if(S.phone&&S.elapsed>S.notifyAt+15&&S.enemies.some(e=>!e.dead&&!C.blocked(S.scene,e,{x:e.x,y:e.y-e.h*.85}))){notice('队友：别刷了，身后有脚步声。',4);sound.play('notify');S.notifyAt=S.elapsed;}
   if(S.noticeUntil<S.elapsed)$('notice').classList.remove('show');if(S.feedbackUntil<S.elapsed)$('feedback').textContent='';updateHUD();
 }
 function updateHUD(){const n=Math.floor(S.time);$('timer').textContent=`${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`;$('score').textContent=S.score;$('kills').textContent=S.kills;$('heads').textContent=S.heads;$('ammo').textContent=S.jiaRush?'∞':String(S.ammo).padStart(2,'0');const mag=combat.weapon().mag,marks=Math.min(12,mag);if($('rounds').dataset.count!==mag+':'+S.ammo){$('rounds').dataset.count=mag+':'+S.ammo;$('rounds').innerHTML=Array.from({length:marks},(_,i)=>`<i class="${i>=S.ammo*marks/mag?'empty':''}"></i>`).join('');}$('reload-label').textContent=S.reload>0?`换弹中 ${S.reload.toFixed(1)}s`:S.phone?'手机已拿起 · 按 1 回到武器':S.ammo===0?'弹匣已空 · 自动换弹准备中':combat.weapon().auto?'按住左键连射 · 右键点按开镜 · U 换枪':S.cooldown>0?(combat.weapon().semi?'连狙复位 · 可继续点射':'拉栓中…'):'右键开镜 · U 换枪 · R 提前换弹';$('reload-progress').style.width=S.reload>0?`${(1-S.reload/combat.weapon().reload)*100}%`:'0%';$('phase-label').textContent=S.targeting?'巡飞弹瞄准中':S.duck?'掩护中 · 不能开枪':S.phone?'摸鱼中 · 警惕敌人开火':S.enemies.some(e=>e.panic>0)?'枪声已惊动附近敌人':S.enemies.length?'留意脚步 · 等待露头':'安静观察';updateCombatHUD();campaign.hud();}
 function render(){if(!canvas.width||S.mode==='menu')return;ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#101a1c';ctx.fillRect(0,0,canvas.width,canvas.height);const cam=camera();ctx.setTransform(cam.scale*S.dpr,0,0,cam.scale*S.dpr,-cam.x*S.dpr,-cam.y*S.dpr);const im=images[S.selected];if(im.complete&&im.naturalWidth)ctx.drawImage(im,0,0,C.W,C.H);
   campaign.drawWorld(ctx);
   for(const e of [...S.enemies].sort((a,b)=>a.y-b.y))BridgeSoldier.draw(ctx,e,S.scene);
   for(const p of S.impacts){ctx.globalAlpha=p.life*2;ctx.strokeStyle=p.type==='cover'?'#ffcb77':p.type==='miss'?'#b6bcb2':'#f5d7b1';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(p.x,p.y,3+(1-p.life)*4,0,Math.PI*2);ctx.stroke();if(p.type==='cover'){for(let i=0;i<5;i++){const a=i*1.26;ctx.beginPath();ctx.moveTo(p.x+Math.cos(a)*4,p.y+Math.sin(a)*4);ctx.lineTo(p.x+Math.cos(a)*13,p.y+Math.sin(a)*13);ctx.stroke();}}ctx.globalAlpha=1;}
   if(S.mode!=='menu'){window.FieldEvents?.draw(ctx);combat.drawWorld(ctx,cam);}
   if(S.debug&&S.mode!=='menu')drawDebug(cam);
   ctx.setTransform(S.dpr,0,0,S.dpr,0,0);TacticalFX.floor(ctx,S,EnemySkills.active);
   if(S.mode!=='menu'&&!campaign.busy()&&!S.phone&&!S.targeting&&!S.duck){if(S.scope&&combat.weapon().auto){drawCombatSight(ctx,S,combat.weapon());}else if(S.scope){const r=Math.min(S.w*.34,S.h*.46),x=S.aim.x,y=S.aim.y;ctx.fillStyle='#030b10ec';ctx.beginPath();ctx.rect(0,0,S.w,S.h);ctx.arc(x,y,r,0,Math.PI*2,true);ctx.fill('evenodd');ctx.strokeStyle='#101b1e';ctx.lineWidth=9;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke();ctx.lineWidth=1;ctx.strokeStyle='#ced9d166';ctx.beginPath();ctx.arc(x,y,r-8,0,Math.PI*2);ctx.stroke();ctx.strokeStyle='#111d19';ctx.beginPath();ctx.moveTo(x-r+10,y);ctx.lineTo(x-10,y);ctx.moveTo(x+10,y);ctx.lineTo(x+r-10,y);ctx.moveTo(x,y-r+10);ctx.lineTo(x,y-10);ctx.moveTo(x,y+10);ctx.lineTo(x,y+r-10);ctx.stroke();for(let i=-4;i<=4;i++){if(!i)continue;ctx.beginPath();ctx.moveTo(x+i*r/6,y-4);ctx.lineTo(x+i*r/6,y+4);ctx.moveTo(x-4,y+i*r/6);ctx.lineTo(x+4,y+i*r/6);ctx.stroke();}ctx.fillStyle='#d1ddcc';ctx.font='11px Consolas';ctx.fillText(combat.weapon().zoom+'×  /  '+combat.weapon().name,Math.max(10,x-r*.7),Math.min(S.h-30,y+r*.76));}
     else {
      // Lower the rifle over the downhill view so it does not cover the road.
      ctx.save();
      if(S.selected>=3&&!S.touch)ctx.translate(0,S.h*(combat.weapon().auto?.07:.155));
      drawBridgeRifle(ctx,S.w,S.h,S.recoil,S.reload>0,S.elapsed,combat.weapon(),S.flash,S.aim);ctx.restore();
     }
     if(S.scope&&!combat.weapon().auto)BridgeWeaponArt.ads(ctx,combat.weapon(),S.aim.x,S.aim.y,Math.min(S.w*.34,S.h*.46));
     Jiahao.draw(ctx);
   }
   if(S.mode!=='menu'){campaign.drawScreen(ctx,cam);combat.drawScreen(ctx,cam);EnemySkills.draw(ctx,cam);if(!campaign.busy()&&!S.phone&&!S.targeting&&!S.duck)drawReticle();}
 }
 function drawReticle(){const{x,y}=S.aim;ctx.save();ctx.translate(x,y);ctx.strokeStyle=S.scope?'#e24b3f':window.Jiahao?.gold?'#ffcf52':'#fff7d9';ctx.lineWidth=S.scope?1.3:1.2;ctx.shadowColor='#000';ctx.shadowBlur=3;ctx.beginPath();if(S.scope&&!combat.weapon().auto){ctx.moveTo(-4,0);ctx.lineTo(4,0);ctx.moveTo(0,-4);ctx.lineTo(0,4);}else if(!S.scope){const gap=5+S.recoil*8;ctx.moveTo(-gap-9,0);ctx.lineTo(-gap,0);ctx.moveTo(gap,0);ctx.lineTo(gap+9,0);ctx.moveTo(0,-gap-9);ctx.lineTo(0,-gap);ctx.moveTo(0,gap);ctx.lineTo(0,gap+9);}ctx.stroke();if(S.hitMark>0){ctx.strokeStyle=S.hitType==='head'?'#ffd177':'#fff';ctx.lineWidth=2.5;ctx.beginPath();for(const [a,b]of[[-1,-1],[1,1],[1,-1],[-1,1]]){ctx.moveTo(a*7,b*7);ctx.lineTo(a*14,b*14);}ctx.stroke();}ctx.restore();}
 function drawDebug(cam){ctx.lineWidth=1.4/cam.scale;ctx.font=`${12/cam.scale}px monospace`;for(const c of S.scene.covers){BridgeSoldier.polygon(ctx,c.poly);ctx.fillStyle='#e3503522';ctx.fill();ctx.strokeStyle='#f57e64';ctx.stroke();ctx.fillStyle='#fff1cf';ctx.fillText(c.name,c.poly[0][0],c.poly[0][1]-4);}
   for(const r of S.scene.routes){ctx.strokeStyle='#8dffcb';ctx.beginPath();r.points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke();r.points.forEach((p,i)=>{ctx.fillStyle=i===0?'#f6da77':'#76f1b8';ctx.beginPath();ctx.arc(p[0],p[1],i===0?5:2,0,Math.PI*2);ctx.fill();});ctx.fillStyle='#c9ffe5';ctx.fillText(r.name,r.points[0][0],r.points[0][1]+15);}
   for(const e of S.enemies){if(e.skin){ctx.strokeStyle='#88eeff';for(const p of BridgeOperators.parts(e))ctx.strokeRect(p.x,p.y,p.w,p.h);const a=BridgeOperators.anchors(e);ctx.strokeStyle='#ffdd55';ctx.beginPath();ctx.arc(a.eye.x,a.eye.y,e.h*.065,0,6.29);ctx.stroke();}else for(const s of C.shapes(e)){if(s.zone==='gear')continue;BridgeSoldier.path(ctx,s);ctx.strokeStyle=s.zone==='head'?'#ffdd55':'#88eeff';ctx.stroke();}ctx.fillStyle='#e9fff1';ctx.fillText(`${e.id} ${e.dead?'倒地':e.wait>0?'停留':e.panic?'撤离':'巡逻'}`,e.x+15,e.y-e.h);}
 }
 function setPhone(show){if(show)Jiahao.cancel();window.BridgeTouch?.cancel();if(show)campaign.closeLoot(true);S.held=false;S.phone=show;S.scope=false;if(show)S.targeting=false;$('phone').hidden=!show;canvas.style.cursor=show?'default':S.mode==='playing'?'none':'default';$('phone-toggle').style.borderColor=show?'#efc57a':'';if(show)showFeed(S.feed);else $('local-video').pause();updateHUD();}
 function showFeed(index){const feed=BRIDGE_FEED;S.feed=(index+feed.length)%feed.length;const f=feed[S.feed];$('phone-content').className=f.theme;$('clip-emoji').textContent=f.emoji;$('clip-side').textContent=f.side;$('clip-line').textContent=f.line;$('clip-author').textContent='@'+f.author;$('clip-title').textContent=f.title;$('clip-caption').textContent=f.caption;$('clip-tag').textContent=f.tag;$('clip-index').textContent=`${S.feed+1} / ${feed.length}`;const v=$('local-video');v.pause();v.hidden=!f.video;$('placeholder').hidden=!!f.video;if(f.video){v.src=f.video;v.play().catch(()=>{});}else{v.removeAttribute('src');v.load();}updateLike();}
 function updateLike(){$('like').firstChild.textContent=S.likes[S.feed]?'♥':'♡';$('like').style.color=S.likes[S.feed]?'#ff777f':'#fff';$('like-count').textContent=S.likes[S.feed]?'100+':'99+';}
 function pointer(e){const r=canvas.getBoundingClientRect();S.aim.x=(e.clientX-r.left)*S.w/r.width;S.aim.y=(e.clientY-r.top)*S.h/r.height;}
 canvas.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')pointer(e);});canvas.addEventListener('mousedown',e=>{if(S.mode!=='playing'||campaign.busy())return;pointer(e);sound.init();if(e.button===2){Jiahao.cancel();if(S.targeting)S.targeting=false;else if(!S.phone&&!S.reload&&!S.duck)S.scope=!S.scope;else S.scope=false;e.preventDefault();}else if(e.button===0){if(S.targeting)combat.launch(C.toWorld(S.aim,camera()));else if(!S.phone){S.held=combat.weapon().auto;shoot();}}});window.addEventListener('mouseup',e=>{if(e.button===0)S.held=false;});window.addEventListener('pointercancel',()=>{S.held=false;S.scope=false;});window.addEventListener('contextmenu',e=>e.preventDefault());
 window.addEventListener('keydown',e=>{if(e.target instanceof HTMLInputElement||e.target instanceof HTMLSelectElement)return;if(['Escape','KeyR','KeyQ','KeyE','KeyX','KeyU','Space','Digit1','Digit2','F3','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();if(e.repeat)return;if(campaign.key(e.code)){e.preventDefault();return;}if(e.code==='Escape'){if(S.targeting){S.targeting=false;return;}if(S.mode==='playing')pause();else if(S.mode==='paused')resume();return;}if(e.code==='F3')return;if(S.mode!=='playing')return;if(e.code==='KeyR')reload();if(e.code==='Digit1'){S.targeting=false;setPhone(false);}if(e.code==='KeyU')combat.upgrade();if(e.code==='KeyE')campaign.toggleBag();if(e.code==='Space'){S.held=false;S.duck=!S.duck;S.scope=false;S.targeting=false;}if(e.code==='Digit2')setPhone(!S.phone);if(S.phone&&e.code==='ArrowUp')showFeed(S.feed-1);if(S.phone&&e.code==='ArrowDown')showFeed(S.feed+1);});
 window.addEventListener('keyup',()=>{});
 let wheelAt=0,swipeY=0;$('phone').addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();if(S.mode==='playing'&&performance.now()-wheelAt>280){showFeed(S.feed+(e.deltaY>0?1:-1));wheelAt=performance.now();}},{passive:false});$('phone-content').addEventListener('pointerdown',e=>swipeY=e.clientY);$('phone-content').addEventListener('pointerup',e=>{if(Math.abs(e.clientY-swipeY)>45)showFeed(S.feed+(e.clientY<swipeY?1:-1));});$('phone').addEventListener('pointerdown',e=>e.stopPropagation());
 $('start').onclick=()=>start();$('pause').onclick=()=>pause();$('fullscreen').onclick=()=>requestFull();$('resume').onclick=()=>resume();$('resume-full').onclick=()=>resume(true);$('restart-pause').onclick=()=>start(S.selected,false);$('restart-result').onclick=()=>start(S.selected,false);$('return-menu').onclick=menu;$('result-menu').onclick=menu;$('phone-toggle').onclick=()=>{if(S.mode==='playing')setPhone(!S.phone);};$('phone-close').onclick=()=>setPhone(false);$('next-clip').onclick=()=>showFeed(S.feed+1);$('prev-clip').onclick=()=>showFeed(S.feed-1);$('like').onclick=()=>{S.likes[S.feed]=!S.likes[S.feed];updateLike();};$('volume').oninput=e=>{sound.setVolume(Number(e.target.value)/100);$('volume-value').textContent=e.target.value+'%';};$('debug-toggle').onchange=e=>S.debug=e.target.checked;
 let wasFullscreen=!!document.fullscreenElement;document.addEventListener('fullscreenchange',()=>{const now=!!document.fullscreenElement;if(wasFullscreen&&!now)pause('已退出全屏，行动计时已暂停。');wasFullscreen=now;resize();});window.addEventListener('resize',resize);window.visualViewport?.addEventListener('resize',resize);window.addEventListener('blur',()=>{S.scope=false;pause('窗口已失去焦点，行动计时已暂停。');});document.addEventListener('visibilitychange',()=>{if(document.hidden)pause('页面已切到后台，行动计时已暂停。');});$('local-video').addEventListener('error',()=>{$('local-video').hidden=true;$('placeholder').hidden=false;});

 function selectCharacter(id){if(!BRIDGE_CONFIG.characters.some(c=>c.id===id)||window.BridgeMilestones?.beforeSelect(id)===false)return;S.character=id;document.querySelectorAll('.character-card').forEach(b=>{const active=b.dataset.id===id;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active));});}
 for(const char of BRIDGE_CONFIG.characters){const b=document.createElement('button');b.className='character-card';b.dataset.id=char.id;b.innerHTML='<img src="'+(char.id==='basic'?'assets/operators/vyron.webp':'assets/operators/uluru.webp')+'" alt=""><div><b>'+char.name+'</b><small>'+char.description+'</small></div>';b.onclick=()=>selectCharacter(char.id);$('character-grid').append(b);}selectCharacter('basic');
 $('upgrade').onclick=()=>combat.upgrade();$('skill-q').onclick=()=>combat.toggleMissile();$('skill-e').onclick=()=>combat.deploy();
 function updateCombatHUD(){const w=combat.weapon();$('weapon-name').textContent=w.name;$('weapon-lineup').textContent=BRIDGE_CONFIG.weapons.map(g=>g.name).join(' · ');$('weapon-source').textContent=(BridgeWeaponArt.images[w.id+'-hip']?(w.artLabel||'持枪：实机截图'):'持枪：临时外观（非原版）')+' · '+(sound.shotStatus(w)==='recording'?'枪声：本地录音':sound.shotStatus(w)==='synth'?'枪声：本地合成手枪声':sound.shotStatus(w)==='failed'?'原枪声载入失败':'原枪声待补');$('weapon-kind').textContent=w.kind+' · '+Math.round(w.damage*(S.damageMultiplier||1)*(S.jiaRush?1.5:1))+' 伤害';$('ammo-max').textContent='/ '+String(w.mag).padStart(2,'0');$('hp-value').textContent=Math.ceil(S.hp??100);$('hp-fill').style.width=((S.hp??100)/(S.maxHp||100)*100)+'%';$('hp-panel').classList.toggle('danger',S.hp<=30);$('upgrade').disabled=S.mode!=='playing';$('upgrade').title='军械库 · U 换枪';if(!$('upgrade').dataset.set){$('upgrade').dataset.set=1;$('upgrade').innerHTML='<kbd>U</kbd> 更换武器';}$('skills').hidden=S.character!=='uluru';$('skill-q').disabled=!!S.missile||S.missileCD>0||S.duck;$('q-state').textContent=S.targeting?'瞄准中':S.missileCD>0?Math.ceil(S.missileCD)+'s':'就绪';$('skill-e').disabled=S.barrierCD>0;$('e-state').textContent=S.barrier?Math.ceil(S.barrier.hp)+' 耐久':S.barrierCD>0?Math.ceil(S.barrierCD)+'s':'就绪';$('damage-overlay').style.opacity=S.mode==='playing'?Math.min(1,(S.damageFlash||0)*2):0;$('incoming').textContent=S.damageDirection<0?'◀ 左侧来弹':S.damageDirection>0?'右侧来弹 ▶':'▼ 正面来弹';$('combat-hint').textContent=S.duck?'掩护中 · 脱战恢复至 60% 生命':S.targeting?'左键发射 · Q / 右键取消':S.barrier?'速凝掩体 · 从中央窗口射击':'点按空格升起掩护';}

 let last=performance.now();function frame(now){const dt=Math.min((now-last)/1000,.1);last=now;update(dt);window.BridgeTouch?.tick();window.BridgeMusic?.tick();window.BridgeAccess?.tick();render();requestAnimationFrame(frame);}resize();requestAnimationFrame(frame);
 /* 本地版：尽可能屏蔽右键菜单、鼠标侧键/中键、触屏边缘滑动/下拉刷新/双指缩放/后退等浏览器手势；手机面板内部滚动保留。 */
 (function(){
  const inNode=(el,node)=>{let t=el;while(t){if(t===node)return true;t=t.parentNode;}return false;};
  const phoneEl=$('phone'),canvasEl=canvas;
  const inPhone=el=>inNode(el,phoneEl);
  const guard=e=>{try{e.preventDefault();e.stopPropagation();}catch{}};
  const sideBtn=e=>e.button===1||e.button===3||e.button===4;
  // 右键菜单 / 中键侧键：在捕获阶段拦截；右键(button2)只阻止默认菜单，不拦截游戏自身的开镜切换
  for(const evt of ['contextmenu'])window.addEventListener(evt,guard,true);
  for(const evt of ['mousedown','mouseup','auxclick','pointerdown','pointerup']){
   window.addEventListener(evt,e=>{if(sideBtn(e))guard(e);else if(e.button===2)e.preventDefault();},true);
  }
  // 滚轮（手机面板内除外）
  window.addEventListener('wheel',e=>{if(!inPhone(e.target))e.preventDefault();},{passive:false,capture:true});
  // 触屏：下拉刷新 / 边缘滑动 / 双指缩放手势（手机面板内除外）
  const touchOk=e=>{if(inPhone(e.target))return true;const t=e.target;return t&&t.closest&&t.closest('button,input,select,a,.touch-button,#input-settings,#mobile-tools,.hud-actions');};
  for(const evt of ['touchstart','touchmove','touchend','touchcancel']){
   document.addEventListener(evt,e=>{if(inPhone(e.target)||touchOk(e))return;guard(e);},{passive:false,capture:true});
  }
  for(const evt of ['gesturestart','gesturechange','gestureend'])document.addEventListener(evt,guard,true);
  document.addEventListener('dragstart',guard,true);
  document.addEventListener('selectstart',guard,true);
  document.addEventListener('drop',guard,true);
  // 浏览器后退快捷键
  window.addEventListener('keydown',e=>{
   if(e.altKey&&['ArrowLeft','ArrowRight','BrowserBack','BrowserForward'].includes(e.code)){guard(e);return;}
   if(['BrowserBack','BrowserForward'].includes(e.code))guard(e);
  },true);
  // 样式层：禁止滚动回弹、触屏默认手势、文本选择
  document.documentElement.style.overscrollBehavior='none';
  document.body.style.overscrollBehavior='none';
  document.documentElement.style.touchAction='none';
  document.body.style.touchAction='none';
  canvasEl.style.touchAction='none';
  document.documentElement.style.userSelect='none';
  document.body.style.userSelect='none';
  // 历史栈：拦截后退导航
  try{history.pushState(null,'',location.href);}catch{}
  window.addEventListener('popstate',e=>{try{history.pushState(null,'',location.href);}catch{};});
  window.addEventListener('pageshow',e=>{try{history.pushState(null,'',location.href);}catch{};});
 })();
 // Local debug/QA surface. Campaign progress uses browser localStorage; no network or AI calls.
 window.BridgeGame={sound,updateHUD,state:S,combat,campaign,selectCharacter,start,spawn,update,render,shoot,reload,pause,resume,menu,setPhone,showFeed,resize,requestFull,notice,camera,base,selectScene,finish,aimWorld(p){const q=C.toScreen(p,base());S.aim.x=q.x;S.aim.y=q.y;},setScope(v){S.scope=v;},ready:()=>S.ready};
})();
