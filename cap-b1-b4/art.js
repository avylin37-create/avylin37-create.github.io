const svg=(w,h,v)=>`<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" fill="#fff" stroke="#171717" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${v}</svg>`, box=(x,y,w,h,f='#fff',r=3)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`,line=(d,f='none')=>`<path d="${d}" fill="${f}"/>`,txt=(x,y,v,n=16)=>`<text x="${x}" y="${y}" text-anchor="middle" stroke="none" fill="black" font-family="Comic Sans MS,Comic Neue,Trebuchet MS,sans-serif" font-weight="bold" font-size="${n}">${v}</text>`,circle=(x,y,r,f='#fff')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`
// Three original picture sets, shared objects in fixed camera coordinates.
function listenPic(i,j){
 const key='plate'+i+j+'-'
 let defs=''
 function wash(id,inks,vertical=false){
  defs+='<linearGradient id="'+key+id+'" '+(vertical?'x2="0" y2="1"':'')+'>'+inks.split(' ').map((c,n,a)=>'<stop offset="'+n/(a.length-1)+'" stop-color="#'+c+'"/>').join('')+'</linearGradient>'
  return 'url(#'+key+id+')'
 }
 function path(d,fill='none',w=2.5,stroke='#202020'){return '<path d="'+d+'" fill="'+fill+'" stroke-width="'+w+'" stroke="'+(w?stroke:'none')+'"/>'}
 const oval=(x,y,rx,ry,c,w=0)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'" stroke-width="'+w+'"/>'
 const group=(attr,body)=>'<g transform="'+attr+'">'+body+'</g>',at=(x,y,v)=>group('translate('+x+' '+y+')',v)
 const repeat=(n,f)=>Array.from({length:n},(_,k)=>f(k)).join('')
 const white='#fff',ink='#202020',metal=wash('steel','333 888 444 222'),wood=wash('wood','fff f1f1f1 dedede',true)
 const shadow=(x,y,w,h)=>oval(x,y,w,h,'#e9e9e9')+oval(x-1,y,w*.72,h*.52,'#d6d6d6')
 let art,width=480,height=350
 if(i===1){
  width=552;height=320
  // Two old deciduous trees. Lobed silhouettes, forked branches, bark, leaves.
  const bark=wash('bark','ebebeb fff d4d4d4 a4a4a4'),shade=wash('leaf','fff fdfdfd ececec c9c9c9',true)
  function tree(second){
   let upper=path('M-18 165 Q-27 171 -34 162 Q-48 167 -52 155 Q-68 157 -67 143 Q-82 137 -74 121 Q-82 109 -70 101 Q-73 90 -64 85 Q-67 70 -54 67 Q-54 54 -43 53 Q-44 41 -31 42 Q-26 26 -13 30 Q-6 17 6 24 Q20 16 28 32 Q41 28 44 42 Q59 44 55 59 Q71 63 64 77 Q78 82 73 96 Q86 105 77 119 Q86 130 72 139 Q73 151 57 152 Q53 165 40 160 Q30 172 20 164 Q6 180 -5 167 Q-11 174 -18 165Z',shade,3.7)
   upper+=path('M-73 121 Q-60 129 -57 120 Q-52 132 -36 121 Q-34 142 -14 135 Q-11 151 1 148 Q13 148 19 135 Q33 144 44 125 Q51 135 61 125 Q74 127 78 113 L76 131 Q57 156 34 153 Q-5 177 -42 151 Q-69 146 -73 121Z','#c4c4c4',0)
   upper+=path('M-66 98 Q-57 95 -59 88 Q-49 91 -46 82 Q-32 87 -29 72 M-54 67 Q-46 70 -44 61 Q-36 68 -26 58 Q-12 66 -8 53 M-9 87 Q-1 91 4 82 Q16 89 22 74 Q34 81 39 70 M10 45 Q17 37 23 48 Q35 45 34 57 Q51 52 50 67 M44 95 Q50 97 54 89 Q63 95 67 86 M-67 119 Q-59 120 -55 110 Q-47 119 -40 110 Q-26 115 -25 100 M3 116 Q14 118 19 108 Q28 114 32 101 M47 126 Q54 121 51 113 Q64 119 65 108 M-49 144 Q-41 148 -39 140 Q-26 148 -26 136 M35 148 Q49 150 50 141', 'none',2.1,'#484848')
   upper+=path('M-25 89 Q-9 98 -3 87 Q5 99 17 93 Q10 106 2 104 Q-2 114 -18 107Z M-62 84 Q-49 79 -45 72 Q-43 81 -33 75 Q-47 91 -62 84 M25 54 Q34 66 48 60 Q39 76 25 66Z M28 121 Q39 126 44 113 Q48 127 37 129Z','#d3d3d3',0)
   let seed=second?842:37,ran=()=>((seed=seed*16807%2147483647)/2147483647)
   upper+=repeat(67,()=>{
    let a=ran()*6.28,r=Math.sqrt(ran()),x=Math.round(68*r*Math.cos(a)),y=Math.round(98+61*r*Math.sin(a)),s=(.57+ran()*.5).toFixed(2)
    return group('translate('+x+' '+y+') rotate('+Math.round(ran()*114-57)+') scale('+s+')',path('M-5 2Q-4 -3 -1 -3L0 0Q3 -6 6 -4Q5 0 2 2','none',1.65,ran()>.4?'#707070':'#aaa'))
   })
   let trunk=path('M-32 263 Q-15 256 -14 242 C-8 217 -12 199 -10 185 C-9 167 -20 160 -34 151 L-52 139 Q-36 145 -28 147 Q-31 137 -40 124 Q-25 137 -22 150 L-7 160 Q-5 143 -12 128 L-22 113 Q-10 125 -7 128 L-6 104 Q1 124 -1 136 L4 157 Q16 148 22 130 L27 114 L26 135 Q36 131 44 118 Q41 134 23 142 L11 164 Q24 162 37 151 L57 137 Q45 153 29 163 C11 172 7 182 9 198 C10 214 5 244 21 254 L33 262 Q19 262 10 258 L13 266 L1 262 L-11 268 L-10 260Z',bark,3.2)
   trunk+=path('M-10 256 Q-3 245 -4 224 M-6 216 Q-2 195 -6 179 M1 237 Q-5 206 3 181 Q8 169 16 166 M0 175 Q-2 162 -12 158 M-1 249 L3 233 Q4 254 12 257 M-16 257 Q-9 253 -8 241 M-3 146 L0 164 M4 215 Q1 219 3 227','none',1.65,'#585858')
   trunk+=path('M-32 265l-5 -8 8 5 -1 -9 5 8 6 -7 -2 8M14 265l1 -7 5 4 6 -8 -1 9 9 -4M-53 265l-4 -6 6 4 4 -7M32 272l5 -6 5 4 3 -7','none',2.1,'#555')
   return shadow(4,265,75,9)+(second?group('translate(1 19) scale(-.966 .929)',upper+trunk):upper+trunk)
  }
  function bench(){
   const foot=path('M-13 265 Q-9 260 -6 240 L-4 225 L3 224 Q4 249 0 267 L-14 268Z M14 233 Q19 256 16 265 L14 272 L27 271 L24 266 L21 231Z',metal,2.9)+path('M-5 251 Q8 235 17 253 L16 246 Q8 232 -4 245Z','#555',1.7)
   let v=shadow(1,269,90,9)+at(-61,2,foot)+at(53,-3,foot)
   v+=path('M-66 234 L-77 165 Q-75 157 -69 163 L-57 228 L52 222 L42 158 Q43 152 50 156 L61 222 L73 229 L71 236 L-47 242Z',metal,3.2)
   v+=repeat(3,k=>at(2*k,k*16,path('M-84 163 L59 156 L61 169 L-82 176Z',wood,2.9)+path('M-81 172 L59 165 M-54 166 Q-31 167 -10 164 M11 164 L39 161','none',1.2,'#999')+oval(-71,169,1.8,1.8,ink)+oval(47,163,1.8,1.8,ink)))
   v+=path('M-75 221 L65 214 L87 227 L87 235 L-52 243 L-76 229Z','#a6a6a6',3.3)
   v+=path('M-76 221 L64 213 L87 227 L-52 235Z',wood,2.8)+path('M-69 226 L72 218 M-61 231 L80 222 M-50 235 L-50 241','none',2.1)
   v+=path('M-50 239L84 231','none',1.4,'#eee')
   const arm=path('M-4 222 L-8 207 Q-10 202 -6 200 L9 200 Q22 202 22 215 L22 232 L15 232 L15 216 Q15 207 7 207 L-1 207 L2 222Z',metal,2.7)+path('M-5 203 H7 Q17 203 18 214','none',1.6,'#fff')
   return v+at(-72,0,arm)+at(58,-7,arm)
  }
  let ground=path('M5 252 Q86 244 164 250 T321 248 T546 248 M10 285 Q101 278 184 286 T346 285 T541 286 M48 296 L121 294 M338 297 L442 295 M190 299 L240 298','none',1.65,'#aaa')
  ground+=repeat(23,k=>at(15+23*k,249-((k*37)%11),path('M-5 1l-3 -5 6 4 2 -7 2 7 5 -4 -2 5','none',1.5,'#777')))
  let positions=[[93,278,455],[459,92,270],[276,92,460]][j]
  art=ground+at(positions[1],0,tree(false))+at(positions[2],0,tree(true))+at(positions[0],0,bench())
 }

 if(i===0){
  width=436
  // Wooden school chair with a tubular steel frame and a moulded seat.
  const floor=path('M9 306L61 304 M32 324L192 325 M249 319L416 322 M300 331L376 330 M33 285L397 283','none',1.45,'#b0b0b0')
  const chair=shadow(152,306,123,13)+shadow(218,311,63,7)+shadow(103,322,39,5)
    +path('M46 61Q48 52 56 58L70 160 L60 301 Q56 306 48 302L57 157Z M177 55L189 50 L204 145 L212 279 Q206 284 200 281 L191 149Z',metal,3.6)
    +path('M50 289L61 290L60 302 Q54 306 48 302Z M198 270 L212 267 L213 280 Q206 284 199 281Z','#4b4b4b',2.2)
    +path('M50 71L62 159L53 280 M184 68 L196 147 L205 265','none',2.3,'#eee')
    +path('M25 38Q25 30 33 28L176 14Q186 13 188 19 L196 74 Q198 84 189 85 L43 103 Q34 104 33 96Z','#989898',3.8)
    +path('M30 40Q29 32 39 30 L180 16 Q186 16 188 21 L196 75 Q197 81 191 82 L45 98 Q37 99 37 93Z',wood,3.1)
    +path('M40 38 Q109 35 161 25 M43 84 Q74 77 116 78 Q146 79 183 70 M75 59Q111 52 142 53 M53 67 Q92 58 118 62 M91 88 L146 81','none',1.5,'#aaa')
    +[[48,43],[54,82],[171,31],[176,67]].map(([x,y])=>oval(x,y,3.5,3.9,'#aaa',2)+path('M'+(x-1)+' '+y+'l2 -1','none',1.2)).join('')
    +path('M55 170 L120 200 L256 184 L255 169 L128 180 L58 159Z',metal,3.1)
    +path('M111 185Q112 180 124 183L116 322Q109 327 102 322Z M243 172L257 174L265 304Q261 311 252 307Z',metal,3.9)
    +path('M116 200L108 309 M248 190 L257 291','none',2.8,'#fafafa')
    +path('M102 310L116 312 L116 323Q108 328 101 323Z M251 295L265 293L266 306 Q259 312 252 307Z','#4a4a4a',2.8)
    +path('M42 153 Q42 149 52 149 L193 135 Q206 133 218 138 L268 157 L269 168Q269 173 260 175L124 191Q112 193 101 189 L47 167 Q42 166 42 161Z','#b1b1b1',3.7)
    +path('M44 153 Q48 149 55 149 L193 135 Q205 133 219 138 L266 155 Q274 163 260 165 L127 181 Q111 183 102 180 L51 161 Q39 158 44 153Z',wood,3.1)
    +path('M64 153 Q92 153 123 147 M104 175L235 160 M88 166Q117 160 158 160 M113 184L114 188','none',1.6,'#888')
  const canvas=wash('cloth','bdbdbd f0f0f0 fff e4e4e4 c0c0c0'),strap=wash('strap','666 999 666')
  // Backpack drawn in local coordinates. Only its placement changes.
  let pack=shadow(0,-4,56,6)
   +path('M-21 -91 C-54 -100 -65 -63 -54 -30 Q-48 -11 -28 -10 L-29 -21 Q-48 -25 -47 -50 Q-48 -81 -27 -76Z M19 -81 Q41 -84 42 -62 L40 -17 L50 -22 Q58 -72 43 -87 L26 -95Z',strap,3.3)
   +path('M-47 -80Q-55 -64 -50 -41 M43 -79 Q49 -64 47 -42','none',1.9,'#eee')
   +path('M-54 -47L-44 -49L-41 -39L-52 -36Z M-55 -29L-51 -32L-45 -21L-50 -18Z','#ddd',2)
   +path('M-17 -93Q-21 -115 -3 -116Q10 -118 13 -97L6 -96Q5 -110 -4 -109Q-12 -109 -10 -95Z','#5b5b5b',2.7)
   +path('M-41 -13L-40 -61Q-39 -95 -12 -99Q6 -104 22 -95Q44 -85 45 -59 L47 -16Q47 -7 36 -5 C19 -1 -7 2 -27 -3Q-42 -6 -41 -13Z',canvas,3.7)
   +path('M-40 -24L-39 -67 Q-35 -89 -21 -93Q-31 -84 -27 -57L-24 -7L-37 -10Z','#888',0)
   +path('M-28 -4L-29 -60 Q-29 -91 0 -99 M-23 -4L-24 -60 Q-24 -96 7 -97 M-20 -64 Q-15 -83 3 -86 Q31 -90 40 -69','none',2.4,'#424242')
   +path('M-36 -47 L-26 -51 L-23 -23 Q-32 -19 -39 -24Z','#bbb',2)
   +path('M-37 -42L-26 -46 M-36 -37L-26 -41 M-36 -32L-25 -36 M-36 -27L-25 -31','none',1.4,'#777')
   +path('M-40 -17 Q-27 -12 -15 -13 L44 -20 L47 -14 Q48 -5 30 -4L-8 0Q-43 -1 -40 -11Z','#4d4d4d',2.5)
   +path('M-14 -19L-14 -45Q-13 -54 -3 -55L31 -58Q42 -59 43 -47L45 -24Q45 -15 35 -14L-3 -10Q-14 -10 -14 -19Z',canvas,3)
   +path('M-13 -41L42 -46L42 -40 L-12 -35Z','#777',1.8)
   +path('M-9 -23 Q0 -17 16 -21 L38 -23 M-8 -47 L37 -51 M-16 -64L-13 -69 M32 -64L36 -60','none',1.6,'#999')
   +path('M-28 -70l4 -2 1 11 -5 1Z M29 -44l4 -1 2 11 -5 1Z','#eee',2)
   +path('M5 -75L23 -77L24 -67L6 -65Z','#fff',2.1)
   +path('M7 -72L20 -73','none',1.3,'#aaa')
  let [x,y]=[[172,169],[186,316],[350,319]][j]
  art=floor+chair+at(x,y,pack)
 }
 if(i===2){
  const wax=wash('paraffin','c1c1c1 fefefe fff f9f9f9 e0e0e0 b7b7b7'),fire=wash('fire','fff fff eee b1b1b1',true)
  const candle=h=>{
   const top=307-h
   let w=shadow(7,308,61,7)
    +path('M-43 '+top+'V306 C-42 324 41 324 43 306V'+top+'Z',wax,3.9)
    +path('M-38 '+(top+20)+'V302Q-28 313 5 313 M36 '+(top+15)+'V297 M30 300V'+(top+48),'none',1.6,'#999')
    +path('M-26 '+(top+36)+'V295','none',3.8,'#fff')
    +at(0,top,path('M-43 0C-43 -16 42 -17 43 0 L43 13 Q38 21 34 12 C30 8 28 17 29 30C30 43 19 43 20 32Q21 11 13 12 Q6 18 -2 13 Q-13 10 -12 23 C-12 32 -23 31 -23 23Q-23 9 -33 10 Q-41 11 -43 6Z','#f7f7f7',2.9)
      +path('M-42 -1 C-42 13 41 14 42 0 M-35 0Q-21 -9 3 -6Q27 -8 34 -1','none',2.3,'#585858')
      +oval(0,1,18,4,'#d1d1d1')
      +path('M-2 0 Q3 -7 0 -23','none',4.3)
      +path('M-2 -15C-22 -24 -12 -43 6 -68 C3 -51 25 -35 11 -20 Q6 -15 -2 -15Z',fire,3.5)
      +path('M-1 -16Q-10 -23 1 -39 Q14 -21 -1 -16Z','#777',1.4)
      +path('M-29 14L-27 17 M25 21V34 M-19 18V23','none',2,'#fff')
      +path('M-31 38 Q-35 44 -33 48 Q-30 52 -28 47Z','#f0f0f0',1.6))
   return w
  }
  art=path('M15 307H465 M39 325H125 M224 323H379','none',1.7,'#999')+[[145,84,215],[215,84,145],[84,215,145]][j].map((h,k)=>at(93+147*k,0,candle(h))).join('')
 }
 return '<svg viewBox="0 0 '+width+' '+height+'" xmlns="http://www.w3.org/2000/svg" stroke="#202020" stroke-linejoin="round" stroke-linecap="round" fill="none"><defs>'+defs+'</defs>'+art+'</svg>'
}

function legacyPaper(id){
 let [title,tag,...ps]=P[id], [type,...rest]=tag.split(' '),items=rest.join(' ').split(';'),a=''
 if(type=='table')a='<table>'+items.map(row=>'<tr>'+row.split(',').map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</table>'
 if(type=='ticket')a='<div class="ticket">'+items.map((x,i)=>i?x:'<b>'+x+'</b>').join('<br>')+'</div>'
 if(type=='bar')a=svg(420,202,txt(205,20,'Study room • Visitors')+line("M31 32V163H403")+items.map((pair,i)=>{let [t,h]=pair.split(','),x=54+i*88;return box(x,163-3*h,48,3*h,'#aaa')+txt(x+24,157-3*h,h)+txt(x+24,185,t+':00')}).join(''))
 if(type=='map')a=svg(460,250,line('M72 40H388V127H72V40M72 127V214H230V40')+line("M293 30l21 20m-21 0l21 -20")+txt(306,18,'Bridge',13)+[['Shop','Café','Aquarium'],['Garden','Fountain','Lake'],['Restrooms','South gate']].map((row,i)=>row.map((s,j)=>box(12+158*j,25+87*i,120,31,'#eee')+txt(72+158*j,46+87*i,s)).join('')).join('')+line('M391 230V192l-8 14m8 -14l8 14')+txt(391,184,'N'))
 if(type=='grid')a=svg(390,228,Array.from({length:9},(_,i)=>{let x=50+i%3*97,y=9+Math.floor(i/3)*59;return box(x,y,97,59,'#eee')+txt(x+40,y+36,'0'+(i+1),20)+circle(x+79,y+16,7,[1,3,6].includes(i)?'#111':'#fff')+(i==1?txt(x+13,y+20,'★'):'' )}).join('')+circle(80,209,6,'#111')+txt(122,215,'Ready')+circle(215,209,6)+txt(282,215,'Light off'))
 if(type=='comic'){
 let face=(x,y,m)=>circle(x,y,14)+circle(x-5,y-3,1,'black')+circle(x+5,y-3,1,'black')+line('M'+(x-5)+' '+(y+4)+'q5 '+m+' 10 0')+line('M'+(x-16)+' '+(y+34)+'q16 -36 32 0','#ddd')
 let cake=(x,y)=>line('M'+x+' '+y+'h45v-22l-45 7Z','#aaa')+line('M'+x+' '+(y-6)+'h45')+circle(x+34,y-23,5,'#555')
 a=svg(440,264,box(4,4,211,125)+box(224,4,211,125)+box(4,135,211,125)+box(224,135,211,125)+txt(108,23,'1   SAT • Kim’s note',14)+box(20,38,179,35,'#eee')+txt(110,61,'Do not eat this cake.',16)+cake(92,115)+txt(330,23,'2   The plate moves.',14)+box(235,57,190,38,'#eee')+txt(358,82,'eat this cake.',16)+circle(263,78,38,'#ddd')+cake(240,86)+txt(107,155,'3   Her brother',14)+face(38,196,6)+txt(133,192,'For me?',19)+cake(103,238)+txt(328,155,'4   SUN • Kim',14)+face(266,197,-6)+txt(362,195,'Where…?',16)+'<ellipse cx="352" cy="232" rx="53" ry="13" fill="#ddd"/>')
 }
 if(type=='flow')a='<div class="flow">'+items.map((s,i)=>'<div>'+svg(92,62,[line('M10 12H37Q39 29 75 30Q86 33 84 48H10Z','#ddd')+line('M10 41H84M39 20l8 -5M49 25l8 -6M60 28l8 -6'),box(8,39,72,9,'#555')+line('M10 6H37Q39 20 75 22L81 28H10Z','#ddd'),Array.from({length:10},(_,i)=>box(i%5*14+10,13+Math.floor(i/5)*21,9,11,'#888')).join(''),line('M5 37L33 20H86L62 39Z','#aaa')+line('M5 37V46L62 48L86 30V20M62 48V39M31 31V6H57V31')][i])+s+'</div>').join('<b>→</b>')+'</div>'
 if(type=='route')a=svg(420,154,line('M41 46H378M40 46L140 119H290L378 46M22 139Q135 130 237 142T399 135')+txt(209,31,'Short road • 10 min')+txt(208,106,'River road • 20 min')+box(4,32,80,30)+txt(44,52,'School')+box(337,32,80,30)+txt(377,52,'Home')+circle(139,118,6,'#444')+circle(290,118,6,'#444'))
 return '<h2>'+title+'</h2><div class="graphic">'+a+'</div>'+ps.map(s=>'<p>'+s.replace(/\[(\d+)\]/g,'<strong>__($1)__</strong>')+'</p>').join('')
}

const engFace='Comic Sans MS, Comic Neue, Trebuchet MS, sans-serif'
// 115 book only. Source paragraph indices exclude title and tag; -1 = inline dialogue.
// Each entry identifies a unique context and, optionally, a smaller span within it.
const sourceCues={
 45:[['figure','Some view!']],
 48:[[2,'I miss what came before this']],
 49:[[0,'Our little friend'],[1,'The same sweet notes'],[1,'a recording'],[1,'she played it','it']],
 51:[[1,'film teacher']],
 53:[[0,null]],
 56:[[2,'a little room in the plan']],
 70:[[-1,'thank her for','her']],
 77:[[-1,'My dad’s car is right there.']],
 80:[[-1,'I only broke','only'],[-1,'Only?']],
 94:[[1,'a tiny silver bell under the seat']],
 96:[[0,'a lot easier','easier'],[2,'the easy idea','easy']],
 97:[[0,'12'],[0,'30']],
 99:[[1,'I love music']],
 106:[[-1,'But the game doesn’t start until four.']],
 112:[[2,'Same shelf'],[2,'different story']],
 115:[[2,'a different clock']]
}
function sourceRanges(text,num,part){
 if(currentBook!==2||!sourceCues[num])return []
 let ranges=[]
 for(let [p,context,target] of sourceCues[num]){
  if(p!==part)continue
  context??=text
  const start=text.indexOf(context)
  if(start<0||start!==text.lastIndexOf(context))continue
  target??=context
  const at=context.indexOf(target)
  if(at>=0)ranges.push([start+at,start+at+target.length])
 }
 return ranges.sort((a,b)=>a[0]-b[0])
}
function sourceMarkup(text,num,part){
 let html='',pos=0
 for(const [a,b] of sourceRanges(text,num,part)){
  const tag=part==='figure'?'tspan':'u'
  html+=text.slice(pos,a)+'<'+tag+' class="examCue">'+text.slice(a,b)+'</'+tag+'>'
  pos=b
 }
 return html+text.slice(pos)
}
function questionText(i){return sourceMarkup(Q[i].q,i+1,-1).replace(' / ','<br>')}

// Move only the reading pane. Keep the underline in the text during scrolling and review.
function locateSource(num){
 const pane=document.querySelector('.work .reader')
 if(!pane)return
 const shell=pane.querySelector('.shell-map')
 if(shell){
  // On short screens bring the map and its legend into view as a unit.
  requestAnimationFrame(()=>{
   if(!shell.isConnected||pane.scrollTop>0)return
   const r=shell.getBoundingClientRect()
   if(r.bottom>innerHeight||r.bottom>pane.getBoundingClientRect().bottom)
    shell.scrollIntoView({block:innerHeight<550?'center':'nearest',inline:'nearest'})
  })
  return
 }
 const cues=[...pane.querySelectorAll('.examCue')]
 if(!cues.length)return
 function locate(index){
  if(!pane.isConnected)return
  const r=pane.getBoundingClientRect(),first=cues[index].getBoundingClientRect()
  const last=index===0?cues.at(-1).getBoundingClientRect():first
  const h=pane.clientHeight
  const end=last.bottom-first.top<h-42?last.bottom:first.bottom
  let top=first.top-Math.max(20,(h-(end-first.top))/2)
  const heading=num===56&&pane.querySelector('.letter')
  if(heading){
   const y=heading.getBoundingClientRect().top
   if(end-y<h-54)top=Math.min(top,y-12)
  }
  pane.scrollTop+=top-r.top
 }
 const btn=document.createElement('button')
 btn.type='button';btn.className='cueJump'
 btn.textContent=num===56?'看畫線處 · A 篇 Lin 第 2 段':cues.length===1?'看原文畫線處':'逐一看畫線處 · 共 '+cues.length+' 處'
 let next=0
 btn.onclick=()=>{locate(next);next=(next+1)%cues.length}
 document.querySelector('.work .quiz .eyebrow').append(btn)
 locate(0)
 const initial=pane.scrollTop
 document.fonts.ready.then(()=>{if(pane.scrollTop===initial)locate(0)})
}

const shellBayLegend='Each number in a black circle shows how many minutes it takes to walk between two places.'
function readVisual(id,num){
 const imgs=photoIds[id]||[]
 const scene=(h,v)=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 '+h+'" fill="#171717" font-family="'+engFace+'" font-weight="700">'+v+'</svg>'
 const photo=(name,x,y,w,h,fit='slice')=>'<image x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" preserveAspectRatio="xMidYMid '+fit+'" href="'+plates[name]+'"/>'
 const label=(x,y,v,size=24,anchor='middle',color='#141414')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" text-anchor="'+anchor+'" fill="'+color+'">'+v+'</text>'
 const block=(x,y,w,h,fill='#fff',stroke='none',r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="2" rx="'+r+'"/>'
 const road=(d,color='#252525',w=3,dash='')=>'<path d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="'+dash+'"/>'
 const circle=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
 if(id==41){
 let ways='M112 90H360V299H112V90 M360 299H608V90 M360 299V485'
 let v=block(0,0,720,526,'#f3f2ec')+road(ways,'#55564e',15)+road(ways,'#fff',10)+road(ways,'#464640',2,'4 6')
 v+=road('M446 90H524','#252525',22)+road('M446 90H524','#fff',15)+road('M446 90H524','#8e8e8e',14,'2 6')
 v+=label(484,39,'Bridge',18)+label(484,64,'closed',18)+road('M472 78L496 102M472 102L496 78','#151515',6)
 for(let [j,c] of ['Shop','Café','Aquarium','Garden','Fountain','Lake'].entries()){
 let x=24+j%3*248,y=16+Math.floor(j/3)*210
 v+=block(x-4,y-4,184,156,'white','#343434',7)+photo(imgs[j],x,y,176,108)+label(x+88,y+140,c,26)
 }
 for(let [x,y,t] of [[236,90,3],[112,196,5],[360,196,4],[608,196,3],[236,299,5],[484,299,6],[360,405,2]]){
 v+=circle(x,y,21,'#303630')+label(x,y+9,t,26,'middle','white')
 }
 v+=block(257,442,206,53,'#252b29','none',8)+label(360,478,'South Gate',28,'middle','white')
 v+=road('M608 497V427M592 450L608 424L624 450','#222',5)+label(608,414,'N',30)
 v+='<g role="img" aria-label="Example: 2 = 2 minutes">'+circle(40,461,24,'#111')+label(40,471,'2',30,'middle','white')+label(73,471,'= 2 minutes',27,'start')+'</g>'
 return '<div class="shell-map">'+scene(526,v)+'<div class="shell-key" lang="en">'+shellBayLegend+'</div></div>'
 }
 if(id==44){
 return scene(538,block(0,0,720,538,'#f3f4f2')+photo('pier',8,8,315,237)+photo('mist',8,292,315,237)+label(344,47,'Jo   /   Before the trip',25,'start')+label(344,88,'“Look at Brighton Pier!',26,'start')+label(344,125,'What will you do there?”',26,'start')+label(344,172,'Eli    “Get a photo of the',25,'start')+label(344,204,'far end from the beach.',25,'start')+label(344,236,'I’ll send you one.”',25,'start')+road('M10 268H710','#aaa',2,'6 7')+label(344,345,'Eli   /   At the beach',25,'start')+label(344,400,sourceMarkup('“Some view!',num,'figure'),31,'start')+label(344,444,'Can you find the end',26,'start')+label(344,480,'for me?”',26,'start'))
 }
 if(id==46)return scene(237,photo('bread',0,0,396,188,'meet')+photo('apple',433,0,259,188,'meet')+label(197,225,'Sliced bread',27)+label(559,225,'Apple',27))
 if(id==53)return scene(372,photo('pulp',0,0,261,372)+[ 'Mix old paper with water','Spread the pulp in a frame','Cover with a second layer','Dry slowly in the air'].map((s,j)=>{let y=4+98*j;return block(279,y,438,66,'#f4f4f4','#333',7)+label(498,y+42,s,25)+(j==3?'':road('M498 '+(y+67)+'v26m-9 -9l9 9l9 -9','#171717',4))}).join(''))
 if(id==81)return scene(268,block(4,4,712,260,'#f9f8f3','#292921',10)+photo('ferry',14,14,225,240)+label(269,61,'ISLAND DAY PASS',33,'start')+label(269,115,'Sat, May 16    /    $75',29,'start')+road('M265 140H690','#222',2,'7 7')+label(269,184,'2 rides   •   1 person',27,'start')+label(269,228,'Valid on this date only',25,'start'))
 if(id==85){
 let v=photo('lib',0,0,190,115)+label(221,36,'Library visits by hour',29,'start')+block(223,69,28,26,'#242424')+label(265,92,'Thursday',24,'start')+block(468,69,28,26,'#d5d5d5','#222')+label(510,92,'Friday',24,'start')
 for(let a of [0,10,20,30])v+=road('M57 '+(450-9*a)+'H698',a?'#c3c3c3':'#232323',2)+label(31,458-9*a,a,21)
 for(let j=0;j<4;j++){
 let x=137+j*160
 v+=label(x,491,['09:00','10:00','11:00','12:00'][j],25)
 for(let k=0;k<2;k++){
 let count=[[12,16,22,24],[12,32,28,16]][k][j],y=450-count*9
 v+=block(x-52+k*57,y,47,450-y,k?'#d5d5d5':'#242424','#222')+label(x-29+k*57,y-8,count,25)
 }}
 return scene(504,v)
 }
 if(id==89){
 let v=photo('light',0,27,226,182)+label(113,248,'Lighthouse',27)+label(113,283,'B3',27)+label(113,343,'N',28)+road('M113 438V360M95 382L113 360L131 382','#222',5)
 for(let j=0;j<4;j++){
 let u=310+119*j
 v+=label(u,35,'ABCD'[j],27)+label(260,u-213,j+1,27)+road('M'+u+' 88V445M310 '+(u-222)+'H667','#454545',4)
 }
 for(let j=0;j<16;j++)v+=circle(310+j%4*119,88+119*Math.floor(j/4),7,'#111')
 for(let [x,y,s] of [[429,88,'Camp'],[548,88,'Rocks'],[429,326,'Light']])v+=block(x-49,y-22,98,44,'#222','none',6)+label(x,y+8,s,23,'middle','white')
 return scene(478,v+road('M534 252l28 28m-28 0l28 -28','#111',7)+label(576,273,'Closed',22,'start'))
 }
 if(!imgs.length)return ''
 if(id==48)return scene(370,photo('bird',0,0,720,370,'meet'))
 if(id==93)return scene(415,photo('old',0,0,720,415,'meet'))
 if(id==22)return scene(424,photo('bike',0,0,720,424,'meet'))
 return scene(284,photo(imgs[0],0,0,720,284))
}
function paper(id,num){
 if(currentBook===1)return legacyPaper(id)
 let [title,tag,...ps]=P[id],v=readVisual(+id,num)
 if(tag==='strip')ps=ps.slice(-1)
 let credit=v?'<a class="byline" target="_blank" rel="noopener" href="sources115.html#p'+(id==81?56:id)+'">'+(id==41?'虛構園區 · 各地實景示意':id==44?'同一碼頭 · 不同年代實拍':'情境實拍')+'  /  照片來源 ↗</a>':''
 return '<h2>'+title+'</h2><div class="graphic">'+v+'</div>'+credit+ps.map((s,j)=>'<p class="'+(/^[AB] •/.test(s)?'letter':/[\u3400-\u9fff]/.test(s)?'gloss':'')+'">'+sourceMarkup(s,num,j).replace(/\[(\d+)\]/g,'<strong>__($1)__</strong>')+'</p>').join('')
}
