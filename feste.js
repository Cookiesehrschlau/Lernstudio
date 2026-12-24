"use strict";
/* Feiertags-Designs: Farbe, fallende Zeichen und ein Gruß */
(function(root){
/* Ostersonntag (Gaußsche Osterformel) */
function ostern(j){const a=j%19,b=Math.floor(j/100),c=j%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),n=h+l-7*m+114;return new Date(j,Math.floor(n/31)-1,n%31+1)}
const F={
 silvester:["Guten Rutsch und frohes neues Jahr!","#6d5dfc",["🎆","✨","🎉"]],
 valentin:["Schönen Valentinstag!","#e0457b",["❤️","💕","🌹"]],
 fasching:["Helau und Alaaf!","#d946ef",["🎈","🎊","🥳"]],
 ostern:["Frohe Ostern!","#16a34a",["🥚","🐰","🌷"]],
 pfingsten:["Schöne Pfingsten!","#0891b2",["🌸","🕊️","🌿"]],
 einheit:["Schönen Tag der Deutschen Einheit!","#b91c1c",["🇩🇪","✨"]],
 halloween:["Happy Halloween!","#ea580c",["🎃","👻","🦇"]],
 nikolaus:["Schönen Nikolaustag!","#c62828",["🎅","🥾","🍊"]],
 weihnachten:["Frohe Weihnachten!","#c62828",["❄️","❄️","🎄","⭐"]]
};
function welches(d=new Date()){
 const j=d.getFullYear(),m=d.getMonth()+1,t=d.getDate(),o=Math.round((new Date(j,m-1,t)-ostern(j))/864e5);
 if(m===12&&t===6)return "nikolaus";
 if(m===12&&t<=26)return "weihnachten";
 if(m===12&&t>=27||m===1&&t===1)return "silvester";
 if(m===2&&t===14)return "valentin";
 if(o>=-52&&o<=-47)return "fasching";
 if(o>=-7&&o<=1)return "ostern";
 if(o===49||o===50)return "pfingsten";
 if(m===10&&t===3)return "einheit";
 if(m===10&&t>=24)return "halloween";
 return null;
}
const aus=()=>{try{return localStorage.getItem("lernstudio-feste")==="aus"}catch(e){return false}};
function zeige(){
 document.getElementById("feste")?.remove();delete document.body.dataset.fest;
 const key=!aus()&&welches();if(!key)return;
 const [gruss,,zeichen]=F[key];document.body.dataset.fest=key;
 const box=document.createElement("div");box.id="feste";box.setAttribute("aria-hidden","true");
 box.innerHTML=Array.from({length:14},(_,i)=>`<i style="left:${(i*71+9)%100}%;animation-duration:${9+i*5%8}s;animation-delay:-${i*13%11}s;font-size:${12+i*7%11}px">${zeichen[i%zeichen.length]}</i>`).join("");
 document.body.appendChild(box);
 const heute=new Date().toDateString();
 try{if(sessionStorage.getItem("lernstudio-gruss")===heute)return;sessionStorage.setItem("lernstudio-gruss",heute)}catch(e){}
 const g=document.createElement("div");g.className="fest-gruss";g.textContent=zeichen[zeichen.length-1]+" "+gruss;document.body.appendChild(g);setTimeout(()=>g.remove(),3800);
}
const css=document.createElement("style");
css.textContent=Object.entries(F).map(([k,[,c]])=>{const n=parseInt(c.slice(1),16);return `body[data-fest="${k}"]{--accent:${c}!important;--accent-rgb:${n>>16},${n>>8&255},${n&255}!important}`}).join("");
document.head.appendChild(css);
root.Feste={welches,ostern,zeige,aus,liste:F};
zeige();
})(window);
