// Archivjahre zeigen die Bewertung DIESES Jahres (Meldeliste) und der Team-Steckbrief Fahrer und Punkte DIESES Jahres.
// Dazu Sofort-Zuweisung aus dem Pool: Ersetzter fährt nicht weiter, bleibt verfügbar, keine leere Matrixzeile.
// Aufruf: node tests/bewertung-archiv.js <Spielstand.json> | <Startjahr> [Saisons=3]
const { chromium } = require('playwright'); const fs = require('fs');
const arg = process.argv[2] || '2015', n = +process.argv[3] || 3, stand = /json$/.test(arg) ? fs.readFileSync(arg, 'utf8') : null;
(async () => {
    const b = await chromium.launch(), p = await b.newPage(); p.setDefaultTimeout(200000); let f = 0;
    p.on('pageerror', e => { f++; console.log('PAGEERROR', e.message); });
    await p.goto('file:///' + require('path').resolve(__dirname, '../index.html').replace(/\\/g, '/').replace(/ /g, '%20')); await p.waitForTimeout(2500);
    const r = await p.evaluate(async ([stand, start, n]) => {
        window.alert = () => {}; window.confirm = () => true; const w = ms => new Promise(r => setTimeout(r, ms)), f = [], o = [];
        if (stand) await _importNdjson(new File([stand], 'x.json'));
        else {
            initFromYear(start); GAME_STATE.deathRealism = 0;
            for (let s = 0; s < n; s++) {
                for (let i = 0; i < 3 * s; i++) applyRaceResults(simulateRace(i));
                const kand = GAME_STATE.drivers.filter(d => d.team && d.status === 'active' && !d.isPrivateer), raus = kand[s * 4], tid = raus.team;
                const rein = poolMitFreien().filter(d => !isPoolTalent(d) && (d.poolGroup || 'A') === 'A').sort((a, b) => b.pace - a.pace)[0] || GAME_STATE.reservePool.filter(d => !d.isIndyOnly).sort((a, b) => b.pace - a.pace)[0];
                openPoolAssignModal(rein.id); document.getElementById('pam-sofort-team').value = tid; pamUpdateReplace();
                const wer = document.getElementById('pam-replace-who'); if (wer) wer.value = raus.id; assignSofortFromPool(rein.id);
                if (raus.team || raus.status !== 'active' || !poolFahrer(raus.id)) f.push(raus.name + ' nicht frei: ' + raus.team + '/' + raus.status);
                if (!(GAME_STATE.seasonTransfers || []).some(t => t.driverId === rein.id && t.type === 'pool-assign')) f.push('Chronik fehlt');
                if (s === 0) { GAME_STATE.currentRace = 0; applyRaceResults(simulateRace(0)); currentTab = 'standings'; standingsSubTab = 'matrix'; renderContent();
                    if ([...document.querySelectorAll('.matrix-drv')].some(x => x.textContent.includes(raus.name)) && !GAME_STATE.results.some(r => r.results.some(e => e.driver === raus.id))) f.push('leere Matrixzeile ' + raus.name); }
                simulateSeasonRaces(); await w(700); await startNewSeason(); await w(900);
                const alle = [...GAME_STATE.drivers, ...GAME_STATE.reservePool].filter(d => d.id === raus.id); if (alle.length > 1) f.push(raus.name + ' doppelt');
                o.push(`${start + s}: ${raus.name} → ${rein.name}, danach ${alle.map(d => d.team || 'frei').join()}`);
            }
        }
        let ab = [], nach = 0, ok = 0, ohne = [], teams = 0;
        for (const h0 of GAME_STATE.history.filter(h => h.type === 'simulated')) {
            currentTab = 'overview'; await switchToYear(h0.year); const h = historicalViewData;
            for (const t of buildEntryList(h)) for (const e of t.drivers) {
                const d = h.drivers.find(x => x.id === e.id), soll = (d.careerScores || []).find(c => c.year === h.year && !c.preSim)?.score;
                const rech = archivBewertung(h, e.id); if (soll != null && rech != null) ab.push(rech - soll); if (soll == null && e.satisfaction != null) nach++;
                if (soll != null && e.satisfaction !== soll) f.push(`${h.year} ${e.name}: ${e.satisfaction} statt ${soll}`); else if (e.satisfaction == null) ohne.push(h.year + ' ' + e.name); else ok++;
            }
            for (const t of GAME_STATE.teams) {
                const a = teamSaisonArchiv(t); if (!a) continue; teams++;
                const name = (h.teamStandings[t.id] || {}).name || t.name, ist = new Set(h.results.flatMap(r => r.res.filter(e => e.tmn === name).map(e => e.d)));
                if (ist.size !== a.fahrer.length || a.fahrer.some(x => !ist.has(x.id))) f.push(h.year + ' ' + name + ': Fahrer ' + a.fahrer.map(x => x.name));
                const sum = a.fahrer.reduce((s, x) => s + x.punkte, 0); if (a.fahrer.length && Math.abs(sum - a.punkte) > 0.6) (window._diff = window._diff || []).push(`${h.year} ${name} ${sum}/${a.punkte}`);
            }
        }
        const m = a => a.reduce((x, y) => x + y, 0) / (a.length || 1), q = ab.map(Math.abs).sort((a, b) => a - b);
        // Steckbrief: im Verlauf steht kein Jahr, das der Fahrer nicht gefahren ist; Ehemalige zeigen ihre letzte bewertete Saison
        await switchToYear(GAME_STATE.currentYear); const lebend = new Set([...GAME_STATE.drivers, ...GAME_STATE.reservePool].map(d => d.id)), ehem = new Map();
        for (const h0 of GAME_STATE.history.filter(h => h.type === 'simulated').slice(-6)) { await switchToYear(h0.year); for (const d of historicalViewData.drivers) if (!lebend.has(d.id)) ehem.set(d.id, d); }
        await switchToYear(GAME_STATE.currentYear); let karten = 0;
        for (const d of [...[...ehem.values()].slice(-25), ...GAME_STATE.drivers.slice(0, 25)]) {
            await openDriverProfile(d.id); await w(30);
            const karte = [...document.querySelectorAll('h4')].find(x => x.textContent.includes('Performance-Bewertung'))?.parentElement; if (!karte) continue; karten++;
            const txt = karte.textContent.replace(/\s+/g, ' '), weg = !GAME_STATE.drivers.some(x => x.id === d.id), jj = String(GAME_STATE.currentYear);
            if (weg && (txt.includes('Saison ' + jj) || new RegExp('\\b' + jj.slice(-2) + ': \\d').test(txt))) f.push('Steckbrief ' + d.name + ': ' + txt.slice(0, 160));
            if (d.name === 'Jack Aitken') o.push('Aitken: ' + txt.slice(0, 200));
            closeDriverProfile();
        }
        o.push('Steckbriefe geprüft ' + karten + ', davon Ehemalige ' + Math.min(25, ehem.size));
        o.push(`Nachgerechnet gegen gespeichert (n ${ab.length}): Mittel ${m(ab).toFixed(1)}, Betrag Median ${q[q.length >> 1]}, 90 % ≤ ${q[Math.floor(q.length * 0.9)]}; nachgerechnet angezeigt ${nach}`);
        o.push(`Bewertungen richtig ${ok}, ohne gespeicherten Wert ${ohne.length} (${ohne.slice(-6).join(', ')}); Team-Saisons ${teams}, Punktsumme ≠ Wertung ${(window._diff || []).length} ${(window._diff || []).slice(-5).join(' | ')}`);
        return { o, f };
    }, [stand, +arg, n]);
    console.log(r.o.join('\n')); r.f.slice(0, 15).forEach(x => console.log('  ✗', x)); f += r.f.length;
    console.log(f ? f + ' Fehler ❌' : '0 Fehler ✅'); await b.close(); process.exit(f ? 1 : 0);
})();
