/**
 * saisonwechsel.js — steht jeder Wechsel während der Saison in der Liste? (Browser, 02.01.2027)
 *   node tests/saisonwechsel.js [Startjahr=1985] [Saisons=5] [--bild] [--tote]
 * --tote = Todes-Realismus 3000: erzwingt seltene Ersatz-Fälle (Tod im Qualifying, Ersatz fährt dasselbe Rennen).
 * Wahrheit = Rennergebnisse + tms (DNQ): (a) neues Team eines Fahrers, (b) Neue ohne Team zum Saisonstart, die nach Rennen 1 auftauchen
 * (ohne reine Indy-Fahrer, ohne Indy 500, ohne Heimkehr vom Gastspiel zum eigenen Team). Gegen saisonWechselListe: fehlt = nicht gelistet, spaet = Runde der Liste liegt nach dem ersten Auftritt,
 * ohneStart = gelistet, aber dort nie gemeldet (Verletzung, Absage: kein Fehler, nur Zahl), ohneGrund = Zeile ohne Begründung (Soll 0), doppelt = gleicher Fahrer, Team, Runde.
 * Danach: Archiv zeigt dieselbe Liste wie die laufende Saison; Fenster und Übersichten enthalten sie. --bild → tests/output/saisonwechsel-*.png
 */
const { chromium } = require('playwright'); const path = require('path'), { pathToFileURL } = require('url');
const A = process.argv.slice(2), BILD = A.includes('--bild'), TOTE = A.includes('--tote'), [J = 1985, N = 5] = A.filter(x => !x.startsWith('--')).map(Number);
(async () => {
    const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1000, height: 1100 } }); p.setDefaultTimeout(300000); const err = []; p.on('pageerror', e => err.push(e.message));
    await p.goto(pathToFileURL(path.resolve(__dirname, '..', 'index.html')).href); await p.waitForTimeout(2500);
    const r = await p.evaluate(async ([J, N, TOTE]) => {
        window.alert = () => {}; window.confirm = () => true; initFromYear(J);
        const z = { saisons: N, zeilen: 0, teamwechsel: 0, neue: 0, fehlt: 0, spaet: 0, ohneStart: 0, ohneGrund: 0, doppelt: 0, archivAnders: 0 }, bsp = [], arten = {}, vorher = {};
        const kurz = l => JSON.stringify(l.map(x => [x.r, x.id, x.nach, x.grund]));
        for (let s = 0; s < N; s++) {
            if (TOTE) GAME_STATE.deathRealism = 3000;
            const start = new Map(GAME_STATE.drivers.filter(d => d.team).map(d => [d.id, teamDisplayName(d.team)]));
            simulateSeasonRaces(); const y = GAME_STATE.currentYear, L = saisonWechselListe(y), weg = {}; z.zeilen += L.length;
            L.filter(x => !x.grund).forEach(x => { z.ohneGrund++; bsp.push(`ohne Grund ${y} R${x.r} ${x.name} ${x.von} → ${x.nach}`); });
            L.forEach(x => { arten[x.em] = (arten[x.em] || 0) + 1; });
            GAME_STATE.results.forEach((ra, i) => { const tv = { ...(ra.tms || {}) }; ra.results.forEach(x => { tv[x.driver] = x.teamName || teamDisplayName(x.team); });
                for (const id in tv) { const l = weg[id] = weg[id] || []; if (!l.length || l[l.length - 1][0] !== tv[id]) l.push([tv[id], i + 1]); } });
            const nm = id => (_findDriverAny(id) || {}).name || id;
            for (const id in weg) weg[id].forEach(([t, r], k) => {
                if (k ? weg[id].slice(0, k).some(x => x[0] === t) : r < 2 || start.has(id) || (_findDriverAny(id) || {}).isIndyOnly) return;
                if (istIndy500(GAME_STATE.races[r - 1]) || start.get(id) === t) return;
                z[k ? 'teamwechsel' : 'neue']++;
                const e = L.find(x => x.id === id && x.nach === t);
                if (!e) { z.fehlt++; bsp.push(`fehlt ${y} R${r} ${nm(id)} → ${t}`); } else if (e.r > r) { z.spaet++; bsp.push(`spaet ${y} R${r} statt R${e.r} ${nm(id)} → ${t} ${e.em}`); }
            });
            L.filter(x => x.nach && !(weg[x.id] || []).some(w => w[0] === x.nach)).forEach(() => z.ohneStart++);
            const k = L.map(x => x.id + x.nach + x.r + x.em); if (new Set(k).size < k.length) { z.doppelt++; bsp.push('doppelt ' + y + ' ' + k.filter((x, i) => k.indexOf(x) < i).join()); }
            processSeasonEndEvents(); const ende = kurz(saisonWechselListe(y)); startNewSeason(); await new Promise(q => setTimeout(q, 200));
            if (ende !== kurz(L) || kurz(saisonWechselListe(y)) !== kurz(L)) { z.archivAnders++; bsp.push(`Archiv ${y} weicht ab`); }
        }
        return { z, bsp, arten };
    }, [J, N, TOTE]);
    console.log(J, JSON.stringify(r.z), JSON.stringify(r.arten)); if (r.bsp.length) console.log('  ' + r.bsp.slice(0, 12).join('\n  '));
    // Gezielt: verletzt ueberwintert und dabei das Team gewechselt → Rueckkehr zum NEUEN Team; Abzeichen sofort nach dem Rennen, ohne Saisonende
    const q = await p.evaluate(async () => {
        const f = [], y = GAME_STATE.currentYear; selectRaceMode('classic');
        const d = GAME_STATE.drivers.find(x => x.team && !x._verletzt && (!x.status || x.status === 'active') && !x.isPrivateer), alt = teamDisplayName(d.team), neu = GAME_STATE.teams.find(t => t.id !== d.team && !isIndyOnlyConstructor(t.id));
        GAME_STATE.verletzungen = GAME_STATE.verletzungen || [];
        GAME_STATE.verletzungen.push({ id: d.id, name: d.name, team: d.team, teamName: alt, jahr: y, rennenIdx: 0, quelle: 'rennen', art: 'Bein/Fuß', schwere: 'leicht', fehlt: 1, zurueck: null, tod: null, vertreterListe: [] });
        d._verletzt = { log: GAME_STATE.verletzungen.length - 1, team: neu.id, rest: 1, ab: 1 }; d.status = 'injured';
        switchTab('overview'); renderContent();
        const vor = [...document.querySelectorAll('.grund-abz')].find(e => e.title.includes('Bein/Fuß')); if (!vor) f.push('kein Abzeichen bei laufender Verletzung'); else if (!/zurück ab R3/.test(vor.textContent) || vor.textContent.length > 30) f.push('Kurztext: ' + vor.textContent);
        selectRaceMode('classic'); renderContent();
        const z = saisonWechselListe(y).find(x => x.id === d.id && x.em === '❤️‍🩹'); if (!z || z.nach !== neu.name) f.push(`Rückkehr: ${z && z.nach} statt ${neu.name}`);
        for (let i = 0; i < 20 && !document.querySelector('.grund-abz[title*="ab R"]') && GAME_STATE.currentRace < GAME_STATE.races.length - 1; i++) { selectRaceMode('classic'); renderContent(); }
        const e = document.querySelector('.grund-abz[title*="ab R"]') || document.querySelector('.grund-abz'); let bsp = null;
        if (e) { bsp = e.title; const t = e.nextElementSibling; e.click(); if (t.style.display !== 'block') f.push('klappt nicht auf'); if (document.getElementById('driverProfileModal')?.offsetParent) f.push('öffnet den Steckbrief'); }
        return { f, bsp, abzeichen: document.querySelectorAll('.grund-abz').length, runde: GAME_STATE.currentRace };
    });
    console.log(q.f.length ? '❌ ' + q.f.join(' | ') : '✅ Abzeichen sofort, Rückkehr zum neuen Team', JSON.stringify(q)); if (BILD) await p.screenshot({ path: path.join(__dirname, 'output', `saisonwechsel-${J}-meldeliste.png`), fullPage: true });
    // Fenster: Saison mit Wechseln suchen, sonst nächste simulieren
    const ui = await p.evaluate(async () => {
        const aus = {}, hat = (k, el) => { aus[k] = !!el && !!el.querySelector('.saison-wechsel'); };
        const jahre = GAME_STATE.history.map(h => h.year).filter(y => saisonWechselListe(y).length), y = jahre[jahre.length - 1]; aus.jahr = y; if (!y) return aus;
        switchTab('overview'); await switchToYear(y); await new Promise(q => setTimeout(q, 600)); hat('archivUebersicht', document.getElementById('content') || document.body);
        showOffSeasonModal(y); hat('offSeason', document.getElementById('offSeasonModal')); return aus;
    });
    const bild = async (sel, n) => { if (BILD) { const e = await p.$(sel); if (e) await e.screenshot({ path: path.join(__dirname, 'output', `saisonwechsel-${J}-${n}.png`) }); } };
    if (BILD) await p.evaluate(() => { const e = document.querySelector('#offSeasonModal .saison-wechsel'); if (e) e.scrollIntoView(); }); await bild('#offSeasonModal > .card', 'offseason');
    await p.evaluate(() => document.getElementById('offSeasonModal')?.remove()); await bild('.card:has(> div > .saison-wechsel)', 'archiv');
    const echt = await p.evaluate(async J => { await switchToYear(J - 1); await new Promise(q => setTimeout(q, 800)); return [saisonWechselListe(J - 1).length, document.querySelectorAll('.saison-wechsel').length]; }, J); await bild('.card:has(> div > .saison-wechsel)', 'echt');
    const live = await p.evaluate(async () => { await switchToYear(GAME_STATE.currentYear); simulateSeasonRaces(); switchTab('overview'); renderContent(); await new Promise(q => setTimeout(q, 400)); 
        // Karte einklappbar: Standard offen, Wahl überlebt das Neuzeichnen
        const k = () => document.querySelector('.saison-wechsel-karte'), warte = () => new Promise(q => setTimeout(q, 150)), auf = []; if (k()) { auf.push(k().open); k().querySelector('summary').click(); await warte(); renderContent(); await warte(); auf.push(k().open); k().querySelector('summary').click(); await warte(); renderContent(); await warte(); auf.push(k().open); }
        return [saisonWechselListe(GAME_STATE.currentYear).length, document.querySelectorAll('.saison-wechsel').length, auf.join() === 'true,false,true' ? 'einklappen ok' : auf.length ? '❌ einklappen ' + auf : 'keine Karte']; }); await bild('.card:has(> div > .saison-wechsel)', 'laufend');
    await p.setViewportSize({ width: 390, height: 800 }); await p.waitForTimeout(200); await bild('.card:has(> div > .saison-wechsel)', 'handy');
    const ende = await p.evaluate(async () => { await showSeasonEndModal(); await new Promise(q => setTimeout(q, 800)); return document.querySelectorAll('#seasonEndModal .saison-wechsel').length; });
    console.log('Anzeige', JSON.stringify({ ...ui, echteSaison: echt, laufend: live, saisonende: ende })); console.log(err.length ? 'pageerror ' + err.slice(0, 3).join(' | ') : 'kein pageerror'); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
