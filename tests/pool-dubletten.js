#!/usr/bin/env node
// Neu geschrieben am 28.12.2026 (Ersatz für die verlorenen Scratch-Skripte `dupe.js`/`dupe2.js`, BEFUNDE.md 06.12.2026 „Ursache und Fix").
// Wächter: Fahrer, die zugleich teamlos in GAME_STATE.drivers UND im reservePool stehen (gleiche id), getrennt nach
// „dasselbe Objekt" und „Kopie". Gemessen vor jedem Rennen und nach jedem Saisonwechsel.
// Vor dem Fix (06.12.2026): ~13 je Saisonwechsel, 4–5 in der Saison. Danach in der Saison 0; zum Saisonende Entlassene
// (≈ 6,7 je Sim) sind gewollt, ihr Eintrag wird beim Saisonstart ersetzt.
// Aufruf: SIMCORE_FROM_INDEX=1 node tests/pool-dubletten.js [Start=1972] [Sims=3] [Saisons=6]
'use strict';
const [START = 1972, SIMS = 3, SAISONS = 6] = process.argv.slice(2).map(Number);
const { getContext } = require('./sim-core'); const ctx = getContext();
const zaehlen = () => { const gs = ctx.GAME_STATE; const pool = new Map((gs.reservePool || []).map(p => [p.id, p])); let gleich = 0, kopie = 0; const namen = [];
    for (const d of gs.drivers) if (!d.team && pool.has(d.id)) { if (pool.get(d.id) === d) gleich++; else kopie++; if (namen.length < 5) namen.push(d.name); } return { gleich, kopie, namen }; };
const Z = { saison: { n: 0, g: 0, k: 0 }, wechsel: { n: 0, g: 0, k: 0 } }; const bsp = new Set();
for (let s = 0; s < SIMS; s++) { ctx.initFromYear(START);
    for (let y = START; y < START + SAISONS; y++) { const gs = ctx.GAME_STATE;
        for (let i = 0; i < gs.races.length; i++) { const z = zaehlen(); Z.saison.n++; Z.saison.g += z.gleich; Z.saison.k += z.kopie; z.namen.forEach(n => bsp.add(y + ' ' + n));
            try { ctx.applyGuestMoves(i); ctx.simulateTraining(i); ctx.simulateQualifying(i, false); const r = ctx.simulateRace(i, false); if (r) ctx.applyRaceResults(r); } catch (e) { if (process.env.DEBUG) console.error(e); } }
        ctx.processSeasonEndEvents(); ctx.startNewSeason(); const z = zaehlen(); Z.wechsel.n++; Z.wechsel.g += z.gleich; Z.wechsel.k += z.kopie; }
    console.error('Sim', s + 1); }
const f = o => `dasselbe Objekt ${(o.g / (o.n || 1)).toFixed(2)} · Kopie ${(o.k / (o.n || 1)).toFixed(2)} je Messpunkt (${o.n} Messpunkte)`;
console.log(`Doppelt teamlos in drivers UND reservePool, Start ${START}, ${SIMS} Sims × ${SAISONS} Saisons`);
console.log('vor jedem Rennen     : ' + f(Z.saison)); console.log('nach Saisonwechsel   : ' + f(Z.wechsel));
if (bsp.size) console.log('Beispiele in der Saison: ' + [...bsp].slice(0, 12).join(', '));
