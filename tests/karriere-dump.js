/**
 * karriere-dump.js — Karriere eines Fahrers aus einem exportierten Spielstand (NDJSON ab v0.9.21.x), Saison für Saison:
 * Teams je Rennen, WM-Rang, Punkte, Bewertung, Ansehen, Vertrag, dazu Wechsel/Abgänge mit Grund und Team-Umfeld.
 *   node tests/karriere-dump.js <spielstand.json> <Namensteil>
 */
'use strict';
const fs = require('fs');
const [, , datei, name] = process.argv;
if (!name) { console.error('Aufruf: node tests/karriere-dump.js <spielstand.json> <Namensteil>'); process.exit(1); }
const saetze = fs.readFileSync(datei, 'utf8').split('\n').filter(Boolean).map(z => JSON.parse(z));
const core = saetze.find(r => r._t === 'core').state;
const saisons = saetze.filter(r => r._t === 'season').map(r => r.d);
const passt = s => typeof s === 'string' && s.toLowerCase().includes(name.toLowerCase());
const f = core.drivers.concat(core.reservePool || []).find(d => passt(d.name))
    || saisons.flatMap(s => s.drivers || []).find(d => passt(d.name || d.n));
if (!f) { console.error('Nicht gefunden'); process.exit(1); }
const id = f.id;
const liste = v => Array.isArray(v) ? v : v && typeof v === 'object' ? Object.entries(v).map(([k, x]) => ({ id: k, ...x })) : [];
console.log(f.name, id, 'geb.', f.birthDate || f.birthYear, '· Pace', f.pace, 'Potenzial', f.potentialPace, '· aktuell', f.team, 'bis', f.contractEnd);
for (const s of saisons) {
    const jahr = s.year;
    const ereignisse = [...liste(s.transfers), ...liste(s.retirements)].filter(t => JSON.stringify(t).includes(id) || passt(t.name || t.driverName));
    const fahrten = liste(s.results).map(r => { const e = (r.res || r.results || []).find(x => (x.d || x.driver) === id); return e ? (e.tmn || e.team || '?') + ':' + (e.dnf ? 'x' : e.p ?? e.position) : '–'; });
    if (!ereignisse.length && !fahrten.some(x => x !== '–')) continue;
    const wm = liste(s.driverStandings).sort((a, b) => (b.points || 0) - (a.points || 0));
    const rang = wm.findIndex(x => x.id === id) + 1;
    const kompakt = []; for (const x of fahrten) { const [t, p] = x.split(':'); const l = kompakt[kompakt.length - 1]; if (l && l.t === t) l.p.push(p); else kompakt.push({ t, p: [p] }); }
    console.log(`\n${jahr} WM ${rang || '–'} ${(wm[rang - 1] || {}).points ?? ''} P · Meister ${s.champion}` + ` · Rennen ${fahrten.filter(x => x !== '–').length}/${fahrten.length}`);
    console.log('  ' + kompakt.map(k => k.t === '–' ? `[fehlt ${k.p.length}]` : `${k.t} ${k.p.join(' ')}`).join(' | '));
    const e = liste(s.drivers).find(d => d.id === id); if (e) console.log('  Archiv: ' + JSON.stringify(e).slice(0, 600));
    for (const t of ereignisse) console.log('  → ' + JSON.stringify(t).slice(0, 400));
}
