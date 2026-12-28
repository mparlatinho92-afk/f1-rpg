// Befund: BEFUNDE.md 28.12.2026 (8)/(9). Aus dem Scratchpad übernommen am 28.12.2026.
// Was hält schwache Fahrer (Pace < 70) bei starken/mittleren Teams? Saisonende-Schnappschuss, Spiel.
// Aufruf: SIMCORE_FROM_INDEX=1 node tests/verlaengerung-langsame.js [Sims=3] [Start=1975] [Saisons=50] [Ab=1985]
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const [SIMS = 3, START = 1975, SAISONS = 50, AB = 1985] = process.argv.slice(2).map(Number); const ENDE = Math.min(START + SAISONS - 1, 2024);
const PR = vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'data', 'f1db.js'), 'utf8').match(/const PACE_RATINGS=\{.*?\};/s)[0] + ';PACE_RATINGS');
const LAST = {}; for (const [k, v] of Object.entries(PR)) LAST[k] = Math.max(...Object.keys(v).map(Number));
const { getContext } = require(ROOT + '/tests/sim-core'); const ctx = getContext();
const G = {}; const add = (k, f, v = 1) => { const o = G[k] = G[k] || {}; o[f] = (o[f] || 0) + v; };
for (let s = 0; s < SIMS; s++) { ctx.initFromYear(START);
  for (let y = START; y <= ENDE; y++) { const gs = ctx.GAME_STATE; const T = {}, starts = {};
    for (let i = 0; i < gs.races.length; i++) { try { ctx.applyGuestMoves(i); ctx.simulateTraining(i); const q = ctx.simulateQualifying(i, false); const r = ctx.simulateRace(i, false); if (!r) continue;
        if (!gs.races[i].isIndy500) { const grid = {}; ((q && q.results) || []).forEach((e, j) => { grid[e.driver] = e.position || j + 1; }); const n = r.results.length;
          for (const e of r.results) { if (!e.driver) continue; starts[e.driver] = (starts[e.driver] || 0) + 1; if (grid[e.driver]) { const t = T[e.team] = T[e.team] || { s: 0, n: 0 }; t.s += grid[e.driver] / n; t.n++; } } }
        ctx.applyRaceResults(r); } catch (err) { if (process.env.DEBUG) console.error(err); } }
    // Schnappschuss vor dem Saisonende
    const l = Object.entries(T).map(([id, t]) => [id, t.s / t.n]).sort((a, b) => a[1] - b[1]); const TD = {}; l.forEach(([id], i) => TD[id] = i < l.length / 3 ? 'stark' : i < 2 * l.length / 3 ? 'mittel' : 'schwach');
    const frei = gs.drivers.filter(d => d.status === 'active' && !d.team).map(d => d.pace || 0).sort((a, b) => b - a);
    const snap = [];
    if (y >= AB) for (const d of gs.drivers) { if (!d.team || (starts[d.id] || 0) < 5 || d.status !== 'active') continue; const td = TD[d.team]; if (!td) continue;
      const p = d.pace || d.currentPace; const band = p < 70 ? 'P<70' : p >= 75 ? 'P75+' : null; if (!band || td === 'schwach') continue;
      const nach = d.histId && LAST[d.histId] != null && y > LAST[d.histId];
      let bew = '?', roh = null, karr = null; try { const ev = ctx.evaluateDriverPerformance(d.id); if (ev) { roh = ev.score; let sc = ev.score; const cs = d.careerScores || []; if (cs.length) { const ca = ctx.weightedCareerAverage(cs); if (ca != null) { sc = ca; karr = ca; } } sc = ctx.teamEntscheidungsWert(d, sc); bew = ctx.bewertungsBand(sc); if (ev.schutz && bew === 'poor') bew = 'average'; } } catch (e) { bew = 'err'; }
      snap.push({ bew, roh, karr, d, k: td + '|' + band, team: d.team, vEnde: d.contractEnd, rep: d.reputation, sc: d.seasonScore, alter: d.birthYear ? y - d.birthYear : null, nach, besserFrei: frei.filter(x => x > p + 3).length }); }
    ctx.processSeasonEndEvents(); ctx.startNewSeason();
    for (const o of snap) { const d = gs.drivers.find(x => x.id === o.d.id) || o.d; const k = o.k; add(k, 'n');
      const vertragLief = o.vEnde != null && o.vEnde > y; add(k, vertragLief ? 'vLauf' : 'vAus');
      const bleibt = d.team === o.team, woanders = d.team && d.team !== o.team;
      add(k, bleibt ? 'bleibt' : woanders ? 'wechsel' : 'weg');
      if (!vertragLief && bleibt) add(k, 'verlaengert');
      if (vertragLief && bleibt) add(k, 'bleibtVertrag');
      add(k, 'bew_' + o.bew); if (o.roh != null) { add(k, 'roh', o.roh); add(k, 'rohn'); } if (o.karr != null) { add(k, 'karr', o.karr); add(k, 'karrn'); } add(k, 'rep', o.rep || 0); add(k, 'sc', o.sc || 0); if (o.alter) { add(k, 'alt', o.alter); add(k, 'altn'); } if (o.nach) add(k, 'nach'); if (o.besserFrei > 0) add(k, 'besserFrei'); add(k, 'besserFreiN', o.besserFrei); }
  } console.error('Sim', s + 1); }
const pc = (o, f) => (100 * (o[f] || 0) / o.n).toFixed(0).padStart(3) + ' %';
console.log(`Saisonende ${AB}–${ENDE}, ${SIMS} Läufe ab ${START}; Stammfahrer ≥ 5 Starts bei starken/mittleren Teams (Drittel nach Spiel-Startplatz)`);
console.log('Gruppe          n/Lauf | Vertrag lief weiter | → bleibt / wechselt / weg | bleibt trotz Vertragsende (verlängert) | Ø Ansehen | Ø Zufriedenheit | Ø Alter | nach realem Ende | freier Fahrer ≥ 3 Pace besser da (Ø Anzahl)');
for (const k of ['stark|P<70', 'stark|P75+', 'mittel|P<70', 'mittel|P75+']) { const o = G[k]; if (!o) continue;
  console.log(k.padEnd(14), String(Math.round(o.n / SIMS)).padStart(5), '|', pc(o, 'vLauf'), '|', pc(o, 'bleibt'), '/', pc(o, 'wechsel'), '/', pc(o, 'weg'), '|', (o.vAus ? (100 * (o.verlaengert || 0) / o.vAus).toFixed(0) + ' % von ' + o.vAus : '–'), '|', (o.rep / o.n).toFixed(0), '|', (o.sc / o.n).toFixed(0), '|', o.altn ? (o.alt / o.altn).toFixed(1) : '–', '|', pc(o, 'nach'), '|', pc(o, 'besserFrei') + ' (' + (o.besserFreiN / o.n).toFixed(1) + ')'); }

console.log('\nBewertung beim Saisonende (wie in der Verlängerung: Karriere-Mittel → Ansehen-Druck → Band) | Ø Saison-Score roh · Ø Karriere-Mittel');
for (const k of ['stark|P<70', 'stark|P75+', 'mittel|P<70', 'mittel|P75+']) { const o = G[k]; if (!o) continue;
  console.log(k.padEnd(14), ['excellent', 'good', 'average', 'poor', '?', 'err'].filter(b => o['bew_' + b]).map(b => b + ' ' + pc(o, 'bew_' + b)).join('  '), '|', o.rohn ? (o.roh / o.rohn).toFixed(0) : '–', '·', o.karrn ? (o.karr / o.karrn).toFixed(0) : '–'); }
