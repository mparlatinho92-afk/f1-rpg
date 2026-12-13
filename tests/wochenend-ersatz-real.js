/**
 * wochenend-ersatz-real.js — Ersatz am selben Wochenende statt DNS? (Nutzer/Sheet 13.12.2026)
 *
 *   node tests/wochenend-ersatz-real.js [--liste] [--von=1950] [--bis=2026]
 *
 * F1DB, ohne Indy 500. Je Rennen und Konstrukteur:
 *   DNS gesundheitlich — Rennergebnis „DNS“ mit Grund Verletzung/Krankheit/Unfit/toedlich (reasonRetired)
 *   DNS Trainingsunfall — „Accident in practice/qualifying/warm-up“ (Fahrer ODER Wagen, nicht trennbar)
 *   Ersatz nach Quali — Fahrer steht im Qualifying des Teams, aber nicht im Rennergebnis; ein anderer Fahrer startet fuer das
 *                       Team, ohne im Qualifying zu stehen (oder „Car raced by …“)
 *   Ersatz nach Training — ab 1986 (Freies Training in F1DB): Stammfahrer (letztes Rennen fuers Team gemeldet) faehrt ein
 *                       Training (FT1–FT3), steht aber nicht im Qualifying; ein Fahrer, der im letzten Rennen nicht fuers Team
 *                       meldete, steht im Qualifying. Grund (Krankheit, Verletzung, sportlich) steht nicht in F1DB → --liste
 * Spiel (v0.9.21.88): Trainingsverletzung → Vertreter faehrt Quali und Rennen; Quali-Verletzung → DNS, Vertreter erst
 * zum naechsten Rennen.
 */
'use strict';
const path = require('path');
const P = path.join(__dirname, '..', 'f1db-json-splitted') + path.sep;
const R = require(P + 'f1db-races-race-results.json'), Q = require(P + 'f1db-races-qualifying-results.json');
const F = [1, 2, 3].flatMap(n => require(P + `f1db-races-free-practice-${n}-results.json`)), RA = require(P + 'f1db-races.json');
const arg = k => (process.argv.find(a => a.startsWith('--' + k + '=')) || '').split('=')[1];
const VON = parseInt(arg('von')) || 1950, BIS = parseInt(arg('bis')) || 2026, LISTE = process.argv.includes('--liste');
const races = RA.filter(r => !(r.grandPrixId === 'indianapolis' && r.year <= 1960) && r.year >= VON && r.year <= BIS);
const by = L => { const m = {}; L.forEach(e => (m[e.raceId] = m[e.raceId] || []).push(e)); return m; };
const rb = by(R), qb = by(Q), fb = by(F);
const GES = /injur|ill|unwell|unfit|fatal|medical|sick/i, UNF = /accident in (practice|qualifying|warm-up)/i;
const dek = {}, liste = [];
const vorRennen = {}; { const s = RA.slice().sort((a, b) => a.year - b.year || a.round - b.round); for (let i = 1; i < s.length; i++) if (s[i].year === s[i - 1].year) vorRennen[s[i].id] = s[i - 1].id; }   // nur innerhalb der Saison
const neu = () => ({ saisons: new Set(), ges: 0, gesErsatz: 0, unf: 0, nachQ: 0, nachF: 0, fJahre: new Set() });
for (const r of races) {
    const z = Math.floor(r.year / 10) * 10, g = dek[z] = dek[z] || neu(); g.saisons.add(r.year);
    const res = rb[r.id] || [], q = qb[r.id] || [], f = fb[r.id] || [];
    if (f.length) g.fJahre.add(r.year);
    const teams = new Set(res.map(e => e.constructorId));
    for (const k of teams) {
        const rT = res.filter(e => e.constructorId === k), qT = q.filter(e => e.constructorId === k), fT = f.filter(e => e.constructorId === k);
        const start = rT.filter(e => !/^(DNS|DNQ|DNPQ|EX|DNP)$/.test(String(e.positionText)));
        const qIds = new Set(qT.map(e => e.driverId)), rIds = new Set(rT.map(e => e.driverId)), fIds = new Set(fT.map(e => e.driverId));
        const neuImRennen = start.filter(e => qT.length && !qIds.has(e.driverId));
        for (const e of rT.filter(e => e.positionText === 'DNS')) {
            const grund = String(e.reasonRetired || '');
            if (GES.test(grund)) { g.ges++; const ers = neuImRennen.length > 0 || /car raced by/i.test(grund); if (ers) g.gesErsatz++;
                liste.push(`${r.year} R${r.round} ${k}: ${e.driverId} DNS (${grund})${ers ? ' → Ersatz im Rennen: ' + neuImRennen.map(x => x.driverId).join(',') : ''}`); }
            else if (UNF.test(grund)) g.unf++;
        }
        // Ersatz nach Quali: ein Fahrer startet fuer das Team, ohne im Qualifying zu stehen (F1DB fuehrt den Ausgefallenen
        // meist als DNS weiter, deshalb reicht der neue Starter)
        const fehlt = qT.filter(e => !start.some(x => x.driverId === e.driverId));
        if (neuImRennen.length) { g.nachQ++; liste.push(`${r.year} R${r.round} ${k}: nach Quali ${fehlt.map(e => e.driverId).join(',')} → ${neuImRennen.map(e => e.driverId).join(',')}`); }
        // Ersatz nach Training
        if (fT.length && qT.length) {
            // nur Stammfahrer (im letzten Rennen fuer das Team gemeldet) — sonst zaehlen Freitagsfahrer/Rookie-FT1 (ab 2000)
            const vorher = new Set((rb[vorRennen[r.id]] || []).filter(e => e.constructorId === k).map(e => e.driverId));
            // FT1–FT3 (13.12.2026, Nutzer: Ocon → Hirakawa Mexiko 2026 nach FT2, sportlich): der Neue darf schon im Training
            // gefahren sein (Rookie-FT1 im selben Wagen), er war nur im letzten Rennen nicht fuer das Team gemeldet
            const weg = [...new Map(fT.filter(e => !qIds.has(e.driverId) && vorher.has(e.driverId)).map(e => [e.driverId, e])).values()];
            const neuQ = qT.filter(e => !vorher.has(e.driverId));
            if (weg.length && neuQ.length) { g.nachF++; liste.push(`${r.year} R${r.round} ${k}: nach Training ${weg.map(e => e.driverId).join(',')} → ${neuQ.map(e => e.driverId).join(',')}`); }
        }
    }
}
console.log('Dekade   DNS gesundheitlich (davon Ersatz im Rennen)   DNS Trainingsunfall   Ersatz nach Quali   Ersatz nach Training (Jahre mit Trainingsdaten) — Anzahl, je Saison');
for (const [z, g] of Object.entries(dek)) {
    const n = g.saisons.size, nf = g.fJahre.size;
    console.log(`${z}er   ${String(g.ges).padStart(3)} (${g.gesErsatz})  ${(g.ges / n).toFixed(2)}          ${String(g.unf).padStart(3)}  ${(g.unf / n).toFixed(2)}          ${String(g.nachQ).padStart(3)}  ${(g.nachQ / n).toFixed(2)}          `
        + (nf ? `${String(g.nachF).padStart(3)}  ${(g.nachF / nf).toFixed(2)} (${nf})` : '–'));
}
if (LISTE) liste.forEach(l => console.log(l));
