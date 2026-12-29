// Kleurspelletjes: nummers 40 tot 43, met honderd tekeningen rond de vriendjes.
const kleurEngine=(()=>{
const KLEUR=40
const PALET=['#ff4d4d','#ff8a2b','#ffcf33','#8ed14b','#2fa866','#5fd3d8','#4f9bf5','#3b55b8','#a06be0','#ff8fc0','#e2439a','#a8683a','#f3cda0','#ffffff','#b9c2cf','#3a3f52']
const KLEURNAAM=['rood','oranje','geel','lichtgroen','groen','turquoise','blauw','donkerblauw','paars','lichtroze','roze','bruin','huidskleur','wit','grijs','zwart']
const LIJN='#302548'

// Bouwstenen: elk vlak kan je kleuren (klasse v), een lijn niet. De kleur is die van het voorbeeld.
const V=(tag,attrs,kleur)=>'<'+tag+' class="v" data-k="'+kleur+'" '+attrs+'/>'
const P=(d,k)=>V('path','d="'+d+'"',k),C=(x,y,r,k)=>V('circle','cx="'+x+'" cy="'+y+'" r="'+r+'"',k),E=(x,y,a,b,k,t='')=>V('ellipse','cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'"'+(t?' transform="rotate('+t+' '+x+' '+y+')"':''),k),B=(x,y,w,h,r,k)=>V('rect','x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'"',k)
const L=d=>'<path class="l" d="'+d+'"/>',Z=(x,y,r=.9)=>'<circle class="z" cx="'+x+'" cy="'+y+'" r="'+r+'"/>'
const G=(x,y,s,inner,rot=0)=>'<g transform="translate('+x+' '+y+')'+(rot?' rotate('+rot+')':'')+' scale('+s+')">'+inner+'</g>'
const [rood,oranje,geel,licht,groen,turq,blauw,donker,paars,roze,fel,bruin,huid,wit,grijs,zwart]=PALET
const ster5=(r,k)=>P(Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;return(i?'L':'M')+(Math.cos(a)*q).toFixed(1)+' '+(Math.sin(a)*q).toFixed(1)}).join('')+'Z',k)
// Bestaande plaatjes uit de app als kleurvlakken.
function plaatje(name,size=26){
 const box=document.createElementNS('http://www.w3.org/2000/svg','svg');box.innerHTML=paths[name]
 const inner=[...box.children].map((e,i)=>{
  const attrs=[...e.attributes].filter(a=>!['fill','stroke','stroke-width'].includes(a.name)).map(a=>a.name+'="'+a.value+'"').join(' ')
  const dark=e.getAttribute('fill')==='black'&&e.tagName==='circle'
  if(dark)return '<circle class="z" '+attrs+'/>'
  return e.tagName!=='path'||/z/i.test(e.getAttribute('d'))||!i?V(e.tagName,attrs,e.getAttribute('fill')==='white'?huid:e.getAttribute('fill')==='black'?bruin:name==='regen'?grijs:paint[name]||geel):'<path class="l" '+attrs+'/>'
 }).join('')
 return '<g transform="translate('+-size/2+' '+-size+') scale('+size/100+')" stroke-width="'+110/size+'">'+inner+'</g>'
}
// Voorwerpen: het midden onderaan is (0,0).
const DING={
 taart:()=>B(-17,-12,34,12,2,roze)+B(-12,-22,24,10,2,wit)+P('M-12 -20V-17Q-9 -13 -6 -17Q-3 -13 0 -17Q3 -13 6 -17Q9 -13 12 -17V-20Q12 -22 10 -22H-10Q-12 -22 -12 -20Z',fel)+[-7,0,7].map((x,i)=>B(x-1.2,-29,2.4,7,.5,[blauw,geel,licht][i])+P('M'+x+' -34Q'+(x+3)+' -30 '+x+' -29Q'+(x-3)+' -30 '+x+' -34Z',oranje)).join('')+E(0,0,20,2.2,grijs),
 cadeau:()=>B(-12,-18,24,18,1.5,paars)+B(-14,-23,28,6,1.5,fel)+B(-2.5,-23,5,23,0,geel)+P('M0 -23C-12 -36 -16 -22 0 -23Z',geel)+P('M0 -23C12 -36 16 -22 0 -23Z',geel),
 ballon:()=>L('M-9 -16Q-6 -4 0 4M1 -22V4M10 -15Q8 -4 0 4')+E(-10,-25,7,9,rood)+E(11,-24,7,9,blauw)+E(1,-32,7.5,9.5,geel),
 zandkasteel:()=>B(-18,-14,36,14,1,huid)+B(-16,-25,9,12,0,geel)+B(7,-25,9,12,0,geel)+P('M-18 -25L-11.5 -34L-5 -25Z',oranje)+P('M5 -25L11.5 -34L18 -25Z',oranje)+P('M-4 0V-6Q0 -11 4 -6V0Z',bruin)+L('M11.5 -34V-41')+P('M11.5 -41L19 -38L11.5 -35Z',rood),
 emmer:()=>L('M-9 -15Q0 -28 9 -15')+P('M-10 -15H10L7 0H-7Z',blauw)+E(0,-15,10,2.4,turq),
 sneeuwman:()=>C(0,-10,10,wit)+C(0,-25,7.5,wit)+B(-6,-40,12,8,1,donker)+B(-9,-33,18,2.6,1,donker)+Z(-2.6,-27)+Z(2.6,-27)+P('M0 -25L9 -23.5L0 -22.5Z',oranje)+P('M-7 -19Q0 -15 7 -19L8 -16Q0 -11 -8 -16Z',rood)+P('M4 -16L9 -7L5 -6L2 -14Z',rood)+Z(0,-9)+Z(0,-5)+L('M-10 -13L-18 -20M10 -13L18 -20'),
 raket:()=>P('M-7 -8L-15 0V-12L-7 -20Z',rood)+P('M7 -8L15 0V-12L7 -20Z',rood)+P('M0 -46C10 -36 9 -14 7 -4H-7C-9 -14 -10 -36 0 -46Z',wit)+P('M0 -46C4 -42 6.5 -37 7.6 -32H-7.6C-6.5 -37 -4 -42 0 -46Z',rood)+C(0,-23,4.4,turq)+P('M-5 -4H5L3 3L0 9L-3 3Z',oranje),
 planeet:()=>C(0,-14,12,oranje)+L('M-10 -19Q0 -15 10.5 -19M-11.5 -12Q0 -8 11.5 -12')+P('M-20 -8C-24 -14 -14 -18 -11 -18C-14 -15 -18 -12 -16 -10C-10 -6 14 -16 16 -20C17 -22 12 -22 10 -22C14 -25 23 -24 20 -18C16 -10 -14 -1 -20 -8Z',geel),
 ster:()=>G(0,-9,1,ster5(9,geel)),sterren:()=>G(-9,-22,1,ster5(6,geel))+G(8,-28,1,ster5(4.6,geel))+G(5,-10,1,ster5(7,geel)),
 schuur:()=>P('M-19 0V-22L-11 -33H11L19 -22V0Z',rood)+P('M-22 -20L-12 -36H12L22 -20L18 -18L10 -31H-10L-18 -18Z',bruin)+B(-8,-15,16,15,0,huid)+L('M-8 -15L8 0M8 -15L-8 0M0 -15V0')+C(0,-23,3.4,geel),
 hek:()=>B(-20,-15,40,3.4,1,huid)+B(-20,-8,40,3.4,1,huid)+[-17,-6,5,16].map(x=>P('M'+(x-2.4)+' 0V-18L'+x+' -21L'+(x+2.4)+' -18V0Z',wit)).join(''),
 trommel:()=>P('M-14 -16V-3Q0 4 14 -3V-16Z',rood)+E(0,-16,14,4.4,wit)+L('M-14 -14L-7 0L0 -12L7 0L14 -14')+L('M-14 -30L-3 -17M14 -30L3 -17')+C(-14,-30,2.2,geel)+C(14,-30,2.2,geel),
 gitaar:()=>G(0,-13,1,B(-2.2,-31,4.4,24,1,bruin)+B(-4,-37,8,7,1.5,zwart)+P('M0 -11C9 -11 8 -4 7 -2C15 2 12 13 0 13C-12 13 -15 2 -7 -2C-8 -4 -9 -11 0 -11Z',oranje)+C(0,1,3.4,zwart)+L('M-1 -30V6M1 -30V6'),18),
 doel:()=>P('M-20 0V-26H20V0H17V-23H-17V0Z',wit)+L('M-17 -16H17M-17 -9H17M-10 -23V0M-3 -23V0M4 -23V0M11 -23V0'),
 tent:()=>P('M0 -30L-22 0H22Z',oranje)+P('M0 -30L-8 0H8Z',geel)+L('M0 -30V-36')+P('M0 -36L7 -33.5L0 -31Z',rood),
 kampvuur:()=>P('M0 -27C10 -18 12 -10 7 -4H-7C-12 -10 -8 -14 -6 -19Q-3 -16 -2 -18Q-2 -23 0 -27Z',oranje)+P('M0 -16C5 -11 5 -7 3 -4H-3C-5 -7 -3 -11 0 -16Z',geel)+G(0,-2,1,B(-14,-2.5,28,5,2.5,bruin),12)+G(0,-2,1,B(-14,-2.5,28,5,2.5,bruin),-12),
 slee:()=>B(-17,-12,34,4,2,rood)+L('M-11 -8V-3M8 -8V-3M-18 -2H13Q21 -2 19 -11'),
 trein:()=>B(-19,-15,24,11,1,blauw)+B(-19,-28,12,14,1,rood)+B(-21,-31,16,4,1.5,donker)+B(-16,-25,6,6,.5,turq)+B(-1,-23,4.4,8,0,zwart)+P('M5 -15H12L15 -4H5Z',geel)+C(-13,-3,4.4,grijs)+C(-2,-3,4.4,grijs)+C(9,-3,4.4,grijs)+C(3,-29,3.4,wit)+C(9,-34,4.2,wit),
 auto:()=>P('M-20 -4V-12Q-19 -14 -13 -14L-8 -23H7L13 -14Q20 -14 20 -9V-4Z',rood)+P('M-10 -14L-6.4 -21H-.8V-14Z',turq)+P('M1.4 -14V-21H6L10 -14Z',turq)+C(-11,-4,5,zwart)+C(11,-4,5,zwart)+C(-11,-4,2,grijs)+C(11,-4,2,grijs)+C(18,-10,1.8,geel),
 vliegtuig:()=>P('M-18 -16L-23 -28H-17L-10 -17Z',rood)+P('M-20 -16Q-20 -8 -6 -7H10Q21 -8 21 -13Q19 -19 8 -20H-10Z',wit)+P('M-6 -12H7L-6 -1H-12Z',blauw)+P('M9 -20Q17 -18 18 -14H9Z',turq)+C(-9,-15,1.8,turq)+C(-3,-15.6,1.8,turq)+C(3,-15.8,1.8,turq),
 boek:()=>P('M0 -14Q-10 -20 -19 -15V0Q-10 -4 0 1Z',turq)+P('M0 -14Q10 -20 19 -15V0Q10 -4 0 1Z',geel)+L('M-15 -11Q-9 -13 -4 -10M-15 -7Q-9 -9 -4 -6M4 -10Q9 -13 15 -11M4 -6Q9 -9 15 -7'),
 boeken:()=>B(-15,-5.4,30,5.4,1,rood)+B(-12,-11,27,5.6,1,blauw)+B(-15,-16.6,26,5.6,1,geel)+B(-9,-22,22,5.4,1,licht),
 bed:()=>B(-21,-24,4,24,1.5,bruin)+B(17,-17,4,17,1.5,bruin)+B(-17,-12,34,8,1,blauw)+B(-16,-17,12,6,3,wit)+P('M-6 -14H17V-6H-6Z',paars),
 lamp:()=>B(-1.5,-24,3,22,1,grijs)+P('M-7 -38H7L12 -23H-12Z',geel)+E(0,-1.6,8,2.2,bruin),
 pan:()=>B(-13,-13,26,13,3,grijs)+E(0,-13,13,3.4,oranje)+L('M-13 -9H-19M13 -9H19M-5 -20Q-8 -24 -5 -28M3 -20Q0 -24 3 -28'),
 ijsje:()=>P('M-8 -20L0 0L8 -20Z',huid)+L('M-5 -13L4 -19M-3 -7L6 -15')+C(-5,-23,6,roze)+C(5,-23,6,turq)+C(0,-31,6,geel)+C(0,-38,2,rood),
 pizza:()=>P('M-16 -26Q0 -34 16 -26L0 0Z',geel)+P('M-18 -25Q0 -36 18 -25L16 -21Q0 -30 -16 -21Z',bruin)+C(-4,-18,3,rood)+C(5,-19,3,rood)+C(0,-10,2.6,rood),
 palm:()=>P('M-3 0Q-6 -18 1 -32L5 -31Q0 -16 4 0Z',bruin)+['M2 -32Q-10 -44 -20 -30Q-9 -34 2 -32Z','M2 -32Q-14 -34 -17 -19Q-9 -28 2 -32Z','M3 -32Q16 -44 24 -29Q13 -34 3 -32Z','M3 -32Q18 -32 19 -18Q12 -28 3 -32Z','M2 -32Q0 -46 9 -47Q8 -38 2 -32Z'].map((d,i)=>P(d,i%2?licht:groen)).join('')+C(0,-30,2.4,bruin)+C(5,-29,2.4,bruin),
 krab:()=>L('M-9 -5L-16 -1M-9 -8L-17 -6M9 -5L16 -1M9 -8L17 -6M-4 -13V-18M4 -13V-18')+E(0,-8,11,7,rood)+C(-15,-15,4.4,rood)+C(15,-15,4.4,rood)+C(-4,-19,2.2,wit)+C(4,-19,2.2,wit)+Z(-4,-19)+Z(4,-19)+L('M-4 -7Q0 -3 4 -7'),
 schelp:()=>P('M0 0C-20 -4 -13 -20 0 -20C13 -20 20 -4 0 0Z',roze)+L('M0 0V-19M0 0L-8 -16M0 0L8 -16'),
 zeewier:()=>P('M-9 0Q-15 -10 -9 -18Q-14 -26 -8 -34Q-4 -26 -6 -18Q-2 -10 -5 0Z',groen)+P('M4 0Q-1 -8 4 -14Q0 -20 5 -27Q10 -20 7 -14Q12 -8 8 0Z',licht),
 inktvis:()=>[-11,-4,4,11].map((x,i)=>P('M'+(x-3)+' -14Q'+(x-6)+' -4 '+(x-2)+' 0Q'+(x+3)+' 0 '+(x+1)+' -4Q'+x+' -9 '+(x+3)+' -14Z',paars)).join('')+P('M-15 -12C-17 -40 17 -40 15 -12Q0 -7 -15 -12Z',paars)+C(-5,-22,3.4,wit)+C(5,-22,3.4,wit)+Z(-5,-22,1.4)+Z(5,-22,1.4)+L('M-4 -15Q0 -12 4 -15'),
 walvis:()=>P('M14 -14Q18 -22 13 -28Q20 -28 21 -23Q24 -28 29 -26Q27 -18 20 -13Z',blauw)+P('M-20 -10C-20 -28 10 -28 20 -13C18 0 -18 4 -20 -10Z',blauw)+P('M-19.6 -7Q-4 -2 13 -3C2 4 -17 4 -19.6 -7Z',wit)+Z(-12,-13,1.3)+L('M-5 -23Q-5 -31 -11 -31M-5 -23Q-5 -31 1 -31'),
 robot:()=>L('M0 -32V-37M-11 -14H-17V-8M11 -14H17V-8')+C(0,-38,2,rood)+B(-8,-32,16,11,2.5,turq)+B(-11,-20,22,14,2.5,grijs)+B(-8,-6,6,6,1,donker)+B(2,-6,6,6,1,donker)+C(-3.4,-27,2,geel)+C(3.4,-27,2,geel)+B(-6,-16,12,6,1,licht),
 dino:()=>P('M-22 -4Q-12 -4 -10 -14Q-4 -24 5 -20L6 -30Q8 -38 16 -36Q24 -34 21 -28L13 -26Q14 -12 9 -8V0H4V-5H-3V0H-8V-5Q-14 -1 -22 -4Z',groen)+['M-9 -16L-10 -23L-4 -20Z','M-3 -21L-1 -28L3 -22Z','M5 -27L1 -33L7 -34Z'].map(d=>P(d,oranje)).join('')+Z(15,-32),
 paddenstoel:()=>P('M-5 0Q-3 -8 -5 -14H5Q3 -8 5 0Z',huid)+P('M-15 -13C-14 -34 14 -34 15 -13Q0 -9 -15 -13Z',rood)+C(-7,-19,2.4,wit)+C(1,-24,2.8,wit)+C(8,-18,2.4,wit),
 korf:()=>P('M-15 0C-18 -14 -10 -32 0 -32C10 -32 18 -14 15 0Z',geel)+L('M-15.6 -8H15.6M-13.6 -16H13.6M-10 -24H10')+C(0,-5,3.6,bruin),
 vlinder:()=>P('M0 -14C-6 -30 -20 -26 -15 -15C-20 -8 -8 -1 0 -11Z',fel)+P('M0 -14C6 -30 20 -26 15 -15C20 -8 8 -1 0 -11Z',fel)+C(-10,-19,2.6,geel)+C(10,-19,2.6,geel)+E(0,-13,1.8,7,zwart)+L('M0 -20Q-2 -25 -5 -25M0 -20Q2 -25 5 -25'),
 slak:()=>P('M-16 0H15Q20 -2 18 -12Q17 -16 13 -14Q12 -6 4 -6H-10Z',huid)+C(-3,-13,10,oranje)+L('M-3 -13Q-1 -17 -5 -17Q-10 -15 -7 -10Q-2 -7 2 -12M16 -14L15 -20M18 -13L21 -18'),
 kerstboom:()=>B(-3,-6,6,6,0,bruin)+P('M0 -24L-17 -5H17Z',groen)+P('M0 -34L-13 -16H13Z',groen)+P('M0 -42L-9 -27H9Z',groen)+G(0,-43,1,ster5(4.6,geel))+C(-7,-10,2.2,rood)+C(4,-12,2.2,geel)+C(-2,-20,2.2,blauw)+C(4,-28,1.9,rood),
 pompoen:()=>P('M-2 -21Q-1 -27 4 -28L5 -25Q2 -24 2 -21Z',groen)+E(-9,-11,8,10.5,oranje)+E(9,-11,8,10.5,oranje)+E(0,-11,8,11.5,oranje)+P('M-8 -14L-5 -18L-2 -14Z',zwart)+P('M2 -14L5 -18L8 -14Z',zwart)+P('M-8 -8Q0 -1 8 -8Q0 -5 -8 -8Z',zwart),
 paasei:()=>P('M0 -30C-12 -30 -18 0 0 0C18 0 12 -30 0 -30Z',turq)+P('M-10.6 -18L-6 -14L-2 -18L2 -14L6 -18L10.6 -18L12 -11L8 -7L4 -11L0 -7L-4 -11L-8 -7L-12 -11Z',geel)+C(0,-24,2.2,fel),
 mand:()=>L('M-14 -13Q0 -40 14 -13')+E(-6,-15,5,6,rood)+E(5,-15,5,6,licht)+P('M-16 -13H16L12 0H-12Z',bruin)+L('M-14.6 -8H14.6M-6 -13L-4 0M6 -13L4 0'),
 vlieger:()=>P('M0 -42L-12 -28L0 -28Z',rood)+P('M0 -42L12 -28L0 -28Z',geel)+P('M-12 -28L0 -10V-28Z',blauw)+P('M12 -28L0 -10V-28Z',licht)+L('M0 -10Q-8 -4 0 0Q8 4 2 9')+P('M-3 -4L-8 -7V-1Z',fel)+P('M-3 -4L2 -7V-1Z',fel),
 glijbaan:()=>L('M-15 0V-30M-7 0V-30M-15 -8H-7M-15 -15H-7M-15 -22H-7')+P('M-16 -30H-4Q2 -30 5 -20Q8 -6 21 -5V0Q4 0 0 -16Q-2 -24 -6 -25H-16Z',rood),
 schommel:()=>L('M-18 0L-12 -34M-6 0L-12 -34M18 0L12 -34M6 0L12 -34M-5 -33V-12M5 -33V-12')+B(-15,-36,30,3.4,1.5,rood)+B(-7,-12.6,14,3,1,geel),
 regenboog:()=>[[21,rood],[17,oranje],[13,geel],[9,licht],[5,blauw]].map(([r,k])=>P('M'+-r+' 0A'+r+' '+r+' 0 0 1 '+r+' 0Z',k)).join(''),
 gieter:()=>L('M9 -13Q21 -14 9 -3')+P('M-9 -10L-20 -19L-22 -16L-9 -3Z',groen)+B(-10,-16,20,16,2.5,groen)+E(0,-16,10,2.6,licht),
 zonnebloem:()=>L('M0 0V-22')+P('M0 -5Q-11 -14 -12 -5Q-6 0 0 -5Z',groen)+P('M0 -8Q11 -17 12 -8Q6 -3 0 -8Z',groen)+repeat(8,i=>E(0,-39,3.6,6,geel,0).replace('/>',' transform="rotate('+45*i+' 0 -30)"/>'))+C(0,-30,5.4,bruin),
 kruiwagen:()=>L('M6 -6L22 -14M8 -5L11 0')+P('M-15 -16H13L7 -5H-9Z',oranje)+C(-12,-3,4,zwart)+C(-5,-18,4,licht)+C(3,-19,4,rood),
 cactus:()=>B(-4.5,-32,9,32,4.5,groen)+P('M-4 -14H-9V-22A2.6 2.6 0 0 0 -14.4 -22V-13Q-14 -8 -9 -8H-4Z',groen)+P('M4 -18H9V-26A2.6 2.6 0 0 1 14.4 -26V-17Q14 -12 9 -12H4Z',groen)+C(0,-33,3.2,fel),
 tractor:()=>B(-3,-18,20,11,1.5,groen)+P('M-15 -8V-29H1V-8Z',groen)+B(-12,-26,10,9,.5,turq)+B(8,-26,3,8,.5,zwart)+C(-9,-8,8.4,zwart)+C(-9,-8,4,geel)+C(12,-5,5,zwart)+C(12,-5,2.2,geel),
 draak:()=>P('M-3 -17Q-14 -36 -20 -22Q-15 -22 -14 -17Q-10 -19 -7 -13Z',fel)+P('M-21 -2Q-10 -2 -9 -12Q-6 -22 4 -20Q3 -34 13 -34Q23 -33 21 -26L14 -23Q15 -10 9 -6V0H3V-4H-3V0H-9V-4Q-14 1 -21 -2Z',licht)+P('M9 -33L10 -40L14 -34Z',geel)+Z(14,-29)+P('M22 -27L29 -30L27 -26L30 -23L22 -24Z',oranje),
 kasteel:()=>B(-14,-24,28,24,0,grijs)+B(-21,-32,10,32,0,grijs)+B(11,-32,10,32,0,grijs)+P('M-23 -32L-16 -44L-9 -32Z',fel)+P('M9 -32L16 -44L23 -32Z',fel)+P('M-14 -24V-29H-8.6V-26H-2.6V-29H2.6V-26H8.6V-29H14V-24Z',wit)+P('M-5 0V-8Q0 -15 5 -8V0Z',bruin)+B(-18,-25,4,6,2,geel)+B(14,-25,4,6,2,geel),
 schatkist:()=>B(-15,-13,30,13,1.5,bruin)+P('M-15 -13Q-15 -25 0 -25Q15 -25 15 -13Z',oranje)+B(-3,-16,6,7,1,geel)+Z(0,-12.4)+C(-8,-13,2.8,geel)+C(8,-13,2.8,geel),
 microfoon:()=>L('M0 -24V-1')+E(0,-1,7,2,zwart)+E(0,-29,4.4,6,grijs)+L('M-4 -29H4M0 -35V-23'),
 noten:()=>L('M-8 -8V-26L6 -30V-12')+E(-11,-7,4,3,paars)+E(3,-11,4,3,paars)+L('M15 -18V-34Q20 -32 20 -27')+E(12,-17,3.6,2.8,fel),
 ezel:()=>L('M-9 -8L-14 0M9 -8L14 0M0 -36V-41')+B(-15,-37,30,28,1,wit)+C(6,-28,4,geel)+P('M-15 -16Q-6 -26 2 -17Q9 -23 15 -17V-9H-15Z',licht)+B(-17,-10,34,3,1,bruin),
 verf:()=>P('M0 -20C-18 -20 -20 0 -4 0C2 0 -2 -6 4 -7C18 -6 18 -20 0 -20Z',huid)+C(-9,-10,2.6,rood)+C(-4,-15,2.6,geel)+C(4,-15.4,2.6,blauw)+C(-7,-4,2.4,groen),
 blokken:()=>B(-16,-13,13,13,1.5,rood)+B(1,-13,13,13,1.5,blauw)+B(-8,-26,13,13,1.5,geel)+L('M-13 -3L-9.5 -10L-6 -3M-12 -5.4H-7M5 -10V-3H8Q11 -5 8 -6.6Q11 -8 8 -10ZM2 -22Q-4 -25 -4 -19.5Q-4 -14 2 -17'),
 wolk:()=>P('M-14 0C-24 0 -22 -12 -13 -11C-12 -21 4 -22 6 -13C17 -16 20 0 11 0Z',wit),
 zonnetje:()=>repeat(8,i=>V('path','d="M-2.4 -24L0 -29L2.4 -24Z" transform="translate(0 -4) rotate('+45*i+' 0 -12)"',oranje))+C(0,-16,9.4,geel)+Z(-3,-17)+Z(3,-17)+L('M-3.6 -13.4Q0 -10.4 3.6 -13.4'),
 maantje:()=>P('M3 -30A14 14 0 1 0 12 -9A12 12 0 0 1 3 -30Z',geel),
 bus:()=>P('M-21 -4V-25Q-21 -28 -18 -28H17Q21 -28 21 -22V-4Z',geel)+[-18,-8,2].map(x=>B(x,-24,8,8,1,turq)).join('')+B(12.4,-24,6,18,1,turq)+C(-11,-4,4.6,zwart)+C(9,-4,4.6,zwart),
 luchtballon:()=>L('M-8 -17L-4 -8M8 -17L4 -8')+B(-5,-8,10,8,1.5,bruin)+C(0,-30,15,rood)+P('M0 -45C-9 -38 -9 -22 -4 -15.6H4C9 -22 9 -38 0 -45Z',geel),
 bad:()=>P('M-21 -14H21Q19 0 11 0H-11Q-19 0 -21 -14Z',wit)+C(-12,-16,4.4,turq)+C(-5,-19,5.4,wit)+C(3,-17,4.6,turq)+C(10,-18,5,wit)+L('M17 -14V-26Q17 -30 12 -29'),
 eendje:()=>P('M-14 -9Q-6 -5 -1 -11C-8 -23 10 -26 10 -14Q15 -2 2 0H-6Q-14 -1 -14 -9Z',geel)+P('M9 -17L16 -15L9 -12Z',oranje)+Z(4,-17)+L('M-7 -6Q-2 -2 2 -7'),
 mais:()=>P('M-4 0C-14 -12 -10 -22 -8 -26Q-2 -14 0 0Z',groen)+E(0,-17,5.4,15,geel)+P('M4 0C14 -12 10 -22 8 -26Q2 -14 0 0Z',licht)
}
for(const n of ['appel','boom','bloem','wortel','kaas','ei','peer','kuiken','kip','koe','muis','bot','bal','boot','vis','hart','paraplu','bel','sleutel','hoed','sok','nest','huis','haas','kat','hond','spruit','regen'])DING[n]??=()=>plaatje(n,{huis:40,boom:44,koe:32,boot:34,kip:36,kuiken:28,bal:20,bot:22,appel:18,ei:20,peer:20,hart:20,sleutel:20,paraplu:36,regen:28}[n]||26)
DING.bloemen=()=>G(-9,0,1,plaatje('bloem',20))+G(8,1,1,plaatje('bloem',25))
DING.vissen=()=>G(-6,-18,1,plaatje('vis',17))+G(9,-2,1,plaatje('vis',20))
DING.hartjes=()=>G(-8,-14,1,plaatje('hart',13))+G(9,-20,1,plaatje('hart',10))+G(3,0,1,plaatje('hart',15))
DING.bellen=()=>C(-8,-6,4,turq)+C(5,-14,5.4,turq)+C(-5,-24,3.2,turq)+C(8,-28,2.4,turq)
DING.appels=()=>G(-9,0,1,plaatje('appel',16))+G(9,0,1,plaatje('appel',16))+G(0,-12,1,plaatje('appel',16))

// Hoedjes en kleren, in het vak van 100 van het figuurtje.
const HOED={
 feest:P('M50 0L36 31Q50 37 64 31Z',fel)+C(50,0,5,geel)+L('M42 18L59 24M46 9L55 12'),kroon:P('M33 32L29 10L41 20L50 5L59 20L71 10L67 32Q50 38 33 32Z',geel)+C(50,25,3,rood),
 kok:P('M35 32V21C20 19 26 1 38 6C43 -6 58 -6 62 6C74 1 80 19 65 21V32Q50 37 35 32Z',wit)+L('M35 25Q50 30 65 25'),piraat:P('M20 31Q24 6 50 5Q76 6 80 31Q50 17 20 31Z',zwart)+C(50,14,4.4,wit)+L('M44 21L56 24M56 20L44 24'),
 muts:P('M28 32C28 4 72 4 72 32Z',rood)+C(50,6,6,wit)+B(25,28,50,8,4,wit),stro:P('M34 27C35 6 65 6 66 27Z',geel)+E(50,28,33,6.5,huid)+P('M34 22H66L67 28H33Z',rood),
 helm:P('M27 34C25 2 75 2 73 34Q50 25 27 34Z',oranje)+P('M44 9Q50 6 56 9V27Q50 25 44 27Z',geel),bril:'<g stroke-width="3.4">'+'<circle class="l" cx="33" cy="50" r="12"/><circle class="l" cx="67" cy="50" r="12"/>'+L('M45 49Q50 46 55 49')+'</g>',
 strik:P('M50 30L33 19V39Z',fel)+P('M50 30L67 19V39Z',fel)+C(50,30,5,rood),sjaal:P('M20 70Q50 88 80 70L82 78Q50 98 18 78Z',rood)+P('M62 82L76 78L80 100L68 102Z',rood),
 ruimte:'<circle class="l" cx="50" cy="48" r="47" stroke-width="3"/>'+L('M15 27Q22 14 34 9')+P('M22 86Q50 99 78 86L80 95Q50 108 20 95Z',grijs),duik:P('M16 41Q50 33 84 41V62Q67 67 57 59H43Q33 67 16 62Z',wit).replace('class="v"','class="l"').replace(/data-k="[^"]*" /,'')+L('M88 60Q99 54 97 14'),
 tover:P('M58 -16L32 31Q50 38 68 31Z',paars)+E(50,31,30,5.4,paars)+G(51,13,1,ster5(5,geel)),pet:P('M30 32C30 10 70 10 70 32Z',blauw)+P('M66 26Q88 26 90 34Q78 36 64 32Z',donker),
 cowboy:P('M34 26C32 2 46 8 50 11C54 8 68 2 66 26Z',bruin)+P('M12 21Q30 30 50 29Q70 30 88 21Q80 38 50 37Q20 38 12 21Z',bruin),cape:''
}
const gras='M0 72Q40 60 86 70T160 66V100H0Z'
const DECOR={
 wei:()=>B(-2,-2,164,104,0,turq)+P('M0 62Q34 40 74 60Q116 38 160 58V100H0Z',licht)+P(gras,groen),
 strand:()=>B(-2,-2,164,104,0,turq)+B(-2,46,164,24,0,blauw)+L('M10 54q5 -4 10 0t10 0M60 52q5 -4 10 0t10 0M118 55q5 -4 10 0t10 0')+P('M0 70Q50 60 90 68T160 64V100H0Z',geel),
 sneeuw:()=>B(-2,-2,164,104,0,turq)+P('M0 66L34 28L58 56L92 22L128 58L160 40V100H0Z',grijs)+P('M0 74Q40 60 86 72T160 68V100H0Z',wit)+repeat(9,i=>C(9+i*53%148,6+i*17%43,1.7,wit)),
 ruimte:()=>B(-2,-2,164,104,0,donker)+repeat(7,i=>G(8+i*47%146,9+i*29%48,1,ster5(2.6,geel)))+P('M0 80Q80 56 160 80V100H0Z',grijs)+E(30,86,9,2.6,wit)+E(128,88,11,3,wit)+E(82,95,8,2.2,wit),
 water:()=>B(-2,-2,164,104,0,blauw)+P('M0 0H160V9Q150 14 140 9T120 9T100 9T80 9T60 9T40 9T20 9T0 9Z',turq)+P('M0 84Q30 76 70 84T160 80V100H0Z',geel)+repeat(5,i=>C(14+i*61%140,24+i*17%36,2.2,turq)),
 kamer:()=>B(-2,-2,164,74,0,roze)+B(-2,70,164,32,0,huid)+B(-2,68,164,4,0,wit)+L('M20 72V100M60 72V100M100 72V100M140 72V100')+B(64,8,32,26,1.5,turq)+L('M80 8V34M64 21H96'),
 keuken:()=>B(-2,-2,164,74,0,geel)+L('M0 18H160M0 36H160M0 54H160M27 0V18M67 0V18M107 0V18M147 0V18M47 18V36M87 18V36M127 18V36M7 18V36M27 36V54M67 36V54M107 36V54M147 36V54')+B(-2,64,164,8,0,bruin)+B(-2,72,164,30,0,wit),
 bos:()=>B(-2,-2,164,104,0,turq)+[[12,60],[40,56],[118,56],[148,61]].map(([x,y])=>B(x-3,y-4,6,16,0,bruin)+P('M'+x+' '+(y-50)+'L'+(x-15)+' '+(y-20)+'H'+(x+15)+'Z',groen)+P('M'+x+' '+(y-34)+'L'+(x-18)+' '+(y)+'H'+(x+18)+'Z',groen)).join('')+P(gras,licht),
 nacht:()=>B(-2,-2,164,104,0,donker)+repeat(8,i=>G(7+i*43%148,8+i*19%34,1,ster5(3,geel)))+P('M0 62Q34 44 74 60Q116 42 160 58V100H0Z',paars)+P(gras,groen),
 zee:()=>B(-2,-2,164,104,0,turq)+P('M0 58Q10 52 20 58T40 58T60 58T80 58T100 58T120 58T140 58T160 58V100H0Z',blauw)+P('M0 78Q10 72 20 78T40 78T60 78T80 78T100 78T120 78T140 78T160 78V100H0Z',donker),
 stad:()=>B(-2,-2,164,104,0,turq)+[[2,30,22,roze],[26,18,20,geel],[48,34,24,oranje],[98,26,22,paars],[122,14,18,rood],[142,32,20,licht]].map(([x,y,w,k])=>B(x,y,w,50,0,k)+repeat(4,i=>B(x+3.4+i%2*(w/2-1),y+5+(i>>1)*12,w/2-6,7,.6,wit))).join('')+B(-2,72,164,30,0,grijs)+repeat(4,i=>B(6+i*42,85,22,3.4,0,wit)),
 podium:()=>B(-2,-2,164,104,0,paars)+P('M80 -4L36 74H124Z',geel)+P('M0 0H26Q24 40 6 74H0Z',rood)+P('M160 0H134Q136 40 154 74H160Z',rood)+P('M0 0H160V8Q150 17 140 8Q130 17 120 8Q110 17 100 8Q90 17 80 8Q70 17 60 8Q50 17 40 8Q30 17 20 8Q10 17 0 8Z',rood)+B(-2,74,164,28,0,bruin)+L('M0 84H160M0 93H160'),
 lucht:()=>B(-2,-2,164,104,0,turq)+P('M0 100V84C10 72 26 78 28 86C38 72 60 74 62 86C76 70 98 74 100 86C114 72 132 74 134 86C144 76 158 78 160 86V100Z',wit)+G(36,34,.8,DING.wolk())+G(122,22,.9,DING.wolk()),
 woestijn:()=>B(-2,-2,164,104,0,turq)+P('M20 66L52 24L84 66Z',huid)+P('M96 66L120 34L146 66Z',huid)+P('M0 68Q44 56 90 68T160 62V100H0Z',geel),
 berg:()=>B(-2,-2,164,104,0,turq)+P('M-4 74L40 12L86 74Z',grijs)+P('M40 12L27 30L36 27L42 33L48 26L54 31Z',wit)+P('M66 74L116 20L164 74Z',grijs)+P('M116 20L102 35L112 33L118 38L124 32L131 36Z',wit)+P(gras,licht)
}
// figuurtje houding decor hoedje | links rechts linksboven rechtsboven | titel. "v3" is vriendje nummer 3 in het klein.
const PLATEN=`0 wave wei feest|taart cadeau ballon -|Wolkje is jarig
0 jump lucht -|vlieger luchtballon - zonnetje|Wolkje danst op de wolken
0 sleep nacht -|- - maantje sterren|Wolkje slaapt onder de sterren
0 point ruimte ruimte|raket planeet - -|Wolkje landt op de maan
0 wave strand stro|zandkasteel emmer zonnetje -|Wolkje bouwt een zandkasteel
0 think kamer bril|boek boeken - lamp|Wolkje leest een boek
0 jump wei -|bloemen bloemen regenboog -|Wolkje ziet een regenboog
0 wave sneeuw muts|sneeuwman slee - -|Wolkje maakt een sneeuwman
0 point zee kroon|walvis eendje - wolk|Wolkje zwaait naar de walvis
0 wave stad pet|bus auto - ballon|Wolkje gaat met de bus
0 jump podium tover|haas hoed - sterren|Wolkje kan toveren
1 wave wei -|wortel mand - zonnetje|Konijntje plukt wortels
1 jump wei strik|paasei paasei vlinder vlinder|Konijntje zoekt paaseieren
1 point bos -|paddenstoel slak - -|Konijntje ontmoet een slak
1 wave keuken kok|taart pan - -|Konijntje bakt een taart
1 jump podium strik|microfoon trommel - noten|Konijntje zingt een lied
1 think wei stro|gieter zonnebloem zonnetje -|Konijntje geeft water
1 sleep kamer -|bed lamp - -|Konijntje doet een dutje
1 wave sneeuw sjaal|kerstboom cadeau - -|Konijntje viert kerst
1 point lucht helm|vliegtuig v0 - -|Konijntje vliegt met Wolkje
1 jump strand -|bal krab zonnetje wolk|Konijntje speelt met de bal
1 wave kamer kroon|kasteel sleutel - hartjes|Prinses Konijntje
2 wave wei -|bal vlinder - zonnetje|Poesje jaagt op een vlinder
2 think water duik|zeewier vissen - bellen|Poesje kijkt naar de vissen
2 sleep kamer -|kussen lamp - -|Poesje ligt lekker warm
2 jump podium hoed2|gitaar trommel noten noten|Poesje speelt gitaar
2 point zee piraat|boot schatkist - wolk|Kapitein Poesje
2 wave keuken kok|kaas muis - -|Poesje kookt met Muis
2 wave stad strik|ijsje v5 - -|Poesje trakteert Hondje
2 think kamer bril|ezel verf - -|Poesje schildert
2 jump sneeuw muts|slee sneeuwman - -|Poesje op de slee
2 point nacht tover|pompoen pompoen maantje -|Poesje viert Halloween
2 wave wei paraplu2|paraplu eendje regen regen|Poesje in de regen
3 wave bos -|korf paddenstoel - -|Beertje vindt honing
3 sleep nacht muts|tent kampvuur maantje -|Beertje gaat kamperen
3 jump wei pet|doel bal - zonnetje|Beertje scoort een doelpunt
3 point berg stro|tent boom - wolk|Beertje in de bergen
3 wave keuken kok|pizza pan - -|Beertje bakt pizza
3 think wei -|boom appels - -|Beertje plukt appels
3 wave sneeuw sjaal|kerstboom v1 - -|Beertje en Konijntje in de sneeuw
3 jump kamer feest|trommel trein ballon -|Beertje maakt muziek
3 point stad helm|auto bus - -|Beertje rijdt met de auto
3 wave strand -|ijsje palm zonnetje -|Beertje eet een ijsje
3 think kamer -|blokken robot - -|Beertje bouwt een toren
4 wave woestijn kroon|cactus palm zonnetje -|Koning Leeuwtje
4 jump podium -|microfoon gitaar - noten|Leeuwtje geeft een concert
4 point bos cowboy|dino boom - -|Leeuwtje ziet een dino
4 wave wei feest|taart v0 ballon ballon|Leeuwtje geeft een feest
4 sleep strand stro|palm schelp zonnetje -|Leeuwtje rust op het strand
4 think kamer kroon|kasteel draak - -|Leeuwtje en de draak
4 wave ruimte ruimte|planeet robot - sterren|Leeuwtje ontmoet een robot
4 jump wei pet|doel bal wolk zonnetje|Leeuwtje is de keeper
4 point zee piraat|schatkist boot - -|Piraat Leeuwtje
4 wave stad -|ijsje pizza - ballon|Leeuwtje heeft honger
4 think keuken kok|mand pan - -|Leeuwtje maakt soep
5 wave wei -|bot huis - zonnetje|Hondje heeft een bot
5 jump wei pet|bal boom - vlinder|Hondje vangt de bal
5 point stad helm|auto kat - -|Hondje de brandweer
5 sleep kamer -|bed bal - -|Hondje slaapt zacht
5 wave strand -|krab emmer zonnetje -|Hondje schrikt van de krab
5 think bos -|spruit paddenstoel - -|Hondje snuffelt in het bos
5 wave wei cowboy|schuur koe - -|Hondje past op de koe
5 jump sneeuw sjaal|slee v3 - -|Hondje en Beertje sleeën
5 point ruimte ruimte|raket ster - -|Hondje de astronaut
5 wave kamer strik|bad eendje - bellen|Hondje gaat in bad
5 wave zee piraat|boot walvis - -|Hondje op zee
6 wave nacht -|boom boom maantje -|Uiltje waakt over het bos
6 think kamer bril|boeken boek - lamp|Uiltje weet alles
6 jump lucht -|ballon luchtballon - zonnetje|Uiltje leert vliegen
6 point podium tover|haas sleutel - sterren|Uiltje de tovenaar
6 wave kamer bril|ezel blokken - -|Uiltje geeft les
6 sleep bos -|nest boom - -|Uiltje slaapt overdag
6 think ruimte ruimte|planeet raket - sterren|Uiltje telt de sterren
6 wave sneeuw muts|cadeau kerstboom - bel|Uiltje brengt cadeaus
6 point nacht hoed3|pompoen kat maantje -|Uiltje in het donker
6 jump wei feest|cadeau taart ballon -|Uiltje wordt een jaar ouder
6 wave berg stro|vlieger spruit - wolk|Uiltje laat een vlieger op
7 wave wei -|schuur hek - zonnetje|Biggetje op de boerderij
7 jump wei stro|tractor mais - -|Biggetje rijdt tractor
7 point keuken kok|taart mand - -|Kok Biggetje
7 wave kamer -|bad eendje - bellen|Biggetje in het schuim
7 jump wei -|glijbaan schommel zonnetje -|Biggetje in de speeltuin
7 sleep wei stro|boom appel - wolk|Biggetje rust uit
7 think wei -|kip kuiken - zonnetje|Biggetje en de kip
7 wave strand duik|schelp palm - zonnetje|Biggetje gaat zwemmen
7 point zee pet|boot vis - wolk|Biggetje gaat vissen
7 jump podium feest|trommel noten - -|Biggetje danst
7 wave wei stro|kruiwagen peer - vlinder|Biggetje werkt in de tuin
8 wave wei -|bloemen korf - zonnetje|Bijtje zoekt honing
8 jump lucht -|bloem luchtballon - wolk|Bijtje zoemt door de lucht
8 point wei kroon|korf hartjes - -|Koningin Bijtje
8 wave wei strik|zonnebloem vlinder - regenboog|Bijtje en de vlinder
8 sleep nacht -|bloem bloem maantje sterren|Bijtje slaapt in de bloemen
8 think water duik|inktvis schelp - bellen|Bijtje bezoekt de inktvis
8 wave stad helm|vliegtuig bus - -|Bijtje de piloot
8 jump podium strik|gitaar microfoon noten -|Bijtje de popster
8 wave kamer feest|cadeau v7 ballon -|Bijtje krijgt een cadeau
8 point bos -|slak spruit - -|Bijtje helpt de slak
8 wave keuken kok|ijsje taart - -|Bijtje maakt lekkers
9 wave wei feest|v1 v3 ballon zonnetje|Alle vriendjes samen`.split('\n').map((line,id)=>{const [a,b,title]=line.split('|'),[c,pose,decor,hat]=a.split(' ');return{id,c:Number(c)%9,all:c==='9',pose,decor,hat,things:b.split(' '),title}})
DING.kussen=()=>B(-18,-13,36,13,6,paars)+L('M-12 -8Q0 -4 12 -8')
Object.assign(HOED,{hoed2:HOED.piraat&&P('M34 30V6H66V30Z',zwart)+E(50,30,28,5,zwart)+P('M34 22H66V28H34Z',rood),hoed3:HOED.tover,paraplu2:P('M27 34C27 8 73 8 73 34Q50 28 27 34Z',geel)+P('M20 33Q50 24 80 33L82 39Q50 30 18 39Z',geel)})

// Zet een figuurtje om naar een kleurplaat: dezelfde vormen, met witte vlakken.
const lijnVriend=(()=>{
 const cache={}
 return (c,pose)=>cache[c+pose]??=(()=>{
  const box=document.createElement('div');box.style.cssText='position:absolute;visibility:hidden;width:100px';box.innerHTML=buddy(pose,c);screenBox.append(box)
  const root=box.querySelector('.picture-buddy'),drop=[]
  root.querySelectorAll('path,circle,ellipse,rect').forEach(e=>{
   if(e.closest('.spark')||e.getAttribute('opacity')||(e.closest('g[transform]')?.querySelector('ellipse[fill="#ff778c"]')))return drop.push(e)
   if(e.closest('.pupils')){e.dataset.keep=1;return}
   const style=getComputedStyle(e),fill=style.fill,own=e.getAttribute('fill'),b=e.getBBox(),d=e.getAttribute('d')||''
   const hex='#'+(fill.match(/\d+/g)||[255,255,255]).slice(0,3).map(v=>Number(v).toString(16).padStart(2,'0')).join('')
   const solid=e.tagName!=='path'||/z/i.test(d)||e.closest('.ears')||e.matches('.feet')||e.parentElement.classList.contains('pal')&&/^(M22 75|M78 64|M22 66|M76 65|M22 70|M19 74|M17 71)/.test(d)
   if(own==='#302548'){e.dataset.zwart=1;return}
   if(own==='none'||fill==='none'||!solid||Math.min(b.width,b.height)<3){e.dataset.lijn=1;return}
   e.dataset.vlak=hex
  })
  drop.forEach(e=>e.remove())
  root.querySelectorAll('*').forEach(e=>{
   const {vlak,lijn,zwart:z,keep}=e.dataset
   for(const n of ['class','style','data-vlak','data-lijn','data-zwart','data-keep'])e.removeAttribute(n)
   if(keep)return
   if(vlak){e.setAttribute('class','v');e.setAttribute('data-k',vlak);e.removeAttribute('fill');e.removeAttribute('stroke')}
   else if(lijn){e.setAttribute('class','l');e.removeAttribute('fill');e.removeAttribute('stroke')}
   else if(z)e.setAttribute('class','z')
   else if(e.tagName==='g'){e.removeAttribute('color');e.removeAttribute('fill')}
  })
  const html=root.innerHTML;box.remove();return html
 })()
})()
const vriendje=(c,pose,x,y,s,hat='')=>'<g transform="translate('+(x-50*s)+' '+(y-100*s)+') scale('+s+')" stroke-width="2.6">'+lijnVriend(c,pose)+(HOED[hat]||'')+'</g>'
function tekening(p){
 const spot=[[25,95,1],[135,95,1],[24,46,.9],[136,46,.9]]
 const thing=(name,i)=>{
  if(!name||name==='-')return ''
  const [x,y,s]=spot[i]
  if(/^v\d/.test(name))return vriendje(Number(name[1]),i?'wave':'jump',x,y,.42)
  if(!DING[name])throw Error('voorwerp '+name)
  return G(x,y,s,DING[name]())
 }
 const extra=p.all?[0,2,4,5,6,7].map((c,i)=>vriendje(c,['wave','jump','point'][i%3],[52,107,18,140,64,95][i],[66,66,66,66,97,97][i],i>3?.36:.34)).join(''):''
 if(!DECOR[p.decor])throw Error('decor '+p.decor)
 return DECOR[p.decor]()+p.things.map((n,i)=>i>1?thing(n,i):'').join('')+(p.all?extra+vriendje(8,'jump',80,48,.36,'feest'):vriendje(p.c,p.pose,80,97,.68,p.hat))+p.things.map((n,i)=>i<2?thing(n,i):'').join('')
}
// De vachten krijgen een vaste kleur, zodat elk vriendje herkenbaar blijft en niet wegvalt tegen de lucht.
const VACHT={'#86e1ff':6,'#5878eb':7,'#ffbf57':1,'#f57b45':11,'#da9256':11,'#a75938':11,'#bca1ff':8,'#8465e0':7}
const nearest=hex=>{if(hex in VACHT)return VACHT[hex];const n=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),a=n(hex);let best=0,d=1e9;PALET.forEach((p,i)=>{const b=n(p),e=2*(a[0]-b[0])**2+4*(a[1]-b[1])**2+3*(a[2]-b[2])**2;if(e<d){d=e;best=i}});return best}
const DEFS='<linearGradient id="regenboogKleur" x2="1" y2="1">'+[rood,oranje,geel,licht,blauw,paars].map((c,i)=>'<stop offset="'+i/5+'" stop-color="'+c+'"/>').join('')+'</linearGradient><pattern id="stipjes" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#ffd9ec"/><circle cx="1.6" cy="1.6" r="1.1" fill="#e2439a"/><circle cx="4.6" cy="4.6" r="1.1" fill="#e2439a"/></pattern><pattern id="streepjes" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="#fff3b0"/><rect width="2.4" height="5" fill="#4f9bf5"/></pattern>'
const VERF=[...PALET,'url(#regenboogKleur)','url(#stipjes)','url(#streepjes)']
// Per tekening wat het kind al kleurde. Elke tekening heeft een eigen sleutel, los van de voortgang, met een grens op het geheel.
let werk={},werkVan=null
const sleutel=id=>'kidslauncher-kleur-'+active+'-'+id
const RUIMTE=2000000
const geldig=w=>w&&typeof w.fills==='object'&&w.fills&&Object.entries(w.fills).every(([i,c])=>/^\d+$/.test(i)&&VERF.includes(c))&&Array.isArray(w.strokes)&&w.strokes.every(s=>Number.isInteger(s.i)&&VERF.includes(s.color)&&Number(s.width)>0&&/^[-\d., ]+$/.test(s.points))
function laadWerk(){
 if(werkVan===active)return
 werkVan=active;werk={}
 for(const p of PLATEN)try{const w=JSON.parse(localStorage.getItem(sleutel(p.id)));if(geldig(w))werk[p.id]=w}catch{}
}
function bewaar(id){
 const w=werk[id];w.t=Date.now()
 try{
  if(!Object.keys(w.fills).length&&!w.strokes.length)return localStorage.removeItem(sleutel(id))
  // Te veel penseelstreken samen? Dan verliest de oudste tekening haar streken, maar niet haar gevulde vlakken.
  const size=x=>x.strokes.reduce((n,s)=>n+s.points.length+60,0)
  let total=Object.values(werk).reduce((n,x)=>n+size(x),0)
  for(const [k,x] of Object.entries(werk).sort((a,b)=>(a[1].t||0)-(b[1].t||0))){
   if(total<=RUIMTE)break
   if(Number(k)===id||!x.strokes.length)continue
   total-=size(x);x.strokes=[];localStorage.setItem(sleutel(k),JSON.stringify(x))
  }
  localStorage.setItem(sleutel(id),JSON.stringify(w))
 }catch{document.querySelector('#storageWarning').hidden=false}
}
const plaat=(p,mode='wit')=>{
 let n=0
 return '<svg class="kleurplaat" viewBox="0 0 160 100" preserveAspectRatio="xMidYMid meet" data-id="'+p.id+'">'+tekening(p).replace(/class="v" data-k="(#\w+)"/g,(_,k)=>{const i=n++,own=werk[p.id]?.fills[i];return 'class="v" data-i="'+i+'" data-k="'+nearest(k)+'" style="fill:'+(mode==='kleur'?PALET[nearest(k)]:mode==='werk'&&own?own:'#fff')+'"'})+'</svg>'
}
const kleurCss=document.createElement('style')
kleurCss.textContent=`
.kleurplaat{display:block;width:100%;height:100%;stroke:${LIJN};stroke-width:1.1;stroke-linecap:round;stroke-linejoin:round;fill:none}
.kleurplaat .l{fill:none;pointer-events:none}.kleurplaat .z{fill:${LIJN};pointer-events:none}
.kleurplaat .inkt,.kleurplaat .rand,.kleurplaat .nummer{pointer-events:none}
.kleurplaat .nummer{font:900 5px system-ui,sans-serif;text-anchor:middle;fill:#20355a;stroke:#fff;stroke-width:1.1;paint-order:stroke}
.playing .row.atelier{flex:1;min-height:0;align-items:stretch;gap:1.4cqw}
.atelier .blad{flex:1;min-width:0;min-height:0;background:#fff;border:.6cqw solid #fff;border-radius:2.4cqw;box-shadow:0 .8cqw #2d5a8f30;overflow:hidden;position:relative}
.atelier .blad svg{position:absolute;inset:0;touch-action:none;cursor:pointer}
.atelier .gereedschap{flex:none;width:9cqw;display:flex;flex-direction:column;gap:.9cqw;justify-content:center;align-items:center}
#screen .atelier button{min-height:0;padding:0;border:.5cqw solid #fff;color:#20355a}
#screen .gereedschap button{width:6.9cqw;height:6.9cqw;border-radius:2.2cqw;background:#ffffffd9;box-shadow:0 .5cqw #2d5a8f40}
#screen .gereedschap button[aria-pressed=true]{background:#ffe27a;box-shadow:0 0 0 .5cqw #23518a}
#screen .gereedschap .klaar{background:#42ddba!important;font-size:3.6cqw;font-weight:900}
.gereedschap svg{width:4.8cqw;height:4.8cqw}.gereedschap .companion svg{width:9cqw;height:9cqw}
.atelier .voorbeeld{width:19cqw;flex:none;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:1.4cqw}
.voorbeeld .companion svg{width:15cqw;height:15cqw}
.voorbeeld .klein{width:19cqw;height:12cqw;background:#fff;border:.6cqw solid #fff;border-radius:1.6cqw;overflow:hidden;box-shadow:0 .6cqw #2d5a8f40}
.atelier .potjes{flex:none;display:grid;grid-template-columns:repeat(var(--kol),1fr);gap:.8cqw;align-content:center}
#screen .potjes button{width:5.4cqw;height:5.4cqw;border-radius:50%;background:var(--k)!important;box-shadow:0 .3cqw .8cqw #1b375955;position:relative;font-size:2.8cqw;font-weight:900}
#screen .potjes.groot button{width:7.4cqw;height:7.4cqw;font-size:3.6cqw;-webkit-text-stroke:.9cqw #fff;paint-order:stroke fill}
#screen .potjes button[aria-pressed=true]{scale:1.16;box-shadow:0 0 0 .6cqw #23518a;z-index:1}
#screen .potjes button.op{opacity:.35}
.mis{animation:mis .35s}@keyframes mis{25%{transform:translateX(-1.4px)}75%{transform:translateX(1.4px)}}
.galerij{flex:1;min-height:0;display:flex;flex-direction:column;gap:1.1cqw}
.galerij .wie{display:flex;justify-content:center;gap:.8cqw}
#screen .galerij .wie button{width:7cqw;height:7cqw;min-height:0;padding:0;border:.4cqw solid #fff;border-radius:50%;background:#ffffffcc;font-size:2cqw;font-weight:900;color:#20355a}
#screen .galerij .wie button[aria-pressed=true]{background:#ffe27a;box-shadow:0 0 0 .5cqw #23518a}
.galerij .wie svg{width:5.4cqw;height:5.4cqw}
.galerij .rek{flex:1;min-height:0;display:grid;grid-template:repeat(2,minmax(0,1fr))/repeat(4,minmax(0,1fr));gap:1.2cqw}
#screen .galerij .rek button{min-height:0;min-width:0;height:auto;padding:.4cqw;background:#fff;border:.5cqw solid #fff;border-radius:2cqw;box-shadow:0 .6cqw #2d5a8f40;overflow:hidden;display:flex;flex-direction:column;color:#20355a;font-size:1.42cqw;font-weight:800;gap:.3cqw}
.galerij .rek svg{flex:1;min-height:0;pointer-events:none}.galerij .rek span{flex:none;white-space:nowrap;line-height:1.3}
.galerij .blader{display:flex;justify-content:center;align-items:center;gap:2cqw;font-size:2.4cqw;font-weight:900;color:#20355a}
#screen .galerij .blader button{width:6cqw;height:6cqw;min-height:0;padding:0;border:0;border-radius:50%;background:#fff;color:#234474;font-size:2.4cqw}
.galerij .blader span{background:#ffffffe0;border-radius:3cqw;padding:.6cqw 2cqw}
.trots{height:27cqw;aspect-ratio:1.6;background:#fff;border:.8cqw solid #fff;border-radius:2cqw;box-shadow:0 1cqw 2cqw #1b375955;overflow:hidden;rotate:-2deg}
`
document.head.append(kleurCss)
const GEREEDSCHAP={emmer:'<svg viewBox="0 0 48 48" stroke="#302548" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M10 22L25 7L41 23L25 39Z" fill="#8fd0ff"/><path d="M10 22H40" fill="none"/><path d="M7 28Q1 37 7 40Q13 37 7 28Z" fill="#ff4d4d"/></svg>',kwast:'<svg viewBox="0 0 48 48" stroke="#302548" stroke-width="2.6" stroke-linejoin="round"><path d="M42 5L24 28L19 23Z" fill="#ffcf33"/><path d="M19 23L24 28Q24 40 7 42Q13 36 11 31Q12 24 19 23Z" fill="#ff8fc0"/></svg>',gom:'<svg viewBox="0 0 48 48" stroke="#302548" stroke-width="2.6" stroke-linejoin="round"><path d="M6 31L25 10Q28 7 31 10L41 19Q44 22 41 25L25 41H15Z" fill="#ff8fc0"/><path d="M16 20L32 34L25 41H15L6 31Z" fill="#fff"/></svg>',leeg:'<svg viewBox="0 0 48 48" stroke="#302548" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><path d="M10 5H29L39 15V43H10Z" fill="#fff"/><path d="M29 5V15H39" fill="#d7e6f7"/></svg>',terug:'<svg viewBox="0 0 48 48" fill="none" stroke="#302548" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8L6 18L16 28M7 18H28A11 11 0 0 1 28 40H18"/></svg>'}
const potjes=(list,groot,label)=>'<div class="potjes'+(groot?' groot':'')+'" style="--kol:'+(list.length>10?3:list.length>5?2:1)+'">'+list.map((v,i)=>'<button data-v="'+i+'" aria-label="'+(KLEURNAAM[VERF.indexOf(v)]||'patroon')+'" aria-pressed="'+!i+'" style="--k:'+(v.startsWith('url')?['conic-gradient(#ff4d4d,#ffcf33,#8ed14b,#4f9bf5,#a06be0,#ff4d4d)','radial-gradient(#e2439a 30%,#ffd9ec 32%) 0 0/1.6cqw 1.6cqw','repeating-linear-gradient(45deg,#4f9bf5 0 .6cqw,#fff3b0 .6cqw 1.3cqw)'][VERF.indexOf(v)-PALET.length]:v)+'">'+(label?i+1:'')+'</button>').join('')+'</div>'
const kopje=t=>header(t).replace(/<small class="path"[\s\S]*?<\/small>/,'<small class="path" style="visibility:hidden"></small>')
let wie=-1,blad=0,atelier=null,laatste=[]
function galerij(){
 laadWerk()
 const list=PLATEN.filter(p=>wie<0||(p.c===wie&&!p.all)),pages=Math.ceil(list.length/8);blad=(blad+pages)%pages
 show(kopje('Kies een tekening')+'<div class="galerij"><div class="wie"><button data-wie="-1" aria-pressed="'+(wie<0)+'">Alle</button>'+names.map((n,i)=>'<button data-wie="'+i+'" aria-label="'+n+'" aria-pressed="'+(wie===i)+'">'+buddy('wave',i)+'</button>').join('')+'</div><div class="rek">'+list.slice(blad*8,blad*8+8).map(p=>'<button data-plaat="'+p.id+'">'+plaat(p,'werk')+'<span>'+p.title+'</span></button>').join('')+'</div><div class="blader"><button aria-label="Vorige">❮</button><span>'+(blad+1)+' / '+pages+'</span><button aria-label="Volgende">❯</button></div></div>')
 screenBox.querySelectorAll('[data-wie]').forEach(b=>b.onclick=()=>{wie=Number(b.dataset.wie);blad=0;sfx('tik');galerij()})
 screenBox.querySelectorAll('[data-plaat]').forEach(b=>{b.onclick=()=>{sfx('tik');vrijKleuren(PLATEN[b.dataset.plaat])};const p=Number(b.dataset.plaat);if(werk[p])herstelInkt(b.querySelector('svg'),werk[p])})
 const [prev,next]=screenBox.querySelectorAll('.blader button');prev.onclick=()=>{blad--;sfx('tik');galerij()};next.onclick=()=>{blad++;sfx('tik');galerij()}
}
const vlakBij=(svg,e)=>document.elementsFromPoint(e.clientX,e.clientY).find(x=>x.classList?.contains('v')&&svg.contains(x))
let inktNr=0
// Verf met de kwast blijft altijd binnen het vlak waarin je begint.
function inktLaag(v){
 let g=v.nextElementSibling
 if(g?.classList.contains('inkt'))return g
 const NS='http://www.w3.org/2000/svg',id='vak'+inktNr++,clip=document.createElementNS(NS,'clipPath'),shape=v.cloneNode(),edge=v.cloneNode()
 clip.id=id;for(const a of ['class','style','data-i','data-k'])shape.removeAttribute(a);clip.append(shape)
 g=document.createElementNS(NS,'g');g.setAttribute('class','inkt');g.setAttribute('clip-path','url(#'+id+')')
 edge.setAttribute('class','rand');edge.removeAttribute('data-i');edge.style.fill='none'
 v.after(g,clip,edge);return g
}
function streep(v,color,width,points){const l=document.createElementNS('http://www.w3.org/2000/svg','polyline');l.setAttribute('points',points);l.setAttribute('style','fill:none;stroke:'+color+';stroke-width:'+width);inktLaag(v).append(l);return l}
function herstelInkt(svg,w){for(const s of w.strokes)streep(svg.querySelector('[data-i="'+s.i+'"]'),s.color,s.width,s.points)}
const patronen='<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'+DEFS+'</defs></svg>';document.body.insertAdjacentHTML('beforeend',patronen)
function volg(svg,down,move,up){
 let id=null
 svg.onpointerdown=e=>{if(id!==null)return;id=e.pointerId;try{svg.setPointerCapture(id)}catch{};e.preventDefault();resetIdle();down(e)}
 svg.onpointermove=e=>{if(e.pointerId===id)for(const p of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e])move(p)}
 svg.onpointerup=svg.onpointercancel=e=>{if(e.pointerId===id){id=null;up?.()}}
}
function vrijKleuren(p){
 laadWerk()
 const w=werk[p.id]??={fills:{},strokes:[]},history=[];let tool='emmer',color=VERF[0],line=null,rec=null,v=null
 show(kopje(p.title)+'<div class="row atelier"><div class="gereedschap">'+['emmer','kwast','gom'].map(t=>'<button data-t="'+t+'" aria-label="'+t+'" aria-pressed="'+(t===tool)+'">'+GEREEDSCHAP[t]+'</button>').join('')+'<button id="terug" aria-label="Ongedaan maken">'+GEREEDSCHAP.terug+'</button><button id="leeg" aria-label="Leeg blad">'+GEREEDSCHAP.leeg+'</button><button class="klaar" aria-label="Klaar">✓</button></div><div class="blad">'+plaat(p,'werk')+'</div>'+potjes(VERF)+'</div>')
 const svg=screenBox.querySelector('.kleurplaat');herstelInkt(svg,w)
 screenBox.querySelectorAll('[data-t]').forEach((b,_,all)=>b.onclick=()=>{tool=b.dataset.t;sfx('tik');all.forEach(x=>x.setAttribute('aria-pressed',x===b))})
 screenBox.querySelectorAll('[data-v]').forEach((b,i,all)=>b.onclick=()=>{color=VERF[i];sfx('tik');all.forEach(x=>x.setAttribute('aria-pressed',x===b));if(tool==='gom')screenBox.querySelector('[data-t=emmer]').click()})
 const fill=(v,c)=>{v.style.fill=c||'#fff';if(c)w.fills[v.dataset.i]=c;else delete w.fills[v.dataset.i]}
 const wipe=(i)=>{const old=w.strokes.filter(s=>s.i===i);w.strokes=w.strokes.filter(s=>s.i!==i);svg.querySelector('[data-i="'+i+'"]').nextElementSibling?.matches('.inkt')&&svg.querySelector('[data-i="'+i+'"]').nextElementSibling.replaceChildren();return old}
 const local=e=>{const m=v.parentNode.getScreenCTM().inverse(),q=new DOMPoint(e.clientX,e.clientY).matrixTransform(m);return q.x.toFixed(1)+','+q.y.toFixed(1)}
 volg(svg,e=>{
  v=vlakBij(svg,e);if(!v)return
  const i=Number(v.dataset.i),before=w.fills[i]
  if(tool==='kwast'){
   const width=(9*svg.getScreenCTM().a/v.parentNode.getScreenCTM().a||9)
   rec={i,color,width:Math.abs(width).toFixed(1),points:local(e)+' '+local(e)};line=streep(v,color,rec.width,rec.points);w.strokes.push(rec);const mine=rec,el=line
   history.push(()=>{w.strokes=w.strokes.filter(s=>s!==mine);el.remove();bewaar(p.id)});return
  }
  const target=v,old=wipe(i);fill(v,tool==='emmer'?color:null);sfx(tool==='emmer'?'plek':'tik');bewaar(p.id)
  history.push(()=>{fill(target,before);w.strokes.push(...old);old.forEach(s=>streep(target,s.color,s.width,s.points));bewaar(p.id)})
 },e=>{if(line&&rec.points.length<9000){rec.points+=' '+local(e);line.setAttribute('points',rec.points)}},()=>{if(rec)bewaar(p.id);line=null;rec=null})
 screenBox.querySelector('#leeg').onclick=()=>{
  const old={fills:{...w.fills},strokes:w.strokes};if(!Object.keys(old.fills).length&&!old.strokes.length)return
  sfx('tik');for(const i in old.fills)fill(svg.querySelector('[data-i="'+i+'"]'),null)
  w.strokes=[];svg.querySelectorAll('.inkt').forEach(g=>g.replaceChildren());bewaar(p.id)
  history.push(()=>{for(const i in old.fills)fill(svg.querySelector('[data-i="'+i+'"]'),old.fills[i]);w.strokes=old.strokes;herstelInkt(svg,w);bewaar(p.id)})
 }
 screenBox.querySelector('#terug').onclick=()=>{sfx('tik');history.pop()?.()}
 screenBox.querySelector('.klaar').onclick=()=>trots(p,svg,galerij)
 atelier={p,svg,w,history}
}
function trots(p,svg,again,misses=null){
 const skill=profiles[active].skills[game];profiles[active].stars[game]++;skill.rounds++
 if(misses!==null){skill.results=[...skill.results,misses<=3].slice(-10);skill.batch=(skill.batch+1)%10;adjust(skill)}
 save();sfx('fanfare')
 const copy=svg.cloneNode(true);copy.querySelectorAll('.nummer').forEach(n=>n.remove());copy.removeAttribute('style')
 show(kopje('Prachtig!')+'<div class="party"><div class="confetti">'+repeat(26,k=>'<i style="left:'+(k*37%100)+'%;background:'+PALET[k%10]+';animation-delay:-'+(k*.37%3.2).toFixed(2)+'s"></i>')+'</div>'+companion('jump')+'<div class="trots"></div><div class="row answers"><button id="meer">Nog een tekening</button><button onclick="home()">'+icon('huis')+' Naar huis</button></div></div>')
 screenBox.querySelector('.trots').append(copy);screenBox.querySelector('#meer').onclick=again
}
let volgende=()=>{
 const free=PLATEN.filter(p=>!p.all&&!laatste.includes(p.id)),p=pick(free);laatste=[p.id,...laatste].slice(0,60);return p
}
// Welke vlakken zijn echt te zien, hoe groot zijn ze en waar past een nummer?
function meet(svg){
 const box=svg.getBoundingClientRect(),m=svg.getScreenCTM(),W=64,H=40,cell=[],info={}
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const q=new DOMPoint((x+.5)*160/W,(y+.5)*100/H).matrixTransform(m),v=document.elementsFromPoint(q.x,q.y).find(e=>e.classList?.contains('v')&&svg.contains(e))
  cell.push(v?v.dataset.i:null)
 }
 const at=(x,y)=>x<0||y<0||x>=W||y>=H?null:cell[y*W+x]
 cell.forEach((id,n)=>{
  if(id===null)return
  const x=n%W,y=Math.floor(n/W),o=info[id]??={n:0,r:-1};o.n++
  let r=0;for(;r<7;r++){let ok=true;for(let d=-r;d<=r&&ok;d++)ok=at(x+d,y-r)===id&&at(x+d,y+r)===id&&at(x-r,y+d)===id&&at(x+r,y+d)===id;if(!ok)break}
  if(r>o.r){o.r=r;o.x=(x+.5)*160/W;o.y=(y+.5)*100/H}
 })
 return info
}
function opdracht(nummers){
 const p=volgende(),count=[3,3,4,6,8][profiles[active].skills[game].level]
 show(kopje(nummers?'Kleur op nummer':'Kleur het na')+'<div class="row atelier">'+(nummers?'<div class="gereedschap">'+companion('point')+'</div>':'<div class="voorbeeld"><div class="klein">'+plaat(p,'kleur')+'</div>'+companion('point')+'</div>')+'<div class="blad">'+plaat(p)+'</div><span></span></div>')
 const svg=screenBox.querySelector('.blad .kleurplaat'),info=meet(svg),all=[...svg.querySelectorAll('.v')],area={}
 for(const v of all){const o=info[v.dataset.i],k=v.dataset.k;if(o&&o.r>=1&&o.n>=8&&k!=='13')area[k]=(area[k]||0)+Math.min(o.n,260)}
 const colors=Object.keys(area).sort((a,b)=>area[b]-area[a]).slice(0,count).map(Number).sort((a,b)=>a-b)
 const todo=new Set()
 for(const v of all){
  const o=info[v.dataset.i],k=Number(v.dataset.k)
  if(o&&o.r>=1&&o.n>=8&&colors.includes(k)){
   todo.add(v)
   if(nummers)svg.insertAdjacentHTML('beforeend','<text class="nummer" data-voor="'+v.dataset.i+'" x="'+o.x+'" y="'+(o.y+1.8)+'">'+(colors.indexOf(k)+1)+'</text>')
  }else v.style.fill=PALET[k]
 }
 screenBox.querySelector('.atelier>span').outerHTML=potjes(colors.map(i=>PALET[i]),true,nummers)
 let now=colors[0],misses=0;const pots=[...screenBox.querySelectorAll('[data-v]')]
 const choose=i=>{now=colors[i];pots.forEach((x,k)=>x.setAttribute('aria-pressed',k===i))}
 pots.forEach((b,i)=>b.onclick=()=>{sfx('tik');choose(i)})
 const paintOne=v=>{v.style.fill=PALET[now];todo.delete(v);svg.querySelector('[data-voor="'+v.dataset.i+'"]')?.remove();sfx('plek')
  const left=k=>[...todo].some(x=>Number(x.dataset.k)===k)
  if(!left(now)){pots[colors.indexOf(now)].classList.add('op');const next=colors.findIndex(left);if(next>=0)choose(next)}
  if(!todo.size){sfx('goed');setTimeout(()=>{if(svg.isConnected)trots(p,svg,play,misses)},900)}}
 volg(svg,e=>{
  const v=vlakBij(svg,e);if(!v||!todo.has(v))return
  if(Number(v.dataset.k)===now)return paintOne(v)
  misses++;sfx('bijna');v.classList.remove('mis');void v.getBoundingClientRect();v.classList.add('mis')
 },()=>{})
 atelier={p,svg,todo,colors,choose,info,get misses(){return misses}}
}
function toverkwast(){
 const p=volgende(),W=16,H=10,seen=new Set()
 show(kopje('Wrijf met je vinger!')+'<div class="row atelier"><div class="gereedschap">'+companion('point')+'</div><div class="blad">'+plaat(p)+plaat(p,'kleur')+'</div></div>')
 const [,svg]=screenBox.querySelectorAll('.blad .kleurplaat'),g='http://www.w3.org/2000/svg'
 const mask=document.createElementNS(g,'mask');mask.id='tover';mask.setAttribute('maskUnits','userSpaceOnUse');mask.setAttribute('width',160);mask.setAttribute('height',100)
 const content=document.createElementNS(g,'g');content.append(...svg.childNodes);svg.append(mask,content);content.setAttribute('mask','url(#tover)')
 let line=null,done=false,last=null
 const spot=e=>new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
 const add=q=>{
  line.setAttribute('points',line.getAttribute('points')+' '+q.x.toFixed(1)+','+q.y.toFixed(1))
  const steps=Math.max(1,Math.ceil(Math.hypot(q.x-last.x,q.y-last.y)/5))
  for(let k=1;k<=steps;k++){const X=last.x+(q.x-last.x)*k/steps,Y=last.y+(q.y-last.y)*k/steps;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(Math.hypot(x*10+5-X,y*10+5-Y)<11)seen.add(y*W+x)}
  last=q
  if(!done&&seen.size>=W*H*.82){done=true;content.removeAttribute('mask');sfx('goed');setTimeout(()=>{if(svg.isConnected)trots(p,svg,play)},1300)}
 }
 volg(svg,e=>{if(done)return;last=spot(e);line=document.createElementNS(g,'polyline');line.setAttribute('points',last.x+','+last.y);line.setAttribute('style','fill:none;stroke:#fff;stroke-width:22');mask.append(line);add(last);sfx('tik')},e=>{if(line&&!done)add(spot(e))},()=>{line=null})
 atelier={p,svg,seen}
}
const leerVraag=makeQuestion
makeQuestion=()=>{
 if(game<KLEUR||game>KLEUR+3)return leerVraag()
 level=profiles[active].skills[game].level
 return [galerij,()=>opdracht(true),()=>opdracht(false),toverkwast][game-KLEUR]()
}
const POTLOOD=(c,x,r)=>'<g transform="translate('+x+' 58) rotate('+r+')"><path d="M-9 -14L0 -36L9 -14V34H-9Z" fill="'+c+'" stroke="#fff" stroke-width="6" stroke-linejoin="round"/><path d="M-9 -14L0 -36L9 -14Z" fill="#ffe3bd"/><path d="M-3.6 -27L0 -36L3.6 -27Z" fill="'+c+'"/></g>'
drawings.push(
 '<svg viewBox="0 0 120 110" aria-hidden="true">'+POTLOOD(rood,26,-18)+POTLOOD(blauw,94,18)+POTLOOD(geel,60,0)+'</svg>',
 '<svg viewBox="0 0 120 110" aria-hidden="true">'+[[60,18,rood,1],[26,72,blauw,2],[94,72,licht,3]].map(([x,y,c,n])=>'<circle cx="'+x+'" cy="'+(y+12)+'" r="25" fill="'+c+'" stroke="#fff" stroke-width="6"/><text x="'+x+'" y="'+(y+24)+'" text-anchor="middle" font-size="34" font-weight="900" fill="#fff">'+n+'</text>').join('')+'</svg>',
 '<svg viewBox="0 0 120 110" aria-hidden="true"><g stroke="#fff" stroke-width="6"><rect x="4" y="22" width="50" height="62" rx="9" fill="#ffcf33"/><rect x="66" y="22" width="50" height="62" rx="9" fill="#fff"/></g><path d="M29 71C8 54 18 40 29 49C40 40 50 54 29 71Z" fill="#e2439a"/><path d="M91 71C70 54 80 40 91 49C102 40 112 54 91 71Z" fill="none" stroke="#302548" stroke-width="3.5" stroke-dasharray="5 4"/></svg>',
 '<svg viewBox="0 0 120 110" aria-hidden="true"><path d="M12 84Q30 40 54 70T108 40" fill="none" stroke="#fff" stroke-width="30" stroke-linecap="round"/><path d="M12 84Q30 40 54 70T108 40" fill="none" stroke="#a06be0" stroke-width="20" stroke-linecap="round"/><path d="M96 6L100 17L111 20L100 24L96 35L92 24L81 20L92 17ZM40 14L43 22L51 25L43 28L40 36L37 28L29 25L37 22Z" fill="#ffcf33" stroke="#fff" stroke-width="3"/></svg>')
return{PLATEN,HOED,PALET,plaat,galerij,vrijKleuren,bewaar,herlaad(){werkVan=null;laadWerk()},get werk(){return werk},get atelier(){return atelier},set volgende(f){volgende=f}}
})()
if(screenBox.querySelector('.world'))home()
