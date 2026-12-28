window.FieldCases=(()=>{
 const closed=new Image(),opened=new Image();
 closed.src='assets/cases/closed.webp';opened.src='assets/cases/open.webp';
 const ready=Promise.all([BridgeCore.loadImage(closed),BridgeCore.loadImage(opened)]);
 const width=b=>Math.max(12,b.h*.38);
 const height=b=>width(b)*(b.opened?.79:.61);
 // Keep nearby drops on the same patch of floor. Avoid moving loot behind a new obstacle.
 function place(b,boxes,scene,C){
  const w=width(b),h=height(b);
  const hidden=C.blocked(scene,b,{x:b.x,y:b.y-h*.5});
  let best={x:b.x,y:b.y},rating=Infinity;
  for(const [dx,dy] of [[0,0],[-1,0],[1,0],[-.45,.82],[.45,.82],[-.45,-.82],[.45,-.82],[-1.65,.72],[1.65,.72]]){
   const x=b.x+w*dx,y=b.y+h*dy;
   if(x<w/2||x>C.W-w/2||y<h||y>C.H)continue;
   if(!hidden&&C.blocked(scene,{x,y},{x,y:y-h*.5}))continue;
   let r=Math.hypot(dx,dy)*.1;
   for(const other of boxes){
    if(other.opened&&other.items.every(x=>x.claimed))continue;
    const overlapX=1-2*Math.abs(other.x-x)/(w+width(other)),overlapY=1-Math.abs(other.y-y)/Math.max(h,height(other));
    r+=Math.max(0,overlapX)*Math.max(0,overlapY);
   }
   if(r<rating){rating=r;best={x,y};}
   if(!r)break;
  }
  return best;
 }
 function pick(boxes,cam,S,C){
  const p=C.toWorld(S.aim,cam);
  let closest=null,dist=Infinity;
  for(const b of boxes){
   if(b.opened&&b.items.every(i=>i.claimed))continue;
   const x=(p.x-b.x)*cam.scale,y=(p.y-b.y+height(b)*.5)*cam.scale;
   const d=Math.hypot(x,y);
   if(d>=dist||Math.abs(x)>Math.max(15,width(b)*cam.scale*.51)||Math.abs(y)>Math.max(12,height(b)*cam.scale*.51)||C.blocked(S.scene,b,p))continue;
   dist=d;closest=b;
  }
  return closest;
 }
 function draw(c,boxes,scene,C){
  for(const b of [...boxes].sort((a,b)=>a.y-b.y)){
   if(b.opened&&b.items.every(x=>x.claimed))continue;
   const w=width(b),h=height(b);
   c.save();
   for(const mask of C.masks(scene,b)){
    c.beginPath();c.rect(-2000,-2000,6000,6000);
    mask.poly.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.clip('evenodd');
   }
   c.translate(b.x,b.y);
   c.save();c.scale(w*.66,h*.26);
   const shade=c.createRadialGradient(0,-.22,.2,0,-.22,1);
   shade.addColorStop(0,'#0d0804d9');shade.addColorStop(1,'#0d080400');
   c.fillStyle=shade;c.fillRect(-1,-1.3,2,2.3);c.restore();
   c.rotate(Math.sin(b.x*4.212+b.y)*.042);
   if(b.task){c.shadowColor='#ffbd41bd';c.shadowBlur=5;}
   c.drawImage(b.opened?opened:closed,-w/2,-h,w,h);c.restore();
  }
 }
 return{ready,draw,height,place,pick};
})();
