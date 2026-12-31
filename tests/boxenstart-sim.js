/**
 * boxenstart-sim.js — Boxengassen-Starts der Simulation gegen F1DB (Quote je Start und Gründe je Ära).
 *   node tests/boxenstart-sim.js [saisonsJeJahr=3]
 * Real: Rennergebnis gridPositionText „PL" ohne Fälle mit gridPenalty (die stecken im Spiel in sport/teile).
 */
'use strict';
process.env.SIMCORE_FROM_INDEX = '1';
const path = require('path');
const { getContext } = require('./sim-core');
const N = parseInt(process.argv[2]) || 3;
const J = f => require(path.join(__dirname, '..', 'f1db-json-splitted', f));
const start = new Map(J('f1db-races-starting-grid-positions.json').map(o => [o.raceId + '|' + o.driverId, o]));
const real = J('f1db-races-race-results.json').filter(o => o.year < 2026 && (o.gridPositionNumber || o.gridPositionText === 'PL'));
const ctx = getContext();
const log = console.log;
for (const [a, b, jahre] of [[1980, 1995, [1985]], [1996, 2002, [1998, 2001]], [2003, 2009, [2004, 2006, 2009]], [2010, 2013, [2011, 2013]],
                             [2014, 2021, [2015, 2018, 2021]], [2022, 2025, [2022, 2024, 2025]]]) {
    let n = 0, box = 0, falsch = 0; const g = {};
    for (const jahr of jahre) for (let i = 0; i < N; i++) {
        ctx.initFromYear(jahr);
        for (let r = 0; r < ctx.GAME_STATE.races.length; r++) {
            ctx.simulateTraining(r); ctx.simulateQualifying(r, false);
            const q = ctx.GAME_STATE.qualifyingResults.find(x => x.raceIndex === r);
            const auf = ctx.startaufstellungVon(q), letzte = Math.max(...auf.values());
            const k = q.results.filter(e => e.strafe === 'box').length;
            for (const e of q.results) {
                if (e.dnpq || !auf.has(e.driver)) continue;
                n++;
                if (e.strafe !== 'box') { if (e.boxGrund) falsch++; continue; }
                box++; g[e.boxGrund] = (g[e.boxGrund] || 0) + 1;
                if (!ctx.boxenstartGrundText(e.boxGrund, jahr) || auf.get(e.driver) <= letzte - k) falsch++;
            }
        }
    }
    const l = real.filter(o => o.year >= a && o.year <= b);
    const pl = l.filter(o => o.gridPositionText === 'PL' && !(start.get(o.raceId + '|' + o.driverId) || {}).gridPenalty).length;
    log(`${a}–${b}: Spiel ${(100 * box / n).toFixed(2)} % (${box}/${n}) · real ${(100 * pl / l.length).toFixed(2)} % · Fehler ${falsch} · `
        + Object.entries(g).sort((x, y) => y[1] - x[1]).map(([k, v]) => k + ' ' + v).join(', '));
}
