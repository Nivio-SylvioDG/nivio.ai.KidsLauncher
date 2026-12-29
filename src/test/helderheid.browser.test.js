// Append after spelhal.js in an isolated copy of index.html.
(async()=>{
 const $=q=>document.querySelector(q),must=(b,m)=>{if(!b)throw Error(m)},wait=ms=>new Promise(r=>setTimeout(r,ms)),out=[]
 save=()=>{}
 const tap=e=>{e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));e.click()}
 try{
  home(0);tap($('#battery'));must($('#light').hidden,'zonder app geen schuif')
  enableLight(-1,v=>out.push(v));must($('#light').hidden,'dicht bij start')
  tap($('#battery'));must(!$('#light').hidden&&$('#light output').textContent==='Auto','open op auto')
  for(const v of [60,40,20]){$('#light input').value=v;$('#light input').oninput()}
  await wait(150);must(out.join()==='20','slepen stuurt alleen de laatste: '+out)
  must($('#light output').textContent==='20%','tekst');tap($('#light button'));await wait(150);must(out.join()==='20,-1','auto')
  tap($('#battery'));must($('#light').hidden,'tweede tik sluit')
  tap($('#battery'));tap($('#screen'));must($('#light').hidden,'ernaast tikken sluit')
  arcadeEngine.play(1,1);tap($('#battery'));must($('.halOver')&&!$('#light').hidden,'Spelhal pauzeert')
  sleepNow();must($('#light').hidden,'slaap sluit');tap($('#battery'));must($('#light').hidden,'niet in slaapstand')
  document.title='PASS helderheid'
 }catch(e){document.title='FAIL '+e.message}
})()
