const inventory=[
 ['海邊帳篷','帆布涼亭'],['淡水井','雨水塔'],['椰林果園','海濱菜園'],['燻魚屋','野餐餐車'],['紅磚小屋','藍瓦小屋'],['木造瞭望台','風力發電機'],['貝殼市集','海灘咖啡屋'],['太陽能板','蓄水槽'],['海龜保護站','珊瑚研究室'],['椰子冰攤','海島花店'],['山丘風車','風向旗塔'],['魚乾架','海島果攤'],['海邊郵局','漂流瓶信箱'],['水上觀景台','海洋博物館'],['帆船工坊','木船工坊'],['燈塔','通訊塔']]
const endAt=[20,25,30,35,39,45,51,56,63,68,74,79,85,91,95,99],plots=[[-2.55,2.5],[-.98,2.95],[.8,3],[2.5,2.43],[-3.3,1],[-1.64,1.25],[0,1.16],[1.65,1.12],[3.34,.92],[-3.28,-.65],[-1.65,-.45],[.07,-.48],[1.8,-.56],[3.25,-.8],[-2.6,-2.26],[-.96,-2.06],[.89,-2.07],[2.62,-2.3]]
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
function updatePlan(){if(!$('#plans'))return;$('#plans').innerHTML=inventory[state.mini].map((label,j)=>'<button class="'+(plan===j?'inverted':'')+'" onclick="plan='+j+';updatePlan();draw3()">'+(plan===j?'✓ ':'')+label+'</button>').join('');$('#pnum').textContent='地點 '+(selectedPlot+1)}
function buildPanel(preview=false){
 readyState();dispose3();let n=state.mini;plan=0;selectedPlot=free()[0]
 let label=preview?'我的島嶼':('建設任務 '+(n+1)+' / '+endAt.length)
 let scoreline=preview?'拖動旋轉，查看你的建築。':'第 '+((endAt[n-1]??-1)+2)+'～'+(endAt[n]+1)+' 題已鎖定，答對 '+range((endAt[n-1]??-1)+1,endAt[n]+1).filter(correct).length+' 題。'
 let html=`<section class="card construction"><div class="bar"><b>${label}</b><span class="spacer"></span><span class="sub">${scoreline}</span></div><div id="gl" class="sea"><img src="i${Math.min(7,state.level+1)}.webp" alt="海島"><span class="float">載入立體島嶼…</span></div><div class="controls center"><button onclick="spin3(-.48)">↶ 左轉</button><button onclick="spin3(.48)">右轉 ↷</button><button onclick="zoom3(.85)">＋</button><button onclick="zoom3(1.17)">－</button><span class="spacer"></span><b>${n} 棟</b></div>${preview?race(cuts[state.level])+'<p class="sub">木材結算到上次交卷。'+state.houses.map((h,i)=>inventory[i][h.plan]).join('、')+'</p>':'<div class="row" id="plans"></div><div class="row" style="margin-top:12px"><button onclick="altPlot()"><span id="pnum"></span> · 換位置</button><button class="main" onclick="built()">確定建造 →</button></div>'}</section>`
 if(preview){popup(html);pop.onclose=()=>{dispose3();pop.onclose=null}}else{view(html);updatePlan()}
 let target=$('#gl')
 launch3(target,preview).catch(()=>{if(!target.isConnected)return;target.querySelector('.float').textContent='平面模式 · 可繼續建設';flatMap(target,preview)})
}
function flatMap(t,preview){let b=document.createElement('div');b.className='flat';t.append(b);draw3=()=>{b.innerHTML=state.houses.concat(preview?[]:[{plot:selectedPlot,plan}]).map((h,i)=>'<span style="left:'+(50+plots[h.plot][0]*10)+'%;top:'+(52+plots[h.plot][1]*10)+'%">'+inventory[i][h.plan]+'</span>').join('')};draw3();dispose3=()=>{draw3=()=>{}}}
async function launch3(target,preview){
 const T=await load3();if(!target.isConnected)return
 let renderer;try{renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'})}catch{renderer=canvasRenderer(T)}
 renderer.setPixelRatio(Math.min(1.7,devicePixelRatio));let scene=new T.Scene(),cam=new T.OrthographicCamera(-7,7,5,-5,.1,90),world=new T.Group(),land=new T.Group(),town=new T.Group();scene.add(world);world.add(land,town)
 let sun=new T.DirectionalLight(0xffefcf,2.5);sun.position.set(-5,10,5);scene.add(sun,new T.HemisphereLight(0xfff8ee,0xa8cbdc,2.04))
 const geo={},mat={},v=new T.Vector3()
 let C=(c)=>mat[c]??=new T.MeshStandardMaterial({color:c,flatShading:true,roughness:.86}),wood=0x99502b,cream=0xffefcb,red=0xe64931,teal=0x097080,yel=0xffc128
 function add(g,key,gen,c,x,y,z,w,h,d){let a=new T.Mesh(geo[key]??=gen(),C(c));a.position.set(x,y,z);a.scale.set(w,h,d);g.add(a);return a}
 const block=(g,c,x,y,z,w,h,d)=>add(g,'b',()=>new T.BoxGeometry(),c,x,y,z,w,h,d)
 const rock=(g,c,x,y,z,w,h=w,d=w)=>add(g,'s',()=>new T.IcosahedronGeometry(1,1),c,x,y,z,w,h,d)
 const post=(g,c,x,y,z,r,h,rt=r,n=10)=>add(g,'p'+n+'-'+(rt/r).toFixed(2),()=>new T.CylinderGeometry(rt/r,1,1,n),c,x,y,z,r,h,r)
 function shadow(g,x,z,w,d){return rock(g,0x659846,x+.09,.011,z-.07,w,.025,d)}
 post(land,0x54dfd1,0,-.66,0,5.73,.1,5.64,46);post(land,0xffce79,0,-.39,0,5.16,.5,4.95,36);post(land,0xb0d757,0,-.085,0,4.55,.17,4.46,35)
 function palm(x,z,h){let u=new T.Group();u.position.set(x,0,z);u.scale.setScalar(h);land.add(u);shadow(u,0,0,.43,.31);post(u,wood,0,.68,0,.108,1.42,.065).rotation.z=.09
 for(let j=0;j<7;j++){let a=j*2.39,s=rock(u,[0x168755,0x53b534,0x288e34][j%3],-.06+Math.cos(a)*.34,1.4+.08*(j%2),Math.sin(a)*.34,.58,.1,.19);s.rotation.order='YXZ';s.rotation.y=-a;s.rotation.z=-.26}
 for(let j=0;j<3;j++)rock(u,0xb46220,-.04+j*.09,1.29,.08,.085)}
 for(let i=0;i<45;i++){let a=i*2.39,x=Math.sin(a)*4.83,z=Math.cos(a)*4.83;if(Math.abs(x)<1&&z>0)continue;rock(land,i%2?0xb29b7b:0x999899,x,-.17,z,.08+i%4*.05,.12+i%3*.08,.16)}
 ;[[-3.9,1.55],[-4.15,.24],[3.86,1.56],[-3,-2.9],[3,-2.9],[1.44,-3.83],[-1.9,-3.64]].forEach(([x,z],i)=>palm(x,z,.87+i%3*.21))
 for(let j=0;j<10;j++)block(land,0xbe7542,0,-.02,3.62+j*.248,1.12,.13,.22)
 for(let x of [-.5,.5])for(let z of [4,5.62])post(land,wood,x,0,z,.065,.62)
 for(let a=0;a<10;a++){let p=a*.628;rock(land,0x827770,.5*Math.cos(p),.055,-3.44+.46*Math.sin(p),.114)}
 post(land,0xff7126,0,.38,-3.44,.35,.83,0,7)
 function tower(g,col,h){for(let i=0;i<4;i++)post(g,i%2?col:cream,0,(i+.5)*h/4,0,.36-i*.035,h/4,.325-i*.035);post(g,wood,0,h,0,.41,.1);post(g,yel,0,h+.19,0,.255,.31);post(g,col,0,h+.44,0,.39,.25,0)}
 function house(h,i,ghost){
 let [x,z]=plots[h.plot],a=h.plan,g=new T.Group();town.add(g);g.position.set(x,0,z);g.rotation.y=-x*.085
 let c=[red,teal,0xe68324,0x8970bd,0x098570][(i+a*3)%5],wall=a?0xffe3bb:0xffcc69
 shadow(g,0,0,.77,.6)
 if(ghost)post(g,0xffed68,0,.038,0,.78,.04,.78,24)
 let b=(...p)=>block(g,...p),p=(...args)=>post(g,...args),r=(...args)=>rock(g,...args)
 if(i===0){if(a){for(let j of [-.41,.41])for(let k of [-.32,.32])p(wood,j,.47,k,.042,.91);p(teal,0,1,0,.84,.5,0,4).rotation.y=.79;b(wood,0,.32,0,.92,.08,.41)}else{for(let j of [-1,1])b(yel,.285*j,.53,0,1.14,.09,1.05).rotation.z=-j*1.05;p(0x673d32,0,.5,0,.62,.99,0,4).rotation.y=.78}}
 else if(i===1||i===7&&a){p(0xb27048,0,.34,0,.48,.6);p(0x59deeb,0,.65,0,.406,.04);if(a){p(teal,0,1,0,.46,.93);p(cream,0,1.49,0,.49,.08)}else{for(let x of [-.43,.43])p(wood,x,.86,0,.043,.91);b(red,0,1.34,0,1.14,.13,.7)}}
 else if(i===2){b(wood,0,.1,0,1.13,.14,1.05);for(let x of [-.3,.3])for(let z of [-.28,.28]){p(wood,x,.38,z,.055,.6);r(0x249653,x,a?.3:.72,z,.31,a?.24:.43,.31);r(red,x,a?.48:.79,z+.25,.105)}}
 else if(i===5||i===10||i===15){if((i===5&&a)||(i===10&&!a)){tower(g,teal,1.15);for(let j=0;j<4;j++){let a=j*1.571+.32;b(cream,.42*Math.sin(a),1.36+.42*Math.cos(a),.39,.155,.79,.066).rotation.z=-a}r(red,0,1.36,.44,.12)}else if(i===15&&!a)tower(g,red,1.85);else{p(wood,0,.88,0,.11,1.8);b(wood,0,1.25,0,.86,.12,.78);b(c,.27,1.8,0,.61,.37,.055);for(let y=.2;y<1.16;y+=.22)b(cream,0,y,.14,.41,.06,.07)}}
 else if(i===7){p(wood,0,.4,0,.09,.74);for(let j of [-1,0,1])b(0x265588,j*.4,.8,0,.37,.08,.93).rotation.x=.35}
 else if(i===3&&a||i===9||i===11){b(wood,0,.32,0,1.05,.55,.76);for(let j of [-.45,.45])p(wood,j,.74,0,.04,1.02);for(let j=-3;j<=3;j++)b(j%2?c:cream,j*.17,1.21,0,.17,.13,1).rotation.x=.2;for(let j=-2;j<=2;j++)r(a?0xff6077:yel,j*.17,.72,.13,.129)}
 else if(i===12&&a){p(wood,0,.44,0,.12,.85);b(red,0,.95,0,.8,.55,.57);b(0x3e302a,0,1,.29,.58,.08,.05)}
 else if(i===13&&!a){for(let x of [-.42,.42])for(let z of [-.42,.42])p(wood,x,.52,z,.063,1.04);b(wood,0,1,0,1.2,.11,1.2);p(yel,0,1.62,0,.82,.41,0,4).rotation.y=.78}
 else if(i===14){r(wood,0,.24,0,.68,.23,.34);if(a){p(wood,0,.81,0,.045,1.31);p(cream,.19,.92,0,.42,.84,0,3).scale.z=.06}else b(teal,0,.48,0,.58,.13,.52)}
 else{b(wall,0,.49,0,1.08,.92,.87);b(wood,0,.36,.45,.29,.63,.065);for(let x of [-.36,.36])b(teal,x,.6,.45,.23,.26,.05);for(let j of [-1,1])b(c,.316*j,1.13,0,.836,.14,1.14).rotation.z=-j*.62;if(i===8){b(cream,0,1,.57,.4,.12,.05);b(cream,0,1,.57,.12,.41,.05)}}
 }
 let skiff=new T.Group();world.add(skiff);rock(skiff,wood,0,0,0,.76,.18,.35);post(skiff,wood,0,.67,0,.037,1.45);post(skiff,cream,.22,.73,0,.47,.91,0,3).scale.z=.06;post(skiff,red,-.26,.62,0,.43,.71,0,3).scale.z=.06
 let angle=.21,elev=.83,zoom=1,active=true,cv=renderer.domElement;target.replaceChildren(cv)
 let start=performance.now(),lastFrame=0,raf
 function drift(time){if(!active)return;raf=requestAnimationFrame(drift);if(time-lastFrame<(renderer.cpu?165:78)||document.hidden)return;lastFrame=time;let a=(time-start)/1000
 skiff.position.set(Math.sin(a*.13+1)*5.62,-.48+.045*Math.sin(3*a),Math.cos(a*.13+1)*5.62);skiff.rotation.y=a*.13+1;skiff.rotation.z=.075*Math.sin(1.8*a)
 if(!preview&&town.children.length){let spot=town.children.at(-1);spot.position.y=.072+.066*Math.sin(a*3)}
 renderer.render(scene,cam)}
 function render(){if(!active)return;let w=target.clientWidth,h=target.clientHeight,hh=Math.max(4.7,6.15*h/w)*zoom;cam.left=-hh*w/h;cam.right=-cam.left;cam.top=hh;cam.bottom=-hh;cam.updateProjectionMatrix();cam.position.set(18*Math.sin(angle)*Math.cos(elev),18*Math.sin(elev),18*Math.cos(angle)*Math.cos(elev));cam.lookAt(0,.28,0);renderer.setSize(w,h,false);renderer.render(scene,cam)}
 draw3=()=>{town.clear();state.houses.forEach((h,i)=>house(h,i,false));if(!preview)house({plot:selectedPlot,plan},state.mini,true);render()};draw3()
 let pt;cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);pt=[e.clientX,e.clientY]};cv.onpointerup=cv.onpointercancel=()=>pt=null
 cv.onpointermove=e=>{if(!pt)return;angle-=(e.clientX-pt[0])*.011;elev=Math.max(.27,Math.min(1.45,elev+(e.clientY-pt[1])*.009));pt=[e.clientX,e.clientY];render()}
 spin3=n=>{angle+=n;render()};zoom3=n=>{zoom=Math.max(.54,Math.min(1.5,zoom*n));render()}
 let obs=new ResizeObserver(render);obs.observe(target);if(!matchMedia('(prefers-reduced-motion: reduce)').matches)raf=requestAnimationFrame(drift);else{skiff.position.set(5.5,-.46,1.5);render()}
 dispose3=()=>{active=false;cancelAnimationFrame(raf);obs.disconnect();Object.values(geo).forEach(x=>x.dispose());Object.values(mat).forEach(x=>x.dispose());renderer.dispose();renderer.forceContextLoss();draw3=zoom3=spin3=dispose3=()=>{}}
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
 let w,h,im,pixels,depth
 function size(width,height){
  const factor=Math.min(1.45,Math.sqrt(500000/(width*height)))
  let W=Math.max(1,Math.round(width*factor)),H=Math.max(1,Math.round(height*factor))
  if(W===w&&H===h)return
  cv.width=w=W;cv.height=h=H;im=ctx.createImageData(w,h);pixels=new Uint32Array(im.data.buffer);depth=new Float32Array(w*h)
 }
 function face(ax,ay,az,bx,by,bz,cx,cy,cz,col){
  let u=bx-ax,v=by-ay,r=cx-ax,t=cy-ay,det=u*t-v*r
  if(det>=-.015)return
  let x0=Math.max(0,Math.floor(Math.min(ax,bx,cx))),x1=Math.min(w-1,Math.ceil(Math.max(ax,bx,cx))),y0=Math.max(0,Math.floor(Math.min(ay,by,cy))),y1=Math.min(h-1,Math.ceil(Math.max(ay,by,cy)))
  let a=t/det,b=-r/det,c=-v/det,d=u/det,bz0=bz-az,cz0=cz-az
  for(let y=y0;y<=y1;y++){
   let p=(x0+.5-ax)*a+(y+.5-ay)*b,q=(x0+.5-ax)*c+(y+.5-ay)*d,at=y*w+x0
   for(let x=x0;x<=x1;x++,p+=a,q+=c,at++){
    if(p<-.0001||q<-.0001||p+q>1.0001)continue
    let z=az+bz0*p+cz0*q
    if(z<depth[at]){depth[at]=z;pixels[at]=col}
   }
  }
 }
 let screen=new Float32Array(4096),wp=new Float32Array(4096)
 function draw(scene,cam){
  pixels.fill(0);depth.fill(2);scene.updateMatrixWorld(true);cam.updateMatrixWorld(true);vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  scene.traverseVisible(o=>{
   if(!o.isMesh)return
   let g=o.geometry,xyz=g.attributes.position.array,idx=g.index?.array,mat=o.matrixWorld.elements,clr=o.material.color.getHex(),n=idx?.length||xyz.length/3
   m.multiplyMatrices(vp,o.matrixWorld);let a=m.elements
   if(screen.length<xyz.length){screen=new Float32Array(xyz.length);wp=new Float32Array(xyz.length)}
   for(let i=0;i<xyz.length;i+=3){
    let x=xyz[i],y=xyz[i+1],z=xyz[i+2]
    screen[i]=(x*a[0]+y*a[4]+z*a[8]+a[12]+1)*w*.5;screen[i+1]=(1-x*a[1]-y*a[5]-z*a[9]-a[13])*h*.5;screen[i+2]=x*a[2]+y*a[6]+z*a[10]+a[14]
    wp[i]=x*mat[0]+y*mat[4]+z*mat[8];wp[i+1]=x*mat[1]+y*mat[5]+z*mat[9];wp[i+2]=x*mat[2]+y*mat[6]+z*mat[10]
   }
   for(let j=0;j<n;j+=3){
    let p=idx?3*idx[j]:j*3,q=idx?3*idx[j+1]:p+3,r=idx?3*idx[j+2]:q+3
    let u=wp[q]-wp[p],v=wp[q+1]-wp[p+1],f=wp[q+2]-wp[p+2],x=wp[r]-wp[p],y=wp[r+1]-wp[p+1],z=wp[r+2]-wp[p+2]
    let nx=v*z-f*y,ny=f*x-u*z,nz=u*y-v*x,inv=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1)
    let s=.76+.1*ny*inv+.32*Math.max(0,(nx*light.x+ny*light.y+nz*light.z)*inv)
    let col=0xff000000|(Math.min(255,(clr&255)*s+4)<<16)|(Math.min(255,((clr>>8)&255)*s+2)<<8)|Math.min(255,(clr>>16)*s)
    face(screen[p],screen[p+1],screen[p+2],screen[q],screen[q+1],screen[q+2],screen[r],screen[r+1],screen[r+2],col)
   }
  })
  ctx.putImageData(im,0,0)
 }
 return {domElement:cv,setPixelRatio(){},setSize:size,render:draw,dispose(){pixels=depth=im=null},forceContextLoss(){},cpu:true}
}
