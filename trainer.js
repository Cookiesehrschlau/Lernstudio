"use strict";
/* Gemeinsame Übungs-Engine für Englisch und Mathe.
   Aufgabe: {q, a, o:[Antworten], alt?:[auch richtig], say?, hint?, tag?} */
(function(){
const R=n=>Math.floor(Math.random()*n);
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=R(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const norm=s=>String(s).toLowerCase().replace(/[’`´]/g,"'").replace(/[−–]/g,"-").replace(/\([^)]*\)/g," ").replace(/[.!?…]+/g," ").replace(/\s+/g," ").trim();
const bare=s=>String(s).toLowerCase().replace(/[−–]/g,"-").trim().replace(/\s*(cm²|mm²|dm²|m²|km²|cm|mm|dm|km|kg|mg|ha|min|ct|€|°c|°|[gmhdtas])$/,"").replace(/\s/g,"");
function right(task,val,plain){
 const list=[task.a,...(task.alt||[])];
 if(plain)return !!bare(val)&&list.some(a=>bare(a)===bare(val));
 return !!norm(val)&&list.some(a=>norm(a)===norm(val));
}
function speak(text){try{const u=new SpeechSynthesisUtterance(text);u.lang="en-GB";u.rate=.85;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
const beep=ok=>window.DuoSound&&window.DuoSound(ok);

/* opts: host, title, tasks:[...], mode, html (Aufgaben dürfen HTML sein), numbers, onAnswer(task,ok), onExit, onAgain */
function run(opts){
 const {host,title,tasks}=opts,safe=s=>opts.html?String(s):esc(s);
 const queue=tasks.map(t=>({t,mode:t.mode||opts.mode,repeat:false}));let done=0,good=0,streak=0;const wrong=[];
 const hearts=()=>opts.hearts&&window.Wallet?" ❤️"+Wallet.hearts():"";
 function modeFor(item){
  let m=item.mode;const t=item.t;
  if(m==="mix")m=["wahl","tippen","wf",...(opts.extra||[])][R(3+(opts.extra||[]).length)];
  if(m==="puzzle"&&!/^[A-Za-z' -]{3,14}$/.test(t.a))m="wahl";
  if(m==="tippen"&&opts.numbers&&!/^[−-]?\s?\d[\d. ]*(,\d+)?(\s?\S{1,3})?$/.test(t.a))m="wahl";
  if(m==="hoeren"&&!(t.say&&window.speechSynthesis))m="wahl";
  return m;
 }
 function next(){
  if(!queue.length)return end();
  if(opts.hearts&&window.Wallet&&!Wallet.hearts())return noHearts();
  const item=queue.shift(),t=item.t,mode=modeFor(item),total=done+queue.length+1;
  let q=safe(mode==="hoeren"?"Was hörst du?":t.q),body="",truth=false;
  if(mode==="info")q=`<small class="neu-wort">Neues Wort</small><br>${safe(t.a)}<br><span class="claim">${safe(t.q)}</span>`;
  if(mode==="paare"){q="Finde die Paare";const col=(i,say)=>mix(t.pairs.map((p,k)=>[p[i],k])).map(([w,k])=>`<button class="ans" data-side="${i}" data-k="${k}">${safe(w)}</button>`).join("");body=`<div class="paare"><div>${col(0)}</div><div>${col(1)}</div></div>`}
  if(mode==="bank"){q=`<small class="neu-wort">Bau die Übersetzung</small><br>${safe(t.q)}`;body=`<div class="word" aria-live="polite"></div><div class="letters">${mix([...t.a.split(/\s+/),...(t.extra||[])]).map((w,i)=>`<button class="ans" data-w="${i}" data-c="${esc(w)}">${esc(w)}</button>`).join("")}</div><div class="t-row"><button class="back" data-undo>⌫ Zurück</button><button class="btn" data-check>Prüfen</button></div>`}
  if(mode==="wahl"||mode==="hoeren")body=`<div class="opts">${(mode==="hoeren"?t.ho:t.o).map((o,i)=>`<button class="ans" data-i="${i}">${safe(o)}</button>`).join("")}</div>`;
  if(mode==="wf"){truth=Math.random()<.5;const claim=truth?t.a:mix(t.o.filter(o=>o!==t.a))[0];q+=`<br><span class="claim">→ ${safe(claim)}</span>`;body=`<div class="opts"><button class="ans" data-wf="1">✓ Stimmt</button><button class="ans" data-wf="0">✕ Falsch</button></div>`}
  if(mode==="tippen")body=`<form class="type" autocomplete="off"><input class="type-in" placeholder="Deine Antwort" autocapitalize="off" autocorrect="off" spellcheck="false" ${opts.numbers?'inputmode="text"':""}><button class="btn">Prüfen</button></form>`;
  if(mode==="puzzle"){let l=mix([...t.a]);if(l.join("")===t.a)l.reverse();body=`<div class="word" aria-live="polite"></div><div class="letters">${l.map((c,i)=>`<button class="ans" data-l="${i}" data-c="${esc(c)}">${c===" "?"␣":esc(c)}</button>`).join("")}</div><button class="back" data-undo>⌫ Zurück</button>`}
  host.innerHTML=`<div class="t-top"><button class="back" data-exit>✕</button><div class="bar"><i style="width:${done/total*100}%"></i></div><b>${streak>1?"🔥"+streak:""}${hearts()}</b></div>
  <p class="t-title">${esc(title)}${item.repeat?" · Wiederholung":""}</p>
  <div class="t-q">${mode==="hoeren"?'<button class="say" data-say aria-label="Nochmal anhören">🔊</button>':""}<div>${q}${mode==="info"&&t.say?'<br><button class="back" data-say>🔊 Anhören</button>':""}</div></div>${body}<div class="t-after">${mode==="info"?'<button class="btn" data-next>Weiter</button>':""}</div>`;
  window.scrollTo(0,0);
  let answered=false,word=[],pick=null,left=mode==="paare"?t.pairs.length:0,slip=false;
  const lose=()=>{if(opts.hearts&&window.Wallet){Wallet.loseHeart();host.querySelector(".t-top b").textContent=hearts()}};
  const finish=ok=>{
   if(answered)return;answered=true;done++;beep(ok);if(!ok&&mode!=="paare")lose();
   if(ok){good++;streak++;if(window.Profil)Profil.add(10)}else{streak=0;if(!item.repeat){wrong.push(t);if(mode!=="paare")queue.push({t,mode:item.mode,repeat:true})}}
   if(opts.onAnswer&&!item.repeat)opts.onAnswer(t,ok);
   host.querySelectorAll(".ans,.type-in,.type .btn,[data-undo],[data-check]").forEach(e=>e.disabled=true);
   const after=host.querySelector(".t-after");
   after.innerHTML=`<div class="t-fb ${ok?"good":"bad"}"><b>${ok?["Richtig!","Stark!","Super!","Genau!"][R(4)]:mode==="paare"?"Alle Paare gefunden!":"Richtig wäre: "+safe(t.a)}</b>${t.hint?`<p>${safe(t.hint)}</p>`:""}${mode==="hoeren"?`<p>${esc(t.say)}</p>`:""}<button class="btn">Weiter</button></div>`;
   const b=after.querySelector(".btn");b.onclick=next;b.focus({preventScroll:true});after.scrollIntoView({block:"nearest",behavior:"smooth"});
  };
  host.onclick=e=>{
   if(e.target.closest("[data-exit]"))return opts.onExit();
   if(e.target.closest("[data-say]"))return speak(t.say);
   if(e.target.closest("[data-next]")){done++;return next()}
   if(answered)return;
   const b=e.target.closest("button");if(!b)return;
   if(b.dataset.i!==undefined){const list=mode==="hoeren"?t.ho:t.o,val=mode==="hoeren"?t.hoa:t.a,ok=list[b.dataset.i]===val;b.classList.add(ok?"ok":"no");host.querySelectorAll("[data-i]").forEach(x=>{if(list[x.dataset.i]===val)x.classList.add("ok")});finish(ok)}
   if(b.dataset.side!==undefined){
    if(!pick||pick.dataset.side===b.dataset.side){if(pick)pick.classList.remove("sel");pick=b;b.classList.add("sel");return}
    const a=pick;pick=null;a.classList.remove("sel");
    if(a.dataset.k===b.dataset.k){[a,b].forEach(x=>{x.classList.add("ok");x.disabled=true});beep(true);if(!--left)finish(!slip)}
    else{slip=true;beep(false);lose();[a,b].forEach(x=>x.classList.add("no"));setTimeout(()=>[a,b].forEach(x=>x.classList.remove("no")),500);if(opts.hearts&&window.Wallet&&!Wallet.hearts())setTimeout(noHearts,600)}
   }
   const shown=()=>host.querySelector(".word").textContent=word.map(x=>x.dataset.c).join(mode==="bank"?" ":"");
   if(b.dataset.w!==undefined){word.push(b);b.disabled=true;shown()}
   if(b.hasAttribute("data-check")&&word.length)finish(norm(word.map(x=>x.dataset.c).join(" "))===norm(t.a));
   if(b.dataset.wf!==undefined){const ok=(b.dataset.wf==="1")===truth;b.classList.add(ok?"ok":"no");finish(ok)}
   if(b.dataset.l!==undefined){word.push(b);b.disabled=true;shown();if(word.length===t.a.length)finish(word.map(x=>x.dataset.c).join("")===t.a)}
   if(b.hasAttribute("data-undo")&&word.length){word.pop().disabled=false;shown()}
  };
  const form=host.querySelector(".type");
  if(form){form.onsubmit=e=>{e.preventDefault();const v=form.querySelector("input").value;if(!v.trim()||answered)return;finish(right(t,v,opts.numbers))};form.querySelector("input").focus({preventScroll:true})}
  if(mode==="hoeren")speak(t.say);
 }
 function noHearts(){
  host.innerHTML=`<div class="t-end"><div class="big">💔</div><h2>Keine Herzen mehr</h2><p>Alle 30 Minuten kommt eins zurück. Eine Übungsrunde im Trainingsraum gibt dir auch eins.</p><button class="btn" data-buy ${Wallet.get().gems<30?"disabled":""}>Auffüllen für 30 💎</button><a class="back" href="uebung.html">🏋️ Herz verdienen</a> <button class="back" data-exit>Beenden</button></div>`;
  host.onclick=e=>{if(e.target.closest("[data-buy]")&&Wallet.spend(30)){Wallet.gainHeart(5);next()}else if(e.target.closest("[data-exit]"))opts.onExit()};
 }
 function end(){
  const n=tasks.filter(t=>t.mode!=="info").length,first=n-wrong.length,pct=Math.round(first/n*100);
  if(window.Wallet&&!wrong.length&&n>=5)Wallet.event("perfekt");
  const reward=opts.onEnd?opts.onEnd({n,first,pct,wrong})||"":"";
  host.innerHTML=`<div class="t-end"><div class="big">${pct>=90?"🏆":pct>=60?"🎉":"💪"}</div><h2>${pct>=90?"Fantastisch!":pct>=60?"Gut gemacht!":"Dranbleiben lohnt sich!"}</h2><p>${first} von ${n} gleich beim ersten Mal richtig (${pct} %)</p>${reward}${wrong.length?`<div class="t-miss"><b>Das schaust du dir nochmal an:</b>${wrong.filter(t=>t.mode!=="paare").map(t=>`<p>${safe(t.q)} → <b>${safe(t.a)}</b></p>`).join("")}</div>`:""}<button class="btn" data-again>Nochmal üben</button><button class="back" data-exit>Fertig</button></div>`;
  window.scrollTo(0,0);
  host.onclick=e=>{if(e.target.closest("[data-again]"))opts.onAgain();else if(e.target.closest("[data-exit]"))opts.onExit()};
 }
 next();
}
window.Trainer={run,mix,right,speak};
})();
