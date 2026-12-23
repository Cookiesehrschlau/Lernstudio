"use strict";
/* Mathe: Trainingsraum und Reiter auf der Startseite. Baut auf mathe.html + trainer.js auf. */
(function(){
const cfg=Object.assign({art:"mix",anzahl:10,themen:[]},load("lernstudio-mathe-training",{}));
const misses=()=>load("lernstudio-mathe-fehler",{});
const keep=()=>store("lernstudio-mathe-training",cfg);
const done=()=>ALL.filter((x,i)=>i<=stand.pos);
const ARTEN=[["mix","🎲","Gemischt"],["wahl","👆","Auswählen"],["tippen","⌨️","Eintippen"],["wf","⚖️","Stimmt das?"]];
function menu(msg=""){
 const list=done(),keys=list.map(x=>x.key),m=misses(),weak=keys.filter(k=>m[k]>0).sort((a,b)=>m[b]-m[a]).slice(0,4);
 cfg.themen=cfg.themen.filter(k=>keys.includes(k));if(!cfg.themen.length)cfg.themen=[keys[keys.length-1]];
 show(`<button class="back" data-go="">← Zurück</button><h2>🏋️ Trainingsraum</h2>
 <h3 class="step">1. Welche Themen?</h3>
 <div class="seg"><button data-pick="neu">Neuestes</button><button data-pick="alle">Alle</button><button data-pick="weak" ${weak.length?"":"disabled"}>Meine Fehler</button></div>
 <div class="chipset">${list.map(x=>`<button class="chip ${cfg.themen.includes(x.key)?"on":""}" data-th="${x.key}">${x.key} ${x.t.t}</button>`).join("")}</div>
 <h3 class="step">2. Wie willst du üben?</h3><div class="arten">${ARTEN.map(([k,i,n])=>`<button class="${cfg.art===k?"on":""}" data-art="${k}"><span>${i}</span>${n}</button>`).join("")}</div>
 <h3 class="step">3. Wie viele Aufgaben?</h3><div class="seg">${[5,10,20,30].map(n=>`<button data-n="${n}" class="${cfg.anzahl===n?"on":""}">${n}</button>`).join("")}</div>
 <p class="t-msg">${msg}</p><button class="btn start" data-start>Los geht's</button>`);
 view.onclick=e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
  if(d.th)cfg.themen=cfg.themen.includes(d.th)?cfg.themen.filter(k=>k!==d.th):[...cfg.themen,d.th];
  else if(d.pick)cfg.themen=d.pick==="alle"?keys:d.pick==="neu"?keys.slice(Math.min(stand.from,keys.length-1)):weak;
  else if(d.art)cfg.art=d.art;else if(d.n)cfg.anzahl=+d.n;
  else if(b.hasAttribute("data-start"))return train();else return;
  keep();const y=scrollY;if(cfg.themen.length)menu();else{cfg.themen=[keys[keys.length-1]];menu("Mindestens ein Thema bleibt ausgewählt.")}scrollTo(0,y)};
}
function train(){
 const list=done().filter(x=>cfg.themen.includes(x.key));if(!list.length)return menu();
 const seen=new Set,tasks=[];let bag=[];
 for(let i=0;i<cfg.anzahl;i++){if(!bag.length)bag=mix(list);const x=bag.pop();let t;for(let n=0;n<25;n++){t=x.t.g();if(!seen.has(t.q+t.a))break}seen.add(t.q+t.a);tasks.push({...t,tag:x.key})}
 Trainer.run({host:view,title:list.length===1?list[0].t.t:`${list.length} Themen`,tasks,mode:cfg.art,html:true,numbers:true,
  onAnswer:(t,ok)=>{const m=misses();m[t.tag]=Math.max(0,(m[t.tag]||0)+(ok?-1:2));store("lernstudio-mathe-fehler",m)},
  onEnd:()=>{Wallet.event("training");Wallet.gainHeart()},onExit:()=>{view.onclick=null;location.hash="";route()},onAgain:train});
}
GAMES.train=()=>menu();

/* Themen im Lernpfad = Lektion mit Herzen; täglicher Test = gemischte Abfrage mit Juwelen */
function lesson(key){
 const single=done().filter(x=>x.key===key),test=key==="test",list=single.length?single:done(),m=misses();
 const weak=list.filter(x=>m[x.key]>0).sort((a,b)=>m[b.key]-m[a.key]).slice(0,3);
 const source=test?[...plan(list),...weak,...weak].slice(0,13):Array(10).fill(single[0]);
 const seen=new Set,tasks=mix(source).map(g=>{const x=g.t?g:single[0];let t;for(let n=0;n<25;n++){t=x.t.g();if(!seen.has(t.q+t.a))break}seen.add(t.q+t.a);return {...t,tag:x.key}});
 const back=()=>{view.onclick=null;const to=test?"":`thema/${key}`;if(location.hash.slice(1)===to)route();else location.hash=to};
 Trainer.run({host:view,title:test?"📅 Tagesabfrage Mathe":single[0].t.t,tasks,mode:"mix",html:true,numbers:true,hearts:!test,
  onAnswer:(t,ok)=>{const f=misses();f[t.tag]=Math.max(0,(f[t.tag]||0)+(ok?-1:2));store("lernstudio-mathe-fehler",f)},
  onEnd:r=>{const score=Math.round(r.first/r.n*10);
   if(!test){if(score>(best[key]??-1)){best[key]=score;store("lernstudio-mathe",best)}Wallet.event("lesson");const g=r.pct===100?8:4;Wallet.addGems(g);return `<p>💎 +${g}</p>`}
   const old=load("lernstudio-mathe-test",null),y=new Date();y.setDate(y.getDate()-1);
   const fresh=!old||old.date!==today(),days=!fresh?old.days:old&&old.date===y.toLocaleDateString("sv-SE")?old.days+1:1;
   store("lernstudio-mathe-test",{date:today(),right:Math.max(score,fresh?0:old.right),days});
   const g=fresh?10+(r.pct>=80?5:0)+(days%7===0?30:0):0;Wallet.addGems(g);return g?`<p>💎 +${g} · ${days} ${days===1?"Tag":"Tage"} in Folge</p>`:""},
  onExit:back,onAgain:()=>lesson(key)});
}
const plainStart=start;
start=function(key){if(key==="test"&&done().length||done().some(x=>x.key===key))lesson(key);else plainStart(key)};
/* Trainer setzt eigene Klicks: bei jeder neuen Ansicht wieder lösen */
const plainShow=show;
show=function(html){view.onclick=null;plainShow(html)};

/* Startseite in Reiter teilen */
let tab="lernen";
const plainHome=home;
home=function(){
 plainHome();
 const level=[...view.querySelectorAll(".card")].find(c=>/Level/.test(c.querySelector("h3")?.textContent||""));if(level)level.remove();
 const games=view.querySelector(".games")?.closest(".card");
 const lernen=[...view.querySelectorAll("h2.ch,.list,.chgame")];
 const bar=document.createElement("div");bar.className="tabs";
 bar.innerHTML=`<button data-tab="lernen"><span>📖</span>Lernen</button><button data-go="g/train"><span>🏋️</span>Trainieren</button><button data-tab="spiele"><span>🎮</span>Spiele</button>`;
 view.querySelector(".hero").after(bar);
 const apply=()=>{lernen.forEach(e=>e.hidden=tab!=="lernen");if(games)games.hidden=tab!=="spiele";bar.querySelectorAll("[data-tab]").forEach(b=>b.classList.toggle("on",b.dataset.tab===tab))};
 bar.onclick=e=>{const b=e.target.closest("[data-tab]");if(b){tab=b.dataset.tab;apply()}};
 apply();
};
})();
