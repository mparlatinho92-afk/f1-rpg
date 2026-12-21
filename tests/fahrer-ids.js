/**
 * fahrer-ids.js — Sind Fahrer-IDs eindeutig, auch bei vielen Fahrern in derselben Millisekunde und bei Namensvettern? (21.12.2026)
 *
 *   SIMCORE_FROM_INDEX=1 node tests/fahrer-ids.js [Startjahr=1964] [Saisons=6]      (~1 Min.)
 *
 * 1. Stresstest eindeutigeFahrerId: 5.000 IDs mit demselben Kürzel (Namensvettern, JACKIE) in einem Rutsch, je Art.
 *    Vergleich: die bis v0.9.21.119 benutzte Formel (Millisekunde + Zufallszahl) unter denselben Bedingungen.
 * 2. generateDriver 3.000-mal in einer Schleife.
 * 3. Saisonkette ab Startjahr: nach jedem Saisonwechsel alle IDs in drivers, reservePool und Junior-Welt — keine doppelt.
 */
const { getContext } = require('./sim-core');
const [JAHR = 1964, SAISONS = 6] = process.argv.slice(2).map(Number);
const ctx = getContext(), run = c => require('vm').runInContext(c, ctx);
let fehler = 0;
const doppelt = l => l.length - new Set(l).size;
if (run("typeof eindeutigeFahrerId") !== 'function') { console.log('eindeutigeFahrerId fehlt — SIMCORE_FROM_INDEX=1 gesetzt?'); process.exit(1); }
run('initFromYear(' + JAHR + ')');
for (const [art, kz, sp] of [['reserve', 'JACKIE', 1000], ['gen', null, 10000], ['exp', null, 10000], ['custom', null, 10000]]) {
    const neu = run(`Array.from({ length: 5000 }, () => eindeutigeFahrerId(${JSON.stringify(art)}, ${JSON.stringify(kz)}, ${sp}))`);
    const alt = Array.from({ length: 5000 }, () => art + '-' + (kz ? kz + '-' : '') + Date.now() + '-' + Math.floor(Math.random() * sp));
    const d = doppelt(neu); fehler += d;
    console.log(`${art}${kz ? ' ' + kz : ''}: 5.000 IDs, neu ${d} doppelt · alte Formel ${doppelt(alt)} doppelt`);
}
const gen = run('Array.from({ length: 3000 }, () => generateDriver(null, ' + JAHR + ').id)');
console.log(`generateDriver 3.000-mal: ${doppelt(gen)} doppelte IDs`); fehler += doppelt(gen);
run('initFromYear(' + JAHR + ')');
for (let k = 0; k < SAISONS; k++) {
    const gs = run('GAME_STATE');
    for (let i = 0; i < gs.races.length; i++) { try { ctx.simulateTraining(i); ctx.simulateQualifying(i, false); const r = ctx.simulateRace(i, false); if (r) ctx.applyRaceResults(r); } catch (e) {} }
    ctx.processSeasonEndEvents(); ctx.startNewSeason();
    const g = run('GAME_STATE'), jw = g.juniorWorld || {};
    const ids = [...(g.drivers || []), ...(g.reservePool || []), ...(jw.drivers || [])].map(d => d.id);
    const d = doppelt(ids); fehler += d;
    // gleiche ID mit verschiedenem Namen = echte Kollision (ein Fahrer kann in drivers und Pool zugleich stehen, das zählt nicht)
    const m = new Map(); for (const x of [...(g.drivers || []), ...(g.reservePool || []), ...(jw.drivers || [])]) { if (!m.has(x.id)) m.set(x.id, new Set()); m.get(x.id).add(x.name); }
    const koll = [...m.values()].filter(s => s.size > 1).length; fehler += koll;
    console.log(`Saison ${g.currentYear}: ${ids.length} Einträge, ${d} doppelt (Mehrfacheinträge), ${koll} IDs mit zwei Namen`);
}
console.log(fehler ? `${fehler} Fehler ❌` : 'GRUEN — jede Fahrer-ID gehört zu genau einem Fahrer ✅');
