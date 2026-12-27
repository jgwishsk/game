(function(){
 const tile=document.createElement('canvas');tile.width=tile.height=640;const c=tile.getContext('2d');
 function path(c,s){c.beginPath();if(s.kind==='ellipse')c.ellipse(s.x,s.y,s.rx,s.ry,0,0,Math.PI*2);else{s.points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();}}
 function polygon(c,points){c.beginPath();points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();}
 window.BridgeSoldier={draw(ctx,e,scene){const size=Math.ceil(e.h*2.7),left=e.x-size/2,top=e.y-size/2;
   const pixels=Math.min(640,size*3),zoom=pixels/size;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,pixels,pixels);c.save();c.scale(zoom,zoom);c.translate(-left,-top);
   c.fillStyle='#141a1c55';c.beginPath();c.ellipse(e.x,e.y+1,e.h*.24,e.h*.045,0,0,Math.PI*2);c.fill();
   c.save();if(e.dead){c.translate(e.x,e.y);c.rotate(Math.min(1,e.dead/.48)*1.45*e.heading);c.translate(-e.x,-e.y);c.globalAlpha=Math.max(0,1-(e.dead-.55)/.65);}
   if(e.skin&&window.BridgeOperators)BridgeOperators.draw(c,e);else for(const s of BridgeCore.shapes(e)){path(c,s);c.fillStyle=e.flash>0?'#d3b5a1':s.fill;c.fill();c.strokeStyle='#17221b';c.lineWidth=e.h/115;c.stroke();}c.restore();
   c.globalCompositeOperation='destination-out';for(const mask of BridgeCore.masks(scene,e)){polygon(c,mask.poly);c.fillStyle='#000';c.fill();}c.restore();c.globalCompositeOperation='source-over';
   ctx.drawImage(tile,0,0,pixels,pixels,left,top,size,size);
 },path,polygon};
})();
