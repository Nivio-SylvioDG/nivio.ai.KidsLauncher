// Schrijfspelletjes: nummers 32 tot 39. Losse drukletters; elke haal in de schrijfrichting.
const schrijfEngine=(()=>{
const WRITE=32

// Elke figuur is een lijst halen, in de volgorde en richting waarin je ze schrijft. Schrijflijnen: 5 (boven), 45 (kleine letter), 95 (onder).
const CAPS={A:'M50 5L15 95|M50 5L85 95|M28 62H72',B:'M22 5V95|M22 5H48C78 5 78 48 48 48H22|M22 48H52C86 48 86 95 52 95H22',C:'M82 22C62 -4 16 2 16 50C16 98 62 104 82 78',D:'M22 5V95|M22 5H42C92 5 92 95 42 95H22',E:'M24 5V95|M24 5H78|M24 50H68|M24 95H78',F:'M24 5V95|M24 5H78|M24 50H68',G:'M82 22C62 -4 16 2 16 50C16 98 60 104 82 80V54H54',H:'M20 5V95|M80 5V95|M20 50H80',I:'M50 5V95',J:'M66 5V70C66 102 26 102 24 74',K:'M22 5V95|M78 5L22 54|M38 42L80 95',L:'M24 5V95H78',M:'M16 95V5L50 62L84 5V95',N:'M20 95V5L80 95V5',O:'M50 5C-2 5 -2 95 50 95C102 95 102 5 50 5',P:'M22 5V95|M22 5H50C86 5 86 52 50 52H22',Q:'M50 5C-2 5 -2 95 50 95C102 95 102 5 50 5|M60 70L88 100',R:'M22 5V95|M22 5H50C86 5 86 52 50 52H22|M48 52L82 95',S:'M78 20C64 -4 22 2 24 28C26 54 78 44 78 72C78 102 30 102 20 78',T:'M50 5V95|M14 5H86',U:'M20 5V62C20 106 80 106 80 62V5',V:'M16 5L50 95L84 5',W:'M8 5L29 95L50 25L71 95L92 5',X:'M18 5L82 95|M82 5L18 95',Y:'M18 5L50 50|M82 5L50 50V95',Z:'M18 5H82L18 95H82'}
const SMALL={a:'M74 58C58 36 24 44 24 71C24 98 60 102 74 82|M74 46V95',b:'M26 5V95|M26 62C40 38 76 44 76 71C76 98 40 102 26 82',c:'M74 56C58 38 24 44 24 71C24 98 58 102 74 86',d:'M74 58C58 36 24 44 24 71C24 98 60 102 74 82|M74 5V95',e:'M26 70H74C74 36 26 36 26 70C26 100 60 100 72 86',f:'M70 14C60 0 44 4 44 24V95|M26 46H64',g:'M74 58C58 36 24 44 24 71C24 98 60 102 74 82|M74 46V108C74 130 36 130 28 114',h:'M26 5V95|M26 62C40 40 72 40 72 64V95',i:'M50 46V95|M50 24h.1',j:'M56 46V108C56 128 34 128 28 116|M56 24h.1',k:'M28 5V95|M70 46L28 74L74 95',l:'M50 5V95',m:'M16 46V95|M16 60C24 40 50 40 50 62V95|M50 60C58 40 84 40 84 62V95',n:'M26 46V95|M26 62C40 40 74 40 74 64V95',o:'M50 46C16 46 16 95 50 95C84 95 84 46 50 46',p:'M26 46V128|M26 62C40 38 76 44 76 71C76 98 40 102 26 82',q:'M74 58C58 36 24 44 24 71C24 98 60 102 74 82|M74 46V128',r:'M34 46V95|M34 62C42 46 56 42 68 50',s:'M70 54C58 40 30 42 32 58C34 72 72 66 70 82C68 100 36 98 28 86',t:'M46 16V80C46 96 60 98 70 90|M26 46H66',u:'M26 46V76C26 100 62 100 74 78|M74 46V95',v:'M24 46L50 95L76 46',w:'M12 46L31 95L50 56L69 95L88 46',x:'M26 46L74 95|M74 46L26 95',y:'M26 46L52 94|M78 46L42 128',z:'M28 46H72L28 95H74'}
const DIGITS=['M50 5C8 5 8 95 50 95C92 95 92 5 50 5','M32 26L54 5V95','M24 28C26 -4 76 -2 76 28C76 52 40 70 22 95H80','M24 18C40 -4 76 2 74 26C72 46 56 48 44 48C60 48 80 52 80 72C80 102 34 102 22 80','M58 5L18 66H84|M64 40V95','M30 5L26 46C46 32 80 40 80 68C80 102 36 102 22 82|M30 5H74','M70 8C40 14 22 44 22 68C22 104 78 104 78 70C78 40 34 40 24 66','M20 5H80L40 95','M72 22C66 -2 26 0 28 26C30 50 76 46 76 72C76 102 24 102 24 72C24 48 68 48 72 22','M76 30C74 -4 24 -2 24 30C24 62 74 60 76 30L70 95']
const MARKS={'\u0301':'M44 32L60 18','\u0300':'M40 18L56 32','\u0302':'M34 32L50 18L66 32','\u0308':'M36 24h.1|M64 24h.1','\u0303':'M32 28C40 14 58 38 68 22','\u0327':'M50 97C62 108 52 120 40 114','\u030a':'M50 12C38 12 38 32 50 32C62 32 62 12 50 12'}
const upper=c=>c!==c.toLowerCase()
// Een accent op een hoofdletter staat 40 hoger.
const higher=d=>d.replace(/([MLC])([^MLCh]*)/g,(_,k,n)=>k+n.trim().split(/\s+/).map((v,i)=>i%2?v-40:v).join(' '))
function glyph(char){
 const [base,...marks]=[...char.normalize('NFD')],cap=upper(base)
 if(base==='-')return{strokes:['M28 62H72'],box:[-8,-12,116,122],lines:[5,95]}
 let strokes=(CAPS[base]||SMALL[base])?.split('|')
 if(!strokes)return null
 const extra=marks.filter(m=>MARKS[m]).flatMap(m=>MARKS[m].split('|').map(d=>cap&&m!=='\u0327'?higher(d):d))
 if(extra.length&&/[ij]/.test(base))strokes=strokes.slice(0,-1)
 const top=cap&&extra.length?-34:-12
 return{strokes:[...strokes,...extra],box:cap?[-8,top,116,110-top]:[-14,-10,128,152],lines:cap?[5,95]:[5,45,95]}
}
const TRACKS=[
 ['M22 55H168','M22 84L168 30','M22 30L168 84'],
 ['M22 84L168 30','M22 88C62 0 128 0 168 88','M22 24C62 112 128 112 168 24','M22 55C45 5 70 5 95 55S145 105 168 55'],
 ['M22 55C45 5 70 5 95 55S145 105 168 55','M22 86L58 26L95 86L132 26L168 86','M22 92H56V68H92V44H128V22H168'],
 ['M22 55C32 8 48 8 58 55S84 102 95 55S121 8 132 55S158 102 168 55','M22 85V32H51V85H80V32H109V85H138V32H168V85','M22 28C22 98 58 98 58 28C58 98 95 98 95 28C95 98 132 98 132 28C132 98 168 98 168 28'],
 ['M18 82C64 82 78 18 54 18C30 18 44 82 88 82C132 82 146 18 122 18C98 18 112 82 172 82','M95 56C95 46 109 46 109 57C109 74 79 74 79 54C79 29 128 29 128 58C128 97 57 97 57 52C57 4 162 4 168 62','M22 86C22 16 58 16 58 86C58 16 95 16 95 86C95 16 132 16 132 86C132 16 168 16 168 86']]
const TRIPS=[['haas','wortel'],['muis','kaas'],['hond','bot'],['kat','vis'],['kip','ei'],['koe','gras'],['beer','appel']]
const FORMS={streep:['M12 52H88','een streep'],paal:['M50 8V96','een paal'],cirkel:['M50 10A42 42 0 1 0 50.1 10','een cirkel'],plus:['M50 10V94|M8 52H92','een plusteken'],kruis:['M14 14L86 90|M86 14L14 90','een kruis'],vierkant:['M12 14V90H88V14H12','een vierkant'],driehoek:['M50 10L8 90H92L50 10','een driehoek'],ruit:['M50 6L12 52L50 98L88 52L50 6','een ruit'],huis:['M16 44V94H84V44|M6 50L50 8L94 50|M40 94V66H60V94','een huis'],hart:['M50 32C40 -2 -4 10 10 46C18 66 36 80 50 94C64 80 82 66 90 46C104 10 60 -2 50 32','een hart'],ster:['M22 94L50 6L78 94L6 40H94L22 94','een ster'],zon:['M50 26A26 26 0 1 0 50.1 26|M50 16V2|M76 52H98|M50 88V102|M24 52H2','een zon']}
const FORM_LEVELS=[['streep','paal','plus'],['streep','paal','cirkel','plus','kruis'],['cirkel','plus','kruis','vierkant','driehoek'],['vierkant','driehoek','ruit','hart','huis'],['ruit','hart','huis','ster','zon']]
const DOTS=[
 [['een driehoek','50,10 90,90 10,90'],['een vierkant','15,15 85,15 85,85 15,85'],['een ruit','50,6 88,50 50,94 12,50']],
 [['een ruit','50,6 88,50 50,94 12,50'],['een huis','50,8 90,42 90,92 10,92 10,42'],['een vierkant','15,15 85,15 85,85 15,85']],
 [['een huis','50,8 90,42 90,92 10,92 10,42'],['een boot','46,8 46,60 94,60 76,90 24,90 6,60'],['een pijl','58,12 94,50 58,88 58,64 8,64 8,36 58,36'],['een kroon','10,86 6,28 30,54 50,14 70,54 94,28 90,86']],
 [['een ster','50,5 61,38 96,38 68,59 78,93 50,72 22,93 32,59 4,38 39,38'],['een vis','6,50 28,24 54,24 72,42 94,22 94,78 72,58 54,76 28,76'],['een raket','50,4 66,28 66,62 84,86 62,80 50,94 38,80 16,86 34,62 34,28']],
 [['een ster','50,5 61,38 96,38 68,59 78,93 50,72 22,93 32,59 4,38 39,38'],['een kat','12,8 34,26 66,26 88,8 92,56 78,82 50,94 22,82 8,56'],['een boom','50,4 72,30 62,30 82,56 66,56 90,80 58,80 58,96 42,96 42,80 10,80 34,56 18,56 38,30 28,30']]]
// Hulp per niveau: breedte van de weg, hoe ver je ernaast mag, en of het eigen lijntje van het kind te zien is.
const HELP=[{road:24,near:18,demo:true},{road:19,near:16,demo:true},{road:14,near:13.5,demo:true},{road:0,near:12.5,own:true},{road:0,near:12.5,own:true,blank:true}]
const INK=['#ff6946','#4f86f7','#1fa77a','#8155db','#e84a86']

const css=document.createElement('style')
css.textContent=`
.playing .row.schrijf{align-items:stretch;gap:1.8cqw;flex:1;min-height:0}
.schrijf .links{flex:none;width:19cqw;display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:1cqw}
.schrijf .links .companion svg{width:15cqw;height:15cqw}
.schrijf .links .companion{filter:drop-shadow(0 .6cqw .3cqw #2a6b3a33)}
.schrijf .kaart{width:100%;min-height:12cqw;flex:0 1 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.6cqw;padding:1cqw;background:#fffffff0;border-radius:2.4cqw;color:#20355a;font-size:2.5cqw;font-weight:800;text-align:center;line-height:1.1}
.schrijf .kaart svg{width:9cqw;height:9cqw}.schrijf .kaart .tel{display:flex;flex-wrap:wrap;justify-content:center;gap:.4cqw}.schrijf .kaart .tel svg{width:3.4cqw;height:3.4cqw}
.schrijf .knopjes{display:flex;gap:1.4cqw}
#screen .schrijf .knopjes button{width:8cqw;height:8cqw;min-height:0;padding:0;border:.5cqw solid #fff;border-radius:50%;box-shadow:0 .6cqw #2d5a8f44;color:#20355a}
#screen .schrijf .knopjes button:first-child{background:#ffbcc0}#screen .schrijf .knopjes button:last-child{background:#9affdc}
.schrijf .knopjes svg{width:4.6cqw;height:4.6cqw}
.schrijf .blad{flex:1;min-width:0;min-height:0;position:relative;display:flex;flex-direction:column;background:#fffffff5;border:.5cqw solid #fff;border-radius:3cqw;box-shadow:0 .8cqw #2d5a8f30;overflow:hidden}
.schrijf .blad>svg,.schrijf .blad>canvas{flex:1;min-height:0;width:100%;touch-action:none;cursor:crosshair;display:block}
.schrijf .strook{flex:none;display:flex;justify-content:center;gap:.8cqw;padding:.9cqw 1cqw .2cqw;font-size:min(4cqw,calc(62cqw/var(--n)));font-weight:900;line-height:1.1;color:#c3cfdf}
.schrijf .strook .af{color:#1fa77a}.schrijf .strook .nu{color:#ff6946;border-bottom:.5cqw solid}
.schrijf .punt{fill:#1fa77a;stroke:#fff;stroke-width:1.6}.schrijf .nr{fill:#fff;font-size:8px;font-weight:900;text-anchor:middle}
.schrijf .later{opacity:.35}
.schrijf .kleuren{flex:none;display:flex;justify-content:center;gap:1.4cqw;padding:1cqw}
#screen .schrijf .kleuren button{width:6.4cqw;height:6.4cqw;min-height:0;padding:0;border:.6cqw solid #fff;border-radius:50%;background:var(--k)!important;box-shadow:0 .4cqw 1cqw #1b375944}
#screen .schrijf .kleuren button[aria-pressed=true]{scale:1.18;box-shadow:0 0 0 .6cqw #23518a}
#screen .schrijf .kleuren .klaar{width:auto;border-radius:3.4cqw;padding:0 2.4cqw;background:#42ddba!important;font-size:2.6cqw;font-weight:900;margin-left:2cqw}
@media(prefers-reduced-motion:no-preference){
.schrijf .klop{animation:klop 1s ease-in-out infinite;transform-box:fill-box;transform-origin:center}@keyframes klop{50%{transform:scale(1.28)}}
.schrijf .klaarFiguur{animation:hoera .7s ease-out;transform-box:fill-box;transform-origin:center}@keyframes hoera{40%{transform:scale(1.07) rotate(-2deg)}}
}`
document.head.append(css)

const NS='http://www.w3.org/2000/svg'
const node=(tag,attrs,parent)=>{const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);parent?.append(e);return e}
const hand='<path d="M-4 3A4 4 0 0 1 4 3V18L12 20Q17 22 16 28L14 40H-6L-13 27Q-14 21-8 22L-4 25Z" fill="#ffd9b0" stroke="#7a4a22" stroke-width="1.8" stroke-linejoin="round"/>'
const sheet=(title,card,body,buttons=true)=>show(header(title)+'<div class="row schrijf"><div class="links">'+(card?'<div class="kaart">'+card+'</div>':'')+
 (buttons?'<div class="knopjes"><button id="gum" aria-label="Opnieuw beginnen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12a7 7 0 1 0 2.4-5.3M5 3v5h5"/></svg></button><button id="voordoen" aria-label="Doe het eens voor"><svg viewBox="-20 -4 44 50">'+hand+'</svg></button></div>':'')+
 companion('point')+'</div><div class="blad">'+body+'</div></div>')
let pen=null
function svgPoint(svg,e){const m=svg.getScreenCTM().inverse();return{x:e.clientX*m.a+e.clientY*m.c+m.e,y:e.clientX*m.b+e.clientY*m.d+m.f}}
// Volgt één vinger of pen. Een pen gaat voor, zodat een rustende hand niet stoort.
function follow(target,{down,move,up}){
 let id=null,type=''
 target.onpointerdown=e=>{
  if(id!==null&&!(e.pointerType==='pen'&&type==='touch'))return
  if(id!==null)up()
  id=e.pointerId;type=e.pointerType;try{target.setPointerCapture(id)}catch{}
  e.preventDefault();resetIdle();down(e)
 }
 target.onpointermove=e=>{if(e.pointerId===id)for(const p of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e])move(p)}
 target.onpointerup=target.onpointercancel=e=>{if(e.pointerId===id){id=null;up()}}
}

// Laat een figuur overtrekken: haal per haal, in de juiste richting.
function trace(svg,fig,help,done,slips){
 const ink=INK[Math.floor(Math.random()*INK.length)],[bx,by,bw,bh]=fig.box
 svg.setAttribute('viewBox',fig.box.join(' '));svg.replaceChildren()
 for(const y of fig.lines||[])node('path',{d:'M-400 '+y+'H500',stroke:y===95?'#8fb0dc':'#d5e2f3','stroke-width':1.2,'stroke-dasharray':y===45?'4 4':'none'},svg)
 const whole=node('g',{fill:'none','stroke-linecap':'round','stroke-linejoin':'round'},svg)
 const roads=node('g',{},whole),inks=node('g',{},whole),marks=node('g',{},svg),top=node('g',{},svg)
 const parts=fig.strokes.map((d,i)=>{
  const probe=node('path',{d,stroke:help.road?'#dfe9f7':'none','stroke-width':help.road||1},roads),len=probe.getTotalLength(),n=Math.max(1,Math.ceil(len/2))
  if(!help.blank||fig.always)node('path',{d,stroke:help.road?'#8ea9cf':'#b9cae2','stroke-width':help.road?1.6:3.4,'stroke-dasharray':help.road?'1 6':'.1 7'},roads)
  const width=help.road?help.road*.7:9,line=node('path',{d,stroke:ink,'stroke-width':width,'stroke-dasharray':len+' '+(len+20),'stroke-dashoffset':len,visibility:'hidden'},inks)
  return{d,len,pts:Array.from({length:n+1},(_,k)=>{const p=probe.getPointAtLength(len*k/n);return{x:p.x,y:p.y}}),line,width}
 })
 if(fig.goal){const p=parts[0].pts.at(-1);node('g',{transform:'translate('+(p.x-11)+' '+(p.y-11)+') scale(.22)'},marks).innerHTML=fig.goal}
 let at=0,pos=0,down=false,off=false,last=null,own=null,finished=false,demoing=0,idle
 const starts=node('g',{},marks),friend=node('g',{},top),finger=node('g',{visibility:'hidden'},top);finger.innerHTML=hand
 const gap=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y)
 function draw(){
  const s=parts[at],p=s.pts[pos]
  if(pos>3)starts.querySelector('.pijl')?.remove()
  if(!help.own){s.line.setAttribute('visibility',pos?'visible':'hidden');s.line.setAttribute('stroke-dashoffset',s.len*(1-pos/(s.pts.length-1)))}
  if(fig.hero)friend.innerHTML='<g transform="translate('+(p.x-12)+' '+(p.y-12)+') scale(.24)">'+fig.hero+'</g>'
  else friend.innerHTML=pos?'<circle cx="'+p.x+'" cy="'+p.y+'" r="6" fill="#fff" stroke="'+ink+'" stroke-width="3"/>':''
 }
 function dots(){
  starts.replaceChildren()
  parts.forEach((s,i)=>{
   if(i<at||(help.own&&i>at))return
   const p=s.pts[0],g=node('g',{class:i>at?'later':''},starts)
   if(!fig.hero||i){node('circle',{cx:p.x,cy:p.y,r:6,class:'punt'+(i===at?' klop':'')},g);if(parts.length>1){const t=node('text',{x:p.x,y:p.y+2.9,class:'nr'},g);t.textContent=i+1}}
   if(i===at&&s.len>20){
    const arrow=node('g',{class:'pijl'},g)
    const k=Math.min(s.pts.length-2,Math.round(Math.min(26,s.len*.42)/2)),a=s.pts[k],b=s.pts[k+1],r=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI
    node('path',{d:'M-4 -5L4 0L-4 5',fill:'none',stroke:'#1fa77a','stroke-width':3,'stroke-linecap':'round','stroke-linejoin':'round',transform:'translate('+a.x+' '+a.y+') rotate('+r+')'},arrow)
   }
  })
 }
 function stopDemo(){cancelAnimationFrame(demoing);demoing=0;finger.setAttribute('visibility','hidden');clearTimeout(idle)}
 function wait(ms=5000){clearTimeout(idle);if(!finished)idle=setTimeout(()=>{if(svg.isConnected&&!down&&lock.hidden)demo()},ms)}
 function demo(){
  stopDemo();if(finished)return
  const s=parts[at],from=pos,time=Math.max(700,(s.len*(1-from/(s.pts.length-1)))*13);let t0=null
  finger.setAttribute('visibility','visible')
  const run=t=>{
   if(!svg.isConnected)return
   t0??=t;const f=Math.min(1,(t-t0)/time),p=s.pts[Math.round(from+(s.pts.length-1-from)*f)]
   finger.setAttribute('transform','translate('+p.x+' '+p.y+')')
   if(t-t0<time+450)demoing=requestAnimationFrame(run);else{stopDemo();wait(help.demo?5000:9000)}
  }
  demoing=requestAnimationFrame(run)
 }
 function complete(){
  const s=parts[at];pos=s.pts.length-1;draw();own=null;down=false
  if(s.len<4)node('circle',{cx:s.pts[0].x,cy:s.pts[0].y,r:s.width*.62,fill:ink},inks)
  at++;pos=0
  if(at<parts.length){sfx('ster');draw();dots();return wait()}
  finished=true;stopDemo();starts.replaceChildren();if(!fig.hero)friend.replaceChildren()
  if(fig.fill)for(const q of parts)if(gap(q.pts[0],q.pts.at(-1))<3)node('path',{d:q.d,fill:ink,opacity:.22},whole)
  whole.classList.add('klaarFiguur');sfx('goed');setTimeout(()=>{if(svg.isConnected)done()},850)
 }
 function step(p){
  const s=parts[at],reach=Math.max(8,Math.round(help.near*1.5/2))
  let best=-1,d=help.near
  for(let k=pos;k<=Math.min(s.pts.length-1,pos+reach);k++){const g=gap(p,s.pts[k]);if(g<d||(g===d&&k>best)){d=g;best=k}}
  if(best<0){if(gap(p,s.pts[pos])>help.near*1.5&&!off){off=true;own=null;slips();friend.classList.add('klop')}return}
  if(off){off=false;friend.classList.remove('klop')}
  if(help.own){if(own)own.setAttribute('points',own.getAttribute('points')+' '+p.x.toFixed(1)+','+p.y.toFixed(1));else own=node('polyline',{points:p.x.toFixed(1)+','+p.y.toFixed(1),stroke:ink,'stroke-width':s.width},inks)}
  if(best>pos){
   const before=Math.floor(pos/s.pts.length*6),after=Math.floor(best/s.pts.length*6);pos=best;draw()
   if(after>before)blip(392*2**([0,2,4,7,9,12][after]/12),undefined,.12)
  }
  if((s.pts.length-1-pos)*2<=Math.min(6,s.len*.3))complete()
 }
 follow(svg,{
  down(e){
   if(finished)return
   stopDemo();const p=svgPoint(svg,e),s=parts[at]
   if(gap(p,s.pts[pos])>help.near*1.35){sfx('tik');return demo()}
   down=true;off=false;last=p;own=null
   if(s.len<4)return complete()
   step(p)
  },
  move(e){
   if(!down||finished)return
   const p=svgPoint(svg,e),n=Math.max(1,Math.ceil(gap(p,last)/2)),from=last;last=p
   for(let k=1;k<=n&&down&&!finished;k++)step({x:from.x+(p.x-from.x)*k/n,y:from.y+(p.y-from.y)*k/n})
  },
  up(){down=false;own=null;friend.classList.remove('klop');if(!finished)wait()}
 })
 draw();dots();if(help.demo)wait(700);else wait(9000)
 return{demo,parts,get at(){return at},get pos(){return pos},get finished(){return finished}}
}

function drawn(slipped){
 errors=Number(slipped>3)
 const end=round+1===roundSize(profiles[active],game)
 success()
 if(!end)screenBox.querySelector('.party h2').textContent=pick(['Knap geschreven!','Mooi gedaan!','Goed zo!','Wat een mooie lijn!'])
}
// Een reeks figuren na elkaar op hetzelfde blad; letters van een woord verschijnen bovenaan.
function writeSeries(title,card,figs,letters){
 const help=HELP[level];let i=0,slipped=0
 sheet(title,card,(letters?'<div class="strook" style="--n:'+letters.length+'">'+letters.map(c=>'<span></span>').join('')+'</div>':'')+'<svg></svg>')
 const svg=screenBox.querySelector('.blad>svg'),spans=screenBox.querySelectorAll('.strook span')
 letters?.forEach((c,k)=>{spans[k].textContent=c})
 function next(){
  // Tekens die je niet schrijft, zoals een spatie, worden overgeslagen.
  while(i<figs.length&&!figs[i])i++
  spans.forEach((s,k)=>s.className=k<i?'af':k===i?'nu':'')
  if(i>=figs.length)return drawn(slipped)
  pen=trace(svg,figs[i],help,()=>{i++;next()},()=>slipped++)
 }
 screenBox.querySelector('#gum').onclick=()=>{sfx('tik');pen=trace(svg,figs[i],help,()=>{i++;next()},()=>slipped++)}
 screenBox.querySelector('#voordoen').onclick=()=>{pen.demo()}
 next()
}
function dotGame(){
 const [name,text]=fresh(DOTS[level]),pts=text.split(' ').map(p=>p.split(',').map(Number)),loop=[...pts,pts[0]]
 let n=0,last=null
 sheet('Verbind de puntjes','<span>Begin bij</span><span style="font-size:6cqw;color:#1fa77a">1</span>','<svg viewBox="-8 -8 116 116"></svg>')
 const svg=screenBox.querySelector('.blad>svg'),r=level<2?13:10,ink=pick(INK)
 function draw(){
  const full=n===loop.length,next=n<pts.length?n:0
  svg.innerHTML='<polyline points="'+loop.slice(0,n).join(' ')+'" fill="'+(full?ink:'none')+'" fill-opacity=".25" stroke="'+ink+'" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'+
   (full?'':pts.map((p,i)=>{const now=i===next,used=i<n&&!now;return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(level<2?6.5:5)+'" fill="'+(used?ink:now&&level<4?'#1fa77a':'#20355a')+'" stroke="#fff" stroke-width="1.4" class="'+(now&&level<4?'klop':'')+'"/><text x="'+p[0]+'" y="'+(p[1]+2.4)+'" class="nr" style="font-size:'+(level<2?7.5:6)+'px;pointer-events:none">'+(i+1)+'</text>'}).join(''))
  if(full)svg.firstChild.classList.add('klaarFiguur')
 }
 function hit(p){
  if(n>=loop.length||Math.hypot(p.x-loop[n][0],p.y-loop[n][1])>r)return
  n++;draw()
  if(n<loop.length)return blip(330*2**(Math.min(n,14)*2/12*.8),undefined,.14)
  sfx('goed');screenBox.querySelector('.kaart').textContent='Kijk, '+name+'!';setTimeout(()=>{if(svg.isConnected)drawn(0)},1500)
 }
 follow(svg,{down(e){last=svgPoint(svg,e);hit(last)},move(e){const p=svgPoint(svg,e),k=Math.max(1,Math.ceil(Math.hypot(p.x-last.x,p.y-last.y)/3));for(let i=1;i<=k;i++)hit({x:last.x+(p.x-last.x)*i/k,y:last.y+(p.y-last.y)*i/k});last=p},up(){}})
 screenBox.querySelector('#gum').onclick=()=>{if(n<loop.length){sfx('tik');n=0;draw()}}
 screenBox.querySelector('#voordoen').onclick=()=>{if(n<loop.length)hit({x:loop[n][0],y:loop[n][1]})}
 pen={dots:loop,get n(){return n}};draw()
}
function chalkboard(){
 const colors=['#20355a','#ff5a4d','#ffb52e','#35b67a','#4f86f7','#8155db','#ff85b3'];let color=colors[1],last=null,inked=0
 sheet('Teken maar wat!','','<canvas aria-label="Tekenblad"></canvas><div class="kleuren">'+colors.map(c=>'<button style="--k:'+c+'" aria-label="Kleur" aria-pressed="'+(c===color)+'"></button>').join('')+'<button class="klaar" disabled>Klaar</button></div>')
 screenBox.querySelector('#voordoen').remove()
 const canvas=screenBox.querySelector('.blad canvas'),c=canvas.getContext('2d'),ready=screenBox.querySelector('.klaar'),box=canvas.getBoundingClientRect(),q=devicePixelRatio||1
 canvas.width=box.width*q;canvas.height=box.height*q;c.lineCap=c.lineJoin='round'
 const spot=e=>{const b=canvas.getBoundingClientRect();return{x:(e.clientX-b.left)*canvas.width/b.width,y:(e.clientY-b.top)*canvas.height/b.height}}
 const line=p=>{c.strokeStyle=color;c.lineWidth=canvas.width*.017;c.beginPath();c.moveTo(last.x,last.y);c.lineTo(p.x+.01,p.y);c.stroke();inked+=Math.hypot(p.x-last.x,p.y-last.y);last=p;if(inked>canvas.width*.3)ready.disabled=false}
 follow(canvas,{down(e){last=spot(e);line(last)},move(e){line(spot(e))},up(){}})
 screenBox.querySelectorAll('.kleuren button:not(.klaar)').forEach((b,i,all)=>b.onclick=()=>{color=colors[i];sfx('tik');all.forEach(x=>x.setAttribute('aria-pressed',x===b))})
 screenBox.querySelector('#gum').onclick=()=>{sfx('tik');c.clearRect(0,0,canvas.width,canvas.height);inked=0;ready.disabled=true}
 ready.onclick=()=>drawn(0)
}
function writeGame(){
 const picture=n=>icon(n)
 if(game===WRITE){
  const [hero,goal]=fresh(TRIPS,1),d=fresh(TRACKS[level])
  return writeSeries('Breng '+(hero==='haas'?'de haas':'de '+hero)+' naar '+({ei:'het ei',gras:'het gras'}[goal]||'de '+goal).replace('de bot','het bot'),picture(goal),[{strokes:[d],box:[0,-4,190,118],hero:iconShape(hero),goal:iconShape(goal),always:true}])
 }
 if(game===WRITE+1){
  const [d,name]=FORMS[fresh(FORM_LEVELS[level])]
  return writeSeries('Teken '+name,'<svg viewBox="-6 -4 112 112" fill="none" stroke="#4f86f7" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><path d="'+d.replaceAll('|','')+'"/></svg>',[{strokes:d.split('|'),box:[-12,-8,124,120],fill:true}])
 }
 if(game===WRITE+2)return dotGame()
 if(game===WRITE+3)return chalkboard()
 if(game===WRITE+4){
  const n=fresh(level<2?range(3,1):level===2?range(5,1):range(10))
  return writeSeries('Schrijf de '+n,'<span style="font-size:7cqw">'+n+'</span>'+(n?'<div class="tel">'+repeat(n,()=>icon('appel'))+'</div>':''),[{strokes:DIGITS[n].split('|'),box:[-8,-12,116,122],lines:[5,95]}])
 }
 if(game===WRITE+5){
  const pool=level<2?[...'ILTHOE']:level===2?Object.keys(CAPS):level===3?Object.keys(SMALL):[...Object.keys(CAPS),...Object.keys(SMALL)]
  const char=fresh(pool),word=pick(words.filter(w=>w[0]===char.toLowerCase()).concat(''))||words.find(w=>w[0]===char.toLowerCase())
  return writeSeries('Schrijf de '+char,word?picture(word)+'<span><b style="color:#ff6946">'+(upper(char)?char:word[0])+'</b> van '+word+'</span>':'<span style="font-size:8cqw">'+char+'</span>',[glyph(char)])
 }
 const name=game===WRITE+6?(profiles[active].name||'Sam'):fresh(words.filter(w=>w.length<=(level<4?3:5)))
 const letters=[...(game===WRITE+6?(level<3?name.toUpperCase():name):name).normalize('NFC')]
 writeSeries(game===WRITE+6?'Schrijf je naam':'Schrijf '+name,game===WRITE+6?'<span style="font-size:'+Math.min(4.2,26/letters.length)+'cqw">'+letters.join('').replace(/[<&]/g,'')+'</span>':picture(name),letters.map(glyph),letters)
}
const learnQuestion=makeQuestion
makeQuestion=()=>{
 if(game<WRITE||game>WRITE+7)return learnQuestion()
 level=profiles[active].skills[game].level
 writeGame()
}
const drawIcon=(d,color,w=11)=>'<svg viewBox="-12 -14 130 130" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'" stroke="#fff" stroke-width="'+(w+9)+'"/><path d="'+d+'" stroke="'+color+'" stroke-width="'+w+'"/>'
const PENCIL='<g transform="translate(66 62) rotate(-45)"><path d="M0 0L16 -10H56V10H16Z" fill="#ffc83a" stroke="#fff" stroke-width="5"/><path d="M0 0L16 -10V10Z" fill="#ffe3bd"/><path d="M0 0L7 -4.4V4.4Z" fill="#20355a"/><rect x="50" y="-10" width="10" height="20" rx="4" fill="#ff7495"/></g>'
drawings.push(
 drawIcon('M2 70C18 10 36 10 52 60S88 100 104 40','#4f86f7')+'</svg>',
 drawIcon('M42 10A34 34 0 1 0 42.1 10','#ff6946')+PENCIL+'</svg>',
 '<svg viewBox="-12 -14 130 130" aria-hidden="true"><path d="M50 8L94 88H8Z" fill="#fff8" stroke="#8155db" stroke-width="6" stroke-dasharray="4 11" stroke-linecap="round"/>'+[[50,8],[94,88],[8,88]].map((p,i)=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="15" fill="#8155db" stroke="#fff" stroke-width="5"/><text x="'+p[0]+'" y="'+(p[1]+7)+'" text-anchor="middle" fill="#fff" font-size="20" font-weight="900">'+(i+1)+'</text>').join('')+'</svg>',
 drawIcon('M4 76C20 30 34 96 48 58S70 30 62 62','#35b67a',10)+PENCIL+'</svg>',
 drawIcon(DIGITS[2],'#4f86f7',14)+'</svg>',
 drawIcon(CAPS.A.replaceAll('|',''),'#ff6946',14)+'</svg>',
 '<svg viewBox="-12 -14 130 130" aria-hidden="true"><rect x="-4" y="26" width="112" height="62" rx="14" fill="#fff"/><path d="M8 72H96" stroke="#8fb0dc" stroke-width="4"/><path d="M12 62C22 30 28 30 28 62C36 40 44 42 44 62S60 60 64 46" fill="none" stroke="#8155db" stroke-width="8" stroke-linecap="round"/>'+PENCIL+'</svg>',
 '<svg viewBox="0 -14 180 130" aria-hidden="true"><text x="90" y="80" text-anchor="middle" font-size="76" font-weight="900" fill="#1fa77a" stroke="#fff" stroke-width="10" paint-order="stroke">vis</text></svg>')
return{CAPS,SMALL,DIGITS,TRACKS,FORMS,DOTS,HELP,glyph,trace,writeSeries,get pen(){return pen}}
})()
