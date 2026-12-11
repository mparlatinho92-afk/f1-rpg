/**
 * vertreter-real.js — reale Vertretungen aus F1DB (Grundlage Label „V“, 11.12.2026).
 *
 *   node tests/vertreter-real.js [--liste] [--von=1950] [--bis=2025]
 *
 * Muster je Saison und Konstrukteur (Meldung = Zeile in den Rennergebnissen, auch DNQ/DNS):
 *   Stammfahrer = beim ersten Saisonrennen des Teams gemeldet. Luecke = Teamrennen, in denen er fehlt.
 *   Vertreter   = Fahrer, der in der Luecke fuer das Team meldet und vor der Luecke in dieser Saison nicht fuer es fuhr.
 * Grund: Tod (REAL_FATAL_ACCIDENTS, Todesjahr = Saison) · Rueckkehr (kommt in der Saison zurueck: Verletzung,
 * Krankheit, Sperre) · Ende (kommt nicht zurueck: Entlassung, Wechsel, Karriereende durch Verletzung — nicht trennbar).
 * Ohne Indy 500. Indy-Fahrer und Teams mit nur einer Meldung im Jahr werden ignoriert.
 */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const P = path.join(__dirname, '..', 'f1db-json-splitted') + path.sep;
const R = require(P + 'f1db-races-race-results.json'), RA = require(P + 'f1db-races.json');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'data', 'fatal-accidents.js'), 'utf8') + ';this.F=REAL_FATAL_ACCIDENTS;', ctx);
const FATAL = ctx.F || {};
const arg = k => (process.argv.find(a => a.startsWith('--' + k + '=')) || '').split('=')[1];
const VON = parseInt(arg('von')) || 1950, BIS = parseInt(arg('bis')) || 2025, LISTE = process.argv.includes('--liste');

const races = RA.filter(r => !(r.grandPrixId === 'indianapolis' && r.year <= 1960) && r.year >= VON && r.year <= BIS);
const byRace = {}; R.forEach(e => (byRace[e.raceId] = byRace[e.raceId] || []).push(e));
const jahre = {}; races.forEach(r => (jahre[r.year] = jahre[r.year] || []).push(r));
const faelle = [];
for (const [y, rs] of Object.entries(jahre)) {
    rs.sort((a, b) => a.round - b.round);
    const teams = {};   // konstrukteur -> [ {i, fahrer:Set} ] je Rennen mit Meldung
    rs.forEach((r, i) => (byRace[r.id] || []).forEach(e => {
        const t = teams[e.constructorId] = teams[e.constructorId] || {};
        (t[i] = t[i] || new Set()).add(e.driverId);
    }));
    for (const [k, t] of Object.entries(teams)) {
        const idx = Object.keys(t).map(Number).sort((a, b) => a - b);
        if (idx.length < 2) continue;
        const erstes = t[idx[0]];
        for (const d of erstes) {
            const fehlt = idx.filter(i => !t[i].has(d));
            if (!fehlt.length) continue;
            const ersteLuecke = fehlt[0];
            const vorher = new Set(idx.filter(i => i < ersteLuecke).flatMap(i => [...t[i]]));
            const vertreter = [...new Set(fehlt.flatMap(i => [...t[i]]))].filter(x => !vorher.has(x));
            if (!vertreter.length) continue;
            const zurueck = idx.some(i => i > ersteLuecke && t[i].has(d));
            const tod = FATAL[d] && String(FATAL[d].tod || '').startsWith(String(y));
            const grund = tod ? 'Tod' : zurueck ? 'Rueckkehr' : 'Ende';
            faelle.push({ y: +y, k, d, grund, vertreter, ab: ersteLuecke + 1, n: rs.length,
                          luecke: fehlt.filter(i => !zurueck || i < Math.min(...idx.filter(j => j > ersteLuecke && t[j].has(d)))).length });
        }
    }
}
const dek = {};
for (const f of faelle) { const z = Math.floor(f.y / 10) * 10; (dek[z] = dek[z] || { Tod: 0, Rueckkehr: 0, Ende: 0, jahre: new Set(), dauer: [] }); dek[z][f.grund]++; dek[z].jahre.add(f.y); if (f.grund === 'Rueckkehr') dek[z].dauer.push(f.luecke); }
console.log('Dekade   Saisons   Tod   Rueckkehr (Ø Rennen weg)   Ende     — je Saison');
for (const [z, v] of Object.entries(dek)) {
    const n = Object.keys(jahre).filter(y => Math.floor(y / 10) * 10 === +z).length;
    const md = v.dauer.length ? (v.dauer.reduce((a, b) => a + b, 0) / v.dauer.length).toFixed(1) : '-';
    console.log(`${z}er   ${String(n).padStart(3)}     ${(v.Tod / n).toFixed(2)}   ${(v.Rueckkehr / n).toFixed(2)} (${md})              ${(v.Ende / n).toFixed(2)}`);
}
if (LISTE) for (const f of faelle) console.log(`${f.y} ${f.k}: ${f.d} fehlt ab R${f.ab}/${f.n} (${f.grund}${f.grund === 'Rueckkehr' ? ', ' + f.luecke + ' R.' : ''}) → ${f.vertreter.join(', ')}`);
