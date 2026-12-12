/**
 * vertreter-real.js — reale Vertretungen aus F1DB (Grundlage Label „V“, 11.12.2026).
 *
 *   node tests/vertreter-real.js [--liste] [--von=1950] [--bis=2025]
 *   node tests/vertreter-real.js --folge [--liste]     Vertreter (Rueckkehr/Tod): ueberzeugt? Stammfahrer im Folgejahr?
 *
 * Muster je Saison und Konstrukteur (Meldung = Zeile in den Rennergebnissen, auch DNQ/DNS):
 *   Stammfahrer = beim ersten Saisonrennen des Teams gemeldet. Luecke = Teamrennen, in denen er fehlt.
 *   Vertreter   = Fahrer, der in der Luecke fuer das Team meldet und vor der Luecke in dieser Saison nicht fuer es fuhr.
 * Grund: Tod (REAL_FATAL_ACCIDENTS, Todesjahr = Saison) · Rueckkehr (kommt in der Saison zurueck: Verletzung,
 * Krankheit, Sperre) · Ende (kommt nicht zurueck: Entlassung, Wechsel, Karriereende durch Verletzung — nicht trennbar).
 * Ohne Indy 500. Indy-Fahrer und Teams mit nur einer Meldung im Jahr werden ignoriert.
 * --folge (12.12.2026, Grundlage „Vertreter behalten“): je Vertreter seine Rennen in der Luecke gegen den Teamkollegen in
 * denselben Rennen. Ueberzeugt = Quote (Punkte je Meldung) ≥ Teamkollege UND (Punkte > 0 ODER ≥ Haelfte der Duelle,
 * Ausfall/DNQ zaehlt hinten). Folgejahr: Stammfahrer = mindestens halbe Saison gemeldet (irgendein Team), davon beim
 * selben Team; „weg“ = keine Meldung.
 */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const P = path.join(__dirname, '..', 'f1db-json-splitted') + path.sep;
const R = require(P + 'f1db-races-race-results.json'), RA = require(P + 'f1db-races.json');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'data', 'fatal-accidents.js'), 'utf8') + ';this.F=REAL_FATAL_ACCIDENTS;', ctx);
const FATAL = ctx.F || {};
const arg = k => (process.argv.find(a => a.startsWith('--' + k + '=')) || '').split('=')[1];
const VON = parseInt(arg('von')) || 1950, BIS = parseInt(arg('bis')) || 2025, LISTE = process.argv.includes('--liste');

const races = RA.filter(r => !(r.grandPrixId === 'indianapolis' && r.year <= 1960) && r.year >= VON && r.year <= BIS);
const byRace = {}; R.forEach(e => (byRace[e.raceId] = byRace[e.raceId] || []).push(e));
const jahre = {}; races.forEach(r => (jahre[r.year] = jahre[r.year] || []).push(r));
const faelle = [];
for (const [y, rs] of Object.entries(jahre)) {
    rs.sort((a, b) => a.round - b.round);
    const teams = {};   // konstrukteur -> [ {i, fahrer:Set} ] je Rennen mit Meldung
    rs.forEach((r, i) => (byRace[r.id] || []).forEach(e => {
        const t = teams[e.constructorId] = teams[e.constructorId] || {};
        (t[i] = t[i] || new Set()).add(e.driverId);
    }));
    for (const [k, t] of Object.entries(teams)) {
        const idx = Object.keys(t).map(Number).sort((a, b) => a - b);
        if (idx.length < 2) continue;
        const erstes = t[idx[0]];
        for (const d of erstes) {
            const fehlt = idx.filter(i => !t[i].has(d));
            if (!fehlt.length) continue;
            const ersteLuecke = fehlt[0];
            const vorher = new Set(idx.filter(i => i < ersteLuecke).flatMap(i => [...t[i]]));
            const vertreter = [...new Set(fehlt.flatMap(i => [...t[i]]))].filter(x => !vorher.has(x));
            if (!vertreter.length) continue;
            const zurueck = idx.some(i => i > ersteLuecke && t[i].has(d));
            const tod = FATAL[d] && String(FATAL[d].tod || '').startsWith(String(y));
            const grund = tod ? 'Tod' : zurueck ? 'Rueckkehr' : 'Ende';
            const lueckeIdx = fehlt.filter(i => !zurueck || i < Math.min(...idx.filter(j => j > ersteLuecke && t[j].has(d))));
            faelle.push({ y: +y, k, d, grund, vertreter, ab: ersteLuecke + 1, n: rs.length, lueckeIdx, rs, dAnteil: (() => { const aus = idx.filter(i => !lueckeIdx.includes(i)); return aus.length ? aus.filter(i => t[i].has(d)).length / aus.length : 0; })(),
                          luecke: fehlt.filter(i => !zurueck || i < Math.min(...idx.filter(j => j > ersteLuecke && t[j].has(d)))).length });
        }
    }
}
const dek = {};
for (const f of faelle) { const z = Math.floor(f.y / 10) * 10; (dek[z] = dek[z] || { Tod: 0, Rueckkehr: 0, Ende: 0, jahre: new Set(), dauer: [] }); dek[z][f.grund]++; dek[z].jahre.add(f.y); if (f.grund === 'Rueckkehr') dek[z].dauer.push(f.luecke); }
console.log('Dekade   Saisons   Tod   Rueckkehr (Ø Rennen weg)   Ende     — je Saison');
for (const [z, v] of Object.entries(dek)) {
    const n = Object.keys(jahre).filter(y => Math.floor(y / 10) * 10 === +z).length;
    const md = v.dauer.length ? (v.dauer.reduce((a, b) => a + b, 0) / v.dauer.length).toFixed(1) : '-';
    console.log(`${z}er   ${String(n).padStart(3)}     ${(v.Tod / n).toFixed(2)}   ${(v.Rueckkehr / n).toFixed(2)} (${md})              ${(v.Ende / n).toFixed(2)}`);
}
if (LISTE) for (const f of faelle) console.log(`${f.y} ${f.k}: ${f.d} fehlt ab R${f.ab}/${f.n} (${f.grund}${f.grund === 'Rueckkehr' ? ', ' + f.luecke + ' R.' : ''}) → ${f.vertreter.join(', ')}`);

if (process.argv.includes('--folge')) {
    // Meldungen je Jahr und Fahrer (Folgejahr), Rennzahl je Jahr
    const meld = {}, nJahr = {};
    RA.filter(r => !(r.grandPrixId === 'indianapolis' && r.year <= 1960)).forEach(r => {
        nJahr[r.year] = (nJahr[r.year] || 0) + 1;
        (byRace[r.id] || []).forEach(e => { const m = meld[r.year] = meld[r.year] || {}; (m[e.driverId] = m[e.driverId] || { n: 0, k: {} }).n++; m[e.driverId].k[e.constructorId] = 1; });
    });
    const pos = e => (e && e.positionNumber) || 999;
    const dk = {};
    const zeilen = [], recs = [];
    // Rotationen (50er/60er) ueber die Daten statt ueber eine Jahreszahl: Stammfahrer nur, wer ≥ STAMM_MIN der Teamrennen AUSSERHALB der Luecke meldete
    const STAMM_MIN = parseFloat(arg('stammMin')) || 0.8, FENSTER = parseInt(arg('fenster')) || 15;
    for (const f of faelle.filter(f => f.grund !== 'Ende' && f.y < 2025 && f.dAnteil >= STAMM_MIN)) {
        for (const v of f.vertreter) {
            let vm = 0, vp = 0, tm = 0, tp = 0, duW = 0, duN = 0;
            for (const i of f.lueckeIdx) {
                const es = (byRace[f.rs[i].id] || []).filter(e => e.constructorId === f.k);
                const ev = es.find(e => e.driverId === v); if (!ev) continue;
                vm++; vp += ev.points || 0;
                for (const ek of es.filter(e => e.driverId !== v && e.driverId !== f.d)) {
                    tm++; tp += ek.points || 0; duN++; if (pos(ev) < pos(ek)) duW++;
                }
            }
            if (!vm) continue;
            const vq = vp / vm, tq = tm ? tp / tm : 0;
            const ueb = vq >= tq && (vp > 0 || (duN && duW / duN >= 0.5));
            const nx = (meld[f.y + 1] || {})[v];
            const stamm = !!nx && nx.n >= (nJahr[f.y + 1] || 99) / 2, gleich = stamm && !!nx.k[f.k], weg = !nx;
            const z = Math.floor(f.y / 10) * 10, g = dk[z] = dk[z] || { u: [0, 0, 0, 0], n: [0, 0, 0, 0] };
            const b = ueb ? g.u : g.n; b[0]++; if (stamm) b[1]++; if (gleich) b[2]++; if (weg) b[3]++;
            recs.push({ y: f.y, ueb, stamm, gleich, weg });
            zeilen.push(`${f.y} ${f.k}: ${v} fuer ${f.d} (${vm} R., ${vp} Pkt., Duelle ${duW}/${duN}) ${ueb ? 'UEBERZEUGT' : '-'} → ${stamm ? 'Stamm' + (gleich ? ' (selbes Team)' : '') : weg ? 'weg' : 'Teilzeit'}`);
        }
    }
    const pz = (a, b) => b ? `${(100 * a / b).toFixed(0).padStart(3)} %` : '   –';
    console.log('\nVertreter (Rueckkehr/Tod) → Folgejahr   ueberzeugt: n · Stamm · selbes Team · weg   |   nicht: n · Stamm · selbes Team · weg');
    const sum = { u: [0, 0, 0, 0], n: [0, 0, 0, 0] };
    for (const [z, g] of Object.entries(dk)) {
        for (const k of ['u', 'n']) g[k].forEach((x, i) => sum[k][i] += x);
        console.log(`${z}er   ${String(g.u[0]).padStart(3)} · ${pz(g.u[1], g.u[0])} · ${pz(g.u[2], g.u[0])} · ${pz(g.u[3], g.u[0])}   |   ${String(g.n[0]).padStart(3)} · ${pz(g.n[1], g.n[0])} · ${pz(g.n[2], g.n[0])} · ${pz(g.n[3], g.n[0])}`);
    }
    console.log(`gesamt  ${String(sum.u[0]).padStart(3)} · ${pz(sum.u[1], sum.u[0])} · ${pz(sum.u[2], sum.u[0])} · ${pz(sum.u[3], sum.u[0])}   |   ${String(sum.n[0]).padStart(3)} · ${pz(sum.n[1], sum.n[0])} · ${pz(sum.n[2], sum.n[0])} · ${pz(sum.n[3], sum.n[0])}`);
    // Gleitend: Fenster FENSTER Jahre, Mitte alle 5 Jahre — Verhaeltnis Stamm (ueberzeugt / nicht) und selbes Team
    console.log(`
Gleitend (${FENSTER} Jahre, Stammfahrer ≥ ${Math.round(STAMM_MIN * 100)} % der Teamrennen ausserhalb der Luecke): Mitte · überzeugt n Stamm selbesTeam | nicht n Stamm selbesTeam | Faktor Stamm · selbes Team`);
    for (let m = 1955; m <= 2020; m += 5) {
        const w = recs.filter(r => Math.abs(r.y - m) <= (FENSTER - 1) / 2);
        const u = w.filter(r => r.ueb), n = w.filter(r => !r.ueb);
        const q = (a, k) => a.length ? a.filter(r => r[k]).length / a.length : NaN;
        const f = (a, b) => isFinite(a / b) && b > 0 ? (a / b).toFixed(2) : '–';
        console.log(`${m}  ${String(u.length).padStart(3)} ${pz(u.filter(r => r.stamm).length, u.length)} ${pz(u.filter(r => r.gleich).length, u.length)}  |  ${String(n.length).padStart(3)} ${pz(n.filter(r => r.stamm).length, n.length)} ${pz(n.filter(r => r.gleich).length, n.length)}  |  × ${f(q(u, 'stamm'), q(n, 'stamm'))} · × ${f(q(u, 'gleich'), q(n, 'gleich'))}`);
    }
    if (LISTE) zeilen.forEach(z => console.log(z));
}
