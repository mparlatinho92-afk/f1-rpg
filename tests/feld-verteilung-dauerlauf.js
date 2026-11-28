/**
 * feld-verteilung-dauerlauf.js — Pace-Verteilung im Feld über eine Saisonkette, v. a. nach dem Datenende (28.11.2026)
 * Je Saison (alle Sims zusammen): Anteil ≥ 90 / ≥ 95, Maximum, Median, SD der Cockpit-Fahrer, generierte Fahrer, Anteil
 * Potenzial ≥ 95. Ziel nach derselben Regel wie die echten Daten (Saison-Skala): Median ≈ 76, SD ≈ 10, 5–10 % ≥ 95.
 * Aufruf: SIMCORE_FROM_INDEX=1 node tests/feld-verteilung-dauerlauf.js [Startjahr=2025] [Saisons=16] [Sims=2]  (≈ 5 Min. bei 3)
 */
const { getContext } = require('./sim-core');
const [JAHR=2025,SAISONS=16,SIMS=2]=process.argv.slice(2).map(Number);const ctx=getContext();
const acc=[];const med=a=>{const b=[...a].sort((x,y)=>x-y);return b.length?b[b.length>>1]:NaN};
for(let s=0;s<SIMS;s++){ctx.initFromYear(JAHR);
for(let k=0;k<SAISONS;k++){const gs=ctx.GAME_STATE,y=gs.currentYear;
 const feld=gs.drivers.filter(d=>d.team&&(!d.status||d.status==='active'));const a=acc[k]??={jahr:y,p:[],g:[],pot:[]};
 for(const d of feld){a.p.push(d.pace);if(!d.histId)a.g.push(d.pace);a.pot.push(d.potentialPace||0);}
 if(k===SAISONS-1)break;
 for(let i=0;i<gs.races.length;i++){try{ctx.simulateTraining(i);ctx.simulateQualifying(i,false);const r=ctx.simulateRace(i,false);if(r)ctx.applyRaceResults(r);}catch(e){}}
 ctx.processSeasonEndEvents();ctx.startNewSeason();}}
const q=(a,t)=>(100*a.filter(x=>x>=t).length/a.length).toFixed(0).padStart(4);
console.log('Jahr   n  ≥90%  ≥95%  max  Median  SD   | generiert n Median | Pot≥95%');
for(const a of acc){const m=a.p.reduce((s,x)=>s+x,0)/a.p.length,sd=Math.sqrt(a.p.reduce((s,x)=>s+(x-m)**2,0)/a.p.length);
console.log(a.jahr,String(a.p.length).padStart(3),q(a.p,90),q(a.p,95),String(Math.round(Math.max(...a.p))).padStart(5),String(Math.round(med(a.p))).padStart(6),sd.toFixed(1).padStart(5),' |',String(a.g.length).padStart(4),String(Math.round(med(a.g))).padStart(5),' |',q(a.pot,95));}
