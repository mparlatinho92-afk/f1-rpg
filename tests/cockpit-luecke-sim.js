/**
 * cockpit-luecke-sim.js — Cockpit kurz leer im Spiel (v0.9.21.91) gegen real (tests/cockpit-luecke.js).
 *
 *   node tests/cockpit-luecke-sim.js [start[,start…]] [saisons] [laeufe] [--out=datei] [--ohne]     Standard 1972 6 2
 *   --ohne   Gegenprobe ohne die Mechanik (COCKPIT_LEER auf 0)
 *
 * Dasselbe Mass wie tests/cockpit-luecke.js, nur aus GAME_STATE.results (Ergebnis + DNQ/DNPQ/DNS je Team):
 * Stammfahrer (≥ 3 Teamrennen bis zum Ausfall, davon ≥ 80 % gemeldet) fehlt im naechsten Teamrennen → faehrt das Team
 * dort mit weniger Wagen als zuvor (kurz), wie lange. Zusaetzlich: Faelle der Mechanik (GAME_STATE.cockpitLeer-Wuerfe im
 * Log) und Pruefung, dass in der Luecke wirklich ein Wagen fehlte.
 */
'use strict';
process.env.SIMCORE_FROM_INDEX = '1';
if (process.argv.includes('--ohne')) process.env.SIMCORE_PATCH = '1950: [0.70, 0.78, 0.19], 1960: [0.60, 0.61, 0.36], 1970: [0.46, 0.62, 0.27],~>1950: [0, 1, 0], 1960: [0, 1, 0], 1970: [0, 1, 0],'
    + '@@1980: [0.24, 0.38, 0.44], 1990: [0.08, 1, 0], 2000: [0.01, 1, 0] };~>1980: [0, 1, 0], 1990: [0, 1, 0], 2000: [0, 1, 0] };';
const fs = require('fs');
const { getContext } = require('./sim-core');
const args = process.argv.slice(2).filter(a => !a.startsWith('--'));
const OUT = (process.argv.find(a => a.startsWith('--out=')) || '').slice(6);
const STARTS = (args[0] || '1972').split(',').map(Number).filter(Boolean);
const SAISONS = parseInt(args[1]) || 6, LAEUFE = parseInt(args[2]) || 2;
const REAL = { 1950: [70, 1.4], 1960: [60, 1.6], 1970: [46, 1.8], 1980: [24, 3.2], 1990: [8, 1.0], 2000: [0, 0], 2010: [4, 1.0], 2020: [0, 0] };
const c = getContext(), G = () => c.GAME_STATE;
const zeilen = [];
const aus = t => { console.log(t); zeilen.push(t); };
const _id = x => typeof x === 'string' ? x : x && (x.driver || x.id);
const dek = {};
let wuerfe = 0, wuerfeOk = 0;

function saisonMessen(y) {
    const res = (G().results || []).slice().sort((a, b) => a.raceIndex - b.raceIndex);
    const teams = {};
    // DNQ/DNPQ/DNS stehen nur als Kurz-ID da — Team aus dem naechstgelegenen Rennergebnis des Fahrers, sonst Kader
    const teamVon = {};
    res.forEach((r, i) => (r.results || []).forEach(e => (teamVon[e.driver] = teamVon[e.driver] || []).push([i, e.team])));
    const kader = {}; for (const d of [...(G().drivers || []), ...(G().reservePool || [])]) kader[d.id] = d.team;
    const teamBei = (d, i) => { const l = teamVon[d]; if (!l) return kader[d] || null;
        return l.reduce((b, x) => Math.abs(x[0] - i) < Math.abs(b[0] - i) ? x : b)[1]; };
    res.forEach((r, i) => {
        const alle = [...(r.results || []), ...(r.dnq || []), ...(r.dnpq || []), ...(r.dns || [])];
        for (const e of alle) {
            const d = _id(e), k = (typeof e === 'object' && (e.team || e.teamId)) || teamBei(d, i);
            if (!d || !k) continue;
            const t = teams[k] = teams[k] || {};
            (t[i] = t[i] || new Set()).add(d);
        }
    });
    const z = Math.floor(y / 10) * 10, g = dek[z] = dek[z] || { n: 0, kurz: 0, len: [] };
    for (const t of Object.values(teams)) {
        const idx = Object.keys(t).map(Number).sort((a, b) => a - b);
        for (let j = 0; j < idx.length - 1; j++) {
            const vor = t[idx[j]], nach = t[idx[j + 1]];
            for (const d of vor) {
                if (nach.has(d)) continue;
                const bis = idx.slice(0, j + 1), mit = bis.filter(i => t[i].has(d)).length;
                if (mit < 3 || mit < 0.8 * bis.length) continue;
                let len = 0, m = j + 1;
                while (m < idx.length && !t[idx[m]].has(d) && t[idx[m]].size < vor.size) { len++; m++; }
                g.n++; if (len > 0) { g.kurz++; g.len.push(len); }
            }
        }
    }
    return { res, teams };
}

// Ereignisse der Mechanik (Verletzung, Tod im Rennen/Training/Quali, Entlassung mitten in der Saison): faehrt das Team
// danach kurz? Referenz = Wagen im letzten Teamrennen vor dem Ausfall. Real (cockpit-luecke.js, je Grund) s. BEFUNDE.
const ev = {};
function ereignisseMessen(y, teams) {
    const tByName = {}; for (const t of G().teams || []) tByName[t.name] = t.id;
    const faelle = [];
    for (const e of G().verletzungen || []) if (e.jahr === y)
        faelle.push(['Verletzung', e.team, e.quelle === 'training' ? e.rennenIdx : e.rennenIdx + 1]);
    for (const t of G().seasonDeaths || []) if (t.race != null && ['race', 'training', 'qualifying'].includes(t.fatalSession))
        faelle.push(['Tod', tByName[t.team], t.fatalSession === 'training' ? t.race : t.race + 1]);
    for (const r of G().seasonRetirements || []) if (r.midSeason && r.fromTeamId)
        faelle.push(['Entlassung', r.fromTeamId, r.dismissRound]);
    const z = Math.floor(y / 10) * 10;
    for (const [art, k, ab] of faelle) {
        const t = teams[k]; if (!t) continue;
        const idx = Object.keys(t).map(Number).sort((a, b) => a - b);
        const vor = idx.filter(i => i < ab).pop(); if (vor == null) continue;
        const ref = t[vor].size; let len = 0;
        for (const i of idx.filter(i => i >= ab)) { if (t[i].size < ref) len++; else break; }
        const g = (ev[z] = ev[z] || {})[art] = (ev[z] || {})[art] || { n: 0, kurz: 0, len: [] };
        g.n++; if (len) { g.kurz++; g.len.push(len); }
    }
}

for (const START of STARTS) {
    for (let l = 0; l < LAEUFE; l++) {
        c.initFromYear(START);
        for (let s = 0; s < SAISONS; s++) {
            c.simulateSeasonRaces();
            const y = G().currentYear;
            const { teams } = saisonMessen(y);
            ereignisseMessen(y, teams);
            // Pruefung der Mechanik: Wuerfe dieser Saison aus dem Log (Eintraege werden beim Aufloesen entfernt) —
            // stattdessen ueber das Protokoll: Tod/Verletzung/Entlassung ohne Ersatz im ersten Rennen danach
            c.processSeasonEndEvents();
            c.startNewSeason();
        }
    }
    aus(`Start ${START}, ${SAISONS} Saisons × ${LAEUFE} fertig`);
    if (OUT) fs.writeFileSync(OUT, zeilen.join('\n') + '\n');
}
aus('Dekade   Ausfaelle  Team kurz (Spiel / real)   Ø Laenge (Spiel / real)');
for (const [z, g] of Object.entries(dek).sort()) {
    const ml = g.len.length ? (g.len.reduce((a, b) => a + b, 0) / g.len.length).toFixed(1) : '-';
    const r = REAL[z] || ['–', '–'];
    aus(`${z}er   ${String(g.n).padStart(5)}     ${g.n ? (100 * g.kurz / g.n).toFixed(0) : '-'} % / ${r[0]} %             ${ml} / ${r[1]}`);
}
if (OUT) fs.writeFileSync(OUT, zeilen.join('\n') + '\n');
const REAL_GRUND = { 1950: [100, 81, 47], 1960: [50, 50, 70], 1970: [29, 48, 48], 1980: [83, 19, 18], 1990: [100, 0, 6], 2000: [null, 0, 0], 2010: [null, 0, 7], 2020: [null, 0, 0] };
aus('Nach Ereignis: n · kurz % (real: Tod / Rueckkehr / Ende) · Ø Laenge');
for (const [z, g] of Object.entries(ev).sort()) {
    const f = (art, r) => { const x = g[art]; if (!x) return `${art} –`; const ml = x.len.length ? (x.len.reduce((a, b) => a + b, 0) / x.len.length).toFixed(1) : '-';
        return `${art} ${x.n} · ${(100 * x.kurz / x.n).toFixed(0)} % (real ${r == null ? '–' : r + ' %'}) · ${ml}`; };
    const r = REAL_GRUND[z] || [];
    aus(`${z}er   ${f('Tod', r[0])}   |   ${f('Verletzung', r[1])}   |   ${f('Entlassung', r[2])}`);
}
if (OUT) fs.writeFileSync(OUT, zeilen.join('\n') + '\n');
