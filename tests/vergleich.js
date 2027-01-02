/**
 * vergleich.js — Statistik › Vergleich: stimmen die Duelle? (Browser, 02.01.2027)
 *
 *   node tests/vergleich.js [Startjahr=1990] [Saisons=3] [--bild]
 *
 * 1. Fahrer: „als Teamkollegen“ je Paar gegen teamkollegenDuelle (eigene, ältere Auswertung) über simulierte und echte Jahre.
 * 2. Fahrer: alle gemeinsamen Rennen gegen eine eigene Zählung aus den Rohdaten der simulierten Saisons.
 * 3. Teams: bestes Auto gegen bestes, eigene Zählung aus den Rohdaten; WM-Plätze gegen wmRangfolge.
 * 4. Spiegelprobe: A gegen B = B gegen A gedreht. 5. Bedienung: Suche, Wahl, Tausch, Knopf im Steckbrief, Zurück. --bild legt Bilder ab.
 */
const { chromium } = require('playwright'); const path = require('path'), { pathToFileURL } = require('url');
const A = process.argv.slice(2), BILD = A.includes('--bild'), [J = 1990, N = 3] = A.filter(x => x !== '--bild').map(Number);
(async () => {
    const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1000, height: 1300 } }); p.setDefaultTimeout(300000);
    const err = []; p.on('pageerror', e => err.push(e.message));
    await p.goto(pathToFileURL(path.resolve(__dirname, '..', 'index.html')).href); await p.waitForTimeout(3000);
    const r = await p.evaluate(async ([J, N]) => {
        window.alert = () => {}; window.confirm = () => true; initFromYear(J);
        for (let s = 0; s < N; s++) { simulateSeasonRaces(); processSeasonEndEvents(); startNewSeason(); await new Promise(z => setTimeout(z, 300)); }
        for (let i = 0; i < 3; i++) selectRaceMode('classic');
        const f = [], z = { kollegen: 0, fahrer: 0, teams: 0, duelle: 0, echteSaisons: 0, langsamsteMs: 0 }, sum = (l, k) => l.reduce((a, e) => [a[0] + e[k][0], a[1] + e[k][1]], [0, 0]), s = JSON.stringify;
        const roh = [];
        for (const h of GAME_STATE.history) roh.push(h.results ? h : { ...h, ...(await getHistoryDetail(h.year)) });
        roh.push({ year: GAME_STATE.currentYear, results: GAME_STATE.results, qualifyingResults: GAME_STATE.qualifyingResults, races: GAME_STATE.races, drivers: GAME_STATE.drivers });
        const start = parseInt(GAME_STATE.templateUsed) || J, F = _vglListe('driver'), T = _vglListe('team');
        const messe = async (...a) => { const t = performance.now(), l = await vglDuelle(...a); z.langsamsteMs = Math.max(z.langsamsteMs, Math.round(performance.now() - t)); return l; };
        // 1 + 4
        const wer = GAME_STATE.drivers.filter(d => d.team && F.has(d.histId || d.id) && F.get(d.histId || d.id).races > 20).slice(0, 12);
        for (const d of wer) {
            const k = d.histId || d.id, hd = HIST_DRIVERS[k], sais = roh.slice();
            if (hd) for (let y = hd[6]; y <= Math.min(hd[7], start - 1); y++) { const e = f1dbSaisonFuerH2H(y); if (e) sais.push(e); }
            const { paare } = teamkollegenDuelle(sais, new Set([d.id, k]), k, d.name);
            for (const q of Object.values(paare).slice(0, 8)) {
                const B = F.get(q.key); if (!B) continue;
                const l = await messe('driver', F.get(k), B), kr = sum(l, 'kr'), kq = sum(l, 'kq'); z.kollegen++; z.echteSaisons += l.filter(e => e.echt).length;
                if (s([kr, kq]) !== s([[q.rW, q.rL], [q.qW, q.qL]])) f.push(`Kollegen ${d.name}–${B.name}: ${s([kr, kq])} statt ${s([[q.rW, q.rL], [q.qW, q.qL]])}`);
                const m = await vglDuelle('driver', B, F.get(k));
                if (s(sum(m, 'r')) !== s(sum(l, 'r').reverse()) || s(sum(m, 'q')) !== s(sum(l, 'q').reverse())) f.push(`Spiegel ${d.name}–${B.name}`);
            }
        }
        // 2 + 3: eigene Zählung, nur simulierte Saisons
        const zaehle = (x, y, team) => { const R = [0, 0], Q = [0, 0];
            for (const sa of roh) { const id = new Map(sa.drivers.map(d => [d.id, d.histId || d.id]));
                for (const ra of sa.results) { const ri = ra.ri ?? ra.raceIndex; if (ra.isIndy500 || (sa.races[ri] && istIndy500(sa.races[ri], sa.year))) continue;
                    const e = (ra.res || ra.results).map(v => ({ d: v.d ?? v.driver, p: v.p ?? v.position, t: v.tmn || v.teamName })), tv = { ...(ra.tms || {}) }; e.forEach(v => { tv[v.d] = v.t; });
                    const ist = (d, w) => team ? teamSlug(tv[d] || '') === w : (id.get(d) || d) === w;
                    const best = (l, w) => Math.min(...l.filter(v => ist(v.d, w)).map(v => v.p)), q = (sa.qualifyingResults.find(v => (v.ri ?? v.raceIndex) === ri) || {}), ql = (q.res || q.results || []).map(v => ({ d: v.d ?? v.driver, p: v.p ?? v.position })).filter(v => v.p != null);
                    for (const [l, W] of [[e, R], [ql, Q]]) { const a = best(l, x), c = best(l, y); if (isFinite(a) && isFinite(c) && a !== c) W[a < c ? 0 : 1]++; } } }
            return [R, Q]; };
        const paare = l => l.flatMap((x, i) => l.slice(i + 1).map(y => [x, y]));
        for (const [art, keys] of [['driver', wer.slice(0, 7).map(d => d.histId || d.id)], ['team', GAME_STATE.teams.slice(0, 7).map(t => teamSlug(t.name))]])
            for (const [x, y] of paare(keys)) {
                const L = art === 'team' ? T : F, l = (await messe(art, L.get(x), L.get(y))).filter(e => !e.echt), ist = [sum(l, 'r'), sum(l, 'q')], soll = zaehle(x, y, art === 'team');
                z[art === 'team' ? 'teams' : 'fahrer']++; z.duelle += ist[0][0] + ist[0][1];
                if (s(ist) !== s(soll)) f.push(`${art} ${x}–${y}: ${s(ist)} statt ${s(soll)}`);
                if (art === 'team') for (const e of l.filter(e => !e.laeuft)) { const h = GAME_STATE.history.find(h => h.year === e.year), o = wmRangfolge(h.teamStandings, wmOptVon(h, true)).map(t => teamSlug(t.name));
                    if (s(e.wm) !== s([o.indexOf(x) + 1 || null, o.indexOf(y) + 1 || null])) f.push(`WM ${e.year} ${x}–${y}: ${s(e.wm)}`); }
            }
        return { f, z, erster: wer[0].id, name: wer[0].name };
    }, [J, N]);
    console.log(JSON.stringify(r.z));
    // 5. Bedienung
    p.setDefaultTimeout(15000);
    const ui = []; const ok = (t, v) => { if (!v) ui.push(t); };
    await p.evaluate(id => openDriverProfile(id), r.erster); await p.waitForTimeout(300);
    await p.click('#driverProfileModal button[onclick^="vglSprung"]'); await p.waitForTimeout(300);
    ok('Knopf im Steckbrief füllt die erste Seite', (await p.textContent('#vglBereich')).includes(r.name));
    ok('Steckbrief ist zu', !(await p.isVisible('#driverProfileModal')));
    const bild = async n => { if (BILD) { await p.locator('#vglBereich').screenshot({ path: path.join(__dirname, 'output', `vergleich-${n}.png`) }); } };
    const suche = async t => { await p.fill('#vglBereich input', t); await p.click('#vglBereich [data-vgl-treffer] button'); await p.waitForFunction(() => !document.getElementById('vglDuelle') || /Saison|Nie in/.test(document.getElementById('vglDuelle').textContent)); };
    const zweiter = await p.evaluate(n => GAME_STATE.drivers.filter(d => d.team && d.name !== n)[1].name, r.name);
    await suche(zweiter); ok('Duelle erscheinen', /Rennwochenenden/.test(await p.textContent('#vglDuelle'))); await bild('fahrer');
    const vor = await p.evaluate(() => _vgl.driver.join()); await p.click('text=Seiten tauschen'); ok('Tausch', (await p.evaluate(() => _vgl.driver.slice().reverse().join())) === vor);
    await p.waitForTimeout(200); await p.click('#vglBereich button:has-text("Teams")');
    for (const t of await p.evaluate(() => GAME_STATE.teams.slice(0, 2).map(t => t.name))) await suche(t); ok('Team-Duelle', /bestes Auto/.test(await p.textContent('#vglDuelle'))); await bild('team');
    await p.waitForTimeout(150); await p.evaluate(() => openTeamProfile(GAME_STATE.teams[0].id)); await p.waitForTimeout(500);
    ok('Knopf im Team-Steckbrief', await p.locator('#teamProfileModal button[onclick^="vglSprung"]').count() === 1); if (BILD) await p.screenshot({ path: path.join(__dirname, 'output', 'vergleich-steckbrief.png') });
    await p.goBack(); await p.waitForTimeout(500); ok('Zurück führt zum Vergleich', await p.isVisible('#vglDuelle') && !(await p.isVisible('#teamProfileModal')));
    await p.setViewportSize({ width: 390, height: 800 }); await p.waitForTimeout(200);
    ok('390 px ohne Überlauf', await p.evaluate(() => { const e = document.getElementById('vglBereich'); return e.scrollWidth <= e.clientWidth + 1; })); await bild('handy');
    console.log(r.f.length ? `❌ ${r.f.length}× Zahlen\n  ` + r.f.slice(0, 8).join('\n  ') : '✅ alle Duelle stimmen mit der Gegenzählung');
    console.log(ui.length ? '❌ Bedienung: ' + ui.join(', ') : '✅ Bedienung'); console.log(err.length ? 'pageerror ' + err.slice(0, 3).join(' | ') : 'kein pageerror'); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
