// Timed classrooms. The teacher owns a single immutable pair of deadlines.
// Clients retain the fixed seat, local answer sheet and a persistent outbox.
const LISTEN_MS=25*60000,READ_MS=60*60000,remindAt=[30,20,15,10,5,3,2,1]
let clips=[],loadingClips=null,armed=false,nowBase=0,localBase=0,wallBase=0,beganOnPage=false,staged=false,rollUntil=0
function formal(){return role==='student'&&!!room&&!!state?.exam}
function sitting(){return formal()&&state.exam.phase<2}
function teacherTime(){
 if(!nowBase)return Date.now()+(state?.exam?.offset||0)
 return nowBase+Math.max(performance.now()-localBase,Date.now()-wallBase)
}
const BREAK_MS=120000
function phaseAt(e,t){
 if(!e.from)return -1
 if(t<e.from)return 0
 const end=e.from+LISTEN_MS
 if(t<end)return 1
 if(e.speaker){
  if(t<end+BREAK_MS)return 1.5
  if(!e.readAt||e.readAt<end+BREAK_MS||t<e.readAt)return 1.75
  return t<e.readAt+READ_MS?2:3
 }
 return t<end+READ_MS?2:3
}
function remainExam(e,t){
 const p=phaseAt(e,t)
 const deadline=p===0?e.from:p===1?e.from+LISTEN_MS:p===1.5?e.from+LISTEN_MS+BREAK_MS:p===2?(e.speaker?e.readAt:e.from+LISTEN_MS)+READ_MS:0
 return Math.max(0,Math.ceil((deadline-t)/1000))
}
function mmss(t){return Math.floor(t/60).toString().padStart(2,'0')+':'+String(t%60).padStart(2,'0')}
function stageLabel(e,t){
 const p=phaseAt(e,t)
 if(p===1.5)return '休息  '+mmss(remainExam(e,t))
 if(p===1.75)return '等候閱讀開始'
 return ['準備音訊','即將開始','聽力','閱讀','已截止'][p+1]+'  '+(e.from?mmss(remainExam(e,t)):'')
}
function startReading(){
 if(!proctorHost()||!hostState.speaker||hostState.readAt||phaseAt(hostState,Date.now())!==1.75||!online)return
 hostState.readAt=Date.now();broadcast();roster()
}
function breakPage(e,t,p){
 if(!$('#intermission')){
  pop.close()
  view('<section id="intermission" class="card center smallhero"><div class="eyebrow">正式考試　／　'+seat+' 號 · '+names[seat-1]+'</div><h2>聽力已收卷</h2><div id="restClock" style="font-size:clamp(32px,6vw,62px);font-weight:800;font-variant-numeric:tabular-nums;color:#08665b"></div><p id="restNote"></p><p class="sub" id="restAck"></p></section>')
 }
 $('#restClock').textContent=p===1.5?'休息 '+mmss(remainExam(e,t)):'等待老師開始閱讀'
 $('#restNote').textContent=p===1.5?'休息兩分鐘。請留在這個畫面。':'老師按下「開始閱讀」後，才會顯示第 22 題。'
 $('#restAck').textContent=e.ack>=1?'老師已收到聽力卷':'聽力已鎖定，等待補傳確認。'
}
function proctorHost(){return role==='host'&&hostState?.timed===1}
let awaitingSync=false,onAir=false,playerIssue=false,hostReadyCount=0
function canLaunch(){
 let present=periods[activeClass].filter(s=>Date.now()-hostSeen[s]<15500)
 return online&&present.length&&clips.length===21&&present.every(s=>students[s]?.primed&&students[s].ready)
}
function audioLabel(c){
 if(c>=84)return '聽力播放完畢，可檢查作答'
 let i=Math.floor(c/4)+1
 return '第 '+i+' 題　·　'+['第一遍','3 秒後播放第二遍','第二遍',i===21?'5 秒後開放檢查':'5 秒後自動換題'][c%4]
}
function startExam(){
 if(hostState.from||!canLaunch())return
 hostState.from=Date.now();hostState.run=true;hostState.hold=false
 hostState.cue=0;hostState.offsetSec=0;hostState.speaker=true
 masterPlay()
}
function masterPlay(){
 if(onAir||!proctorHost()||!hostState.speaker||clips.length!==21||phaseAt(hostState,Date.now())!==1||hostState.cue>=84)return
 resetTrack();onAir=true;playerIssue=false
 const id=turn,h=hostState
 function active(){return turn===id&&onAir&&phaseAt(h,Date.now())===1&&h.speaker}
 function failed(){
  if(!active())return
  resetTrack();onAir=false;playerIssue=true;roster()
 }
 function step(c){
  if(!active())return
  const resuming=h.cue===c
  if(!resuming){h.offsetSec=0;h.gapEnd=0}
  h.cue=c;h.index=Math.min(20,Math.floor(c/4))
  if(c===84){onAir=false;broadcast();roster();return}
  if(c%2){
   let delay=c%4===1?3000:5000
   if(!resuming||!h.gapEnd)h.gapEnd=Date.now()+delay
   gap=setTimeout(()=>step(c+1),Math.max(0,h.gapEnd-Date.now()))
  }else{
   let seen=h.offsetSec||0
   audio.src=clips[h.index]
   audio.defaultPlaybackRate=audio.playbackRate=1
   audio.onloadedmetadata=()=>{if(active()&&seen>0)audio.currentTime=Math.min(seen,audio.duration)}
   checkpoint=()=>{if(id===turn&&audio.currentTime>seen){h.offsetSec=seen=audio.currentTime;put('control.'+room,h)}}
   audio.ontimeupdate=()=>{if(audio.currentTime>seen+.5)checkpoint?.()}
   audio.onerror=failed
   audio.onended=()=>{
    if(!active())return
    checkpoint=null;audio.onended=audio.onerror=audio.ontimeupdate=audio.onloadedmetadata=null
    step(c+1)
   }
   audio.play().catch(failed)
  }
  broadcast();roster()
 }
 step(h.cue)
}
function followSpeaker(e){
 let c=e.cue
 if(!Number.isInteger(c)||c<0||c>84)return
 if(c===84){
  if(playing||!$('#clock')||$('#listenReel')){
   playing=0;pop.close();state.i=20;state.level=0;save();draw()
  }
  return
 }
 let i=Math.floor(c/4)
 if(!$('#listenReel')||i!==state.i||playing!==i+1){
  pop.close();playing=i+1;state.i=i;state.level=0
  put(key,state);listenPair(i)
 }
 now(audioLabel(c))
}
function teacherStrip(h,p,t){
 let el=$('#ctrl')
 if(!h.from){
  if(!$('#beginExam'))el.innerHTML='<button id="beginExam" class="main" onclick="startExam()">▶ 開始播放</button><b id="preparing"></b>'
  $('#beginExam').disabled=!canLaunch()
  if(!playerIssue)$('#preparing').textContent='老師音檔 '+hostReadyCount+' / 21　·　等候不計時'
  return
 }
 if(p>1&&onAir){resetTrack();onAir=false}
 if(p===1.5||p===1.75){
  if(!$('#beginRead'))el.innerHTML='<b id="phaseTime"></b><button class="main" id="beginRead" onclick="startReading()">開始閱讀</button><small id="restHelp"></small>'
  $('#beginRead').disabled=p!==1.75||!online
  $('#phaseTime').textContent=stageLabel(h,t)
  $('#restHelp').textContent=p===1.5?'休息結束後才可開始，學生看不到題目。':'按下後全班共用 60 分鐘。'
  return
 }
 if($('#beginRead'))el.replaceChildren()
 let need=p===1&&h.speaker&&!onAir&&h.cue<84
 if(!$('#phaseTime')||!!$('#resumeMaster')!==need)el.innerHTML='<b id="phaseTime"></b><span id="voiceStatus"></span>'+(need?'<button class="main" id="resumeMaster" onclick="masterPlay()">接續播放</button>':'')
 if($('#resumeMaster'))$('#resumeMaster').disabled=clips.length!==21
 $('#phaseTime').textContent=stageLabel(h,t)
 $('#voiceStatus').textContent=p===1&&h.speaker?audioLabel(h.cue)+(need?' · 等待老師接續':''):p===3?'全班已截止，請確認收卷狀態':'全班共用時間 · 到時自動鎖卷'
}
function rosterExam(){
 let h=hostState,t=Date.now(),p=phaseAt(h,t),ids=periods[activeClass],n=liveCount()
 $('#count').textContent=n+' / '+ids.length+' 已加入'
 teacherStrip(h,p,t)
 $('#seats').innerHTML=ids.map(s=>{
  let d=students[s],live=t-hostSeen[s]<15500
  let L=d?.L||0,R=d?.R||0,final=d?.closed===2,listen=d?.closed>=1
  let status=final?'整卷已收':p===3?'已截止 · 待補傳':p>1?(listen?(p===2?'聽力已收 · 閱讀中':'聽力已收'):'聽力待補傳'):p===1?'聽力中':d?.primed?'已就位':d?.ready?'請更新頁面':'選對手中'
  return '<div class="seat '+(live?'live':'')+'"><b>'+s+' 號 · '+names[s-1]+'</b>　'+(!d?'等待加入':(live?'● ':'離線 · ')+status)+'<br>'+(d?'聽力 '+L+'/21　閱讀 '+R+'/43　未答 '+(64-L-R)+(showGraph&&final?'　答對 '+d.sim+' / 64':''):'')+'<div class="progress"><div style="width:'+100*(L+R)/64+'%"></div></div></div>'
 }).join('')
 let stat=$('#goReport');if(stat)stat.disabled=p!==3
 let graph=$('#graph');if(graph)graph.disabled=p!==3
}
function examPacket(){
 let e=state.exam,grid=range(0,64).map(i=>answered(i)?String(state.a[i]):'-').join('')
 return {grid,stamp:e?.from||0,closed:e?.phase||0,primed:state.mode!=='intro',screen:2,sync:awaitingSync,serial:e?.serial||0,protocol:1}
}
function acceptExam(m){
 let h=hostState,old=students[m.seat],t=Date.now()
 if(m.protocol!==1){if(!$('#notice'))$('#ctrl').insertAdjacentHTML('afterend','<p id="notice">請舊版學生重新整理後再加入。</p>');tx?.(h);return}
 if(!/^[-0-3]{64}$/.test(m.grid)||!Number.isSafeInteger(m.serial)||![0,1,2].includes(m.closed)||m.closed>(phaseAt(h,t)===3?2:phaseAt(h,t)>1?1:0)||m.stamp&&m.stamp!==h.from)return
 if(h.speaker&&m.screen!==2)m.primed=false
 if(h.speaker&&!h.readAt&&m.grid.slice(21).replaceAll('-',''))return
 let s=m.seat,first=!hostSeen[s]||t-hostSeen[s]>8000
 hostSeen[s]=t
 if(h.from&&!m.stamp||old&&(old.closed>m.closed||old.serial>m.serial||old.closed>=1&&m.grid.slice(0,21)!==old.grid.slice(0,21)||old.closed===2&&old.grid!==m.grid)){
  tx?.(h);return
 }
 let ans=[...m.grid],miss=[]
 if(ans.some((v,i)=>v!=='-'&&+v>=Q[i].o.length))return
 let L=ans.slice(0,21).filter(v=>v!=='-').length,R=ans.slice(21).filter(v=>v!=='-').length
 let sim=0,listen=0
 ans.forEach((v,i)=>{if(v==='-')return;if(+v!==Q[i].k)miss.push(i);else{sim++;if(i<21)listen++}})
 if(m.closed===2)for(let i=0;i<64;i++)if(ans[i]==='-')miss.push(i)
 students[s]={...m,L,R,sim,listen,miss,score:sim,done:L+R}
 put('list.'+room,students)
 if(m.closed){h.receipts??={};h.receipts[s]=m.closed;put('control.'+room,h)}
 if(first||m.closed!==(old?.closed||0)||m.sync&&!old?.sync)tx?.(h)
 rosterExam()
}
function examReport(){
 if(phaseAt(hostState,Date.now())!==3)return
 let data=Object.values(students)
 popup('<h2>正式考試 · '+periodTitle[activeClass]+'</h2>'+data.map(d=>'<p><b>'+d.seat+' 號　'+(d.closed===2?'已收卷':'待補傳 · 暫存')+'</b><br>聽力 '+d.listen+' / 21　閱讀 '+(d.sim-d.listen)+' / 43　總分 '+d.sim+' / 64<br>未答題號　'+([...d.grid].flatMap((c,i)=>c==='-'?[i+1]:[]).join('、')||'無')+'</p>'+(d.closed===2?'<button onclick="chooseFilm('+d.seat+')">製作 '+d.seat+' 號錯題 MP4</button>':'')).join('')+'<button class="main wide" onclick="examCSV()">儲存正式考試 CSV</button>')
}
function examCSV(){
 let rows=[['班別','座號','收卷','聽力/21','閱讀/43','總分/64','未答',...range(1,65).map(i=>'第'+i+'題')]]
 for(let d of Object.values(students))rows.push([activeClass,d.seat,d.closed===2?'已收卷':'待補傳',d.listen,d.sim-d.listen,d.sim,64-d.done,...[...d.grid].map(v=>v==='-'?'未答':A[+v])])
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}));a.download='Avy_Exam64_Class'+activeClass+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
async function loadClips(){
 if(loadingClips)return loadingClips
 loadingClips=(async()=>{
  let links=[],pending=range(1,22),n=0
  async function load(){while(pending.length){
   let i=pending.shift(),r=await fetch('a'+i+'.mp3?v=ka',{cache:'force-cache'})
   if(!r.ok)throw Error('HTTP '+r.status)
   let url=URL.createObjectURL(await r.blob()),el=document.createElement('audio')
   await new Promise((ok,no)=>{el.preload='auto';el.oncanplay=()=>isFinite(el.duration)&&el.duration>0?ok():no();el.onerror=no;el.src=url})
   links[i-1]=url;n++;hostReadyCount=n
   if($('#preparing'))$('#preparing').textContent='音檔已備妥 '+n+' / 21'
  }}
  await Promise.all([load(),load(),load()]);clips=links
  if(proctorHost()){playerIssue=false;roster()}else if($('#arm')){$('#arm').disabled=false;$('#arm').textContent='戴好耳機，準備聽力'}
 })().catch(()=>{loadingClips=null;playerIssue=true;if(proctorHost()&&!$('#preparing'))$('#ctrl').insertAdjacentHTML('beforeend','<b id="preparing"></b>');if($('#preparing'))$('#preparing').innerHTML='音檔未齊，請檢查網路。<button onclick="loadClips()">重新下載</button>'})
 return loadingClips
}
function preparation(){
 if(state.exam?.speaker){
  view('<section class="card center smallhero"><div class="eyebrow">正式考試　／　'+seat+' 號 · '+names[seat-1]+'</div><h2>電腦對手　'+bots[state.bot]+'</h2><p>聽力 21 題 · 25 分鐘　／　閱讀 43 題 · 60 分鐘</p><p id="armNote">已就位　·　等老師開始播放</p><b>聽老師的喇叭，平板只要看題和作答。</b></section>')
  return
 }
 view('<section class="card center smallhero"><div class="eyebrow">正式考試　/　'+seat+' 號 · '+names[seat-1]+'</div><h2>電腦對手　'+bots[state.bot]+'</h2><p>聽力 21 題 · 25 分鐘　／　閱讀 43 題 · 60 分鐘</p><p id="preparing">'+(clips.length===21?'音檔已備妥 21 / 21':'正在載入 21 題原音…')+'</p><button class="main" id="arm" onclick="armExam()" '+(clips.length===21?'':'disabled')+'>戴好耳機，準備聽力</button><p id="armNote">按一次，老師開始後會自動連播。請勿關閉畫面。</p></section>')
 loadClips()
}
async function armExam(){
 if(clips.length!==21||armed||!sitting())return
 let e=state.exam
 $('#arm').disabled=true
 try{
  // Unlock the one shared player with a short, silent PCM buffer on this gesture.
  audio.src='data:audio/wav;base64,'+silentWav
  await audio.play()
  if(!sitting())return
  audio.pause();armed=true;staged=true
  $('#arm')?.remove()
  if($('#armNote'))$('#armNote').textContent='已就位，請等老師開考。'
  save();enforceExam()
 }catch{if($('#arm')){$('#arm').disabled=false;$('#armNote').textContent='請再按一次允許播放。'}}
}
const silentWav='UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSADAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA=='
function receiveExam(m){
 let e=state.exam??={from:0,phase:0,seen:[],serial:0}
 if(!Number.isFinite(m.sent)||!Number.isSafeInteger(m.from)||m.from<0||e.from&&m.from!==e.from)return
 if(m.sent<(e.stamp||0))return
 e.stamp=m.sent;awaitingSync=false
 nowBase=m.sent;localBase=performance.now();wallBase=Date.now()
 e.offset=nowBase-wallBase
 let change=!e.from&&m.from
 e.from=m.from
 if(m.speaker){
  e.speaker=true
  if(!e.readAt&&Number.isSafeInteger(m.readAt)&&m.readAt>=e.from+LISTEN_MS+BREAK_MS&&m.readAt<=m.sent)e.readAt=m.readAt
  if(Number.isInteger(m.cue)&&m.cue>=0&&m.cue<=84)e.cue=Math.max(m.cue,e.cue??-1)
 }
 e.ack=Math.max(e.ack||0,m.receipts?.[seat]||0)
 running=!!e.from;paused=false;state.rev=m.rev
 put(key,state)
 if(state.mode==='intro')return
 if(!staged||change){
  staged=true
  if(e.phase===2){draw();sendStats();return}
  if(!armed&&phaseAt(e,teacherTime())<=1&&remainingTrack()<21&&(!e.speaker||!e.from))preparation()
 }
 enforceExam()
 if(change)sendStats()
}
function refreshReceipt(){
 const el=$('#delivery')
 if(el)el.textContent=state.exam.ack===2?'老師已收到整份考卷':'已鎖卷，等待老師端收件。請保持頁面開啟，重新連線後會自動補傳。'
}
function enforceExam(){
 if(!formal()||state.mode==='intro')return
 let e=state.exam,t=teacherTime(),p=phaseAt(e,t)
 if(e.phase===2){refreshReceipt();return}
 if(!e.from)return
 if(p>1&&e.phase<1){
  e.phase=1;readyState();pop.close();resetTrack()
  for(let i=0;i<21;i++)state.lock[i]=true
  state.mode='break';e.serial++;save()
 }
 if(e.phase===1&&state.mode==='break'&&p===1)return
 if(p===1.5||p===1.75){breakPage(e,t,p);return}
 if(p===2&&state.mode==='break'){state.i=21;state.level=1;state.mode='quiz';save();draw()}
 if(p===3&&e.phase<2){
  document.getElementById('timeTip')?.remove();e.phase=2;pop.close();resetTrack();readyState()
  for(let i=0;i<64;i++)state.lock[i]=true
  state.mode='submitted';state.level=3;state.i=63;e.serial++;save();draw();return
 }
 if(p===2){
  if(!$('#clock')&&state.mode==='quiz')draw()
  warnReading(e,remainExam(e,t))
 }else if(p===1&&e.speaker&&state.mode==='quiz'&&e.phase===0){if(!awaitingSync)followSpeaker(e)}else if(p===1&&!playing&&!beganOnPage&&state.mode==='quiz'){
  if(remainingTrack()===21||armed){
   running=true;beganOnPage=true
   if(remainingTrack()<21)startListening();else draw()
  }else if(!$('#arm'))preparation()
 }
 if($('#armNote')&&armed)$('#armNote').textContent=e.from?'已就位　·　'+stageLabel(e,t):'已就位，請等老師開考。'
 if($('#clock'))$('#clock').textContent=stageLabel(e,t)
}
function warnReading(e,left){
 let due=remindAt.filter(m=>left<=m*60&&!e.seen.includes(m))
 if(!due.length)return
 e.seen.push(...due);put(key,state)
 let mins=due.at(-1)
 if(left<mins*60-10)return
 document.getElementById('timeTip')?.remove()
 let node=document.createElement('div');node.id='timeTip';node.role='alert';node.textContent='閱讀剩下 '+mins+' 分鐘'
 ;(pop.open?pop:document.body).append(node);setTimeout(()=>node.remove(),6000)
}
function examCanEdit(i){
 if(!sitting()||state.mode!=='quiz')return false
 if(state.exam.speaker&&!state.exam.phase&&state.exam.cue!==84&&(!playing||Math.floor(state.exam.cue/4)!==i))return false
 const p=phaseAt(state.exam,teacherTime())
 if(p!==state.exam.phase+1){enforceExam();return false}
 return (p===1&&i>=0&&i<21||p===2&&i>=21&&i<64)&&!state.lock?.[i]
}
function examNumbers(){
 if(!sitting()||state.mode!=='quiz'||![1,2].includes(phaseAt(state.exam,teacherTime()))||playing||state.exam.speaker&&state.exam.phase===0&&state.exam.cue!==84)return
 const seq=state.exam.phase?range(21,64):range(0,21),leaves=seq.filter(i=>!answered(i))
 popup('<h2>'+(state.exam.phase?'閱讀 22～64':'聽力 1～21')+'　未答 '+leaves.length+' 題</h2><p>淺綠已答，黃線是標記題。倒數結束會自動交卷。</p><div class="numbers">'+seq.map(i=>'<button class="num '+(answered(i)?'done ':'')+(state.flags[i]?'flag ':'')+(i===state.i?'current':'')+'" onclick="jump('+i+')">'+(i+1)+'</button>').join('')+'</div>'+(leaves.length?'<button class="wide main" onclick="jump('+leaves[0]+')">前往未答題</button>':'<b>全部已答，可以檢查答案。</b>'))
}
function submitted(){
 let miss=range(0,64).filter(i=>!correct(i))
 view('<section class="card center smallhero"><div class="eyebrow">正式考試　/　'+seat+' 號　·　'+names[seat-1]+'</div><h2>已自動交卷</h2><p id="delivery"></p><p>聽力 '+score(21)+' / 21　　閱讀 '+(score(64)-score(21))+' / 43　　未答 '+range(0,64).filter(i=>!answered(i)).length+'</p>'+race(64)+'<div class="controls"><button onclick="revise(range(0,64))">逐題解析</button><button onclick="revise(range(0,64).filter(i=>!correct(i)))">重練錯題 '+miss.length+'</button><button class="main" id="afterExam" onclick="nextBuild(63)">開始島嶼建設</button><button onclick="chooseFilm(0)">錯題 MP4</button></div><p class="sub">考後才開放建設和潮汐回顧。重練不改初答，完成建設後可接續第 65 題。</p></section>')
 refreshReceipt()
}
setInterval(()=>{if(typeof role!=='undefined'&&formal())enforceExam()},250)
document.addEventListener('visibilitychange',()=>{if(formal()){enforceExam();sendStats()}})
window.addEventListener('pageshow',()=>{if(formal())enforceExam()})
// The lower card never accepts an answer. A held finger cannot submit on a new card.
function listenPair(i){
 let old=$('#listenReel'),advance=old&&+old.dataset.i+1===i
 const card=(idx,peek)=>{
  const q=Q[idx],tag=idx<3?'辨識句意':idx<11?'基本問答':'言談理解'
  return '<section class="earCard '+(peek?'peek':'currentQ')+'" data-idx="'+idx+'"><div class="earHead"><b>'+(peek?'預看':'作答')+' · 第 '+(idx+1)+' 題</b><span>'+tag+'</span><span class="spacer"></span>'+(peek?'下一題':'<small id="status"></small>')+'</div><div class="earBody '+(idx<3?'earPics':'earText')+'">'+q.o.map((o,j)=>'<button type="button" class="option" '+(peek?'disabled tabindex="-1"':'onclick="pickEar(event,'+idx+','+j+')"')+'><b>'+A[j]+'</b>'+(idx<3?'<div class="earPic">'+listenPic(idx,j)+'</div>':o)+'</button>').join('')+'</div></section>'
 }
 let bottom=i<20?card(i+1,true):'<section class="earCard peek endEar"><b>聽力最後一題</b><p>播完後，可用題號表補答與檢查。</p></section>'
 const prev=advance?old.firstElementChild:null
 view('<div class="earTop"><b id="clock"></b><span id="now" role="status"></span><span class="spacer"></span><button id="flag" onclick="flag()">'+(state.flags[i]?'★ 已標記':'☆ 標記')+'</button></div><div id="listenReel" data-i="'+i+'">'+card(i,false)+bottom+'</div>')
 let reel=$('#listenReel')
 if(advance){
  let dy=reel.children[1].offsetTop-reel.children[0].offsetTop
  let shift={duration:380,easing:'cubic-bezier(.2,.72,.23,1)'}
  rollUntil=performance.now()+430
  prev.removeAttribute('data-idx');prev.querySelectorAll('[id]').forEach(b=>b.removeAttribute('id'));prev.inert=true
  prev.style.cssText='position:absolute;inset:0 0 auto;height:'+reel.firstElementChild.offsetHeight+'px;pointer-events:none'
  reel.append(prev)
  prev.animate([{transform:'translateY(0)'},{transform:'translateY(-'+dy+'px)'}],shift).finished.then(()=>prev.remove(),()=>prev.remove())
  for(let el of [reel.children[0],reel.children[1]])el.animate([{transform:'translateY('+dy+'px)'},{transform:'translateY(0)'}],shift)
 }
 tick();styleOptions()
}
function pickEar(ev,i,j){
 if(state.i!==i||performance.now()<rollUntil||!playing||ev.currentTarget.disabled)return
 selectAnswer(j)
}
