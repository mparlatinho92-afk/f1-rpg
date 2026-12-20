/**
 * rost-spiel.js — Rost im Spiel über eine Saisonkette (29.11.2026): wer bekommt Rost, wie viel, real/generiert,
 * und ist er nach ROST.rennen Rennen wieder weg? Gegenstück zu tests/rost-real.js.
 * Aufruf: SIMCORE_FROM_INDEX=1 node tests/rost-spiel.js [Startjahr=1975] [Saisons=12] [Sims=2]
 */
const { getContext } = require('./sim-core');
const [JAHR = 1975, SAISONS = 12, SIMS = 2] = process.argv.slice(2).map(Number);
const ctx = getContext();
const ereignisse = [], fehler = {};
const orig = ctx.rostPruefen; let doppelt = 0, verloren = 0, verlust = 0;
ctx.rostPruefen = function (d, datum) {
    const vor = d._rost && d._rost.seit, p0 = d.currentPace || d.pace, offenVor = d._rost ? d._rost.pace * d._rost.rest / 14 : 0;
    orig(d, datum);
    // zweite Pause vor dem Ende des Abbaus: der alte Rest muss im neuen Rost stecken, sonst ist er für immer verloren
    if (d._rost && d._rost.seit !== vor && offenVor > 0.05) { const v = offenVor + (p0 - d.currentPace) - d._rost.pace * d._rost.rest / 14; doppelt++; if (v > 0.05) { verloren++; verlust += v; } }
    if (d._rost && d._rost.seit !== vor) ereignisse.push({ d, name: d.name, gen: !d.histId, jahr: Math.floor(datum),
        mon: (datum - d._rost.seit) * 12, r: d._rost.pace, k: d._rost.kon, p0, starts: ctx.GAME_STATE.allTimeStATS?.drivers?.[d.histId || d.id]?.races || 0, rennen0: null });
};
const lauf = new Map(), fertig = []; let offen = 0, offenN = 0, offenMax = 0, ersetzt = 0;
function nachWochenende(r) {
    const starter = new Set(r.results.map(e => e.driver)), melder = new Set([...starter, ...(r.dnq || []), ...(r.dns || []), ...(r.dnpq || [])]);
    const alle = new Map([...(ctx.GAME_STATE.reservePool || []), ...ctx.GAME_STATE.drivers].map(d => [d.id, d]));
    for (const id of melder) {
        const d = alle.get(id); if (!d) continue;
        const e = r.results.find(x => x.driver === id);
        if (e) { const o = d._rost ? d._rost.pace * d._rost.rest / 14 : 0; offen += o; offenN++; offenMax = Math.max(offenMax, o); }
        // ⚠ Schlüssel = histId/id: beim Saisonwechsel werden Fahrer kopiert, am Objekt gemessen endet jede Spur im November
        const key = d.histId || d.id, jahr = ctx.GAME_STATE.currentYear;
        let l = lauf.get(key); if (l && d._rost && d._rost.seit !== l.seit) l = null;   // neue Pause
        if (l && !d._rost && l.zuletzt !== jahr) { ersetzt++; lauf.delete(key); continue; }   // echter Jahreswert hat den Rost ersetzt
        if (!l && d._rost) lauf.set(key, l = { we: 0, st: 0, aus: 0, nq: 0, jahr, seit: d._rost.seit, r: d._rost.pace });
        if (l) { l.zuletzt = jahr; l.we++; if (e) { l.st++; if (e.dnf) l.aus++; } else l.nq++; if (!d._rost) { fertig.push({ ...l, bis: jahr }); lauf.delete(key); } }
    }
}
for (let s = 0; s < SIMS; s++) {
    lauf.clear();
    ctx.initFromYear(JAHR);
    for (let k = 0; k < SAISONS; k++) {
        const gs = ctx.GAME_STATE;
        for (let i = 0; i < gs.races.length; i++) {
            try { ctx.simulateTraining(i); ctx.simulateQualifying(i, false); const r = ctx.simulateRace(i, false); if (r) { ctx.applyRaceResults(r); nachWochenende(r); } }
            catch (e) { fehler[e.message] = (fehler[e.message] || 0) + 1; }
        }
        ctx.processSeasonEndEvents(); ctx.startNewSeason();
    }
}
// Abbau: gemeldete Wochenenden und Starts bis der Rost weg ist; offener Rost je Start im ganzen Feld (Balancing)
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
const quant = (a, p) => a.length ? [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(p * a.length))] : NaN;
console.log(`  Abbau bis weg (n ${fertig.length}): Wochenenden Ø ${mw(fertig.map(x => x.we)).toFixed(1)} (10–90 %: ${quant(fertig.map(x => x.we), .1)}–${quant(fertig.map(x => x.we), .9)}) · Starts Ø ${mw(fertig.map(x => x.st)).toFixed(1)} · Saisonwechsel Ø ${mw(fertig.map(x => x.bis - x.jahr)).toFixed(2)} · durch echten Jahreswert ersetzt ${ersetzt} · Ausfallquote ${(100 * mw(fertig.map(x => x.aus / Math.max(1, x.st)))).toFixed(0)} %`);
console.log(`  Offener Rost je Start im ganzen Feld Ø ${(offen / offenN).toFixed(3)} Pace (max ${offenMax.toFixed(1)}), Starts ${offenN}`);
const g = (n, F) => F.length && console.log(`    ${n.padEnd(34)} n ${String(F.length).padStart(3)} · Wochenenden Ø ${mw(F.map(x => x.we)).toFixed(1)} · Starts Ø ${mw(F.map(x => x.st)).toFixed(1)}`);
g('immer im Ziel oder ≤ 25 % Ausfälle', fertig.filter(x => !x.nq && x.aus / x.st <= .25)); g('> 50 % Ausfälle', fertig.filter(x => !x.nq && x.aus / x.st > .5)); g('mit Nichtqualifikation', fertig.filter(x => x.nq));
console.log(`  Zweite Pause vor Ende des Abbaus: ${doppelt}, davon alter Rest dauerhaft verloren: ${verloren} (Ø ${(verlust / (verloren || 1)).toFixed(2)} Pace)`);
console.log('  Beispiele:', ereignisse.slice(0, 8).map(e => `${e.name} ${e.jahr} ${e.mon.toFixed(0)} Mon. −${e.r.toFixed(1)} (${e.starts} St.)`).join(' · '));
console.log('  Fehler:', JSON.stringify(fehler));
