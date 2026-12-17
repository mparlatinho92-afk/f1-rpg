// wechsel-waechter.js — Vertraege, Gastauftritte, Transfer-Chronik, Team-Steckbrief (17.12.2026)
//
//   node tests/wechsel-waechter.js [Startjahre=1970,1990,2018] [Saisons=6] [Laeufe=3] [--datei=andere.html]
//
// 1. Vertrag: wer im Wintermarkt verlaengert hat, faehrt im neuen Jahr beim selben Team (Besitzer-Fahrer ausgenommen; Grenze 1 %).
//    Wer sein Cockpit trotz Vertrag verliert (anderes Team oder Pool), steht in der Chronik (Toleranz 1 Fall).
//    Dazu die Quote aller laufenden Vertraege, die der Saisonstart trotzdem bricht (Anzeige, Grenze 8 %).
// 2. Ab 1980 kein Gastauftritt ohne Anlass: jeder Eintrag 'gast' nennt einen Verletzten, niemand setzt fuer einen Gast aus.
//    LEIHE_CHANCE steht im Test auf 1, sonst kaeme in wenigen Saisons kein Fall vor.
// 3. Leihe: der Geliehene faehrt genau die angekuendigten Rennen und ist danach wieder bei seinem Team.
// 4. Archiv enthaelt die Wechsel waehrend der Saison; Chronik und Steckbrief rendern sie ohne Fehler.
'use strict';
const path = require('path'), { chromium } = require('playwright');
const arg = process.argv.slice(2).filter(a => !a.startsWith('--'));
const datei = (process.argv.find(a => a.startsWith('--datei=')) || '--datei=index.html').slice(8);
const jahre = (arg[0] || '1970,1990,2018').split(',').map(Number), N = +(arg[1] || 6), K = +(arg[2] || 3);
(async () => {
    const b = await chromium.launch(), p = await b.newPage(), fehler = [];
    p.on('pageerror', e => fehler.push('pageerror: ' + e.message));
    await p.goto('file:///' + path.join(__dirname, '..', datei).replace(/\\/g, '/').replace(/ /g, '%20'), { waitUntil: 'load' });
    await p.waitForTimeout(2500);
    for (const J of jahre) {
        const r = await p.evaluate(({ J, N, K }) => {
            window.alert = () => {}; window.confirm = () => true;
            if (typeof LEIHE_CHANCE !== 'undefined') for (const k of Object.keys(LEIHE_CHANCE)) LEIHE_CHANCE[k] = 1;
            const o = { verl: 0, verlBruch: [], lauf: 0, laufBruch: 0, pool: 0, ohneEintrag: [], typen: {}, gastOhne: [], pauseAb80: 0, leihe: 0, leiheFalsch: [], chronik: 0, steckbrief: 0 };
            for (let k = 0; k < K; k++) {
                initFromYear(J);
                for (let n = 0; n < N; n++) {
                    simulateSeasonRaces();
                    const y = GAME_STATE.currentYear, folge = {};
                    GAME_STATE.results.forEach((x, i) => x.results.forEach(e => { (folge[e.driver] = folge[e.driver] || [])[i] = e.team; }));
                    const namen = Object.fromEntries(GAME_STATE.teams.map(t => [t.id, t.name]));
                    o.steckbrief += GAME_STATE.teams.reduce((s, t) => s + (typeof weitereFahrerDerSaison === 'function'
                        ? weitereFahrerDerSaison(t.id, new Set(kaderDerSaison(t.id).map(d => d.id))).length : 0), 0);
                    prepareSeasonEndSnapshot();
                    const verl = new Set(GAME_STATE.seasonTransfers.filter(t => t.type === 'renewal').map(t => t.driverId));
                    const soll = GAME_STATE.drivers.filter(d => d.team && d.contractEnd > y && (!d.status || d.status === 'active'))
                        .map(d => ({ id: d.id, name: d.name, team: d.team, v: verl.has(d.id), f: !!d._gridFiller && !d._movedThisSeason }));
                    startNewSeason();
                    for (const s of soll) {
                        const d = GAME_STATE.drivers.find(x => x.id === s.id);
                        if (s.f) continue;   // Aushilfe ohne Wintervertrag: wird planmaessig freigegeben
                        if (!GAME_STATE.teams.some(t => t.id === s.team)) continue;
                        if (d && d.status && d.status !== 'active') continue;
                        if (d && d.team !== s.team && d.team && _isLockedOwner(d)) continue;
                        if (!d || !d.team) {                        // Vertrag, aber kein Cockpit mehr (Pool)
                            o.pool++; if (!(GAME_STATE.seasonTransfers || []).some(t => t.driverId === s.id)) o.ohneEintrag.push(`${y + 1} ${s.name} ${s.team}→Pool`);
                            continue;
                        }
                        s.v ? o.verl++ : o.lauf++;
                        if (d.team === s.team) continue;
                        if (!(GAME_STATE.seasonTransfers || []).some(t => t.driverId === s.id)) o.ohneEintrag.push(`${y + 1} ${s.name} ${s.team}→${d.team}`);
                        if (s.v) o.verlBruch.push(`${y + 1} ${s.name} ${s.team}→${d.team}`); else o.laufBruch++;
                    }
                    const h = GAME_STATE.history.find(x => x.year === y);
                    for (const t of (h.transfers || []).filter(t => t.midSeason)) {
                        o.typen[t.type] = (o.typen[t.type] || 0) + 1;
                        if (y < 1980) continue;
                        if (t.type === 'pause') o.pauseAb80++;
                        if (t.type === 'gast') {
                            if (!t.fuer) { o.gastOhne.push(`${y} ${t.driverName}`); continue; }
                            o.leihe++;
                            const f = (folge[t.driverId] || []).map(x => namen[x] || x), a = t.round - 1, ende = a + t.rennen;
                            const da = []; for (let i = a; i < ende; i++) da.push(f[i]);
                            const danach = f.slice(ende).filter(Boolean);
                            if (da.some(x => x && x !== t.toTeam) || danach.includes(t.toTeam) && danach[0] === t.toTeam)
                                o.leiheFalsch.push(`${y} ${t.driverName} ${t.fromTeam}→${t.toTeam} R${t.round}+${t.rennen}: ${f.join(',')}`);
                        }
                    }
                }
                const d = document.createElement('div'); d.innerHTML = renderTransferChronicle();
                o.chronik += d.textContent.length; if (/undefined|\bnull\b/.test(d.textContent)) o.chronikFehler = d.textContent.match(/.{60}(undefined|\bnull\b).{40}/s)?.[0];
                if (k === 0) o.bsp = [...d.querySelectorAll('div')].map(x => x.textContent.replace(/\s+/g, ' ').trim()).filter(x => /^🧳|^⏸|^🔀/.test(x) && x.length < 260).slice(0, 4);
                openTeamProfile(GAME_STATE.teams[0].id); closeTeamProfile();
            }
            return o;
        }, { J, N, K });
        const ok = (b, t) => { console.log((b ? 'OK   ' : 'FEHLER ') + J + ' ' + t); if (!b) fehler.push(t); };
        ok(r.verlBruch.length <= 0.01 * r.verl, `verlaengert ${r.verl}, davon woanders ${r.verlBruch.length} ${r.verlBruch.slice(0, 4).join(' · ')}`);
        ok(r.laufBruch <= 0.08 * r.lauf, `laufende Vertraege ${r.lauf}, davon gebrochen ${r.laufBruch} (${(100 * r.laufBruch / Math.max(1, r.lauf)).toFixed(1)} %)`);
        ok(r.ohneEintrag.length <= 1, `Vertrag, aber ohne Cockpit ${r.pool}; gebrochen ohne Chronik-Eintrag ${r.ohneEintrag.length} ${r.ohneEintrag.slice(0, 4).join(' · ')}`);
        ok(!r.gastOhne.length && !r.pauseAb80, `ab 1980: Gast ohne Anlass ${r.gastOhne.length}, Aussetzer fuer Gaeste ${r.pauseAb80}`);
        ok(!r.leiheFalsch.length, `Leihen ${r.leihe}, falsch gefahren ${r.leiheFalsch.length} ${r.leiheFalsch.slice(0, 3).join(' | ')}`);
        ok(Object.keys(r.typen).length > 0 && !r.chronikFehler, `Archiv unterwegs ${JSON.stringify(r.typen)} ${r.chronikFehler || ''}`);
        console.log(`     weitere Fahrer im Steckbrief: ${r.steckbrief}\n     ` + (r.bsp || []).join('\n     '));
    }
    console.log(fehler.length ? 'ROT\n' + fehler.filter(f => f.startsWith('page')).slice(0, 5).join('\n') : 'GRÜN');
    await b.close(); process.exit(fehler.length ? 1 : 0);
})();
