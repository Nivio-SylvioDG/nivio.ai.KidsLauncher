// Run after index.html in a disposable browser document, without writing to local storage.
save=()=>{}
profiles.splice(0,profiles.length,{...newProfile('Sam',3),character:0})
useProfile(0)
home(0)
sound=false
const clickOne=q=>screenBox.querySelector(q).click()
function checkDemo(condition){if(!condition)throw Error('check failed')}
clickOne('.gate')
const enterDigits=s=>[...s].forEach(d=>[...document.querySelectorAll('.keypad button')].find(b=>b.textContent===d).click())
enterDigits('00')
checkDemo(document.querySelector('.keypad'))
enterDigits(String(document.querySelector('.row').textContent.match(/\d+/g).reduce((a,b)=>a*b,1)))
clickOne('.parent button')
clickOne('input')
checkDemo(allowed().length===1)
clickOne('[aria-label="Klaar"]')
clickOne('.pager button:last-child')
clickOne('.tile')
checkDemo(document.querySelector('.desktop'))
clickOne('.desktop button')
approve();clickOne('input');launch(0);checkDemo(!document.querySelector('.desktop'))
parents();clickOne('.parent button:nth-of-type(4)')
checkDemo(document.querySelector('.keypad')&&!document.querySelector('.desktop'))
enterDigits('00')
checkDemo(document.querySelector('.keypad')&&!document.querySelector('.desktop'))
enterDigits(String(document.querySelector('.row').textContent.match(/\d+/g).reduce((a,b)=>a*b,1)))
clickOne('.desktop button')
for(let l=0;l<5;l++){
 changeAge(l+2)
 for(let i=0;i<44;i++){
 profiles[active].skills[i].enabled=true
 start(i)
 checkDemo(screenBox.querySelector('#title')&&game===i)
 home(0)
 }
}
changeAge(3)

profiles.push({...newProfile('Eva',6),character:2,apps:[1]})
for(const f of [parents,choosePlayer,settings,approve,editProfile,progressReport,profileList,desktop,parentCheck,soundCredits]){
 f();closeParentScreens();checkDemo(screenBox.querySelector('.world')&&active===0&&!allowed().length)
}
for(const f of [editProfile,progressReport,profileList]){
 f();screenBox.querySelector('[aria-label="Sluiten"]').click();checkDemo(screenBox.querySelector('.world'))
}
start(0);const wrong=[...screenBox.querySelectorAll('.answers button')].filter(b=>+b.ariaLabel!==answer)
wrong.forEach(b=>b.click())
checkDemo(screenBox.querySelectorAll('.objects text').length===answer&&screenBox.querySelectorAll('.retry').length===1&&screenBox.querySelector('header .path').getAttribute('aria-label')==='Ronde 1 van 3')
screenBox.querySelector('.answers button:not(:disabled)').click()
checkDemo(profiles[0].stars[0]===1)
let expired
const originalTimer=window.setTimeout
window.setTimeout=(fn,ms)=>{checkDemo(ms===60000);expired=fn;return 12}
parents()
window.setTimeout=originalTimer
expired()
checkDemo(screenBox.querySelector('.world'))
settings();sleepNow();checkDemo(screenBox.inert&&screenBox.querySelector('.world'))
beginWake();cancelWake();checkDemo(!lock.hidden&&wakeTimer===null)
const real=window.setTimeout;let finish
window.setTimeout=(fn,ms)=>{checkDemo(ms===2000);finish=fn;return 12}
beginWake();window.setTimeout=real;finish()
checkDemo(lock.hidden&&!screenBox.inert&&!allowed().length)
editProfile(false);document.querySelector('#childForm').requestSubmit()
clickVolume=2
audio=new OfflineAudioContext(1,48000,16000);sound=true
screenBox.querySelectorAll('.characters button')[1].onclick()
checkDemo(soundEngine.humming.voice===1&&profiles[0].character===0)
console.log('profile, sleep, retry, sound OK')
