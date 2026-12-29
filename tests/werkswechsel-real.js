#!/usr/bin/env node
// Reale Star-Wechsel mitten in der Saison (F1DB): Team je Start und ob das Zielteam vor dem Wechsel schon antrat.
// Zeigt, dass die Werkswechsel der 1950er meist „Zielteam noch nicht da“ waren (BEFUNDE 29.12.2026 (2)).
// Dazu Spiel: Präsenz (getTeamPresence) und Fahrer der Teams im Startjahr, mit --spiel.
// Aufruf: node tests/werkswechsel-real.js [fahrer:jahr,…] [--spiel]   (--spiel braucht SIMCORE_FROM_INDEX=1)
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const L = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'f1db-json-splitted', f), 'utf8'));
const ARGS = process.argv.slice(2).filter(a => !a.startsWith('--'));
const FAELLE = (ARGS[0] || 'jose-froilan-gonzalez:1951,juan-manuel-fangio:1954,alberto-ascari:1954,stirling-moss:1957,stirling-moss:1958,jean-behra:1958,stirling-moss:1960,dan-gurney:1968')
    .split(',').map(s => s.split(':')).map(([f, y]) => [f, Number(y)]);
const races = L('f1db-races.json'); const RD = {}; for (const r of races) RD[r.id] = r.round;
const indy = new Set(races.filter(r => r.circuitId === 'indianapolis' && r.year <= 1960).map(r => r.id));
const rr = L('f1db-races-race-results.json').filter(r => !indy.has(r.raceId) && !['DNQ', 'DNPQ', 'EX', 'DNS'].includes(r.positionText));
console.log('Real: Runde:Konstrukteur je Start · Runden, in denen das Zielteam vor dem Wechsel antrat');
for (const [f, y] of FAELLE) {
    const mine = rr.filter(r => r.driverId === f && r.year === y).sort((a, b) => RD[a.raceId] - RD[b.raceId]);
    if (!mine.length) { console.log(f, y, 'keine Starts'); continue; }
    const last = mine[mine.length - 1].constructorId;
    const firstR = Math.min(...mine.filter(r => r.constructorId === last).map(r => RD[r.raceId]));
    const vorher = [...new Set(rr.filter(r => r.year === y && r.constructorId === last && RD[r.raceId] < firstR).map(r => RD[r.raceId]))];
    console.log(`  ${f} ${y}: ${mine.map(r => RD[r.raceId] + ':' + r.constructorId).join(' ')} | Zielteam vorher: ${vorher.join(',') || 'nie'}`);
}
if (process.argv.includes('--spiel')) {
    const { getContext } = require('./sim-core'); const ctx = getContext();
    const C = L('f1db-constructors.json'); const KN = {}; for (const c of C) KN[c.id] = c.name;
    console.log('\nSpiel (Startjahr): Präsenz des Zielteams und seine Fahrer [Zahl geplanter Rennen]');
    for (const [f, y] of FAELLE) {
        ctx.initFromYear(y); const gs = ctx.GAME_STATE;
        const mine = rr.filter(r => r.driverId === f && r.year === y); if (!mine.length) continue;
        const name = KN[mine.sort((a, b) => RD[b.raceId] - RD[a.raceId])[0].constructorId];
        const t = gs.teams.find(x => x.name === name);
        if (!t) { console.log(`  ${y} ${name}: im Spiel nicht da`); continue; }
        console.log(`  ${y} ${name}: Präsenz ${JSON.stringify(ctx.getTeamPresence(t, y))} · ${gs.drivers.filter(d => d.team === t.id).map(d => d.name + (Array.isArray(d.scheduledRaces) ? '[' + d.scheduledRaces.length + ']' : '')).join(', ')}`);
    }
}
