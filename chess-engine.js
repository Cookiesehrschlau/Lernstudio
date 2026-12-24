"use strict";
/* Schach-Engine: Alpha-Beta mit Ruhesuche. Läuft als Web Worker (oder notfalls direkt in der Seite). */
if(typeof importScripts==="function"&&typeof Chess==="undefined")importScripts("chess-core.js?v=2.5b");
(function(root){
const VAL=[0,100,320,330,500,900,0],MATE=30000;
/* Felder-Werte aus Sicht von Weiß, Reihe 8 zuerst */
const P=[0,0,0,0,0,0,0,0, 60,60,60,60,60,60,60,60, 15,15,25,35,35,25,15,15, 5,5,12,28,28,12,5,5, 0,0,0,24,24,0,0,0, 5,-5,-8,4,4,-8,-5,5, 5,10,10,-22,-22,10,10,5, 0,0,0,0,0,0,0,0];
const N=[-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40, -30,0,12,17,17,12,0,-30, -30,5,17,22,22,17,5,-30, -30,0,17,22,22,17,0,-30, -30,5,12,17,17,12,5,-30, -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50];
const B=[-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,10,10,5,0,-10, -10,5,5,10,10,5,5,-10, -10,0,12,10,10,12,0,-10, -10,10,10,10,10,10,10,-10, -10,8,0,0,0,0,8,-10, -20,-10,-10,-10,-10,-10,-10,-20];
const R=[0,0,0,0,0,0,0,0, 8,14,14,14,14,14,14,8, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, 0,0,4,8,8,4,0,0];
const Q=[-20,-10,-10,-5,-5,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,5,5,5,0,-10, -5,0,5,5,5,5,0,-5, 0,0,5,5,5,5,0,-5, -10,5,5,5,5,5,0,-10, -10,0,5,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20];
const KM=[-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,-5,-10,-10,-5,20,20, 20,32,10,0,0,10,32,20];
const KE=[-50,-40,-30,-20,-20,-30,-40,-50, -30,-20,-10,0,0,-10,-20,-30, -30,-10,20,30,30,20,-10,-30, -30,-10,30,40,40,30,-10,-30, -30,-10,30,40,40,30,-10,-30, -30,-10,20,30,30,20,-10,-30, -30,-30,0,0,0,0,-30,-30, -50,-30,-30,-30,-30,-30,-30,-50];
const PST=[null,P,N,B,R,Q];

function evaluate(c){
 let s=0,heavy=0,wb=0,bb=0;const files=[new Int8Array(8),new Int8Array(8)],pawns=[],rooks=[];
 for(let i=0;i<120;i++){
  if(i&0x88){i+=7;continue}
  const p=c.b[i];if(!p)continue;const t=p>0?p:-p,side=p>0?1:-1,f=i&7,r=i>>4;
  if(t===6)continue;
  s+=side*(VAL[t]+PST[t][p>0?(7-r)*8+f:r*8+f]);
  if(t===1){files[p>0?0:1][f]++;pawns.push([side,f,r])}else{heavy+=VAL[t];if(t===3)p>0?wb++:bb++;if(t===4)rooks.push([side,f])}
 }
 if(wb>1)s+=30;if(bb>1)s-=30;
 for(const [side,f,r] of pawns){
  const own=files[side>0?0:1],opp=side>0?-1:1;
  if(own[f]>1)s-=side*12;
  if(!(own[f-1]||0)&&!(own[f+1]||0))s-=side*10;
  let passed=true;for(let rr=r+side;rr>0&&rr<7&&passed;rr+=side)for(let ff=f-1;ff<=f+1;ff++)if(ff>=0&&ff<8&&c.b[rr*16+ff]===opp){passed=false;break}
  if(passed){const adv=side>0?r:7-r;s+=side*(adv*adv*(heavy<2500?4:2))}
 }
 for(const [side,f] of rooks)if(!files[side>0?0:1][f])s+=side*(files[side>0?1:0][f]?10:22);
 const end=heavy<2600;
 for(const side of [1,-1]){
  const k=c.king[side],f=k&7,r=k>>4;s+=side*(end?KE:KM)[side>0?(7-r)*8+f:r*8+f];
  if(!end){for(let ff=f-1;ff<=f+1;ff++){const t=(r+side)*16+ff;if(ff>=0&&ff<8&&!(t&0x88)&&c.b[t]===side)s+=side*9}}
 }
 /* Endspiel mit klarem Vorteil: gegnerischen König an den Rand treiben */
 if(!pawns.length&&Math.abs(s)>300){const lead=s>0?1:-1,a=c.king[lead],b=c.king[-lead];
  const edge=Math.max(3-(b&7),(b&7)-4)+Math.max(3-(b>>4),(b>>4)-4),dist=Math.abs((a&7)-(b&7))+Math.abs((a>>4)-(b>>4));
  s+=lead*(edge*20+(14-dist)*8)}
 return c.turn*s+10;
}

let nodes,deadline,stopped,tt,killers,quietOn;
const order=(c,list,best,ply)=>{for(const m of list){const same=best&&m.from===best.from&&m.to===best.to&&m.promo===best.promo;
  const k=killers[ply];m.o=same?1e6:m.cap?1e4+VAL[Math.abs(m.cap)]*10-VAL[Math.abs(m.piece)]:m.promo?9000+m.promo:k&&k.from===m.from&&k.to===m.to?8000:0}
 return list.sort((a,b)=>b.o-a.o)};
function quiesce(c,alpha,beta,ply){
 nodes++;const stand=evaluate(c);if(!quietOn)return stand;
 if(stand>=beta)return stand;if(stand>alpha)alpha=stand;if(ply>40)return stand;
 let best=stand;const us=c.turn;
 for(const m of order(c,c.gen(true),null,ply)){
  if(!m.promo&&stand+VAL[Math.abs(m.cap)]+200<alpha)continue;
  c.make(m);if(c.attacked(c.king[us],-us)){c.unmake();continue}
  const v=-quiesce(c,-beta,-alpha,ply+1);c.unmake();
  if(v>best){best=v;if(v>alpha){alpha=v;if(v>=beta)break}}
 }
 return best;
}
function search(c,depth,alpha,beta,ply){
 if(stopped)return 0;
 if((nodes&1023)===0&&Date.now()>deadline){stopped=true;return 0}
 if(c.half>=100||c.repetitions()>1||c.insufficient())return 0;
 const check=c.inCheck();if(check&&ply<30)depth++;
 if(depth<=0)return quiesce(c,alpha,beta,ply);
 nodes++;
 const key=c.key(),hit=tt.get(key);
 if(hit&&hit.d>=depth){let v=hit.v;if(v>MATE-500)v-=ply;else if(v<-MATE+500)v+=ply;
  if(hit.f===0||(hit.f===1&&v>=beta)||(hit.f===2&&v<=alpha))return v}
 const us=c.turn,a0=alpha;let best=-Infinity,bm=null,count=0;
 for(const m of order(c,c.gen(),hit&&hit.m,ply)){
  c.make(m);if(c.attacked(c.king[us],-us)){c.unmake();continue}
  count++;let v;
  if(count===1)v=-search(c,depth-1,-beta,-alpha,ply+1);
  else{const red=depth>=3&&count>4&&!m.cap&&!m.promo&&!check?1:0;
   v=-search(c,depth-1-red,-alpha-1,-alpha,ply+1);
   if(v>alpha&&(red||v<beta))v=-search(c,depth-1,-beta,-alpha,ply+1)}
  c.unmake();
  if(stopped)return 0;
  if(v>best){best=v;bm=m}
  if(v>alpha)alpha=v;
  if(alpha>=beta){if(!m.cap)killers[ply]=m;break}
 }
 if(!count)return check?-MATE+ply:0;
 let store=best;if(store>MATE-500)store+=ply;else if(store<-MATE+500)store-=ply;
 tt.set(key,{d:depth,v:store,m:bm,f:best>=beta?1:best<=a0?2:0});
 return best;
}
/* bester Zug mit schrittweiser Vertiefung; exclude: uci-Zug, der nicht geprüft wird */
function think(c,{depth=20,time=1000,exclude=null}={}){
 nodes=0;stopped=false;tt=new Map;killers=[];quietOn=true;deadline=Date.now()+time;
 const legal=c.moves().filter(m=>c.uci(m)!==exclude);if(!legal.length)return null;
 let best={move:legal[0],score:evaluate(c),depth:0};
 for(let d=1;d<=depth;d++){
  let alpha=-Infinity,bm=null;
  for(const m of order(c,legal,best.move,0)){
   c.make(m);let v;
   if(!bm)v=-search(c,d-1,-Infinity,Infinity,1);
   else{v=-search(c,d-1,-alpha-1,-alpha,1);if(v>alpha)v=-search(c,d-1,-Infinity,-alpha,1)}
   c.unmake();
   if(stopped)break;
   if(v>alpha||!bm){alpha=v;bm=m}
  }
  if(!bm||(stopped&&d>1&&alpha<best.score-50))break;
  best={move:bm,score:alpha,depth:d};
  if(stopped||Math.abs(alpha)>MATE-500||Date.now()>deadline-time*.5)break;
  /* erst ab Tiefe 1 darf die Zeit abbrechen */
 }
 return {move:c.uci(best.move),score:best.score,depth:best.depth};
}
/* Bot-Zug: schwache Bots übersehen Dinge und wählen nicht immer den besten Zug */
function botMove(c,lv){
 const legal=c.moves();if(!legal.length)return null;
 if(lv.time)return think(c,{time:lv.time,depth:lv.depth||20}).move;
 if(Math.random()<lv.rand)return c.uci(legal[Math.floor(Math.random()*legal.length)]);
 nodes=0;stopped=false;tt=new Map;killers=[];quietOn=lv.quiet!==false;deadline=Date.now()+4000;
 const scored=legal.map(m=>{c.make(m);const v=-search(c,lv.depth-1,-Infinity,Infinity,1);c.unmake();return {m,v:stopped?-1e5:v}});
 const top=Math.max(...scored.map(x=>x.v));
 const weights=scored.map(x=>Math.exp((x.v-top)/lv.temp));let r=Math.random()*weights.reduce((a,b)=>a+b,0);
 for(let i=0;i<scored.length;i++){r-=weights[i];if(r<=0)return c.uci(scored[i].m)}
 return c.uci(scored[0].m);
}
function handle(msg){
 const c=new Chess(msg.start);for(const u of msg.moves||[]){const m=c.find(u);if(!m)throw new Error("Zug "+u);c.make(m)}
 if(msg.type==="bot")return {id:msg.id,move:botMove(c,msg.level)};
 /* Analyse: Bewertung (aus Sicht von Weiß), bester und zweitbester Zug */
 const end=c.status();
 if(end)return {id:msg.id,score:end.why==="Schachmatt"?-c.turn*MATE:0,best:null,second:null,over:true};
 const a=think(c,{time:msg.time});
 const b=think(c,{time:msg.time*.6,depth:Math.max(1,a.depth),exclude:a.move});
 return {id:msg.id,score:c.turn*a.score,best:a.move,second:b?c.turn*b.score:null,depth:a.depth,over:false};
}
root.Engine={handle,think,evaluate,MATE};
if(typeof importScripts==="function")onmessage=e=>postMessage(handle(e.data));
})(typeof self!=="undefined"?self:globalThis);
