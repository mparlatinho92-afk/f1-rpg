/**
 * rekorde-filter.js — prüft Rekorde-Tab und All-Time-Tabellen im echten Browser.
 *
 *   node tests/rekorde-filter.js --stand <export.json> [--bilder <ordner>]   Spielstand (NDJSON-Export)
 *   node tests/rekorde-filter.js [startjahr=1984] [saisons=3] [--bilder <ordner>]
 *
 * Prüft: „Nur aktive" lässt nur Fahrer/Teams des laufenden Kaders durch; laufende Serien gegen eine
 * getrennt geschriebene Zählung aus den Rohdaten; umgekehrte Reihenfolge; Konstrukteurstitel je Team =
 * Summe der Weltmeister-Liste; keine doppelten Team-Zeilen; neue Saisons legen keinen zweiten
 * Team-Eintrag ohne Rennen an. Dazu pageerror.
 */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url');
const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const STAND = arg('--stand'), BILDER = arg('--bilder');
const zahlen = process.argv.slice(2).filter(a => /^\d+$/.test(a)).map(Number);
const START = zahlen[0] || 1984, SAISONS = zahlen[1] || 3;

(async () => {
    const browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1300, height: 1000 } });
    const fehler = [];
    page.on('pageerror', e => fehler.push(e.message));
    await page.goto(pathToFileURL(path.join(__dirname, '..', 'index.html')).href, { waitUntil: 'load' });
    await page.waitForTimeout(2500);
    const r = await page.evaluate(async ({ text, START, SAISONS }) => {
        window.alert = () => {}; window.confirm = () => true;
        const pause = ms => new Promise(z => setTimeout(z, ms));
        if (text) await _importNdjson(new File([text], 'stand.json')); else initFromYear(START);
        const vorher = new Set(Object.keys(GAME_STATE.allTimeStATS.teams));
        for (let s = 0; s < (text ? 1 : SAISONS); s++) { simulateSeasonRaces(); processSeasonEndEvents(); startNewSeason(); await pause(400); }
        for (let i = 0; i < 3; i++) selectRaceMode('classic');
        await pause(300);
        document.querySelectorAll('[id$=Modal]').forEach(m => m.style.display = 'none');
        const out = { probleme: [], neueLeere: Object.entries(GAME_STATE.allTimeStATS.teams).filter(([k, t]) => !vorher.has(k) && !t.races).map(([k]) => k) };
        if (out.neueLeere.length) out.probleme.push('neuer Team-Eintrag ohne Rennen: ' + out.neueLeere);

        currentTab = 'stATS'; setStATSSubTab('records'); setRecordSource('sim'); await startRecordScan();
        const scan = _recordsCache.get('sim');

        // Gegenzählung aus den Rohdaten: je Fahrer bzw. Team rückwärts bis zum ersten Rennen ohne Treffer
        const rennen = [];
        const push = (jahr, liste) => { liste.dek = _decadeOf(jahr); rennen.push(liste); };
        for (const h of GAME_STATE.history) {
            const d = h.results ? h : await getHistoryDetail(h.year) || {};
            const hid = {}; (d.drivers || []).forEach(x => hid[x.id] = x.histId || x.id);
            (d.results || []).forEach(x => push(h.year, (x.res || []).filter(e => !e.dnpq).map(e => ({ d: hid[e.d] || e.d, t: teamSlug(teamDisplayName(e.tmn || '')), sieg: !e.dnf && e.p === 1, pkt: (e.pt || 0) > 0 }))));
        }
        const hid = {}; GAME_STATE.drivers.forEach(x => hid[x.id] = x.histId || x.id);
        (GAME_STATE.results || []).forEach(x => push(GAME_STATE.currentYear, x.results.filter(e => !e.dnpq).map(e => ({ d: hid[e.driver] || e.driver, t: teamSlug(teamDisplayName(e.teamName || '')), sieg: !e.dnf && e.position === 1, pkt: (e.points || 0) > 0 }))));
        const zaehl = (wer, was) => {
            const n = new Map(), zu = new Set();
            for (let i = rennen.length - 1; i >= 0; i--) {
                const je = new Map();
                for (const e of rennen[i]) if (e[wer]) je.set(e[wer], je.get(e[wer]) || e[was]);
                for (const [k, ok] of je) { if (zu.has(k)) continue; if (ok) n.set(k, (n.get(k) || 0) + 1); else zu.add(k); }
            }
            return n;
        };
        out.serien = {};
        for (const [id, wer, was] of [['winStreak', 'd', 'sieg'], ['pointStreak', 'd', 'pkt'], ['teamWinStreak', 't', 'sieg']]) {
            const soll = [...zaehl(wer, was)].filter(x => x[1] >= 2).map(x => x.join('=')).sort();
            const ist = _laufendeSerien(scan.results.all[id]).map(x => x.key + '=' + x.value).sort();
            out.serien[id] = { soll: soll.length, ist: ist.length };
            if (soll.join() !== ist.join()) out.probleme.push(id + ': ' + soll.filter(x => !ist.includes(x)).slice(0, 5) + ' ≠ ' + ist.filter(x => !soll.includes(x)).slice(0, 5));
        }

        // Dekaden: volle Länge in jeder berührten Dekade. Gegenzählung: Serien aus den Rohdaten als Liste
        const dek = new Map();
        for (const [id, wer, was] of [['winStreak', 'd', 'sieg'], ['pointStreak', 'd', 'pkt'], ['teamWinStreak', 't', 'sieg']]) {
            const lauf = new Map(), best = {};
            const ablegen = (k, l) => { for (const x of l.dek) { const b = best[x] = best[x] || {}; b[k] = Math.max(b[k] || 0, l.n); } };
            for (const re of rennen) {
                const je = new Map(); for (const e of re) if (e[wer]) je.set(e[wer], je.get(e[wer]) || e[was]);
                for (const [k, ok] of je) {
                    if (ok) { const l = lauf.get(k) || { n: 0, dek: new Set() }; l.n++; l.dek.add(re.dek); lauf.set(k, l); }
                    else if (lauf.has(k)) { ablegen(k, lauf.get(k)); lauf.delete(k); }
                }
            }
            for (const [k, l] of lauf) ablegen(k, l);
            let n = 0, grenz = 0;
            for (const x of Object.keys(best)) {
                const soll = Object.entries(best[x]).filter(y => y[1] >= 2).map(y => y.join('=')).sort();
                const zeilenX = scan.results[x][id], ist = zeilenX.map(y => y.key + '=' + y.value).sort();
                n += ist.length; grenz += zeilenX.filter(y => _decadeOf(y.from) !== _decadeOf(y.to)).length;
                if (soll.join() !== ist.join()) out.probleme.push(id + ' ' + x + 'er weicht ab');
            }
            out.serien[id].dekaden = { zeilen: n, ueberGrenze: grenz };
        }

        const karten = () => [...document.querySelectorAll('.card')].filter(c => c.querySelectorAll('[onclick^=toggleRecordOrder]').length === 1 && !c.querySelector('.card'));
        const zeilen = () => karten().flatMap(k => [...k.querySelectorAll('.driver-link,.team-link')]);
        const gruen = () => zeilen().filter(z => z.querySelector('.accent-green')).length;
        out.rekorde = { karten: karten().length, zeilen: zeilen().length, aktiv: gruen(), laeuft: (document.body.innerText.match(/▶ läuft/g) || []).length };
        toggleRecordNurAktiv();
        out.rekordeNurAktiv = { zeilen: zeilen().length, aktiv: gruen() };
        if (out.rekordeNurAktiv.zeilen !== out.rekordeNurAktiv.aktiv) out.probleme.push('„Nur aktive" zeigt Inaktive (Rekorde)');
        toggleRecordNurAktiv();
        const werte = () => [...karten().find(k => k.querySelector('[onclick*="\'winRate\'"]')).querySelectorAll('.driver-link ~ .accent-gold')].map(x => parseFloat(x.textContent));
        const ab = werte(); toggleRecordOrder('winRate'); const auf = werte(); toggleRecordOrder('winRate');
        out.siegquote = { ab, auf };
        if (ab.some((v, i) => i && v > ab[i - 1]) || auf.some((v, i) => i && v < auf[i - 1])) out.probleme.push('Reihenfolge falsch');
        setRecordArt('neg'); const neg = karten().length; setRecordArt('pos'); const pos = karten().length; setRecordArt('all');
        out.art = { alle: karten().length, pos, neg };
        if (!pos || !neg || pos + neg !== karten().length) out.probleme.push('positiv + negativ ≠ alle');
        setRecordAnsicht('laufend');
        out.laufend = { karten: karten().length, zeilen: zeilen().length, aktiv: gruen() };
        if (out.laufend.zeilen !== out.laufend.aktiv) out.probleme.push('laufende Serien zeigen Inaktive');
        toggleRecordNurAktiv(); out.laufend.mitInaktiven = zeilen().length; toggleRecordNurAktiv();

        setStATSSubTab('teams'); sortStATS('championships');
        const tab = () => [...document.querySelectorAll('tbody tr')].map(tr => [...tr.cells].map(c => c.textContent.trim()));
        const teams = tab(); const namen = teams.map(t => teamSlug(t[1]));
        out.titel = teams.slice(0, 6).map(t => t[1] + ' ' + t[2]);
        const summe = teams.reduce((s, t) => s + Number(t[2]), 0);
        const soll = _championList().filter(c => c.teamChampion && c.teamChampion !== '-' && c.teamChampion !== 'N/A').length;
        out.titelSumme = { summe, soll };
        if (summe !== soll) out.probleme.push('Titelsumme ' + summe + ' statt ' + soll);
        const dop = namen.filter((n, i) => namen.indexOf(n) !== i); if (dop.length) out.probleme.push('doppelte Team-Zeile: ' + dop);
        toggleSTATSNurAktiv(); out.teamsAktiv = { zeilen: tab().length, kader: GAME_STATE.teams.length };
        setStATSSubTab('drivers'); out.fahrerAktiv = { zeilen: tab().length, kader: GAME_STATE.drivers.length };
        toggleSTATSNurAktiv();
        return out;
    }, { text: STAND ? fs.readFileSync(STAND, 'utf8') : null, START, SAISONS });
    if (BILDER) {
        fs.mkdirSync(BILDER, { recursive: true });
        for (const [name, js, w] of [['negativ', "setStATSSubTab('records');setRecordAnsicht('rekorde');setRecordArt('neg')", 1300], ['rekorde', "setStATSSubTab('records');setRecordArt('all');setRecordAnsicht('rekorde')", 1300], ['laufend', "setStATSSubTab('records');setRecordAnsicht('laufend')", 1300],
            ['teams', "setStATSSubTab('teams')", 1300], ['laufend-390', "setStATSSubTab('records')", 390], ['teams-390', "setStATSSubTab('teams')", 390]]) {
            await page.setViewportSize({ width: w, height: 1300 });
            await page.evaluate(js); await page.waitForTimeout(300);
            await page.evaluate(() => { const b = document.querySelector('[onclick="setStATSSubTab(\'nations\')"]'); if (b) b.scrollIntoView(); });
            await page.screenshot({ path: path.join(BILDER, name + '.png') });
        }
    }
    console.log(JSON.stringify(r, null, 1));
    console.log('pageerror:', fehler.length ? fehler : 'keine');
    console.log(r.probleme.length || fehler.length ? '❌ ' + r.probleme.join(' | ') : '✅ alles in Ordnung');
    await browser.close();
    process.exit(r.probleme.length || fehler.length ? 1 : 0);
})();
