/**
 * privatier-real.js — Wer ist wirklich Privatier, wer nur Ersatz? (Nutzer 12.12.2026, Andretti 1982)
 *
 *   node tests/privatier-real.js [--liste[=ersatz|abgang|zusatz|gemischt]] [--von=1950] [--bis=2025]
 *
 * Das Spiel macht je Konstrukteur und Saison die zwei Fahrer mit den meisten realen Meldungen zu Werksfahrern, alle
 * weiteren zu Privatiers mit eigenem Startplan (markPrivateers, DRIVER_STARTS). Diese „dritten Fahrer“ werden hier nach
 * F1DB eingeteilt (Meldung = Zeile in den Rennergebnissen, auch DNQ/DNS; ohne Indy 500). Nur Fahrer, deren Hauptteam der
 * Saison (meiste Meldungen) dieser Konstrukteur ist — so fuehrt das Spiel sie (Teamwechsler wie Daly 1982 zaehlen nicht doppelt):
 *   zusatz   — mindestens ein Rennen, in dem der Konstrukteur 3+ Wagen meldete und beide Werksfahrer dabei waren
 *              (echter dritter Wagen / Kundenwagen) → Privatier richtig
 *   ersatz   — fuhr nur, wenn ein Werksfahrer fehlte, nie neben beiden → Vertreter, kein Privatier (Andretti 1982)
 *   abgang   — ab dem ersten Teamrennen dabei, danach nicht mehr (Stammfahrer, der die Saison nicht beendete:
 *              Reutemann 1982) → eigentlich Werksfahrer mit fruehem Ende
 *   gemischt — Rest (z. B. Ersatz und einmal Zusatzwagen)
 */
'use strict';
const path = require('path');
const P = path.join(__dirname, '..', 'f1db-json-splitted') + path.sep;
const R = require(P + 'f1db-races-race-results.json'), RA = require(P + 'f1db-races.json');
// Geloest ueber data/vertretungen.js: Vertreter (v) und volle Saison (voll) — seit v0.9.21.83 Tod/Rueckkehr, seit v0.9.21.91 auch Abgang
const fs = require('fs'), vm = require('vm'); const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'data', 'vertretungen.js'), 'utf8') + ';this.V=VERTRETUNGEN;', ctx);
const VT = ctx.V || {};
const geloest = (y, d, art) => { const v = VT[y]; return !!v && (art === 'abgang' ? !!(v.voll && v.voll[d]) : !!(v.v && v.v[d])); };
const arg = k => (process.argv.find(a => a.startsWith('--' + k + '=')) || '').split('=')[1];
const VON = parseInt(arg('von')) || 1950, BIS = parseInt(arg('bis')) || 2025;
const LISTE = process.argv.find(a => a.startsWith('--liste'));
const LISTE_ART = LISTE && LISTE.includes('=') ? LISTE.split('=')[1] : null;

const races = RA.filter(r => !(r.grandPrixId === 'indianapolis' && r.year <= 1960) && r.year >= VON && r.year <= BIS);
const byRace = {}; R.forEach(e => (byRace[e.raceId] = byRace[e.raceId] || []).push(e));
const jahre = {}; races.forEach(r => (jahre[r.year] = jahre[r.year] || []).push(r));
const dek = {}, liste = [];
for (const [y, rs] of Object.entries(jahre)) {
    rs.sort((a, b) => a.round - b.round);
    const teams = {};   // k -> { i -> Set(fahrer) }
    rs.forEach((r, i) => (byRace[r.id] || []).forEach(e => {
        const t = teams[e.constructorId] = teams[e.constructorId] || {};
        (t[i] = t[i] || new Set()).add(e.driverId);
    }));
    // Das Spiel fuehrt jeden Fahrer je Saison bei EINEM Team (dem mit den meisten Meldungen) — nur dort kann er Privatier werden
    const haupt = {}; { const c = {}; for (const [k, t] of Object.entries(teams)) for (const set of Object.values(t)) for (const d of set)
        (c[d] = c[d] || {})[k] = (c[d][k] || 0) + 1;
        for (const [d, m] of Object.entries(c)) haupt[d] = Object.entries(m).sort((a, b) => b[1] - a[1])[0][0]; }
    for (const [k, t] of Object.entries(teams)) {
        const idx = Object.keys(t).map(Number).sort((a, b) => a - b);
        const n = {}; idx.forEach(i => t[i].forEach(d => n[d] = (n[d] || 0) + 1));
        const rang = Object.keys(n).sort((a, b) => n[b] - n[a]);
        if (rang.length < 3) continue;
        const werk = rang.slice(0, 2);
        for (const d of rang.slice(2).filter(d => haupt[d] === k)) {
            const meine = idx.filter(i => t[i].has(d));
            const neben = meine.filter(i => werk.every(w => t[i].has(w)) && t[i].size >= 3).length;
            const fehlt = meine.filter(i => werk.some(w => !t[i].has(w))).length;
            const abgang = meine[0] === idx[0] && meine.every((i, j) => i === idx[j]) && meine.length < idx.length;
            const art = abgang ? 'abgang' : neben > 0 && fehlt === 0 ? 'zusatz' : neben === 0 ? 'ersatz' : 'gemischt';
            const z = Math.floor(y / 10) * 10, g = dek[z] = dek[z] || { zusatz: 0, ersatz: 0, abgang: 0, gemischt: 0, geloest: 0 };
            const ok = (art === 'ersatz' || art === 'abgang') && geloest(y, d, art);
            g[art]++; if (ok) g.geloest++;
            liste.push({ y: +y, k, d, art: art + (ok ? ' (geloest)' : ''), m: meine.length, von: idx.length, werk });
        }
    }
}
console.log('Dekade   dritte Fahrer   zusatz   ersatz   abgang   gemischt   davon geloest (data/vertretungen.js)   offen falsch als Privatier');
const sum = { zusatz: 0, ersatz: 0, abgang: 0, gemischt: 0, geloest: 0 };
for (const [z, g] of Object.entries(dek)) {
    const n = g.zusatz + g.ersatz + g.abgang + g.gemischt;
    Object.keys(sum).forEach(k => sum[k] += g[k]);
    const off = g.ersatz + g.abgang - g.geloest;
    console.log(`${z}er   ${String(n).padStart(5)}        ${String(g.zusatz).padStart(5)}    ${String(g.ersatz).padStart(5)}    ${String(g.abgang).padStart(5)}    ${String(g.gemischt).padStart(5)}      ${String(g.geloest).padStart(5)}                  ${String(off).padStart(4)} (${(100 * off / n).toFixed(0)} %)`);
}
const N = sum.zusatz + sum.ersatz + sum.abgang + sum.gemischt;
const OFF = sum.ersatz + sum.abgang - sum.geloest;
console.log(`gesamt  ${String(N).padStart(5)}        ${String(sum.zusatz).padStart(5)}    ${String(sum.ersatz).padStart(5)}    ${String(sum.abgang).padStart(5)}    ${String(sum.gemischt).padStart(5)}      ${String(sum.geloest).padStart(5)}                  ${String(OFF).padStart(4)} (${(100 * OFF / N).toFixed(0)} %)`);
if (LISTE) for (const f of liste.filter(f => !LISTE_ART || f.art.startsWith(LISTE_ART)))
    console.log(`${f.y} ${f.k}: ${f.d} ${f.art} (${f.m} von ${f.von} Teamrennen; Werk ${f.werk.join(', ')})`);
