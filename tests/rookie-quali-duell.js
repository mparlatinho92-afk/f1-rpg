#!/usr/bin/env node
/**
 * rookie-quali-duell.js — Quali-Duelle Teamkollegen, Spiel gegen F1DB (Meldebewerber je Runde aus
 * f1db-seasons-entrants-drivers). Pace-Stärkerer vorn (Δ ≥ 1 / ≥ 5), Rookie gegen Erfahrenen, Schwächerer
 * vorn nach Abstand in PACE_RATINGS[0] (Rookie / zwei Erfahrene), Spielwert pace minus PACE_RATINGS[0],
 * Art des erfahrenen Kollegen (Wert im Jahr / nach echtem Ende / Lücke / vor Debüt).
 * ⚠ Spiel-Team = Konstrukteur mit allen Kundenwagen (1950er 3,4 Wagen je Team-Rennen, real je Meldebewerber 2,0):
 *   Paare sind im Spiel andere als real. Nur die Raten bei gleichem Abstand vergleichen.
 * Aufruf: node tests/rookie-quali-duell.js [Sims=6] [Start=1950] [Saisons=30]. Befund BEFUNDE 25.12.2026 (3).
 */
const fs=require('fs'),path=require('path');const ROOT=path.join(__dirname,'..');
process.env.SIMCORE_FROM_INDEX='1';
const SIMS=+process.argv[2]||6, START=+process.argv[3]||1950, N=+process.argv[4]||30, ENDE=START+N-1;
const L=f=>JSON.parse(fs.readFileSync(path.join(ROOT,'f1db-json-splitted',f),'utf8'));
const {getContext}=require(ROOT+'/tests/sim-core');const ctx=getContext();const vm=require('vm');
const PR=vm.runInContext('PACE_RATINGS',ctx);
const dek=y=>Math.floor(y/10)*10;
const races=L('f1db-races.json');const indy=new Set(races.filter(r=>r.circuitId==='indianapolis'&&r.year<=1960).map(r=>r.id));
const ENTR={};for(const e of L('f1db-seasons-entrants-drivers.json'))for(const rd of e.rounds||[])ENTR[e.year+'|'+rd+'|'+e.driverId+'|'+e.constructorId]=e.entrantId;
const grid={};for(const g of L('f1db-races-starting-grid-positions.json'))if(g.positionNumber)grid[g.raceId+'|'+g.driverId]=g.positionNumber;
const RE={};const rr=L('f1db-races-race-results.json').filter(r=>!indy.has(r.raceId)&&!['DNQ','DNPQ','EX','DNS'].includes(r.positionText));
for(const r of rr)if(!(RE[r.driverId]<=r.year))RE[r.driverId]=r.year;
const pr0=(h,y)=>{const p=PR[h]&&PR[h][String(y)];return p?p[0]:null};
function neu(){return{}}
function add(D,y,k,v){const d=D[dek(y)]=D[dek(y)]||{};d[k]=(d[k]||0)+v;}
function paare(D,gruppen,y){for(const l of gruppen){add(D,y,'teamStarts',l.length);add(D,y,'teams',1);
  for(let a=0;a<l.length;a++)for(let b=a+1;b<l.length;b++){const A=l[a],B=l[b];
    if(A.p!=null&&B.p!=null&&Math.abs(A.p-B.p)>=1){const st=A.p>B.p?A:B,sw=st===A?B:A;add(D,y,'pn',1);if(st.g<sw.g)add(D,y,'pv',1);
      if(Math.abs(A.p-B.p)>=5){add(D,y,'p5n',1);if(st.g<sw.g)add(D,y,'p5v',1);}}
    if(A.pr!=null&&B.pr!=null){const sw=A.pr<B.pr?A:B,st=sw===A?B:A,gap=st.pr-sw.pr,bin=gap<2?'0-2':gap<5?'2-5':gap<10?'5-10':'10+';
      const art=(sw.rook&&!st.rook&&!st.neuImSpiel)?'R':(!sw.rook&&!st.rook&&!sw.neuImSpiel&&!st.neuImSpiel)?'V':null;
      if(art){add(D,y,'b'+art+bin+'n',1);if(sw.g<st.g)add(D,y,'b'+art+bin+'v',1);add(D,y,'b'+art+'n',1);add(D,y,'b'+art+'gap',gap);}}
    for(const [R,V] of [[A,B],[B,A]]) if(R.rook&&!V.rook&&!V.neuImSpiel){ if(V.kl){add(D,y,'kl_'+V.kl+'_n',1);if(R.g<V.g)add(D,y,'kl_'+V.kl+'_v',1);}add(D,y,'rn',1);if(R.g<V.g)add(D,y,'rv',1);
      if(R.p!=null&&V.p!=null){add(D,y,'rpn',1);add(D,y,'rpd',R.p-V.p);} if(R.pr!=null&&V.pr!=null){add(D,y,'rprn',1);add(D,y,'rprd',R.pr-V.pr);}}
  }}}
// real
const REAL={};const byRace={};
for(const r of rr){if(r.year<START||r.year>ENDE)continue;const g=grid[r.raceId+'|'+r.driverId]||r.gridPositionNumber;if(!g)continue;
  const tm=(ENTR[r.year+'|'+r.round+'|'+r.driverId+'|'+r.constructorId]||'?')+'|'+r.constructorId;
  const p=pr0(r.driverId,r.year);(byRace[r.raceId+'#'+tm]=byRace[r.raceId+'#'+tm]||{y:r.year,l:[]}).l.push({g,p,pr:p,rook:RE[r.driverId]===r.year});}
for(const v of Object.values(byRace))paare(REAL,[v.l],v.y);
// Spiel
const SP={};
for(let s=0;s<SIMS;s++){ctx.initFromYear(START);const erst={};
 for(let y=START;y<=ENDE;y++){const gs=ctx.GAME_STATE;
  for(let i=0;i<gs.races.length;i++){try{ctx.applyGuestMoves(i);ctx.simulateTraining(i);const q=ctx.simulateQualifying(i,false);const r=ctx.simulateRace(i,false);if(!r)continue;
   if(!gs.races[i].isIndy500){const gr={};((q&&q.results)||[]).forEach((e,j)=>gr[e.driver]=e.position||j+1);const T={};
    for(const e of r.results){const d=gs.drivers.find(x=>x.id===e.driver);if(!d||!gr[e.driver])continue;const k=d.histId||d.name;if(erst[k]===undefined)erst[k]=y;
      const rook=erst[k]===y&&d.histId&&RE[d.histId]===y;
      {const pr=d.histId?pr0(d.histId,y):null;if(pr!=null&&d.pace!=null){const kk=rook?'R':'V';add(SP,y,'abw'+kk,d.pace-pr);add(SP,y,'abwN'+kk,1);if(rook){add(SP,y,'abwAbs'+kk,Math.abs(d.pace-pr));}}}
      (T[e.team]=T[e.team]||[]).push({g:gr[e.driver],p:d.pace!=null?d.pace:null,pr:d.histId?pr0(d.histId,y):null,rook,neuImSpiel:erst[k]===y,kl:!d.histId?'generiert':pr0(d.histId,y)!=null?'mitWert':(RE[d.histId]===undefined?'echt ohne WM':(Object.keys(PR[d.histId]||{}).map(Number).some(j=>j>y)?(Object.keys(PR[d.histId]||{}).map(Number).some(j=>j<y)?'Lücke im echten Verlauf':'vor echtem Debüt'):'nach echtem Ende'))});}
    paare(SP,Object.values(T),y);}
   ctx.applyRaceResults(r);}catch(err){}}
  ctx.processSeasonEndEvents();ctx.startNewSeason();}
 console.error('Sim',s+1);}
const pc=(a,b)=>b?(100*(a||0)/b).toFixed(1)+' %':'–';
console.log('Dekade | Wagen je Team-Rennen | Pace-Stärkerer vorn (Δ≥1) | (Δ≥5) | Rookie vorn gg. Erfahrenen | Ø Δ pace (Spielwert) Rookie−Kollege | Ø Δ PACE_RATINGS[0] — Spiel / real');
for(const k of Object.keys(SP).sort()){const g=SP[k],r=REAL[k]||{};
 console.log(`${k}er | ${(g.teamStarts/g.teams).toFixed(2)} / ${(r.teamStarts/r.teams).toFixed(2)} | ${pc(g.pv,g.pn)} / ${pc(r.pv,r.pn)} | ${pc(g.p5v,g.p5n)} / ${pc(r.p5v,r.p5n)} | ${pc(g.rv,g.rn)} / ${pc(r.rv,r.rn)} (n ${(g.rn/SIMS).toFixed(0)}/${r.rn}) | ${(g.rpd/g.rpn).toFixed(1)} / ${(r.rpd/r.rpn).toFixed(1)} | ${(g.rprd/g.rprn).toFixed(1)} / ${(r.rprd/r.rprn).toFixed(1)}`);}
console.log('\nSpielwert pace minus PACE_RATINGS[0] des Jahres, je Start: Rookie (echtes Debütjahr) · Erfahrene');
for(const k of Object.keys(SP).sort()){const g=SP[k];console.log(k+'er',(g.abwR/g.abwNR).toFixed(2),'·',(g.abwV/g.abwNV).toFixed(2),' Rookie |Abw.|',(g.abwAbsR/g.abwNR).toFixed(2));}
console.log('\nSchwächerer (nach PACE_RATINGS[0]) vorn, nach Abstand — R = Rookie ist der Schwächere gegen Erfahrenen, V = zwei Erfahrene — Spiel / real');
for(const k of Object.keys(SP).sort()){const g=SP[k],r=REAL[k]||{};
 for(const a of ['R','V']){console.log(k+'er '+a+' Ø-Abstand '+(g['b'+a+'gap']/g['b'+a+'n']).toFixed(1)+' / '+(r['b'+a+'gap']/r['b'+a+'n']).toFixed(1)+' | '+['0-2','2-5','5-10','10+'].map(b=>b+': '+pc(g['b'+a+b+'v'],g['b'+a+b+'n'])+' / '+pc(r['b'+a+b+'v'],r['b'+a+b+'n'])+' (n '+((g['b'+a+b+'n']||0)/SIMS).toFixed(0)+'/'+(r['b'+a+b+'n']||0)+')').join('  '));}}
console.log('\nSpiel: Rookie-Duelle nach Art des erfahrenen Kollegen — Anteil · Rookie vorn');
for(const k of Object.keys(SP).sort()){const g=SP[k];const ks=Object.keys(g).filter(x=>x.startsWith('kl_')&&x.endsWith('_n'));const tot=ks.reduce((a,x)=>a+g[x],0);
 console.log(k+'er '+ks.map(x=>{const n=x.slice(3,-2);return n+' '+pc(g[x],tot)+' · '+pc(g['kl_'+n+'_v'],g[x]);}).join('  |  '));}
