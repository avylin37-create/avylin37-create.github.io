
function videoFace(size){return 'bold '+size+'px "Comic Sans MS","Comic Neue","Trebuchet MS","Noto Sans CJK TC","Microsoft JhengHei",sans-serif'}
async function prepareFilmFont(){
 await document.fonts.load('bold 22px "Comic Neue"')
}
function partsOf(id){
 let ps=P[id].slice(2)
 return id==44?ps.slice(-1):ps
}
function filmCard(ctx,title,lines,size,tag){
 ctx.fillStyle='#f0f7f4';ctx.fillRect(0,0,1280,720);ctx.fillStyle='#103a43';ctx.fillRect(0,0,1280,84)
 ctx.textBaseline='top';ctx.fillStyle='#fff';ctx.font=videoFace(29);ctx.fillText(title,46,20,895)
 ctx.fillStyle='#ffdf98';ctx.font=videoFace(23);ctx.fillText(tag,971,26,276)
 ctx.fillStyle='#152f34';ctx.font=videoFace(size)
 lines.forEach((l,i)=>filmLine(ctx,l,52,115+i*size*1.4,size))
}
function sourcePages(ctx,idx){
 let id=Q[idx].p
 if(!id||currentBook!==2)return []
 let lines=fitLines(ctx,partsOf(id).join('\n\n'),1160,28,false,idx+1),out=[]
 if(lines.length<5)return out
 if(id==56)return [partsOf(id).slice(0,3),partsOf(id).slice(3)].flatMap(section=>{
 let rows=fitLines(ctx,section.join('\n'),1160,28,false,idx+1)
 return rows.length<=14?[rows]:[rows.slice(0,12),rows.slice(12)]})
 while(lines.length){
 let n=Math.min(lines.length,14)
 if(n<lines.length){let br=lines.slice(0,n+1).lastIndexOf('');if(br>=7&&br<lines.length-3)n=br;else if(lines.length-n<3)n=10}
 let page=lines.splice(0,n);if(lines[0]==='')lines.shift()
 out.push(page)
 }
 return out
}
let filmList=[],filmSeat=0,filmUrl,encoderReady,filmJob=0
function chooseFilm(n){
 if(examActive())return
 filmSeat=n||seat||0
 let d=n?students[n]:null
 const timedFilm=d?d.closed===2:formal()&&state.exam.phase===2&&state.level<=3
 let missed=d?[...d.miss]:range(0,timedFilm?64:100).filter(i=>(timedFilm||answered(i))&&!correct(i))
 let fixed=d?d.fixed||[]:missed.filter(i=>state.recall[i]?.last)
 if(d&&!d.done&&!timedFilm)return popup('這個座號還沒有作答。')
 let mode=missed.length?'錯題複習':'全對精選'
 if(!timedFilm&&!missed.length&&d&&d.done<100)return popup('目前沒有錯題，請完成 100 題後再製作全對精選。')
 filmList=missed.length?[...missed.filter(i=>!fixed.includes(i)),...missed.filter(i=>fixed.includes(i))]:timedFilm?[2,16,33,42,49,62]:[2,16,33,42,49,62,77,88,97]
 popup('<h2>'+(filmSeat?filmSeat+' 號 · ':'')+mode+' MP4</h2><p>先重答，再看中文解析。聽力含原音兩遍，筆試以文字講解。每支最多 10 題，還沒訂正成功的排在前面。影片只在本機製作，請逐支下載。</p>'+range(0,Math.ceil(filmList.length/10)).map(k=>'<button class="main wide" onclick="makeFilm('+k+')">第 '+(k+1)+' 支 · 題號 '+filmList.slice(10*k,10*k+10).map(i=>i+1).join('、')+'</button>').join(''))
}
async function codecReady(){
 if(window.HME)return
 if(!encoderReady)encoderReady=unpackLib('codec',3).then(url=>new Promise((ok,bad)=>{let script=document.createElement('script');script.src=url;script.onload=()=>{URL.revokeObjectURL(url);ok()};script.onerror=bad;document.head.append(script)}))
 return encoderReady
}
let sounds=new Map()
async function questionSound(i){
 if(!sounds.has(i)){
 let g=[7,12,14,16,18,20,21].findIndex(n=>n>i),res=await fetch('sound'+g+'.bin')
 if(!res.ok)throw Error('音檔讀取失敗，請確認網路')
 let b=new Uint8Array(await res.arrayBuffer()),dv=new DataView(b.buffer),p=0
 while(p<b.length){let idx=b[p]-1,len=dv.getUint32(p+1);p+=5;let end=p+len,packets=[]
 while(p<end){let n=((b[p+3]&3)<<11)+(b[p+4]<<3)+(b[p+5]>>5);if(n<=7||p+n>end)throw Error('聽力音訊格式錯誤');packets.push(b.slice(p+7,p+n));p+=n}
 sounds.set(idx,packets)}
 }
 return sounds.get(i)
}
function filmLine(ctx,line,x,y,size){
 if(typeof line==='string'){ctx.fillText(line,x,y);return}
 const {text,cues}=line
 ctx.fillText(text,x,y)
 const yLine=y+Math.ceil(ctx.measureText('Mg').actualBoundingBoxDescent||size)+1
 const dx=k=>ctx.measureText(text.slice(0,k)).width
 for(const [a,b] of cues)ctx.fillRect(x+dx(a),yLine,dx(b)-dx(a),Math.max(2,size*.09))
}
function fitLines(ctx,s,w,size,bold=false,num=0){
 ctx.font=videoFace(size)
 let out=[]
 for(let p of s.split('\n')){
  let line='',offset=0
  // Match the source before wrapping, then intersect each cue with the visible line.
  const id=num&&Q[num-1].p
  const part=id?P[id].slice(2).indexOf(p):-1
  const ranges=sourceRanges(p,num,part)
  function flush(){
   const text=line.trim(),start=offset+line.length-line.trimStart().length
   const cues=ranges.map(([a,b])=>[Math.max(a-start,0),Math.min(b-start,text.length)]).filter(([a,b])=>a<b)
   out.push(cues.length?{text,cues}:text)
   offset+=line.length;line=''
  }
  for(let t of p.match(/[\x21-\x7e]+\s*|[^\x21-\x7e]/g)||[]){if(line&&ctx.measureText(line+t).width>w){flush()}line+=t}
  flush()
 }
 return out
}
async function slide(c,i,ans,seq,n,wait){
 const q=Q[i],ctx=c.getContext('2d',{willReadFrequently:true}),ink='#103a43',teal='#006c64',gold='#ffda80'
 const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
 const word=(s,x,y,size,color=ink,bold=false)=>{ctx.fillStyle=color;ctx.font=videoFace(size);ctx.textBaseline='top';filmLine(ctx,s,x,y,size)}
 const paragraph=(s,x,y,w,h,size,color=ink,bold=false,num=0)=>{let lines;while((lines=fitLines(ctx,s,w,size,bold,num)).length*size*1.25>h&&size>10)size--
 lines.forEach((t,j)=>word(t,x,y+j*size*1.25,size,color,bold));return size*1.25*lines.length}
 async function diagram(mark,x,y,w,h){
 let m=mark.match(/viewBox="0 0 (\d+) (\d+)"/);if(!m)return
 let scale=Math.min(w/+m[1],h/+m[2]),dw=+m[1]*scale,dh=+m[2]*scale
 const labels=[]
 if(mark.includes('<text')){
 const scene=new DOMParser().parseFromString(mark,'image/svg+xml')
 for(let el of scene.querySelectorAll('text')){labels.push(el);el.remove()}
 mark=new XMLSerializer().serializeToString(scene.documentElement)
 }
 let im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(mark.replace('<svg ','<svg width="'+m[1]+'" height="'+m[2]+'" '));await im.decode()
 ctx.drawImage(im,x+(w-dw)/2,y,dw,dh)
 ctx.save();ctx.translate(x+(w-dw)/2,y);ctx.scale(scale,scale);ctx.textBaseline='alphabetic'
 for(const el of labels){
 ctx.font=videoFace(el.getAttribute('font-size')||22)
 ctx.textAlign=el.getAttribute('text-anchor')==='start'?'left':'center'
 ctx.fillStyle=el.getAttribute('fill')||'#151515'
 const tx=+el.getAttribute('x'),ty=+el.getAttribute('y')
 ctx.fillText(el.textContent,tx,ty)
 for(const [a,b] of sourceRanges(el.textContent,i+1,'figure')){
  const dx=k=>ctx.measureText(el.textContent.slice(0,k)).width
  ctx.fillRect(tx+dx(a),ty+5,dx(b)-dx(a),4)
 }
 }
 ctx.restore();return dh
 }
 rect(0,0,1280,720,'#e9f5f0');rect(0,0,1280,78,ink)
 word('Avy English   /   CORAL BAY',30,21,28,'white',true);word('B1–B4   •   '+(seq+1)+' / '+n,492,24,23,'#abe6d4',true)
 word(ans?'查看線索  ·  中文解析':(i<21?'聽兩遍，再想 8 秒':'先想 '+wait+' 秒，再看答案'),889,22,26,gold,true)
 rect(24,98,606,578,'white');rect(648,98,608,578,'white')
 let x=46,y=120
 if(q.p){
 let [title,tag,...text]=P[q.p],wrap=document.createElement('div');wrap.innerHTML=paper(q.p,i+1)
 y+=paragraph(title,x,y,562,45,27,ink,true)+8
 if(currentBook===2){
 let visual=wrap.querySelector('svg'),essential=[22,41,44,46,53,81,85,89].includes(q.p)
 if(visual&&!essential&&[48,50,56,61,93,109,113].includes(q.p))y+=await diagram(visual.outerHTML,x,y,562,100)+4
 if(visual&&essential)y+=await diagram(visual.outerHTML,x,y,562,q.p===22?410:q.p===44?430:q.p===41?282:305)+6
 if(q.p===41)y+=paragraph(shellBayLegend,x,y,562,54,20,teal)+6
 let all=partsOf(q.p),clue=q.p===56?(i===55||i===56?all.slice(0,3):i===57?all.slice(3,6):[all[2],all[6]]):all
 if(q.p===61)clue=i===60?[all[0]]:i===61?[all[1]]:[all[2]]
 if(q.p===41)clue=[all[i===42?0:1]]
 if(q.p===53)clue=[all[i===52?0:1]]
 if(q.p===89)clue=[all[i===88?0:1]]
 paragraph(clue.join('\n'),x,y,558,656-y,23,'#111',false,i+1)
 }else{
 let sv=wrap.querySelector('svg'),rows=tag.split(' ').slice(1).join(' ').split(';')
 if(tag.startsWith('table')){
  let h=rows.length>5?30:34
  rows.forEach((row,j)=>{let cells=row.split(',');rect(x,y,560,h,j%2?'#fff':'#eaeaea');let widths=cells.length===3?[.37,.39,.24]:[.19,.27,.28,.26],a=x
  cells.forEach((t,k)=>{paragraph(t,a+3,y+5,widths[k]*560-6,h-6,18,'#111',!j);a+=560*widths[k]});y+=h})
 }else if(tag.startsWith('ticket')){rect(x,y,560,rows.length*26+7,'#eee');rows.forEach((s,j)=>word(s,x+10,y+j*26+5,19,'#111',!j));y+=rows.length*26+7}
 else if(tag.startsWith('flow')){y+=paragraph(rows.join('  →  '),x,y,556,114,22,'#111',true)}
 else if(sv){y+=await diagram(sv.outerHTML,x,y,562,tag==='comic'?284:tag==='route'?129:238)}
 y+=14;paragraph(text.join('\n\n'),x,y,560,658-y,23,'#111')
 }}else if(i<3){
 word('辨識句意  /  Choose a picture.',x,y,24,ink,true)
 for(let j=0;j<3;j++){let a=x+(j==1?276:j==2?140:0),b=y+(j===2?285:60);word(A[j],a,b,24,teal,true);await diagram(listenPic(i,j),a+10,b+14,246,203)}
 }else if(i<21){
 word(ans?'聽力原文':'LISTENING  /  聽力重練',x,y,26,teal,true)
 if(ans)paragraph(q.s.split('~').map(t=>t.slice(1)).join('\n\n'),x,182,555,453,25)
 else{for(let j=0;j<41;j++){let h=24+88*Math.abs(Math.sin(j*.43)*Math.sin(j*.18));rect(69+12.3*j,322-h/2,6,h,teal)}paragraph('仔細聽問題問的是誰、時間、地點，還是說話者的用意。\n\n先排除不合理的回應，再選最合適的答案。',x,460,548,172,26)}
 }else{
 word('VOCABULARY  /  GRAMMAR',x,y,21,teal,true)
 paragraph(q.q.replace(' / ','\n\n'),x,212,544,345,36,ink,true,i+1)
 }
 x=671;y=121;word('Q'+(i+1)+'   '+questionRef(i),x,y,18,teal,true);y+=43
 if(q.p||i<21)y+=paragraph(q.q,x,y,560,103,26,ink,true)+12
 let cap=ans?494:615,step=Math.min(82,(cap-y)/q.o.length)
 for(let j=0;j<q.o.length;j++){let ok=ans&&q.k===j;rect(x,y,560,step-5,ok?'#b7f2d0':'#eff5f4');word(A[j],x+12,y+9,22,teal,true);paragraph(i<3?'Picture '+A[j]:q.o[j],x+47,y+7,501,step-15,24,ink,ok);y+=step}
 if(ans){rect(x,501,560,155,'#fff0c9');word('答案  '+A[q.k],x+14,511,25,'#604216',true);paragraph(q.e,x+14,553,528,96,23,'#4e3a1c')}
 else word('選好再看解析，閱讀題可按暫停。',x,623,20,teal)
 rect(0,706,1280*(seq+(ans?1:.5))/n,14,teal)
}
function h264Samples(b){
 let d=new DataView(b.buffer,b.byteOffset,b.byteLength),pos=s=>{let id=Array.from(s,c=>c.charCodeAt(0));for(let k=4;k<b.length-4;k++){if(id.every((a,j)=>a===b[k+j]))return k}throw Error('影片資料不完整')}
 let cfg=pos('avcC'),avcc=b.slice(cfg+4,cfg-4+d.getUint32(cfg-4)),sz=pos('stsz'),n=d.getUint32(sz+12),p=pos('mdat')+4,frames=[]
 for(let i=0;i<n;i++){let size=d.getUint32(sz+8)||d.getUint32(sz+16+4*i);frames.push(b.slice(p,p+size));p+=size}
 return {avcc,frames}
}
async function makeFilm(k){
 if(examActive())return
 let list=filmList.slice(k*10,k*10+10),job=++filmJob
 if(filmUrl)URL.revokeObjectURL(filmUrl)
 popup('<h2>正在製作個人複習影片</h2><div id="filmProgress">準備影音元件…</div><p>請保持頁面開啟。資料留在這台裝置。</p>')
 let e
 try{
 await prepareFilmFont();await codecReady();e=await HME.createH264MP4Encoder();Object.assign(e,{width:1280,height:720,frameRate:1,speed:7,quantizationParameter:22,groupOfPictures:1});e.initialize()
 let canvas=document.createElement('canvas');canvas.width=1280;canvas.height=720
 let ctx=canvas.getContext('2d',{willReadFrequently:true}),times=[],audioTrack=[],silent=Uint8Array.of(1,24,32,7),unit=1024/24000,hasAudio=list.some(i=>i<21)
 const silence=sec=>{let reps=Math.ceil(sec/unit);while(reps-->0)audioTrack.push(silent)}
 for(let z=0;z<list.length;z++){
  if(job!==filmJob||!pop.open||!$('#filmProgress'))return
  let i=list[z],wait=i<21?8:Q[i].p?32:10
  $('#filmProgress').textContent='第 '+(z+1)+' / '+list.length+' 題 · 製作題目和解析'
  const pages=sourcePages(ctx,i)
  for(let p=0;p<pages.length;p++){
   filmCard(ctx,'Q'+(i+1)+'   /   '+P[Q[i].p][0],pages[p],28,'閱讀 '+(p+1)+' / '+pages.length+'　可暫停')
   let t0=audioTrack.length;silence(16);times.push((audioTrack.length-t0)*unit);e.addFrameRgba(ctx.getImageData(0,0,1280,720).data)
  }
  let base=audioTrack.length
  if(i<21){let clips=await questionSound(i);silence(.5);audioTrack.push(...clips);silence(3);audioTrack.push(...clips)}
  silence(wait);times.push((audioTrack.length-base)*unit);base=audioTrack.length;silence(i<21?14:11);times.push((audioTrack.length-base)*unit)
  for(let j=0;j<2;j++){await slide(canvas,i,j,z,list.length,wait);e.addFrameRgba(ctx.getImageData(0,0,1280,720).data);await new Promise(r=>setTimeout(r,18))}
 }
 if(currentBook===2){
 const shown=new Set(list.flatMap(i=>photoIds[Q[i].p]||[]))
 let credits=photoCredits.filter(v=>shown.has(v[1]))
 while(credits.length){
 const batch=credits.splice(0,6),lines=batch.flatMap(([num,key,author,license,url,title])=>[title.replaceAll('_',' '),'    '+author+'    /    '+license+'    '+url])
 filmCard(ctx,'Wikimedia Commons  •  Photos resized or cropped  /  Original licenses',lines,22,'攝影署名與授權')
 ctx.font=videoFace(21);ctx.fillText('Sources and license links    https://avyenglish.com/cap-b1-b4/sources115.html',53,615)
 let t0=audioTrack.length;silence(7);times.push((audioTrack.length-t0)*unit);e.addFrameRgba(ctx.getImageData(0,0,1280,720).data)
 }
 }
 e.finalize();let {avcc,frames}=h264Samples(e.FS.readFile(e.outputFilename))
 if(frames.length!==times.length)throw Error('影格數有誤')
 let target=new Mp4Muxer.ArrayBufferTarget(),mux=new Mp4Muxer.Muxer({target,video:{codec:'avc',width:1280,height:720},...(hasAudio?{audio:{codec:'aac',numberOfChannels:1,sampleRate:24000}}:{}),fastStart:'in-memory'})
 let at=0
 frames.forEach((f,j)=>{let duration=Math.round(times[j]*1e6);mux.addVideoChunkRaw(f,'key',at,duration,j?undefined:{decoderConfig:{codec:'avc1.42001f',codedWidth:1280,codedHeight:720,description:avcc}});at+=duration})
 if(hasAudio)audioTrack.forEach((data,j)=>mux.addAudioChunkRaw(data,'key',Math.round(j*unit*1e6),Math.round(unit*1e6),j?undefined:{decoderConfig:{codec:'mp4a.40.2',numberOfChannels:1,sampleRate:24000,description:Uint8Array.of(19,8)}}))
 mux.finalize();if(job!==filmJob||!pop.open)return
 let file=new File([target.buffer],'Avy_'+(filmSeat||'Solo')+'_'+(currentBook===1?'Original':'115')+'_Review_'+(k+1)+'.mp4',{type:'video/mp4'})
 filmUrl=URL.createObjectURL(file)
 popup('<h2>複習影片完成</h2><video controls playsinline src="'+filmUrl+'"></video><a class="main" download="'+file.name+'" href="'+filmUrl+'">下載 '+file.name+'</a><button class="wide" onclick="chooseFilm('+(role==='host'?filmSeat:0)+')">回影片清單</button>')
 }catch(err){console.error(err);popup('<h2>影片尚未完成</h2><p>請用新版 Chrome、Edge 或 Safari 開啟完整網址再試一次。也可從老師裝置的成績頁依座號製作。</p><div id="filmerr"></div>');$('#filmerr').textContent=err.message}
 finally{if(e)try{e.delete()}catch{}}
}
