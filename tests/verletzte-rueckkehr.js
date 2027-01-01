#!/usr/bin/env node
// verletzte-rueckkehr.js — bekommen genesene Fahrer ihr Cockpit zurück? Spiel gegen real (Nutzer 31.12.2026)
//   SIMCORE_FROM_INDEX=1 node tests/verletzte-rueckkehr.js [Startjahre=1960,…,2016] [Sims=8] [Saisons=8] [--liste]
// Fall = Stammfahrer mit nachgewiesener Verletzung/Krankheit (real: verletzungen-faelle.json; Spiel: GAME_STATE.verletzungen), der danach
//   Rennen seines Teams verpasst. Lücke und Rückkehr zählen beide Seiten gleich aus den Meldungen (Jahr und Folgejahr).
// Karriereende/Tod durch die Verletzung getrennt. Stammfahrer im Folgejahr = ≥ halbe Saison. Vergleich: unverletzte Stammfahrer.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), argv = process.argv.slice(2), pos = argv.filter(a => !a.startsWith('--')), L = f => require(path.join(ROOT, 'f1db-json-splitted', 'f1db-' + f + '.json'));
// J: { Jahr: [{rd,f,team}] }; faelle: [{y,f,ab?,ende,name}]
function werte(J, faelle) {
    const Z = {}, z = y => { if (Z[y] || !J[y]) return Z[y]; const o = Z[y] = { rd: [...new Set(J[y].map(m => m.rd))].sort((a, b) => a - b), t: {}, f: {} }; for (const m of J[y]) { (o.t[m.team] = o.t[m.team] || new Set()).add(m.rd); ((o.f[m.f] = o.f[m.f] || {})[m.team] = o.f[m.f][m.team] || new Set()).add(m.rd); } return o; };
    const stamm = (y, f) => { const o = z(y); if (!o) return undefined; const e = Object.entries(o.f[f] || {}).sort((a, b) => b[1].size - a[1].size); return e.reduce((s, x) => s + x[1].size, 0) >= o.rd.length / 2 ? e[0][0] : null; };
    const wohin = (y, f, T) => { const t = stamm(y + 1, f); return t === undefined ? null : !t ? 'keins' : t === T ? 'selbes' : 'anderes'; };
    const out = [], schon = new Set();
    for (const c of faelle) { const o = z(c.y), n = z(c.y + 1); if (!o || !n || !o.f[c.f] || schon.has(c.y + c.f)) continue;
        const [T, da] = Object.entries(o.f[c.f]).sort((a, b) => b[1].size - a[1].size)[0], alle = [...[...o.t[T]].sort((a, b) => a - b).map(r => [c.y, r]), ...[...(n.t[T] || [])].sort((a, b) => a - b).map(r => [c.y + 1, r])];
        const dran = ([y, r]) => !!(z(y).f[c.f] && z(y).f[c.f][T] && z(y).f[c.f][T].has(r)); let best = null;
        for (let i = 0; i < alle.length; i++) { if (alle[i][0] !== c.y || dran(alle[i]) || (i && !dran(alle[i - 1]))) continue; let j = i; while (j < alle.length && !dran(alle[j])) j++; if (!best || j - i > best.n) best = { n: j - i, vor: alle.slice(0, i).filter(dran).length, ab: alle[i][1], zur: alle[j] || null }; }
        if (!best || best.vor < 2) continue; schon.add(c.y + c.f);
        const imJahr = alle.filter(a => a[0] === c.y && a[1] >= best.ab && !dran(a)).length, teamNoch = !!n.t[T];
        const fuhr = !!n.f[c.f] || Object.values(o.f[c.f]).some(s => [...s].some(r => r > best.ab));
        out.push({ y: c.y, f: c.f, name: c.name, T, n: imJahr, ende: !!c.ende, saison: !!(best.zur && best.zur[0] === c.y), team: !!best.zur, fuhr, teamNoch, folge: wohin(c.y, c.f, T) }); }
    const verl = new Set(faelle.map(c => c.y + c.f)), ko = [];
    for (const y of Object.keys(J).map(Number)) if (z(y + 1)) for (const f of Object.keys(z(y).f)) { const T = stamm(y, f); if (T && !verl.has(y + f)) ko.push({ y, folge: wohin(y, f, T) }); }
    return { out, ko };
}
if (argv.includes('--kind')) {
    const [y0, S, aus] = [+pos[0], +pos[1], pos[2]], ctx = require('./sim-core').getContext(), G = () => ctx.GAME_STATE; ctx.initFromYear(y0); const J = {}, key = {};
    for (let y = y0; y < y0 + S; y++) { const M = J[y] = [];
        for (let i = 0; i < G().races.length; i++) { ctx.applyGuestMoves(i); ctx.simulateTraining(i); ctx.simulateQualifying(i, false); const r = ctx.simulateRace(i, false); if (!r) continue;
            for (const d of [...G().drivers, ...(G().reservePool || [])]) key[d.id] = d.histId || d.id;
            if (!G().races[i].isIndy500) { const zu = (id, tm) => { const d = G().drivers.find(x => x.id === id); if (d && (tm || d.team)) M.push({ rd: i, f: d.histId || d.id, team: tm || d.team }); };
                for (const e of r.results) if (e.driver) zu(e.driver, e.team); for (const e of [...(r.dnq || []), ...(r.dnpq || [])]) zu(e && e.driver || e); }
            ctx.applyRaceResults(r); }
        ctx.processSeasonEndEvents(); ctx.startNewSeason(); }
    fs.writeFileSync(aus, JSON.stringify(werte(J, (G().verletzungen || []).filter(e => e.quelle !== 'real').map(e => ({ y: e.jahr, f: key[e.id] || e.id, name: e.name, ende: !!(e.karriereEnde || e.tod || e.todNach) }))))); process.exit(0);
}
(async () => {
    const RA = {}; for (const r of L('races')) if (!(r.circuitId === 'indianapolis' && r.year <= 1960)) RA[r.id] = r;
    const J = {}; for (const e of L('races-race-results')) { const r = RA[e.raceId]; if (r) (J[r.year] = J[r.year] || []).push({ rd: r.round, f: e.driverId, team: e.constructorId }); }
    const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z]/g, ''), by = {}; for (const d of L('drivers')) for (const n of [d.name, d.fullName, d.firstName + ' ' + d.lastName]) by[norm(n)] = d.id;
    const roh = require('./verletzungen-faelle.json').filter(c => /Verletzung|Krank|Covid|Corona/i.test(c[0])), endeSet = new Set(roh.filter(c => /ende/i.test(c[0])).map(c => c[1] + c[2]));
    const real = werte(J, roh.map(c => ({ y: c[2], f: by[norm(c[1].replace(/^JJ /, 'J.J. '))], name: c[1], ende: endeSet.has(c[1] + c[2]) })).filter(c => c.f));
    const ST = (pos[0] || '1960,1968,1976,1984,1992,2000,2008,2016').split(',').map(Number), SI = +pos[1] || 8, SA = +pos[2] || 8, sp = { out: [], ko: [] }; let fehler = 0;
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rueck-')), jobs = ST.flatMap(y => Array.from({ length: SI }, (_, i) => [y, path.join(tmp, `${y}-${i}.json`)]));
    await Promise.all(Array.from({ length: 10 }, async () => { for (let j; (j = jobs.shift());) await new Promise(ok => cp.execFile(process.execPath, [__filename, String(j[0]), String(SA), j[1], '--kind'], { env: process.env, maxBuffer: 1e9 }, (e, a, se) => { if (e) { if (!fehler++) console.error(String(se).slice(-600)); } else { const r = JSON.parse(fs.readFileSync(j[1], 'utf8')); sp.out.push(...r.out); sp.ko.push(...r.ko); } ok(); })); })); fs.rmSync(tmp, { recursive: true });
    const pz = (a, b) => (b ? (100 * a / b).toFixed(0) : '–').padStart(4) + ' %'; if (fehler) console.log(`⚠ ${fehler} Läufe abgebrochen`);
    console.log(`Genesene Stammfahrer · Spiel ${SI} × ${SA} Saisons je Start ${ST}`);
    console.log('                                    n │ zurück ins Team: in der Saison  bis Folgejahr │ gar nicht mehr gefahren │ Stamm im Folgejahr: selbes  anderes  keins');
    const ze = (n, F) => { const G = F.filter(x => x.folge); console.log(`${n.padEnd(33)} ${String(F.length).padStart(4)} │ ${pz(F.filter(x => x.saison).length, F.length)} ${pz(F.filter(x => x.team).length, F.length).padStart(27)}      │ ${pz(F.filter(x => !x.fuhr).length, F.length)}                 │ ${pz(G.filter(x => x.folge === 'selbes').length, G.length).padStart(25)} ${pz(G.filter(x => x.folge === 'anderes').length, G.length)} ${pz(G.filter(x => x.folge === 'keins').length, G.length)}`); };
    const lang = [['alle', () => 1], ['1 Rennen verpasst', x => x.n === 1], ['2–3 Rennen', x => x.n > 1 && x.n < 4], ['ab 4 Rennen', x => x.n > 3]], era = [['1950–89', x => x.y < 1990], ['ab 1990', x => x.y >= 1990]];
    for (const [n, f] of [...lang, ...era]) for (const [s, D] of [['real', real], ['Spiel', sp]]) ze(`${n}, ${s}`, D.out.filter(x => !x.ende).filter(f));
    // Zielwert: ALLE Verletzten samt Karriereende/Tod — unabhaengig davon, welche Karriereenden in der realen Liste markiert sind
    console.log('Alle Verletzten samt Karriereende:            n │ zurück im Team │ nur anderswo/später │ nie wieder (Fenster bis Folgejahr)');
    for (const [n, f] of [...lang, ...era]) for (const [s, D] of [['real', real], ['Spiel', sp]]) { const F = D.out.filter(f), t = F.filter(x => x.team).length, w = F.filter(x => !x.fuhr && !x.team).length; console.log(`  ${(n + ', ' + s).padEnd(40)} ${String(F.length).padStart(4)} │ ${pz(t, F.length)}         │ ${pz(F.length - t - w, F.length)}              │ ${pz(w, F.length)}`); }
    for (const [s, D] of [['real', real], ['Spiel', sp]]) { console.log(`Karriereende/Tod durch die Verletzung, ${s}: ${pz(D.out.filter(x => x.ende).length, D.out.length)} (n ${D.out.length})`);
        for (const [n, a, b] of [['1960–89', 1960, 1989], ['ab 1990', 1990, 2025]]) { const K = D.ko.filter(x => x.y >= a && x.y <= b && x.folge); console.log(`  Vergleich unverletzte Stammfahrer ${n}, ${s}: selbes ${pz(K.filter(x => x.folge === 'selbes').length, K.length)} · anderes ${pz(K.filter(x => x.folge === 'anderes').length, K.length)} · keins ${pz(K.filter(x => x.folge === 'keins').length, K.length)} (n ${K.length})`); } }
    if (argv.includes('--liste')) for (const x of real.out) console.log(`  ${x.y} ${x.name} (${x.T}): ${x.n} verpasst · ${x.ende ? 'Karriereende' : x.saison ? 'in der Saison zurück' : x.team ? 'im Folgejahr zurück' : x.fuhr ? 'anderes Team/später' : 'nicht mehr gefahren'} · Folgejahr ${x.folge}`);
})();
