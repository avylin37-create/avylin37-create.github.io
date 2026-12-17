const inventory=[
 ['海邊帳篷','帆布涼亭'],['淡水井','雨水塔'],['椰林果園','海濱菜園'],['燻魚屋','野餐餐車'],['紅磚小屋','藍瓦小屋'],['木造瞭望台','風力發電機'],['貝殼市集','海灘咖啡屋'],['太陽能板','蓄水槽'],['海龜保護站','珊瑚研究室'],['椰子冰攤','海島花店'],['山丘風車','風向旗塔'],['魚乾架','海島果攤'],['海邊郵局','漂流瓶信箱'],['水上觀景台','海洋博物館'],['帆船工坊','木船工坊'],['燈塔','通訊塔']]
const endAt=[20,25,30,35,39,45,51,56,63,68,74,79,85,91,95,99],plots=Array.from({length:18})
let pendingIsland,dispose3=()=>{},draw3=()=>{},spin3=()=>{},zoom3=()=>{},selectedPlot=0,plan=0,threePromise,roundQueue=null
async function unpackLib(name,num){
 const parts=await Promise.all(range(0,num).map(async j=>{let r=await fetch(name+j+'.bin');if(!r.ok)throw Error('元件讀取失敗');return r.arrayBuffer()}))
 return new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream('gzip'))).blob().then(b=>URL.createObjectURL(new Blob([b],{type:'text/javascript'})))
}
function load3(){return threePromise??=unpackLib('tri',1).then(x=>import(x))}
function readyState(){
 state.houses??=[];state.due??={};state.recall??={};state.lock??={};state.mini??=0
}
function free(){return plots.map((_,i)=>i).filter(i=>!state.houses.some(h=>h.plot===i))}
function altPlot(){let a=free();selectedPlot=a[(a.indexOf(selectedPlot)+1)%a.length];draw3();updatePlan()}
function updatePlan(){if(!$('#plans'))return;$('#plans').innerHTML=inventory[state.mini].map((label,j)=>'<button class="'+(plan===j?'inverted':'')+'" onclick="plan='+j+';updatePlan();draw3()">'+(plan===j?'✓ ':'')+label+'</button>').join('');$('#pnum').textContent=ports[selectedPlot]}
function buildPanel(preview=false){if(sitting())return
 readyState();dispose3();let n=state.mini;plan=0;selectedPlot=free().includes(5)?5:free()[0]
 let label=preview?'我的島嶼':('建設任務 '+(n+1)+' / '+endAt.length)
 let scoreline=preview?'拖動旋轉，查看你的建築。':'第 '+((endAt[n-1]??-1)+2)+'～'+(endAt[n]+1)+' 題已鎖定，答對 '+range((endAt[n-1]??-1)+1,endAt[n]+1).filter(correct).length+' 題。'
 let html=`<section class="card construction"><div class="bar"><b>${label}</b><span class="spacer"></span><span class="sub">${scoreline}</span></div><div id="gl" class="sea">${bayMarkup('<span class="tag">CORAL BAY　·　'+n+' / 16</span>')}</div><div class="controls center"><button onclick="spin3(-.48)">↶ 左轉</button><button onclick="spin3(.48)">右轉 ↷</button><span class="spacer"></span>${preview?'':'<button onclick="pickSite()">島上選址</button><button onclick="focusLot()">近看建築</button>'}</div>${preview?race(cuts[state.level]):'<div class="builder"><div class="row" id="plans"></div><div class="row"><button onclick="altPlot()"><span id="pnum"></span> · 換位置</button><button class="main" onclick="celebrate()">確定建造 →</button></div></div>'}</section>`
 if(preview){popup(html);pop.onclose=()=>{dispose3();pop.onclose=null}}else{view(html);updatePlan()}
 let target=$('#gl')
 launch3(target,preview).catch(e=>{console.error(e);bayFail(target)})
}
let bayTour=()=>{}
const ports=['星砂灘','海風丘','椰林灣','溪畔坡','月牙岬','船長碼頭','西山坡','晨光嶺','貝殼灣','西港','雲杉坡','東港','礁石岸','瀑布旁','潮汐灘','雲頂','燈塔路','風車坡']
let bayData,focusLot=()=>{},resetBay=()=>{},pickSite=()=>{},celebrate=()=>built()
function bayMarkup(extra=''){
 return '<div class="poster"></div><span class="float">正在靠岸…</span>'+extra+'<div class="tour"><button onclick="bayTour(0)">港口市集</button><button onclick="bayTour(1)">小羊花田</button><button onclick="bayTour(2)">瀑布山城</button></div><div class="lens"><button aria-label="放大" onclick="zoom3(.76)">＋</button><button aria-label="縮小" onclick="zoom3(1.31)">－</button><button class="reset" onclick="resetBay()">全島</button></div>'
}
function bayFail(t){
 if(!t.isConnected)return
 t.querySelector('.float').textContent='模型未載入，請重整頁面'
}
async function getBay(){
 let buffers=await Promise.all([0,1,2,3,4].map(async n=>{let r=await fetch('route'+n+'.bin');if(!r.ok)throw Error('island');return r.arrayBuffer()}))
 let a=await new Response(new Blob(buffers).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),v=new DataView(a),i=v.getUint32(0,true)+4,m=JSON.parse(new TextDecoder().decode(new Uint8Array(a,4,i-4)))
 let lib={}
 for(let [name,n,f] of m.meshes){
  let pos=new Float32Array(3*n),colors=new Uint8Array(3*n),index=new Uint16Array(3*f)
  for(let j=0;j<3*n;j+=3,i+=9)for(let k=0;k<3;k++){pos[j+k]=v.getInt16(i+2*k,true)/256;colors[j+k]=v.getUint8(i+k+6)}
  for(let j=0;j<f*3;j++,i+=2)index[j]=v.getUint16(i,true)
  lib[name]={pos,colors,index}
 }
 return {lib,road:m.road,lots:m.lots,nodes:m.nodes}
}
async function launch3(target,preview,hero=false){
 const [T,data]=await Promise.all([load3(),bayData??=getBay()])
 if(!target.isConnected||target.closest('dialog:not([open])'))return
 dispose3()
 let active=true,renderer
 try{let canvas=document.createElement('canvas'),context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});if(!context)throw Error('cpu');renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})}catch{renderer=canvasRenderer(T)}
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-15,15,10,-10,.1,240),geo={},mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),cv=renderer.domElement
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.65))
 const dock=new T.Group(),town=new T.Group(),flow=new T.Group()
 scene.add(dock,town,flow);flow.userData.moving=true
 const {lib,nodes,lots}=data,ani=[]
 function model(name,x,y,z,r=0,s=1,parent=dock){
  if(!geo[name]){
   let g=new T.BufferGeometry(),{pos,colors,index}=lib[name]
   let linear=new Float32Array(colors.length)
   for(let i=0;i<colors.length;i++)linear[i]=Math.pow((colors[i]/255+.055)/1.055,2.4)
   g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(linear,3));g.setIndex(new T.BufferAttribute(index,1));g.userData.rgb=colors;geo[name]=g
  }
  let ob=new T.Mesh(geo[name],mat)
  ob.position.set(x,z,-y);ob.scale.setScalar(s);ob.rotation.y=r
  if(['Sail','Gull','Mist','Pearl','Surf','Trawler','Woolly','Skipper','Terrapin','Puff','Breakers','Foam','Fronds','Rotor'].includes(name)&&parent===dock){parent=flow;ani.push({name,ob,x,y,z,r})}
  ob.name=name;parent.add(ob);return ob
 }
 nodes.forEach(q=>model(...q))
 let walker=new T.Group(),feet=[],arms=[],reflections=[]
 flow.add(walker)
 model('Courier',0,0,0,0,1,walker)
 for(let side of [-1,1]){
  feet.push(model('Boot',.099*side,0,.283,0,1,walker))
  arms.push(model('Sleeve',.201*side,0,.552,0,1,walker))
 }
 // Postal path in Blender coordinates. One stride is driven by metres travelled.
 const road=data.road.map(([x,y,z])=>new T.Vector3(x,z,-y)),dist=[0]
 for(let j=1;j<road.length;j++)dist.push(dist[j-1]+road[j].distanceTo(road[j-1]))
 const end=dist.at(-1),shadow=model('StepShadow',0,0,0,0,1,flow),direct=params().has('courier')&&(!role||role==='demo')
 const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x))
 function sample(d){
  let lo=0,hi=road.length-1
  while(hi-lo>1){let m=(hi+lo)>>1;if(dist[m]>d)hi=m;else lo=m}
  return road[lo].clone().lerp(road[hi],clamp((d-dist[lo])/(dist[hi]-dist[lo])))
 }
 let along=dist[direct?103:122],dir=1,rest=0,pace=.648,metres=0,prevTime,heading=Math.PI/2
 let following=false,talking=false,greet=0
 const finder=document.createElement('button'),hi=document.createElement('button'),chat=document.createElement('div'),greeting=document.createElement('button')
 finder.className='findPost';finder.textContent='✉　找送貨員'
 hi.className='askPost';hi.textContent='聊聊';hi.setAttribute('aria-label','和送貨員聊天')
 chat.className='postTalk';chat.setAttribute('role','group');chat.setAttribute('aria-label','送貨員對話')
 greeting.className='postHello'
 chat.hidden=hi.hidden=greeting.hidden=true;target.append(finder,hi,chat,greeting)
 const zone=()=>along<dist[53]?0:along<dist[150]?1:along<dist[204]?2:3
 const placeNames=['小羊花田','瀑布紅橋','海灣棧道','港口市集']
 function say(kind){
  const z=zone(),i=state?.mini??0
  const lines=[
   ['嗨！你有看到紅圍巾小羊嗎？我剛把明信片送進紅信箱。','沿花田旁的小路上坡，往右過紅橋，就能下山到市集。','小羊要我幫牠找向日葵。你看，花田就在牠旁邊！'],
   ['嗨！站在橋中間，剛好可以看到兩層瀑布。','過橋往西是小羊花田，往東走木棧道就到漁港。','風車轉起來了！從瀑布山城看過去，還能看到山頂的風車。'],
   ['小心腳下！這條木棧道連著紅橋和漁港。','下坡走到盡頭是海港，上坡過紅橋就能去花田。','船靠岸了！攤主正等我去拿今天的包裹。'],
   ['嗨！我來找戴草帽的攤主。你想先逛哪個攤位？','從攤主旁沿著木棧道上坡，過紅橋再左轉，就能找到小羊。','今天漁船帶回新鮮的魚，隔壁還有剛出爐的麵包！']
  ]
  const mission=!state?'自己玩就能跟電腦比賽。完成一小回，就可以選位置蓋房子。':i>=16?'你的 16 次建設都完成了！可以回去看成績或重練錯題。':state.mode==='build'?'第 '+(i+1)+' 次建設可以選「'+inventory[i].join('」或「')+'」。按「島上選址」看看空地吧！':'你已經蓋好 '+i+' 座建築。下一次能選「'+inventory[i].join('」或「')+'」。'
  chat.innerHTML='<div><b>送貨員　·　'+placeNames[z]+'</b><button aria-label="關閉對話" data-reply="close">×</button></div><p aria-live="polite">'+(kind===3?mission:lines[z][kind])+'</p><div>'+['問路','聽消息','我的任務'].map((x,j)=>'<button data-reply="'+(j+1)+'" aria-pressed="'+(j+1===kind)+'">'+x+'</button>').join('')+'</div>'
 }
 function closeChat(){
  if(!talking)return
  talking=false;chat.hidden=true;target.classList.remove('speaking');greet=0;pace=0
 }
 function release(){
  closeChat();following=false;target.classList.remove('following');finder.textContent='✉　找送貨員'
 }
 function findPost(){
  if(locked||markers)return
  following=true;target.classList.add('following');finder.textContent='↶　回全島'
  tourMode=3;focusId=null
  target.querySelectorAll('.tour button').forEach(b=>b.setAttribute('aria-pressed','false'))
  fly(walker.position.clone().add(new T.Vector3(0,.43,0)),.185,.069,.396,530)
 }
 function askPost(){
  if(locked||markers||talking)return
  if(!following)findPost()
  talking=true;greet=0;chat.hidden=false;target.classList.add('speaking');say(0)
  hi.hidden=true;greeting.hidden=true
  if(calm){heading=angle;walker.rotation.y=heading;render()}
 }
 hi.onclick=askPost;finder.onclick=()=>following?resetBay():findPost()
 chat.onclick=e=>{let reply=e.target.dataset.reply;if(reply==='close')closeChat();else if(reply)say(+reply)}
 target.addEventListener('keydown',e=>{if(e.key==='Escape'&&talking){e.preventDefault();e.stopPropagation();closeChat()}})
 function placePost(){
  const hide=locked||markers||!active||hero&&!target.closest('.port')
  finder.hidden=!!hide||talking
  if(hide||talking){hi.hidden=greeting.hidden=true;return}
  const head=walker.position.clone();head.y+=.875;head.project(cam)
  const x=(head.x+1)*w/2,y=(1-head.y)*h/2
  const canSee=x>27&&x<w-27&&y>36&&y<h-45
  const meet=rest>1.1&&rest<5.1
  greeting.hidden=!canSee||!meet||zoom>.52
  hi.hidden=!canSee||(!following&&zoom>.61&&(!target.closest('.port')||x<140))||!greeting.hidden
  if(!greeting.hidden||!hi.hidden){
   const b=greeting.hidden?hi:greeting
   b.style.left=x+'px';b.style.top=y+'px'
   if(!greeting.hidden)b.textContent=dir===1?'嗨，船長！':'信送到了！'
  }
 }
 greeting.onclick=askPost
 function walk(t){
  let dt=prevTime==null?0:clamp(t-prevTime,0,.225);prevTime=t
  if(talking)greet+=dt
  else if(rest>0){
   rest=Math.max(0,rest-dt)
   if(!rest)dir=-dir
  }else{
   let left=dir===1?end-along:along
   pace=Math.min(.655,pace+dt*1.44,Math.sqrt(2.16*left))
   let step=Math.min(left,dt*pace)
   along+=dir*step;metres+=step
   if(left-step<.002){along=dir===1?end:0;pace=0;rest=dir===1?6.2:5.8}
  }
  const ground=sample(along),aim=dir*(rest&&rest<.92?-1:1)
  let delta=sample(along+aim*.106).sub(sample(along-aim*.106))
  let yaw=Math.atan2(delta.x,delta.z)
  if(rest>.92)yaw=dir===1?-.79:-.24
  if(talking)yaw=angle
  let diff=Math.atan2(Math.sin(yaw-heading),Math.cos(yaw-heading))
  heading+=clamp(diff,-dt*4.2,dt*4.2)
  const scale=.681,phase=metres/.428*2*Math.PI,strength=talking?1-smooth(greet/.21):smooth(pace/.53)
  const saluting=talking?greet:rest>0?(dir===1?6.2:5.8)-rest:0
  let wave=smooth((saluting-.53)/.37)*(1-smooth((saluting-2.12)/.38))
  let bounce=.014*strength*Math.cos(2*phase)+.005*(1-strength)*Math.sin(t*3.2)
  walker.scale.setScalar(scale);walker.position.copy(ground);walker.position.y+=.022+bounce
  walker.rotation.y=heading;walker.rotation.z=.04*strength*Math.sin(phase)
  shadow.position.copy(ground);shadow.position.y+=.012
  for(let j=0;j<2;j++){
   // Stance slides backward in local space at exactly the speed of the hips.
   let u=((metres/.428+j*.5+.25)%1),p=clamp(2*u-1)
   let reach=(u<.5?.107-.428*u:-.107+.214*smooth(p))*strength
   let lift=Math.sin(Math.PI*p)*.081*strength
   const pitch=-Math.asin(clamp(reach/(scale*.217),-.83,.83))
   feet[j].rotation.x=pitch
   feet[j].position.y=.281+(sample(along+dir*reach).y-ground.y+lift-bounce)/scale-.217*(1-Math.cos(pitch))
   arms[j].rotation.x=-.71*pitch-.26*wave
   arms[j].rotation.z=j?wave*(2.23+.322*Math.sin(12*t))+.12:-.12
  }
 }
 walk(0);prevTime=null
 let settled=hero&&!state?10:state?.houses?.length||0
 if(settled>=2)model('LanternArch',-3.15,-1.14,1.061,.3,.81)
 if(settled>=4)model('Terrapin',-8.92,-5.79,.087,.696,.948)
 if(settled>=6)model('Woolly',5.45,-1.68,1.391,-.194,.771)
 if(settled>=8)model('Trawler',-9.42,-6.391,.026,.251,.828)
 if(settled>=10)model('LanternArch',5.117,-1.84,1.28,.123,.807)
 if(settled>=12)model('Sail',8.4,-7.36,.014,.65,.921)
 if(settled>=14)model('Skipper',-1.231,-4.196,.477,.11,.637)
 if(settled>=16)model('Gull',-5,3.5,7.17,.22,1.24)
 
 for(let {name,ob} of ani)if(name==="Trawler"){let water=model("Below",ob.position.x,-ob.position.z,.003,ob.rotation.y,ob.scale.x,flow);reflections.push([ob,water])}
 let lastSail=-1,lastWidth,lastHeight,angle=.016,elev=.564,zoom=1,look=new T.Vector3(0,2.64,0),w,h,tween,lastFrame=-1,raf,choice,markers=false,locked=false,posted=0,dirty=true,rotors=[],pins=[]
 let tourMode=-1;const calm=matchMedia('(prefers-reduced-motion: reduce)').matches
 cv.setAttribute('aria-label','珊瑚灣立體島嶼，可拖曳旋轉、雙指縮放');target.prepend(cv)
 function point(i,d=0){
  let [x,y,z]=lots[i],v=new T.Vector3(x,z+d,-y).project(cam)
  return [(v.x+1)*w/2,(1-v.y)*h/2]
 }
 if(!preview)for(let i of free()){
  let b=document.createElement('button');b.className='pin';b.setAttribute('aria-label','選址 '+ports[i])
  b.onclick=()=>{if(locked)return;selectedPlot=i;markers=false;updatePlan();draw3();focusLot()}
  pins.push([b,i]);target.append(b)
 }
 function align(){
  for(let [b,i] of pins){
   let sel=i===selectedPlot
   b.hidden=locked||tourMode>=0||zoom<.58&&!markers||(!sel&&!markers)
   if(b.hidden)continue
   let [x,y]=point(i,markers ? .18 : choice?.userData.tall||1.8);y=Math.max(22,y-8)
   b.style.left=x+'px';b.style.top=y+'px';b.classList.toggle('selected',sel)
   b.textContent=sel?(markers?'✓':'▼'):'＋'
  }
 }
 const inst=[]
 if(!renderer.cpu){
  let sets={}
  for(let o of dock.children)if(/^(Bed|Crown|Breakers|Pine|Reef|Star|Staghorn|Flowers|Terrace)/.test(o.name))(sets[o.name]??=[]).push(o)
  for(let arr of Object.values(sets)){
   if(arr.length<2)continue
   let batch=new T.InstancedMesh(arr[0].geometry,mat,arr.length)
   arr.forEach((o,j)=>{o.updateMatrix();batch.setMatrixAt(j,o.matrix);dock.remove(o)})
   dock.add(batch);inst.push(batch)
  }
 }
 const frontStalls=dock.children.filter(o=>['Shop0','Shop1','Shop2','Inn','Horloge','BerryHouse','LanternArch','Picnic'].includes(o.name))
 const flags=dock.children.find(o=>o.name==='Bunting')
 let focusId=null
 const foliage=[...dock.children,...flow.children].filter(b=>/^(Tree|Palm|Fronds|Bush|Peach)/.test(b.name))
 function clearSight(){
  let focused=choice||town.children.find(b=>b.userData.plot===focusId)
  const heavy=tourMode<0&&zoom<.58&&focused
  if(flags)flags.visible=!(heavy&&[5,14,1].includes(focused.userData.plot))
  for(let stall of frontStalls)stall.visible=true
  if(heavy){
   let v=focused.position.clone().add(new T.Vector3(0,.75,0)).project(cam)
   for(let stall of frontStalls){
    if(focused.userData.plot===12&&stall.name==='Inn'||(focused.userData.plot===15||focused.userData.plot===7)&&stall.name==='Horloge'){stall.visible=false;continue}
    let a=stall.position.clone().add(new T.Vector3(0,1.25,0)).project(cam)
    if(a.z<v.z&&Math.hypot((a.x-v.x)*cam.right,(a.y-v.y)*cam.top)<1.64)stall.visible=false
   }
  }
  for(let o of ani)if(o.name==='Puff')o.ob.visible=!heavy&&tourMode!==1
  const sites=(heavy?[focused]:town.children).map(b=>b.position.clone().add(new T.Vector3(0,.79,0)).project(cam))
  for(let tree of foliage){
   let p=tree.position.clone();if(tree.name.startsWith('Tree'))p.y+=tree.scale.x*1.34
   if(tree.name==='Palm')p.y+=tree.scale.x*1.58
   p.project(cam)
   if(tourMode===1&&tree.position.x<-3&&tree.position.x>-7.3&&tree.position.z>3.24){tree.visible=false;continue}
   tree.visible=!sites.some(b=>p.z<b.z&&Math.hypot((p.x-b.x)*cam.right,(p.y-b.y)*cam.top)<(heavy?1.58:(tree.name==='Fronds'||tree.name==='Palm'?1.19:.85)))
  }
  for(let b of town.children)b.visible=tourMode!==1||b.userData.plot!==0
  if(heavy){
   let a=sites[0]
   for(let b of town.children)if(b!==focused){
    let p=b.position.clone().add(new T.Vector3(0,b.userData.tall*.66,0)).project(cam)
    if(p.z<a.z&&Math.hypot((p.x-a.x)*cam.right,(p.y-a.y)*cam.top)<1.55)b.visible=false
   }
  }
  if(following){
   if(flags)flags.visible=false
   for(const b of [...frontStalls,...foliage,...town.children]){
    const a=b.position.clone().sub(walker.position)
    const fwd=a.z*Math.cos(angle)+a.x*Math.sin(angle),across=Math.abs(a.x*Math.cos(angle)-a.z*Math.sin(angle))
    if(fwd>.15&&across<(town.children.includes(b)?1.18:.82)&&a.y+(b.userData.tall||1.88)>fwd*Math.tan(elev))b.visible=false
   }
  }
 }
 function render(){
  if(!active)return
  w=target.clientWidth;h=target.clientHeight;if(!w||!h)return
  let hh=Math.max(8.43,12.74*h/w)*zoom
  cam.left=-hh*w/h;cam.right=-cam.left;cam.top=hh;cam.bottom=-hh;cam.updateProjectionMatrix()
  cam.position.set(90*Math.sin(angle)*Math.cos(elev),90*Math.sin(elev),90*Math.cos(angle)*Math.cos(elev)).add(look);cam.lookAt(look);cam.updateMatrixWorld()
  if(w!==lastWidth||h!==lastHeight){renderer.setSize(w,h,false);lastWidth=w;lastHeight=h}dirty=true;clearSight();align();paint()
 }
 function paint(){placePost();renderer.render(scene,cam,dirty);dirty=false}
 function addLot(h,i,sel=false){
  let [x,y,z,r]=lots[h.plot],code=i*2+h.plan,unit=new T.Group()
  unit.position.set(x,z,-y);unit.rotation.y=r;unit.userData.full=({3:.817,5:.845,9:.809,13:.83})[h.plot]||.94;unit.scale.setScalar(unit.userData.full);town.add(unit)
  unit.userData.plot=h.plot;let ob=model('Lot'+code,0,0,0,0,1,unit)
  if(code===20||code===11)rotors.push(model('Rotor',0,-.46,1.72,0,code===20?1:.87,unit))
  ob.geometry.computeBoundingBox();unit.userData.tall=ob.geometry.boundingBox.max.y*.94+.2
  if(sel)choice=unit
 }
 draw3=()=>{
  if(!active||locked)return
  town.clear();rotors=[];choice=null
  let builtLots=hero&&!state?[{plot:0,plan:0},{plot:10,plan:0},{plot:9,plan:0},{plot:4,plan:1},{plot:3,plan:0},{plot:7,plan:1},{plot:5,plan:1},{plot:12,plan:0},{plot:8,plan:0},{plot:1,plan:1}]:(state?.houses||[])
  builtLots.forEach((b,i)=>addLot(b,i))
  if(!preview)addLot({plot:selectedPlot,plan},state.mini,true)
  if(!preview&&(zoom<.6||tourMode>=0)&&!markers)focusLot()
  render()
 }
 bayTour=i=>{
  if(locked)return
  release();markers=false;tourMode=i
  let [x,y,z,d,a,e]=[[.83,1.19,4.03,.337,-.18,.418],[-5.54,1.52,2.76,.19,-.048,.454],[-2.39,4.932,-3.548,.537,.135,.462]][i]
  fly(new T.Vector3(x,y,z),i===0&&w<h*1.3 ? .383 : d,a,e,752)
 }
 function fly(position,z,a,e,d=540){
  tween={t:performance.now(),from:look.clone(),position,z,a,e,zoom,angle,elev,d:calm?1:d}
 }
 function focus(i,z=.23,d=570){
  release();focusId=i;tourMode=-1;let [x,y,h,r]=lots[i],size=choice?.userData.tall||town.children.find(b=>b.userData.plot===i)?.userData.tall||2;if(size>3)z=Math.max(.36,z);fly(new T.Vector3(x,h+Math.min(2.05,size*.44),-y),z,r-.16,.48,d)
 }
 focusLot=()=>{if(!locked&&!preview){markers=false;focus(selectedPlot)}}
 resetBay=()=>{if(!locked){release();target.querySelectorAll(".tour button").forEach(b=>b.setAttribute("aria-pressed",String(b.classList.contains("reset"))));tourMode=-1;markers=false;fly(new T.Vector3(0,2.64,0),1,.016,.564)}}
 pickSite=()=>{if(locked)return;release();tourMode=-1;markers=!markers;if(markers)fly(new T.Vector3(0,2.2,0),1.14,.025,.975);else resetBay();align()}
 zoom3=f=>{if(locked)return;tween=null;zoom=Math.max(.19,Math.min(1.45,zoom*f));render()}
 spin3=k=>{if(!locked){tween=null;angle+=k;render()}}
 celebrate=()=>{
  if(!choice||locked)return
  release();locked=true;markers=false;posted=performance.now();focus(selectedPlot,.243,670);align()
  target.closest('section').querySelectorAll('button').forEach(b=>b.disabled=true)
  let badge=document.createElement('div');badge.className='builtNote';badge.textContent='✦　'+ports[selectedPlot]+' · '+inventory[state.mini][plan]+' 落成！';target.append(badge)
  if(!calm)for(let j=0;j<36;j++){
   let b=document.createElement('i');b.className='glint';b.textContent='✦';b.style.cssText='--x:'+Math.cos(j*2.4)*(90+38*(j%5))+'px;--y:'+Math.sin(j*2.4)*(76+32*(j%4))+'px;animation-delay:'+(680+10*j)+'ms';target.append(b)
  }
  setTimeout(()=>{if(active&&state.mode==='build')built()},calm?860:2400)
 }
 function tick(now){
  if(!active)return
  raf=requestAnimationFrame(tick)
  if(document.hidden||pop.open&&!pop.contains(target)||now-lastFrame<(tween||locked?(renderer.cpu?48:28):(renderer.cpu?125:40)))return
  lastFrame=now;let t=now*.001
  if(calm&&!tween&&!locked&&!following)return
  if(!calm)walk(t)
  if(!calm)for(let {name,ob,x,y,z,r} of ani){
   let s=Math.sin(t*1.85+x)
   if(name==='Woolly'){ob.rotation.y=r+.36*Math.sin(t*1.83+x);ob.position.y=z+.126*Math.max(0,Math.sin(t*2.81+x));ob.position.x=x+.124*Math.sin(t*1.21+x)}
   if(name==='Skipper'){
    const local=x>0&&x<.5, receiving=local?smooth((along-end+1.6)/1.37):0
    ob.rotation.y=r+Math.sin(t*1.48)*.314+receiving*2.24;ob.rotation.z=.065*s
    ob.position.x=local?-.227+.042*Math.sin(t*.86):x+.078*Math.sin(t*.86)
   }
   if(name==='Terrapin'){ob.rotation.y=r+.344*s;ob.position.x=x+.205*Math.cos(t*.945);ob.position.y=z+.033*s}
   if(name==='Puff'){let phase=(t*.52+z*1.451)%1;ob.position.y=2.12+phase*1.083;ob.position.x=x+phase*.29;ob.scale.setScalar(.85*Math.sin(phase*3.14))}
   if(name==='Pearl'){let a=(t*2.55+z)%1.626;ob.position.y=6.611-a;ob.position.z=-3.625+a*.108}
   if(name==='Surf'){ob.position.z=-y+.133*s;ob.scale.x=1+.41*s;ob.scale.y=1+.61*s}
   if(name==='Breakers'){ob.position.y=z+.035*s;ob.position.z=-y+.093*s;ob.scale.y=.814+s*.746}
   if(name==='Trawler'){ob.rotation.y=r+.133*Math.sin(.47*t);ob.position.x=x+(x>0?1.08:0)+.432*Math.sin(t*.503);ob.rotation.z=.081*s;ob.position.y=z+.052*s}
   if(name==='Sail'){ob.position.y=z+.048*s+.045;ob.rotation.z=.067*s;ob.rotation.x=.06*Math.cos(t*1.67+y)}
   if(name==='Fronds'){ob.rotation.z=.076*s;ob.rotation.x=.084*Math.cos(t*1.6+x)}
   if(name==='Mist'){ob.position.y=z+.095*s;ob.rotation.y=.4*Math.sin(t*4+x);ob.scale.setScalar(.78+.18*s)}
   if(name==='Gull'){ob.position.x=x+1.15*Math.cos(t*.5);ob.position.y=z+.19*Math.sin(t*2+x);ob.rotation.z=.24*s}
   if(name==='Foam'){let a=(t*2.82+z*1.27)%2.39;ob.position.y=4.37-a;ob.position.z=-1.697+a*.095}
   if(name==='Rotor')ob.rotation.z=-t*1.13
  }
  if(!calm)for(let r of rotors)r.rotation.z=-t*1.25
  if(!calm&&rotors.length){if(!renderer.cpu||Math.floor(t*3)!==lastSail){dirty=true;lastSail=Math.floor(t*3)}}
  for(let [o,r] of reflections){r.position.x=o.position.x+.026;r.rotation.y=o.rotation.y}
  if(posted&&!calm){
   let a=Math.min(1,Math.max(0,(now-posted-365)/790)),scale=1-Math.exp(-5.6*a)*Math.cos(11*a)
   choice.scale.set(.75+.25*scale,Math.max(.02,scale),.75+.25*scale).multiplyScalar(choice.userData.full);dirty=true
  }
  if(tween){
   let k=tween,u=Math.min(1,Math.max(0,(now-k.t)/k.d)),p=u*u*(3-2*u)
   angle=k.angle+(k.a-k.angle)*p;elev=k.elev+(k.e-k.elev)*p;zoom=k.zoom+(k.z-k.zoom)*p;look.lerpVectors(k.from,k.position,p);if(u>=1)tween=null
   render()
  }else if(following){
   const lift=talking?Math.min(1.21,(chat.offsetHeight+16)*cam.top/h):0
   let dest=walker.position.clone().add(new T.Vector3(0,.43-lift,0))
   if(look.distanceToSquared(dest)>.0003){look.lerp(dest,.74);render()}else paint()
  }else paint()
 }
 let fingers=new Map(),gap=0,down=null
 let waitingFrame=false
 function dragFrame(){
  if(!waitingFrame){waitingFrame=true;requestAnimationFrame(()=>{waitingFrame=false;render()})}
 }
 cv.onpointerdown=e=>{if(locked||talking)return;tween=null;cv.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);down=fingers.size===1?[e.clientX,e.clientY]:null}
 cv.onpointermove=e=>{
  let q=fingers.get(e.pointerId);if(!q||locked)return
  let dx=e.clientX-q[0],dy=e.clientY-q[1];fingers.set(e.pointerId,[e.clientX,e.clientY])
  if(fingers.size>1){let [a,b]=Array.from(fingers.values()),d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(gap&&d)zoom3(gap/d);gap=d}
  else{if(zoom<.66&&!choice&&tourMode<0){let scale=2*cam.top/h;look.x-=dx*scale*Math.cos(angle)+dy*scale*Math.sin(angle);look.z+=dx*scale*Math.sin(angle)-dy*scale*Math.cos(angle);look.x=Math.max(-11,Math.min(11,look.x));look.z=Math.max(-8,Math.min(8,look.z));render();return}angle-=dx*.009;elev=Math.max(.24,Math.min(1.4,elev+dy*.006));dragFrame()}
 }
 cv.onpointercancel=cv.onpointerup=e=>{
  fingers.delete(e.pointerId);gap=0
  if(down&&!locked&&e.type==='pointerup'&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<7){
   let b=cv.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top
   let p=walker.position.clone();p.y+=.43;p.project(cam)
   if(!markers&&!finder.hidden&&Math.abs(x-(p.x+1)*w/2)<Math.max(19,.16*h/cam.top)&&Math.abs(y-(1-p.y)*h/2)<Math.max(19,.23*h/cam.top)){askPost();down=null;return}
   if(following){down=null;return}
   let candidates=preview?(state?.houses||[]).map(h=>h.plot):free()
   let closest=candidates.map(i=>{let [a,b]=point(i,.39);return [Math.hypot(x-a,y-b),i]}).sort((a,b)=>a[0]-b[0])[0]
   if(closest&&closest[0]<Math.max(26,w/(23*zoom))){if(!preview){selectedPlot=closest[1];markers=false;updatePlan();draw3()}focus(closest[1])}
  }down=null
 }
 cv.onwheel=e=>{e.preventDefault();zoom3(Math.exp(e.deltaY*.001))};cv.addEventListener('webglcontextlost',e=>{if(active){e.preventDefault();dispose3();target.classList.remove('sailing');bayFail(target)}})
 const obs=new ResizeObserver(render);obs.observe(target)
 dispose3=()=>{
  active=false;cancelAnimationFrame(raf);obs.disconnect()
  inst.forEach(b=>b.dispose());Object.values(geo).forEach(g=>g.dispose());mat.dispose();renderer.dispose();renderer.forceContextLoss();cv.remove()
  bayTour=draw3=spin3=zoom3=focusLot=resetBay=pickSite=dispose3=()=>{};celebrate=()=>built()
 }
 draw3();target.classList.add('sailing');if(direct)findPost()
 if(role==='demo'&&!preview){if(params().has('harbor'))bayTour(0);if(params().has('meadow'))bayTour(1);if(params().has('falls'))bayTour(2)}
 if(!preview&&role==='demo'&&params().has('shop')){plan=1;updatePlan();draw3();focusLot()}
 raf=requestAnimationFrame(tick)
}
function nextBuild(to){if(sitting())return false
 readyState()
 if(state.mini>=endAt.length||endAt[state.mini]>to)return false
 let first=(endAt[state.mini-1]??-1)+1,through=endAt[state.mini],seq=range(first,through+1)
 let hole=seq.find(i=>!answered(i))
 if(hole!=null&&!(formal()&&to===63&&state.exam.phase===2)){jump(hole);popup('這一小回還有題目未作答。完成第 '+(first+1)+'～'+(through+1)+' 題就可以選建築。');return true}
 if(state.mode!=='build'){
 state.mode='build';state.to=to
 for(let i of seq){state.lock[i]=true;if(!correct(i))state.due[i]=state.mini+2}
 }
 pop.close();stopAudio();save();buildPanel();return true
}
function built(){
 if(state.mode!=='build')return
 dispose3();state.houses.push({plot:selectedPlot,plan});state.mini++
 let due=Object.keys(state.due).map(Number).filter(i=>state.due[i]<=state.mini-1)
 state.queue=due.filter(i=>i>=21).slice(0,2)
 if(state.queue.length){state.mode='recall';save();drill()}else afterBuild()
}
function drill(){
 let i=state.queue[0],q=Q[i],checked=state.checked!=null
 const show=checked&&!examActive()
 view('<div class="bar"><b>潮汐回顧　/　第 '+(i+1)+' 題</b><span class="chip">隔兩回再試 · 不改初答</span></div><div class="work '+(q.p?'':'single')+'">'+(q.p?'<section class="card reader"><button class="sub" onclick="zoom()">放大圖表</button>'+paper(q.p,i+1)+'</section>':'')+'<section class="card quiz"><div class="eyebrow">'+questionRef(i)+'</div><h3>'+questionText(i)+'</h3>'+q.o.map((s,j)=>'<button class="option '+(show?(j===q.k?'good':j===state.checked?'wrong':''):'')+'" '+(checked?'disabled':'onclick="retry('+j+')"')+'><b>'+A[j]+'</b>'+s+'</button>').join('')+(checked?(show?explain(i):'<p class="sub" role="status">重答已記錄 · 不改初答，考後開放詳解。</p>')+'<button class="main wide" onclick="advanceRetry()">繼續航行</button>':'')+'</section></div>')
 if(q.p)locateSource(i+1)
}
function recordRetry(i,j){readyState();let d=state.recall[i]??={count:0,ok:0};d.count++;d.last=j===Q[i].k;if(d.last){d.ok++;delete state.due[i]}else state.due[i]=state.mini+1;save()}
function retry(j){if(state.mode!=='recall'||state.checked!=null)return;state.checked=j;recordRetry(state.queue[0],j);drill()}
function advanceRetry(){if(state.mode!=='recall'||state.checked==null)return;state.checked=null;state.queue.shift();if(state.queue.length){save();drill()}else afterBuild()}
function afterBuild(){if(formal()&&state.to===63&&state.mini===9){state.mode='reward';save();draw();return}state.mode='quiz';if(nextBuild(state.to))return;let end=cuts[state.level+1]-1
 if(state.to===end&&ids().every(answered)){submitLevel();return}
 state.i=Math.min(end,state.to+1);save();draw()
}
function retryInfo(){readyState();let ids=Object.keys(state.recall).map(Number).filter(i=>i<100&&!correct(i)),fixed=ids.filter(i=>state.recall[i].last).length;return '錯題已重答 '+ids.length+' 題，最近答對 '+fixed+' 題'}
function nextBatch(){
 let wrong=range(0,100).filter(i=>!correct(i)&&!state.recall[i]?.last)
 if(wrong.length)revise(wrong);else popup('已重練的錯題都答對了，可以接著挑戰加練題。')
}

// Orthographic CPU rasterizer for tablets without hardware WebGL.
function canvasRenderer(T){
 const cv=document.createElement('canvas'),ctx=cv.getContext('2d'),vp=new T.Matrix4(),m=new T.Matrix4(),light=new T.Vector3(-.45,.8,.44).normalize()
 let w,h,im,pixels,depth,basePixels,baseDepth
 function size(width,height){
  const factor=Math.min(1.65,Math.sqrt(840000/(width*height)))
  let W=Math.max(1,Math.round(width*factor)),H=Math.max(1,Math.round(height*factor))
  if(W===w&&H===h)return
  cv.width=w=W;cv.height=h=H;im=ctx.createImageData(w,h);pixels=new Uint32Array(im.data.buffer);depth=new Float32Array(w*h)
 }
 function face(ax,ay,az,bx,by,bz,cx,cy,cz,colors,i,j,k){
  let u=bx-ax,v=by-ay,r=cx-ax,t=cy-ay,det=u*t-v*r
  if(Math.abs(det)<.06||Math.max(ax,bx,cx)<0||Math.min(ax,bx,cx)>w||Math.max(ay,by,cy)<0||Math.min(ay,by,cy)>h)return
  let x0=Math.max(0,Math.floor(Math.min(ax,bx,cx))),x1=Math.min(w-1,Math.ceil(Math.max(ax,bx,cx))),y0=Math.max(0,Math.floor(Math.min(ay,by,cy))),y1=Math.min(h-1,Math.ceil(Math.max(ay,by,cy)))
  if(x0>x1||y0>y1)return;let a=t/det,b=-r/det,c=-v/det,d=u/det,bz0=bz-az,cz0=cz-az
  for(let y=y0;y<=y1;y++){
   let p=(x0+.5-ax)*a+(y+.5-ay)*b,q=(x0+.5-ax)*c+(y+.5-ay)*d,at=y*w+x0
   for(let x=x0;x<=x1;x++,p+=a,q+=c,at++){
    if(p<-.0001||q<-.0001||p+q>1.0001)continue
    let z=az+bz0*p+cz0*q
    if(z<depth[at]){depth[at]=z;let a=1-p-q;pixels[at]=0xff000000|((a*colors[i+2]+p*colors[j+2]+q*colors[k+2])<<16)|((a*colors[i+1]+p*colors[j+1]+q*colors[k+1])<<8)|(a*colors[i]+p*colors[j]+q*colors[k])}
   }
  }
 }
 let screen=new Float32Array(4096)
 function draw(scene,cam,dirty){
  if(dirty){pixels.fill(0);depth.fill(2)}else{pixels.set(basePixels);depth.set(baseDepth)};scene.updateMatrixWorld(true);cam.updateMatrixWorld(true);vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  for(let sub of scene.children){
   if(!sub.userData.moving&&!dirty)continue
   if(sub.userData.moving&&dirty){if(basePixels?.length!==pixels.length){basePixels=pixels.slice();baseDepth=depth.slice()}else{basePixels.set(pixels);baseDepth.set(depth)}}
   sub.traverseVisible(o=>{
   if(!o.isMesh)return
   let g=o.geometry,xyz=g.attributes.position.array,idx=g.index?.array,n=idx?.length||xyz.length/3
   if(!g.boundingSphere)g.computeBoundingSphere()
   let rad=g.boundingSphere.radius*o.matrixWorld.getMaxScaleOnAxis()
   if(rad<3.4){let center=g.boundingSphere.center.clone().applyMatrix4(o.matrixWorld).applyMatrix4(vp)
    if(Math.abs(center.x)>1+rad/cam.right||Math.abs(center.y)>1+rad/cam.top)return}
   m.multiplyMatrices(vp,o.matrixWorld);let a=m.elements
   if(screen.length<xyz.length){screen=new Float32Array(xyz.length)}
   for(let i=0;i<xyz.length;i+=3){
    let x=xyz[i],y=xyz[i+1],z=xyz[i+2]
    screen[i]=(x*a[0]+y*a[4]+z*a[8]+a[12]+1)*w*.5;screen[i+1]=(1-x*a[1]-y*a[5]-z*a[9]-a[13])*h*.5;screen[i+2]=x*a[2]+y*a[6]+z*a[10]+a[14]
   }
   for(let j=0;j<n;j+=3){
    let p=idx?3*idx[j]:j*3,q=idx?3*idx[j+1]:p+3,r=idx?3*idx[j+2]:q+3
    face(screen[p],screen[p+1],screen[p+2],screen[q],screen[q+1],screen[q+2],screen[r],screen[r+1],screen[r+2],g.userData.rgb,p,q,r)
   }
  })
  }ctx.putImageData(im,0,0)
 }
 return {domElement:cv,setPixelRatio(){},setSize:size,render:draw,dispose(){pixels=depth=im=null},forceContextLoss(){},cpu:true}
}