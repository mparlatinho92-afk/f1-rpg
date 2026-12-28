// Befund: BEFUNDE.md 28.12.2026 (A/B). Aus dem Scratchpad übernommen am 28.12.2026.
// Auto-Bremse: wo entsteht der Vorsprung starker Fahrer in schwachen Autos? Spiel gegen F1DB, ohne Indy 500.
// Aufruf: SIMCORE_FROM_INDEX=1 node tests/auto-bremse.js [Sims=6] [Start=1978] [Saisons=48]
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const [SIMS = 6, START = 1978, SAISONS = 48] = process.argv.slice(2).map(Number);
const ENDE = START + SAISONS - 1, AB = START + 2;
const dek = y => Math.floor(y / 10) * 10;
const grp = m => m == null ? 'ohne' : m <= 0.25 ? 'vorn' : m <= 0.45 ? 'M-vorn' : m <= 0.65 ? 'M-hint' : 'hinten';
const PB = p => p == null ? '?' : p < 74 ? '<74' : p < 80 ? '74-79' : p < 85 ? '80-84' : '85+';
// starts: {y, rk, fahrer, team, pace, rel (Start), fin (Zielplatz/Ankommende oder null), pod}
function auswerten(starts) {
    const erst = {}; for (const s of starts) if (erst[s.fahrer] === undefined || s.y < erst[s.fahrer]) erst[s.fahrer] = s.y;
    // Team-Stärke = rel. Start der Erfahrenen; dazu "Auto" = rel. Start des Teams bereinigt um Pace: Mittel der Erfahrenen
    const T = {}; for (const s of starts) { const k = s.y + '|' + s.team, t = T[k] = T[k] || { ve: 0, vn: 0 }; if (s.rel != null && erst[s.fahrer] !== s.y) { t.ve += s.rel; t.vn++; } }
    const A = {}, D = {};
    for (const s of starts) { if (s.y < AB) continue; const t = T[s.y + '|' + s.team]; const g = grp(t && t.vn ? t.ve / t.vn : null);
        if (g === 'ohne' || erst[s.fahrer] === s.y) continue;
        const k = dek(s.y) + '|' + g + '|' + PB(s.pace), o = A[k] = A[k] || { st: 0, rel: 0, rn: 0, fin: 0, fn: 0, pod: 0, ziel: 0 };
        o.st++; if (s.pod) o.pod++; if (s.rel != null) { o.rel += s.rel; o.rn++; } if (s.fin != null) { o.fin += s.fin; o.fn++; } }
    // Teamkollegen-Duell: gleiches Rennen, gleiches Team, beide erfahren, Pace bekannt → Steigung Δrel / ΔPace
    const R = {}; for (const s of starts) if (s.y >= AB && s.rel != null && s.pace != null && erst[s.fahrer] !== s.y) (R[s.rk + '|' + s.team] = R[s.rk + '|' + s.team] || []).push(s);
    for (const l of Object.values(R)) { if (l.length !== 2) continue; const [a, b] = l, dp = a.pace - b.pace; if (Math.abs(dp) < 1) continue;
        const z = D[dek(a.y)] = D[dek(a.y)] || { n: 0, sxy: 0, sxx: 0, b: {} }; const dr = a.rel - b.rel; z.n++; z.sxy += dp * dr; z.sxx += dp * dp; if (a.fin != null && b.fin != null) { z.fn = (z.fn || 0) + 1; z.fxy = (z.fxy || 0) + dp * (a.fin - b.fin); z.fxx = (z.fxx || 0) + dp * dp; }
        const ab = Math.abs(dp) < 4 ? '1-3' : Math.abs(dp) < 8 ? '4-7' : '8+'; const zb = z.b[ab] = z.b[ab] || { n: 0, d: 0, vorn: 0 }; zb.n++; zb.d += Math.sign(dp) * dr; if (Math.sign(dp) * dr < 0) zb.vorn++; }
    return { A, D };
}
// ── real ──
const L = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'f1db-json-splitted', f), 'utf8'));
const races = L('f1db-races.json'); const indy = new Set(races.filter(r => r.circuitId === 'indianapolis' && r.year <= 1960).map(r => r.id));
const gridPos = {}; for (const g of L('f1db-races-starting-grid-positions.json')) if (g.positionNumber) gridPos[g.raceId + '|' + g.driverId] = g.positionNumber;
const ENTR = {}; for (const e of L('f1db-seasons-entrants-drivers.json')) for (const rd of e.rounds || []) ENTR[e.year + '|' + rd + '|' + e.driverId + '|' + e.constructorId] = e.entrantId;
const PR = vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'data', 'f1db.js'), 'utf8').match(/const PACE_RATINGS=\{.*?\};/s)[0] + ';PACE_RATINGS');
const RAUS = new Set(['DNQ', 'DNPQ', 'EX', 'DNS']); const roh = [], st = {}, an = {};
for (const r of L('f1db-races-race-results.json')) { if (indy.has(r.raceId) || r.year < START || r.year > Math.min(ENDE, 2025) || RAUS.has(r.positionText)) continue; roh.push(r); st[r.raceId] = (st[r.raceId] || 0) + 1; if (r.positionNumber) an[r.raceId] = (an[r.raceId] || 0) + 1; }
const realStarts = roh.map(r => { const g = gridPos[r.raceId + '|' + r.driverId] || r.gridPositionNumber || null; const v = PR[r.driverId] && PR[r.driverId][r.year];
    return { y: r.year, rk: r.raceId, fahrer: r.driverId, team: (ENTR[r.year + '|' + r.round + '|' + r.driverId + '|' + r.constructorId] || '?') + '|' + r.constructorId, pace: v ? v[0] : null,
        rel: g ? Math.min(1, g / st[r.raceId]) : null, fin: r.positionNumber ? r.positionNumber / an[r.raceId] : null, pod: !!(r.positionNumber && r.positionNumber <= 3) }; });
const RE = auswerten(realStarts);
// ── Spiel ──
const { getContext } = require(ROOT + '/tests/sim-core'); const ctx = getContext();
const GA = {}, GD = {}; const add = (Z, k, o) => { const t = Z[k] = Z[k] || {}; for (const f in o) if (typeof o[f] === 'number') t[f] = (t[f] || 0) + o[f]; };
for (let s = 0; s < SIMS; s++) { ctx.initFromYear(START); const starts = [];
    for (let y = START; y <= ENDE; y++) { const gs = ctx.GAME_STATE;
        for (let i = 0; i < gs.races.length; i++) { try { ctx.applyGuestMoves(i); ctx.simulateTraining(i); const q = ctx.simulateQualifying(i, false); const r = ctx.simulateRace(i, false); if (!r) continue;
            if (!gs.races[i].isIndy500) { const grid = {}; ((q && q.results) || []).forEach((e, j) => { grid[e.driver] = e.position || j + 1; }); const n = r.results.length, nf = r.results.filter(e => !e.dnf).length;
                for (const e of r.results) { if (!e.driver) continue; const d = gs.drivers.find(x => x.id === e.driver); const g = grid[e.driver];
                    starts.push({ y, rk: y + '|' + i, fahrer: (d && (d.histId || d.name)) || e.name, team: e.team, pace: d ? (d.currentPace || d.pace) : null,
                        rel: g ? Math.min(1, g / n) : null, fin: !e.dnf && e.position ? e.position / nf : null, pod: !e.dnf && e.position <= 3 }); } }
            ctx.applyRaceResults(r); } catch (err) { if (process.env.DEBUG) console.error(err); } }
        ctx.processSeasonEndEvents(); ctx.startNewSeason(); }
    const { A, D } = auswerten(starts); for (const k in A) add(GA, k, A[k]);
    for (const k in D) { add(GD, k, D[k]); for (const b in D[k].b) add(GD, k + '|' + b, D[k].b[b]); }
    console.error('Sim ' + (s + 1)); }
const f3 = (a, b) => b ? (a / b).toFixed(3) : '–', pc = (a, b) => b ? (100 * a / b).toFixed(1) : '–';
console.log('Erfahrene: Dekade|Gruppe|Pace — Starts je Sim · real | rel. Start | rel. Ziel (Ankommende) | Podien je Start %');
for (const k of Object.keys(RE.A).sort()) { if (!/M-hint|hinten/.test(k)) continue; const a = GA[k] || {}, b = RE.A[k];
    console.log(k.padEnd(20), ((a.st || 0) / SIMS).toFixed(0) + ' · ' + b.st, '|', f3(a.rel, a.rn) + ' · ' + f3(b.rel, b.rn), '|', f3(a.fin, a.fn) + ' · ' + f3(b.fin, b.fn), '|', pc(a.pod || 0, a.st) + ' · ' + pc(b.pod, b.st)); }
console.log('\nTeamkollegen-Duell (beide erfahren, gleiches Rennen): Steigung Δrel. Start je Pace-Punkt, Spiel · real; je |ΔPace|: Ø Vorsprung des Schnelleren in rel. Start · Anteil vorn %');
for (const d of Object.keys(RE.D).sort()) { const a = GD[d] || {}, b = RE.D[d];
    console.log(d + 'er', (a.sxx ? (a.sxy / a.sxx).toFixed(4) : '–') + ' · ' + (b.sxy / b.sxx).toFixed(4), '|', ['1-3', '4-7', '8+'].map(x => { const g = GD[d + '|' + x] || {}, r = b.b[x] || {}; return x + ': ' + f3(-(g.d || 0), g.n) + ' · ' + f3(-(r.d || 0), r.n) + ' (' + pc(g.vorn || 0, g.n) + ' · ' + pc(r.vorn || 0, r.n) + ')'; }).join('  '));
}

console.log('\nZiel-Steigung (beide angekommen) Δrel. Zielplatz je Pace-Punkt, Spiel · real:', Object.keys(RE.D).sort().map(d => d + ' ' + ((GD[d] && GD[d].fxx) ? (GD[d].fxy / GD[d].fxx).toFixed(4) : '–') + '·' + (RE.D[d].fxy / RE.D[d].fxx).toFixed(4)).join('  '));
