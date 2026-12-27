(function(root){
 'use strict';
 const limit=2,key='office_daily_shots_v1';
 const day=(now=Date.now())=>new Date(now+8*3600000).toISOString().slice(0,10);
 function read(raw,today=day()){
  if(raw===undefined||raw===null)return {v:1,day:today,shots:[]};
  let r;try{r=typeof raw==='string'?JSON.parse(raw):raw;}catch{throw Error('quota_invalid');}
  if(r?.v!==1||!/^\d{4}-\d{2}-\d{2}$/.test(r.day)||!Array.isArray(r.shots)||r.shots.length>limit||r.shots.some(x=>typeof x!=='string'||x.length>90)||new Set(r.shots).size!==r.shots.length)throw Error('quota_invalid');
  // A clock moving backwards must not restore yesterday's trial shots.
  return r.day<today?{v:1,day:today,shots:[]}:{v:1,day:r.day,shots:[...r.shots]};
 }
 const remaining=r=>Math.max(0,limit-r.shots.length);
 const model={limit,key,day,read,remaining};
 if(typeof module!=='undefined')module.exports=model;else root.BridgeAccessModel=model;
})(typeof window!=='undefined'?window:globalThis);
