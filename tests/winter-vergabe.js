// Befund: BEFUNDE.md 28.12.2026 (12). Aus dem Scratchpad übernommen am 28.12.2026.
// Winter-Phase-3: wer bekommt freie Cockpits? Kandidaten-Topf mit Lose-Anteilen je Herkunft.
// Aufruf: SIMCORE_FROM_INDEX=1 node tests/winter-vergabe.js [Sims=3] [Start=1975] [Saisons=50] [Ab=1980]
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const [SIMS = 3, START = 1975, SAISONS = 50, AB = 1980] = process.argv.slice(2).map(Number); const ENDE = Math.min(START + SAISONS - 1, 2024);
const PR = vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'data', 'f1db.js'), 'utf8').match(/const PACE_RATINGS=\{.*?\};/s)[0] + ';PACE_RATINGS');
const FIRST = {}, LAST = {}; for (const [k, v] of Object.entries(PR)) { const ys = Object.keys(v).map(Number); FIRST[k] = Math.min(...ys); LAST[k] = Math.max(...ys); }
process.env.SIMCORE_PATCH = (process.env.SIMCORE_PATCH ? process.env.SIMCORE_PATCH + '@@' : '') +
  "const _d = _ch.driver;~>const _d = _ch.driver; (globalThis.__P3 = globalThis.__P3 || []).push({ y: currentYear + 1, tier: isTopTeam ? 'stark' : isMidTeam ? 'mittel' : 'schwach', pick: _cands.indexOf(_ch), c: _cands.map(c => ({ h: c.driver.histId || null, gen: !c.driver.histId, t: c.type, s: c.score, p: c.driver.currentPace || c.driver.pace || 0, eff: (c.driver.currentPace || c.driver.pace || 0) * 0.7 + (c.driver.potentialPace || c.driver.currentPace || c.driver.pace || 0) * 0.3, b: c.driver.birthYear || null, ew: c.type === 'freeagent' ? erfahrungsGewicht(c.driver) : 1 })) });";
const kat = (c, y) => { if (!c.h) return 'gen'; if (LAST[c.h] == null) return 'ohnePR'; if (y > LAST[c.h]) return 'nachEnde'; if (y < FIRST[c.h]) return 'vorDebut'; return PR[c.h][y] ? 'realJahr' : 'luecke'; };
const KATS = ['realJahr', 'nachEnde', 'vorDebut', 'luecke', 'gen', 'ohnePR'];
const A = {}; const add = (k, f, v = 1) => { const o = A[k] = A[k] || {}; o[f] = (o[f] || 0) + v; };
const { getContext } = require(ROOT + '/tests/sim-core'); const ctx = getContext();
for (let s = 0; s < SIMS; s++) { ctx.initFromYear(START); ctx.__P3 = []; globalThis.__P3 = [];
  for (let y = START; y <= ENDE; y++) { const gs = ctx.GAME_STATE;
    for (let i = 0; i < gs.races.length; i++) { try { ctx.applyGuestMoves(i); ctx.simulateTraining(i); ctx.simulateQualifying(i, false); const r = ctx.simulateRace(i, false); if (r) ctx.applyRaceResults(r); } catch (err) { if (process.env.DEBUG) console.error(err); } }
    ctx.processSeasonEndEvents(); ctx.startNewSeason(); }
  const log = ctx.__P3 || []; if (!log.length) console.error('kein Log!');
  for (const e of log) { if (e.y < AB) continue; const D = Math.floor(e.y / 10) * 10; const k = D + '|' + e.tier; const tot = e.c.reduce((a, c) => a + c.s, 0) || 1;
    add(k, 'n'); const ch = e.c[e.pick]; add(k, 'pick_' + kat(ch, e.y)); add(k, 'pickT_' + ch.t);
    const has = {}; for (const c of e.c) { const kk = kat(c, e.y); add(k, 'los_' + kk, c.s / tot); add(k, 'anz_' + kk); has[kk] = has[kk] || c; if (kk === 'nachEnde' || kk === 'realJahr') { add(k, 'p_' + kk, c.p); add(k, 'eff_' + kk, c.eff); add(k, 's_' + kk, c.s); add(k, 'ew_' + kk, c.ew); add(k, 'n_' + kk); if (c.b) { add(k, 'a_' + kk, e.y - c.b); add(k, 'an_' + kk); } add(k, 'typ_' + kk + '_' + c.t); } }
    if (kat(ch, e.y) === 'nachEnde') { add(k, 'nePick'); if (has.realJahr) add(k, 'nePickMitReal'); }
  }
  console.error('Sim', s + 1); }
const f1 = x => x.toFixed(1);
console.log(`Winter-Phase-3 (gewichtete Auswahl), ${SIMS} Läufe ab ${START}, Saisons ab ${AB}; je Team-Drittel (Rang im Winter)`);
for (const k of Object.keys(A).sort()) { const o = A[k]; const n = o.n;
  console.log(`\n${k}: Verpflichtungen ${f1(n / SIMS)} je Lauf | gewählt: ` + KATS.filter(x => o['pick_' + x]).map(x => x + ' ' + (100 * o['pick_' + x] / n).toFixed(0) + '%').join(' · '));
  console.log('  Lose-Anteil im Topf: ' + KATS.filter(x => o['los_' + x]).map(x => x + ' ' + (100 * o['los_' + x] / n).toFixed(0) + '% (Ø ' + f1(o['anz_' + x] / n) + ' Kand.)').join(' · '));
  for (const kk of ['nachEnde', 'realJahr']) if (o['n_' + kk]) console.log(`  ${kk.padEnd(8)}: Pace ${f1(o['p_' + kk] / o['n_' + kk])} · 70/30 ${f1(o['eff_' + kk] / o['n_' + kk])} · Alter ${o['an_' + kk] ? f1(o['a_' + kk] / o['an_' + kk]) : '–'} · Ø Score ${f1(o['s_' + kk] / o['n_' + kk])} · Ø Erfahrungsgewicht ${(o['ew_' + kk] / o['n_' + kk]).toFixed(2)} · Typ ` + Object.keys(o).filter(z => z.startsWith('typ_' + kk + '_')).map(z => z.split('_')[2] + ' ' + o[z]).join(' '));
  if (o.nePick) console.log(`  Fahrer nach dem Ende gewählt ${o.nePick}×, davon mit realem Fahrer des Jahres im Topf ${o.nePickMitReal || 0}×`); }
