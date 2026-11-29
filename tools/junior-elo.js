#!/usr/bin/env node
/**
 * junior-elo.js — Elo der Nachwuchsserien (F2, F3, FRECA) und Umrechnung auf die F1-Skala (08.10.2026)
 *
 * Serien: F2, F3, FRECA + seit 09.10.2026 Euroformula Open (EFO), GB3, Eurocup-3 (EC3).
 * Mechanik wie tests/calculate-elo.js (unverändert übernommen, die F1-Elo selbst bleibt unberührt):
 * jeder Finisher duelliert sich mit jedem anderen Finisher, K = 16, Gewinn nach Erwartung — wer den
 * Besten schlägt, gewinnt viel. Ausfälle sind neutral (Wikipedia nennt nur „Ret", keine Ursache;
 * calculate-elo wertet unbekannte Ursachen ebenso neutral).
 *
 * Was die Daten entscheiden, nicht eine Annahme:
 *   1. Serienabstand (FRECA → F3 → F2): an Fahrern, die in Folgejahren in beiden Serien fuhren.
 *   2. Team-Anteil: F2/F3 sind Einheitsautos — Teamkorrektur 0 / ½ / 1 wird gegen die Anker getestet.
 *   3. Prüfung an den Ankern (Fahrer mit späterem PACE_RATINGS-Jahr): trägt die Reihenfolge Signal?
 *
 * Umrechnung: die Elo bestimmt die REIHENFOLGE; die Skala seit 10.10.2026 je Gruppe (F1 / oben / unten, s. Abschnitt 4).
 * Bis dahin Rang → 74–92 — ueber der echten Rookie-Skala, Feeder verdraengten die echten Fahrer.
 * Eine direkte Regression (r ≈ 0,44) drückte alle Feeder auf 68–83 zusammen — unter die generierten
 * Rookies (75–94), Vesti wäre schwächer gewesen als ein erfundener Durchschnitts-Rookie.
 * Debüt-Pace = 88,5 % des Potenzials (reale Kurve, BEFUNDE.md); direkt vorhersagbar ist sie nicht (r ≈ 0,12).
 *
 * Aufruf: node tools/junior-elo.js            (Bericht)
 *         node tools/junior-elo.js --write    (schreibt data/feeder-elo.js)
 * Eingabe: tools/quellen/junior-results.json  (← tools/fetch-junior-results.js)
 */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const WRITE = process.argv.includes('--write');

const K_RACE = 16, START_ELO = 1500;
const MIN_RENNEN = 8;              // eine Saison zählt erst ab so vielen gewerteten Rennen
const SHRINK_RENNEN = 10;          // Zuverlässigkeit: Wert × n/(n+10) Richtung Serienmitte (wie normalize-elo)
const SERIEN_RANG = { EC3: 0, GB3: 0, EFO: 0, FRECA: 0, F3: 1, F2: 2 };   // nur Reihenfolge innerhalb eines Jahres

const lade = (f, n) => vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'data', f), 'utf8') + ';' + n, { window: {} });
const HIST_NAMES = lade('hist.js', 'HIST_NAMES');
const PR = lade('f1db.js', 'PACE_RATINGS');
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z ]/g, '').trim();

// FEEDER_DRIVERS + FEEDER_HIST_IDS direkt aus index.html (keine zweite Liste pflegen)
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const FEEDER = vm.runInNewContext(/const FEEDER_DRIVERS = (\[[\s\S]*?\n\s*\]);/.exec(html)[1]);
const FEEDER_HIST_IDS = vm.runInNewContext('(' + /const FEEDER_HIST_IDS = (\{[\s\S]*?\});/.exec(html)[1] + ')');

// Junior-Name → F1-Slug: exakt, über FEEDER_HIST_IDS, oder F1-Name ist das Ende des Junior-Namens
// („Andrea Kimi Antonelli" → „Kimi Antonelli")
const slugByName = {};
for (const [slug, n] of Object.entries(HIST_NAMES)) slugByName[norm(n)] = slug;
function f1Slug(name) {
    if (FEEDER_HIST_IDS[name]) return FEEDER_HIST_IDS[name];
    const n = norm(name);
    if (slugByName[n]) return slugByName[n];
    const teile = n.split(' ');
    for (let i = 1; i < teile.length - 1; i++) { const s = slugByName[teile.slice(i).join(' ')]; if (s) return s; }
    return null;
}

// ── 1. Elo je Serie, chronologisch ─────────────────────────────────────────
// --bis J: nur Junior-Saisons bis J. Standard 2025 = Datenende, das Spiel kennt 2026 noch nicht
const BIS = process.argv.includes('--bis') ? +process.argv[process.argv.indexOf('--bis') + 1] : 2025;
// --erfahrung abzug (Standard) | roh | erste (Gegenprobe 28.11.2026): Wiederholer-Saisons tragen die weitergeführte Elo plus
// Erfahrung — zweite Saison Ø +70…+110 Elo, aber keine höhere F1-Quote (BEFUNDE 28.11.2026)
const ERFAHRUNG = process.argv.includes('--erfahrung') ? process.argv[process.argv.indexOf('--erfahrung') + 1] : 'abzug';
const daten = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'quellen', 'junior-results.json'), 'utf8'))
    .filter(s => s.jahr <= BIS)
    .sort((a, b) => a.jahr - b.jahr || SERIEN_RANG[a.serie] - SERIEN_RANG[b.serie]);
const elo = {};                    // serie|name → Wert (wird über die Jahre weitergetragen)
const saisons = [];                // { serie, jahr, name, team, elo, n }
const E = (a, b) => 1 / (1 + Math.pow(10, (b - a) / 400));
for (const s of daten) {
    const n = {};
    for (const r of s.rennen) {
        const fin = r.filter(e => e[1] != null).sort((a, b) => a[1] - b[1]);
        for (const e of r) { const k = s.serie + '|' + e[0]; if (elo[k] == null) elo[k] = START_ELO; }
        for (let i = 0; i < fin.length; i++) for (let j = i + 1; j < fin.length; j++) {
            const ka = s.serie + '|' + fin[i][0], kb = s.serie + '|' + fin[j][0];
            const ea = E(elo[ka], elo[kb]);
            elo[ka] += K_RACE * (1 - ea); elo[kb] -= K_RACE * (1 - ea);
        }
        for (const e of fin) n[e[0]] = (n[e[0]] || 0) + 1;
    }
    for (const name of Object.keys(n)) saisons.push({ serie: s.serie, jahr: s.jahr, name, team: s.teams[name] || '?', elo: elo[s.serie + '|' + name], n: n[name] });
}
// Saison-Nummer je Fahrer und Serie; Erfahrungszuwachs = Ø Elo-Δ derselben Fahrer von Saison k−1 zu k (je Serie)
{
    const nr = {}; for (const x of saisons) { const k = x.name + '|' + x.serie; x.nr = nr[k] = (nr[k] || 0) + 1; }
    const idx = {}; for (const x of saisons) idx[x.name + '|' + x.serie + '|' + x.nr] = x;
    const zuwachs = {};
    for (const x of saisons) if (x.nr > 1 && x.n >= MIN_RENNEN) {
        const v = idx[x.name + '|' + x.serie + '|' + (x.nr - 1)]; if (!v || v.n < MIN_RENNEN) continue;
        const z = zuwachs[x.serie + '|' + Math.min(x.nr, 3)] ??= []; z.push(x.elo - v.elo);
    }
    const mz = {}; for (const [k, a] of Object.entries(zuwachs)) mz[k] = a.reduce((p, q) => p + q, 0) / a.length;
    for (const x of saisons) { let abz = 0; for (let k = 2; k <= x.nr; k++) abz += mz[x.serie + '|' + Math.min(k, 3)] || 0; x.erfahrung = abz; }
    if (ERFAHRUNG !== 'roh') console.log('  Erfahrungszuwachs je Folgesaison: ' + Object.entries(mz).map(([k, v]) => k.replace('|', ' S') + ' ' + (v >= 0 ? '+' : '') + v.toFixed(0)).join(' · '));
}

// ── 2. Teamkorrektur, Serienabstand, Fahrerwert ─────────────────────────────
function fahrerWerte(teamGewicht) {
    const teamSchnitt = {};
    for (const x of saisons) { const k = x.serie + x.jahr + x.team; (teamSchnitt[k] = teamSchnitt[k] || []).push(x.elo); }
    const rel = x => { const t = teamSchnitt[x.serie + x.jahr + x.team]; const m = t.reduce((a, b) => a + b, 0) / t.length;
        const v = x.elo - teamGewicht * (m - START_ELO); return START_ELO + (v - START_ELO) * x.n / (x.n + SHRINK_RENNEN); };
    // Serienabstand: Fahrer mit Saison in Serie A (Jahr y) und Serie B höher (Jahr y+1)
    const bester = {}, besterJahr = {};   // name|serie → bester rel-Wert einer Saison mit ≥ MIN_RENNEN (+ ihr Jahr)
    for (const x of saisons) { if (x.n < MIN_RENNEN) continue; if (ERFAHRUNG === 'erste' && x.nr > 1) continue;
        const k = x.name + '|' + x.serie, v = rel(x) - (ERFAHRUNG === 'abzug' ? x.erfahrung * x.n / (x.n + SHRINK_RENNEN) : 0);
        if (bester[k] == null || v > bester[k]) { bester[k] = v; besterJahr[k] = x.jahr; } }
    const off = { F2: 0 };
    for (const [unten, oben] of [['F3', 'F2'], ['FRECA', 'F3']]) {
        const d = [];
        for (const x of saisons) if (x.serie === unten && x.n >= MIN_RENNEN) {
            const y = saisons.find(z => z.serie === oben && z.name === x.name && z.jahr === x.jahr + 1 && z.n >= MIN_RENNEN);
            if (y) d.push(rel(y) - rel(x));
        }
        off[unten] = off[oben] + (d.length ? d.reduce((a, b) => a + b, 0) / d.length : 0);
        off['_n' + unten] = d.length;
    }
    // Weitere Serien (EFO, GB3, Eurocup-3, seit 09.10.2026): Abstand über Fahrer, die im Folgejahr
    // in eine schon geeichte Serie wechselten (F2, F3, FRECA) — gemittelt über alle Ziele.
    for (const serie of ['EFO', 'GB3', 'EC3']) {
        const d = [];
        for (const x of saisons) if (x.serie === serie && x.n >= MIN_RENNEN) {
            for (const ziel of ['F2', 'F3', 'FRECA']) {
                const y = saisons.find(z => z.serie === ziel && z.name === x.name && z.jahr === x.jahr + 1 && z.n >= MIN_RENNEN);
                if (y) d.push(rel(y) + off[ziel] - rel(x));
            }
        }
        off[serie] = d.length ? d.reduce((a, b) => a + b, 0) / d.length : off.FRECA;
        off['_n' + serie] = d.length;
    }
    const wert = {};
    for (const [k, v] of Object.entries(bester)) { const [name, serie] = k.split('|'); const w = v + off[serie]; if (wert[name] == null || w > wert[name].w) wert[name] = { w, serie, jahr: besterJahr[k] }; }
    // Rückfall NUR für Feeder ohne eine volle Saison (Escotto: Indy NXT, Bennett: Langstrecke):
    // beste Teilsaison. Der Zuverlässigkeitsfaktor n/(n+10) zieht sie ohnehin stark zur Serienmitte.
    // Fließt nicht in die Prüfgrößen (Anker, AUC) — dort zählt nur `wert`.
    const teil = {};
    for (const x of saisons) { if (wert[x.name]) continue; const w = rel(x) + off[x.serie];
        if (teil[x.name] == null || w > teil[x.name].w) teil[x.name] = { w, serie: x.serie, teil: x.n }; }
    return { wert, off, teil };
}

// ── 3. Anker und Regression ────────────────────────────────────────────────
function regression(pt) {
    const n = pt.length, mx = pt.reduce((a, p) => a + p[0], 0) / n, my = pt.reduce((a, p) => a + p[1], 0) / n;
    let sxy = 0, sxx = 0, syy = 0;
    for (const [x, y] of pt) { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; syy += (y - my) ** 2; }
    const b = sxy / sxx; return { a: my - b * mx, b, r: sxy / Math.sqrt(sxx * syy), n };
}
function anker(wert) {
    const out = [];
    for (const [name, { w }] of Object.entries(wert)) {
        const slug = f1Slug(name); if (!slug || !PR[slug]) continue;
        const jahre = Object.keys(PR[slug]).map(Number).sort((a, b) => a - b);
        out.push({ name, w, pot: PR[slug][jahre[0]][1], debut: PR[slug][jahre[0]][0], spitze: Math.max(...jahre.map(j => PR[slug][j][0])) });
    }
    return out;
}

console.log('JUNIOR-ELO — ' + daten.length + ' Saisons, ' + saisons.length + ' Fahrer-Saisons');
let wahl = null;
for (const tg of [0, 0.5, 1]) {
    const { wert, off, teil } = fahrerWerte(tg), a = anker(wert);
    const rp = regression(a.map(x => [x.w, x.pot])), rd = regression(a.map(x => [x.w, x.debut]));
    console.log(`  Teamkorrektur ${tg}: Anker ${a.length} · r(Potenzial) ${rp.r.toFixed(2)} · r(Debüt-Pace) ${rd.r.toFixed(2)} · Serienabstand F3 ${off.F3.toFixed(0)} (n ${off._nF3}), FRECA ${off.FRECA.toFixed(0)} (n ${off._nFRECA}), EFO ${off.EFO.toFixed(0)} (n ${off._nEFO}), GB3 ${off.GB3.toFixed(0)} (n ${off._nGB3}), EC3 ${off.EC3.toFixed(0)} (n ${off._nEC3})`);
    if (!wahl || rp.r > wahl.rp.r) wahl = { tg, wert, off, teil, a, rp, rd };
}
const { wert, teil, a, rp, rd } = wahl;
console.log(`→ gewählt: Teamkorrektur ${wahl.tg}`);
console.log(`  Potenzial = ${rp.a.toFixed(1)} + ${rp.b.toFixed(4)} × Wert   ·   Debüt-Pace = ${rd.a.toFixed(1)} + ${rd.b.toFixed(4)} × Wert`);
console.log('  Anker (Wert → Potenzial echt / geschätzt · Debüt echt / geschätzt):');
for (const x of a.sort((p, q) => q.w - p.w))
    console.log(`    ${x.name.padEnd(22)} ${x.w.toFixed(0).padStart(5)}   ${String(x.pot).padStart(3)} / ${(rp.a + rp.b * x.w).toFixed(0).padStart(3)}   ${String(x.debut).padStart(3)} / ${(rd.a + rd.b * x.w).toFixed(0).padStart(3)}`);

// ── 4. Werte für die Feeder ────────────────────────────────────────────────
// Skala (10.10.2026): bisher Rang → 74–92, also ueber der echten Rookie-Skala (Marktwert-Median 76 gegen 67) —
// Feeder verdraengten 2019–2025 die Haelfte der echten Fahrer (BEFUNDE.md 10.10.2026 (3)). Die Elo vergleicht
// Junioren nur untereinander; wer in die F1 kam, entscheidet die Lage des Fahrers, nicht die Elo allein:
//   F1    — Feeder mit PACE_RATINGS-Eintrag: seine echten Debuetwerte.
//   oben  — Junior-Laufbahn nicht beendet (letzte Saison ab 2025) UND Wert im obersten Viertel aller Junioren
//           (dort kamen real 34 % in die F1, darunter 0 %): Rang → Verteilung der echten Rookies (PACE_RATINGS,
//           Debuet 2010–2025).
//   unten — alle anderen, auch wer die Leiter bis 2024 ohne F1-Platz verliess: es gab einen Grund, dass Teams
//           andere nahmen. Rang → Band UNTER der Rookie-Skala.
const REAL_VON = 2010, REAL_BIS = 2025, LEITER_OFFEN_AB = 2025;
const UNTEN_PACE = [50, 57], UNTEN_POT = [54, 62];
const spearman = pt => { const rang = v => { const s = v.map((x, i) => [x, i]).sort((p, q) => p[0] - q[0]), r = []; s.forEach(([, i], k) => r[i] = k); return r; };
    const rx = rang(pt.map(p => p[0])), ry = rang(pt.map(p => p[1])); return regression(rx.map((x, i) => [x, ry[i]])).r; };
console.log(`  Spearman Rang Junior-Elo ↔ Rang F1-Potenzial: ${spearman(a.map(x => [x.w, x.pot])).toFixed(2)} (n ${a.length})`);
let AUC = NaN, q1 = NaN, F1_LOGIT = null;
// Zweite Prüfung mit großer Stichprobe: trennt die Elo, wer in die F1 kam? (Auswahl echter Teams)
// Gezählt nur, wer seine letzte Junior-Saison bis 2023 fuhr — Jüngere hatten noch keine Chance.
{
    const letzte = {}; for (const x of saisons) letzte[x.name] = Math.max(letzte[x.name] || 0, x.jahr);
    const pool = Object.entries(wert).filter(([n]) => letzte[n] <= 2023).map(([n, v]) => [v.w, f1Slug(n) && PR[f1Slug(n)] ? 1 : 0]);
    const ja = pool.filter(p => p[1]).map(p => p[0]), nein = pool.filter(p => !p[1]).map(p => p[0]);
    let gew = 0; for (const x of ja) for (const y of nein) gew += x > y ? 1 : x === y ? 0.5 : 0;
    const auc = gew / (ja.length * nein.length); AUC = auc;
    // Zielwert für tests/gen-debut-age.js („Feeder-Debütanten … aus dem oberen Drittel")
    const sortiert = pool.slice().sort((p, q) => q[0] - p[0]), d3 = Math.ceil(sortiert.length / 3);
    const drittel = [sortiert.slice(0, d3), sortiert.slice(d3, 2 * d3), sortiert.slice(2 * d3)].map(t => t.filter(p => p[1]).length);
    console.log(`  Reale F1-Aufsteiger je Elo-Drittel (oben/Mitte/unten): ${drittel.join(' / ')} von ${ja.length} → oben ${(100 * drittel[0] / ja.length).toFixed(0)} %, unten ${(100 * drittel[2] / ja.length).toFixed(0)} %`);
    const quart = pool.map(p => p[0]).sort((p, q) => q - p); q1 = quart[Math.floor(quart.length / 4)];
    const obenF1 = pool.filter(p => p[0] >= q1), untenF1 = pool.filter(p => p[0] < q1);
    // F1-Quote im oberen Viertel nach Stärke (28.11.2026): logistisch in z (gleiche Skala wie FEEDER_ELO[4]),
    // Maximum-Likelihood per Gitter. Gegen die doppelte Auslese: wer im Spiel „oben“ steht, ist nur mit dieser
    // Wahrscheinlichkeit F1-Kaliber — sonst zöge jeder aus den echten Debütanten und die Teams wählten noch einmal.
    const zw = pool.map(p => p[0]), zm = zw.reduce((x, y) => x + y, 0) / zw.length;
    const zs = Math.sqrt(zw.reduce((x, y) => x + (y - zm) ** 2, 0) / zw.length);
    let best = null;
    for (let A = -6; A <= 3; A += 0.05) for (let B = 0; B <= 6; B += 0.05) {
        let ll = 0; for (const p of obenF1) { const z = (p[0] - zm) / zs, pr = 1 / (1 + Math.exp(-(A + B * z))); ll += p[1] ? Math.log(pr) : Math.log(1 - pr); }
        if (!best || ll > best.ll) best = { ll, A, B };
    }
    F1_LOGIT = { a: Math.round(best.A * 100) / 100, b: Math.round(best.B * 100) / 100, zm, zs };
    const zo = obenF1.map(p => (p[0] - zm) / zs).sort((x, y) => x - y), hal = zo[zo.length >> 1];
    const quote = arr => (100 * arr.filter(p => p[1]).length / Math.max(1, arr.length)).toFixed(0);
    console.log(`  F1-Quote oberes Viertel: untere Hälfte ${quote(obenF1.filter(p => (p[0] - zm) / zs < hal))} %, obere ${quote(obenF1.filter(p => (p[0] - zm) / zs >= hal))} % (n ${obenF1.length}) → logit ${F1_LOGIT.a} + ${F1_LOGIT.b}·z (z gegen den Pool bis 2023)`);
    console.log(`  F1-Aufstieg: AUC ${auc.toFixed(2)} (0,5 = Zufall) · oberstes Viertel ${(100 * obenF1.filter(p => p[1]).length / obenF1.length).toFixed(0)} % in der F1, Rest ${(100 * untenF1.filter(p => p[1]).length / untenF1.length).toFixed(0)} % (n ${ja.length} von ${pool.length})`);
    // Alter als Zusatzsignal (29.11.2026, nur Diagnose): Alter in der besten Saison, Geburtsjahre aus
    // tools/quellen/junior-geburtsjahre.json (tools/junior-geburtsjahre.js). Logit F1 ~ z + Alter, Gitter-ML.
    const gebDatei = path.join(ROOT, 'tools', 'quellen', 'junior-geburtsjahre.json');
    if (fs.existsSync(gebDatei)) {
        const geb = JSON.parse(fs.readFileSync(gebDatei, 'utf8'));
        const alterVon = n => geb[n] && wert[n] && wert[n].jahr ? wert[n].jahr - geb[n].jahr : null;
        const pa = Object.entries(wert).filter(([n]) => letzte[n] <= 2023 && alterVon(n) != null)
            .map(([n, v]) => ({ z: (v.w - zm) / zs, al: alterVon(n), f1: f1Slug(n) && PR[f1Slug(n)] ? 1 : 0, serie: v.serie }));
        const am = pa.reduce((x, p) => x + p.al, 0) / pa.length;
        const fit = mitAlter => { let b = null;
            for (let A = -8; A <= 2; A += 0.1) for (let B = 0; B <= 5; B += 0.1) for (let C = mitAlter ? -2 : 0; C <= (mitAlter ? 1 : 0); C += 0.05) {
                let ll = 0; for (const p of pa) { const pr = 1 / (1 + Math.exp(-(A + B * p.z + C * (p.al - am)))); ll += p.f1 ? Math.log(pr) : Math.log(1 - pr); }
                if (!b || ll > b.ll) b = { ll, A, B, C }; } return b; };
        const f0 = fit(false), f1 = fit(true);
        const aucVon = sc => { const j = pa.filter(p => p.f1), n = pa.filter(p => !p.f1); let g = 0;
            for (const x of j) for (const y of n) g += sc(x) > sc(y) ? 1 : sc(x) === sc(y) ? 0.5 : 0; return g / (j.length * n.length); };
        console.log(`  Alter (n ${pa.length} von ${pool.length}, Ø ${am.toFixed(1)} J. in der besten Saison): AUC nur z ${aucVon(p => p.z).toFixed(3)}, z + Alter ${aucVon(p => f1.B * p.z + f1.C * (p.al - am)).toFixed(3)} · logit ${f1.A.toFixed(1)} + ${f1.B.toFixed(1)}·z ${f1.C >= 0 ? '+' : '−'} ${Math.abs(f1.C).toFixed(2)}·(Alter − Ø) · Likelihood-Gewinn ${(f1.ll - f0.ll).toFixed(1)} (χ² 1 FG: ≥ 1,9 = p < 0,05)`);
        for (const s of ['F2', 'F3', 'FRECA']) { const t = pa.filter(p => p.serie === s); if (!t.length) continue;
            const ja = t.filter(p => p.f1), ne = t.filter(p => !p.f1), m = x => x.length ? (x.reduce((q, p) => q + p.al, 0) / x.length).toFixed(1) : '–';
            console.log(`    beste Saison in ${s}: Alter F1-Aufsteiger ${m(ja)} (n ${ja.length}), übrige ${m(ne)} (n ${ne.length})`); }
        const ak = a.filter(x => alterVon(x.name) != null);
        const res = regression(ak.map(x => [x.w, alterVon(x.name)]));   // Alter bereinigt um Elo
        console.log(`  Alter ↔ echte Karriere-Spitze (Anker n ${ak.length}): Spearman ${spearman(ak.map(x => [-alterVon(x.name), x.spitze])).toFixed(2)}, Elo ${spearman(ak.map(x => [x.w, x.spitze])).toFixed(2)}, Elo-bereinigtes Alter ${spearman(ak.map(x => [-(alterVon(x.name) - res.a - res.b * x.w), x.spitze])).toFixed(2)}`);
        for (const n of ['Tim Tramnitz', 'Joshua Dürksen', 'Alex Dunne', 'Andrea Kimi Antonelli', 'Oliver Bearman', 'Isack Hadjar'])
            if (wert[n]) console.log(`    ${n.padEnd(22)} beste Saison ${wert[n].serie} ${wert[n].jahr}, Alter ${alterVon(n) ?? '?'}`);
    }
}
const feederWerte = [];
for (const f of FEEDER) {
    const name = f[0], wx = wert[name] || wert[Object.keys(wert).find(k => norm(k) === norm(name))] || teil[name];
    feederWerte.push([name, wx ? { w: wx.w, serie: wx.serie + (wx.teil ? ` (Teilsaison, ${wx.teil} R.)` : '') } : null]);
}
const mit = feederWerte.filter(x => x[1]);
const realC = [], realP = [];
for (const y of Object.values(PR)) { const js = Object.keys(y).map(Number), d = Math.min(...js);
    if (d >= REAL_VON && d <= REAL_BIS) { realC.push(y[d][0]); realP.push(y[d][1]); } }
realC.sort((p, q) => p - q); realP.sort((p, q) => p - q);
const quant = (arr, q) => arr[Math.round(Math.max(0, Math.min(1, q)) * (arr.length - 1))];
const letzteFeeder = Object.fromEntries(FEEDER.map(f => [f[0], f[4]]));
for (const [name, v] of mit) {
    const sl = f1Slug(name);
    v.gruppe = sl && PR[sl] ? 'F1' : (letzteFeeder[name] >= LEITER_OFFEN_AB && v.w >= q1) ? 'oben' : 'unten';
    if (v.gruppe === 'F1') { const d = Math.min(...Object.keys(PR[sl]).map(Number)); v.deb = PR[sl][d][0]; v.pot = PR[sl][d][1]; }
}
for (const g of ['oben', 'unten']) {
    const arr = mit.filter(([, v]) => v.gruppe === g).sort((p, q) => p[1].w - q[1].w);
    arr.forEach(([, v], i) => {
        const q = arr.length > 1 ? i / (arr.length - 1) : 0.5;
        v.deb = g === 'oben' ? quant(realC, q) : Math.round(UNTEN_PACE[0] + (UNTEN_PACE[1] - UNTEN_PACE[0]) * q);
        v.pot = Math.max(v.deb, g === 'oben' ? quant(realP, q) : Math.round(UNTEN_POT[0] + (UNTEN_POT[1] - UNTEN_POT[0]) * q));
    });
}
const _g = g => mit.filter(([, v]) => v.gruppe === g).length;
console.log(`  Skala: F1 ${_g('F1')} · oben ${_g('oben')} (Wert ≥ ${q1.toFixed(0)}, Leiter offen) · unten ${_g('unten')} · echte Rookies ${REAL_VON}–${REAL_BIS} n ${realC.length}, Pace ${realC[0]}–${realC[realC.length - 1]}`);
const ws = mit.map(x => x[1].w), mw = ws.reduce((p, q) => p + q, 0) / ws.length, sd = Math.sqrt(ws.reduce((p, q) => p + (q - mw) ** 2, 0) / ws.length);
// Stärke als Abstand zum Junior-Mittel (z) — das Spiel würfelt daraus die Karriere-Spitze (28.11.2026). Vorher legte
// die Gruppe „oben“ den RANG fest auf die Rookie-Potenziale: Tramnitz, Dürksen, Dunne in jedem Spielstand 98.
// Zusammenhang Junior-Elo ↔ spätere Spitze an den Ankern (Spearman → Pearson-Äquivalent 2·sin(π·r/6)).
const rsSpitze = spearman(a.map(x => [x.w, x.spitze]));
const FEEDER_RHO = Math.max(0, Math.round(2 * Math.sin(Math.PI * rsSpitze / 6) * 100) / 100);
console.log(`  Spearman Junior-Elo ↔ echte Karriere-Spitze: ${rsSpitze.toFixed(2)} (n ${a.length}) → Rho ${FEEDER_RHO}`);
for (const [, v] of mit) v.z = Math.round((v.w - mw) / sd * 100) / 100;
// Reife-Verschiebung: eine Standardabweichung besser = ein Jahr früher reif, gedeckelt ±2
for (const [, v] of mit) v.reife = Math.max(-2, Math.min(2, -Math.round((v.w - mw) / sd)));
console.log(`\nFEEDER: ${mit.length} von ${FEEDER.length} mit Junior-Elo (ohne: ${feederWerte.filter(x => !x[1]).map(x => x[0]).join(', ') || '–'})`);
const zeig = mit.slice().sort((p, q) => q[1].w - p[1].w);
const fmt = ([n, v]) => `    ${n.padEnd(24)} ${v.serie.padEnd(5)} Wert ${v.w.toFixed(0)} ${v.gruppe.padEnd(5)} → Potenzial ${v.pot}, Debüt ${v.deb}, Reife ${v.reife >= 0 ? "+" : ""}${v.reife}, z ${v.z}`;
console.log('  Spitze:'); zeig.slice(0, 8).forEach(x => console.log(fmt(x)));
console.log('  Ende:'); zeig.slice(-5).forEach(x => console.log(fmt(x)));
for (const n of ['Frederik Vesti', 'Théo Pourchaire', 'Ricardo Escotto', 'Carl Bennett', 'Tim Tramnitz', 'Joshua Dürksen', 'Alex Dunne']) { const x = mit.find(y => y[0] === n); if (x) console.log('  ' + fmt(x).trim()); }

if (WRITE) {
    const ziel = path.join(ROOT, 'data', 'feeder-elo.js');
    const rangW = mit.map(([, v]) => v.w).sort((p, q) => p - q), perz = w => Math.round(100 * rangW.filter(x => x < w).length / Math.max(1, rangW.length - 1));
    const obj = {}, zSlug = {};
    for (const [n, v] of mit) {
        const pF1 = v.gruppe === 'oben' && F1_LOGIT ? Math.round(100 / (1 + Math.exp(-(F1_LOGIT.a + F1_LOGIT.b * (v.w - F1_LOGIT.zm) / F1_LOGIT.zs)))) / 100 : 0;
        obj[n] = [v.pot, v.deb, v.reife, perz(v.w), v.z, v.gruppe === 'oben' ? 1 : v.gruppe === 'F1' ? 2 : 0, pF1];
        const sl = f1Slug(n); if (sl && PR[sl]) zSlug[sl] = v.z;
    }
    // auch echte F1-Fahrer, die nicht im Feeder-Kader stehen (Antonelli, Piastri …): alle Anker, gleiche Skala
    for (const x of a) { const sl = f1Slug(x.name); if (sl && zSlug[sl] == null) zSlug[sl] = Math.round((x.w - mw) / sd * 100) / 100; }
    fs.writeFileSync(ziel, `// FEEDER_ELO — GENERIERT von tools/junior-elo.js (${new Date().toISOString().slice(0, 10)}) — NICHT von Hand editieren.\n`
        + `// Junior-Elo aus F2/F3/FRECA-Rennergebnissen (Wikipedia). Elo = Reihenfolge. Skala: F1-Aufsteiger echte Debuetwerte,\n`
        + `// offene Leiter + oberstes Viertel → echte Rookies ${REAL_VON}–${REAL_BIS}, Rest darunter (Pace ${UNTEN_PACE.join('–')}). Geprueft: trennt den spaeteren F1-Aufstieg mit AUC ${AUC.toFixed(2)}.\n`
        + `// Format: Name → [Potenzial, Debuet-Pace, Reife-Verschiebung in Jahren, Elo-Perzentil unter den Feedern 0–100 (fuer Messwerkzeuge),\n`
        + `//   z = Abstand zum Junior-Mittel in Standardabweichungen, Gruppe 0 unten / 1 oben / 2 F1, F1-Kaliber-Wahrscheinlichkeit].\n`
        + `//   Gruppe oben: mit dieser Wahrscheinlichkeit F1-Kaliber (real ${F1_LOGIT ? '34' : '?'} % des oberen Viertels), dann wuerfelt das\n`
        + `//   Spiel Potenzial und Debuet je Spielstand (zieheEchteKarriere mit FEEDER_RHO); die Werte hier sind nur Rueckfall.\n`
        + `// FEEDER_Z_SLUG: z der Feeder mit F1-Laufbahn (histId) — fuer offene Karrieren am Datenende.\n`
        + `const FEEDER_ELO = ${JSON.stringify(obj)};\nconst FEEDER_RHO = ${FEEDER_RHO};\nconst FEEDER_Z_SLUG = ${JSON.stringify(zSlug)};\n`);
    console.log('→ ' + path.relative(ROOT, ziel) + ' geschrieben (' + mit.length + ' Fahrer)');
}
