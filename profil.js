"use strict";
/* Profil, XP, Serie, Ligen und Rangliste. Wird von index.html und mathe.html geladen. */
(function(){
const KEY="lernstudio-profil";
const CFG=window.LERNSTUDIO_ONLINE||{},ONLINE=!!(CFG.url&&CFG.key);
const LEAGUES=[["🥉","Bronze",0],["🥈","Silber",300],["🥇","Gold",800],["🔷","Saphir",1800],["♦️","Rubin",3500],["💎","Diamant",6000]];
const NAME=/^[A-Za-zÄÖÜäöüß0-9 _-]{3,16}$/;
const day=(d=new Date())=>d.toLocaleDateString("sv-SE");
const monday=()=>{const d=new Date();d.setDate(d.getDate()-(d.getDay()+6)%7);return day(d)};
const fresh=()=>({name:"",id:"",token:"",xp:0,week:monday(),weekXp:0,streak:0,last:"",pending:0});
function read(){let p;try{p=JSON.parse(localStorage.getItem(KEY))}catch(e){}
 if(!p){p=fresh();try{p.xp=+JSON.parse(localStorage.getItem("lernstudio-mathe-xp"))||0}catch(e){}p.pending=p.xp}
 if(p.week!==monday()){p.week=monday();p.weekXp=0}return p}
let me=read(),memory=false;
function save(){try{localStorage.setItem(KEY,JSON.stringify(me))}catch(e){memory=true}}
const sync=()=>{if(!memory)me=read()};
const league=xp=>[...LEAGUES].reverse().find(l=>xp>=l[2]);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const streak=()=>{const y=new Date();y.setDate(y.getDate()-1);return me.last===day()||me.last===day(y)?me.streak:0};

async function rpc(fn,body){
 const h={apikey:CFG.key,"Content-Type":"application/json"};if(CFG.key.startsWith("eyJ"))h.Authorization="Bearer "+CFG.key;
 const r=await fetch(CFG.url.replace(/\/+$/,"")+"/rest/v1/rpc/"+fn,{method:"POST",headers:h,body:JSON.stringify(body||{})});
 const text=await r.text();let data=null;try{data=text?JSON.parse(text):null}catch(e){}
 if(!r.ok){const err=new Error((data&&data.message)||r.status);err.code=data&&data.code;throw err}return data;
}
const explain=e=>e.code==="23505"?"Dieser Name ist schon vergeben.":e.code==="23514"?"Dieser Name ist nicht erlaubt.":"Der Server ist gerade nicht erreichbar.";

/* XP hochladen (in Portionen, der Server nimmt höchstens 200 auf einmal) */
let busy=false,timer=0;
async function flush(){
 if(!ONLINE||busy)return;sync();if(!me.id||!me.pending)return;busy=true;
 try{for(let i=0;i<20&&me.pending>0;i++){const a=Math.min(200,me.pending);await rpc("add_xp",{p_id:me.id,p_token:me.token,p_amount:a});sync();me.pending=Math.max(0,me.pending-a);save()}}
 catch(e){if(e.message==="unknown_player"){me.id=me.token="";save()}console.warn("XP noch nicht übertragen",e)}
 busy=false;
}
function add(n){if(!(n>0))return;sync();const y=new Date();y.setDate(y.getDate()-1);
 if(me.last!==day()){me.streak=me.last===day(y)?me.streak+1:1;me.last=day()}
 me.xp+=n;me.weekXp+=n;me.pending+=n;save();badge();clearTimeout(timer);timer=setTimeout(flush,1500)}

/* ---------- Oberfläche ---------- */
const css=document.createElement("style");
css.textContent=`.pf-btn{height:42px;border-radius:13px;border:1px solid var(--border);background:var(--surface);color:var(--text);font-weight:800;padding:0 11px;white-space:nowrap;cursor:pointer}
.pf-over{position:fixed;inset:0;z-index:60;background:rgba(10,16,30,.6);display:flex;align-items:center;justify-content:center;padding:14px}
.pf-box{background:var(--surface);color:var(--text);border-radius:24px;padding:20px;width:min(440px,100%);max-height:92vh;overflow-y:auto;box-shadow:0 24px 60px rgba(0,0,0,.35)}
.pf-box h2{margin:0 0 6px}.pf-in{width:100%;font:inherit;font-size:18px;padding:12px;border-radius:13px;border:2px solid var(--border);background:var(--surface2);color:var(--text);margin:8px 0}
.pf-go{width:100%;border:0;border-radius:13px;padding:12px;font:inherit;font-weight:800;color:#fff;background:var(--accent);cursor:pointer;margin-top:6px}.pf-go.alt{background:var(--surface2);color:var(--text)}.pf-go.del{background:#c0392b}
.pf-err{color:#d34e55;font-weight:700;min-height:1.4em;margin:4px 0}
.pf-row{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;background:var(--surface2);margin-top:7px}.pf-row b{flex:1;overflow-wrap:anywhere}.pf-row.me{outline:3px solid var(--accent)}.pf-rank{width:28px;font-weight:800;text-align:center}
.pf-tabs{display:grid;grid-template-columns:1fr 1fr;gap:8px}.pf-leagues{display:flex;justify-content:space-between;margin:12px 0;font-size:11px;text-align:center}.pf-leagues span{opacity:.4}.pf-leagues span.on{opacity:1;font-weight:800}.pf-leagues i{display:block;font-size:24px;font-style:normal}
.pf-set{border-top:1px solid var(--border);margin-top:14px;padding-top:10px}`;
document.head.appendChild(css);
function overlay(html){const o=document.createElement("div");o.className="pf-over";o.innerHTML=`<div class="pf-box" role="dialog" aria-modal="true">${html}</div>`;document.body.appendChild(o);o.addEventListener("pointerdown",e=>e.stopPropagation());return o}
let btn;
function badge(){if(btn)btn.textContent=`🏆 ${league(me.xp)[0]} 🔥${streak()}`}

async function claim(name){
 name=name.trim().replace(/\s+/g," ");
 if(!NAME.test(name))throw new Error("3 bis 16 Zeichen: Buchstaben, Zahlen, Leerzeichen, - oder _");
 if(ONLINE){try{if(me.id)await rpc("rename_player",{p_id:me.id,p_token:me.token,p_name:name});else{const r=await rpc("register",{p_name:name});me.id=r.id;me.token=r.token;me.pending=me.xp}}catch(e){throw new Error(explain(e))}}
 me.name=name;save();badge();fill();flush();
}
let gateOpen=false;
function gate(message=""){
 if(gateOpen)return;gateOpen=true;
 const o=overlay(`<h2>👋 Wie heißt du?</h2><p>Such dir einen Spitznamen aus. Bitte nicht deinen echten Namen. Er steht in der Rangliste.</p><form><input class="pf-in" maxlength="16" autocomplete="off" placeholder="Dein Spitzname" value="${esc(me.name)}"><p class="pf-err">${esc(message)}</p><button class="pf-go">Los geht's</button></form>`);
 o.querySelector("form").onsubmit=async e=>{e.preventDefault();const b=o.querySelector(".pf-go"),err=o.querySelector(".pf-err");b.disabled=true;err.textContent="";
  try{sync();await claim(o.querySelector("input").value);o.remove();gateOpen=false}catch(x){err.textContent=x.message;b.disabled=false}};
}

async function board(){
 sync();const o=overlay(`<h2>🏆 Rangliste</h2><div class="pf-leagues">${LEAGUES.map(l=>`<span class="${l===league(me.xp)?"on":""}"><i>${l[0]}</i>${l[1]}</span>`).join("")}</div><p style="margin:0 0 10px">${(()=>{const n=LEAGUES.find(l=>l[2]>me.xp);return n?`Noch ${n[2]-me.xp} XP bis ${n[1]}.`:"Du bist in der höchsten Liga!"})()}</p><div class="pf-tabs"><button class="pf-go" data-t="week_xp">Diese Woche</button><button class="pf-go alt" data-t="xp">Gesamt</button></div><div class="pf-list"><p>Lädt …</p></div><button class="pf-go alt" data-close>Schließen</button>`);
 let rows=null,tab="week_xp";const list=o.querySelector(".pf-list");
 const draw=()=>{if(!rows)return;const s=[...rows].sort((a,b)=>b[tab]-a[tab]||b.xp-a.xp);
  list.innerHTML=s.length?s.map((r,i)=>`<div class="pf-row${r.id===me.id?" me":""}"><span class="pf-rank">${["🥇","🥈","🥉"][i]||i+1}</span><span title="${league(r.xp)[1]}">${league(r.xp)[0]}</span><b>${esc(r.name)}</b><span>${+r[tab]} XP</span></div>`).join(""):"<p>Noch keine Spieler.</p>"};
 o.onclick=e=>{if(e.target===o||e.target.closest("[data-close]"))return o.remove();const t=e.target.closest("[data-t]");if(t){tab=t.dataset.t;o.querySelectorAll("[data-t]").forEach(x=>x.classList.toggle("alt",x!==t));draw()}};
 if(!ONLINE){rows=[{id:me.id,name:me.name||"Du",xp:me.xp,week_xp:me.weekXp}];draw();list.insertAdjacentHTML("beforeend","<p><b>Die Online-Rangliste ist noch nicht eingerichtet.</b> Bis dahin siehst du nur dich selbst.</p>");return}
 try{await flush();rows=await rpc("ranking");draw()}catch(e){list.innerHTML=`<p class="pf-err">${explain(e)}</p>`}
}

/* Block in den Einstellungen */
let setBox;
function fill(){if(!setBox)return;setBox.innerHTML=`<b>Spielername</b><input class="pf-in" maxlength="16" value="${esc(me.name)}"><button type="button" class="pf-go" data-a="name">Name ändern</button><p class="pf-err"></p><button type="button" class="pf-go del" data-a="del">Account löschen</button>`}
function init(){
 const gear=document.getElementById("settingsToggle")||document.getElementById("gear"),panel=document.getElementById("settingsPanel")||document.getElementById("panel");
 if(!gear||!panel)return;
 btn=document.createElement("button");btn.type="button";btn.className="pf-btn";btn.title="Rangliste";btn.onclick=board;
 const wrap=document.createElement("div");wrap.style.cssText="display:flex;gap:8px;margin-left:auto";gear.before(wrap);wrap.append(btn,gear);
 setBox=document.createElement("div");setBox.className="pf-set";panel.appendChild(setBox);panel.style.maxHeight="calc(100vh - 84px)";panel.style.overflowY="auto";
 setBox.onclick=async e=>{const b=e.target.closest("[data-a]");if(!b)return;const err=setBox.querySelector(".pf-err");sync();b.disabled=true;
  try{if(b.dataset.a==="name"){await claim(setBox.querySelector("input").value);setBox.querySelector(".pf-err").textContent="✓ Gespeichert"}
   else if(confirm("Account wirklich löschen? Name, XP und Platz in der Rangliste sind dann weg.")){
    if(ONLINE&&me.id){try{await rpc("delete_player",{p_id:me.id,p_token:me.token})}catch(x){throw new Error(explain(x))}}
    me=fresh();save();try{localStorage.removeItem("lernstudio-mathe-xp")}catch(_){}badge();fill();panel.classList.add("hidden");panel.hidden=panel.id==="panel";gate()}}
  catch(x){err.textContent=x.message}b.disabled=false};
 save();badge();fill();
 if(!me.name)gate();
 else if(ONLINE&&!me.id)claim(me.name).catch(e=>gate(e.message));
 else flush();
 addEventListener("visibilitychange",()=>{if(!document.hidden){sync();badge();flush()}});
 addEventListener("pageshow",()=>{sync();badge();fill()});
}
window.Profil={add,get:()=>{sync();return {...me,streak:streak()}}};
init();
})();
