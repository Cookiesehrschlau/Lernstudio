"use strict";
/* Maskottchen, Tagesziel, XP-Anzeige und Töne. Braucht profil.js. */
(function(){
const ZIEL=50,$=id=>document.getElementById(id);
let mute=false;try{mute=localStorage.getItem("lernstudio-ton")==="aus"}catch(e){}
let ctx;
function sound(ok){if(mute)return;try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();ctx.resume();(ok?[660,880]:[240,180]).forEach((f,i)=>{const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.11;o.type=ok?"sine":"triangle";o.frequency.value=f;g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.18);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+.2)})}catch(e){}}

function goalHTML(){const p=Profil.get(),x=p.today,done=x>=ZIEL;
 const say=done?"Tagesziel geschafft! Du bist spitze!":x?`Weiter so! Nur noch ${ZIEL-x} XP.`:p.streak?`${p.streak} ${p.streak===1?"Tag":"Tage"} in Folge. Halte dein Feuer am Brennen!`:"Hallo! Lust auf eine kurze Runde?";
 return `<span class="fox" aria-hidden="true">${done?"🥳":"🦊"}</span><div><p>${say}</p><div class="g-bar"><i style="width:${Math.min(100,x/ZIEL*100)}%"></i></div><small>Tagesziel ${Math.min(x,ZIEL)} / ${ZIEL} XP · ⚡ ${p.xp} XP gesamt</small></div>`}
function paint(){const g=document.querySelector(".goal");if(g){const h=goalHTML();if(g.dataset.h!==h){g.dataset.h=h;g.innerHTML=h}}}
function place(){
 const home=$("home"),view=$("view");let after=null;
 if(home)after=home.querySelector(".hero");
 else if(view&&view.querySelector('.hero [data-act="choose"]'))after=view.querySelector(".hero");
 if(after&&!document.querySelector(".goal")){const d=document.createElement("div");d.className="goal";after.after(d)}
 paint();
}
const target=$("view")||$("home");
if(target)new MutationObserver(place).observe(target,{childList:true,subtree:!$("view"),attributes:!$("view"),attributeFilter:$("view")?undefined:["class"]});
place();

document.addEventListener("xp",e=>{const d=document.createElement("div");d.className="xp-pop";d.textContent=`+${e.detail} XP`;document.body.appendChild(d);setTimeout(()=>d.remove(),1200);paint()});
/* Töne bei richtig / falsch */
document.addEventListener("click",e=>{
 if(e.target.closest("#view .opts .opt")){const m=$("msg");sound(m?m.textContent.startsWith("✓"):!document.querySelector("#view .opt.no"))}
 else if(e.target.closest("#rightBtn"))sound(true);else if(e.target.closest("#wrongBtn"))sound(false);
});
const fb=$("learningFeedback");
if(fb)new MutationObserver(()=>{const f=fb.querySelector(".feedback");if(f)sound(f.classList.contains("good"))}).observe(fb,{childList:true});
/* Schalter in den Einstellungen */
const panel=$("settingsPanel")||$("panel");
if(panel){const b=document.createElement("button");b.type="button";b.className="btn secondary alt";b.style.cssText="width:100%;margin-top:12px";const label=()=>b.textContent=mute?"🔇 Töne aus":"🔊 Töne an";
 b.onclick=()=>{mute=!mute;try{localStorage.setItem("lernstudio-ton",mute?"aus":"an")}catch(e){}label();sound(true)};label();panel.appendChild(b)
 const v=window.LERNSTUDIO_VERSION;if(v){const p=document.createElement("p");p.className="app-version";p.textContent=`Version v${v.v} · geändert am ${v.datum}`;panel.appendChild(p)}}
})();

/* Version unten in den Einstellungen. Bei jeder Änderung an der App hier hochzählen. */
(function(){
const VERSION="v1.0",STAND="22.12.2026, 21:40 Uhr";
const panel=document.getElementById("settingsPanel")||document.getElementById("panel");
if(!panel)return;
const v=document.createElement("p");
v.id="appVersion";v.style.cssText="margin:14px 0 0;text-align:center;font-size:11px;line-height:1.5;color:var(--muted)";
v.innerHTML=`Lernstudio <b>${VERSION}</b><br>Stand: ${STAND}`;
panel.appendChild(v);
})();
