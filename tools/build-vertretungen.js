/**
 * build-vertretungen.js — erzeugt data/vertretungen.js aus F1DB (Label „V“, 11.12.2026).
 *
 *   node tools/build-vertretungen.js
 *
 * Reale Teilsaisons, deren Grund im Spiel nicht von selbst eintritt (Tod, Verletzung/Krankheit mit Rueckkehr),
 * sollen nicht als Plan uebernommen werden: Villeneuve 1982 fuhr real 5 Rennen, weil er in Zolder starb — im Spiel
 * stirbt er (wenn ueberhaupt) nach eigenem Wurf. Muster wie tests/vertreter-real.js:
 *   Stammfahrer = beim ersten Saisonrennen des Teams gemeldet; Luecke = Teamrennen ohne ihn;
 *   Vertreter = meldet in der Luecke fuer das Team, vorher in der Saison nicht.
 * Nur Grund „Tod“ (REAL_FATAL_ACCIDENTS) und „Rueckkehr“ (kommt in der Saison zurueck). „Ende“ (Entlassung,
 * Wechsel, Karriereende) bleibt Realplan — dort ist die Teilsaison eine Entscheidung, keine Zufallsfolge.
 *
 * Ausgabe je Saison:
 *   voll:  { stammSlug: teamSlug }                  → im Spiel volle Saison (DRIVER_STARTS = 0)
 *   v:     { vertreterSlug: {team, fuer, grund} }   → nur Vertreter: zu Saisonbeginn im Pool, springt fuer sein
 *                                                     Team zuerst ein (nur wer ALLE Meldungen des Jahres so hatte)
 *   wagen: { teamSlug: k }                          → k Rennen der Luecke hatte das Team einen Wagen weniger als
 *                                                     zu Saisonbeginn → in TEAM_CARS k Rennen eine Stufe hoeher
 */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const P = path.join(ROOT, 'f1db-json-splitted') + path.sep;
const R = require(P + 'f1db-races-race-results.json'), RA = require(P + 'f1db-races.json');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'data', 'fatal-accidents.js'), 'utf8') + ';this.F=REAL_FATAL_ACCIDENTS;', ctx);
const FATAL = ctx.F || {};

const races = RA.filter(r => !(r.grandPrixId === 'indianapolis' && r.year <= 1960));
const byRace = {}; R.forEach(e => (byRace[e.raceId] = byRace[e.raceId] || []).push(e));
const jahre = {}; races.forEach(r => (jahre[r.year] = jahre[r.year] || []).push(r));
const out = {};
let nVoll = 0, nV = 0, nWagen = 0;
for (const [y, rs] of Object.entries(jahre)) {
    rs.sort((a, b) => a.round - b.round);
    const teams = {}, meldungen = {};   // meldungen: fahrer -> [{k, i}]
    rs.forEach((r, i) => (byRace[r.id] || []).forEach(e => {
        const t = teams[e.constructorId] = teams[e.constructorId] || {};
        (t[i] = t[i] || new Set()).add(e.driverId);
        (meldungen[e.driverId] = meldungen[e.driverId] || []).push({ k: e.constructorId, i });
    }));
    const jahr = { voll: {}, v: {}, wagen: {} };
    const vKand = {};   // fahrer -> Set der (k|i) als Vertreter
    for (const [k, t] of Object.entries(teams)) {
        const idx = Object.keys(t).map(Number).sort((a, b) => a - b);
        if (idx.length < 2) continue;
        const c0 = t[idx[0]].size;
        const wagenRennen = new Set();
        for (const d of t[idx[0]]) {
            const fehlt = idx.filter(i => !t[i].has(d));
            if (!fehlt.length) continue;
            const ab = fehlt[0];
            const zurueckBei = idx.find(i => i > ab && t[i].has(d));
            const tod = FATAL[d] && String(FATAL[d].tod || '').startsWith(String(y));
            const grund = tod ? 'Tod' : zurueckBei != null ? 'Rueckkehr' : null;
            if (!grund) continue;
            const luecke = fehlt.filter(i => zurueckBei == null || i < zurueckBei);
            const vorher = new Set(idx.filter(i => i < ab).flatMap(i => [...t[i]]));
            const vertreter = [...new Set(luecke.flatMap(i => [...t[i]]))].filter(x => !vorher.has(x));
            if (!vertreter.length && !luecke.some(i => t[i].size < c0)) continue;
            jahr.voll[d] = k;
            for (const x of vertreter) {
                vKand[x] = vKand[x] || { k, fuer: d, grund, set: new Set() };
                luecke.filter(i => t[i].has(x)).forEach(i => vKand[x].set.add(k + '|' + i));
            }
            luecke.filter(i => t[i].size < c0).forEach(i => wagenRennen.add(i));
        }
        if (wagenRennen.size) jahr.wagen[k] = wagenRennen.size;
    }
    // Nur reine Vertreter: jede Meldung des Jahres war eine Vertretung (Andretti 1982 fuhr auch fuer Williams → kein V)
    for (const [x, v] of Object.entries(vKand)) {
        if (jahr.voll[x]) continue;
        const alle = meldungen[x] || [];
        if (alle.length && alle.every(m => v.set.has(m.k + '|' + m.i)))
            jahr.v[x] = { team: v.k, fuer: v.fuer, grund: v.grund };
    }
    if (Object.keys(jahr.voll).length || Object.keys(jahr.v).length) {
        out[y] = jahr;
        nVoll += Object.keys(jahr.voll).length; nV += Object.keys(jahr.v).length; nWagen += Object.values(jahr.wagen).reduce((a, b) => a + b, 0);
    }
}
const kopf = `// data/vertretungen.js — GENERIERT von tools/build-vertretungen.js, nicht von Hand aendern.\n`
    + `// Reale Teilsaisons durch Tod oder Ausfall mit Rueckkehr (Label „V“). Je Saison: voll {stamm: team},\n`
    + `// v {vertreter: {team, fuer, grund}}, wagen {team: Rennen mit einem Wagen weniger}. Anwendung: _vertretungenAnwenden().\n`;
fs.writeFileSync(path.join(ROOT, 'data', 'vertretungen.js'), kopf + 'const VERTRETUNGEN = ' + JSON.stringify(out) + ';\n');
console.log(`data/vertretungen.js: ${Object.keys(out).length} Saisons, ${nVoll} Stammfahrer voll, ${nV} reine Vertreter, ${nWagen} Wagen-Rennen`);
for (const y of ['1982', '2005']) if (out[y]) console.log(y, JSON.stringify(out[y]));
