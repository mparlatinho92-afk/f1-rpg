/**
 * rekorde-steckbrief.js — Knopf „🏅 Rekorde“ in Fahrer- und Team-Steckbrief gegen die Rekordlisten (Browser, 21.12.2026)
 *
 *   node tests/rekorde-steckbrief.js <Spielstand.json> [Quelle=all|sim|real] [--bild=Datei.png]
 *
 * Nimmt aus den Rekordlisten (Topf „Alles“) Halter von Platz 1 und Platzierte 2–10, öffnet deren Steckbrief, klickt den Knopf und
 * vergleicht jede Zeile des Fensters (Rekord, Rang, „von N“) mit einem unabhängig berechneten Rang (erste Zeile gleichen Werts in
 * der sortierten Liste). Prüft: jeder erwartete Eintrag steht drin, keiner zu viel, Ära-Ansicht hat je Jahrzehnt Einträge,
 * Klick springt zu Statistik › Rekorde mit hervorgehobener Zeile. Zählt pageerror.
 */
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'), { pathToFileURL } = require('url');
const A = process.argv.slice(2), BILD = (A.find(a => a.startsWith('--bild=')) || '').slice(7), [DATEI, QUELLE = 'all'] = A.filter(a => !a.startsWith('--'));
(async () => {
    const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1300, height: 1100 } }); p.setDefaultTimeout(300000);
    let fehler = 0; p.on('pageerror', e => { fehler++; console.log('pageerror', e.message); });
    await p.goto(pathToFileURL(path.resolve(__dirname, '..', 'index.html')).href); await p.waitForTimeout(3000);
    const kandidaten = await p.evaluate(async ([t, q]) => { window.alert = () => {}; window.confirm = () => true;
        await _importNdjson(new File([t], 'x.json')); stATSSource = q;
        const s = await _scanAllRaces(q, () => {}); _recordsCache.set(q, s);
        const aus = [], gesehen = new Set();
        const nimm = (scope, r) => { const k = scope + '|' + r.key; if (gesehen.has(k)) return; gesehen.add(k); aus.push({ scope, key: r.key, name: r.name }); };
        for (const id of ['poles', 'winStreak', 'winRate', 'hattrick', 'youngWin', 'teamWins', 'teamWinRate', 'oneTwo']) {
            const def = s.defs.find(d => d.id === id); if (!def) continue; let rows = s.results.all[id] || [];
            if (def.minDen) rows = rows.filter(r => r._den >= def.minDen);
            if (rows[0]) nimm(def.scope === 'team' ? 'team' : 'driver', rows[0]); if (rows[3]) nimm(def.scope === 'team' ? 'team' : 'driver', rows[3]);
        }
        return aus.slice(0, 10);
    }, [fs.readFileSync(DATEI, 'utf8'), QUELLE]);
    let geprueft = 0, zeilen = 0;
    for (const k of kandidaten) {
        const r = await p.evaluate(async k => {
            if (k.scope === 'team') await openTeamProfile(k.name); else await openDriverProfile(k.key);
            const modal = document.getElementById(k.scope === 'team' ? 'teamProfileModal' : 'driverProfileModal');
            const knopf = [...modal.querySelectorAll('button')].find(x => x.textContent.includes('🏅 Rekorde')); if (!knopf) return { fehlt: 'Knopf' };
            _rekSteck.ansicht = 'allzeit'; knopf.click();
            const panel = knopf.nextElementSibling; for (let i = 0; i < 100 && !panel.querySelector('[onclick^="rekordSprung"]') && !/Kein Rekord/.test(panel.innerText); i++) await new Promise(r => setTimeout(r, 100));
            const ist = [...panel.querySelectorAll('[onclick^="rekordSprung"]')].map(z => { const m = z.getAttribute('onclick').match(/'([^']+)','([^']+)'/); const t = z.innerText;
                return { id: m[1], dek: m[2], lauf: (t.match(/▶ (läuft|aktuell \d+ seit \d+)/) || [])[1] || '', rang: /Rekord\s*\n?\s*von/.test(t) ? 1 : +((t.match(/Platz (\d+)/) || [])[1] || 0), von: +((t.match(/von (\d+)/) || [])[1] || 0) }; });
            // Erwartung unabhaengig: Rang = Index der ersten Zeile mit gleichem Wert + 1
            const wer = JSON.parse(decodeURIComponent(panel.dataset.wer)), s = _recordsCache.get(stATSSource), soll = [];
            for (const def of s.defs) { if (def.hidden || def.scope !== wer.scope) continue;
                let rows = s.results.all[def.id] || []; if (def.minDen && !_recIgnoreThr[def.id]) rows = rows.filter(x => x._den >= def.minDen);
                const i = rows.findIndex(x => wer.keys.includes(String(x.key)) || _nrm(x.name || '') === wer.name); if (i < 0) continue;
                const rang = rows.findIndex(x => x.value === rows[i].value) + 1;
                if (rang === 1 || (!def.neg && rang <= 10)) soll.push({ id: def.id, rang, von: rows.length }); }
            // Laufende Serien: Kennzeichen nur bei kind 'streak', nur wenn der Scan eine offene Serie ab 2 führt
            const _akt = _recordActiveSet(wer.scope === 'team'), aktiv = _serienOffen() && (wer.keys.some(k => _akt.has(k)) || _akt.has('n:' + wer.name));
            const laufFehler = [];
            for (const z of ist) { const def = s.defs.find(d => d.id === z.id); let rows = s.results.all[z.id] || [];
                const row = rows.find(x => wer.keys.includes(String(x.key)) || _nrm(x.name || '') === wer.name);
                const soll = def.kind === 'streak' && aktiv && row && row.run >= 2 ? (row.run === row.value && row.runFrom === row.from ? 'läuft' : 'aktuell ' + row.run + ' seit ' + row.runFrom) : '';
                if (soll !== z.lauf) laufFehler.push(z.id + ' ist "' + z.lauf + '" soll "' + soll + '"'); }
            // Ära-Ansicht
            _rekSteck.ansicht = 'aera'; await _rekPanel(panel, wer);
            const aera = [...panel.querySelectorAll('.font-bold.mt-2')].map(x => x.innerText.trim());
            _rekSteck.ansicht = 'allzeit'; await _rekPanel(panel, wer);
            return { name: wer.anzeige, ist, soll, aera, laufFehler, lauf: ist.filter(z => z.lauf).map(z => z.id + ' ' + z.lauf) };
        }, k);
        if (r.fehlt) { console.log(`${k.name}: ${r.fehlt} fehlt ✗`); fehler++; continue; }
        const key = e => e.id + ':' + e.rang + '/' + e.von;
        const istS = new Set(r.ist.map(key)), sollS = new Set(r.soll.map(key));
        const fehlt = [...sollS].filter(x => !istS.has(x)), zuviel = [...istS].filter(x => !sollS.has(x));
        geprueft++; zeilen += r.ist.length; fehler += r.laufFehler.length + fehlt.length + zuviel.length + (r.soll.length && !r.aera.length ? 1 : 0);
        console.log(`${k.scope === 'team' ? 'Team ' : ''}${r.name}: ${r.ist.length} Zeilen, Ära ${r.aera.join(' ') || '–'}${r.lauf.length ? ' ▶ ' + r.lauf.join('; ') : ''}${r.laufFehler.length ? ' ✗ Serie ' + r.laufFehler.join('; ') : ''}${fehlt.length || zuviel.length ? ' ✗ fehlt ' + fehlt.join(',') + ' zuviel ' + zuviel.join(',') : ' ✓'}`);
        await p.evaluate(k => { try { k.scope === 'team' ? closeTeamProfile() : closeDriverProfile(); } catch (e) {} }, k);
    }
    // Sprung: ersten Kandidaten öffnen, ersten Eintrag anklicken
    const sprung = await p.evaluate(async k => {
        if (k.scope === 'team') await openTeamProfile(k.name); else await openDriverProfile(k.key);
        const modal = document.getElementById(k.scope === 'team' ? 'teamProfileModal' : 'driverProfileModal');
        const knopf = [...modal.querySelectorAll('button')].find(x => x.textContent.includes('🏅 Rekorde')); knopf.click();
        const panel = knopf.nextElementSibling; for (let i = 0; i < 100 && !panel.querySelector('[onclick^="rekordSprung"]'); i++) await new Promise(r => setTimeout(r, 100));
        const z = panel.querySelector('[onclick^="rekordSprung"]'); const id = z.getAttribute('onclick').match(/'([^']+)'/)[1]; z.click();
        await new Promise(r => setTimeout(r, 400));
        const karte = document.getElementById('rek-' + id);
        return { tab: currentTab, sub: stATSSubTab, karte: !!karte, markiert: !!(karte && karte.querySelector('[style*="outline"]')), modalZu: modal.style.display === 'none' };
    }, kandidaten[0]);
    const ok = sprung.tab === 'stATS' && sprung.sub === 'records' && sprung.karte && sprung.markiert && sprung.modalZu;
    console.log(`Sprung: ${JSON.stringify(sprung)} ${ok ? '✓' : '✗'}`); if (!ok) fehler++;
    if (BILD) { await p.evaluate(async k => { _recMarkieren = null; if (k.scope === 'team') await openTeamProfile(k.name); else await openDriverProfile(k.key);
        const modal = document.getElementById(k.scope === 'team' ? 'teamProfileModal' : 'driverProfileModal');
        [...modal.querySelectorAll('button')].find(x => x.textContent.includes('🏅 Rekorde')).click(); }, kandidaten[0]); await p.waitForTimeout(800); await p.screenshot({ path: BILD }); }
    console.log(`${geprueft} Steckbriefe, ${zeilen} Zeilen — ${fehler ? fehler + ' Fehler ❌' : '0 Fehler ✅'}`);
    await b.close(); process.exit(fehler ? 1 : 0);
})();
