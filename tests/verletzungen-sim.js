/**
 * verletzungen-sim.js — Kette Unfall → Verletzung → Tod im Spiel (v0.9.21.86) gegen real (VERLETZUNGEN_PLAN.md).
 *
 *   node tests/verletzungen-sim.js [start] [saisons] [laeufe]        Standard 1983 8 3
 *
 * Je Saison: Verletzungen (nach Quelle), Dauer (verpasste Rennen), Karriereenden durch Verletzung, Spaettote, alle Toten,
 * alle Karriereenden (Ruecktritt/Tod, ohne Entlassung). Pruefung: kein Fahrer startet, solange er als verletzt gefuehrt wird.
 * Real (Sheet + F1DB, VERLETZUNGEN_PLAN.md): Verletzungen je Saison 60er 1,0 · 70er 0,9 · 80er 1,4 · 90er 1,2 (ohne Sperren)
 * · 2000er 0,7 · 2010er 0,4 · 2020er 1,2 (mit Krankheit); Dauer etwa die Haelfte 1 Rennen, die meisten uebrigen 2–3.
 */
'use strict';
process.env.SIMCORE_FROM_INDEX = '1';
const { getContext } = require('./sim-core');
const START = parseInt(process.argv[2]) || 1983, SAISONS = parseInt(process.argv[3]) || 8, LAEUFE = parseInt(process.argv[4]) || 3;
const c = getContext(), G = () => c.GAME_STATE;
let jahre = 0, tote = 0, enden = 0, fehler = 0, geprueft = 0;
const alle = [], quelle = {}, namen = [];
for (let l = 0; l < LAEUFE; l++) {
    c.initFromYear(START);
    for (let s = 0; s < SAISONS; s++) {
        c.simulateSeasonRaces();
        const y = G().currentYear, res = G().results || [];
        // Pruefung: im Ausfallzeitraum (ab Training-Rennen bzw. naechstem Rennen bis vor der Rueckkehr) kein Start
        for (const v of (G().verletzungen || []).filter(v => v.jahr === y)) {
            const ab = (v.quelle === 'training' || v.quelle === 'qualifikation') ? v.rennenIdx : v.rennenIdx + 1;
            const bis = v.zurueck && v.zurueck.jahr === y ? v.zurueck.rennenIdx - 1 : res.length - 1;
            for (let i = ab; i <= bis; i++) { const r = res.find(x => x.raceIndex === i); geprueft++;
                if (r && (r.results || []).some(e => e.driver === v.id)) { fehler++; if (process.env.DEBUG) console.log('START', y, i, v.name, v.quelle, v.rennenIdx, JSON.stringify(v.zurueck), v.vertreter); } }
        }
        tote += (G().seasonDeaths || []).length;
        c.processSeasonEndEvents();
        enden += (G().seasonRetirements || []).filter(r => r.type !== 'dismissed').length;
        jahre++;
        c.startNewSeason();
    }
    for (const v of G().verletzungen || []) {
        alle.push(v); quelle[v.quelle] = (quelle[v.quelle] || 0) + 1;
        if (l === 0 && namen.length < 14) namen.push(`${v.jahr} ${v.name} (${v.art}, ${v.schwere}, ${v.fehlt} R.${v.karriereEnde ? ', Ende' : ''}${v.tod ? ', †' : ''}${v.vertreter ? ' → ' + v.vertreter : ''})`);
    }
}
const n = alle.length || 1;
const d1 = alle.filter(v => v.fehlt === 1).length, d23 = alle.filter(v => v.fehlt >= 2 && v.fehlt <= 3).length;
console.log(`Start ${START}, ${SAISONS} Saisons × ${LAEUFE}: Verletzungen/Krankheit ${(alle.length / jahre).toFixed(2)} je Saison `
    + `(${Object.entries(quelle).map(([k, v]) => `${k} ${(v / jahre).toFixed(2)}`).join(' · ')})`);
console.log(`  Dauer: 1 Rennen ${(100 * d1 / n).toFixed(0)} % · 2–3 ${(100 * d23 / n).toFixed(0)} % · länger ${(100 * (n - d1 - d23) / n).toFixed(0)} %`
    + ` · ohne Vertreter ${(100 * alle.filter(v => !v.vertreter).length / n).toFixed(0)} %`);
console.log(`  Karriereende durch Verletzung ${(alle.filter(v => v.karriereEnde).length / jahre).toFixed(2)} · Spaettote ${(alle.filter(v => v.tod).length / jahre).toFixed(2)}`
    + ` · alle Toten ${(tote / jahre).toFixed(2)} · alle Karriereenden ${(enden / jahre).toFixed(2)} je Saison`);
console.log(`  Prüfung: ${geprueft} Ausfall-Rennen, davon trotzdem gestartet ${fehler}`);
console.log('  Lauf 1: ' + namen.join(' · '));
