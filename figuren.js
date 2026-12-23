"use strict";
/* Selbst gezeichnete Figuren und die Brett-Einstellungen */
(function(){
const GLYPH=["","♟","♞","♝","♜","♛","♚"];
const base='<path d="M9.5 41v-3q1-3 5-3.500h16q4 .5 5 3.500v3z"/>';
const SHAPE=["",
 '<circle cx="22.500" cy="13" r="6.500"/><path d="M16 19.500h13l-2.500 3.500c0 5 3 8.500 5.500 11.500H13c2.500-3 5.500-6.500 5.500-11.500z"/>',
 '<path d="M13 34.500c0-9 9-11 9-16.500l-5.500 4.500-4.500 1-2.500-4.500 8-8.500 1.500-5.500 4.500 4.500c9 1.500 13 11 11 25z"/><circle class="eye" cx="19.500" cy="13.500" r="1.400"/>',
 '<circle cx="22.500" cy="7" r="3"/><path d="M22.500 10c7 5 10.500 10 8.500 16-1 3-3 4-3 6l2.500 2.500h-16L17 32c0-2-2-3-3-6-2-6 1.500-11 8.500-16z"/><path class="line" d="M22.500 16v9M18.500 20.500h8"/>',
 '<path d="M11.500 8H17v4h3V8h5v4h3V8h5.500v9l-4 3.500v10.500l3 3.500h-20l3-3.500V20.500l-4-3.500z"/>',
 '<path d="M12 34.500 7.500 14l8.500 10 1-15 5.500 14L28 9l1 15 8.500-10L33 34.500z"/><circle cx="7.500" cy="12" r="2.600"/><circle cx="17" cy="7.500" r="2.600"/><circle cx="28" cy="7.500" r="2.600"/><circle cx="37.500" cy="12" r="2.600"/>',
 '<path d="M20.800 3h3.400v3.300h3.300v3.400h-3.300V15h-3.400V9.700h-3.300V6.300h3.300z"/><path d="M13 34.500c-8-8-7.500-18 1-19 4 0 7 2 8.500 5.500 1.500-3.500 4.500-5.500 8.500-5.500 8.500 1 9 11 1 19z"/>'];
const STYLES=[["klassisch","Klassisch"],["glanz","Glanz"],["flach","Flach"],["scheiben","Steine"],["zeichen","Zeichen"]];
const BOARDS=[["brett-gruen","Grün","#ebecd0","#739552"],["brett-holz","Holz","#f0d9b5","#b58863"],["brett-blau","Ozean","#dee3e6","#5d89a8"],["brett-lila","Galaxie","#e8e0f4","#7d62ad"],["grau","Stein","#e4e4e4","#8b8f94"],["rosa","Bonbon","#fbe4ee","#d47a9c"],["eigen","Eigene","",""]];
const look={figuren:"klassisch",brett:"",hell:"#f0e6d2",dunkel:"#8a6d4b",koord:true,punkte:true,premove:true};
try{Object.assign(look,JSON.parse(localStorage.getItem("lernstudio-brett"))||{})}catch(e){}
const save=()=>{try{localStorage.setItem("lernstudio-brett",JSON.stringify(look))}catch(e){}};
const locked=k=>["brett-holz","brett-blau","brett-lila"].includes(k)&&!(window.Wallet&&Wallet.get().owned.includes(k));
const current=()=>look.brett||(window.Wallet?Wallet.get().brett:"brett-gruen");

function piece(p,extra="",style=look.figuren){
 const t=Math.abs(p),c=p>0?"w":"b";
 if(style==="zeichen")return `<span class="pc glyph ${c}${extra}">${GLYPH[t]}\uFE0E</span>`;
 if(style==="scheiben")return `<span class="pc disc ${c}${extra}"><svg viewBox="0 0 45 45"><circle class="stone" cx="22.500" cy="22.500" r="20"/><g transform="translate(6.750 6.750) scale(.7)">${SHAPE[t]}</g></svg></span>`;
 return `<span class="pc svg ${style} ${c}${extra}"><svg viewBox="0 0 45 45"><g>${SHAPE[t]}${base}</g></svg></span>`;
}
function apply(el){
 const k=current(),b=BOARDS.find(x=>x[0]===k)||BOARDS[0];
 el.style.setProperty("--l",k==="eigen"?look.hell:b[2]);el.style.setProperty("--d",k==="eigen"?look.dunkel:b[3]);
 el.classList.toggle("no-coords",!look.koord);el.classList.toggle("no-dots",!look.punkte);
}
/* Einstellungsfenster; changed() zeichnet das Brett dahinter neu */
function settings(changed){
 const o=document.createElement("div");o.className="look-over";
 const render=()=>{const k=current(),b=BOARDS.find(x=>x[0]===k)||BOARDS[0],l=k==="eigen"?look.hell:b[2],d=k==="eigen"?look.dunkel:b[3],y=o.firstElementChild?.scrollTop||0;
  o.innerHTML=`<div class="look-box" role="dialog" aria-modal="true" aria-label="Brett und Figuren">
  <h3>🎨 Brett und Figuren</h3>
  <div class="look-preview" style="--l:${l};--d:${d}">${[-6,-2,3,5].map((p,i)=>`<div class="${i%2?"d":"l"}">${piece(p)}</div>`).join("")}${[1,4,2,6].map((p,i)=>`<div class="${i%2?"l":"d"}">${piece(p)}</div>`).join("")}</div>
  <b>Figuren</b><div class="look-row">${STYLES.map(([s,n])=>`<button type="button" data-fig="${s}" class="${look.figuren===s?"on":""}"><span class="look-fig">${piece(2,"",s)}</span>${n}</button>`).join("")}</div>
  <b>Brettfarbe</b><div class="look-row">${BOARDS.map(([id,n,a,c])=>`<button type="button" data-board="${id}" class="${k===id?"on":""}" ${locked(id)?"disabled":""}><i style="background:linear-gradient(135deg,${a||look.hell} 50%,${c||look.dunkel} 50%)"></i>${locked(id)?"🔒 ":""}${n}</button>`).join("")}</div>
  ${k==="eigen"?`<div class="look-colors"><label>Helle Felder<input type="color" data-color="hell" value="${look.hell}"></label><label>Dunkle Felder<input type="color" data-color="dunkel" value="${look.dunkel}"></label></div>`:""}
  <label class="look-check"><input type="checkbox" data-opt="koord" ${look.koord?"checked":""}> Buchstaben und Zahlen am Rand</label>
  <label class="look-check"><input type="checkbox" data-opt="punkte" ${look.punkte?"checked":""}> Mögliche Züge anzeigen</label>
  <label class="look-check"><input type="checkbox" data-opt="premove" ${look.premove?"checked":""}> Premoves (im Voraus ziehen)</label>
  <small>🔒 Bretter gibt es im Shop für Juwelen.</small>
  <button type="button" class="btn" data-close>Fertig</button></div>`;
  o.firstElementChild.scrollTop=y};
 const done=()=>{save();render();changed&&changed()};
 o.onclick=e=>{e.stopPropagation();const b=e.target.closest("button");if(e.target===o||b?.hasAttribute("data-close"))return o.remove();if(!b)return;
  if(b.dataset.fig){look.figuren=b.dataset.fig;done()}else if(b.dataset.board){look.brett=b.dataset.board;done()}};
 o.onchange=e=>{e.stopPropagation();const d=e.target.dataset;if(d.color){look[d.color]=e.target.value;done()}else if(d.opt){look[d.opt]=e.target.checked;done()}};
 o.oninput=e=>e.stopPropagation();
 render();document.body.appendChild(o);
}
window.Figuren={premoves:()=>look.premove,piece,apply,settings};
})();
