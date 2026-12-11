// spaeteinstieg.js — nachtraeglicher Saisoneinstieg (erstes Rennen > Rennen 1, vorher schon gefahren) real (F1DB) gegen einen
// Spielstand-Export (NDJSON). Aufruf: node tests/spaeteinstieg.js tests/output/<export>.json
// Befund BEFUNDE.md 10.12.2026 „Ersatzfahrer-Karussell“.
// Nachtraeglicher Saisoneinstieg (Ersatzfahrer-Spur): erstes Rennen der Saison > Rennen 1, vorher schon gefahren.
const fs=require('fs');
function auswerten(saisons, label){ // saisons: [{year, rennen:[[driverIds]...]}], wins: map
  const gefahren=new Set(), spaet={}, jahre={};
  for(const s of saisons.sort((a,b)=>a.year-b.year)){
    const erst={};
    s.rennen.forEach((ids,i)=>ids.forEach(d=>{if(!(d in erst))erst[d]=i;}));
    for(const [d,i] of Object.entries(erst)){ if(i>0&&gefahren.has(d)){spaet[d]=(spaet[d]||0)+1;(jahre[d]=jahre[d]||[]).push(s.year);} }
    Object.keys(erst).forEach(d=>gefahren.add(d));
  }
  const n=saisons.length, h={}; for(const v of Object.values(spaet)) h[v>=3?'3+':v]=(h[v>=3?'3+':v]||0)+1;
  return {n, faelle:Object.values(spaet).reduce((a,b)=>a+b,0), h, spaet, jahre};
}
// --- real (ohne Indy 500), 1950-2025
const R=require(process.cwd()+'/f1db-json-splitted/f1db-races-race-results.json'), RA=require(process.cwd()+'/f1db-json-splitted/f1db-races.json');
const real={}; RA.filter(r=>!(r.grandPrixId==='indianapolis'&&r.year<=1960)).forEach(r=>{(real[r.year]=real[r.year]||{year:r.year,r:[]}).r.push(r)});
// NUR STARTS: F1DB-Rennergebnisse enthalten auch DNQ/DNPQ/DNS/DNP/EX (2.282 Zeilen) - das Spiel zaehlt nur Starter.
// Ohne diesen Filter zaehlte ein DNQ real als Auftritt (Messfalle 10.12.2026: 1983–90 real 4,13 statt 5,38).
const _NS=new Set(['DNQ','DNPQ','DNS','DNP','EX']);
const resBy={}; R.forEach(e=>{if(_NS.has(e.positionText))return;(resBy[e.raceId]=resBy[e.raceId]||[]).push(e.driverId)});
const realS=Object.values(real).map(y=>({year:y.year,rennen:y.r.sort((a,b)=>a.round-b.round).map(r=>resBy[r.id]||[])}));
const wins={}; R.filter(e=>e.positionNumber===1).forEach(e=>wins[e.driverId]=(wins[e.driverId]||0)+1);
const a=auswerten(realS,'real');
// --- Spielstand
const _f=process.argv[2]||'tests/output/F1RPG_2025_R3_2026-12-09.json';
const seasons=fs.readFileSync(_f,'utf8').split(/\r?\n/).filter(Boolean).map(JSON.parse).filter(x=>x._t==='season').map(x=>x.d);
const simS=seasons.map(s=>({year:s.year,rennen:(s.results||[]).filter(r=>!/Indianapolis 500/.test(r.rn||'')||s.year>1960).sort((x,y)=>(x.ri??0)-(y.ri??0)).map(r=>(r.res||[]).map(e=>e.d))}));
const b=auswerten(simS,'spiel');
const nm={}; seasons.forEach(s=>(s.drivers||[]).forEach(d=>nm[d.id]=d.name));
const simWins={}; seasons.forEach(s=>Object.entries(s.driverStandings||{}).forEach(([id,x])=>simWins[id]=(simWins[id]||0)+(x.wins||0)));
console.log('REAL 1950-2025:',a.n,'Saisons, Faelle',a.faelle,'=',(a.faelle/a.n).toFixed(2),'je Saison; Fahrer nach Anzahl',JSON.stringify(a.h));
console.log('  real 3+ mit Siegen:',Object.entries(a.spaet).filter(([d,v])=>v>=3&&wins[d]).map(([d,v])=>d+'('+v+'×, '+wins[d]+' Siege; '+a.jahre[d].join(',')+')').join(' · '));
console.log('SPIEL 1950-2024:',b.n,'Saisons, Faelle',b.faelle,'=',(b.faelle/b.n).toFixed(2),'je Saison; Fahrer nach Anzahl',JSON.stringify(b.h));
console.log('  spiel 3+:',Object.entries(b.spaet).filter(([d,v])=>v>=3).map(([d,v])=>(nm[d]||d)+'('+v+'×, '+(simWins[d]||0)+' Siege; '+b.jahre[d].join(',')+')').join(' · '));
// je Dekade: Faelle je Saison, und Fahrer mit >=3 Spaeteinstiegen ab 1980 + Siegerzahl
const dek=(r,ws,nmf)=>{const o={};for(const [d,ys] of Object.entries(r.jahre))ys.forEach(y=>{const k=Math.floor(y/10)*10;o[k]=(o[k]||0)+1});return o;};
const oa=dek(a), ob=dek(b);
console.log('Dekade  real/Saison  spiel/Saison');
for(const k of Object.keys(oa)){console.log(k, (oa[k]/10).toFixed(1), ob[k]!=null?(ob[k]/10).toFixed(1):'-');}
const ab80=(r)=>Object.entries(r.jahre).filter(([d,ys])=>ys.filter(y=>y>=1980).length>=3);
console.log('ab 1980, >=3 Spaeteinstiege – REAL:',ab80(a).map(([d,ys])=>d+'('+(wins[d]||0)+' Siege; '+ys.filter(y=>y>=1980).join(',')+')').join(' · '));
console.log('ab 1980, >=3 Spaeteinstiege – SPIEL:',ab80(b).map(([d,ys])=>(nm[d]||d)+'('+(simWins[d]||0)+' Siege; '+ys.filter(y=>y>=1980).join(',')+')').join(' · '));
