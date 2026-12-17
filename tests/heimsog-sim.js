/**
 * heimsog-sim.js — fahren Teams mit Teilsaison ihr Heimrennen so oft wie real? (17.12.2026)
 *   node tests/heimsog-sim.js [--datei=_alt.html] [--laeufe=4]
 * Je Saison 1950–1979: Konstrukteure, die nicht bei allen Rennen starteten und ein Heimrennen im Kalender hatten.
 * „daheim" = Anteil der Heimrennen mit Start, „sonst" = Anteil der uebrigen Rennen. Spiel nur Startjahr. Indy 500 zaehlt nicht.
 */
'use strict';
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const arg = (n, d) => (process.argv.find(a => a.startsWith('--' + n + '=')) || '').split('=')[1] || d;
const P = path.join(__dirname, '..', 'f1db-json-splitted') + path.sep;
const RA = require(P + 'f1db-races.json').filter(r => r.year >= 1950 && r.year < 1980 && !(r.grandPrixId === 'indianapolis' && r.year <= 1960));
const rid = Object.fromEntries(RA.map(r => [r.id, r])), real = {};
for (const e of require(P + 'f1db-races-race-results.json')) {
    const r = rid[e.raceId]; if (!r) continue;
    ((real[r.year] = real[r.year] || {})[r.circuitId + '#' + r.round] = real[r.year][r.circuitId + '#' + r.round] || new Set()).add(e.constructorId);
}
(async () => {
    const b = await chromium.launch(), p = await b.newPage();
    await p.goto('file:///' + path.join(__dirname, '..', arg('datei', 'index.html')).replace(/\\/g, '/').replace(/ /g, '%20'));
    await p.waitForTimeout(2500);
    const z = await p.evaluate(({ real, laeufe }) => {
        window.alert = () => {}; window.confirm = () => true;
        const out = {};
        const ioc = v => { const c = v ? nationCodeOf(v) : null; return c && c.length === 3 ? c : null; };
        // rennen: [{land, teams:Set}]
        const zaehl = (art, dek, rennen) => {
            const q = (out[dek] = out[dek] || {})[art] = out[dek][art] || { h: 0, hn: 0, s: 0, sn: 0 };
            for (const t of new Set(rennen.flatMap(r => [...r.teams]))) {
                const n = ioc(nationOfTeamKey(t, t, null)), da = rennen.filter(r => r.teams.has(t)).length;
                if (!n || da === rennen.length || !rennen.some(r => r.land === n)) continue;
                for (const r of rennen) { const j = r.teams.has(t) ? 1 : 0; if (r.land === n) { q.h += j; q.hn++; } else { q.s += j; q.sn++; } }
            }
        };
        for (const y of Object.keys(real).map(Number)) {
            const dek = Math.floor(y / 10) * 10;
            for (let k = 0; k < laeufe; k++) {
                initFromYear(y);
                const land = GAME_STATE.races.map(r => ioc(r.country));
                if (!k) zaehl('real', dek, GAME_STATE.races.map((r, i) => ({ land: land[i], teams: new Set((Object.entries(real[y]).find(([c]) => +c.split('#')[1] === i + 1) || [0, []])[1]) })).filter((r, i) => !istIndy500(GAME_STATE.races[i], y)));
                simulateSeasonRaces();
                const slug = id => { const t = GAME_STATE.teams.find(x => x.id === id); return t ? _teamSlug(t) : id; };
                zaehl('spiel', dek, GAME_STATE.results.map((x, i) => ({ land: land[i], teams: new Set(x.results.map(r => slug(r.team))) })).filter((r, i) => !istIndy500(GAME_STATE.races[i], y)));
            }
        }
        return out;
    }, { real: Object.fromEntries(Object.entries(real).map(([y, v]) => [y, Object.fromEntries(Object.entries(v).map(([c, s]) => [c, [...s]]))])), laeufe: +arg('laeufe', 4) });
    for (const [d, v] of Object.entries(z)) for (const [a, q] of Object.entries(v))
        console.log(`${d}er ${a.padEnd(5)} daheim ${(100 * q.h / q.hn).toFixed(0)} % (${q.hn}) · sonst ${(100 * q.s / q.sn).toFixed(0)} % (${q.sn})`);
    await b.close();
})();
