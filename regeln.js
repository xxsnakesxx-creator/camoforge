'use strict';
const slots=['Schwert','Helm','Brustpanzer','Stiefel','Ring','Amulett'];
const effects=['Angriff','Rüstung','Leben','Tempo','Krit. Chance','Lebensraub'];
const icons=['sword','helm','armor','boots','ring','amulet'];
const tiers=['Gewöhnlich','Ungewöhnlich','Selten','Episch','Legendär'];
const colors=['#d1d9e7','#72f8ab','#63cdff','#d09aff','#ffcc60'];
const worlds=['Sonnental','Smaragdhain','Dämmerpass','Frostgrat','Glutgipfel'];
const forms=['Drachenbaby','Glutdrache','Panzerdrache','Sterndrache','Sonnendrache'];
const formAt=level=>Math.min(4,Math.floor(level/25));
const start=()=>({gold:30,keys:5,xp:0,level:1,forge:1,stage:1,kills:0,
  gear:Array(6).fill(null),pending:null,hp:100,enemy:32,fire:0,last:Date.now()});
function stats(s){
  const [a,b,c,d,e,f]=s.gear.map(item=>item?.value||0);
  const bonus=1+formAt(s.level)*.25;
  return {atk:Math.round((8+s.level*2+a)*bonus),armor:b+Math.floor(s.level/2),
    hp:Math.round((85+15*s.level+c)*bonus),speed:Math.min(100,d),
    crit:Math.min(75,5+e),heal:Math.min(40,f)};
}
function foe(s){
  const boss=s.kills===10,scale=1+.21*(s.stage-1)+.004*(s.stage-1)**2;
  return {boss,hp:Math.round((boss?160:32+s.kills*3)*scale),
    atk:Math.round((boss?15:5+s.kills*.45)*scale)};
}
const needed=s=>28+2*s.level;
const cost=s=>50*s.forge;
function draw(s){
  if(s.pending||!s.keys)return;
  s.keys--;
  const slot=Math.floor(Math.random()*6),r=Math.random()*100;
  const tier=r<2?4:r<10?3:r<28?2:r<58?1:0;
  const level=s.forge+Math.floor((s.level-1)/2)+Math.floor(Math.random()*2);
  const value=Math.ceil([3,1,16,5,4,2][slot]*(level+1)/2*(1+.45*tier));
  s.pending={slot,level,tier,value};
}
function sell(s,item){
  s.gold+=item.level*3+5+item.tier*4;
  gain(s,10+item.tier*3);
}
function gain(s,amount){
  s.xp+=amount;
  while(s.xp>=needed(s)){s.xp-=needed(s);s.level++;s.hp=stats(s).hp}
}
function decide(s,equip){
  const item=s.pending;
  if(!item)return;
  const old=s.gear[item.slot],before=stats(s).hp;
  if(equip){
    s.gear[item.slot]=item;
    s.hp=Math.max(1,Math.round(s.hp*stats(s).hp/before));
    if(old)sell(s,old);
  }else sell(s,item);
  s.pending=null;
}
function strike(s,fire=false){
  const p=stats(s),boss=foe(s).boss;
  const crit=!fire&&Math.random()*100<p.crit;
  const hit=p.atk*(fire?4:crit?2:1);
  s.enemy-=hit;
  s.hp=Math.min(p.hp,s.hp+Math.ceil(hit*p.heal/100));
  if(s.enemy>0)return {hit,crit};
  const gold=boss?40+s.stage*5:4+s.stage;
  s.gold+=gold;s.keys+=boss?4:1;
  if(boss){s.stage++;s.kills=0;s.hp=p.hp}
  else{s.kills++;s.hp=Math.min(p.hp,s.hp+Math.ceil(p.hp*.1))}
  s.enemy=foe(s).hp;
  gain(s,boss?20:5);
  return {hit,crit,gold,boss};
}
function counter(s){
  const hit=Math.max(1,foe(s).atk-stats(s).armor);
  s.hp-=hit;
  if(s.hp>0)return {hit};
  s.hp=stats(s).hp;s.enemy=foe(s).hp;
  return {hit,defeat:true};
}
function away(s){
  const minutes=Math.min(480,Math.floor((Date.now()-s.last)/60000));
  if(minutes<1)return 0;
  s.gold+=minutes*2;s.keys+=Math.floor(minutes/3);
  s.last=Date.now();return minutes;
}
