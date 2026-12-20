/**
 * konstrukteurs-matrix.js — Konstrukteurs-Ansicht im Saisonverlauf gegen die Fahrer-Matrix (Browser, 20.12.2026)
 *
 *   node tests/konstrukteurs-matrix.js <Spielstand.json | Startjahr> [Jahr …] [--bild=Datei.png]
 *
 * Je Saison und Rennen: jede Konstrukteurszelle steht als echtes Ergebnis in derselben Spalte der Fahrer-Matrix,
 * der beste Platz je Rennen ist in beiden Ansichten gleich, Spaltenzahl gleich, Hinweis oben vorhanden,
 * Punkte = Konstrukteurswertung, kein pageerror.
 */
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'), { pathToFileURL } = require('url');
const A = process.argv.slice(2), BILD = (A.find(a => a.startsWith('--bild=')) || '').slice(7), [QUELLE = '1984', ...JAHRE] = A.filter(a => !a.startsWith('--'));
(async () => {
    const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1300, height: 1100 } }); p.setDefaultTimeout(300000);
    let fehler = 0; p.on('pageerror', e => { fehler++; console.log('pageerror', e.message); });
    await p.goto(pathToFileURL(path.resolve(__dirname, '..', 'index.html')).href); await p.waitForTimeout(3000);
    const text = /\.json$/.test(QUELLE) ? fs.readFileSync(QUELLE, 'utf8') : null;
    const jahre = await p.evaluate(async ([t, j]) => { window.alert = () => {}; window.confirm = () => true;
        if (t) await _importNdjson(new File([t], 'x.json')); else { initFromYear(+j); simulateSeasonRaces(); }
        return t ? (GAME_STATE.history || []).map(h => h.year) : [GAME_STATE.currentYear]; }, [text, QUELLE]);
    let saisons = 0, zellen = 0, ausgeblendet = 0;
    const liste = JAHRE.length ? JAHRE.map(Number) : jahre;
    for (const y of liste) {
        const r = await p.evaluate(async y => {
            currentTab = 'standings'; standingsSubTab = 'matrix'; await switchToYear(y); await new Promise(r => setTimeout(r, 250));
            const lies = () => { const tab = [...document.querySelectorAll('.mx-rumpf table')][0]; if (!tab) return null;
                return { n: tab.tHead.rows[0].cells.length, reihen: [...tab.tBodies[0].rows].filter(tr => tr.style.display !== 'none')
                    .map(tr => ({ name: tr.cells[0].innerText.replace(/^\s*\d+\s*/, '').trim(), z: [...tr.cells].slice(1, -1).map(c => c.textContent.trim()), wer: [...tr.cells].slice(1, -1).map(c => (c.title.split(' · ')[1] || '').replace(/ \(bestes von.*$/, '')), pkt: tr.cells[tr.cells.length - 1].textContent.trim() })) }; };
            matrixArt = 'fahrer'; renderContent(); const f = lies();
            matrixArt = 'teams'; renderContent(); const k = lies();
            const hinweis = /nur das\s+beste Ergebnis/.test(document.getElementById('content')?.innerText || document.body.innerText);
            const isH = viewingHistoricalYear && historicalViewData;
            const ts = isH ? historicalViewData.teamStandings : GAME_STATE.teamStandings;
            const pkt = {}; for (const t of Object.values(ts || {})) pkt[String(t.name).toLowerCase()] = String(t.points);
            matrixArt = 'fahrer';
            return { f, k, hinweis, pkt };
        }, y);
        if (!r || !r.f || !r.k) { console.log(`${y}: keine Tabelle`); fehler++; continue; }
        saisons++; const funde = [];
        if (r.f.n !== r.k.n) funde.push(`Spalten ${r.f.n} ≠ ${r.k.n}`);
        if (!r.hinweis) funde.push('Hinweis fehlt');
        const num = v => /^\d+$/.test(v) ? +v : null;
        for (let c = 0; c < r.f.n - 2; c++) {
            const fSp = r.f.reihen.map(x => x.z[c]).filter(Boolean), kSp = r.k.reihen.map(x => x.z[c]).filter(Boolean);
            zellen += kSp.length;
            const fahrerNamen = new Set(r.f.reihen.map(x => x.name.split('\n')[0].trim()));
            for (const x of r.k.reihen) { const v = x.z[c]; if (!v || fSp.includes(v)) continue;
                // Fahrer ohne jedes Ergebnis der Saison (nur DNS/DNQ) blendet die Fahrer-Matrix im Archiv aus (bekannte Lücke, kein Fehler dieser Ansicht)
                if (/^(DNS|DNQ|DNPQ|WD|EX)$/.test(v) && x.wer[c] && ![...fahrerNamen].some(n => n.includes(x.wer[c]))) { ausgeblendet++; continue; }
                funde.push(`R${c + 1}: „${v}“ (${x.wer[c]}) steht nicht in der Fahrer-Matrix`); }
            const bf = Math.min(...fSp.map(num).filter(v => v !== null)), bk = Math.min(...kSp.map(num).filter(v => v !== null));
            if (isFinite(bf) && bf !== bk) funde.push(`R${c + 1}: bester Platz Fahrer ${bf}, Konstrukteure ${bk}`);
        }
        for (const z of r.k.reihen) { const soll = r.pkt[z.name.toLowerCase()]; if (soll !== undefined && soll !== z.pkt) funde.push(`${z.name}: Punkte ${z.pkt} statt ${soll}`); }
        console.log(`${y}: ${r.k.reihen.length} Konstrukteure, ${r.f.reihen.length} Fahrerzeilen${funde.length ? ' ✗ ' + funde.slice(0, 4).join(' · ') : ' ✓'}`);
        fehler += funde.length;
    }
    if (BILD) { await p.evaluate(async y => { matrixArt = 'teams'; await switchToYear(y); renderContent(); }, liste[liste.length - 1]); await p.waitForTimeout(400); await p.screenshot({ path: BILD }); }
    console.log(`${saisons} Saisons, ${zellen} Konstrukteurszellen${ausgeblendet ? `, ${ausgeblendet} davon von Fahrern, die die Fahrer-Matrix ausblendet (nur DNS/DNQ)` : ''} — ${fehler ? fehler + ' Fehler ❌' : '0 Fehler ✅'}`);
    await b.close(); process.exit(fehler ? 1 : 0);
})();
