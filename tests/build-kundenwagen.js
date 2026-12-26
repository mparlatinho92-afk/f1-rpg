#!/usr/bin/env node
/**
 * build-kundenwagen.js — erzeugt data/kundenwagen.js (KUNDENWAGEN_REAL) aus F1DB und tools/werksmeldungen.json.
 *
 * Je Jahr, Fahrer (F1DB driverId = histId) und Konstrukteur der reale Wagenstatus:
 *   'w' = Werkswagen, 'a' = Kundenwagen mit einem Chassis, das das Werk im selben Jahr meldet (aktuell),
 *   'o' = Kundenwagen mit altem oder anderem Chassis.
 * Nur Konstrukteursjahre mit Werk UND Kunden (tools/werksmeldungen.json, nicht leer); sonst fehlt der Eintrag.
 * Mehrheit über die Starts des Fahrers für den Konstrukteur im Jahr. Indy 500 heraus.
 * Befund BEFUNDE 25.12.2026 (3)/(4). Aufruf: node tests/build-kundenwagen.js
 */
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const { TAB } = require('../tools/werk-regel.js');
const L = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'f1db-json-splitted', f), 'utf8'));
const indy = new Set(L('f1db-races.json').filter(r => r.grandPrixId === 'indianapolis' && r.year <= 1960).map(r => r.id));
const ENTR = {}; for (const e of L('f1db-seasons-entrants-drivers.json')) for (const rd of e.rounds || []) ENTR[e.year + '|' + rd + '|' + e.driverId + '|' + e.constructorId] = e.entrantId;
const CH = {}; for (const c of L('f1db-seasons-entrants-chassis.json')) (CH[c.year + '|' + c.entrantId + '|' + c.constructorId] = CH[c.year + '|' + c.entrantId + '|' + c.constructorId] || new Set()).add(c.chassisId);

const zaehl = {};   // year|driver|constructor -> {w, a, o}
for (const r of L('f1db-races-race-results.json')) {
    if (indy.has(r.raceId)) continue;
    const key = r.year + '|' + r.constructorId, werk = TAB[key];
    if (!werk || !werk.length) continue;
    const e = ENTR[r.year + '|' + r.round + '|' + r.driverId + '|' + r.constructorId];
    if (!e) continue;
    let s = 'w';
    if (!werk.includes(e)) {
        const wc = new Set(); for (const we of werk) for (const c of (CH[r.year + '|' + we + '|' + r.constructorId] || [])) wc.add(c);
        const kc = CH[r.year + '|' + e + '|' + r.constructorId] || new Set();
        s = [...kc].some(c => wc.has(c)) ? 'a' : 'o';
    }
    const z = zaehl[r.year + '|' + r.driverId + '|' + r.constructorId] = zaehl[r.year + '|' + r.driverId + '|' + r.constructorId] || { w: 0, a: 0, o: 0 };
    z[s]++;
}
const out = {}; const n = { w: 0, a: 0, o: 0 };
for (const [k, z] of Object.entries(zaehl)) {
    const [y, d, c] = k.split('|');
    const s = Object.entries(z).sort((a, b) => b[1] - a[1])[0][0];
    ((out[y] = out[y] || {})[d] = out[y][d] || {})[c] = s; n[s]++;
}
const jahre = Object.keys(out).sort();
const zeilen = jahre.map(y => '            ' + y + ':' + JSON.stringify(out[y]) + ',');
const text = [
    '        // KUNDENWAGEN_REAL — realer Wagenstatus je Jahr, Fahrer (histId) und Konstrukteur: w Werk, a Kunde mit aktuellem',
    '        // Chassis, o Kunde mit altem/anderem Chassis. GENERIERT von tests/build-kundenwagen.js — NICHT von Hand editieren.',
    '        // Quelle: F1DB-Meldungen + tools/werksmeldungen.json (gepflegte Werkstabelle). Nur Konstrukteursjahre mit Werk und Kunden.',
    `        // ${n.w} Werk, ${n.a} Kunde aktuell, ${n.o} Kunde alt, ${jahre[0]}–${jahre[jahre.length - 1]}.`,
    '        const KUNDENWAGEN_REAL = {',
    ...zeilen,
    '        };',
    ''
].join('\n');
fs.writeFileSync(path.join(ROOT, 'data', 'kundenwagen.js'), text);
console.log('data/kundenwagen.js:', n, 'Jahre', jahre.length, (text.length / 1024).toFixed(1) + ' KB');
