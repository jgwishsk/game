(()=>{
 'use strict';
 const api=BridgeOperators,old={...api},actors=window.SkillSheets;
 api.catalog['field-luna']={src:'assets/operators/luna-card.webp'};
 for(const sheet of Object.values(actors)){
  sheet.image=new Image();sheet.image.src=sheet.src;
  for(const f in sheet.mask)sheet.mask[f]=Uint8Array.from(atob(sheet.mask[f]),v=>v.charCodeAt(0));
 }
 // The original catalog was already captured by ready(). Keep the new card loadable too.
 api.catalog['field-luna'].image=new Image();
 api.catalog['field-luna'].image.src=api.catalog['field-luna'].src;
 api.ready=()=>Promise.all([old.ready(),...Object.values(actors).map(s=>BridgeCore.loadImage(s.image)),BridgeCore.loadImage(api.catalog['field-luna'].image)]);
 function pose(e) {
  const skill=e.casting||e.releasePose, luna=e.skin==='field-luna';
  if(!luna&&!skill)return null;
  const sheet=actors[luna?'luna':skill.actor];
  let f=0;
  if(skill) f=skill.actor==='luna'?14:skill.key==='drone'?10:e.releasePose||skill.time>skill.wind*.84?6:5;
  else if(e.brain==='aim'||e.fireFlash>0)f=e.fireFlash>.07?11:10;
  else if(e.moving)f=1+Math.floor(e.phase*.88)%4;
  const anchor=[165,171,179,169,175,160,145,0,0,0,148,130,0,0,143][f];
  const dir=!skill&&e.moving&&e.brain!=='aim'?(e.heading||1):e.x>BridgeGame.state.scene.focus[0]?-1:1;
  return {sheet,f,anchor,dir,k:e.h/297};
 }
 api.draw=(ctx,e)=>{
  const a=pose(e);if(!a)return old.draw(ctx,e);
  const {sheet,f,anchor,dir,k}=a;
  ctx.save();ctx.translate(e.x,e.y);ctx.scale(k*dir,k);
  ctx.drawImage(sheet.image,f%4*360,(f>>2)*360,360,360,-anchor,-347,360,360);
  if(f===11){ctx.fillStyle='#fff2b7';ctx.shadowBlur=12;ctx.shadowColor='#ff972b';ctx.beginPath();ctx.ellipse(284-anchor,-259,22,6,0,0,Math.PI*2);ctx.fill();}
  ctx.restore();
 };
 api.hit=(e,p)=>{
  const a=pose(e);if(!a)return old.hit(e,p);
  const u=Math.floor(a.anchor+(p.x-e.x)*a.dir/a.k),v=Math.floor(347+(p.y-e.y)/a.k);
  if(u<0||u>=360||v<0||v>=360)return null;
  const i=v*360+u;
  if(!(a.sheet.mask[a.f][i>>3]&(1<<(i&7))))return null;
  return v<116&&Math.abs(u-a.anchor)<58?'head':'body';
 };
 api.anchors=e=>{
  const a=pose(e);if(!a)return old.anchors(e);
  return {eye:{x:e.x,y:e.y-.90*e.h},muzzle:{x:e.x+a.dir*e.h*(a.f===5?.12:.42),y:e.y-e.h*(a.f===14?.78:a.f===6?.75:.71)}};
 };
})();
