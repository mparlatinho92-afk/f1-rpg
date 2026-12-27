#!/usr/bin/env node
/**
 * rookie-matrix.js — Rookies je Dekade × Team-Rang, Spiel gegen F1DB (ohne Indy 500). BEFUNDE 27.12.2026 (6).
 *
 * Rookie-Saison = erste Saison mit einem Start (Spiel: im Spiel; real: ab 1950).
 * Team = Meldebewerber (real Entrant|Konstrukteur, Spiel e.team). Team-Stärke je Saison = mittlerer relativer
 * Startplatz der ERFAHRENEN Fahrer des Teams (ohne Rookies, sonst schiebt ein zu schneller Rookie sein Team selbst
 * nach vorn). Gruppen nach Wert, nicht nach Rang: vorn ≤ 0,25 · Mitte vorn ≤ 0,45 · Mitte hinten ≤ 0,65 · hinten > 0,65,
 * „ohne" = Team ohne erfahrenen Start. Relativer Startplatz = Startplatz / Starter im Rennen.
 * ⚠ Rang statt Wert ist hier eine Messfalle: das Spiel fasst 1950er/60er Privatiers oft unter dem Konstrukteurs-
 *   Team zusammen (1950er 107 Team-Saisons im Spiel gegen 299 Meldebewerber real), Ränge und „Rookies je
 *   Team-Saison" sind dann nicht vergleichbar. Gemessen wird deshalb der Rookie-Anteil an den Starts der Gruppe.
 *
 * Je Zelle: Starts je Saison, Rookie-Anteil an den Starts, Anteil an allen Rookie-Starts, rel. Startplatz der
 * Rookies, Rookie-Saisons mit Podium, Podien je Rookie-Start. Dazu Rookies je Saison je Dekade.
 *
 * ⚠ Simstart nach 1950 macht alle Fahrer des ersten Jahres zu Rookies → mit Start 1950 laufen lassen,
 *   oder die Dekade des Simstarts nicht lesen.
 * ⚠ Real 1950er/60er: mehrere Meldebewerber je Konstrukteur (Kundenwagen) — die Einheit ist der Meldebewerber,
 *   wie im Spiel; die Rangzahl hängt trotzdem an der Feldgröße (1950er viele kleine Teams).
 *
 * Aufruf: SIMCORE_FROM_INDEX=1 node tests/rookie-matrix.js [Sims=2] [Start=1950] [Saisons=76]
 */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const args = process.argv.slice(2).filter(a => !a.startsWith('--'));
const SIMS = +args[0] || 2, START = +args[1] || 1950, SAISONS = +args[2] || 76, ENDE = START + SAISONS - 1;
const dek = y => Math.floor(y / 10) * 10;
const GR = ['vorn', 'M-vorn', 'M-hint', 'hinten', 'ohne'];
const grp = m => m == null ? 'ohne' : m <= 0.25 ? 'vorn' : m <= 0.45 ? 'M-vorn' : m <= 0.65 ? 'M-hint' : 'hinten';

// starts: [{y, fahrer, team, rel (Startplatz/Starter oder null), pod (bool)}]
function auswerten(starts) {
    const erst = {};
    for (const s of starts) if (erst[s.fahrer] === undefined || s.y < erst[s.fahrer]) erst[s.fahrer] = s.y;
    // Team-Rang je Saison
    const T = {};
    for (const s of starts) { const k = s.y + '|' + s.team, t = T[k] = T[k] || { n: 0, ve: 0, vn: 0, ae: 0, an: 0 }; t.n++;
        if (s.rel == null) continue; t.ae += s.rel; t.an++; if (erst[s.fahrer] !== s.y) { t.ve += s.rel; t.vn++; } }
    const rang = {};
    for (const [k, t] of Object.entries(T)) rang[k] = t.vn ? t.ve / t.vn : null;
    const Z = {}, z = (d, g) => (Z[d + '|' + g] = Z[d + '|' + g] || { alle: 0, rs: 0, relS: 0, relN: 0, st: 0, pod: 0, mitPod: 0, vSt: 0, vPod: 0, vRelS: 0, vRelN: 0 });
    for (const s of starts) { const c = z(dek(s.y), grp(rang[s.y + '|' + s.team])); c.alle++;
        if (erst[s.fahrer] !== s.y) { c.vSt++; if (s.pod) c.vPod++; if (s.rel != null) { c.vRelS += s.rel; c.vRelN++; } } }
    const saison = {};   // Rookie-Saison je Fahrer und Team
    for (const s of starts) {
        if (erst[s.fahrer] !== s.y) continue;
        const k = s.y + '|' + s.team, c = z(dek(s.y), grp(rang[k]));
        c.st++; if (s.pod) c.pod++; if (s.rel != null) { c.relS += s.rel; c.relN++; }
        const sk = s.fahrer + '|' + k; if (!saison[sk]) saison[sk] = { c, pod: false };
        if (s.pod) saison[sk].pod = true;
    }
    for (const v of Object.values(saison)) { v.c.rs++; if (v.pod) v.c.mitPod++; }
    // Spiel: Rookies nach Herkunft (echtes Debütjahr / später / früher als real / generiert), alle Teams
    const H = {};
    for (const s of starts) { if (!s.herk || erst[s.fahrer] !== s.y) continue; const h = H[dek(s.y) + '|' + s.herk] = H[dek(s.y) + '|' + s.herk] || { st: 0, relS: 0, relN: 0, pod: 0, f: new Set(), fp: new Set(), hinten: 0 };
        h.st++; h.f.add(s.fahrer); if (s.pod) { h.pod++; h.fp.add(s.fahrer); } if (s.rel != null) { h.relS += s.rel; h.relN++; } if (grp(rang[s.y + '|' + s.team]) === 'hinten') h.hinten++; }
    for (const h of Object.values(H)) { h.n = h.f.size; h.np = h.fp.size; delete h.f; delete h.fp; }
    const J = {};   // Rookies je Saison
    for (const [f, y] of Object.entries(erst)) J[dek(y)] = (J[dek(y)] || 0) + 1;
    return { Z, J, H };
}

// ── Real (F1DB) ──
const L = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'f1db-json-splitted', f), 'utf8'));
const races = L('f1db-races.json');
const indy = new Set(races.filter(r => r.circuitId === 'indianapolis' && r.year <= 1960).map(r => r.id));
const gridPos = {};
for (const g of L('f1db-races-starting-grid-positions.json')) if (g.positionNumber) gridPos[g.raceId + '|' + g.driverId] = g.positionNumber;
const ENTR = {};
for (const e of L('f1db-seasons-entrants-drivers.json')) for (const rd of e.rounds || []) ENTR[e.year + '|' + rd + '|' + e.driverId + '|' + e.constructorId] = e.entrantId;
const RAUS = new Set(['DNQ', 'DNPQ', 'EX', 'DNS']);
const roh = [], starter = {};
for (const r of L('f1db-races-race-results.json')) {
    if (indy.has(r.raceId) || r.year < 1950 || r.year > Math.min(ENDE, 2025) || RAUS.has(r.positionText)) continue;
    roh.push(r); starter[r.raceId] = (starter[r.raceId] || 0) + 1;
}
const realStarts = roh.map(r => { const g = gridPos[r.raceId + '|' + r.driverId] || r.gridPositionNumber || null;
    return { y: r.year, fahrer: r.driverId, team: (ENTR[r.year + '|' + r.round + '|' + r.driverId + '|' + r.constructorId] || '?') + '|' + r.constructorId,
        rel: g ? Math.min(1, g / starter[r.raceId]) : null, pod: !!(r.positionNumber && r.positionNumber <= 3) }; });
const REAL = auswerten(realStarts);
const REAL_ERST = {};
for (const s of realStarts) if (REAL_ERST[s.fahrer] === undefined || s.y < REAL_ERST[s.fahrer]) REAL_ERST[s.fahrer] = s.y;

// ── Spiel ──
process.env.SIMCORE_FROM_INDEX = process.env.SIMCORE_FROM_INDEX || '1';
const { getContext } = require('./sim-core');
const ctx = getContext();
const SP = { Z: {}, J: {}, H: {} };
const t0 = Date.now();
for (let s = 0; s < SIMS; s++) {
    ctx.initFromYear(START);
    const starts = [];
    for (let y = START; y <= ENDE; y++) {
        const gs = ctx.GAME_STATE;
        for (let i = 0; i < gs.races.length; i++) {
            try {
                ctx.applyGuestMoves(i); ctx.simulateTraining(i);
                const q = ctx.simulateQualifying(i, false);
                const r = ctx.simulateRace(i, false);
                if (!r) continue;
                if (!gs.races[i].isIndy500) {
                    const grid = {}; ((q && q.results) || []).forEach((e, j) => { grid[e.driver] = e.position || j + 1; });
                    const n = r.results.length;
                    for (const e of r.results) {
                        if (!e.driver) continue;
                        const d = gs.drivers.find(x => x.id === e.driver);
                        const g = grid[e.driver];
                        const re = d && d.histId ? REAL_ERST[d.histId] : undefined;
                        starts.push({ y, fahrer: (d && (d.histId || d.name)) || e.name, team: e.team,
                            herk: !(d && d.histId) ? 'generiert' : re === undefined ? 'echt ohne WM-Start' : re === y ? 'echtes Debütjahr' : re < y ? 'später als real' : 'früher als real',
                            rel: g ? Math.min(1, g / n) : null, pod: !e.dnf && e.position <= 3 });
                    }
                }
                ctx.applyRaceResults(r);
            } catch (err) { if (process.env.DEBUG) console.error(err); }
        }
        ctx.processSeasonEndEvents(); ctx.startNewSeason();
    }
    const { Z, J, H } = auswerten(starts);
    for (const [k, c] of Object.entries(Z)) { const t = SP.Z[k] = SP.Z[k] || {}; for (const f in c) t[f] = (t[f] || 0) + c[f]; }
    for (const [k, v] of Object.entries(J)) SP.J[k] = (SP.J[k] || 0) + v;
    for (const [k, c] of Object.entries(H)) { const t = SP.H[k] = SP.H[k] || {}; for (const ff in c) t[ff] = (t[ff] || 0) + c[ff]; }
    console.error(`Sim ${s + 1}/${SIMS} fertig (${Math.round((Date.now() - t0) / 1000)} s)`);
}

const pct = (a, b) => b ? (100 * a / b).toFixed(1) : '–';
const f2 = (a, b) => b ? (a / b).toFixed(2) : '–';
const f3 = (a, b) => b ? (a / b).toFixed(3) : '–';
console.log(`\nRookie-Matrix, Spiel ${SIMS} × ${START}–${ENDE} gegen F1DB (ohne Indy 500); je Zelle Spiel · real`);
console.log('Team-Stärke = mittlerer rel. Startplatz der Erfahrenen im Team: vorn ≤ 0,25 · M-vorn ≤ 0,45 · M-hint ≤ 0,65 · hinten; ohne = kein Erfahrener\n');
const deks = [...new Set(Object.keys(REAL.Z).map(k => +k.split('|')[0]))].filter(d => d >= dek(START) && d <= ENDE).sort();
console.log('Dekade | Rookies je Saison');
for (const d of deks) { const jn = Math.min(ENDE, d + 9, 2025) - Math.max(START, d) + 1;
    console.log(`${d}er | ${((SP.J[d] || 0) / SIMS / jn).toFixed(1)} · ${((REAL.J[d] || 0) / jn).toFixed(1)}`); }
console.log('\nDekade | Team | Starts je Saison | Rookie-Anteil an den Starts % | Anteil an allen Rookie-Starts % | rel. Startplatz Rookie | dto. Erfahrene | Rookie-Saisons mit Podium % | Podien je Rookie-Start % | dto. Erfahrene %');
for (const d of deks) {
    const jn = Math.min(ENDE, d + 9, 2025) - Math.max(START, d) + 1;
    const sumG = GR.reduce((a, g) => a + ((SP.Z[d + '|' + g] || {}).st || 0), 0), sumR = GR.reduce((a, g) => a + ((REAL.Z[d + '|' + g] || {}).st || 0), 0);
    for (const g of GR) {
        const a = SP.Z[d + '|' + g] || {}, b = REAL.Z[d + '|' + g] || {};
        console.log(`${d}er | ${g.padEnd(6)} | ${((a.alle || 0) / SIMS / jn).toFixed(0)} · ${((b.alle || 0) / jn).toFixed(0)} | ${pct(a.st || 0, a.alle)} · ${pct(b.st || 0, b.alle)} | ${pct(a.st || 0, sumG)} · ${pct(b.st || 0, sumR)} | ${f3(a.relS, a.relN)} · ${f3(b.relS, b.relN)} | ${f3(a.vRelS, a.vRelN)} · ${f3(b.vRelS, b.vRelN)} | ${pct(a.mitPod || 0, a.rs)} · ${pct(b.mitPod || 0, b.rs)} | ${pct(a.pod || 0, a.st)} · ${pct(b.pod || 0, b.st)} | ${pct(a.vPod || 0, a.vSt)} · ${pct(b.vPod || 0, b.vSt)}`);
    }
}
console.log('\nSpiel-Rookies nach Herkunft — Rookies je Saison · rel. Startplatz · Rookie-Saisons mit Podium % · Anteil ihrer Starts im Team „hinten" %');
for (const d of deks) { const jn = Math.min(ENDE, d + 9, 2025) - Math.max(START, d) + 1;
    for (const h of ['echtes Debütjahr', 'später als real', 'früher als real', 'echt ohne WM-Start', 'generiert']) { const c = SP.H[d + '|' + h]; if (!c) continue;
        console.log(`  ${d}er ${h.padEnd(19)} ${(c.n / SIMS / jn).toFixed(1).padStart(5)} · ${f3(c.relS, c.relN)} · ${pct(c.np, c.n)} · ${pct(c.hinten, c.st)}`); } }
console.log(`\nReal-Stichprobe: Rookie-Saisons je Zelle in Klammern zählen — unter ≈ 20 real ist jede Zelle Rauschen.`);
for (const d of deks) console.log(`  ${d}er ` + GR.map(g => g + ' ' + ((REAL.Z[d + '|' + g] || {}).rs || 0)).join(' · '));
