/**
 * bewertung-decke.js — höchste erreichbare Bewertung und Ansehen-Rohwert je Auto-Rang (31.12.2026, Spielstand 2028 „Delia").
 *   node tests/bewertung-decke.js [Teams=11] [Rennen=22]
 * Der Fahrer holt jede Pole und jeden Sieg und gewinnt jedes Teamduell; gerechnet mit leistungRelativZumAuto und
 * skalierteBeurteilung aus index.html. „Auto nach WM-Rang" = Blickwinkel des Ansehens (Team hat den WM-Rang wegen des Fahrers).
 */
'use strict';
process.env.SIMCORE_FROM_INDEX = '1';
const { getContext } = require('./sim-core');
const c = getContext(), T = +(process.argv[2] || 11), R = +(process.argv[3] || 22);
console.log(`${T} Teams × 2, ${R} Rennen, alles gewonnen\nRang | Bewertung (Auto-Rang) | Ansehen roh, falls WM-Rang des Teams = Rang (mit Titel, Siegen, Podien)`);
for (let rang = 1; rang <= T; rang++) {
    const teams = [], drivers = [], ds = {}, ts = {};
    for (let t = 1; t <= T; t++) {
        teams.push({ id: 'T' + t, carSpeed: 100 - t }); ts['T' + t] = { points: 1000 - t };
        for (const n of ['a', 'b']) drivers.push({ id: 'T' + t + n, team: 'T' + t });
    }
    const id = `T${rang}a`, ordnung = [id, ...drivers.map(d => d.id).filter(x => x !== id)];
    ordnung.forEach((x, i) => { ds[x] = { points: 500 - i, wins: i ? 0 : R, podiums: i ? 0 : R }; });
    drivers.find(d => d.id === id).h2hSeason = { _year: 2028, rW: R, rL: 0, qW: R, qL: 0 };
    const results = Array.from({ length: R }, (_, k) => ({ raceIndex: k, results: ordnung.map((x, i) => ({ driver: x, team: x.slice(0, -1), position: i + 1, qualiPos: i + 1 })) }));
    const G = { currentYear: 2028, results, drivers, teams, driverStandings: ds, teamStandings: ts };
    const w = b => c.skalierteBeurteilung(c.leistungRelativZumAuto(id, b, G));
    console.log(`${String(rang).padStart(4)} | ${w('auto')} | ${Math.round(w('wm') + 6 + 5 * 0.67 + 8 * 0.27)}`);
}
