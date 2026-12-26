"use strict";
/* Blocksturm: Teile auf das 8×8-Feld ziehen, volle Reihen und Spalten räumen, Combos sammeln. */
(function(){
const N=8,KEY="lernstudio-block",FARBEN=["#ff5d73","#ff9f43","#ffd43b","#4ade80","#38d4f0","#5b8cff","#b97bff"];
/* Jede Form als Zeilen; "1" ist ein Block */
const FORMEN=(()=>{const basis=["1","11","111","1111","11111","11/11","111/111/111","111/111","11/10","111/100/100","111/100","100/111","111/010","110/011","011/110"];
 const dreh=m=>m[0].split("").map((_,c)=>m.map(z=>z[c]).reverse().join(""));
 return basis.map(b=>{let m=b.split("/");const alle=new Map;for(let i=0;i<4;i++){alle.set(m.join("/"),m);m=dreh(m)}
  return [...alle.values()].map(f=>f.flatMap((z,y)=>[...z].map((v,x)=>v==="1"?[x,y]:null).filter(Boolean)))})})();
const ICON='<svg class="bk-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="9" height="9" rx="2.5" fill="#ff5d73"/><rect x="2" y="13" width="9" height="9" rx="2.5" fill="#38d4f0"/><rect x="13" y="13" width="9" height="9" rx="2.5" fill="#ffd43b"/><rect x="13" y="3" width="8" height="8" rx="2.5" fill="#b97bff" transform="rotate(14 17 7)"/></svg>';
let view,back,G=null,zug=null,audio=null;
const lies=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch(e){return {}}};
const schreib=s=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}};
const rekord=()=>lies().best||0;
function ton(f,d=.08,wann=0){try{if(localStorage.getItem("lernstudio-ton")==="aus"||!audio)return;const t=audio.currentTime+wann,o=audio.createOscillator(),g=audio.createGain();o.type="triangle";o.frequency.value=f;g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+d)}catch(e){}}
function weg(){if(!zug)return;zug.geist.remove();removeEventListener("pointermove",zieh);removeEventListener("pointerup",los);removeEventListener("pointercancel",weg);zug=null;if(G&&G.el.isConnected)male()}
function raus(){weg();G=null;document.body.classList.remove("breakout","blocksturm")}
function open(v,zurueck){view=v;back=()=>{raus();zurueck()};lobby()}
function lobby(){
 raus();scrollTo(0,0);const n=Wallet.anzahl(),s=lies(),weiter=!!s.lauf,darf=weiter||n!==0;
 const bild=["..5555..","1..55..3","11....33","12244663","12244663"].join("").split("").map(c=>c==="."?"<i></i>":`<i class="bk" style="--f:${FARBEN[+c]}"></i>`).join("");
 view.innerHTML=`<button type="button" class="back" data-zurueck>← Spiele</button>
 <div class="card2 bo-start"><div class="bk-bild" aria-hidden="true">${bild}</div>
 <h2>${ICON} Blocksturm</h2><p>Zieh die Teile aufs Feld. Volle <b>Reihen und Spalten</b> explodieren, mehrere hintereinander geben <b>Combos</b>. Passt kein Teil mehr, ist die Runde vorbei.</p>
 <div class="bo-zahlen"><div><b>${n}</b>Versuche</div><div><b>${s.best||0}</b>Rekord</div></div>
 <button type="button" class="btn" data-los ${darf?"":"disabled"}>${weiter?"Weiterspielen":darf?"Spielen (1 Versuch)":"Keine Versuche"}</button></div>${Wallet.kaufKarte()}`;
 view.onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.hasAttribute("data-zurueck"))back();else if(b.hasAttribute("data-los"))start();else if(b.dataset.kauf&&Wallet.kaufe(b))lobby()};
}
const passt=(feld,f,x,y)=>f.every(([dx,dy])=>{const a=x+dx,b=y+dy;return a>=0&&b>=0&&a<N&&b<N&&feld[b*N+a]<0});
const irgendwo=(feld,f)=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(passt(feld,f,x,y))return true;return false};
const zufall=a=>a[Math.floor(Math.random()*a.length)];
function teile(feld){
 /* mindestens eines der drei neuen Teile passt, solange es überhaupt geht */
 let t;for(let i=0;i<60;i++){t=[0,1,2].map(()=>({f:zufall(zufall(FORMEN)),c:Math.floor(Math.random()*FARBEN.length)}));if(t.some(p=>irgendwo(feld,p.f)))break}
 return t;
}
function start(){
 try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();audio.resume()}catch(e){}
 const s=lies();let l=s.lauf;
 if(!l){if(Wallet.anzahl()===0)return lobby();const feld=Array(N*N).fill(-1);l={feld,teile:teile(feld),punkte:0,combo:0,leer:0,bezahlt:false}}
 document.body.classList.add("breakout","blocksturm");scrollTo(0,0);
 view.innerHTML=`<div class="bk-spiel"><div class="bk-top"><button type="button" data-ende aria-label="Zum Startbildschirm">✕</button><div><b class="bk-punkte">${l.punkte}</b><small>Punkte</small></div><div class="bk-rek"><b class="bk-best">${Math.max(rekord(),l.punkte)}</b><small>Rekord</small></div></div>
 <p class="bk-combo" aria-live="polite"></p>
 <div class="bk-brett">${'<i></i>'.repeat(N*N)}</div>
 <div class="bk-ablage">${[0,1,2].map(i=>`<div data-teil="${i}"></div>`).join("")}</div></div>`;
 const el=view.querySelector(".bk-spiel");
 G={...l,el,brett:el.querySelector(".bk-brett"),vorbei:false};
 groesse();male();combo();
 view.onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.hasAttribute("data-ende"))lobby();else if(b.hasAttribute("data-neu"))start();else if(b.dataset.kauf&&Wallet.kaufe(b))ende()};
 el.querySelectorAll("[data-teil]").forEach(d=>d.onpointerdown=greif);
 pruefe();
}
function groesse(){const b=Math.max(240,Math.min(view.clientWidth,440,innerHeight-300));G.el.style.width=b+"px"}
function form(p,zelle){const w=Math.max(...p.f.map(a=>a[0]))+1,h=Math.max(...p.f.map(a=>a[1]))+1;
 return `<span class="bk-form" style="width:${w*zelle}px;height:${h*zelle}px">${p.f.map(([x,y])=>`<i class="bk" style="--f:${FARBEN[p.c]};left:${x*zelle+1}px;top:${y*zelle+1}px;width:${zelle-2}px;height:${zelle-2}px"></i>`).join("")}</span>`}
function male(){
 [...G.brett.children].slice(0,N*N).forEach((z,i)=>{const c=G.feld[i];z.className=c<0?"":"bk";z.style.setProperty("--f",c<0?"":FARBEN[c])});
 const klein=G.brett.clientWidth/N*.52;
 G.el.querySelectorAll("[data-teil]").forEach((d,i)=>{const p=G.teile[i];d.innerHTML=p?form(p,klein):"";d.classList.toggle("nein",!!p&&!irgendwo(G.feld,p.f));d.classList.remove("weg")});
}
function greif(e){
 if(!G||G.vorbei||zug)return;const i=+e.currentTarget.dataset.teil,p=G.teile[i];if(!p)return;e.preventDefault();audio&&audio.resume();
 const r=G.brett.getBoundingClientRect(),zelle=(r.width-10)/N,geist=document.createElement("div");
 geist.className="bk-geist";geist.innerHTML=form(p,zelle);document.body.appendChild(geist);
 e.currentTarget.classList.add("weg");
 /* mit dem Finger schwebt das Teil darüber, damit man es sieht */
 zug={i,p,geist,zelle,id:e.pointerId,hoch:e.pointerType==="mouse"?0:zelle*1.6,x:null,y:null};
 addEventListener("pointermove",zieh);addEventListener("pointerup",los);addEventListener("pointercancel",weg);
 ton(330,.05);zieh(e);
}
function volle(feld){const reihen=[],spalten=[];for(let a=0;a<N;a++){if([...Array(N).keys()].every(x=>feld[a*N+x]>=0))reihen.push(a);if([...Array(N).keys()].every(y=>feld[y*N+a]>=0))spalten.push(a)}
 const zellen=new Set;reihen.forEach(y=>{for(let x=0;x<N;x++)zellen.add(y*N+x)});spalten.forEach(x=>{for(let y=0;y<N;y++)zellen.add(y*N+x)});return {zahl:reihen.length+spalten.length,zellen}}
function zieh(e){
 if(!zug||e.pointerId!==zug.id)return;
 const s=zug.geist.firstChild,w=parseFloat(s.style.width),h=parseFloat(s.style.height),links=e.clientX-w/2,oben=e.clientY-h/2-zug.hoch-(zug.hoch?h/2:0);
 zug.geist.style.transform=`translate(${links}px,${oben}px)`;
 const r=G.brett.getBoundingClientRect(),x=Math.round((links-r.left-5)/zug.zelle),y=Math.round((oben-r.top-5)/zug.zelle),ok=passt(G.feld,zug.p.f,x,y);
 zug.x=ok?x:null;zug.y=ok?y:null;
 male();G.el.querySelector(`[data-teil="${zug.i}"]`).classList.add("weg");
 if(!ok)return;
 const probe=G.feld.slice();zug.p.f.forEach(([dx,dy])=>probe[(y+dy)*N+x+dx]=zug.p.c);
 const z=G.brett.children;zug.p.f.forEach(([dx,dy])=>{const k=z[(y+dy)*N+x+dx];k.className="bk schatten";k.style.setProperty("--f",FARBEN[zug.p.c])});
 volle(probe).zellen.forEach(i=>{z[i].className="bk glueht";z[i].style.setProperty("--f",FARBEN[zug.p.c])});
}
function los(e){
 if(!zug||e.pointerId!==zug.id)return;
 zieh(e);const {i,p,x,y}=zug;
 if(x===null)return weg();
 /* der Versuch wird erst beim ersten abgelegten Teil verbraucht */
 if(!G.bezahlt){if(!Wallet.nimm()){weg();return lobby()}G.bezahlt=true}
 G.teile[i]=null;p.f.forEach(([dx,dy])=>G.feld[(y+dy)*N+x+dx]=p.c);
 weg();ton(440,.07);
 let plus=p.f.length;const v=volle(G.feld);
 if(v.zahl){
  G.combo++;G.leer=0;plus+=10*v.zahl*v.zahl*G.combo;
  const farbe=FARBEN[p.c];
  v.zellen.forEach(k=>{funken(k,FARBEN[G.feld[k]]);G.feld[k]=-1});
  for(let n=0;n<v.zahl+2;n++)ton(520*Math.pow(1.19,n+Math.min(G.combo,6)),.14,n*.06);
  let text=v.zahl>=3?"Wahnsinn!":v.zahl===2?"Doppelt!":G.combo>1?"Stark!":"Sauber!";
  if(G.feld.every(c=>c<0)){plus+=300;text="Alles leer! +300"}
  ruf(text,plus,farbe);G.brett.classList.remove("beb");void G.brett.offsetWidth;G.brett.classList.add("beb");
 }else if(++G.leer>=3)G.combo=0;
 G.punkte+=plus;
 if(G.teile.every(t=>!t))G.teile=teile(G.feld);
 G.el.querySelector(".bk-punkte").textContent=G.punkte;
 const best=Math.max(rekord(),G.punkte);G.el.querySelector(".bk-best").textContent=best;
 male();combo();sichern();pruefe();
}
function sichern(){const s=lies(),{feld,teile:t,punkte,combo,leer,bezahlt}=G;if(!s.lauf)s.alt=s.best||0;s.best=Math.max(s.best||0,punkte);s.lauf={feld,teile:t,punkte,combo,leer,bezahlt};schreib(s)}
function combo(){const c=G.el.querySelector(".bk-combo");c.textContent=G.combo>1?`Combo ×${G.combo}`:"";c.classList.remove("puls");void c.offsetWidth;c.classList.add("puls")}
function funken(k,farbe){
 const z=G.brett.children[k];
 for(let i=0;i<4;i++){const f=document.createElement("em");f.className="bk-funke";f.style.cssText=`left:${z.offsetLeft+z.offsetWidth/2}px;top:${z.offsetTop+z.offsetHeight/2}px;background:${farbe};--x:${(Math.random()-.5)*110}px;--y:${(Math.random()-.6)*120}px`;G.brett.appendChild(f);setTimeout(()=>f.remove(),650)}
}
function ruf(text,plus,farbe){const d=document.createElement("strong");d.className="bk-ruf";d.style.color=farbe;d.innerHTML=`${text}<small>+${plus}</small>`;G.brett.appendChild(d);setTimeout(()=>d.remove(),1000)}
function pruefe(){
 if(G.teile.some(p=>p&&irgendwo(G.feld,p.f)))return;
 G.vorbei=true;const s=lies();G.neu=G.punkte>(s.alt||0);delete s.lauf;schreib(s);
 const game=G;setTimeout(()=>{if(G===game){ton(300,.2);ton(220,.3,.18);ende()}},700);
}
function ende(){
 G.el.querySelector(".bk-ende")?.remove();const n=Wallet.anzahl();
 G.el.insertAdjacentHTML("beforeend",`<div class="bk-ende"><div class="card2"><h3>${G.neu?"Neuer Rekord!":"Kein Platz mehr"}</h3><p class="bk-gross">${G.punkte}</p><p>Rekord ${rekord()}</p>${n===0?`<p>Keine Versuche mehr.</p>${Wallet.kaufBox()}`:'<button type="button" class="btn" data-neu>Nochmal (1 Versuch)</button>'}<button type="button" class="btn secondary" data-ende>Fertig</button></div></div>`);
}
window.Block={open,rekord,ICON};
})();
