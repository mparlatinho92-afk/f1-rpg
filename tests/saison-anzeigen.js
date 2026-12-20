// Off-Season-Fenster mit Meldeliste der neuen Saison, Entlassene in Team-Historie/Rennergebnissen, Pace-Verlauf ohne Leerstellen, Import per Ziehen.
// Aufruf: node tests/saison-anzeigen.js <Spielstand.json> | <Startjahr>   (Startjahr: 2 Saisons, alle Zustände des Fensters)
const { chromium } = require('playwright'); const fs = require('fs');
const arg = process.argv[2] || '2015', stand = /json$/.test(arg) ? fs.readFileSync(arg, 'utf8') : null;
(async () => {
    const b = await chromium.launch(), p = await b.newPage(); p.setDefaultTimeout(200000); let f = 0;
    p.on('pageerror', e => { f++; console.log('PAGEERROR', e.message); }); p.on('dialog', d => d.accept());
    await p.goto('file:///' + require('path').resolve(__dirname, '../index.html').replace(/\\/g, '/').replace(/ /g, '%20')); await p.waitForTimeout(2500);
    const r = await p.evaluate(async ([stand, start]) => {
        window.alert = () => {}; window.confirm = () => true; const w = ms => new Promise(r => setTimeout(r, ms)), f = [], o = [];
        // Fenster gegen unabhängig gezählten Kader und Vorsaison prüfen
        const pruefe = async (jahr, erwartet, wo) => {
            showOffSeasonModal(jahr); await w(500); const m = document.getElementById('offSeasonModal'), l = m.querySelector('#osMeldeliste');
            if (!m.querySelector('h3').textContent.includes(`${erwartet - 1} → ${erwartet}`)) f.push(wo + ': Titel ' + m.querySelector('h3').textContent.trim());
            if (!l.textContent.includes('Meldeliste ' + erwartet)) { f.push(wo + ': keine Meldeliste ' + erwartet); m.remove(); return; }
            const d = await neueMeldeliste(erwartet, []), alle = d.teams.flatMap(t => t.fahrer), z = {}; alle.forEach(x => z[x.art] = (z[x.art] || 0) + 1);
            if (new Set(alle.map(x => x.id)).size !== alle.length) f.push(wo + ': Fahrer doppelt'); if (alle.length < 15) f.push(wo + ': nur ' + alle.length);
            o.push(`${wo}: ${d.teams.length} Teams, ${alle.length} Fahrer ${JSON.stringify(z)}, ohne Fahrer: ${d.teams.filter(t => !t.fahrer.length).map(t => t.team).join(', ') || '–'}`); m.remove();
        };
        if (stand) {
            const dt = new DataTransfer(); dt.items.add(new File([stand], 'x.json')); window.dispatchEvent(new DragEvent('drop', { dataTransfer: dt, bubbles: true, cancelable: true }));
            for (let i = 0; i < 60 && !GAME_STATE.history?.length; i++) await w(500); await w(1500);
        } else {
            initFromYear(+start); GAME_STATE.deathRealism = 0; simulateSeasonRaces(); await w(700); if (!GAME_STATE._seasonEndEventsProcessed) processSeasonEndEvents();
            if (GAME_STATE._seasonEndEventsProcessed) await pruefe(GAME_STATE.currentYear, +start + 1, 'nach dem letzten Rennen'); else o.push('Off-Season-Zustand nicht erreicht');
            await startNewSeason(); await w(900); await pruefe(GAME_STATE.currentYear, +start + 1, 'vor Rennen 1');
            for (let i = 0; i < 4; i++) applyRaceResults(simulateRace(i));
        }
        const J = GAME_STATE.currentYear; await pruefe(J, J, 'laufende Saison');
        const sim = GAME_STATE.history.filter(h => h.type === 'simulated').map(h => h.year); for (const y of sim.slice(-4, -1)) await pruefe(y, y + 1, 'Archiv ' + y);
        // Archiv: niemand bei einem Team, für das er nicht gemeldet war
        let n = 0; for (const y of sim) { await switchToYear(y); const h = historicalViewData, t = {};
            for (const x of h.results) { for (const e of x.res) (t[e.d] = t[e.d] || new Set()).add(e.tmn); for (const [i, v] of Object.entries(x.tms || {})) (t[i] = t[i] || new Set()).add(v); }
            for (const k of buildEntryList(h)) for (const d of k.drivers) { n++; if (t[d.id] && !t[d.id].has(k.name)) f.push(`${y} ${d.name} steht bei ${k.name}, fuhr ${[...t[d.id]]}`); } }
        await switchToYear(J); o.push('Archiv-Meldelisten: ' + n + ' Einträge');
        // Pace-Verlauf
        let z = 0; for (const d of GAME_STATE.drivers.slice(0, 30)) { await openDriverProfile(d.id); const h = [...document.querySelectorAll('#driverProfileBody h4')].find(x => x.textContent.includes('Pace-Verlauf'));
            if (h) for (const r of h.parentElement.querySelectorAll('tbody tr')) { z++; if (!/^\d+ (✓|↘|\+\d+)$/.test(r.cells[2].textContent.trim())) f.push('Potenzial ' + d.name + ': ' + r.cells[2].textContent); } } closeDriverProfile(); o.push('Potenzial-Zellen: ' + z);
        // Ersetzter bleibt beim alten Team sichtbar
        const raus = GAME_STATE.drivers.find(d => d.team && d.status === 'active' && !d.isPrivateer && GAME_STATE.results.some(x => x.results.some(e => e.driver === d.id && e.team === d.team))), tid = raus.team;
        const rein = poolMitFreien().filter(d => !isPoolTalent(d)).sort((a, b) => b.pace - a.pace)[0]; openPoolAssignModal(rein.id);
        document.getElementById('pam-sofort-team').value = tid; pamUpdateReplace(); const wer = document.getElementById('pam-replace-who'); if (wer) wer.value = raus.id; assignSofortFromPool(rein.id);
        await openTeamProfile(tid); for (const k of ['Team-Historie', 'Rennergebnisse']) { const h = [...document.querySelectorAll('#teamProfileBody h4')].find(x => x.textContent.includes(k));
            if (!h || !h.parentElement.innerHTML.includes(`openDriverProfile('${raus.id}')`) || !h.parentElement.textContent.includes('🚪')) f.push(k + ': ' + raus.name + ' fehlt'); }
        o.push('Ersetzt: ' + raus.name + ' → ' + rein.name); return { o, f };
    }, [stand, arg]);
    console.log(r.o.join('\n')); r.f.slice(0, 15).forEach(x => console.log('  ✗', x)); f += r.f.length;
    console.log(f ? f + ' Fehler ❌' : '0 Fehler ✅'); await b.close(); process.exit(f ? 1 : 0);
})();
