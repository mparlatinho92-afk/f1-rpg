/**
 * stilles-verschwinden.js — Wer verschwindet beim Saisonwechsel ohne Eintrag im Saisonarchiv? (23.12.2026)
 * Fall John Miles (Nutzerstand 1980): 1970 gefahren, danach weg, kein Wechsel, kein Vertragsende, kein Karriereende.
 * Gezählt: Fahrer mit ≥ 1 Start in Saison Y, die in Y+1 nicht mehr im Kader stehen, nicht tot/zurückgetreten sind
 * und weder in transfers noch retirements noch deaths des Archivs von Y vorkommen.
 * Dazu Pool-Geister: reale Fahrer im Pool ≥ 3 Jahre nach ihrem echten Karriereende (HIST_DRIVERS[7]).
 * Aufruf: SIMCORE_FROM_INDEX=1 node tests/stilles-verschwinden.js [Startjahr=1966] [Saisons=6] [Sims=2]
 */
const { getContext } = require('./sim-core');
const [JAHR = 1966, SAISONS = 6, SIMS = 2] = process.argv.slice(2).map(Number);
const ctx = getContext();
const HD = require('vm').runInContext('typeof HIST_DRIVERS !== "undefined" ? HIST_DRIVERS : {}', ctx);
let still = 0, abg = 0, geister = 0, poolReal = 0, comeback = 0; const bsp = [], fehler = {};
for (let s = 0; s < SIMS; s++) {
    ctx.initFromYear(JAHR);
    const zuletzt = new Map();   // histId|id → letztes Jahr mit Start
    for (let k = 0; k < SAISONS; k++) {
        const gs = ctx.GAME_STATE, y = gs.currentYear;
        for (let i = 0; i < gs.races.length; i++) {
            try { ctx.simulateTraining(i); ctx.simulateQualifying(i, false); const r = ctx.simulateRace(i, false); if (r) ctx.applyRaceResults(r); }
            catch (e) { fehler[e.message] = (fehler[e.message] || 0) + 1; }
        }
        const gestartet = new Map();
        for (const r of gs.results || []) for (const e of r.results || []) { const d = gs.drivers.find(x => x.id === e.driver); if (d && !d.isIndyOnly) gestartet.set(d.id, d); }
        ctx.processSeasonEndEvents(); ctx.startNewSeason();
        const h = ctx.GAME_STATE.history[ctx.GAME_STATE.history.length - 1];
        const erwaehnt = new Set([...(h.transfers || []).flatMap(t => [t.driverId, t.replacedName]), ...(h.retirements || []).map(t => t.driver), ...(h.deaths || []).map(t => t.driver)]);
        const kader = new Set(ctx.GAME_STATE.drivers.map(d => d.id));
        for (const [id, d] of gestartet) {
            const key = d.histId || d.id;
            if (zuletzt.has(key) && y - zuletzt.get(key) >= 4) comeback++;
            zuletzt.set(key, y);
            if (kader.has(id) || d.status === 'deceased' || d.status === 'retired') continue;
            abg++;
            if (!erwaehnt.has(id) && !erwaehnt.has(d.name)) { still++; if (bsp.length < 12) bsp.push(`${d.name} ${y} (${d.team || '-'}, ${d.isPrivateer ? 'Privatier' : 'Werk'})`); }
        }
        for (const p of ctx.GAME_STATE.reservePool || []) {
            if (!p.histId || !HD[p.histId] || (p.status && p.status !== 'active')) continue;
            poolReal++; if (ctx.GAME_STATE.currentYear - HD[p.histId][7] >= 3) geister++;
        }
    }
}
console.log(`${SIMS} × ${SAISONS} Saisons ab ${JAHR}: Abgänge aus dem Kader ${abg}, davon ohne Eintrag im Archiv ${still} (${(100 * still / Math.max(1, abg)).toFixed(0)} %)`);
console.log(`  Beispiele: ${bsp.join(' · ')}`);
console.log(`Pool-Geister (≥ 3 Jahre nach echtem Ende) je Saison Ø ${(geister / SIMS / SAISONS).toFixed(1)} von ${(poolReal / SIMS / SAISONS).toFixed(0)} realen Pool-Fahrern · Comebacks nach ≥ 4 Jahren ohne Start: ${comeback}`);
console.log('Fehler:', JSON.stringify(fehler));
