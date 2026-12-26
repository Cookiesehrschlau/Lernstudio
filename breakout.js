"use strict";
/* Breakout: reiner Spielspaß. Ein Versuch = ein Lauf; er endet, wenn die Bälle oder die Zeit weg sind. */
(function(){
const W=360,H=520,BALLS=3,ZEIT=120,PREIS=10,PAKET=[5,40];
const FARBEN=["#5ee08a","#f062b8","#ef4f4f","#f59e42","#4cc9f0","#b58cff"];
const KEY="lernstudio-breakout";
let view,back,raf=0,G=null;
const load=()=>{let s;try{s=JSON.parse(localStorage.getItem(KEY))}catch(e){}s=Object.assign({tries:1,day:"",best:0,level:1,paid:{}},s);
 /* jeden Tag ein Versuch gratis */
 if(s.day!==Wallet.day()){if(s.day&&!s.tries)s.tries=1;s.day=Wallet.day();s.paid={}}return s};
const save=s=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}};
const frei=()=>Wallet.cookie();
const ton=(f,d=.05)=>{try{if(localStorage.getItem("lernstudio-ton")==="aus")return;const a=G.audio,o=a.createOscillator(),g=a.createGain();o.type="square";o.frequency.value=f;g.gain.setValueAtTime(.05,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+d);o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+d)}catch(e){}};

function lobby(msg=""){
 stop();const s=load();save(s);const gems=Wallet.get().gems,n=frei()?"∞":s.tries;
 view.innerHTML=`<button type="button" class="back" data-zurueck>← Spiele</button>
 <div class="card2 bo-start"><div class="bo-bild" aria-hidden="true">${FARBEN.slice(0,4).map(c=>`<i style="background:${c}"></i>`.repeat(6)).join("")}<b></b></div>
 <h2>🧱 Breakout</h2><p>Ein Versuch: <b>${BALLS} Bälle</b> und <b>${ZEIT/60} Minuten</b> pro Level. Räumst du alles ab, geht es im nächsten Level weiter. Bälle oder Zeit weg? Dann ist der Versuch weg.</p>
 <div class="bo-zahlen"><div><b>${n}</b>Versuche</div><div><b>${s.best}</b>Rekord</div><div><b>${s.level}</b>bestes Level</div></div>
 ${msg?`<p class="t-msg">${msg}</p>`:""}
 <button type="button" class="btn" data-los ${s.tries||frei()?"":"disabled"}>${s.tries||frei()?"Spielen (1 Versuch)":"Keine Versuche"}</button></div>
 <div class="card2"><h3>💎 Versuche kaufen</h3><p>Du hast ${gems===Infinity?"∞":gems} Juwelen. Die Versuche gelten auch für Blocksturm, Sternenflug und Tic-Tac-Toe. Jeden Tag gibt es einen gratis, wenn du keinen mehr hast.</p>
 <div class="bo-kauf">${[[1,PREIS],PAKET].map(([k,p])=>`<button type="button" class="btn secondary" data-kauf="${k}" data-preis="${p}" ${gems<p?"disabled":""}>${k} Versuch${k>1?"e":""}<br>${p} 💎</button>`).join("")}</div>
 <small>Jedes erstmals am Tag geschaffte Level bringt 5 💎 zurück.</small></div>`;
}
function los(){
 const s=load();if(!frei()){if(!s.tries)return lobby();s.tries--}save(s);
 document.body.classList.add("breakout");scrollTo(0,0);
 view.innerHTML=`<div class="bo-top"><button type="button" class="back" data-ende aria-label="Beenden">✕</button><div><b class="bo-punkte">0</b><small>Punkte</small></div><div><b class="bo-zeit"></b><small>Zeit</small></div><div><b class="bo-level">1</b><small>Level</small></div><div class="bo-baelle"></div></div>
 <canvas aria-label="Breakout-Spielfeld: ziehen, um das Brett zu bewegen, tippen zum Start"></canvas>`;
 const c=view.querySelector("canvas"),breit=Math.min(view.clientWidth,480,(innerHeight-130)*W/H),dpr=Math.min(devicePixelRatio||1,3);
 c.style.width=breit+"px";c.style.height=breit*H/W+"px";c.width=breit*dpr;c.height=breit*H/W*dpr;
 const x=c.getContext("2d");x.scale(c.width/W,c.width/W);
 let audio;try{audio=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}
 G={x,c,audio,punkte:0,level:1,baelle:BALLS,pad:W/2,breite:74,combo:0,pillen:[],funken:[],keys:{},vorbei:false,pause:false,last:0};
 level();
 let von=null;
 c.onpointerdown=e=>{e.preventDefault();audio&&audio.resume();c.setPointerCapture(e.pointerId);von={x:e.clientX,pad:G.pad};if(G.pause){G.pause=false;return}G.kugeln.forEach(k=>{if(k.fest)abschuss(k)})};
 /* Wischen bewegt das Brett relativ, damit der Finger es nicht verdeckt */
 c.onpointermove=e=>{if(von&&!G.pause)G.pad=klemm(von.pad+(e.clientX-von.x)*W/c.clientWidth*1.35)};
 c.onpointerup=c.onpointercancel=()=>von=null;
 raf=requestAnimationFrame(tick);
}
const klemm=v=>Math.max(G.breite/2,Math.min(W-G.breite/2,v));
const neueKugel=()=>({x:G.pad,y:H-52,vx:0,vy:0,fest:true,feuer:0});
function abschuss(k){const a=-Math.PI/2+(Math.random()-.5)*.7,v=tempo();k.vx=Math.cos(a)*v;k.vy=Math.sin(a)*v;k.fest=false;ton(520)}
const tempo=()=>Math.min(430,250+G.level*18);
function level(){
 const n=G.level,cols=8,bw=(W-16)/cols,steine=[];
 for(let r=0;r<9;r++)for(let c=0;c<cols;c++){
  if(r===4)continue;
  if(n%3===2&&(r+c)%2&&r>4)continue;
  if(n%3===0&&(c===3||c===4)&&r<4)continue;
  const hart=n>1&&(r===0||n>3&&r===5)?2:1;
  steine.push({x:8+c*bw+1,y:34+r*17,w:bw-2,h:14,hart,f:FARBEN[(Math.floor(r/2)+n-1)%FARBEN.length]});
 }
 Object.assign(G,{steine,rest:ZEIT,pillen:[],breite:74,banner:{t:"Level "+n,bis:1.6}});
 G.kugeln=[neueKugel()];
}
function pille(s){
 if(Math.random()>.14)return;
 const art=[["B","#58cc02","Breites Brett"],["3","#1cb0f6","Drei Bälle"],["F","#ff9600","Feuerball"],["Z","#a06bff","+20 Sekunden"],["+","#ff4b4b","Extra-Ball"]];
 const r=Math.random(),i=r<.3?0:r<.55?1:r<.75?2:r<.92?3:4;
 G.pillen.push({x:s.x+s.w/2,y:s.y,art:art[i]});
}
function nimm([k,,name]){
 G.banner={t:name,bis:1};ton(880,.12);
 if(k==="B")G.breite=112;
 if(k==="Z")G.rest+=20;
 if(k==="+")G.baelle++;
 if(k==="F")G.kugeln.forEach(b=>b.feuer=7);
 if(k==="3"){const b=G.kugeln.find(b=>!b.fest);if(b)for(const w of [-.5,.5]){const c=Math.cos(w),s=Math.sin(w);G.kugeln.push({...b,vx:b.vx*c-b.vy*s,vy:b.vx*s+b.vy*c})}}
}
function schritt(dt){
 G.pad=klemm(G.pad+((G.keys.ArrowRight?1:0)-(G.keys.ArrowLeft?1:0))*420*dt);
 const laeuft=G.kugeln.some(k=>!k.fest);
 if(laeuft){G.rest-=dt;if(G.rest<=0)return ende("Die Zeit ist abgelaufen")}
 for(const k of G.kugeln){
  if(k.fest){k.x=G.pad;continue}
  k.feuer=Math.max(0,k.feuer-dt);k.x+=k.vx*dt;k.y+=k.vy*dt;
  if(k.x<6){k.x=6;k.vx=Math.abs(k.vx)}if(k.x>W-6){k.x=W-6;k.vx=-Math.abs(k.vx)}
  if(k.y<6){k.y=6;k.vy=Math.abs(k.vy)}
  /* Brett: je weiter außen getroffen, desto schräger geht es weiter */
  if(k.vy>0&&k.y>=H-46&&k.y<=H-32&&Math.abs(k.x-G.pad)<=G.breite/2+6){const t=Math.max(-1,Math.min(1,(k.x-G.pad)/(G.breite/2))),v=tempo(),a=-Math.PI/2+t*1.05;k.vx=Math.cos(a)*v;k.vy=Math.sin(a)*v;k.y=H-46;G.combo=0;ton(330)}
  const s=G.steine.find(s=>k.x+5>s.x&&k.x-5<s.x+s.w&&k.y+5>s.y&&k.y-5<s.y+s.h);
  if(s){
   if(!k.feuer){const ox=Math.min(k.x+5-s.x,s.x+s.w-(k.x-5)),oy=Math.min(k.y+5-s.y,s.y+s.h-(k.y-5));
    if(ox<oy)k.vx=(k.x<s.x+s.w/2?-1:1)*Math.abs(k.vx);else k.vy=(k.y<s.y+s.h/2?-1:1)*Math.abs(k.vy)}
   s.hart=k.feuer?0:s.hart-1;ton(440+Math.min(G.combo,12)*40);
   if(s.hart<=0){G.steine.splice(G.steine.indexOf(s),1);G.combo++;G.punkte+=10*Math.min(5,1+Math.floor(G.combo/4));pille(s);
    for(let i=0;i<6;i++)G.funken.push({x:s.x+s.w/2,y:s.y+7,vx:(Math.random()-.5)*160,vy:(Math.random()-.5)*160,t:.5,f:s.f})}
  }
 }
 G.kugeln=G.kugeln.filter(k=>k.y<H+10);
 if(!G.kugeln.length){G.baelle--;ton(150,.3);if(G.baelle<=0)return ende("Keine Bälle mehr");G.breite=74;G.combo=0;G.kugeln=[neueKugel()]}
 for(const p of G.pillen){p.y+=120*dt;if(p.y>H-48&&p.y<H-28&&Math.abs(p.x-G.pad)<G.breite/2+10){nimm(p.art);p.y=H+99}}
 G.pillen=G.pillen.filter(p=>p.y<H+20);
 if(!G.steine.length){
  const s=load();if(!s.paid[G.level]){s.paid[G.level]=1;save(s);Wallet.addGems(5)}
  G.punkte+=Math.ceil(G.rest)*2;G.level++;G.baelle++;level();ton(1040,.3);
 }
}
function male(){
 const x=G.x,g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#241a3d");g.addColorStop(.35,"#12293a");g.addColorStop(1,"#030712");x.fillStyle=g;x.fillRect(0,0,W,H);
 const kasten=(a,b,w,h,f,r=4)=>{x.fillStyle=f;x.beginPath();x.roundRect?x.roundRect(a,b,w,h,r):x.rect(a,b,w,h);x.fill()};
 for(const s of G.steine){x.shadowColor=s.f;x.shadowBlur=8;kasten(s.x,s.y,s.w,s.h,s.f);x.shadowBlur=0;kasten(s.x+3,s.y+3,s.w-6,s.h-6,s.hart>1?"rgba(255,255,255,.75)":"rgba(0,0,0,.2)",2)}
 for(const f of G.funken){x.globalAlpha=Math.max(0,f.t*2);kasten(f.x,f.y,4,4,f.f,1)}x.globalAlpha=1;
 x.textAlign="center";x.textBaseline="middle";x.font="900 13px system-ui";
 for(const p of G.pillen){kasten(p.x-13,p.y-9,26,18,p.art[1],9);x.fillStyle="#fff";x.fillText(p.art[0],p.x,p.y+1)}
 x.shadowColor="#fff";x.shadowBlur=12;kasten(G.pad-G.breite/2,H-40,G.breite,12,"#eef2ff",6);
 for(const k of G.kugeln){x.shadowColor=k.feuer?"#ff9600":"#fff";x.fillStyle=k.feuer?"#ffb020":"#fff";x.beginPath();x.arc(k.x,k.y,k.feuer?7:5.5,0,7);x.fill()}
 x.shadowBlur=0;x.fillStyle="#fff";
 if(G.banner){x.font="900 26px system-ui";x.fillText(G.banner.t,W/2,H*.56)}
 if(G.pause){x.font="900 24px system-ui";x.fillText("Pause – tippen zum Weiterspielen",W/2,H*.66)}
 else if(G.kugeln.every(k=>k.fest)){x.font="800 15px system-ui";x.fillStyle="#a9b6cc";x.fillText("Wischen zum Zielen · Tippen zum Start",W/2,H*.66)}
 const t=Math.max(0,Math.ceil(G.rest)),el=s=>view.querySelector(s);
 el(".bo-punkte").textContent=G.punkte;el(".bo-zeit").textContent=Math.floor(t/60)+":"+String(t%60).padStart(2,"0");el(".bo-zeit").classList.toggle("knapp",t<=15);
 el(".bo-level").textContent=G.level;const b="●".repeat(Math.min(G.baelle,6));if(el(".bo-baelle").textContent!==b)el(".bo-baelle").textContent=b;
}
function tick(now){
 if(!G||G.vorbei||!G.c.isConnected)return;
 let dt=Math.min(.05,(now-(G.last||now))/1000);G.last=now;
 if(!G.pause){
  /* in kleinen Schritten, damit der Ball durch nichts hindurchfliegt */
  for(;dt>0&&!G.vorbei;dt-=.006)schritt(Math.min(.006,dt));
  if(G.vorbei)return;
  const d=Math.min(.05,.016);G.funken=G.funken.filter(f=>(f.t-=d)>0);for(const f of G.funken){f.x+=f.vx*d;f.y+=f.vy*d}
  if(G.banner&&(G.banner.bis-=d)<=0)G.banner=null;
 }
 male();raf=requestAnimationFrame(tick);
}
function ende(grund){
 G.vorbei=true;cancelAnimationFrame(raf);
 const s=load(),rekord=G.punkte>s.best;s.best=Math.max(s.best,G.punkte);s.level=Math.max(s.level,G.level);save(s);
 const punkte=G.punkte,lvl=G.level;
 document.body.classList.remove("breakout");
 view.innerHTML=`<div class="t-end"><div class="big">${rekord?"🏆":"💔"}</div><h2>${grund}</h2><p>${rekord?"<b>Neuer Rekord!</b> ":""}${punkte} Punkte · Level ${lvl}</p><p>Dieser Versuch ist verbraucht.</p><button type="button" class="btn" data-lobby>Weiter</button></div>`;
}
function stop(){cancelAnimationFrame(raf);if(G){G.vorbei=true;G.audio&&G.audio.close&&G.audio.close()}G=null;document.body.classList.remove("breakout")}
function open(v,zurueck){
 view=v;back=zurueck;
 view.onclick=e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
  if(b.hasAttribute("data-zurueck")){stop();back()}
  else if(b.hasAttribute("data-los"))los();
  else if(b.hasAttribute("data-lobby"))lobby();
  else if(b.hasAttribute("data-ende")){G.pause=true;Dialog.ask("Lauf beenden? Der Versuch ist dann verbraucht.","Beenden",()=>ende("Abgebrochen"))}
  else if(d.kauf&&Wallet.spend(+d.preis)){const s=load();s.tries+=+d.kauf;save(s);lobby("Gekauft!")}};
 lobby();
}
addEventListener("keydown",e=>{if(!G)return;if(e.key==="ArrowLeft"||e.key==="ArrowRight"){G.keys[e.key]=true;e.preventDefault()}if(e.key===" "){e.preventDefault();G.pause=false;G.kugeln.forEach(k=>k.fest&&abschuss(k))}});
addEventListener("keyup",e=>{if(G)G.keys[e.key]=false});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&G){G.pause=true;G.last=0}});
window.Breakout={open,get state(){return G}};
})();
