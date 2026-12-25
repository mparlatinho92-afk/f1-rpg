/**
 * Karriereende im Cockpit: hören reale Fahrer im richtigen Alter auf, und wie lange fahren sie über ihr echtes Ende hinaus?
 * Je realem Fahrer (kein Tod als echtes Ende), dessen echtes Ende E im Sim-Fenster liegt: Stammfahrer (≥ 5 Starts) in E+1..E+3,
 * Alter beim Spiel-Karriereende gegen das echte Alter bei E. Mit OHNE=1 ohne das historische Karriereende (Gegenprobe Fangio-Frage).
 *   SIMCORE_FROM_INDEX=1 node tests/karriereende-cockpit.js [Start=1955] [Saisons=12] [Sims=3]
 */
const { getContext } = require('./sim-core'); const ctx = getContext(); const vm = require('vm');
const HAT_HIST = vm.runInContext('typeof echtesEndeDurchTod', ctx) === 'function';   // bis v0.9.21.127 im Spiel
if (process.env.OHNE === '1' && HAT_HIST) vm.runInContext('echtesEndeDurchTod = function () { return true; }', ctx);   // jeder gilt als „Ende durch Tod" → kein hist. Karriereende
const [START = 1955, N = 12, SIMS = 3] = process.argv.slice(2).map(Number);
const HD = vm.runInContext('HIST_DRIVERS', ctx), FA = vm.runInContext('typeof REAL_FATAL_ACCIDENTS!=="undefined"?REAL_FATAL_ACCIDENTS:{}', ctx);
const tod = h => FA[h] && HD[h] && +String(FA[h].tod).slice(0, 4) <= HD[h][7] + 1;
const geb = {};
const nach = { 1: [0, 0], 2: [0, 0], 3: [0, 0] }, alt35 = { 1: [0, 0], 2: [0, 0], 3: [0, 0] }; const altSpiel = [], altReal = [], ueber = []; const bsp = [];
for (let s = 0; s < SIMS; s++) { ctx.initFromYear(START); const starts = {}; const ende = {};
  for (let k = 0; k < N; k++) { const gs = ctx.GAME_STATE, y = gs.currentYear;
    for (let i = 0; i < gs.races.length; i++) { try { ctx.simulateTraining(i); ctx.simulateQualifying(i, false); const r = ctx.simulateRace(i, false);
      if (r) { ctx.applyRaceResults(r); for (const e of r.results) { const d = gs.drivers.find(x => x.id === e.driver); if (d && d.histId) { if (d.birthYear) geb[d.histId] = d.birthYear; const m = (starts[d.histId] = starts[d.histId] || {}); m[y] = (m[y] || 0) + 1; } } } } catch (e) {} }
    ctx.processSeasonEndEvents();
    for (const r of gs.seasonRetirements || []) { const d = [...gs.drivers, ...(gs.reservePool || [])].find(x => x.id === r.driver) || r;
      const h = r.histId || d.histId; if (h && !ende[h] && r.type !== 'death' && r.type !== 'deceased') ende[h] = { y, age: r.age }; }
    ctx.startNewSeason(); }
  const bis = START + N - 1;
  for (const h in HD) { const E = HD[h][7], b = geb[h]; if (!E || E < START || E > bis - 3 || tod(h) || !starts[h] || !starts[h][E]) continue;
    for (const j of [1, 2, 3]) { const v = (starts[h][E + j] || 0) >= 5; nach[j][1]++; if (v) nach[j][0]++; if (b && E - b >= 35) { alt35[j][1]++; if (v) alt35[j][0]++; } }
    if (ende[h] && ende[h].age && b) { altSpiel.push(ende[h].age); altReal.push(E - b); ueber.push(ende[h].y - E); if (ende[h].y - E >= 4 && bsp.length < 8) bsp.push(`${h} echt ${E}, Spiel ${ende[h].y} (${ende[h].age})`); } } }
const mw = a => a.length ? (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) : '-';
console.log(`${HAT_HIST && process.env.OHNE !== '1' ? 'MIT' : 'OHNE'} hist. Karriereende · ${SIMS} × ${N} ab ${START}: Stammfahrer nach echtem Ende +1 ${nach[1][0]}/${nach[1][1]} · +2 ${nach[2][0]}/${nach[2][1]} · +3 ${nach[3][0]}/${nach[3][1]}`);
console.log(`  davon echtes Ende mit ≥ 35: +1 ${alt35[1][0]}/${alt35[1][1]} · +2 ${alt35[2][0]}/${alt35[2][1]} · +3 ${alt35[3][0]}/${alt35[3][1]}`);
console.log(`  Spiel-Karriereende (n ${altSpiel.length}): Alter Ø ${mw(altSpiel)} gegen echt Ø ${mw(altReal)} · Jahre über das echte Ende Ø ${mw(ueber)}, ≥ 4: ${ueber.filter(x => x >= 4).length}`);
if (bsp.length) console.log('  ' + bsp.join(' · '));
