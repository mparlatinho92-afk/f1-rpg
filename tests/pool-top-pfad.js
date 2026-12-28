#!/usr/bin/env node
// Neu geschrieben am 28.12.2026 (Ersatz für das verlorene Scratch-Skript `toppfad2.js`, BEFUNDE.md 06.12.2026
// „Regel ‚Pool nie für Top-Teams' hält nicht").
// Über welchen Weg kommen Pool-Fahrer zu Top-Teams? Die Funktionen unten werden umhüllt; jeder Fall Pool → Top-Team
// (Top-N der Vorsaison nach Konstrukteurspunkten, N = getTopTeamCount wie im Markt) zählt bei der innersten umhüllten
// Funktion, die ihn auslöste. Bei acquireSeatDriver steht der Aufrufer dabei (Entlassung, Tod, Gastspiel …).
// „Pool" = vor dem Aufruf im reservePool oder aktiv ohne Team; danach Fahrer eines Top-Teams.
// Aufruf: SIMCORE_FROM_INDEX=1 node tests/pool-top-pfad.js [Startjahre=1958,1972,1983,1995] [Sims=3] [Saisons=8]
// Ausgabe: Fälle je Sim (Summe über die Saisons), je Weg und Startjahr.
'use strict';
const START = (process.argv[2] || '1958,1972,1983,1995').split(',').map(Number);
const SIMS = Number(process.argv[3]) || 3, SAISONS = Number(process.argv[4]) || 8;
const WEGE = ['fillMissingTailEntries', 'fillGridEntries', 'acquireSeatDriver', 'processTeamChanges', 'fillEmptyTeamSeats', 'startNewSeason'];
const { getContext } = require('./sim-core'); const ctx = getContext();
let topSet = new Set(); const claimed = new Set(); let Z = {};
const poolIds = () => { const gs = ctx.GAME_STATE; const s = new Set((gs.reservePool || []).map(d => d.id));
    for (const d of gs.drivers) if (!d.team && (!d.status || d.status === 'active')) s.add(d.id); return s; };
const aufrufer = () => { const st = (new Error().stack || '').split('\n').slice(3);   // 0 Error, 1 aufrufer, 2 Hülle, 3 Aufrufer der Hülle
    for (const l of st) { const m = l.match(/at (?:Object\.)?([A-Za-z_$][\w$]*)/); if (m && m[1] !== 'huelle' && !WEGE.includes(m[1])) return m[1]; if (m && WEGE.includes(m[1])) return m[1]; } return '?'; };
for (const w of WEGE) { const orig = ctx[w]; if (typeof orig !== 'function') { console.error('fehlt:', w); continue; }
    ctx[w] = function huelle(...a) { const vor = poolIds(); const wer = w === 'acquireSeatDriver' ? 'acquireSeatDriver ← ' + aufrufer() : w;
        const r = orig.apply(this, a);
        for (const d of ctx.GAME_STATE.drivers) if (d.team && topSet.has(d.team) && vor.has(d.id) && !claimed.has(d.id + '|' + d.team)) {
            claimed.add(d.id + '|' + d.team); Z[wer] = (Z[wer] || 0) + 1; }
        return r; }; }
const ERG = {};
for (const y0 of START) { Z = {};
    for (let s = 0; s < SIMS; s++) { ctx.initFromYear(y0);
        for (let y = y0; y < y0 + SAISONS; y++) { const gs = ctx.GAME_STATE; claimed.clear();
            if (y === y0) { const t = gs.teams.slice().sort((a, b) => (b.carSpeed || 0) - (a.carSpeed || 0)); topSet = new Set(t.slice(0, ctx.getTopTeamCount(t.length)).map(x => x.id)); }
            for (let i = 0; i < gs.races.length; i++) { try { ctx.applyGuestMoves(i); ctx.simulateTraining(i); ctx.simulateQualifying(i, false); const r = ctx.simulateRace(i, false); if (r) ctx.applyRaceResults(r); } catch (e) { if (process.env.DEBUG) console.error(e); } }
            // Top-N der abgelaufenen Saison gilt für den Winter und die nächste Saison
            const st = Object.entries(gs.teamStandings || {}).sort((a, b) => (b[1].points || 0) - (a[1].points || 0));
            topSet = new Set(st.slice(0, ctx.getTopTeamCount(st.length || gs.teams.length)).map(x => x[0])); claimed.clear();
            ctx.processSeasonEndEvents(); ctx.startNewSeason(); } console.error(y0, 'Sim', s + 1); }
    ERG[y0] = Object.fromEntries(Object.entries(Z).map(([k, v]) => [k, v / SIMS])); }
const wege = [...new Set(Object.values(ERG).flatMap(o => Object.keys(o)))].sort((a, b) => START.reduce((s, y) => s + (ERG[y][b] || 0) - (ERG[y][a] || 0), 0));
console.log(`Pool → Top-Team je Weg, Fälle je Sim über ${SAISONS} Saisons (${SIMS} Sims je Startjahr)`);
console.log('Weg'.padEnd(52) + START.map(y => String(y).padStart(8)).join(''));
for (const w of wege) console.log(w.padEnd(52) + START.map(y => (ERG[y][w] ? ERG[y][w].toFixed(1) : '–').padStart(8)).join(''));
