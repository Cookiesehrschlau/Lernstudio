"use strict";
/* Partien eines Chess.com-Spielers über die öffentliche Schnittstelle laden (nur lesen, ohne Anmeldung) */
(function(){
const API="https://api.chess.com/pub/player/";
let user="",archives=[],games=[],busy=false,message="";
try{user=localStorage.getItem("lernstudio-chesscom")||""}catch(e){}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const KIND={bullet:"⚡ Bullet",blitz:"🔥 Blitz",rapid:"⏱️ Rapid",daily:"📅 Daily"};
const DRAW=["agreed","repetition","stalemate","insufficient","50move","timevsinsufficient"];
async function json(url){
 const r=await fetch(url,{cache:"no-cache"});
 if(r.status===404||r.status===410)throw new Error("Diesen Spieler gibt es bei Chess.com nicht.");
 if(r.status===429)throw new Error("Chess.com bremst gerade. Versuch es gleich nochmal.");
 if(!r.ok)throw new Error("Chess.com antwortet nicht richtig ("+r.status+").");
 return r.json();
}
/* lädt den nächstälteren Monat mit normalen Partien */
async function older(){
 while(archives.length){
  const data=await json(archives[archives.length-1]);archives.pop();
  const fresh=(data.games||[]).filter(g=>g.rules==="chess"&&g.pgn&&!/\[SetUp /.test(g.pgn)).sort((a,b)=>b.end_time-a.end_time);
  if(fresh.length){games=games.concat(fresh);return}
 }
}
const list=()=>games.map((g,i)=>{
 const white=g.white.username.toLowerCase()===user.toLowerCase(),me=white?g.white:g.black,other=white?g.black:g.white;
 const result=me.result==="win"?["Sieg","win"]:DRAW.includes(me.result)?["Remis","draw"]:["Niederlage","loss"];
 return `<button type="button" class="cc-game" data-cc="${i}"><span class="cc-res ${result[1]}">${result[0]}</span><div><b>${white?"♔":"♚"} gegen ${esc(other.username)} (${+other.rating||"?"})</b><small>${KIND[g.time_class]||esc(g.time_class)} · ${new Date(g.end_time*1000).toLocaleDateString("de-DE")} · eigene Wertung ${+me.rating||"?"}</small></div></button>`}).join("");
const html=()=>`<h3>♟️ Partien von Chess.com</h3><form class="cc-form"><input maxlength="30" value="${esc(user)}" placeholder="Benutzername auf Chess.com" autocapitalize="off" autocorrect="off" spellcheck="false"><button class="btn">Laden</button></form>
 <p class="t-msg">${esc(message)}</p>${busy?"<p>Lädt …</p>":""}<div class="cc-list">${list()}</div>${!busy&&games.length&&archives.length?'<button type="button" class="back cc-more" data-more>Ältere Partien laden</button>':""}`;
/* box: leeres Element im Analyse-Reiter; open(partie) startet die Analyse */
window.ChessCom={mount(box,open){
 const paint=()=>{const b=document.querySelector("[data-chesscom]");if(b)b.innerHTML=html()};
 async function run(job){
  if(busy)return;busy=true;message="";paint();
  try{await job();if(!games.length)message="Keine normalen Schachpartien gefunden."}
  catch(e){message=e instanceof TypeError?"Keine Verbindung zu Chess.com. Prüfe dein Internet.":e.message}
  busy=false;paint();
 }
 box.onsubmit=e=>{e.preventDefault();const name=box.querySelector("input").value.trim();
  if(!/^[A-Za-z0-9_-]{2,30}$/.test(name)){message="Bitte gib einen Benutzernamen ohne Leerzeichen ein.";return paint()}
  run(async()=>{user=name;games=[];archives=[];try{localStorage.setItem("lernstudio-chesscom",name)}catch(e){}
   archives=(await json(API+encodeURIComponent(name.toLowerCase())+"/games/archives")).archives||[];await older()})};
 box.onclick=e=>{const b=e.target.closest("button");if(!b)return;
  if(b.hasAttribute("data-more"))run(older);
  else if(b.dataset.cc!==undefined){
   const g=games[+b.dataset.cc],parsed=ChessUtil.parseMoves(g.pgn);
   if(!parsed.moves.length||parsed.error){message="Diese Partie kann ich nicht lesen.";return paint()}
   open({white:g.white.username,black:g.black.username,moves:parsed.moves,flip:g.black.username.toLowerCase()===user.toLowerCase()});
  }};
 paint();
}};
})();
