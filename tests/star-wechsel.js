#!/usr/bin/env node
// Wechseln starke Stammfahrer mitten in der Saison das Team, und geht es dabei abwärts? Spiel gegen F1DB (ohne Indy 500).
// Anlass: Fangio 1953 im Spiel in 6 von 20 Läufen per _wechselAusfuehren weg von Maserati, 2× zu HWM (BEFUNDE 29.12.2026).
// Stark = oberstes Fünftel nach Pace unter den Stammfahrern der Saison (≥ halbe Saison); Spiel d.pace, real PACE_RATINGS.
// Wechsel = Fahrer fährt in der Saison für ≥ 2 Teams, je ≥ 1 Start und das zweite Team bis Saisonende (kein Hin und Zurück).
// Gastspiel = anderes Team dazwischen, danach zurück. Abwärts = neues Team mit schlechterem Ø rel. Startplatz der Saison um > 0,15.
// Aufruf: SIMCORE_FROM_INDEX=1 node tests/star-wechsel.js [Startjahre=1950,1960,1975] [Sims=3] [Saisons=10]
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const START = (process.argv[2] || '1950,1960,1975').split(',').map(Number), SIMS = Number(process.argv[3]) || 3, SAISONS = Number(process.argv[4]) || 10;
const L = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'f1db-json-splitted', f), 'utf8'));
const PR = vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'data', 'f1db.js'), 'utf8').match(/const PACE_RATINGS=\{.*?\};/s)[0] + ';PACE_RATINGS');
// starts: [{ y, rd, f, team, rel }] → je Saison: Stammfahrer, oberstes Fünftel nach pace(y,f), Wechsel/Gastspiel/abwärts
function auswerten(starts, pace) {
    const Z = { stars: 0, wechsel: 0, abwaerts: 0, gast: 0, faelle: [], wege: {} }; const byY = {};
    for (const s of starts) (byY[s.y] = byY[s.y] || []).push(s);
    for (const [y, l] of Object.entries(byY)) { const rennen = new Set(l.map(s => s.rd)).size; const T = {}, F = {};
        for (const s of l) { if (s.rel != null) { const t = T[s.team] = T[s.team] || { s: 0, n: 0 }; t.s += s.rel; t.n++; } (F[s.f] = F[s.f] || []).push(s); }
        const stamm = Object.entries(F).filter(([f, a]) => a.length >= rennen / 2 && pace(+y, f) != null).sort((a, b) => pace(+y, b[0]) - pace(+y, a[0]));
        const stars = stamm.slice(0, Math.max(1, Math.round(stamm.length / 5)));
        for (const [f, a] of stars) { Z.stars++; const seq = a.sort((p, q) => p.rd - q.rd).map(s => s.team); const teams = [...new Set(seq)]; if (teams.length < 2) continue;
            const letztes = seq[seq.length - 1], erstes = seq[0];
            if (letztes === erstes) { Z.gast++; continue; }
            Z.wechsel++; if (a[0].id) { const wl = WLOG.filter(x => x.id === a[0].id && x.y === +y).map(x => x.weg); const k = wl[0] || '?'; Z.wege[k] = (Z.wege[k] || 0) + 1; a._weg = k; } const rel = t => T[t] ? T[t].s / T[t].n : 0.5; const ab = rel(letztes) - rel(erstes) > 0.15; if (ab) Z.abwaerts++;
            if (Z.faelle.length < 12) Z.faelle.push(`${f} ${y}: ${erstes} → ${letztes}${ab ? ' (abwärts)' : ''}${a._weg ? ' [' + a._weg + ']' : ''}`); } }
    return Z;
}
const races = L('f1db-races.json'); const indy = new Set(races.filter(r => r.circuitId === 'indianapolis' && r.year <= 1960).map(r => r.id)); const RD = {}; for (const r of races) RD[r.id] = r.round;
const grid = {}; for (const g of L('f1db-races-starting-grid-positions.json')) if (g.positionNumber) grid[g.raceId + '|' + g.driverId] = g.positionNumber;
const KN = {}; for (const c of L('f1db-constructors.json')) KN[c.id] = c.name;
const roh = L('f1db-races-race-results.json').filter(r => !indy.has(r.raceId) && !['DNQ', 'DNPQ', 'EX', 'DNS'].includes(r.positionText)); const nSt = {}; for (const r of roh) nSt[r.raceId] = (nSt[r.raceId] || 0) + 1;
const realAlle = roh.map(r => { const g = grid[r.raceId + '|' + r.driverId] || r.gridPositionNumber; return { y: r.year, rd: RD[r.raceId], f: r.driverId, team: KN[r.constructorId] || r.constructorId, rel: g ? g / nSt[r.raceId] : null }; });
const realPace = (y, f) => PR[f] && PR[f][y] ? PR[f][y][0] : null;
const { getContext } = require('./sim-core'); const ctx = getContext();
// Weg je Teamwechsel im Spiel: Hüllen um die Wege, Zuordnung zur innersten (Teamwechsel, die in einem inneren Aufruf schon notiert sind, zählen außen nicht)
const WEGE = ['_wechselAusfuehren', '_gastspielAusfuehren', '_debuetAusfuehren', '_vertreterHolen', 'cockpitLeerAufloesen', 'acquireSeatDriver', 'applyGuestMoves', 'applyRaceResults'];
let WLOG = []; let SEQ = 0;
for (const w of WEGE) { const o = ctx[w]; if (typeof o !== 'function') continue;
    ctx[w] = function (...a) { const gs = ctx.GAME_STATE; const vor = new Map(gs.drivers.map(d => [d.id, d.team])); const start = SEQ;
        const r = o.apply(this, a);
        for (const d of gs.drivers) if (vor.has(d.id) && vor.get(d.id) && d.team && vor.get(d.id) !== d.team && !WLOG.some(x => x.seq >= start && x.id === d.id)) {
            let weg = w; if (w === 'acquireSeatDriver') { const src = (d._poachedThisRace || d.replacedInYear) ? '' : ''; weg = 'acquireSeatDriver(' + ((a[2] && a[2].replacedVictim) ? 'Ersatz' : 'ohne Opfer') + ')' + src; }
            WLOG.push({ seq: ++SEQ, id: d.id, y: gs.currentYear, weg }); }
        return r; }; }
const zeile = Z => `Stars ${Z.stars} · Wechsel ${(100 * Z.wechsel / (Z.stars || 1)).toFixed(1)} % · davon abwärts ${Z.wechsel ? (100 * Z.abwaerts / Z.wechsel).toFixed(0) : 0} % · Gastspiel ${(100 * Z.gast / (Z.stars || 1)).toFixed(1)} %`;
console.log(`Starke Stammfahrer (oberstes Fünftel nach Pace) mit Teamwechsel mitten in der Saison · Spiel ${SIMS} Sims × ${SAISONS} Saisons je Start`);
for (const y0 of START) { const G = { stars: 0, wechsel: 0, abwaerts: 0, gast: 0, faelle: [], wege: {} };
    for (let s = 0; s < SIMS; s++) { ctx.initFromYear(y0); const st = [], pc = {}; WLOG = [];
        for (let y = y0; y < y0 + SAISONS; y++) { const gs = ctx.GAME_STATE;
            for (let i = 0; i < gs.races.length; i++) { try { ctx.applyGuestMoves(i); ctx.simulateTraining(i); const q = ctx.simulateQualifying(i, false); const r = ctx.simulateRace(i, false); if (!r) continue;
                if (!gs.races[i].isIndy500) { const g = {}; ((q && q.results) || []).forEach((e, j) => { g[e.driver] = e.position || j + 1; }); const n = r.results.length;
                    for (const e of r.results) { if (!e.driver) continue; const d = gs.drivers.find(x => x.id === e.driver); const t = gs.teams.find(x => x.id === e.team);
                        const f = d ? (d.histId || d.name) : e.driver; pc[y + '|' + f] = d ? (d.pace || d.currentPace) : null; st.push({ y, rd: i, f, id: e.driver, team: t ? (t.histId || t.name) : e.team, rel: g[e.driver] ? g[e.driver] / n : null }); } }
                ctx.applyRaceResults(r); } catch (e) { if (process.env.DEBUG) console.error(e); } }
            ctx.processSeasonEndEvents(); ctx.startNewSeason(); }
        const Z = auswerten(st, (y, f) => pc[y + '|' + f] ?? null); for (const k of ['stars', 'wechsel', 'abwaerts', 'gast']) G[k] += Z[k]; for (const [k, v] of Object.entries(Z.wege)) G.wege[k] = (G.wege[k] || 0) + v; G.faelle.push(...Z.faelle); console.error(y0, 'Sim', s + 1); }
    const R = auswerten(realAlle.filter(s => s.y >= y0 && s.y < y0 + SAISONS), realPace);
    console.log(`\n${y0}–${y0 + SAISONS - 1}\n  Spiel: ${zeile(G)}\n  real : ${zeile(R)}`);
    console.log('  Weg der Spiel-Wechsel: ' + (Object.entries(G.wege).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v).join(' · ') || '–'));
    if (G.faelle.length) console.log('  Spiel-Fälle: ' + G.faelle.slice(0, process.env.ALLE_FAELLE ? 999 : 8).join(' · '));
    if (R.faelle.length) console.log('  real-Fälle : ' + R.faelle.join(' · ')); }
