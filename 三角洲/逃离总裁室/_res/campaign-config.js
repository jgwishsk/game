window.BRIDGE_CAMPAIGN={
 storageKey:'exec-toy-campaign-v1', recovery:1.3, reveal:.28, extraction:6, breather:2, spawnGap:1.05,
 waveTarget:20,
 continuous:{firstWave:.6,firstReinforcement:3,interval:7.5,minInterval:4,heatEvery:40,maxHeat:6,baseCap:4,maxCap:7,queueLimit:10,refillDelay:.65,approachBoost:1.4,boxLimit:24,targetReturn:6},
 supply:{med:{time:2.6,amount:45},repair:{time:2.2,amount:30},limit:30},
 upgrades:[
 {id:'pack',name:'背包扩容',cap:Infinity,step:2,cost:100000,effect:'每级 +2 格背包，无上限'},
 {id:'health',name:'体能训练',cap:5,base:100,step:10,cost:100000,effect:'每级初始生命 +10，上限 150'},
 {id:'armor',name:'初始护甲',cap:4,base:60,step:10,cost:100000,effect:'每级初始护甲 +10，上限 100'},
 {id:'meds',name:'医疗储备',cap:Infinity,step:1,cost:100000,effect:'每级多带 1 个医疗包，无上限'},
 {id:'weapon',name:'战术装填',cap:5,step:.10,cost:100000,effect:'每级缩短 10% 换弹时间，最多 −50%'},
 {id:'skill',name:'技能训练',cap:5,step:.10,cost:100000,effect:'每级冷却缩短 10%，最多 −50%'}
 ],
 chapters:[
 {title:'突破封锁',intro:'击倒两名巡逻兵，瞄准金色菱形按 F 回收通行证。',objective:'击败巡逻队并取得通行证',tasks:['pass'],kills:2,value:0,bonus:600,
 waves:[[{role:'patrol',task:'pass',label:'巡逻队长',required:true,route:0},{role:'patrol',required:true,route:1}]]},
 {title:'截获补给',intro:'拦下两名运输兵，带回两份补给清单和至少 1,600 价值物资。',objective:'取得两份补给清单并带出指定价值',tasks:['manifest-a','manifest-b'],value:1600,bonus:900,
 waves:[[{role:'transport',task:'manifest-a',label:'运输兵 A',route:0},{role:'guard',route:1}],[{role:'transport',task:'manifest-b',label:'运输兵 B',route:1},{role:'guard',route:0}]]},
 {title:'切断增援',intro:'优先击败通讯兵；呼叫完成会招来增援，路线情报仍可回收。',objective:'取得通讯兵携带的路线情报',tasks:['intel'],value:0,bonus:1200,
 waves:[[{role:'radio',task:'intel',label:'通讯兵',route:0},{role:'guard',route:1},{role:'patrol',route:0}]]},
 {title:'拦截护卫队',intro:'突破护卫队，击败装甲队长并回收解锁装置。',objective:'击败护卫队长，取得解锁装置',tasks:['device'],value:0,bonus:1600,
 waves:[[{role:'guard',route:0},{role:'elite',route:1}],[{role:'captain',task:'device',label:'护卫队长',route:0},{role:'guard',route:1}]]},
 {title:'最后撤离',intro:'守住三波进攻，截获最终运输队长的核心货箱后撤离。',objective:'完成三波拦截，回收核心货箱',tasks:['core'],requiresWaves:true,value:0,bonus:2500,
 waves:[[{role:'patrol',route:0},{role:'guard',route:1}],[{role:'elite',route:1},{role:'transport',route:0},{role:'guard',route:1}],[{role:'boss',task:'core',label:'最终运输队长',route:0},{role:'elite',route:1},{role:'guard',route:0}]]}
 ],
 tasks:{pass:'总裁室通行证','manifest-a':'补给清单 A','manifest-b':'补给清单 B',intel:'运输路线情报',device:'货物解锁装置',core:'核心货箱'},
 roles:{
 patrol:{name:'巡逻兵',hp:100,armor:0,speed:.9,shots:1,loot:2},
 guard:{name:'护卫兵',hp:100,armor:15,speed:1,shots:2,loot:2,tactic:'hold'},
 transport:{name:'运输兵',hp:90,armor:0,speed:1.1,shots:0,loot:4,tactic:'runner'},
 radio:{name:'通讯兵',hp:105,armor:10,speed:.8,shots:3,loot:3,callTime:10,tactic:'hold'},
 elite:{name:'精英护卫',hp:125,armor:40,speed:1,shots:2,loot:3},
 captain:{name:'护卫队长',hp:150,armor:55,speed:.8,shots:3,loot:4,tactic:'hold'},
 boss:{name:'运输队长',hp:190,armor:75,speed:.8,shots:3,loot:5,tactic:'hold'}
 }
};
