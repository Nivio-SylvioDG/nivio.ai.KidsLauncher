// Spelhal: acht spelletjes met elk 99 levels. Gebruikt de tekeningen, het geluid en de profielen uit index.html.
// Een level hangt enkel af van zijn nummer, dus elk kind krijgt op elk toestel dezelfde levels.
let arcadeAllowed=true
let arcadeEnter=()=>{},arcadeExit=()=>home(0)
const {openArcade,arcadeBack,arcadeSummary,arcadeEngine}=(()=>{
const LEVELS=99,PAGE=20,W=480,H=300
const style=document.createElement('style')
style.textContent=`
.hal .shelf .tile svg{height:11cqw;width:14cqw}
.hal .shelf .tile{padding:0}
#screen .hal .halRound{position:absolute;z-index:1;top:1.6cqw;width:6.8cqw;height:6.8cqw;border:0;border-radius:50%;padding:0;box-shadow:0 .5cqw #2d5a8f33}
#screen .hal .halRound:not(:active){background:#fff}
#screen .hal .halRound.back:not(:active){background:#ffe27a}
.halRound svg{width:3.6cqw;height:3.6cqw;fill:none;stroke:#23518a;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
.halRound.back svg{stroke:#8a4b00}
.halRound:active svg{stroke:#fff}
.halName{position:absolute;left:11cqw;top:1.7cqw;height:6.6cqw;display:flex;align-items:center;gap:1.4cqw;font-size:3cqw;background:#ffffffe8;border-radius:4cqw;padding:0 2.2cqw}
.halName small{font-size:2.3cqw;color:#205cae}
.halPath{position:absolute;right:11cqw;top:1.7cqw;height:6.6cqw;display:flex;align-items:center;gap:1cqw;background:#ffffffe8;padding:0 1.8cqw;border-radius:5cqw}
.halStar{fill:#dbe4ee;stroke:#b9c7d6;stroke-width:1.4;stroke-linejoin:round;width:4cqw;height:4cqw}
.got .halStar,.halStar.got{fill:#ffc83a;stroke:#e09a12}
.levels{position:absolute;inset:11cqw 4cqw 10cqw;display:grid;grid-template:repeat(4,1fr)/repeat(5,1fr);gap:1.4cqw}
#screen .levels button{border:.4cqw solid #fff;border-radius:2.4cqw;font-size:3.6cqw;padding:0;gap:.2cqw;box-shadow:0 .6cqw #2d5a8f44}
#screen .levels button.done:not(:active){background:linear-gradient(#9affdc,#42ddba)}
#screen .levels button.now:not(:active){background:linear-gradient(#ffe878,#ffbc37);box-shadow:0 0 0 .6cqw #ff6946}
#screen .levels button:disabled{background:#ffffff80!important;color:#5d7390;box-shadow:none;cursor:default}
.levels .halStar{width:1.9cqw;height:1.9cqw}
.levels span{display:flex;gap:.3cqw}
.console{position:absolute;inset:9.6cqw 2cqw 2cqw;border-radius:5cqw 5cqw 9cqw 5cqw;border:.5cqw solid #fff;background:linear-gradient(var(--t),var(--b));box-shadow:0 .9cqw var(--r);touch-action:none;display:flex;align-items:center;justify-content:space-between;padding:0 1.2cqw}
.g0{--t:#ffe878;--b:#ffbc37;--r:#df852c}.g1{--t:#9affdc;--b:#42ddba;--r:#179e95}.g2{--t:#ffbcc0;--b:#ff8494;--r:#cf5676}.g3{--t:#dfc4ff;--b:#b398ff;--r:#8260cc}
.side{width:16cqw;display:grid;place-items:center}
.bezel{background:#2b3354;border-radius:2.6cqw;padding:1.6cqw;line-height:0}
.bezel canvas{width:55cqw;height:34.375cqw;border-radius:1.2cqw;touch-action:none}
.pad{width:15.6cqw;height:15.6cqw;display:grid;grid-template:repeat(3,1fr)/repeat(3,1fr)}
#screen .pad button{background:#2b3354!important;color:#fff;border:0;border-radius:0;font-size:2.8cqw;padding:0;touch-action:none;translate:none}
#screen .pad button.on{background:#5468a8!important}
#screen .pad button[hidden]{display:none}
#screen .pad [data-k=left]{grid-area:2/1;border-radius:1.6cqw 0 0 1.6cqw}#screen .pad [data-k=right]{grid-area:2/3;border-radius:0 1.6cqw 1.6cqw 0}
#screen .pad [data-k=up]{grid-area:1/2;border-radius:1.6cqw 1.6cqw 0 0}#screen .pad [data-k=down]{grid-area:3/2;border-radius:0 0 1.6cqw 1.6cqw}
.pad i{grid-area:2/2;background:#2b3354}
#screen .hal .act{width:14cqw;height:14cqw;border:0;border-radius:50%;background:#ff5a4d!important;color:#fff;font-size:2.3cqw;box-shadow:0 .9cqw #b3322b;touch-action:none;translate:none}
#screen .hal .act.on{translate:0 .6cqw;box-shadow:0 .3cqw #b3322b}
.act svg{width:5cqw;height:5cqw;fill:none;stroke:#fff;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
.halOver{position:absolute;inset:0;z-index:2;background:#20355ab0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2cqw}
.halOver h2{margin:0;font-size:6cqw;color:#ff6946;paint-order:stroke fill;-webkit-text-stroke:1.2cqw #fff}
.halOver .big{display:flex;gap:2cqw}.halOver .big .halStar{width:9cqw;height:9cqw}
.halOver .choices{display:flex;gap:2cqw}
#screen .halOver .tile{flex:0 0 23cqw;height:10cqw;font-size:2.8cqw}
#screen .pager .hallButton{background:linear-gradient(#ff8d6b,#ff6946);color:#fff}
#screen .pager .hallButton:not(:active){background:#c93f1f}
@media(prefers-reduced-motion:no-preference){.halOver .big .got{animation:pop2 .5s both}@keyframes pop2{0%{scale:0}70%{scale:1.2}}}
`
document.head.append(style)

const STAR=on=>'<svg class="halStar'+(on?' got':'')+'" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.5 7 1-5 5 1 6.5-6-3-6 3 1-6.5-5-5 7-1z"/></svg>'
const glyph=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'
const HOUSE=glyph('M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10'),BACK=glyph('M15 5l-7 7 7 7'),PAUSE=glyph('M8 5v14M16 5v14')
const UP='M12 20V5M5 12l7-7 7 7'
const COL=['#427bef','#fa5757','#35b67a','#ffb52e','#8155db','#ff7ab0','#19b5c4']
const friend=()=>profiles[active].character

// Voortgang: per spel een tekst met het aantal sterren van elk voltooid level.
function progress(){
 const child=profiles[active]
 if(!child.arcade||typeof child.arcade!=='object')child.arcade={}
 for(const g of GAMES)if(typeof child.arcade[g.id]!=='string'||!/^[0-3]{0,99}$/.test(child.arcade[g.id]))child.arcade[g.id]=''
 return child.arcade
}
function record(g,n,stars){
 const p=progress(),s=p[g.id]
 if(n<=s.length)p[g.id]=s.slice(0,n-1)+Math.max(stars,Number(s[n-1]))+s.slice(n)
 else if(n===s.length+1)p[g.id]=s+stars
 save()
}
const arcadeSummary=()=>{const p=progress();return GAMES.map(g=>({name:g.name,done:p[g.id].length,stars:[...p[g.id]].reduce((a,c)=>a+Number(c),0)}))}

function random(seed){
 let a=seed*2654435761>>>0
 return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
}

// Tekenhulp
const cache={}
function sprite(key,make){
 if(!cache[key]){
  const css='<style>.picture-buddy [fill="black"]{fill:#302956}.picture-buddy .accent,.picture-buddy .feet,.picture-buddy .accent [fill="black"]{fill:var(--accent)}.picture-buddy .patch{fill:#ffefcf}.picture-buddy .patch path{fill:#302956}</style>'
  const s=make().replace(/^<span[^>]*>/,'').replace(/<\/span>$/,'').replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" ').replace('viewBox="0 0 100 100"','viewBox="-8 -8 116 116"').replace(/(<svg[^>]*>)/,'$1'+css)
  cache[key]=new Image();cache[key].src='data:image/svg+xml,'+encodeURIComponent(s)
 }
 return cache[key]
}
function put(c,img,x,y,s,flip,rot=0){
 if(!img.complete||!img.naturalWidth)return
 c.save();c.translate(x,y);c.rotate(rot);if(flip)c.scale(-1,1);c.drawImage(img,-s/2,-s/2,s,s);c.restore()
}
const pal=pose=>sprite(pose+friend(),()=>buddy(pose,friend())),pic=n=>sprite('i'+n,()=>icon(n))
const box=(c,x,y,w,h,r,col)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
const disc=(c,x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
const block=(c,x,y,s,col)=>{box(c,x+1,y+1,s-2,s-2,5,col);box(c,x+4,y+4,s-8,5,2.5,'#ffffff80')}
const fade=(c,a,b)=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,W,H)}
const say=(c,t,x,y,size=16,col='#20355a',al='center')=>{c.font='900 '+size+'px ui-rounded,"Arial Rounded MT Bold",sans-serif';c.textAlign=al;c.fillStyle=col;c.fillText(t,x,y)}
const beep=blip

const keys={}
let game=null,current=0,number=1,stars=0,paused=false,done=false,ctx,canvas,raf,last=0,where='hall'
function star(n){
 n=Math.min(3,n);if(n<=stars)return
 stars=n;sfx('ster')
 screenBox.querySelectorAll('.halPath .halStar').forEach((s,i)=>s.classList.toggle('got',i<stars))
}
function finish(){
 if(done)return
 done=true;record(GAMES[current],number,stars);setTimeout(()=>sfx('fanfare'),250)
 const mine=game
 setTimeout(()=>{if(game===mine&&canvas.isConnected)overlay(true)},600)
}

// 1. Vallende blokjes
function blokjes(n,R,mix){
 const C=8,ROWS=10,S=28,X=128,Y=10,goal=n<=15?3:n<=50?6:9,speed=mix(1,.28)
 const small=[[[1]],[[1,1]],[[1,1,1]],[[1,1],[1,1]],[[1,0],[1,1]]]
 const mid=[[[1,1],[1,1]],[[0,1,0],[1,1,1]],[[1,0,0],[1,1,1]],[[0,0,1],[1,1,1]]]
 const full=[[[1,1,1,1]],...mid,[[0,1,1],[1,1,0]],[[1,1,0],[0,1,1]]]
 const pool=n<=12?small:n<=35?[...small,...mid]:full
 const empty=()=>Array(C).fill(null)
 let grid=Array.from({length:ROWS},empty),p,next=make(),t=0,rep=0,flash=[],note=0,lines=0
 for(let j=0;j<Math.min(4,Math.floor(n/12));j++){const hole=Math.floor(R()*C),two=Math.floor(R()*C);grid[ROWS-1-j]=empty().map((_,i)=>i===hole||i===two?null:'#a9b8cc')}
 function make(){const i=Math.floor(Math.random()*pool.length);return{m:pool[i],col:COL[i%COL.length],x:0,y:0}}
 const hit=(m,x,y)=>m.some((r,j)=>r.some((v,i)=>v&&(x+i<0||x+i>=C||y+j>=ROWS||grid[y+j]?.[x+i])))
 function spawn(){
  p=next;p.x=Math.floor((C-p.m[0].length)/2);p.y=0;next=make();t=0;keys.down=false
  if(hit(p.m,p.x,p.y)){grid=grid.map(empty);note=2;sfx('oei')}
 }
 const move=d=>{if(!flash.length&&!hit(p.m,p.x+d,p.y))p.x+=d}
 function drop(){
  if(!hit(p.m,p.x,p.y+1)){p.y++;return}
  p.m.forEach((r,j)=>r.forEach((v,i)=>{if(v)grid[p.y+j][p.x+i]=p.col}));sfx('plof')
  flash=grid.flatMap((r,j)=>r.every(Boolean)?[j]:[])
  if(flash.length){t=-.35;lines+=flash.length;sfx('rij');star(Math.floor(lines/goal*3))}else spawn()
 }
 spawn()
 return{
  test:{line(){grid=grid.map(empty);grid[ROWS-1]=Array(C).fill('#427bef');grid[ROWS-1][0]=null;p={m:[[1]],col:'#fa5757',x:0,y:ROWS-1};drop()},full(){grid=grid.map(()=>Array(C).fill('#427bef'));spawn();return grid.flat().every(v=>!v)},goal},
  press(k){
   if(k==='left'||k==='right'){move(k==='left'?-1:1);rep=-.25}
   if(k==='a'&&!flash.length){
    const m=p.m[0].map((_,i)=>p.m.map(r=>r[i]).reverse())
    for(const d of [0,-1,1,-2])if(!hit(m,p.x+d,p.y)){p.m=m;p.x+=d;beep(440,520,.05);break}
   }
  },
  update(dt){
   t+=dt;note-=dt
   if(flash.length){if(t>=0){grid=grid.filter((_,j)=>!flash.includes(j));while(grid.length<ROWS)grid.unshift(empty());flash=[];if(lines>=goal)finish();else spawn()}return}
   if(keys.left||keys.right){rep+=dt;if(rep>.09){rep=0;move(keys.left?-1:1)}}
   if(t>(keys.down?.06:speed)){t=0;drop()}
  },
  draw(c){
   c.fillStyle='#d9ecff';c.fillRect(0,0,W,H);box(c,X-5,Y-5,C*S+10,ROWS*S+10,10,'#fff')
   for(let j=0;j<ROWS;j++)for(let i=0;i<C;i++){box(c,X+i*S+1,Y+j*S+1,S-2,S-2,5,'#eef4fb');if(grid[j][i])block(c,X+i*S,Y+j*S,S,flash.includes(j)?'#ffe27a':grid[j][i])}
   if(!flash.length&&!done){
    let g=p.y;while(!hit(p.m,p.x,g+1))g++
    p.m.forEach((r,j)=>r.forEach((v,i)=>v&&box(c,X+(p.x+i)*S+1,Y+(g+j)*S+1,S-2,S-2,5,'#c3d3e6')))
    p.m.forEach((r,j)=>r.forEach((v,i)=>v&&block(c,X+(p.x+i)*S,Y+(p.y+j)*S,S,p.col)))
   }
   say(c,'Straks',416,40);next.m.forEach((r,j)=>r.forEach((v,i)=>v&&block(c,416-r.length*11+i*22,56+j*22,22,next.col)))
   say(c,'Rijen',416,190);say(c,Math.min(lines,goal)+' / '+goal,416,216,22,'#205cae')
   put(c,pal(flash.length?'jump':'point'),62,236,104)
   if(note>0){box(c,X+12,120,200,44,14,'#fff');say(c,'We ruimen even op!',240,148)}
  }}
}

// 2. Lopen en springen
function hop(n,R,mix){
 const T=30,ground=[],plat=[],spots=[],snails=[],V=145
 let h=8
 const flat=k=>{for(let i=0;i<k;i++)ground.push(h)},hole=k=>{for(let i=0;i<k;i++)ground.push(99)}
 const spot=(x,y)=>spots.push({x:x*T+15,y:y*T+15})
 flat(6)
 const count=6+Math.floor(n/9)
 let previous=''
 for(let s=0;s<count;s++){
  let kinds=['gap','gap','cloud',h>6?'up':'down',h<8?'down':'cloud']
  if(n>8)kinds.push('snail','snail')
  if(n>20)kinds.push('bridge','bridge')
  if(n>30)kinds.push('double')
  kinds=kinds.filter(k=>k!==previous)
  const kind=kinds[Math.floor(R()*kinds.length)],x=ground.length
  previous=kind
  if(kind==='gap'){const w=n>14&&R()<.3+n/140?3:2;hole(w);spot(x+(w-1)/2,h-3);flat(4)}
  else if(kind==='up'){h-=n>40&&h===8&&R()<.4?2:1;flat(5);spot(x+2,h-3)}
  else if(kind==='down'){h++;flat(5);spot(x+3,h-3)}
  else if(kind==='cloud'){flat(8);plat.push([x+3,3,h-2]);spot(x+4,h-3)}
  else if(kind==='double'){flat(12);plat.push([x+3,3,h-2],[x+7,3,h-4]);spot(x+8,h-5)}
  else if(kind==='bridge'){hole(2);plat.push([x+2,3,h-1]);hole(3);hole(2);spot(x+3,h-3);flat(4)}
  else{flat(9);snails.push({x:(x+4)*T,a:(x+2)*T,b:(x+7)*T,d:1,v:mix(18,45)});spot(x+4.5,h-3)}
 }
 flat(8)
 const N=ground.length,chosen=[Math.floor(count/6),Math.floor(count/2),Math.floor(count*5/6)]
 const got=chosen.map(i=>spots[i]),apples=spots.filter((_,i)=>!chosen.includes(i))
 const solid=(x,y)=>x<0||x>=N||y>=ground[x]||plat.some(p=>y===p[2]&&x>=p[0]&&x<p[0]+p[1])
 const p={x:60,y:ground[0]*T-13,vx:0,vy:0,on:false,face:1,safe:60,bub:0,hurt:0,co:0};let cam=0,eaten=0,time=0
 const w=11,hh=13,hits=(x,y)=>[x-w,x+w].some(a=>[y-hh,y,y+hh-.01].some(b=>solid(Math.floor(a/T),Math.floor(b/T))))
 const sky=[['#8bd8ff','#fffbe0','#a5dfae'],['#ffc6a0','#fff6dc','#f0c98f'],['#c0b2ff','#fff1fb','#b9b4ec'],['#8fe3e0','#fdffe6','#9bd6b9']][Math.floor((n-1)/5)%4]
 return{
  test:{p,N,T,solid,got,ground,hits,snails},
  press(k){if(k==='a'&&p.co>0&&!p.bub){p.vy=-345;p.co=0;sfx('spring')}},
  update(dt){
   time+=dt;p.hurt-=dt
   const want=p.hurt>.3?p.vx:(keys.right?V:0)-(keys.left?V:0)
   p.vx=want;if(want&&p.hurt<=.3)p.face=Math.sign(want)
   const nx=p.x+p.vx*dt;if(!hits(nx,p.y))p.x=nx
   p.vy=p.bub?55:Math.min(420,p.vy+820*dt)
   const ny=p.y+p.vy*dt;p.on=false;p.co-=dt
   if(!hits(p.x,ny))p.y=ny
   else if(p.vy>0){p.y=Math.floor((ny+hh)/T)*T-hh;p.on=true;p.co=.1;p.vy=0;p.bub=0;const tx=Math.floor(p.x/T);if([-1,0,1].every(d=>ground[tx+d]<99))p.safe=tx*T+15}
   else p.vy=0
   if(p.y>H+40){p.x=p.safe;p.y=30;p.vy=0;p.bub=1;sfx('oei')}
   for(const s of got)if(!s.hit&&Math.hypot(s.x-p.x,s.y-p.y)<27){s.hit=true;star(stars+1)}
   for(const a of apples)if(!a.hit&&Math.hypot(a.x-p.x,a.y-p.y)<25){a.hit=true;eaten++;sfx('hap')}
   for(const s of snails){
    s.x+=s.d*s.v*dt;if(s.x<s.a||s.x>s.b){s.d*=-1;s.x=Math.max(s.a,Math.min(s.b,s.x))}
    const top=ground[Math.floor(s.x/T)]*T
    if(p.hurt<=0&&!p.bub&&Math.abs(s.x-p.x)<22&&p.y+hh>top-18&&p.y<top){
     if(p.vy>40){p.vy=-300;s.hide=1.5;sfx('spring')}else if(!(s.hide>0)){p.hurt=.6;p.vx=Math.sign(p.x-s.x||1)*130;p.vy=-160;sfx('oei')}
    }
    s.hide-=dt
   }
   cam+=(Math.max(0,Math.min(N*T-W,p.x-190))-cam)*Math.min(1,dt*8)
   if(p.x>(N-4)*T)finish()
  },
  draw(c){
   fade(c,sky[0],sky[1])
   c.fillStyle=sky[2];for(let i=0;i<16;i++){c.beginPath();c.ellipse(i*170-cam*.4,270,120,80+i%3*22,0,0,7);c.fill()}
   c.fillStyle='#fff';for(let i=0;i<10;i++){const x=i*210-cam*.2;c.beginPath();c.ellipse(x,46+i%3*18,34,11,0,0,7);c.ellipse(x+6,38+i%3*18,17,15,0,0,7);c.fill()}
   c.save();c.translate(-Math.round(cam),0)
   for(let i=0;i<N;i++)if(ground[i]<99){const y=ground[i]*T;c.fillStyle='#b9814f';c.fillRect(i*T,y,T+1,H-y);c.fillStyle='#4fbe6d';c.fillRect(i*T,y,T+1,10);c.fillStyle='#a36d3f';c.fillRect(i*T+8+i%2*8,y+18,6,5)}
   for(const [x,k,y] of plat){box(c,x*T,y*T,k*T,22,11,'#fff');box(c,x*T+4,y*T+14,k*T-8,8,4,'#c9def0')}
   for(const a of apples)if(!a.hit)put(c,pic('appel'),a.x,a.y,24)
   for(const s of got)if(!s.hit)put(c,pic('ster'),s.x,s.y+Math.sin(time*3)*3,36)
   const fx=(N-3)*T,fy=ground[N-1]*T;box(c,fx,fy-120,6,120,3,'#8a5a34');c.fillStyle='#fa5757';c.beginPath();c.moveTo(fx+6,fy-118);c.lineTo(fx+50,fy-100);c.lineTo(fx+6,fy-82);c.fill()
   for(const s of snails){const y=ground[Math.floor(s.x/T)]*T
    if(!(s.hide>0)){box(c,s.x-15,y-8,30,8,4,'#ffd9a0');disc(c,s.x+s.d*14,y-13,6,'#ffd9a0');disc(c,s.x+s.d*16,y-14,1.8,'#302548')}
    disc(c,s.x,y-11,11,'#8155db');c.strokeStyle='#dfc4ff';c.lineWidth=3;c.beginPath();c.arc(s.x,y-11,5,0,5);c.stroke()}
   const walk=p.on&&p.vx
   put(c,pal(done||!p.on?'jump':'wave'),p.x,p.y-6+(walk?Math.abs(Math.sin(time*14))*-3:0),46,p.face<0,walk?Math.sin(time*14)*.07:0)
   if(p.bub){c.strokeStyle='#fff';c.lineWidth=3;disc(c,p.x,p.y-5,29,'#ffffff50');c.stroke()}
   c.restore();put(c,pic('appel'),22,22,26);say(c,String(eaten),40,28,17,'#20355a','left')
  }}
}

const DIR={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}
const same=(a,b)=>a[0]===b[0]&&a[1]===b[1]

// 3. Slang
function slang(n,R,mix){
 const C=16,ROWS=10,S=30,fruit=['appel','peer','wortel','kaas'],goal=n<=10?6:n<=40?9:n<=70?12:15,speed=mix(.32,.13)
 let body=[[5,5],[4,5],[3,5]],d=[1,0],queue=[],t=0,eaten=0,food,kind=0,oops=0
 // Struiken raken elkaar nooit, dus naast een struik is er altijd een uitweg.
 const bushes=[],apart=(a,b,s)=>{const v=Math.abs(a-b);return Math.min(v,s-v)}
 for(let i=0;i<400&&bushes.length<Math.min(14,Math.floor(n/5));i++){
  const b=[Math.floor(R()*C),Math.floor(R()*ROWS)]
  if((b[1]===5&&b[0]<10)||bushes.some(o=>apart(o[0],b[0],C)<2&&apart(o[1],b[1],ROWS)<2))continue
  bushes.push(b)
 }
 const bush=c=>bushes.some(b=>same(b,c))
 function place(){const free=[];for(let y=1;y<ROWS-1;y++)for(let x=1;x<C-1;x++)if(!bush([x,y])&&!body.some(b=>same(b,[x,y])))free.push([x,y]);food=free[Math.floor(Math.random()*free.length)];kind=(kind+1)%fruit.length}
 place()
 return{
  test:{state:()=>({head:body[0],d,food,length:body.length}),bush,bushes,C,ROWS,goal},
  press(k){const v=DIR[k],prev=queue.at(-1)||d;if(v&&queue.length<2&&!(v[0]===-prev[0]&&v[1]===-prev[1])&&!same(v,prev))queue.push(v)},
  update(dt){
   t+=dt;oops-=dt;if(t<speed)return
   t=0;d=queue.shift()||d
   const head=[(body[0][0]+d[0]+C)%C,(body[0][1]+d[1]+ROWS)%ROWS]
   if(bush(head)){oops=.5;return}
   if(n>20){const i=body.findIndex(b=>same(b,head));if(i>0&&i<body.length-1){body=body.slice(0,Math.max(3,i));oops=1;sfx('oei')}}
   body.unshift(head)
   if(same(head,food)){eaten++;sfx('hap');place();star(Math.floor(eaten/goal*3));if(eaten>=goal)finish()}else body.pop()
  },
  draw(c){
   for(let y=0;y<ROWS;y++)for(let x=0;x<C;x++){c.fillStyle=(x+y)%2?'#b8ea8a':'#c8f29d';c.fillRect(x*S,y*S,S,S)}
   for(const [x,y] of bushes){disc(c,x*S+10,y*S+18,9,'#23875b');disc(c,x*S+20,y*S+18,9,'#23875b');disc(c,x*S+15,y*S+11,10,'#2fa36f');disc(c,x*S+12,y*S+9,2.5,'#ff7ab0');disc(c,x*S+20,y*S+17,2.5,'#ff7ab0')}
   put(c,pic(fruit[kind]),food[0]*S+15,food[1]*S+15,36)
   const [coat,accent]=coats[friend()]
   for(let i=body.length-1;i>0;i--){const [x,y]=body[i];c.strokeStyle='#302548';c.lineWidth=2;disc(c,x*S+15,y*S+15,Math.max(9,13-i*.25),i%2?coat:accent);c.stroke()}
   put(c,pal(oops>0?'think':'wave'),body[0][0]*S+15,body[0][1]*S+13,46,d[0]<0)
   box(c,6,6,74,24,12,'#ffffffd0');say(c,eaten+' / '+goal,43,24,15)
  }}
}

// Symmetrisch patroon voor muren en ballonnen
function pattern(rows,cols,R,full,least){
 for(;;){
  const m=Array.from({length:rows},()=>{const half=Array.from({length:Math.ceil(cols/2)},()=>full||R()<.72);return Array.from({length:cols},(_,i)=>half[Math.min(i,cols-1-i)])})
  if(m.flat().filter(Boolean).length>=least)return m
 }
}

// 4. Bal en muur
function muur(n,R,mix){
 const pw=mix(130,78),sp=mix(160,265),rows=3+Math.floor(mix(0,3.99)),PY=262,net=n<=20
 const bricks=[];pattern(rows,8,R,n<=3,10).forEach((r,j)=>r.forEach((v,i)=>v&&bricks.push({x:10+i*58,y:14+j*24,col:COL[(j*2+i)%COL.length],hp:n>=15&&R()<mix(.05,.4)?2:1})))
 const total=bricks.length;let px=W/2,b={x:px,y:PY-9,vx:0,vy:0,held:true},target=null,think=0
 const aim=a=>{b.vx=Math.sin(a)*sp;b.vy=-Math.cos(a)*sp}
 return{
  test:{b,bricks,move(x){target=x}},
  press(k){if(k==='a'&&b.held){b.held=false;aim(Math.random()<.5?-.45:.45);beep(330,500,.1)}},
  drag(x){target=x},
  update(dt){
   think-=dt
   if(target!==null)px+=(target-px)*Math.min(1,dt*18)
   if(keys.left||keys.right){target=null;px+=(keys.right?1:-1)*340*dt}
   px=Math.max(pw/2,Math.min(W-pw/2,px))
   if(b.held){b.x=px;b.y=PY-9;return}
   for(let s=0;s<3;s++){
    const q=dt/3;b.x+=b.vx*q;b.y+=b.vy*q
    if(b.x<8){b.x=8;b.vx=Math.abs(b.vx)}if(b.x>W-8){b.x=W-8;b.vx=-Math.abs(b.vx)}if(b.y<8){b.y=8;b.vy=Math.abs(b.vy)}
    if(b.vy>0&&b.y>PY-9&&b.y<PY+10&&Math.abs(b.x-px)<pw/2+7){
     b.y=PY-9
     // De laatste steentjes zijn lastig: dan stuurt het plankje de bal zelf mee.
     const k=bricks[0];if(bricks.length<=3)aim(Math.max(-1.2,Math.min(1.2,Math.atan2(k.x+27-b.x,b.y-k.y-10))));else aim((b.x-px)/(pw/2)*.95+(Math.random()-.5)*.1)
     beep(300,360,.05)
    }
    const i=bricks.findIndex(k=>b.x>k.x-7&&b.x<k.x+61&&b.y>k.y-7&&b.y<k.y+27)
    if(i>=0){const k=bricks[i];if(b.x>k.x&&b.x<k.x+54)b.vy=(b.y>k.y+10?1:-1)*Math.abs(b.vy);else b.vx=(b.x>k.x+27?1:-1)*Math.abs(b.vx)
     beep(600,760,.06)
     if(--k.hp<=0){bricks.splice(i,1);star(Math.floor((total-bricks.length)/total*3))}
     if(!bricks.length){finish();return}}
   }
   if(net&&b.y>H-12&&b.vy>0){b.y=H-12;b.vy=-Math.abs(b.vy);beep(200,240,.05)}
   if(b.y>H+20){b.held=true;think=1.2;sfx('oei')}
  },
  draw(c){
   fade(c,'#cdb8ff','#fff3dc');if(net)box(c,0,H-7,W,12,4,'#4fbe6d')
   for(const k of bricks){box(c,k.x,k.y,54,20,6,k.col);box(c,k.x+5,k.y+4,44,4,2,'#ffffff80');if(k.hp>1){c.strokeStyle='#293963';c.lineWidth=3;c.beginPath();c.roundRect(k.x+1.5,k.y+1.5,51,17,5);c.stroke()}}
   put(c,pal(think>0?'think':b.held?'point':'wave'),px,PY+17,48)
   box(c,px-pw/2,PY,pw,12,6,'#293963');box(c,px-pw/2+6,PY+3,pw-12,3,1.5,'#7f93d6')
   if(!done){disc(c,b.x,b.y,8,'#fff');c.strokeStyle='#293963';c.lineWidth=3;c.stroke()}
   if(b.held&&!done)say(c,'Druk op de rode knop!',W/2,200,18)
  }}
}

// 5. Doolhof leegeten
function doolhof(n,R,mix){
 const C=15,ROWS=9,S=32,Y=6,open=new Set(),id=(x,y)=>y*C+x,free=(x,y)=>open.has(id(x,y))
 const dirs=Object.values(DIR),inside=(x,y)=>x>0&&y>0&&x<C-1&&y<ROWS-1
 const path=[[1,7]];open.add(id(1,7))
 while(path.length){
  const [x,y]=path.at(-1),next=dirs.filter(([a,b])=>inside(x+2*a,y+2*b)&&!free(x+2*a,y+2*b))
  if(!next.length){path.pop();continue}
  const [a,b]=next[Math.floor(R()*next.length)];open.add(id(x+a,y+b));open.add(id(x+2*a,y+2*b));path.push([x+2*a,y+2*b])
 }
 // Geen doodlopende gangen, zodat je altijd kunt ontsnappen.
 for(let y=1;y<ROWS;y+=2)for(let x=1;x<C;x+=2){
  const shut=dirs.filter(([a,b])=>inside(x+2*a,y+2*b)&&!free(x+a,y+b))
  while(shut.length&&dirs.filter(([a,b])=>free(x+a,y+b)).length<2){const [a,b]=shut.splice(Math.floor(R()*shut.length),1)[0];open.add(id(x+a,y+b))}
  if(shut.length&&R()<.12){const [a,b]=shut[0];open.add(id(x+a,y+b))}
 }
 const dots=new Set([...open].filter(i=>i!==id(1,7)&&(n>10||(i%C%2&&Math.floor(i/C)%2)))),total=dots.size
 const power=new Set(n>5?[id(1,1),id(13,3)]:[])
 const homes=[[13,1],[13,7],[7,1]].slice(0,n<6?0:n<25?1:n<60?2:3)
 const p={x:1,y:7,d:[0,0],t:0},ghosts=homes.map((h,i)=>({x:h[0],y:h[1],d:[0,0],t:0,h,col:['#ff7ab0','#19b5c4','#ffb52e'][i]}))
 let want=null,shy=0,oops=0,face=1,time=0;const gs=mix(1.5,3.3),chase=mix(.05,.55),ps=4.6
 const can=(e,d)=>d&&free(e.x+d[0],e.y+d[1]),pos=e=>[(e.x+e.d[0]*e.t)*S+S/2,Y+(e.y+e.d[1]*e.t)*S+S/2]
 function eat(){const i=id(p.x,p.y)
  if(power.delete(i)){shy=mix(7,4);sfx('ster')}
  if(dots.delete(i)){beep(700,760,.04);star(Math.floor((total-dots.size)/total*3));if(!dots.size)finish()}}
 function step(e,v,arrive,choose){
  if(!e.d[0]&&!e.d[1])choose()
  if(!e.d[0]&&!e.d[1])return
  e.t+=v
  if(e.t>=1){e.x+=e.d[0];e.y+=e.d[1];e.t-=1;arrive?.();choose();if(!e.d[0]&&!e.d[1])e.t=0}
 }
 return{
  test:{p,dots,free,ghosts,open},
  press(k){if(!DIR[k])return;want=DIR[k];if(p.t>0&&want[0]===-p.d[0]&&want[1]===-p.d[1]){p.x+=p.d[0];p.y+=p.d[1];p.d=want;p.t=1-p.t}},
  update(dt){
   time+=dt;shy-=dt;oops-=dt
   step(p,ps*dt,eat,()=>{if(can(p,want))p.d=want;else if(!can(p,p.d))p.d=[0,0]})
   if(p.d[0])face=p.d[0]
   for(const g of ghosts){
    step(g,(shy>0?gs*.6:gs)*dt,null,()=>{
     let o=dirs.filter(d=>can(g,d)&&!(d[0]===-g.d[0]&&d[1]===-g.d[1]));if(!o.length)o=dirs.filter(d=>can(g,d))
     const far=d=>Math.abs(g.x+d[0]-p.x)+Math.abs(g.y+d[1]-p.y)
     g.d=shy<=0&&Math.random()<chase?o.reduce((a,b)=>far(b)<far(a)?b:a):o[Math.floor(Math.random()*o.length)]
    })
    const [a,b]=pos(g),[x,y]=pos(p)
    if(Math.hypot(a-x,b-y)<19){
     Object.assign(g,{x:g.h[0],y:g.h[1],d:[0,0],t:0})
     if(shy>0)sfx('hap')
     else{Object.assign(p,{x:1,y:7,d:[0,0],t:0});want=null;oops=1.2;for(const o of ghosts)Object.assign(o,{x:o.h[0],y:o.h[1],d:[0,0],t:0});sfx('oei')}
    }
   }
  },
  draw(c){
   c.fillStyle='#fff6d8';c.fillRect(0,0,W,H)
   for(let y=0;y<ROWS;y++)for(let x=0;x<C;x++)if(!free(x,y))box(c,x*S+1,Y+y*S+1,S-2,S-2,9,(x+y)%2?'#5cc586':'#50b97a')
   for(const i of dots)disc(c,i%C*S+S/2,Y+Math.floor(i/C)*S+S/2,5,'#ff8f3c')
   for(const i of power)put(c,pic('ster'),i%C*S+S/2,Y+Math.floor(i/C)*S+S/2,30+Math.sin(time*5)*3)
   for(const g of ghosts){const [x,y]=pos(g),col=shy>0?(shy<1.5&&time*6%2<1?'#fff':'#a9c6f5'):g.col
    c.fillStyle=col;c.beginPath();c.arc(x,y-2,12,Math.PI,0);c.lineTo(x+12,y+12);for(let i=0;i<3;i++)c.arc(x+8-i*8,y+11,4,0,Math.PI);c.fill()
    for(const e of [-4.5,4.5]){disc(c,x+e,y-3,4,'#fff');disc(c,x+e+g.d[0]*1.5,y-3+g.d[1]*1.5,2,'#302548')}}
   const [x,y]=pos(p);put(c,pal(oops>0?'think':'wave'),x,y-1,38,face<0)
  }}
}

// 6. De weg en de rivier over
function oversteken(n,R,mix){
 const T=30,busy=2+Math.floor(mix(0,5.99)),rows=Array(10).fill(null),order=[1,2,3,4,5,6,7,8]
 for(let i=7;i>0;i--){const j=Math.floor(R()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
 for(const y of order.slice(0,busy)){
  const river=n>=20&&R()<.4,v=mix(34,100)*(.8+R()*.4)*(river?.65:1),dir=R()<.5?-1:1
  const len=river?mix(130,95):n>30&&R()<.35?64:42,gap=river?mix(45,65):mix(190,105)
  const k=Math.max(2,Math.floor((W+140)/(len+gap)))
  rows[y]={river,v:v*dir,len,k,span:Math.max((W+140),k*(len+gap)),o:R()*600,col:COL[Math.floor(R()*COL.length)]}
 }
 const at=(l,i,t)=>(((l.o+i*l.span/l.k+l.v*t)%l.span)+l.span)%l.span-l.len-10
 const on=(l,x,t,m)=>{for(let i=0;i<l.k;i++){const a=at(l,i,t);if(x>a-m&&x<a+l.len+m)return true}return false}
 // m: speling. Een auto raakt je met je lijf, op een boomstam telt je midden.
 const danger=(y,x,t)=>{const l=rows[y];return l?l.river?!on(l,x,t,-2):on(l,x,t,9):false}
 let x=W/2,y=9,time=0,trips=0,safe=[x,9],oops=0,hopT=1,from=[x,9],face=1,cheer=0
 function go([dx,dy]){
  if(oops>.7||hopT<.6)return
  const nx=Math.max(15,Math.min(W-15,x+dx*T)),ny=Math.max(0,Math.min(9,y+dy));if(nx===x&&ny===y)return
  from=[x,y];x=nx;y=ny;hopT=0;if(dx)face=dx;beep(300,420,.05)
 }
 return{
  test:{rows,danger,get x(){return x},get y(){return y},get time(){return time},get trips(){return trips}},
  press(k){go(k==='a'?DIR.up:DIR[k])},
  update(dt){
   time+=dt;oops-=dt;cheer-=dt;hopT=Math.min(1,hopT+dt*9)
   const l=rows[y]
   if(l?.river&&hopT>=1)x+=l.v*dt
   if(hopT>=1&&(danger(y,x,time)||x<6||x>W-6)){[x,y]=safe;from=[x,y];oops=1;sfx('oei');return}
   if(!l&&hopT>=1){safe=[Math.max(15,Math.min(W-15,x)),y]
    if(y===0){trips++;cheer=1;star(trips);if(trips>=3){finish();return}x=W/2;y=9;safe=[x,y];from=[x,y]}}
  },
  draw(c){
   for(let r=0;r<10;r++){const l=rows[r];c.fillStyle=!l?(r%2?'#a8e07c':'#9bd86f'):l.river?'#6cc7f2':'#6d7690';c.fillRect(0,r*T,W,T+1)
    if(!l){for(let i=0;i<8;i++)disc(c,(i*67+r*31)%W,r*T+8+i*7%16,2,['#fff','#ff7ab0','#fff497'][i%3]);continue}
    if(!l.river){c.fillStyle='#ffffff70';for(let i=0;i<12;i++)c.fillRect(i*42+6,r*T+28,20,2)}
    for(let i=0;i<l.k;i++){const a=at(l,i,time)
     if(l.river){box(c,a,r*T+4,l.len,22,11,'#a86d3e');box(c,a+10,r*T+10,l.len-34,3,1.5,'#c98f5d');disc(c,a+l.len-10,r*T+15,7,'#e0b182')}
     else{box(c,a+6,r*T+2,9,26,3,'#293963');box(c,a+l.len-15,r*T+2,9,26,3,'#293963');box(c,a,r*T+5,l.len,20,7,l.col);box(c,l.v>0?a+l.len-17:a+7,r*T+8,10,14,3,'#dff4ff')}}
   }
   put(c,pic('ster'),W/2,15,26);put(c,pic('ster'),W/2-70,15,20);put(c,pic('ster'),W/2+70,15,20)
   const e=hopT,px=from[0]+(x-from[0])*e,py=from[1]+(y-from[1])*e
   put(c,pal(oops>0?'think':cheer>0||e<1?'jump':'wave'),px,py*T+13-Math.sin(e*Math.PI)*9,42,face<0)
  }}
}

// 7. Ballonnen prikken vanuit een sterrenschip
function schip(n,R,mix){
 const cols=4+Math.floor(mix(0,4.99)),rows=1+Math.floor(mix(0,3.99)),targets=[]
 pattern(rows,cols,R,n<=5,Math.min(4,cols)).forEach((r,j)=>r.forEach((v,i)=>v&&targets.push({x:i*46,y:j*42,col:COL[(i+j)%COL.length],hp:n>25&&R()<mix(.05,.4)?2:1})))
 const total=targets.length,v=mix(24,85),twinkle=Array.from({length:40},()=>[R()*W,R()*H,R()*1.6+.5])
 let ox=(W-(cols-1)*46)/2,oy=36,dir=1,sx=W/2,shots=[],rocks=[],cool=0,stun=0,rock=2,target=null,time=0
 const shoot=()=>{if(cool>0||stun>0)return;cool=.32;shots.push({x:sx,y:250});beep(700,300,.08)}
 return{
  test:{targets,rocks,get x(){return sx},where:t=>[ox+t.x,oy+t.y],v,get dir(){return dir}},
  press(k){if(k==='a')shoot()},
  drag(x){target=x},
  update(dt){
   time+=dt;cool-=dt;stun-=dt
   if(stun<=0){if(target!==null)sx+=(target-sx)*Math.min(1,dt*14);if(keys.left||keys.right){target=null;sx+=(keys.right?1:-1)*250*dt}}
   sx=Math.max(24,Math.min(W-24,sx));if(keys.a)shoot()
   ox+=dir*v*dt
   if(targets.length){const l=Math.min(...targets.map(t=>t.x)),r=Math.max(...targets.map(t=>t.x)),low=Math.max(...targets.map(t=>t.y))
    if((dir>0&&ox+r>W-22)||(dir<0&&ox+l<22)){dir*=-1;if(oy+low<185)oy+=8}}
   for(const s of shots){s.y-=340*dt
    const i=targets.findIndex(t=>Math.abs(ox+t.x-s.x)<20&&Math.abs(oy+t.y-s.y)<20)
    if(i>=0){s.y=-99;const t=targets[i];if(--t.hp<=0){targets.splice(i,1);sfx('prik');star(Math.floor((total-targets.length)/total*3));if(!targets.length){finish();break}}else beep(500,560,.05)}}
   shots=shots.filter(s=>s.y>-10)
   if(n>=20&&targets.length){rock-=dt;if(rock<=0){rock=mix(3.4,1.3);const t=targets[Math.floor(Math.random()*targets.length)];rocks.push({x:ox+t.x,y:oy+t.y})}}
   for(const r of rocks){r.y+=mix(80,150)*dt;if(stun<=0&&Math.abs(r.x-sx)<24&&Math.abs(r.y-262)<20){r.y=999;stun=1.1;sfx('oei')}}
   rocks=rocks.filter(r=>r.y<H+20)
  },
  draw(c){
   fade(c,'#28275f','#7b5fc0');for(const [x,y,r] of twinkle)disc(c,x,y,r,'#ffffffb0')
   for(const t of targets){const x=ox+t.x,y=oy+t.y+Math.sin(time*2+t.x)*2
    c.strokeStyle='#ffffffa0';c.lineWidth=1.5;c.beginPath();c.moveTo(x,y+17);c.quadraticCurveTo(x+5,y+22,x,y+28);c.stroke()
    c.fillStyle=t.col;c.beginPath();c.ellipse(x,y,14,17,0,0,7);c.fill();if(t.hp>1){c.strokeStyle='#ffe27a';c.lineWidth=3;c.stroke()}
    c.fillStyle='#ffffff90';c.beginPath();c.ellipse(x-5,y-7,3,5,.5,0,7);c.fill()}
   for(const s of shots)put(c,pic('ster'),s.x,s.y,18)
   for(const r of rocks){disc(c,r.x,r.y,9,'#c5b8dd');disc(c,r.x-3,r.y-2,2.5,'#9a8bb8');disc(c,r.x+3,r.y+3,2,'#9a8bb8')}
   if(stun<=0||time*10%2<1){put(c,pal(stun>0?'think':done?'jump':'wave'),sx,252,44);c.fillStyle='#ffd447';c.beginPath();c.ellipse(sx,274,34,11,0,0,7);c.fill();for(const i of [-20,0,20])disc(c,sx+i,275,3.5,'#ff6946')}
  }}
}

// 8. Dozen duwen. Het level wordt achterstevoren gemaakt door dozen van hun plek te trekken, dus het is altijd oplosbaar.
function dozen(n,R,mix){
 const w=6+Math.floor(mix(0,4.99))+2,h=4+Math.floor(mix(0,2.99))+2,k=n<=8?1:n<=30?2:n<=60?3:4,aim=n<=8?1+n:Math.round(mix(8,45))
 const S=Math.floor(Math.min(42,H/h,W/w)),X=(W-w*S)/2,Y=(H-h*S)/2,dirs=Object.values(DIR),id=(x,y)=>y*w+x
 const pickOne=l=>l[Math.floor(R()*l.length)]
 function reach(walls,boxes,from){const seen=new Set([from]),q=[from];for(const c of q)for(const [a,b] of dirs){const i=c+a+b*w;if(!walls.has(i)&&!boxes.includes(i)&&!seen.has(i)){seen.add(i);q.push(i)}}return seen}
 function attempt(){
  const walls=new Set(),cells=[]
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!x||!y||x===w-1||y===h-1||R()<(n<4?0:mix(.03,.17)))walls.add(id(x,y));else cells.push(id(x,y))
  if(cells.length<k*3+4||reach(walls,[],cells[0]).size!==cells.length)return null
  const goals=[];while(goals.length<k){const c=pickOne(cells);if(!goals.includes(c))goals.push(c)}
  let boxes=[...goals],man=null,moves=[],lastBox=-1
  for(let s=0;s<aim*6&&moves.length<aim;s++){
   const seen=man===null?null:reach(walls,boxes,man),o=[]
   boxes.forEach((b,i)=>dirs.forEach(([a,c])=>{const d=a+c*w,one=b+d,two=one+d;if([one,two].every(v=>!walls.has(v)&&!boxes.includes(v))&&(!seen||seen.has(one)))o.push([i,d])}))
   if(!o.length)break
   const near=o.filter(v=>v[0]===lastBox&&v[1]!==-(moves.at(-1)?.[1]??0)&&v[1]!==moves.at(-1)?.[1])
   const [i,d]=near.length&&R()<.5?pickOne(near):pickOne(o)
   man=boxes[i]+2*d;boxes[i]+=d;lastBox=i;moves.push([boxes[i],-d])
  }
  const away=boxes.filter(b=>!goals.includes(b)).length
  return away?{walls,goals,boxes,man,moves:moves.reverse(),score:away*100+boxes.reduce((t,b,i)=>t+Math.abs(b%w-goals[i]%w)+Math.abs(Math.floor(b/w)-Math.floor(goals[i]/w)),0)}:null
 }
 let level=null;for(let i=0,good=0;i<3000&&good<(n<=8?1:12);i++){const a=attempt();if(a){good++;if(!level||a.score>level.score)level=a}}
 const {walls,goals,moves}=level;let boxes=[...level.boxes],man=level.man,past=[],rep=0,face=1,cheer=0,show=[man%w,Math.floor(man/w)]
 const placed=()=>goals.filter(g=>boxes.includes(g)).length
 function step(k){
  const v=DIR[k],d=v[0]+v[1]*w,to=man+d;if(v[0])face=v[0]
  if(walls.has(to))return
  const i=boxes.indexOf(to)
  if(i>=0){if(walls.has(to+d)||boxes.includes(to+d)){beep(180,160,.05);return}}
  past.push([man,[...boxes]]);if(past.length>500)past.shift()
  man=to
  if(i>=0){boxes[i]+=d;const ok=goals.includes(boxes[i]);sfx(ok?'plek':'plof');if(ok)cheer=.8;star(Math.floor(placed()/goals.length*3));if(placed()===goals.length)finish()}
 }
 return{
  test:{moves,w,walls,reach,state:()=>({man,boxes}),dirs},
  press(k){if(DIR[k]){step(k);rep=-.25}else if(past.length){[man,boxes]=past.pop();beep(400,300,.06)}},
  update(dt){cheer-=dt;const k=['left','right','up','down'].find(v=>keys[v]);if(k){rep+=dt;if(rep>.16){rep=0;step(k)}}
   show[0]+=(man%w-show[0])*Math.min(1,dt*20);show[1]+=(Math.floor(man/w)-show[1])*Math.min(1,dt*20)},
  draw(c){
   c.fillStyle='#cdeafc';c.fillRect(0,0,W,H);box(c,X-6,Y-6,w*S+12,h*S+12,14,'#fff')
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=id(x,y),a=X+x*S,b=Y+y*S
    if(walls.has(i)){box(c,a+1,b+1,S-2,S-2,8,'#7f93d6');box(c,a+5,b+5,S-10,5,2.5,'#ffffff60')}
    else{box(c,a+1,b+1,S-2,S-2,6,(x+y)%2?'#fff3d6':'#ffeec6');if(goals.includes(i)){c.strokeStyle='#ff6946';c.lineWidth=3;c.setLineDash([5,4]);c.beginPath();c.arc(a+S/2,b+S/2,S*.3,0,7);c.stroke();c.setLineDash([])}}}
   for(const i of boxes){const a=X+i%w*S,b=Y+Math.floor(i/w)*S,ok=goals.includes(i);box(c,a+3,b+3,S-6,S-6,6,ok?'#35b67a':'#c98a4b');c.strokeStyle=ok?'#c9ffe3':'#8a5a34';c.lineWidth=3;c.beginPath();c.roundRect(a+7,b+7,S-14,S-14,3);if(!ok){c.moveTo(a+8,b+8);c.lineTo(a+S-8,b+S-8)}else{c.moveTo(a+S*.32,b+S*.52);c.lineTo(a+S*.45,b+S*.65);c.lineTo(a+S*.7,b+S*.36)}c.stroke()}
   put(c,pal(cheer>0||done?'jump':'wave'),X+show[0]*S+S/2,Y+show[1]*S+S/2-2,S*1.15,face<0)
  }}
}

const inner=html=>html.replace(/^.*?<svg[^>]*>/,'<g fill="none" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">').replace(/<\/svg>.*$/,'</g>')
const sq=(x,y,c)=>'<rect x="'+x+'" y="'+y+'" width="28" height="28" rx="6" fill="'+c+'" stroke="#fff" stroke-width="4"/>'
const me=(x,y,s,pose='wave')=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+inner(buddy(pose,friend()))+'</g>'
const thing=(name,x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+iconShape(name)+'</g>'
const LR=['left','right'],ALL=['left','right','up','down']
const GAMES=[
 {id:'blokjes',name:'Blokjes',make:blokjes,pad:['left','right','down'],act:['Draai','M20 12a8 8 0 1 1-3-6.2M20 3v5h-5'],
  art:()=>sq(28,12,'#8155db')+sq(56,12,'#8155db')+sq(84,12,'#8155db')+sq(56,40,'#8155db')+sq(14,74,'#427bef')+sq(42,74,'#427bef')+sq(70,74,'#fa5757')+sq(98,74,'#35b67a')},
 {id:'hop',name:'Hop hop!',make:hop,pad:LR,act:['Spring',UP],
  art:()=>'<path d="M4 106V88Q20 78 36 88V106ZM90 106V62Q112 50 136 62V106Z" fill="#35b67a" stroke="#fff" stroke-width="4"/><path d="M26 74Q56 14 96 44" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="4 10" stroke-linecap="round"/>'+me(38,2,.52,'jump')},
 {id:'slang',name:'Smulslang',make:slang,pad:ALL,
  art:()=>[[18,86],[42,92],[64,80],[70,56]].map(p=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="14" fill="'+coats[friend()][0]+'" stroke="#fff" stroke-width="4"/>').join('')+me(52,4,.5)+thing('appel',104,30,.32)},
 {id:'muur',name:'Ballenmuur',make:muur,pad:LR,act:['Schiet',UP],
  art:()=>[0,1,2,3,4,5].map(i=>'<rect x="'+(10+i%3*41)+'" y="'+(8+(i>2)*24)+'" width="38" height="20" rx="6" fill="'+COL[i]+'" stroke="#fff" stroke-width="4"/>').join('')+'<circle cx="84" cy="74" r="9" fill="#fff" stroke="#293963" stroke-width="4"/><rect x="38" y="94" width="62" height="13" rx="6" fill="#293963" stroke="#fff" stroke-width="3"/>'},
 {id:'doolhof',name:'Hapdoolhof',make:doolhof,pad:ALL,
  art:()=>'<rect x="4" y="6" width="132" height="98" rx="12" fill="#35b67a" stroke="#fff" stroke-width="4"/><path d="M22 80H118V30H66V54H22" fill="none" stroke="#fff6d8" stroke-width="22" stroke-linejoin="round" stroke-linecap="round"/>'+[58,78,98,118].map(x=>'<circle cx="'+x+'" cy="80" r="4" fill="#ff8f3c"/>').join('')+me(6,52,.46)+'<path d="M80 42V28a11 11 0 0 1 22 0V42l-5-4-6 4-6-4Z" fill="#ff7ab0"/><circle cx="87" cy="28" r="3" fill="#302548"/><circle cx="96" cy="28" r="3" fill="#302548"/>'},
 {id:'oversteken',name:'Oversteken',make:oversteken,pad:ALL,act:['Hop',UP],
  art:()=>'<rect x="2" y="26" width="136" height="54" rx="8" fill="#6d7690" stroke="#fff" stroke-width="4"/><path d="M12 53H128" stroke="#fff" stroke-width="3" stroke-dasharray="12 9"/><rect x="82" y="32" width="42" height="17" rx="6" fill="#fa5757"/><rect x="14" y="58" width="38" height="17" rx="6" fill="#ffb52e"/>'+me(44,46,.56,'jump')},
 {id:'schip',name:'Sterrenschip',make:schip,pad:LR,act:['Schiet',UP],
  art:()=>[[26,22,'#fa5757'],[70,16,'#ffb52e'],[114,22,'#35b67a']].map(p=>'<ellipse cx="'+p[0]+'" cy="'+p[1]+'" rx="14" ry="17" fill="'+p[2]+'" stroke="#fff" stroke-width="4"/>').join('')+thing('ster',60,38,.2)+me(45,52,.5)+'<ellipse cx="70" cy="98" rx="42" ry="11" fill="#ffd447" stroke="#fff" stroke-width="3"/>'},
 {id:'dozen',name:'Dozen duwen',make:dozen,pad:ALL,act:['Terug','M9 7L4 12l5 5M4 12h10a5 5 0 0 1 0 10'],
  art:()=>me(0,34,.66)+'<rect x="66" y="50" width="48" height="48" rx="8" fill="#c98a4b" stroke="#fff" stroke-width="4"/><path d="M76 60h28v28h-28zl28 28" fill="none" stroke="#8a5a34" stroke-width="5"/><circle cx="118" cy="26" r="14" fill="none" stroke="#ff6946" stroke-width="5" stroke-dasharray="8 6"/>'}
]
const PADS={left:['◀','Links'],right:['▶','Rechts'],up:['▲','Omhoog'],down:['▼','Omlaag']}

function stop(){cancelAnimationFrame(raf);game=null;for(const k in keys)keys[k]=false}
const on=(q,f)=>{const e=screenBox.querySelector(q);if(e)e.onclick=f}
let shelf=0
function hall(p=shelf){
 stop();where='hall';shelf=p
 const pages=Math.ceil(GAMES.length/4),done=progress()
 show('<div class="world hal">'+landscape(0)+'<button class="halRound back" style="left:2.4cqw" aria-label="Terug naar de leerspelletjes">'+HOUSE+'</button><div class="hill"></div><div class="say">Kies een<br>spelletje!</div><button class="plain" id="friend" aria-label="Speel met je figuurtje">'+companion('wave')+'</button><h1><b></b>in de Spelhal!</h1><div class="shelf">'+
 GAMES.slice(p*4,p*4+4).map((g,i)=>'<button class="tile" data-g="'+(p*4+i)+'"><svg aria-hidden="true" viewBox="0 0 140 110">'+g.art()+'</svg><span style="font-size:2.35cqw">'+g.name+'</span>'+(done[g.id].length?'<small>'+done[g.id].length+' / 99</small>':'')+'</button>').join('')+
 '</div><div class="pager"><button aria-label="Vorige">❮</button>'+repeat(pages,i=>'<i class="'+(i===p?'on':'')+'"></i>')+'<button aria-label="Volgende">❯</button></div></div>')
 const title=screenBox.querySelector('h1 b');title.textContent=profiles[active].name;title.style.fontSize=Math.min(8,51/Math.max(1,title.textContent.length))+'cqw'
 on('.back',()=>arcadeExit());on('#friend',()=>playFriend())
 const [prev,next]=screenBox.querySelectorAll('.pager button');prev.onclick=()=>hall((p+pages-1)%pages);next.onclick=()=>hall((p+1)%pages)
 screenBox.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>picker(Number(b.dataset.g)))
}
function picker(i,page){
 stop();where='picker';current=i
 const g=GAMES[i],s=progress()[g.id],now=Math.min(LEVELS,s.length+1),pages=Math.ceil(LEVELS/PAGE)
 page??=Math.floor((now-1)/PAGE)
 const cells=repeat(Math.min(PAGE,LEVELS-page*PAGE),k=>{
  const n=page*PAGE+k+1,ready=n<=s.length
  return '<button data-n="'+n+'" class="'+(ready?'done':n===now?'now':'')+'" aria-label="Level '+n+(ready?', '+s[n-1]+' sterren':n===now?'':', nog op slot')+'"'+(n>now?' disabled':'')+'>'+n+(ready?'<span>'+repeat(3,j=>STAR(j<Number(s[n-1])))+'</span>':'')+'</button>'
 })
 show('<div class="world hal">'+landscape(i%3)+'<button class="halRound back" style="left:2.4cqw" aria-label="Terug naar de Spelhal">'+BACK+'</button><div class="halName">'+g.name+'<small>Kies een level</small></div><div class="levels">'+cells+'</div><div class="pager" style="left:0;width:100%"><button aria-label="Vorige levels">❮</button>'+repeat(pages,k=>'<i class="'+(k===page?'on':'')+'"></i>')+'<button aria-label="Volgende levels">❯</button></div></div>')
 on('.back',()=>hall(Math.floor(i/4)))
 const [prev,next]=screenBox.querySelectorAll('.pager button');prev.onclick=()=>picker(i,(page+pages-1)%pages);next.onclick=()=>picker(i,(page+1)%pages)
 screenBox.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>play(i,Number(b.dataset.n)))
}
function build(i,n){const d=(n-1)/(LEVELS-1);return GAMES[i].make(n,random(i*1000+n),(a,b)=>a+(b-a)*d)}
function play(i,n){
 stop();where='play';current=i;number=n;stars=0;done=false;paused=false
 const g=GAMES[i]
 show('<div class="world hal">'+landscape(i%3).replace('class="sun"','class="sun" display="none"').replace('class="balloon"','class="balloon" display="none"')+'<button class="halRound back" style="left:2.4cqw" aria-label="Terug naar de levels">'+BACK+'</button><div class="halName">'+g.name+'<small>Level '+n+'</small></div><div class="halPath" role="img" aria-label="Verdiende sterren">'+STAR().repeat(3)+'</div><button class="halRound pause" style="right:2.4cqw" aria-label="Pauze">'+PAUSE+'</button>'+
 '<div class="console g'+i%4+'" data-tune="'+g.id+'"><div class="side"><div class="pad"><i></i>'+Object.keys(PADS).map(k=>'<button data-k="'+k+'" aria-label="'+PADS[k][1]+'"'+(g.pad.includes(k)?'':' hidden')+'>'+PADS[k][0]+'</button>').join('')+'</div></div><div class="bezel"><canvas width="960" height="600"></canvas></div><div class="side">'+(g.act?'<button class="act" data-k="a">'+glyph(g.act[1])+g.act[0]+'</button>':'')+'</div></div></div>')
 canvas=screenBox.querySelector('canvas');ctx=canvas.getContext('2d');ctx.scale(2,2)
 on('.back',()=>picker(i));on('.pause',pause)
 screenBox.querySelectorAll('[data-k]').forEach(b=>{
  const k=b.dataset.k,up=()=>{b.classList.remove('on');keys[k]=false}
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('on');press(k)}
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=up;b.oncontextmenu=e=>e.preventDefault()
 })
 const drag=e=>{const r=canvas.getBoundingClientRect();game?.drag?.((e.clientX-r.left)/r.width*W)}
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag(e)};canvas.onpointermove=e=>{if(e.buttons)drag(e)}
 game=build(i,n);last=0;raf=requestAnimationFrame(loop)
}
function press(k){if(!game||paused||done||!lock.hidden)return;keys[k]=true;game.press(k)}
function loop(t){
 if(!game)return
 if(!canvas.isConnected){stop();return}
 const dt=last?Math.min(.033,(t-last)/1000):0;last=t
 if(!paused&&!done&&lock.hidden)game.update(dt)
 game?.draw(ctx);raf=requestAnimationFrame(loop)
}
function overlay(end){
 paused=true;for(const k in keys)keys[k]=false
 screenBox.querySelector('.halOver')?.remove()
 const o=document.createElement('div'),more=end&&number<LEVELS,i=current,n=number;o.className='halOver'
 const choices=end?[...(more?[['Volgend level',()=>play(i,n+1)]]:[]),['Nog eens',()=>play(i,n)],['Levels',()=>picker(i)]]:[['Verder',()=>{o.remove();paused=false}],['Opnieuw',()=>play(i,n)],['Levels',()=>picker(i)]]
 o.innerHTML='<h2></h2>'+(end?'<div class="big">'+repeat(3,k=>STAR(k<stars))+'</div>':'')+'<div class="choices">'+choices.map(c=>'<button class="tile"><span>'+c[0]+'</span></button>').join('')+'</div>'
 o.querySelector('h2').textContent=!end?'Even pauze':n===LEVELS?'Alle 99 levels klaar!':'Goed gedaan, '+profiles[active].name+'!'
 screenBox.querySelector('.hal').append(o)
 o.querySelectorAll('button').forEach((b,k)=>b.onclick=choices[k][1])
}
function pause(){if(game&&!paused&&!done)overlay(false)}
const MAP={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',' ':'a'}
addEventListener('keydown',e=>{const k=MAP[e.key];if(!k||!game||paused||done)return;e.preventDefault();if(!e.repeat){press(k);resetIdle()}})
addEventListener('keyup',e=>{const k=MAP[e.key];if(k)keys[k]=false})
addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})

return{
 arcadeSummary,
 openArcade(){arcadeEnter();hall(0)},
 // Terugknop van Android: spel, levels, Spelhal, leerspelletjes.
 arcadeBack(){
  if(!screenBox.querySelector('.hal'))return false
  if(where==='play')picker(current);else if(where==='picker')hall();else arcadeExit()
  return true
 },
 arcadeEngine:{pause,GAMES,LEVELS,keys,build,play,picker,hall,record,overlay,get game(){return game},get stars(){return stars},get done(){return done},freeze(){cancelAnimationFrame(raf)},draw(){game.draw(ctx)},reset(){done=false;stars=0}}
}
})()
if(screenBox.querySelector('.world'))home(0)
