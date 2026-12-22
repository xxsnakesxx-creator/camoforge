'use strict';
const $ = id => document.getElementById(id);
const monsters = [
  ['Blubbi','Gewöhnlich','#a3e78d',10],
  ['Frostflit','Ungewöhnlich','#77ddff',20],
  ['Vio','Selten','#ba9bff',40],
  ['Funki','Episch','#ff91c9',75],
  ['Nox','Mystisch','#ff7a77',140],
  ['Solarys','Legendär','#ffd465',300]
];
// Name, Preis, Leuchtfarbe und Prozentchancen in Monster-Reihenfolge
const cases = [
  ['Mondtruhe',50,'#682ac0',[45,26,15,9,4,1]],
  ['Waldtruhe',25,'#10664c',[62,23,9,4,1.5,0.5]],
  ['Infernotruhe',100,'#9b3024',[15,20,25,20,15,5]]
];
const key='monsterdrop-v1';
let state={coins:250,counts:Array(6).fill(0),seen:Array(6).fill(false),opened:0};
try {state=JSON.parse(localStorage.getItem(key))||state} catch {}
let selected=0,page=0,timer;
function message(t){
  $('toast').textContent=t;
  clearTimeout(timer);
  timer=setTimeout(()=>$('toast').textContent='',2200);
}
function save(){
  $('money').textContent=state.coins.toLocaleString('de-DE');
  try{localStorage.setItem(key,JSON.stringify(state))}
  catch{message('Speichern im Browser blockiert')}
}
function picture(i){return '<img src="assets/'+(i+3)+'.webp" alt="'+monsters[i][0]+'">'}
function card(i,label,hidden=false){
  return '<button data-id="'+i+'" style="--c:'+monsters[i][2]+'" class="card '+(hidden?'unknown':'')+'">'+picture(i)+label+'</button>';
}
function change(n){
  selected=(selected+n+cases.length)%cases.length;
  const [name,cost,glow,chances]=cases[selected];
  $('title').textContent=name;
  $('number').textContent='TRUHE 0'+(selected+1)+' / 03';
  $('price').textContent=cost;
  $('box').src='assets/'+selected+'.webp';
  document.body.style.setProperty('--glow',glow);
  document.body.dataset.scene=selected;
  $('dots').innerHTML=cases.map((_,i)=>'<button aria-label="'+cases[i][0]+'" aria-pressed="'+(selected===i)+'" data-case="'+i+'"><img alt="" src="assets/'+i+'.webp"></button>').join('');
  $('drops').innerHTML=chances.map((x,i)=>card(i,monsters[i][0]+'<span>'+percent(x)+'</span>')).join('');
}
function percent(n){return n.toLocaleString('de-DE')+'%'}
function show(html){
  if(!html.startsWith('<small>'))$('modal').style.removeProperty('--rarity');
  $('modal').innerHTML=html+'<button id="closeDialog">Schließen</button>';
  $('closeDialog').onclick=()=>$('modal').close();
  if(!$('modal').open)$('modal').showModal();
}
function detail(i,drop=''){
  const [name,rarity,color,value]=monsters[i], count=state.counts[i];
  $('modal').style.setProperty('--rarity',color);
  show('<small>'+(drop||'MONSTER #0'+(i+1))+'</small>'+picture(i)+'<h1>'+name+'</h1><b style="color:'+color+'">'+rarity+'</b><p>'+count+' im Inventar · Wert '+value+' Münzen</p>'+
    (count>1?'<button class="gold" id="sell">1 Duplikat verkaufen (+'+value+')</button>':''));
  if($('sell'))$('sell').onclick=()=>{
    state.counts[i]--;state.coins+=value;save();render();
    $('modal').close();message(name+' verkauft · +'+value+' Münzen');
  };
}
function render(){
  $('play').hidden=page!==0;
  $('list').hidden=page===0;
  document.querySelectorAll('nav button').forEach((el,i)=>el.classList.toggle('on',i===page));
  if(!page)return;
  const total=state.counts.reduce((a,b)=>a+b,0);
  const value=state.counts.reduce((a,b,i)=>a+b*monsters[i][3],0);
  $('list').innerHTML=page===1?'<h1>Inventar</h1><p>'+total+' Monster · '+value+' Münzen Gesamtwert</p><p>'+(total?'Tippe auf ein Monster, um Duplikate zu verkaufen.':'Öffne deine erste Truhe!')+'</p>':
    '<h1>Sammlung</h1><p>'+state.seen.filter(Boolean).length+' von 6 entdeckt · '+state.opened+' Truhen geöffnet</p>';
  if(page===2) $('list').innerHTML+='<progress aria-label="Entdeckte Monster" max="6" value="'+state.seen.filter(Boolean).length+'"></progress>';
  if(page===1&&!total){
    $('list').innerHTML+='<div class="empty"><img src="assets/0.webp" alt=""><button class="gold" id="start">Zu den Truhen</button></div>';
    $('start').onclick=()=>{page=0;render()};
  }
  $('list').innerHTML+='<div id="grid">'+monsters.map(([name,r],i)=>{
    if(page===1&&!state.counts[i])return '';
    return card(i,(state.seen[i]?name:'???')+'<span>'+r+'</span>'+(page===1?'× '+state.counts[i]:''),!state.seen[i]);
  }).join('')+'</div>';
}
$('prev').onclick=()=>change(-1);
$('next').onclick=()=>change(1);
$('chest').onclick=e=>{
  state.coins+=5;save();
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
    $('box').animate([{transform:'scale(.91)'},{transform:'scale(1.05)'},{transform:'scale(1)'}],{duration:240});
  const plus=document.createElement('b');
  plus.className='plus';plus.textContent='+5';
  plus.style.left=(e.clientX-12)+'px';plus.style.top=(e.clientY-30)+'px';
  document.body.append(plus);setTimeout(()=>plus.remove(),760);
};
$('openBox').onclick=()=>{
  const [,cost,,chances]=cases[selected];
  if(state.coins<cost)return message('Noch '+(cost-state.coins)+' Münzen · Tippe auf die Truhe');
  let roll=Math.random()*100;
  const i=chances.findIndex(x=>(roll-=x)<0);
  const fresh=!state.seen[i];
  state.coins-=cost;state.opened++;state.seen[i]=true;state.counts[i]++;
  save();
  show('<h2>Wer schlüpft?</h2><div id="spin">'+picture(0)+'</div>');
  const dialog=$('modal');
  let frame=0;
  const spin=setInterval(()=>{
    if(!$('spin')||!dialog.open)return clearInterval(spin);
    if(++frame>=10){clearInterval(spin);detail(i,fresh?'NEU ENTDECKT':'DUPLIKAT');return}
    $('spin').innerHTML=picture(frame%6);
  },90);
  dialog.onclose=()=>clearInterval(spin);
};
$('info').onclick=()=>show('<h2>'+cases[selected][0]+'</h2><p>Pro Öffnung erhältst du ein Monster. Jede Ziehung ist unabhängig.</p>'+monsters.map(([n,r,c],i)=>'<div class="row"><b style="color:'+c+'">'+n+'</b>'+r+' <b>'+percent(cases[selected][3][i])+'</b></div>').join(''));
document.querySelectorAll('nav button').forEach((el,i)=>el.onclick=()=>{page=i;render();window.scrollTo(0,0)});
document.addEventListener('click',e=>{
  const choice=e.target.closest('[data-case]');
  if(choice) change(Number(choice.dataset.case)-selected);
  const button=e.target.closest('[data-id]');
  if(button)detail(Number(button.dataset.id));
});
for(let i=0;i<25;i++){
  const star=document.createElement('em');
  star.textContent=i%6?'·':'✦';
  star.style.cssText='left:'+Math.random()*98+'%;top:'+Math.random()*95+'%;animation-delay:-'+Math.random()*2+'s;font-size:'+(8+Math.random()*12)+'px';
  document.querySelector('.stars').append(star);
}
save();change(0);render();
