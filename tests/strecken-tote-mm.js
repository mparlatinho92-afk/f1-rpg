/**
 * strecken-tote-mm.js — Todesfaelle je F1-Strecke laut Motorsport Memorial gegen die Wikipedia-Liste (14.12.2026)
 *
 *   node tests/strecken-tote-mm.js <ordner-mit-seiten> [--wiki=wiki.json] [--json=datei]
 *
 * Eingabe: je F1DB-Strecke die gespeicherte Abfrageseite query.php?db=ct&q=circuit_a&n=<ids> als <circuitId>.html
 * (nicht im Repo; Strecken ohne Eintrag im MM-Verzeichnis = 0 Todesfaelle). Je Eintrag: Todesdatum, Rolle (driver,
 * marshal, spectator …). --wiki: Ausgabe von tests/strecken-tote-wiki.js --json zum Vergleich.
 */
'use strict';
const fs = require('fs'), path = require('path');
const ordner = process.argv[2];
if (!ordner) { console.error('Aufruf: node tests/strecken-tote-mm.js <ordner>'); process.exit(1); }
const W = (process.argv.find(a => a.startsWith('--wiki=')) || '').slice(7);
const wiki = W ? JSON.parse(fs.readFileSync(W, 'utf8')) : {};
const out = {};
for (const f of fs.readdirSync(ordner).filter(f => f.endsWith('.html'))) {
    const t = fs.readFileSync(path.join(ordner, f), 'latin1').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
    const eintraege = [...t.matchAll(/Death date: (\d{2})\.(\w{3})\.(\d{4}) Role: ([a-z ]+?) Circuit:/g)].map(m => ({ jahr: +m[3], rolle: m[4].trim() }));
    const c = f.replace(/\.html$/, '');
    const fahrer = eintraege.filter(e => e.rolle === 'driver');
    out[c] = { alle: eintraege.length, fahrer: fahrer.length, abF1: fahrer.filter(e => e.jahr >= 1950).length,
        von: Math.min(...eintraege.map(e => e.jahr)), bis: Math.max(...eintraege.map(e => e.jahr)) };
}
const L = Object.entries(out).sort((a, b) => b[1].fahrer - a[1].fahrer);
let sm = 0, sw = 0;
console.log('Strecke              MM Fahrer (ab 1950) · alle Rollen   Wikipedia   Anteil Wiki/MM');
for (const [c, g] of L) {
    const w = wiki[c] ? wiki[c].alle : 0; sm += g.fahrer; sw += w;
    console.log(`  ${c.padEnd(20)} ${String(g.fahrer).padStart(3)} (${String(g.abF1).padStart(3)}) · ${String(g.alle).padStart(3)}         ${String(w).padStart(3)}        ${g.fahrer ? (100 * w / g.fahrer).toFixed(0) + ' %' : '–'}`);
}
console.log(`gesamt (${L.length} Strecken): MM ${sm} Fahrer, Wikipedia ${sw} (${(100 * sw / sm).toFixed(0)} %)`);
const J = (process.argv.find(a => a.startsWith('--json=')) || '').slice(7);
if (J) fs.writeFileSync(J, JSON.stringify(out));
