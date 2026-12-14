/**
 * strecken-tote-f1.js — Toedlichkeit je Strecke, nur F1-WM-Wochenenden (Nutzer 14.12.2026)
 *
 *   node tests/strecken-tote-f1.js [--a=3] [--alle] [--js]
 *
 * Todesfaelle: data/fatal-accidents.js (Motorsport Memorial), Serie Formel-1-WM, Rennen/Training/Qualifikation/Warm-up
 * (ohne Testfahrten), zugeordnet zum F1DB-Rennen desselben Jahres 0–8 Tage nach dem Unfall. Indy 500 (1950–60) getrennt —
 * im Spiel eigene Rate INDY_DEATH_RATE.
 * Erwartung je Rennen = Todesfaelle je GP-Wochenende des Jahrzehnts (Aera, Zahl der Rennen). Faktor je Strecke =
 * beobachtet / erwartet, geschrumpft (Gamma-Poisson) zum Mittel des Streckentyps (F1DB STREET/RACE/ROAD) mit Gewicht a
 * erwarteten Todesfaellen: (beob + a·Typ) / (erw + a). Einmalige Strecken (Pescara 0, Ain Diab 1 in je 1 Rennen) bleiben
 * dadurch nahe am Typ. --js: Konstante STRECKEN_TOD fuer index.html.
 */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const P = path.join(__dirname, '..', 'f1db-json-splitted') + path.sep;
const RA = require(P + 'f1db-races.json'), CI = require(P + 'f1db-circuits.json');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'data', 'fatal-accidents.js'), 'utf8') + ';this.F=REAL_FATAL_ACCIDENTS;', ctx);
const arg = k => (process.argv.find(a => a.startsWith('--' + k + '=')) || '').split('=')[1];
const A = parseFloat(arg('a')) || 3;
const typ = {}; CI.forEach(c => typ[c.id] = c.type);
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
    (istIndy ? indyTote : tote).push({ slug, y, cid: r.circuitId, art: v.art });
}
const indyRennen = races.filter(indy).length;
console.log(`Indy 500 1950–60: ${indyTote.length} Tote in ${indyRennen} Rennen = ${(indyTote.length / indyRennen).toFixed(3)} je Rennen (Spiel INDY_DEATH_RATE 0,636)`);
// Erwartung je Rennen: Tote je GP-Wochenende des Jahrzehnts
const gp = races.filter(r => !indy(r)), dek = {};
gp.forEach(r => { const z = Math.floor(r.year / 10) * 10; (dek[z] = dek[z] || { n: 0, t: 0 }).n++; });
tote.forEach(t => dek[Math.floor(t.y / 10) * 10].t++);
console.log('GP-Wochenenden: ' + Object.entries(dek).map(([z, d]) => `${z}er ${d.t}/${d.n}`).join(' · ') + ` — zusammen ${tote.length} Tote`);
const strecke = {};
gp.forEach(r => { const z = Math.floor(r.year / 10) * 10, g = strecke[r.circuitId] = strecke[r.circuitId] || { beob: 0, erw: 0, rennen: 0, namen: [] };
    g.erw += dek[z].t / dek[z].n; g.rennen++; });
tote.forEach(t => { strecke[t.cid].beob++; strecke[t.cid].namen.push(`${t.slug} ${t.y}`); });
const tm = {}; for (const [c, g] of Object.entries(strecke)) { const t = tm[typ[c]] = tm[typ[c]] || [0, 0]; t[0] += g.beob; t[1] += g.erw; }
const typM = {}; for (const [t, v] of Object.entries(tm)) typM[t] = v[0] / v[1];
console.log('Typ (beobachtet/erwartet): ' + Object.entries(tm).map(([t, v]) => `${t} ${v[0]}/${v[1].toFixed(1)} = ${(v[0] / v[1]).toFixed(2)}`).join(' · '));
const L = Object.entries(strecke).map(([c, g]) => ({ c, ...g, f: (g.beob + A * typM[typ[c]]) / (g.erw + A) })).sort((a, b) => b.f - a.f);
const zeig = process.argv.includes('--alle') ? L : L.filter(x => x.beob > 0 || x.rennen >= 25 || ['pescara', 'ain-diab', 'bahrain', 'monaco'].includes(x.c));
for (const x of zeig) console.log(`  ${x.c.padEnd(20)} ${x.f.toFixed(2)}  (${x.beob} Tote / ${x.erw.toFixed(2)} erwartet, ${x.rennen} Rennen, ${typ[x.c]})${x.namen.length ? ' — ' + x.namen.join(', ') : ''}`);
if (process.argv.includes('--js')) {
    const out = {}; for (const c of CI) { const g = strecke[c.id]; const m = typM[c.type] || 1;
        out[c.id] = Math.round((g ? (g.beob + A * m) / (g.erw + A) : m) * 100) / 100; }
    console.log('const STRECKEN_TOD = ' + JSON.stringify(out) + ';');
}
