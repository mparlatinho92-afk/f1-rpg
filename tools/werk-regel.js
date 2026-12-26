// Werk oder Kunde: welche Meldung (entrantId) eines Konstrukteurs in einem Jahr der Werkswagen ist.
// Quelle ist die handgepflegte Tabelle tools/werksmeldungen.json; der Meldename allein ist kein Beweis
// (Brabham fuhr als BRO, MRD, Martini, Parmalat; Surtees und Shadow wechselten den Sponsornamen je Rennen).
// Aufruf als Skript: prüft die Tabelle gegen F1DB (fehlende Konstrukteursjahre, unbekannte Kennungen).
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const TAB = JSON.parse(fs.readFileSync(path.join(__dirname, 'werksmeldungen.json'), 'utf8')).werk;
const BIS = 1985; // bis hier ist die Tabelle vollständig

// istWerk(year, constructorId, entrantId): true = Werk oder kein Werk im Jahr (dann ist niemand Kunde)
function istWerk(year, constructorId, entrantId) {
    const w = TAB[year + '|' + constructorId];
    if (!w) return true;            // nur ein Melder oder nach der Tabelle: Werk
    if (!w.length) return true;     // kein Werk: niemand ist Kunde
    return w.includes(entrantId);
}

module.exports = { istWerk, TAB, BIS };

if (require.main === module) {
    const L = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'f1db-json-splitted', f), 'utf8'));
    const indy = new Set(L('f1db-races.json').filter(r => r.grandPrixId === 'indianapolis' && r.year <= 1960).map(r => r.id));
    const ENTR = {}; for (const e of L('f1db-seasons-entrants-drivers.json')) for (const rd of e.rounds || []) ENTR[e.year + '|' + rd + '|' + e.driverId + '|' + e.constructorId] = e.entrantId;
    const cnt = {};
    for (const r of L('f1db-races-race-results.json')) {
        if (r.year > BIS || indy.has(r.raceId)) continue;
        const k = r.year + '|' + r.constructorId; (cnt[k] = cnt[k] || new Set()).add(ENTR[r.year + '|' + r.round + '|' + r.driverId + '|' + r.constructorId] || '?');
    }
    let f = 0;
    for (const [k, s] of Object.entries(cnt)) if (s.size > 1 && !TAB[k]) { console.log('fehlt in der Tabelle:', k, [...s].join(' ')); f++; }
    for (const [k, w] of Object.entries(TAB)) for (const e of w) if (!cnt[k] || !cnt[k].has(e)) { console.log('Kennung nicht in F1DB:', k, e); f++; }
    console.log(f ? f + ' Problem(e)' : 'Tabelle vollständig: ' + Object.keys(TAB).length + ' Konstrukteursjahre mit mehreren Meldern bis ' + BIS);
    process.exitCode = f ? 1 : 0;
}
