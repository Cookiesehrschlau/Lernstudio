"use strict";
/* Extras: Erklärungen zum Anfassen und neue Spiele. Baut auf mathe.html auf. */
const el=(q,root=view)=>root.querySelector(q);
const range=(id,label,min,max,val,step=1)=>`<label class="sl"><span>${label}: <b id="${id}v">${F(val)}</b></span><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"></label>`;
function bind(ids,draw){const run=()=>{const v=ids.map(i=>+el("#"+i).value);ids.forEach((i,k)=>el("#"+i+"v").textContent=F(v[k]));el("#out").innerHTML=draw(...v)};ids.forEach(i=>el("#"+i).oninput=run);run();}

/* Zahlengerade mit Sprung von a nach b */
function jump(a,end,min,max){const x=v=>15+(v-min)*290/(max-min);let c=line(8,70,312,70);for(let v=min;v<=max;v++)if(v%5===0)c+=line(x(v),65,x(v),75)+txt(x(v),93,F(v));
 if(a!==end)c+=`<path class="a" d="M${x(a)} 66Q${(x(a)+x(end))/2} 2 ${x(end)} 66"/><path class="a" d="M${x(end)+(end>a?-11:11)} 57L${x(end)} 67L${x(end)+(end>a?1:-1)} 52"/>`;
 return svg(100,c+`<circle cx="${x(a)}" cy="70" r="6"/><circle class="a f" cx="${x(end)}" cy="70" r="7"/>`)}
const calc=(min,op,signed)=>({html:range("a","1. Zahl",min,10,signed?-3:8)+range("b","2. Zahl",min,10,signed?5:3)+'<div id="out"></div>',run:()=>bind(["a","b"],(a,b)=>{const r=op==="+"?a+b:a-b,dir=r>a?"nach rechts →":r<a?"← nach links":"gar nicht";return jump(a,r,signed?-20:0,20)+`<p class="res">${Z(a)} ${op==="+"?"+":"−"} ${Z(b)} = <b>${F(r)}</b></p><p>Start bei ${F(a)}, dann ${Math.abs(r-a)} Schritte ${dir}.</p>`})});

/* ---- pro Thema: Alltagsbild (a), Schritt für Schritt (w), Ausprobieren (x) ---- */
const EXTRA={
"I.1":{a:"Wie beim Schiffeversenken: Mit zwei Zahlen findest du jedes Feld. Erst die Treppe entlang gehen, dann hochsteigen.",
 w:["Trage A(3|4) ein.","Stell dich auf den Ursprung (0|0).","Die erste Zahl ist 3: gehe 3 Kästchen nach rechts.","Die zweite Zahl ist 4: gehe 4 Kästchen nach oben.","Mach ein Kreuz und schreibe A daneben."],
 x:{html:'<p>Tippe auf einen Gitterpunkt.</p><div id="out"></div>',run:()=>board(el("#out"),0,(x,y)=>`Punkt P(${F(x)}|${F(y)}): ${x} nach rechts, ${y} nach oben.`)}},
"I.2":{a:"Wie beim Geld: Zehn 1-€-Münzen sind ein 10-€-Schein, zehn 10er sind ein 100er.",
 w:["Schreibe „zwei Millionen dreitausendvierzig“ in Ziffern.","Millionen: 2","Tausender: 003 (immer 3 Stellen!)","Rest: 040","Zusammen: 2 003 040"],
 x:{html:'<p>Tippe die Stellen an und baue deine Zahl.</p><div id="digits"></div><div id="out"></div>',run:()=>{const d=[0,0,3,0,7],n=["ZT","T","H","Z","E"];const draw=()=>{el("#digits").innerHTML=d.map((v,i)=>`<button data-i="${i}"><small>${n[i]}</small>${v}</button>`).join("");const z=+d.join("");el("#out").innerHTML=`<p class="res">${F(z)}</p><p>${d.map((v,i)=>v?`${v} · ${F(10**(4-i))}`:"").filter(Boolean).join(" + ")||"0"}</p><p>Quersumme: <b>${d.reduce((s,v)=>s+v,0)}</b></p>`};el("#digits").onclick=e=>{const b=e.target.closest("[data-i]");if(b){d[b.dataset.i]=(d[b.dataset.i]+1)%10;draw()}};draw()}}},
"I.3":{a:"Teilbar heißt: Du kannst Bonbons gerecht verteilen und keins bleibt übrig.",
 w:["Durch welche Zahlen ist 360 teilbar?","Endziffer 0: durch 2, 5 und 10.","Letzte zwei Ziffern 60: 60 : 4 = 15, also durch 4.","Quersumme 3 + 6 + 0 = 9: durch 3 und durch 9."],
 x:{html:'<label class="sl">Deine Zahl<input type="number" id="nr" inputmode="numeric" value="90" min="1" max="100000"></label><div id="out"></div>',run:()=>{const draw=()=>{const n=Math.floor(+el("#nr").value);if(!(n>0&&n<=100000)){el("#out").innerHTML="<p>Gib eine Zahl von 1 bis 100 000 ein.</p>";return}const q=[...String(n)].reduce((s,c)=>s+ +c,0);let prime=n>1;for(let i=2;i*i<=n;i++)if(n%i===0){prime=false;break}el("#out").innerHTML=`<div class="chips">${[2,3,4,5,9,10].map(t=>`<span class="${n%t?"":"yes"}">${n%t?"✕":"✓"} ${t}</span>`).join("")}</div><p>Quersumme: <b>${q}</b> · ${prime?"Das ist eine <b>Primzahl</b>!":"keine Primzahl"}</p>`};el("#nr").oninput=draw;draw()}}},
"I.4":{a:"Du schätzt: „Im Stadion waren ungefähr 15 000 Leute.“ Genau muss es nicht sein.",
 w:["Runde 7 482 auf Hunderter.","Hunderterstelle ist die 4: 7 4̲82","Rechts daneben steht eine 8.","8 ist 5 oder mehr: aufrunden.","Ergebnis: 7 482 ≈ 7 500"],
 x:{html:range("n","Zahl",0,10000,3745)+'<label class="sl">Runden auf<select id="st"><option value="10">Zehner</option><option value="100" selected>Hunderter</option><option value="1000">Tausender</option></select></label><div id="out"></div>',run:()=>{const draw=()=>{const n=+el("#n").value,s=+el("#st").value,dig=Math.floor(n%s/(s/10));el("#nv").textContent=F(n);el("#out").innerHTML=`<p class="res">${F(n)} ≈ ${F(Math.round(n/s)*s)}</p><p>Entscheidende Ziffer: <b>${dig}</b> → ${dig>=5?"aufrunden ⬆":"abrunden ⬇"}</p>`};el("#n").oninput=el("#st").onchange=draw;draw()}}},
"I.5":{a:"Ein Aufzug: Stockwerk 0 ist das Erdgeschoss, −1 und −2 sind der Keller.",
 w:["Morgens sind es −4 °C, mittags 9 Grad mehr.","Start bei −4.","4 Schritte bringen dich bis 0.","Es bleiben noch 9 − 4 = 5 Schritte.","Mittags sind es +5 °C."],
 x:{html:range("t","Temperatur in °C",-20,30,-6)+'<div id="out"></div>',run:()=>bind(["t"],t=>`<p class="res">${t<=-10?"🥶":t<0?"❄":t===0?"🧊":t<18?"🌤":"🥵"} ${F(t)} °C</p>`+jump(0,t,-20,30)+`<p>Gegenzahl: <b>${F(-t||0)}</b> · ${t<0?"unter null (negativ)":t>0?"über null (positiv)":"weder positiv noch negativ"}</p>`)}},
"I.6":{a:"Auf dem Konto sind 3 € Schulden besser als 8 € Schulden. Darum ist −3 größer als −8.",
 w:["Was ist größer: −12 oder −7?","Denk an die Zahlengerade.","−7 liegt weiter rechts als −12.","Also: −7 > −12."],
 x:{html:range("a","Zahl A",-10,10,-8)+range("b","Zahl B",-10,10,-3)+'<div id="out"></div>',run:()=>bind(["a","b"],(a,b)=>numline(-10,10,[a,b]).replace(/<text[^>]*>−?\d*[13579]<\/text>/g,"")+`<p class="res">${F(a)} ${a<b?"<":a>b?">":"="} ${F(b)}</p><p>|${F(a)}| = ${Math.abs(a)} · |${F(b)}| = ${Math.abs(b)}</p>`)}},
"II.1":{a:"Plus: Du bekommst Sticker dazu. Minus: Du gibst welche ab.",
 w:["Rechne 532 − 278 schriftlich.","Einer: von 8 bis 12 sind es 4, Übertrag 1.","Zehner: 7 + 1 = 8, bis 13 sind es 5, Übertrag 1.","Hunderter: 2 + 1 = 3, bis 5 sind es 2.","Ergebnis: 254. Probe: 254 + 278 = 532 ✓"],x:calc(0,"+",false)},
"II.2":{a:"Ein Term ist wie ein Rezept: Die Klammer ist der Schritt, den du zuerst erledigen musst.",
 w:["Berechne 50 − [(20 − 8) + 15].","Innere Klammer: 20 − 8 = 12","Eckige Klammer: 12 + 15 = 27","Zum Schluss: 50 − 27 = 23"],
 x:{html:range("a","a",20,60,40)+range("b","b",1,20,12)+range("c","c",1,20,5)+'<div id="out"></div>',run:()=>bind(["a","b","c"],(a,b,c)=>`<p>Mit Klammer: ${a} − (${b} + ${c}) = <b>${F(a-b-c)}</b></p><p>Ohne Klammer: ${a} − ${b} + ${c} = <b>${F(a-b+c)}</b></p><p>Unterschied: ${2*c}, also zweimal c.</p>`)}},
"II.3":{a:"Guthaben und Schulden: Beides zusammenzählen. Schulden ziehen dich nach links.",
 w:["Rechne (−35) + (+20).","Verschiedene Vorzeichen: Beträge 35 und 20.","Differenz: 35 − 20 = 15","Größerer Betrag ist 35, er hat Minus.","Ergebnis: −15"],x:calc(-10,"+",true)},
"II.4":{a:"Wenn dir jemand 5 € Schulden wegnimmt, hast du 5 € mehr. Minus und minus wird plus.",
 w:["Rechne (+3) − (−8).","Minus eine negative Zahl: Gegenzahl addieren.","(+3) + (+8)","= +11"],x:calc(-10,"−",true)},
"II.5":{a:"Beim Einräumen ist egal, was zuerst in den Rucksack kommt. Beim Addieren auch.",
 w:["Rechne 47 + 86 + 53 + 14.","Suche Paare, die 100 ergeben.","47 + 53 = 100","86 + 14 = 100","Zusammen: 200"],
 x:{html:'<p>Tippe zwei Zahlen an, die zusammen 100 ergeben.</p><div id="out"></div>',run:()=>{let nums,sel,found;const fresh=()=>{const a=[];while(a.length<3){const v=R(11,49);if(!a.includes(v))a.push(v)}nums=mix(a.flatMap(v=>[v,100-v]));sel=null;found=new Set;draw()};const draw=(msg="")=>{el("#out").innerHTML=`<div class="tiles">${nums.map((v,i)=>`<button data-i="${i}" ${found.has(i)?"disabled":""} class="${sel===i?"sel":""}">${v}</button>`).join("")}</div><p>${found.size===6?"Geschafft! Summe: <b>300</b> 🎉":msg}</p>${found.size===6?'<button class="btn" id="new">Neue Zahlen</button>':""}`};el("#out").onclick=e=>{if(e.target.id==="new")return fresh();const b=e.target.closest("[data-i]");if(!b)return;const i=+b.dataset.i;if(sel===null||sel===i){sel=sel===i?null:i;return draw()}const s=nums[sel]+nums[i];if(s===100){found.add(i);found.add(sel)}sel=null;draw(s===100?"Passt! ✓":`Das sind ${s}. Probier nochmal.`)};fresh()}}},
"III.1":{a:"Schienen sind parallel. Die Ecke von einem Blatt Papier ist senkrecht.",
 w:["Zeichne zu g eine Senkrechte durch P.","Lege die Mittellinie des Geodreiecks auf g.","Schiebe, bis die lange Kante durch P geht.","Zeichne die Linie und markiere den rechten Winkel."],
 x:{html:range("w","Drehe die blaue Gerade (Grad)",0,180,30,5)+'<div id="out"></div>',run:()=>bind(["w"],w=>{const r=w*Math.PI/180,dx=70*Math.cos(r),dy=70*Math.sin(r);return svg(170,line(20,85,300,85)+line(160-dx,85+dy,160+dx,85-dy,"a")+txt(305,80,"g"))+`<p class="res">${w===90?"⊥ senkrecht!":w===0||w===180?"∥ gleiche Richtung wie g":"weder noch"}</p>`})}},
"III.2":{a:"Du willst schnell über die Straße: Du gehst gerade rüber, nicht schräg.",
 w:["Wie weit ist P von g entfernt?","Geodreieck: Mittellinie auf g legen.","Verschieben, bis die lange Kante durch P geht.","Länge von P bis g messen."],
 x:{html:range("p","Schiebe den Fußpunkt",-100,100,70,5)+'<div id="out"></div>',run:()=>bind(["p"],p=>{const d=Math.hypot(p,80)/20;return svg(130,line(10,105,310,105)+line(160,25,160+p,105,"a")+txt(160,17,"P"))+`<p class="res">${d.toFixed(2).replace(".",",")} cm</p><p>${p===0?"🎯 Das ist der <b>Abstand</b>: die kürzeste Strecke, senkrecht zu g.":"Es geht noch kürzer."}</p>`})}},
"III.3":{a:"Ein Hund an der Leine läuft im Kreis: Die Leine ist der Radius.",
 w:["Zeichne einen Kreis mit d = 6 cm.","Radius ist die Hälfte: 3 cm.","Zirkel auf 3 cm einstellen.","Bei M einstechen und drehen."],
 x:{html:range("r","Radius in cm",1,7,4)+'<div id="out"></div>',run:()=>bind(["r"],r=>svg(170,`<circle class="f" cx="160" cy="85" r="${r*11}"/>`+line(160,85,160+r*11,85,"a")+`<circle cx="160" cy="85" r="3"/>`+txt(150,82,"M"))+`<p class="res">r = ${r} cm · d = ${2*r} cm</p>`)}},
"III.4":{a:"Wie weit ist die Tür offen? Genau das ist ein Winkel.",
 w:["Miss einen Winkel.","Nullpunkt vom Geodreieck auf den Scheitel.","Lange Kante auf einen Schenkel.","Erst schätzen: spitz oder stumpf?","Auf der passenden Skala ablesen."],
 x:{html:range("g","Winkel in Grad",0,360,50,5)+'<div id="out"></div>',run:()=>bind(["g"],g=>{const r=g*Math.PI/180,p=(a,R)=>`${160+R*Math.cos(a)} ${90-R*Math.sin(a)}`,arc=g%360?`<path class="a" d="M${p(0,35)}A35 35 0 ${g>180?1:0} 0 ${p(r,35)}"/>`:g?'<circle class="a" cx="160" cy="90" r="35"/>':"";return svg(180,line(160,90,240,90)+line(160,90,160+80*Math.cos(r),90-80*Math.sin(r))+arc)+`<p class="res">${g}°: ${g===0?"Nullwinkel":g<90?"spitz":g===90?"recht":g<180?"stumpf":g===180?"gestreckt":g<360?"überstumpf":"Vollwinkel"}</p>`})}},
"III.5":{a:"Fenster, Fliese, Drachen am Himmel: Vierecke sind überall.",
 w:["Welches Viereck ist das?","Sind Seiten parallel?","Sind alle Seiten gleich lang?","Gibt es rechte Winkel?","Aus den Antworten folgt der Name."],
 x:{html:'<p>Was weißt du über dein Viereck?</p><div class="chips"><button data-f="g">alle Seiten gleich lang</button><button data-f="r">4 rechte Winkel</button></div><div id="out"></div>',run:()=>{const on={g:false,r:false};const draw=()=>{const [n,d]=on.g&&on.r?["Quadrat",'M110 20h100v100h-100z']:on.g?["Raute",'M160 10l70 60-70 60-70-60z']:on.r?["Rechteck",'M80 30h160v80h-160z']:["Irgendein Viereck",'M90 30l130-10 30 90-190 20z'];el("#out").innerHTML=svg(140,`<path class="f a" d="${d}"/>`)+`<p class="res">${n}</p>`};view.querySelectorAll("[data-f]").forEach(b=>b.onclick=()=>{on[b.dataset.f]=!on[b.dataset.f];b.classList.toggle("yes",on[b.dataset.f]);draw()});draw()}}}
};

/* ---------- Kapitel IV–VI: Ergänzungen nach dem Buch (Merksätze, Beispiele, weitere Aufgaben) ---------- */
const BUCH={
"IV.1":{p:["<b>Gleichungen</b> wie x · 7 = 112 löst du durch Probieren oder mit der <b>Umkehraufgabe</b>: x = 112 : 7 = 16.","Beim Teilen kann ein <b>Rest</b> bleiben: 21 : 5 = 4 Rest 1."],b:[["6 + 6 + 5 + 5 + 7 + 7","= 2 · 6 + 2 · 5 + 2 · 7 = 36"]],
 g:()=>{const a=R(3,9),x=R(6,19);return R(0,1)?N(`x · ${a} = ${a*x}. Wie groß ist x?`,x,[a*x-a,x+1,a*x*a]):N(`x : ${a} = ${x}. Wie groß ist x?`,a*x,[x-a,x+a,a*x+a])}},
"IV.2":{p:["Geht die Division nicht auf, bleibt ein Rest. Er ist immer <b>kleiner als der Divisor</b>.","Probe: Ergebnis mal Divisor (plus Rest) ergibt wieder den Dividenden."],b:[["586 · 73","= 586 · 70 + 586 · 3 = 41 020 + 1 758 = 42 778"],["852 : 6","= 142, Probe: 142 · 6 = 852"]],
 g:()=>{const d=R(4,9),q=R(12,60),r=R(1,d-1),n=d*q+r;return T(`${n} : ${d} = ?`,`${q} Rest ${r}`,[`${q+1} Rest ${r}`,`${q} Rest ${r+1}`,`${q-1} Rest ${r}`,`${q+10} Rest ${r}`])}},
"IV.3":{p:["<b>Klammerregel:</b> Was in Klammern steht, wird zuerst gerechnet.","Die <b>zuletzt</b> ausgeführte Rechnung gibt dem Term den Namen (Summe, Differenz, Produkt, Quotient).","<b>Textaufgabe:</b> lesen, Gesuchtes und Gegebenes notieren, Term aufstellen, rechnen, prüfen, Antwortsatz."],b:[["2 · 51 − 51 : 3","= 102 − 17 = 85 (eine Differenz)"],["2 · [3 · (4 + 9) − 8]","= 2 · [39 − 8] = 62, innerste Klammer zuerst"]],
 g:()=>{const a=R(2,9),b=R(2,9),c=R(2,9),[t,n]=P([[`${a} · ${b} + ${c}`,"Summe"],[`${a} · (${b} + ${c})`,"Produkt"],[`${a*b} − ${b} : ${b}`,"Differenz"],[`(${a*c} + ${c}) : ${c}`,"Quotient"]]);return T(`Welche Art Term ist ${t}?`,n,["Summe","Differenz","Produkt","Quotient"])}},
"IV.4":{p:["Auch beim Teilen hilft das Distributivgesetz: (a + b) : c = a : c + b : c","<b>Ausmultiplizieren:</b> Klammer auflösen. <b>Ausklammern:</b> den gemeinsamen Faktor vor die Klammer ziehen."],b:[["235 · 5 − 35 · 5","= (235 − 35) · 5 = 200 · 5 = 1000"],["168 : 7","= 140 : 7 + 28 : 7 = 24"]],
 g:()=>{const f=R(3,9),a=R(21,79),b=100-a;return R(0,1)?N(`${a} · ${f} + ${b} · ${f} = ?`,100*f,[100*f+f,a*f+b,100+f]):N(`${f*20+f*3} : ${f} = ?`,23,[20,26,203])}},
"IV.5":{p:["<b>Potenzieren kommt vor</b> Multiplizieren und Dividieren.","<b>Zehnerpotenzen:</b> 10⁵ = 100 000, also 600 000 000 = 6 · 10⁸.","Jede Zahl größer als 1 ist eine Primzahl oder lässt sich eindeutig in Primzahlen zerlegen."],b:[["7² + 5 · 3³","= 49 + 5 · 27 = 184"]],
 g:()=>{if(R(0,1)){const n=R(11,20);return N(`${n}² = ?`,n*n,[2*n,n*n+n,n*n-10])}const a=R(2,5),b=R(2,4);return N(`${a} · ${b}² = ?`,a*b*b,[(a*b)**2,a*b*2,a+b*b])}},
"IV.6":{p:["<b>Regelmäßiges Baumdiagramm:</b> Von jedem Verzweigungspunkt gehen gleich viele Äste aus. Nur dann darfst du einfach malnehmen.","Sonst (unregelmäßig) zählst du die Wege."],b:[["4 T-Shirts, 2 Hosen, 3 Pullover","4 · 2 · 3 = 24 Möglichkeiten"]]},
"IV.7":{p:["<b>Achtung bei Potenzen:</b> −2⁴ = −16, aber (−2)⁴ = +16.","a · 0 = 0 gilt auch für negative Zahlen."],b:[["(−2)⁴","= (−2) · (−2) · (−2) · (−2) = +16"]],
 g:()=>{const [t,a]=P([["(−2)<sup>4</sup>",16],["−2<sup>4</sup>",-16],["(−3)<sup>3</sup>",-27],["(−5)<sup>2</sup>",25],["−5<sup>2</sup>",-25],["(−1)<sup>7</sup>",-1],["(−10)<sup>4</sup>",10000]]);return N(`${t} = ?`,a,[-a,a*2,a/2|0])}},
"IV.8":{p:["0 : a = 0, aber durch 0 teilen geht nie.","Rechenzeichen und Vorzeichen dürfen nicht direkt hintereinander stehen: 15 : (−5), nicht 15 : −5."],b:[["(−57) : 0","nicht berechenbar"]]},
"IV.9":{p:["Kommutativ-, Assoziativ- und Distributivgesetz gelten auch für ganze Zahlen."],b:[["3 + 5 · (−8)","= 3 + (−40) = −37"],["(3 + 5) · (−8)","= −24 − 40 = −64"]]},
"V.1":{p:["Grundeinheiten: <b>Meter</b> (Länge), <b>Kilogramm</b> (Masse), <b>Euro</b> (Geld), <b>Sekunde</b> (Zeit).","Größe = <b>Maßzahl · Maßeinheit</b>, zum Beispiel 3 · 1 kg = 3 kg."]},
"V.2":{p:["Die <b>Einheitentafel</b> hilft beim Komma: 5,703 km = 5703 m.","Bruchteile: ½ m = 50 cm, ¼ m = 25 cm, ¾ m = 75 cm."],b:[["1,73 km in m","= 1730 m"],["3456 cm in m","= 34,56 m"]],
 g:()=>{const [t,a,u]=P([["½ m",50,"cm"],["¼ m",25,"cm"],["¾ m",75,"cm"],["½ km",500,"m"],["¼ km",250,"m"],["¾ km",750,"m"]]);return N(`${t} = ? ${u}`,a,[a*10,a+5,u==="cm"?100-a+10:1000-a+100]," "+u)}},
"V.3":{p:["<b>Größe : Zahl</b> ergibt eine Größe, <b>Größe : Größe</b> ergibt eine Zahl.","Kommazahlen zuerst in eine kleinere Einheit umwandeln."],b:[["180 cm : 12","= 15 cm (Länge eines Teils)"],["180 cm : 45 cm","= 4 (Anzahl der Teile)"]],
 g:()=>{const t=R(2,9),n=R(3,9),l=t*5;return R(0,1)?N(`Ein ${l*n} cm langes Brett wird in ${l} cm lange Teile gesägt. Wie viele Teile?`,n,[n+1,n-1,l]):N(`Ein ${l*n} cm langes Brett wird in ${n} gleiche Teile gesägt. Wie lang ist ein Teil?`,l,[n,l+5,l*n-n]," cm")}},
"V.4":{p:["Das Zeichen <b>≙</b> heißt „entspricht“.","Passt es, kannst du direkt auf ein Vielfaches schließen: 150 Blatt ≙ 750 g, also 450 Blatt ≙ 750 g · 3."],b:[["12 Flaschen kosten 18 €. 8 Flaschen?","4 Flaschen ≙ 6 € → 8 Flaschen ≙ 12 €"]]},
"V.5":{p:["<b>1 : 200</b> ist eine Verkleinerung, <b>200 : 1</b> eine Vergrößerung."],b:[["1 : 25 000, auf der Karte 30 cm","30 · 25 000 cm = 750 000 cm = 7,5 km"]]},
"V.6":{p:["Bruchteile: ½ kg = 500 g, ¼ kg = 250 g, ¾ kg = 750 g.","1 Zentner = 50 kg."],b:[["4 kg 25 g in kg","= 4,025 kg"]],
 g:()=>{const [t,a,u]=P([["½ kg",500,"g"],["¼ kg",250,"g"],["¾ kg",750,"g"],["½ t",500,"kg"],["2 Zentner",100,"kg"],["3 Pfund",1500,"g"]]);return N(`${t} = ? ${u}`,a,[a*10,a/10,a+250]," "+u)}},
"V.7":{p:["Bruchteile: ½ h = 30 min, ¼ h = 15 min, ¾ h = 45 min.","Beim Addieren: 60 s werden 1 min, 60 min werden 1 h."],b:[["47 min 50 s + 38 min 42 s","= 85 min 92 s = 1 h 26 min 32 s"]],
 g:()=>{const h=R(1,7),m=R(5,55);return N(`${h} h ${m} min = ? min`,h*60+m,[h*100+m,h*60-m,(h+1)*60+m]," min")}},
"VI.1":{p:["Der Flächeninhalt besteht aus <b>Maßzahl</b> und <b>Flächeneinheit</b>, zum Beispiel 12 Kästchen.","Schiefe Figuren: Teile abschneiden und woanders ansetzen."]},
"VI.2":{p:["Ein Quadrat mit 1 cm Seitenlänge hat 1 cm², mit 10 m Seitenlänge 1 a, mit 100 m Seitenlänge 1 ha."],b:[["4 a in m²","= 400 m²"],["12 a 2 m²","= 1202 m²"]],
 g:()=>{const a=R(2,12),b=R(1,9);return N(`${a} a ${b} m² = ? m²`,a*100+b,[a*10+b,a*1000+b,a+b]," m²")}},
"VI.3":{p:["Quadrat: A = a², U = 4 · a","Länge und Breite müssen dieselbe Einheit haben."],b:[["120 cm × 70 cm","A = 8400 cm² = 84 dm², U = 380 cm"]],
 g:()=>{const a=R(3,12),b=R(2,9);return R(0,1)?N(`Rechteck: A = ${a*b} cm², eine Seite ${a} cm. Wie lang ist die andere?`,b,[a*b-a,b+1,a]," cm"):N(`Quadrat mit U = ${4*a} cm. Flächeninhalt?`,a*a,[4*a,16*a*a,2*a]," cm²")}},
"VI.4":{p:["Drei Wege: (1) in Rechtecke <b>zerlegen</b>, (2) zerlegen und neu <b>zusammensetzen</b>, (3) zu einem Rechteck <b>ergänzen</b>.","Krumme Figuren bestimmst du <b>näherungsweise</b> mit Kästchen."]},
"VI.5":{p:["1. Vorderfläche in wahrer Größe zeichnen.","2. Kanten nach hinten schräg, parallel und verkürzt (oft 1 cm = 1 Kästchendiagonale).","3. Hintere Eckpunkte verbinden."]},
"VI.6":{p:["O = 2·a·b + 2·a·c + 2·b·c"],b:[["Würfel mit O = 1350 m²","eine Fläche: 1350 : 6 = 225 m², Kante 15 m"]],
 g:()=>{const a=R(2,12);return N(`Ein Würfel hat O = ${6*a*a} cm². Wie lang ist eine Kante?`,a,[a*a,a+1,6*a]," cm")}}
};
for(const x of topics()){const n=BUCH[x.key];if(!n)continue;const t=x.t;t.p.push(...n.p||[]);t.b.push(...n.b||[]);if(n.g){const alt=t.g,neu=n.g;t.g=()=>Math.random()<.4?neu():alt()}}

/* ---------- Extras für Kapitel IV–VI ---------- */
const out='<div id="out"></div>',res=t=>`<p class="res">${t}</p>`;
/* Kästchen-Bild: w Spalten, h Zeilen */
function kasten(w,h,farbe=()=>true){const s=Math.min(26,300/w,150/h),x0=160-w*s/2;let c="";for(let j=0;j<h;j++)for(let i=0;i<w;i++)c+=`<rect class="${farbe(i,j)?"f a":""}" x="${x0+i*s}" y="${6+j*s}" width="${s}" height="${s}"/>`;return svg(h*s+14,c)}
const regler=(felder,draw,extra="")=>({html:felder.map(f=>range(...f)).join("")+extra+out,run:()=>bind(felder.map(f=>f[0]),draw)});
const ex=(a,w,x)=>({a,w,x});
Object.assign(EXTRA,{
"IV.1":ex("Eierkartons: 3 Reihen mit je 6 Eiern sind 18 Eier. Verteilst du sie wieder auf 3 Reihen, bist du beim Teilen.",["Löse x · 8 = 96.","Gesucht ist die Zahl, die mal 8 genau 96 ergibt.","Umkehraufgabe: x = 96 : 8","x = 12","Probe: 12 · 8 = 96 ✓"],regler([["a","Reihen",1,10,3],["b","je Reihe",1,12,6]],(a,b)=>kasten(b,a)+res(`${a} · ${b} = ${a*b}`)+`<p>Umkehrung: ${a*b} : ${a} = ${b}</p>`)),
"IV.2":ex("Große Aufgaben zerlegst du in kleine Häppchen, Stelle für Stelle.",["Rechne 936 : 4.","9 : 4 = 2, Rest 1","13 : 4 = 3, Rest 1","16 : 4 = 4","Ergebnis: 234. Probe: 234 · 4 = 936 ✓"],regler([["a","1. Faktor",10,999,234],["b","2. Faktor",11,99,12]],(a,b)=>{const e=b%10,z=b-e;return `<p>${a} · ${z} = ${F(a*z)}</p><p>${a} · ${e} = ${F(a*e)}</p>`+res(`zusammen: ${F(a*b)}`)})),
"IV.3":ex("Wie im Straßenverkehr gibt es Vorfahrtsregeln: Klammern zuerst, dann Punkt vor Strich.",["Rechne 40 − 4 · (2 + 5).","Klammer zuerst: 2 + 5 = 7","Punkt vor Strich: 4 · 7 = 28","40 − 28 = 12","Der Term ist eine Differenz."],regler([["a","a",1,12,3],["b","b",1,12,4],["c","c",1,12,5]],(a,b,c)=>`<p>Ohne Klammer: ${a} + ${b} · ${c} = <b>${a+b*c}</b></p><p>Mit Klammer: (${a} + ${b}) · ${c} = <b>${(a+b)*c}</b></p>`)),
"IV.4":ex("4 Kisten mit 10 roten und 7 blauen Bällen: Du kannst alles zusammen zählen oder jede Farbe einzeln.",["Rechne 6 · 98 geschickt.","98 = 100 − 2","6 · 100 = 600","6 · 2 = 12","600 − 12 = 588"],regler([["a","Reihen",2,8,4],["b","rote je Reihe",1,12,10],["c","leere je Reihe",1,9,7]],(a,b,c)=>kasten(b+c,a,i=>i<b)+res(`${a} · (${b} + ${c}) = ${a*b} + ${a*c} = ${a*(b+c)}`))),
"IV.5":ex("Ein Gerücht: Du erzählst es 3 Freunden, jeder wieder 3. Das wächst als Potenz: 3, 9, 27, …",["Zerlege 72 in Primfaktoren.","72 = 8 · 9","8 = 2 · 2 · 2","9 = 3 · 3","72 = 2³ · 3²"],regler([["a","Basis",2,10,2],["e","Exponent",1,6,4]],(a,e)=>res(`${a}<sup>${e}</sup> = ${F(a**e)}`)+`<p>${Array(e).fill(a).join(" · ")}</p>`)),
"IV.6":ex("Morgens vor dem Schrank: Jedes T-Shirt kannst du mit jeder Hose anziehen.",["3 T-Shirts und 2 Hosen: Wie viele Outfits?","1. Entscheidung: 3 Äste (T-Shirt).","An jedem Ast 2 Äste (Hose).","Zähle die Enden: 6","Zählprinzip: 3 · 2 = 6"],regler([["a","T-Shirts",1,4,3],["b","Hosen",1,4,2]],(a,b)=>{let c="",n=a*b,k=0;for(let i=0;i<a;i++){const x=(i+.5)*320/a;c+=line(160,10,x,62)+txt(x,77,"T"+(i+1));for(let j=0;j<b;j++){const y=(k+++.5)*320/n;c+=line(x,84,y,132)+txt(y,148,"H"+(j+1))}}return svg(155,c)+res(`${a} · ${b} = ${n} Möglichkeiten`)})),
"IV.7":ex("Dreimal 5 € Schulden sind 15 € Schulden: 3 · (−5) = −15.",["Rechne (−7) · (−8).","Beträge malnehmen: 7 · 8 = 56","Beide Vorzeichen sind gleich (minus, minus).","Also plus: +56"],regler([["a","1. Faktor",-10,10,-3],["b","2. Faktor",-10,10,4]],(a,b)=>res(`${Z(a)} · ${Z(b)} = ${F(a*b||0)}`)+`<p>${!a||!b?"Mal 0 ergibt 0.":a>0===b>0?"Gleiche Vorzeichen → plus":"Verschiedene Vorzeichen → minus"}</p>`)),
"IV.8":ex("20 € Schulden auf 4 Freunde verteilt: Jeder hat 5 € Schulden.",["Rechne (−48) : (+6).","Beträge teilen: 48 : 6 = 8","Verschiedene Vorzeichen → minus","Ergebnis: −8","Probe: (−8) · 6 = −48 ✓"],regler([["q","Ergebnis",-10,10,-5],["d","geteilt durch",-9,9,4]],(q,d)=>d?res(`${Z(q*d||0)} : ${Z(d)} = ${F(q)}`)+`<p>Probe: ${Z(q)} · ${Z(d)} = ${F(q*d||0)}</p>`:res("Durch 0 geht nicht!"))),
"IV.9":ex("Wie beim Kochen: Die Reihenfolge der Schritte entscheidet, was herauskommt.",["Rechne 20 − 2 · (1 + 2)².","Klammer: 1 + 2 = 3","Potenz: 3² = 9","Punkt: 2 · 9 = 18","Strich: 20 − 18 = 2"],regler([["a","Startzahl (der Würfel)",-6,6,2]],a=>`<p>A: ${Z(a)} − 5 + 10 · (−2) = <b>${F(a-25)}</b></p><p>B: (${Z(a)} − 5 + 10) · (−2) = <b>${F((a+5)*-2||0)}</b></p>`)),
"V.1":ex("Ohne Meterstab misst du den Tisch in Handbreiten. Mit Einheiten bekommen alle dasselbe Ergebnis.",["Was bedeutet 5 kg?","5 ist die Maßzahl.","kg ist die Maßeinheit.","Das heißt: 5-mal 1 kg."],regler([["n","Wie oft passt 1 cm hinein?",1,12,5]],n=>svg(70,line(20,30,20+n*23,30,"a")+Array.from({length:n+1},(_,i)=>line(20+i*23,22,20+i*23,38)).join("")+txt(20+n*11.5,62,n+" cm"))+res(`${n} · 1 cm = ${n} cm`))),
"V.2":ex("Dein Daumen ist etwa 1 cm breit, ein großer Schritt etwa 1 m lang.",["Verwandle 17 dm in mm.","1 dm = 10 cm, also 17 dm = 170 cm","1 cm = 10 mm","170 cm = 1700 mm"],regler([["m","Länge in cm",1,1000,345]],m=>res(`${m} cm = ${F(m*10)} mm`)+`<p>= ${F(m/10)} dm = ${F(m/100)} m</p><p>= ${m/100|0} m ${m%100} cm</p>`)),
"V.3":ex("Ein Brett zersägen: Entweder fragst du „wie lang ist ein Teil?“ oder „wie viele Teile?“.",["Rechne 2 m − 3,4 dm.","Gleiche Einheit: 200 cm und 34 cm","200 cm − 34 cm = 166 cm","= 1,66 m"],regler([["l","Länge eines Teils in cm",5,60,45]],l=>`<p>Brett: 180 cm</p>`+res(`180 cm : ${l} cm = ${180/l|0}${180%l?" Teile, Rest "+180%l+" cm":" Teile"}`))),
"V.4":ex("Im Supermarkt: Weißt du, was 1 Flasche kostet, kannst du jede Anzahl ausrechnen.",["5 Stück Kuchen kosten 10,50 €. Was kosten 3?","5 Stück ≙ 10,50 €","1 Stück ≙ 10,50 € : 5 = 2,10 €","3 Stück ≙ 2,10 € · 3 = 6,30 €"],regler([["n","Anzahl Flaschen (12 kosten 18 €)",1,24,7]],n=>`<p>12 Flaschen ≙ 18 €</p><p>: 12 → 1 Flasche ≙ 1,50 €</p><p>· ${n} →</p>`+res(`${n} Flaschen ≙ ${(n*1.5).toFixed(2).replace(".",",")} €`))),
"V.5":ex("Eine Landkarte ist die Welt in Miniatur. Der Maßstab sagt, wie stark sie geschrumpft ist.",["Zwei Orte sind 12 km entfernt. Maßstab 1 : 20 000. Wie weit auf der Karte?","12 km = 1 200 000 cm","Teilen: 1 200 000 cm : 20 000","= 60 cm"],regler([["c","cm auf der Karte",1,20,4]],c=>`<p>Maßstab 1 : 25 000</p>`+res(`${c} cm ≙ ${F(c*250)} m`)+`<p>${c} · 25 000 cm = ${F(c*25000)} cm</p>`)),
"V.6":ex("1 Liter Milch wiegt etwa 1 kg, ein Auto etwa 1 t.",["Rechne 4,5 t − 2800 kg.","4,5 t = 4500 kg","4500 kg − 2800 kg = 1700 kg","= 1,7 t"],regler([["g","Masse in g",50,5000,1250,50]],g=>res(`${F(g)} g = ${F(g/1000)} kg`)+`<p>= ${g/1000|0} kg ${g%1000} g</p>`)),
"V.7":ex("Die Uhr zählt in 60er-Schritten, nicht in 100ern. Das kommt von den Babyloniern.",["Wie lange von 7:55 Uhr bis 9:20 Uhr?","Bis 8:00 Uhr: 5 min","Von 8:00 bis 9:20: 1 h 20 min","Zusammen: 1 h 25 min"],regler([["m","Minuten",0,600,145,5]],m=>res(`${m} min = ${m/60|0} h ${m%60} min`)+`<p>= ${F(m*60)} s</p>`)),
"VI.1":ex("Fliesen legen: Wer mehr gleich große Fliesen braucht, hat die größere Terrasse.",["Wie groß ist eine Figur mit 15 ganzen und 2 halben Kästchen?","Zwei halbe ergeben ein ganzes.","15 + 1 = 16","Flächeninhalt: 16 Kästchen"],regler([["w","Breite",1,10,6],["h","Höhe",1,6,3]],(w,h)=>kasten(w,h)+res(`${w*h} Kästchen`))),
"VI.2":ex("1 cm² ist etwa eine Würfelseite, 1 dm² eine Handfläche, 1 m² ein Tafelflügel.",["Schreibe 7,5 a in m².","1 a = 100 m²","7,5 · 100 = 750","7,5 a = 750 m²"],regler([["n","Fläche in dm²",1,50,3]],n=>res(`${n} dm² = ${F(n*100)} cm²`)+`<p>= ${F(n*10000)} mm² = ${F(n/100)} m²</p>`)),
"VI.3":ex("Der Umfang ist der Zaun um den Garten, der Flächeninhalt der Rasen darin.",["Rechteck: 16 cm × 9 cm. Welches Quadrat ist gleich groß?","A = 16 · 9 = 144 cm²","144 = 12 · 12","Das Quadrat hat a = 12 cm und U = 48 cm."],regler([["a","Länge a in cm",1,12,6],["b","Breite b in cm",1,8,2]],(a,b)=>kasten(a,b)+res(`A = ${a*b} cm² · U = ${2*(a+b)} cm`)+`<p>${a===b?"Das ist ein Quadrat.":""}</p>`)),
"VI.4":ex("Wie beim Puzzeln: Ein abgeschnittenes Stück woanders anlegen ändert die Größe nicht.",["L-Figur: 6 × 4 cm, eine Ecke 2 × 2 cm fehlt.","Ergänzen: großes Rechteck 6 · 4 = 24 cm²","Fehlendes Stück: 2 · 2 = 4 cm²","24 − 4 = 20 cm²"],regler([["c","fehlende Ecke: Breite",1,7,3],["d","fehlende Ecke: Höhe",1,4,2]],(c,d)=>kasten(8,5,(i,j)=>!(i>=8-c&&j<d))+res(`40 − ${c*d} = ${40-c*d} Kästchen`))),
"VI.5":ex("Eine Pappschachtel aufschneiden und flach hinlegen: Das ist ihr Netz.",["Zeichne das Schrägbild eines Quaders.","Vorderfläche in wahrer Größe.","Kanten nach hinten schräg und verkürzt.","Hintere Ecken verbinden.","Unsichtbare Kanten stricheln."],regler([["a","Länge",2,8,5],["b","Tiefe",1,6,3],["c","Höhe",1,5,3]],(a,b,c)=>{const s=20,x=60,y=150,w=a*s,h=c*s,t=b*s*.35,p=(d)=>`<path d="${d}"/>`;return svg(165,p(`M${x} ${y}h${w}v${-h}h${-w}z`)+p(`M${x} ${y-h}l${t} ${-t}h${w}l${-t} ${t}`)+p(`M${x+w} ${y}l${t} ${-t}v${-h}`)+`<path class="a" style="stroke-dasharray:5 4" d="M${x} ${y}l${t} ${-t}h${w}M${x+t} ${y-t}v${-h}"/>`)+`<p>Gestrichelt: die 3 verdeckten Kanten.</p>`})),
"VI.6":ex("Ein Geschenk einpacken: Das Papier muss alle 6 Seiten bedecken.",["Quader: 7,5 cm × 4 cm × 1,5 cm. Oberfläche?","In mm: 75, 40, 15","2 · 75 · 40 = 6000 mm²","2 · 75 · 15 = 2250 mm², 2 · 40 · 15 = 1200 mm²","Zusammen 9450 mm² = 94 cm² 50 mm²"],regler([["a","a in cm",1,10,4],["b","b in cm",1,10,3],["c","c in cm",1,10,2]],(a,b,c)=>`<p>unten + oben: ${2*a*b} cm²</p><p>vorne + hinten: ${2*a*c} cm²</p><p>links + rechts: ${2*b*c} cm²</p>`+res(`O = ${2*(a*b+a*c+b*c)} cm²`)))
});

/* Koordinatengitter zum Antippen. min = 0 oder -4 */
function board(host,min,onPick){
 const max=min?4:6,n=max-min,s=260/n,X=v=>30+(v-min)*s,Y=v=>270-(v-min)*s;
 const draw=(mark,cls)=>{let c="";for(let v=min;v<=max;v++){c+=`<g opacity=".25">${line(X(v),10,X(v),270)+line(30,Y(v),290,Y(v))}</g>`;if(v)c+=txt(X(v),Y(0)+16,F(v))+txt(X(0)-12,Y(v)+4,F(v))}
  c+=line(30,Y(0),300,Y(0))+line(X(0),270,X(0),4)+txt(X(0)-10,Y(0)+16,"0")+txt(308,Y(0)-6,"x")+txt(X(0)+12,12,"y");
  if(mark)c+=`<circle class="a ${cls}" cx="${X(mark[0])}" cy="${Y(mark[1])}" r="8"/>`;
  host.querySelector(".grid").innerHTML=`<svg viewBox="0 0 320 290">${c}</svg>`;};
 host.innerHTML='<div class="fig grid"></div><p class="res"></p>';draw();
 host.querySelector(".grid").onclick=e=>{const r=host.querySelector("svg").getBoundingClientRect(),vx=(e.clientX-r.left)*320/r.width,vy=(e.clientY-r.top)*290/r.height,x=Math.round((vx-30)/s)+min,y=Math.round((270-vy)/s)+min;if(x<min||x>max||y<min||y>max)return;draw([x,y],"f");const m=onPick&&onPick(x,y);if(typeof m==="string")host.querySelector(".res").textContent=m};
 return draw;
}

/* Themenseite erweitern */
const plainTopic=topic;
topic=function(key){
 plainTopic(key);const x=EXTRA[key],warn=el(".card.warn");if(!x||!warn)return;
 el(".card.kurz").insertAdjacentHTML("afterend",`<div class="card idea"><h3>💡 Stell dir vor</h3>${x.a}</div>`);
 warn.insertAdjacentHTML("beforebegin",`<div class="card"><h3>👣 Schritt für Schritt</h3><b>${x.w[0]}</b><ol id="steps"></ol><button class="btn alt" id="more">Ersten Schritt zeigen</button></div><div class="card play"><h3>🕹 Ausprobieren</h3>${x.x.html}</div>`);
 let i=1;el("#more").onclick=()=>{el("#steps").insertAdjacentHTML("beforeend",`<li>${x.w[i++]}</li>`);if(i>=x.w.length)el("#more").remove();else el("#more").textContent="Nächster Schritt"};
 x.x.run();
 /* Beispiele erst selbst überlegen */
 view.querySelectorAll(".ex span").forEach(s=>{const b=document.createElement("button");b.className="reveal";b.textContent="Lösung zeigen";s.hidden=true;s.before(b);b.onclick=()=>{s.hidden=false;b.remove()}});
};

/* ---------- Neue Spiele (nur mit durchgenommenen Themen) ---------- */
const done=()=>ALL.filter((x,i)=>i<=stand.pos);
const head=(title,info="")=>`<button class="back" data-go="">✕ Beenden</button><div class="hud"><span>${title}</span><span id="info">${info}</span></div>`;
function finish(icon,title,text,again,xp){addXP(xp);show(`<div class="card center"><div class="big">${icon}</div><h2>${title}</h2><p>${text}</p><p><b>+${xp} XP</b></p><button class="btn" id="again">Nochmal</button><button class="btn alt" data-go="">Zurück</button></div>`);el("#again").onclick=again;confetti();}

const GAMES={
zeit(){
 const list=plan(done());let k=0,score=0,left=60,task,truth,locked=false;
 show(head("⏱ Stimmt das?")+`<div class="bar"><i id="time" style="width:100%"></i></div><div class="card q"><div id="qq"></div></div><div class="opts"><button class="opt" id="yes">✓ Stimmt</button><button class="opt" id="no">✕ Falsch</button></div><p class="center res" id="msg"></p>`);
 const next=()=>{task=list[k++%list.length].t.g();truth=Math.random()<.5;const shown=truth?task.a:P(task.o.filter(o=>o!==task.a));el("#qq").innerHTML=`${task.q}<br><span class="claim">Antwort: ${shown}</span>`;el("#info").textContent=`⭐ ${score} · ${left} s`;locked=false};
 const pick=v=>{if(locked)return;locked=true;const ok=v===truth;if(ok)score++;else left=Math.max(0,left-3);el("#msg").textContent=ok?"✓ Richtig":`✕ Die richtige Antwort ist ${task.a} (−3 s)`;setTimeout(()=>{if(el("#msg")&&left>0)next()},ok?300:1200)};
 el("#yes").onclick=()=>pick(true);el("#no").onclick=()=>pick(false);next();
 window.tick=setInterval(()=>{left=Math.max(0,left-1);el("#time").style.width=left/.6+"%";el("#info").textContent=`⭐ ${score} · ${left} s`;if(!left){clearInterval(window.tick);finish("⏱","Zeit um!",`${score} richtig in 60 Sekunden.`,GAMES.zeit,score*5)}},1000);
},
memory(){
 const list=done(),pairs=[],used=new Set;
 for(let limit=40;pairs.length<6&&limit<400;limit+=40)for(let i=0;i<150&&pairs.length<6;i++){const t=P(list).t.g();if(t.q.length<=limit&&!used.has(t.a)&&!used.has(t.q)){used.add(t.a);used.add(t.q);pairs.push(t)}}
 const cards=mix(pairs.flatMap((t,i)=>[{i,t:t.q},{i,t:t.a}]));let first=null,moves=0,found=0,busy=false;
 show(head("🃏 Memory","0 Züge")+`<p>Finde zu jeder Aufgabe die Lösung.</p><div class="memo">${cards.map((c,k)=>`<button data-k="${k}" aria-label="Karte ${k+1}">?</button>`).join("")}</div>`);
 el(".memo").onclick=e=>{const b=e.target.closest("button");if(!b||busy||b.classList.contains("open"))return;b.classList.add("open");b.innerHTML=cards[b.dataset.k].t;if(!first){first=b;return}
  moves++;el("#info").textContent=`${moves} Züge`;const a=first;first=null;
  if(cards[a.dataset.k].i===cards[b.dataset.k].i){a.classList.add("hit");b.classList.add("hit");if(++found===pairs.length)setTimeout(()=>{if(el(".memo"))finish("🃏","Alle Paare gefunden!",`Du hast ${moves} Züge gebraucht.`,GAMES.memory,Math.max(20,120-moves*5))},700)}
  else{busy=true;setTimeout(()=>{for(const c of [a,b]){c.classList.remove("open");c.textContent="?"}busy=false},1300)}};
},
ordnen(){
 let round=0,mistakes=0;const neg=stand.pos>=4;
 const next=()=>{const s=new Set;while(s.size<6)s.add(neg?R(-30,30):R(1,999));const sorted=[...s].sort((a,b)=>a-b);let i=0;
  show(head("🔢 Ordnen",`Runde ${round+1} / 3`)+`<p>Tippe von der <b>kleinsten</b> zur <b>größten</b> Zahl.</p><div class="tiles big2">${[...s].map(v=>`<button data-v="${v}">${F(v)}</button>`).join("")}</div><p class="res center" id="seq"></p>`);
  el(".tiles").onclick=e=>{const b=e.target.closest("button");if(!b||b.disabled)return;if(+b.dataset.v!==sorted[i]){mistakes++;b.classList.remove("wrong");b.offsetWidth;b.classList.add("wrong");return}b.disabled=true;b.classList.remove("wrong");i++;el("#seq").textContent=sorted.slice(0,i).map(F).join(" < ");if(i===6)setTimeout(()=>{if(!el("#seq"))return;++round<3?next():finish("🔢","Sortiert!",`${mistakes} Fehler in 3 Runden.`,GAMES.ordnen,Math.max(20,90-mistakes*10))},800)}};
 next();
},
schatz(){
 let round=0,hits=0;const min=stand.pos>=4?-4:0;
 const next=()=>{const goal=[R(min,min?4:6),R(min,min?4:6)];let open=true;
  show(head("🏴‍☠ Schatzsuche",`${round+1} / 5`)+`<div class="card center">Der Schatz liegt bei <b class="res">S(${F(goal[0])}|${F(goal[1])})</b></div><div class="card"><div id="map"></div><button class="btn" id="nx" hidden>Weiter →</button></div>`);
  const draw=board(el("#map"),min,(x,y)=>{if(!open)return;open=false;const ok=x===goal[0]&&y===goal[1];if(ok)hits++;setTimeout(()=>{if(!el("#map"))return;if(!ok)draw(goal,"");el("#map .res").textContent=ok?"💰 Gefunden!":`Daneben! Du warst bei (${F(x)}|${F(y)}). Der Kreis zeigt den Schatz.`},0);el("#map").querySelector(".grid").style.pointerEvents="none";el("#nx").hidden=false});
  el("#nx").onclick=()=>++round<5?next():finish("💰",`${hits} von 5 Schätzen`,"Erst nach rechts oder links, dann nach oben oder unten.",GAMES.schatz,hits*20);};
 next();
}};
