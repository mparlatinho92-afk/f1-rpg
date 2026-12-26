#!/usr/bin/env node
/**
 * kundenwagen-real.js — Kundenwagen real (F1DB, 1950–1979): Werk = Meldebewerber laut
 * tools/werksmeldungen.json (gepflegt), alle anderen = Kunde. Je Dekade: Anteil Rookie-Starts und übrige Starts im
 * Kundenwagen, mittlerer Startplatz-Abstand Kunde minus Werk im selben Rennen.
 * Aufruf: node tests/kundenwagen-real.js [bis=1979]. Befund BEFUNDE 25.12.2026 (3).
 */
'use strict';
const fs = require('fs'), path = require('path');
const BIS = +process.argv[2] || 1979;
const L = f => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'f1db-json-splitted', f), 'utf8'));
const races = L('f1db-races.json'); const indy = new Set(races.filter(r => r.circuitId === 'indianapolis' && r.year <= 1960).map(r => r.id));
const ENTR = {}; for (const e of L('f1db-seasons-entrants-drivers.json')) for (const rd of e.rounds || []) ENTR[e.year + '|' + rd + '|' + e.driverId + '|' + e.constructorId] = e.entrantId;
const grid = {}; for (const g of L('f1db-races-starting-grid-positions.json')) if (g.positionNumber) grid[g.raceId + '|' + g.driverId] = g.positionNumber;
const rr = L('f1db-races-race-results.json').filter(r => !indy.has(r.raceId) && !['DNQ', 'DNPQ', 'EX', 'DNS'].includes(r.positionText) && r.year <= BIS);
const RE = {}; for (const r of rr) if (!(RE[r.driverId] <= r.year)) RE[r.driverId] = r.year;
const ent = r => ENTR[r.year + '|' + r.round + '|' + r.driverId + '|' + r.constructorId] || '?';
const cnt = {}; for (const r of rr) { const k = r.year + '|' + r.constructorId; (cnt[k] = cnt[k] || {})[ent(r)] = (cnt[k][ent(r)] || 0) + 1; }
const { istWerk: _istWerk } = require('../tools/werk-regel.js'); // Werk aus der gepflegten Tabelle tools/werksmeldungen.json
const D = {}, dek = y => Math.floor(y / 10) * 10, byRC = {};
for (const r of rr) {
    const w = _istWerk(r.year, r.constructorId, ent(r)), d = D[dek(r.year)] = D[dek(r.year)] || {}, k = (RE[r.driverId] === r.year ? 'r' : 'v') + (w ? 'W' : 'K');
    d[k] = (d[k] || 0) + 1;
    const g = grid[r.raceId + '|' + r.driverId]; if (g) { const kk = r.raceId + '|' + r.constructorId; (byRC[kk] = byRC[kk] || { y: r.year, W: [], K: [] })[w ? 'W' : 'K'].push(g); }
}
const m = a => a.reduce((x, y) => x + y, 0) / a.length;
for (const v of Object.values(byRC)) if (v.W.length && v.K.length) { const d = D[dek(v.y)]; d.gap = (d.gap || 0) + m(v.K) - m(v.W); d.gn = (d.gn || 0) + 1; }
for (const [k, d] of Object.entries(D)) console.log(`${k}er  Rookie-Starts im Kundenwagen ${(100 * (d.rK || 0) / ((d.rK || 0) + (d.rW || 0))).toFixed(0)} % · übrige ${(100 * (d.vK || 0) / ((d.vK || 0) + (d.vW || 0))).toFixed(0)} % · Kunde startet ${(d.gap / d.gn).toFixed(1)} Plätze hinter dem Werk (n ${d.gn} Rennen)`);
