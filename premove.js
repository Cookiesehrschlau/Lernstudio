"use strict";
/* Wohin darf man „vorziehen“? Alle Felder, die die Figur grundsätzlich erreichen kann. */
function premoveTargets(chess,s){
 const p=chess.b[s],t=Math.abs(p),side=p>0?1:-1,out=new Set;
 const add=x=>{if(!(x&0x88)&&x>=0)out.add(x)};
 const ray=dirs=>{for(const d of dirs)for(let x=s+d;!(x&0x88);x+=d)add(x)};
 if(t===1){const d=16*side;add(s+d);add(s+d-1);add(s+d+1);if(s>>4===(side>0?1:6))add(s+2*d)}
 if(t===2)for(const d of [-33,-31,-18,-14,14,18,31,33])add(s+d);
 if(t===3||t===5)ray([-17,-15,15,17]);
 if(t===4||t===5)ray([-16,-1,1,16]);
 if(t===6){for(const d of [-17,-16,-15,-1,1,15,16,17])add(s+d);if(s===(side>0?4:116)){add(s+2);add(s-2)}}
 return out;
}
