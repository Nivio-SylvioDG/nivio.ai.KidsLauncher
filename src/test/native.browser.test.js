// Append after native.js in an isolated copy of index.html with empty storage.
attachLauncher("Sam", 6, true, "settings")
sound=false
const initial=gameSnapshot()
function verify(b){if(!b)throw Error('controle mislukt')}
verify(initial.skills.length===44)
verify(updateGame('sleep',10,-1)&&!updateGame('sleep',8,-1))
verify(updateGame('level',4,0)&&gameSnapshot().skills[0].level===4)
verify(!updateGame('level',6,0))
verify(updateGame('auto',1,-1)&&gameSnapshot().skills.every(s=>s.auto))
verify(updateGame('adapt',0,1)&&!gameSnapshot().auto)
verify(updateGame('character',4,-1)&&gameSnapshot().character===4)
verify(!updateGame('character',10,-1))
verify(updateGame('age',6,-1))
for(let i=0;i<44;i++){start(i);verify(screenBox.querySelector('#title'));home(0)}
for(let i=1;i<44;i++)verify(updateGame('enabled',0,i))
verify(!updateGame('enabled',0,0))
verify(updateGame('reset',0,2)&&gameSnapshot().skills[2].stars===0)
profiles[active].stars[4]=3;profiles[active].skills[5].rounds=2
verify(updateGame('resetAll',0,-1)&&gameSnapshot().skills.every(s=>s.stars===0&&s.rounds===0&&s.tries===0))
console.log('44 spellen, instellingen, leerresultaten geslaagd')
