"use strict";
/* Lernpfad nach Buchseiten, Tagesabfrage und Shop */
const view=document.getElementById("view"),{mix}=Trainer;
const design=load("lernstudio-design",load("gl1-state",{}));
if(/^#[0-9a-f]{6}$/i.test(design.theme))document.documentElement.style.setProperty("--accent",design.theme);
document.body.classList.toggle("dark",!!design.dark);
let VOCAB=[],PAGES=[],UNITS=[],view0=null;
const path=Object.assign({done:{},from:0},load("lernstudio-pfad",{}));
const keep=()=>{try{localStorage.setItem("lernstudio-pfad",JSON.stringify(path))}catch(e){}};
const id=(u,i)=>`${UNITS[u].id}:${i}`;
const isDone=(u,i)=>!!path.done[id(u,i)];
/* frei ist: alles Erledigte und jeweils die erste offene Lektion ab der Startseite */
function current(){for(let u=path.from;u<UNITS.length;u++)for(let i=0;i<UNITS[u].lessons.length;i++)if(!isDone(u,i))return [u,i];return [UNITS.length-1,0]}
function wordTask(v,mode){
 const t={id:v.id,say:v.en,hint:""};
 if(mode==="rueck")return {...t,mode:"wahl",q:v.en,a:v.de,o:mix([v.de,...others(v.de,"de",VOCAB)])};
 Object.assign(t,{mode,q:v.de,a:v.en,alt:variants(v.en),o:mix([v.en,...others(v.en,"en",VOCAB)]),hoa:v.de,ho:mix([v.de,...others(v.de,"de",VOCAB)])});
 if(mode==="bank"){const own=v.en.split(/\s+/);t.extra=mix(VOCAB.flatMap(x=>x.en.split(/\s+/)).filter(w=>/^[A-Za-z']+$/.test(w)&&!own.includes(w))).slice(0,3)}
 return t;
}
/* passende Übungsart je Wort */
function hardMode(v){if(/\s/.test(v.en))return "bank";if(/^[A-Za-z'-]{3,11}$/.test(v.en))return mix(["puzzle","tippen"])[0];return "tippen"}
const pairs=words=>{const seen=new Set,p=[];for(const v of words){if(seen.has(v.en)||seen.has(v.de))continue;seen.add(v.en);seen.add(v.de);p.push([v.en,v.de]);if(p.length===5)break}return {mode:"paare",q:"Paare",a:"",pairs:p}};
function lessonTasks(words){
 const easy=mix(words).map((v,k)=>wordTask(v,["wahl","rueck","hoeren"][k%3]));
 const tough=mix(words).slice(0,4).map(v=>wordTask(v,hardMode(v)));
 return [...words.map(v=>({...wordTask(v,"info")})),pairs(words),...easy,...tough];
}
function startLesson(u,i){
 const unit=UNITS[u],words=unit.lessons[i],exam=i==="test",set=exam?mix(unit.words).slice(0,12):words;
 const tasks=exam?[pairs(set),...set.map((v,k)=>wordTask(v,k%3===0?"rueck":k%3===1?hardMode(v):"tippen"))]:lessonTasks(set);
 view.onclick=null;
 Trainer.run({host:view,title:`Seite ${unit.page} · ${exam?"Kronen-Prüfung":"Lektion "+(i+1)}`,tasks,mode:"wahl",hearts:true,
  onAnswer:(t,ok)=>record(t,ok),
  onEnd:r=>{
   if(exam&&r.pct<80)return "<p>Für die Krone brauchst du 80 %. Versuch es nochmal!</p>";
   const first=exam?!path.done[unit.id+":test"]:!isDone(u,i);
   if(exam){unit.lessons.forEach((_,k)=>path.done[id(u,k)]=1);path.done[unit.id+":test"]=1}else path.done[id(u,i)]=1;
   keep();Wallet.event("lesson");
   const g=(first?(exam?15:5):2)+(r.pct===100?3:0);Wallet.addGems(g);
   return `<p>${exam?"👑 Krone verdient · ":""}💎 +${g}</p>`},
  onExit:route,onAgain:()=>startLesson(u,i)});
}
function renderPath(){
 const [cu,ci]=current(),first=view0??Math.max(0,cu-1),last=Math.min(UNITS.length,first+4);
 let html=`<div class="card2"><h3>📖 Wo seid ihr im Buch?</h3><select data-jump>${UNITS.map((x,u)=>`<option value="${u}"${u===path.from?" selected":""}>Ab Seite ${x.page} lernen</option>`).join("")}</select></div>`;
 if(first>0)html+=`<button class="btn secondary" data-move="${Math.max(0,first-4)}">▲ Frühere Seiten</button>`;
 for(let u=first;u<last;u++){const x=UNITS[u],crown=path.done[x.id+":test"];
  html+=`<div class="unit"><div><small>${u-path.from>=0?"Einheit "+(u-path.from+1):"Frühere Seite"}</small><b>Seite ${x.page}${crown?" 👑":""}</b><small>${x.words.length} Wörter</small></div></div><div class="path">`;
  x.lessons.forEach((_,i)=>{const done=isDone(u,i),now=u===cu&&i===ci,shift=Math.round(Math.sin((u*5+i)*1.1)*70);
   html+=`<button class="node${done?" done":now?" now":""}" style="transform:translateX(${shift}px)" data-l="${u}:${i}" ${done||now?"":"disabled"} aria-label="Lektion ${i+1}">${done?"✓":now?"⭐":"🔒"}</button>`});
  html+=`<button class="node${crown?" done":""}" data-l="${u}:test" aria-label="Kronen-Prüfung: Seite überspringen oder abschließen">👑</button></div>`}
 if(last<UNITS.length)html+=`<button class="btn secondary" data-move="${last}">▼ Weitere Seiten</button>`;
 view.innerHTML=html;
 view.onclick=e=>{const b=e.target.closest("button");if(!b)return;
  if(b.dataset.l){const [u,i]=b.dataset.l.split(":");startLesson(+u,i==="test"?i:+i)}
  if(b.dataset.move!==undefined){view0=+b.dataset.move;renderPath();scrollTo(0,0)}};
 view.querySelector("[data-jump]").onchange=e=>{path.from=+e.target.value;view0=path.from;keep();renderPath()};
}
/* ---------- Tagesabfrage ---------- */
const progress=()=>load("gl1-state",{}).progress||{};
function abfrageWords(){
 const p=progress(),today=Wallet.day(),byId=new Map(VOCAB.map(v=>[v.id,v])),seen=Object.keys(p).filter(k=>byId.has(k));
 const due=seen.filter(k=>p[k].due&&p[k].due<=today).sort((a,b)=>p[a].phase-p[b].phase);
 const weak=seen.filter(k=>p[k].wrong>0&&!p[k].learned);
 const fresh=UNITS.slice(path.from,path.from+2).flatMap(x=>x.words.map(v=>v.id));
 return [...new Set([...due.slice(0,8),...mix(weak).slice(0,4),...mix(seen),...mix(fresh)])].slice(0,12).map(k=>byId.get(k));
}
function startAbfrage(){
 const words=abfrageWords(),grammar=mix(GRAMMATIK.flatMap(g=>g.l)).slice(0,3).map(([q,a,w1,w2,hint])=>({mode:"wahl",q,a,o:mix([a,w1,w2]),hint}));
 const tasks=[...words.map((v,k)=>wordTask(v,k%4===0?"rueck":k%4===1?"hoeren":hardMode(v))),...grammar];
 view.onclick=null;
 Trainer.run({host:view,title:"📅 Tagesabfrage Englisch",tasks:mix(tasks),mode:"wahl",onAnswer:(t,ok)=>record(t,ok),
  onEnd:r=>{const today=Wallet.day();let days=0,g=0;
   Wallet.change(s=>{const fresh=!(today in s.abfragen);s.abfragen[today]=Math.max(r.pct,s.abfragen[today]||0);
    for(const d=new Date();d.toLocaleDateString("sv-SE") in s.abfragen;d.setDate(d.getDate()-1))days++;
    if(fresh)g=10+(r.pct>=80?5:0)+(days%7===0?30:0)});
   Wallet.event("abfrage");Wallet.addGems(g);return `<p>${g?`💎 +${g} · `:""}${days} ${days===1?"Tag":"Tage"} in Folge 📅</p>`},
  onExit:route,onAgain:startAbfrage});
}
function renderAbfrage(){
 const s=Wallet.get(),p=progress(),due=Object.values(p).filter(x=>x.due&&x.due<=Wallet.day()).length,mt=load("lernstudio-mathe-test",null);
 const week=[...Array(7)].map((_,k)=>{const d=new Date();d.setDate(d.getDate()-6+k);const pct=s.abfragen[d.toLocaleDateString("sv-SE")];return `<div>${d.toLocaleDateString("de-DE",{weekday:"short"})}<i>${pct===undefined?"·":pct>=80?"⭐":"✓"}</i></div>`}).join("");
 view.innerHTML=`<h2>📅 Tagesabfrage</h2><div class="card2"><div class="days">${week}</div><small>✓ gemacht · ⭐ mindestens 80 %. Am 7. Tag in Folge gibt es 30 💎 extra.</small></div>
 <div class="card2"><h3>🇬🇧 Englisch</h3><p>15 Aufgaben: fällige Wörter (${due}), deine Wackelkandidaten und 3 Grammatikfragen.</p><button class="btn" data-go>${Wallet.day() in s.abfragen?"Nochmal üben":"Abfrage starten"}</button></div>
 <div class="card2"><h3>➗ Mathe</h3><p>${mt&&mt.date===Wallet.day()?`Heute erledigt ✓ ${mt.right} von 10`:"Gemischte Aufgaben zu deinem Stand und deinen Fehlerthemen."}</p><a class="back" href="mathe.html#spiel/test">Mathe-Abfrage öffnen</a></div>`;
 view.onclick=e=>{if(e.target.closest("[data-go]"))startAbfrage()};
}
/* ---------- Belohnungen und Shop ---------- */
const SHOP=[["herzen","❤️","Herzen auffüllen","Alle 5 Herzen sofort zurück",30],["freeze","🧊","Serien-Schutz","Rettet deine Serie an einem verpassten Tag (höchstens 2)",100],
 ["brett-gruen","🟩","Schachbrett Grün","Dein Startbrett",0],["brett-holz","🟫","Schachbrett Holz","Warmes Holz-Design",80],["brett-blau","🟦","Schachbrett Ozean","Kühles Blau",80],["brett-lila","🟪","Schachbrett Galaxie","Lila für Profis",150]];
function renderShop(){
 const s=Wallet.get(),chest=s.chest===Wallet.day();
 view.innerHTML=`<h2>💎 ${s.gems===Infinity?"∞":s.gems} Juwelen</h2>
 <div class="card2"><label><b>Dein Name</b><input class="type-in" data-name maxlength="20" value="${String(Wallet.name()).replace(/[&<>"]/g,"")}" placeholder="Name"></label></div>
 <div class="card2"><h3>🎁 Tägliche Truhe</h3><button class="btn" data-chest ${chest?"disabled":""}>${chest?"Morgen wieder da":"Truhe öffnen"}</button></div>
 <div class="card2"><h3>🎯 Tagesaufgaben</h3>${Wallet.quests().map(q=>`<div class="quest"><div><a href="${q.link}">${q.t}</a><div class="bar"><i style="width:${q.v/q.z*100}%"></i></div><small>${q.v} / ${q.z}</small></div><button data-claim="${q.id}" ${q.done&&!q.claimed?"":"disabled"}>${q.claimed?"✓":q.g+" 💎"}</button></div>`).join("")}</div>
 <div class="card2"><h3>🛒 Shop</h3>${SHOP.map(([k,i,n,d,c])=>{const board=k.startsWith("brett"),own=s.owned.includes(k);
  const label=board?(s.brett===k?"Aktiv":own?"Nutzen":c+" 💎"):c+" 💎";
  const off=board?s.brett===k||(!own&&s.gems<c):s.gems<c||(k==="herzen"&&s.hearts>=5)||(k==="freeze"&&s.freeze>=2);
  return `<div class="shop"><span>${i}</span><div>${n}${k==="freeze"&&s.freeze?` (${s.freeze})`:""}<small>${d}</small></div><button data-buy="${k}" ${off?"disabled":""}>${label}</button></div>`}).join("")}</div>`;
 view.onchange=e=>{if(e.target.matches("[data-name]")){Wallet.setName(e.target.value);renderShop()}};
 view.onclick=e=>{const b=e.target.closest("button");if(!b)return;
  if(b.hasAttribute("data-chest"))Wallet.openChest();
  else if(b.dataset.claim)Wallet.claim(b.dataset.claim);
  else if(b.dataset.buy){const [k,,,,c]=SHOP.find(x=>x[0]===b.dataset.buy),board=k.startsWith("brett");
   if(!(board&&Wallet.get().owned.includes(k))&&!Wallet.spend(c))return;
   Wallet.change(w=>{if(board){if(!w.owned.includes(k))w.owned.push(k);w.brett=k;try{const l=JSON.parse(localStorage.getItem("lernstudio-brett"))||{};l.brett="";localStorage.setItem("lernstudio-brett",JSON.stringify(l))}catch(e){}}else if(k==="freeze")w.freeze++;else w.hearts=Wallet.MAX})}
  const y=scrollY;renderShop();scrollTo(0,y)};
}
document.addEventListener("lernname",()=>{if(location.hash==="#shop")renderShop()});
function route(){view.onclick=view.onchange=null;const h=location.hash.slice(1);h==="abfrage"?renderAbfrage():h==="shop"?renderShop():renderPath();scrollTo(0,0)}
function load(k,d){try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}}
fetch("vocab.json").then(r=>r.json()).then(data=>{VOCAB=data.filter(v=>v.de&&v.en);PAGES=[...new Set(VOCAB.map(v=>v.unitId))];
 UNITS=PAGES.map(p=>{const words=VOCAB.filter(v=>v.unitId===p),n=Math.max(1,Math.round(words.length/6)),size=Math.ceil(words.length/n);
  return {id:p,page:p.slice(1),words,lessons:[...Array(n)].map((_,i)=>words.slice(i*size,(i+1)*size)).filter(l=>l.length)}});
 addEventListener("hashchange",route);route()}).catch(e=>{console.error(e);view.innerHTML="<p>Der Pfad konnte nicht geladen werden. Bitte lade die Seite neu.</p>"});
