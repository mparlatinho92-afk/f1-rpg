// verletzungen-real.js — Dauer realer Verletzungs-/Krankheits-/Sperr-Ausfaelle aus F1DB (Liste: tests/verletzungen-faelle.json,
// Quelle Nutzer-Sheet „F1 RPG Historisch Todesfaelle/Verletzungen“, 11.12.2026). Aufruf: node tests/verletzungen-real.js
// Je Fall: Team, laengste Luecke im Jahr (Teamrennen ohne ihn), ab Runde, Rueckkehr (auch Folgejahr) oder „nie (Team)“.
const P=process.cwd()+'/f1db-json-splitted/';const R=require(P+'f1db-races-race-results.json'),RA=require(P+'f1db-races.json'),D=require(P+'f1db-drivers.json');
const F=require(require('path').join(__dirname,'verletzungen-faelle.json'));
const norm=s=>String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z]/g,'');
const byName={};D.forEach(d=>{[d.name,d.fullName,d.firstName+' '+d.lastName].forEach(n=>{if(n)byName[norm(n)]=d.id})});
const yr={},rd={};RA.forEach(r=>{yr[r.id]=r.year;rd[r.id]=r.round});const byYear={};RA.filter(r=>!(r.grandPrixId==='indianapolis'&&r.year<=1960)).forEach(r=>(byYear[r.year]=byYear[r.year]||[]).push(r));
const ent={};R.forEach(e=>{(ent[e.raceId]=ent[e.raceId]||[]).push(e)});
const out=[];
for(const [typ,name,y] of F){const id=byName[norm(name)]||byName[norm(name.replace(/^JJ /,'J.J. '))];if(!id){out.push([typ,name,y,'?']);continue;}
 // Team = Konstrukteur mit den meisten Meldungen des Fahrers im Jahr; Rennen des Teams ab Saison y und y+1
 const rs=[...(byYear[y]||[]),...(byYear[y+1]||[])].sort((a,b)=>a.year-b.year||a.round-b.round);
 const mine={};(byYear[y]||[]).forEach(r=>(ent[r.id]||[]).filter(e=>e.driverId===id).forEach(e=>mine[e.constructorId]=(mine[e.constructorId]||0)+1));
 const k=Object.entries(mine).sort((a,b)=>b[1]-a[1])[0];if(!k){out.push([typ,name,y,'keine Meldung']);continue;}
 const team=k[0];const seq=rs.filter(r=>(ent[r.id]||[]).some(e=>e.constructorId===team)).map(r=>({y:r.year,r:r.round,da:(ent[r.id]||[]).some(e=>e.driverId===id&&e.constructorId===team)}));
 // laengste Luecke nach erster Meldung im Jahr y, die im Jahr y beginnt
 let best=null;for(let i=0;i<seq.length;i++){if(seq[i].da)continue;if(i===0||!seq[i-1].da)continue;if(seq[i].y!==y)continue;let j=i;while(j<seq.length&&!seq[j].da)j++;const L=j-i;const zur=j<seq.length?seq[j].y+' R'+seq[j].r:'nie (Team)';if(!best||L>best.L)best={L,ab:'R'+seq[i].r,zur};}
 out.push([typ,name,y,team,best?best.L:0,best?best.ab:'-',best?best.zur:'-']);}
console.log(out.map(o=>o.join(' | ')).join('\n'));
