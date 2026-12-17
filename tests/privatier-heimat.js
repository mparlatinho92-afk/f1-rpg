/**
 * privatier-heimat.js — fahren Privatrennstaelle eher in ihrer Heimat, unabhaengig vom Land der Automarke? Nur F1DB. (17.12.2026)
 *   node tests/privatier-heimat.js [--bis=1980] [--schritt=10]
 * Privatier = Melder, der in der Saison nicht der haeufigste Melder seiner Marke ist ODER aus einem anderen Land als die Marke kommt.
 * Nur Melder, die nicht alle Rennen fuhren. Jede Stufe zaehlt ein Rennen nur einmal; Indy 500 (1950-60) zaehlt nicht.
 */
'use strict';
const arg = (n, d) => +((process.argv.find(a => a.startsWith('--' + n + '=')) || '').split('=')[1] || d), BIS = arg('bis', 1980), SCHRITT = arg('schritt', 10);
const P = require('path').join(__dirname, '..', 'f1db-json-splitted') + require('path').sep, J = n => require(P + 'f1db-' + n + '.json');
const id = (n, f) => Object.fromEntries(J(n).map(x => [x.id, x[f]]));
const C = id('circuits', 'countryId'), KL = id('constructors', 'countryId'), FN = id('drivers', 'nationalityCountryId');
const EL = Object.fromEntries(J('seasons-entrants').map(e => [e.year + '|' + e.entrantId, e.countryId]));
const rennen = {}; for (const r of J('races')) if (r.year < BIS && !(r.grandPrixId === 'indianapolis' && r.year <= 1960)) (rennen[r.year] = rennen[r.year] || {})[r.round] = C[r.circuitId];
const M = {}, F = {};
for (const e of J('seasons-entrants-drivers')) {
    if (e.year >= BIS || e.testDriver) continue;
    const rs = (e.rounds || []).filter(n => rennen[e.year][n]); if (!rs.length) continue;
    const m = M[e.year + '|' + e.entrantId] = M[e.year + '|' + e.entrantId] || { y: e.year, land: EL[e.year + '|' + e.entrantId], r: new Set(), k: {}, f: {} };
    for (const n of rs) m.r.add(n);
    m.k[e.constructorId] = (m.k[e.constructorId] || 0) + rs.length;
    const f = m.f[e.driverId] = m.f[e.driverId] || new Set(); rs.forEach(n => f.add(n));
}
const top = {}; for (const [k, m] of Object.entries(M)) for (const [c, n] of Object.entries(m.k)) { const q = m.y + '|' + c; if (!top[q] || n > top[q].n) top[q] = { n, k }; }
const A = {}, plus = (s, y, art, ja) => { const p = Math.floor(y / SCHRITT) * SCHRITT, q = ((A[s] = A[s] || {})[p] = A[s][p] || {}); const z = q[art] = q[art] || [0, 0]; z[0] += +ja; z[1]++; };
for (const [k, m] of Object.entries(M)) {
    const marke = Object.entries(m.k).sort((a, b) => b[1] - a[1])[0][0], ml = KL[marke], alle = Object.keys(rennen[m.y]).map(Number);
    if (top[m.y + '|' + marke].k === k && ml === m.land) continue;
    if (m.r.size === alle.length) continue;
    for (const n of alle) {
        const l = rennen[m.y][n], ja = m.r.has(n);
        plus('1 Alle Privatiers', m.y, l === m.land ? 'Rennstall' : l === ml ? 'Marke' : 'sonst', ja);
        if (ml !== m.land) plus('2 Rennstall und Marke aus verschiedenen Laendern', m.y, l === m.land ? 'Rennstall' : l === ml ? 'Marke' : 'sonst', ja);
        for (const [d, f] of Object.entries(m.f)) {
            const fl = FN[d];
            plus('5 Nur nach Fahrerland (Vergleich mit dem Spiel, Fahrer ohne volle Saison)', m.y, l === fl ? 'Fahrer' : l === ml ? 'Marke' : 'sonst', f.has(n));
            if (fl === m.land) plus('3a Fahrer = Landsmann des Rennstalls', m.y, l === fl ? 'Rennstall' : 'sonst', f.has(n));
            else plus('3b Fahrer aus anderem Land als der Rennstall', m.y, l === m.land ? 'Rennstall' : l === fl ? 'Fahrer' : 'sonst', f.has(n));
        }
    }
    const fs = Object.entries(m.f); plus('4 Anteil Fahrer-Meldungen mit Landsmann (ja/alle)', m.y, 'Landsmann', false); const z = A['4 Anteil Fahrer-Meldungen mit Landsmann (ja/alle)'][Math.floor(m.y / SCHRITT) * SCHRITT].Landsmann; z[1]--; for (const [d] of fs) { z[0] += +(FN[d] === m.land); z[1]++; }
}
// Stufe 6: alle Teilzeitfahrer (hoechstens die Haelfte der Rennen, Heimrennen im Kalender), auch Werksteams
const rid = {}, J6 = {}, E7 = {}; for (const r of J('races')) if (rennen[r.year] && rennen[r.year][r.round]) (J6[r.year] = J6[r.year] || []).push(rid[r.id] = { l: C[r.circuitId], n: r.round, f: new Set() });
for (const rs of Object.values(J6)) rs.sort((a, b) => a.n - b.n);
for (const e of J('races-race-results')) if (rid[e.raceId]) rid[e.raceId].f.add(e.driverId);
for (const [y, rs] of Object.entries(J6)) for (const d of new Set(rs.flatMap(r => [...r.f]))) {
    if (rs.filter(r => r.f.has(d)).length > rs.length / 2 || !rs.some(r => r.l === FN[d])) continue;
    const erst = rs.findIndex(r => r.f.has(d)), h = rs.filter(r => r.l === FN[d]).length;
    if (erst > 0) { const z = E7[Math.floor(y / SCHRITT) * SCHRITT] = E7[Math.floor(y / SCHRITT) * SCHRITT] || [0, 0, 0]; z[0] += +(rs[erst].l === FN[d]); z[1]++; z[2] += h / rs.length; }
    for (const r of rs) plus('6 Alle Teilzeitfahrer, nur nach Fahrerland', y, r.l === FN[d] ? 'Fahrer' : 'sonst', r.f.has(d));
}
for (const [s, v] of Object.entries(A).sort()) { console.log(s); for (const [p, q] of Object.entries(v)) console.log(`  ${p}${SCHRITT === 10 ? 'er' : '–' + (+p + SCHRITT - 1)}: ` + ['Rennstall', 'Fahrer', 'Marke', 'sonst', 'Landsmann'].filter(a => q[a]).map(a => `${a} ${(100 * q[a][0] / q[a][1]).toFixed(0)} % (${q[a].join('/')})`).join(' · ')); }
console.log('7 Teilzeitfahrer, die erst nach dem Auftakt einstiegen: erstes Rennen daheim (Zufall = Anteil der Heimrennen)');
for (const [p, z] of Object.entries(E7)) console.log(`  ${p}: ${(100 * z[0] / z[1]).toFixed(0)} % (${z[0]}/${z[1]}) · Zufall ${(100 * z[2] / z[1]).toFixed(0)} %`);
