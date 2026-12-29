// Append after kleuren.js in an isolated copy of index.html, with const PART=0..3 defined first.
;(async()=>{
 const KLEUR=40,{PLATEN,HOED,plaat,vrijKleuren,galerij}=kleurEngine
 save=()=>{};profiles.splice(0,profiles.length,{...newProfile('Sam',3),character:0});useProfile(0)
 const mockAge=a=>{changeAge(a);profiles[0].skills.forEach((s,i)=>{if(i<40)s.enabled=false});home(0)}
 const must=(b,m)=>{if(!b)throw Error(m)},wait=ms=>new Promise(r=>setTimeout(r,ms)),out=[]
 try{
  must(PLATEN.length===100,'aantal '+PLATEN.length);must(new Set(PLATEN.map(p=>p.title)).size===100,'dubbele titel');must(new Set(PLATEN.map(p=>plaat(p))).size===100,'dubbele tekening')
  let lo=999,hi=0
  for(const p of PLATEN){must(p.hat==='-'||HOED[p.hat],'hoed '+p.hat+' '+p.title);must(p.things.length===4,'vakken '+p.title);const h=plaat(p);must(!/NaN|undefined/.test(h),'inhoud '+p.title);const n=(h.match(/class="v"/g)||[]).length;lo=Math.min(lo,n);hi=Math.max(hi,n);must(n>=12,'weinig vlakken '+p.title)}
  out.push('100 tekeningen, '+lo+'-'+hi+' vlakken',names.map((_,i)=>PLATEN.filter(p=>p.c===i&&!p.all).length).join('/'))
  const ev=(svg,t,x,y)=>svg['onpointer'+t]({pointerId:1,clientX:x,clientY:y,preventDefault(){}})
  mockAge(6);start(KLEUR);must(screenBox.querySelectorAll('[data-plaat]').length===8,'galerij')
  vrijKleuren(PLATEN[0]);let a=kleurEngine.atelier,b=a.svg.getBoundingClientRect();ev(a.svg,'down',b.left+b.width*.5,b.top+b.height*.7);ev(a.svg,'up');must(Object.keys(a.w.fills).length===1,'emmer')
  screenBox.querySelector('[data-t=kwast]').click();ev(a.svg,'down',b.left+b.width*.5,b.top+b.height*.7);ev(a.svg,'move',b.left+b.width*.6,b.top+b.height*.6);ev(a.svg,'up');must(a.w.strokes.length===1&&a.svg.querySelector('.inkt polyline'),'kwast')
  screenBox.querySelector('#terug').click();must(!a.w.strokes.length&&!a.svg.querySelector('.inkt polyline'),'terug kwast');screenBox.querySelector('#terug').click();must(!Object.keys(a.w.fills).length,'terug emmer')
  screenBox.querySelector('[data-t=emmer]').click()
  ev(a.svg,'down',b.left+b.width*.5,b.top+b.height*.7);ev(a.svg,'up');screenBox.querySelector('[data-t=kwast]').click();ev(a.svg,'down',b.left+b.width*.5,b.top+b.height*.7);ev(a.svg,'move',b.left+b.width*.6,b.top+b.height*.6);ev(a.svg,'up');galerij();must(Object.keys(kleurEngine.werk[0].strokes).length===1&&screenBox.querySelector('.inkt polyline'),'bewaard in galerij')
  kleurEngine.herlaad();must(Object.keys(kleurEngine.werk[0].fills).length===1&&kleurEngine.werk[0].strokes.length===1,'bewaard na herstart')
  vrijKleuren(PLATEN[0]);screenBox.querySelector('#leeg').click();must(!localStorage.getItem('kidslauncher-kleur-0-0'),'leeg blad');screenBox.querySelector('#terug').click();must(kleurEngine.werk[0].strokes.length===1&&localStorage.getItem('kidslauncher-kleur-0-0'),'leeg blad terug')
  localStorage.setItem('kidslauncher-kleur-0-1','{"fills":{"0":"url(x)"},"strokes":[]}');localStorage.setItem('kidslauncher-kleur-0-2','stuk');kleurEngine.herlaad();must(!kleurEngine.werk[1]&&!kleurEngine.werk[2],'kapotte gegevens')
  for(const i of [5,6,7])kleurEngine.werk[i]={t:i,fills:{0:'#ff4d4d'},strokes:[{i:0,color:'#ff4d4d',width:'9',points:'1,1 '.repeat(200000)}]}
  kleurEngine.bewaar(7);must(!kleurEngine.werk[5].strokes.length&&kleurEngine.werk[5].fills[0]&&kleurEngine.werk[7].strokes.length,'opslaggrens')
  // Elke tekening uitspelen op nummer, op elk leeftijdsniveau
  let part=PART,few=[]
  for(const p of PLATEN.filter(p=>!p.all&&p.id%4===part)){
   kleurEngine.volgende=()=>p;profiles[0].skills[KLEUR+1].level=1+p.id%4;start(KLEUR+1);const a=kleurEngine.atelier;must(a.colors.length>=2,'kleuren '+p.title);if(a.todo.size<4)few.push(p.title+' '+a.todo.size)
   const m=a.svg.getScreenCTM();for(const v of [...a.todo]){const o=a.info[v.dataset.i],q=new DOMPoint(o.x,o.y).matrixTransform(m);a.choose(a.colors.indexOf(Number(v.dataset.k)));ev(a.svg,'down',q.x,q.y);ev(a.svg,'up')}
   must(!a.todo.size&&!a.misses,'op nummer '+p.title+' rest '+a.todo.size+' mis '+a.misses)
  }
  if(few.length)out.push('weinig: '+few.join(';'))
  start(KLEUR+2);must(screenBox.querySelector('.voorbeeld'),'voorbeeld')
  start(KLEUR+3);a=kleurEngine.atelier;b=a.svg.getBoundingClientRect();for(let y=0;y<10;y++){ev(a.svg,'down',b.left+2,b.top+b.height*(y+.5)/10);if(!a.svg.querySelector('[mask]'))break;ev(a.svg,'move',b.right-2,b.top+b.height*(y+.5)/10);ev(a.svg,'up')}
  await wait(1500);must(screenBox.querySelector('.trots svg'),'toverkwast klaar')
  document.title='PASS kleuren '+out.join(' | ')
 }catch(e){document.title='FAIL '+e.message+' | '+out.join(' | ')}
})()
