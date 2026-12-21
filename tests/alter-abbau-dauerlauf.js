/**
 * alter-abbau-dauerlauf.js — Pace-Abbau nach Alter über eine Saisonkette in die Zukunft (21.12.2026)
 * Misst dasselbe wie die Auswertung des 500-Saisons-Stands (BEFUNDE 21.12.2026 (6)): Pace-Δ zum Folgejahr je Altersband
 * (alle / Spitze = oberstes Zehntel nach Karriere-Peak, nur wer weiterfährt), Alter der Weltmeister, Karrierelänge
 * abgeschlossener Karrieren, Alter der Spitzenfahrer in der letzten Saison. Gezählt ab MESS_AB (Standard Startjahr + 15,
 * vorher fährt fast nur die reale/Feeder-Kohorte).
 * Aufruf: SIMCORE_FROM_INDEX=1 node tests/alter-abbau-dauerlauf.js [Startjahr=2025] [Saisons=60] [MessAb=Start+15] [Seed]
 * Real zum Vergleich (1980–2025): Δ 29–31 −1,1 · 32–34 −1,1 · 35–37 −1,4 · 38+ −4,1; Weltmeister P50/P90/Max 30/35/39;
 * Karrieren ≥ 15 Saisons 6,3 %; Spitze Alter letzte Saison P50 38.
 */
const { getContext } = require('./sim-core');
const [JAHR = 2025, SAISONS = 60, MESS = 0, SEED = 0] = process.argv.slice(2).map(Number);
const MESS_AB = MESS || JAHR + 15;
if (SEED) { let s = SEED >>> 0; Math.random = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const ctx = getContext(); const t0 = Date.now();
const per = new Map(), champ = [];
ctx.initFromYear(JAHR);
for (let k = 0; k < SAISONS; k++) {
    const gs = ctx.GAME_STATE, y = gs.currentYear;
    for (let i = 0; i < gs.races.length; i++) { try { ctx.simulateTraining(i); ctx.simulateQualifying(i, false); const r = ctx.simulateRace(i, false); if (r) ctx.applyRaceResults(r); } catch (e) {} }
    // Stand am Saisonende vor den Wechseln: wer ein Cockpit hatte
    for (const d of gs.drivers) { if (!d.team || d.isReserve || !d.birthYear || (d.status && d.status !== 'active')) continue;
        let p = per.get(d.id); if (!p) { p = {}; per.set(d.id, p); } p[y] = { a: y - d.birthYear, pace: d.currentPace }; }
    // Weltmeister: meiste Punkte im WM-Stand (Objekt je Fahrer-ID), vor den Saisonende-Wechseln
    const wm = Object.entries(gs.driverStandings || {}).map(([id, v]) => ({ id, p: (v && (v.points ?? v)) || 0 })).sort((a, b) => b.p - a.p)[0];
    const cd = wm && gs.drivers.find(d => d.id === wm.id);
    if (cd && cd.birthYear && y >= MESS_AB) champ.push(y - cd.birthYear);
    ctx.processSeasonEndEvents();
    if (k === SAISONS - 1) break;
    ctx.startNewSeason();
}
const ENDE = JAHR + SAISONS - 1;
const mean = a => a.reduce((x, y) => x + y, 0) / (a.length || 1), qq = (a, p = .5) => { const b = [...a].sort((x, y) => x - y); return b.length ? b[Math.floor(p * (b.length - 1))] : NaN; };
const peak = {}; for (const [id, p] of per) peak[id] = Math.max(...Object.values(p).map(x => x.pace));
const p90 = qq(Object.values(peak), .9);
const rows = []; for (const [id, p] of per) for (const y of Object.keys(p).map(Number)) if (y >= MESS_AB && p[y + 1]) rows.push({ id, a: p[y].a, d: p[y + 1].pace - p[y].pace });
console.log(`Start ${JAHR}, ${SAISONS} Saisons, gemessen ab ${MESS_AB}, ${Math.round((Date.now() - t0) / 1000)} s`);
console.log('Alter  | Δ alle (n)      | Δ Spitze (n)   | real alle');
const REAL = { '19-22': '+2,2', '23-25': '+0,6', '26-28': '+0,1', '29-31': '−1,1', '32-34': '−1,1', '35-37': '−1,4', '38-45': '−4,1' };
for (const [a, b] of [[19, 22], [23, 25], [26, 28], [29, 31], [32, 34], [35, 37], [38, 45]]) {
    const f = top => { const r = rows.filter(x => x.a >= a && x.a <= b && (!top || peak[x.id] >= p90)); return r.length ? ((m => (m >= 0 ? '+' : '') + m.toFixed(1))(mean(r.map(x => x.d))) + ' (' + r.length + ')').padEnd(14) : '–'.padEnd(14); };
    console.log(String(a + '-' + b).padEnd(6), '|', f(0), '|', f(1), '|', REAL[a + '-' + b]);
}
const fertig = [...per].filter(([, p]) => { const ys = Object.keys(p).map(Number); return Math.min(...ys) >= MESS_AB && Math.max(...ys) < ENDE - 1; });
const len = fertig.map(([, p]) => Object.keys(p).length);
const topLast = fertig.filter(([id]) => peak[id] >= p90).map(([, p]) => { const ys = Object.keys(p).map(Number); return p[Math.max(...ys)].a; });
console.log(`Weltmeister-Alter n ${champ.length} P10/P50/P90/Max ${qq(champ, .1)}/${qq(champ)}/${qq(champ, .9)}/${Math.max(...champ)}  (real 24/30/35/39)`);
console.log(`Karrierelänge (abgeschlossen) n ${len.length} P50 ${qq(len)} P90 ${qq(len, .9)} Max ${Math.max(...len)} ≥10 ${(len.filter(x => x >= 10).length / len.length * 100).toFixed(1)} % ≥15 ${(len.filter(x => x >= 15).length / len.length * 100).toFixed(1)} %  (real P50 3, P90 12, ≥15 6,3 %)`);
// Feld-Pace je 20 Jahre (Inflation?): Ø aller Cockpits und Ø der besten 5
const blk = {}; for (const [, p] of per) for (const y of Object.keys(p).map(Number)) (blk[Math.floor((y - JAHR) / 20)] ??= {}) [y] ??= [], blk[Math.floor((y - JAHR) / 20)][y].push(p[y].pace);
console.log('Feld-Pace je 20 Jahre (Ø alle / Ø Top 5): ' + Object.entries(blk).map(([b, ys]) => { const a = Object.values(ys); const all = a.flat(); const t5 = a.map(v => [...v].sort((x, y) => y - x).slice(0, 5)).flat(); return (JAHR + 20 * b) + ' ' + mean(all).toFixed(1) + '/' + mean(t5).toFixed(1); }).join(' · '));
console.log(`Spitze Alter letzte Saison n ${topLast.length} P50 ${qq(topLast)} P90 ${qq(topLast, .9)} Max ${Math.max(...topLast)}  (real P50 38, Max 43)`);
