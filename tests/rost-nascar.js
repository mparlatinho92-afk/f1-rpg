/**
 * rost-nascar.js — Rost nach langer Pause in der NASCAR (20.12.2026), Gegenprobe zu rost-real.js (C): F1 hat nur 10 Rückkehrer
 * mit > 100 Starts. Gemessen im Cup, Pause = Monate ohne Rennen in Cup, Xfinity/Busch UND Trucks.
 * Daten: https://nascar.kylegrealis.com/{cup,nxs,truck}_series.parquet (Paket nascaR.data, Quelle DriverAverages.com), nicht im Repo.
 * Umwandeln in JSON: npm-Paket hyparquet + hyparquet-compressors, je Datei ein Array mit Season, Race, Start, Finish, Driver, Team, Status.
 * Aufruf: node tests/rost-nascar.js <Ordner mit *_series.json> [ab Jahr=1949]
 *
 * Maß: Perzentil im Feld × 100 (0 = vorn). Rost = Rennen 1–8 nach der Rückkehr minus Basis, positiv = langsamer, abzüglich
 * der gleichen Differenz nach einem normalen Winter bei gleicher Erfahrung. Ein Wert je Rückkehr, SE über die Rückkehrer.
 */
const fs = require('fs'), path = require('path');
const DIR = process.argv[2], AB = +process.argv[3] || 1949; if (!DIR) { console.log('Ordner mit cup_series.json, nxs_series.json, truck_series.json angeben'); process.exit(1); }
const lade = f => JSON.parse(fs.readFileSync(path.join(DIR, f + '_series.json'), 'utf8')), cup = lade('cup');
const norm = n => n.replace(/\s+/g, ' ').trim();
const letzte = rows => { const m = {}; for (const r of rows) m[r.Season] = Math.max(m[r.Season] || 0, r.Race); return m; };
const datum = (r, m) => r.Season + (1.5 + 9 * (m[r.Season] > 1 ? (r.Race - 1) / (m[r.Season] - 1) : 0)) / 12;   // Mitte Februar … November
const praxis = new Map();   // Fahrer → alle Renntage in den drei Serien
const merke = rows => { const m = letzte(rows); for (const r of rows) { r.t = datum(r, m); const k = norm(r.Driver); (praxis.get(k) || praxis.set(k, []).get(k)).push(r.t); } };
merke(cup); for (const f of ['nxs', 'truck']) merke(lade(f)); for (const a of praxis.values()) a.sort((x, y) => x - y);
// je Rennen Perzentile, dazu Abstand zu den Teamkollegen
const rennen = new Map(); for (const r of cup) { const k = r.Season + '/' + r.Race; (rennen.get(k) || rennen.set(k, []).get(k)).push(r); }
for (const l of rennen.values()) {
    const n = l.length, perz = (f, ok) => { const a = l.filter(ok).sort((x, y) => x[f] - y[f]); a.forEach((r, i) => r['p' + f] = a.length > 5 ? 100 * i / (a.length - 1) : null); };
    perz('Start', r => r.Start > 0); perz('Finish', r => r.Finish > 0 && /running/i.test(r.Status || ''));
    const team = {}; for (const r of l) if (r.Team) (team[r.Team] = team[r.Team] || []).push(r);
    for (const t of Object.values(team)) for (const r of t) { const a = t.filter(x => x !== r && x.pStart != null); r.tStart = r.pStart != null && a.length ? r.pStart - a.reduce((s, x) => s + x.pStart, 0) / a.length : null; }
}
const fahrer = new Map(); for (const r of cup) { const k = norm(r.Driver); (fahrer.get(k) || fahrer.set(k, []).get(k)).push(r); }
const mw = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN, se = a => { const m = mw(a); return a.length > 1 ? Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1) / a.length) : NaN; };
const mittel = (a, f, min) => { const v = a.map(r => r[f]).filter(x => x != null); return v.length >= min ? mw(v) : null; };
// Modell: Perzentil = Fahrer + Auto (Team × Saison), beide geschrumpft; Rest = wie gut der Fahrer an dem Tag gegen sein Können im Auto war.
// Damit zählen auch Rückkehrer, die das Team wechseln oder wenige Rennen im selben Auto haben.
for (const [ziel, rest] of [['pStart', 'mStart'], ['pFinish', 'mFinish']]) {
    const x = cup.filter(r => r[ziel] != null), F = new Map(), A = new Map(), ka = r => (r.Team || r.Car) + '/' + r.Season;
    for (let it = 0; it < 25; it++) for (const [M, k, N, kN, L] of [[A, ka, F, r => norm(r.Driver), 8], [F, r => norm(r.Driver), A, ka, 4]]) {
        const z = new Map(); for (const r of x) { const o = z.get(k(r)) || z.set(k(r), [0, 0]).get(k(r)); o[0] += r[ziel] - 50 - (N.get(kN(r)) || 0); o[1]++; }
        for (const [a, [sum, n]] of z) M.set(a, sum / (n + L));
    }
    for (const r of x) r[rest] = r[ziel] - 50 - (F.get(norm(r.Driver)) || 0) - (A.get(ka(r)) || 0);
}
// Ausreißer wie rost-konstanz.js: Unfall-Ausfall = 1, im Ziel ≥ 25 Perzentilpunkte schlechter als Fahrer + Auto erwarten lassen = 1, Technik-Ausfall zählt nicht
for (const r of cup) r.aus = /accident|crash|spin|spun|collision/i.test(r.Status || '') ? 100 : r.mFinish != null ? (r.mFinish > 25 ? 100 : 0) : null;
for (const r of cup) r.unf = /accident|crash|spin|spun|collision/i.test(r.Status || '') ? 100 : r.mFinish != null ? 0 : null;   // nur Unfälle: vom Pace-Rost unabhängig
const faelle = [];
for (const [name, l] of fahrer) {
    l.sort((a, b) => a.t - b.t); const pr = praxis.get(name);
    for (let i = 1; i < l.length; i++) {
        if (l[i].Season < AB) continue;
        let v = -Infinity; for (const t of pr) { if (t < l[i].t - 1e-6) v = t; else break; }   // letzter Start in irgendeiner Serie
        const mon = (l[i].t - v) * 12; if (mon < 2) continue;
        const f = { name, jahr: l[i].Season, mon, starts: i, d: {} }, team = l[i].Team;
        const frueh = l.slice(i, i + 8).filter(r => r.t < l[i].t + 1), gleich = r => r.Team && r.Team === team;
        for (const m of ['pStart', 'pFinish', 'tStart']) {
            // Basis nachher: Rennen 17–40 nach der Rückkehr im selben Team; vorher: 30 Rennen vor der Pause (nur Teamkollegen-Maß, Autos ändern sich)
            const a = mittel(m === 'tStart' ? frueh : frueh.filter(gleich), m, 3); if (a == null) continue;
            const nach = l.slice(i + 16, i + 40).filter(r => r.t < l[i].t + 2.5), b = mittel(m === 'tStart' ? nach : nach.filter(gleich), m, 5), c = mittel(l.slice(Math.max(0, i - 30), i), m, 5);
            if (b != null) f.d[m + ' nachher'] = a - b; if (c != null) f.d[m + ' vorher'] = a - c;
            if (b != null) f.d[m + ' R9-16'] = (mittel(l.slice(i + 8, i + 16).filter(r => m === 'tStart' || gleich(r)), m, 3) ?? NaN) - b;
        }
        for (const m of ['mStart', 'mFinish', 'aus', 'unf']) {   // Modellmaße: Basis Rennen 15–60 nach der Rückkehr bzw. 30 Rennen davor, Team egal
            const a = mittel(frueh, m, 2), b = mittel(l.slice(i + 14, i + 60).filter(r => r.t < l[i].t + 4), m, 4), c = mittel(l.slice(Math.max(0, i - 30), i), m, 4);
            if (a != null && b != null) f.d[m + ' nachher'] = a - b; if (a != null && c != null) f.d[m + ' vorher'] = a - c;
        }
        faelle.push(f);
    }
}
const GR = [['≤ 30', 1, 30], ['31–100', 31, 100], ['101–250', 101, 250], ['> 250', 251, 1e9], ['> 100', 101, 1e9], ['alle', 1, 1e9]];
const PAUSE = [['6–12 Mon.', 6, 12.01], ['> 12 Mon.', 12.01, 1e9], ['12–24', 12.01, 24], ['> 24', 24, 1e9]];
const MASS = [['pStart nachher', 'Startplatz, gleiches Team, Basis Rennen 17–40 danach'], ['pStart R9-16', '… Rennen 9–16 statt 1–8'], ['pFinish nachher', 'Ergebnis (nur im Ziel), gleiches Team, Basis danach'],
    ['mStart nachher', 'MODELL Startplatz, Fahrer und Auto getrennt, Basis Rennen 15–60 danach'], ['mStart vorher', 'MODELL Startplatz, Basis 30 Rennen vor der Pause'],
    ['mFinish nachher', 'MODELL Ergebnis im Ziel, Basis danach'], ['mFinish vorher', 'MODELL Ergebnis im Ziel, Basis vor der Pause'],
    ['tStart nachher', 'Startplatz gegen Teamkollegen, Basis danach'], ['tStart vorher', 'Startplatz gegen Teamkollegen, Basis 30 Rennen vor der Pause']];
console.log(`Cup ab ${AB}: ${cup.length} Starts, Rückkehrer nach > 12 Monaten ohne jedes NASCAR-Rennen: ${faelle.filter(f => f.mon > 12).length}`);
for (const [m, txt] of MASS) {
    console.log(`\n${txt}   (Perzentilpunkte, + = langsamer; minus Winter gleicher Erfahrung; n)`);
    console.log('  Starts davor  ' + PAUSE.map(p => p[0].padEnd(22)).join('') + 'Winter n');
    for (const [g, lo, hi] of GR) {
        const s = faelle.filter(f => f.starts >= lo && f.starts <= hi && Number.isFinite(f.d[m])), w = s.filter(f => f.mon >= 2 && f.mon < 6).map(f => f.d[m]);
        console.log('  ' + g.padEnd(14) + PAUSE.map(([, a, b]) => { const x = s.filter(f => f.mon >= a && f.mon < b).map(f => f.d[m]); return (x.length < 3 ? `– (${x.length})` : `${(mw(x) - mw(w)) >= 0 ? '+' : ''}${(mw(x) - mw(w)).toFixed(1)} ±${Math.hypot(se(x), se(w)).toFixed(1)} (${x.length})`).padEnd(22); }).join('') + w.length);
    }
}
// Altersverlauf herausrechnen: gleich erfahrene Fahrer, die im selben Zeitraum ohne Pause (nie > 6 Monate) durchfuhren.
// Rost = Verlust des Rückkehrers (Basis 30 Rennen vor der Pause) minus Verlust der Durchfahrer über gleich viele Jahre.
console.log('\nOHNE ALTERSVERLAUF: Basis vor der Pause, minus Durchfahrer gleicher Erfahrung über gleich lange Zeit (n Rückkehrer)');
console.log('  Starts davor  Startplatz            Ergebnis im Ziel      Ausreißer (%-Punkte)  davon nur Unfälle');
const GRK = GR.slice(0, 4), grp = n => GRK.findIndex(([, lo, hi]) => n >= lo && n <= hi), ver = { mStart: {}, mFinish: {}, aus: {}, unf: {} };
for (const l of fahrer.values()) for (let j = 1; j < l.length; j++) {
    if (l[j].Season < AB || l[j].Season === l[j - 1].Season) continue;   // je Saisonbeginn
    for (let g = 1; g <= 5; g++) {
        let e = j; while (e > 0 && l[e - 1].t > l[j].t - g - 0.05) e--;   // Ende der Vergleichsbasis g Jahre früher
        if (e < 4 || (l[j].t - l[e - 1].t) > g + 0.5) continue;
        let frei = true; for (let k = e; k <= j; k++) if (l[k].t - l[k - 1].t > 0.5) { frei = false; break; }
        if (!frei) continue;
        for (const m of ['mStart', 'mFinish', 'aus', 'unf']) { const x = mittel(l.slice(j, j + 8), m, 2), y = mittel(l.slice(Math.max(0, e - 30), e), m, 4); if (x != null && y != null) { const k = grp(e) + '/' + g; (ver[m][k] = ver[m][k] || []).push(x - y); } }
    }
}
for (const [g, lo, hi] of GR) console.log('  ' + g.padEnd(14) + ['mStart', 'mFinish', 'aus', 'unf'].map(m => {
    const x = faelle.filter(f => f.starts >= lo && f.starts <= hi && f.mon > 12 && Number.isFinite(f.d[m + ' vorher'])).map(f => { const k = ver[m][grp(f.starts) + '/' + Math.min(5, Math.max(1, Math.round(f.mon / 12)))]; return k && k.length >= 10 ? f.d[m + ' vorher'] - mw(k) : null; }).filter(x => x != null);
    return (x.length < 3 ? `– (${x.length})` : `${mw(x) >= 0 ? '+' : ''}${mw(x).toFixed(1)} ±${se(x).toFixed(1)} (${x.length})`).padEnd(22); }).join(''));
console.log('  Durchfahrer, Verlust Startplatz nach 1/2/3/4/5 Jahren: ' + GRK.map(([g], i) => g + ': ' + [1, 2, 3, 4, 5].map(y => { const k = ver.mStart[i + '/' + y]; return k ? mw(k).toFixed(1) : '–'; }).join(' / ')).join(' · '));
console.log('\nBeispiele > 100 Starts, > 12 Mon.: ' + faelle.filter(f => f.starts > 100 && f.mon > 12 && Number.isFinite(f.d['mStart vorher'])).map(f => `${f.name} ${f.jahr} (${f.mon.toFixed(0)} Mon., ${f.starts} St., ${f.d['mStart vorher'] > 0 ? '+' : ''}${f.d['mStart vorher'].toFixed(0)})`).join(' · '));
