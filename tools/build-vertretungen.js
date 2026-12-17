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
 * Grund „Tod“ (REAL_FATAL_ACCIDENTS), „Rueckkehr“ (kommt in der Saison zurueck; alle Luecken, nicht nur die erste) und
 * seit 13.12.2026 „Ende“ (Ruecktritt, Entlassung, Wechsel, Karriereende — im Spiel entscheidet das Spiel selbst, Reutemann
 * 1982 faehrt durch). Ende nur bei Teams mit hoechstens zwei Wagen beim ersten Rennen, nur wenn jemand das Cockpit uebernahm,
 * und nur wenn die Kette aufgeht: jeder Vertreter ist reiner Vertreter oder selbst Abgaenger eines anderen Teams (um).
 *
 * Ausgabe je Saison:
 *   voll:  { stammSlug: teamSlug }                  → im Spiel volle Saison (DRIVER_STARTS = 0)
 *   v:     { vertreterSlug: {team, fuer, grund} }   → nur Vertreter: zu Saisonbeginn im Pool, springt fuer sein
 *                                                     Team zuerst ein (nur wer ALLE Meldungen des Jahres so hatte)
 *   wagen: { teamSlug: k }                          → k Rennen der Luecke hatte das Team einen Wagen weniger als
 *                                                     zu Saisonbeginn → in TEAM_CARS k Rennen eine Stufe hoeher
 *   um:    { fahrerSlug: teamSlug }                 → Abgaenger, der real zu einem anderen Team wechselte, um dort einen
 *                                                     Abgang zu ersetzen (Daly 1982): bleibt im Startjahr bei seinem ersten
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
// RENNSTALL STATT MARKE (17.12.2026): bis in die 1970er meldeten viele Privatleute Wagen derselben Marke. Nach Konstrukteur
// gezaehlt war Moss 1954 (eigener Maserati) „Vertreter fuer Harry Schell" und Ascari 1952 (Scuderia Ferrari) „fuer Rudi Fischer"
// — beide starteten im Spiel ohne Cockpit im Pool. Team = Konstrukteur + Melder (entrantId) je Runde.
const entrant = {};
for (const e of require(P + 'f1db-seasons-entrants-drivers.json'))
    if (!e.testDriver) for (const n of e.rounds || []) entrant[[e.year, n, e.driverId, e.constructorId].join('|')] ??= e.entrantId;
const stall = (e, r) => e.constructorId + '@' + (entrant[[r.year, r.round, e.driverId, e.constructorId].join('|')] || haupt[r.year + '|' + e.constructorId] || '');
const marke = k => k.split('@')[0];
const haupt = {};   // haeufigster Melder je Jahr und Konstrukteur, falls F1DB eine Runde nicht zuordnet
{
    const z = {};
    for (const [k, v] of Object.entries(entrant)) { const [y, , , c] = k.split('|'); const q = z[y + '|' + c] = z[y + '|' + c] || {}; q[v] = (q[v] || 0) + 1; }
    for (const k in z) haupt[k] = Object.entries(z[k]).sort((a, b) => b[1] - a[1])[0][0];
}
const byRace = {}; R.forEach(e => (byRace[e.raceId] = byRace[e.raceId] || []).push(e));
const jahre = {}; races.forEach(r => (jahre[r.year] = jahre[r.year] || []).push(r));
const out = {};
let nVoll = 0, nV = 0, nWagen = 0;
for (const [y, rs] of Object.entries(jahre)) {
    rs.sort((a, b) => a.round - b.round);
    const teams = {}, meldungen = {};   // meldungen: fahrer -> [{k, i}]
    rs.forEach((r, i) => (byRace[r.id] || []).forEach(e => {
        const k = stall(e, r), t = teams[k] = teams[k] || {};
        (t[i] = t[i] || new Set()).add(e.driverId);
        (meldungen[e.driverId] = meldungen[e.driverId] || []).push({ k, i });
    }));
    const jahr = { voll: {}, v: {}, wagen: {} };
    const faelle = [];
    for (const [k, t] of Object.entries(teams)) {
        const idx = Object.keys(t).map(Number).sort((a, b) => a - b);
        if (idx.length < 2) continue;
        const c0 = t[idx[0]].size;
        for (const d of t[idx[0]]) {
            const fehlt = idx.filter(i => !t[i].has(d));
            if (!fehlt.length) continue;
            const ab = fehlt[0];
            const zurueckBei = idx.find(i => i > ab && t[i].has(d));
            const tod = FATAL[d] && String(FATAL[d].tod || '').startsWith(String(y));
            const grund = tod ? 'Tod' : zurueckBei != null ? 'Rueckkehr' : 'Ende';
            // Ende (13.12.2026, Nutzer: Reutemann 1982 faehrt durch — ausser das Spiel entscheidet Entlassung, Verletzung,
            // Tod): nur Teams mit hoechstens zwei Wagen beim ersten Rennen (Rotation der Mehrwagenteams ist Plan) und nur,
            // wenn jemand das Cockpit uebernahm.
            if (grund === 'Ende' && c0 > 2) continue;
            const luecke = fehlt;   // alle Teamrennen ohne ihn (13.12.2026: auch zweite Luecke, Mansell 1982 R9 und R11)
            const vorher = new Set(idx.filter(i => i < ab).flatMap(i => [...t[i]]));
            const vertreter = [...new Set(luecke.flatMap(i => [...t[i]]))].filter(x => !vorher.has(x));
            if (!vertreter.length && !luecke.some(i => t[i].size < c0)) continue;
            if (grund === 'Ende' && !vertreter.length) continue;
            faelle.push({ d, k, grund, luecke, vertreter, kurz: luecke.filter(i => t[i].size < c0) });
        }
    }
    // Abgaenge nur, wenn die Kette aufgeht: jeder Vertreter in der Luecke war entweder reiner Vertreter (alle Meldungen in
    // Luecken gueltiger Faelle → Pool) oder selbst Abgaenger eines anderen Teams, dessen fremde Meldungen alle in solchen
    // Luecken liegen (Daly 1982: Theodore → Williams fuer Reutemann → bleibt im Spiel bei Theodore, „um“). Sonst Realplan.
    const inLuecke = (m, gueltig) => gueltig.some(f => f.k === m.k && f.luecke.includes(m.i) && f.vertreter.length);
    let gueltig = faelle.slice(), stabil = false;
    while (!stabil) {
        stabil = true;
        for (const f of gueltig.filter(f => f.grund === 'Ende')) {
            const ok = f.vertreter.every(x => {
                const ms = meldungen[x] || [];
                if (ms.every(m => inLuecke(m, gueltig))) return true;
                const ex = gueltig.find(g => g.grund === 'Ende' && g.d === x && g !== f);
                return !!ex && ms.filter(m => m.k !== ex.k).every(m => inLuecke(m, gueltig));
            });
            if (!ok) { gueltig = gueltig.filter(g => g !== f); stabil = false; }
        }
    }
    const vKand = {};   // fahrer -> {k, fuer, grund, set (k|i)} als Vertreter
    const wagen = {};
    for (const f of gueltig) {
        jahr.voll[f.d] = marke(f.k);
        const fremd = (meldungen[f.d] || []).filter(m => m.k !== f.k);
        if (f.grund === 'Ende' && fremd.length) (jahr.um = jahr.um || {})[f.d] = marke(f.k);
        for (const x of f.vertreter) {
            vKand[x] = vKand[x] || { k: f.k, fuer: f.d, grund: f.grund, set: new Set() };
            f.luecke.filter(i => teams[f.k][i] && teams[f.k][i].has(x)).forEach(i => vKand[x].set.add(f.k + '|' + i));
        }
        f.kurz.forEach(i => (wagen[f.k] = wagen[f.k] || new Set()).add(i));
    }
    for (const [k, w] of Object.entries(wagen)) jahr.wagen[marke(k)] = Math.max(jahr.wagen[marke(k)] || 0, w.size);
    // Nur reine Vertreter: jede Meldung des Jahres war eine Vertretung (Andretti 1982 Williams und Ferrari)
    for (const [x, v] of Object.entries(vKand)) {
        if (jahr.voll[x]) continue;
        const alle = meldungen[x] || [];
        if (alle.length && alle.every(m => v.set.has(m.k + '|' + m.i)))
            jahr.v[x] = { team: marke(v.k), fuer: v.fuer, grund: v.grund };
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
for (const y of ['1982']) if (out[y]) console.log(y, JSON.stringify(out[y]));
