/**
 * dev-modus-team.js — Dev-Karte im Team-Steckbrief (Browser, 31.12.2026)
 *   node tests/dev-modus-team.js <Spielstand.json> [--bild=Datei.png]
 * Setzt Auto-Speed, Zuverlässigkeit und Strategie über die Karte, prüft Werte, Vermerke, Abweisen von 0/101, Zurücksetzen,
 * die Wirkung (je 150 Quali-Läufe mit Auto-Speed 60 und 100) und zählt pageerror.
 */
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'), { pathToFileURL } = require('url');
const A = process.argv.slice(2), BILD = (A.find(a => a.startsWith('--bild=')) || '').slice(7), [DATEI] = A.filter(a => !a.startsWith('--'));
(async () => {
    const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1300, height: 1400 } }); p.setDefaultTimeout(90000);
    let fehler = 0; p.on('pageerror', e => { fehler++; console.log('pageerror', e.message); });
    await p.goto(pathToFileURL(path.resolve(__dirname, '..', 'index.html')).href); await p.waitForTimeout(3000);
    const r = await p.evaluate(async t => {
        const meld = []; window.alert = m => meld.push(m); window.confirm = () => true;
        await _importNdjson(new File([t], 'x.json'));
        const F = ['carSpeed', 'reliability', 'strategy'], team = () => GAME_STATE.teams.find(x => x.id === id);
        const id = GAME_STATE.teams.find(x => GAME_STATE.drivers.some(d => d.team === x.id)).id, warte = () => new Promise(r => setTimeout(r, 400));
        const werte = () => F.map(f => team()[f]);
        delete team()._dev;   // Spielstand kann schon von Hand gesetzte Werte tragen (2028 „Delia")
        await openTeamProfile(id); await warte(); meld.length = 0;
        const vorher = werte(), karte = !!document.getElementById('dev-team-carSpeed');
        const setze = async (f, w) => { document.getElementById('dev-team-' + f).value = w; devTeamSetzen(id, f); await warte(); };
        await setze('carSpeed', 0); await setze('strategy', 101);
        const abgewiesen = meld.length === 2 && !team()._dev;
        const start = () => { let s = 0; for (let i = 0; i < 150; i++) { const q = simulateQualifying(GAME_STATE.currentRace || 0, false), l = Array.isArray(q) ? q : q.results; const ps = l.map((e, k) => (e.team || (GAME_STATE.drivers.find(d => d.id === e.driver) || {}).team) === id ? k + 1 : 0).filter(Boolean); s += ps.reduce((a, b) => a + b, 0) / (ps.length || 1); } return +(s / 150).toFixed(1); };
        await setze('carSpeed', 60); let langsam, schnell; try { langsam = start(); } catch (e) { langsam = String(e); }
        await setze('carSpeed', 100); try { schnell = start(); } catch (e) { schnell = String(e); }
        await setze('reliability', 99); await setze('strategy', 98);
        const h = document.getElementById('teamProfileBody').innerHTML;
        return { id, name: team().name, vorher, karte, abgewiesen, nach: werte(), marken: (h.match(/🛠 Dev</g) || []).length, langsam, schnell };
    }, fs.readFileSync(DATEI, 'utf8'));
    if (BILD) { await p.screenshot({ path: BILD }); const k = await (await p.$('#dev-team-carSpeed')).evaluateHandle(e => e.closest('.card')); await k.scrollIntoViewIfNeeded(); await p.screenshot({ path: BILD }); console.log('Bild:', BILD); }
    const z = await p.evaluate(async id => { for (const f of ['carSpeed', 'reliability', 'strategy']) { devTeamZuruecksetzen(id, f); await new Promise(r => setTimeout(r, 300)); }
        const t = GAME_STATE.teams.find(x => x.id === id); return { werte: [t.carSpeed, t.reliability, t.strategy], dev: t._dev || null }; }, r.id);
    const pruef = (ok, t) => { console.log((ok ? '✓ ' : '✗ ') + t); if (!ok) fehler++; };
    console.log(r.name, 'vorher', r.vorher.join('/'));
    pruef(r.karte, 'Karte im Team-Steckbrief'); pruef(r.abgewiesen, '0 und 101 abgewiesen');
    pruef(r.nach.join() === '100,99,98', 'Werte gesetzt: ' + r.nach); pruef(r.marken === 6, `Vermerke: ${r.marken} (3 Anzeige + 3 Karte)`);
    pruef(r.langsam - r.schnell > 3, `Ø Startplatz Auto 60 → ${r.langsam}, Auto 100 → ${r.schnell}`);
    pruef(z.werte.join() === r.vorher.join() && !z.dev, 'Zurücksetzen: ' + z.werte);
    console.log('Fehler gesamt:', fehler); await b.close(); process.exit(fehler ? 1 : 0);
})();
