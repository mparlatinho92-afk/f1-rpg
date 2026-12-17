// wm-gleichstand.js — Wächter: EINE WM-Rangfolge für alle Plätze und alle Ansichten (wmRangfolge).
//
// ANLASS (Nutzer 17.12.2026): 1975 punktgleich van Rouven / Stewart, kein klarer Weltmeister. Der WM-Stand löste
// Gleichstände auf, der Titel war Zufall der Tabellenreihenfolge.
// PRÜFT (1) gestellte Gleichstände je Stufe. Mit Punkten: Siege, n-te Plätze, Duell Rennen, Duell Quali, Dreierkreis.
//       Punktelos: Ziel → gestartet → DNS → DNQ → DNPQ, Durchschnittsplatz, erste Meldung, Duell.
//       Jeweils //       Reihenfolge der Tabelle egal; (2) alte Archivsaison ohne `rang`: gespeicherter Weltmeister oben;
//       (3) echte Saisons mit erzwungenem Titel-Gleichstand: Übersicht, WM-Stand, Steckbrief, Saisonende-Fenster,
//       Titelmeldung und Archiv nennen denselben; Rang vor und nach dem Archivieren gleich.
//       Dazu Häufigkeit: wie viele Gleichstand-Paare je Saison, welcher Anteil ohne Punkte.
// AUFRUF node tests/wm-gleichstand.js [Jahre, Standard 1955,1975,1989,2012]
'use strict';
const { chromium } = require('playwright'); const path = require('path'); const { pathToFileURL } = require('url');
const JAHRE = (process.argv[2] || '1955,1975,1989,2012').split(',').map(Number);
let fehl = 0; const ok = (b, t) => { console.log((b ? 'OK   ' : 'FEHL ') + t); if (!b) fehl++; };
(async () => {
    const b = await chromium.launch(), p = await b.newPage(), err = [];
    p.on('pageerror', e => err.push(e.message));
    await p.goto(pathToFileURL(path.join(__dirname, '..', 'index.html')).href, { waitUntil: 'load' });
    await p.waitForTimeout(2500);
    const g = await p.evaluate(() => {
        const merk = [GAME_STATE.driverStandings, GAME_STATE.teamStandings, GAME_STATE.results, GAME_STATE.qualifyingResults];
        // rennen: je Rennen Liste [id, Platz | 'x' = Ausfall]; quali: je Rennen IDs in Reihenfolge
        const lauf = (pkt, rennen, quali = [], weg = []) => {
            const out = [];
            for (const ids of [Object.keys(pkt), Object.keys(pkt).reverse()]) {
                GAME_STATE.driverStandings = Object.fromEntries(ids.map(i => [i, { name: i, points: pkt[i] }]));
                GAME_STATE.results = rennen.map((r, ri) => ({ raceIndex: ri, ...(weg[ri] || {}), results: r.map(([d, pl]) => ({ driver: d, team: 't' + d, position: pl === 'x' ? 20 : pl, dnf: pl === 'x' })) }));
                GAME_STATE.qualifyingResults = quali.map((q, ri) => ({ raceIndex: ri, results: q.map((d, i) => ({ driver: d, position: i + 1 })) }));
                const r = wmRangfolge(GAME_STATE.driverStandings).map(x => x.id);
                out.push(r.join('') + '|' + wmGleichstandGrund(r[0], r[1]));
            }
            return out;
        };
        const R = {
            siege: lauf({ A: 9, B: 9 }, [[['B', 1], ['A', 2]], [['A', 2], ['B', 9]]]),
            vierte: lauf({ A: 3, B: 3 }, [[['A', 5], ['B', 4]], [['B', 9], ['A', 6]]]),
            duell: lauf({ A: 4, B: 4 }, [[['B', 7], ['A', 8]], [['B', 8]], [['A', 7], ['B', 'x']], [['B', 9], ['A', 'x']], [['A', 9]], [['A', 'x'], ['B', 10]], [['A', 10]]]),
            quali: lauf({ A: 2, B: 2, D: 5 }, [[['D', 1]]], [['B', 'A'], ['B', 'A'], ['A', 'B']]),
            kreis: lauf({ 1: 2, A: 2, B: 2, C: 2, D: 5 }, [[['D', 1]], [], []], [['A', 'B', 1], ['B', 'C', 1], ['C', 'A', 1]].map(x => x.map(String))),
            stufen: lauf({ A: 0, B: 0, C: 0, D: 0, E: 0 }, [[], [['D', 'x']], [['E', 20]]], [], [{ dnpq: ['A', 'E'], dnq: ['B'], dns: ['C'] }, { dnq: ['E'] }]),
            schnitt: lauf({ A: 0, B: 0 }, [[['A', 8], ['B', 11]], [['A', 12]], [['A', 14]], [['B', 'x']]]),
            meldung: lauf({ A: 0, B: 0 }, [[], [['A', 10]], [['B', 10]]], [], [{ dnq: ['B'] }]),
            meldungDuell: lauf({ A: 0, B: 0 }, [[['A', 12], ['B', 11]], [['A', 11], ['B', 12]], [['B', 10], ['A', 'x']], [['A', 10]]])
        };
        [GAME_STATE.driverStandings, GAME_STATE.teamStandings, GAME_STATE.results, GAME_STATE.qualifyingResults] = merk;
        const alt = { x: { name: 'X', points: 40, wins: 5 }, y: { name: 'Y', points: 40, wins: 2 }, z: { name: 'Z', points: 41 - 2, wins: 9 } };
        R.archivOhneTitel = wmRangfolge(alt).map(s => s.id).join('');
        R.archivTitelY = wmRangfolge(alt, { championId: 'y' }).map(s => s.id).join('');
        R.archivRang = wmRangfolge({ x: { ...alt.x, rang: 2 }, y: { ...alt.y, rang: 1 } }).map(s => s.id).join('');
        return R;
    });
    const soll = { siege: 'BA', vierte: 'BA', duell: 'BA', quali: 'DBA', kreis: 'DABC1', stufen: 'EDCBA', schnitt: 'BA', meldung: 'BA', meldungDuell: 'BA' };
    for (const [k, v] of Object.entries(soll)) ok(g[k].every(x => x.split('|')[0] === v), `${k}: ${g[k].join('  /  ')} (Soll ${v})`);
    ok(g.archivOhneTitel === 'xyz', 'Archiv ohne Titelangabe: mehr Siege vorn ' + g.archivOhneTitel);
    ok(g.archivTitelY === 'yxz', 'Archiv: gespeicherter Weltmeister oben ' + g.archivTitelY);
    ok(g.archivRang === 'yx', 'Archiv: gespeicherter Endrang gilt ' + g.archivRang);

    for (const jahr of JAHRE) {
        const r = await p.evaluate(async J => {
            window.alert = () => {}; window.confirm = () => true;
            initFromYear(J);
            while (GAME_STATE.currentRace < GAME_STATE.races.length - 1) { const v = GAME_STATE.currentRace; simulateSeasonRaces(1); if (GAME_STATE.currentRace === v) break; if (GAME_STATE.currentRace >= GAME_STATE.races.length) break; }
            // Titel-Gleichstand erzwingen: Zweiter bekommt die Punkte des Ersten
            const vor = wmRangfolge(GAME_STATE.driverStandings);
            GAME_STATE.driverStandings[vor[1].id].points = vor[0].points;
            delete GAME_STATE._titleClinch; checkTitleClinch();
            const rang = wmRangfolge(GAME_STATE.driverStandings), team = wmRangfolge(GAME_STATE.teamStandings, { team: true });
            const st = Object.values(GAME_STATE.driverStandings), n = {};
            st.forEach(s => { n[s.points] = (n[s.points] || 0) + 1; });
            const paare = Object.entries(n).reduce((x, [pk, k]) => x + (pk !== '0' ? k * (k - 1) / 2 : 0), 0);
            const erster = html => { const d = document.createElement('div'); d.innerHTML = html; return d; };
            const out = { komplett: GAME_STATE.currentRace === GAME_STATE.races.length, wm: rang[0].name, zweiter: rang[1].name, gleich: rang[0].points === rang[1].points,
                grund: wmTitelGrund(), clinch: GAME_STATE._titleClinch && GAME_STATE._titleClinch.name, clinchText: titleClinchLine(GAME_STATE._titleClinch),
                punktlos: n[0] || 0, paare };
            out.tabelle = [...erster(renderDriverStandings()).querySelectorAll('tbody tr')].slice(0, 2).map(t => t.textContent.replace(/\s+/g, ' ').slice(0, 60));
            out.matrix = [...erster(renderResultsMatrix()).querySelectorAll('tbody tr')][0]?.textContent.replace(/\s+/g, ' ').slice(0, 50) || '';
            out.uebersicht = erster(renderOverview()).textContent.includes(rang[0].name);
            await showSeasonEndModal(); await new Promise(r => setTimeout(r, 400));
            const ende = document.getElementById('seasonEndModal').textContent.replace(/\s+/g, ' ');
            out.fenster = (ende.match(/Fahrer-Weltmeister (.{0,60})/) || [])[1];
            const vorher = wmRangfolge(GAME_STATE.driverStandings).map(s => s.id);
            document.getElementById('seasonEndModal').style.display = 'none';
            startNewSeason(); await new Promise(r => setTimeout(r, 800));
            const h = GAME_STATE.history.find(x => x.year === J);
            const nachher = wmRangfolge(h.driverStandings, wmOptVon(h)).map(s => s.id);
            out.archiv = h.champion; out.teamArchiv = h.teamChampion === wmRangfolge(h.teamStandings, wmOptVon(h, true))[0].name; out.team = [team[0].name, h.teamChampion];
            out.rangGleich = JSON.stringify(vorher.filter(i => h.driverStandings[i])) === JSON.stringify(nachher);
            out.zeilen = nachher.length;
            return out;
        }, jahr);
        ok(r.komplett && r.gleich, `${jahr}: Saison komplett, Titel-Gleichstand erzwungen (${r.wm} = ${r.zweiter})`);
        ok(r.grund && r.clinch === r.wm, `${jahr}: Titelmeldung ${r.clinch} — ${r.clinchText}`);
        ok(r.tabelle[0].includes(r.wm) && r.uebersicht && r.matrix.includes(r.wm.split(' ').pop()), `${jahr}: WM-Stand, Matrix, Übersicht (${r.tabelle[0]} · ${r.matrix})`);
        ok((r.fenster || '').includes(r.wm), `${jahr}: Saisonende-Fenster (${r.fenster})`);
        ok(r.archiv === r.wm && r.teamArchiv, `${jahr}: Archiv ${r.archiv}, Team ${r.team.join(' = ')}`);
        ok(r.rangGleich, `${jahr}: alle ${r.zeilen} Plätze nach dem Archivieren unverändert`);
        console.log(`     ${jahr}: punktgleiche Paare mit Punkten ${r.paare}, Fahrer ohne Punkte ${r.punktlos}`);
    }
    ok(!err.length, 'kein pageerror ' + err.slice(0, 3).join(' | '));
    await b.close(); console.log(fehl ? fehl + ' FEHLER' : 'GRÜN'); process.exit(fehl ? 1 : 0);
})();
