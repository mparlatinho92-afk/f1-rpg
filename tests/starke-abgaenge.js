#!/usr/bin/env node
// Neu geschrieben am 28.12.2026 (Ersatz für das verlorene Scratch-Skript `spielaus.js`, BEFUNDE.md 06.12.2026 „Messfalle: Spalte 3 …").
// Abgänge STARKER Stammfahrer je Saison und wie viele später zurückkommen, Spiel gegen F1DB, gleiche Definition auf beiden Seiten:
// Stammfahrer = Starts ≥ halbe Saison; stark = Pace ≥ Median der Stammfahrer der Saison (Spiel: d.pace, real: PACE_RATINGS);
// Abgang = im Folgejahr ohne Start (Rücktritte eingeschlossen); zurück = später wieder ein Start (Spiel nur im Fenster, real bis 2025).
// Aufruf: SIMCORE_FROM_INDEX=1 node tests/starke-abgaenge.js [Startjahre=1972,1983,1995] [Sims=3] [Saisons=8]
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const START = (process.argv[2] || '1972,1983,1995').split(',').map(Number), SIMS = Number(process.argv[3]) || 3, SAISONS = Number(process.argv[4]) || 8;
const L = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'f1db-json-splitted', f), 'utf8'));
const PR = vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'data', 'f1db.js'), 'utf8').match(/const PACE_RATINGS=\{.*?\};/s)[0] + ';PACE_RATINGS');
const median = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };
// st: { [jahr]: { [fahrer]: starts } }, pace: (jahr, fahrer) → Zahl|null, rennen: { [jahr]: Anzahl }
function auswerten(st, pace, rennen, von, bis, letztesJahr) {
    let ab = 0, zur = 0; const jahre = [];
    for (let y = von; y <= bis; y++) { if (!st[y]) continue; jahre.push(y);
        const stamm = Object.entries(st[y]).filter(([, n]) => n >= rennen[y] / 2).map(([f]) => f).filter(f => pace(y, f) != null);
        const m = median(stamm.map(f => pace(y, f)));
        for (const f of stamm) { if (pace(y, f) < m || (st[y + 1] && st[y + 1][f])) continue; if (!st[y + 1]) continue; ab++;
            for (let z = y + 2; z <= letztesJahr; z++) if (st[z] && st[z][f]) { zur++; break; } } }
    const n = jahre.filter(y => st[y + 1]).length || 1; return { ab: ab / n, zur: zur / n };
}
const races = L('f1db-races.json'); const indy = new Set(races.filter(r => r.circuitId === 'indianapolis' && r.year <= 1960).map(r => r.id));
const RS = {}, RR = {}; for (const r of races) if (!indy.has(r.id)) RR[r.year] = (RR[r.year] || 0) + 1;
for (const r of L('f1db-races-race-results.json')) { if (indy.has(r.raceId) || ['DNQ', 'DNPQ', 'EX', 'DNS'].includes(r.positionText)) continue; const o = RS[r.year] = RS[r.year] || {}; o[r.driverId] = (o[r.driverId] || 0) + 1; }
const realPace = (y, f) => PR[f] && PR[f][y] ? PR[f][y][0] : null;
const { getContext } = require('./sim-core'); const ctx = getContext();
console.log(`Starke Stammfahrer (Pace ≥ Median) ohne Start im Folgejahr, je Saison (davon später zurück) · Spiel ${SIMS} Sims × ${SAISONS} Saisons`);
for (const y0 of START) { let ab = 0, zur = 0;
    for (let s = 0; s < SIMS; s++) { ctx.initFromYear(y0); const st = {}, pc = {}, rn = {};
        for (let y = y0; y < y0 + SAISONS; y++) { const gs = ctx.GAME_STATE; st[y] = {}; rn[y] = 0;
            for (let i = 0; i < gs.races.length; i++) { try { ctx.applyGuestMoves(i); ctx.simulateTraining(i); ctx.simulateQualifying(i, false); const r = ctx.simulateRace(i, false); if (!r) continue;
                if (!gs.races[i].isIndy500) { rn[y]++; for (const e of r.results) if (e.driver) st[y][e.driver] = (st[y][e.driver] || 0) + 1; }
                ctx.applyRaceResults(r); } catch (e) { if (process.env.DEBUG) console.error(e); } }
            for (const d of gs.drivers) if (st[y][d.id]) pc[y + '|' + d.id] = d.pace || d.currentPace || 0;
            ctx.processSeasonEndEvents(); ctx.startNewSeason(); }
        const z = auswerten(st, (y, f) => pc[y + '|' + f] ?? null, rn, y0, y0 + SAISONS - 2, y0 + SAISONS - 1); ab += z.ab; zur += z.zur; console.error(y0, 'Sim', s + 1); }
    const r = auswerten(RS, realPace, RR, y0 + 1, y0 + SAISONS - 1, 2025);
    console.log(`${y0} | Spiel ${(ab / SIMS).toFixed(2)} (${(zur / SIMS).toFixed(2)}) | real ${y0 + 1}–${y0 + SAISONS - 1}: ${r.ab.toFixed(2)} (${r.zur.toFixed(2)})`); }
