/**
 * top-sperre.js — wie oft wird bei Echt-Anteil 100 % erfunden, obwohl echte Pool-Fahrer da waren,
 * die NUR an der Top-Team-Regel scheitern (Pool nur mit F1-Starts)? Das ist die Zahl der Faelle,
 * in denen „Moeglichkeit 1" (kuenftiger echter Fahrer statt Erfindung) die Regel brechen wuerde.
 *
 *   node tests/top-sperre.js [saisons] [laeufe]        Standard 3 Saisons, 1 Lauf je Startjahr
 *   set TS_JAHRE=1950,1980&& node tests/top-sperre.js 5 2
 *
 * Ab v0.9.21.77 greift dort die Lockerung (echter Rookie statt Erfindung): Spalte „gelockert“ (GAME_STATE.topLockerungen).
 * Quelle: GAME_STATE.erfundeneFahrer (v0.9.21.76) — nur erfundene Fahrer, die in einem F1DB-Jahr
 * gestartet sind. Ein Eintrag je Fahrer; echt.topSperre = gesperrte echte Pool-Fahrer bei der Vergabe.
 */
'use strict';
process.env.SIMCORE_FROM_INDEX = '1';
const { getContext } = require('./sim-core');
const SAISONS = parseInt(process.argv[2]) || 3;
const LAEUFE = parseInt(process.argv[3]) || 1;
const JAHRE = process.env.TS_JAHRE ? process.env.TS_JAHRE.split(',').map(Number) : [1950, 1960, 1970, 1980, 1990, 2000, 2010];
const c = getContext();

for (const start of JAHRE) {
    let erf = 0, sperre = 0, ohneEcht = 0, starts = 0, sperreStarts = 0, locker = 0;
    const gruende = {};
    for (let l = 0; l < LAEUFE; l++) {
        c.initFromYear(start);
        for (let s = 0; s < SAISONS; s++) { c.simulateSeasonRaces(); c.processSeasonEndEvents(); c.startNewSeason(); }
        locker += (c.GAME_STATE.topLockerungen || []).length;   // ab v0.9.21.77: Regel gelockert statt erfunden
        for (const e of (c.GAME_STATE.erfundeneFahrer || [])) {
            erf++; starts += e.starts;
            gruende[e.grund] = (gruende[e.grund] || 0) + 1;
            const x = e.echt && typeof e.echt === 'object' ? e.echt : null;
            if (x && x.frei === 0 && x.topSperre > 0) { sperre++; sperreStarts += e.starts; }
            else if (x && x.frei === 0) ohneEcht++;
        }
    }
    console.log(`${start}–${start + SAISONS - 1} (${LAEUFE}×): ${erf} erfundene Starter, ${starts} Starts · `
        + `Top-Sperre ${sperre} (${sperreStarts} Starts) · gar kein echter ${ohneEcht} · gelockert ${locker} · Gruende ${JSON.stringify(gruende)}`);
}
