#!/usr/bin/env node
/**
 * rookie-kurzkarriere.js — relativer Startplatz (Platz / Feld) Spiel gegen real, getrennt nach Rookie/übrige,
 * realem Werks-/Kundenwagen, PACE_RATINGS[0]-Band und Länge der realen Karriere (≤ 5 / 6–20 / > 20 Starts).
 * Dazu je Gruppe: Ø Kundenabschlag im Spiel (kundenAbschlag), Anteil Starts mit Abschlag, Spiel-Pace minus PR0.
 * Zeigt, ob eine Lücke am Wagen (Abschlag trifft nicht) oder an den Pace-Daten (Neulings-Prior) liegt.
 * Anders als rookie-paarvergleich.js: alle Spiel-Saisons eines realen Fahrers, auch beim falschen Konstrukteur.
 * Befund BEFUNDE 26.12.2026 (2). Gegenprobe neuer Pace-Daten: SIMCORE_PACE=<pace_ratings_compact.js mit Spalten 2/3>.
 * Aufruf: node tests/rookie-kurzkarriere.js [Sims=6]   (1950–1979, ≈ 40 s)
 */
const fs=require('fs'),path=require('path');const ROOT=path.join(__dirname,'..');process.env.SIMCORE_FROM_INDEX='1';
const SIMS=+process.argv[2]||6,START=1950,ENDE=1979;
const L=f=>JSON.parse(fs.readFileSync(path.join(ROOT,'f1db-json-splitted',f),'utf8'));
const {getContext}=require(ROOT+'/tests/sim-core');const ctx=getContext();const vm=require('vm');
const PR=vm.runInContext('PACE_RATINGS',ctx);const KA=vm.runInContext('kundenAbschlag',ctx);
const dek=y=>Math.floor(y/10)*10;
const races=L('f1db-races.json');const indy=new Set(races.filter(r=>r.circuitId==='indianapolis'&&r.year<=1960).map(r=>r.id));
const grid={};for(const g of L('f1db-races-starting-grid-positions.json'))if(g.positionNumber)grid[g.raceId+'|'+g.driverId]=g.positionNumber;
const rr=L('f1db-races-race-results.json').filter(r=>!indy.has(r.raceId)&&!['DNQ','DNPQ','EX','DNS'].includes(r.positionText));
const RE={},KAR={};for(const r of rr){if(!(RE[r.driverId]<=r.year))RE[r.driverId]=r.year;KAR[r.driverId]=(KAR[r.driverId]||0)+1;}
const ENTR={};for(const e of L('f1db-seasons-entrants-drivers.json'))for(const rd of e.rounds||[])ENTR[e.year+'|'+rd+'|'+e.driverId+'|'+e.constructorId]=e.entrantId;
const {istWerk}=require(ROOT+'/tools/werk-regel.js');
const feld={};for(const r of rr)feld[r.raceId]=(feld[r.raceId]||0)+1;
const RR={};for(const r of rr){if(r.year<START||r.year>ENDE)continue;const g=grid[r.raceId+'|'+r.driverId];const z=RR[r.driverId+'|'+r.year]=RR[r.driverId+'|'+r.year]||{st:0,gn:0,rel:0,werk:0,kunde:0,rook:RE[r.driverId]===r.year};
 if(istWerk(r.year,r.constructorId,ENTR[r.year+'|'+r.round+'|'+r.driverId+'|'+r.constructorId]||'?'))z.werk++;else z.kunde++;z.st++;if(g){z.gn++;z.rel+=g/feld[r.raceId];}}
// real: rel grid nach PR0-Band, Rookie vs Erfahren, Kunde
const B=p=>p==null?'?':p<60?'<60':p<70?'60-69':p<80?'70-79':'80+';
const T={};const add=(k,f,v)=>{const t=T[k]=T[k]||{};t[f]=(t[f]||0)+v;};
for(const [k,z] of Object.entries(RR)){if(!z.gn)continue;const [h,y]=k.split('|');const p=PR[h]&&PR[h][y]?PR[h][y][0]:null;const g=(z.rook?'R':'V')+(z.kunde>z.werk?'K':'W');
 add(g+'|'+B(p),'n',1);add(g+'|'+B(p),'real',z.rel/z.gn);add(g+'|kar'+(KAR[h]<=5?'≤5':KAR[h]<=20?'6-20':'>20'),'n',1);add(g+'|kar'+(KAR[h]<=5?'≤5':KAR[h]<=20?'6-20':'>20'),'real',z.rel/z.gn);}
for(let s=0;s<SIMS;s++){ctx.initFromYear(START);const erst={};
 for(let y=START;y<=ENDE;y++){const gs=ctx.GAME_STATE;const SZ={};
  for(let i=0;i<gs.races.length;i++){try{ctx.applyGuestMoves(i);ctx.simulateTraining(i);const q=ctx.simulateQualifying(i,false);const r=ctx.simulateRace(i,false);if(!r)continue;
   if(!gs.races[i].isIndy500){const gr={};((q&&q.results)||[]).forEach((e,j)=>gr[e.driver]=e.position||j+1);
    for(const e of r.results){const d=gs.drivers.find(x=>x.id===e.driver);if(!d||!d.histId)continue;if(erst[d.histId]===undefined)erst[d.histId]=y;
     const team=gs.teams.find(t=>t.id===d.team||t.id===e.team)||gs.teams.find(t=>t.name===e.teamName);
     const z=SZ[d.histId]=SZ[d.histId]||{gn:0,rel:0,ab:0,an:0,hit:0,pace:0};if(gr[e.driver]){z.gn++;z.rel+=gr[e.driver]/r.results.length;}
     const a=team?KA(d,team,y):0;z.ab+=a;z.an++;if(a>0)z.hit++;z.pace+=d.pace||0;}}
   ctx.applyRaceResults(r);}catch(err){}}
  for(const [h,z] of Object.entries(SZ)){const rz=RR[h+'|'+y];if(!rz||!z.gn||!rz.gn)continue;if(rz.rook&&erst[h]!==y)continue;const g=(rz.rook?'R':'V')+(rz.kunde>rz.werk?'K':'W');
   const p=PR[h]&&PR[h][y]?PR[h][y][0]:null;
   for(const kk of [g+'|'+B(p),g+'|kar'+(KAR[h]<=5?'≤5':KAR[h]<=20?'6-20':'>20'),g+'|alle']){add(kk,'gn',1);add(kk,'game',z.rel/z.gn);add(kk,'greal',rz.rel/rz.gn);add(kk,'ab',z.ab/z.an);add(kk,'hit',z.hit/z.an);add(kk,'dp',p!=null?z.pace/z.an-p:0);}}
  ctx.processSeasonEndEvents();ctx.startNewSeason();}console.error('Sim',s+1);}
console.log('Gruppe | Fahrer real (alle) Ø rel.Grid real | paarweise je Sim: n · Spiel · real · Ø Abschlag · Anteil Starts mit Abschlag · Spiel-Pace minus PR0');
for(const k of Object.keys(T).sort()){const t=T[k];console.log(k.padEnd(14),(t.n||0)+'',t.n?(t.real/t.n).toFixed(3):'-','|',t.gn?[(t.gn/SIMS).toFixed(1),(t.game/t.gn).toFixed(3),(t.greal/t.gn).toFixed(3),(t.ab/t.gn).toFixed(1),(100*t.hit/t.gn).toFixed(0)+'%',(t.dp/t.gn).toFixed(1)].join(' · '):'');}
