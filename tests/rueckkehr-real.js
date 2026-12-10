// rueckkehr-real.js — reale Rueckkehrer (obere Haelfte, ≥ halbe Saison, Folgejahr ohne Start, spaeter zurueck) 1980–1995,
// gleiche Definition wie tests/rueckkehr.js. Aufruf: node tests/rueckkehr-real.js
const P=process.cwd()+'/f1db-json-splitted/';
const R=require(P+'f1db-races-race-results.json'), RA=require(P+'f1db-races.json'), DS=require(P+'f1db-seasons-driver-standings.json');
const indy=new Set(RA.filter(r=>r.grandPrixId==='indianapolis'&&r.year<=1960).map(r=>r.id));
const yr={};RA.forEach(r=>yr[r.id]=r.year);const nR={};RA.forEach(r=>{if(!indy.has(r.id))nR[r.year]=(nR[r.year]||0)+1});
const starts={};R.forEach(e=>{if(indy.has(e.raceId))return;const y=yr[e.raceId];(starts[y]=starts[y]||{});starts[y][e.driverId]=(starts[y][e.driverId]||0)+1});
const pos={};DS.forEach(s=>{(pos[s.year]=pos[s.year]||{})[s.driverId]=s.positionNumber});
const out=[];
for(let y=1980;y<=1995;y++){const st=starts[y]||{};const stamm=Object.keys(st).filter(d=>st[d]>=nR[y]/2).sort((a,b)=>(pos[y][a]||99)-(pos[y][b]||99));
 const oben=stamm.slice(0,Math.ceil(stamm.length/2));
 for(const d of oben){if((starts[y+1]||{})[d])continue;let z=null;for(let k=y+2;k<=2025;k++)if((starts[k]||{})[d]){z=k;break;}
  if(z)out.push(`${y}: ${d} (P${pos[y][d]}) → zurück ${z}`);}}
console.log(out.join('\n'));
