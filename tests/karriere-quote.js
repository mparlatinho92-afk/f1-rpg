/**
 * Karriere-Quote: wie oft fährt ein Stammfahrer (≥ 5 Starts) im Folgejahr NICHT mehr voll (< 5 Starts)?
 * Nach WM-Platz und Alter, real (F1DB, gleiche Jahre) gegen Spiel. Tod im Folgejahr zählt nicht. Maßstab für ein
 * emergentes Karriereende ohne Skript: das Spiel soll die Häufigkeit treffen, nicht den echten Termin.
 * OHNE=1: ohne historisches Karriereende im Cockpit (überschreibt echtesEndeDurchTod im Sim-Kontext).
 *   SIMCORE_FROM_INDEX=1 node tests/karriere-quote.js [Start=1955] [Saisons=12] [Sims=3]
 */
const [START = 1955, N = 12, SIMS = 3] = process.argv.slice(2).map(Number);
const BIS = START + N - 2;   // letzte Saison mit bekanntem Folgejahr
const wmB = p => p <= 3 ? 'WM 1–3' : p <= 6 ? 'WM 4–6' : p <= 12 ? 'WM 7–12' : 'WM 13+';
const altB = a => a == null ? null : a < 30 ? '< 30' : a < 35 ? '30–34' : '35+';
const B = ['WM 1–3', 'WM 4–6', 'WM 7–12', 'WM 13+', '< 30', '30–34', '35+'];
const leer = () => Object.fromEntries(B.map(b => [b, [0, 0]]));
const zaehl = (Z, bands, weg) => { for (const b of bands) if (b) { Z[b][1]++; if (weg) Z[b][0]++; } };

// --- real ---
const R = require('path').join(__dirname, '..', 'f1db-json-splitted') + '/';
const races = require(R + 'f1db-races.json'), res = require(R + 'f1db-races-race-results.json');
const stand = require(R + 'f1db-seasons-driver-standings.json'), drv = require(R + 'f1db-drivers.json');
const indy = new Set(races.filter(r => r.grandPrixId === 'indianapolis').map(r => r.id));
const st = {}; for (const e of res) { if (indy.has(e.raceId)) continue; const k = e.year + '|' + e.driverId; (st[k] = st[k] || new Set()).add(e.raceId); }
const pos = {}; for (const s of stand) pos[s.year + '|' + s.driverId] = s.positionNumber || 99;
const geb = Object.fromEntries(drv.map(d => [d.id, d.dateOfBirth ? +d.dateOfBirth.slice(0, 4) : null]));
const tod = Object.fromEntries(drv.map(d => [d.id, d.dateOfDeath ? +d.dateOfDeath.slice(0, 4) : null]));
const real = leer();
for (const k in st) { const [y, d] = [+k.split('|')[0], k.split('|')[1]]; if (y < START || y > BIS || st[k].size < 5) continue;
  if (tod[d] && tod[d] <= y + 1) continue;
  zaehl(real, [wmB(pos[k] || 99), altB(geb[d] ? y - geb[d] : null)], (st[(y + 1) + '|' + d]?.size || 0) < 5); }

// --- Spiel ---
const { getContext } = require('./sim-core'); const ctx = getContext(); const vm = require('vm');
const HAT_HIST = vm.runInContext('typeof echtesEndeDurchTod', ctx) === 'function';   // bis v0.9.21.127 im Spiel
if (process.env.OHNE === '1' && HAT_HIST) vm.runInContext('echtesEndeDurchTod = function () { return true; }', ctx);
const spiel = leer();
for (let s = 0; s < SIMS; s++) { ctx.initFromYear(START); const saison = [];
  for (let k = 0; k < N; k++) { const gs = ctx.GAME_STATE, y = gs.currentYear, starts = {};
    for (let i = 0; i < gs.races.length; i++) { try { ctx.simulateTraining(i); ctx.simulateQualifying(i, false); const r = ctx.simulateRace(i, false);
      if (r) { ctx.applyRaceResults(r); for (const e of r.results) { const d = gs.drivers.find(x => x.id === e.driver); if (d) starts[d.name] = (starts[d.name] || 0) + 1; } } } catch (e) {} }
    const tab = Object.entries(gs.driverStandings || {}).map(([id, v]) => ({ id, ...v })).sort((a, b) => (b.points || 0) - (a.points || 0) || (b.wins || 0) - (a.wins || 0));
    const info = {}; tab.forEach((v, i) => { const d = gs.drivers.find(x => x.id === v.id); const n = d ? d.name : v.name; if (n && !(n in info)) info[n] = { p: i + 1, a: d && d.birthYear ? y - d.birthYear : null }; });
    const tot = new Set([...gs.drivers, ...(gs.reservePool || [])].filter(d => d.status === 'deceased').map(d => d.name));
    saison.push({ y, starts, info, tot });
    ctx.processSeasonEndEvents(); ctx.startNewSeason(); }
  for (let k = 0; k + 1 < saison.length; k++) { const a = saison[k], b = saison[k + 1];
    for (const [n, c] of Object.entries(a.starts)) { if (c < 5 || b.tot.has(n)) continue; const i = a.info[n] || { p: 99, a: null };
      zaehl(spiel, [wmB(i.p), altB(i.a)], (b.starts[n] || 0) < 5); } } }

const q = ([w, n]) => n ? `${(100 * w / n).toFixed(1)} % (${w}/${n})` : '-';
console.log(`${HAT_HIST && process.env.OHNE !== '1' ? 'MIT' : 'OHNE'} hist. Karriereende · Stammfahrer ${START}–${BIS}, im Folgejahr nicht mehr voll:`);
for (const b of B) console.log(`  ${b.padEnd(8)} real ${q(real[b]).padEnd(20)} Spiel ${q(spiel[b])}`);
