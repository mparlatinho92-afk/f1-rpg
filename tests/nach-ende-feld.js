// Befund: BEFUNDE.md 28.12.2026 (10). Aus dem Scratchpad übernommen am 28.12.2026.
// Fahrer nach ihrem realen Ende im Feld: Weg zum Platz, Jahre über das Ende, und wer zur selben Zeit fehlt.
// Aufruf: SIMCORE_FROM_INDEX=1 node tests/nach-ende-feld.js [Sims=3] [Start=1975] [Saisons=50] [Ab=1980]
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const [SIMS = 3, START = 1975, SAISONS = 50, AB = 1980] = process.argv.slice(2).map(Number); const ENDE = Math.min(START + SAISONS - 1, 2024);
const PR = vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'data', 'f1db.js'), 'utf8').match(/const PACE_RATINGS=\{.*?\};/s)[0] + ';PACE_RATINGS');
const FIRST = {}, LAST = {}; for (const [k, v] of Object.entries(PR)) { const ys = Object.keys(v).map(Number); FIRST[k] = Math.min(...ys); LAST[k] = Math.max(...ys); }
// reale Stammfahrer je Jahr (≥ 5 Starts) aus F1DB
const L = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'f1db-json-splitted', f), 'utf8'));
const RS = {}; for (const r of L('f1db-races-race-results.json')) { if (r.year < START || ['DNQ', 'DNPQ', 'EX', 'DNS'].includes(r.positionText)) continue; const k = r.year + '|' + r.driverId; RS[k] = (RS[k] || 0) + 1; }
const realStamm = y => Object.keys(RS).filter(k => k.startsWith(y + '|') && RS[k] >= 5).map(k => k.split('|')[1]);
const poolOk = (d, y) => { try { return ctx.poolAgeGateOk(d, y) && ctx.poolMinAgeOk(d, y + 1) && ctx.simRule('externalTransfers'); } catch (e) { return 'err'; } };
const dek = y => Math.floor(y / 10) * 10;
const A = {}; const add = (k, f, v = 1) => { const o = A[k] = A[k] || {}; o[f] = (o[f] || 0) + v; };
const { getContext } = require(ROOT + '/tests/sim-core'); const ctx = getContext();
for (let s = 0; s < SIMS; s++) { ctx.initFromYear(START); let prevTeam = {}, prevStamm = new Set();
  for (let y = START; y <= ENDE; y++) { const gs = ctx.GAME_STATE; const st = {}, tm = {};
    for (let i = 0; i < gs.races.length; i++) { try { ctx.applyGuestMoves(i); ctx.simulateTraining(i); ctx.simulateQualifying(i, false); const r = ctx.simulateRace(i, false); if (!r) continue;
        if (!gs.races[i].isIndy500) for (const e of r.results) { if (!e.driver) continue; st[e.driver] = (st[e.driver] || 0) + 1; tm[e.driver] = e.team; }
        ctx.applyRaceResults(r); } catch (err) { if (process.env.DEBUG) console.error(err); } }
    const D = dek(y); const alle = gs.drivers.concat(gs.reservePool || []); const byId = {}; for (const d of alle) byId[d.id] = byId[d.id] || d;
    const stamm = new Set();
    if (y >= AB) {
      for (const [id, n] of Object.entries(st)) { if (n < 5) continue; const d = byId[id]; if (!d) continue; const key = d.histId || ('gen:' + d.name); stamm.add(key);
        add(D, 'stamm'); const p = d.pace || d.currentPace || 0;
        if (!d.histId) { add(D, 'gen'); continue; }
        if (LAST[d.histId] == null) { add(D, 'ohnePR'); continue; }
        if (y > LAST[d.histId]) { const j = y - LAST[d.histId]; add(D, 'nach'); add(D, 'nachP', p); add(D, 'nachJ', j); add(D, j === 1 ? 'nachJ1' : j === 2 ? 'nachJ2' : j <= 4 ? 'nachJ34' : 'nachJ5');
          if (d.birthYear) { add(D, 'nachAlt', y - d.birthYear); add(D, 'nachAltN'); }
          // Weg zum Platz: Stammfahrer im Vorjahr beim selben Team / anderes Team / nicht Stamm im Vorjahr
          const pv = prevTeam[key]; const weg = !prevStamm.has(key) ? 'neu' : pv === tm[id] ? 'gleich' : 'wechsel'; add(D, 'weg_' + weg);
          // erstes Jahr nach dem Ende: real hörte er auf — war das Team sein Team im letzten realen Jahr?
        } else if (y < FIRST[d.histId]) add(D, 'vor'); else if (PR[d.histId][y]) add(D, 'real'); else add(D, 'luecke');
      }
      // Wer fehlt: reale Stammfahrer des Jahres ohne Stammplatz im Spiel
      const real = realStamm(y); const byHist = {}; for (const d of alle) if (d.histId) byHist[d.histId] = byHist[d.histId] || d;
      for (const h of real) { add(D, 'realStamm'); if (stamm.has(h)) continue; const d = byHist[h]; const pace = PR[h] && PR[h][y] ? PR[h][y][0] : null;
        let wo; if (!d) wo = 'nicht_geladen'; else if (d.status === 'deceased') wo = 'tot'; else if (d.status === 'retired') wo = 'ret_' + (d.retirementReason || '?'); else if ((st[d.id] || 0) > 0) wo = 'teilzeit'; else if (d.team) wo = 'team_ohne_start'; else if (d.isReserve || (gs.reservePool || []).includes(d)) wo = 'pool'; else wo = 'frei';
        if (h && d && y < (d.debutYear || 9999)) wo = 'noch_nicht_debuetiert_' + wo;
        add(D, 'fehlt'); add(D, 'fehlt_' + wo); if (d && pace != null && (wo.endsWith('pool'))) { add(D, 'poolSpiel', d.currentPace || d.pace || 0); add(D, 'poolReal', pace); add(D, 'poolN'); if (d.birthYear) { add(D, 'poolAlt', y - d.birthYear); add(D, 'poolAltN'); } if (!poolOk(d, y)) { add(D, 'poolGesperrt'); let g = 'alter'; try { if (ctx.andereSerieGebunden(d)) g = 'andereSerie'; else if (ctx.imRueckzug(d, y + 1)) g = 'rueckzug'; } catch (e) { g = 'err'; } add(D, 'sperre_' + g); } } if (pace != null) { add(D, 'fehltP', pace); add(D, 'fehltPn'); } }
    }
    prevTeam = {}; for (const [id, n] of Object.entries(st)) { const d = byId[id]; if (d) prevTeam[d.histId || ('gen:' + d.name)] = tm[id]; } prevStamm = stamm.size ? stamm : new Set(Object.entries(st).filter(([, n]) => n >= 5).map(([id]) => { const d = byId[id]; return d ? (d.histId || ('gen:' + d.name)) : id; }));
    ctx.processSeasonEndEvents(); ctx.startNewSeason(); }
  console.error('Sim', s + 1); }
const f = (o, k, n) => ((o[k] || 0) / n).toFixed(1);
console.log(`Stammfahrer (≥ 5 Starts) je Saison, ${SIMS} Läufe ab ${START}, gezählt ab ${AB}`);
for (const D of Object.keys(A).sort()) { const o = A[D]; const jn = SIMS * Math.min(10, ENDE + 1 - Math.max(AB, +D)); if (jn <= 0) continue;
  console.log(`\n${D}er: Stammfahrer ${f(o, 'stamm', jn)} | reales Jahr ${f(o, 'real', jn)} · nach Ende ${f(o, 'nach', jn)} · Lücke ${f(o, 'luecke', jn)} · vor Debüt ${f(o, 'vor', jn)} · generiert ${f(o, 'gen', jn)} · ohne Pace-Daten ${f(o, 'ohnePR', jn)}`);
  if (o.nach) console.log(`  nach Ende: Ø Pace ${(o.nachP / o.nach).toFixed(1)}, Ø Alter ${o.nachAltN ? (o.nachAlt / o.nachAltN).toFixed(1) : '–'}, Jahre über das Ende 1 / 2 / 3–4 / 5+: ${['nachJ1', 'nachJ2', 'nachJ34', 'nachJ5'].map(k => f(o, k, jn)).join(' / ')} | Weg: selbes Team ${f(o, 'weg_gleich', jn)} · Teamwechsel ${f(o, 'weg_wechsel', jn)} · neu (Vorjahr kein Stamm) ${f(o, 'weg_neu', jn)}`);
  console.log(`  reale Stammfahrer des Jahres ${f(o, 'realStamm', jn)}, davon im Spiel ohne Stammplatz ${f(o, 'fehlt', jn)} (Ø reale Pace ${o.fehltPn ? (o.fehltP / o.fehltPn).toFixed(1) : '–'}):`);
  if (o.poolN) console.log(`    im Pool (${f(o, 'poolN', jn)}): Spiel-Pace ${(o.poolSpiel / o.poolN).toFixed(1)} gegen reale ${(o.poolReal / o.poolN).toFixed(1)}, Ø Alter ${o.poolAltN ? (o.poolAlt / o.poolAltN).toFixed(1) : '–'}, durch Alters-Tor/Regel gesperrt ${f(o, 'poolGesperrt', jn)} (` + Object.keys(o).filter(k => k.startsWith('sperre_')).map(k => k.slice(7) + ' ' + f(o, k, jn)).join(' · ') + ')');
  console.log('    ' + Object.keys(o).filter(k => k.startsWith('fehlt_')).sort((a, b) => o[b] - o[a]).map(k => k.slice(6) + ' ' + f(o, k, jn)).join(' · ')); }
