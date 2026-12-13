/**
 * cockpit-luecke.js — Faehrt ein Team nach dem Wegfall eines Fahrers kurzfristig mit einem Wagen weniger? (Nutzer 13.12.2026)
 *
 *   node tests/cockpit-luecke.js [--liste] [--alle] [--von=1950] [--bis=2025]
 *   Standard nur Stammfahrer (≥ 3 Teamrennen bis zum Ausfall, davon ≥ 80 % gemeldet); --alle jeder Wegfall.
 *
 * F1DB, Meldung = Zeile in den Rennergebnissen (auch DNQ/DNS), ohne Indy 500. Je Saison und Konstrukteur:
 *   Ausfall = Fahrer meldet in Rennen i fuer das Team, im naechsten Teamrennen nicht (Saisonstart zaehlt nicht).
 *   Referenz = Wagenzahl des Teams im letzten Rennen mit ihm. Kurz = Teamrennen danach mit weniger Wagen als die Referenz.
 *   Laenge = aufeinanderfolgende kurze Teamrennen ab dem ersten Rennen ohne ihn (0 = sofort ersetzt).
 * Grund: Tod (REAL_FATAL_ACCIDENTS) · Rueckkehr (meldet spaeter in der Saison wieder fuers Team) · Ende.
 * Ausfaelle, nach denen das Team die Saison nicht mehr meldet, zaehlen nicht (kein Teamrennen danach).
 * „Leer bis Saisonende“ = die Luecke reicht bis zum letzten Teamrennen.
 */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const P = path.join(__dirname, '..', 'f1db-json-splitted') + path.sep;
const R = require(P + 'f1db-races-race-results.json'), RA = require(P + 'f1db-races.json');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'data', 'fatal-accidents.js'), 'utf8') + ';this.F=REAL_FATAL_ACCIDENTS;', ctx);
const FATAL = ctx.F || {};
const arg = k => (process.argv.find(a => a.startsWith('--' + k + '=')) || '').split('=')[1];
const VON = parseInt(arg('von')) || 1950, BIS = parseInt(arg('bis')) || 2025, LISTE = process.argv.includes('--liste'), ALLE = process.argv.includes('--alle');

const races = RA.filter(r => !(r.grandPrixId === 'indianapolis' && r.year <= 1960) && r.year >= VON && r.year <= BIS);
const byRace = {}; R.forEach(e => (byRace[e.raceId] = byRace[e.raceId] || []).push(e));
const jahre = {}; races.forEach(r => (jahre[r.year] = jahre[r.year] || []).push(r));
const dek = {}, liste = [];
const neu = () => ({ glen: { Tod: [], Rueckkehr: [], Ende: [] }, n: 0, kurz: 0, len: [], bisEnde: 0, grund: { Tod: [0, 0], Rueckkehr: [0, 0], Ende: [0, 0] }, ref: { 1: [0, 0], 2: [0, 0], 3: [0, 0] }, saisons: 0 });
for (const [y, rs] of Object.entries(jahre)) {
    rs.sort((a, b) => a.round - b.round);
    const z = Math.floor(y / 10) * 10, g = dek[z] = dek[z] || neu(); g.saisons++;
    const teams = {};
    rs.forEach((r, i) => (byRace[r.id] || []).forEach(e => {
        const t = teams[e.constructorId] = teams[e.constructorId] || {};
        (t[i] = t[i] || new Set()).add(e.driverId);
    }));
    for (const [k, t] of Object.entries(teams)) {
        const idx = Object.keys(t).map(Number).sort((a, b) => a - b);
        for (let j = 0; j < idx.length - 1; j++) {
            const vor = t[idx[j]], nach = t[idx[j + 1]];
            for (const d of vor) {
                if (nach.has(d)) continue;
                // Stammfahrer (Standard): mindestens 3 Teamrennen bis hier und ≥ 80 % davon — sonst sind es geplante
                // Einmal-Wagen (50er–70er), deren „Wegfall“ kein Ausfall ist. --alle zaehlt jeden.
                const bis = idx.slice(0, j + 1), mit = bis.filter(i => t[i].has(d)).length;
                if (!ALLE && (mit < 3 || mit < 0.8 * bis.length)) continue;
                const ref = vor.size;
                let len = 0, m = j + 1;
                while (m < idx.length && !t[idx[m]].has(d) && t[idx[m]].size < ref) { len++; m++; }
                // Luecke des Fahrers bis Saisonende ohne Rueckkehr und durchgehend kurz?
                const zurueck = idx.slice(j + 1).some(i => t[i].has(d));
                const bisEnde = m === idx.length;
                const tod = FATAL[d] && String(FATAL[d].tod || '').startsWith(String(y));
                const grund = tod ? 'Tod' : zurueck ? 'Rueckkehr' : 'Ende';
                g.n++; g.grund[grund][0]++;
                const rk = Math.min(ref, 3); g.ref[rk][0]++;
                g.glen[grund].push(len);
                if (len > 0) { g.kurz++; g.len.push(len); g.grund[grund][1]++; g.ref[rk][1]++; if (bisEnde) g.bisEnde++; }
                if (LISTE && len > 0) liste.push(`${y} ${k}: ${d} weg nach R${idx[j] + 1} (${grund}), ${ref} → ${t[idx[j + 1]].size} Wagen, ${len} R. kurz${bisEnde ? ' bis Saisonende' : ''}`);
            }
        }
    }
}
const pz = (a, b) => b ? `${(100 * a / b).toFixed(0).padStart(3)} %` : '   –';
const verteil = l => { const a = l.filter(x => x === 1).length, b = l.filter(x => x === 2 || x === 3).length; return `1 R. ${pz(a, l.length)} · 2–3 ${pz(b, l.length)} · 4+ ${pz(l.length - a - b, l.length)}`; };
console.log('Dekade  Ausfaelle/Saison  davon Team kurz   Ø Laenge  Verteilung Laenge              bis Saisonende   nach Grund kurz (Tod · Rueckkehr · Ende)      nach Wagenzahl vorher (1 · 2 · 3+)');
const sum = neu();
for (const [z, g] of Object.entries(dek)) {
    sum.n += g.n; sum.kurz += g.kurz; sum.len.push(...g.len); sum.bisEnde += g.bisEnde; sum.saisons += g.saisons;
    for (const q of ['Tod', 'Rueckkehr', 'Ende']) g.grund[q].forEach((x, i) => sum.grund[q][i] += x);
    for (const q of [1, 2, 3]) g.ref[q].forEach((x, i) => sum.ref[q][i] += x);
}
for (const [z, g] of [...Object.entries(dek), ['gesamt', sum]]) {
    const ml = g.len.length ? (g.len.reduce((a, b) => a + b, 0) / g.len.length).toFixed(1) : '-';
    console.log(`${String(z).padEnd(6)}  ${(g.n / g.saisons).toFixed(1).padStart(5)}             ${pz(g.kurz, g.n)}          ${ml.padStart(4)}     ${verteil(g.len)}   ${pz(g.bisEnde, g.kurz)}          `
        + `${pz(g.grund.Tod[1], g.grund.Tod[0])} · ${pz(g.grund.Rueckkehr[1], g.grund.Rueckkehr[0])} · ${pz(g.grund.Ende[1], g.grund.Ende[0])}`
        + `      ${pz(g.ref[1][1], g.ref[1][0])} · ${pz(g.ref[2][1], g.ref[2][0])} · ${pz(g.ref[3][1], g.ref[3][0])}`);
}
if (LISTE) liste.forEach(l => console.log(l));
// Je Dekade und Grund: n · Anteil kurz · Laengen der kurzen Faelle (1 / 2–3 / 4+) — Grundlage fuer die Spiel-Konstante
console.log('\nDekade   Tod: n kurz Ø            Rueckkehr: n kurz Ø       Ende: n kurz Ø');
for (const [z, g] of Object.entries(dek)) {
    const f = l => { const k = l.filter(x => x > 0); return `${String(l.length).padStart(3)} ${pz(k.length, l.length)} ${k.length ? (k.reduce((a, b) => a + b, 0) / k.length).toFixed(1) : '-'}`.padEnd(22); };
    console.log(`${z}er   ${f(g.glen.Tod)}   ${f(g.glen.Rueckkehr)}   ${f(g.glen.Ende)}`);
}
