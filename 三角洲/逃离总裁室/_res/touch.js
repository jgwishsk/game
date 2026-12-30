(function(){
 'use strict';
 const g=BridgeGame,S=g.state,C=BridgeCore,$=id=>document.getElementById(id),canvas=$('game');
 const storageKey='executive-free-controls-v2',defaults={mode:'auto',layout:'thumbs',hip:100,ads:60,size:100,holdFire:true};
 let settings={...defaults},active=false,seenTouch=false,look=null,fire=null,settingsOpen=false,resumeAfterSettings=false,lastMode=S.mode,lastPhone=false,lastBusy=false,saveMessage='',orientationDismissed=false;
 const coarse=matchMedia('(pointer: coarse)'),portrait=()=>innerHeight>innerWidth;
 function clean(raw){const value={...defaults};if(!raw||typeof raw!=='object')return value;if(['auto','touch','mouse'].includes(raw.mode))value.mode=raw.mode;if(['thumbs','claw'].includes(raw.layout))value.layout=raw.layout;for(const [k,min,max] of [['hip',25,250],['ads',10,150],['size',85,125]])if(Number.isFinite(raw[k]))value[k]=Math.round(C.clamp(raw[k],min,max));if(typeof raw.holdFire==='boolean')value.holdFire=raw.holdFire;return value;}
 try{settings=clean(JSON.parse(localStorage.getItem(storageKey)));}catch{}
 document.body.insertAdjacentHTML('beforeend',`
 <section id="mobile-controls" hidden aria-label="触屏战斗控制">
  <div id="m-look" aria-label="滑动瞄准区"><span id="m-look-caption">在此滑动瞄准</span><small>左手开火 · 右手滑动 · 点按开镜</small></div>
  <span id="touch-guide">右手划屏瞄准 · 左手开火</span>
  <button id="m-fire" class="touch-button fire-button" aria-label="开火，按住连续射击"><span>◎</span><b>开火</b></button>
  <button id="m-scope" class="touch-button" aria-label="切换开镜" aria-pressed="false">开镜</button>
  <button id="m-cover" class="touch-button" aria-label="切换掩护" aria-pressed="false">掩护</button>
  <button id="m-reload" class="touch-button">换弹</button>
  <button id="m-recover" class="touch-button">回收</button>
  <button id="m-tools" class="touch-button" aria-expanded="false">更多</button>
  <button id="m-extract" class="touch-button" hidden>撤离</button>
  <button id="m-cancel" class="touch-button" hidden>返回武器</button>
 </section>
 <section id="mobile-tools" hidden aria-label="战斗工具"><header><b>战斗仍在继续</b><button id="m-close-tools" aria-label="关闭战斗工具">×</button></header><p id="m-status"></p><div>
  <button id="m-upgrade">更换武器</button><button id="m-rewards">成长奖励</button>
  <button id="m-med">医疗</button><button id="m-repair">修甲</button><button id="m-q">干员技能</button><button id="m-e" hidden>速凝掩体</button><button id="m-bag">背包</button><button id="m-phone">刷手机</button><button id="m-events">特殊事件</button><button id="m-extra">追加精英队</button>
  <button id="m-access">射击权限</button><button id="m-settings">灵敏度</button><button id="m-fullscreen">全屏</button>
 </div></section>
 <section id="input-settings" class="overlay" hidden role="dialog" aria-modal="true" aria-labelledby="input-title"><div class="input-dialog">
  <header><div><small>CONTROL / 灵敏度</small><h2 id="input-title">操作设置</h2></div><button id="close-input-settings" aria-label="关闭操作设置">完成</button></header>
  <p>触屏使用相对划动：手指落下不会让准星跳位。瞄准区不触发射击，双指可同时瞄准与开火。</p>
  <div class="input-selects"><label>操作方式<select id="input-mode"><option value="auto">自动识别设备</option><option value="touch">触屏按钮</option><option value="mouse">鼠标键盘</option></select></label>
  <label>触屏布局<select id="touch-layout"><option value="thumbs">双指 · 左下开火</option><option value="claw">三指 · 左上开火</option></select></label></div>
  <label class="input-range">普通瞄准灵敏度 <output id="hip-value"></output><input id="hip-sensitivity" type="range" min="25" max="250" step="5" aria-label="普通瞄准灵敏度"></label>
  <label class="input-range">开镜灵敏度 <output id="ads-value"></output><input id="ads-sensitivity" type="range" min="10" max="150" step="5" aria-label="开镜灵敏度"></label>
  <label class="input-range">触屏按键大小 <output id="size-value"></output><input id="touch-size" type="range" min="85" max="125" step="5" aria-label="触屏按键大小"></label>
  <label class="input-checkbox"><input id="hold-fire" type="checkbox">按住开火键持续射击（遵守枪械射速）</label>
  <div id="sensitivity-test" aria-label="划动试手感区域"><span>在这里划动试手感</span><i id="test-dot"></i></div><label class="input-checkbox"><input id="test-ads" type="checkbox">试用开镜手感（按当前枪械倍率）</label>
  <footer><button id="reset-input-settings">恢复默认</button><span id="input-save-state">设置保存在本机，不影响任务存档。</span></footer>
 </div></section>
 <aside id="orientation-tip" hidden aria-label="横屏游玩建议"><span>↻ 推荐横屏 · 竖屏也能玩</span><button id="rotate-full">试试横屏</button><button id="dismiss-orientation" aria-label="关闭横屏建议">×</button></aside>`);
 $('menu').querySelector('.menu-top').insertAdjacentHTML('beforeend','<button id="menu-input-settings">操作设置</button>');
 document.querySelector('.hud-actions').insertAdjacentHTML('afterbegin','<button id="hud-input-settings" aria-label="打开操作与灵敏度设置">设置</button>');
 $('pause-screen').querySelector('.debug-setting').insertAdjacentHTML('beforebegin','<button id="pause-input-settings">操作与灵敏度</button>');
 $('mission-panel').insertAdjacentHTML('beforeend','<span id="m-mission-step"></span>');
 let toolsOpen=false;
 const busy=()=>g.campaign.busy(),playing=()=>S.mode==='playing'&&!settingsOpen;
 function hint(text){if(!active)return text;for(const [from,to]of [['按住空格','点「掩护」'],['松开空格','点「探头」'],['空格掩护','点「掩护」'],['按 1 返回战斗','点「返回武器」'],['H 使用医疗包','在「更多」中使用医疗包'],['H 补满生命','在「更多」中用医疗包补满生命'],['按 U 装备','在「更多」中升级'],['左键指定目标发射，Q / 右键取消','划屏选择目标，点「发射」；点「取消技能」退出'],['按 B 取用','在「更多 → 背包」中取用'],['按 F 回收','点「回收」'],['按 F','点「回收」'],['F 搜包','点「回收」搜包'],['Esc 取消','点「取消读条」取消'],['Esc 关闭','点「返回战斗」关闭']])text=text.split(from).join(to);return text;}
 function save(){try{localStorage.setItem(storageKey,JSON.stringify(settings));saveMessage='已保存到本机';}catch{saveMessage='本次设置已生效；浏览器未允许保存。';}$('input-save-state').textContent=saveMessage;}
 function releaseFire(){const old=fire;fire=null;$('m-fire').classList.remove('pressed');if(old!==null&&$('m-fire').hasPointerCapture?.(old))$('m-fire').releasePointerCapture(old);}
 function cancel(){releaseFire();const old=look;look=null;if(old&&old.surface.hasPointerCapture?.(old.id))old.surface.releasePointerCapture(old.id);}
 function closeTools(){toolsOpen=false;$('mobile-tools').hidden=true;$('m-tools').setAttribute('aria-expanded','false');}
 function refreshSettings(){for(const [id,k]of [['input-mode','mode'],['touch-layout','layout'],['hip-sensitivity','hip'],['ads-sensitivity','ads'],['touch-size','size']])$(id).value=settings[k];$('hold-fire').checked=settings.holdFire;for(const k of ['hip','ads','size'])$(k+'-value').textContent=settings[k]+'%';}
 function apply(){const next=settings.mode==='touch'||(settings.mode==='auto'&&coarse.matches);if(next!==active){cancel();active=next;S.touch=active;$(active?'mobile-controls':'hud').append($('jh-play'));S.scope=false;document.body.classList.toggle('touch-ui',active);g.resize();}document.body.classList.toggle('touch-claw',settings.layout==='claw');document.documentElement.style.setProperty('--touch-scale',settings.size/100);refreshSettings();for(const card of document.querySelectorAll('.character-card')){const char=BRIDGE_CONFIG.characters.find(c=>c.id===card.dataset.id);card.querySelector('small').textContent=active?(char.id==='basic'?'专注射击，点按掩护与换枪。':'更多：巡飞弹与速凝掩体。'):char.description;}document.querySelector('.loot-risk').textContent=active?'敌人仍在行动，可点掩护；任务物品自动收取、不占背包。':'敌人仍在行动。点按空格掩护，Esc 关闭；任务物品自动收取、不占背包。';sync();}
 function onResize(){cancel();closeTools();sync();}
 function openSettings(){if(settingsOpen)return;cancel();closeTools();resumeAfterSettings=S.mode==='playing';if(resumeAfterSettings)g.pause('正在调整操作与灵敏度，战斗已暂停。');settingsOpen=true;$('input-settings').hidden=false;refreshSettings();$('close-input-settings').focus();sync();}
 function closeSettings(){if(!settingsOpen)return;settingsOpen=false;$('input-settings').hidden=true;cancel();if(resumeAfterSettings)g.resume();resumeAfterSettings=false;sync();}
 function allowLook(){return active&&playing()&&!S.phone&&!busy()&&!toolsOpen;}
 function fireOnce(){if(!playing()||toolsOpen||S.phone||busy())return;if(S.targeting){g.combat.launch(C.toWorld(S.aim,g.camera()));releaseFire();return;}g.shoot();}
 for(const surface of [canvas,$('m-look')]){
  surface.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'&&!(active&&e.pointerType==='pen'))return;seenTouch=true;if(settings.mode==='auto'&&!active)apply();e.preventDefault();if(!allowLook()||look)return;look={id:e.pointerId,x:e.clientX,y:e.clientY,surface};surface.setPointerCapture(e.pointerId);},{passive:false});
  surface.addEventListener('pointermove',e=>{if(!look||look.id!==e.pointerId)return;e.preventDefault();if(!allowLook()){cancel();return;}const dx=e.clientX-look.x,dy=e.clientY-look.y;look.x=e.clientX;look.y=e.clientY;const gain=(S.scope?settings.ads/g.combat.weapon().zoom:settings.hip)/100;S.aim.x=C.clamp(S.aim.x+dx*gain,12,S.w-12);S.aim.y=C.clamp(S.aim.y+dy*gain,12,S.h-12);},{passive:false});
 }
 function releasePointer(e){if(look?.id===e.pointerId)look=null;if(fire===e.pointerId)releaseFire();}
 for(const type of ['pointerup','pointercancel','lostpointercapture']){window.addEventListener(type,releasePointer);canvas.addEventListener(type,releasePointer);$('m-fire').addEventListener(type,releasePointer);}
 $('m-fire').addEventListener('pointerdown',e=>{if(!active)return;e.preventDefault();e.stopPropagation();if(fire!==null||!playing()||busy()||S.phone||S.duck||toolsOpen)return;fire=e.pointerId;$('m-fire').setPointerCapture(e.pointerId);$('m-fire').classList.add('pressed');fireOnce();},{passive:false});
 $('m-fire').addEventListener('click',e=>{e.preventDefault();e.stopPropagation();});
 const action=(id,fn)=>{$(id).onclick=e=>{e.preventDefault();e.stopPropagation();if(!playing())return;fn();sync();};};
 action('m-scope',()=>{if(busy()||S.phone||S.duck||S.reload)return;if(S.targeting){S.targeting=false;return;}Jiahao.cancel();S.scope=!S.scope;});
 action('m-cover',()=>{cancel();S.duck=!S.duck;S.scope=false;S.targeting=false;});
 action('m-reload',()=>{g.reload();});
 // Chromium can suppress the synthetic click immediately after a fast aim swipe.
 // Capture a new touch on the actual control, releasing only inside the button.
 const pickup=$('m-recover');
 let pickupFinger=null,lastPickup=-Infinity;
 function pickupNow(){if(!playing()||!active||busy()||S.targeting||S.phone)return;cancel();g.campaign.recover();sync();}
 pickup.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch'||pickup.disabled||pickupFinger!==null)return;
  e.preventDefault();pickupFinger=e.pointerId;pickup.setPointerCapture(e.pointerId);
 });
 pickup.addEventListener('pointerup',e=>{
  if(e.pointerId!==pickupFinger)return;
  pickupFinger=null;lastPickup=performance.now();const b=pickup.getBoundingClientRect();
  if(e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom)pickupNow();
 });
 for(const type of ['pointercancel','lostpointercapture'])pickup.addEventListener(type,e=>{if(e.pointerId===pickupFinger)pickupFinger=null;});
 action('m-recover',()=>{if(performance.now()-lastPickup>500)pickupNow();});
 action('m-extract',()=>g.campaign.extract());
 action('m-tools',()=>{cancel();toolsOpen=!toolsOpen;$('mobile-tools').hidden=!toolsOpen;$('m-tools').setAttribute('aria-expanded',String(toolsOpen));});
 $('m-close-tools').onclick=closeTools;
 action('m-cancel',()=>{cancel();closeTools();g.campaign.closeLoot(true);S.targeting=false;g.setPhone(false);});
 for(const [id,fn]of [['m-med',()=>g.campaign.use('med')],['m-repair',()=>g.campaign.use('repair')],['m-q',()=>window.BridgeDF?.arm()],['m-e',()=>{}],['m-bag',()=>g.campaign.toggleBag()],['m-phone',()=>g.setPhone(!S.phone)],['m-events',()=>FieldEvents.show()],['m-extra',()=>g.campaign.extra()],['m-upgrade',()=>g.combat.upgrade()],['m-rewards',()=>$('hud-rewards').click()],['m-access',()=>$('hud-access').click()],['m-settings',()=>openSettings()],['m-fullscreen',()=>g.requestFull()]])action(id,()=>{cancel();closeTools();fn();});
 for(const id of ['menu-input-settings','hud-input-settings','pause-input-settings'])$(id).onclick=openSettings;
 $('close-input-settings').onclick=closeSettings;
 for(const [id,k]of [['input-mode','mode'],['touch-layout','layout'],['hip-sensitivity','hip'],['ads-sensitivity','ads'],['touch-size','size']])$(id).addEventListener('input',()=>{settings[k]=['hip','ads','size'].includes(k)?Number($(id).value):$(id).value;settings=clean(settings);apply();save();});
 $('hold-fire').onchange=()=>{settings.holdFire=$('hold-fire').checked;save();};
 $('reset-input-settings').onclick=()=>{settings={...defaults};apply();save();};
 $('dismiss-orientation').onclick=()=>{orientationDismissed=true;sync();};$('rotate-full').onclick=()=>{cancel();void g.requestFull(true);};
 window.addEventListener('keydown',e=>{if(window.BridgeMusic?.isOpen)return;if(settingsOpen){e.stopImmediatePropagation();if(e.code==='Escape'){e.preventDefault();closeSettings();}}else if(toolsOpen&&e.code==='Escape'){e.stopImmediatePropagation();e.preventDefault();closeTools();}},true);
 window.addEventListener('blur',cancel);document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel();});coarse.addEventListener?.('change',apply);
 // A local practice pad exercises the same gain without touching the match or firing.
 let testPointer=null,testX=.5,testY=.5;const pad=$('sensitivity-test');
 pad.addEventListener('pointerdown',e=>{e.preventDefault();testPointer={id:e.pointerId,x:e.clientX,y:e.clientY};pad.setPointerCapture(e.pointerId);});
 pad.addEventListener('pointermove',e=>{if(testPointer?.id!==e.pointerId)return;e.preventDefault();const rect=pad.getBoundingClientRect(),gain=$('test-ads').checked?settings.ads/100/g.combat.weapon().zoom:settings.hip/100;testX=C.clamp(testX+(e.clientX-testPointer.x)*gain/rect.width,.03,.97);testY=C.clamp(testY+(e.clientY-testPointer.y)*gain/rect.height,.12,.88);testPointer.x=e.clientX;testPointer.y=e.clientY;$('test-dot').style.left=testX*100+'%';$('test-dot').style.top=testY*100+'%';});for(const event of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(event,()=>testPointer=null);
 function sync(){const show=active&&S.mode==='playing'&&!settingsOpen;$('mobile-controls').hidden=!show;$('jh-play').hidden=active&&(S.phone||busy()||toolsOpen);$('orientation-tip').hidden=!show||!portrait()||orientationDismissed||S.phone||busy();if(!show)closeTools();if(!active)return;for(const id of ['mission-tasks','result-comment']){const el=$(id),t=hint(el.textContent);if(t!==el.textContent)el.textContent=t;}const meter=$('action-meter').querySelector('span');if(meter)meter.textContent=hint(meter.textContent);
  $('m-scope').setAttribute('aria-pressed',String(S.scope));$('m-scope').textContent=S.scope?'收镜':'开镜';$('m-cover').setAttribute('aria-pressed',String(S.duck));$('m-cover').textContent=S.duck?'探头':'掩护';
  $('m-fire').querySelector('b').textContent=S.targeting?'发射':S.reload?'换弹中':'开火';$('m-fire').disabled=!show||S.phone||busy()||S.duck||toolsOpen;
  $('m-scope').disabled=S.phone||busy()||S.duck||S.reload>0;$('m-reload').disabled=S.phone||busy()||S.reload>0;$('m-recover').disabled=S.phone||busy()||S.targeting;$('m-recover').classList.toggle('available',!busy()&&!S.phone&&!!g.campaign.targetBox());
  $('m-cancel').hidden=!S.phone&&!busy()&&!S.targeting;$('m-cancel').textContent=S.targeting?'取消技能':S.itemAction?'取消读条':S.phone?'收起手机':'关闭背包';
  const run=g.campaign.run;$('m-med').textContent='医疗 · '+(run?.supplies.med||0);$('m-repair').textContent='修甲 · '+(run?.supplies.repair||0);$('m-med').disabled=!run?.supplies.med||S.hp>=S.maxHp||busy();$('m-repair').disabled=!run?.supplies.repair||S.armor>=S.maxArmor||busy();
  $('m-mission-step').textContent='击杀 '+S.kills+' · '+hint($('mission-tasks').textContent).replace('下一步：','').trim();
  $('m-upgrade').textContent='换枪 · '+g.combat.weapon().name;$('m-bag').textContent='背包 '+(run?.pack.length||0)+'/'+(run?.capacity||8);$('m-extract').hidden=!show||!g.campaign.objectiveReady();$('m-extract').textContent=run?.extract!=null?'取消撤离 '+Math.ceil(run.extract)+'s':'立即撤离';
  if(toolsOpen){$('m-status').textContent=$('mission-objective').textContent+'\n'+$('mission-progress').textContent+'\n'+hint($('mission-tasks').textContent)+'\n'+$('mission-phase').textContent+' · 携带 '+$('haul-value').textContent+'（撤离后结算）'+(S.welfareActive?'\n全属性福利已生效':'');}
  $('touch-guide').hidden=!(S.targeting||S.phone||S.duck||busy()||S.elapsed<6);
  const df=window.BridgeDF?.state();const aiming=!!df&&df.aiming;$('m-q').textContent=df&&df.cd>0?df.op+' 冷却 '+Math.ceil(df.cd)+'s':'干员技能';$('m-q').disabled=!show||busy()||!!S.duck||!!S.phone||(df&&df.cd>0);$('m-extra').disabled=run?.extract!==null;$('m-phone').textContent=S.phone?'收起手机':'刷手机';
  $('touch-guide').textContent=aiming?'划屏选择技能落点 · 按发射':S.phone?'手机中敌人仍会行动':S.duck?'掩护已开启 · 点「探头」恢复射击':busy()?'搜包 / 使用补给中 · 可点掩护':'划屏瞄准 · '+(settings.layout==='claw'?'左上':'左下')+'开火';
  $('m-look-caption').textContent=S.ribbon?S.ribbon.title:aiming?'滑动选择技能落点':S.phone?'手机中敌人仍在行动':busy()?'可随时关闭面板返回战斗':S.duck?'掩护中 · 点「探头」恢复':'在此滑动瞄准';$('m-look').classList.toggle('inactive',!allowLook());
  $('reload-label').textContent=S.reload?'换弹 '+S.reload.toFixed(1)+'s':g.combat.weapon().auto?'按住开火连射':S.cooldown?(g.combat.weapon().semi?'连狙复位 · 可继续点射':'拉栓中'):(g.combat.weapon().damage+' 伤害 · '+(g.combat.weapon().semi?'半自动连狙':'点按开镜'));$('combat-hint').textContent=S.duck?'掩护中 · 点探头恢复':'点「掩护」躲避来弹';$('phone').querySelector('.phone-hint').textContent='上下滑动切换 · 点击 × 收起';
 }
 function tick(){if(lastMode!==S.mode||lastPhone!==S.phone||lastBusy!==busy()){cancel();closeTools();lastMode=S.mode;lastPhone=S.phone;lastBusy=busy();}
  if(fire!==null){if(!playing()||S.phone||busy()||S.duck||toolsOpen||S.targeting)releaseFire();else if(settings.holdFire&&S.cooldown<=0&&S.reload<=0&&S.ammo>0)g.shoot();}sync();
 }
 window.BridgeTouch={get active(){return active;},get settings(){return {...settings};},get pointers(){return{look:look?.id??null,fire};},get settingsOpen(){return settingsOpen;},cancel,tick,sync,hint,onResize,openSettings,closeSettings,clean,storageKey};
 // Host insets only move controls; the canvas camera and hit coordinates remain unchanged.
 document.body.classList.toggle('toy-app',/BiliApp/i.test(navigator.userAgent));
 if(window.BridgeToy?.host())BridgeToy.ready().then(sdk=>{const accept=state=>{for(const side of ['top','right','bottom','left']){const v=state?.safeArea?.[side];if(Number.isFinite(v)&&v>=0)document.documentElement.style.setProperty('--toy-safe-'+side,Math.min(v,(side==='top'||side==='bottom'?innerHeight:innerWidth)*.45)+'px');}g.resize();};let received=false;try{sdk.onContainerChange?.(state=>{received=true;accept(state);});}catch{}if(sdk.getContainerState)BridgeToy.call(()=>sdk.getContainerState()).then(state=>{if(!received)accept(state);}).catch(()=>{});}).catch(()=>{});
 apply();onResize();
})();

