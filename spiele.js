"use strict";
/* Spiele: Wordle mit den Englisch-Vokabeln und auf Deutsch */
(async()=>{
const view=document.getElementById("view");
const DE=`APFEL ABEND ADLER AMPEL ANGEL ANKER BAUCH BAUER BEERE BERGE BESEN BIENE BIRNE BLATT BLUME BODEN BOHNE BRIEF BRUST BUCHE BURG DACHS DECKE DOSEN EICHE EIMER ENGEL ERBSE ESSEN EULEN FADEN FARBE FEDER FEIER FELSEN FERSE FEUER FISCH FLUSS FRAGE FROST FUCHS GABEL GEIGE GLANZ GRUPPE GURKE HAFEN HAFER HAGEL HALLE HAND HASEN HAUPT HEFTE HONIG HOSEN HUNDE IGEL INSEL JACKE JUNGE KABEL KAMEL KANNE KARTE KATZE KEKSE KERZE KETTE KIRCHE KISTE KLEID KNOPF KOCHEN KOPF KRAFT KRANZ KREIS KRONE KUGEL LACHS LAMPE LAUCH LEBEN LEDER LEHRE LEITER LICHT LIEBE LINDE LIPPE LOCKE LUCHS MAGEN MAUER MEISE MILCH MITTE MONAT MOTTE MUSIK NACHT NADEL NAGEL NAMEN NEBEL NUDEL OCHSE ONKEL ORGEL OSTEN PALME PAKET PERLE PFAHL PFERD PILOT PINSEL PIZZA PLATZ POKAL PUNKT PUPPE QUARK RABEN RADIO RASEN RAUCH REGEN REGAL REISE RIESE RINDE ROBBE ROSEN SACHE SAFT SALAT SATZ SCHAF SEGEL SEIFE SEITE SESSEL SOCKE SOFA SONNE SPIEL STADT STEIN STERN STIFT STUHL STURM SUPPE TAFEL TANNE TANTE TASSE TASTE TEICH TIGER TISCH TITEL TORTE TRAUM TREUE TRUHE TULPE TURM UFER VASEN VATER VOGEL WAGEN WALD WANGE WANNE WELLE WELT WIESE WOCHE WOLKE WOLLE WURM WURST ZAHL ZANGE ZEBRA ZELT ZIEGE ZUCKER ZUNGE ZWEIG ÄPFEL BÄCKER BÄUME BÜHNE KÄFER KÄFIG KÖNIG LÖFFEL LÖWEN MÖHRE MÖWEN MÜNZE TÜTEN VÖGEL HÜTTE BÜRSTE DÜNEN`.split(/\s+/).filter(w=>/^[A-ZÄÖÜ]{5}$/.test(w));
let EN=[];
try{const v=await (await fetch("vocab.json")).json(),seen=new Set;
 EN=v.filter(x=>/^[a-z]{4,7}$/.test(x.en)&&x.de&&!seen.has(x.en)&&seen.add(x.en)).map(x=>({w:x.en.toUpperCase(),de:x.de,page:x.page}))}catch(e){}
const get=()=>{try{return JSON.parse(localStorage.getItem("lernstudio-wordle"))||{}}catch(e){return {}}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let G=null;
function menu(){
 G=null;document.body.classList.remove("wordle");const s=get();
 view.innerHTML=`<h2>🎮 Spiele</h2>
 ${[["en","","Vokabel-Wordle","Errate englische Wörter aus deinem Buch"],["de","","Deutsches Wordle","Fünf Buchstaben, einfach zum Spaß"]].map(([k,i,n,d])=>`<button type="button" class="spiel-karte card2" data-start="${k}" ${k==="en"&&!EN.length?"disabled":""}><span>${i}</span><div><b>${n}</b><small>${d}</small><em>🏆 ${(s[k]||{}).won||0} gewonnen · 🔥 ${(s[k]||{}).serie||0} in Folge</em></div></button>`).join("")}<button type="button" class="spiel-karte card2" data-block><span>${Block.ICON}</span><div><b>Blocksturm</b><small>Teile legen, Reihen sprengen, Combos sammeln</small><em>🏆 Rekord: ${Block.rekord()}</em></div></button><button type="button" class="spiel-karte card2" data-breakout><span>🧱</span><div><b>Breakout</b><small>Steine abräumen, einfach zum Zocken</small><em>Versuche gibt es für Juwelen</em></div></button><button type="button" class="spiel-karte card2" data-flug><span>🚀</span><div><b>Sternenflug</b><small>Mit der Rakete durch die Laser-Tore</small><em>🏆 Rekord: ${Flug.rekord()}</em></div></button><button type="button" class="spiel-karte card2" data-tictac><span>❌</span><div><b>Tic-Tac-Toe</b><small>Gegen den Computer: leicht, mittel, unmöglich</small><em>Versuche: ${Wallet.anzahl()} (für alle vier Spiele)</em></div></button>`;
 view.onclick=klick;
}
function start(mode){
 const pool=mode==="en"?EN:DE.map(w=>({w})),last=G&&G.word.w;let word;
 do word=pool[Math.floor(Math.random()*pool.length)];while(pool.length>1&&word.w===last);
 G={mode,word,rows:[],now:"",done:false,hint:false,busy:false};
 document.body.classList.add("wordle");scrollTo(0,0);
 draw();
}
/* grün: richtig, gelb: im Wort aber woanders; doppelte Buchstaben zählen nur so oft wie im Wort */
function score(guess,word){
 const out=Array(guess.length).fill("aus"),left={};
 [...word].forEach((c,i)=>{if(guess[i]===c)out[i]="ja";else left[c]=(left[c]||0)+1});
 [...guess].forEach((c,i)=>{if(out[i]!=="ja"&&left[c]){out[i]="halb";left[c]--}});
 return out;
}
function draw(flip){
 const n=G.word.w.length,keys={},rank={aus:1,halb:2,ja:3};
 for(const g of G.rows)score(g,G.word.w).forEach((s,i)=>{if(!keys[g[i]]||rank[s]>rank[keys[g[i]]])keys[g[i]]=s});
 let grid="";
 for(let r=0;r<6;r++){
  const g=G.rows[r],text=g||(r===G.rows.length?G.now:""),sc=g?score(g,G.word.w):[];
  grid+=`<div class="w-row" style="--n:${n}">${Array.from({length:n},(_,i)=>`<b class="${sc[i]||(text[i]?"voll":"")}${flip&&r===G.rows.length-1?" dreh":""}" style="animation-delay:${i*.12}s">${text[i]||""}</b>`).join("")}</div>`;
 }
 const kb=["QWERTZUIOP"+(G.mode==="de"?"Ü":""),"ASDFGHJKL"+(G.mode==="de"?"ÖÄ":""),"⏎YXCVBNM⌫"].map(row=>`<div>${[...row].map(k=>`<button type="button" data-key="${k}" class="${keys[k]||""}${k==="⏎"||k==="⌫"?" breit":""}" aria-label="${k==="⏎"?"Eingabe":k==="⌫"?"Löschen":k}">${k}</button>`).join("")}</div>`).join("");
 const won=G.done&&G.rows[G.rows.length-1]===G.word.w;
 view.innerHTML=`<div class="w-kopf"><button type="button" class="back" data-menu>← Spiele</button><b>${G.mode==="en"?"Vokabel-Wordle":"Deutsches Wordle"} · ${n} Buchstaben</b>${G.mode==="en"?'<button type="button" class="back" data-hint aria-label="Tipp">💡</button>':"<span></span>"}</div>
  ${G.hint&&!G.done?`<p class="w-tipp">Deutsch: <b>${esc(G.word.de)}</b></p>`:""}
  <div class="w-feld">${grid}</div>
  ${G.done?`<div class="t-fb ${won?"good":"bad"}"><b>${won?"Richtig! 🎉":"Das Wort war "+G.word.w}</b>${G.mode==="en"?`<p>${G.word.w.toLowerCase()} = ${esc(G.word.de)} · Seite ${esc(G.word.page)}</p>`:""}<button type="button" class="btn" data-start="${G.mode}">Nächstes Wort</button></div>`:`<div class="w-tasten">${kb}</div>`}`;
}
function end(won){
 G.done=true;
 const s=get(),m=s[G.mode]||{won:0,serie:0};
 if(won){m.won++;m.serie++;Wallet.addGems(G.hint?2:5);Profil.add(G.hint?5:10);window.DuoSound?.good?.()}else m.serie=0;
 s[G.mode]=m;try{localStorage.setItem("lernstudio-wordle",JSON.stringify(s))}catch(e){}
}
function key(k){
 if(!G||G.done||G.busy)return;
 const n=G.word.w.length;
 if(k==="⌫")G.now=G.now.slice(0,-1);
 else if(k==="⏎"){
  if(G.now.length<n){const row=view.querySelectorAll(".w-row")[G.rows.length];row.classList.remove("wackel");void row.offsetWidth;row.classList.add("wackel");return}
  const g=G.now,game=G;G.rows.push(g);G.now="";G.busy=true;draw(true);
  setTimeout(()=>{if(G!==game)return;G.busy=false;if(g===G.word.w||G.rows.length===6){end(g===G.word.w);draw()}},n*120+350);return;
 }else if(G.now.length<n)G.now+=k;
 draw();
}
function klick(e){const b=e.target.closest("button");if(!b)return;const d=b.dataset;
 if(d.key)key(d.key);else if(d.start)start(d.start);else if(b.hasAttribute("data-menu"))menu();else if(b.hasAttribute("data-hint")){G.hint=true;draw()}
 else if(b.hasAttribute("data-block"))Block.open(view,menu);else if(b.hasAttribute("data-breakout"))Breakout.open(view,menu);else if(b.hasAttribute("data-flug"))Flug.open(view,menu);else if(b.hasAttribute("data-tictac"))TicTac.open(view,menu)}
addEventListener("keydown",e=>{
 if(document.querySelector(".look-over")||e.ctrlKey||e.metaKey||e.altKey||e.target.matches("input"))return;
 const k=e.key==="Enter"?"⏎":e.key==="Backspace"?"⌫":e.key.toUpperCase();
 if(k==="⏎"||k==="⌫"||/^[A-Z]$/.test(k)||G&&G.mode==="de"&&/^[ÄÖÜ]$/.test(k)){if(G&&!G.done)e.preventDefault();key(k)}
});
menu();
})();
