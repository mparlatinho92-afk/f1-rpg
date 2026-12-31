#!/usr/bin/env node
// testfahrer-real.js — was wurde aus Testfahrern? (Nutzer 31.12.2026: verrät ein Testfahrer, wer als Nächstes ins Team kommt?)
//   node tests/testfahrer-real.js [--liste]
// F1DB testDriver (ab 2003, nur wer am Rennwochenende fuhr). Testzeit = zusammenhängende Jahre bei einem Rennstall
// (Umbenennungen über f1db-constructors-chronology zusammengefasst). Ohne Fahrer, die im selben Jahr irgendwo Stammfahrer waren.
// Stamm = mindestens halbe Saison gemeldet. Ausgang = erstes Stammcockpit nach Beginn der Testzeit, binnen 1 / 3 Jahren nach ihrem Ende.
'use strict';
const path = require('path'), P = path.join(__dirname, '..', 'f1db-json-splitted') + path.sep, L = f => require(P + 'f1db-' + f + '.json');
const RA = {}, nR = {}; let letztes = 0; for (const r of L('races')) RA[r.id] = r;
const vater = {}, wurzel = k => { while (vater[k] && vater[k] !== k) k = vater[k]; return k; };
for (const c of L('constructors-chronology')) { const a = wurzel(c.parentConstructorId || c.constructorId), b = wurzel(c.otherConstructorId || c.constructorId); if (a !== b && c.yearTo !== undefined && (c.yearFrom || 0) >= 1990) vater[b] = a; }
const M = {}, R = {}; for (const e of L('races-race-results')) { const r = RA[e.raceId]; if (!r) continue; (R[r.year] = R[r.year] || new Set()).add(r.id); const m = (M[e.driverId] = M[e.driverId] || {})[r.year] = M[e.driverId][r.year] || {}; const t = wurzel(e.constructorId); m[t] = (m[t] || 0) + 1; letztes = Math.max(letztes, r.year); }
const stamm = (d, y) => { const m = (M[d] || {})[y]; if (!m || !R[y]) return null; const [t, n] = Object.entries(m).sort((a, b) => b[1] - a[1])[0]; return Object.values(m).reduce((a, b) => a + b, 0) >= R[y].size / 2 ? t : null; };
const T = {}; for (const e of L('seasons-entrants-drivers')) if (e.testDriver) { const k = e.driverId + '|' + wurzel(e.constructorId); (T[k] = T[k] || new Set()).add(e.year); }
const zeiten = []; for (const [k, js] of Object.entries(T)) { const [d, t] = k.split('|'); let z = null; for (const y of [...js].sort()) { if (z && y - z.bis <= 1) z.bis = y; else zeiten.push(z = { d, t, von: y, bis: y }); } }
const A = zeiten.filter(z => !stamm(z.d, z.von));
for (const z of A) {
    z.neu = !Object.entries(M[z.d] || {}).some(([y, m]) => +y < z.von);
    z.ersatz = Object.entries(M[z.d] || {}).some(([y, m]) => +y >= z.von && +y <= z.bis && m[z.t]);
    for (let y = z.von + 1; y <= letztes; y++) { const s = stamm(z.d, y); if (s) { z.wann = Math.max(1, y - z.bis); z.wo = s === z.t ? 'selbes' : 'anderes'; z.wohin = s; z.y = y; break; } }
}
const pz = (a, b) => (b ? (100 * a / b).toFixed(0) : '–').padStart(4) + ' %';
console.log(`Testzeiten ${zeiten.length}, davon ohne gleichzeitiges Stammcockpit ${A.length} · Jahre 2003–${letztes}`);
for (const n of [1, 3]) { console.log(`\nErstes Stammcockpit binnen ${n} Jahr(en) nach der Testzeit (nur Testzeiten mit Ende ≤ ${letztes - n})        n │ selbes Team  anderes  keins │ in der Testzeit eingesprungen`);
    for (const [name, f] of [['alle', () => 1], ['noch nie F1', z => z.neu], ['mit F1-Erfahrung', z => !z.neu], ['2003–2009', z => z.von < 2010], ['2010–2021', z => z.von >= 2010 && z.von < 2022], ['ab 2022 (Pflicht-Freitage für Neulinge)', z => z.von >= 2022]]) {
        const F = A.filter(z => z.bis <= letztes - n && f(z)), w = o => F.filter(z => z.wo === o && z.wann <= n).length;
        console.log(`${name.padEnd(42)} ${String(F.length).padStart(4)} │ ${pz(w('selbes'), F.length)}      ${pz(w('anderes'), F.length)}  ${pz(F.length - w('selbes') - w('anderes'), F.length)} │ ${pz(F.filter(z => z.ersatz).length, F.length)}`); } }
// Umkehrung: neue Stammfahrer (Vorjahr nicht Stamm bei diesem Rennstall) — wie viele waren vorher dort Testfahrer?
const neu = []; for (const d of Object.keys(M)) for (let y = 2004; y <= letztes; y++) { const s = stamm(d, y); if (s && stamm(d, y - 1) !== s) neu.push({ d, y, s, deb: !Object.keys(M[d]).some(j => +j < y && stamm(d, +j)) }); }
const vor = x => { const js = T[x.d + '|' + x.s]; return !!js && (js.has(x.y - 1) || js.has(x.y - 2)); };
for (const [n, F] of [['alle neuen Stammfahrer', neu], ['davon erstes Stammcockpit der Karriere', neu.filter(x => x.deb)]]) console.log(`\n${n} 2004–${letztes}: ${F.length}, in den zwei Jahren davor Testfahrer desselben Teams ${F.filter(vor).length} (${pz(F.filter(vor).length, F.length).trim()})`);
if (process.argv.includes('--liste')) for (const z of A.sort((a, b) => a.von - b.von)) console.log(`  ${z.von}–${z.bis} ${z.t}: ${z.d}${z.neu ? ' (nie F1)' : ''}${z.ersatz ? ', eingesprungen' : ''} → ${z.wo ? `${z.wo === 'selbes' ? 'selbes Team' : z.wohin} ${z.y}` : 'nichts'}`);
