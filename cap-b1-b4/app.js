'use strict';
const $=s=>document.querySelector(s),root=$('#app'),pop=$('#pop'),params=()=>new URLSearchParams(location.hash.slice(1)),A='ABCD',titles=['潮間帶聽力','森林補給','海灣調查','古道探險','營地修復','海圖解密','燈塔決戰','自由加練'],rewards=['篝火','帳篷','木棧橋','補給箱','高腳屋','帆船','燈塔','救援旗'],cuts=[0,21,40,52,64,80,92,100,120],minutes=[25,20,20,20,15,25,20,20],names=['海龜','海豚','飛魚','海星'],bots=['小浪','珊瑚','極光'],rates=[.45,.6,.76]
const get=k=>{try{return JSON.parse(localStorage.getItem('bay4.'+k))}catch{return null}},put=(k,v)=>{try{localStorage.setItem('bay4.'+k,JSON.stringify(v))}catch{$('#signal').textContent='無法儲存，請勿關閉頁面'}},range=(a,b)=>Array.from({length:b-a},(_,i)=>a+i),clean=v=>v.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,13),rand=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>'23456789ABCDEFGHJKLMNPQRSTUVWXYZ'[v%32]).join(''),valid=s=>/^[PR][2-9A-HJ-NP-Z]{12}$/.test(s)
let state,room='',seat=0,key='',role='',online=false,last=0,onlineMsg='',paused=false,running=false,hostState,students={},startedAt=0,review=null,playing=0,tx,follow=-1,showGraph=false,hostSeen={},pending=false
function view(t){dispose3();root.innerHTML=t;window.scrollTo(0,0);let hero=root.querySelector('.bayHero');if(hero)launch3(hero,true,true).catch(e=>{console.error(e);bayFail(hero)})}
function popup(t){pop.innerHTML=t+'<button class="wide" onclick="pop.close()">關閉</button>';if(!pop.open)pop.showModal()}
function sea(n,extra=''){return '<div class="sea bayHero">'+bayMarkup(extra)+'</div>'}
function home(){if(!role||role==='demo'||confirm(role=='host'?'離開後暫停連線，原房號可在這台裝置重開。':'進度已存在這個瀏覽器，回到入口？'))location.replace(location.pathname+'?home='+Date.now())}
function front(){
 let roomIn=clean(params().get('join')||''),old=get('last'),saved=get('solo'),code=roomIn||(old?.room||''),t=get('lastHost')
 view(`<section class="hero">${sea(7,'<span class="tag">✧　CORAL BAY　/　港灣小鎮</span><span class="coords">拖曳旋轉　·　雙指縮放</span>')}
 <div class="intro"><div class="eyebrow">AVY ENGLISH　 •　 會考英語 B1–B4</div><h1>海島生存戰</h1><p>潮水正漲。收集木材、搭起營地，搶在電腦船長前點亮燈塔！每人一座島，照自己的步調前進。</p>
 <div class="row"><input aria-label="房間碼" id="code" autocapitalize="characters" maxlength="16" placeholder="輸入房間碼" value="${code}"><select id="seat" aria-label="平板編號">${names.map((n,i)=>'<option value="'+(i+1)+'" '+(old?.seat==i+1?'selected':'')+'>'+(i+1)+' 號 · '+n+'</option>').join('')}</select></div>
 <button class="main wide" onclick="enter()">加入老師的教室　→</button><div id="msg" class="warn"></div>
 <div class="sub">四台平板請選不同號碼，不用輸入姓名。</div>
 <div class="sep"></div><div class="row"><button onclick="solo()">${saved?'繼續個人進度':'單機挑戰'}</button><button onclick="hostMenu()">老師開房</button></div>
 ${saved?'<button class="wide" onclick="solo(true)">重新開始單機挑戰</button>':''}
 ${t&&valid(t)?'<button class="wide" onclick="host(get(\'lastHost\'))">老師重開上一間教室</button>':''}
 </div></section><footer><a href="#demo" onclick="demo();return false">試玩 3D 建設</a>　•　<a href="#sample" onclick="demo();chooseFilm(0);return false">體驗錯題影片</a>　•　三版本混合練習　•　<a href="credits.txt">製作資訊</a></footer>`)
}
function enter(){let r=clean($('#code').value),s=+$('#seat').value;if(!valid(r))return $('#msg').textContent='請掃描老師的 QR Code 或輸入完整 13 碼。';location.hash='join='+r;put('last',{room:r,seat:s});play(r,s)}
function solo(fresh=false){if(fresh){if(!confirm('清除這台平板的單機進度，重新挑戰？'))return;put('solo',null)}play('',0)}
function hostMenu(){popup(`<h2>建立四人教室</h2><p>老師用一台電腦或大螢幕，學生用四台平板。每人獨立與電腦比賽。請讓老師頁面保持開啟。</p><button class="main wide" onclick="host('R'+rand(12))">四人連線 · 建議使用</button><button class="wide" onclick="host('P'+rand(12))">備用 · 裝置直連</button><p class="sub">四人連線透過 EMQX 公開服務中轉加密訊息。備用模式由 PeerJS 協助配對。只同步座號、作答狀態和成績，請勿公開房間碼。房間不同，進度分開。</p>`)}
function host(r){
 pop.close();role='host';room=r;put('lastHost',r);hostState=get('control.'+r)||{run:false,hold:false,index:-1,rev:0,more:0};students=get('list.'+r)||{}
 let qr=qrcode(0,'M');qr.addData(location.origin+location.pathname+'#join='+r);qr.make()
 view(`<div class="teacher"><div class="card center"><div class="eyebrow">TEACHER　 /　${r[0]=='P'?'備用 · 直連':'四人連線'}</div><h2>掃碼登島</h2><div class="qr">${qr.createSvgTag({scalable:true,margin:12})}</div><div class="pin" style="font-size:clamp(18px,2vw,27px);letter-spacing:2px">${room}</div><p class="sub">學生各選 1～4 號，確認四台出現「已加入」。</p><button onclick="hostMenuNew()">建立新房間</button><button class="wide" onclick="hostHelp()">連線說明</button></div>
 <div class="card"><div class="row"><h2 id="count">等候平板</h2><button onclick="showGraph=!showGraph;roster()">顯示／隱藏成績</button></div><div id="seats"></div><div id="ctrl" class="controls"></div>
 <div class="sep"></div><h3>全班聽力廣播</h3><p class="sub">僅老師裝置播音。開賽前先確認四台都已選好對手。每題兩遍，間隔 3 秒，第二遍後留 5 秒。平板會自動翻題。</p>${playerUI()}<button class="wide" onclick="report()">課後成績與錯題統計</button></div></div>`)
 ctrl();roster();network();wake();cacheMedia()
}
function hostMenuNew(){if(confirm('建立新房間後，學生需重新加入。要回入口嗎？'))location.replace(location.pathname+'?new='+Date.now())}
function hostHelp(){popup('<h2>課堂連線</h2>先讓老師與四台平板連上網路。若四人連線失敗，請在入口選「老師開房 → 備用 · 裝置直連」，重新掃碼。同一場中斷可重開上一間教室，學生用相同瀏覽器、房間及座號重進。兩種連線都受阻時，可用單機挑戰，僅讓老師播放聽力。<p>試題進度會保存在原瀏覽器。關閉無痕模式、清除瀏覽資料或換裝置都可能使進度遺失。</p>')}
function ctrl(){
 $('#ctrl').innerHTML=(!hostState.run?'<button class="main" onclick="goHost()">開始全班挑戰</button>':'<button class="main" onclick="holdHost()">'+(hostState.hold?'繼續全班':'全班暫停')+'</button><button onclick="hostState.more++;broadcast()">各加 5 分鐘</button>')+'<b id="notice"></b>'
}
function goHost(){if((liveCount()<4||Object.values(students).some(d=>!d.ready))&&!confirm('尚未四台就緒，要先開始嗎？'))return;hostState.run=true;broadcast();ctrl()}
function holdHost(){hostState.hold=!hostState.hold;if(hostState.hold)stopAudio();broadcast();ctrl()}
function broadcast(){hostState.rev++;put('control.'+room,hostState);tx?.(hostState)}
const liveCount=()=>[1,2,3,4].filter(s=>Date.now()-hostSeen[s]<15500).length
function roster(){if(!$('#seats'))return;$('#count').textContent=liveCount()+' / 4 已加入';$('#seats').innerHTML=[1,2,3,4].map(s=>{let d=students[s],live=Date.now()-hostSeen[s]<15500;return `<div class="seat ${live?'live':''}"><b>${s} 號 · ${names[s-1]}</b>　${live?(d?.ready?'● 已加入 · 就緒':'● 已加入 · 選對手中'):d?'○ 連線中斷':'等待中'}　${d?d.done+' / 100 題':''} ${d&&showGraph?'　答對 '+d.score+' 題':''}<div class="progress" style="margin-bottom:1px"><div style="width:${d?.done||0}%"></div></div></div>`}).join('')}
function report(){let data=Object.values(students),miss=range(0,100).map(i=>[i+1,data.filter(d=>d.miss.includes(i)).length]).filter(p=>p[1]).sort((a,b)=>b[1]-a[1]);popup('<h2>老師查看 · 首次作答</h2><p>投影中請先關閉大螢幕分享。未答題不計入錯題。</p><button class="main wide" onclick="pop.close();details()">開啟個人成績</button>');window.details=()=>popup('<h2>本次教室紀錄</h2>'+data.map(d=>'<p>'+d.seat+' 號　答對 '+d.score+' / 已答 '+d.done+'　聽力 '+d.listen+' / 21　筆試 '+(d.score-d.listen)+' / 79<br>最近重答正確 '+(d.fixed?.length||0)+' 題<br>錯題 '+(d.miss.map(x=>x+1).join('、')||'—')+'</p>').join('')+'<h3>最常錯的十題</h3>'+miss.slice(0,10).map(p=>'<details><summary>第 '+p[0]+' 題 · '+p[1]+' 人</summary>'+Q[p[0]-1].q+'<br>'+explain(p[0]-1)+'</details>').join('')+data.map(d=>'<button class="wide main" onclick="chooseFilm('+d.seat+')">'+d.seat+' 號 · 製作個人 MP4</button>').join('')+'<button class="wide" onclick="csv()">儲存 CSV</button>')}
function csv(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff座號,已答,答對,聽力,筆試,重答正確,錯題\n'+Object.values(students).map(d=>[d.seat,d.done,d.score,d.listen,d.score-d.listen,d.fixed?.length||0,d.miss.map(x=>x+1).join(' ')].join(',')).join('\n')],{type:'text/csv'}));a.download='Avy_Coral_Bay.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
function sendStats(){if(!tx||!state)return;readyState();let ids=range(0,100).filter(i=>state.a[i]!=null),miss=ids.filter(i=>!correct(i));tx({seat,fixed:miss.filter(i=>state.recall[i]?.last),ready:state.mode!=='intro',done:ids.length,score:ids.length-miss.length,listen:ids.filter(i=>i<21&&correct(i)).length,miss})}
function receive(m){
 if(!m||typeof m!='object')return
 if(role=='host'){
 if(!Array.isArray(m.fixed)||!m.fixed.every(i=>Number.isInteger(i)&&i>=0&&i<100)||![1,2,3,4].includes(m.seat)||![m.score,m.listen,m.done].every(n=>Number.isInteger(n)&&n>=0&&n<=100)||!Array.isArray(m.miss)||m.miss.length>100||!m.miss.every(n=>Number.isInteger(n)&&n>=0&&n<100))return
 let fresh=!hostSeen[m.seat]||Date.now()-hostSeen[m.seat]>10000;students[m.seat]=m;hostSeen[m.seat]=Date.now();put('list.'+room,students);roster();if(fresh)tx?.(hostState)
 }else{
 if(typeof m.run!='boolean'||!Number.isInteger(m.rev)||!Number.isInteger(m.index)||m.index< -1||m.index>20)return
 last=Date.now();online=true
 if(m.rev<(state.rev??-1))return
 let first=!running,change=paused!==m.hold;paused=m.hold;running=m.run
 if(m.more>state.more){state.extra+=(m.more-state.more)*300;state.more=m.more}
 let jump=m.index>=0&&m.index!==state.follow&&state.level===0&&state.mode==='quiz'&&!review
 state.rev=m.rev;state.follow=m.index;if(jump)state.i=m.index
 save();if(running&&(first||change||jump)){pop.close();draw()}
 }}
async function network(){
 if(!crypto.subtle){onlineMsg='請用 HTTPS 開啟';return}
 let enc=new TextEncoder(),digest=async t=>new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(t))),id=Array.from(await digest('bay:'+room),b=>b.toString(16).padStart(2,'0')).join('').slice(0,32),hostSide=role==='host'
 let secret=await crypto.subtle.importKey('raw',await digest('avylink/'+room),'AES-GCM',false,['encrypt','decrypt'])
 async function pack(d){let iv=crypto.getRandomValues(new Uint8Array(12)),c=await crypto.subtle.encrypt({name:'AES-GCM',iv},secret,enc.encode(JSON.stringify({h:hostSide,d})));return btoa(String.fromCharCode(...iv,...new Uint8Array(c)))}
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
let audio=new Audio(),gap,turn=0,autoAll=false,lockMode=false
function playerUI(){return '<div class="controls"><select id="track" aria-label="聽力題號" onchange="stopAudio()">'+range(0,21).map(i=>'<option value="'+i+'">第 '+(i+1)+' 題</option>').join('')+'</select><button class="main" onclick="startAudio(+$(\'#track\').value,true)">▶ 連播</button><button onclick="startAudio(+$(\'#track\').value,false)">播這題</button><button onclick="stopAudio()">停止</button></div><div class="sub" id="now">請先確認喇叭音量</div>'}
function now(t){if($('#now'))$('#now').textContent=t}
function stopAudio(){turn++;audio.pause();audio.onended=null;clearTimeout(gap);playing=0;now('已停止，按播放可從這題重聽。')}
function startAudio(i,all){
 if(role==='host'&&hostState.hold)return now('請先繼續全班。')
 stopAudio();let token=turn;playing=i+1;autoAll=all
 if(role==='host'){if(!hostState.run){hostState.run=true;ctrl()}hostState.index=i;broadcast()}
 else if(!review&&state.i!==i){state.i=i;save();draw()}
 if($('#track'))$('#track').value=i
 function once(round){if(token!==turn)return;now('第 '+(i+1)+' 題　 •　第 '+round+' 遍 / 2');audio.src='a'+(i+1)+'.mp3?v=ka';audio.play().catch(()=>{if(token===turn)now('無法播放，請點選重播並確認網路。')})
 audio.onended=()=>{if(token!==turn)return;if(round===1){now('第 '+(i+1)+' 題　•　3 秒後重播');gap=setTimeout(()=>once(2),3000)}else if(all&&i<20){now('5 秒後進入下一題');gap=setTimeout(()=>startAudio(i+1,true),5000)}else{playing=0;now('播放完畢，請檢查作答。')}}}
 once(1)
}
function play(r,s){
 cacheMedia();room=r;seat=s;key=r?r+'.'+s:'solo';role='student'
 state=get(key)||{a:{},flags:{},mode:'intro',level:0,i:0,elapsed:0,extra:0,more:0,bot:1,loot:[],bonus:0,ink:{}}
 if(room){network();if(state.mode==='intro')intro();else waiting()}else{running=true;draw()}
 wake()
}
function cacheMedia(){
 if(window.prefetched)return;window.prefetched=true;
 let files=[...range(1,22).map(i=>'a'+i+'.mp3?v=ka'),'harbor.webp']
 let load=async()=>{while(files.length){try{let req=await fetch(files.shift(),{cache:'force-cache'});if(req.ok)await req.arrayBuffer()}catch{}}}
 load();load()
}
function intro(){
 view('<div class="hero">'+sea(0,'<span class="tag">DAY 01　/　登陸</span>')+`<div class="intro"><div class="eyebrow">${seat?seat+' 號 · '+names[seat-1]:'單機模式'}</div><h2>選擇你的電腦對手</h2><p>每答對一題得 10 木材。每關結束選一份物資。最後比誰的木材多。每完成一小回就能挑建物和位置，兩回後有機會遇到先前的錯題。答得快沒有額外分數。</p>${bots.map((b,i)=>'<button class="wide '+(i===1?'main':'')+'" onclick="choose('+i+')">'+b+'　 /　'+['輕鬆航線','標準航線','挑戰航線'][i]+'　 ·　目標 '+Math.round(100*rates[i])+' 題</button>').join('')}<p class="sub">三條航線的 100 題都一樣，只有電腦的得分不同。個人成績不含物資加分。</p></div></div>`)
}
function waiting(){view('<div class="card smallhero center">'+sea(Math.min(state.level,7))+'<h2>'+seat+' 號 · '+names[seat-1]+' 已就位</h2><p id="wait">正在連線，請等老師開始。</p><button onclick="detach()">不等連線，直接在本機開始</button></div>')}
function detach(){if(!confirm('將保留本機進度。老師無法同步控制這台平板，重新進房可恢復連線。'))return;location.href=location.pathname+'?offline=1#join='+room}
function choose(i){state.bot=i;state.mode='quiz';save();if(running)draw();else waiting()}
function save(){if(role==='student'){put(key,state);sendStats()}}
function correct(i){return state.a[i]===Q[i].k}
function answered(i){return state.a[i]!=null}
function ids(l=state.level){return range(cuts[l],cuts[l+1])}
function score(end){return range(0,end).filter(correct).length}
function cpu(end){return Math.round(rates[state.bot]*Math.min(end,100))*10}
function wood(end){return score(Math.min(end,100))*10+state.bonus}
function explain(i){let q=Q[i];return '<div class="hint"><b>答案 '+A[q.k]+'　'+(i>=3?q.o[q.k]:'')+'</b><br>'+q.e+(q.s?'<p>'+q.s.split('~').map(l=>l.slice(1)).join(' ')+'</p><button onclick="startAudio('+i+',false)">▶ 重聽</button> <button onclick="stopAudio()">停止</button><div id="now"></div>':'')+'</div>'}
function remaining(){return Math.max(0,minutes[state.level]*60+state.extra-state.elapsed)}
function tick(){
 if(!$('#clock'))return;let t=remaining();$('#clock').textContent=t?String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0'):'可繼續作答'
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
 if(state.mode==='build')return buildPanel()
 if(state.mode==='recall')return drill()
 if(state.mode==='intro')return intro()
 if(state.mode==='quiz')return quiz()
 if(state.mode==='reward')return reward()
 if(state.mode==='finish')return finish()
}
function quiz(){
 readyState();
 let i=review?review.list[review.at]:state.i,q=Q[i],l=state.level,read=q.p,arr=review?review.list:ids(),pos=arr.indexOf(i),pics=i<3
 let prev=$('.reader'),scroll=prev?.dataset.id==read?prev.scrollTop:0
 let listen=i<21&&!review,controls=listen&&!room?'<div class="controls"><button onclick="startAudio('+i+',false)">▶ 聽兩遍</button><button onclick="startAudio('+i+',true)">從這題連播</button><button onclick="stopAudio()">停止</button><small id="now"></small></div>':listen?'<p class="sub">跟著老師播放的題號作答，平板不會出聲。</p>':''
 let html=`<div class="bar"><span class="chip">${review?'訂正模式':'第 '+(l+1)+' 站 · '+titles[l]}</span><b>${pos+1} / ${arr.length}</b>${review?'':'<span class="clock" id="clock"></span><button class="mini" onclick="island()"><img src="harbor.webp" alt="">我的島</button>'}<span class="spacer"></span>${review?'<button onclick="backReview()">結束訂正</button>':'<button id="flag" onclick="flag()"> '+(state.flags[i]?'★ 已標記':'☆ 標記')+'</button><button onclick="navigatorPanel()">題號表</button>'}</div>
 <div class="work ${read?'':'single'}">${read?'<section class="reader card" data-id="'+read+'"><div class="controls"><button class="sub" onclick="zoom()">放大圖表</button><button class="sub" onclick="highlight()">畫重點</button><button class="sub" onclick="clearInk()">清除</button></div><article class="marks">'+paper(read)+'</article></section>':''}
 <section class="quiz card"><div class="eyebrow">${l===7&&i>=100?'BONUS '+(i-99):'QUESTION '+String(i+1).padStart(2,'0')}　 /　${i<3?'辨識句意':i<11?'基本問答':i<21?'言談理解':read?'閱讀題組':'單選題'}</div><h3>${q.q.replace(' / ','<br>')}</h3>${controls}
 <div id="answers" class="${pics?'pics':''}">${q.o.map((o,j)=>'<button class="option" onclick="selectAnswer('+j+')" '+(review&&review.show?'disabled':'')+'><b>'+A[j]+'</b>'+(pics?'<div class="picture">'+listenPic(i,j)+'</div>':o)+'</button>').join('')}</div>
 ${review?(review.show?'<div class="sub">初答 '+A[state.a[i]]+(review.try!=null?'　重答 '+A[review.try]:'')+'</div>'+explain(i):'<div class="controls"><button onclick="reveal()">查看解析</button>'+(i<21?'<button onclick="startAudio('+i+',false)">▶ 重聽</button><small id="now"></small>':'')+'</div>'):''}
 <div class="nav"><button onclick="move(-1)" ${pos===0?'disabled':''}>‹ 上一題</button><span class="sub" id="status"></span><button class="main" onclick="move(1)">${pos===arr.length-1?(review?'完成訂正':'檢查交卷') :(!review&&endAt[state.mini]===i?'去建設 ›':'下一題 ›')}</button></div></section></div>`
 view(html);if(read){$('.graphic').onclick=zoom;paint(read);$('.reader').scrollTop=scroll}styleOptions();tick()
}
function styleOptions(){let i=review?review.list[review.at]:state.i;document.querySelectorAll('.option').forEach((b,j)=>{b.className='option '+(review?(review.show?(j===Q[i].k?'good':j===(review.try??state.a[i])?'wrong':''):''):(state.a[i]===j?'selected':''));b.setAttribute('aria-pressed',String(b.classList.contains('selected')))})
 $('#status').textContent=review?'不影響初答':state.lock?.[i]?'已結算 '+A[state.a[i]]:answered(i)?'已選 '+A[state.a[i]]:'尚未作答'}
function selectAnswer(j){if(review){recordRetry(review.list[review.at],j);review.try=j;reveal();return}if(state.lock?.[state.i])return;state.a[state.i]=j;styleOptions();save()}
function reveal(){stopAudio();review.show=true;quiz()}
function move(step){stopAudio();if(review){if(review.at+step>=review.list.length)return backReview();review.at+=step;review.show=false;review.try=null;return quiz()}
 if(state.i+step>=cuts[state.level+1])return navigatorPanel();if(step>0&&endAt.includes(state.i)&&nextBuild(state.i))return;jump(state.i+step)}
function jump(i){pop.close();stopAudio();state.i=i;save();draw()}
function flag(){state.flags[state.i]=!state.flags[state.i];save();$('#flag').textContent=state.flags[state.i]?'★ 已標記':'☆ 標記'}
function navigatorPanel(){let left=ids().filter(i=>!answered(i));popup(`<h2>${titles[state.level]} · ${left.length?'還有 '+left.length+' 題':'全部已作答'}</h2><div class="sub">淺綠已答，底部黃線是標記題。交卷後鎖定本關成績。</div><div class="numbers">${ids().map(i=>'<button class="num '+(answered(i)?'done ':'')+(state.flags[i]?'flag ':'')+(state.i===i?'current':'')+'" onclick="jump('+i+')">'+(i+1)+'</button>').join('')}</div>${left.length?'<button class="main wide" onclick="jump('+left[0]+')">前往未答題</button>':'<button class="main wide" onclick="submitLevel()">確認交卷</button>'}`)}
function submitLevel(){if(ids().some(i=>!answered(i)))return;if(nextBuild(cuts[state.level+1]-1))return;pop.close();stopAudio();state.mode=state.level===7?'finish':'reward';save();draw()}
function zoom(){popup('<div class="graphic">'+$('.graphic').innerHTML+'</div>')}
function paint(id){let marks=state.ink[id]||[];document.querySelectorAll('.marks p').forEach((p,j)=>{let txt=p.textContent,ranges=marks.filter(m=>m[0]===j);if(!ranges.length)return;p.textContent='';for(let k=0;k<txt.length;){let on=ranges.some(m=>m[1]<=k&&k<m[2]),n=k+1;while(n<txt.length&&ranges.some(m=>m[1]<=n&&n<m[2])===on)n++;let el=document.createElement(on?'mark':'span');el.textContent=txt.slice(k,n);p.append(el);k=n}})}
function highlight(){let sel=getSelection(),i=+$('.reader').dataset.id;if(sel.rangeCount&&!sel.isCollapsed){let r=sel.getRangeAt(0),p=[...document.querySelectorAll('.marks p')],j=p.findIndex(x=>x.contains(r.commonAncestorContainer));if(j>=0){let before=r.cloneRange();before.selectNodeContents(p[j]);before.setEnd(r.startContainer,r.startOffset);let a=before.toString().length;(state.ink[i]??=[]).push([j,a,a+r.toString().length]);sel.removeAllRanges();paint(i);save();return}}popup('長按選取同一段落的文字，再點「畫重點」。')}
function clearInk(){delete state.ink[$('.reader').dataset.id];save();quiz()}
function race(end){let me=wood(end),bot=cpu(end),max=Math.max(100,me,bot);return '<div class="controls"><b>你　'+me+' 木材</b><span class="spacer"></span>電腦 · '+bots[state.bot]+'　'+bot+'</div><div class="progress"><div style="width:'+100*me/max+'%"></div></div><div class="progress cpu"><div style="width:'+100*bot/max+'%"></div></div>'}
function island(){return buildPanel(true)}
function reward(){
 let l=state.level,c=ids().filter(correct).length,miss=ids().length-c
 view('<section class="hero">'+sea(l+1,'<span class="tag">已解鎖　'+rewards[l+1]+'</span>')+`<div class="intro"><div class="eyebrow">MISSION 0${l+1}　/　COMPLETE</div><h2>${rewards[l+1]}建好了！</h2><p>本站答對 ${c} / ${ids().length} 題。${l===3?'完成 64 題模擬，現在休息 5 分鐘。':''}</p>${race(cuts[l+1])}
 <div class="row"><button onclick="revise(ids())">整關解析</button>${miss?'<button onclick="revise(ids().filter(i=>!correct(i)))">重練錯題 '+miss+'</button>':''}</div>
 <div class="sep"></div><b>挑一份補給，${l===6?'查看總成績':'前往'+titles[l+1]}</b><div class="sub">只影響木材，原始成績不變。</div>
 <button class="wide main" onclick="loot(0)">撿拾漂流木　＋10</button><button class="wide gold" onclick="loot(1)">打撈沉船寶箱　＋0 或 ＋20</button></div>`+'</section>')
}
function loot(v){if(state.mode!=='reward')return;let amount=v?crypto.getRandomValues(new Uint8Array(1))[0]%2*20:10;state.loot.push(amount);state.bonus+=amount;state.level++;state.i=cuts[state.level];state.mode=state.level===7?'finish':'quiz';state.elapsed=0;state.extra=0;save();draw();popup('<h2>'+(amount?'收集到 '+amount+' 木材！':'這次寶箱裡只有一封舊信。')+'</h2><p>'+['今晚能在帳篷裡聽著海浪入睡。','木棧橋連上了深水區。','補給箱裡有一張通往營地的地圖。','高腳屋讓你躲過突來的大雨。','有了帆船，可以沿著礁石找路了。','第一道燈光照亮了海面。','遠方的船看見了救援旗，你安全返航了。'][state.level-1]+'</p>')}
function revise(list){if(!list.length)return;review={list,at:0};draw()}
function backReview(){stopAudio();review=null;draw()}
function finish(){
 let s=score(100),m=wood(100)-cpu(100),extra=range(100,120).filter(answered).length,miss=range(0,100).filter(i=>!correct(i))
 view('<section class="hero">'+sea(7,'<span class="tag">救援成功　 /　HOME SAFE</span>')+`<div class="intro"><div class="eyebrow">CORAL BAY　 /　FINAL LOG</div><h2>${m>0?'你贏了電腦船長！':m===0?'你和船長平手！':'順利返航！電腦船長領先 '+(-m)+' 木材'}</h2>${race(100)}<div class="stat">首次作答　${s} / 100</div><p>聽力 ${score(21)} / 21　筆試 ${s-score(21)} / 79</p><div class="row"><button onclick="revise(range(0,100))">完整解析</button><button onclick="revise(range(0,100).filter(i=>!correct(i)))">重練錯題 ${miss.length}</button></div>
 ${extra===20?'<button class="wide" onclick="revise(ids(7))">加練 '+ids(7).filter(correct).length+' / 20 · 看解析</button>':'<button class="main wide" onclick="state.mode=\'quiz\';save();draw()">繼續挑戰 20 題</button>'}
 <p class="sub">${retryInfo()}</p><button class="wide" onclick="nextBatch()">只練還沒答對的題目</button><button class="wide gold" onclick="island()">360° 參觀我的島</button><button class="main wide" onclick="chooseFilm(0)">製作我的錯題 MP4</button><p class="sub">遊戲木材包含 ${state.bonus} 份補給，不計入英文成績。這是練習分數，不換算會考等級。</p></div></section>`)
}
front()
if(params().has('teacher'))hostMenu()
if(location.search.includes('offline=1')&&valid(params().get('join')||'')&&get('last')){let r=params().get('join'),s=get('last').seat;role='student';seat=s;key=r+'.'+s;state=get(key);if(state){running=true;draw()}else location.replace(location.pathname)}
function demo(){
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
