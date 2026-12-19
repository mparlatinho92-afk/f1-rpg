/**
 * generierte-abgaenge.js — Wohin gehen erfundene Fahrer (id gen-/exp-), die das Feld verlassen?
 *
 *   SIMCORE_FROM_INDEX=1 node tests/generierte-abgaenge.js [Startjahr=2025] [Saisons=10] [Sims=1]
 *
 * Saisonkette wie im Spiel. Wer zum Saisonbeginn nicht mehr im Feld ist, muss im Pool liegen, seine Karriere beendet
 * haben, tot oder in eine andere Serie gewechselt sein. Alles andere ist „spurlos“. Dazu: wie lange liegt er im Pool,
 * und wie viele kommen zurück. Zum Vergleich dieselbe Zählung für echte Fahrer.
 */
const { getContext } = require('./sim-core');
const [JAHR = 2025, SAISONS = 10, SIMS = 1] = process.argv.slice(2).map(Number), ctx = getContext();
const serie = { weg: 0, zurueck: 0, gebundenGeholt: 0, pause: {} };
const z = { erfunden: {}, echt: {} }, bsp = [], raus = {}, zurueck = { erfunden: 0, echt: 0 };
const plus = (a, k) => { z[a][k] = (z[a][k] || 0) + 1; };
for (let s = 0; s < SIMS; s++) {
    ctx.initFromYear(JAHR);
    const unterwegs = new Map();
    let vor = new Map(); const imPool = new Map();
    for (let k = 0; k < SAISONS; k++) {
        const gs = ctx.GAME_STATE, y = gs.currentYear;
        const feld = new Map(gs.drivers.filter(d => !d.status || d.status === 'active' || d.status === 'injured').map(d => [d.id, d]));
        const pool = new Map((gs.reservePool || []).map(d => [d.id, d]));
        const art = d => /^(gen|exp)-/.test(String(d.id)) ? 'erfunden' : 'echt', namen = l => new Set([...l.values()].map(d => d.name));
        const fN = namen(feld), pN = namen(pool), kv = ctx.karriereVorbeiSets();
        for (const d of gs.reservePool || []) if (d._andereSerie && !d._andereSerie.zurueck && !unterwegs.has(d.id)) { unterwegs.set(d.id, d._andereSerie.seit); serie.weg++; }
        for (const [id, seit] of unterwegs) {
            const d = gs.drivers.find(x => x.id === id && x.team);
            if (d) { serie.zurueck++; if (!d._andereSerie.offen) serie.gebundenGeholt++; serie.pause[y - seit] = (serie.pause[y - seit] || 0) + 1; unterwegs.delete(id); }
        }
        for (const [id, e] of imPool) {
            if (fN.has(e.name)) { zurueck[e.art]++; imPool.delete(id); }
            else if (!pN.has(e.name)) { const a = raus[e.art] ??= {}; a[y - e.seit] = (a[y - e.seit] || 0) + 1; imPool.delete(id); }
        }
        for (const [id, d] of vor) {
            if (fN.has(d.name)) continue;
            const a = art(d), tot = ctx._istTot(d), ende = kv.ids.has(d.histId || d.id);
            const e = [...(gs.history || [])].reverse().flatMap(h => h.retirements || []).find(r => r.type !== 'dismissed' && (r.driver === d.id || r.name === d.name));
            const wo = pN.has(d.name) ? 'Pool' : tot ? 'tot' : ende ? 'Karriereende: ' + (e ? e.type : '?') : 'spurlos';
            plus(a, wo);
            if (wo === 'Pool') imPool.set(id, { name: d.name, art: a, seit: y });
            if (wo === 'spurlos' && bsp.length < 12) bsp.push(`${y} ${d.name} (${a}, ${y - d.birthYear} J., Pace ${Math.round(d.pace)}, Status ${d.status}) ${d.wegNach || ''}`);
        }
        vor = new Map([...feld].filter(([, d]) => d.team).map(([i, d]) => [i, { ...d }]));
        if (k === SAISONS - 1) break;
        for (let i = 0; i < gs.races.length; i++) { try { ctx.simulateTraining(i); ctx.simulateQualifying(i, false); const r = ctx.simulateRace(i, false); if (r) ctx.applyRaceResults(r); } catch (e) {} }
        ctx.processSeasonEndEvents(); ctx.startNewSeason();
    }
}
for (const a in z) console.log(`${a}: ${JSON.stringify(z[a])} · aus dem Pool zurück ins Feld ${zurueck[a]} · Pool verlassen nach Jahren ${JSON.stringify(raus[a] || {})}`);
console.log(`andere Serie: ${serie.weg} weg, ${serie.zurueck} zurück (${Math.round(100 * serie.zurueck / serie.weg)} %), gegen ihren Willen ${serie.gebundenGeholt} · Pause ${JSON.stringify(serie.pause)}`);
if (bsp.length) console.log('spurlos, Beispiele:\n  ' + bsp.join('\n  '));
