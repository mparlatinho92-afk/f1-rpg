/**
 * team-steckbrief.js — Team-Steckbriefe aus einem Spielstand öffnen und Kernangaben ausgeben (Browser, 21.12.2026)
 *
 *   node tests/team-steckbrief.js <Spielstand.json> <Team> [Team …]      BILD=Datei.png  → Bild des ersten Teams
 *
 * Je Team: Titel (u. a. „Ehemaliges Team“ / „steigt nach JJJJ aus“), Textlänge, bei kurzen Steckbriefen der Text; pageerror wird gezählt.
 * Anlass: March 1978 nach dem letzten Rennen — ausgestiegenes Team galt als „Ehemaliges Team“ ohne sein Saisonergebnis.
 */
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1300, height: 1100 } }); let pe = 0; p.on('pageerror', e => { pe++; console.log('pageerror', e.message); });
  await p.goto(require('url').pathToFileURL(require('path').resolve(__dirname, '..', 'index.html')).href); await p.waitForTimeout(3000);
  const t = fs.readFileSync(process.argv[2], 'utf8');
  const r = await p.evaluate(async ([t, namen, kurzN]) => { window.alert = () => {}; window.confirm = () => true; await _importNdjson(new File([t], 'x.json'));
    const out = [];
    for (const n of namen) { await openTeamProfile(n); await new Promise(r => setTimeout(r, 300));
      const titel = document.getElementById('teamProfileTitle').innerText.trim(), body = document.getElementById('teamProfileBody').innerText;
      out.push({ n, titel, ehemalig: /Ehemaliges/.test(titel), laenge: body.length, kurz: body.length < kurzN ? body.replace(/\s+/g, " ").slice(0, kurzN) : "" });
      closeTeamProfile && closeTeamProfile(); }
    return out; }, [t, process.argv.slice(3), +process.env.KURZ || 400]);
  for (const x of r) console.log(JSON.stringify(x));
  if (process.env.BILD) { await p.evaluate(n => openTeamProfile(n), process.argv[3]); await p.waitForTimeout(500); await p.screenshot({ path: process.env.BILD }); }
  console.log('pageerror', pe); await b.close(); })();
