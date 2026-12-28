// Befund: BEFUNDE.md 28.12.2026 (3). Aus dem Scratchpad übernommen am 28.12.2026.
// Team-Leiter: je Saison Konstrukteure nach realem Ø rel. Start sortiert; Spiel gegen real je Rang.
// Aufruf: SIMCORE_FROM_INDEX=1 node tests/team-leiter.js [Sims=4] [Start=1978] [Saisons=48]
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const [SIMS = 4, START = 1978, SAISONS = 48] = process.argv.slice(2).map(Number);
const ENDE = Math.min(START + SAISONS - 1, 2025);
const dek = y => Math.floor(y / 10) * 10;
const L = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'f1db-json-splitted', f), 'utf8'));
const races = L('f1db-races.json'); const indy = new Set(races.filter(r => r.circuitId === 'indianapolis' && r.year <= 1960).map(r => r.id));
const gridPos = {}; for (const g of L('f1db-races-starting-grid-positions.json')) if (g.positionNumber) gridPos[g.raceId + '|' + g.driverId] = g.positionNumber;
const PR = vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'data', 'f1db.js'), 'utf8').match(/const PACE_RATINGS=\{.*?\};/s)[0] + ';PACE_RATINGS');
const RAUS = new Set(['DNQ', 'DNPQ', 'EX', 'DNS']); const roh = [], st = {};
for (const r of L('f1db-races-race-results.json')) { if (indy.has(r.raceId) || r.year < START || r.year > ENDE || RAUS.has(r.positionText)) continue; roh.push(r); st[r.raceId] = (st[r.raceId] || 0) + 1; }
// real je (Jahr, Konstrukteur): Ø rel. Start, Starts, Ø pr[3], Podien, Punkteränge
const REAL = {};
for (const r of roh) { const g = gridPos[r.raceId + '|' + r.driverId] || r.gridPositionNumber; const k = r.year + '|' + r.constructorId, o = REAL[k] = REAL[k] || { rs: 0, rn: 0, st: 0, cs: 0, cn: 0, pod: 0 };
    o.st++; if (g) { o.rs += Math.min(1, g / st[r.raceId]); o.rn++; } const v = PR[r.driverId] && PR[r.driverId][r.year]; if (v && v[3] != null) { o.cs += v[3]; o.cn++; } if (r.positionNumber && r.positionNumber <= 3) o.pod++; }
// Rang je Saison nach realem Ø rel. Start (nur Konstrukteure mit ≥ 1/3 der Starts des Spitzenreiters an Starts)
const RANG = {}; const byY = {}; for (const k in REAL) { const [y, c] = k.split('|'); (byY[y] = byY[y] || []).push([c, REAL[k]]); }
for (const y in byY) { const mx = Math.max(...byY[y].map(x => x[1].st)); byY[y].filter(x => x[1].rn && x[1].st >= mx / 3).sort((a, b) => a[1].rs / a[1].rn - b[1].rs / b[1].rn).forEach(([c], i) => RANG[y + '|' + c] = i + 1); }
// Spiel — team.histId ist der Anzeigename (nicht der Slug): über f1db-constructors auf die ID abbilden
const NZ = x => String(x || '').toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, ''); const CID = {}; for (const c of L('f1db-constructors.json')) { CID[NZ(c.name)] = c.id; CID[NZ(c.id)] = c.id; if (c.fullName) CID[NZ(c.fullName)] = CID[NZ(c.fullName)] || c.id; }
const UNBEK = {};
const { getContext } = require(ROOT + '/tests/sim-core'); const ctx = getContext();
const G = {}; // (Jahr|Konstrukteur) → Summen über Sims
const EIG = {}, SP = {};
for (let s = 0; s < SIMS; s++) { ctx.initFromYear(START); const G1 = {};
    for (let y = START; y <= ENDE; y++) { const gs = ctx.GAME_STATE;
        for (let i = 0; i < gs.races.length; i++) { try { ctx.applyGuestMoves(i); ctx.simulateTraining(i); const q = ctx.simulateQualifying(i, false); const r = ctx.simulateRace(i, false); if (!r) continue;
            if (!gs.races[i].isIndy500) { const grid = {}; ((q && q.results) || []).forEach((e, j) => { grid[e.driver] = e.position || j + 1; }); const n = r.results.length;
                for (const e of r.results) { if (!e.driver) continue; const t = gs.teams.find(x => x.id === e.team); if (!t) continue; const c = CID[NZ(t.histId)] || CID[NZ(t.name)] || (UNBEK[t.histId || t.name] = 1, 'x:' + (t.histId || t.name)); const k = y + '|' + c; for (const Z of [G, G1]) { const o = Z[k] = Z[k] || { rs: 0, rn: 0, st: 0, cs: 0, pod: 0 };
                    o.st++; o.cs += t.carSpeed; const g = grid[e.driver]; if (g) { o.rs += Math.min(1, g / n); o.rn++; } if (!e.dnf && e.position <= 3) o.pod++; } } }
            ctx.applyRaceResults(r); } catch (err) { if (process.env.DEBUG) console.error(err); } }
        ctx.processSeasonEndEvents(); ctx.startNewSeason(); }
    const gy = {}; for (const k in G1) { const [y, c] = k.split('|'); (gy[y] = gy[y] || []).push([c, G1[k]]); }
    for (const y in gy) { const mx = Math.max(...gy[y].map(x => x[1].st)); const l = gy[y].filter(x => x[1].rn && x[1].st >= mx / 3).sort((a, b) => a[1].rs / a[1].rn - b[1].rs / b[1].rn);
        l.forEach(([c, o], i) => { const rg = i + 1, b = rg <= 6 ? 'R' + rg : rg <= 9 ? 'R7-9' : 'R10+', a = EIG[dek(+y) + '|' + b] = EIG[dek(+y) + '|' + b] || { n: 0, r: 0, c: 0, p: 0, st: 0 }; a.n++; a.r += o.rs / o.rn; a.c += o.cs / o.st; a.p += o.pod; a.st += o.st; });
        // Spearman Spiel-Rang gegen Real-Rang (gemeinsame Konstrukteure)
        const gem = l.filter(([c]) => RANG[y + '|' + c]); if (gem.length >= 5) { const rr = gem.map(([c]) => RANG[y + '|' + c]); const ord = rr.map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]); const rk = []; ord.forEach(([, i], j) => rk[i] = j);
            const nn = gem.length; let d2 = 0; rk.forEach((v, i) => d2 += (v - i) ** 2); const rho = 1 - 6 * d2 / (nn * (nn * nn - 1)); const ab = +y - START; const bk = ab < 3 ? 'Jahr 1-3' : ab < 10 ? 'Jahr 4-10' : 'Jahr 11+'; const z = SP[bk] = SP[bk] || { n: 0, s: 0 }; z.n++; z.s += rho; } }
    console.error('Sim ' + (s + 1)); }
// Ausgabe je Dekade × realer Rang
const A = {};
for (const k in RANG) { const rg = RANG[k], y = +k.split('|')[0], b = rg <= 6 ? 'R' + rg : rg <= 9 ? 'R7-9' : 'R10+'; const a = A[dek(y) + '|' + b] = A[dek(y) + '|' + b] || { n: 0, gr: 0, gn: 0, rr: 0, gc: 0, gcn: 0, rc: 0, rcn: 0, gp: 0, gst: 0, rp: 0, rst: 0, fehlt: 0 };
    const R = REAL[k], g = G[k]; a.n++; a.rr += R.rs / R.rn; if (R.cn) { a.rc += R.cs / R.cn; a.rcn++; } a.rp += R.pod; a.rst += R.st;
    if (g && g.rn) { a.gr += g.rs / g.rn; a.gn++; a.gc += g.cs / g.st; a.gcn++; a.gp += g.pod / SIMS; a.gst += g.st / SIMS; } else a.fehlt++; }
const F = (v, p = 3) => v == null || isNaN(v) ? '–' : v.toFixed(p);
console.log('Dekade Rang | Saisons (fehlt im Spiel) | rel. Start Spiel · real | carSpeed Spiel · real pr[3] | Podien je Start % Spiel · real');
for (const k of Object.keys(A).sort((a, b) => { const [da, ra] = a.split('|'), [db, rb] = b.split('|'); return da - db || parseInt(ra.slice(1)) - parseInt(rb.slice(1)); })) { const a = A[k];
    console.log(k.padEnd(12), String(a.n).padStart(3) + ' (' + a.fehlt + ')', '|', F(a.gr / a.gn) + ' · ' + F(a.rr / a.n), '|', F(a.gc / a.gcn, 1) + ' · ' + F(a.rc / a.rcn, 1), '|', F(100 * a.gp / a.gst, 1) + ' · ' + F(100 * a.rp / a.rst, 1)); }

console.log('ohne Zuordnung:', Object.keys(UNBEK).slice(0, 40).join(', '));
console.log('\nEigene Rangliste des Spiels (je Saison nach Spiel-Ø rel. Start) · reale Rangliste:');
console.log('Dekade Rang | rel. Start Spiel · real | carSpeed Spiel | Podien je Start % Spiel · real');
for (const k of Object.keys(EIG).sort((a, b) => { const [da, ra] = a.split('|'), [db, rb] = b.split('|'); return da - db || parseInt(ra.slice(1)) - parseInt(rb.slice(1)); })) { const e = EIG[k], a = A[k]; if (!a) continue;
    console.log(k.padEnd(12), F(e.r / e.n) + ' · ' + F(a.rr / a.n), '|', F(e.c / e.n, 1), '|', F(100 * e.p / e.st, 1) + ' · ' + F(100 * a.rp / a.rst, 1)); }
console.log('\nSpearman Team-Reihenfolge Spiel gegen real je Jahre seit Start:', Object.entries(SP).map(([k, z]) => k + ' ' + F(z.s / z.n) + ' (n ' + z.n + ')').join('  '));
