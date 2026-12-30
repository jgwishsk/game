(function(){
 const catalog=Object.fromEntries(BRIDGE_OPERATOR_DATA.map(m=>{const raw=atob(m.alpha),alpha=Uint8Array.from(raw,c=>c.charCodeAt(0)),image=new Image();return[m.id,{...m,alpha,image}];}));
 function ensureCatalog(id){const m=catalog[id];if(!m)return Promise.resolve();if(!m.image.src){m.image.src=m.src;}return BridgeCore.loadImage(m.image);}
 function parts(e){const m=catalog[e.skin],h=e.h,w=h*m.w/m.h,left=e.x-w/2,top=e.y-h,bob=e.moving?Math.sin(e.phase*2)*h*.008:0,step=e.moving?Math.sin(e.phase)*h*.025:0,hip=m.h*.53;
  return[{sx:0,sy:0,sw:m.w,sh:hip,x:left+(e.brain==='aim'?-h*.012:0),y:top+bob,w,h:h*.53},
   {sx:0,sy:hip,sw:m.w/2,sh:m.h-hip,x:left-step,y:top+h*.53+bob,w:w/2,h:h*.47-bob},
   {sx:m.w/2,sy:hip,sw:m.w/2,sh:m.h-hip,x:left+w/2+step,y:top+h*.53+bob,w:w/2,h:h*.47-bob}];
 }
 function hit(e,p){const m=catalog[e.skin];if(!m)return null;for(const a of parts(e)){if(p.x<a.x||p.y<a.y||p.x>=a.x+a.w||p.y>=a.y+a.h)continue;const x=Math.floor(a.sx+(p.x-a.x)/a.w*a.sw),y=Math.floor(a.sy+(p.y-a.y)/a.h*a.sh);if(m.alpha[y*m.w+x]<70)continue;const k=m.head;return x/m.w>=k[0]&&x/m.w<=k[2]&&y/m.h>=k[1]&&y/m.h<=k[3]?'head':'body';}return null;}
 function anchors(e){return {eye:{x:e.x-e.h*.008,y:e.y-e.h*.91},muzzle:{x:e.x+e.h*.24,y:e.y-e.h*(e.brain==='aim'||e.fireFlash>0?.64:.56)}};}
 function draw(c,e){const m=catalog[e.skin];if(!m?.image.complete)return;for(const a of parts(e))c.drawImage(m.image,a.sx,a.sy,a.sw,a.sh,a.x,a.y,a.w,a.h);
  // Local animation overlay; original artwork is not represented as exported firing frames.
  const aim=e.brain==='aim'||e.fireFlash>0,p=anchors(e).muzzle;c.save();c.translate(e.x,e.y-e.h*.64);c.rotate(aim?0:.30);c.fillStyle='#1c2627';c.fillRect(-e.h*.05,-e.h*.018,e.h*.27,e.h*.035);c.fillRect(e.h*.06,0,e.h*.055,e.h*.075);c.strokeStyle='#7b8580';c.lineWidth=e.h*.012;c.strokeRect(-e.h*.05,-e.h*.018,e.h*.27,e.h*.035);c.restore();
  if(e.fireFlash>0){c.fillStyle='#ffe3a0';c.beginPath();c.moveTo(p.x-3,p.y);c.lineTo(p.x+e.h*.15,p.y-e.h*.07);c.lineTo(p.x+e.h*.08,p.y);c.lineTo(p.x+e.h*.15,p.y+e.h*.07);c.closePath();c.fill();}
  if(e.flash>0){c.save();c.globalAlpha=.4;c.strokeStyle='#fff3d5';c.lineWidth=1.2;c.beginPath();c.arc(e.x,e.y-e.h*.6,e.h*.2,0,6.29);c.stroke();c.restore();}
 }
 window.BridgeOperators={catalog,parts,hit,anchors,draw,ready:()=>Promise.resolve(),ensure:ensureCatalog};
 const api=window.BridgeOperators,normal={...api},poses=window.FieldMotion;
 for(const entry of Object.values(poses)){
  entry.image=new Image();
  for(const k in entry.hits)entry.hits[k]=Uint8Array.from(atob(entry.hits[k]),v=>v.charCodeAt(0));
 }
 function ensureAtlas(key){const a=poses[key];if(!a)return Promise.resolve();if(!a.image.src)a.image.src=a.src;return BridgeCore.loadImage(a.image);}
 api.ready=()=>Promise.resolve();
 api.ensure=skin=>{if(skin&&skin.indexOf('field-')===0)return ensureAtlas(skin);return ensureCatalog(skin);};
 function motion(e){
  const atlas=e.incident&&poses[e.skin];if(!atlas)return null;
  const aiming=e.brain==='aim'||e.fireFlash>0;
  const f=e.fireFlash>.075?11:aiming?10:e.moving?1+Math.floor(e.phase*.88)%4:0;
  if(!f)return null;
  const index=f<5?f-1:f-6,scale=e.h/297;
  const mid=window.BridgeGame?.state.scene.focus[0]||960;
  const dir=aiming?(e.x>mid?-1:1):e.heading;
  return {atlas,f,index,scale,dir,anchor:aiming?(f===11?126:150):178};
 }
 api.hit=(e,p)=>{
  const m=motion(e);if(!m)return normal.hit(e,p);
  const u=Math.floor(m.anchor+(p.x-e.x)*m.dir/m.scale),v=Math.floor(347+(p.y-e.y)/m.scale);
  if(u<0||v<0||u>=360||v>=360)return null;
  const i=v*360+u;
  if(!(m.atlas.hits[m.f][i>>3]&(1<<(i&7))))return null;
  return v<114&&Math.abs(u-m.anchor)<49?'head':'body';
 };
 api.anchors=e=>{
  const m=motion(e);if(!m)return normal.anchors(e);
  return {eye:{x:e.x,y:e.y-e.h*.9},muzzle:{x:e.x+m.dir*m.scale*(275-m.anchor),y:e.y-m.scale*(m.f===11?273:242)}};
 };
 api.draw=(c,e)=>{
  if(!e.incident)return normal.draw(c,e);
  const m=motion(e);
  if(!m){for(const a of normal.parts(e))c.drawImage(catalog[e.skin].image,a.sx,a.sy,a.sw,a.sh,a.x,a.y,a.w,a.h);return;}
  if(!m.atlas.image.complete)return normal.draw(c,e);
  c.save();c.translate(e.x,e.y);c.scale(m.scale*m.dir,m.scale);c.translate(-m.anchor,-347);
  c.drawImage(m.atlas.image,m.index%3*360,Math.floor(m.index/3)*360,360,360,0,0,360,360);
  if(e.fireFlash>.075){c.fillStyle='#ffeba1';c.shadowColor='#ff8021';c.shadowBlur=15;c.beginPath();c.moveTo(264,70);c.lineTo(311,55);c.lineTo(272,79);c.fill();}
  c.restore();
 };
})();
