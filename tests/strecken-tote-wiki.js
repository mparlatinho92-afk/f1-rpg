/**
 * strecken-tote-wiki.js — Todesfaelle je Strecke aus der Wikipedia-Liste „List of driver deaths in motorsport“ (14.12.2026)
 *
 *   node tests/strecken-tote-wiki.js <liste.wiki> [--json=datei] [--liste]
 *
 * Eingabe: Rohtext der Seite (…/index.php?title=List_of_driver_deaths_in_motorsport&action=raw), nicht im Repo.
 * Haupttabelle: Name · Datum · Disziplin · Wagen · Meisterschaft · Strecke/Ort · Veranstaltung · Session · Ursache · Quelle.
 * Strecke → F1DB-Strecke (f1db-circuits.json) ueber Linkziel/Name/Ort; Zaehlung je F1DB-Strecke: alle Serien, F1, Session.
 * Vergleich mit Motorsport Memorial: tests/strecken-tote-mm.js (folgt).
 */
'use strict';
const fs = require('fs'), path = require('path');
const datei = process.argv[2];
if (!datei) { console.error('Aufruf: node tests/strecken-tote-wiki.js <liste.wiki>'); process.exit(1); }
const txt = fs.readFileSync(datei, 'utf8');
const CI = require(path.join(__dirname, '..', 'f1db-json-splitted', 'f1db-circuits.json'));
const start = txt.indexOf('{| class="wikitable sortable"');
const tab = txt.slice(start, txt.indexOf('\n|}', start));
const zeilen = tab.split(/\n\|-\s*\n/).slice(1);
const plain = s => String(s || '').replace(/<ref[\s\S]*?(<\/ref>|\/>)/g, '').replace(/\{\{[^{}]*\}\}/g, m => {
    const a = m.slice(2, -2).split('|'); return /^(flagg|flagicon|flagathlete)/i.test(a[0]) ? '' : a[a.length - 1]; })
    .replace(/\[\[([^\]|]*)\|?([^\]]*)\]\]/g, (m, a, b) => (b || a) + ' ⟨' + a + '⟩').replace(/'''?/g, '').replace(/^align="[^"]*"\|/, '').trim();
const recs = [];
for (const z of zeilen) {
    const zellen = z.split(/\n\|/).map(x => x.replace(/^\|/, ''));
    if (zellen.length < 9) continue;
    const [name, datum, disz, wagen, meist, ort, ev, sess, urs] = zellen.map(plain);
    recs.push({ name, datum, jahr: parseInt(datum), disz, meist, ort, ev, sess, urs });
}
// F1DB-Strecken zuordnen: Linkziel oder Name/Ort im Ortstext
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
const schluessel = CI.map(c => ({ id: c.id, keys: [c.name, c.fullName, ...(c.previousNames ? String(c.previousNames).split(/[,;]/) : [])]
    .map(norm).filter(k => k.length >= 4) }));
// Zusatz-Aliasse (Wikipedia-Linkziele)
const ALIAS = { 'nurburgring': 'nurburgring', 'nordschleife': 'nurburgring', 'indianapolis motor speedway': 'indianapolis',
    'circuit de spa francorchamps': 'spa-francorchamps', 'autodromo nazionale monza': 'monza', 'circuit de la sarthe': 'le-mans',
    'silverstone circuit': 'silverstone', 'brands hatch': 'brands-hatch', 'hockenheimring': 'hockenheimring',
    'circuit de monaco': 'monaco', 'watkins glen international': 'watkins-glen', 'imola': 'imola', 'autodromo enzo e dino ferrari': 'imola',
    'zandvoort': 'zandvoort', 'circuit park zandvoort': 'zandvoort', 'kyalami': 'kyalami', 'interlagos': 'interlagos',
    'autodromo jose carlos pace': 'interlagos', 'reims gueux': 'reims', 'rouen les essarts': 'rouen', 'aintree': 'aintree',
    'circuit gilles villeneuve': 'montreal', 'suzuka': 'suzuka', 'suzuka international racing course': 'suzuka',
    'autodromo oscar y juan galvez': 'buenos-aires', 'circuit zolder': 'zolder', 'osterreichring': 'spielberg', 'red bull ring': 'spielberg',
    'sebring international raceway': 'sebring', 'riverside international raceway': 'riverside', 'pescara circuit': 'pescara',
    'avus': 'avus', 'circuit de barcelona catalunya': 'catalunya', 'hungaroring': 'hungaroring', 'jarama': 'jarama',
    'circuito del jarama': 'jarama', 'anderstorp raceway': 'anderstorp', 'scandinavian raceway': 'anderstorp',
    'mosport': 'mosport', 'canadian tire motorsport park': 'mosport', 'long beach': 'long-beach', 'adelaide street circuit': 'adelaide',
    'albert park circuit': 'melbourne', 'circuit paul ricard': 'paul-ricard', 'dijon prenois': 'dijon', 'clermont ferrand': 'clermont-ferrand',
    'charade circuit': 'clermont-ferrand', 'ain diab': 'ain-diab', 'montjuic': 'montjuic', 'pedralbes': 'pedralbes',
    'bremgarten': 'bremgarten', 'circuit bremgarten': 'bremgarten', 'boavista': 'porto', 'monsanto': 'monsanto', 'estoril': 'estoril',
    'circuito do estoril': 'estoril', 'mexico city': 'mexico-city', 'autodromo hermanos rodriguez': 'mexico-city',
    'donington park': 'donington',
    'jacarepagua': 'jacarepagua', 'nivelles': 'nivelles', 'fuji speedway': 'fuji', 'yas marina': 'yas-marina', 'sepang': 'sepang',
    'bahrain international circuit': 'bahrain', 'shanghai international circuit': 'shanghai', 'istanbul park': 'istanbul',
    'marina bay street circuit': 'marina-bay', 'circuit of the americas': 'austin', 'sochi autodrom': 'sochi', 'baku city circuit': 'baku',
    'valencia street circuit': 'valencia', 'korea international circuit': 'yeongam', 'buddh international circuit': 'buddh',
    'magny cours': 'magny-cours', 'circuit de nevers magny cours': 'magny-cours', 'east london': 'east-london', 'prince george circuit': 'east-london',
    'zeltweg': 'zeltweg', 'okayama': 'okayama', 'ti circuit': 'okayama', 'mugello': 'mugello', 'portimao': 'portimao', 'algarve': 'portimao',
    'jeddah': 'jeddah', 'lusail': 'lusail', 'losail': 'lusail', 'riverside': 'riverside', 'sebring': 'sebring',
    'watkins glen': 'watkins-glen', 'spa': 'spa-francorchamps', 'monza': 'monza', 'le mans': 'le-mans', 'silverstone': 'silverstone' };
const ids = new Set(CI.map(c => c.id));
// Stadtkurse, deren Ortsname auch ein Oval/eine andere Anlage traegt (Phoenix International Raceway, Homestead-Miami,
// Las Vegas Motor Speedway, Texas/Dallas, Belle Isle): nur ueber exaktes Linkziel, nie ueber den Ortsnamen
const NUR_LINK = new Set(['phoenix', 'miami', 'caesars-palace', 'las-vegas', 'dallas', 'detroit']);
function zuordnen(ort) {
    const n = norm(ort);
    const links = [...ort.matchAll(/⟨([^⟩]*)⟩/g)].map(m => norm(m[1]));
    for (const l of links) { if (ALIAS[l] && ids.has(ALIAS[l])) return ALIAS[l]; for (const s of schluessel) if (s.keys.includes(l) && (!NUR_LINK.has(s.id) || l.length > 12)) return s.id; }
    for (const [a, id] of Object.entries(ALIAS)) if (ids.has(id) && new RegExp('\\b' + a + '\\b').test(n)) return id;
    for (const s of schluessel) if (!NUR_LINK.has(s.id) && s.keys.some(k => k.length >= 6 && n.includes(k))) return s.id;
    return null;
}
const proStrecke = {};
let zug = 0;
for (const r of recs) {
    r.cid = zuordnen(r.ort);
    if (!r.cid) continue;
    zug++;
    const g = proStrecke[r.cid] = proStrecke[r.cid] || { alle: 0, f1: 0, rennen: 0, training: 0, andere: 0, jahre: [] };
    g.alle++; if (/formula one|formula 1|world championship/i.test(r.meist)) g.f1++;
    if (/race/i.test(r.sess)) g.rennen++; else if (/practice|qualif|test/i.test(r.sess)) g.training++; else g.andere++;
    g.jahre.push(r.jahr);
}
console.log(`Wikipedia-Liste: ${recs.length} Todesfaelle, ${zug} einer F1DB-Strecke zugeordnet (${Object.keys(proStrecke).length} Strecken)`);
const L = Object.entries(proStrecke).sort((a, b) => b[1].alle - a[1].alle);
for (const [c, g] of L.slice(0, process.argv.includes('--liste') ? 999 : 25))
    console.log(`  ${c.padEnd(20)} ${String(g.alle).padStart(3)} (F1 ${g.f1}, Rennen ${g.rennen}, Training/Quali/Test ${g.training}, sonst ${g.andere}) ${Math.min(...g.jahre)}–${Math.max(...g.jahre)}`);
const J = (process.argv.find(a => a.startsWith('--json=')) || '').slice(7);
if (J) fs.writeFileSync(J, JSON.stringify(Object.fromEntries(L.map(([c, g]) => [c, { alle: g.alle, f1: g.f1, rennen: g.rennen, training: g.training }]))));
