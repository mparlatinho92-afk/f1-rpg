#!/usr/bin/env node
/**
 * rookie-podien.js — wie oft steht ein Rookie in seiner ersten Saison auf dem Podium? Spiel gegen F1DB.
 *
 * Rookie-Saison = erste Saison mit einem Start (ohne Indy 500), im Spiel ab Simstart, real ab 1950.
 * Team-Hälfte = mittlerer Startplatz des Teams in der Saison (wie talent-real.js), Teams mit ≥ 4 Starts;
 * „unten" = hintere Hälfte. Je Dekade: Rookie-Saisons, davon mit Podium, Podien je Rookie-Start,
 * Rookie-Podien im Team der unteren Hälfte. Spielseite listet die Fälle mit Pace-Rang im Feld.
 * Dazu: Spiel-Rookies nach Herkunft (echtes Debütjahr / früher / später als real / generiert), Nicht-Rookies
 * zum Vergleich, und Starts + Podien je Start nach EIGENEM Startplatz (1-3, 4-6, 7-10, 11+) — das Maß
 * ohne Team-Einheit. Befund BEFUNDE 25.12.2026 (2).
 *
 * ⚠ Ein Simstart nach 1950 macht alle Fahrer des ersten Jahres zu Rookies → nur ab 1950 vergleichen,
 *   oder die erste Dekade verwerfen.
 * ⚠ Spiel-Teams (Meldebewerber) und F1DB-Konstrukteure sind nicht dieselbe Einheit; die 1950er-Kundenwagen
 *   zählen real je Konstrukteur, im Spiel je Team. Die Team-Hälften sind deshalb vor 1970 kein fairer Vergleich
 *   (real 1960er Nicht-Rookies „unten" 13,8 % Podien je Start, weil Kundenwagen unter Lotus/Cooper laufen).
 * ⚠ Rauschen: der Anteil Rookie-Saisons mit Podium in einer Herkunftsgruppe schwankt zwischen Läufen mit
 *   6 Sims um bis zu 6 Punkte (1960er echtes Debütjahr 15,2 / 13,3 / 8,8 %); nur Summenzeilen lesen.
 *
 * Aufruf: SIMCORE_FROM_INDEX=1 node tests/rookie-podien.js [Sims=3] [Start=1950] [Saisons=30] [--liste]
 */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const args = process.argv.slice(2).filter(a => !a.startsWith('--'));
const LISTE = process.argv.includes('--liste');
const SIMS = +args[0] || 3, START = +args[1] || 1950, SAISONS = +args[2] || 30, ENDE = START + SAISONS - 1;
const dek = y => Math.floor(y / 10) * 10;

function auswerten(starts, gruppe) {
    // starts: [{y, fahrer, team, grid, pos (null = DNF), }]
    const ts = {}, tn = {};
    for (const s of starts) if (s.grid) { const k = s.y + '|' + s.team; ts[k] = (ts[k] || 0) + s.grid; tn[k] = (tn[k] || 0) + 1; }
    const unten = {};
    { const jahr = {}; for (const k in ts) { if (tn[k] < 4) continue; const [y, t] = k.split('|'); (jahr[y] = jahr[y] || []).push([t, ts[k] / tn[k]]); }
      for (const [y, l] of Object.entries(jahr)) { l.sort((a, b) => a[1] - b[1]); l.forEach(([t], i) => { unten[y + '|' + t] = i >= l.length / 2; }); } }
    const erst = {};
    for (const s of starts) if (erst[s.fahrer] === undefined || s.y < erst[s.fahrer]) erst[s.fahrer] = s.y;
    const D = {}, G = {}, faelle = [];
    // Vergleich: alle Fahrer-Saisons (nicht nur Rookies) — ist die Podiumsverteilung allgemein breiter?
    const alle = {};
    const GB = g => !g ? 'ohne' : g <= 3 ? '1-3' : g <= 6 ? '4-6' : g <= 10 ? '7-10' : '11+';
    for (const s of starts) { const d = D[dek(s.y)] = D[dek(s.y)] || { n: 0, mitPod: 0, starts: 0, pod: 0, unten: 0, nMin5: 0, mitPod5: 0 };
        const r = erst[s.fahrer] === s.y ? 'r' : 'v', b = GB(s.grid); d[r + 'gs' + b] = (d[r + 'gs' + b] || 0) + 1; d[r + 'gsAlle'] = (d[r + 'gsAlle'] || 0) + 1;
        if (s.pos && s.pos <= 3) d[r + 'gp' + b] = (d[r + 'gp' + b] || 0) + 1; }
    for (const s of starts) { if (erst[s.fahrer] === s.y) continue; const d = D[dek(s.y)] = D[dek(s.y)] || { n: 0, mitPod: 0, starts: 0, pod: 0, unten: 0, nMin5: 0, mitPod5: 0 };
        const h = unten[s.y + '|' + s.team] ? 'U' : 'O'; d['ast' + h] = (d['ast' + h] || 0) + 1; if (s.pos && s.pos <= 3) d['apd' + h] = (d['apd' + h] || 0) + 1; }
    for (const s of starts) { const k = s.y + '|' + s.fahrer; const z = alle[k] = alle[k] || { y: s.y, pod: 0, rookie: erst[s.fahrer] === s.y }; if (s.pos && s.pos <= 3) z.pod++; }
    for (const z of Object.values(alle)) { const d = D[dek(z.y)] = D[dek(z.y)] || { n: 0, mitPod: 0, starts: 0, pod: 0, unten: 0, nMin5: 0, mitPod5: 0 };
        if (z.rookie) continue; d.alleN = (d.alleN || 0) + 1; if (z.pod) { d.alleMitPod = (d.alleMitPod || 0) + 1; d.alleVerschiedene = (d.alleVerschiedene || 0) + 1; } }
    const saison = {};
    for (const s of starts) {
        if (erst[s.fahrer] !== s.y) continue;
        const k = s.fahrer;
        const z = saison[k] = saison[k] || { y: s.y, starts: 0, pod: 0, podUnten: 0, info: s.info, teams: new Set(), gr: gruppe ? gruppe(k, s.y, s.echt) : 'echt' };
        z.starts++; z.teams.add(s.team);
        { const d = D[dek(s.y)] = D[dek(s.y)] || { n: 0, mitPod: 0, starts: 0, pod: 0, unten: 0, nMin5: 0, mitPod5: 0 };
          const h = unten[s.y + '|' + s.team] === undefined ? 'X' : unten[s.y + '|' + s.team] ? 'U' : 'O';
          d['st' + h] = (d['st' + h] || 0) + 1; if (s.pos && s.pos <= 3) d['pd' + h] = (d['pd' + h] || 0) + 1; }
        if (s.pos && s.pos <= 3) { z.pod++; if (unten[s.y + '|' + s.team]) { z.podUnten++; faelle.push(s); } }
    }
    for (const [k, z] of Object.entries(saison)) {
        const d = D[dek(z.y)] = D[dek(z.y)] || { n: 0, mitPod: 0, starts: 0, pod: 0, unten: 0, nMin5: 0, mitPod5: 0 };
        d.n++; d.starts += z.starts; d.pod += z.pod; if (z.pod) d.mitPod++; if (z.podUnten) d.unten++;
        if (z.starts >= 5) { d.nMin5++; if (z.pod) d.mitPod5++; }
        const gk = dek(z.y) + '|' + z.gr, g = G[gk] = G[gk] || { n: 0, mitPod: 0, unten: 0, starts: 0 };
        g.n++; g.starts += z.starts; if (z.pod) g.mitPod++; if (z.podUnten) g.unten++;
        if (z.pod && LISTE) faelle.push({ liste: true, fahrer: k, ...z });
    }
    // Quali-Duell Rookie gegen erfahrenen Teamkollegen (gleiches Rennen, gleiches Team/Meldebewerber)
    const proRennen = {};
    for (const s of starts) if (s.grid && s.rk) (proRennen[s.rk + '|' + s.tm] = proRennen[s.rk + '|' + s.tm] || []).push(s);
    for (const l of Object.values(proRennen)) {
        const rook = l.filter(x => erst[x.fahrer] === x.y), alt = l.filter(x => erst[x.fahrer] !== x.y);
        for (const r of rook) for (const v of alt) {
            const d = D[dek(r.y)]; d.duelle = (d.duelle || 0) + 1; if (r.grid < v.grid) d.vorn = (d.vorn || 0) + 1;
            d.diffSum = (d.diffSum || 0) + (r.grid - v.grid);
            const b = v.grid <= 6 ? 'k1' : v.grid <= 12 ? 'k2' : 'k3'; d[b] = (d[b] || 0) + 1;
            if (r.grid <= 10) { d.vorn10 = (d.vorn10 || 0) + 1; }
        }
        if (rook.length && !alt.length) for (const r of rook) { const d = D[dek(r.y)]; d.ohneKollege = (d.ohneKollege || 0) + 1; }
    }
    return { D, G, faelle };
}

// ── Real (F1DB) ──
const L = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'f1db-json-splitted', f), 'utf8'));
const races = L('f1db-races.json');
const indy = new Set(races.filter(r => r.circuitId === 'indianapolis' && r.year <= 1960).map(r => r.id));
const gridPos = {};
for (const g of L('f1db-races-starting-grid-positions.json')) if (g.positionNumber) gridPos[g.raceId + '|' + g.driverId] = g.positionNumber;
const ENTR = {};
for (const e of L('f1db-seasons-entrants-drivers.json')) for (const rd of e.rounds || []) ENTR[e.year + '|' + rd + '|' + e.driverId + '|' + e.constructorId] = e.entrantId;
const realStarts = [], REAL_ERST = {};
for (const r of L('f1db-races-race-results.json')) {
    if (!indy.has(r.raceId) && !['DNQ', 'DNPQ', 'EX', 'DNS'].includes(r.positionText) && !(REAL_ERST[r.driverId] <= r.year)) REAL_ERST[r.driverId] = r.year;
    if (indy.has(r.raceId) || r.year < 1950 || r.year > ENDE) continue;
    if (r.positionText === 'DNQ' || r.positionText === 'DNPQ' || r.positionText === 'EX' || r.positionText === 'DNS') continue;
    realStarts.push({ y: r.year, rk: r.raceId, tm: (ENTR[r.year + '|' + r.round + '|' + r.driverId + '|' + r.constructorId] || '?') + '|' + r.constructorId, fahrer: r.driverId, team: r.constructorId, grid: gridPos[r.raceId + '|' + r.driverId] || r.gridPositionNumber || null, pos: r.positionNumber || null });
}
const REAL = auswerten(realStarts).D;

// ── Spiel ──
process.env.SIMCORE_FROM_INDEX = process.env.SIMCORE_FROM_INDEX || '1';
const { getContext } = require('./sim-core');
const ctx = getContext();
const SPIEL = {}, SPIEL_G = {}, alleFaelle = [];
const t0 = Date.now();
for (let s = 0; s < SIMS; s++) {
    ctx.initFromYear(START);
    const starts = [];
    for (let y = START; y <= ENDE; y++) {
        const gs = ctx.GAME_STATE;
        for (let i = 0; i < gs.races.length; i++) {
            try {
                ctx.applyGuestMoves(i); ctx.simulateTraining(i);   // Rennwochenende wie im Spiel: erst Wechsel, Gastspiele, Einsteiger
                const q = ctx.simulateQualifying(i, false);
                const r = ctx.simulateRace(i, false);
                if (!r) continue;
                if (!gs.races[i].isIndy500) {
                    const grid = {}; ((q && q.results) || []).forEach((e, j) => { grid[e.driver] = e.position || j + 1; });
                    const feld = gs.drivers.filter(x => x.team).map(x => x.currentPace || x.pace || 0).sort((a, b) => b - a);
                    for (const e of r.results) {
                        if (e.isGuest === undefined && !e.driver) continue;
                        const d = gs.drivers.find(x => x.id === e.driver);
                        const key = (d && (d.histId || d.name)) || e.name;
                        const pace = d ? (d.currentPace || d.pace || 0) : 0;
                        starts.push({ y, rk: y + '|' + i, tm: e.team, fahrer: key, echt: !!(d && d.histId), team: e.team, grid: grid[e.driver] || null, pos: e.dnf ? null : e.position,
                            info: { name: e.name, team: e.teamName, rennen: gs.races[i].name, pace: Math.round(pace), rang: feld.indexOf(pace) + 1 + '/' + feld.length, echt: !!(d && d.histId) } });
                    }
                }
                ctx.applyRaceResults(r);
            } catch (err) { if (process.env.DEBUG) console.error(err); }
        }
        ctx.processSeasonEndEvents(); ctx.startNewSeason();
    }
    const { D, G, faelle } = auswerten(starts, (k, y, echt) => !echt ? 'generiert' : REAL_ERST[k] === undefined ? 'echt ohne WM-Start' : REAL_ERST[k] === y ? 'echtes Debütjahr' : REAL_ERST[k] < y ? 'später als real' : 'früher als real');
    for (const [k, d] of Object.entries(G)) { const z = SPIEL_G[k] = SPIEL_G[k] || {}; for (const f in d) z[f] = (z[f] || 0) + d[f]; }
    for (const [k, d] of Object.entries(D)) { const z = SPIEL[k] = SPIEL[k] || {}; for (const f in d) z[f] = (z[f] || 0) + d[f]; }
    faelle.forEach(f => alleFaelle.push({ sim: s + 1, ...f }));
    console.error(`Sim ${s + 1}/${SIMS} fertig (${Math.round((Date.now() - t0) / 1000)} s)`);
}

const pct = (a, b) => b ? (100 * a / b).toFixed(1) + ' %' : '–';
console.log(`\nRookie-Podien, Spiel ${SIMS} × ${START}–${ENDE} gegen F1DB (ohne Indy 500)\n`);
console.log('Dekade | Rookie-Saisons Spiel/Sim · real | mit Podium Spiel · real | ≥5 Starts mit Podium Spiel · real | Podien je Rookie-Start Spiel · real | Podium in unterer Team-Hälfte Spiel/Sim · real');
for (const k of Object.keys(SPIEL).sort()) {
    if (+k < dek(START) || +k > ENDE) continue;
    const g = SPIEL[k], r = REAL[k] || {};
    console.log(`${k}er | ${(g.n / SIMS).toFixed(1)} · ${r.n || 0} | ${pct(g.mitPod, g.n)} · ${pct(r.mitPod, r.n)} | ${pct(g.mitPod5, g.nMin5)} · ${pct(r.mitPod5, r.nMin5)} | ${pct(g.pod, g.starts)} · ${pct(r.pod, r.starts)} | ${(g.unten / SIMS).toFixed(1)} · ${r.unten || 0}`);
}
console.log('\nSpiel nach Herkunft des Rookies (je Sim) — Saisons · mit Podium · Starts je Saison · Podium untere Hälfte:');
for (const k of Object.keys(SPIEL_G).sort()) { const g = SPIEL_G[k]; const [dk, gr] = k.split('|'); if (+dk < dek(START)) continue;
    console.log(`  ${dk}er ${gr.padEnd(20)} ${(g.n / SIMS).toFixed(1).padStart(6)} · ${pct(g.mitPod, g.n).padStart(7)} · ${(g.starts / g.n).toFixed(1)} · ${(g.unten / SIMS).toFixed(1)}`); }
console.log('  real: Starts je Rookie-Saison ' + Object.keys(REAL).sort().map(k => k + 'er ' + (REAL[k].starts / REAL[k].n).toFixed(1)).join(', '));
console.log('\nNicht-Rookies: Fahrer-Saisons je Sim · davon mit Podium, Spiel · real');
for (const k of Object.keys(SPIEL).sort()) { if (+k < dek(START) || +k > ENDE) continue; const g = SPIEL[k], r = REAL[k] || {};
    console.log(`  ${k}er ${(g.alleN / SIMS).toFixed(1)} · ${r.alleN} | ${pct(g.alleMitPod, g.alleN)} · ${pct(r.alleMitPod, r.alleN)}`); }
console.log('\nRookie-Starts nach Team-Hälfte (O oben, U unten, X Team < 4 Starts) — Anteil Starts · Podien je Start, Spiel | real');
for (const k of Object.keys(SPIEL).sort()) { if (+k < dek(START) || +k > ENDE) continue; const g = SPIEL[k], r = REAL[k] || {};
    const z = o => ['O', 'U', 'X'].map(h => h + ' ' + pct(o['st' + h] || 0, o.starts) + ' · ' + pct(o['pd' + h] || 0, o['st' + h] || 0)).join('  ');
    console.log(`  ${k}er ${z(g)} | ${z(r)}`); }
console.log('\nNicht-Rookies, Podien je Start nach Team-Hälfte — Spiel | real');
for (const k of Object.keys(SPIEL).sort()) { if (+k < dek(START) || +k > ENDE) continue; const g = SPIEL[k], r = REAL[k] || {};
    const z = o => ['O', 'U'].map(h => h + ' ' + pct(o['apd' + h] || 0, o['ast' + h] || 0)).join('  ');
    console.log(`  ${k}er ${z(g)} | ${z(r)}`); }
console.log('\nNach eigenem Startplatz — Anteil der Starts · Podien je Start, Spiel | real (r Rookie, v übrige)');
for (const k of Object.keys(SPIEL).sort()) { if (+k < dek(START) || +k > ENDE) continue; const g = SPIEL[k], r = REAL[k] || {};
    for (const w of ['r', 'v']) { const z = o => ['1-3', '4-6', '7-10', '11+'].map(b => b + ' ' + pct(o[w + 'gs' + b] || 0, o[w + 'gsAlle']) + ' · ' + pct(o[w + 'gp' + b] || 0, o[w + 'gs' + b] || 0)).join('  ');
        console.log(`  ${k}er ${w} ${z(g)} | ${z(r)}`); } }
console.log('\nQuali-Duell Rookie gegen erfahrenen Teamkollegen (gleiches Rennen, gleiches Team) — Spiel | real');
console.log('  Duelle je Sim · Rookie vorn · Ø Startplatz Rookie minus Kollege · Kollege startet 1-6 / 7-12 / 13+ · Rookie-Starts ohne erfahrenen Kollegen');
for (const k of Object.keys(SPIEL).sort()) { if (+k < dek(START) || +k > ENDE) continue; const g = SPIEL[k], r = REAL[k] || {};
    const z = (o, n) => `${((o.duelle || 0) / n).toFixed(1)} · ${pct(o.vorn || 0, o.duelle)} · ${((o.diffSum || 0) / (o.duelle || 1)).toFixed(1)} · ${pct(o.k1 || 0, o.duelle)} / ${pct(o.k2 || 0, o.duelle)} / ${pct(o.k3 || 0, o.duelle)} · ${pct(o.ohneKollege || 0, o.starts)}`;
    console.log(`  ${k}er ${z(g, SIMS)} | ${z(r, 1)}`); }
const untenFaelle = alleFaelle.filter(f => !f.liste);
if (untenFaelle.length) {
    console.log('\nRookie-Podien im Team der unteren Hälfte (Spiel):');
    for (const f of untenFaelle) console.log(`  Sim ${f.sim} ${f.y} ${f.info.name}${f.info.echt ? '' : ' (gen.)'} · ${f.info.team} · P${f.pos} ${f.info.rennen} · Pace ${f.info.pace} Rang ${f.info.rang}`);
}
if (LISTE) {
    console.log('\nAlle Rookie-Saisons mit Podium (Spiel):');
    for (const f of alleFaelle.filter(f => f.liste)) console.log(`  Sim ${f.sim} ${f.y} ${f.info.name}${f.info.echt ? '' : ' (gen.)'} · ${[...f.teams].join('/')} · ${f.pod} Pod. in ${f.starts} · Pace ${f.info.pace} Rang ${f.info.rang}`);
}
