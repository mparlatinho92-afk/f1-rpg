/**
 * Rückzug auf Raten: wird der gewürfelte Teilzeit-Plan (_teilzeitPlan, teilzeitPlanWuerfeln) im Spiel gefahren?
 * Je Plan-Jahr: eingeteilt (Team + scheduledRaces beim Saisonstart), gemeldet (privateerEntersRace), gestartet.
 * „Über Plan" = mehr Meldungen als geplant (z. B. Vertretung eines toten Teamkollegen) — soll 0 sein.
 *   SIMCORE_FROM_INDEX=1 node tests/rueckzug-plan.js [Start=1950] [Saisons=12] [Sims=3]
 */
const { getContext } = require('./sim-core'); const ctx = getContext();
const [START = 1950, N = 12, SIMS = 3] = process.argv.slice(2).map(Number);
const Z = { planJahre: 0, planRennen: 0, eingeteilt: 0, gemeldet: 0, gestartet: 0, ueberPlan: 0, ungeplant: 0, vertretung: 0 }; const bsp = [];
for (let s = 0; s < SIMS; s++) { ctx.initFromYear(START);
  for (let k = 0; k < N; k++) { const gs = ctx.GAME_STATE, y = gs.currentYear;
    const rz = [...new Set([...gs.drivers, ...(gs.reservePool || [])])].filter(d => d._teilzeitAb && y >= d._teilzeitAb);
    const tz = rz.filter(d => (d._teilzeitPlan || {})[y]);
    for (const d of tz) { Z.planJahre++; Z.planRennen += d._teilzeitPlan[y];
      if (gs.drivers.includes(d) && d.team && Array.isArray(d.scheduledRaces) && d.scheduledRaces.length) Z.eingeteilt++; }
    const m = new Map(), g = new Map();
    for (let i = 0; i < gs.races.length; i++) { try { ctx.simulateTraining(i); ctx.simulateQualifying(i, false);
      for (const d of rz) if (d.team && ctx.privateerEntersRace(d, gs.races[i])) m.set(d, (m.get(d) || 0) + 1);
      for (const d of rz) if (d._tzVertretung && d._tzVertretung.jahr === y && d.team && !d._zaehlV) { d._zaehlV = y; Z.vertretung++; }
      const r = ctx.simulateRace(i, false); if (r) { ctx.applyRaceResults(r);
        for (const e of r.results) { const d = rz.find(x => x.id === e.driver); if (d) g.set(d, (g.get(d) || 0) + 1); } } } catch (e) {} }
    for (const d of rz) { const p = (d._teilzeitPlan || {})[y] || 0, mm = m.get(d) || 0;
      if (p) { Z.gemeldet += Math.min(mm, p); Z.gestartet += Math.min(g.get(d) || 0, p); if (mm > p) { Z.ueberPlan++; bsp.push(`${d.name} ${y}: Plan ${p}, gemeldet ${mm}`); } }
      else if (g.get(d)) { Z.ungeplant++; bsp.push(`ungeplant ${d.name} ${y}: ${g.get(d)} Starts`); } }
    ctx.processSeasonEndEvents(); ctx.startNewSeason(); } }
console.log(`${SIMS} × ${N} Saisons ab ${START}: Plan-Jahre ${Z.planJahre} (${Z.planRennen} Rennen), eingeteilt ${Z.eingeteilt}, gemeldet ${Z.gemeldet}, gestartet ${Z.gestartet} (${(100 * Z.gestartet / Math.max(1, Z.planRennen)).toFixed(0)} %) · davon über Vertretung ${Z.vertretung} Fahrer-Jahre · über Plan ${Z.ueberPlan} · ungeplante Jahre mit Start ${Z.ungeplant}`);
if (bsp.length) console.log('  ' + bsp.slice(0, 8).join(' · '));
