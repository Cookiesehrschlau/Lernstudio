"use strict";
/* Stockfish 10 (GPL-3, siehe stockfish-LIZENZ.txt, Quelle: github.com/nmrugg/stockfish.js)
   läuft als Hintergrundprozess auf dem Gerät. Hier nur die Gesprächsführung (UCI). */
(function(){
const MATE=30000;
let worker=null,ready=null,job=null,failed=false;
function stop(){if(job){clearTimeout(job.guard);job=null}if(worker){worker.terminate();worker=null}ready=null}
function start(){
 if(ready)return ready;
 ready=new Promise((ok,no)=>{
  const giveUp=setTimeout(()=>no(new Error("Stockfish startet nicht")),12000);
  try{worker=new Worker("stockfish.js")}catch(e){clearTimeout(giveUp);return no(e)}
  worker.onerror=()=>{clearTimeout(giveUp);no(new Error("Stockfish konnte nicht geladen werden"));if(job){const j=job;job=null;clearTimeout(j.guard);j.no(new Error("Absturz"))}};
  worker.onmessage=e=>{
   const line=String(e.data);
   if(line==="uciok"){worker.postMessage("setoption name Hash value 32");worker.postMessage("setoption name MultiPV value 2");worker.postMessage("isready")}
   else if(line==="readyok"){clearTimeout(giveUp);ok()}
   else if(job)job.read(line);
  };
  worker.postMessage("uci");
 });
 return ready;
}
/* Ergebnis: Bewertung aus Sicht von Weiß, bester und zweitbester Zug */
async function evaluate(moves,turn,time){
 await start();
 return new Promise((ok,no)=>{
  const lines={};
  const value=(kind,n)=>turn*(kind==="cp"?n:n>0?MATE-(2*n-1):-(MATE+2*n));
  job={no,guard:setTimeout(()=>{job=null;no(new Error("Keine Antwort"))},time+15000),read(line){
   const info=line.match(/^info .*?depth (\d+) .*?multipv (\d+) score (cp|mate) (-?\d+)( lowerbound| upperbound)? .*? pv (\S+)/);
   if(info){if(!info[5])lines[info[2]]={depth:+info[1],score:value(info[3],+info[4]),move:info[6]};return}
   if(line.startsWith("bestmove")){
    clearTimeout(job.guard);job=null;
    const best=lines[1];if(!best)return no(new Error("Keine Bewertung"));
    ok({score:best.score,best:best.move,second:lines[2]?lines[2].score:null,depth:best.depth,over:false});
   }
  }};
  worker.postMessage("position startpos"+(moves.length?" moves "+moves.join(" "):""));
  worker.postMessage("go movetime "+time);
 });
}
/* Ein Zug zum Spielen: „skill“ 0–20 drosselt Stockfish, depth und time begrenzen das Rechnen */
async function move(moves,{skill=20,depth,time=1000}){
 await start();
 return new Promise((ok,no)=>{
  const normal=()=>{worker.postMessage("setoption name Skill Level value 20");worker.postMessage("setoption name MultiPV value 2")};
  job={no,guard:setTimeout(()=>{job=null;stop();no(new Error("Keine Antwort"))},time+15000),read(line){
   if(!line.startsWith("bestmove"))return;
   clearTimeout(job.guard);job=null;normal();ok(line.split(" ")[1]);
  }};
  worker.postMessage("setoption name MultiPV value 1");
  worker.postMessage("setoption name Skill Level value "+skill);
  worker.postMessage("position startpos"+(moves.length?" moves "+moves.join(" "):""));
  worker.postMessage("go "+(depth?"depth "+depth+" ":"")+"movetime "+time);
 });
}
window.Stockfish={evaluate,move,stop};
})();
