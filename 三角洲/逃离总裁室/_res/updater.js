/* 检查更新：联网对比线上版本，有新版则下载本地更新器(bat)，放到游戏目录双击即可下载压缩包并解压覆盖 */
(function(){
 'use strict';
 const LOCAL_VERSION = 28;                 // 发版时同步递增
 const MANIFEST_URL = 'https://jgwishsk.github.io/game/%E4%B8%89%E8%A7%92%E6%B4%B2/%E9%80%83%E7%A6%BB%E6%80%BB%E8%A3%81%E5%AE%A4/version.json';
 let lastInfo = null, checking = false;

 function notice(t, sec){ try{ window.BridgeGame && BridgeGame.notice(t, sec||3); }catch(e){} }

 async function fetchJson(url){
   const res = await fetch(url + (url.includes('?')?'&':'?') + 'cb=' + Date.now(), {cache:'no-store'});
   if(!res.ok) throw new Error('HTTP ' + res.status);
   return await res.json();
 }

 async function check(){
   if(checking) return {status:'checking'};
   checking = true;
   try{
     const info = await fetchJson(MANIFEST_URL);
     lastInfo = info;
     const remote = Number(info.version) || 0;
     checking = false;
     if(remote > LOCAL_VERSION) return {status:'new', info};
     return {status:'latest', info};
   }catch(e){
     checking = false;
     return {status:'error', message: String(e && e.message || e)};
   }
 }

 /* 生成更新器 bat：双击后自定位所在目录，逐镜像下载压缩包并解压覆盖 */
 function buildBat(urls){
   const psUrls = urls.map(u => "'" + u.replace(/'/g, "''") + "'").join(',');
   const ps = [
     "$ErrorActionPreference='Stop';",
     "$zip=Join-Path $env:TEMP 'escape_toy_update.zip';",
     "$urls=@(" + psUrls + ");",
     "$ok=$false;",
     "foreach($u in $urls){ try{ Write-Host ('Downloading: '+$u); Invoke-WebRequest -Uri $u -OutFile $zip -TimeoutSec 180; $ok=$true; break }catch{ Write-Host 'Mirror failed, trying next...' } };",
     "if(-not $ok){ Write-Host 'All mirrors failed. Check network and retry.' -ForegroundColor Red; pause; exit 1 };",
     "Write-Host 'Extracting and overwriting game files...';",
     "Expand-Archive -Path $zip -DestinationPath '%~dp0' -Force;",
     "Remove-Item $zip -Force;",
     "Write-Host 'Done. You can close this window, then reopen the game.' -ForegroundColor Green;",
     "pause"
   ].join(' ');
   return '@echo off\r\nchcp 65001 >nul\r\ncd /d "%~dp0"\r\ntitle Escape Toy Updater\r\necho ============================================\r\necho   Escape Toy (逃离总裁室) Updater\r\necho   Put this .bat into the GAME FOLDER, then double-click it.\r\necho ============================================\r\npowershell -NoProfile -ExecutionPolicy Bypass -Command "' + ps + '"\r\n';
 }

 function downloadUpdater(info){
   const urls = (info.mirrors && info.mirrors.length ? info.mirrors : [info.packageUrl]).filter(Boolean);
   if(!urls.length){ notice('更新包地址缺失', 3); return; }
   const bat = buildBat(urls);
   const blob = new Blob([bat], {type:'application/octet-stream'});
   const a = document.createElement('a');
   a.href = URL.createObjectURL(blob);
   a.download = '更新游戏.bat';
   document.body.appendChild(a);
   a.click();
   a.remove();
   setTimeout(()=>URL.revokeObjectURL(a.href), 3000);
   notice('已下载「更新游戏.bat」：把它放进游戏文件夹再双击，即可自动下载并覆盖新版', 8);
 }

 /* ---------- 菜单按钮与弹窗 ---------- */
 function mountUI(){
   const launch = document.querySelector('.launch');
   if(!launch) return;
   const btn = document.createElement('button');
   btn.id = 'update-btn';
   btn.type = 'button';
   btn.innerHTML = '检查更新';
   btn.style.marginLeft = '8px';
   launch.appendChild(btn);

   const dlg = document.createElement('dialog');
   dlg.id = 'update-dialog';
   dlg.style.cssText = 'max-width:420px;border:1px solid #edc17a66;border-radius:12px;background:#0d1716;color:#f3ead2;padding:18px;font:14px/1.7 Microsoft YaHei';
   dlg.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><b style="font-size:16px">检查更新</b><button id="update-close" aria-label="关闭" style="background:none;border:none;color:#f3ead2;font-size:20px;cursor:pointer">×</button></div>'
     + '<div id="update-body"></div>'
     + '<div style="margin-top:14px;display:flex;gap:10px"><button id="update-download" style="display:none;padding:8px 14px;border-radius:8px;border:1px solid #edc17a66;background:#1d2b28;color:#ffd98a;cursor:pointer">下载更新器</button></div>';
   document.body.appendChild(dlg);

   const body = dlg.querySelector('#update-body');
   const dlBtn = dlg.querySelector('#update-download');

   function openDialog(html, showDownload){
     body.innerHTML = html;
     dlBtn.style.display = showDownload ? '' : 'none';
     if(!dlg.open) dlg.showModal();
   }
   dlg.querySelector('#update-close').onclick = ()=>dlg.close();
   dlg.onclick = e=>{ const r=dlg.getBoundingClientRect(); if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) dlg.close(); };
   dlBtn.onclick = ()=>{ if(lastInfo) downloadUpdater(lastInfo); };

   async function runCheck(){
     btn.textContent = '检查中…';
     const res = await check();
     if(res.status==='checking') return;
     if(res.status==='latest'){
       btn.textContent = '检查更新';
       openDialog('<p>当前已是最新版本 <b>v' + LOCAL_VERSION + '</b>。</p>', false);
     }else if(res.status==='new'){
       const info = res.info;
       btn.textContent = '有新版 ▾';
       btn.style.color = '#ffd177';
       const notes = info.notes ? '<p style="opacity:.85">更新说明：' + info.notes + '</p>' : '';
       openDialog('<p>发现新版 <b>v' + (info.versionName || info.version) + '</b>（当前 v' + LOCAL_VERSION + '）</p>' + notes
         + '<p style="font-size:12px;opacity:.75">点「下载更新器」得到一个 <b>更新游戏.bat</b>，把它放进游戏所在文件夹再双击，会自动下载压缩包并覆盖旧文件。</p>', true);
     }else{
       btn.textContent = '检查更新';
       openDialog('<p>检查更新失败：' + (res.message || '网络不可达') + '</p><p style="font-size:12px;opacity:.75">线上版本清单暂时连不上，不影响正常游玩。</p>', false);
     }
   }
   btn.onclick = runCheck;

   // 启动后静默自查一次，有新版在按钮上提示
   setTimeout(async ()=>{
     const res = await check();
     if(res.status==='new'){ btn.textContent='有新版 ▾'; btn.style.color='#ffd177'; }
   }, 2500);
 }

 if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', mountUI); else mountUI();

 window.BridgeUpdater = { LOCAL_VERSION, check, downloadUpdater, get info(){return lastInfo;} };
})();
