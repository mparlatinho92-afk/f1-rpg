// ============================================================================
// build-names-v3.js — Paket A v3: volle BigQuery-Datenlast → data/names.js
//
// Eingaben (alle in diesem Ordner):
//   curated-base-v2.js  – eingefrorene v2-Kuration (NIE data/names.js lesen —
//                         sonst wäre der Build nicht idempotent!)
//   fore_agg.csv        – Top-400 männliche Vornamen je Land (country,name,count)
//   sur_agg.csv         – Top-400 Nachnamen je Land
// Ausgaben:
//   ../../data/names.js     – Laufzeit-Quelle (manage-v inliniert sie)
//   names-v3-review.txt     – Review: Köpfe, Zähler, Warnungen je Nation
//
// Gewichts-Modell (Kern von v3):
//   w = max(1, round(100 * (count/maxCount)^ALPHA)) mit ALPHA = 0.6
//   Begründung (analyze-weights.js): linear (α=1) überzeichnet den Kopf, weil
//   die Top-400-Trunkierung die fehlende Tail-Masse dem Kopf zuschlägt
//   (Smith wäre 3,6 % st. real ~1,3 %). α=0.6 reproduziert die realen
//   Bevölkerungsanteile im Kopf (Smith ≈1,4 %, Müller ≈1,5 %) und lässt den
//   Long-Tail leben. ALPHA ist DIE Stellschraube für Kopf-Klumpung.
//
// Ära-Regeln (Datensatz ist gegenwarts-/erwachsenenlastig):
//   early  (<1975)      – bleibt komplett kuratiert, kein Daten-Merge
//   mid    (1975–2009)  – volle Datenlast (≙ heutige Erwachsene = Mid-Ära-Debütanten)
//   modern (≥2010)      – kuratierter Kopf dominiert; Datenmasse gedeckelt
//                         (MODERN_CAP), damit kein 2020er-Rookie "Norbert" häuft
//   Nachnamen           – ära-stabil, volle Datenlast
//   Kuratierte Namen, die in den Daten vorkommen → echtes Daten-Gewicht
//   (Anzeigeform bleibt die kuratierte, z.B. Akzente). Kuratierte ohne
//   Datenbeleg → BUCKET-Mapping (altes 1–5 auf neue Skala).
//
// Sonderkorrekturen (dokumentiert, datenbegründet):
//   USA: Datensatz ist hispanisch verzerrt (Garcia #1 mit 250k vs. Smith 177k;
//        US-Census 2010: Smith 2,44M > Garcia 1,17M). Korrekturfaktor
//        = CensusRatio/DatenRatio ≈ 0,34 auf HISPANIC-Namen (sur & fore).
//   RUS: Datensatz-Transliterationsstil (Aleksandr/Sergey) wird auf den
//        Pool-Stil (Alexander/Sergei) UMBENANNT und die Counts gemerged
//        (v2 hatte sie verworfen → Gewichtsverlust).
//   Neu mit Datenbasis: ARG (v2-Auslassung), NOR, GRE, TUR, KOR (Bonus —
//        bisher nur Fallback DEN/INT; Junior-Welt/Galaxie profitiert direkt).
//   Ohne Datenbasis (wissensbasiert erweitert): AUS/NZL/ZIM (+GB-Datenleihe),
//        VEN (+CO-Datenleihe), THA, MON, CHN, MAR-Vornamen.
//
// Aufruf: node build-names-v3.js   (aus fable-deliverables/name-data/)
// ============================================================================
'use strict';
const fs = require('fs');
const BASE = require('./curated-base-v2.js');
// Paket J (2026-07-17): Vornamen-Router je Ethno-Region. Die Deliverables bleiben
// die Quelle der Wahrheit (classify-forenames.js misst gegen dieselben Regexe).
const J = require('../paketJ-ethno-regionen/region-routes.js');
const JDEFS = require('../paketJ-ethno-regionen/region-defs.js');

const ALPHA = 0.6, SCALE = 100, MODERN_CAP = 14;
// Kuratierte Namen ohne Datenbeleg: 1–5-Bucket → neue Skala (log-artig, s. analyze-weights)
const BUCKET = { 5: 90, 4: 45, 3: 26, 2: 12, 1: 2 };
// Größenklassen: [surTotal, foreTotal, surTorso, foreTorso, modernDup]
// Torso → Pool (echte Gewichte), Rest bis Total → Tails (Gewicht 1).
// modernDup: wie viele Fore-Torso-Namen zusätzlich (gedeckelt) ins modern-Fenster.
const CLASSES = {
    // v4 (Variante B) – Kapazität für Jahrhunderte × dichte Lokalszenen. Torso = gewichteter
    // Kopf (Ära-Kopf bleibt via curated-base geschützt), Masse in kompakte weight-1-Tails.
    big:   { sur: 1500, fore: 600, surT: 450, foreT: 260, modDup: 120 },
    mid:   { sur: 1000, fore: 450, surT: 340, foreT: 210, modDup: 90 },
    small: { sur:  600, fore: 320, surT: 240, foreT: 150, modDup: 60 },
    // SRB (2026-10-02): das RS-Aggregat wird hinter Rang ~350 zu Müll (Orte, Kleinanzeigen,
    // halb rückführbare ASCII-Schreibungen). Kleinere Masse statt endloser Sperrlisten.
    tiny:  { sur:  350, fore: 220, surT: 240, foreT: 150, modDup: 60 },
    // TKM (2026-10-03): Datensatz dünn (Spitze 156 Träger), dahinter Einzelbelege
    micro: { sur:  150, fore: 100, surT:  80, foreT:  60, modDup: 30 }
};

// ── Transliteration & Basis-Filter (aus extract-tails.js portiert) ─────────
const CYR = { 'а':'a','б':'b','в':'v','г':'g','д':'d','е':'e','ё':'e','ж':'zh','з':'z','и':'i','й':'i','к':'k','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f','х':'kh','ц':'ts','ч':'ch','ш':'sh','щ':'shch','ъ':'','ы':'y','ь':'','э':'e','ю':'yu','я':'ya' };
function translit(s) {
    let out = '';
    for (const ch of s) {
        const lo = ch.toLowerCase();
        if (CYR[lo] !== undefined) { const t = CYR[lo]; out += (ch === lo) ? t : (t.charAt(0).toUpperCase() + t.slice(1)); }
        else out += ch;
    }
    return out;
}
// Nationale Umschriften (2026-10-02): BUL-Aggregat ist zu 30 % kyrillisch, je Name 29–51 % —
// Verwerfen verzerrte die Gewichte. Daher umschreiben und auf die lateinische Form zählen.
const CYR_NAT = {
    BG: { 'а':'a','б':'b','в':'v','г':'g','д':'d','е':'e','ж':'zh','з':'z','и':'i','й':'y','к':'k','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f','х':'h','ц':'ts','ч':'ch','ш':'sh','щ':'sht','ъ':'a','ь':'y','ю':'yu','я':'ya' },
    SR: { 'а':'a','б':'b','в':'v','г':'g','д':'d','ђ':'đ','е':'e','ж':'ž','з':'z','и':'i','ј':'j','к':'k','л':'l','љ':'lj','м':'m','н':'n','њ':'nj','о':'o','п':'p','р':'r','с':'s','т':'t','ћ':'ć','у':'u','ф':'f','х':'h','ц':'c','ч':'č','џ':'dž','ш':'š' }
};
function translitNat(s, T) {
    let out = '';
    for (const ch of s) {
        const lo = ch.toLowerCase();
        if (T[lo] !== undefined) { const t = T[lo]; out += (ch === lo) ? t : (t.charAt(0).toUpperCase() + t.slice(1)); }
        else out += ch;
    }
    return out;
}
const hasCyrillic = s => /[Ѐ-ӿ]/.test(s);
const isLatinName = s => /^[A-Za-zÀ-ÖØ-öø-ÿĀ-žŁłŚśŹźŻżĆćŃńĄąĘęİıĞğŞşəƏ][A-Za-zÀ-ÖØ-öø-ÿĀ-žŁłŚśŹźŻżĆćŃńĄąĘęİıĞğŞşəƏ' -]+$/.test(s);
const key = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// ── Kulturfremd-Filter (aus extract-tails.js, unverändert) ──────────────────
const SOUTH_ASIAN = /^(Khan|Patel|Singh|Kaur|Ali|Ahmed|Ahmad|Hussain|Hussein|Shah|Sharma|Kumar|Begum|Bibi|Akhtar|Iqbal|Mahmood|Aslam|Raja|Mistry|Chowdhury|Choudhury|Miah|Uddin|Rahman|Rehman|Islam|Mohammed|Mohamed|Mohammad|Muhammad|Mahmoud|Syed|Sheikh|Malik|Javed|Anwar|Bashir|Yousaf|Gill|Sandhu|Sidhu|Dhaliwal|Brar|Grewal|Dhillon|Bhatti|Chaudhry|Mirza|Abbas|Raza|Riaz|Ashraf|Akram|Saleem|Nazir|Ramzan|Younis|Aziz|Karim|Rashid|Hamid|Amin|Haq|Sultan|Tariq|Zaman|Qureshi|Ansari|Siddiqui|Kapoor|Mehta|Gupta|Verma|Reddy|Nair|Rao|Das|Devi|Yadav|Kumari|Gujjar|Jutt|Butt|Arain|Baig|Cheema|Warraich|Bajwa|Virk|Gondal|Sahi|Sial|Chaudhary|Chauhan)$/i;
const EAST_ASIAN = /^(Nguyen|Tran|Le|Pham|Hoang|Vu|Dang|Bui|Do|Ho|Ngo|Duong|Kim|Park|Choi|Jung|Kang|Cho|Yoon|Jang|Lim|Han|Oh|Shin|Kwon|Wang|Li|Zhang|Liu|Chen|Yang|Zhao|Huang|Zhou|Wu|Xu|Sun|Ma|Zhu|Lin|Guo|Wong|Chan|Cheung|Lam|Leung|Tang|Yeung|Ng|Chow|Tan|Lee|Teo|Goh|Yap|Ong)$/i;
const ARABIC_MAGHREB = /^(Benali|Ben[ -]?[A-Z]?[a-z]+|El[ -][A-Z][a-z]+|Al[ -][A-Z][a-z]+|Haddad|Saidi|Cherif|Bouazza|Bouzid|Hamdi|Trabelsi|Gharbi|Mansouri|Amrani|Alaoui|Idrissi|Tazi|Fassi|Berrada|Diallo|Camara|Traore|Traoré|Keita|Cisse|Cissé|Sylla|Toure|Touré|Konate|Konaté|Coulibaly|Sow|Ba|Bah|Barry|Balde|Kone|Koné|Sissoko|Fofana|Doumbia|Sanogo|Ouattara|Drame|Dramé|Kaba|Sacko|Samake|Dembele|Dembélé)$/i;
const TURKISH = /^(Yilmaz|Yılmaz|Kaya|Demir|Sahin|Şahin|Celik|Çelik|Yildiz|Yıldız|Yildirim|Yıldırım|Ozturk|Öztürk|Aydin|Aydın|Ozdemir|Özdemir|Arslan|Dogan|Doğan|Kilic|Kılıç|Aslan|Cetin|Çetin|Kara|Koc|Koç|Kurt|Ozkan|Özkan|Simsek|Şimşek|Polat|Erdogan|Erdoğan|Yalcin|Yalçın|Gunes|Güneş|Bulut|Tas|Taş|Caliskan|Çalışkan|Turan|Tekin|Aktas|Aktaş|Unal|Ünal|Avci|Avcı|Sen|Şen|Acar|Guler|Güler|Erdem|Ates|Ateş)$/i;
const BALKAN = /(ić|ic|ovic|ović|evic|ević|inac|adzic|adžić|oski|evski|ovski|iu|escu|eanu|oglu|oğlu)$|^(Krasniqi|Gashi|Berisha|Shala|Hoxha|Kelmendi|Morina|Bytyqi|Zeka|Rama|Dervishi|Marku|Gjoka|Leka|Prela)$/i;
const SLAVIC_EAST = /(ov|ev|in|yn|enko|chuk|shvili|adze|yan|ian)$/;
// Für FRA/CAN: OHNE -in/-yn/-ian (Martin, Morin, Perrin, Potvin … sind legitim französisch)
const SLAVIC_NARROW = /(ov|ev|enko|chuk|shvili|adze)$/;
const IBERIAN_PT = /^(Silva|Santos|Ferreira|Pereira|Oliveira|Costa|Rodrigues|Martins|Sousa|Souza|Fernandes|Gomes|Lopes|Ribeiro|Gonçalves|Goncalves|Marques|Carvalho|Almeida|Pinto|Alves|Dias|Teixeira|Correia|Mendes|Moreira|Soares|Da Silva|Dos Santos|De Sousa|Nunes|Freitas|Cardoso|Rocha|Barbosa|Cruz|Neves|Coelho|Cunha|Vieira|Monteiro|Batista|Fonseca|Machado|Da Costa|Reis|Antunes|Matos|Fereira|Miranda|Nogueira|Ramos|Tavares|Azevedo|Barros|Borges|Brito|Cavalcante|Castro|Duarte|Farias|Andrade|Araujo|Araújo|Assis|Aguiar|Abreu|Amorim|Anjos|Amaral)$/i;
const HISPANIC = /^(Garcia|García|Rodriguez|Rodríguez|Martinez|Martínez|Lopez|López|Gonzalez|González|Hernandez|Hernández|Perez|Pérez|Sanchez|Sánchez|Ramirez|Ramírez|Torres|Flores|Rivera|Gomez|Gómez|Diaz|Díaz|Reyes|Morales|Ortiz|Gutierrez|Gutiérrez|Chavez|Chávez|Ramos|Ruiz|Mendoza|Alvarez|Álvarez|Castillo|Jimenez|Jiménez|Vasquez|Vásquez|Vazquez|Vázquez|Moreno|Herrera|Medina|Aguilar|Vargas|Guzman|Guzmán|Mendez|Méndez|Munoz|Muñoz|Rojas|Salazar|Contreras|Suarez|Suárez|Delgado|Pena|Peña|Rios|Ríos|Cabrera|Campos|Vega|Fuentes|Carrillo|Leon|León|Santiago|Dominguez|Domínguez|Maldonado|Espinoza|Valdez|Juarez|Juárez|Molina|Acosta|Ayala|Zamora|Villarreal|Trevino|Treviño|Cortez|Cortés|Soto|Serrano|Solis|Solís|Rosales|Estrada|Zuniga|Zúñiga|Nunez|Núñez|Ochoa|Cardenas|Cárdenas|Navarro|Padilla|Barrera|Camacho|Cervantes|Marquez|Márquez|Escobar|Galvan|Galván|Velasquez|Velásquez|Velazquez|Velázquez|Ibarra|Cisneros|Bautista|Meza|Villanueva|Orozco|Avila|Ávila|Robles|Sandoval|Bravo|Lara|Cano|Quintero|Bermudez|Bermúdez|Osorio|Valencia|Franco|Guerrero|Paredes|Bustamante|Ponce|Salinas|Arroyo|Montoya|Palacios|Zapata|Miranda|Mora|Rincon|Rincón|Uribe|Restrepo|Ospina|Giraldo|Cardona|Correa|Betancur|Zuluaga|Arango|Bedoya|Agudelo|Henao|Sierra|Villa|Gallego|Montes)$/i;
const NORDIC_FOREIGN = new RegExp(SOUTH_ASIAN.source + '|' + EAST_ASIAN.source + '|' + ARABIC_MAGHREB.source + '|' + TURKISH.source + '|' + BALKAN.source, 'i');
// Paket J: GER braucht TURKISH ban-frei, sonst frisst der Ban die türkischen
// Nachnamen bevor ROUTE_LAST_ADD.GER sie nach Region 1 routen kann (Bans laufen
// in Schritt 1, die Route erst in Schritt 3).
const NORDIC_FOREIGN_NO_TR = new RegExp(SOUTH_ASIAN.source + '|' + EAST_ASIAN.source + '|' + ARABIC_MAGHREB.source + '|' + BALKAN.source, 'i');
// Welle 3 (2026-07-18): SWE bekommt eine ex-jugoslawische Region r1 — der
// BALKAN-Ban muss die -ić/-ović-Namen freigeben (Ban läuft vor Route), bannt
// aber weiter albanisch/rumänisch/mazedonisch/-oglu (keine SWE-Region):
const NORDIC_FOREIGN_NO_BLK = new RegExp(SOUTH_ASIAN.source + '|' + EAST_ASIAN.source + '|' + ARABIC_MAGHREB.source + '|' + TURKISH.source, 'i');
const BALKAN_SWE_REST = /(inac|oski|evski|ovski|iu|escu|eanu|oglu|oğlu)$|^(Krasniqi|Gashi|Berisha|Shala|Hoxha|Kelmendi|Morina|Bytyqi|Zeka|Rama|Dervishi|Marku|Gjoka|Leka|Prela|Hoti|Zeqiri|Rexhepi|Ademi|Selimi|Osmani|Shabani)$/i;
const GIVEN_AS_SURNAME = /^(Maria|Jose|José|Juan|Ana|Luis|Luiz|Carlos|Jorge|Pedro|Paulo|Henrique|Antonio|António|Miguel|Manuel|Francisco|Fernando|Ricardo|Eduardo|Daniel|Rafael|Gabriel|Marcos|Mohamed|Ahmed|Ali|Hassan|Omar|Ibrahim|Said|Rachid|Karim|Amine|Youssef|Aziz|Kamal|Adam|Peter|Hans|Johan|Anna|Marie|Jean|Michel|Andre|André|Bernard|Claude|Laurent|Pascal|Christian|Martin|Thomas|Simon|David|Vincent|Robert|Richard|Denis|Georges|Antoine|Julien|Olivier|Rene|René|Roger|Alain|Marcel|Franck|Frank)$/i;
// Weibliche griechische Nachnamensformen (Genitiv-Paare: -poulos→-poulou usw.)
// Weibliche tschechische Nachnamen OHNE Akzent (20.12.2026): -ova und die Adjektivnamen. Eine Liste statt /na$|la$/,
// weil Svoboda, Smetana, Vrána, Skála, Sova … männliche Formen auf -a sind.
const CZE_FEMALE_PLAIN = /((?<!^S)ova|^(Vesela|Nova|Cerna|Mala|Pokorna|Kopecka|Ticha|Novotna|Hruba|Sucha|Dlouha|Kratka|Cervena|Konecna|Stastna|Hola|Bila|Horka|Stara|Nejedla|Skalicka|Placha|Zelena|Rysava|Stranska|Dubska|Hladka|Volna|Studena|Dvorska|Hradecka|Taborska|Slaba|Smutna|Hlavata))$/;
const GREEK_FEMALE = /(opoulou|poulou|idou|iadou|adou|aki)$/i;
// Hispanische US-Vornamen (für Census-Korrektur)
const US_HISP_FIRST = /^(Jose|Juan|Carlos|Luis|Miguel|Jorge|Jesus|Pedro|Rafael|Alejandro|Fernando|Ricardo|Roberto|Eduardo|Javier|Sergio|Alberto|Mario|Manuel|Francisco|Antonio|Angel|Andres|Julio|Ruben|Armando|Enrique|Gerardo|Salvador|Arturo|Alfredo|Ramon|Raul|Cesar|Hector|Oscar|Omar|Pablo|Jaime|Gustavo|Guillermo|Felipe|Rodrigo|Emilio|Ernesto|Diego|Santiago|Cristian|Alfonso|Ignacio|Rodolfo|Adolfo|Humberto|Gilberto|Osvaldo|Marcelo|Mauricio|Esteban|Federico|Gonzalo|Rigoberto|Efrain|Ismael|Israel|Ivan|Joaquin|Leonel|Lorenzo|Marco Antonio|Juan Carlos|Jose Luis)$/i;
// US-Census 2010: Smith 2.442.977, Garcia 1.166.120 → Soll-Ratio Garcia/Smith 0,477.
// Datensatz: Garcia 250.895, Smith 177.637 → Ist-Ratio 1,412. Korrektur = Soll/Ist.
const US_HISP_DAMP = (1166120 / 2442977) / (250895 / 177637); // ≈ 0,338

// ── Akzent-/Stil-Reparatur (aus curate-tails.js portiert + erweitert) ───────
const ACCENT = {
    'Gutierrez':'Gutiérrez','Ramirez':'Ramírez','Jimenez':'Jiménez','Nuñez':'Núñez','Nunez':'Núñez','Mendez':'Méndez','Marquez':'Márquez','Cortes':'Cortés','Leon':'León','Duran':'Durán','Gimenez':'Giménez','Chavez':'Chávez','Guzman':'Guzmán','Juarez':'Juárez','Velazquez':'Velázquez','Velasquez':'Velásquez','Alvarez':'Álvarez','Vasquez':'Vásquez','Hernandez':'Hernández','Gonzalez':'González','Perez':'Pérez','Sanchez':'Sánchez','Garcia':'García','Martinez':'Martínez','Lopez':'López','Rodriguez':'Rodríguez','Gomez':'Gómez','Diaz':'Díaz','Suarez':'Suárez','Mejia':'Mejía','Cardenas':'Cárdenas','Rincon':'Rincón','Rios':'Ríos','Munoz':'Muñoz','Pena':'Peña','Ibanez':'Ibáñez','Fernandez':'Fernández','Cesar':'César','Ivan':'Iván','Raul':'Raúl','Jesus':'Jesús','Andres':'Andrés','Agustin':'Agustín','Oscar':'Óscar','Victor':'Víctor','Angel':'Ángel','Fabian':'Fabián','Jose Luis':'José Luis','Jose Manuel':'José Manuel','Jose Maria':'José María','Miguel Angel':'Miguel Ángel','Martin':'Martín','Ruben':'Rubén','Sebastian':'Sebastián','Jose':'José','Joaquin':'Joaquín','Adrian':'Adrián','Julian':'Julián','Hector':'Héctor','Ramon':'Ramón','Simon':'Simón','Tomas':'Tomás','Nicolas':'Nicolás','Matias':'Matías','Gaston':'Gastón',
    'Frederic':'Frédéric','Jerome':'Jérôme','Mickael':'Mickaël','Gerard':'Gérard','Francois':'François','Clement':'Clément','Noel':'Noël','Benoit':'Benoît','Andre':'André','Rene':'René','Eric':'Éric','Stephane':'Stéphane','Cedric':'Cédric','Lefevre':'Lefèvre','Sebastien':'Sébastien','Jeremy':'Jérémy','Theo':'Théo','Leo':'Léo',
    'Dangelo':"D'Angelo",'Damico':"D'Amico",'Dagostino':"D'Agostino",
    'Oreilly':"O'Reilly",'Oconnell':"O'Connell",'Mcgrath':'McGrath',
    'Grigorev':'Grigoriev','Vasilii':'Vasili','Anatolii':'Anatoli',
    'Mueller':'Müller','Schaefer':'Schäfer','Koenig':'König','Jaeger':'Jäger','Krueger':'Krüger','Schroeder':'Schröder',
    'Goncalves':'Gonçalves','Araujo':'Araújo','Conceicao':'Conceição','Simoes':'Simões','Goncalo':'Gonçalo','Joao':'João','Antonio':'Antônio'
};
// Kontext-Regeln: wo Akzent-Reparatur NICHT greifen darf (portiert)
const NO_ACCENT_NATIONS = new Set(['GER','AUT','SUI','NED','DEN','SWE','GBR','IRL','CZE','POL','HUN','EST','FIN','JPN','RUS','ISR','IND','MAS','INA','MAR','CAN','AUS','NZL','NOR','GRE','TUR','KOR','USA','BUL','SRB','CRO','SLO','LTU','ALB','GEO','AZE','TKM','NGR','GHA','HKG','MAC','TPE','SGP','KAZ','BAN','CHN','TUN','ALG','LBA','IRQ','JOR','LBN','BRN','KUW','PHI','MLT','LUX','ISL','IRI','OMA','JAM','CYP']);   // PHI: Gonzales ohne Akzent
const ES_ONLY = new Set(['Martin','Ruben','Sebastian','Leon','Duran','Victor','Oscar','Angel','Ivan','Fabian','Simon','Adrian','Julian','Jose','Tomas','Nicolas','Cesar','Ramon']);
const FR_NATIONS = new Set(['FRA','BEL','SUI','CAN','MON','LUX']);
const FR_ONLY = new Set(['Frederic','Jerome','Mickael','Gerard','Francois','Clement','Noel','Benoit','Andre','Rene','Eric','Stephane','Cedric','Lefevre','Sebastien','Jeremy','Theo','Leo']);
const DE_ONLY = new Set(['Mueller','Schaefer','Koenig','Jaeger','Krueger','Schroeder']);
const PT_NATIONS = new Set(['POR','BRA','ANG','LUX']);   // LUX: portugiesische Region r1
const PT_ONLY = new Set(['Goncalves','Araujo','Conceicao','Simoes','Goncalo','Joao','Antonio']);
// ── Keltische Grossschreibung (v0.9.17.44) ─────────────────────────────────
// Die Rohdaten liefern "Mcmahon", "Mcdonald", "Obrien" — der Filter weiter unten
// liess das durch, korrigiert wurde nie. Ergebnis: der Pool fuehrte "MacDonald"
// und "Mcdonald" nebeneinander.
//
// Eine pauschale Regel richtet hier Schaden an: Machado, Macedo, Maciel (PT),
// Macias (ES), Machida (JP), Maciej/Maciejewski (PL) und Mchunu (Zulu) fangen
// nur zufaellig so an. Aus ihnen wuerde "MacHado" und "MacIas".
//
// Deshalb zwei Sicherungen: nur in angelsaechsischen Nationen, und nie fuer
// Namen auf der Ausnahmeliste.
const KELT_NATIONEN = new Set(['GBR', 'IRL', 'USA', 'CAN', 'AUS', 'NZL', 'RSA']);
const KELT_AUSNAHMEN = new Set([
    'mack', 'macias', 'maciel', 'macedo', 'maciej', 'maciek', 'maciejewski',
    'mchunu', 'macri', 'macron', 'macomber',
    // eigenstaendige irische Namen, nicht Mac + Stamm (von O Maicin)
    'macken', 'mackle'
]);
function fixCelticCaps(nat, n) {
    // O' ist eindeutig keltisch, unabhaengig von der Nation.
    if (/^O'[a-zà-ÿ]/.test(n)) return "O'" + n.charAt(2).toUpperCase() + n.slice(3);
    if (!KELT_NATIONEN.has(nat)) return n;
    // Getrennte Schreibung: die Rohdaten fuehren vereinzelt "Mc Nulty".
    const sp = /^(Mac|Mc)\s+(\S.*)$/.exec(n);
    if (sp) n = sp[1] + sp[2].charAt(0).toUpperCase() + sp[2].slice(1);
    const m = /^(Mac|Mc)([a-zà-ÿ].*)$/.exec(n);
    if (!m) return n;
    if (KELT_AUSNAHMEN.has(n.toLowerCase())) return n;
    if (m[2].length < 3) return n;            // "Mack", "Macey" — eigenstaendige Namen
    // Auf "Mac" folgt bei keltischen Namen kein "h". Das Muster trennt zuverlaessig:
    // Machado/Macedo (PT), Machida (JP), Machava/Machaba/Machete (Bantu, ueber RSA
    // im Pool) bleiben unangetastet. Bei "Mc" gilt das NICHT — McHugh, McHale sind echt.
    if (m[1] === 'Mac' && /^h/i.test(m[2])) return n;
    return m[1] + m[2].charAt(0).toUpperCase() + m[2].slice(1);
}

function fixName(nat, n) {
    n = fixCelticCaps(nat, n);
    if (!(n in ACCENT)) return n;
    if (ES_ONLY.has(n) && (NO_ACCENT_NATIONS.has(nat) || FR_NATIONS.has(nat))) return n;
    if (FR_ONLY.has(n) && !FR_NATIONS.has(nat) && nat !== 'GER') return n;
    if (FR_ONLY.has(n) && nat === 'GER' && !['Andre','Rene'].includes(n)) return n;
    if (DE_ONLY.has(n) && !['GER','AUT','SUI'].includes(nat)) return n;
    if (PT_ONLY.has(n) && !PT_NATIONS.has(nat)) return n;
    if (n === 'Antonio' && nat !== 'BRA') return n; // Antônio nur BRA; POR nutzt António via Pool
    return ACCENT[n];
}

// Bulgarische Türken/Pomaken: Vornamen und daraus gebildete Nachnamen (Mehmed, Mehmedov, Mehmedova).
const BG_TURKISH = /^(Mehmed|Ahmed|Ali|Mustaf|Hasan|Ismail|Osman|Ibr[iy]?ah?im|Ibryam|Yusein|H[yu]?useyin|Hyusein|Halil|Salih|Ramadan|Emin|Sali|Bayram|Rasim|Shaban|Sabri|Nazif|Fikri|Kemal|Erol|Orhan|Sevgin|Muharem|Musa|Isa|Redzheb|Rejep|Ferad|Feim|Myumyun|Mumun|Ahmet|Mehmet|Huseyin|Hüseyin|Recep|Ayhan|Ercan|Erkan|Ersin|Emre|Metin|Nevzat|Ilhan|Ilker|Gyunay|Gyuner|Shefket|Sezgin|Seyhan|Sevdzhan|Nedzhmi|Nurettin|Ramiz|Rafet|Raif|Bilyal|Bilal|Dzhem|Dzhevdet|Remzi|Zeki|Mustafa|Husein|Usein|Aydin|Sunay|Asan|Ismet|Amet|Samet|Oktay|Gunay|Beyhan|Reyhan|Memet|Shenol|Senol|Sami|Ridvan|Nihat|Eray|Yuksel|Ferdi|Nejdet|Basri|Nurhan|Arif|Ibram|Bilgin|Ibo|Suleyman|Erdinc|Rujdi|Bulent|Musi|Nuray|Gursel|Nazmi|Erdjan|Memo|Yasar|Ozcan|Saban|Hikmet|Redjeb|Akif|Sezer|Niyazi|Fahri|Bekir|Ertan|Guner|Berk|Birol|Bahri|Kadir|Salim|Adem|Yumer|Yusuf|Enis|Ergin|Nedret)(ov|ova|ev|eva)?$/;

const SRB_FOREIGN_FIRST = /^(Edin|Haris|Senad|Admir|Jasmin|Almir|Sead|Mirsad|Enes|Elvis|Aldin|Safet|Semir|Adis|Esad|Suad|Amar|Armin|Amer|Nermin|Enis|Eldin|Elvir|Asmir|Mirza|Ermin|Amel|Edis|Nedzad|Nedžad|Bajram|Ismet|Emin|Enver|Demir|Muamer|Anes|Fatmir|Omer|Alija|Ferid|Dzevad|Džavad|Izet|Naser|Nihad|Fadil|Ramiz|Besim|Bekim|Ramo|Faruk|Dzenan|Dženan|Arben|Sanel|Baki|Anel|Mensur|Ernad|Amil|Resad|Rešad|Rifat|Mujo|Aladin|Rejhan|Belmin|Jusuf|Daris|Mehmed|Nusret|Elvedin|Almin|Zoltan|Attila|Kupujem|Prodajem|Marija|Mali)$/;
// SLO (2026-10-03): das SI-Aggregat ist kosovo-albanisch verseucht — Nachnamen Rang 1–19 alle
// albanisch (Gashi 4760 … erst Rang 20 Novak 555), Vornamen gemischt. Albanische Schreibung
// (xh/ë/ç/q/gj, Anlaut sh/dh) per Muster, der Rest per Liste. Bosniakisch/türkisch mit gesperrt,
// sonst "Senad Zupančič" im selben Pool.
const ALB_SPELLING = /xh|ë|ç|q|gj|^sh|^dh|rr|ll/i;
const SLO_FOREIGN_FIRST = /^(Egzon|Valon|Endrit|Alban|Liridon|Ilir|Ardit|Besnik|Dardan|Granit|Kushtrim|Arben|Armend|Burim|Bekim|Blerim|Fitim|Bujar|Ardian|Arlind|Besart|Agron|Driton|Faton|Jeton|Fatmir|Flamur|Rinor|Mentor|Astrit|Arber|Arbër|Bajram|Artan|Leotrim|Afrim|Visar|Besim|Agim|Labinot|Agon|Drilon|Kastriot|Altin|Arbnor|Naim|Kujtim|Valmir|Berat|Mergim|Albion|Lirim|Arian|Behar|Gzim|Florent|Jetmir|Gazmend|Arton|Bashkim|Fisnik|Arsim|Avni|Fidan|Edon|Enver|Lulzim|Muhamet|Arianit|Edison|Veton|Gentrit|Fatlum|Petrit|Meriton|Besmir|Ardi|Fadil|Andi|Ermal|Taulant|Durim|Kreshnik|Florim|Luan|Naser|Leutrim|Valdrin|Skender|Gent|Lavdim|Shpend|Ylli|Pajtim|Perparim|Lorik|Florian|Fatos|Urim|Dren|Leart|Besi|Festim|Edmond|Ramiz|Ylber|Meti|Gani|Blend|Betim|Isuf|Genc|Erion|Lindi|Doni|Beni|Blendi|Dion|Gezim|Valdet|Kadri|Hysen|Korab|Sokol|Yll|Fatlind|Azem|Erblin|Gashi|Bedri|Ekrem|Atdhe|Arjanit|Rilind|Esat|Fatjon|Krenar|Sali|Sadik|Vali|Milot|Nazmi|Idriz|Imer|Muharrem|Sadri|Leonit|Bleron|Faik|Genti|Nderim|Albi|Hamdi|Avdi|Islam|Fehmi|Haki|Nehat|Rifat|Diar|Rasim|Shkodran|Remzi|Besfort|Loni|Erjon|Hysni|Milaim|Tahir|Edonis|Mustaf|Vedat|Brahim|Riad|Zenel|Labi|Arti|Burhan|Beqir|Lum|Asllan|Arjan|Sherif|Elton|Bledar|Drin|Baki|Arif|Gentian|Halit|Lumi|Luli|Vigan|Suad|Ensar|Herolind|Fazli|Trim|Izet|Adhurim|Ari|Veli|Hekuran|Sabit|Emin|Adonis|Donat|Bardh|Limi|Adriatik|Edis|Krasniqi|Ruzhdi|Reshat|Elvir|Mustafa|Nermin|Berisha|Avdyl|Valton|Eron|Mehdi|Bahri|Sylejman|Shaip|Getoar|Sejdi|Dini|Flori|Elbasan|Isak|Niti|Amel|Ridvan|Gramos|Redon|Fati|Nuhi|Kosova|Butrint|Besjan|Orhan|Omer|Vullnet|Abedin|Mendim|Ajet|Bislim|Eris|Sinan|Jakup|Besar|Irfan|Selman|Dibran|Halim|Miftar|Fikret|Diamant|Sedat|Daut|Sabri|Lendrit|Ermir|Salih|Ideal|Dukagjin|Milazim|Aldin|Rafet|Hamit|Jusuf|Trimi|Shemsi|Hazir|Eroll|Shpat|Nezir|Morina|Argjent|Armir|Gazi|Basri|Sahit|Refki|Goni|Olti|Eduart|Ledion|Ismajl|Aziz|Ragip|Riza|Asmir|Ilmi|Blerton|Defrim|Ajdin|Arbenit|Latif|Gjon|Xeni|Feim|Hasan|Ibrahim|Ahmet|Mehmet|Halil|Osman|Selim|Isa|Musa|Ismail|Murat|Muhamed|Ali|Adnan|Samir|Sami|Ramadan|Adem|Kenan|Amir|Ismet|Elvis|Mirsad|Edin|Emir|Jasmin|Safet|Admir|Enes|Almir|Haris|Senad|Mensur|Faruk|Amar|Sead|Adis|Armin|Ermin|Muamer|Enis)$/;
// LTU (2026-10-03): das LT-Aggregat führt Silben-Müll als Nachnamen (Nesvarbu = "egal", As, Ka, Ma,
// St …), weibliche Formen (-ienė/-aitė/-ytė/-ūtė), Vornamen als Nachnamen und russische Einträge.
// Litauische Männernamen enden praktisch immer auf -as/-is/-ys/-us, Nachnamen zusätzlich auf -a
// (Noreika, Juška) — alles andere ist Fremdform oder Müll.
const LTU_FEMALE = /(ienė|iene|aitė|aite|ytė|yte|ūtė|utė|ute)$/i;
// Männliche Vornamen als Nachnamen sperrt banGivenAsLast datengetrieben (LT-Vornamen-Aggregat).
// Weibliche fehlen dort (nur M) → Liste, dazu Orte/Wörter (Lietuva, Klaipeda, Nuoma = Miete).
const LTU_NOT_SURNAME = /^(Viktorija|Aušra|Laura|Diana|Greta|Emilija|Renata|Edita|Karolina|Irena|Erika|Sandra|Vilma|Oksana|Jurga|Ingrida|Neringa|Raimonda|Elena|Loreta|Kotryna|Jolita|Evelina|Karina|Gabija|Justina|Virginija|Marina|Vaida|Lina|Kristina|Marija|Tina|Ieva|Jurgita|Rasa|Asta|Inga|Rita|Laima|Daiva|Vida|Jolanta|Agne|Egle|Ruta|Dalia|Simona|Monika|Lietuva|Lithuania|Klaipeda|Nuoma|Vardenis|Ponas|Vardas|Ausra)$/;

const SRB_FOREIGN_LAST = /^(Murić|Kalač|Škrijelj|Hodžić|Muratović|Ramović|Nurković|Agović|Adrović|Dautović|Šabotić|Ćorović|Hasanović|Mujević|Omerović|Hadžić|Rastoder|Halilović|Mehović|Međedović|Kastratović|Radončić|Kurpejović|Begović|Ćatović|Musić|Husović|Osmanović|Avdić|Duraković|Sinanović|Sijarić|Redžović|Sabanović|Šabanović|Ibrahimović|Skenderović|Ahmetović|Muković|Sabović|Hamidović|Tahirović|Bećirović|Kurtagić|Spahić|Demirović|Turković|Adžović|Suljević|Seferović|Ljuca|Fetahović|Bihorac|Bajrović|Mahmutović|Mekić|Biševac|Redzović|Hajrović|Gutić|Rebronja|Kurtanović|Kadić|Mulić|Selimović|Kurtović|Musović|Mujović|Kasumović|Ličina|Kuč|Kurti|Camaj|Horvat|Montenegro|Podgorica|Budva|Tivat|Bar|Doo|Hott|Prodajem|Marko|Nikola|Ivan|Dragan|Aleksandar|Dejan|Milan|Miloš|Zoran|Saša|Luka|Vladimir|Goran|Nemanja|Petar|Štefan|Popov|Petrov|Ivanov|Jovanov)$/;

// ── Nation-Konfiguration ────────────────────────────────────────────────────
// iso, cls (Größenklasse), route [regex → regionIdx], banFirst/banLast,
// translit, rename {von:zu} (Stil-Angleichung, Counts werden gemerged)
const CFG = {
    GBR: { iso:'GB', cls:'big', route:[[SOUTH_ASIAN,1]], banLast:[EAST_ASIAN,ARABIC_MAGHREB,TURKISH,BALKAN,SLAVIC_EAST,IBERIAN_PT,HISPANIC,/^(Murphy|Kelly|Walsh|Byrne|Doyle|Ryan|O'|Mc|Mac)/] },
    // banLast: NORDIC_FOREIGN_NO_TR statt NORDIC_FOREIGN (Paket J — türkische
    // Nachnamen werden jetzt nach r1 geroutet statt gebannt). banFirst/routeFirst
    // kommen aus region-routes.js (s. Paket-J-Wiring unter CFG).
    // SLAVIC_NARROW statt SLAVIC_EAST (wie FRA/CAN): die -in$-Branch traf Klein (DE-Rang 14),
    // Stein (70), Hein, Lein — deutsche Kernnamen. Türkische -in-Namen (Şahin/Aydin/Çetin)
    // gehen jetzt per GER_TURKISH_LAST nach r1 statt in den Ban. Iwanow/Petrow bleiben
    // über -ov/-ev draußen. Kein /ski$|cki$/-Ban mehr: Kowalski/Kaminski/Grabowski/Jankowski
    // sind ruhrpott-deutsch (vgl. Podolski/Klose), keine Fremdkörper.
    GER: { iso:'DE', cls:'big', banLast:[NORDIC_FOREIGN_NO_TR,IBERIAN_PT,HISPANIC,SLAVIC_NARROW] },
    ITA: { iso:'IT', cls:'big', banLast:[NORDIC_FOREIGN,HISPANIC,IBERIAN_PT] },
    FRA: { iso:'FR', cls:'big', route:[[ARABIC_MAGHREB,1],[/^(Mohamed|Mehdi|Karim|Yanis|Rayan|Sami|Bilal|Ibrahim|Mamadou|Moussa|Amine|Hamza|Sofiane|Youssef|Abdoulaye|Ousmane|Yassine|Rachid|Farid|Nabil|Malik|Idriss|Souleymane)$/i,1]], banLast:[SOUTH_ASIAN,EAST_ASIAN,TURKISH,BALKAN,IBERIAN_PT,HISPANIC,SLAVIC_NARROW] },
    // USA-Dämpfungen (Census-verankert): Hispanic s.o.; Südasiatisch massiv verzerrt
    // (Patel: Daten 93k/Smith 177k = 0,52 — Census 230k/2,44M = 0,094 → ~0,25);
    // Ostasiatisch fast korrekt (Nguyen Census-Ratio 0,179 vs. Daten 0,183 → 0,85).
    // Zusätzlich philippinisch verzerrte Namen (Cruz: Daten 91k = 12× Census-Ratio) → 0,1
    // Welle 3: route [[HISPANIC,1]] — hispanische Nachnamen (Census-gedämpft,
    // Dämpfung bleibt!) ziehen in Region 1, Paarung nur noch mit r1-Vornamen
    // (USA_HISP_R1_FIRST + Shared). „Carlos Anderson" (1:11) wird unmöglich,
    // Kaggle-Gewichte unverändert.
    USA: { iso:'US', cls:'big', route:[[HISPANIC,1]], dampLast:[[/^(Cruz|Santos|De La Cruz|Dela Cruz|Bautista|Villanueva|Ocampo|Aquino|Manalo)$/i,0.1],[HISPANIC,US_HISP_DAMP],[SOUTH_ASIAN,0.25],[EAST_ASIAN,0.85]], dampFirst:[[US_HISP_FIRST,US_HISP_DAMP]] },
    BRA: { iso:'BR', cls:'big', banLast:[NORDIC_FOREIGN] },
    JPN: { iso:'JP', cls:'big', banLast:[NORDIC_FOREIGN,IBERIAN_PT,HISPANIC], banFirst:[/^(Ricardo|Carlos|Jose|Juan|Luis|Marcos|Paulo|Pedro|Antonio|Daniel|David|Michael|John|Kevin|Alex|Eric|Jun Ho|Min)$/i] },
    ESP: { iso:'ES', cls:'big', route:[[/^(Puig|Vila|Serra|Ferrer|Roca|Soler|Font|Bosch|Mas|Casals|Pujol|Rovira|Sala|Torrent|Riera|Grau|Camps|Comas|Vives|Prat|Ripoll|Batlle|Segarra|Codina)$/,1],[/^(Etxeberria|Agirre|Aguirre|Ibarra|Zubizarreta|Urrutia|Garmendia|Mendizabal|Otegi|Goikoetxea|Zabala|Aranburu|Elorza|Iturbe|Arrieta|Lasa|Zubiri|Etxarri|Olaizola|Larranaga|Larrañaga)$/,2]], banLast:[NORDIC_FOREIGN] },
    ARG: { iso:'AR', cls:'mid' }, // v2-Auslassung — Daten sind sauber (González/Gómez-Kopf)
    NED: { iso:'NL', cls:'mid', banLast:[NORDIC_FOREIGN,IBERIAN_PT,HISPANIC] },
    BEL: { iso:'BE', cls:'mid', route:[[/^(Van|Vande|Vander|De [A-Z]|D'|Ver[a-z]|Claes|Peeters|Janssens|Maes|Mertens|Willems|Wouters|Goossens|Pauwels|Aerts|Michiels|Smets|Martens|Segers|Hendrickx|Vervoort|Vandenberghe|Vanden|Bogaert|Bogaerts|Cools|Coppens|Daems|Dierckx|Geerts|Hermans|Jacobs|Lenaerts|Luyten|Moons|Naessens|Nys|Pittoors|Raes|Roggeman|Smolders|Stevens|Swinnen|Thys|Tielemans|Torfs|Truyens|Verheyen|Verhoeven|Vermeiren|Verstraete|Vos|Wuyts)/,1]], banLast:[NORDIC_FOREIGN,IBERIAN_PT,HISPANIC] },
    SUI: { iso:'CH', cls:'mid', route:[[/^(Favre|Rochat|Bonvin|Chevalley|Duc|Rossier|Perret|Monnier|Grandjean|Berney|Pittet|Bovay|Cornuz|Curdy|Dubuis|Fardel|Gaillard|Genoud|Jaquier|Maillard|Mermoud|Nicollier|Pasche|Rappaz|Rochaix|Savary|Tissot|Vuille|Berthoud|Besson|Bovet|Chappuis|Cretton|Delaloye|Ducret|Dupertuis|Emery|Gross|Magnin|Marclay|Michellod|Morand|Pellaud|Praz|Quennoz|Rausis|Roduit|Terrettaz|Vouillamoz|Aubert|Badan|Blanc|Bourgeois|Braillard|Buffat|Chapuis|Cherpillod|Corboz|Cosandey|Delessert|Desmeules|Gillieron|Jaccard|Jaccoud|Longchamp|Mercier|Meylan|Nicole|Paccaud|Panchaud|Regamey|Vallotton|Vulliamy)$/,1],[/^(Bernasconi|Rossi|Bianchi|Ferrari|Fontana|Galli|Crivelli|Pedrazzini|Albertini|Beretta|Bettosini|Bianda|Bomio|Cattaneo|Colombo|Delco|Delcò|Foletti|Genazzi|Gianinazzi|Guidotti|Lepori|Lucchini|Mazzoleni|Molteni|Mombelli|Pagani|Pedretti|Pellegrini|Piattini|Poretti|Quadri|Realini|Regazzoni|Rezzonico|Riva|Robbiani|Sala|Solari|Storni|Taddei|Vanoni|Vassalli|Zanetti|Zanini)$/,2],[IBERIAN_PT,3]], banLast:[SOUTH_ASIAN,EAST_ASIAN,ARABIC_MAGHREB,TURKISH,BALKAN,SLAVIC_EAST,HISPANIC] },
    AUT: { iso:'AT', cls:'mid', banLast:[NORDIC_FOREIGN,IBERIAN_PT,HISPANIC,/ski$|cki$|ic$|ić$/] },
    // Welle 3: BALKAN aus dem Ban gelöst (Route SWE_EXYU_LAST → r1 via
    // ROUTE_LAST_ADD.SWE), Rest-Balkan bleibt gebannt (BALKAN_SWE_REST).
    SWE: { iso:'SE', cls:'mid', banLast:[NORDIC_FOREIGN_NO_BLK,BALKAN_SWE_REST,IBERIAN_PT,HISPANIC,SLAVIC_EAST] },
    FIN: { iso:'FI', cls:'mid', route:[[/(berg|ström|strom|holm|qvist|kvist|lund|gren|blad|felt|man|sson|stedt|näs|vik|by|backa|fors)$/,1]], banLast:[NORDIC_FOREIGN,IBERIAN_PT,HISPANIC,SLAVIC_EAST] },
    DEN: { iso:'DK', cls:'mid', banLast:[NORDIC_FOREIGN,IBERIAN_PT,HISPANIC,SLAVIC_EAST] },
    NOR: { iso:'NO', cls:'mid', banLast:[NORDIC_FOREIGN,IBERIAN_PT,HISPANIC,SLAVIC_EAST], banFirst:[/^(Mohammed|Mohamed|Muhammad|Ahmed|Ali|Omar|Hassan|Ibrahim|Abdul|Mustafa)$/i] },
    CAN: { iso:'CA', cls:'mid', route:[[/^(Tremblay|Gagnon|Roy|Côté|Cote|Bouchard|Gauthier|Morin|Lavoie|Fortin|Bergeron|Pelletier|Villeneuve|Leblanc|Belanger|Bélanger|Levesque|Lévesque|Girard|Simard|Boucher|Caron|Beaulieu|Cloutier|Dubé|Dube|Poirier|Fournier|Lapointe|Leclerc|Lefebvre|Poulin|Thibault|Nadeau|Martel|Mercier|Bédard|Bedard|Grenier|Lessard|Bernier|Savard|Gagné|Gagne|Ouellet|Paquette|Desjardins|Demers|Perreault|Boudreau|Couture|Laflamme|Larouche|Lachance|Vachon|Dionne|Gosselin|Turcotte|Rioux|Bilodeau|Dufour|Tessier|Lemieux|Charbonneau|Brisson|Beaudoin|Deschamps|Dupuis|Fontaine|Gendron|Giroux|Houle|Labelle|Lacroix|Lambert|Langlois|Lapierre|Larose|Legault|Lemay|Marcoux|Ménard|Menard|Michaud|Moreau|Paradis|Parent|Plante|Proulx|Renaud|Robitaille|Séguin|Seguin|St-Pierre|Therrien|Trudeau|Vaillancourt)$/,1],[SOUTH_ASIAN,2],[EAST_ASIAN,3]], banLast:[ARABIC_MAGHREB,TURKISH,BALKAN,SLAVIC_NARROW,IBERIAN_PT,HISPANIC] },
    MEX: { iso:'MX', cls:'mid' },
    RSA: { iso:'ZA', cls:'mid', route:[[/^(Van |Van[dr]|Du |Le Roux|De [A-Z]|Botha|Pretorius|Venter|Fourie|Nel|Coetzee|Steyn|Kruger|Joubert|Marais|Swanepoel|Viljoen|Vorster|Erasmus|Bezuidenhout|Oosthuizen|Potgieter|Grobler|Meiring|Snyman|Strydom|Uys|Visagie|Wessels|Barnard|Bester|Boshoff|Bosman|Brits|Burger|Claassen|Conradie|Cronje|Engelbrecht|Ferreira|Havenga|Heyns|Jansen|Jordaan|Kotze|Lombard|Lotter|Louw|Malan|Marx|Meyer|Muller|Naude|Olivier|Prinsloo|Rossouw|Scheepers|Schoeman|Smit|Steenkamp|Terblanche|Theron|Truter|Vermaak|Vermeulen)$/,1],[/^(N[dgkctz]|M[bcdfgkhlmnpstv]h?|Dl|Kh[ou]|Zul|Zw|Ts|Hl|X[hou]|S[ei]th|Gum|Bu|Mo[kf]|Ma[bhs]|Ra[md]|Se[bk]|Le[bkt]|Ph|Th[ae]m|Nx|Nq|Gc|Mc[au])/,2]], banLast:[SOUTH_ASIAN,EAST_ASIAN,IBERIAN_PT,HISPANIC] },
    IRL: { iso:'IE', cls:'mid', banLast:[NORDIC_FOREIGN,IBERIAN_PT,HISPANIC,SLAVIC_EAST] },
    POR: { iso:'PT', cls:'mid', banLast:[NORDIC_FOREIGN,HISPANIC] },
    COL: { iso:'CO', cls:'mid' },
    RUS: { iso:'RU', cls:'mid', translit:true, banLast:[/(ova|eva|ina|yna|aya|vna)$/i], banFirst:[/(a|ya)$/i],
           rename:{ 'Aleksandr':'Alexander','Sergey':'Sergei','Dmitrii':'Dmitri','Dmitriy':'Dmitri','Dmitry':'Dmitri','Evgenii':'Evgeni','Evgeniy':'Evgeni','Evgeny':'Evgeni','Aleksei':'Alexei','Aleksey':'Alexei','Alexey':'Alexei','Yurii':'Yuri','Yuriy':'Yuri','Yury':'Yuri','Andrey':'Andrei','Maksim':'Maxim','Vitalii':'Vitali','Vitaliy':'Vitali','Vitaly':'Vitali','Nikolay':'Nikolai','Georgii':'Georgi','Georgiy':'Georgi','Valerii':'Valeri','Valeriy':'Valeri','Valery':'Valeri','Anatoliy':'Anatoli','Anatoly':'Anatoli','Grigorii':'Grigori','Grigoriy':'Grigori' } },
    POL: { iso:'PL', cls:'mid', banLast:[/(ska|cka|zka)$/i,NORDIC_FOREIGN] },
    CZE: { iso:'CZ', cls:'mid', banLast:[/(ová|á)$/,CZE_FEMALE_PLAIN,NORDIC_FOREIGN] },
    HUN: { iso:'HU', cls:'mid', banLast:[NORDIC_FOREIGN] },
    GRE: { iso:'GR', cls:'mid', banLast:[NORDIC_FOREIGN,GREEK_FEMALE,IBERIAN_PT,HISPANIC,/^(Papa|Mustafa|Ahmet|Mehmet|Hasan|Osman|Hussein|Ali Osman|Huseyin|Hüseyin|Ismail|Ramadan|Nikos|Dimitris|Giorgos|Kostas|Giannis|Christos|Vasilis|Vassilis|Panagiotis|Stavros|Michalis|Antonis|Georgios|Konstantinos|Dimitrios|Ioannis|Nikolaos|George|Christo)$/i], banFirst:[/^(Mohamed|Mohammed|Muhammad|Ali|Ahmed|Ahmad|Hassan|Hussein|Omar|George|John|Peter|Mike|Maria)$/i] },
    TUR: { iso:'TR', cls:'mid', banLast:[SOUTH_ASIAN,EAST_ASIAN,IBERIAN_PT,HISPANIC,SLAVIC_EAST] }, // fore_agg hat keine TR-Vornamen → kuratierte Fenster
    URU: { iso:'UY', cls:'small' },
    ISR: { iso:'IL', cls:'small', banLast:[/^(Mohammed|Mohamed|Muhammad|Ahmad|Ahmed|Ali|Mahmoud|Hassan|Khalil|Ibrahim|Omar|Mansour|Taha|Odeh|Salame|Salameh|Jaber|Khoury|Haddad|Srour|Zoabi|Agbaria|Kanaan|Masarwa|Watad|Abu[ -])/i], banFirst:[/^(Mohammed|Mohamed|Muhammad|Ahmad|Ahmed|Ali|Mahmoud|Hassan|Omar|Ibrahim|Khalil|Yousef|Mustafa|Adham|Amir)$/i] },
    IND: { iso:'IN', cls:'small', route:[[/^(Reddy|Nair|Menon|Rao|Iyer|Iyengar|Krishnan|Pillai|Naidu|Naicker|Gowda|Shetty|Hegde|Kamath|Bhat|Nayak|Acharya|Adiga|Kulkarni|Deshpande|Joshi|Patil|Chari|Raman|Rajan|Srinivasan|Subramanian|Subramaniam|Venkatesh|Ramachandran|Balasubramanian|Natarajan|Sundaram|Swamy|Murthy|Murty|Chandran|Menen|Varma|Warrier|Kurup|Panicker|Namboothiri)$/,1]] },
    MAS: { iso:'MY', cls:'small', route:[[/^(Tan|Lee|Lim|Wong|Ng|Chan|Chong|Chin|Ong|Yap|Yong|Teo|Goh|Ho|Chua|Khoo|Toh|Sim|Foo|Gan|Low|Loh|Koh|Tay|Seah|Chew|Cheng|Chia|Yeo|Ang|Oh|Soh|Neo|Kwek|Leong|Liew|Ling|Loke|Mah|Mok|Pang|Phang|Poh|Quah|See|Seow|Sia|Siow|Soo|Tee|Ting|Tong|Wan[g]?|Wee|Yam|Yeap|Yen|Yip|Chai|Chang|Chee|Cheah|Cheok|Chiam|Chiew|Chik|Choo|Chow|Choy|Chu|Chung|Eng|Fong|Fung|Gooi|Heng|Hii|Hoo|Kam|Kang|Kee|Khaw|Khor|Kong|Koo|Kuan|Kwan|Lai|Lam|Lau|Law|Leow|Loo|Lua|Lye|Ma|Nga|Ngu|Oon|Ooi|Ow|Pua|Puah|Saw|Sng|Soong|Su|Sua|Tam|Tang|Tham|Thoo|Tiong|Voon|Wu|Yau|Yew|Yii|Yu|Yuen)$/,1]], banLast:[SOUTH_ASIAN] },
    INA: { iso:'ID', cls:'small' },
    KOR: { iso:'KR', cls:'small', foreCap0:true }, // KR-Vornamen sind Hangul → kuratiert (romanisiert)
    EST: { iso:'EE', cls:'small', route:[[/(ov|ev|in|yn|enko|chuk)$|^(Ivanov|Smirnov|Petrov|Kuznetsov|Popov|Volkov|Sokolov|Nikitin|Orlov|Fjodorov|Fyodorov|Vassiljev|Vasiljev|Aleksejev|Andrejev|Sergejev|Mihhailov|Pavlov|Bogdanov|Stepanov|Semjonov|Tarassov|Kolesnik)/,1]], banLast:[/(ova|eva|ina|yna|aya)$/i], banFirst:[/^(Aleksandr|Sergei|Andrei|Dmitri|Aleksei|Vladimir|Igor|Roman|Oleg|Artur|Maksim|Jevgeni|Pavel|Anton|Nikolai|Aleksander|Sander)$/] },
    MAR: { iso:'MA', cls:'small', foreCap0:true, banLast:[/^(El|Ben|Da|De|Ell|Kech|Wac|None|Ced|Dh|Df|Eh|Ef|Jef|Simo|Fati|Abdo|Amine|Said|Rachid|Hassan|Ahmed|Ali|Youssef|Aziz|Karim|Kamal|Adam|Mohamed)$/i] },
    // Neue Nationen 2026-07-16. CHI/PER/EGY: Aggregat sauber → data-driven (curated Kopf + Aggregat).
    CHI: { iso:'CL', cls:'small', banLast:[SOUTH_ASIAN,EAST_ASIAN,ARABIC_MAGHREB,TURKISH] },
    PER: { iso:'PE', cls:'small', banLast:[SOUTH_ASIAN,EAST_ASIAN,ARABIC_MAGHREB,TURKISH] },
    EGY: { iso:'EG', cls:'small', banLast:[SOUTH_ASIAN,EAST_ASIAN], banFirst:[SOUTH_ASIAN,EAST_ASIAN] },
    // Golf: Roh-Aggregat = südasiatische Expats → foreCap0+surCap0 unterdrückt es, nur curated Gulf-Arabisch.
    SAU: { iso:'SA', cls:'small', foreCap0:true, surCap0:true },
    UAE: { iso:'AE', cls:'small', foreCap0:true, surCap0:true },
    QAT: { iso:'QA', cls:'small', foreCap0:true, surCap0:true },
    // Neue Nationen 2026-10-02 (vorher Fallback INT = 12 Namen). Kyrillisch wird national umgeschrieben
    // (translitNat) und auf die lateinische Form gezählt.
    // BUL: türkisch-muslimische Minderheit gesperrt, sonst entsteht im selben Pool "Ivan Mehmed".
    // Nachnamen enden praktisch immer auf -ov/-ev/-ski/-in; alles andere im Aggregat sind türkische
    // Einzelnamen (Mustafa, Yusuf, Kadir). rename: Chat-Latein "q" = я (Stoqnov → Stoyanov).
    BUL: { iso:'BG', cls:'small', chatQ:true, translitNat:'BG', banLast:[/(ova|eva|ina|ska)$/i, /^(?!.*(ov|ev|ski|in)$)/, BG_TURKISH], banFirst:[BG_TURKISH] },
    // SRB: Aggregat schreibt meist ASCII (Jovanovic). diacritics → Rückführung auf ć/š/ž/đ (s. srbDiacritics).
    // Das RS-Aggregat enthält Montenegro/Sandžak/Kosovo (ME fehlt im Datensatz). Bosniakische und
    // albanische Namen gesperrt wie die türkischen in BUL — sonst "Nikola Murić" im selben Pool.
    // ROU: fehlt im Kaggle-Datensatz. Pool kommt fertig gewichtet aus build-ro-names.js → Aggregat aus.
    ROU: { iso:'RO', cls:'small', foreCap0:true, surCap0:true },
    SRB: { iso:'RS', cls:'tiny', diacritics:true, translitNat:'SR', banLast:[SRB_FOREIGN_LAST, /(a|i)$/], banFirst:[SRB_FOREIGN_FIRST] },
    // Neue Nationen 2026-10-03 (vorher CRO/SLO Fallback INT bzw. CZE, LTU Fallback EST).
    // preferDiacritic: Aggregat führt ASCII- und Diakritik-Schreibung nebeneinander (Arturas 723 /
    // Artūras 492) — key() legt sie zusammen, angezeigt wird die Diakritik-Form, auch wenn sie seltener ist.
    // CRO: Aggregat sauber (Horvat/Marić/Kovačević-Kopf), nur Diakritik-Dubletten.
    CRO: { iso:'HR', cls:'small', preferDiacritic:true, banGivenAsLast:true },
    // SLO: albanischer Teil per Endung (-i/-aj/-u/-a) + Schreibung gesperrt, s. SLO_FOREIGN_FIRST.
    SLO: { iso:'SI', cls:'tiny', preferDiacritic:true, banGivenAsLast:true, rename:{ 'Rožman':'Rozman' }, banLast:[ALB_SPELLING, /(i|aj|u|a)$/, SLO_FOREIGN_FIRST, /(ovic|evic)$/, /^(Hod[zž]i[cć]|Had[zž]i[cć]|Begi[cć]|Šabi[cć]|Sabi[cć]|Halilovi[cć]|Dizdarevi[cć]|Rami[cć]|Muji[cć]|Hasanovi[cć]|Mehmedovi[cć])$/], banFirst:[ALB_SPELLING, SLO_FOREIGN_FIRST] },
    // ALB/GEO/AZE/TKM/NGR/GHA: nations-w3.js (unten per Object.assign)
    LTU: { iso:'LT', cls:'small', preferDiacritic:true, banGivenAsLast:true, banLast:[/^.{1,4}$/, LTU_FEMALE, LTU_NOT_SURNAME, /(skaja|ckaja|nina|tina)$/, /^(?!.*(as|is|ys|us|ius|a)$)/, /(ova|eva|ov|ev|in)$/], banFirst:[/^(?!.*(as|is|ys|us)$)/, LTU_NOT_SURNAME] }
};

const W3 = require('./nations-w3.js');   // Welle 3 (2026-10-03): ALB/GEO/AZE/TKM/NGR/GHA
Object.assign(CFG, W3.CFG);
const W4 = require('./nations-w4.js');   // Welle 4 (2026-10-03): HKG/MAC/TPE/SGP/KAZ/BAN
Object.assign(CFG, W4.CFG);
const WCN = require('./nations-cn.js');  // CHN aus Daten (2026-10-03), Positiv-Prüfung
Object.assign(CFG, WCN.CFG);
const W5 = require('./nations-w5.js');   // Welle 5 (2026-10-03): TUN/ALG/LBA/IRQ/JOR/LBN/BRN/KUW
Object.assign(CFG, W5.CFG);
const W6 = require('./nations-w6.js');   // Welle 6 (2026-10-03): CRC/GUA/PAN/ECU/BOL/PUR/PHI
Object.assign(CFG, W6.CFG);
const W7 = require('./nations-w7.js');   // Welle 7 (2026-10-04): MLT/LUX/ISL/ANG
Object.assign(CFG, W7.CFG);
const W9 = require('./nations-w9.js');   // Welle 9 (2026-10-04): IRI/OMA/JAM/CYP/ESA + BAR/SEY/RWA
Object.assign(CFG, W9.CFG);

// ── Paket-J-Wiring (2026-07-17): Ethno-Regionen ─────────────────────────────
// routeFirst wirkt NUR auf Vornamen, cfg.route NUR noch auf Nachnamen. Vorher lief
// cfg.route auf beide Arten — aber die Muster sind Nachnamen-Regexe, also fiel die
// gesamte Vornamens-Datenmasse in Region 0 (Minderheitsregionen lebten von 9–32
// kuratierten Vornamen). Belege + Wirkung: paketJ-ethno-regionen/REPORT.md §1.
for (const [nat, routes] of Object.entries(J.ROUTE_FIRST)) CFG[nat].routeFirst = routes;
for (const [nat, bans] of Object.entries(J.BAN_FIRST)) CFG[nat].banFirst = bans;
// PREPEND vor ADD: die feineren Routen (GBR Sikh/Hindu/muslimisch) müssen vor
// dem groben [SOUTH_ASIAN, 1] stehen, das sonst alles nach r1 zieht.
for (const [nat, add] of Object.entries(J.ROUTE_LAST_PREPEND || {})) CFG[nat].route = [...add, ...(CFG[nat].route || [])];
for (const [nat, add] of Object.entries(J.ROUTE_LAST_ADD)) CFG[nat].route = [...(CFG[nat].route || []), ...add];
for (const [nat, add] of Object.entries(J.BAN_LAST_ADD)) CFG[nat].banLast = [...(CFG[nat].banLast || []), ...add];
// Welle 3 (2026-07-18): GLOBALE Vornamen-Ethnien-Klassen. Ein Klassen-Name wird
// je Nation nur gebannt, wenn sie ihn nicht routet und er nicht nativ ist —
// die Guard ersetzt den banFirst-Flickenteppich (NED/AUT/DEN hatten keinen,
// NORs scheiterte an Schreibvarianten). MUSS nach dem routeFirst-Wiring laufen.
const GF = require('../paketJ-ethno-regionen/global-first-filters.js');
for (const [nat, cfg] of Object.entries(CFG)) {
    const guard = GF.makeFirstGuard(nat, cfg.routeFirst);
    if (guard) cfg.banFirst = [...(cfg.banFirst || []), guard];
}

// ── Kurationspass (aus curate-tails.js portiert, wirkt jetzt auf die Masse) ──
const OPS = {
    GBR: { drop: { last: ['Louise'] } },
    // Paket J: 'Ali' nicht mehr droppen — wird nach r1 geroutet.
    // Tin/Rin: Daten-Artefakte, keine deutschen Nachnamen (der alte -in$-Ban hatte sie
    // versehentlich miterschlagen; nach dem Wechsel auf SLAVIC_NARROW brauchts den Drop).
    GER: { drop: { last: ['Can','Tin','Rin'] } },
    ITA: { drop: { last: ['Giuseppe','Mauro','Salvatore','Marco','Francesco','Luca','Simone'] } },
    FRA: { drop: { last: ['Ben','Lou','Bou'] },
           move: { last: { 'Ndiaye':1,'Diaby':1,'Diarra':1,'Benoit':0 }, first: { 'Benjamin':0 } } },
    BRA: { drop: { first: ['Maria','Ana'], last: ['Cristina','Aparecida','Junior','Neto','Filho','Felipe','Lucas','Alexandre','Roberto','Augusto','Paula','De Souza','De Oliveira'] } },
    JPN: { drop: { first: ['Marcelo','Roberto','Jorge'] } },
    // Inventur 01.10.2026: "Maria"/"Ana" allein sind weiblich. Doppelnamen (José María) sind
    // eigene Einträge und davon nicht betroffen — drop greift nur auf den exakten Namen.
    POR: { drop: { first: ['Maria','Ana'] } },
    ARG: { drop: { first: ['Maria','María','Ana','Emma'] } },
    MEX: { drop: { first: ['Maria','María'] } },
    COL: { drop: { first: ['Maria','María'] } },
    URU: { drop: { first: ['Maria','María'] } },
    ESP: { drop: { first: ['Mohamed','Javi','Rafa','Fran','Manolo','Pepe','Paco','Curro','Quique','Chema','Maria','María','Ana'], last: ['Garcia Garcia'] },
           move: { first: { 'Joan':1,'Jordi':1,'Marc':1,'Xavi':1,'Pau':1,'Oriol':1,'Mikel':2,'Iker':2,'Ander':2,'Unai':2,'Aitor':2,'Asier':2,'Gorka':2 } } },
    BEL: { drop: { first: ['Mohamed','Ali'], last: ['Ben','Vdb'] },
           move: { last: { 'Desmet':1,'Devos':1,'Lemmens':1,'Dhondt':1,'Wauters':1,'Smet':1,'Declercq':1,'Baert':1,'Lambrechts':1,'Lauwers':1,'Bosmans':1,'Christiaens':1,'Pieters':1,'Cornelis':1,'Timmermans':1,'Janssen':1,'Jansen':1 },
                   first: { 'Eddy':1,'Danny':1,'Tim':1,'Tom':1,'Bart':1,'Jan':1,'Koen':1,'Kris':1,'Wim':1,'Geert':1,'Stijn':1,'Dirk':1,'Steven':1 } } },
    SUI: { drop: { first: ['Carlos','Ali'], last: ['Bajrami','Ramadani','Fernandez','Schmidt'] },
           move: { first: { 'Antonio':2,'Philippe':1,'Alain':1,'Olivier':1,'Laurent':1,'Nicolas':1,'Cédric':1,'Cedric':1,'Didier':1,'Romain':1,'Hugo':1,'Nathan':1,'Gabriel':1,'Bruno':3,'Tiago':3,'Ricardo':3,'Nuno':3,'Diogo':3 } } },
    SWE: { drop: { first: ['Ali','Hanna'] } }, // Hanna = weiblich in SE (Welle-3-Sichtprobe)
    DEN: { drop: { first: ['Ali'] } },
    NOR: { drop: { first: ['Thomas Andre'] } },
    CAN: { move: { last: { 'Lau':3,'Cheng':3,'Chung':3,'Saini':2,'Randhawa':2,'Mann':2 },
                   first: { 'Jean':1,'Claude':1,'Jacques':1,'Gilles':1,'Marcel':1,'Alexandre':1,'Mathieu':1,'Sylvain':1,'Xavier':1,'Olivier':1,'Samuel':1,'Guillaume':1,'Francois':1,'Frédéric':1,'Frederic':1,'Pascal':1,'Rejean':1,'Réjean':1,'Yves':1,'Andre':1,'Luc':1,'Pierre':1,'Michel':1,'Denis':1,'Martin':1,'Stephane':1,'Stéphane':1,'Éric':1 } } },
    RSA: { drop: { last: ['Precious'] },
           move: { first: { 'Thabiso':2,'Lucky':2,'Mandla':2,'Thapelo':2,'Vusi':2,'Sbusiso':2,'Sanele':2,'Thabo':2,'Sipho':2,'Bongani':2,'Tshepo':2,'Themba':2,'Sibusiso':2,'Xolani':2,'Andile':2,'Thulani':2,'Kagiso':2,'Lebogang':2,'Katlego':2,'Tumelo':2,'Karabo':2,'Lesego':2,'Neo':2,'Kabelo':2,'Oupa':2,'Solomon':2,'Moses':2,'Enoch':2,'Piet':1,'Johan':1,'Willem':1,'Jan':1,'Hennie':1,'Koos':1,'Danie':1,'Gert':1,'Pieter':1,'Jaco':1,'Riaan':1,'Christo':1,'Deon':1,'Ruan':1,'Heinrich':1,'Charl':1,'Divan':1,'Janco':1,'Wikus':1,'Hendrik':1,'Francois':1,'Wian':1,'Tiaan':1,'Johannes':1,'Stephanus':1,'Cornelius':1 },
                   last: { 'Moyo':2,'Baloyi':2,'Sibiya':2,'Chauke':2,'Mazibuko':2,'Cele':2,'Mathebula':2,'Molefe':2,'Sibanda':2,'Maluleke':2,'Motaung':2,'Moloi':2,'Zungu':2,'Zondi':2,'Hadebe':2,'Vilakazi':2,'Xaba':2,'Van Wyk':1 } } },
    IRL: { drop: { last: ['Obrien','Oconnor','Osullivan','O Connor','O Brien','O Sullivan','Oneill'] } },
    RUS: { drop: { last: ['Magomedov','Aliev','Ibragimov','Akhmedov','Mamedov','Karimov','Gadzhiev','Yusupov','Abdullaev','Kurbanov','Shevchenko','Bondarenko','Kovalenko','Kravchenko','Tkachenko','Kim','Elena','Natalya','Tatyana','Sergeevich','Sergeevna','Aleksandrovich','Aleksandrovna','Vladimirovich','Aleksandr','Sergei','Vasilev',
        // 01.10.2026 Inventur: weibliche Vornamen, Fragmente/englische Wörter, Kot/Lis (ukr./poln.), Pak/Lee (koreanisch, wie Kim)
        'Olga','Yuliya','Anastasiya','Mariya','Kseniya','Nataliya','Kot','Lis','Bek','Pak','Lee','Nik','Pro','Fox','Cat','Net',
        'Svetlana','Viktoriya','Oksana','Nadezhda','Lyudmila','Evgeniya','Darya','Lyubov',
        // Vatersnamen auf -vich (die auf -vna faengt banLast ab)
        'Nikolaevich','Viktorovich','Ivanovich','Petrovich','Andreevich','Yurevich','Alekseevich','Anatolevich','Mikhailovich','Olegovich','Vasilevich','Valerevich','Igorevich',
        // Vornamen als Nachname (Ivanov bleibt — echter Nachname)
        'Alexander','Andrei','Dmitri','Alexei','Vladimir','Evgeni','Ivan','Maxim','Alex','Mikhail','Roman','Nikolai','Ruslan','Aleks','Igor','Oleg','Pavel','Maks','Vitali','Viktor','German','Yuri','Nikita','Magomed','Anton',
        // Platzhalter (Pupkin = russ. Mustermann, Nevazhno = "egal") und Fremdes
        'Pupkin','Nevazhno','Miller','Smith','Nguyen','Black','White'],
        first: ['Ivanov'] } },
    POL: { drop: { first: ['Tomek','Bartek','Kuba','Wojtek','Anna','Agnieszka','Ewa','Kasia','Katarzyna','Magdalena','Maria','Karolina','Paulina','Vova','Mich'],   // weibl./russ./Fragment: Inventur 01.10.2026
                   last: ['Lena','Kasia','Katarzyna','Magdalena','Ewa',
                   // Standard-Vornamen als Nachname. Marek/Jurek/Janusz/Witek/Lech/Zygmunt/Roman/Borys/Bogdan bleiben: echte Nachnamen
                   'Piotr','Dawid','Filip','Jan','Paweł','Krzysztof','Tomasz','Łukasz','Andrzej','Kamil','Michał','Dominik','Olek','Jacek','Seweryn','Tom','Bartosz','Jarek','Mar','Wiktor','Karol','Damian','Mateusz','Grzegorz','Tobiasz','Marcin','Mirek','Miller'] } },
    CZE: { drop: { first: ['Honza','Jirka','Ondra','Vojta','Kuba','Jarda','Jana','Lucie','Eva','Marie','Vova',   // weibl.: Inventur 01.10.2026
                           'Lenka','Andrea','Hung','Nguyen','Los','Mar','Pan','Lucky'],   // weibl./Fragmente/vietnamesische Nachnamen: 20.12.2026
                   last: ['Lenka','Martina','Hana','Michaela','Nika','Praha','Nka','Honza','Jiri','Tomas','Pop','Petr','Pavel','Jan','Novakova','Novotna','Jana','Lucie','Petra','Eva','Veronika','Black','Smith','Fox',
                   // Standard-Vornamen als Nachname. Marek/Vítek/Kubík/Šimon/Jindra/Vašek/Vít/Hynek/Ludvík/Matouš/Franta/Štěpán/Roman bleiben
                   'Tomáš','Lukáš','Filip','Michal','Jiří','Karel','Josef','Milan','Jonáš','Jakub','Jaroslav','Miroslav','Tom','Zdeněk','John','Rudolf','Radek','Vojtěch','Václav','Štefan','Matyáš','Paul','Alex','Ivan'] } },
    HUN: { drop: { first: ['Nagy'], last: ['László','Tamás','Gábor','Péter','Zoltán','Balázs','Attila','Sándor','István','Zsolt','János','Dávid','József','Csaba','Ferenc','András','Ádám','Máté','Tibor','Bálint','György','Gergely','Imre','Pál','Dániel','Andrea','Katalin','Éva','Judit'] } },
    GRE: { drop: { first: ['Kostas Alt'], last: ['Ali Khan'] } },
    ISR: { drop: { first: ['Mohammad','Mohamad'], last: ['Mohammad','Awad','Abed','Amer','Saleh','Nassar','Salah','Hamdan','Khateeb','Israel','Moshe'] } },
    IND: { drop: { first: ['Mohd'], last: ['Kumari'] } },
    MAS: { drop: { first: ['Mohd','Muhd','Mohamad','Muhamad','Abdul','Mohammad','Wan','Tan','Lee'], last: ['Mohd','Raj'] },
           move: { last: { 'Yee':1 } } },
    INA: { drop: { first: ['Mas','Abdul'], last: ['Sari','Dewi','Putri','Wati','Lestari'] } },
    EST: { drop: { first: ['Alex','Vova'], last: ['Aleksandrovna','Olga','Miller','Smith','Fox','Aleksandr','Andrei','Ivanova','Smirnova','Petrova','Kuznetsova','Vassiljeva','Pavlova','Olen','Kadri','Kristi'] },
           move: { first: { 'Denis':1,'Viktor':1 }, last: { 'Hein':0 } } },
    CRO: { drop: { first: ['Ivana','Ana','Mali','Kiki'], last: ['Marina'] } },
    SLO: { drop: { last: ['Leo','Jan','King','Doo','Love','Ime','Emer','Marc','Smith'] } },
    MAR: { drop: { last: ['Med','Raja','Malak','Fleur','Khadija','Fatima','Mks','Agadir','Widadi','Nour','Rajawi'] } }
};

Object.assign(OPS, W3.OPS);
Object.assign(OPS, W4.OPS);
Object.assign(OPS, W5.OPS);
Object.assign(OPS, W6.OPS);
Object.assign(OPS, W7.OPS);
Object.assign(OPS, W9.OPS);

// ── Neue Pool-Skelette (Bonus-Nationen mit Datenbasis) ──────────────────────
// Vornamen-Fenster kuratiert (Ära-Wissen), Nachnamen kommen komplett aus den Daten.
const RO = require('./ro-names.js');   // node build-ro-names.js (worldnames.xyz + Moldau)
const NEW_POOLS = {
    ROU: { regions: [ { w:1, first: RO.first, last: RO.last } ] },
    // BUL/SRB 2026-10-02: kleiner kuratierter Kopf, Aggregat (BG/RS) füllt den Rest auto-gewichtet.
    BUL: { regions: [ { w:1,
        first: [['Ivan',5],['Georgi',5],['Dimitar',4],['Nikolay',4],['Petar',3],['Stefan',3],['Hristo',3],['Todor',3],['Krasimir',2],['Plamen',2],['Atanas',2],['Vasil',2]],
        last:  [] } ] },
    SRB: { regions: [ { w:1,
        first: [['Nikola',5],['Marko',5],['Aleksandar',4],['Dragan',4],['Milan',4],['Zoran',3],['Dejan',3],['Miloš',3],['Goran',3],['Stefan',3],['Nenad',2],['Nemanja',2]],
        last:  [] } ] },
    // CRO/SLO/LTU 2026-10-03: Kopf mit älteren Jahrgängen (Aggregat ist gegenwartslastig), Rest aus HR/SI/LT.
    CRO: { regions: [ { w:1,
        first: [['Ivan',5],['Josip',5],['Marko',4],['Ante',4],['Tomislav',4],['Stjepan',3],['Franjo',3],['Mato',3],['Zvonimir',3],['Krešimir',2],['Branimir',2],['Drago',2]],
        // echte Nachnamen, die banGivenAsLast sonst träfe (Kralj = Rang 25) — kuratiert = filterimmun, Datengewicht
        last:  [['Kralj',3],['Bogdan',2],['Boban',2],['Lazar',2],['Perica',2],['Marin',2],['Matijaš',1]] } ] },
    SLO: { regions: [ { w:1,
        first: [['Janez',5],['Marko',5],['Franc',4],['Jože',4],['Andrej',4],['Anton',3],['Matjaž',3],['Boštjan',3],['Rok',3],['Primož',2],['Miha',2],['Jure',2]],
        last:  [] } ] },
    LTU: { regions: [ { w:1,
        first: [['Jonas',5],['Antanas',5],['Vytautas',4],['Juozas',4],['Petras',3],['Kazys',3],['Algirdas',3],['Tomas',3],['Mindaugas',3],['Darius',2],['Gediminas',2],['Kęstutis',2]],
        last:  [] } ] },
    // Norwegen (bisher Fallback DEN — eigene Namenswelt, Daten sauber: Hansen/Olsen-Kopf)
    NOR: { regions: [ { w: 1,
        first: {
            early:  [['Ole',4],['Per',4],['Kjell',4],['Odd',3],['Arne',3],['Knut',3],['Gunnar',3],['Leif',3],['Rolf',2],['Einar',2],['Ivar',2],['Reidar',1]],
            mid:    [['Lars',4],['Morten',4],['Espen',4],['Geir',4],['Terje',4],['Rune',4],['Bjørn',4],['Erik',4],['Thomas',4],['Tor',3],['Frode',3],['Kjetil',3],['Trond',3],['Stig',3],['Roger',3],['Petter',3],['Henrik',3],['Marius',3],['Kristian',3],['Anders',3]],
            modern: [['Emil',4],['Sander',4],['Markus',4],['Jonas',4],['Mathias',4],['Magnus',4],['Oskar',3],['Sebastian',3],['Oliver',3],['Filip',3],['Noah',3],['Dennis',2],['Sondre',2],['Aksel',2],['Eirik',2],['Theodor',2]]
        },
        last: [] } ] },
    // Griechenland (bisher INT — Daten nach Expat-/Frauenform-Filter brauchbar)
    GRE: { regions: [ { w: 1,
        first: [['Giorgos',5],['Dimitris',5],['Nikos',5],['Kostas',4],['Giannis',4],['Panagiotis',4],['Vassilis',3],['Christos',3],['Alexandros',3],['Stavros',2],['Michalis',3],['Thanasis',2],['Spyros',2],['Antonis',3]],
        last:  [['Papadopoulos',4],['Papadakis',3],['Oikonomou',3],['Georgiou',3],['Dimitriou',3],['Nikolaou',3],['Vlachos',2],['Makris',2],['Alexiou',2]] } ] },
    // Türkei (bisher INT — Nachnamen-Daten korrekt akzentuiert; Vornamen kuratiert, fore_agg leer)
    TUR: { regions: [ { w: 1,
        first: {
            early:  [['Mehmet',4],['Ahmet',4],['Mustafa',4],['Ali',3],['Hasan',3],['Hüseyin',3],['İbrahim',3],['Osman',2],['Süleyman',2],['Kemal',2],['Orhan',2],['Erol',2]],
            mid:    [['Murat',4],['Emre',4],['Hakan',4],['Gökhan',3],['Serkan',3],['Volkan',3],['Tolga',3],['Burak',3],['Onur',3],['Özgür',3],['Cem',3],['Barış',3],['Serdar',3],['Selçuk',2],['Erhan',2],['Tayfun',2],['Kenan',2],['Levent',2]],
            modern: [['Arda',4],['Mert',4],['Can',4],['Kerem',4],['Ege',3],['Deniz',3],['Efe',3],['Emir',3],['Yiğit',3],['Alp',2],['Berkay',2],['Kuzey',1],['Çınar',1],['Ayaz',1]]
        },
        last: [] } ] },
    // Südkorea (bisher INT — Nachnamen-Daten latein (Kim/Lee/Park), Vornamen romanisiert kuratiert)
    KOR: { regions: [ { w: 1,
        first: [['Min-jun',3],['Seo-jun',3],['Do-yun',3],['Ji-ho',3],['Ha-jun',3],['Ji-hoon',3],['Min-seok',3],['Hyun-woo',3],['Dong-hyun',3],['Sung-min',3],['Jun-seo',2],['Jae-hyun',2],['Woo-jin',2],['Joon-ho',2],['Young-ho',2],['Sang-hoon',2],['Seung-hyun',2],['Jin-woo',2],['Tae-yang',1],['Kyung-min',1]],
        last:  [] } ] },
    // ── Neue Nationen 2026-07-16 ────────────────────────────────────
    // CHI/PER/EGY: curated Kopf, Aggregat (CL/PE/EG) füllt den Rest via CFG.iso auto-gewichtet.
    CHI: { regions: [ { w:1,
        first: [['Juan',5],['Luis',4],['Carlos',4],['José',4],['Jorge',3],['Cristián',3],['Francisco',3],['Rodrigo',3],['Felipe',3],['Sebastián',2],['Matías',2],['Vicente',2]],
        last:  [] } ] },
    PER: { regions: [ { w:1,
        first: [['Luis',5],['Carlos',4],['José',4],['Juan',4],['Jorge',3],['César',3],['Miguel',3],['Víctor',3],['Julio',2],['Diego',2],['Fernando',2],['Renato',2]],
        last:  [['Quispe',3],['Mamani',2],['Huamán',2]] } ] },   // indigene Kern-Nachnamen curated, Aggregat ergänzt
    EGY: { regions: [ { w:1,
        first: [['Ahmed',5],['Mohamed',5],['Mahmoud',4],['Mostafa',3],['Omar',3],['Ali',3],['Amr',3],['Khaled',2],['Hassan',2],['Youssef',2],['Karim',2],['Tarek',2]],
        last:  [] } ] },
    // Golf: curated Gulf-Arabisch (Aggregat = Expats, via CFG surCap0/foreCap0 unterdrückt). Vornamen geteilt, Nachnamen nationseigen (Al-Stamm).
    SAU: { regions: [ { w:1,
        first: [['Mohammed',5],['Abdullah',4],['Ahmed',4],['Ali',3],['Khalid',3],['Faisal',3],['Fahad',3],['Sultan',3],['Nasser',2],['Saeed',2],['Salman',2],['Turki',2],['Bandar',2],['Saud',2],['Abdulaziz',2],['Nawaf',1],['Majid',1],['Rashid',1]],
        last:  [['Al-Qahtani',3],['Al-Ghamdi',3],['Al-Dosari',3],['Al-Harbi',3],['Al-Otaibi',3],['Al-Shammari',2],['Al-Zahrani',2],['Al-Mutairi',2],['Al-Shehri',2],['Al-Amri',2],['Al-Malki',2],['Al-Subaie',1],['Al-Juhani',1],['Al-Anazi',1],['Al-Balawi',1]] } ] },
    UAE: { regions: [ { w:1,
        first: [['Mohammed',5],['Ahmed',4],['Ali',3],['Khalid',3],['Rashid',3],['Saeed',3],['Hamad',3],['Zayed',2],['Sultan',2],['Abdullah',2],['Mansour',2],['Hamdan',2],['Nasser',2],['Majid',2],['Omar',1],['Saif',1]],
        last:  [['Al-Maktoum',3],['Al-Nahyan',3],['Al-Mansoori',3],['Al-Shamsi',3],['Al-Qasimi',2],['Al-Zaabi',2],['Al-Marri',2],['Al-Ali',2],['Al-Hammadi',2],['Al-Suwaidi',2],['Al-Blooshi',1],['Al-Ketbi',1],['Al-Falasi',1],['Al-Nuaimi',1],['Al-Mheiri',1]] } ] },
    QAT: { regions: [ { w:1,
        first: [['Mohammed',5],['Ahmed',4],['Ali',3],['Khalid',3],['Hamad',3],['Nasser',3],['Jassim',2],['Abdullah',2],['Tamim',2],['Khalifa',2],['Faisal',2],['Rashid',2],['Saad',2],['Saif',1],['Yousef',1]],
        last:  [['Al-Thani',3],['Al-Attiyah',3],['Al-Kuwari',3],['Al-Marri',2],['Al-Emadi',2],['Al-Sulaiti',2],['Al-Mannai',2],['Al-Ansari',2],['Al-Mohannadi',2],['Al-Naimi',2],['Al-Hajri',2],['Al-Dosari',1],['Al-Ibrahim',1],['Al-Kubaisi',1],['Al-Malki',1]] } ] }
};

// ── Wissensbasierte Erweiterungen (Nationen OHNE Datenbasis; kuratierte Skala 1–3) ──
// Werden an die bestehenden kuratierten Arrays angehängt (Dedup per key).
const KNOWLEDGE = {
    THA: { r: 0,
        first: [['Somsak',2],['Sompong',2],['Prasert',2],['Suchart',2],['Wichai',2],['Narong',2],['Manop',2],['Anucha',2],['Chaiwat',2],['Sakda',2],['Sombat',2],['Thawatchai',2],['Wirot',1],['Kriangkrai',1],['Suthep',1],['Boonmee',1],['Kamon',1],['Teerapat',1],['Thanawat',1],['Sarawut',1]],
        // Synthetisch aus Thai-Morphemen (keine realen Familien; ersetzt Yoovidhya/Srivaddhanaprabha/
        // Kittikachorn etc. = reale prominente Familien). Thai-Nachnamen sind unikat pro Familie → NIE reale.
        last:  [['Chairat',1],['Chanyothin',1],['Charoenchart',1],['Kaewphon',1],['Kittimongkol',1],['Naruthong',1],['Phansuk',1],['Phromsuk',1],['Prasertphan',1],['Sirirat',1],['Sombatrat',1],['Suksak',1],['Tawanchai',1],['Ananthong',1],['Boonwatthana',1],['Chaikit',1],['Kaewkit',1],['Maneechart',1],['Mongkolchart',1],['Nakasuk',1],['Phansri',1],['Piyakit',1],['Ratanayothin',1],['Rungphan',1],['Sukmongkol',1]] },
    MON: [
        { r: 0,
          first: [['Raphaël',2],['Mathis',2],['Baptiste',2],['Romain',2],['Alexandre',2],['Nicolas',2],['Julien',2],['Sacha',1],['Côme',1],['Aurélien',1]],
          last:  [['Médecin',2],['Crovetto',2],['Gastaud',2],['Boisson',2],['Palmaro',1],['Notari',2],['Marsan',1],['Vatrican',1],['Bellando',1],['Marquet',1],['Gamba',1],['Solamito',1]] },
        { r: 1,
          first: [['Alessandro',2],['Lorenzo',2],['Giulio',1],['Edoardo',1]],
          last:  [['Ricci',2],['Conti',1],['Romano',1],['Vitale',1],['Massa',1]] }
    ],
    CHN: { r: 0,
        first: [['Haoran',2],['Zihao',2],['Jiahao',2],['Zeyu',2],['Yichen',2],['Boyuan',1],['Zhihao',2],['Junhao',1],['Yuxuan',2],['Zhenyu',2],['Sicheng',1],['Weijie',1],['Zhiqiang',1],['Xiaolong',1],['Wenbo',1],['Peng',2],['Lei',2],['Tao',2],['Chao',2],['Jun',2],['Qiang',1],['Bin',1],['Feng',1],['Gang',1],['Guanyu',1]],
        last:  [['He',3],['Gao',3],['Luo',3],['Zheng',3],['Liang',3],['Xie',2],['Tang',2],['Deng',2],['Han',2],['Feng',2],['Cao',2],['Peng',2],['Zeng',2],['Xiao',2],['Tian',2],['Dong',2],['Pan',2],['Yuan',2],['Cai',2],['Jiang',2],['Yu',2],['Du',2],['Ye',2],['Cheng',2],['Wei',2],['Su',2],['Lu',2],['Ding',1],['Ren',1],['Fang',1],['Shen',1],['Qin',1],['Kong',1],['Xue',1],['Hou',1],['Shao',1]] },
    MAR: { r: 0,
        first: [['Amine',2],['Hamza',2],['Anas',2],['Zakaria',2],['Ayoub',2],['Bilal',2],['Ilyas',2],['Reda',2],['Othmane',2],['Soufiane',2],['Nabil',1],['Tarik',1],['Hicham',1],['Abdellah',1],['Yassine',2],['Walid',1],['Khalid',1],['Adil',1],['Mounir',1],['Fouad',1]],
        last:  [] },
    ZIM: { r: 0,
        first: [['Colin',1],['Trevor',1],['Neil',1],['Rod',1],['Bruce',1],['Keith',1],['Des',1],['Basil',1]],
        last:  [] }
};

// ── Daten-Leihe für Nationen ohne eigenen Datensatz (→ Gewicht-1-Tails) ─────
// Kulturell begründet: AUS/NZL/ZIM-Namensstock ist anglo-keltisch (GB+IE),
// VEN-Namensstock ist der gleiche spanische wie CO (minus Antioquia-Marker).
// WELLE 4 (2026-07-18): HISPANIC/IBERIAN_PT sind Namens-Allowlists — „Martín" stand
// nicht drin und landete als ZIM-Nachname im GB-Leihpool („Sam Martín", Rhodesien).
// Struktureller Nachbrenner: spanische Akutformen können in einem GB-Datensatz nie
// legitim sein. Nur auf die GB-Leihen, NICHT auf die IE-Leihen — irische Namen
// tragen Fada (á/í/ó/ú) und wären hier Fehlalarm.
const IBERIAN_ACCENT = /[áíóúñÁÍÓÚÑ]/;

const BORROW = [
    { nat:'AUS', iso:'GB', r:0, sur:120, fore:40, bans:[SOUTH_ASIAN,EAST_ASIAN,ARABIC_MAGHREB,TURKISH,BALKAN,SLAVIC_EAST,IBERIAN_PT,HISPANIC,IBERIAN_ACCENT] },
    { nat:'AUS', iso:'IE', r:0, sur:30,  fore:0,  bans:[NORDIC_FOREIGN,IBERIAN_PT,HISPANIC,SLAVIC_EAST] },
    { nat:'NZL', iso:'GB', r:0, sur:80,  fore:30, bans:[SOUTH_ASIAN,EAST_ASIAN,ARABIC_MAGHREB,TURKISH,BALKAN,SLAVIC_EAST,IBERIAN_PT,HISPANIC,IBERIAN_ACCENT] },
    { nat:'NZL', iso:'IE', r:0, sur:20,  fore:0,  bans:[NORDIC_FOREIGN,IBERIAN_PT,HISPANIC,SLAVIC_EAST] },
    { nat:'ZIM', iso:'GB', r:0, sur:60,  fore:0,  bans:[SOUTH_ASIAN,EAST_ASIAN,ARABIC_MAGHREB,TURKISH,BALKAN,SLAVIC_EAST,IBERIAN_PT,HISPANIC,IBERIAN_ACCENT] },
    { nat:'VEN', iso:'CO', r:0, sur:100, fore:40, bans:[NORDIC_FOREIGN,/^(Restrepo|Ospina|Zuluaga|Bedoya|Agudelo|Henao|Arango|Betancur|Giraldo|Cardona|Montoya|Echeverri|Mejia|Mejía)$/] }
];

// ============================================================================
// Pipeline
// ============================================================================
const readAgg = (file) => {
    const by = new Map();
    for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
        const m = line.match(/^([A-Z]{2}),"(.*)",(\d+)$/);
        if (!m) continue;
        if (!by.has(m[1])) by.set(m[1], []);
        by.get(m[1]).push([m[2], parseInt(m[3], 10)]);
    }
    return by;
};
const foreBy = readAgg('fore_agg.csv');
const surBy = readAgg('sur_agg.csv');
// 2026-10-03: Länder, die erst nachträglich aggregiert wurden (aggregate-names.js … AL,AZ,GE,TM,NG,GH)
for (const [by, file] of [[foreBy, 'w3_fore_agg.csv'], [surBy, 'w3_sur_agg.csv'], [foreBy, 'w4_fore_agg.csv'], [surBy, 'w4_sur_agg.csv']])
    for (const [iso, rows] of readAgg(file)) if (!by.has(iso)) by.set(iso, rows);
// CHN: tiefes Aggregat ersetzt die Top-600 aus fore_agg/sur_agg (dort fast nur englische Rufnamen)
for (const [by, file] of [[foreBy, 'cn_fore_agg.csv'], [surBy, 'cn_sur_agg.csv']])
    for (const [iso, rows] of readAgg(file)) by.set(iso, rows);
// Welle 5: tiefe Aggregate ersetzen die Top-400-Zeilen (TN/SA/AE … stehen dort schon, aber flach).
// w5_fore_u_agg = Länder OHNE Geschlecht im Datensatz (TN/DZ/LY/LB/BH) → Filter über w5_gender_ref.csv.
for (const [by, file] of [[foreBy, 'w5_fore_agg.csv'], [foreBy, 'w5_fore_u_agg.csv'], [surBy, 'w5_sur_agg.csv'], [foreBy, 'w6_fore_agg.csv'], [surBy, 'w6_sur_agg.csv'], [foreBy, 'w7_fore_agg.csv'], [surBy, 'w7_sur_agg.csv'], [foreBy, 'w9_fore_agg.csv'], [surBy, 'w9_sur_agg.csv']])
    for (const [iso, rows] of readAgg(file)) if (rows.length > 5) by.set(iso, rows);
const foreFBy = readAgg('w3_fore_f_agg.csv');   // nur weibliche Vornamen, nur Welle-3/4-Länder
for (const [iso, rows] of readAgg('w4_fore_f_agg.csv')) if (!foreFBy.has(iso)) foreFBy.set(iso, rows);
for (const [iso, rows] of readAgg('w5_fore_f_agg.csv')) if (!foreFBy.has(iso)) foreFBy.set(iso, rows);
for (const [iso, rows] of readAgg('w6_fore_f_agg.csv')) if (!foreFBy.has(iso)) foreFBy.set(iso, rows);
for (const [iso, rows] of readAgg('w7_fore_f_agg.csv')) if (!foreFBy.has(iso)) foreFBy.set(iso, rows);
for (const [iso, rows] of readAgg('w9_fore_f_agg.csv')) if (!foreFBy.has(iso)) foreFBy.set(iso, rows);

// givenRatio: Nachname sperren, wenn derselbe Schlüssel als Vorname (m+w) häufiger belegt ist als
// r × als Nachname. Trennt "Emmanuel"/"Ana" (Vorname) von "Adebayo"/"Kola" (beides, Nachname überwiegt).
const _rawCount = new Map();
function rawCount(by, iso, mk) {
    const id = iso + (by === surBy ? ':s' : by === foreBy ? ':f' : ':w');
    if (!_rawCount.has(id)) {
        const m = new Map();
        for (const [n, c] of (by.get(iso) || [])) { const k = mk(n.trim()); m.set(k, (m.get(k) || 0) + c); }
        _rawCount.set(id, m);
    }
    return _rawCount.get(id);
}

const deepCopy = o => JSON.parse(JSON.stringify(o));
const POOLS = deepCopy(BASE.NAME_POOLS_BY_NATION);
const FALLBACK = deepCopy(BASE.NATION_NAME_FALLBACK);
const TAILS = {}; // wird komplett neu erzeugt

// Neue Pools einhängen, Fallback-Einträge der neuen Nationen entfernen
Object.assign(NEW_POOLS, W3.POOLS);
Object.assign(NEW_POOLS, W4.POOLS);
Object.assign(NEW_POOLS, W5.POOLS);
Object.assign(NEW_POOLS, W6.POOLS);
Object.assign(NEW_POOLS, W7.POOLS);
// Welle 8 (2026-10-04): KGZ/UZB/TJK/ARM/BIH/MKD/MNE/VIE — fertige Pools aus worldnames.xyz (kein CFG, kein Daten-Merge, wie ROU)
const W8 = require('./nations-w8.js');
Object.assign(NEW_POOLS, W8.POOLS);
Object.assign(NEW_POOLS, W9.POOLS);
// Welle 10 (2026-10-04): 15 Nationen mit bisher geborgtem Pool — fertige Pools aus worldnames.xyz
const W10 = require('./nations-w10.js');
Object.assign(NEW_POOLS, W10.POOLS);
for (const [nat, pool] of Object.entries(NEW_POOLS)) POOLS[nat] = deepCopy(pool);
for (const nat of Object.keys(NEW_POOLS)) delete FALLBACK[nat];
// Lettland (kein LV im Datensatz): baltisch wie Litauen, nicht finno-ugrisch wie Estland.
if (!NEW_POOLS.LAT) FALLBACK.LAT = 'LTU';   // seit Welle 10 eigener Pool
// KSA = IOC-Code Saudi-Arabiens; das Spiel nutzt SAU (eigener Pool) → toter Eintrag (2026-10-03)
delete FALLBACK.KSA;
// Historische Staaten erben vom passenden heutigen Pool (2026-10-04, Nutzer-Regel) — vorher still auf INT
// (12 Namen). DDR/GDR/RHO erzeugt der Generator wirklich (NATIONALITY_ONLY_CONSTRUCTORS: EMW, LDS, Alfa Special).
// pickPooledName reicht seit v0.9.18.35 auch die Ära-Kurven des Gebers durch (GER, und ZIM über den GBR-Alias).
Object.assign(FALLBACK, { DDR:'GER', GDR:'GER', FRG:'GER', RHO:'ZIM', URS:'RUS', TCH:'CZE', YUG:'SRB', CEY:'IND' });

// ── Paket J: neue Regionen anhängen + Regionsgewichte (D2/D3) ───────────────
// GER r1 türkisch-deutsch (w 0.04, minYear 1985) ersetzt das bisherige Unterdrücken
// per banFirst durch echtes Trennen. Anhängen hier statt in curated-base-v2.js →
// die eingefrorene v2-Kuration bleibt unangetastet, der Build bleibt idempotent.
// Ein Eintrag darf ein ARRAY mehrerer Regionen sein (GBR-Split: r2 Sikh + r3 Hindu
// in einem Zug) — Reihenfolge im Array = Reihenfolge der neuen Regionsindizes.
for (const [nat, region] of Object.entries(JDEFS.NEW_REGIONS))
    for (const r of (Array.isArray(region) ? region : [region])) POOLS[nat].regions.push(deepCopy(r));
// AUSBAU: Patches auf BESTEHENDE Regionen (CAN r2 → rein südasiatisch, minYear 1990).
// Reihenfolge: NACH NEW_REGIONS-push, VOR WEIGHT_PROPOSALS (dessen Längen-Check 4 CAN-Regionen erwartet).
for (const [nat, patches] of Object.entries(JDEFS.REGION_PATCHES || {}))
    for (const [ri, patch] of Object.entries(patches))
        Object.assign(POOLS[nat].regions[ri], deepCopy(patch));
// Nur RSA/IND/GER sind Änderungen; die übrigen Gewichte hat Paket J D3 als Ist-Stand
// bestätigt (Belege je Zeile in region-defs.js WEIGHT_PROPOSALS).
for (const [nat, p] of Object.entries(JDEFS.WEIGHT_PROPOSALS)) {
    if (p.action !== 'change') continue;
    if (POOLS[nat].regions.length !== p.w.length) throw new Error(`${nat}: Gewichts-Vorschlag hat ${p.w.length} Regionen, Pool hat ${POOLS[nat].regions.length}`);
    p.w.forEach((w, i) => { POOLS[nat].regions[i].w = w; });
}

// ── Zeitsperre am GEBURTSJAHR statt Debütjahr (2026-10-04, Nutzer-Regel) ────
// region-defs.js begründet jedes minYear über den Geburtsjahrgang + Debütalter ~22 („Jahrgänge ~1963+
// debütieren ab ~1985"). Hier zurückgerechnet auf minBirth; das Spiel prüft das Geburtsjahr des Fahrers.
// Das Debütalter selbst ist ära-abhängig (ERA_ROOKIE_AGE) — die Kopplung ans Geburtsjahr erfasst das von selbst.
const DEBUT_AGE = 22;
for (const pool of Object.values(POOLS)) for (const r of pool.regions) {
    if (r.minYear) { r.minBirth = r.minYear - DEBUT_AGE; delete r.minYear; }
}

// ── USA r2 asiatisch-amerikanisch (2026-10-04) ──────────────────────────────
// Vorher in r0: 12 Pool- + 14 Schwanz-Namen, 4,4 % des Gewichts (Nguyen, Patel, Kim, Chen) — ohne Zeitsperre.
// Einwanderungsreform 1965, vietnamesische Zuwanderung ab 1975 → minBirth 1960. Vornamen der 2. Generation
// westlich; ohne Herkunfts-Vornamen, weil die Region süd- und ostasiatisch gemischt ist („Raj Nguyen" vermeiden).
// Gewicht vorläufig fest 0.04 — Schritt B ersetzt es durch eine Kurve je Geburtsjahr.
const US_JAPANESE = /^(Tanaka|Yamamoto|Nakamura|Kobayashi|Watanabe|Ito|Sato|Suzuki|Takahashi|Yamada|Sasaki|Kato|Yoshida|Matsumoto|Inoue|Kimura|Hayashi|Shimizu|Yamaguchi|Mori|Ikeda|Hashimoto|Ishikawa|Ogawa|Okada|Fujita|Goto|Hasegawa|Murakami|Kondo|Sakamoto|Aoki|Fujii|Nishimura|Fukuda|Miura|Fujiwara|Okamoto|Matsuda|Nakagawa|Harada|Tamura|Takeuchi|Nakayama|Ueda|Morita|Miyamoto|Takeda|Murata|Sugiyama|Matsui|Nomura|Kikuchi)$/;
const US_ASIAN_LAST = { test: n => (EAST_ASIAN.test(n) && n !== 'Lee') || US_JAPANESE.test(n) || (SOUTH_ASIAN.test(n) && !/^(Gill|Mann|Das|Raja|Islam|Ali|Malik|Khan|Shah|Mohammed|Mohamed|Mohammad|Muhammad|Ahmed|Ahmad|Hussain|Hussein|Rahman|Rehman|Begum|Bibi|Hamid|Karim|Rashid|Amin|Aziz|Abbas|Raza|Syed|Sheikh|Sultan|Tariq|Zaman)$/.test(n)) };
POOLS.USA.regions.push({ w: 0.04, minBirth: 1960,
    first: [['Kevin',5],['Brian',4],['Jason',4],['Eric',4],['Andrew',4],['Daniel',4],['David',4],['Michael',4],['Ryan',4],['Justin',3],['Steven',3],['Jonathan',3],
            ['Alex',3],['Brandon',3],['Matthew',3],['Christopher',3],['Anthony',3],['Peter',3],['Victor',2],['Vincent',2],['Kenneth',2],['Raymond',2],['Dennis',2],['Sean',2],
            ['Nathan',3],['Ethan',3],['Aaron',2],['Jeffrey',2],['Calvin',2],['Derek',2]],
    last: [] });
CFG.USA.route = [...(CFG.USA.route || []), [US_ASIAN_LAST, 2]];

// ── Regionsgewicht als Kurve je GEBURTSjahr (wBy, 2026-10-04) ──────────────
// Das Spiel interpoliert linear zwischen den Stützstellen und hält die Randwerte; ohne wBy gilt w.
// USA r1 hispanisch: hispanischer Geburtenanteil (Pew-Bevölkerungsanteil 1960 3,5 · 1970 4,7 · 1980 6,5 · 1990 8,8 ·
// 2000 12,5 % × 1,6 = Verhältnis Geburten/Bevölkerung laut CDC 1990: 595.073 und 2000: 815.868 hispanische Geburten
// = 14,3 bzw. 20,1 %) × 0,6 Motorsport-Faktor — so ergibt Jahrgang 2000 wieder das bisherige feste w 0.12.
// Vor 1960 hochgerechnet (Pew nennt keine Werte). Befund: BEFUNDE.md 04.10.2026 (3).
POOLS.USA.regions[1].wBy = [[1940, 0.013], [1960, 0.034], [1970, 0.045], [1980, 0.062], [1990, 0.085], [2000, 0.12], [2010, 0.15]];
// USA r2 asiatisch: Pew-Bevölkerungsanteil 1960 0,6 · 1980 1,5 · 2000 3,6 · 2010 4,7 % (Faktor 1, ohne Geburtenkorrektur)
POOLS.USA.regions[2].wBy = [[1960, 0.006], [1980, 0.015], [2000, 0.036], [2010, 0.047]];

// ── Lecks in einheimischen Hauptregionen (2026-10-04) ──────────────────────
// Nachnamen hatten keine globale Sperre wie Vornamen (Paket J): albanische Namen im deutschen/österreichischen/
// schwedischen Schwanz („Paul Osmani", auch in der DDR 1955), rumänische (Popa) in ITA/ESP. Keine passende Region →
// raus aus r0. (SWE r1 ex-jugoslawisch ist bosnisch, nicht albanisch — bleibt unberührt.)
const ALB_LAST = /^(Osmani|Hasani|Rexhepi|Shabani|Ademi|Selimi|Ismaili|Jashari|Bajrami|Ramadani|Sejdiu|Hyseni|Zeqiri|Aliu|Musliu|Avdiu|Beqiri|Halili|Krasniqi|Gashi|Berisha|Shala|Hoxha|Kelmendi|Morina|Bytyqi|Zeka|Rama|Dervishi|Marku|Gjoka|Leka|Prela|Hoti|Sinani|Kurti|Ahmeti|Mehmeti|Asani|Idrizi|Iseni|Jakupi|Memeti|Mustafi|Rushiti|Salihu|Sadiku|Ibrahimi|Fazliu|Haxhiu|Kastrati|Bislimi|Emini|Veseli|Xhaferi|Zekiri)$/;
const RO_LAST = /^(Popa|Pop|Popescu|Ionescu|Rusu|Lungu|Ciobanu|Munteanu|Moldovan|Dumitrescu|Stoica|Gheorghiu|Nistor|Dobre)$|(escu|eanu)$/;
for (const nat of ['GER','AUT','SUI','SWE','DEN','NOR','NED','BEL','FIN','ITA','ESP','FRA','GBR','IRL'])
    if (CFG[nat]) CFG[nat].banLast = [...(CFG[nat].banLast || []), ALB_LAST, RO_LAST];

// Wissens-Erweiterungen anhängen (Dedup gegen Bestand)
function appendKnowledge(nat, spec) {
    const region = POOLS[nat].regions[spec.r];
    const haveL = new Set(region.last.map(e => key(e[0])));
    for (const [n, w] of (spec.last || [])) if (!haveL.has(key(n))) { region.last.push([n, w]); haveL.add(key(n)); }
    const firstArrs = Array.isArray(region.first) ? [region.first] : [region.first.mid, region.first.modern];
    // flach: direkt; Fenster: mid+modern (Erweiterungen sind gegenwartsnah kuratiert)
    for (const arr of firstArrs) {
        const have = new Set(arr.map(e => key(e[0])));
        for (const [n, w] of (spec.first || [])) if (!have.has(key(n))) { arr.push([n, w]); have.add(key(n)); }
    }
}
for (const [nat, spec] of Object.entries(KNOWLEDGE)) {
    for (const s of Array.isArray(spec) ? spec : [spec]) appendKnowledge(nat, s);
}

// ── Ära-Split-Flachlegung (v0.9.14.78, Nutzer-Entscheidung 2026-07-17) ──────
// Nur bei diesen 5 Nationen ist der native Vornamen-Trendwandel wirklich auffällig
// (DE Karl-Heinz/Horst → Leon/Luca; GB/US Nigel/Graham → Jack/Harry; FR Jean/Guy → Hugo/Léo;
// IT mild). Alle anderen: flach.
//
// WARUM: Der Split machte `early` zum Stub — 32 von 33 gesplitteten Nationen hatten
// eff < 25, meist exakt 10 Namen (eff ~9). Ein NED-Fahrer von 1955 zog seinen Vornamen
// aus zwölf. Und das war mit Daten NICHT heilbar: die Aggregat-Masse fließt nur nach
// mid (+modDup→modern), `early` bekam nie etwas, weil die Kaggle-Quelle ein
// Gegenwarts-Schnappschuss ohne 1930er-Häufigkeiten ist.
// Flach = voller tiefer Pool in ALLEN Ären. Kauft milden Anachronismus, der bei diesen
// Nationen nicht auffällt (ihre Namen datieren kaum).
// Die 5 Keep-Nationen bekommen echte Geburtsjahrgangs-Verteilungen → Fable-Paket I.
// Analyse: fable-deliverables/name-data/analysis/pyramid-300kart-nation-demand.md §11
const ERA_SPLIT_KEEP = new Set(['GER', 'GBR', 'USA', 'FRA', 'ITA']);

let _flattened = 0;
for (const [nat, pool] of Object.entries(POOLS)) {
    if (ERA_SPLIT_KEEP.has(nat)) continue;
    for (const region of pool.regions) {
        if (!region.first || Array.isArray(region.first)) continue;   // schon flach
        // Union über die 3 Fenster, dedup nach key(). Alle Gewichte stehen hier noch auf
        // der kuratierten 1–5-Skala (der Daten-Merge kommt erst danach) → max() ist fair.
        const merged = new Map();
        for (const win of ['early', 'mid', 'modern']) {
            for (const [n, w] of (region.first[win] || [])) {
                const k = key(n);
                const prev = merged.get(k);
                if (!prev || w > prev[1]) merged.set(k, [n, w]);
            }
        }
        region.first = [...merged.values()];
        _flattened++;
    }
}
console.log(`Ära-Split flachgelegt: ${_flattened} Regionen in ${Object.keys(POOLS).length - [...ERA_SPLIT_KEEP].filter(n => POOLS[n]).length} Nationen (Keep: ${[...ERA_SPLIT_KEEP].join('/')})`);

// Kern: eine Nation+Art (first/last) aus den Daten mergen
const report = [];
// SRB: das Aggregat schreibt serbische Namen fast immer ASCII (Jovanovic, Djordjevic, Milos).
// Rückführung datengetrieben: jede Diakritik-Schreibung aus RS+HR (gleiches Lateinalphabet)
// wird unter ihrem ASCII-Schlüssel abgelegt, die häufigste gewinnt. Ohne Treffer greifen nur
// zwei sichere Regeln: Nachname -ic → -ić, Dj/dj → Đ/đ. (š/ž/č sind ohne Daten nicht ableitbar.)
const asciiKey = s => key(s.replace(/đ/g, 'dj').replace(/Đ/g, 'Dj'));
let _srbDiac = null;
function srbDiacritics(name, kind) {
    if (!_srbDiac) {
        _srbDiac = new Map();
        for (const by of [surBy, foreBy]) for (const iso of ['RS', 'HR']) for (const [n, c] of (by.get(iso) || [])) {
            if (!/[čćšžđČĆŠŽĐ]/.test(n)) continue;
            const k = asciiKey(n), have = _srbDiac.get(k);
            if (!have || have.c < c) _srbDiac.set(k, { n, c });
        }
    }
    // Ohne Diakritik-Variante im Datensatz — von Hand (Sichtprüfung 02.10.2026)
    const SRB_FIX = { Jovicevic:'Jovičević', Jovicević:'Jovičević', Milacic:'Milačić', Bogicevic:'Bogićević', Karadzic:'Karadžić', Gardasevic:'Gardašević',
        Glisic:'Glišić', Tesic:'Tešić', Mijuskovic:'Mijušković', Djuricic:'Đuričić', Cirkovic:'Ćirković', Blazo:'Blažo', Drasko:'Draško',
        Cedomir:'Čedomir', Zika:'Žika', Radisa:'Radiša', Raso:'Rašo', Mica:'Mića' };
    if (SRB_FIX[name]) return SRB_FIX[name];
    const hit = _srbDiac.get(asciiKey(name));
    if (hit) return hit.n;
    if (kind === 'last') name = name.replace(/ic$/, 'ić');
    return name.replace(/^Dj/, 'Đ').replace(/dj/g, 'đ');
}

// banGivenAsLast: Nachname, der im selben Land als Vorname belegt ist (LT: Saulius, Dainius, Mindaugas)
const _givenKeys = new Map();
function givenKeys(iso) {
    if (!_givenKeys.has(iso)) _givenKeys.set(iso, new Set((foreBy.get(iso) || []).map(([n]) => key(n))));
    return _givenKeys.get(iso);
}

function processNation(nat, cfg) {
    const cls = CLASSES[cfg.cls];
    const ops = OPS[nat] || {};
    const pool = POOLS[nat];
    const natReport = { nat, sur: 0, fore: 0, tailsSur: 0, tailsFore: 0, notes: [] };
    // Kuratierte Nachnamen-Keys: schützen legitime Nachnamen (FRA Martin/Bernard/
    // Thomas…) vor dem GIVEN_AS_SURNAME-Filter, damit sie ihr Datengewicht bekommen.
    const curatedLastKeys = new Set();
    for (const r of pool.regions) for (const [n] of r.last) curatedLastKeys.add(key(n));

    for (const kind of ['last', 'first']) {
        const raw = kind === 'last' ? surBy.get(cfg.iso) : foreBy.get(cfg.iso);
        if (!raw || (kind === 'first' && cfg.foreCap0) || (kind === 'last' && cfg.surCap0)) continue;
        const bans = (kind === 'first' ? cfg.banFirst : cfg.banLast) || [];
        const damps = (kind === 'first' ? cfg.dampFirst : cfg.dampLast) || [];
        const drops = new Set((ops.drop && ops.drop[kind]) || []);
        const moves = (ops.move && ops.move[kind]) || {};

        // 1) Normalisieren (translit → rename → Akzent), Counts auf Key mergen
        const merged = new Map(); // key → {name, count}
        for (let [name, count] of raw) {
            name = name.trim();
            if (cfg.translit && hasCyrillic(name)) name = translit(name);
            if (cfg.translitNat && hasCyrillic(name)) name = translitNat(name, CYR_NAT[cfg.translitNat]);
            if (cfg.norm) name = cfg.norm(name, kind);
            if (hasCyrillic(name) || !isLatinName(name) || name.length < 3) continue;
            // Junk-Filter (v4): kein Vokal → Daten-Artefakt/Abkürzung (z.B. "Dbs", "Xzy")
            if (!/[aeiouyàâäáéèêëíïîóôöúùûüøåÿ]/i.test(name)) continue;
            if (cfg.rename && cfg.rename[name]) name = cfg.rename[name];
            name = fixName(nat, name);
            if (cfg.diacritics) name = srbDiacritics(name, kind);
            if (cfg.chatQ) name = name.replace(/q/g, 'ya').replace(/^Q/, 'Ya').replace(/^X/, 'H');
            if (name !== name.charAt(0).toUpperCase() + name.slice(1) && !/^(De |Da |Van |Von |El |Le |La |Du |O'|Mc|Mac|St-)/.test(name)) continue;
            if (drops.has(name)) continue;
            // Kuratierte Nachnamen sind gegen Filter/Bans immun (sie sollen ihr
            // echtes Datengewicht bekommen — z.B. FRA Martin trotz -in-Endung)
            const curatedProtected = kind === 'last' && curatedLastKeys.has(key(name));
            if (kind === 'last' && GIVEN_AS_SURNAME.test(name) && !curatedProtected) continue;
            if (kind === 'last' && cfg.banGivenAsLast && givenKeys(cfg.iso).has(key(name)) && !curatedProtected) continue;
            if (kind === 'last' && cfg.givenRatio && !curatedProtected) {
                const mk = cfg.mkey || key, k0 = mk(name);
                const given = (rawCount(foreBy, cfg.iso, mk).get(k0) || 0) + (rawCount(foreFBy, cfg.iso, mk).get(k0) || 0);
                if (given > cfg.givenRatio * (rawCount(surBy, cfg.iso, mk).get(k0) || 0)) continue;
            }
            // foreignFirstIso: Vorname, der im Nachbarland häufiger ist (GEO: Elvin/Ramin/Samir aus AZ)
            if (kind === 'first' && cfg.foreignFirstIso) {
                const own = rawCount(foreBy, cfg.iso, key).get(key(name)) || 0;
                if (cfg.foreignFirstIso.some(iso => (rawCount(foreBy, iso, key).get(key(name)) || 0) > own)) continue;
            }
            // surRatio: Vorname sperren, der als Nachname viel häufiger ist (GH: Owusu, Mensah, Asare)
            if (kind === 'first' && cfg.surRatio) {
                const mk = cfg.mkey || key, k0 = mk(name);
                if ((rawCount(surBy, cfg.iso, mk).get(k0) || 0) > cfg.surRatio * (rawCount(foreBy, cfg.iso, mk).get(k0) || 0)) continue;
            }
            if (!curatedProtected && bans.some(b => b.test(name))) continue;
            for (const [re, f] of damps) if (re.test(name)) { count = Math.round(count * f); break; }
            const k = cfg.mkey ? cfg.mkey(name) : key(name);
            if (merged.has(k)) {
                const m = merged.get(k);
                m.count += count;
                // Anzeigeform: höchster prefer-Wert gewinnt, bei Gleichstand die häufigere (= zuerst gesehene)
                const sc = cfg.prefer || (cfg.preferDiacritic ? (n => /[^\x00-\x7F]/.test(n) ? 1 : 0) : null);
                if (sc && sc(name) > sc(m.name)) m.name = name;
            }
            else merged.set(k, { name, count });
        }
        if (cfg.finalize) for (const e of merged.values()) e.name = cfg.finalize(e.name, kind);
        const list = [...merged.values()].sort((a, b) => b.count - a.count);
        if (!list.length) { natReport.notes.push(`KEINE Daten für ${kind}!`); continue; }

        // 2) Gewichte
        const maxC = list[0].count;
        for (const e of list) e.w = Math.max(1, Math.round(SCALE * Math.pow(e.count / maxC, ALPHA)));

        // 3) Routing in Regionen. Vornamen nutzen routeFirst, Nachnamen cfg.route
        //    (Paket J). Ziel darf ein Array sein = "geteilter Name": in Flandern UND
        //    Wallonien belegte Formen (Kevin/David) kommen in beide Regionen.
        const routes = kind === 'first' ? cfg.routeFirst : cfg.route;
        //    Dritter Eintrag (optional) = Gewichtsfaktor je Zielregion, z.B.
        //    [ANGLO, [0,1], {1:0.2}]: derselbe Name steht in beiden Regionen, wiegt
        //    in r1 aber nur ein Fünftel. Ohne das trägt ein geteilter Name sein
        //    volles Datengewicht in die Minderheitsregion und dominiert sie
        //    (USA r1: "Michael" wog dort so schwer wie in r0 → 73 % Anglo-Vornamen).
        for (const e of list) {
            e.r = 0; e.rw = null;
            if (routes) for (const [re, ri, wf] of routes) { if (re.test(e.name)) { e.r = ri; e.rw = wf || null; break; } }
            if (moves[e.name] !== undefined) { e.r = moves[e.name]; e.rw = null; }   // OPS.move gewinnt über die Route
            if (Array.isArray(e.r)) {
                e.r = e.r.filter(i => pool.regions[i]);
                if (!e.r.length) e.r = 0;
            } else if (!pool.regions[e.r]) e.r = 0;
        }

        // 4) Kuratierte Treffer: echtes Datengewicht setzen (Anzeigeform kuratiert),
        //    Nicht-Treffer im kuratierten Pool: BUCKET-Mapping.
        //    early-Fenster bleibt UNANGETASTET.
        const dataByKey = new Map(list.map(e => [key(e.name), e]));
        const usedKeys = new Set();
        for (const region of pool.regions) {
            const targets = kind === 'last' ? [{ arr: region.last, mode: 'full' }]
                : Array.isArray(region.first) ? [{ arr: region.first, mode: 'full' }]
                : [{ arr: region.first.mid, mode: 'full' }, { arr: region.first.modern, mode: 'bucket-only' }];
            for (const t of targets) {
                if (!t.arr) continue;
                for (const entry of t.arr) {
                    const d = dataByKey.get(key(entry[0]));
                    if (d && t.mode === 'full') { entry[1] = d.w; usedKeys.add(key(entry[0])); }
                    else entry[1] = BUCKET[entry[1]] || entry[1]; // 1–5 → neue Skala
                }
            }
            // early: Original-Gewichte zurück? Nein — early ist eigenständiges Array,
            // Skala dort egal. Aber Konsistenz: early bleibt 1–5 (unangetastet, s.u.)
        }
        // modern-kuratierte Namen zählen als "verbraucht", wenn sie AUCH in mid stehen —
        // sonst dürfen sie unten als Masse (gedeckelt) ins modern-Fenster zurückkehren.

        // 5) Masse in Pools + Tails verteilen
        const totalCap = kind === 'last' ? cls.sur : cls.fore;
        const torsoCap = kind === 'last' ? cls.surT : cls.foreT;
        let placed = 0, torso = 0;
        const tailsByR = new Map();
        const tailSlot = (ri) => {
            if (!tailsByR.has(ri)) tailsByR.set(ri, { first: [], last: [] });
            return tailsByR.get(ri);
        };
        for (const e of list) {
            if (placed >= totalCap) break;
            if (usedKeys.has(key(e.name))) continue; // schon als kuratierter Treffer drin
            // Geteilte Namen (e.r = Array) werden in jede Zielregion kopiert, zählen aber
            // nur 1× gegen torso/placed — sonst halbiert der BEL-Default die Nationskapazität.
            const inTorso = torso < torsoCap;
            let usedAnywhere = false;
            for (const ri of (Array.isArray(e.r) ? e.r : [e.r])) {
                const region = pool.regions[ri];
                // Gewichtsfaktor der Route (3. Routen-Eintrag) — nur für DIESE Zielregion.
                const ew = (e.rw && e.rw[ri] != null) ? Math.max(1, Math.round(e.w * e.rw[ri])) : e.w;
                if (kind === 'last') {
                    const have = new Set(region.last.map(x => key(x[0])));
                    if (have.has(key(e.name))) continue;
                    if (inTorso) region.last.push([e.name, ew]);
                    else { tailSlot(ri).last.push(e.name); natReport.tailsSur++; }
                } else if (Array.isArray(region.first)) {
                    const have = new Set(region.first.map(x => key(x[0])));
                    if (have.has(key(e.name))) continue;
                    if (inTorso) region.first.push([e.name, ew]);
                    else { tailSlot(ri).first.push(e.name); natReport.tailsFore++; }
                } else {
                    const haveMid = new Set(region.first.mid.map(x => key(x[0])));
                    if (haveMid.has(key(e.name))) continue;
                    if (inTorso) {
                        region.first.mid.push([e.name, ew]);
                        // Top-Masse zusätzlich (gedeckelt) ins modern-Fenster – Vielfalt ohne Ära-Bruch
                        if (torso < cls.modDup) {
                            const haveMod = new Set(region.first.modern.map(x => key(x[0])));
                            if (!haveMod.has(key(e.name))) region.first.modern.push([e.name, Math.min(ew, MODERN_CAP)]);
                        }
                    } else { tailSlot(ri).first.push(e.name); natReport.tailsFore++; }
                }
                usedAnywhere = true;
            }
            if (!usedAnywhere) continue;   // in allen Zielregionen schon vorhanden
            if (inTorso) torso++;
            placed++;
            if (kind === 'last') natReport.sur++; else natReport.fore++;
        }
        if (tailsByR.size) {
            if (!TAILS[nat]) TAILS[nat] = [];
            for (const [r, d] of [...tailsByR.entries()].sort((a, b) => a[0] - b[0])) {
                let slot = TAILS[nat].find(t => t.r === r);
                if (!slot) { slot = { r, first: [], last: [] }; TAILS[nat].push(slot); }
                slot.first.push(...d.first); slot.last.push(...d.last);
            }
        }
    }
    report.push(natReport);
}

for (const [nat, cfg] of Object.entries(CFG)) processNation(nat, cfg);

// ── Daten-Leihe → Gewicht-1-Tails ───────────────────────────────────────────
for (const b of BORROW) {
    const pool = POOLS[b.nat];
    const existing = { first: new Set(), last: new Set() };
    for (const r of pool.regions) {
        for (const [n] of r.last) existing.last.add(key(n));
        const fa = Array.isArray(r.first) ? r.first : [...r.first.early, ...r.first.mid, ...r.first.modern];
        for (const [n] of fa) existing.first.add(key(n));
    }
    for (const t of (TAILS[b.nat] || [])) {
        for (const n of t.first) existing.first.add(key(n));
        for (const n of t.last) existing.last.add(key(n));
    }
    if (!TAILS[b.nat]) TAILS[b.nat] = [];
    let slot = TAILS[b.nat].find(t => t.r === b.r);
    if (!slot) { slot = { r: b.r, first: [], last: [] }; TAILS[b.nat].push(slot); }
    for (const [kind, cap, src] of [['last', b.sur, surBy.get(b.iso)], ['first', b.fore, foreBy.get(b.iso)]]) {
        if (!cap || !src) continue;
        let placed = 0;
        for (const [rawName] of src) {
            if (placed >= cap) break;
            const name = fixName(b.nat, rawName.trim()); // Akzent-Reparatur (VEN: López statt Lopez)
            if (hasCyrillic(name) || !isLatinName(name) || name.length < 3) continue;
            if (kind === 'last' && GIVEN_AS_SURNAME.test(name)) continue;
            if (b.bans.some(re => re.test(name))) continue;
            const k = key(name);
            if (existing[kind].has(k)) continue;
            existing[kind].add(k);
            slot[kind].push(name);
            placed++;
        }
    }
}

// ── GER r1 türkisch-deutsch = Türkei-Pool (2026-10-04, Nutzer-Regel) ────────
// Vor- und Nachname kommen aus dem TUR-Pool (türkische Schreibung Yılmaz/Şahin), strikt getrennt von den deutschen
// Namen. Vorher eigene Region aus DEUTSCHEN Daten (deutsch-tastaturiert „Yilmaz", eigene Vornamen-Kuration).
// Gewicht und minBirth bleiben die von GER r1. Daten-Namen, die die GER-Route nach r1 schickte, entfallen damit.
{
    const g1 = POOLS.GER.regions[1], t0 = POOLS.TUR.regions[0];
    if (!g1 || !t0) throw new Error('GER r1 / TUR r0 fehlt');
    g1.first = deepCopy(Array.isArray(t0.first) ? t0.first : [...t0.first.early, ...t0.first.mid, ...t0.first.modern]);
    g1.last = deepCopy(t0.last);
    const tt = (TAILS.TUR || []).find(x => x.r === 0);
    TAILS.GER = (TAILS.GER || []).filter(x => x.r !== 1);
    if (tt) TAILS.GER.push({ r: 1, first: [...tt.first], last: [...tt.last] });
}

// Türkische Nachnamen in einheimischen Hauptregionen (Deniz, Çakır, Ceylan, Köse …): die Route GER_TURKISH_LAST war
// unvollständig. Datengetrieben: was im TUR-Pool steht, verlässt r0 dieser Länder (strikte Trennung, Nutzer-Regel).
// Nicht ESP/ITA/FRA (Aras, Can sind dort auch einheimisch).
{
    // Gleichlautende einheimische Namen (gemessen 04.10.2026): Kok/Bal/Top (NL), Isler (CH), Erdal (NO), Kaplan (aschkenasisch)
    const NATIVE_HOMOGRAPH = new Set(['kok','bal','top','isler','erdal','kaplan']);
    const tr = new Set(POOLS.TUR.regions[0].last.map(e => key(e[0])));
    for (const t of (TAILS.TUR || [])) for (const n of t.last) tr.add(key(n));
    for (const h of NATIVE_HOMOGRAPH) tr.delete(h);
    let removed = 0;
    for (const nat of ['GER','AUT','SUI','NED','BEL','DEN','SWE','NOR','FIN']) {
        const r0 = POOLS[nat] && POOLS[nat].regions[0];
        if (!r0) continue;
        const before = r0.last.length;
        r0.last = r0.last.filter(e => !tr.has(key(e[0])));
        removed += before - r0.last.length;
        for (const t of (TAILS[nat] || []).filter(x => x.r === 0)) { const b = t.last.length; t.last = t.last.filter(n => !tr.has(key(n))); removed += b - t.last.length; }
    }
    console.log(`Türkische Nachnamen aus einheimischen Hauptregionen entfernt: ${removed}`);
}

// Welle 8: russische Minderheiten (KGZ r1, UZB r1) = RUS-Pool, wie GER r1 = TUR (Nutzer-Regel strikte Trennung)
for (const [nat, ri] of W8.RUS_COPY) {
    const dst = POOLS[nat].regions[ri], src = POOLS.RUS.regions[0];
    dst.first = deepCopy(Array.isArray(src.first) ? src.first : [...src.first.early, ...src.first.mid, ...src.first.modern]);
    dst.last = deepCopy(src.last);
    const st = (TAILS.RUS || []).find(x => x.r === 0);
    TAILS[nat] = (TAILS[nat] || []).filter(x => x.r !== ri);
    if (st) TAILS[nat].push({ r: ri, first: [...st.first], last: [...st.last] });
}

// Welle 8: kleine Regionen aus Nachbar-Pools auffüllen (Gewicht × f, Dubletten übersprungen)
// Welle 9: ESA-Nachnamen aus worldnames einmischen (zweite Quelle, gleiche Skala, höheres Gewicht gewinnt), dann
// Vornamen-Kopien (BAR ← JAM), dann Auffüllen wie Welle 8
{
    const e0 = POOLS.ESA.regions[0], idx = new Map(e0.last.map((e, i) => [key(e[0]), i]));
    for (const [n, w] of W9.ESA_WN_LAST) { const i = idx.get(key(n)); if (i == null) { e0.last.push([n, w]); idx.set(key(n), e0.last.length - 1); } else if (e0.last[i][1] < w) e0.last[i][1] = w; }
}
for (const c of [...W9.COPY, ...W10.COPY]) {
    const src = POOLS[c.donor[0]].regions[c.donor[1]];
    POOLS[c.nat].regions[c.ri][c.kind] = deepCopy(c.kind === 'last' ? src.last : (Array.isArray(src.first) ? src.first : [...src.first.early, ...src.first.mid, ...src.first.modern]));
}
for (const s of [...W8.SUPPLEMENT, ...W9.SUPPLEMENT]) {
    const dst = POOLS[s.nat].regions[s.ri], src = POOLS[s.donor[0]].regions[s.donor[1]];
    const srcArr = s.kind === 'last' ? src.last : (Array.isArray(src.first) ? src.first : [...src.first.early, ...src.first.mid, ...src.first.modern]);
    const have = new Set(dst[s.kind].map(e => key(e[0])));
    const cand = srcArr.filter(([n]) => !have.has(key(n)) && !(s.filter && !s.filter.test(n)));
    // Zielanteil: die eigenen Landesnamen behalten mindestens OWN_SHARE des Gewichts (gemessen: mit festem f = 0,5
    // fielen sie bei MKD-albanisch/BIH-kroatisch auf 27–33 % — Hoxha statt Ramadani). Faktor = min(f, Ziel/Geber).
    const OWN_SHARE = 0.65;
    const ownSum = dst[s.kind].reduce((t, e) => t + e[1], 0), donorRaw = cand.reduce((t, e) => t + e[1], 0);
    const fac = Math.min(s.f, donorRaw ? ownSum * (1 - OWN_SHARE) / OWN_SHARE / donorRaw : 0);
    let added = 0;
    for (const [n, w] of cand) { dst[s.kind].push([n, Math.max(1, Math.round(w * fac))]); have.add(key(n)); added++; }
    console.log(`Welle 8 aufgefüllt: ${s.nat} r${s.ri} ${s.kind} + ${added} aus ${s.donor[0]}`);
}

// USA: kuratierte asiatische Nachnamen aus curated-base (Nguyen, Patel) umgehen die Daten-Route → hier nach r2
{
    const u = POOLS.USA.regions, keep = [], move = [];
    for (const e of u[0].last) (US_ASIAN_LAST.test(e[0]) ? move : keep).push(e);
    u[0].last = keep;
    const have = new Set(u[2].last.map(e => key(e[0])));
    for (const e of move) if (!have.has(key(e[0]))) u[2].last.push(e);
    for (const t of (TAILS.USA || []).filter(x => x.r === 0)) {
        const mv = t.last.filter(n => US_ASIAN_LAST.test(n));
        t.last = t.last.filter(n => !US_ASIAN_LAST.test(n));
        if (mv.length) {
            let t2 = TAILS.USA.find(x => x.r === 2);
            if (!t2) { t2 = { r: 2, first: [], last: [] }; TAILS.USA.push(t2); }
            for (const n of mv) if (!have.has(key(n))) { t2.last.push(n); have.add(key(n)); }
        }
    }
}

// ── Paket I §7.5: Region-0-Vornamen der 5 Kurven-Nationen eindampfen ─────────
// era-first-names.js (Gauß-Kurven, eraFirstArr in pickPooledName) besitzt zur
// Laufzeit die Region-0-Vornamen von GER/GBR/USA/FRA/ITA. Die vollen Kaggle-/
// kuratierten first-Fenster in Region 0 sind damit toter Ballast (nie gezogen) →
// auf eine kompakte Fallback-Liste kürzen (greift nur, falls die Kurven mal nicht
// laden). Diaspora-Regionen (r1+, routeFirst-Ziele) und Nachnamen bleiben VOLL.
{
    const trim = (arr, n) => (arr || []).slice().sort((a, b) => (b[1] || 0) - (a[1] || 0)).slice(0, n);
    for (const nat of ERA_SPLIT_KEEP) {
        const pool = POOLS[nat];
        if (!pool) continue;
        const r0 = pool.regions[0];
        if (r0 && r0.first && !Array.isArray(r0.first)) {
            r0.first = { early: trim(r0.first.early, 16), mid: trim(r0.first.mid, 40), modern: trim(r0.first.modern, 30) };
        }
        const t = TAILS[nat] && TAILS[nat].find(x => x.r === 0);   // r0-first-Tails sind ebenfalls tot
        if (t) t.first = [];
    }
}

// ============================================================================
// Validierung (Schema-Asserts) + Serialisierung
// ============================================================================
let warnings = [];
for (const [nat, pool] of Object.entries(POOLS)) {
    if (!pool.regions || !pool.regions.length) { warnings.push(`${nat}: keine Regionen!`); continue; }
    for (let i = 0; i < pool.regions.length; i++) {
        const r = pool.regions[i];
        if (typeof r.w !== 'number') warnings.push(`${nat} r${i}: w fehlt`);
        if (!r.last || !r.last.length) warnings.push(`${nat} r${i}: last leer`);
        const firstArrs = Array.isArray(r.first) ? { flat: r.first } : r.first;
        for (const [win, arr] of Object.entries(firstArrs)) {
            if (!arr || !arr.length) { warnings.push(`${nat} r${i} first.${win} leer`); continue; }
            const seen = new Set();
            for (const e of arr) {
                if (!Array.isArray(e) || typeof e[0] !== 'string' || typeof e[1] !== 'number' || e[1] < 1) warnings.push(`${nat} r${i} first.${win}: kaputter Eintrag ${JSON.stringify(e)}`);
                if (seen.has(e[0])) warnings.push(`${nat} r${i} first.${win}: Duplikat ${e[0]}`);
                seen.add(e[0]);
            }
        }
        const seenL = new Set();
        for (const e of (r.last || [])) {
            if (!Array.isArray(e) || typeof e[0] !== 'string' || typeof e[1] !== 'number' || e[1] < 1) warnings.push(`${nat} r${i} last: kaputter Eintrag ${JSON.stringify(e)}`);
            if (seenL.has(e[0])) warnings.push(`${nat} r${i} last: Duplikat ${e[0]}`);
            seenL.add(e[0]);
        }
    }
}
for (const [nat, tails] of Object.entries(TAILS)) {
    for (const t of tails) if (!POOLS[nat].regions[t.r]) warnings.push(`${nat} Tail r${t.r}: Region existiert nicht`);
}

// Serialisierung: kompakt, Zeilen ~150 Zeichen
const q = s => JSON.stringify(s).replace(/"/g, "'").includes("\\'") ? JSON.stringify(s) : `'${s.replace(/'/g, "\\'")}'`;
function serPairs(arr, indent) {
    const parts = arr.map(([n, w]) => `[${q(n)},${w}]`);
    const lines = [];
    let cur = '';
    for (const p of parts) {
        if (cur && (cur.length + p.length) > 150) { lines.push(cur + ','); cur = ''; }
        cur += (cur ? ',' : '') + p;
    }
    if (cur) lines.push(cur);
    return lines.map(l => indent + l).join('\n');
}
function serNames(arr, indent) {
    const parts = arr.map(n => q(n));
    const lines = [];
    let cur = '';
    for (const p of parts) {
        if (cur && (cur.length + p.length) > 150) { lines.push(cur + ','); cur = ''; }
        cur += (cur ? ',' : '') + p;
    }
    if (cur) lines.push(cur);
    return lines.map(l => indent + l).join('\n');
}

let out = `// ============================================================================
// PAKET A — NAME_POOLS_BY_NATION (Fable-Deliverable, v3 — volle Datenlast)
// Nationskorrekte, regionskohärente, ära-sensible Namens-Pools.
// NUR DATEN — kein Laufzeit-Code. GENERIERT von
// fable-deliverables/name-data/build-names-v3.js — NICHT von Hand editieren,
// sondern das Build-Skript anpassen und neu laufen lassen!
//
// v3: Volle BigQuery-Datenlast (Top-400 je Land, 12,5M Vor-/21,1M Nachnamen-
// Zeilen). Gewichte = echte Häufigkeiten: w = round(100·(count/max)^0.6),
// Exponent 0,6 kompensiert die Top-400-Trunkierung (Kopf-Anteile ≈ reale
// Bevölkerungsanteile: Smith ≈1,4% GBR-Pool, Müller ≈1,5% GER-Pool).
// US-Census-Korrektur der Hispanic-Verzerrung; RUS-Stil-Merge; neu mit Daten:
// ARG, NOR, GRE, TUR, KOR. Wissensbasiert gefüllt: AUS/NZL/ZIM (+GB/IE-Leihe),
// VEN (+CO-Leihe), THA, MON, CHN, MAR-Vornamen.
//
// Schema pro Nation (IOC-Code) — UNVERÄNDERT ggü. v2:
//   { regions: [ { w: <Regionsgewicht, Summe ~1>,
//                  minBirth: <optional: Region nur für Fahrer ab diesem GEBURTSjahr>,
//                  wBy: <optional: [[Geburtsjahr, w], …] — Gewicht als Kurve, ersetzt w>,
//                  first: [[name,gewicht],...]                      // ära-stabil, ODER
//                  first: { early:[...], mid:[...], modern:[...] }, // ära-sensibel
//                  last:  [[name,gewicht],...] } ] }
// Gewichte: beliebige positive Zahlen (weightedPick normalisiert). Skala:
// ~100 = häufigster Name, 1 = Rarität. early-Fenster: kuratierte 1–5-Skala
// (eigenständiges Array — nur die Relation innerhalb des Fensters zählt).
// Ära-Fenster (Debütjahr): early < 1975, mid 1975–2009, modern >= 2010.
// modern: kuratierter Kopf dominiert, Datenmasse gedeckelt (Datensatz ist
// erwachsenenlastig — sonst hieße jeder 2020er-Rookie "Norbert").
// KERNREGEL: Vor- UND Nachname kommen immer aus DERSELBEN Region.
// ============================================================================

const NAME_POOLS_BY_NATION = {
`;

for (const [nat, pool] of Object.entries(POOLS)) {
    out += `\n    // ── ${nat} ──\n    ${nat}: { regions: [\n`;
    const regionStrs = pool.regions.map(r => {
        let s = `        { w: ${r.w}`;
        if (r.minYear) s += `, minYear: ${r.minYear}`;
        if (r.minBirth) s += `, minBirth: ${r.minBirth}`;
        if (r.wBy) s += `, wBy: ${JSON.stringify(r.wBy)}`;
        s += ',\n';
        if (Array.isArray(r.first)) {
            s += `          first: [\n${serPairs(r.first, '            ')}\n          ],\n`;
        } else {
            s += '          first: {\n';
            for (const win of ['early', 'mid', 'modern']) {
                if (!r.first[win]) continue;
                s += `            ${win}: [\n${serPairs(r.first[win], '              ')}\n            ],\n`;
            }
            s = s.replace(/,\n$/, '\n');
            s += '          },\n';
        }
        s += `          last: [\n${serPairs(r.last, '            ')}\n          ] }`;
        return s;
    });
    out += regionStrs.join(',\n') + '\n    ] },\n';
}
out += `};

// ── Fallback-Map: pool-lose Nation → kulturell nächstverwandter Pool ──
// (v3: NOR/GRE/TUR/KOR haben jetzt eigene Pools und sind hier raus)
const NATION_NAME_FALLBACK = {
${(() => { const es = Object.entries(FALLBACK).map(([k, v]) => `'${k}':'${v}'`); const lines = []; for (let i = 0; i < es.length; i += 10) lines.push('    ' + es.slice(i, i + 10).join(',')); return lines.join(',\n'); })()}
};

// ── Raritäten-Schwänze (implizit Gewicht 1) ─────────────────────────────
// v3: tiefe Daten-Raritäten jenseits der Pool-Torsi + Daten-Leihe für
// AUS/NZL/ZIM (GB/IE-Namensstock) und VEN (CO-Namensstock).
// r = Region-Index in NAME_POOLS_BY_NATION[nat].regions.
// Merge-Regel (Integration): last → an regions[r].last anhängen (Gewicht 1);
// first → NUR an mid+modern-Fenster anhängen (Datensatz ist gegenwartslastig,
// sonst hieße ein 1955er-Deutscher "Kevin"). Bei ära-flachem first-Array: direkt anhängen.
const NAME_TAILS_BY_NATION = {
`;
for (const [nat, tails] of Object.entries(TAILS)) {
    out += `    ${nat}: [\n`;
    for (const t of tails) {
        if (!t.first.length && !t.last.length) continue;
        out += `        { r: ${t.r},\n`;
        out += `          first: [\n${t.first.length ? serNames(t.first, '            ') : '            '}\n          ],\n`;
        out += `          last: [\n${t.last.length ? serNames(t.last, '            ') : '            '}\n          ] },\n`;
    }
    out += '    ],\n';
}
out += `};

// Node/Build-Kontext optional exportierbar (im Browser-Monolith ohne Wirkung):
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { NAME_POOLS_BY_NATION, NATION_NAME_FALLBACK, NAME_TAILS_BY_NATION };
}
`;

fs.writeFileSync('../../data/names.js', out);

// Review-Datei
let rev = `Paket A v3 — Build-Review (${new Date().toISOString().slice(0, 10)})\nALPHA=${ALPHA} SCALE=${SCALE} MODERN_CAP=${MODERN_CAP} US_HISP_DAMP=${US_HISP_DAMP.toFixed(3)}\n\n`;
for (const r of report) {
    rev += `${r.nat}: +${r.sur} last / +${r.fore} first in Pools; Tails: ${r.tailsSur} last / ${r.tailsFore} first ${r.notes.length ? '⚠ ' + r.notes.join('; ') : ''}\n`;
}
rev += '\n— Köpfe (Top-8 last je Nation nach Merge) —\n';
for (const [nat, pool] of Object.entries(POOLS)) {
    const all = [];
    for (const r of pool.regions) for (const [n, w] of r.last) all.push([n, w, r.w]);
    all.sort((a, b) => b[1] - a[1]);
    rev += `${nat}: ${all.slice(0, 8).map(e => `${e[0]}:${e[1]}`).join(', ')}\n`;
}
rev += `\nWarnungen (${warnings.length}):\n${warnings.join('\n') || '(keine)'}\n`;
fs.writeFileSync('names-v3-review.txt', rev);

const kb = (fs.statSync('../../data/names.js').size / 1024).toFixed(0);
let totalEntries = 0;
for (const pool of Object.values(POOLS)) for (const r of pool.regions) {
    totalEntries += r.last.length;
    totalEntries += Array.isArray(r.first) ? r.first.length : r.first.early.length + r.first.mid.length + r.first.modern.length;
}
let tailEntries = 0;
for (const tails of Object.values(TAILS)) for (const t of tails) tailEntries += t.first.length + t.last.length;
console.log(`OK — data/names.js: ${kb} KB | Pool-Einträge: ${totalEntries} | Tail-Namen: ${tailEntries} | Warnungen: ${warnings.length}`);
if (warnings.length) console.log(warnings.slice(0, 20).join('\n'));
