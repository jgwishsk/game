/* A calibrated alpha cutout from the player's recording. Keep its real glass transparent. */
window.drawCombatSight=function(ctx,S,gun){
 const image=BridgeWeaponArt.images[gun.id+'-ads'];if(!image)return;
 const m7=gun.id==='m7',x=S.aim.x,y=S.aim.y;
 const ox=m7?257:169,oy=m7?79:65;
 const k=Math.min(S.h/1080,S.w/820)*(S.touch?1.3:1.04);
 ctx.save();
 const shade=ctx.createRadialGradient(x,y,95*k,x,y,Math.max(S.w,S.h)*.75);
 shade.addColorStop(0,'rgba(5,10,12,0)');shade.addColorStop(1,'rgba(4,6,8,.44)');
 ctx.fillStyle=shade;ctx.fillRect(0,0,S.w,S.h);
 ctx.translate(x,y+S.recoil*k*4);ctx.scale(k,k);ctx.translate(-ox,-oy);
 const cut=m7?238:229;
 const bottom=Math.max(image.height-cut,(S.h-y)/k+oy-cut+5);
 ctx.drawImage(image,0,0,image.width,cut,0,0,image.width,cut);
 ctx.drawImage(image,0,cut-1,image.width,image.height-cut+1,0,cut-1,image.width,bottom+1);
 ctx.fillStyle=m7?'#0b213b31':'#0c2c2c40';
 ctx.beginPath();ctx.roundRect(ox-103,oy-60,206,122,m7?34:15);ctx.fill();
 if(!m7){ctx.strokeStyle='#ff403d88';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(ox+24,oy+57);ctx.lineTo(ox,oy);ctx.stroke();}
 if(S.flash>0){const flash=ctx.createRadialGradient(ox,oy+68,1,ox,oy+68,54);flash.addColorStop(0,'#ffcd7b91');flash.addColorStop(1,'#ff9b3400');ctx.fillStyle=flash;ctx.fillRect(ox-55,oy+12,110,110);}
 ctx.restore();ctx.save();ctx.fillStyle='#ff3428';ctx.shadowColor='#ff2510';ctx.shadowBlur=5;ctx.beginPath();ctx.arc(x,y,Math.max(1.6,k*2.3),0,Math.PI*2);ctx.fill();ctx.restore();
};
