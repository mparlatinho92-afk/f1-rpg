/**
 * wagen-je-rennen.js — Wagen je Konstrukteur und Rennen: Spiel gegen F1DB (01.12.2026).
 * Je Team-Rennen (Konstrukteur × Strecke × Jahr): gleich / mehr / weniger Wagen als real; dazu: wo real EIN Wagen
 * fuhr, wie oft das Spiel ≥ 2 stellt. Prüfstein für das Wagen-Soll (TEAM_CARS, getTeamCarsAt).
 * ⚠ Messfalle „weniger": F1DB zählt Kundenwagen zum Konstrukteur (jeder Privat-Maserati = „maserati").
 * Aufruf: SIMCORE_FROM_INDEX=1 node tests/wagen-je-rennen.js [Startjahr=1950] [Läufe=2]   (läuft bis 2025)
 */

const Lf = f => JSON.parse(require('fs').readFileSync('f1db-json-splitted/' + f, 'utf8'));
const rr = Lf('f1db-races.json').filter(r => r.year <= 2025 && !/indianapolis/.test(r.grandPrixId)); const races = new Map(rr.map(r => [r.id, r]));
const real = {}; // year|circuit|ctor -> n
for (const x of Lf('f1db-races-race-results.json')) { const r = races.get(x.raceId); if (!r) continue; const k = r.year + '|' + r.circuitId + '|' + x.constructorId; real[k] = (real[k] || 0) + 1; }
const { getContext } = require('./sim-core'); const ctx = getContext();
const [START = 1950, L = 2] = process.argv.slice(2).map(Number);
const tab = {}; const add = (dek, key) => { (tab[dek] ??= {})[key] = (tab[dek][key] || 0) + 1; };
const bsp = {};
for (let l = 0; l < L; l++) { ctx.initFromYear(START); const gs = ctx.GAME_STATE;
  while (gs.currentYear <= 2025) { const y = gs.currentYear, dek = Math.floor(y / 10) * 10 + 'er';
    for (let i = 0; i < gs.races.length; i++) { try { ctx.applyGuestMoves(i); ctx.simulateTraining(i); ctx.simulateQualifying(i, false); const r = ctx.simulateRace(i, false); const race = gs.races[i];
      if (!race.isIndy500) { const cid = String(race.circuitId || '').toLowerCase(); const c = {};
        for (const x of (r.results || r)) { const t = gs.teams.find(t => t.id === x.team); const h = String((t && (t.histId || t.id)) || x.team).toLowerCase(); c[h] = (c[h] || 0) + 1; }
        if (Object.keys(real).some(k => k.startsWith(y + '|' + cid + '|'))) for (const [h, n] of Object.entries(c)) { const soll = real[y + '|' + cid + '|' + h];
          if (soll == null) { add(dek, 'nicht gemeldet'); continue; }
          add(dek, n === soll ? 'gleich' : n > soll ? 'mehr' : 'weniger'); add(dek, 'n');
          if (soll === 1) { add(dek, 'soll1'); if (n > 1) { add(dek, 'soll1mehr'); bsp[h + ' ' + y] = (bsp[h + ' ' + y] || 0) + 1; } } } }
      ctx.applyRaceResults(r); } catch (e) {} }
    ctx.processSeasonEndEvents(); ctx.startNewSeason(); } }
for (const [d, o] of Object.entries(tab)) console.log(d, `Team-Rennen ${o.n}: gleich ${(100 * (o.gleich || 0) / o.n).toFixed(0)} % · mehr ${(100 * (o.mehr || 0) / o.n).toFixed(0)} % · weniger ${(100 * (o.weniger || 0) / o.n).toFixed(0)} % | real 1 Wagen: ${o.soll1 || 0}, im Spiel ≥ 2: ${o.soll1mehr || 0} (${(100 * (o.soll1mehr || 0) / Math.max(1, o.soll1 || 0)).toFixed(0)} %) | Team real nicht dort: ${o['nicht gemeldet'] || 0}`);
console.log('meiste Zweitwagen trotz real 1:', Object.entries(bsp).sort((a, b) => b[1] - a[1]).slice(0, 15).map(([k, v]) => k + ' ×' + v).join(' · '));
