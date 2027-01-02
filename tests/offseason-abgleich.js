/**
 * offseason-abgleich.js — Stimmen die drei Off-Season-Fenster mit dem Feld nach „Saison starten“ überein? (Browser, 19.12.2026)
 *
 *   node tests/offseason-abgleich.js <Jahr | Spielstand.json> [Saisons=6] [--voll]
 *
 * Je Saison: Saisonende-Fenster, Bestätigungsdialog, Saisonstart-Fenster lesen, dann die Saison wirklich starten und je Fahrer
 * vergleichen (Team im letzten Rennen → Team zum Saisonstart). Gemeldet wird, wer wechselt, geht oder kommt und in einem
 * Fenster fehlt oder dort falsch steht. --voll schreibt die Texte nach tests/output/offseason-abgleich-<Jahr>.txt.
 * Feldfüller (_gridFiller) und Privatiers zählen getrennt: sie werden erst beim Start gesetzt, die Fenster können sie nicht kennen.
 */
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'), { pathToFileURL } = require('url');
const A = process.argv.slice(2), VOLL = A.includes('--voll'), [QUELLE = '2025', N = 6] = A.filter(x => x !== '--voll');
(async () => {
    const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1100, height: 1400 } }); p.setDefaultTimeout(300000);
    p.on('pageerror', e => console.log('pageerror', e.message));
    await p.goto(pathToFileURL(path.resolve(__dirname, '..', 'index.html')).href); await p.waitForTimeout(3000);
    const text = /\.json$/.test(QUELLE) ? fs.readFileSync(QUELLE, 'utf8') : null;
    await p.evaluate(async ([t, j]) => { window.alert = () => {}; window.__c = []; window.confirm = m => { window.__c.push(m); return true; };
        if (t) await _importNdjson(new File([t], 'x.json')); else initFromYear(+j); }, [text, QUELLE]);
    const zahl = {};
    for (let k = 0; k < +N; k++) {
        const r = await p.evaluate(async () => {
            const jahr = GAME_STATE.currentYear, tn = id => (GAME_STATE.teams.find(t => t.id === id) || {}).name;
            simulateSeasonRaces();
            const vor = new Map(); for (const rr of GAME_STATE.results.slice(-1)) for (const x of rr.results || []) vor.set(x.driver, x.teamName || tn(x.team));
            const name = new Map([...GAME_STATE.drivers, ...GAME_STATE.reservePool].map(d => [d.id, d.name]));
            await showSeasonEndModal(); await new Promise(r => setTimeout(r, 300));
            const nachMarkt = new Map(GAME_STATE.drivers.filter(d => d.team && (!d.status || d.status === 'active')).map(d => [d.id, tn(d.team)]));
            // Das Grid der neuen Saison nennt jeden Fahrer: vor dem Lesen entfernen, sonst gilt ein fehlender Wechsel als gemeldet
            const ohneGrid = id => { const m = document.getElementById(id); m.querySelectorAll('.grid-neue-saison').forEach(e => e.remove()); return m.innerText; };
            const f1 = ohneGrid('seasonEndModal'); document.getElementById('seasonEndModal').style.display = 'none';
            window.__c = []; createNewSeason(); const f2 = window.__c.join('\n'); const f3 = ohneGrid('seasonStartModal');
            const um = new Map(kommendeTeamAenderungen(jahr + 1).umbenannt.map(x => [x.von, x.nach]));
            const tr = JSON.parse(JSON.stringify(GAME_STATE.seasonTransfers || [])), re = JSON.parse(JSON.stringify(GAME_STATE.seasonRetirements || []));
            confirmSeasonStart(); await new Promise(r => setTimeout(r, 300));
            const nach = new Map(GAME_STATE.drivers.filter(d => d.team && (!d.status || d.status === 'active')).map(d => [d.id, { t: tn(d.team), gf: !!d._gridFiller || !!d.isPrivateer }]));
            [...GAME_STATE.drivers, ...GAME_STATE.reservePool].forEach(d => name.set(d.id, d.name));
            const funde = [], zeilen = (f, n) => f.split('\n').map(s => s.trim()).filter(s => s.includes(n) && s.length < 220);
            const marktNeu = t => um.get(t) || t;
            for (const id of new Set([...vor.keys(), ...nach.keys()])) {
                const v = vor.get(id), n = nach.get(id), nm = name.get(id) || id, m = nachMarkt.get(id) && marktNeu(nachMarkt.get(id));
                if (v && n && marktNeu(v) === n.t) { continue; }
                const art = !v ? 'kommt' : !n ? 'geht' : 'wechselt';
                const z3 = zeilen(f3, nm), z1 = zeilen(f1, nm);
                const wo = (m || '–') === (n ? n.t : '–') ? 'Markt' : 'erst beim Start';
                const ziel = n ? n.t : null, passt = z => !ziel || z.some(s => s.includes(ziel));
                const u = []; if (!z1.length) u.push('fehlt in 1'); else if (!passt(z1)) u.push('falsches Ziel in 1'); if (!z3.length) u.push('fehlt in 3'); else if (!passt(z3)) u.push('falsches Ziel in 3');
                if (u.length) funde.push({ k: `${art} · ${wo}${n && n.gf ? ' · Füller/Privatier' : ''} · ${u.join(', ')}`, s: `${jahr} ${nm}: ${v || 'kein Cockpit'} → ${ziel || '–'} (nach Markt ${m || '–'}) | 1: ${z1.slice(-1)[0] || '–'} | 3: ${z3.slice(-1)[0] || '–'}` });
            }
            return { jahr, funde, f: [f1, f2, f3], tr, re };
        });
        for (const f of r.funde) (zahl[f.k] ??= []).push(f.s);
        if (VOLL) fs.writeFileSync(path.join(__dirname, 'output', `offseason-abgleich-${r.jahr}.txt`), r.f.join('\n\n########\n\n') + '\n\n' + JSON.stringify(r.tr) + '\n' + JSON.stringify(r.re));
    }
    for (const [k, l] of Object.entries(zahl).sort((a, b) => b[1].length - a[1].length)) console.log(`${l.length}× ${k}\n    ` + l.slice(0, 3).map(s => s.slice(0, 260)).join('\n    '));
    if (!Object.keys(zahl).length) console.log('✅ alle Wechsel stehen in den Fenstern'); await b.close();
})();
