/**
 * rueckkehr.js — Abgaenge starker Fahrer und ihre Rueckkehr (BEFUNDE.md „Abgaenge obere Haelfte“).
 *
 *   node tests/rueckkehr.js [start] [saisons] [laeufe]        Standard 1983 8 2
 *
 * Abgang  = obere Tabellenhaelfte (unter allen mit >= halber Saison) in Jahr Y, im Jahr Y+1 kein Start.
 * Rueckkehr = so ein Abgang startet in einem spaeteren Jahr wieder (innerhalb des Laufs).
 * Real mit GLEICHER Definition (tests/rueckkehr-real.js): 1980–1995 Rueckkehr 0,38 je Saison (6 Faelle).
 * ⚠ Die aelteren Realwerte in BEFUNDE.md (1984–91 „2,00 (0,63)“) haben eine andere Definition — nicht vergleichen.
 * Messfalle: Rueckkehr nur innerhalb des Laufs messbar — spaete Abgaenge haben kaum Zeit zurueckzukommen.
 * Zusaetzlich: Karriereenden (Ruecktritt/Tod) unter den Abgaengen, damit „weg“ und „ohne Cockpit“ trennbar sind.
 * Seit 12.12.2026 zaehlt auch die Rueckkehr nach Ruecktritt (Comeback) als „zurueck“ — real sind das 3 der 6 Faelle
 * (Jones, Prost, Mansell); vorher fielen sie aus der Zaehlung (Messfalle).
 */
'use strict';
process.env.SIMCORE_FROM_INDEX = '1';
const { getContext } = require('./sim-core');
const START = parseInt(process.argv[2]) || 1983;
const SAISONS = parseInt(process.argv[3]) || 8;
const LAEUFE = parseInt(process.argv[4]) || 2;
const c = getContext();
const G = () => c.GAME_STATE;

let abg = 0, rueck = 0, rueckRuecktritt = 0, beendet = 0, jahre = 0;
const namen = [];
for (let l = 0; l < LAEUFE; l++) {
    c.initFromYear(START);
    const gestartet = [], oben = [], karriereEnde = [];
    for (let s = 0; s < SAISONS; s++) {
        c.simulateSeasonRaces();
        const n = (G().races || []).length;
        const st = Object.entries(G().driverStandings || {}).map(([id, x]) => ({ id, races: x.races || 0, points: x.points || 0 }));
        gestartet.push(new Set(st.filter(x => x.races > 0).map(x => x.id)));
        const stamm = st.filter(x => x.races >= n / 2).sort((a, b) => b.points - a.points);
        oben.push(new Set(stamm.slice(0, Math.ceil(stamm.length / 2)).map(x => x.id)));
        c.processSeasonEndEvents();
        karriereEnde.push(new Set([...(G().seasonRetirements || []).filter(r => r.type !== 'dismissed').map(r => r.driver),
                                   ...(G().seasonDeaths || []).map(d => d.driver)]));
        c.startNewSeason();
    }
    for (let y = 0; y < SAISONS - 1; y++) {
        jahre++;
        for (const id of oben[y]) {
            if (gestartet[y + 1].has(id)) continue;
            abg++;
            const zurueck = gestartet.slice(y + 2).some(s => s.has(id));
            if (karriereEnde[y].has(id)) { beendet++; if (zurueck) { rueck++; rueckRuecktritt++; } continue; }
            if (zurueck) rueck++;
            else if (l === 0) {
                const d = [...G().drivers, ...(G().reservePool || [])].find(x => x.id === id);
                namen.push(`${START + y}: ${d ? d.name : id}`);
            }
        }
    }
}
console.log(`Start ${START}, ${SAISONS} Saisons × ${LAEUFE}: Abgaenge obere Haelfte ${(abg / jahre).toFixed(2)} je Saison, `
    + `davon Karriereende ${(beendet / jahre).toFixed(2)}, zurueck ${(rueck / jahre).toFixed(2)} (davon nach Ruecktritt ${(rueckRuecktritt / jahre).toFixed(2)})`);
if (namen.length) console.log('Lauf 1, ohne Cockpit und nicht zurueck: ' + namen.join(' · '));
