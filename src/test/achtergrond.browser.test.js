// Append after spelhal.js in an isolated copy of index.html.
(()=>{
 const must=(b,m)=>{if(!b)throw Error(m)},v=n=>Number(getComputedStyle(document.querySelector('main')).getPropertyValue(n))
 save=()=>{}
 try{
  home(0);showTime(60,1);must(!v('--avond')&&!v('--nacht')&&!v('--maan'),'dag')
  showTime(20,.35);must(v('--avond')===1&&v('--nacht')<.2&&v('--maan')===0,'avond')
  showTime(1,.02);must(v('--nacht')===1&&v('--zon')===1&&v('--maan')===1,'nacht')
  let last=-1;for(let s=100;s>=0;s--){daylight(s/100);const n=v('--avond')+v('--nacht')+v('--zon')+v('--maan');must(n>=last,'niet vloeiend bij '+s);last=n}
  showTime(30,.9);must(!v('--nacht'),'extra tijd maakt het weer dag')
  const x=landscape(0);for(const n of [0,1,2])must(new DOMParser().parseFromString(landscape(n).replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"'),'image/svg+xml').querySelector('parsererror')===null,'svg '+n)
  must((x.match(/class="sun"/g)||[]).length===1&&(x.match(/class="balloon"/g)||[]).length===1&&!/NaN|undefined/.test(x),'svg inhoud')
  arcadeEngine.play(0,1);must(document.querySelector('.hal .scene'),'Spelhal')
  document.title='PASS achtergrond'
 }catch(e){document.title='FAIL '+e.message}
})()
