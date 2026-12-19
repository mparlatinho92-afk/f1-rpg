/**
 * fahrer-erstellen.js — prüft das Fenster „Neuen Fahrer erstellen" im echten Browser.
 *
 *   node tests/fahrer-erstellen.js [--jahr 1984] [--bilder <ordner>]
 *
 * Prüft: jede Nation hat Namen und Landesnamen, jedes Namens-Set eine Beschriftung und liefert nur eigene Nachnamen;
 * Suche mit Vorrang der Top-Nationen; beide Nationen-Würfel; Werte 0–100 und Alter 18–45 (bis 1965: 18–55) mit Grenzen;
 * Werte-Würfel gegen Generator und Fahrerfeld der Ära; Erstellen,
 * doppelter Name, Aufräumen beim Laden mit Höchstalter; Rennen mit Pace 0 und 100. Dazu pageerror.
 */
const { chromium } = require('playwright');
const path = require('path'), { pathToFileURL } = require('url');
const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const JAHR = +(arg('--jahr') || 1984), BILDER = arg('--bilder');

(async () => {
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1300, height: 950 } });
    page.setDefaultTimeout(8000);
    const probleme = [];
    page.on('pageerror', e => probleme.push('pageerror: ' + e.message));
    page.on('dialog', d => d.accept());
    const pruefe = (ok, text) => { console.log((ok ? '  ok  ' : '  ✗   ') + text); if (!ok) probleme.push(text); };
    const bild = async n => { if (BILDER) { await page.waitForTimeout(500); await page.screenshot({ path: path.join(BILDER, n + '.png') }); } };
    await page.goto(pathToFileURL(path.join(__dirname, '..', 'index.html')).href, { waitUntil: 'load' });
    await page.waitForTimeout(2500);
    await page.evaluate(j => initFromYear(j), JAHR);
    await page.waitForTimeout(1000);
    await page.evaluate(() => { document.querySelectorAll('.modal-overlay').forEach(m => m.style.display = 'none'); openNewDriverModal(); });

    const daten = await page.evaluate(() => {
        const nat = ndNationen(), fehl = [], fremd = [];
        for (const k in NAME_POOLS_BY_NATION) {
            const n = NAME_POOLS_BY_NATION[k].regions.length, l = (NAMENS_SETS[k] || []).length;
            if (k !== 'INT' && (n > 1 ? l !== n : l)) fehl.push(`${k} ${l}/${n}`);
        }
        let sets = 0;
        for (const n of nat) {
            const x = ndNamensSets(n.c, GAME_STATE.currentYear - 25);
            const regs = NAME_POOLS_BY_NATION[x.geber].regions;
            for (const s of x.sets) {
                sets++;
                const eigen = new Set(regs[s.i].last.map(e => e[0]));
                for (let i = 0; i < 20; i++) {
                    const p = pickPooledName(n.c, GAME_STATE.currentYear, null, GAME_STATE.currentYear - 25, s.i);
                    if (p.set !== s.i || !(eigen.has(p.lastName) || p.lastName.split('-').every(t => eigen.has(t)))) { fremd.push(`${n.c}/${s.name}: ${p.lastName}`); break; }
                }
            }
            if (Math.abs(x.sets.reduce((a, s) => a + s.anteil, 0) - 1) > 1e-6) fehl.push(n.c + ' Anteile');
        }
        const gew = new Set(); for (let i = 0; i < 20000; i++) gew.add(pickNationByDecade(GAME_STATE.currentYear));
        const codes = nat.map(n => n.c);
        return { n: nat.length, sets, fehl, fremd, ohneName: nat.filter(n => n.name === n.c && n.c !== 'DDR').map(n => n.c), doppelt: codes.length - new Set(codes).size,
            nichtWaehlbar: [...gew].filter(c => !codes.includes(c)),
            suche: ['s', 'land', 'ger', 'oster', 'sowjet'].map(q => q + ': ' + ndNationSuche(q).slice(0, 4).map(n => n.name).join(', ')) };
    });
    console.log(`  ${daten.n} Nationen, ${daten.sets} Namens-Sets\n  Suche ${daten.suche.join(' | ')}`);
    pruefe(!daten.fehl.length, 'Beschriftung und Anteile aller Namens-Sets ' + daten.fehl.join(' '));
    pruefe(!daten.fremd.length, 'jedes Set liefert nur eigene Nachnamen ' + daten.fremd.slice(0, 5).join(' '));
    pruefe(!daten.ohneName.length && !daten.doppelt, 'alle Nationen mit Landesnamen, keine doppelt ' + daten.ohneName.join(' '));
    pruefe(!daten.nichtWaehlbar.length, 'alle Nationen des Ära-Würfels wählbar ' + daten.nichtWaehlbar.join(' '));
    await bild('fenster');

    const suche = page.locator('#ndNationSuche');
    await suche.click(); await bild('liste');
    await suche.fill('türk'); await page.keyboard.press('Enter');
    pruefe(await page.evaluate(() => _nd.nation) === 'TUR', 'Suche „türk" + Enter wählt die Türkei');
    await suche.click(); await suche.fill('deut'); await page.locator('#ndNationListe [data-c="GER"]').click();
    pruefe(await page.evaluate(() => _nd.nation) === 'GER' && !(await page.locator('#ndNationListe').isVisible()), 'Klick auf Treffer wählt und schließt');
    await suche.click(); await page.keyboard.press('Escape');
    pruefe(await page.locator('#newDriverModal').count() === 1, 'Escape schließt zuerst nur die Liste');
    await page.locator('#ndSets button', { hasText: 'Türkisch' }).click();
    const name = await page.locator('#ndName').inputValue();
    pruefe(await page.evaluate(n => NAME_POOLS_BY_NATION.GER.regions[1].last.some(e => n.endsWith(' ' + e[0])), name), 'deutsch-türkischer Würfel: ' + name);
    const zuf = await page.evaluate(() => { ndSetNation('GER'); let t = 0; for (let i = 0; i < 1000; i++) { ndNameWuerfeln(-2); if (/Türkisch/.test(document.getElementById('ndSetInfo').textContent)) t++; } return t; });
    pruefe(zuf > 430 && zuf < 570 && await page.locator('#ndSets button', { hasText: 'Zufälliges Set' }).count() === 1, `zufälliges Set, Deutschland: ${zuf} von 1000 deutsch-türkisch`);
    const gez = await page.evaluate(() => { const r = [new Set(), new Set()]; for (let i = 0; i < 400; i++) for (const g of [0, 1]) { ndNationWuerfeln(!!g); r[g].add(_nd.nation); } return r.map(x => x.size); });
    pruefe(gez[0] > 90 && gez[1] < gez[0], `Nationen-Würfel, 400 Würfe: völlig zufällig ${gez[0]}, gewichtet ${gez[1]} verschiedene`);

    // Werte-Würfel: je 3000 Würfe gegen die Quelle, aus der das Spiel selbst schöpft
    const wuerfe = await page.evaluate(() => {
        const N = 3000, stat = l => { const s = [...l].sort((a, b) => a - b), q = f => s[Math.floor(f * (s.length - 1))]; return { m: s.reduce((a, b) => a + b, 0) / s.length, min: s[0], p10: q(.1), med: q(.5), p90: q(.9), max: q(1) }; };
        const felder = ['alter', 'pace', 'pot', 'rain', 'cons', 'exp', 'starts'], aus = {};
        const sammel = holen => { const r = Object.fromEntries(felder.map(f => [f, []])); for (let i = 0; i < N; i++) { const x = holen(); for (const f of felder) r[f].push(x[f]); } return Object.fromEntries(felder.map(f => [f, stat(r[f])])); };
        for (const k of ['feld', 'rookie', 'pro']) aus[k] = sammel(() => { ndVorlage(k); return { ..._nd.werte, alter: _nd.alter, starts: _nd.starts }; });
        const gen = r => sammel(() => { const g = generateDriver(null, GAME_STATE.currentYear, r); return { alter: GAME_STATE.currentYear - g.birthYear, pace: g.pace, pot: Math.max(g.pace, g.potentialPace), rain: g.rain, cons: g.consistency, exp: g.experience, starts: g.starts }; });
        return { aus, gen: { rookie: gen(true), pro: gen(false) }, feldAlter: stat(ndFahrerfeld().map(f => f.alter)), feldPace: stat(ndFahrerfeld().map(f => f.pr[0])), feldN: ndFahrerfeld().length, max: ndAlterMax() };
    });
    for (const k in wuerfe.aus) { const a = wuerfe.aus[k]; console.log(`  Würfel ${k.padEnd(6)} ` + ['alter', 'pace', 'pot', 'cons'].map(f => `${f} ${a[f].min}/${a[f].p10}/${a[f].med}/${a[f].p90}/${a[f].max}`).join(' · ')); }
    for (const k of ['rookie', 'pro']) {
        const ab = Object.keys(wuerfe.gen[k]).filter(f => Math.abs(wuerfe.gen[k][f].m - wuerfe.aus[k][f].m) > 1.5);
        pruefe(!ab.length, `Würfel ${k} trifft den Generator des Spiels ` + ab.join(' '));
    }
    pruefe(Math.abs(wuerfe.aus.feld.alter.m - wuerfe.feldAlter.m) < 1 && wuerfe.aus.feld.alter.max <= wuerfe.max && Math.abs(wuerfe.aus.feld.pace.m - wuerfe.feldPace.m) < 1.5 && wuerfe.feldN >= 30, `Würfel Fahrerfeld trifft Alter und Pace der Ära (${wuerfe.feldN} Fahrer-Saisons)`);
    pruefe(wuerfe.aus.pro.alter.m >= wuerfe.aus.rookie.alter.m + 2.5 && Math.abs(wuerfe.aus.pro.pot.m - wuerfe.aus.pro.pace.m) < 0.01, 'Würfel Erfahren: im Mittel 3 Jahre älter als Rookies, Potenzial ausgeschöpft');
    const GRENZE = JAHR <= 1965 ? 55 : 45;

    const werte = () => page.evaluate(() => ({ ..._nd.werte, alter: _nd.alter }));
    const setze = async (id, v) => { await page.fill('#nd_' + id, v); await page.locator('#nd_' + id).blur(); };
    for (const id of ['pace', 'pot', 'rain', 'cons', 'exp', 'alter']) await setze(id, '999');
    let w = await werte();
    pruefe(w.pace === 100 && w.pot === 100 && w.rain === 100 && w.cons === 100 && w.exp === 100 && w.alter === GRENZE, 'obere Grenzen 100 und Alter ' + GRENZE);
    await setze('pot', '40'); w = await werte();
    pruefe(w.pot === 40 && w.pace === 40, 'Potenzial unter Pace zieht die Pace mit');
    for (const id of ['pace', 'pot', 'rain', 'cons', 'exp']) await setze(id, '0');
    w = await werte();
    pruefe(w.pace === 0 && w.pot === 0 && w.rain === 0 && w.cons === 0 && w.exp === 0, 'untere Grenze 0');

    const knopf = page.locator('#newDriverModal button', { hasText: 'Erstellen' });
    await page.fill('#ndName', ''); await knopf.click();
    pruefe(await page.locator('#ndFehler').isVisible(), 'ohne Namen: Meldung im Fenster');
    await page.evaluate(() => ndSetNation('TUR')); await page.fill('#ndName', 'Test Null'); await knopf.click();
    const f = await page.evaluate(() => { const d = GAME_STATE.reservePool.find(x => x.name === 'Test Null'); return d && { n: d.nation, p: d.pace, r: d.rain, a: GAME_STATE.currentYear - d.birthYear }; });
    pruefe(f && f.n === 'TUR' && f.p === 0 && f.r === 0 && f.a === GRENZE && await page.locator('#newDriverModal').count() === 0, 'erstellt: ' + JSON.stringify(f));
    pruefe(await page.evaluate(() => { sanitizeReservePool(GAME_STATE.currentYear); sanitizeReservePool(GAME_STATE.currentYear + 2); return GAME_STATE.reservePool.some(d => d.name === 'Test Null'); }), GRENZE + '-Jähriger übersteht das Aufräumen, auch zwei Jahre später');
    await page.evaluate(() => openNewDriverModal()); await page.fill('#ndName', 'test null'); await knopf.click();
    pruefe(await page.locator('#ndFehler').isVisible(), 'doppelter Name abgelehnt');
    await page.keyboard.press('Escape');
    pruefe(await page.locator('#newDriverModal').count() === 0, 'Escape schließt das Fenster');

    // Wirkung im Rennen: zwei Fahrer im selben Auto, mindestens 60 Rennen und 8 gewertete Duelle, danach Stand zurück
    const platz = await page.evaluate(() => {
        const alt = structuredClone(GAME_STATE), sum = [0, 0], n = [0, 0], duell = [0, 0];
        // Team, dessen zwei Wagen auch wirklich starten (1957 hat nicht jedes Team zwei Werksfahrer)
        const probe = simulateRace(GAME_STATE.currentRace || 0).results, t = probe.find(x => probe.filter(y => y.team === x.team).length > 1).team;
        GAME_STATE = structuredClone(alt);
        const ids = probe.filter(x => x.team === t).slice(0, 2).map(x => x.driver), idx = ids.map(id => GAME_STATE.drivers.findIndex(d => d.id === id));
        for (let k = 0; k < 400 && (k < 60 || duell[1] < 8); k++) {   // manche Wagen starten selten (1966)
            GAME_STATE = structuredClone(alt);
            idx.forEach((i, j) => { const d = GAME_STATE.drivers[i]; delete d.histId; d.pace = d.currentPace = j ? 100 : 0; d.consistency = 100; });
            for (const w in _wochenendAusreisser) delete _wochenendAusreisser[w];   // sonst gilt ein schlechtes Wochenende für alle Wiederholungen
            const r = simulateRace(GAME_STATE.currentRace || 0), liste = Array.isArray(r) ? r : (r.results || r.raceResults || []);
            const ziel = [];
            idx.forEach((i, j) => {
                const id = GAME_STATE.drivers[i].id, p = liste.findIndex(x => x.driver === id);
                if (p >= 0 && !liste[p].dnf) { sum[j] += p + 1; n[j]++; ziel[j] = p; }
            });
            if (ziel[0] != null && ziel[1] != null) { duell[1]++; if (ziel[1] < ziel[0]) duell[0]++; }
        }
        GAME_STATE = alt;
        return { pace0: +(sum[0] / n[0]).toFixed(1), pace100: +(sum[1] / n[1]).toFixed(1), n, duell };
    }).catch(e => ({ fehler: e.message.slice(0, 300) }));
    // Direkter Vergleich statt Platzabstand: der hängt am Auto des zufällig gewählten Teams
    pruefe(platz.duell && platz.duell[1] >= 8 && platz.duell[0] / platz.duell[1] >= 0.85, `Pace 100 schlägt Pace 0 im selben Auto: ${platz.duell && platz.duell.join(' von ')} Rennen, mittlerer Platz ${platz.pace100} gegen ${platz.pace0}` + (platz.fehler || ''));

    await page.setViewportSize({ width: 390, height: 800 });
    await page.evaluate(() => { openNewDriverModal(); ndSetNation('GBR'); ndNameWuerfeln(1); });
    const breit = await page.evaluate(() => { const k = document.querySelector('#newDriverModal .card'), r = k.getBoundingClientRect(), i = k.children[1]; return r.right <= innerWidth && r.bottom <= innerHeight && i.scrollWidth <= i.clientWidth; });
    pruefe(breit, '390 px: Fenster passt, kein seitliches Scrollen');
    await bild('handy');
    await page.evaluate(() => { document.querySelector('#newDriverModal .card').children[1].scrollTop = 9999; });
    await bild('handy-unten');
    if (BILDER) {
        await page.setViewportSize({ width: 1300, height: 950 });
        await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'modern'));
        await bild('hell');
    }

    await browser.close();
    console.log(probleme.length ? `\n✗ ${probleme.length} Problem(e):\n- ` + probleme.join('\n- ') : '\n✅ alles in Ordnung');
    process.exit(probleme.length ? 1 : 0);
})();
