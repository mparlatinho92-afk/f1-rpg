#!/usr/bin/env node
// Neu geschrieben am 28.12.2026 (Ersatz für die verlorenen Scratch-Skripte `fangio.js`/`fangio2.js`, BEFUNDE.md 07.12.2026 „Reale Pause: Fangio 1952").
// Wächter für reale Pausenjahre (Stammfahrer im Vor- und Folgejahr, im Jahr selbst nicht): Spiel startet im Pausenjahr,
// misst Starts im Pausenjahr (Soll 0) und das Team im Rückkehrjahr gegen das reale (F1DB, meiste Starts).
// Mechanik: _realePausenParken → pruefeComebacks → _pauseCockpitEinplanen. Vor dem Umbau: Fangio 1952 0–4 Rennen, 1953 Maserati-Werk 2 von 10;
// danach 0 Starts und Maserati in 10 von 10.
// Aufruf: SIMCORE_FROM_INDEX=1 node tests/reale-pause.js [Sims=3] [fall:jahr,…]   z. B. juan-manuel-fangio:1952
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const SIMS = Number(process.argv[2]) || 3;
const FAELLE = (process.argv[3] || 'juan-manuel-fangio:1952,patrick-tambay:1980,martin-brundle:1990,mark-blundell:1992,bertrand-gachot:1993,gianni-morbidelli:1993,olivier-panis:2000,mika-salo:2001,fernando-alonso:2002,jos-verstappen:2002,nico-hulkenberg:2011,adrian-sutil:2012,esteban-gutierrez:2015,esteban-ocon:2019,alexander-albon:2021,kevin-magnussen:2021')
    .split(',').map(s => { const [id, y] = s.split(':'); return { id, y: Number(y) }; });
const L = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'f1db-json-splitted', f), 'utf8'));
const KN = {}; for (const c of L('f1db-constructors.json')) KN[c.id] = c.name;
const RT = {}; for (const r of L('f1db-races-race-results.json')) { const k = r.year + '|' + r.driverId; const o = RT[k] = RT[k] || {}; o[r.constructorId] = (o[r.constructorId] || 0) + 1; }
const realTeam = (y, id) => { const o = RT[y + '|' + id]; return o ? KN[Object.entries(o).sort((a, b) => b[1] - a[1])[0][0]] : '–'; };
const { getContext } = require('./sim-core'); const ctx = getContext();
const norm = s => String(s || '').toLowerCase().replace(/[^a-z]/g, '');
console.log(`Reale Pausenjahre, je Fall ${SIMS} Sims ab dem Pausenjahr · Starts im Pausenjahr (Soll 0) · Team im Rückkehrjahr`);
for (const F of FAELLE) { let starts = 0, mitStart = 0, imRealTeam = 0; const teams = {};
    for (let s = 0; s < SIMS; s++) { ctx.initFromYear(F.y); let st = 0;
        for (let y = F.y; y <= F.y + 1; y++) { const gs = ctx.GAME_STATE; const tm = {};
            for (let i = 0; i < gs.races.length; i++) { try { ctx.applyGuestMoves(i); ctx.simulateTraining(i); ctx.simulateQualifying(i, false); const r = ctx.simulateRace(i, false); if (!r) continue;
                for (const e of r.results) { const d = gs.drivers.find(x => x.id === e.driver); if (d && d.histId === F.id) { if (y === F.y) st++; else { const t = gs.teams.find(x => x.id === e.team); const n = t ? (t.histId || t.name) : e.team; tm[n] = (tm[n] || 0) + 1; } } }
                ctx.applyRaceResults(r); } catch (e) { if (process.env.DEBUG) console.error(e); } }
            if (y === F.y + 1) { const top = Object.entries(tm).sort((a, b) => b[1] - a[1])[0]; if (top) { mitStart++; teams[top[0]] = (teams[top[0]] || 0) + 1; if (norm(top[0]) === norm(realTeam(F.y + 1, F.id)) || norm(top[0]).includes(norm(realTeam(F.y + 1, F.id)))) imRealTeam++; } }
            if (y === F.y) { ctx.processSeasonEndEvents(); ctx.startNewSeason(); } }
        starts += st; }
    console.log(`${(F.id + ' ' + F.y).padEnd(28)} Starts im Pausenjahr Ø ${(starts / SIMS).toFixed(1)} · ${F.y + 1} gefahren ${mitStart}/${SIMS}, im realen Team (${realTeam(F.y + 1, F.id)}) ${imRealTeam}/${SIMS} · Spiel: ${Object.entries(teams).map(([k, v]) => k + ' ' + v).join(', ') || '–'}`);
    console.error(F.id, 'fertig'); }
