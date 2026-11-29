/**
 * rost-spiel.js — Rost im Spiel über eine Saisonkette (29.11.2026): wer bekommt Rost, wie viel, real/generiert,
 * und ist er nach ROST.rennen Rennen wieder weg? Gegenstück zu tests/rost-real.js.
 * Aufruf: SIMCORE_FROM_INDEX=1 node tests/rost-spiel.js [Startjahr=1975] [Saisons=12] [Sims=2]
 */
const { getContext } = require('./sim-core');
const [JAHR = 1975, SAISONS = 12, SIMS = 2] = process.argv.slice(2).map(Number);
const ctx = getContext();
const ereignisse = [], fehler = {};
const orig = ctx.rostPruefen;
ctx.rostPruefen = function (d, datum) {
    const vor = d._rost && d._rost.seit, p0 = d.currentPace || d.pace;
    orig(d, datum);
    if (d._rost && d._rost.seit !== vor) ereignisse.push({ d, name: d.name, gen: !d.histId, jahr: Math.floor(datum),
        mon: (datum - d._rost.seit) * 12, r: d._rost.pace, k: d._rost.kon, p0, starts: ctx.GAME_STATE.allTimeStATS?.drivers?.[d.histId || d.id]?.races || 0, rennen0: null });
};
for (let s = 0; s < SIMS; s++) {
    ctx.initFromYear(JAHR);
    for (let k = 0; k < SAISONS; k++) {
        const gs = ctx.GAME_STATE;
        for (let i = 0; i < gs.races.length; i++) {
            try { ctx.simulateTraining(i); ctx.simulateQualifying(i, false); const r = ctx.simulateRace(i, false); if (r) ctx.applyRaceResults(r); }
            catch (e) { fehler[e.message] = (fehler[e.message] || 0) + 1; }
        }
        ctx.processSeasonEndEvents(); ctx.startNewSeason();
    }
}
const mw = a => a.length ? a.reduce((p, q) => p + q, 0) / a.length : NaN;
console.log(`Rost-Ereignisse ${ereignisse.length} in ${SIMS} × ${SAISONS} Saisons ab ${JAHR} (je Saison ${(ereignisse.length / SIMS / SAISONS).toFixed(1)})`);
for (const [name, f] of [['real', e => !e.gen], ['generiert', e => e.gen]]) {
    const a = ereignisse.filter(f);
    console.log(`  ${name.padEnd(10)} n ${String(a.length).padStart(3)} · Pause Ø ${mw(a.map(e => e.mon)).toFixed(0)} Mon. · Rost Ø ${mw(a.map(e => e.r)).toFixed(2)} Pace / ${mw(a.map(e => e.k)).toFixed(2)} Konstanz · max ${Math.max(0, ...a.map(e => e.r)).toFixed(1)}`);
}
for (const [lo, hi] of [[12, 18], [18, 30], [30, 54], [54, 999]]) {
    const a = ereignisse.filter(e => e.mon > lo && e.mon <= hi);
    console.log(`  Pause ${lo}–${hi === 999 ? '…' : hi} Mon.: n ${String(a.length).padStart(3)}, Rost Ø ${mw(a.map(e => e.r)).toFixed(2)}`);
}
console.log('  noch offener Rost am Ende (Rest-Rennen > 0):', ctx.GAME_STATE.drivers.filter(d => d._rost).length + (ctx.GAME_STATE.reservePool || []).filter(d => d._rost).length);
console.log('  Beispiele:', ereignisse.slice(0, 8).map(e => `${e.name} ${e.jahr} ${e.mon.toFixed(0)} Mon. −${e.r.toFixed(1)} (${e.starts} St.)`).join(' · '));
console.log('  Fehler:', JSON.stringify(fehler));
