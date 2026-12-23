"use strict";
/* XP und Tages-Serie. Rangliste und Ligen kommen bald. Wird von index.html und mathe.html geladen. */
(function(){
const KEY="lernstudio-profil";
const day=(d=new Date())=>d.toLocaleDateString("sv-SE");
function read(){let p;try{p=JSON.parse(localStorage.getItem(KEY))}catch(e){}
 if(!p){p={xp:0,streak:0,last:""};try{p.xp=+JSON.parse(localStorage.getItem("lernstudio-mathe-xp"))||0}catch(e){}}
 return {xp:+p.xp||0,streak:+p.streak||0,last:p.last||"",todayXp:+p.todayXp||0}}
let me=read(),memory=false;
const sync=()=>{if(!memory)me=read()};
function save(){try{localStorage.setItem(KEY,JSON.stringify(me))}catch(e){memory=true}}
/* verpasste Tage seit dem letzten Lernen; Serien-Schutz aus dem Shop überbrückt sie */
const missed=()=>me.last?Math.max(0,Math.round((new Date(day())-new Date(me.last))/864e5)-1):99;
const shields=()=>window.Wallet?Wallet.get().freeze:0;
const streak=()=>missed()<=shields()?me.streak:0;

let btn;
function badge(){if(btn)btn.textContent=`🏆 🔥${streak()}`}
function add(n){if(!(n>0))return;sync();if(me.last!==day()){const gap=missed(),saved=gap<=shields();if(gap&&saved&&window.Wallet)Wallet.change(s=>{s.freeze-=gap});me.streak=saved?me.streak+1:1;me.last=day();me.todayXp=0}me.xp+=n;me.todayXp+=n;save();badge();document.dispatchEvent(new CustomEvent("xp",{detail:n}))}

const css=document.createElement("style");
css.textContent=`.pf-btn{height:42px;border-radius:13px;border:1px solid var(--border);background:var(--surface);color:var(--text);font-weight:800;padding:0 11px;white-space:nowrap;cursor:pointer}
.pf-over{position:fixed;inset:0;z-index:60;background:rgba(10,16,30,.6);display:flex;align-items:center;justify-content:center;padding:14px}
.pf-box{background:var(--surface);color:var(--text);border-radius:24px;padding:24px;width:min(400px,100%);text-align:center;box-shadow:0 24px 60px rgba(0,0,0,.35)}
.pf-go{width:100%;border:0;border-radius:13px;padding:12px;font:inherit;font-weight:800;color:#fff;background:var(--accent);cursor:pointer;margin-top:10px}`;
document.head.appendChild(css);
function soon(){sync();const o=document.createElement("div");o.className="pf-over";
 o.innerHTML=`<div class="pf-box" role="dialog" aria-modal="true"><div style="font-size:52px">🏆</div><h2>Rangliste und Ligen</h2><p><b>Kommt bald!</b></p><p>Du hast schon ${me.xp} XP und eine Serie von ${streak()} ${streak()===1?"Tag":"Tagen"}. 🔥</p><button type="button" class="pf-go">Alles klar</button></div>`;
 o.addEventListener("pointerdown",e=>e.stopPropagation());o.onclick=e=>{if(e.target===o||e.target.closest(".pf-go"))o.remove()};document.body.appendChild(o)}
const gear=document.getElementById("settingsToggle")||document.getElementById("gear");
if(gear){btn=document.createElement("button");btn.type="button";btn.className="pf-btn";btn.title="Rangliste";btn.onclick=soon;
 const wrap=document.createElement("div");wrap.style.cssText="display:flex;gap:8px;margin-left:auto";gear.before(wrap);wrap.append(btn,gear);badge();
 addEventListener("pageshow",()=>{sync();badge()});}
window.Profil={add,get:()=>{sync();return {...me,streak:streak(),today:me.last===day()?me.todayXp:0}}};
})();
