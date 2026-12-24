"use strict";
/* Name beim ersten Öffnen und ein Einstellungsfenster, das auf jeder Seite gleich ist */
(function(){
const $=id=>document.getElementById(id);
const get=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const put=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const js=k=>{try{return JSON.parse(get(k))||null}catch(e){return null}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const COLORS=["#0f9f77","#2563eb","#7c3aed","#db2777","#ea580c","#d97706","#0891b2","#475569"];
const design=Object.assign({theme:"#0f9f77",dark:false},js("lernstudio-design")||js("gl1-state")&&{theme:js("gl1-state").theme,dark:js("gl1-state").dark});
if(!/^#[0-9a-f]{6}$/i.test(design.theme))design.theme="#0f9f77";
const name=()=>(get("lernstudio-name")??"").trim();
function setName(n){
 n=n.trim().slice(0,20);if(!n)return;
 window.Wallet?Wallet.setName(n):put("lernstudio-name",n);
 document.dispatchEvent(new CustomEvent("lernname",{detail:n}));
}
function setDesign(change){
 Object.assign(design,change);put("lernstudio-design",JSON.stringify({theme:design.theme,dark:!!design.dark}));
 const n=parseInt(design.theme.slice(1),16),root=document.documentElement.style;
 root.setProperty("--accent",design.theme);root.setProperty("--accent-rgb",`${n>>16},${n>>8&255},${n&255}`);
 document.body.classList.toggle("dark",!!design.dark);
 document.dispatchEvent(new CustomEvent("lerndesign",{detail:{theme:design.theme,dark:!!design.dark}}));
}
/* weich ausblenden; die Klasse „einst“ geht sofort weg, damit das Zahnrad zurückdreht */
function weg(o){o.classList.remove("einst");o.classList.add("zu");o.style.pointerEvents="none";setTimeout(()=>o.remove(),200)}
/* Fachauswahl oben links, wie bei Duolingo */
const FAECHER=[["en","💬","Englisch","5","index.html#englisch"],["ma","🧮","Mathe","5","mathe.html"],["sc","♟","Schach","","schach.html"],["sp","🎮","Spiele","","spiele.html"],["bald","📖","Deutsch, Latein, Französisch","",""]];
const page=location.pathname.split("/").pop()||"index.html";
const fachJetzt=()=>page==="spiele.html"?"sp":page==="mathe.html"?"ma":page==="schach.html"?"sc":page==="index.html"&&$("start")&&!$("start").classList.contains("hidden")?"":"en";
function fachChip(){
 const head=document.querySelector("header");if(!head)return;
 const chip=document.createElement("button");chip.type="button";chip.className="fach";chip.setAttribute("aria-label","Fach wählen");
 const show=()=>{const f=FAECHER.find(f=>f[0]===fachJetzt());chip.innerHTML=f?`<i>${f[1]}</i>${f[2]} ${f[3]} <u>▼</u>`:`<i>📚</i>Fach <u>▼</u>`};
 head.classList.add("hat-fach");head.prepend(chip);show();
 if($("start"))new MutationObserver(show).observe($("start"),{attributeFilter:["class"]});
 chip.onclick=()=>{
  const o=overlay();o.classList.replace("einst","fachwahl");
  o.innerHTML=`<div class="look-box" role="dialog" aria-label="Fach wählen"><h3>Deine Fächer</h3>${FAECHER.map(([k,i,n,kl,to])=>`<button type="button" data-to="${to}" class="${k===fachJetzt()?"on":""}" ${to?"":"disabled"}><i>${i}</i><span>${n}${kl?` · Klasse ${kl}`:""}${to?"":" · kommt bald"}</span></button>`).join("")}</div>`;
  o.onclick=e=>{const b=e.target.closest("button");if(!b)return e.target===o?weg(o):undefined;
   const to=b.dataset.to;weg(o);if(b.classList.contains("on"))return;
   const u=new URL(to,location.href);if(u.pathname===location.pathname){history.replaceState(null,"",u);location.reload()}else location.href=to};
 };
}
function overlay(){const o=document.createElement("div");o.className="look-over einst";document.body.appendChild(o);return o}
/* Fenster beim ersten Besuch */
function welcome(){
 const o=overlay();
 o.innerHTML=`<form class="look-box"><h3>👋 Willkommen!</h3><p>Wie heißt du?</p><input class="einst-in" maxlength="20" placeholder="Dein Name" autocomplete="off"><button class="btn">Los geht's</button><small>Der Name bleibt auf deinem Gerät. Du kannst ihn in den Einstellungen ändern.</small></form>`;
 const input=o.querySelector("input");
 o.firstElementChild.onsubmit=e=>{e.preventDefault();if(!input.value.trim())return input.focus();setName(input.value);o.remove()};
 input.focus();
}
function open(changed){
 const o=overlay();
 const render=()=>{
  const sound=get("lernstudio-ton")!=="aus",reset=$("resetProgress");
  o.innerHTML=`<div class="look-box" role="dialog" aria-modal="true" aria-label="Einstellungen"><h3>⚙ Einstellungen</h3>
  <b>Dein Name</b><input class="einst-in" maxlength="20" value="${esc(name())}" placeholder="Dein Name" autocomplete="off">
  <b>Hauptfarbe</b><div class="einst-colors">${COLORS.map(c=>`<button type="button" data-color="${c}" style="background:${c}" aria-label="Farbe ${c}" class="${design.theme===c?"on":""}"></button>`).join("")}</div>
  <b>Darstellung</b><div class="look-row"><button type="button" data-dark="0" class="${design.dark?"":"on"}">☀ Hell</button><button type="button" data-dark="1" class="${design.dark?"on":""}">🌙 Dunkel</button></div>
  <b>Töne</b><div class="look-row"><button type="button" data-sound="an" class="${sound?"on":""}">🔊 An</button><button type="button" data-sound="aus" class="${sound?"":"on"}">🔇 Aus</button></div>
  <b>Vorlese-Stimme</b><div class="look-row"><button type="button" data-stimme="datei" class="${get("lernstudio-stimme")==="geraet"?"":"on"}">Auch stumm hörbar</button><button type="button" data-stimme="geraet" class="${get("lernstudio-stimme")==="geraet"?"on":""}">Gerätestimme</button></div>
  <b>Feiertags-Design</b><div class="look-row"><button type="button" data-fest="an" class="${Feste.aus()?"":"on"}">🎉 An</button><button type="button" data-fest="aus" class="${Feste.aus()?"on":""}">Aus</button></div>
  <b>Schach</b><div class="look-row"><button type="button" data-board>🎨 Brett, Figuren und Premoves</button></div>
  ${reset?'<b>Zurücksetzen</b><div class="look-row"><button type="button" data-reset>Lernfortschritt Englisch</button></div>':""}
  <button type="button" class="btn" data-close>Fertig</button></div>`;
 };
 const close=()=>{weg(o);changed&&changed()};
 o.onchange=e=>{if(e.target.matches(".einst-in"))setName(e.target.value)};
 o.onkeydown=e=>{if(e.key==="Enter"&&e.target.matches(".einst-in"))e.target.blur()};
 o.onclick=e=>{e.stopPropagation();if(e.target===o)return close();const b=e.target.closest("button");if(!b)return;const d=b.dataset;
  if(b.hasAttribute("data-close")){const i=o.querySelector(".einst-in");if(i.value.trim()!==name())setName(i.value);return close()}
  if(b.hasAttribute("data-board"))return Figuren.settings(changed);
  if(b.hasAttribute("data-reset"))return $("resetProgress").click();
  if(d.color)setDesign({theme:d.color});else if(d.dark!==undefined)setDesign({dark:d.dark==="1"});else if(d.sound)put("lernstudio-ton",d.sound);else if(d.stimme)put("lernstudio-stimme",d.stimme);else if(d.fest){put("lernstudio-feste",d.fest);Feste.zeige()}
  render();changed&&changed()};
 render();
}
window.Einstellungen={open,name};
/* Hinweise und Rückfragen im App-Stil */
function dialog(text,yes,done){
 const o=overlay();o.classList.add("frage");
 o.innerHTML=`<div class="look-box" role="dialog" aria-modal="true"><div class="frage-icon">${yes?"🤔":"💡"}</div><p>${esc(text)}</p>${yes?`<button type="button" class="btn" data-yes>${yes}</button>`:""}<button type="button" class="${yes?"frage-no":"btn"}" data-no>${yes?"Abbrechen":"Alles klar"}</button></div>`;
 o.onclick=e=>{e.stopPropagation();const b=e.target.closest("button");if(!b&&e.target!==o)return;o.remove();if(b&&b.hasAttribute("data-yes"))done()};
}
window.Dialog={info:t=>dialog(t),ask:dialog};
/* App-Gefühl: Antippen reagiert sofort, und die Seite lädt auch ohne Netz */
addEventListener("touchstart",()=>{},{passive:true});
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
/* vorhandene Zahnräder öffnen dieses Fenster; wo keins ist, kommt eins oben rechts dazu */
addEventListener("click",e=>{if(e.target.closest("#settingsToggle,#gear,.einst-knopf")){e.preventDefault();e.stopPropagation();open()}},true);
if(!$("settingsToggle")&&!$("gear")){
 const b=document.createElement("button");b.type="button";b.className="einst-knopf";b.textContent="⚙";b.setAttribute("aria-label","Einstellungen");
 (document.querySelector("header")||document.body).appendChild(b);
}
fachChip();
/* Kacheln fliegen nur beim Ankommen herein, nicht bei jedem Antippen */
let neuTimer;const neu=()=>{document.body.classList.add("neu");clearTimeout(neuTimer);neuTimer=setTimeout(()=>document.body.classList.remove("neu"),900)};
neu();addEventListener("hashchange",neu);
if($("home"))new MutationObserver(neu).observe($("home"),{attributeFilter:["class"]});
/* Zieht man über den Anfang hinaus, füllt eine feste weiße Fläche genau die Lücke über der oberen Leiste.
   (Ein an die Leiste gehängter Kasten geht nicht: iPhones malen oberhalb des Seitenanfangs nichts.) */
const oben=document.createElement("div");oben.id="oben";oben.setAttribute("aria-hidden","true");document.body.appendChild(oben);
let bis=0,laeuft=false;
function luecke(){
 const head=document.querySelector("header"),h=Math.max(0,-scrollY,head&&head.offsetParent!==null?head.getBoundingClientRect().top:0);
 oben.style.height=h>0?h+2+"px":"0";
 if(performance.now()<bis)requestAnimationFrame(luecke);else laeuft=false;
}
const folgen=()=>{bis=performance.now()+1200;if(!laeuft){laeuft=true;requestAnimationFrame(luecke)}};
for(const e of ["scroll","touchstart","touchmove","touchend"])addEventListener(e,folgen,{passive:true});
/* Konfetti bei jedem Erfolg, der Punkte bringt */
function konfetti(){
 if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;
 const farben=["#58cc02","#1cb0f6","#ffc800","#ff4b4b","#a06bff"];
 for(let i=0;i<34;i++){const k=document.createElement("i");k.className="konfetti";
  k.style.cssText=`left:50%;top:38%;background:${farben[i%5]};--x:${(Math.random()-.5)*90}vw;--y:${Math.random()*55-20}vh;--r:${Math.random()*900-450}deg`;
  document.body.appendChild(k);setTimeout(()=>k.remove(),1350)}
}
document.addEventListener("xp",konfetti);
if(!name())welcome();
})();
