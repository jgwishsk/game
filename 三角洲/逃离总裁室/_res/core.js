(function(root){
  'use strict';
  const W=1938,H=811,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function inside(p,poly){let hit=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const a=poly[i],b=poly[j];if((a[1]>p.y)!==(b[1]>p.y)&&p.x<(b[0]-a[0])*(p.y-a[1])/(b[1]-a[1])+a[0])hit=!hit;
  }return hit;}
  function camera(w,h,focus){const scale=Math.max(w/W,h/H)*(focus[2]||1);return {w,h,scale,x:clamp(focus[0]*scale-w/2,0,W*scale-w),y:clamp(focus[1]*scale-h/2,0,H*scale-h)};}
  const toScreen=(p,c)=>({x:p.x*c.scale-c.x,y:p.y*c.scale-c.y});
  const toWorld=(p,c)=>({x:(p.x+c.x)/c.scale,y:(p.y+c.y)/c.scale});
  function scopeCamera(base,anchor,zoom=2.7){const s=base.scale*zoom;return {...base,scale:s,x:anchor.x*s-base.w/2,y:anchor.y*s-base.h/2};}
  function coverDepth(cover,x){if(!cover.edge)return cover.depth??Infinity;const [a,b]=cover.edge;return a[1]+(b[1]-a[1])*clamp((x-a[0])/(b[0]-a[0]),0,1);}
  const masks=(scene,e)=>scene.covers.filter(c=>e.y<coverDepth(c,e.x));
  const blocked=(scene,e,p)=>masks(scene,e).some(c=>inside(p,c.poly));
  function createEnemy(route,id=1,random=Math.random){const n=route.points[0];return {id,route,x:n[0],y:n[1],h:n[2],index:1,wait:0,hp:2,dead:0,escaped:false,phase:random()*6.28,speed:route.speed*(.85+random()*.3),panic:0,flash:0,steps:0,heading:1,moving:false};}
  function advance(e,dt){if(e.dead){e.dead+=dt;return;}if(e.escaped)return;e.flash=Math.max(0,e.flash-dt);e.panic=Math.max(0,e.panic-dt);e.moving=false;
    if(e.wait>0&&!e.panic){e.wait-=dt;return;}e.wait=0;
    let remaining=dt;
    while(remaining>0&&!e.escaped){const target=e.route.points[e.index];if(!target){e.escaped=true;break;}
      const dx=target[0]-e.x,dy=target[1]-e.y,d=Math.hypot(dx,dy),speed=e.speed*(e.panic>0?2.25:1)*(target[4]||1),travel=speed*remaining;
      if(d>0){e.heading=dx>=0?1:-1;e.moving=true;}
      if(d<=travel){e.x=target[0];e.y=target[1];e.h=target[2];remaining-=d/speed;e.index++;e.wait=(target[3]||0)*(e.panic>0?0:1);if(e.wait)break;}
      else{const t=travel/d;e.x+=dx*t;e.y+=dy*t;e.h+=(target[2]-e.h)*t;remaining=0;}
      e.phase+=Math.min(travel,d)/Math.max(5,e.h*.15);
    }
  }
  function eligible(scene,cam){const left=cam.x/cam.scale,right=(cam.x+cam.w)/cam.scale;return scene.routes.filter(r=>r.points.some(p=>p[0]>left+40/cam.scale&&p[0]<right-40/cam.scale&&!blocked(scene,{x:p[0],y:p[1]}, {x:p[0],y:p[1]-p[2]*.85})));}
  function shapes(e){const h=e.h,bob=e.moving?Math.sin(e.phase*2)*.012:0,s=e.moving?Math.sin(e.phase)*.15:0,dir=e.heading;
    const P=(points,fill,zone='body')=>({kind:'poly',points:points.map(p=>[e.x+p[0]*h,e.y+(p[1]+bob)*h]),fill,zone});
    const E=(x,y,rx,ry,fill,zone='body')=>({kind:'ellipse',x:e.x+x*h,y:e.y+(y+bob)*h,rx:rx*h,ry:ry*h,fill,zone});
    const leg=(side)=>{const hip=side*.065,knee=side*.065+s*side*.7,foot=side*.08+s*side;return P([[hip-.045,-.45],[hip+.045,-.45],[knee+.045,-.23],[foot+.045,-.025],[foot-.055,-.025],[knee-.04,-.23]],side<0?'#323b35':'#505747');};
    return [P([[-.16,-.73],[-.06,-.75],[-.05,-.43],[-.16,-.45]],'#272e2b'),leg(-1),leg(1),P([[-.08-s,-.06],[-.015-s,-.06],[.015-s,0],[-.1-s,0]],'#171e1c'),P([[.055+s,-.06],[.12+s,-.06],[.17+s,0],[.04+s,0]],'#1c2320'),
      P([[-.12,-.78],[.11,-.78],[.15,-.63],[.105,-.43],[-.105,-.43],[-.145,-.65]],'#69725c'),P([[-.1,-.74],[.1,-.74],[.105,-.49],[-.105,-.49]],'#3b4439'),P([[-.088,-.69],[.088,-.69],[.088,-.57],[-.088,-.57]],'#7c8065'),
      P([[-.14,-.74],[-.07,-.7],[-.1,-.57],[.02*dir,-.59],[.04*dir,-.53],[-.17,-.53],[-.2,-.6]],'#606a54'),P([[.1,-.74],[.16,-.71],[.22,-.59],[.03,-.55],[.01,-.6],[.12,-.63]],'#747b61'),
      E(0,-.855,.075,.09,'#b59a7c','head'),P([[-.055,-.855],[.07,-.855],[.06,-.79],[-.05,-.79]],'#313a31','head'),E(0,-.91,.09,.077,'#707b61','head'),P([[-.09,-.902],[.09,-.902],[.09,-.88],[-.09,-.88]],'#303c32','head'),
      P([[-.07,-.63],[.27*dir,-.63],[.3*dir,-.605],[.07,-.59],[.035,-.51],[-.015,-.52]],'#171e1d','gear')];
  }
  function shapeHit(p,s){return s.kind==='ellipse'?((p.x-s.x)/s.rx)**2+((p.y-s.y)/s.ry)**2<=1:inside(p,s.points);}
  function hitEnemy(e,p){if(e.skin&&root.BridgeOperators)return root.BridgeOperators.hit(e,p);const list=shapes(e);for(let i=list.length-1;i>=0;i--)if(list[i].zone!=='gear'&&shapeHit(p,list[i]))return list[i].zone;return null;}
  function trace(scene,enemies,p){for(const e of [...enemies].sort((a,b)=>b.y-a.y)){if(e.dead||e.escaped)continue;const zone=hitEnemy(e,p);if(zone){if(blocked(scene,e,p))return {type:'cover',enemy:e};return {type:zone,enemy:e};}}
    return {type:scene.covers.some(c=>inside(p,c.poly))?'cover':'miss'};
  }
  function segmentHit(a,b,covers){let best=null;const dx=b.x-a.x,dy=b.y-a.y;for(const cover of covers){if(inside(a,cover.poly))return {t:0,x:a.x,y:a.y,cover};for(let i=0;i<cover.poly.length;i++){const p=cover.poly[i],q=cover.poly[(i+1)%cover.poly.length],ex=q[0]-p[0],ey=q[1]-p[1],cross=dx*ey-dy*ex;if(Math.abs(cross)<1e-9)continue;const ax=p[0]-a.x,ay=p[1]-a.y,t=(ax*ey-ay*ex)/cross,u=(ax*dy-ay*dx)/cross;if(t>=0&&t<=1&&u>=0&&u<=1&&(!best||t<best.t))best={t,x:a.x+dx*t,y:a.y+dy*t,cover};}}return best;}
  const loadImage=im=>new Promise(res=>{if(im.complete&&im.naturalWidth){res(im);return;}im.onload=()=>res(im);im.onerror=()=>res(im);});
  const api={W,H,clamp,inside,camera,toScreen,toWorld,scopeCamera,coverDepth,masks,blocked,createEnemy,advance,eligible,shapes,shapeHit,hitEnemy,trace,segmentHit,loadImage};root.BridgeCore=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
