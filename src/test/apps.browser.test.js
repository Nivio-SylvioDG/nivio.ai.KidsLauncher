// Append after native.js in an isolated copy of index.html.
;(async()=>{
 const must=(ok,m)=>{if(!ok)throw Error(m)},q=s=>screenBox.querySelector(s),wait=ms=>new Promise(r=>setTimeout(r,ms))
 save=()=>{};profiles.splice(0,profiles.length,{...newProfile('Sam',4),character:0});useProfile(0)
 try{
  const opened=[],data={learn:true,arcade:true,over:false,apps:Array.from({length:6},(_,i)=>({id:'be.app'+i,name:i===1?'<img src=x onerror=alert(1)>':'App '+i,icon:'data:,',min:[15,null,0,5,30,1][i],op:i===2}))}
  openApp=id=>opened.push(id)
  appMenu(data);must(screenBox.querySelectorAll('.tile').length===4&&q('.naarSpel')&&q('.gate')&&q('.hallButton'),'menu')
  must(screenBox.querySelectorAll('.tile')[1].querySelector('.naam').textContent.startsWith('<img')&&!q('.naam img'),'naam is tekst')
  q('.tile.op').click();await wait(1000);must(!opened.length&&/Morgen/.test(q('.say').textContent),'tijd op')
  q('.tile').click();q('.tile').click();await wait(1000);must(opened.join()==='be.app0','eenmaal openen')
  appMenu(data);q('.pager button:nth-of-type(2)').click();must(screenBox.querySelectorAll('.tile').length===2,'pagina 2')
  q('.naarSpel').click();must(q('.world')&&!q('.world.apps'),'naar spelletjes')
  appMenu({...data,learn:false,arcade:false,over:true});must(!q('.naarSpel')&&!q('.hallButton')&&q('.gate')&&/tijd/.test(q('.say').textContent),'spelletjes op')
  appMenu({...data,apps:[]});must(!q('.tile')&&/geen/.test(q('.say').textContent),'leeg')
  profiles[0].apps=[0];home(0);must(q('.appKnop'),'knop');profiles[0].apps=[];home(0);must(!q('.appKnop'),'geen knop')
  document.title='PASS apps'
 }catch(e){document.title='FAIL '+e.message}
})()
