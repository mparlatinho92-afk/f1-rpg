/**
 * dev-modus.js — Dev-Karte im Fahrer-Steckbrief (Browser, 22.12.2026)
 *
 *   node tests/dev-modus.js <Spielstand.json> [--bild=Datei.png]
 *
 * Lädt index.html (Dev-Modus an, weil data/*.js per src geladen werden), nimmt den ersten aktiven Fahrer mit Bewertung,
 * setzt über die Karte Bewertung, Ansehen und Vertrag und prüft: evaluateDriverPerformance liefert den gesetzten Wert,
 * reputation/contractEnd stehen, im Steckbrief stehen 3 Vermerke „🛠 Dev“ (Saisonbewertung, Ansehen, Vertrag bis) plus die in der
 * Karte, Saisonende-Score (updateDriverCareerScores) übernimmt den Wert, Zurücksetzen stellt Ansehen und Vertrag wieder her.
 * Ungültige Eingaben (außerhalb 0–100 bzw. Jahr…Jahr+10) werden abgewiesen. Zählt pageerror.
 */
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'), { pathToFileURL } = require('url');
const A = process.argv.slice(2), BILD = (A.find(a => a.startsWith('--bild=')) || '').slice(7), [DATEI] = A.filter(a => !a.startsWith('--'));
(async () => {
    const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1300, height: 1400 } }); p.setDefaultTimeout(300000);
    let fehler = 0; p.on('pageerror', e => { fehler++; console.log('pageerror', e.message); });
    await p.goto(pathToFileURL(path.resolve(__dirname, '..', 'index.html')).href); await p.waitForTimeout(3000);
    const r = await p.evaluate(async t => {
        const meld = []; window.alert = m => meld.push(m); window.confirm = () => true;
        await _importNdjson(new File([t], 'x.json'));
        const d = GAME_STATE.drivers.find(x => (!x.status || x.status === 'active') && x.team && !x._lifetimeContract && evaluateDriverPerformance(x.id));
        if (!d) return { fehlt: 'kein aktiver Fahrer mit Bewertung' };
        const jahr = GAME_STATE.currentYear, vorher = { score: evaluateDriverPerformance(d.id).score, rep: d.reputation, vertrag: d.contractEnd };
        const warte = () => new Promise(r => setTimeout(r, 400));
        const setze = async (feld, wert) => { document.getElementById(`dev-${feld}-${d.id}`).value = wert; devSetzen(d.id, feld); await warte(); };
        await openDriverProfile(d.id); await warte(); meld.length = 0;
        const karteDa = !!document.getElementById(`dev-score-${d.id}`);
        // ungültig
        await setze('score', 140); await setze('vertrag', jahr - 1);
        const abgewiesen = meld.length === 2 && !d._dev;
        const ziel = { score: vorher.score > 50 ? 12 : 88, rep: (vorher.rep ?? 50) > 50 ? 15 : 85, vertrag: jahr + 4 };
        await setze('score', ziel.score); await setze('rep', ziel.rep); await setze('vertrag', ziel.vertrag);
        const modal = document.getElementById('driverProfileModal');
        const marken = (modal.innerHTML.match(/🛠 Dev</g) || []).length;
        const nach = { score: evaluateDriverPerformance(d.id).score, rep: d.reputation, vertrag: d.contractEnd, saison: saisonBewertung(d, jahr) };
        // Saisonende-Pfad: careerScores bekommt den gesetzten Wert
        const kopie = JSON.parse(JSON.stringify(d.careerScores || []));
        updateDriverCareerScores();
        const karriere = (d.careerScores || []).find(s => s.year === jahr)?.score;
        d.careerScores = kopie;
        devZuruecksetzen(d.id, 'score'); devZuruecksetzen(d.id, 'rep'); devZuruecksetzen(d.id, 'vertrag'); await warte();
        const zurueck = { score: evaluateDriverPerformance(d.id).score, rep: d.reputation, vertrag: d.contractEnd, dev: d._dev };
        await setze('rep', ziel.rep);   // für das Bild
        return { name: d.name, jahr, IST_ENTWICKLUNG, karteDa, abgewiesen, vorher, ziel, nach, karriere, marken, zurueck,
            markenNachReset: (modal.innerHTML.match(/🛠 Dev</g) || []).length };
    }, fs.readFileSync(DATEI, 'utf8'));
    if (r.fehlt) { console.log(r.fehlt, '✗'); process.exit(1); }
    const pruef = (ok, text) => { console.log((ok ? '✓ ' : '✗ ') + text); if (!ok) fehler++; };
    console.log(`${r.name} (${r.jahr}): vorher ${JSON.stringify(r.vorher)} · Ziel ${JSON.stringify(r.ziel)}`);
    pruef(r.IST_ENTWICKLUNG, 'Dev-Modus in index.html an');
    pruef(r.karteDa, 'Dev-Karte im Steckbrief');
    pruef(r.abgewiesen, 'ungültige Eingaben abgewiesen');
    pruef(r.nach.score === r.ziel.score && r.nach.saison === r.ziel.score, `Bewertung gilt (evaluate ${r.nach.score}, saisonBewertung ${r.nach.saison})`);
    pruef(r.nach.rep === r.ziel.rep && r.nach.vertrag === r.ziel.vertrag, `Ansehen ${r.nach.rep}, Vertrag bis ${r.nach.vertrag}`);
    pruef(r.karriere === r.ziel.score, `Saisonende-Score übernimmt den Wert (${r.karriere})`);
    pruef(r.marken >= 8, `Vermerke 🛠 Dev im Steckbrief: ${r.marken} (5 Anzeigen + 3 in der Karte)`);
    pruef(r.zurueck.score === r.vorher.score && r.zurueck.rep === r.vorher.rep && r.zurueck.vertrag === r.vorher.vertrag && !r.zurueck.dev,
        `Zurücksetzen stellt her: ${JSON.stringify(r.zurueck)}`);
    if (BILD) { const k = await p.$('[id^="dev-rep-"]'); const c = k && await k.evaluateHandle(e => e.closest('.card')); if (c) { await c.scrollIntoViewIfNeeded(); await c.screenshot({ path: BILD }); } console.log('Bild:', BILD); }
    console.log(`pageerror: ${fehler ? 'siehe oben' : 0} · Fehler gesamt: ${fehler}`);
    await b.close(); process.exit(fehler ? 1 : 0);
})();
