// Befund: BEFUNDE.md 28.12.2026 (8)/(9). Aus dem Scratchpad übernommen am 28.12.2026.
// Wer geht? Stammfahrer (≥ 5 Starts) ohne Start im Folgejahr, nach Pace-Band × Team-Drittel, Spiel gegen F1DB.
// Aufruf: SIMCORE_FROM_INDEX=1 node tests/abgang-pace.js [Sims=3] [Start=1975] [Saisons=50] [Ab=1985]
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const [SIMS = 3, START = 1975, SAISONS = 50, AB = 1985] = process.argv.slice(2).map(Number); const ENDE = START + SAISONS - 1;
const L = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'f1db-json-splitted', f), 'utf8'));
const PR = vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'data', 'f1db.js'), 'utf8').match(/const PACE_RATINGS=\{.*?\};/s)[0] + ';PACE_RATINGS');
const PB = p => p < 65 ? '<65' : p < 70 ? '65-69' : p < 75 ? '70-74' : p < 80 ? '75-79' : '80+';
const BANDS = ['<65', '65-69', '70-74', '75-79', '80+'];
// fs: {y, fahrer, team, rel, pace} je Start → Fahrer-Saisons
function auswerten(starts, bisJahr) {
    const S = {}, T = {};
    for (const s of starts) { const k = s.y + '|' + s.fahrer, o = S[k] = S[k] || { y: s.y, f: s.fahrer, n: 0, ps: 0, pn: 0, tm: {} }; o.n++; if (s.pace != null) { o.ps += s.pace; o.pn++; } o.tm[s.team] = (o.tm[s.team] || 0) + 1;
        if (s.rel != null) { const t = T[s.y + '|' + s.team] = T[s.y + '|' + s.team] || { s: 0, n: 0 }; t.s += s.rel; t.n++; } }
    // Team-Drittel je Saison nach Ø rel. Start
    const TD = {}; const byY = {}; for (const k in T) { const [y] = k.split('|'); (byY[y] = byY[y] || []).push([k, T[k].s / T[k].n]); }
    for (const y in byY) { const l = byY[y].sort((a, b) => a[1] - b[1]); l.forEach(([k], i) => TD[k] = i < l.length / 3 ? 'stark' : i < 2 * l.length / 3 ? 'mittel' : 'schwach'); }
    const Z = {};
    for (const o of Object.values(S)) { if (o.y < AB || o.y >= bisJahr || o.n < 5 || !o.pn) continue; const team = Object.entries(o.tm).sort((a, b) => b[1] - a[1])[0][0];
        const td = TD[o.y + '|' + team]; const weg = !S[(o.y + 1) + '|' + o.f]; const k = td + '|' + PB(o.ps / o.pn), z = Z[k] = Z[k] || { n: 0, w: 0 }; z.n++; if (weg) z.w++;
        const ka = 'alle|' + PB(o.ps / o.pn), za = Z[ka] = Z[ka] || { n: 0, w: 0 }; za.n++; if (weg) za.w++; }
    return Z;
}
const races = L('f1db-races.json'); const indy = new Set(races.filter(r => r.circuitId === 'indianapolis' && r.year <= 1960).map(r => r.id));
const gridPos = {}; for (const g of L('f1db-races-starting-grid-positions.json')) if (g.positionNumber) gridPos[g.raceId + '|' + g.driverId] = g.positionNumber;
const RAUS = new Set(['DNQ', 'DNPQ', 'EX', 'DNS']); const st = {}, roh = [];
for (const r of L('f1db-races-race-results.json')) { if (indy.has(r.raceId) || r.year < START || r.year > 2025 || RAUS.has(r.positionText)) continue; roh.push(r); st[r.raceId] = (st[r.raceId] || 0) + 1; }
const real = roh.map(r => { const g = gridPos[r.raceId + '|' + r.driverId] || r.gridPositionNumber; const v = PR[r.driverId] && PR[r.driverId][r.year];
    return { y: r.year, fahrer: r.driverId, team: r.constructorId, rel: g ? g / st[r.raceId] : null, pace: v ? v[0] : null }; });
const RZ = auswerten(real, 2025);
const { getContext } = require(ROOT + '/tests/sim-core'); const ctx = getContext(); const GZ = {};
for (let s = 0; s < SIMS; s++) { ctx.initFromYear(START); const starts = [];
    for (let y = START; y <= ENDE; y++) { const gs = ctx.GAME_STATE;
        for (let i = 0; i < gs.races.length; i++) { try { ctx.applyGuestMoves(i); ctx.simulateTraining(i); const q = ctx.simulateQualifying(i, false); const r = ctx.simulateRace(i, false); if (!r) continue;
            if (!gs.races[i].isIndy500) { const grid = {}; ((q && q.results) || []).forEach((e, j) => { grid[e.driver] = e.position || j + 1; }); const n = r.results.length;
                for (const e of r.results) { if (!e.driver) continue; const d = gs.drivers.find(x => x.id === e.driver); const t = gs.teams.find(x => x.id === e.team);
                    starts.push({ y, fahrer: (d && (d.histId || d.name)) || e.name, team: (t && (t.histId || t.name)) || e.team, rel: grid[e.driver] ? grid[e.driver] / n : null, pace: d ? (d.currentPace || d.pace) : null }); } }
            ctx.applyRaceResults(r); } catch (err) { if (process.env.DEBUG) console.error(err); } }
        ctx.processSeasonEndEvents(); ctx.startNewSeason(); }
    const Z = auswerten(starts, Math.min(ENDE, 2025)); for (const k in Z) { const t = GZ[k] = GZ[k] || { n: 0, w: 0 }; t.n += Z[k].n; t.w += Z[k].w; } console.error('Sim', s + 1); }
const c = (Z, k) => Z[k] ? (100 * Z[k].w / Z[k].n).toFixed(0).padStart(3) + ' % (' + String(Z[k].n).padStart(4) + ')' : '     –     ';
console.log(`„weg" (kein Start im Folgejahr) je Pace-Band, Stammfahrer ≥ 5 Starts, ${AB}–2024 · Spiel ${SIMS} × ab ${START} · real`);
console.log('Drittel  | ' + BANDS.map(b => b.padEnd(25)).join(''));
for (const td of ['alle', 'stark', 'mittel', 'schwach']) console.log(td.padEnd(8) + ' | ' + BANDS.map(b => (c(GZ, td + '|' + b) + ' · ' + c(RZ, td + '|' + b)).padEnd(25)).join(''));
console.log('Anteil der Fahrer-Saisons je Pace-Band (Spiel · real): ' + BANDS.map(b => { const g = GZ['alle|' + b], r = RZ['alle|' + b]; const sg = BANDS.reduce((a, x) => a + (GZ['alle|' + x] || { n: 0 }).n, 0), sr = BANDS.reduce((a, x) => a + (RZ['alle|' + x] || { n: 0 }).n, 0); return b + ' ' + (100 * (g ? g.n : 0) / sg).toFixed(0) + '·' + (100 * (r ? r.n : 0) / sr).toFixed(0); }).join('  '));
