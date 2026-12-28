#!/usr/bin/env node
// Neu geschrieben am 28.12.2026 (Ersatz für das verlorene Scratch-Skript `pool.js`, BEFUNDE.md 10.10.2026 (8) „Pool ab 2025").
// Zusammensetzung des Reserve-Pools je Saisonstart: echt (histId) / Feeder (id feeder-…) / generiert (gen-/exp-) / sonst,
// wie viele die Altersgrenzen erfüllen (poolAgeGateOk und poolMinAgeOk fürs Jahr), davon mit Pace ≥ 60 (Marktuntergrenze),
// Median-Pace. 10.10.2026: 2025 132 von 133 Feeder; Altersgrenze erfüllt 127 (2025) → 70 (2030) → 15 (2033), davon Pace ≥ 60 20 → 12 → 1.
// Aufruf: SIMCORE_FROM_INDEX=1 node tests/pool-zusammensetzung.js [Start=2018] [Saisons=16] [Sims=1]
'use strict';
const [START = 2018, SAISONS = 16, SIMS = 1] = process.argv.slice(2).map(Number);
const { getContext } = require('./sim-core'); const ctx = getContext();
const art = d => d.histId ? 'echt' : /^feeder-/.test(d.id) ? 'feeder' : /^(gen|exp)-/.test(d.id) ? 'generiert' : 'sonst';
const Z = {};
for (let s = 0; s < SIMS; s++) { ctx.initFromYear(START);
    for (let y = START; y < START + SAISONS; y++) { const gs = ctx.GAME_STATE; const pool = (gs.reservePool || []).filter(d => !d.status || d.status === 'active');
        const o = Z[y] = Z[y] || { n: 0, art: {}, alter: 0, p60: 0, paces: [] }; o.n += pool.length;
        for (const d of pool) { o.art[art(d)] = (o.art[art(d)] || 0) + 1; const p = d.currentPace || d.pace || 0; o.paces.push(p);
            if (ctx.poolAgeGateOk(d, y) && ctx.poolMinAgeOk(d, y)) { o.alter++; if (p >= 60) o.p60++; } }
        for (let i = 0; i < gs.races.length; i++) { try { ctx.applyGuestMoves(i); ctx.simulateTraining(i); ctx.simulateQualifying(i, false); const r = ctx.simulateRace(i, false); if (r) ctx.applyRaceResults(r); } catch (e) { if (process.env.DEBUG) console.error(e); } }
        ctx.processSeasonEndEvents(); ctx.startNewSeason(); } console.error('Sim', s + 1); }
console.log(`Reserve-Pool zum Saisonstart, Start ${START}, ${SIMS} Sim(s), Mittel je Sim`);
console.log('Jahr | aktiv im Pool | echt / Feeder / generiert / sonst | Altersgrenze erfüllt | davon Pace ≥ 60 | Median-Pace');
for (const [y, o] of Object.entries(Z)) { const ps = o.paces.sort((a, b) => a - b); const m = ps.length ? ps[Math.floor(ps.length / 2)] : 0; const f = v => (v / SIMS).toFixed(0);
    console.log(`${y} | ${f(o.n)} | ${['echt', 'feeder', 'generiert', 'sonst'].map(k => f(o.art[k] || 0)).join(' / ')} | ${f(o.alter)} | ${f(o.p60)} | ${m}`); }
