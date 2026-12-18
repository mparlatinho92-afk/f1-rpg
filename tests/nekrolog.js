/**
 * nekrolog.js — prüft den Nekrolog (Statistik → Nekrolog) im echten Browser.
 *
 *   node tests/nekrolog.js [startjahr=1982] [saisons=0] [--bilder <ordner>]
 *   node tests/nekrolog.js --stand <export.json> [--bilder <ordner>]
 *
 * Prüft: reale Fälle (data/fatal-accidents.js) erscheinen genau für Unfalljahre VOR dem Spielstart,
 * keiner ab dem Spielstart; Zählersumme der Filter = Gesamtzahl; jeder Filter zeichnet; kein
 * „undefined"/„NaN"/„null" im Text. Dazu die Todesorte außerhalb der WM je Jahr und Fahrertyp (500 Würfe),
 * der Zeitpunkt ohne Jahreszahl und der Nachruf mit genau einem Start in der Einzahl. Gibt die simulierten Fälle und die Verteilung je Filter aus.
 */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url');
const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const STAND = arg('--stand'), BILDER = arg('--bilder');
const zahlen = process.argv.slice(2).filter(a => /^\d+$/.test(a)).map(Number);
const START = zahlen[0] || 1982, SAISONS = zahlen[1] ?? 0;

(async () => {
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } });
    const fehler = [];
    page.on('pageerror', e => fehler.push(e.message));
    await page.goto(pathToFileURL(path.join(__dirname, '..', 'index.html')).href, { waitUntil: 'load' });
    await page.waitForTimeout(2500);
    const r = await page.evaluate(async ({ text, START, SAISONS }) => {
        window.alert = () => {}; window.confirm = () => true;
        const pause = ms => new Promise(z => setTimeout(z, ms));
        if (text) await _importNdjson(new File([text], 'stand.json')); else initFromYear(START);
        for (let s = 0; s < (text ? 0 : SAISONS); s++) { simulateSeasonRaces(); processSeasonEndEvents(); startNewSeason(); await pause(400); }
        await pause(300);
        document.querySelectorAll('[id$=Modal]').forEach(m => m.style.display = 'none');
        const probleme = [];
        const spielStart = Math.min(GAME_STATE.currentYear, ...(GAME_STATE.history || []).map(h => h.year));
        const real = _necroRealSeasons();
        const nReal = real.reduce((a, s) => a + s.deaths.length, 0);
        const soll = Object.values(REAL_FATAL_ACCIDENTS).filter(x => +x.unfall.slice(0, 4) < spielStart).length;
        if (nReal !== soll) probleme.push(`real ${nReal} ≠ Soll ${soll}`);
        real.forEach(s => { if (s.year >= spielStart) probleme.push(`realer Fall ${s.year} ab Spielstart ${spielStart}`); });
        const verteilung = { wm: 0, nonwm: 0, pool: 0 };
        real.forEach(s => s.deaths.forEach(d => verteilung[_necroArt(d)]++));
        const sim = _allChronSeasons().flatMap(s => (s.deaths || []).map(d => `${s.year} ${d.name} (${d.team}) ${_necroArt(d)} · ${d.raceName}${d.timing ? ' · ' + d.timing : ''}`));
        const texte = {};
        for (const f of ['all', 'wm', 'nonwm', 'pool']) {
            setNecroFilter(f);
            const t = renderNecrology();
            const div = document.createElement('div'); div.innerHTML = t;
            const txt = div.textContent;
            const m = txt.match(/undefined|NaN|\bnull\b/);
            if (m) probleme.push(`Filter ${f}: „${m[0]}" bei …${txt.slice(Math.max(0, m.index - 60), m.index + 20)}…`);
            texte[f] = txt.match(/💀\s*\d+ tödliche Unfälle[^·]*(· davon [^·]*)?/)?.[0];
        }
        setNecroFilter('all');
        // Szene F1/Indy: Knopfzahlen, Summe über alle Kombinationen, bekannte Fälle
        const treffer = () => +renderNecrology().match(/💀 <b>(\d+)<\/b>/)[1];
        const alleFaelle = treffer(); let summe = 0; const kreuz = {};
        for (const sz of ['f1', 'indy']) for (const f of ['wm', 'nonwm', 'pool']) {
            setNecroSzene(sz); setNecroFilter(f); const n = treffer(); summe += n; kreuz[sz + '/' + f] = n;
            const k = [...renderNecrology().matchAll(/btn-primary">\s*[^<]*<span[^>]*>(\d+)/g)].map(m => +m[1]);
            if (k.length !== 2 || k.some(x => x !== n)) probleme.push(`Knopfzahl ${k} ≠ ${n} bei ${sz}/${f}`);
        }
        setNecroSzene('all'); setNecroFilter('all');
        if (summe !== alleFaelle) probleme.push(`Szenen-Summe ${summe} ≠ ${alleFaelle}`);
        const gruppe = {};
        _allChronSeasons().concat(real).forEach(s => (s.deaths || []).forEach(d => {
            const k = (s.real ? 'real ' : 'sim ') + _necroSzene(d); (gruppe[k] = gruppe[k] || []).push(d.name); }));
        // Todesorte: kein F1-Lauf außerhalb der WM nach 1983, AAA nur bis 1955, Indy und F1 getrennt
        for (const [indy, jahr, verboten] of [[false, 1984, /Nicht-WM|Champ-Car|Midget|Sprint/], [true, 1955, /USAC|Testfahrt|Sportwagen|Nicht-WM/],
            [true, 1956, /AAA|Testfahrt|Sportwagen|Nicht-WM/]])
            for (let k = 0; k < 500; k++) { const o = _nonWmOrt(indy, jahr); if (verboten.test(o)) { probleme.push(`Todesort ${o} (${indy ? 'Indy' : 'F1'} ${jahr})`); break; } }
        _allChronSeasons().forEach(s => (s.deaths || []).forEach(d => {
            if (/^vor dem .*\b(19|20)\d\d\b/.test(_todesZeitpunkt(d.timing))) probleme.push(`Jahreszahl im Zeitpunkt: ${_todesZeitpunkt(d.timing)}`);
            if (d.timing && !renderNecrology().includes(_todesZeitpunkt(d.timing))) probleme.push(`Zeitpunkt fehlt: ${d.name}`);
        }));
        for (const art of ['death', 'retire']) for (let k = 0; k < 200; k++) {
            const t = obituaryText('Fahrer ' + k, null, { races: 1 }, 1986, art, { age: 30, retireType: 'age' });
            if (/(bleiben|stehen|sind) 1 /.test(t)) { probleme.push(`Einzahl: ${t}`); break; }
        }
        currentTab = 'stATS'; setStATSSubTab('necrology');
        const beispiel = real.slice(-3).flatMap(s => s.deaths.map(d => `${s.year} ${d.name} (${d.team}) ${_necroArt(d)} · ${d.raceName} · ${d.fatalSession}${d.realArt ? '/' + d.realArt : ''} · Nachruf: ${_necroObit(d, s.year).slice(0, 90)}`));
        return { kreuz, gruppe, spielStart, nReal, soll, verteilung, sim, texte, beispiel, probleme };
    }, { text: STAND ? fs.readFileSync(STAND, 'utf8') : null, START, SAISONS });
    if (BILDER) {
        fs.mkdirSync(BILDER, { recursive: true });
        await page.screenshot({ path: path.join(BILDER, 'nekrolog.png'), fullPage: false });
        const trenner = await page.evaluate(() => {
            const el = [...document.querySelectorAll('div')].find(d => d.textContent.trim().startsWith('📜 Vor dem Spielstart'));
            if (el) el.scrollIntoView({ block: 'start' });
            return !!el;
        });
        if (trenner) await page.screenshot({ path: path.join(BILDER, 'nekrolog-real.png'), fullPage: false });
        await page.setViewportSize({ width: 390, height: 900 });
        await page.waitForTimeout(300);
        await page.screenshot({ path: path.join(BILDER, 'nekrolog-390.png'), fullPage: false });
        r.breite390 = await page.evaluate(() => document.documentElement.scrollWidth);
    }
    await browser.close();
    console.log(`Spielstart ${r.spielStart} · real vor Spielstart ${r.nReal} (Soll ${r.soll}) · WM ${r.verteilung.wm} / außerhalb ${r.verteilung.nonwm} / ohne Cockpit ${r.verteilung.pool}`);
    console.log('Simuliert:'); r.sim.forEach(s => console.log('  ' + s));
    console.log('Szene:', JSON.stringify(r.kreuz));
    Object.entries(r.gruppe).forEach(([k, v]) => console.log(`  ${k} (${v.length}): ${v.join(', ')}`));
    console.log('Zähler:'); Object.entries(r.texte).forEach(([k, v]) => console.log(`  ${k}: ${v}`));
    console.log('Späteste reale Fälle:'); r.beispiel.forEach(s => console.log('  ' + s));
    if (r.breite390) console.log(`Breite bei 390 px: ${r.breite390}`);
    const alle = r.probleme.concat(fehler.map(f => 'pageerror: ' + f));
    console.log(alle.length ? `❌ ${alle.length} Probleme:\n  ` + alle.join('\n  ') : '✅ keine Probleme');
    process.exit(alle.length ? 1 : 0);
})();
