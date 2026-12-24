"use strict";
/* Vorlesen und Töne. Auf dem iPhone auch dann, wenn der Stummschalter an ist. */
(function(){
/* „playback“: wie bei einem Video, also hörbar über den Lautsprecher (Safari ab 16.4) */
try{if(navigator.audioSession)navigator.audioSession.type="playback"}catch(e){}
const synth=window.speechSynthesis;
let voices=[],laufend=null;
const lade=()=>{try{voices=synth.getVoices()}catch(e){}};
if(synth){lade();synth.addEventListener&&synth.addEventListener("voiceschanged",lade)}
function stimme(){
 const en=voices.filter(v=>/^en[-_]/i.test(v.lang));
 const gern=["Daniel","Serena","Kate","Arthur","Martha","Google UK English","Samantha"];
 for(const n of gern){const v=en.find(v=>v.name.startsWith(n));if(v)return v}
 return en.find(v=>/GB/i.test(v.lang)&&v.localService)||en.find(v=>v.default)||null;
}
/* Abkürzungen aus dem Buch ausschreiben, Lautschrift und Klammern nicht vorlesen */
const rein=t=>String(t).replace(/\([^)]*\)|\[[^\]]*\]/g," ").replace(/\bsb\b\.?/g,"somebody").replace(/\bsth\b\.?/g,"something").replace(/[=→/]/g,", ").replace(/\s+/g," ").trim();
function hinweis(text){
 document.querySelector(".ton-hinweis")?.remove();
 const d=document.createElement("div");d.className="ton-hinweis";d.setAttribute("role","status");d.textContent=text;document.body.appendChild(d);setTimeout(()=>d.remove(),5000);
}
const malen=(knopf,an)=>knopf&&knopf.classList.toggle("spricht",an);
/* Fertige Tondateien: die spielt das iPhone auch im Stumm-Modus, die Gerätestimme dagegen nicht */
const spieler=new Audio();let nummer=0;
function schluessel(t){let h=2166136261;for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619)>>>0;return h.toString(16).padStart(8,"0")}
const geraet=()=>{try{return localStorage.getItem("lernstudio-stimme")==="geraet"}catch(e){return false}};
function sprich(text,o={}){
 if(geraet())return vorlesen(text,o);
 const {knopf=null,langsam=false}=o,meins=++nummer,aus=()=>malen(knopf,false);
 try{synth&&synth.cancel()}catch(e){}
 spieler.onplaying=()=>malen(knopf,true);spieler.onended=spieler.onpause=aus;
 /* Datei fehlt oder kein Netz: dann eben die Gerätestimme */
 const ersatz=()=>{if(meins!==nummer)return;nummer++;aus();vorlesen(text,o)};
 spieler.onerror=ersatz;
 spieler.src=`ton/${schluessel(rein(text))}.mp3`;
 spieler.defaultPlaybackRate=spieler.playbackRate=langsam?.7:1;
 const p=spieler.play();
 p&&p.catch(e=>{if(e.name==="NotAllowedError"){if(meins===nummer)hinweis("Tippe auf den Lautsprecher zum Anhören.")}else if(e.name!=="AbortError")ersatz()});
}
function vorlesen(text,{knopf=null,langsam=false}={}){
 if(!synth||!window.SpeechSynthesisUtterance)return hinweis("Dieser Browser kann nicht vorlesen.");
 const u=new SpeechSynthesisUtterance(rein(text)),v=stimme();
 u.lang=v?v.lang:"en-GB";if(v)u.voice=v;u.rate=langsam?.55:.9;u.volume=1;
 let los=false;
 u.onstart=()=>{los=true;malen(knopf,true)};
 u.onend=()=>{los=true;malen(knopf,false)};
 u.onerror=e=>{malen(knopf,false);if(!["canceled","interrupted"].includes(e.error)){los=true;hinweis("Vorlesen hat nicht geklappt. Bitte nochmal antippen.")}else los=true};
 laufend=u; /* festhalten, sonst verschluckt Safari das Ende */
 if(synth.speaking||synth.pending)synth.cancel();
 synth.resume();synth.speak(u);
 setTimeout(()=>{if(laufend===u&&!los&&knopf)hinweis("Kein Ton? Lautstärke hochdrehen und nochmal antippen.")},2500);
}
const PAUSE="lernstudio-nicht-hoeren";
const kannHoeren=()=>{try{return !(+localStorage.getItem(PAUSE)>Date.now())}catch(e){return true}};
const nichtHoeren=an=>{try{an?localStorage.setItem(PAUSE,Date.now()+15*60000):localStorage.removeItem(PAUSE)}catch(e){}if(an){spieler.pause();synth&&synth.cancel()}};
const BOX='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 18h7l11-9a2.500 2.500 0 0 1 4 2v26a2.500 2.500 0 0 1-4 2l-11-9H8a3 3 0 0 1-3-3v-6a3 3 0 0 1 3-3Z" fill="#fff"/><g fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"><path class="w1" d="M35 18q4 6 0 12"/><path class="w2" d="M39.500 12q9 12 0 24"/></g></svg>';
const knopf=(klein=false)=>`<button type="button" class="hoer${klein?" klein":""}" data-say aria-label="Anhören">${BOX}</button>`;
window.Ton={sprich,knopf,kannHoeren,nichtHoeren};
})();
