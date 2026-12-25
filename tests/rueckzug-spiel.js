/**
 * rueckzug-spiel.js — Rückzug auf Raten im Spiel (24.12.2026): fahren reale Rückzügler (rueckzugJahr) nach ihrer letzten
 * vollen Saison noch volle Saisons? Starts je Fahrer-Jahr nach L im Spiel gegen reale Meldungen (DRIVER_STARTS).
 * Aufruf: SIMCORE_FROM_INDEX=1 node tests/rueckzug-spiel.js [Startjahr=1950] [Saisons=12] [Sims=3]
 */
const { getContext } = require('./sim-core'), vm = require('vm');
const RUECKZUG_JAHR = "        var _rueckzugCache = null;\n        function rueckzugJahr(histId) {\n            if (_rueckzugCache === null) {\n                _rueckzugCache = {};\n                if (typeof DRIVER_STARTS !== 'undefined') {\n                    const proFahrer = {};\n                    for (const [y, z] of Object.entries(DRIVER_STARTS)) for (const [h, v] of Object.entries(z || {})) {\n                        const n = v === 0 ? 99 : typeof v === 'string' ? 1 : Array.isArray(v) ? v.length : v;\n                        (proFahrer[h] = proFahrer[h] || []).push([+y, n]);\n                    }\n                    for (const [h, l] of Object.entries(proFahrer)) {\n                        const voll = l.filter(([, n]) => n >= 5).map(([y]) => y); if (!voll.length) continue;\n                        const L = Math.max(...voll), danach = l.filter(([y]) => y > L);\n                        if (!danach.length || danach.some(([, n]) => n > 2)) continue;\n                        const letzt = Math.max(...danach.map(([y]) => y));\n                        if (letzt >= _echteDatenBis() - 1) continue;   // Karriere läuft womöglich noch\n                        if (danach.some(([y]) => realAusfaelle(y).some(a => a.id === h))) continue;\n                        const tod = (typeof REAL_FATAL_ACCIDENTS !== 'undefined' && REAL_FATAL_ACCIDENTS[h]) ? +String(REAL_FATAL_ACCIDENTS[h].tod).slice(0, 4) : null;\n                        if (tod && tod >= L && tod <= letzt + 1) continue;\n                        _rueckzugCache[h] = L;\n                    }\n                }\n            }\n            return _rueckzugCache[String(histId || '').toLowerCase()] ?? null;\n        }\n";
const [JAHR = 1950, SAISONS = 12, SIMS = 3] = process.argv.slice(2).map(Number);
const ctx = getContext();
// Erkennung realer Rückzügler (letzte volle Saison laut DRIVER_STARTS, danach nur ≤ 2 Meldungen) — stand bis v0.9.21.127
// im Spiel (rueckzugJahr), seit 24.12.2026 nur noch hier: das Spiel löst den Rückzug emergent aus (abschiedAufRaten).
if (vm.runInContext('typeof rueckzugJahr', ctx) !== 'function') vm.runInContext(RUECKZUG_JAHR, ctx);
const rj = h => vm.runInContext(`rueckzugJahr(${JSON.stringify(h)})`, ctx), DS = vm.runInContext('DRIVER_STARTS', ctx);
const realN = (h, y) => { const v = DS[y]?.[h]; return v === undefined ? 0 : v === 0 ? 99 : typeof v === 'string' ? 1 : Array.isArray(v) ? v.length : v; };
const fj = []; let ausgeloest = 0; const fehler = {}, bsp = [];
for (let s = 0; s < SIMS; s++) {
    ctx.initFromYear(JAHR);
    for (let k = 0; k < SAISONS; k++) {
        const gs = ctx.GAME_STATE, y = gs.currentYear, starts = new Map(), wer = new Map();
        for (let i = 0; i < gs.races.length; i++) {
            try { ctx.simulateTraining(i); ctx.simulateQualifying(i, false); const r = ctx.simulateRace(i, false); if (r) { ctx.applyRaceResults(r);
                for (const e of r.results || []) { const d = gs.drivers.find(x => x.id === e.driver); if (!d || !d.histId || d.isIndyOnly) continue; starts.set(d.histId, (starts.get(d.histId) || 0) + 1); wer.set(d.histId, d); } } }
            catch (e) { fehler[e.message] = (fehler[e.message] || 0) + 1; }
        }
        for (const [h, n] of starts) { const L = rj(h); if (L !== null && y > L) { fj.push({ h, y, n, real: realN(h, y), tz: !!wer.get(h)._teilzeitAb }); } }
        ctx.processSeasonEndEvents(); ctx.startNewSeason();
        ausgeloest += [...ctx.GAME_STATE.drivers, ...(ctx.GAME_STATE.reservePool || [])].filter(d => d._teilzeitAb === y + 1).length;
        if (bsp.length < 6) for (const d of ctx.GAME_STATE.reservePool || []) if (d._teilzeitAb === y + 1 && bsp.length < 6) bsp.push(`${d.name} ab ${y + 1}`);
    }
}
const voll = fj.filter(x => x.n >= 5), mw = a => a.length ? a.reduce((p, q) => p + q, 0) / a.length : NaN;
console.log(`${SIMS} × ${SAISONS} Saisons ab ${JAHR}: Rückzug ausgelöst ${ausgeloest} (je Sim ${(ausgeloest / SIMS).toFixed(1)}) · z. B. ${bsp.join(', ')}`);
console.log(`Fahrer-Jahre mit Start nach der realen letzten vollen Saison: ${fj.length}, Starts Ø ${mw(fj.map(x => x.n)).toFixed(1)} (real Ø ${mw(fj.map(x => Math.min(x.real, 99))).toFixed(1)} Meldungen), davon ≥ 5 Starts: ${voll.length} (${(100 * voll.length / Math.max(1, fj.length)).toFixed(0)} %)`);
console.log('  Beispiele ≥ 5:', voll.slice(0, 10).map(x => `${x.h} ${x.y}: ${x.n}`).join(' · '));
console.log('Fehler:', JSON.stringify(fehler));

