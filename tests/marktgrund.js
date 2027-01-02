/**
 * marktgrund.js — „Besserer am Markt“: wie oft kommt der genannte Kandidat wirklich? Dazu: steht das Grid in Saisonstart- und Off-Season-Fenster? (Browser, 02.01.2027)
 *
 *   node tests/marktgrund.js [Startjahr=2000] [Saisons=10]
 *
 * Je Saison: Saisonende-Fenster, Saisonstart-Fenster, Off-Season-Fenster (nach dem Saisonende und in der laufenden Saison); Grid gegen den Kader nach dem Markt, Überschrift, Vermerke.
 */
const { chromium } = require('playwright'); const path = require('path'), { pathToFileURL } = require('url');
const [J = 2000, N = 10] = process.argv.slice(2).map(Number);
(async () => {
    const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1000, height: 1300 } }); p.setDefaultTimeout(300000);
    const err = []; p.on('pageerror', e => err.push(e.message));
    await p.goto(pathToFileURL(path.resolve(__dirname, '..', 'index.html')).href); await p.waitForTimeout(3000);
    await p.evaluate(j => { window.alert = () => {}; window.__c = []; window.confirm = m => { window.__c.push(m); return true; }; initFromYear(j); }, J);
    const z = { vermerke: 0, kam: 0, anderer: 0, niemand: 0 }, bsp = [], fehler = [];
    for (let k = 0; k < N; k++) {
        const r = await p.evaluate(async () => {
            simulateSeasonRaces(); await showSeasonEndModal(); await new Promise(r => setTimeout(r, 200));
            const jahr = GAME_STATE.currentYear, f = [], el = id => document.getElementById(id);
            const kader = GAME_STATE.drivers.filter(d => d.team && (!d.status || d.status === 'active')).map(d => d.name);
            const v = GAME_STATE.seasonTransfers.filter(t => t.besser).map(t => marktGrund(t, GAME_STATE.seasonTransfers));
            const hover1 = el('seasonEndModal').querySelectorAll('#seasonEndBody span[title*="Pace"]').length;
            const pruefe = (n, grid, alles) => { if (!grid) return f.push(`${jahr} ${n}: kein Grid`); if (!alles.includes(`Off-Season ${jahr} → ${jahr + 1}`)) f.push(`${jahr} ${n}: keine Überschrift`);
                const w = kader.filter(x => !grid.includes(x)); if (w.length) f.push(`${jahr} ${n}: fehlt ${w.slice(0, 4).join(', ')}`); };
            const g = id => el(id).querySelector('.grid-neue-saison')?.textContent;
            if (g('seasonEndModal')) f.push(`${jahr} Saisonende: Grid gehört nicht hierher`); if (!el('seasonEndModal').textContent.includes(`Off-Season ${jahr} → ${jahr + 1}`)) f.push(`${jahr} Saisonende: keine Überschrift`); el('seasonEndModal').style.display = 'none';
            const os = async n => { showOffSeasonModal(GAME_STATE.currentYear); await new Promise(r => setTimeout(r, 300)); pruefe(n, g('offSeasonModal'), el('offSeasonModal').textContent); el('offSeasonModal').remove(); };
            await os('Off-Season nach Saisonende');
            window.__c = []; createNewSeason(); if (window.__c.length) f.push(`${jahr}: Pop-up ist noch da`); pruefe('Saisonstart', g('seasonStartModal'), el('seasonStartModal').textContent);
            confirmSeasonStart(); await new Promise(r => setTimeout(r, 200));
            kader.length = 0; await os('Off-Season in der neuen Saison');   // Kader aendert sich beim Start: nur Grid und Ueberschrift
            return { v, f, hover1 };
        });
        if (k === 0) console.log('Hover im Saisonende-Fenster:', r.hover1);
        fehler.push(...r.f);
        for (const x of r.v) { z.vermerke++; z[/ersetzt durch/.test(x.text) ? 'kam' : /verpflichtet:/.test(x.text) ? 'anderer' : 'niemand']++; bsp.push(x); }
    }
    console.log(JSON.stringify(z)); bsp.slice(0, 6).forEach(x => console.log(' ', x.text, '\n     ', (x.html.match(/title="([^"]*)"/) || [])[1]));
    console.log(fehler.length ? '❌ ' + fehler.slice(0, 10).join('\n❌ ') : '✅ Überschriften da, Grid in Saisonstart- und Off-Season-Fenster');
    console.log(err.length ? 'pageerror ' + err.slice(0, 3).join(' | ') : 'kein pageerror'); await b.close();
})();
