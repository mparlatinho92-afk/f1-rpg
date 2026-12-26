#!/usr/bin/env node
/**
 * rookie-paarvergleich.js — derselbe echte Rookie im selben (echten) Debütjahr: Starts, relativer Startplatz
 * (Platz / Feld) und Saison mit Podium im Spiel gegen real, getrennt nach „Team im Spiel = realer Konstrukteur"
 * Getrennt nach Rookie/übrige und realem Werks- oder Kundenwagen (Werk = Meldebewerber laut
 * tools/werksmeldungen.json). Zeigt, ob der Fahrer oder der Wagen den Unterschied macht.
 * ⚠ Konstrukteur-Abgleich über den Namensanfang (lotus ↔ Lotus); Kundenwagen zählen als „gleich".
 * Aufruf: node tests/rookie-paarvergleich.js [Sims=6] [Start=1950] [Saisons=30]. Befund BEFUNDE 25.12.2026 (3).
 */
const fs=require('fs'),path=require('path');const ROOT=path.join(__dirname,'..');process.env.SIMCORE_FROM_INDEX='1';
const SIMS=+process.argv[2]||6,START=+process.argv[3]||1950,N=+process.argv[4]||30,ENDE=START+N-1;
const L=f=>JSON.parse(fs.readFileSync(path.join(ROOT,'f1db-json-splitted',f),'utf8'));
const {getContext}=require(ROOT+'/tests/sim-core');const ctx=getContext();
const dek=y=>Math.floor(y/10)*10;
const races=L('f1db-races.json');const indy=new Set(races.filter(r=>r.circuitId==='indianapolis'&&r.year<=1960).map(r=>r.id));
const CN={};for(const c of L('f1db-constructors.json'))CN[c.id]=(c.name||c.id).toLowerCase();
const grid={};for(const g of L('f1db-races-starting-grid-positions.json'))if(g.positionNumber)grid[g.raceId+'|'+g.driverId]=g.positionNumber;
const rr=L('f1db-races-race-results.json').filter(r=>!indy.has(r.raceId)&&!['DNQ','DNPQ','EX','DNS'].includes(r.positionText));
const RE={};for(const r of rr)if(!(RE[r.driverId]<=r.year))RE[r.driverId]=r.year;
// real: Rookie-Saison je Fahrer: Starts, Ø Grid, Konstrukteure, Feldgröße
const ENTR={};for(const e of L('f1db-seasons-entrants-drivers.json'))for(const rd of e.rounds||[])ENTR[e.year+'|'+rd+'|'+e.driverId+'|'+e.constructorId]=e.entrantId;
const ent=r=>ENTR[r.year+'|'+r.round+'|'+r.driverId+'|'+r.constructorId]||'?';
const cnt={};for(const r of rr){const k=r.year+'|'+r.constructorId;(cnt[k]=cnt[k]||{})[ent(r)]=(cnt[k][ent(r)]||0)+1;}
const { istWerk: _istWerk } = require('../tools/werk-regel.js'); // Werk aus der gepflegten Tabelle tools/werksmeldungen.json
const RR={};const feld={};for(const r of rr){feld[r.raceId]=(feld[r.raceId]||0)+1;}
for(const r of rr){if(r.year<START||r.year>ENDE)continue;const g=grid[r.raceId+'|'+r.driverId];const z=RR[r.driverId+'|'+r.year]=RR[r.driverId+'|'+r.year]||{y:r.year,st:0,gs:0,gn:0,rel:0,kon:new Set(),pod:0,werk:0,kunde:0,rook:RE[r.driverId]===r.year};if(_istWerk(r.year,r.constructorId,ent(r)))z.werk++;else z.kunde++;
 z.st++;if(g){z.gs+=g;z.gn++;z.rel+=g/feld[r.raceId];}z.kon.add(CN[r.constructorId]);if(r.positionNumber&&r.positionNumber<=3)z.pod++;}
const A={};const add=(y,k,v)=>{const d=A[dek(y)]=A[dek(y)]||{};d[k]=(d[k]||0)+v;};
for(let s=0;s<SIMS;s++){ctx.initFromYear(START);const erst={};
 for(let y=START;y<=ENDE;y++){const gs=ctx.GAME_STATE;const SZ={};
  for(let i=0;i<gs.races.length;i++){try{ctx.applyGuestMoves(i);ctx.simulateTraining(i);const q=ctx.simulateQualifying(i,false);const r=ctx.simulateRace(i,false);if(!r)continue;
   if(!gs.races[i].isIndy500){const gr={};const ql=(q&&q.results)||[];ql.forEach((e,j)=>gr[e.driver]=e.position||j+1);
    for(const e of r.results){const d=gs.drivers.find(x=>x.id===e.driver);if(!d||!d.histId)continue;if(erst[d.histId]===undefined)erst[d.histId]=y;
      const z=SZ[d.histId]=SZ[d.histId]||{st:0,gs:0,gn:0,rel:0,tn:new Set(),pod:0};z.st++;if(gr[e.driver]){z.gs+=gr[e.driver];z.gn++;z.rel+=gr[e.driver]/r.results.length;}z.tn.add((e.teamName||'').toLowerCase());if(!e.dnf&&e.position<=3)z.pod++;}}
   ctx.applyRaceResults(r);}catch(err){}}
  for(const [h,z] of Object.entries(SZ)){const rz=RR[h+'|'+y];if(!rz)continue;if(rz.rook&&erst[h]!==y)continue;
    const gleich=[...z.tn].some(t=>[...rz.kon].some(k=>t.includes(k.split(' ')[0])||k.includes(t.split(' ')[0])));if(!gleich)continue;const kk=(rz.rook?'R':'V')+(rz.kunde>rz.werk?'K':'W');
    add(y,'n'+kk,1);add(y,'st'+kk,z.st);add(y,'rst'+kk,rz.st);add(y,'pod'+kk,z.pod>0?1:0);add(y,'rpod'+kk,rz.pod>0?1:0);
    if(z.gn&&rz.gn){add(y,'p'+kk,1);add(y,'rel'+kk,z.rel/z.gn);add(y,'rrel'+kk,rz.rel/rz.gn);}}
  ctx.processSeasonEndEvents();ctx.startNewSeason();}
 console.error('Sim',s+1);}
const pc=(a,b)=>b?(100*(a||0)/b).toFixed(1)+' %':'–';
console.log('Gleicher Fahrer, gleiches Jahr, im Spiel beim realen Konstrukteur. R = Rookie (echtes Debütjahr), V = übrige; W = real im Werkswagen, K = real im Kundenwagen');
console.log('Dekade | Art | Fahrer je Sim | Starts Spiel/real | rel. Startplatz (Platz/Feld) Spiel/real | Saison mit Podium Spiel/real');
for(const k of Object.keys(A).sort())for(const kk of ['RW','RK','VW','VK']){const d=A[k];if(!d['n'+kk])continue;
 console.log(`${k}er | ${kk} | ${(d['n'+kk]/SIMS).toFixed(1)} | ${(d['st'+kk]/d['n'+kk]).toFixed(1)}/${(d['rst'+kk]/d['n'+kk]).toFixed(1)} | ${(d['rel'+kk]/d['p'+kk]).toFixed(3)}/${(d['rrel'+kk]/d['p'+kk]).toFixed(3)} | ${pc(d['pod'+kk],d['n'+kk])}/${pc(d['rpod'+kk],d['n'+kk])}`);}
