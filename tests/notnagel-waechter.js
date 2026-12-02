/**
 * notnagel-waechter.js — Wächter + Ursachenmessung: warum entstehen in HISTORISCHEN Saisons (≤ 2025) generierte
 * Fahrer, obwohl Echt-Anteil 100 % gilt? (01.12.2026, Fall Rebaque/Maki/Amon im Spielstand Start 1972.)
 * Fängt jeden Aufruf von generateDriver ab und notiert: Aufrufpfad (Funktionen im Stack), Jahr, Team, Landsmann-Regel
 * des Teams, Nation des Erfundenen, Indy-Team ja/nein, wie viele echte Kandidaten frei waren MIT und OHNE
 * Nationenregel — und ob der Erfundene danach wirklich ein Rennen fuhr (Bewerber, die verworfen werden, zählen nicht).
 * Soll: 0 eingesetzte Erfundene bis 2025 (Indy 500 getrennt ausgewiesen: Halb-Fiktion dort ist gewollt).
 *
 * Lauf (fortsetzbar, je Startjahr × Lauf eine Datei in tests/output/notnagel/, vorhandene werden übersprungen):
 *   set SIMCORE_FROM_INDEX=1&& node tests/notnagel-waechter.js <Startjahre,kommagetrennt> [Saisons=12] [Läufe=2]
 * Auswertung aller Dateien:
 *   node tests/notnagel-waechter.js --auswertung
 * Dauer: wenige Sekunden je Lauf (Start 1985, 12 Saisons, 193 Rennen < 3 s; gemessen 01.12.2026).
 */
'use strict';
const fs = require('fs'), path = require('path');
const DIR = path.join(process.cwd(), 'tests', 'output', 'notnagel');
const BIS = 2025;
const args = process.argv.slice(2);

if (args[0] === '--auswertung') { auswerten(); process.exit(0); }

const JAHRE = String(args[0] || '1972').split(',').map(Number);
const SAISONS = Number(args[1] || 12), LAEUFE = Number(args[2] || 2);
const { getContext } = require('./sim-core');
const vm = require('vm');
const ctx = getContext();
const ev = (s) => vm.runInContext(s, ctx);
fs.mkdirSync(DIR, { recursive: true });

let ereignisse = [];
const origGen = ctx.generateDriver;
const PFAD_IGNOR = new Set(['generateDriver', 'Object.generateDriver', 'ctx.generateDriver', '']);
ctx.generateDriver = function (teamId, year, isRookie, nationSource) {
    const d = origGen.apply(this, arguments);
    try {
        const gs = ctx.GAME_STATE;
        const pfad = (new Error().stack || '').split('\n').slice(2, 9)
            .map(l => (l.match(/at (?:Object\.)?([\w$.]+) \(/) || [])[1] || '')
            .filter(f => f && !PFAD_IGNOR.has(f) && !/^(Array|Module|node:|Script|runInContext)/.test(f)).slice(0, 3);
        const team = teamId ? gs.teams.find(t => t.id === teamId) : null;
        const noc = team ? ctx.getNationalityOnlyNations(team.histId || team.id) : null;
        const teamIndy = !!team && (ctx.isIndyOnlyConstructor(team.id) || ctx.isIndyOnlyConstructor(team.histId));
        // echte Kandidaten wie _findRealSeatCandidate, einmal mit, einmal ohne Nationenregel
        const compat = x => { const i = x.isIndyOnly || ctx.isIndyOnlyDriver(x.histId || x.id); return teamIndy ? i : !i; };
        const basis = x => !ctx._isGeneratedId(x.id) && compat(x) && ctx.poolMinAgeOk(x, gs.currentYear);
        const frei = [...gs.drivers.filter(x => !x.team && (!x.status || x.status === 'active') && basis(x)),
            ...(gs.reservePool || []).filter(x => basis(x) && !gs.drivers.some(y => y.histId && y.histId === x.histId))];
        const freiNation = noc ? frei.filter(x => noc.includes(ctx.driverIOC(x))).length : frei.length;
        if (d) ereignisse.push({ id: d.id, jahr: year, rennen: gs.currentRace || 0, pfad: pfad.join('<'), team: team ? (team.histId || team.id) : null,
            noc: noc ? noc.join('/') : null, nation: ctx.driverIOC(d) || d.nation, indy: teamIndy, rookie: !!isRookie, src: nationSource || null,
            frei: frei.length, freiNation, pace: Math.round(d.pace || 0) });
    } catch (e) { ereignisse.push({ id: d && d.id, jahr: year, fehler: e.message }); }
    return d;
};

for (const JAHR of JAHRE) for (let lauf = 1; lauf <= LAEUFE; lauf++) {
    const datei = path.join(DIR, `${JAHR}-${lauf}.json`);
    if (fs.existsSync(datei)) { console.log(`${JAHR}-${lauf}: schon da, übersprungen`); continue; }
    const t0 = Date.now(); ereignisse = [];
    const gefahren = {}, fehler = {}; let saisons = 0, rennenGes = 0;
    ctx.initFromYear(JAHR);
    const startEreignisse = ereignisse.length;
    for (let k = 0; k < SAISONS; k++) {
        const gs = ctx.GAME_STATE; if (gs.currentYear > BIS) break;
        for (let i = 0; i < gs.races.length; i++) {
            try {
                ctx.applyGuestMoves(i); ctx.simulateTraining(i); ctx.simulateQualifying(i, false); const r = ctx.simulateRace(i, false);
                if (r) {
                    const indy500 = !!(gs.races[i] && gs.races[i].isIndy500);
                    for (const x of (r.results || r)) if (x && ctx._isGeneratedId(x.driver)) {
                        const g = (gefahren[x.driver] ??= { rennen: 0, indy500: 0, punkte: 0, siege: 0, jahre: new Set(), team: new Set() });
                        g[indy500 ? 'indy500' : 'rennen']++; g.punkte += x.points || 0; if (x.position === 1 && !x.dnf) g.siege++;
                        g.jahre.add(gs.currentYear); g.team.add(x.team);
                    }
                    ctx.applyRaceResults(r); rennenGes++;
                }
            } catch (e) { fehler[e.message] = (fehler[e.message] || 0) + 1; }
        }
        ctx.processSeasonEndEvents(); ctx.startNewSeason(); saisons++;
    }
    const g = Object.fromEntries(Object.entries(gefahren).map(([k, v]) => [k, { ...v, jahre: [...v.jahre], team: [...v.team] }]));
    fs.writeFileSync(datei, JSON.stringify({ start: JAHR, lauf, saisons, rennen: rennenGes, beimStart: startEreignisse, ereignisse, gefahren: g, fehler }));
    const eingesetzt = ereignisse.filter(e => g[e.id] && g[e.id].rennen > 0).length;
    console.log(`${JAHR}-${lauf}: ${saisons} Saisons, ${ereignisse.length} erfunden, ${eingesetzt} davon in GP-Rennen eingesetzt · ${((Date.now() - t0) / 60000).toFixed(1)} Min.` +
        (Object.keys(fehler).length ? ' · Fehler ' + JSON.stringify(fehler) : ''));
}

function auswerten() {
    const dateien = fs.existsSync(DIR) ? fs.readdirSync(DIR).filter(f => f.endsWith('.json')) : [];
    if (!dateien.length) { console.log('keine Dateien in', DIR); return; }
    const alle = [], gef = {}; let saisons = 0, rennen = 0; const fehler = {};
    for (const f of dateien) {
        const o = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
        saisons += o.saisons; rennen += o.rennen;
        for (const [k, v] of Object.entries(o.fehler || {})) fehler[k] = (fehler[k] || 0) + v;
        for (const e of o.ereignisse) { e.lauf = f; alle.push(e); }
        for (const [k, v] of Object.entries(o.gefahren)) gef[k] = v;
    }
    const einges = alle.filter(e => gef[e.id] && gef[e.id].rennen > 0);
    const nurIndy = alle.filter(e => gef[e.id] && !gef[e.id].rennen && gef[e.id].indy500 > 0);
    const zaehl = (arr, f) => { const c = {}; for (const e of arr) { const k = f(e); c[k] = (c[k] || 0) + 1; } return Object.entries(c).sort((a, b) => b[1] - a[1]); };
    const zeig = (titel, arr, f, n = 12) => console.log(`  ${titel}: ` + zaehl(arr, f).slice(0, n).map(([k, v]) => `${k} ${v}`).join(' · '));
    console.log(`Notnagel-Wächter: ${dateien.length} Läufe, ${saisons} Saisons, ${rennen} Rennen (bis ${BIS})`);
    console.log(`  erfunden gesamt ${alle.length} · in GP-Rennen eingesetzt ${einges.length} (Soll 0) · nur Indy 500 ${nurIndy.length} (gewollt) · nie gefahren ${alle.length - einges.length - nurIndy.length}`);
    console.log(`  je Saison eingesetzt: ${(einges.length / Math.max(1, saisons)).toFixed(2)}`);
    console.log('\nEingesetzte Erfundene — warum?');
    zeig('Landsmann-Team', einges, e => e.noc ? 'ja (' + e.noc + ')' : 'nein');
    zeig('echt frei OHNE Nationenregel', einges, e => e.frei === 0 ? '0 (Pool wirklich leer)' : e.freiNation === 0 ? '>0, aber keiner der Nation' : '>0 passend (!)');
    zeig('Aufrufpfad', einges, e => e.pfad || '?', 10);
    zeig('Team', einges, e => e.team || '(Pool)', 15);
    zeig('Nation', einges, e => e.nation, 12);
    zeig('Jahrzehnt', einges, e => Math.floor(e.jahr / 10) * 10 + 'er');
    zeig('Zeitpunkt', einges, e => e.rennen > 0 ? 'in der Saison' : 'Saisonwechsel/Start');
    zeig('Startjahr', einges, e => e.lauf.split('-')[0]);
    const leistung = einges.map(e => gef[e.id]).filter(Boolean);
    const siege = leistung.reduce((a, g) => a + g.siege, 0), sieger = leistung.filter(g => g.siege > 0).length;
    console.log(`  Leistung: ${siege} Siege von ${sieger} Erfundenen, Ø Pace beim Erzeugen ${(einges.reduce((a, e) => a + e.pace, 0) / Math.max(1, einges.length)).toFixed(1)}, ≥ 90: ${einges.filter(e => e.pace >= 90).length}`);
    console.log('\nNie gefahren (verworfene Bewerber, Pool-Talente o. ä.):');
    zeig('Aufrufpfad', alle.filter(e => !gef[e.id]), e => e.pfad || '?', 6);
    if (Object.keys(fehler).length) console.log('\nFehler im Lauf:', JSON.stringify(fehler));
}
