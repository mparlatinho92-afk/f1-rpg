/**
 * teilzeit-aufstieg.js — was wird aus Teilzeitfahrern (Privatier/Ersatz) im Folgejahr? Real (F1DB) gegen frische Sims.
 *
 *   node tests/teilzeit-aufstieg.js --real
 *   node tests/teilzeit-aufstieg.js [start] [saisons] [laeufe]        Sim, Standard 1960 8 3
 *
 * Teilzeit = Starts < halber Kalender (nur Starts, ohne DNQ/DNS). „mit Punkten“ = Punkte > 0 in der Saison.
 * Folgejahr: Stamm (≥ halbe Saison) · Teilzeit (1 bis < halb, „Zeitarbeiter“) · weg (kein Start).
 * Ohne Indy 500. Frage (Nutzer 11.12.2026): steigt, wer als Privatier/Ersatz ueberzeugt, haeufiger auf?
 */
'use strict';
const path = require('path');
const zaehl = () => ({ n: 0, stamm: 0, teil: 0, weg: 0 });
const add = (z, folge, halb) => { z.n++; if (!folge) z.weg++; else if (folge >= halb) z.stamm++; else z.teil++; };
const fmt = z => z.n ? `n ${String(z.n).padStart(4)}: Stamm ${(100 * z.stamm / z.n).toFixed(0).padStart(3)} % · Teilzeit ${(100 * z.teil / z.n).toFixed(0).padStart(3)} % · weg ${(100 * z.weg / z.n).toFixed(0).padStart(3)} %` : 'n 0';

if (process.argv.includes('--real')) {
    const P = path.join(__dirname, '..', 'f1db-json-splitted') + path.sep;
    const R = require(P + 'f1db-races-race-results.json'), RA = require(P + 'f1db-races.json');
    const NS = new Set(['DNQ', 'DNPQ', 'DNS', 'DNP', 'EX']);
    const races = RA.filter(r => !(r.grandPrixId === 'indianapolis' && r.year <= 1960));
    const yr = {}; races.forEach(r => yr[r.id] = r.year);
    const kal = {}; races.forEach(r => kal[r.year] = (kal[r.year] || 0) + 1);
    const st = {}, pt = {};
    R.forEach(e => { const y = yr[e.raceId]; if (!y || NS.has(e.positionText)) return;
        (st[y] = st[y] || {})[e.driverId] = (st[y][e.driverId] || 0) + 1;
        (pt[y] = pt[y] || {})[e.driverId] = (pt[y][e.driverId] || 0) + (e.points || 0); });
    const dek = {};
    for (const y of Object.keys(st).map(Number)) {
        if (!st[y + 1]) continue;
        const k = Math.floor(y / 10) * 10; dek[k] = dek[k] || { mit: zaehl(), ohne: zaehl() };
        for (const [d, n] of Object.entries(st[y])) {
            if (n >= kal[y] / 2) continue;
            add((pt[y][d] || 0) > 0 ? dek[k].mit : dek[k].ohne, st[y + 1][d] || 0, kal[y + 1] / 2);
        }
    }
    // --von/--bis (13.12.2026): Fenster passend zum Sim-Lauf (Start 1979, 8 Saisons = 7 Uebergaenge → --von=1979 --bis=1985). Messfalle:
    // Sim-Laeufe gegen die Dekade verglichen — Start 1979 deckt 1979–85 ab, real dort mit Punkten ~55 %, nicht 36 % (80er).
    const _a = k => (process.argv.find(x => x.startsWith('--' + k + '=')) || '').split('=')[1];
    if (_a('von')) {
        const von = +_a('von'), bis = +(_a('bis') || von + 6), mit = zaehl(), ohne = zaehl();
        for (let y = von; y <= bis; y++) if (st[y] && st[y + 1]) for (const [d, n] of Object.entries(st[y])) {
            if (n >= kal[y] / 2) continue;
            add((pt[y][d] || 0) > 0 ? mit : ohne, st[y + 1][d] || 0, kal[y + 1] / 2);
        }
        const ki = z => z.n ? ` (±${(196 * Math.sqrt((z.stamm / z.n) * (1 - z.stamm / z.n) / z.n)).toFixed(0)} Stamm, 95 %)` : '';
        console.log(`${von}–${bis}  mit Punkten  ${fmt(mit)}${ki(mit)}`);
        console.log(`           ohne Punkte  ${fmt(ohne)}${ki(ohne)}`);
        return;
    }
    for (const [k, v] of Object.entries(dek)) console.log(`${k}er  mit Punkten  ${fmt(v.mit)}\n       ohne Punkte  ${fmt(v.ohne)}`);
} else {
    process.env.SIMCORE_FROM_INDEX = '1';
    const { getContext } = require('./sim-core');
    const START = parseInt(process.argv[2]) || 1960, SAISONS = parseInt(process.argv[3]) || 8, LAEUFE = parseInt(process.argv[4]) || 3;
    const c = getContext(), G = () => c.GAME_STATE;
    const mit = zaehl(), ohne = zaehl(), namen = [];
    for (let l = 0; l < LAEUFE; l++) {
        c.initFromYear(START);
        const saisons = [];
        for (let s = 0; s < SAISONS; s++) {
            c.simulateSeasonRaces();
            const kal = (G().races || []).filter(r => !c.istIndy500(r, G().currentYear)).length;
            const stand = {};
            for (const [id, x] of Object.entries(G().driverStandings || {})) {
                const d = [...G().drivers, ...(G().reservePool || [])].find(z => z.id === id);
                if (d && (d.isIndyOnly || c.isIndyOnlyDriver(d.histId || d.id))) continue;
                stand[id] = { r: x.races || 0, p: x.points || 0, name: d ? d.name : id };
            }
            saisons.push({ kal, stand });
            c.processSeasonEndEvents(); c.startNewSeason();
        }
        for (let s = 0; s < SAISONS - 1; s++) {
            const a = saisons[s], b = saisons[s + 1];
            for (const [id, x] of Object.entries(a.stand)) {
                if (!x.r || x.r >= a.kal / 2) continue;
                const folge = (b.stand[id] || {}).r || 0;
                add(x.p > 0 ? mit : ohne, folge, b.kal / 2);
                if (l === 0 && x.p > 0 && !folge) namen.push(`${START + s}: ${x.name} (${x.r} St., ${x.p} Pkt.)`);
            }
        }
    }
    console.log(`Sim Start ${START}, ${SAISONS} Saisons × ${LAEUFE}\n  mit Punkten  ${fmt(mit)}\n  ohne Punkte  ${fmt(ohne)}`);
    if (namen.length) console.log('  Lauf 1, mit Punkten und danach weg: ' + namen.slice(0, 12).join(' · '));
}
