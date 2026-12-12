/**
 * ex-top-real.js — „Top-Fahrer aus eigener Sicht“ an F1DB (Nutzer 12.12.2026), Grundlage fuer _exTopFahrer.
 *
 *   node tests/ex-top-real.js [--liste=1983] [--fahrer=alan-jones,martin-brundle]
 *
 * Je Saison und Fahrer: Meldungen M (auch DNQ/DNPQ/DNS/EX, ohne Indy 500), Punkte P, Quote P/M, hochgerechnet P/M × Kalender.
 * Wertbar ab M >= max(3, Kalender/4). Rang = Platz nach hochgerechneten Punkten unter den Wertbaren.
 * Top-Saison: P > 0 und (Rang <= 5  oder  Rang <= 2 × Konstrukteursrang des Hauptteams und Quote >= jedes wertbaren Teamkollegen).
 * Konstrukteursrang = Platz nach Summe der Fahrerpunkte des Teams in der Saison (nur Teams mit Punkten; ohne Punkte = letzter + 1).
 * Vergleich: altes Kriterium „GP-Sieger“ und Rueckkehrer 1980–95 (tests/rueckkehr-real.js).
 */
'use strict';
const path = require('path');
const P = path.join(__dirname, '..', 'f1db-json-splitted') + path.sep;
const R = require(P + 'f1db-races-race-results.json'), RA = require(P + 'f1db-races.json');
const arg = k => (process.argv.find(a => a.startsWith('--' + k + '=')) || '').split('=')[1];
const VOR = parseInt(arg('vorsprung')) || 0;   // Rang muss VOR Plaetze besser sein als 2 × Teamrang

const races = RA.filter(r => !(r.grandPrixId === 'indianapolis' && r.year <= 1960));
const yr = {}; races.forEach(r => yr[r.id] = r.year);
const kal = {}; races.forEach(r => kal[r.year] = (kal[r.year] || 0) + 1);
const S = {};   // S[y][d] = {m, p, wins, team:{k:m}}
R.forEach(e => {
    const y = yr[e.raceId]; if (!y) return;
    const s = (S[y] = S[y] || {})[e.driverId] = S[y][e.driverId] || { m: 0, p: 0, wins: 0, team: {} };
    s.m++; s.p += e.points || 0; if (e.positionText === '1') s.wins++;
    s.team[e.constructorId] = (s.team[e.constructorId] || 0) + 1;
});

const topJahre = {};   // d -> [Jahre]
const wertJahre = {};  // d -> [Jahre mit M >= min]
const siegJahr = {};   // d -> erstes Siegjahr
const liste = {};
for (const y of Object.keys(S).map(Number).sort((a, b) => a - b)) {
    const K = kal[y], min = Math.max(3, K / 4);
    const all = Object.entries(S[y]).map(([d, s]) => ({ d, ...s, haupt: Object.entries(s.team).sort((a, b) => b[1] - a[1])[0][0],
                                                         q: s.p / s.m, hoch: s.p / s.m * K }));
    all.forEach(x => { if (x.wins && siegJahr[x.d] == null) siegJahr[x.d] = y; });
    const teamPkt = {}; all.forEach(x => teamPkt[x.haupt] = (teamPkt[x.haupt] || 0) + x.p);
    const tRang = {}; Object.entries(teamPkt).filter(([, p]) => p > 0).sort((a, b) => b[1] - a[1]).forEach(([k], i) => tRang[k] = i + 1);
    const nT = Object.keys(tRang).length;
    const wb = all.filter(x => x.m >= min).sort((a, b) => b.hoch - a.hoch);
    wb.forEach((x, i) => x.rang = i + 1);
    for (const x of wb) {
        (wertJahre[x.d] = wertJahre[x.d] || []).push(y);
        if (!(x.p > 0)) continue;
        const tr = tRang[x.haupt] || nT + 1;
        const kolle = wb.filter(z => z !== x && z.haupt === x.haupt);
        const top = x.rang <= 5 || (x.rang <= 2 * tr - VOR && kolle.every(z => x.q >= z.q));
        if (top) (topJahre[x.d] = topJahre[x.d] || []).push(y);
        if (+arg('liste') === y) (liste[y] = liste[y] || []).push(`${x.d} R${x.rang} T${tr} ${x.p}P/${x.m}M${top ? ' ✓' : ''}`);
    }
}

// Je Dekade: aktive Fahrer (mind. 1 Meldung), die bis dahin Ex-Top sind — alt (Sieg) gegen neu
const dek = {};
for (const y of Object.keys(S).map(Number)) {
    const k = Math.floor(y / 10) * 10; dek[k] = dek[k] || { n: 0, alt: 0, neu: 0, jahre: 0 }; dek[k].jahre++;
    for (const d of Object.keys(S[y])) {
        dek[k].n++;
        if (siegJahr[d] != null && siegJahr[d] <= y) dek[k].alt++;
        if ((topJahre[d] || []).some(t => t <= y)) dek[k].neu++;
    }
}
console.log('Dekade   Fahrer-Saisons   Ex-Top alt (Sieger)   Ex-Top neu');
for (const [k, v] of Object.entries(dek)) console.log(`${k}er    ${String(v.n).padStart(5)}            ${(100 * v.alt / v.n).toFixed(0).padStart(3)} %               ${(100 * v.neu / v.n).toFixed(0).padStart(3)} %`);
const pruef = (arg('fahrer') || 'alan-jones,niki-lauda,john-watson,martin-brundle,derek-warwick,alain-prost,nigel-mansell,keke-rosberg,jacques-laffite,marc-surer').split(',');
for (const d of pruef) console.log(`  ${d}: Top-Saisons ${(topJahre[d] || []).join(' ') || '—'}  · Sieger ab ${siegJahr[d] ?? '—'}`);
for (const [y, l] of Object.entries(liste)) console.log(`${y}: ` + l.join(' · '));

// Gleitender Anteil wie weightedCareerAverage (letzte wertbare Saison ×4, ×3, ×2, aeltere ×1) bis einschliesslich Jahr y
const anteil = (d, y) => {
    const w = (wertJahre[d] || []).filter(j => j <= y); if (!w.length) return 0;
    let s = 0, g = 0;
    w.forEach((j, i) => { const f = w.length - 1 - i, gw = f === 0 ? 4 : f === 1 ? 3 : f === 2 ? 2 : 1; g += gw; if ((topJahre[d] || []).includes(j)) s += gw; });
    return s / g;
};
// Rueckkehrer 1980–95 im letzten Jahr vor der Pause, und Verteilung aller Abgaenge (letzte Saison vor >= 1 Jahr ohne Meldung)
for (const [d, y] of [['alan-jones', 1981], ['niki-lauda', 1979], ['john-watson', 1983], ['martin-brundle', 1989], ['derek-warwick', 1990], ['alain-prost', 1991], ['nigel-mansell', 1992]])
    console.log(`  Anteil ${d} ${y}: ${anteil(d, y).toFixed(2)}`);
const ab = [];
for (const y of Object.keys(S).map(Number)) { if (!S[y + 1] || y < 1960) continue;
    for (const d of Object.keys(S[y])) if (!S[y + 1][d] && (wertJahre[d] || []).includes(y)) ab.push(anteil(d, y)); }
for (const t of [0.25, 0.34, 0.5]) console.log(`  Abgaenge (wertbar, ab 1960, n ${ab.length}) mit Anteil >= ${t}: ${(100 * ab.filter(a => a >= t).length / ab.length).toFixed(0)} %`);
// Reale Rueckkehr nach >= 1 Jahr ohne Meldung, je Dekade (Abgangsjahr): alle / mit Ex-Top-Anteil >= 0,4 — Eichung COMEBACK_STAR_CHANCE
const rk = {};
for (const y of Object.keys(S).map(Number)) { if (!S[y + 1]) continue;
    const k = Math.floor(y / 10) * 10; rk[k] = rk[k] || { alle: 0, top: 0, abTop: 0, n: 0 }; rk[k].n++;
    for (const d of Object.keys(S[y])) {
        if (S[y + 1][d]) continue;
        const zur = Object.keys(S).map(Number).some(j => j > y + 1 && j <= y + 4 && S[j][d]);
        const top = anteil(d, y) >= 0.4;
        if (top) rk[k].abTop++;
        if (zur) { rk[k].alle++; if (top) rk[k].top++; }
    }
}
console.log('Rueckkehr in 2–4 Jahren je Saison (Abgangsjahr):  alle · Ex-Top >= 0,4 · Ex-Top-Abgaenge');
for (const [k, v] of Object.entries(rk)) console.log(`  ${k}er  ${(v.alle / v.n).toFixed(2)} · ${(v.top / v.n).toFixed(2)} · ${(v.abTop / v.n).toFixed(2)}`);
