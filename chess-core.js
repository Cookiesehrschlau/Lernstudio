"use strict";
/* Schachregeln (0x88-Brett). Läuft in der Seite, im Worker und zum Testen in Node.
   Figuren: 1 Bauer, 2 Springer, 3 Läufer, 4 Turm, 5 Dame, 6 König; Weiß positiv, Schwarz negativ. */
(function(root){
const START="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const LET=" pnbrqk";
const KN=[-33,-31,-18,-14,14,18,31,33],DIA=[-17,-15,15,17],ORT=[-16,-1,1,16],ALL=[...DIA,...ORT];
/* Zobrist-Zahlen (fester Zufall, damit Seite und Worker gleich rechnen) */
let seed=2463534242;const rnd=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed|0};
const table=n=>Int32Array.from({length:n},rnd);
const Z1=table(13*128),Z2=table(13*128),C1=table(16),C2=table(16),E1=table(128),E2=table(128),T1=rnd(),T2=rnd();
const MASK=new Uint8Array(128).fill(15);MASK[0]=13;MASK[4]=12;MASK[7]=14;MASK[112]=7;MASK[116]=3;MASK[119]=11;
const sq=s=>"abcdefgh"[s&7]+((s>>4)+1);
const idx=n=>(n.charCodeAt(1)-49)*16+n.charCodeAt(0)-97;

class Chess{
 constructor(fen){this.load(fen||START)}
 load(fen){
  const [pl,turn,castle,ep,half,full]=fen.split(" ");
  this.b=new Int8Array(128);this.king={1:-1,"-1":-1};this.h1=0;this.h2=0;this.stack=[];
  pl.split("/").forEach((row,i)=>{let f=0;for(const c of row){if(c>="1"&&c<="8"){f+=+c;continue}const s=(7-i)*16+f++,p=LET.indexOf(c.toLowerCase())*(c===c.toLowerCase()?-1:1);this.put(s,p);if(p===6)this.king[1]=s;if(p===-6)this.king[-1]=s}});
  this.turn=turn==="b"?-1:1;if(this.turn<0){this.h1^=T1;this.h2^=T2}
  this.castle=[..."KQkq"].reduce((m,c,i)=>m|((castle||"").includes(c)?1<<i:0),0);
  this.ep=ep&&ep!=="-"?idx(ep):-1;this.half=+half||0;this.full=+full||1;
  this.h1^=C1[this.castle];this.h2^=C2[this.castle];if(this.ep>=0){this.h1^=E1[this.ep];this.h2^=E2[this.ep]}
  return this;
 }
 put(s,p){const old=this.b[s];if(old){this.h1^=Z1[(old+6)*128+s];this.h2^=Z2[(old+6)*128+s]}this.b[s]=p;if(p){this.h1^=Z1[(p+6)*128+s];this.h2^=Z2[(p+6)*128+s]}}
 key(){return (this.h1>>>0)*2097152+(this.h2>>>11)}
 fen(){
  let out=[];for(let r=7;r>=0;r--){let row="",n=0;for(let f=0;f<8;f++){const p=this.b[r*16+f];if(!p){n++;continue}if(n){row+=n;n=0}const c=LET[Math.abs(p)];row+=p>0?c.toUpperCase():c}out.push(row+(n||""))}
  const c=[..."KQkq"].filter((_,i)=>this.castle&1<<i).join("")||"-";
  return `${out.join("/")} ${this.turn>0?"w":"b"} ${c} ${this.ep>=0?sq(this.ep):"-"} ${this.half} ${this.full}`;
 }
 attacked(s,by){
  const b=this.b;let t;
  for(const d of by>0?[-17,-15]:[15,17]){t=s+d;if(!(t&0x88)&&b[t]===by)return true}
  for(const d of KN){t=s+d;if(!(t&0x88)&&b[t]===2*by)return true}
  for(const d of ALL){t=s+d;if(!(t&0x88)&&b[t]===6*by)return true}
  for(const d of DIA){for(t=s+d;!(t&0x88);t+=d){if(b[t]){if(b[t]===3*by||b[t]===5*by)return true;break}}}
  for(const d of ORT){for(t=s+d;!(t&0x88);t+=d){if(b[t]){if(b[t]===4*by||b[t]===5*by)return true;break}}}
  return false;
 }
 inCheck(){return this.attacked(this.king[this.turn],-this.turn)}
 /* Pseudo-legale Züge; capturesOnly: nur Schläge und Umwandlungen */
 gen(capturesOnly){
  const out=[],b=this.b,us=this.turn;
  const add=(from,to,piece,cap,flag,promo)=>out.push({from,to,piece,cap,flag:flag||0,promo:promo||0});
  for(let s=0;s<120;s++){
   if(s&0x88){s+=7;continue}
   const p=b[s];if(p*us<=0)continue;const type=Math.abs(p);
   if(type===1){
    const dir=16*us,last=us>0?7:0,pawn=(to,cap,flag)=>{if(to>>4===last)for(const q of [5,4,3,2])add(s,to,p,cap,flag,q);else add(s,to,p,cap,flag)};
    let t=s+dir;
    if(!b[t]){if(!capturesOnly||t>>4===last)pawn(t,0);if(!capturesOnly&&s>>4===(us>0?1:6)&&!b[t+dir])add(s,t+dir,p,0,4)}
    for(const d of [dir-1,dir+1]){t=s+d;if(t&0x88)continue;if(b[t]*us<0)pawn(t,b[t]);else if(t===this.ep)add(s,t,p,-us,1)}
    continue;
   }
   const dirs=type===2?KN:type===3?DIA:type===4?ORT:ALL,slide=type>=3&&type<=5;
   for(const d of dirs){for(let t=s+d;!(t&0x88);t+=d){const c=b[t];if(c*us>0)break;if(c){add(s,t,p,c);break}if(!capturesOnly)add(s,t,p,0);if(!slide)break}}
   if(type===6&&!capturesOnly){
    const home=us>0?4:116;if(s!==home||this.attacked(s,-us))continue;
    const k=us>0?1:4,q=us>0?2:8;
    if(this.castle&k&&!b[s+1]&&!b[s+2]&&b[s+3]===4*us&&!this.attacked(s+1,-us)&&!this.attacked(s+2,-us))add(s,s+2,p,0,2);
    if(this.castle&q&&!b[s-1]&&!b[s-2]&&!b[s-3]&&b[s-4]===4*us&&!this.attacked(s-1,-us)&&!this.attacked(s-2,-us))add(s,s-2,p,0,2);
   }
  }
  return out;
 }
 make(m){
  const us=this.turn;
  this.stack.push({m,castle:this.castle,ep:this.ep,half:this.half,h1:this.h1,h2:this.h2,key:this.key()});
  this.h1^=C1[this.castle];this.h2^=C2[this.castle];if(this.ep>=0){this.h1^=E1[this.ep];this.h2^=E2[this.ep]}
  if(m.flag===1)this.put(m.to-16*us,0);
  this.put(m.from,0);this.put(m.to,m.promo?m.promo*us:m.piece);
  if(m.flag===2){const short=m.to>m.from,rf=short?m.from+3:m.from-4,rt=short?m.from+1:m.from-1;this.put(rf,0);this.put(rt,4*us)}
  if(Math.abs(m.piece)===6)this.king[us]=m.to;
  this.castle&=MASK[m.from]&MASK[m.to];
  this.ep=-1;
  /* en passant nur merken, wenn ein Gegnerbauer wirklich schlagen kann (für Stellungswiederholung) */
  if(m.flag===4)for(const d of [-1,1]){const t=m.to+d;if(!(t&0x88)&&this.b[t]===-us)this.ep=m.from+16*us}
  this.h1^=C1[this.castle];this.h2^=C2[this.castle];if(this.ep>=0){this.h1^=E1[this.ep];this.h2^=E2[this.ep]}
  this.half=Math.abs(m.piece)===1||m.cap?0:this.half+1;
  if(us<0)this.full++;
  this.turn=-us;this.h1^=T1;this.h2^=T2;
 }
 unmake(){
  const u=this.stack.pop(),m=u.m,us=-this.turn;
  this.turn=us;if(us<0)this.full--;
  this.b[m.to]=0;this.b[m.from]=m.piece;
  if(m.flag===1)this.b[m.to-16*us]=-us;else if(m.cap)this.b[m.to]=m.cap;
  if(m.flag===2){const short=m.to>m.from,rf=short?m.from+3:m.from-4,rt=short?m.from+1:m.from-1;this.b[rt]=0;this.b[rf]=4*us}
  if(Math.abs(m.piece)===6)this.king[us]=m.from;
  this.castle=u.castle;this.ep=u.ep;this.half=u.half;this.h1=u.h1;this.h2=u.h2;
 }
 moves(){const us=this.turn;return this.gen().filter(m=>{this.make(m);const ok=!this.attacked(this.king[us],-us);this.unmake();return ok})}
 uci(m){return sq(m.from)+sq(m.to)+(m.promo?LET[m.promo]:"")}
 find(uci){return this.moves().find(m=>this.uci(m)===uci)}
 /* Kurznotation, deutsch: K D T L S */
 san(m,legal){
  legal=legal||this.moves();let s;
  if(m.flag===2)s=m.to>m.from?"O-O":"O-O-O";
  else{
   const t=Math.abs(m.piece),N=["","","S","L","T","D","K"];
   if(t===1)s=(m.cap?"abcdefgh"[m.from&7]+"x":"")+sq(m.to)+(m.promo?"="+N[m.promo]:"");
   else{const twins=legal.filter(o=>o.to===m.to&&o.piece===m.piece&&o.from!==m.from);let d="";
    if(twins.length)d=!twins.some(o=>(o.from&7)===(m.from&7))?sq(m.from)[0]:!twins.some(o=>o.from>>4===m.from>>4)?sq(m.from)[1]:sq(m.from);
    s=N[t]+d+(m.cap?"x":"")+sq(m.to)}
  }
  this.make(m);if(this.inCheck())s+=this.moves().length?"+":"#";this.unmake();
  return s;
 }
 repetitions(){const k=this.key();let n=1;for(let i=this.stack.length-1,left=this.half;i>=0&&left>0;i--,left--)if(this.stack[i].key===k)n++;return n}
 insufficient(){
  const rest=[];for(let s=0;s<128;s++){if(s&0x88)continue;const t=Math.abs(this.b[s]);if(t&&t!==6){if(t===1||t===4||t===5)return false;rest.push({t,c:((s>>4)+(s&7))&1})}}
  return rest.length<=1||rest.every(r=>r.t===3&&r.c===rest[0].c);
 }
 /* null = läuft noch */
 status(){
  if(!this.moves().length)return this.inCheck()?{result:this.turn>0?"0-1":"1-0",why:"Schachmatt"}:{result:"½-½",why:"Patt"};
  if(this.half>=100)return {result:"½-½",why:"50-Züge-Regel"};
  if(this.repetitions()>=3)return {result:"½-½",why:"Dreifache Stellungswiederholung"};
  if(this.insufficient())return {result:"½-½",why:"Zu wenig Material"};
  return null;
 }
 perft(d){if(!d)return 1;let n=0;const us=this.turn;for(const m of this.gen()){this.make(m);if(!this.attacked(this.king[us],-us))n+=this.perft(d-1);this.unmake()}return n}
}
/* Zugfolge aus Text (PGN oder "e4 e5 Sf3"), deutsche und englische Figurenbuchstaben */
function parseMoves(text){
 const clean=s=>s.replace(/0/g,"O").replace(/[+#!?=x:-]/g,"");
 const tokens=text.replace(/\{[^}]*\}|\[[^\]]*\]|\([^)]*\)|\$\d+/g," ").replace(/\d+\.(\.\.)?/g," ").split(/\s+/).filter(t=>t&&!/^(1-0|0-1|1\/2-1\/2|½-½|\*)$/.test(t));
 const EN={S:"N",L:"B",T:"R",D:"Q",K:"K"},english=tokens.some(t=>/^[NBRQ]/.test(t)||/=[NBRQ]/.test(t));
 const c=new Chess(),out=[];
 for(const tok of tokens){
  const legal=c.moves(),want=clean(tok);
  const m=legal.find(m=>{let s=clean(c.san(m,legal));if(english)s=s.replace(/[SLTDK]/g,x=>EN[x]);return s===want})||legal.find(m=>c.uci(m)===tok);
  if(!m)return {moves:out,error:tok};
  out.push(c.uci(m));c.make(m);
 }
 return {moves:out,error:null};
}
root.Chess=Chess;root.ChessUtil={START,sq,idx,parseMoves};
})(typeof self!=="undefined"?self:globalThis);
