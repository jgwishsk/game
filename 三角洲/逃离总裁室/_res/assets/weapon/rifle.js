window.BridgeWeaponArt={images:{},pending:{},
ensureGun(gun){if(!gun)return Promise.resolve();return Promise.all(['hip','ads'].filter(k=>gun[k]).map(async k=>{const id=gun.id+'-'+k;if(this.images[id]&&this.images[id].complete)return;let p=this.pending[id];if(p)return p;const img=new Image();img.src=gun[k];p=new Promise(res=>{if(img.complete&&img.naturalWidth){res(img);return;}img.onload=()=>res(img);img.onerror=()=>res(img);});this.pending[id]=p;this.images[id]=img;await p;if(img.naturalWidth)this.images[id]=img;else delete this.images[id];delete this.pending[id];}));},
load(){return Promise.resolve();},ads(c,gun,x,y,r){const img=this.images[gun.id+'-ads'];if(img&&img.complete&&img.naturalWidth)c.drawImage(img,x-r,y-r,r*2,r*2);}};
function drawBridgePistol(c,w,h,recoil,reloading,t,gun,flash){
 const s=Math.min(w/1250,h/720)*1.05;
 c.save();
 c.translate(w-20-46*s,h-20-46*s+recoil*40+(reloading?Math.sin(t*7)*15+55:0));
 c.scale(s,s);c.rotate(-.05+recoil*.06);
 const poly=(p,fill,stroke='#111a1d')=>{c.beginPath();p.forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v));c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle=stroke;c.lineWidth=2;c.stroke();};
 // Slide
 poly([[-150,-64],[40,-64],[48,-54],[48,-40],[34,-34],[-138,-34],[-150,-42]],'#2b3033');
 // Rear sight
 poly([[-150,-70],[-130,-70],[-130,-64],[-150,-64]],'#171b1d');
 // Frame / dust cover
 poly([[-138,-34],[20,-34],[12,-18],[-120,-18]],'#3a4145');
 // Grip
 poly([[-72,-18],[-34,-18],[-42,30],[-66,30]],'#262c2f');
 // Serrations on rear slide
 c.strokeStyle='#171b1d';c.lineWidth=3;
 for(let i=0;i<4;i++){c.beginPath();c.moveTo(-142+i*11,-60);c.lineTo(-142+i*11,-38);c.stroke();}
 // Trigger guard
 c.strokeStyle='#101314';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(-32,-18);c.lineTo(-12,-18);c.lineTo(-8,-6);c.lineTo(-26,-4);c.lineTo(-30,-12);c.stroke();
 // Trigger
 c.beginPath();c.moveTo(-24,-16);c.lineTo(-28,-2);c.stroke();
 // Muzzle opening
 c.fillStyle='#0a0c0d';c.beginPath();c.ellipse(45,-47,5,7,0,0,6.29);c.fill();
 // Grip panel lines
 c.strokeStyle='#1b2022';c.lineWidth=3;
 for(let i=0;i<3;i++){c.beginPath();c.moveTo(-62+i*4,-26+i*16);c.lineTo(-42+i*4,-26+i*16);c.stroke();}
 if(flash>0){c.translate(48,-47);c.fillStyle='#fff0b5';c.shadowColor='#ffb84f';c.shadowBlur=22;c.beginPath();for(let i=0;i<12;i++){const a=i*Math.PI/6,len=i%2?11:24;c.lineTo(Math.cos(a)*len,Math.sin(a)*len);}c.closePath();c.fill();}
 c.restore();
}
window.drawBridgeRifle=function(c,w,h,recoil,reloading,t,gun,flash,aim){
 gun=gun||BRIDGE_CONFIG.weapons[0];
 if(gun.id==='g17'){drawBridgePistol(c,w,h,recoil,reloading,t,gun,flash);return;}
 BridgeWeaponArt.ensureGun(gun);
 const original=BridgeWeaponArt.images[gun.id+'-hip'];if(original&&original.complete&&original.naturalWidth){
  // Bottom-edge cropping excludes the source game's HUD. Each muzzle is calibrated on its own cutout.
  const height=Math.min(h*(gun.hipHeight||.48)*(window.BridgeTouch?.active ? .65 : 1),w*(gun.auto?.62:.5)*original.height/original.width),width=height*original.width/original.height;
  const muzzle=gun.muzzle||[.2,.25],left=w*(gun.auto?.535:.56)-width*muzzle[0],drop=reloading?height*(.29+.085*Math.sin(t*7)):0;
  c.save();c.translate(left+recoil*11+(gun.auto?(aim.x-w*.5)*.085:0),h-height+recoil*21+drop+(gun.auto?Math.max(0,(aim.y-h*.5)*.16):0));if(gun.auto){c.translate(0,height);c.rotate((reloading?-.14:0)+recoil*.028);c.translate(0,-height);c.translate(Math.sin(t*1.8)*1.1,2+Math.sin(t*2)*1.7);}window.Jiahao?.pose(c,width,height,muzzle);c.drawImage(original,0,0,width,height);if(gun.id==='m14'&&aim&&!reloading){const pt=c.getTransform(),inv=pt.inverse(),d=window.BridgeGame?.state.dpr||1,tx=aim.x*d*inv.a+aim.y*d*inv.c+inv.e,ty=aim.x*d*inv.b+aim.y*d*inv.d+inv.f;c.beginPath();c.moveTo(width*.16,height*.271);c.lineTo(tx,ty);c.strokeStyle='#ef34347d';c.lineWidth=1.15;c.stroke();c.beginPath();c.arc(tx,ty,2,0,6.29);c.fillStyle='#ff4b39';c.fill();}
  if(flash>0){const x=width*muzzle[0],y=height*muzzle[1],r=Math.max(12,h*.026)*(gun.heavy?1.4:1);c.translate(x,y);c.fillStyle='#fff0b5';c.shadowColor='#ffb84f';c.shadowBlur=22;c.beginPath();for(let i=0;i<12;i++){const a=i*Math.PI/6,len=i%2?r*.32:r;c.lineTo(Math.cos(a)*len,Math.sin(a)*len);}c.closePath();c.fill();}
  c.restore();return;
 }
 c.save();const s=Math.min(w/1250,h/720)*1.05;c.translate(w-285*s,h+10+recoil*45+(reloading?Math.sin(t*7)*15+55:0));c.scale(s,s);c.rotate(-.08+recoil*.07);
 const poly=(p,fill,stroke='#111a1d')=>{c.beginPath();p.forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v));c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle=stroke;c.lineWidth=2;c.stroke();};
 // Sleeve and glove, built locally; replace this file to use a custom weapon asset.
 poly([[180,30],[256,-10],[230,-117],[172,-129],[140,-62]],'#384137');poly([[128,-54],[161,-135],[198,-153],[220,-133],[214,-89],[186,-51]],'#171e1e');
 const bx=-145*gun.barrel,by=-214-(gun.barrel-1)*65;
 poly([[bx,by],[bx+12,by-9],[32,-126],[22,-112]],'#333e3f');poly([[bx-18,by-10],[bx-13,by-20],[bx+17,by-5],[bx+9,by+7]],'#172326');
 poly([[-37,-146],[-15,-177],[114,-109],[106,-57],[40,-65]],gun.tint);poly([[54,-69],[101,-68],[83,gun.id==='sr25'?22:-5],[48,gun.id==='sr25'?10:-18]],'#242c2a');
 poly([[97,-105],[173,-57],[250,-20],[218,24],[140,-34],[100,-57]],gun.tint);poly([[156,-51],[231,-12],[215,8],[150,-25]],'#222d2c');
 if(gun.stock===2){c.fillStyle='#10191a';c.fillRect(30,-116,43,8);c.strokeStyle='#8a9690';for(let i=0;i<5;i++)c.strokeRect(30+i*9,-117,5,10);}if(gun.stock===3)poly([[110,-85],[169,-55],[171,-31],[128,-45]],'#afad7b');
 poly([[-76,-173],[-65,-194],[36,-145],[27,-118]],'#252f30');poly([[-74,-197],[-59,-220],[23,-180],[21,-156]],'#1b2629');
 c.save();c.translate(-50,-198);c.rotate(.46);c.fillStyle='#18282d';c.strokeStyle='#8e9b8b';c.lineWidth=3;c.beginPath();c.ellipse(0,0,28,22,0,0,Math.PI*2);c.fill();c.stroke();c.fillStyle='#457880';c.beginPath();c.ellipse(0,0,18,14,0,0,Math.PI*2);c.fill();c.restore();
 c.strokeStyle='#a9b2a2';c.lineWidth=2;c.beginPath();c.moveTo(-10,-160);c.lineTo(85,-109);c.stroke();
 if(recoil>gun.recoil*.55){c.translate(bx-15,by-11);c.fillStyle='#fff5bf';c.shadowColor='#ffc971';c.shadowBlur=35;poly([[0,-2],[-36,-39],[-15,-8],[-48,-13],[-12,5],[-25,20],[5,7]],'#ffe3a0','#ffca63');}
 c.restore();
};
