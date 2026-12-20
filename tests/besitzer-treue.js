/**
 * besitzer-treue.js — Fahren Besitzer-Fahrer (LOYAL_OWNER_DRIVERS, data/hist.js) immer für ihr eigenes Team? (20.12.2026)
 * Anlass: John Surtees wechselte 1974 mitten in der Saison von Surtees zu Lola (Spielstand des Nutzers).
 * Je Rennen, in dem das eigene Team antritt und der Besitzer aktiv ist:
 *   FREMD   = der Besitzer startet/meldet für ein anderes Team (Regelbruch)
 *   FEHLT   = er meldet gar nicht, das Team fährt ohne ihn (Regelbruch, außer verletzt/gesperrt)
 * Dazu die Chronik-Einträge (seasonTransfers) mit dem Besitzer und der Herkunft (Typ), und Saisonstarts außerhalb.
 * Ursachen: jeder Besitzer bekommt einen Beobachter auf .team; verlässt er sein eigenes Team, wird die auslösende
 * Funktion (Aufrufkette) gezählt. Gilt auch nach dem Saisonwechsel (Objekte werden dort kopiert, Beobachter neu).
 * Aufruf: [SIMCORE_FROM_INDEX=1] node tests/besitzer-treue.js [Startjahr=1966] [Saisons=10] [Sims=10]
 */
const { getContext } = require('./sim-core');
const [JAHR = 1966, SAISONS = 10, SIMS = 10] = process.argv.slice(2).map(Number);
const ctx = getContext(), LOD = require('vm').runInContext('LOYAL_OWNER_DRIVERS', ctx);
const key = t => (t.histId || t.id || '').toLowerCase().replace(/[^a-z0-9]/g, '-');
const zaehl = { rennen: 0, fremd: 0, fehlt: 0, fehltVerletzt: 0, saisonstart: 0 }, typen = {}, bsp = [], fehler = {};
const ursachen = {};
function beobachte(gs) {
    for (const [ck, h] of Object.entries(LOD)) {
        const team = gs.teams.find(t => key(t) === ck || key(t).startsWith(ck));
        for (const d of [...gs.drivers, ...(gs.reservePool || [])]) {
            if (d.histId !== h || Object.getOwnPropertyDescriptor(d, 'team')?.set) continue;
            let wert = d.team;
            Object.defineProperty(d, 'team', { enumerable: true, configurable: true, get: () => wert, set: v => {
                if (team && wert === team.id && v !== team.id && (!d.status || d.status === 'active')) {
                    const kette = (new Error().stack.split('\n').slice(2, 12).map(z => (z.match(/at (?:Object\.)?([A-Za-z_$][\w$]*) \(/) || [])[1]).filter(z => z && !/^(Array|forEach|map|filter)$/.test(z)).slice(0, 4).join(' < '));
                    const k = (v ? 'zu anderem Team' : 'ohne Team') + ': ' + kette; ursachen[k] = (ursachen[k] || 0) + 1;
                }
                wert = v; } });
        }
    }
}
const notiere = (k, s) => { if (bsp.length < 25) bsp.push(s); };
for (let s = 0; s < SIMS; s++) {
    ctx.initFromYear(JAHR);
    for (let k = 0; k < SAISONS; k++) {
        const gs = ctx.GAME_STATE, jahr = gs.currentYear;
        const paare = () => Object.entries(LOD).map(([ck, h]) => {
            const team = gs.teams.find(t => key(t) === ck || key(t).startsWith(ck));
            const d = [...gs.drivers, ...(gs.reservePool || [])].find(x => x.histId === h && (!x.status || x.status === 'active'));
            return team && d ? { team, d } : null;
        }).filter(Boolean);
        for (const { team, d } of paare()) if (d.team !== team.id) { zaehl.saisonstart++; notiere(0, `${jahr} Saisonstart: ${d.name} bei ${d.team || 'ohne Team'} statt ${team.name}`); }
        beobachte(gs);
        for (let i = 0; i < gs.races.length; i++) {
            let r; beobachte(gs);
            try { ctx.simulateTraining(i); ctx.simulateQualifying(i, false); r = ctx.simulateRace(i, false); if (r) ctx.applyRaceResults(r); }
            catch (e) { fehler[e.message] = (fehler[e.message] || 0) + 1; continue; }
            if (!r || gs.races[i].isIndy500) continue;
            const melder = new Map([...r.results.map(e => [e.driver, e.team]), ...Object.entries(r.tms || {})]);
            const teamDa = new Set(r.results.map(e => e.team));
            for (const id of [...(r.dnq || []), ...(r.dns || []), ...(r.dnpq || [])]) { const x = gs.drivers.find(z => z.id === id); if (x && x.team) teamDa.add(x.team); }
            for (const { team, d } of paare()) {
                if (!teamDa.has(team.id)) continue;
                zaehl.rennen++;
                const bei = melder.get(d.id);
                if (bei === undefined && d.team === team.id) { zaehl.planFrei = (zaehl.planFrei || 0) + 1; } else if (bei === undefined) {
                    const verl = (gs.verletzungen || []).some?.(v => v.driverId === d.id || v.id === d.id) || d._verletzt || d.injured;
                    if (verl) zaehl.fehltVerletzt++; else { zaehl.fehlt++; notiere(0, `${jahr} R${i + 1}: ${team.name} fährt ohne ${d.name} (Team ${d.team || '–'})`); }
                } else if (bei !== team.id && bei !== team.name) { zaehl.fremd++; notiere(0, `${jahr} R${i + 1}: ${d.name} fährt für ${bei} statt ${team.name}`); }
            }
        }
        for (const t of (gs.seasonTransfers || [])) if (Object.values(LOD).includes((gs.drivers.find(x => x.id === t.driverId) || {}).histId) || /Besitzer/.test(t.typeText || ''))
            typen[t.type] = (typen[t.type] || 0) + 1;
        ctx.processSeasonEndEvents(); ctx.startNewSeason();
    }
}
console.log(`Besitzer-Fahrer ab ${JAHR}, ${SIMS} × ${SAISONS} Saisons: ${zaehl.rennen} Rennen mit eigenem Team und aktivem Besitzer`);
console.log(`  FREMD (für anderes Team) ${zaehl.fremd} · FEHLT (Team ohne ihn) ${zaehl.fehlt} · fehlt verletzt ${zaehl.fehltVerletzt} · Saisonstart nicht im eigenen Team ${zaehl.saisonstart} · im eigenen Team, laut Meldeplan nicht gemeldet ${zaehl.planFrei || 0} (kein Bruch: Teilzeit wie real)`);
console.log('  Chronik-Einträge der Besitzer nach Typ:', JSON.stringify(typen));
console.log('  Ursachen (Aufrufkette beim Verlassen des eigenen Teams):\n    ' + Object.entries(ursachen).sort((a, b) => b[1] - a[1]).map(([k, n]) => n + ' × ' + k).join('\n    '));
if (process.env.BSP) console.log('  ' + bsp.join('\n  '));
console.log('  Fehler:', JSON.stringify(fehler));
console.log(zaehl.fremd + zaehl.fehlt === 0 ? 'GRUEN — Besitzer fahren immer für ihr eigenes Team.' : 'ROT — Besitzer fahren nicht immer für ihr eigenes Team.');
