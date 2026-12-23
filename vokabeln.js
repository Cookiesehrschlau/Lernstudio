"use strict";
/* Gemeinsam für Trainingsraum und Lernpfad */
/* wie im Vokabeltrainer: richtig/falsch zählen und 6 Phasen weiterschieben */
function record(t,ok){
 if(!t.id)return;const state=load("gl1-state",{});state.progress=state.progress||{};
 const p=state.progress[t.id]||{right:0,wrong:0,last:null},heute=new Date().toLocaleDateString("sv-SE");
 p[ok?"right":"wrong"]++;p.last=new Date().toISOString();p.learned=!!(p.right>=2&&p.right>p.wrong);
 if(!ok){p.phase=1;p.due=heute}else if(!p.due||p.due<=heute){p.phase=Math.min(6,(p.phase||0)+1);const d=new Date();d.setDate(d.getDate()+[1,3,7,14,30,90][p.phase-1]);p.due=d.toLocaleDateString("sv-SE")}
 state.progress[t.id]=p;try{localStorage.setItem("gl1-state",JSON.stringify(state))}catch(e){}
}
const variants=en=>{const list=[en,...en.split("/")];for(const x of [...list])if(/^to /i.test(x.trim()))list.push(x.trim().slice(3));return list};
function others(value,key,pool){const s=new Set;for(const v of mix(pool)){if(v[key]!==value)s.add(v[key]);if(s.size===3)break}return [...s]}
