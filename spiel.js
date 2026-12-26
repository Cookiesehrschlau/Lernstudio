"use strict";
/* Juwelen, Serien-Schutz, Tagesaufgaben und die Leiste unten. Vor profil.js laden. */
(function(){
const KEY="lernstudio-spiel";
const day=(d=new Date())=>d.toLocaleDateString("sv-SE");
const js=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const blank=()=>({gems:20,freeze:0,day:"",counts:{},claimed:[],chest:"",abfragen:{},owned:["brett-gruen"],brett:"brett-gruen"});
let mem=null;
function read(){const s=Object.assign(blank(),js(KEY)||mem||{});
 if(s.day!==day()){s.day=day();s.counts={};s.claimed=[]}
 return s}
function write(s){try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){mem=s}paint()}
/* Wer „Cookie“ heißt, hat unendlich Juwelen. Gespeichert bleibt der echte Stand. */
const name=()=>{try{return localStorage.getItem("lernstudio-name")||""}catch(e){return ""}};
const cookie=()=>name().trim().toLowerCase()==="cookie";
const view=()=>{const s=read();if(cookie())s.gems=Infinity;return s};
const change=f=>{const s=read(),r=f(s);write(s);return r};
function toast(text){const d=document.createElement("div");d.className="toast";d.textContent=text;document.body.appendChild(d);setTimeout(()=>d.remove(),2200)}
/* Breakout-Versuche (gleiche Regeln wie im Spiel: ein Gratis-Versuch am neuen Tag, wenn keiner mehr da ist) */
function versuche(n=0){
 let s=js("lernstudio-breakout");s=Object.assign({tries:1,day:"",best:0,level:1,paid:{}},s);
 if(s.day!==day()){if(s.day&&!s.tries)s.tries=1;s.day=day();s.paid={}}
 s.tries+=n;try{localStorage.setItem("lernstudio-breakout",JSON.stringify(s))}catch(e){}
 if(n)paint();
 return s.tries;
}
/* Ein gemeinsamer Vorrat für Breakout, Sternenflug und Tic-Tac-Toe */
const anzahl=()=>cookie()?"∞":versuche();
function nimm(){if(cookie())return true;if(versuche()<1)return false;versuche(-1);return true}
const zurueck=()=>{if(!cookie())versuche(1)};
function kaufBox(){const g=cookie()?Infinity:read().gems;return `<div class="bo-kauf">${[[1,10],[5,40]].map(([k,p])=>`<button type="button" class="btn secondary" data-kauf="${k}" data-preis="${p}" ${g<p?"disabled":""}>${k} Versuch${k>1?"e":""}<br>${p} 💎</button>`).join("")}</div>`}
/* Kauf-Karte für die Startbildschirme von Sternenflug und Tic-Tac-Toe */
const kaufKarte=()=>{const g=view().gems;return `<div class="card2"><h3>💎 Versuche kaufen</h3><p>Du hast ${g===Infinity?"∞":g} Juwelen. Die Versuche gelten für Blocksturm, Breakout, Sternenflug und Tic-Tac-Toe. Jeden Tag gibt es einen gratis, wenn du keinen mehr hast.</p>${kaufBox()}</div>`};
function kaufe(b){if(!W.spend(+b.dataset.preis))return false;versuche(+b.dataset.kauf);return true}
const W={anzahl,nimm,zurueck,kaufBox,kaufKarte,kaufe,versuche,day,get:view,change,toast,name,cookie,
 setName(n){try{localStorage.setItem("lernstudio-name",n)}catch(e){}paint()},
 addGems(n){if(n>0){change(s=>{s.gems+=n});toast(`+${n} 💎`)}},
 spend(n){if(cookie())return true;return change(s=>{if(s.gems<n)return false;s.gems-=n;return true})},
 event(k){change(s=>{s.counts[k]=(s.counts[k]||0)+1})},
 quests(){const s=read(),c=s.counts,xp=window.Profil?Profil.get().today:0,mathe=(js("lernstudio-mathe-test")||{}).date===day();
  const extra=new Date().getDate()%2?{id:"sieg",t:"Gewinne eine Schachpartie",v:c.sieg||0,z:1,g:20,link:"schach.html"}:{id:"perfekt",t:"Schaffe eine Runde ohne Fehler",v:c.perfekt||0,z:1,g:20,link:"pfad.html"};
  return [{id:"xp",t:"Sammle 50 XP",v:xp,z:50,g:10,link:"pfad.html"},
   {id:"runden",t:"Beende 2 Lektionen oder Übungsrunden",v:(c.lesson||0)+(c.training||0),z:2,g:15,link:"pfad.html"},
   {id:"abfrage",t:"Mache die Tagesabfrage",v:(c.abfrage||0)+(mathe?1:0),z:1,g:15,link:"pfad.html#abfrage"},extra]
   .map(q=>({...q,v:Math.min(q.v,q.z),done:q.v>=q.z,claimed:s.claimed.includes(q.id)}))},
 claim(id){const q=W.quests().find(q=>q.id===id);if(!q||!q.done||q.claimed)return;change(s=>{s.claimed.push(id)});W.addGems(q.g)},
 openChest(){if(read().chest===day())return 0;const n=5+Math.floor(Math.random()*16);change(s=>{s.chest=day()});W.addGems(n);return n}
};
window.Wallet=W;

const here=location.pathname.split("/").pop()||"index.html";
const items=[["index.html","start","Start"],["pfad.html","pfad","Pfad"],["pfad.html#abfrage","kalender","Abfrage"],["uebung.html","uebung","Training"],["schach.html","schach","Schach"],["pfad.html#shop","shop","Shop"]];
const bar=document.createElement("nav");bar.className="botnav";
const hud=document.createElement("a");hud.className="hudbar";hud.href="pfad.html#shop";
function paint(){
 const s=view(),streak=window.Profil?Profil.get().streak:0;
 hud.innerHTML=`<span>🔥 ${streak}</span><span>💎 ${s.gems===Infinity?"∞":s.gems}</span>${here==="spiele.html"?`<span title="Versuche">🎮 ${anzahl()}</span>`:""}<span>${s.freeze?"🧊 "+s.freeze:""}</span>`;
 const open=W.quests().filter(q=>q.done&&!q.claimed).length+(s.chest!==day()?1:0),cur=here+location.hash;
 bar.innerHTML=items.map(([h,i,n])=>{const on=h===cur||(h===here&&!items.some(x=>x[0]===cur));return `<a href="${h}" class="${on?"on":""}"><span>${i==="kalender"?Symbole.kalender():Symbole[i]}${n==="Shop"&&open?'<i class="dot"></i>':""}</span>${n}</a>`}).join("");
}
function mount(){const head=document.querySelector("header");if(head)head.after(hud);document.body.appendChild(bar);paint()}
document.readyState==="loading"?addEventListener("DOMContentLoaded",mount):mount();
addEventListener("hashchange",paint);addEventListener("pageshow",paint);
/* nach Mitternacht oder Rückkehr zur App stimmt das Kalenderblatt wieder */
document.addEventListener("visibilitychange",paint);
document.addEventListener("xp",paint);
})();
