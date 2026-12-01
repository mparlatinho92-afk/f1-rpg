// build-team-cars.js — erzeugt data/team-cars.js: Wagen-Soll je Konstrukteur und Saison (01.12.2026)
//
// ZWECK: Wie viele Rennen bestritt ein Konstrukteur mit 1, mit 2, mit 3+ Wagen? Das Spiel verteilt dieses
// Saison-Soll zum Saisonstart GEWICHTET auf die Rennen, an denen das Team antritt (Nutzer 01.12.2026: nicht exakt
// je Rennen, nicht voellig frei — spannend bleibt, WANN der zweite Wagen kommt). Wie oft ein Team ueberhaupt
// antritt (0 Wagen), steht schon in TEAM_PRESENCE (Laenge der Streckenliste).
// Gemessen vorher: wo real EIN Wagen fuhr, stellte das Spiel in 50–67 % der Team-Rennen zwei (1950er–1980er),
// weil `_carsThisSeason` nur einmal je Saison wuerfelte (65 % → 1 Wagen) und nur fuer Kleinstkonstrukteure ohne
// Praesenzdaten galt (BEFUNDE.md, Ein-Auto-Teams).
//
// QUELLE: f1db-races-race-results.json — jede Meldung, auch DNQ/DNPQ (alle 647 Vor-Quali-Teilnehmer stehen dort),
// weil applyConstructorCarCap VOR dem Qualifying deckelt. Indy 500 heraus (eigenes Feld).
// FORMAT: TEAM_CARS[jahr][konstrukteur] = [Rennen mit 1 Wagen, mit 2, mit 3+]. Gespeichert nur, wenn nicht jedes
// Rennen genau 2 Wagen hatte — der haeufigste Fall traegt keine Information, dort gilt weiter der Aera-Deckel.
// Schluessel wie TEAM_PRESENCE (F1DB-constructorId).
//
// Aufruf:  node tests/build-team-cars.js          (Trockenlauf)
//          node tests/build-team-cars.js --write  (schreibt data/team-cars.js)
'use strict';
const fs = require('fs'), path = require('path');
const BASE = path.join(__dirname, '..', 'f1db-json-splitted');
const OUT = path.join(__dirname, '..', 'data', 'team-cars.js');
const L = f => JSON.parse(fs.readFileSync(path.join(BASE, f), 'utf8'));
const races = new Map(L('f1db-races.json').filter(r => r.year <= 2025 && !/indianapolis/.test(r.grandPrixId)).map(r => [r.id, r]));
const z = {};   // jahr → ctor → raceId → n
for (const x of L('f1db-races-race-results.json')) {
    const r = races.get(x.raceId); if (!r) continue;
    const o = ((z[r.year] ??= {})[x.constructorId] ??= {});
    o[x.raceId] = (o[x.raceId] || 0) + 1;
}
const out = {}; let n = 0, gesamt = 0; const dek = {};
for (const [j, cs] of Object.entries(z)) for (const [c, rr] of Object.entries(cs)) {
    gesamt++;
    const v = [0, 0, 0];
    for (const k of Object.values(rr)) v[Math.min(k, 3) - 1]++;
    if (v[0] === 0 && v[2] === 0) continue;   // jedes Rennen genau 2 Wagen
    (out[j] ??= {})[c] = v; n++;
    const d = Math.floor(j / 10) * 10; (dek[d] ??= [0, 0, 0]).forEach((_, i) => dek[d][i] += v[i]);
}
const body = Object.keys(out).sort().map(j => `${j}:${JSON.stringify(out[j])}`).join(',\n            ');
const block = `        // TEAM_CARS — Wagen-Soll je Konstrukteur und Saison: [Rennen mit 1 Wagen, mit 2, mit 3+].
        // GENERIERT von tests/build-team-cars.js — NICHT von Hand editieren.
        // Quelle: f1db-races-race-results.json (jede Meldung inkl. DNQ/DNPQ), Indy 500 heraus.
        // Eintrag fehlt = jedes Rennen genau 2 Wagen ODER unbekannt -> Aera-Deckel gilt weiter.
        // ${n} von ${gesamt} Konstrukteur-Saisons gespeichert.
        const TEAM_CARS = {
            ${body}
        };
`;
console.log(`${n} von ${gesamt} Konstrukteur-Saisons gespeichert, ${(block.length / 1024).toFixed(1)} KB`);
for (const [d, v] of Object.entries(dek)) console.log(`  ${d}er  Team-Rennen mit 1 Wagen ${v[0]} · 2 Wagen ${v[1]} · 3+ ${v[2]}`);
console.log('  Stichprobe 1977:', Object.entries(out[1977] || {}).slice(0, 10).map(([c, v]) => c + ' ' + v.join('/')).join(' · '));
if (!process.argv.includes('--write')) { console.log('Trockenlauf — mit --write erzeugen.'); process.exit(0); }
fs.writeFileSync(OUT, block); console.log(OUT + ' geschrieben.');
