// Append after kleuren.js in an isolated copy of index.html, with const PART=0..5 defined first.
;(async()=>{
 const WRITE=32,{CAPS,SMALL,DIGITS,TRACKS,FORMS,DOTS,HELP,glyph,trace,writeSeries}=schrijfEngine
 save=()=>{};profiles.splice(0,profiles.length,{...newProfile('Sam',3),character:0});useProfile(0)
 const mockAge=a=>{changeAge(a);profiles[0].skills.forEach((s,i)=>{if(i<32||i>39)s.enabled=false});home(0)}
 const must=(b,m)=>{if(!b)throw Error(m)},wait=ms=>new Promise(r=>setTimeout(r,ms)),out=[]
 const svg=()=>screenBox.querySelector('.blad>svg')
 const ev=(type,x,y)=>{const s=svg(),p=new DOMPoint(x,y).matrixTransform(s.getScreenCTM());s['onpointer'+type]({pointerId:1,pointerType:'touch',clientX:p.x,clientY:p.y,preventDefault(){}})}
 const bot=(tr,jit)=>{for(let g=0;g<20&&!tr.finished;g++){const s=tr.parts[tr.at],i=tr.at;ev('down',s.pts[0].x,s.pts[0].y);for(let k=1;k<s.pts.length&&tr.at===i&&!tr.finished;k++){const a=k*.7;ev('move',s.pts[k].x+Math.sin(a)*jit,s.pts[k].y+Math.cos(a)*jit)}ev('up',0,0);if(tr.at===i&&!tr.finished)return false}return tr.finished}
 try{
  profiles[0].skills.forEach(s=>s.enabled=true);game=WRITE;round=0;level=1;writeSeries('t','',[glyph('A')])
  const figs=[]
  for(const [k,v] of Object.entries(CAPS))figs.push(['kap '+k,glyph(k)]);for(const k in SMALL)figs.push(['klein '+k,glyph(k)])
  for(const k of 'éëÉÏïçÀâñå-')figs.push(['teken '+k,glyph(k)])
  DIGITS.forEach((d,i)=>figs.push(['cijfer '+i,{strokes:d.split('|'),box:[-8,-12,116,122]}]))
  TRACKS.flat().forEach((d,i)=>figs.push(['spoor '+i,{strokes:[d],box:[0,-4,190,118]}]));for(const k in FORMS)figs.push(['vorm '+k,{strokes:FORMS[k][0].split('|'),box:[-12,-8,124,120]}])
  let n=0
  for(const [name,f] of figs.filter((_,i)=>i%5===PART)){
   must(f&&!f.strokes.some(d=>/NaN|undefined/.test(d)),name+' kapot')
   const bb=f.box
   for(let l=0;l<5;l++){
    let slip=0;const t=trace(svg(),f,HELP[l],()=>{},()=>slip++)
    for(const p of t.parts)for(const q of p.pts)must(q.x>=bb[0]&&q.x<=bb[0]+bb[2]&&q.y>=bb[1]&&q.y<=bb[1]+bb[3],name+' buiten beeld')
    must(bot(t,HELP[l].near*.3),name+' niveau '+l+' lukt niet, haal '+(t.at+1));must(!slip,name+' '+l+' uitschieters '+slip);n++
   }
   // Achterstevoren of kriskras mag niet lukken
   const t=trace(svg(),f,HELP[2],()=>{},()=>{}),s=t.parts[0]
   if(s.len>60&&Math.hypot(s.pts[0].x-s.pts.at(-1).x,s.pts[0].y-s.pts.at(-1).y)>30){for(let k=s.pts.length-1;k>=0;k--)k===s.pts.length-1?ev('down',s.pts[k].x,s.pts[k].y):ev('move',s.pts[k].x,s.pts[k].y);ev('up',0,0);must(t.at===0&&!t.finished,name+' lukt achterstevoren')}
  }
  out.push(n+' figuren')
  if(PART<5){document.title='PASS schrijven deel '+PART+' '+out;return}
  for(let l=0;l<5;l++)for(const d of DOTS[l]){profiles[0].skills[34].level=l;start(34);const p=schrijfEngine.pen;for(let g=0;g<30&&p.n<p.dots.length;g++)ev('down',...p.dots[p.n]),ev('up',0,0);must(p.n===p.dots.length,'puntjes '+l)}
  for(const a of [3,4,5,6]){mockAge(a);out.push(a+'j:'+available().length);for(const i of available())for(let k=0;k<4;k++){start(i);must(screenBox.querySelector('.schrijf'),'scherm '+i);const t=screenBox.querySelector('#title');must(!/undefined|null/.test(screenBox.textContent),'tekst '+games[i])}}
  mockAge(4);profiles[0].name="Jan-Émile d’Or";start(38);out.push(screenBox.querySelector('.strook').textContent)
  for(let g=0;g<30&&screenBox.querySelector('.strook');g++){must(bot(schrijfEngine.pen,2),'naam '+g);await wait(900)}
  must(screenBox.querySelector('.party'),'naam klaar');must(profiles[0].stars[38]===1,'ster')
  document.title='PASS schrijven '+out.join(', ')
 }catch(e){document.title='FAIL '+e.message+' | '+out.join(', ')}
})()
