/**
 * rost-real.js — Wie viel Pace kostet eine Pause real, und wie schnell ist sie wieder weg? (29.11.2026)
 * Pause = Abstand letztes Rennen davor → erstes Rennen danach in Monaten (normaler Winter ≈ 3–5 Monate).
 *
 * (A) Jahreswerte PACE_RATINGS (data/f1db.js): Pace erstes Jahr zurück − letztes Jahr davor, minus dem, was
 *     Fahrer gleichen Alters ohne Pause in derselben Zeit gewinnen/verlieren (Δ je Alter, aufsummiert über die
 *     Pausenjahre). Danach Δ im zweiten Jahr zurück, ebenfalls alters-bereinigt = Erholung.
 *     ⚠ Rückkehrjahre unter einer halben Saison raus: normalize-elo dämpft dort zum eigenen Vorjahr (= zum Wert
 *     vor der Pause) → Rost würde unterschätzt.
 * (B) Je Rennen: Quali-Rückstand auf den Teamkollegen in % (bestes q1/q2/q3/Zeit, |Δ| < 4 %), Rennen 1, 2, … nach
 *     der Rückkehr gegen den eigenen Rückstand in den Rennen 17–40 danach (später ich, gleiche Ära). Kontrolle:
 *     dieselbe Rechnung nach einem normalen Winter (Pause ≤ 6 Monate) — der Saisonstart-Effekt allein.
 *     Dazu getrennt nach Erfahrung vor der Pause (Starts).
 * Aufruf (aus dem Projektordner): node tests/rost-real.js
 */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = process.cwd(), DB = path.join(ROOT, 'f1db-json-splitted');
const q = fs.readFileSync(path.join(ROOT, 'data', 'f1db.js'), 'utf8'); const s0 = q.indexOf('PACE_RATINGS='), off = q.indexOf('{', s0);
let t = 0, e = -1; for (let i = off; i < q.length; i++) { const c = q[i]; if (c === '{') t++; else if (c === '}') { t--; if (!t) { e = i + 1; break; } } }
const PR = JSON.parse(q.slice(off, e));
const BIS = 2025;
const lese = f => JSON.parse(fs.readFileSync(path.join(DB, f), 'utf8'));
const geb = {}; for (const d of lese('f1db-drivers.json')) if (d.dateOfBirth) geb[d.id] = +d.dateOfBirth.slice(0, 4);
const rennen = new Map(lese('f1db-races.json').filter(r => r.year <= BIS).map(r => [r.id, r]));
const monat = d => { const [y, m, t] = d.split('-').map(Number); return y * 12 + (m - 1) + (t - 1) / 30; };

// Starts je Fahrer chronologisch (Indy 500 raus: andere Welt)
const starts = {};
for (const x of lese('f1db-races-race-results.json')) {
    const r = rennen.get(x.raceId); if (!r || /indianapolis/.test(r.grandPrixId)) continue;
    if (x.positionText === 'DNQ' || x.positionText === 'DNPQ' || x.positionText === 'EX') continue;
    (starts[x.driverId] ??= []).push({ id: r.id, m: monat(r.date), y: r.year });
}
for (const a of Object.values(starts)) a.sort((p, q) => p.m - q.m);
const startsJahr = {}; for (const [d, a] of Object.entries(starts)) for (const x of a) startsJahr[d + '|' + x.y] = (startsJahr[d + '|' + x.y] || 0) + 1;
const rennenJahr = {}; for (const r of rennen.values()) if (!/indianapolis/.test(r.grandPrixId)) rennenJahr[r.year] = (rennenJahr[r.year] || 0) + 1;

// Pausen finden
const pausen = [];
for (const [d, a] of Object.entries(starts)) for (let i = 1; i < a.length; i++) {
    const mon = a[i].m - a[i - 1].m; if (mon < 2) continue;
    pausen.push({ d, mon, vorY: a[i - 1].y, nachY: a[i].y, idx: i, erfahrung: i, alter: geb[d] ? a[i].y - geb[d] : null });
}
const KL = [[0, 6, 'normaler Winter ≤ 6'], [6, 11, '6–11 Mon.'], [11, 18, '11–18 Mon.'], [18, 30, '18–30 Mon.'], [30, 54, '30–54 Mon.'], [54, 999, '≥ 54 Mon.']];

// ── (A) Jahreswerte ──
const dAlter = {}; // Δ Pace je Alter, Fahrer mit Folgejahr und beiden Jahren ≥ halbe Saison
for (const [d, j] of Object.entries(PR)) for (const y of Object.keys(j).map(Number)) {
    if (!j[y + 1] || !geb[d]) continue;
    const voll = yy => (startsJahr[d + '|' + yy] || 0) >= rennenJahr[yy] / 2; if (!voll(y) || !voll(y + 1)) continue;
    (dAlter[y - geb[d]] ??= []).push(j[y + 1][0] - j[y][0]);
}
const mAlter = a => { const v = dAlter[Math.max(20, Math.min(40, a))] || []; return v.length ? v.reduce((p, q) => p + q, 0) / v.length : 0; };
const erwartet = (a, jahre) => { let s = 0; for (let k = 0; k < jahre; k++) s += mAlter(a + k); return s; };
const mw = v => v.length ? v.reduce((p, q) => p + q, 0) / v.length : NaN;
const se = v => v.length > 1 ? Math.sqrt(v.reduce((p, q) => p + (q - mw(v)) ** 2, 0) / (v.length - 1) / v.length) : NaN;
const f = (v, n = 1) => isNaN(v) ? '  –  ' : (v >= 0 ? '+' : '') + v.toFixed(n);
console.log('(A) PACE_RATINGS: Rost = Pace 1. Jahr zurück − letztes Jahr davor − Altersverlauf ohne Pause; Erholung = 2. Jahr − 1. Jahr − Alter');
console.log('    Rückkehrjahr ≥ halbe Saison. Pause'.padEnd(36) + 'Rost ± SE (n)        Erholung 2. Jahr (n)   Beispiele');
const beispiele = {};
for (const [lo, hi, name] of KL) {
    const rost = [], erh = [], bsp = [];
    for (const p of pausen) {
        if (p.mon <= lo || p.mon > hi || p.alter == null) continue;
        const j = PR[p.d]; if (!j || !j[p.vorY] || !j[p.nachY] || p.vorY === p.nachY) continue;
        if ((startsJahr[p.d + '|' + p.nachY] || 0) < rennenJahr[p.nachY] / 2) continue;
        const jahre = p.nachY - p.vorY, aVor = p.vorY - geb[p.d];
        const r = j[p.nachY][0] - j[p.vorY][0] - erwartet(aVor, jahre); rost.push(r);
        if (j[p.nachY + 1] && (startsJahr[p.d + '|' + (p.nachY + 1)] || 0) >= rennenJahr[p.nachY + 1] / 2)
            erh.push(j[p.nachY + 1][0] - j[p.nachY][0] - mAlter(p.nachY - geb[p.d]));
        if (lo >= 11) bsp.push(`${p.d.split('-').pop()} ${p.vorY}→${p.nachY} ${f(r, 0)}`);
    }
    beispiele[name] = bsp;
    console.log(`    ${name.padEnd(28)} ${f(mw(rost))} ±${se(rost).toFixed(1)} (${rost.length})`.padEnd(58) + `${f(mw(erh))} ±${se(erh).toFixed(1)} (${erh.length})`.padEnd(23) + bsp.slice(0, 5).join(', '));
}

// ── (B) Je Rennen: Quali-Rückstand auf den Teamkollegen ──
const quali = {}; // raceId → [{d, c, ms}]
for (const x of lese('f1db-races-qualifying-results.json')) {
    const r = rennen.get(x.raceId); if (!r) continue;
    const ms = [x.q1Millis, x.q2Millis, x.q3Millis, x.timeMillis].filter(v => v > 0); if (!ms.length) continue;
    (quali[x.raceId] ??= []).push({ d: x.driverId, c: x.constructorId, ms: Math.min(...ms) });
}
const rueck = {}; // d|raceId → % Rückstand auf den besten Teamkollegen
for (const [rid, a] of Object.entries(quali)) for (const x of a) {
    const tk = a.filter(y => y.c === x.c && y.d !== x.d); if (!tk.length) continue;
    const g = 100 * (x.ms / Math.min(...tk.map(y => y.ms)) - 1); if (Math.abs(g) < 4) rueck[x.d + '|' + rid] = g;
}
const BIN = [[1, 1], [2, 2], [3, 3], [4, 5], [6, 8], [9, 12], [13, 16]];
function kurve(auswahl) {
    const out = BIN.map(() => []);
    for (const p of auswahl) {
        const a = starts[p.d], basis = [];
        for (let k = 16; k < 40 && p.idx + k < a.length; k++) { const g = rueck[p.d + '|' + a[p.idx + k].id]; if (g != null) basis.push(g); }
        if (basis.length < 8) continue;
        const b = mw(basis);
        BIN.forEach(([lo, hi], i) => { const v = []; for (let k = lo - 1; k < hi && p.idx + k < a.length; k++) { const g = rueck[p.d + '|' + a[p.idx + k].id]; if (g != null) v.push(g - b); } if (v.length) out[i].push(mw(v)); });
    }
    return out;
}
const zeile = (name, out) => console.log(`    ${name.padEnd(30)}` + out.map(v => `${f(mw(v), 2)}`.padStart(7)).join('') + `   n ${out[0].length}`);
console.log('\n(B) Quali-Rückstand auf den Teamkollegen in %, Rennen nach der Rückkehr minus eigener Wert in Rennen 17–40 danach');
console.log('    (positiv = langsamer als später; 0,1 % ≈ 0,1 s auf 90 s). Ab 1983 (Quali-Zeiten vollständig)');
console.log('    Rennen'.padEnd(34) + BIN.map(([lo, hi]) => (lo === hi ? `${lo}` : `${lo}–${hi}`).padStart(7)).join(''));
const ab = p => starts[p.d][p.idx].y >= 1983;
for (const [lo, hi, name] of KL) zeile(name, kurve(pausen.filter(p => ab(p) && p.mon > lo && p.mon <= hi)));
console.log('  nach Erfahrung vor der Pause (Pause > 6 Monate) / Kontrolle normaler Winter gleicher Erfahrung:');
for (const [lo, hi] of [[1, 30], [31, 100], [101, 999]]) {
    zeile(`Pause, ${lo}–${hi === 999 ? '…' : hi} Starts davor`, kurve(pausen.filter(p => ab(p) && p.mon > 6 && p.erfahrung >= lo && p.erfahrung <= hi)));
    zeile(`Winter, ${lo}–${hi === 999 ? '…' : hi} Starts davor`, kurve(pausen.filter(p => ab(p) && p.mon <= 6 && p.erfahrung >= lo && p.erfahrung <= hi)));
}

// ── (C) Erfahrung: alle Jahre (Quali-Zeiten gibt es ab 1950 zu ≥ 93 %), nur Pausen > 12 Monate (= wo ROST ansetzt) ──
// Je Gruppe Rost in Rennen 1–8 und je Jahr über der 12-Monats-Grenze (Gruppen haben verschieden lange Pausen),
// gegen den normalen Winter gleicher Erfahrung. Dazu Basis VOR der Pause (Rennen −30…−1) als Gegenprobe:
// bindet mehr Fälle ein (kein Weiterfahren nach der Rückkehr nötig), trägt aber Alter/Karriereverlauf mit.
function rost18(p, vorher) {
    const a = starts[p.d], basis = [];
    if (vorher) { for (let k = 1; k <= 30 && p.idx - k >= 0; k++) { const g = rueck[p.d + '|' + a[p.idx - k].id]; if (g != null) basis.push(g); } }
    else for (let k = 16; k < 40 && p.idx + k < a.length; k++) { const g = rueck[p.d + '|' + a[p.idx + k].id]; if (g != null) basis.push(g); }
    if (basis.length < 8) return null;
    const v = []; for (let k = 0; k < 8 && p.idx + k < a.length; k++) { const g = rueck[p.d + '|' + a[p.idx + k].id]; if (g != null) v.push(g); }
    return v.length >= 3 ? mw(v) - mw(basis) : null;
}
console.log('\n(C) Quali-Rückstand Rennen 1–8 nach der Rückkehr (% auf den Teamkollegen), alle Jahre, Pause > 12 Monate, nach Erfahrung');
console.log('    minus normaler Winter gleicher Erfahrung. „je Jahr“ = geteilt durch mittlere (Pause − 12 Mon.)/12, Modell: 2,0 × Faktor');
for (const vorher of [false, true]) {
    console.log(`  Basis ${vorher ? 'Rennen −30…−1 vor der Pause' : 'Rennen 17–40 nach der Rückkehr'}:`);
    const reihe = [];
    for (const [lo, hi] of [[1, 30], [31, 100], [101, 999]]) {
        const w = pausen.filter(p => p.mon <= 6 && p.erfahrung >= lo && p.erfahrung <= hi).map(p => rost18(p, vorher)).filter(v => v != null);
        const ps = pausen.filter(p => p.mon > 12 && p.erfahrung >= lo && p.erfahrung <= hi).map(p => ({ p, r: rost18(p, vorher) })).filter(x => x.r != null);
        const r = ps.map(x => x.r - mw(w)), ueber = mw(ps.map(x => Math.min(3, (x.p.mon - 12) / 12)));
        reihe.push(mw(r) / ueber);
        console.log(`    ${lo}–${hi === 999 ? '…' : hi} Starts`.padEnd(20) + `Rost ${f(mw(r), 2)} ±${se(r).toFixed(2)} %  (n ${ps.length}, Winter n ${w.length}, Pause Ø ${mw(ps.map(x => x.p.mon)).toFixed(0)} Mon.)`.padEnd(68)
            + `je Jahr ${f(mw(r) / ueber, 2)} %   relativ zu 1–30: ${(mw(r) / ueber / reihe[0]).toFixed(2)}`);
    }
}
