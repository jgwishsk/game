(function(root){
 const F=root.BRIDGE_CAMPAIGN,L=root.BRIDGE_LOOT;
 const integer=(v,max=1e10)=>Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0;
 const capOf=id=>{const u=F.upgrades.find(x=>x.id===id);return u&&Number.isFinite(u.cap)?u.cap:Infinity;};
 function fresh(){return {version:1,balance:0,unlocked:F.chapters.length,completed:[],levels:Object.fromEntries(F.upgrades.map(u=>[u.id,0])),pity:0,challenge:0,lastSettled:''};}
 function clean(raw){const p=fresh();if(!raw||raw.version!==1)return p;p.balance=integer(raw.balance);p.completed=[...new Set((Array.isArray(raw.completed)?raw.completed:[]).filter(n=>Number.isInteger(n)&&n>=0&&n<F.chapters.length))];for(const u of F.upgrades)p.levels[u.id]=integer(raw.levels?.[u.id],capOf(u.id));p.pity=integer(raw.pity,L.pity-1);p.challenge=integer(raw.challenge,8);p.lastSettled=typeof raw.lastSettled==='string'?raw.lastSettled.slice(0,80):'';return p;}
 function stats(p){const l=p.levels;
  const maxHp=100+Math.min(5,l.health)*10;
  const maxArmor=60+Math.min(4,l.armor)*10;
  return {capacity:8+l.pack*2,maxHp,maxArmor,armor:maxArmor,meds:1+l.meds,weapon:0,
   reload:Math.max(.5,1-l.weapon*.10),cooldown:Math.max(.5,1-l.skill*.10)};}
 function price(p,id){const u=F.upgrades.find(x=>x.id===id);if(!u)return null;if(p.levels[id]>=u.cap)return null;return u.cost;}
 function purchase(p,id){const cost=price(p,id);if(cost===null||p.balance<cost)return null;const q=clean(p);q.balance-=cost;q.levels[id]++;return q;}
 function bank(p,run,success){if(run.settled||p.lastSettled===run.id)return null;const q=clean(p);q.lastSettled=run.id;q.pity=run.pity;let gain=0;if(success){gain=run.pack.reduce((a,x)=>a+x.value,0)+(run.early?0:run.chapter.bonus);if(!run.early&&!q.completed.includes(run.index))q.completed.push(run.index);q.balance+=gain;}return {profile:clean(q),gain};}
 function roll(run,enemy,random=Math.random){const role=F.roles[enemy.role]||F.roles.patrol,items=[];const factor=1+run.index*.16+run.challengeLevel*.10+(enemy.raidHeat||0)*.06;
  const make=(base)=>({...base,uid:run.id+'-'+(++run.itemSeq),value:Math.round(base.value*factor/10)*10});
  for(let i=0;i<role.loot;i++){const high=['elite','captain','boss'].includes(enemy.role),r=random();let tier=r<.35?0:r<.65?1:r<.85?2:r<.95?3:r<.99?4:5;
   if(high)tier=Math.min(5,tier+1);if(run.index>=3&&random()<.3)tier=Math.min(5,tier+1);
   if(enemy.task&&i===0)tier=enemy.role==='boss'?5:Math.max(3,tier);items.push(make(L.items[tier]));}
  run.pity++;if(!items.some(x=>x.rarity>=4)&&run.pity>=L.pity)items[0]=make(L.items[3]);if(items.some(x=>x.rarity>=4))run.pity=0;
  items.push(make(L.items[6]));if(enemy.role!=='patrol')items.push(make(L.items[7]));return items;}
 root.BridgeCampaignModel={fresh,clean,stats,price,purchase,bank,roll};
})(typeof window!=='undefined'?window:globalThis);
