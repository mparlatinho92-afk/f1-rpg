/**
 * strecken-tote-f1.js — Toedlichkeit je Strecke, nur F1-WM-Wochenenden (Nutzer 14.12.2026)
 *
 *   node tests/strecken-tote-f1.js [--a=20] [--alle] [--js]
 *
 * Todesfaelle: data/fatal-accidents.js (Motorsport Memorial), Serie Formel-1-WM, Rennen/Training/Qualifikation/Warm-up
 * (ohne Testfahrten), zugeordnet zum F1DB-Rennen desselben Jahres 0–8 Tage nach dem Unfall. Indy 500 (1950–60) getrennt —
 * im Spiel eigene Rate INDY_DEATH_RATE.
 * Erwartung je Rennen = Todesfaelle je GP-Wochenende des Jahrzehnts (Aera, Zahl der Rennen). Faktor je Strecke =
 * beobachtet / erwartet, geschrumpft (Gamma-Poisson) zum Mittel des Streckentyps mit Gewicht a erwarteten Todesfaellen:
 * (beob + a·Typ) / (erw + a). Typ je LAYOUT (f1db-races circuitType: Nordschleife und altes Spa ROAD, heute RACE); diese beiden
 * Orte sind als <id>-alt getrennt (vor 1980). Gewicht 20: die Log-Likelihood (--guete) steigt mit a bis unendlich — 24 Tote
 * belegen keine Unterschiede zwischen einzelnen Strecken, nur zwischen Typen. --js: Konstante STRECKEN_TOD fuer index.html.
 */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const P = path.join(__dirname, '..', 'f1db-json-splitted') + path.sep;
const RA = require(P + 'f1db-races.json'), CI = require(P + 'f1db-circuits.json');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'data', 'fatal-accidents.js'), 'utf8') + ';this.F=REAL_FATAL_ACCIDENTS;', ctx);
const arg = k => (process.argv.find(a => a.startsWith('--' + k + '=')) || '').split('=')[1];
const A = parseFloat(arg('a')) || 20;
const typ = {}; CI.forEach(c => typ[c.id] = c.type);
// Orte, an denen altes und neues Layout praktisch verschiedene Strecken sind (wie _streckenWert in index.html)
const ALT_BIS = { 'nurburgring': 1980, 'spa-francorchamps': 1980 };
const key = r => r.year < (ALT_BIS[r.circuitId] || 0) ? r.circuitId + '-alt' : r.circuitId;
RA.forEach(r => { if (r.year <= 2025) typ[key(r)] = r.circuitType === 'ROAD' && r.year >= 1980 ? 'RACE' : r.circuitType; });   // Sotschi (2014–21) ist keine Landstrasse im Sinn von Reims/Spa alt
const indy = r => r.grandPrixId === 'indianapolis' && r.year <= 1960;
const races = RA.filter(r => r.year <= 2025);
const tage = (a, b) => (new Date(b) - new Date(a)) / 864e5;
const tote = [], indyTote = [];
for (const [slug, v] of Object.entries(ctx.F)) {
    const istIndy = /500 Mile Sweepstakes/i.test(v.anlass) && /indianapolis/i.test(v.ort);
    if (!istIndy && !/formel-1-wm/i.test(v.serie)) continue;
    if (/test/i.test(v.art)) continue;
    const y = +v.unfall.slice(0, 4);
    // Indy: Training laeuft wochenlang vor dem Rennen (Mai) → Zuordnung ueber das Jahr
    const r = istIndy ? races.find(r => r.year === y && indy(r))
        : races.find(r => r.year === y && tage(v.unfall, r.date) >= 0 && tage(v.unfall, r.date) <= 8 && !indy(r));
    if (!r) { if (!istIndy) console.log(`  ohne Rennen: ${v.unfall} ${slug} (${v.ort}, ${v.art})`); continue; }
    (istIndy ? indyTote : tote).push({ slug, y, cid: key(r), art: v.art });
}
const indyRennen = races.filter(indy).length;
console.log(`Indy 500 1950–60: ${indyTote.length} Tote in ${indyRennen} Rennen = ${(indyTote.length / indyRennen).toFixed(3)} je Rennen (Spiel INDY_DEATH_RATE 0,636)`);
// Erwartung je Rennen: Tote je GP-Wochenende des Jahrzehnts
const gp = races.filter(r => !indy(r)), dek = {};
gp.forEach(r => { const z = Math.floor(r.year / 10) * 10; (dek[z] = dek[z] || { n: 0, t: 0 }).n++; });
tote.forEach(t => dek[Math.floor(t.y / 10) * 10].t++);
console.log('GP-Wochenenden: ' + Object.entries(dek).map(([z, d]) => `${z}er ${d.t}/${d.n}`).join(' · ') + ` — zusammen ${tote.length} Tote`);
const strecke = {};
gp.forEach(r => { const z = Math.floor(r.year / 10) * 10, g = strecke[key(r)] = strecke[key(r)] || { beob: 0, erw: 0, rennen: 0, namen: [] };
    g.erw += dek[z].t / dek[z].n; g.rennen++; });
tote.forEach(t => { strecke[t.cid].beob++; strecke[t.cid].namen.push(`${t.slug} ${t.y}`); });
const tm = {}; for (const [c, g] of Object.entries(strecke)) { const t = tm[typ[c]] = tm[typ[c]] || [0, 0]; t[0] += g.beob; t[1] += g.erw; }
const typM = {}; for (const [t, v] of Object.entries(tm)) typM[t] = v[0] / v[1];
console.log('Typ (beobachtet/erwartet): ' + Object.entries(tm).map(([t, v]) => `${t} ${v[0]}/${v[1].toFixed(1)} = ${(v[0] / v[1]).toFixed(2)}`).join(' · '));
const L = Object.entries(strecke).map(([c, g]) => ({ c, ...g, f: (g.beob + A * typM[typ[c]]) / (g.erw + A) })).sort((a, b) => b.f - a.f);
const zeig = process.argv.includes('--alle') ? L : L.filter(x => x.beob > 0 || x.rennen >= 25 || ['pescara', 'ain-diab', 'bahrain', 'monaco'].includes(x.c));
for (const x of zeig) console.log(`  ${x.c.padEnd(20)} ${x.f.toFixed(2)}  (${x.beob} Tote / ${x.erw.toFixed(2)} erwartet, ${x.rennen} Rennen, ${typ[x.c]})${x.namen.length ? ' — ' + x.namen.join(', ') : ''}`);
if (process.argv.includes('--guete')) {   // Log-Likelihood Gamma-Poisson je Gewicht a
    const lg = x => { let s = 0; while (x < 8) { s -= Math.log(x); x++; } return s + (x - 0.5) * Math.log(x) - x + 0.9189385 + 1 / (12 * x); };
    const ll = a => Object.entries(strecke).filter(([, g]) => g.erw).reduce((s, [c, g]) => { const k = a * typM[typ[c]];
        return s + lg(g.beob + k) - lg(k) + k * Math.log(a) - (g.beob + k) * Math.log(g.erw + a) + g.beob * Math.log(g.erw); }, 0);
    console.log('Log-Likelihood je Gewicht a: ' + [1, 3, 8, 20, 50, 1000].map(a => a + ': ' + ll(a).toFixed(2)).join(' · '));
}
if (process.argv.includes('--js')) {
    const out = {}; for (const id of [...CI.map(c => c.id), ...Object.keys(ALT_BIS).map(c => c + '-alt')]) { const g = strecke[id]; const m = typM[typ[id]] || 1;
        out[id] = Math.round((g ? (g.beob + A * m) / (g.erw + A) : m) * 100) / 100; }
    console.log('const STRECKEN_TOD = ' + JSON.stringify(out) + ';');
}
