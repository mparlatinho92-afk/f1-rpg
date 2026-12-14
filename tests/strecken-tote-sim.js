/**
 * strecken-tote-sim.js — Tod-Faktor je Strecke im Spiel (_streckenTod) gegen STRECKEN_TOD (real).
 *
 *   node tests/strecken-tote-sim.js [start[,start…]] [saisons] [laeufe] [--realismus=300] [--out=datei]
 *   Standard 1950,1960,1970,1980,1990 6 2 (≈ 10 s); fuer die Wuerfel-Gegenprobe 6 40 (≈ 4 min)
 *
 * Tote sind selten: gewertet werden ERWARTETE Tote je Rennen aus den tatsaechlich gefallenen Unfaellen, gepaart auf
 * denselben Rennen mit und ohne Faktor (kein zweiter Lauf noetig). Gegenprobe, dass die Wuerfel den Faktor wirklich
 * benutzen: gewuerfelte Tote (seasonDeaths, Rennen/Training/Quali) nach Streckengruppe gegen beide Erwartungen.
 * --realismus hebt deathRealism nur fuer mehr gewuerfelte Faelle an; ausgegeben wird auf 100 umgerechnet.
 */
'use strict';
process.env.SIMCORE_FROM_INDEX = '1';
const fs = require('fs'), path = require('path');
const { getContext } = require('./sim-core');
const opt = (n, d) => { const a = process.argv.find(x => x.startsWith(`--${n}=`)); return a ? a.split('=')[1] : d; };
const args = process.argv.slice(2).filter(a => !a.startsWith('--'));
const STARTS = (args[0] || '1950,1960,1970,1980,1990').split(',').map(Number).filter(Boolean);
const SAISONS = parseInt(args[1]) || 6, LAEUFE = parseInt(args[2]) || 2;
const REAL = Number(opt('realismus', 300)), K = REAL / 100, OUT = opt('out', '');
const c = getContext(), G = () => c.GAME_STATE;
// const-Deklarationen liegen nicht am Kontext — Tabellen aus index.html lesen
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const tab = n => eval('(' + html.match(new RegExp(`const ${n} = (\\{[^}]*\\});`))[1] + ')');
const ST = tab('STRECKEN_TOD'), LET = tab('ERA_ACCIDENT_LETHALITY'), RATE = tab('ERA_DEATH_RATES');
const SPAET = Number(html.match(/const SPAETTOD_ANTEIL = ([\d.]+)/)[1]);
const zeilen = [], aus = t => { console.log(t); zeilen.push(t); if (OUT) fs.writeFileSync(OUT, zeilen.join('\n') + '\n'); };
const strecke = {}, dek = {}, grp = {};
for (const START of STARTS) for (let l = 0; l < LAEUFE; l++) {
    c.initFromYear(START);
    for (let s = 0; s < SAISONS; s++) {
        G().deathRealism = REAL;
        c.simulateSeasonRaces();
        const y = G().currentYear, let_ = c.getEraValue(LET, y) || 0, rate = c.getEraValue(RATE, y) || 0;
        const rs = (G().results || []).map(r => {
            const race = (G().races || [])[r.raceIndex];
            if (!race || !race.circuitId || c.istIndy500(race, y)) return null;
            const u = (r.results || []).filter(e => e.dnf && e.dnfType === 'accident').length;
            const T = c._streckenTod(race, y), U = c._streckenUnfall(race, y);
            const td = (G().seasonDeaths || []).filter(d => d.race === r.raceIndex);
            const toteR = td.filter(d => d.fatalSession === 'race').length, toteW = td.filter(d => ['training', 'qualifying'].includes(d.fatalSession)).length;
            const id = String(race.circuitId).toLowerCase(), cid = y < 1980 && ST[id + '-alt'] ? id + '-alt' : id;
            return { cid, T, ohne: u * let_ + rate * 0.25,
                mit: u * let_ * T / U + rate * 0.25 * T, toteR, toteW,
                rO: K * u * let_ * (1 - SPAET), rM: K * u * let_ * (1 - SPAET) * T / U, wO: K * rate * 0.25, wM: K * rate * 0.25 * T };
        }).filter(Boolean);
        const mM = rs.reduce((a, x) => a + x.mit, 0) / (rs.length || 1), mO = rs.reduce((a, x) => a + x.ohne, 0) / (rs.length || 1);
        const d = dek[Math.floor(y / 10) * 10] = dek[Math.floor(y / 10) * 10] || { mit: 0, ohne: 0, n: 0, r: 0 };
        d.n++; d.r += rs.length;
        for (const x of rs) {
            d.mit += x.mit; d.ohne += x.ohne;
            const g = strecke[x.cid] = strecke[x.cid] || { mit: 0, ohne: 0, eM: 0, eO: 0, n: 0 };
            g.mit += x.mit; g.ohne += x.ohne; g.eM += mM; g.eO += mO; g.n++;
            const k = x.T < 0.85 ? 'niedrig (< 0,85)' : x.T > 1.15 ? 'hoch (> 1,15)' : 'mittel';
            const q = grp[k] = grp[k] || { toteR: 0, toteW: 0, rO: 0, rM: 0, wO: 0, wM: 0, n: 0 };
            for (const f of ['toteR', 'toteW', 'rO', 'rM', 'wO', 'wM']) q[f] += x[f];
            q.n++;
        }
        c.processSeasonEndEvents(); c.startNewSeason();
    }
    aus(`Start ${START} Lauf ${l + 1} fertig`);
}
const kor = (a, b) => { const n = a.length, ma = a.reduce((s, x) => s + x, 0) / n, mb = b.reduce((s, x) => s + x, 0) / n;
    let sab = 0, saa = 0, sbb = 0; for (let i = 0; i < n; i++) { sab += (a[i] - ma) * (b[i] - mb); saa += (a[i] - ma) ** 2; sbb += (b[i] - mb) ** 2; }
    return sab / Math.sqrt(saa * sbb); };
aus('\nErwartete Tote je Saison (Realismus 100, ohne Indy 500), ohne → mit Faktor:');
for (const [k, d] of Object.entries(dek)) aus(`  ${k}er ${(d.ohne / d.n).toFixed(3)} → ${(d.mit / d.n).toFixed(3)}  (${d.n} Saisons, ${d.r} Rennen)`);
const L = Object.entries(strecke).filter(([, g]) => g.n >= 8 && g.eM > 0).map(([k, g]) => ({ k, n: g.n, real: ST[k] || 1, mit: g.mit / g.eM, ohne: g.ohne / g.eO })).sort((a, b) => b.real - a.real);
aus(`\nStrecken mit ≥ 8 Rennen: ${L.length} · Korrelation mit real: ohne Faktor r = ${kor(L.map(x => x.ohne), L.map(x => x.real)).toFixed(2)}, mit r = ${kor(L.map(x => x.mit), L.map(x => x.real)).toFixed(2)}`);
for (const x of L) aus(`  ${x.k.padEnd(20)} real ${x.real.toFixed(2)} · ohne ${x.ohne.toFixed(2)} · mit ${x.mit.toFixed(2)} (${x.n} Rennen)`);
aus(`\nGewuerfelte Tote bei Realismus ${REAL} nach Faktor der Strecke (Erwartung ohne / mit):`);
for (const [k, q] of Object.entries(grp)) aus(`  ${k.padEnd(18)} Rennen ${q.toteR} · ${q.rO.toFixed(1)} / ${q.rM.toFixed(1)}   Training+Quali ${q.toteW} · ${q.wO.toFixed(1)} / ${q.wM.toFixed(1)} (${q.n} Rennen)`);
