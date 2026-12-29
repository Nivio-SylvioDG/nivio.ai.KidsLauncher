// Append after kleuren.js in an isolated copy of index.html, in a window the size of the tablet (1442x901).
;(async()=>{
 save=()=>{};profiles.splice(0,profiles.length,{...newProfile('Zoë',4),character:4});useProfile(0);sound=false
 document.body.classList.add('app');arcadeAllowed=true;canSwitch=true
 document.head.insertAdjacentHTML('beforeend','<style>*{animation:none!important;transition:none!important}</style>')
 enableLight(50,()=>{});showTime(120,.9);document.querySelector('#battery span').textContent='ϟ 99%'
 const found=new Map()
 function check(where){
  for(const e of screenBox.querySelectorAll('.world.apps .tile>*')){
   const r=e.getBoundingClientRect(),t=e.parentNode.getBoundingClientRect()
   if(r.bottom>t.bottom||r.top<t.top||(e.className==='naam'&&r.height<parseFloat(getComputedStyle(e).fontSize)))found.set('AFGESNEDEN '+e.textContent.slice(0,20)+' @ '+where,1)
  }
  // De pagina zelf mag nooit kunnen schuiven.
  for(const e of [document.documentElement,document.body,screenBox]){e.scrollTop=60;if(e.scrollTop||scrollY)found.set('SCHUIFT '+(e.id||e.tagName)+' @ '+where.replace(/ n\d$/,''),1);e.scrollTop=0}
  const list=[...document.querySelectorAll('main button,main select,main input,#battery,#timer,#title,.path,.halName,.halPath,.halOver .big,.say,.kaart,.strook span,.blader span,.pager .paginas,#testmodus')].filter(e=>{
   if(e.closest('[hidden],.keypad,#light')||getComputedStyle(e).visibility==='hidden')return false
   const r=e.getBoundingClientRect();return r.width>1&&r.height>1})
  const over=screenBox.querySelector('.halOver')
  const name=e=>e.id?'#'+e.id:(e.getAttribute('aria-label')||e.textContent.trim()||e.className).slice(0,18)
  list.forEach((a,i)=>{
   const r=a.getBoundingClientRect()
   if(r.left<-2||r.top<-2||r.right>innerWidth+2||r.bottom>innerHeight+2)found.set('BUITEN '+name(a)+' @ '+where.replace(/ n\d$/,''),1)
   list.slice(i+1).forEach(b=>{
    if(a.contains(b)||b.contains(a)||(over&&over.contains(a)!==over.contains(b)))return
    const q=b.getBoundingClientRect(),w=Math.min(r.right,q.right)-Math.max(r.left,q.left),h=Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top)
    // Het figuurtje raakt zijn tekstballon en de eerste tegel met een lege rand.
    if(w>2&&h>2&&!((a.id==='friend'||b.id==='friend')&&Math.min(w,h)<6))found.set(name(a)+' x '+name(b)+' ('+Math.round(w)+'x'+Math.round(h)+') @ '+where.replace(/ n\d$/,''),1)
   })
  })
 }
 try{
  // Het bordje dat Android toont zolang het toestel niet vastgezet is.
  document.querySelector('main').insertAdjacentHTML('beforeend','<div id="testmodus" style="position:absolute;z-index:9;left:50%;top:2px;width:230px;margin-left:-115px;height:18px">test</div>')
  for(const apps of [[],[0]])for(const a of [2,3,4,6]){profiles[0].apps=apps;changeAge(a);for(let p=0;p<Math.ceil(available().length/4);p++){home(p);check('start '+a+'j p'+p+(apps.length?' met apps':''))}}
  home(0,true);check('mijn apps')
  profiles[0].skills.forEach(s=>s.enabled=true)
  for(let i=0;i<44;i++)for(let l=0;l<5;l++){profiles[0].skills[i].level=l;start(i);check(games[i]+' n'+l)}
  game=0;round=1;success();check('gelukt');round=4;success();check('ronde klaar')
  game=40;kleurEngine.galerij();check('galerij');for(const i of [0,13,99]){game=40;kleurEngine.vrijKleuren(kleurEngine.PLATEN[i]);check('kleurplaat '+i)}
  screenBox.querySelector('.gereedschap .klaar').click();check('kleuren klaar')
  const icoon='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 9 9"><rect width="9" height="9" rx="2" fill="red"/></svg>')
  const lijst=n=>Array.from({length:n},(_,i)=>({id:'a.b'+i,name:['Kids','YouTube Kids voor kleuters','Camera','Bibliotheekverhaaltjes'][i%4],icon:icoon,min:[15,null,0,5][i%4],op:i%4===2}))
  for(const n of [0,1,4,9,30])for(const learn of [true,false])for(const over of [true,false]){appMenu({apps:lijst(n),learn,arcade:true,over});check('apps '+n)}
  appMenu({apps:lijst(4),learn:true,arcade:true,over:false});screenBox.querySelector('.tile.op').click();check('app op')
  openArcade();check('spelhal');arcadeEngine.GAMES.forEach((g,i)=>{arcadeEngine.picker(i);check('levels '+g.name);arcadeEngine.play(i,1);check('hal '+g.name);arcadeEngine.overlay(false);check('pauze '+g.name)})
  document.title=(found.size?'FAIL '+found.size:'PASS overlap')+' '+[...found.keys()].join(' | ')
 }catch(e){document.title='FAIL '+e.message+[...found.keys()].join(' | ')}
})()
