#!/usr/bin/env node
/**
 * kundenwagen-ursache.js — warum gewinnen Kundenwagen (fast) nie? Real, F1DB.
 *
 * Werk = Meldebewerber laut tools/werksmeldungen.json (gepflegt; Sponsornamen wie Surtees/Shadow/March alle Werk),
 * alle anderen = Kunde. Konstrukteursjahre ohne Werk (Maserati 1958–60) haben keine Kunden.
 * 1. Siege und Podien der Kunden je Dekade, Siegerliste.
 * 2. Gleiches Rennen, gleicher Konstrukteur, Kunde gegen Werk: Startplatz-Abstand und Fahrer-Abstand
 *    (PACE_RATINGS[0] des Jahres), lineare Anpassung Δgrid = a + b·ΔPace → a = Abstand bei gleichem Fahrer (Wagen).
 *    Getrennt nach Chassis (Kunde fährt ein Chassis, das das Werk im selben Jahr meldet = „aktuell", sonst „alt/anders")
 *    und Motor (gleicher / anderer Motorhersteller als das Werk im selben Rennen).
 * 3. Fahrermaterial: Pace-Rang im Feld des Jahres, Kunde gegen Werk.
 *
 * ⚠ Chassis je Meldebewerber und JAHR, nicht je Rennen: ein Kunde mit altem und neuem Chassis zählt als „aktuell".
 * ⚠ PACE_RATINGS[0] ist Elo relativ zum Teamkollegen; im Kundenteam ist der Kollege oft auch Kunde.
 *
 * Aufruf: node tests/kundenwagen-ursache.js [von=1950] [bis=1979]
 */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const VON = +process.argv[2] || 1950, BIS = +process.argv[3] || 1979;
const L = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'f1db-json-splitted', f), 'utf8'));
const ctx = { window: {}, console }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'data', 'f1db.js'), 'utf8').replace(/\bconst (\w+)\s*=/g, 'var $1 ='), ctx);
const PR = ctx.PACE_RATINGS;
const pr0 = (h, y) => { const p = PR[h] && PR[h][String(y)]; return p ? p[0] : null; };

const races = L('f1db-races.json');
const indy = new Set(races.filter(r => r.circuitId === 'indianapolis' && r.year <= 1960).map(r => r.id));
const ENTR = {}; for (const e of L('f1db-seasons-entrants-drivers.json')) for (const rd of e.rounds || []) ENTR[e.year + '|' + rd + '|' + e.driverId + '|' + e.constructorId] = e.entrantId;
const CH = {}; for (const c of L('f1db-seasons-entrants-chassis.json')) (CH[c.year + '|' + c.entrantId + '|' + c.constructorId] = CH[c.year + '|' + c.entrantId + '|' + c.constructorId] || new Set()).add(c.chassisId);
const grid = {}; for (const g of L('f1db-races-starting-grid-positions.json')) if (g.positionNumber) grid[g.raceId + '|' + g.driverId] = g.positionNumber;
const rr = L('f1db-races-race-results.json').filter(r => !indy.has(r.raceId) && !['DNQ', 'DNPQ', 'EX', 'DNS'].includes(r.positionText) && r.year >= VON && r.year <= BIS);
const ent = r => ENTR[r.year + '|' + r.round + '|' + r.driverId + '|' + r.constructorId] || '?';
const cnt = {}; for (const r of rr) { const k = r.year + '|' + r.constructorId; (cnt[k] = cnt[k] || {})[ent(r)] = (cnt[k][ent(r)] || 0) + 1; }
const { istWerk: _istWerk } = require('../tools/werk-regel.js'); // Werk aus der gepflegten Tabelle tools/werksmeldungen.json
const istWerk = r => _istWerk(r.year, r.constructorId, ent(r));
const dek = y => Math.floor(y / 10) * 10;
const pc = (a, b) => b ? (100 * (a || 0) / b).toFixed(1) + ' %' : '–';

// 1. Siege und Podien
const S = {}, sieger = [];
for (const r of rr) {
    const d = S[dek(r.year)] = S[dek(r.year)] || {}; const k = istWerk(r) ? 'W' : 'K';
    d['st' + k] = (d['st' + k] || 0) + 1;
    if (r.positionNumber === 1) { d['s' + k] = (d['s' + k] || 0) + 1; if (k === 'K') sieger.push(`${r.year} ${r.driverId} (${ent(r)}, ${r.constructorId})`); }
    if (r.positionNumber && r.positionNumber <= 3) d['p' + k] = (d['p' + k] || 0) + 1;
}
console.log(`Kundenwagen ${VON}–${BIS} (Werk laut tools/werksmeldungen.json)\n`);
console.log('1. Dekade | Starts Kunde · Werk | Siege Kunde · Werk | Podien je Start Kunde · Werk');
for (const k of Object.keys(S).sort()) { const d = S[k]; console.log(`   ${k}er | ${d.stK || 0} · ${d.stW || 0} | ${d.sK || 0} · ${d.sW || 0} | ${pc(d.pK, d.stK)} · ${pc(d.pW, d.stW)}`); }
console.log('   Kundensiege: ' + sieger.join('; '));

// 2. Kunde gegen Werk im selben Rennen
const byRC = {};
for (const r of rr) { const g = grid[r.raceId + '|' + r.driverId]; if (!g) continue; (byRC[r.raceId + '|' + r.constructorId] = byRC[r.raceId + '|' + r.constructorId] || []).push({ r, g, p: pr0(r.driverId, r.year), w: istWerk(r) }); }
const P = {}; // Gruppe -> Paare [dPace, dGrid]
for (const l of Object.values(byRC)) {
    const W = l.filter(x => x.w), K = l.filter(x => !x.w); if (!W.length || !K.length) continue;
    const wChassis = CH[W[0].r.year + '|' + ent(W[0].r) + '|' + W[0].r.constructorId] || new Set();
    const wMotor = new Set(W.map(x => x.r.engineManufacturerId));
    for (const k of K) for (const w of W) {
        if (k.p == null || w.p == null) continue;
        const kc = CH[k.r.year + '|' + ent(k.r) + '|' + k.r.constructorId] || new Set();
        const chassis = [...kc].some(c => wChassis.has(c)) ? 'aktuell' : 'alt/anders';
        const motor = wMotor.has(k.r.engineManufacturerId) ? 'gleicher Motor' : 'anderer Motor';
        for (const grp of ['alle', chassis, motor, chassis + ', ' + motor]) (P[dek(k.r.year) + '|' + grp] = P[dek(k.r.year) + '|' + grp] || []).push([k.p - w.p, k.g - w.g]);
    }
}
const fit = l => { const n = l.length, mx = l.reduce((a, x) => a + x[0], 0) / n, my = l.reduce((a, x) => a + x[1], 0) / n;
    let sxy = 0, sxx = 0; for (const [x, y] of l) { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; }
    const b = sxx ? sxy / sxx : 0; return { n, mx, my, b, a: my - b * mx }; };
console.log('\n2. Kunde gegen Werk, gleiches Rennen und Konstrukteur (Paare) | Ø ΔPace Kunde−Werk | Ø ΔStartplatz | Plätze je Pace-Punkt | ΔStartplatz bei gleichem Fahrer (Wagen) | Anteil Fahrer');
for (const k of Object.keys(P).sort()) {
    const f = fit(P[k]); if (f.n < 15) continue; const [d, g] = k.split('|');
    const wagen = f.a, fahrer = f.my - f.a;
    console.log(`   ${d}er ${g.padEnd(30)} n ${String(f.n).padStart(4)} | ${f.mx.toFixed(1)} | +${f.my.toFixed(1)} | ${(-f.b).toFixed(2)} | +${wagen.toFixed(1)} | ${f.my ? (100 * fahrer / f.my).toFixed(0) + ' %' : '–'}`);
}

// 3. Fahrermaterial: Pace-Rang im Feld
const feld = {}; for (const r of rr) { const p = pr0(r.driverId, r.year); if (p != null) (feld[r.year] = feld[r.year] || new Map()).set(r.driverId, p); }
const rang = {}; for (const [y, m] of Object.entries(feld)) { const l = [...m.entries()].sort((a, b) => b[1] - a[1]); l.forEach(([h], i) => rang[y + '|' + h] = (i + 1) / l.length); }
const R = {}; const gesehen = new Set();
for (const r of rr) { const k = r.year + '|' + r.driverId + '|' + (istWerk(r) ? 'W' : 'K'); if (gesehen.has(k) || rang[r.year + '|' + r.driverId] == null) continue; gesehen.add(k);
    const d = R[dek(r.year)] = R[dek(r.year)] || {}; const w = istWerk(r) ? 'W' : 'K'; d['n' + w] = (d['n' + w] || 0) + 1; d['r' + w] = (d['r' + w] || 0) + rang[r.year + '|' + r.driverId];
    if (rang[r.year + '|' + r.driverId] <= 0.2) d['t' + w] = (d['t' + w] || 0) + 1; }
console.log('\n3. Fahrer-Saisons | Ø Pace-Rang im Feld (0 = bester, 1 = schlechtester) Kunde · Werk | im besten Fünftel Kunde · Werk');
for (const k of Object.keys(R).sort()) { const d = R[k]; console.log(`   ${k}er | ${(d.rK / d.nK).toFixed(2)} · ${(d.rW / d.nW).toFixed(2)} | ${pc(d.tK, d.nK)} · ${pc(d.tW, d.nW)}`); }
