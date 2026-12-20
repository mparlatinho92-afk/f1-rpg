// In der Saison entlassene Fahrer im Reserve-Pool: sichtbar, sofort zuweisbar, für die nächste Saison einplanbar, entfernbar.
// Aufruf: node tests/pool-entlassene.js [Startjahr ...]   (Standard: 1965 1990 2010 2022)
const { chromium } = require('playwright');
const jahre = process.argv.slice(2).map(Number); if (!jahre.length) jahre.push(1965, 1990, 2010, 2022);
(async () => {
    const b = await chromium.launch(); let fehler = 0;
    const lauf = async jahr => {
        const c = await b.newContext(), p = await c.newPage(); p.setDefaultTimeout(200000);
        p.on('pageerror', e => { fehler++; console.log(jahr, 'PAGEERROR', e.message); });
        await p.goto('file:///' + require('path').resolve(__dirname, '../index.html').replace(/\\/g, '/').replace(/ /g, '%20'));
        await p.waitForTimeout(2500);
        const r = await p.evaluate(async jahr => {
            window.alert = () => {}; window.confirm = () => true;
            initFromYear(jahr); GAME_STATE.deathRealism = 0;
            currentTab = 'overview'; GAME_STATE.reservePoolCollapsed = false; _poolGroupFilter = 'A';
            const f = [], ok = (b, t) => { if (!b) f.push(t); };
            const zeile = id => { renderContent(); return [...document.querySelectorAll('#content [onclick]')].some(x => x.getAttribute('onclick') === `openPoolAssignModal('${id}')`); };
            ok(freieOhneTeam().length === 0 || jahr < 1980, 'zum Start schon Freie ohne Team: ' + freieOhneTeam().map(d => d.name));
            // vier Entlassene wie in processMidSeasonEvents
            const opfer = GAME_STATE.drivers.filter(d => d.team && (!d.status || d.status === 'active') && !d.isPrivateer && !d.isIndyOnly && !d._guestFrom && !d._homeOnlyCurated).slice(0, 4);
            const alt = opfer.map(d => d.team);
            opfer.forEach(d => { d._dismissedFromTeam = d.team; d.team = null; d.contractEnd = jahr; d._midSeasonDismissed = true;
                if (GAME_STATE.driverStandings[d.id]) GAME_STATE.driverStandings[d.id].team = null;
                GAME_STATE.seasonRetirements.push({ driver: d.id, name: d.name, type: 'dismissed', midSeason: true }); });
            const [sofort, plan, weg, frei] = opfer, n = GAME_STATE.reservePool.length;
            opfer.forEach(d => ok(zeile(d.id), d.name + ' fehlt in der Liste'));
            ok(GAME_STATE.reservePool.length === n, 'Anzeige hat den Pool verändert');
            // sofort zuweisen
            assignFromPool(sofort.id, alt[0]);
            ok(sofort.team === alt[0] && !sofort._midSeasonDismissed, 'Sofort-Zuweisung'); ok(!zeile(sofort.id), 'Zugewiesener steht noch in der Liste');
            ok(GAME_STATE.reservePool.length === n, 'Sofort-Zuweisung hat einen fremden Poolfahrer gelöscht');
            // entfernen
            removeFromPool(weg.id); ok(!zeile(weg.id), 'Entfernter steht noch in der Liste'); ok(GAME_STATE.reservePool.length === n, 'Entfernen hat einen fremden Poolfahrer gelöscht');
            // einplanen über das Fenster
            openPoolAssignModal(plan.id); const sel = document.getElementById('pam-next-team'); ok(!!sel, 'Fenster öffnet nicht');
            if (sel) { sel.value = alt[2]; assignNextSeasonFromPool(plan.id, jahr + 1); }
            if (jahr % 2 === 0) plan.team = GAME_STATE.teams.find(t => t.id !== alt[2] && t.id !== alt[0]).id;   // gerade Jahre: inzwischen von einem anderen Team geholt
            simulateSeasonRaces(); await new Promise(r => setTimeout(r, 1200));
            await startNewSeason(); await new Promise(r => setTimeout(r, 1500));
            const wo = id => [...GAME_STATE.drivers, ...GAME_STATE.reservePool].filter(d => d.id === id);
            const w = wo(plan.id); ok(w.length === 1 && w[0].team === alt[2], 'Eingeplanter: ' + w.map(d => d.team).join() + ' statt ' + alt[2] + ' (' + w.length + 'x)');
            const ruht = (GAME_STATE.history.at(-1).retirements || []).some(x => x.driver === frei.id && x.type !== 'dismissed');
            ok(wo(frei.id).length === 1 || ruht, 'Freier Fahrer nach Saisonwechsel ' + wo(frei.id).length + 'x');
            return { jahr: GAME_STATE.currentYear, f, info: `${opfer.map(d => d.name).join(', ')}` };
        }, jahr);
        fehler += r.f.length; console.log(jahr, '→', r.jahr, r.f.length ? 'FEHLER ' + r.f.join(' | ') : 'ok', '(' + r.info + ')'); await c.close();
    };
    await Promise.all(jahre.map(j => lauf(j).catch(e => { fehler++; console.log(j, 'Abbruch', e.message.slice(0, 300)); })));
    console.log(fehler ? fehler + ' Fehler ❌' : '0 Fehler ✅'); await b.close(); process.exit(fehler ? 1 : 0);
})();
