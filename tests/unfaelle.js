/**
 * unfaelle.js — Unfall-Ausfaelle je Saison, real (F1DB) gegen Sim. Grundlage der Kette Unfall → Verletzung → Tod
 * (VERLETZUNGEN_PLAN.md, 12.12.2026).
 *
 *   node tests/unfaelle.js --real [--jahre=1962,1965]      je Dekade, optional einzelne Jahre
 *   node tests/unfaelle.js 1965,1985,1995 [laeufe]          Sim: je Startjahr eine Saison × laeufe (Standard 2)
 *
 * Real: Ergebnis „DNF“ mit Grund accident|collision|spun (auch „Fatal accident“), ohne Indy 500.
 * Sim: results[] mit dnf && dnfType === 'accident', ohne Tote.
 */
'use strict';
const path = require('path');
if (process.argv.includes('--real')) {
    const P = path.join(__dirname, '..', 'f1db-json-splitted') + path.sep;
    const R = require(P + 'f1db-races-race-results.json'), RA = require(P + 'f1db-races.json');
    const yr = {}; RA.filter(r => !(r.grandPrixId === 'indianapolis' && r.year <= 1960)).forEach(r => yr[r.id] = r.year);
    const unf = /accident|collision|spun/i;
    const j = {};
    R.forEach(e => { const y = yr[e.raceId]; if (!y || e.positionText !== 'DNF') return;
        j[y] = j[y] || [0, 0]; j[y][0]++; if (unf.test(e.reasonRetired || '')) j[y][1]++; });
    const d = {};
    for (const [y, [dnf, u]] of Object.entries(j)) { const k = Math.floor(y / 10) * 10; d[k] = d[k] || [0, 0, 0]; d[k][0] += dnf; d[k][1] += u; d[k][2]++; }
    for (const [k, [dnf, u, n]] of Object.entries(d))
        console.log(`${k}er  DNF/Saison ${(dnf / n).toFixed(0).padStart(4)} · Unfall/Saison ${(u / n).toFixed(1).padStart(5)} · Anteil ${(100 * u / dnf).toFixed(0)} %`);
    const ej = (process.argv.find(a => a.startsWith('--jahre=')) || '').split('=')[1];
    if (ej) console.log(ej.split(',').map(y => `${y}: ${(j[y] || [0, 0])[1]}/${(j[y] || [0, 0])[0]}`).join('  '));
} else {
    process.env.SIMCORE_FROM_INDEX = '1';
    const { getContext } = require('./sim-core');
    const c = getContext(), G = () => c.GAME_STATE;
    const jahre = (process.argv[2] || '1965,1985,1995').split(',').map(Number), L = parseInt(process.argv[3]) || 2;
    for (const y of jahre) {
        let u = 0;
        for (let l = 0; l < L; l++) {
            c.initFromYear(y); c.simulateSeasonRaces();
            for (const x of G().results || []) if (!c.istIndy500(x, y))
                u += (x.results || []).filter(e => e.dnf && e.dnfType === 'accident' && !e.fatal).length;
        }
        console.log(`${y}: Unfall-Ausfaelle je Saison ${(u / L).toFixed(1)}`);
    }
}
