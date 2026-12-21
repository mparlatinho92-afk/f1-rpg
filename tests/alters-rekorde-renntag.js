/**
 * alters-rekorde-renntag.js — Alters-Rekorde zählen konstruierte Renntage (Browser, 21.12.2026)
 *
 *   node tests/alters-rekorde-renntag.js <Spielstand.json> [index.html]
 *
 * Rechnet den Rekord-Scan (Quelle Simuliert) zweimal: normal und mit jedem simulierten Rennen als „konstruierter Renntag“
 * markiert (dateApprox, wie Zukunftssaisons aus _synthRaceDates). Jüngster/ältester Sieger, Polesetter und Weltmeister
 * müssen in beiden Läufen gleich sein. Bis v0.9.21.121 waren die Sieger-/Pole-Listen im zweiten Lauf leer.
 */
const { chromium } = require('playwright'); const fs = require('fs'), { pathToFileURL } = require('url');
const path = require('path'); const SAVE = process.argv[2], HTML = path.resolve(process.argv[3] || path.join(__dirname, '..', 'index.html'));
(async () => { const b = await chromium.launch(), p = await b.newPage(); p.setDefaultTimeout(300000); let pe = 0; p.on('pageerror', e => { pe++; console.log('pageerror', e.message); });
  await p.goto(pathToFileURL(HTML).href); await p.waitForTimeout(3000);
  const r = await p.evaluate(async t => { window.alert = () => {}; await _importNdjson(new File([t], 'x.json'));
    const ids = ['youngWin', 'oldWin', 'youngPole', 'oldPole', 'youngTitle', 'oldTitle'];
    const lauf = async () => { const s = await _scanAllRaces('sim', () => {}); return Object.fromEntries(ids.map(i => [i, (s.results.all[i] || []).length + ':' + (s.results.all[i] || []).slice(0, 3).map(x => x.name + ' ' + x.years + 'J' + x.days).join(',')])); };
    const normal = await lauf(); const orig = window._normalizeSimRace;
    window._normalizeSimRace = function () { const e = orig.apply(this, arguments); e.dateApprox = true; return e; };
    const synth = await lauf(); return { normal, synth }; }, fs.readFileSync(SAVE, 'utf8'));
  for (const k in r.normal) console.log(k.padEnd(10), r.normal[k] === r.synth[k] ? 'gleich' : 'ANDERS', '| normal', r.normal[k].slice(0, 90), '| synth', r.synth[k].slice(0, 60));
  const anders = Object.keys(r.normal).filter(k => r.normal[k] !== r.synth[k]).length; console.log(anders + pe ? (anders + pe) + ' Fehler ❌' : '0 Fehler ✅'); await b.close(); process.exit(anders + pe ? 1 : 0); })();
