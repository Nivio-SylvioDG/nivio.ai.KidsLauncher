// The Android host owns authentication, app launches, profile identity and time limits.
function attachLauncher(childName, years, hasApps, mode, multiple=false, arcade=false, learn=true, inArcade=false, brightness=-1) {
 const child=profiles[active]
 child.name=childName
 if(!localStorage.getItem('kidslauncher-demo-v1'))changeAge(years)
 arcadeAllowed=arcade
 save()
 if(mode!=='play'){
   musicAllowed=false
   clearTimeout(idleTimer)
   return
 }
 document.body.classList.add('app')
 prepareAudio()
 const send=action=>{location.href='kids:'+action}
 parentCheck=()=>send('pin')
 enableLight(brightness,v=>send('bright:'+v))
 canSwitch=!!multiple
 switchPlayer=()=>send('players')
 child.apps=hasApps?[0]:[]
 openApp=id=>send('open:'+id)
 const gamesHome=home
 home=(tab=page,external=false)=>{
   if(external||!learn)return send('apps')
   const back=!!screenBox.querySelector('.hal,.world.apps')
   gamesHome(tab,false)
   if(back)send('learn')
 }
 const sleep=sleepNow
 sleepNow=()=>{sleep();send('sleep')}
 const observer=new MutationObserver(()=>{if(lock.hidden)send('awake')})
 observer.observe(lock,{attributes:true,attributeFilter:['hidden']})
 if(inArcade)openArcade()
 else home(0)
 // Pas hierna: Android weet al dat dit scherm in de Spelhal begint.
 arcadeEnter=()=>send('arcade')
 resetIdle()
 setTimeout(()=>send('friend:'+child.character),300)
}

function gameSnapshot(){
 const child=profiles[active]
 return {names,games,age,auto,sound,sleepMinutes,clickVolume,musicLevel,effectLevel,character:child.character,arcade:arcadeSummary(),
   skills:child.skills.map((s,i)=>({enabled:s.enabled,level:s.level,auto:s.auto,stars:child.stars[i],
     rounds:s.rounds,done:s.done,size:roundSize(child,i),correct:score(s),tries:s.results.length}))}
}

// Values come exclusively from the native parent controls.
function updateGame(key,value,i){
 const child=profiles[active], skill=child.skills[i]
 if(key==='age'&&[2,3,4,5,6].includes(value))changeAge(value)
 else if(key==='character'&&Number.isInteger(value)&&names[value]){
   child.character=value
   prepareAudio();stopSound();playFriend()
 }else if(key==='sound')sound=!!value
 else if(key==='sleep'&&sleepOptions.includes(value))sleepMinutes=value
 else if(key==='volume'&&[0,1,2,3,4].includes(value)){
   clickVolume=value
   prepareAudio();stopSound();playFriend()
 }else if(key==='effects'&&[1,2,3].includes(value)){
   effectLevel=value
   prepareAudio();sfx('goed')
 }else if(key==='music'&&[0,1,2,3].includes(value)){
   musicLevel=value
   prepareAudio();previewMusic()
 }else if(key==='auto'){
   auto=!!value
   child.skills.forEach(s=>{s.auto=auto;s.batch=0})
 }else if(skill&&key==='level'&&stages.includes(value)){
   skill.level=value;skill.batch=0
 }else if(skill&&key==='enabled'){
   if(!value&&skill.enabled&&available().length===1)return false
   skill.enabled=!!value
 }else if(skill&&key==='adapt'){
   skill.auto=!!value;skill.batch=0
   auto=child.skills.every(s=>s.auto)
 }else if(skill&&key==='reset'){
   child.stars[i]=0;child.missed[i]=false
   Object.assign(skill,{cards:[],recent:[],results:[],done:0,rounds:0,batch:0,level:age-2})
 }else if(key==='resetArcade'){
   delete child.arcade
 }else if(key==='resetAll'){
   child.skills.forEach((s,n)=>{
     child.stars[n]=0;child.missed[n]=false
     Object.assign(s,{cards:[],recent:[],results:[],done:0,rounds:0,batch:0,level:age-2})
   })
 }else return false
 save()
 return document.querySelector('#storageWarning').hidden
}
