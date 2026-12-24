/**
 * duenne-jahre-real.js — Wie verlässlich sind PACE_RATINGS-Jahreswerte aus wenigen Rennen? (23.12.2026, F1DB)
 * Quali-Duell gegen Teamkollegen mit voller Saison (≥ 6 Starts, gleicher Meldebewerber): liegt der laut Jahreswert
 * Stärkere vorn? Nach Starts des Fahrers im Jahr (1–2 / 3–5 / 6+) und ob davor eine Pause ≥ 2 Jahre lag.
 * Aufruf: node tests/duenne-jahre-real.js [alle|vor1970|ab1970]
 */

const fs=require('fs'), R='C:/Projekte/F1 RPG HTML/';
const PR=require('vm').runInNewContext(fs.readFileSync(R+'data/f1db.js','utf8')+';PACE_RATINGS',{window:{},console});
const races=require(R+'f1db-json-splitted/f1db-races.json'), res=require(R+'f1db-json-splitted/f1db-races-race-results.json'), q=require(R+'f1db-json-splitted/f1db-races-qualifying-results.json');
const indy=new Set(races.filter(r=>r.grandPrixId==='indianapolis').map(r=>r.id)), rYear=new Map(races.map(r=>[r.id,r.year]));
const starts={}; for(const e of res){ if(indy.has(e.raceId)) continue; const k=e.driverId+'|'+e.year; (starts[k]=starts[k]||new Set()).add(e.raceId); }
const pause=(d,y)=>{const ys=Object.keys(PR[d]||{}).map(Number).filter(x=>x<y);return ys.length?y-Math.max(...ys):99;};
const sed=require(R+'f1db-json-splitted/f1db-seasons-entrants-drivers.json'); const rRound=new Map(races.map(r=>[r.id,r.round]));
const ent=(d,c,y,rd)=>{const x=sed.find(z=>z.year===y&&z.driverId===d&&z.constructorId===c&&z.rounds.includes(rd));return x?x.entrantId:'?';};
const ERA=process.argv[2]||'alle';
const byRace={}; for(const e of q){ if(indy.has(e.raceId)||e.positionNumber==null) continue; (byRace[e.raceId]=byRace[e.raceId]||[]).push(e); }
const grp={}; const add=(k,ok,dp)=>{(grp[k]=grp[k]||{n:0,ok:0,gross:0,falsch:0}); grp[k].n++; if(ok) grp[k].ok++; if(dp>=5){grp[k].gross++; if(!ok) grp[k].falsch++;}};
const faelle=[];
for(const id in byRace){ const y=rYear.get(+id), a=byRace[id];
  for(const e of a) for(const o of a){ if(o===e||o.constructorId!==e.constructorId) continue;
    const pe=PR[e.driverId]?.[y]?.[0], po=PR[o.driverId]?.[y]?.[0]; if(!(pe>0&&po>0)||pe===po) continue;
    if(pe<po) continue;   // nur aus Sicht des laut Pace Stärkeren
    const S=(starts[e.driverId+'|'+y]||new Set()).size, So=(starts[o.driverId+'|'+y]||new Set()).size;
    if(So<6) continue;    // Teamkollege mit vollem Jahr als Maßstab
    if(ent(e.driverId,e.constructorId,y,rRound.get(+id))!==ent(o.driverId,o.constructorId,y,rRound.get(+id))) continue; if(ERA==='vor1970'&&y>=1970) continue; if(ERA==='ab1970'&&y<1970) continue;
    const ok=e.positionNumber<o.positionNumber, p=pause(e.driverId,y);
    const k=(S<=2?'1–2 Starts':S<=5?'3–5 Starts':'6+ Starts')+(p>=2&&p<99?', nach Pause':'');
    add(k,ok,pe-po); if(S<=2&&pe-po>=5&&!ok) faelle.push(`${e.driverId} ${y} (${pe}) hinter ${o.driverId} (${po})`);
  }}
for(const k of Object.keys(grp).sort()) { const g=grp[k]; console.log(k.padEnd(26),'Paare',String(g.n).padStart(5),'· Pace-Stärkerer vorn im Quali',(100*g.ok/g.n).toFixed(0)+'%','· bei ≥5 Pace Vorsprung trotzdem hinten',g.gross?`${g.falsch}/${g.gross} = ${(100*g.falsch/g.gross).toFixed(0)}%`:'-'); }
console.log(`\nFälle 1–2 Starts, ≥5 Pace vorn, im Quali hinten: ${faelle.length}`); console.log(faelle.slice(0,25).join('\n'));
