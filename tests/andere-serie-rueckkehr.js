/**
 * andere-serie-rueckkehr.js — Wie wahrscheinlich kehrt ein Abgewanderter (WEC, IndyCar, Formel E) zurück? (19.12.2026)
 *
 *   SIMCORE_FROM_INDEX=1 node tests/andere-serie-rueckkehr.js [Startjahr=2025] [Saisons=20] [Nachlauf=6]
 *
 * Verfolgt jeden Fahrer mit _andereSerie: wann offen (ANDERE_SERIE_OFFEN), wann wieder im Cockpit. Gezählt werden nur
 * Weggänge mit mindestens [Nachlauf] Saisons danach, sonst drücken die späten die Quote. Gibt eine JSON-Zeile „ROH“
 * je Lauf aus; mehrere Läufe parallel starten und mit --summe <dateien…> zusammenzählen.
 */
if (process.argv[2] === '--summe') {
    const a = process.argv.slice(3).flatMap(f => require('fs').readFileSync(f, 'utf8').split('\n').filter(l => l.startsWith('ROH ')).flatMap(l => JSON.parse(l.slice(4))));
    const q = (z, n) => n ? `${z} von ${n} (${(100 * z / n).toFixed(0)} %)` : '–';
    const offen = a.filter(x => x.offen != null), zur = a.filter(x => x.zurueck != null);
    console.log(`Abgewandert ${a.length} · je offen ${q(offen.length, a.length)} · zurück ${q(zur.length, a.length)} · zurück, wenn offen ${q(zur.length, offen.length)}`);
    const je = (t, f, l = offen) => console.log(t + ': ' + [...new Set(l.map(f))].sort((x, y) => x < y ? -1 : 1).map(k => { const g = l.filter(x => f(x) === k); return `${k} ${q(g.filter(x => x.zurueck != null).length, g.length)}`; }).join(' · '));
    je('Offen geworden nach n Jahren', x => Math.min(x.offen + 1, 5));
    je('Offene nach Alter beim Weggang', x => x.alter <= 24 ? 'bis 24' : x.alter <= 27 ? 'bis 27' : x.alter <= 31 ? 'bis 31' : 'über 31');
    je('Offene nach Pace beim Weggang', x => x.pace < 60 ? '< 60' : x.pace < 70 ? '60–69' : x.pace < 80 ? '70–79' : '80+');
    console.log('Jahre von offen bis Cockpit: ' + JSON.stringify(zur.reduce((o, x) => { const k = x.zurueck - x.offen; o[k] = (o[k] || 0) + 1; return o; }, {})));
    process.exit(0);
}
const ctx = require('./sim-core').getContext();
const [JAHR = 2025, SAISONS = 20, NACH = 6] = process.argv.slice(2).map(Number), alle = new Map();
ctx.initFromYear(JAHR);
for (let k = 0; k < SAISONS; k++) {
    const schau = () => {
        const gs = ctx.GAME_STATE, y = gs.currentYear;
        for (const d of [...gs.reservePool, ...gs.drivers]) {
            const s = d._andereSerie; if (!s) continue;
            const key = d.id + '|' + s.seit;
            const e = alle.get(key) || { seit: s.seit, alter: s.seit - 1 - d.birthYear, pace: Math.round(d.pace), offen: null, zurueck: null };
            if (s.offen && e.offen == null) e.offen = y - s.seit;
            if (d.team && e.zurueck == null) e.zurueck = y - s.seit;
            alle.set(key, e);
        }
    };
    schau();
    const gs = ctx.GAME_STATE;
    for (let i = 0; i < gs.races.length; i++) { try { ctx.simulateTraining(i); ctx.simulateQualifying(i, false); const r = ctx.simulateRace(i, false); if (r) ctx.applyRaceResults(r); } catch (e) {} }
    schau();
    ctx.processSeasonEndEvents(); ctx.startNewSeason();
}
console.log('ROH ' + JSON.stringify([...alle.values()].filter(x => x.seit <= JAHR + SAISONS - NACH)));
