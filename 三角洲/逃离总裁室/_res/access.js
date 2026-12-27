/* 本地镜像：已移除全部关注/三连/每日次数认证，开枪直接放行，页面不显示任何认证入口。 */
(function(){
 'use strict';
 function shoot(fn){return typeof fn==='function'?fn():{type:'disabled'};}
 window.BridgeAccess={
  shoot,
  onStart(){},
  check:async()=>true,
  show(){},
  hide(){},
  tick(){},
  get isOpen(){return false;},
  get state(){return {online:false,status:'local',remaining:9999,unlimited:true,pending:false,verified:true,day:''};}
 };
})();
