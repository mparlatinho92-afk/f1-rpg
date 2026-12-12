/**
 * vertreter-sim.js — Vertreter behalten im Spiel (v0.9.21.90) gegen real (tests/vertreter-real.js --folge).
 *
 *   node tests/vertreter-sim.js [start[,start…]] [saisons] [laeufe] [--out=datei]          Standard 1983 8 3
 *   node tests/vertreter-sim.js 1963,1973,1983,1993,2003,2013 8 5 --out=tests/output/vertreter-lang.txt
 *   … --ohneBonus      Gegenprobe ohne VERTRETER_BONUS
 *
 * Je Saison nach processSeasonEndEvents: alle Vertreter der Saison (Verletzung/Krankheit aus GAME_STATE.verletzungen,
 * Tod aus seasonDeaths) mit dem Urteil von vertreterBewerten (ueberzeugt). Folgejahr: Stamm = mindestens halbe Saison
 * gemeldet (Ergebnis, DNQ, DNPQ, DNS), selbes Team = mindestens eine Meldung fuer das Vertretungsteam, weg = keine Meldung.
 * Real (F1DB 1950–2024, BEFUNDE „Vertreter behalten: real“): ueberzeugt Stamm 49 % · selbes Team 22 % · weg 28 % —
 * nicht ueberzeugt 29 % · 11 % · 43 %.
 */
'use strict';
process.env.SIMCORE_FROM_INDEX = '1';
// --ohneBonus: Gegenprobe ohne VERTRETER_BONUS (Patch im Quelltext, kein set noetig)
if (process.argv.includes('--ohneBonus')) process.env.SIMCORE_PATCH = 'eigen: 1.4, fremd: 1.1, bleibt: 0.3~>eigen: 1, fremd: 1, bleibt: 0';
const fs = require('fs');
const { getContext } = require('./sim-core');
const args = process.argv.slice(2).filter(a => !a.startsWith('--'));
const OUT = (process.argv.find(a => a.startsWith('--out=')) || '').slice(6);
const STARTS = (args[0] || '1983').split(',').map(Number).filter(Boolean);
const SAISONS = parseInt(args[1]) || 8, LAEUFE = parseInt(args[2]) || 3;
const c = getContext(), G = () => c.GAME_STATE;
const zeilen = [];
const aus = t => { console.log(t); zeilen.push(t); };
const _id = x => typeof x === 'string' ? x : x && (x.driver || x.id);
const gesamt = { u: [0, 0, 0, 0], n: [0, 0, 0, 0] };
const pz = (a, b) => b ? `${(100 * a / b).toFixed(0).padStart(3)} %` : '   –';
const zeile = (k, g) => `${k}  überzeugt ${String(g.u[0]).padStart(3)} · Stamm ${pz(g.u[1], g.u[0])} · selbes Team ${pz(g.u[2], g.u[0])} · weg ${pz(g.u[3], g.u[0])}`
    + `   |   nicht ${String(g.n[0]).padStart(3)} · ${pz(g.n[1], g.n[0])} · ${pz(g.n[2], g.n[0])} · ${pz(g.n[3], g.n[0])}`;

for (const START of STARTS) {
    const je = { u: [0, 0, 0, 0], n: [0, 0, 0, 0] };
    for (let l = 0; l < LAEUFE; l++) {
        c.initFromYear(START);
        let offen = [];   // Vertreter der Vorsaison, warten auf das Folgejahr
        for (let s = 0; s <= SAISONS; s++) {
            c.simulateSeasonRaces();
            // Folgejahr der Vorsaison-Vertreter auswerten
            const res = G().results || [], n = res.length || 1, meld = {};
            for (const r of res) {
                for (const e of r.results || []) (meld[e.driver] = meld[e.driver] || { n: 0, t: new Set() }).n++, meld[e.driver].t.add(e.team);
                for (const x of [...(r.dnq || []), ...(r.dnpq || []), ...(r.dns || [])]) { const id = _id(x); if (id) (meld[id] = meld[id] || { n: 0, t: new Set() }).n++; }
            }
            for (const v of offen) {
                const m = meld[v.id], stamm = !!m && m.n >= n / 2, gleich = stamm && m.t.has(v.team), weg = !m;
                for (const g of [je, gesamt]) { const b = v.ueb ? g.u : g.n; b[0]++; if (stamm) b[1]++; if (gleich) b[2]++; if (weg) b[3]++; }
            }
            if (s === SAISONS) break;
            const y = G().currentYear;
            c.processSeasonEndEvents();
            const neu = new Map();
            for (const e of G().verletzungen || []) for (const vl of e.vertreterListe || [])
                if (vl.jahr === y && !neu.has(vl.id)) neu.set(vl.id, { id: vl.id, team: e.team, ueb: !!vl.ueberzeugt });
            for (const t of G().seasonDeaths || [])
                if (t.replacementId && !neu.has(t.replacementId)) neu.set(t.replacementId, { id: t.replacementId, team: t.replacementTeam, ueb: !!t.ueberzeugt });
            offen = [...neu.values()];
            c.startNewSeason();
        }
    }
    aus(zeile(`Start ${START}, ${SAISONS} Saisons × ${LAEUFE}:`, je));
    if (OUT) fs.writeFileSync(OUT, zeilen.join('\n') + '\n');
}
if (STARTS.length > 1) aus(zeile('gesamt:', gesamt));
aus('real 1950–2024: überzeugt Stamm 49 % · selbes Team 22 % · weg 28 %   |   nicht 29 % · 11 % · 43 %');
if (OUT) fs.writeFileSync(OUT, zeilen.join('\n') + '\n');
