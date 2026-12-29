// Append after spelhal.js in an isolated copy of index.html. Renders every tune and effect without speakers.
(async()=>{
 const E=soundEngine,out=[],must=(b,m)=>{if(!b)throw Error(m)}
 save=()=>{}
 const level=b=>{const d=b.getChannelData(0);let p=0,s=0;for(const v of d){p=Math.max(p,Math.abs(v));s+=v*v}return[p,Math.sqrt(s/d.length)]}
 try{
  for(const [name,t] of Object.entries(E.TUNES)){
   for(const [k,part] of [['a',0],['b',1]]){must(t[k].length===4,name+' maten');t[k].forEach((m,i)=>{must(m.length===8,name+k+i+' heeft '+m.length+' stappen')
    // On the strong beats the melody belongs to the chord, otherwise it sounds wrong.
    for(const s of [0,4])if(m[s]!==null)must([0,2,4].includes(((m[s]-t.chords[part][i])%7+7)%7),name+' '+k+' maat '+i+' stap '+s+' vals')})}
   const c=new OfflineAudioContext(1,22050*12,22050),g=c.createGain();g.gain.value=E.LEVELS[2]*(t.soft||1);g.connect(c.destination)
   for(let n=0,at=0;at<11;n++)at+=E.step(c,g,t,n,at,1,0)
   const [p,r]=level(await c.startRendering());must(p<.6&&r>.01,name+' volume '+p+' '+r);out.push(name+' piek '+p.toFixed(2)+' gem '+r.toFixed(3))
  }
  for(const [name,list] of Object.entries(E.EFFECTS))for(const l of list){
   const c=new OfflineAudioContext(1,44100*2,44100),g=c.createGain();g.gain.value=.75;g.connect(c.destination);E.perform(c,g,l,0)
   const [p]=level(await c.startRendering());must(p>.05&&p<.8,name+' piek '+p);out.push(name+' '+p.toFixed(2))
  }
  must(E.VOICES.length===names.length,'stemmen')
  for(let i=0;i<names.length;i++)for(const k of ['a','b']){
   must(E.VOICES[i][k].every(n=>Number.isInteger(n[0])&&n[1]>0)&&(k==='a'||[0,7].includes(E.VOICES[i].b.at(-1)[0])),names[i]+' deuntje '+k)
   const c=new OfflineAudioContext(1,44100*5,44100),g=c.createGain();g.gain.value=clickLevels[2]*1.5;g.connect(c.destination);const r=E.sing(c,g,i,k,0)
   const [p]=level(await c.startRendering());must(r.end>1.2&&r.end<4.6&&p>.08&&p<.6,names[i]+' '+k+' piek '+p+' duur '+r.end);out.push(names[i]+' '+k+' '+r.end.toFixed(1)+'s piek '+p.toFixed(2))
  }
  audio=new OfflineAudioContext(1,48000,16000);sound=true;home(0)
  const tap=()=>screenBox.querySelector('#friend').click()
  tap();must(E.humming?.part===0&&screenBox.querySelector('#friend.neurie'),'tik 1');tap();must(E.humming.part===1,'tik 2')
  screenBox.querySelector('.tile').click();must(!E.humming,'stopt bij spel');screenBox.querySelector('.companion').click();must(E.humming,'vriendje in spel')
  openArcade();tap();must(E.humming,'vriendje in Spelhal');sleepNow();must(!E.humming,'slaapstand');lock.hidden=true;screenBox.inert=false
  clickVolume=0;tap();must(!E.humming,'stemvolume uit');clickVolume=2
  must(E.LEVELS[0]<E.LEVELS[3]&&E.LEVELS[3]<E.LEVELS[1]&&E.LEVELS[1]<E.LEVELS[2]&&E.EFFECT_LEVELS[3]<E.EFFECT_LEVELS[1]&&E.EFFECT_LEVELS[1]<E.EFFECT_LEVELS[2]&&clickLevels[4]<clickLevels[1],'volgorde volumes')
  const want=()=>E.wanted()?.[0]??null
  sound=true;home(0);must(want()==='thuis','thuis');start(0);must(want()==='leren','leren')
  openArcade();must(want()==='spelhal','hal')
  arcadeEngine.GAMES.forEach((g,i)=>{arcadeEngine.play(i,1);must(want()===E.ARCADE[g.id][0],g.id)})
  arcadeEngine.overlay(false);must(want()===null,'pauze');parents();must(want()===null,'ouders')
  home(0);musicLevel=0;must(want()===null,'muziek uit');musicLevel=1;sound=false;must(want()===null,'geluid uit');sound=true
  musicAllowed=false;must(want()===null,'ouderzone');previewMusic();must(want()==='thuis','voorproef');musicAllowed=true
  sleepNow();must(want()===null,'slaap')
  out.push('ok geluid')
 }catch(e){out.push('FAIL '+e.message)}
 document.body.innerHTML='<pre id=r>'+out.join(', ')+'</pre>'
})()
