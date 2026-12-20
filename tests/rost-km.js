/**
 * rost-km.js — Baut sich Rost real nach RENNEN oder nach gefahrenen KILOMETERN ab? (20.12.2026)
 * Je Rückkehr nach > 12 Monaten: Quali-Rückstand auf den Teamkollegen (wie rost-real.js) in den Rennen 1–40 danach.
 * Modell je Fahrer i: Rückstand = Basis_i + A × min(3, Jahre über 12 Mon.) × Restanteil. Restanteil fällt linear auf 0
 * über R Rennen oder K Kilometer, Basis_i und A per kleinste Quadrate. Verglichen wird der Restfehler (SSE).
 * km = Rennen (laps × Länge) + Training/Quali: echte Runden ab ~1992, davor Annahme TQ_ALT. DNQ/DNPQ/DNS zählen mit TQ.
 * Aufruf: node tests/rost-km.js
 */
'use strict';
const fs = require('fs'), lese = f => JSON.parse(fs.readFileSync('f1db-json-splitted/' + f, 'utf8')), BIS = 2025, TQ_ALT = 260;
const R = new Map(lese('f1db-races.json').filter(r => r.year <= BIS && !/indianapolis/.test(r.grandPrixId)).map(r => [r.id, r]));
const monat = d => { const [y, m, t] = d.split('-').map(Number); return y * 12 + m - 1 + (t - 1) / 30; };
const tq = {}; for (const s of ['free-practice-1', 'free-practice-2', 'free-practice-3', 'qualifying']) for (const x of lese(`f1db-races-${s}-results.json`)) {
    const r = R.get(x.raceId); if (r && x.laps > 0) tq[x.driverId + '|' + x.raceId] = (tq[x.driverId + '|' + x.raceId] || 0) + x.laps * r.courseLength; }
const we = {}, summe = {};   // Fahrer → Wochenenden
for (const x of lese('f1db-races-race-results.json')) {
    const r = R.get(x.raceId); if (!r || x.positionText === 'EX') continue;
    const start = !['DNQ', 'DNPQ', 'DNS'].includes(x.positionText), renn = start ? (x.laps ?? (x.positionNumber ? r.laps : r.laps * 0.38)) * r.courseLength : 0;
    const t = tq[x.driverId + '|' + x.raceId] ?? (x.positionText === 'DNPQ' ? 80 : TQ_ALT);
    (we[x.driverId] ??= []).push({ id: r.id, m: monat(r.date), start, km: renn + t });
    if (start) { const D = Math.floor(r.year / 10) * 10, s = summe[D] ??= [0, 0, 0]; s[0] += renn; s[1] += t; s[2]++; }
}
for (const a of Object.values(we)) a.sort((p, q) => p.m - q.m);
console.log('Ø km je gestartetem Wochenende (Rennen + Training/Quali): ' + Object.entries(summe).map(([d, s]) => `${d}er ${(s[0] / s[2]).toFixed(0)}+${(s[1] / s[2]).toFixed(0)}`).join(' · '));
const quali = {}; for (const x of lese('f1db-races-qualifying-results.json')) { const ms = [x.q1Millis, x.q2Millis, x.q3Millis, x.timeMillis].filter(v => v > 0); if (ms.length) (quali[x.raceId] ??= []).push({ d: x.driverId, c: x.constructorId, ms: Math.min(...ms) }); }
const rueck = {}; for (const [id, a] of Object.entries(quali)) for (const x of a) { const tk = a.filter(y => y.c === x.c && y.d !== x.d); if (!tk.length) continue; const g = 100 * (x.ms / Math.min(...tk.map(y => y.ms)) - 1); if (Math.abs(g) < 4) rueck[x.d + '|' + id] = g; }
const faelle = [];
for (const [d, a] of Object.entries(we)) { let letzter = null, n = 0;
    a.forEach((w, i) => {
        if (w.start && letzter != null && w.m - letzter > 12) {
            // Fenster beginnt bei der ersten Meldung nach dem letzten Start (DNQ vor dem ersten Start zählen als km)
            let j = i; while (j > 0 && !a[j - 1].start && a[j - 1].m > letzter + 6) j--;
            const p = []; let km = 0, st = 0;
            for (let k = j; k < a.length && st < 40; k++) { const g = rueck[d + '|' + a[k].id]; if (g != null) p.push({ st, km, g }); km += a[k].km; if (a[k].start) st++; if (k > i && a[k].m - a[k - 1].m > 12) break; }
            if (p.length >= 6) faelle.push({ d, mon: w.m - letzter, u: Math.min(3, (w.m - letzter - 12) / 12), p });
        }
        if (w.start) letzter = w.m;
    }); }
const mw = a => a.reduce((x, y) => x + y, 0) / a.length;
function fit(F, art, len) {   // Basis je Fall heraus: innerhalb zentrieren
    let sxy = 0, sxx = 0, syy = 0;
    for (const f of F) { const x = f.p.map(q => f.u * Math.max(0, 1 - q[art] / len)), y = f.p.map(q => q.g), mx = mw(x), my = mw(y); x.forEach((v, i) => { sxy += (v - mx) * (y[i] - my); sxx += (v - mx) ** 2; syy += (y[i] - my) ** 2; }); }
    const A = sxx ? Math.max(0, sxy / sxx) : 0; return { A, sse: syy - 2 * A * sxy + A * A * sxx, syy };
}
const RL = [4, 6, 8, 10, 12, 14, 16, 20, 25, 30], kmJe = mw(Object.values(summe).map(s => (s[0] + s[1]) / s[2])), KL = RL.map(r => Math.round(r * kmJe));
const bestes = (F, art, L) => L.map(l => ({ l, ...fit(F, art, l) })).sort((a, b) => a.sse - b.sse)[0];
console.log(`Rückkehrer ${faelle.length}, Messpunkte ${faelle.reduce((s, f) => s + f.p.length, 0)}, Ø ${kmJe.toFixed(0)} km je Wochenende`);
console.log('  Länge (Rennen)    ' + RL.map(r => String(r).padStart(7)).join(''));
for (const [art, L] of [['st', RL], ['km', KL]]) console.log(`  ${art === 'st' ? 'Rennen    ' : 'Kilometer '} erklärt ‰ ` + L.map(l => { const f = fit(faelle, art, l); return (1000 * (1 - f.sse / f.syy)).toFixed(1).padStart(7); }).join('') + '   A ' + L.map(l => fit(faelle, art, l).A.toFixed(2)).join(' '));
// Bootstrap über Fahrerfälle: wie oft ist km besser?
let z = 12345; const rnd = () => (z = (z * 1103515245 + 12345) % 2147483648) / 2147483648; let km = 0; const B = 1000, besteR = [], besteK = [];
for (let b = 0; b < B; b++) { const F = faelle.map(() => faelle[Math.floor(rnd() * faelle.length)]), r = bestes(F, 'st', RL), k = bestes(F, 'km', KL); if (k.sse < r.sse) km++; besteR.push(r.l); besteK.push(k.l); }
const q = (a, p) => [...a].sort((x, y) => x - y)[Math.floor(p * a.length)];
console.log(`  Bootstrap: Kilometer besser in ${(100 * km / B).toFixed(0)} % · beste Länge Rennen ${q(besteR, .5)} (80 %: ${q(besteR, .1)}–${q(besteR, .9)}) · km ${q(besteK, .5)} (${q(besteK, .1)}–${q(besteK, .9)})`);
