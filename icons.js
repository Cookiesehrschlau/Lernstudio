"use strict";
/* Eigene Symbole für die Leiste unten. Der Kalender zeigt immer den heutigen Tag. */
(function(root){
const svg=s=>`<svg viewBox="0 0 32 32" aria-hidden="true">${s}</svg>`;
const fest={
 start:svg('<path d="M5 15h22v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2Z" fill="#ffd257"/><path d="M2 15 16 3l14 12a1.8 1.8 0 0 1-1.200 3.200H3.200A1.800 1.800 0 0 1 2 15Z" fill="#ff5a4f"/><rect x="12.500" y="19" width="7" height="10" rx="2" fill="#a5561d"/><circle cx="17.500" cy="24.500" r="1" fill="#ffd257"/>'),
 pfad:svg('<path d="M8 27c14 0 16-6 8-10S10 7 24 6" fill="none" stroke="#c9d2e3" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 6"/><circle cx="7" cy="26" r="5" fill="#58cc02"/><circle cx="7" cy="25" r="2" fill="#fff"/><path d="M24 1a7 7 0 0 1 7 7c0 5-7 11-7 11S17 13 17 8a7 7 0 0 1 7-7Z" fill="#1cb0f6"/><circle cx="24" cy="8" r="2.800" fill="#fff"/>'),
 uebung:svg('<rect x="8" y="13.500" width="16" height="5" rx="2" fill="#8796ad"/><rect x="2" y="9" width="6" height="14" rx="3" fill="#1cb0f6"/><rect x="24" y="9" width="6" height="14" rx="3" fill="#1cb0f6"/><rect x="7" y="6" width="6" height="20" rx="3" fill="#2e8fe0"/><rect x="19" y="6" width="6" height="20" rx="3" fill="#2e8fe0"/><rect x="8.500" y="8" width="2" height="6" rx="1" fill="#8ed8ff"/>'),
 schach:svg('<circle cx="16" cy="8" r="6" fill="#8b5cf6"/><path d="M11 13h10l-1.500 3c.500 4 2 6.500 4 8.500h-15c2-2 3.500-4.500 4-8.500Z" fill="#a06bff"/><rect x="6" y="23.500" width="20" height="6" rx="3" fill="#7441d9"/><circle cx="14" cy="6" r="1.800" fill="#d9c7ff"/>'),
 shop:svg('<path d="M8 4h16l7 9-15 17L1 13Z" fill="#1cb0f6"/><path d="M8 4 11 13 16 4l5 9 3-9Z" fill="#8ee0ff"/><path d="M1 13h30L16 30Z" fill="#1899d6"/><path d="M11 13h10l-5 17Z" fill="#4cc4fa"/>')
};
const MONATE=["JAN","FEB","MÄR","APR","MAI","JUN","JUL","AUG","SEP","OKT","NOV","DEZ"];
const kalender=(d=new Date())=>svg(`<rect x="2" y="4" width="28" height="26" rx="6" fill="#d9deea"/><rect x="2" y="3" width="28" height="25" rx="6" fill="#fff" stroke="#d9deea"/><path d="M2 9a6 6 0 0 1 6-6h16a6 6 0 0 1 6 6v3H2Z" fill="#ff4b4b"/><text x="16" y="10.300" text-anchor="middle" font-size="7.500" font-weight="900" fill="#fff" font-family="system-ui,sans-serif">${MONATE[d.getMonth()]}</text><text x="16" y="24.500" text-anchor="middle" font-size="13.500" font-weight="900" fill="#3c4356" font-family="system-ui,sans-serif">${d.getDate()}</text>`);
root.Symbole={...fest,kalender};
})(window);
