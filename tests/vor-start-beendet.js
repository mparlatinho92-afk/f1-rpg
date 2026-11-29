/**
 * vor-start-beendet.js — Wächter: kommen echte Fahrer, deren Karriere VOR dem Startjahr endete (tot/zurückgetreten),
 * später doch ins Spiel? (30.11.2026, Fall Pedro Rodríguez †1971 im Feld 1973 bei Start 1972.)
 * Zählt Fahrer mit histId, deren letzte reale Saison (HIST_DRIVERS[7]) vor dem Startjahr liegt, in Feld oder Pool.
 * Soll: 0 — Ausnahmen mit Meldung in SEASON_DATA ≥ Startjahr (z. B. Mazet 1972) und das Indy-Fenster (Start ≤ 1960).
 * Dazu Ø Starter je Rennen und Poolgröße je Saison (der Pool darf nicht leerlaufen).
 * Aufruf: SIMCORE_FROM_INDEX=1 node tests/vor-start-beendet.js [Startjahr=1972] [Saisons=10]   (~4 Min.)
 */
const { getContext } = require('./sim-core');
const [JAHR = 1972, SAISONS = 10] = process.argv.slice(2).map(Number);
const ctx = getContext(); ctx.initFromYear(JAHR); const HD = require('vm').runInContext('HIST_DRIVERS', ctx);
const funde = {}, feld = [];
for (let k = 0; k < SAISONS; k++) {
    const gs = ctx.GAME_STATE; const n = [];
    for (let i = 0; i < gs.races.length; i++) {
        try { ctx.simulateTraining(i); ctx.simulateQualifying(i, false); const r = ctx.simulateRace(i, false); if (r) { n.push((r.results || r).length || 0); ctx.applyRaceResults(r); } } catch (e) {}
    }
    for (const d of [...gs.drivers, ...(gs.reservePool || [])]) {
        const h = d.histId && HD[d.histId];
        if (h && h[7] < JAHR && !funde[d.histId]) funde[d.histId] = (gs.drivers.includes(d) ? 'Feld ' : 'Pool ') + gs.currentYear + ' (real bis ' + h[7] + ')';
    }
    feld.push(gs.currentYear + ':' + (n.reduce((a, b) => a + b, 0) / Math.max(1, n.length)).toFixed(1) + '/' + (gs.reservePool || []).length);
    ctx.processSeasonEndEvents(); ctx.startNewSeason();
}
console.log('vor dem Start beendet, trotzdem da:', Object.keys(funde).length, JSON.stringify(funde));
console.log('Ø Starter je Rennen / Pool:', feld.join(' '));
