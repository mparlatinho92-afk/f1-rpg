/**
 * team-heimrennen.js — Wie stark bevorzugten Teams in Teilsaisons ihr Heimrennen und ihren Kontinent? (01.12.2026)
 * Grundlage für das Saison-Soll der Wagenzahl je Konstrukteur (0/1/2/3 Wagen je Rennen), dessen Rennen gewichtet
 * gewürfelt werden statt exakt nach TEAM_PRESENCE. Die Gewichte sollen aus F1DB kommen, nicht geschätzt werden.
 *
 * Konstrukteur-Saison (F1DB, jede Meldung inkl. DNQ/DNPQ, Indy 500 raus). Teilsaison = nicht bei allen Rennen.
 * Je Saison: gemeldete Rennen n, davon Heimrennen h (Strecke im Land des Konstrukteurs), davon Kontinent k (nur unter den Auswärtsrennen gemessen; gleicher
 * Kontinent, anderes Land); Erwartung bei Zufall = Anteil dieser Rennen im Kalender.
 * Gewicht = Odds-Verhältnis (passt zum gewichteten Ziehen _weightedDraw): (beob/(1−beob)) / (erw/(1−erw)),
 * gepoolt über die Saisons einer Gruppe.
 * Aufruf: node tests/team-heimrennen.js
 */
'use strict';
const fs = require('fs'), path = require('path');
const L = f => JSON.parse(fs.readFileSync(path.join(process.cwd(), 'f1db-json-splitted', f), 'utf8'));
const land = Object.fromEntries(L('f1db-countries.json').map(c => [c.id, c]));
const strLand = Object.fromEntries(L('f1db-circuits.json').map(c => [c.id, c.countryId]));
const ctorLand = Object.fromEntries(L('f1db-constructors.json').map(c => [c.id, c.countryId]));
const rennen = L('f1db-races.json').filter(r => r.year <= 2025 && !/indianapolis/.test(r.grandPrixId));
const rMap = new Map(rennen.map(r => [r.id, r]));
const kal = {}; for (const r of rennen) (kal[r.year] ??= []).push(r);
const melde = {}; // ctor|jahr → Set raceId
for (const x of L('f1db-races-race-results.json')) { const r = rMap.get(x.raceId); if (r) (melde[x.constructorId + '|' + r.year] ??= new Set()).add(r.id); }

const kont = l => land[l] && land[l].continentId;
const gruppen = {};
const add = (g, n, h, eh, k, ek) => { const o = (gruppen[g] ??= { s: 0, n: 0, h: 0, eh: 0, k: 0, ek: 0, nk: 0 }); o.s++; o.n += n; o.h += h; o.eh += eh; o.k += k; o.ek += ek; o.nk += n - h; };
const bsp = {};
for (const [key, set] of Object.entries(melde)) {
    const [c, j] = key.split('|'), jahr = +j, cal = kal[jahr], cl = ctorLand[c];
    if (!cl || !cal) continue;
    const n = set.size, anteil = n / cal.length;
    if (anteil >= 1) continue;   // volle Saison: keine Wahl
    const istHeim = r => strLand[r.circuitId] === cl;
    const istKont = r => !istHeim(r) && kont(strLand[r.circuitId]) === kont(cl);
    const heimKal = cal.filter(istHeim).length, kontKal = cal.filter(istKont).length;
    const gem = cal.filter(r => set.has(r.id));
    const h = gem.filter(istHeim).length, k = gem.filter(istKont).length;
    const band = anteil <= 1 / 3 ? 'klein ≤⅓' : anteil <= 2 / 3 ? 'mittel ≤⅔' : 'groß >⅔';
    const dek = jahr < 1960 ? '1950er' : jahr < 1970 ? '1960er' : jahr < 1980 ? '1970er' : jahr < 1990 ? '1980er' : 'ab 1990';
    const reg = kont(cl) === 'north-america' ? 'Nordamerika' : kont(cl) === 'europe' ? 'Europa' : 'andere';
    // Erwartung bei Zufall: n Rennen gleichverteilt aus dem Kalender
    // Kontinent NUR unter den Rennen außerhalb des Heimatlands (sonst verdrängt der Heimsog ihn rechnerisch)
    const eh = n * heimKal / cal.length, ek = (n - h) * kontKal / Math.max(1, cal.length - heimKal);
    for (const g of [dek + ' · ' + band, 'Band ' + band, 'Dekade ' + dek, 'Region ' + reg + ' · ' + band, 'alle']) add(g, n, h, eh, k, ek);
    if (anteil <= 1 / 3 && heimKal) (bsp[reg] ??= []).push(`${c} ${jahr} ${h}/${n}`);
}
const odds = (b, e, n) => { const pb = b / n, pe = e / n; if (pe <= 0 || pe >= 1 || pb >= 1) return pb >= 1 ? Infinity : NaN; return (pb / (1 - pb)) / (pe / (1 - pe)); };
const f = v => !isFinite(v) ? ' ∞  ' : v.toFixed(1).padStart(5);
console.log('Teilsaisons je Gruppe: Saisons · Meldungen · Heim beob/erw (Gewicht) · Kontinent unter Auswärtsrennen beob/erw (Gewicht)');
for (const [g, o] of Object.entries(gruppen).sort()) {
    console.log(`  ${g.padEnd(30)} ${String(o.s).padStart(4)} S ${String(o.n).padStart(5)} M · Heim ${(100 * o.h / o.n).toFixed(0).padStart(3)} % / ${(100 * o.eh / o.n).toFixed(0).padStart(3)} %  Gew ${f(odds(o.h, o.eh, o.n))} · Kont ${(100 * o.k / Math.max(1, o.nk)).toFixed(0).padStart(3)} % / ${(100 * o.ek / Math.max(1, o.nk)).toFixed(0).padStart(3)} %  Gew ${f(odds(o.k, o.ek, o.nk))}`);
}
for (const [r, a] of Object.entries(bsp)) console.log(`  Beispiele klein, ${r}: ` + a.slice(0, 14).join(' · '));
