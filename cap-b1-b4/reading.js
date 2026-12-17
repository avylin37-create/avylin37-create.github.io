;(()=>{
 let cleanup=()=>{}
 const original=locateSource
 locateSource=function(num){
  const pane=document.querySelector('.work .reader[data-id]'),box=pane?.querySelector('.marks')
  if(!box)return original(num)
  cleanup()
  const quiz=document.querySelector('.work .quiz'),controls=pane.querySelector('.controls')
  controls.querySelector('.pageWay')?.remove()
  const nav=document.createElement('div')
  nav.className='pageWay'
  nav.innerHTML='<button aria-label="文章前一頁">‹</button><span></span><button aria-label="文章下一頁">›</button>'
  controls.append(nav)
  const [back,count,forward]=nav.children,cues=[...box.querySelectorAll('.examCue')]
  let page=0,total=1,w=1,timer,idx=0
  function show(n,slide=true){
   clearTimeout(timer);page=Math.min(total-1,Math.max(0,n))
   box.scrollTo({left:w*page,behavior:'instant'})
   back.disabled=page===0;forward.disabled=page>=total-1
   count.textContent=(page+1)+' / '+total
  }
  function cue(j){
   if(!cues.length)return
   let x=cues[j].getClientRects()[0]?.left
   if(x!=null)show(Math.floor((x-box.getBoundingClientRect().left+box.scrollLeft+2)/w),false)
  }
  if(cues.length){
   const jump=document.createElement('button')
   jump.className='cueJump';jump.textContent=num===56?'畫線處 · Lin 第 2 段':'看原文畫線處'
   jump.onclick=()=>{cue(idx);idx=(idx+1)%cues.length;pane.scrollIntoView({block:'nearest'})}
   quiz.querySelector('.eyebrow')?.append(jump)
  }
  back.onclick=()=>show(page-1);forward.onclick=()=>show(page+1)
  box.addEventListener('scroll',()=>{if(total<=1)return;clearTimeout(timer);timer=setTimeout(()=>{const n=Math.round(box.scrollLeft/w);if(Math.abs(box.scrollLeft-n*w)>1||n!==page)show(n,false)},140)})
  let x,y
  box.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true})
  box.addEventListener('touchend',e=>{let p=e.changedTouches[0];if(Math.abs(x-p.clientX)>44&&Math.abs(p.clientY-y)<48&&getSelection().isCollapsed)show(page+(p.clientX<x?1:-1))},{passive:true})
  function fit(){
   if(!pane.isConnected)return
   const wide=matchMedia('(orientation:landscape) and (min-width:700px), (min-width:931px)').matches
   quiz.style.fontSize='';quiz.classList.remove('dense')
   if(wide&&quiz.scrollHeight>quiz.clientHeight+1){
    quiz.classList.add('dense')
    let f=parseFloat(getComputedStyle(quiz).fontSize)
    while(f>16.5&&quiz.scrollHeight>quiz.clientHeight+1)quiz.style.fontSize=(f-=.5)+'px'
   }
   if(pane.dataset.id==='41'){
    nav.hidden=true
    const map=box.querySelector('.shell-map svg')
    if(!map)return
    box.style.fontSize='';map.style.maxHeight=''
    if(wide&&innerHeight>550){
     let fs=parseFloat(getComputedStyle(box).fontSize)
     map.style.maxHeight='600px'
     for(let j=0;j<14;j++){
      let excess=box.querySelector('p:last-of-type').getBoundingClientRect().bottom-box.getBoundingClientRect().bottom
      if(excess<=0)break
      let room=map.getBoundingClientRect().height-excess-3
      if(room<255&&fs>16.5){box.style.fontSize=(fs-=.5)+'px';continue}
      map.style.maxHeight=Math.max(room,205)+'px';break
     }
    }
    return
   }
   w=box.clientWidth+28
   total=Math.max(1,Math.round((box.scrollWidth+28)/w))
   nav.hidden=total===1
   show(page,false)
   if(cues.length)cue(0)
  }
  const onKey=e=>{if(!pane.isConnected||document.querySelector('dialog[open]')||/INPUT|SELECT/.test(e.target.tagName))return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(page+(e.key==='ArrowRight'?1:-1))}}
  window.addEventListener('keydown',onKey)
  window.addEventListener('resize',fit)
  cleanup=()=>{window.removeEventListener('keydown',onKey);window.removeEventListener('resize',fit);clearTimeout(timer)}
  fit();requestAnimationFrame(fit);document.fonts.ready.then(fit)
 }
})()
