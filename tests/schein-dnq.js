// schein-dnq.js — DNQ je Rennen gegen F1DB: wo real alle Melder starteten, darf im Spiel niemand scheitern (17.12.2026)
//
//   node tests/schein-dnq.js [von=1950] [bis=1995] [Laeufe=4] [--datei=andere.html]   (Browser, ~1 Min. je 40 Saisons x Laeufe)
//
// 1. Rennen ohne reales DNQ/DNPQ: DNQ im Spiel (Grenze: keins mit 1 oder mehr im Mittel). Dazu Starter real gegen Spiel.
// 2. Rennen mit realem DNQ: Mittel real gegen Spiel (Anzeige) — der Deckel darf sie nicht austrocknen.
// 3. Boykotte (BOYKOTTE): wer faehrt, wie oft je Team; Hinweis am Ergebnis, nach dem Saisonwechsel im Archiv.
'use strict';
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const arg = process.argv.slice(2).filter(a => !a.startsWith('--')).map(Number);
const datei = (process.argv.find(a => a.startsWith('--datei=')) || '--datei=index.html').slice(8);
const von = arg[0] || 1950, bis = arg[1] || 1995, K = arg[2] || 4;
const lies = f => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'f1db-json-splitted', f), 'utf8'));
const renn = Object.fromEntries(lies('f1db-races.json').map(r => [r.id, r])), real = {};
for (const x of lies('f1db-races-race-results.json')) {
    const r = renn[x.raceId]; if (['DNP', 'EX'].includes(x.positionText)) continue;
    const o = real[r.year + '|' + r.round] = real[r.year + '|' + r.round] || { gp: r.grandPrixId, s: new Set(), q: new Set() };
    if (/^DN(Q|PQ)$/.test(x.positionText)) o.q.add(x.driverId); else if (x.positionText !== 'DNS') o.s.add(x.driverId);
}
(async () => {
    const b = await chromium.launch(), p = await b.newPage(), fehler = [], L = [], boy = {};
    p.on('pageerror', e => fehler.push('pageerror: ' + e.message));
    await p.goto('file:///' + path.join(__dirname, '..', datei).replace(/\\/g, '/').replace(/ /g, '%20'), { waitUntil: 'load' });
    await p.waitForTimeout(2500);
    for (let y = von; y <= bis; y++) {
        const r = await p.evaluate(({ y, K }) => {
            window.alert = () => {}; window.confirm = () => true;
            const a = [], boy = [];
            for (let k = 0; k < K; k++) {
                initFromYear(y); simulateSeasonRaces();
                GAME_STATE.results.forEach((x, i) => {
                    const o = a[i] = a[i] || { st: 0, q: 0 };
                    o.st += x.results.filter(e => !e.dnpq).length / K;
                    o.q += new Set([...(x.dnq || []), ...(x.dnpq || []), ...x.results.filter(e => e.dnpq).map(e => e.driver)]).size / K;
                    if (x.absage) { const n = Object.fromEntries(GAME_STATE.teams.map(t => [t.id, t.name]));
                        boy.push({ i, da: [...new Set(x.results.map(e => n[e.team] || e.team))], weg: x.absage.teams, grund: x.absage.grund, st: x.results.length, q: (x.dnq || []).length }); }
                });
                if (boy.length && k === 0) { const j = boy[0].i; prepareSeasonEndSnapshot(); startNewSeason();
                    const h = GAME_STATE.history.find(h => h.year === y); boy[0].archiv = !!((h.results || []).find(z => z.ri === j) || {}).absage; }
            }
            return { a, boy };
        }, { y, K });
        r.a.forEach((o, i) => { const e = real[y + '|' + (i + 1)]; if (e && e.gp !== 'indianapolis') L.push({ y, r: i + 1, gp: e.gp, rs: e.s.size, rq: e.q.size, st: o.st, q: o.q }); });
        if (r.boy.length) boy[y] = r.boy;
    }
    const m = (a, f) => (a.reduce((s, x) => s + f(x), 0) / Math.max(1, a.length)).toFixed(2);
    const o = L.filter(x => !x.rq), q = L.filter(x => x.rq), schlecht = o.filter(x => x.q >= 1);
    console.log(`Rennen ohne reales DNQ ${o.length}: DNQ im Spiel ${m(o, x => x.q)} je Rennen, ${schlecht.length} Rennen mit >= 1, ${o.filter(x => x.q >= 3).length} mit >= 3 · Starter real ${m(o, x => x.rs)} Spiel ${m(o, x => x.st)}`);
    console.log(`Rennen mit realem DNQ ${q.length}: real ${m(q, x => x.rq)} Spiel ${m(q, x => x.q)} · Starter real ${m(q, x => x.rs)} Spiel ${m(q, x => x.st)}`);
    for (const d of [1950, 1960, 1970, 1980, 1990]) { const z = q.filter(x => x.y >= d && x.y < d + 10); if (z.length) console.log(`   ${d}er mit DNQ: real ${m(z, x => x.rq)} Spiel ${m(z, x => x.q)}`); }
    L.sort((a, b) => (b.q - b.rq) - (a.q - a.rq)).slice(0, 6).forEach(x => console.log(`   ${x.y} R${x.r} ${x.gp}: real ${x.rs}+${x.rq}, Spiel ${x.st.toFixed(1)}+${x.q.toFixed(1)}`));
    L.sort((a, b) => (a.st - a.rs) - (b.st - b.rs)).slice(0, 4).forEach(x => console.log(`   wenig Starter: ${x.y} R${x.r} ${x.gp}: real ${x.rs}, Spiel ${x.st.toFixed(1)}`));
    if (schlecht.length) fehler.push('Schein-DNQ');
    for (const y in boy) {
        const z = {}; boy[y].forEach(x => x.da.forEach(t => z[t] = (z[t] || 0) + 1));
        console.log(`${y} ${boy[y][0].grund}: ${boy[y].length} Laeufe, Starter ${boy[y].map(x => x.st).join(',')} DNQ ${boy[y].map(x => x.q).join(',')} Archiv ${boy[y][0].archiv}\n   gefahren: ` + Object.entries(z).sort((a, b) => b[1] - a[1]).map(e => e.join(' ')).join(' · ')
            + `\n   z. B. weg: ${boy[y][0].weg.join(', ')}`);
        if (boy[y].some(x => x.archiv === false)) fehler.push('Archiv ohne Hinweis');
    }
    console.log(fehler.length ? 'ROT\n' + fehler.slice(0, 5).join('\n') : 'GRÜN');
    await b.close(); process.exit(fehler.length ? 1 : 0);
})();
