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
function buildPanel(preview=false){
 readyState();dispose3();let n=state.mini;plan=0;selectedPlot=free().includes(5)?5:free()[0]
 let label=preview?'我的島嶼':('建設任務 '+(n+1)+' / '+endAt.length)
 let scoreline=preview?'拖動旋轉，查看你的建築。':'第 '+((endAt[n-1]??-1)+2)+'～'+(endAt[n]+1)+' 題已鎖定，答對 '+range((endAt[n-1]??-1)+1,endAt[n]+1).filter(correct).length+' 題。'
 let html=`<section class="card construction"><div class="bar"><b>${label}</b><span class="spacer"></span><span class="sub">${scoreline}</span></div><div id="gl" class="sea">${bayMarkup('<span class="tag">CORAL BAY　·　'+n+' / 16</span>')}</div><div class="controls center"><button onclick="spin3(-.48)">↶ 左轉</button><button onclick="spin3(.48)">右轉 ↷</button><span class="spacer"></span>${preview?'':'<button onclick="pickSite()">島上選址</button><button onclick="focusLot()">近看建築</button>'}</div>${preview?race(cuts[state.level]):'<div class="builder"><div class="row" id="plans"></div><div class="row"><button onclick="altPlot()"><span id="pnum"></span> · 換位置</button><button class="main" onclick="celebrate()">確定建造 →</button></div></div>'}</section>`
 if(preview){popup(html);pop.onclose=()=>{dispose3();pop.onclose=null}}else{view(html);updatePlan()}
 let target=$('#gl')
 launch3(target,preview).catch(e=>{console.error(e);bayFail(target)})
}
const ports=['星砂灘','海風丘','椰林灣','溪畔坡','月牙岬','船長碼頭','西山坡','晨光嶺','貝殼灣','西港','雲杉坡','東港','礁石岸','瀑布旁','潮汐灘','雲頂','燈塔路','風車坡']
let bayData,focusLot=()=>{},resetBay=()=>{},pickSite=()=>{},celebrate=()=>built()
function bayMarkup(extra=''){
 return '<div class="poster"></div><span class="float">正在靠岸…</span>'+extra+'<div class="lens"><button aria-label="放大" onclick="zoom3(.76)">＋</button><button aria-label="縮小" onclick="zoom3(1.31)">－</button><button class="reset" onclick="resetBay()">全島</button></div>'
}
function bayFail(t){
 if(!t.isConnected)return
 t.querySelector('.float').textContent='模型未載入，請重整頁面'
}
async function getBay(){
 let buffers=await Promise.all([0,1,2].map(async n=>{let r=await fetch('cove'+n+'.bin');if(!r.ok)throw Error('island');return r.arrayBuffer()}))
 let a=await new Response(new Blob(buffers).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),v=new DataView(a),i=v.getUint32(0,true)+4,m=JSON.parse(new TextDecoder().decode(new Uint8Array(a,4,i-4)))
 let lib={}
 for(let [name,n,f] of m.meshes){
  let pos=new Float32Array(3*n),colors=new Uint8Array(3*n),index=new Uint16Array(3*f)
  for(let j=0;j<3*n;j+=3,i+=9)for(let k=0;k<3;k++){pos[j+k]=v.getInt16(i+2*k,true)/256;colors[j+k]=v.getUint8(i+k+6)}
  for(let j=0;j<f*3;j++,i+=2)index[j]=v.getUint16(i,true)
  lib[name]={pos,colors,index}
 }
 return {lib,lots:m.lots,nodes:m.nodes}
}
async function launch3(target,preview,hero=false){
 const [T,data]=await Promise.all([load3(),bayData??=getBay()])
 if(!target.isConnected||target.closest('dialog:not([open])'))return
 dispose3()
 let active=true,renderer
 try{let canvas=document.createElement('canvas'),context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});if(!context)throw Error('cpu');renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})}catch{renderer=canvasRenderer(T)}
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-15,15,10,-10,.1,240),geo={},mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),cv=renderer.domElement
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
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
  if(['Sail','Gull','Mist','Foam','Fronds','Rotor'].includes(name)&&parent===dock){parent=flow;ani.push({name,ob,x,y,z,r})}
  ob.name=name;parent.add(ob);return ob
 }
 nodes.forEach(q=>model(...q))
 let lastWidth,lastHeight,angle=.055,elev=.62,zoom=1,look=new T.Vector3(0,2.88,0),w,h,tween,lastFrame=-1,raf,choice,markers=false,locked=false,posted=0,dirty=true,rotors=[],pins=[]
 const calm=matchMedia('(prefers-reduced-motion: reduce)').matches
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
   b.hidden=locked||zoom<.58&&!markers||(!sel&&!markers)
   if(b.hidden)continue
   let [x,y]=point(i,markers?.18:choice?.userData.tall||1.8);y=Math.max(22,y-8)
   b.style.left=x+'px';b.style.top=y+'px';b.classList.toggle('selected',sel)
   b.textContent=sel?(markers?'✓':'▼'):'＋'
  }
 }
 const foliage=[...dock.children,...flow.children].filter(b=>/^(Tree|Palm|Fronds|Bush)/.test(b.name))
 function clearSight(){
  const heavy=zoom<.58&&choice
  const sites=(heavy?[choice]:town.children).map(b=>b.position.clone().add(new T.Vector3(0,.79,0)).project(cam))
  for(let tree of foliage){
   let p=tree.position.clone();if(tree.name.startsWith('Tree'))p.y+=tree.scale.x*1.34
   if(tree.name==='Palm')p.y+=tree.scale.x*1.58
   p.project(cam)
   tree.visible=!sites.some(b=>p.z<b.z&&Math.hypot((p.x-b.x)*cam.right,(p.y-b.y)*cam.top)<(heavy?1.58:(tree.name==='Fronds'||tree.name==='Palm'?1.19:.85)))
  }
  for(let b of town.children)b.visible=true
  if(heavy){
   let a=sites[0]
   for(let b of town.children)if(b!==choice){
    let p=b.position.clone().add(new T.Vector3(0,b.userData.tall*.66,0)).project(cam)
    if(p.z<a.z&&Math.hypot((p.x-a.x)*cam.right,(p.y-a.y)*cam.top)<1.55)b.visible=false
   }
  }
 }
 function render(){
  if(!active)return
  w=target.clientWidth;h=target.clientHeight;if(!w||!h)return
  let hh=Math.max(9.14,13.74*h/w)*zoom
  cam.left=-hh*w/h;cam.right=-cam.left;cam.top=hh;cam.bottom=-hh;cam.updateProjectionMatrix()
  cam.position.set(90*Math.sin(angle)*Math.cos(elev),90*Math.sin(elev),90*Math.cos(angle)*Math.cos(elev)).add(look);cam.lookAt(look);cam.updateMatrixWorld()
  if(w!==lastWidth||h!==lastHeight){renderer.setSize(w,h,false);lastWidth=w;lastHeight=h}dirty=true;clearSight();align();paint()
 }
 function paint(){renderer.render(scene,cam,dirty);dirty=false}
 function addLot(h,i,sel=false){
  let [x,y,z,r]=lots[h.plot],code=i*2+h.plan,unit=new T.Group()
  unit.position.set(x,z,-y);unit.rotation.y=r;unit.scale.setScalar(.94);town.add(unit)
  let ob=model('Lot'+code,0,0,0,0,1,unit)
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
  if(!preview&&zoom<.6&&!markers)focusLot()
  render()
 }
 function fly(position,z,a,e,d=540){
  tween={t:performance.now(),from:look.clone(),position,z,a,e,zoom,angle,elev,d:calm?1:d}
 }
 function focus(i,z=.23,d=570){
  let [x,y,h,r]=lots[i];if((choice?.userData.tall||2)>3)z=Math.max(.36,z);fly(new T.Vector3(x,h+Math.min(2.05,(choice?.userData.tall||2)*.44),-y),z,r-.16,.48,d)
 }
 focusLot=()=>{if(!locked&&!preview){markers=false;focus(selectedPlot)}}
 resetBay=()=>{if(!locked){markers=false;fly(new T.Vector3(0,2.88,0),1,.055,.62)}}
 pickSite=()=>{if(locked)return;markers=!markers;if(markers)fly(new T.Vector3(0,2.2,0),1.14,.025,.975);else resetBay();align()}
 zoom3=f=>{if(locked)return;tween=null;zoom=Math.max(.19,Math.min(1.45,zoom*f));render()}
 spin3=k=>{if(!locked){tween=null;angle+=k;render()}}
 celebrate=()=>{
  if(!choice||locked)return
  locked=true;markers=false;posted=performance.now();focus(selectedPlot,.243,670);align()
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
  if(document.hidden||now-lastFrame<(tween||locked?(renderer.cpu?42:20):(renderer.cpu?115:36)))return
  lastFrame=now;let t=now*.001
  if(calm&&!tween&&!locked)return
  if(!calm)for(let {name,ob,x,y,z,r} of ani){
   let s=Math.sin(t*1.85+x)
   if(name==='Sail'){ob.position.y=z+.048*s+.045;ob.rotation.z=.067*s;ob.rotation.x=.06*Math.cos(t*1.67+y)}
   if(name==='Fronds'){ob.rotation.z=.076*s;ob.rotation.x=.084*Math.cos(t*1.6+x)}
   if(name==='Mist'){ob.position.y=z+.095*s;ob.rotation.y=.4*Math.sin(t*4+x);ob.scale.setScalar(.78+.18*s)}
   if(name==='Gull'){ob.position.x=x+1.15*Math.cos(t*.5);ob.position.y=z+.19*Math.sin(t*2+x);ob.rotation.z=.24*s}
   if(name==='Foam'){let a=(t*2.82+z*1.27)%2.39;ob.position.y=4.37-a;ob.position.z=-1.697+a*.095}
   if(name==='Rotor')ob.rotation.z=-t*1.13
  }
  if(!calm)for(let r of rotors){r.rotation.z=-t*1.25;dirty=true}
  if(posted&&!calm){
   let a=Math.min(1,Math.max(0,(now-posted-365)/790)),scale=1-Math.exp(-5.6*a)*Math.cos(11*a)
   choice.scale.set(.94*(.75+.25*scale),.94*Math.max(.02,scale),.94*(.75+.25*scale));dirty=true
  }
  if(tween){
   let k=tween,u=Math.min(1,Math.max(0,(now-k.t)/k.d)),p=u*u*(3-2*u)
   angle=k.angle+(k.a-k.angle)*p;elev=k.elev+(k.e-k.elev)*p;zoom=k.zoom+(k.z-k.zoom)*p;look.lerpVectors(k.from,k.position,p);if(u>=1)tween=null
   render()
  }else paint()
 }
 let fingers=new Map(),gap=0,down=null
 cv.onpointerdown=e=>{if(locked)return;tween=null;cv.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);down=fingers.size===1?[e.clientX,e.clientY]:null}
 cv.onpointermove=e=>{
  let q=fingers.get(e.pointerId);if(!q||locked)return
  let dx=e.clientX-q[0],dy=e.clientY-q[1];fingers.set(e.pointerId,[e.clientX,e.clientY])
  if(fingers.size>1){let [a,b]=Array.from(fingers.values()),d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(gap&&d)zoom3(gap/d);gap=d}
  else{if(zoom<.66&&!choice){let scale=2*cam.top/h;look.x-=dx*scale*Math.cos(angle)+dy*scale*Math.sin(angle);look.z+=dx*scale*Math.sin(angle)-dy*scale*Math.cos(angle);look.x=Math.max(-11,Math.min(11,look.x));look.z=Math.max(-8,Math.min(8,look.z));render();return}angle-=dx*.009;elev=Math.max(.24,Math.min(1.4,elev+dy*.006));render()}
 }
 cv.onpointercancel=cv.onpointerup=e=>{
  fingers.delete(e.pointerId);gap=0
  if(down&&!locked&&e.type==='pointerup'&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<7){
   let b=cv.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top
   let candidates=preview?(state?.houses||[]).map(h=>h.plot):free()
   let closest=candidates.map(i=>{let [a,b]=point(i,.39);return [Math.hypot(x-a,y-b),i]}).sort((a,b)=>a[0]-b[0])[0]
   if(closest&&closest[0]<Math.max(26,w/(23*zoom))){if(!preview){selectedPlot=closest[1];markers=false;updatePlan();draw3()}focus(closest[1])}
  }down=null
 }
 cv.onwheel=e=>{e.preventDefault();zoom3(Math.exp(e.deltaY*.001))};cv.addEventListener('webglcontextlost',e=>{if(active){e.preventDefault();dispose3();target.classList.remove('sailing');bayFail(target)}})
 const obs=new ResizeObserver(render);obs.observe(target)
 dispose3=()=>{
  active=false;cancelAnimationFrame(raf);obs.disconnect()
  Object.values(geo).forEach(g=>g.dispose());mat.dispose();renderer.dispose();renderer.forceContextLoss();cv.remove()
  draw3=spin3=zoom3=focusLot=resetBay=pickSite=dispose3=()=>{};celebrate=()=>built()
 }
 draw3();target.classList.add('sailing')
 if(!preview&&role==='demo'&&params().has('shop')){plan=1;updatePlan();draw3();focusLot()}
 raf=requestAnimationFrame(tick)
}
function nextBuild(to){
 readyState()
 if(state.mini>=endAt.length||endAt[state.mini]>to)return false
 let first=(endAt[state.mini-1]??-1)+1,through=endAt[state.mini],seq=range(first,through+1)
 let hole=seq.find(i=>!answered(i))
 if(hole!=null){jump(hole);popup('這一小回還有題目未作答。完成第 '+(first+1)+'～'+(through+1)+' 題就可以選建築。');return true}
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
 view('<div class="bar"><b>潮汐回顧　/　第 '+(i+1)+' 題</b><span class="chip">隔兩回再試 · 不改初答</span></div><div class="work '+(q.p?'':'single')+'">'+(q.p?'<section class="card reader">'+paper(q.p)+'</section>':'')+'<section class="card quiz"><h3>'+q.q.replace(' / ','<br>')+'</h3>'+q.o.map((s,j)=>'<button class="option '+(checked?(j===q.k?'good':j===state.checked?'wrong':''):'')+'" '+(checked?'disabled':'onclick="retry('+j+')"')+'><b>'+A[j]+'</b>'+s+'</button>').join('')+(checked?explain(i)+'<button class="main wide" onclick="advanceRetry()">繼續航行</button>':'')+'</section></div>')
}
function recordRetry(i,j){readyState();let d=state.recall[i]??={count:0,ok:0};d.count++;d.last=j===Q[i].k;if(d.last){d.ok++;delete state.due[i]}else state.due[i]=state.mini+1;save()}
function retry(j){state.checked=j;recordRetry(state.queue[0],j);drill()}
function advanceRetry(){state.checked=null;state.queue.shift();if(state.queue.length){save();drill()}else afterBuild()}
function afterBuild(){state.mode='quiz';if(nextBuild(state.to))return;let end=cuts[state.level+1]-1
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
  if(Math.abs(det)<.013)return
  let x0=Math.max(0,Math.floor(Math.min(ax,bx,cx))),x1=Math.min(w-1,Math.ceil(Math.max(ax,bx,cx))),y0=Math.max(0,Math.floor(Math.min(ay,by,cy))),y1=Math.min(h-1,Math.ceil(Math.max(ay,by,cy)))
  let a=t/det,b=-r/det,c=-v/det,d=u/det,bz0=bz-az,cz0=cz-az
  for(let y=y0;y<=y1;y++){
   let p=(x0+.5-ax)*a+(y+.5-ay)*b,q=(x0+.5-ax)*c+(y+.5-ay)*d,at=y*w+x0
   for(let x=x0;x<=x1;x++,p+=a,q+=c,at++){
    if(p<-.0001||q<-.0001||p+q>1.0001)continue
    let z=az+bz0*p+cz0*q
    if(z<depth[at]){depth[at]=z;let a=1-p-q;pixels[at]=0xff000000|((a*colors[i+2]+p*colors[j+2]+q*colors[k+2])<<16)|((a*colors[i+1]+p*colors[j+1]+q*colors[k+1])<<8)|(a*colors[i]+p*colors[j]+q*colors[k])}
   }
  }
 }
 let screen=new Float32Array(4096),wp=new Float32Array(4096)
 function draw(scene,cam,dirty){
  if(dirty){pixels.fill(0);depth.fill(2)}else{pixels.set(basePixels);depth.set(baseDepth)};scene.updateMatrixWorld(true);cam.updateMatrixWorld(true);vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  for(let sub of scene.children){
   if(!sub.userData.moving&&!dirty)continue
   if(sub.userData.moving&&dirty){if(basePixels?.length!==pixels.length){basePixels=pixels.slice();baseDepth=depth.slice()}else{basePixels.set(pixels);baseDepth.set(depth)}}
   sub.traverseVisible(o=>{
   if(!o.isMesh)return
   let g=o.geometry,xyz=g.attributes.position.array,idx=g.index?.array,mat=o.matrixWorld.elements,clr=o.material.color.getHex(),n=idx?.length||xyz.length/3
   m.multiplyMatrices(vp,o.matrixWorld);let a=m.elements
   if(screen.length<xyz.length){screen=new Float32Array(xyz.length);wp=new Float32Array(xyz.length)}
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