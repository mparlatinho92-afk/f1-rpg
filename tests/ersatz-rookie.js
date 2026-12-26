#!/usr/bin/env node
/**
 * ersatz-rookie.js — Ersatzfahrer mitten in der Saison: Rookie-Slot (_seatRookieChance) gegen tatsächlichen Rookie-Anteil
 * nach Team-Rang, dazu der Weg jedes Rookie-Debüts mitten in der Saison (Aufrufer von acquireSeatDriver aus dem Stack).
 * Rookie = nie gestartet (getF1DebutYear) oder Debüt in diesem Jahr. Sollstand: tatsächlich ≈ Slot (Rang 4–5 ≈ 19 %).
 * Befund BEFUNDE 26.12.2026 (4).
 *
 * Aufruf: SIMCORE_FROM_INDEX=1 node tests/ersatz-rookie.js [Sims=4] [Start=1998] [Saisons=28]
 */
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.join(__dirname,'..');
const [SIMS=4,START=1998,SAISONS=28]=process.argv.slice(2).map(Number);
const ENDE=START+SAISONS-1,AB=START+2;
const band=pr=>pr==null||pr<0?'neu':pr<3?'1-3':pr<5?'4-5':pr<7?'6-7':'8+';
process.env.SIMCORE_FROM_INDEX='1';
const {getContext}=require('./sim-core'); const ctx=getContext();
const ACQ=new Map(); // driverKey -> letzter Aufruf
const origA=ctx.acquireSeatDriver;
ctx.acquireSeatDriver=function(teamId,year,opts={}){
  const st=(new Error().stack||'').split('\n').slice(2,4).map(l=>(l.match(/at (\S+)/)||[])[1]||'?').filter(n=>n!=='Object.acquireSeatDriver').join('<');
  const gs=ctx.GAME_STATE; const v=opts.replacedVictim?gs.drivers.find(x=>x.id===opts.replacedVictim.id):null;
  const grund=!opts.replacedVictim?'ohne Opfer':v?(v.status==='deceased'?'Tod':v.status==='injured'||v._verletzt?'Verletzung':!v.team?'Entlassung/Abgang':'Opfer '+(v.status||'aktiv')):'Opfer ?';
  // Rookie-Slot-Chance vorher lesen
  const ch=vm.runInContext(`_seatRookieChance(${JSON.stringify(teamId)})`,ctx);
  const mitte=(gs.currentRace||0)>0;
  // Kandidaten im Profil „erfahren" (wie acquireSeatDriver: _isBeginner braucht debutYear)
  const pool=(gs.reservePool||[]).filter(p=>!/^(gen|exp)-/.test(p.id)&&(!p.status||p.status==='active'));
  const nieGest=p=>!ctx.getF1DebutYear(p);
  const r=origA.apply(this,arguments);
  if(mitte&&r&&r.driver){ const rk=Object.entries(gs.teamStandings||{}).map(([id,s])=>({id,p:s.points||0})).sort((a,b)=>b.p-a.p).findIndex(x=>x.id===teamId);
    const b=band(rk); const o=Q[b]=Q[b]||{n:0,rook:0,ch:0,poolNie:0,poolAlle:0}; o.n++; o.ch+=ch; if(nieGest(r.driver)||ctx.getF1DebutYear(r.driver)>=year) o.rook++;
    o.poolNie+=pool.filter(nieGest).length; o.poolAlle+=pool.length; }
  if(r&&r.driver){ const d=r.driver; ACQ.set(d.histId||d.name,{st,grund,rookieOpt:opts.rookie===true,ch,src:r.source,leer:opts.leerAb!=null,race:gs.currentRace||0}); }
  return r; };
const T={}; const Q={}; const add=(b,k)=>{T[b]=T[b]||{_n:0};T[b][k]=(T[b][k]||0)+1;T[b]._n++;};
const bsp=[];
for(let s=0;s<SIMS;s++){ ctx.initFromYear(START); const gest=new Set();
  for(let y=START;y<=ENDE;y++){ const gs=ctx.GAME_STATE; let rg=null;
    for(let i=0;i<gs.races.length;i++){ try{
      ctx.applyGuestMoves(i); ctx.simulateTraining(i); if(!rg) rg=vm.runInContext('_teamRangLetzteSaison()',ctx);
      ctx.simulateQualifying(i,false); const r=ctx.simulateRace(i,false); if(!r) continue;
      if(!gs.races[i].isIndy500) for(const e of r.results){ const d=gs.drivers.find(x=>x.id===e.driver); if(!d) continue; const k=d.histId||d.name;
        if(gest.has(k)) continue; gest.add(k);
        if(y>=AB&&i>0){ const b=band(rg[e.team]); const a=ACQ.get(k);
          let weg; if(a&&a.race<=i) weg=`${a.st} | ${a.grund}${a.rookieOpt?' | Debüt-Pflicht':''} | ${a.src}`; else weg=d._gast||d.isGuest?'Gastmeldung':'kein acquireSeatDriver';
          add(b,weg); if(b==='4-5'&&bsp.length<40) bsp.push(`${y} R${i+1} ${d.name} → ${gs.teams.find(t=>t.id===e.team)?.name} pace ${Math.round(d.currentPace||d.pace)} [${weg}]${a?' Rookie-Chance '+a.ch:''}`); }
      }
      ctx.applyRaceResults(r);
    }catch(err){ if(process.env.DEBUG) console.error(err);} }
    ctx.processSeasonEndEvents(); ctx.startNewSeason(); }
  console.error('Sim '+(s+1)+' fertig'); }
for(const b of ['1-3','4-5','6-7','8+','neu']){ const o=T[b]; if(!o) continue; console.log(`\n${b}: ${(o._n/SIMS).toFixed(1)} Rookie-Debüts mitten in der Saison je Lauf`);
  for(const [k,v] of Object.entries(o).filter(([k])=>k!=='_n').sort((a,b)=>b[1]-a[1])) console.log('  '+(v/SIMS).toFixed(2).padStart(5)+'  '+k); }
for(const b in Q){ const o=Q[b]; console.log(`Ersatz mitten in der Saison Rang ${b}: ${(o.n/SIMS).toFixed(1)} je Lauf, Rookie-Slot-Chance Ø ${(100*o.ch/o.n).toFixed(0)}%, tatsächlich Rookie ${(100*o.rook/o.n).toFixed(0)}%, echter Pool Ø ${(o.poolAlle/o.n).toFixed(0)} davon nie gestartet ${(100*o.poolNie/Math.max(1,o.poolAlle)).toFixed(0)}%`); }
console.log('\nBeispiele Rang 4–5:\n'+bsp.join('\n'));
