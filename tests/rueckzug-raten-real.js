/**
 * rueckzug-raten-real.js — Rückzug auf Raten (23.12.2026, F1DB, ohne Indy 500): nach der letzten vollen Saison
 * (≥ V Starts) nur noch Jahre mit ≤ D Starts. Schwellen-Gegenmessung, Heimrennen-Anteil gegen Kalender,
 * durch realen Tod/Ausfall erklärte Fälle (ausfaelle-real.js, fatal-accidents.js).
 * Aufruf: node tests/rueckzug-raten-real.js
 */

const R=require('path').join(__dirname,'..','f1db-json-splitted')+'/';
const races=require(R+'f1db-races.json'), res=require(R+'f1db-races-race-results.json'), gp=require(R+'f1db-grands-prix.json'), drv=require(R+'f1db-drivers.json');
const indy=new Set(races.filter(r=>r.grandPrixId==='indianapolis').map(r=>r.id)), rc=new Map(races.map(r=>[r.id,r]));
const land=new Map(gp.map(g=>[g.id,g.countryId])), nat=new Map(drv.map(d=>[d.id,d.nationalityCountryId]));
const heim=(d,id)=>land.get(rc.get(id).grandPrixId)===nat.get(d);
const kal={}; for(const r of races) if(!indy.has(r.id)) (kal[r.year]=kal[r.year]||[]).push(r.id);
const st={}; for(const e of res){ if(indy.has(e.raceId)) continue; ((st[e.driverId]=st[e.driverId]||{})[e.year]=st[e.driverId][e.year]||new Set()).add(e.raceId); }
function faelle(VOLL,DUENN){ const out=[]; for(const d in st){ const ys=Object.keys(st[d]).map(Number).sort((a,b)=>a-b), last=ys[ys.length-1]; if(last>=2025) continue;
  const voll=ys.filter(y=>st[d][y].size>=VOLL); if(!voll.length) continue; const lv=Math.max(...voll), danach=ys.filter(y=>y>lv);
  if(!danach.length||danach.some(y=>st[d][y].size>DUENN)) continue; out.push({d,lv,danach}); } return out; }
const basis=new Map(faelle(5,2).map(f=>[f.d,f]));
console.log('Schwellen (volle Saison ≥ V, danach nur Jahre ≤ D Starts): Fälle · neu gegen 5/2 · weg gegen 5/2');
for(const V of [4,5,6,8]) for(const D of [1,2,3]){ const f=faelle(V,D), m=new Map(f.map(x=>[x.d,x]));
  const neu=f.filter(x=>!basis.has(x.d)), weg=[...basis.keys()].filter(k=>!m.has(k));
  console.log(`  V≥${V} D≤${D}: ${String(f.length).padStart(3)} · +${neu.length} ${neu.slice(0,5).map(x=>x.d+' ('+x.danach.map(y=>y+':'+st[x.d][y].size).join(' ')+')').join(', ')} · −${weg.length}`); }
// Wie groß ist das letzte "volle" Jahr? Verteilung der Starts im Jahr vor dem Rückzug und Abstand zu den dünnen Jahren
// Heimrennen: Anteil der Starts zu Hause vs. Anteil der Heimrennen im Kalender derselben Jahre
function heimQuote(liste,label){ let s=0,h=0,k=0,kh=0,fahrer=0,nurHeim=0; for(const f of liste){ let fs=0,fh=0; for(const y of f.danach){ for(const id of st[f.d][y]){ s++; fs++; if(heim(f.d,id)){h++;fh++;} } for(const id of kal[y]){ k++; if(heim(f.d,id)) kh++; } } fahrer++; if(fh===fs) nurHeim++; }
  console.log(`  ${label.padEnd(44)} Fahrer ${String(fahrer).padStart(3)} · Starts zu Hause ${h}/${s} = ${(100*h/s).toFixed(0)} % · Heimrennen im Kalender ${(100*kh/k).toFixed(0)} % · nur Heim ${nurHeim}`); }
console.log('\nHeimrennen in den dünnen Jahren am Ende:');
heimQuote(faelle(5,2),'Rückzug auf Raten 5/2 (alle)');
heimQuote(faelle(5,2).filter(f=>f.danach.length>=2||f.danach[f.danach.length-1]-f.lv>=3),'  davon ≥2 dünne Jahre oder ≥3 J. Spanne');
// Vergleich: dünne Jahre MITTEN in der Karriere (danach kommt noch ein volles Jahr)
const mitte=[]; for(const d in st){ const ys=Object.keys(st[d]).map(Number); for(const y of ys) if(st[d][y].size<=2 && ys.some(z=>z>y&&st[d][z].size>=5) && ys.some(z=>z<y&&st[d][z].size>=5)) mitte.push({d,danach:[y]}); }
heimQuote(mitte,'Vergleich: dünnes Jahr mitten in der Karriere');
const gast=[]; for(const d in st){ const ys=Object.keys(st[d]).map(Number); if(ys.every(y=>st[d][y].size<=2)) gast.push({d,danach:ys}); }
heimQuote(gast,'Vergleich: nie mehr als 2 Starts im Jahr');
for(const [a,b] of [[1950,1969],[1970,1989],[1990,2024]]) heimQuote(faelle(5,2).filter(f=>f.lv>=a&&f.lv<=b),`Rückzug 5/2, letzte volle ${a}–${b}`);
// Erklärte dünne Jahre: realer Ausfall (Tod, Verletzung, Krankheit, Sperre) im dünnen Jahr
const fs=require('fs'); const AU=require('vm').runInNewContext(fs.readFileSync(require('path').join(__dirname,'..','data')+'/ausfaelle-real.js','utf8')+';REAL_AUSFAELLE');
const FA=require('vm').runInNewContext(fs.readFileSync(require('path').join(__dirname,'..','data')+'/fatal-accidents.js','utf8')+';REAL_FATAL_ACCIDENTS');
const erkl=f=>f.danach.some(y=>(AU[y]||[]).some(a=>a.id===f.d))||(FA[f.d]&&+FA[f.d].tod.slice(0,4)===f.danach[f.danach.length-1]);
const F=faelle(5,2), E=F.filter(erkl);
console.log(`\n5/2: ${F.length} Fälle, davon durch realen Ausfall/Tod im dünnen Jahr erklärt: ${E.length} (${E.map(f=>f.d+' '+f.danach.join('/')).join(', ')})`);
const einJahr=F.filter(f=>!erkl(f)&&f.danach.length===1&&f.danach[0]===f.lv+1);
console.log(`unerklärt, genau ein dünnes Jahr direkt danach: ${einJahr.length}; unerklärt mit Lücke oder mehreren dünnen Jahren: ${F.filter(f=>!erkl(f)).length-einJahr.length}`);
