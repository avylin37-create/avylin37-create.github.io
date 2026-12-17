// Coral Bay — landing screen. All saves, classroom transport and scoring stay in app.js.
function crest(i){
 const art=[
 '<path fill="#ed523c" d="M35 9L13 16l22 4Z"/><path d="M35 10v45" stroke="#984428" stroke-width="4"/><path fill="url(#sail)" d="M31 21Q11 31 9 48l22-4Z"/><path fill="#ff6552" d="M13 37l18-6v7l-21 6Z"/><path fill="url(#sail)" d="M39 12q20 13 24 36l-24-4Z"/><path fill="#40bad7" d="M39 33l20 4 3 8-23-5Z"/><path fill="#d84028" d="M4 48q31 7 64 0L55 63H19Z"/><path fill="#fff9cb" d="M7 50q28 6 58 0l-4 5q-24 5-49 0Z"/>',
 '<path d="M14 62l8-35h25l10 35" fill="url(#tower)"/><path d="M20 36h29l2 10H18zm-5 20h40l2 7H13z" fill="#ff5943"/><path d="M31 61v-7a4 4 0 0 1 8 0v7" fill="#245177"/><path fill="#2d5572" d="M20 15h30v14H20Z"/><path fill="#ffdc54" d="M23 17h24v10H23z"/><path stroke="#bc653c" stroke-width="2" d="M31 16v12m8-12v12"/><rect fill="#396088" x="15" y="26" width="40" height="5" rx="2"/><path fill="#f84e39" d="M12 16Q35-7 58 16Z"/><circle fill="#ffce36" cx="35" cy="5" r="4"/><path d="M15 22L5 26V17ZM55 22l11 4v-9z" fill="#fff199"/>',
 '<rect x="27" y="7" width="18" height="18" rx="8" stroke="#a95526" stroke-width="6" fill="none"/><rect x="7" y="33" width="58" height="26" rx="8" fill="#b24d25"/><rect x="13" y="13" width="46" height="52" rx="13" fill="url(#pack)"/><rect x="19" y="39" width="34" height="20" rx="6" fill="#ffca4a"/><path fill="#ef8423" d="M14 32h44v-9q0-11-13-11H26q-12 0-12 11z"/><path stroke="#804423" stroke-width="6" d="M24 25v13m24-13v13"/><path fill="#fff7ce" d="M36 15l6 7-6 7-6-7zm-9 32h18v4H27z"/>'
 ]
 return '<svg viewBox="0 0 72 72" aria-hidden="true"><defs><linearGradient id="'+['sail','tower','pack'][i]+'"><stop stop-color="'+(i==2?'#ffb634':'#fffdda')+'"/><stop offset="1" stop-color="'+(i==2?'#da5c21':'#b1dfed')+'"/></linearGradient></defs><ellipse cx="36" cy="63" rx="30" ry="5" fill="#05394e" opacity=".24"/>'+art[i]+(i<2?'<path d="M6 60q7 6 15 1t15 0 15 0 14-1" fill="none" stroke="#38cce7" stroke-width="6" stroke-linecap="round"/>':'')+'</svg>'
}
function front(){
 const save=get('solo.115')||get('solo'),count=Object.values(save?.a||{}).filter(x=>x!=null).length
 const wheel='<svg viewBox="0 0 40 40" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.5"><circle cx="20" cy="20" r="13"/><circle cx="20" cy="20" r="4"/><path stroke-linecap="round" stroke-width="2.7" d="M20 2v36M2 20h36M7 7l26 26M33 7L7 33"/></svg>'
 const item=(i,action,label,hint)=>'<button class="voyage v'+i+'" onclick="'+action+'">'+crest(i)+'<span><b>'+label+'</b><small>'+hint+'</small></span><i aria-hidden="true"></i></button>'
 view(`<section class="port">
 <div class="mast"><strong>${wheel}Avy English</strong><span>會考英語　第一至四冊</span><a href="#demo" onclick="demo();return false"><i>▶</i> 建設示範</a><button aria-label="更多選項" onclick="moreMenu()">•••</button></div>
 <div class="crest"><div>ＣＯＲＡＬ　ＢＡＹ</div><h1>海島<span>生存戰</span></h1></div>
 ${sea(7,'<span class="spinHint">↔　拖曳旋轉　·　雙指縮放</span>')}
 <nav aria-label="遊戲模式">
 ${item(0,get('solo')?'pickSolo()':'solo()' ,save?'繼續自己玩':'自己玩',save?'單機挑戰 · 已答 '+count+' 題 · 免代碼':'單機挑戰 · 不需要房間碼')}
 ${item(1,'hostMenu()','老師開房','建立教室 · 自動產生房間碼')}
 ${item(2,'joinMenu()','學生加入','加入老師的教室')}
 </nav><dialog id="gate" aria-labelledby="gateLabel"></dialog>
 </section>`)
 const gate=$('#gate')
 gate.addEventListener('close',()=>{if(!role&&(params().has('join')||params().has('teacher')))history.replaceState(null,'',location.pathname+location.search)})
 const tours=$('.port .tour'),lens=$('.port .lens')
 tours.prepend(lens.querySelector('.reset'))
 for(const btn of tours.children)btn.addEventListener('click',()=>{for(const b of tours.children)b.setAttribute('aria-pressed',String(b===btn))})
 tours.firstChild.setAttribute('aria-pressed','true')
}
function sheet(title,inside){
 const g=$('#gate')
 g.innerHTML='<div class="gateTop"><h2 id="gateLabel">'+title+'</h2><button autofocus aria-label="回主選單" onclick="this.closest(\'dialog\').close()">×</button></div>'+inside
 if(!g.open)g.showModal()
 g.scrollTop=0
}
function moreMenu(){
 sheet('更多選項',`<button class="wide" onclick="demo();chooseFilm(0)">體驗錯題影片</button>
 ${(get('solo.115')||get('solo'))?'<button class="wide" onclick="pickSolo()">管理單機進度</button>':''}
 <p class="sub">會考英語 · 第一至四冊 · 三版本混合練習</p><a href="credits.txt">製作資訊</a>　<a href="sources115.html">照片授權</a>`)
}
function restartMenu(){
 sheet('管理單機進度','<p>繼續挑戰會保留原本的成績和建設。重新開始會清除這個瀏覽器的單機紀錄，教室進度不受影響。</p><button class="wide main" onclick="solo()">繼續自己玩</button><button class="wide" onclick="solo(true)">清除進度並重新開始</button>')
}
const periods={1:[1,2,3,4],2:[5]},periodTitle={1:'第一班 · 1～4 號',2:'第二班 · 5 號'}
const previousRoom=p=>get(p===2?'lastHost5':'lastHost')
let activeClass=1
function hostMenu(p=params().get('slot')==='2'?2:1){
 const t=previousRoom(p),back=valid(t),other=get('olderRoom.'+p)
 const past=[...new Set([other,...(get('archive.'+p)||[])])].filter(v=>valid(v)&&v!==t&&v!==previousRoom(3-p)&&(!get('slot.'+v)||get('slot.'+v)===p))
 sheet('老師開房',`<div class="classTabs">${[1,2].map(i=>'<button aria-pressed="'+(i===p)+'" onclick="hostMenu('+i+')">'+periodTitle[i]+'</button>').join('')}</div>
 <p>老師統一播放聽力，限時 25 分鐘。休息 2 分鐘後由老師開始閱讀，限時 60 分鐘。請保持老師畫面開啟。${p===2?'只有 5 號，選好對手就能開始。':'只需 1～4 號，缺席也可開始。'}</p>
 ${back?'<button id="resumeRoom" class="wide main" onclick="host(previousRoom('+p+'),'+p+')">重開'+(p===2?'第二班':'第一班')+' · 延續進度（'+(get("control."+t)?.timed?"正式監考":get("control."+t)?.book===2?"舊版挑戰":"原題版")+'）</button>':''}
 <button class="wide ${back?'':'main'}" id="newRoom" onclick="newClass(${p},'R')">${p===2?'第二班':'第一班'} · 開新教室（115 正式監考）</button>
 ${past.length?'<details><summary>先前教室與成績（'+past.length+'）</summary>'+past.map(v=>'<button class="wide" onclick="host(&quot;'+v+'&quot;,'+p+')">'+(get('control.'+v)?.book===2?'115 題型版':'原題版')+' · '+v+'</button>').join('')+'</details>':''}
 <details><summary>連線說明與備用方式</summary><p class="sub">不同教室的進度分開保存。請使用原瀏覽器，不要清除網站資料。一般連線透過 EMQX 公開服務中轉加密訊息。備用由 PeerJS 協助配對。只同步座號、作答狀態和成績，請勿公開房間碼。</p><button class="wide" onclick="newClass(${p},'P')">備用 · 裝置直連</button>${valid(other)&&other!==t?'<button class="wide" onclick="host(get(\'olderRoom.'+p+'\'),'+p+')">回到本班前一間教室</button>':''}</details>`)
}
function newClass(p,type){
 if(valid(previousRoom(p))&&!confirm('這會建立全新的教室，進度從頭開始。要接續上次的課請按取消，再選「延續進度」。確定開新教室？'))return
 let r
 do{r=type+rand(12)}while(get('control.'+r)||previousRoom(1)===r||previousRoom(2)===r)
 host(r,p)
}
async function switchClass(p){
 if(!confirm(proctorHost()&&hostState.from&&phaseAt(hostState,Date.now())<3?'切換教室後，原班倒數不會暫停。需重開原教室收卷。要切換嗎？':'切換教室會中斷本班連線，成績與進度會保留。要切換嗎？'))return
 stopAudio()
 if(!proctorHost()&&hostState.run&&!hostState.hold){hostState.hold=true;hostState.rev++;put('control.'+room,hostState);await tx?.(hostState)}
 location.replace(location.pathname+'?change='+Date.now()+'#teacher&slot='+p)
}
function joinMenu(){
 const incoming=params().get('join')||'',code=clean(incoming)
 // Old QR links (no slot) always belong to the original four-seat class.
 const fixed=valid(code)?(params().get('slot')==='2'?2:1):0
 const old=get(fixed===2?'last5':'last'),same=valid(code)&&old?.room===code
 const label=s=>'<label><input type="radio" name="seat" value="'+s+'" '+(fixed===2||same&&old.seat===s?'checked':'')+'><span><b>'+s+' 號</b>'+names[s-1]+'</span></label>'
 sheet('學生加入',`<form id="boarding" data-slot="${fixed}">
 <label for="code">房間碼</label>
 <p class="sub">${fixed?'已從連結帶入房間碼，請確認座位。':'用平板相機掃老師的 QR Code，或輸入老師畫面上的 13 碼。'}</p>
 <input id="code" placeholder="輸入 13 碼房間碼" autocapitalize="characters" autocomplete="off" spellcheck="false" value="${code}" ${fixed?'readonly':''}>
 <fieldset><legend>${fixed?periodTitle[fixed]:'選擇固定座位'}</legend><p class="sub">動物是座位代號。請用老師分配的號碼，重連也選同一號。</p><div class="berths ${fixed?'c'+fixed:'allSeats'}">
 ${(fixed?periods[fixed]:[1,2,3,4,5]).map(label).join('')}</div>
 ${!fixed?'<div class="classKey"><span>第一班 · 1～4 號</span><span>第二班</span></div>':''}</fieldset>
 <div class="warn" id="msg" role="alert"></div>
 <button class="main wide" type="submit">加入老師的教室 →</button>
 </form>`)
 const form=$('#boarding')
 form.onsubmit=e=>{e.preventDefault();enter()}
 form.oninput=()=>{$('#msg').textContent=''}
}
function enter(){
 const r=$('#code').value.toUpperCase().replace(/[\s-]/g,''),s=Number($('#boarding input:checked')?.value)
 const fixed=Number($('#boarding').dataset.slot),p=s===5?2:1
 if(!valid(r))return $('#msg').textContent='請檢查老師畫面上的 13 碼，或重新掃碼。'
 if(!periods[p].includes(s)||fixed&&fixed!==p)return $('#msg').textContent='請先選擇老師分配的座位。'
 if(get('slot.'+r)&&get('slot.'+r)!==p)return $('#msg').textContent='這個房間碼屬於另一班，請掃老師的 QR Code。'
 history.replaceState(null,'','#join='+r+'&slot='+p+(params().get('join')===r&&params().get('book')?'&book='+params().get('book'):''))
 activeClass=p;put(p===2?'last5':'last',{room:r,seat:s});play(r,s)
}
function offlineSeat(){
 const r=params().get('join'),p=params().get('slot')==='2'?2:1,last=get(p===2?'last5':'last')
 return location.search.includes('offline=1')&&valid(r||'')&&last?.room===r&&periods[p].includes(last.seat)?last.seat:0
}
