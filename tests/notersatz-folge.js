#!/usr/bin/env node
// notersatz-folge.js — Schlupfloch? Wohin kommen Neulinge, die als Notersatz beim Spitzenteam debütierten? (Nutzer 31.12.2026)
//   SIMCORE_FROM_INDEX=1 node tests/notersatz-folge.js [Startjahre=1970,…,2016] [Sims=20] [Saisons=10] [--quote=1] [--liste]
// --quote: Anteil Neulinge beim erzwungenen Ersatz im Spitzenteam (NOT_NEULING_SPITZENTEAM) nur für die Messung; 1 = mehr Fälle,
//   die bedingten Anteile bleiben vergleichbar. Ohne Angabe gilt der Wert aus index.html.
// Debüt = erste Meldung überhaupt (ohne Indy 500). Gruppen: Notersatz Spitze (Spiel: Verletzung/Krankheit/Tod; real: Debüt nach dem
//   ersten Teamrennen bei einem Spitzenteam) · Ersatz anderswo (nach dem ersten Teamrennen) · Saisonstart anderswo.
// Spitzenteam = Spiel _istTopTeam vor der Saison, real obere max(2, 30 %) der Vorjahreswertung. Stamm = ≥ halbe Saison gemeldet.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), argv = process.argv.slice(2), pos = argv.filter(a => !a.startsWith('--')), L = f => require(path.join(ROOT, 'f1db-json-splitted', 'f1db-' + f + '.json'));
const quote = (argv.find(a => a.startsWith('--quote=')) || '').slice(8);
// J: { Jahr: { M: [{rd,f,team}], top: [Teams], not: [f] } }; bekannt = Set der vorher Gemeldeten
function folge(J, bekannt, spiel) {
    const out = [], js = Object.keys(J).map(Number).sort((a, b) => a - b);
    const stamm = (y, f) => { const S = J[y]; if (!S) return undefined; const n = S.n || (S.n = new Set(S.M.map(m => m.rd)).size), z = {}; let g = 0; for (const m of S.M) if (m.f === f) { z[m.team] = (z[m.team] || 0) + 1; g++; } return g >= n / 2 ? Object.keys(z).sort((a, b) => z[b] - z[a])[0] : null; };
    for (const y of js) { const S = J[y], top = new Set(S.top), ersteT = {}; for (const m of S.M) ersteT[m.team] = Math.min(ersteT[m.team] ?? 99, m.rd);
        const neu = {}; for (const m of S.M) if (!bekannt.has(m.f) && (!neu[m.f] || m.rd < neu[m.f].rd)) neu[m.f] = m;
        for (const m of Object.values(neu)) { const spaet = m.rd > ersteT[m.team], sp = top.has(m.team); if (!J[y + 1]) continue;
            const g = sp ? (spaet && (!spiel || S.not.includes(m.f)) ? 'Notersatz Spitze' : null) : spaet ? 'Ersatz anderswo' : 'Saisonstart anderswo'; if (!g) continue;
            const t1 = stamm(y + 1, m.f), topN = t => t && new Set(J[y + 1].top).has(t); let drei = null; if (J[y + 3]) { drei = false; for (let k = 1; k <= 3; k++) { const t = stamm(y + k, m.f); if (t && J[y + k].top.includes(t)) drei = true; } }
            out.push({ y, f: m.f, name: m.name || m.f, g, team: m.team, n: S.M.filter(x => x.f === m.f).length, wohin: !t1 ? 'keins' : topN(t1) ? (t1 === m.team ? 'spitze-selbes' : 'spitze-anderes') : 'anderes', t1, drei, eff: m.eff, ...((S.info || {})[m.f] || {}) }); }
        for (const m of S.M) bekannt.add(m.f); }
    return out;
}
const RA = {}; for (const r of L('races')) if (!(r.circuitId === 'indianapolis' && r.year <= 1960)) RA[r.id] = r;
const real = {}; for (const e of L('races-race-results')) { const r = RA[e.raceId]; if (r) (real[r.year] = real[r.year] || { M: [], top: [], not: [] }).M.push({ rd: r.round, f: e.driverId, team: e.constructorId }); }
const cs = {}; for (const s of L('seasons-constructor-standings')) (cs[s.year] = cs[s.year] || []).push(s);
for (const y of Object.keys(real)) if (cs[y - 1]) real[y].top = cs[y - 1].sort((a, b) => a.positionDisplayOrder - b.positionDisplayOrder).slice(0, Math.max(2, Math.ceil(new Set(real[y].M.map(m => m.team)).size * 0.3))).map(s => s.constructorId);
const vor = y0 => { const s = new Set(); for (const [y, S] of Object.entries(real)) if (+y < y0) for (const m of S.M) s.add(m.f); return s; };

if (argv.includes('--kind')) {
    const [y0, S, aus] = [+pos[0], +pos[1], pos[2]]; const ctx = require('./sim-core').getContext(), G = () => ctx.GAME_STATE; ctx.initFromYear(y0);
    let not = []; const o = ctx.acquireSeatDriver; ctx.acquireSeatDriver = function (tid, year, opts = {}) { const r = o.apply(this, arguments); if (r && r.driver && opts.replacedVictim && opts.allowPoach !== false && !opts.dismissedFromTeamId) not.push(r.driver.histId || r.driver.id); return r; };
    const J = {};
    for (let y = y0; y < y0 + S; y++) { const M = []; not = []; const top = G().teams.filter(t => ctx._istTopTeam(t.id)).map(t => t.id);
        for (let i = 0; i < G().races.length; i++) { ctx.applyGuestMoves(i); ctx.simulateTraining(i); ctx.simulateQualifying(i, false); const r = ctx.simulateRace(i, false); if (!r) continue;
            if (!G().races[i].isIndy500) { const zu = (id, tm) => { const d = G().drivers.find(x => x.id === id); if (d && (tm || d.team)) { const p = d.currentPace || d.pace || 0; M.push({ rd: i, f: d.histId || d.id, name: d.name, team: tm || d.team, eff: p * 0.7 + (d.potentialPace || p) * 0.3 }); } };
                for (const e of r.results) if (e.driver) zu(e.driver, e.team); for (const e of [...(r.dnq || []), ...(r.dnpq || [])]) zu(e && e.driver || e); }
            ctx.applyRaceResults(r); }
        J[y] = { M, top, not }; const vertrag = {}; for (const d of G().drivers) vertrag[d.histId || d.id] = { bis: (d.contractEnd || 0) - y, sitzt: !!d.team, anlass: (d._vertretung && d._vertretung.jahr === y && d._vertretung.grund) || '–' }; ctx.processSeasonEndEvents();
        // Leistungsurteil und Weg des Winterwechsels je Notersatz
        const info = J[y].info = {}, alle = () => [...G().drivers, ...(G().reservePool || [])], ids = {};
        for (const d of alle()) { const f = d.histId || d.id; if (not.includes(f)) { ids[f] = d.id; info[f] = { ueb: !!(d._ueberzeugt && d._ueberzeugt.jahr === y), pace: d.currentPace || d.pace, ...(vertrag[f] || { anlass: 'nicht im Feld' }) }; } }
        const vorT = Object.fromEntries(alle().map(d => [d.id, d.team]));
        const sp = (G().seasonTransfers || []).slice(); ctx.startNewSeason();
        for (const [f, id] of Object.entries(ids)) { const t = [...sp, ...((((G().history || []).slice().sort((a, b) => b.year - a.year)[0]) || {}).transfers || [])].filter(t => t.driverId === id).pop(); const d = alle().find(x => x.id === id);
            info[f].weg = t ? t.type + (t.vertreter ? ' (überzeugt)' : '') : d && d.team && d.team === vorT[id] ? 'blieb ohne Eintrag' : '?'; }
        }
    fs.writeFileSync(aus, JSON.stringify(folge(J, vor(y0), true))); process.exit(0);
}
(async () => {
    const STARTS = (pos[0] || '1970,1980,1990,2000,2010,2016').split(',').map(Number), SIMS = +pos[1] || 20, SA = +pos[2] || 10, spiel = []; let fehler = 0;
    const env = { ...process.env }; if (quote) env.SIMCORE_PATCH = [env.SIMCORE_PATCH, `const NOT_NEULING_SPITZENTEAM = 0.15~>const NOT_NEULING_SPITZENTEAM = ${quote}`].filter(Boolean).join('@@');
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'folge-')), jobs = STARTS.flatMap(y => Array.from({ length: SIMS }, (_, i) => [y, path.join(tmp, `${y}-${i}.json`)]));
    await Promise.all(Array.from({ length: 10 }, async () => { for (let j; (j = jobs.shift());) await new Promise(ok => cp.execFile(process.execPath, [__filename, String(j[0]), String(SA), j[1], '--kind'], { env, maxBuffer: 1e9 }, (e, a, se) => { if (e) { if (!fehler++) console.error(String(se).slice(-600)); } else spiel.push(...JSON.parse(fs.readFileSync(j[1], 'utf8'))); ok(); })); })); fs.rmSync(tmp, { recursive: true });
    const R = folge(real, new Set(), false).filter(x => x.y >= 1970); const pz = (a, b) => (b ? (100 * a / b).toFixed(0) : '–').padStart(4) + ' %';
    console.log(`Neulinge nach dem Debüt, Folgejahr als Stammfahrer · Spiel ${SIMS} × ${SA} Saisons je Start ${STARTS}${quote ? ` · Quote ${quote}` : ''}${fehler ? ` · ⚠ ${fehler} abgebrochen` : ''}`);
    console.log('                                   n  Pace* │ Spitze selbes  Spitze anderes  anderes Team  keins │ binnen 3 J. Spitze');
    for (const [a, b] of [[1970, 2025], [1970, 1989], [1990, 2025]]) for (const g of ['Notersatz Spitze', 'Ersatz anderswo', 'Saisonstart anderswo']) for (const [n, S] of [['real', R], ['Spiel', spiel]]) {
        const F = S.filter(x => x.g === g && x.y >= a && x.y <= b), w = k => pz(F.filter(x => x.wohin === k).length, F.length), D = F.filter(x => x.drei !== null); if (!F.length) continue;
        console.log(`${a}–${String(b).slice(2)} ${g.padEnd(20)} ${n.padEnd(5)} ${String(F.length).padStart(5)}  ${n === 'Spiel' ? (F.reduce((s, x) => s + (x.eff || 0), 0) / F.length).toFixed(0) : ' –'} │ ${w('spitze-selbes')}        ${w('spitze-anderes')}          ${w('anderes')}       ${w('keins')} │ ${pz(D.filter(x => x.drei).length, D.length)} (n ${D.length})`); }
    { const N = spiel.filter(x => x.g === 'Notersatz Spitze'); console.log('\nSpiel, Notersatz Spitze nach Leistung: im Folgejahr Stammfahrer beim Spitzenteam');
        for (const [n, f] of [['überzeugt', x => x.ueb], ['nicht überzeugt', x => !x.ueb], ['  davon Tempo unter 70', x => !x.ueb && x.pace < 70], ['  davon Tempo 70–79', x => !x.ueb && x.pace >= 70 && x.pace < 80], ['  davon Tempo ab 80', x => !x.ueb && x.pace >= 80]]) { const F = N.filter(f); console.log(`${n.padEnd(26)} n ${String(F.length).padStart(4)} · selbes ${pz(F.filter(x => x.wohin === 'spitze-selbes').length, F.length)} · anderes ${pz(F.filter(x => x.wohin === 'spitze-anderes').length, F.length)}`); }
        const V = {}; for (const x of N) { const k = `${x.anlass}, ${!x.sitzt ? 'zum Saisonende ohne Cockpit' : x.bis > 0 ? 'Vertrag übers Jahr hinaus' : 'Vertrag endet'}`; const v = V[k] = V[k] || [0, 0]; v[0]++; if (x.wohin === 'spitze-selbes') v[1]++; }
        for (const [k, v] of Object.entries(V).sort((a, b) => b[1][0] - a[1][0])) console.log(`  ${k.padEnd(48)} n ${String(v[0]).padStart(4)} · bleibt ${pz(v[1], v[0])}`);
        const W = {}; for (const x of N.filter(x => x.wohin.startsWith('spitze'))) { const k = x.wohin + ': ' + x.weg; W[k] = (W[k] || 0) + 1; } console.log('Weg: ' + Object.entries(W).sort((a, b) => b[1] - a[1]).map(([k, n]) => k + ' ' + n).join(' · ')); }
    if (argv.includes('--liste')) { console.log('real:'); for (const x of R.filter(x => x.g === 'Notersatz Spitze')) console.log(`  ${x.y} ${x.team}: ${x.f} (${x.n} R.) → ${x.t1 || 'keins'} [${x.wohin}]${x.drei ? ', binnen 3 J. Spitze' : ''}`);
        console.log('Spiel, Folgejahr Spitze: ' + spiel.filter(x => x.g === 'Notersatz Spitze' && x.wohin.startsWith('spitze')).slice(0, 30).map(x => `${x.y} ${x.name} (${x.n} R., ${x.team} → ${x.t1})`).join(' · ')); }
})();
