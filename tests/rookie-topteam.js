#!/usr/bin/env node
/**
 * rookie-topteam.js — in welchen Teams starten Rookies, und auf welchem Weg kommen sie ins Top-Team? Spiel gegen F1DB.
 *
 * Rookie = erster Start seit Simstart (ohne Indy 500), die ersten zwei Simstart-Saisons werden verworfen.
 * Rang = Team-Rang der Vorsaison (_teamRangLetzteSaison), real Konstrukteurswertung des Vorjahres.
 * Top-Team = _istTopTeam vor dem ersten Start. Weg: Realsitz (SEASON_DATA), Lockerung (GAME_STATE.topLockerungen),
 * Winter ohne Realsitz, mitten in der Saison; dazu die letzten Log-Zeilen zum Fahrer.
 * ⚠ Realsitz vergleicht SEASON_DATA-Kurz-IDs mit team.histId/id; umbenannte Teams fallen unter „Winter, kein Realsitz".
 * Befund BEFUNDE 26.12.2026 (3).
 *
 * Aufruf: SIMCORE_FROM_INDEX=1 node tests/rookie-topteam.js [Sims=2] [Start=1998] [Saisons=28]
 */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const [SIMS = 2, START = 1998, SAISONS = 28] = process.argv.slice(2).map(Number);
const ENDE = START + SAISONS - 1, AB = START + 2;
const L = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'f1db-json-splitted', f)));
// ── real ──
const cs = L('f1db-seasons-constructor-standings.json');
const rr = L('f1db-races-race-results.json');
const erst = {}; for (const r of rr) if (erst[r.driverId] === undefined || r.year < erst[r.driverId]) erst[r.driverId] = r.year;
const realTop = {};
for (let y = AB; y <= Math.min(ENDE, 2025); y++) {
  const prev = cs.filter(x => x.year === y - 1).sort((a, b) => a.positionDisplayOrder - b.positionDisplayOrder);
  const n = new Set(rr.filter(x => x.year === y).map(x => x.constructorId)).size;
  const k = Math.max(2, Math.ceil(n * 0.3));
  realTop[y] = new Set(prev.slice(0, k).map(x => x.constructorId));
}
let realR = 0, realRT = 0; const RB = {}, GB = {}; const realListe = [];
{ const seen = new Set();
  for (const r of rr) { if (r.year < AB || r.year > Math.min(ENDE, 2025) || erst[r.driverId] !== r.year) continue;
    const k = r.year + r.driverId; if (seen.has(k)) continue; seen.add(k); realR++;
    { const pr = cs.filter(x => x.year === r.year - 1).sort((a, b) => a.positionDisplayOrder - b.positionDisplayOrder).findIndex(x => x.constructorId === r.constructorId);
      const b = pr < 0 ? 'neu' : pr < 3 ? '1-3' : pr < 5 ? '4-5' : pr < 7 ? '6-7' : '8+'; RB[b] = (RB[b] || 0) + 1; }
    if (realTop[r.year].has(r.constructorId)) { realRT++; realListe.push(r.year + ' ' + r.driverId + ' ' + r.constructorId); } } }
console.log(`REAL ${AB}–${Math.min(ENDE,2025)}: Rookies ${realR}, davon erster Start im Top-Team ${realRT}`);
console.log('  ' + realListe.join(' | ')); console.log('  Rang Vorjahr: ' + JSON.stringify(RB));
// ── Spiel ──
process.env.SIMCORE_FROM_INDEX = '1';
const { getContext } = require('./sim-core');
const ctx = getContext();
const istTop = id => vm.runInContext(`_istTopTeam(${JSON.stringify(id)})`, ctx);
const SD = vm.runInContext('SEASON_DATA', ctx);
const LOG = []; { const orig = ctx.logInfo; ctx.logInfo = function (k, m) { LOG.push(String(m)); if (LOG.length > 4000) LOG.splice(0, 2000); return orig.apply(this, arguments); }; }
const W = {}; let nR = 0, nRT = 0; const bsp = [];
for (let s = 0; s < SIMS; s++) {
  ctx.initFromYear(START);
  const gestartet = new Set();
  for (let y = START; y <= ENDE; y++) {
    const gs = ctx.GAME_STATE;
    const sd = SD[String(y)];
    const realSitz = new Set(sd ? sd.d.map(d => d[0] + '|' + d[2]) : []);
    const neu = new Set();
    for (let i = 0; i < gs.races.length; i++) {
      try {
        ctx.applyGuestMoves(i); ctx.simulateTraining(i);
        // Top-Status vor dem Rennen
        const top = {}; for (const t of gs.teams) top[t.id] = istTop(t.id);
        const rg = vm.runInContext('_teamRangLetzteSaison()', ctx);
        ctx.simulateQualifying(i, false);
        const r = ctx.simulateRace(i, false);
        if (!r) continue;
        if (!gs.races[i].isIndy500) for (const e of r.results) {
          const d = gs.drivers.find(x => x.id === e.driver); if (!d) continue;
          const key = d.histId || d.id;
          if (!gestartet.has(key)) { gestartet.add(key); if (y >= AB) neu.add(key);
            if (y >= AB) { nR++;
              { const pr = rg[e.team] ?? -1; const b = pr < 0 ? 'neu' : pr < 3 ? '1-3' : pr < 5 ? '4-5' : pr < 7 ? '6-7' : '8+'; GB[b] = (GB[b] || 0) + 1; }
              if (top[e.team]) { nRT++;
                const t = gs.teams.find(x => x.id === e.team);
                const lock = (gs.topLockerungen || []).some(x => x.id === d.id);
                const weg = !d.histId ? 'generiert' : realSitz.has(d.histId + '|' + (t.histId || t.id)) || realSitz.has(d.histId + '|' + t.id) ? 'Realsitz' : lock ? 'Lockerung' : i === 0 ? 'Winter, kein Realsitz' : 'mitten in Saison';
                W[weg] = (W[weg] || 0) + 1;
                if (bsp.length < 60) bsp.push(`${y} R${i + 1} ${d.name} → ${t.name} [${weg}] pace ${Math.round(d.currentPace || d.pace)} realDebut ${vm.runInContext('HIST_DRIVERS', ctx)[d.histId]?.[6]}\n     ` + LOG.filter(m => m.includes(d.name)).slice(-4).join('\n     '));
              } } }
        }
        ctx.applyRaceResults(r);
      } catch (err) { if (process.env.DEBUG) console.error(err); }
    }
    ctx.processSeasonEndEvents(); ctx.startNewSeason();
  }
  console.error(`Sim ${s + 1} fertig, Lockerungen gesamt ${(ctx.GAME_STATE.topLockerungen || []).length}`);
}
console.log(`SPIEL ${SIMS}× ${AB}–${ENDE}: Rookies/Sim ${(nR / SIMS).toFixed(1)}, erster Start im Top-Team/Sim ${(nRT / SIMS).toFixed(1)} · Wege ${JSON.stringify(W)} · Rang ${JSON.stringify(GB)}`);
console.log(bsp.join('\n'));
