/**
 * saisonverlauf-matrix.js — Aufklappung und Rundennummern der Saisonverlauf-Matrix im Saison-Tab (Browser, 20.12.2026)
 *
 *   node tests/saisonverlauf-matrix.js <Spielstand.json | Startjahr> [Jahr …] [--bild=Ordner]
 *
 * Ohne Jahresliste alle Archivsaisons des Standes; bei einem Startjahr werden alle Rennen gefahren und die laufende Saison geprüft.
 * Je Fahrer mit mehreren Teams: die Teamzeilen ergeben zusammen genau die Sammelzeile, kein Rennen doppelt, keins verloren, Umschalten hin und zurück.
 */
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'), { pathToFileURL } = require('url');
const A = process.argv.slice(2), BILD = (A.find(a => a.startsWith('--bild=')) || '').slice(7), [QUELLE = '1984', ...JAHRE] = A.filter(a => !a.startsWith('--'));
(async () => {
    const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1300, height: 1100 } }); p.setDefaultTimeout(300000);
    let fehler = 0; p.on('pageerror', e => { fehler++; console.log('pageerror', e.message); });
    await p.goto(pathToFileURL(path.resolve(__dirname, '..', 'index.html')).href); await p.waitForTimeout(3000);
    const text = /\.json$/.test(QUELLE) ? fs.readFileSync(QUELLE, 'utf8') : null;
    const jahre = await p.evaluate(async ([t, j]) => { window.alert = () => {}; window.confirm = () => true;
        if (t) await _importNdjson(new File([t], 'x.json')); else { initFromYear(+j); simulateSeasonRaces(); }   // nicht simulateNextRace: öffnet ohne Voreinstellung nur das Auswahlfenster
        return t ? (GAME_STATE.history || []).map(h => h.year) : [GAME_STATE.currentYear]; }, [text, QUELLE]);
    let fahrer = 0, mehr = 0;
    for (const y of JAHRE.length ? JAHRE.map(Number) : jahre) {
        const r = await p.evaluate(async y => {
            currentTab = 'standings'; standingsSubTab = 'matrix'; await switchToYear(y); await new Promise(r => setTimeout(r, 250)); renderContent();
            const tab = [...document.querySelectorAll('table')].find(t => t.querySelector('.matrix-drv')); if (!tab) return null;
            const z = tr => [...tr.cells].slice(1, -1).map(c => c.textContent.trim()), funde = [];
            const kopf = [...tab.tHead.rows[0].cells].slice(1, -1).map(c => parseInt(c.innerText, 10));
            // Seit 20.12.2026 steht auch das Indy 500 in der Matrix: die Nummern laufen lückenlos
            if (kopf.some((n, i) => n !== i + 1)) funde.push('Nummern ' + kopf.join(','));
            // Mitwandernder Kopf: oben angeheftet und spaltengleich mit dem Original, auch waagerecht verschoben
            const mk = document.querySelector('.mx-kopf'), mr = document.querySelector('.mx-rumpf');
            window.scrollTo(0, mr.getBoundingClientRect().top + scrollY + 200); mr.scrollLeft = 60; await new Promise(r => setTimeout(r, 120));
            const lage = e => [...e.querySelectorAll('thead th')].map(x => x.getBoundingClientRect().left), la = lage(mk), lb = lage(mr);
            if (Math.abs(mk.getBoundingClientRect().top) > 1 || la.length !== lb.length || la.some((v, i) => Math.abs(v - lb[i]) > 1)) funde.push('Kopfzeile versetzt');
            mr.scrollLeft = 0; window.scrollTo(0, 0);
            const haupt = [...tab.tBodies[0].rows].filter(tr => tr.querySelector('.matrix-drv') && !tr.classList.contains('smSub'));
            const gruppen = haupt.filter(tr => /smG/.test(tr.className));
            for (const h of gruppen) {
                const nr = h.className.match(/smG(\d+)/)[1], name = h.querySelector('.matrix-drv-name').textContent;
                const sub = [...tab.querySelectorAll(`.smG${nr}.smSub`)], soll = z(h), ist = sub.map(z);
                soll.forEach((v, i) => { const l = ist.map(x => x[i]).filter(Boolean); if (l.length !== (v ? 1 : 0) || (v && l[0] !== v)) funde.push(`${name} Rennen ${i + 1}: Soll ${v || '–'}, Teamzeilen ${l.join('/') || '–'}`); });
                ist.forEach((x, i) => { if (!x.some(Boolean)) funde.push(`${name}: leere Teamzeile ${i + 1}`); });
                const zu = () => [h, ...sub].map(t => t.offsetHeight > 0 ? 1 : 0).join('');
                const v0 = zu(); toggleSaisonMatrixZeile(+nr); const v1 = zu(); toggleSaisonMatrixZeile(+nr); const v2 = zu();
                if (v0 !== '1' + '0'.repeat(sub.length) || v1 !== '0' + '1'.repeat(sub.length) || v2 !== v0) funde.push(`${name}: Umschalten ${v0} ${v1} ${v2}`);
            }
            return { n: haupt.length, m: gruppen.length, funde, erste: gruppen.slice(0, 2).map(g => +g.className.match(/smG(\d+)/)[1]) };
        }, y);
        if (!r) { console.log(y, 'keine Matrix'); fehler++; continue; }
        fahrer += r.n; mehr += r.m; fehler += r.funde.length; r.funde.slice(0, 5).forEach(f => console.log(y, f));
        if (BILD) {
            await p.evaluate(l => l.forEach(g => toggleSaisonMatrixZeile(g)), r.erste); await p.screenshot({ path: path.join(BILD, `matrix-${y}.png`), fullPage: true });
            await p.setViewportSize({ width: 390, height: 844 }); await p.screenshot({ path: path.join(BILD, `matrix-${y}-mobil.png`), fullPage: true }); await p.setViewportSize({ width: 1300, height: 1100 });
        }
    }
    console.log(`${fahrer} Fahrerzeilen, ${mehr} mit mehreren Teams, ${fehler} Fehler ${fehler ? '❌' : '✅'}`); await b.close(); process.exit(fehler ? 1 : 0);
})();
