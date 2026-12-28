(()=>{
 'use strict';
 const TAU=Math.PI*2,clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n)),frac=x=>x-Math.floor(x);
 const flame=new Image(),smoke=new Image();flame.src='assets/fx/flame.webp';smoke.src='assets/fx/smoke.webp';
 const r=i=>frac(Math.sin(1421.72*i+329)*6583.775);
 const path=d=>new Path2D(d);
 function disk(c,x,y,R,ink){c.beginPath();c.arc(x,y,R,0,TAU);c.fillStyle=ink;c.fill();}
 function ring(c,x,y,R,ink,w=1,t=1,b=-TAU/4){
  c.lineWidth=w;c.strokeStyle=ink;c.beginPath();c.arc(x,y,R,b,b+TAU*clamp(t));c.stroke();
 }
 function gradient(c,x,y,u,v,...colors){
  const g=c.createLinearGradient(x,y,u,v);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
 }
 function light(c,x,y,R,color,alpha=1,stretch=1){
  if(alpha<=0||R<1)return;
  c.save();c.translate(x,y);c.scale(1,stretch);c.globalCompositeOperation='lighter';
  c.globalAlpha*=clamp(alpha);const g=c.createRadialGradient(0,0,0,0,0,R);
  g.addColorStop(0,color);g.addColorStop(.24,color+'80');g.addColorStop(.64,color+'24');g.addColorStop(1,color+'00');
  c.fillStyle=g;c.fillRect(-R,-R,2*R,2*R);c.restore();
 }
 function steel(c,w){return gradient(c,-w,0,w,0,'#080d14','#59636c','#c8c8bd','#7a8080','#333a41','#171c25','#303c42','#090d14');}
 function bomb(c,t){
  c.save();c.scale(1,.88);
  const bevel=gradient(c,-29,-32,23,34,'#d9d5c7','#525a5d','#282d31','#11151a','#74797c');
  disk(c,0,5,31,'#0a0d12');ring(c,0,4,30,'#475058',2);
  disk(c,0,0,31,bevel);ring(c,0,0,30,'#262729',1);
  for(let i=0;i<8;i++){
   c.rotate(TAU/8);c.fillStyle=bevel;c.fill(path('M-7 -24 L-7 -31 L-4 -35 H4 L7 -31 V-24 Z'));
   c.fillStyle='#12181e';c.fillRect(-5,-32,10,4);
   disk(c,0,-26.5,2,'#0c1013');ring(c,0,-26.5,1.4,'#919797',.65);
   c.fillStyle=i%2?'#ffa342':'#e15b28';c.fillRect(-4,-31,8,1.8);
  }
  disk(c,0,0,24,'#070d12');ring(c,0,0,22.7,'#f9642c',1.3);
  for(let i=0;i<4;i++)ring(c,0,0,19.7,'#bf5428',2.4,.207,i*TAU/4-.65);
  disk(c,0,0,16.7,bevel);disk(c,0,0,14.5,'#191c20');
  ring(c,0,0,12.8,'#54565b');disk(c,0,0,9,'#590f0f');ring(c,0,0,9.7,'#ff6738',1.6);
  light(c,0,0,30,'#ff3014',.57+.39*Math.cos(t*21));
  disk(c,0,0,5,'#ff6d3d');disk(c,0,0,2.8,'#fffadb');light(c,0,0,25,'#ff6e4a',.92,.09);c.restore();
 }
 function canister(c){
  const shell=steel(c,15);
  c.fillStyle=shell;c.fillRect(-14,-25,28,54);c.fillRect(-10,-36,20,13);
  c.fillStyle=gradient(c,-14,0,14,0,'#441914','#ad4114','#ef9f43','#b5431e','#572819','#381712');c.fillRect(-14,-20,28,39);
  c.lineWidth=2;c.strokeStyle='#b6ae94';c.beginPath();c.arc(12,-32,8,0,TAU);c.stroke();
  c.fillStyle='#161a1b';for(let j of [-27,-22,-18,16,22,27])c.fillRect(-15,j,30,2);
  c.fillRect(-13,-33,6,48);
  c.fillStyle='#130e0e';c.fillRect(-6,-10,14,18);c.fillStyle='#ffeea2';
  c.fill(path('M0 5 Q-6 2 -2 -5 L0 -1 L3 -8 Q11 4 0 5'));light(c,2,-14,9,'#ff9b38',.85);
 }
 function arrow(c){
  c.fillStyle=gradient(c,0,-3,0,3,'#effeff','#465460','#081524','#8fabbc');c.fillRect(-63,-3,99,6);
  c.fillStyle='#203746';
  c.fill(path('M-40 -3 L-62 -13 H-76 L-67 -3 L-67 3 L-76 13 H-62 L-40 3Z'));
  for(let k=-56;k<19;k+=10){c.fillStyle='#8a969b';c.fillRect(k,-3,1.5,6);}
  c.fillStyle='#79dfff';c.fillRect(-66,-1.5,95,2);
  c.fillStyle=steel(c,23);c.fill(path('M18 -7 L33 -7 L49 0 L33 7 H18Z'));
  c.fillStyle='#041726';c.fillRect(8,-6,18,12);
  for(let i=0;i<3;i++){c.fillStyle='#b9faff';c.fillRect(10+i*6,-5,2.5,10);}
  light(c,18,0,24,'#18adff',.87);light(c,44,0,20,'#9feeff',.7);
 }
 function drone(c){
  c.fillStyle=steel(c,37);c.fill(path('M-42 -28 L-9 -11 L-6 -27 H6 L9 -11 L42 -28 L46 -22 L11 8 L6 30 H-6 L-11 8 L-46 -22Z'));
  c.fillStyle='#ff8544';c.fillRect(-6,-20,12,8);light(c,0,-29,31,'#ff8643');
 }
 // Fractal displacements at several scales give the conductor a bright core and branching corona.
 function bolt(c,x,y,u,v,id,weight=1){
  const d=Math.hypot(u-x,v-y)||1,amp=Math.min(25,d*.135),n=clamp(Math.ceil(d/7),5,66);
  c.beginPath();c.moveTo(x,y);
  for(let i=1;i<n;i++){
   const p=i/n,k=p*4,b=Math.floor(k),t=k-b;
   const h=amp*((r(b+id)*(1-t)+r(b+1+id)*t-.5)*1.46+(r(i+id*9)-.5)*.81)*Math.sin(p*Math.PI);
   c.lineTo(x+(u-x)*p+(v-y)*h/d,y+(v-y)*p-(u-x)*h/d);
  }
  c.lineTo(u,v);
  for(const [w,ink] of [[10,'#1675ed29'],[4,'#2cc7ff6b'],[1.45,'#beffff']]){
   c.strokeStyle=ink;c.lineWidth=w*weight;c.stroke();
  }
 }
 function electricity(c,x,y,R,t,amount=1){
  c.save();c.globalCompositeOperation='lighter';const id=Math.floor(t*21);
  for(let i=0;i<amount*6;i++){
   const p=i*2.39+id*.19,d=R*(.52+.48*r(i+id*9)),u=Math.cos(p)*d,v=Math.sin(p)*d*.53;
   bolt(c,x,y,x+u,y+v,13*i+id,.65+.5*r(i+19));
   bolt(c,x+u*.58,y+v*.58,x+u*.91-v*.44,y+v*.72+u*.15,47*i-id,.57);
   light(c,x+u,y+v,12,'#257df7',.62);
  }
  light(c,x,y,R*.85,'#1162f6',.40);light(c,x,y,34,'#7edcff',.89);light(c,x,y,R*.72,'#79deff',.66,.031);c.restore();
 }
 function puff(c,x,y,size,t,i,opacity){
  if(!smoke.naturalWidth)return;
  c.save();c.translate(x,y);c.rotate(7*i+.33*t);c.globalAlpha*=clamp(opacity);c.drawImage(smoke,-size*.5,-size*.5,size,size);c.restore();
 }
 function sparks(c,x,y,R,t,blue=false,loop=false){
  c.save();c.globalCompositeOperation='lighter';
  for(let i=0;i<57;i++){
   const k=loop?frac(r(i*5.3)+t*(.58+r(i)*.6)):t*(.85+r(i*.42));
   if(k>1)continue;
   const a=TAU*r(i*3.7),dx=R*Math.cos(a)*(.23+r(i)*.74),dy=R*(Math.sin(a)*.6-.35);
   const u=loop?x+dx*(.7+k*.28)+Math.sin(a+t*2)*12:x+dx*k;
   const v=loop?y-R*k*(.21+.68*r(i+77)):y+dy*k+R*k*k*.56;
   c.globalAlpha=1-k;c.strokeStyle=blue?'#83dbff':i%3?'#ff7a27':'#ffe389';
   c.lineWidth=.7+r(i*8)*1.5;c.beginPath();c.moveTo(u,v);c.lineTo(u+(loop?1:dx*.051),v+(loop?-k*6:(dy+R*k)*.051));c.stroke();
  }
  c.restore();
 }
 function plume(c,x,y,R,t,alpha){
  if(!flame.naturalWidth||alpha<=0)return;
  c.save();c.globalAlpha*=clamp(alpha);
  for(let i=0;i<8;i++){
   const k=frac(r(i*5.7)+t*.43);
   puff(c,x+R*(r(i*37.73)-.5)*1.41+k*R*.14,y-R*(.24+k*.53),R*(.35+k*.51),t,i,(1-k)*.62);
  }
  light(c,x,y-R*.08,R*1.24,'#e14908',.49,.42);
  light(c,x,y,R*1.02,'#e05219',.52,.13);
  for(let i=0;i<15;i++){
   const a=i*41.37,dx=(r(a)*2-1)*.84,dy=r(a+3)*.13,scale=(1-.45*Math.abs(dx))*(.32+.46*r(i+99));
   const h=R*scale*(1+.14*Math.sin(7*t+a)),w=h*(.63+.31*r(i*1.7));
   const f=Math.floor(t*(21+r(a)*8)+i*7)%24;
   c.save();c.translate(x+dx*R,y+R*dy);c.transform(i%2?-1:1,0,-.085*Math.sin(a+t*4),1,0,0);
   c.globalCompositeOperation=i<11?'source-over':'screen';
   c.drawImage(flame,(f%6)*224,Math.floor(f/6)*256,224,256,-w*.5,-h,w,h);c.restore();
  }
  light(c,x,y,R*.83,'#ff9226',.48,.16);sparks(c,x,y,R,t,false,true);c.restore();
 }
 function burst(c,x,y,R,t,small,blue){
  const k=clamp(t/.94),d=R*(1-Math.pow(1-k,5));c.save();c.globalAlpha*=1-k;
  for(let i=0;i<9;i++){
   const a=TAU*i/9;
   puff(c,x+Math.cos(a)*d*.5,y+Math.sin(a)*d*.28-k*R*.3,d*.94,t,i,.68);
  }
  if(!blue&&t<.47)plume(c,x,y,d*.96,t,1-t/.47);
  light(c,x,y,R*1.3,blue?'#34acff':'#ff6822',1-k,.81);
  light(c,x,y,d*.62,blue?'#baf5ff':'#ffdf80',clamp(1-k*2));
  light(c,x,y,R*1.8,'#ffeac8',clamp(1-k*2.5),.028);
  sparks(c,x,y,R*1.48,t*1.32,blue);
  c.restore();
 }
 function brackets(c,x,y,r,color,t){
  c.save();c.translate(x,y);c.lineWidth=2;c.strokeStyle=color;c.shadowBlur=3;c.shadowColor='#111';
  for(let i=0;i<4;i++){
   c.rotate(Math.PI/2);
   c.beginPath();c.moveTo(-r,-r*.66);c.lineTo(-r,-r);c.lineTo(-r*.66,-r);c.stroke();
  }
  ring(c,0,0,r*.97,'#ffffff40',1);ring(c,0,0,r*.97,color,2,t);
  c.restore();
 }
 function flying(c,S,a,p,size){
  const x=p.x,y=p.y,t=p.t,blue=a.key==='shock',X=S.w*a.loc.x,Y=S.h*a.loc.y;
  if(t<1){
   const u=x+(X-x)*.59,v=y+(Y-y)*.59-(1-t)*size;
   const g=gradient(c,u,v,x,y,a.color+'00',a.color+'66','#fffbe3');
   c.save();c.globalCompositeOperation='lighter';c.strokeStyle=g;
   c.lineWidth=blue?3:1.7;c.beginPath();c.moveTo(u,v);c.quadraticCurveTo((u+x)*.5,(v+y)*.5-(1-t)*size,x,y);c.stroke();
   if(blue)bolt(c,X,Y,x,y,Math.floor(a.time*18),.78);
   c.restore();
  }
  light(c,x,y,size*1.9,blue?'#008bff':'#fa4c13',.44);
  c.save();c.translate(x,y);
  const k=size/34*(.25+.75*t*t);c.scale(k,k);
  c.rotate(blue?a.side>0?.78:2.38:a.key==='drone'?0:(t-1)*6.28+.27*a.side);
  if(blue)arrow(c);else if(a.key==='fire')canister(c);else if(a.key==='drone')drone(c);else bomb(c,a.time);
  c.restore();
  if(blue)electricity(c,x,y,size*(t<1?1.6:2.3),a.time,.55);
  if(t>.18&&a.key!=='drone'){
   const progress=clamp((a.impact+a.period*(a.count-1)-a.time)/(a.flight+a.fuse+(a.count-1)*a.period));
   brackets(c,x,y,size*(.65+.66*t),a.color,progress);
  }
 }
 function cue(c,S,a,report){
  const compact=S.touch||S.h<510||S.w<820,small=S.w<510;
  const y=S.portrait?7:compact?Math.max(33,S.h*.09):Math.max(84,S.h*.127);
  const color=report?(report.success?'#78ecc2':'#ff936c'):a.color;
  const defended=S.duck&&S.duckBlend>=.9||S.barrier;
  const cover=S.touch?'点掩护':'点按空格';
  const tip=report?report.text:defended?'掩护中 · 保持到结束':!a.launched?'击倒打断 / '+cover:
   a.key==='fire'?(a.landed?'持续燃烧 · '+cover:'击碎弹体 / '+cover):
   a.key==='shock'?'射断电箭 / '+cover:a.key==='magnet'?'打掉炸弹 / '+cover:'巡飞弹来袭 · '+cover;
  const left=a?Math.max(0,a.impact+(a.pulse>0?(a.count-1)*a.period:0)-a.time):0;
  const title=report?'':a.title+'   '+left.toFixed(1)+'s';
  const f=compact?11:14,h=compact?29:38;
  c.save();c.textAlign='left';c.textBaseline='middle';c.font='bold '+f+'px "Microsoft YaHei",sans-serif';
  const tw=c.measureText(title).width,w=Math.min(S.w-12,Math.ceil(c.measureText(tip).width+tw+(report?28:61)));
  c.translate(Math.round((S.w-w)/2),Math.round(y));
  c.fillStyle=gradient(c,0,0,w,0,'#081219fa','#141c24ef','#080f17ef');
  c.beginPath();c.moveTo(0,0);c.lineTo(w,0);c.lineTo(w,h-7);c.lineTo(w-7,h);c.lineTo(0,h);c.closePath();c.fill();
  c.fillStyle=color;c.fillRect(0,0,3,h);c.fillText(report?tip:title,report?14:31,h/2+1,w-22);
  if(!report){
   c.save();c.translate(17,h/2);c.rotate(Math.PI/4);c.lineWidth=1.35;c.strokeStyle=color;c.strokeRect(-6,-6,12,12);c.restore();
   c.textAlign='center';c.fillText('!',17,h/2+.8);
   c.textAlign='left';c.fillStyle='#ffffff55';c.fillRect(tw+41,h*.27,1,h*.46);
   c.fillStyle='#f2f9ff';c.fillText(tip,tw+50,h/2+1,Math.max(25,w-tw-57));
   c.fillStyle=color;c.fillRect(3,h-2,(w-10)*clamp(left/(a.impact+(a.pulse>0?(a.count-1)*a.period:0))),2);
  }
  c.restore();
 }
 function render(c,S,cam,a,report,point){
  c.save();c.lineCap='round';c.lineJoin='round';c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  if(a&&!a.cancelled){
   const base=clamp(Math.min(S.w,S.h),265,1024),size=clamp(base*.05,S.touch?18:21,46);
   const x=S.w*a.x,y=S.h*a.y,after=a.time-a.impact;
   if(a.defused)burst(c,a.defused.x,a.defused.y,size*2.34,a.time-a.doneAt,true,a.key==='shock');
   else if(!a.launched){
    const u=BridgeCore.toScreen(BridgeOperators.anchors(a.caster).muzzle,cam);
    const k=a.time/a.wind,R=clamp(a.caster.h*cam.scale*.16,9,29);
    light(c,u.x,u.y,R*2.3,a.color,.44+.36*k);
    if(a.key==='shock')electricity(c,u.x,u.y,27*k,a.time,.48);
    else {c.save();c.translate(u.x,u.y);c.scale(R/45,R/45);if(a.key==='fire')canister(c);else if(a.key==='magnet')bomb(c,a.time);else drone(c);c.restore();}
   } else {
    if(!a.done&&after<0)flying(c,S,a,point(a),size);
    const decay=a.done?clamp(1-(a.time-a.doneAt)/.82):1;
    if(a.key==='magnet'&&a.landed&&after<0){
     const j=a.time-a.wind-a.flight;
     if(j<.48)sparks(c,x,y,size*2.55,j*2.1);
     light(c,x,y,size*2.35,'#ff2f12',.09+.095*Math.cos(j*16),.68);
    }
    if(after>=0){
     const defended=a.block||S.duckBlend>.85;
     c.save();if(defended)c.globalAlpha=.38;
     if(a.key==='fire'){
      const R=Math.min(S.w*.45,base*.56);
      c.globalAlpha*=decay;
      light(c,x,S.h*.85,R*1.1,'#ff6719',.22,.7);
      sparks(c,x,S.h*.91,R*1.15,after,false,true);
     }
     else if(a.key==='shock'){
      c.globalAlpha*=decay;
      const d=base*(.38+.085*Math.cos(after*6));
      electricity(c,x,y,d,a.time,1.37);
      const u=S.w*(a.side>0?.22:.78),v=S.h*.72;
      bolt(c,x,y,u,v,Math.floor(a.time*17),1.22);electricity(c,u,v,base*.16,a.time+.5,.54);
      light(c,S.w*.5,S.h*.86,S.w*.57,'#0377ff',.16,.36);
      if(!a.done){
       c.save();c.translate(x,y);c.rotate(a.side>0?.78:2.38);c.scale(size/34,size/34);arrow(c);c.restore();
       brackets(c,x,y,size*1.31,a.color,clamp((a.impact+a.period-a.time)/a.period));
      }
     }else burst(c,x,y,base*.36,after,false,false);
     c.restore();
    }
   }
  }
  if((a&&!a.done)||report)cue(c,S,a,report);
  c.restore();
 }
 function floor(c,S,a){
  if(!a||a.key!=='fire'||a.cancelled||a.defused||a.time<a.impact)return;
  const t=a.time-a.impact;
  const alpha=(a.done?clamp(1-(a.time-a.doneAt)/.82):1)*clamp(t*9+.26);
  if(alpha<=0)return;
  const x=S.w*a.x,y=S.h*.875,R=Math.min(S.w*.45,clamp(Math.min(S.w,S.h),265,1024)*.56);
  c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
  light(c,x,y+R*.06,R*1.2,'#db4711',.62*alpha,.24);
  plume(c,x,y,R,t,alpha);
  plume(c,x-a.side*R*.74,y+R*.16,R*.45,t+.6,.79*alpha);
  c.restore();
 }
 window.TacticalFX={render,floor,ready:Promise.all([BridgeCore.loadImage(smoke),BridgeCore.loadImage(flame)])};
})();
