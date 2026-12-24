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
function sprich(text,{knopf=null,langsam=false}={}){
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
const nichtHoeren=an=>{try{an?localStorage.setItem(PAUSE,Date.now()+15*60000):localStorage.removeItem(PAUSE)}catch(e){}if(an&&synth)synth.cancel()};
const BOX='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 18h7l11-9a2.500 2.500 0 0 1 4 2v26a2.500 2.500 0 0 1-4 2l-11-9H8a3 3 0 0 1-3-3v-6a3 3 0 0 1 3-3Z" fill="#fff"/><g fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"><path class="w1" d="M35 18q4 6 0 12"/><path class="w2" d="M39.500 12q9 12 0 24"/></g></svg>';
const knopf=(klein=false)=>`<button type="button" class="hoer${klein?" klein":""}" data-say aria-label="Anhören">${BOX}</button>`;
window.Ton={sprich,knopf,kannHoeren,nichtHoeren};
})();
