#!/usr/bin/env node
// Neu geschrieben am 28.12.2026 (Ersatz für das verlorene Scratch-Skript `rueckgate.js`, BEFUNDE.md 06.12.2026 „Filter-Check zum Markt").
// Kommen starke Ex-Stammfahrer aus dem Reserve-Pool überhaupt ins Los der Winter-Phase 3? Schnappschuss am Saisonende
// (vor processSeasonEndEvents): Ex-Stammfahrer (früher im Lauf ≥ halbe Saison) mit Pace ≥ 72 im reservePool;
// davon durch die Pool-Filter von Phase 3 (aktiv, poolAgeGateOk oder Comeback, poolMinAgeOk) und im Los
// (POOL_LOSE Wertbeste nach 70 % Pace + 30 % Potenzial, oder echter Fahrer im Fahrjahr, oder Comeback).
// ⚠ Nachgebaut, nicht aus Phase 3 geloggt: Indy- und Landsmann-Filter fehlen; Top-Teams ziehen nie aus dem Pool.
// 06.12.2026: 2,0 / 1,7 / 1,3 je Saison im Pool, davon im Los 2,0 / 1,3 / 0,7, an der Altersgrenze 0 / 0,3 / 0,7.
// Aufruf: SIMCORE_FROM_INDEX=1 node tests/pool-filter-check.js [Startjahre=1972,1983,1995] [Sims=3] [Saisons=8]
'use strict';
const START = (process.argv[2] || '1972,1983,1995').split(',').map(Number), SIMS = Number(process.argv[3]) || 3, SAISONS = Number(process.argv[4]) || 8;
const { getContext } = require('./sim-core'); const ctx = getContext();
const wert = d => { const c = d.currentPace || d.pace || 0; return c * 0.7 + (d.potentialPace || c) * 0.3; };
console.log(`Ex-Stammfahrer mit Pace ≥ 72 im Reserve-Pool am Saisonende, je Saison · ${SIMS} Sims × ${SAISONS}`);
for (const y0 of START) { const Z = { im: 0, filter: 0, los: 0, alter: 0, n: 0 }; const altNamen = [];
    for (let s = 0; s < SIMS; s++) { ctx.initFromYear(y0); const exStamm = new Set();
        for (let y = y0; y < y0 + SAISONS; y++) { const gs = ctx.GAME_STATE; const st = {}; let rn = 0;
            for (let i = 0; i < gs.races.length; i++) { try { ctx.applyGuestMoves(i); ctx.simulateTraining(i); ctx.simulateQualifying(i, false); const r = ctx.simulateRace(i, false); if (!r) continue;
                if (!gs.races[i].isIndy500) { rn++; for (const e of r.results) if (e.driver) st[e.driver] = (st[e.driver] || 0) + 1; }
                ctx.applyRaceResults(r); } catch (e) { if (process.env.DEBUG) console.error(e); } }
            const key = d => d.histId || d.id; for (const d of gs.drivers) if ((st[d.id] || 0) >= rn / 2) exStamm.add(key(d));
            if (y > y0) { Z.n++;
                const pool = (gs.reservePool || []).filter(d => (!d.status || d.status === 'active') && !gs.drivers.some(x => x.id === d.id && x.team));
                const ok = d => ctx.poolMinAgeOk(d, y + 1) && (ctx.poolAgeGateOk(d, y) || d._comeback === y + 1);
                const durch = pool.filter(d => ok(d) && ((d.currentPace || d.pace || 0) >= 60 || ctx._echtImFahrjahr(d, y + 1))).sort((a, b) => wert(b) - wert(a));
                const imLos = new Set(durch.filter((d, i) => i < (ctx.__POOL_LOSE ?? ctx.POOL_LOSE ?? 4) || ctx._echtImFahrjahr(d, y + 1) || d._comeback === y + 1).map(d => d.id));
                for (const d of pool) { if (!exStamm.has(key(d)) || (d.currentPace || d.pace || 0) < 72) continue; Z.im++;
                    if (ok(d)) Z.filter++; if (imLos.has(d.id)) Z.los++;
                    if (ctx.poolMinAgeOk(d, y + 1) && !ctx.poolAgeGateOk(d, y) && d._comeback !== y + 1) { Z.alter++; if (altNamen.length < 10) altNamen.push(d.name + ' ' + y); } } }
            ctx.processSeasonEndEvents(); ctx.startNewSeason(); }
        console.error(y0, 'Sim', s + 1); }
    const f = v => (v / (Z.n || 1)).toFixed(2);
    console.log(`${y0} | im Pool ${f(Z.im)} · durch die Filter ${f(Z.filter)} · im Los ${f(Z.los)} · an der Altersgrenze ${f(Z.alter)}${altNamen.length ? ' (' + altNamen.join(', ') + ')' : ''}`); }
