#!/usr/bin/env node
/**
 * abwanderung.js — Abfluss in andere Serien (other_series) im Spiel (27.12.2026)
 *
 * Zählt je Saison die Abwanderungen aus processTeamChanges (seasonRetirements type 'other_series') nach
 * Zielserie, Jahrzehnt, Team-Rang (Konstrukteurs-WM der Saison), Alter, real/generiert. Dazu:
 *   - Rückkehr: wie viele fahren später wieder ein F1-Rennen, nach wie vielen Jahren
 *   - Drehbuch-Bruch: echte Fahrer, die real im Folgejahr noch F1 fuhren (F1DB)
 *   - Anteil an allen Stammfahrer-Abgängen hinten
 * Aufruf: node tests/abwanderung.js [startjahr=1988] [saisons=40] [laeufe=3]   (misst index.html)
 */
'use strict';
process.env.SIMCORE_FROM_INDEX = process.env.SIMCORE_FROM_INDEX || '1';
const fs = require('fs'), path = require('path');
const { getContext } = require('./sim-core');
const [START = 1988, SAISONS = 40, LAEUFE = 3] = process.argv.slice(2).map(Number);
const c = getContext();
const rr = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'f1db-json-splitted', 'f1db-races-race-results.json')));
const realJahre = {}; for (const r of rr) (realJahre[r.driverId] = realJahre[r.driverId] || new Set()).add(r.year);
const DATEN_BIS = 2025;
const Z = {}, inc = (k, n = 1) => Z[k] = (Z[k] || 0) + n;
const ALTER = [], RUECK = [];   // Rückkehr nach k Jahren
let saisonen = 0, wegHinten = 0, abwHinten = 0;
for (let l = 0; l < LAEUFE; l++) {
    c.initFromYear(START);
    const offen = new Map();   // name → Jahr der Abwanderung (noch nicht zurück)
    for (let s = 0; s < SAISONS; s++) {
        const gs = c.GAME_STATE, jahr = gs.currentYear;
        c.simulateSeasonRaces();
        const namen = new Set(gs.results.flatMap(r => r.results.map(e => e.name)));
        for (const [n, j] of offen) if (namen.has(n)) { RUECK.push(jahr - j); offen.delete(n); }
        // Team-Rang nach Konstrukteurspunkten
        const pkt = {}; for (const r of gs.results) for (const e of r.results) pkt[e.team] = (pkt[e.team] || 0) + (e.points || 0);
        const rang = Object.keys(pkt).sort((a, b) => pkt[b] - pkt[a]); const nT = rang.length;
        const teamVon = {}; for (const r of gs.results) for (const e of r.results) teamVon[e.name] = e.team;
        const hinten = new Set(rang.slice(Math.ceil(nT * 0.65)));
        const stammHinten = new Set(); { const st = {}; for (const r of gs.results) for (const e of r.results) if (hinten.has(e.team)) st[e.name] = (st[e.name] || 0) + 1;
            for (const [n, k] of Object.entries(st)) if (k >= gs.results.length / 2) stammHinten.add(n); }
        c.processSeasonEndEvents();
        const g = c.GAME_STATE; saisonen++;
        const dek = Math.floor(jahr / 10) * 10 + 'er' + (jahr > DATEN_BIS ? ' (nach Datenende)' : '');
        for (const r of g.seasonRetirements || []) {
            if (r.type !== 'other_series') continue;
            const ziel = (r.reason || '').replace(/^Wechsel in /, '');
            inc('ziel|' + dek + '|' + ziel); inc('dek|' + dek);
            const t = teamVon[r.name]; const rg = t ? rang.indexOf(t) + 1 : 0;
            inc('rang|' + dek + '|' + (rg === 0 ? '?' : rg <= 3 ? '1-3' : rg <= 5 ? '4-5' : rg <= 7 ? '6-7' : '8+'));
            if (r.age != null) ALTER.push(r.age);
            const d = g.drivers.find(x => x.name === r.name);
            const hid = (d && d.histId) || r.histId;
            if (hid && realJahre[hid]) { inc('real|' + dek); if (realJahre[hid].has(jahr + 1)) inc('realWeiter|' + dek); }
            else inc('generiert|' + dek);
            if (stammHinten.has(r.name) && jahr <= DATEN_BIS) abwHinten++;
            offen.set(r.name, jahr + 1);
        }
        if (jahr <= DATEN_BIS) for (const n of stammHinten) {
            // Bezugsgröße: Stammfahrer hinten je Saison (bis zum Datenende)
            wegHinten++;
        }
        c.startNewSeason();
    }
}
const dek = Object.keys(Z).filter(k => k.startsWith('dek|')).map(k => k.slice(4)).sort();
console.log(`ABWANDERUNG ${START}+${SAISONS} × ${LAEUFE} · je Lauf und Jahrzehnt (eine Saison = ein Winter)`);
for (const d of dek) {
    const n = Z['dek|' + d], L = LAEUFE;
    const ziele = Object.keys(Z).filter(k => k.startsWith('ziel|' + d + '|')).map(k => [k.split('|')[2], Z[k]]).sort((a, b) => b[1] - a[1]);
    const raenge = ['1-3', '4-5', '6-7', '8+', '?'].map(r => r + ' ' + ((Z['rang|' + d + '|' + r] || 0) / L).toFixed(1)).join(' · ');
    console.log(`  ${d}: ${(n / L).toFixed(1)} je Lauf · echte Fahrer ${((Z['real|' + d] || 0) / L).toFixed(1)}, davon real im Folgejahr F1 ${((Z['realWeiter|' + d] || 0) / L).toFixed(1)} · generiert ${((Z['generiert|' + d] || 0) / L).toFixed(1)}`);
    console.log(`      Ziel: ${ziele.map(([z, v]) => z + ' ' + (v / L).toFixed(1)).join(' · ')}`);
    console.log(`      Team-Rang (Konstrukteurs-WM): ${raenge}`);
}
ALTER.sort((a, b) => a - b);
const med = a => a.length ? a[Math.floor(a.length / 2)] : '-';
console.log(`Alter: Median ${med(ALTER)}, bis 27 ${(100 * ALTER.filter(a => a <= 27).length / Math.max(1, ALTER.length)).toFixed(0)} %, ab 32 ${(100 * ALTER.filter(a => a >= 32).length / Math.max(1, ALTER.length)).toFixed(0)} % (n ${ALTER.length})`);
const tot = Object.keys(Z).filter(k => k.startsWith('dek|')).reduce((s, k) => s + Z[k], 0);
const kv = [1, 2, 3, 4].map(k => k + 'J ' + RUECK.filter(x => (k < 4 ? x === k : x >= k)).length).join(' · ');
console.log(`Rückkehr in die F1: ${RUECK.length} von ${tot} (${(100 * RUECK.length / Math.max(1, tot)).toFixed(0)} %) · nach ${kv}`);
console.log(`Stammfahrer hinten (letzte 35 % der Konstrukteurs-WM) bis 2025, die abwandern: ${(100 * abwHinten / Math.max(1, wegHinten)).toFixed(1)} % je Saison`);
