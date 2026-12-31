/**
 * pole-sieg.js — passen Poles und Siege zusammen? Spiel gegen F1DB (31.12.2026, Spielstand 2028 „Delia": 25 Poles, 39 Siege).
 *   SIMCORE_FROM_INDEX=1 node tests/pole-sieg.js [Start=2000] [Saisons=26] [Sims=4]      Varianten per SIMCORE_PATCH
 * Quali-Platz (nicht Startplatz, Strafen zählen nicht), ohne Indy 500. Je Zeitraum:
 *  Pole→Sieg · Ø Quali-Platz des Siegers · Anteil der Rennen für den besten Fahrer der Saison (Poles / Siege)
 *  Seriensieger (≥ 40 % der Saisonrennen gewonnen): Poles je Sieg · verschiedene Polesetter / Sieger je Saison
 *  Außenseiter: Anteil der Poles / Siege von Fahrern, deren mittlerer Quali-Platz der Saison hinter Platz 8 liegt.
 */
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
const [START = 2000, SAISONS = 26, SIMS = 4] = process.argv.slice(2).map(Number), ENDE = START + SAISONS - 1;
const per = y => y < 1980 ? Math.floor(y / 10) * 10 : Math.floor(y / 10) * 10;
// saison: Liste von Rennen { q: {fahrer: platz}, sieger, dabei: [fahrer] }
function werte(jahr, rennen, Z) {
    const R = rennen.filter(r => r.pole && r.sieger); if (!R.length) return;
    const z = Z[per(jahr)] = Z[per(jahr)] || { s: 0, n: 0, pw: 0, sq: 0, sqn: 0, tp: 0, ts: 0, dp: 0, dw: 0, fP: 0, fS: 0, fn: 0, ap: 0, as: 0 };
    const P = {}, S = {}, m = {};
    for (const r of R) { P[r.pole] = (P[r.pole] || 0) + 1; S[r.sieger] = (S[r.sieger] || 0) + 1; if (r.pole === r.sieger) z.pw++;
        if (r.q[r.sieger]) { z.sq += r.q[r.sieger]; z.sqn++; } for (const f in r.q) (m[f] = m[f] || []).push(r.q[f]); }
    const mq = f => m[f] ? m[f].reduce((a, b) => a + b, 0) / m[f].length : 99;
    z.s++; z.n += R.length; z.tp += Math.max(...Object.values(P)) / R.length; z.ts += Math.max(...Object.values(S)) / R.length;
    z.dp += Object.keys(P).length; z.dw += Object.keys(S).length;
    for (const f in S) if (S[f] / R.length >= 0.4) { z.fP += P[f] || 0; z.fS += S[f]; z.fn++; }
    for (const r of R) { if (mq(r.pole) > 8) z.ap++; if (mq(r.sieger) > 8) z.as++; }
}
const REAL = {}, SPIEL = {}, L = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'f1db-json-splitted', f), 'utf8'));
{   const indy = new Set(L('f1db-races.json').filter(r => r.circuitId === 'indianapolis' && r.year <= 1960).map(r => r.id)), J = {};
    for (const q of L('f1db-races-qualifying-results.json')) { if (indy.has(q.raceId) || q.year < START || q.year > ENDE || !q.positionNumber) continue;
        const r = (J[q.year] = J[q.year] || {})[q.raceId] = J[q.year][q.raceId] || { q: {} }; r.q[q.driverId] = q.positionNumber; if (q.positionNumber === 1) r.pole = q.driverId; }
    for (const e of L('f1db-races-race-results.json')) if (e.positionNumber === 1 && J[e.year] && J[e.year][e.raceId]) J[e.year][e.raceId].sieger = e.driverId;
    for (const y in J) werte(+y, Object.values(J[y]), REAL); }
const ctx = require('./sim-core').getContext();
for (let s = 0; s < SIMS; s++) { ctx.initFromYear(START);
    for (let y = START; y <= ENDE; y++) { const gs = ctx.GAME_STATE, rennen = [];
        for (let i = 0; i < gs.races.length; i++) { const w0 = ctx.wochenendWetter(i), nass = !!w0.rennen, nassQ = !!(w0.quali ?? w0.qualifying ?? w0.rennen); ctx.applyGuestMoves(i); ctx.simulateTraining(i); const q = ctx.simulateQualifying(i, nassQ), r = ctx.simulateRace(i, nass); if (!r) continue;
            if (!gs.races[i].isIndy500 && q) { const o = { q: {} }; q.results.forEach((e, j) => { o.q[e.driver] = e.position || j + 1; }); o.pole = q.results[0] && q.results[0].driver;
                const w = r.results.find(e => e.position === 1 && !e.dnf); o.sieger = w && w.driver; rennen.push(o); }
            ctx.applyRaceResults(r); }
        werte(y, rennen, SPIEL); ctx.processSeasonEndEvents(); ctx.startNewSeason(); } }
const p = (a, b) => b ? (100 * a / b).toFixed(0) + ' %' : '–', d = (a, b) => b ? (a / b).toFixed(2) : '–';
console.log('Spiel · real | Pole→Sieg | ØQuali Sieger | bester: Poles / Siege | Seriensieger: Poles je Sieg (n) | Polesetter / Sieger je Saison | Außenseiter-Poles / -Siege');
for (const k of Object.keys(REAL)) { const f = [z => p(z.pw, z.n), z => d(z.sq, z.sqn), z => p(z.tp, z.s) + ' / ' + p(z.ts, z.s), z => `${d(z.fP, z.fS)} (${z.fn})`, z => `${(z.dp / z.s).toFixed(1)} / ${(z.dw / z.s).toFixed(1)}`, z => p(z.ap, z.n) + ' / ' + p(z.as, z.n)];
    console.log(k + 'er | ' + f.map(g => `${SPIEL[k] ? g(SPIEL[k]) : '–'} · ${g(REAL[k])}`).join(' | ')); }
