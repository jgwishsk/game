(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const KEYS=[
  'exec-toy-owned-v1','exec-toy-loadout-v1','exec-toy-carry-v1',
  'exec-toy-campaign-v1','executive-toy-jiahao-v1','exec-toy-awp-v1','exec-toy-boost-v1',
  'exec-toy-operators-v1'
 ];
 const b64encode=obj=>btoa(unescape(encodeURIComponent(JSON.stringify(obj))))
  .replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
 const b64decode=code=>{code=String(code).replace(/-/g,'+').replace(/_/g,'/');while(code.length%4)code+='=';return JSON.parse(decodeURIComponent(escape(atob(code))));};
 const collect=()=>{const d={};for(const k of KEYS){const v=localStorage.getItem(k);if(v!=null)d[k]=v;}return d;};
 const makeCode=()=>b64encode({v:1,d:collect()});
 const linkFor=code=>location.href.split('#')[0]+'#save='+code;
 const extract=text=>{const m=String(text||'').trim().match(/#save=([A-Za-z0-9\-_]+)/);return m?m[1]:String(text||'').trim();};
 function apply(code){const obj=b64decode(code);if(!obj||!obj.d||typeof obj.d!=='object')throw new Error('bad');for(const k of KEYS){if(Object.prototype.hasOwnProperty.call(obj.d,k))localStorage.setItem(k,obj.d[k]);}}

 document.head.insertAdjacentHTML('beforeend','<style>#save-dialog{background:#111e20ef;padding:26px;width:min(560px,94vw);max-height:90dvh;color:#f8f4ea;border:1px solid #69757b;border-top:3px solid var(--amber,#edc17a);overscroll-behavior:contain}#save-dialog::backdrop{background:#000a;backdrop-filter:blur(7px)}#save-dialog header{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}#save-dialog h2{margin:0;font-size:22px;letter-spacing:.1em}#save-close{width:40px;height:40px;font-size:24px;padding:0}#save-dialog .save-body{display:flex;flex-direction:column;gap:9px}#save-dialog .save-note{font-size:13px;color:#c8d2cf;line-height:1.6;margin:0 0 4px}#save-dialog .save-label{font-size:13px;color:#e7c783;margin-top:4px}#save-dialog textarea{background:#0b1817;border:1px solid #ffffff2e;color:#f0ecd9;border-radius:4px;padding:10px;font:13px Consolas,monospace;resize:vertical;min-height:56px}#save-dialog .save-row{display:flex;gap:8px;flex-wrap:wrap}#save-dialog .save-row button{flex:1;white-space:nowrap}#save-dialog #save-status{font-size:12px;min-height:16px}</style>');

 document.body.insertAdjacentHTML('beforeend',`
 <dialog id="save-dialog" aria-label="存档导出导入">
  <header><h2>存档码 / 存档链接</h2><button id="save-close" aria-label="关闭">×</button></header>
  <div class="save-body">
   <p class="save-note">导出后把存档码或链接发给自己；下次打开粘贴进来，即可恢复已拥有武器、基地背包、关卡进度和嘉豪值。</p>
   <label class="save-label">导出存档码</label>
   <textarea id="save-out" readonly rows="3" placeholder="点「生成存档码」"></textarea>
   <div class="save-row">
    <button id="save-gen">生成存档码</button>
    <button id="save-copy-code">复制存档码</button>
    <button id="save-copy-link">复制存档链接</button>
   </div>
   <label class="save-label">粘贴存档码 / 存档链接</label>
   <textarea id="save-in" rows="3" placeholder="粘贴这里…"></textarea>
   <div class="save-row">
    <button id="save-import" class="primary">导入并恢复</button>
   </div>
   <small id="save-status"></small>
  </div>
 </dialog>`);

 const dialog=$('save-dialog');
 const status=(t,ok)=>{const el=$('save-status');el.textContent=t;el.style.color=ok?'#9be7a8':'#ffbc9d';};
 function fallbackCopy(text,msg){const ta=$('save-in');ta.value=text;ta.select();try{document.execCommand('copy');status(msg,true);}catch{status('复制失败，请手动选择文字复制。',false);}}
 function copy(text,msg){if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(()=>status(msg,true),()=>fallbackCopy(text,msg));}else fallbackCopy(text,msg);}
 $('save-gen').onclick=()=>{$('save-out').value=makeCode();status('存档码已生成。',true);};
 $('save-copy-code').onclick=()=>{if(!$('save-out').value)$('save-out').value=makeCode();copy($('save-out').value,'存档码已复制。');};
 $('save-copy-link').onclick=()=>{const c=$('save-out').value||makeCode();$('save-out').value=c;copy(linkFor(c),'存档链接已复制。');};
 $('save-import').onclick=()=>{try{apply(extract($('save-in').value));status('已恢复，正在重新载入…',true);setTimeout(()=>location.reload(),600);}catch{status('存档码无效或已损坏，请检查后重试。',false);}};
 $('save-close').onclick=()=>dialog.close();
 dialog.onclick=e=>{const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();};

 const launch=document.querySelector('.launch');
 if(launch){
  launch.insertAdjacentHTML('beforeend','<button id="save-export">导出存档</button><button id="save-import-btn">导入存档</button>');
  $('save-export').onclick=()=>{dialog.showModal();$('save-out').value=makeCode();};
  $('save-import-btn').onclick=()=>dialog.showModal();
 }

 const hash=(location.hash||'').match(/#save=([A-Za-z0-9\-_]+)/);
 if(hash){$('save-in').value=hash[1];dialog.showModal();status('检测到链接内的存档，点「导入并恢复」即可。',true);}
})();
