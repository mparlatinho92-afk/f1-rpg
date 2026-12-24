/**
 * rueckzug-staerke-real.js — Hören starke Fahrer seltener „auf Raten" auf? (24.12.2026, F1DB, ohne Indy 500)
 * Je Fahrer-Saison mit ≥ 5 Starts (bis 2022, damit Folgejahre bekannt sind): was kommt danach?
 *   weiter  = später noch eine Saison mit ≥ 5 Starts
 *   raten   = später nur noch Jahre mit ≤ 2 Starts (Rückzug auf Raten)
 *   ende    = danach kein Start mehr
 *   sonst   = später nur 3–4 Starts
 * Nach WM-Platz und nach Alter in dieser Saison. Realer Tod im Folgejahr (fatal-accidents.js) zählt nicht als Rückzug.
 * Aufruf: node tests/rueckzug-staerke-real.js
 */
const path = require('path'), fs = require('fs'), R = path.join(__dirname, '..', 'f1db-json-splitted') + '/';
const races = require(R + 'f1db-races.json'), res = require(R + 'f1db-races-race-results.json'), ds = require(R + 'f1db-seasons-driver-standings.json'), drv = require(R + 'f1db-drivers.json');
const FA = require('vm').runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'data', 'fatal-accidents.js'), 'utf8') + ';REAL_FATAL_ACCIDENTS');
const indy = new Set(races.filter(r => r.grandPrixId === 'indianapolis').map(r => r.id));
const geb = new Map(drv.map(d => [d.id, d.dateOfBirth ? +d.dateOfBirth.slice(0, 4) : null]));
const wm = new Map(ds.map(x => [x.driverId + '|' + x.year, x.positionNumber]));
const st = {}; for (const e of res) { if (indy.has(e.raceId)) continue; ((st[e.driverId] = st[e.driverId] || {})[e.year] = st[e.driverId][e.year] || new Set()).add(e.raceId); }
const zeilen = [];
for (const d in st) { const ys = Object.keys(st[d]).map(Number).sort((a, b) => a - b);
  for (const y of ys) { if (y > 2022 || st[d][y].size < 5) continue;
    const spaeter = ys.filter(z => z > y), n = z => st[d][z].size;
    const tod = FA[d] && +FA[d].tod.slice(0, 4) <= (spaeter.length ? spaeter[spaeter.length - 1] : y) + 1 && +FA[d].tod.slice(0, 4) >= y;
    const art = spaeter.some(z => n(z) >= 5) ? 'weiter' : !spaeter.length ? 'ende' : spaeter.every(z => n(z) <= 2) ? 'raten' : 'sonst';
    zeilen.push({ d, y, art, tod, wm: wm.get(d + '|' + y) || 99, alter: geb.get(d) ? y - geb.get(d) : null }); } }
const tab = (titel, gruppen) => { console.log(`\n${titel}`); console.log('  Gruppe                 n     weiter   raten    ende   sonst   | raten unter allen, die NICHT voll weiterfahren');
  for (const [name, f] of gruppen) { const a = zeilen.filter(z => f(z) && !(z.tod && z.art !== 'weiter')); const c = k => a.filter(z => z.art === k).length;
    const p = k => (100 * c(k) / a.length).toFixed(1).padStart(5) + ' %'; const nicht = a.length - c('weiter');
    console.log(`  ${name.padEnd(18)} ${String(a.length).padStart(5)}  ${p('weiter')} ${p('raten')} ${p('ende')} ${p('sonst')}  | ${(100 * c('raten') / Math.max(1, nicht)).toFixed(1)} % (${c('raten')}/${nicht})`); } };
const wmG = [['WM 1–3', z => z.wm <= 3], ['WM 4–6', z => z.wm >= 4 && z.wm <= 6], ['WM 7–12', z => z.wm >= 7 && z.wm <= 12], ['WM 13+ / ohne Pkt', z => z.wm >= 13]];
tab('Alle Jahre, nach WM-Platz', wmG);
tab('Alter ≥ 33, nach WM-Platz', wmG.map(([n, f]) => [n, z => f(z) && z.alter >= 33]));
tab('1950–1969, nach WM-Platz', wmG.map(([n, f]) => [n, z => f(z) && z.y <= 1969]));
tab('1970–2022, nach WM-Platz', wmG.map(([n, f]) => [n, z => f(z) && z.y >= 1970]));
tab('Nach Alter', [['bis 29', z => z.alter < 30], ['30–34', z => z.alter >= 30 && z.alter <= 34], ['35–39', z => z.alter >= 35 && z.alter <= 39], ['40+', z => z.alter >= 40]]);
console.log('\nRückzug auf Raten nach WM 1–6:', zeilen.filter(z => z.art === 'raten' && z.wm <= 6 && !z.tod).map(z => `${z.d} ${z.y} (WM ${z.wm}, ${z.alter})`).join(' · '));
