'use strict';
const $=id=>document.getElementById(id);
const art=['drill','solar','furnace','store','lab','rocket','drone','ore'];
const icons=[
 '<ellipse cx="12" cy="12" rx="8" ry="8"/><ellipse cx="12" cy="12" rx="12" ry="3" transform="rotate(-30 12 12)"/>',
 '<path d="M8 3h8m-6 0v7l-7 10q0 1 2 1h14q2 0 2-1l-7-10V3M7 15h10"/><circle cx="11" cy="18" r=".6"/>',
 '<path d="M8 15C9 7 15 3 21 3c0 6-4 12-12 13L4 11l6-2m5 5-2 6-4-4M7 17l-4 4m0-4 2-2m2 6 2-2"/><circle cx="16" cy="8" r="1.5"/>',
 '<path d="M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10M7 5l9 5"/>',
 '<path d="M3 6h18M3 12h18M3 18h18"/>',
 '<path d="M9 2h6l.6 3 2 1 2.8-1 2 4-2.2 2v2l2.2 2-2 4-2.8-1-2 1-.6 3H9l-.6-3-2-1-2.8 1-2-4 2.2-2v-2L1.6 9l2-4 2.8 1 2-1z"/><circle cx="12" cy="12" r="3.7"/>'
];
const labels=['Kolonie','Forschung','Weltraum','Handel','Mehr'],tabs=['home','research','space','trade','more'];
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fmt=(n,d=0)=>n.toLocaleString('de-DE',{maximumFractionDigits:d});
const short=n=>n>=1e6?fmt(n/1e6,1)+' M':n>=10000?fmt(n/1e3,1)+' K':fmt(Math.floor(n));
const duration=t=>t>=3600?Math.floor(t/3600)+' Std. '+Math.floor(t%3600/60)+' Min.':t>=60?Math.floor(t/60)+' Min. '+Math.floor(t%60)+' s':Math.ceil(t)+' s';
const img=n=>'<img alt="" src="assets/'+n+(n==='ore'?'.svg':'.webp')+'">';
const btn=(a,t,i='',primary=false,off=false)=>'<button class="'+(primary?'primary':'secondary')+'" data-a="'+a+'" data-i="'+i+'" '+(off?'disabled':'')+'>'+t+'</button>';
const row=(a,b)=>'<div class="row"><span>'+a+'</span><b>'+b+'</b></div>';
const actions=(...a)=>'<div class="actions">'+a.join('')+'</div>';
const block=(title,body)=>'<div class="panel">'+(title?'<h3>'+title+'</h3>':'')+body+'</div>';
const text=t=>'<p>'+t+'</p>';
const head=(t,a='close')=>'<div class="head"><h1>'+t+'</h1><button data-a="'+a+'" aria-label="Schließen">×</button></div>';
const svg=i=>'<svg viewBox="0 0 24 24">'+icons[i]+'</svg>';
$('nav').innerHTML=labels.map((t,i)=>'<button data-a="'+tabs[i]+'">'+svg(i)+t+'</button>').join('');
$('settings').innerHTML=svg(5);
let s=initial(),tab='home',sheet='',id=0,selected=0,lastTime=Date.now(),timer,storageOK=true,pendingSave;
const dialog=$('dialog');
function toast(t){
 if(dialog.open){let message=$('message');if(message){message.textContent=t;return}}
 $('toast').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('toast').textContent='',2400)
}
function valid(data){
 if(!data||data.version!==1)throw Error();
 const v=initial(),num=x=>Number.isFinite(x)&&x>=0&&x<=1e16;
 for(const k of Object.keys(v)){
  const a=data[k];
  if(v[k]===null||Array.isArray(v[k]))continue;
  if(typeof a!==typeof v[k]||typeof a==='number'&&!num(a)||typeof a==='string'&&(!a.trim()||a.length>28))throw Error();
  v[k]=a
 }
 for(const k of ['built','up','research']){
   if(!Array.isArray(data[k])||data[k].length!==v[k].length||!data[k].every((x,i)=>Number.isInteger(x)&&x>=0&&x<=(k==='up'?12:k==='research'&&i===5?10:1)))throw Error();
   v[k]=data[k]
 }
 if(v.sites>3||v.price>10||v.barPrice>100||!v.built[0]||!Number.isInteger(v.priority)||v.priority>7||!Number.isInteger(v.mission)||v.mission>1)throw Error();
 const job=(j,max)=>j&&Number.isInteger(j.id)&&j.id>=0&&j.id<max&&num(j.left)&&j.left>0;
 if(!Array.isArray(data.order)||data.order.length>7||data.order.some(j=>!job(j,8)||v.built[j.id]))throw Error();
 v.order=data.order;
 if(data.project&&(!job(data.project,6)||v.research[data.project.id]>=(data.project.id===5?10:1)))throw Error();
 v.project=data.project||null;
 if(data.vein&&num(data.vein.value)&&num(data.vein.left)&&Number.isInteger(data.vein.index)&&data.vein.index>=0&&data.vein.index<6)v.vein=data.vein;
 return v
}
function save(){
 try{
   s.last=lastTime;
   const previous=localStorage.getItem(storageKey);
   if(previous)localStorage.setItem(storageKey+'-bak',previous);
   localStorage.setItem(storageKey,JSON.stringify(s));storageOK=true
 }catch{if(storageOK)toast('Speicher blockiert. Nutze den Export.');storageOK=false}
}
function start(){
 try{
   const data=localStorage.getItem(storageKey);
   if(data)s=valid(JSON.parse(data))
 }catch{
   try{s=valid(JSON.parse(localStorage.getItem(storageKey+'-bak')));toast('Sicherung geladen.')}catch{toast('Kein lesbarer lokaler Speicher.')}
 }
 lastTime=s.last;resume()
}
function resume(){
 const now=Date.now(),secs=Math.max(0,Math.floor((now-lastTime)/1000));
 const [n,ore,bars,money,fp]=offlineRun(s,secs);
 lastTime=now;save();render();
 if(secs>=60)custom('Willkommen zurück',block('Offline-Betrieb',row('Abwesend',duration(secs))+row('Abgerechnet',duration(n))+row('Erz gefördert',fmt(ore))+row('Barren erzeugt',fmt(bars))+row('Verdient',fmt(money)+' Cr.')+row('Forschung',fmt(fp)+' FP')+text('Volle Lager können die Produktion vorzeitig stoppen.'))+actions(btn('close','Zur Kolonie','',true)))
}
function custom(t,html){
 sheet='static';dialog.innerHTML=head(t)+html+'<p class="warn" id="message"></p>';if(!dialog.open)dialog.showModal();dialog.scrollTop=0
}
function close(){sheet='';dialog.close()}
function openSheet(type,i=0){
 sheet=type;id=i;renderSheet();if(!dialog.open)dialog.showModal();dialog.scrollTop=0
}
function navigate(t){
 close();tab=t;$('page').scrollTop=0;render()
}
function goal(){
 if(!s.built[1])return 1;
 if(!s.built[7])return 7;
 if(!s.built[2])return 2;
 if(!s.built[3])return 3;
 if(!s.built[4])return 4;
 if(s.research[3]&&!s.built[6])return 6;
 if(s.research[4]&&!s.built[5])return 5;
 return -1
}
const pos=[[23,23,39,30],[66,21,32,21],[74,55,36,31],[44,67,40,25],[18,52,27,24],[87,34,21,25],[51,35,16,14],[37,44,21,12]];
const queued=i=>s.order.find(q=>q.id===i);
const path=$('path'),pathLength=path.getTotalLength();
$('rocks').innerHTML=Array.from({length:11},()=>'<image href="assets/ore.svg" width="9" height="9"/>').join('');
let prevMap='',prevCard='',phase=0,flow=0;
function mapView(r){
 const active=s.built[7],g=goal();
 $('rail').style.display=active?'block':'none';
 flow=s.built[2]&&s.bars<r.limit?Math.min(r.process,(s.ore+r.mine)/5):0;
 $('rocks').style.display=flow?'block':'none';
 $('output').style.display=s.built[2]&&s.built[3]?'block':'none';
 $('ingot').style.display=flow?'block':'none';
 $('place').textContent=(demo?'Demo · ':'')+s.name;
 const html=pos.map(([x,y,w,h],i)=>{
  const built=s.built[i],pending=queued(i),ready=!req(s,i);
  if(i===7&&built)return '<button class="plot" aria-label="Förderband" data-a="plant" data-i="7" style="left:37%;top:46%;width:18%;height:13%"></button>';
  const enabled=built||ready||pending;
  const isSmall=!built;
  if(!built&&i>3&&i!==7&&!ready)return '';
  const pulse=i===0&&s.ore<r.cap||i===2&&flow;
  const mark=pending?'Im Bau':!built&&i===g?plants[i][0]:'';
  const low=built&&i!==1&&r.eff[i]<.999;
  const size=1+.025*Math.min(5,s.up[components.findIndex(c=>c[0]===i)]||0);
  return '<button aria-label="'+plants[i][0]+'" data-a="plant" data-i="'+i+'" class="plot '+(selected===i?'selected ':'')+(low?'sleep ':'')+(!enabled?'locked':!built&&ready?'ready':'')+'" style="left:'+x+'%;top:'+y+'%;--w:'+(isSmall?19:w*size)+'%;--h:'+(isSmall?12:h*size)+'%">'+
    (built?img(art[i])+(pulse?'<i class="sparks"></i>':'')+(low?'<b class="warn">!</b>':''):'<span class="pad">'+(pending?'…':enabled?'+':'·')+'</span>')+(mark?'<small>'+mark+'</small>':'')+'</button>'
 }).join('');
 if(prevMap!==html){sync($('plots'),html);prevMap=html}
 $('vein').hidden=!s.vein;
 $('boost').textContent=r.boost===1?'⚡ Tippen für Boost':'⚡ ×'+fmt(r.boost,2)+' · '+s.boost+' s';
 $('work').hidden=!s.order.length&&!s.project;
 $('work').textContent=s.order.length?'Bau · '+duration(s.order[0].left):s.project?'Forschung · '+duration(s.project.left):'';
}
// Keep tap targets and the scroll position stable during live updates.
function sync(node,html){
 const temp=document.createElement('template');temp.innerHTML=html;
 function patch(el,tmp){
  if(el.childNodes.length!==tmp.childNodes.length){el.replaceChildren(...tmp.childNodes);return}
  Array.from(tmp.childNodes).forEach((b,i)=>{
   const a=el.childNodes[i];
   if(a.nodeName!==b.nodeName){a.replaceWith(b);return}
   if(a.nodeType===3){if(a.data!==b.data)a.data=b.data;return}
   for(const at of Array.from(a.attributes))if(!b.hasAttribute(at.name))a.removeAttribute(at.name);
   for(const at of b.attributes)if(a.getAttribute(at.name)!==at.value)a.setAttribute(at.name,at.value);
   patch(a,b)
  })
 }
 patch(node,temp.content)
}
function render(){
 const r=rates(s);
 document.body.classList.toggle('quiet',s.quiet);
 $('money').textContent=short(s.money);
 const auto=(s.autoOre&&s.ore>=s.reserve?Math.max(0,r.mine-5*flow)*s.price:0)+(s.autoBars&&s.bars>=s.reserveBars?flow*s.barPrice:0);
 $('cashRate').textContent=auto?'+'+fmt(auto,1)+'/s':'Credits';
 $('stored').textContent=short(s.ore);
 $('mined').textContent=s.ore>=r.cap?'Voll':'+'+fmt(r.mine,1)+'/s';
 $('energy').textContent=r.need+'/'+r.supply;
 $('energy').className=r.need>r.supply?'warn':'';
 $('page').hidden=tab==='home';
 for(const b of $('nav').children)b.classList.toggle('on',b.dataset.a===tab);
 mapView(r);
 const g=goal(),q=s.order[0];
 let line=g>=0?'Nächstes Ziel':'Koloniestatus',tip=g>=0?plants[g][0]+' · '+plants[g][1]+' Cr.':'Forschung und Raumfahrt';
 if(q){line=plants[q.id][0];tip='Im Bau · '+duration(q.left)}
 else if(r.need>r.supply){line='Strom eng';tip='Solarzellen ausbauen'}
 else if(s.bars>=r.limit){line='Barrenlager voll';tip='Jetzt verkaufen'}
 else if(s.ore>=r.cap){line='Erzlager voll';tip='Jetzt verkaufen'}
 else if(s.built[2]&&g<0){line='Schmelzwerk';tip=fmt(flow,1)+' Barren/s'}
 if(g<0&&s.built[5]){line='Außenminen';tip=s.sites===3?'Sektor erschlossen':s.sites+' / 3 · Weltraum'}
 const c='<div class="line"><h2>'+(!s.built[2]?'Bohrstation':'Produktion')+'</h2><button data-a="build">Bauplätze ＋</button></div>'+row(line,'<em>'+tip+'</em>')+actions(btn('sellAll','Alle verkaufen · '+short(Math.floor(s.ore)*s.price+Math.floor(s.bars)*s.barPrice)),q?btn('queue','Aufträge','',true):r.need>r.supply?btn('plant','Energie',1,true):g>=0?btn('plant','Bauen',g,true):s.built[5]?btn('space','Weltraum','',true):btn('research','Forschung','',true));
 if(prevCard!==c){sync($('card'),c);prevCard=c}
 if(tab!=='home')renderPage(r);
 if(sheet&&sheet!=='static')renderSheet()
}
function needText(cr,o=0,b=0){
 return fmt(cr)+' Cr.'+(o?' · '+fmt(o)+' Erz':'')+(b?' · '+fmt(b)+' Barren':'')
}
function afford([cr,o=0,b=0]){return s.money+.000001>=cr&&s.ore>=o&&s.bars>=b}
function pay([cr,o=0,b=0]){s.money=Math.max(0,s.money-cr);s.ore-=o;s.bars-=b}
function buildCost(i){return [plants[i][1],0,[4,5,6].includes(i)?[0,0,0,0,10,35,15][i]:0]}
function plantPanel(i,r){
 const [name,cr,secs,load,desc]=plants[i],q=queued(i);
 let out='<div class="box">'+(i===7?img('ore'):img(art[i]))+'<div>'+desc+'</div></div>';
 if(!s.built[i]){
   if(q)return out+block('Auftrag erteilt',text('Restliche Bauzeit: '+duration(q.left))+actions(btn('queue','Bauwarteschlange')));
   const lock=req(s,i),costs=buildCost(i);
   return out+block('Bauvoraussetzungen',text(needText(...costs))+row('Bauzeit',duration(secs))+row('Strombedarf',load+' MW')+text(lock||'Vorrat: '+needText(Math.floor(s.money),Math.floor(s.ore),Math.floor(s.bars)))+actions(btn('trade','Handel'),btn('construct',lock?'Gesperrt':s.order.length?'Einreihen':'Jetzt bauen',i,true,!!lock||!afford(costs))))
 }
 const values=[fmt(r.mine,2)+' Erz/s',r.supply+' MW gesamt',fmt(r.process,2)+' Barren/s',r.cap+' Erz',fmt(r.fp,1)+' FP/s',s.sites+' Außenposten','Automatisch',fmt(r.belt,1)+' Erz/s'];
 out+=block('',row('Kapazität','<em>'+values[i]+'</em>')+(i===2?text('Bei laufender Förderung dauerhaft bis '+fmt(Math.min(r.process,r.mine/5),2)+' Barren/s. Reserven werden mitverarbeitet.')+actions(btn('toggleSmelt',s.smelt?'Schmelze pausieren':'Schmelze starten')):'')+
   (i===4?actions(btn('research','Zum Labor')):i===5?actions(btn('space','Expeditionen')):'')+
   (r.eff[i]<1&&i!==1?actions(btn('power','Energie prüfen')):''));
 out+=components.map(([idx,title,effect],j)=>{
   if(idx!==i)return '';
   const costs=cost(s,j),capped=s.up[j]>=12;
   return block(title+' · Stufe '+(s.up[j]+1),text(effect)+(capped?text('Maximale Stufe'):text(needText(...costs))+actions(btn('upgrade',afford(costs)?'Verbessern':'Material oder Credits fehlen',j,true,!afford(costs)))))
 }).join('');
 return out
}
function renderSheet(){
 const r=rates(s);let t='',out='';
 if(sheet==='plant'){t=plants[id][0];out=plantPanel(id,r)}
 if(sheet==='build'){t='Bauplätze';out=plants.map(([name],i)=>block('',row(name,btn('plant',s.built[i]?'Verwalten':queued(i)?'Im Bau':'Ansehen',i))+text(s.built[i]?'Gebaut':req(s,i)||needText(...buildCost(i))))).join('')}
 if(sheet==='power'){
  t='Energie';out=block('Stromnetz',row('Verbrauch',r.need+' MW')+row('Verfügbar',r.supply+' MW')+text('Die Landekapsel liefert 6 MW. Bei Strommangel sinkt der Durchsatz. Unter 25 % schalten sich einzelne Verbraucher ab.')+actions(btn('plant','Solaranlage',1,true)));
  out+=plants.map(([name],i)=>s.built[i]&&i!==1?block('',row(name,fmt(r.eff[i]*100)+' %')+(s.research[2]?actions(btn('prioritize',s.priority===i?'Priorisiert':'Priorisieren',i,s.priority===i)):'')):'').join('')
 }
 if(sheet==='stock'){
  t='Lager';out=block('Eisenerz',row('Belegt',fmt(s.ore)+' / '+fmt(r.cap))+'<meter max="'+r.cap+'" value="'+s.ore+'"></meter>')+block('Eisenbarren',row('Belegt',fmt(s.bars)+' / '+fmt(r.limit))+'<meter max="'+r.limit+'" value="'+s.bars+'"></meter>')+actions(btn('plant','Lagerhalle',3),btn('trade','Handel','',true))
 }
 if(sheet==='queue'){
  t='Aufträge';out=s.order.map((q,i)=>block(plants[q.id][0],row(i?'Wartet':'In Arbeit',duration(q.left))+(i>1?actions(btn('move','Nach vorne',i)):''))).join('')+(s.project?block(tech[s.project.id][0],row('Forschung',duration(s.project.left))):'')||text('Alle Aufträge sind abgeschlossen.');
  out+=actions(btn('build','Bauplätze'))
 }
 const html=head(t)+out;
 if(dialog.innerHTML!==html){const y=dialog.scrollTop;sync(dialog,html);dialog.scrollTop=y}
}
function techInfo(i){
 const level=s.research[i],k=i===5?level+1:1;
 return [tech[i][1]*k,tech[i][2]*k,i===5?level>=10:level>0]
}
function voyage(){
 const k=s.sites+1;
 return s.mission?[450*k,0,20*k]:[160*k,0,0]
}
function renderPage(r){
 let html='';
 if(tab==='trade'){
   html=head('Handel','home')+'<p class="desc">Lokaler Markt · Neue Preise in '+(60-s.time%60)+' s</p>';
   for(const [k,n,price,cap] of [['ore','Eisenerz',s.price,r.cap],['bars','Eisenbarren',s.barPrice,r.limit]]){
    const qty=Math.floor(s[k]);
    html+=block('','<div class="box">'+img(k)+'<div>'+row(n,fmt(qty)+' / '+fmt(cap))+text(fmt(price,2)+' Credits je Einheit')+'</div></div>'+actions(btn('half','Hälfte',k,false,qty<2),btn('sell','Alle · '+short(qty*price)+' Cr.',k,true,!qty)))
   }
   html+=block('Automatischer Verkauf',s.research[0]?text('Überschüsse oberhalb der Reserve werden jede Sekunde verkauft.')+row('Erz · Reserve '+s.reserve,btn('autoOre',s.autoOre?'An':'Aus','',s.autoOre))+row('Barren · Reserve '+s.reserveBars,btn('autoBars',s.autoBars?'An':'Aus','',s.autoBars))+actions(btn('reserves','Reserven ändern')):text('Erforsche den Handelscomputer für automatische Verkäufe.')+actions(btn('research','Zur Forschung')))
 }
 if(tab==='research'){
  html=head('Forschung','home')+block('Labor',row('Forschungspunkte',fmt(Math.floor(s.fp))+' FP')+row('Erzeugung',fmt(r.fp,1)+' FP/s')+row('Offline-Zeit',hours[s.research[5]]+' Std.')+actions(btn('plant',s.built[4]?'Rechenmodul':'Labor bauen',4)));
  html+=tech.map(([name,,,desc],i)=>{
    const [fp,t,done]=techInfo(i),q=s.project,active=q&&q.id===i;
    return block(name+(i===5?' · '+s.research[5]+'/10':''),text(desc)+(done?'<em>Erforscht</em>':active?row('In Arbeit',duration(q.left)):row(fp+' FP · '+duration(t),btn('study',q?'Labor belegt':'Erforschen',i,true,!!q||s.fp<fp||!s.built[4]))))
  }).join('')
 }
 if(tab==='space'){
  html=head('Weltraum','home')+block('Sektor Andromeda','<div class="orbit"><i></i><b>✦</b><span>◉</span></div>'+row(esc(s.name),'Heimatbasis')+row('Außenposten',s.sites+' / 3')+text('Sonden entdecken neue Asteroiden. Ein Kolonieschiff errichtet dort eine autonome Außenmine. Jeder Standort liefert zusätzlich 5 Erz/s ins Heimatlager.'));
  const c=voyage();
  html+=!s.built[5]?block('Raumhafen',text('Baue ein Labor und erforsche die Raumfahrt.')+actions(btn('research','Labor'),btn('plant','Raumhafen',5,true))):s.sites>=3?block('Sektor erschlossen',text('Alle drei Außenminen liefern zusammen 15 Erz/s.')):block(s.mission?'Erzfeld entdeckt · Asterion 0'+(s.sites+2):'Unbekannter Sektor',s.flight?row(r.eff[5]?'Unterwegs':'Kein Strom',duration(s.flight)+' bei voller Leistung'):text(needText(...c))+actions(btn('flight',s.mission?'Kolonieschiff starten':'Sonde entsenden','',true,!afford(c))));
  if(s.sites)html+=Array.from({length:s.sites},(_,i)=>block('',row('Asterion 0'+(i+2),'5 Erz/s'))).join('')
 }
 if(tab==='more'){
  const status=r.need>r.supply?'Stromversorgung ausbauen':s.bars>=r.limit?'Barren verkaufen':s.ore>=r.cap?'Erz verkaufen':!s.built[2]?'Förderkette aufbauen':!s.smelt?'Schmelze pausiert':r.mine<r.process*5?'Bohrer verbessern':r.belt<=r.oven*5?'Förderband verbessern':'Schmelzkammer verbessern';
  html=head('Kommandozentrale','home')+block(esc(s.company),row('Betriebszeit',duration(s.time))+row('Credits verdient',fmt(s.income,1))+row('Erz gefördert',fmt(s.total))+row('Barren erzeugt',fmt(s.produced))+row('Erzadern gesammelt',s.found)+row('Anlagen',s.built.reduce((a,b)=>a+b,0)+' / 8'))+
  block('Produktionsanalyse',text('Empfehlung: '+status)+row('Förderung',fmt(r.mine,1)+' Erz/s')+row('Band',fmt(r.belt,1)+' Erz/s')+row('Schmelzkapazität',fmt(r.oven,1)+' Barren/s')+row('Bei konstantem Zufluss',fmt(Math.min(r.mine/5,r.process),1)+' Barren/s')+actions(btn('power','Energie'),btn('stock','Lager')))+
  actions(btn('queue','Aufträge'),btn('build','Bauplätze'))+block('Spielstand',text(storageOK?'Lokale Speicherung aktiv · Version 0.1':'Lokale Speicherung blockiert. Datei exportieren!')+actions(btn('help','Spielhilfe'),btn('settings','Einstellungen','',true)))
 }
 const el=$('page'),y=el.scrollTop;
 if(el.innerHTML!==html){sync(el,html);el.scrollTop=y}
}
function settings(){
 custom('Einstellungen',block('Dein Konzern','<label>Name <input type="text" maxlength="24" id="company" value="'+esc(s.company)+'"></label><label>Asteroid <input type="text" maxlength="20" id="name" value="'+esc(s.name)+'"></label><label>Weniger Bewegung <input type="checkbox" id="quiet" '+(s.quiet?'checked':'')+'></label>'+actions(btn('apply','Übernehmen','',true)))+
 block('Testkolonie',text(demo?'Dieser getrennte Spielstand enthält eine ausgebaute Förderkette.':'Probiere Schmelzwerk, Labor und Drohne mit einem eigenen Demo-Spielstand aus.')+actions(btn('demo',demo?'Zur eigenen Kolonie':'Testkolonie öffnen','',true)))+
 block('Spielstand',text('Der Browser speichert lokal. Exportiere eine Datei, bevor du den Browser wechselst oder Websitedaten löschst.')+actions(btn('save','Speichern'),btn('help','Spielhilfe'))+actions(btn('export','Exportieren'),btn('import','Importieren'))+actions(btn('reset','Spielstand zurücksetzen'))))
}
const veinNames=['Eisen','Kupfer','Silber','Gold','Kristall','Antimaterie'];
function act(a,i){
 if(tabs.includes(a)){navigate(a);return}
 const j=Number(i);
 if(a==='close'){close();return}
 if(['plant','build','power','stock','queue'].includes(a)){
  if(a==='plant'){selected=j;prevMap='';mapView(rates(s))}
  openSheet(a,j);return
 }
 if(a==='demo'){save();location.search=demo?'':'?demo=1';return}
 if(a==='settings'){settings();return}
 if(a==='help'){custom('Erste Schritte',block('01 · Abbauen',text('Deine Bohrstation arbeitet selbstständig. Tippe auf den Boden oder den Boost-Knopf. Leuchtende Adern bringen sofort Credits.'))+block('02 · Ausbauen',text('Verkaufe Erz. Baue Solar, Band und Schmelze über die Plusfelder. Tippe auf fertige Anlagen für Komponenten. Ein Barren verbraucht fünf Erz. Pausiere die Schmelze, falls du Erz für Upgrades brauchst.'))+block('03 · Automatisieren',text('Verkaufe Barren über Handel. Baue das Labor für automatische Verkäufe und Raumfahrt. Ziel der Testrunde sind drei Außenminen.'))+block('04 · Speichern',text('Offline läuft die Kolonie anfangs eine Stunde. Forschung verlängert das Limit. Über das Zahnrad kannst du deinen Stand exportieren.')));return}
 if(a==='apply'){
   s.company=$('company').value.trim()||s.company;s.name=$('name').value.trim()||s.name;s.quiet=$('quiet').checked;close();toast('Einstellungen übernommen')
 }
 if(a==='save'){save();toast(storageOK?'Spielstand gespeichert.':'Speichern blockiert.');return}
 if(a==='export'){
  save();const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'}));link.download='Beyond-Orbit-Spielstand.json';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),30000);return
 }
 if(a==='import'){$('file').click();return}
 if(a==='reset'){custom('Neu beginnen?',text('Der aktuelle lokale Spielstand wird ersetzt. Exportiere ihn zuerst, wenn du ihn behalten möchtest.')+actions(btn('close','Abbrechen'),btn('clear','Zurücksetzen','',true)));return}
 if(a==='clear'||a==='restore'){
  if(a==='restore'&&!pendingSave)return;
  s=a==='clear'?initial():pendingSave;pendingSave=null;selected=0;lastTime=s.last;close();navigate('home');resume();return
 }
 if(a==='boost'){s.boost=Math.min(5*(3+2*s.up[7]),s.boost+3+2*s.up[7])}
 if(a==='vein'&&s.vein){const n=veinNames[s.vein.index];toast(n+' · +'+fmt(collect(s))+' Credits')}
 if(a==='sellAll'||a==='half'||a==='sell'){
  const k=a==='sellAll'?'ore':i;
  const amount=sell(s,k,s[k]/(a==='half'?2:1))+(a==='sellAll'?sell(s,'bars',s.bars):0);
  toast(amount?'+'+fmt(amount,2)+' Credits':'Noch keine vollen Einheiten')
 }
 if(a==='construct'){
  const c=buildCost(j);
  if(s.built[j]||queued(j)||req(s,j)||!afford(c))return;
  pay(c);s.order.push({id:j,left:plants[j][2]});navigate('home');toast(plants[j][0]+' beauftragt')
 }
 if(a==='move'&&j>1&&s.order[j])s.order.splice(1,0,s.order.splice(j,1)[0]);
 if(a==='upgrade'){
   const c=cost(s,j);if(!afford(c)||s.up[j]>=12)return;
   pay(c);s.up[j]++;close();toast(components[j][1]+' verbessert')
 }
 if(a==='toggleSmelt')s.smelt=!s.smelt;
 if(a==='prioritize'&&s.research[2])s.priority=j;
 if(a==='study'){
  const [fp,t,done]=techInfo(j);if(done||s.project||s.fp<fp||!s.built[4])return;
  s.fp-=fp;s.project={id:j,left:t};toast('Forschung gestartet')
 }
 if((a==='autoOre'||a==='autoBars')&&s.research[0])s[a]=!s[a];
 if(a==='reserves'){custom('Mindestbestände',text('Die Automatik verkauft nur Bestände über diesen Mengen.')+
  '<label>Erz<input type="number" id="ro" min="0" value="'+s.reserve+'"></label><label>Barren<input type="number" id="rb" min="0" value="'+s.reserveBars+'"></label>'+actions(btn('keep','Speichern','',true)));return}
 if(a==='keep'){s.reserve=Math.floor(Math.min(99999,Math.max(0,+$('ro').value)));s.reserveBars=Math.floor(Math.min(99999,Math.max(0,+$('rb').value)));close()}
 if(a==='flight'&&!s.flight&&s.sites<3&&s.built[5]&&afford(voyage())){pay(voyage());s.flight=Math.ceil((s.mission?40:20)/(1+s.up[8]*.3))}
 render();save()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-a]');
 if(b)act(b.dataset.a,b.dataset.i);
 else if(e.target.closest('#map'))act('boost');
 else if(e.target===dialog&&e.clientY<dialog.getBoundingClientRect().top)close()
});
dialog.oncancel=()=>{sheet=''};
$('file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 try{
  if(file.size>200000)throw Error();
  pendingSave=valid(JSON.parse(await file.text()));
  custom('Spielstand laden?',text(esc(pendingSave.company)+' · '+fmt(pendingSave.money)+' Credits. Dein aktueller Stand wird ersetzt.')+actions(btn('close','Abbrechen'),btn('restore','Importieren','',true)))
 }catch{toast('Ungültiger Spielstand.')}
 e.target.value=''
};
let swipe;
dialog.addEventListener('touchstart',e=>{swipe=dialog.scrollTop===0?e.touches[0].clientY:null},{passive:true});
dialog.addEventListener('touchend',e=>{if(swipe!=null&&e.changedTouches[0].clientY-swipe>95)close();swipe=null},{passive:true});
function clock(){
 if(document.hidden)return;
 const now=Date.now(),seconds=Math.floor((now-lastTime)/1000);
 if(seconds<1)return;
 if(seconds>10){resume();return}
 const build=s.order[0],project=s.project,flight=s.flight;
 for(let i=0;i<seconds;i++)tick(s);
 lastTime+=1000*seconds;
 if(build&&s.built[build.id])toast(plants[build.id][0]+' fertig');
 if(project&&!s.project)toast(tech[project.id][0]+' erforscht');
 if(flight&&!s.flight)toast(s.mission?'Neues Erzfeld entdeckt':'Außenmine aktiv');
 render();if(s.time%5===0||build||project)save()
}
let stamp=0;
function animate(t){
 if(t-stamp>40&&flow&&tab==='home'&&!s.quiet&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const p=$('outpath').getPointAtLength(phase/pathLength*$('outpath').getTotalLength());
  $('ingot').setAttribute('transform','translate('+(p.x-6)+' '+(p.y-5)+')');
  phase=(phase+Math.min(t-stamp,100)*.036*Math.min(3,flow))%pathLength;
  Array.from($('rocks').children).forEach((el,i)=>{
   const p=path.getPointAtLength((phase+i*pathLength/11)%pathLength);el.setAttribute('transform','translate('+(p.x-4.5)+' '+(p.y-4.5)+')')
  });stamp=t
 }
 requestAnimationFrame(animate)
}
document.addEventListener('visibilitychange',()=>document.hidden?save():resume());
window.addEventListener('pagehide',save);
start();setInterval(clock,250);requestAnimationFrame(animate)
