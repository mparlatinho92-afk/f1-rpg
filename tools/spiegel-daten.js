#!/usr/bin/env node
/**
 * spiegel-daten.js — DATENQUELLEN.md als Reiter „Datenquellen" ins Google Sheet der Fix-Liste spiegeln.
 *
 * Nutzer-Wunsch 28.12.2026: jolpica-Uebersicht (plus FastF1/OpenF1) als dritter Reiter, bei jeder Aenderung
 * gepflegt. Eigener Merker (tools/daten-spiegel.json) statt fixes-spiegel.json, damit sich parallele Sessions
 * nicht gegenseitig den Stand ueberschreiben. Zwei Ausloeser: der Text der Markdown-Datei und der Bestand in
 * tests/jolpica-data (Dateiname + Groesse) — neue Daten ohne Nachtrag fallen so auf.
 *
 *   node tools/spiegel-daten.js                     Status und Bestand je Datenart
 *   node tools/spiegel-daten.js --abgleich <datei>  Abzug Datenquellen!A:G gegen den letzten Spiegel: eigene Eintraege des Nutzers?
 *   node tools/spiegel-daten.js --zeilen            Werte fuer update_values erzeugen, Pfad ausgeben
 *   node tools/spiegel-daten.js --fertig            gespiegelten Stand eintragen (schreibt NICHTS ins Sheet)
 *
 * Der Stop-Hook laeuft ueber spiegel-fixes.js --hook, das hookGrund() von hier aufruft.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..');
const QUELLE = path.join(ROOT, 'DATENQUELLEN.md');
const DATEN = path.join(ROOT, 'tests', 'jolpica-data');
const STAND = path.join(__dirname, 'daten-spiegel.json');
const ZIEL = path.join(os.tmpdir(), 'f1rpg-datenquellen-werte.json');
const SHEET = '17yqiFFStr6fW6NKBwvQZ-2iMYsTnHBniOjtQAP9jujw';
const SPALTEN = 7;

const hash = t => crypto.createHash('sha256').update(t).digest('hex').slice(0, 16);
const leseStand = () => { try { return JSON.parse(fs.readFileSync(STAND, 'utf8')); } catch (e) { return {}; } };
const textHash = () => hash(fs.readFileSync(QUELLE, 'utf8').replace(/\r/g, ''));
const jahresDateien = () => fs.readdirSync(DATEN).filter(f => /^[a-z0-9]+-\d{4}\.json$/.test(f)).sort();
// Groesse ohne CR: Git-Checkout mit autocrlf darf keinen Fehlalarm ausloesen
const datenHash = () => hash(jahresDateien().map(f =>
    f + ':' + fs.readFileSync(path.join(DATEN, f), 'latin1').replace(/\r/g, '').length).join('\n'));

function zeilen() {
    return fs.readFileSync(QUELLE, 'utf8').split(/\r?\n/)
        .filter(z => /^\|/.test(z) && !/^\|[\s|:-]+\|$/.test(z))
        .map((z, i) => {
            const r = z.trim().replace(/^\||\|$/g, '').split('|').map(t => t.trim());
            if (r.length !== SPALTEN) throw new Error(`Tabellenzeile ${i + 1} hat ${r.length} statt ${SPALTEN} Spalten: ${r[2] || z}`);
            return r;
        });
}

function hookGrund() {
    const s = leseStand();
    const text = textHash() !== s.text, daten = datenHash() !== s.daten;
    if (!text && !daten) return null;
    return (daten ? 'In tests/jolpica-data hat sich der Bestand geaendert: DATENQUELLEN.md nachtragen (Bestand zeigt `node tools/spiegel-daten.js`). ' : '')
        + 'Der Reiter „Datenquellen" im Google Sheet ist nicht aktuell. Ablauf: (1) get_values Datenquellen!A:G im Sheet '
        + SHEET + ' lesen, als JSON-Array in eine Datei schreiben, `node tools/spiegel-daten.js --abgleich <datei>`; Eintraege des '
        + 'Nutzers zuerst in DATENQUELLEN.md uebernehmen. (2) `--zeilen`, dann batch_clear_values Datenquellen!A2:G und update_values '
        + 'mit range/values aus der erzeugten Datei. (3) Stichprobe lesen. (4) `--fertig`. (5) Dem Nutzer kurz sagen, was sich geaendert hat.';
}
module.exports = { hookGrund };

if (require.main === module) {
    const arg = process.argv[2] || '';
    if (arg === '--zeilen') {
        const z = zeilen();
        // Apostroph: update_values parst sonst wie die Oberflaeche (Zahl/Datum)
        fs.writeFileSync(ZIEL, JSON.stringify({ range: 'Datenquellen!A1', values: z.map(r => r.map(t => "'" + t)) }), 'utf8');
        console.log(`Werte: ${ZIEL}  (${z.length - 1} Zeilen + Kopf)`);
    } else if (arg === '--abgleich') {
        const alt = new Set((leseStand().zeilen || []));
        const fremd = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'))
            .map(r => Array.from({ length: SPALTEN }, (_, i) => String(r[i] ?? '').trim()))
            .filter(r => r.some(Boolean) && !alt.has(hash(r.join('|'))));
        console.log(fremd.length ? fremd.length + ' Zeile(n) im Sheet neu oder geaendert:' : 'Keine eigenen Eintraege im Sheet.');
        fremd.forEach(r => console.log('  ' + r.join(' | ')));
    } else if (arg === '--fertig') {
        fs.writeFileSync(STAND, JSON.stringify({
            text: textHash(), daten: datenHash(), gespiegelt: new Date().toISOString(), zeilen: zeilen().map(r => hash(r.join('|')))
        }, null, 1) + '\n', 'utf8');
        console.log('Eingetragen.');
    } else {
        console.log(hookGrund() ? '❌ Reiter ist nicht aktuell.' : '✅ Reiter ist aktuell.');
        const arten = {};
        for (const f of jahresDateien()) {
            const [, art, jahr] = f.match(/^(.*)-(\d{4})\.json$/);
            const a = arten[art] = arten[art] || { jahre: [], rennen: 0 };
            a.jahre.push(jahr);
            a.rennen += JSON.parse(fs.readFileSync(path.join(DATEN, f), 'utf8')).races.length;
        }
        for (const [k, a] of Object.entries(arten)) console.log(`  ${k}: ${a.jahre[0]}–${a.jahre.at(-1)}, ${a.jahre.length} Dateien, ${a.rennen} Rennen`);
    }
}
