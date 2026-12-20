/**
 * teilsaison-block.js — Fahren Teams mit realer Teilsaison einen zusammenhängenden Block statt verstreuter Rennen? (20.12.2026)
 *
 *   SIMCORE_FROM_INDEX=1 node tests/teilsaison-block.js [Jahre=1978,1984,1992,1995,2002,2008] [Läufe=3]
 *
 * Je Jahr eine volle Startsaison. Gezählt werden Teams mit TEAM_PRESENCE-Teilsaison: gefahrene Runden gegen die reale Spanne
 * („außerhalb“ muss ab 1980 0 sein) und, ob nach einem Ausstieg noch Fahrer am Team hängen („haengt“ muss 0 sein).
 */
const { getContext } = require('./sim-core');
const JAHRE = (process.argv[2] || '1978,1984,1992,1995,2002,2008').split(',').map(Number), N = +process.argv[3] || 3;
const c = getContext(); let schlecht = 0;
for (const y of JAHRE) for (let n = 0; n < N; n++) {
    c.initFromYear(y); const G = c.GAME_STATE;
    c.simulateSeasonRaces();
    const ids = G.races.map(r => String(r.circuitId || '').toLowerCase());
    for (const t of G.teams) {
        const real = c._teamPresenceReal(t, y); if (!Array.isArray(real)) continue;
        const echt = real.map(x => ids.indexOf(x)).filter(i => i >= 0); if (!echt.length) continue;
        const ist = G.results.map((r, i) => (r.results || []).some(e => e.team === t.id) || Object.values(r.tms || {}).includes(t.name) ? i : -1).filter(i => i >= 0);
        const a = Math.min(...echt), b = Math.max(...echt), draussen = ist.filter(i => i < a || i > b).length;
        const raus = t._ausgestiegen && t._ausgestiegen.jahr === y, haengt = raus ? G.drivers.filter(d => d.team === t.id).length : 0;
        if ((y >= 1980 && draussen) || haengt) schlecht++;
        if (n === 0 || draussen || haengt) console.log(`${y} ${t.name.padEnd(14)} real R${a + 1}–${b + 1} (${echt.length})  Spiel ${ist.map(i => i + 1).join(',') || '–'}${draussen ? '  außerhalb ' + draussen : ''}${raus ? '  ausgestiegen' : ''}${haengt ? '  haengt ' + haengt : ''}`);
    }
}
console.log(schlecht ? `❌ ${schlecht} Verstöße` : '✅ keine Verstöße ab 1980');
