// Teamkollegen-Duell je Jahrzehnt: kommt die Abweichung der Steigung (1990er zu schwach, 2000er zu stark)
// von der Verteilung der Pace-Abstände (Daten) oder von der Wirkung je Pace-Punkt (Mechanik)?
// Gleiche Paar-Definition wie tests/auto-bremse.js (gleiches Rennen, gleiches Team, beide erfahren, |ΔPace| ≥ 1).
// Ausgabe je Dekade: Steigung Spiel · real, Verteilung |ΔPace|, Steigung je Abstands-Klasse, Spiel-Steigung
// umgewichtet auf die reale Abstands-Verteilung (gleich real → Ursache Daten, sonst Mechanik).
// Aufruf: SIMCORE_FROM_INDEX=1 node tests/duell-spreizung.js [Sims=4] [Start=1978] [Saisons=48]
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const [SIMS = 4, START = 1978, SAISONS = 48] = process.argv.slice(2).map(Number);
const ENDE = START + SAISONS - 1, AB = START + 2;
const dek = y => Math.floor(y / 10) * 10;
const KL = ['1-2', '3-4', '5-7', '8-11', '12+'];
const kl = a => a < 3 ? '1-2' : a < 5 ? '3-4' : a < 8 ? '5-7' : a < 12 ? '8-11' : '12+';
function auswerten(starts, Z) {
    const erst = {}; for (const s of starts) if (erst[s.fahrer] === undefined || s.y < erst[s.fahrer]) erst[s.fahrer] = s.y;
    const R = {}; for (const s of starts) if (s.y >= AB && s.rel != null && s.pace != null && erst[s.fahrer] !== s.y) (R[s.rk + '|' + s.team] = R[s.rk + '|' + s.team] || []).push(s);
    for (const l of Object.values(R)) { if (l.length !== 2) continue; const [a, b] = l, dp = a.pace - b.pace, ad = Math.abs(dp); if (ad < 1) continue;
        const dr = a.rel - b.rel, d = dek(a.y), z = Z[d] = Z[d] || { n: 0, sxy: 0, sxx: 0, sad: 0, nf: 0, b: {} };
        z.n++; z.sxy += dp * dr; z.sxx += dp * dp; z.sad += ad; z.nf += a.n;
        const o = z.b[kl(ad)] = z.b[kl(ad)] || { n: 0, sxy: 0, sxx: 0, vorn: 0 }; o.n++; o.sxy += dp * dr; o.sxx += dp * dp; if (Math.sign(dp) * dr < 0) o.vorn++; }
}
// ── real ──
const L = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'f1db-json-splitted', f), 'utf8'));
const races = L('f1db-races.json'); const indy = new Set(races.filter(r => r.circuitId === 'indianapolis' && r.year <= 1960).map(r => r.id));
const gridPos = {}; for (const g of L('f1db-races-starting-grid-positions.json')) if (g.positionNumber) gridPos[g.raceId + '|' + g.driverId] = g.positionNumber;
const ENTR = {}; for (const e of L('f1db-seasons-entrants-drivers.json')) for (const rd of e.rounds || []) ENTR[e.year + '|' + rd + '|' + e.driverId + '|' + e.constructorId] = e.entrantId;
const PR = vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'data', 'f1db.js'), 'utf8').match(/const PACE_RATINGS=\{.*?\};/s)[0] + ';PACE_RATINGS');
const RAUS = new Set(['DNQ', 'DNPQ', 'EX', 'DNS']); const roh = [], st = {};
for (const r of L('f1db-races-race-results.json')) { if (indy.has(r.raceId) || r.year < START || r.year > Math.min(ENDE, 2025) || RAUS.has(r.positionText)) continue; roh.push(r); st[r.raceId] = (st[r.raceId] || 0) + 1; }
const RE = {};
auswerten(roh.map(r => { const g = gridPos[r.raceId + '|' + r.driverId] || r.gridPositionNumber || null; const v = PR[r.driverId] && PR[r.driverId][r.year];
    return { y: r.year, rk: r.raceId, fahrer: r.driverId, team: (ENTR[r.year + '|' + r.round + '|' + r.driverId + '|' + r.constructorId] || '?') + '|' + r.constructorId,
        pace: v ? v[0] : null, n: st[r.raceId], rel: g ? Math.min(1, g / st[r.raceId]) : null }; }), RE);
// ── Spiel ──
const { getContext } = require(ROOT + '/tests/sim-core'); const ctx = getContext(); const GE = {};
for (let s = 0; s < SIMS; s++) { ctx.initFromYear(START); const starts = [];
    for (let y = START; y <= ENDE; y++) { const gs = ctx.GAME_STATE;
        for (let i = 0; i < gs.races.length; i++) { try { ctx.applyGuestMoves(i); ctx.simulateTraining(i); const q = ctx.simulateQualifying(i, false); const r = ctx.simulateRace(i, false); if (!r) continue;
            if (!gs.races[i].isIndy500) { const grid = {}; ((q && q.results) || []).forEach((e, j) => { grid[e.driver] = e.position || j + 1; }); const n = r.results.length;
                for (const e of r.results) { if (!e.driver) continue; const d = gs.drivers.find(x => x.id === e.driver); const g = grid[e.driver];
                    starts.push({ y, rk: y + '|' + i, fahrer: (d && (d.histId || d.name)) || e.name, team: e.team, pace: d ? (d.currentPace || d.pace) : null, n, rel: g ? Math.min(1, g / n) : null }); } }
            ctx.applyRaceResults(r); } catch (err) { if (process.env.DEBUG) console.error(err); } }
        ctx.processSeasonEndEvents(); ctx.startNewSeason(); }
    auswerten(starts, GE); console.error('Sim ' + (s + 1)); }
// ── Ausgabe ──
const f4 = (a, b) => b ? (a / b).toFixed(4) : '–', f1 = (a, b) => b ? (a / b).toFixed(1) : '–', pc = (a, b) => b ? (100 * a / b).toFixed(0) : '–';
console.log('Dekade | Steigung Spiel · real | umgewichtet | Ø|ΔPace| | Ø Starter | Anteil je |ΔPace|-Klasse % (Spiel · real)');
for (const d of Object.keys(RE).sort()) { const g = GE[d] || { b: {} }, r = RE[d];
    // Spiel-Steigung je Klasse, gewichtet mit realem sxx je Klasse
    let num = 0, den = 0; for (const k of KL) { const gb = g.b[k], rb = r.b[k]; if (!gb || !rb || !gb.sxx) continue; num += rb.sxx * gb.sxy / gb.sxx; den += rb.sxx; }
    console.log(d + 'er', f4(g.sxy, g.sxx) + ' · ' + f4(r.sxy, r.sxx), '|', f4(num, den), '|', f1(g.sad, g.n) + ' · ' + f1(r.sad, r.n), '|', f1(g.nf, g.n) + ' · ' + f1(r.nf, r.n), '|',
        KL.map(k => k + ' ' + pc((g.b[k] || {}).n || 0, g.n) + '·' + pc((r.b[k] || {}).n || 0, r.n)).join('  '));
}
console.log('\nSteigung je |ΔPace|-Klasse (Spiel · real) und Anteil Schnellerer vorn %');
for (const d of Object.keys(RE).sort()) { const g = GE[d] || { b: {} }, r = RE[d];
    console.log(d + 'er', KL.map(k => { const gb = g.b[k] || {}, rb = r.b[k] || {}; return k + ': ' + f4(gb.sxy || 0, gb.sxx) + '·' + f4(rb.sxy || 0, rb.sxx) + ' (' + pc(gb.vorn || 0, gb.n) + '·' + pc(rb.vorn || 0, rb.n) + ')'; }).join('  '));
}
