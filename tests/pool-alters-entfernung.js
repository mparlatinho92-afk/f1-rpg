#!/usr/bin/env node
// Neu geschrieben am 28.12.2026 (Ersatz für das verlorene Scratch-Skript `poolalt.js`, BEFUNDE.md 11.10.2026 (5)).
// Wer fliegt in sanitizeReservePool aus dem Reserve-Pool? Hülle um die Funktion, Pool vorher/nachher; je Entfernter Alter
// und ob er ein echter Fahrer mit PACE_RATINGS-Eintrag im Jahr oder Folgejahr ist (die dürfen seit 11.10.2026 nie fliegen).
// Vor dem Fix (2008+12×3): 563 Entfernungen, 53 echte mit Eintrag (Alonso 3×, Schumacher 40–42, Button, Webber …).
// Aufruf: SIMCORE_FROM_INDEX=1 node tests/pool-alters-entfernung.js [Start=2008] [Saisons=12] [Sims=3]
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const [START = 2008, SAISONS = 12, SIMS = 3] = process.argv.slice(2).map(Number);
const PR = vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'data', 'f1db.js'), 'utf8').match(/const PACE_RATINGS=\{.*?\};/s)[0] + ';PACE_RATINGS');
const { getContext } = require('./sim-core'); const ctx = getContext();
let weg = 0, echt = 0; const alter = {}, namen = [];
const orig = ctx.sanitizeReservePool;
ctx.sanitizeReservePool = function (year, ...rest) { const vor = (ctx.GAME_STATE.reservePool || []).slice(); const r = orig.call(this, year, ...rest);
    const nach = new Set((ctx.GAME_STATE.reservePool || []).map(p => p.id)); const y = Number(year) || ctx.GAME_STATE.currentYear;
    for (const p of vor) if (!nach.has(p.id) && !ctx.GAME_STATE.drivers.some(d => d.id === p.id && d.team)) { weg++; const a = p.birthYear ? y - p.birthYear : '?'; alter[a] = (alter[a] || 0) + 1;
        if (p.histId && PR[p.histId] && (PR[p.histId][y] || PR[p.histId][y + 1])) { echt++; namen.push(p.name + ' ' + y + ' (' + a + ')'); } }
    return r; };
for (let s = 0; s < SIMS; s++) { ctx.initFromYear(START);
    for (let y = START; y < START + SAISONS; y++) { const gs = ctx.GAME_STATE;
        for (let i = 0; i < gs.races.length; i++) { try { ctx.applyGuestMoves(i); ctx.simulateTraining(i); ctx.simulateQualifying(i, false); const r = ctx.simulateRace(i, false); if (r) ctx.applyRaceResults(r); } catch (e) { if (process.env.DEBUG) console.error(e); } }
        ctx.processSeasonEndEvents(); ctx.startNewSeason(); } console.error('Sim', s + 1); }
console.log(`sanitizeReservePool, Start ${START} + ${SAISONS} × ${SIMS}: ${weg} aus dem Pool entfernt (ohne die, die danach ein Team haben), davon echt mit PACE_RATINGS im Jahr/Folgejahr ${echt}`);
console.log('Alter der Entfernten: ' + Object.entries(alter).sort((a, b) => Number(a[0]) - Number(b[0])).map(([a, n]) => a + ':' + n).join(' '));
if (namen.length) console.log('Echte: ' + namen.slice(0, 40).join(', '));
