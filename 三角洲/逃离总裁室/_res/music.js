(function(){
 'use strict';
 const g=BridgeGame,$=id=>document.getElementById(id),tracks=BRIDGE_MUSIC,key='executive-jh-music-v1';
 const prefs={enabled:true,volume:20,repeat:'list',index:0,duck:true};
 try{const p=JSON.parse(localStorage.getItem(key));if(p){for(const k of ['enabled','duck'])if(typeof p[k]==='boolean')prefs[k]=p[k];if(Number.isFinite(p.volume))prefs.volume=Math.max(0,Math.min(100,Math.round(p.volume)));if(Number.isInteger(p.index)&&tracks[p.index])prefs.index=p.index;if(['list','one'].includes(p.repeat))prefs.repeat=p.repeat;}}catch{}
 const audio=new Audio();audio.preload='metadata';audio.setAttribute('playsinline','');audio.volume=prefs.volume/100;
 let unlocked=false,open=false,resumeMatch=false,loaded=-1,attempt=0,duckUntil=0,applying=false,lastAllowed=false,error='',lastUi=0,saveNote='';
 document.body.insertAdjacentHTML('beforeend',`<section id="music-screen" class="overlay" hidden role="dialog" aria-modal="true" aria-labelledby="music-title"><div class="music-dialog">
 <header><div><small>FIELD RADIO / 本地音乐</small><h2 id="music-title">行动电台</h2></div><button id="music-close">完成</button></header>
 <p class="music-intro">两首歌曲已随游戏保存，可离线播放。调整音乐时战斗暂停。</p>
 <div id="music-now" aria-live="polite"></div><div class="music-transport"><button id="music-prev" aria-label="上一首">上一首</button><button id="music-play">播放</button><button id="music-next" aria-label="下一首">下一首</button></div>
 <div class="music-progress"><span id="music-time">00:00</span><i><b id="music-progress-fill"></b></i><span id="music-duration">--:--</span></div>
 <label class="music-volume">BGM 音量 <output id="music-volume-value"></output><input id="music-volume" type="range" min="0" max="100" step="1" aria-label="BGM 音量"></label>
 <div class="music-options"><label>播放方式<select id="music-repeat"><option value="list">列表循环</option><option value="one">单曲循环</option></select></label><label><input id="music-duck" type="checkbox">交火时自动压低音乐</label></div>
 <div id="music-list" aria-label="歌曲列表"></div><p id="music-status" role="status"></p><small id="music-save-note">音乐音量独立于枪声和脚步音量，设置保存在本机。</small>
 </div></section>`);
 $('menu-input-settings').insertAdjacentHTML('beforebegin','<button id="menu-music" class="music-open">音乐 ♫</button>');
 $('pause-input-settings').insertAdjacentHTML('afterend','<button id="pause-music">背景音乐 / 切歌</button>');
 $('input-settings').querySelector('.input-dialog>p').insertAdjacentHTML('afterend','<button id="settings-music" class="music-open">♫ 背景音乐 · 音量与切歌</button>');
 for(const [index,track]of tracks.entries()){const b=document.createElement('button');b.className='music-track';b.innerHTML='<em>'+String(index+1).padStart(2,'0')+'</em><span><b></b><small></small></span><i>播放</i>';b.querySelector('b').textContent=track.title;b.querySelector('small').textContent=track.artist;b.onclick=()=>{prefs.enabled=true;unlocked=true;select(index);};$('music-list').append(b);}
 function save(){try{localStorage.setItem(key,JSON.stringify(prefs));saveNote='';}catch{saveNote='设置本次有效，浏览器未允许保存。';}}
 function allowed(){return unlocked&&prefs.enabled&&!document.hidden&&(open||g.state.mode==='playing'||g.state.mode==='menu'||g.state.mode==='result');}
 function load(){if(loaded===prefs.index)return;attempt++;audio.pause();loaded=prefs.index;audio.src=tracks[loaded].src;audio.load();error='';}
 function play(){if(!allowed())return;load();const n=++attempt;audio.play().then(()=>{if(n!==attempt)return;if(!allowed())audio.pause();error='';render();}).catch(e=>{if(n!==attempt||e.name==='AbortError')return;error=e.name==='NotAllowedError'?'点击「播放」开启音乐。':'这首歌曲暂时无法播放，可切换下一首。';render();});}
 function sync(force=false){const yes=allowed();if(!yes){if(!audio.paused){attempt++;audio.pause();}}else if(force||yes!==lastAllowed)play();lastAllowed=yes;render();}
 function select(index){prefs.index=(index+tracks.length)%tracks.length;save();load();sync(true);}
 function activate(){unlocked=true;sync(true);}
 function scene(){sync();}
 function openPanel(){if(open)return;resumeMatch=g.state.mode==='playing';if(resumeMatch)g.pause('正在调整背景音乐，战斗已暂停。');open=true;unlocked=true;window.BridgeTouch?.cancel();$('music-screen').hidden=false;sync(true);$('music-close').focus();}
 function closePanel(){if(!open)return;open=false;$('music-screen').hidden=true;const resume=resumeMatch;resumeMatch=false;if(resume)g.resume();else sync();}
 function duck(){if(prefs.duck)duckUntil=performance.now()+700;}
 function tick(){const yes=allowed();if(yes!==lastAllowed)sync();const target=prefs.volume/100*(prefs.duck&&performance.now()<duckUntil?.3:1);if(Math.abs(audio.volume-target)>.002)audio.volume=Math.max(0,Math.min(1,audio.volume+(target-audio.volume)*.18));if(open&&performance.now()-lastUi>250){render();lastUi=performance.now();}}
 const time=t=>Number.isFinite(t)?String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0'):'--:--';
 function render(){if(applying)return;applying=true;const playing=!audio.paused&&allowed();$('music-now').textContent=tracks[prefs.index].title;$('music-play').textContent=playing?'暂停音乐':'播放音乐';$('music-play').setAttribute('aria-pressed',String(playing));$('music-volume').value=prefs.volume;$('music-volume-value').textContent=prefs.volume+'%';$('music-repeat').value=prefs.repeat;$('music-duck').checked=prefs.duck;$('music-time').textContent=time(audio.currentTime);$('music-duration').textContent=time(audio.duration);$('music-progress-fill').style.width=(audio.duration?Math.min(100,audio.currentTime/audio.duration*100):0)+'%';$('music-status').textContent=error||(!prefs.enabled?'音乐已关闭':document.hidden?'页面在后台，音乐已暂停':playing?'正在播放 · '+tracks[prefs.index].artist:!unlocked?'开始游戏后自动播放':g.state.mode==='paused'&&!open?'随游戏暂停，继续游戏后恢复':'正在准备播放');$('music-save-note').textContent=saveNote||'音乐音量独立于枪声和脚步音量，设置保存在本机。';[...$('music-list').children].forEach((b,i)=>{b.classList.toggle('selected',i===prefs.index);b.setAttribute('aria-pressed',String(i===prefs.index));b.querySelector('i').textContent=i===prefs.index?(playing?'播放中':'已选'):'播放';});applying=false;}
 for(const id of ['menu-music','pause-music','settings-music'])$(id).onclick=openPanel;
 $('music-close').onclick=closePanel;$('music-play').onclick=()=>{unlocked=true;prefs.enabled=audio.paused;save();sync(true);};
 $('music-prev').onclick=()=>{unlocked=true;select(prefs.index-1);};$('music-next').onclick=()=>{unlocked=true;select(prefs.index+1);};
 $('music-volume').oninput=e=>{prefs.volume=Number(e.target.value);audio.volume=prefs.volume/100;save();render();};$('music-repeat').onchange=e=>{prefs.repeat=e.target.value;save();};$('music-duck').onchange=e=>{prefs.duck=e.target.checked;save();};
 audio.addEventListener('ended',()=>{if(prefs.repeat==='one'){audio.currentTime=0;sync(true);}else select(prefs.index+1);});audio.addEventListener('error',()=>{attempt++;error='这首歌曲载入失败，请检查本地音乐文件，或切换下一首。';render();});audio.addEventListener('loadedmetadata',render);
 document.addEventListener('visibilitychange',()=>sync());window.addEventListener('pagehide',()=>{attempt++;audio.pause();});
 window.addEventListener('keydown',e=>{if(!open)return;e.stopImmediatePropagation();if(e.code==='Escape'){e.preventDefault();closePanel();}},true);
 window.BridgeMusic={activate,scene,tick,duck,open:openPanel,close:closePanel,select,get audio(){return audio;},get settings(){return{...prefs};},get isOpen(){return open;}};render();
})();
