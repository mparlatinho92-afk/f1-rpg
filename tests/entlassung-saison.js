'use strict';
// Sitzverlust mitten in der Saison: Stammfahrer (Runde 1) je Rang-Band des Endstands, in den letzten 3 Rennen nicht mehr im selben
// Team. Spiel gegen F1DB, im Spiel mit Grund aus dem Log (Entlassung, Abwerbung, Rueckkehrer, Verletzung, ohne Log).
// Aufruf: node tests/entlassung-saison.js [Sims=4] [Start=1998] [Saisons=28]  (BEFUNDE.md 27.12.2026 (2))
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT='C:/Projekte/F1 RPG HTML';
const [SIMS=4,START=1998,SAISONS=28]=process.argv.slice(2).map(Number);
const ENDE=Math.min(START+SAISONS-1,2025);
const band=pr=>pr<3?'1-3':pr<5?'4-5':pr<7?'6-7':'8+'; const BANDS=['1-3','4-5','6-7','8+'];
const L=f=>JSON.parse(fs.readFileSync(path.join(ROOT,'f1db-json-splitted',f)));
const cs=L('f1db-seasons-constructor-standings.json'), rr=L('f1db-races-race-results.json'), races=L('f1db-races.json');
const rnd={},maxR={}; for(const r of races){ rnd[r.id]=r.round; maxR[r.year]=Math.max(maxR[r.year]||0,r.round); }
const R={}; const RN={};
for(let y=START+1;y<=ENDE;y++){ const rk={}; cs.filter(x=>x.year===y).sort((a,b)=>a.positionDisplayOrder-b.positionDisplayOrder).forEach((x,i)=>rk[x.constructorId]=i);
  const r1=new Map(), last=new Set(), spaet=new Set(); for(const r of rr){ if(r.year!==y) continue; const k=rnd[r.raceId];
    if(k===1&&rk[r.constructorId]!=null) r1.set(r.driverId,r.constructorId); if(k>=maxR[y]-2) spaet.add(r.driverId+'|'+r.constructorId); }
  for(const [d,c] of r1){ const o=R[band(rk[c])]=R[band(rk[c])]||{n:0,weg:0}; o.n++; if(!spaet.has(d+'|'+c)){ o.weg++; } } }
process.env.SIMCORE_FROM_INDEX='1';
const _LOGP="function logInfo(cat, msg) { log(cat, msg, 'info'); }~>function logInfo(cat, msg) { if (globalThis.__LOG) globalThis.__LOG.push(cat+': '+msg); log(cat, msg, 'info'); }";
process.env.SIMCORE_PATCH=process.env.SIMCORE_PATCH?process.env.SIMCORE_PATCH+'@@'+_LOGP:_LOGP;
const {getContext}=require(ROOT+'/tests/sim-core'); const ctx=getContext();
const G={}, W={};
for(let s=0;s<SIMS;s++){ ctx.initFromYear(START);
  for(let y=START;y<=ENDE;y++){ const gs=ctx.GAME_STATE; const r1=new Map(); const spaet=new Set(); const n=gs.races.length;
    vm.runInContext('globalThis.__LOG=[]',ctx);
    for(let i=0;i<n;i++){ try{ ctx.applyGuestMoves(i); ctx.simulateTraining(i); ctx.simulateQualifying(i,false); const r=ctx.simulateRace(i,false); if(!r) continue;
      if(!gs.races[i].isIndy500){ for(const e of r.results){ if(!r1.size||r1._i===i){ } }
        if(r1._i==null||r1._i===i){ r1._i=i; for(const e of r.results) r1.set(e.driver,e.team); }
        if(i>=n-3) for(const e of r.results) spaet.add(e.driver+'|'+e.team); }
      ctx.applyRaceResults(r); }catch(err){} }
    if(y>START){ const pts=Object.entries(gs.teamStandings||{}).map(([id,s])=>({id,p:s.points||0})).sort((a,b)=>b.p-a.p); const rk={}; pts.forEach((x,i)=>rk[x.id]=i);
      const LOG=vm.runInContext('globalThis.__LOG',ctx);
      for(const [id,t] of r1){ if(id==='_i'||rk[t]==null) continue; const b=band(rk[t]); const o=G[b]=G[b]||{n:0,weg:0}; o.n++;
        if(!spaet.has(id+'|'+t)){ o.weg++; const d=gs.drivers.find(x=>x.id===id)||{};
          const ls=LOG.filter(l=>d.name&&l.includes(d.name)).map(l=>l.replace(d.name,'X').replace(/[A-ZÄÖÜ][a-zäöüé]+ [A-ZÄÖÜ][\wäöüé'-]+/g,'N').replace(/\d+(\.\d+)?/g,'#').slice(0,90));
          const zust=d.team===t?'Sitz noch da':d.team?'anderes Team':'ohne Team'; const k=b+' '+(d.status||'?')+' '+zust+' | '+([...new Set(ls)].filter(l=>!/^PACE/.test(l)).slice(0,2).join(' || ')||'(kein Log)'); const lj=ls.join(' '); const kl=/mid-season entlassen/.test(lj)?'Entlassung mitten in der Saison':/X \(poach\)/.test(lj)?'abgeworben (X wechselt)':/\(poach\).*ersetzt X/.test(lj)?'verdrängt durch Abwerbung':/zurück bei/.test(lj)?'verdrängt durch Rückkehrer':/ersetzt X/.test(lj)?'ersetzt (reserve) ohne Entlassungslog':/verletz|Verletz|✚/.test(lj)?'Verletzung':d.status&&d.status!=='active'?'status '+d.status:'kein Log, '+zust; const kk=b+' · '+kl; W[kk]=(W[kk]||0)+1; } } }
    ctx.processSeasonEndEvents(); ctx.startNewSeason(); }
  console.error('Sim',s+1); }
console.log('Stammfahrer (Runde 1), in den letzten 3 Rennen nicht mehr im selben Team   real · Spiel');
for(const b of BANDS){ const r=R[b], g=G[b]; if(!g) continue; console.log(`Rang ${b}: ${(100*r.weg/r.n).toFixed(1)} % (${r.weg}/${r.n}) · ${(100*g.weg/g.n).toFixed(1)} % (${(g.weg/SIMS).toFixed(1)}/${(g.n/SIMS).toFixed(0)} je Lauf)`); }
console.log('\nGründe (je Lauf):'); console.log(Object.entries(W).sort((a,b)=>b[1]-a[1]).slice(0,30).map(([k,v])=>(v/SIMS).toFixed(1).padStart(5)+'  '+k).join('\n'));
