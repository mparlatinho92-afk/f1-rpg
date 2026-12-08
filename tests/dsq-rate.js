/**
 * dsq-rate.js — Disqualifikationen je Rennen und Jahrzehnt gegen F1DB (ERA_DSQ_RATE).
 *
 *   node tests/dsq-rate.js [rennenJeJahr]      Standard 60
 *
 * Je Jahrzehnt ein Stichjahr, je Rennen startLiveRace (gleicher Pfad wie Sofort-Rennen).
 * Hat das geplante Ergebnis eine DSQ, laeuft der Ticker durch und muss sie am Ende
 * als gestrichen zeigen (Reihenfolge der Gewerteten identisch zum Plan).
 * Soll: F1DB ohne Indy 500 und ohne Tyrrell 1984 (BEFUNDE.md, DSQ).
 */
'use strict';
process.env.SIMCORE_FROM_INDEX = '1';
const { getContext } = require('./sim-core');
const N = parseInt(process.argv[2]) || 60;
const JAHRE = process.env.DSQ_JAHRE ? process.env.DSQ_JAHRE.split(',').map(Number) : [1955, 1965, 1975, 1985, 1995, 2005, 2015, 2022];
const ctx = getContext();
// Spiegel von ERA_DSQ_RATE (const im Seitenskript, im Kontext nicht sichtbar)
const SOLL = { 1950: 0.068, 1960: 0.091, 1970: 0.188, 1980: 0.192, 1990: 0.136, 2000: 0.126, 2010: 0.045, 2020: 0.071 };

for (const jahr of JAHRE) {
    let rennen = 0, dsq = 0, doppel = 0, sieger = 0, tickerOk = 0, tickerFehl = 0;
    while (rennen < N) {
        ctx.initFromYear(jahr);
        const anzahl = ctx.GAME_STATE.races.length;
        for (let i = 0; i < anzahl && rennen < N; i++) {
            ctx.window.startLiveRace(i, false);
            const L = ctx.window.__liveState;
            const g = L().plannedResult;
            if (!g || !g.results) continue;
            rennen++;
            const d = g.results.filter(r => r.dsq);
            dsq += d.length;
            if (d.length >= 2 && d.some((r, k) => d.some((s, m) => m !== k && s.team === r.team))) doppel++;
            if (d.some(r => r.dsqFahrPos === 1)) sieger++;
            if (d.length) {
                ctx.window.startRaceSimulation();
                let s = 0;
                while (!L().finished && s++ < 800) ctx.simulateLap();
                const tick = L().positions.filter(p => !p.dnf).map(p => p.driver).join();
                const plan = g.results.filter(r => !r.dnf).sort((a, b) => a.position - b.position).map(r => r.driver).join();
                const raus = d.every(r => L().positions.find(p => p.driver === r.driver)?.dnf);
                (tick === plan && raus) ? tickerOk++ : tickerFehl++;
            }
            ctx.window.__liveState().active = false;
        }
    }
    const soll = ctx.getEraValue ? ctx.getEraValue(SOLL, jahr) : NaN;
    console.log(`${jahr}: ${rennen} Rennen, DSQ ${dsq} = ${(dsq / rennen).toFixed(3)}/Rennen (Soll ${soll})`
        + ` · Team-Doppel ${doppel} · Sieger gestrichen ${sieger} · Ticker ok ${tickerOk}/${tickerOk + tickerFehl}`);
}
