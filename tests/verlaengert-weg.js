/**
 * verlaengert-weg.js — wer im Winter unterschrieben hat und trotzdem ohne dieses Cockpit startet, und welcher Schritt es war (Browser, 02.01.2027)
 *   node tests/verlaengert-weg.js [Startjahr=1970] [Saisons je Lauf=6] [Sekunden=50] [--datei=andere.html]
 * Schritt = Text, mit dem _abgangInsArchiv den Abgang verbucht. Besitzer, Aushilfen ohne Vertrag und ausgestiegene Teams zählen nicht.
 * Dazu je Rennen ab der zweiten Saison: Meldungen, DNQ und Melder ohne reale Meldung in dem Jahr (ohneReal): Startfeld-Kontrolle.
 */
const { chromium } = require('playwright'); const path = require('path'), { pathToFileURL } = require('url');
const [J = 1970, N = 6, SEK = 50] = process.argv.slice(2).filter(a => !a.startsWith('--')).map(Number), datei = (process.argv.find(a => a.startsWith('--datei=')) || '--datei=index.html').slice(8);
(async () => {
    const b = await chromium.launch(), p = await b.newPage(), err = []; p.setDefaultTimeout(300000); p.on('pageerror', e => err.push(e.message));
    await p.goto(pathToFileURL(path.resolve(__dirname, '..', datei)).href); await p.waitForTimeout(2500);
    const r = await p.evaluate(async ([J, N, SEK]) => {
        window.alert = () => {}; window.confirm = () => true; const z = { saisons: 0, verlaengert: 0, woanders: 0, pool: 0, voll: 0, fahrer: 0, privatiers: 0, meldungen: 0, dnq: 0, rennen: 0, ohneReal: 0 }, schritt = {}, bsp = [], t0 = Date.now();
        const weg = new Map(), alt = window._abgangInsArchiv; window._abgangInsArchiv = (d, t, x) => { weg.set(d.id, x.replace(/\d{4}/, 'JAHR') + (hasEarnedFullSeat(d) ? ' [bewährt]' : '')); return alt(d, t, x); };
        while (Date.now() - t0 < SEK * 1000) { initFromYear(J);
            for (let n = 0; n < N; n++) { simulateSeasonRaces(); const _ds = (typeof DRIVER_STARTS !== 'undefined' && DRIVER_STARTS[GAME_STATE.currentYear]) || null;
                if (n) GAME_STATE.results.forEach((ra, i) => { if (istIndy500(GAME_STATE.races[i])) return; const m = new Set([...Object.keys(ra.tms || {}), ...ra.results.map(x => x.driver)]); z.rennen++; z.meldungen += m.size; z.dnq += (ra.dnq || []).length + (ra.dnpq || []).length;
                    if (_ds) m.forEach(id => { const d = _findDriverAny(id); if (d && d.histId && !_isGeneratedId(d.id) && !(String(d.histId).toLowerCase() in _ds)) z.ohneReal++; }); });
                prepareSeasonEndSnapshot(); const y = GAME_STATE.currentYear; z.saisons++; weg.clear();
                const v = new Set(GAME_STATE.seasonTransfers.filter(t => t.type === 'renewal').map(t => t.driverId));
                const soll = GAME_STATE.drivers.filter(d => d.team && d.contractEnd > y && v.has(d.id) && (!d.status || d.status === 'active') && !(d._gridFiller && !d._movedThisSeason)).map(d => ({ id: d.id, name: d.name, team: d.team, pace: Math.round(d.pace), alter: y + 1 - d.birthYear }));
                startNewSeason(); z.fahrer += GAME_STATE.drivers.filter(d => d.team).length; z.privatiers += GAME_STATE.drivers.filter(d => d.team && d.isPrivateer).length;
                for (const s of soll) { const d = GAME_STATE.drivers.find(x => x.id === s.id); if (!GAME_STATE.teams.some(t => t.id === s.team) || (d && d.status && d.status !== 'active') || (d && _isLockedOwner(d))) continue;
                    z.verlaengert++; if (d && d.team === s.team) continue; d && d.team ? z.woanders++ : z.pool++; const k = weg.get(s.id) || 'unbekannt'; schritt[k] = (schritt[k] || 0) + 1; if (bsp.length < 6) bsp.push(`${y + 1} ${s.name} (${s.alter}, Pace ${s.pace}) ${s.team}→${d && d.team || 'Pool'}`); }
                await new Promise(q => setTimeout(q, 2)); } }
        z.fahrer = +(z.fahrer / z.saisons).toFixed(1); z.privatiers = +(z.privatiers / z.saisons).toFixed(1); for (const k of ['meldungen', 'dnq', 'ohneReal']) z[k] = +(z[k] / z.rennen).toFixed(2); delete z.voll; return { z, schritt, bsp };
    }, [J, N, SEK]);
    console.log(J, JSON.stringify(r.z), JSON.stringify(r.schritt)); console.log('  ' + r.bsp.join(' · ')); console.log(err.length ? 'pageerror ' + err[0] : 'kein pageerror'); await b.close();
})();
