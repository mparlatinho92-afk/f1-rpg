#!/usr/bin/env node
// ersatz-status.js — WER wird mitten in der Saison als Ersatz geholt? Spiel gegen F1DB (ohne Indy 500), 31.12.2026.
//   SIMCORE_FROM_INDEX=1 node tests/ersatz-status.js [Startjahre=1950,…,2010,2016] [Sims=4] [Saisons=10] [--faelle] [--verletzte] [--jung] [--real]
// Startet je Startjahr und Sim einen eigenen Prozess (höchstens 10 zugleich).
// Ersatz (beide Seiten dieselbe Funktion `auswerten`, Meldungen inkl. DNQ): ein Stammfahrer (≥ Hälfte der Teamrennen bis
//   dahin gemeldet) oder sein Ersatzmann fehlt beim Konstrukteur, im selben Rennen oder später meldet dort jemand, der diese Saison noch nicht da war.
// Status des Ersatzes vor dem Einsatz:
//   stamm   = Cockpit anderswo: ≥ Hälfte der Rennen bisher gemeldet und in einem der letzten zwei Rennen dabei
//   tausch  = wie stamm, aber der Ersetzte fährt danach beim alten Team des Ersatzes
//   teil    = diese Saison schon gefahren, aber kein laufendes Cockpit · vorjahr = letzte Meldung Vorjahr
//   frueher = letzte Meldung davor · neuling = nie gemeldet
// Stärke Fahrer: Rang nach Pace unter den Stammfahrern der Saison (oberstes Fünftel / bis Mitte / untere Hälfte); real PACE_RATINGS.
// Stärke Team: Drittel nach mittlerem rel. Startplatz der Saison.
// Zweite Tabelle nur Spiel: jeder Aufruf von acquireSeatDriver in der Saison nach Anlass und Quelle.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..'), argv = process.argv.slice(2), pos = argv.filter(a => !a.startsWith('--'));
const L = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'f1db-json-splitted', f), 'utf8'));
const STATUS = ['stamm', 'tausch', 'teil', 'vorjahr', 'frueher', 'neuling'], BAND = ['top', 'mitte', 'unten', '?'];

// M: Meldungen einer Saison [{ rd, f, team, rel }], pace(f), letzteMeldung: Map f → Jahr (vor dieser Saison)
function auswerten(y, M, pace, letzte, geb) {
    const rds = [...new Set(M.map(m => m.rd))].sort((a, b) => a - b), idx = new Map(rds.map((r, i) => [r, i]));
    const F = {}, T = {}, tr = {};
    for (const m of M) { const i = idx.get(m.rd); (F[m.f] = F[m.f] || []).push([i, m.team]); ((T[m.team] = T[m.team] || {})[i] = T[m.team][i] || new Set()).add(m.f);
        if (m.rel != null) { const t = tr[m.team] = tr[m.team] || { s: 0, n: 0 }; t.s += m.rel; t.n++; } }
    for (const a of Object.values(F)) a.sort((p, q) => p[0] - q[0]);
    const stammListe = Object.keys(F).filter(f => new Set(F[f].map(x => x[0])).size >= rds.length / 2 && pace(f) != null).map(pace).sort((a, b) => b - a);
    const band = f => { const p = pace(f); if (p == null || !stammListe.length) return '?'; const r = stammListe.filter(x => x > p).length / stammListe.length; return r < 0.2 ? 'top' : r < 0.5 ? 'mitte' : 'unten'; };
    const rang = Object.keys(tr).sort((a, b) => tr[a].s / tr[a].n - tr[b].s / tr[b].n), drittel = t => { const i = rang.indexOf(t); return i < 0 ? 3 : Math.min(3, 1 + Math.floor(3 * i / rang.length)); };
    const faelle = [];
    for (const [t, je] of Object.entries(T)) {
        const ks = Object.keys(je).map(Number).sort((a, b) => a - b), da = {}, ers = new Set(); let offen = [];
        ks.forEach((k, n) => {
            const P = je[k];
            if (n) { for (const f of je[ks[n - 1]]) if (!P.has(f) && (da[f] >= n / 2 || ers.has(f))) offen.push(f);
                offen = offen.filter(f => !P.has(f)); }
            if (n) for (const f of P) if (!da[f] && offen.length) {
                ers.add(f); const opfer = offen.pop(), vor = F[f].filter(x => x[0] < k), nv = new Set(vor.map(x => x[0])).size;
                let st, von = null;
                if (vor.length && nv >= k / 2 && vor[vor.length - 1][0] >= k - 2) { st = 'stamm'; von = vor[vor.length - 1][1];
                    const nach = F[opfer].find(x => x[0] >= k); if (nach && nach[1] === von) st = 'tausch'; }
                else st = vor.length ? 'teil' : letzte.has(f) ? (letzte.get(f) >= y - 1 ? 'vorjahr' : 'frueher') : 'neuling';
                const nachher = F[f].filter(x => x[0] >= k);
                faelle.push({ alter: geb(f) ? y - geb(f) : null, erf: (letzte.n.get(f) || 0) + vor.length, y, rd: k + 1, von: rds.length, f, opfer, team: t, st, band: band(f), d: drittel(t), dv: von ? drittel(von) : null, alt: von,
                    n: nachher.filter(x => x[1] === t).length, zurueck: !!von && nachher.length > 0 && nachher[nachher.length - 1][1] === von, opferZurueck: F[opfer].some(x => x[0] > k && x[1] === t) });
            }
            for (const f of P) da[f] = (da[f] || 0) + 1;
        });
    }
    return { y, faelle, cockpits: M.length / (rds.length || 1), wege: [] };
}

// letzte Meldung je Fahrer (Jahr) und Zahl der Meldungen (.n) fortschreiben
const neuLetzte = () => { const m = new Map(); m.n = new Map(); return m; };
const merken = (L, y, M) => { for (const m of M) { L.set(m.f, Math.max(L.get(m.f) || 0, y)); L.n.set(m.f, (L.n.get(m.f) || 0) + 1); } };

// VERLETZT UND ERSETZT: X fällt in Saison y aus. Team = meiste Meldungen im Jahr, Lücke = längste nach der ersten Meldung.
// Vertreter = in der Lücke am häufigsten beim Team, vorher in der Saison nicht. Überzeugt = Regel wie vertreterBewerten.
// fit = X meldet nach der Lücke wieder irgendwo (dieselbe oder nächste Saison); sonst ist ein Karriereende nicht auszuschließen.
function verletztFolge(y, X, M, M1) {
    const mein = M.filter(m => m.f === X); if (!mein.length || !M1) return null;
    const z = {}; for (const m of mein) z[m.team] = (z[m.team] || 0) + 1; const T = Object.keys(z).sort((a, b) => z[b] - z[a])[0];
    const rds = [...new Set(M.filter(m => m.team === T).map(m => m.rd))].sort((a, b) => a - b), da = new Set(mein.filter(m => m.team === T).map(m => m.rd));
    let best = null; for (let i = 1; i < rds.length; i++) if (!da.has(rds[i]) && da.has(rds[i - 1])) { let j = i; while (j < rds.length && !da.has(rds[j])) j++; if (!best || j - i > best.length) best = rds.slice(i, j); }
    if (!best) return null; const G = new Set(best), vorher = new Set(M.filter(m => m.team === T && m.rd < best[0]).map(m => m.f)), n = {};
    for (const m of M) if (m.team === T && G.has(m.rd) && !vorher.has(m.f)) n[m.f] = (n[m.f] || 0) + 1;
    const V = Object.keys(n).sort((a, b) => n[b] - n[a])[0]; if (!V) return null;
    let vp = 0, tm = 0, tp = 0, dw = 0; for (const e of M.filter(m => m.f === V && m.team === T && G.has(m.rd))) { vp += e.pts || 0; for (const k of M.filter(m => m.rd === e.rd && m.team === T && m.f !== V && m.f !== X)) { tm++; tp += k.pts || 0; if ((e.pos || 999) < (k.pos || 999)) dw++; } }
    const ueb = vp / n[V] >= (tm ? tp / tm : 0) && (vp > 0 || (tm > 0 && dw / tm >= 0.5));
    const n1 = new Set(M1.map(m => m.rd)).size, bei = f => { const a = M1.filter(m => m.f === f); if (!a.length) return 'weg'; return a.filter(m => m.team === T).length >= n1 / 2 ? 'Team' : a.length >= n1 / 2 ? 'anderswo' : 'Teilzeit'; };
    const zur = mein.some(m => m.rd > best[best.length - 1]);
    return { y, X, V, T, n: best.length, vn: n[V], ueb, zur, x1: bei(X), v1: bei(V), fit: zur || bei(X) !== 'weg' };
}

// ── F1DB ──
const races = L('f1db-races.json'), RA = {}; for (const r of races) if (!(r.circuitId === 'indianapolis' && r.year <= 1960)) RA[r.id] = r;
const grid = {}; for (const g of L('f1db-races-starting-grid-positions.json')) if (g.positionNumber) grid[g.raceId + '|' + g.driverId] = g.positionNumber;
const roh = L('f1db-races-race-results.json').filter(r => RA[r.raceId] && r.positionText !== 'DNP');
const nSt = {}; for (const r of roh) if (grid[r.raceId + '|' + r.driverId]) nSt[r.raceId] = (nSt[r.raceId] || 0) + 1;
const GEB = {}; for (const d of L('f1db-drivers.json')) GEB[d.id] = +String(d.dateOfBirth || '').slice(0, 4) || null;
const realM = {}; for (const r of roh) { const y = RA[r.raceId].year, g = grid[r.raceId + '|' + r.driverId]; (realM[y] = realM[y] || []).push({ rd: RA[r.raceId].round, f: r.driverId, team: r.constructorId, rel: g ? g / nSt[r.raceId] : 1, pts: r.points || 0, pos: r.positionNumber || null }); }
function realBis(jahr) { const m = neuLetzte(); for (const [y, M] of Object.entries(realM)) if (+y < jahr) merken(m, +y, M); return m; }

// ── Kindprozess: eine Sim ──
if (argv.includes('--kind')) {
    const y0 = +pos[0], S = +pos[1], aus = pos[2];
    const ctx = require('./sim-core').getContext(), G = () => ctx.GAME_STATE; ctx.initFromYear(y0);
    let wege = [], M = [], letzte; const o = ctx.acquireSeatDriver;
    ctx.acquireSeatDriver = function (tid, year, opts = {}) {
        const g = G(), saison = (g.currentRace || 0) > 0 || opts.leerAb != null, v = opts.replacedVictim && g.drivers.find(x => x.id === opts.replacedVictim.id);
        const spitze = !!ctx._istTopTeam(tid), vst = v ? v.status : null, vertrag = new Map(g.drivers.map(d => [d.id, d.contractEnd]));
        const r = o.apply(this, arguments);
        if (saison && r && r.driver) { const anlass = opts.allowPoach === false ? (opts.replacedVictim ? 'Bewegung/Leihe' : 'Nachrücker') : opts.dismissedFromTeamId ? 'Entlassung' : vst === 'injured' ? 'Verletzung' : vst === 'deceased' || !v ? 'Tod' : 'sonst';
            const rg = ctx._teamRangLetzteSaison(), n = Object.keys(rg).length || 1, dr = t => rg[t] == null ? 3 : 1 + Math.min(2, Math.floor(3 * rg[t] / n));
            wege.push({ not: opts.allowPoach !== false && !!opts.replacedVictim && !opts.dismissedFromTeamId, spitze, neu: !letzte.has(r.driver.histId || r.driver.id) && !M.some(m => m.id === r.driver.id), name: r.driver.name, anlass, quelle: r.source, d: dr(tid), dv: r.poachedFromTeamId ? dr(r.poachedFromTeamId) : null, id: r.driver.id, vertrag: r.source === 'poach' && vertrag.get(r.driver.id) > year }); }
        return r;
    };
    letzte = realBis(y0); const out = [], MJ = {}, geb = {}, vj = [];
    for (let y = y0; y < y0 + S; y++) {
        M = []; const pc = {}; wege = [];
        for (let i = 0; i < G().races.length; i++) {
            ctx.applyGuestMoves(i); ctx.simulateTraining(i); const q = ctx.simulateQualifying(i, false), r = ctx.simulateRace(i, false); if (!r) continue;
            if (!G().races[i].isIndy500) {
                const g = {}; ((q && q.results) || []).forEach((e, j) => { g[e.driver] = e.position || j + 1; }); const n = r.results.length;
                const zu = (id, tm, rel, e) => { const d = G().drivers.find(x => x.id === id), t = G().teams.find(x => x.id === (tm || (d && d.team))); if (!t) return;
                    const f = d ? (d.histId || d.id) : id; if (!(f in pc)) pc[f] = d ? (d.pace || d.currentPace) : null; if (d && !(f in geb)) geb[f] = GEB[d.histId] || +String(d.birthDate || d.birthYear || '').slice(0, 4) || null; M.push({ rd: i, f, team: t.histId || t.name, rel, id, pts: e ? e.points || 0 : 0, pos: e && !e.dnf ? e.position : null }); };
                for (const e of r.results) if (e.driver) zu(e.driver, e.team, g[e.driver] ? Math.min(1, g[e.driver] / n) : null, e);
                for (const id of [...(r.dnq || []), ...(r.dnpq || [])]) zu(id && id.driver || id, null, 1);
            }
            ctx.applyRaceResults(r);
        }
        const Z = auswerten(y, M, f => pc[f] ?? null, letzte, f => geb[f]); MJ[y] = M; const f2 = {}; for (const m of M) f2[m.id] = m.f;
        const nM = {}; for (const m of M) nM[m.f] = (nM[m.f] || 0) + 1; const nR = new Set(M.map(m => m.rd)).size;
        const st = Object.keys(pc).filter(f => nM[f] >= nR / 2 && pc[f] != null).map(f => pc[f]);
        const abg = new Set(wege.filter(w => w.quelle === 'poach').map(w => f2[w.id])); for (const x of Z.faelle) x.weg = abg.has(x.f) ? 'Abwerben' : 'Bewegung';
        Z.wege = wege.map(w => { const p = pc[f2[w.id]]; return { ...w, id: undefined, band: p == null ? '?' : (r => r < 0.2 ? 'top' : r < 0.5 ? 'mitte' : 'unten')(st.filter(x => x > p).length / st.length) }; });
        out.push(Z); merken(letzte, y, M);
        for (const v of G().verletzungen || []) if (v.jahr === y && f2[v.id] && v.quelle !== 'real') vj.push([y, f2[v.id], v]);
        ctx.processSeasonEndEvents(); ctx.startNewSeason();
    }
    // erst am Ende: Karriereende und Tod stehen dann fest
    for (const [y, X, v] of vj) { if (v.tod) continue; const f = verletztFolge(y, X, MJ[y], MJ[y + 1]); if (f) { f.ende = !!v.karriereEnde; const z = out.find(o => o.y === y); (z.verl = z.verl || []).push(f); } }
    fs.writeFileSync(aus, JSON.stringify(out)); process.exit(0);
}

// ── Ausgabe ──
const dek = y => Math.floor(y / 10) * 10, p1 = x => x.toFixed(1).padStart(6);
function zeilen(name, S) {
    const c = S.reduce((a, s) => a + s.cockpits, 0), F = S.flatMap(s => s.faelle), q = f => p1(100 * F.filter(f).length / (c || 1));
    return `${name.padEnd(12)}│${p1(100 * F.length / (c || 1))} │${STATUS.map(s => q(x => x.st === s)).join(' ')} │ ${BAND.slice(0, 3).map(b => q(x => x.st === 'stamm' && x.band === b)).join(' ')} │ ${[1, 2, 3].map(d => q(x => x.st === 'stamm' && x.d === d)).join(' ')} │ ${q(x => x.st === 'stamm' && x.dv > x.d)}`;
}
(async () => {
    const PR = vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'data', 'f1db.js'), 'utf8').match(/const PACE_RATINGS=\{.*?\};/s)[0] + ';PACE_RATINGS');
    const letzte = neuLetzte(), real = [];
    for (const y of Object.keys(realM).map(Number).sort((a, b) => a - b)) { real.push(auswerten(y, realM[y], f => PR[f] && PR[f][y] ? PR[f][y][0] : null, letzte, f => GEB[f])); merken(letzte, y, realM[y]); }
    { const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, ''), N = {}; for (const d of L('f1db-drivers.json')) for (const n of [d.name, d.fullName, d.firstName + ' ' + d.lastName]) if (n) N[norm(n)] = d.id;
      const F = require('./verletzungen-faelle.json'), ende = new Set(F.filter(f => /Karriereende/.test(f[0])).map(f => f[1] + f[2])), schon = new Set();
      for (const [typ, name, y] of F) { if (/Verbannung/.test(typ) || schon.has(name + y) || !realM[y]) continue; schon.add(name + y); const f = verletztFolge(y, N[norm(name)], realM[y], realM[y + 1]); if (f) { f.ende = ende.has(name + y); const z = real.find(o => o.y === y); (z.verl = z.verl || []).push(f); } } }
    const STARTS = (pos[0] || '1950,1960,1970,1980,1990,2000,2010,2016').split(',').map(Number), SIMS = +pos[1] || 4, SA = +pos[2] || 10;
    const spiel = []; let fehler = 0;
    if (!argv.includes('--real')) {
        const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ersatz-')), jobs = STARTS.flatMap(y => Array.from({ length: SIMS }, (_, i) => [y, path.join(tmp, `${y}-${i}.json`)]));
        const lauf = async () => { for (let j; (j = jobs.shift());) await new Promise(ok => cp.execFile(process.execPath, [__filename, String(j[0]), String(SA), j[1], '--kind'], { maxBuffer: 1e9 }, (e, so, se) => { if (e) { if (!fehler++) console.error(String(se).slice(-800)); } else spiel.push(...JSON.parse(fs.readFileSync(j[1], 'utf8')).map(s => ({ ...s, start: j[0] }))); ok(); })); };
        await Promise.all(Array.from({ length: Math.min(10, jobs.length) }, lauf)); fs.rmSync(tmp, { recursive: true });
    }
    console.log(`Ersatz mitten in der Saison je 100 Cockpit-Saisons · ${SIMS} Sims × ${SA} Saisons je Start${fehler ? ` · ⚠ ${fehler} Läufe abgebrochen` : ''}`);
    console.log(`            │ alle  │${STATUS.map(s => s.padStart(6)).join(' ')} │ stamm: oben  Mitte  unten │ zu Team 1.     2.     3. Drittel │ aufwärts`);
    for (const k of [1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020, 2030]) {
        const r = real.filter(s => dek(s.y) === k), g = spiel.filter(s => dek(s.y) === k);
        if (r.length) console.log(zeilen(k + ' real', r)); if (g.length) console.log(zeilen(`${k} Spiel`, g) + `  (${g.length} Saisons)`); }
    if (spiel.length) {
        console.log('\nSpiel: Aufrufe von acquireSeatDriver in der Saison, je Saison');
        const W = {}; let nS = {}; for (const s of spiel) { const k = dek(s.y); nS[k] = (nS[k] || 0) + 1; for (const w of s.wege) { const a = W[k] = W[k] || {}, z = a[w.anlass] = a[w.anlass] || { n: 0, poach: 0, vertrag: 0, top: 0, q: {} }; z.n++; z.q[w.quelle] = (z.q[w.quelle] || 0) + 1; if (w.quelle === 'poach') { z.poach++; if (w.vertrag) z.vertrag++; if (w.band === 'top') z.top++; } } }
        for (const k of Object.keys(W)) for (const [a, z] of Object.entries(W[k])) console.log(`${k} ${a.padEnd(15)} ${(z.n / nS[k]).toFixed(2)} · ${Object.entries(z.q).map(([q, n]) => `${q} ${(n / nS[k]).toFixed(2)}`).join(', ')}${z.poach ? ` · Abgeworbene: ${z.vertrag}/${z.poach} mit Vertrag übers Jahr hinaus, ${z.top} oberstes Fünftel` : ''}`);
    }
    // Stammfahrer von anderswo: Stärke des Fahrers × Drittel des neuen Teams, Fälle je 100 Saisons, ab 1970 zusammen
    console.log('\nErsatz mit Cockpit anderswo (stamm), 1970–2025, Fälle je 100 Saisons: Stärke × Drittel des neuen Teams (1. / 2. / 3.) · aus dem 3. Drittel');
    const ab70 = S => S.filter(s => s.y >= 1970 && s.y <= 2025), kreuz = (n, S, w) => { const F = S.flatMap(s => s.faelle).filter(x => x.st === 'stamm' && (!w || x.weg === w)), h = l => (100 * l.length / S.length).toFixed(1).padStart(5);
        console.log(`${n.padEnd(16)}` + ['top', 'mitte', 'unten'].map(b => { const l = F.filter(x => x.band === b); return `${b} ${h(l)} (${[1, 2, 3].map(d => h(l.filter(x => x.d === d))).join(' /')}) · ${h(l.filter(x => x.dv === 3))}`; }).join('  │ ') + `  │ ${F.length} Fälle in ${S.length} Saisons`); };
    kreuz('real', ab70(real)); if (ab70(spiel).length) { kreuz('Spiel', ab70(spiel)); kreuz(' Abwerben', ab70(spiel), 'Abwerben'); kreuz(' Bewegung', ab70(spiel), 'Bewegung'); }
    // ALTER des Ersatzes von außen (ohne laufendes Cockpit), je Zeitraum und Drittel des Teams
    console.log('\nErsatz ohne laufendes Cockpit: Alter und Erfahrung (Meldungen vor dem Einsatz) je Drittel des Teams');
    console.log('Zeitraum   Team          n │ Median   ≤24  25–28  29–32   ≥33 │ Neuling ≤25  Routinier ≥33 mit F1 │ nie F1');
    for (const [a, b] of [[1950, 1969], [1970, 1989], [1990, 2009], [2010, 2025]]) for (const d of [1, 2, 3]) for (const [n, S] of [['real', real], ['Spiel', spiel]]) {
        const F = S.filter(s => s.y >= a && s.y <= b).flatMap(s => s.faelle).filter(x => x.d === d && x.st !== 'stamm' && x.st !== 'tausch' && x.alter); if (!F.length) continue;
        const q = f => (100 * F.filter(f).length / F.length).toFixed(0).padStart(4) + ' %', al = F.map(x => x.alter).sort((x, y) => x - y);
        console.log(`${a}–${String(b).slice(2)}    ${d}. ${n.padEnd(5)} ${String(F.length).padStart(5)} │ ${String(al[al.length >> 1]).padStart(4)}  ${q(x => x.alter <= 24)} ${q(x => x.alter > 24 && x.alter <= 28)} ${q(x => x.alter > 28 && x.alter <= 32)} ${q(x => x.alter >= 33)} │ ${q(x => x.alter <= 25 && x.erf <= 3)}      ${q(x => x.alter >= 33 && x.erf > 0)}         │ ${q(x => x.erf === 0)}`); }
    if (spiel.length) { console.log('\nSpiel: Neulinge (nie F1) unter dem Ersatz nach Verletzung, Krankheit, Tod · nach Entlassung/Bewegung — Spitzenteam gegen andere');
        for (const [a, b] of [[1950, 1969], [1970, 1989], [1990, 2009], [2010, 2025], [2026, 2060]]) { const w = spiel.filter(s => s.y >= a && s.y <= b).flatMap(s => s.wege); if (!w.length) continue;
            const q = f => { const l = w.filter(f); return `${String(l.filter(x => x.neu).length).padStart(4)}/${String(l.length).padEnd(4)} ${(100 * l.filter(x => x.neu).length / (l.length || 1)).toFixed(0).padStart(3)} %`; };
            console.log(`${a}–${String(b).slice(2)}  Not: Spitze ${q(x => x.not && x.spitze)} · andere ${q(x => x.not && !x.spitze)}  │ sonst: Spitze ${q(x => !x.not && x.spitze)} · andere ${q(x => !x.not && !x.spitze)}`); }
        if (argv.includes('--not')) console.log('  ' + spiel.flatMap(s => s.wege.filter(x => x.not && x.spitze && x.neu).map(x => s.y + ' ' + x.name)).join(' · ')); }
    // VERLETZT UND ERSETZT
    console.log('\nVerletzte/Kranke ohne Karriereende, danach nachweislich wieder gefahren; Folgejahr beim Team (≥ halbe Saison)');
    console.log('                         n │ in der Saison zurück │ nur Verletzter  beide  nur Vertreter (verdrängt)  keiner │ nicht wieder gefahren (nicht gezählt)');
    for (const [a, b] of [[1950, 2025], [1950, 1979], [1980, 2025]]) for (const [n, S] of [['real', real], ['Spiel', spiel]]) for (const lang of [0, 4]) for (const u of [true, false]) {
        const A = S.filter(s => s.y >= a && s.y <= b).flatMap(s => s.verl || []).filter(x => !x.ende && x.ueb === u && x.n >= lang), F = A.filter(x => x.fit), q = f => (100 * F.filter(f).length / (F.length || 1)).toFixed(0).padStart(4) + ' %', X = x => x.x1 === 'Team', V = x => x.v1 === 'Team';
        console.log(`${a}–${String(b).slice(2)} ${n.padEnd(5)} ${lang ? '≥4 R.' : 'alle '} ${u ? 'überz.' : 'nicht '} ${String(F.length).padStart(4)} │ ${q(x => x.zur)}               │ ${q(x => X(x) && !V(x))}         ${q(x => X(x) && V(x))}  ${q(x => !X(x) && V(x))}                      ${q(x => !X(x) && !V(x))} │ ${A.length - F.length}`); }
    console.log('\nWas wird aus dem Vertreter im Folgejahr? (≥ halbe Saison)     n │ selbes Team  anderswo  Teilzeit  weg');
    for (const [titel, g] of [['Verletzter wieder gefahren', x => !x.ende && x.fit], ['Karriereende oder nicht wieder gefahren', x => x.ende || !x.fit]]) for (const u of [true, false]) for (const [n, S] of [['real', real], ['Spiel', spiel]]) {
        const F = S.flatMap(s => s.verl || []).filter(x => g(x) && x.ueb === u); if (F.length) console.log(`${titel.padEnd(41)} ${u ? 'überzeugt' : 'nicht    '} ${n.padEnd(5)} ${String(F.length).padStart(4)} │ ` + ['Team', 'anderswo', 'Teilzeit', 'weg'].map(k => (100 * F.filter(x => x.v1 === k).length / F.length).toFixed(0).padStart(6) + ' %').join('  ')); }
    if (argv.includes('--jung')) { const E = L('f1db-seasons-entrants-drivers.json').filter(e => e.testDriver), T = new Set(E.map(e => e.driverId + '|' + e.constructorId + '|' + e.year)); let n = 0, t = 0;
        for (const x of real.flatMap(s => s.faelle).filter(x => x.st !== 'stamm' && x.st !== 'tausch')) { const test = T.has(x.f + '|' + x.team + '|' + x.y) || T.has(x.f + '|' + x.team + '|' + (x.y - 1)); if (x.y >= 2003) { n++; if (test) t++; }
            if (x.y >= 1970 && x.d === 1 || x.y >= 2003) console.log(`  ${x.y} R${x.rd} ${x.team} (${x.d}): ${x.f}, ${x.alter} J., ${x.erf} Meldungen, für ${x.opfer}${test ? ' · Testfahrer des Teams (F1DB)' : ''}`); }
        console.log(`Ersatz von außen ab 2003: ${n}, davon Testfahrer desselben Teams laut F1DB ${t}`); }
    if (argv.includes('--verletzte')) for (const x of real.flatMap(s => s.verl || [])) console.log(`  ${x.y} ${x.T}: ${x.X} fehlt ${x.n} R. → ${x.V} (${x.vn} R.${x.ueb ? ', überzeugt' : ''}) · ${x.zur ? 'in der Saison zurück' : x.fit ? 'zurück im Folgejahr' : 'nicht wieder gefahren'} · Folgejahr: Verletzter ${x.x1}, Vertreter ${x.v1}`);
    if (argv.includes('--faelle')) for (const [n, S] of [['real', real], ['Spiel', spiel]]) { console.log(`\nFälle ${n} (Stammfahrer von anderswo)`);
        for (const x of S.flatMap(s => s.faelle).filter(x => x.st === 'stamm' && (n === 'real' ? x.y >= 1970 : x.band === 'top'))) console.log(`  ${x.y} R${x.rd}/${x.von} ${x.f} [${x.band}] ${x.alt} (${x.dv}) → ${x.team} (${x.d}) für ${x.opfer}, ${x.n} Rennen${x.zurueck ? ', danach zurück' : ''}${x.weg ? ' [' + x.weg + ']' : ''}`); }
})();
