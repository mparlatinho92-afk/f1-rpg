/**
 * verlaengerung-widerspruch.js — Steht jemand als „verlängert“ in der Off-Season und fährt trotzdem woanders? (19.12.2026)
 *
 *   [SIMCORE_FROM_INDEX=1] node tests/verlaengerung-widerspruch.js [Startjahr=1984] [Saisons=20]
 *
 * Anlass: Nutzer-Spielstand 2003, Kumar Reddy verlängert bei Ferrari bis 2003 und fährt für Jordan; der Platz ging an
 * Fernando Alonso, fest eingeplant nach realer Pause (pendingAssignments). Ohne SIMCORE_FROM_INDEX misst es den Monolithen.
 * Zählt je Lauf nach dem Markt: Verlängerungen mit anderem Team danach (Soll 0), im selben Winter geholte und gleich
 * wieder verdrängte Fahrer (Soll 0), feste Einplanungen und ob sie beim realen Team des Jahres landen.
 */
const ctx = require('./sim-core').getContext(), SD = require('vm').runInContext('SEASON_DATA', ctx);
const [JAHR = 1984, N = 20] = process.argv.slice(2).map(Number);
const z = { saisons: 0, platzVermerk: 0, verlaengert: 0, widerspruch: 0, gleichRaus: 0, eingeplant: 0, rueckkehr: 0, realesTeam: 0, realMoeglich: 0 }, bsp = [];
ctx.initFromYear(JAHR);
for (let k = 0; k < N; k++) {
    const gs = ctx.GAME_STATE, y = gs.currentYear;
    for (let i = 0; i < gs.races.length; i++) { try { const r = ctx.simulateRace(i, false); if (r) ctx.applyRaceResults(r); } catch (e) {} }
    ctx.processSeasonEndEvents();
    const g = ctx.GAME_STATE, tr = g.seasonTransfers || [], team = id => { const d = g.drivers.find(x => x.id === id); const t = d && g.teams.find(x => x.id === d.team); return t ? t.name : null; };
    z.saisons++;
    for (const t of tr.filter(t => t.type === 'renewal')) {
        z.verlaengert++;
        const d = g.drivers.find(x => x.id === t.driverId);
        if (!d || d.status !== 'active' || !g.teams.some(x => x.name === t.fromTeam)) continue;
        if (team(t.driverId) !== t.fromTeam) { z.widerspruch++; bsp.push(`${y} ${t.driverName}: verlängert ${t.fromTeam}, fährt ${team(t.driverId) || 'nirgends'}`); }
    }
    for (const t of tr.filter(t => ['upgrade', 'lateral', 'downgrade'].includes(t.type) && t.toTeam)) {
        const d = g.drivers.find(x => x.id === t.driverId);
        if (d && d.status === 'active' && team(t.driverId) !== t.toTeam && tr.some(x => x.type === 'pool-assign' && x.toTeam === t.toTeam)) { z.gleichRaus++; bsp.push(`${y} ${t.driverName}: zu ${t.toTeam}, fährt ${team(t.driverId) || 'nirgends'}`); }
    }
    for (const t of tr.filter(t => t.type === 'pool-assign')) {
        z.eingeplant++;
        if (tr.some(x => x.platzFuer === t.driverName)) z.platzVermerk++;
        if (t.typeText !== 'Pool eingeplant') continue;
        z.rueckkehr++;
        const sd = SD[y + 1], row = sd && sd.d.find(d => d[1] === t.driverName), real = row && sd.t.find(x => x[0] === row[2]);
        if (real && g.teams.some(x => x.name === real[1])) { z.realMoeglich++; if (t.toTeam === real[1]) z.realesTeam++; else bsp.push(`${y} ${t.driverName}: real ${real[1]}, Spiel ${t.toTeam}`); }
    }
    ctx.startNewSeason();
}
console.log('ERG ' + JSON.stringify(z) + (bsp.length ? '\n  ' + bsp.slice(0, 8).join('\n  ') : ''));
