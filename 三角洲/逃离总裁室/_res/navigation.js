(function (root) {
 'use strict';
 const T = root.BridgeToy, F = root.BRIDGE_CONFIG.milestones;
 const targets = {
  author:  {type:'space', id:T.author, panel:'access'},
  uluru:   {type:'video', id:F.video, panel:'milestone'},
  awp:     {type:'space', id:F.awpAuthor, panel:'milestone'},
  welfare: {type:'space', id:F.welfareAuthor, panel:'milestone'}
 };
 const support = new Map();
 let current, help;

 // Preflight outside the click handler. toy.navigate needs an active user gesture.
 function probe(sdk) {
  if (typeof sdk?.isSupport !== 'function') return;
  for (const type of ['space','video']) {
   T.call(()=>sdk.isSupport('navigate.' + type)).then(ok=>{
    if (typeof ok === 'boolean') support.set(type, ok);
   }).catch(()=>support.delete(type));
  }
 }
 if (T.host()) T.ready().then(probe).catch(()=>{});

 function dismiss(panel) {
  if (help?.dataset.panel===panel) {help.remove();help=null;}
  if (current?.panel===panel) current.finish('cancelled');
 }
 function fallback(kind, reason) {
  const {type,id,panel}=targets[kind], video=type==='video';
  const label=video?'BV 号':'UID';
  const hint=document.createElement('div');
  hint.id='nav-help';hint.dataset.panel=panel;
  const row=document.createElement('div'),value=document.createElement('input');
  value.type='text';value.readOnly=true;value.value=id;value.setAttribute('aria-label',label);
  value.onclick=()=>value.select();
  const copy=document.createElement('button');
  copy.type='button';copy.textContent='复制 '+label;
  copy.onclick=async()=>{
   try {
    await navigator.clipboard.writeText(id);
    copy.textContent='已复制';
   } catch {
    value.focus();value.select();value.setSelectionRange(0,id.length);
    copy.textContent='请手动复制';
   }
  };
  const note=document.createElement('small');
  const extra=reason==='unsupported'?'请更新 B 站客户端。':reason==='offline'?'请在 B 站 Toy 中打开。':'';
  note.textContent=extra+(kind==='awp'||kind==='welfare'
   ?'奖励已在本地解锁，无需访问主页。'
   :'干员已在本地解锁，无需访问主页。');
  row.append(value,copy);hint.append(row,note);
  document.getElementById(panel+'-message').after(hint);
  help=hint;
  requestAnimationFrame(()=>{if(hint.isConnected)hint.scrollIntoView({block:'nearest'});});
 }
 function go(kind) {
  const {panel,type}=targets[kind];
  dismiss(panel);
  if (current) current.finish('cancelled');
  return new Promise((resolve,reject)=>{
   let left=false, accepted=false, timer;
   const attempt={panel,finish};
   current=attempt;
   function finish(error) {
    if (current!==attempt) return;
    current=null;clearTimeout(timer);
    if (!error) return resolve();
    if (error!=='cancelled') fallback(kind,error);
    reject(Error(error));
   }
   attempt.leave=()=>{left=true;if(accepted)finish();};
   if (!T.host()) return finish('offline');
   if (typeof root.toy?.navigate!=='function') {
    T.ready().then(probe).catch(()=>{});
    return finish('loading');
   }
   if (support.get(type)===false) {
    probe(root.toy);
    return finish('unsupported');
   }
   timer=setTimeout(()=>finish('timeout'),8500);
   const failed=e=>finish(e?.type||e?.status||'failed');
   try {
    const result=kind==='author'?T.navigate():T.navigateReward(kind);
    Promise.resolve(result).then(data=>{
     if (current!==attempt) return;
     if (data===false||data?.ok===false||data?.success===false||
         (data?.code!=null&&Number(data.code)!==0)||
         (data?.status!=null&&!['success','ok',0].includes(data.status))) return failed(data);
     accepted=true;
     if (left) return finish();
     clearTimeout(timer);
     timer=setTimeout(()=>finish('no_departure'),5000);
    },failed);
   } catch (e) {failed(e);}
  });
 }
 function away(){current?.leave();}
 root.addEventListener('blur',away);
 root.addEventListener('pagehide',away);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)away();});
 root.OfficeNavigation={go,dismiss};
})(window);
