// Menu "Mijn apps": Android geeft de toegelaten apps door; naam en icoon komen van de app zelf.
// data = {apps:[{id,name,icon,min,op}], learn, arcade, over}; min is null zonder eigen limiet.
let openApp=()=>{}
const appMenu=(()=>{
const RASTER='<svg viewBox="0 0 24 24" aria-hidden="true" style="width:2.8cqw;height:2.8cqw"><rect x="2" y="2" width="8.6" height="8.6" rx="2.4" fill="#ffcf33"/><rect x="13.4" y="2" width="8.6" height="8.6" rx="2.4" fill="#fff"/><rect x="2" y="13.4" width="8.6" height="8.6" rx="2.4" fill="#fff"/><rect x="13.4" y="13.4" width="8.6" height="8.6" rx="2.4" fill="#9affdc"/></svg>'
const LOPER='<svg viewBox="0 0 24 32" aria-hidden="true"><path d="M5 4h14v3c0 5-6 6-6 9s6 4 6 9v3H5v-3c0-5 6-6 6-9S5 12 5 7z" fill="#ffcf6b" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/></svg>'
const css=document.createElement('style')
css.textContent=`
#screen .pager:has(.appKnop){gap:1cqw}
#screen .pager:has(.appKnop) button{font-size:2.1cqw;padding:0 1.3cqw;white-space:nowrap}
.world.apps .say{font-size:2.05cqw;padding-inline:1.7cqw}
#screen .pager .appKnop{display:flex;flex-direction:row;align-items:center;gap:.8cqw}
#screen .pager .appKnop:not(:active){background:#1f6fb8;color:#fff}
#screen .world.apps .tile{gap:.4cqw;padding:.8cqw .6cqw}
.world.apps .tile img{flex:none;width:9.6cqw;height:9.6cqw;object-fit:contain;filter:drop-shadow(0 .5cqw .3cqw #1b375940)}
.world.apps .tile .naam{flex:none;line-height:1.1;margin-top:.5cqw;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;max-width:100%;overflow-wrap:anywhere}
.world.apps .tile em{flex:none;display:flex;align-items:center;gap:.4cqw;font-style:normal;font-size:1.75cqw;font-weight:900;color:#23518a;background:#ffffffe0;border-radius:2cqw;padding:.3cqw 1.1cqw;margin-top:.5cqw;white-space:nowrap}
.world.apps .tile em svg{width:1.5cqw;height:2cqw}
.world.apps .tile.weinig em{background:#ffe9c2;color:#8a4b00}
#screen .world.apps .tile.op{background:#dfe6ee!important;box-shadow:0 .9cqw #a9b8c7}
.world.apps .tile.op img{filter:grayscale(1);opacity:.55}
.world.apps .tile.op em{background:#5a6b80;color:#fff}
#screen .world.apps .naarSpel{position:absolute;z-index:1;top:1.6cqw;left:2.4cqw;width:6.8cqw;height:6.8cqw;min-height:0;padding:0;border:0;border-radius:50%;box-shadow:0 .5cqw #2d5a8f33;background:#ffe27a;color:#8a4b00}
.world.apps .naarSpel svg{width:3.6cqw;height:3.6cqw}
.opent{position:absolute;inset:0;z-index:20;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.6cqw;background:#fffffff2;color:#20355a;font-weight:900;font-size:4cqw;text-align:center;border-radius:inherit}
.opent img{width:20cqw;height:20cqw;object-fit:contain}
.opent small{display:flex;align-items:center;gap:.8cqw;font-size:2.6cqw;color:#23518a}.opent small svg{width:2.4cqw;height:3.2cqw}
@media(prefers-reduced-motion:no-preference){.opent img{animation:starPop .5s both}.world.apps .schud{animation:schud .4s}@keyframes schud{25%{transform:translateX(-.7cqw)}75%{transform:translateX(.7cqw)}}}`
document.head.append(css)
function tile(a){
 const b=document.createElement('button'),name=document.createElement('span'),image=document.createElement('img')
 b.className='tile'+(a.op?' op':a.min!==null&&a.min<=5?' weinig':'')
 image.alt='';image.src=a.icon;name.className='naam';name.textContent=a.name;name.style.fontSize=(a.name.length>11?2.1:2.6)+'cqw'
 b.append(image,name)
 if(a.op||a.min!==null)b.insertAdjacentHTML('beforeend','<em>'+(a.op?'Morgen weer':LOPER+Number(a.min)+' min')+'</em>')
 b.onclick=()=>{
  if(screenBox.querySelector('.opent'))return
  if(!a.op)return opening(a)
  sfx('bijna');b.classList.remove('schud');void b.offsetWidth;b.classList.add('schud')
  screenBox.querySelector('.say').innerHTML='Morgen mag<br>het weer!';screenBox.querySelector('#friend').innerHTML=companion('think')
 }
 return b
}
function opening(a){
 sfx('ster')
 const cover=document.createElement('div'),image=document.createElement('img'),name=document.createElement('span')
 cover.className='opent';image.alt='';image.src=a.icon;name.textContent=a.name;cover.append(image,name)
 if(a.min!==null)cover.insertAdjacentHTML('beforeend','<small>'+LOPER+'nog '+Number(a.min)+' min</small>')
 screenBox.querySelector('.world').append(cover)
 clearTimeout(timer);timer=setTimeout(()=>openApp(a.id),900)
}
function show_(data,tab=0){
 const list=data.apps,pages=Math.max(1,Math.ceil(list.length/4));tab=(tab+pages)%pages
 const say=data.over?'De tijd<br>is op!':list.length?'Welke app<br>kies je?':'Er zijn nu<br>geen apps.'
 show('<div class="world apps">'+landscape(1)+'<div class="hill"></div><div class="say">'+say+'</div><button class="plain" id="friend" aria-label="Speel met je figuurtje">'+companion(data.over?'think':'wave')+'</button><h1><b></b>mijn apps!</h1>'+
  (data.learn?'<button class="naarSpel" aria-label="Terug naar de spelletjes">'+icon('huis')+'</button>':canSwitch?'<button class="switcher" aria-label="Wie speelt er? Van kind wisselen">'+buddy('wave',profiles[active].character)+'<i>⇄</i></button>':'')+
  '<button class="gate" aria-label="Ouders" title="Ouders"><svg viewBox="0 0 24 24" style="width:3cqw;height:3cqw" stroke="currentColor" stroke-width="2.4" fill="none"><rect x="4" y="10" width="16" height="12" rx="3"/><path d="M7 10V7a5 5 0 0110 0v3M12 15v3"/></svg></button>'+
  '<div class="shelf"></div><div class="pager">'+(pages>1?'<button aria-label="Vorige">❮</button>'+(pages>5?'<span class="paginas" role="img" aria-label="Pagina '+(tab+1)+' van '+pages+'"><b style="width:'+100/pages+'%;left:'+100*tab/pages+'%"></b></span>':repeat(pages,i=>'<i class="'+(i===tab?'on':'')+'"></i>'))+'<button aria-label="Volgende">❯</button>':'')+
  (data.arcade?'<button class="hallButton">Spelhal</button>':'')+'</div></div>')
 const q=s=>screenBox.querySelector(s),title=q('h1 b')
 title.textContent=profiles[active].name;title.style.fontSize=Math.min(8,51/title.textContent.length)+'cqw'
 q('.shelf').append(...list.slice(tab*4,tab*4+4).map(tile))
 q('#friend').onclick=()=>playFriend()
 q('.gate').onclick=()=>parentCheck()
 if(q('.naarSpel'))q('.naarSpel').onclick=()=>home(0)
 if(q('.switcher'))q('.switcher').onclick=()=>switchPlayer()
 if(q('.hallButton'))q('.hallButton').onclick=()=>openArcade()
 if(pages>1){const b=screenBox.querySelectorAll('.pager button'),fresh={...data,over:false};b[0].onclick=()=>show_(fresh,tab-1);b[1].onclick=()=>show_(fresh,tab+1)}
}
return Object.assign(show_,{RASTER})
})()
