'use strict';
// Kurzeinsätze je Team-Saison nach Vorjahresrang: Fahrerzahl, Fahrer mit <= K Rennen beim Team, Rookies darunter,
// Karriere danach zu Ende (letztes F1-Jahr = dieses Jahr). Spiel gegen F1DB.
// Aufruf: node tests/kurzeinsatz.js [Sims=4] [Start=1998] [Saisons=28] [K=4]  (BEFUNDE.md 27.12.2026 (4))
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.join(__dirname,'..');
const [SIMS=4,START=1998,SAISONS=28,K=4]=process.argv.slice(2).map(Number);
const ENDE=START+SAISONS-1,AB=START+2,RE=Math.min(ENDE,2025);
const band=pr=>pr==null||pr<0?'neu':pr<3?'1-3':pr<5?'4-5':pr<7?'6-7':'8+';
const BANDS=['1-3','4-5','6-7','8+'];
// Y[y][t] = Map(d -> {f: erster Rennindex, n: Rennen}); nR[y] = Rennen der Saison
function auswerten(Y,nR,rankOf,erst,letzt){
  const S={}; const g=b=>S[b]=S[b]||{ts:0,fahrer:0,f2:0,f3:0,f4:0,kurz:0,kurzRook:0,kurzRookEnde:0,kurzEnde:0,kurzStart:0,kurzMitte:0,ersatzBlock:0,rook:0,rookEnde:0,lang:0};
  for(let y=AB;y<=RE;y++){ if(!Y[y]) continue;
    for(const t in Y[y]){ const b=band(rankOf(y,t)); if(b==='neu') continue; const o=g(b); o.ts++; const m=Y[y][t]; o.fahrer+=m.size;
      if(m.size<=2) o.f2++; else if(m.size===3) o.f3++; else o.f4++;
      for(const [d,v] of m){ const rook=erst[d]===y, ende=letzt[d]===y;
        if(rook){ o.rook++; if(ende) o.rookEnde++; }
        if(v.n<=K){ o.kurz++; if(rook) o.kurzRook++; if(rook&&ende) o.kurzRookEnde++; if(ende) o.kurzEnde++; if(v.f===0) o.kurzStart++; else o.kurzMitte++; }
        else if(v.f>0) o.ersatzBlock++; } } }
  return S;
}
// ── real ──
const L=f=>JSON.parse(fs.readFileSync(path.join(ROOT,'f1db-json-splitted',f)));
const cs=L('f1db-seasons-constructor-standings.json'), rr=L('f1db-races-race-results.json'), races=L('f1db-races.json');
const rnd={}; for(const r of races) rnd[r.id]=r.round;
const chrono=L('f1db-constructors-chronology.json');
const linie=(c,y)=>{ const h=chrono.find(x=>x.constructorId===c&&x.yearFrom<=y&&(x.yearTo==null||x.yearTo>=y)); return h?h.parentConstructorId:c; };
const erst={},letzt={}; for(const r of rr){ if(erst[r.driverId]===undefined||r.year<erst[r.driverId]) erst[r.driverId]=r.year; if(letzt[r.driverId]===undefined||r.year>letzt[r.driverId]) letzt[r.driverId]=r.year; }
const RY={}; for(const r of rr){ if(r.year<AB||r.year>RE) continue; const cid=linie(r.constructorId,r.year); const t=(RY[r.year]=RY[r.year]||{})[cid]=RY[r.year][cid]||new Map(); const k=rnd[r.raceId]-1; const v=t.get(r.driverId)||{f:99,n:0,rs:new Set()}; if(!v.rs.has(k)){v.rs.add(k);v.n++;} v.f=Math.min(v.f,k); t.set(r.driverId,v); }
const rkC={}; const realRank=(y,c)=>{ if(!rkC[y]){rkC[y]={}; cs.filter(x=>x.year===y-1).sort((a,b)=>a.positionDisplayOrder-b.positionDisplayOrder).forEach((x,i)=>rkC[y][linie(x.constructorId,y-1)]=i);} return rkC[y][c]; };
// letztes Jahr nur bis 2025 sinnvoll: Fahrer, die 2025 fahren, zählen nicht als "Ende"
const letztR={}; for(const d in letzt) letztR[d]=letzt[d]>=2025?9999:letzt[d];
const R=auswerten(RY,null,realRank,erst,letztR);
// ── Spiel ──
process.env.SIMCORE_FROM_INDEX='1';
const {getContext}=require('./sim-core'); const ctx=getContext();
const G={};
for(let s=0;s<SIMS;s++){
  ctx.initFromYear(START); const GY={},GR={},ERST={},LETZT={};
  for(let y=START;y<=ENDE;y++){ const gs=ctx.GAME_STATE; GY[y]={}; let rg=null; let k=0;
    for(let i=0;i<gs.races.length;i++){ try{
      ctx.applyGuestMoves(i); ctx.simulateTraining(i);
      if(!rg){ rg=vm.runInContext('_teamRangLetzteSaison()',ctx); GR[y]=rg; }
      ctx.simulateQualifying(i,false); const r=ctx.simulateRace(i,false); if(!r) continue;
      if(!gs.races[i].isIndy500){ for(const e of r.results){ const d=gs.drivers.find(x=>x.id===e.driver); if(!d) continue;
        const key=d.histId||d.id; if(ERST[key]==null) ERST[key]=y; LETZT[key]=y;
        const t=GY[y][e.team]=GY[y][e.team]||new Map(); const v=t.get(key)||{f:k,n:0}; v.n++; t.set(key,v); } k++; }
      ctx.applyRaceResults(r);
    }catch(err){ if(process.env.DEBUG) console.error(err);} }
    ctx.processSeasonEndEvents(); ctx.startNewSeason(); }
  for(const d in LETZT) if(LETZT[d]>=ENDE) LETZT[d]=9999;
  // Spielstart-Fahrer: erstes Jahr im Spiel = START ist kein Rookie-Nachweis → nur echte Debüts zählen (AB = START+2)
  const S=auswerten(GY,null,(y,t)=>GR[y]?GR[y][t]:null,ERST,LETZT);
  for(const b in S){ G[b]=G[b]||{}; for(const kk in S[b]) G[b][kk]=(G[b][kk]||0)+S[b][kk]/SIMS; }
  console.error('Sim '+(s+1)+' fertig');
}
const f=x=>x.toFixed(2);
console.log(`je Team-Saison (Kurzeinsatz = höchstens ${K} Rennen beim Team)   real · Spiel`);
for(const b of BANDS){ const r=R[b],g=G[b]; if(!r||!g) continue;
  console.log(`Rang ${b} (Team-Saisons ${r.ts} · ${g.ts.toFixed(0)})`);
  for(const [kk,l] of [['fahrer','Fahrer'],['f2','Anteil Team-Saisons mit ≤2 Fahrern'],['f3','  mit 3'],['f4','  mit 4+'],['kurz','Kurzeinsätze'],['kurzStart','  davon ab Runde 1'],['kurzMitte','  davon erst später'],['kurzRook','  davon Rookies'],['kurzRookEnde','  Rookie und Karriere zu Ende'],['kurzEnde','  Karriere zu Ende (alle)'],['ersatzBlock','später dazu, mehr als K Rennen'],['rook','Rookies gesamt'],['rookEnde','Rookies, Karriere im selben Jahr zu Ende']]){
    } }
