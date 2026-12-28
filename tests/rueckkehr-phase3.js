'use strict';
// Befund: BEFUNDE.md 26.12.2026 (4). Aus dem Scratchpad übernommen am 28.12.2026.
// Warum kommen Rückkehrer (F1-Starts, in der abgelaufenen Saison nicht gefahren) im Wintermarkt Phase 3 so selten zum Zug?
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT = path.join(__dirname, '..');
const [SIMS=3,START=1998,SAISONS=28]=process.argv.slice(2).map(Number);
const ENDE=START+SAISONS-1,AB=START+2;
const band=pr=>pr==null||pr<0?'neu':pr<3?'1-3':pr<5?'4-5':pr<7?'6-7':'8+';
// real: Rückkehrer auf Rang 4–5 auflisten (Linie über Chronologie)
const L=f=>JSON.parse(fs.readFileSync(path.join(ROOT,'f1db-json-splitted',f)));
const cs=L('f1db-seasons-constructor-standings.json'), rr=L('f1db-races-race-results.json'), chrono=L('f1db-constructors-chronology.json'), drv=L('f1db-drivers.json');
const geb={}; for(const d of drv) geb[d.id]=d.dateOfBirth?+d.dateOfBirth.slice(0,4):null;
const linie=(c,y)=>{ const h=chrono.find(x=>x.constructorId===c&&x.yearFrom<=y&&(x.yearTo==null||x.yearTo>=y)); return h?h.parentConstructorId:c; };
const fuhr={}; const team={}; for(const r of rr){ (fuhr[r.driverId]=fuhr[r.driverId]||new Set()).add(r.year); const k=r.year+'|'+r.driverId; if(!team[k]) team[k]=linie(r.constructorId,r.year); }
const liste=[]; const alterR=[];
for(let y=AB;y<=2025;y++){ const rk={}; cs.filter(x=>x.year===y-1).sort((a,b)=>a.positionDisplayOrder-b.positionDisplayOrder).forEach((x,i)=>rk[linie(x.constructorId,y-1)]=i);
  for(const d in fuhr){ if(!fuhr[d].has(y)||fuhr[d].has(y-1)) continue; const fr=[...fuhr[d]].filter(j=>j<y); if(!fr.length) continue;
    const t=team[y+'|'+d]; const b=band(rk[t]); const pause=y-Math.max(...fr)-1; if(b==='4-5'){ liste.push(`${y} ${d} (${t}, Pause ${pause} J., Alter ${geb[d]?y-geb[d]:'?'})`); alterR.push(geb[d]?y-geb[d]:null);} } }
console.log('REAL Rückkehrer auf Rang 4–5 (2000–2025):',liste.length); console.log('  '+liste.join('\n  '));
// ── Spiel ──
process.env.SIMCORE_FROM_INDEX='1';
const {getContext}=require(ROOT+'/tests/sim-core'); const ctx=getContext();
const R={}; let pending=null; let GEF=new Set(); const GEWINNER=[]; let check={n:0,ja:0,wo:{}};
const origPLS=ctx.poolLoseSkalieren;
ctx.poolLoseSkalieren=function(cands){ const r=origPLS.apply(this,arguments);
  const gs=ctx.GAME_STATE, y=gs.currentYear;
  const rueck=d=>{ const dy=ctx.getF1DebutYear(d); return dy && dy<=y && !GEF.has(d.histId||d.name); };
  // Rückkehrer im Pool und Grund, warum nicht im Topf (Filter wie Phase 3 für Nicht-Top-Teams)
  const inC=new Set(cands.map(c=>c.driver)); const grund={};
  const poolSorted=(gs.reservePool||[]).filter(d=>(!d.status||d.status==='active')&&((d.currentPace||d.pace||0)>=60||ctx._echtImFahrjahr(d,y+1))&&!d.isIndyOnly&&(ctx.poolAgeGateOk(d,y)||d._comeback===y+1)&&ctx.poolMinAgeOk(d,y+1)&&!gs.drivers.some(x=>x.id===d.id&&x.team)).sort((a,b)=>ctx._poolWert(b)-ctx._poolWert(a));
  const top4=new Set(poolSorted.slice(0,4));
  for(const d of gs.reservePool||[]){ if(!rueck(d)||d.isIndyOnly) continue; let g;
    if(inC.has(d)) g='im Topf';
    else if(d.status&&d.status!=='active') g='Status '+d.status;
    else if(!((d.currentPace||d.pace||0)>=60||ctx._echtImFahrjahr(d,y+1))) g='Pace < 60';
    else if(!(ctx.poolAgeGateOk(d,y)||d._comeback===y+1)) g='Altersgrenze Pool';
    else if(!ctx.poolMinAgeOk(d,y+1)) g='Mindestalter';
    else if(!top4.has(d)) g='nicht unter den 4 Wertbesten';
    else g='sonst (Nation/Team)';
    grund[g]=(grund[g]||0)+1; }
  const fa=gs.drivers.filter(d=>!d.team&&(!d.status||d.status==='active')&&rueck(d)).length;
  pending={cands:cands.map(c=>({d:c.driver,type:c.type,score:c.score,r:rueck(c.driver)})),grund,fa};
  return r; };
const origLog=ctx.logInfo;
ctx.logInfo=function(k,m){ m=String(m);
  if(pending&&k==='TRANSFER'&&m.includes('←')&&m.includes('Fit:')){ const gs=ctx.GAME_STATE; const tn=m.split('←')[0].replace(/^\S+\s/,'').trim(); const t=gs.teams.find(x=>x.name===tn);
    if(t&&gs.currentYear>=AB-1){ const rk=Object.entries(gs.teamStandings||{}).map(([id,s])=>({id,p:s.points||0})).sort((a,b)=>b.p-a.p).findIndex(x=>x.id===t.id); const b=band(rk);
      const o=R[b]=R[b]||{n:0,rC:0,rS:0,rW:0,grund:{},fa:0,typ:{}}; o.n++; o.fa+=pending.fa;
      const tot=pending.cands.reduce((s,c)=>s+c.score,0)||1;
      for(const c of pending.cands) if(c.r){ o.rC++; o.rS+=c.score/tot; o.typ[c.type]=(o.typ[c.type]||0)+1; }
      const wn=m.split('←')[1].split('(')[0].trim(); const w=pending.cands.find(c=>c.d.name===wn); if(w&&w.r){ o.rW++; if(b==='4-5') GEWINNER.push({k:w.d.histId||w.d.name,tid:t.id}); }
      for(const g in pending.grund) o.grund[g]=(o.grund[g]||0)+pending.grund[g]; } pending=null; }
  return origLog.apply(this,arguments); };
const ALT=[];
for(let s=0;s<SIMS;s++){ ctx.initFromYear(START);
  for(let y=START;y<=ENDE;y++){ const gs=ctx.GAME_STATE;
    const neuGEF=new Set(); const erstT={};
    for(let i=0;i<gs.races.length;i++){ try{ ctx.applyGuestMoves(i); ctx.simulateTraining(i); ctx.simulateQualifying(i,false); const r=ctx.simulateRace(i,false);
      if(r){ if(!gs.races[i].isIndy500) for(const e of r.results){ const d=gs.drivers.find(x=>x.id===e.driver); if(d){ const k=d.histId||d.name; neuGEF.add(k); if(!(k in erstT)) erstT[k]=e.team; } } ctx.applyRaceResults(r);} }catch(e){} }
    // Gewinner des letzten Winters: sind sie gestartet, und wo?
    for(const g of GEWINNER){ check.n++; const t=erstT[g.k]; const w=t==null?'nie gestartet':t===g.tid?'beim Team gestartet':'anderes Team'; check.wo[w]=(check.wo[w]||0)+1; }
    GEWINNER.length=0; GEF=neuGEF;
    if(y>=AB){ for(const d of gs.reservePool||[]){ const dy=ctx.getF1DebutYear(d); if(dy&&dy<=y&&(d.lastRacedYear||0)<y&&d.birthYear&&(!d.status||d.status==='active')) ALT.push(y-d.birthYear); } }
    ctx.processSeasonEndEvents(); ctx.startNewSeason(); }
  console.error('Sim '+(s+1)+' fertig'); }
console.log('\nSPIEL Wintermarkt Phase 3, je Los (Rückkehrer = F1-Starts, abgelaufene Saison nicht gefahren):');
for(const b of ['1-3','4-5','6-7','8+']){ const o=R[b]; if(!o) continue;
  console.log(b.padEnd(4),'Lose',(o.n/SIMS).toFixed(1),'| Rückkehrer im Topf Ø',(o.rC/o.n).toFixed(2),JSON.stringify(o.typ),'Los-Anteil',(100*o.rS/o.n).toFixed(0)+'%','gewonnen',(100*o.rW/o.n).toFixed(0)+'%','| frei ohne Pool Ø',(o.fa/o.n).toFixed(2));
  console.log('      Rückkehrer im Reserve-Pool je Los:',Object.entries(o.grund).sort((a,b)=>b[1]-a[1]).map(([g,v])=>g+' '+(v/o.n).toFixed(1)).join(' · ')); }
console.log('Rang-4-5-Rückkehrer aus dem Los, Folgesaison:',JSON.stringify(check.wo),'von',check.n);
ALT.sort((a,b)=>a-b); const q=p=>ALT[Math.floor(p*(ALT.length-1))];
const aR=alterR.filter(x=>x).sort((a,b)=>a-b); const qr=p=>aR[Math.floor(p*(aR.length-1))];
console.log('Alter Rückkehrer im Pool (Spiel, Saisonende) Median',q(.5),'Quartile',q(.25),q(.75),' · reale Rückkehrer Rang 4–5 Median',qr(.5),'Quartile',qr(.25),qr(.75));
