/**
 * strecken-unfaelle-real.js — Beeinflusst die Strecke die Unfallhaeufigkeit? (Sheet 13.12.2026, „Regen und Strecke“)
 *
 *   node tests/strecken-unfaelle-real.js [--min=8] [--alle] [--von=1950] [--bis=2025]
 *   node tests/strecken-unfaelle-real.js --js     Konstante STRECKEN_UNFALL fuer index.html (alle F1DB-Strecken, Prior = Typ-Mittel)
 *
 * F1DB, ohne Indy 500, nur trockene Rennen (WET_RACE_IDS aus data/f1db.js; Regen ist im Spiel schon RAIN_ACC_FACTOR).
 * Unfall = Ausfallgrund Accident / Collision / Spun off / Spin (auch „… damage“, „Fatal …“). Je Rennen:
 * Unfaelle je Starter geteilt durch den Mittelwert der Saison (selber Kalender, Nutzer) → Faktor je Strecke, gewichtet
 * nach Startern. Stabilitaet: Faktor aus geraden gegen ungerade Jahre (Korrelation); geschrumpft (Empirical Bayes,
 * Prior = 1 mit Gewicht K Startern), damit wenig gefahrene Strecken nicht wild ausschlagen.
 */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const P = path.join(__dirname, '..', 'f1db-json-splitted') + path.sep;
const R = require(P + 'f1db-races-race-results.json'), RA = require(P + 'f1db-races.json');
const src = fs.readFileSync(path.join(__dirname, '..', 'data', 'f1db.js'), 'utf8');
const zeile = src.split('\n').find(l => l.includes('const WET_RACE_IDS'));
const ctx = {}; vm.createContext(ctx); vm.runInContext(zeile.trim() + ';this.W=WET_RACE_IDS;', ctx);
const WET = ctx.W;
const arg = k => (process.argv.find(a => a.startsWith('--' + k + '=')) || '').split('=')[1];
const VON = parseInt(arg('von')) || 1950, BIS = parseInt(arg('bis')) || 2025, MIN = parseInt(arg('min')) || 8;
const K = 400;   // Schrumpf-Gewicht in Startern
const UNF = /accident|collision|spun|spin/i, NICHT = /practice|qualifying|warm-up|support/i;
const races = RA.filter(r => !(r.grandPrixId === 'indianapolis' && r.year <= 1960) && r.year >= VON && r.year <= BIS && !WET.has(r.id));
const by = {}; R.forEach(e => (by[e.raceId] = by[e.raceId] || []).push(e));
const NS = /^(DNQ|DNPQ|DNS|EX|DNP)$/;
const proRennen = races.map(r => {
    const st = (by[r.id] || []).filter(e => !NS.test(String(e.positionText)));
    const u = st.filter(e => UNF.test(e.reasonRetired || '') && !NICHT.test(e.reasonRetired || '')).length;
    return { r, n: st.length, u };
}).filter(x => x.n > 0);
const saison = {}; proRennen.forEach(x => { const s = saison[x.r.year] = saison[x.r.year] || [0, 0]; s[0] += x.u; s[1] += x.n; });
// Nordschleife (bis 1976) und GP-Kurs getrennt (wie _streckenWert in index.html); in Spa ist der Unterschied zu klein (z −1,3)
const ALT_BIS = { 'nurburgring': 1980 };
const key = r => r.year < (ALT_BIS[r.circuitId] || 0) ? r.circuitId + '-alt' : r.circuitId;
const strecke = {}, tm = {};   // tm: Typ-Mittel je LAYOUT (f1db-races circuitType), nicht je heutigem Streckentyp
proRennen.forEach(x => {
    const s = saison[x.r.year], erw = x.n * s[0] / s[1];   // erwartete Unfaelle bei Saisonmittel
    const t = tm[x.r.circuitType] = tm[x.r.circuitType] || [0, 0]; t[0] += x.u; t[1] += erw;
    const g = strecke[key(x.r)] = strecke[key(x.r)] || { u: 0, e: 0, n: 0, rennen: 0, g: [0, 0], ug: [0, 0], jahre: new Set() };
    g.u += x.u; g.e += erw; g.n += x.n; g.rennen++; g.jahre.add(x.r.year);
    const h = x.r.year % 2; g.ug[h] += x.u; g.g[h] += erw;
});
const liste = Object.entries(strecke).filter(([, g]) => g.rennen >= MIN).map(([c, g]) => ({
    c, roh: g.u / g.e, schrumpf: (g.u + K * (g.e / g.n)) / (g.e + K * (g.e / g.n)), rennen: g.rennen, u: g.u, e: g.e,
    gerade: g.g[0] ? g.ug[0] / g.g[0] : null, ungerade: g.g[1] ? g.ug[1] / g.g[1] : null,
    von: Math.min(...g.jahre), bis: Math.max(...g.jahre)
})).sort((a, b) => b.schrumpf - a.schrumpf);
// Stabilitaet: Korrelation gerade/ungerade Jahre (nur Strecken mit beiden Haelften)
const paare = liste.filter(x => x.gerade != null && x.ungerade != null && strecke[x.c].g[0] > 3 && strecke[x.c].g[1] > 3);
const kor = (a, b) => { const n = a.length, ma = a.reduce((s, x) => s + x, 0) / n, mb = b.reduce((s, x) => s + x, 0) / n;
    let sab = 0, saa = 0, sbb = 0; for (let i = 0; i < n; i++) { sab += (a[i] - ma) * (b[i] - mb); saa += (a[i] - ma) ** 2; sbb += (b[i] - mb) ** 2; }
    return sab / Math.sqrt(saa * sbb); };
console.log(`Trockene Rennen ${proRennen.length}, Strecken mit ≥ ${MIN} Rennen: ${liste.length}. Stabilitaet gerade/ungerade Jahre: r = ${kor(paare.map(x => x.gerade), paare.map(x => x.ungerade)).toFixed(2)} (n ${paare.length})`);
const streu = liste.map(x => x.schrumpf); streu.sort((a, b) => a - b);
console.log(`Faktor geschrumpft: min ${streu[0].toFixed(2)} · 10 % ${streu[Math.floor(streu.length * 0.1)].toFixed(2)} · Median ${streu[Math.floor(streu.length / 2)].toFixed(2)} · 90 % ${streu[Math.floor(streu.length * 0.9)].toFixed(2)} · max ${streu[streu.length - 1].toFixed(2)}`);
const zeig = process.argv.includes('--alle') ? liste : [...liste.slice(0, 12), null, ...liste.slice(-8)];
for (const x of zeig) {
    if (!x) { console.log('  …'); continue; }
    console.log(`  ${x.c.padEnd(22)} ${x.schrumpf.toFixed(2)} (roh ${x.roh.toFixed(2)}, ${x.u}/${x.e.toFixed(0)} erwartet, ${x.rennen} Rennen ${x.von}–${x.bis}; gerade ${x.gerade != null ? x.gerade.toFixed(2) : '–'} / ungerade ${x.ungerade != null ? x.ungerade.toFixed(2) : '–'})`);
}
// Typ-Mittel (F1DB circuits.type: STREET / RACE / ROAD) als Prior; --js schreibt die Konstante fuer index.html
const CI = require(P + 'f1db-circuits.json'), typ = {}; CI.forEach(c => typ[c.id] = c.type); typ['nurburgring-alt'] = 'ROAD';
const typMittel = {}; for (const [t, v] of Object.entries(tm)) typMittel[t] = v[0] / v[1];
console.log('Typ-Mittel: ' + Object.entries(typMittel).map(([t, v]) => `${t} ${v.toFixed(2)}`).join(' · '));
if (process.argv.includes('--js')) {
    const out = {};
    for (const id of Object.keys(typ)) {
        const g = strecke[id], prior = typMittel[typ[id]] || 1;
        const f = g ? (g.u + K * (g.e / g.n) * prior) / (g.e + K * (g.e / g.n)) : prior;
        out[id] = Math.round(f * 100) / 100;
    }
    console.log('const STRECKEN_UNFALL = ' + JSON.stringify(out) + ';');
}
