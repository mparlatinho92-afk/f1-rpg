/**
 * superstar.js — bleibt ein perfekter Fahrer Stammfahrer? (31.12.2026, Spielstand 2287 „Marciniak")
 *   SIMCORE_FROM_INDEX=1 node tests/superstar.js <spielstand.json> <Namensteil> [Saisons=15] [Läufe=3]
 * Lädt den Spielstand in die Simulation und hält den Fahrer künstlich perfekt (Werte 100, Alter 25), damit jede Saison zählt.
 * Je Saison: gefahrene Rennen, Teams. Danach Quersumme über alle Fahrer: Abwerbungen mitten in der Saison für kurz
 * Verletzte/Kranke, und wie viele Fahrer nach einer Abwerbung Rennen fehlen.
 */
'use strict';
process.env.SIMCORE_FROM_INDEX = '1';
const fs = require('fs'); const { getContext } = require('./sim-core');
const [, , datei, name, S = 15, L = 3] = process.argv;
const saetze = fs.readFileSync(datei, 'utf8').split('\n').filter(Boolean).map(z => JSON.parse(z));
const core = saetze.find(r => r._t === 'core').state, hist = saetze.filter(r => r._t === 'season').map(r => r.d).slice(-6);
const c = getContext(), G = () => c.GAME_STATE;
let saisons = 0, voll = 0, rennen = 0, moeglich = 0, siege = 0, poles = 0, titel = 0, abw = 0, abwKurz = 0, ohneCockpit = 0, r1 = 0;
for (let l = 0; l < L; l++) {
    c.initFromYear(2025);
    const g = G(); for (const k of Object.keys(g)) delete g[k];
    Object.assign(g, JSON.parse(JSON.stringify(core)), { history: JSON.parse(JSON.stringify(hist)) });
    const id = g.drivers.find(d => (d.name || '').includes(name)).id;
    for (let s = 0; s < S; s++) {
        const st = [...G().drivers, ...(G().reservePool || [])].find(d => d.id === id), y = G().currentYear;
        if (!st) { console.log(`Lauf ${l + 1}, ${y}: Fahrer verschwunden`); break; }
        Object.assign(st, { pace: 100, currentPace: 100, potentialPace: 100, consistency: 95, rain: 100, birthYear: y - 25, birthDate: `${y - 25}-02-27` });
        c.simulateSeasonRaces();
        const res = G().results || [], f = [];
        for (const r of res) { const e = (r.results || []).find(x => x.driver === id); if (e) { f.push(e.team); if (e.position === 1 && !e.dnf) siege++; } }
        for (const q of G().qualifyingResults || []) if (q.results && q.results[0] && q.results[0].driver === id) poles++;
        const eigen = (G().verletzungen || []).filter(v => v.jahr === y && v.id === id).length;
        const ab = (G().seasonTransfers || []).filter(t => t.midSeason && t.type === 'poach');
        abw += ab.length;
        for (const t of ab) {
            const v = (G().verletzungen || []).find(v => v.jahr === y && v.name === t.replacedName);
            if (v && !v.karriereEnde && v.zurueck && v.zurueck.jahr === y) abwKurz++;
            const nach = res.slice(t.round - 1), da = nach.filter(r => (r.results || []).some(e => e.driver === t.driverId)).length;
            if (nach.length - da >= 3) ohneCockpit++;
        }
        r1 += (G().verletzungen || []).filter(v => v.jahr === y && v.rennenIdx === 0).length;
        saisons++; rennen += f.length; moeglich += res.length; if (f.length >= res.length - 1) voll++;
        console.log(`Lauf ${l + 1} ${y}: ${f.length}/${res.length} · ${[...new Set(f)].join(' → ') || 'ohne Team'}${eigen ? ' · selbst verletzt' : ''}${ab.some(t => t.driverId === id) ? ' · ABGEWORBEN R' + ab.filter(t => t.driverId === id).map(t => t.round) : ''}`);
        c.processSeasonEndEvents();
        if (Object.entries(G().driverStandings).sort((a, b) => b[1].points - a[1].points)[0]?.[0] === id) titel++;
        c.startNewSeason();
    }
}
console.log(`ERGEBNIS ${saisons} Saisons: Stammfahrer (höchstens 1 Rennen gefehlt) ${voll} · Rennen ${rennen}/${moeglich} (${(100 * rennen / moeglich).toFixed(1)} %) · Poles ${poles} · Siege ${siege} · Titel ${titel}`);
console.log(`ERGEBNIS alle Fahrer: Abwerbungen in der Saison ${abw}, davon für kurz Ausgefallene ${abwKurz}, danach ≥ 3 Rennen ohne Cockpit ${ohneCockpit} · Ausfälle in Rennen 1: ${r1}`);
