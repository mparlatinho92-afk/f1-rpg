/**
 * privatier-heimat-sim.js — Gegenstueck zu privatier-heimat.js (Stufen 5 bis 7) im Spiel. (17.12.2026)
 *   node tests/privatier-heimat-sim.js [--laeufe=3] [--datei=andere.html] [--von=1950] [--bis=1980] [--schritt=10] [--echt=100]
 * „Teilzeit" = Stufe 6 des F1DB-Skripts (hoechstens die Haelfte der Rennen). Dazu Melder je Rennen und Streuung ueber die Saison.
 * Privatiers (isPrivateer bei Saisonbeginn) ohne volle Saison: Antritt (Ergebnis, DNQ, DNPQ, DNS wie F1DB) daheim, im Land der Marke, sonst.
 * „start" = Startjahr, „folge" = die drei Saisons danach. Startjahre tragen reale Startzahlen, Folgesaisons nicht.
 */
'use strict';
const path = require('path'), { chromium } = require('playwright');
const arg = (n, d) => (process.argv.find(a => a.startsWith('--' + n + '=')) || '').split('=')[1] || d;
(async () => {
    const b = await chromium.launch(), p = await b.newPage();
    await p.goto('file:///' + path.join(__dirname, '..', arg('datei', 'index.html')).replace(/\\/g, '/').replace(/ /g, '%20'));
    await p.waitForTimeout(2500);
    const z = await p.evaluate(({ laeufe, von, bis, schritt, echt }) => {
        window.alert = () => {}; window.confirm = () => true;
        const ioc = v => { const c = v ? (/^[A-Z]{3}$/.test(v) ? v : convertEmojiToIOC(v)) : null; return c && c.length === 3 ? c : null; };
        const out = {};
        for (let y0 = von; y0 < bis; y0 += 2) for (let k = 0; k < laeufe; k++) {
            initFromYear(y0); if (echt < 100) GAME_STATE.simRules = { ...(GAME_STATE.simRules || {}), realPreference: echt };
            for (let j = 0; j < 4; j++) {
                const y = y0 + j; if (j) startNewSeason();
                if (y >= bis) break;
                const land = GAME_STATE.races.map(r => ioc(r.country));
                const P = GAME_STATE.drivers.filter(d => d.isPrivateer && d.team).map(d => ({ id: d.id, n: ioc(d.nation), m: _teamIoc(GAME_STATE.teams.find(t => t.id === d.team) || {}) }));
                simulateSeasonRaces();
                const rs = GAME_STATE.results.map((x, i) => ({ l: land[i], indy: istIndy500(GAME_STATE.races[i], y), f: new Set([...x.results, ...(x.dnq || []), ...(x.dnpq || []), ...(x.dns || [])].map(r => typeof r === 'string' ? r : r.driver || r.id)) })).filter(r => !r.indy);
                const q = out[(j ? 'folge ' : 'start ') + Math.floor(y / schritt) * schritt] = out[(j ? 'folge ' : 'start ') + Math.floor(y / schritt) * schritt] || { Fahrer: [0, 0], Marke: [0, 0], sonst: [0, 0], n: 0, th: [0, 0], ts: [0, 0], m: [0, 0], sd: [0, 0], st: 0, e: [0, 0, 0] };
                for (const d of P) {
                    const da = rs.filter(r => r.f.has(d.id)).length; if (!da || da === rs.length) continue; q.n++;
                    for (const r of rs) { const a = q[r.l === d.n ? 'Fahrer' : r.l === d.m ? 'Marke' : 'sonst']; a[0] += +r.f.has(d.id); a[1]++; }
                }
                const D = Object.fromEntries([...GAME_STATE.drivers, ...(GAME_STATE.reservePool || [])].map(d => [d.id, ioc(d.nation)]));
                for (const id of new Set(rs.flatMap(r => [...r.f]))) {
                    if (rs.filter(r => r.f.has(id)).length > rs.length / 2 || !rs.some(r => r.l === D[id])) continue;
                    const erst = rs.findIndex(r => r.f.has(id));
                    if (erst > 0) { q.e[0] += +(rs[erst].l === D[id]); q.e[1]++; q.e[2] += rs.filter(r => r.l === D[id]).length / rs.length; }
                    for (const r of rs) { const a = r.l === D[id] ? q.th : q.ts; a[0] += +r.f.has(id); a[1]++; }
                }
                const g = rs.map(r => r.f.size), mi = g.reduce((a, b) => a + b, 0) / g.length;
                q.m[0] += mi; q.m[1]++; q.sd[0] += Math.sqrt(g.reduce((a, b) => a + (b - mi) ** 2, 0) / g.length); q.sd[1]++;
                q.st += GAME_STATE.results.reduce((a, x) => a + x.results.length, 0) / GAME_STATE.results.length;
                processSeasonEndEvents();
            }
        }
        return out;
    }, { laeufe: +arg('laeufe', 3), von: +arg('von', 1950), bis: +arg('bis', 1980), schritt: +arg('schritt', 10), echt: +arg('echt', 100) });
    for (const [k, q] of Object.entries(z).sort()) console.log(`${k}: ` + ['Fahrer', 'Marke', 'sonst'].map(a => `${a} ${(100 * q[a][0] / q[a][1]).toFixed(0)} % (${q[a].join('/')})`).join(' · ') + ` · Privatiers ${q.n}\n      Teilzeit: daheim ${(100 * q.th[0] / q.th[1]).toFixed(0)} % (${q.th.join('/')}) · sonst ${(100 * q.ts[0] / q.ts[1]).toFixed(0)} % · Odds ${(q.th[0] / (q.th[1] - q.th[0]) / (q.ts[0] / (q.ts[1] - q.ts[0]))).toFixed(1)} · Einstieg daheim ${(100 * q.e[0] / q.e[1]).toFixed(0)} % (${q.e[0]}/${q.e[1]}, Zufall ${(100 * q.e[2] / q.e[1]).toFixed(0)} %) · Melder ${(q.m[0] / q.m[1]).toFixed(1)}, Streuung ${(q.sd[0] / q.sd[1]).toFixed(2)} · Starter ${(q.st / q.m[1]).toFixed(1)}`);
    await b.close();
})();
