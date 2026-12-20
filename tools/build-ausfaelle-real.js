/**
 * build-ausfaelle-real.js — erzeugt data/ausfaelle-real.js: reale Ausfälle (Verletzung, Krankheit, Sperre, Tod) mit Vertretern.
 *
 *   node tools/build-ausfaelle-real.js [--liste]      --liste: alle Fälle zum Gegenlesen ausgeben
 *
 * WER ausfiel: tests/verletzungen-faelle.json (Nutzer-Sheet) und data/fatal-accidents.js. WANN und VERTRETER: F1DB-Meldungen.
 * Lücke = Rennen, die das Team des Fahrers bestritt und für die er bei keinem Team gemeldet war. Reihenfolge: Lücke mit Rückkehr
 * im selben Jahr (nicht bei „Karriereende“), sonst die Lücke bis Saisonende, sonst die vor der ersten Meldung (Vettel 2022).
 * Vertreter = in der Lücke für diesen Rennstall gemeldet, im Rennen davor nicht; bei mehreren offenen Fällen zählt der jüngste
 * (Ferrari 1982: Tambay für Villeneuve, Andretti für Pironi). Ohne Lücke kein Eintrag.
 */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..'), P = path.join(ROOT, 'f1db-json-splitted') + path.sep;
const R = require(P + 'f1db-races-race-results.json'), RA = require(P + 'f1db-races.json'), D = require(P + 'f1db-drivers.json');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'data', 'fatal-accidents.js'), 'utf8') + ';this.F=REAL_FATAL_ACCIDENTS;', ctx);
const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '');
const byName = {}; D.forEach(d => [d.fullName, d.firstName + ' ' + d.lastName, d.name].forEach(n => { if (n) byName[norm(n)] = d.id; }));
byName[norm('Alex Albon')] = 'alexander-albon';
// Lücke vor der ersten Meldung, obwohl es später noch eine gibt: Lehto brach sich im Januar 1994 beim Test den Halswirbel
const VOR_SAISON = new Set(['jj-lehto|1994']);

// Von Hand recherchiert (20.12.2026), weil F1DB den Fahrer in der Saison nicht oder nicht als fehlend fuehrt. was = Unfall, txt = ganzer Text
const HAND = {
    // Wikipedia „1952 Monza Grand Prix“ (08.06.1952, nach R1 und Indy 500), „1952 Formula One season“
    'juan-manuel-fangio|1952': { typ: 'verletzung', team: 'maserati', r: [3, 8], was: 'Genickbruch beim Großen Preis von Monza am 08.06.1952, kein WM-Lauf', offen: 1, zur: [1953, 1, 'maserati'] },
    // Motor Sport (Juni 2012), goodwood.com: Ostermontag in Goodwood; Rob Walker setzte Trintignant ein
    'stirling-moss|1962': { typ: 'verletzung', team: 'lotus', r: [1, 9], was: 'Unfall in Goodwood am 23.04.1962, kein WM-Lauf', ende: 1, offen: 1, v: ['maurice-trintignant'] },
    // Wikipedia, grandprix.com: kein F1-Cockpit in der Saison
    'willy-mairesse|1968': { typ: 'verletzung', was: 'Unfall bei den 24 Stunden von Le Mans am 28.09.1968', ende: 1, offen: 1 },
    // Motor Sport (Maerz 2003): zweiter Werks-Honda war erst fuer den Sommer geplant
    'chris-irwin|1968': { typ: 'verletzung', was: 'Trainingsunfall bei den 1000 km am Nürburgring am 17.05.1968, zweiter Honda war für den Sommer geplant', ende: 1, offen: 1 },
    // Wikipedia, Motor Sport (September 2007): Vorqualifikation in Silverstone; LEC trat nicht mehr an
    'david-purley|1977': { typ: 'verletzung', team: 'lec', r: [11, 17], was: 'Unfall in der Vorqualifikation in Silverstone', ende: 1, offen: 1 },
    // historicracing.com, Wikipedia „1989 San Marino Grand Prix“: Tarquini ab Imola
    'philippe-streiff|1989': { typ: 'verletzung', team: 'ags', r: [1, 16], was: 'Testunfall in Rio am 15.03.1989, Querschnittslähmung', ende: 1, offen: 1, v: ['gabriele-tarquini'] },
    // Wikipedia „1997 Japanese Grand Prix“, autosport.com: kein Rennen verpasst
    'jacques-villeneuve|1997': { typ: 'sperre', team: 'williams', txt: 'nach Gelb-Verstoß von R16 ausgeschlossen, fuhr unter Einspruch, Platz 5 gestrichen' },
    // autosport.com, Motor Sport: Heidfeld, ab R12 Senna (F1DB)
    'robert-kubica|2011': { typ: 'verletzung', team: 'renault', r: [1, 19], was: 'Rallye-Unfall am 06.02.2011', offen: 1, zur: [2019, 1, 'williams'], v: ['nick-heidfeld', 'bruno-senna'] },
};
const race = {}, jahre = {};
RA.forEach(r => { race[r.id] = r; if (!(r.grandPrixId === 'indianapolis' && r.year <= 1960)) (jahre[r.year] = jahre[r.year] || []).push(r); });
for (const y in jahre) jahre[y].sort((a, b) => a.round - b.round);
const entrant = {};
for (const e of require(P + 'f1db-seasons-entrants-drivers.json')) if (!e.testDriver) for (const n of e.rounds || []) entrant[[e.year, n, e.driverId, e.constructorId].join('|')] ??= e.entrantId;
// Haeufigster Melder je Jahr und Konstrukteur, falls F1DB eine Runde nur als Testfahrer fuehrt (Vettel fuer Kubica 2007)
const haupt = {};
{ const z = {}; for (const [k, v] of Object.entries(entrant)) { const [y, , , c] = k.split('|'), q = z[y + '|' + c] = z[y + '|' + c] || {}; q[v] = (q[v] || 0) + 1; }
  for (const k in z) haupt[k] = Object.entries(z[k]).sort((a, b) => b[1] - a[1])[0][0]; }
const gp = {};   // raceId → Meldungen (ohne Indy 500)
R.forEach(e => { const r = race[e.raceId]; if (r.grandPrixId === 'indianapolis' && r.year <= 1960) return;
    (gp[e.raceId] = gp[e.raceId] || []).push({ d: e.driverId, c: e.constructorId, s: e.constructorId + '@' + (entrant[[r.year, r.round, e.driverId, e.constructorId].join('|')] || haupt[r.year + '|' + e.constructorId] || '') }); });
const meldung = (r, d) => (gp[r.id] || []).find(e => e.d === d);
const imJahr = {}; R.forEach(e => (imJahr[e.driverId + '|' + race[e.raceId].year] = true));

// Alle Lücken eines Fahrers in einer Saison: {team, stall, runden:[…], vor, zurueck}
function luecken(d, y) {
    const rs = jahre[y] || [], ein = rs.map(r => meldung(r, d)), out = [];
    if (!ein.some(Boolean)) return out;
    for (let i = 0; i < rs.length; i++) {
        if (ein[i]) continue;
        let j = i; while (j < rs.length && !ein[j]) j++;
        const m = i ? ein[i - 1] : ein[j];
        const runden = rs.slice(i, j).filter(r => (gp[r.id] || []).some(e => e.c === m.c)).map(r => r.round);
        if (runden.length) out.push({ team: m.c, stall: m.s, runden, vor: i === 0, zurueck: j < rs.length && i > 0 });
        i = j;
    }
    return out;
}
function rueckkehr(d, y) {   // erste Meldung nach der Saison y
    for (let j = +y + 1; j <= +y + 3; j++) for (const r of jahre[j] || []) { const m = meldung(r, d); if (m) return [j, r.round, m.c]; }
    return null;
}
const faelle = {}, ohne = [];
const merke = (y, f) => (faelle[y] = faelle[y] || []).push(f);
const TYP = { Gesundheit: 'krankheit', Verbannung: 'sperre' }, rangTyp = t => /Karriereende/.test(t) ? 0 : t === 'Gesundheit' ? 1 : 2;
const liste = require(path.join(ROOT, 'tests', 'verletzungen-faelle.json')).slice().sort((a, b) => rangTyp(a[0]) - rangTyp(b[0]));
for (const [typ, name, y] of liste) {
    const id = byName[norm(name)], ende = /Karriereende/.test(typ);
    if (HAND[id + '|' + y]) { merke(y, { id, ...HAND[id + '|' + y] }); continue; }
    const l = id ? luecken(id, y) : [];
    const laengste = a => a.sort((p, q) => q.runden.length - p.runden.length)[0];
    const g = (VOR_SAISON.has(id + '|' + y) && l.find(x => x.vor)) || (!ende && laengste(l.filter(x => x.zurueck))) || l.find(x => !x.vor && !x.zurueck) || l.find(x => x.vor);
    if (!g) { ohne.push(`${name} ${y}`); continue; }
    if ((faelle[y] || []).some(f => f.id === id && f.r[0] === g.runden[0])) continue;   // im Sheet doppelt (Allison 1961, Häkkinen 1995)
    const z = g.vor || g.zurueck ? null : rueckkehr(id, y);
    merke(y, { id, typ: TYP[typ] || 'verletzung', team: g.team, stall: g.stall, r: [g.runden[0], g.runden[g.runden.length - 1]], ende: ende ? 1 : undefined, offen: !g.vor && !g.zurueck ? 1 : undefined, zur: z || undefined });
}
for (const [id, f] of Object.entries(ctx.F)) {
    const y = +f.unfall.slice(0, 4);
    if (!imJahr[id + '|' + y]) continue;
    const g = luecken(id, y).find(x => !x.vor && !x.zurueck);
    // Verletzt gemeldet UND tot in derselben Saison: der Tod ersetzt den Eintrag nicht, beide stehen da
    merke(y, { id, typ: 'tod', team: g && g.team, stall: g && g.stall, r: g ? [g.runden[0], g.runden[g.runden.length - 1]] : undefined });
}
// Vertreter
for (const y in faelle) {
    const rs = jahre[y] || [], meld = {};
    rs.forEach(r => (gp[r.id] || []).forEach(e => (meld[e.d + '|' + e.s] = meld[e.d + '|' + e.s] || new Set()).add(r.round)));
    for (const [k, runden] of Object.entries(meld)) {
        const [d, s] = k.split('|');
        for (const rd of runden) {
            // neu im Rennstall = im letzten Rennen vor der Luecke nicht dabei; Luecke zum Saisonauftakt: wer fast immer faehrt, ist Stammfahrer
            const f = faelle[y].filter(x => x.r && x.stall === s && x.id !== d && rd >= x.r[0] && rd <= x.r[1]
                    && (x.r[0] > rs[0].round ? !runden.has(Math.max(...rs.map(q => q.round).filter(q => q < x.r[0]))) : runden.size < rs.length * 0.7))
                .sort((p, q) => q.r[0] - p.r[0])[0];
            if (f && !(f.v = f.v || []).includes(d)) f.v.push(d);
        }
    }
    faelle[y].sort((a, b) => ((a.r || [99])[0] - (b.r || [99])[0]));
    for (const f of faelle[y]) delete f.stall;
}
const n = Object.values(faelle).flat();
fs.writeFileSync(path.join(ROOT, 'data', 'ausfaelle-real.js'),
    `// data/ausfaelle-real.js — GENERIERT von tools/build-ausfaelle-real.js, nicht von Hand aendern.
// Reale Ausfaelle je Saison: id, typ (verletzung|krankheit|sperre|tod), team, r [erste, letzte verpasste Runde], v [Vertreter],
// ende = Karriereende, offen = in der Saison nicht zurueck, zur [Jahr, Runde, Team] = erste Meldung danach, was = Unfall, txt = ganzer Text. Tod: Datum und Ort in REAL_FATAL_ACCIDENTS.
const REAL_AUSFAELLE = ${JSON.stringify(faelle)};
`);
console.log(`${n.length} Fälle (${n.filter(f => f.typ === 'tod').length} Tod), ${n.filter(f => f.v).length} mit Vertreter; ohne Meldung/Lücke: ${ohne.join(', ')}`);
if (process.argv.includes('--liste')) for (const y in faelle) for (const f of faelle[y])
    console.log(y, f.id, f.typ, f.team || '', f.r ? `R${f.r[0]}–${f.r[1]}` : '', f.ende ? 'Karriereende' : '', f.offen ? 'offen' : '', f.zur ? 'zurück ' + f.zur.join(' R') : '', f.v ? '← ' + f.v.join(', ') : '');
