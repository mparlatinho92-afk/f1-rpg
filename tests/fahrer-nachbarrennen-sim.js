/**
 * fahrer-nachbarrennen-sim.js — Gegenstueck zu fahrer-nachbarrennen.js im Spiel, nur Nordamerika. (17.12.2026)
 *   node tests/fahrer-nachbarrennen-sim.js
 * „start" = Startjahr, „folge" = die drei Saisons danach. Antritt = Ergebnis, DNQ, DNPQ oder DNS.
 * „unbekannt" = Fahrer, die nach der Saison in keinem Kader mehr stehen (nicht gezaehlt).
 */
'use strict';
const path=require('path'),{chromium}=require('playwright');
(async()=>{const b=await chromium.launch(),p=await b.newPage();
await p.goto('file:///'+path.join(__dirname,'..','index.html').replace(/\\/g,'/').replace(/ /g,'%20'));await p.waitForTimeout(2500);
const z=await p.evaluate(()=>{window.alert=()=>{};window.confirm=()=>true;
const ioc=v=>{const c=v?(/^[A-Z]{3}$/.test(v)?v:convertEmojiToIOC(v)):null;return c&&c.length===3?c:null};
const NA=['USA','CAN','MEX'],out={};
for(const modus of ['start','folge'])for(const y0 of (modus==='start'?[1959,1960,1961,1962,1963,1964,1965,1966,1967,1968,1969,1970,1971,1972,1974,1975,1977,1978,1980,1981,1982]:[1961,1964,1967,1970,1974]))for(let k=0;k<(modus==='start'?6:4);k++){
 initFromYear(y0);
 for(let j=0;j<(modus==='start'?1:4);j++){
  if(j)startNewSeason();
  const y=y0+j;const land=GAME_STATE.races.map(r=>ioc(r.country));simulateSeasonRaces();
  if(modus==='folge'&&!j){ if(typeof processSeasonEndEvents==='function')try{processSeasonEndEvents()}catch(e){} continue;}
  const rs=GAME_STATE.results.map((x,i)=>({land:land[i],n:(GAME_STATE.races[i]||{}).name,f:new Set([...(x.results||[]),...(x.dnq||[]),...(x.dnpq||[]),...(x.dns||[])].map(r=>typeof r==='string'?r:(r.driver||r.id))),indy:istIndy500(GAME_STATE.races[i],y)})).filter(r=>!r.indy);
  const D={};for(const d of [...GAME_STATE.drivers,...(GAME_STATE.reserveDrivers||[]),...(GAME_STATE.retiredDrivers||[])])D[d.id]=d;
  const key=modus+' '+Math.floor(y/10)*10;const a=out[key]=out[key]||{h:[0,0],n:[0,0],s:[0,0],v:[0,0],f:0,nur:0,nurN:0,unb:0};
  for(const id of new Set(rs.flatMap(r=>[...r.f]))){const d=D[id];if(!d){a.unb++;continue}
   const n=ioc(d.nation),da=rs.filter(r=>r.f.has(id));if(da.length>rs.length/2)continue;
   if(NA.includes(n)){a.f++;for(const r of rs){const q=r.land===n?'h':NA.includes(r.land)?'n':'s';a[q][0]+=+r.f.has(id);a[q][1]++}
    if(!da.some(r=>!NA.includes(r.land))){a.nur++;if(da.some(r=>r.land!==n))a.nurN++}}
   else for(const r of rs)if(NA.includes(r.land)){a.v[0]+=+r.f.has(id);a.v[1]++}}
  if(modus==='folge'&&j<3&&typeof processSeasonEndEvents==='function')try{processSeasonEndEvents()}catch(e){}
 }}
return{out}});
const q=([a,b])=>b?(100*a/b).toFixed(0)+' % ('+a+'/'+b+')':'–';
for(const[k,a]of Object.entries(z.out))console.log(`${k}: daheim ${q(a.h)} · Nachbar ${q(a.n)} · sonst ${q(a.s)} · Fremde ${q(a.v)} · nur Region ${a.nur}/${a.f}, mit Nachbar ${a.nurN} · unbekannt ${a.unb}`);
await b.close()})();
