// Geluidjes en achtergrondmuziek. Alles wordt ter plekke opgewekt: eigen melodieën, geen geluidsbestanden.
let musicAllowed=true
const {sfx,blip,hum,stopHum,previewMusic,soundEngine}=(()=>{
const SCALE=[0,2,4,5,7,9,11]
const pitch=midi=>440*2**((midi-69)/12)
const degree=(d,key)=>60+key+12*Math.floor(d/7)+SCALE[(d%7+7)%7]

// Instrumenten
const noises=new WeakMap()
function noise(c){
 if(!noises.has(c)){const b=c.createBuffer(1,c.sampleRate/2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;noises.set(c,b)}
 return noises.get(c)
}
function osc(c,out,type,f,t,d,v,attack=.005,to=f){
 const o=c.createOscillator(),g=c.createGain()
 o.type=type;o.frequency.setValueAtTime(f,t);if(to!==f)o.frequency.exponentialRampToValueAtTime(to,t+d)
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+Math.max(d,attack+.02))
 o.connect(g).connect(out);o.start(t);o.stop(t+Math.max(d,attack+.02)+.02)
}
const play={
 bel(c,o,f,t,d,v){osc(c,o,'sine',f,t,d*1.6,v);osc(c,o,'sine',f*4,t,d*.35,v*.22)},
 fluit(c,o,f,t,d,v){osc(c,o,'triangle',f,t,d*1.2,v*.9,.03);osc(c,o,'sine',f*2,t,d,v*.15,.04)},
 pluk(c,o,f,t,d,v){osc(c,o,'triangle',f,t,d*.8,v);osc(c,o,'sine',f*2,t,d*.3,v*.3)},
 bas(c,o,f,t,d,v){osc(c,o,'triangle',f,t,d,v,.01);osc(c,o,'sine',f,t,d,v*.6,.01)},
 tik(c,o,f,t,d,v){
  const s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain()
  s.buffer=noise(c);b.type='bandpass';b.frequency.value=f;b.Q.value=1.2
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d)
  s.connect(b).connect(g).connect(o);s.start(t,Math.random()*.2,d+.02)
 },
 trom(c,o,f,t,d,v){osc(c,o,'sine',f*2.4,t,d,v,.003,f)}
}

// Elk effect: [instrument, midi-noot of frequentie, begin, duur, volume, glijdt naar]
const N=(i,m,t,d,v)=>[i,pitch(m),t,d,v],slide=(a,b,t,d,v,type='triangle')=>['glij',a,t,d,v,b,type]
const EFFECTS={
 goed:[[N('bel',72,0,.18,.3),N('bel',76,.08,.18,.3),N('bel',79,.16,.35,.34)],[N('bel',74,0,.18,.3),N('bel',79,.08,.18,.3),N('bel',83,.16,.35,.32)],[N('bel',76,0,.16,.3),N('bel',79,.07,.16,.3),N('bel',84,.14,.4,.32)]],
 bijna:[[slide(330,262,0,.16,.2,'sine'),slide(294,220,.17,.24,.18,'sine')]],
 fanfare:[[N('pluk',67,0,.16,.26),N('pluk',72,.13,.16,.26),N('pluk',76,.26,.16,.26),N('bel',79,.4,.7,.28),N('bel',84,.4,.8,.24),N('fluit',72,.4,.7,.14),N('bel',88,.62,.5,.14),N('bel',91,.74,.6,.12),['tik',6500,.4,.35,.1]]],
 ster:[[N('bel',84,0,.16,.22),N('bel',88,.06,.16,.22),N('bel',91,.12,.2,.22),N('bel',96,.18,.4,.18)]],
 tik:[[slide(520,760,0,.06,.16,'sine')]],
 hap:[[slide(420,880,0,.07,.24,'sine'),slide(520,1050,.09,.07,.2,'sine')]],
 rij:[[N('bel',72,0,.12,.24),N('bel',74,.05,.12,.24),N('bel',76,.1,.12,.24),N('bel',79,.15,.12,.24),N('bel',84,.2,.4,.26),['tik',5000,0,.25,.1]]],
 spring:[[slide(240,640,0,.17,.24)],[slide(270,700,0,.17,.24)]],
 prik:[[['tik',1800,0,.07,.7],slide(900,300,0,.08,.18,'sine')],[['tik',2300,0,.07,.7],slide(1050,360,0,.08,.18,'sine')]],
 plof:[[slide(210,90,0,.13,.35,'sine'),['tik',500,0,.05,.25]]],
 oei:[[slide(440,300,0,.14,.2),slide(330,200,.13,.28,.2)]],
 plek:[[N('pluk',72,0,.14,.26),N('bel',79,.09,.35,.28)]]
}
function perform(c,out,list,t){
 for(const [i,f,at,d,v,to,type] of list)i==='glij'?osc(c,out,type,f,t+at,d,v,.006,to):play[i](c,out,f,t+at,d,v)
}
const ready=()=>sound&&audio&&audio.state==='running'
const EFFECT_LEVELS=[0,.36,.75,.14]
let effects,effectsFor
function effectBus(){
 if(effectsFor!==audio){effectsFor=audio;effects=audio.createGain();effects.connect(audio.destination)}
 effects.gain.value=EFFECT_LEVELS[effectLevel]
 return effects
}
function sfx(name){if(ready()&&EFFECTS[name])perform(audio,effectBus(),pick(EFFECTS[name]),audio.currentTime+.005)}
// Kort zacht toontje van a naar b, voor kleine gebeurtenissen in de Spelhal.
function blip(a,b=a,d=.09){if(ready())osc(audio,effectBus(),'triangle',a,audio.currentTime,d,.2,.005,b)}

// Vriendjes neuriën: elk een eigen stem en twee zinnetjes, die elkaar bij elke tik afwisselen.
// note: grondtoon, tel: seconden per tel, klank: hoe open de mond is, tril: vibrato in cent, glij: traagheid tussen noten, los: hoe kort de noten zijn.
// Zinnetjes: trap van de toonladder en aantal tellen.
const VOICES=[
 {note:67,tel:.3,klank:1100,tril:22,glij:.03,los:.08,a:'4 1 7 1 6 1 4 2 2 1 4 3',b:'5 1 4 1 2 1 1 2 2 1 0 3'},
 {note:74,tel:.17,klank:1700,tril:8,glij:.008,los:.45,a:'0 1 2 1 4 1 2 1 5 1 4 1 7 2 4 2',b:'7 1 5 1 4 1 2 1 3 1 1 1 0 3'},
 {note:65,tel:.32,klank:1300,tril:26,glij:.07,los:.05,a:'2 1 5 2 4 1 2 1 1 1 2 3',b:'4 1 6 2 5 1 3 1 1 1 0 3'},
 {note:50,tel:.36,klank:750,tril:14,glij:.03,los:.14,a:'0 1 0 1 4 2 3 1 2 1 1 2',b:'2 1 2 1 1 1 -1 1 0 3'},
 {note:55,tel:.27,klank:1250,tril:20,glij:.02,los:.18,a:'0 1.5 0 .5 4 2 4 1.5 5 .5 7 3',b:'9 1.5 7 .5 5 1 4 1 6 1 8 1 7 3'},
 {note:62,tel:.2,klank:1500,tril:10,glij:.012,los:.28,a:'4 1 4 1 2 1 4 1 7 2 5 1 4 1 2 2',b:'3 1 3 1 1 1 3 1 6 2 4 1 1 1 0 2'},
 {note:60,tel:.4,klank:520,tril:34,glij:.05,los:.12,a:'4 1 2 2 4 1 2 2',b:'5 1 3 1 1 1 0 3'},
 {note:57,tel:.21,klank:1900,tril:12,glij:.015,los:.35,a:'0 1 4 1 0 1 4 1 2 1 3 1 4 2',b:'4 1 1 1 4 1 1 1 3 1 2 1 0 2'},
 {note:69,tel:.15,klank:2600,tril:45,glij:.02,los:.04,a:'0 1 1 1 2 1 3 1 4 2 3 1 4 1 5 1 6 1 7 3',b:'7 1 6 1 5 1 4 1 5 2 3 1 2 1 1 1 -1 1 0 3'}
]
for(const v of VOICES)for(const k of ['a','b']){const p=v[k].split(' ').map(Number);v[k]=p.filter((_,i)=>i%2===0).map((d,i)=>[d,p[i*2+1]])}
function sing(c,out,voice,part,t){
 const v=VOICES[voice],notes=v[part],total=notes.reduce((s,n)=>s+n[1],0)*v.tel,end=t+total+.12
 const warm=c.createOscillator(),rich=c.createOscillator(),mouth=c.createBiquadFilter(),mix=c.createGain(),env=c.createGain(),lfo=c.createOscillator(),depth=c.createGain()
 warm.type='triangle';rich.type='sawtooth';mix.gain.value=voice===6?.12:.38
 mouth.type='lowpass';mouth.frequency.value=v.klank;mouth.Q.value=1.5
 lfo.frequency.value=voice===8?24:5.4;depth.gain.value=v.tril;lfo.connect(depth);depth.connect(warm.detune);depth.connect(rich.detune)
 warm.connect(mouth);rich.connect(mix).connect(mouth);mouth.connect(env).connect(out)
 env.gain.setValueAtTime(0,t)
 let at=t
 notes.forEach(([d,beats],i)=>{
  const f=pitch(degree(d,v.note-60)),length=beats*v.tel
  for(const o of [warm,rich])i?o.frequency.setTargetAtTime(f,at,v.glij):o.frequency.setValueAtTime(f,at)
  env.gain.setTargetAtTime(.5,at,.022);env.gain.setTargetAtTime(i===notes.length-1?0:.14,at+length*(1-v.los),.03)
  at+=length
 })
 for(const o of [warm,rich,lfo]){o.start(t);o.stop(end)}
 return{end,warm}
}
let humming=null,part=0,lastVoice=-1
function stopHum(){
 if(!humming)return
 const h=humming;humming=null;clearTimeout(h.timer);h.friend?.classList.remove('neurie')
 h.bus.gain.setTargetAtTime(0,audio.currentTime,.03);setTimeout(()=>h.bus.disconnect(),250)
}
function hum(voice,volume){
 stopHum()
 if(!sound||!audio||!volume||!VOICES[voice])return
 part=voice===lastVoice?1-part:0;lastVoice=voice
 const bus=audio.createGain();bus.gain.value=volume*1.5;bus.connect(audio.destination)
 const friend=screenBox.querySelector('#friend,.playing .companion')
 const {end}=sing(audio,bus,voice,'ab'[part],audio.currentTime+.02)
 friend?.classList.add('neurie')
 humming={voice,part,bus,friend,timer:setTimeout(stopHum,(end-audio.currentTime)*1000+150)}
}
const style=document.createElement('style')
style.textContent=`.neurie{position:relative}#screen #friend.neurie{position:absolute}
.neurie::before,.neurie::after{content:"♪";position:absolute;z-index:2;right:8%;top:6%;font-size:3.6cqw;line-height:1;color:#205cae;-webkit-text-stroke:.5cqw #fff;paint-order:stroke fill;pointer-events:none}
.neurie::after{content:"♫";right:-4%;top:20%;color:#c93f1f}
.playing .companion{cursor:pointer}
@media(prefers-reduced-motion:no-preference){.neurie::before,.neurie::after{animation:noot 1.3s ease-out infinite}.neurie::after{animation-delay:.6s}@keyframes noot{0%{opacity:0;transform:translateY(2cqw) scale(.6)}30%{opacity:1}100%{opacity:0;transform:translateY(-3.5cqw) rotate(14deg)}}}`
document.head.append(style)
document.addEventListener('click',e=>{if(e.target.closest?.('.playing .companion'))playFriend()})

// Muziek: per maat acht stappen. Cijfers zijn trappen van de toonladder, een punt is rust.
const TUNES={
 thuis:{key:0,bpm:92,lead:'bel',beat:0,chords:[[0,5,3,4],[3,0,1,4]],
  a:'4 . 2 . 4 . 7 .|5 . 7 . 5 . 2 .|3 . 5 . 7 . 5 .|4 . 3 . 1 . . .',b:'5 . 5 6 7 . 5 .|4 . 2 . 4 . . .|3 . 3 4 5 . 3 .|4 . 6 . 8 . . .'},
 leren:{key:5,bpm:72,lead:'bel',beat:0,soft:.6,chords:[[0,3,0,4],[5,3,1,4]],
  a:'2 . . . 4 . . .|5 . . . 3 . . .|4 . . . 2 . . .|1 . . . . . . .',b:'7 . . . 5 . . .|3 . . . 5 . . .|3 . . . 1 . . .|4 . . . . . . .'},
 spelhal:{key:-5,bpm:124,lead:'pluk',beat:1,chords:[[0,0,3,4],[5,3,0,4]],
  a:'7 9 11 . 14 . 11 .|9 . 11 . 9 . 7 .|10 12 14 . 12 . 10 .|11 . 13 . 15 . . .',b:'14 . 12 . 16 . 14 .|12 . 10 . 14 . 12 .|11 . 9 11 14 . 11 .|13 . 11 . 8 . . .'},
 hop:{key:2,bpm:138,lead:'pluk',beat:2,chords:[[0,3,4,0],[5,4,3,4]],
  a:'0 . 2 4 7 . 4 2|3 . 5 7 10 . 7 5|8 . 6 4 6 . 8 .|7 . 4 . 2 . 0 .',b:'9 . 7 5 7 . 5 .|8 . 6 4 6 . 4 .|7 . 5 3 5 . 7 .|6 . 4 . 8 . . .'},
 puzzel:{key:-3,bpm:102,lead:'bel',beat:1,chords:[[0,5,1,4],[3,4,0,5]],
  a:'9 . 7 . 11 . 9 .|7 . 12 . 9 . . .|8 . 10 . 12 . 10 .|11 . 8 . 13 . . .',b:'12 . 14 . 10 . 12 .|13 . 11 . 15 . 13 .|14 . 11 . 9 . 11 .|12 . . . 14 . . .'},
 speuren:{key:3,bpm:116,lead:'pluk',beat:2,chords:[[5,3,4,5],[3,0,1,4]],
  a:'5 . 7 5 9 . 7 5|3 . 5 3 7 . 5 3|4 . 6 4 8 . 6 4|5 . . . 2 . . .',b:'7 . 5 . 3 . 5 .|4 . 7 . 2 . 4 .|3 . 5 . 1 . 3 .|4 . 6 . 8 . . .'},
 ruimte:{key:4,bpm:108,lead:'fluit',beat:1,chords:[[0,5,3,4],[3,0,5,4]],
  a:'7 . . 4 2 . . .|9 . . 7 5 . . .|10 . . 7 5 . 3 .|8 . . 6 4 . . .',b:'5 . 7 . 10 . . .|9 . 7 . 4 . . .|7 . 5 . 9 . . .|8 . 6 . 4 . . .'}
}
for(const t of Object.values(TUNES))for(const k of ['a','b'])t[k]=t[k].split('|').map(m=>m.trim().split(/\s+/).map(v=>v==='.'?null:Number(v)))
const ARCADE={blokjes:['puzzel',1.08,0],hop:['hop',1,0],slang:['speuren',.94,-2],muur:['ruimte',1.12,-2],doolhof:['speuren',1.06,0],oversteken:['hop',.9,3],schip:['ruimte',1,0],dozen:['puzzel',.84,-2]}

// Speelt stap n van een liedje: vorm A A B A, telkens vier maten.
function step(c,out,tune,n,t,rate,shift){
 const bar=Math.floor(n/8)%16,s=n%8,part=Math.floor(bar/4),b=part===2,length=30/(tune.bpm*rate),key=tune.key+shift
 const chord=tune.chords[b?1:0][bar%4],note=(b?tune.b:tune.a)[bar%4][s],f=d=>pitch(degree(d,key))
 if(note!==null)play[tune.lead](c,out,f(note)*(tune.lead==='bel'?2:1),t,length*2.2,.2)
 if(s===0||(tune.beat&&s===4))play.bas(c,out,f(chord)/2/(chord>3?2:1),t,length*(tune.beat?2:6),.22)
 // Zacht gebroken akkoord eronder
 if(tune.beat?s%2===1:s===2||s===6)play.pluk(c,out,f(chord+[2,4,2,4][s>>1]),t,length*1.4,tune.beat?.06:.075)
 if(tune.beat>0&&s%4===0)play.trom(c,out,55,t,.13,.16)
 if(tune.beat>0&&s%4===2)play.tik(c,out,4200,t,.05,.07)
 if(tune.beat>1&&s%2===1)play.tik(c,out,8000,t,.025,.05)
 return length
}
const LEVELS=[0,.3,.6,.11]
let now=null,preview=0
function wanted(){
 if(!sound||!musicLevel||document.hidden||!lock.hidden)return null
 if(performance.now()<preview)return ['thuis',1,0]
 if(!musicAllowed)return null
 const tune=screenBox.querySelector('[data-tune]')
 if(tune)return screenBox.querySelector('.halOver')?null:ARCADE[tune.dataset.tune]
 if(screenBox.querySelector('.hal'))return ['spelhal',1,0]
 if(screenBox.querySelector('.world'))return ['thuis',1,0]
 return screenBox.classList.contains('playing')?['leren',1,0]:null
}
function tick(){
 if(document.hidden)power()
 const want=ready()?wanted():null,id=want?want.join():null
 if(now&&now.id!==id){
  const old=now;now=null;old.bus.gain.cancelScheduledValues(0);old.bus.gain.setTargetAtTime(0,audio.currentTime,.08)
  setTimeout(()=>old.bus.disconnect(),700)
 }
 if(!id)return
 const tune=TUNES[want[0]],volume=LEVELS[musicLevel]*(tune.soft||1)*(humming?.12:1)
 if(!now){
  const bus=audio.createGain();bus.gain.value=0;bus.connect(audio.destination)
  now={id,bus,n:0,at:audio.currentTime+.15,volume:-1}
 }
 if(now.volume!==volume){now.volume=volume;now.bus.gain.setTargetAtTime(volume,audio.currentTime,.25)}
 if(now.at<audio.currentTime)now.at=audio.currentTime+.05
 while(now.at<audio.currentTime+.4){now.at+=step(audio,now.bus,tune,now.n,now.at,want[1],want[2]);now.n++}
}
setInterval(tick,120)
// Buiten beeld gaat het audiokanaal dicht: geen geluid en geen batterijverbruik.
function power(){
 if(!audio)return
 if(document.hidden){if(audio.state==='running')audio.suspend()}
 else if(audio.state==='suspended')audio.resume().catch(()=>{})
}
document.addEventListener('visibilitychange',()=>{tick();power()})
// Zachte tik bij menuknoppen en geheugenkaarten; antwoorden en spelknoppen hebben hun eigen geluid.
document.addEventListener('click',e=>{const b=e.target.closest?.('.world button,.playbar button,.grid .back');if(b&&b.id!=='friend'&&!b.closest('.console')){stopHum();sfx('tik')}},true)

return{sfx,blip,hum,stopHum,previewMusic(){preview=performance.now()+7000;tick()},
 soundEngine:{EFFECT_LEVELS,VOICES,sing,get humming(){return humming},EFFECTS,TUNES,ARCADE,LEVELS,perform,step,wanted,get playing(){return now?.id??null},tick}}
})()
