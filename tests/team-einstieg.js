// team-einstieg.js — Tyrrell steigt mitten in der Saison 1970 mit einem starken Fahrer ein (TEAM_EINSTIEG, 17.12.2026)
//
//   node tests/team-einstieg.js [Startjahre=1970,1966] [Laeufe=12] [--datei=andere.html]
//
// Je Lauf: 1970 fahren, dann bis 1973 weiter. Geprueft (Grenze 10 % der Laeufe, wegen Tod/Verletzung): nie zwei Wagen, Einstieg im
// Fenster, Fahrer stark (Pace-Rang ≤ 18 zu Saisonbeginn), Wechsel in der Chronik, 1971 noch dort. DNQ/DNS zaehlen als "ohne". Dazu zur Ansicht Teamstaerke-
// Rang und WM-Platz 1970–73. Ein alter Stand (--datei) zeigt, wie es vorher war.
'use strict';
const path = require('path'), { chromium } = require('playwright');
const arg = process.argv.slice(2).filter(a => !a.startsWith('--'));
const datei = (process.argv.find(a => a.startsWith('--datei=')) || '--datei=index.html').slice(8);
const jahre = (arg[0] || '1970,1966').split(',').map(Number), K = +(arg[1] || 12);
(async () => {
    const b = await chromium.launch(), p = await b.newPage(), fehler = [];
    p.on('pageerror', e => fehler.push('pageerror: ' + e.message));
    await p.goto('file:///' + path.join(__dirname, '..', datei).replace(/\\/g, '/').replace(/ /g, '%20'), { waitUntil: 'load' });
    await p.waitForTimeout(2500);
    for (const J of jahre) {
        let rot = 0, drin = 0, ok = 0, bleibt = 0, ko = 0; const r1 = {}, wm = {}; const starts = {};
        for (let k = 0; k < K; k++) {
            const r = await p.evaluate((J) => {
                window.alert = () => {}; window.confirm = () => true;
                initFromYear(J);
                while (GAME_STATE.currentYear < 1970) { simulateSeasonRaces(); prepareSeasonEndSnapshot(); startNewSeason(); }
                const ty = () => GAME_STATE.teams.find(t => String(t.histId || t.id).toLowerCase() === 'tyr' || /tyrrell/i.test(t.name));
                const o = { jahre: [] };
                if (!ty()) return null;
                const rang0 = GAME_STATE.drivers.filter(d => d.team && (!d.status || d.status === 'active')).map(d => d.pace).sort((a, b) => b - a);
                const pace0 = Object.fromEntries(GAME_STATE.drivers.map(d => [d.id, d.pace]));
                for (let y = 1970; y <= 1973; y++) {
                    const t = ty(); if (!t) { o.jahre.push({ y, weg: true }); if (y < 1973) { simulateSeasonRaces(); prepareSeasonEndSnapshot(); startNewSeason(); } continue; }
                    const start = GAME_STATE.drivers.filter(d => d.team === t.id).map(d => ({ id: d.id, name: d.name, ce: d.contractEnd }));
                    const carRang = GAME_STATE.teams.filter(x => x.carSpeed > t.carSpeed).length + 1;
                    simulateSeasonRaces();
                    const folge = GAME_STATE.results.map(x => x.results.filter(e => e.team === t.id).map(e => (GAME_STATE.drivers.find(d => d.id === e.driver) || {}).name || e.driver).join('+'));
                    const wer = [...new Set(GAME_STATE.results.flatMap(x => x.results.filter(e => e.team === t.id).map(e => e.driver)))];
                    const st = Object.entries(GAME_STATE.teamStandings || {}).sort((a, b) => (b[1].points || 0) - (a[1].points || 0)).map(e => e[0]);
                    o.jahre.push({ y, start, carRang, folge, wer: wer.map(id => ({ id, rang: rang0.indexOf(pace0[id]) + 1 })), wm: st.indexOf(t.id) + 1 });
                    prepareSeasonEndSnapshot();
                    if (y === 1970) o.end = GAME_STATE.drivers.filter(d => d.team === t.id).map(d => d.name);
                    startNewSeason();
                    if (y === 1970) { const h = GAME_STATE.history.find(x => x.year === 1970);
                        o.chr = (h.transfers || []).filter(x => x.toTeam === t.name || x.fromTeam === t.name).map(x => `${x.typeText}${x.midSeason ? ' R' + x.round : ''} ${x.driverName} ${x.fromTeam}→${x.toTeam}`); }
                }
                return o;
            }, J);
            if (!r) { console.log(J, 'kein Tyrrell 1970'); continue; }
            drin++;
            const a = r.jahre[0], ch = (r.chr.find(x => /neuen Rennstall/.test(x)) || '').match(/ R(\d+) /);
            const erst = a.folge.findIndex(x => x) + 1, n = ch ? +ch[1] : erst, f = a.folge.slice(n - 1);
            const leer = f.filter(x => !x).length, doppelt = f.filter(x => x.includes('+')).length;
            const held = a.folge[erst - 1], rg = a.wer[0] && a.wer[0].rang;
            starts[n] = (starts[n] || 0) + 1;
            const s71 = r.jahre[1].start || [], da = s71.some(d => d.name === held);
            if (da) bleibt++; if (leer) ko++;
            if (n >= 4 && n <= 11 && !doppelt && rg && rg <= 18 && da && erst >= n && r.chr.some(x => x.includes('R' + n + ' ' + held))) ok++;
            else { rot++; };
            console.log(`${J} ab R${n} ${held} (Pace-Rang ${rg}) | Rennen ohne ${leer}, mit zwei ${doppelt}, Fahrer ${a.wer.length} | 1971 ${s71.map(d => d.name + ' bis ' + d.ce).join(', ')} | Auto/WM `
                + r.jahre.map(x => x.weg ? x.y + ' weg' : `${x.y} ${x.carRang}./${x.wm}.`).join(' ') + `\n      ${(r.chr || []).join(' · ')}`);
        }
        if (rot > 0.1 * K) fehler.push(`${J}: ${rot} Laeufe daneben`);
        console.log(`${J}: ${ok}/${drin} in Ordnung, 1971 noch dort ${bleibt}/${drin}, mit Ausfallrennen ${ko}, Einstieg ${JSON.stringify(starts)}`);
    }
    console.log(fehler.length ? 'ROT\n' + fehler.filter(f => f.startsWith('page')).slice(0, 5).join('\n') : 'GRÜN');
    await b.close(); process.exit(fehler.length ? 1 : 0);
})();
