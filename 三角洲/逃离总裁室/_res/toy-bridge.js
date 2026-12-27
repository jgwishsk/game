(function(r){
 'use strict';
 const sdkUrl='https://s1.hdslb.com/bfs/seed/toy/app/sdk/toy-sdk.js';let loading;
 const platform=value=>{try{return /^https?:$/.test(new URL(value).protocol)&&/(^|\.)(bilibili|bilibilitoy)\.com$/i.test(new URL(value).hostname);}catch{return false;}};
 function host(){return platform(location.href)||platform(document.baseURI)||platform(document.referrer)||Array.from(location.ancestorOrigins||[]).some(platform)||(/BiliApp/i.test(navigator.userAgent)&&/^(https?:|blob:|about:)$/.test(location.protocol));}
 function ready(){
  if(!host())return Promise.reject(Error('offline'));
  if(r.toy)return Promise.resolve(r.toy);
  if(!loading){const script=document.createElement('script');script.src=sdkUrl;script.async=true;
   loading=new Promise((resolve,reject)=>{const timer=setTimeout(()=>{script.remove();reject(Error('sdk_timeout'));},12000);script.onload=()=>{clearTimeout(timer);r.toy?resolve(r.toy):reject(Error('sdk_missing'));};script.onerror=()=>{clearTimeout(timer);reject(Error('sdk_missing'));};document.head.append(script);}).catch(e=>{script.remove();loading=null;throw e;});
  }return loading;
 }
 async function call(fn){let timer;try{return await Promise.race([Promise.resolve().then(fn),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('api_timeout')),8000);})]);}finally{clearTimeout(timer);}}
 function navigate(){if(!host()||typeof r.toy?.navigate!=='function')throw Error('sdk_missing');return r.toy.navigate({type:'space',id:'1094218293'});}
 function navigateReward(kind){if(!host()||typeof r.toy?.navigate!=='function')throw Error('sdk_missing');const m=BRIDGE_CONFIG.milestones;return r.toy.navigate(kind==='uluru'?{type:'video',id:m.video}:{type:'space',id:kind==='welfare'?m.welfareAuthor:m.awpAuthor});}
 r.BridgeToy={host,ready,call,navigate,navigateReward,sdkUrl,author:'1094218293'};
 if(host())ready().catch(()=>{});
})(window);
