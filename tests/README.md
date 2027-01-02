# Tests – Monte Carlo & Balancing

## Monte-Carlo-Infrastruktur

| Datei | Zweck |
|---|---|
| `sim-core.js` | Lädt die echte HTML-Datei in Node via `vm.runInNewContext` mit Browser-Stubs (Proxy) |
| `generate-truth.js` | Erzeugt `historical_truth.json` aus F1DB-Rohdaten (einmalig ausführen). `dnfRate` ist die Quelle von `ERA_DNF_RATES` — ⚠ Nenner nur echte Starter, sonst drücken DNQ/DNPQ die Rate (1989 stand bis 23.09.2026 auf 37 statt 54 %) |
| `monte-carlo.js` | Simuliert N Saisons, vergleicht mit historical_truth, gibt Bericht aus |
| `monte-carlo-multi.js` | Multi-Saison-Variante |
| `history-mc.js` | Historische Saisons |
| `mc-entries-dnq.js` | **Meldungen, DNQ und Einzelauswahl** je Fahrer/Team/Strecke, gegen F1DB |
| `death-era-mc.js` | **Todesfälle je Dekade und Ebene**: WM-Wochenende (davon Rennen, gegen F1DB), außerhalb der WM, Indy 500, Indy außerhalb (AAA/USAC/Midget). `node tests/death-era-mc.js 10` (misst immer `index.html`). ⚠ Für A/B gegen den Monolithen eine Kopie ohne die `SIMCORE_FROM_INDEX`-Zeile. ⚠ 10 Läufe: Renntote ±1,2 in der Summe |
| `regel-aeren.js` | **Was eine Regel-Ära real ausmacht**: Längen, DNF je Jahr in der Ära, Stabilität der Teamreihenfolge und Meisterwechsel in Wechseljahren. Grundlage von `REAL_ERA_CHANGES`/`ERA_START_DNF_FACTOR`. ⚠ Wechseljahre sind eine Kopie von `REAL_ERA_CHANGES` |
| `tod-anker.js` | **Kandidaten für reale Tote außerhalb der WM** (F1DB kennt keine Ursachen): Fahrer, die zwischen erstem und letztem Einsatz +1 starben, ohne WM-Tote. ⚠ Obergrenze: Krankheit, Straße und Flugzeug müssen von Hand raus (Zuordnung in BEFUNDE.md) |
| `indy-tod-sonde.js` | **Tote je Indy-500-Wochenende**, isoliert simuliert, mit Zähler für markiert-aber-nicht-gebuchte Opfer. Fand den Gastfahrer-Fehler |
| `quali-form-vs-punkte.js` | **Taugt der Quali-Rückstand als carSpeed-Quelle?** A Rang-Pyramide gegen B Quali-Form gegen realen Punkteanteil je Dekade (analytisch). Grund für das Verwerfen von Variante B |
| `../tools/wiki-rennberichte.js` | Holt die Wikipedia-Artikel aller WM-Grand-Prix nach `tools/quellen/wiki-rennberichte.json` (32 MB, gitignored). ⚠ Die API kürzt große Antworten still → Paketgröße 10 oder 1; bei HTTP 429 Pause 5000 ms |
| `../tools/wiki-fahrer-luecken.js` | **Welche Serien fuhren die F1-Fahrer bis Debüt 1985 außerdem**, und was fehlt dem Rennkalender (`--deckung` prüft die importierten Serien gegen die Fahrerartikel, `--serie <Muster>` listet Fahrer + Jahre). Rohdaten `tools/wiki-fahrer-holen.js` (en.wikipedia, gitignored). Zahlen + Fallen im Dateikopf. ⚠ Wikipedia-Tabellen bilden Nachwuchs- und Clubrennen der 50er/60er kaum ab (Formel Junior: 2 Fahrer-Jahre) |
| `stoerungen-real.js` | **Wetter je Session und Flaggen aus den Wiki-Artikeln**: Rennwetter aus der Infobox (trocken/teilweise/nass, erkennt 100 % von `WET_RACE_IDS`), Quali-/Trainingsregen aus den Abschnitten. ⚠ Abschnitte erst ab ~2000 verlässlich; die Textsuche nach roten Flaggen überzählt stark → dafür `rote-flaggen-real.js` |
| `rote-flaggen-real.js` | **Reale rote Flaggen im Rennen** aus der Wikipedia-Liste (91 seit 1971, Ursache Wetter/Unfall, Neustart-Code) |
| `quali-regen-real.js` | Qualifying nass, bedingt auf das Rennwetter (Wiki-Abschnitt ab 2000, Quali-Zeiten alle Jahre) |
| `session-ausfaelle-real.js` | **Ohne Zeit in Qualifying und Training** je Dekade gegen die Rennausfallquote, nass gegen trocken, Startplatz derer ohne Zeit. Quelle von `ERA_QUALI_NO_TIME`/`ERA_TRAINING_NO_TIME` |
| `regen-staerke-real.js` | **Teilweise gegen durchgehend nass**: Ausfälle und Unfälle relativ zu trocken derselben Dekade, Anteil teilweise je Dekade. Quelle von `ERA_RAIN_PARTIAL_SHARE`, `RAIN_DNF_FACTOR`, `RAIN_ACCIDENT_FACTOR` |
| `talent-real.js` | **Talent im schwachen Auto**, real: Sieg/Podium/Top 10/Punkte je Team-Drittel × Fahrer-Drittel (PACE_RATINGS). Spielseite: Tabelle „Talent je Start" in `vakuum-batch` |
| `bewertung-pruefung.js` | **Folgen Zufriedenheit und Ansehen der Leistung relativ zum Auto?** Korrelationen, Verteilungsform (Glockenkurve), Probe „genau auf Erwartung" je Team-Drittel |
| `markt-real.js` | **Reale Stammfahrer-Bewegungen** je Team-Drittel und Dekade: bleibt / nach oben / gleich / nach unten / verschwindet. Bezug für `markt-ab.js`. `--zugang`: Herkunft der Stammfahrer (eigenes Team / anderes Team / Teilzeit / kein Vorjahresstart). Umbenennungen (BAR→Honda) zählen als dasselbe Team, Liste in `team-nachfolge.js` |
| `markt-abgang.js` | **Stammfahrer-Bewegungen im Spiel, exakt wie `markt-real.js`** (Drittel nach mittlerem Startplatz, „weg" = kein Start im Folgejahr) plus Abgangsweg, „weg" je Altersband und Median-Alter der Verschwundenen (Gegenstück: `markt-real.js --alter`), dazu der Zugang (Gegenstück `--zugang`) und die Wechselquote (Teamwechsel unter denen, die weiterfahren — wie `markt-real.js`). `node tests/markt-abgang.js 1975 8 4`. ⚠ ±3–5 Punkte Rauschen je Drittel bei 4 Läufen. **Zukunft:** `--ab=JAHR` zählt erst ab JAHR, z. B. `2018 18 3 --ab=2026`. ⚠ `initFromYear(2026)` setzt nichts zurück, weil SEASON_DATA bei 2025 endet (BEFUNDE 11.10.2026) |
| `markt-diagnose.js` | **Warum Fahrer bleiben oder gehen**: auslaufende Verträge im schwachen Drittel nach Band und Schutz, Wechsel je Saison nach Art, Markt-Nicht-Verlängerungen je Drittel. `node tests/markt-diagnose.js 2005 8 3`. Dazu Debütanten je Saison und ihr Anteil mit Pace < 60 (Sonderdebüts, Ziel ~20 %). `--ab=JAHR` wie bei markt-abgang |
| `gen-debut-age.js` | **Debütalter der Junioren** (generiert, erfahren generiert, Feeder) je Ära gegen `ERA_ROOKIE_AGE`, Anteil „zu jung" (≥ 3 J. darunter), Streuung, Vergreisung der Wartenden. A/B: `node tests/gen-debut-age.js 4 2020 20` gegen dasselbe mit `--vorher`. Maßstab für das Reifejahr (`assignJuniorMaturity`). Seit Schritt B: „Feeder-Debütanten Ø Elo-Potenzial" — holen die Teams die Starken? `--wert` schaltet „echt vor generiert" aus (`simRules.realFirst = false`). Zeile „Unter 19" zählt Verstöße gegen `JUNIOR_MIN_AGE` mit Namen |
| `feeder-auswahl.js` | **Welcher Weg holt welchen Feeder?** Pool-Schnappschuss vor jedem Rennen und jedem Saisonwechsel; je Verpflichtung Elo-Drittel, Rang nach Spielwert unter den Pool-Feedern, gedämpft ja/nein, Weg (Chronik-Typ, z.B. `pool-debut` = `processTeamChanges`). `node tests/feeder-auswahl.js 3 2010 30`. Fand die Tier-Glockenkurve als Ursache (BEFUNDE 09.10.2026 (3)). Listet am Ende Verpflichtungen unter 19 im Fahrjahr mit Weg und Fahrer-Flags |
| `echt-anteil.js` | **Fahren in den echten Jahren die echten Fahrer?** Je Saison reale Stammfahrer des Jahres (Eintrag in `PACE_RATINGS`) mit ≥ halber Saison, dazu Feeder- und generierte Stammfahrer, häufigste Fehlende. `node tests/echt-anteil.js 2018 8 3`. Zuordnung über den Namen (Feeder ohne histId). v0.9.20.12: 52 %, 2025 32 % (BEFUNDE 10.10.2026 (3)). Spalte „echt (histId)“ zählt Stammfahrer mit histId auch nach dem Datenende, d. h. wie lange sich das echte Feld hält: `node tests/echt-anteil.js 2022 8 3`, Ziel nach 4 Jahren ab 2025 etwa 50 % (BEFUNDE 10.10.2026 (6)) |
| `../tools/junior-elo.js` | **Junior-Elo** F2/F3/FRECA → `data/feeder-elo.js`: Prüfung F1-Aufstieg (AUC), Spearman an den Ankern, Teamkorrektur 0/½/1, Serienabstand. `node tools/junior-elo.js` (Bericht), `--write` schreibt. Daten vorher mit `node tools/fetch-junior-results.js` (Cache `tools/quellen/junior-wiki/`, `--neu` lädt neu). Seit 10.10.2026 Skala je Gruppe (F1 / oben / unten, Zeile „Skala:“) und 4. Feld = Elo-Perzentil — ⚠ Werkzeuge messen das Elo-Drittel über `[3]` (≥ 67 / ≤ 33), nicht mehr über das Potenzial `[0]` · Seit 29.11.2026 Standard `--erfahrung abzug` (Folgesaison minus Ø Erfahrungszuwachs der Serie; `roh`/`erste` zum Vergleich) und `--bis 2025` (keine Junior-Saisons nach dem Datenende); Zeile „Alter (n …)“ = Diagnose Alter als Zusatzsignal |
| `../tools/junior-geburtsjahre.js` | Geburtsjahr jedes Junioren aus `junior-results.json` → `tools/quellen/junior-geburtsjahre.json`: FEEDER_DRIVERS, F1DB, sonst en.wikipedia-Infobox (externer Dienst, ≈ 2 Min., fortsetzbar). Stand 29.11.2026: 463 von 466 |
| `lauf-vakuum-lang.cmd` | **Langer Feldordnungs-Lauf zum Doppelklicken / Eintippen** (`vakuum-batch --alle 2 5 --regen --quali`, aktuelles index.html) → `tests\output\vakuum-lang.txt`. Wechselt selbst ins Projekt. Grund: lange Befehlszeilen brachen beim Kopieren am `>` um (cmd/PowerShell „Syntaxfehler“). Laufzeit ≈ 1 min |
| `konstanz-abgleich.js` | **KONSTANZ_MODELL einstellen**: schaltet das Modell per `SIMCORE_PATCH` ein, setzt die F1DB-Konstanz (`tests/output/konstanz-f1db.json`, umgerechnet mit `KSKAL`/`KDREH`/`KMIN`/`KMAX`) und misst im Spiel GENAU wie `tools/build-consistency.js` (Einbruch gegen Teamkollegen-Paare, Unfall × 0,8; Normalwert und gleitendes Einbruch-Gewicht liest es aus `norm`/`rampe` der JSON, seit v0.9.21.48 Mittel der mittleren Hälfte + Rampe 2 — die Quoten-Zeile bleibt Kante ≥ 4). Ziel: je Gruppe Spiel ≈ F1DB, Quali/Renn-Einbruch 14/13 %, nach Quali-Einbruch 27,5 %. Parameter per `KM="rauschenRennen:6,…"`, Umrechnung `KSKAL`/`KSKAL_UNTEN`/`KDREH`/`KMIN`/`KMAX`, Proben `KFIX=K` / `KPAAR=a,b`, `aus` = altes Modell (seit v0.9.21.44 ist das Modell im Code an). `SIMCORE_FROM_INDEX=1 node tests/konstanz-abgleich.js 1975 2015 10 2`. ⚠ Einstellwerte müssen HINTEN ins Objektliteral (der hintere Schlüssel gewinnt). Befund BEFUNDE 23.11.2026 |
| `konstanz-karriere.js` | **Erfahrung ↔ Konstanz** aus F1DB: je Karrierejahr und Alter, nach Ära, Feld-Mittel und Abweichung vom eigenen Karriere-Mittel (dämpft die Auslese), Fehler-Ausfälle getrennt; dazu Folgejahr-Δ mit Standardfehler. Liest `tests/output/konstanz-f1db.json` (vorher `tools/build-consistency.js`). `node tests/konstanz-karriere.js [minN=5]`. Befund BEFUNDE 25.11.2026 |
| `konstanz-dauerlauf.js` | **Konstanz über eine Saisonkette** (Rennen + Saisonwechsel wie im Spiel), v. a. nach dem Datenende: Median mit Cockpit je Saison, real / generiert, nach Karrierejahr, Verlauf einzelner realer Fahrer. `SIMCORE_FROM_INDEX=1 node tests/konstanz-dauerlauf.js 2024 12 8` (≈ 15 s). ⚠ Ohne Rennen kein Debüt → Karrierejahr bliebe 1. Befund BEFUNDE 25.11.2026 |
| `fahrfehler-real.js` | **Fahrfehler ohne Ausfall, real**: jolpica-Runden 1996–2024 × F1DB-Boxenstopps; Verlust ≥ N Plätze in einer Runde ohne Box, nicht Runde 1. `node tests/fahrfehler-real.js 3`. Seit 25.11.2026 zusätzlich nach Karrierejahr (Feld und gegen das eigene Mittel). ⚠ Plattfuß/Defekt mit Weiterfahrt zählt mit (Obergrenze). Befund BEFUNDE 23.11.2026 |
| `streuung-feld.js` | **Streuung im ganzen Feld, Spiel gegen F1DB, plus Klon-Test**: (1) ein echter Fahrer gegen zwei Klone ohne `histId` (Vorlage-Pace / Renn-Pace aus `PACE_RATINGS`) → liegt es an der Person oder an den Werten; (2) Zielplatz-SD je Fahrer-Saison, gruppiert nach Konstanz und realem Ø-Platz. `SIMCORE_FROM_INDEX=1 node tests/streuung-feld.js 1960 2010 5 5 jackie-stewart 1969`. ⚠ Echte Fahrer haben zwei Paces (Quali `driver.pace`, Rennen `PACE_RATINGS`); nur Gruppenmittel ab n ≈ 15 lesen. Befund BEFUNDE 22.11.2026 |
| `fahrer-streuung.js` | **Streuung eines Fahrers, Spiel gegen reale Saisons**: je Jahr Sieg/Podium/DNF je Start, Zielplatz Ø und SD, WM-Platz (Spiel Ø und Spanne). `SIMCORE_FROM_INDEX=1 node tests/fahrer-streuung.js jackie-stewart 1965 1973 20` (≈ 1 min). ⚠ Real ist jede Saison ein Wurf → nur die Summenzeile vergleichen; Ausfälle zählen nicht in die SD. Befund BEFUNDE 18.11.2026 |
| `vorzeitige-debuets.js` | **Echte Fahrer im Cockpit VOR ihrem realen Debütjahr** (erstes Jahr in `PACE_RATINGS`): je Saison, davon Stammfahrer, Verteilung „Jahre zu früh", häufigste Namen. A/B: `node tests/vorzeitige-debuets.js 1950 8 3` (index.html) gegen dasselbe mit `--vorher` (letzter Monolith). ⚠ „1 Jahr zu früh" enthält auch Fahrer, die SEASON_DATA ein Jahr vor ihrem ersten Elo-Jahr führt — kein Fehler der Dämpfung |
| `markt-ab.js` | **Fahrermarkt** über fortgesetzte Saisons: Teamwechselquote (gegen F1DB — ⚠ Spielseite vergleicht das Team zu Saisonbeginn und verpasst Wechsel in der Saison, zeigt 1975 25 statt ~40 %; Wechselquote nach realer Definition steht in `markt-abgang.js`), Sortierung Tempo↔Auto, Wechsel nach Art, Rücktritte. `node tests/markt-ab.js 1975 12 3`, A/B mit/ohne `SIMCORE_FROM_INDEX`. Tabelle „verschwunden, Grund" zeigt den Abgangsweg |
| ⚠ **Saisonkette** | Mehrere Saisons am Stück: `processSeasonEndEvents()` und dann `startNewSeason()`. **Nie** `checkCareerEnds`/`processTeamChanges` von Hand davor: `startNewSeason` ruft die Kette selbst noch einmal, Rücktritte, Wechsel und die Ansehen-EMA liefen doppelt (27.09.2026, 22 Werkzeuge betroffen, alle umgestellt). Wer zwischen Bewertung und Transfers eine Stichprobe braucht: Bewertung von Hand, dann die zwei Schritte für `processSeasonEndEvents` kurz durch `() => {}` ersetzen (Muster in `rep-retention-mc.js`). ⚠ Im Spiel läuft `initReservePool(neuesJahr)` erst in `startNewSeason`, nicht davor |
| `chaos-real.js` | **Wie sehr Rennen die Reihenfolge mischen**: Spearman Start→Ziel je Rennen, Sieg ab P10, Punkte schwaches Drittel — nach Ära, Wetter, roter Flagge |
| `dnf-spreizung.js` | **Ausfälle je Teamstärke und Ära**: reale Spreizung schwach/stark gegen die Formel in `simulateRace` (analytisch, kein Lauf). `SIMCORE_FROM_INDEX=1 node tests/dnf-spreizung.js [--jahr 1989]`. ⚠ Stärke = mittlerer **Startplatz**, nie Punkte — die hängen selbst an den Ausfällen |

## Meldungen & DNQ — `mc-entries-dnq.js`

Fährt die **volle Renn-Pipeline** (Training → Qualifying → Rennen → `applyRaceResults`)
und sieht damit auch Vor-Qualifikation, Grid-Füller und Ausfälle. Die Skripte
`dnq-entrant-diagnosis.js` / `dnq-venue-diagnosis.js` messen dagegen nur den
Planungsstand aus `expandSeasonData`, also den Saisonstart.

```
node tests/mc-entries-dnq.js 1952 30                 Meldungen/DNQ gegen F1DB
node tests/mc-entries-dnq.js 1974 30 --liste         GESAMTLISTE Fahrer + Konstrukteur
node tests/mc-entries-dnq.js 1975 20 --saisons=6     FORTGESETZTER Fall
node tests/mc-entries-dnq.js 1952 30 --strecken      Tabelle je Strecke
node tests/mc-entries-dnq.js 1965 20 --fahrer=Bonnier
node tests/mc-entries-dnq.js 1965 20 --team=Cooper
```

⚠ **Messfalle geteilte Wagen (07.12.2026):** F1DB `race-results` zählt FAHRER-Zeilen. In den 1950ern teilten sich
mehrere Fahrer einen Wagen (1955 Argentinien) — 1955 sind es 24,2 Zeilen je Rennen, aber 21,2 Wagen; 1956 22,7 gegen
20,9. Das Spiel meldet Wagen. Vergleichswert „Wagen real" = Summe aus `DRIVER_STARTS` (0 = volle Saison →
Kalenderlänge, n → n, Strecke → 1) durch Rennen; ab 1958 deckungsgleich mit F1DB (BEFUNDE 07.12.2026).

**Der Abgleich gegen F1DB läuft immer** — je Fahrer und je Konstrukteur, in
derselben Zeile wie Start/DNQ („1974: 15× Ronnie Peterson, 46× McLaren").
Drei Sorten Zeile:

| Zeile | Bedeutung |
|---|---|
| Spiel + real | Δ zeigt, ob die Meldezahl stimmt |
| nur im Spiel | erfunden bzw. generiert (in fortgesetzten Saisons normal) |
| **nur real** | dieser Fahrer/Konstrukteur **meldet im Spiel gar nicht** |

Zugeordnet wird über `driver.histId` (exakt der F1DB-Slug) und für Teams über die
Namensnormalisierung aus `dnq-lever-dryrun.js`. Ohne `--liste` sind die Tabellen auf
20 Zeilen gekürzt – **„meldet im Spiel NICHT" bleibt aber immer sichtbar**, das ist
der wichtigste Befund. `--liste` hebt nur die Kürzung auf.

⚠ **Kein „(ohne Team)" erwarten.** Geprüft: von 1380 Meldungen in 1974 hatte **keine
einzige** kein Team. Taucht die Zeile wieder auf, ist es ein Messfehler im Skript,
kein Spielbefund – der Kader muss zwischen `simulateRace` und `applyRaceResults`
eingelesen werden, weil letzteres schon Sitzverluste nachzieht.

- **Meldung = Starter + DNQ + DNPQ.** Wer in der Vor-Quali scheiterte, hat gemeldet. Indy ist überall ausgeschlossen (anderes Starterfeld).
- `--saisons=N` nutzt exakt die Saison-Übergangskette aus `monte-carlo-multi.js`.
- `--fahrer=` / `--team=` suchen als **Teilstring**, Groß/Klein egal.
- ⚠ Ab der zweiten Saison ist der Kader generiert — der F1DB-Vergleich trifft dann Niveau und Form, nicht die Identität einzelner Fahrer.
- ⚠ **Bekannter Befund (2026-08-08):** ab Saison 2 fällt DNQ auf ~0 und die Streckenstreuung kollabiert (Meldung = Starter). Siehe `DNQ_MELDEPLAN.md` Abschnitt 14.3.

Für die unkommittete `index.html` statt des letzten Monolithen: `SIMCORE_FROM_INDEX=1` davorsetzen. Gilt für **alle** sim-core-Skripte.

**Gegenversuch ohne Code-Eingriff:** `SIMCORE_PATCH="alt~>neu@@alt2~>neu2"` (Trenner `~>` und `@@`, nicht `=>` und `;;` — Muster enthalten Pfeilfunktionen und Semikolons) ersetzt wörtlich im geladenen Quelltext, z.B. `SIMCORE_PATCH="PRE_DEBUT_PACE_STEP = 3~>PRE_DEBUT_PACE_STEP = 0" node tests/gen-debut-age.js`. Trifft ein Muster nicht, bricht der Lauf ab. Aus dem Nutzer-Terminal mit `!` ist das bash-Syntax, nicht PowerShell.

## Karriere-Bogen & Pace-Entwicklung — `karriere-peak*.js`, `pace-kurve-real.js`

Hat eine Fahrerkarriere einen **Bogen** (Aufstieg, Zenit, Abbau) oder ist sie flach?
Gemessen wird der **Punkteanteil am Saisonbesten** (`points / championPoints`) – der
überlebt Punktereformen und Feldgrößen, im Gegensatz zu Rohpunkten oder WM-Rang.

```
node tests/karriere-peak.js <export.json>              Export gegen F1DB, drei Gruppen
node tests/karriere-peak-sim.js 1980 160 2010 --laeufe=3   simuliert und misst
node tests/pace-kurve-real.js                          Zielkurve aus PACE_RATINGS
node tests/pace-alter-real.js                          Pace-Δ desselben Fahrers zum Folgejahr, nach Alter/Karrierejahr
node tests/rost-real.js                                Rost real: Pace nach Pausen (Monate), Quali-Rückstand auf den Teamkollegen je Rennen nach der Rückkehr, (C) nach Erfahrung alle Jahre
node tests/rost-konstanz.js                            Rost real an der Konstanz: Ausreißerquote (wie build-consistency.js) nach der Rückkehr, Verhältnis zum Pace-Rost
node tests/rost-nascar.js <Ordner>                     Rost real in der NASCAR nach Erfahrung, dazu Ausreißer/Unfälle (Konstanz) (Daten nicht im Repo, Quelle und Umwandlung im Dateikopf), Gegenprobe zu rost-real.js (C)
node tests/rost-km.js                                  Rost real: Abbau nach Rennen oder nach Kilometern? Dazu km je Wochenende nach Jahrzehnt
SIMCORE_FROM_INDEX=1 node tests/besitzer-treue.js 1974 8 10   Besitzer-Fahrer (LOYAL_OWNER_DRIVERS) je Rennen im eigenen Team? Ursache jedes Teamverlusts per Aufrufkette, BSP=1 zeigt Beispiele (~30 s)
SIMCORE_FROM_INDEX=1 node tests/nachfolge-vertraege.js 2001 8 4   Fahrer ohne laufenden Vertrag nach dem Saisonende: bleiben sie bei umbenannten Teams so oft wie bei normalen? (~1 Min.)
SIMCORE_FROM_INDEX=1 node tests/vor-start-beendet.js 1972 10   Wächter: vor dem Start Verstorbene/Zurückgetretene später im Spiel? Soll 0
node tests/nationen-soll.js [maki …]                 SOLL: Fahrer-Nationen je Konstrukteur und Saison in % (F1DB) → tests/output/nationen-soll.json, Abgleich Landsmann-Liste
SIMCORE_FROM_INDEX=1 node tests/notnagel-waechter.js 1950,1972 20 5   Wächter: erfundene Fahrer bis 2025 trotz Echt-Anteil 100 % — Pfad, Team, Landsmann-Regel, echt frei mit/ohne Nation; fortsetzbar → tests/output/notnagel/, Auswertung --auswertung. Soll 0
node tests/team-heimrennen.js                        Heim-/Kontinent-Vorliebe von Teams in Teilsaisons (F1DB, Odds gegen Zufall, nach Ära/Größe/Region) — Gewichte fürs Wagen-Soll
SIMCORE_FROM_INDEX=1 node tests/wagen-je-rennen.js 1950 2   Wagen je Konstrukteur und Rennen gegen F1DB (gleich/mehr/weniger; real 1 Wagen → Spiel ≥ 2). ⚠ „weniger" = Kundenwagen-Messfalle
node tests/build-team-cars.js --write                 erzeugt data/team-cars.js (Wagen-Soll [1/2/3+] je Konstrukteur und Saison)
SIMCORE_FROM_INDEX=1 node tests/rost-spiel.js 1975 8 1  Rost im Spiel: Ereignisse je Saison, Pause, Rost real/generiert, Wochenenden bis zum Abbau, offener Rost im Feld (Sekunden)
SIMCORE_FROM_INDEX=1 node tests/pace-dauerlauf.js 2025 11 2   Pace realer Fahrer nach dem Datenende (~4 Min.)
SIMCORE_FROM_INDEX=1 node tests/feld-verteilung-dauerlauf.js 2025 16 3   Pace-Verteilung im Feld je Saison (~5 Min.)
```

**Pace-Daten neu bauen** (`tests/normalize-elo.js`, elo_ratings.json → PACE_RATINGS): `node tests/normalize-elo.js
[--out <ordner>] [--alt | --b]` schreibt `pace_ratings.json` + `pace_ratings_compact.js` (ohne `--out` nach `tests/`).
Standard = Saison-Skala (v0.9.21.53), `--b` = Stand v0.9.21.52, `--alt` = bis v0.9.21.51 (Dämpfung zum Feld-Schnitt). Neulings-Prior seit 26.12.2026 `AVG_PACE` minus `--neuling 3` (Werk) / `--neuling-kunde 10` (real Kundenwagen, `data/kundenwagen.js`). Seit 27.12.2026 je Jahrzehnt: 1960er 6 / 14, 1970er–1990er 9 / 18; dazu Startwert-Korrektur der Debütsaison `STARTKORR` (Faktor 3) / `STARTKORR_N0` (6), wenn der Stammfahrer-Median unter Elo 1500 liegt (BEFUNDE 27.12.2026 (7)) (Tabelle `NEULING_DEKADE`, Gegenversuch per Umgebungsvariable `NEULING_DEKADE='{"1970":[Werk,Kunde]}'`). Übernahme ins Spiel:
Spalten [0]/[1] in PACE_RATINGS von `data/f1db.js` ersetzen, [2]/[3] behalten. Gegenprobe ohne `data/f1db.js` anzufassen:
`SIMCORE_PACE=<pace_ratings_compact.js>` vor jedem sim-core-Werkzeug (z. B. `vakuum-batch --alle 5`, ≈ 5 Min.).
⚠ simulateRace liest PACE_RATINGS des laufenden Jahres direkt — Einzel-Saison-Tests messen die Daten also mit.

⚠ `pace-kurve-real.js` misst den Abbau gegen den eigenen Peak — das Maximum einer verrauschten Reihe, also mit
Regression zur Mitte (zu steil). `pace-alter-real.js` misst Jahr zu Jahr, sieht aber nur, wer im Folgejahr noch
fährt (zu flach). Die Wahrheit liegt dazwischen (Befund 26.11.2026 in `BEFUNDE.md`).

⚠ **Doppelte Auslese** (`feld-verteilung-dauerlauf.js`, 28.11.2026): Vorlagen aus echten F1-Debütanten sind schon
ausgelesen. Wer Pool-Kandidaten daraus zieht und die Teams dann die Besten wählen lässt, misst ein zu starkes Feld
(Feld-Median 87 statt ~76). Vorher würfeln, ob jemand überhaupt F1-Kaliber ist.

**Drei Gruppen, eine Metrik.** `karriere-peak.js` vergleicht immer:

| | Bedeutung |
|---|---|
| **A** | Realität aus F1DB (`f1db-seasons-drivers.json`) |
| **B** | echte Fahrer im Spielstand – **der realistische Zielwert**, gleiche Engine |
| **C** | generierte Fahrer |

Für A/B-Läufe: **ohne** `SIMCORE_FROM_INDEX` misst `karriere-peak-sim.js` den letzten
gebauten Monolithen (= Stand vor der Änderung), **mit** die Arbeitskopie. Beide Läufe
parallel starten, dann die Blöcke vergleichen.

**Die reale Zielkurve** (`pace-kurve-real.js`, 160 Fahrer mit lückenloser Jahresfolge):
Debüt bei **88,5 %** des eigenen Peaks, Zenit im Karrierejahr **4,2**, danach **2,95**
Pace-Punkte Abbau pro Jahr; der pro Jahr geschlossene Gap-Anteil **steigt**
(32/42/46/53 %).

⚠ **Messfallen:**
- `f1db-seasons-driver-standings.json` ist die **falsche** Quelle – sie listet nur
  Fahrer in der Wertung, punktlose Saisons fehlen. Richtig: `f1db-seasons-drivers.json`.
- Fahrer-IDs tragen einen Zeitstempel und sind **nicht stabil** – echte Fahrer über
  `histId` zusammenfassen, nie über `id`.
- **Noch aktive Karrieren müssen raus**, sonst zählt eine laufende Saison als
  Karriereende.
- Ein Lauf über 80 Saisons liefert nur ~40 abgeschlossene generierte Karrieren – bei
  dem n liegen 10 Prozentpunkte im Rauschen. `--laeufe=N` fasst mehrere zu **einer**
  Kohorte zusammen (Schlüssel werden je Lauf eindeutig gehalten).
- Rücktritte erst **nach `processTeamChanges()`** abgreifen, sonst fehlen die
  Entlassungen (16 statt ~300) und der Rest sieht „spurlos verschwunden" aus.
- `GAME_STATE.history` taugt **nicht** als Quelle: `drivers` ist dort ein heavy field
  und im Steady-State leer. Der Snapshot wird Saison für Saison selbst gezogen.
- **Feldgröße kontrollieren**, bevor ein Streuungsbefund geglaubt wird.

## Debüt-Abzeichen — `debuet-pruefung.js` (15.11.2026)

`node tests/debuet-pruefung.js [Start=1980] [Saisons=10]` (Browser, ~25 s je Saison): prüft vor jedem Saisonende jedes Debüt-Abzeichen (Logik wie im Steckbrief-Titel) gegen die Wahrheit „erste Meldung zur Quali oder Vorquali“ (Start, DNQ, DNS, DNPQ) — im Spiel über histId/Name verfolgt, real über `HIST_DRIVERS[6]` vor dem Start. Zählt je Saison Abzeichen, falsch (früher schon gemeldet), fehlend, ohne Meldung, dazu den Grund (welche Quelle von `getF1DebutYear` das Jahr lieferte). Sollstand: falsch = fehlend = ohne Meldung = 0. ⚠ Rückkehrer aus anderen Serien sind selten — kurze Läufe zeigen den Fehler oft nicht (6 Saisons ab 2025: einmal 2 Fälle, einmal 0); für einen Beleg 15 Saisons ab 1950, 1980 und 2025 (BEFUNDE 15.11.2026).

Datenwerkzeug dazu: `node tools/hist-debut-quali.js [--schreiben]` setzt `HIST_DRIVERS` Feld 6 auf das Jahr der ersten Meldung zur Quali oder Vorquali aus `f1db-json-splitted` (Freitagstrainings zählen nicht, nur Training = `null`).

## Off-Season-Fenster — `offseason-fenster.js` (15.11.2026)

`node tests/offseason-fenster.js [Jahr]` (Browser, ~1 Min.): simuliert die Saison und legt Saisonende-Fenster, Saisonstart-Fenster und Off-Season-Fenster nach `tests/output/offseason-<Jahr>-*` ab. Konsole: Fahrer mit mehreren Teams, Tote/Rücktritte mit Team, `ohneCockpit` (Soll 0). 2025 zeigt den Teamblock (Audi, Cadillac), 1965 Tote und Mehrteam-Fahrer. ⚠ Das Bild „-3-saisonstart“ ist aufgeklappt, die Kopfzeile verdeckt dort den Anfang — „-3a-…-oben“ ist die normale Ansicht.

## Zukunftsteams jenseits 2025 — `zukunftsteams.js` (14.11.2026)

`node tests/zukunftsteams.js [N]` (Browser, ~1 Min.; `15` = Langlauf bis 2040, ~5 Min.): Start 2025, N Saisonketten (Standard 3, bis 2028). Je Jahr Teamzahl, Kick Sauber noch da?, Audi/Cadillac mit id, Fahrerzahl und Farbe, Teams mit grauer `getTeamColors`-Farbe (ohne Grundfarbe), DNQ der Saison und `getGridSize`. Sollstand: ab 2026 11 Teams, `kick:false`, Audi (KIC) und Cadillac (CAD) je 2 Fahrer, `grau:[]`, `unter2:[]`, `grid:22`, `dnq:0` (mit festen 20 Plätzen 46). ⚠ Mit `team.color` als Grundfarbe aufgerufen verdeckt die Grundfarbe den Fehler (BEFUNDE 14.11.2026).

## Gastspiel übers Saisonende — `gast-haengt.js` (05.11.2026)

`SIMCORE_FROM_INDEX=1 node tests/gast-haengt.js 1978 30 --saisons=4` zählt je Saison: Gastfahrer, Gäste nach dem Finale noch beim Gastteam, davon nach `processSeasonEndEvents` **still** beim Gastteam (ohne Saisonende-Transfer = Fehler) und Gäste, die das Gastteam mitten in der Saison entlässt, dazu Gäste mit DNS. Sollstand seit v0.9.21.31: die letzten drei 0. Langzeit (1000 Saisons, ~4 Min.): `for y in 1950 1960 1975 1990 2010; do SIMCORE_FROM_INDEX=1 node tests/gast-haengt.js $y 20 --saisons=10; done` — ab 1990 entstehen keine Gastspiele. ⚠ ≈ 0,03 Fälle je Saison — unter 120 Saisons kein Beleg. Zahlen `BEFUNDE.md` 05.11.2026.

## Vornamen-Wächter — `namen-anzeige.js` (12.11.2026)

`node tests/namen-anzeige.js` (Browser, ~15 s): (1) `data/era-first-names.js` und `data/names.js` ohne Vornamen mit Anführungszeichen, Schluss-Apostroph oder kleinem Anfangsbuchstaben; (2) `nameAnzeigeFix` korrigiert Alt-Namen (`"nathan"`, `Nicolo'` …) in Hauptansicht und nachträglich eingefügtem Modal, ohne den Spielstand zu ändern; kein `pageerror`. Nach jedem Neubau von Paket A oder Paket I laufen lassen. Zahlen `BEFUNDE.md` 12.11.2026.

## Mega-Sim-Bedienung — `megasim-bedienung.js` (06.11.2026)

`node tests/megasim-bedienung.js` (Browser, ~1 Min.): 3 Saisons mit Zusammenfassung, Stopp mitten im 10er-Lauf, Schließen und sofort neu starten (es darf nichts im Hintergrund weiterrechnen). Screenshot `tests/output/megasim-zusammenfassung.png`. Tempo headless: `runSeasonHeadless()` in `sim-core` mit `window._megaSimFast = true` (BEFUNDE 06.11.2026).

## Teamausstieg im Saisonende-Fenster — `teamausstieg.js` (06.11.2026)

`node tests/teamausstieg.js` (Browser, ~2 Min.): 12 Saisonenden ab 1980 (Shadow steigt aus), zählt lebende Fahrer ausgestiegener Teams und ihre Zeile im Fenster. Sollstand: „ohne Cockpit" + „mit neuem Team" = alle = Kopf mit Hinweis, entlassen 0. Screenshots des ersten Falls nach `tests/output/teamausstieg-nachher-*.png`. ⚠ Entlassungen mitten in der Saison (Leistung) sind kein Rest des Fehlers (BEFUNDE 06.11.2026). ⚠ kopfOk = exitFahrer − 1 ist erlaubt, wenn ein Ausstiegsfahrer die Saison nie gemeldet war (Konsole „Kopf ohne Hinweis … rz=null“, BEFUNDE 15.11.2026).

## Generierte Fahrer: Herkunft — `generiert-herkunft.js` (05.11.2026)

`SIMCORE_FROM_INDEX=1 node tests/generiert-herkunft.js 15 1980 6` (~10 s): jeder `generateDriver`-Aufruf mit Aufrufstapel, Debüts je Saison mit Herkunft des Platzes (Anfänger / kommend ±Jahre zum realen Debüt / Ex-Fahrer / ausgefallen / generiert) und ob +1-Einspringer im Folgejahr ein Cockpit haben. Sollstand bei Echt-Anteil 100 % bis zur jüngsten echten Saison: „davon generiert 0". ⚠ `starts` im Pool „kommend" ist ein Platzhalter; Folgejahr nur über `histId` (BEFUNDE 05.11.2026).

## Off-Season-Steckbrief — `offseason-steckbrief.js` (05.11.2026)

`node tests/offseason-steckbrief.js 1980` (Browser, ~1 Min.): eine Saison simulieren, `processSeasonEndEvents` (= Saisonende-Fenster), dann für jeden Fahrer mit neuem Team die Karriere-Historie öffnen. Die Zeile der abgeschlossenen Saison muss die Teams aus den Rennergebnissen zeigen, nicht das neue. Seit v0.9.21.31 auch Kopf („ab <Jahr>: <neu>"), Fahrerkarte des neuen Teams und Meldeliste (`fahrerDerSaison`). Sollstand: alle „falsch" 0, kein pageerror; „altes Team ausgestiegen" ist kein Fehler des Tests (BEFUNDE 05.11.2026).

## Mid-Season-Bewegung — `midseason-moves.js` (Arten seit v0.9.21.14)

| Befehl | Zweck |
|---|---|
| `node tests/midseason-moves.js --real` | Referenz: Minderheits-Rennen und **Arten je 100 Cockpit-Saisons** aus F1DB |
| `SIMCORE_FROM_INDEX=1 node tests/midseason-moves.js 1974 10 --saisons=3` | Spiel gegen dieselben realen Jahre |

- **Arten:** Wechsel (kein Zurück) · hin+zurück (davor und danach beim Stammteam) · Debüt woanders (Episode enthält
  das erste Karriererennen). Spiel und F1DB laufen durch dieselbe Funktion `episoden()`.
- **Ziel ist das Dekaden-Mittel** (`BEWEGUNG_QUOTEN` in index.html), nicht das einzelne Jahr – 10 Sims × 3 Saisons
  streuen je Zelle ±15–25 %.
- ⚠ `BEWEGUNG_QUOTEN` ist **netto** (real minus Grundrauschen). Grundrauschen messen: in einer Kopie die ersten drei
  Spalten auf 0 setzen und dieselben Läufe wiederholen (Werte `BEFUNDE.md` 17.10.2026 (4)).
- Debüt-Erkennung im Spiel: im Lauf noch nie gemeldet und `getF1DebutYear >= Jahr`.

## Feld-Spreizung — `feld-spreizung.js`

Liegt das Feld so weit auseinander wie real? Vier Kennzahlen je Ära gegen F1DB:
Punktequote, Anteil des schwächsten Teams, Champion-Anteil, DNF-Quote.

```
node tests/feld-spreizung.js <export.json>
node tests/feld-spreizung.js <export.json> --csv
```

Gedacht als **Zielkurve** für carSpeed, Elo-Übersetzung und Form-Vielfalt — dieselbe
Rolle, die `ERA_ROOKIE_AGE` für das Debütalter spielt. Gemessen wird für **alle**
Fahrer gemeinsam, echt wie generiert: sie laufen durch dieselbe `simulateRace`.

⚠ **Messfallen:**
- **Betrag UND Vorzeichen lesen.** „Letztes Team" trifft im Mittel mit −0,4 — in
  Wahrheit ist das Spiel in den 1950ern zu hart und ab 2000 zu weich, zwei echte
  Fehler heben sich auf. Das Werkzeug warnt mit `⚠ VORZEICHEN KIPPT`.
- **Bei Anteilen dieselbe Grundgesamtheit verwenden.** Ein Champion-Anteil auf
  gefilterten Karrieren (nur ≥4 Saisons) gegen einen auf allen Fahrern ergibt 38,5 %
  gegen 18,2 % — reiner Messartefakt.
- Reale Feldgröße aus `f1db-seasons-drivers.json`, nicht aus den Standings: letztere
  listen nur Fahrer in der Wertung, und genau die punktlosen fehlen dort.
- Reales DNF: `positionText` ist bei Ausfällen keine Zahl; DNS/DNQ/DNPQ/EX vorher
  herausfiltern, das sind Nicht-Starter.

Stand 16.09.2026: **nur die Punktequote liegt daneben** (+17,6 Punkte, immer dieselbe
Richtung). Details in `BEFUNDE.md`.

## Vakuum-Verteilung — `vakuum-verteilung.js`

Wertet einen Batch-**Vollauf** aus: Histogramm, groesste Abweichungen, Dekaden,
Korrelationen.

```
SIMCORE_FROM_INDEX=1 node tests/vakuum-batch.js --alle 1 4 > tests/output/vakuum-alle.txt
node tests/vakuum-verteilung.js tests/output/vakuum-alle.txt
```

⚠ **STICHPROBEN HABEN HIER ZWEIMAL IN DIE IRRE GEFUEHRT.** Aus zehn Jahren waren 1965
und 1982 als „Ausreisser" benannt — im Vollauf liegt 1982 nicht einmal unter den zehn
groessten und der wahre Ausreisser ist 1989 (-11,8). Fuer jede Aussage ueber Ausreisser
oder Muster den Vollauf nehmen, nicht den Standardsatz.

Stand 18.09.2026 (75 Saisons): Ø Abweichung 1,84 Fahrer, Median 1,5, 67 % unter 2.
**Staerkster Zusammenhang: Abweichung gegen Ziel-Zahl -0,703** — das Spiel zieht zur
Mitte, real 12 bis 29 Punktefahrer, Spiel 16 bis 21. Spearman steigt monoton mit dem
Jahr (0,680 in den 50ern auf 0,950 in den 2020ern).

## Vakuum-Batch — `vakuum-batch.js`

Mehrere Vakuum-Saisons in einem Lauf, eine Tabelle. Fuer Kalibrierung immer DAS
nehmen — ein oder zwei Jahre reichen nie, so entstand die Ueberanpassung bei
`BAD_DAY_PACE_FACTOR`.

```
SIMCORE_FROM_INDEX=1 node tests/vakuum-batch.js              12 Saisons, alle Aeren
SIMCORE_FROM_INDEX=1 node tests/vakuum-batch.js 1965,1988 8  eigene Auswahl
node tests/vakuum-batch.js --alle 5                          jedes 5. Jahr ab 1950
```

**Das Punktefahrer-Ziel ist SAISONSPEZIFISCH** und steht in der Tabelle neben dem
Ist-Wert. Eine globale Zahl gibt es nicht: real schwanken die Punktefahrer zwischen
16 (1965) und 26 (1982), ohne systematischen Zusammenhang mit Rennzahl (0,256),
Punkteraengen (0,044) oder Punkteplaetzen (0,119).

**Punkteanteil je Team-Drittel (seit 24.09.2026)** — Spalte „schwaches Drittel
Ist/Ziel" und zwei Summenzeilen (schwaches und starkes Drittel, Ø Spiel − real). Die
Drittel richten sich nach dem realen mittleren **Startplatz**, beide Seiten zählen
Fahrerpunkte je realem Konstrukteur über dieselben Runden. Das ist die Zielgröße für
die Leistungslücke der Teams, weil die Anzahl punktender Fahrer an ihrer Rauschgrenze
liegt. ⚠ Nicht `teamStandings` nehmen: dort gelten je nach Ära Konstrukteursregeln
(nur das beste Auto zählt).

⚠ **Gleichstände (seit 24.09.2026 korrigiert):** Spearman rangiert nach **Punkten** mit Durchschnittsrang bei Gleichstand. Vorher entschied bei punktlosen Fahrern (50er: 67 %) die Sortierreihenfolge, zwischen zwei Spiel-Läufen identisch. Das erzeugte einen scheinbaren Modellfehler in den 50ern/70ern. Werte vor dem 24.09. sind nicht vergleichbar.

**Spearman-Rauschgrenze (seit 24.09.2026)** — Zeile „Spearman Spiel<->Spiel" in
`vakuum-saison.js`, Spalte „Sp-Grenze" im Batch: Spearman zwischen zwei unabhängigen
Spiel-Läufen über dieselbe Fahrermenge wie gegen real. Leseregel: Ist Spiel↔real
**kleiner** als Spiel↔Spiel, steckt der Rest im Modell. Ist Spiel↔real **gleich**, ist
der Rest Zufall. Ist es **größer**, würfelt das Spiel mehr als die Realität. Braucht
mindestens 2 Läufe (ein Laufpaar je 2 Läufe).

**Chaos-Zeilen seit 26.09.2026** zusätzlich: Gruppe `rot` (Rennen mit roter Flagge, überlappt mit den Wetter-Gruppen) und „Sieger stark/mittel/schwach" (Außenseiter nach **Team-Stärke** statt nach Startplatz; real ~90/8/1,5 %). Für die Wirkung der roten Flagge nur Jahre ab 2000 messen (`$(seq -s, 2000 2024)`), davor wirkt sie bewusst nicht.

**`--nur-nass`** — jedes Rennen nass (Stärke wie im Spiel gewürfelt), Chaos-Zeilen je Stärke. Für die Kalibrierung der Regenstärken. ⚠ Gegen die **Verhältnisse zu trocken** kalibrieren, nicht gegen absolute Werte: einzelne Jahre sind geordneter als der Schnitt aller Ären.

**Dominator-Zeile (seit 18.10.2026)** — Zielprofil des Fahrers mit den meisten Siegen je Saison, Spiel gegen real: Ausfall je Start, im Ziel Sieg / P2–3 / P4+, dazu getrennt nach **Startplatz P1–3 / P4+** und der Anteil der Zielankünfte von hinten. Misst das „Sieg oder Ausfall"-Muster und die Kopplung Quali ↔ Rennen. Real (1950–2024): von P4+ nur 25 % Siege, 44 % P4+.

**Pace-Rang × Startplatz (seit 18.10.2026)** — Tabelle Pace-Rang (`PACE_RATINGS` der Saison: Top 3 / 4–8 / Rest) × Startplatz (P1–3 / 4–9 / 10+), je Zelle Sieg / Podium / DNF je Start und Ø Zielplatz, Spiel gegen real. Nur mit `--quali` sinnvoll (sonst ist der Startplatz der reale). Ausgangswerte: `BEFUNDE.md` 18.10.2026 (4). Seit (6) zusätzlich **Pl** = Ø Plätze gewonnen unter den Zielankünften.

**Startrunde real (seit 18.10.2026)** — `node tests/scrape-jolpica-runde1.js [von] [bis]` lädt die Position nach Runde 1 je Rennen 1996–2024 von jolpica (externer Dienst, 500 Abfragen/Stunde → ~1 Stunde, fortsetzbar) nach `tests/jolpica-data/runde1-YYYY.json`. `node tests/start-runde1-real.js [von] [bis]` wertet Start → Runde 1 → Ziel nach Pace × Startplatz aus. ⚠ jolpica nutzt Ergast-IDs (`villeneuve`), nicht F1DB-Slugs — Zuordnung über Geburtsdatum + Nachname. Das Skript prüft die Daten bei jedem Lauf gegen F1DB (fehlende Rennen, Positionslücken, Fahrer nicht im Startfeld, fehlt trotz gefahrener Runden) und gibt eine Tabelle nach Reglement-Abschnitten aus. Sollstand 18.10.2026: 0 / 0 / 0 / 2.

**Alle Runden real (seit 22.10.2026 vollständig)** — `node tests/scrape-jolpica-runden.js [von] [bis] >> tests/jolpica-data/runden-log.txt` lädt die Position jedes Fahrers nach jeder Runde, 1996–2024, nach `tests/jolpica-data/runden-YYYY.json` (544 Rennen, 29 Dateien). **2025 und 2026 fehlen** — derzeit nicht gebraucht; nachladen mit `… 2025 2026` (2026 nur bis zum letzten gefahrenen Rennen). Gemessen: im Schnitt ~11,7 Abfragen je Rennen, real ~440 Abfragen bzw. ~38 Rennen pro Stunde → ~14 h reine Laufzeit. ⚠ **Der PC-Ruhezustand hält den Lauf an** (21./22.10.2026: ~18 h Stillstand, Uhr im Log läuft weiter) — vor langen Läufen den Ruhezustand abschalten. ⚠ jolpica liefert zeitweise 502/530/DNS-Fehler (51 in 25 h); das Skript versucht neu, überspringt ein Rennen aber nach mehreren Fehlschlägen („keine Rundendaten") — danach denselben Jahresbereich noch einmal starten, er lädt nur die fehlenden Rennen (3 Rennen: 33 Abfragen, 4 min).

**Rundenzeiten real (vollständig seit 30.11.2026, 568 Rennen 1996–2025, Auswertung offen; Übersicht `DATENQUELLEN.md`)** — `node tests/scrape-jolpica-zeiten.js [von=1996] [bis=2025] >> tests/jolpica-data/zeiten-log.txt` wie `scrape-jolpica-runden.js`, speichert zusätzlich `ms[r][k]` = Rundenzeit in ms des Fahrers `laps[r][k]` (0 = keine Zeit) nach `tests/jolpica-data/zeiten-YYYY.json`. 568 Rennen, ≈ 9–12 Seiten je Rennen, 7,5 s Abstand → ≈ 15 h, fortsetzbar je Rennen. Im eigenen Terminal, Ruhezustand aus. Boxenstopps kommen aus F1DB.

**Rennverlauf real gegen Ticker (seit 22.10.2026)** — `node tests/rennverlauf-real.js [von] [bis]` misst aus den Rundendaten Platzwechsel je Runde, Führungswechsel, ab wann der Sieger endgültig führt, Spearman zur Zielreihenfolge nach 10–90 % der Distanz und das Profil je Zehntel, je Ära alle und ohne Dom-Team. `node tests/rennverlauf-ticker.js [rennenJeJahr] [von] [bis]` rechnet dasselbe am Live-Ticker (sim-core, 8 je Jahr ≈ 1 min) über die exportierte `verlaufKennzahlen()` — gleiche Rechnung auf beiden Seiten. Ticker gegen die Real-Zeile „alle" lesen. ⚠ **Mit `RV_VOLLE_DISTANZ=1` vor beiden Aufrufen messen** (nur Fahrer über die volle Distanz): sonst drücken real Spät-Ausfälle und Überrundete den Spearman nach 90 %, die der Ticker nicht hat (0,953 statt 0,972, `BEFUNDE.md` 24.10.2026 (1)). Die Ticker-Ausgabe hat zusätzlich eine Tabelle „Startrunde" (Start → Runde 1, raus in R1), Gegenstück ist `start-runde1-real.js`. ⚠ Die Kopfzeile von `rennverlauf-real.js` darf kein „Fahrer-Rennen ohne Team" melden, sonst fehlt einer Jahresdatei die Fahrerliste (2016 war leer, s. `BEFUNDE.md` 22.10.2026).

**Ära-Tabellen immer auch ohne Dom-Team lesen (seit 18.10.2026).** `start-runde1-real.js` und die Zeile „Verteilung Plätze gewonnen" in `vakuum-batch.js` geben je Ära/Dekade zusätzlich „ohne Dom" aus: ohne das Team mit den meisten realen Siegen der Saison, Ränge unter den übrigen Fahrern neu vergeben. Teamdominanz (Mercedes 2014–20) sieht sonst wie ein Ära-Merkmal aus.

⚠ **Messfalle Pace-Gruppen (19.10.2026):** `PACE_RATINGS` ist im Vakuum-Lauf die WAHRE Pace der Spielfahrer, real nur eine Schätzung. Gruppen danach verdünnen real jeden Zusammenhang, das Spiel wirkt dann zu „sortiert". `vakuum-batch.js` gibt deshalb zusätzlich die **Gegenprobe** nach Ø Startplatz der Saison aus (je Seite eigene Startplätze, gleich ungenau). Nur Abweichungen, die dort bleiben, sind echt (`BEFUNDE.md` 19.10.2026).

**Strafversetzung real (seit 18.10.2026)** — `node tests/strafversetzung-real.js`: je Ära der Anteil der Starts mit `gridPenalty`, Boxengasse („PL"), Rückversetzung ≥ 3 ohne Vermerk und ohne Quali-Platz, dazu Spitzenfahrer und ihre Siege. ⚠ `gridPenalty` ist in F1DB erst ab 1996 erfasst. Ergebnisse: `BEFUNDE.md` 18.10.2026 (8). ⚠ Die Box-Spalte zählt nur angekündigte Fälle, s. `BEFUNDE.md` 31.12.2026.

**Boxengassen-Starts (seit 31.12.2026)** — `node tests/boxenstart-sim.js [saisonsJeJahr]` (3 ≈ 1 Min.): Quote je Start und Gründe je Ära, Spiel gegen F1DB-Rennergebnis; „Fehler" zählt Starter ohne Grund oder nicht am Feldende. Nach einem F1DB-Update `node tools/f1db-boxenstart.js`: meldet neue Boxengassen-Starts ohne Grund, `--schreiben` erneuert `F1DB_BOXENSTART`.

**Ausfallrunde real (seit 18.10.2026)** — `node tests/ausfallrunde-real.js`: Verteilung der Ausfallrunde als Anteil der Renndistanz je Dekade, getrennt nach Unfall und Technik (F1DB `laps`). Quelle der Tabelle `AUSFALLRUNDE_VERTEILUNG` im Ticker. ⚠ Nur „DNF" — NC fuhr bis zum Ende, DSQ wurde gewertet.

**`--quali` wird seit 18.10.2026 an `vakuum-saison.js` durchgereicht** — das Spiel fährt sein eigenes Qualifying, nur das Teilnehmerfeld ist fixiert. Das ist der Modus für alles, was Startplatz und Rennen ZUSAMMEN betrifft (Wochenendform). ⚠ **Messfalle:** Bis 18.10.2026 verglichen die Chaos-Zeilen auch mit `--quali` den REALEN Startplatz mit dem Spiel-Ergebnis — Spearman Start→Ziel war dort wertlos (0,61 gemessen, korrekt 0,659). Werte aus `--quali`-Läufen vor diesem Datum nicht verwenden.

**`--regen` (seit 26.09.2026)** — würfelt Regen wie im Spiel (`wochenendWetter`) statt alles trocken zu fahren, und gibt Chaos-Kennzahlen je Rennen aus (Spearman Start→Ziel, Sieg ab P10, schwaches Drittel punktet — getrennt trocken/nass, Vergleich: `tests/chaos-real.js`). ⚠ Alle Messungen vor dem 26.09.2026 liefen **ohne** Regen.

**A/B:** denselben Aufruf zweimal — ohne `SIMCORE_FROM_INDEX` (letzter Monolith,
Vorher) und mit (Arbeitskopie, Nachher). Nur so ist eine Aenderung von Rauschen zu
trennen.

⚠ **Deckungs-Warnung (⚠ in der Tabelle) ernst nehmen.** 1982 kommt auf 86,8 %,
1995 auf 83,3 % — dort misst das Werkzeug ein anderes Feld als das reale und die
Zeile ist weich. Ursache noch offen.

⚠ **Der Batch PARST die Ausgabe von `vakuum-saison.js` — jedes Muster muss an seiner
Kennzahl verankert sein.** Am 18.09.2026 kam die Zeile „Teams mit Punkten" dazu, und
damit gab es ZWEI Zeilen der Form `Spiel X real Y Differenz Z`. Beide bis dahin
allgemeinen Muster griffen ab da die **Teams**-Zeile ab:

| Muster | griff | Folge |
|---|---|---|
| `/real\s+(\d+)\s+Differenz/` | Teams-Zeile | Teamzahl in der Ziel-Spalte |
| `/Differenz\s+([+-][\d.]+)\s+Fahrer/` | Teams-Zeile | **falscher Ø Betrag im ganzen Vollauf** |

Das zweite ist die heimtückischere Variante: `\s` matcht auch den **Zeilenumbruch**, das
Muster fand also die Team-Differenz gefolgt von `\n  Fahrer mit Punkten`. Ein Regex, der
„Fahrer" verlangt, kann trotzdem die Teamzahl liefern. Alle Muster heißen jetzt
`/Fahrer mit Punkten:.*?…/`, und die Teams laufen als eigene Spalte mit, damit die
Verwechslung sichtbar wird statt still zu passieren.

⚠ **Rauschgrenze (24.09.2026):** Das Ziel ist EINE reale Saison mit σ ≈ 1,9 Punktefahrern bzw. 0,9 Teams. Ein perfektes Spiel hätte bei 4 Läufen Ø |Diff| ≈ 1,71 Fahrer / 0,79 Teams und r(Diff, Ziel) ≈ −0,70 / −0,33. Gemessen 1,8 / 0,9: die Fahrer-Kennzahl ist ausgereizt. Einzeljahre erst ab ~2,5 σ (Fahrer ~5, Teams ~2,3) als Ausreißer behandeln. Herleitung in BEFUNDE.md.

**Gegenprobe, die den Fehler sofort zeigt:** In jeder Zeile muss `Ist − Ziel = Diff`
aufgehen. Ging es nicht, war der Fehler zwei Sitzungen lang unbemerkt.

## Vakuum-Saison — `vakuum-saison.js`

Misst die Ergebniserzeugung **ohne** das Drumherum: echte Fahrer, echte Teams, echtes
Startfeld aus F1DB. Was hier abweicht, kommt aus `simulateRace` selbst — aus carSpeed,
Elo-Übersetzung oder Form-Vielfalt.

```
SIMCORE_FROM_INDEX=1 node tests/vakuum-saison.js 1988 20
SIMCORE_FROM_INDEX=1 node tests/vakuum-saison.js 2010 20 --quali
```

**Zwei Modi, und ihre Differenz ist selbst ein Messwert:** ohne `--quali` reale
Startplätze (misst nur das Rennen), mit `--quali` qualifiziert das Spiel selbst und nur
das Teilnehmerfeld ist fixiert. Die Differenz ist der Beitrag der Qualifikation.

Setzt nicht das Fahrerfeld, sondern `qualifyingResults` — seit v0.9.17.14 folgt das
Rennen der Qualifikation, also bestimmt das Quali-Ergebnis Teilnehmer und Startplätze.

⚠ **Messfallen:**
- **Deckung zuerst lesen.** Ein Fahrer ohne gültiges `team` wird in `simulateRace`
  stillschweigend übersprungen. Unter ~90 % Deckung ist das Ergebnis wertlos.
- **Spiel-IDs sind keine F1DB-Slugs** — über `histId` auflösen, sonst stehen
  Trefferquoten von 100 % neben Top-3 von 0 %.
- **Streichresultate** bis 1990 (1988: beste 11 von 16). Beide Seiten rechnen hier
  ohne, deshalb führt 1988 Prost statt Senna. Für solche Jahre Rangabweichung und
  Top-3 lesen, nicht die Meister-Trefferquote.
- Indy 500 der 50er fliegt raus (anderes Rennen, eigenes Feld).

⚠ **Historische Sonderfaelle verfaelschen die Punktefahrer-Zahl.** 1955 punkten 4 von
24 Fahrern nur durch **geteilte Autos** (`sharedCar` in den F1DB-Ergebnissen, ab 1965
kommt das nicht mehr vor), 2005 punkten 3 nur durch den **6-Starter-US-GP**
(Michelin-Farce). Beides kann das Spiel nicht abbilden und soll es auch nicht — in
solchen Jahren stattdessen Spearman und Rangabweichung lesen.

⚠ **Der Melde-/Privateer-Filter muss im Vakuum aus.** `privateerEntersRace` entscheidet
unabhaengig vom Qualifying ueber die Teilnahme — in alten Aeren fehlten dadurch bis zu
17 % der realen Starter, bei gemeldeter Quali-Deckung von 100 %. Das Werkzeug setzt
`isPrivateer`, `scheduledRaces` und `homeOnly` zurueck. (Der Grid-Cap war es NICHT —
`getGridSize` trifft die reale Starterzahl exakt.)

⚠ **Renn-Deckung, nicht Quali-Deckung.** Ein Fahrer kann im gesetzten Quali stehen und
im Rennen fehlen: `simulateRace` filtert still. Das Werkzeug weist beides aus; unter
97 % im Rennen misst man ein anderes Feld als das reale (1988: nur 95,2 %).

⚠ **Beide Seiten muessen dieselben RUNDEN fahren.** Das Werkzeug ueberging Indianapolis
im Spiel und rechnete es real mit — 1955 wurde dadurch gegen 24 Punktefahrer gemessen
statt gegen 17. `gefahreneRunden()` bestimmt die Menge jetzt einmal fuer beide Seiten
(Indy 500 der 50er raus, dazu Rennen unter 60 % der medianen Starterzahl wie der US-GP
2005 mit 6 Startern).

⚠ **Spearman korrekt rechnen.** Beide Größen müssen Ränge über DIESELBE Menge sein.
Fahrer-Ränge (0–47) gegen Team-Ränge (0–10) ergeben Werte wie −5,6 — unmöglich für eine
Korrelation, aber leicht zu übersehen.

⚠ **Kein Zielwert vom modernen Feld auf alte Ären übertragen.** Genau so entstand am
17.09.2026 ein Bias: eine Feld-Spreizung mit Zielspanne 40, abgelesen an 2010/2018 und
den 60ern aufgezwungen. Zurückgenommen.

⚠ **Wer die Streuung senkt, liest die DOMINANZ mit.** Das Werkzeug gibt Punktanteil und
Siege des Führenden gegen real aus. Weniger Zufall heißt konsistentere Spitze — ohne
diese Gegenprobe tauscht man ein Problem gegen ein anderes.

⚠ **Absolute Zahlen vergleichen, nicht Quoten.** Die Punktequote hängt mechanisch an
der Feldgröße. Und eine **Differenz von Differenzen** ist nur zulässig, wenn alle vier
Werte dieselbe Bezugsgruppe haben — sonst rechnet man Spielstand-Werte (alle Fahrer
einer Saison) gegen Vakuum-Werte (Starter eines Jahres) und bekommt Unsinn. Genau so
entstand am 17.09.2026 ein falscher Befund.

Stand 17.09.2026: Deckung 100 %, Rangabweichung 1,2–1,6 Plätze. Bei **fixiertem Feld**
punkten 2,5 (1988) bis 5,1 (2010) Fahrer zu viel — das kommt vollständig aus
`simulateRace`. Details in `BEFUNDE.md`.

## Textbänke im Ticker und Streckeneditor (Paket 1b / 8b, v0.9.18.25)

| Befehl | Prüft |
|---|---|
| `node tests/ticker-wetter-meldungen.js 1985` | Regen-/Rotflaggen-Meldungen erscheinen im echten Browser, keine offenen Platzhalter, kein `pageerror`. Erzwingt `regenArt` + `roteFlagge`, fasst das Ergebnis nicht an. 1985 = Neustart, 2020 = Fortsetzung |
| `SIMCORE_FROM_INDEX=1 node tests/circuit-namegen.js` | Abschnitt 5: alle 26 Nationen aus 8b haben ein Register, 0 Fehler bei Präfix (`Kota`/`Municipio`), frz. Elision, `de El`, Komposita mit mehrteiligem Ort, Stadtkurs ohne Stadt |

⚠ **Messfalle:** Regex-Literale *innerhalb* des Template-Strings, der per `vm.runInContext`
läuft, verlieren ihre Backslashes (`/\s/` wird zu `/s/`). Der erste Lauf meldete so 95
„Komposita", die es nicht gab. Prüfungen node-seitig rechnen, nur die Spielfunktion aus
dem Kontext holen (`run('_composeCircuitNames')`).

Stand 30.09.2026: 11.700 Ziehungen, alle sechs Fehlerzähler 0; Parität 40/40.

## Live-Ticker und Parität

| Befehl | Zweck |
|---|---|
| `node tests/ticker-paritaet.js --alle 40` | Beweist die Parität **direkt** (nicht statistisch): Endreihenfolge des Tickers Fahrer für Fahrer gegen `plannedResult`, keine Toleranz. Nach jeder Änderung an Ticker oder `simulateRace` |
| `node tests/ticker-vs-sim.js 1950 0 300` | Monte Carlo: sofort / ticker / **real aus F1DB**, Schwerpunkt Grid→Ziel |
| `node tests/ticker-browser.js 1950` | Ticker im echten Browser mit `pageerror` – sim-core sieht UI-Fehler nicht |
| `SIMCORE_FROM_INDEX=1 node tests/vakuum-batch.js --alle 1 4` | Engine gegen alle 75 echten Jahre bei fixiertem Feld (s. Vakuum-Batch). **Maßstab für jedes Renn-Balancing** |

⚠ **Messfallen (jede hat schon Zeit gekostet):**
- `GAME_STATE.seasonDeaths` enthält auch **Nicht-WM-Tode** aus `applyRaceResults`. Ohne Filter auf `fatalSession==='race'` sieht jede Zählung nach Doppelverbuchung aus.
- Das `raceResult` entsteht in **`closeLiveRace()`**, nicht in `finishLiveRace()` – letzteres setzt nur `finished` und die Siegermeldung.
- `liveRaceState` ist mit `let` deklariert und landet damit **nicht** auf dem vm-Kontext von sim-core; dort injiziert ein Patch den Getter `window.__liveState`. `startLiveRace`/`startRaceSimulation` hängen an `window`, nicht global.
- **Balancing-Messungen (Details `BEFUNDE.md` 23.–26.09.2026):** Die Zahl der Punktefahrer liegt an ihrer Rauschgrenze (eine reale Saison ist selbst ein Zufallswurf) → Zielgröße ist der Punkteanteil je Team-Drittel. Spearman über Endstände **nur mit Durchschnittsrängen**, sonst erzeugen punktlose Fahrer (50er: 67 %) Schein-Modellfehler.
- Monte Carlo kann die Parität **nicht beweisen** – beide Pfade würfeln unabhängig, vergleichbar sind nur Verteilungen. Dafür ist `ticker-paritaet.js` da.

## Ausführen

Immer aus dem **Projektordner** starten (`C:\Projekte\F1 RPG HTML`).

```
node tests/generate-truth.js
node tests/monte-carlo.js 1967 50
node tests/monte-carlo.js 1984 100
```

### Welche HTML wird gemessen?

`sim-core.js` lädt standardmäßig den **neuesten Monolithen** `f1-rpg-vX.html` –
also den zuletzt per `manage-v` gebauten Stand. Um stattdessen die **unkommittete
`index.html` + `data/*.js`** zu messen, `SIMCORE_FROM_INDEX` setzen.

**PowerShell** (Umgebungsvariablen gehen dort anders als in bash):
```powershell
$env:SIMCORE_FROM_INDEX = "1"
node tests/mc-entries-dnq.js 1974 30 --liste

# wieder abschalten (sonst gilt es für das ganze Fenster):
$env:SIMCORE_FROM_INDEX = $null
```
Einzeiler: `$env:SIMCORE_FROM_INDEX="1"; node tests/monte-carlo.js 1974 50`

**Git Bash / CMD-mit-bash:** `SIMCORE_FROM_INDEX=1 node tests/...`

Die erste Zeile der Ausgabe sagt immer, was geladen wurde:
`[sim-core] Lade: f1-rpg-v0.9.15.82.html` oder `[sim-core] Lade: index.html + data/*.js`.

### Ergebnisse für Claude ablegen

**Nicht in den Chat kopieren** – als Datei nach `tests/output/` schreiben und Claude
den Dateinamen nennen; er liest sie direkt. Der Ordner ist in `.gitignore`.

```powershell
New-Item -ItemType Directory -Force tests/output | Out-Null
node tests/mc-entries-dnq.js 1974 30 --liste | Tee-Object -FilePath tests/output/mc-1974.txt
```

`Tee-Object` zeigt die Ausgabe gleichzeitig im Fenster. Wer sie nur in der Datei
braucht: `| Out-File -Encoding utf8 tests/output/mc-1974.txt`. Bei reinem `>` gehen
unter Windows die Tabellenlinien kaputt.

## Kennzahlen im Bericht

- Fahrer-/Konstrukteur-WM-Verteilung (mit `← REAL`-Markierung)
- Ø Siege pro Team, DNF-Rate (Sim vs. Real Δ)
- Champion-Punkte (Ø, Median, Min/Max)
- Realitäts-Check: ✓ wenn Realchampion ≥ 20 % der Sims gewinnt, ⚠ sonst

## Toleranzen (Strecken-Rundenzeiten)

- Qualifying: ±8s vs. historische Referenz
- Race: ±12s vs. historische Referenz
- Validiert für: 1950, 1962, 1967, 1975, 1984

## Navigation (Zurück/Vor, v0.9.20.4)

| Befehl | Prüft |
|---|---|
| `node tests/nav-verlauf.js` | Zurück/Vor-Verlauf im echten Browser: Wertung → 2023 → Red Bull → Verstappen → Rennen, dann `page.goBack()`/`goForward()` (= Alt+←/→, Maustasten 4/5) und die Knöpfe ◀ ▶. Zeigt je Schritt Tab, Jahr, Fensterstapel und obersten Titel, plus `pageerror` |

## Statistiken: Indy-Filter (v0.9.20.5)

| Befehl | Prüft |
|---|---|
| `node tests/indy-filter.js` | Indy-Filter der All-Time-Fahrer im Browser: „Nur Indy" = nur die 11 Indy-500-Starts 1950–1960 (nie der US-GP 2000–2007), „Nur F1" = Karriere minus diese Starts. A) Start 2024 (F1DB): Ward 10 Indy + 2 andere, Ruttman 7 + 1, Fangio unverändert, Vukovich nur Indy. B) Start 1950, Saison gefahren: Indy-Summe = Starter, `Alles = Indy + F1`. C) dieselbe Saison archiviert: gleiche Zahlen |

⚠ **Befund (07.10.2026):** `simulateRace` liefert **kein** `isIndy500` im Rennergebnis. `applyRaceResults` erkannte das Indy 500 deshalb nur am Namen „Indianapolis 500" — im Spiel gefahrene Indy-Rennen zählten als F1, „Nur Indy" blieb leer. Jetzt wird am Kalenderrennen (`GAME_STATE.races[raceIndex]`) geprüft. Gemessen: Start 1950, eine Saison → `hasIndy` bei 31 von 31 Indy-Startern.
⚠ **Messfalle:** Indy-Melder sind oft **Gastfahrer aus dem Reserve-Pool** (`reserve-ANDYLI-…`), nicht im Kader. Wer Ergebnis-IDs nur über `GAME_STATE.drivers`/Saison-Snapshot auflöst, verliert sie (gemessen: 27 statt 31). Kette wie `applyRaceResults`: Reserve-Pool → Kader → Snapshot.

## Lesbarkeit — `kontrast-audit.js` (12.10.2026)

| Befehl | Prüft |
|---|---|
| `node tests/kontrast-audit.js --alle` | Jeder sichtbare Text im echten Browser gegen seinen tatsächlichen Hintergrund (Opacity-Kette, Alpha-Schichten), 7 Themes × Desktop/Handy × alle Tabs, Unter-Tabs, Modals, Editoren. Gruppiert nach Farbpaar + Herkunft (Inline-Style oder Klasse). ~6 Min. |
| `… --themes dark,slate` | nur diese Themes (schneller) |
| `… --datei alt.html` | anderen Stand im Projektordner messen — Vorher/Nachher: `git show HEAD:index.html > _alt.html` |
| `node tests/teamfeld-sonderfaelle.js` | Teamnamen-Felder (`teamNamensFeld`): 16 Sonderfälle (Einfarbig, identische Farben, Weiß auf Weiß, Schwarz auf Schwarz, Gelb, Langname, #888, kaputter Wert) als Screenshot `screenshots/teamfeld-karriere-{dark,modern}.png`. WCAG kann Felder mit Rand nicht beurteilen — hier entscheidet das Auge. Achtung: Audit-Vergleiche Vorher/Nachher streuen um ±1 Gruppe, weil jede Testsaison anders verläuft |

⚠ Transitions werden abgeschaltet, sonst misst man beim Theme-Wechsel Zwischenfarben. Verläufe zählen mit der schlechtesten Farbe, `text-shadow` wird ignoriert. Zahlen und Ursachen: `BEFUNDE.md` (12.10.2026).

## Review-Exporte — `review-export.js` (v0.9.21.6)

| Befehl | Prüft |
|---|---|
| `node tests/review-export.js 1975 2` | Alle 11 Review-Teile + Paket im Browser, Gegenproben gegen den Spielstand: Punktesumme je Saison = `driverStandings`, Rang 1 = Weltmeister, Rennen = Archiv + laufend, Markt = Transfers + Abgänge, Tode = alle `deaths`, Weltmeister = `_championList`, All-Time = `allTimeStATS`, Download über den Button, `pageerror` |
| `node tests/review-export.js 1950 3` | dasselbe mit Indy 500 und Todesfällen; zusätzlich: je Archivjahr 1950–60 genau ein Indy 500, kein Indy GP |
| `node tests/h2h-steckbrief.js 1958 2` | H2H-Tabelle im Fahrer-Steckbrief im Browser: kein Fahrer als eigener Teamkollege, „Gegen alle“ = Summe, Sortieren nach %, `pageerror`. **Gegenprobe gegen eine unabhängige Quelle:** der Ansehen-Zähler `trackTeammateDuels` (`h2hHistory`) — Renn-Bilanz muss bei Zweier-Paaren exakt gleich sein, 3+-Paare kennt er bewusst nicht (dort Obermenge). 14.10.2026: 1958 6 + 23, 1985 82 Paare, 0 Abweichungen |
| `node tests/h2h-steckbrief.js 1985 2` | dasselbe in der Zweier-Team-Ära — hier zählt fast jedes Paar exakt |
| `node tests/h2h-steckbrief.js 1965 2` | zusätzlich (ab v0.9.21.10, in jedem Lauf): **echte Jahre** 1950 bis Startjahr−1 — `f1dbSaisonFuerH2H` + `teamkollegenDuelle` gegen eine getrennt geschriebene Zählung direkt aus `F1DB_RESULTS`, jedes Konstrukteurs-Paar. 14.10.2026: Start 1958/65/75/85 → 2280/4492/5952/6674 Paare, 0 Abweichungen. Dazu: wer keine Tabelle bekommt, hatte nie einen Kollegen außerhalb des Indy 500 |
| `node tests/h2h-steckbrief.js --stand <export.json>` | dieselben Prüfungen an einem **echten Spielstand** (NDJSON-Export, über `_importNdjson` geladen), ohne 60er-Deckel: jeder Steckbrief. 14.10.2026, Stand 1950–2010 (v0.9.21.8): 825 Steckbriefe, 687 mit Tabelle, kein Selbst-Eintrag, 0 Abweichungen, 16 s |

⚠ **Archiv-Lücke (gemessen 12.10.2026):** archivierte Rennen sind kompakt (`d/p/pt/dnf/fl/fat/dnpq/tmn`) und tragen **keinen DNF-Grund, keine rote Flagge, keine Regenart** — nur die laufende Saison hat sie. Der Export schreibt das in `hinweise`, statt Felder zu erfinden. Wer DNF-Gründe über mehrere Jahre braucht, muss sie erst ins Archiv aufnehmen.
⚠ **Erster echter Export (1950–2013, 63 Saisons, 13 MB Paket) — drei Fehler im Fahrermarkt, behoben v0.9.21.7:** (1) `renewal` hat kein `toTeam` → `nachTeam` war bei 675 von 1.934 Einträgen leer; jetzt = eigenes Team. (2) `"-"` und `"Free Agent"` sind Platzhalter, keine Teams → `ausPool`/`inPool`. (3) 61 Entlassungen stehen in den Transfers UND in den Abgängen → `auchAlsAbgang`, beim Zählen überspringen. Rest des Pakets geprüft und sauber: Punkte aller Rennen = Endstand in allen 64 Jahren, jedes Rennen genau ein Sieger, Indy 500 1950–60 und Indy GP 2000–07 je genau einmal, keine Fahrer nur als ID.
⚠ **Zweiter echter Export (1950–1973 mit Junior-Welt, v0.9.21.7, 12.10.2026):** Fahrermarkt-Korrekturen bestätigt (281/281 Verlängerungen mit Ziel, 0 Platzhalter, 17/17 Doppel-Entlassungen markiert). 77 von 326 Abgängen ohne Team sind richtig: 72 Reserve-Pool-Fahrer ohne Cockpit im Jahr, 5 schon im Vorjahr ausgeschieden. Junior-Welt stimmig (Feld = Grid je Serie, Titel All-Time 322 = Meister der Historie 322). ⚠ `events.promoted` (977) zählt Aufstiege INNERHALB der Junior-Leiter, nicht in die F1 — `aufsteigerInF1` bleibt leer, bis es die Phase-5-Brücke gibt.
⚠ Team-Drittel nach mittlerem **Quali-Platz** inkl. Nicht-Startern aus `tms` (sonst fällt ein Team mit nur DNQ heraus, Lyncar 1975). Teams der laufenden Saison ohne Meldung bleiben `null`.

### H2H: Quali-Bilanz der Tabelle ist größer als im Zähler — gewollt (14.10.2026)
Die Steckbrief-Tabelle (`teamkollegenDuelle`) wertet ein Quali-Duell, sobald beide am selben Wochenende im selben Team
einen Quali-Platz haben. Der Zähler `trackTeammateDuels` wertet die Quali nur, wenn beide auch **starteten**.
Gemessen: Behra vs Flockhart 1958 (BRM), Flockhart DNQ mit Quali-Platz 21/29 → Tabelle 2:0, Zähler 1:0 bzw. 0:0.
Ausqualifizieren ist ein gewonnenes Quali-Duell; die Renn-Bilanz ist dagegen exakt gleich. Wer beide vergleicht:
Rennen exakt, Quali nur als Obermenge.

### H2H echte Jahre: drei Fallen beim Nachzählen (14.10.2026)
- **Geteiltes Auto:** Moss fuhr in Aintree 1961 seinen Lotus (DNF) und übernahm Fairmans Ferguson (DSQ). Erst je Fahrer
  den besten Eintrag wählen, DANN den Konstrukteur vergleichen — sonst wird Moss zu Fairmans Kollegen (eine Testzählung
  tat genau das, 1 Abweichung bei 4492 Paaren).
- **Quali echter Jahre aus `F1DB_QUALIFYING`, nicht aus dem Startplatz:** die Liste liegt im Spiel für alle 1149 Rennen (Zugriff `getF1DBQualifying(raceId)`), sie kennt auch DNQ-Fahrer, der Startplatz nicht; Strafen verschieben ihn. Platz `null` (135 Einträge, ohne Zeit) = kein Duell. Die erste Fassung nahm den Startplatz in der falschen Annahme, es gebe keine Liste.
- **DNQ und DNPQ zählen in der Quali** (Nutzer-Regel 14.10.2026): DNQ = verloren, zwei DNQ nach Zeit; DNPQ hinter allen Quali-Teilnehmern (der beste DNPQ ist virtuell Nr. 27 bei 26), untereinander nach Vorquali-Platz. Die Vorquali fehlte im Spiel — `tools/f1db-vorquali.js` schreibt `F1DB_PREQUALIFYING` (79 Rennen 1977–92, 647 Einträge) in `data/f1db.js`; sie deckt 329 von 338 DNPQ. Gemessen: 1023 von 1041 echten DNQ stehen mit Platz in der Quali-Liste, 336 von 338 DNPQ fehlen dort. Simulierte Saisons hängen DNPQ schon in Vorquali-Reihenfolge an — die Tabelle hatte sie nur weggefiltert. Zakspeed 1989 Schneider/Suzuki: vorher 0:0, jetzt 13:3. Start 1993: 6966 Paare, 0 Abweichungen.
- **Gleiche Runden = kein Duell:** zwei Ausfälle in derselben Runde, ebenso ein geteiltes Auto mit gleichem Platz.
  Eine Rangfolge nach Sortierindex erfindet dort einen Sieger.
- **Gegenprobe gegen den Zähler:** die Tabelle enthält die echten Jahre, `h2hHistory` nur simulierte Rennen → echten
  Anteil abziehen. Die `histId` dabei auch über `history[].drivers` auflösen: der Fahrer steht in den Ergebnissen oft unter
  einer älteren Zeitstempel-ID (Tambay/Warwick 1984: Differenz genau der echte Anteil 7:7 / 7:9).
- **Kaderliste am Saisonende kennt das Indy 500 nicht:** ohne Filter auf Meldungen außerhalb des Indy 500 standen reine
  Indy-Fahrer als „nie am selben Wochenende" im Steckbrief (Len Sutton / Gene Hartley). Und die laufende Saison vor dem
  ersten Rennen ist kein Beleg für „nie".

### `dsq-rate.js` — Disqualifikationen je Jahrzehnt (v0.9.21.73)
`node tests/dsq-rate.js 200` (≈1 min), Stichjahre per `DSQ_JAHRE=1955,1995`. Zählt DSQ je Rennen gegen `ERA_DSQ_RATE`,
lässt bei jeder DSQ den Ticker durchlaufen und prüft, dass er sie am Ende gestrichen zeigt. Messfalle: Stichjahre der
1950er enthalten das Indy 500 (ohne DSQ) im Nenner, deshalb liegt 1955 unter dem Soll. Soll-Tabelle im Skript gespiegelt.

### `top-sperre.js` — Erfindungen wegen der Top-Team-Sperre (v0.9.21.76)
`node tests/top-sperre.js 5 2` (≈ 5 min), Startjahre per `TS_JAHRE=1950,1980`. Liest `GAME_STATE.erfundeneFahrer` nach
N Saisons je Startjahr: erfundene Starter in F1DB-Jahren, davon wie viele nur an der Top-Team-Regel (Pool nur mit F1-Starts)
scheiterten (`echt.topSperre > 0` bei `frei === 0`). Messfalle: frischer Start ≠ langes Spiel — der Pool eines 1960er-Starts
ist ein anderer als 1960 in einem Spiel ab 1950.

### `rueckkehr.js` — Abgänge starker Fahrer und Rückkehr (v0.9.21.80)
`node tests/rueckkehr.js 1983 8 4` (≈ 3 min). Abgang = obere Tabellenhälfte (≥ halbe Saison) ohne Start im Folgejahr,
getrennt nach Karriereende; Rückkehr = startet später wieder. Real-Werte stehen im Skriptkopf (BEFUNDE.md).
⚠ Messfalle: ~0,3 Fälle je Saison — mit 4 Läufen kippt die Richtung zwischen Startjahren; ≥ 10 Läufe im eigenen Terminal.
Seit 12.12.2026 zählt auch Rückkehr nach Rücktritt (Spalte „nach Rücktritt“), vorher fielen Comebacks heraus (real 3 der 6).
Alle Comebacks unabhängig von der oberen Hälfte: `GAME_STATE.comebacks` je Saison zählen (BEFUNDE 12.12.2026).

### `verletzungen-sim.js` — Verletzungen, Krankheit, Spättod im Spiel (v0.9.21.86)
`node tests/verletzungen-sim.js 1983 8 3` (≈ 4 min). Häufigkeit je Quelle, Dauer, Karriereenden durch Verletzung, Spättote,
alle Toten und Karriereenden; prüft, dass kein Verletzter im Ausfallzeitraum startet. Gegenprobe ohne Verletzungen per
`SIMCORE_PATCH` (`_pVerl = 0`, Training `&& false`, `krankheitJeSaison` → 0, `SPAETTOD_ANTEIL = 0`).
Mehrere Startjahre (Komma) + `--out=datei`: Zusammenfassung nach Jahrzehnt gegen real, Zwischenstand je Startjahr in der
Datei; großer Lauf `1963,1973,1983,1993,2003,2013 8 5` ≈ 40 min im eigenen Terminal. Zeile „Folgeschaden“ seit v0.9.21.89 (Anteil der Rückkehrer, Grade, Ø Abzug). Quelle `qualifikation` seit v0.9.21.88 (fehlt ab diesem Rennen, DNS). `DEBUG=1` listet jeden Start im Ausfallzeitraum.

### `vertreter-sim.js` — Vertreter behalten im Spiel (v0.9.21.90)
`node tests/vertreter-sim.js 1963,1973,1983,1993,2003,2013 8 5` (eigenes Terminal, ≈ wie verletzungen-sim) · `--ohneBonus` Gegenprobe ·
`--out=datei`. Überzeugte / nicht überzeugte Vertreter: Stamm, selbes Team, weg im Folgejahr — gegen `vertreter-real.js --folge`.
Messfalle: cmd liest `>` in `set SIMCORE_PATCH=…~>…` als Umleitung — deshalb der Schalter statt `set`.

### `privatier-real.js` — Privatier oder nur Ersatz? (13.12.2026)
`node tests/privatier-real.js [--liste[=ersatz|abgang|zusatz|gemischt]] [--von=1950] [--bis=2025]` (Sekunden). Dritte Fahrer je
Konstrukteur (Hauptteam der Saison) nach F1DB: Zusatzwagen (Privatier richtig), nur Ersatz, Abgang, gemischt; Spalte „geloest“ =
über `data/vertretungen.js` behoben. Messfalle: ohne Hauptteam-Filter zählen Teamwechsler doppelt (Daly 1982).

### `cockpit-luecke.js` — Cockpit kurz leer, real (13.12.2026)
`node tests/cockpit-luecke.js [--liste] [--alle] [--von=…] [--bis=…]` (Sekunden). Stammfahrer (≥ 3 Teamrennen bis zum Ausfall,
davon ≥ 80 %) fehlt im nächsten Teamrennen: fährt das Team mit weniger Wagen, wie lange, je Dekade, Grund und Wagenzahl vorher.
Grundlage `COCKPIT_LEER`. Messfallen: Rennen, an denen das Team gar nicht meldete (Imola 1982, FOCA-Boykott), zählen nicht;
ohne Stammfahrer-Filter (`--alle`) zählen geplante Einmal-Wagen der 50er–70er als Ausfall.

### `cockpit-luecke-sim.js` — Cockpit kurz leer im Spiel (v0.9.21.91)
`node tests/cockpit-luecke-sim.js 1955,1962,1968,1972,1978,1982,1988,1992 6 3 --out=datei` (≈ 3 min) · `--ohne` Gegenprobe.
Dasselbe Maß aus `GAME_STATE.results` plus je Ereignis (Tod, Verletzung, Entlassung) gegen real. Messfalle: DNQ/DNS stehen
nur als Kurz-ID ohne Team in den Ergebnissen — Team aus dem nächstgelegenen Rennergebnis des Fahrers.

### `unfaelle.js` — Unfall-Ausfälle real gegen Sim (12.12.2026)
`node tests/unfaelle.js --real [--jahre=1964,1965]` (Sekunden) · `node tests/unfaelle.js 1965,1985,1995 2` (≈ 1 min je Jahr).
Grundlage der Kette Unfall → Verletzung → Tod. Messfalle: einzelne Jahre schwanken real stark (1965: 1 Unfall).

### `ex-top-real.js` — Top aus eigener Sicht an F1DB (12.12.2026)
`node tests/ex-top-real.js [--vorsprung=2] [--liste=1985] [--fahrer=a,b]` (Sekunden). Top-Saisons je Fahrer (Quote Punkte/Meldungen
inkl. DNQ, hochgerechnet, gegen Konstrukteursrang und Teamkollegen), Anteil je Dekade gegen „Sieger“, gleitender Anteil realer
Rückkehrer, reale Ex-Top-Comebacks je Dekade (Eichung `COMEBACK_STAR_CHANCE`). Spielseite: `_topSaisonBewerten` in index.html.

### `spaeteinstieg.js` / `rueckkehr-real.js` — Ersatzfahrer-Spur und reale Rückkehrer (10.12.2026)
`node tests/spaeteinstieg.js tests/output/<Export>.json`: nachträgliche Saisoneinstiege je Dekade real (F1DB) gegen einen
Spielstand-Export, plus Fahrer mit ≥ 3 solchen Saisons. `node tests/rueckkehr-real.js`: reale Rückkehrer 1980–1995 mit der
Definition von `rueckkehr.js` (0,38 je Saison). Messfalle: ältere Realwerte in BEFUNDE.md nutzen eine andere Definition.

### `ersatz-niveau.js` — Späteinstiege in frischen Sims (v0.9.21.81)
`node tests/ersatz-niveau.js 1983 8 4` (≈ 3 min): Späteinstiege je Saison, Pace Ø, Anteil Stars (≥ 88), Fahrer mit ≥ 3
Späteinstiegen je Lauf. Vergleich alt/neu über den Schalter `ERSATZ_NACH_NIVEAU` in index.html; real gleiches Fenster per
Einzeiler aus BEFUNDE.md 10.12.2026 (1983–90: 4,13 je Saison, 0 Mehrfach).

### `vertreter-real.js` / `tools/build-vertretungen.js` — reale Vertretungen, Label V (v0.9.21.83)
`--folge [--liste]` (12.12.2026): Vertreter überzeugt (Quote ≥ Teamkollege in denselben Rennen und Punkte oder ≥ ½ Duelle)?
Stammfahrer im Folgejahr, beim selben Team, weg — getrennt nach überzeugt / nicht, je Jahrzehnt. und gleitend (`--fenster=15`); nur Fälle mit Stammfahrer ≥ 80 % der Teamrennen außerhalb der Lücke (`--stammMin=0.8`). Sekunden.
`node tests/vertreter-real.js [--liste] [--von=1982 --bis=1982]`: je Dekade Vertretungen nach Grund (Tod / Rückkehr / keine
Rückkehr), mit `--liste` jeder Fall mit Vertreter. `node tools/build-vertretungen.js` erzeugt `data/vertretungen.js` neu
(nach F1DB-Update laufen lassen). Messfalle: „Rückkehr“ enthält geplante Rotationen, „keine Rückkehr“ Entlassungen und
verletzungsbedingte Karriereenden gemischt.

### `verletzungen-real.js` — Dauer realer Ausfälle (11.12.2026)
`node tests/verletzungen-real.js`: je Fall aus `tests/verletzungen-faelle.json` (Nutzer-Sheet) Team, längste Lücke in Teamrennen,
Rückkehr (auch Folgejahr) oder „nie (Team)“. Grundlage `VERLETZUNGEN_PLAN.md`.

### `aufstieg-schub-real.js` — wurden überzeugende Teilzeitfahrer real schneller? (13.12.2026)
`node tests/aufstieg-schub-real.js [--liste] [--von=…] [--bis=…]` (Sekunden). PACE_RATINGS Folgejahr minus Erfolgsjahr für
Teilzeitfahrer (überzeugt wie im Spiel / Platz ≤ 6 / ohne), roh und alters-bereinigt gegen Stammfahrer gleichen Alters.
Messfalle: Elo-Werte von Teilzeitfahrern beruhen auf wenigen Rennen — der Folgejahreswert misst auch das Nachziehen der
Bewertung, nicht nur echtes Lernen.

### `strecken-unfaelle-real.js` / `strecken-unfaelle-sim.js` — Unfall-Faktor je Strecke (13.12.2026)
`node tests/strecken-unfaelle-real.js [--min=8] [--alle] [--js]` (Sekunden): Unfälle je Starter in trockenen Rennen gegen das
Saisonmittel, Stabilität gerade/ungerade Jahre, Typ-Mittel; `--js` erzeugt `STRECKEN_UNFALL` für index.html.
`node tests/strecken-unfaelle-sim.js [starts] [saisons] [laeufe] [--ohne] [--out=datei]` (≈ 5 min, 60 Saisons): Faktor je
Strecke im Spiel gegen die Tabelle, Korrelation, Unfälle je Saison. Messfalle: `const` aus index.html liegt nicht am
sim-core-Kontext — Tabelle per Regex aus der Datei lesen.

### `strecken-tote-wiki.js` / `strecken-tote-mm.js` — Todesfälle je Strecke (14.12.2026)
`node tests/strecken-tote-wiki.js <liste.wiki> [--json=datei] [--liste]`: Rohtext der Wikipedia-Liste „List of driver deaths
in motorsport“ (`index.php?title=…&action=raw`) → Todesfälle je F1DB-Strecke. `node tests/strecken-tote-mm.js <ordner>
[--wiki=wiki.json] [--json=datei]`: gespeicherte Motorsport-Memorial-Abfrageseiten (`query.php?db=ct&q=circuit_a&n=<ids>`,
eine Datei je F1DB-Strecke) → Fahrer/alle Rollen je Strecke, Vergleich mit Wikipedia. Rohdaten nicht im Repo (Scratchpad),
höflich abrufen (Pause zwischen Seiten). Messfallen in BEFUNDE „Todesfälle je Strecke“.

### `strecken-tote-f1.js` — Tödlichkeit je Strecke, F1-WM-Wochenenden (14.12.2026)
`node tests/strecken-tote-f1.js [--a=20] [--alle] [--guete] [--js]` (Sekunden; `--guete` = Log-Likelihood je Schrumpf-Gewicht; Nürburgring und Spa vor 1980 als `-alt` getrennt). Tote aus `data/fatal-accidents.js` je Strecke gegen die
Erwartung aus Jahrzehnt und Zahl der Rennen, geschrumpft zum Streckentyp; Indy 500 getrennt; `--js` erzeugt `STRECKEN_TOD`.

### `strecken-tote-sim.js` — Tod-Faktor je Strecke im Spiel (14.12.2026)
`node tests/strecken-tote-sim.js [starts] [saisons] [laeufe] [--realismus=300] [--out=datei]` (Standard 60 Saisons ≈ 10 s;
`1950,1960,1970,1980,1990 6 40` = 1200 Saisons ≈ 4 min). Erwartete Tote je Strecke mit und ohne Faktor, gepaart auf denselben
Unfällen, Korrelation mit `STRECKEN_TOD`, Tote je Saison und Jahrzehnt; dazu gewürfelte Tote nach Streckengruppe, Rennen und
Training/Quali getrennt. Messfalle: unter ~1000 Saisons ist die Würfel-Gegenprobe nur Rauschen.

### `wochenend-ersatz-real.js` — Ersatz am selben Wochenende (13.12.2026)
`node tests/wochenend-ersatz-real.js [--liste] [--von=…] [--bis=…]` (Sekunden). Gesundheitliche DNS, DNS nach Trainingsunfall,
Starter ohne Quali-Eintrag, Wechsel nach dem Training (Stammfahrer im FT1–FT3, nicht im Qualifying) je Dekade. Grundlage
`WOCHEND_ERSATZ`. Messfallen: Trainingsdaten erst ab 1986; nur FT1 übersieht Wechsel nach FT2 (Mexiko 2026); ohne
Stammfahrer-Filter zählen Freitags- und Rookie-Fahrer.

### `teilzeit-aufstieg.js` — Teilzeitfahrer im Folgejahr (11.12.2026)
`node tests/teilzeit-aufstieg.js --real` (F1DB je Dekade; `--von=1979` Fenster passend zum Sim-Lauf, 8 Saisons = 7 Übergänge, mit 95-%-Spanne — gegen die Dekade zu vergleichen ist eine Messfalle) und `node tests/teilzeit-aufstieg.js 1960 8 3` (Sim, ≈ 3 min):
Teilzeitfahrer mit/ohne Punkte → Folgejahr Stamm / Teilzeit / weg. Messfalle: real ab 1980 nur 13–14 Fälle mit Punkten je Dekade.

## WM-Rangfolge-Wächter — `wm-gleichstand.js` (17.12.2026)

`node tests/wm-gleichstand.js [1955,1975,1989,2012]` (Browser): gestellte Gleichstände je Stufe (mit Punkten und punktelos, jeweils mit umgedrehter Tabellenreihenfolge), Archiv mit und ohne `rang`, dann je Jahr eine Saison mit erzwungenem Titel-Gleichstand: WM-Stand, Matrix, Übersicht, Saisonende-Fenster, Titelmeldung und Archiv müssen denselben Weltmeister nennen, alle Plätze nach dem Archivieren gleich bleiben. Nach jeder Änderung an `wmRangfolge`, `applyRaceResults` oder der Archivierung laufen lassen. Zahlen `BEFUNDE.md` 17.12.2026.

## DSQ-Bewertungs-Wächter — `dsq-bewertung.js` (17.12.2026)

`node tests/dsq-bewertung.js [1975,1995,2015]` (Browser): disqualifiziert je Jahr einen Podiumsfahrer nachträglich. Saison-Score und Platz-Anteil müssen bleiben, das Teamduell offiziell verloren (rW/rL), in der Bewertung gewonnen (`dsqPlus`). Zahlen `BEFUNDE.md` 17.12.2026 (2).

## Heimsog der Teams — `heimsog-sim.js` (17.12.2026)

`node tests/heimsog-sim.js [--laeufe=4] [--datei=andere.html]` (Browser, 1950–79, ~1 Min.): wie oft Konstrukteure mit Teilsaison ihr Heimrennen fahren, gegen F1DB. Nur Startjahr, kein Wächter.

## Schein-DNQ und Boykotte — `schein-dnq.js` (17.12.2026)

`node tests/schein-dnq.js [von=1950] [bis=1995] [Läufe=4] [--datei=andere.html]` (Browser, alles ~3 Min.): DNQ je Rennen gegen F1DB; rot, sobald ein Rennen ohne reales DNQ im Mittel ≥ 1 hat. Zeigt auch Starter und die Boykotte (wer fuhr wie oft): `schein-dnq.js 1982 1982 40`. Zahlen `BEFUNDE.md` 17.12.2026 (5).

## Team-Einstieg — `team-einstieg.js` (17.12.2026)

`node tests/team-einstieg.js [1970,1966] [Läufe=12] [--datei=andere.html]` (Browser, 40 Läufe je Start ~1 Min.): Tyrrell 1970 – ein Wagen ab dem ausgelosten Rennen, starker Fahrer, Eintrag in der Chronik, 1971 noch dort; dazu Auto-Rang und WM-Platz bis 1973. Rot ab mehr als 10 % Ausreißern (Tod, Verletzung). Zahlen `BEFUNDE.md` 17.12.2026 (4).

## Wechsel-Wächter — `wechsel-waechter.js` (17.12.2026)

`node tests/wechsel-waechter.js [1970,1990,2018] [Saisons] [Läufe] [--datei=andere.html]` (Browser): Verlängerte bleiben beim Team (Grenze 1 %), laufende Verträge gebrochen ≤ 8 %, jeder gebrochene Vertrag (anderes Team oder Pool) steht in der Chronik, ab 1980 kein Gast ohne Anlass und niemand setzt für einen Gast aus, Leihfahrer kehren zurück, Wechsel von unterwegs stehen im Archiv. Setzt `LEIHE_CHANCE` auf 1 – die Zahl der Leihen ist deshalb **keine** Häufigkeit. Für den Vergleich mit einem alten Stand `git show <commit>:index.html > _alt.html` ins Projekt legen (danach löschen). Zahlen `BEFUNDE.md` 17.12.2026 (3).

## Fahrer beim Nachbarrennen — `fahrer-nachbarrennen.js` / `-sim.js` (17.12.2026)

`node tests/fahrer-nachbarrennen.js [--liste]` (nur F1DB, Sekunden) und `node tests/fahrer-nachbarrennen-sim.js` (Browser, Startjahr + drei Folgesaisons): Antrittsquote von Teilzeitfahrern daheim, beim Nachbarn und sonst. Kein Wächter; Spielwerte aus mindestens zwei Läufen zusammenzählen.

## Heimat der Privatiers — `privatier-heimat.js` / `-sim.js` (17.12.2026)

`node tests/privatier-heimat.js` (nur F1DB, Sekunden): Antritt im Land des Rennstalls, des Fahrers, der Marke und sonst. `node tests/privatier-heimat-sim.js [--laeufe=3] [--datei=…]` (Browser, wenige Minuten): dasselbe im Spiel nach Fahrerland; Vergleichswerte sind die Stufen 5 bis 7 des F1DB-Skripts (Privatiers, alle Teilzeitfahrer, erstes Rennen daheim). Beide mit `--bis` und `--schritt`. Kein Wächter. Achtung: `results[].dnq`/`.dnpq` enthalten ID-Strings.

## Rekorde und All-Time-Tabellen — `rekorde-filter.js` (17.12.2026)

`node tests/rekorde-filter.js [startjahr=1984] [saisons=3]` oder `--stand <export.json>`, dazu `--bilder <ordner>` (Browser): „Nur aktive“ lässt nur den laufenden Kader durch, laufende Serien gegen eine getrennte Zählung aus den Rohdaten,
Serien je Dekade mit voller Länge (auch über die Dekadengrenze), positive + negative Karten = alle, umgedrehte Reihenfolge, Summe der Konstrukteurstitel = Weltmeister-Liste, keine doppelten oder neuen leeren Team-Einträge.

## Weltmeister-Tab — `weltmeister-tab.js` (17.12.2026)

`node tests/weltmeister-tab.js [startjahr=2025] [saisons=2]` oder `--stand <export.json>`, dazu `--bilder <ordner>`, `--json <datei>` (Browser): Platz 1 je Saison = Weltmeister-Liste, Titelsummen der Ranglisten = Zahl der Saisons,
Konstrukteurstitel = `_teamTitel()`, keine Roh-IDs in den Tabellen, Lücken bei Nation, Team und Alter. `--json` schreibt die Plätze 1–3 je Saison für einen Abgleich mit fremden Listen.

## Reale Ausfälle — `ausfaelle-real.js` (20.12.2026)

`node tests/ausfaelle-real.js [--bild=Ordner]` (Browser, etwa 15 s): jeder Fall aus `data/ausfaelle-real.js` steht in Ereignis-Karte und Meldeliste seiner Saison, Vertreter tragen V, sechs Steckbriefe als Stichprobe.
Dazu fünf Startjahre mit laufendem Ausfall: kein Einsatz vor der realen Rückkehr. Daten neu bauen und gegenlesen: `node tools/build-ausfaelle-real.js --liste`.

## Off-Season-Meldeliste, Entlassene, Potenzial — `saison-anzeigen.js` (20.12.2026)

`node tests/saison-anzeigen.js <Spielstand.json>` oder `<Startjahr>`: Off-Season-Fenster in jedem Zustand (nach dem letzten Rennen, vor Rennen 1, laufend, Archiv), Archiv-Meldelisten gegen die Rennmeldungen, Potenzial-Spalte ohne Leerstelle, Ersetzter in Team-Historie und Rennergebnissen. Mit Spielstand läuft der Import über Hineinziehen.

## Bewertung und Team-Steckbrief in Archivjahren — `bewertung-archiv.js` (20.12.2026)

`node tests/bewertung-archiv.js <Spielstand.json>` oder `<Startjahr> [Saisons]`: Meldeliste zeigt die Bewertung des jeweiligen Jahres, Team-Steckbrief dessen Fahrer und Punkte. Mit Startjahr zusätzlich Sofort-Zuweisungen: der Ersetzte ist frei, nicht doppelt und ohne leere Matrixzeile. Nennt auch, wie genau die Nachrechnung fehlender Werte trifft.

## Entlassene im Reserve-Pool — `pool-entlassene.js` (20.12.2026)

`node tests/pool-entlassene.js [Startjahr ...]`: In der Saison Entlassene stehen sofort in der Pool-Liste, lassen sich zuweisen, einplanen und entfernen, und jeder ist nach dem Saisonwechsel genau einmal da. In geraden Jahren holt vorher ein anderes Team den Eingeplanten.

## Teilsaisons als Block — `teilsaison-block.js` (20.12.2026)

`SIMCORE_FROM_INDEX=1 node tests/teilsaison-block.js [Jahre] [Läufe]`: Teams mit realer Teilsaison fahren ab 1980 nur innerhalb der realen Spanne, nach einem Ausstieg hängt kein Fahrer mehr am Team.

## Fahrer-IDs — `fahrer-ids.js` (21.12.2026)

`SIMCORE_FROM_INDEX=1 node tests/fahrer-ids.js [Startjahr=1964] [Saisons=6]` (~1 Min.): Stresstest `eindeutigeFahrerId` (5.000 IDs je Art, auch mit gleichem Kürzel wie bei Namensvettern, Vergleich mit der alten Formel), `generateDriver` 3.000-mal, Saisonkette — keine ID doppelt, keine ID mit zwei Namen. Ohne `SIMCORE_FROM_INDEX=1` fehlt die Funktion im Monolithen bis v0.9.21.119.

## Team-Steckbrief — `team-steckbrief.js` (21.12.2026)

`node tests/team-steckbrief.js <Spielstand.json> <Team> [Team …]` (Browser, ~40 s), `BILD=Datei.png` für ein Bild des ersten Teams: öffnet die Steckbriefe, gibt Titel („Ehemaliges Team“, „steigt nach JJJJ aus“), Textlänge und bei kurzen Steckbriefen den Text aus, zählt pageerror. Prüffall: Spielstand nach dem letzten Rennen, ausgestiegenes Team (March 1978).

## Konstrukteurs-Matrix — `konstrukteurs-matrix.js` (21.12.2026)

`node tests/konstrukteurs-matrix.js <Startjahr|Spielstand.json> [Jahr …] [--bild=Datei.png]` (Browser, ~1 Min. je Spielstand): Konstrukteurs-Ansicht im Saisonverlauf gegen die Fahrer-Matrix — jede Zelle ein echtes Ergebnis derselben Spalte, bester Platz je Rennen gleich, Punkte = Konstrukteurswertung, Hinweis oben. Zellen von Fahrern, die die Fahrer-Matrix ausblendet (nur DNS/DNQ in der Saison), zählt er getrennt, nicht als Fehler.

## Saisonverlauf-Matrix — `saisonverlauf-matrix.js` (20.12.2026)

`node tests/saisonverlauf-matrix.js <Startjahr|Spielstand.json> [Jahr …] [--bild=Ordner]` (Browser, unter 1 Min.): je Fahrer mit mehreren Teams ergeben die Teamzeilen genau die Sammelzeile, Umschalten hin und zurück, Rundennummern lückenlos (mit Indy 500), mitwandernder Kopf spaltengleich. Ohne Jahr alle Archivsaisons, das laufende Jahr eigens angeben. `--bild` speichert Desktop und 390 px.

## Off-Season-Fenster gegen das Feld — `offseason-abgleich.js` (20.12.2026)

`node tests/offseason-abgleich.js <Jahr|Spielstand.json> [Saisons=6] [--voll]` (Browser, ~1 Min.): liest Saisonende und Saisonstart, startet die Saison und meldet, wer in einem Fenster fehlt oder falsch steht. „erst beim Start“ können die Fenster nicht kennen. „kommt · Markt“ ist meist Fehlalarm: der Fahrer fehlte nur im letzten Rennen. Ernst nehmen: „wechselt · Markt“ und „geht · Markt“. `--voll` schreibt die Fenstertexte nach `tests/output/`.

## Grund „Besserer am Markt“ und Grid in den Fenstern — `marktgrund.js` (02.01.2027)

`node tests/marktgrund.js [Startjahr=2000] [Saisons=10]` (Browser, ~1 Min.): zählt, wie oft der genannte Kandidat wirklich verpflichtet wurde, und prüft die Überschriften und in Saisonstart- und Off-Season-Fenster das Grid gegen den Kader nach dem Markt (im Saisonende-Fenster darf keins stehen). Den Bestätigungsdialog gibt es seit dem 02.01.2027 nicht mehr.

## Direkter Vergleich — `vergleich.js` (02.01.2027)

`node tests/vergleich.js [Startjahr=1990] [Saisons=3] [--bild]` (Browser, unter 1 Min.): Statistik › Vergleich. Duelle als Teamkollegen gegen `teamkollegenDuelle`, alle gemeinsamen Rennen (Fahrer und bestes Auto je Team) gegen eine eigene Zählung, WM-Plätze gegen `wmRangfolge`, Spiegelprobe A–B / B–A, Bedienung samt Steckbrief-Knopf, Zurück und 390 px.

## Verlängerung gegen Cockpit — `verlaengerung-widerspruch.js` (19.12.2026)

`SIMCORE_FROM_INDEX=1 node tests/verlaengerung-widerspruch.js [1984] [20]` (unter 1 Min.): „widerspruch“ (verlängert, aber anderes oder kein Team) und „gleichRaus“ (im selben Winter geholt und verdrängt) müssen 0 sein, „realesTeam“ = „realMoeglich“. Seltene Fälle: mehrere Läufe parallel, ab 1950 (gestrichene Cockpits), 1984 (Rückkehr nach Pause), 2026 (Sonderdebüts).

## Abgänge erfundener Fahrer — `generierte-abgaenge.js` (19.12.2026)

`SIMCORE_FROM_INDEX=1 node tests/generierte-abgaenge.js [2025] [10] [1]` (~1 Min. bei 16 Saisons): wohin Fahrer gehen, die das Feld verlassen (Pool, Karriereende mit Grund, tot, spurlos), wie viele zurückkommen und wann der Pool sie verliert, erfunden gegen echt. „spurlos“ darf nur Fahrer über der Altersgrenze des Pools zeigen. Dazu die Rückkehrquote aus anderen Serien; „gegen ihren Willen“ muss 0 sein. Mehrere Läufe parallel starten. Rückkehrwahrscheinlichkeit nach Alter, Pace und Jahr: `andere-serie-rueckkehr.js` (Läufe parallel, dann `--summe`). Realer Maßstab: `node tests/rueckkehr-normal-real.js` (F1DB, Sekunden).

## Fahrer erstellen — `fahrer-erstellen.js` (19.12.2026)

`node tests/fahrer-erstellen.js [--jahr 1984] [--bilder <ordner>]` (Browser, ~15 s): jede Nation mit Landesnamen und Namens-Sets, jedes Set beschriftet (`NAMENS_SETS` gegen `data/names.js`) und nur mit eigenen Nachnamen, Nationensuche, beide Nationen-Würfel, Werte-Würfel gegen Generator und Fahrerfeld der Ära (3 000 Würfe), Grenzen 0–100 und 18–45 (bis 1965: 55), Erstellen, Pool-Aufräumen mit Höchstalter, Pace 0 gegen 100 im Rennen, 390 px. Nach jedem Neubau von `data/names.js` laufen lassen: ein neues oder entfallenes Set braucht eine Beschriftung.

## Rennmodus-Voreinstellung — `rennmodus.js` (18.12.2026)

`node tests/rennmodus.js [--stand <export.json>] [--bilder <ordner>]` (Browser): Wegklicken des Tickers lässt keinen Rest im Stand, Auswahlfenster, Ein-Klick-Start, Doppelklick-Sperre, Merken-Häkchen, Überspringen im Ticker = geplantes Ergebnis ohne zweite Pole, ZIELFLAGGE rechnet ein exportiertes Rennen nicht neu, Einstellung überlebt das Neuladen.

## Nekrolog — `nekrolog.js` (17.12.2026)

`node tests/nekrolog.js [startjahr=1982] [saisons=0]` oder `--stand <export.json>`, dazu `--bilder <ordner>` (Browser, Screenshots oben, an der Trennlinie und bei 390 px).
Geprüft wird:
- Die Zahl der realen Fälle vor dem Spielstart entspricht dem Soll aus `REAL_FATAL_ACCIDENTS`, und kein realer Fall liegt ab dem Spielstart.
- Alle vier Filter zeichnen ohne „undefined“, „NaN“ oder „null“, und es gibt keinen pageerror.
- Seit 18.12.2026: Todesorte außerhalb der WM passen zu Jahr und Fahrertyp (500 Würfe je Fall), der Zeitpunkt steht da und enthält keine Jahreszahl, und der Nachruf mit einem einzigen Start hat das Verb in der Einzahl. Filterreihe F1/Indy: Die Summe aller sechs Kombinationen ergibt die Gesamtzahl, und jede Knopfzahl stimmt mit der Trefferzahl überein. Ausgegeben werden die Namen je Szene.

Ausgegeben werden die simulierten Todesfälle mit Filterart sowie die spätesten realen Fälle samt Nachruf.

## Namenskarte — `tools/build-namenskarte.js` (20.12.2026)
Baut `namenskarte.html`: Weltkarte und Liste der Namenspakete je Nation und Jahrzehnt, mit Ziehwahrscheinlichkeiten, Suche und Beispielnamen. Die Liste „Stärke der Pakete“ zeigt je Paket und Ära wirksame Namen und erwartete Doppelte, einmal bei gleich vielen Fahrern je Paket, einmal nach echter Häufigkeit (Nachwuchs oder F1).
`--status` sagt, ob sich Namensdaten, Ziehlogik oder Vorlage seit der letzten Drive-Kopie geändert haben; nach dem Hochladen `--fertig <Datei-ID>`.
Messfalle: Die Anzahl Vornamen zählt jeden ziehbaren Namen, auch mit winzigem Gewicht; für Vielfalt zählen die Prozentwerte.

## Rekorde im Steckbrief — `rekorde-steckbrief.js` (21.12.2026)
Browser. `node tests/rekorde-steckbrief.js <Spielstand.json> [all|sim|real] [--bild=Datei.png]`. Rechnet den Rekord-Scan, nimmt Platz 1 und Platz 4 ausgewählter Listen (Poles, Siegesserie, Siegquote, Hattricks, jüngster Sieger, Team-Siege, Team-Siegquote, Doppelsiege), öffnet deren Steckbrief, klickt „🏅 Rekorde" und vergleicht jede Zeile (Liste, Rang, „von N") mit einem unabhängig gerechneten Rang; prüft das Kennzeichen laufender Serien (nur Serien-Listen, gegen run/runFrom des Scans), die Ära-Ansicht und den Sprung zu Statistik › Rekorde. Laufzeit je Spielstand ~1–2 min (der Scan dominiert). Zwei Spielstände parallel starten.

## Dev-Modus im Fahrer-Steckbrief — `dev-modus.js` (22.12.2026)
Browser. `node tests/dev-modus.js <Spielstand.json> [--bild=Datei.png]`. Erster aktiver Fahrer mit Bewertung: setzt über die Dev-Karte Bewertung, Ansehen und Vertrag, prüft `evaluateDriverPerformance`, `saisonBewertung`, Saisonende-Score, die Vermerke „🛠 Dev“, Zurücksetzen und das Abweisen ungültiger Eingaben. ~30 s. `--bild` fotografiert die Karte.

## Dev-Modus im Team-Steckbrief — `dev-modus-team.js` (31.12.2026)
Browser. `node tests/dev-modus-team.js <Spielstand.json> [--bild=Datei.png]`. Setzt Auto-Speed, Zuverlässigkeit und Strategie über die Karte, prüft Vermerke, Abweisen, Zurücksetzen und die Wirkung auf den Startplatz. ~20 s.

## Wer springt ein? — `ersatz-status.js` (31.12.2026)

`SIMCORE_FROM_INDEX=1 node tests/ersatz-status.js [Startjahre] [Sims=4] [Saisons=10] [--faelle] [--verletzte] [--jung] [--real]` (5 Starts × 10 Sims ≈ 1 min, 10 Prozesse zugleich): Ersatz mitten in der Saison nach Status vorher (Cockpit anderswo, Tausch, ohne Cockpit, Vorjahr, früher, Neuling), Stärke des Fahrers und Drittel des Teams, Spiel · F1DB mit derselben Funktion. Dazu nur Spiel: Anlass und Quelle jedes `acquireSeatDriver`-Aufrufs. `--real` nur F1DB, `--faelle` listet Einzelfälle. Seit 31.12.2026 auch Alter und Erfahrung des Ersatzes je Zeitraum und Team-Drittel sowie „verletzt und ersetzt“ (Folgejahr von Verletztem und Vertreter, Karriereende getrennt, Grundlage `verletzungen-faelle.json`); `--verletzte` listet diese realen Fälle, `--jung` Alter und Testfahrer-Status je realem Ersatz. `--not` listet Neulinge, die im Spiel bei Spitzenteams einsprangen. Für Star-Fälle mindestens 10 Sims je Start.

`SIMCORE_FROM_INDEX=1 node tests/notersatz-folge.js [Startjahre] [Sims=20] [Saisons=10] [--quote=1] [--liste]` (6 Starts × 20 Sims ≈ 1¼ min, 10 Prozesse zugleich): wohin Neulinge nach dem Debüt kommen (Notersatz beim Spitzenteam, Ersatz anderswo, Saisonstart), dazu Leistung, Vertrag und Weg. `--quote=1` hebt die Neulingsquote nur für die Messung an, sonst sind es zu wenige Fälle. ⚠ Unter etwa 200 Notersatz-Fällen schwanken die Anteile um mehrere Punkte.

`SIMCORE_FROM_INDEX=1 node tests/verletzte-rueckkehr.js [Startjahre] [Sims=8] [Saisons=8] [--liste]` (8 Starts × 12 Sims ≈ 1 min, 10 Prozesse zugleich): ob Genesene in ihr Cockpit zurückkehren, nach Dauer und Zeitraum, gegen real (`verletzungen-faelle.json`) und gegen unverletzte Stammfahrer.

`node tests/testfahrer-real.js [--liste]` (Sekunden, nur F1DB): was aus Testfahrern nach ihrer Testzeit wurde (selbes Team, anderes, keins) und wie viele neue Stammfahrer vorher dort testeten.

## Karriere aus einem Spielstand — `karriere-dump.js`, `superstar.js` (31.12.2026)
`node tests/karriere-dump.js <Spielstand.json> <Namensteil>` (Sekunden): je Saison WM-Rang, Team und Ergebnis jedes Rennens mit Lücken, dazu Wechsel mit Grund.
`node tests/superstar.js <Spielstand.json> <Namensteil> [Saisons=15] [Läufe=3]` (90 Saisons ≈ 1–2 min): simuliert den Stand weiter und hält den Fahrer perfekt. Zählt gefahrene Rennen, Abwerbungen für kurz Ausgefallene und Fahrer, die danach ohne Cockpit sind. Mindestens 6 Läufe, darunter streut es stark.

`SIMCORE_FROM_INDEX=1 node tests/pole-sieg.js [Start=2000] [Saisons=26] [Sims=4]` (≈ 1 min): Poles gegen Siege, Spiel · F1DB je Jahrzehnt: Pole → Sieg, Quali-Platz des Siegers, Seriensieger, verschiedene Polesetter, Außenseiter-Poles. Varianten per `SIMCORE_PATCH`, mindestens zwei Läufe. `superstar.js` zählt jetzt auch Poles.
`node tests/historie-poles.js <Spielstand.json> <Namensteil> [Bildordner]` (Browser, ≈ 30 s): Poles-Spalte in Fahrer- und Team-Historie gegen die archivierten Qualis, Breite bei 1300 und 390 px.
`node tests/bewertung-decke.js [Teams=11] [Rennen=22]` (Sekunden): höchste erreichbare Bewertung und Ansehen-Rohwert je Auto-Rang für einen Fahrer, der alles gewinnt. Nach jeder Änderung an `leistungRelativZumAuto` oder `skalierteBeurteilung` laufen lassen (BEFUNDE 31.12.2026 (3)).

## Messwerkzeuge aus dem Scratchpad übernommen (28.12.2026)
Skripte, auf die sich `BEFUNDE.md` beruft, gehören nach `tests/` und nicht ins Scratchpad. Von dort gingen acht verloren und wurden neu geschrieben (`dominator-langlauf.js`, `pool-top-pfad.js`, `starke-abgaenge.js`, `pool-filter-check.js`, `pool-dubletten.js`, `reale-pause.js`, `pool-alters-entfernung.js`, `pool-zusammensetzung.js`). Nicht neu geschrieben: `notnagel.js` (Mechanik seit v0.9.21.68 entfallen, Erzeugung bewacht `notnagel-waechter.js`), `streu2–4.js` (→ `mc-entries-dnq.js --saisons=N --strecken`), `alter-real.js` (→ `markt-real.js --alter`).
Alle: `SIMCORE_FROM_INDEX=1 node tests/<name>.js …`. Ohne `SIMCORE_FROM_INDEX` messen sie den letzten Monolithen (Stand „vorher“). Varianten per `SIMCORE_PATCH="alt~>neu@@alt2~>neu2"`.
Laufzeit: 3 Läufe × 50 Saisons ≈ 3–6 Minuten.

| Werkzeug | Misst | Aufruf (Vorgabe) | Befund |
|---|---|---|---|
| `nach-ende-feld.js` | Stammfahrer je Saison nach Herkunft (reales Jahr, nach dem Ende von `PACE_RATINGS`, Lücke, vor Debüt, generiert). Bei Fahrern nach dem Ende: Jahre über das Ende und Weg zum Platz. Reale Stammfahrer des Jahres ohne Platz und wo sie stecken, Pool-Pace und Pool-Sperren | `3 1975 50 1980` | 28.12. (10) |
| `winter-vergabe.js` | Winter-Phase 3 von `processTeamChanges`: Kandidaten-Topf je Verpflichtung (Logger per Patch), Lose-Anteil und Wahl nach Herkunft, Score, `erfahrungsGewicht`, je Team-Drittel und Dekade | `3 1975 50 1980` | 28.12. (12) |
| `abgang-pace.js` | „weg“ (kein Start im Folgejahr) je Pace-Band × Team-Drittel, Spiel gegen F1DB | `3 1975 50 1985` | 28.12. (8)/(9) |
| `verlaengerung-langsame.js` | Was langsame Fahrer bei starken/mittleren Teams hält: Vertrag, Verlängerung, Bewertung wie in der Verlängerung nachgerechnet, freier Besserer da | `3 1975 50 1985` | 28.12. (8)/(9) |
| `spaet-debuetanten.js` | Kopie der Rookie-Matrix mit Pace je Start: Spät-Debütanten, Ø Pace je Dekade, Zusammensetzung des Feldes | `[Sims] [Start] [Saisons]` | 28.12. (7) |
| `auto-bremse.js` | Wo entsteht der Vorsprung starker Fahrer in schwachen Autos (rel. Start, rel. Ziel, Ziel-Steigung)? | `6 1978 48` | 28.12. (A/B) |
| `duell-spreizung.js` | Teamkollegen-Duell je Dekade: Startplatz-Steigung, Verteilung \|ΔPace\|, Steigung je Abstands-Klasse, Spiel umgewichtet auf die reale Verteilung (gleich real → Daten, sonst Mechanik). 1 Lauf ≈ 11 s | `8 1978 48` | 30.12. (3) |
| `podien-herkunft.js` | Woher die Podien der hinteren Mitte kommen | `6 1978 48` | 28.12. (2) |
| `team-leiter.js` | Teams je Saison nach realem Ø rel. Start sortiert; Spiel gegen real je Rang, Spearman nach Jahren seit Start | `4 1978 48` | 28.12. (3) |
| `vorquali-gewicht.js` | Vor-Qualifikation: Spearman Pace ↔ Platz, Teamkollegen-Duell im Pool, gegen `F1DB_PREQUALIFYING` (Logger eingebaut) | `4 1985 8` | 28.12. (5) |
| `carspeed-drift.js` | carSpeed-Leiter zum Saisonstart: langer Lauf gegen frischen Start im selben Jahr | `3 1978 2025` | 28.12. (6) |
| `rookie-mitte-saison.js` | Rookie-Debüts mitten in der Saison nach Team-Rang: Aufrufer von `acquireSeatDriver`, Grund, Rookie-Slot | `4 1998 28` | 26.12. (4) |
| `rueckkehr-phase3.js` | Warum Rückkehrer (F1-Starts, Vorsaison ohne Start) in Phase 3 selten zum Zug kommen. ⚠ Nicht dasselbe wie `rueckkehr.js` | `3 1998 28` | 26.12. (4) |
| `wechsel-nach-rang.js` | Fahrerwechsel nach Team-Rang (Vorjahr): Neuzugänge zum Saisonstart und mitten in der Saison, Abgänge und wohin, gegen F1DB | `4 1998 28` | 26.12. (4), 27.12. (2) |
| `dominator-langlauf.js` | Dominator (meiste Siege je Saison): Starts, DNF, im Ziel Sieg / P2–3 / P4+, Spiel als langer Lauf gegen F1DB. Je Saison frisch: Zeile „Dominator“ in `vakuum-batch.js` | `3 1950 1998` | 18.10. Nachtrag |
| `starke-abgaenge.js` | Abgänge starker Stammfahrer (Pace ≥ Median, ≥ halbe Saison) je Saison und spätere Rückkehr, Spiel gegen F1DB, gleiche Definition (für `spielaus.js`) | `1972,1983,1995 3 8` | 06.12. |
| `pool-filter-check.js` | Ex-Stammfahrer mit Pace ≥ 72 im Pool am Saisonende: durch die Phase-3-Filter, im Los, an der Altersgrenze. Nachgebaut, ohne Indy-/Landsmann-Filter (für `rueckgate.js`) | `1972,1983,1995 3 8` | 06.12. |
| `pool-dubletten.js` | Wächter: Fahrer zugleich teamlos in `drivers` und im `reservePool` (gleiches Objekt oder Kopie), vor jedem Rennen und nach dem Saisonwechsel (für `dupe.js`/`dupe2.js`) | `1972 3 6` | 06.12. |
| `reale-pause.js` | Wächter für die 16 realen Pausenjahre: Starts im Pausenjahr (Soll 0), Team im Rückkehrjahr gegen F1DB. Einzelfälle `fall:jahr,…`. `--spur`: Plan nach Saisonende, Team zum Saisonstart, Team je Rennen und welcher Weg das Team mitten in der Saison ändert (für `fangio.js`/`fangio2.js`) | `3 [fälle] [--spur]` | 07.12., 29.12. |
| `werkswechsel-real.js` | Reale Star-Wechsel mitten in der Saison: Team je Start, ob das Zielteam vorher schon antrat. `--spiel`: Präsenz und Fahrer des Zielteams im Startjahr (Teilzeit-Teams: Auswahl der Rennen gewürfelt, je Lauf anders; Mercedes 1954 auch in Argentinien) | `[fahrer:jahr,…] [--spiel]` | 29.12. (2) |
| `star-wechsel.js` | Starke Stammfahrer (oberstes Fünftel nach Pace) mit Teamwechsel mitten in der Saison, davon abwärts, Gastspiele, Spiel gegen F1DB mit Beispielfällen. Je Spiel-Wechsel der auslösende Weg (Hüllen, innerste zählt; `?` = Wechsel außerhalb der gehüllten Wege). ⚠ Unter 8 Sims nicht belastbar (Ausgangswert 1,5–7 % je Lauf). `ALLE_FAELLE=1` listet jeden Spiel-Fall mit Weg | `1950,1960,1975 8 10` | 29.12. |
| `pool-alters-entfernung.js` | Hülle um `sanitizeReservePool`: wer fliegt aus dem Pool, Alter, echte Fahrer mit Eintrag im Jahr/Folgejahr (Soll 0). Grund der Entfernung nicht unterschieden (für `poolalt.js`) | `2008 12 3` | 11.10. (5) |
| `pool-zusammensetzung.js` | Pool je Saisonstart: echt / Feeder / generiert, Altersgrenze erfüllt, davon Pace ≥ 60, Median-Pace (für `pool.js`) | `2018 16 1` | 10.10. (8) |
| `pool-top-pfad.js` | Pool → Top-Team je Weg: Funktionen umhüllt, Fall bei der innersten auslösenden, bei `acquireSeatDriver` mit Aufrufer. Top = Top-N der Vorsaison nach Punkten | `1958,1972,1983,1995 3 8` | 06.12. |

⚠ Messfallen:
- `pool-top-pfad.js` zeigt anonyme Aufrufer als `evalmachine`.
- Der Top-Satz der ersten Saison kommt aus `carSpeed`, nicht aus Punkten.
- `dominator-langlauf.js` mit 1 Lauf reproduziert die alte reale Zeile (614 Starts, DNF 26 %, 56 / 21 / 23 %, damals 610 / 26 / 56 / 21 / 23).

## Fahrer gegen Auto messen — drei Messfallen (28.12.2026)
- **`vakuum-batch` sieht keinen langen Lauf.** Es simuliert jede Saison frisch. Ob die Team-Reihenfolge über viele Saisons von der realen wegläuft, zeigt nur ein durchgehender Lauf ab einem Startjahr, mit einem Spearman der Team-Reihenfolge Spiel gegen real je Jahre seit Start. Basis 0,50 ab Jahr 11, nach v0.9.21.138 0,83 (`BEFUNDE.md` 28.12.2026 (3)/(4)).
- **Sauberster Maßstab für das Gewicht des Fahrers ist das Teamkollegen-Duell:** Δ rel. Start oder Ziel je Pace-Punkt, beide erfahren, gleiches Rennen. Real liegt es bei etwa 0,010 je Jahrzehnt.
- **`team.histId` ist der Anzeigename** („McLaren“), nicht der F1DB-Slug. Für den Abgleich mit F1DB über `f1db-constructors.name` abbilden.
- Skripte, die `simulateRace(i, false)` aufrufen (z. B. `rookie-matrix.js`), rechnen **ohne Regen**.

## Rookies je Dekade × Team-Stärke — `rookie-matrix.js` (27.12.2026)
`SIMCORE_FROM_INDEX=1 node tests/rookie-matrix.js [Sims=2] [Start=1950] [Saisons=76]` (≈ 13 s je Lauf über 1950–2025): Rookies je Saison je Dekade, dann je Dekade × Team-Stärke (mittlerer rel. Startplatz der **erfahrenen** Fahrer des Teams: vorn ≤ 0,25 · M-vorn ≤ 0,45 · M-hint ≤ 0,65 · hinten · ohne Erfahrenen) Rookie-Anteil an den Starts, Anteil an allen Rookie-Starts, rel. Startplatz Rookie und Erfahrene, Rookie-Saisons mit Podium, Podien je Start Rookie und Erfahrene; dazu Spiel-Rookies nach Herkunft (echtes Debütjahr / später / früher als real / generiert). Spiel gegen F1DB, ohne Indy 500. ⚠ Gruppen nach Wert, nicht nach Rang: das Spiel fasst 1950er/60er Privatiers unter dem Konstrukteurs-Team zusammen (1950er 107 Team-Saisons gegen 299 Meldebewerber real), Ränge und „Rookies je Team-Saison" sind dann nicht vergleichbar. ⚠ Real-Stichprobe je Zelle steht unten; unter ≈ 20 Rookie-Saisons ist eine Zelle Rauschen (Top-Teams ab 1980 real 0–4 je Dekade). ⚠ Simstart-Dekade nicht lesen, wenn Start ≠ 1950 (BEFUNDE 27.12.2026 (6)).

## Kurzeinsätze und Rookie-Durchsatz je Team-Rang — `kurzeinsatz.js` (27.12.2026)
`node tests/kurzeinsatz.js [Sims=4] [Start=1998] [Saisons=28] [K=4]` (≈ 3 s je Saison und Lauf, setzt `SIMCORE_FROM_INDEX` selbst): je Team-Saison nach Vorjahresrang Fahrerzahl, Kurzeinsätze (höchstens K Rennen beim Team, ab Runde 1 oder später), Rookies darunter und ob die Karriere im selben Jahr endet, dazu später Dazugekommene mit mehr als K Rennen; Spiel gegen F1DB. Rookie = erstes Jahr im Spiel bzw. in F1DB; Fahrer, die im letzten Jahr noch fahren, zählen nicht als Karriereende. ⚠ Real hinten nur ≈ 14 Kurzeinsatz-Rookies in 26 Jahren: Unterschiede um 0,05 je Team-Saison sind Rauschen (BEFUNDE 27.12.2026 (4)).

## Sitzverlust in der Saison und Stammfahrer im Winter — `entlassung-saison.js`, `stammfahrer-weg.js` (27.12.2026)

`node tests/entlassung-saison.js [Sims=4] [Start=1998] [Saisons=28]` (≈ 20 s bei 6 Läufen): Stammfahrer (Runde 1) je Rang-Band des Endstands, die in den letzten 3 Rennen nicht mehr im selben Team fahren, Spiel gegen F1DB; im Spiel mit Grund aus dem Log (`logInfo` wird per `SIMCORE_PATCH` mitgeschnitten: Entlassung mitten in der Saison, Abwerbung, Rückkehrer, Verletzung, ohne Log). Sollstand 1999–2025 real 3,1 / 4,6 / 9,4 / 15,1 %.
`node tests/stammfahrer-weg.js [Sims=4] [Start=1998] [Saisons=28]`: dieselben Stammfahrer nach dem Rang der gerade beendeten Saison — fahren sie nächste Saison noch? Wenn nicht: Wintereinträge, Status, Sitz, Alter. ⚠ Nach dem Vorjahresrang gezählt (Scratch `wechsel-rang`) stehen Abgänge zwei Saisons zurück und Zugänge eine — Versatz, nicht Mechanik. Befund BEFUNDE 27.12.2026 (2).

## Abfluss in andere Serien — `abwanderung.js` (27.12.2026)

`node tests/abwanderung.js [Start=1988] [Saisons=40] [Läufe=3]` (≈ 25 s): zählt je Winter die Abwanderungen (`seasonRetirements` Typ `other_series`) je Lauf und Jahrzehnt nach Zielserie, Team-Rang der laufenden Konstrukteurs-WM, echt/generiert, dazu echte Fahrer, die real im Folgejahr noch F1 fuhren (F1DB), Alter, Rückkehr in die F1 nach k Jahren (über den Namen) und den Anteil der Stammfahrer hinten (letzte 35 % der WM) bis 2025, die abwandern. Jahre nach dem Datenende stehen getrennt. ⚠ Abwanderung ersetzt zum Teil Abgänge, die ohnehin kamen: Die Wirkung auf „weg“ misst `markt-abgang.js`, nicht dieses Werkzeug. Befund BEFUNDE 27.12.2026.

## Ersatzfahrer mitten in der Saison: Rookie-Slot gegen Ergebnis — `ersatz-rookie.js` (26.12.2026)

`SIMCORE_FROM_INDEX=1 node tests/ersatz-rookie.js [Sims=4] [Start=1998] [Saisons=28]` (≈ 10 s je Lauf): umhüllt `acquireSeatDriver`, je Ersatz mitten in der Saison Rookie-Slot-Chance (`_seatRookieChance`) gegen tatsächlichen Rookie (`getF1DebutYear` leer oder = Jahr) nach Team-Rang des laufenden Punktestands, dazu der Weg jedes Rookie-Debüts nach Runde 1 (Aufrufer aus dem Stack: `processMidSeasonDismissals` erscheint als `evalmachine…<Array.forEach`, `_wechselAusfuehren`, `_vertreterHolen`, Nachbesetzung nach Abwerbung als `acquireSeatDriver<ctx.acquireSeatDriver`). Sollstand: tatsächlich ≈ Slot (vor v0.9.21.132 Rang 4–5 48 % bei 19 %, danach 15 %). ⚠ 1 Lauf schwankt um ±10 Punkte. Befund BEFUNDE 26.12.2026 (4).

## Rookies nach Team-Rang und Weg ins Top-Team — `rookie-topteam.js` (26.12.2026)
`SIMCORE_FROM_INDEX=1 node tests/rookie-topteam.js [Sims=2] [Start=1998] [Saisons=28]`, 2 Sims ≈ 1 min.
Zählt Rookies (erster Start seit Simstart) nach Team-Rang der Vorsaison (1–3 / 4–5 / 6–7 / 8+ / neu) gegen F1DB und listet
jeden ersten Start im Top-Team mit Weg (Realsitz, Lockerung, Winter, mitten in der Saison) und den letzten Log-Zeilen.
Messfalle: umbenannte Teams fallen aus dem Realsitz-Abgleich. Befund BEFUNDE 26.12.2026 (3).

## Rookie nach Karrierelänge — `rookie-kurzkarriere.js` (26.12.2026)

`SIMCORE_FROM_INDEX=1 node tests/rookie-kurzkarriere.js [Sims=6]` (1950–1979, ≈ 40 s): relativer Startplatz Spiel · real
je Rookie/übrige × realer Werks-/Kundenwagen × PR0-Band und reale Karriere (≤ 5 / 6–20 / > 20 Starts), dazu Ø
`kundenAbschlag` und Anteil Starts mit Abschlag. Trennt „Wagen trifft nicht" von „Pace-Daten zu hoch". Befund BEFUNDE 26.12.2026 (2).
⚠ Zählt alle Spiel-Saisons eines realen Fahrers, auch beim falschen Konstrukteur (anders als `rookie-paarvergleich.js`).
Gegenprobe neuer Pace-Daten: `SIMCORE_PACE=<Datei>` — die Datei muss die Spalten [2]/[3] aus `data/f1db.js` behalten,
sonst misst man Konstanz und carSpeed aus `normalize-elo` mit.

## Kundenwagen-Daten — `build-kundenwagen.js` (26.12.2026)

`node tests/build-kundenwagen.js` erzeugt `data/kundenwagen.js` (`KUNDENWAGEN_REAL`, w/a/o je Jahr, Fahrer, Konstrukteur) aus F1DB und `tools/werksmeldungen.json`. Nach jeder Änderung an der Werkstabelle neu bauen, vorher `node tools/werk-regel.js`. Wirkung messen mit `rookie-paarvergleich.js` (Erfahrene im Kundenwagen, VK). Befund BEFUNDE 26.12.2026.

## Rookie-Ursache: Wagen, Quali-Duell, Kundenwagen — `rookie-paarvergleich.js`, `rookie-quali-duell.js`, `kundenwagen-real.js` (25.12.2026)

- `rookie-paarvergleich.js [Sims] [Start] [Saisons]`: gleicher Fahrer, gleiches Jahr, im Spiel beim realen Konstrukteur; relativer Startplatz und Saison mit Podium, Spiel gegen real, getrennt nach Rookie/übrige und realem Werks-/Kundenwagen. Das Maß, das Fahrer und Wagen trennt (≈ 20 s für 6 × 30).
- `rookie-quali-duell.js [Sims] [Start] [Saisons]`: Quali-Duelle Teamkollegen, Pace-Stärkerer vorn, Schwächerer vorn nach Abstand, Spielwert pace minus `PACE_RATINGS[0]`. ⚠ Spiel-Teams enthalten die Kundenwagen, real zählt der Meldebewerber: nur Raten bei gleichem Abstand vergleichen.
- `kundenwagen-real.js [bis]`: real Anteil Rookie-/übrige Starts im Kundenwagen und Startplatz-Abstand Kunde minus Werk. Werk laut `tools/werksmeldungen.json`.
- `kundenwagen-ursache.js [von] [bis]`: real Siege/Podien Kunde gegen Werk, Siegerliste, Startplatz-Abstand zerlegt in Fahrer (ΔPACE_RATINGS[0]) und Wagen, getrennt nach Chassis aktuell/alt und Motor gleich/anders, Pace-Rang der Kundenfahrer.
- `tools/werk-regel.js` + `tools/werksmeldungen.json`: gemeinsame Werk-Regel der drei Werkzeuge, `istWerk(year, constructorId, entrantId)`. Handgepflegte Tabelle der Werksmeldungen je Konstrukteursjahr (alle 170 mit mehreren Meldern bis 1985, Grenzfälle notiert). ⚠ Meldename beweist nichts (Brabham = BRO/MRD/Martini, Surtees und Shadow mit Sponsornamen je Rennen). `node tools/werk-regel.js` prüft die Tabelle gegen F1DB (fehlende Jahre, unbekannte Kennungen).
Befund BEFUNDE 25.12.2026 (3) und (4).

## Rookie-Podien — `rookie-podien.js` (25.12.2026)

Rookie-Saisons mit Podium je Dekade, Spiel gegen F1DB, dazu Herkunft der Spiel-Rookies, Nicht-Rookies und **Starts und Podien je eigenem Startplatz** (das Maß ohne Team-Einheit). `SIMCORE_FROM_INDEX=1 node tests/rookie-podien.js 10 1950 30` (≈ 25 s), `--liste` listet alle Rookie-Saisons mit Podium.
⚠ Rennkette seit 26.12.2026 mit `applyGuestMoves(i)` vor dem Training wie im Spiel; ohne fehlen Wechsel, Gastspiele und Einsteiger (Tyrrell 1970 fuhr nie). Viele ältere Werkzeuge rufen es nicht auf. ⚠ Nur ab Simstart 1950 vergleichen, sonst sind alle Fahrer des ersten Jahres Rookies. ⚠ Team-Hälften vor 1970 nicht vergleichbar (Meldebewerber gegen Konstrukteur). ⚠ Herkunftsgruppen schwanken zwischen Läufen um bis zu 6 Punkte. Befund BEFUNDE 25.12.2026 (2).

## Karriere-Quote: Abgänge nach WM-Platz und Alter — `karriere-quote.js` (25.12.2026)
- `SIMCORE_FROM_INDEX=1 node tests/karriere-quote.js [Start=1955] [Saisons=12] [Sims=3]` — Stammfahrer (≥ 5 Starts), die im Folgejahr nicht mehr voll fahren, real (F1DB, gleiche Jahre) gegen Spiel, nach WM-Band und Alter; Tod im Folgejahr zählt nicht. Maßstab für ein Karriereende ohne Skript: Häufigkeit statt echter Termin. `OHNE=1` wirkt nur gegen einen Monolithen ≤ v0.9.21.127 (dort gab es das historische Ende noch); Fahrer über den Namen verfolgt (IDs wechseln).
- Gleiches gilt für `karriereende-cockpit.js`: ab v0.9.21.128 misst es das Spiel ohne historisches Ende, `OHNE` ist dann ohne Wirkung.

## Karriereende im Cockpit nach dem echten Ende — `karriereende-cockpit.js` (24.12.2026)
- `SIMCORE_FROM_INDEX=1 node tests/karriereende-cockpit.js [Start=1955] [Saisons=12] [Sims=3]` — reale Fahrer (Tod als echtes Ende heraus), deren echtes Ende im Fenster liegt: Stammfahrer (≥ 5 Starts) 1–3 Jahre danach, getrennt für echtes Ende mit ≥ 35; Alter beim Spiel-Karriereende gegen echt, Jahre über das echte Ende. `OHNE=1` schaltet das historische Karriereende im Cockpit ab (überschreibt `echtesEndeDurchTod` im Sim-Kontext).

## Rückzug auf Raten: Plan gegen Spiel — `rueckzug-plan.js` (24.12.2026)
- `SIMCORE_FROM_INDEX=1 node tests/rueckzug-plan.js [Start=1950] [Saisons=12] [Sims=3]` — je Plan-Jahr eines Rückzüglers (`_teilzeitPlan`): eingeteilt beim Saisonstart, gemeldet (`privateerEntersRace`), gestartet. „Über Plan" (mehr Meldungen als geplant) und ungeplante Starts sollen 0 sein. ⚠ Gestartet < gemeldet ist DNQ/Wagendeckel, kein Fehler des Plans.

## Rückzug auf Raten: Stärke und Spiel — `rueckzug-staerke-real.js`, `rueckzug-spiel.js` (24.12.2026)
- `node tests/rueckzug-staerke-real.js` — F1DB: je Fahrer-Saison mit ≥ 5 Starts, was danach kommt (voll weiter / auf Raten / Ende / 3–4 Starts), nach WM-Platz, Alter und Ära. Reale Tode im Folgejahr zählen nicht als Rückzug.
- `SIMCORE_FROM_INDEX=1 node tests/rueckzug-spiel.js [Start=1950] [Saisons=12] [Sims=3]` — Spiel: reale Rückzügler (`rueckzugJahr`) nach ihrer letzten vollen Saison, Starts je Jahr gegen reale Meldungen, Anteil voller Saisons, ausgelöste Rückzüge. Ohne `SIMCORE_FROM_INDEX` gegen einen alten Monolithen: Erkennung wird aus `index.html` nachgeladen (Gegenprobe alte Mechanik).

## Dünne Jahre, Rückzug auf Raten, stille Abgänge — `duenne-jahre-real.js`, `rueckzug-raten-real.js`, `stilles-verschwinden.js` (23.12.2026)
- `node tests/duenne-jahre-real.js [alle|vor1970|ab1970]` — F1DB: liegt der laut PACE_RATINGS-Jahreswert Stärkere im Quali vor einem Teamkollegen mit voller Saison (gleicher Meldebewerber)? Nach Starts im Jahr und Pause. Ohne gleichen Meldebewerber zählen 1950er-Kundenwagen mit.
- `node tests/rueckzug-raten-real.js` — Fahrer, die nach der letzten Saison mit ≥ 5 Starts nur noch Jahre mit ≤ 2 Starts fahren: Schwellen-Gegenmessung (4–8 / 1–3), Heimrennen-Anteil gegen den Kalender, durch realen Tod/Ausfall erklärte Fälle.
- `SIMCORE_FROM_INDEX=1 node tests/stilles-verschwinden.js [Start=1966] [Saisons=6] [Sims=2]` — Spiel: Abgänge aus dem Kader ohne Eintrag im Saisonarchiv (transfers/retirements/deaths), Pool-Geister (reale Fahrer ≥ 3 Jahre nach ihrem echten Ende im Pool), Comebacks nach ≥ 4 Jahren. Sollwerte nach v0.9.21.125: stille Abgänge ≤ 2 %, Pool-Geister 1966 < 1 je Saison. ⚠ Beim Saisonwechsel werden Fahrer kopiert — über `id` im Archiv prüfen, nicht am Objekt.

## Alters-Rekorde und konstruierte Renntage — `alters-rekorde-renntag.js` (21.12.2026)
Browser. `node tests/alters-rekorde-renntag.js <Spielstand.json> [index.html]`. Rekord-Scan zweimal: normal und mit jedem simulierten Rennen als konstruierter Renntag (wie Zukunftssaisons). Die sechs Alters-Listen müssen gleich sein. Mit zweitem Argument eine alte index.html (A/B). ~1 min.

## Pace-Abbau nach Alter in die Zukunft — `alter-abbau-dauerlauf.js` (21.12.2026)
sim-core. `SIMCORE_FROM_INDEX=1 node tests/alter-abbau-dauerlauf.js [Start=2025] [Saisons=60] [MessAb=Start+15]`. Pace-Δ zum Folgejahr je Altersband (alle / Spitze), Weltmeister-Alter, Karrierelänge, Alter der Spitzenfahrer in der letzten Saison — mit den realen Werten in der Ausgabe. 120 Saisons ≈ 26 s; 4 Läufe parallel, Spanne berichten (ein Lauf streut bei 35+ um 1–3 Punkte). Ohne `SIMCORE_FROM_INDEX` = letzter Monolith (A/B). Varianten ohne Code-Eingriff über `SIMCORE_PATCH`.

## Wechsel während der Saison — `saisonwechsel.js` (02.01.2027)

`node tests/saisonwechsel.js [Startjahr=1985] [Saisons=5] [--bild] [--tote]` (Browser, ~1 Min.): Teamwechsel und Neue laut Ergebnissen gegen `saisonWechselListe`. Soll: `spaet`, `doppelt`, `archivAnders` 0, `fehlt` und `ohneGrund` 0. `--tote` erzwingt viele Todesfälle (Ersatz am selben Wochenende). Prüft auch das Abzeichen am Fahrer: sofort nach dem Rennen da, kurz, klappt auf. `ohneStart` ist nur eine Zahl. Danach Anzeige in Archiv-Übersicht, Off-Season-Fenster, echter Saison, laufender Saison (+1 Saison) und Saisonende-Fenster.

## Verlängert und trotzdem weg — `verlaengert-weg.js` (02.01.2027)

`node tests/verlaengert-weg.js [Startjahr=1970] [Saisons je Sim=6] [Sekunden=50] [--datei=andere.html]` (Browser): wer im Winter verlängert hat und zum Saisonstart nicht mehr dort ist, mit dem Schritt, der ihn entfernte; dazu Meldungen, DNQ und Melder ohne reale Meldung je Rennen als Startfeld-Kontrolle. Stand: 1955 0,3 %, 1970 0,2 %, 1985 0. Ergänzt `wechsel-waechter.js`, der bei Verlängerungen nur „fährt woanders“ zählt.
