// dsq-bewertung.js — Wächter: eine Disqualifikation kostet Punkte und Platz, aber nicht die Bewertung (17.12.2026).
// Je Jahr eine Saison, dann wird im letzten Rennen mit Teamkollegen-Paar der Sieger nachträglich disqualifiziert.
// PRÜFT  Saison-Score und Platz-Anteil wie ohne DSQ; Teamduell: rW/rL offiziell verloren, Bewertung (dsqPlus) gewonnen.
// AUFRUF node tests/dsq-bewertung.js [Jahre, Standard 1975,1995,2015]
'use strict';
const { chromium } = require('playwright'); const path = require('path'); const { pathToFileURL } = require('url');
const JAHRE = (process.argv[2] || '1975,1995,2015').split(',').map(Number);
let fehl = 0; const ok = (b, t) => { console.log((b ? 'OK   ' : 'FEHL ') + t); if (!b) fehl++; };
(async () => {
    const b = await chromium.launch(), p = await b.newPage(), err = [];
    p.on('pageerror', e => err.push(e.message));
    await p.goto(pathToFileURL(path.join(__dirname, '..', 'index.html')).href, { waitUntil: 'load' });
    await p.waitForTimeout(2500);
    for (const jahr of JAHRE) {
        const r = await p.evaluate(J => {
            window.alert = () => {};
            initFromYear(J); simulateSeasonRaces();
            const D = id => GAME_STATE.drivers.find(d => d.id === id);
            let rr, a, k;
            for (const x of [...GAME_STATE.results].reverse()) {
                if (x.results.some(e => e.dsq)) continue;
                a = x.results.find(e => !e.dnf && e.position <= 3 && D(e.driver) && D(e.driver).team === e.team && x.results.filter(q => q.team === e.team).length === 2
                    && x.results.some(q => q.team === e.team && q !== e && !q.dnf && q.position > e.position && D(q.driver)));
                if (a) { rr = x; k = x.results.find(q => q.team === a.team && q !== a); break; }
            }
            if (!rr) return null;
            const id = a.driver, rel = () => leistungRelativZumAuto(id), sc = () => _computeDriverSeasonScore(id).seasonScore;
            const vor = { s: sc(), t: rel().tats, fl: a.fastestLap }, alt = JSON.parse(JSON.stringify(rr.results));
            const fahrPos = a.position;
            rr.results.filter(e => !e.dnf && e.position > fahrPos).forEach(e => e.position--);
            a.position = rr.results.filter(e => !e.dnf).length; a.dnf = true; a.dsq = true; a.dsqFahrPos = fahrPos;
            const nach = { s: sc(), t: rel().tats };
            a.dsq = false; const alsAusfall = { s: sc(), t: rel().tats }; a.dsq = true;
            const h = [D(id), D(k.driver)]; h.forEach(d => { _ensureH2H(d); Object.assign(d.h2hSeason, { rW: 0, rL: 0, qW: 0, qL: 0, dsqPlus: 0 }); });
            trackTeammateDuels(rr);
            const H = h.map(d => [d.h2hSeason.rW, d.h2hSeason.rL, d.h2hSeason.dsqPlus]);
            rr.results = alt;
            return { name: D(id).name, fahrPos, vor, nach, alsAusfall, H };
        }, jahr);
        if (!r) { console.log(`     ${jahr}: kein passendes Rennen`); continue; }
        const f = x => x.toFixed(4);
        ok(Math.abs(r.vor.s - r.nach.s) < (r.vor.fl ? 0.02 : 1e-9), `${jahr} ${r.name} P${r.fahrPos} → DSQ: Saison-Score ${f(r.vor.s)} → ${f(r.nach.s)} (als Ausfall ${f(r.alsAusfall.s)})`);
        ok(Math.abs(r.vor.t - r.nach.t) < 1e-9, `${jahr} Platz-Anteil ${f(r.vor.t)} → ${f(r.nach.t)} (als Ausfall ${f(r.alsAusfall.t)})`);
        ok(JSON.stringify(r.H) === '[[0,1,1],[1,0,-1]]', `${jahr} Teamduell [rW,rL,dsqPlus] Fahrer/Kollege ${JSON.stringify(r.H)}`);
    }
    ok(!err.length, 'kein pageerror ' + err.slice(0, 2).join(' | '));
    await b.close(); console.log(fehl ? fehl + ' FEHLER' : 'GRÜN'); process.exit(fehl ? 1 : 0);
})();
