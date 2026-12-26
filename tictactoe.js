"use strict";
/* Tic-Tac-Toe gegen den Computer: leicht, mittel, unmöglich */
(function(){
const KEY="lernstudio-tictactoe",REIHEN=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const STUFEN={leicht:"Leicht",mittel:"Mittel",unmoeglich:"Unmöglich"};
const X='<svg viewBox="0 0 100 100" class="tt-x"><path d="M24 24 76 76M76 24 24 76"/></svg>',O='<svg viewBox="0 0 100 100" class="tt-o"><circle cx="50" cy="50" r="29"/></svg>';
let view,back,G=null,stufe="mittel",runde=0;
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}};
const save=s=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}};
const sieger=f=>{for(const r of REIHEN){const [a,b,c]=r;if(f[a]&&f[a]===f[b]&&f[a]===f[c])return {wer:f[a],r}}return f.every(Boolean)?{wer:"-",r:[]}:null};
const frei=f=>f.map((v,i)=>v?-1:i).filter(i=>i>=0);
const zufall=a=>a[Math.floor(Math.random()*a.length)];
/* Minimax: Wert aus Sicht des Spielers p, der am Zug ist */
function wert(f,p){
 const s=sieger(f);if(s)return s.wer==="-"?0:-(1+frei(f).length);
 let best=-99;for(const i of frei(f)){f[i]=p;best=Math.max(best,-wert(f,p==="O"?"X":"O"));f[i]=""}return best;
}
function beste(f){
 let best=-99,zuege=[];
 for(const i of frei(f)){f[i]="O";const w=-wert(f,"X");f[i]="";if(w>best){best=w;zuege=[i]}else if(w===best)zuege.push(i)}
 return zufall(zuege);
}
const sofort=(f,p)=>frei(f).find(i=>{f[i]=p;const s=sieger(f);f[i]="";return s&&s.wer===p});
function computer(f){
 if(stufe==="unmoeglich")return beste(f);
 const gewinn=sofort(f,"O"),block=sofort(f,"X");
 if(stufe==="leicht")return gewinn!==undefined&&Math.random()<.4?gewinn:zufall(frei(f));
 if(gewinn!==undefined)return gewinn;if(block!==undefined)return block;
 return Math.random()<.45?beste(f):zufall(frei(f));
}
function open(v,zurueck){view=v;back=()=>{G=null;zurueck()};lobby()}
const BILD=`<div class="sp-bild tt-bild" aria-hidden="true">${[X,"",O,"",X,"",O,"",X].map(z=>`<i>${z}</i>`).join("")}</div>`;
const stufenKnoepfe=()=>`<div class="tt-stufen">${Object.entries(STUFEN).map(([k,n])=>`<button type="button" data-stufe="${k}" class="${k===stufe?"on":""}">${n}</button>`).join("")}</div>`;
function lobby(){
 G=null;scrollTo(0,0);const s=load()[stufe]||{s:0,n:0,u:0},n=Wallet.anzahl();
 view.innerHTML=`<button type="button" class="back" data-zurueck>← Spiele</button>
 <div class="card2 bo-start">${BILD}<h2>❌ Tic-Tac-Toe</h2><p>Drei in einer Reihe gegen den Computer. <b>Nur eine Niederlage</b> kostet einen Versuch, Sieg und Remis sind frei.</p>
 ${stufenKnoepfe()}
 <div class="bo-zahlen"><div><b>${n}</b>Versuche</div><div><b>${s.s}</b>Siege</div><div><b>${s.u}</b>Remis</div></div>
 <button type="button" class="btn" data-los ${n===0?"disabled":""}>${n===0?"Keine Versuche":"Spielen"}</button></div>${Wallet.kaufKarte()}`;
 view.onclick=e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
  if(b.hasAttribute("data-zurueck"))back();else if(b.hasAttribute("data-los")){runde=0;neu()}else if(d.stufe){stufe=d.stufe;lobby()}else if(d.kauf&&Wallet.kaufe(b))lobby()};
}
function neu(){
 /* wer anfängt, wechselt jede Runde */
 G={f:Array(9).fill(""),dran:runde++%2?"O":"X",ende:null,letzt:-1};scrollTo(0,0);male();if(G.dran==="O")zieht();
}
function male(){
 const s=load()[stufe]||{s:0,n:0,u:0},e=G.ende;
 view.innerHTML=`<button type="button" class="back" data-zurueck>← Zurück</button>
 ${stufenKnoepfe()}
 <p class="tt-versuche">Versuche: <b>${Wallet.anzahl()}</b> · nur eine Niederlage kostet einen</p>
 <div class="bo-zahlen tt-stand"><div><b>${s.s}</b>Du</div><div><b>${s.u}</b>Remis</div><div><b>${s.n}</b>Computer</div></div>
 <p class="tt-status">${e?e.wer==="X"?"Du hast gewonnen! 🎉":e.wer==="O"?"Der Computer gewinnt.":"Unentschieden!":G.dran==="X"?"Du bist dran (X)":"Computer überlegt …"}</p>
 <div class="tt-feld">${G.f.map((v,i)=>`<button type="button" data-feld="${i}" aria-label="Feld ${i+1}${v?" "+v:""}" class="${e&&e.r.includes(i)?"sieg":""}${i===G.letzt?" neu":""}">${v==="X"?X:v==="O"?O:""}</button>`).join("")}</div>
 ${e?'<button type="button" class="btn" data-neu>Nächste Runde</button>':""}`;
 if(!e&&!G.bezahlt&&Wallet.anzahl()===0)view.querySelector(".tt-feld").insertAdjacentHTML("beforebegin",`<div class="card2 tt-leer"><h3>Keine Versuche</h3><p>Kauf neue oder komm morgen wieder.</p>${Wallet.kaufBox()}</div>`);
 view.onclick=klick;
}
function setze(i){
 G.f[i]=G.dran;G.letzt=i;G.ende=sieger(G.f);
 if(G.ende&&G.bezahlt&&G.ende.wer!=="O")Wallet.zurueck();
 if(G.ende){const all=load(),s=all[stufe]||{s:0,n:0,u:0};s[G.ende.wer==="X"?"s":G.ende.wer==="O"?"n":"u"]++;all[stufe]=s;save(all);if(G.ende.wer==="X")window.DuoSound?.good?.()}
 else G.dran=G.dran==="X"?"O":"X";
 male();if(!G.ende&&G.dran==="O")zieht();
}
function zieht(){const game=G;setTimeout(()=>{if(G===game&&!G.ende)setze(computer(G.f))},450)}
function klick(e){
 const b=e.target.closest("button");if(!b||!G)return;const d=b.dataset;
 if(b.hasAttribute("data-zurueck"))lobby();else if(b.hasAttribute("data-neu"))neu();
 else if(d.stufe){stufe=d.stufe;runde=0;neu()}
 else if(d.kauf){if(Wallet.kaufe(b))male()}
 else if(d.feld&&G.dran==="X"&&!G.ende&&!G.f[d.feld]){
  /* beim ersten Zug hinterlegt, bei Sieg oder Remis zurück */
  if(!G.bezahlt){if(!Wallet.nimm())return;G.bezahlt=true}
  setze(+d.feld)}
}
window.TicTac={open};
})();
