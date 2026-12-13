/**
 * aufstieg-schub-real.js — Wurden ueberzeugende Teilzeitfahrer real schneller? (Nutzer 13.12.2026, AUFSTIEG_SCHUB_ERA)
 *
 *   node tests/aufstieg-schub-real.js [--liste] [--von=1950] [--bis=2024]
 *
 * Der Pace-Schub in processTeamChanges hebt am Saisonende die Pace ueberzeugender Teilzeitfahrer (Privatier/Grid-Fueller
 * mit Podium, oder Platz ≤ 6 bei ≤ 6 Starts) um 2–6. Frage: war das Tempo real im Folgejahr hoeher als ihre Bewertung im
 * Jahr des Erfolgs? Mass: PACE_RATINGS (Elo aus F1DB, data/f1db.js) — Folgejahr minus Erfolgsjahr, gegen Teilzeitfahrer
 * ohne Erfolg und gegen Stammfahrer gleichen Alters (Alterskurve herausrechnen).
 * Teilzeit = Starts (Rennergebnis ohne DNQ/DNPQ) < halber Kalender. Nur Fahrer mit PACE_RATINGS in beiden Jahren.
 * Ueberzeugt wie im Spiel: Podium, oder bestes Ergebnis ≤ 6 bei ≤ 6 Starts; zusaetzlich „Punkte“ = bestes Ergebnis ≤ 6.
 */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const P = path.join(__dirname, '..', 'f1db-json-splitted') + path.sep;
const R = require(P + 'f1db-races-race-results.json'), RA = require(P + 'f1db-races.json'), DR = require(P + 'f1db-drivers.json');
const src = fs.readFileSync(path.join(__dirname, '..', 'data', 'f1db.js'), 'utf8');
const zeile = src.split('\n').find(l => l.includes('const PACE_RATINGS='));
const ctx = {}; vm.createContext(ctx); vm.runInContext(zeile.trim() + ';this.PR=PACE_RATINGS;', ctx);
const PR = ctx.PR;
const arg = k => (process.argv.find(a => a.startsWith('--' + k + '=')) || '').split('=')[1];
const VON = parseInt(arg('von')) || 1950, BIS = parseInt(arg('bis')) || 2024, LISTE = process.argv.includes('--liste');
const geb = {}; DR.forEach(d => { if (d.dateOfBirth) geb[d.id] = +d.dateOfBirth.slice(0, 4); });

const races = RA.filter(r => !(r.grandPrixId === 'indianapolis' && r.year <= 1960));
const raceJahr = {}; races.forEach(r => raceJahr[r.id] = r.year);
const kal = {}; races.forEach(r => kal[r.year] = (kal[r.year] || 0) + 1);
const st = {};   // jahr -> fahrer -> {s, best, pod}
for (const e of R) {
    const y = raceJahr[e.raceId]; if (!y) continue;
    const pt = String(e.positionText || '');
    if (/^(DNQ|DNPQ|DNS|EX)$/.test(pt)) continue;
    const m = (st[y] = st[y] || {})[e.driverId] = st[y][e.driverId] || { s: 0, best: 99, pod: 0 };
    m.s++;
    if (e.positionNumber) { m.best = Math.min(m.best, e.positionNumber); if (e.positionNumber <= 3) m.pod++; }
}
const pr = (d, y) => { const v = PR[d] && PR[d][String(y)]; return v && v[0] > 0 ? v[0] : null; };
const gr = {};   // dekade -> gruppe -> [delta]
const alt = {};  // alter -> [delta] (Stammfahrer, Referenz Alterskurve)
const faelle = [];
for (let y = VON; y <= BIS; y++) {
    for (const [d, m] of Object.entries(st[y] || {})) {
        const a = pr(d, y), b = pr(d, y + 1);
        if (a == null || b == null) continue;
        const age = geb[d] ? y - geb[d] : null;
        const teil = m.s < kal[y] / 2;
        const delta = b - a;
        if (!teil) { if (age) (alt[age] = alt[age] || []).push(delta); continue; }
        const ueb = m.pod >= 1 || (m.best <= 6 && m.s <= 6);
        const z = Math.floor(y / 10) * 10;
        const g = gr[z] = gr[z] || { ueb: [], punkte: [], ohne: [] };
        const rec = { y, d, age, delta, a, b, s: m.s, best: m.best, pod: m.pod };
        if (ueb) { g.ueb.push(rec); faelle.push(rec); } else if (m.best <= 6) g.punkte.push(rec); else g.ohne.push(rec);
    }
}
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN;
const altMittel = age => { const l = []; for (let k = -1; k <= 1; k++) if (alt[age + k]) l.push(...alt[age + k]); return l.length >= 5 ? mean(l) : 0; };
const bereinigt = l => mean(l.map(r => r.delta - (r.age ? altMittel(r.age) : 0)));
const f = (l) => l.length ? `${String(l.length).padStart(3)}  ${mean(l.map(r => r.delta)).toFixed(1).padStart(5)}  ${bereinigt(l).toFixed(1).padStart(5)}  Ø ${mean(l.map(r => r.a)).toFixed(0)}` : '  –';
console.log('Pace-Bewertung Folgejahr minus Erfolgsjahr (PACE_RATINGS), Teilzeitfahrer: n · roh · alters-bereinigt · Ø Pace im Erfolgsjahr');
console.log('Dekade   ueberzeugt (wie Spiel)        sonst Platz ≤ 6               ohne');
const sum = { ueb: [], punkte: [], ohne: [] };
for (const [z, g] of Object.entries(gr)) {
    for (const k of Object.keys(sum)) sum[k].push(...g[k]);
    console.log(`${z}er   ${f(g.ueb).padEnd(28)}  ${f(g.punkte).padEnd(28)}  ${f(g.ohne)}`);
}
console.log(`gesamt   ${f(sum.ueb).padEnd(28)}  ${f(sum.punkte).padEnd(28)}  ${f(sum.ohne)}`);
const schub = r => Math.min(6, 2 + r.pod * 2);
console.log(`Spiel-Schub fuer die Ueberzeugten im Mittel: +${mean(sum.ueb.map(schub)).toFixed(1)} (ohne Siege gerechnet)`);
if (LISTE) faelle.forEach(r => console.log(`${r.y} ${r.d} (${r.age ?? '?'} J.): ${r.s} Starts, bestes ${r.best}, Podien ${r.pod} — Pace ${r.a} → ${r.b} (${r.delta >= 0 ? '+' : ''}${r.delta})`));
