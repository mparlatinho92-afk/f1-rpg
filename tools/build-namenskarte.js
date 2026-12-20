#!/usr/bin/env node
/**
 * build-namenskarte.js — erzeugt namenskarte.html (Weltkarte + Liste der Namenspakete je Nation und Jahrzehnt)
 *
 *   node tools/build-namenskarte.js                  bauen
 *   node tools/build-namenskarte.js --status         Namensdaten seit der letzten Drive-Kopie geändert?
 *   node tools/build-namenskarte.js --fertig <ID>    Drive-Kopie eintragen (Datei-ID)
 *
 * Quellen: data/names.js, data/era-first-names.js, data/nation-extra.js und die Ziehlogik AUS index.html (pickPooledName & Co. werden
 * wörtlich übernommen, nicht nachgebaut — die Karte zeigt deshalb genau das, was das Spiel zieht).
 * Kartengrenzen: tools/namenskarte/welt-50m.json (world-atlas 2, Natural Earth, gemeinfrei), Projektion Equal Earth.
 * Vorlage: tools/namenskarte/vorlage.html. Nach jedem Update kommt eine Kopie in den Drive-Projektordner.
 */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const R = path.join(__dirname, '..'), lies = f => fs.readFileSync(path.join(R, f), 'utf8');
const STAND = path.join(__dirname, 'namenskarte', 'stand.json'), ZIEL = path.join(R, 'namenskarte.html');
const html = lies('index.html').split(/\r?\n/);

// Deklaration aus index.html holen: Zeilen anhängen, bis der Block für sich gültiges JavaScript ist
function hole(name) {
    const re = new RegExp('^\\s*(?:function ' + name + '\\(|(?:const|let|var) ' + name + '\\b)');
    const i = html.findIndex(z => re.test(z));
    if (i < 0) throw new Error(`"${name}" nicht in index.html gefunden — umbenannt? Liste in build-namenskarte.js anpassen.`);
    const ein = html[i].match(/^\s*/)[0];
    for (let j = i, t = ''; j < Math.min(i + 400, html.length); j++) {
        t += (html[j].startsWith(ein) ? html[j].slice(ein.length) : html[j]) + '\n';
        if (!/[;}]\s*(\/\/.*)?$/.test(html[j])) continue;
        try { new Function(t); return t; } catch (e) { /* Block noch nicht zu Ende */ }
    }
    throw new Error('Ende nicht gefunden: ' + name);
}
const LOGIK = ['weightedPick', '_namensRegionGewicht', 'pickNameRegion', 'ERA_FIRST_EXCLUDE', 'ERA_FIRST_ALIAS', '_eraAliasFloor',
    '_r0FirstCache', '_r0FirstNames', '_eraFirstCache', 'eraFirstArr', 'pickPooledName', 'HYPHEN_NAME_CURVE', 'hyphenNameRate', 'NAMENS_SETS',
    'MODERN_ONLY_NATIONS', 'DECADE_NATION_POOLS', 'MOTORSPORT_NATION_BLEND', 'INTAKE_NATION_SHARES', '_mergeNationExtra', 'pickNationByDecade', 'pickNationMotorsport', 'pickNationIntake'].map(hole).join('\n');
const daten = lies('data/names.js') + '\n' + lies('data/era-first-names.js') + '\n' + lies('data/nation-extra.js');
const vorlage = lies('tools/namenskarte/vorlage.html');
const hash = crypto.createHash('sha256').update(daten + LOGIK + vorlage).digest('hex').slice(0, 16);
const stand = fs.existsSync(STAND) ? JSON.parse(fs.readFileSync(STAND, 'utf8')) : {};

const arg = process.argv[2];
if (arg === '--status') {
    console.log(stand.hash === hash ? `aktuell (Drive-Kopie vom ${stand.datum})` : 'VERALTET: bauen, Kopie nach Drive, --fertig <ID>');
    process.exit(0);
}
if (arg === '--fertig') {
    if (!process.argv[3]) { console.error('Drive-Datei-ID fehlt'); process.exit(1); }
    fs.writeFileSync(STAND, JSON.stringify({ hash, datum: new Date().toISOString().slice(0, 10), driveId: process.argv[3] }, null, 2) + '\n');
    console.log('eingetragen');
    process.exit(0);
}

const { P, F, E, C, X } = new Function(daten + '\n' + hole('_namePoolsMerged') + '\n' + hole('ensureNamePoolsMerged') +
    '\nensureNamePoolsMerged(); return { P: NAME_POOLS_BY_NATION, F: NATION_NAME_FALLBACK, E: ERA_FIRST_NAMES, C: ERA_FIRST_CLAMP, X: INTAKE_NATION_EXTRA };')();
// Ländernamen wie im Spiel, samt historischer Namen
const anzeige = new Function(['FLAG_IOC_TO_ALPHA2', 'getCountryDisplayName', 'NATION_OPTIONS', '_NATION_NAME_EXTRA', '_nationIntl',
    '_nationNameIntl', '_nationNameMap', 'nationDisplayName'].map(hole).join('\n') + '\nreturn nationDisplayName;')();

// IOC → ISO 3166 numerisch (Kennung der Kartenflächen)
const ISO = Object.fromEntries(`GBR826 GER276 ITA380 FRA250 USA840 BRA076 JPN392 ARG032 ESP724 NED528 BEL056 SUI756 AUT040 SWE752 FIN246 DEN208
AUS036 NZL554 CAN124 MEX484 RSA710 ZIM716 IRL372 POR620 MON492 URU858 VEN862 COL170 RUS643 POL616 CZE203 HUN348 IND356 ISR376 THA764 MAR504 MAS458
INA360 CHN156 EST233 ROU642 BUL100 SRB688 CRO191 SLO705 LTU440 NOR578 GRE300 TUR792 KOR410 CHI152 PER604 EGY818 SAU682 UAE784 QAT634 ALB008 GEO268
AZE031 TKM795 NGR566 GHA288 HKG344 MAC446 TPE158 SGP702 KAZ398 BAN050 TUN788 ALG012 LBA434 JOR400 BRN048 KUW414 IRQ368 LBN422 CRC188 GUA320 PAN591
ECU218 BOL068 PUR630 PHI608 MLT470 LUX442 ISL352 ANG024 KGZ417 UZB860 TJK762 ARM051 BIH070 MKD807 MNE499 VIE704 IRI364 OMA512 JAM388 CYP196 ESA222
BAR052 SEY690 RWA646 UKR804 BLR112 KEN404 SEN686 CIV384 PAK586 LAT428 SVK703 SMR674 SRI144 PAR600 DOM214 CUB192 MOZ508 LIE438 AND020 NEP524`
    .split(/\s+/).map(x => [x.slice(3), x.slice(0, 3)]));

const topo = JSON.parse(lies('tools/namenskarte/welt-50m.json')), BR = 1000, A = [1.340264, -0.081106, 0.000893, 0.003796];
function roh(lon, lat) {
    const l = lon * Math.PI / 180, t = Math.asin(Math.sqrt(3) / 2 * Math.sin(lat * Math.PI / 180)), t2 = t * t, t6 = t2 ** 3;
    return [2 * Math.sqrt(3) * l * Math.cos(t) / (3 * (9 * A[3] * t6 * t2 + 7 * A[2] * t6 + 3 * A[1] * t2 + A[0])),
        t * (A[3] * t6 * t2 + A[2] * t6 + A[1] * t2 + A[0])];
}
const XM = roh(180, 0)[0], K = BR / (2 * XM), Y0 = roh(0, 84)[1];
const proj = (lon, lat) => { const [x, y] = roh(lon, lat); return [Math.round((x + XM) * K * 10), Math.round((Y0 - y) * K * 10)]; };
const HOEHE = Math.round((Y0 - roh(0, -56)[1]) * K);
const { scale: s, translate: tr } = topo.transform;
const boegen = topo.arcs.map(b => { let x = 0, y = 0; return b.map(d => (x += d[0], y += d[1], [x * s[0] + tr[0], y * s[1] + tr[1]])); });
const ring = r => r.flatMap((i, n) => { const b = i < 0 ? [...boegen[~i]].reverse() : boegen[i]; return n ? b.slice(1) : b; });
// world-atlas führt Ringe über die Datumsgrenze hinweg (Tschukotka, Aleuten, Fidschi): abwickeln und an ±180° schneiden
function kappe(p, g, vz) {
    const innen = q => vz * (q[0] - g) <= 0, aus = [];
    p.forEach((b, i) => {
        const a = p[(i || p.length) - 1], t = (g - a[0]) / (b[0] - a[0]);
        if (innen(a) !== innen(b)) aus.push([g, a[1] + t * (b[1] - a[1])]);
        if (innen(b)) aus.push(b);
    });
    return aus;
}
function teile(p) {
    let ab = 0;
    const w = p.map((q, i) => { if (i) { const d = q[0] - p[i - 1][0]; if (d > 180) ab -= 360; else if (d < -180) ab += 360; } return [q[0] + ab, q[1]]; });
    const xs = w.map(q => q[0]);
    if (Math.min(...xs) >= -180.001 && Math.max(...xs) <= 180.001) return [w];
    return [-360, 0, 360].map(v => kappe(kappe(w.map(q => [q[0] + v, q[1]]), 180, 1), -180, -1)).filter(t => t.length > 2);
}
function flaeche(p) {
    let a = 0, cx = 0, cy = 0;
    for (let i = 0; i < p.length; i++) {
        const [x, y] = p[i], [u, v] = p[(i + 1) % p.length], f = x * v - u * y;
        a += f; cx += (x + u) * f; cy += (y + v) * f;
    }
    return a ? { a: Math.abs(a / 2), x: cx / (3 * a), y: cy / (3 * a) } : { a: 0, x: p[0][0], y: p[0][1] };
}

const karte = [], gefunden = new Set();
for (const g of topo.objects.countries.geometries) {
    if (g.id === '010' || !g.arcs) continue;   // Antarktis
    const ioc = ISO[g.id] || null, polys = g.type === 'Polygon' ? [g.arcs] : g.arcs;
    let d = '', gross = { a: -1 }, box = 0;
    for (const pg of polys) pg.forEach((r, ri) => teile(ring(r)).forEach(t => {
        const p = t.map(q => proj(...q)).filter((q, i, a) => !i || q[0] !== a[i - 1][0] || q[1] !== a[i - 1][1]);
        if (!ri) {
            const f = flaeche(p);
            if (f.a > gross.a) { gross = f; const xs = p.map(q => q[0]); box = Math.max(...xs) - Math.min(...xs); }
        }
        if (p.length < 4) return;
        d += 'M' + p[0] + 'l' + p.slice(1).map((q, i) => (q[0] - p[i][0]) + ',' + (q[1] - p[i][1])).join(' ') + 'z';
    }));
    if (ioc) gefunden.add(ioc);
    karte.push({ c: ioc, n: ioc ? undefined : g.properties.name, d, x: Math.round(gross.x), y: Math.round(gross.y), b: Math.round(Math.min(box, Math.sqrt(gross.a) * 1.2)), k: ioc && gross.a < 1200 ? 1 : undefined });
}
const fehlt = Object.keys(P).filter(c => c !== 'INT' && !gefunden.has(c));
if (fehlt.length) throw new Error('Ohne Kartenfläche: ' + fehlt.join(' '));
// Länder ohne eigenes Paket auf Deutsch benennen
const en = new Intl.DisplayNames(['en'], { type: 'region' }), de = new Intl.DisplayNames(['de'], { type: 'region' }), deutsch = {};
for (let a = 65; a < 91; a++) for (let b = 65; b < 91; b++) {
    const k = String.fromCharCode(a, b);
    if (en.of(k) !== k) deutsch[en.of(k).replace(/&/g, 'and')] = de.of(k);
}
const SONDER = { 'Dem. Rep. Congo': 'Kongo (Kinshasa)', 'Congo': 'Kongo (Brazzaville)', 'Central African Rep.': 'Zentralafrikanische Republik', 'S. Sudan': 'Südsudan',
    'W. Sahara': 'Westsahara', 'Eq. Guinea': 'Äquatorialguinea', 'Solomon Is.': 'Salomonen', 'Myanmar': 'Myanmar', 'Palestine': 'Palästina', 'Bosnia and Herz.': 'Bosnien und Herzegowina',
    'Somaliland': 'Somaliland', 'N. Cyprus': 'Nordzypern', 'Falkland Is.': 'Falklandinseln', 'Fr. S. Antarctic Lands': 'Französische Südgebiete',
    'Vatican': 'Vatikanstadt', 'Marshall Is.': 'Marshallinseln', 'N. Mariana Is.': 'Nördliche Marianen', 'U.S. Virgin Is.': 'Amerikanische Jungferninseln',
    'British Virgin Is.': 'Britische Jungferninseln', 'S. Geo. and the Is.': 'Südgeorgien', 'Br. Indian Ocean Ter.': 'Britisches Territorium im Indischen Ozean',
    'Saint Helena': 'St. Helena', 'Pitcairn Is.': 'Pitcairninseln', 'Cayman Is.': 'Kaimaninseln', 'Turks and Caicos Is.': 'Turks- und Caicosinseln',
    'São Tomé and Principe': 'São Tomé und Príncipe', 'St. Vin. and Gren.': 'St. Vincent und die Grenadinen', 'Saint Lucia': 'St. Lucia', 'Cook Is.': 'Cookinseln',
    'Wallis and Futuna Is.': 'Wallis und Futuna', 'St-Martin': 'St. Martin', 'St-Barthélemy': 'St. Barthélemy', 'Fr. Polynesia': 'Französisch-Polynesien',
    'Faeroe Is.': 'Färöer', 'Indian Ocean Ter.': 'Australische Gebiete im Indischen Ozean', 'Heard I. and McDonald Is.': 'Heard und McDonaldinseln',
    'Antigua and Barb.': 'Antigua und Barbuda', 'Siachen Glacier': 'Siachen-Gletscher' };
for (const k of karte) if (k.n) k.n = SONDER[k.n] || deutsch[k.n] || k.n;

const DEK = [1950, 1960, 1970, 1980, 1990, 2000, 2010, 2020, 2030], namen = {};
for (const c of new Set([...Object.keys(P).filter(c => c !== 'INT'), ...Object.keys(F)])) {
    const heute = anzeige(c, 9999), hist = DEK.map(j => { const n = anzeige(c, j + 5); return n === heute ? 0 : n; });
    namen[c] = hist.some(Boolean) ? [heute, hist] : [heute];
}
const version = html.find(z => /const VERSION = /.test(z)).match(/'(.+?)'/)[1];
const js = o => JSON.stringify(o).replace(/<\//g, '<\\/');
const block = `const META=${js({ version, stand: new Date().toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }) })};
const DEK=${js(DEK)},HOEHE=${HOEHE},KARTE=${js(karte)},LAND=${js(namen)};
const NAME_POOLS_BY_NATION=${js(P)},NATION_NAME_FALLBACK=${js(F)},ERA_FIRST_NAMES=${js(E)},ERA_FIRST_CLAMP=${js(C)},INTAKE_NATION_EXTRA=${js(X)};
function ensureNamePoolsMerged(){}
${LOGIK}`;
if (!vorlage.includes('/*DATEN*/')) throw new Error('Platzhalter /*DATEN*/ fehlt in der Vorlage');
fs.writeFileSync(ZIEL, vorlage.replace('/*DATEN*/', () => block));
console.log(`namenskarte.html: ${(fs.statSync(ZIEL).size / 1024).toFixed(0)} KB, ${Object.keys(P).length - 1} Nationen, v${version}, Hash ${hash}`
    + (stand.hash === hash ? ' (unverändert)' : ' (NEU → Kopie nach Drive)'));
