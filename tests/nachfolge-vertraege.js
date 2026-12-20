/**
 * nachfolge-vertraege.js — Behandeln umbenannte Teams (CONSTRUCTOR_SUCCESSION) ihre Fahrer wie jedes andere Team? (20.12.2026)
 * Zählt Fahrer, die nach processSeasonEndEvents noch ohne laufenden Vertrag im Team stehen (Privatiers ohne Vertrag,
 * Vertreter, abgelaufene Restfälle), und ob sie nach startNewSeason noch im selben Team sind — getrennt nach normalem
 * und umbenanntem Team. Soll: beide Quoten gleich (bis v0.9.21.117 Nachfolger 0 %, normale Teams 100 %).
 * Aufruf: SIMCORE_FROM_INDEX=1 node tests/nachfolge-vertraege.js [Startjahr=2001] [Saisons=8] [Sims=4]   (~1 Min.)
 */
const { getContext } = require('./sim-core');
const [JAHR = 2001, SAISONS = 8, SIMS = 4] = process.argv.slice(2).map(Number);
const ctx = getContext(); const CS = require('vm').runInContext('CONSTRUCTOR_SUCCESSION', ctx);
const z = { normal: [0, 0], nachfolge: [0, 0] }, art = {};
for (let s = 0; s < SIMS; s++) { ctx.initFromYear(JAHR);
  for (let k = 0; k < SAISONS; k++) { const gs = ctx.GAME_STATE, last = gs.currentYear;
    for (let i = 0; i < gs.races.length; i++) { try { ctx.simulateTraining(i); ctx.simulateQualifying(i, false); const r = ctx.simulateRace(i, false); if (r) ctx.applyRaceResults(r); } catch (e) {} }
    ctx.processSeasonEndEvents(); const g2 = ctx.GAME_STATE;
    const offen = g2.drivers.filter(d => d.team && (!d.status || d.status === 'active') && !d._lifetimeContract && (!d.contractEnd || d.contractEnd <= last))
      .map(d => ({ d, team: d.team, nf: (CS[(g2.teams.find(t => t.id === d.team) || {}).histId] || []).some(e => e.yearTo === last),
        k: (d.contractEnd ? 'abgelaufen' : 'ohne Vertrag') + (d.isPrivateer ? ' Privatier' : '') + (d._vertreter || d._guestFrom ? ' Vertreter' : '') }));
    ctx.startNewSeason(); const g3 = ctx.GAME_STATE;
    for (const o of offen) { const n = g3.drivers.find(x => x.id === o.d.id) || o.d; const b = o.nf ? 'nachfolge' : 'normal'; const bleibt = n.team === o.team;
      z[b][0]++; if (bleibt) z[b][1]++; const kk = b + ' ' + o.k; art[kk] = art[kk] || [0, 0]; art[kk][0]++; if (bleibt) art[kk][1]++; } } }
console.log(JAHR, 'offen nach Saisonende [Anzahl, davon bleiben]', JSON.stringify(z), JSON.stringify(art));
