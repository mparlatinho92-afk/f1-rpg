// Befund: BEFUNDE.md 28.12.2026 (2). Aus dem Scratchpad übernommen am 28.12.2026.
// Woher kommen die Podien der hinteren Mitte? Spiel gegen F1DB, ohne Indy 500. Alle Fahrer (auch Rookies).
// Aufruf: SIMCORE_FROM_INDEX=1 node tests/podien-herkunft.js [Sims=6] [Start=1978] [Saisons=48]
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const [SIMS = 6, START = 1978, SAISONS = 48] = process.argv.slice(2).map(Number);
const ENDE = START + SAISONS - 1, AB = START + 2;
const dek = y => y < 2000 ? '1980-99' : '2000-25';
const grp = m => m == null ? 'ohne' : m <= 0.25 ? 'vorn' : m <= 0.45 ? 'M-vorn' : m <= 0.65 ? 'M-hint' : 'hinten';
const GB = g => g == null ? '?' : g <= 3 ? 'P1-3' : g <= 6 ? 'P4-6' : g <= 10 ? 'P7-10' : 'P11+';
// starts: {y, rk, fahrer, team, grid (abs), rel, dnf, pos, rain, rot}
function auswerten(starts) {
    const erst = {}; for (const s of starts) if (erst[s.fahrer] === undefined || s.y < erst[s.fahrer]) erst[s.fahrer] = s.y;
    const T = {}; for (const s of starts) { const k = s.y + '|' + s.team, t = T[k] = T[k] || { ve: 0, vn: 0 }; if (s.rel != null && erst[s.fahrer] !== s.y) { t.ve += s.rel; t.vn++; } }
    const R = {}; for (const s of starts) { if (s.y < AB) continue; const t = T[s.y + '|' + s.team]; s.g = grp(t && t.vn ? t.ve / t.vn : null); (R[s.rk] = R[s.rk] || []).push(s); }
    const Z = {}; const z = k => Z[k] = Z[k] || 0; const inc = (k, v = 1) => { z(k); Z[k] += v; };
    for (const l of Object.values(R)) { const D = dek(l[0].y); inc(D + '|rennen');
        const vorn = l.filter(s => s.g === 'vorn'), vDnf = vorn.filter(s => s.dnf).length; inc(D + '|vornStarter', vorn.length); inc(D + '|vornDnf', vDnf);
        inc(D + '|finisher', l.filter(s => !s.dnf).length); inc(D + '|starter', l.length);
        const vk = vDnf >= 2 ? '2+' : String(vDnf);
        // Podestplätze, die NICHT an vorn gehen
        const pod = l.filter(s => !s.dnf && s.pos <= 3); for (const p of pod) inc(D + '|podGrp|' + p.g);
        inc(D + '|vornDnfK|' + vk); for (const p of pod) if (p.g === 'M-hint') inc(D + '|mhPodVornDnf|' + vk);
        if (l[0].rain) { inc(D + '|regenRennen'); for (const p of pod) if (p.g === 'M-hint') inc(D + '|mhPodRegen'); }
        if (l[0].rot) { inc(D + '|rotRennen'); for (const p of pod) if (p.g === 'M-hint') inc(D + '|mhPodRot'); }
        for (const g of ['vorn', 'M-vorn', 'M-hint', 'hinten']) inc(D + '|st|' + g, l.filter(s => s.g === g).length);
        for (const s of l) if (s.g === 'M-hint') { const b = GB(s.grid); inc(D + '|mhGrid|' + b); if (s.dnf) inc(D + '|mhDnf|' + b); if (!s.dnf && s.pos <= 3) inc(D + '|mhPod|' + b); }
    }
    return Z;
}
// ── real ──
const L = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'f1db-json-splitted', f), 'utf8'));
const races = L('f1db-races.json'); const indy = new Set(races.filter(r => r.circuitId === 'indianapolis' && r.year <= 1960).map(r => r.id));
const gridPos = {}; for (const g of L('f1db-races-starting-grid-positions.json')) if (g.positionNumber) gridPos[g.raceId + '|' + g.driverId] = g.positionNumber;
const ENTR = {}; for (const e of L('f1db-seasons-entrants-drivers.json')) for (const rd of e.rounds || []) ENTR[e.year + '|' + rd + '|' + e.driverId + '|' + e.constructorId] = e.entrantId;
const RAUS = new Set(['DNQ', 'DNPQ', 'EX', 'DNS']); const roh = [], st = {};
for (const r of L('f1db-races-race-results.json')) { if (indy.has(r.raceId) || r.year < START || r.year > Math.min(ENDE, 2025) || RAUS.has(r.positionText)) continue; roh.push(r); st[r.raceId] = (st[r.raceId] || 0) + 1; }
const realStarts = roh.map(r => { const g = gridPos[r.raceId + '|' + r.driverId] || r.gridPositionNumber || null;
    return { y: r.year, rk: r.raceId, fahrer: r.driverId, team: (ENTR[r.year + '|' + r.round + '|' + r.driverId + '|' + r.constructorId] || '?') + '|' + r.constructorId,
        grid: g, rel: g ? Math.min(1, g / st[r.raceId]) : null, dnf: !r.positionNumber, pos: r.positionNumber || 99 }; });
const RE = auswerten(realStarts);
// ── Spiel ──
const { getContext } = require(ROOT + '/tests/sim-core'); const ctx = getContext();
const GZ = {};
for (let s = 0; s < SIMS; s++) { ctx.initFromYear(START); const starts = [];
    for (let y = START; y <= ENDE; y++) { const gs = ctx.GAME_STATE;
        for (let i = 0; i < gs.races.length; i++) { try { ctx.applyGuestMoves(i); ctx.simulateTraining(i); const q = ctx.simulateQualifying(i, false); const r = ctx.simulateRace(i, false); if (!r) continue;
            if (!gs.races[i].isIndy500) { const grid = {}; ((q && q.results) || []).forEach((e, j) => { grid[e.driver] = e.position || j + 1; }); const n = r.results.length;
                for (const e of r.results) { if (!e.driver) continue; const d = gs.drivers.find(x => x.id === e.driver); const g = grid[e.driver];
                    starts.push({ y, rk: y + '|' + i, fahrer: (d && (d.histId || d.name)) || e.name, team: e.team, grid: g || null, rel: g ? Math.min(1, g / n) : null,
                        dnf: !!e.dnf, pos: e.dnf ? 99 : e.position, rain: !!r.isRain, rot: !!r.roteFlagge }); } }
            ctx.applyRaceResults(r); } catch (err) { if (process.env.DEBUG) console.error(err); } }
        ctx.processSeasonEndEvents(); ctx.startNewSeason(); }
    const Z = auswerten(starts); for (const k in Z) GZ[k] = (GZ[k] || 0) + Z[k] / SIMS; console.error('Sim ' + (s + 1)); }
const f = (Z, a, b, d = 1) => Z[b] ? (Z[a] || 0) / Z[b] : null, F = (v, p = 2) => v == null ? '–' : v.toFixed(p), P = v => v == null ? '–' : (100 * v).toFixed(1);
for (const D of ['1980-99', '2000-25']) { const G = GZ, R = RE, k = x => D + '|' + x;
    console.log(`\n== ${D}  (Rennen je Sim ${F(G[k('rennen')], 0)} · real ${R[k('rennen')]})  Spiel · real`);
    console.log('Starter je Rennen      ', ['vorn', 'M-vorn', 'M-hint', 'hinten'].map(g => g + ' ' + F(f(G, k('st|' + g), k('rennen'))) + '·' + F(f(R, k('st|' + g), k('rennen')))).join('  '));
    console.log('Ankommende je Rennen   ', F(f(G, k('finisher'), k('rennen')), 1) + ' · ' + F(f(R, k('finisher'), k('rennen')), 1), ' | Ausfallquote vorn %', P(f(G, k('vornDnf'), k('vornStarter'))) + ' · ' + P(f(R, k('vornDnf'), k('vornStarter'))));
    console.log('Podestplätze je Rennen ', ['vorn', 'M-vorn', 'M-hint', 'hinten'].map(g => g + ' ' + F(f(G, k('podGrp|' + g), k('rennen'))) + '·' + F(f(R, k('podGrp|' + g), k('rennen')))).join('  '));
    console.log('M-hint nach Startplatz: Anteil Starts % | Podium je Start % | Ausfall %');
    for (const b of ['P1-3', 'P4-6', 'P7-10', 'P11+']) { const gs = Object.keys(G).filter(x => x.startsWith(k('mhGrid|'))).reduce((a, x) => a + G[x], 0), rs = Object.keys(R).filter(x => x.startsWith(k('mhGrid|'))).reduce((a, x) => a + R[x], 0);
        console.log('  ' + b.padEnd(6), P((G[k('mhGrid|' + b)] || 0) / gs) + ' · ' + P((R[k('mhGrid|' + b)] || 0) / rs), '|', P(f(G, k('mhPod|' + b), k('mhGrid|' + b))) + ' · ' + P(f(R, k('mhPod|' + b), k('mhGrid|' + b))), '|', P(f(G, k('mhDnf|' + b), k('mhGrid|' + b))) + ' · ' + P(f(R, k('mhDnf|' + b), k('mhGrid|' + b)))); }
    console.log('Ausfälle vorn im Rennen: Anteil Rennen % | M-hint-Podien je Rennen');
    for (const v of ['0', '1', '2+']) console.log('  ' + v.padEnd(3), P(f(G, k('vornDnfK|' + v), k('rennen'))) + ' · ' + P(f(R, k('vornDnfK|' + v), k('rennen'))), '|', F(f(G, k('mhPodVornDnf|' + v), k('vornDnfK|' + v)), 3) + ' · ' + F(f(R, k('mhPodVornDnf|' + v), k('vornDnfK|' + v)), 3));
    const mh = Object.keys(G).filter(x => x.startsWith(k('mhPodVornDnf|'))).reduce((a, x) => a + G[x], 0);
    console.log('Spiel: Regenrennen', P(f(G, k('regenRennen'), k('rennen'))) + ' % der Rennen, ' + P((G[k('mhPodRegen')] || 0) / mh) + ' % der M-hint-Podien; rote Flagge', P(f(G, k('rotRennen'), k('rennen'))) + ' %, ' + P((G[k('mhPodRot')] || 0) / mh) + ' %');
}
