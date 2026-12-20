/**
 * ausfaelle-real.js — reale Ausfälle vor dem Spielstart: Anzeige und Übernahme in die erste Saison (Browser, 20.12.2026)
 *
 *   node tests/ausfaelle-real.js [--bild=Ordner]
 *
 * 1. Anzeige (Start 2025): in jeder historischen Saison steht jeder Fall aus data/ausfaelle-real.js in der Ereignis-Karte, Fahrer und
 *    Vertreter tragen in der Meldeliste ihr Abzeichen, der Steckbrief nennt den Fall in der Karriere-Historie.
 * 2. Übernahme: Startjahre mit laufendem Ausfall je 4×, der Verletzte fährt vor der realen Rückkehr kein Rennen (Meldung zählt) und ist danach gesund.
 */
const { chromium } = require('playwright'); const path = require('path'), { pathToFileURL } = require('url');
const BILD = (process.argv.find(a => a.startsWith('--bild=')) || '').slice(7);
(async () => {
    const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1300, height: 1100 } }); p.setDefaultTimeout(300000);
    let fehler = 0; p.on('pageerror', e => { fehler++; console.log('pageerror', e.message); });
    await p.goto(pathToFileURL(path.resolve(__dirname, '..', 'index.html')).href); await p.waitForTimeout(3000);
    const bild = async n => { if (BILD) await p.screenshot({ path: path.join(BILD, n + '.png'), fullPage: true }); };
    const r = await p.evaluate(async () => {
        window.alert = () => {}; window.confirm = () => true; initFromYear(2025);
        const funde = []; let faelle = 0, marken = 0, vert = 0, akten = 0;
        for (const y of Object.keys(REAL_AUSFAELLE).map(Number)) {
            currentTab = 'overview'; await switchToYear(y); renderContent();
            const t = document.createElement('div'); t.innerHTML = renderHistoricalOverview();
            const zeilen = [...t.querySelectorAll('.flex.items-center.justify-between.text-sm')];
            const zeile = id => zeilen.find(z => z.querySelector(`.driver-link[onclick="openDriverProfile('${id}')"]`));
            const karte = [...t.querySelectorAll('.card')].find(c => /Saison-Events/.test(c.textContent)), k = karte ? karte.textContent : '';
            for (const f of REAL_AUSFAELLE[y]) {
                faelle++;
                if (!k.includes(_realName(f.id)) || !k.includes(realAusfallText(f))) funde.push(`${y} ${f.id}: fehlt in der Ereignis-Karte`);
                const z = zeile(f.id); if (z && /[✝✚⛔]|❤️‍🩹/.test(z.textContent)) marken++; else if (z || (HIST_SEASONS[f.id] || []).some(s => s[0] === y)) funde.push(`${y} ${f.id}: ${z ? 'ohne Abzeichen' : 'nicht in der Meldeliste'}`);
                for (const v of f.v || []) { const w = zeile(v); if (w && /vertritt|ersetzt/.test(w.textContent)) vert++; else funde.push(`${y} ${v}: Vertreter ${w ? 'ohne V' : 'nicht in der Meldeliste'}`); }
            }
        }
        await switchToYear(2025);
        for (const [id, wort] of [['felipe-massa', 'R11–R17'], ['ayrton-senna', 'tödlich verunglückt'], ['mika-salo', 'vertritt'], ['niki-lauda', 'verletzt'], ['juan-manuel-fangio', 'fehlte R3–R8, zurück ab R1 1953'], ['robert-kubica', 'fehlte R1–R19']]) {
            await openDriverProfile(id); await new Promise(r => setTimeout(r, 300)); const s = document.getElementById('driverProfileBody').textContent; if (s.includes(wort)) akten++; else funde.push(`Steckbrief ${id}: „${wort}“ fehlt (${s.length} Zeichen)`); closeDriverProfile();
        }
        return { faelle, marken, vert, akten, funde };
    });
    r.funde.slice(0, 40).forEach(f => console.log(f)); fehler += r.funde.length;
    console.log(`Anzeige: ${r.faelle} Fälle, ${r.marken} mit Abzeichen, ${r.vert} Vertreter, ${r.akten} von 6 Steckbriefen`);
    if (BILD) {
        for (const y of [1994, 1982, 2009]) { await p.evaluate(async y => { currentTab = 'overview'; await switchToYear(y); renderContent(); window.scrollTo(0, 0); }, y); await p.waitForTimeout(400); await bild('ausfaelle-' + y); }
        await p.evaluate(() => openDriverProfile('felipe-massa')); await p.waitForTimeout(400); await bild('ausfaelle-massa'); await p.evaluate(() => closeDriverProfile());
    }
    for (const [y, id, ab] of [[1965, 'peter-arundell', 99], [1966, 'peter-arundell', 2], [1979, 'vittorio-brambilla', 13], [1981, 'jean-pierre-jabouille', 2], [1995, 'pedro-lamy', 10]]) {
        const u = await p.evaluate(([y, id, ab]) => { let da = 0, frueh = 0, krank = 0, meld = 0;
            for (let n = 0; n < 4; n++) { initFromYear(y); const d = [...GAME_STATE.drivers, ...GAME_STATE.reservePool].find(x => x.histId === id); if (!d) continue;
                if (d.status === 'injured') da++; simulateSeasonRaces();
                GAME_STATE.results.forEach((r, i) => { if (JSON.stringify([r.results, r.dnq, r.dnpq, r.dns]).includes(`"${d.id}"`)) { meld++; if (i + 1 < ab) frueh++; } });
                if (ab < 99 && d.status === 'injured') krank++; }
            return { da, frueh, krank, meld }; }, [y, id, ab]);
        if (u.frueh || u.krank || !u.da) fehler++;
        console.log(`Start ${y} ${id}: ${u.da}× verletzt übernommen, zu früh gefahren ${u.frueh}, am Ende noch verletzt ${u.krank}, Meldungen ${u.meld}`);
        if (BILD && y === 1965) { await p.evaluate(async () => { initFromYear(1965); currentTab = 'overview'; await switchToYear(1965); renderContent(); window.scrollTo(0, 0); }); await p.waitForTimeout(400); await bild('ausfaelle-start1965'); }
    }
    console.log(fehler ? `❌ ${fehler} Fehler` : '✅ keine Fehler'); await b.close(); process.exit(fehler ? 1 : 0);
})();
