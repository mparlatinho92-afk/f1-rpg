#!/usr/bin/env node
// Neu geschrieben am 28.12.2026 (Ersatz für das verlorene Scratch-Skript `l.js`, BEFUNDE.md 18.10.2026 „Nachtrag – das eigentliche Muster").
// Dominator (Fahrer mit den meisten Siegen je Saison): Starts, Ausfälle, im Ziel Sieg / P2–3 / P4+.
// Spiel als LANGER Lauf (nicht jede Saison frisch wie vakuum-batch, das dieselbe Zeile „Dominator" je Saison misst),
// gegen F1DB ohne Indy 500. Rennen ohne Wertung (Indy 500) zählen auf beiden Seiten nicht.
// Aufruf: SIMCORE_FROM_INDEX=1 node tests/dominator-langlauf.js [Sims=3] [Start=1950] [Bis=1998]
// Ohne SIMCORE_FROM_INDEX misst es den letzten Monolithen (Stand „vorher").
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const [SIMS = 3, START = 1950, BIS = 1998] = process.argv.slice(2).map(Number);
const L = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'f1db-json-splitted', f), 'utf8'));
// Profil je Saison: Dominator = meiste Siege (Gleichstand: der erste), dann seine Starts auswerten
function profil(starts) {   // starts: [{ y, f, pos (null = nicht im Ziel) }]
    const Z = { saisons: 0, starts: 0, dnf: 0, p1: 0, p23: 0, p4: 0 }; const je = {};
    for (const s of starts) ((je[s.y] = je[s.y] || {})[s.f] = je[s.y][s.f] || []).push(s);
    for (const fahrer of Object.values(je)) {
        const siege = l => l.filter(s => s.pos === 1).length;
        const top = Object.values(fahrer).sort((a, b) => siege(b) - siege(a))[0]; if (!top || !siege(top)) continue;
        Z.saisons++; Z.starts += top.length;
        for (const s of top) { if (!s.pos) Z.dnf++; else if (s.pos === 1) Z.p1++; else if (s.pos <= 3) Z.p23++; else Z.p4++; } }
    return Z;
}
// Real: F1DB, gestartet (ohne DNQ/DNPQ/EX/DNS), ohne Indy 500; im Ziel = numerische Platzierung
const races = L('f1db-races.json'); const indy = new Set(races.filter(r => r.circuitId === 'indianapolis' && r.year <= 1960).map(r => r.id));
const real = L('f1db-races-race-results.json').filter(r => r.year >= START && r.year <= BIS && !indy.has(r.raceId) && !['DNQ', 'DNPQ', 'EX', 'DNS'].includes(r.positionText))
    .map(r => ({ y: r.year, f: r.driverId, pos: /^\d+$/.test(String(r.positionText || '')) ? Number(r.positionText) : null }));
const R = profil(real);
const { getContext } = require('./sim-core'); const ctx = getContext(); const G = { saisons: 0, starts: 0, dnf: 0, p1: 0, p23: 0, p4: 0 };
for (let s = 0; s < SIMS; s++) { ctx.initFromYear(START); const st = [];
    for (let y = START; y <= BIS; y++) { const gs = ctx.GAME_STATE;
        for (let i = 0; i < gs.races.length; i++) { try { ctx.applyGuestMoves(i); ctx.simulateTraining(i); ctx.simulateQualifying(i, false); const r = ctx.simulateRace(i, false); if (!r) continue;
            if (!gs.races[i].isIndy500) for (const e of r.results) if (e.driver) st.push({ y, f: e.driver, pos: e.dnf ? null : e.position });
            ctx.applyRaceResults(r); } catch (err) { if (process.env.DEBUG) console.error(err); } }
        ctx.processSeasonEndEvents(); ctx.startNewSeason(); }
    const Z = profil(st); for (const k in G) G[k] += Z[k]; console.error('Sim', s + 1); }
const zeile = (n, Z) => { const ziel = Z.p1 + Z.p23 + Z.p4 || 1; const pc = v => (100 * v / ziel).toFixed(0).padStart(3) + ' %';
    return `${n.padEnd(6)} Saisons ${String(Z.saisons).padStart(4)} · Starts ${String(Z.starts).padStart(5)} · DNF ${(100 * Z.dnf / (Z.starts || 1)).toFixed(0).padStart(3)} % · im Ziel Sieg ${pc(Z.p1)} / P2–3 ${pc(Z.p23)} / P4+ ${pc(Z.p4)}`; };
console.log(`Dominator (meiste Siege je Saison), ${START}–${BIS}, ohne Indy 500 · Spiel ${SIMS} lange Läufe ab ${START}`);
console.log(zeile('Spiel', G)); console.log(zeile('real', R));
