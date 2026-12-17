const svg=(w,h,v)=>`<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" fill="#fff" stroke="#171717" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${v}</svg>`, box=(x,y,w,h,f='#fff',r=3)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`,line=(d,f='none')=>`<path d="${d}" fill="${f}"/>`,txt=(x,y,v,n=16)=>`<text x="${x}" y="${y}" text-anchor="middle" stroke="none" fill="black" font-family="Arial,sans-serif" font-weight="bold" font-size="${n}">${v}</text>`,circle=(x,y,r,f='#fff')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`
function listenPic(i,j){
 let v=line("M7 115H153")
 if(!i){
 let x=[42,42,106][j],y=[15,69,69][j]
 v+=box(28,12,9,102,'#aaa')+box(90,64,9,50,'#aaa')+box(24,55,79,10,'#ccc')+box(20,9,17,29,'#eee')+circle(x+19,y+1,6)+box(x,y,39,40,'#bbb',10)+box(x+5,y+19,29,17)+line('M'+(x+6)+' '+(y+25)+'h26')
 }else if(i==1){
 let x=[12,85,49][j]; for(let a of [[101,137],[21,59],[22,138]][j])v+=box(a-4,40,8,74,'#999')+line('M'+a+' 11l-16 37h7l-11 24h40l-11 -24h7Z','#ccc')
 v+=box(x+4,80,6,35,'#777')+box(x+52,80,6,35,'#777')+box(x,85,62,9,'#ddd')+box(x,62,62,16,'#eee')
 }else{
 ;[[56,31,80],[80,31,56],[31,80,56]][j].forEach((h,n)=>{let x=24+44*n;v+=box(x,115-h,23,h,'#ddd')+line('M'+(x+11)+' '+(115-h)+'v-7')+line('M'+(x+11)+' '+(109-h)+'q-11 -3 1 -19q11 16 -1 19','#555')+line('M'+(x+1)+' '+(118-h)+'q8 14 13 1t9 0')})
 }return svg(160,128,v)
}
function paper(id){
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
