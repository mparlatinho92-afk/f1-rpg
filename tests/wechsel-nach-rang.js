'use strict';
// Befund: BEFUNDE.md 26.12.2026 (4), 27.12.2026 (2). Aus dem Scratchpad übernommen am 28.12.2026.
// Fahrerwechsel nach Team-Rang (Vorjahr): Fahrer je Team-Saison, Neuzugänge zum Saisonstart vs. mitten in der Saison,
// Abgänge (im Vorjahr da, jetzt nicht) und wohin. Spiel gegen F1DB.
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT = path.join(__dirname, '..');
const [SIMS=4,START=1998,SAISONS=28]=process.argv.slice(2).map(Number);
const ENDE=START+SAISONS-1,AB=START+2, RE=Math.min(ENDE,2025);
const band=pr=>pr==null||pr<0?'neu':pr<3?'1-3':pr<5?'4-5':pr<7?'6-7':'8+';
const BANDS=['1-3','4-5','6-7','8+'];
// Jahresdaten: Y[y] = { team: { drivers:Map(drv -> firstRoundIdx), rank } }, rank = Vorjahresrang
function auswerten(Y, rankOf, rookieOf){
  const S={}; const g=b=>S[b]=S[b]||{ts:0,fahrer:0,zugR1:0,zugMitte:0,zugRookie:0,ab:0,abTop:0,abBesser:0,abGleich:0,abSchlechter:0,abWeg:0,abMitte:0};
  for(let y=AB;y<=RE;y++){ if(!Y[y]||!Y[y-1]) continue;
    // wo fährt wer im Jahr y (erstes Team)
    const wo={}; for(const t in Y[y]) for(const [d,r] of Y[y][t]) if(!wo[d]||r<wo[d].r) wo[d]={t,r};
    for(const t in Y[y]){ const b=band(rankOf(y,t)); if(b==='neu') continue; const o=g(b); o.ts++; o.fahrer+=Y[y][t].size;
      for(const [d,r] of Y[y][t]){ if(Y[y-1][t]&&Y[y-1][t].has(d)) continue; if(r===0) o.zugR1++; else o.zugMitte++; if(rookieOf(d,y)) o.zugRookie++;
        let her='rookie'; if(!rookieOf(d,y)){ let vt=null; for(const t2 in Y[y-1]) if(Y[y-1][t2].has(d)) vt=t2; her=vt==null?'pause':'von '+band(rankOf(y,vt)); }
        o['her '+her]=(o['her '+her]||0)+1; if(her==='pause'||her==='rookie'){ const kk='her '+her+(r===0?' Start':' Mitte'); o[kk]=(o[kk]||0)+1; } } }
    // Abgänge: Team im Jahr y-1 (Rang = Rang des Teams im Jahr y-1 aus Sicht der Saison y-1)
    for(const t in Y[y-1]){ const b=band(rankOf(y-1,t)); if(b==='neu') continue; const o=g(b);
      // mitten in der Saison y-1 gegangen: fuhr im Jahr y-1 nicht beim letzten Rennen dort (nicht zuverlässig) -> überspringen
      for(const [d] of Y[y-1][t]){ if(Y[y][t]&&Y[y][t].has(d)) continue; o.ab++;
        const n=wo[d]; if(!n){ o.abWeg++; continue; }
        const nb=rankOf(y,n.t); const ob=rankOf(y,t);
        if(nb!=null&&nb<3) o.abTop++; else if(nb!=null&&ob!=null&&nb<ob) o.abBesser++; else if(nb!=null&&ob!=null&&nb>ob) o.abSchlechter++; else o.abGleich++; } }
  }
  return S;
}
// ── real ──
const L=f=>JSON.parse(fs.readFileSync(path.join(ROOT,'f1db-json-splitted',f)));
const cs=L('f1db-seasons-constructor-standings.json'), rr=L('f1db-races-race-results.json'), races=L('f1db-races.json');
const rnd={}; for(const r of races) rnd[r.id]=r.round;
const chrono=L('f1db-constructors-chronology.json');
const linie=(c,y)=>{ const h=chrono.find(x=>x.constructorId===c&&x.yearFrom<=y&&(x.yearTo==null||x.yearTo>=y)); return h?h.parentConstructorId:c; };
const erst={}; for(const r of rr) if(erst[r.driverId]===undefined||r.year<erst[r.driverId]) erst[r.driverId]=r.year;
const RY={}; for(const r of rr){ if(r.year<AB-2||r.year>RE) continue; const cid=linie(r.constructorId,r.year); const t=(RY[r.year]=RY[r.year]||{})[cid]=RY[r.year][cid]||new Map(); const k=rnd[r.raceId]-1; if(!t.has(r.driverId)||k<t.get(r.driverId)) t.set(r.driverId,k); }
const rkC={}; const realRank=(y,c)=>{ if(!rkC[y]){rkC[y]={}; cs.filter(x=>x.year===y-1).sort((a,b)=>a.positionDisplayOrder-b.positionDisplayOrder).forEach((x,i)=>rkC[y][linie(x.constructorId,y-1)]=i);} return rkC[y][c]; };
const R=auswerten(RY, realRank, (d,y)=>erst[d]===y);
// ── Spiel ──
process.env.SIMCORE_FROM_INDEX='1';
const {getContext}=require(ROOT+'/tests/sim-core'); const ctx=getContext();
const G={}; const WEG={};
for(let s=0;s<SIMS;s++){
  ctx.initFromYear(START); const GY={}, GR={}, ERST={};
  for(let y=START;y<=ENDE;y++){ const gs=ctx.GAME_STATE; GY[y]={}; let rg=null; let k=0;
    for(let i=0;i<gs.races.length;i++){ try{
      ctx.applyGuestMoves(i); ctx.simulateTraining(i);
      if(!rg){ rg=vm.runInContext('_teamRangLetzteSaison()',ctx); GR[y]=rg; }
      ctx.simulateQualifying(i,false); const r=ctx.simulateRace(i,false); if(!r) continue;
      if(!gs.races[i].isIndy500){ for(const e of r.results){ const d=gs.drivers.find(x=>x.id===e.driver); if(!d) continue;
        const key=d.histId||d.id; if(ERST[key]==null) ERST[key]=y;
        const t=GY[y][e.team]=GY[y][e.team]||new Map(); if(!t.has(key)) t.set(key,k); } k++; }
      ctx.applyRaceResults(r);
    }catch(err){ if(process.env.DEBUG) console.error(err);} }
    { const rg2=vm.runInContext('_teamRangLetzteSaison()',ctx); // Rang dieser Saison (noch vor startNewSeason? sonst Vorjahr)
      const pts=Object.entries(gs.teamStandings||{}).map(([id,s])=>({id,p:s.points||0})).sort((a,b)=>b.p-a.p); const rk={}; pts.forEach((x,i)=>rk[x.id]=i);
      ctx.processSeasonEndEvents();
      if(y>=AB-1){ const tr=ctx.GAME_STATE.seasonTransfers||[]; const nm={}; for(const t of gs.teams) nm[t.name]=t.id;
        for(const t of gs.teams){ if(band(rk[t.id])!=='4-5') continue; const map=GY[y][t.id]; if(!map) continue;
          for(const key of map.keys()){ const d=gs.drivers.find(x=>(x.histId||x.id)===key)||{}; const es=tr.filter(e=>e.driverId===d.id||e.driverName===d.name);
            const ab=es.filter(e=>e.fromTeam===t.name).map(e=>e.type); const an=es.filter(e=>e.toTeam&&e.toTeam!==t.name&&e.toTeam!=='Free Agent').map(e=>e.type+(nm[e.toTeam]!=null?'@'+band(rk[nm[e.toTeam]]):''));
            const blieb=es.some(e=>e.type==='renewal'&&(e.toTeam===t.name||e.fromTeam===t.name)) || d.team===t.id;
            if(blieb&&!ab.length) continue;
            const k=(ab.join('+')||'(kein Abgangseintrag)')+' → '+(an.join('+')||(d.team?'?':'ohne Cockpit'));
            WEG[k]=(WEG[k]||0)+1; } } }
      ctx.startNewSeason(); }
  }
  const S=auswerten(GY,(y,t)=>GR[y]?GR[y][t]:null,(d,y)=>ERST[d]===y);
  for(const b in S){ G[b]=G[b]||{}; for(const k in S[b]) G[b][k]=(G[b][k]||0)+S[b][k]/SIMS; }
  console.error('Sim '+(s+1)+' fertig');
}
const f=x=>x.toFixed(2);
console.log('je Team-Saison                 real  ·  Spiel');
for(const b of BANDS){ const r=R[b], g=G[b]; if(!r||!g) continue;
  console.log(`Rang ${b}  (Team-Saisons ${r.ts} · ${g.ts.toFixed(0)})`);
  for(const [k,l] of [['fahrer','Fahrer je Team-Saison'],['zugR1','Neuzugang zum Saisonstart'],['zugMitte','Neuzugang mitten in Saison'],['zugRookie','davon Rookies'],['ab','Abgang (Vorjahr da, jetzt nicht)'],['abTop','  → zu Top-Team'],['abBesser','  → zu besserem Team'],['abGleich','  → gleich/neues Team'],['abSchlechter','  → zu schlechterem Team'],['abWeg','  → fährt nicht mehr']])
    console.log('  '+l.padEnd(32), f((r[k]||0)/r.ts).padStart(5),' · ',f((g[k]||0)/g.ts).padStart(5));
  for(const k of ['her rookie','her rookie Start','her rookie Mitte','her pause','her pause Start','her pause Mitte','her von 1-3','her von 4-5','her von 6-7','her von 8+','her von neu']) console.log('  Neuzugang '+k.slice(4).padEnd(22), f((r[k]||0)/r.ts).padStart(5),' · ',f((g[k]||0)/g.ts).padStart(5)); }
console.log('\nWintermarkt: wie verlassen Fahrer ein Rang-4-5-Team (Abgang→Ankunft, je Lauf)');
console.log(Object.entries(WEG).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+(v/SIMS).toFixed(1)).join('\n'));
