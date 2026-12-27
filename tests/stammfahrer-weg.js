'use strict';
// Stammfahrer (Runde 1) je Rang-Band der gerade beendeten Saison (den Rang sieht der Fahrermarkt): faehrt er naechste Saison
// noch? Wenn nicht: Wintereintraege, Status, Sitz, Alter. Spiel gegen F1DB. Anders als wechsel-rang (Vorjahresrang) ohne Rang-Versatz.
// Aufruf: node tests/stammfahrer-weg.js [Sims=4] [Start=1998] [Saisons=28]  (BEFUNDE.md 27.12.2026 (2))
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT='C:/Projekte/F1 RPG HTML';
const [SIMS=4,START=1998,SAISONS=28]=process.argv.slice(2).map(Number);
const ENDE=Math.min(START+SAISONS-1,2025);
const band=pr=>pr<3?'1-3':pr<5?'4-5':pr<7?'6-7':'8+'; const BANDS=['1-3','4-5','6-7','8+'];
// real
const L=f=>JSON.parse(fs.readFileSync(path.join(ROOT,'f1db-json-splitted',f)));
const cs=L('f1db-seasons-constructor-standings.json'), rr=L('f1db-races-race-results.json'), races=L('f1db-races.json');
const rnd={}; for(const r of races) rnd[r.id]=r.round;
const R={}; const fahrt={};
for(const r of rr){ (fahrt[r.year]=fahrt[r.year]||new Set()).add(r.driverId); }
for(let y=START+1;y<ENDE;y++){ const rk={}; cs.filter(x=>x.year===y).sort((a,b)=>a.positionDisplayOrder-b.positionDisplayOrder).forEach((x,i)=>rk[x.constructorId]=i);
  const st=new Map(); for(const r of rr) if(r.year===y&&rnd[r.raceId]===1&&rk[r.constructorId]!=null) st.set(r.driverId,rk[r.constructorId]);
  for(const [d,k] of st){ const o=R[band(k)]=R[band(k)]||{n:0,weg:0}; o.n++; if(!fahrt[y+1].has(d)) o.weg++; } }
// Spiel
process.env.SIMCORE_FROM_INDEX='1';
const {getContext}=require(ROOT+'/tests/sim-core'); const ctx=getContext();
const G={};
for(let s=0;s<SIMS;s++){ ctx.initFromYear(START); let prev=null;
  for(let y=START;y<=ENDE;y++){ const gs=ctx.GAME_STATE; const r1=new Map(); const alle=new Set();
    for(let i=0;i<gs.races.length;i++){ try{ ctx.applyGuestMoves(i); ctx.simulateTraining(i); ctx.simulateQualifying(i,false); const r=ctx.simulateRace(i,false); if(!r) continue;
      if(!gs.races[i].isIndy500) for(const e of r.results){ const d=gs.drivers.find(x=>x.id===e.driver); if(!d) continue; alle.add(d.id); if(i===0||(r1.size===0)) {} }
      if(i===0||!r1.size) for(const e of r.results){ if(!r1.has(e.driver)) r1.set(e.driver,e.team); }
      ctx.applyRaceResults(r); }catch(err){} }
    if(prev){ for(const p of prev.list){ const o=G[p.b]=G[p.b]||{n:0,weg:0,gr:{}}; o.n++; if(!alle.has(p.id)){ o.weg++; o.gr[p.grund]=(o.gr[p.grund]||0)+1; } } prev=null; }
    if(y<ENDE&&y>START){ const pts=Object.entries(gs.teamStandings||{}).map(([id,s])=>({id,p:s.points||0})).sort((a,b)=>b.p-a.p); const rk={}; pts.forEach((x,i)=>rk[x.id]=i);
      ctx.processSeasonEndEvents(); const tr=ctx.GAME_STATE.seasonTransfers||[]; const list=[];
      for(const [id,t] of r1){ if(rk[t]==null) continue; const d=gs.drivers.find(x=>x.id===id); if(!d) continue;
        const es=tr.filter(e=>e.driverId===id).map(e=>e.type+(e.typeText&&/zu langsam|Besserer/.test(e.typeText)?'('+(/zu langsam/.test(e.typeText)?'langsam':'besser')+')':'')); 
        const st=d.status&&d.status!=='active'?'status:'+d.status:''; const ag=d.age!=null?(d.age<=27?'≤27':d.age<=33?'28-33':'34+'):'';
        list.push({id,b:band(rk[t]),grund:(es.join('+')||'(kein Eintrag)')+(st?' '+st:'')+(d.team?' [Sitz]':' [ohne]')+' '+ag}); }
      prev={list}; ctx.startNewSeason(); }
    else { ctx.processSeasonEndEvents(); ctx.startNewSeason(); } }
  console.error('Sim',s+1); }
console.log('Stammfahrer: Anteil, der nächste Saison nicht fährt   real · Spiel');
for(const b of BANDS){ const r=R[b]||{n:1,weg:0}, g=G[b]; if(!g) continue;
  console.log(`Rang ${b}: ${(100*r.weg/r.n).toFixed(1)} % (n=${r.n}) · ${(100*g.weg/g.n).toFixed(1)} % (n=${(g.n/SIMS).toFixed(0)}/Lauf)`);
  console.log(Object.entries(g.gr).sort((a,b)=>b[1]-a[1]).slice(0,10).map(([k,v])=>'     '+(v/SIMS).toFixed(1).padStart(5)+'  '+k).join('\n')); }
