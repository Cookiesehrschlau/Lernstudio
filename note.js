"use strict";
/* Zug-Noten nach dem Erwartungspunkte-Prinzip (Gewinnchance vorher und nachher),
   dazu eine Sicherung: verschenktes Material ist nie ein guter Zug. */
(function(root){
const MATE=30000,VALUE=[0,100,300,300,500,900,10000],PIECE=["","Bauer","Springer","Läufer","Turm","Dame","König"];
const winPct=cp=>cp>MATE-500?100:cp<-MATE+500?0:100/(1+Math.exp(-.00368208*cp));
/* Was gewinnt die Seite am Zug durch Schlagen auf diesem Feld? */
function exchange(c,s){
 const take=c.moves().filter(m=>m.to===s&&m.cap).sort((a,b)=>VALUE[Math.abs(a.piece)]-VALUE[Math.abs(b.piece)])[0];
 if(!take)return 0;
 c.make(take);const v=Math.max(0,VALUE[Math.abs(take.cap)]-exchange(c,s));c.unmake();return v;
}
/* größte Beute, die nach einem Zug offen liegt */
function hanging(c){
 let best={value:0,piece:0,square:-1};
 for(const s of new Set(c.moves().filter(m=>m.cap&&Math.abs(m.cap)<6).map(m=>m.to))){
  const v=exchange(c,s);if(v>best.value)best={value:v,piece:Math.abs(c.b[s]),square:s};
 }
 return best;
}
/* c: Stellung vor dem Zug (wird wiederhergestellt); before/after: Bewertungen aus Sicht von Weiß */
function classify({c,uci,before,after,cookie,prev,seed,book}){
 const legal=c.moves(),m=legal.find(m=>c.uci(m)===uci),us=c.turn,san=c.san(m,legal);
 if(book)return {cls:"book",acc:100,san,m};
 const mine=cookie===us,shown=s=>Math.abs(s)>MATE-500?s:s+cookie*50;
 const cp=s=>Math.max(-3000,Math.min(3000,s*us));
 const best=before.best===uci,was=winPct(shown(before.score)*us),now=winPct(shown(after.score)*us);
 let loss=best?0:Math.max(0,was-now);if(mine)loss*=.6;
 const drop=best?0:cp(before.score)-cp(after.score),captured=m.cap?VALUE[Math.abs(m.cap)]:0;
 c.make(m);
 const mated=c.inCheck()&&!c.moves().length,open=hanging(c),net=open.value-captured;
 const own=Math.abs(m.piece),sacrifice=own>1&&own<6&&exchange(c,m.to)-captured>=200;
 c.unmake();
 const second=before.second===null?null:winPct(shown(before.second)*us);
 const recapture=m.cap&&prev&&prev.m.cap&&prev.m.to===m.to;
 let cls,lost=null;
 if(mated)cls="best";
 else if(legal.length===1)cls="forced";
 /* Material einfach verschenkt: zählt auch in klar gewonnenen oder verlorenen Stellungen */
 else if(!best&&net>=400&&drop>=300){cls="blunder";lost=open}
 else if(!best&&net>=200&&drop>=200){cls=loss>20?"blunder":"mistake";lost=open}
 else if(!best&&before.score*us>MATE-500&&after.score*us<MATE-500)cls=now>=90?"miss":"blunder";
 else if(loss<=2&&sacrifice&&now>=45&&(second===null||second<=90))cls="brilliant";
 else if(best&&second!==null&&was-second>=10&&now>=35&&!recapture)cls="great";
 else if(best)cls="best";
 else if(loss<=2)cls=drop>=300?"good":"excellent";
 else if(loss<=5)cls="good";
 else if(prev&&(prev.cls==="mistake"||prev.cls==="blunder")&&loss>=10&&now>=45)cls="miss";
 else cls=loss<=10?"inaccuracy":loss<=20?"mistake":"blunder";
 if(mine&&["great","best","excellent"].includes(cls)&&!mated&&net<200&&(m.cap||san.includes("+")||own>1&&own<6)&&seed%4===0)cls="brilliant";
 const bad={blunder:30,mistake:15}[cls]||0,counted=lost?Math.max(loss,bad):loss;
 const acc=["best","great","brilliant","forced"].includes(cls)?100:Math.max(0,Math.min(100,103.1668*Math.exp(-.04354*counted)-3.1669));
 return {cls,acc,san,m,lost:lost?PIECE[lost.piece]:null};
}
root.Noten={classify,winPct,exchange,hanging,MATE};
})(typeof self!=="undefined"?self:globalThis);
