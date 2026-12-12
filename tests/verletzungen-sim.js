/**
 * verletzungen-sim.js — Kette Unfall → Verletzung → Tod im Spiel (v0.9.21.86) gegen real (VERLETZUNGEN_PLAN.md).
 *
 *   node tests/verletzungen-sim.js [start[,start…]] [saisons] [laeufe] [--out=datei]     Standard 1983 8 3
 *   node tests/verletzungen-sim.js 1963,1973,1983,1993,2003,2013 8 5 --out=tests/output/verletzungen-lang.txt
 *
 * Je Startjahr: Verletzungen (nach Quelle), Dauer (verpasste Rennen), Karriereenden durch Verletzung, Spaettote, alle Toten,
 * alle Karriereenden (Ruecktritt/Tod, ohne Entlassung), Folgeschaden (v0.9.21.89). Pruefung: kein Fahrer startet, solange er
 * als verletzt gefuehrt wird (DEBUG=1 listet Verstoesse). Mehrere Startjahre: am Ende Verletzungen je Saison nach Jahrzehnt
 * (Jahr der Verletzung) gegen real. --out schreibt die Ergebniszeilen zusaetzlich in eine Datei (ohne Spiel-Logs).
 * Real (Sheet + F1DB, VERLETZUNGEN_PLAN.md): Verletzungen je Saison 60er 1,0 · 70er 0,9 · 80er 1,4 · 90er 1,2 (ohne Sperren)
 * · 2000er 0,7 · 2010er 0,4 · 2020er 1,2 (mit Krankheit); Dauer etwa die Haelfte 1 Rennen, die meisten uebrigen 2–3.
 */
'use strict';
process.env.SIMCORE_FROM_INDEX = '1';
const fs = require('fs');
const { getContext } = require('./sim-core');
const args = process.argv.slice(2).filter(a => !a.startsWith('--'));
const OUT = (process.argv.find(a => a.startsWith('--out=')) || '').slice(6);
const STARTS = (args[0] || '1983').split(',').map(Number).filter(Boolean);
const SAISONS = parseInt(args[1]) || 8, LAEUFE = parseInt(args[2]) || 3;
const REAL = { 1960: 1.0, 1970: 0.9, 1980: 1.4, 1990: 1.2, 2000: 0.7, 2010: 0.4, 2020: 1.2 };
const c = getContext(), G = () => c.GAME_STATE;
const zeilen = [];
const aus = t => { console.log(t); zeilen.push(t); };
const dekade = {};   // Jahrzehnt → [Verletzungen, Saisons]

for (const START of STARTS) {
    let jahre = 0, tote = 0, enden = 0, fehler = 0, geprueft = 0;
    const alle = [], quelle = {}, namen = [];
    for (let l = 0; l < LAEUFE; l++) {
        c.initFromYear(START);
        for (let s = 0; s < SAISONS; s++) {
            c.simulateSeasonRaces();
            const y = G().currentYear, res = G().results || [];
            const dk = Math.floor(y / 10) * 10;
            (dekade[dk] = dekade[dk] || [0, 0])[1]++;
            // Pruefung: im Ausfallzeitraum (ab Training-/Quali-Rennen bzw. naechstem Rennen bis vor der Rueckkehr) kein Start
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
            dekade[Math.floor(v.jahr / 10) * 10][0]++;
            if (l === 0 && namen.length < 14) namen.push(`${v.jahr} ${v.name} (${v.art}, ${v.schwere}, ${v.fehlt} R.${v.karriereEnde ? ', Ende' : ''}${v.tod ? ', †' : ''}${v.vertreter ? ' → ' + v.vertreter : ''})`);
        }
    }
    const n = alle.length || 1;
    const d1 = alle.filter(v => v.fehlt === 1).length, d23 = alle.filter(v => v.fehlt >= 2 && v.fehlt <= 3).length;
    aus(`Start ${START}, ${SAISONS} Saisons × ${LAEUFE}: Verletzungen/Krankheit ${(alle.length / jahre).toFixed(2)} je Saison `
        + `(${Object.entries(quelle).map(([k, v]) => `${k} ${(v / jahre).toFixed(2)}`).join(' · ')})`);
    aus(`  Dauer: 1 Rennen ${(100 * d1 / n).toFixed(0)} % · 2–3 ${(100 * d23 / n).toFixed(0)} % · länger ${(100 * (n - d1 - d23) / n).toFixed(0)} %`
        + ` · ohne Vertreter ${(100 * alle.filter(v => !v.vertreter).length / n).toFixed(0)} %`);
    aus(`  Karriereende durch Verletzung ${(alle.filter(v => v.karriereEnde).length / jahre).toFixed(2)} · Spaettote ${(alle.filter(v => v.tod).length / jahre).toFixed(2)}`
        + ` · alle Toten ${(tote / jahre).toFixed(2)} · alle Karriereenden ${(enden / jahre).toFixed(2)} je Saison`);
    const zur = alle.filter(v => v.zurueck), fsa = zur.filter(v => v.folgeschaden);
    const fsg = g => fsa.filter(v => v.folgeschaden.grad === g).length;
    aus(`  Folgeschaden (bei Rückkehr): ${(100 * fsa.length / (zur.length || 1)).toFixed(0)} % von ${zur.length} Rückkehrern`
        + ` · leicht ${fsg('leicht')} · deutlich ${fsg('deutlich')} · schwer ${fsg('schwer')}`
        + ` · Ø −${(fsa.reduce((s, v) => s + v.folgeschaden.pace, 0) / (fsa.length || 1)).toFixed(1)} Pace`);
    aus(`  Prüfung: ${geprueft} Ausfall-Rennen, davon trotzdem gestartet ${fehler}`);
    aus('  Lauf 1: ' + namen.join(' · '));
    if (OUT) fs.writeFileSync(OUT, zeilen.join('\n') + '\n');   // Zwischenstand nach jedem Startjahr
}
if (STARTS.length > 1) {
    aus('Verletzungen je Saison nach Jahrzehnt (Spiel / real, Saisons):');
    for (const [k, [v, s]] of Object.entries(dekade).sort())
        aus(`  ${k}er  ${(v / s).toFixed(2)} / ${REAL[k] != null ? REAL[k].toFixed(1) : '–'}  (${s} Saisons)`);
}
if (OUT) fs.writeFileSync(OUT, zeilen.join('\n') + '\n');
