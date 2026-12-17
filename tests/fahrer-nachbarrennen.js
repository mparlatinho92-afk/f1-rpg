/**
 * fahrer-nachbarrennen.js — treten Fahrer oefter bei Rennen des Nachbarlands an? Nur F1DB. (17.12.2026)
 *   node tests/fahrer-nachbarrennen.js [--liste]
 * Antritt = Eintrag in Rennergebnis (auch DNQ/DNS). Indy 500 (1950-60) zaehlt nicht.
 * „Teilzeit" = Fahrer mit hoechstens der Haelfte der Saisonrennen. Die Nachbarquote wird gegen dieselben
 * Rennen bei Teilzeitfahrern anderer Laender gestellt: sonst misst man den Uebersee-Effekt statt der Region.
 */
'use strict';
const P = require('path').join(__dirname, '..', 'f1db-json-splitted') + require('path').sep;
const J = n => require(P + 'f1db-' + n + '.json');
const C = Object.fromEntries(J('circuits').map(c => [c.id, c.countryId]));
const N = Object.fromEntries(J('drivers').map(d => [d.id, d.nationalityCountryId]));
const K = Object.fromEntries(J('countries').map(c => [c.id, c.continentId]));
const jahr = {}, rid = {};
for (const r of J('races')) if (!(r.grandPrixId === 'indianapolis' && r.year <= 1960)) (jahr[r.year] = jahr[r.year] || []).push(rid[r.id] = { id: r.id, y: r.year, land: C[r.circuitId], gp: r.grandPrixId, f: new Set() });
for (const e of J('races-race-results')) if (rid[e.raceId]) rid[e.raceId].f.add(e.driverId);
const NA = ['united-states-of-america', 'canada', 'mexico'];
const AFR = ['south-africa', 'zimbabwe', 'rhodesia'], SAM = ['argentina', 'brazil', 'uruguay', 'chile', 'venezuela', 'colombia'];
const liste = process.argv.includes('--liste'), per = y => y < 1960 ? '1950er' : y < 1970 ? '1960er' : y < 1980 ? '1970er' : y < 1990 ? '1980er' : 'ab 1990';
const q = (a, b) => b ? (100 * a / b).toFixed(0).padStart(3) + ' % (' + a + '/' + b + ')' : '–';
function region(name, R) {
    const A = {}, zeilen = [];
    for (const [y, rs] of Object.entries(jahr)) {
        const reg = rs.filter(r => R.includes(r.land)); if (!reg.length) continue;
        const a = A[per(+y)] = A[per(+y)] || { h: [0, 0], n: [0, 0], s: [0, 0], v: [0, 0], nur: 0, nurN: 0, f: 0 };
        for (const d of new Set(rs.flatMap(r => [...r.f]))) {
            const da = rs.filter(r => r.f.has(d)); if (da.length > rs.length / 2) continue;
            if (R.includes(N[d])) {
                a.f++;
                for (const r of rs) { const k = r.land === N[d] ? 'h' : R.includes(r.land) ? 'n' : 's'; a[k][0] += +r.f.has(d); a[k][1]++; }
                const h = da.some(r => r.land === N[d]), nb = da.some(r => R.includes(r.land) && r.land !== N[d]), s = da.some(r => !R.includes(r.land));
                if (!s) { a.nur++; if (nb) a.nurN++; }
                zeilen.push(`${y} ${d} [${N[d]}]: ${da.map(r => r.gp).join(', ')}`);
            } else for (const r of reg) { a.v[0] += +r.f.has(d); a.v[1]++; }
        }
    }
    console.log(`\n${name} — Teilzeitfahrer, Antrittsquote`);
    for (const [p, a] of Object.entries(A)) console.log(`  ${p}: daheim ${q(...a.h)} · Nachbar ${q(...a.n)} · sonst ${q(...a.s)} · Fremde in der Region ${q(...a.v)} · nur Region ${a.nur} von ${a.f}, davon mit Nachbarrennen ${a.nurN}`);
    if (liste) zeilen.forEach(z => console.log('    ' + z));
}
region('Nordamerika', NA); region('Suedamerika', SAM);
region('Europa', Object.keys(K).filter(c => K[c] === 'europe'));
