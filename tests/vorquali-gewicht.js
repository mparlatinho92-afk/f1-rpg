// Befund: BEFUNDE.md 28.12.2026 (5). Aus dem Scratchpad übernommen am 28.12.2026.
// Vor-Qualifikation: Spearman Pace ↔ Vorquali-Platz je Rennen und Teamkollegen-Duell im Pool, Spiel gegen F1DB_PREQUALIFYING.
// Aufruf: SIMCORE_FROM_INDEX=1 node tests/vorquali-gewicht.js [Sims=4] [Start=1985] [Saisons=8]
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const [SIMS = 4, START = 1985, SAISONS = 8] = process.argv.slice(2).map(Number); const ENDE = START + SAISONS - 1;
const L = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'f1db-json-splitted', f), 'utf8'));
const src = fs.readFileSync(path.join(ROOT, 'data', 'f1db.js'), 'utf8');
const PR = vm.runInNewContext(src.match(/const PACE_RATINGS=\{.*?\};/s)[0] + ';PACE_RATINGS');
const PQ = vm.runInNewContext(src.match(/const F1DB_PREQUALIFYING=\{.*?\};/s)[0] + ';F1DB_PREQUALIFYING');
const RY = {}; for (const r of L('f1db-races.json')) RY[r.id] = r.year;
const ENT = {}; for (const e of L('f1db-seasons-entrants-drivers.json')) { const k = e.year + '|' + e.driverId; if (!ENT[k]) ENT[k] = e.constructorId; }
function rho(xs) { // xs: [pace, platz] → Spearman (Pace absteigend ↔ Platz aufsteigend)
    const n = xs.length; if (n < 4) return null; const rk = (arr, desc) => { const o = arr.map((v, i) => [v, i]).sort((a, b) => desc ? b[0] - a[0] : a[0] - b[0]); const r = []; let i = 0; while (i < n) { let j = i; while (j + 1 < n && o[j + 1][0] === o[i][0]) j++; for (let k = i; k <= j; k++) r[o[k][1]] = (i + j) / 2; i = j + 1; } return r; };
    const a = rk(xs.map(x => x[0]), true), b = rk(xs.map(x => x[1]), false); let d2 = 0; for (let i = 0; i < n; i++) d2 += (a[i] - b[i]) ** 2; return 1 - 6 * d2 / (n * (n * n - 1)); }
function auswerten(pools) { // pools: [[{pace, platz, team}]]
    let rs = 0, rn = 0, dn = 0, dv = 0, d8 = 0, d8v = 0, sl = 0, sx = 0;
    for (const p of pools) { const r = rho(p.map(x => [x.pace, x.platz])); if (r != null) { rs += r; rn++; }
        const T = {}; for (const x of p) (T[x.team] = T[x.team] || []).push(x);
        for (const l of Object.values(T)) { if (l.length !== 2) continue; const [a, b] = l, dp = a.pace - b.pace; if (Math.abs(dp) < 1) continue; dn++; const vorn = (dp > 0) === (a.platz < b.platz); if (vorn) dv++; if (Math.abs(dp) >= 8) { d8++; if (vorn) d8v++; }
            const dr = (a.platz - b.platz) / p.length; sl += dp * dr; sx += dp * dp; } }
    return { rho: rs / rn, rennen: rn, duelle: dn, vorn: 100 * dv / dn, d8, vorn8: 100 * d8v / d8, steig: sl / sx };
}
const real = []; for (const [rid, l] of Object.entries(PQ)) { const y = RY[rid]; if (!y || y < START || y > ENDE) continue; const p = [];
    l.forEach((e, i) => { const v = PR[e[1]] && PR[e[1]][y]; if (v) p.push({ pace: v[0], platz: e[0] ?? i + 1, team: ENT[y + '|' + e[1]] || e[1] }); }); if (p.length >= 4) real.push(p); }
// Logger in simulateQualifying: Vorquali-Pool nach Score (Platz = Index)
process.env.SIMCORE_PATCH = (process.env.SIMCORE_PATCH ? process.env.SIMCORE_PATCH + '@@' : '') +
    'const throughCount = Math.min(_thr, _pool.length);~>const throughCount = Math.min(_thr, _pool.length); (globalThis.__PQ = globalThis.__PQ || []).push(_preScores.map(x => [x.d.id, x.d.pace, x.d.team]));';
const { getContext } = require(ROOT + '/tests/sim-core'); const ctx = getContext(); const spiel = [];
for (let s = 0; s < SIMS; s++) { ctx.initFromYear(START);
    for (let y = START; y <= ENDE; y++) { const gs = ctx.GAME_STATE;
        for (let i = 0; i < gs.races.length; i++) { try { ctx.applyGuestMoves(i); ctx.simulateTraining(i); ctx.__PQ = []; ctx.simulateQualifying(i, false);
            for (const p of ctx.__PQ) spiel.push(p.map((x, j) => ({ pace: x[1], platz: j + 1, team: x[2] })));
            const r = ctx.simulateRace(i, false); if (r) ctx.applyRaceResults(r); } catch (e) { if (process.env.DEBUG) console.error(e); } }
        ctx.processSeasonEndEvents(); ctx.startNewSeason(); } }
const f = o => `Spearman Pace↔Platz ${o.rho.toFixed(3)} (${o.rennen} Pools) · Teamduell: Schnellerer vorn ${o.vorn.toFixed(1)} % (${o.duelle}), ab 8 Pace ${o.vorn8.toFixed(1)} % (${o.d8}) · Steigung ${o.steig.toFixed(4)}`;
console.log('Spiel:', f(auswerten(spiel))); console.log('real :', f(auswerten(real)));
