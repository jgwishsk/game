window.BridgeSound=class{
constructor(){this.volume=.45;this.ctx=null;this.shots=new Map();this.userClips=new Map();this.buffers=new Map();this.ringing=new Map();this.loading=new Map();}
 loadShots(weapons){
  for(const gun of weapons){
   if(!gun.shotAudio)continue;
   const a=new Audio(gun.shotAudio);a.preload='auto';try{a.load();}catch{};const entry={a,failed:false};
   a.preload='auto';a.onerror=()=>entry.failed=true;
   this.shots.set(gun.id,entry);
  }
 }
 shotStatus(gun){if(gun.synth==='pistol')return 'synth';const e=this.shots.get(gun.id);return this.userClips.has(gun.id)?'recording':!e?'missing':e.failed?'failed':'recording';}
 prime(gun){
  const id=gun.id,c=this.ctx;if(!c||this.buffers.has(id)||this.loading.has(id))return;
  let data=this.userClips.get(id);
  if(!data&&gun.shotAudio.startsWith('data:')){
   const bytes=atob(gun.shotAudio.split(',')[1]);data=new Uint8Array(bytes.length);
   for(let i=0;i<bytes.length;i++)data[i]=bytes.charCodeAt(i);data=data.buffer;
  }
  if(!data)return;
  const stamp=this.userClips.get(id),p=c.decodeAudioData(data.slice(0)).then(buffer=>{
    if(this.userClips.get(id)===stamp)this.buffers.set(id,buffer);
  }).catch(()=>{}).finally(()=>this.loading.delete(id));
  this.loading.set(id,p);
 }
 synthPistol(){
  const c=this.ctx;if(!c||c.state!=='running')return false;
  const t=c.currentTime;
  const n=c.createBufferSource();n.buffer=this.noise;n.playbackRate.value=1.1;
  const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.setValueAtTime(2200,t);bp.frequency.exponentialRampToValueAtTime(500,t+.09);bp.Q.value=.8;
  const ng=c.createGain();ng.gain.setValueAtTime(.5,t);ng.gain.exponentialRampToValueAtTime(.001,t+.09);
  n.connect(bp);bp.connect(ng);ng.connect(this.master);n.start(t);n.stop(t+.1);
  const o=c.createOscillator();o.type='sine';o.frequency.setValueAtTime(170,t);o.frequency.exponentialRampToValueAtTime(55,t+.12);
  const og=c.createGain();og.gain.setValueAtTime(.32,t);og.gain.exponentialRampToValueAtTime(.001,t+.13);
  o.connect(og);og.connect(this.master);o.start(t);o.stop(t+.14);
  return true;
 }
 shot(gun){
  window.BridgeMusic?.duck();
  if(gun.synth==='pistol')return this.synthPistol();
  const e=this.shots.get(gun.id);if(!e)return false;
  const c=this.ctx;
  this.prime(gun);
  if(c&&this.buffers.has(gun.id)){
   const t=c.currentTime,src=c.createBufferSource(),gain=c.createGain(),user=this.userClips.has(gun.id);
   src.buffer=this.buffers.get(gun.id);
   const length=src.buffer.duration,tail=Math.min(length,user?length:gun.tail||length);
   const level=user?1:gun.shotGain??1;
   gain.gain.setValueAtTime(level,t);
   if(tail<length){gain.gain.setValueAtTime(level,t+tail*.28);gain.gain.exponentialRampToValueAtTime(.001,t+tail);}
   if(gun.auto){const prev=this.ringing.get(gun.id);if(prev){prev.gain.gain.cancelScheduledValues(t);prev.gain.gain.setTargetAtTime(.0001,t,.044);}this.ringing.set(gun.id,{src,gain});}src.connect(gain);gain.connect(this.master);src.start(t,0,tail);src.onended=()=>{src.disconnect();gain.disconnect()};
   return true;
  }
  if(this.loading.has(gun.id)&&this.userClips.has(gun.id)){
    this.loading.get(gun.id).then(()=>{if(this.buffers.has(gun.id))this.shot(gun);});return true;
  }
  const node=e.a;try{node.currentTime=0;}catch{};node.volume=Math.min(1,this.volume*(gun.shotGain??1));node.play().catch(()=>{});
  return true;
 }

 init(){try{if(!this.ctx){this.ctx=new(window.AudioContext||window.webkitAudioContext)();this.master=this.ctx.createGain();this.master.connect(this.ctx.destination);this.master.gain.value=this.volume;const c=this.ctx;this.noise=c.createBuffer(1,c.sampleRate,c.sampleRate);const d=this.noise.getChannelData(0);for(const w of BRIDGE_CONFIG.weapons)this.prime(w);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});}catch{}}
 setVolume(v){this.volume=v;if(this.master)this.master.gain.value=v;}
 play(type,pan=0){if(type==='enemyShot'||type==='hurt'||type==='step')window.BridgeMusic?.duck();const c=this.ctx;if(!c||c.state!=='running')return;const t=c.currentTime;
  const tone=(f,end,dur,gain,wave='sine',delay=0)=>{const o=c.createOscillator(),g=c.createGain();o.type=wave;o.frequency.setValueAtTime(f,t+delay);o.frequency.exponentialRampToValueAtTime(end,t+delay+dur);g.gain.setValueAtTime(gain,t+delay);g.gain.exponentialRampToValueAtTime(.0001,t+delay+dur);o.connect(g);g.connect(this.master);o.start(t+delay);o.stop(t+delay+dur);o.onended=()=>{o.disconnect();g.disconnect();};};
  const noise=(dur,gain,f)=>{const s=c.createBufferSource(),g=c.createGain(),filter=c.createBiquadFilter(),p=c.createStereoPanner();s.buffer=this.noise;filter.type='lowpass';filter.frequency.value=f;p.pan.value=pan;s.connect(filter);filter.connect(g);g.connect(p);p.connect(this.master);g.gain.setValueAtTime(gain,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.start();s.stop(t+dur);s.onended=()=>{s.disconnect();g.disconnect();filter.disconnect();p.disconnect();};};
  // Player shots use shot(gun) and original recordings only. Other feedback remains locally synthesized.
  if(type==='pin'){noise(.11,.24,5400);tone(1850,970,.08,.095,'sine',.06);}
  if(type==='blip'){tone(1340,1650,.095,.09);}
  if(type==='charge'){tone(240,850,.85,.085,'triangle');tone(480,1500,.82,.04,'sine');}
  if(type==='loose'){noise(.31,.25,5800);tone(900,165,.25,.14,'triangle');}
  if(type==='arc'){noise(.32,.27,8200);tone(180,62,.2,.085,'sawtooth');tone(2250,320,.11,.08,'triangle',.055);}
  if(type==='latch'){noise(.1,.38,3400);tone(160,35,.24,.21);tone(2450,680,.17,.13,'triangle');}
  if(type==='ignite'){noise(.96,.45,1060);tone(90,28,.54,.26);tone(181,34,.38,.11,'triangle',.1);}
  if(type==='snap'){noise(.27,.29,4600);tone(600,140,.19,.19);tone(1680,2220,.17,.09,'sine',.08);}

  if(type==='enemyShot'){noise(.14,.25,2400);tone(160,70,.13,.1);}
  if(type==='hurt'){noise(.13,.15,700);tone(100,45,.2,.13);}
  if(type==='launch'){noise(.5,.18,1600);tone(330,110,.55,.1,'sawtooth');}
  if(type==='explosion'){noise(.8,.6,900);tone(75,25,.65,.5);}
  if(type==='deploy'){noise(.4,.3,1000);tone(120,50,.25,.15);}
  if(type==='step'){noise(.07,.085,600);tone(105,55,.07,.025);}
  if(type==='head'){tone(1250,1900,.14,.16,'sine');tone(2100,1500,.22,.08,'sine',.08);}
  if(type==='hit'){tone(480,210,.12,.1,'triangle');noise(.06,.1,1900);}
  if(type==='cover'){tone(1200,350,.12,.1,'triangle');noise(.12,.16,4000);}
  if(type==='reload'){noise(.12,.18,2100);tone(450,130,.1,.08,'triangle');tone(180,500,.12,.06,'triangle',.18);}
  if(type==='notify'){tone(700,700,.13,.07);tone(1000,1000,.17,.08,'sine',.14);}
  if(type==='chain'){tone(660,880,.12,.08);tone(990,1320,.18,.08,'sine',.1);}
  if(type==='reward'){tone(550,660,.12,.09);tone(830,990,.16,.09,'sine',.1);tone(1320,1760,.25,.09,'sine',.23);}
  if(type==='dry')tone(140,55,.04,.07,'square');
 }
};
