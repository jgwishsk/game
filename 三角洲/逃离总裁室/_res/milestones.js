(function(){
 'use strict';
 const g=BridgeGame,S=g.state,T=BridgeToy,F=BRIDGE_CONFIG.milestones,$=id=>document.getElementById(id),online=T.host(),awpKey='exec-toy-awp-v1',welfareKey='exec-toy-boost-v1';
 let open='',stage=null,verified=false,verifiedAt=0,checking=null,epoch=0,returnVideo=false,trip=null,tripSeq=0,awpUnlocked=true,appliedRun='',roleMessage='',awpMessage='',resumeAfter=false;
 let actions={liked:false,coined:false,favorited:false};
 let welfareUnlocked=true,welfareMessage='';
 awpUnlocked=true;
 welfareUnlocked=true;
 const roleReady=()=>true;
 const active=()=>g.campaign.run&&!g.campaign.run.settled;
 const exhausted=()=>!!(active()&&S.basicExhausted);
 document.body.insertAdjacentHTML('beforeend',`<section id="milestone-screen" hidden role="dialog" aria-modal="true" aria-labelledby="milestone-title"><div class="milestone-dialog">
 <div class="milestone-art"><div class="milestone-halo"></div><img id="milestone-art" src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" alt="奖励立绘"><div class="milestone-art-label"><small id="milestone-art-kicker">工程干员 / ULURU</small><b id="milestone-art-name">乌鲁鲁</b></div></div>
 <div class="milestone-copy"><header><span id="milestone-eyebrow">5 KILLS / 干员觉醒</span><button id="milestone-close" aria-label="关闭奖励面板">×</button></header>
 <h2 id="milestone-title">基础角色生命值耗尽</h2><p id="milestone-lead"></p><div id="milestone-perks"></div>
 <p id="milestone-message" role="status" aria-live="polite"></p><div class="milestone-buttons"><button id="milestone-visit" class="primary" hidden></button><button id="milestone-verify" hidden></button><button id="milestone-claim" disabled>乌鲁鲁参战</button></div>
 <footer><button id="milestone-back">返回场景选择</button><button id="milestone-other">查看 AWP 奖励</button><span>战斗已暂停 · 本局物资保留</span></footer></div>
 </div></section>`);
 $('character-grid').insertAdjacentHTML('afterend','<button id="menu-rewards" class="rewards-entry">成长奖励 · 15 杀 AWP / 30 杀福利</button>');
 $('hud').querySelector('.hud-actions').insertAdjacentHTML('afterbegin','<button id="hud-rewards" title="成长奖励">奖励</button>');
 function refresh(){
  const role=document.querySelector('.character-card[data-id="uluru"]');if(role){role.classList.toggle('character-locked',!roleReady());const label=role.querySelector('em');if(label)label.textContent=roleReady()?'巡飞弹 · 速凝掩体':'已解锁';role.title=roleReady()?'选择乌鲁鲁出战':'已解锁';role.querySelector('small').textContent=roleReady()?BRIDGE_CONFIG.characters[1].description:'巡飞弹 · 速凝掩体';}
  const kills=stage?.kills||0;$('hud-rewards').textContent=!awpUnlocked?'奖励 '+kills+'/15':!welfareUnlocked?'奖励 '+(stage?.totalKills||0)+'/30':'奖励 ★';
  if(!open)return;if(open==='welfare'){refreshWelfare();return;}const uluru=open==='uluru',ready=uluru?roleReady():awpUnlocked||(trip?.kind==='awp'&&!!trip.ready),same=uluru?S.character==='uluru'&&appliedRun===g.campaign.run?.id:S.rewardWeapon==='awp';
  $('milestone-screen').classList.remove('welfare-reward');
  $('milestone-screen').classList.toggle('awp-reward',!uluru);$('milestone-title').textContent=uluru?(exhausted()?'基础角色生命值耗尽':roleReady()?'乌鲁鲁已解锁':'解锁乌鲁鲁 · 史诗级加强'):(awpUnlocked?'AWP 已解锁':kills>=15?'15 杀达成 · AWP 等你领':'15 杀奖励 · AWP');
  $('milestone-eyebrow').textContent=uluru?'5 KILLS / 干员觉醒':(kills>=15?'15 KILLS / 奖励掉落':'15 KILLS / 成长目标');
  $('milestone-art').src=uluru?'assets/operators/uluru.webp':BRIDGE_CONFIG.weapons.find(w=>w.id==='awp').hip;$('milestone-art').alt=uluru?'乌鲁鲁干员形象':'金色 AWP 第一人称武器';$('milestone-art-kicker').textContent=uluru?'工程干员 / ULURU':'高威力狙击 / AWP';$('milestone-art-name').textContent=uluru?'乌鲁鲁':'AWP';
  $('milestone-lead').textContent=uluru?'乌鲁鲁已解锁，可在下方直接选择参战。':'AWP 已解锁，可在军械库中装备。';
  $('milestone-perks').innerHTML=uluru?'<span><b>+100</b>生命上限</span><span><b>+50</b>初始护甲</span><span><b>+30%</b>全伤害</span><span><b>−20%</b>技能冷却</span><em>巡飞弹 + 速凝掩体 · 参战时满血恢复</em>':'<span><b>360</b>基础伤害</span><span><b>10 发</b>弹匣容量</span><span><b>0.75s</b>射击间隔</span><span><b>4.2×</b>开镜倍率</span><em>领取后可在军械库切换</em>';
  $('triple-progress').hidden=true;
  $('milestone-message').textContent=uluru?(roleMessage||'乌鲁鲁已加入出战名单，可随时切换。'):(awpMessage||(awpUnlocked?'奖励已保存，可在每次出击后从这里装备 AWP。':kills<15?'本局敌兵击杀：'+kills+' / 15；护卫队长和 BOSS 不计入。':'欢迎回来，AWP 已可领取！'));
  $('milestone-visit').hidden=true;
  $('milestone-verify').hidden=true;
  $('milestone-claim').disabled=!ready||!!checking||same||(!uluru&&!awpUnlocked&&kills<15);$('milestone-claim').textContent=same?'已装备':uluru?(ready?'乌鲁鲁参战 · 满血回归':'乌鲁鲁参战'):(ready?(active()?'领取并装备 AWP':'领取 AWP'):'返回游戏后，领取 AWP');
  $('milestone-other').hidden=exhausted();$('milestone-other').textContent=uluru?'查看 AWP 奖励':'查看 30 杀福利';$('milestone-back').textContent=active()?'返回场景选择':'返回';
 }
 function refreshWelfare(){
  const count=stage?.totalKills||0,ready=trip?.kind==='welfare'&&trip.ready;
  $('milestone-screen').classList.remove('awp-reward');$('milestone-screen').classList.add('welfare-reward');
  $('milestone-title').textContent=welfareUnlocked?'全属性福利已生效':count>=F.welfareKills?'30 杀达成 · 全属性加强！':'30 杀福利 · 越战越强';
  $('milestone-eyebrow').textContent='30 KILLS / 全面强化';$('milestone-art').src='assets/operators/uluru.webp';$('milestone-art').alt='乌鲁鲁与全属性福利';$('milestone-art-kicker').textContent='COMBAT BOOST / 老兵福利';$('milestone-art-name').textContent='全面加强';
  $('milestone-lead').textContent='全属性福利已生效，后续出击持续获得加成。';
  const b=F.welfare;$('milestone-perks').innerHTML=`<span><b>+${b.hp}</b>生命上限</span><span><b>+${b.armor}</b>护甲上限</span><span><b>+${Math.round((b.damage-1)*100)}%</b>全伤害</span><span><b>−${Math.round((1-b.reload)*100)}%</b>装填时间</span><span><b>−${Math.round((1-b.interval)*100)}%</b>射击间隔</span><span><b>−${Math.round((1-b.cooldown)*100)}%</b>技能冷却</span><em>领取即补满生命、护甲、弹药 · 加成保存本机</em>`;
  $('triple-progress').hidden=true;$('milestone-verify').hidden=true;
  $('milestone-message').textContent=welfareMessage||(welfareUnlocked?'福利已永久保存，与乌鲁鲁、武器升级同时生效。':count<F.welfareKills?'本局击败敌人：'+count+' / '+F.welfareKills+'；普通兵、精英和队长均计入。':'欢迎回来！全属性补给已准备好。');
  $('milestone-visit').textContent='前往 UP 主主页';$('milestone-visit').disabled=welfareUnlocked||count<F.welfareKills||!!trip?.pending;
  $('milestone-claim').disabled=welfareUnlocked||!ready||count<F.welfareKills;$('milestone-claim').textContent=welfareUnlocked?'已领取 · 加成持续生效':ready?'领取福利 · 满状态回归':'返回游戏后，领取福利';
  $('milestone-other').hidden=exhausted();$('milestone-other').textContent='查看乌鲁鲁';$('milestone-back').textContent=active()?'返回场景选择':'返回';
 }
 function show(kind='uluru'){
  OfficeNavigation.dismiss('milestone');
  if(exhausted())kind='uluru';if(!open)resumeAfter=S.mode==='playing';open=kind;g.setPhone(false);g.campaign.closeLoot(true);g.pause('正在领取成长奖励，战斗已暂停。');window.BridgeTouch?.cancel();$('milestone-screen').hidden=false;document.body.classList.add('milestone-open');refresh();$('milestone-visit').focus();
 }
 function hide(resume=true){OfficeNavigation.dismiss('milestone');returnVideo=false;open='';$('milestone-screen').hidden=true;document.body.classList.remove('milestone-open');if(resume&&resumeAfter&&!exhausted()&&S.mode==='paused')g.resume();resumeAfter=false;}
 function applyRole(full){const st=BridgeCampaignModel.stats(g.campaign.profile),char=BRIDGE_CONFIG.characters.find(c=>c.id===S.character),b=welfareUnlocked?F.welfare:{hp:0,armor:0,damage:1,cooldown:1},hp=st.maxHp,armor=st.maxArmor+(char.armorBonus||0)+b.armor;Object.assign(S,{welfareActive:welfareUnlocked,reloadFactor:st.reload,maxHp:hp,maxArmor:armor,skillFactor:st.cooldown*(char.cooldownMultiplier||1)*b.cooldown,damageMultiplier:(char.damageMultiplier||1)*b.damage});if(full){S.hp=hp;S.armor=st.armor+(char.armorBonus||0)+b.armor;}else{S.hp=Math.min(S.hp,hp);S.armor=Math.min(S.armor,armor);}if(S.character==='uluru')appliedRun=g.campaign.run?.id||'';g.updateHUD();}
 function onStart(){epoch++;trip=null;hide(false);stage={run:g.campaign.run.id,kills:0,totalKills:0,uluruShown:false,awpShown:false,welfareShown:false};S.minionKills=0;S.basicExhausted=false;S.rewardWeapon=null;appliedRun='';awpMessage='';welfareMessage='';applyRole(true);refresh();}
 function abort(){epoch++;trip=null;stage=null;S.basicExhausted=false;hide(false);refresh();}
 function afterKill(e){if(!stage||stage.run!==g.campaign.run?.id||e.milestoneCounted)return;e.milestoneCounted=true;stage.totalKills++;if(F.minionRoles.includes(e.role||'patrol'))stage.kills++;S.minionKills=stage.kills;
  if(stage.kills>=F.awpKills&&!stage.awpShown&&!awpUnlocked){stage.awpShown=true;show('awp');}
  else if(stage.totalKills>=F.welfareKills&&!stage.welfareShown&&!welfareUnlocked){stage.welfareShown=true;show('welfare');}refresh();
 }
 function errorText(e){return ({offline:'本地文件不能核验三连，请在 B 站正式 Toy 中验证。',unauthorized:'请登录 B 站后重新验证。',not_logged_in:'请登录 B 站后重新验证。',denied:'未获得互动查询权限，请重试。',unsupported:'当前环境不支持查询，请使用最新版 B 站 App 打开正式 Toy。',author_mismatch:'视频与 Toy 的发布账号不一致，请联系作者。',not_author:'指定视频不属于当前 Toy 作者，暂不能验证。',video_not_found:'视频可能尚未发布，请在公开后重试。',video_invisible:'视频可能尚未发布，请在公开后重试。',unavailable:'B 站暂未返回三连结果，请稍后重试。',sdk_missing:'平台连接未就绪，请稍后再点一次。',api_timeout:'三连核验超时，请重试。'})[e?.status||e?.type||e?.message]||'暂时无法完成三连核验，请重试。';}
 async function verify(){if(checking)return checking;const token=++epoch;verified=false;actions={liked:false,coined:false,favorited:false};roleMessage='正在查询指定视频的三连状态…';
  checking=(async()=>{try{if(!online)throw Error('offline');const sdk=await T.ready();if(typeof sdk.getVideoUserActions!=='function')throw {status:'unsupported'};const res=await T.call(()=>sdk.getVideoUserActions({videos:[{bvid:F.video}]}));if(token!==epoch)return false;if(!['ok','partial'].includes(res?.status))throw {status:res?.status||'unavailable'};const item=Array.isArray(res.items)&&res.items.find(x=>x.bvid===F.video);if(item?.status!=='ok')throw {status:item?.status||'unavailable'};if(typeof item.liked!=='boolean'||typeof item.favorited!=='boolean'||!Number.isInteger(item.coinCount)||item.coinCount<0)throw {status:'unavailable'};actions={liked:item.liked,coined:item.coinCount>=1,favorited:item.favorited};verified=Object.values(actions).every(Boolean);verifiedAt=performance.now();if(verified&&open==='uluru')OfficeNavigation.dismiss('milestone');roleMessage=verified?'三连验证成功！乌鲁鲁已解锁，点击下方参战。':'还差：'+[['liked','点赞'],['coined','投币'],['favorited','收藏']].filter(([k])=>!actions[k]).map(([,label])=>label).join('、')+'。完成后再验证。';return verified;}catch(e){if(token===epoch){verified=false;roleMessage=errorText(e);}return false;}})();refresh();try{return await checking;}finally{checking=null;refresh();}
 }
 function claimUluru(){if(!roleReady()||checking)return false;if(S.character==='uluru'&&appliedRun===g.campaign.run?.id)return false;g.selectCharacter('uluru');if(active()){applyRole(true);S.basicExhausted=false;S.damageGrace=2.5;S.lastDamageAt=S.elapsed;S.reload=0;S.ammo=g.combat.weapon().mag;S.missileCD=0;S.barrierCD=0;S.ribbon={title:'乌鲁鲁参战',sub:'生命 +100 · 护甲 +50 · 伤害 +30%',life:4};}hide(false);if(active()&&S.mode==='paused')g.resume();g.notice('乌鲁鲁已就位！巡飞弹 + 速凝掩体，火力全面加强。',5);g.updateHUD();refresh();return true;}
 function visitUluru(){
  returnVideo=true;roleMessage='在视频页完成三连后返回，点击「已三连，验证解锁」。';refresh();
  OfficeNavigation.go('uluru').catch(e=>{if(e.message==='cancelled')return;returnVideo=false;roleMessage='视频暂未打开，请稍后重试。';refresh();});
 }
 function tripMessage(kind,message){if(kind==='welfare')welfareMessage=message;else awpMessage=message;}
 function finishTrip(){if(!trip||trip.run!==stage?.run||!trip.accepted||!trip.left||!trip.returned)return;trip.ready=true;trip.pending=false;tripMessage(trip.kind,trip.kind==='welfare'?'欢迎回来！点击领取全属性福利，满状态继续战斗。':'欢迎回来！点击领取 AWP，继续火力压制。');refresh();}
 function visitReward(kind){const welfare=kind==='welfare';if(welfare?(welfareUnlocked||(stage?.totalKills||0)<F.welfareKills):(!awpUnlocked&&(stage?.kills||0)<F.awpKills))return false;const attempt={id:++tripSeq,kind,run:stage?.run,accepted:false,left:false,returned:false,ready:false,pending:true};trip=attempt;tripMessage(kind,'正在前往 UP 主主页，返回即可领取。');refresh();
  OfficeNavigation.go(kind).then(()=>{if(trip!==attempt)return;attempt.accepted=true;attempt.pending=false;finishTrip();refresh();})
   .catch(e=>{if(trip!==attempt)return;trip=null;tripMessage(kind,e.message==='cancelled'?'':'主页暂未打开，请点击按钮重试。');refresh();});return true;
 }
 function visitAWP(){return visitReward('awp');}
 function visitWelfare(){return visitReward('welfare');}
 function claimAWP(){if(!awpUnlocked&&(!(stage?.kills>=F.awpKills)||trip?.kind!=='awp'||!trip.ready||trip.run!==stage.run))return false;if(S.rewardWeapon==='awp'&&active())return false;awpUnlocked=true;try{localStorage.setItem(awpKey,JSON.stringify({claimed:true}));}catch{awpMessage='AWP 已领取；浏览器未允许保存，下次打开需重新领取。';}OfficeArmory.award();if(active()){S.rewardWeapon='awp';S.ammo=g.combat.weapon().mag;S.reload=0;S.cooldown=.25;S.scope=false;S.targeting=false;S.ribbon={title:'AWP 到手！',sub:'360 伤害 · 10 发弹匣 · 4.2 倍开镜',life:4};}hide();g.notice('AWP 已解锁！每次出击后都可从「奖励」中装备。',5);g.updateHUD();refresh();return true;}
 function claimWelfare(){
  if(welfareUnlocked||!(stage?.totalKills>=F.welfareKills)||trip?.kind!=='welfare'||!trip.ready||trip.run!==stage.run||!active())return false;
  welfareUnlocked=true;let saved=true;try{localStorage.setItem(welfareKey,JSON.stringify({claimed:true}));}catch{saved=false;}
  const previousSkill=S.skillFactor;applyRole(true);S.armor=S.maxArmor;S.ammo=g.combat.weapon().mag;S.reload=0;S.cooldown=.25;S.damageGrace=2.5;S.lastDamageAt=S.elapsed;S.missileCD*=S.skillFactor/previousSkill;S.barrierCD*=S.skillFactor/previousSkill;S.scope=false;S.targeting=false;
  S.ribbon={title:'全属性福利已到账！',sub:'满血满甲 · 伤害提升 · 装填 / 射速 / 技能加强',life:4};
  hide();g.notice(saved?'老兵福利已保存！后续出击持续获得全属性加成。':'福利已生效，但浏览器未允许保存；下次打开需要重新领取。',5);g.updateHUD();refresh();return true;
 }
 function away(){if(trip&&!trip.ready){trip.left=true;trip.returned=false;}}
 function back(){if(trip?.left&&!document.hidden){trip.returned=true;finishTrip();}if(returnVideo&&!document.hidden){returnVideo=false;void verify();}}
 window.addEventListener('pagehide',away);window.addEventListener('pageshow',back);window.addEventListener('blur',away);window.addEventListener('focus',back);document.addEventListener('visibilitychange',()=>document.hidden?away():back());
 for(const id of ['menu-rewards','hud-rewards'])$(id).onclick=()=>show(exhausted()?'uluru':stage?.totalKills>=F.welfareKills&&!welfareUnlocked?'welfare':stage?.kills>=F.awpKills||awpUnlocked?'awp':'uluru');
 $('milestone-visit').onclick=()=>open==='uluru'?visitUluru():visitReward(open);$('milestone-verify').onclick=()=>{void verify();};$('milestone-claim').onclick=()=>open==='uluru'?claimUluru():open==='welfare'?claimWelfare():claimAWP();$('milestone-close').onclick=()=>hide();$('milestone-other').onclick=()=>show(open==='uluru'?'awp':open==='awp'?'welfare':'uluru');$('milestone-back').onclick=()=>{if(active())g.menu();else hide(false);};
 window.addEventListener('keydown',e=>{if(!open)return;e.stopImmediatePropagation();if(e.code==='Escape'){e.preventDefault();hide();}if(e.code==='Tab'){const controls=[...$('milestone-screen').querySelectorAll('button:not(:disabled)')].filter(x=>!x.hidden),i=controls.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();controls.at(-1)?.focus();}else if(!e.shiftKey&&(i<0||i===controls.length-1)){e.preventDefault();controls[0]?.focus();}}},true);
 window.BridgeMilestones={onStart,abort,afterKill,show,hide,verify,claimUluru,claimAWP,visitAWP,claimWelfare,visitWelfare,beforeSelect(id){if(id!=='uluru'||roleReady())return true;show('uluru');return false;},blockResume(){if(!exhausted())return false;show('uluru');return true;},get isOpen(){return!!open;},get state(){return{open,kills:stage?.kills||0,totalKills:stage?.totalKills||0,exhausted:exhausted(),uluruUnlocked:roleReady(),actions:{...actions},awpUnlocked,awpClaimReady:awpUnlocked||trip?.kind==='awp'&&!!trip.ready,welfareUnlocked,welfareClaimReady:!welfareUnlocked&&trip?.kind==='welfare'&&!!trip.ready};}};
 refresh();
})();
