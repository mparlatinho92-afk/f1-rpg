/**
 * ersatz-niveau.js — nachtraegliche Saisoneinstiege (Ersatzfahrer-Spur) in frischen Sims.
 *
 *   node tests/ersatz-niveau.js [start] [saisons] [laeufe]        Standard 1983 8 4
 *
 * Spaeteinstieg = erstes Rennen der Saison > Rennen 1 und vorher schon F1 gefahren (wie tests/spaeteinstieg.js).
 * Ausgabe: Faelle je Saison, mittlere Pace, Anteil Stars (Pace >= 88) und Fahrer mit >= 3 Spaeteinstiegen je Lauf.
 * Real (F1DB, spaeteinstieg.js): 1980er 4,5 · 1990er 3,2 je Saison; >= 3 Faelle ab 1980 nur Test-/Reservefahrer.
 * Quelle (Stand vor Rennen 1): Startplan (Team, Plan ohne Rennen 1) · Ersatz (ohne Team, replacedInYear) · ohne Team,
 * anderes (Gast/Fueller) · Team+voller Plan (fehlte trotzdem, z. B. DNQ).
 * Schalter ERSATZ_NACH_NIVEAU in index.html (v0.9.21.81) fuer den Vorher-Vergleich.
 */
'use strict';
process.env.SIMCORE_FROM_INDEX = '1';
const { getContext } = require('./sim-core');
const START = parseInt(process.argv[2]) || 1983;
const SAISONS = parseInt(process.argv[3]) || 8;
const LAEUFE = parseInt(process.argv[4]) || 4;
const c = getContext();
const G = () => c.GAME_STATE;

let faelle = 0, paceSum = 0, stars = 0, mehrfach = 0, jahre = 0;
const quelle = {};   // Quelle des Spaeteinstiegs (Stand vor Rennen 1)
const mehrfachNamen = [];
for (let l = 0; l < LAEUFE; l++) {
    c.initFromYear(START);
    const gefahren = new Set(Object.entries(G().allTimeStATS?.drivers || {}).filter(([, x]) => (x.races || 0) > 0).map(([k]) => k));
    const zaehl = {};
    for (let s = 0; s < SAISONS; s++) {
        // Stand vor Rennen 1: Team und ob der Startplan Rennen 1 vorsieht
        const c1 = String((G().races[0] || {}).circuitId || '').toLowerCase();
        const vorher = {};
        for (const d of G().drivers) if (d.team && (!d.status || d.status === 'active'))
            vorher[d.id] = (!Array.isArray(d.scheduledRaces) || d.scheduledRaces.includes(c1)) ? 'voll' : 'plan';
        c.simulateSeasonRaces();
        jahre++;
        const erst = {};
        (G().results || []).slice().sort((a, b) => a.raceIndex - b.raceIndex)
            .forEach((r, i) => (r.results || []).forEach(e => { if (!(e.driver in erst)) erst[e.driver] = i; }));
        const alle = [...G().drivers, ...(G().reservePool || [])];
        for (const [id, i] of Object.entries(erst)) {
            const d = alle.find(x => x.id === id);
            const key = (d && d.histId) || id;
            if (i > 0 && gefahren.has(key)) {
                faelle++;
                const q = vorher[id] === 'plan' ? 'Startplan' : vorher[id] === 'voll' ? 'Team+voller Plan'
                    : (d && d.replacedInYear === START + s) ? 'Ersatz' : 'ohne Team, anderes';
                quelle[q] = (quelle[q] || 0) + 1;
                const p = d ? (d.currentPace || d.pace || 0) : 0;
                paceSum += p; if (p >= 88) stars++;
                zaehl[key] = (zaehl[key] || { n: 0, name: d ? d.name : id }); zaehl[key].n++;
            }
        }
        Object.keys(erst).forEach(id => { const d = alle.find(x => x.id === id); gefahren.add((d && d.histId) || id); });
        c.processSeasonEndEvents(); c.startNewSeason();
    }
    for (const z of Object.values(zaehl)) if (z.n >= 3) { mehrfach++; mehrfachNamen.push(`${z.name} ${z.n}×`); }
}
console.log(`Start ${START}, ${SAISONS} Saisons × ${LAEUFE}: Spaeteinstiege ${(faelle / jahre).toFixed(2)} je Saison, `
    + `Pace Ø ${(paceSum / Math.max(1, faelle)).toFixed(1)}, Stars (≥ 88) ${(100 * stars / Math.max(1, faelle)).toFixed(0)} %, `
    + `Fahrer ≥ 3× je Lauf ${(mehrfach / LAEUFE).toFixed(2)}${mehrfachNamen.length ? ' (' + mehrfachNamen.join(', ') + ')' : ''}`);
console.log('  Quelle je Saison: ' + Object.entries(quelle).map(([k, v]) => `${k} ${(v / jahre).toFixed(2)}`).join(' · '));
