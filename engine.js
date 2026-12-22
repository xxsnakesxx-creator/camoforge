'use strict';
// Zeiten in Sekunden. Ein lokaler Spielstand pro Browser und Webadresse.
const demo=new URLSearchParams(location.search).get('demo')==='1';
const storageKey=demo?'beyond-orbit-demo-1':'beyond-orbit-test-1';
const plants=[
 ['Bohrstation',0,0,0,'Fördert Eisenerz. Tippe auf den Boden, um den Bohrer zu beschleunigen.'],
 ['Solaranlage',65,5,0,'Liefert 18 MW zusätzlich zum Strom der Landekapsel.'],
 ['Schmelzwerk',290,12,12,'Verarbeitet fünf Erz zu einem Barren. Pausiere die Anlage, um Erz für Upgrades zu sammeln.'],
 ['Lagerhalle',175,8,2,'Erweitert das Erzlager von 500 auf 2.000 und das Barrenlager von 100 auf 500.'],
 ['Forschungszentrum',480,16,6,'Erzeugt einen Forschungspunkt pro Sekunde bei voller Leistung.'],
 ['Raumhafen',1600,30,8,'Starte eine Expedition und erschließe eine zweite Mine.'],
 ['Frachtdrohne',750,15,4,'Sammelt neue Erzadern automatisch ein.'],
 ['Förderband',105,6,2,'Transportiert Erz zur Schmelze. Das Startlager ist direkt mit dem Bohrer verbunden.']
];
const components=[
 [0,'Bohrkopf','+2 Erz/s',60,15,0],[0,'Motor','+25 % Grundtempo',95,20,0],
 [1,'Solarzellen','+10 MW',100,25,0],[2,'Schmelzkammer','+1 Barren/s',180,0,6],
 [3,'Regalsystem','+1.000 Erz und 250 Barren',120,0,5],[4,'Rechenmodul','+1 FP/s',200,0,10],
 [7,'Bandmotor','+5 Erz/s',120,20,0],[0,'Kühlung','+2 s Boostdauer je Stufe',140,15,0],
 [5,'Antrieb','Verkürzt Flugzeiten',350,0,20],[6,'Scanner','+50 % Fundmenge',280,0,12]
];
const tech=[
 ['Handelscomputer',12,10,'Verkauft Überschüsse nach deinen Regeln.'],
 ['Bohrtechnik',25,15,'+25 % Förderung für die Bohrstation.'],
 ['Energieverwaltung',35,20,'Wähle ein Gebäude für bevorzugte Versorgung.'],
 ['Drohnensteuerung',60,25,'Schaltet die automatische Frachtdrohne frei.'],
 ['Raumfahrt',100,35,'Erlaubt den Bau des Raumhafens.'],
 ['Offlinebetrieb',40,20,'Verlängert die Offline-Produktion.']
];
const hours=[1,2,4,6,8,12,16,24,36,48,72];
function initial(){
 const base={version:1,last:Date.now(),time:0,name:'Asterion 01',company:'Orbit Mining',money:0,ore:0,bars:0,fp:0,
 built:[1,0,0,0,0,0,0,0],up:components.map(()=>0),research:tech.map(()=>0),order:[],project:null,priority:0,
 autoOre:false,autoBars:false,reserve:100,reserveBars:20,smelt:true,boost:0,vein:null,next:12,
 total:0,income:0,produced:0,found:0,flight:0,mission:0,sites:0,price:1,barPrice:9,quiet:false};
 if(demo)Object.assign(base,{built:[1,1,1,1,1,0,1,1],up:[3,1,2,1,0,0,2,0,0,0],research:[1,1,0,1,0,0],money:12480,ore:1240,bars:35,fp:150,autoBars:true});
 return base;
}
function cost(s,i){
 const [,,,cr,ore,bars]=components[i],level=s.up[i],k=1.68**level;
 return [Math.ceil(cr*k),Math.ceil(ore*k),Math.ceil(bars*k)+(level>=3?5*(level-2):0)]
}
function req(s,i){
 if(s.built[i])return '';
 if(i===7&&!s.built[1])return 'Zuerst Solaranlage bauen';
 if(i===2&&!s.built[7])return 'Zuerst Förderband bauen';
 if(i===4&&!s.built[2])return 'Zuerst Schmelzwerk bauen';
 if(i===5&&!s.research[4])return 'Raumfahrt erforschen';
 if(i===6&&!s.research[3])return 'Drohnensteuerung erforschen';
 return ''
}
function rates(s){
 const b=s.built,u=s.up;
 const supply=6+b[1]*(18+10*u[2]),demand=plants.map((x,i)=>b[i]*(i===0?6:i===2&&!s.smelt?0:x[3]));
 const need=demand.reduce((a,x)=>a+x,0),priority=s.research[2]?s.priority:-1;
 let power=supply,load=need;
 const eff=b.map(()=>0);
 for(const i of [priority,0,7,2,4,3,5,6]){
   if(i<0||!demand[i]||eff[i])continue;
   if(i===priority||power/load<.25){
     eff[i]=Math.min(1,power/demand[i]);power=Math.max(0,power-demand[i]);load-=demand[i];
   }else eff[i]=Math.min(1,power/load)
 }
 const boost=s.boost>0?[1,1.25,1.5,2,3,6][Math.min(5,Math.ceil(s.boost/(3+u[7]*2)))]:1;
 const drill=(2+u[0]*2)*(1+u[1]*.25)*(1+.25*s.research[1])*eff[0]*boost;
 const mine=drill+5*s.sites,belt=(5+u[6]*5)*eff[7],oven=(1+u[3])*eff[2];
 return {supply,need,eff,boost,mine,belt,oven,cap:b[3]?2000+1000*u[4]:500,limit:b[3]?500+250*u[4]:100,
   process:Math.min(belt/5,oven),fp:(1+u[5])*eff[4]}
}
function sell(s,k,n){
 const qty=Math.max(0,Math.min(Math.floor(s[k]),Math.floor(n)));
 const value=qty*(k==='ore'?s.price:s.barPrice);
 s[k]-=qty;s.money+=value;s.income+=value;return value
}
function collect(s){
 if(!s.vein)return 0;
 const value=s.vein.value*(1+s.up[9]*.5);s.money+=value;s.income+=value;s.found++;s.vein=null;return value
}
function tick(s,offline=false){
 s.time++;
 if(s.time%60===0){
   s.price=[1,1.1,1.25,.95,1.2][Math.floor(s.time/60)%5];
   s.barPrice=[9,10,8,12,11][Math.floor(s.time/60)%5]
 }
 const r=rates(s);
 const mined=Math.max(0,Math.min(r.mine,r.cap-s.ore));
 s.ore+=mined;s.total+=mined;
 const made=Math.max(0,Math.min(s.ore/5,r.process,r.limit-s.bars));
 s.bars+=made;s.produced+=made;s.ore=Math.max(0,s.ore-made*5);s.fp+=r.fp;
 if(s.research[0]){
   if(s.autoBars)sell(s,'bars',s.bars-s.reserveBars);
   if(s.autoOre)sell(s,'ore',s.ore-s.reserve)
 }
 if(s.order.length&&--s.order[0].left<=0)s.built[s.order.shift().id]=1;
 if(s.project&&--s.project.left<=0){s.research[s.project.id]++;s.project=null}
 if(s.flight>0){
   s.flight=Math.max(0,s.flight-r.eff[5]);
   if(s.flight<.00001){s.flight=0;s.mission++;if(s.mission===2){s.sites++;s.mission=0}}
 }
 s.boost=offline?0:Math.max(0,s.boost-1);
 if(--s.next<=0){
   const x=Math.random(),index=x<.5?0:x<.75?1:x<.9?2:x<.97?3:x<.995?4:5;
   s.vein={index,value:[30,50,80,120,190,300][index],left:18};
   s.next=36+Math.floor(Math.random()*22)
 }
 if(s.vein){
   if(s.built[6]&&r.eff[6]>0)collect(s);
   else if(--s.vein.left<=0||offline)s.vein=null
 }
}
function offlineRun(s,secs){
 const n=Math.min(secs,3600*hours[s.research[5]]);
 if(secs>0)s.boost=0;
 const before=[s.total,s.produced,s.money,s.fp];
 for(let i=0;i<n;i++)tick(s,true);
 let extra=secs-n;
 if(s.project){s.project.left-=extra;if(s.project.left<=0){s.research[s.project.id]++;s.project=null}}
 if(s.order.length){s.order[0].left-=extra;if(s.order[0].left<=0)s.built[s.order.shift().id]=1}
 return [n,s.total-before[0],s.produced-before[1],s.money-before[2],s.fp-before[3]]
}
