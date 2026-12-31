/**
 * historie-poles.js — Spalten Siege/Podien/Poles in Fahrer- und Team-Historie (Browser, 31.12.2026)
 *   node tests/historie-poles.js <Spielstand.json> <Namensteil Fahrer> [Bildordner]
 * Druckt die Poles aus den archivierten Quali-Ergebnissen neben den angezeigten Zeilen (Fahrer, Hamilton mit echten
 * Jahren, Team), dazu die Tabellenbreite bei 1300 und 390 px (Inhalt/Platz) und pageerror.
 */
'use strict';
const { chromium } = require('playwright'), path = require('path'), fs = require('fs'), { pathToFileURL } = require('url');
const [DATEI, NAME, BILD] = process.argv.slice(2);
(async () => {
    const text = fs.readFileSync(DATEI, 'utf8'), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1300, height: 1000 } }); p.setDefaultTimeout(90000);
    let fehler = 0; p.on('pageerror', e => { fehler++; console.log('pageerror', e.message); });
    await p.goto(pathToFileURL(path.resolve(__dirname, '..', 'index.html')).href); await p.waitForTimeout(3000);
    const lies = (art, id) => p.evaluate(async ([art, id]) => {
        await (art === 'team' ? openTeamProfile(id) : openDriverProfile(id)); await new Promise(r => setTimeout(r, 1500));
        const t = [...document.querySelectorAll(`#${art}ProfileModal table`)].find(x => x.tHead && /Pod[\s\S]*Pole/.test(x.tHead.innerText));
        if (!t) return null; t.scrollIntoView({ block: 'center' });
        return { kopf: [...t.tHead.rows[0].cells].map(c => c.innerText).join('|'), breite: t.scrollWidth + '/' + t.parentElement.clientWidth,
            zeilen: [...t.tBodies[0].rows].slice(0, 9).map(r => [...r.cells].map(c => c.innerText.trim().replace(/\s+/g, ' ')).join('|')) };
    }, [art, id]);
    const ids = await p.evaluate(async ([t, name]) => {
        window.alert = () => {}; window.confirm = () => true; await _importNdjson(new File([t], 'x.json'));
        const alle = [...GAME_STATE.drivers, ...GAME_STATE.reservePool], d = alle.find(x => x.name.includes(name));
        return { id: d.id, team: d.team };
    }, [text, NAME]);
    for (const z of text.split('\n').filter(Boolean)) { const r = JSON.parse(z); if (r._t !== 'season') continue;
        const erste = Object.values(r.d.qualifyingResults || {}).map(x => [x.ri, (x.res.find(e => e.p === 1) || {}).d]), je = {};
        for (const [ri, d] of erste) { const ra = Object.values(r.d.results).find(x => x.ri === ri) || {}, e = (ra.res || []).find(x => x.d === d), t = e ? e.tmn : (ra.tms || {})[d] + ' (DNS)'; je[t] = (je[t] || 0) + 1; }
        console.log('Archiv', r.d.year, NAME, erste.filter(x => x[1] === ids.id).length, '· Teams', JSON.stringify(je)); }
    for (const breite of [1300, 390]) { await p.setViewportSize({ width: breite, height: 1000 });
        for (const [art, id, n] of [['driver', ids.id, 'fahrer'], ['driver', 'lewis-hamilton', 'hamilton'], ['team', ids.team, 'team']]) {
            console.log(breite, n, JSON.stringify(await lies(art, id), null, breite === 1300 ? 1 : 0));
            if (BILD) await p.screenshot({ path: path.join(BILD, `historie-${breite}-${n}.png`) });
            await p.evaluate(() => { closeDriverProfile(); closeTeamProfile(); }); } }
    console.log('pageerror', fehler); await b.close();
})();
