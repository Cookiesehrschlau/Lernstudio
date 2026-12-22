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
 x:{html:range("t","Temperatur in °C",-20,30,-6)+'<div id="out"></div>',run:()=>bind(["t"],t=>`<p class="res">${t<=-10?"🥶":t<0?"❄️":t===0?"🧊":t<18?"🌤️":"🥵"} ${F(t)} °C</p>`+jump(0,t,-20,30)+`<p>Gegenzahl: <b>${F(-t||0)}</b> · ${t<0?"unter null (negativ)":t>0?"über null (positiv)":"weder positiv noch negativ"}</p>`)}},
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
 warn.insertAdjacentHTML("beforebegin",`<div class="card"><h3>👣 Schritt für Schritt</h3><b>${x.w[0]}</b><ol id="steps"></ol><button class="btn alt" id="more">Ersten Schritt zeigen</button></div><div class="card play"><h3>🕹️ Ausprobieren</h3>${x.x.html}</div>`);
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
 show(head("⏱️ Stimmt das?")+`<div class="bar"><i id="time" style="width:100%"></i></div><div class="card q"><div id="qq"></div></div><div class="opts"><button class="opt" id="yes">✓ Stimmt</button><button class="opt" id="no">✕ Falsch</button></div><p class="center res" id="msg"></p>`);
 const next=()=>{task=list[k++%list.length].t.g();truth=Math.random()<.5;const shown=truth?task.a:P(task.o.filter(o=>o!==task.a));el("#qq").innerHTML=`${task.q}<br><span class="claim">Antwort: ${shown}</span>`;el("#info").textContent=`⭐ ${score} · ${left} s`;locked=false};
 const pick=v=>{if(locked)return;locked=true;const ok=v===truth;if(ok)score++;else left=Math.max(0,left-3);el("#msg").textContent=ok?"✓ Richtig":`✕ Die richtige Antwort ist ${task.a} (−3 s)`;setTimeout(()=>{if(el("#msg")&&left>0)next()},ok?300:1200)};
 el("#yes").onclick=()=>pick(true);el("#no").onclick=()=>pick(false);next();
 window.tick=setInterval(()=>{left=Math.max(0,left-1);el("#time").style.width=left/.6+"%";el("#info").textContent=`⭐ ${score} · ${left} s`;if(!left){clearInterval(window.tick);finish("⏱️","Zeit um!",`${score} richtig in 60 Sekunden.`,GAMES.zeit,score*5)}},1000);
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
  show(head("🏴‍☠️ Schatzsuche",`${round+1} / 5`)+`<div class="card center">Der Schatz liegt bei <b class="res">S(${F(goal[0])}|${F(goal[1])})</b></div><div class="card"><div id="map"></div><button class="btn" id="nx" hidden>Weiter →</button></div>`);
  const draw=board(el("#map"),min,(x,y)=>{if(!open)return;open=false;const ok=x===goal[0]&&y===goal[1];if(ok)hits++;setTimeout(()=>{if(!el("#map"))return;if(!ok)draw(goal,"");el("#map .res").textContent=ok?"💰 Gefunden!":`Daneben! Du warst bei (${F(x)}|${F(y)}). Der Kreis zeigt den Schatz.`},0);el("#map").querySelector(".grid").style.pointerEvents="none";el("#nx").hidden=false});
  el("#nx").onclick=()=>++round<5?next():finish("💰",`${hits} von 5 Schätzen`,"Erst nach rechts oder links, dann nach oben oder unten.",GAMES.schatz,hits*20);};
 next();
}};
