/**
 * rueckkehr-normal-real.js — Wie oft kommen gewöhnliche Stammfahrer nach einem Weggang real zurück? (F1DB, 19.12.2026)
 * Stammfahrer = ≥ halbe Saison, kein Podium in dieser Saison, im Folgejahr kein Start. Zurück = irgendein Start bis 10 Jahre später.
 * Je Dekade: Weggänge, zurück, davon mit ≥ 5 Starts im Rückkehrjahr, Jahre Pause. Nur Weggänge bis 2019.
 * Aufruf: node tests/rueckkehr-normal-real.js
 */
const P = require('path').join(__dirname, '..', 'f1db-json-splitted') + '/';
const RA = require(P + 'f1db-races.json'), R = require(P + 'f1db-races-race-results.json');
const indy = new Set(RA.filter(r => r.grandPrixId === 'indianapolis' && r.year <= 1960).map(r => r.id)), yr = {}, nR = {}, st = {}, pod = {};
RA.forEach(r => { yr[r.id] = r.year; if (!indy.has(r.id)) nR[r.year] = (nR[r.year] || 0) + 1; });
R.forEach(e => { if (indy.has(e.raceId) || /^(DNQ|DNPQ|DNS|DNP)$/.test(e.positionText)) return; const y = yr[e.raceId];
    (st[y] ??= {})[e.driverId] = ((st[y] ??= {})[e.driverId] || 0) + 1; if (e.positionNumber && e.positionNumber <= 3) (pod[y] ??= {})[e.driverId] = 1; });
const dek = {};
for (let y = 1950; y <= 2019; y++) for (const d in st[y]) {
    if (st[y][d] < nR[y] / 2 || (pod[y] || {})[d] || (st[y + 1] || {})[d]) continue;
    const o = dek[Math.floor(y / 10) * 10] ??= { weg: 0, zurueck: 0, voll: 0, pause: {}, namen: [] }; o.weg++;
    for (let k = y + 2; k <= Math.min(2025, y + 11); k++) if ((st[k] || {})[d]) { o.zurueck++; if (st[k][d] >= 5) o.voll++; o.pause[k - y - 1] = (o.pause[k - y - 1] || 0) + 1; o.namen.push(d + ' ' + k); break; }
}
for (const k in dek) { const o = dek[k]; console.log(`${k}er: ${o.weg} weg, ${o.zurueck} zurück (${Math.round(100 * o.zurueck / o.weg)} %), davon ≥ 5 Starts ${o.voll} · Pause in Jahren ${JSON.stringify(o.pause)} · ${o.namen.slice(0, 8).join(', ')}`); }
