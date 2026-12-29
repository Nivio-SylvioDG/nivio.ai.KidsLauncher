// Append after spelhal.js in an isolated copy of index.html. PART picks the games, so parts can run side by side.
const E=arcadeEngine,report=[],part=typeof PART==='undefined'?[0,1,2,3,4,5,6,7]:PART
save=()=>{};sound=false
const must=(b,m)=>{if(!b)throw Error(m)}
const clearKeys=()=>{for(const k in E.keys)E.keys[k]=false}
// Runs a level without animation frames; bot gets called before each step.
function bot(i,n,seconds,think){
 E.play(i,n);E.freeze();const g=E.game
 let s=0;for(;s<seconds*60&&!E.done;s++){think(g,s);if(!E.done)g.update(1/60)}
 E.draw();clearKeys();return s/60
}
const tests=[
 n=>{E.play(0,n);E.freeze();const g=E.game;for(let i=0;i<g.test.goal;i++){g.test.line();for(let s=0;s<30&&!E.done;s++)g.update(1/60)}must(E.done&&E.stars===3,'rijen');E.play(0,n);E.freeze();must(E.game.test.full(),'vol bord')},
 n=>{
  // Every star must be reachable: greedy runs with varied jump moments, restarted before each star.
  const find=bot(1,n,150,(g,s)=>{const {p,T,solid,snails}=g.test;E.keys.right=true
   const tx=Math.floor((p.x+16)/T),ty=Math.floor((p.y+12)/T),wall=solid(Math.floor(p.x/T)+1,ty),gap=!solid(tx,ty+1)
   if(p.on&&(wall||gap||snails.some(q=>q.x-p.x>0&&q.x-p.x<48&&!(q.hide>0))))g.press('a')})
  must(E.done,'vlag niet bereikt')
  for(let k=0;k<3;k++){
   let hit=false
   search:for(let back=1;back<=9&&!hit;back++)for(let d=0;d<30&&!hit;d+=7)for(const again of [0,1,2]){
    E.play(1,n);E.freeze();const g=E.game,{p,got,ground,T,hits,snails,solid}=g.test,x=got[k].x-back*T+d,c=Math.floor(x/T)
    if(x<20||!(ground[c]<99))continue
    p.x=x;p.y=ground[c]*T-13;if(hits(p.x,p.y))continue
    snails.forEach(q=>q.hide=99);E.keys.right=true;let jumps=0
    for(let s=0;s<150&&!got[k].hit;s++){const edge=!solid(Math.floor((p.x+14)/T),Math.floor((p.y+15)/T));if(p.co>0&&(again<2?jumps<=again*2:jumps===0||edge)){g.press('a');jumps++}g.update(1/60);if(p.y>310)break}
    clearKeys();if(got[k].hit){hit=true;break search}
   }
   must(hit,'ster '+(k+1)+' onbereikbaar')
  }
  return find
 },
 n=>{const t=bot(2,n,900,(g,s)=>{const {state,bush,C,ROWS}=g.test,{head,d,food}=state()
   // Shortest path over the wrapped board, never straight back.
   const key=c=>c[1]*C+c[0],q=[[head,null,d]],seen=new Set([key(head)]);let way=null
   for(const [c,firstMove,dir] of q){if(c[0]===food[0]&&c[1]===food[1]){way=firstMove;break}
    for(const [k,v] of [['left',[-1,0]],['right',[1,0]],['up',[0,-1]],['down',[0,1]]]){if(c===head&&v[0]===-d[0]&&v[1]===-d[1])continue
     const e=[(c[0]+v[0]+C)%C,(c[1]+v[1]+ROWS)%ROWS];if(bush(e)||seen.has(key(e)))continue;seen.add(key(e));q.push([e,firstMove||k,v])}}
   must(way,'fruit onbereikbaar');g.press(way)});must(E.done&&E.stars===3,'niet klaar');return t},
 n=>{let off=0;const t=bot(3,n,900,(g,s)=>{const b=g.test.b;if(b.held)g.press('a');if(s%40===0)off=(Math.random()-.5)*60;g.drag(b.x+off)});must(E.done&&E.stars===3,'niet klaar, over '+E.game.test.bricks.length);return t},
 // Deze bot ontwijkt de spookjes niet en kan pech hebben: drie pogingen per level.
 n=>{let t;for(let poging=0;poging<3;poging++){t=bot(4,n,400,(g,s)=>{const {p,dots,free}=g.test;if(p.t>=.2&&p.t<.8)return
   const near=p.t>=.8,at=[p.x+(near?p.d[0]:0),p.y+(near?p.d[1]:0)],back=k=>{const v={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[k];return v[0]===-p.d[0]&&v[1]===-p.d[1]},q=[[at,null]],seen=new Set([at[1]*15+at[0]])
   if(dots.has(at[1]*15+at[0]))return
   for(const [c,f] of q){if(f&&dots.has(c[1]*15+c[0])){if(p.t===0||back(f)!==near)g.press(f);return}
    for(const [k,v] of [['left',[-1,0]],['right',[1,0]],['up',[0,-1]],['down',[0,1]]]){const e=[c[0]+v[0],c[1]+v[1]],i=e[1]*15+e[0];if(!free(...e)||seen.has(i))continue;seen.add(i);q.push([e,f||k])}}
   throw Error('bolletje onbereikbaar')});if(E.done&&E.stars===3)return t}throw Error('niet klaar')},
 n=>{
  // Plans with the real traffic: breadth first over place and time, then replays the plan in the game.
  let plan=[],wait=0
  const t=bot(5,n,240,(g,s)=>{const q=g.test;if(s%12)return
   if(!plan.length){
    const step=.2,first=[q.x,q.y,q.time,null,null],queue=[first],seen=new Set();let goal=null
    for(const c of queue){if(c[1]===0){goal=c;break}if(c[2]>q.time+25)continue
     for(const [k,dx,dy] of [['up',0,-1],[null,0,0],['left',-1,0],['right',1,0],['down',0,1]]){
      let x=Math.max(15,Math.min(465,c[0]+dx*30)),y=Math.min(9,c[1]+dy),ok=true
      const settle=k?.12:0
      for(let u=settle;u<=step+.02&&ok;u+=.02){const l=q.rows[y];if(l?.river&&u>settle)x+=l.v*.02;if(q.danger(y,x,c[2]+u)||x<8||x>472)ok=false}
      const id=Math.round(x/8)+','+y+','+Math.round(c[2]/step)
      if(!ok||seen.has(id))continue
      seen.add(id);queue.push([x,y,c[2]+step,c,k])}}
    if(!goal)return
    for(let c=goal;c[3];c=c[3])plan.unshift(c[4])
    plan.y=q.y
   }
   const k=plan.shift();if(k)g.press(k);if(q.trips!==plan.trips){plan=[];plan.trips=q.trips}})
  must(E.done&&E.stars===3,'overkant niet bereikt, trips '+E.game.test.trips);return t},
 n=>{const t=bot(6,n,600,(g,s)=>{const q=g.test,near=q.targets.map(v=>{const [x,y]=q.where(v);return x+q.dir*q.v*(250-y)/340}).sort((a,b)=>Math.abs(a-q.x)-Math.abs(b-q.x))[0];g.drag(near);E.keys.a=true});must(E.done&&E.stars===3,'niet klaar');return t},
 n=>{E.play(7,n);E.freeze();const g=E.game,{moves,w,walls,reach,state,dirs}=g.test,name=d=>d===1?'right':d===-1?'left':d===w?'down':'up'
  const begin=JSON.stringify(state());g.press('left');g.press('a');g.press('a');must(JSON.stringify(state())===begin,'terug')
  for(const [b,d] of moves){if(E.done)break
   const {man,boxes}=state(),to=b-d;must(boxes.includes(b)&&reach(walls,boxes,man).has(to),'zet kan niet')
   const q=[[man,[]]],seen=new Set([man]);let way
   for(const [c,p] of q){if(c===to){way=p;break}for(const [a,e] of dirs){const i=c+a+e*w;if(walls.has(i)||boxes.includes(i)||seen.has(i))continue;seen.add(i);q.push([i,[...p,a+e*w]])}}
   way.forEach(v=>g.press(name(v)));g.press(name(d))}
  must(E.done&&E.stars===3,'niet opgelost');return moves.length}
]
for(const i of part){
 let bad=[],times=[],shape=new Set()
 for(let n=1;n<=99;n++){
  profiles[active].arcade=undefined
  try{times.push(tests[i](n)||0)}catch(e){bad.push(n+': '+e.message)}
 }
 report.push((bad.length?'FAIL ':'ok ')+E.GAMES[i].name+' '+(99-bad.length)+'/99'+(times.some(Boolean)?', bot '+Math.round(Math.min(...times))+' tot '+Math.round(Math.max(...times)):'')+(bad.length?' | '+bad.slice(0,8).join(' ; '):''))
}
if(part.includes(0)){
 try{
  profiles[active].arcade={blokjes:'9x',hop:'32'};must(arcadeSummary()[0].done===0&&arcadeSummary()[1].stars===5,'herstel')
  E.record(E.GAMES[1],1,1);E.record(E.GAMES[1],3,1);E.record(E.GAMES[1],9,3);must(profiles[active].arcade.hop==='321','voortgang')
  E.picker(1);must(screenBox.querySelectorAll('.levels button').length===20&&screenBox.querySelectorAll('.levels button:not(:disabled)').length===4,'slot')
  E.picker(1,4);must(screenBox.querySelectorAll('.levels button').length===19,'99 levels')
  E.play(1,4);must(arcadeBack()&&screenBox.querySelector('.levels')&&arcadeBack()&&screenBox.querySelector('.shelf')&&arcadeBack()&&!screenBox.querySelector('.hal')&&!arcadeBack(),'terugknop')
  must(screenBox.querySelector('.hallButton'),'knop');arcadeAllowed=false;home(0);must(!screenBox.querySelector('.hallButton'),'knop uit');report.push('ok voortgang en navigatie')
 }catch(e){report.push('FAIL navigatie: '+e.message)}
}
document.body.innerHTML='<pre id=r>'+report.join('\n')+'</pre>'
