/**
 * rost-konstanz.js — Kostet eine Pause real Konstanz, und wie viel im Verhältnis zur Pace? (29.11.2026)
 * Prüft die Annahme ROST.konstanz = 0,6 (Konstanz-Rost = 0,6 × Pace-Rost in Spielpunkten, index.html).
 *
 * Ausreißer je Rennen GENAU wie tools/build-consistency.js (Konstanz K = % Rennen ohne Ausreißer):
 *   Fehler-Ausfall 1 · Kollision 0,5 · Einbruch im Ziel gegen den Teamkollegen gleitend 0–1 (Schwelle 4 ± 2 Plätze
 *   über dem Normalabstand des Paares in der Saison). Gezählt nur Rennen mit gestartetem Teamkollegen.
 *   ⚠ Kopie der Zähllogik — ändert sich build-consistency.js, hier nachziehen.
 * Messung: Ausreißerquote in den Rennen 1–14 nach der Rückkehr minus eigener Quote in den Rennen 17–60 danach;
 *   Kontrolle normaler Winter (≤ 6 Monate), gleiche Rechnung. Δ in Prozentpunkten = Δ K (F1DB-Skala),
 *   Spielskala × 1,6 (data/konstanz.js: --spiel 1.6 84).
 * Gegenprobe mit Basis Rennen −40…−1 vor der Pause (mehr Fälle; trägt den Karriereverlauf mit).
 * Dazu Pace aus PACE_RATINGS (Jahreswert Rückkehrjahr − letztes Jahr davor, alters-bereinigt wie rost-real.js (A))
 *   für dieselben Pausen → Verhältnis Konstanz-Rost / Pace-Rost.
 * Aufruf (aus dem Projektordner): node tests/rost-konstanz.js
 */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = process.cwd(), DB = path.join(ROOT, 'f1db-json-splitted');
const lese = f => JSON.parse(fs.readFileSync(path.join(DB, f), 'utf8'));
const BIS = 2025, SPIEL = 1.6;
const SCHWELLE = 4, RAMPE = 2, MIN_PAAR = 3;
const FEHLER = /^(accident|spun off|spin|accident damage|fatal accident|fatal collision|stalled|accident on formation lap|push start|illegal start|ignored red light|caused collision)/i;
const NICHT_GESTARTET = /in (practice|qualifying|warm-up|support race)$/i;
const KOLLISION = /^collision( damage)?$/i;
const gewichtAusfall = g => !g || NICHT_GESTARTET.test(g) ? 0 : FEHLER.test(g) ? 1 : KOLLISION.test(g) ? 0.5 : 0;
const normal = a => { const b = [...a].sort((x, y) => x - y), w = Math.round(b.length / 4), m = b.slice(w, b.length - w); return m.reduce((x, y) => x + y, 0) / m.length; };
const einbruchGewicht = x => Math.max(0, Math.min(1, (x - SCHWELLE + RAMPE) / (2 * RAMPE)));

const rennen = new Map(lese('f1db-races.json').filter(r => r.year <= BIS).map(r => [r.id, r]));
const monat = d => { const [y, m, t] = d.split('-').map(Number); return y * 12 + (m - 1) + (t - 1) / 30; };
const res = lese('f1db-races-race-results.json').filter(e => rennen.has(e.raceId));
const sed = lese('f1db-seasons-entrants-drivers.json');
const rennstall = {};
for (const e of sed) for (const rd of (e.rounds || [])) rennstall[`${e.year}|${rd}|${e.driverId}|${e.constructorId}`] = e.entrantId;
const team = e => (rennstall[`${e.year}|${e.round}|${e.driverId}|${e.constructorId}`] || '?') + '/' + e.constructorId;
const proRennen = {};
for (const e of res) { if (['DNQ', 'DNPQ', 'DNS', 'EX'].includes(e.positionText)) continue; (proRennen[e.raceId] ??= []).push(e); }
const paarAbst = {};
for (const es of Object.values(proRennen)) for (const a of es) {
    if (a.positionNumber == null) continue;
    for (const b of es) if (a !== b && b.positionNumber != null && team(a) === team(b)) (paarAbst[`${a.year}|${a.driverId}|${b.driverId}`] ??= []).push(a.positionNumber - b.positionNumber);
}
const paarMed = {}; for (const [k, v] of Object.entries(paarAbst)) if (v.length >= MIN_PAAR) paarMed[k] = normal(v);

// Ausreißer je Fahrer-Rennen (null = zählt nicht); nicht messbarer Einbruch = Feldquote (wie build-consistency.js)
const aus = {}; let messN = 0, messE = 0; const offen = [];
for (const [rid, es] of Object.entries(proRennen)) for (const a of es) {
    const k = a.driverId + '|' + rid, partner = es.filter(b => a !== b && team(a) === team(b));
    if (!partner.length) continue;
    if (a.positionNumber == null) { const g = gewichtAusfall(a.reasonRetired); if (g) aus[k] = g; continue; }
    const d = partner.filter(b => b.positionNumber != null && paarMed[`${a.year}|${a.driverId}|${b.driverId}`] != null)
        .map(b => a.positionNumber - b.positionNumber - paarMed[`${a.year}|${a.driverId}|${b.driverId}`]);
    if (!d.length) { offen.push(k); continue; }
    const e = einbruchGewicht(d.reduce((x, y) => x + y, 0) / d.length); aus[k] = e; messN++; messE += e;
}
for (const k of offen) aus[k] = messE / messN;

// Starts chronologisch, Pausen (wie rost-real.js)
const starts = {};
for (const x of res) {
    const r = rennen.get(x.raceId); if (/indianapolis/.test(r.grandPrixId)) continue;
    if (['DNQ', 'DNPQ', 'EX'].includes(x.positionText)) continue;
    (starts[x.driverId] ??= []).push({ id: r.id, m: monat(r.date), y: r.year });
}
for (const a of Object.values(starts)) a.sort((p, q) => p.m - q.m);
const pausen = [];
for (const [d, a] of Object.entries(starts)) for (let i = 1; i < a.length; i++) {
    const mon = a[i].m - a[i - 1].m; if (mon < 2) continue;
    pausen.push({ d, mon, idx: i, vorY: a[i - 1].y, nachY: a[i].y });
}

// PACE_RATINGS + Alter für den Pace-Rost derselben Pausen
const q = fs.readFileSync(path.join(ROOT, 'data', 'f1db.js'), 'utf8'); const s0 = q.indexOf('PACE_RATINGS='), off = q.indexOf('{', s0);
let t = 0, e = -1; for (let i = off; i < q.length; i++) { const c = q[i]; if (c === '{') t++; else if (c === '}') { t--; if (!t) { e = i + 1; break; } } }
const PR = JSON.parse(q.slice(off, e));
const geb = {}; for (const d of lese('f1db-drivers.json')) if (d.dateOfBirth) geb[d.id] = +d.dateOfBirth.slice(0, 4);
const startsJahr = {}; for (const [d, a] of Object.entries(starts)) for (const x of a) startsJahr[d + '|' + x.y] = (startsJahr[d + '|' + x.y] || 0) + 1;
const rennenJahr = {}; for (const r of rennen.values()) if (!/indianapolis/.test(r.grandPrixId)) rennenJahr[r.year] = (rennenJahr[r.year] || 0) + 1;
const voll = (d, y) => (startsJahr[d + '|' + y] || 0) >= rennenJahr[y] / 2;
const dAlter = {};
for (const [d, j] of Object.entries(PR)) for (const y of Object.keys(j).map(Number))
    if (j[y + 1] && geb[d] && voll(d, y) && voll(d, y + 1)) (dAlter[y - geb[d]] ??= []).push(j[y + 1][0] - j[y][0]);
const mw = v => v.length ? v.reduce((p, q) => p + q, 0) / v.length : NaN;
const se = v => v.length > 1 ? Math.sqrt(v.reduce((p, q) => p + (q - mw(v)) ** 2, 0) / (v.length - 1) / v.length) : NaN;
const mAlter = a => mw(dAlter[Math.max(20, Math.min(40, a))] || [0]);
const paceRost = p => {
    const j = PR[p.d]; if (!j || !geb[p.d] || !j[p.vorY] || !j[p.nachY] || p.vorY === p.nachY || !voll(p.d, p.nachY)) return null;
    let erw = 0; for (let k = 0; k < p.nachY - p.vorY; k++) erw += mAlter(p.vorY - geb[p.d] + k);
    return j[p.nachY][0] - j[p.vorY][0] - erw;
};

// Ausreißer-Δ je Pause: Rennen lo..hi nach Rückkehr minus Basis 17–60
const BIN = [[1, 3], [4, 8], [9, 14]];
let VORHER = false;   // Gegenprobe: Basis = Rennen −40…−1 vor der Pause (mehr Fälle, trägt aber Karriereverlauf mit)
function messe(p) {
    const a = starts[p.d], basis = [];
    if (VORHER) { for (let k = 1; k <= 40 && p.idx - k >= 0; k++) { const v = aus[p.d + '|' + a[p.idx - k].id]; if (v != null) basis.push(v); } }
    else for (let k = 16; k < 60 && p.idx + k < a.length; k++) { const v = aus[p.d + '|' + a[p.idx + k].id]; if (v != null) basis.push(v); }
    if (basis.length < 10) return null;
    const b = mw(basis), out = [];
    for (const [lo, hi] of BIN) { const v = []; for (let k = lo - 1; k < hi && p.idx + k < a.length; k++) { const x = aus[p.d + '|' + a[p.idx + k].id]; if (x != null) v.push(x); } out.push(v.length ? 100 * (mw(v) - b) : null); }
    const alle = []; for (let k = 0; k < 14 && p.idx + k < a.length; k++) { const x = aus[p.d + '|' + a[p.idx + k].id]; if (x != null) alle.push(x); }
    out.push(alle.length ? 100 * (mw(alle) - b) : null);
    return out;
}
const f = (v, n = 1) => isNaN(v) ? '  –  ' : (v >= 0 ? '+' : '') + v.toFixed(n);
const KL = [[0, 6, 'normaler Winter ≤ 6'], [6, 12, '6–12 Mon.'], [12, 24, '12–24 Mon.'], [24, 999, '> 24 Mon.'], [12, 999, 'alle > 12 Mon.']];
console.log('Ausreißerquote nach der Rückkehr minus eigene Quote in den Rennen 17–60 danach, in %-Punkten (F1DB-Skala;');
console.log(`Spielskala × ${SPIEL}). Positiv = mehr Ausreißer = weniger Konstanz. Dazu Pace-Rost (PACE_RATINGS, alters-bereinigt).`);
console.log('    Pause'.padEnd(26) + BIN.map(([lo, hi]) => `R ${lo}–${hi}`.padStart(8)).join('') + '   R 1–14 ± SE   Spiel-K    Pace-Rost (n)    Verhältnis');
const zeile = (name, a, mitWinter) => {
    const m = a.map(messe).filter(Boolean);
    const sp = BIN.map((_, i) => mw(m.map(x => x[i]).filter(v => v != null)));
    const g = m.map(x => x[3]).filter(v => v != null), dk = mw(g), wk = mitWinter ?? 0;
    const pr = a.map(paceRost).filter(v => v != null), dp = mw(pr);
    const kSpiel = -(dk - wk) * SPIEL;   // gegen den normalen Winter
    console.log(`    ${name.padEnd(22)}` + sp.map(v => f(v).padStart(8)).join('') + `   ${f(dk)} ±${se(g).toFixed(1)}`.padEnd(15) + `${f(kSpiel)}`.padStart(8)
        + `    ${f(dp)} ±${se(pr).toFixed(1)} (${pr.length})`.padEnd(20) + (mitWinter != null && dp < -0.3 ? `${(kSpiel / dp).toFixed(2)}`.padStart(8) : '') + `   n ${m.length}`);
    return dk;
};
for (const v of [false, true]) {
    VORHER = v; console.log(`  Basis ${v ? 'Rennen −40…−1 vor der Pause' : 'Rennen 17–60 nach der Rückkehr'}:`);
    let winter = null;
    for (const [lo, hi, name] of KL) { const d = zeile(name, pausen.filter(p => p.mon > lo && p.mon <= hi), lo === 0 ? null : winter); if (lo === 0) winter = d; }
}
VORHER = false;
console.log('  Spiel-K = −(Δ − Δ Winter) × 1,6 = Konstanz-Rost in Spielpunkten; Verhältnis = Spiel-K / Pace-Rost (Modell: 0,6).');
console.log('\n  nach Erfahrung (Pause > 12 Mon.) / Winter gleicher Erfahrung:');
for (const [lo, hi] of [[1, 30], [31, 100], [101, 999]]) {
    const w = zeile(`Winter ${lo}–${hi === 999 ? '…' : hi} St.`, pausen.filter(p => p.mon <= 6 && p.idx >= lo && p.idx <= hi), null);
    zeile(`Pause ${lo}–${hi === 999 ? '…' : hi} St.`, pausen.filter(p => p.mon > 12 && p.idx >= lo && p.idx <= hi), w);
}
