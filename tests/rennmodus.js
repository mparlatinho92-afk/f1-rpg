/**
 * rennmodus.js — prüft die Voreinstellung des Rennmodus im echten Browser.
 *
 *   node tests/rennmodus.js [--stand <export.json>] [--bilder <ordner>]
 *
 * Prüft: ohne Voreinstellung kommt das Auswahlfenster; mit Voreinstellung genügt ein Klick; Doppelklick
 * startet nur ein Rennen; Häkchen im Fenster merkt den Modus, ohne Häkchen gilt die Wahl einmalig;
 * Wegklicken des Tickers lässt keinen Rest im Stand;
 * Überspringen im Ticker wertet das geplante Ergebnis (kein zweites Würfeln, eine Pole); ZIELFLAGGE rechnet
 * ein exportiertes Rennen nicht noch einmal; Einstellung überlebt das Neuladen. Dazu pageerror.
 */
const { chromium } = require('playwright');
const path = require('path'), { pathToFileURL } = require('url');
const i = process.argv.indexOf('--bilder'), BILDER = i > 0 ? process.argv[i + 1] : null;

(async () => {
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1300, height: 1000 } });
    const probleme = [];
    page.on('pageerror', e => probleme.push('pageerror: ' + e.message));
    page.on('dialog', d => d.accept());
    const pruefe = (ok, text) => { console.log((ok ? '  ok  ' : '  ✗   ') + text); if (!ok) probleme.push(text); };
    await page.goto(pathToFileURL(path.join(__dirname, '..', 'index.html')).href, { waitUntil: 'load' });
    await page.waitForTimeout(2500);
    const s = process.argv.indexOf('--stand');
    if (s > 0) await page.evaluate(t => _importNdjson(new File([t], 'stand.json')), require('fs').readFileSync(process.argv[s + 1], 'utf8'));
    else await page.evaluate(() => initFromYear(1984));
    await page.waitForTimeout(1000);
    const zu = () => page.evaluate(() => document.querySelectorAll('.modal-overlay').forEach(m => m.style.display = 'none'));
    const offen = id => page.evaluate(x => document.getElementById(x).style.display === 'flex', id);
    const rennen = () => page.evaluate(() => GAME_STATE.currentRace);
    const start = page.locator('button[onclick="simulateNextRace()"]'), knopf = page.locator('#raceModeBtn');
    const pref = () => page.evaluate(() => localStorage.getItem('f1rpg_race_mode'));
    const ruhe = () => page.waitForTimeout(700);
    await zu();

    let n = await rennen();
    await start.click();
    pruefe(await offen('raceModeModal') && await rennen() === n, 'ohne Voreinstellung: Auswahlfenster');
    pruefe(!(await knopf.isVisible()), 'ohne Voreinstellung: Zusatzknopf verborgen');
    if (BILDER) await page.screenshot({ path: path.join(BILDER, 'fenster.png') });
    await page.locator('#raceModeMerken').check();
    await page.locator('[onclick="selectRaceMode(\'classic\')"]').click();
    pruefe(await pref() === 'classic' && await rennen() === n + 1, 'Häkchen merkt „Klassisch" und startet das Rennen');
    await zu(); await ruhe();

    n = await rennen();
    await start.click();
    pruefe(await rennen() === n + 1 && !(await offen('raceModeModal')), 'Klassisch: ein Klick, ein Rennen');
    await zu(); await ruhe();
    n = await rennen();
    await start.dblclick();
    pruefe(await rennen() === n + 1, 'Doppelklick: nur ein Rennen');
    await zu(); await ruhe();

    await knopf.click();
    pruefe(await offen('raceModeModal'), 'Zusatzknopf öffnet das Fenster');
    await page.locator('[onclick="selectRaceMode(\'live\')"]').click();
    pruefe(await offen('liveTickerModal') && await pref() === 'classic', 'ohne Häkchen gilt die Wahl einmalig');

    // Überspringen: genau das geplante Ergebnis, mit Voreinstellung Live-Ticker
    await page.evaluate(() => setRaceModePref('live'));
    n = await rennen();
    const poles = () => page.evaluate(() => Object.values(GAME_STATE.driverStandings).reduce((s, d) => s + (d.poles || 0), 0));
    const plan = await page.evaluate(() => liveRaceState.plannedResult.results.map(r => r.driver + r.position).join());
    const polesVor = await poles();
    await page.locator('#liveStartButton').click();
    await page.locator('button[onclick="skipLiveRace()"]').click();
    const ist = await page.evaluate(k => GAME_STATE.results[k].results.map(r => r.driver + r.position).join(), n);
    pruefe(await rennen() === n + 1 && !(await offen('liveTickerModal')), 'Überspringen: Rennen gewertet, kein neuer Ticker');
    pruefe(plan === ist && await poles() === polesVor, 'Überspringen: geplantes Ergebnis, keine zweite Pole');
    await zu(); await ruhe();

    // Wegklicken = Abbruch: Stand byteweise wie vor dem Rennstart, Historie eingeschlossen
    const stand = () => page.evaluate(() => JSON.stringify(Object.fromEntries(Object.keys(GAME_STATE).sort().map(k => [k, GAME_STATE[k]]))));
    const r = await page.evaluate(() => {
        const bild = () => JSON.stringify(Object.fromEntries(Object.keys(GAME_STATE).sort().map(k => [k, GAME_STATE[k]])));
        const vor = bild(); let gleich = 0, tote = 0, t = 0;
        for (let i = 0; i < 40; i++) {
            const t0 = performance.now(); _standOhneHistorie(); t = Math.max(t, performance.now() - t0);
            startLiveRace(GAME_STATE.currentRace, false);
            if (liveRaceState.positions.some(p => p._fatal)) tote++;
            document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
            if (bild() === vor) gleich++;
        }
        return { gleich, tote, t };
    });
    pruefe(r.gleich === 40, `Escape: ${r.gleich} von 40 Abbrüchen ohne Rest (${r.tote} davon mit Todesfall, Sicherung max. ${r.t.toFixed(0)} ms)`);
    const vor = await stand();
    await page.evaluate(() => setRaceModePref('live'));
    await start.click();
    await page.evaluate(() => { ltTab('quali'); document.querySelector('#ltQualiTable .driver-link').click(); });
    await page.waitForTimeout(800);
    const profil = await offen('driverProfileModal');
    await page.keyboard.press('Escape');
    pruefe(profil && !(await offen('driverProfileModal')) && await offen('liveTickerModal'), 'Profil aus dem Ticker: Escape schließt nur das Profil');
    await page.locator('#liveStartButton').click();
    await page.evaluate(() => { liveRaceState.paused = false; while (!liveRaceState.finished) simulateLap(); });
    pruefe(await page.locator('#liveCloseButton').isVisible(), 'nach der Zielflagge: Knopf „Ergebnis übernehmen"');
    await page.mouse.click(4, 990);
    pruefe(!(await offen('liveTickerModal')) && await stand() === vor, 'Klick daneben nach der Zielflagge: nichts gewertet');
    await ruhe();
    n = await rennen();
    await start.click();
    await page.evaluate(() => { startRaceSimulation(); while (!liveRaceState.finished) simulateLap(); });
    await page.locator('#liveCloseButton').click();
    pruefe(await rennen() === n + 1, '„Ergebnis übernehmen" wertet das Rennen');
    await zu(); await ruhe();

    // ZIELFLAGGE: zweiter Klick rechnet nicht neu
    await page.evaluate(() => setRaceModePref('zielflagge'));
    await start.click(); await ruhe();
    const geparkt = await page.evaluate(() => { window._p = GAME_STATE.pendingRaceResult; return !!window._p; });
    await start.click();
    pruefe(geparkt && await offen('raceModeModal') && await page.evaluate(() => GAME_STATE.pendingRaceResult === window._p),
        'ZIELFLAGGE: zweiter Klick fragt, statt neu zu rechnen');
    await zu();

    await page.evaluate(() => { currentTab = 'settings'; renderAll(); });
    await page.locator('#content button[onclick^="setRaceModePref(\'live\')"]').click();
    pruefe(await pref() === 'live' && (await knopf.getAttribute('title')).includes('Live-Ticker'), 'Einstellungen setzen den Modus');
    if (BILDER) {
        await page.screenshot({ path: path.join(BILDER, 'kopf.png') });
        await page.locator('#content .card', { hasText: 'Was passiert beim Klick' }).last().screenshot({ path: path.join(BILDER, 'einstellung.png') });
        await page.setViewportSize({ width: 390, height: 800 });
        await page.evaluate(() => scrollTo(0, 0)); await page.screenshot({ path: path.join(BILDER, 'kopf390.png') });
        await page.evaluate(() => openRaceModeModal()); await page.screenshot({ path: path.join(BILDER, 'fenster390.png') });
    }
    await page.reload({ waitUntil: 'load' }); await page.waitForTimeout(2500);
    pruefe(await pref() === 'live' && await knopf.isVisible(), 'überlebt das Neuladen');
    await browser.close();
    console.log(probleme.length ? '✗ ' + probleme.join('\n✗ ') : '✅ alles in Ordnung');
    process.exit(probleme.length ? 1 : 0);
})();
