// All combat values are designed for this minigame; they are not official stats.
window.BRIDGE_CONFIG={
 weapons:[
 {id:'r93',name:'R93',kind:'基础栓动',tier:'sniper',damage:100,head:1,interval:.95,mag:5,reload:2.2,zoom:2.4,recoil:1,farFactor:1,cost:0,tint:'#575d49',barrel:1,stock:0,hip:'assets/weapon/93r-hip.webp',hipHeight:.46,muzzle:[.4051,.2326],artLabel:'持枪/原声参考：SV-98',ads:null,shotAudio:'assets/audio/original/recording-153813-sv98-shot.wav'},
 {id:'m700',name:'M700',kind:'强化栓动',tier:'sniper',damage:100,head:1,interval:.85,mag:6,reload:2,zoom:3.5,recoil:.85,farFactor:1,cost:200,tint:'#705c42',barrel:1.18,stock:1,hip:'assets/weapon/m700-hip.webp',hipHeight:.48,muzzle:[.1771,.2692],artLabel:'持枪：M700 实机截图',ads:null,shotAudio:null},
 {id:'sr25',name:'SR-25',kind:'半自动连狙',tier:'rifle',damage:50,head:2,interval:.23,mag:12,reload:1.8,zoom:2.0,recoil:.32,farFactor:1,cost:350,tint:'#3c454b',barrel:.82,stock:2,semi:true,hip:'assets/weapon/sr25-hip.webp',hipHeight:.42,muzzle:[.3532,.2191],artLabel:'持枪：SR-25 实机录屏',ads:null,shotAudio:'assets/audio/original/recording-153937-shot.wav'},
 {id:'awm',name:'AWM',kind:'重甲终结者',tier:'sniper',damage:100,head:1,interval:.9,mag:8,reload:2,zoom:4.5,recoil:1.25,farFactor:1,cost:450,tint:'#777c50',barrel:1.4,stock:3,heavy:true,hip:'assets/weapon/apw-hip.webp',hipHeight:.48,muzzle:[.3275,.2681],artLabel:'持枪参考：用户图二',ads:null,shotAudio:'assets/audio/original/recording-153813-shot.wav'}
 ],
 characters:[{id:'basic',name:'基础角色',portrait:'assets/operators/basic.svg',description:'专注精准射击。',skills:[]},{id:'uluru',name:'乌鲁鲁',portrait:'assets/operators/portrait-uluru.webp',description:'生命 +100 · 护甲 +50 · 伤害 +30% · 双技能。',skills:['missile','barrier'],hpBonus:100,armorBonus:50,damageMultiplier:1.3,cooldownMultiplier:.8}],
 milestones:{uluruKills:5,awpKills:15,welfareKills:30,video:'BV1aWUqzwEvv',awpAuthor:'172809260',welfareAuthor:'301453320',welfare:{hp:50,armor:30,damage:1.2,reload:.85,interval:.9,cooldown:.85},minionRoles:['patrol','guard','transport','radio','elite']},
 enemy:{hp:100,reaction:[2.8,4.1],aim:1.05,fireGap:2.6,accuracy:.48,damage:12,coverDamage:24,retreatSpeed:1.55},
 skills:{missile:{cooldown:22,flight:.9,radius:110,damage:150},barrier:{cooldown:34,duration:18,hp:144}},
 player:{hp:240,duckTime:.16,damageGrace:.8,regenDelay:5,regenRate:7,regenCap:.6},
 tactics:{
 peek:{name:'探头撤退',burst:1,gap:3.1,shift:0},
 hold:{name:'定点架枪',burst:0,gap:3.2,shift:0},
 flank:{name:'移动交火',burst:2,gap:2.9,shift:1.8},
 runner:{name:'快速穿越',burst:0,gap:4,shift:0}
 },
 rewards:{chainWindow:12,chainBonus:25,chainCap:100,rallyEvery:5,rallyCredits:100,rallyHeal:15}
};

const guns=BRIDGE_CONFIG.weapons;
guns[1].shotAudio=guns[0].shotAudio;
guns[1].artLabel='M700 实机截图 · SV-98 录音';
guns[3].artLabel='AWP 实机素材';
guns.push(
 {...guns[3],id:'awp',name:'AWP',kind:'15 杀奖励狙击',damage:360,interval:.75,mag:10,reload:1.7,zoom:4.2,recoil:.9,artLabel:'AWP 实机素材'},
 {id:'m7',name:'M7',kind:'战斗步枪',tier:'rifle',damage:50,head:2,interval:.0923,mag:45,reload:2.35,zoom:1.25,recoil:.35,farFactor:.94,auto:true,barrel:1,tint:'#8a6da8',hip:'assets/weapon/m7-hip.webp',ads:'assets/weapon/m7-ads.webp',hipHeight:.466,muzzle:[.13,.245],artLabel:'M7 · 持枪、开镜与枪声均取自实机录屏',shotAudio:'assets/audio/original/range-m7.wav',shotGain:.8},
 {id:'m14',name:'M14',kind:'射手步枪',tier:'rifle',damage:50,head:2,interval:.103,mag:30,reload:2.1,zoom:1.25,recoil:.45,farFactor:1,auto:true,barrel:1.12,tint:'#313238',hip:'assets/weapon/m14-hip.webp',ads:'assets/weapon/m14-ads.webp',hipHeight:.51,muzzle:[.06,.329],artLabel:'M14 · 持枪、开镜与枪声均取自实机录屏',shotAudio:'assets/audio/original/range-m14.wav',shotGain:.87}
);
guns.push({...guns[3],id:'barrett',name:'巴雷特',kind:'反器材狙击',tier:'sniper',damage:100,head:1,interval:.8,mag:10,reload:2.3,zoom:4.8,recoil:1.3,hip:'assets/weapon/barrett-hip.webp',hipHeight:.45,muzzle:[.1243,.3238],artLabel:'巴雷特 · 实机截图与原声',shotAudio:'assets/audio/original/recording-153742-shot.wav'});
guns.unshift({id:'g17',name:'G17',kind:'手枪',tier:'pistol',damage:20,head:1.7,interval:.18,mag:12,reload:1.6,zoom:1.0,recoil:.5,farFactor:1,cost:0,semi:true,hip:null,hipHeight:.34,muzzle:[.14,.42],artLabel:'G17 手枪（本地绘制）',synth:'pistol',shotAudio:null});
for(const gun of guns)gun.cost=0;
