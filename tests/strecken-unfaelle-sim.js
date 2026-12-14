/**
 * strecken-unfaelle-sim.js — Unfall-Faktor je Strecke im Spiel (v0.9.21.94) gegen STRECKEN_UNFALL (real).
 *
 *   node tests/strecken-unfaelle-sim.js [start[,start…]] [saisons] [laeufe] [--ohne] [--out=datei]   Standard 1975,1985,1995,2005,2015 6 2
 *   --ohne   Gegenprobe ohne Strecken-Faktor
 *
 * Trockene Rennen (isRain false): Unfall-Ausfaelle (dnfType accident) je Starter gegen das Mittel der Saison → Faktor je
 * Strecke, gepoolt ueber alle Laeufe; Korrelation mit STRECKEN_UNFALL (Strecken mit ≥ 100 Startern im Spiel) und
 * Unfaelle je Saison insgesamt (muss mit und ohne gleich bleiben, Normierung auf den Kalender).
 */
'use strict';
process.env.SIMCORE_FROM_INDEX = '1';
if (process.argv.includes('--ohne')) process.env.SIMCORE_PATCH = 'startFaktor * streckenFaktor;~>startFaktor;';
const fs = require('fs');
const { getContext } = require('./sim-core');
const args = process.argv.slice(2).filter(a => !a.startsWith('--'));
const OUT = (process.argv.find(a => a.startsWith('--out=')) || '').slice(6);
const STARTS = (args[0] || '1975,1985,1995,2005,2015').split(',').map(Number).filter(Boolean);
const SAISONS = parseInt(args[1]) || 6, LAEUFE = parseInt(args[2]) || 2;
const c = getContext(), G = () => c.GAME_STATE;
// const-Deklarationen liegen nicht am Kontext — Tabelle aus index.html lesen
const SU = JSON.parse(fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8').match(/const STRECKEN_UNFALL = (\{[^}]*\});/)[1]);
const schluessel = (c, y) => { const id = String(c || '').toLowerCase(); return !id ? null : y < 1980 && SU[id + '-alt'] ? id + '-alt' : id; };
const zeilen = [], aus = t => { console.log(t); zeilen.push(t); };
const strecke = {};   // circuitId -> {u, e, n}
let unfSumme = 0, saisonen = 0;
for (const START of STARTS) for (let l = 0; l < LAEUFE; l++) {
    c.initFromYear(START);
    for (let s = 0; s < SAISONS; s++) {
        c.simulateSeasonRaces();
        const rs = (G().results || []).map(r => {
            const race = (G().races || [])[r.raceIndex] || {};
            const st = (r.results || []).length, u = (r.results || []).filter(e => e.dnf && e.dnfType === 'accident').length;
            return { cid: schluessel(race.circuitId, G().currentYear), nass: !!r.isRain, st, u, indy: c.istIndy500(race) };
        }).filter(x => x.cid && !x.indy && x.st);
        rs.forEach(x => unfSumme += x.u); saisonen++;
        const tr = rs.filter(x => !x.nass), U = tr.reduce((a, x) => a + x.u, 0), N = tr.reduce((a, x) => a + x.st, 0);
        if (N) for (const x of tr) { const g = strecke[x.cid] = strecke[x.cid] || { u: 0, e: 0, n: 0 }; g.u += x.u; g.e += x.st * U / N; g.n += x.st; }
        c.processSeasonEndEvents(); c.startNewSeason();
    }
    aus(`Start ${START} Lauf ${l + 1} fertig`);
    if (OUT) fs.writeFileSync(OUT, zeilen.join('\n') + '\n');
}
const L = Object.entries(strecke).filter(([, g]) => g.n >= 100 && g.e > 0)
    .map(([k, g]) => ({ k, spiel: g.u / g.e, real: SU[k] || 1, n: g.n })).sort((a, b) => b.real - a.real);
const kor = (a, b) => { const n = a.length, ma = a.reduce((s, x) => s + x, 0) / n, mb = b.reduce((s, x) => s + x, 0) / n;
    let sab = 0, saa = 0, sbb = 0; for (let i = 0; i < n; i++) { sab += (a[i] - ma) * (b[i] - mb); saa += (a[i] - ma) ** 2; sbb += (b[i] - mb) ** 2; }
    return sab / Math.sqrt(saa * sbb); };
aus(`Unfaelle je Saison: ${(unfSumme / saisonen).toFixed(1)} (${saisonen} Saisons)`);
aus(`Strecken mit ≥ 100 Startern: ${L.length}, Korrelation Spiel/real r = ${kor(L.map(x => x.spiel), L.map(x => x.real)).toFixed(2)}`);
for (const x of [...L.slice(0, 6), ...L.slice(-6)]) aus(`  ${x.k.padEnd(20)} real ${x.real.toFixed(2)} · Spiel ${x.spiel.toFixed(2)} (${x.n} Starter)`);
if (OUT) fs.writeFileSync(OUT, zeilen.join('\n') + '\n');
