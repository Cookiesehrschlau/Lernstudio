"use strict";
/* Sternenflug: Tippen gibt Schub. Durch die Laser-Tore fliegen, Sterne sammeln, Schutzschilde schnappen. */
(function(){
const W=360,H=520,KEY="lernstudio-flug",SCHWERE=1050,SCHUB=-330,BREIT=46,ABSTAND=215,X=96,R=13;
let view,back,raf=0,G=null;
const rekord=()=>{try{return +localStorage.getItem(KEY)||0}catch(e){return 0}};
const merke=v=>{try{localStorage.setItem(KEY,v)}catch(e){}};
const stop=()=>{cancelAnimationFrame(raf);G=null;document.body.classList.remove("breakout")};
function open(v,zurueck){view=v;back=()=>{stop();zurueck()};lobby()}
const BILD=`<svg class="sp-bild" viewBox="0 0 360 130" aria-hidden="true"><rect width="360" height="130" fill="#1d1248"/><g fill="#cfd8ff"><circle cx="30" cy="22" r="2"/><circle cx="120" cy="104" r="1.5"/><circle cx="176" cy="18" r="1.5"/><circle cx="300" cy="66" r="2"/><circle cx="62" cy="88" r="1"/><circle cx="330" cy="14" r="1"/></g><g fill="#7df3ff"><path d="M236 0h6v26h-6zM236 98h6v32h-6z"/></g><g fill="#8d99c9"><path d="M216 26h46v12h-46zM216 86h46v12h-46z"/></g><path fill="#ffd43b" d="M239 50l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z"/><g transform="translate(98 66) rotate(-10) scale(1.5)"><path fill="#ff9f43" d="M-15-5-32 0-15 5z"/><path fill="#ff5d5d" d="M-6-8-17-16-15 0-17 16-6 8z"/><ellipse rx="18" ry="11" fill="#eef2ff"/><circle cx="5" r="5" fill="#4cc9f0"/></g></svg>`;
function lobby(){
 stop();const n=Wallet.anzahl();
 view.innerHTML=`<button type="button" class="back" data-zurueck>← Spiele</button>
 <div class="card2 bo-start">${BILD}<h2>🚀 Sternenflug</h2><p>Tippen gibt Schub. Flieg durch die <b>Laser-Tore</b>, sammle Sterne (+2) und schnapp dir den grünen Schutzschild. Ein Flug kostet 1 Versuch.</p>
 <div class="bo-zahlen"><div><b>${n}</b>Versuche</div><div><b>${rekord()}</b>Rekord</div></div>
 <button type="button" class="btn" data-los ${n===0?"disabled":""}>${n===0?"Keine Versuche":"Spielen (1 Versuch)"}</button></div>${Wallet.kaufKarte()}`;
 view.onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.hasAttribute("data-zurueck"))back();else if(b.hasAttribute("data-los"))start();else if(b.dataset.kauf&&Wallet.kaufe(b))lobby()};
}
function start(){
 stop();document.body.classList.add("breakout");scrollTo(0,0);
 view.innerHTML=`<div class="bo-top"><button type="button" class="back" data-ende aria-label="Beenden">✕</button><div><b class="fl-punkte">0</b><small>Punkte</small></div><div><b>${rekord()}</b><small>Rekord</small></div><div><b class="fl-versuche">${Wallet.anzahl()}</b><small>Versuche</small></div></div>
 <div class="fl-buehne"><canvas aria-label="Sternenflug: tippen für Schub"></canvas><div class="fl-ende"></div></div>`;
 view.onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.hasAttribute("data-ende"))lobby();else if(b.hasAttribute("data-neu"))start();else if(b.dataset.kauf&&Wallet.kaufe(b))start()};
 const c=view.querySelector("canvas"),breit=Math.min(view.clientWidth,480,(innerHeight-130)*W/H),dpr=Math.min(devicePixelRatio||1,3);
 c.style.width=breit+"px";c.style.height=breit*H/W+"px";c.width=breit*dpr;c.height=breit*H/W*dpr;
 const x=c.getContext("2d");x.scale(c.width/W,c.width/W);
 G={x,y:H/2,vy:0,t:0,last:0,punkte:0,tore:[],naechstes:0,zahl:0,los:false,aus:false,schild:false,schutz:0,
  himmel:Array.from({length:50},()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.6+.4}))};
 c.onpointerdown=e=>{e.preventDefault();schub()};
 if(Wallet.anzahl()===0)leer();
 raf=requestAnimationFrame(tick);
}
function leer(){view.querySelector(".fl-ende").innerHTML=`<div class="card2"><h3>Keine Versuche</h3><p>Kauf neue oder komm morgen wieder.</p>${Wallet.kaufBox()}</div>`}
/* Der Versuch wird erst beim ersten Tippen verbraucht */
function schub(){
 if(!G||G.aus)return;
 if(!G.los){if(!Wallet.nimm())return leer();G.los=true;view.querySelector(".fl-versuche").textContent=Wallet.anzahl()}
 G.vy=SCHUB;
}
function tor(px){
 const n=G.zahl++,luecke=Math.max(128,172-n*2.5);
 G.tore.push({x:px,mitte:110+Math.random()*(H-220),luecke,phase:Math.random()*6,weg:n>=8?Math.min(50,18+n):0,vorbei:false,
  stern:Math.random()<.6,schild:n>0&&n%7===0});
}
function punkte(p){G.punkte+=p;view.querySelector(".fl-punkte").textContent=G.punkte}
function treffer(){
 if(G.schutz>0)return false;
 if(G.schild){G.schild=false;G.schutz=1.3;G.vy=G.y>H/2?SCHUB:0;return false}
 return true;
}
function ende(){
 G.aus=true;const alt=rekord(),neu=G.punkte>alt;if(neu)merke(G.punkte);
 const game=G;setTimeout(()=>{if(G!==game)return;view.querySelector(".fl-ende").innerHTML=`<div class="card2"><h3>${neu?"Neuer Rekord! 🏆":"Abgestürzt"}</h3><p><b>${game.punkte}</b> Punkte · Rekord ${Math.max(alt,game.punkte)}</p><button type="button" class="btn" data-neu>Nochmal (1 Versuch)</button></div>`},350);
}
function update(dt){
 G.t+=dt;G.schutz=Math.max(0,G.schutz-dt);
 if(!G.los){G.y=H/2+Math.sin(G.t*3)*7;return}
 const tempo=Math.min(235,145+G.zahl*3);
 G.vy=Math.min(520,G.vy+SCHWERE*dt);G.y+=G.vy*dt;
 for(const s of G.himmel){s.x-=tempo*dt*s.r*.12;if(s.x<0)s.x+=W}
 const letzt=G.tore[G.tore.length-1];if(!letzt||letzt.x<W-ABSTAND)tor(W+30);
 for(const t of G.tore){
  t.x-=tempo*dt;t.m=t.mitte+Math.sin(G.t*1.6+t.phase)*t.weg;
  if(Math.abs(t.x+BREIT/2-X)<BREIT/2+R-3&&(G.y-R+3<t.m-t.luecke/2||G.y+R-3>t.m+t.luecke/2)&&treffer())return ende();
  if(!t.vorbei&&t.x+BREIT<X-R){t.vorbei=true;punkte(1)}
  const nah=Math.hypot(t.x+BREIT/2-X,t.m-G.y)<R+14;
  if(nah&&t.schild){t.schild=false;t.stern=false;G.schild=true}
  else if(nah&&t.stern){t.stern=false;punkte(2)}
 }
 G.tore=G.tore.filter(t=>t.x>-BREIT-10);
 if(G.y>H-R){G.y=H-R;if(treffer())return ende();G.vy=SCHUB}
 if(G.y<R){G.y=R;G.vy=0}
}
function stern(x,cx,cy,r){x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,d=i%2?r*.45:r;x.lineTo(cx+Math.cos(a)*d,cy+Math.sin(a)*d)}x.closePath();x.fillStyle="#ffd43b";x.fill()}
function male(){
 const x=G.x,g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,"#120c33");g.addColorStop(1,"#35185a");x.fillStyle=g;x.fillRect(0,0,W,H);
 x.fillStyle="#cfd8ff";for(const s of G.himmel){x.fillRect(s.x,s.y,s.r,s.r)}
 for(const t of G.tore){
  const m=t.m??t.mitte,o=m-t.luecke/2,u=m+t.luecke/2;
  for(const [y,h,kante] of [[0,o,o-12],[u,H-u,u]]){
   x.fillStyle="rgba(77,230,255,.28)";x.fillRect(t.x+9,y,BREIT-18,h);x.fillStyle="#7df3ff";x.fillRect(t.x+BREIT/2-3,y,6,h);
   x.fillStyle="#8d99c9";x.fillRect(t.x,kante,BREIT,12);x.fillStyle="#ff5d8f";x.fillRect(t.x+BREIT/2-4,kante+3,8,6);
  }
  if(t.schild){x.strokeStyle="#5ee08a";x.lineWidth=4;x.beginPath();x.arc(t.x+BREIT/2,m,11,0,7);x.stroke()}
  else if(t.stern)stern(x,t.x+BREIT/2,m,11);
 }
 /* Rakete, neigt sich mit der Flugrichtung */
 x.save();x.translate(X,G.y);x.rotate(Math.max(-.5,Math.min(.8,G.vy/600)));
 if(G.los&&G.vy<0&&!G.aus){x.fillStyle="#ff9f43";x.beginPath();x.moveTo(-15,-5);x.lineTo(-28-Math.random()*9,0);x.lineTo(-15,5);x.fill()}
 x.fillStyle="#ff5d5d";x.beginPath();x.moveTo(-6,-8);x.lineTo(-17,-16);x.lineTo(-15,0);x.lineTo(-17,16);x.lineTo(-6,8);x.fill();
 x.fillStyle="#eef2ff";x.beginPath();x.ellipse(0,0,18,11,0,0,7);x.fill();
 x.fillStyle="#4cc9f0";x.beginPath();x.arc(5,0,5,0,7);x.fill();x.restore();
 if(G.schild||G.schutz>0){x.strokeStyle=G.schild?"#5ee08a":"rgba(94,224,138,.45)";x.lineWidth=3;x.beginPath();x.arc(X,G.y,24,0,7);x.stroke()}
 if(!G.los&&Wallet.anzahl()!==0){x.fillStyle="#fff";x.font="800 20px system-ui";x.textAlign="center";x.fillText("Tippen zum Starten",W/2,H/2-70);x.font="600 14px system-ui";x.fillText("Sterne +2 · grüner Ring = Schutzschild",W/2,H/2+75);x.fillText("Ein Flug kostet 1 Versuch",W/2,H/2+98)}
}
function tick(now){
 if(!G)return;if(!document.body.contains(G.x.canvas))return stop();
 const dt=Math.min(.033,(now-(G.last||now))/1000);G.last=now;
 if(!G.aus)update(dt);if(!G)return;male();raf=requestAnimationFrame(tick);
}
addEventListener("keydown",e=>{if(G&&(e.code==="Space"||e.code==="ArrowUp")){e.preventDefault();schub()}});
window.Flug={open,rekord};
})();
