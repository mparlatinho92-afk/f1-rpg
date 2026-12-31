// Boxengassen-Starts bis 2025 mit Grund → const F1DB_BOXENSTART in data/f1db.js.
//   node tools/f1db-boxenstart.js              → nur Bericht (Deckung, Gründe je Ära)
//   node tools/f1db-boxenstart.js --schreiben  → schreibt F1DB_BOXENSTART
// WER aus der Box startete, kommt aus F1DB (Rennergebnis, gridPositionText „PL"). WARUM steht dort nicht: die
// Gründe sind von Hand aus den englischen Wikipedia-Rennberichten gelesen (tools/quellen/wiki-rennberichte.json,
// 31.12.2026). Ohne Angabe im Bericht steht „-" (Grund nicht bekannt), nie geraten. Einzige Ausnahme: Heyer 1977
// steht nicht im Text, der unerlaubte Start ist aber allgemein bekannt.
const fs = require('fs'), path = require('path');
const wurzel = path.join(__dirname, '..');
const ziel = path.join(wurzel, 'data', 'f1db.js');

// Kürzel → Text in BOXENSTART_GRUND (index.html)
const GRUENDE = `
224 mike-hailwood -|278 gunnar-nilsson -|291 hans-heyer unerlaubt|556 alex-zanardi -|563 hideki-noda -
583 johnny-herbert tcar|609 jarno-trulli -,ralf-schumacher unfall|647 jean-alesi -|656 luciano-burti tcar
665 juan-pablo-montoya -|673 pedro-de-la-rosa defekt|675 fernando-alonso defekt,tarso-marques defekt
678 giancarlo-fisichella tcar,nick-heidfeld tcar|680 enrique-bernoldi motoraus,alex-yoong tcar
698 kimi-raikkonen reifen,jos-verstappen tcar|699 cristiano-da-matta tcar
700 heinz-harald-frentzen tcar,jos-verstappen -,antonio-pizzonia -,ralph-firman -
701 ralph-firman -,jos-verstappen -,justin-wilson -|703 mark-webber taktik,fernando-alonso tcar
705 kimi-raikkonen -,ralph-firman -|706 nick-heidfeld -|715 giorgio-pantano -|716 gianmaria-bruni -
719 olivier-panis motoraus|721 takuma-sato -,gianmaria-bruni -|722 juan-pablo-montoya tcar|725 olivier-panis motoraus
728 david-coulthard -,nick-heidfeld -|729 michael-schumacher motor|730 zsolt-baumgartner -
731 zsolt-baumgartner -,gianmaria-bruni -|732 kimi-raikkonen motoraus|738 giancarlo-fisichella motoraus
739 rubens-barrichello taktik|742 takuma-sato motoraus|745 takuma-sato -|747 christijan-albers -,robert-doornbos -
748 jacques-villeneuve strafe,tiago-monteiro -|749 jarno-trulli -
750 christijan-albers unfall,narain-karthikeyan -,michael-schumacher unfall|751 tiago-monteiro tcar
753 giancarlo-fisichella motoraus|757 michael-schumacher taktik|760 jarno-trulli umbau|762 sakon-yamamoto chassis
769 christijan-albers taktik|770 rubens-barrichello -|774 christijan-albers -|776 adrian-sutil taktik
777 felipe-massa motoraus,takuma-sato -|778 markus-winkelhock reifen|782 anthony-davidson defekt,giancarlo-fisichella setup
783 vitantonio-liuzzi setup|785 adrian-sutil defekt|786 adrian-sutil chassis|791 heikki-kovalainen motoraus
792 sebastian-vettel -,jenson-button -|794 nico-rosberg setup|797 rubens-barrichello getriebe,adrian-sutil getriebe
799 kazuki-nakajima setup,jenson-button setup,sebastien-bourdais motoraus|800 giancarlo-fisichella -|803 robert-kubica reifen
804 jarno-trulli -,timo-glock -|809 timo-glock umbau|811 adrian-sutil -|816 jaime-alguersuari umbau|817 nick-heidfeld getriebe
818 mark-webber chassis|821 bruno-senna -,karun-chandhok -|822 timo-glock umbau,lucas-di-grassi umbau
824 karun-chandhok umbau|826 fernando-alonso chassis|827 lucas-di-grassi motor|834 kamui-kobayashi -|835 jaime-alguersuari defekt
846 jaime-alguersuari setup|860 pedro-de-la-rosa -|861 jean-eric-vergne umbau|869 michael-schumacher motoraus
876 sebastian-vettel setup,pedro-de-la-rosa defekt|881 mark-webber getriebe
898 max-chilton motoraus,jules-bianchi motoraus,romain-grosjean umbau|903 marcus-ericsson strafe|904 esteban-gutierrez chassis
905 romain-grosjean getriebe|907 marcus-ericsson strafe|908 lewis-hamilton chassis,kevin-magnussen chassis,daniil-kvyat -
910 marcus-ericsson strafe|911 nico-rosberg defekt|914 sebastian-vettel motor|916 daniel-ricciardo umbau,sebastian-vettel umbau
922 carlos-sainz-jr strafe|930 daniil-kvyat chassis|934 carlos-sainz-jr defekt|935 roberto-merhi setup|937 kevin-magnussen strafe
941 felipe-nasr -,max-verstappen -|943 kevin-magnussen umbau|944 felipe-massa umbau,daniil-kvyat chassis|945 marcus-ericsson -
946 marcus-ericsson chassis|954 romain-grosjean umbau|957 daniel-ricciardo defekt|962 jenson-button taktik
963 pascal-wehrlein umbau|965 pascal-wehrlein umbau|975 lewis-hamilton motor|985 fernando-alonso umbau
986 lance-stroll -,sergey-sirotkin umbau,brendon-hartley -|988 lance-stroll umbau|1000 alexander-albon chassis
1001 kimi-raikkonen umbau,robert-kubica setup,pierre-gasly strafe|1002 nico-hulkenberg umbau|1004 kevin-magnussen chassis
1006 george-russell umbau|1010 robert-kubica -|1011 kimi-raikkonen motor|1013 alexander-albon umbau|1014 robert-kubica chassis
1016 sergio-perez strafe|1020 romain-grosjean strafe|1021 kevin-magnussen reifen,romain-grosjean reifen
1032 george-russell unfall,nicholas-latifi zuspaet|1036 sergio-perez defekt|1037 sebastian-vettel defekt|1042 yuki-tsunoda umbau
1045 sergio-perez -|1046 antonio-giovinazzi reifen|1047 kimi-raikkonen umbau,sergio-perez unfall
1048 sergio-perez motor,nicholas-latifi umbau|1054 kimi-raikkonen umbau|1061 guanyu-zhou umbau
1062 lance-stroll defekt,sebastian-vettel defekt|1068 valtteri-bottas motor|1071 pierre-gasly defekt|1074 george-russell motor
1075 pierre-gasly setup|1076 esteban-ocon motor|1078 yuki-tsunoda umbau|1082 sergio-perez -,valtteri-bottas setup
1083 esteban-ocon setup,nico-hulkenberg setup|1086 charles-leclerc setup,logan-sargeant setup
1088 valtteri-bottas reifen,nyck-de-vries setup,kevin-magnussen setup|1091 nico-hulkenberg umbau|1092 kevin-magnussen umbau
1094 guanyu-zhou motor|1097 lance-stroll umbau,nico-hulkenberg umbau,kevin-magnussen umbau,fernando-alonso umbau
1098 lance-stroll umbau|1104 guanyu-zhou umbau|1106 logan-sargeant umbau|1108 fernando-alonso setup
1110 valtteri-bottas umbau,guanyu-zhou umbau|1111 alexander-albon motor|1112 guanyu-zhou setup|1113 sergio-perez motor
1114 pierre-gasly motor|1116 kevin-magnussen motor|1118 lewis-hamilton motor,esteban-ocon motor|1120 george-russell umbau
1121 esteban-ocon motor|1122 carlos-sainz-jr motor|1123 franco-colapinto umbau|1126 oliver-bearman umbau,liam-lawson umbau
1127 liam-lawson umbau|1131 pierre-gasly umbau|1132 yuki-tsunoda umbau|1134 yuki-tsunoda umbau
1135 pierre-gasly motor,liam-lawson motor|1137 franco-colapinto motor
1138 lewis-hamilton motor,kimi-antonelli motor,fernando-alonso motor,carlos-sainz-jr umbau|1139 yuki-tsunoda motor
1140 oliver-bearman motor|1141 isack-hadjar motor,pierre-gasly motor|1143 alexander-albon umbau,pierre-gasly umbau
1146 max-verstappen motor,esteban-ocon motor|1147 yuki-tsunoda motor|1148 franco-colapinto umbau
`;
const tab = {};
for (const eintrag of GRUENDE.trim().split(/[|\n]/)) {
    const [id, rest] = [eintrag.slice(0, eintrag.indexOf(' ')), eintrag.slice(eintrag.indexOf(' ') + 1)];
    tab[id] = Object.fromEntries(rest.split(',').map(x => { const [d, g] = x.split(' '); return [d, g === '-' ? 0 : g]; }));
}

// Deckung in beide Richtungen: jeder PL-Start in F1DB hat eine Zeile, jede Zeile einen PL-Start
const pl = require(path.join(wurzel, 'f1db-json-splitted', 'f1db-races-race-results.json'))
    .filter(o => o.year < 2026 && o.gridPositionText === 'PL');
const fehlt = pl.filter(o => !(tab[o.raceId] && o.driverId in tab[o.raceId])).map(o => `${o.raceId} ${o.year}/${o.round} ${o.driverId}`);
const soll = new Set(pl.map(o => o.raceId + ' ' + o.driverId));
const zuviel = Object.entries(tab).flatMap(([r, m]) => Object.keys(m).map(d => r + ' ' + d)).filter(k => !soll.has(k));
console.log(`F1DB: ${pl.length} Boxengassen-Starts bis 2025 · ohne Zeile: ${fehlt.length} · Zeile ohne F1DB-Eintrag: ${zuviel.length}`);
[...fehlt, ...zuviel].forEach(x => console.log('  ' + x));
for (const [a, b] of [[1950, 1995], [1996, 2002], [2003, 2009], [2010, 2013], [2014, 2021], [2022, 2025]]) {
    const z = {};
    for (const o of pl) if (o.year >= a && o.year <= b) { const g = (tab[o.raceId] || {})[o.driverId] || 'unbekannt'; z[g] = (z[g] || 0) + 1; }
    console.log(`  ${a}–${b}: ` + Object.entries(z).sort((x, y) => y[1] - x[1]).map(([g, n]) => `${g} ${n}`).join(' · '));
}
if (!process.argv.includes('--schreiben')) { console.log('Nichts geschrieben – mit --schreiben übernehmen.'); process.exit(); }
if (fehlt.length || zuviel.length) throw new Error('Deckung unvollständig, nichts geschrieben');

let s = fs.readFileSync(ziel, 'utf8');
const crlf = s.includes('\r\n');
s = s.replace(/\r\n/g, '\n');
const zeile = '        const F1DB_BOXENSTART = ' + JSON.stringify(tab) + ';';
const muster = /^ *const F1DB_BOXENSTART = .*$/m;
if (muster.test(s)) s = s.replace(muster, () => zeile);
else s = s.replace(/^( *const F1DB_STANDINGS = .*)$/m, (m) => m + '\n        // Boxengassen-Starts mit Grund: {raceId: {driverId: Kürzel|0 = nicht bekannt}} (tools/f1db-boxenstart.js, nicht von Hand)\n' + zeile);
fs.writeFileSync(ziel, crlf ? s.replace(/\n/g, '\r\n') : s);
console.log('F1DB_BOXENSTART geschrieben.');
