/**
 * nationen-soll.js — SOLL-Inventur: welche Fahrer-Nationen je Konstrukteur und Saison, in % der Meldungen (30.11.2026).
 * Grundlage für alles, was Nationen an Teams bindet (Landsmann-Regel NATIONALITY_ONLY_CONSTRUCTORS, Generator-Nationen,
 * Notnagel-Generierung). Fakten statt Annahmen: gezählt wird jede Rennmeldung (auch DNQ/DNPQ), Indy 500 raus.
 *
 * Ausgabe:
 *   tests/output/nationen-soll.json   { konstrukteur: { jahr: { n, nationen: { land: anteil% } } , gesamt: {…} } }
 *   Konsole: (1) Abgleich NATIONALITY_ONLY_CONSTRUCTORS gegen die echten Anteile, (2) Konstrukteure mit ≥ 90 %
 *   einer Nation über die ganze Geschichte (Kandidaten für die Liste), (3) Feld je Jahrzehnt: Anteil Landsleute
 *   des Konstrukteurs (Heimnation laut team-nations), Top-Nationen.
 * Aufruf (aus dem Projektordner): node tests/nationen-soll.js [konstrukteur …]   (mit Namen: Saison-Tabelle dieser Teams)
 */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = process.cwd(), DB = path.join(ROOT, 'f1db-json-splitted');
const lese = f => JSON.parse(fs.readFileSync(path.join(DB, f), 'utf8'));
const BIS = 2025;
const rennen = new Map(lese('f1db-races.json').filter(r => r.year <= BIS && !/indianapolis/.test(r.grandPrixId)).map(r => [r.id, r]));
const land = Object.fromEntries(lese('f1db-drivers.json').map(d => [d.id, d.nationalityCountryId]));
const ctorLand = Object.fromEntries(lese('f1db-constructors.json').map(c => [c.id, c.countryId]));
const ctorName = Object.fromEntries(lese('f1db-constructors.json').map(c => [c.id, c.name]));

const z = {}; // ctor → jahr → land → n
for (const x of lese('f1db-races-race-results.json')) {
    const r = rennen.get(x.raceId); if (!r) continue;
    const l = land[x.driverId] || '?';
    ((z[x.constructorId] ??= {})[r.year] ??= {})[l] = (z[x.constructorId][r.year][l] || 0) + 1;
}
const prozent = o => { const n = Object.values(o).reduce((a, b) => a + b, 0); const p = {};
    for (const [k, v] of Object.entries(o).sort((a, b) => b[1] - a[1])) p[k] = Math.round(1000 * v / n) / 10; return { n, nationen: p }; };
const out = {};
for (const [c, jj] of Object.entries(z)) {
    const ges = {}; out[c] = {};
    for (const [j, o] of Object.entries(jj)) { out[c][j] = prozent(o); for (const [k, v] of Object.entries(o)) ges[k] = (ges[k] || 0) + v; }
    out[c].gesamt = prozent(ges);
}
fs.mkdirSync(path.join(ROOT, 'tests', 'output'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'tests', 'output', 'nationen-soll.json'), JSON.stringify(out));

// Landsmann-Liste aus data/hist.js (IOC-Kürzel) ↔ F1DB-Länder (country-ids) über f1db-countries
const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'data', 'hist.js'), 'utf8') + ';this.NOC = NATIONALITY_ONLY_CONSTRUCTORS;', ctx);
const ioc = {}; for (const c of lese('f1db-countries.json')) ioc[c.id] = c.alpha3Code;
// F1DB liefert ISO-alpha3, das Spiel IOC: abweichende Kürzel umsetzen (Rhodesien = heute Simbabwe)
const ISO_IOC = { DEU: 'GER', ZAF: 'RSA', CHE: 'SUI', ZWE: 'ZIM', NLD: 'NED', PRT: 'POR', DNK: 'DEN', MYS: 'MAS', IDN: 'INA', CHL: 'CHI', URY: 'URU', PRY: 'PAR', MCO: 'MON', LIE: 'LIE' };
const iocVon = l => { const a = ioc[l] || l; return ISO_IOC[a] || a; };
const auf = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const ctorZu = k => Object.keys(z).find(c => auf(c) === auf(k) || auf(ctorName[c] || '') === auf(k));
console.log(`SOLL-Inventur: ${Object.keys(out).length} Konstrukteure, ${Object.values(out).reduce((a, c) => a + Object.keys(c).length - 1, 0)} Konstrukteur-Saisons → tests/output/nationen-soll.json\n`);
console.log('(1) NATIONALITY_ONLY_CONSTRUCTORS gegen F1DB (Meldungen gesamt, Anteil der erlaubten Nationen):');
for (const [k, erlaubt] of Object.entries(ctx.NOC)) {
    const c = ctorZu(k); if (!c) { console.log(`    ${k.padEnd(20)} ${erlaubt.join('/')}  — nicht in F1DB gefunden`); continue; }
    const g = out[c].gesamt, ok = Object.entries(g.nationen).filter(([l]) => erlaubt.includes(iocVon(l))).reduce((a, [, v]) => a + v, 0);
    const fremd = Object.entries(g.nationen).filter(([l]) => !erlaubt.includes(iocVon(l))).map(([l, v]) => `${iocVon(l)} ${v}%`).join(', ');
    console.log(`    ${(ok < 100 ? '⚠ ' : '  ') + k.padEnd(18)} ${erlaubt.join('/').padEnd(8)} ${String(ok.toFixed(0)).padStart(4)} % von ${String(g.n).padStart(4)}  ${fremd ? 'fremd: ' + fremd : ''}  (${Object.keys(out[c]).filter(j => j !== 'gesamt').join(',')})`);
}
console.log('\n(2) Konstrukteure mit ≥ 90 % einer Nation (≥ 5 Meldungen), NICHT in der Liste:');
const inListe = new Set(Object.keys(ctx.NOC).map(ctorZu).filter(Boolean));
const kand = Object.entries(out).filter(([c, o]) => !inListe.has(c) && o.gesamt.n >= 5 && Object.values(o.gesamt.nationen)[0] >= 90)
    .map(([c, o]) => `${c} ${iocVon(Object.keys(o.gesamt.nationen)[0])} ${Object.values(o.gesamt.nationen)[0]}% (n ${o.gesamt.n}, ${Object.keys(o).filter(j => j !== 'gesamt').length} Saisons)`);
console.log('    ' + kand.length + ': ' + kand.join(' · '));

console.log('\n(3) Je Jahrzehnt: Anteil Meldungen, in denen Fahrer-Nation = Konstrukteurs-Land (F1DB), Top-5-Nationen im Feld');
for (let d = 1950; d <= 2020; d += 10) {
    let n = 0, heim = 0; const nat = {};
    for (const [c, jj] of Object.entries(z)) for (const [j, o] of Object.entries(jj)) if (+j >= d && +j < d + 10)
        for (const [l, v] of Object.entries(o)) { n += v; nat[l] = (nat[l] || 0) + v; if (l === ctorLand[c]) heim += v; }
    const top = Object.entries(nat).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([l, v]) => `${iocVon(l)} ${(100 * v / n).toFixed(0)}`).join(' · ');
    console.log(`    ${d}er  n ${String(n).padStart(5)}  Landsleute ${(100 * heim / n).toFixed(0).padStart(3)} %   ${top}`);
}
for (const k of process.argv.slice(2)) {
    const c = ctorZu(k); if (!c) { console.log(`\n${k}: nicht gefunden`); continue; }
    console.log(`\n${ctorName[c]} (${c}, ${iocVon(ctorLand[c])}):`);
    for (const [j, o] of Object.entries(out[c])) console.log(`    ${String(j).padEnd(7)} n ${String(o.n).padStart(3)}  ` + Object.entries(o.nationen).map(([l, v]) => `${iocVon(l)} ${v}`).join(' · '));
}
