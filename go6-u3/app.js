'use strict';
const $=s=>document.querySelector(s),app=$('#app'),months='July August September October November December'.split(' ');
const V=(file,teacher,caption,cd=[])=>({file,teacher,caption,cd});
const spell=(id,word,zh,pic,people,q,ans)=>[
 {id,pic,people,en:word,zh:zh+'　•　先拼出字母，再念一次。',wait:4},
 {id:id+1,pic,people,en:word+'er',zh:'比較'+zh+'　•　注意結尾多了 e 和 r。',wait:4},
 {id:id+2,pic,people,en:q,zh:ans,wait:6}];
const story=[
 ['Eva','My bike is so old.','我的腳踏車好舊了。',1],
 ['Dad','I think you need a new one.','我想你需要一輛新的。one 指的是 bike。',1],
 ['Dad',"Isn’t your birthday in September?",'你的生日不是在九月嗎？',2],
 ['Eva',"No, Dad! It’s in July.",'不是啦，爸爸！是七月。',2],
 ['Dad',"But that’s this month!",'可是那就是這個月！',3],
 ['Eva',"I know. My birthday is today!",'我知道。今天就是我的生日！',3],
 ['Dad','Surprise!','驚喜！',4],['Mom','Happy birthday!','生日快樂！',4],['Eva','A new bike! Great! Thank you!','一輛新的腳踏車！太棒了！謝謝！',4]
];
const stages=[
 ['月份聽力島','七月到十二月・聽音找月份','2 分鐘',[
 V('months','Angel','六個月份，第一個字母都要大寫。',[[0,'歡迎來到雙師教室！'],[4,'一起找回生日驚喜。'],[8,'July → December'],[12,'先聽，再跟著說。'],[15,'月份的首字母要大寫。'],[21,'準備好了嗎？']]),
 ...months.map((en,i)=>({id:9+i,en,month:i+7,zh:'聽兩遍，跟著念，再試著拼出來。',wait:5,twice:true}))],
 [2,0,4,1,5,3].map(i=>({listen:9+i,q:'聽一聽，是哪個月份？',opts:[months[i],months[(i+2)%6],months[(i+4)%6]],hint:'想想第 '+(i+7)+' 個月怎麼念，按喇叭再聽一次。',why:months[i]+' 是 '+(i+7)+' 月。'}))],
 ['生日偵探社','課文對話・找出生日線索','2 分鐘',[
 V('story','Angel ＋ Andrew','聽雙師示範。最後五秒，換你說自己的生日。'),
 ...story.map(([people,en,zh,pic],id)=>({id,people,en,zh,pic,wait:4}))],
 [
 {q:'故事一開始，女孩覺得什麼東西舊了？',opts:['Her bike','Her bag','Her book'],hint:'聽第一句，找出 My 後面的名詞。',listen:0,why:'My bike is so old. 她說腳踏車舊了。'},
 {q:'爸爸原本以為生日在幾月？',opts:['September','July','August'],listen:2,hint:'聽爸爸問句裡的月份。',why:'爸爸猜九月，女兒才說是七月。'},
 {q:'女孩真正的生日在哪個月？',opts:['July','September','December'],listen:3,hint:'聽女兒更正爸爸的回答。',why:'It’s in July. 月份前加 in。'},
 {q:'女孩哪一天收到新腳踏車？',opts:['On her birthday','The next day','The day before'],listen:5,hint:'她說 My birthday is today! ',why:'當天就是她的生日，禮物是新腳踏車。'}]],
 ['比一比挑戰','看照片・身高和年齡','3 分鐘',[
 V('height','Andrew','看照片，找出誰比較高。',[[0,'Nicole  /  Matt'],[1.9,'Nicole is tall, but Matt is taller.'],[5,'Who is taller, Nicole or Matt?'],[8.6,'Matt is taller.']]),
 ...spell(15,'tall','高',5,'左 Nicole　／　右 Matt','Who is taller, Nicole or Matt?','Matt is taller.'),
 ...spell(18,'short','矮',6,'左 Ellie　／　右 Chevady','Who is shorter, Chevady or Ellie?','Chevady is shorter.'),
 V('age','Angel','比較年齡，留意 older 和 younger。',[[0,'誰的年紀比較大？'],[5,'先看清楚題目。'],[8,'older  /  younger'],[14,'tall • short • old • young'],[17,'字尾加 -er，變成比較級。']]),
 ...spell(21,'old','年長',7,'左 Grandpa　／　右 the man','Who is older, the man or Grandpa?','Grandpa is older.'),
 ...spell(24,'young','年輕',8,'左 the girl　／　右 the baby','Who is younger, the girl or the baby?','The baby is younger.')],
 [['taller','Nicole','Matt',5,1,'高'],['shorter','Ellie','Chevady',6,1,'矮'],['older','Grandpa','the man',7,0,'年長'],['younger','the girl','the baby',8,1,'年輕']].map(([w,l,r,pic,i,c])=>({pic,people:'左 '+l+'　／　右 '+r,q:'Who is '+w+'?',opts:i?[r,l]:[l,r],hint:'找出比較'+c+'的那個人。',why:(i?r:l).replace(/^the /,'The ')+' is '+w+'.'}))],
 ['句子拼圖','點選字卡・排出完整句子','約 1.5 分鐘',[
 V('build','Andrew','聽問句，用短句回答。',[[0,'old → older'],[1.9,'young → younger'],[4,'Who is older, the man or Grandpa?'],[7.3,'Grandpa is older.'],[9,'換你跟著說！'],[9.9,'Grandpa is older.']]),
 {id:27,en:'Matt is taller.',zh:'先說誰，再加上 is 和比較級。',wait:6,pic:5,people:'左 Nicole　／　右 Matt'}],
 [['Matt 比較高。','Matt|is|taller.'],['Chevady 比較矮。','Chevady|is|shorter.'],['爺爺比較年長。','Grandpa|is|older.'],['寶寶比較年輕。','The baby|is|younger.']].map(([q,s])=>({q,parts:s.split('|'),hint:'先放主角，接著放 is，最後放比較級。',why:s.split('|').join(' ')}))],
 ['生日禮物箱','綜合挑戰・領取徽章','約 1.5 分鐘',[V('final','Angel','最後六題，換你當小老師。',[[0,'最後一關，換你當小老師！'],[4,'先看清楚比較的對象。'],[10,'月份  /  比較級'],[19,'完成挑戰，打開生日禮物！']])],
 [['My birthday is ___ July.','in','on','at','月份前面用 in。'],['十月的正確拼法是？','October','Octobar','october','第一個字母大寫，最後是 ber。'],['November 的下一個月是？','December','October','August','十一月接著是十二月。'],['Matt 比較高。 Matt is ___.','taller','shorter','older','比較高要用 tall 加上 er。'],['寶寶比較年輕。 The baby is ___.','younger','older','shorter','年輕是 young，比較年輕要加 er。'],['Who is older?（爺爺比較年長。）','Grandpa is older.','Grandpa is taller.','Grandpa is younger.','問的是誰比較年長，找出 older。']].map(([q,a,b,c,hint])=>({q,opts:[a,b,c],hint,why:a+'　•　'+hint}))]
];
const unit='GO6-U3.v1';
const total=stages.reduce((n,s)=>n+s[4].length,0);
const room=location.hash.match(/^#room=([0-9a-f]{32})$/);
const hw=room?[null,'AKfycbzrUThaY5iYKt6nUOdJeQt3xopka4602kpd_msLePlyc6siK5UC_s6nn4sFSSS3BWboXA',room[1]]:location.hash.match(/^#avy=([A-Za-z0-9_-]{40,200})\.([0-9a-f]{32})$/);
let key=hw?'avy.task.'+unit+'.'+hw[1]+'.'+hw[2]:'avy.go6.u3.202612.v1';
const uid=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
let syncing=false,syncTimer,active=false;
function persist(){try{localStorage.setItem(key,JSON.stringify(st))}catch{quiet=true}}
function saySync(msg,retry=false){
 const box=$('#syncBar'); if(!box)return;
 box.hidden=false;box.textContent=msg;
 if(retry){let b=document.createElement('button');b.textContent='重新回傳';b.onclick=sendProgress;box.append(' ',b)}
}
function scheduleSync(force=false){
 if(!hw||!active)return;
 const rows=stages.map((s,i)=>[score(i),s[4].reduce((n,_,j)=>n+(st.right[i+'-'+j]||st.miss[i+'-'+j]?1:0),0),st.done[i]?1:0]);
 const snap=JSON.stringify(rows);
 if(st.lastSnap===snap&&!force)return;
 const first=!st.lastSnap;
 st.lastSnap=snap;st.run=st.run||uid();st.seq=(st.seq||0)+1;
 st.pending={unit,run:st.run,seq:st.seq,rows};persist();
 saySync('正在儲存作業…');
 clearTimeout(syncTimer);
 syncTimer=setTimeout(sendProgress,first||force||st.mode==='win'?0:2500)
}
async function sendProgress(){
 if(!hw||!active||!st.pending||syncing)return;
 clearTimeout(syncTimer);
 const payload=st.pending;
 syncing=true;saySync('正在回傳老師…');
 const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),28000);
 let success=false,old=false;
 try{
 const res=await fetch('https://script.google.com/macros/s/'+hw[1]+'/exec',{method:'POST',body:JSON.stringify({...payload,token:hw[2],...(room?{kind:'room',name:st.name}:{})}),headers:{'Content-Type':'text/plain;charset=UTF-8'},referrerPolicy:'no-referrer',credentials:'omit',keepalive:true,signal:ctrl.signal});
 const r=await res.json();old=r.old;
 success=res.ok&&r.ok===true&&r.run===payload.run&&r.seq===payload.seq;
 }catch{}finally{clearTimeout(timeout);syncing=false}
 if(st.pending!==payload){if(st.pending)sendProgress();return}
 if(success){delete st.pending;persist();saySync(count()===stages.length?'✓ 老師已收到成績':'✓ 老師已收到進度')}
 else if(old){saySync('另一台裝置已開始新紀錄，請回到該裝置繼續。')}
 else {saySync(quiet?'尚未送達，請保持本頁開啟並重試。':'尚未送達，進度暫存在這個瀏覽器。',true)}
}
function beginTask(){
 if(!hw||active)return;
 active=true;
 if(st.pending)sendProgress();
 else if(st.lastSnap)saySync(count()===stages.length?'✓ 老師已收到成績':'✓ 上次進度已送達')
}
window.addEventListener('online',sendProgress);
document.addEventListener('visibilitychange',()=>{if(hw&&active&&st.pending)sendProgress()});
window.addEventListener('pagehide',sendProgress);
window.addEventListener('hashchange',()=>location.reload());

const fresh=()=>({name:'',s:0,p:0,q:0,mode:'start',right:{},miss:{},done:{}});const voicePlayer=new Audio();let st=fresh(),media,timer,serial=0,locked=false,quiet=false;
if(!room)try{st=JSON.parse(localStorage.getItem(key))||fresh()}catch{quiet=true}
function save(){persist();scheduleSync()}
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const score=i=>stages[i][4].filter((_,j)=>st.right[i+'-'+j]&&!st.miss[i+'-'+j]).length;
const count=()=>Object.keys(st.done).length;
const btn=(id,label,c='')=>'<button id="'+id+'" class="'+c+'">'+label+'</button>';
const click=(id,fn)=>$('#'+id).onclick=fn;
function stop(){serial++;clearTimeout(timer);if(media){media.onplay=media.onpause=media.onended=media.onerror=media.ontimeupdate=null;media.pause();media=null}if(window.speechSynthesis)window.speechSynthesis.cancel()}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&$('#pause')&&media&&(!media.paused||(timer&&$('#pause').textContent==='暫停')))$('#pause').click()});
function page(s){stop();app.innerHTML=s;window.scrollTo(0,0)}
function head(){return '<div class="spread"><b>GO6-U3　·　第 '+(st.s+1)+' 關</b><small>已完成 '+count()+' / '+stages.length+'</small></div><div class="rail">'+stages.map((_,i)=>'<i class="'+(st.done[i]?'ok':st.s===i?'on':'')+'"></i>').join('')+'</div>'}
function classEntry(){
 $('#home').hidden=true;$('#syncBar').hidden=true;
 if(!$('#backToUnits'))$('header').insertAdjacentHTML('beforeend','<a id="backToUnits" href="/classroom/">‹ 選擇單元</a>');
 page('<div class="hero"><img src="hero.jpg" alt="Angel 和 Andrew 老師"><div><h1 class="en">A Birthday Surprise</h1><p>GO6-U3　生日驚喜　•　約 10 分鐘</p></div></div><div class="box"><div class="tag">全班作業　•　'+stages.length+' 關 '+total+' 題</div><label for="name">你的姓名</label><input id="name" autocomplete="off" maxlength="24" required placeholder="請輸入老師認得的姓名" enterkeyhint="go"><div role="alert" id="nameError"></div>'+btn('start','開始作業並回傳　▶','main')+'<p class="tip">開始後，姓名、進度和成績會自動傳給老師。請用同一台裝置、同一個瀏覽器和相同姓名接續練習。</p></div><p class="tip">請打開聲音，跟著兩位 AI 老師一起唸。共用裝置時，請在結束後按「換人作答」。</p>');
 const input=$('#name');input.value='';
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('#start').click()};
 click('start',()=>{
  const n=input.value.normalize('NFKC').trim().replace(/ +/g,' ');
  if(!/^[A-Za-z\u3400-\u9fff\u3105-\u312f\u00C0-\u02af\u3040-\u30ff\uac00-\ud7a30-9][A-Za-z\u3400-\u9fff\u3105-\u312f\u00C0-\u02af\u3040-\u30ff\uac00-\ud7a30-9 .·’'\-]{0,23}$/.test(n)||!/[A-Za-z\u3400-\u9fff\u3105-\u312f\u00C0-\u02af\u3040-\u30ff\uac00-\ud7a3]/.test(n)){
   $('#nameError').textContent='請填寫中文或英文姓名，可加座號。';input.focus();return
  }
  key='avy.room.'+unit+'.'+room[1]+'.'+n.toLowerCase();
  st=fresh();quiet=false;
  try{st=JSON.parse(localStorage.getItem(key))||fresh()}catch{quiet=true}
  st.name=n;$('#backToUnits').remove();$('#home').hidden=false;beginTask();
  if(count()===stages.length)result();else resume()
 })
}
function switchButton(){
 if(!room)return;
 app.insertAdjacentHTML('beforeend','<div class="stack">'+btn('switch','換人作答')+btn('units','回學習入口')+'</div>');
 click('units',()=>{
  if(st.pending||syncing){sendProgress();alert('請等到老師收到紀錄再回學習入口。');return}
  location.replace('/classroom/')
 });
 click('switch',()=>{
  if(st.pending||syncing){sendProgress();alert('請等到老師收到紀錄再換人。');return}
  if(!confirm('要換人作答嗎？這會清除你在此裝置的本課進度，老師收到的紀錄會保留。'))return;
  try{localStorage.removeItem(key)}catch{}
  clearTimeout(syncTimer);active=false;st=fresh();home()
 })
}
function home(){
 if(!room&&(new URLSearchParams(location.search).has('group')||location.hash.startsWith('#room='))){
  $('#home').hidden=true;page('<div class="box"><h2>全班作業連結不完整</h2><p>請重新點開老師傳的完整連結，包含 #room= 後面的文字。</p></div>');return
 }
 if(room&&!active)return classEntry();
 let resumed=st.mode!=='start',complete=count()===stages.length;
 page('<div class="hero"><img src="hero.jpg" alt="Angel 和 Andrew 老師"><div><h1 class="en">A Birthday Surprise</h1><p>GO6-U3　生日驚喜　•　約 10 分鐘</p></div></div><div class="box"><div class="tag">雙師課後複習　 /　'+stages.length+' 關 '+total+' 題</div><label for="name">你的暱稱 <small>（選填）</small></label><input autocomplete="off" id="name" maxlength="16" placeholder="例如小米" value="'+esc(st.name)+'">'+btn('start',complete?'看我的成績　★':resumed?'繼續第 '+(st.s+1)+' 關　▶':'開始上課　▶','main')+'<p class="tip">'+(quiet?'目前無法儲存進度，請一次完成。':'請開啟聲音。暱稱和成績只保存在這個瀏覽器。')+'</p></div><div class="stack">'+stages.map(([a,b,t],i)=>'<button class="map '+(st.done[i]?'done':'')+'" data-i="'+i+'"><span class="num">'+(st.done[i]?'✓':'0'+(i+1))+'</span><span>'+a+'<small>'+b+'</small></span><small>'+t+' ›</small></button>').join('')+(resumed?btn('reset','清除進度，換人練習'):'')+'</div><p class="tip">兩位老師為 AI 虛擬角色。每節會自動接續，遇到遊戲請作答。實際時間依跟讀及作答速度而定。</p>');
 if(hw){
  $('#name').remove();$('label').textContent='個人作業　·　請使用自己的連結';
  $('#start').textContent=complete?'查看已完成的作業':resumed?'繼續作業並回傳':'開始作業並回傳';
  $('.box .tip').textContent='點選上方按鈕後，會把本單元的作業代號、進度和分數交給老師，並記錄回傳時間。請勿轉傳個人連結。'+(quiet?'目前無法保存本機進度，請一次完成。':'');
  if(room){
   $('label').textContent=st.name+' 的作業';
   $('.box .tip').textContent='姓名、進度與成績會回傳給老師。'+(quiet?'目前無法保存本機進度，請一次完成。':'');switchButton()
  }
  if($('#reset'))$('#reset').remove();
  app.querySelectorAll('.map').forEach(b=>{b.disabled=!active});
  if(!active)$('#syncBar').hidden=true;
 }else if(new URLSearchParams(location.search).has('class')){
  $('.box .tip').textContent='個人連結不完整，目前只能自由練習，成績不會回傳。請重開老師提供的完整連結。';
 }
 if($('#name'))$('#name').oninput=e=>{st.name=e.target.value.trim();save()};
 click('start',()=>{beginTask();if(complete)result();else resume()});
 app.querySelectorAll('.map').forEach(b=>b.onclick=()=>jump(+b.dataset.i));
 if(resumed&&!hw)click('reset',()=>{if(confirm('清除本機這一課的成績和暱稱？')){st=fresh();save();home()}})
}
click('home',home);
function jump(i){st.s=i;st.q=0;st.p=0;lesson()}
function resume(){if(st.mode==='quiz')quiz();else if(st.mode==='win')win();else lesson()}
function pic(x){return x.pic?'<img class="art" src="p'+x.pic+'.jpg" alt="'+esc(x.people)+'"><small>'+x.people+'</small>':''}
function lesson(){
 st.mode='lesson';save();const list=stages[st.s][3],c=list[st.p],last=st.p===list.length-1;
 page(head()+'<div class="spread"><h2>'+stages[st.s][0]+'</h2><small>'+(st.p+1)+' / '+list.length+'</small></div><div class="box center">'+(c.file?'<div class="tag">'+c.teacher+'　·　雙師教室</div><div class="frame"><video playsinline webkit-playsinline controls preload="auto" src="'+c.file+'.mp4?v=1213b"></video></div><h2 class="en" id="cap">'+c.caption+'</h2>':'<div class="tag">聽一聽　·　跟著說</div>'+pic(c)+(c.month?'<div class="month"><b>'+c.month+' 月</b><strong class="en">'+c.en+'</strong></div>':'<h2 class="en big">'+c.en+'</h2>')+'<div class="note">'+c.zh+'</div>')+'<p id="status" role="status"></p><div class="row">'+btn('again','↻ 重播')+btn('pause','暫停')+'</div></div><div class="row">'+btn('prev','上一步')+btn('next',last?'進入遊戲　▶':'下一步　›','go')+'</div><p class="tip">影片結束後自動繼續。若手機沒有播放聲音，請點「播放」。</p>');
 const id=serial, status=$('#status'),pause=$('#pause');let left=0,reps=0,paused=false;
 media=c.file?$('video'):voicePlayer;if(!c.file)media.src='a'+c.id+'.mp3?v=1213b';
 function forward(){if(id!==serial)return;if(last){st.q=0;quiz()}else{st.p++;lesson()}}
 function play(){if(id!==serial)return;paused=false;pause.textContent='暫停';status.textContent=c.file?'雙師示範中':'仔細聽發音';media.play().catch(()=>{if(id===serial){pause.textContent='播放';status.textContent='點「播放」繼續，或點下一步。'}})}
 function tick(){if(id!==serial||paused)return;if(left<=0){if(c.twice&&reps===1){media.currentTime=0;play()}else forward();return}status.textContent=(c.twice&&reps===1?'再聽一遍':'換你跟讀')+'　'+left+' 秒';timer=setTimeout(()=>{left--;tick()},1000)}
 media.onended=()=>{if(id!==serial)return;if(c.file)return forward();reps++;left=c.twice&&reps===1?2:c.wait;tick()};
 if(c.file&&c.file==='height')$('#cap').insertAdjacentHTML('afterend','<div class="duo"><img src="p5.jpg" alt="Nicole 和 Matt"><span>左邊是 Nicole<br>右邊是 Matt</span></div>');
 if(c.file){media.ontimeupdate=()=>{let line=c.cd.filter(row=>row[0]<=media.currentTime).pop();if(line)$('#cap').textContent=line[1]};media.onpause=()=>{if(id===serial)pause.textContent='播放'};media.onplay=()=>{if(id===serial)pause.textContent='暫停'}}
 click('pause',()=>{if(left){paused=!paused;pause.textContent=paused?'繼續':'暫停';clearTimeout(timer);if(!paused)tick()}else if(media.paused)play();else{media.pause();pause.textContent='播放';status.textContent='已暫停'}});
 click('again',lesson);click('next',forward);click('prev',()=>{if(st.p){st.p--;lesson()}else home()});play()
}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function trail(i,j){
 if(i===0)return '<div class="trail" aria-label="收集六張月份卡">'+stages[i][4].map((_,n)=>'<span class="'+(st.right['0-'+n]?'got':'')+'">'+(st.right['0-'+n]?stages[0][4][n].listen-2+'月':'?')+'</span>').join('')+'</div>';
 if(i===1)return '<div class="trail clues">'+['🚲','📅','🎂','🎁'].map((x,n)=>'<span class="'+(st.right['1-'+n]?'got':n===j?'now':'')+'">'+x+'</span>').join('')+'</div>';
 if(i===4)return '<div class="trail gifts">'+Array.from({length:stages[i][4].length},(_,n)=>'<span class="'+(st.right['4-'+n]?'got':'')+'">'+(st.right['4-'+n]?'⭐':'🎁')+'</span>').join('')+'</div>';
 return ''
}
function quiz(){
 st.mode='quiz';save();locked=false;
 let i=st.s,j=st.q,k=i+'-'+j,qs=stages[i][4],q=qs[j],order=shuffle(q.parts||q.opts),placed=[];
 if(q.parts&&order.join(' ')===q.why)order.reverse();
 page(head()+'<div class="spread"><h2>'+stages[i][0]+'</h2><b>'+(j+1)+' / '+qs.length+'</b></div><div class="bar"><div style="width:'+100*j/qs.length+'%"></div></div><div class="box center">'+trail(i,j)+pic(q)+'<h2 class="big en">'+q.q+'</h2>'+(q.listen!=null?btn('hear','▶　播放聲音','listen'):'')+(q.parts?'<small>依序點字卡，再點一次可移回。</small><div class="words slots" id="slots"></div><div class="words" id="bank"></div><div class="row">'+btn('clear','重新排')+btn('check','檢查答案','go')+'</div>':'<div class="opts">'+order.map((s,n)=>btn('op'+n,s,'en')).join('')+'</div>')+'<div id="feed" role="status" hidden></div><div class="stack" id="after"></div></div><div class="row">'+btn('review','↶　再看教學')+'</div>');
 const feedback=$('#feed');
 function judge(ok){
 if(locked)return;feedback.hidden=false;feedback.className='note '+(ok?'good jump':'wrong');feedback.textContent=(ok?'答對了！　'+q.why:'再試一次！　'+q.hint);
 if(!ok){if(!st.right[k])st.miss[k]=true;save();feedback.scrollIntoView({block:"nearest"});return}
 st.right[k]=true;save();locked=true;if($('.trail'))$('.trail').outerHTML=trail(i,j);$('.owl').classList.remove('jump');void $('.owl').offsetWidth;$('.owl').classList.add('jump');app.querySelectorAll('.opts button,.words button,#clear,#check').forEach(b=>b.disabled=true);
 $('#after').innerHTML=btn('forward',j+1===qs.length?'完成這一關　★':'下一題　›','main');click('forward',()=>{if(j+1<qs.length){st.q++;quiz()}else win()});$('#forward').scrollIntoView({block:'nearest'})
 }
 if(q.listen!=null){click('hear',()=>{stop();media=voicePlayer;media.src='a'+q.listen+'.mp3?v=1213b';let sid=serial;media.play().catch(()=>{if(sid===serial)$('#hear').textContent='▶　再按一次播放'})});$('#hear').click()}
 if(q.parts){
 function draw(){
 $('#slots').innerHTML=placed.map(n=>btn('s'+n,order[n],'en')).join('')||'<small>把第一張字卡放在這裡</small>';
 $('#bank').innerHTML=order.map((s,n)=>placed.includes(n)?'':btn('b'+n,s,'en')).join('');
 order.forEach((s,n)=>{let inSlot=placed.includes(n);click((inSlot?'s':'b')+n,()=>{placed=inSlot?placed.filter(x=>x!==n):placed.concat(n);feedback.hidden=true;draw()})});$('#check').disabled=placed.length!==order.length}
 click('clear',()=>{placed=[];draw()});click('check',()=>judge(placed.map(n=>order[n]).join(' ')===q.why));draw()
 }else order.forEach((s,n)=>click('op'+n,()=>{let ok=s===q.opts[0];$('#op'+n).classList.add(ok?'good':'wrong');judge(ok)}));
 click('review',()=>jump(i))
}
function win(){
 let i=st.s;st.mode='win';st.done[i]=true;save();
 page(head()+'<div class="box center"><div class="badge jump">🎁</div><h1>'+stages[i][0]+'過關！</h1><p>第一次就答對 '+score(i)+' / '+stages[i][4].length+' 題</p><p>已收集 '+count()+' / '+stages.length+' 枚徽章</p><div class="stack">'+btn('continue',count()===stages.length?'打開生日禮物':'前往下一關　▶','main')+btn('redo','再玩這一關')+'</div></div>');
 click('redo',()=>retry(i));click('continue',()=>count()===stages.length?result():jump(stages.findIndex((_,n)=>!st.done[n])))
}
function retry(i){if(hw&&st.pending){saySync('請先完成本次回傳，再開始重練。',true);return}if(!confirm('重算這一關的分數？其他關的成績會保留。'))return;delete st.done[i];stages[i][4].forEach((_,n)=>{delete st.right[i+'-'+n];delete st.miss[i+'-'+n]});st.s=i;st.q=0;quiz()}
function result(){
 let n=stages.reduce((a,b,i)=>a+score(i),0);
 page('<div class="box center"><div class="tag">AVY ENGLISH　•　GO6-U3</div><div class="badge jump">🏆</div><h1 class="wrap">'+esc(st.name||'小小英語達人')+'，恭喜過關！</h1><img class="art" src="p4.jpg" alt="生日禮物是新腳踏車"><h2 class="en">Surprise! A new bike!</h2><div class="stat">'+Math.round(n/total*100)+' 分</div><p>首次答對 '+n+' / '+total+' 題　•　全部完成</p></div><div class="box">'+stages.map(([a,b,c,d,q],i)=>'<div class="spread detail"><b>'+a+'</b><span>'+score(i)+' / '+q.length+'</span>'+btn('retry'+i,'再練')+'</div>').join('')+'<p>分數依每題第一次作答計算。'+(hw?'請確認頁首顯示「老師已收到成績」再離開。':'可以截圖，把學習成果分享給老師。')+'</p>'+btn('map','回課程地圖','main')+'</div>');
 stages.forEach((_,i)=>click('retry'+i,()=>retry(i)));click('map',home);switchButton()
}
home()
