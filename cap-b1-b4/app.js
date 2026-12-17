'use strict';
const $=s=>document.querySelector(s),root=$('#app'),pop=$('#pop'),params=()=>new URLSearchParams(location.hash.slice(1)),A='ABCD',titles=['潮間帶聽力','森林補給','海灣調查','古道探險','營地修復','海圖解密','燈塔決戰','自由加練'],rewards=['篝火','帳篷','木棧橋','補給箱','高腳屋','帆船','燈塔','救援旗'],cuts=[0,21,40,52,64,80,92,100,120],minutes=[25,20,20,20,15,25,20,20],names=['海龜','海豚','飛魚','海星','海獺'],bots=['小浪','珊瑚','極光'],rates=[.45,.6,.76]
const get=k=>{try{return JSON.parse(localStorage.getItem('bay4.'+k))}catch{return null}},put=(k,v)=>{try{localStorage.setItem('bay4.'+k,JSON.stringify(v))}catch{$('#signal').textContent='無法儲存，請勿關閉頁面'}},range=(a,b)=>Array.from({length:b-a},(_,i)=>a+i),clean=v=>v.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,13),rand=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>'23456789ABCDEFGHJKLMNPQRSTUVWXYZ'[v%32]).join(''),valid=s=>/^[PR][2-9A-HJ-NP-Z]{12}$/.test(s)
let state,room='',seat=0,key='',role='',online=false,last=0,onlineMsg='',paused=false,running=false,hostState,students={},startedAt=0,review=null,playing=0,tx,follow=-1,showGraph=false,hostSeen={},pending=false
function view(t){dispose3();root.innerHTML=t;document.body.classList.toggle('atPort',!!root.querySelector('.port'));window.scrollTo(0,0);let hero=root.querySelector('.bayHero');if(hero)launch3(hero,true,true).catch(e=>{console.error(e);bayFail(hero)})}
function popup(t){pop.innerHTML=t+'<button class="wide" onclick="pop.close()">關閉</button>';if(!pop.open)pop.showModal()}
function sea(n,extra=''){return '<div class="sea bayHero">'+bayMarkup(extra)+'</div>'}
function home(){if(proctorHost()&&hostState.from&&phaseAt(hostState,Date.now())<3){if(confirm('考試倒數不會暫停。離開後須重開原教室才能繼續收卷，確定離開？'))location.replace(location.pathname);return}if(!role||role==='demo'||confirm(role=='host'?'離開後暫停連線，原房號可在這台裝置重開。':'進度已存在這個瀏覽器，回到入口？'))location.replace(location.pathname+'?home='+Date.now())}
function solo(fresh=false,version=2){
 if(!fresh&&get('solo')&&version===2&&!get('solo.115')&&!role)return pickSolo()
 let dest=version===1?'solo':'solo.115'
 if(fresh&&get(dest)){if(!confirm('重新開始 115 題型版單機？原題版和教室進度會保留。'))return;put(dest,null);put("heard."+dest,null)}
 play('',0,version)
}
function pickSolo(){
 sheet('單機挑戰','<p>兩版分開儲存，不會把舊答案套進新題。</p><button class="wide main" onclick="play(&quot;&quot;,0,2)">'+(get('solo.115')?'繼續':'開始')+' 115 題型版</button>'+(get('solo')?'<button class="wide" onclick="solo(false,1)">繼續原題版 · 已答 '+Object.keys(get('solo').a||{}).length+' 題</button>':'')+(get('solo.115')?'<button class="wide" onclick="solo(true)">重新開始 115 題型版</button>':''))
}
function host(r,p=1){
 if(!valid(r)||!periods[p]||previousRoom(3-p)===r||(get('slot.'+r)&&get('slot.'+r)!==p))return
 let old=previousRoom(p)
 const archive=[...new Set([r,old,get('olderRoom.'+p),...(get('archive.'+p)||[])].filter(code=>valid(code)&&code!==previousRoom(3-p)&&(!get('slot.'+code)||get('slot.'+code)===p)))]
 put('archive.'+p,archive)
 if(old&&old!==r)put('olderRoom.'+p,old)
 pop.close();role='host';activeClass=p;room=r;put(p===2?'lastHost5':'lastHost',r);put('slot.'+r,p)
 hostState=get('control.'+r)||{timed:1,from:0,run:false,hold:false,index:-1,rev:0,more:0}
 if(!hostState.run&&!get("list."+r)&&!hostState.timed&&hostState.book===2){hostState.timed=1;hostState.from=0}
 hostState.book=hostState.book??(get('control.'+r)||get('list.'+r)?1:2);useBook(hostState.book);hostState.slot=p;if(hostState.timed&&!hostState.from){hostState.speaker=true;hostState.cue=0}put('control.'+r,hostState)
 const record=get('list.'+r)||{}
 students=Object.fromEntries(Object.entries(record).filter(([id,d])=>periods[p].includes(+id)&&d?.seat===+id&&(d.book??1)===currentBook))
 history.replaceState(null,'','#teacher&slot='+p)
 let qr=qrcode(0,'M');qr.addData(location.origin+location.pathname+'?v=speaker25r#join='+r+'&slot='+p+'&book='+currentBook);qr.make()
 view(`<div class="teacher"><div class="card center"><div class="eyebrow">老師　/　${r[0]=='P'?'備用 · 直連':'連線教室'}</div><h2>${periodTitle[p]}</h2><b>${bookName()}</b>${currentBook===2?'<a class="paperlink" href="guide115.html" target="_blank" rel="noopener">模擬 1～64 · 加強 65～100 · 對照表 ↗</a>':""}<button class="changeClass" onclick="switchClass(${3-p})">切換到${periodTitle[3-p]} ⇄</button><p class="scanLabel">請學生掃碼加入</p><div class="qr">${qr.createSvgTag({scalable:true,margin:12})}</div><div class="roomLabel">房間碼</div><div class="roomCode">${room}</div><p class="sub">${p===2?"本班只有 5 號海獺。選好對手後即可開始。":"每人選自己的固定座位，動物是座位代號。"}</p><button onclick="hostMenuNew()">更換教室</button><button class="wide" onclick="hostHelp()">連線說明</button></div>
 <div class="card"><div class="row"><h2 id="count">等候平板</h2><button id="graph" onclick="showGraph=!showGraph;roster()">顯示／隱藏成績</button></div><div id="seats"></div><div id="ctrl" class="controls"></div>
 <div class="sep"></div><h3>學生個別聽力</h3><p class="sub">請學生戴好耳機。老師開始挑戰後，每人在自己的平板按一次「開始聽力」。第 1～21 題各播兩遍，間隔 3 秒，第二遍後留 5 秒自動換題。各自與電腦比賽，無須等其他人。</p><button id="goReport" class="wide" onclick="report()">課後成績與錯題統計</button></div></div>`)
 if(proctorHost()){
 $('#ctrl').parentElement.querySelector('h3').textContent='正式監考 · 64 題'
 $('#ctrl').parentElement.querySelector('p.sub').textContent='確認喇叭音量後，老師按一次「開始播放」。全班聽老師的筆電，平板只同步題目。聽力 25 分鐘，休息 2 分鐘後請按「開始閱讀」，全班共用 60 分鐘。'
 }
 ctrl();roster();network();wake();if(proctorHost()&&hostState.speaker){if(!hostState.from||phaseAt(hostState,Date.now())===1&&hostState.cue<84)loadClips()}else cacheMedia();audioControls()
}
function hostMenuNew(){switchClass(activeClass)}
function hostHelp(){popup('<h2>課堂連線</h2>學生掃碼後確認自己的固定座位。若無法連線，請在「老師開房」選好班別，再展開「連線說明與備用方式」。<p>續玩請選原班「延續進度」，學生在同一瀏覽器用原房間與座位加入。無痕模式、清除網站資料或更換裝置可能造成進度遺失。</p>')}
function ctrl(){if(proctorHost())return rosterExam()
 $('#ctrl').innerHTML=(!hostState.run?'<button class="main" onclick="goHost()">開始挑戰</button>':'<button class="main" onclick="holdHost()">'+(hostState.hold?'繼續挑戰':'暫停挑戰')+'</button><button onclick="hostState.more++;broadcast()">各加 5 分鐘</button>')+'<b id="notice"></b>'
}
function goHost(){if(proctorHost())return startExam();hostState.run=true;broadcast();ctrl()}
function holdHost(){hostState.hold=!hostState.hold;if(hostState.hold)stopAudio();broadcast();ctrl()}
function broadcast(){hostState.rev++;put('control.'+room,hostState);tx?.(hostState)}
const liveCount=()=>periods[activeClass].filter(s=>Date.now()-hostSeen[s]<15500).length
function roster(){if(proctorHost())return rosterExam();if(!$('#seats'))return;$('#count').textContent=liveCount()+' / '+periods[activeClass].length+' 已加入';$('#seats').innerHTML=periods[activeClass].map(s=>{let d=students[s],live=Date.now()-hostSeen[s]<15500;return `<div class="seat ${live?'live':''}"><b>${s} 號 · ${names[s-1]}</b>　${live?(d?.ready?'● 已加入 · 就緒':'● 已加入 · 選對手中'):d?'○ 連線中斷':'等待中'}　${d?d.done+' / 100 題':''} ${d&&showGraph?'　答對 '+d.score+' 題':''}<div class="progress" style="margin-bottom:1px"><div style="width:${d?.done||0}%"></div></div></div>`}).join('')}
function report(){if(proctorHost())return examReport();let data=Object.values(students),miss=range(0,100).map(i=>[i+1,data.filter(d=>d.miss.includes(i)).length]).filter(p=>p[1]).sort((a,b)=>b[1]-a[1]);popup('<h2>老師查看 · 首次作答</h2><p>投影中請先關閉大螢幕分享。未答題不計入錯題。</p><button class="main wide" onclick="pop.close();details()">開啟個人成績</button>');window.details=()=>popup('<h2>'+periodTitle[activeClass]+' · '+bookName()+' · 教室紀錄</h2>'+data.map(d=>'<p>'+d.seat+' 號　答對 '+d.score+' / 已答 '+d.done+'　聽力 '+d.listen+' / 21　筆試 '+(d.score-d.listen)+' / 79'+(currentBook===2?'<br>模擬 '+d.sim+' / 64　加強 '+d.work+' / 36':'')+'<br>最近重答正確 '+(d.fixed?.length||0)+' 題<br>錯題 '+(d.miss.map(x=>x+1).join('、')||'—')+'</p>').join('')+'<h3>最常錯的十題</h3>'+miss.slice(0,10).map(p=>'<details><summary>第 '+p[0]+' 題 · '+p[1]+' 人</summary>'+questionRef(p[0]-1)+'<br>'+questionText(p[0]-1)+'<br>'+explain(p[0]-1)+'</details>').join('')+data.map(d=>'<button class="wide main" onclick="chooseFilm('+d.seat+')">'+d.seat+' 號 · 製作個人 MP4</button>').join('')+'<button class="wide" onclick="csv()">儲存 CSV</button>')}
function csv(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff座號,已答,答對,聽力,筆試,重答正確,錯題,版本,模擬答對,加強答對\n'+Object.values(students).map(d=>[d.seat,d.done,d.score,d.listen,d.score-d.listen,d.fixed?.length||0,d.miss.map(x=>x+1).join(' '),bookName(),currentBook===2?d.sim:'',currentBook===2?d.work:''].join(',')).join('\n')],{type:'text/csv'}));a.download='Avy_Coral_Bay_Class'+activeClass+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
function sendStats(){if(!tx||!state)return;readyState();let ids=range(0,100).filter(i=>state.a[i]!=null),miss=ids.filter(i=>!correct(i));tx({...(room?examPacket():{}),seat,book:currentBook,sim:score(64),work:score(100)-score(64),fixed:miss.filter(i=>state.recall[i]?.last),ready:state.mode!=='intro',done:ids.length,score:ids.length-miss.length,listen:ids.filter(i=>i<21&&correct(i)).length,miss})}
function receive(m){
 if(!m||typeof m!='object')return
 if(role=='host'){
 if((m.book??1)!==currentBook){if(m.book)tx?.(hostState);if(!m.book&&$('#notice'))$('#notice').textContent='請舊頁面的學生重新掃碼';return}
 if(!Array.isArray(m.fixed)||!m.fixed.every(i=>Number.isInteger(i)&&i>=0&&i<100)||!periods[activeClass].includes(m.seat)||![m.score,m.listen,m.done].every(n=>Number.isInteger(n)&&n>=0&&n<=100)||!Array.isArray(m.miss)||m.miss.length>100||!m.miss.every(n=>Number.isInteger(n)&&n>=0&&n<100))return
 if(proctorHost())return acceptExam(m)
 if(students[m.seat]?.done>m.done){tx?.(hostState);return}
 let fresh=!hostSeen[m.seat]||Date.now()-hostSeen[m.seat]>10000;students[m.seat]=m;hostSeen[m.seat]=Date.now();put('list.'+room,students);roster();if(fresh)tx?.(hostState)
 }else{
 if(typeof m.run!='boolean'||!Number.isInteger(m.rev)||!Number.isInteger(m.index)||m.index< -1||m.index>20)return
 if((m.slot??1)!==activeClass){
  if(!document.querySelector('#wrongClass')){
   running=false;tx=null;stopAudio()
   view('<div id="wrongClass" class="card center"><h2>房間碼和座位不同班</h2><p>請重新掃描老師的 QR Code，確認固定座位。</p><button class="main" onclick="location.replace(location.pathname)">回主選單</button></div>')
  }
  return
 }
 let assigned=m.book??1
 if(assigned!==currentBook){
  if((assigned!==1&&assigned!==2)||Object.keys(state.a).length||state.level||state.mini){
   running=false;tx=null;stopAudio();view('<div class="card">教室與存檔的題庫不同，已保留原紀錄。請重掃老師的 QR Code。</div>');return
  }
  useBook(assigned);state.book=assigned;put(key,state)
 }
 put('slot.'+room,activeClass)
 last=Date.now();online=true
 if(m.rev<(state.rev??-1))return
 if(m.timed===1)return receiveExam(m)
 if(formal())return
 let first=!running,change=paused!==m.hold;paused=m.hold;running=m.run
 if(m.more>state.more){state.extra+=(m.more-state.more)*300;state.more=m.more}
 state.rev=m.rev
 if(paused&&audioBusy()){resumeSeries=true;stopAudio()}
 save()
 if(running&&(first||change)){
  pop.close();draw()
  if(!paused&&resumeSeries){resumeSeries=false;startListening()}
 }
 }}
async function network(){
 if(!crypto.subtle){onlineMsg='請用 HTTPS 開啟';return}
 let enc=new TextEncoder(),digest=async t=>new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(t))),id=Array.from(await digest('bay:'+room),b=>b.toString(16).padStart(2,'0')).join('').slice(0,32),hostSide=role==='host'
 let secret=await crypto.subtle.importKey('raw',await digest('avylink/'+room),'AES-GCM',false,['encrypt','decrypt'])
 async function pack(d){let iv=crypto.getRandomValues(new Uint8Array(12)),c=await crypto.subtle.encrypt({name:'AES-GCM',iv},secret,enc.encode(JSON.stringify({h:hostSide,d:hostSide&&d.timed?{...d,sent:Date.now()}:d})));return btoa(String.fromCharCode(...iv,...new Uint8Array(c)))}
 async function unpack(x){try{if(typeof x!='string'||x.length>4096)return;let v=Uint8Array.from(atob(x),c=>c.charCodeAt(0)),m=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:v.slice(0,12)},secret,v.slice(12))));if(m.h===!hostSide)receive(m.d)}catch{}}
 if(room[0]=='R'){
 let topic='avycb/v1/'+id+'/',client=new Paho.Client('wss://broker.emqx.io:8084/mqtt','bay'+rand(15))
 const sub=()=>client.subscribe(topic+(hostSide?'up':'down'),{onSuccess:()=>{online=true;onlineMsg='';if(hostSide)tx(hostState);else sendStats()}})
 client.onMessageArrived=m=>unpack(m.payloadString);client.onConnectionLost=()=>{online=false};client.onConnected=sub
 tx=async d=>{if(client.isConnected()){let v=await pack(d);if(client.isConnected())client.send(topic+(hostSide?'down':'up'),v,0,false)}}
 function connect(){try{client.connect({useSSL:true,mqttVersion:4,reconnect:true,timeout:8,keepAliveInterval:25,onFailure:()=>{online=false;onlineMsg='連線失敗，重試中';setTimeout(connect,5500)}})}catch{}}
 connect()
 }else{
 let peer,links=new Set(),busy=false,opening=0
 function attach(c){links.add(c);c.on('data',unpack);c.on('open',()=>{busy=false;online=true;onlineMsg='';if(hostSide)tx(hostState);else sendStats()});c.on('close',()=>{links.delete(c);busy=false});c.on('error',()=>{links.delete(c);busy=false})}
 function dial(){if(hostSide||!peer?.open||busy||[...links].some(c=>c.open))return;busy=true;opening=Date.now();attach(peer.connect('avy-'+id,{reliable:true}))}
 function start(){peer=new Peer(hostSide?'avy-'+id:'tab-'+rand(19));peer.on('open',()=>{online=true;onlineMsg='';dial()});peer.on('connection',c=>{if(hostSide)attach(c);else c.close()});peer.on('error',e=>{onlineMsg=e.type==='unavailable-id'?'此房間已開啟':'配對重試中';busy=false});peer.on('disconnected',()=>online=false)}
 tx=async d=>{let t=await pack(d);links.forEach(c=>{if(c.open)try{c.send(t)}catch{}})}
 start();setInterval(()=>{if(peer.destroyed)start();else if(peer.disconnected){try{peer.reconnect()}catch{}}else{if(!hostSide&&((busy&&Date.now()-opening>14000)||(last&&Date.now()-last>19000))){for(let c of links)c.close();links.clear();busy=false;last=0}dial()}},5000)
 }
 setInterval(()=>hostSide?tx(hostState):sendStats(),4000)
}
async function wake(){try{await navigator.wakeLock.request('screen')}catch{}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&role)wake()})
// The same media element is reused throughout the exam, including on mobile.
const audio=new Audio()
let turn=0,gap,checkpoint=null,resumeSeries=false
function audioKey(){return 'heard.'+key}
function ledger(){return get(audioKey())||{}}
function heard(i){return ledger()[i]||{count:0,time:0}}
function storeHeard(i,count,time){
 const book=ledger(),prev=book[i]
 if(prev&&(prev.count>count||prev.count===count&&prev.time>time))return
 book[i]={count,time};put(audioKey(),book)
}
function remainingTrack(){
 if(sitting()&&state.exam.speaker)return state.exam.cue===84||state.exam.phase===1?21:Math.floor((state.exam.cue||0)/4)
 const list=ledger()
 return range(0,21).find(i=>!state.lock?.[i]&&(list[i]?.count||0)<2)??21
}
function inListening(){return role==='student'&&state?.mode==='quiz'&&state.level===0&&!review}
function audioBusy(){return inListening()&&!!playing}
function listeningPanel(){
 if(sitting()&&state.exam.speaker)return '<div class="sub">播放完畢，請用題號表檢查作答。到時自動交卷。</div>'
 return '<div class="controls"><button id="listenStart" class="main" onclick="startListening()">▶ 開始聽力</button><small id="now" role="status"></small></div>'
}
function now(s){if($('#now'))$('#now').textContent=s}
function audioControls(){
 const btn=$('#listenStart')
 if(!btn||!inListening())return
 const next=remainingTrack(),complete=next===21&&!playing
 btn.hidden=!!playing||complete
 btn.disabled=!!playing||complete
 btn.textContent=next===0&&!heard(0).time&&!heard(0).count?'▶ 開始聽力':'▶ 接續聽力'
 for(let b of document.querySelectorAll('.bar .mini,.bar [onclick="navigatorPanel()"]'))b.disabled=!!playing
 for(let b of document.querySelectorAll('.quiz .nav button'))b.hidden=!complete
 if(!playing)now(complete?'聽力已完成，請用題號表檢查作答。':'按一次自動播到第 21 題。每題兩遍，間隔 3 秒，再留 5 秒作答。')
}
function resetTrack(){
 if(checkpoint)checkpoint()
 checkpoint=null;turn++;clearTimeout(gap)
 audio.onended=audio.onerror=audio.ontimeupdate=audio.onloadedmetadata=null
 audio.pause();playing=0
}
function stopAudio(){resetTrack();if(inListening())audioControls();else now('已停止')}
window.addEventListener('pagehide',()=>{if(proctorHost())onAir=false;if(audioBusy()){beganOnPage=false;armed=false}stopAudio()})
window.addEventListener('storage',e=>{
 if(!inListening()||e.key!=='bay4.'+audioKey())return
 if(playing){checkpoint=null;stopAudio();now('這份進度已在另一頁更新，請只使用一個分頁。')}
 else audioControls()
})
function startListening(){
 if(formal()&&state.exam.speaker)return
 if(!inListening()||!running||paused||playing||sitting()&&(!armed||!examCanEdit(remainingTrack())))return
 const first=remainingTrack()
 if(first>=21)return audioControls()
 pop.close();resetTrack()
 const token=turn
 function validRun(){return token===turn&&inListening()&&running&&!paused}
 function fail(){
  if(!validRun())return
  stopAudio();if(sitting()){armed=false;beganOnPage=false;preparation();return}draw();now('播放中斷，請檢查音量或網路，再按接續聽力。')
 }
 function next(i){
  if(!validRun())return
  if(i>=21){playing=0;draw();audioControls();return}
  playing=i+1
  if(sitting()&&!examCanEdit(i))return
  state.i=i;save();listenPair(i)
  audioControls()
  once(i)
 }
 function once(i){
  if(!validRun())return
  const rec=heard(i),round=rec.count+1
  if(round>2){next(remainingTrack());return}
  now('第 '+(i+1)+' 題　•　第 '+round+' 遍 / 2　｜　自動連播中')
  let saved=rec.time||0
  audio.src=formal()?clips[i]:'a'+(i+1)+'.mp3?v=ka'
  audio.defaultPlaybackRate=audio.playbackRate=1
  audio.onloadedmetadata=()=>{
   if(validRun()&&saved>0)audio.currentTime=Math.min(saved,audio.duration)
  }
  checkpoint=()=>{if(token===turn&&audio.currentTime>saved){saved=audio.currentTime;storeHeard(i,round-1,saved)}}
  audio.ontimeupdate=()=>{if(audio.currentTime-saved>.75)checkpoint?.()}
  audio.onerror=fail
  audio.onended=()=>{
   if(!validRun())return
   checkpoint=null;audio.ontimeupdate=audio.onerror=audio.onended=audio.onloadedmetadata=null
   storeHeard(i,round,0)
   if(round===1){
    now('第 '+(i+1)+' 題　•　3 秒後播放第二遍')
    gap=setTimeout(()=>once(i),3000)
   }else{
    now(i===20?'最後 5 秒作答，接著可檢查全關。':'5 秒後自動進入下一題')
    gap=setTimeout(()=>{if(validRun())next(remainingTrack())},5000)
   }
  }
  audio.play().catch(fail)
 }
 next(first)
}
// Free replays only in post-exam correction or the separate demo.
function startAudio(i){
 if(!Number.isInteger(i)||i<0||i>=21||!(role==='demo'||review&&canReview(i)))return
 stopAudio();const token=turn
 function run(n){
  if(token!==turn)return
  playing=i+1;now('第 '+n+' 遍 / 2')
  audio.src='a'+(i+1)+'.mp3?v=ka'
  audio.onended=()=>{if(token!==turn)return;if(n===1){now('3 秒後重播');gap=setTimeout(()=>run(2),3000)}else{playing=0;now('兩遍播放完畢。')}}
  audio.play().catch(()=>{if(token===turn){stopAudio();now('請檢查網路後重試。')}})
 }
 run(1)
}
function play(r,s,version=2){
 if(r&&(!valid(r)||!periods[activeClass].includes(s)))return
 if(!r)cacheMedia();room=r;seat=s;key=r?r+'.'+s:version===1?'solo':'solo.115';role='student'
 let stored=get(key); useBook(stored?(stored.book??1):r&&params().get('book')==='1'?1:version);state=stored||{book:currentBook,a:{},flags:{},mode:'intro',level:0,i:0,elapsed:0,extra:0,more:0,bot:1,loot:[],bonus:0,ink:{}}
 state.book=currentBook; if(room){network();if(state.mode==='intro')intro();else waiting()}else{running=true;draw()}
 wake()
}
function cacheMedia(){
 if(window.prefetched)return;window.prefetched=true;
 let files=[...range(1,22).map(i=>'a'+i+'.mp3?v=ka'),'harbor.webp']
 let load=async()=>{while(files.length){try{let req=await fetch(files.shift(),{cache:'force-cache'});if(req.ok)await req.arrayBuffer()}catch{}}}
 load();load()
}
function intro(){
 view('<div class="hero">'+sea(0,'<span class="tag">DAY 01　/　登陸</span>')+`<div class="intro"><div class="eyebrow">${seat?seat+' 號 · '+names[seat-1]:'單機模式'}</div><h2>選擇你的電腦對手</h2><b>${room?"跟隨老師的題庫":bookName()}</b><p class="sub">${room?"開始後會顯示題庫與題型。":currentBook===2?"模擬 64 題 ＋ 加強 36 題。另有 20 題自由加練。":""}</p><p>每答對一題得 10 木材。${room?'正式考試共 64 題，交卷後才會開放建設與潮汐回顧。':'每關結束選一份物資。完成一小回可選建物和位置。'}答得快沒有額外分數。</p>${bots.map((b,i)=>'<button class="wide '+(i===1?'main':'')+'" onclick="choose('+i+')">'+b+'　 /　'+['輕鬆航線','標準航線','挑戰航線'][i]+'　 ·　目標 '+Math.round(100*rates[i])+' 題</button>').join('')}<p class="sub">三條航線的 100 題都一樣，只有電腦的得分不同。個人成績不含物資加分。</p></div></div>`)
}
function waiting(){if(formal()&&state.exam.from){running=true;staged=true;if(state.exam.phase===0&&remainingTrack()<21){preparation();if(state.exam.speaker){awaitingSync=true;$('#armNote').textContent='重新同步老師的題號…';return}}else draw();enforceExam();return}view('<div class="card smallhero center">'+sea(Math.min(state.level,7))+'<h2>'+seat+' 號 · '+names[seat-1]+' 已就位</h2><p id="wait">正在連線，請等老師開始。</p></div>')}
function detach(){if(formal())return;if(!confirm('將保留本機進度。老師無法同步控制這台平板，重新進房可恢復連線。'))return;location.href=location.pathname+'?offline=1#join='+room+'&slot='+activeClass}
function choose(i){state.bot=i;state.mode='quiz';save();if(formal()){if(!state.exam.phase)preparation();enforceExam();return}if(running)draw();else waiting()}
function save(){if(role==='student'){put(key,state);sendStats()}}
function correct(i){return state.a[i]===Q[i].k}
function answered(i){return state.a[i]!=null}
function ids(l=state.level){return range(cuts[l],cuts[l+1])}
function score(end){return range(0,end).filter(correct).length}
function cpu(end){return Math.round(rates[state.bot]*Math.min(end,100))*10}
function wood(end){return score(Math.min(end,100))*10+state.bonus}
// Classroom reports are teacher-only. On a student's device solutions are
// available after submission, including when a saved final result is reopened.
function examActive(){return role==='student'&&state&&state.mode!=='finish'&&!(formal()&&state.exam.phase===2&&state.level<=3)}
function canReview(i){
 return role!=='student'||formal()&&state.exam.phase===2&&i<64||(!examActive()&&answered(i)&&(i<100||ids(7).every(answered)))
}
function explain(i){if(!canReview(i))return '';let q=Q[i];return '<div class="hint"><b>答案 '+A[q.k]+'　'+(i>=3?q.o[q.k]:'')+'</b><br>'+q.e+(q.s?'<p>'+q.s.split('~').map(l=>l.slice(1)).join(' ')+'</p><button onclick="startAudio('+i+',false)">▶ 重聽</button> <button onclick="stopAudio()">停止</button><div id="now"></div>':'')+'</div>'}
function remaining(){return Math.max(0,minutes[state.level]*60+state.extra-state.elapsed)}
function tick(){
 if(!$('#clock'))return;if(sitting()){$('#clock').textContent=stageLabel(state.exam,teacherTime());return}let t=remaining();$('#clock').textContent=t?String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0'):'可繼續作答'
}
setInterval(()=>{
 if(role==='host')roster()
 if(room){
 let ok=role==='host'?online:Date.now()-last<15500
 $('#signal').textContent=(role==='student'?seat+' 號 · ':'')+(ok?'● 已連線':onlineMsg||'○ 等待連線')
 if($('#wait'))$('#wait').textContent=ok?'連線成功，請等老師開始。':'等待老師連線。請檢查房間碼和網路。'
 }
 if((role==='student'||role==='demo')&&running&&!paused&&!review&&state.mode==='quiz'&&!document.hidden){state.elapsed++;tick();if(state.elapsed%10===0&&role==='student')put(key,state)}
},1000)
function draw(){
 readyState();dispose3();
 if(paused)return view('<section class="card center smallhero">'+sea(Math.min(state.level,7))+'<h2>暫時靠岸</h2>老師已暫停，進度已保留。</section>')
 if(review)return quiz()
 if(state.mode==='break')return enforceExam()
 if(state.mode==='submitted')return submitted()
 if(state.mode==='build')return buildPanel()
 if(state.mode==='recall')return drill()
 if(state.mode==='intro')return intro()
 if(state.mode==='quiz')return quiz()
 if(state.mode==='reward')return reward()
 if(state.mode==='finish')return finish()
}
function quiz(){
 if(sitting()&&(state.mode==='break'||[1.5,1.75].includes(phaseAt(state.exam,teacherTime())))){enforceExam();return}
 readyState();if(review&&!canReview(review.list[review.at]))review=null;
 let i=review?review.list[review.at]:state.i,q=Q[i],l=state.level,read=q.p,arr=review?review.list:ids(),pos=arr.indexOf(i),pics=i<3
 let prev=$('.reader'),scroll=prev?.dataset.id==read?prev.scrollTop:0
 if(sitting()) { arr=state.exam.phase?range(21,64):range(0,21);pos=arr.indexOf(i) }
 let listen=i<21&&!review,controls=listen&&role==='student'?listeningPanel():''
 let html=`<div class="bar"><span class="chip">${review?'訂正模式':sitting()?(i<21?'聽力檢查':'閱讀 · 第 '+(i+1)+' 題'):'第 '+(l+1)+' 站 · '+titles[l]}</span><b>${pos+1} / ${arr.length}</b>${review?'':'<span class="clock" id="clock"></span><button class="mini" onclick="island()"><img src="harbor.webp" alt="">我的島</button>'}<span class="spacer"></span>${review?'<button onclick="backReview()">結束訂正</button>':'<button id="flag" onclick="flag()"> '+(state.flags[i]?'★ 已標記':'☆ 標記')+'</button><button onclick="navigatorPanel()">題號表</button>'}</div>
 <div class="work ${read?'':'single'}">${read?'<section class="reader card" data-id="'+read+'"><div class="controls"><button class="sub" onclick="zoom()">放大圖表</button><button class="sub" onclick="highlight()">畫重點</button><button class="sub" onclick="clearInk()">清除</button></div><article class="marks">'+paper(read,i+1)+'</article></section>':''}
 <section class="quiz card"><div class="eyebrow">${l===7&&i>=100?'BONUS '+(i-99):'QUESTION '+String(i+1).padStart(2,'0')}　 /　${questionRef(i)}</div><h3>${questionText(i)}</h3>${controls}
 <div id="answers" class="${pics?'pics':''}">${q.o.map((o,j)=>'<button class="option" onclick="selectAnswer('+j+')" '+(review&&review.show?'disabled':'')+'><b>'+A[j]+'</b>'+(pics?'<div class="picture">'+listenPic(i,j)+'</div>':o)+'</button>').join('')}</div>
 ${review?(review.show?'<div class="sub">初答 '+(A[state.a[i]]||'未答')+(review.try!=null?'　重答 '+A[review.try]:'')+'</div>'+explain(i):'<div class="controls"><button onclick="reveal()">查看解析</button>'+(i<21?'<button onclick="startAudio('+i+',false)">▶ 重聽</button><small id="now"></small>':'')+'</div>'):''}
 <div class="nav"><button onclick="move(-1)" ${pos===0?'disabled':''}>‹ 上一題</button><span class="sub" id="status"></span><button class="main" onclick="move(1)">${pos===arr.length-1?(review?'完成訂正':'檢查交卷') :(!review&&endAt[state.mini]===i?'去建設 ›':'下一題 ›')}</button></div></section></div>`
 view(html);if(read){$('.graphic').onclick=zoom;paint(read);$('.reader').scrollTop=scroll;locateSource(i+1)}styleOptions();tick();if(listen)audioControls()
 if(sitting()){
  $('.mini')?.remove()
  $('.nav .main').textContent=pos===arr.length-1?'檢查作答':'下一題 ›'
 }
}
function styleOptions(){let i=review?review.list[review.at]:state.i;document.querySelectorAll('#answers .option,.currentQ:not([inert]) .option').forEach((b,j)=>{b.className='option '+(review?(review.show?(j===Q[i].k?'good':j===(review.try??state.a[i])?'wrong':''):''):(state.a[i]===j?'selected':''));b.setAttribute('aria-pressed',String(b.classList.contains('selected')))})
 $('#status').textContent=review?'不影響初答':state.lock?.[i]?'已結算 '+(A[state.a[i]]||'未答'):answered(i)?'已選 '+A[state.a[i]]:'尚未作答'}
function selectAnswer(j){if(sitting()){if(!examCanEdit(state.i))return;state.exam.serial++}if(review){if(!canReview(review.list[review.at]))return;recordRetry(review.list[review.at],j);review.try=j;reveal();return}if(state.lock?.[state.i])return;state.a[state.i]=j;styleOptions();save()}
function reveal(){if(!review||!canReview(review.list[review.at]))return;stopAudio();review.show=true;quiz()}
function move(step){if(sitting()&&state.mode!=='quiz')return;if(audioBusy())return;stopAudio();if(review){if(review.at+step>=review.list.length)return backReview();review.at+=step;review.show=false;review.try=null;return quiz()}
 if(sitting()){let target=state.i+step;return target>=(state.exam.phase?64:21)?examNumbers():jump(target)}
 if(state.i+step>=cuts[state.level+1])return navigatorPanel();if(step>0&&endAt.includes(state.i)&&nextBuild(state.i))return;jump(state.i+step)}
function jump(i){if(sitting()){if(playing||!Number.isInteger(i)||!examCanEdit(i)||!state.exam.phase&&remainingTrack()<21)return;pop.close();state.i=i;state.level=cuts.findIndex(k=>k>i)-1;save();return draw()}if(audioBusy()||review||state.mode!=="quiz"||!ids().includes(i))return;pop.close();stopAudio();state.i=i;save();draw()}
function flag(){if(sitting()&&!examCanEdit(state.i))return;state.flags[state.i]=!state.flags[state.i];save();$('#flag').textContent=state.flags[state.i]?'★ 已標記':'☆ 標記'}
function navigatorPanel(){if(sitting())return examNumbers();if(audioBusy()||review||state.mode!=="quiz")return;let pendingAudio=inListening()&&remainingTrack()<21,left=ids().filter(i=>!answered(i));popup(`<h2>${titles[state.level]} · ${left.length?'還有 '+left.length+' 題':'全部已作答'}</h2><div class="sub">淺綠已答，底部黃線是標記題。交卷後鎖定本關成績。</div><div class="numbers">${ids().map(i=>'<button class="num '+(answered(i)?'done ':'')+(state.flags[i]?'flag ':'')+(state.i===i?'current':'')+'" onclick="jump('+i+')">'+(i+1)+'</button>').join('')}</div>${pendingAudio?'<button class="main wide" onclick="startListening()">開始或接續聽力</button>':left.length?'<button class="main wide" onclick="jump('+left[0]+')">前往未答題</button>':'<button class="main wide" onclick="submitLevel()">確認交卷</button>'}`)}
function submitLevel(){if(sitting())return;if(inListening()&&(playing||remainingTrack()<21))return;if(review||state.mode!=="quiz")return;if(ids().some(i=>!answered(i)))return;if(nextBuild(cuts[state.level+1]-1))return;pop.close();stopAudio();state.mode=state.level===7?'finish':'reward';save();draw()}
function zoom(){popup('<div class="graphic">'+$('.graphic').innerHTML+'</div>')}
function paint(id){
 const marks=state.ink[id]||[]
 document.querySelectorAll('.marks p').forEach((p,j)=>{
  const ranges=marks.filter(m=>m[0]===j)
  if(!ranges.length)return
  // Preserve existing inline markup, including a cue underneath a student's own ink.
  p.querySelectorAll('mark').forEach(m=>m.replaceWith(...m.childNodes))
  p.normalize()
  const walk=document.createTreeWalker(p,NodeFilter.SHOW_TEXT),nodes=[]
  while(walk.nextNode())nodes.push(walk.currentNode)
  let offset=0
  for(const node of nodes){
   const text=node.data,fragment=document.createDocumentFragment()
   const marked=k=>ranges.some(m=>m[1]<=offset+k&&offset+k<m[2])
   for(let k=0;k<text.length;){
    const on=marked(k)
    let end=k+1
    while(end<text.length&&marked(end)===on)end++
    const part=document.createTextNode(text.slice(k,end))
    if(on){const mark=document.createElement('mark');mark.append(part);fragment.append(mark)}
    else fragment.append(part)
    k=end
   }
   node.replaceWith(fragment);offset+=text.length
  }
 })
}
function highlight(){let sel=getSelection(),i=+$('.reader').dataset.id;if(sel.rangeCount&&!sel.isCollapsed){let r=sel.getRangeAt(0),p=[...document.querySelectorAll('.marks p')],j=p.findIndex(x=>x.contains(r.commonAncestorContainer));if(j>=0){let before=r.cloneRange();before.selectNodeContents(p[j]);before.setEnd(r.startContainer,r.startOffset);let a=before.toString().length;(state.ink[i]??=[]).push([j,a,a+r.toString().length]);sel.removeAllRanges();paint(i);save();return}}popup('長按選取同一段落的文字，再點「畫重點」。')}
function clearInk(){delete state.ink[$('.reader').dataset.id];save();quiz()}
function race(end){let me=wood(end),bot=cpu(end),max=Math.max(100,me,bot);return '<div class="controls"><b>你　'+me+' 木材</b><span class="spacer"></span>電腦 · '+bots[state.bot]+'　'+bot+'</div><div class="progress"><div style="width:'+100*me/max+'%"></div></div><div class="progress cpu"><div style="width:'+100*bot/max+'%"></div></div>'}
function island(){if(sitting()||audioBusy())return;return buildPanel(true)}
function reward(){
 let l=state.level,c=ids().filter(correct).length,miss=ids().length-c
 view('<section class="hero">'+sea(l+1,'<span class="tag">已解鎖　'+rewards[l+1]+'</span>')+`<div class="intro"><div class="eyebrow">MISSION 0${l+1}　/　COMPLETE</div><h2>${rewards[l+1]}建好了！</h2><p>本站答對 ${c} / ${ids().length} 題。${l===3?'完成 64 題模擬，現在休息 5 分鐘。':''}</p>${race(cuts[l+1])}
 <p class="sub">正式挑戰中 · 完成 100 題並交卷後，可看完整解析和重練錯題。</p>
 <div class="sep"></div><b>挑一份補給，${l===6?'查看總成績':'前往'+titles[l+1]}</b><div class="sub">只影響木材，原始成績不變。</div>
 <button class="wide main" onclick="loot(0)">撿拾漂流木　＋10</button><button class="wide gold" onclick="loot(1)">打撈沉船寶箱　＋0 或 ＋20</button></div>`+'</section>')
}
function loot(v){if(state.mode!=='reward')return;let amount=v?crypto.getRandomValues(new Uint8Array(1))[0]%2*20:10;state.loot.push(amount);state.bonus+=amount;state.level++;state.i=cuts[state.level];state.mode=state.level===7?'finish':'quiz';state.elapsed=0;state.extra=0;save();draw();popup('<h2>'+(amount?'收集到 '+amount+' 木材！':'這次寶箱裡只有一封舊信。')+'</h2><p>'+['今晚能在帳篷裡聽著海浪入睡。','木棧橋連上了深水區。','補給箱裡有一張通往營地的地圖。','高腳屋讓你躲過突來的大雨。','有了帆船，可以沿著礁石找路了。','第一道燈光照亮了海面。','遠方的船看見了救援旗，你安全返航了。'][state.level-1]+'</p>')}
function revise(list){if(!list.length||!list.every(canReview))return;review={list,at:0};draw()}
function backReview(){stopAudio();review=null;draw()}
function finish(){
 if(examActive())return
 let s=score(100),m=wood(100)-cpu(100),extra=range(100,120).filter(answered).length,miss=range(0,100).filter(i=>!correct(i))
 view('<section class="hero">'+sea(7,'<span class="tag">救援成功　 /　HOME SAFE</span>')+`<div class="intro"><div class="eyebrow">CORAL BAY　 /　FINAL LOG</div><h2>${m>0?'你贏了電腦船長！':m===0?'你和船長平手！':'順利返航！電腦船長領先 '+(-m)+' 木材'}</h2>${race(100)}<div class="stat">首次作答　${s} / 100</div><p>${bookName()} ${currentBook===2?" · 模擬 "+score(64)+" / 64　加強 "+(s-score(64))+" / 36":""}</p><p>聽力 ${score(21)} / 21　筆試 ${s-score(21)} / 79</p><div class="row"><button onclick="revise(range(0,100))">完整解析</button><button onclick="revise(range(0,100).filter(i=>!correct(i)))">重練錯題 ${miss.length}</button></div>
 ${extra===20?'<button class="wide" onclick="revise(ids(7))">加練 '+ids(7).filter(correct).length+' / 20 · 看解析</button>':'<button class="main wide" onclick="state.mode=\'quiz\';save();draw()">繼續挑戰 20 題</button>'}
 <p class="sub">${retryInfo()}</p><button class="wide" onclick="nextBatch()">只練還沒答對的題目</button><button class="wide gold" onclick="island()">360° 參觀我的島</button><button class="main wide" onclick="chooseFilm(0)">製作我的錯題 MP4</button><p class="sub">遊戲木材包含 ${state.bonus} 份補給，不計入英文成績。這是練習分數，不換算會考等級。</p></div></section>`)
}
front()
if(!params().has('demo')&&!params().has('sample')){
 if(params().has('join')&&!offlineSeat())joinMenu()
 else if(params().has('teacher'))hostMenu()
}
if(offlineSeat()){let r=params().get('join'),s=offlineSeat();activeClass=s===5?2:1;role='student';seat=s;key=r+'.'+s;state=get(key);if(state){useBook(state.book??1);if(formal()){network();waiting();enforceExam()}else{running=true;draw()}}else location.replace(location.pathname)}
function demo(){
 useBook(2);
 role='demo';seat=0;key='example';running=true
 state={a:{},flags:{},mode:'build',level:4,i:68,elapsed:0,extra:0,more:0,bot:1,loot:[],bonus:30,ink:{},mini:9,to:68,houses:range(0,9).map(i=>({plot:[0,2,9,8,1,10,3,11,4][i],plan:i%2}))}
 readyState()
 for(let i=0;i<69;i++){state.a[i]=[0,22,40].includes(i)?(Q[i].k+1)%Q[i].o.length:Q[i].k;state.lock[i]=true}
 state.due[22]=9;state.due[40]=10
 $('#signal').textContent='示範資料，不儲存'
 buildPanel()
}
if(params().has('demo'))demo()
if(params().has('sample')){demo();chooseFilm(0)}

// Scanning a second QR in the same browser tab can change only the fragment.
// Re-enter through boot so the old socket and any playback are torn down first.
window.addEventListener('hashchange',()=>{
 const next=params()
 if(['join','teacher','demo','courier','sample'].some(k=>next.has(k))){
  if(role==='student'&&state&&key)put(key,state)
  location.reload()
 }
})
