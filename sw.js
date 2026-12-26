/* Immer zuerst das Netz (damit Updates sofort kommen), ohne Netz die gespeicherte Kopie */
const CACHE="lernstudio";
/* beim ersten Besuch alles speichern */
const FILES=["breakout.js","block.js","flug.js","tictactoe.js","ton.js","symbole.css","symbole.ttf","kompat.css","spiele.html","spiele.js","icons.js","feste.js","app.css","apple-touch-icon.png","chess-core.js","chess-engine.js","chesscom.js","duo.css","duo.js","einstellungen.js","figuren.css","figuren.js","grammar.json","grammatik-uebungen.js","icon-192.png","icon-512.png","icon-maskable-512.png","icon.svg","index.html","manifest.webmanifest","mathe-extra.js","mathe-train.js","mathe.html","note.js","pfad.html","pfad.js","premove.js","profil.js","schach.html","schach.js","sf.js","spiel.css","spiel.js","stockfish.js","stockfish.wasm","trainer.css","trainer.js","uebung.html","version.js","vocab.json","vokabeln.js"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(FILES.map(f=>c.add(f)))))});
self.addEventListener("activate",e=>e.waitUntil(clients.claim()));
self.addEventListener("fetch",e=>{
 const r=e.request;
 if(r.url.includes("/ton/")||r.method!=="GET"||new URL(r.url).origin!==location.origin)return;
 e.respondWith(fetch(r,{cache:"no-cache"}).then(res=>{if(res.status===200){const copy=res.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(r,copy)))}return res})
  .catch(async()=>await caches.match(r)||await caches.match(r,{ignoreSearch:true})||Response.error()));
});
