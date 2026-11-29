/**
 * junior-geburtsjahre.js — Geburtsjahr jedes Fahrers aus tools/quellen/junior-results.json (29.11.2026)
 * Zweck: Alter je Junior-Saison als Talentsignal prüfen (wer jung schon vorn fährt, ist meist talentierter).
 * Quellen in dieser Reihenfolge: FEEDER_DRIVERS (index.html), F1DB-Fahrer, sonst en.wikipedia-Infobox
 * (Titel „Name“, dann „Name (racing driver)“; nur Artikel mit „racing driver“/Motorsport-Infobox zählen).
 * Aufruf: node tools/junior-geburtsjahre.js   → tools/quellen/junior-geburtsjahre.json  (≈ 2 Min., fortsetzbar)
 */
'use strict';
const fs = require('fs'), path = require('path');
const { wikiApi, text, TEXT } = require('./wiki-api');
const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'tools', 'quellen', 'junior-geburtsjahre.json');

const daten = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'quellen', 'junior-results.json'), 'utf8'));
const namen = new Set();
for (const s of daten) for (const r of s.rennen) for (const [n] of r) namen.add(n);

const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const a = html.indexOf('const FEEDER_DRIVERS = [');
const feeder = new Map(eval(html.slice(a, html.indexOf('];', a) + 1).replace('const FEEDER_DRIVERS = ', '')).map(x => [x[0], x[2]]));
const f1db = new Map();
for (const x of JSON.parse(fs.readFileSync(path.join(ROOT, 'f1db-json-splitted', 'f1db-drivers.json'), 'utf8')))
    if (x.dateOfBirth) for (const n of [x.name, x.fullName]) f1db.set(n, +x.dateOfBirth.slice(0, 4));

const erg = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};
for (const n of namen) {
    if (erg[n] && erg[n].jahr) continue;
    if (feeder.has(n)) erg[n] = { jahr: feeder.get(n), quelle: 'FEEDER_DRIVERS' };
    else if (f1db.has(n)) erg[n] = { jahr: f1db.get(n), quelle: 'F1DB' };
}
const sichern = () => fs.writeFileSync(OUT, JSON.stringify(erg, null, 0).replace(/\},"/g, '},\n"'), 'utf8');

// Geburtsjahr aus der Infobox: {{birth date and age|2003|5|12}}, {{birth date|df=y|2003|5|12}}, „12 May 2003“
function jahrAus(t) {
    if (!t || !/racing driver|Infobox (racing driver|F1 driver|motorsport)/i.test(t)) return null;
    const z = (t.match(/\|\s*birth_date\s*=([^\n]*)/) || [])[1];
    if (!z) return null;
    const m = z.match(/\{\{\s*birth[ _]date[^}]*?\|\s*(?:[a-z]+\s*=\s*[a-z]+\s*\|\s*)*(\d{4})/i) || z.match(/\b(19[5-9]\d|20[01]\d)\b/);
    return m ? +m[1] : null;
}

(async () => {
    const api = wikiApi('en', sichern);
    for (const zusatz of ['', ' (racing driver)']) {
        const offen = [...namen].filter(n => !erg[n] || !erg[n].jahr);
        console.log(`Wikipedia${zusatz || ''}: ${offen.length} offen`);
        await api.holeAlle(offen.map(n => n + zusatz), 10, TEXT, (titel, seite) => {
            const n = zusatz ? titel.slice(0, -zusatz.length) : titel;
            const j = jahrAus(text(seite));
            if (j) erg[n] = { jahr: j, quelle: 'wikipedia:' + seite.title };
        }, 'Paket');
    }
    sichern();
    const q = {}; for (const n of namen) { const k = erg[n] ? erg[n].quelle.split(':')[0] : 'fehlt'; q[k] = (q[k] || 0) + 1; }
    console.log('Ergebnis', namen.size, 'Namen:', JSON.stringify(q));
})();
