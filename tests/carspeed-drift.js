// Befund: BEFUNDE.md 28.12.2026 (6). Aus dem Scratchpad übernommen am 28.12.2026.
// carSpeed-Leiter zum Saisonstart: langer Lauf ab START gegen frischen Start im selben Jahr
const { getContext } = require('./sim-core'); const ctx = getContext();
const [SIMS = 3, START = 1978, ENDE = 2025] = process.argv.slice(2).map(Number);
const prof = gs => { const c = gs.teams.filter(t => (gs.drivers || []).some(d => d.team === t.id && d.status !== 'retired' && d.status !== 'deceased')).map(t => t.carSpeed).sort((a, b) => b - a); const q = p => c[Math.min(c.length - 1, Math.floor(p * (c.length - 1)))]; return [c[0], c[1], c[2], q(0.5), c[c.length - 1], c.length]; };
const LANG = {}, FRISCH = {};
for (let s = 0; s < SIMS; s++) { ctx.initFromYear(START);
  for (let y = START; y <= ENDE; y++) { const gs = ctx.GAME_STATE; if (y % 5 === 0) { const p = prof(gs); LANG[y] = (LANG[y] || [0,0,0,0,0,0]).map((v, i) => v + p[i] / SIMS); }
    for (let i = 0; i < gs.races.length; i++) { try { ctx.applyGuestMoves(i); ctx.simulateTraining(i); ctx.simulateQualifying(i, false); const r = ctx.simulateRace(i, false); if (r) ctx.applyRaceResults(r); } catch (e) {} }
    ctx.processSeasonEndEvents(); ctx.startNewSeason(); } console.error('Sim', s + 1); }
for (let y = 1980; y <= ENDE; y += 5) { ctx.initFromYear(y); FRISCH[y] = prof(ctx.GAME_STATE); }
const f = a => a ? a.slice(0, 5).map(v => v.toFixed(1).padStart(5)).join(' ') + '  (n ' + a[5].toFixed(0) + ')' : '–';
console.log('Jahr | lang: 1. 2. 3. Median letzter | frisch: dasselbe');
for (let y = 1980; y <= ENDE; y += 5) console.log(y, '|', f(LANG[y]), '|', f(FRISCH[y]));
