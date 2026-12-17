/**
 * weltmeister-tab.js — prüft die Detail-Tabellen im Weltmeister-Tab im echten Browser.
 *
 *   node tests/weltmeister-tab.js [startjahr=2025] [saisons=2] [--bilder <ordner>] [--json <datei>]
 *   node tests/weltmeister-tab.js --stand <export.json> [--bilder <ordner>]
 *
 * Prüft: Platz 1 je Saison = Weltmeister-Liste (Name und Punkte, Fahrer und Teams); Titelsummen der
 * Ranglisten = Zahl der Saisons; Konstrukteurstitel = _teamTitel(); Plätze 1–3 absteigend nach Punkten;
 * Nation, Team und Alter vorhanden; jede Ansicht zeichnet ohne „undefined"/„NaN"/Roh-ID. Dazu pageerror.
 */
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url');
const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const STAND = arg('--stand'), BILDER = arg('--bilder'), JSON_AUS = arg('--json');
const zahlen = process.argv.slice(2).filter(a => /^\d+$/.test(a)).map(Number);
const START = zahlen[0] || 2025, SAISONS = zahlen[1] ?? 2;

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
        currentTab = 'stATS'; setStATSSubTab('champions');
        const probleme = [], luecken = {}, zaehl = k => { luecken[k] = (luecken[k] || 0) + 1; };
        const liste = new Map(_championList().map(c => [c.year, c]));
        const t0 = performance.now(), S = _wmSaisons(), ms = Math.round(performance.now() - t0);
        for (const s of S) {
            const c = liste.get(s.year), [f] = s.fahrer, [t] = s.teams;
            if (f?.name !== c.champion) probleme.push(`${s.year} Fahrer ${f?.name} ≠ ${c.champion}`);
            if (f && Math.abs(f.punkte - c.championPoints) > 0.01) probleme.push(`${s.year} Punkte ${f.punkte} ≠ ${c.championPoints}`);
            const tSoll = ['-', 'N/A'].includes(c.teamChampion) ? undefined : c.teamChampion;
            if (t?.name !== tSoll) probleme.push(`${s.year} Team ${t?.name} ≠ ${tSoll}`);
            for (const feld of ['fahrer', 'teams']) {
                if (s[feld].length < 3 && !(feld === 'teams' && !tSoll)) zaehl(feld + ' unter 3');
                s[feld].forEach((x, i) => {
                    if (i && x.punkte > s[feld][i - 1].punkte) probleme.push(`${s.year} ${feld} Platz ${i + 1} mit mehr Punkten`);
                    if (!x.nation) { zaehl(feld + ' ohne Nation'); }
                    if (feld === 'fahrer' && !x.teams.length) zaehl('Fahrer ohne Team');
                    if (feld === 'fahrer' && !x.alter) zaehl('Fahrer ohne Alter');
                    if (feld === 'fahrer' && x.alter && (x.alter < 17 || x.alter > 60)) probleme.push(`${s.year} ${x.name} Alter ${x.alter}`);
                });
            }
            if (!s.entschieden) zaehl('ohne Titelentscheidung');
        }
        const zellen = (v, i) => { setWmAnsicht(v); return [...document.querySelectorAll('tbody tr')].map(z => z.children[i]?.textContent.trim()); };
        const summe = (v, i) => zellen(v, i).reduce((a, x) => a + (parseInt(x) || 0), 0);
        const soll = { fahrer: S.filter(s => s.fahrer[0]).length, team: S.filter(s => s.teams[0]).length };
        const ist = { fahrer: summe('fahrer', 2), fahrernation: summe('fahrernation', 2), team: summe('team', 2), teamnation: summe('teamnation', 2) };
        if (ist.fahrer !== soll.fahrer || ist.fahrernation !== soll.fahrer || ist.team !== soll.team || ist.teamnation !== soll.team) probleme.push('Titelsummen');
        const tt = [..._teamTitel().values()].sort((a, b) => b - a).join(), tab = zellen('team', 2).map(Number).filter(Boolean).join();
        if (tt !== tab) probleme.push(`Teamtitel ${tab} ≠ ${tt}`);
        const proben = {};
        for (const [v] of _WM_ANSICHTEN) {
            setWmAnsicht(v);
            const txt = [...document.querySelectorAll('table')].map(t => t.innerText).join('\n');
            if (/undefined|NaN|null|\bent_|reserve-|\bgen-/.test(txt)) probleme.push(v + ': ' + txt.match(/.{0,30}(undefined|NaN|null|\bent_|reserve-|\bgen-).{0,30}/)[0]);
            proben[v] = txt.split('\n').filter(Boolean).slice(0, 9).join(' ').slice(0, 260);
        }
        return { saisons: S.length, ms, soll, ist, luecken, probleme, proben, S };
    }, { text: STAND ? fs.readFileSync(STAND, 'utf8') : null, START, SAISONS });
    const { S, proben, ...rest } = r;
    if (JSON_AUS) fs.writeFileSync(JSON_AUS, JSON.stringify(S));
    console.log(JSON.stringify(rest, null, 1)); for (const k in proben) console.log(k + ':', proben[k]);
    if (BILDER) for (const v of Object.keys(proben)) {
        fs.mkdirSync(BILDER, { recursive: true });
        await page.evaluate(v => { setWmAnsicht(v); window.scrollTo(0, 0); }, v);
        await page.screenshot({ path: path.join(BILDER, `wm-${v}.png`) });
    }
    console.log('pageerror:', fehler.length, fehler.slice(0, 3));
    await browser.close();
    process.exit(r.probleme.length || fehler.length ? 1 : 0);
})();
