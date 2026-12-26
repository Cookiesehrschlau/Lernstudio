"use strict";
/* Schach: Menü, Partie (Bot oder zu zweit) und Analyse */
const view=document.getElementById("view");
const $=s=>view.querySelector(s);
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const design=get("lernstudio-design",get("gl1-state",{}));
if(/^#[0-9a-f]{6}$/i.test(design.theme))document.documentElement.style.setProperty("--accent",design.theme);
document.body.classList.toggle("dark",!!design.dark);
const MATE=Engine.MATE,START=ChessUtil.START;

const BOTS=[
 {elo:250,n:"Küken Pip",i:"🐣",t:"Lernt gerade erst die Regeln",depth:1,quiet:false,temp:260,rand:.35},
 {elo:400,n:"Hamster Hugo",i:"🐹",t:"Übersieht oft etwas",depth:1,quiet:false,temp:180,rand:.22},
 {elo:600,n:"Fuchs Fina",i:"🦊",t:"Schnappt sich freie Figuren",depth:1,temp:130,rand:.12},
 {elo:800,n:"Igel Ida",i:"🦔",t:"Passt schon etwas auf",depth:2,temp:100,rand:.07},
 {elo:1000,n:"Dachs Dario",i:"🦡",t:"Solider Gegner",depth:2,temp:65,rand:.04},
 {elo:1200,n:"Eule Elsa",i:"🦉",t:"Plant einen Zug weiter",depth:3,temp:45,rand:.02},
 {elo:1400,n:"Wolf Waldo",i:"🐺",t:"Bestraft Fehler",depth:3,temp:22,rand:0},
 {elo:1600,n:"Adler Aron",i:"🦅",t:"Sehr aufmerksam",time:600,depth:5},
 {elo:1800,n:"Drache Dora",i:"🐉",t:"Sehr stark",time:2500},
 {elo:2000,n:"Robo Rex",i:"🤖",t:"Rechnet viele Züge voraus",sf:true},
 {elo:2400,n:"Professor Kopf",i:"🧠",t:"Meisterniveau",sf:true},
 {elo:2900,n:"Großmeisterin Gloria",i:"👑",t:"Volle Stärke: kaum zu schlagen",sf:true},
 /* immer am Ende lassen: gespeicherte Partien merken sich die Nummer des Bots */
 {n:"Leonie",i:"🎯",t:"Passt sich an: immer etwas stärker als du",adaptiv:true}
];
const LEO=BOTS.length-1;
/* fünf Prozent über der eigenen Elo, mindestens 20 Punkte mehr */
const leoElo=()=>Math.min(2900,Math.max(250,stats.elo+20,Math.round(stats.elo*1.05)));
/* Spielstärke zu einer beliebigen Elo: unten die eigene Engine (Werte zwischen den festen Bots), ab 1600 Stockfish */
function staerke(elo){
 const g=(v,a,b)=>Math.max(a,Math.min(b,Math.round(v)));
 if(elo>=1600)return {sf:{skill:g((elo-1500)/70,0,20),depth:elo>=2900?0:g((elo-1200)/100,3,18),time:g((elo-1400)*2,300,3000)}};
 const fest=BOTS.slice(0,7),oben=Math.max(1,fest.findIndex(b=>b.elo>=elo)<0?6:fest.findIndex(b=>b.elo>=elo)),a=fest[oben-1],b=fest[oben],t=Math.max(0,Math.min(1,(elo-a.elo)/(b.elo-a.elo))),m=k=>a[k]+(b[k]-a[k])*t;
 const l={depth:t<.5?a.depth:b.depth,temp:m("temp"),rand:m("rand")};if((t<.5?a:b).quiet===false)l.quiet=false;return l;
}
const prefs=Object.assign({name:Wallet.name(),w:"",b:"",color:"w",layout:"neben",tab:"bot",power:"normal"},get("lernstudio-schach-prefs",{}));
const stats=Object.assign({elo:400,games:0,wins:0,losses:0,draws:0},get("lernstudio-schach",{}));
const keepPrefs=()=>put("lernstudio-schach-prefs",prefs);
/* Der Spielername im Schach ist eigenständig; ohne eigene Eingabe gilt der Name aus den Einstellungen */
prefs.name=prefs.spielname||Wallet.name();

/* ---------- Engine im Hintergrund, damit nichts ruckelt ---------- */
let worker=null,waiting=null,noWorker=false,seq=0;
function stopEngine(){seq++;if(worker){worker.terminate();worker=null}waiting=null}
function ask(msg){
 const id=++seq;msg.id=id;
 return new Promise(done=>{
  const local=()=>setTimeout(()=>{if(id===seq)done(Engine.handle(msg))},60);
  if(noWorker)return local();
  try{
   if(!worker){worker=new Worker("chess-engine.js?v=4.1");worker.onmessage=e=>{if(waiting&&e.data.id===waiting.id){const w=waiting;waiting=null;w.done(e.data)}};
    worker.onerror=()=>{noWorker=true;worker=null;const w=waiting;waiting=null;if(w)w.local()}}
   waiting={id,done,local};worker.postMessage(msg);
  }catch(e){noWorker=true;local()}
 });
}
let actx;
function click(cap){try{if(localStorage.getItem("lernstudio-ton")==="aus")return;actx=actx||new (window.AudioContext||window.webkitAudioContext)();actx.resume();const o=actx.createOscillator(),g=actx.createGain(),t=actx.currentTime;o.type="triangle";o.frequency.value=cap?150:260;g.gain.setValueAtTime(.18,t);g.gain.exponentialRampToValueAtTime(.001,t+.09);o.connect(g).connect(actx.destination);o.start(t);o.stop(t+.1)}catch(e){}}

/* ---------- Brett ---------- */
const GLYPH=["","♟","♞","♝","♜","♛","♚"],NAMES=["","Bauer","Springer","Läufer","Turm","Dame","König"];
function makeBoard(el,onSquare){
 el.className="board";Figuren.apply(el);
 el.innerHTML='<button type="button"></button>'.repeat(64);
 const cells=[...el.children];
 el.onclick=e=>{const c=e.target.closest("[data-s]");if(c)onSquare(+c.dataset.s)};
 return function draw(chess,o={}){
  Figuren.apply(el);
  cells.forEach((cell,i)=>{
   let r=7-(i>>3),f=i&7;if(o.flip){r=7-r;f=7-f}
   const s=r*16+f,p=chess.b[s],m=o.last,t=Math.abs(p);
   cell.dataset.s=s;
   cell.className=[(r+f)%2?"l":"d",m&&(m.from===s||m.to===s)?"last":"",o.selected===s?"sel":"",o.targets&&o.targets.has(s)?(p?"mv-take":"mv-free"):"",o.best&&(o.best.from===s||o.best.to===s)?"best":"",o.pre&&(o.pre.from===s||o.pre.to===s)?"pre":"",t===6&&(p>0?1:-1)===chess.turn&&chess.inCheck()?"check":""].join(" ").trim();
   const html=(p?Figuren.piece(p,o.turnBlack&&p<0?" rot":""):"")
    +((i&7)===0?`<em class="rank">${r+1}</em>`:"")+((i>>3)===7?`<em class="file">${"abcdefgh"[f]}</em>`:"")
    +(o.badge&&o.badge.s===s?`<i class="badge c-${o.badge.c}">${CLASS[o.badge.c][0]}</i>`:"");
   if(cell._h!==html){cell.innerHTML=html;cell._h=html}
   cell.setAttribute("aria-label",ChessUtil.sq(s)+(p?` ${p>0?"weißer":"schwarzer"} ${NAMES[t]}`:""));
  });
 };
}
function promotion(box,white,rotated,pick){
 const d=document.createElement("div");d.className="promo";
 d.innerHTML=`<div class="${rotated?"rot":""}">${[5,4,3,2].map(t=>`<button type="button" data-p="${t}" aria-label="${NAMES[t]}">${Figuren.piece(white?t:-t)}</button>`).join("")}</div>`;
 d.onclick=e=>{e.stopPropagation();const b=e.target.closest("[data-p]");d.remove();if(b)pick(+b.dataset.p)};
 box.appendChild(d);
}
/* Brett ist schon neu gezeichnet: von 180° zurückdrehen, die Figuren bleiben dabei aufrecht */
function spin(el){
 if(!el.animate)return;
 const opt={duration:650,easing:"cubic-bezier(.45,.05,.25,1)"};
 el.classList.add("turning");
 el.animate([{transform:"rotate(180deg) scale(1)"},{transform:"rotate(90deg) scale(.78)",offset:.5},{transform:"rotate(0deg) scale(1)"}],opt).onfinish=()=>el.classList.remove("turning");
 for(const x of el.querySelectorAll(".pc svg,.pc.glyph,em"))x.animate([{rotate:"-180deg"},{rotate:"0deg"}],opt);
}
/* Antippen: Figur wählen, dann Ziel. Liefert den Zug an done(). */
function picker(box,chess,state,redraw,done){
 return s=>{
  const legal=chess.moves(),hits=legal.filter(m=>m.from===state.sel&&m.to===s);
  if(hits.length){state.sel=null;
   if(hits[0].promo){redraw();return promotion(box,chess.turn>0,state.rotateBlack&&chess.turn<0,p=>done(hits.find(m=>m.promo===p)))}
   return done(hits[0])}
  state.sel=chess.b[s]*chess.turn>0&&state.sel!==s?s:null;redraw();
 };
}
const targets=(chess,sel)=>sel==null?null:new Set(chess.moves().filter(m=>m.from===sel).map(m=>m.to));

/* ---------- Menü ---------- */
function menu(){
 leave();
 const saved=get("lernstudio-schach-partie",null),tab=prefs.tab;
 const next=BOTS.slice(0,LEO).reduce((a,b)=>Math.abs(b.elo-stats.elo)<Math.abs(a.elo-stats.elo)?b:a);
 const karte=(b,i)=>`<button data-bot="${i}"><span>${b.i}</span><div><b>${b.n}</b><small>${b.t}</small></div><em>${b.adaptiv?leoElo():b.elo}${b===next?"<br><u>passt zu dir</u>":""}</em></button>`;
 let body="";
 if(tab==="bot")body=`<div class="card2"><label>Spielername<input data-in="name" maxlength="20" value="${esc(prefs.name)}" placeholder="Name"></label>
   <div class="seg">${[["w","♔ Weiß"],["b","♚ Schwarz"],["r","🎲 Zufall"]].map(([k,n])=>`<button data-color="${k}" class="${prefs.color===k?"on":""}">${n}</button>`).join("")}</div></div>
   <div class="bots">${karte(BOTS[LEO],LEO)}${BOTS.slice(0,LEO).map(karte).join("")}</div>
   <p class="hint">Die Elo-Zahlen der Bots sind Schätzwerte.</p>`;
 if(tab==="two")body=`<div class="card2"><label>Weiß<input data-in="w" maxlength="20" value="${esc(prefs.w)}" placeholder="Spieler 1"></label><label>Schwarz<input data-in="b" maxlength="20" value="${esc(prefs.b)}" placeholder="Spieler 2"></label></div>
   <h3 class="step">Wie sitzt ihr?</h3><div class="layouts">${LAYOUTS.map(([k,i,n,d])=>`<button data-layout="${k}" class="${prefs.layout===k?"on":""}"><span>${i}</span><div><b>${n}</b><small>${d}</small></div></button>`).join("")}</div>
   <button class="btn" data-two>Partie starten</button>`;
 if(tab==="ana")body=`<div class="card2" data-chesscom></div><div class="card2"><p>Schau dir deine Partie mit Bewertungsbalken, Zug-Noten und Genauigkeit an.</p>
   <button class="btn" data-ana="last" ${get("lernstudio-schach-letzte",null)?"":"disabled"}>Letzte Partie analysieren</button><button class="btn secondary" data-ana="free">Freies Analysebrett</button></div>
   <div class="card2"><h3>Partie einfügen</h3><label>Weiß<input data-pn="w" maxlength="20" placeholder="Name"></label><label>Schwarz<input data-pn="b" maxlength="20" placeholder="Name"></label><textarea rows="4" placeholder="PGN oder Züge, z. B. 1. e4 e5 2. Nf3 Nc6"></textarea><p class="t-msg"></p><button class="btn" data-ana="pgn">Analysieren</button></div>`;
 view.innerHTML=`<div class="card2 rating"><span>♟</span><div><b>Deine Elo: ${stats.elo}</b><small>${stats.wins} Siege · ${stats.draws} Remis · ${stats.losses} Niederlagen</small></div></div>
  <button class="btn secondary" data-look>🎨 Brett und Figuren</button>
  ${saved&&!saved.result?'<button class="btn" data-resume>▶ Laufende Partie fortsetzen</button>':""}
  <div class="seg">${[["bot","🤖 Gegen Bot"],["two","👥 Zu zweit"],["ana","🔍 Analyse"]].map(([k,n])=>`<button data-tab="${k}" class="${tab===k?"on":""}">${n}</button>`).join("")}</div>${body}`;
 if(tab==="ana")ChessCom.mount($("[data-chesscom]"),openAnalysis);
 view.oninput=e=>{if(e.target.dataset.in){prefs[e.target.dataset.in]=e.target.value;keepPrefs();if(e.target.dataset.in==="name"){prefs.spielname=e.target.value;keepPrefs()}}};
 view.onclick=e=>{const b=e.target.closest("button");if(!b||b.closest("[data-chesscom]"))return;const d=b.dataset;
  if(d.tab){prefs.tab=d.tab;keepPrefs();menu()}
  else if(d.color){prefs.color=d.color;keepPrefs();menu()}
  else if(d.layout){prefs.layout=d.layout;keepPrefs();menu()}
  else if(d.bot!==undefined){
   const bot=BOTS[+d.bot],human=prefs.color==="r"?(Math.random()<.5?1:-1):prefs.color==="w"?1:-1,me=prefs.name.trim()||"Du";
   newGame({mode:"bot",bot:+d.bot,human,white:human>0?me:bot.n,black:human<0?me:bot.n});
  }
  else if(b.hasAttribute("data-look"))Figuren.settings();
  else if(b.hasAttribute("data-two"))newGame({mode:"two",white:prefs.w.trim()||"Weiß",black:prefs.b.trim()||"Schwarz"});
  else if(b.hasAttribute("data-resume"))openGame(saved);
  else if(d.ana==="last")openAnalysis(get("lernstudio-schach-letzte",null));
  else if(d.ana==="free")openAnalysis({white:prefs.w||prefs.name||"Weiß",black:prefs.b||"Schwarz",moves:[]});
  else if(d.ana==="pgn"){
   const r=ChessUtil.parseMoves($("textarea").value),msg=$(".t-msg");
   if(!r.moves.length||r.error){msg.textContent=r.error?`Diesen Zug verstehe ich nicht: „${r.error}“`:"Bitte füge zuerst Züge ein.";return}
   openAnalysis({white:$('[data-pn="w"]').value.trim()||"Weiß",black:$('[data-pn="b"]').value.trim()||"Schwarz",moves:r.moves});
  }};
}
const LAYOUTS=[["neben","↔","Nebeneinander","Das Brett bleibt stehen, Weiß unten"],["gegen","🔃","Gegenüber am Tisch","Handy flach hinlegen: Schwarz steht für die andere Seite richtig herum"],["drehen","🔄","Brett dreht sich","Nach jedem Zug dreht sich das Brett zum nächsten Spieler"]];

/* ---------- Partie ---------- */
let G=null,timer=0,preTimer=0;
function leave(){clearTimeout(timer);clearTimeout(preTimer);stopEngine();Stockfish.stop();G=null;view.onclick=view.oninput=view.onchange=null;document.body.classList.remove("playing")}
function newGame(cfg){const old=get("lernstudio-schach-partie",null);
 const start=()=>openGame({...cfg,moves:[],result:null,why:"",rated:cfg.mode==="bot"});
 if(old&&!old.result&&old.moves.length>1)ask2("Die laufende Partie wird verworfen. Neue Partie starten?","Neue Partie starten",start);else start()}
/* Rückfrage im Stil der App statt des Browser-Fensters */
/* Rückfragen im App-Stil statt der grauen Browser-Fenster. Ohne „yes“ ist es nur ein Hinweis. */
function ask2(text,yes,done,{icon="♟",title="",no="Abbrechen",red=false}={}){
 const o=document.createElement("div");o.className="look-over";
 o.innerHTML=`<div class="look-box ask" role="dialog" aria-modal="true"><div class="ask-icon">${icon}</div>${title?`<h3>${title}</h3>`:""}<p>${text}</p>${yes?`<button type="button" class="btn${red?" red":""}" data-yes>${yes}</button>`:""}<button type="button" class="${yes?"back":"btn"}" data-no>${no}</button></div>`;
 o.onclick=e=>{e.stopPropagation();const b=e.target.closest("button");if(e.target===o||b)o.remove();if(b&&b.hasAttribute("data-yes"))done()};
 document.body.appendChild(o);
}
function openGame(data){
 leave();if(!data)return menu();
 const g=G=Object.assign({},data),chess=new Chess(),history=[];
 for(const u of g.moves){const m=chess.find(u);if(!m)break;history.push({m,san:chess.san(m)});chess.make(m)}
 g.moves=history.map(h=>chess.uci(h.m));
 if(g.mode==="bot"&&BOTS[g.bot].adaptiv&&!g.elo)g.elo=leoElo();
 const bot=g.mode==="bot"?{...BOTS[g.bot],...(BOTS[g.bot].adaptiv?{elo:g.elo}:{})}:null,st={sel:null,rotateBlack:false};
 let flip=bot?g.human<0:false,busy=false;
 if(!bot&&prefs.layout==="drehen")flip=chess.turn<0;
 document.body.classList.add("playing");
 view.innerHTML=`<div class="g-top"><button class="back" data-menu>← Menü</button>${bot?"":`<select data-layout aria-label="Sitzordnung">${LAYOUTS.map(([k,i,n])=>`<option value="${k}">${n}</option>`).join("")}</select>`}<button class="back" data-flip aria-label="Brett drehen">⇅</button><button class="back" data-look aria-label="Einstellungen">⚙</button></div>
  <div class="who" data-side="top"></div><div class="boardbox"><div></div></div><div class="who" data-side="bottom"></div>
  <p class="movelist"></p><div class="t-row">${bot?'<button class="back" data-undo>↶ Zurücknehmen</button>':'<button class="back" data-undo>↶ Zug zurück</button>'}<button class="back" data-draw>½ Remis</button><button class="back" data-resign>🏳 Aufgeben</button></div><div class="result"></div>`;
 const box=$(".boardbox"),boardEl=box.firstElementChild;
 /* Vorziehen: während der andere dran ist, eigene Figur und Ziel antippen */
 let pre=null,preSel=null;
 const waiting=()=>bot?g.human:-chess.turn;
 const clearPre=()=>{pre=null;preSel=null};
 const premove=s=>{
  if(!Figuren.premoves())return false;
  const side=waiting(),moversPiece=!bot&&chess.b[s]*chess.turn>0;
  if(preSel!==null){
   if(s===preSel){preSel=null;paint();return true}
   if(premoveTargets(chess,preSel).has(s)&&!moversPiece){pre={from:preSel,to:s,side:Math.sign(chess.b[preSel])};preSel=null;paint();return true}
   preSel=null;
  }
  if(chess.b[s]*side>0){preSel=s;pre=null;st.sel=null;paint();return true}
  if(!bot)return false; /* der andere zieht gerade: Premove bleibt stehen */
  clearPre();paint();return true;
 };
 const draw=makeBoard(boardEl,s=>{
  if(g.result)return;
  if(bot&&chess.turn!==g.human)return void premove(s);
  if(busy)return;
  /* zu zweit: Tipp auf eine Figur des Wartenden (ohne eigene Auswahl) beginnt dessen Premove */
  if(!bot&&(preSel!==null||pre||st.sel===null&&chess.b[s]*chess.turn<0)&&premove(s))return;
  tap(s)});
 /* nach dem Zug des anderen: Premove ausführen, wenn er erlaubt ist */
 function runPremove(wait){
  if(!pre||g.result||pre.side!==chess.turn)return false;
  const p=pre;clearPre();
  const m=chess.moves().find(m=>m.from===p.from&&m.to===p.to&&(!m.promo||m.promo===5));
  if(!m){paint();return false}
  busy=true;clearTimeout(preTimer);preTimer=setTimeout(()=>{if(G!==g||g.result)return;busy=false;play(m)},wait);
  return true;
 }
 const tap=picker(box,chess,st,()=>paint(),m=>play(m));
 const sel=$("select");if(sel)sel.value=prefs.layout;
 const save=()=>put("lernstudio-schach-partie",g);
 function taken(color){ /* geschlagene Figuren, die diese Farbe erbeutet hat */
  return history.filter(h=>h.m.cap&&(h.m.piece>0?1:-1)===color).map(h=>GLYPH[Math.abs(h.m.cap)]+"\uFE0E").join("")}
 function paint(){
  st.rotateBlack=!bot&&prefs.layout==="gegen";
  const last=history.length?history[history.length-1].m:null;
  draw(chess,{flip,selected:preSel??st.sel,targets:preSel!==null?premoveTargets(chess,preSel):targets(chess,st.sel),pre,last,turnBlack:st.rotateBlack});
  for(const el of view.querySelectorAll(".who")){
   const color=(el.dataset.side==="bottom")!==flip?1:-1,isBot=bot&&color!==g.human,turn=!g.result&&chess.turn===color;
   el.className="who"+(turn?" turn":"")+(st.rotateBlack&&color<0?" rot":"");
   el.innerHTML=`<span>${isBot?bot.i:color>0?"♔":"♚"}</span><div><b>${esc(color>0?g.white:g.black)}</b> <small>${isBot?bot.elo:bot?stats.elo:""}</small><i>${taken(color)}</i></div><em>${g.result?"":turn?(isBot?"denkt …":"am Zug"):""}</em>`;
  }
  $(".movelist").innerHTML=history.map((h,i)=>`${i%2?"":`<small>${i/2+1}.</small> `}${h.san} `).join("");
  $(".movelist").scrollTop=1e6;
  $("[data-undo]").disabled=!history.length||(bot&&history.length<(g.human<0?2:1));
  $("[data-draw]").disabled=$("[data-resign]").disabled=!!g.result;
  $(".result").innerHTML=g.result?`<div class="t-fb ${g.won===false?"bad":"good"}"><b>${g.why} · ${g.result}</b>${g.note?`<p>${g.note}</p>`:""}<button class="btn" data-review>🔍 Partie analysieren</button><button class="btn" data-again>Nochmal spielen</button></div>`:"";
 }
 function finish(result,why){
  g.result=result;g.why=why;clearTimeout(timer);clearTimeout(preTimer);clearPre();stopEngine();Stockfish.stop();busy=false;
  put("lernstudio-schach-letzte",{white:g.white,black:g.black,moves:g.moves});
  const enough=history.length>=10;
  if(bot){
   const score=result==="½-½"?.5:(result==="1-0")===(g.human>0)?1:0;g.won=score===0?false:true;
   if(g.rated&&!g.counted&&history.length>=2){g.counted=true;
    const old=stats.elo;stats.elo=Math.max(100,Math.round(stats.elo+32*(score-1/(1+10**((bot.elo-stats.elo)/400)))));
    stats.games++;stats[score===1?"wins":score?"draws":"losses"]++;put("lernstudio-schach",stats);
    g.note=`Elo ${old} → ${stats.elo}`;
    if(score===1&&enough){const gems=5+Math.round(bot.elo/100);Wallet.event("sieg");Wallet.addGems(gems);g.note+=` · 💎 +${gems}`}
   }else if(!g.rated)g.note="Ohne Elo-Wertung, weil ein Zug zurückgenommen wurde.";
  }
  if(enough&&!g.xp){g.xp=true;Profil.add(20)}
  save();paint();$(".result").scrollIntoView({block:"nearest",behavior:"smooth"});
 }
 function play(m){
  history.push({m,san:chess.san(m)});chess.make(m);g.moves.push(chess.uci(m));st.sel=null;click(!!m.cap);
  /* nur angetippt, noch kein Ziel: die Auswahl wird zur normalen Auswahl, sonst bleibt das Brett hängen */
  if(preSel!==null){if(chess.b[preSel]*chess.turn>0)st.sel=preSel;preSel=null}
  const end=chess.status();save();
  if(end){paint();return finish(end.result,end.why)}
  paint();
  if(bot){if(chess.turn!==g.human)botTurn();else runPremove(120)}
  else if(prefs.layout==="drehen"){busy=true;timer=setTimeout(()=>{flip=chess.turn<0;paint();spin(boardEl);timer=setTimeout(()=>{busy=false;runPremove(60)},650)},450)}
  else runPremove(180);
 }
 function botTurn(){
  if(g.result||chess.turn===g.human)return;
  busy=true;const t0=Date.now(),{n,i,t,elo,sf,adaptiv,...fest}=bot,len=g.moves.length;
  const level=adaptiv?staerke(elo):sf?(elo>=2900?{sf:{skill:20,time:3500}}:staerke(elo)):fest;
  const zieh=uci=>{timer=setTimeout(()=>{if(G!==g||g.moves.length!==len||g.result)return;busy=false;const m=chess.find(uci);if(m)play(m)},Math.max(0,800-(Date.now()-t0)))};
  const eigene=l=>ask({type:"bot",start:START,moves:g.moves,level:l}).then(r=>zieh(r.move));
  if(!level.sf)eigene(level);
  /* startet Stockfish nicht, springt die eigene Engine ein */
  else Stockfish.move([...g.moves],level.sf).then(zieh).catch(()=>{if(G===g&&g.moves.length===len)eigene({time:2500})});
 }
 view.onchange=e=>{if(e.target.matches("[data-layout]")){prefs.layout=e.target.value;keepPrefs();clearTimeout(timer);busy=false;flip=prefs.layout==="drehen"&&chess.turn<0;paint()}};
 view.onclick=e=>{const b=e.target.closest("button");if(!b||boardEl.contains(b))return;
  if(b.hasAttribute("data-menu"))menu();
  else if(b.hasAttribute("data-flip")){flip=!flip;paint();spin(boardEl)}
  else if(b.hasAttribute("data-look"))Einstellungen.open(paint);
  else if(b.hasAttribute("data-undo")){
   clearTimeout(timer);clearTimeout(preTimer);clearPre();stopEngine();Stockfish.stop();busy=false;
   const back=()=>{chess.unmake();history.pop();g.moves.pop()};
   back();if(bot&&chess.turn!==g.human&&history.length)back();
   if(bot)g.rated=false;else if(prefs.layout==="drehen")flip=chess.turn<0;
   g.result=null;g.why="";g.note="";st.sel=null;box.querySelector(".promo")?.remove();save();paint();botTurnIfNeeded();
  }
  else if(b.hasAttribute("data-draw")){
   if(bot){const material=[...chess.b].reduce((s,p,i)=>i&0x88?s:s+Math.sign(p)*[0,1,3,3,5,9,0][Math.abs(p)],0);
    if(history.length>=40&&Math.abs(material)<=1)finish("½-½","Remis vereinbart");else ask2(esc(bot.n)+" möchte weiterspielen.",null,null,{icon:bot.i,title:"Kein Remis",no:"Weiterspielen"})}
   else ask2("Sind beide mit einem Unentschieden einverstanden?","Remis annehmen",()=>{if(G===g&&!g.result)finish("½-½","Remis vereinbart")},{icon:"🤝",title:"Remis?",no:"Weiterspielen"});
  }
  else if(b.hasAttribute("data-resign")){
   const loser=bot?g.human:chess.turn;
   ask2(`${esc(loser>0?g.white:g.black)}, willst du wirklich aufgeben?`,"Aufgeben",()=>{if(G===g&&!g.result)finish(loser>0?"0-1":"1-0","Aufgabe")},{icon:"🏳",title:"Schon aufgeben?",no:"Weiterspielen",red:true});
  }
  else if(b.hasAttribute("data-review"))openAnalysis({white:g.white,black:g.black,moves:[...g.moves]});
  else if(b.hasAttribute("data-again"))newGame(bot?{mode:"bot",bot:g.bot,human:g.human,white:g.white,black:g.black}:{mode:"two",white:g.black,black:g.white});
 };
 const botTurnIfNeeded=()=>{if(bot)botTurn()};
 paint();
 const end=chess.status();if(end&&!g.result)finish(end.result,end.why);else botTurnIfNeeded();
}

/* ---------- Analyse ---------- */
const CLASS={brilliant:["!!","Brillant"],great:["!","Großartig"],best:["★","Bester Zug"],excellent:["👍","Ausgezeichnet"],good:["✓","Gut"],book:["📖","Theorie"],forced:["→","Erzwungen"],inaccuracy:["?!","Ungenau"],miss:["✕","Verpasste Chance"],mistake:["?","Fehler"],blunder:["??","Grober Fehler"]};
const OPENINGS=["e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7","e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3","e4 e5 Nf3 Nc6 Bc4 Nf6 d3","e4 e5 Nf3 Nc6 d4 exd4 Nxd4","e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4","e4 e5 Nf3 d6 d4","e4 e5 Nc3 Nf6","e4 e5 f4","e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3","e4 c5 Nf3 Nc6 d4 cxd4 Nxd4","e4 c5 Nf3 e6","e4 c5 Nc3","e4 c5 c3","e4 e6 d4 d5 Nc3","e4 e6 d4 d5 e5","e4 c6 d4 d5","e4 d5 exd5 Qxd5 Nc3","e4 d6 d4 Nf6","e4 g6 d4 Bg7","e4 Nf6 e5 Nd5","d4 d5 c4 e6 Nc3 Nf6","d4 d5 c4 c6 Nf3 Nf6","d4 d5 c4 dxc4","d4 d5 Nf3 Nf6","d4 d5 Bf4 Nf6 e3","d4 Nf6 c4 g6 Nc3 Bg7 e4","d4 Nf6 c4 e6 Nc3 Bb4","d4 Nf6 c4 e6 Nf3 b6","d4 Nf6 Bg5","d4 f5","c4 e5 Nc3","c4 Nf6","c4 c5","Nf3 d5 g3","Nf3 Nf6 c4"];
let book=null;
function bookSet(){if(book)return book;book=new Set;for(const line of OPENINGS){const m=ChessUtil.parseMoves(line).moves;for(let i=1;i<=m.length;i++)book.add(m.slice(0,i).join(" "))}return book}
const winPct=Noten.winPct;
const hash=s=>{let h=7;for(const c of s)h=(h*31+c.charCodeAt(0))|0;return h>>>0};
function classify(a,i,evals,prev){
 const c=new Chess();for(let k=0;k<i;k++)c.make(c.find(a.moves[k]));
 return Noten.classify({c,uci:a.moves[i],before:evals[i],after:evals[i+1],prev,book:i<20&&bookSet().has(a.moves.slice(0,i+1).join(" "))});
}
/* Stockfish rechnet; nur falls es nicht startet, hilft die kleine eigene Engine */
let weak=false;
async function judge(moves,time){
 const c=new Chess();for(const u of moves)c.make(c.find(u));
 const end=c.status();
 if(end)return {score:end.why==="Schachmatt"?-c.turn*MATE:0,best:null,second:null,over:true};
 if(!weak){try{return await Stockfish.evaluate(moves,c.turn,time)}catch(e){weak=true;Stockfish.stop()}}
 return ask({type:"eval",start:START,moves,time});
}
function openAnalysis(data){
 leave();if(!data)return menu();
 const a={white:data.white,black:data.black,moves:[...data.moves]},me=G={analysis:true};
 const evals=new Map,classes=new Map,key=i=>a.moves.slice(0,i).join(" "),st={sel:null};
 let pos=0,flip=data.flip??false,running=false,round=0;
 document.body.classList.add("playing");
 view.innerHTML=`<div class="g-top"><button class="back" data-menu>← Menü</button><select data-power aria-label="Rechenzeit"><option value="schnell">⚡ Schnell</option><option value="normal">⚖ Normal</option><option value="tief">🔬 Gründlich</option></select><button class="back" data-flip aria-label="Brett drehen">⇅</button><button class="back" data-look aria-label="Einstellungen">⚙</button></div>
  <div class="who" data-side="top"></div><div class="ana"><div class="evalbar"><i></i><b></b></div><div class="boardbox"><div></div></div></div><div class="who" data-side="bottom"></div>
  <p class="verdict"></p><div class="nav"><button class="back" data-go="start">⏮</button><button class="back" data-go="-1">◀</button><button class="back" data-go="1">▶</button><button class="back" data-go="end">⏭</button></div>
  <p class="movelist"></p><div class="progress"></div><div class="summary"></div><p class="hint"><span class="engine-note">Stockfish wird geladen …</span> Die Noten können von chess.com abweichen. Du kannst auf dem Brett auch andere Züge ausprobieren. <a href="stockfish-LIZENZ.txt">Lizenz</a></p>`;
 const box=$(".boardbox"),boardEl=box.firstElementChild;
 $("select").value=prefs.power;
 let chess=new Chess();
 const setPos=i=>{pos=Math.max(0,Math.min(a.moves.length,i));chess=new Chess();for(let k=0;k<pos;k++)chess.make(chess.find(a.moves[k]));st.sel=null;box.querySelector(".promo")?.remove();paint();run()};
 const draw=makeBoard(boardEl,s=>picker(box,chess,st,paint,m=>{ /* neuer Zug ab hier */
  const uci=chess.uci(m);if(a.moves[pos]!==uci){a.moves=a.moves.slice(0,pos).concat(uci);classes.clear()}
  click(!!m.cap);setPos(pos+1)})(s));
 function info(i){ /* Note für Zug i, sobald beide Stellungen bewertet sind */
  const k=key(i+1);if(classes.has(k))return classes.get(k);
  const before=evals.get(key(i)),after=evals.get(k);if(!before||!after)return null;
  const prev=i?info(i-1):null,r=classify(a,i,{[i]:before,[i+1]:after},prev);if(!i||prev)classes.set(k,r);return r; /* erst merken, wenn der Zug davor bewertet ist */
 }
 function paint(){
  const ev=evals.get(key(pos)),note=pos?info(pos-1):null,last=pos?new Chess():null;let lastMove=null;
  if(pos){for(let k=0;k<pos-1;k++)last.make(last.find(a.moves[k]));lastMove=last.find(a.moves[pos-1])}
  const bestMove=ev&&ev.best?chess.find(ev.best):null;
  draw(chess,{flip,selected:st.sel,targets:targets(chess,st.sel),last:lastMove,best:bestMove,badge:note&&lastMove?{s:lastMove.to,c:note.cls}:null});
  for(const el of view.querySelectorAll(".who")){const color=(el.dataset.side==="bottom")!==flip?1:-1;el.innerHTML=`<span>${color>0?"♔":"♚"}</span><div><b>${esc(color>0?a.white:a.black)}</b></div>`}
  /* Balken */
  const bar=$(".evalbar"),fill=bar.firstElementChild,label=bar.lastElementChild;
  if(ev){const v=ev.score,mate=Math.abs(v)>MATE-500,pct=mate?(v>0?100:0):Math.max(4,Math.min(96,winPct(v)));
   fill.style.height=pct+"%";const end=ev.over?chess.status():null;
   label.textContent=end?end.result:mate?"M"+Math.ceil((MATE-Math.abs(v))/2):Math.abs(v/100).toFixed(1);
   const whiteAhead=v>=0;label.className=(whiteAhead!==flip?"low":"high")+(whiteAhead?" onw":" onb")}
  bar.classList.toggle("flip",flip);
  $(".verdict").innerHTML=note?`<i class="badge c-${note.cls}">${CLASS[note.cls][0]}</i> <b>${note.san}</b> ist ${({forced:"erzwungen",book:"Theorie",miss:"eine verpasste Chance",mistake:"ein Fehler",blunder:"ein grober Fehler",inaccuracy:"ungenau",best:"der beste Zug"})[note.cls]||CLASS[note.cls][1].toLowerCase()}${["best","brilliant","great","book","forced"].includes(note.cls)?"":(note.lost?`. Dein Material hängt: <b>${note.lost}</b>`:"")+bestText(pos-1)}`:pos?"Wird berechnet …":"Ausgangsstellung";
  let c=new Chess(),list="";
  a.moves.forEach((u,i)=>{const m=c.find(u),san=c.san(m),n=info(i);list+=`${i%2?"":`<small>${i/2+1}.</small> `}<button data-ply="${i+1}" class="${i+1===pos?"on":""}">${san}${n?`<i class="badge c-${n.cls}">${CLASS[n.cls][0]}</i>`:""}</button>`;c.make(m)});
  $(".movelist").innerHTML=list;
  const on=$(".movelist .on");if(on){const l=$(".movelist");l.scrollTop=on.offsetTop-l.offsetTop-30}
  summary();
 }
 function bestText(i){const ev=evals.get(key(i));if(!ev||!ev.best)return "";const c=new Chess();for(let k=0;k<i;k++)c.make(c.find(a.moves[k]));const m=c.find(ev.best);return m?`. Besser war <b>${c.san(m)}</b>.`:""}
 function summary(){
  const done=[...Array(a.moves.length+1).keys()].filter(i=>evals.has(key(i))).length,total=a.moves.length+1;
  $(".progress").innerHTML=done<total?`<div class="bar"><i style="width:${done/total*100}%"></i></div><small>Analysiere … ${done} / ${total}</small>`:"";
  const all=a.moves.map((_,i)=>info(i));
  if(!a.moves.length||all.some(x=>!x)){$(".summary").innerHTML="";return}
  const side=k=>all.filter((_,i)=>i%2===k),acc=k=>{const l=side(k);return l.length?(l.reduce((s,x)=>s+x.acc,0)/l.length).toFixed(1):"–"};
  $(".summary").innerHTML=`<div class="card2"><table><tr><th></th><th>${esc(a.white)}</th><th>${esc(a.black)}</th></tr><tr class="acc"><td>Genauigkeit</td><td>${acc(0)}</td><td>${acc(1)}</td></tr>${Object.entries(CLASS).map(([k,[sym,n]])=>`<tr><td><i class="badge c-${k}">${sym}</i> ${n}</td><td>${side(0).filter(x=>x.cls===k).length}</td><td>${side(1).filter(x=>x.cls===k).length}</td></tr>`).join("")}</table></div>`;
 }
 async function run(){ /* bewertet Stellung für Stellung, die angezeigte zuerst */
  if(running)return;running=true;const my=round;
  while(G===me&&my===round){
   let i=evals.has(key(pos))?[...Array(a.moves.length+1).keys()].find(i=>!evals.has(key(i))):pos;
   if(i===undefined)break;
   const k=key(i),time={schnell:200,normal:600,tief:2000}[prefs.power]||600;
   const r=await judge(a.moves.slice(0,i),time);
   if(G!==me||my!==round)return;evals.set(k,r);paint();
   const note=$(".engine-note");if(note)note.textContent=weak?"Stockfish konnte nicht geladen werden, die einfache Engine rechnet. Lade die Seite neu.":"Bewertet mit Stockfish 10, Tiefe "+(r.depth||"–")+".";
  }
  if(my===round)running=false;
 }
 view.onchange=e=>{if(e.target.matches("[data-power]")){prefs.power=e.target.value;keepPrefs();stopEngine();Stockfish.stop();round++;running=false;evals.clear();classes.clear();paint();run()}};
 view.onclick=e=>{const b=e.target.closest("button");if(!b||boardEl.contains(b))return;const d=b.dataset;
  if(b.hasAttribute("data-menu"))menu();
  else if(b.hasAttribute("data-flip")){flip=!flip;paint();spin(boardEl)}
  else if(b.hasAttribute("data-look"))Einstellungen.open(paint);
  else if(d.go)setPos(d.go==="start"?0:d.go==="end"?a.moves.length:pos+ +d.go);
  else if(d.ply)setPos(+d.ply);
 };
 setPos(0);
}
addEventListener("keydown",e=>{if(e.key!=="ArrowLeft"&&e.key!=="ArrowRight")return;view.querySelector(`[data-go="${e.key==="ArrowLeft"?-1:1}"]`)?.click()});
document.addEventListener("lernname",e=>{prefs.name=prefs.spielname||e.detail;keepPrefs();if(!document.body.classList.contains("playing"))menu()});
menu();
