'use strict';
const $=id=>document.getElementById(id);
const key='glutfluegel-v1',panel=$('panel');
let s=start(),warned=false;
try{s=JSON.parse(localStorage.getItem(key))||s}catch{}
let attackAt=0,enemyAt=0,noteTimer,toastTimer;
const img=name=>'<img alt="" src="assets/'+name+'.webp">';
const fmt=n=>n<10000?n:Intl.NumberFormat('de-DE',{notation:'compact',maximumFractionDigits:1}).format(n);
function save(){
  s.last=Date.now();
  try{localStorage.setItem(key,JSON.stringify(s))}
  catch{if(!warned){toast('Browser blockiert den Spielstand');warned=true}}
}
function toast(text){
  $('toast').textContent=text;clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>$('toast').textContent='',2500);
}
function notice(text){
  $('notice').textContent=text;clearTimeout(noteTimer);
  noteTimer=setTimeout(()=>$('notice').textContent='',1600);
}
function bar(id,n,max){
  $(id).style.setProperty('--p',100*n/max+'%');
  $(id).textContent=n+' / '+max;
}
let gearStamp;
function render(){
  const p=stats(s),m=foe(s),zone=(s.stage-1)%5;
  $('gold').textContent=fmt(s.gold);$('keys').textContent=fmt(s.keys);
  $('level').textContent='Lv. '+s.level;
  $('xp').max=needed(s);$('xp').value=s.xp;
  $('power').textContent='⚡ '+p.atk+' ANG · '+p.armor+' RÜS';
  $('area').textContent=worlds[zone]+' '+s.stage+' · '+(m.boss?'Boss':(s.kills+1)+'/10');
  $('trail').innerHTML=Array.from({length:11},(_,i)=>'<i class="'+(i<s.kills?'done':i===s.kills?'now':'')+'"></i>').join('');
  $('field').style.setProperty('--hue',[0,45,110,335,195][zone]+'deg');
  $('foe').classList.toggle('boss',m.boss);
  for(const id of ['dragon','portrait'])$(id).src='assets/'+(s.level>=5?'gross':'held')+'.webp';
  $('enemy').src='assets/'+(m.boss?'boss':'pilz')+'.webp';
  $('enemy').alt=m.boss?'Kristallgolem':'Pilzling';
  bar('myhp',s.hp,p.hp);bar('theirhp',s.enemy,m.hp);
  const stamp=JSON.stringify([s.gear,!!s.pending]);
  if(stamp===gearStamp){save();return}
  gearStamp=stamp;
  const items=s.gear.map((a,i)=>'<button data-slot="'+i+'" aria-label="'+slots[i]+'" class="slot '+(!a?'empty':'')+'" style="--t:'+(a?colors[a.tier]:'#647598')+'">'+img(icons[i])+'<small>'+(a?'Lv. '+a.level:'+')+'</small></button>');
  $('left').innerHTML=items.slice(0,3).join('');
  $('right').innerHTML=items.slice(3).join('');
  $('open').innerHTML=s.pending?'Fund ansehen':'Öffnen '+img('key')+' 1';
  save();
}
function modal(title,body){
  panel.innerHTML='<button aria-label="Schließen" id="close">×</button><h2>'+title+'</h2>'+body;
  $('close').onclick=()=>panel.close();
  if(!panel.open)panel.showModal();
}
function itemText(a){
  const i=a.slot;
  return '<div class="item" style="--t:'+colors[a.tier]+'">'+img(icons[i])+'<div><b>'+slots[i]+' · Lv. '+a.level+'</b><br><span>'+tiers[a.tier]+'</span></div><strong>+'+a.value+(i>2?'%':'')+'<br><small>'+effects[i]+'</small></strong></div>';
}
const payout=a=>(a.level*3+5+a.tier*4)+' Gold · '+(10+a.tier*3)+' EP';
function loot(){
  if(!s.pending&&!s.keys){toast('Besiege einen Gegner für einen Schlüssel.');return}
  draw(s);render();
  const a=s.pending,old=s.gear[a.slot],diff=a.value-(old?.value||0);
  modal('Truhenfund',itemText(a)+'<p class="diff" style="color:'+(diff>=0?'#84f7ba':'#ff9199')+'">'+(diff>0?'+':'')+diff+(a.slot>2?' Prozentpunkte ':' ')+effects[a.slot]+'</p>'+
    (old?'<small>Aktuell angelegt</small>'+itemText(old)+'<p>Beim Wechsel verkaufst du das alte Teil für '+payout(old)+'.</p>':'<p>Dieser Platz ist noch frei.</p>')+
    '<button class="primary" id="equip">Anlegen</button><button class="secondary" id="sell">Fund verkaufen · '+payout(a)+'</button>');
  function choose(use){
    const lvl=s.level;
    decide(s,use);render();panel.close();
    if(s.level>lvl)toast(s.level===5?'Flint ist zum Panzerdrachen gereift!':'Level '+s.level+' erreicht!');
    else toast(use?'Ausrüstung angelegt':payout(a)+' erhalten');
  }
  $('equip').onclick=()=>choose(true);$('sell').onclick=()=>choose(false);
}
$('open').onclick=$('chest').onclick=loot;
for(const side of ['left','right'])$(side).onclick=e=>{
  const slot=e.target.closest('[data-slot]');
  if(!slot)return;
  const i=+slot.dataset.slot;
  modal(slots[i],(s.gear[i]?itemText(s.gear[i]):'<p>Hier fehlt noch ein Teil. Die Truhe enthält zufällige Ausrüstung.</p>')+
    '<p>'+['Erhöht den Schaden jedes Angriffs.','Reduziert den Schaden pro Treffer.','Erhöht Flints maximale Lebenspunkte.','Beschleunigt Angriffe um bis zu 100 %.','Verdoppelt bei einem kritischen Treffer den Schaden. Maximal 75 % Chance.','Heilt Flint bei Treffern um bis zu 40 % des Schadens.'][i]+'</p>');
};
$('stats').onclick=$('profile').onclick=$('power').onclick=()=>{
  const p=stats(s);
  modal('Flint · Level '+s.level,img(s.level>=5?'gross':'held')+'<p>'+ (s.level>=5?'Panzerdrache · +25 % Leben und Angriff':'Drachenbaby · Entwicklung auf Level 5')+'</p><p>'+s.xp+' / '+needed(s)+' EP · Verkaufe Ausrüstung für EP.</p>'+
    [p.atk,p.armor,p.hp,p.speed,p.crit,p.heal].map((n,i)=>'<div class="line">'+effects[i]+'<b>'+n+(i>2?'%':'')+'</b></div>').join(''));
};
function forge(){
  modal('Schmiede · Stufe '+s.forge,img('chest')+'<p>Jede Stufe erhöht das Level neuer Ausrüstung um 1. Die Seltenheit bleibt zufällig.</p><p>'+s.gold+' Gold verfügbar</p><button class="primary" id="upgrade">Verbessern · '+cost(s)+' Gold</button>');
  $('upgrade').disabled=s.gold<cost(s);
  $('upgrade').onclick=()=>{if(s.gold>=cost(s)){s.gold-=cost(s);s.forge++;render();forge()}};
}
$('forge').onclick=forge;
$('adventure').onclick=()=>modal('Abenteuer','<p>'+worlds[(s.stage-1)%5]+' · Gebiet '+s.stage+'</p><p>'+s.kills+' von 10 Pilzlingen besiegt. Danach wartet der Kristallgolem. Besiege ihn für vier Schlüssel und Zugang zum nächsten Gebiet.</p><p>Bei einer Niederlage wiederholst du nur den aktuellen Kampf.</p>');
$('help').onclick=()=>modal('So spielst du','<p>Flint kämpft automatisch. Feueratem verursacht vierfachen Schaden und lädt 12 Sekunden lang auf.</p><p>Jeder Sieg bringt Gold und Schlüssel. Öffne Truhen, lege bessere Ausrüstung an und verkaufe den Rest für Gold und Erfahrung.</p><p>Truhenchancen</p>'+tiers.map((t,i)=>'<div class="line" style="color:'+colors[i]+'">'+t+'<b>'+[42,30,18,8,2][i]+' %</b></div>').join('')+'<p>Während ein Fenster offen ist, pausiert der Kampf. Offline erhältst du bis zu acht Stunden lang 2 Gold pro Minute und alle 3 Minuten einen Schlüssel.</p>');
function fx(us,hit,highlight){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const attacker=us?'hero':'foe';
  $(attacker).animate([{translate:'0'},{translate:(us?45:-45)+'% 0'},{translate:'0'}],{duration:380});
  const el=document.createElement('b');
  el.className='hit';el.style.left=us?'61%':'32%';
  el.style.color=highlight?'#ffdc62':us?'white':'#ff9b94';
  el.textContent='−'+hit+(highlight?'!':'');
  $('field').append(el);setTimeout(()=>el.remove(),900);
}
function attack(fire){
  const r=strike(s,fire);
  fx(true,r.hit,fire||r.crit);
  if(r.gold){
    notice((r.boss?'Boss besiegt! ':'')+'+'+r.gold+' Gold · +'+(r.boss?4:1)+' Schlüssel');
    enemyAt=Date.now()+1400;
  }
  render();
}
function cooldown(){
  const n=Math.max(0,Math.ceil((s.fire-Date.now())/1000));
  $('fire').disabled=!!n;$('fire').textContent=n?'Feuer · '+n+' s':'Feueratem';
}
$('fire').onclick=()=>{if(Date.now()>=s.fire){s.fire=Date.now()+12000;attack(true);cooldown()}};
function resume(){
  const mins=away(s);
  if(mins)toast('Offline · +'+mins*2+' Gold · +'+Math.floor(mins/3)+' Schlüssel');
  attackAt=Date.now()+900;enemyAt=Date.now()+1500;
  render();cooldown();
}
document.addEventListener('visibilitychange',()=>document.hidden?save():resume());
resume();
setInterval(()=>{
  if(document.hidden)return;
  cooldown();
  if(panel.open)return;
  const t=Date.now();
  if(t>=attackAt){attack(false);attackAt=t+1150/(1+stats(s).speed/100)}
  else if(t>=enemyAt){
    const r=counter(s);fx(false,r.hit,false);
    if(r.defeat){notice('Flint erholt sich · Neuer Versuch');attackAt=t+1800}
    enemyAt=t+1500+(r.defeat?1600:0);render();
  }
},100);
