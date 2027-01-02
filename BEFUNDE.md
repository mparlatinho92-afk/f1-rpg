# BEFUNDE – Hauptprojekt (F1 RPG)

**Warum etwas so ist, und was schon vergeblich versucht wurde.** Gemessene Zahlen,
Messfallen, Negativergebnisse und Architektur-Historie. Pendant zu
`zielflagge/BEFUNDE.md`, nur für das Hauptspiel.

⚠ **Diese Datei wird NICHT automatisch geladen.** Sie ist Nachschlagewerk, kein
Kontext: gelesen wird sie **vor** Arbeit am jeweiligen Thema, nicht bei jeder Sitzung.
Genau dafür gibt es sie — `CLAUDE.md` läuft in jeder Sitzung mit und muss deshalb knapp
bleiben, hier darf es ausführlich sein.

**Warum auch Negativergebnisse und Historie:** „X wurde versucht und bringt nichts"
spart beim nächsten Mal einen ganzen Anlauf — ohne Zahlen probiert es irgendwann wieder
jemand. Und wer weiß, warum eine Konstruktion entstanden ist, baut sie nicht
versehentlich zurück.

## Inhalt

| Thema | Nachschlagen vor Arbeit an … |
|---|---|
| **Lesbarkeit: Schriftkontrast in allen Themes (12.10.2026)** | jede neue Schriftfarbe, Theme-Variablen, Teamfarben als Text, `tests/kontrast-audit.js` |
| **Pace vor dem echten Debüt gedämpft (08.10.2026)** | Pool-Gruppe C, Junioren, Marktwert vor dem Debüt, `vorzeitige-debuets.js` |
| **Wochenendform & „Sieg oder Ausfall“ (18.10.2026)** | Quali ↔ Rennen, Startplatz→Ziel, Dominator-Profil, `WOCHENENDFORM`, Zwischenfall (verworfen), Pace-Rang × Startplatz, `DNF_START_SPREAD`, Startrunde 1996–2024 |
| Fahrer-Karrieren: Bogen und Pace-Entwicklung | `developDriverPace`, `checkCareerEnds`, Alterskurven, Renn-Balancing |
| Live-Ticker: warum Balance-Fixes nicht ankamen | Ticker, `simulateRace`, Pace-Gewichtung |
| Das Feld ist zu ausgeglichen: niemand geht leer aus | Punkteverteilung, carSpeed-Spanne, Startfeld, `simulateRace`, Power-to-Weight |
| Vakuum-Saison: die Ursache ist zerlegt | Kalibrierung von carSpeed/Elo/Form, Startfeld, Quali |
| **VOLLAUF 75 Saisons: das Spiel zieht zur Mitte** | jede Kalibrierung der Streuung — Stichproben führen hier in die Irre |
| Die Leistungspyramide `TEAM_PYRAMID_EXP` | carSpeed-Verteilung, punktende Teams, große Felder |
| **⚠ Spearman-Gleichstände: der „Modellfehler 50er/70er" war ein Messartefakt** | JEDE Rangkorrelation über Endstände mit vielen punktlosen Fahrern — Durchschnittsränge verwenden |
| **⚠ Rauschgrenze: „Zug zur Mitte" bei den Fahrern ist Artefakt** | JEDE Auswertung von  gegen Einzelsaisons — Fahrer-Kennzahl ausgereizt (Ø ~1,71 wäre perfekt), Teams mit echtem Rest |
| **Todesfälle je Ebene neu abgeglichen** | Renntote aus Unfällen, Gastfahrer-Tote, nonWM- und Indy-Anker (alte Anker zu niedrig) |
| **Unfall-Anteil je Saison statt 50/50** | `dnfType`, Todesfälle im Rennen (−20 % WM-Tode durch weniger Unfälle) |
| **Ausfall-Spreizung nach Teamstärke: Formel liefert die Hälfte** | jede Arbeit an der DNF-Formel, `reliability`, `dnfType` |
| **`ERA_DNF_RATES` neu: DNQ im Nenner drückte Vor-Quali-Jahre** | Ausreißer 1989/1991, jede Arbeit an Ausfallraten — global neutral, Vor-Quali-Jahre besser |
| **⚠ Der Batch-Parser maß die TEAMS statt der Fahrer** | jede Auswertung von `vakuum-batch.js` — dort stehen zwei widerrufene Messungen und die Gegenprobe |
| Form-Vielfalt kalibriert, carSpeed-Gewicht verworfen | `BAD_DAY_PACE_FACTOR`, Streuung im Rennen |
| **Gastspiel hängt übers Saisonende (05.11.2026)** | `applyGuestMoves`, `_guestFrom`, Entlassung mitten in der Saison, stille Teamwechsel ohne Chronik, `tests/gast-haengt.js` |
| Direkter Vergleich: Quellen und Fallen (02.01.2027) | `renderVergleich`, `vglDuelle`, `vglSaison`, `vglWmPlatz`, `tests/vergleich.js` |
| Wechsel während der Saison: was nicht vermerkt war (02.01.2027) | `saisonWechselListe`, `_einstiegVermerken`, `tests/saisonwechsel.js` |
| Im Winter verlängert, zum Saisonstart trotzdem weg (02.01.2027) | `_frischerVertrag`, `tests/verlaengert-weg.js` |
| „Besserer am Markt“ kommt selten selbst (02.01.2027) | `_besserAmMarkt`, `marktGrund`, `t.besser`, Winter-Vergabe Phase 3, `tests/marktgrund.js` |
| Mega-Sim nach Handout P7 (Bundesliga) abgeglichen (06.11.2026) | `megaSim`, `runSeasonHeadless`, `_megaSimFast`, `megaSimSummary`, `tests/megasim-bedienung.js` |
| Teamausstieg: Fahrer unsichtbar oder als Entlassung verbucht (06.11.2026) | `applyTeamExits`, `_teamExit`, `executeTransfer` 'teamexit', Saisonende-Fenster, `tests/teamausstieg.js` |
| **Generierte Fahrer trotz Echt-Anteil 100 % (05.11.2026)** | `_debuetAusfuehren`, `acquireSeatDriver` rookie, `_isBeginner`, Pool „kommend", `tests/generiert-herkunft.js` |
| **Debüt = erste (Vor-)Quali-Meldung; falsche Debüt-Abzeichen (15.11.2026)** | `getF1DebutYear`, `HIST_DRIVERS[6]`, Pool-Kopien aus `initReservePool`, `GAME_STATE.debutJahre`, `tests/debuet-pruefung.js` |
| Teamfarben jenseits 2025, Audi, Cadillac (14.11.2026) | `getTeamColors` Horizont-Rückfall, `FUTURE_TEAMS`, `applyFutureTeamEntries`, `CONSTRUCTOR_SUCCESSION`, `tests/zukunftsteams.js` |
| Vornamen mit Anführungszeichen und klein: `"nathan"`, `Nicolo'`, „de Jesus" (12.11.2026) | Ära-Kurven (Paket I), Namens-Pools (Paket A), `nameAnzeigeFix`, `tests/namen-anzeige.js` |
| Nationsnamen: 51 von 119 Generator-Nationen nur als Kürzel (05.11.2026) | `nationDisplayName`, `NATION_OPTIONS`, `Intl.DisplayNames` |
| Ära-Abhängigkeit: das Auto zählt heute mehr | Auto/Fahrer-Verhältnis, Spearman-Fallen (⚠ `ERA_CAR_WEIGHT` wieder entfernt) |
| **Vor dem Start Verstorbene kamen ab Saison 2 zurück (30.11.2026)** | `initReservePool` careerOk/`_stillToCome`, Pool-Gruppen A/B, `tests/vor-start-beendet.js` |
| **Generierte Fahrer in historischen Saisons: die Landsmann-Regel (01.12.2026)** | `NATIONALITY_ONLY_CONSTRUCTORS`, `enforceNationalityOnlySeats`, `_teamNationOk`, `_besitzerTodAusstieg`, Ein-Auto-Teams, `tests/notnagel-waechter.js` |

---

## Frühe Karriereenden realer Stars? — kein systematischer Fehler (06.12.2026, NEGATIVERGEBNIS)

Anlass: In der Melder-Messung (Defizit 1950er/60er) fehlten G. Hill, Surtees, McLaren, Gurney 1963/64 „ganz im
Spiel". ⚠ **Messfalle:** dort per `histId` gegen den F1DB-Slug abgeglichen — viele Spielfahrer tragen die KURZ-ID als
`histId` (Patrese `RICCAR`) oder einen anderen Schlüssel; über den NAMEN abgeglichen ist der Befund weitgehend weg.
Messung über den Namen (F1DB-Name, NFD ohne Akzente; Stars = ≥ 40 Karrierestarts, zum Simstart schon aktiv;
Saison-Fahrer-Fälle je Sim, 3 Sims × 8 Folgesaisons):

| Start | real gefahren | im Team | Karriere im Spiel beendet | fährt länger als real | Pool |
|---|---|---|---|---|---|
| 1958 | 64 | 54–56 | 6–8 | 11 | 0,3–0,7 |
| 1972 | 113 | 84–88 | 15–16 | 16 | 8–12 |
| 1983 | 128 | 75–91 | 17–26 | 16 | 20–27 |

Frühe Enden und Weiterfahrer halten sich die Waage (1958/1972); ab 1983 leicht mehr frühe Enden, die Läufe streuen
stark (17 / 26 bei gleicher Einstellung). Weiterfahrer sind vor allem nicht eingetretene Todesfälle und Rücktritte
(Hawthorn, Cevert, de Angelis, Stewart). Einzelfall Patrese (Start 1983): in einem Lauf 1986 im Pool, 1991 beendet,
in einem anderen bis 1989 im Team — emergent. Auffälliger als die Enden: ab 1983 sitzen 20–27 Star-Saisons je Sim
im Pool (Feld voll, Sitze bei anderen) — Beobachtung. Werkzeug: Scratch (Stars je Saison: Team/Pool/beendet/tot,
Gegenrichtung „länger als real").

**Nachgang Stars im Pool (06.12.2026, kein Fix):** Start 1983, 2 Sims × 8 Saisons: 23 Star-Saisons je Sim im Pool,
17,5 davon schneller als ≥ 3 Werksfahrer im Feld; fast alle über den Ghost-Sweep (entlassen / Vertrag nicht
verlängert / Cockpit gestrichen, beim Saisonstart nicht verpflichtet). `markt-abgang.js 1983 8 4`: „weg" je Drittel
5,6 / 18,2 / 26,2 % (real 80er 10 / 16 / 25) — die Fluktuation stimmt, sie trifft nur andere Personen als real.
Neue Werksfahrer je Saison gegen Ex-Stammfahrer im Pool mit Pace ≥ Median der Werksfahrer (3 Sims × 8):

| Start | neue Werksfahrer: Zahl / Pace / Anteil < 65 | Ex-Stammfahrer im Pool ≥ Median: Zahl / Pace | real: obere Hälfte ohne Start im Folgejahr (davon später zurück) |
|---|---|---|---|
| 1972 | 3,0 / 66,0 / 37 % | 1,7 / 76,9 | 1972–80: 1,00 (0,22) |
| 1983 | 6,1 / 68,6 / 26 % | 1,9 / 77,6 | 1983–91: 2,00 (0,67) |
| 1995 | 4,0 / 67,3 / 26 % | 1,5 / 79,5 | 1995–2003: 0,78 (0,22) |

⚠ **Messfalle:** Spalte 3 (Bestand im Pool) gegen Spalte 4 (Abgänge je Saison) ist kein fairer Vergleich — das
„1970er/1990er doppelt so hoch" daraus war falsch. Gleiche Definition im Spiel (Stammfahrer ≥ halbe Saison, Pace ≥
Median, im Folgejahr ohne Start, inkl. Rücktritte; `tests/starke-abgaenge.js` (Original `spielaus.js` verloren, 28.12.2026 neu geschrieben), 3 Sims × 8 Saisons):

| Start | Spiel: Abgänge obere Hälfte je Saison (davon später zurück) | real (Folgezeitraum) |
|---|---|---|
| 1972 | 1,24 (0,10) | 1973–80: 1,13 (0,25) |
| 1983 | 0,95 (0,05) | 1984–91: 2,00 (0,63) |
| 1995 | 0,38 (0,24) | 1996–2003: 0,63 (0,13) |

Abgänge starker Fahrer also real-nah bis **unter** real (1980er halb so viele). Der Pool-Bestand entsteht durch
**fehlende Rückkehr**: real kommen 0,13–0,63 je Saison zurück, im Spiel 0,05–0,24 (Rückkehr im Spiel nur
innerhalb des 8-Saison-Fensters messbar, real bis 2025 — Spielwert dadurch etwas unterschätzt).
Ursache des Nicht-Zurückholens ist Absicht, kein Fehler: Mittelfeld/Hinterbänkler werten
nach Glockenkurve um ihr Ziel-Tempo (78 / 68, `processTeamChanges` Phase 3 — „Senna geht nicht zum Backmarker"), und
reale Fahrer des Fahrjahres losen immer mit (`_echtImFahrjahr`). Hebel, falls gewünscht: flachere Kurve für
Fahrer mit Vorjahresstarts bzw. Ex-Stammfahrern im Pool; Prüfstein dann die Rückkehrquote oben und
`markt-abgang.js` (starkes Drittel „weg" liegt schon unter real).
Filter-Check zum Markt (`tests/pool-filter-check.js`, Original `rueckgate.js` verloren, 28.12.2026 neu geschrieben; 3 Sims × 8, Ex-Stammfahrer = früher ≥ halbe Saison im Spiel):
im Pool mit Pace ≥ 72 nur 2,0 / 1,7 / 1,3 je Saison (Start 1972 / 1983 / 1995), davon losen 2,0 / 1,3 / 0,7 mit;
an der Altersgrenze (`poolAgeGateOk`) scheitern 0 / 0,3 / 0,7 (Surer 1987, Zanardi 1997/98). **Die Filter sind
nicht der Engpass.** Engpass ist der Losausgang: Top-Teams ziehen nie aus dem Pool, und Mittelfeld/Hinterbänkler
strafen Überqualifikation (Lauda 1975 Pace 98 im Pool: Score ~40 gegen ~100 für einen 78er).
Lauda selbst (Sim ab 1979): Rücktritt Ende 1979 wie real, danach dauerhaft weg — Karriereende schließt den Pool aus,
ein Comeback nach Rücktritt braucht eigenen Mechanismus.

**Regel „Pool nie für Top-Teams" hält nicht (06.12.2026, Prüfung).** `tests/pool-top-pfad.js` (das Original `toppfad2.js` ging verloren, am 28.12.2026 neu geschrieben): Funktionen umhüllt, jeder
Fall Pool → Top-Team (Top-N der Vorsaison wie im Markt) der innersten auslösenden Funktion zugeordnet, 3 Sims × 8:

| Weg | 1958 | 1972 | 1983 | 1995 |
|---|---|---|---|---|
| `fillMissingTailEntries` (Schwanz-Füller, Privatier) | 96,3 | 21,0 | – | – |
| `fillGridEntries` (Grid-Füller, Privatier; Rückfall „alle Teams") | 33,0 | 4,7 | 7,0 | 3,0 |
| `acquireSeatDriver` ← Entlassung in der Saison | 4,3 | 6,3 | 8,7 | 2,7 |
| `acquireSeatDriver` ← Tod (Rennen/Training/Quali/Nicht-WM) | 6,3 | 3,0 | 0,3 | – |
| `acquireSeatDriver` ← Wechsel/Gastspiel/Debüt-Ereignis | 2,7 | 5,0 | 1,4 | 3,0 |
| `processTeamChanges` (Phase 1 Abwerben nimmt Pool mit) | – | 0,7 | 1,0 | 3,7 |
| `fillEmptyTeamSeats` (`!isTopTeam \|\| !_isBeginner`) / `startNewSeason` | 2,6 | 3,6 | 1,0 | 0,3 |

Messfalle: `_isBeginner` (`acquireSeatDriver`, `fillEmptyTeamSeats`) braucht `debutYear` — nie gestartete Pool-Fahrer
fallen nicht darunter und kommen so als „Erfahrene" zu Top-Teams. `fillGridEntries` setzt ab den 1980ern
Privatiers in Williams/Lotus (Zanardi 1996 Williams Pace 65), weil ohne Kundenmarke alle Teams Rückfall sind.
Messfalle 2: `fillEmptyTeamSeats` rankte die beim Saisonstart schon genullte Wertung (`initStandings` läuft davor) —
„Top" waren die ersten Teams der Liste (0–2 Pool-Fälle je Sim an falsche „Top"-Teams); `startNewSeason`-Netz fest Top 3.
Vorab gemessen (scratch `notnagel.js`, verloren und nicht neu geschrieben: seit v0.9.21.68 zieht der Notnagel nicht mehr aus dem Pool; generierte Fahrer bewacht `tests/notnagel-waechter.js`; 6 Starts × 4 Sims × 8 = 192 Saisons): in jedem Pool-Fall des Notnagels gab es
7–24 abwerbbare echte Fahrer — ohne Pool wäre nie ein Fahrer erzeugt worden.

**Umbau v0.9.21.68 (Nutzer 06.12.2026):** eine Definition `_istTopTeam` (laufende Wertung, ohne Punkte die Vorjahres-
wertung aus der History). Kundenwagen eines Top-Teams nur als Kundenmarke der Saison (`KUNDENWAGEN_JAHRE` aus F1DB:
Jahre mit ≥ 2 Meldern, z. B. Lotus –1979, March –1982, Williams nur 1980) und nie volle Saison (Kalender ohne Indy
minus 1); reale Personen im realen Team bleiben frei. Ersatz in der Saison (`acquireSeatDriver`) aus dem Pool nur mit
F1-Starts (`getF1DebutYear`). Zwischen den Saisons nie Pool → Top: Phase-1-Abwerben ohne Pool, Notnagel wirbt über
`acquireSeatDriver({ohnePool})` ab. Nachmessung `toppfad5.js` (verloren; heute `tests/pool-top-pfad.js`; 3 Sims × 8): Grid-Füller → Top-Team 1983/1995 0
(vorher 7,0/3,0); Pool ohne F1-Starts → Top in der Saison nur noch, wo das Team in der laufenden Wertung nicht Top ist
(Messfalle: Skript nimmt Vorjahres-Top). Übrig und gewollt: Free Agents, die zugleich im Pool stehen, frisch Entlassene
(`processTeamChanges` „ausPool"-Free-Agents), Kundenwagen der Saison (BRM 1959), reale Personen im realen Team.
Melder je Rennen gegen real (5 Sims × 8): 1952 −0,05 → +0,12, 1983 −0,49 → −0,39 (Rauschen); erfundene 0; Ticker 40/40.
Beobachtung: Fahrer stehen teils gleichzeitig teamlos in `GAME_STATE.drivers` UND im `reservePool` (gleiche id); nach
der Verpflichtung als Free Agent bleibt die Pool-Kopie stehen (1972: ~1,7 Fälle je Sim allein beim Notnagel).
→ **Ursache und Fix (06.12.2026):** `releaseGridFillers` setzte `_gridFiller = false` und filterte danach mit
`!d._gridFiller` — die Aushilfen des Vorjahres blieben teamlos im Feld und lagen als DASSELBE Objekt im Pool
(`tests/pool-dubletten.js`, Original `dupe.js`/`dupe2.js` verloren, 28.12.2026 neu geschrieben; Start 1972, 3 Sims × 6: ~13 je Saisonwechsel, in der Saison 4–5 an jedem Messpunkt).
Free-Agent-Wege (`fillEmptyTeamSeats` Schritt 1, Phase 3) nahmen sie, die Pool-Kopie blieb. Nach dem Fix: in der
Saison 0. Übrig und gewollt: zum Saisonende Entlassene (6,7 je Sim, Eintrag wird beim Saisonstart ersetzt).

## Comeback ehemaliger Fahrer (06.12.2026, Nutzer)

Real (F1DB, `realcomeback.js`, ≥ 20 Starts vor einer Pause von ≥ 1 ganzen Saison): Comebacks je Saison 1950er 0,2 ·
1960er 0,5 · 1970er 0,6 · 1980er 1,0 · 1990er 1,8 · 2000er 1,1 · 2010er 1,0; zu einem Top-Team (Top-N der Vorsaison)
nur 13 in 75 Jahren, meist Einzeleinsätze — mit Gewicht Prost 1993, Mansell 1994, Zanardi 1999. Lauda 1982 (McLaren
1981 nicht Top) zählt nicht als Top. Spiel vorher (`spielcomeback.js`, 3 Sims × 8, gleiche Definition): 0,38 / 0,33 /
0,48 je Saison (Start 1972/1983/1995), zu Top 0,10, **nach Rücktritt 0** — Zurückgetretene verschwanden spurlos.
Umbau: `GAME_STATE.ruhestand` (lebende Zurückgetretene, 4 Jahre), `pruefeComebacks` vor dem Markt — real geführte
Jahre nur echte Rückkehr nach Pause (DRIVER_STARTS: fährt nextYear, nicht im Jahr davor; Chance 0,85, der Markt
entscheidet über das Cockpit); Zukunft/generierte: Ex-Top-Fahrer (careerScore ≥ 75), 1–3 Jahre Pause, Alter ≤
Kurvenstart + 8, Pace nach Rost (2 je Jahr) ≥ 62, Chance 0,12. Top-Teams sehen Comebacks und Ex-Top-Fahrer mit ≤ 3
Jahren Pause im Pool; Comebacks losen bei allen Teams immer mit (Altersgate und POOL_LOSE gelten nicht).
Messfallen: (1) Alter ≤ Kurvenstart + 3 ließ in der Zukunft fast niemanden durch (Kurvenstart 2030 = 32, reale
Star-Comebacks 33–41); (2) ohne Pace-Bedingung kamen Abbau-Fahrer mit Pace 43–57 zurück und fanden nie ein Cockpit
(Markt ab 60); (3) ohne Mitlos-Garantie blieb selbst Pace 65–68 ohne Cockpit (POOL_LOSE: junge Talente mit Potenzial).
Nachmessung: real geführte Jahre Comebacks nach Rücktritt 2 / 0 / 1 in je 21 Sim-Saisons (Start 1972/1983/1995),
Comebacks gesamt 0,29 / 0,43 / 0,48 (Rauschen um vorher), zu Top 0,05 / 0,24 / 0,00. Zukunft (Start 2025, 5 Sims × 12):
0,08 Comebacks je Saison, 0,05 mit Cockpit, 0,03 zu Top-Teams (Norris 2035 McLaren). Lauda ab 1979 (16 Sims): tritt in
4 zurück, Comeback 1982 in 2 (einmal ohne Cockpit im Pool, einmal 15-%-Wurf). Melder gegen real unverändert
(1983–87 Δ −0,3…0,0), erfundene 0, Ticker 40/40. Anzeige: Off-Season „🔙 Comeback nach Rücktritt (1979)“ /
„Rückkehr nach N Jahren Pause“, Saison-Übersicht oben eine Karte. Offen, nicht angefasst: Comebacks gesamt im Spiel
etwa halb so häufig wie real (Rückkehr nach Pause ohne Rücktritt).

**Reale Pause: Fangio 1952 (07.12.2026, Fix-Liste).** Vorher (`tests/reale-pause.js`, Original `fangio.js`/`fangio2.js` verloren, 28.12.2026 neu geschrieben mit allen 16 Fällen; Start 1952, 10 Sims):
Fangio liegt zum Start im Pool (Gruppe B, ohne `nextCockpit`), fährt 1952 trotzdem 0–4 Rennen — fast nur als Ersatz in
der Saison bei Werksteams (`acquireSeatDriver` nimmt den stärksten freien echten Fahrer, Pace 95) —, 1953 verstreut
(Maserati-Werk 2 von 10). Umbau: `_realePausenParken` legt Pool-Fahrer mit realem Pausenjahr in die Ruhestandsliste
(`_pause`), `pruefeComebacks` holt sie sicher zurück, `_pauseCockpitEinplanen` plant das reale Team des Rückkehrjahrs
(sonst stärkstes Top-Team) über `pendingAssignments` ein. Comebacks nach Rücktritt bleiben beim Wurf + Markt (Nutzer:
festes Cockpit auch dort „viel zu gescriptet“). Messfalle: mit „fuhr im Vor- und Folgejahr, im Jahr nicht“ parkte es
1955/1972 je ~1,5 Fahrer je Saison, meist Privatiers mit Einzelmeldungen, deren festes Cockpit einen Werksfahrer
verdrängt hätte → nur Stammfahrer (DRIVER_STARTS 0 = volle Saison im Vor- und Folgejahr). Das sind in den Daten 16 Fälle
in 75 Jahren (Fangio 1952, Tambay 1980, Brundle 1990, Blundell 1992, Gachot/Morbidelli 1993, Panis 2000, Salo 2001,
Alonso/Verstappen 2002, Hülkenberg 2011, Sutil 2012, Gutiérrez 2015, Ocon 2019, Albon/Magnussen 2021); greifen nur,
wenn der Fahrer im Spiel gerade im Pool liegt (pause.js: 1955/1972/1983 0, 1995 0,08 je Saison, Panis 2000).
Nachher Fangio: 1952 0 Starts, 1953 Maserati-Werk in 10 von 10. Melder 1952 −1,7 (vorher −2,4, gleicher Lauf → Rauschen
bzw. Streuung der 1950er), erfundene 0, Ticker 40/40.

## Vor dem Start Verstorbene kamen ab Saison 2 zurück (30.11.2026, behoben v0.9.21.58)

Nutzer-Spielstand `F1RPG_1982_R16_2026-11-29` (Start 1972, frisch, 10 Saisons): Pedro Rodríguez (†1971) 1973 als
Ersatzfahrer bei March (Pool-Gruppe B). Vermutet war wieder das Sonderzeichen (í) — **falsch**, der Name passt überall.
- **Ursache:** `initReservePool` prüfte `careerOk` („steht ab dem Startjahr noch in einer SEASON_DATA-Saison") NUR
  bei `year === Startjahr`. Ab der 2. Saison holten Gruppe A (letzte 3–10 Jahre) und B (letzte 2 Jahre) die vor dem
  Start Verstorbenen und Zurückgetretenen herein — sie waren nie im Spiel, `isKnown` kannte sie also nicht.
- **Ausmaß im Spielstand:** 18 Fahrer mit realem Karriereende vor 1972 im Feld, u. a. Jim Clark (†1968) und Bruce
  McLaren (†1970) 1973, Jo Siffert (†1971) 1974, Silvio Moser 1976; dazu Rücktritte von 1963–1971 (Jim Hall, Tony Maggs …).
  Schon in `tests/rost-spiel.js` (29.11.2026) aufgefallen: Rodríguez 1976 bei Start 1975.
- **Fix:** `_stillToCome` wird jede Saison gebildet, Bezug bleibt das Startjahr. Wer zum Start im Spiel ist, steht
  ohnehin in einer Saison ≥ Startjahr — Rückkehrer aus dem Spiel bleiben erlaubt.
- **Gegentest** (`tests/vor-start-beendet.js`, Start 1972, 10 Saisons): 1 statt 18 — François Mazet, der in
  SEASON_DATA 1972 noch steht (Connew), also zu Recht. Ø Starter je Rennen 23,2–25,2, Pool 63–90 (läuft nicht leer).
  Start 1955: 19 Indy-Fahrer schon beim Start im Pool — das gewollte Indy-Fenster (`INDY_CAREER_WINDOW` 3), unverändert.

## Nationen je Konstrukteur: SOLL-Inventur aus F1DB (30.11.2026, `tests/nationen-soll.js`)

Jede Rennmeldung 1950–2025 (auch DNQ/DNPQ, ohne Indy 500), Fahrer-Nation je Konstrukteur und Saison in %:
153 Konstrukteure, 961 Konstrukteur-Saisons → `tests/output/nationen-soll.json`.
- **Landsmann-Liste** (`NATIONALITY_ONLY_CONSTRUCTORS`, 35 Einträge) gegen F1DB: 31 zu 100 % erfüllt. Abweichend:
  **Maki** JPN nur 25 % (GBR 50, NZL 25 — Ganley, Trimmer), **Amon** NZL 80 % (AUS 20 — Larry Perkins 1974).
  `talbot` (nur Werkseinsätze) misst F1DB nicht getrennt: Talbot-Lago gesamt FRA 69 · BEL 19 · MON 7 (Privatiers
  eingeschlossen). `belsa` steht nicht in F1DB.
- **Nicht in der Liste, aber ≥ 90 % einer Nation** (≥ 5 Meldungen): Lancia ITA 92 % (13), BRP GBR 100 % (19), Trojan
  AUS 100 % (8), Merzario ITA 100 % (32).
- **Landsleute im Feld** (Fahrer-Nation = Land des Konstrukteurs) je Jahrzehnt: 1950er 47 % · 60er 40 · 70er 26 ·
  80er 37 · 90er 25 · 2000er 16 · 2010er 12 · 2020er 15 %.
- ⚠ Messgrenze: Konstrukteur, nicht Rennstall — Werks- und Privat-Einsätze desselben Chassis sind zusammen gezählt.

## Generierte Fahrer in historischen Saisons: die Landsmann-Regel (30.11./01.12.2026, B + Besitzer-Tod behoben)

**Anlass:** Spielstand Start 1972, 10 Saisons, 6 Generierte. „Außenwelt zulassen" (`externalTransfers`) ist NICHT die
Ursache — es schaltet den Pool echter Fahrer zu; aus heißt mehr Generierte.

**Messung** `tests/notnagel-waechter.js` (220 Läufe, 22 Startjahre 1950–2013 × 10, je bis 2025; 8 854 Saisons,
152 782 Rennen; Echt-Anteil 100 %): 304 Erfundene, **252 in GP-Rennen eingesetzt** (Soll 0), 52 nie gefahren.
- **Alle 252 sitzen bei Teams der Landsmann-Liste** (`NATIONALITY_ONLY_CONSTRUCTORS`): Rebaque MEX 98 · Kojima JPN 60
  · Amon NZL 50 · Apollon SUI 11 · Maki JPN 11 · ENB BEL 7 · Martini FRA 6 · Parnelli USA 5 · Eifelland GER 2 · Stebro,
  Bellasi je 1. Jahrzehnt: 1970er 244, 1960er 8; ab Start 1980 null.
- **Strukturell, kein Zufall:** je Team genau EIN Jahr (Rebaque nur 1979, Kojima 1976/77, Amon 1974) — fast jeder Lauf,
  der das Jahr durchläuft, erfindet dort einen Fahrer.
- **Echte Fahrer waren frei:** 248 von 252 mit > 0 freien echten Kandidaten (Ø 66–94), nur keiner der Nation; 4 Fälle
  passend frei (ungeklärt). Pool wirklich leer: 0.
- **Pfad:** 205 `enforceNationalityOnlySeats` beim Saisonstart (ein anderer Weg setzt einen Nicht-Landsmann, die
  Räumung wirft ihn hinaus und erfindet einen Landsmann — ohne `_genReason`), 25 `processMidSeasonDismissals`, 13
  `applyPendingNonWMDeaths` (Tod bei Nicht-WM-Rennen), Rest Einzelfälle. Zeitpunkt: 209 Saisonwechsel, 43 in der Saison.
- **F1DB-Gegenprobe, gab es Landsleute?** Rebaque 1979: 3 Meldungen, ein Auto, nur Héctor Rebaque — der einzige
  Mexikaner 1975–82. Das Spiel gibt dem Team zwei Sitze → der zweite braucht einen Mexikaner, den es nie gab. Kojima:
  drei echte Japaner (Hasemi, Hoshino, Takahara), alle Einmal-Melder beim Heimrennen. Amon 1974: NZL-Fahrer gab es
  (Hulme, Ganley, Nicholson), alle anderweitig gebunden; real fuhr dort auch Perkins (AUS).
- **Wirkung:** die 252 fuhren 13 049 Rennen in 1 269 Saisons und gewannen **1 181** (9 % ihrer Starts; 51 mit ≥ 10
  Siegen), Pace beim Erzeugen Ø 73,5 (18 ≥ 90). Spielstand 1972: Salas (Rebaque → Tyrrell) WM 1981, Hernández WM 1980.
- **Liste gegen F1DB** (`tests/nationen-soll.js`): `maki = ['JPN']` falsch (25 % JPN), `amon = ['NZL']` 80 %.
- ⚠ **Messfalle:** `_genReason` fehlt auf den Pfaden `enforceNationalityOnlySeats` und Indy/GP-Räumung — wer nur
  „pool-empty" zählt, übersieht 205 der 252.

**Behoben (01.12.2026, Nutzerentscheid):**
- **Besitzer-Tod:** Identitäts-Team (`CONSTRUCTOR_IDENTITY_DRIVERS`) steigt beim Tod des Besitzers SOFORT aus, kein
  Ersatz (`_besitzerTodAusstieg`, an allen vier Todesstellen); Meldeliste zeigt den Besitzer durchgestrichen mit
  „(✝ verstorben – Team ausgestiegen)". Kein Plot Armor — der Tod bleibt gewürfelt. Erzwungener Test (Purley/LEC 1977
  nach Rennen 9): danach 0 LEC-Wagen, 0 Erfundene, 1978 Team weg. Ticker-Parität 40/40.
- **B, Landsmann-Regel weich:** kein freier echter Landsmann → bester echter Fahrer jeder Nation (`_findRealSeatCandidate`,
  `acquireSeatDriver`); `enforceNationalityOnlySeats` räumt nur noch, wenn ein echter Landsmann frei ist
  (`nurLandsleute`). Wächter Start 1974/1977 × 10 Läufe: vorher 31 eingesetzte Erfundene, danach **0**.
- **Kehrseite gemessen:** Fremde in Landsmann-Teams je Meldung: Start 1955 0,7 % (1 von 143), Start 1972 4,0 % (7 von
  173; Rebaque 1979 Nilsson/Takahara = zweiter Sitz, Apollon 1977, Parnelli 1974 Pilette). Die Regel hält.

**Ein-Auto-Teams (01.12.2026, gemessen, noch nicht umgesetzt):** F1DB (Konstrukteur je Saison, höchstens eine Meldung
je Rennen, ohne Indy 500): 146 Konstrukteur-Saisons — 1950er 33 %, 1960er 28 %, 1970er 31 %, 1980er 14 %, 1990er 4 %,
ab 2000 0 %. Darunter große Namen (Ligier 1976, Wolf 1977, Williams 1978, Renault 1977/78, Fittipaldi 1975/78). Im Spiel
(Start 1950, 2 Läufe bis 2025): 130 davon gemeldet, **88 (68 %) fahren mit ≥ 2 Wagen**, in 750 von 1 465 Team-Rennen.
- **Je Rennen** (gleiches Werkzeug, Konstrukteur × Strecke): real 1 Wagen, im Spiel ≥ 2 — 1950er 67 % · 1960er 67 % ·
  1970er 50 % · 1980er 58 % · 1990er 26 %; Spitzen Fittipaldi 1975–79, AGS/March 1987, Ligier 1977, Ensign 1982.
  ⚠ **Messfalle „weniger als real"** (1950er 54 % der Team-Rennen): F1DB zählt Kundenwagen zum Konstrukteur (jeder
  Privat-Maserati = „maserati"), das Spiel führt sie teils als eigene Teams/Gäste — nicht als Fehlbestand lesen.
- **Plan (Nutzer 01.12.2026):** Saison-Soll aus F1DB (Rennen mit 0/1/2/3 Wagen je Konstrukteur), zum Saisonstart
  GEWICHTET auf die Rennen verteilt (nicht exakt je Rennen, nicht völlig frei). Kein eigener Rennstall-Begriff.
- **Gewichte aus F1DB** (`tests/team-heimrennen.js`, Teilsaisons, Odds-Verhältnis gegen Zufall): Heimrennen — kleine
  Teams (≤ ⅓ der Rennen) 5,8 (1950er 11,6 · 1960er 5,1 · 1970er 5,3 · 1980er 1,7), mittlere (≤ ⅔) 1,7, große 1,1.
  Kontinent unter den Auswärtsrennen: klein 1,4 · mittel 1,4 · groß 1,1; Nordamerika klein 16,8 (n 8 Saisons, 13
  Meldungen — dünn). Ab 1990 keine Vorliebe mehr messbar (n 6). ⚠ Messfalle: Kontinent NICHT über alle Meldungen
  messen — der Heimsog verdrängt ihn rechnerisch (erste Fassung zeigte 1950er klein 0,2 statt 1,2). „Klein" enthält
  die festen Heimteams (`HOME_ONLY_CONSTRUCTORS`: LDS, Kojima …), die ohnehin eine harte Regel haben.
- **Heimsog hängt an der ZAHL der Rennen, nicht am Jahrzehnt** (F1DB bis 1989, Teams mit Heimrennen im Kalender):
  1 Rennen 69 % zu Hause gegen 12 % Zufall (Gewicht **16,5**, 70 Saisons) · 2 Rennen 4,9 · ≥ 3 und ≤ ⅓ 1,8 · mehr 1,3.
  Die Einteilung nach Kalenderanteil × Dekade verwässerte die Ein-Rennen-Teams (Aintree 1955 19,6 statt 26).

**Umgesetzt (02.12.2026):** `getTeamPresence` würfelt Teilsaisons: Anzahl aus `TEAM_PRESENCE`, Strecken gewichtet
(Heim nach Rennzahl, Kontinent, `VENUE_PULL` auf Auswärtsrennen), einmal je Team und Saison (`_praesenzWurf` am Team).
`applyTeamPresenceToPlans` erhält die Rennzahl eines Fahrerplans (sonst Schnittmenge: 1955 −0,9 Meldungen je Rennen).
Wagen-Soll `data/team-cars.js` (`tests/build-team-cars.js`, 413 von 961 Konstrukteur-Saisons) und `getTeamCarsAt` sind
eingebaut, aber **AUS** (`WAGEN_SOLL_AKTIV = false`).
- **Warum aus — Zerlegung** (Meldungen je Rennen, 6 Sims): 1965 ohne 20,6 · nur Würfel 20,5 · nur Wagen 19,2 · beides
  19,1; 1975 24,9 · 24,8 · 23,0 · 22,6. Der Würfel ist neutral, der Wagendeckel kostet 1,4–1,9: die überzähligen
  Zweitwagen sind meist ECHTE Fahrer im falschen Team (real eigener March, im Spiel zweiter Fittipaldi) und
  verschwinden, statt zu ihrem Team zu wechseln. Scharf geschaltet: 1975 Meldungen +0,1 → −3,3, DNQ 2,4 → 0,5 (real
  1,4). Vor dem Einschalten braucht es die Gast-Umleitung zu einem Team mit freiem Soll-Platz (Zielkonflikt
  Programmtreue/Startfeld, 31.08.2026 vertagt). Wagen je Rennen mit Deckel: real 1 Wagen, im Spiel ≥ 2 — 1950er
  67 → 32 %, 1970er 50 → 13 %, 1980er 58 → 13 % (`tests/wagen-je-rennen.js`).
- **Ergebnis Würfel allein** (`mc-entries-dnq`, 20 Sims, Meldungen je Rennen gegen real, vorher → nachher): 1955
  −0,3 → −0,3 · 1960 −0,6 → −0,5 · 1975 +0,1 → +0,2 · 1985 −1,1 → −0,9. Ticker-Parität 40/40.
- **Bekannte Abweichung je Strecke:** Aintree 1955 25,0 → 19,6 (real 26) — britische Teams brachten zum Heimrennen
  MEHR Wagen, das steckt im (ausgeschalteten) Wagen-Soll. Kyalami 1985 19,2 → 24,2 (real 21): der reale Boykott
  (Ligier, Renault) ist ein Grund, den der Würfel nicht kennt (seit 17.12.2026 eigene Boykott-Regel, s. dort (5)). Streuung über die Strecken ab 1980 kleiner (1985 SD
  1,7 → 0,7), weil `VENUE_PULL` dort bewusst 1,0 ist.
- **Gast-Umleitung versucht (02.12.2026, AUS; Code bleibt, `WAGEN_SOLL_AKTIV = false`):** `_sollUmleitung` (Ende von `applyGuestMoves`) schickt den
  Überzähligen eines Rennens als Gast zu einem Team mit freiem Soll-Platz; Teams ohne TEAM_CARS-Eintrag mit bekannter
  Präsenz zählen als Soll 2; Mehrwagen-Rennen werden dorthin gelegt, wo die meisten Fahrer laut Plan melden.
  Meldungen je Rennen gegen real (20 Sims), 1955/1960/1975/1985:
  | Variante | 1955 | 1960 | 1975 | 1985 | Gastfahrer je Saison (1975) |
  |---|---|---|---|---|---|
  | Soll aus (Stand .60) | −0,3 | −0,5 | −0,3 | −0,9 | 0,8 |
  | Soll an, ohne Umleitung | — | −2,0* | −3,3 | −2,1 | — |
  | Umleitung, jeder Fahrer | −0,2 | −0,3 | −0,4 | −0,8 | **19,1** |
  | Umleitung, nur Privatiers | −0,5 | −0,8 | **−2,2** | −1,4 | 5,7 |
  (* 1965.) Darf jeder wandern, stimmt das Feld, aber Werksfahrer pendeln (Depailler Tyrrell → Hesketh, van Lennep
  Rennen für Rennen zu einem anderen Team). Nur Privatiers: der Überschuss bleibt, weil er überwiegend aus
  **Werksfahrern** besteht — Ein-Wagen-Teams haben im Spiel zwei Vertragscockpits (Sitzfüller/Markt füllen auf 2).
  **Wurzel:** die Cockpitzahl je Team und Saison muss dem Soll-Maximum folgen (Ein-Wagen-Team = ein Vertrag), dann
  sitzt der zweite Fahrer bei einem anderen Team, statt Rennen für Rennen umgeleitet zu werden.
- **Cockpitzahl je Saison umgesetzt (02.12.2026), Wagen-Soll bleibt AUS:** `_cockpitSoll(team, jahr)` = 1, wenn das
  Team real in KEINEM Rennen der Saison mehr als einen Wagen meldete (TEAM_CARS) oder Ein-Fahrer-Konstrukteur ist,
  sonst 2. Gilt in `fillEmptyTeamSeats`, `processTeamChanges` (Phase 3, Soll der kommenden Saison) und im
  Sicherheitsnetz von `startNewSeason`. Hat ein Team mit Soll 1 mehr Fahrer, wird der schwächste ohne Schutz frei
  (Vermerk `_cockpitGestrichen`, Chronik-Typ `cockpitcut`, weder Ausstieg noch Entlassung — `_teamExit` hätte das Team
  in `applyTeamExits` als ausgestiegen gezählt). Fortgesetzte Saisons, Start 1972, 8 Saisons, 3 Sims (Wegwerf-Skripte):
  reine Ein-Wagen-Team-Saisons mit ≥ 2 Werksfahrern **78 % → 2 %** (101 → 3 von 129; Rest Merzario/Apollon,
  Besitzer-Teams). Meldungen je Rennen gegen real, Mittel der 8 Saisons, Stand .60 → neu: Start 1958 +0,4 → +0,7 ·
  1972 +2,6 → +1,1 · 1983 +0,8 → −0,9; 0 erfundene Melder. Gestrichen je Saisonwechsel: 1958 1,0 · 1972 1,8 · 1983 0,2,
  fast alle finden ein neues Team (Vanwall 1959, Ensign 1974, BRM 1975/76, Osella 1985, AGS 1987).
  - **Negativ — Verkleinerung auch bei Soll 2:** strich Privatiers großer Teams (Musso Ferrari 1959, Scheckter McLaren
    1973; 6,8 je Wechsel), Felder 1972 im Mittel −0,25 statt +1,1. Kader > 2 sind bei Soll 2 normal (Privatiers).
  - **Wagen-Soll + Umleitung zusätzlich an** (fortgesetzt, Start 1972): Feld Mittel +0,04, aber 3,9 Gast-Starts je
    Rennen ab Saison 6 (Fittipaldi → Lotus, Ensign → McLaren: zweiter Werksfahrer GEMISCHTER Teams, Soll 2, aber meist 1
    Wagen). Ohne Werks-Umleitung: Feld −0,3 bis −3,9 je Saison. Bleibt deshalb aus; offen ist der Teilzeit-Zweitfahrer
    gemischter Teams.
  - **Messfalle:** `_sollGast` wurde am Saisonende nicht gelöscht (nur `_guestFrom`) — Fahrer zählten jahrelang als
    Gast (scheinbar 57–172 Gast-Starts je Saison statt 23–98). Behoben in `processSeasonEndEvents`.
  - **A+ (03.12.2026): Schwelle ⅓ + Zweitwagen-Gast.** Vorher machte EIN Zweitwagen-Rennen Soll 2 (Ensign 1981
    14/1/0, Fittipaldi 1977 14/2/0, Merzario 1978 15/1/0) → zwei Wagen in jedem Rennen. Gemischte TEAM_CARS-Saisons
    nach Anteil 2+-Wagen-Rennen: ≤ 10 % 8 Saisons · ≤ 20 % 9 · ≤ ⅓ 10 · ≤ 50 % 21 · > 50 % 74. Jetzt Soll 1 bis ⅓;
    die seltenen Zweitwagen fährt `_zweitwagenGaeste` (freier echter Fahrer, Lokalmatador zuerst, Rennen per Heimsog
    gewürfelt). Gefahren werden 33 % (Start 1958, 9 geplant) · 63 % (1972) · 80 % (1983) der geplanten
    Zweitwagen-Rennen, 1–1,7 je Saison (Pilette Zolder, Roos Anderstorp, Wunderink Zandvoort bei Fittipaldi 1976/77);
    der Rest: Team schon mit zwei Wagen oder kein freier Fahrer. Meldungen je Rennen, Mittel 8 Saisons: 1958 +0,65 ·
    1972 +0,6 · 1983 −1,0; 0 erfundene. `wagen-je-rennen.js 1970 1` (EIN Lauf, rauscht): real 1 Wagen → Spiel ≥ 2
    1970er 30 → 40 %, 1980er 29 → 22 %.
  - **Wer stellt den zweiten Wagen bei REINEN Ein-Wagen-Saisons** (TEAM_CARS ohne 2+-Rennen, fortgesetzt, 3 Sims ×
    8 Saisons, Fahrer in Rennen mit ≥ 2 Wagen): Start 1972 Werksfahrer 336 · Schwanz-Füller 148 · Grid-Füller 36 ·
    Privatier 13 · Quoten-Gast 4; Start 1983 Werksfahrer 126 · Schwanz-Füller 89 · Grid-Füller 9. Zweitwagen-Gast 0.
    Werksfahrer: Wolf 1979 (Hunt + Rosberg, real nacheinander im EINEN Wagen), ATS 1979, Merzario 1979, Ensign 1976,
    AGS 1988 — zwei echte Fahrer dieses Teams kommen zum Saisonstart ins Team, `markPrivateers` macht beide zu
    Vollzeit-Werksfahrern. Schwanz-Füller (`_tailFiller`): springen für fehlende reale Teilzeitfahrer ein, ohne das
    Ein-Wagen-Soll zu prüfen (Eurobrun 1989, Osella/Minardi 1985).
  - **Deckel bei Cockpit-Soll 1 + Füller-Sperre (03.12.2026):** `applyConstructorCarCap` lässt bei `_cockpitSoll` 1
    nur einen Wagen melden (Zweitwagen-Rennen 2), auch wenn das Wagen-Soll aus ist. Woher die zweiten Fahrer kamen
    (`startNewSeason`, Start 1972, 3 Sims × 8 Saisons): nach dem Saisonende 1 Überkader, nach dem Saisonstart 69 —
    Schwanz-Füller 115, Grid-Füller 21, aus Feld/frei 25, schon da 34. Die Füller wählen Ein-Cockpit-Teams jetzt nicht
    mehr (`fillGridEntries`, Schwanz-Füller): 69 → 5 Überkader. Reine Ein-Wagen-Saisons mit ≥ 2 Wagen im Rennen: 0
    (vorher 336 / 126 Fahrer-Rennen bei Start 1972 / 1983). real 1 Wagen → Spiel ≥ 2: 1970er 40 → 14 %, 1980er
    22 → 14 % (`wagen-je-rennen.js 1970 1`). Meldungen je Rennen, Mittel 8 Saisons: 1958 +0,8 · 1972 −0,3 · 1983
    −1,35 (8 Sims; ohne Füller-Sperre −1,41 — die Sperre kostet nichts). Ticker-Parität 40/40.
    Das Defizit ab 1983 liegt NICHT an Ein-Wagen-Teams: je Konstrukteur (Saisons 2–8, 4 Sims) fehlen Brabham −17,
    Minardi −17, Tyrrell −15, Benetton −15, Ferrari −11, McLaren −8 Meldungen gegen real, Summe −177 — quer durchs Feld.
  - **Rest real 1 Wagen → Spiel ≥ 2 nach .63 (05.12.2026, 2 Sims × 8 Saisons, Starter gezählt):** Start 1972 90 von
    705 Team-Rennen (12,8 %), Start 1983 46 von 463 (9,9 %). Davon Cockpit-Soll 2 (Mischteams, > ⅓ der Rennen mit
    zwei Wagen) 66 / 35 — Ferrari 1973 [7/6], Ensign 1977/78 [8/9, 7/9], Hesketh 1976 [7/8], Osella 1984 [8/8],
    Toleman 1985 [6/7]; das Spiel stellt dort jedes Rennen zwei, weil das Wagen-Soll je Rennen aus ist
    (`WAGEN_SOLL_AKTIV=false`). Gewürfeltes Zweitwagen-Rennen an einer Strecke, wo real einer fuhr: 22 / 11 (gewollt,
    das „Wann" ist frei). Cockpit-Soll 1 ohne Zweitwagen-Rennen: 2 / 0. Werkzeug: Scratch-Variante von
    `wagen-je-rennen.js` mit `_cockpitSoll` und Fahrerrolle je Fall.
  - **Mischteams mit Zweitwagen-Plan (05.12.2026, Nutzer: zweiter Wagen nur in einem Teil der Rennen):**
    `_zweitwagenPlan` würfelt für Ein-Cockpit- UND Mischteams (real mal 1, mal 2 Wagen, nie 3+) die Zweitwagen-Rennen
    anteilig zum Saison-Soll, zuerst dort, wo laut Startplan mehr Teamfahrer melden, sonst nach Heimsog;
    `applyConstructorCarCap` deckelt außerhalb davon auf 1 (Werksfahrer vor Privatier, dann Pace). Teams mit 3+
    Wagen (Kundenwagen, Hesketh 1975 [6/4/4]) bleiben beim Ära-Deckel. Rest real 1 → Spiel ≥ 2: 12,8 → 10,7 %
    (Start 1972), 9,9 → 8,5 % (1983); übrig bleiben fast nur gewürfelte Zweitwagen-Rennen an Strecken, wo real
    einer fuhr (Mischteams 34 / 30, Ein-Cockpit 15 / 9) und 3+-Teams (28 / 0). Starter Spiel/real (Meldungen real
    inkl. DNQ, daher überall < 1): Mischteams 307/340 (0,90) und 498/575 (0,87), gleich den Teams mit stets 2 Wagen
    (1149/1270 = 0,90, 4803/5436 = 0,88). Meldungen je Rennen, Mittel 8 Saisons × 4 Sims: 1958 +0,8 → +0,05,
    1972 −0,3 → −0,6, 1983 −1,35 → −1,6 — die Mischteams verdeckten vorher einen Teil des allgemeinen Defizits.
    Ticker-Parität 40/40.
  - **Meldedefizit ab 1983 — Ursache und Fix (05.12.2026, Start 1983, Saisons 2–8, 2 Sims):** Je Sim fehlten 272
    Team-Meldungen gegen real (Team stellt weniger Wagen, als es real meldete). 255 davon: ein **Kaderfahrer meldet
    laut Plan nicht** — die reale Startzahl (`DRIVER_STARTS`) gilt für jeden Fahrer, egal in welchem Team er im Spiel
    sitzt. Beispiele (Werksfahrer, Plan 1–4 Rennen): Streiff @Lotus 1984 (real 1 Rennen im dritten Renault),
    Tarquini @Arrows 1987, Schlesser @Ligier 1988, Donnelly @Brabham 1989, Baldi @McLaren 1985, Morbidelli
    @Williams 1990. Sonst: Deckel 10, Kader zu klein 8. `enforceRegularDriverPerTeam` deckte nur EINEN Stammfahrer.
    Jetzt füllt es die Deckung je Rennen bis zum Cockpit-Soll auf (2; Mischteams nach `_zweitwagenPlan`; die
    Stammfahrer-Kaskade „darf ohne fahren" bleibt): fehlende Team-Meldungen 272 → 126, davon Plan 255 → 111.
    Meldungen je Rennen, Mittel 8 Saisons × 4 Sims: 1958 +0,05 → 0,0 · 1972 −0,6 → −0,3 · 1983 −1,6 → −0,4.
    Gegenprobe zum zurückgenommenen Fix v0.9.16.8 (1955 +3,6): Start 1952 → 1955 −2,8, Mittel 1952–59 −0,3, keine
    Aufblähung. real 1 → Spiel ≥ 2: 11,7 % / 9,4 % (vorher 10,7 / 8,5, im Rauschen). Ticker-Parität 40/40.
    Werkzeuge (Scratch): Ursachen je fehlendem realen Melder (Pool, anderes Team, Plan, Status) und je Team-Rennen
    mit weniger Wagen als real (Kader, Plan, Deckel).
    ⚠ **Messfalle:** „Reservepool 580 / nicht im Spiel 329" je Sim in der Melder-Sicht ist KEIN Defizit — es sind
    reale Fahrer, deren Platz im Spiel ein anderer hat (Spiel-Extra 1060). Netto zählt nur die Team-Sicht.
  - **Überschuss Saison 1959 bei Start 1958 (05.12.2026):** fortgesetzt 27,4 Meldungen je Rennen gegen real 20,5,
    frisch ab 1959 20,2. Fahrer mit realen Starts 1959 meldeten in beiden Fällen gleich oft (19,7 / 19,2); der
    Überschuss waren Fahrer OHNE reale Starts 1959 (7,7 gegen 0,6, davon Privatiers 3,2, Werksfahrer 4,5).
    Je Team fortgesetzt − frisch: Maserati +3,7 (Kunden-Kader von 1958 mit 18 Fahrern mitgeschleppt: Fangio, Chiron,
    González, Godia …), Lotus +2,5, Aston Martin +1,0, Cooper −1,3. Drei Ursachen, drei Fixes:
    (1) Privatiers ohne reale Meldung im neuen Jahr blieben im Kader → gehen beim Saisonstart in den Pool (bewährt,
    Besitzer, Lebenszeit, Heimrennen-Melder bleiben). (2) `markPrivateers` rangierte „real nicht gemeldet" wie volle
    Saison → Rang 0. (3) **Hauptursache:** `enforceIndyOnlySeats`/`enforceNationalityOnlySeats` ersetzen Fahrer NACH
    `assignPrivateerSchedules`; der Ersatz hatte keinen Plan, galt als Werksfahrer und bekam im Nachlauf von
    `applyTeamPresenceToPlans` das ganze Teamprogramm (Grid-Füller Sweikert p3 → Trintignant w9; Lotus 4,6 und
    Cooper 4,2 Werksfahrer-Meldungen je Rennen bei zwei Cockpits) → `_ersatzErbtPlan`. Nach (1)+(2) allein: 1959
    ≈ 26,5 (Streuung ±1). Mit (3): **1959 +7,3 → −0,2.**
    **Kehrseite:** die falschen Vollzeit-Werksfahrer verdeckten ein Defizit der 1950er/60er. Meldungen je Rennen,
    Mittel 8 Saisons × 4 Sims: Start 1952 −0,3 → −1,7 (1955 −4,1, 1956 −2,8), Start 1958 0,0 → −1,1 (1962 −3,1);
    1972 −0,3 und 1983 −0,4 unverändert. Ohne (1) liegen 1952/1958 bei −1,2 — (1) kostet höchstens 0,5.
    Team-Sicht ab 1952 (2 Sims): Plan-Lücken vor allem bei Maserati 1953–58 und Ferrari 1953/54, dazu „Kader zu klein"
    bei Ferrari, Mercedes, Vanwall, Lancia mit 3–10 realen Wagen — F1DB zählt Kundenwagen zum Konstrukteur, die
    Team-Sicht ist dort nur grob. Erfundene Meldungen 0, Ticker-Parität 40/40.
  - **Defizit 1950er/60er — reale Melder im Pool (06.12.2026):** Melder-Sicht (Start 1952 / 1958, 2 Sims × 8
    Saisons): fehlende reale Melder je Sim im Reservepool 333 / 386 (Schell 1956–59, Collins 1956/57, Siffert 1964/65,
    Amon, Bandini), in einem Team ohne Plan für das Rennen 281 / 270. Zum Saisonstart lagen Pool-Fahrer MIT realem
    Eintrag für 5–11 reale Meldungen je Rennen im Pool — in allen Epochen (1984–90 ebenso 6–10), ab 1983 füllten
    andere die Plätze, in den 1950ern/60ern blieb die Lücke offen. Der Schwanz-Füller ersetzte fehlende Rollen mit
    irgendeinem langsamen Pool-Fahrer, nie mit der Person selbst, und große Rollen gar nicht.
    Fix in `fillMissingTailEntries`: sitzt der reale Melder im Pool, fährt ER seine Rolle (auch volle Saison), ohne
    25-%-Auslass und Pace-Grenze, bevorzugt im realen Team aus SEASON_DATA (nur bis Cockpit-Soll, außer real 3+
    Wagen), sonst wie bisher bei einem kleinen Team; das Budget (reale minus geplante Meldungen) bleibt.
    Person selbst je Saison: Start 1952 19, 1972 10–11, 1983 0 (Feld dort voll). Meldungen je Rennen, Mittel 8
    Saisons × 4 Sims: 1952 −1,7 → +0,04 · 1958 −1,1 → +0,3 · 1972 −0,3 → +0,3 · 1983 −0,4 → −0,4.
    Erste Fassung ohne Platzgrenze im realen Team: 1972 +0,6 (Mass 1975 als dritter McLaren neben zwei
    Spiel-Werksfahrern). Streuung je Saison bleibt bei Start 1952 groß (1953 +2,3, 1955 −1,8). Erfundene Meldungen 0,
    Ticker-Parität 40/40.
    → **Streuung aufgeklärt (07.12.2026):** kein Rauschen, sondern ein Plus in FORTGESETZTEN Saisons (Startjahr ~0).
    Gegen reale WAGEN (`DRIVER_STARTS`-Summe; Messfalle geteilte Wagen: F1DB zählt Fahrer-Zeilen, 1955 24,2 gegen
    21,2 Wagen — die „−1,8" 1955 waren ein Messfehler) vorher fortgesetzt +1,6 … +3,0 je Rennen (Start 1950/1953/1956,
    8 Sims × 5). Ursache (scratch `streu2.js`–`streu4.js`, verloren; Meldungen je Rennen und Strecke in fortgesetzten Saisons misst `tests/mc-entries-dnq.js --saisons=N --strecken`; 1954 aus Start 1952): der Schwanz-Füller bringt die
    Saisonsumme schon aufs Ziel (166 bei Σ Grid 165), verteilt die realen Rollen aber nach Sog statt nach den realen
    Rennen (Spa 20 statt 14, Nürburgring 27 statt 23, Silverstone 23 statt 32); `fillGridEntries` füllte JE RENNEN auf
    (+15 → 181) und kann an übervollen Rennen nichts abziehen. Kleinrest `enforceIndyOnlySeats` +3,8 je Saison (0,5 je
    Rennen, nicht angefasst). Der zweite `applyTeamPresenceToPlans`-Lauf ist unschuldig (0 Änderungen).
    Fix: Grid-Füller mit Saisonbudget (Σ Ziel − Σ Meldungen), knappste Rennen zuerst. Nachher fortgesetzt 1950er −0,3 …
    +1,4 (meist ±1), Startjahre +0,4 / +0,8 / −0,5; 1960er (Start 1965) 1967–69 +1,2…+1,8 → −0,4…+0,5; 1970er/1980er
    unverändert im Rauschen (1975–79 −1,3…+0,6, 1985–89 −1,8…−0,4, DNQ gleich). Ticker 40/40. Rest: Silverstone 1954
    bleibt unter real (verteilt wie im Startjahr), die Verteilung der Rollen auf die Rennen ist nicht angefasst.
  - **Beobachtung:** Start 1958, Saison 1959 +7,4 Meldungen je Rennen über real, in .60 genauso (+7,5) — unabhängig
    von dieser Änderung.
  ⚠ **Messfalle:** `applyGuestMoves(i)` vor `simulateTraining` gehört zu jedem Rennwochenende (alle Spielmodi).
  `wagen-je-rennen.js` und `notnagel-waechter.js` ließen es aus (seit 02.12.2026 ergänzt) — ohne den Aufruf sieht man
  weder Gastzüge noch Debüts mitten in der Saison (die über `acquireSeatDriver` auch generieren können).

## Ewiger Privateer, Rückkehr nach Karriereende (Spielstände 1980–1988, 23.11.2026)

Spielstände des Nutzers `F1RPG_1980…1988_2026-11-20` (Downloads), Werkzeug: Stand laden (`sanitizeGameState` mit
`core.history` aus den Saison-Zeilen), Saisons weiterspielen.
- **Thackwell, ewiger Privateer:** Tyrrell-Privateer mit EINEM geplanten Rennen je Jahr, Vertrag bis 1981, 1982–85
  weiter im Team. Ursache: ohne Start keine Bewertung (`evaluateDriverPerformance` → null), die Vertragsschleife brach
  mit `return` ab. Erzwungener Fall (Vertrag 1985, kein fahrbares Rennen): jetzt „Nicht verlängert (ohne Einsatz)“ → Pool.
- **Rückkehr nach Karriereende:** `initReservePool` (jede Saison) kannte nur Feld + Pool; Zurückgetretene fallen beim
  Saisonwechsel aus dem Feld → galten als unbekannt → neu angelegt (Thackwell: Karriereende 1985, 1988 aktiv im Pool,
  neue ID `reserve-MIKETH-…`). Im Stand 1985 lagen **7** Zurückgetretene im Pool, nach einem Saisonwechsel 0; bis 1989
  keine Rückkehr. `autoAddNewDrivers`/`showNewDriversModal` prüften über `history[].drivers` — HEAVY, bei Lazy Loading leer.
- ⚠ **Messfalle Kurz-ID:** Rücktritts-Einträge echter Fahrer nur über `histId` abgleichen (Kurz-IDs mehrdeutig:
  JACKIE = Stewart und Oliver); frische `seasonRetirements` tragen die histId erst nach dem Archivieren.
- ⚠ **Messfalle Laden:** `sanitizeGameState` gibt abgelaufenen Verträgen beim Laden einen neuen (Thackwell 1981 → 1988).
  Wer den Privateer-Fall am geladenen Stand prüft, sieht ihn deshalb nicht — erzwingen.
- **Beobachtung:** zu Saisonbeginn 1–3 Fahrer mit Vertrag des Vorjahrs im Feld (Sitzfüller nach der Vertragsphase),
  werden zum nächsten Saisonende normal bearbeitet.

## Konstanz aus F1DB neu (Plan A, Schritt 1, 23.11.2026)

**Definition (Nutzer):** K = Anteil der Rennen ohne Ausreißer (K 95 = 5 %). Ausreißer = eigener Fehler-Ausfall
(Accident, Spun off, Spin, Stalled, Push start, Illegal start … = 1; Collision/Collision damage = 0,5) oder Einbruch
im Ziel (≥ 4 Plätze schlechter gegen die Teamkollegen als der Paar-Median der Saison). Werkzeug
`tools/build-consistency.js [Schwelle]` → `tests/output/konstanz-f1db.json`. Noch nicht im Spiel.

- **Team = Rennstall + Konstrukteur je Lauf** (`seasons-entrants-drivers.rounds`): race-results kennt nur den
  Konstrukteur, Werks- und Privat-Cooper der 1960er wären sonst Teamkollegen.
- **Paarweise:** jedes Paar mit eigenem Median (≥ 3 gemeinsame Zielankünfte), je Rennen Durchschnitt über alle
  Kollegen. Glättung Saison → Karriere → Feld mit je 10 Pseudo-Rennen.
- ⚠ **Messfallen (drei Fassungen):** (1) Fehler-Ausfälle immer zählen, Zielankünfte nur mit Kollegen → Ausfälle
  übergewichtet, 1970–89 „23 % Fehler-Ausfälle". (2) Ausfälle nur mit Paar-Median → de Cesaris 1987 = 0 Rennen
  (er und Patrese kamen kaum gemeinsam ins Ziel). (3) Nicht messbare Zielankunft als „normal" → 1950–69 41 % ≥ 90.
  **Gewählt:** Rennen zählt, wenn ein Kollege gestartet ist; nicht messbare Zielankünfte (5 020 von 15 073) bekommen
  die Feld-Einbruchquote 13,1 % als Erwartungswert. Der Rückfall auf den eigenen Saison-Median war zu ungenau
  (35 % der Rennen, Masten Gregory 1960 = 97) → gestrichen.
- **Ergebnis (Schwelle 4):** Feld-Mittel 78,5. Verteilung neu P5 63 · P50 78 · P95 89, 4 % ≥ 90 (alt 70 · 83 · 96,
  21 % ≥ 90). Korrelation alt ↔ neu nur 0,39: das alte Perzentil maß zu großen Teilen das Auto.
- **Je Ära (Median / Fehler-Ausfall je Rennen):** 1950–69 83 / 6,6 % · 1970–89 75 / 15,0 % · 1990–2009 77 / 13,5 %
  · 2010–25 83 / 4,5 %.
- **Proben neu (alt):** Hamilton 2015 94 (96) · Prost 1988 92 (98) · Verstappen 2023 89 (98) · Stewart 1969 89 (92)
  · Senna 1988 79 (88) · Norris 2024 80 (79) · Pérez 2023 86 (79) · Grosjean 2012 70 (58) · Villeneuve 1981 64 (74)
  · de Cesaris 1985 53 (71). Karriere unten: Katayama 54, de Cesaris 64, Diniz 64, Tambay 66; oben: Zhou 87,
  Russell 87, Kubica 87, Hulme 87, Piastri 86, Verstappen 86.
- ⚠ Die absolute Höhe hängt an der Schwelle. Endgültig erst nach Schritt 3 (dieselbe Messung auf simulierte Rennen).

**F1DB-Update v2026.19 → v2026.21 (24.11.2026, v0.9.21.47):** inhaltlich nur EIN neues Rennen (Las Vegas 2026, R21)
und eine Korrektur (1991 R10 Caffi DNQ → DNPQ). Startnummern und tödliche Unfälle unverändert; `data/konstanz.js`
137 Werte geändert. ⚠ **Messfalle Median:** die 2026er-Werte sprangen weit mehr, als ein Rennen erklärt — Piastri 86 → 75
(Einbrüche 2 → 5, obwohl Vegas-P3), Antonelli 77 → 70 (4 → 6), Russell 80 → 84 (4 → 3), Leclerc 81 → 85, Hamilton 94 → 91.
Ursache: der Einbruch wird gegen den MEDIAN der Paar-Abstände gemessen; ein Rennen mehr verschiebt den Median um 1–2
Plätze und mehrere alte Rennen kippen über/unter die Schwelle 4. Ältere Saisons: ± 1–2 über das leicht verschobene
Feld-Mittel der Glättung. → gelöst v0.9.21.48 (unten).
⚠ Versionssprung ≠ Rennzahl: v2026.19 → v2026.21 sind Datenstände, nicht zwei Rennen.

**Ruhigere Einbruch-Messung (24.11.2026, v0.9.21.48):** Normalabstand je Paar = Mittel der mittleren Hälfte (je Ende
round(n/4) weg; n 3–4 = Median), Einbruch gleitend statt Kante: Verlust 2 → 0, 4 → 0,5, 6+ → 1 (`RAMPE` 2; Nutzer:
„einzelne rennen dürfen nicht so ins gewicht fallen … je größer der platzunterschied desto eher“).
- **Stabilitätsprobe** (mit/ohne Las Vegas 2026, je 25 Fahrer 2026): Ø |Sprung| **2,0 → 0,8**, max **11 → 4**, Sprünge ≥ 4
  **7 → 1**. Der verbliebene: Lindblad 86 → 82 durch den eigenen Dreher — gewollt.
- Niveau kaum verschoben: Feld 78,5 → 79,3, Einbruchquote 13,1 → 12,1 %; Proben Verstappen 2023 89 → 92, Senna 1988
  79 → 82, Clark 1965 89 → 86, Piastri 2025 89 → 86, Norris 2024 80 → 82. Umrechnung `--spiel 1.6 84 30 95` bleibt.
- Abgleich (`1975 2015 10 3`, 2 Läufe): Σ|Abw.| 18,6 / 15,8 (vorher 16,2) — innerhalb des Laufrauschens (±2 je Gruppe).
  Streuung 0,96–1,13 (0,94–1,14) · Ticker-Parität 40/40 · langer Lauf: starkes / schwaches Drittel −3,28 / +0,62,
  Dominator DNF 15,4 %, trocken / teilw. / durchg. 0,724 / 0,681 / 0,690.
- **Gleitender Durchschnitt / frische Rennen schwerer: bewusst NICHT.** K gilt je Saison; ein Gewicht nach Rennfolge
  hieße, ein Unfall in R1 zählt weniger als in R22 — willkürlich. Über die Saisons glättet schon Saison → Karriere.

### Schritt 2/3: KONSTANZ_MODELL im Spiel einstellen (23.11.2026)

Code in `index.html` hinter `KONSTANZ_MODELL.aktiv = false` (Spiel unverändert); Messung per `SIMCORE_PATCH`
(`tests/output/konstanz-A3-patch.txt`). Werkzeug `tests/konstanz-abgleich.js` misst im Spiel wie `build-consistency.js`.

- **Teamkollegen-Messung staucht** (KPAAR/KFIX-Proben): alle K 50 → gemessen 75, alle K 100 → 88 (Sockel aus
  Fahrer-unabhängigem Zufall). Fahrer K 50 neben K 100: gemessen 72 / 89. Wer oft schwächelt, verschiebt den eigenen
  Paar-Median — das gilt in F1DB genauso. → Für die **wörtliche** Lesart (Nutzer) werden die F1DB-Werte umgerechnet:
  K = 84 + 1,6·(K_F1DB − 84), Grenzen 30–95 (`build-consistency.js --spiel 1.6 84 30 95` → `data/konstanz.js`).
- **Negativergebnis Pace-Abzug:** ein schlechter Tag als Pace × 0,7 oder × 0,4 machte keinen messbaren Unterschied;
  Schumacher 1995 mit K 0 landet Ø P6,1 statt P2,0 — gegen den Teamkollegen oft unter der Schwelle. Nur jeder dritte
  schlechte Tag war sichtbar. **Gewählt:** schlechter Tag = Platzverlust 4–9 (sicher sichtbar), der pauschale
  Zwischenfall `PLATZVERLUST` (20 % aller Fahrer) schrumpft auf 12 %.
- ⚠ **Messfalle Cache:** `_wochenendAusreisser` wurde anfangs nicht mit `_weekendForm` geleert → wiederholte Läufe
  desselben Jahres (und ein neues Spiel im selben Jahr) erbten die Würfel. Behoben an allen drei Leerstellen.
- ⚠ **Messfalle Patch:** im Objektliteral gewinnt der hintere gleichnamige Schlüssel — Einstellwerte müssen hinten
  angehängt werden, sonst misst man die Vorgaben.

| Variante | Dom. DNF | Dom. im Ziel Sieg/P2–3/P4+ | Dom. von vorn P4+ | Dom. startet P4+ | trocken / teilw. Sp. | starkes / schwaches Drittel | Punktefahrer |
|---|---|---|---|---|---|---|---|
| **real** | 16,2 | 55 / 28 / 17 | 12,8 | 22,2 | 0,733 / 0,643 | 0 / 0 | – |
| alt | 23,3 | 58 / 24 / 18 | 14,7 | 16,8 | 0,744 / 0,701 | −2,75 / +1,48 | 2,50 / +0,77 |
| A (Rauschen 3, Quali 5, Zwischenfall 5 %, Max 97) | 18,9 | 62,5 / 24 / 13,6 | 8,4 | 13,9 | 0,772 / 0,742 | −0,71 / +1,04 | 1,40 / +0,07 |
| A2 (5, 5, 10 %, Max 95) | 17,8 | 55,9 / 26,9 / 17,2 | 13,8 | 11,8 | 0,752 / 0,716 | −0,87 / +0,61 | 1,90 / +0,97 |
| **A3 (6, 7, 12 %, Max 95)** | **16,2** | 51,9 / 28,2 / 19,9 | 14,7 | 13,8 | **0,720** / 0,600 | −0,84 / +1,45 | 2,00 / +0,93 |

Alle mit Wochenendform 3/2 (statt 8/4), schlechter Tag ohne Pace-Abzug, Quali-Tag × 0,8, Fahrer-Unfallanteil 0,95,
`vakuum-batch.js --alle 5 2 --regen --quali`.

- **Streuung A3** (`streuung-feld.js`, Gruppen nach neuer Konstanz): < 80 **0,95** · 80–89 **1,09** · ≥ 90 **0,94** ·
  Spitze 1,09 · hinten 1,00 (alt 1,04 / 0,81 / 0,70 / 0,83 / 1,00). Die Hyper-Konstanz der Spitze ist weg.
- **Offen A3:** Quali-Einbruch 22 % (real 14), der Dominator startet zu selten von P4+ (13,8 statt 22 %); Abgleich
  unten weiter gestaucht (F1DB 62 → Spiel 76) und oben −5 (Grenze 95 bindet). Generierte Fahrer noch mit alter Formel.

**A4 = Vorgabe in `KONSTANZ_MODELL` (23.11.2026):** Auto-Form je Wochenende (beide Teamkollegen gleich, Quali ±7,
Rennen ±3) statt großer Fahrer-Form, Quali-Rauschen 5, Quali-Tag × 0,9.
- **Widerspruch Quali gelöst:** gegen den Teamkollegen soll die Quali stabiler (14 %), gegen das Feld der Dominator
  öfter hinten stehen (22 %). Nur Zufall, der beide Teamkollegen gleich trifft, kann beides. Negativ: Quali-Rauschen 9
  ohne jeden Quali-Ausreißer gab allein 20 % Quali-Einbrüche.
- **A4:** trocken / teilw. / durchg. 0,719 / **0,682 / 0,657** (real 0,733 / 0,643 / 0,683) · Dominator von P4+
  33 / 31 / 35 % (real 32 / 37 / 32) · startet von P4+ 15,5 % (22) · DNF 20,6 % · Punktefahrer 2,37 / +1,43 ·
  Streuung alle Gruppen 0,90–1,05. Abgleich mit den Vorgaben: F1DB 63 → 71 · 73 → 77 · 78 → 79 · 84 → 82 · 91 → 86;
  Quali-Einbruch 16 %, Renn-Einbruch 16 %, nach Quali-Einbruch 36 %. ⚠ 2 Läufe je Jahr: Laufrauschen ≈ ±1 Pp.
- **Generierte Fahrer:** reale Konstanz hängt kaum an der Pace (Korrelation 0,20; Median 74–76, ab Pace 90 81) →
  `generierteKonstanz`: Ära-Median (wörtlich: 1950er 82, 1970er 70, 1990er 70, 2010er 84) + 0,6 je Pace-Punkt über 85,
  SD 12. ⚠ **Dauerlauf-Falle:** mit festem Median 75 und der alten Junior-Formel (`makeFeederDriver`: Pace −12…+8)
  sank der Feld-Median nach dem Datenende von 81 auf 68 (2031); mit Ära-Median und neuer Junior-Formel 75–81.
- **Alle acht Stellen**, die `PACE_RATINGS[2]` als Konstanz setzen, laufen über `konstanzFuer` (Spielstart,
  Saisonwechsel, Laden ×2, Einsetzen, Reserve-Pool ×2, neuer Fahrer) — sonst überschrieb der alte Wert den neuen.
- Ticker-Parität 40/40 mit und ohne Modell. Der schlechte Tag wird im Ticker als Fahrfehler erzählt (Dreher, Ausritt,
  Verbremser) — reine Darstellung, ein Sprung wie beim Boxenstopp.

**Langer Lauf v0.9.21.44 (Modell an, 23.11.2026):** `tests/lauf-vakuum-lang.cmd` = `vakuum-batch --alle 2 5 --regen
--quali`, 38 Saisons × 5 Läufe, Laufzeit ≈ 1 Minute (nicht 20–30). Trocken / teilw. / durchg. **0,725 / 0,666 / 0,699**
(real 0,733 / 0,643 / 0,683) · Dominator DNF 17,0 % · von vorn 58 / 26 / 16 (real 64 / 21 / 14) · von P4+ 28 / 32 / 40
(real 25 / 31 / 44) · startet P4+ 17,6 % (22,7) · Punktefahrer 1,90 / +1,21 · ▶ **offen: starkes Drittel −3,94 Pp**
(Betrag 6,52), schwaches +0,42. Im kurzen Lauf A4 waren es −1,55 — der kurze Lauf unterschätzte die Lücke.

**Starkes Drittel: alt oder neu? (24.11.2026, je langer Lauf 38 × 5)** — die Lücke ist überwiegend ALT:

| Variante | starkes / schwaches Drittel | Punktefahrer | trocken / teilw. / durchg. | Dom. DNF · Sieg im Ziel |
|---|---|---|---|---|
| **real** | 0 / 0 | – | 0,733 / 0,643 / 0,683 | ≈ 16 % · 55 % |
| altes Modell (`aktiv:false`) | −3,25 / +0,40 | 1,63 / +0,62 | 0,741 / 0,651 / 0,666 | 22,6 · 54 |
| v0.9.21.45 | −3,94 / +0,42 | 1,90 / +1,21 | 0,725 / 0,666 / 0,699 | 17,0 · 53 |
| + `punkteGrenze` (schlechter Tag fällt höchstens auf den letzten Punkteplatz) | **−2,42 / −0,06** | 1,84 / −0,53 | 0,766 / 0,722 / 0,726 ✗ | 17,9 · 51 |
| + Grenze, Rauschen 8 | −3,68 / +0,45 | 1,82 / +0,06 | 0,745 / 0,680 / 0,707 | 17,3 · 49 |
| + Grenze, Rauschen 10 | −4,39 / +0,51 | 1,54 / +0,18 | 0,720 / 0,661 / 0,666 | 17,3 · 47 |

- **Negativergebnis:** jede Stellschraube am schlechten Tag tauscht Punkte des starken Drittels gegen die Feldordnung.
  Die Grenze schließt die Lücke zur Hälfte, macht aber die Rennen zu geordnet; mehr Rauschen dagegen nimmt den Gewinn
  wieder weg. Das neue Modell verschlechtert das starke Drittel nur um ≈ 0,7 Pp.
- → Ursache vermutlich bei der Spreizung der Teamstärken (BEFUNDE 24.09.2026: Punkteanteil der Drittel hängt an der
  Teamstärken-Spreizung), eigenes Thema. `punkteGrenze` bleibt als Schalter (`false`) im Code.

**Unbeständige Fahrer zu gleichmäßig — Unfälle nach (1 − K)^e (24.11.2026)** (`konstanz-abgleich.js 1975 2015 10 3`):
- **Negativergebnis steilere Umrechnung unten** (`--spiel … sUnten`): Steigung 1,6 / 2,2 / 2,8 unter dem Drehpunkt →
  Gruppe F1DB 62,5 misst 74,8 / 75,1 / 73,7. Die Messung sättigt: wer in > 50 % der Rennen schwächelt, verschiebt den
  eigenen Paar-Median, Einbrüche werden unsichtbar. Real kommen niedrige Werte über eigene UNFÄLLE (de Cesaris 1985: 3/6).
- **`unfallExponent` e:** P(eigener Unfall) = U · (1 − K)^e / Feld-Mittel((1 − K)^e), Ära-Summe bleibt.

  | e | < 70 (F1DB 62,5) | 70–75 (73,4) | 76–81 (78,4) | 82–87 (84,1) | ≥ 88 (90,9) | Σ\|Abw.\| |
  |---|---|---|---|---|---|---|
  | 1 (bis .45) | 75,1 | 79,9 | 79,4 | 83,4 | 85,5 | 26,3 |
  | **2** | **67,6** | 78,6 | 81,1 | 82,9 | **88,8** | **16,2** |
  | 3 | 65,1 | 80,0 | 82,1 | 84,2 | 85,9 | 17,9 |

- **Langer Lauf e = 2:** starkes / schwaches Drittel **−3,36 / +0,11** (e 1: −3,94 / +0,42) · Dominator DNF **16,4 %** ·
  im Ziel 51 / 26 / 24 (real 55 / 28 / 17) · von vorn P4+ 18,9 % (14,2) · trocken / teilw. / durchg. 0,721 / 0,664 /
  0,658 · Punktefahrer 2,01 / +1,06. Streuung (`streuung-feld.js`) 0,94–1,14. Ticker-Parität 40/40. → **Vorgabe e = 2.**

**Hebt Erfahrung die Konstanz? (25.11.2026, `tests/konstanz-karriere.js`, F1DB-Messung v0.9.21.48)** — ja, mäßig, vor
allem über weniger eigene Unfälle. „eigen“ = Abweichung vom Karriere-Mittel desselben Fahrers (≥ 3 Saisons à ≥ 5 Rennen):

| Karrierejahr | 1970–89 K / Fehler-Pp | 1990–2009 | 2010–26 |
|---|---|---|---|
| 1 | −0,2 / −0,8 | −3,2 / +4,8 | +2,1 / +0,1 |
| 2 | −4,8 / +5,0 | −4,2 / +4,4 | −1,7 / +1,1 |
| 3 | −0,5 / +0,7 | −2,9 / +2,9 | −0,2 / +0,3 |
| 4–5 | +0,9 / −1,1 | −2,6 / +2,7 | +0,5 / −0,5 |
| 6–8 | −1,0 / +0,6 | +2,4 / −2,8 | +1,3 / −1,1 |
| 9–12 | +1,7 / −0,8 | +2,2 / −2,2 | +1,4 / −0,9 |
| 13+ | −0,1 / +2,2 | +0,8 / −2,0 | −0,5 / −1,1 |

- Spanne Neuling → Routinier: **1990–2009 ≈ 6 Punkte** (Unfälle 17,9 → 9,4 % der Rennen im Feld), 1970–89 ≈ 3–5,
  **2010–26 ≈ 3** (Unfälle durchweg 3–6 %). 1950–69: zu wenige Fahrer (n 2–40 je Stufe), nicht deutbar.
- **Kein Abbau im Alter messbar:** nach Alter (bis 38+) keine Stufe unter −1 außer ≤ 22 (1990–09 −5,4, 1970–89 n 2).
  Erfahrung wirkt also über Karrierejahre, nicht über das Alter. ⚠ Auslese: wer im Alter abbaut, fliegt — unsichtbar.
- **Negativ / Rauschen:** Folgejahr-Δ desselben Fahrers (alle Ären) springt ± 2–4 im Wechsel (1→2 −2,5 ± 1,4,
  2→3 +2,5 ± 1,2, 6→7 +3,4, 7→8 −2,5), Summe über 10 Jahre ≈ 0 — einzelne Saisonwerte sind zu verrauscht dafür.
- ⚠ **Messfalle:** der Einbruch ist relativ zum Teamkollegen (reifen beide, hebt es sich auf) — sichtbar ist vor allem der
  absolute Teil, die eigenen Unfälle. Das Feld-Mittel je Karrierejahr ist durch Auslese verzerrt (1990–09 Feld 74 → 80).
- **Umgesetzt v0.9.21.49 (`konstanzReife`, `erfahrungsAbzug`):** ohne Saisonwert in `data/konstanz.js` gilt reifer Wert
  `_kReif` − S·(6 − Karrierejahr)/5 (S 4 bis 2009, 2 ab 2010; ab Jahr 6 null). Generierte Fahrer würfeln den reifen Wert.
  Reale nach dem Datenende: Karrierewert + mittlerer Abzug ihrer gemessenen Saisons — nach Karrierejahr, nicht nach Alter
  (Alter zeigt keinen Effekt). `tests/konstanz-dauerlauf.js 2024 12 8` (Median mit Cockpit):

  | | 2024 | 2027 | 2030 | 2033 | 2035 |
  |---|---|---|---|---|---|
  | Feld alt → neu | 84 → 84 | 80 → 84 | 78,5 → 84 | 79 → 84 | 80 → 83 |
  | reale Fahrer alt → neu | 84 → 84 | 80 → 84 | 72,5 → 84 | 68 → 84 | **63 → 85** |
  | generierte alt → neu | – | 84 → 81 | 84 → 81 | 84 → 82 | 84 → 82 |

  ⚠ **Gefundener Fehler:** der „Rost“ (−1,5/−2,5 je Jahr Abstand zum letzten Pace-Datum) traf nach dem Datenende JEDEN
  realen Fahrer jedes Jahr — der Abstand ist beim Durchfahren ≈ 1, und hinter dem F1DB-Karriereende gilt −2,5. Jetzt
  Rost nur über ein Jahr hinaus. Neulinge im Dauerlauf 77–81, Jahr 6+ 84. ⚠ Messfalle Dauerlauf: ohne Rennen kein Debüt
  (`getF1DebutYear` aus Starts) → jeder generierte Fahrer bliebe Karrierejahr 1.
- **Pace nach dem Datenende (26.11.2026, eingebaut v0.9.21.50):** derselbe Abstands-Fehler wie bei der Konstanz. Jeder
  reale Fahrer verlor nach 2025 jedes Jahr max(4,0; Altersrate) Pace als „Rost“ (Abstand ≈ 1, F1DB-lastYear = Datenende →
  „Karriereende überschritten“), dazu PACE_CAREER_DECLINE über `developDriverPace`. Jetzt bei offener Karriere (reicht bis
  ans Datenende): Rost nur über ein Jahr hinaus, Altersrate wie beim generierten Fahrer auf Pace UND Potenzial.
  Dauerlauf 2025, 11 Saisons, 2 Sims (Sim 1, Pace/Potenzial), vorher → nachher:

  | | 2026 | 2028 | 2030 | 2032 |
  |---|---|---|---|---|
  | Verstappen (28) | 94 → 95 | 86 → 87 | 80 → 75 | 62 → 58 (Alter 35) |
  | Piastri (24) | 94 → 94 | 90 → 96 | 86 → 93 | 82 → 85 |
  | Russell (27) | 82 → 81 | 74 → 75 | 69 → 58 (2030, 32 J.) | – |
  | Top-5-Ø Feld | 87,8 → 88,2 | 87,4 → 89,7 | 92,5 → 93,5 | 94,2 → 94,7 |

  Bis ~31 jetzt −2,2/Jahr (nur Karriere-Verfall), danach kommt die Altersrate dazu (Verstappen 33–36: −5 bis −9/Jahr).
- **Reale Referenz: Pace-Δ desselben Fahrers zum Folgejahr** (PACE_RATINGS, nur wer im Folgejahr noch Elo hat), Ø ± SE:
  Alter 18–22 / 23–25 / 26–28 / 29–31 / 32–34 / 35–37 / 38+: 1980–2009 +2,5 / +1,8 / +1,2 / −1,0 / −0,7 / −1,8 / −3,9,
  2010–25 +3,5 / +0,5 / −0,3 / −0,6 / −6,7±2,2 / +1,0 / −7,1 (n 15–63, laut). Karrierejahr 6–8 / 9–12 / 13+: 1980–2009 −1,1 /
  −1,5 / −3,3, 2010–25 −2,2 / −1,2 / −5,6. ⚠ Messfalle in beide Richtungen: wer abbaut, fliegt raus (kein t+1, Δ zu gut);
  der Peak-Bezug in `pace-kurve-real.js` (2,95/Jahr nach dem Peak) misst Regression zur Mitte mit (Peak = Maximum einer
  verrauschten Reihe, Δ zu schlecht). Das Spiel (−2,2 ab Karrierejahr 5, plus Altersrate) liegt am steilen Rand — für
  generierte UND reale Fahrer, eigenes Thema.
- **Beobachtung Spielstart im letzten Datenjahr:** `initFromYear(2025)` nimmt SEASON_DATA, nicht PACE_RATINGS — Antonelli
  60/65 statt 75/81, Hadjar 60/65 statt 58/73, Bearman 61/67 statt 74/74. Danach gibt es keinen PACE_RATINGS-Eintrag mehr,
  die Rookies 2025 starten also mit dem Startwert in die Zukunft. Nicht untersucht.
- **Abzug für verpasste Rennen gestrichen (28.11.2026, v0.9.21.51; Nutzer: „wer nicht da ist, macht nichts falsch“):**
  der Saisonstart zog in Jahren MIT Elo-Eintrag −2,5 Pace / −1,5 Konstanz × Anteil verpasster Rennen ab (unter 85 %
  Teilnahme). Betroffen 1963 von 3287 Fahrer-Saisons, Ø −1,9 Pace; je Jahrzehnt 1950er 950 · 60er 404 · 70er 290 ·
  80er 109 · 90er 101 · 2000er 60 · 2010er 32 · 2020er 17. ⚠ In den 50ern zählt das Indy 500 als Rennen → fast jeder
  Europäer lag unter 85 %. Senna 1994 jetzt 78 (Elo) statt 76. Rost bleibt für Jahre ohne Elo-Eintrag.
- **Pace-Daten gedämpft zum Feld-Schnitt statt zum eigenen Niveau (28.11.2026, eingebaut v0.9.21.52 als Variante B, siehe unten):** `tests/normalize-elo.js`
  `pace = Elo-Pace × min(1, Rennen/20) + Feld-Schnitt × Rest`. Senna 1994 (3 Rennen, 3 Poles) 78 statt Vorjahr 92,
  Clark 1968 (1 Rennen, Pole + Sieg) 76 statt 90. Die Grenze 20 dämpft auch volle Saisons (2871 von 3059 Fahrer-Saisons
  darunter). Pace-Streuung (SD der Fahrer mit ≥ halber Saison) und Ø Bester je Jahrzehnt: 1950er 4,6 / 85,5 · 60er
  6,5 / 87,9 · 70er 9,5 / 94,3 · 80er 10,6 / 95,5 · 90er 11,8 / 96,5 · 2000er 13,0 / 97,6 · 2010er 15,6 / 97,9 · 2020er
  15,8 / 98,0 — wächst mit der Saisonlänge (8,9 → 21,8 Rennen), ist also zum großen Teil Messartefakt. ⚠ Die frühe
  Balance (Punktefahrer, Auto-Gewicht, Chaos-Rennen) ist auf diese gestauchte Skala abgestimmt.
- **Neubau PACE_RATINGS, drei Varianten (28.11.2026, B eingebaut v0.9.21.52):** `normalize-elo.js` reproduziert den alten
  Stand (`--alt`: 2 von 3287 Pace- und 5 Auto-Werte weichen ab, F1DB-Updates). A = alt; **B = Prior eigenes Vorjahr** (Feld-
  Schnitt nur ohne Vorgeschichte), Grenze 20 Rennen; C = B + voll ab halber Saison (`--halbe`). Spiel: `vakuum-batch --alle 5`
  (15 Saisons × 8, je Variante einmal, `SIMCORE_PACE`):

  | | A | **B** | C |
  |---|---|---|---|
  | Senna 1994 / Clark 1968 | 78 / 76 | 96 / 98 | 96 / 98 |
  | SD 1950er / 2020er | 5,9 / 15,8 | 8,0 / 16,0 | 11,8 / 16,1 |
  | Stammfahrer ≥ 97, 1950er / 60er | 0 / 0 % | 1,4 / 8,2 % | 17,7 / 24,6 % |
  | Punktefahrer |Δ| | 1,19 | 1,14 | 1,51 |
  | Spearman | 0,823 | 0,826 | 0,833 |
  | starkes Drittel |Δ| Pp | 4,79 | 3,47 | 3,73 |
  | Ø Rangabweichung | 6,34 | 6,31 | 6,19 |

  Spielwerte nah beieinander (teils Rauschen). C verworfen: Sättigung, 1965 fünf Fahrer gleichauf 98. ⚠ **Messfalle:** die
  Dämpfung war die einzige Bremse an der Spitze; schon im alten Stand ab 2000 11–20 % der Stammfahrer auf 97–98.
  ⚠ Korrigiert (28.11.2026, unten): Ursache ist NICHT der Schnitt inkl. Einmal-Starter (verschiebt nur ±50 Elo), sondern
  die mit der Rennzahl wachsende Elo-Streuung. Negativergebnis: weiche Obergrenze (tanh ab 88) ändert nichts (Rohwerte liegen weit darüber).
  Prüfpunkt Spiel: Senna 1994 im Lauf ab 1993 96/98 statt 76.
- **Saison-Skala statt Rohstreuung (28.11.2026, eingebaut v0.9.21.53; Nutzer: „künstlich eine Ära zu fixen wäre falsch“):**
  Elo-Streuung der Stammfahrer (≥ halbe Saison) wächst mit den Rennen je Saison: Bester − Median 1950er 288 · 60er 264 ·
  70er 272 · 80er 324 · 90er 445 · 2000er 376 · 2010er 445 · 2020er 463 Elo; P90 − Median 139 / 167 / 149 / 212 / 215 / 188 /
  278 / 270. Stammfahrer-Median − Schnitt aller Einträge nur +37 … −26. Neu in `normalize-elo.js`: je Saison (Elo − Median
  der Stammfahrer) / robuste SD (IQR/1,349) × Referenz-SD (Median aller Jahres-SDs), ebenso fürs Potenzial (race_elo);
  voll bewertet ab der halben Saison. Eine Regel für jede Saison. SD / Median / Anteil ≥ 97 je Jahrzehnt, B → neu:
  1950er 8,0/75,0/1,4 % → 10,8/76,5/6,1 % · 80er 12,3/73,4/9,2 % → 10,2/76,2/7,3 % · 2010er 15,8/76,3/20,2 % → 9,9/75,9/4,6 % ·
  2020er 16,0/74,7/18,5 % → 10,5/76,5/5,0 %. Anteil ≥ 95 (Stammfahrer, 16 Jahre ab) 1950/1980/2010: B 6/17/26 %, neu 12/9/7 %.
  Ohne die halbe-Saison-Regel (nur Saison-Skala) blieb ein Gefälle: SD 7,0 (50er) → 10,4 (2020er), Bester 89,5 → 97,3.
  Spiel `vakuum-batch --alle 5` (15 × 8), B → neu: Punktefahrer |Δ| 1,14 → 1,03, Spearman 0,826 → 0,834, Rang 6,31 → 6,25,
  starkes Drittel |Δ| 3,47 → 4,51 Pp, Dominator-Siege im Ziel 53,9 → 58,1 % (real 55,0) — im Rauschen, kein klarer Verlust.
  Größter Eingriff modern: SD 16 → 10. Beispiele 2025 B → neu: Verstappen 96/98 → 96/96, Norris 98/98 → 95/95, Russell
  98 → 97, Antonelli 75/81 → 77/77, Hadjar 58/73 → 70/74.
- **Generierte Zukunft: zu WENIG Spitze, Median driftet (28.11.2026, Beobachtung, nicht untersucht):** Lauf ab 2025, 16
  Saisons × 3, Stand B und neu gleich: ab 2035 kein Fahrer ≥ 95 (Potenzial ≥ 95 ab 2034 0 %), Median 71 (2030) → 84 (2040),
  SD 14 → 8–10. Ziel nach derselben Regel wie real: Median ≈ 76, SD ≈ 10, 5–10 % ≥ 95. Verdacht: Junior-Umrechnung
  (Tramnitz/Dürksen-Punkt) und Fahrerentwicklung.
- **Erfundene Karrieren aus echten (28.11.2026, eingebaut v0.9.21.54):** Ursache der Zukunft oben: `generateDriver` würfelte
  Neulinge mit Potenzial 75–94 gleichverteilt (Pace 12–17 darunter), Erfahrene 72–86 — nie ≥ 95, Mittel 84,5. Echte
  Debütanten (375, ≥ 3 Saisons, Debüt ≤ 2020) auf der Saison-Skala: Debüt-Pace Median 71 / P90 76, Karriere-Spitze Median
  75 / P75 85 / P90 97, 10,7 % ≥ 95. Jetzt eine Regel (`zieheEchteKarriere`): Pace-Verlauf + Spitze eines echten Fahrers
  (217 Vorlagen: Debüt als Stammfahrer ≥ 5 Rennen, Debüt ≤ 2020), mit Vorhersage z und Güte rho verschoben. Junioren
  oben: z aus der Junior-Elo, rho 0,39 (Spearman Junior-Elo ↔ echte Spitze 0,37, n 21). Offene Karrieren am Datenende
  (≤ 4 Elo-Jahre): Pace im Karrierejahr (rho 0,60 im 1. Jahr, 0,77 im 2.) + Junior-Elo, einmal je Spielstand.
  Ziehung (4000×): Neuling Spitze Median 74 / 14 % ≥ 95 · Tramnitz (z 1,36) 85 / 28 % · Dürksen 85 / 30 % · Antonelli
  (77, z 1,25) 97 / 54 % · Bearman 92 / 39 % · Hadjar 77 / 11 %. Lauf ab 2025 × 6: Antonelli Potenzial 91–98, Bearman meist
  94–98, Hadjar 69–85.
  ⚠ **Messfalle doppelte Auslese:** die echten Debütanten sind schon ausgelesen. Zogen alle Junioren „oben“ aus ihnen,
  wählten die Teams noch einmal → Cockpit-Feeder 2029 Potenzial-Median 98, Feld-Median 87 (2031). Fix: erst würfeln, OB
  F1-Kaliber (real 34 % des oberen Viertels; logistisch in z: untere Hälfte 26 %, obere 42 %, n 47 → logit −2,45 + 1,3·z,
  `FEEDER_ELO[6]`), sonst Band 50–57. Folgefehler: das Band füllte die Nachwuchs-Quote des Pools (MIN_YOUNG_TALENTS 15) →
  kein generierter Nachwuchs, Feld-Median 2034 auf 57; jetzt zählt `feederBand` nicht mit.
  Dauerlauf (`tests/feld-verteilung-dauerlauf.js 2025 16 3`), vorher → nachher: Median 2030 72 → 75, 2035 71 → 80, 2040 84 →
  76; ≥ 95 2035 0 → 15 %, 2040 0 → 5 %; Maximum 2036 89 → 97; SD 2040 10,5 → 10,4. Rest: 2031–2037 Median 78–80 und
  22–26 % ≥ 90 (real 14–20 %) — generierte Neulinge im Cockpit Potenzial-Median 86–92, also wieder Auslese aus dem Pool
  (15 Kandidaten aus der ausgelesenen Verteilung). Historisch (`vakuum-batch --alle 5`): Punktefahrer |Δ| 1,03 → 1,17,
  Spearman 0,834 → 0,828, Rang 6,25 → 6,38 — im Rauschen.
- **Pool-Auslese und Spielstart im letzten Datenjahr (28.11.2026, eingebaut v0.9.21.55):** (1) generierter Nachwuchs im
  Reserve-Pool würfelt jetzt F1-Kaliber wie die Junioren (`NACHWUCHS_KALIBER` 0,34), sonst Band 50–57; die Mindestzahl
  zählt nur Kaliber (15 × 0,34 ≈ 5). (2) `initFromYear` übernimmt PACE_RATINGS des Startjahrs (vorher SEASON_DATA-Schätzung
  − Lücke: Start 2025 Antonelli 60/65, in 1 von 6 Läufen sofort weg). Dauerlauf `feld-verteilung-dauerlauf.js 2025 16 3`,
  .54 → .55: Median 2031 78 → 75, 2035 80 → 77, 2040 76 → 72; ≥ 90 2033 25 → 26 %, 2035 26 → 13 %, 2040 14 → 8 %; ≥ 95 2035
  15 → 1 %, 2040 5 → 3 %; generierte Neulinge im Cockpit Potenzial-Median 86–92 → 72–75 (echte Debütanten 74). Rest: 2029–2033
  26–32 % ≥ 90 — die echte Kohorte (Piastri, Antonelli, Bearman …) auf dem Höhepunkt; 2036–2040 Spitze eher knapp (≥ 90
  7–10 %, ≥ 95 3–7 %; real 14–20 / 7–12 %). Antonelli ab 2025 × 6: Start 77/77, alle sechs Läufe im Feld, Potenzial 77–98.
  Historisch (`vakuum-batch --alle 5`): Punktefahrer |Δ| 1,15, Spearman 0,834, Rang 6,23 (vorher 1,17 / 0,828 / 6,38);
  `ticker-paritaet --alle 10` erfüllt. ⚠ Pool wächst durch Band-Nachwuchs (2036 587 statt ~470), Altersgrenze hält ihn.
- **Junior-Elo: Wiederholer-Fehler — warum Tramnitz und Dürksen so stark standen (29.11.2026, eingebaut v0.9.21.56):**
  Die Junior-Elo wird über die Jahre weitergetragen, gezählt wird die beste Einzelsaison je Serie. Eine zweite Saison in
  derselben Serie liegt deshalb im Schnitt höher, ohne dass mehr Fahrer in die F1 kommen (Fahrer mit beiden Saisons,
  ≥ 8 Rennen; Elo 1. → 2. Saison, F1-Quote): F2 1508 → 1600, 22 → 26 % · F3 1493 → 1560, 10 → 10 % · FRECA 1513 → 1625,
  5 → 3 %. Der Zuwachs ist Erfahrung, kein Talent. Tramnitz' bester Wert war seine zweite FRECA-Saison (2023, 2098), Dürksen
  holte seinen in der zweiten F2-Saison. Antonelli dagegen kam schon im ersten FRECA-Jahr auf 2064. Dazu standen
  Junior-Saisons 2026 in den Daten, die es im Spiel noch nicht gibt.
  Fix: Standard `--erfahrung abzug --bis 2025`. Jede Folgesaison verliert den mittleren Erfahrungszuwachs ihrer Serie (bis
  2025: F2 S2 +42 / S3 −22, F3 +82 / +52, FRECA +102 / +18, EFO +56 / +112, GB3 +42 / +88, EC3 +72 / −60), gewichtet mit
  n/(n+10). Vergleich roh / abzug / nur erste Saison je Serie: AUC F1-Aufstieg 0,93 / 0,92 / 0,87 · Spearman Elo ↔ echte
  Karriere-Spitze 0,37 / 0,50 / 0,62 (n 21 bzw. 20, ±0,2 Rauschen) · Tramnitz z 1,39 / 1,03 / 1,09 · Dürksen 1,54 / 1,45 /
  1,28 · Dunne 1,16 / 1,29 / 1,48. „Erste“ sagt die Spitze am besten voraus, verliert aber Fahrer ohne volle Erstsaison
  und trifft den Aufstieg schlechter. Neu: FEEDER_RHO 0,39 → 0,52, logit −3 + 1,6·z. FEEDER_ELO: Tramnitz 81/76 → 74/70
  (F1-Kaliber 38 → 26 %), Dürksen 87/77 (41 → 37 %), Antonelli z 1,25 → 1,40, Bearman 1,18, Hadjar 0,82.
  Dauerlauf (`feld-verteilung-dauerlauf.js 2025 16 3`), .55 → neu: ≥ 90 2029–2033 26–32 → 21–26 %; 2036–2040 7–10 →
  8–14 %; Median 73–81 (2029 81, sonst 71–77), SD 11–15, ≥ 95 2–8 %.
  **Negativergebnis Alter:** Geburtsjahre für 463 von 466 Junioren (`tools/junior-geburtsjahre.js`: FEEDER_DRIVERS 144,
  F1DB 26, Wikipedia-Infobox 293; Alter in der ersten Junior-Saison meist 16–20). Alter in der besten Saison zusätzlich zur
  Elo (Pool bis 2023, n 189): AUC 0,923 → 0,925, Likelihood-Gewinn 0,2 (nötig ≥ 1,9), Koeffizient sogar +0,10 je Jahr.
  Roh sind F2-Aufsteiger jünger (21,3 gegen 22,6 J.), aber das erklärt die Elo schon. An der Karriere-Spitze (n 21):
  Spearman Alter 0,29, Elo 0,50, um Elo bereinigtes Alter 0,12 (Rauschen). Das Alter kommt deshalb nicht in die Werte.
  Tramnitz war in seiner besten Saison 19 (FRECA-Schnitt 19,3), Dürksen 22 (F2-Schnitt 22,6), also nicht auffällig jung.
- **Rost real: klein und nach ~12–16 Rennen weg (29.11.2026, `tests/rost-real.js`, eingebaut v0.9.21.57):** Pause = Monate
  zwischen letztem Rennen davor und erstem danach (Winter ≈ 3–5). (A) PACE_RATINGS, Rückkehrjahr ≥ halbe Saison, minus
  Altersverlauf ohne Pause: Winter ≤ 6 Mon. −0,1 (n 1124) · 6–11 +0,3 (235) · 11–18 −1,1 ±0,9 (48) · 18–30 −1,2 ±1,9 (18) ·
  30–54 −2,6 ±2,1 (10; Schumacher 2006→2010 −4, Brabham 1990→94 −6) · Kubica 2010→2019 −29 (Verletzung, Sonderfall).
  Im 2. Jahr zurück keine weitere Erholung (±1). Spiel heute: −2,5 je Jahr Abstand, nach dem echten Karriereende −4,
  dauerhaft (nur developDriverPace holt zurück) — Schumacher-Fall im Spiel ≈ −8 + Alter statt −4.
  (B) Quali-Rückstand auf den Teamkollegen ab 1983 (⚠ unnötig: Quali-Zeiten gibt es ab 1950 zu ≥ 93 %, siehe (C) unten), Rennen nach der Rückkehr minus eigener Wert in Rennen 17–40: Pausen
  bis 18 Mon. im Rauschen (±0,1 %). 18–30 Mon. (n 9): Rennen 2–12 +0,3 bis +0,6 %, Rennen 13–16 weg; 30–54 (n 4) +0,5 bis
  +0,85 %, nach 16 Rennen noch +0,5. Erfahrung (Pause > 6 Mon. gegen Winter): ≤ 30 Starts davor ~+0,2 % über 8 Rennen
  (Winter 0), 31–100 ~+0,15, > 100 Starts kein Rost (n 21). ⚠ Messfallen: nur wer zurückkam (Auslese der Guten); kleine
  n ab 18 Monaten; Jahreswert mittelt die Rost-Rennen mit ein.
  Eingebaut (Nutzer: Biologie setzt an, Routine baut ab): `rostPruefen` ab 12 Monaten seit dem letzten Rennen
  −2,0 Pace je Pausenjahr darüber (max 6; Start ≈ doppelter Jahreswert, weil der Jahreswert die Abbau-Rennen mittelt)
  × Erfahrung (≤ 30 Starts 1, ≤ 100 0,75, sonst 0,5 — 0,5 statt der gemessenen ~0 als Annahme, n 21; Erfahrungsfaktor entfernt 20.12.2026 (8)), Konstanz × 0,6 (nicht
  gemessen). `rostNachRennen` gibt je gefahrenem Rennen 1/14 zurück (1950er mit 7–8 Rennen: zwei Saisons). Gilt jetzt auch
  für generierte Fahrer (vorher gar kein Rost). Weg: der alte Dauer-Abzug −2,5 je Jahr Abstand (auch für Durchfahrende
  ohne Jahreswert) und der Konstanz-Rost am Saisonstart; der Verfall −4/Jahr nach dem echten Karriereende bleibt.
  Spiel (`tests/rost-spiel.js`): ab 1975, 8 Saisons: 3,5 Rost-Fälle je Saison, Ø Pause 25 Mon., Ø −1,9 Pace / −1,1 Konstanz
  (12–18 Mon. −0,7 · 18–30 −1,7 · 30–54 −5,2); ab 2025, 10 Saisons: 1,2 je Saison, 1 generierter Fall (28 Mon. −2,0).
  `ticker-paritaet --alle 40` erfüllt. `vakuum-batch --alle 5` vorher → nachher (zwei Läufe): Punktefahrer |Δ| 1,06 → 1,28 /
  1,19, Spearman 0,827 → 0,824 / 0,823, Rang 6,39 → 6,37 / 6,38, starkes Drittel |Δ| 3,69 → 4,29 / 4,27 Pp. Rang und
  Spearman gleich; |Δ| beide Male etwas höher, aber im Bereich früherer Läufe (1,03–1,28 / 3,47–4,51) — möglicher Grund:
  Spiel-Rückkehrer ohne echten Jahreswert waren vorher dauerhaft schwächer und seltener in den Punkten.
- **Rost: Erfahrungs-Dämpfung und Konstanz-Anteil nicht belegbar (29.11.2026, `tests/rost-real.js` (C), `tests/rost-konstanz.js`):**
  Beide Annahmen aus v0.9.21.57 nachgemessen, nur Pausen > 12 Monate (wo ROST ansetzt). **Erfahrung**, Quali-Rückstand
  Rennen 1–8 minus Winter gleicher Erfahrung, alle Jahre, je Jahr über 12 Monate — Basis nach der Rückkehr / vor der Pause:
  ≤ 30 Starts +0,13 / +0,16 % (n 26 / 22) · 31–100 +0,44 / +0,27 % (12 / 36) · > 100 −0,06 / +0,29 % (6 / 10), SE je
  ±0,13–0,27. Der ab-1983-Wert „> 100 Starts kein Rost (n 21)" hält nicht: mit Basis vor der Pause rosten Erfahrene so
  wie alle. Keine Dämpfung messbar, aber auch keine ausschließbar. **Konstanz**: Ausreißerquote (Zähllogik von
  build-consistency.js) Rennen 1–14 nach der Rückkehr minus eigene Basis, gegen den Winter, Spielskala × 1,6:
  > 12 Mon. −2,8 ±4,0 (n 40, Basis Rennen 17–60 danach) / −0,5 ±3,4 (n 71, Basis Rennen −40…−1) Konstanzpunkte bei
  Pace-Rost −1,8 ±1,0 (PACE_RATINGS, n 63) → Verhältnis 1,55 / 0,28, Modell 0,6 liegt dazwischen, 0 ebenso. ⚠ 6–12 Mon.
  mit Basis vorher −6,8 (n 151), mit Basis nachher −0,3 (n 130) — widersprüchlich, also Karriereverlauf, kein Rost.
  Nebenbefund Pace (PACE_RATINGS): 12–24 Mon. −1,9 ±1,0 (n 45), > 24 Mon. −1,8 ±2,6 (n 18) — eher Stufe als linear
  wachsend; das Modell gibt 12–24 Mon. ≈ −0,8, 36 Mon. −4 (Jahreswert mittelt die Abbau-Rennen, also ×~0,6 vergleichen).
  Grenze der Daten: gut 70 Rückkehrer nach > 12 Monaten in 75 Jahren; mehr gibt F1DB nicht her.
- **Fahrfehler OHNE Ausfall: kein Erfahrungseffekt** (`tests/fahrfehler-real.js`, Platzverlust ≥ 3 in einer Runde ohne Box,
  1996–2024). Abweichung vom eigenen Mittel je Karrierejahr 1 / 2 / 3 / 4–5 / 6–8 / 9–12 / 13+: 1996–2009 −0,6 / +0,4 / −0,8 /
  −0,7 / +0,3 / −0,3 / +0,5 Pp, 2010–24 −0,0 / +0,2 / +0,3 / +0,1 / −0,4 / +0,7 / +0,1 Pp (Basis 3,3 %) — Rauschen. Der Effekt
  sitzt also bei den Unfällen. ⚠ Grenze: sichtbar sind nur Fehler mit ≥ 3 Plätzen; kleine Fehler bräuchten Rundenzeiten —
  die jolpica-Antwort enthält sie (`Timings[].time`), `scrape-jolpica-runden.js` speichert aber nur die Reihenfolge.

**Fahrfehler ohne Ausfall, real** (`tests/fahrfehler-real.js`, jolpica-Runden 1996–2024 × F1DB-Boxenstopps): Verlust
≥ 3 Plätze in einer Runde ohne Box, nicht Runde 1 → **3,3 % der Fahrer-Rennen**, in jedem Jahrzehnt gleich (3,2–3,5).
Kaum an die Konstanz gebunden (K < 70 2,7 % · 70–75 3,9 · 76–87 3,4 · ≥ 88 2,6). Verlust ≥ 5 Plätze: 1,0 %.
Sichtbare Dreher sind also seltene Pech-Momente für alle → im Modell der pauschale Zwischenfall; schlechte Tage sind
meist schleichend. ⚠ Unschärfe: auch Plattfuß/Defekt mit Weiterfahrt zählt mit, Fehler mit 1–2 Plätzen bleiben
unsichtbar.

## Reale tödliche Unfälle: F1DB × Motorsport Memorial (18.11.2026)

- **Kandidaten:** 517 F1DB-Fahrer mit Todesdatum, davon 143 gestorben ≤ 10 Jahre nach der letzten Saison
  (`seasons-entrants-drivers`). **117 mit MM-Eintrag**, 26 ohne — fast alle kein Motorsport-Tod (Flugzeug: G. Hill,
  Brise, Pace, Ertl, Purley; Straße: Hawthorn, Hailwood, Parkes; Krankheit: Nilsson).
- ⚠ **Messfalle Datum:** MM nennt teils den Unfalltag, F1DB den Todestag (Hoyt, Whitehead je 1 Tag) → Abgleich
  Nachname + Datum ± 3 Tage. Exakt gleiche Daten allein ergaben 115 statt 117.
- ⚠ **Lücke:** MM hat nur die Auto-Datenbank `ct`. Pironi († 1987 Offshore-Powerboot) fehlt, also auch im Spiel.
- Arten: Rennen 72, Training 15, Testfahrt 12, Qualifikation 9, Warm-up 3, nach dem Rennen 2, Bergrennen 3, Rallye 1.

## Startnummern: Vergabe gegen die echte Saison geprüft (18.11.2026)

- **1974 nach dem Originalprinzip (Konstrukteurswertung 1973, ohne 13):** Lotus 1/2, Tyrrell 3/4, McLaren 5/6,
  Brabham 7/8, March 9/10, Ferrari 11/12, BRM 14/15, Shadow 16/17 — deckt sich Platz für Platz mit der echten
  Vergabe 1974 (Fittipaldi #5).
- ⚠ **Messfalle Konstrukteurspunkte aus F1DB-Rennergebnissen:** Bis 1978 zählte je Rennen nur der bestplatzierte
  Wagen. Wer alle Wagen summiert, setzt 1973 Tyrrell vor Lotus (falsch). Ab 1979 zählen alle Wagen.
- **Echte Karriere-Nummern ab 2014:** `drivers.permanentNumber` kennt nur ~30 aktuelle Fahrer. Die vollständige
  Quelle ist `driverNumber` pro Rennergebnis, 65 Fahrer, davon 8 mit Wechsel (Verstappen 33→3 ab 2026).
  Die Weltmeister-1 zählt nicht als Karriere-Nummer.
- **Dauerlauf:** 1985→1988 und 2012→2015 durchsimuliert. Kein Fahrer ohne Nummer, keine Dublette, keine 13 vor 2014,
  Laden (`sanitizeGameState`) ändert 0 Nummern. Davor vergab das Laden neu, nach der *laufenden* Wertung und auf den
  falschen Spielstand.

---

## Spitzenfahrer streuen zu wenig; Junior-Potenzial auf Rückschau-Skala (18.11.2026)

**Stewart zu konstant (Nutzer-Fund) — gemessen, betrifft alle Spitzenfahrer.** Werkzeug `tests/fahrer-streuung.js`:
echte Saison je Jahr frisch simuliert (initFromYear, Training → Quali → Rennen), Rennergebnisse des Fahrers gegen F1DB.
`SIMCORE_FROM_INDEX=1`, Stand v0.9.21.41.

| Fahrer, Jahre, Läufe | | Sieg | Podium | DNF | Ziel Ø | **Ziel-SD** | WM Ø |
|---|---|---|---|---|---|---|---|
| Stewart 1965–73, 20 | real | 27 % | 43 % | 36 % | 3,0 | **2,6** | 3,4 |
| | Spiel | 35 % | 56 % | 31 % | 2,2 | **1,7** | 2,6 (Titel 41 %) |
| Clark 1962–67, 15 | real | 41 % | 48 % | 36 % | 2,5 | **2,5** | 2,7 |
| | Spiel | 32 % | 59 % | 25 % | 2,3 | **1,6** | 2,1 |
| Prost 1984–90, 15 | real | 31 % | 64 % | 23 % | 2,4 | **2,1** | 1,9 |
| | Spiel | 30 % | 54 % | 32 % | 2,3 | **1,6** | 2,2 |
| Lauda 1974–79, 15 | real | 20 % | 45 % | 40 % | 2,9 | **2,6** | 4,3 |
| | Spiel | 34 % | 55 % | 28 % | 2,5 | **2,1** | 2,5 |

- **Im Ziel fehlen die schwachen Ergebnisse (P4–P11):** die Streuung des Zielplatzes liegt bei allen vier um
  0,5–0,9 Plätze unter real, bei Stewart am stärksten (1,7 statt 2,6). Stewart 1970 (real March, 62 % DNF, WM 5)
  wird im Spiel Ø WM 1,8 mit 40 % Siegen. Dasselbe Muster wie der offene Punkt „Dominator landet von vorn zu selten
  auf P4+“ (18.10.2026 (3), unten), jetzt je Fahrer nachweisbar.
- ⚠ **Messfalle:** real ist jede Saison EIN Wurf — nur die Summen über alle Jahre vergleichen. Ausfälle zählen
  nicht in die Ziel-SD. WM-Spannen bis Platz 23/24 im Spiel sind Läufe, in denen der Fahrer früh verunglückt.
- **Laufzeit:** 9 Jahre × 20 Läufe ≈ 1 Minute.

**Nachmessung 22.11.2026: es liegt an der Konstanz, nicht an der Person** (`tests/streuung-feld.js`, v0.9.21.43).
- `simulateRace` kennt Identität nur über die Pace: echte Fahrer fahren das Rennen mit `PACE_RATINGS[histId][Jahr]`,
  Quali und Training mit `driver.pace` (Stewart 1969: Rennen 90, Quali 94). Sonst gilt für alle dieselbe Formel.
- **Klon-Test Stewart 1969, je 30 Läufe:** echt Ziel Ø 1,76 SD 1,45 · Klon ohne histId mit Pace 94: Ø 1,70 SD 1,29 ·
  Klon mit Pace 90: Ø 1,82 SD 1,49. Das Original liegt zwischen den beiden Klonen → ein generierter Fahrer mit
  denselben Werten fährt genauso.
- **Feld 1960–2010, alle 5 Jahre, 5 Läufe, 163 Fahrer-Saisons** (Zielplatz-SD Spiel ÷ real):

  | Gruppe | n | Spiel | real | Verhältnis |
  |---|---|---|---|---|
  | Konstanz < 80 | 82 | 3,08 | 2,98 | **1,04** |
  | Konstanz 80–89 | 32 | 2,68 | 3,31 | **0,81** |
  | Konstanz ≥ 90 | 49 | 1,91 | 2,73 | **0,70** |
  | Mitte (real Ø 4–8) · Konstanz ≥ 90 | 14 | 2,03 | 3,81 | **0,53** |
  | Spitze (real Ø ≤ 4) · Konstanz ≥ 90 | 35 | 1,87 | 2,30 | 0,81 |
  | hinten (real Ø > 8) | 57 | 3,10 | 3,08 | 1,00 |

  Die Streuung fehlt mit **steigender Konstanz**, unabhängig vom Rang. Am stärksten trifft es Mittelfeldfahrer mit
  hoher Konstanz: real streuen sie mehr als die Spitze, im Spiel fahren sie wie auf Schienen. Hinterbänkler
  (alle Konstanz < 80) stimmen.
- **Generierte Fahrer:** Konstanz = Pace −15 … +5 (10 % Ausreißer ±15–25, Deckel 97). Ein generierter Fahrer mit
  Pace 90+ landet also auch bei 90+ und bekommt dieselbe zu geringe Streuung. Selten nur, weil hohe Pace selten ist.
- Ursache in der Formel: Konstanz senkt **zweimal**: Häufigkeit des schlechten Tags (P = 1 − Konstanz) UND Breite
  des Rauschens (±4 bei 100 bis ±11 bei 0). Bei Konstanz 95 heißt das 5 % schlechte Tage und ±4,35 Rauschen.
- ⚠ **Messfalle:** Gruppen nach realem Ø-Platz, nicht nach Pace (Feldgröße). Einzelne Saisons streuen real stark,
  nur Gruppenmittel ab n ≈ 15 lesen. Laufzeit 11 Jahre × 5 Läufe + Klon ≈ wenige Minuten.

**Junior-Potenzial: warum Tramnitz, Dürksen & Co. 93–98 tragen (`tools/junior-elo.js`).**
- Gemessen wird **nicht die Karriere und kein Kart**: nur F2, F3, FRECA, EFO, GB3, Eurocup-3 (Wikipedia), je Serie
  die **beste einzelne Saison** mit ≥ 8 Rennen (Zuverlässigkeit n/(n+10)), dann die beste Serie mit Serienabstand.
  Eine starke Saison reicht.
- Die Elo bestimmt nur den **Rang** in der oberen Gruppe (36 Fahrer: Leiter noch offen + oberstes Viertel). Der Rang
  wird auf die Verteilung der Potenziale echter Rookies 2010–2025 (n 58) gelegt. Diese Potenziale sind **Rückschau**
  (Spitze der späteren Karriere): 9 von 58 liegen bei 93–98 (Ricciardo, Bottas, Verstappen, Leclerc, Norris 98,
  Pérez 97, Piastri 96, Russell 95, Sainz 93), danach kommt sofort 81 (Antonelli). Die obersten ~15 % der Gruppe
  (Dürksen, Dunne, Tramnitz, Minì, Beganovic, Slater) erben also Star-Werte, egal wie groß ihr Elo-Abstand ist.
  Das ist die Stufe 93 → 80.
- **Derselbe Grund drückt die Rookies 2024/25:** ohne spätere Saisons hat ihr Potenzial keine Rückschau
  (Antonelli 75/81, Bearman 74/74, Hadjar 58/73). Junior-Skala (Rückschau-Stars) und F1-Skala (Datenende ohne
  Rückschau) passen an der Nahtstelle nicht zusammen: ein Junior ohne F1-Platz trägt 98, ein Rookie mit Podien 81.

## Mega-Sim nach Handout P7 (Bundesliga Architect) abgeglichen (06.11.2026)

**Anlass:** Handout P7 (Bundesliga-Repo `docs/handouts/P7_multisim*.{md,js}`) sollte eine Multi-Saison-Simulation
übertragen. **Bestand:** das F1 RPG hatte sie schon (`megaSim`, `runSeasonHeadless`, Overlay, `_megaSimFast`,
`megaSimSanityCheck` + Heilung, Speicherwächter 88 % Heap / 300 MB) — aus einem älteren Stand desselben Vorbilds.
Erfüllt waren Lehren 3 (kein Save je Rennen/Saisonstart im Fastmode), 4 (eine Saison je `setTimeout`), 5, 6 (Fastmode
überspringt nur Log, eine Bytes-Anzeige und Saves — Rennen und Rekorde laufen vollständig) und 9.

**Nachgezogen v0.9.21.34:** Lehre 1 — Vorgabe 10, Obergrenze 250, Zielsaison im Dialog (vorher „0 = unbegrenzt", genau
der Fehler, der im Bundesliga-Spiel bis Saison 3501 lief). Lehre 3 — im Junior-Welt-Modus speicherte `startNewSeason`
nach JEDER Saison (`advanceJuniorWorld(...).then(saveGame)`), auch im Fastmode. Lehren 10/11/2 — Ergebnisfenster mit
Fahrer- und Konstrukteurs-Weltmeistern im Lauf (aus `history` ab Lauf-Start, anklickbar), Wanduhr, Knopf bei jedem
Start neu belegt, „Schließen" setzt das Stopp-Flag. Der Zwischen-Save alle 25 Saisons bleibt (Absturzversicherung).

**Messung:** headless (`sim-core`, Fastmode, Start 1980, 40 Saisons): 97 / 64 / 47 / 81 ms je Saison in Zehnerblöcken,
2,9 s gesamt — kein Anstieg mit der Laufzeit (Lehre 7/8 nicht nötig). Browser (`tests/megasim-bedienung.js`): 81–134 ms
je Saison Rechenzeit. Nicht gemessen: Browser über 50+ Saisons, Junior-Welt-Modus. Die Gleichheitsprobe (Lehre „Tempo-
Umbau") entfällt, solange am Tempo nichts umgebaut wird.

## Teamausstieg: Fahrer unsichtbar oder als Entlassung verbucht (06.11.2026)

**Anlass (Sheet):** Gibt ein Team während oder am Ende der Saison auf, braucht die Off-Season einen Hinweis, dass der
Fahrer deshalb ohne Cockpit ist — ohne Malus. **Befund** (Start 1980, Shadow steigt aus): `applyTeamExits` setzte
die Fahrer still auf `team = null`. Danach zwei Ausgänge: (a) meist **unsichtbar** — aktiv, ohne Team, keine Zeile im
Saisonende-Fenster (Johansson mit Vertrag bis 1981); (b) seltener über `executeTransfer(…, 'dismissed')` als
Nicht-Verlängerung: rot „Vertrag ausgelaufen → Verlässt die Formel 1", zählt bei „Entlassungen", Grund „Vertrag nicht
verlängert bei undefined". Ein Abzug bei Ansehen oder Zufriedenheit hängt an einer Entlassung nicht — der Malus ist
die Einstufung. Shadow selbst stand nirgends im Fenster; der Steckbrief sagte nur „ab 1981: ohne Cockpit".

**Fix v0.9.21.33:** `applyTeamExits` und die Auflösung nach Besitzer-Tod setzen `d._teamExit = {team, year}`;
`executeTransfer` verbucht einen markierten Fahrer ohne neues Team als `teamexit` (kein `seasonRetirements`-Eintrag,
Mechanik unverändert: Free Agent im Pool). Fenster: „Team ausgestiegen (Shadow) → ohne Cockpit" neutral, auch für die
bisher Unsichtbaren; mit neuem Cockpit steht „Shadow ausgestiegen" links in jeder Zeilenart. Steckbrief-Kopf nennt den
Ausstieg in beiden Fällen (Nutzer 06.11.2026: „dass das alte Team nicht mehr antritt, würde so oder so stehen"):
„ab 1981: ohne Cockpit (Shadow ausgestiegen)" bzw. „ab 1981: Fittipaldi (Shadow ausgestiegen)". Transfer-Chronik eigene Zeile. Nebenfund aus v0.9.21.31: ein im Lauf der Saison
Verstorbener zeigte im Kopf „ab 1981: ohne Cockpit" — jetzt „verstorben".

**Messung** `node tests/teamausstieg.js` (12 Saisonenden): 33 lebende Fahrer ausgestiegener Teams, 21 „ohne Cockpit",
12 mit neuem Team, Kopf mit Hinweis 33 von 33, 0 am Saisonende als entlassen verbucht (ein erster Lauf: 35 / 32 / 3). Markt unverändert: mit neuem Cockpit 15 % gegen 19 % vorher (sim-core,
40 Saisonenden, Rauschen; der Merker wird nur von `executeTransfer` und der Anzeige gelesen). ⚠ **Messfalle:** Shadow-
Fahrer mit Entlassung gibt es weiter (9 in 40) — das sind Entlassungen MITTEN in der Saison wegen Leistung, meist bei
einem anderen Team vor dem Wechsel zu Shadow, kein Ausstiegsfolge. Wer „entlassen" nur über `seasonRetirements`
zählt, hält sie für einen Rest des Fehlers.

## Generierte Fahrer trotz Echt-Anteil 100 % (05.11.2026)

**Anlass:** Spielstand Start 1980 (Review-Paket 1988), Echt-Anteil 100 %: drei `gen-`-Fahrer (Ralf Fricke ab 1980,
Jamie Connolly ab 1981, Andrew Fitzgerald ab 1982). **Nutzer-Regel:** bis zur jüngsten echten Saison der Datenbank
(heute 2024/25, wächst mit) kein erfundener Fahrer; Reihenfolge echter Debütant → verfrühtes Einspringen eines
späteren echten Fahrers → bei echtem Mangel echter Ex-Fahrer. Generiert wird erst in der Sim-Zukunft.

**Ursache:** einziger Erzeuger in echten Ären war das Debüt mitten in der Saison (`_debuetAusfuehren` →
`acquireSeatDriver` mit `rookie: true`). `_isBeginner` verlangt `debutYear` — das hat nur, wer schon gestartet
ist. Der Pool „kommend" (Gruppe C, 1960: 64, 1980: 32 Fahrer, z. B. Stohr → Arrows 1981) fiel nie darunter, und
`rookie: true` schloss den Rückfall auf „irgendein echter" ausdrücklich aus → Generator.

**Fix v0.9.21.32:** im Debüt-Fall Rückfall auf nie gestartete echte Fahrer (kein `lastRacedYear`), Reihenfolge wie
sonst nach Pace — wann einer debütiert, regelt die gedämpfte Pace vor dem realen Debüt (`preDebut`), nicht das reale
Jahr (Nutzer 05.11.2026: „muss nicht automatisch das echte Jahr sein"; ein erster Stand sortierte nach Nähe zum
realen Debüt, wieder entfernt); dann echte Fahrer ohne Cockpit; in echten Saisons (`SEASON_DATA[year]`) sonst Ausfall statt Generator.
Der übrige Fahrermarkt (`_isBeginner` für normale Sitze) bleibt unverändert.

**Messung** `SIMCORE_FROM_INDEX=1 node tests/generiert-herkunft.js 15 <start> 6` (90 Saisons je Start):

| Start | Debüts je Saison ohne Fix | davon generiert | mit Fix | davon generiert | Herkunft mit Fix |
|---|---|---|---|---|---|
| 1960 | 0,62 | 43 von 56 | 0,48 | 0 | kommend +0: 13, +1: 19, Anfänger 11 |
| 1980 | 0,50 | 33 von 45 | 0,52 | 0 | kommend −1: 3, +0: 17, +1: 11, +2…+4: 10, Anfänger 6 |
| 2000 | 0,08 | 5 von 7 | 0,06 | 0 | n zu klein |

(„+1" = reales Debüt ein Jahr nach dem Spieljahr.)

+1-Einspringer haben im Folgejahr meist ein Cockpit (1960: 15 von 19, 1980: 10 von 11), oft bei einem anderen Team
als real. Ex-Fahrer werden in diesen Läufen nie gebraucht. ⚠ **Messfallen:** (1) `starts` ist im Pool „kommend" ein
Platzhalter (60) — wer „nie gestartet" daran misst, findet 0 Kandidaten (erster Fix-Versuch: Debütquote fiel auf
0,20 / 0,09 und sah nach echtem Mangel aus). (2) Fahrer-IDs wechseln beim Saisonstart — Folgejahr über `histId`.
(3) Debütquote schwankt zwischen Läufen um ±0,1 je Saison. **Rest in echten Ären** (je ~1 in 90 Saisons, nicht
angefasst): Indy-Verpflichtung `_signIndyDriver` 1960, `_wechselAusfuehren` → `acquireSeatDriver` (Pool leer) 1963,
ein Rückfall beim Saisonstart 1962.

## Debüt = erste Quali-Meldung; falsche Debüt-Abzeichen (15.11.2026)

Nutzer-Fund: Kimi Antonelli trug 2030 „Debüt“ nach 69 Rennen seit 2025. Nutzer-Regel (zweite Fassung): Debüt = erste
Meldung zur Qualifikation **oder Vorqualifikation** (Start, DNQ, DNS, DNPQ), nie Freitagstraining. Begründung: die
Meldeliste zeigt „Debüt“ schon für neu gemeldete Fahrer vor dem ersten Start, ein Unterschied wäre widersinnig.

- **Daten:** `HIST_DRIVERS` Feld 6 (erstes Jahr) zählte jede Meldung, auch Freitagstrainings. Neu aus F1DB Quali,
  Vorquali und Rennen ohne DNP (`tools/hist-debut-quali.js`): **93 von 915 Fahrern geändert**, davon **55 auf `null`**
  (nur Training: Dunne, Beganovic, Martins, Fong, Wolff …) und 38 verschoben (Antonelli 2024→2025, Verstappen
  2014→2015, Leclerc 2016→2018, Russell 2017→2019, Sirotkin 2014→2018, Vettel 2006→2007). ⚠ Messfalle beim Werkzeug:
  das Blockende nicht über „        };“ suchen, das trifft erst HIST_TEAMS (171 Teams fälschlich mitgerechnet).
- **Spiel, Ursache des Abzeichens:** `initReservePool` legt Rückkehrer (z. B. nach WEC/Formel E) als **neues Objekt**
  (`reserve-…`) an, ohne `f1DebutYear`; das erste Rennen danach setzte es neu. Nachgestellt ab 2025: Hadjar und
  Bortoleto „Debüt 2029“. Im Langlauf ab 1980 außerdem: Rückfall „hat ein Team“ am Saisonende ohne jede Meldung
  (7 Fälle); `allTimeStATS.firstYear` trägt beim Spielstart jedem Kaderfahrer das Startjahr ein, auch ohne Meldung.
- ⚠ **Widerrufen:** „Wilson, Winkelhock, South 1980 ohne Meldung“ (erste Fassung dieses Befunds) war falsch – sie
  scheiterten an der Vorqualifikation, die die erste Fassung der Regel nicht mitzählte.
- **Fix:** `getF1DebutYear` nimmt das früheste Jahr aus `f1DebutYear`, `allTimeStATS.firstSimYear` (erster Start) und
  `GAME_STATE.debutJahre[histId]` (Start/DNQ/DNS/DNPQ, unabhängig vom Objekt – Joe James: nur DNQ 1951, als Kopie
  1955 wieder „Debüt“); `allTimeStATS.firstYear` zählt nicht mehr. Rückfall „hat ein Team“ nur bei laufender Saison.
- **Messung** (`tests/debuet-pruefung.js`, je 15 Saisons): vorher ab 2025 2 falsche, ab 1950 2 falsche. Nachher
  **0 falsch / 0 fehlend / 0 ohne Meldung** bei 1950 (400 Abzeichen), 1965 (158), 1980 (86), 2025 (63). Alte
  Spielstände ohne `debutJahre`/`firstSimYear` behalten das alte Verhalten (nichts rückwirkend).
- Beobachtung, nicht behoben: im Langlauf ab 1980 hatten mehrere Fahrer eine ganze Saison ein Team, aber keine
  einzige Meldung (Villeneuve Sr. 1984, Barrichello 1991 bei Arrows) — Kader größer als die Meldungen.

---

## Teamfarben jenseits 2025, Audi, Cadillac (14.11.2026)

Fix-Liste „Teamfarben & Liveries". SEASON_DATA endet 2025, `getTeamColors` fand ab 2026 weder Jahresfarbe noch
Range. Gemessen mit `tests/zukunftsteams.js` (Start 2025, Saisonkette bis 2028), alter Stand (HEAD v0.9.21.36):

| `getTeamColors(id, Jahr, …)` 2026–28 | grau vorher | grau nachher |
|---|---|---|
| ohne Grundfarbe | **9 von 10** (nur McLaren, Range bis 2099) | 0 von 11 |
| mit `team.color` | **1 von 10** (RB: SEASON_DATA 2025 führt `#888888`, die RBF-Range endet 2025) | 0 von 11 |

- Vorher außerdem: Kick Sauber fuhr ewig weiter (keine Nachfolge), Cadillac trat nie an. Neueinsteiger kamen nur über
  `applyTeamEntryExit`, und das bricht ohne `SEASON_DATA[newYear]` ab.
- Jetzt: jenseits des Horizonts gilt die Livery des letzten Template-Jahrs (Rekursion auf 2025, Ranges zuerst).
  `CONSTRUCTOR_SUCCESSION` 'Kick Sauber' → 'Audi' (2025). `FUTURE_TEAMS` (AUD über `successorOf: 'KIC'`, weil die
  Nachfolge `team.id` behält; CAD mit `entry`). `applyFutureTeamEntries` setzt Cadillac 2026 ein, höchstens einmal
  (`GAME_STATE.futureTeamsEntered`). Ergebnis 2026–28: 11 Teams, Audi (id KIC) und Cadillac (id CAD) je 2 Fahrer,
  Cadillac genau einmal. Farben und Cadillac-Pace (76/60/68, hinter Alpine 2025) sind **provisorisch**.
- **Startfeld nach 2025 (Nutzer-Fund DNQ, 15.11.2026):** `GRID_SIZES` endet 2025, `getGridSize` lieferte danach fest 20.
  Mit Cadillac (22 Wagen) schieden je Rennen zwei als DNQ aus: **46 DNQ je Saison** (23 Rennen × 2) in 2026–28.
  Jetzt wächst das Feld jenseits der Tabelle mit den Teams (2 × Nicht-Indy-Teams, mindestens der letzte Tabellenwert,
  Deckel 26): Feld 22, **0 DNQ**. Gegenprobe im Test: `GRID_SIZES[2026..28] = 20` setzen.
- **Langlauf bis 2040** (`node tests/zukunftsteams.js 15`, ~5 Min.): jedes Jahr 11 Teams, Audi und Cadillac je 2 Fahrer, kein Team grau, keines unter 2 Fahrern, Feld 22, 0 DNQ, kein pageerror. Teams steigen jenseits 2025 nie aus (`applyTeamExits` braucht SEASON_DATA) — das Feld bleibt also eingefroren, bis es eine Ausstiegsregel für die Zukunft gibt.
- **Off-Season: Umbenennung in Steckbrief und Übersicht (15.11.2026):** `offseasonTeamwechsel` lieferte `null`, wenn
  der Fahrer beim umbenannten Team blieb (gleiche `team.id`) — kein Hinweis auf Audi. `showOffSeasonModal` führte die
  Umbenennung als „Kick Sauber ausgestiegen“ + „Audi eingestiegen“. Jetzt `teamNameAb` (auch für Archivsaisons). Dabei
  `→ –` bei Abgängen ohne Zielteam behoben. ⚠ Messfalle `tests/teamausstieg.js`: Fahrer eines ausgestiegenen Teams,
  die in der Saison nie gemeldet waren (`teamZurRennzeit` = null), haben keinen Off-Season-Kopf — kopfOk liegt dann
  um 1 unter exitFahrer, auch auf dem alten Stand (Guerra/Lauda, je 1 von 35–36); kein Fehler der Umbenennung.
- **Teamlinks und Vorgänger (15.11.2026):** Umbenennungen behalten `team.id` (Start 2008: Honda 2008, Brawn 2009,
  Mercedes 2010 alle `HON`). Links mit der ID öffneten das heutige Team (Honda in der Wertung 2008 → Mercedes), der
  Steckbrief führte Brawn 2009 in Mercedes' Historie und Rennraster. Links mit Namen waren schon richtig. Jetzt
  `teamProfilArg` (Name, wenn er vom heutigen Namen der ID abweicht) an 9 Linkstellen plus Rückfall über die
  Archivansicht in `openTeamProfile`; `renderTeamHistory`/`renderTeamRaceGrid` filtern nach `profilName`, Vorgänger
  aus `teamVorgaenger`. Geprüft: Mercedes 2010 zeigt 2010 + 1954/55, darunter Brawn, Honda, BAR, Tyrrell; kein pageerror.
- **Team-Vorgeschichte beim Spielstart (15.11.2026, Nebenbefund):** `getHistoricalStATS` rechnete die Teambilanz
  linear nach Kalenderjahren hoch (Anteil der Jahre zwischen erstem und letztem Jahr, die vor dem Start liegen).
  Mercedes 1954–2025, Start 2008: 54/72 × 704 = **528 Starts, 95 Siege** — real vor 2008 nur 1954/55. Traf jedes Team
  mit Lücken. Jetzt exakt aus `F1DB_RESULTS` vor dem Startjahr (Zeilen = Fahrzeug-Starts, ohne DNQ/DNPQ/DNP — so
  zählt auch das Spiel weiter, `at.races++` je Ergebniszeile): Mercedes **41 Starts, 9 Siege, 8 Poles, 139 Pkt,
  1954–55**; Honda 1964–2007 116 Starts / 3 Siege; Alfa Romeo 1950–85 239 / 11. 164 von 168 Teams per Slug
  gefunden, ATS, ATS Wheels, O.S.C.A., Watson behalten die Hochrechnung. Gegenprobe Gesamtbilanz F1DB gegen
  HIST_TEAMS: Abweichungen nur durch die 2026er Rennen in F1DB (Mercedes 131 statt 127 Siege) und Tyrrell (23 statt
  16 Siege in HIST_TEAMS). Gilt für neue Spielstände; bestehende behalten ihren Seed.
- **Off-Season-Fenster (Nutzer 15.11.2026):** Kein Fenster kündigte je Einsteiger oder Umbenennungen an (laufen erst in
  `startNewSeason`), jetzt Block „🏁 Teams <Jahr>“ aus `kommendeTeamAenderungen` in Saisonende-Fenster, Bestätigung und
  Saisonstart. Im Saisonende-Fenster fehlten außerdem ganze Bewegungsarten: `pool-debut` (🌟), Ruecktritte
  `career_end` und `other_series` (3 Stichjahre 2025/1980/1965: 3 Debüts, 4 andere Serie, 3 Karriereende ohne Zeile).
  Herkunft jetzt überall `saisonTeamLabel` (alle Teams der Saison, 1965: Stewart „BRM / Brabham“, Bonnier „Brabham / Honda“
  statt „Honda → Honda“), Ziel `zielTeamLabel` (umbenannte Teams im neuen Namen: Dürksen „Kick Sauber → Audi bis 2026“).
  Entlassung + spätere Verpflichtung erschien als Karriereende UND Wechsel (Bortoleto) — `angezeigteKarriereenden` filtert.
  Werkzeug `tests/offseason-fenster.js`.
- ⚠ Messfalle: Wer `getTeamColors` mit `team.color` prüft, sieht vorher fast alles bunt. Die Grundfarbe überdeckt
  den Fehler, die Aufrufer ohne Grundfarbe (u. a. Wertungen mit reiner Team-ID) zeigten grau.

---

## Vornamen mit Anführungszeichen und klein (12.11.2026)

Nutzer-Fund „'nathan' George" (Vorname klein, in Anführungszeichen). Der Spielstand war weg, die Ursache liegt aber
nicht am Fahrer, sondern in den Daten: `data/era-first-names.js` führte **GBR `"nathan"` [2002,8,84]**, `"nathaniel"`,
`"nate"` mit wörtlichen Anführungszeichen. Quelle `ukbabynames.csv` hat einzelne Namen CSV-gequotet; `build-cohorts.js`
trennte nur per `split(',')`, und das `"` vorn verhinderte die Großschreibung in `titleCase`. In den Kohorten (GBR,
1996–2020): nathan 44 632, nathaniel 10 780, nate 1 487, natan 1 239 Geburten — ein sauberes „Nathan“ gab es **nicht**,
also hieß jeder generierte Brite dieses Namens `"nathan"`. Zweiter Fehler gleicher Art: ITA-ISTAT schreibt Schlussakzente als
Apostroph (`Nicolo'` 37 926, `Niccolo'` 10 910, `Giosue'` 2 933). USA/FRA sauber. In `data/names.js` (Paket A) als einziger
Fund DOM-Vorname „de Jesus“ (Rohliste 18 100), dazu „Vda“ (= viuda) — beide keine Vornamen.

Fix: `build-cohorts.js` reinigt vor `titleCase` (Quotes weg, Schluss-Apostroph → Akzent); `cohorts-GBR/ITA.json`
direkt korrigiert (ohne Rohdaten-Neuladen), Kurven neu (`zipf-calibrate`, `derive-era-first-names`). „Nathan“ ist jetzt
**eine** Kurve [1996,13,86] statt zweier (Rang-Kurve vor 1996 [1990,4,113] + `"nathan"`); Nebenwirkung: „Barney“
rückt in den GBR-Pool nach. `ERA_FIRST_EXCLUDE` unverändert. DOM: Filter `DOM_KEIN_VORNAME` in `nations-w10.js`,
`names.js` neu gebaut (Diff nur DOM; Build vorher reproduzierbar geprüft). Ziehung im Browser je 20 000: GBR (Jahrgang 2002)
Nathan 165, Nathaniel 35; ITA (2018) Nicolò 414, Niccolò 114, Giosuè 31; 0 kaputte Vornamen. Alt-Spielstände bleiben
unverändert, `nameAnzeigeFix` korrigiert nur den angezeigten Text (MutationObserver, auch Modals).
⚠ **Messfalle:** ein Fehler in den Kurven-Daten fällt in keinem Pool-Test auf, der nur `names.js` prüft — die Ära-Kurven
ersetzen in Region 0 die Pool-Vornamen. Wächter `tests/namen-anzeige.js` prüft beide Dateien.

## Nationsnamen: kleinere Nationen nur als Kürzel (05.11.2026)

Nationsnamen stehen im Spiel nur im Nationen-Tab (`nationDisplayName`, sonst nur Flaggen). Die Namensliste
(`NATION_OPTIONS` 68 + `_NATION_NAME_EXTRA` 5) kannte 73 Codes, der Fahrergenerator hat Pools für 119 Nationen
(`NAME_POOLS_BY_NATION`): **51 erschienen als IOC-Kürzel** (CRO, NGR, RWA, SMR …). Fix v0.9.21.32: Rückfall auf
`Intl.DisplayNames('de')` über `FLAG_IOC_TO_ALPHA2`, dazu MAC (Intl: „Sonderverwaltungsregion Macau") von Hand.
PUR fehlte in der Flaggentabelle (zeigte „PUR" statt Flagge), jetzt dort als `PR`; das Emoji 🇵🇷 war fälschlich `POR` =
Portugal zugeordnet — einziger Fehler der Emoji-Tabelle (Gegenprobe aller 248 Einträge gegen `FLAG_IOC_TO_ALPHA2`). Danach ohne Namen nur `INT` (Sammel-Pool, keine Nation). ⚠ **Messfalle:** die
Namensliste wurde in v0.9.17.47 gegen die 53 Codes geprüft, die damals im Spiel vorkamen — die Generator-Pools
zählen erst, wenn ein seltener Fahrer gezogen wird. Prüfen gegen `NAME_POOLS_BY_NATION`, nicht gegen einen Spielstand.

## Gastspiel hängt übers Saisonende (05.11.2026)

**Anlass:** Spielstand vom Handy (Start 1980, v0.9.21.30, Review-Paket 1988). Piquet stand 1981 in der
Karriere-Historie bei „Brabham / Ligier", fuhr 1982 für Ligier, obwohl sein Vertrag bei Brabham bis 1982 lief;
die Markt-Chronik kennt keinen Wechsel. Jamie Connolly (generiert, Stamm ATS) fuhr 1981 R4–5 für ATS, R6–7 als
Gast bei Lotus (DNQ), wurde nach R7 „von Lotus entlassen" und fuhr 1982 wieder ATS.

**Ursache, zwei Lücken im Gastspiel:**
1. `applyGuestMoves` holt einen Gast erst beim **nächsten** Rennen ins Stammteam zurück. Nach dem Finale gibt es
   keins: Piquet war im letzten Rennen 1981 Gast bei Ligier (DNS, Ligier hatte zwei Stammfahrer, ganz Brabham
   fehlte in dem Rennen) und ging als Ligier-Fahrer in `processSeasonEndEvents`. Im Folgejahr löschte die
   Jahresprüfung (`_guestYear === jahr`) nur noch das Merkmal. `race.tms` hält das Team zur Rennzeit, daher
   die zweite Team-Zeile in der Karriere-Historie — die ist für das Finale sogar richtig.
2. `processMidSeasonDismissals` prüfte kein `_guestFrom`: das Gastteam entließ einen Fahrer, der ihm nicht
   gehört, beim nächsten Rennen setzte `applyGuestMoves` ihn zurück ins Stammteam.

**Fix v0.9.21.31:** Rückholung aller Gäste am Anfang von `processSeasonEndEvents` (vor dem Regel-Guard, Gastspiele
laufen in jedem Modus); Gäste sind von der Entlassung mitten in der Saison ausgenommen. Bestehende Spielstände
werden nicht umgeschrieben.

**Messung** `SIMCORE_FROM_INDEX=1 node tests/gast-haengt.js <jahr> 30 --saisons=4`, Start 1960 + 1978, je 120 Saisons:

| | ohne Fix | mit Fix |
|---|---|---|
| Gastfahrer je Saison (1960 / 1978) | 2,9 / 1,1 | 2,6 / 1,0 |
| Gast nach dem Finale noch beim Gastteam | 1 / 6 | 2 / 3 (wird jetzt zurückgeholt) |
| davon still beim Gastteam geblieben, ohne Saisonende-Transfer | 1 / 3 | **0 / 0** |
| Gast mitten in der Saison vom Gastteam entlassen | 5 / 7 | **0 / 0** |

⚠ **Messfalle:** „hängt nach dem Finale" wird VOR dem Saisonwechsel gezählt und sinkt durch den Fix nicht — der
Fehler ist erst die Zeile „still beim Gastteam". Die Fälle sind selten (≈ 0,03 je Saison je Lücke): unter 30 Sims
× 4 Saisons ist ein einzelner Lauf ohne Treffer kein Beleg.

**Langzeittest mit Fix (05.11.2026, 1000 Saisons):** `gast-haengt.js <jahr> 20 --saisons=10`, Start 1950/1960/1975/1990/2010,
je 200 Saisons, Ergebnis `tests/output/gast-langzeit.txt`:

| Start | Gäste je Saison | hängt nach Finale | still beim Gastteam | Gast entlassen | Gast DNS (DNS gesamt) |
|---|---|---|---|---|---|
| 1950 | 1,5 | 1 | 0 | 0 | 0 (1057) |
| 1960 | 2,0 | 3 | 0 | 0 | 0 (1449) |
| 1975 | 0,5 | 5 | 0 | 0 | 0 (1271) |
| 1990 | 0,0 | 0 | 0 | 0 | 0 (680) |
| 2010 | 0,0 | 0 | 0 | 0 | 0 (609) |

Alle 9 hängenden Gäste wurden am Saisonende zurückgeholt. ⚠ **Messfalle:** ab Start 1990 entstehen in der Kette
keine Gastspiele, die Zeilen 1990/2010 belegen dort nichts. „still" prüft nur bis zur vorletzten Saison der Kette
(nach der letzten läuft kein `processSeasonEndEvents`). Im Spiel bestätigt (Nutzer 05.11.2026): Wechsel-Anzeige in
der Off-Season; der Gastfahrer-Teil ist im Spiel noch offen.

**DNS nur für Vertragsfahrer (Nutzer 05.11.2026, v0.9.21.31):** Piquets DNS im Finale 1981 war der Zufallswurf
`_dnsRateFor` — der traf jeden Qualifizierten, auch Gäste. Gäste sind jetzt ausgenommen. Gastspiele in ein volles
Team bleiben erlaubt: in Ären mit mehr als zwei Wagen je Team (1960er) ist „voll" erst zu definieren (Nutzer).

**Off-Season: die abgeschlossene Saison zeigte schon die neuen Teams.** Der Markt läuft in `processSeasonEndEvents`
(Saisonende-Fenster), archiviert wird erst in `startNewSeason`. Die Karriere-Historie baute die laufende Saison
aus `driver.team`. Jetzt Team zur Rennzeit aus `GAME_STATE.results` (+ `tms`), `driver.team` nur vor dem ersten
Rennen. Browser-Prüfung `node tests/offseason-steckbrief.js 1980`: ohne Fix 2 von 2 gewechselten Fahrern falsch
(Scheckter: Zeile „Fittipaldi", Rennen Ferrari/Arrows), mit Fix 6 von 6 richtig, kein pageerror.
**Nachgezogen (Nutzer 05.11.2026):** Kopf zeigt das Team der abgeschlossenen Saison + Zusatz „ab 1982: Ligier", Team-Steckbrief (Fahrerkarte, Historie, Raster) und Meldeliste lesen den Kader zur Rennzeit — zentral `teamZurRennzeit` / `offseasonTeamwechsel` / `fahrerDerSaison` / `kaderDerSaison`, Übergangszeit = `GAME_STATE._seasonEndEventsProcessed`. In der Übergangszeit zählt nur, wer in der Saison gemeldet war: ein für nächstes Jahr verpflichteter Neuling ohne Rennen erscheint nicht im alten Kader. Browser-Prüfung 1975 / 1980 / 1990: 13 Wechsler, Kopf, Team-Fahrerkarte und Meldeliste je 0 falsch, kein pageerror.
⚠ **Messfallen dabei:** (1) die Prüfung muss DNQ/DNS aus `tms` mitzählen, sonst wirkt „Lotus / Penske" (Henton 1975, DNQ für Penske) falsch; (2) Fahrer eines am Saisonende AUSGESTIEGENEN Teams (Shadow 1980, Eurobrun 1990) fehlen in der Meldeliste der abgeschlossenen Saison, weil das Team nicht mehr in `GAME_STATE.teams` steht — schon vor dem Fix so, nicht angefasst (Nähe zu Sheet-Punkt „Team gibt auf → Off-Season-Info").

---

## Lesbarkeit: Schriftkontrast in allen Themes (12.10.2026)

Gemessen mit `node tests/kontrast-audit.js --alle`: jeder sichtbare Text in 7 Themes ×
Desktop 1366 / Handy 390 × allen Tabs, Unter-Tabs, 10 Modals, Reserve-Pool, Grid-,
Kalender-Editor, Debug-Log, Junior-Welt. Schwelle WCAG AA 4,5:1 (große Schrift 3:1).

| Dunkle Themes (ohne Weiß auf hellen Buttons) | < 3:1 | 3–4:1 | 4–4,5:1 |
|---|---|---|---|
| vorher (v0.9.21.4) | 8.579 | 17.029 | 5.053 |
| nachher | 152 | 290 | 1.179 |

**Die Ursachen, nach Gewicht:**
1. `--text-tertiary` lag in 5 von 7 Themes unter 4,5 (slate 2,6) → angehoben, in dark/slate
   auch `--text-secondary`, damit die Abstufung bleibt.
2. **Buttons erben die Schriftfarbe nicht** (Browser: `buttontext` = schwarz). Alle Tab- und
   Unter-Tab-Buttons mit `.bg-secondary` standen schwarz auf dunkel (1,15:1) → `button { color: inherit }`.
3. Ergebnisraster im Profil: ~7-px-Kürzel mit `opacity:0.7` auf Positionsfarben.
4. Teamfarben als Schrift (Lotus `#111`, Tyrrell `#00008B`: 1,0–1,3:1) → `lesbareTextfarbe()`.
   **Seit 15.10.2026 geändert:** Das Mischen Richtung Weiß ist verworfen. Ferrari `#DC0000` wurde
   dabei zu `#EC7373`, also lachsfarben, und der Nutzer will die Original-Hexcodes. Grund: Ein reines
   Rot schafft auf `#232936` höchstens 3,65:1. Jedes Rot über 5:1 kippt zwangsläufig ins Rosa oder
   ins Orange. Gerechnet und ebenfalls verworfen: erst Sättigung hochdrehen (`#FF6666`) und
   Ausweichen Richtung Orange (`#FF6B25`, sieht aus wie McLaren). **Jetzt:** Die Farbe bleibt original.
   Unter 5:1 hängt die Funktion `;text-shadow:` mit einem Halo in der Gegenfarbe an, die Alpha
   steigt mit dem Defizit (0,35–0,9). Sie liefert also ein **Style-Fragment**, kein reines Hex,
   und darf nur in `style="color:${…}"` stehen. Das Audit klammert Halo-Texte aus, weil WCAG
   Schatten nicht misst.
   **17.10.2026, für Teamnamen ebenfalls verworfen:** Der weiche Halo (1–2 px Unschärfe) wirkt bei
   13–14-px-Schrift verwaschen (Williams-Blau dunkel, McLaren-Silber hell). Verglichen per Screenshot:
   harte 1-px-Kontur (dunkel okay, hell klobig), Kontrastfeld nur für Problemteams (wirkt seltsam,
   weil 11 von 12 Zeilen ein Feld bekommen und eine nicht). **Jetzt `teamNamensFeld(colors)`:** JEDER
   Teamname ist ein Feld in der Hauptfarbe, Schrift = erste weitere Teamfarbe ab 4,5:1, sonst
   Weiß/Fast-Schwarz. Fläche < 1,5:1 gegen `--bg-card` → Pflichtrand in der ersten Teamfarbe, die
   sich abhebt (McLaren 1996 hell: Marlboro-Rot). Gilt in `renderTeamNameColored` und den vier
   Matrix-Zeilen; Zahlen in Teamfarbe (Profil-Kacheln) behalten den Halo.
   Messfallen: viele Teams haben nur EINE Farbe (Williams 1995 `#005AFF`, Red Bull) → Weiß-Ersatz.
   Die Matrix rechnet mit `ensureReadable()` (hellt dunkle Farben auf) → für das Feld die ROHEN
   `getTeamColors`-Werte nehmen. Matrix-Span hatte `flex:1` → Feld lief über die ganze Spaltenbreite.
   Test: Sonderfall-Blatt mit 16 Fällen (`screenshots/teamfeld-karriere-*.png`).
5. **12 Farbklassen benutzt, aber nie definiert** (`text-black/70`, `text-green-400`, …) → erbten
   die Theme-Farbe. Weltmeister-Kasten im Saisonende: helle Schrift auf `#ffd700`, 1,01:1.
6. Feste Rot/Grün/Blau/Grau inline → `--text-neg`, `--text-pos`, `--text-info`, `--accent-main-text`.

**Regel:** Schriftfarbe nur über Theme-Variable oder `lesbareTextfarbe()`. `--accent-main` und
`--accent-blue` sind auch Button-Hintergrund für weiße Schrift — als Schrift zu dunkel,
als Grund zu hell. Deshalb eigene Textvarianten statt die Akzentfarbe zu verschieben.

⚠ **Messfallen:**
- `body` hat `transition: color 0.3s`. Wer direkt nach dem Theme-Wechsel misst, liest
  **Zwischenfarben** (`#1a1a1a` im Dark-Theme). Das Audit schaltet Transitions ab.
- Modals über dem Inhalt: ohne Wurzel-Element misst man die Seite dahinter mit.
- Verläufe wertet das Audit mit der *schlechtesten* Farbe. Bei den Teamköpfen der Meldeliste
  (135°-Diagonale, Name links auf `colors[0]`, Gegenfarben-Schatten) ist das zu streng —
  der Großteil der übrigen 152 Stellen unter 3:1 ist dieser Fall.
- Das Audit ignoriert `text-shadow`. Der frühere 1-px-Umriss um Teamnamen zählte deshalb nicht.
- **Gefilterte Kategorie verdeckt Regressionen:** Die Auswertung „dunkle Themes ohne Weiß auf hellen
  Buttons" übersah, dass der Button „Datensätze" `--text-tertiary` als HINTERGRUND nutzte — durch das
  Aufhellen fiel Weiß darauf von 4,8 auf ~2,5. Vor dem Verschieben einer Text-Variable prüfen, ob sie
  irgendwo als `background` steht (`grep "background.*var(--text-"`); jetzt fester Wert `#475569`.

**Bewusst offen:** Weiß auf hellen Buttons (Exportieren grün 2,5, Komplette Saison blau 3,7,
Hauptbutton rot 3,8; ~3.100 Stellen) und das helle Theme „modern" (~2.200, v. a. `--accent-gold`
als Schrift 3,0). `--text-muted` ist 80× ohne Fallback benutzt und nirgends definiert — erbt
damit die Elternfarbe und ist lesbar; nicht „reparieren", ohne nachzumessen.

---

## Fahrer-Karrieren: Bogen und Pace-Entwicklung (seit v0.9.18.5)

Eine Karriere hat einen **Bogen** – Aufstieg, Zenit, Abbau. Wer an `developDriverPace`,
`checkCareerEnds` oder den Alterskurven dreht, misst ihn vorher und nachher.

| Befehl | Zweck |
|---|---|
| `node tests/karriere-peak.js <export.json>` | Drei Gruppen gegen F1DB: Realität, echte Fahrer im Save, generierte |
| `node tests/karriere-peak-sim.js 1980 160 2010 --laeufe=3` | Simuliert und misst – für A/B **ohne** und **mit** `SIMCORE_FROM_INDEX=1` |
| `node tests/pace-kurve-real.js` | Die **Zielkurve** aus `PACE_RATINGS` (160 reale Fahrer) |
| `node tests/feld-spreizung.js <export.json>` | Spreizung des Feldes je Ära gegen F1DB — Zielkurve für carSpeed/Form |

**Die reale Zielkurve** (gemessen, nicht geschätzt): Debüt bei **88,5 %** des eigenen
Peaks, Zenit im Karrierejahr **4,2**, danach **2,95** Pace-Punkte Abbau pro Jahr. Der
pro Jahr geschlossene Gap-Anteil **steigt** (32/42/46/53 %).

⚠ **Messfallen:**
- **Der Bogen kommt aus dem ABBAU nach Jahr 4, nicht aus einem Rookie-Tal.** In der
  Pace gibt es kein Tal (Debüt 88,5 %). Eine fallende Lernkurve ist falsch herum.
- **`potentialPace` muss mitfallen, wenn `pace` fällt.** Sonst sieht der Aufbau im
  Folgejahr wieder einen offenen Gap und holt den Altersverlust zurück – dieses
  Tauziehen ließ den Abbau jahrelang unsichtbar verpuffen.
- **Zielwert ist Gruppe B, nicht die nackte Realität.** Echte Fahrer im Spielstand
  fahren in derselben Engine und Feldgröße; was sie nicht erreichen, liegt an der
  Feldzusammensetzung, nicht an der Fahrerkurve (→ *Das Feld ist zu ausgeglichen*).
- **Feldgröße kontrollieren.** Von Feld Ø53 auf Ø29 ändert sich die reale Flachheit
  nur 32 → 35 % – aber prüfen, sonst misst man ein Artefakt (s. Ticker-Realismus).
- `debutYear` ist bei generierten Fahrern das **Erzeugungsjahr**, nicht das Debüt
  (Ø 3,1 Jahre Pool davor). Karrierejahre immer über `getF1DebutYear()` /
  `getCareerYears()`.
- Rücktritte im Sim-Lauf erst **nach `processTeamChanges()`** abgreifen, sonst fehlen
  die Entlassungen (16 statt ~300).

### Der Karrierestart ist FELDGROESSEN-gebunden — nicht beliebig kalibrierbar

Dieselben echten Fahrer mit derselben echten Pace-Kurve, nur nach Aera getrennt:

| Gruppe B, Karriereende | Feld Ø | Abschnitt 1 | Flachheit |
|---|---|---|---|
| vor 1980 | 81 | 27 % | **28 %** |
| alle Aeren | 59 | 30 % | 35 % |
| ab 1995 | 25 | 34 % | 48 % |
| ab 2005 | 23 | **34 %** | **50 %** |

⚠ **Im 20er-Feld ist ~34 % / ~50 % die Grenze, nicht die nackte Realitaet (16 % / 32 %).**
Wer den Startwert darunter druecken will, muss die Pace-Kurve gegen die Daten
verbiegen — die Ursache liegt woanders.

⚠ **Die urspruengliche Erklaerung „10 Punkteraenge bei 20 Startern" ist WIDERLEGT**
(16.09.2026): die moderne reale F1 hat dieselben 10 Raenge. Nachgemessen steht der
Grund im Abschnitt *Das Feld ist zu ausgeglichen* — es fehlen die Fahrer und Teams,
die real leer ausgehen.

**NEGATIVERGEBNIS – nicht nochmal versuchen:** Den Rücktritt zu verzögern (Form- und
Trenddämpfung am Alterszweig, v0.9.18.4) bewegt die Kennzahl **nicht**. Solange die
Karriere flach ist, ändert der Zeitpunkt des Abgangs nichts.

---

## Live-Ticker: warum Balance-Fixes nicht ankamen (bis v0.9.18.0)

Bis v0.9.18.0 hatte der Live-Ticker eine **eigene** Lap-Pace-Formel und baute sein
Ergebnis aus akkumulierten Lap-Zeiten — er war damit eine zweite, stillschweigend
abweichende Engine.

Die eigene Formel war `pace*0.02` / `carSpeed*0.015`, **ohne** `experience` und **ohne**
Car-Ceiling. Ein Fahrer mit pace 95 gegen einen mit 50 war dort **0,9 % pro Runde**
schneller — in `simulateRace` entscheidet `pace` dagegen mit **0.45 von rund 100
Punkten**. Deshalb kamen Balance-Fixes im Ticker nie an. Der Umbau entfernte ~345 Zeilen
(netto 233 weniger).

**Warum das hier steht:** Der Fall zeigt dasselbe Muster wie der Karriere-Bogen weiter
oben — eine Stellschraube wird gedreht, aber ein zweiter Pfad rechnet daneben weiter,
und die Wirkung verpufft. Wer eine Balance-Änderung misst und **gar nichts** sieht,
sucht zuerst nach dem zweiten Pfad.

Die geltende Regel steht in `CLAUDE.md` unter *Simulations-Architektur*: seit .18.0 gibt
es nur noch einen Pfad, der Ticker animiert nur noch dorthin. Absicherung:
`node tests/ticker-paritaet.js --alle 40`.

---

## Das Feld ist zu ausgeglichen: niemand geht leer aus (gemessen 16.09.2026)

Ausgangsfrage des Nutzers zum flachen Karriere-Bogen: „was ist mit der Differenz, dass
noch im Schnitt die Hälfte in die Punkte fahren statt ein Drittel?"

⚠ **Die Vermutung „10 Punkteränge bei 20 Startern" war FALSCH** — und zwar meine eigene,
ungemessen behauptet. Die moderne reale F1 hat dieselben 10 Ränge. Die Messung zeigt
etwas anderes.

### Wie viele Fahrer einer Saison holen überhaupt Punkte?

⚠ **Ära-abhängig messen, nicht pauschal „generiert".** Generierte Fahrer gibt es
theoretisch in jeder Epoche (Lückenfüller, Ersatz, Privatiers) — wer nur die
Zukunftsjahre betrachtet, misst die eingefrorene Ära-Kurve und hält ein
Feldgrößen-Problem für ein Generator-Problem.

| Ära | Feld Spiel | Quote Spiel | Quote real | |
|---|---|---|---|---|
| 1950er | 105,3 | 24,4 % | 25 % | ✓ |
| 1960er | 59,5 | 42,9 % | 42 % | ✓ |
| 1970er | 50,1 | 51,7 % | ~50 % | ✓ |
| 1980er | 37,0 | **73,5 %** | 59 % | ✗ |
| 1990er | 29,4 | **77,6 %** | 59 % | ✗ |
| 2000er | 22,4 | **93,3 %** | 70 % | ✗ |
| 2010er | 21,8 | **99,1 %** | 66 % | ✗✗ |
| 2020–2025 | 20,0 | **100,0 %** | ~66 % | ✗✗ |
| 2026+ (nur generierte) | 20,0 | 99,5 % | — | |

**Die Abweichung beginnt in den 1980ern — mit ECHTEN Fahrern.** Im gemessenen Stand
(Start 1950) gab es vor 2026 überhaupt keine generierten Fahrer; das Feld war
historisch besetzt. Die Zukunft erbt also nur den Zustand der Gegenwart, sie
verursacht ihn nicht. **Ein Spielstand, der 1990 oder 2010 startet, hat das Problem
sofort** — nicht erst nach 400 Simjahren.

Bis in die 1970er trifft das Spiel die Realität genau. Dort ist das Feld groß genug,
dass viele Melder nur ein, zwei Rennen fahren und zwangsläufig leer ausgehen.

**Das Punktesystem ist NICHT die Ursache** — `getPointsForPosition` (index.html ~26902)
ist ära-korrekt: 5 Ränge bis 1960, 6 bis 2002, 8 bis 2009, 10 ab 2010. Geprüft.

Aussagekräftiger als die Quote ist die **absolute** Zahl: real holen über siebzig Jahre
stabil **19–22** Fahrer Punkte, und das Spiel trifft sie mit 18,5. Was fehlt, sind die
Fahrer, die real **leer ausgehen** — 1980er real ~15 davon, im Spiel ~10; 2010er real
~10, im Spiel praktisch keiner.

⚠ **Messgrenze:** Der ausgewertete Stand enthält keine generierten Fahrer vor 2026. Ob
ein Generator-Fahrer in den 1950ern sich ära-gerecht verhält (also auch mal leer
ausgeht), ist damit **nicht gemessen** — dafür bräuchte es einen Stand mit Lücken in
den frühen Jahrgängen.

### Der fehlende Tiefpunkt: Nullsaisons

Auch hier ära-getrennt, und auch hier verläuft der Bruch quer durch die **historische**
Phase — nicht zwischen echt und generiert:

| Karriere in … | n | mit ≥1 Nullsaison | **erste** Saison punktlos |
|---|---|---|---|
| Spiel 1950–1969 | 82 | 96,3 % | 59,8 % |
| Spiel 1970–1989 | 29 | 86,2 % | 48,3 % |
| Spiel 1990–2009 | 22 | **45,5 %** | **13,6 %** |
| Spiel 2010–2025 | 11 | **0,0 %** | **0,0 %** |
| Spiel 2026–2100 | 132 | 4,5 % | 0,8 % |
| Spiel 2400–2585 | 377 | 1,1 % | 0,0 % |
| — real, alle Ären | 215 | 88,8 % | 62,8 % |
| — real, Ende ab 2000 | 46 | 71,7 % | 32,6 % |

In den 50ern und 60ern trifft das Spiel die Realität (96 % gegen 89 %). Ab den 90ern
bricht es weg, ab 2010 gibt es **keine einzige** punktlose Saison mehr — real ist es in
derselben Zeit noch jede dritte Debütsaison.

**Das ist der fehlende Tiefpunkt in Abschnitt 1 des Karriere-Bogens** (38 % statt real
16 %) — nicht eine falsch kalibrierte Pace-Kurve. Die stimmt seit .18.5.

### Nur EINE Kennzahl liegt daneben — die Punktequote

Gemessen mit `node tests/feld-spreizung.js <export.json>`, vier Kennzahlen je Ära:

| | Betrag | vorzeichenbehaftet | |
|---|---|---|---|
| Punktequote | 17,7 | **+17,6** | **DANEBEN** |
| letztes Team | 4,4 | −0,4 | trifft — ⚠ **Vorzeichen kippt** |
| Champion-Anteil | 3,2 | −3,2 | trifft |
| DNF-Quote | 2,6 | +0,7 | trifft |

**Die Punktequote ist die einzige systematische Abweichung**, und sie geht immer in
dieselbe Richtung: zu viele Fahrer punkten. Spitze und Ausfallrate sind richtig
modelliert — es fehlt nur der Schwanz.

⚠ **Zwei Messfallen, beide selbst hineingelaufen:**

1. **Der Mittelwert der Beträge verdeckt kippende Vorzeichen.** „Letztes Team" trifft
   mit −0,4 scheinbar perfekt — tatsächlich ist das Spiel in den 1950ern **zu hart**
   (0,0 gegen real 9,4) und ab 2000 **zu weich** (5,4 gegen 1,0). Zwei echte Fehler,
   die sich gegenseitig aufheben. Das Werkzeug warnt seither explizit.
2. ⚠ **KORREKTUR einer früheren Zahl in diesem Dokument:** Der Champion-Anteil stand
   hier mit „real 38,5 % gegen Spiel 13,5 %". **Falsch** — beide Werte waren auf
   unterschiedlich gefilterten Kohorten berechnet (nur Karrieren ab 4 Saisons, nicht
   aktive). Über die vollständige Saisonkohorte sind es **real 18,2 % gegen Spiel
   16,8 %** — die Kennzahl **trifft**. Wer Anteile misst, muss bei Spiel und Realität
   dieselbe Grundgesamtheit nehmen.

**Die DNF-Quote ist der Gegenbeweis, dass so eine Kalibrierung möglich ist:** Sie folgt
der realen Ära-Kurve bereits genau — 52,2 % in den 1980ern, 11,9 % heute, Abweichung
im Schnitt 2,6 Punkte. Das Rauschen aus Ausfällen ist also **nicht** die Ursache; diese
Hypothese wurde aufgestellt und sofort widerlegt.

### Power-to-Weight trennt moderne Autos NICHT

Aus dem Recherche-Sheet des Nutzers (PS und Leergewicht je Wagen und Jahr):

| Jahr | Top-Team | Backmarker | Spanne |
|---|---|---|---|
| 1965 | 0,461 | 0,258 | Faktor 1,8 |
| 1985 | 1,596 | 0,994 | Faktor 2,3 |
| **2025** | 1,313 | **1,319** | **praktisch null** |

2025 hat der Haas dieselbe PS/kg wie der McLaren. Power-to-Weight taugt damit für die
**Ära-Skalierung** und den **Serienvergleich** (F1 1,313 · F2 0,780 · F3 0,565 · Kart
0,250 — relevant für die Junior-Welt), **nicht** für die Rangfolge innerhalb einer
modernen Saison.

Bemerkenswert: Real ist die technische Spanne früher **groß** und heute **klein**, die
Punktespreizung aber genau umgekehrt (letztes Team 9,4 % → 0,4 %). Kleine technische
Unterschiede erzeugen heute also große Ergebnisunterschiede — weil sie über eine ganze
Saison konsistent wirken und kaum noch Ausfälle dazwischenfunken.

### Warum die Spanne nicht durchschlägt

Nominell ist sie da: carSpeed Ø68,0 bis Ø95,9 (Spanne 27,8), Fahrer-pace Ø59,9 bis
Ø86,3 (Spanne 26,4). Sie übersetzt sich nur nicht ins Ergebnis. In `simulateRace`
(index.html ~14071):

```
_effPace * _paceFactor * 0.45  +  (trocken: 15)  +  experience * 0.15  +  _effCarSpeed * 0.20
```

- 28 Punkte carSpeed-Spanne × 0.20 = **5,6** Performance-Punkte
- Rauschen: **±6 bis ±16** (`_halfVar = 6 + (100 - Konstanz) * 0.10`)
- dazu ein **fester Sockel von 15**, der alle gleich anhebt

Der Abstand zwischen bestem und schlechtestem Auto ist damit kleiner als das Rauschen
eines einzelnen Rennens. Deshalb punktet jeder.

▶ **OFFEN, nicht angefasst:** Der Hebel wäre die Gewichtung oder der Sockel in
`simulateRace` — die zentrale Engine, die der Live-Ticker seit .18.0 miterbt. Jede
Änderung dort wirkt auf Titelverteilung, DNF-Raten und Ticker-Parität. Verwandt:
`project_presence_vs_fieldsize` (Startfeld zu klein, 19,8 gegen real 22,7) und die
offene carSpeed-Herkunft — Konstrukteurspunkte messen Auto UND Fahrer.

---

## Vakuum-Saison: die Ursache ist zerlegt (17.09.2026)

`node tests/vakuum-saison.js <jahr> [laeufe] [--quali]` fixiert das Drumherum —
echte Fahrer, echte Teams, echtes Startfeld aus F1DB — und misst, was `simulateRace`
allein daraus macht. Alles, was hier noch abweicht, kommt aus carSpeed, der
Elo-Übersetzung oder der Form-Vielfalt.

**Mechanik:** nicht das Fahrerfeld wird umgebaut, sondern `qualifyingResults` gesetzt.
Seit v0.9.17.14 gilt „das Rennen folgt der Qualifikation", also bestimmt das
Quali-Ergebnis Teilnehmer **und** Startplätze. Deckung real → Spiel: **100 %**.

### Bei IDENTISCHEM Feld punkten zu viele — das ist die Engine

Die belastbare Größe ist die **absolute Zahl der Punktefahrer**, nicht die Quote: Die
Quote hängt mechanisch an der Feldgröße (10 Punkteränge auf 22 Fahrer ergeben eine
höhere Quote als auf 29, ohne dass die Engine anders rechnet).

| bei identischem Feld, 10 Läufe | Spiel | real | Differenz |
|---|---|---|---|
| 1988 (36 Starter) | 19,5 | 17 | **+2,5 Fahrer** |
| 2010 (27 Starter) | 24,1 | 19 | **+5,1 Fahrer** |

**Das Feld ist fixiert, die Deckung 100 % — also kommt das vollständig aus
`simulateRace`.** Die Abweichung ist in der modernen Ära doppelt so groß: enge Felder
strafen eine zu flache Leistungsübersetzung härter.

⚠ **KORREKTUR einer früheren Zerlegung in diesem Dokument** (17.09.2026, am selben Tag):
Hier stand, rund 19 von 34 Punkten der Abweichung kämen aus der Feldzusammensetzung und
nur 10 aus der Rennsimulation. **Falsch.** Die Rechnung zog die Spielstand-Abweichung
(+34,0, bezogen auf *alle Fahrer einer Saison*) von der Vakuum-Abweichung (+14,9,
bezogen auf *die Starter eines Jahres*) ab — zwei verschiedene Grundgesamtheiten, die
Differenz ist bedeutungslos. Nutzer-Einwand: „die meldungen an sich nicht das problem
sondern die leistung, der erfolg, was daraus gemacht wird, deswegen das vakuum."

**Die dritte Anteils-Falle derselben Art in einer Sitzung.** Merksatz: Eine Differenz
von Differenzen ist nur zulässig, wenn ALLE vier Werte dieselbe Bezugsgruppe haben.
Sonst absolute Zahlen nehmen.

**Was die Feldgröße damit zu tun hat: sie ist ein eigenes Thema, keine Ursache.** Im
vollen Spielstand fehlen Fahrer im Feld (21,8 gegen real 29,4), was die *Quote*
zusätzlich hochtreibt. Die Leistungsverteilung wird dadurch nicht erklärt — die weicht
schon bei perfektem Feld ab.

### Was die Engine gut kann

| | 1988 | 2010 |
|---|---|---|
| Ø Rangabweichung, reale Top 10 | 1,57 Plätze | **1,22 Plätze** |
| Top-3-Überschneidung | 93 % | 63 % |
| Meister getroffen | 10 % | 60 % (fiktive Quali: 80 %) |

Die Rangfolge trifft die Engine bei korrektem Feld **sehr genau**. Das stützt den
Befund von oben: Spitze und Reihenfolge stimmen, es fehlt der Schwanz.

⚠ **Messfallen:**
- **Streichresultate.** Bis 1990 zählten nur die besten N Rennen (1988: 11 von 16).
  Das Werkzeug rechnet beide Seiten **ohne** Streichresultate, deshalb führt 1988 dort
  Prost statt Senna. „Meister getroffen 10 %" ist für solche Jahre kein Qualitätsmaß —
  Rangabweichung und Top-3 lesen.
- **Spiel-IDs sind keine F1DB-Slugs.** Die Standings-Keys tragen Zeitstempel; ohne
  Auflösung über `histId` vergleicht man Äpfel mit Birnen und bekommt Trefferquoten
  von 100 % neben Top-3 von 0 % (genau so zuerst passiert).
- **Ein Fahrer ohne gültiges `team` wird in `simulateRace` stillschweigend
  übersprungen.** Deshalb weist das Werkzeug die Deckung aus; unter ~90 % ist das
  Ergebnis wertlos.
- Indy 500 der 50er fliegt raus — anderes Rennen, eigenes Feld.

▶ **Folge für die Kalibrierung:** Der Hebel liegt in `simulateRace` — carSpeed-Gewicht,
Elo-Übersetzung, Form-Vielfalt. Zielgröße ist die **absolute Zahl der Punktefahrer**:
2,5 bis 5,1 zu viel bei fixiertem Feld, mit wachsender Abweichung in der modernen Ära.

Das Startfeld (`project_presence_vs_fieldsize`) bleibt ein **eigenes, paralleles**
Thema: Es fehlen Melder (21,8 gegen real 29,4), was die Quote zusätzlich verzerrt und
die Meldelisten betrifft — aber es erklärt die Leistungsverteilung nicht und ist keine
Vorbedingung für die Kalibrierung.

---

## Form-Vielfalt kalibriert, carSpeed-Gewicht verworfen (v0.9.18.6)

Zielgröße war die **absolute Zahl der Punktefahrer bei fixiertem Feld**
(`tests/vakuum-saison.js`). Fünf Jahre, je 10 Läufe, Deckung überall 100 %.

### Der wirksame Hebel: `BAD_DAY_PACE_FACTOR`

`_paceFactor` war ein Alles-oder-nichts-Schalter: an einem schlechten Tag fiel
`pace * 0.45` **komplett** weg — bei pace 85 sind das 38 Performance-Punkte, bei einem
kontinuierlichen Rauschen von nur ±8,5. **Der Einbruch war viermal so groß wie das
eigentliche Rauschen** und traf einen Fahrer mit Konstanz 75 in jedem vierten Rennen.
Ein Spitzenfahrer fiel dadurch regelmäßig auf Hinterbank-Niveau und räumte
Punkteplätze frei. Real bricht er nicht ein — er fällt aus (DNF, separat modelliert)
oder fährt seine Leistung.

Jetzt `0.70`: ein schlechter Tag kostet 30 % der Pace statt 100 %. Die Konstanz bleibt
voll wirksam, sie bestimmt weiter die **Häufigkeit**.

| Jahr | Baseline | nur BAD_DAY 0.70 | + carSpeed 0.26 |
|---|---|---|---|
| 1965 | +5,8 / 3,07 | +5,4 / 2,89 | +4,8 / **4,09** |
| 1988 | +2,5 / 1,57 | −0,6 / 1,73 | −0,3 / 1,59 |
| 1995 | +3,3 / 2,51 | +2,6 / 2,55 | +3,3 / 2,52 |
| 2010 | +5,1 / 1,22 | +1,5 / 1,29 | +0,7 / 1,16 |
| 2018 | **+0,0** / 1,28 | −0,2 / 1,42 | **−1,2** / 1,49 |
| **Ø Betrag** | **3,34** / 1,93 | **2,06** / 1,98 | **2,06** / **2,17** |

*(Fahrer-Differenz / Rangabweichung über die realen Top 10)*

### NEGATIVERGEBNIS: das carSpeed-Gewicht bringt nichts

`CAR_SPEED_WEIGHT` von 0.20 auf 0.26 (und 0.32) getestet: **keine** weitere
Verbesserung der Zielgröße (Ø 2,06 wie ohne), aber die Rangabweichung verschlechtert
sich von 1,98 auf 2,17 — und 2018, das ohne carSpeed-Änderung fast perfekt trifft
(−0,2), rutscht auf −1,2. Bei 0.32 wird es deutlicher (Ø −1,6 bei 1988).

Die carSpeed-**Spanne** ist also nicht das Problem und ihr Gewicht auch nicht. Der Wert
steht seit .18.6 als benannte Konstante da, damit die nächste Messung nicht wieder bei
einer Magic Number anfängt — aber **nicht ohne neue Messung anfassen**.

### ▶ OFFEN: die Ära-Abhängigkeit bleibt

1965 (+5,4) und 1995 (+2,6) liegen weiter daneben, 1988/2010/2018 treffen auf unter
einen Fahrer. Eine **globale** Konstante kann das nicht lösen — die Abweichung streut
ära- und jahresabhängig. Der nächste Schritt wäre, `BAD_DAY_PACE_FACTOR` (oder die
Streuung insgesamt) ära-abhängig zu machen, wie es `ERA_RETIREMENT_AGE` für die
Karrierelänge längst ist. Dafür braucht es mehr Messpunkte je Ära als fünf Jahre.

⚠ **Messfalle, selbst hineingelaufen:** Zuerst auf 1988 und 2010 kalibriert — dort traf
es glänzend (−0,3 / +0,7). Die Validierung auf drei **ungesehenen** Jahren zeigte die
Überanpassung: 1965 +4,8, und 2018 wurde von +0,0 auf −1,2 **verschlechtert**.
Kalibrierwerte immer auf Jahren prüfen, die nicht zur Kalibrierung dienten.

**Abgesichert:** `node tests/ticker-paritaet.js --alle 40` → 40/40 identisch.

### Gegenprobe: steigt dadurch die Dominanz des Besten?

Nutzer-Einwand zur Streuungs-Senkung: „ist form jetzt glatter als sonst, also dominanz
des besten fahrers wahrscheinlicher? das muss nicht sein, war vorher schon leicht zu
viel." Berechtigt — weniger Zufall heißt zwangsläufig konsistentere Spitze. Gemessen:

| | Punktanteil des Führenden | | | Siege des Führenden | | |
|---|---|---|---|---|---|---|
| | Baseline | .18.6 | real | Baseline | .18.6 | real |
| 1988 | 20,3 % | 22,0 % | 26,3 % | 6,1 | **7,0** | 7 |
| 2010 | 16,2 % | 16,6 % | 13,3 % | **8,5** | **7,1** | 5 |
| 2018 | 17,1 % | 16,6 % | 19,2 % | 8,7 | 8,3 | 11 |

**Die Dominanz steigt nicht.** Der Punktanteil bleibt stabil (±1,7), die Siege werden
realistischer. Mechanischer Grund: Der schlechte Tag traf vorher **alle**, auch die
Schwachen — bricht ein Hinterbänkler ein, ändert das an der Spitze nichts; bricht ein
Starker ein, gewinnt meist ein anderer Starker.

Der Eindruck „vorher schon leicht zu viel" trifft für 2010 zu (8,5 Siege statt real 5)
und wird durch den Eingriff **verbessert** (7,1).

▶ **Eigener offener Punkt, keine Folge der Änderung:** Die Siegverteilung streut
jahresabhängig — 2010 zu dominant (7,1 gegen 5), 2018 zu wenig (8,3 gegen 11). Dieselbe
Ära-Abhängigkeit wie bei den Punktefahrern.

⚠ **Regel:** Wer die Streuung in `simulateRace` senkt, misst die Dominanz mit.
`tests/vakuum-saison.js` gibt sie seit .18.6 aus — ohne diese Gegenprobe tauscht man
ein Problem gegen ein anderes.

---

## Ära-Abhängigkeit: das AUTO zählt heute mehr, nicht weniger (v0.9.18.7)

### Der Messfehler, der beinahe durchging

Erst hatte ich die **Elo-Spanne** verdächtigt: 1965 drängen sich 40 Starter auf 27
Pace-Punkten, 2018 verteilen sich 20 auf 40 (Deckung jeweils 100 %). Also eine
Feld-Spreizung eingebaut, die die Spanne auf ein festes Maß streckt.

⚠ **Nutzer-Einwand, methodisch entscheidend:** „elo in der zweiten aufgabe darf nicht
die erste aufgabe der ären beeinflussen. das darf kein Bias sein." Genau das war es:
Die Zielspanne war **am modernen Feld abgelesen** und alten Ären aufgezwungen. Die
Spreizung wurde zurückgenommen — Wirkung war ohnehin marginal (1965 Spearman 0,018 →
0,094).

⚠ **Und ein zweiter Fehler im selben Anlauf:** „Elo korreliert 1965 nur mit 0,414 mit
dem Endstand" gelesen als „Elo ist dort schlecht". Falsch — diese Korrelation misst
auch, **wie stark das Auto den Endstand bestimmt**. Ein Weltklassefahrer im schwachen
Auto landet hinten, ganz ohne Datenfehler.

### Die bias-freie Messung

Rein aus F1DB, Konstrukteurswertung gegen Fahrerwertung — ohne Spiel, ohne Elo:

| Jahr | 1965 | 1975 | 1985 | 1990 | 2010 | 2024 |
|---|---|---|---|---|---|---|
| Auto erklärt den Endstand | −0,17 | 0,38 | 0,48 | **0,93** | **0,97** | 0,94 |

**Heute bestimmt das Auto den Endstand fast vollständig, früher kaum.** Und zwar
entgegen der Technik: Die Power-to-Weight-Spanne war früher **größer** (1965 Faktor 1,8;
2025 praktisch null). Der Grund ist die Feldzusammensetzung — heute fährt jeder Vollzeit
im Werkswagen, früher mischten Gelegenheitsfahrer in guten Autos und Stammfahrer in
schlechten das Bild.

⚠ **Spearman korrekt rechnen.** Der erste Versuch ergab Werte wie −5,642 — unmöglich für
eine Korrelation. Ursache: Fahrer-Ränge (0–47) gegen Team-Ränge (0–10) gerechnet. Beide
Größen müssen Ränge über **dieselbe** Menge sein.

### `ERA_CAR_WEIGHT` statt konstantem Gewicht

Ein konstantes carSpeed-Gewicht kann beides nicht treffen: 0.26 half 2010
(Rangabweichung 1,22 → 1,16) und schadete 1965 (3,07 → 4,09). Jetzt ära-abhängig,
0.14 (50er/60er) bis 0.27 (ab 2010).

Die Werte sind **bewusst flacher** als die gemessene Korrelation: Die Messung sagt, wie
stark das Auto den **Endstand** erklärt, nicht welchen Anteil es an **einem**
Rennergebnis hat. Wer die Korrelation direkt als Gewicht einsetzt, verwechselt Wirkung
mit Ursache.

### Ergebnis über sieben Jahre, drei davon ungesehen

| | Ø Fahrer-Abweichung | Ø Spearman |
|---|---|---|
| Baseline (.18.6, konstant 0.20) | 3,03 | 0,703 |
| **`ERA_CAR_WEIGHT`** | **2,27** | 0,710 |

Validiert auf 1975, 1995, 2005 — die nicht zur Kalibrierung dienten. Größter Gewinn
1995 (+4,5 → +0,7 Fahrer).

### ▶ OFFEN: zwei Ausreißer und eine Obergrenze

- **2005 fehlen 6,5 Punktefahrer** (real 24, Spiel 17,5) — hier streut das Spiel zu
  **wenig**, das Gegenteil des ursprünglichen Befunds. Schon in der Baseline so (−7,1),
  also kein Nebeneffekt dieser Änderung.
- **1975 −3,1** Fahrer, leicht schlechter als Baseline (−2,6).
- **1965 bleibt bei Spearman 0,064.** Dort war real die Zuordnung Auto ↔ Endstand
  nahezu zufällig (−0,17); was eine Simulation dort überhaupt treffen kann, ist offen.
  Keine Streuungs- oder Gewichtsfrage mehr.

**Abgesichert:** `node tests/ticker-paritaet.js --alle 40` → 40/40 identisch.

### Nachtrag 18.09.2026: die 1960er sind ein TAL, und zwei Ausreißer sind historisch

**Ganze Kurve statt Stichjahre.** Auf die Nutzerfrage, ob eine Fünf-Jahres-Prüfung die
Nachbarjahre abdeckt, alle 75 Jahre gerechnet:

| Dekade | Ø | Ø Sprung Jahr→Jahr |
|---|---|---|
| 1960er | 0,04 | **0,25** ⚠ unruhig |
| 1970er | 0,43 | 0,12 |
| 1980er | 0,71 | 0,19 |
| 2010er | 0,92 | **0,06** |

**Ab 1970 trägt ein Stichjahr** — Nachbarjahre springen nur 0,06–0,19. Die 1960er sind
unruhig, schwanken aber um **null**: dort erklärt das Auto in keinem Jahr etwas, ein
niedriger Wert ist für alle richtig.

**1950–57 ist doch messbar** (Nutzer-Hinweis): Die Konstrukteurs-WM lässt sich nach der
1958er Regel nachrechnen — nur das bestplatzierte Auto je Konstrukteur, 8-6-4-3-2.
Ergebnis **0,28 bis 0,44, Ø 0,36** — also **deutlich höher als die 1960er (0,04)**.

⚠ **Die 1960er sind ein Tal, nicht der Beginn einer Steigung.** Ära der Kundenmotoren,
das halbe Feld fuhr Coventry Climax und war technisch gleich; in den 50ern standen
Werks-Alfa und -Mercedes gegen Privatiers. `ERA_CAR_WEIGHT` bildet das jetzt ab
(1950er 0.19, 1960er 0.15).

**NEGATIVERGEBNIS:** Die Korrektur bringt **keine messbare Verbesserung** —
Spearman-Mittel 0,626 vorher wie nachher über sechs Jahre. Behalten, weil datentreu
begründet, nicht weil sie hilft.

### Die zwei großen Ausreißer sind historische Sonderfälle

| | real | Spiel | davon nicht abbildbar |
|---|---|---|---|
| **1955** | 24 Punktefahrer | 15,0 | **4 nur durch geteilte Autos** (23 `sharedCar`-Zeilen) |
| **2005** | 24 Punktefahrer | 17,9 | **3 nur durch den 6-Starter-US-GP** (Michelin-Farce) |

Beides kann das Spiel nicht abbilden und soll es auch nicht — geteilte Fahrzeuge gibt
es nicht, und ein Rennen mit sechs Startern ist ein Einzelereignis. ⚠ **Die
Punktefahrer-Zahl ist in solchen Jahren kein faires Maß.** Ab 1965 gibt es keine
`sharedCar`-Zeilen mehr.

### Neue Kennzahl: Renn-Deckung

Die gemeldete Deckung bezog sich auf das gesetzte **Quali**. Gemessen 2005: in 6 von 19
Runden stand ein Fahrer im Quali und fehlte im Rennen — `simulateRace` filtert still
(Team nicht in `GAME_STATE.teams`, `homeOnly`, Indy-Regel, Status). Das Werkzeug weist
jetzt beides aus; **1988 erreicht nur 95,2 %**, 2005 und 2010 über 99 %.

### 18.09.2026: Der Melde-Filter verfälschte JEDE Vakuum-Messung alter Jahre

Bei der Suche nach den Ausreißern 1965 und 1975 aufgefallen: Die Renn-Deckung fiel mit
dem Alter des Jahrgangs.

| Jahr | 1955 | 1965 | 1975 | 1988 | 2005 | 2010 |
|---|---|---|---|---|---|---|
| vorher | **83,2 %** | **87,0 %** | **89,4 %** | 94,6 % | 99,4 % | 99,5 % |
| nachher | **97,2 %** | **97,3 %** | **97,9 %** | 94,3 % | 99,4 % | 99,5 % |

**Ursache: der Privateer-/Meldeplan.** In alten Ären ist fast jeder Zweite als
Privatier markiert, und `privateerEntersRace` entscheidet unabhängig vom Qualifying
über die Teilnahme — im Vakuum falsch, denn wer real in der Startaufstellung stand, hat
nachweislich teilgenommen. Das Werkzeug setzt jetzt `isPrivateer`, `scheduledRaces` und
`homeOnly` für gesetzte Fahrer zurück.

⚠ Der Grid-Cap war es **nicht**: `getGridSize` trifft die reale Starterzahl exakt, kein
Rennen lag darüber. Erst geprüft, dann verworfen.

⚠ **Alle früheren Aussagen dieses Dokuments zu 1955/1965/1975 beruhten auf einem bis zu
17 % zu kleinen Feld.** Die korrigierten Werte weichen nur wenig ab (1975 −3,5 → −3,0;
1965 +4,9 → +4,5), aber das war Glück, nicht Methode.

### ▶ WIDERLEGT: „das Spiel skaliert nicht mit den Punkteplätzen"

| Jahr | Punkteplätze (Rennen × Ränge) | real | Spiel |
|---|---|---|---|
| 1965 | 10 × 6 = 60 | 16 | **20,5** |
| 1975 | 14 × 6 = 84 | 21 | 18,0 |
| 1995 | 17 × 6 = 102 | 18 | 18,9 |
| 2005 | 19 × 8 = 152 | 24 | **16,8** |
| 2018 | 21 × 10 = 210 | 20 | 18,6 |

**Das Spiel produziert fast immer 16–19 Punktefahrer, real schwankt es zwischen 16 und
24.** Real skaliert die Zahl mit den verfügbaren Punkteplätzen — das Spiel nicht. Bei
2005 heißt das konkret: im Spiel bleiben ~10 Fahrer über 19 Rennen ohne jeden Punkt,
real nur 3.

⚠ **Diese Deutung war falsch — aus zwei Datenpunkten geschlossen.** Über alle 75 Jahre
gerechnet (Indy der 50er raus) korreliert die Zahl der Punktefahrer mit **nichts**
davon:

| Rennzahl | Punkteränge | Punkteplätze | Feld/Rennen | Starter gesamt |
|---|---|---|---|---|
| 0,256 | 0,044 | **0,119** | 0,211 | −0,062 |

1950: 6 Rennen, 5 Ränge → **16** Punktefahrer. 2024: 24 Rennen, 10 Ränge → **21**.
Vervierfachte Rennzahl, verdoppelte Ränge, fünf Fahrer mehr.

**Warum das stabil bleibt:** 1950 fuhren **46 verschiedene Starter** bei 6 Rennen, 2018
nur **20** bei 21 Rennen. Wenige Rennen mit buntem Feld und viele Rennen mit konstantem
Feld ergeben dieselbe Zahl — das kompensiert sich.

Das Spiel liegt mit 16–19 damit **im realen Band** (16–26, Schwerpunkt 17–21). Die
verbliebenen Abweichungen sind **Einzeljahre** (1965 +5,0; 2005 −3,6), kein
systematischer Skalierungsfehler. Nutzer-Einwand dazu: „immer 16-19 jede saison ergibt
kein sinn, gerade wenn es kleine kalender gibt und 24er kalender" — die Erwartung ist
intuitiv, die Realität verhält sich aber genauso flach.

▶ **Geprüft und verworfen:** Die reale DNF-Spreizung nach Teamstärke (schwache Teams
fallen öfter aus) reicht als Erklärung nicht — 2005 beträgt sie nur 5,2 Punkte, 2018
sogar 2,9.

▶ **Offen und vermutlich zusammenhängend:** 1965 bleibt bei Spearman 0,138. Dort war
real die Zuordnung Auto ↔ Endstand nahezu zufällig (−0,17), die Elo-Spanne ist mit 27
die engste aller Ären. Eine Obergrenze dessen, was dort überhaupt treffbar ist, ist
nicht bestimmt.

### 18.09.2026 (2): Indy synchronisiert und ein Spearman-Bug — beide Ausreißer weg

**Nutzeridee:** „2005er indy real und fiktion rausrechnen. und indy 500 1950-1960
sowieso, da ganz andere fahrer- und team-welt und eh fix 33 starter."

Das Werkzeug überging Indianapolis im **Spiel**, rechnete es in der **realen** Referenz
aber mit. Das Spiel wurde also gegen Punkte gemessen, die es nie erreichen konnte:

| | real MIT Indy | real OHNE | Differenz |
|---|---|---|---|
| 1950 | 22 | 16 | 6 |
| **1955** | 24 | **17** | **7** |
| 1960 | 24 | 19 | 5 |
| 2005 | 24 | 21 | 3 |

Jetzt bestimmt `gefahreneRunden()` die Menge **einmal** und beide Seiten nutzen sie.
Ausgeschlossen werden das Indy 500 der 50er (eigene Fahrer- und Teamwelt, fix 33
Startplätze) und Rennen mit unter 60 % der medianen Starterzahl — das trifft den US-GP
2005 (6 Starter nach dem Michelin-Rückzug) und sonst nichts.

### ⚠ Spearman-Bug im Werkzeug — alte Jahre waren systematisch zu schlecht

Aufgefallen, weil 1955 plötzlich **−1,520** ergab, unmöglich für eine Korrelation.
Ursache: `simRang` kam aus der vollen Spiel-Tabelle (0..m), `realRang` aus der realen
(0..n) — die d²-Formel setzt aber Permutationen **gleicher Länge** voraus. Je größer
der Längenunterschied, desto falscher: alte Jahre mit vielen Gelegenheitsfahrern traf
es am härtesten. Derselbe Fehler war zuvor schon in der Auto-Dominanz-Messung
aufgetreten und dort korrigiert worden — im Werkzeug blieb er stehen.

### Stand nach beiden Korrekturen

| Jahr | Fahrer-Differenz | Spearman (vorher → jetzt) |
|---|---|---|
| 1955 | **+0,5** | −1,52 → **0,736** |
| 1965 | +5,0 | 0,138 → **0,687** |
| 1975 | −2,3 | 0,598 → 0,714 |
| 1988 | **+0,0** | 0,801 → 0,808 |
| 1995 | +1,1 | 0,767 → 0,777 |
| 2005 | −3,6 | 0,898 → 0,941 |
| 2010 | +1,4 | 0,934 → 0,944 |
| 2018 | −1,9 | 0,946 → 0,947 |
| **Ø** | **1,98** | **0,819** (vorher ~0,63) |

**1965 war nie bei 0,12** — das war der Bug. Und 1955 ist mit korrekter Referenz
praktisch perfekt. Beide „offenen Ausreißer" der letzten Runden waren Messfehler, kein
Balancing-Problem.

▶ **Offen:** 1965 punkten weiter 5,0 Fahrer zu viel, 2005 3,6 zu wenige — das
Skalierungsmuster (das Spiel produziert immer 16–19 Punktefahrer) besteht fort.
⚠ Und: `ERA_CAR_WEIGHT` wurde gegen die **falschen** Spearman-Werte bewertet
(„keine messbare Verbesserung"). Diese Aussage ist damit hinfällig und müsste neu
geprüft werden.

### 18.09.2026 (3): ERA_CAR_WEIGHT gemessen und ZURÜCKGENOMMEN

Die Bewertung „keine messbare Verbesserung" beruhte auf den fehlerhaften
Spearman-Werten und war hinfällig. Nachgeholt mit korrigierter Messung, **zehn
Saisons** statt vier, über `tests/vakuum-batch.js`:

| | konstant 0.20 | Ära-Kurve 0.15–0.27 |
|---|---|---|
| Ø Punktefahrer-Abweichung | **2,13** | 2,56 |
| Ø Spearman | 0,809 | 0,810 |
| Ø Rangabweichung | **5,63** | 5,67 |

Die Kurve war in **6 von 10 Jahren schlechter** und verbesserte die Rangfolge nicht.
Zurückgenommen, `CAR_SPEED_WEIGHT` ist wieder konstant 0.20.

⚠ **LEHRE, die den ganzen Anlauf erklärt:** „Wie stark X den **Endstand** erklärt" ist
nicht „welches Gewicht X in der **Rennformel** braucht". Der Endstand summiert eine
ganze Saison inklusive Ausfällen, Feldstruktur und Meldeverhalten; das Gewicht wirkt
auf ein einzelnes Rennen. Ich hatte genau das in den Code-Kommentar geschrieben
(„verwechselt Wirkung mit Ursache") und es dann trotzdem getan.

**Die Auto-Dominanz-Messung selbst bleibt gültig** (real 1965 −0,17 bis 2010 0,97, aus
F1DB, bias-frei) — sie sagt nur nichts über das richtige Gewicht in `simulateRace`.

### Das Punktefahrer-Ziel ist SAISONSPEZIFISCH

Auf Nutzerwunsch legt `tests/vakuum-batch.js` das Ziel jetzt **pro Saison** fest statt
gegen eine globale Zahl zu messen. Es gibt keine gute globale Zahl: real schwanken die
Punktefahrer zwischen **16 (1965) und 26 (1982)**, ohne systematischen Zusammenhang mit
Rennzahl (0,256), Punkterängen (0,044) oder Punkteplätzen (0,119).

```
SIMCORE_FROM_INDEX=1 node tests/vakuum-batch.js              Standardsatz, 12 Saisons
SIMCORE_FROM_INDEX=1 node tests/vakuum-batch.js 1965,1988 8  eigene Auswahl
node tests/vakuum-batch.js --alle 5                          jedes 5. Jahr ab 1950
```

Für A/B denselben Aufruf zweimal: ohne `SIMCORE_FROM_INDEX` (Vorher, letzter Monolith)
und mit (Nachher, Arbeitskopie).

**Stand über zehn Saisons:** Ø Abweichung 2,13 Fahrer, Ø Spearman 0,809.
Größte Ausreißer bleiben 1965 (+5,0) und 2005 (−4,2).

⚠ **Deckungs-Warnungen ernst nehmen:** 1982 (86,8 %) und 1995 (83,3 %) liegen deutlich
unter den übrigen Jahren — dort misst das Werkzeug ein anderes Feld als das reale, die
Zahlen sind entsprechend weich. Ursache noch nicht bestimmt.

### 18.09.2026 (4): Nicht-Starter blieben im Feld — die letzte Deckungslücke

Die auffälligen Deckungswerte (1982 86,8 %, 1995 83,3 %) hatten eine einfache Ursache,
die drei falsche Fährten überlebt hat:

⚠ **Die realen Starter zu setzen genügt nicht — die ÜBRIGEN müssen raus.** Fahrer aus
`SEASON_DATA`, die ein Rennen real nicht bestritten, blieben im Kader und konkurrierten
um dieselben Startplätze. Ferrari stand 1982 dadurch mit drei Autos da, und
`simulateRace` warf einen heraus — **ohne DNQ, DNS oder sonst eine Spur**. Gilles
Villeneuve fehlte so in Rennen, die er real gefahren ist. Das Werkzeug setzt jetzt
`team = null` für alle, die in der jeweiligen Runde nicht real starteten.

Geprüft und verworfen auf dem Weg dorthin: der **Grid-Cap** (26 = 26, passt exakt), die
**Team-Kapazität** (1982 hatte real gar keine Drittwagen, max 2 Autos) und der
**Privateer-Filter** (war schon behoben).

| | 1982 | 1995 |
|---|---|---|
| Deckung vorher | 86,8 % | 83,3 % |
| **nachher** | **99,0 %** | **99,3 %** |

⚠ Die Punktefahrer-Werte wurden dadurch teils **schlechter** (1995 +1,3 → +2,2) — vorher
wurde mit einem zu kleinen Feld gemessen, das zufällig näher am realen Ergebnis lag.
Spearman verbessert sich dagegen überall (1995 0,782 → 0,826).

### Stand über zehn Saisons, alle Messfehler behoben

| Jahr | Ziel | Ist | Diff | Spearman | Deckung |
|---|---|---|---|---|---|
| 1955 | 17 | 16,0 | −1,0 | 0,777 | 96,6 % |
| 1961 | 17 | 18,8 | +1,8 | 0,623 | 96,2 % |
| 1965 | 16 | 21,5 | **+5,5** | 0,655 | 96,0 % |
| 1975 | 21 | 20,3 | −0,7 | 0,690 | 97,8 % |
| 1982 | 23 | 19,3 | **−3,7** | 0,872 | 98,9 % |
| 1988 | 17 | 17,5 | +0,5 | 0,797 | 98,8 % |
| 1995 | 18 | 20,2 | +2,2 | 0,826 | 99,3 % |
| 2005 | 21 | 18,3 | −2,7 | 0,933 | 99,3 % |
| 2010 | 19 | 20,2 | +1,2 | 0,938 | 99,5 % |
| 2018 | 20 | 19,3 | −0,7 | 0,936 | 99,5 % |
| **Ø** | | | **2,00** | **0,805** | |

Sechs von zehn Saisons liegen unter 1,5 Fahrern Abweichung. Die Ausreißer sind **1965
(+5,5)** und **1982 (−3,7)**, und das Vorzeichen kippt — es ist also kein einheitlicher
Fehler.

▶ **Offen:** Die 50er/60er erreichen weiterhin nur 96 % Deckung (gegen 99 % ab 1982).
Dort geht noch etwas verloren, das keine der geprüften Ursachen erklärt.

### 18.09.2026 (5): VOLLAUF über alle 75 Saisons — „das Spiel zieht zur Mitte"

⚠⚠ **Am 24.09.2026 zum größten Teil als Messartefakt erkannt** (s. Abschnitt „Die
Rauschgrenze" unten). Der reale Wert ist EINE Saison mit ihrem ganzen Zufall, der
Spielwert ein Mittel über 4 Läufe. Das allein ergibt bei den Fahrern r ≈ −0,70 und
einen mittleren Fehler von ~1,71. Die Fahrer-Kennzahl liegt damit an ihrer
Rauschgrenze. Bei den Teams bleibt ein echter Rest.

Nutzerfrage: „sind das einzelfälle die besonders hervorstechen, weil du wirklich jedes
jahr geprüft hast?" Nein — es waren zehn von 75 Jahren. Nachgeholt mit
`node tests/vakuum-batch.js --alle 1 4`, ausgewertet mit `tests/vakuum-verteilung.js`.

⚠ **Die benannten Ausreißer waren Stichproben-Artefakte.** 1982 liegt nicht einmal
unter den zehn größten, 1965 nur auf Platz 6. Der tatsächliche Ausreißer ist **1989 mit
−11,8** (Ziel 29, Ist 17,3) — das Jahr mit 39 Meldungen und Vor-Qualifikation, in dem
real 29 verschiedene Fahrer punkteten.

**Die Verteilung ist gesund:** Ø Betrag 1,84 · Median 1,5 · 67 % aller Jahre unter 2
Fahrern · nur eines über 6. Vorzeichenbehaftet −0,08, also kein globaler Drall.

### Der stärkste Zusammenhang im Datensatz

| Abweichung korreliert mit | |
|---|---|
| Jahr | −0,286 |
| Rennzahl | −0,270 |
| Renn-Deckung | −0,218 |
| **Ziel-Zahl** | **−0,703** |

**−0,703 heißt: das Spiel zieht zur Mitte.** Wo real viele punkten, hat es zu wenige; wo
real wenige punkten, zu viele. Real reicht die Spanne von **12 (1953) bis 29 (1989)**,
das Spiel bleibt bei 16–21.

⚠ **Damit ist meine eigene Widerlegung von vorhin zu kurz gegriffen.** Der Nutzer hatte
eingewandt, „immer 16-19 jede saison ergibt kein sinn". Ich hatte gezeigt, dass die
reale Zahl nicht mit Rennzahl oder Punkterängen skaliert — und daraus geschlossen, das
Spiel liege im Band. Richtig ist: Sie skaliert nicht mit dem **Kalender**, schwankt aber
sehr wohl (12 bis 29), und dieser Schwankung folgt das Spiel nicht. Der Einwand war
berechtigt, nur die vermutete Ursache nicht.

### Zweites Muster: die Engine wird mit dem Jahr besser

| Dekade | Ø Diff | Ø Spearman | Ø Deckung |
|---|---|---|---|
| 1950er | **+1,55** | 0,680 | 96,6 % |
| 1960er | +1,28 | 0,744 | 96,3 % |
| 1970er | −0,80 | 0,758 | 98,0 % |
| 1980er | **−1,93** | 0,865 | 98,8 % |
| 1990er | −0,74 | 0,865 | 99,1 % |
| 2000er | −0,23 | 0,926 | 99,2 % |
| 2010er | +0,67 | 0,947 | 99,3 % |
| 2020er | −0,78 | 0,950 | 99,2 % |

Spearman steigt **monoton** mit dem Jahr (Korrelation 0,848), von 0,680 auf 0,950. Und
das Vorzeichen der Abweichung kippt um 1970 von plus nach minus — alte Jahre zu viele
Punktefahrer, 1970–90er zu wenige.

▶ **Der eigentliche offene Punkt ist damit benannt:** nicht einzelne Jahre, sondern die
fehlende Spreizung. Das Spiel müsste in Saisons wie 1989 (29 reale Punktefahrer) deutlich
breiter streuen und in Saisons wie 1953 (12) enger. Werkzeug für jeden Versuch:
`tests/vakuum-batch.js --alle 1 4` plus `tests/vakuum-verteilung.js` — Stichproben haben
hier zweimal in die Irre geführt.

### 18.09.2026 (6): Die Ursache sind die TEAMS, nicht die Fahrerstreuung

Der Vollauf hatte „das Spiel zieht zur Mitte" ergeben (Korrelation −0,703). Die Frage
war, **wodurch** die reale Zahl schwankt. Über 75 Jahre gemessen:

| Die reale Punktefahrer-Zahl korreliert mit | |
|---|---|
| **Teams mit Punkten** | **0,602** |
| **Top-2-Konzentration** | **−0,555** |
| Teams gesamt | 0,312 |
| Rennzahl | 0,276 |
| Feld pro Rennen | 0,229 |
| DNF-Quote | 0,139 |

**Die Zahl der Punktefahrer ist im Kern die Zahl der punktenden TEAMS.** 1953 punkten
3 Teams und 12 Fahrer; 1989 sind es 16 Teams und 29 Fahrer. Wer die Fahrerzahl treffen
will, muss die Teams treffen.

Und genau dort weicht das Spiel ab:

| Jahr | Teams mit Punkten Spiel → real | Fahrer-Differenz |
|---|---|---|
| 1953 | 6 → 3 (**+3**) | +3,3 |
| 1965 | 6 → 6 (0) | +4,5 |
| 1978 | 10 → 14 (**−4**) | −4,8 |
| 1989 | 11 → 16 (**−5**) | −11,8 |
| 2005 | 9 → 9 (0) | −2,7 |
| 2010 | 10 → 9 (+1) | +2,3 |

Gleiches Vorzeichen, gleiche Größenordnung. **Bei großen Feldern punkten im Spiel zu
wenige Teams** — 1989 nur 11 von 20 statt real 16. Bei zehn Teams (moderne Ära) stimmt
es. Die Kennzahl steht seit .18.9 in `tests/vakuum-saison.js`.

### Geprüft und verworfen: die Ausfälle

Naheliegende Erklärung wäre, dass im Spiel die schwachen Teams zu oft ausfallen und
deshalb nicht punkten. **Das Gegenteil ist der Fall:**

| DNF-Spreizung (schwach minus stark) | Spiel | real |
|---|---|---|
| 1989 | 14,3 | **21,5** |
| 2010 | 7,4 | **21,9** |
| 1978 | **−4,6** | 14,2 |

Im Spiel fallen schwache Teams **zu selten** aus, 1978 sogar seltener als die starken.
Sie kommen also häufiger ins Ziel als real — und punkten trotzdem nicht. Damit bleibt
nur die **Leistungslücke**: die schwachen Autos sind zu weit weg, um bei einem
Ausfall vorne hineinzurutschen.

▶ **Das ist ein eigenständiger Realismus-Befund**, unabhängig vom Punktefahrer-Thema:
die DNF-Verteilung nach Teamstärke ist im Spiel viel zu flach (7–14 statt real ~21).

▶ **Nächster Schritt:** nicht an der Fahrer-Streuung drehen (die ist über
`BAD_DAY_PACE_FACTOR` kalibriert), sondern an der **Spreizung der Teamstärken bei
großen Feldern**. Zielgröße ist „Teams mit Punkten" je Saison, nicht die Fahrerzahl.

### 18.09.2026 (7): Die Leistungspyramide — `TEAM_PYRAMID_EXP` von 1.8 auf 1.4

Die Ursache der fehlenden punktenden Teams steckt in einer **Setzung, nicht in Daten**.
`carSpeed` wird nicht roh aus `SEASON_DATA` genommen, sondern aus dem **Rang** neu
berechnet (index.html:10338 und ~24262, seit v0.9.14.53):

```
carSpeed = 60 + pos^EXP * (max - 60)      pos = 1 beim Besten, 0 beim Letzten
```

⚠ **Der Exponent wirkt feldgrößenabhängig** — das erklärt, warum die Abweichung
ausgerechnet bei großen Feldern auftrat:

| | Teams mit carSpeed ≤ 65 |
|---|---|
| 10 Teams, exp 1.8 | 4 |
| **20 Teams, exp 1.8** | **7** |
| 20 Teams, exp 1.4 | 5 |

Bei 20 Teams landeten die Plätze 12–20 zwischen 60 und 65 — praktisch ununterscheidbar
und alle chancenlos. Bei 10 Teams traf das kaum jemanden, deshalb passten die modernen
Jahre.

⚠⚠ **Die ursprünglich hier stehende A/B-Tabelle war UNGÜLTIG** (1,33 → 1,09, „1989 von
−10,8 auf −4,5"). Sie maß nicht die Fahrer, sondern die **Teams** — Ursache und
Richtigstellung stehen im nächsten Abschnitt. Ersetzt durch den Vollauf unten.

**A/B über alle 75 Saisons, je vier Läufe, gepaart (19.09.2026):**

| | EXP 1.8 | EXP 1.4 | Delta | SE | t |
|---|---|---|---|---|---|
| Ø \|Punktefahrer-Abweichung\| | 1,88 | 1,76 | −0,12 | 0,13 | **−0,94** |
| Ø \|Team-Abweichung\| | 0,97 | 0,88 | −0,10 | 0,06 | **−1,51** |
| Ø Spearman | 0,832 | 0,834 | +0,002 | 0,003 | 0,52 |

**Kein Effekt ist nachweisbar.** Alle drei Kennzahlen zeigen in die gewünschte Richtung,
keine erreicht Signifikanz; bei den Fahrern ist exp 1.4 in 34 Jahren besser und in 36
schlechter. Der große Sprung, den die alte Tabelle zeigte, existiert nicht.

**Warum der Wert trotzdem stehen bleibt:** 1.4 ist nicht schlechter, und die
Feldgrößen-Analyse oben gilt unabhängig von der Messung — bei 20 Teams liegen unter exp
1.8 sieben Teams im ununterscheidbaren Band 60–65, unter 1.4 nur fünf. Das ist ein
Argument aus der Formel, kein gemessener Gewinn. Wer ihn misst, braucht mehr als vier
Läufe je Jahr: bei SE 0,13 verschwindet ein Effekt dieser Größe im Rauschen.

**Das ursprüngliche Problem bleibt gelöst:** Der Exponent kam in v0.9.14.53, weil rohe
SD-Werte für Backmarker zu hoch waren (Minardi 2001 pace 78 → 60). Der **letzte Platz
liegt bei jedem Exponenten exakt auf dem Floor 60** (pos = 0) — angehoben wird nur das
Mittelfeld.

Beide Fundstellen nutzen jetzt die gemeinsamen Konstanten `TEAM_PYRAMID_FLOOR` und
`TEAM_PYRAMID_EXP`; vorher stand der Wert zweimal als Magic Number im Code, einmal davon
mit einem toten Kommentar („Variant B: _EXP = 2.0").

▶ **Offen:** 1989 bleibt mit **−9,3** der größte Ausreißer (nicht −4,5, das war die
Team-Zahl), 1991 mit −6,0 der zweite, 1965 mit +5,0 unverändert.

---

### 19.09.2026: Der Parser des Batch maß zwei Sitzungen lang die TEAMS

**Wie es passierte.** `vakuum-batch.js` liest die Zahlen aus der Textausgabe von
`vakuum-saison.js`. Am 18.09. kam dort die Zeile „Teams mit Punkten" **vor** die Zeile
„Fahrer mit Punkten" — ab da gab es zwei Zeilen der Form `Spiel X real Y Differenz Z`,
und beide Muster des Batch trafen die erste davon:

| Muster | fand | Folge |
|---|---|---|
| `/real\s+(\d+)\s+Differenz/` | Teams-Zeile | Teamzahl in der Ziel-Spalte |
| `/Differenz\s+([+-][\d.]+)\s+Fahrer/` | Teams-Zeile | **Ø Betrag des ganzen Vollaufs falsch** |

Das zweite ist die Falle, die zweimal durchging: **`\s` matcht auch den Zeilenumbruch.**
Das Muster verlangte das Wort „Fahrer" — und fand die Team-Differenz, gefolgt von
`\n  Fahrer mit Punkten`. Ein Regex, der nach „Fahrer" sucht, kann die Teamzahl liefern.

Am 18.09. fiel nur der erste Fehler auf (die Ziel-Spalte sah unstimmig aus). Ich hielt
den Ø Betrag daraufhin für unbetroffen, „weil er aus einem anderen Regex stammt" — er
stammte aus dem zweiten, der denselben Fehler hatte.

**Tragweite, über `git log` eingegrenzt** (die Teams-Zeile kam mit `9d0e364`, 21:31):

| Messung | gültig? |
|---|---|
| Vollauf Ø 1,84 (Abschnitt 5, 21:01 gelaufen) | ✅ echte Fahrer-Zahl |
| A/B `TEAM_PYRAMID_EXP` 1,33 → 1,09 (Abschnitt 7) | ❌ maß Teams |
| Vollauf Ø 0,99, „kein Jahr über 4" | ❌ maß Teams |

Der gefeierte Sprung „1,84 → 0,99" verglich eine Fahrer-Zahl mit einer Team-Zahl.

**Gegenprobe, die es sofort gezeigt hätte:** In jeder Tabellenzeile muss
`Ist − Ziel = Diff` aufgehen. Bei 1951 stand „Ziel 11, Ist 14,3, Diff +2,0" — und +2,0
war die Team-Differenz 5,0 minus 3. Diese Prüfung kostet einen Blick.

**Behoben:** alle Muster auf `Fahrer mit Punkten:` verankert, und die Teams laufen als
eigene Spalte `Ist/Ziel` in der Tabelle mit — eine Verwechslung ist damit sichtbar statt
still.

### Der korrigierte Vollauf (exp 1.4, 75 Saisons × 4 Läufe)

| | Wert |
|---|---|
| Ø Betrag | **1,76** Fahrer |
| Median | 1,3 |
| Standardabw. | 2,33 |
| vorzeichenbehaftet | +0,08 — kein globaler Drall |
| Ø Spearman | 0,832 |
| größte Abweichung | 1989 −9,3 · 1991 −6,0 · 1965 +5,0 |

69 % aller Jahre liegen unter 2 Fahrern Abweichung, zwei über 6. **Beide Muster aus
Abschnitt 5 überleben die Korrektur unverändert:**

- **„Das Spiel zieht zur Mitte"** — Korrelation der Abweichung mit der Ziel-Zahl −0,646
- **Die Engine wird mit dem Jahr besser** — Ø\|Diff\| von 2,06 (1950er) auf 0,76
  (2020er), Spearman von 0,667 auf 0,949

### Und die Kette „Teams → Fahrer" hält, jetzt über 75 Jahre

Abschnitt 6 hatte sie aus sechs Jahren geschlossen. Mit der Teams-Spalte im Vollauf ist
sie nachgerechnet:

| | |
|---|---|
| Team-Differenz ↔ Fahrer-Differenz | **r = 0,709** |
| \|Team-Diff\| ↔ \|Fahrer-Diff\| | r = 0,542 |
| relativer Fehler Teams | 0,88 von 9,1 = **9,6 %** |
| relativer Fehler Fahrer | 1,76 von 19,4 = **9,1 %** |
| **Punktefahrer je punktendem Team** | **Spiel 2,18 · real 2,12** |

Die letzte Zeile ist der Beleg: **innerhalb der punktenden Teams verteilt die Engine die
Fahrer korrekt.** Der relative Fehler ist auf beiden Ebenen praktisch gleich groß — die
Fahrer-Abweichung ist die durchgereichte Team-Abweichung, kein zusätzlicher Fehler in
der Fahrer-Streuung. Wer an `BAD_DAY_PACE_FACTOR` oder der Pace-Streuung dreht, um die
Punktefahrer-Zahl zu treffen, arbeitet an der falschen Stelle.

---

### 23.09.2026: 1989: `ERA_DNF_RATES` ist in den Vor-Quali-Jahren zu niedrig

Gefragt war, warum 1989 mit −9,3 am stärksten abweicht. Das ist reine Datenanalyse gegen
F1DB, kein Spiel-Lauf.

**Was 1989 real besonders macht** (nur echte Starter, DNQ/DNPQ/DNS/EX herausgefiltert):

| | Starter/Rennen | DNF-Quote | im Ziel/Rennen | Punktefahrer | davon nur 1× | Top-2-Anteil Punkteplätze |
|---|---|---|---|---|---|---|
| 1988 | 26,0 | 46,4 % | 13,9 | 17 | 3 | 46 % |
| **1989** | 26,0 | **53,8 %** | **12,0** | **29** | **11** | **39 %** |
| 1990 | 25,9 | 47,1 % | 13,7 | 18 | 5 | 43 % |
| 1991 | 25,9 | 46,5 % | 13,9 | 24 | 11 | 46 % |

Nur zwölf Autos kamen im Schnitt ins Ziel, bei sechs Punkteplätzen. Wer 1989 durchkam,
landete oft schon in den Punkten. Das erklärt 11 Fahrer mit einer einzigen Punkteplatzierung
und 16 punktende Teams.

**Im Spiel steht für 1989 aber 37 %** (`ERA_DNF_RATES`, index.html ~5542). Die Rate wird
in `simulateRace` je Starter und Rennen angewandt (~14266). Das Spiel bringt also etwa
16 statt 12 Autos ins Ziel.

| Jahr | Tabelle | real, Nenner = Starter | real, Nenner = alle Meldungen |
|---|---|---|---|
| 1984 | 62 | 60,0 | 57,4 |
| 1988 | 42 | 46,4 | 38,9 |
| **1989** | **37** | **53,8** | **36,1** |
| 1990 | 39 | 47,1 | 36,0 |
| 1991 | 39 | 46,5 | 35,8 |

Von 1988 bis 1991 passt die Tabelle zur Variante **mit DNQ/DNPQ im Nenner**. In
anderen Jahren passt sie besser zur Starter-Variante. `generate-truth.js` hat die
Quote also offenbar nicht einheitlich berechnet. Über alle 76 Jahre liegt die Tabelle
im Schnitt ~4 Punkte neben jeder der vier geprüften Zählweisen. Der große Fehler sitzt
genau dort, wo es viele Nicht-Qualifizierte gab. 1989 hatte 38,8 Meldungen auf 26
Startplätze.

⚠ **Messfalle:** `feld-spreizung.js` meldete am 16.09.2026 „DNF-Quote trifft bereits".
Das stimmt **je Ära**. Der Ära-Schnitt deckt ein einzelnes Jahr mit −17 Punkten zu.

**Passt zu beiden großen Ausreißern:** 1989 (−9,3) und 1991 (−6,0) haben beide eine
deutlich zu niedrige Tabellenrate (−17 bzw. −7,5 Punkte).

**A/B 1989, Tabellenwert 37 → 54, je 20 Läufe** (`SIMCORE_FROM_INDEX=1 node
tests/vakuum-saison.js 1989 20`):

| | 37 % | **54 %** | real |
|---|---|---|---|
| Fahrer mit Punkten | 18,8 (−10,2) | **24,3 (−4,7)** | 29 |
| Teams mit Punkten | 11,4 (−4,6) | **13,4 (−2,6)** | 16 |
| Punktequote | 40,2 % | 51,4 % | 61,7 % |
| Spearman Endstand | 0,767 | 0,753 | |
| Punktanteil des Führenden | 21,2 % | 19,1 % | 20,3 % |

Die Ausfallrate erklärt gut die Hälfte der Lücke. Der Rest von −4,7 Fahrern und
−2,6 Teams passt zur Teams-Erklärung (Leistungslücke, flache DNF-Spreizung nach
Teamstärke). Spearman sinkt um 0,014: bei mehr Ausfällen erwartbar, Standardfehler aber
nicht bestimmt.

### Danach: die ganze Tabelle einheitlich neu berechnet

**Wurzel:** `tests/generate-truth.js` teilte durch **alle** Ergebniszeilen, also samt
DNQ/DNPQ, und zählte im Zähler nur `reasonRetired`. Jetzt gilt: Nenner = echte
Starter, Zähler = jede Nicht-Zahl in `positionText` (DNF/NC/DSQ), Indy 500 1950–60
ausgenommen. F1DB gibt dort allen 33 Startern eine Platzziffer, deshalb würde es die
50er künstlich senken (mit Indy 1950: 41 %, ohne: 53 %). `ERA_DNF_RATES` ist daraus
erzeugt. In `historical_truth.json` hat sich nur das Feld `dnfRate` geändert.

Die größten Änderungen: 1950er +3 bis +7, 1978 38 → 46, 1981 40 → 49, 1989 37 → 54,
1990/91 39 → 47, 1960–65 −3 bis −5, ab 2000 durchgehend −2 bis −5.

**A/B alle 75 Saisons × 4 Läufe, gepaart** (Monolith v0.9.18.10 gegen `index.html`,
`tests/output/vakuum-alle-dnf-alt.txt` / `-neu.txt`):

| | alt | neu | Delta | SE | t |
|---|---|---|---|---|---|
| Ø \|Punktefahrer-Abw.\| | 1,80 | 1,80 | −0,003 | 0,14 | −0,02 |
| Ø \|Team-Abw.\| | 0,92 | 0,89 | −0,035 | 0,065 | −0,53 |
| Ø Spearman | 0,833 | 0,831 | −0,002 | 0,004 | −0,61 |
| vorzeichenbehaftet | −0,11 | −0,02 | | | |
| Korrelation Diff ↔ Ziel | −0,631 | −0,592 | | | |

**Global kein messbarer Effekt** (35 Jahre besser, 32 schlechter). Die korrigierten
Vor-Quali-Jahre verbessern sich alle in die erwartete Richtung:

| Jahr | Rate alt → neu | Punktefahrer-Diff alt → neu | Teams Ist/Ziel alt → neu |
|---|---|---|---|
| 1978 | 38 → 46 | −4,8 → −1,5 | 10,8 → 12,0 / 14 |
| 1988 | 42 → 46 | −1,5 → +0,3 | 9,3 → 10,3 / 10 |
| **1989** | **37 → 54** | **−8,8 → −4,8** | 12,5 → 13,5 / 16 |
| 1990 | 39 → 47 | −1,8 → +0,3 | 9,8 → 10,8 / 10 |
| 1991 | 39 → 47 | −4,5 → −3,0 | 11,0 → 11,3 / 12 |

⚠ **Einzeljahre bei 4 Läufen sind weich.** 1953 ging von +4,0 auf +6,3, obwohl die
Rate nur 45 → 50 stieg. Belastbar ist das Muster über die fünf Jahre hinweg, nicht die
einzelne Zahl. Die Korrektur bleibt drin, weil sie einen Zählfehler behebt. Das
Punktefahrer-Problem insgesamt (Ø 1,80, Zug zur Mitte −0,59) löst sie nicht: das
bleibt die Teams-Frage. Ticker-Parität 40/40 geprüft.

---

### 23.09.2026 (2): Die Ausfall-Spreizung nach Teamstärke — die Formel trifft die Hälfte

Frage des Nutzers: statt einzelner Saisons eine globale Korrektur. Die Jahresrate ist
nur die Grundlinie. Wie sie sich auf die Teams verteilt, entscheidet in `simulateRace`
`dnf = Jahresrate × (1 + (Ø reliability − team.reliability) / 100)`.

Werkzeug `SIMCORE_FROM_INDEX=1 node tests/dnf-spreizung.js`, analytisch und ohne
Würfel. Stärke = mittlerer realer Startplatz, Drittel je Jahr, Teams ab 8 Starts:

| Ära | real stark | real schwach | **real Spreiz.** | Faktor | Formel Spreiz. | r(rel, DNF) | r(rel, Stärke) | Unfall-Anteil | Spreiz. mech / Unfall |
|---|---|---|---|---|---|---|---|---|---|
| 1950er | 39,3 | 57,1 | **17,8** | 1,45 | 6,3 | −0,71 | 0,60 | 13 % | 19,3 / −1,5 |
| 1960er | 46,0 | 50,0 | **4,0** | 1,09 | 1,5 | −0,61 | 0,11 | 13 % | 3,7 / 0,3 |
| 1970er | 37,0 | 49,3 | **12,3** | 1,33 | 7,7 | −0,40 | 0,77 | 24 % | 13,5 / −1,2 |
| 1980er | 44,3 | 56,8 | **12,5** | 1,28 | 11,0 | −0,64 | 0,86 | 23 % | 9,5 / 3,0 |
| 1990er | 35,8 | 55,7 | **19,9** | 1,56 | 10,4 | −0,65 | 0,94 | 35 % | 17,3 / 2,6 |
| 2000er | 20,4 | 36,2 | **15,8** | 1,77 | 5,7 | −0,67 | 0,93 | 38 % | 11,1 / 4,7 |
| 2010er | 11,4 | 20,6 | **9,2** | 1,81 | 3,6 | −0,55 | 0,96 | 40 % | 7,4 / 1,9 |
| 2020er | 8,8 | 14,2 | **5,4** | 1,62 | 2,4 | −0,49 | 0,95 | 51 % | 2,9 / 2,5 |
| **alle** | 31,5 | 44,0 | **12,5** | 1,40 | **6,3** | −0,59 | 0,76 | 29 % | **11,0 / 1,5** |

**Vier Befunde:**

1. **Die Formel liefert die halbe Spreizung** (6,3 statt 12,5 Punkte). Am stärksten
   fehlt sie in den 1950ern, 1990ern, 2000ern und 2010ern (Faktor 2,5–2,8). Die
   1980er passen (11,0 gegen 12,5), die 1960er sind real selbst flach. Der Hebel ist
   die **Amplitude** des reliability-Terms, nicht die Jahresrate.
2. **Die Spreizung ist mechanisch, nicht fahrerisch.** Schwache Teams haben 11 Punkte
   mehr technische Ausfälle, aber nur 1,5 Punkte mehr Unfälle. Unfälle verteilen sich
   fast gleich über das Feld.
3. **Der Unfall-Anteil ist stark ära-abhängig:** 13 % in den 50ern/60ern, 51 % heute.
   Das Spiel würfelt den Typ 50/50 (`dnfType`), für frühe Epochen also viel zu viele
   Unfälle. Das betrifft die Darstellung und möglicherweise Todesfälle, nicht die
   Ergebnisse.
4. **`reliability` taugt als Vorhersage** (r = −0,59 mit der echten DNF-Quote), ist
   ab 1990 aber praktisch eine Kopie der Stärke (r = 0,93–0,96). In den 1960ern ist
   sie unabhängig (0,11). Eine stärkere Amplitude verstärkt damit ab 1990 auch den
   Abstand stark/schwach im Ergebnis.

⚠ **Messfalle:** Stärke über Punkte oder WM-Rang zu definieren, wäre zirkulär.
Unzuverlässige Teams verlieren Punkte und landen dadurch im schwachen Drittel. Deshalb
wird hier der Startplatz genommen.

⚠ Einzelwerte streuen. 1989 fiel Ferrari real zu 70 % aus, bei reliability 83. Die
Tabelle ist ein Mittel über die Jahre, kein Maßstab je Team.

---

### 23.09.2026 (3): Unfall oder Technik — der 50/50-Würfel ist ersetzt

`simulateRace` würfelte die Ausfallart 50/50. Real liegt der Unfall-Anteil (Unfall,
Kollision, Dreher an allen Ausfällen, echte Starter, ohne Indy 500) je Saison zwischen
**2 % (1965)** und **63 % (2008)**: in den 50ern/60ern meist 8–19 %, 1975–82 25–38 %,
1983–88 14–22 %, ab 1992 35–45 %, seit 2020 47–60 %. Jetzt steht er je Jahr in
`ERA_DNF_ACCIDENT_SHARE` (Quelle `generate-truth.js` → `accidentShare`).

**Folge für die Todesfälle:** Der Todes-Check wählt sein Opfer nur unter den
Unfall-Ausfällen. Gibt es keinen, fällt ein geplanter Tod still weg. Bei ~1,3
Unfall-Ausfällen je Rennen in den 50ern passiert das in gut einem Viertel der Rennen.

`node tests/death-era-mc.js 10`, 1950–2025, alt = Monolith v0.9.18.11:

| Dekade | F1-WM alt | F1-WM neu |
|---|---|---|
| 1950er | 5,7 | 5,0 |
| 1960er | 6,8 | **4,3** |
| 1970er | 9,1 | 8,3 |
| 1980er | 2,1 | 1,7 |
| 1990er | 2,8 | 1,9 |
| **Summe** | **26,5** | **21,2 (−20 %)** |

Das passt zur Überschlagsrechnung; die 1960er trifft es am stärksten (1965: 2 %
Unfälle). Bei 10 Läufen ist die Summe etwa 2,4 Standardfehler auseinander.

⚠ Messfalle: `death-era-mc.js` setzt `SIMCORE_FROM_INDEX` fest auf 1. Für ein A/B gegen
den Monolithen braucht es eine Kopie ohne diese Zeile.

Beobachtung am Rand, schon vor der Änderung so: F1 gesamt 67,7 Tote gegen real ~40.
Der Überschuss kommt vor allem aus F1-nonWM (41,2).

### 23.09.2026 (4): Todesfälle je Ebene neu abgeglichen

Auftrag des Nutzers: Die Todeszahl jeder Ebene muss realistisch bleiben. Keine festen
Toten je Rennen (kein „Spa 1960 hat einen Toten"), sondern Ära-Raten.

**1. Tote im Rennen entstehen jetzt aus Unfällen.** Jeder Unfall-Ausfall würfelt mit
`ERA_ACCIDENT_LETHALITY` (je Dekade = reale Renntote ÷ reale Unfall-Ausfälle, F1DB,
ohne Indy 500): 50er 3/98 · 60er 6/109 · 70er 5/383 · 80er 1/466 · 90er 1/621 ·
00er 0/387 · 10er 1/293 · 20er 0/154. Der Wochenend-Würfel (`ERA_DEATH_RATES`)
trägt außer beim Indy 500 nur noch Training und Qualifying. Je Dekade und nicht je
Jahrfünft, weil ein Jahrfünft nur 0–3 Tote hat. ⚠ Nenner nur Unfall-**Ausfälle**,
weil im Spiel nur ein Ausfall ein Unfall sein kann. Mit gewerteten Unfällen wären es
~7 % weniger Tote.

**2. Gastfahrer-Tote wurden nie gebucht.** Indy-Nachrücker und Lückenfüller kommen aus
dem Reserve-Pool und stehen nicht im Kader. Traf es einen, stand „Fatal" im Ergebnis,
aber der Tod fehlte in `seasonDeaths`, und der Fahrer lebte weiter. Beim Indy 500
war das ein Viertel der Renntoten (Sonde über 1000 Wochenenden 1955: 103 von 427
markierten Opfern waren Gäste). Rennen, Training und Qualifying buchen den Tod jetzt
über `_bucheGastTod`, ohne Ersatzfahrer (kein Kaderplatz).

**3. Die Anker für Tote außerhalb der WM waren zu niedrig.** Neu hergeleitet aus F1DB:
Fahrer mit WM-Start, gestorben zwischen erstem Einsatz und letztem Einsatz +1, ohne
WM-Tote. F1DB kennt keine Todesursachen. Nicht-Rennbezug ist aus Kenntnis abgezogen
und hier nachprüfbar:

| Dekade | real | Namen (abgezogen) |
|---|---|---|
| 50er | 12 | Sommer, Fry, Fagioli, Bonetto, de Tornaco, Ascari, Beauman, Rosier, de Portago, Castellotti, MacKay-Fraser, Bueb (− Claes Krankheit, − Hawthorn Straße) |
| 60er | 13 | Chimeri, Blanchard, Schell, Cabianca, Ryan, R. Rodríguez, Anderson, Russo, Clark, Scarfiotti, Spence, L. Bianchi, Solana (− Barth Krankheit) |
| 70er | 7 | McLaren, Giunti, Siffert, P. Rodríguez, Bonnier, Revson, McGuire (− G. Hill, Brise, Pace Flugzeug, − Nilsson Krankheit) |
| 80er | 4 | Depailler, Winkelhock, Bellof, de Angelis |

Alter Anker im Werkzeug: 6/4/5/2. **Indy-Fahrer** (nur Indy-500-Starts, gestorben
1950–61): 30, davon 7 am 500-Wochenende im Mai (Vukovich, O'Connor, Scarborough, Miller,
Ayulo, Andrews, Unser), − Hellings Flugzeug → **~22 in AAA/USAC/Sprint/Midget** statt
des alten Ankers ~9. ⚠ Diese Zuordnung stammt aus Kenntnis, nicht aus einer Datenbank.

**Raten:** `ERA_NONWM_F1_DEATH_RATE` 1950–59 0,020 → 0,0125,
`ERA_NONWM_INDY_DEATH_RATE` 0,040 → 0,100. Die übrigen Dekaden trafen bereits.

**Ergebnis** `node tests/death-era-mc.js 10`, vorher = Monolith mit 50/50-Würfel:

| Ebene | vorher | nachher | real |
|---|---|---|---|
| WM-Rennen | – | 14,1–15,7 (2 Läufe) | 17 |
| WM Training/Quali | – | 5,4–5,6 | 8 |
| außerhalb WM (F1) | 41,2 | 38,1 | 36 |
| Indy 500 | 3,4 | 6,1–6,6 | 7 |
| Indy außerhalb | 7,8 | 20,8 | ~22 |
| **F1 je Dekade 50er–80er** | 24,4 / 17,9 / 16,6 / 5,7 | 17,2 / 19,1 / 13,5 / 5,4 | 16 / 21 / 15 / 6 |

Alle Dekaden liegen jetzt innerhalb ±2. Die WM-Rennen liegen je Dekade im Rauschen
(3,1/3 · 5,8/6 · 4,6/5), in der Summe aber in beiden Läufen unter 17. Training/Quali
liegt mit ~5,5 unter real 8. Beides nicht nachgeregelt: bei ±1,2 Standardfehler und
Einzelzahlen von 1–3 je Dekade würde man auf Rauschen kalibrieren.

Indy 500: Restlücke ~8 %. So oft gibt es im Rennen keinen Unfall-Ausfall, in dem das
geplante Opfer liegen könnte.

### 24.09.2026: `DNF_REL_SPREAD` = 2 — Ausfälle realistisch verteilt, Ergebnis schlechter

Die Formel steht jetzt einmal, in `dnfTeamFaktor(avgRel, rel)` = `1 + DNF_REL_SPREAD ×
(avgRel − rel) / 100`. Vorher stand sie doppelt: in `simulateRace` und in der DNF-Vorschau.

**Spreizung schwach − stark mit Faktor 2** (`dnf-spreizung.js`, analytisch):

| Ära | real | Faktor 1 | Faktor 2 |
|---|---|---|---|
| 1950er | 17,8 | 6,3 | 12,7 |
| 1960er | 4,0 | 1,5 | 2,9 |
| 1970er | 12,3 | 7,7 | 15,5 |
| 1980er | 12,5 | 11,0 | **22,1** |
| 1990er | 19,9 | 10,4 | 20,8 |
| 2000er | 15,8 | 5,7 | 11,5 |
| 2010er | 9,2 | 3,6 | 7,3 |
| **alle** | **12,5** | 6,3 | **12,6** |

Im Mittel getroffen, aber die 80er fast doppelt und die 70er zu breit.

**A/B Vollauf 75 Saisons × 4, gepaart** (Monolith v0.9.18.12 mit Faktor 1 gegen
`index.html` mit Faktor 2, `tests/output/vakuum-alle-spread-alt.txt` / `-neu.txt`):

| | Faktor 1 | Faktor 2 | Delta | t |
|---|---|---|---|---|
| Ø \|Punktefahrer-Abw.\| | 1,87 | 1,95 | +0,08 | 0,47 |
| Ø \|Team-Abw.\| | 0,90 | 1,00 | +0,10 | 1,34 |
| **Teams mit Punkten, vorzeichenbehaftet** | −0,23 | **−0,58** | **−0,35** | **−5,09** |
| Punktefahrer vorzeichenbehaftet | −0,19 | −1,02 | | |
| Spearman | 0,835 | 0,832 | −0,003 | −0,97 |
| Korrelation Diff ↔ Ziel | −0,607 | −0,644 | | |

**Wie vorhergesagt:** Weil `reliability` ab 1970 fast eine Kopie der Stärke ist
(r = 0,77–0,96), nimmt die realistischere Spreizung den schwachen Teams Punkte weg.
Im Spiel punkten dadurch signifikant **weniger** Teams (t = −5,1). Am stärksten in
den 70ern (−1,23 → −1,62) und 80ern (−0,52 → −1,19), also dort, wo Faktor 2 über das
Ziel schießt. Aber auch die 90er, in denen die Spreizung passt, verschlechtern sich
(−0,15 → −0,89). Die 50er und 60er werden besser (|Fahrer| 2,68 → 1,83 und
2,07 → 1,56).

**Deutung:** Bisher haben sich zwei Fehler teilweise aufgehoben. Die zu flache
Ausfall-Verteilung hat eine zu große Leistungslücke zwischen den Teams verdeckt. Real
fallen schwache Teams häufiger aus **und** punkten trotzdem öfter. Das geht nur, wenn
sie im Tempo näher dran sind als im Spiel.

**Entscheidung des Nutzers (24.09.2026):** Zurück auf Faktor 1. Zuerst wird die
Leistungslücke der Teams angegangen, danach Faktor 2 neu gemessen. Die gemeinsame
Funktion `dnfTeamFaktor` bleibt. Mit Faktor 1 rechnet sie exakt wie die alte Formel.

---

### 24.09.2026: Die Rauschgrenze — „Zug zur Mitte" ist bei den Fahrern ein Artefakt

Auftrag: die Leistungslücke der Teams angehen. Vorher drei Prüfungen, alle reine
Datenanalyse ohne Code-Änderung.

**1. Verworfen: die Rang-Pyramide verschluckt den echten Tempo-Abstand.** `carSpeed`
entsteht nur aus dem Rang (`TEAM_PYRAMID_*`), jede Saison hat also dieselbe Kurve.
Vermutung: Dominanz-Jahre und dichte Jahre lassen sich so nicht abbilden. Gemessen mit
dem echten Abstand zur Pole (F1DB-Qualifying, Median je Team-Saison, bis 2005
`timeMillis`, ab 2006 `q1Millis`, Teams ab 8 Starts, 71 Saisons):

| Tempo-Abstand-Kennzahl | r mit realen Punkte-Teams | r mit Spiel-Abweichung Teams |
|---|---|---|
| Abstand 2. Team | 0,06 | −0,09 |
| Abstand 4. Team | −0,29 | 0,18 |
| Abstand Mitte | 0,10 | 0,08 |
| Teams innerhalb 2 % | 0,18 | −0,08 |
| **Teams gesamt** | **0,84** | **−0,26** |

Der echte Tempo-Abstand erklärt weder die reale Zahl punktender Teams noch die
Abweichung des Spiels. Real bestimmt sie die Feldgröße.

**2. Verworfen: die Tempo-Reihenfolge in `SEASON_DATA` ist falsch.** Spearman
SD-Tempo gegen reale Quali-Reihenfolge je Dekade: 50er 0,75 · **60er 0,53** · 70er 0,86 ·
80er 0,83 · 90er 0,94 · 00er 0,92 · 10er 0,92 · 20er 0,92. Kein Zusammenhang mit der
Spiel-Abweichung (r = −0,08). Nebenbefund: 1964–68 passt die Reihenfolge kaum
(1966: 0,09, 1968: 0,24).

**3. Die Rauschgrenze.** Zwei Vollläufe mit praktisch gleichem Code (v0.9.18.11
`vakuum-alle-dnf-neu.txt` gegen v0.9.18.12 `vakuum-alle-spread-alt.txt`) unterscheiden
sich nur durch Zufall. Streuung ihrer Differenz ergibt die Streuung eines Einzellaufs.

| | σ Einzellauf | σ reale Zahl über die Jahre | r(Diff, Ziel) bei perfektem Spiel | gemessen | E\|Diff\| bei perfektem Spiel | gemessen |
|---|---|---|---|---|---|---|
| Fahrer mit Punkten | 1,92 | 2,75 | **−0,70** | −0,61 | **~1,71** | 1,80–1,87 |
| Teams mit Punkten | 0,89 | 2,71 | −0,33 | −0,60 | ~0,79 | 0,90 |

Rechnung: E\|Diff\| = 0,8 × √(σ² + σ²/4), weil real ein Einzelwert und das Spiel ein
4er-Mittel ist. r ≈ −σ / σ(real). Annahme: eine reale Saison streut so stark wie ein
Spiel-Lauf.

**Folgen:**
- **Die Fahrer-Kennzahl ist ausgereizt.** Ø \|Diff\| ~1,8 liegt an der Grenze, die ein
  perfektes Spiel hätte. „Das Spiel zieht zur Mitte" ist dort fast vollständig Artefakt,
  denn das gemessene r ist sogar schwächer als das reine Rauschen.
- **Bei den Teams bleibt ein echter Rest:** r −0,60 gegen −0,33 aus Rauschen, und
  Ø 0,90 gegen 0,79. Das Spiel staucht die Zahl punktender Teams etwas. Der Rest hängt an
  der Feldgröße (r = −0,26): große Felder zu wenige, kleine zu viele.
- ⚠ **Messfalle für alle künftigen Vollläufe:** Eine Einzelsaison als Ziel hat selbst
  σ ≈ 1,9 Fahrer. Ein Jahr mit −4 ist bei 75 Jahren **erwartbar** und kein Ausreißer.
  Einzeljahre nur jagen, wenn sie über ~2,5 σ liegen (Fahrer ~5, Teams ~2,3). 1989
  (−9,3, jetzt −4,8) lag darüber, der Rest selten.

### 24.09.2026 (2): Punkteanteil je Team-Drittel — ab 2000 zu wenig für die schwachen Teams

Neue Zielgröße in `vakuum-saison.js` / `vakuum-batch.js`: Punkteanteil des starken,
mittleren und schwachen Drittels. Die Drittel richten sich nach dem realen mittleren
Startplatz, gezählt werden Fahrerpunkte je realem Konstrukteur. Vollauf 75 × 4 auf
v0.9.18.13 (`tests/output/vakuum-alle-drittel-basis.txt`):

| Zeitraum | schwaches Drittel Spiel − real | t |
|---|---|---|
| 1950–69 | +0,56 Pp | 0,6 |
| 1970–99 | −0,55 Pp | −1,6 |
| **2000–24** | **−1,26 Pp** (Spiel ~2,2 %, real ~3,5 %) | **−4,1** |
| gesamt | −0,49 Pp | −1,6 |

Je Dekade Spiel/real: 50er 3,6/1,7 · 60er 14,2/14,9 · 70er 6,8/7,9 · 80er 2,6/3,2 ·
90er 2,2/2,2 · 00er 2,9/4,6 · 10er 2,1/3,0 · 20er 1,6/2,6. Das starke Drittel liegt
im Mittel richtig (−0,25 Pp).

**Die Leistungslücke existiert, aber nur ab 2000 signifikant.** Dort bekommen die
schwachen Teams etwa ein Drittel zu wenig Punkte.

**Passt zur festen Pyramide.** Realer Quali-Abstand des schwachen Drittels zur Pole je
Dekade: 6,4 % · 3,0 · 3,0 · 6,2 · 4,7 · 2,8 · 2,6 · **1,3 %**. Die Pyramide gibt jeder
Ära dieselbe Form (Letzter = 60). Korrelation realer Abstand ↔ Spiel-Abweichung des
schwachen Drittels über 70 Jahre: **r = +0,28**. Bei engem realen Feld bekommt das
schwache Drittel im Spiel zu wenig, bei weitem zu viel. Mäßig, aber in die erwartete
Richtung. Die 80er (weiter Abstand 6,2 %, trotzdem −0,54) passen nicht ins Bild.

Zur Einordnung von Abschnitt „Die Rauschgrenze" Punkt 1: Der Tempo-Abstand erklärt
nicht die ANZAHL punktender Teams, wohl aber teilweise den ANTEIL des schwachen
Drittels. Die Anzahl war die zu verrauschte Zielgröße.

### 24.09.2026 (3): `ERA_TEAM_SPREAD` aus dem Quali-Abstand — 2000+ repariert, 70er/80er schlechter

Variante A: Spreizung der Pyramide = 9,62 × realer Quali-Rückstand des schwachen Drittels
je Dekade (50er 61,9 · 60er 28,6 · 70er 29,1 · 80er 59,6 · 90er 44,9 · 00er 27,1 ·
10er 24,9 · 20er 11,8; vorher überall ~36). `carSpeed` 1955: 96…34, 1985: 96…36,
2023: 96…84. Die Pyramiden-Formel steht jetzt einmal, in `teamPyramidCarSpeed`.

**A/B 75 × 4, gepaart** (Monolith v0.9.18.13 gegen `index.html`,
`tests/output/vakuum-alle-spreizA-alt.txt` / `-neu.txt`):

| Block | schwaches Drittel alt | neu | Δ \|Fahrer-Abw.\| | Δ Spearman | Δ \|Team-Abw.\| |
|---|---|---|---|---|---|
| 1950–69 | +0,62 (t 0,6) | +0,38 (t 0,4) | +0,24 | +0,01 | −0,17 |
| 1970–79 | −1,04 (t −1,1) | **−1,44 (t −2,5)** | **−0,80 (t −2,9)** | +0,01 | −0,57 (t −2,5) |
| 1980–89 | −0,66 (t −1,3) | **−1,47 (t −5,0)** | +0,74 (t 1,9) | +0,02 | **+0,90 (t 2,2)** |
| 1990–99 | −0,20 | −0,82 (t −1,8) | +0,38 | 0,00 | +0,14 |
| **2000–24** | **−1,39 (t −5,0)** | **−0,03 (t −0,1)** | +0,04 | **−0,02 (t −4,7)** | −0,02 |
| alle | −0,55 | −0,41 | +0,12 | 0,00 | +0,01 |

- **2000–24 repariert:** Das schwache Drittel trifft jetzt die Realität. **Preis:**
  Spearman sinkt signifikant um 0,02 (0,95 → 0,93). Das engere Feld wird bei
  unverändertem Rauschen zufälliger.
- **80er wie vorhergesagt schlechter:** Spreizung 60 macht das schwache Drittel
  chancenlos (−1,47, t −5,0), obwohl es real bei ~50 % Ausfällen 3,2 % der Punkte holte.
- **70er unerwartet:** Eine kleinere Spreizung (29 statt 36) nimmt dem schwachen Drittel
  trotzdem Anteil (−1,04 → −1,44). Das Mittelfeld profitiert vom Zusammenrücken stärker.
  Die Fahrer- und Team-Zahlen werden dabei aber besser.

**Schluss:** Der reale Quali-Abstand ist als alleinige Quelle der Spreizung nur dort
tragfähig, wo das Tempo das Ergebnis bestimmt (ab 2000, wenige Ausfälle). In den
Ausfall-Ären 70er/80er holen schwache Teams ihre Punkte über das Chaos, nicht über das
Tempo. Ein großer Quali-Rückstand darf dort nicht in eine große `carSpeed`-Lücke
übersetzt werden.

### 24.09.2026 (4): `ERA_TEAM_SPREAD` am Ergebnis kalibriert

> **Überholt am 28.12.2026 (6):** Diese Werte galten für das alte Fahrer-Gewicht 0,45/0,60. Seit v0.9.21.140: 80er 30 · 00er 28 · 10er 30 · 20er 28.

Aus den zwei Messpunkten je Dekade (Spreizung 36 und Quali-Wert) linear auf
„schwaches Drittel = real" interpoliert. Nur wo die Messung trägt (Messfehler je Dekade
≤ 0,6 Pp): **80er 17 · 90er 33 · 00er 22 · 10er 26 · 20er 22**. Die 50er bis 70er sind
zu verrauscht (±0,9–1,5 Pp; die 70er zeigten sogar eine Steigung mit falschem
Vorzeichen, die 50er hätten 80 verlangt) und bleiben bei 36.

**A/B 75 × 4, gepaart** (Monolith v0.9.18.13 mit 36 überall gegen `index.html`,
`tests/output/vakuum-alle-spreizA-alt.txt` / `-spreizA2-neu.txt`):

| Block | schwaches Drittel alt | neu | Δ \|Fahrer\| | Δ Spearman | Δ \|Teams\| |
|---|---|---|---|---|---|
| 1950–79 | +0,06 | +0,25 | −0,17 | 0,00 | **−0,26 (t −2,4)** |
| 1980–89 | −0,66 | +0,20 | +0,08 | **−0,02 (t −2,8)** | +0,46 |
| 1990–99 | −0,20 | +0,33 | −0,15 | 0,00 | −0,38 |
| 2000–09 | **−1,77 (t −3,0)** | −0,10 | −0,30 | −0,01 | −0,37 |
| 2010–24 | **−1,14 (t −4,9)** | +0,01 | −0,12 | **−0,02 (t −4,0)** | +0,07 |
| **alle** | −0,55 | **+0,16** | −0,14 | −0,01 (t −1,6) | −0,13 |

Summen: Ø \|Fahrer-Abw.\| 1,91 → **1,77** · Spearman 0,828 → 0,822 · starkes Drittel
−0,01 → −1,09 Pp.

**Das schwache Drittel stimmt jetzt in jeder Ära**, keine Abweichung ist mehr
signifikant. Fahrer- und Team-Zahlen werden leicht besser. **Preis:** Spearman sinkt
in den 80ern und ab 2010 um 0,02. Ein engeres Feld wird bei gleichem Rauschen
zufälliger, und das starke Drittel verliert gut 1 Pp.

⚠ Offen: Wo liegt die Rauschgrenze für Spearman? Auch ein perfektes Spiel erreicht
gegen eine einzelne reale Saison nicht 1,0. Prüfbar über Spearman zwischen zwei
Spiel-Läufen. Liegt Spiel↔Spiel nahe bei Spiel↔real, ist der Verlust kein echter
Realismusverlust.

### 24.09.2026 (5): Was eine Regel-Ära real ausmacht — Grundlage für Zukunfts-Ären

Frage des Nutzers: Nach 2025 enden die Ära-Tabellen, und künftige Saisons laufen mit
dem letzten Wert weiter. Braucht es künstliche Ären? Dafür gemessen, was eine Ära real
ausmacht. Ärenwechsel = große Regelumbrüche: 1954, 1961, 1966, 1983, 1989, 1995, 1998,
2006, 2009, 2014, 2017, 2022 (2026 steht an).

| Befund | Zahl |
|---|---|
| Ära-Länge | 4, 7, 5, 17, 6, 6, 3, 8, 3, 5, 3, 5, 4 → **Ø 5,8, σ 3,7** |
| DNF-Rate relativ zum Ära-Mittel, Jahr 0 / 1 / 2 / 3 / 4 / 5 / 6+ | **1,12 / 1,08** / 0,95 / 1,00 / 0,93 / 0,95 / 0,92 |
| Quali-Abstand schwaches Drittel, relativ | 0,95 / 0,98 / 1,06 / 0,98 / 0,93 / 0,87 / 1,12 → **kein Muster** |
| Spearman Teamreihenfolge Vorjahr → Jahr | Ärenwechsel **0,765 ± 0,047** (n 10) · sonst 0,675 ± 0,040 (n 55) |

**Negativergebnisse:**
- **Kein Umwürfeln beim Ärenwechsel.** Die Teamreihenfolge ist in Wechseljahren eher
  *stabiler* als sonst (nicht signifikant). Brawn 2009 und Mercedes 2014 sind
  Einzelfälle, die im Gedächtnis bleiben, kein Muster.
- **Kein Zusammenrücken innerhalb einer Ära**, jedenfalls nicht beim schwachen Drittel.

**Positiv:** Neue Regeln kosten Zuverlässigkeit. In den ersten beiden Jahren fallen
8–12 % mehr Autos aus als im Ära-Mittel.

**Umgesetzt (v0.9.18.15):** `REAL_ERA_CHANGES` bis 2026, danach würfelt
`eraChangesBis` die Längen aus den echten Längen und hält sie in
`GAME_STATE.futureEraChanges`. `eraReliabilityFactor` moduliert `getEraDNFRate` nur für
Jahre nach der Tabelle (2026: 12,3 %, 2027: 11,9 %, danach 10,5 %). Das
Saisonende-Modal kündigt einen Wechsel an („📜 Neues Reglement ab …"). Teamstärken
werden bewusst **nicht** umgewürfelt (s. oben).

**Nachtrag, These des Nutzers: „ein Ärenwechsel beendet die Dominanz"** (1959–2025):

| | Ärenwechsel (n 11) | sonst (n 56) |
|---|---|---|
| Konstrukteurs-Meister wechselt | **64 %** | 46 % |
| schnellstes Team (bester Ø Startplatz) wechselt | 45 % | 57 % |

Beim Titel ist eine kleine Neumischung möglich, beim Tempo nicht. Keiner der beiden
Unterschiede ist bei n = 11 belastbar (±15 Pp). Deshalb bleibt es beim Verzicht auf ein
künstliches Umwürfeln.

### 24.09.2026 (6): Spearman-Rauschgrenze — wo die Fahrerreihenfolge wirklich danebenliegt

⚠⚠ **WIDERRUFEN am 24.09.2026 (9):** Die Spearman-Werte dieses Abschnitts ordneten Gleichstände (punktlose Fahrer, 50er 67 %) beliebig und zwischen zwei Spiel-Läufen identisch. Mit Durchschnittsrängen verschwindet der „Modellfehler" der 50er/70er. Korrigierte Zahlen im Abschnitt (9).

Neue Kennzahl „Spearman Spiel<->Spiel" (zwei unabhängige Läufe über dieselbe
Fahrermenge wie gegen real). Vollauf 75 × 4 auf v0.9.18.15
(`tests/output/vakuum-alle-spgrenze.txt`):

| Dekade | Spiel↔real | Spiel↔Spiel (Grenze) | Diff | t |
|---|---|---|---|---|
| **1950er** | 0,647 | 0,762 | **−0,115** | **−5,7** |
| 1960er | 0,734 | 0,773 | −0,039 | −1,5 |
| **1970er** | 0,760 | 0,840 | **−0,080** | **−5,6** |
| 1980er | 0,810 | 0,809 | 0,000 | 0,0 |
| **1990er** | 0,865 | 0,901 | **−0,036** | **−4,3** |
| 2000er | 0,903 | 0,904 | −0,001 | −0,1 |
| 2010er | 0,936 | 0,940 | −0,004 | −0,8 |
| 2020er | 0,933 | 0,931 | +0,002 | 0,2 |

**Folgen:**
- **Der Spearman-Verlust aus `ERA_TEAM_SPREAD` (−0,02 in den 80ern und ab 2010) ist
  kein Realismusverlust.** Genau dort liegt das Spiel an seiner Rauschgrenze. Der Rest
  ist Zufall.
- **Echte Modellfehler in der Fahrerreihenfolge: 1950er, 1970er, 1990er.** Dort ordnet
  das Spiel die Fahrer deutlich schlechter, als der Zufall erklärt. Bei fixiertem Feld
  und realen Startplätzen bleibt als Ursache die **Fahrer- bzw. Autobewertung** dieser
  Ären (`PACE_RATINGS`, Auto/Fahrer-Gewicht; vgl. „Ära-Abhängigkeit: das Auto zählt heute
  mehr").

Leseregel: Spiel↔real < Grenze heißt Modellfehler, = heißt Zufall, > heißt, das Spiel
würfelt mehr als die Realität.

### 24.09.2026 (7): `DNF_REL_SPREAD` = 2 nach der Pyramiden-Korrektur — weiterhin nein

Gemessen wie angekündigt, nachdem `ERA_TEAM_SPREAD` die Leistungslücke behoben hat.
A/B 75 × 4, Monolith v0.9.18.15 (Faktor 1) gegen Faktor 2
(`tests/output/vakuum-alle-dnf2b-alt.txt` / `-neu.txt`):

| Block | Δ Teams mit Punkten (mit Vorzeichen) | schwaches Drittel neu | Δ \|Fahrer\| | Δ Spearman |
|---|---|---|---|---|
| 1950–69 | −0,57 (t −3,6) | −0,47 | −0,51 | −0,01 |
| **1970–89** | **−1,15 (t −4,1)** | **−1,51 (t −3,7)** | +0,22 | 0,00 |
| 1990–99 | −0,73 (t −2,3) | −0,38 | +0,30 | −0,01 |
| 2000–24 | −0,13 | −0,42 | −0,11 | 0,00 |
| alle | −0,60 (t −5,4) | −0,72 (t −2,4) | −0,07 | 0,00 |

Keine Ergebnis-Kennzahl wird besser, die schwachen Teams der 70er/80er verlieren
wieder. Ursache wie gehabt: Faktor 2 schießt dort über die reale Ausfall-Spreizung
(80er 22,1 statt 12,5). **Zurück auf 1.** Offen bliebe ein Faktor je Ära (real ÷
Formel: 50er 2,8 · 60er 2,7 · 70er 1,6 · 80er 1,1 · 90er 1,9 · 00er 2,8 · 10er 2,6 ·
20er 2,3). Sein Gewinn wäre nur, dass die Ausfälle selbst realistisch verteilt sind.
Keine Ergebnis-Kennzahl verlangt danach.

### 24.09.2026 (8): Auto-Bias — in den 50ern und 70ern zählt das Auto im Spiel zu viel

⚠⚠ **WIDERRUFEN am 24.09.2026 (9):** Die Spearman-Werte dieses Abschnitts ordneten Gleichstände (punktlose Fahrer, 50er 67 %) beliebig und zwischen zwei Spiel-Läufen identisch. Mit Durchschnittsrängen verschwindet der „Modellfehler" der 50er/70er. Korrigierte Zahlen im Abschnitt (9).
Die beiden Negativergebnisse unten (Decke, Gewicht) bleiben als Messung gültig. Sie haben nur ein Scheinproblem behandelt.

Neue Diagnose in `vakuum-saison.js`: Korrelation zwischen dem Rangfehler eines Fahrers
(Spiel − real) und der Stärke seines Autos (mittlerer realer Startplatz des Hauptteams).
Das ist die Rohzahl minus Kontrolle Spiel↔Spiel, die das Regressions-Artefakt
herausrechnet. Werte > 0 heißen: Fahrer in schwachen Autos landen im Spiel weiter hinten
als real, das Auto zählt also zu viel. Vollauf 75 × 4 auf v0.9.18.15
(`tests/output/vakuum-alle-autobias.txt`):

| Dekade | Auto-Bias | Spearman-Lücke zur Rauschgrenze |
|---|---|---|
| **1950er** | **+0,116 (t 2,3)** | −0,067 (t −2,6) |
| 1960er | −0,010 | −0,039 |
| **1970er** | **+0,140 (t 2,7)** | −0,087 (t −3,4) |
| 1980er | +0,012 | +0,005 |
| 1990er | +0,040 | −0,044 (t −3,4) |
| 2000er | −0,003 | 0,000 |
| 2010er | −0,038 | −0,012 |
| 2020er | −0,073 | −0,013 |

**r(Auto-Bias, Spearman-Lücke) über 75 Jahre = −0,48.** Die Dekaden mit echtem
Modellfehler in der Fahrerreihenfolge sind genau die, in denen das Auto zu viel zählt.

⚠ Bezug zu „`ERA_CAR_WEIGHT` gemessen und ZURÜCKGENOMMEN" (18.09.): Jene Bewertung
stützte sich auf die Punktefahrer-Zahl (inzwischen als Rauschgrenzen-Kennzahl entlarvt)
und 10 Saisons. Die Richtung damals (Auto früher schwächer gewichten) deckt sich mit
diesem Befund.

**Negativergebnis: die Auto-Decke (`_CEIL_HEADROOM`) ist nicht der Hebel.** Versuch 4 → 8
in allen Ären (`tests/output/vakuum-alle-ceil8.txt`): Der Auto-Bias der 50er sinkt
(0,116 → 0,026), der der 70er bleibt (0,140 → 0,139). Spearman ändert sich in keiner
Dekade signifikant (größte Bewegung 70er +0,011, t 1,8). Zurück auf 4.

**Negativergebnis: auch das Auto-Gewicht (`CAR_SPEED_WEIGHT`) ist nicht der Hebel.**
Versuch 0,20 → 0,10 in allen Ären (`tests/output/vakuum-alle-carw010.txt`):

| Dekade | Auto-Bias | Δ Spearman |
|---|---|---|
| 1950er | 0,116 → 0,023 | −0,013 |
| 1970er | 0,140 → **0,135** | +0,015 (t 2,2) |
| 2010er | −0,038 → −0,166 | −0,003, Punktefahrer schlechter (t 2,3) |

**Schluss aus beiden Versuchen:** Den Auto-Bias der 50er drücken beide Hebel weg, die
Fahrerreihenfolge wird dadurch nicht besser. Der der 70er reagiert auf keinen. Die
Auto-Mechanik (Decke, Gewicht) ist also **nicht** die Ursache der Spearman-Lücke. Das
Muster „Fahrer in schwachen Autos landen zu weit hinten" ist beobachtungsgleich mit
„diese Fahrer sind zu schwach bewertet". ▶ Verbleibende Ursache: die
**Fahrerbewertung** der 50er/70er (`PACE_RATINGS`). Beide Konstanten unverändert.

### 24.09.2026 (9): Die Gleichstands-Falle — der „Modellfehler 50er/70er" war ein Messartefakt

`vakuum-saison.js` bildete die Ränge für Spearman aus der **Tabellenposition**. Bei
Punktgleichstand ist die Position beliebig: real die F1DB-Reihenfolge, im Spiel die
Kaderreihenfolge, und die ist **zwischen zwei Spiel-Läufen identisch**. Punktlos waren
je Dekade real 67 % (50er) · 55 % · 51 % · 39 % · 37 % · 23 % · 20 % · 12 % (2020er).
Genau in den alten Ären hob das die Rauschgrenze künstlich an und drückte Spiel↔real.

**Korrektur:** Ränge aus den **Punkten**, Gleichstand = Durchschnittsrang, Spearman =
Pearson der Ränge (`rangMitGleichstand`, `pearsonR`). Gilt für Spiel↔real,
Spiel↔Spiel und den Auto-Bias. Vollauf 75 × 4 auf v0.9.18.15
(`tests/output/vakuum-alle-gleichstand.txt`):

| Dekade | Spiel↔real | Grenze | Lücke | Auto-Bias |
|---|---|---|---|---|
| 1950er | 0,691 | 0,647 | +0,044 (t 1,8) | −0,120 (t −1,8) |
| 1960er | 0,778 | 0,740 | +0,037 (t 2,3) | −0,038 |
| 1970er | 0,820 | 0,819 | +0,001 | +0,037 |
| 1980er | 0,819 | 0,800 | +0,019 (t 2,0) | −0,024 |
| 1990er | 0,871 | 0,851 | +0,020 (t 2,6) | −0,060 (t −2,6) |
| 2000er | 0,905 | 0,911 | −0,006 | −0,103 (t −1,7) |
| 2010er | 0,934 | 0,949 | **−0,015 (t −2,6)** | −0,063 (t −1,9) |
| 2020er | 0,936 | 0,952 | −0,016 (t −1,7) | **−0,179 (t −3,0)** |
| alle | 0,838 | 0,826 | +0,012 | −0,062 (t −3,4) |

**Folgen:**
- **Kein Modellfehler in der Fahrerreihenfolge der 50er und 70er.** Das Spiel liegt dort
  an oder knapp über der Rauschgrenze. Bis 1999 würfelt es leicht **mehr** als die
  Realität (Lücke > 0).
- **Übrig bleibt ein kleiner Befund ab 2000:** Spiel↔real knapp unter der Grenze, der
  Auto-Bias negativ. Das Auto zählt im Spiel heute eher **zu wenig**, passend zur
  F1DB-Messung „das Auto erklärt heute 0,93–0,97 des Endstands". Die Größenordnung
  ist klein (−0,015).
- ⚠ **Messfalle für jede Rangkorrelation über Endstände:** Gleichstände müssen
  Durchschnittsränge bekommen. Sonst misst man in Ären mit vielen Punktlosen die
  Sortierreihenfolge statt der Simulation.

### 26.09.2026: Auto-Gewicht ab 2000 — Konflikt mit dem Punkteanteil der schwachen Teams

Versuch: `CAR_SPEED_WEIGHT` ab 2000 von 0,20 auf 0,30, bis 1999 unverändert. A/B 75 × 4
gegen `tests/output/vakuum-alle-gleichstand.txt` (`tests/output/vakuum-alle-carw030.txt`):

| 2000–2024 | 0,20 | 0,30 |
|---|---|---|
| Auto-Bias | −0,102 (t −3,4) | **−0,012** |
| Δ Spearman | | **+0,019 (t 4,9)** |
| schwaches Drittel Spiel − real | ≈ 0 | **−1,33 Pp (t −4,6)** |

**Struktureller Konflikt, kein Kalibrierproblem.** In der Rennformel wirken Gewicht und
Spreizung nur als **Produkt** (Tempo-Unterschied = Gewicht × `carSpeed`-Abstand). Eine
kleinere `ERA_TEAM_SPREAD` gäbe den schwachen Teams ihre Punkte zurück, höbe aber die
Wirkung des Gewichts wieder auf. Mit der jetzigen Formel lässt sich nur eins von
beiden treffen. **Entscheidung des Nutzers: bei 0,20 bleiben.** Der Punkteanteil
stimmt, der kleine Auto-Bias (Spearman-Lücke −0,015) ist der geringere Fehler.

**Wie die Realität beides schafft:** Schwache Teams punkten heute nicht über Tempo,
sondern über **einzelne chaotische Rennen** (Regen, Safety Car, Unfälle an der Spitze).
Im Spiel ist das Rauschen in jedem Rennen gleich groß, echte Chaos-Rennen gibt es kaum.

▶ **Für später notiert: Chaos-Rennen als Mechanik.** Ein kleiner Teil der Rennen bekommt
deutlich mehr Streuung. Dann könnten Gewicht 0,30 und realistische Punkte für die
schwachen Teams zusammengehen. **Indirekt messbar** (Nutzer), zum Beispiel über:
- die Verteilung von Spearman(Startplatz, Zielplatz) **je Rennen**, real gegen Spiel.
  Chaos-Rennen bilden real einen breiten unteren Schwanz.
- den Anteil der Rennen, in denen ein Team des schwachen Drittels punktet, real gegen
  Spiel. Nicht die Punktmenge, sondern ob sie sich auf wenige Rennen ballt.
Mit Chaos-Rennen muss das schwache Drittel seine Punkte in **wenigen** Rennen holen,
nicht gleichmäßig verteilt.

### 26.09.2026 (2): Variante B (Quali-Abstand je Team und Saison) — verworfen, bevor gebaut

Konzept: A (`ERA_TEAM_SPREAD`) bestimmt den Maßstab, B die Lage jedes Teams innerhalb der
Spanne, nach dem echten Quali-Rückstand (Median je Team-Saison, Teams ab 8 Starts;
Letzter = Boden). Vorab analytisch geprüft, ohne Simulation: Welche
`carSpeed`-Verteilung korreliert besser mit dem **realen Punkteanteil** der Teams?

| Dekade | A Rang-Pyramide | B Quali-Form | B2 SD-Reihenfolge + Quali-Abstände |
|---|---|---|---|
| 1950er | **0,871** | 0,811 | 0,822 |
| 1960er | **0,930** | 0,708 | 0,884 |
| 1970er | **0,931** | 0,799 | 0,853 |
| 1980er | **0,884** | 0,784 | 0,834 |
| 1990er | **0,886** | 0,844 | 0,853 |
| 2000er | **0,915** | 0,760 | 0,775 |
| 2010er | **0,938** | 0,745 | 0,760 |
| 2020er | **0,947** | 0,924 | 0,935 |
| alle | **0,913** | 0,790 | 0,834 |

**A schlägt B in jeder Dekade**, auch wenn B nur die Abstände liefert und die Reihenfolge
aus `SEASON_DATA` übernimmt (B2). Die Qualifying-Runde misst Tempo auf einer Runde, die
Punkte entstehen aus Renntempo, Zuverlässigkeit und Fahrern. Das Beispiel des Nutzers,
**Ferrari 1980** (8 Punkte, außergewöhnlich schlecht): A setzt es auf 82, B auf **85**.
Im Qualifying war Ferrari nicht so weit weg, das schlechte Jahr entstand im Rennen. Diesen
Ausreißer bildet die Reihenfolge aus `SEASON_DATA` bereits ab.

⚠ **Vorbehalt:** Die Tempo-Reihenfolge in `SEASON_DATA` ist vermutlich aus realen
Ergebnissen abgeleitet. Der Vergleich gegen Punkte begünstigt A also teilweise zirkulär.
Das ändert die Entscheidung nicht: B soll gerade die Ergebnisse besser treffen, und das
tut es in keiner Dekade.

**Entscheidung:** B nicht bauen. `ERA_TEAM_SPREAD` bleibt alleinige Quelle der Spreizung.
Werkzeug: `node tests/quali-form-vs-punkte.js`.

---

### 26.09.2026 (3): Störungen und Regen — Bestandsaufnahme

Auftrag: Chaos-Rennen („Störungen") über die Häufigkeit messen, nicht Grand-Prix-genau.
Dazu den Regen in allen drei Sessions prüfen, in F1DB und im Spiel, nach Stärke
aufgeschlüsselt, sowie Rennabbrüche und rote Flaggen.

**Was F1DB hergibt:** keine Wetter- und keine Flaggen-Felder. Indirekt verfügbar sind
`laps` < `scheduledLaps` (verkürzte Rennen) und Rundenzeiten. Rote Flaggen mit Neustart
über die volle Distanz sind in F1DB **unsichtbar**.

**Regen im Spiel heute** (`getRaceWetChance`, data/f1db.js):
- `WET_RACE_IDS` (154 Rennen, Quelle „MitchellGleason/F1-Data-Analysis + Wikipedia") →
  Wahrscheinlichkeit **1,0**, also Grand-Prix-genau fest vorgegeben
- alle anderen Rennen → Klimawert „Regentag-Wahrscheinlichkeit im Monat" direkt als
  Renn-Regenwahrscheinlichkeit
- **ein** Wurf je Wochenende, Qualifying und Rennen immer gleich; **Training nie nass**

**Messung Nass-Anteil je Dekade:**

| Dekade | real (Liste) | Spiel erwartet |
|---|---|---|
| 1950er | 14,9 % | 44,2 % |
| 1960er | 15,2 % | 45,7 % |
| 1970er | 12,5 % | 42,5 % |
| 1980er | 11,5 % | 40,6 % |
| 1990er | 16,7 % | 44,5 % |
| 2000er | 15,5 % | 44,7 % |
| 2010er | 11,1 % | 42,7 % |
| 2020er | 10,7 % | 37,5 % |

Im echten Spielablauf nachgeprüft (1958/1976/1996/2012): 32–44 % erwartet nass.
**Das Spiel hat rund dreimal so viele Regenrennen wie die Realität.** Der Klimawert misst
Regentage im Monat, nicht „Rennen nass". Dazu kommt die feste Liste obendrauf.
⚠ `vakuum-saison.js` fährt alle Rennen trocken (`simulateRace(i, false)`). Das gesamte
Balancing der letzten Tage ist also **ohne Regen** gemessen.

**Regenstärke aus Rundenzeiten** (schnellste Rennrunde bzw. beste Quali-Zeit gegen den
Median derselben Streckenvariante ±4 Jahre):

| | Median | 75 % | 90 % |
|---|---|---|---|
| Rennrunde, nass gelistet (n 144) | +1,4 % | +7,7 % | +16,3 % |
| Rennrunde, nicht gelistet (n 926) | −0,2 % | +1,3 % | +2,7 % |
| Quali, Rennen nass gelistet | +0,6 % | +2,4 % | +5,3 % |
| Quali, nicht gelistet | −0,2 % | +1,6 % | +3,9 % |

- Über 5 % langsamer: 31 % der nassen Rennen, 1,9 % der übrigen. **Etwa 30 % der
  Regenrennen waren durchgehend nass, 70 % teilweise oder leicht nass** (die schnellste
  Runde fiel auf trockener Strecke). Monaco 1996: Rennrunde +3,1 %, Quali +0,9 %.
- **Qualifying und Rennen sind real weitgehend unabhängig nass.** Das Qualifying zu
  Regenrennen war meist trocken. Für die Quali ist die Zeit-Erkennung unschärfer
  (Formatwechsel), die Verteilungen überlappen stärker.

**Weitere Grundzahlen je Dekade** (50er … 20er): verkürzt unter 90 % der geplanten
Distanz: 0 · 0 · 6 · 4 · 4 · 3 · 1 · 3. Sieg ab Startplatz 10: 1,4 · 3,0 · 5,6 · 4,5 ·
2,5 · 3,4 · 1,5 · 3,8 %.

### 26.09.2026 (4): Störungen, Regen je Session, rote Flaggen — die Realität

Quelle neben F1DB: die Wikipedia-Artikel aller 1.138 WM-Grand-Prix (ohne Indy 500),
abgerufen mit `tools/wiki-rennberichte.js`, dazu die „List of red-flagged Formula One
races". Auswertung: `tests/stoerungen-real.js`, `rote-flaggen-real.js`,
`quali-regen-real.js`, `chaos-real.js`.

**Rennwetter** (Infobox, in 1.072 Artikeln): erkennt alle 152 Rennen von `WET_RACE_IDS`
und 15 weitere. Nass-Anteil je Dekade (teilweise / durchgehend):

| 50er | 60er | 70er | 80er | 90er | 00er | 10er | 20er |
|---|---|---|---|---|---|---|---|
| 21,8 % (7,3/14,5) | 17,6 (4,7/12,9) | 15,4 (5,1/10,3) | 12,7 (5,3/7,3) | 16,7 (8,6/8,0) | 17,8 (9,8/8,0) | 11,6 (8,1/3,5) | 16,8 (9,9/6,9) |

⚠ Alte Artikel sind knapp („wet") und landen eher bei „durchgehend". Das
Rundenzeit-Verfahren (Abschnitt (3)) sah über alle Ären ~30 % durchgehend nass.

**Qualifying-Regen** ist nur schwach an den Rennregen gekoppelt: nass bei nassem Rennen
17–33 %, bei trockenem 10–14 %, gesamt 11–17 %. **Training:** erst ab 2000 messbar
(Wiki-Abschnitte), dort in 15–36 % der Wochenenden Regen in irgendeinem Training.

**Rote Flaggen im Rennen** (Liste, ab 1971): 91, davon **21 wegen Wetter**. Je Dekade:
70er 12 · 80er 20 · 90er 20 · 00er 6 · 10er 11 · 20er 22, bezogen auf die Rennzahl
8,3 · 12,8 · 12,3 · 3,4 · 5,6 · **16,8 %**. Bis in die 90er meist Neustart über die volle
Distanz (Y), seit 2010 fast nur Fortsetzung (R). ⚠ Die Textsuche in den Artikeln
überzählt massiv (2000er 21,8 % statt 3,4 %, weil „restart" auch Safety-Car-Neustarts
trifft). Für rote Flaggen nur die Liste verwenden.

**Wo das Chaos herkommt** (`chaos-real.js`, 1.066 Rennen):

| Gruppe | Spearman Start→Ziel Median / 10 % | Rennen mit Spearman < 0,3 | Sieg ab P10 | schwaches Drittel punktet |
|---|---|---|---|---|
| trocken | 0,78 / 0,48 | 3,8 % | 2,8 % | 45,4 % |
| **teilweise nass** | 0,72 / **0,29** | **11,0 %** | **8,5 %** | 48,8 % |
| durchgehend nass | 0,71 / 0,42 | 2,4 % | 4,8 % | **56,0 %** |
| 2000–25 trocken | 0,81 / 0,58 | 2,1 % | 1,9 % | 50,6 % |
| 2000–25 rote Flagge | 0,71 / 0,36 | 2,9 % | 8,6 % | **65,7 %** |

- **Die echten Chaos-Rennen sind die teilweise nassen** (wechselnde Bedingungen). Dort
  mischt sich die Reihenfolge am stärksten, und Außenseiter gewinnen dreimal so oft.
- **Durchgehend nass** mischt die Spitze weniger, bringt aber öfter Punkte für die
  schwachen Teams (Ausfälle vorn).
- **Rote Flaggen seit 2000** sind Störungen eigener Art: 8,6 % Außenseitersiege, zwei
  Drittel der Rennen mit Punkten für ein schwaches Team.
- Monaco 1996 (Panis von Startplatz 14): teilweise nass, **keine** rote Flagge (Ende per
  Zeitlimit, 75 von 78 Runden).

### 26.09.2026 (5): Die Spielseite mit Regen — nasse Rennen stimmen, es sind nur zu viele

`vakuum-saison.js --regen` würfelt je Rennen wie das Spiel (`getRaceWetChance`), dazu
kommen Chaos-Kennzahlen je Rennen wie in `chaos-real.js`. Vollauf 75 × 4 auf v0.9.18.15
(`tests/output/vakuum-alle-regen-ist.txt`, 4.372 Rennen):

| | Spiel trocken | real trocken | Spiel nass | real nass (teilw.+durchg.) |
|---|---|---|---|---|
| Anteil der Rennen | 58,7 % | ~84 % | **41,3 %** | ~16 % |
| Ø Spearman Start→Ziel | 0,700 | 0,733 | 0,619 | 0,663 |
| Rennen mit Spearman < 0,3 | 2,8 % | 3,8 % | 7,2 % | 6,6 % |
| Sieg ab Startplatz 10 | **4,4 %** | 2,8 % | 7,3 % | 6,6 % |
| schwaches Drittel punktet | 47,8 % | 45,4 % | 52,4 % | 52,4 % |

- **Ein nasses Rennen im Spiel ähnelt einem realen nassen Rennen.** Das Problem ist die
  Häufigkeit (41 % statt 16 %).
- **Trockene Rennen mischen im Spiel etwas zu viel:** Außenseitersiege 4,4 % statt
  2,8 %, Spearman 0,70 statt 0,73.
- Das Spiel kennt nur **eine** Regenart. Real verhalten sich teilweise nasse Rennen
  (Chaos: 11 % unter 0,3) und durchgehend nasse (mehr Punkte für schwache Teams) anders.

**Wirkung auf die Saisonkennzahlen** (gegen den trockenen Vollauf
`vakuum-alle-gleichstand.txt`): Punktefahrer, Teams und Spearman-Lücke unverändert im
Rauschen. **Schwaches Drittel** von −0,30 auf **+0,65 Pp** (t 1,9), 1980–99 +1,2 (t 2,7).
Das starke Drittel verliert −2,95 Pp. Der zu häufige Regen verteilt also Punkte nach
unten. `ERA_TEAM_SPREAD` wurde trocken kalibriert und muss nach der Regenkorrektur neu
geprüft werden.

### 26.09.2026 (6): Neues Regen-Modell (v0.9.18.16) — Schritt 1–3

`wochenendWetter(raceIndex)` würfelt je Wochenende einmal und merkt sich das Ergebnis
(Schlüssel Jahr|Rennen, geleert bei neuem Spiel und neuer Saison):
- **Rennen:** `ERA_RAIN_RATE` je Dekade (Wiki-Quote 11,6–21,8 %) × Klima des Ortes im
  Monat ÷ Klima-Mittel des Kalenders (Deckel 0,9). Ein Rennen, das in einen
  regnerischen Monat rückt, wird öfter nass, die Saison bleibt im Mittel bei der Quote.
- **Qualifying und Training:** eigene Würfe, nass mit 25 %, wenn das Rennen nass ist,
  sonst mit 12 %.
- **Training** kennt Regen jetzt wie das Qualifying: Regengeschick statt Pauschale,
  Streuung nach Regengeschick. Nutzer: „Kampf um Bestzeit, Fahrfehler werden wieder
  wettgemacht".
- `WET_RACE_IDS` wird nicht mehr gewürfelt, nur noch für das 🌧️-Symbol angezeigt.

⚠ **Falle beim Einbau:** Der Wetterspeicher überlebte zunächst `initFromYear`. Ein neues
Spiel im selben Jahr bekam das Wetter des alten, und der Test zog 30 Läufe lang denselben
Wurf. Jetzt wird er an allen drei Stellen geleert, an denen auch `_weekendDeath` geleert
wird.

**Kontrolle der Häufigkeit** (40 Läufe je Jahr): 50er 23,2 % (Ziel 21,8) · 70er 15,2 %
(15,4) · 90er 17,6 % (16,7) · 2010er 9,7 % (11,6). Quali nass bei nassem/trockenem Rennen
21–30 % / 10–13 %.

**Vollauf 75 × 4 mit `--regen`** (`tests/output/vakuum-alle-regen-neu.txt`):

| | trocken (vorher) | alter Spiel-Regen | **neuer Regen** | real |
|---|---|---|---|---|
| Regenrennen | 0 % | 41,3 % | **15,3 %** | ~16 % |
| schwaches Drittel Spiel − real | −0,30 | +0,65 (t 1,9) | **+0,31 (t 0,9)** | 0 |
| nass: Spearman < 0,3 / Sieg ab P10 | – | 7,2 / 7,3 % | 8,2 / 6,4 % | 6,6 / 6,6 % |
| trocken: Sieg ab P10 | – | 4,4 % | **4,4 %** | 2,8 % |

Spearman-Lücke je Ära im Rauschen, Punktefahrer unverändert. `ERA_TEAM_SPREAD` passt auch
mit Regen, keine Neukalibrierung nötig.

▶ **Offen: Trockene Rennen mischen im Spiel zu viel** (Außenseitersiege 4,4 % statt 2,8 %,
Ø Spearman 0,70 statt 0,73). Das wird wichtig, sobald rote Flaggen (Schritt 5) Chaos
hinzufügen: Dann muss das Grundrauschen trockener Rennen sinken.

### 26.09.2026 (7): Ohne Zeit in Qualifying und Training (v0.9.18.17)

Nutzer: Training und Qualifying brauchen eine realistische, deutlich **niedrigere**
Ausfallquote als das Rennen. Im Rennen treffen die Autos öfter aufeinander, und im
Kampf um die Bestzeit lässt sich ein Fehler wieder wettmachen. Vorher setzte im Spiel
jeder immer eine Zeit.

`tests/session-ausfaelle-real.js` (F1DB, „ohne Zeit" = keine Zeit in irgendeiner Runde
oder NC):

| Dekade | Quali ohne Zeit | Training je Session | Rennen DNF |
|---|---|---|---|
| 1950er | 4,63 % ⚠ Datenlücke | – | 48 % |
| 1960er | 0,49 % | – | 45 % |
| 1970er | 0,16 % | – | 45 % |
| 1980er | 0,16 % | 0,30 % | 52 % |
| 1990er | 0,27 % | 0,11 % | 46 % |
| 2000er | 1,82 % | 3,29 % | 29 % |
| 2010er | 1,75 % | 2,09 % | 17 % |
| 2020er | 0,86 % | 1,45 % | 12 % |

- Vor 2000 fast nie ohne Zeit: mehrere Sitzungen, die beste zählte. Seit dem
  K.-o.-Format etwa 1–2 %.
- Nasses Qualifying (ab 2000): 2,13 % gegen 1,44 % trocken → Faktor 1,5.
- Von 281 Fahrern ohne Quali-Zeit starteten 223 (79 %), im Mittel von Platz 93 % des
  Feldes.

**Umsetzung:** `ERA_QUALI_NO_TIME`, `ERA_TRAINING_NO_TIME`, `NO_TIME_WET_FACTOR`,
`markiereOhneZeit`. Der Eintrag bekommt `keineZeit`, `time = null` und sortiert ans Ende
(vor den Todesfällen). DNQ entsteht bei vollem Feld von selbst. Kontrolle (40 Saisons):
1985 Quali 0,18 % / Training 0,30 %, 2010 1,87 % / 2,20 %, Betroffene auf den
letzten Plätzen. Ticker-Parität 40/40.

### 26.09.2026 (8): Regenstärken (v0.9.18.18) — Schritt 4

**Real** (`tests/regen-staerke-real.js`, relativ zu trocken in derselben Dekade):

| | Ausfälle | Unfälle | Unfall-Anteil | Ø Spearman Start→Ziel | < 0,3 | Sieg ab P10 |
|---|---|---|---|---|---|---|
| trocken | 1,00 | 1,00 | 27 % | 0,733 | 3,8 % | 2,8 % |
| teilweise nass | 1,11 | 1,69 | 44 % | 0,643 | 11,0 % | 8,5 % |
| durchgehend nass | 1,01 | 1,98 | 48 % | 0,683 | 2,4 % | 4,8 % |

Anteil teilweise unter den Regenrennen: 50er 33 % · 60er 27 · 70er 33 · 80er 42 · 90er 52 ·
00er 55 · 10er 70 · 20er 59 (alte Artikel schreiben knapp „wet" → „durchgehend" dort eher
überschätzt).

**Umsetzung:** `wochenendWetter` würfelt `staerke` (`ERA_RAIN_PARTIAL_SHARE`). Im Rennen:
Ausfälle × `RAIN_DNF_FACTOR` (1,11 / 1,0), Unfall-Anteil × `RAIN_ACCIDENT_FACTOR` 1,7,
Konstanz ↔ Regengeschick nach `RAIN_CONSISTENCY_WEIGHT` (teilweise 1,0, durchgehend 0,5),
Lotterie in teilweise nassen Rennen (`RAIN_PARTIAL_LOTTERY`: 15 % der Rennen,
Rauschen ×3).

**Die Quelle des Regen-Chaos, per Abschalten gefunden** (1975/1995/2010, 8 Läufe,
alle Rennen nass):

| Variante | Ø Spearman |
|---|---|
| trocken | 0,764 |
| nass wie vorher | 0,679 |
| Konstanz statt Regengeschick | 0,740 |
| dazu Regenterm = 15 | 0,765 |

**Der Ersatz der Konstanz durch das Regengeschick macht fast das ganze Chaos**, der
Regenterm den Rest. **Negativergebnis:** Ein Rauschfaktor je Stärke wirkt kaum
(durchgehend 1,0 → 0,6: 0,601 → 0,633, der Anteil unter 0,3 bleibt bei ~7 %). Auch der
Anteil schlechter Tage (nass +3–4 Punkte) und die Kopplung Regengeschick ↔ Tempo
(r 0,80–0,90) sind nicht die Ursache.

⚠ **Messfalle bei der Kalibrierung:** Die drei Testjahre sind geordneter als der
Durchschnitt (trocken 0,772 und 0,8 % unter 0,3, alle Ären 0,70 und 2,9 %). Dort gegen
die absoluten Zielwerte aller Ären zu kalibrieren, hätte die Lotterie viel zu stark
gemacht (Anteil 0,35, Rauschen ×5). Richtig ist, das **Verhältnis zu trocken** zu treffen.

**Ergebnis über alle Ären, alle Rennen nass** (`tests/output/vakuum-nass-final.txt`):

| | Spiel | Spiel ÷ Spiel trocken | real ÷ real trocken |
|---|---|---|---|
| teilweise nass | 0,605 · < 0,3 8,9 % · P10 6,6 % | 0,86 | 0,88 |
| durchgehend nass | 0,635 · < 0,3 5,4 % · P10 4,9 % | 0,91 | 0,93 |

Die Verhältnisse stimmen. Absolut liegen beide ~0,04 unter real, weil das Spiel schon
trocken zu viel mischt (0,70 statt 0,73). Das gehört zu Schritt 5 (Grundrauschen).

**Nachschärfung (Nutzer-Entscheidung „Punkt 2"), Endstand v0.9.18.18:**

Der erste Stand vertauschte die Wirkung auf die schwachen Teams: Teilweise nass brachte
ihnen viele Punkte, durchgehend nass zu wenige. Drei inhaltliche Korrekturen:

1. **Ausfall getrennt nach Art** (`dnfWahrscheinlichkeit`, gilt auch trocken): Technik ×
   Team-Faktor, Unfälle **ohne** Team-Faktor. F1DB nach Team-Drittel, Technik / Unfall je
   Starter: trocken 21,1/7,6 · 27,2/10,0 · 30,1/9,5 %; durchgehend nass 15,4/18,2 ·
   19,0/18,4 · 25,7/18,0 %. **Unfälle treffen alle gleich**, vorher hingen alle Ausfälle
   an der Zuverlässigkeit. Nässe-Faktoren: Technik 0,90/0,65, Unfall 1,69/1,98
   (teilweise/durchgehend).
2. **Regenterm zentriert:** `15 + (rain − 75) × 0,2` statt `rain × 0,2 × Tagesform`.
   Vorher verlor bei Regen jeder ein paar Punkte, und weil schwache Autos an ihrer
   Auto-Decke hängen (oberhalb zählt Leistung nur zu 18 %), rückte das Feld zusammen.
3. **Lotterie als Glücksgriff:** In 30 % der teilweise nassen Rennen bekommt jeder fünfte
   Fahrer +14 (richtige Reifenwahl). Bei schwachen Autos kappt die Auto-Decke den Bonus.
   Verworfen: Rauschen ×3 für alle (schwache Teams punkteten zu 64,8 %) und eine Strafe
   für 35 % der Fahrer (+7 Pp für schwache Teams).

⚠ **Messfalle: Mischung der Ären.** Der Anteil teilweise nass steigt mit der Zeit, und in
modernen Jahren punkten schwache Teams ohnehin öfter (mehr Punkteplätze). Ein Vergleich
„nass gegen trocken über alle Jahre" misst dann die Ära. Richtig: **Differenz innerhalb
der Dekade bzw. des Jahres** (`chaos-real.js` unten, Drei-Jahres-Test im Scratchpad).
Reale Wirkung innerhalb der Dekade:

| | Δ Spearman | Δ < 0,3 | Δ Sieg ab P10 | Δ schwaches Drittel punktet |
|---|---|---|---|---|
| teilweise (n 82) | −0,101 | +7,7 Pp | +6,1 Pp | +3,8 Pp (±5,5) |
| durchgehend (n 84) | −0,038 | −2,3 Pp | +1,7 Pp | +10,7 Pp (±5,5) |

⚠ **Die realen Zielwerte sind unsicher:** Nur 82 bzw. 84 Rennen, beim Anteil „schwaches
Drittel punktet" ±5,5 Pp Standardfehler. Feintuning darunter jagt Rauschen nach.

**Zerlegung teilweise nass im Spiel** (1975/1995/2010, 12 Läufe, Δ zu trocken im Jahr):
neutral ±0 → + zentrierter Regenterm −0,5 Pp → + Konstanz→Regengeschick +3,2 → + nasse
Ausfälle +11,2 → + Lotterie (Bonus) +14,9 Pp.

**Endstand, normaler Spielbetrieb 75 × 4** (`tests/output/vakuum-alle-regen-staerke2.txt`,
15,3 % nass):

| | Ø Spearman (real) | < 0,3 (real) | Sieg ab P10 (real) | schwach punktet (real) |
|---|---|---|---|---|
| trocken | 0,695 (0,733) | 2,7 % (3,8) | 5,2 % (2,8) | 47,8 % (45,4) |
| teilweise | 0,638 (0,643) | 7,6 % (11,0) | 10,7 % (8,5) | 64,1 % (48,8) |
| durchgehend | 0,672 (0,683) | 4,7 % (2,4) | 5,5 % (4,8) | 51,2 % (56,0) |

Saison: schwaches Drittel +0,48 Pp (t 1,7), Spearman-Lücke +0,013 (t 2,6), Punktefahrer im
Rauschen. ▶ **Offen:** Teilweise nass bringt den schwachen Teams ~+12 Pp zu viel (etwa 2
Standardfehler). Trockene Rennen mischen weiter zu viel → Schritt 5.

### 26.09.2026 (9): Außenseiter nach STÄRKE — je schwächer, desto seltener

Frage des Nutzers. „Sieg ab Startplatz 10" misst nur den Startplatz, nicht die Stärke.
Sieger nach Team-Drittel (mittlerer Startplatz der Saison), real (`chaos-real.js`) gegen
Spiel (`vakuum-batch --regen`, Spalte „Sieger stark/mittel/schwach"):

| | real stark/mittel/schwach | Spiel |
|---|---|---|
| trocken | 90,1 / 8,4 / 1,5 % | 87,5 / **11,7** / 0,8 % |
| teilweise nass | 87,8 / 11,0 / 1,2 % | 81,6 / **16,7** / 1,7 % |
| durchgehend nass | 81,2 / 15,3 / 3,5 % | 79,1 / 18,4 / 2,4 % |

- **Die meisten Siege ab Startplatz 10 gehen real an starke Teams**, die von hinten
  starten (2,1 von 3,4 %). Echte Siege aus dem schwachen Drittel: 1,7 %, davon ab P10 nur
  0,2 %.
- Bei durchgehender Nässe gewinnt das Mittelfeld real fast doppelt so oft (15,3 %).
- **Im Spiel gewinnt das Mittelfeld zu oft**, trocken und teilweise nass. Gleiche Ursache
  wie die zu vielen Siege ab P10: Trockene Rennen mischen zu viel (Schritt 5b).

**Rote Flaggen, reale Wirkung nach Epoche** (`chaos-real.js`):

| | Ø Spearman rote Flagge / trocken | Sieg ab P10 | schwaches Drittel punktet |
|---|---|---|---|
| 1980–99 (meist Neustart volle Distanz) | 0,755 / 0,732 | 2,6 / 2,6 % | 28 / 31 % |
| 2000–25 (meist Fortsetzung) | **0,674 / 0,769** | **8,6 / 1,9 %** | **66 / 51 %** |

Ab 1971 ist eine rote Flagge bei nassen Rennen dreimal so häufig (21,4 % gegen 7,3 %).
Vor 2000 ändert sie die Reihenfolge nicht, erst mit der Fortsetzung samt freiem
Reifenwechsel mischt sie.

### 26.09.2026 (10): Rote Flaggen und Grundrauschen (v0.9.18.19) — Schritt 5

**5a Rote Flaggen.** `ERA_RED_FLAG_RATE` je Dekade (Wikipedia-Liste: vor 1971 keine, 70er
8,3 · 80er 12,8 · 90er 12,3 · 00er 3,4 · 10er 5,6 · 20er 16,8 %), bei Nässe ×3
(`roteFlaggeWahrscheinlichkeit`, gewichtet so, dass die Dekaden-Quote bleibt). Wirkung
erst **ab 2000** (`RED_FLAG_WIRKUNG_AB`). Davor Neustart über die volle Distanz ohne
Wirkung auf die Reihenfolge. Das Ergebnis trägt `roteFlagge` für die Darstellung.

Kalibrierung 2000–2024 (25 Jahre × 8, Δ zu trocken im selben Zeitraum; Ziel real
Δ Spearman −0,095 · Δ Sieg ab P10 +6,7 Pp · Δ schwach punktet +15 Pp):

| Versuch | Δ Spearman | Δ Sieg ab P10 | Δ schwach punktet |
|---|---|---|---|
| Bonus für 25 % (+14), Startplatz bleibt | −0,036 | −1,4 | +7 |
| Startplatz-Vorteil weg, Bonus 15 % (+10) | −0,148 | +10,6 | +14 |
| **Startplatz-Vorteil 40 %, Bonus 15 % (+10)** | −0,100 | +6,7 | +13 |
| dito nach Rauschen −30 % (Endstand) | −0,092 | +4,9 | +9 |

**Der Mechanismus ist das Löschen der Abstände** (`RED_FLAG_GRID_FACTOR`): Starke Fahrer
von hinten kommen nach vorn. Ein Bonus für zufällige Fahrer allein erzeugte keine Siege
von hinten.

**5b Grundrauschen trockener Rennen.** Ausgangslage: Spearman Start→Ziel 0,692 statt 0,733,
Sieg ab P10 4,4 % statt 2,8 %. Zwei Stellschrauben über alle Ären × 4 mit Regen und roten
Flaggen:

| | Ausgang | `_GRID_K` 12 | **Rauschen 4 + 0,07·(100−K)** | real |
|---|---|---|---|---|
| trocken Spearman / P10 / < 0,3 | 0,692 / 4,4 / 3,3 % | 0,740 / 2,8 / 1,2 % | 0,726 / 3,2 / 1,9 % | 0,733 / 2,8 / 3,8 % |
| teilweise / durchgehend Spearman | 0,655 / 0,650 | 0,685 / 0,706 | 0,660 / 0,692 | 0,643 / 0,683 |
| Punktefahrer Ø \|Diff\| | 1,88 | 1,60 | 1,65 | |
| schwaches Drittel Ø \|Diff\| | 1,87 | 2,02 | **1,53** | |
| Spearman / Rauschgrenze | 0,832 / 0,818 | 0,840 / 0,840 | 0,843 / 0,842 | |

**Gewählt: weniger Rauschen** (±4..11 statt ±6..16). Es trifft trocken fast so gut wie ein
größerer Startplatz-Vorteil, lässt nassen Rennen aber ihre Wirkung und mehr Extremfälle.
`_GRID_K` 12 machte auch nasse Rennen zu geordnet. Die Spearman-Lücke zur Rauschgrenze ist
damit geschlossen (+0,014 → +0,001), die Punktefahrer-Abweichung sinkt von 1,88 auf 1,65.

▶ **Offen, klein:** Das Mittelfeld gewinnt über alle Ären noch etwas zu oft (11 % statt
8,4 %, ab 2000 aber 8,6 %). Rennen mit Spearman < 0,3 sind trocken seltener als real
(1,9 statt 3,8 %).

---

### 26.09.2026 (11): Talent im schwachen Auto — das Spiel trifft die Realität

Frage des Nutzers: Hängt die Außenseiter-Wahrscheinlichkeit auch vom Fahrer ab
(Supertalent im Hinterbänkler, „Minardi 2001 Alonso: stark, aber nicht stark genug für
Punkte")? Außenseiter ist keine eigene Kategorie, sondern das Ende einer durchgehenden
Wahrscheinlichkeit aus Fahrer, Auto und Zufall. Gemessen je Start nach Team-Drittel ×
Fahrer-Drittel (`PACE_RATINGS`, relativ zum Teamkollegen), real `tests/talent-real.js`,
Spiel `vakuum-batch --regen` (Tabelle „Talent je Start"):

| Sieg / Podium / Top 10 / Punkte | Spiel | real |
|---|---|---|
| Auto stark · Fahrer stark | 14,4 / 38,6 / 64,8 / 60,6 % | 14,6 / 38,9 / 69,0 / 63,8 % |
| Auto stark · Fahrer mittel | 0,4 / **5,9** / 56,1 / 40,2 % | 1,8 / **12,8** / 55,2 / 43,2 % |
| Auto stark · Fahrer schwach | 0,2 / 1,9 / 39,3 / 17,8 % | 0,3 / 4,1 / 39,3 / 20,1 % |
| Auto mittel · Fahrer stark | 4,4 / 16,5 / 57,8 / 45,7 % | 3,5 / 13,4 / 53,2 / 39,9 % |
| Auto mittel · Fahrer mittel | 0,1 / 2,0 / 45,4 / 31,8 % | 0,3 / 3,0 / 45,1 / 33,0 % |
| Auto mittel · Fahrer schwach | 0,0 / 0,7 / 27,8 / 10,7 % | 0,0 / 0,8 / 29,6 / 14,3 % |
| **Auto schwach · Fahrer stark** | 1,2 / 8,2 / **47,1** / 29,1 % | 2,0 / 8,5 / **43,2** / 25,7 % |
| Auto schwach · Fahrer mittel | 0,0 / 0,5 / 30,5 / 14,4 % | 0,2 / 1,2 / 28,3 / 13,3 % |
| Auto schwach · Fahrer schwach | 0,0 / 0,1 / 17,0 / 5,6 % | 0,0 / 0,3 / 16,4 / 6,2 % |

**Die Auto-Decke schluckt das Talent nicht.** Ein starker Fahrer im schwachen Auto kommt
fast dreimal so oft in die Top 10 wie ein schwacher im selben Auto, aufs Podium selten.
Einzige Auffälligkeit: Die Nummer zwei im Top-Team (Fahrer mittel, Auto stark) kommt nur
halb so oft aufs Podium wie real. ⚠ `PACE_RATINGS` entstehen aus Ergebnissen (Elo) und
sind nur relativ zum Teamkollegen autofrei. ⚠ `PACE_RATINGS` ist im sim-core-Kontext
nicht sichtbar (const), `vakuum-saison.js` lädt es direkt aus `data/f1db.js`.

### 26.09.2026 (12): Zufriedenheit und Ansehen folgen dem Auto, nicht der Leistung relativ zum Auto

Nutzer-Regel: Der vorgesehene Platz ergibt sich aus dem Team-Rang (siebtbestes Team →
etwa Platz 13–14), geprüft an WM-Stand, Startplatz und Rennen bereinigt um Ausfälle.
Über- und Unterperformance sollen Bewertung und Ansehen bestimmen, die skalierte
Beurteilung soll eine Glockenkurve ergeben, und das Ansehen bleibt langsam.
`tests/bewertung-pruefung.js` (258 Fahrer-Saisons, 1965/1985/2001/2015 × 3, als Perzentil:
erwartet = (Teamrang − 0,5)/Teams, tatsächlich = Mittel aus WM-Rang, Ø Startplatz,
Ø Platz unter den Angekommenen):

| | r mit Über-/Unterperf. | r mit absolutem Abschneiden | Mittel | σ | Schiefe |
|---|---|---|---|---|---|
| Zufriedenheit | 0,31 | **0,83** | 54,5 | 13,3 | +0,71 |
| Ansehen Saison-Rohwert | 0,48 | 0,49 | 55,4 | 10,8 | +1,07 |
| Ansehen geglättet | 0,36 | 0,80 | 49,3 | 10,9 | +1,13 |

**Fahrer genau auf Erwartung** (|Über| < 0,05): Zufriedenheit Top-Team 72 · Mittelfeld 53 ·
hinten 44, Ansehen roh 67 · 54 · 56. **Gleiche Leistung relativ zum Auto wird nach dem Auto
bewertet.**

**Ursachen im Code:**
- `evaluateDriverPerformance`: Grundlage ist die Platzierung relativ zum **Feld** (70 %
  Rennen, 30 % Startplatz). Der Vergleich mit dem Team-Rang ist nur ein Stufenzuschlag
  ±0,04/±0,08. Mindestwerte für Rookies (42/36/30) und Rohdiamanten (38/33) schneiden nach
  unten ab.
- `updateDriverReputations`: `EXPECTATION_MEDIAN` = [2, 3, 5, 7, 8, 10, 10, 11, 13, 15, 16]
  je Konstrukteurs-Rang, gemessen nur 1990–2025, durch Ausfälle zusammengedrückt
  (Rang 7 → Platz 10 statt 13–14 ohne Ausfälle), ab Rang 11 gekappt (18 Teams 1989 →
  Ränge 11–18 gleich). Dazu Titel-, Sieg- und Podiums-Boni, die nur Top-Teams erreichen.
- **Beide Verteilungen sind rechtsschief**, keine Glockenkurve. Kaum Werte unter 30.

### 27.09.2026: Bewertung und Ansehen neu (v0.9.18.20)

Nutzer-Vorgaben (26./27.09.2026): Über- und Unterperformance gegenüber dem vorgesehenen
Platz sollen Bewertung und Ansehen bestimmen, beide als Glockenkurve. Das Ansehen bleibt
langsam, Weltmeister verlieren Ruhm langsamer, und ein Team, das außergewöhnlich
unterperformt, bremst den Verlust an Ansehen (je mehr Teamkollegen, desto sicherer).
**Das Ansehen ist der Marktwert:** Die Öffentlichkeit (Sponsoren, Fans, Investoren,
Motorenhersteller) setzt das Team unter Druck.

**Umsetzung:**
- `leistungRelativZumAuto(id, basis)`: Jedes Team belegt im Feld einen **Block so breit
  wie seine Starts** (drei bis fünf Wagen in den 60ern funktionieren so von selbst),
  erwartet wird die Blockmitte. Tatsächlich = Mittel aus WM-Rang, Ø Startplatz,
  Ø Platz unter den Angekommenen. Dazu das Teamkollegen-Duell.
- **Zufriedenheit** (Sicht des Teams): Erwartung aus dem **Auto-Rang** (`carSpeed`).
  ⚠ Mit der WM als Erwartung wäre sie zirkulär: Zwei schwache Fahrer ziehen ihr Team und
  damit ihre eigene Erwartung herunter.
- **Ansehen** (Öffentlichkeit): Erwartung aus der WM, Erfolge nur noch zu einem Drittel,
  EMA 35 %. Weltmeister-Bremse 15 % für drei Saisons nach einem Titel (auch reale Titel
  aus `F1DB_STANDINGS`). Team-Bremse ab 0,10 WM-Anteil unter dem 5-Jahres-Niveau
  (`team.niveauHist`), Sicherheit 1 − 1/Fahrerzahl.
- `skalierteBeurteilung`: 50 + 15 × (u ÷ 0,145), mit Teamkollegen-Duell 75/25.
- **Bänder** `BEWERTUNG_BAENDER` 75/57/31 halten die Anteile wie vorher (≈5/26/57/10 %).
- **Entscheidungswert** für Vertrag und Rauswurf: 65 % Zufriedenheit + 35 % Ansehen
  (`teamEntscheidungsWert`, Druck der Öffentlichkeit).
- **Schutz statt Mindestwert:** Junge Fahrer (≤ 3 Karrierejahre) und Rohdiamanten werden
  nicht mehr in der Bewertung angehoben (das schnitt die Glockenkurve ab). Ein Flag
  `schutz` greift bei Vertragsauflösung, Kollaps-Rücktritt und „schwach" bei
  Vertragsende.
- **Rohdiamant, ein Konzept** (`istRohdiamant`): jung (≤ Rookie-Alter + 3),
  Ausnahmepotenzial (oberstes Fünftel), unfertig (≥ 5 unter Potenzial). Vorher hießen
  alle Rookies so (Startlücke 10–15, Anzeige ab Lücke > 6). Fortgesetzt 2028: **19 von 21
  → 3**. Historisch: Stewart/Rindt 1965, Senna 1985, Alonso 2001, Verstappen 2015.

**Ergebnis** `tests/bewertung-pruefung.js` (252 Fahrer-Saisons):

| | vorher r(Über) / r(absolut) / Schiefe | nachher |
|---|---|---|
| Zufriedenheit | 0,31 / 0,83 / +0,71 | 0,66 / **0,03** / +0,10 |
| Ansehen Saison-Rohwert | 0,48 / 0,49 / +1,07 | **0,79** / 0,11 / **−0,03** |
| genau auf Erwartung, Zufriedenheit Top/Mitte/hinten | 72 / 53 / 44 | **51 / 59 / 52** |
| genau auf Erwartung, Ansehen roh | 67 / 54 / 56 | **57 / 58 / 55** |

(Zufriedenheit r(Über) 0,66: Das Prüfwerkzeug misst „Über" gegen die WM, die Zufriedenheit
gegen den Auto-Rang. Mit WM-Erwartung lag sie bei 0,81.)

**Fahrermarkt** `tests/markt-ab.js` (12 Saisons × 3, alt gegen neu):

| | 1975 alt / neu | real 70er/80er | 2000 alt / neu | real 00er/10er |
|---|---|---|---|---|
| Teamwechsel je Saison | 32,5 / 34,7 % | 43 % | 20,2 / 27,5 % | 33,5 / 24,9 % |
| r(Tempo, Auto) | 0,15 / 0,27 | | 0,22 / 0,32 | |
| Abwerbungen je Saison | 0,2 / 0,7 | | 0,2 / 0,7 | |
| Rücktritte je Saison | 9,7 / 9,1 | | 3,9 / 4,1 | |

Die Wechselquote nähert sich der Realität, Talent wandert zu besseren Autos.
⚠ `tests/rep-h2h-mc.js` liest die alten `_repParts`-Felder und ist überholt.

### 27.09.2026 (2): Nachfragen zu Bewertung und Markt

**„Mittelfeld 59?"** Messunterschied, kein Fehler. `bewertung-pruefung.js` bestimmte „genau
auf Erwartung" über die WM, die Zufriedenheit misst gegen den Auto-Rang. Mit dem eigenen
Maßstab (6 Läufe): Auto oben 50,6 ± 0,3 · Mitte 50,2 ± 0,3 · unten 49,1 ± 0,7. Wer im
Mittelfeld nach WM-Maßstab genau trifft, fährt über seinem Auto.

**Stammfahrer-Bewegungen, real gegen Spiel** (`tests/markt-real.js`, `markt-ab.js`;
bleibt / nach oben / gleich / nach unten / verschwindet aus der WM):

| | stark | schwach |
|---|---|---|
| real alle Jahre | 67,6 / – / 10,3 / 13,6 / **8,6** % | 31,5 / 19,8 / 16,0 / 2,5 / 30,2 % |
| real 2000er / 2010er | 75,0 / – / 9,7 / 11,1 / 4,2 · 84,7 / – / 5,6 / 6,9 / 2,8 | 26,1 / 17,4 / 11,6 / 0 / 44,9 · 43,1 / 6,9 / 13,9 / 0 / 36,1 |
| Spiel ab 1975 (neu) | 51,6 / – / 6,2 / 12,4 / **29,8** % | 21,8 / 21,3 / 7,6 / 0 / 49,2 % |
| Spiel ab 2000 (neu) | 62,2 / – / 4,7 / 11,0 / **22,0** % | 40,5 / 14,3 / 5,2 / 0 / 40,1 % |
| Spiel ab 2000 (alt) | 64,2 / – / 3,5 / 11,5 / 20,8 % | 42,0 / 12,5 / 5,1 / 0 / 40,4 % |

- **Aufstiege aus schwachen und mittleren Teams liegen im realen Rahmen.** Die
  verdreifachten „poached" sind nur eine Bezeichnung für Aufstiege, die es real so gibt.
- **Kleine Teams verlieren real ihre Fahrer am häufigsten** (bleibt 32 % gegen 68 %). Im
  Spiel ist die Richtung da, überlagert von der nächsten Zeile.
- ▶ **Zu viele Stammfahrer verschwinden aus der WM, schon vor dem Umbau:** starkes Team 22–30 %
  statt 3–10 %. Grund (Spiel ab 2000, 2 Läufe): 132 von 167 sitzen danach **ohne Cockpit
  in der Reserve**, 35 zurückgetreten. Nicht durch die neue Bewertung verursacht, der alte
  Monolith zeigt dieselben Werte.
  ⚠ **Die Aufteilung „132 Reserve / 35 Rücktritt" ist WIDERRUFEN** — gemessen mit doppelter
  Saisonkette, siehe (3).

### 27.09.2026 (3): Die doppelte Saisonkette — und wer wirklich verschwindet

**Messfalle in 24 Werkzeugen:** sie riefen `checkCareerEnds` + `processTeamChanges` von Hand
und danach `startNewSeason`, das `processSeasonEndEvents` selbst noch einmal aufruft. Je
Saisonwechsel liefen Karriereende und Teamwechsel also ZWEIMAL (gezählt: je 2 Aufrufe).
Richtig ist `processSeasonEndEvents()` und dann `startNewSeason()` — seit 27.09.2026 in allen 23 Werkzeugen umgestellt.
Betroffen sind alle Werkzeuge, die mehrere Saisons am Stück rechnen.

**Richtige Kette, 8 Saisons × 3 Läufe, Anteil der Stammfahrer je Auto-Drittel (stark / mittel /
schwach), die zur nächsten Saison aus der WM verschwinden:**

| Start | Spiel gesamt | davon `career_end` | davon Alter | real (Dekade) |
|---|---|---|---|---|
| 1960 | 23 / 27 / 51 % | 8 / 6 / 11 | 6 / 4 / 9 | 9 / 5 / 14 |
| 1975 | 25 / 34 / 40 % | 12 / 13 / 12 | 5 / 6 / 2 | 9 / 13 / 21 |
| 1988 | 23 / 32 / 42 % | 10 / 11 / 14 | 7 / 2 / 6 | 10 / 16 / 25 · 11 / 21 / 42 |
| 2000 | 16 / 29 / 35 % | 8 / 14 / 17 | 4 / 5 / 3 | 4 / 16 / 45 |
| 2010 | 17 / 25 / 29 % | 8 / 15 / 15 | 7 / 6 / 1 | 3 / 23 / 36 |

- **Der größte Posten ist der RÜCKTRITT, nicht der Cockpitverlust.** `career_end` (reales
  Karriereende aus F1DB) plus Alters-Rücktritt machen im starken Drittel 12–17 Punkte aus —
  real verschwinden dort insgesamt 3–10 %.
- ▶ **WIDERLEGT: „die neue Bewertung (.20) schwächt die Erfolgsdämpfung von `career_end`."**
  Alter Monolith (.19), gleiche Kette ab 2000: `career_end` 11,7 / 12,4 / 13,1 % — also eher
  mehr als heute (8,1 / 13,8 / 17,0).
- **Mechanismus:** `career_end` greift nach dem Abstand zum realen letzten Jahr, egal wo der
  Fahrer im Spiel sitzt. Ab 2000: im starken Drittel sitzen 14 Fahrer-Saisons genau im realen
  Abschiedsjahr und 13 danach — davon gehen 13. Real endeten Karrieren meist im schwachen
  Auto; im Spiel sitzt derselbe Fahrer oft noch im guten.
- Die schwachen Teams liegen ab 2000 dagegen UNTER der Realität (29–35 statt 36–45 %).
- Werkzeug: Probe im Stil von `markt-ab.js` mit Aufschlüsselung nach `retirementReason`.

**Hat die doppelte Kette die Karriere-Kalibrierung (.18.5) verfälscht? Kaum.**
`karriere-peak-sim.js 1980 110 2010 --laeufe=2`, gleiche `index.html`, alte gegen neue Kette,
generierte Fahrer (real in Klammern):

| | doppelt | einfach | real |
|---|---|---|---|
| Peak in der letzten Saison | 12,9 % | 12,3 % | 11,3 % |
| Sieg in der letzten Saison | 22,4 % | 22,3 % | **8,4 %** |
| letzte Saison in % des Peaks | 43 % | 41 % | 22 % |
| Alter am Ende | 30,3 | 31,2 | 35,3 |
| Debüt in % des Peaks | 83,4 % | 87,0 % | 88,5 % |
| Zuwachs Debüt → Peak | 14,3 | 10,8 | 10,4 |

Die Pace-Kurve trifft mit richtiger Kette sogar besser (die doppelte Kette rechnete die
Entwicklung nicht doppelt, verschob aber die Reihenfolge). ▶ **Offen und zum Thema passend:
generierte Fahrer hören auf dem Höhepunkt auf** (Sieg zuletzt 22 statt 8 %, Ende mit 31 statt
35). 125 von 220 gehen über den Alters-Rücktritt, dessen Formdämpfung an `seasonScore` ≥ 75/55
hängt. Seit .20 liegt die Zufriedenheit relativ zum Auto um 50: der Sieger im Spitzenauto
erfüllt nur die Erwartung und wird NICHT mehr gedämpft.

### 27.09.2026 (4): Cockpit-Bindung — Rücktritt nach Auto-Rang

`cockpitBindung(driver)`: bestes Auto ×0,2, schlechtestes ×1, stufenlos. Als weiterer Dämpfer
im `Math.min` von `career_end` und Alters-Rücktritt (nicht multipliziert). Probe 8 Saisons × 3,
stark / mittel / schwach, vorher → nachher (real):

| Start | `career_end` stark | gesamt | real |
|---|---|---|---|
| 1975 | 12,0 → 4,9 | 25 / 34 / 40 → 22 / 26 / 47 | 9 / 13 / 21 |
| 1988 | 9,6 → 3,6 | 23 / 32 / 42 → 17 / 37 / 45 | 10 / 16 / 25 |
| 2000 | 8,1 → 2,9 | 16 / 29 / 35 → 12 / 19 / 39 | 4 / 16 / 45 |
| 2010 | 7,8 → 3,4 | 17 / 25 / 29 → 11 / 25 / 32 | 3 / 23 / 36 |

- Ab 2000 treffen Mittelfeld und schwache Teams jetzt die Realität. Das starke Drittel liegt
  weiter 7–8 Punkte darüber.
- **NEGATIVERGEBNIS: 0,1 statt 0,2 bringt nichts Messbares** (8 Saisons × 4: stark 18 / 13 / 9 /
  12 %). Zwischen zwei Läufen schwankt ein Drittel um bis zu 10 Punkte (2000 mittel 18,5 gegen
  28,8) — die Probe braucht ≥ 4 Läufe, bevor man Zehntel vergleicht.
- **Der Rest im starken Drittel ist ein DRITTER Alters-Weg:** `processTeamChanges` verlängert ab
  dem Ära-Rücktrittsalter nicht (`_noRenew`, bis 30 %), der Fahrer verlässt die F1
  (`executeTransfer(…, null, 'contract_expired')`, in der Probe „dismissed ohne Grund", 2–5 %).
  Gedämpft nur nach Sieg/Podium, nicht nach Auto.
- **Dritter Weg gedämpft** (`_noRenew` × min(Sieg/Podium, Cockpit-Bindung)), 8 Saisons × 4:
  1975 18 / 29 / 46 · 1988 16 / 32 / 41 · 2000 13 / 26 / 33 · 2010 11 / 26 / 28 %.
  „dismissed ohne Grund" im starken Drittel 2–5 → 1–3 %. Das starke Drittel liegt damit in
  allen Ären 6–9 Punkte über real; übrig sind `career_end` 2–5 % und Alter 3–5 %.
- ⚠ **Die Zeile darunter ist durch (5) überholt** — gemessen mit der alten Probe.
- **Ältere Ären liegen in ALLEN Dritteln zu hoch**, vor allem Entlassung ohne Anschluss
  (`dismissed` → Reserve, schwach 11–16 %). Eigener Befund, noch nicht angegangen.

### 27.09.2026 (5): Die Probe maß anders als die Realität — und die Entlassung war absolut

**Messfalle:** Die Probe in (3)/(4) drittelte nach `carSpeed` und zählte „zu Saisonbeginn ohne
Team" als verschwunden. `markt-real.js` drittelt nach **mittlerem Startplatz** (Teams mit ≥ 8
Startplätzen) und zählt als verschwunden, wer im Folgejahr **keinen einzigen Start** hat.
Neues Werkzeug mit exakt diesen Definitionen: `tests/markt-abgang.js`. Gleicher Spielstand
(v0.9.18.21), nur richtig gemessen — 8 Saisons × 4, stark / mittel / schwach:

| Start | alte Probe | richtig gemessen | real |
|---|---|---|---|
| 1975 | 18 / 29 / 46 % | 11 / 18 / 42 % | 70er 9 / 13 / 21 |
| 1988 | 16 / 32 / 41 % | 12 / 23 / 44 % | 80er 10 / 16 / 25 · 90er 11 / 21 / 42 |
| 2000 | 13 / 26 / 33 % | 11 / 24 / 34 % | 4 / 16 / 45 |
| 2010 | 11 / 26 / 28 % | 10 / 25 / 35 % | 3 / 23 / 36 |

Das starke Drittel der alten Ären stimmt also. Übrig: schwache Teams der 70er/80er doppelt,
starkes Drittel ab 2000 rund 7 Punkte zu hoch.

**Ursache im schwachen Drittel der 70er/80er:** die Entlassung wegen katastrophaler Leistung in
`checkCareerEnds` hing am ABSOLUTEN Saisonwert (`_computeDriverSeasonScore < 0,10`), in dem
jeder Ausfall negativ zählt. In Ausfall-Ären rutschte der Hinterbänkler, der genau sein Auto
fuhr, darunter: `entlassen:dismissed` im schwachen Drittel 1975 16 %, 1988 12 %, 2000 3 %,
2010 0 % — die Ära-Abhängigkeit kam allein aus der Ausfallquote.

**Umgestellt auf relativ zum Auto** (wie der Kollaps im Alterszweig: nicht geschützt und
Zufriedenheit < 25), 8 Saisons × 4:

| Start | vorher | nachher | real |
|---|---|---|---|
| 1975 | 11 / 18 / 42 % | 10 / 21 / **29** % | 9 / 13 / 21 |
| 1988 | 12 / 23 / 44 % | 12 / 23 / **35** % | 10 / 16 / 25 · 11 / 21 / 42 |
| 2000 | 11 / 24 / 34 % | 13 / 25 / 32 % | 4 / 16 / 45 |
| 2010 | 10 / 25 / 35 % | 8 / 20 / 38 % | 3 / 23 / 36 |

- Die Ära-Unterschiede entstehen jetzt von selbst, ohne Tabelle: vor 1990 verlassen weniger
  Fahrer die schwachen Teams als danach, wie real (21–25 gegen 36–45 %).
- ▶ Offen: starkes Drittel ab 2000 (8–13 statt 3–4 %; `career_end` + Alter + nicht verlängert je
  1–4 %), schwaches Drittel 2000 eher zu niedrig. Schwache Teams BEHALTEN ihre Fahrer zu oft
  (bleibt 48–55 % gegen real 24–43 %) — die Verschwundenen fehlen dort als „nach oben".
- Rauschen: ein Drittel schwankt zwischen zwei Läufen mit 4 × 8 Saisons um ±3–5 Punkte.

### 27.09.2026 (6): Das Rücktrittsalter ist der Median ALLER Abschiede — auch der unfreiwilligen

`ERA_RETIREMENT_AGE` ist das mittlere Alter in der letzten F1-Saison aller Fahrer (2015: 26,6).
Diesen Wert prägen junge Hinterbänkler, die ihr Cockpit verlieren. `checkCareerEnds` ließ die
Alterskurve aber 6 Jahre DAVOR beginnen (2015: mit 20,6) und wandte sie als freiwilligen
Rücktritt auf jeden an — zusätzlich zu den unfreiwilligen Abgängen, die der Markt ohnehin
erzeugt. `_noRenew` in `processTeamChanges` setzt am selben Median an.

**Real ist der freiwillige Rücktritt eine Frage des Alters mit Knick bei ~35**
(`node tests/markt-real.js --alter`, „weg" je Altersband, stark / mittel / schwach):

| Alter | 1950–1989 | 1990–2024 |
|---|---|---|
| ≤27 | 4 / 4 / 15 % | 1 / 14 / **36** % |
| 28–31 | 10 / 13 / 17 % | 5 / 17 / 43 % |
| 32–35 | 12 / 12 / 26 % | **4** / 23 / 34 % |
| 36+ | 18 / 18 / 24 % | 30 / 32 / 64 % |

Aus starken Teams geht ab 1990 unter 36 kaum jemand. Die jungen Abgänge der schwachen Teams
sind unfreiwillig (Paydriver-Wechsel).

**Spiel ab 1990 (Starts 1995/2005/2012 gepoolt, `markt-abgang.js`, 8 × 4):** stark 28–31 12 %,
32–35 15 % (real 5 / 4); schwach ≤27 21 % (real 36), 32–35 58 % (real 34). Das Spiel lässt die
Alten gehen, wo real die Jungen gehen.

**Test Kurve ab Median statt 6 Jahre davor (`ALTERSKURVE_VORLAUF` 6 → 0):** Alters-Rücktritt im
starken Drittel 3–5 → 0,4–2,5 %, starkes Drittel gesamt 1995 9 → 7, 2005 10 → 10, 2012 15 →
13 %. Übrig je 1–4 %: `career_end`, „aktiv ohne Team" (schwach bewertet im Topteam, kein
Platz für den Abstieg) und `_noRenew` (Nicht-Verlängerung ab dem Median).

**Übernommen: `ALTERSKURVE_VORLAUF` = 0.** Gegenproben mit dem ganzen Stand (Cockpit-Bindung,
relative Entlassung, Kurve ab Median):
- **Median-Alter der verschwundenen Stammfahrer** (neu in `markt-abgang.js` und `markt-real.js
  --alter`): real 33 (1950–89) / 29 (ab 1990); Spiel 1975 → 33, 1995 → 32, 2005 → 30, 2012 → 29.
  Das Problem, wegen dem v0.9.15.0 den Vorlauf eingeführt hatte (2010er 35 statt 28), kommt
  NICHT zurück — die jungen Abgänge entstehen jetzt über den Markt.
- **Karriere-Kennzahlen generierter Fahrer** (`karriere-peak-sim.js 1980 110 2010 --laeufe=2`):
  Sieg in der letzten Saison 22,3 → 12,0 % (real 8,4), letzte Saison 41 → 31,5 % des Peaks
  (real 22), Alter am Ende 31,2 → 32,7 (real 35,3), Saisons im Feld 6,2 → 7,2 (real 4–7),
  Debüt 88,1 % des Peaks (real 88,5). Alles Richtung Realität, nichts kippt.
- **Stammfahrer „weg", stark / mittel / schwach** (8 × 4): 1975 11 / 14 / 31 · 1995 12 / 21 / 32 ·
  2005 12 / 24 / 34 · 2012 11 / 23 / 26 %. ⚠ Das starke Drittel schwankt zwischen zwei Läufen
  um bis zu 5 Punkte (1995: 6,7 gegen 11,8 %).
- ▶ Offen: „aktiv ohne Team" im starken Drittel (schwach bewertet im Topteam, kein Platz für
  den Abstieg → frei, findet nichts; real steigen diese Fahrer ab) und schwache Teams, die
  ihre Fahrer zu oft behalten (bleibt 43–59 % gegen real 24–43 %).

### 28.09.2026: Marktvergleich — der Hinterbänkler, der immer „average" ist

**Logiklücke (Nutzer):** die Zufriedenheit misst gegen das eigene Auto. Wer im letzten Auto
jahrelang Platz 22 holt, erfüllt die Erwartung, bekommt „average" und wurde verlängert. Das
fiel nicht auf, solange scheiternde vordere Fahrer abstiegen — reicht das nicht, schaut das
Team auf die Rundenzeiten: ständig hinten und kein Potenzial = wenig Hoffnung auf Besserung.

**Umgesetzt in Phase 2 von `processTeamChanges`:** auslaufende Verträge nach Teamrang (beste
zuerst); bei „average" im Hinterbänkler-Team fragt das Team, ob am Markt (freie Fahrer, Reserve)
ein um `MARKT_ABSTAND` = 4 Pace-Punkte schnellerer Kandidat verfügbar ist, sonst Verlängerung.
Hoffnungslos-Stufe: Pace im unteren Sechstel des Feldes und Potenzial < 2 über Pace → ein
Kandidat mit gleicher Effektiv-Pace (70 % Pace / 30 % Potenzial) genügt. Jeder Kandidat deckt
nur eine Nicht-Verlängerung. Entlassungs-Cap `max(4, 0,4 × Teams)` statt fest 4.

**Drei Irrwege mit Zahlen (NICHT nochmal versuchen):**
1. **Geschützt = ≤ 3 Karrierejahre ausnehmen** → wirkt kaum (schwach 1995/2005/2012: 33/40/32 →
   37/41/35 %, im Rauschen). `tests/markt-diagnose.js`: 63 von 94 auslaufenden Verträgen im
   schwachen Drittel waren nur wegen „jung" geschützt. Real verlassen gerade die Jungen die
   schwachen Teams (ab 1990: 36 % bis 27 Jahre). → nur Rohdiamanten ausnehmen.
2. **Vergleich mit Effektiv-Pace (30 % Potenzial, wie beim Abwerben)** → jeder Reserve-Rookie
   sieht besser aus: 3,4 Nicht-Verlängerungen und 3,8 Pool-Debüts je Saison, Abstand 4 oder 6
   egal (Mittelfeld 2005/2012 31–36 %). → aktuelle Pace (die Rundenzeit), Potenzial nur in der
   Hoffnungslos-Stufe.
3. **Auch im Mittelfeld** → Mittelfeld 2005 38 % weg (real 16). Ohne Vergleich lag es schon
   richtig (v0.9.18.22: 19–24 %). → nur Hinterbänkler.

**Ergebnis** (`markt-abgang.js`, 8 × 4, weg stark / mittel / schwach; v.22 → neu; real):

| Start | v0.9.18.22 | neu | real |
|---|---|---|---|
| 1965 | 8 / 14 / 24 | 11 / 13 / 25 | 60er 9 / 5 / 14 · 70er 9 / 13 / 21 |
| 1975 | 9 / 18 / 33 | 10 / 17 / 33 | 9 / 13 / 21 |
| 1995 | 9 / 19 / 33 | 9 / 26 / 46 | 90er 11 / 21 / 42 · 00er 4 / 16 / 45 |
| 2005 | 12 / 24 / 40 | 12 / 24 / 44 | 4 / 16 / 45 |
| 2012 | 9 / 21 / 32 | 10 / 18 / 46 | 3 / 23 / 36 |

Schwaches Drittel „bleibt" 2005 48 → 41 % (real 26). 1,1 Markt-Nicht-Verlängerungen je Saison
(2005), 2,1 Pool-Debüts. ▶ Offen: alte Ären (60er/70er) schwach weiterhin ~10 Punkte zu hoch —
nicht durch den Marktvergleich verursacht; starkes Drittel ab 2000 weiterhin ~6 Punkte zu hoch.

### 28.09.2026 (2): Wer das Cockpit verliert, fand keins mehr — Zugang, Umbenennungen, Erfahrung

**Neue Messgröße: der ZUGANG** (`markt-real.js --zugang`, Gegenstück im Abschnitt „Zugang" von
`markt-abgang.js`): Stammfahrer eines Drittels nach Herkunft im Vorjahr — eigenes Team / anderes
Team als Stammfahrer / Teilzeit / kein Start. Schwaches Drittel „kein Start", real: 60er 12 %,
70er 21 %, 80er 26 %, 90er 35 %, 00er 33 %, 10er 33 %. Im Spiel (v0.9.18.23): 1975 34 %, 2005 48 %,
2012 44 %, Mittelfeld 2005 36 % (real 20). Die Stammfahrer, die „weg" zu oft zeigte, fehlten als
Zugang bei den anderen Teams — die drei offenen Markt-Punkte hatten EINE Ursache.

**Woher die Neulinge kamen** (Stammfahrer ohne Vorjahresstart nach Weg ins Cockpit, 2005, 3 × 6):
69 von 111 über das Sicherheitsnetz in `startNewSeason`, 29 über Phase 3, 12 in der Saison.
Freigestellte Stammfahrer nach dem Saisonstart: 38 von 63 im Pool (Ghost-Sweep), 19 im Team.

**Ursache 1 — Umbenennung wurde zum Austritt (Fehler):** `applyTeamExits` läuft in
`processSeasonEndEvents` und kannte `CONSTRUCTOR_SUCCESSION` nicht. BAR, Sauber, Jordan und Minardi
wurden 2005→06 gelöscht, ihre Fahrer frei; `applyTeamSuccessions` fand in `startNewSeason` nichts
mehr umzubenennen, die Nachfolger starteten leer. Button (Pace 78) und Massa landeten im Pool.
Fix: Teams mit Nachfolger im kommenden Jahr treten nicht aus.

**Ursache 2 — die Cockpit-Lotterie war pro Los gebaut:** Phase 3 und das Sicherheitsnetz lassen
jeden Pool-Fahrer als eigenes Los gegen die Freigestellten antreten (Pool 1975 Ø 88, 2005 Ø 41).
Ein Erfahrungsgewicht je Fahrer (×4) allein wirkte kaum: Super Aguri 2006 nahm weiter zwei
Pool-Rookies statt Albers/Doornbos. Fix: `ERA_ERFAHRUNG_VORRANG` steuert beides — Erfahrung ×(1+3v),
Pool-Lose × (4/n)^v.

**Die Ära-Abhängigkeit ist gemessen, nicht gesetzt** (schwaches Drittel „weg", 8 × 4):

| Start | v0.9.18.23 | nur Nachfolge-Fix | + Pool-Skalierung | + Erfahrung, voller Vorrang | real |
|---|---|---|---|---|---|
| 1975 | 33 | 33 | 28 | 24 | 21 |
| 1995 | 46 | 41 | 34 | 27 | 42 |
| 2005 | 44 | 37 | 31 | 24 | 45 |
| 2012 | 46 | 37 | 34 | 29 | 36 |

Vor 1990 braucht es den Vorrang, ab 1990 nicht — passend zum realen Zugang (Paydriver,
Juniorprogramme). Übernommen: `{ 1950: 1, 1985: 0.5, 1990: 0 }`.

**Ergebnis** (`markt-abgang.js`, 8 × 4, weg stark / mittel / schwach):

| Start | v0.9.18.23 | neu | real |
|---|---|---|---|
| 1965 | 11 / 13 / 25 | 8 / 13 / 22 | 60er 9 / 5 / 14 · 70er 9 / 13 / 21 |
| 1975 | 10 / 17 / 33 | 8 / 16 / 22 | 9 / 13 / 21 |
| 1985 | – | 10 / 20 / 34 | 80er 10 / 16 / 25 · 90er 11 / 21 / 42 |
| 1995 | 9 / 26 / 46 | 11 / 19 / 42 | 11 / 21 / 42 |
| 2005 | 12 / 24 / 44 | 11 / 18 / 41 | 4 / 16 / 45 |
| 2012 | 10 / 18 / 46 | 10 / 18 / 39 | 3 / 23 / 36 |

Teamwechselquote (`markt-ab.js`, 8 × 3): 1965 13 % (real 41), 1975 23 → 25 % (43), 1995 22 % (40 / 27),
2005 16 → 19 % (27 / 23), 2012 19 % (23 / 17).

**Messfalle:** F1DB führt eine Umbenennung als Konstrukteurswechsel, das Spiel behält die Team-ID.
`markt-real.js` und `markt-ab.js` werten die Paare jetzt als dasselbe Team (`tests/team-nachfolge.js`).
Die realen „weg"-Werte ändern sich nicht, „bleibt" gegen „Wechsel" um bis zu 10 Punkte (2000er
schwach: bleibt 26 → 36 %), die reale Wechselquote der 2000er 33,5 → 27,4 %.

**NEGATIVERGEBNIS — Nicht-Verlängerung wegen Alters als Freistellung statt Abgang:** Das starke
Drittel ab 2000 verliert seine Fahrer v. a. über `_noRenew` („entlassen: kein Vertrag", 2005 4,6 %).
Als Free Agent statt Abgang: stark 2005 11 → 9 %, 2012 10 → 12 % (im Rauschen). Die Fahrer landen
dann „aktiv ohne Team", weil ab 1990 kein Erfahrungs-Vorrang gilt. Zurückgenommen.

▶ Offen: starkes Drittel ab 2000 weiter 6–7 Punkte zu hoch (real 4 / 3 % bei n = 72 — Standardfehler
~2 Punkte), verteilt auf `_noRenew` 2–5 %, `career_end` ~2,5 %, Rest je ≤ 1,5 %. Wechselquote vor
1990 halb so hoch wie real — ⚠ vorher prüfen, wie viel davon Chassis-Wechsel von Privatiers sind
(F1DB-`constructorId` ist der Chassis-Hersteller, nicht der Melder).

### 29.09.2026: Wechselquote — der Wechselwunsch scheiterte an der Reihenfolge

**Messfalle in `markt-ab.js`:** es vergleicht das Team zu Saisonbeginn und verpasst Wechsel in der
Saison; 1975 zeigte es 25 %, dieselbe Simulation nach der realen Definition (Hauptteam nach Starts
im Folgejahr) rund 40 %. Die Wechselquote steht jetzt direkt in `markt-abgang.js` und `markt-real.js`
(Teamwechsel unter denen, die im Folgejahr noch fahren; Umbenennungen zählen nicht).

**Chassis-Artefakt geprüft — klein:** F1DB-`constructorId` ist der Chassis-Hersteller. Wechsel nur
des Chassis bei gleichem Melder (`f1db-seasons-entrants-drivers.json`): 50er 4,8 %, 60er 6,4 %,
70er 1,5 %, ab 80er 0–1 %. Die realen ~40 % vor 2000 sind echte Teamwechsel.

**Ursache:** Phase 2 bearbeitet auslaufende Verträge nach Teamrang (beste zuerst). Ein Wechsel
brauchte SOFORT ein Team mit freiem Platz; die hinteren Teams hatten noch nichts geräumt. 1965
scheiterten 5,1 von 7,7 `findTeamWithSpace`-Versuchen je Saison, 1995 2,6 von 4,6 — der Fahrer wurde
verlängert. Fix: Warteschlange, nach Phase 2 in mehreren Durchgängen erneut versucht, danach der
bisherige Ausweg. Würfel und Wahrscheinlichkeiten unverändert.

**Ergebnis** (`markt-abgang.js`, 8 × 4, Wechselquote vorher → nachher, real):
1955 23 → 20 % (43) · 1965 20 → 24 % (42) · 1975 37 → 38 % (43) · 1985 33 → 37 % (42) ·
1995 21 → **32 %** (40) · 2005 22 → 28 % (27) · 2012 21 → 27 % (23). „weg" bleibt im Rauschen
(1995 8 / 16 / 42 gegen real 11 / 21 / 42).

▶ Offen: 50er/60er weiter halb so viele Wechsel wie real. Die Warteschlange braucht freie Plätze —
1965 räumt Phase 2 kaum welche (wenig „weg": 11 / 14 / 19 %), real wechselten die Fahrer trotzdem
(60er schwaches Drittel 63 %). Das sind Ringtausche (A geht zu B, B zu A), die ein Modell mit
„freiem Platz" nicht abbilden kann. Starkes Drittel ab 2000 weiter 8–11 % gegen 3–4 %.

### 01.10.2026: AUS/NZL-Vornamen nach Geburtsjahrgang (Kurven-Leihe GBR)
Bis hier zogen AUS/NZL r0 ihre Vornamen aus einem flachen Topf (Jahrgang 1925 ebenso „Broc" wie 2005).
Jetzt in `ERA_FIRST_ALIAS` wie ZIM: Spender GBR, Modus `union`.

Effektive Poolgröße (1/Σp²) je Jahrgang 1925 / 1950 / 1975 / 2000:

| | 1925 | 1950 | 1975 | 2000 |
|---|---|---|---|---|
| AUS intersect | 12 | 20 | 27 | 25 |
| AUS union | 36 | 41 | 52 | 81 |
| NZL intersect | 9 | 15 | 21 | 21 |
| NZL union | 35 | 40 | 51 | 80 |

- **Negativergebnis `intersect`:** r0 hat nur 79 (AUS) bzw. 60 (NZL) Vornamen, davon 40/30 GB-Leihen aus `BORROW`.
  Die Schnittmenge mit der GBR-Kurve ist zu klein — NZL 1925 hieße jeder Vierte John (26 %). Gleicher Befund wie ZIM 2026-07-18.
- Gegenprobe über den echten Spielcode (`pickPooledName`, 3000 Züge je Jahrgang): AUS 1925 John 9 % / William / George,
  1975 Paul / Andrew / Mark, 2000 Jack / Thomas / James. Lokalnamen ohne Kurve (Ken, Les, Vern, Broc, Denny) bleiben mit Sockel 0,15.
- **Messfalle:** `NAME_POOLS_BY_NATION` allein zeigt AUS r0 mit 39 Namen — die 40 GB-Vornamen aus `BORROW` liegen in
  `NAME_TAILS_BY_NATION` und kommen erst über `ensureNamePoolsMerged()` dazu.

### 01.10.2026 (2): Namens-Inventur — was noch ungeklärt ist
Gemessen über `pickPooledName` nach `ensureNamePoolsMerged()` (sim-core, `SIMCORE_FROM_INDEX=1`).
⚠ Die Memo-Analysen unter `fable-deliverables/name-data/analysis/` beschreiben den Stand VOR v4 — nicht als Ist-Stand lesen.

**Ohne eigenen Pool (Fallback aus `NATION_NAME_FALLBACK`):** BUL/ROU/SRB → `INT` (12 Vor-, 12 Nachnamen: „Sam Martin", „Tom Costa").
KEN → RSA (Afrikaans/Zulu statt kenianisch), CIV → FRA, PHI → MEX, UKR → RUS, LIE → SUI, LUX → BEL. Alle mit Ziehgewicht 0,0019 je Dekade.

**Dünne Pools (r0 Vor/Nach, eff in Klammern):** QAT 15/15, UAE 16/15, SAU 18/15, MON 20/23, KOR 20 (19) Vornamen bei Nachnamen-eff 54,
THA 32/40, MAR 30 Vornamen, CHN 37/52, TUR 44 Vornamen, VEN 64/114, NZL Nachnamen 118, AUS Nachnamen 173. Zum Vergleich: große Nationen ~450/1000.

**Datenfehler:**
- Weibliche Vornamen im (männlichen) Vornamen-Pool: POL (Anna, Agnieszka, Ewa, Kasia, Katarzyna, Magdalena, Maria), CZE (Jana, Lucie, Eva, Marie),
  einzeln „Maria"/„Ana" bei ESP/POR/BRA/ARG/MEX/URU/COL (nur als Doppelname zweiter Teil plausibel), ARG „Emma", JPN „Yuki".
- Weibliche Vornamen als Nachname: RUS (Olga, Yuliya, Anastasiya, Mariya, Kseniya, Nataliya — im Test gezogen: „Danil Yuliya"),
  POL/CZE (Kasia, Katarzyna, Magdalena, Ewa, Jana, Lucie, Petra, Eva), dazu vereinzelt in fast allen Kaggle-Nationen (Laura, Daniela, Sofia, Fatima …).
- RUS-Nachnamen-Fragmente: Kot, Lis, Bek, Pak, Fox, Nik, Pro, Lee, Cat, Net.
- Vornamen als Nachname sind in vielen Nationen KEIN Fehler (EGY/MAR/MAS/HUN/POR/INA: Patronym- bzw. echte Familiennamen) — nicht pauschal filtern.

**Strukturell flach (Vornamen ohne Jahrgangs-Gewicht):** alle Nationen außer GER/GBR/USA/FRA/ITA (Kurven) und RSA/ZIM/AUS/NZL (Leihe).

### 01.10.2026 (3): Bereinigung der Namens-Datenfehler (`build-names-v3.js` → `OPS.drop`)
Alle Fehler kamen aus dem Roh-Aggregat, nicht aus `curated-base-v2.js` — `drop` reicht. Die Kapazität füllt sich aus den
nachrückenden Rängen wieder auf: POL bleibt bei 1027 Nachnamen, eff unverändert ±3.
- **RUS war deutlich schlimmer als die Stichprobe vom Vormittag:** ~10 % des Nachnamen-Gewichts waren Müll — 26 Vatersnamen (3,2 %),
  26 Vornamen (4,8 %), 8 Frauennamen (1,1 %), Platzhalter „Pupkin" (russ. Mustermann) und „Nevazhno" („egal"), Smith/Black/Nguyen.
  Jetzt 623 Nachnamen, eff 310 (vorher 705/325). `banLast` um `vna$` ergänzt; Vatersnamen auf -vich stehen einzeln in `drop`,
  weil es echte -vich-Nachnamen gibt (Abramovich).
- **Messfalle:** Eine Regex auf „weibliche Endungen" fand nur 7 Fälle. Gefunden hat den Rest erst der Abgleich
  „Nachname ∈ Vornamen-Pool derselben Nation" plus Sichtung der Top-Liste.
- **Bewusst NICHT gelöscht** (echte Familiennamen trotz Vornamen-Gleichheit): POL Marek/Jurek/Janusz/Witek/Lech/Zygmunt/Roman/Borys/Bogdan,
  CZE Marek/Vítek/Kubík/Šimon/Jindra/Vašek/Vít/Hynek/Ludvík/Matouš/Franta/Štěpán, EST Ott/Mikk/Kaur/Tiit…, RUS Ivanov, POL Kot/Lis.
- „Maria"/„Ana" nur als Einzel-Vorname gesperrt; José Maria, Josep Maria, Zé Maria bleiben erhalten.
- Offen und mehrdeutig, daher nicht angefasst: einzelne Frauennamen als Nachnamen in den Kaggle-Pools (BRA Julia/Laura/Sofia,
  ESP/ARG/COL Elena/Daniela, FRA Sarah/Nicole …) — teils echte Nachnamen (Hanna, Sanna, Camille, Chiara), Gewicht je ≤ 0,5 %.

### 02.10.2026: Eigene Namens-Pools für BUL und SRB (vorher Fallback INT, 12 Namen)
Aus dem Kaggle-Aggregat (BG/RS je 600 Vor-/1500 Nachnamen), Bau in `build-names-v3.js` (`CFG` + `NEW_POOLS`).
Ergebnis: BUL 280 Vor-/400 Nachnamen, SRB 232/350. Gegenprobe: außer BUL/SRB keine Nation verändert (Pool + Tails byte-gleich).

- **BUL:** Kyrillisch fällt ohne `translit` weg (die lateinischen Formen sind häufiger). Weibliche -ova/-eva gesperrt.
  Nachnamen nur mit -ov/-ev/-ski/-in — alles andere im Aggregat waren türkische Einzelnamen (Mustafa rang auf Platz 16).
  Türkisch-muslimische Minderheit (`BG_TURKISH`) gesperrt, sonst „Ivan Mehmed" im selben Pool — eine eigene Region wäre der saubere Weg.
  Chat-Latein: q = я (Stoqnov → Stoyanov), X = Х (Xristo → Hristo).
- **SRB — Messfalle:** Das RS-Aggregat enthält Montenegro/Sandžak/Kosovo (ME fehlt im Datensatz). Bosniakische Namen bis auf
  Platz 22 (Murić), dazu Orte (Podgorica, Budva, Tivat), Kleinanzeigen-Wörter („Prodajem" = verkaufe, „Kupujem", „Doo" = GmbH),
  Vor- und Frauennamen als Nachnamen. Hinter Rang ~350 überwiegt der Müll → eigene Klasse `tiny` (350/220) statt endloser Sperrlisten.
- **SRB-Diakritik:** Das Aggregat schreibt meist ASCII (Jovanovic). Rückführung über die Diakritik-Schreibungen aus RS+HR
  (gleiches Lateinalphabet), danach -ic → -ić und Dj → Đ. Rest (š/ž/č ohne Datenvariante) per Hand-Liste `SRB_FIX`.
- **Akzent-Falle:** `fixName` machte Martin → „Martín", Ivan → „Iván" (spanische Akzent-Reparatur). BUL/SRB stehen deshalb in `NO_ACCENT_NATIONS`.
- **ROU fehlt im Kaggle-Datensatz komplett.** Moldau (MD) ist nur bedingt Ersatz: ~die Hälfte russisch, moldauische Schreibungen
  (Iurie, Vasea, Ceban/Cojocari statt Cojocaru), Ion = 742 Treffer.

### 02.10.2026 (2): Gewichtung BUL/SRB nachgeprüft, ROU-Pool aus worldnames.xyz + Moldau
- **BUL war leicht verzerrt:** Das Aggregat ist zu 30 % kyrillisch, je Name zwischen 29 % (Martin) und 51 % (Nikolay).
  Kyrillisch zu verwerfen hat manche Namen um bis zu ein Drittel zu leicht gemacht. Jetzt `translitNat` (bulgarische bzw.
  serbische Umschrift) und auf die lateinische Form gezählt. SRB-Kyrillisch nur 2–4 % — dort war es vernachlässigbar.
  Die Gewichtsformel ist für alle drei dieselbe wie für jede Kaggle-Nation: w = round(100 · (count/max)^0,6).
- **ROU — Quelle:** worldnames.xyz liefert 200 männliche Vornamen (Alexandru 432.700 Träger) und nur **100** Nachnamen
  (Popa 6.000 … Crețu 833). Rohdaten + Abrufskript in `fable-deliverables/name-data/ro-quellen/`, Aufbereitung `build-ro-names.js`.
- **ROU — Schwanz:** Moldau aus Kaggle (`md_sur_agg.csv`, neu über `aggregate-names.js … MD`), russisch/ukrainisch/gagausisch
  gesperrt, Moldau-Formen umgeschrieben (Cojocari → Cojocaru, Sîrbu → Sârbu).
- **Messfalle Schwanzgewicht:** Mit Gewicht 1 wie bei allen anderen Nationen wäre der Schwanz fast unsichtbar gewesen — die
  Top 100 hätten praktisch alle Rumänen gestellt. Stattdessen: Rang aus Moldau, Zählung aus der Rangkurve der rumänischen
  Top 100 fortgeschrieben (Steigung −0,421 in log Träger je log Rang), auf Rang 100 kalibriert (Rang 100 = 31, Rang 101 = 31).
  Gegenprobe im Spiel (20.000 Züge): **Popa 0,88 %** — die Top 96 stellen 40 % der Rumänen.
  ⚠ Dieselbe Unterschätzung trifft strukturell die Gewicht-1-Schwänze ALLER Kaggle-Nationen — nicht gemessen, nicht angefasst.
- **Messfalle Vornamen-Abgleich:** `md_fore_agg.csv` ist nur männlich; Frauennamen (Tatiana, Svetlana, Viorica) liefen als
  Nachnamen durch → zusätzlich `md_fore_f_agg.csv`.
- Ungarische Minderheit (Attila, Zsolt, Nagy, Szabo) gesperrt, gleiche Regel wie BUL/SRB. Ergebnis: 162 Vor-/350 Nachnamen.

### 03.10.2026: Namens-Pools CRO/SLO/LTU aus dem lokalen BigQuery-Aggregat
Vorher: CRO → INT (12 Platzhalternamen), SLO → CZE, LTU → EST. Quelle: `fore_agg.csv`/`sur_agg.csv` (HR/SI/LT lagen dort schon,
600 Vor-/1500 Nachnamen je Land). Ergebnis: CRO 600/320, SLO 350/195 (Klasse `tiny`), LTU 551/320 Nach-/Vornamen in Pool + Schwanz.
- **SI ist kosovo-albanisch verseucht:** Nachnamen Rang 1–19 alle albanisch (Gashi 4760, Krasniqi 3962 …), erst Rang 20 Novak 555.
  Vornamen gemischt (Egzon Rang 5, Valon, Endrit in den Top 20). Getrennt über albanische Schreibung (`ALB_SPELLING`: xh/ë/ç/q/gj,
  Anlaut sh/dh, rr/ll), Endungen -i/-aj/-u/-a und eine Liste (`SLO_FOREIGN_FIRST`, auch bosniakisch/türkisch). Danach Kopf
  Novak/Horvat/Krajnc/Kovačič/Potočnik. Echt slowenische ASCII-Endungen -ic (Kastelic, Vidic, Jagodic) bleiben, nur -ovic/-evic gesperrt.
- **LT-Müll:** Silben als Nachnamen (Nesvarbu = „egal" Rang 1, As, Ka, Ma, St), weibliche Formen (-ienė/-aitė/-ytė/-ūtė),
  weibliche Vornamen (Laura, Greta, Aušra), Orte/Wörter (Lietuva, Klaipeda, Nuoma = Miete, Vardenis = Vorname, Ponas = Herr).
  Litauische Männernamen enden auf -as/-is/-ys/-us → alles andere gesperrt (trifft die russischen Formen Aleksandr/Sergej/Igor; Anteil nicht gemessen).
- **Neu `banGivenAsLast`:** sperrt Nachnamen, die im selben Land als Vorname belegt sind (LT: 27 Treffer, Saulius/Dainius/Mindaugas).
  ⚠ Trifft auch echte Nachnamen — bei HR u. a. **Kralj (Rang 25)**, Bogdan, Lazar, Boban, Perica. Die stehen deshalb im
  kuratierten Nachnamen-Kopf (filterimmun, behalten ihr Datengewicht). Vor dem Einschalten bei einer weiteren Nation die
  Trefferliste ansehen.
- **Neu `preferDiacritic`:** `key()` legte ASCII- und Diakritik-Schreibung schon immer zusammen, angezeigt wurde aber die häufigere —
  bei LT oft die ASCII-Form (Arturas 723 vor Artūras 492). Falle dabei: SI Rozman ≠ Rožman (zwei echte Namen, Rozman häufiger),
  daher `rename` Rožman → Rozman.
- LAT-Fallback EST → LTU (baltisch statt finno-ugrisch; LV fehlt im Datensatz ganz).

### 03.10.2026 (2): Namens-Pools ALB/GEO/AZE/TKM/NGR/GHA (Welle 3)
Vorher alle sechs auf INT (12 Namen). Die Roh-CSVs liegen lokal (`fable-deliverables/name-data/F1 RPG Namenslisten &
Namensgeneratoren/`, gitignored) — der README-Satz „bleiben im Drive" stimmte nicht mehr. Neu aggregiert nach `w3_fore_agg.csv`,
`w3_fore_f_agg.csv` (weiblich), `w3_sur_agg.csv`; Konfiguration in `nations-w3.js`. Ergebnis Pool+Schwanz (Nach-/Vornamen):
ALB 600/320 · GEO 600/305 · AZE 513/320 · TKM 150/100 (Klasse `micro`) · NGR 639/450 (4 Regionen) · GHA 926/322 (2 Regionen).
- **Globale Vornamen-Guard (Paket J) sperrt arabisch/türkisch überall, wo eine Nation nicht nativ ist.** Ohne Eintrag in
  `NATIVE_FIRST_CLASSES` hätten AZE/ALB/TKM/NGR/GHA Ali, Murad, Ibrahim verloren — kein Fehler, keine Warnung. GEO bewusst
  NICHT eingetragen: dort hält die Guard die aserbaidschanische Minderheit fern.
- **AZE: vier Schreibungen je Name** (Memmedov 2251 Chat-Latein ə→e, Mamedov 883 russisch, Mammadov 407 Pass, Məmmədov 313
  offiziell). Nutzer-Entscheid: offizielles Alphabet. `mkey` = Lautskelett (ə/a→e, q/h/x/k→g, j/c, y→i, Doppelbuchstaben),
  offizielle Form gewinnt per `prefer`. Unter den Top 70 Nachnamen liegt bei **47** die offizielle Form im Datensatz, bei den
  Top 60 Vornamen bei **27**; der Rest ist meist schon richtig (Quliyev, Orxan). ⚠ Restfehler im Schwanz: ə lässt sich aus „e"
  nicht ableiten (Elnur ist richtig, Eliyev nicht) → Wortstamm-Liste `AZE_ROOTS`; seltene Namen bleiben ASCII (Resid, Babek).
  ⚠ Messfalle Skelett: Reihenfolge zählt — erst „Vokal+iev → Vokal+ev", dann Doppelbuchstaben, sonst bleiben Abdullaev/Abdullayev getrennt.
- **GEO: drei Schriften** (georgisch ბერიძე, Umschrift, Chat-Latein Kvaracxelia: x=kh, c=ts, w=ts, q=k). Kosenamen auf Passform
  (Dato → Davit, Gio → Giorgi, Zura → Zurab). Aserbaidschanische Minderheit im Aggregat: Mamedov Rang 2 (548), Aliyev Rang 4 —
  raus über Vokal-Endungspflicht (georgische Nachnamen enden auf Vokal) und `foreignFirstIso: AZ` (Vorname häufiger in AZ → gesperrt).
- **TKM: Spitze nur 156 Träger, halb kyrillisch.** Umschrift turkmenisch (в=w, ш=ş, ч=ç), -ov → -ow. Dubletten Kurbanov/Gurbanow,
  Ataew/Atayew, Çaryyew/Çaryew per `mkey` zusammen.
- **NGR: Nachnamen-Spitze voller Vornamen** (Ibrahim 58644, Emmanuel 42463, John 35222, Sunday 32682). `givenRatio:1` (Vorname
  häufiger als Nachname → raus) plus Konsonanten-Regel: Yoruba/Igbo-Nachnamen enden auf Vokal, englische Vornamen fast nie →
  unzugeordnete Konsonanten-Endung gesperrt. ⚠ Die Ratio-Sperre trifft auch Hausa-Patronyme (Bello 22569 vs. Vorname 11323 —
  knapp über 0,5) → Hausa-Nachnamen kuratiert. Vier Regionen (Yoruba .36, Hausa .30, Igbo .24, Süden .10); christliche Vornamen
  geteilt zwischen r0/r2/r3, gesamtislamische auch Yoruba (Faktor 0,2), Hausa-spezifische (Aminu, Sani) nur r1.
- **GHA:** Akan-Wochentagsnamen sind Vornamen (Kofi 4537 vs. Nachname 2146), Akan-Nachnamen stehen oft als Vorname im Aggregat
  (Owusu 1936 vs. 7663) → `surRatio:1.5`. Frauennamen auf -waa/-maa (Serwaa, Agyeiwaa); Ausnahme Amankwaa (männlich).
- Neue Build-Optionen: `norm`, `mkey`, `prefer`, `finalize`, `givenRatio`, `surRatio`, `foreignFirstIso`, Klasse `micro`.
- ⚠ **Werkzeug-Falle:** Regex-Rückverweise (`\1`) in Bash-Heredocs mit Node-Strings wurden zu Steuerzeichen (0x01) — der TKM-Schlüssel
  war still kaputt. Nach Skript-Edits `grep -c -P "[\x01-\x08]"` laufen lassen.
- **Nachbereinigung (Sichtprüfung der Stichprobe):** GEO-Vornamen von 305 auf **119** — die Masse waren Kosenamen
  (Dato, Gio, Misho, Bacho …), Nominativ-Doppel (Daviti/Davit, Nugzari/Nugzar → `mkey` ohne End-i, Passform gewinnt),
  armenische/russische/aserbaidschanische Vornamen (Armen, Karen, Vova, Serkhan) und Frauennamen. ⚠ Eigene Falle: die
  Chat-Latein-Regel x → kh machte aus „Alexander" „Alekhander" — Alex* wird jetzt vorher abgefangen.
  ALB: Kosenamen (Beni, Besi, Juli, Miri …) gesperrt, amtliche Kurznamen (Olsi, Igli, Ergi, Ylli) bleiben.
  AZE: offizielle Stämme datengetrieben aus dem Aggregat selbst (Hebibov → Həbibov, sobald „Həbib…" irgendwo belegt ist),
  dazu ASCII-Stammliste auch für teilweise offizielle Namen (Mirzezadə → Mirzəzadə), w = vertipptes ş (Rewad → Rəşad).
  TKM: russische Formen zurück (Guseýnow → Hüseýnow, Gasanow → Hasanow, Ibragimow → Ibrahimow, Dj → J).
- Vorschau aller neuen Pools: `fable-deliverables/name-data/namens-vorschau.md` — Momentaufnahme (Zufallsstichprobe), kein Build-Produkt.

### 03.10.2026 (3): Namens-Pools HKG/MAC/TPE/SGP/KAZ/BAN (Welle 4)
Vorher HKG/MAC/TPE/SGP → CHN (Pinyin: Chen/Wang statt Chan/Wong), KAZ → RUS, BAN → IND. Aggregate `w4_fore_agg.csv`,
`w4_fore_f_agg.csv`, `w4_sur_agg.csv` (HK,TW,SG,MO,KZ,BD), Konfiguration `nations-w4.js`. Vorschau `namens-vorschau-w4.md`.
- **Roh-Zählung aller 55 Rückfall-Nationen** (`node country-count.js …`, Zahlen in `name-data/README.md`): `country_codes.csv`
  ist vollständig — was dort fehlt, fehlt auch roh. Neu als fehlend bestätigt: UA, BY, SK, PK, LK, NP, KE, SN, CI, MZ, CU, DO, PY, SM, LI, AD.
- **Chinesische Vornamen sind im Datensatz unterbelegt** (Social-Media-Quelle: dort steht der englische Rufname). HK: zweisilbig
  höchstens 1.281 (Chi Keung) gegen Andy 7.644; TW nur in Schriftzeichen (家豪 232 gegen Kevin 1.331); SG gar nicht. Nutzer-Entscheid:
  Mischung, englische überwiegen. Ohne Eingriff Anteil am Vornamen-Gewicht HKG 7 % · MAC 4 % · TPE 10 % · SGP 9 % → Faktor auf die
  Zählung (`CN_BOOST` HK 4 / MO 7 / TW 3) und SG-Kopf kuratiert mit 5/4 → **HKG 33 % · MAC 18 % · TPE 39 % · SGP 26 %**.
  TW-Schriftzeichen per Tabelle in Wade-Giles (Chia-hao), unbekannte Zeichen fallen weg; Umschriften englischer Namen (大衛, 凱文) gesperrt.
- ⚠ **Falle Auffangroute:** ein `routeFirst`-Eintrag `[/./, …]` hebelt die globale Vornamen-Guard (Paket J) komplett aus — die Guard
  nimmt alles Geroutete aus. Folge in SGP: bangladeschische Vornamen in der chinesischen Region („Abul Tan"). Auffangroute muss die
  `FIRST_CLASSES` selbst ausschließen (`SG_OTHER_FIRST`).
- ⚠ **Falle Längensperre:** das übliche `SHORT = /^.{1,2}$/` hätte die chinesischen Zweibuchstaben-Nachnamen gelöscht (Ng Rang 7 in HK,
  Ho, Li, Lo, Wu, Yu, Ma). Für HKG/MAC/TPE/SGP nur 1 Zeichen gesperrt, Form-Prüfung über `CN_SYL` (eine romanisierte Silbe).
- ⚠ **Falle Akzente:** `fixName` setzt spanische Akzente in JEDER Nation außerhalb `NO_ACCENT_NATIONS` (Simón, Iván, Óscar in HK/KZ).
  Zweitschaden: „Iván" verfehlte die russische Vornamen-Route in KAZ. Neue Nationen dort immer eintragen.
- **Wanderarbeiter statt Bevölkerung:** SG-Nachnamen Islam 13.322, Khan 12.107, Hossain 11.312 (Bangladesch), Aung/Kyaw (Myanmar);
  TW Putri 1.042, Sari 741, Wati 711, Putra 533 (Indonesien); MO Nguyen 3.120 (Vietnam) — alle gesperrt.
- **SGP drei Regionen** (Volkszählung 2020: Chinesen 74 %, Malaien 13,5 %, Inder 9 %) → 0,74/0,14/0,12. Malaien und Tamilen tragen
  den Vatersnamen als Nachnamen (Ismail, Kumar) — Listen statt Form-Regel; Chinesen-Region nimmt nur Einsilbiges.
- **KAZ:** 85 % kyrillisch, Pass-Umschrift (Nutzer-Entscheid; ж=zh, х=kh, й=i, anlautend е=ye: Yerlan). Frauenformen auf die Männerform
  gezählt (Akhmetova 6.360 + Akhmetov 4.440). Russische Region = im RU-Aggregat belegt minus muslimische Stämme; Koreaner (Kim 6.183
  + 3.952, Pak, Tsoi, Li) mit russischen Vornamen ebenfalls r1. ⚠ Messfalle Schlüssel: y→i macht kasachisch Kasymov gleich tatarisch
  Kasimov (im RU-Aggregat) → Stammsperre muss auf dem Schlüssel laufen, nicht auf der Anzeigeform. Gewichte 0,72/0,28 (Zensus 2021: 70,4 % Kasachen).
- **BAN:** „Md" 287.051 ist Präfix (Md Rasel) → abgeschnitten, Mohammad gedämpft (×0,15). Rufnamen (daknam) im Nachnamenfeld (Sumon
  11.479, Akash 9.406) — `givenRatio` greift nicht, weil im Vornamenfeld „Md Sumon" steht → Liste `BD_NICK_LAST`. Ahmed (Rang 2)
  wäre an der globalen `GIVEN_AS_SURNAME` gescheitert → kuratiert. Hindu-Region 0,1 (Das, Roy, Saha; Chowdhury/Sarker geteilt).
- ⚠ **Werkzeug-Falle (wie Welle 3):** Patch-Skripte als Node-Heredoc verlieren Backslashes in Regex-Mustern (`\s`, `\{`) — der Abgleich
  scheitert dann mit „0×". Für Muster-Edits Edit-Werkzeug oder sed nehmen.

### 03.10.2026 (4): Namens-Pool CHN aus Daten (blind, Positiv-Prüfung)
Vorher rein kuratiert 37 Vor-/52 Nachnamen, obwohl CN im Datensatz steht. Grund: `fore_agg.csv` hat nur die Top-600 je Land, bei CN
fast ausschließlich englische Rufnamen — echte Pinyin-Vornamen beginnen hinter Rang ~300. Neu tief aggregiert (`cn_fore_agg.csv` 6.000
männl., `cn_sur_agg.csv` 3.000; ersetzen im Build die CN-Zeilen aus fore_agg/sur_agg). Ergebnis Pool+Schwanz: **637 Vor-/171 Nachnamen**.
- ⚠ **API-Inhaltsfilter:** zwei Ausgaben mit Rohnamen bzw. einem Auszug der Umschrift-Tabelle wurden mit „content filtering policy"
  blockiert (Social-Media-Quelle enthält Spitz- und Schimpfnamen). Seitdem: Skripte geben **nur Zahlen** aus, Rohnamen nie ins Gespräch;
  Vorschau `namens-vorschau-chn.md` prüft der Nutzer selbst. Gilt sinngemäß für jede künftige Welle mit großen Rohdaten.
- **Positiv-Prüfung statt Sperrlisten** (`nations-cn.js`): Vorname = 1–2 Silben aus `NAME_SYL` (übliche Namenssilben, ohne Silben aus
  Schimpf-/Kosewörtern, keine Verdopplung); Nachname ∈ `CN_SURNAMES` (~250 geläufige); englisch ∈ `EN_GIVEN` (feste Liste). Das filtert
  Junk UND anstößige Einträge, ohne sie kennen zu müssen. Altbestand (kuratiert) besteht die Prüfung vollständig (0 Abweichler).
- Schriftzeichen → Pinyin: `cn-hanzi-pinyin.json`, einmalig erzeugt mit npm `pinyin-pro` (nur im Scratchpad installiert, Nachnamen mit
  `surname:'head'` für Mehrfachlesungen 曾/单/解); auf die Einträge gekürzt, die die Positiv-Prüfung bestehen (1.573 von 1.787 Vornamen).
- **Gewichtsanteile gemessen** (Nutzer-Entscheid: überwiegend Pinyin, ~10 % englisch): ohne Eingriff einsilbig 60 % — im Datensatz sind
  Einsilbige meist Bruchstücke zweisilbiger Namen oder Nachnamen im Vornamenfeld (Chen, Wang, Zhang). `surRatio:3` + Dämpfung.
  Faktor-Reihe EN/Einsilbig → Anteil: 0,10/0,25 → 21/13 % · 0,04/0,30 → 7/16 % · **0,05/0,28 → 10,1/15,2 %** (gewählt) · 0,055/0,27 → 12/15 %.
  Der Anteil reagiert nichtlinear (Gewichte normieren auf den häufigsten Namen) → nachmessen statt rechnen; `CN_EN_F`/`CN_ONE_F` als Env.
- `fixName`-Akzente: CHN fehlte in `NO_ACCENT_NATIONS` (Leon → León) — nachgetragen.

### 03.10.2026 (5): Namens-Pools TUN/ALG/LBA/IRQ/JOR/LBN/BRN/KUW (Welle 5, arabisch)
Vorher alle acht auf MAR (30 Vor-/251 Nachnamen, marokkanisch-französische Schreibung). Aggregate `w5_*.csv`, Konfiguration
`nations-w5.js`, Vorschau `namens-vorschau-w5.md`. Nutzer-Vorgabe: Gastarbeiter weglassen (zu arm für Motorsport).
- **Kein Geschlecht im Datensatz** für TN, DZ, LY, LB, BH (Vornamen nur „leer"; TN 5,8 Mio. Träger ohne Angabe gegen 5 mit „M").
  Abhilfe `gender-ref.js` → `w5_gender_ref.csv`: M/F je Name aus 16 Ländern MIT Angabe (arabisch + FR/BE/CA/CH für die französische
  Maghreb-Schreibung). Regel M ≥ 2·F; ungeklärt nur 1–3 % des Gewichts. Anteil weiblich vorher: TN 38 %, LB 41 %, DZ 24 %.
- **Arabische Schrift** stellt Irak 84 %, Libyen 79 %, Jordanien 63 % der Träger — ohne Vokalzeichen nicht umschreibbar, fällt weg.
  Der lateinische Rest trägt die Gewichte (Irak ~2,5 Mio.); Libyen bleibt dadurch klein (79 Nachnamen).
- **Golfstaaten = Gastarbeiter:** Bahrain/Kuwait nach Sperrlisten noch Alam, Rahman, Baloch, Patidar, Shaik, Raju im Kopf (Staatsbürger
  KW ~30 %, BH ~45 % der Einwohner). Lösung wie SAU: Vornamen kuratiert (`foreCap0`), Nachnamen aus den Daten NUR in der Form „Al-…"
  (Positiv-Regel; Gastarbeiter erfüllen sie fast nie). Ergebnis 32 Vor-/112 bzw. 134 Nachnamen, sauber. „Almutairi" → „Al-Mutairi".
- ⚠ **Falle Akzente vor Sperren:** `fixName` akzentuiert VOR den Sperren → „López" verfehlt eine Sperrliste mit „Lopez". Sperrlisten
  für spanische Gastarbeiter-Namen brauchen die Akzentform.
- **Facebook-Nachnamenfeld (Maghreb):** Lieblingsverein, Marke, Stadt, Kosename statt Familienname — in Algerien unter den Top 25 mehr
  als ein Drittel. Einzelsperren reichen nicht. Strukturregeln: (a) `givenElsewhere` — Nachname, der in der Referenz häufiger als
  Vorname belegt ist als hier als Nachname, fliegt (fängt Kose-/Rufnamen); (b) `MAGHREB_NICK` — Endungen -cha/-ouna, Silbenverdopplung,
  französische Artikel, ç/ñ. ALG auf Klasse `tiny`, weil der Schwanz ungeprüfbar ist. Libyen: Sahel-Durchreisende (Dembélé, Maïga) gesperrt.
- ⚠ **Negativergebnis `givenElsewhere` im Irak:** frisst echte Familiennamen (Osman, Jalal, Mahmood — im Irak sind Vatersnamen
  Familiennamen). Für IRQ zurückgenommen.
- **Regionen:** LBN muslimisch 0,66 / christlich 0,34 (Georges, Charbel + Khoury, Gemayel; Drusen → r0). IRQ arabisch 0,82 / kurdisch
  0,18; kurdische Schreibung (x = kh: Xoshnaw) und Herkunftsnamen (Hawleri = aus Erbil) → r1.
- ⚠ **Globale Guard:** Ali/Mustafa/Hasan/Ibrahim stehen auch in der TURKISH-Klasse → arabische Länder dort als nativ eintragen, sonst
  fallen sie weg. Salman/Yasir/Tahir (SOUTH_ASIAN-Klasse) über eine Route freigestellt.
- `KSA` aus der Rückfall-Liste entfernt: IOC-Code Saudi-Arabiens, das Spiel nutzt `SAU` (eigener Pool) → toter Eintrag.

### 03.10.2026 (6): Namens-Pools CRC/GUA/PAN/ECU/BOL/PUR/PHI (Welle 6)
Vorher MEX (CRC/GUA/PUR/PHI) bzw. COL (PAN/ECU/BOL). Aggregate `w6_*.csv`, Konfiguration `nations-w6.js`, Vorschau `namens-vorschau-w6.md`.
- **Datenlage gut:** alle sieben mit Geschlechtsangabe und 100 % lateinisch (Gegenbeispiel Welle 5). Köpfe nach Sperren ohne Fund;
  regionale Nachnamen kommen von selbst (BOL Mamani/Quispe/Choque/Condori vorn; CRC Araya/Quesada/Solano; PAN Abrego/Cedeño; PUR Rivera vorn).
- **PHI:** Vornamen überwiegend englisch (Mark, John, Michael) — entspricht der Realität, keine Korrektur. Nachnamen spanisch (Clavería-
  Katalog) + tagalisch. Filipino-Kosenamen/Kreativschreibungen (Jun, Jojo, Jhun, Mhark) gesperrt; John Paul/Mark Anthony sind echt und bleiben.
  Chinesisch-philippinische Familien (Tan, Lim, Sy) raus: ~1–2 %, bilden mit Rodel/Pedro keine stimmigen Paare.
- ⚠ **Falle Akzente (dritte Variante):** `NO_ACCENT_NATIONS` verhindert Akzente nur für die ES_ONLY-Liste — García/López/Pérez bekamen
  sie auch in PHI. Lösung per `finalize` (Akzent weg, ñ bleibt: Ibañez). Merke: wer akzentfreie spanische Namen braucht, muss nach fixName ansetzen.
- PUR klein (Klasse `tiny`): nur ~100.000 Träger im Datensatz.

### 04.10.2026: Namens-Pools MLT/LUX/ISL/ANG (Welle 7)
Vorher ITA, BEL, SWE bzw. POR. Aggregate `w7_*.csv`, Konfiguration `nations-w7.js`, Vorschau `namens-vorschau-w7.md`.
Alle vier mit Geschlechtsangabe, 100 % lateinisch, Köpfe nach Sperren sauber.
- **LUX: 25 % der Nachnamen portugiesisch** (Silva, Santos, Ferreira). Nutzer-Entscheid: kleine eigene Region r1 mit 10 % (unter dem
  Bevölkerungsanteil von ~15 %), Vor- UND Nachname portugiesisch. Kapverdische/brasilianische Formen (Lima, Morais, Cruz, Delgado) standen
  zunächst in r0 → auf die PT-Liste. LUX in `FR_NATIONS` (Éric, Frédéric) und `PT_NATIONS` (Gonçalves).
- **ISL:** Vatersnamen; Datensatz führt ASCII und isländische Schreibung nebeneinander (Gudmundsson/Guðmundsson). `key()` legt ð/þ/æ
  NICHT zusammen (zerfallen nicht per NFD) → eigener Schlüssel ð=d, þ=th, æ=ae, ö=o, Anzeige isländisch. Positiv-Regel: Nachname auf
  -son oder einer der wenigen Familiennamen — hält polnische/litauische Zuwanderer fern; Vornamen zusätzlich `foreignFirstIso: PL, LT`.
  Nur ~25.000 Träger → Klasse `tiny`.
- ⚠ **Eigene Falle:** eine gemeinsame Sperrliste mit Santos/Garcia/Ramos (für Filipinos in Malta) hätte Angolas und Luxemburgs
  portugiesische Namen gesperrt — Sperren je Nation prüfen, nicht pauschal teilen.
- **ANG:** portugiesische Namen sind einheimisch → `HISPANIC`-Klasse dort nativ (José, Pedro, Carlos wären sonst gefallen), `PT_NATIONS`.
  Westafrikanische Namen (Diallo, Traoré) gesperrt.

### 04.10.2026 (2): Historische Staaten und Rückfall-Nationen erben Ära-Kurven
- **DDR, GDR, RHO landeten still auf INT** (12 Vor-/12 Nachnamen): kein Pool, kein Rückfall-Eintrag → `pickPooledName` fiel auf INT.
  Der Generator erzeugt sie wirklich: `NATIONALITY_ONLY_CONSTRUCTORS` (data/hist.js) lässt EMW aus GER/GDR/DDR ziehen (2 von 3 Fahrern
  betroffen), LDS/Alfa Special aus RSA/ZIM/RHO (jeder Dritte). Neu im Build: DDR/GDR/FRG → GER, RHO → ZIM, URS → RUS, TCH → CZE,
  YUG → SRB, CEY → IND (Nutzer-Regel: historische Staaten erben vom passenden Pool, Ära mitnehmen).
- ⚠ **Mechanik-Lücke (alle Rückfall-Nationen):** `pickPooledName` nahm den Pool des Gebers, suchte Ära-Kurven und Doppelnamen-Rate aber
  unter dem EIGENEN Code → nur die gekürzte Notliste der Region 0 (bei GER/FRA/ITA auf 16–40 Namen getrimmt, Paket I §7.5). Betraf
  schon SMR → ITA, SEN/CIV → FRA. Fix: `nameNat` = tatsächlich genutzter Pool, für Kurven und Rate (v0.9.18.35).
- Messung in sim-core (400 Ziehungen): DDR 1955 → 78 verschiedene Vornamen (Hans, Werner, Heinz, Klaus), INT-Anteil 0 %;
  RHO 1965 → 77 (Brian, Neville, Ronald), SMR 1990 → 111, SEN 2015 → 149. Restbefund: GER-Schwanz liefert einzelne Zuwanderernamen
  auch für die DDR der 1950er (Osmani) — von der Nutzer-Regel gedeckt („lokal andere Nachnamen, sonst passt es").

### 04.10.2026 (3): Zuwanderer-Regionen am GEBURTSjahr, strikte Trennung, Gewichtskurven
Nutzer-Regeln: heutige Pools müssen für die 1950er sauber sein; die Ära hängt am Geburtsjahr (das Aktivitätsjahr folgt daraus,
inkl. älterer Debütanten der 50er via ERA_ROOKIE_AGE); Deutsch-Türken = Türkei-Pool, strikt getrennt; Mischung wie in der Realität.
- **minYear (Debütjahr) → minBirth (Geburtsjahr)**, zurückgerechnet mit Debütalter 22 aus den Begründungen in region-defs.js
  (GER r1 1963, GBR/FRA/RSA/ZIM 1973, SUI r3 1978, SWE r1 1993, CAN 1968). `pickNameRegion` prüft das Geburtsjahr.
- **GER r1 = TUR-Pool** (türkische Schreibung, 44 Vor-/340 Nachnamen + Schwanz). Vorher aus deutschen Daten (deutsch-tastaturiert).
- ⚠ **Lecks in einheimischen Hauptregionen** (Nachnamen haben keine globale Sperre wie Vornamen): türkische Namen in GER/AUT/SUI/NED/
  BEL/DEN/SWE/NOR/FIN r0 — **180 entfernt** (datengetrieben: alles, was im TUR-Pool steht; GER allein 32, DEN 48, AUT 55). Albanische
  (Osmani …) und rumänische (Popa) Nachnamen gesperrt. ⚠ Falsch-Treffer des TUR-Abgleichs: Kok/Bal/Top (NL), Isler (CH), Erdal (NO),
  Kaplan (aschkenasisch) — Ausnahmeliste `NATIVE_HOMOGRAPH`.
- **USA r2 asiatisch-amerikanisch** (neu): vorher 4,4 % des r0-Gewichts ohne Zeitsperre (Nguyen, Patel, Kim). Kuratierte Asiaten aus
  curated-base umgingen die Daten-Route → nachträglich verschoben. minBirth 1960.
- **Regionsgewicht als Kurve `wBy`** je Geburtsjahr. USA r1: hispanischer Geburtenanteil × 0,6 (Pew-Bevölkerungsanteil × 1,6 laut CDC
  1990/2000) → 0,013 (1940) … 0,12 (2000) … 0,15 (2010); USA r2: Pew-Bevölkerungsanteil asiatisch. Engine-Messung (4.000 Ziehungen):
  Latino-Nachnamen 1,5 % (geb. 1940) → 4,3 % (1960) → 10,7 % (2000); asiatisch 0 % vor 1960 → 4,3 % (2010). Vorher konstant 12 %.
- ⚠ **Negativergebnis Mischquote je Jahrgang** („Brad Benavides" vs. „José Benavides"): SSA-Babynamen (Spiegel hadley/data-baby-names,
  ssa.gov sperrt Abrufe mit 403) × Tzioumis-Hispanoanteil je Vorname scheitert — Tzioumis ist NICHT jahrgangsaufgelöst (heutige
  Erwachsene). Gegenprobe Σ geschätzte / tatsächliche hispanische Geburten: 2,08 (1930) … 1,0 (1950) … 0,43 (2005). Scheinergebnis
  „70 % Mischung bei Alten" ist ein Artefakt. Keine Quelle mit Zahlen je Jahrgang gefunden (Pew bestätigt nur die Richtung).
  → Mischfaktor bleibt fest (Anglo-Vornamen in USA r1 ×0,2). Nicht erneut mit Tzioumis versuchen.

### 04.10.2026 (4): Namens-Pools KGZ/UZB/TJK/ARM/BIH/MKD/MNE/VIE (Welle 8) — keine Nation mehr auf INT
Vorher alle acht auf INT (12 Vor-/12 Nachnamen). Keines im Kaggle-Datensatz → worldnames.xyz wie ROU (Rohdaten + Skript
`w8-quellen/`, Aufbereitung `nations-w8.js`, Vorschau `namens-vorschau-w8.md`). Fertige Pools ohne Daten-Merge im Build.
- ⚠ **Abruf-Fallen:** `www.worldnames.xyz` antwortet nicht (Timeout, HTTP 000), nur ohne www. Bosnien heißt dort `bosnia`.
  Zentralasiatische Nachnamen stehen zweiformig („Name / Zweitform") — das ROU-Skript erwartet die Zahl direkt nach dem Namen und
  fand 0 Zeilen → `worldnames-scrape2.js` sucht die Zahl bis 8 Tokens weiter.
- **Mengen:** Vornamen 109 (TJK) bis 300, Nachnamen 100, für KGZ/UZB/TJK nur 48–50. Spitzen: Nguyen 23,9 Mio., Ismailov 34.900.
- **KGZ/UZB/TJK-Nachnamen nur in WEIBLICHER Form** (Ismailova) — Zweitform ist die männliche. UZB-Liste mit verballhornter Umschrift
  (Alyeksandr, Syergyei, Akhmyedov) → ye-Artefakt nach Konsonant bereinigt. „Uulu"/„Kyzy" (Sohn/Tochter des) als Vorname gesperrt.
- **Russische Minderheiten** KGZ (6 %) und UZB (3 %) = RUS-Pool (Nutzer-Regel wie GER r1 = TUR); russische Vornamen aus r0 entfernt.
- **Regionen nach Zensus:** BIH bosniakisch 52 / serbisch 32 / kroatisch 16 % (Serbisch-kroatisch geteilte Familiennamen wie
  Kovačević in beiden); MKD mazedonisch 70 / albanisch-muslimisch 30 % (-ska/-ova auf männlich gefaltet); MNE 86 / 14 %.
  MNE r1 hatte nur 5 eigene Familiennamen → um die bosniakischen aus BIH ergänzt (Sandžak, halbes Gewicht).
- ⚠ **Eigene Falle:** albanische Nachnamen über „endet auf -i" erkannt traf auch mazedonisch -ski (Stojanovski landete albanisch).
- **VIE:** ASCII-Form wie in der Quelle (Nguyen). Zwischennamen (Van, Huu, Ba, Xuan) und Familiennamen aus der Vornamenliste,
  Rufnamen und Abgeschnittenes (Nguye, Inh) aus der Nachnamenliste. Westliche Reihenfolge (Tuan Nguyen).
- Frauennamen in den „male"-Listen (ARM: Alvard, Nune) über `w8_gender_ref.csv` (gender-ref.js jetzt parametrisiert) + Liste.
- Rest-Rückfälle: 25 Nationen auf geborgten Pools (UKR/BLR → RUS, PAK/SRI/NEP → IND u. a.), keine mehr auf INT.
- **Nachtrag Auffüllen (Nutzer-Entscheid):** kleine Regionen aus Nachbar-Pools ergänzt (`SUPPLEMENT` in nations-w8.js, ausgeführt im
  Build nach processNation): MKD-albanisch ← ALB, BIH-kroatisch ← CRO, BIH-serbisch ← SRB, KGZ ← KAZ, UZB/TJK ← KAZ nur arabisch-
  persische Stämme; BIH-bosniakisch aus der gepflegten Namensliste (kein Geber-Pool). ⚠ **Messfalle fester Faktor:** mit Geber-Gewicht
  × 0,5 fiel der Anteil der eigenen Landesnamen auf 27–33 % (MKD-albanisch: 16 eigene gegen 235 albanische — Hoxha statt Ramadani).
  Jetzt Zielanteil: eigene ≥ 65 % des Gewichts, Faktor = min(f, Ziel/Geber). Gemessen: 65–92 %.

### 04.10.2026 (5): 41 Namens-Pools ohne Weg in den Generator → Junior-Welt um 36 Nationen erweitert
- ⚠ **Befund:** Erzeugte Fahrer ziehen ihre Nation aus DECADE_NATION_POOLS / MOTORSPORT_NATION_BLEND (F1) bzw.
  INTAKE_NATION_SHARES (Junior-Welt) — alle drei kennen nur dieselben **59 Nationen** (Paket H filtert die Wikidata-Zählung
  auf diese Liste). Die Namens-Pools der Wellen 3–8 und CRO/SLO/LTU (41 Länder) wurden dadurch NIE gezogen. Lehre: vor einer
  Namenswelle prüfen, ob die Nation überhaupt erzeugt wird (`pickNation*` + Tabellen in index.html).
- **Nutzer-Entscheide:** Junior→F1-Brücke (Phase 5) weiter zurückgestellt — die F1 hat eigene Baustellen (Fahrertransfer).
  Die Junior-Welt (viele Serien) ist die Testplattform für die Masse an Fahrern. Die F1 bekommt dieselben Prozente je Nation
  und Ära; F1-Ergebnisse allein wären als Datenbasis zu dünn.
- **Datenbasis neu, ohne Rallye:** Wikidata-Abfrage wie Paket A v3, zusätzlich MINUS Rallye-Berufe/-Sportarten (Nutzer: Rallye
  skandinavien-, Motorrad südeuropa-, US-Motorsport USA-lastig; Motorrad war schon raus). 10.636 statt 12.207 Fahrer.
  Uganda, Sambia, Madagaskar, Namibia waren reine Rallye-Länder und fallen weg. US-Motorsport lässt sich über Wikidata NICHT
  trennen (NASCAR-Fahrer sind schlicht „racing automobile driver", P641 stock car nur 15×) → Bezugsgröße ohne USA.
- `data/nation-extra.js` (generiert von `nation-data/build-nation-extra.js`): 36 Nationen mit Namens-Pool/Rückfall, Anteil je
  Debüt-Dekade relativ zu den Stamm-Nationen ohne USA. `_mergeNationExtra` mischt sie in alle drei pickNation* ein; die
  Paket-H-Tabellen bleiben unverändert (große Nationen aus Wiki-Daten, Thailand-Glättung gegen den Albon-Effekt).
  ⚠ `pickNationByDecade` zog mit `Math.random()` gegen eine auf 1 normierte Tabelle — Zusatz-Nationen wären nie gezogen
  worden → auf echte Summe umgestellt.
- **Glättung über fünf Dekaden (1–2–3–2–1)** statt drei (¼–½–¼), Nutzer-Entscheid: ein prominenter Einzelfahrer soll kein
  Jahrzehnt aufblähen. Taiwan-Spitze 3,4 → 2,4 ‰, Lettland ohne Sprung (vorher 3,2 → 0,3 → 3,3 ‰).
- Messung sim-core (60.000 Züge je Funktion, Decade / Motorsport / Intake): Ergänzungsländer 1955 0,83 / 0,79 / 0,71 % ·
  1985 1,65 / 1,53 / 1,45 % · 2025 2,86 / 2,55 / 2,28 %. Stamm-Nationen untereinander unverändert (GBR/FRA 1955 1,90 gegen
  Soll 1,92). Aufstiegsfaktor PYRAMID_NATION_LADDER für neue Nationen neutral 1,0.
- Länder OHNE Namen bleiben draußen (sonst INT-Platzhalter): Iran 6, El Salvador 3, Oman 3, Jamaika 3, Barbados 2, Seychellen 2,
  Zypern 1, Ruanda 1 Fahrer (ohne Rallye) — Kandidaten für eine spätere Namenswelle.

### 04.10.2026 (6): Namens-Pools IRI/OMA/JAM/CYP/ESA/BAR/SEY/RWA (Welle 9) — Länder aus der Rundstreckenzählung
Länder, die in der Wikidata-Zählung ohne Rallye vorkommen, aber keine Namen hatten (Iran 6, Oman/Jamaika/El Salvador je 3,
Barbados/Seychellen je 2, Zypern/Ruanda je 1 Fahrer). Mit Namen nimmt build-nation-extra.js sie in die Auswahl auf (jetzt 44).
Konfiguration `nations-w9.js`, Aggregate `w9_*.csv`, worldnames `w9-quellen/`, Vorschau `namens-vorschau-w9.md`.
- ⚠ **IR-Aggregat mit tschechischem Block:** Petr/Jan/Pavel/Jiří unter den Vornamen, Novák/Nováková unter den Nachnamen —
  vermutlich ein Länderkürzel-Fehler im Rohdatensatz. `foreignFirstIso: CZ/SK` griff NICHT (der Block ist im IR-Aggregat größer
  als die CZ-Belege). Harte Sperre: alles, was im CZ-/SK-Aggregat vorkommt, plus tschechische Endungen. Danach rein persisch.
- **OMA** wie BRN/KUW: Kopf voller Gastarbeiter (Kumar, Islam, Singh, Rajesh) → Vornamen kuratiert, Nachnamen nur „Al-…"
  (Al-Balushi, Al-Harthy, Al-Busaidi). Golf-Bausteine aus nations-w5.js exportiert (`GULF`).
- **CYP:** griechisch-zypriotisch (Georgiou, Ioannou; Schreibung Nicos/Costas); Singh/Kaur und Briten gesperrt.
- **ESA:** Kaggle dünn (1.360 Träger) → Kaggle + worldnames-Nachnamen (höheres Gewicht gewinnt) + Auffüllen aus GUA (eigene ≥ 65 %).
- **BAR:** worldnames nur Nachnamen (Alleyne, Brathwaite, Forde) → Vornamen = Kopie des JAM-Pools (anglo-karibisch).
- **RWA:** Kinyarwanda-Namen sind persönlich; Uw-/Umu-/Ing- überwiegend weiblich → gesperrt. **SEY** klein (28/21).
- ⚠ **Randeffekt Glättung (2020er):** fehlende Zukunftsdekaden wurden durch Renormierung „hochgerechnet" — Barbados kam allein
  durch Zane Maloney auf 2,1 ‰ (wie Litauen). Jetzt zählt fehlende Zukunft als 0: Barbados 1,4 ‰, Summe der Ergänzungsländer
  2020er 2,4 % statt 3,7 %.

### 04.10.2026 (7): ERA_FIRST_EXCLUDE nach den Regionsumbauten geprüft
- Generator `paketJ-ethno-regionen/gen-era-curve-excludes.js` erzeugt heute exakt die Konstante im Spiel (GBR 45, GER 45,
  ITA 34, FRA 56, USA 32) — die neuen Wellen haben die Kurven-Nationen nicht berührt.
- ⚠ **Lücke durch GER r1 = TUR-Pool:** der Generator kannte nur Routen/Sperren aus region-routes.js; Vornamen einer KOPIERTEN
  Herkunfts-Region stehen dort nicht. Fund: „Kerem" (TUR-Pool) in der GER-Kurve, nicht ausgeschlossen → „Kerem Schneider"
  möglich. Neue Regel (c) `COPY_POOL_FIRST` (GER ← TUR-Pool samt Schwanz); GER jetzt 46. Bei jeder weiteren Pool-Kopie
  (KGZ/UZB r1 = RUS betrifft keine Kurven-Nation) dort eintragen.
- Gegenprobe sim-core (GER, geb. 2003, 40.000 Züge): kein türkischer Vorname mit deutschem Nachnamen. ⚠ Messfalle: der erste
  Test zählte 123 „Mischfälle" — er kannte nur den TUR-Pool, nicht den TUR-Schwanz (Özgen, Keçeci …); alle waren rein türkisch.
- Nebenfund TUR-Schwanz: vereinzelt Vornamen als Nachnamen (Zeynep, Yusuf) — kleiner Datenmangel, nicht behoben.

### 04.10.2026 (8): Namens-Pools für 15 Nationen mit bisher geborgtem Pool (Welle 10)
UKR, BLR (vorher RUS), KEN (RSA), SEN, CIV (FRA), PAK, SRI (IND), LAT (LTU), SVK (CZE), SMR (ITA), PAR (ARG), DOM (COL),
CUB (MEX), MOZ (POR), LIE (SUI) — alle werden erzeugt (Paket-H-Tabellen bzw. nation-extra). Keines im Kaggle-Datensatz →
worldnames.xyz (`w10-quellen/`), Aufbereitung `nations-w10.js`, Vorschau `namens-vorschau-w10.md`. Übrig: nur AND, NEP
(werden nicht erzeugt) und die historischen Codes.
- **Mengen kleiner als die geborgten Pools** (worldnames: ~100 Nachnamen; Kuba nur Nachnamen, Mosambik 48): Tausch Volumen
  gegen Echtheit. Paraguay-Vornamenliste unbrauchbar (seltene/weibliche) → Vornamen aus ARG; Kuba-Vornamen kuratiert (Y-Namen).
- **Gemischte Listen** (`most-common-names-in-<land>/` ohne /male/ für SRI/PAR/DOM/CUB/MOZ/LIE) → `w10_gender_ref.csv` + Listen.
- **UKR:** kyrillisch → amtliche Pass-Umschrift KMU 2010 (Oleksandr, Serhii, Dmytro; Melnyk) — vorher russische Formen.
- **Regionen:** KEN christlich 0,89 / muslimisch-Küste 0,11 (Frauennamen Wanjiku/Akinyi raus); CIV Süden/Akan 0,55 / Norden/Mande
  0,45; LAT lettisch 0,75 / russischstämmig in lettischer Form 0,25 (Aleksandrs Ivanovs); SRI singhalesisch 0,9 / Moors 0,1 (kuratiert
  ergänzt). ⚠ CIV zuerst falsch herum geroutet (nur Südliste → r0, Rest Norden: Serge/Didier im Norden) → Norden = muslimisch/Mande.
- **LAT:** Quelle ohne Diakritika und weiblich → gefaltet (Berzina → Bērziņš) und häufige Namen amtlich zurückgeführt.
- **Allgemeiner Fix in pickPooledName:** Vatersnamen-Länder führen dieselben Namen als Vor- und Nachname (PAK: Javed, Imran) —
  „Javed Javed" kam vor. Nachname wird neu gezogen, wenn er dem Vornamen gleicht. Gemessen: 0 in 120.000 Zügen (PAK/IRQ/JOR/KEN/UKR/CIV).

### 08.10.2026: Pace vor dem echten Debüt gedämpft (`PRE_DEBUT_PACE_STEP` = 3)
Anlass: Brabham Anfang der 50er, Prost Mitte der 70er ständig unter Vertrag. Ursache: Pool-Gruppe C lädt echte Fahrer bis
5 Jahre vor dem Debüt und gab ihnen die SEASON_DATA-Pace der **Debütsaison** — Prost stand 1975 mit 77/98 (Marktwert 83)
an der Spitze des Pools. Jetzt: Elo-Werte des echten Debütjahres als Ziel, −3 Pace je Jahr davor, Potenzial bleibt
(Kurve aus dem Karriere-Bogen rückwärts verlängert, real ~2,6/Jahr Zuwachs nach dem Debüt). Maßstab Jahre bis Debüt, nicht Alter.
Werkzeug `tests/vorzeitige-debuets.js`, 8 Saisons × 3 Läufe, vorher = Monolith v0.9.20.5:

| | vor Debüt je Saison | davon Stammfahrer | 4–5 Jahre zu früh |
|---|---|---|---|
| 1950 vorher | 16,2 | 1,83 | 2,58 |
| 1950 nachher | 14,3 | 1,67 | 1,79 |
| 1973 vorher | 5,5 | 2,96 | 1,46 |
| 1973 nachher | 4,7 | **2,00** | **0,59** |

Gegenlauf mit **4 Läufen** bestätigt die Richtung (vorher → nachher): 1950 17,1 → 14,2 je Saison, Stammfahrer 2,00 → **1,31**,
4–5 Jahre zu früh 2,41 → 1,78; 1973 6,2 → 5,3, Stammfahrer 3,25 → **2,13**, 4–5 Jahre 1,69 → **0,69**. Prost 20 → 15,
Piquet 19 → 8, Mansell 20 → 12 Fahrer-Saisons. Zwischen 3 und 4 Läufen schwanken die Stammfahrer um ~0,3–0,4 → Einzelwerte nicht überlesen.
- Wirkt deutlich in den 70ern (Stammfahrer −32 %, 4–5 Jahre zu früh −60 %; Piquet fällt aus der Liste), schwach in den 50ern:
  dort sind fast alle vorzeitigen Starts **Einzelrennen** (Indy-Melder Al Herman, Johnny Boyd, Bob Christie; Heim-Einzelmelder),
  die nicht über den Markt laufen. Brabham fällt aus den Top 10 (12 → ≤ 5).
- **Prost bleibt häufig** (15 → 11 Fahrer-Saisons): Potenzial 98 zählt in jeder Marktbewertung mit 30 % — gedämpft auf 62
  hat er 1975 noch Marktwert 73. Härter dämpfen hieße −4 oder Potenzial-Gewicht für Pool-Fahrer senken (nicht gemacht, Nutzer: −3 nach Gefühl).
- ⚠ **Messfalle Namensgleichheit:** „François Mazet" 10–13× in den 50ern war ein **Datenfehler in `data/seasons.js`**:
  Kurz-ID `FRANC1` trug 1950 und 1952 den Namen Mazet (geb. 1908, 🇮🇹, Maserati) — das ist **Franco Rol** (F1DB: 1950–52,
  Maserati/OSCA, geb. 05.06.1908). Behoben (08.10.2026): beide Einträge `FRANCR` / Franco Rol. Der echte Mazet fuhr nur 1971.
- ⚠ **Kurz-IDs sind KEIN Schlüssel:** `FRANCO` steht für sieben Fahrer (Comotti 1950 … Colapinto 2024). `getHistDebutYear(kurzId)`
  liefert deshalb für Cevert 1950. Debütjahr immer über den Slug aus `PACE_RATINGS` bestimmen.
- **Nachtrag Potenzial-Hebel:** vor dem Debüt fällt auch das Potenzial um 3/Jahr (`applyPreDebut`), der Abstand bleibt. Dazu
  behoben: wer vor dem Debüt verpflichtet wurde, hatte keine Elo-Werte und fiel in den **Inaktivitäts-Abbau (−2,5/Jahr), obwohl er
  fuhr** — jetzt dieselbe Reifekurve wie im Pool.
  Gemessen (4 Läufe): **1950 Stammfahrer 1,31 → 1,09** (Ausgang 2,00), 6+ Jahre 0,47 → 0,03; **1973 Stammfahrer 2,13 → 1,75**
  (Ausgang 3,25), Prost 15 → 11, Mansell 12 → 8, Piquet 8 → raus. Brabham, Graham Hill, Mazet nicht mehr in den Top 10.
  Gesamt also −45 % (50er) / −46 % (70er) vorzeitige Stammfahrer. ⚠ 1950 „4–5 Jahre zu früh" stieg 1,78 → 2,41: dort führen
  Indy-Melder (Crockett, Christie, Jerry Unser Jr.) — der Indy-Kandidatenpool zieht DB-Fahrer unabhängig vom Marktwert (gewollte
  Halb-Fiktion, s. CLAUDE.md). Nicht über die Pace-Dämpfung zu lösen.
- ⚠ „1 Jahr zu früh" (~6 je Saison in den 50ern, unverändert) enthält Fahrer, die SEASON_DATA ein Jahr vor ihrem ersten
  Elo-Jahr führt — kein Versagen der Dämpfung. Aussagekräftig sind 2–5 Jahre.

### 08.10.2026 (2): Reifejahr für Junioren (`assignJuniorMaturity`, Schritt A)
Feeder und generierter Nachwuchs bekommen ein Reifejahr = Jahrgang + `ERA_ROOKIE_AGE` ± 3 (glockenförmig); davor dieselbe
Kurve wie echte Fahrer vor dem Debüt (−3 Pace/Potenzial je Jahr). Werteverteilung unverändert (Feeder würfeln noch — Schritt B).
`node tests/gen-debut-age.js 4 2020 20` mit/ohne `--vorher` (Monolith v0.9.20.6):

| | vorher | nachher |
|---|---|---|
| zu jung (≥ 3 J. unter Ära-Debütalter) | 11,1 % | **7,0 %** |
| 2020er Debütalter Δ zu Ref 22,3 | −2,2 | **−0,7** |
| 2030er / 2035er Δ zu Ref 21,5 | +4,6 / +3,3 | +4,7 / +4,0 |
| Streuung Debütalter | 3,12 J. | 3,08 J. |
| Vergreisung (Wartende über Ära-Rentenalter) | 61 % | 59 % |

- Wirkt, wo es soll: die 2020er rücken ans reale Debütalter, zu junge Debüts −37 %. Vergreisung unverändert → Junioren warten nicht zu lange.
- ⚠ **Die 2030er sind schon VORHER +4,6 Jahre zu alt — nicht vom Reifejahr verursacht.** Feeder stellen 159 von 201 Junior-Debüts;
  die Liste endet mit Jahrgang 2008, in den 2030ern ist die Kohorte 25+ und wird wegen `realPreference` (echt vor generiert)
  weiter bevorzugt. Ursache ist die Kohorte, nicht die Kurve — nicht über das Reifejahr lösen.

### 08.10.2026 (3): Junior-Elo für die Feeder (Schritt B) — `tools/junior-elo.js`
Feeder würfelten Pace/Potenzial pro Spielstand. Jetzt: Elo aus echten Rennergebnissen F2 2017–26, F3 2019–26, FRECA 2019–26
(26 Wikipedia-Saisonartikel, `tools/fetch-junior-results.js` → `tools/quellen/junior-results.json`, 840 Fahrer-Saisons).
Mechanik 1:1 wie `tests/calculate-elo.js` (alle Finisher gegen alle, K 16, nach Erwartung; Ausfälle neutral — Wikipedia nennt
keine Ursache). Die F1-Elo bleibt unberührt. Ergebnis `data/feeder-elo.js` (136 von 144 Feedern; 8 ohne Daten würfeln weiter).

| Prüfung | Wert |
|---|---|
| **F1-Aufstieg: trennt die Elo, wen echte Teams holten?** (letzte Junior-Saison ≤ 2023, n 150) | **AUC 0,91** — oberstes Viertel 34 % in der F1, Rest 3 % |
| Rang Junior-Elo ↔ Rang späteres F1-Potenzial (21 Anker) | Spearman 0,21 (Pearson 0,44, von Piastri/Russell getragen) |
| Debüt-Pace direkt vorhersagbar? | r 0,12 — nein |

- **NEGATIVERGEBNIS Teamkorrektur:** relativ zum Team (wie `normalize-elo.js`) verschlechtert die Vorhersage: Gewicht 0 / ½ / 1 →
  r 0,44 / 0,16 / −0,18. F2/F3/FRECA sind Einheitsautos — Gewicht 0.
- **NEGATIVERGEBNIS direkte Regression auf die F1-Skala:** bei r 0,44 landen alle Feeder auf 68–83 — unter den generierten Rookies
  (75–94). Vesti wäre schwächer gewesen als ein erfundener Durchschnitts-Rookie. Deshalb: **Elo = Reihenfolge, Skala = bisherige
  Feeder-Spanne 74–92** (Rang linear), Debüt-Pace = 88,5 % des Potenzials (reale Kurve). Reife-Verschiebung: 1 Standardabweichung
  besser = 1 Jahr früher reif, ±2.
- Serienabstand aus Fahrern in Folgejahren in beiden Serien: F3 → F2 −62 Elo (n 62), FRECA → F3 weitere −131 (n 52).
- ⚠ Die 21 Anker sind ein schwacher Prüfstein: viele F1-Potenziale stammen aus 1–2 Jahren (Bortoleto 66, Sargeant 58, Zhou 60).
  Maßstab ist der F1-Aufstieg.
- ⚠ **Messfallen beim Abruf:** Wikipedia drosselt nach ~10 schnellen Abrufen mit Klartext statt JSON (Werkzeug wartet jetzt);
  F2 2018–21 schreiben `{|class=` ohne Leerzeichen; F3 2020 holt die Zellen aus `Template:F3R2020`; FRECA heißt „Drivers'
  standings"; Vorlagen mit CRLF gespeichert → Zeilen tolerant trennen. Namen: „Andrea Kimi Antonelli" ↔ F1 „Kimi Antonelli".
- **Spielmessung** (`gen-debut-age.js 4 2020 20`, vorher = v0.9.20.7 mit gewürfelten Feedern): Feeder-Debütanten aus dem oberen
  Elo-Drittel 29 % → **44 %**, aus dem unteren 36 % → **26 %**, Ø Elo-Potenzial 82,6 → 84,3 (alle 83,0); zu jung 6,0 → 2,8 %;
  Vergreisung 63 → 60 %. **Realität: 16 von 16 F1-Aufsteigern aus dem oberen Drittel** (`junior-elo.js`, Zeile „je Elo-Drittel").
- ⚠ **Der Rest liegt an der Marktregel, nicht an den Werten:** `realPreference` (echt vor generiert) lässt einen schwachen echten
  Feeder jeden generierten Rookie schlagen — über 20 Jahre kommt fast jeder der 136 Feeder dran. Dieselbe Regel erklärt die
  zu alten 2030er-Debüts (Abschnitt Reifejahr).
- **Schalter „echt vor generiert" (`simRules.realFirst`, v0.9.20.8):** Standard an = Verhalten wie bisher. Aus: der beste echte
  Kandidat tritt in `acquireSeatDriver` und im Saisonende-Sitzfüller gegen EINEN generierten Bewerber an, höherer Marktwert
  (70 % Pace + 30 % Potenzial) gewinnt; Chronik-Grund `outvalued-real`. ▶ Noch nicht gemessen:
  `node tests/gen-debut-age.js 4 2020 20 --wert` gegen dasselbe ohne `--wert`.

### 09.10.2026: Junior-Elo deckt alle 144 Feeder ab (Euroformula Open, GB3, Eurocup-3)
8 Feeder hatten keine Elo: in F2/F3/FRECA nur Ersatz mit 2–8 Rennen (unter `MIN_RENNEN` 8). Ihre Karrieren liefen in
Euroformula Open (Simonazzi, Mason, Simmons), GB3 (Heuzenroeder, Sagrera, Cresswell) und Eurocup-3 (Sagrera). Neu im Abruf:
EFO + GB3 2019–26, Eurocup-3 2023–26 → 46 Saisons, 1268 Fahrer-Saisons.
- Serienabstand über Wechsler ins Folgejahr nach F2/F3/FRECA: **EFO −151 (n 29), GB3 −218 (n 25), Eurocup-3 −216 (n 12)**
  (zum Vergleich FRECA −193). F2/F3/FRECA-Werte und Feeder-Rangfolge an der Spitze unverändert.
- Prüfgröße F1-Aufstieg steigt mit der größeren Stichprobe: **AUC 0,91 → 0,93** (n 187), alle 16 Aufsteiger im oberen Drittel.
- **Zwei ohne volle Saison irgendwo:** Escotto (Hauptjahre Indy NXT — keine Wechsler nach F3/F2, Abstand nicht messbar) und
  Carl Bennett (Langstrecke, 3 Eurocup-3-Rennen). Rückfall NUR für sie: beste Teilsaison, Zuverlässigkeit n/(n+10) zieht zur
  Serienmitte → Potenzial 76 bzw. 74. Fließt nicht in die Prüfgrößen.
- ⚠ **Carl Bennett ≠ John Bennett:** Nachnamen-Suche warf den Thai-Briten (Jg. 2004) mit dem F2-Briten John Bennett zusammen.
- ⚠ **Messfallen beim Parser:** GB3 färbt Zellen mit `bgcolor=` statt `style=` (Attribut jetzt allgemein: alles mit „=" vor dem
  ersten „|"); EFO/GB3 stellen eine Punkte-Tabelle vor die Wertung → Tabelle mit „Driver" VOR ihrem eigenen `|}` wählen (ein
  festes Zeichenfenster griff in die Folgetabelle, der Kopf bis `|-` ist bei F2 2017–21 nur eine Zeile). Nach jeder Parser-
  Änderung Gegenprobe: Pourchaire F2 2023 = 5 1 Ret 13 18, Rennzahl je F2/F3/FRECA-Saison unverändert.
- **Schalter „echt vor generiert" gemessen** (`gen-debut-age.js 4 2020 20` mit/ohne `--wert`, Stand alle 144 Feeder):
  generierte Rookie-Debüts 37 → 51, erfahrene 1 → 5, Feeder 170 → 155 — aber die **Auswahl unter den Feedern bleibt gleich**
  (oberes Drittel 46 → 47 %, unteres 25 → 26 %). **NEGATIVERGEBNIS:** der Schalter ersetzt Feeder durch Generierte, nicht gezielt
  die schwachen. Grund: er greift nur am besten echten Kandidaten (`freeReal[0]`, schon nach Wert sortiert). Die schwachen
  Feeder kommen über Pfade, die gar nicht nach Wert wählen — der Saisonende-Sitzfüller nimmt den ERSTEN passenden Pool-Eintrag
  (`reservePool.find`), nicht den besten. ▶ Hebel dort, nicht am Schalter.
- ⚠ Rauschen: „zu jung" lag bei Schritt B (136 Feeder) bei 2,8 %, jetzt in beiden Läufen 5,8 % — bei n ≈ 200 sind das 6 gegen
  12 Fahrer. Einzelwerte dieser Kennzahl unter ~3 Pp nicht deuten.

### 09.10.2026 (2): Saisonende-Sitzfüller wählt nach Marktwert — kaum Wirkung
Schritt 2 des Sitzfüllers (`processSeasonEndEvents`, Reserve-Pool) nahm den ersten passenden Eintrag (`reservePool.find`, also
Einfüge-Reihenfolge), jetzt den besten nach Marktwert (70 % Pace + 30 % Potenzial, wie `acquireSeatDriver`).
`node tests/gen-debut-age.js 4 2010 30` gegen `--vorher` (Monolith v0.9.20.9):

| | vorher | nachher |
|---|---|---|
| Feeder-Debütanten aus oberem / unterem Elo-Drittel | 50 % / 23 % | 53 % / 18 % |
| Ø Elo-Potenzial der Feeder-Debütanten (alle 83,0) | 85,1 | 85,5 |
| zu jung (≥ 3 J. unter Ära-Debütalter) | 13,5 % | 16,9 % |
| Vergreisung | 57 % | 58 % |

- **NEGATIVERGEBNIS zur Vermutung vom 09.10.2026 (1):** der Sitzfüller war NICHT der Haupthebel. Oberes Drittel +3 Pp bei n ≈ 180
  (Standardfehler ~3,7 Pp) — im Rauschen; unteres Drittel −5 Pp knapp darüber. Beide Besetzungswege wählen jetzt nach Wert,
  trotzdem 53 % statt real 100 %.
- ~~Vermutete Ursache: die Reife-Dämpfung überdeckt die Elo-Spanne.~~ **WIDERLEGT, s. (3).** Oberes gegen unteres Drittel trennen ~7
  Marktwert-Punkte; das Reifejahr streut ±3 Jahre × 3 Pace = bis ±9 Punkte. Ein reifer schwacher Feeder schlägt einen starken,
  der noch 2 Jahre vor seinem Reifejahr steht. Die Elo verschiebt das Reifejahr nur um ±2.
- **Alte Ära unberührt:** `markt-abgang.js` 1975+8×4, vorher gegen zwei Läufe nachher — „weg" schwaches Drittel 27,0 gegen
  24,5 / 29,5 %, Wechselquote 38,6 gegen 37,0 / 39,5 %, Zugang „kein Start" schwach 22,6 gegen 12,0 / 16,5 %. Abgänge und
  Wechsel unverändert (vorher liegt zwischen den Nachher-Läufen). Einzige mögliche Wirkung: schwache Teams holen etwas seltener
  Neulinge ohne Vorjahresstart (−6 bis −10 Pp, knapp über Rauschen) — plausibel, der Wert bevorzugt Ex-F1-Fahrer; zwei Läufe OHNE Änderung trennen 3–5 Pp, kleine Altersbänder bis 11 Pp.
- ⚠ Gegenlauf aus dem Nutzer-Terminal: `!` startet bash, nicht PowerShell → `SIMCORE_FROM_INDEX=0 node …`, nicht `$env:…`.

### 09.10.2026 (3): Ursache gefunden — die Tier-Glockenkurve in `processTeamChanges`
**NEGATIVERGEBNIS Reife-Dämpfung:** Gegenversuch `gen-debut-age.js 6 2010 30` per `SIMCORE_PATCH` (neu in sim-core):
oberes / unteres Elo-Drittel der Feeder-Debütanten — Stand 49 / 24 %, Reifejahr ohne Streuung 50 / 23 %, ganz ohne Dämpfung
(`PRE_DEBUT_PACE_STEP = 0`) **43 / 31 %**. Die Dämpfung hilft sogar ein wenig; nicht an ihr drehen.

**Verfolgung jeder Feeder-Verpflichtung** (`node tests/feeder-auswahl.js 3 2010 30`, Pool-Schnappschuss davor):

| | während der Saison | Saisonwechsel |
|---|---|---|
| n | 27 | 139 |
| oberes / unteres Elo-Drittel | **93 / 7 %** | 41 / 29 % |
| Rang des Gewählten nach Spielwert unter ~70 Pool-Feedern | Ø 1,1 | **Ø 28** |
| Weg | `acquireSeatDriver` | **`pool-debut` 128**, Rest ohne Eintrag 11 |

- Mitten in der Saison wählt `acquireSeatDriver` fast perfekt (nach Marktwert sortiert). Die schwachen Feeder kommen alle beim
  Saisonwechsel über `processTeamChanges` → Kandidaten-Scoring → **gewichtete Zufallsauswahl**.
- Dort gilt für Mittelfeld/Hinterbänkler eine **Glockenkurve um das Tier-Ziel** (Mitte 78, hinten 68): `100 − 3·|Wert − Ziel|`
  („Senna geht nicht zu einem Hinterbänkler"). Ein Feeder mit Elo-Potenzial 74 hat Marktwert ≈ 68 = **Idealtreffer für hinten**;
  einer mit 92 hat ≈ 85 → Score 50. Top-Teams nehmen nie aus dem Pool. Wahl aus dem unteren Drittel: Wert Ø 69,0, obwohl im Pool
  im Schnitt 25 Obere standen (bester Ø 83,0). Die Kurve sortiert schwache Junioren also gezielt zu den schwachen Teams.
- Real holten gerade Hinterbänkler die besten Junioren (Bortoleto/Sauber, Hadjar/RB, Colapinto/Williams).
- Sitzfüller-Umstellung (2) traf nur den Restweg — erklärt die kleine Wirkung.
- **Gegenversuche zur Behebung** (`SIMCORE_PATCH`, `gen-debut-age.js 6 2010 30`, Stand 49 / 24 %):
  - Glockenkurve für Pool-Neulinge einseitig (Überqualifikation kostet nichts): **55 / 18 %** — kaum. Die Kurve ist nicht
    der Haupthebel, sondern die **Lotterie**: ~70 Pool-Feeder losen mit, viele schwache mit vollem Los, die Masse gewinnt.
    `POOL_LOSE` (Pool wiegt höchstens 4 Lose) greift ab 1990 gar nicht, weil `ERA_ERFAHRUNG_VORRANG` dort 0 ist.
  - **Nur die 4 Wertbesten des Pools ins Los** (`.sort(Marktwert).slice(0, POOL_LOSE)` vor `_cands.push`): **83 / 7 %**,
    Ø Elo-Potenzial der Feeder-Debütanten 84,8 → 88,2. Markt unverändert im Rauschen: `markt-abgang.js` 1975 „weg" schwach
    30,5 % (vorher 24,5–29,5), Zugang „kein Start" schwach 13,2 % (12,0–22,6); 2005+8×4 mit/ohne: Wechselquote 32,3 / 29,9 %,
    „kein Start" schwach 36,4 / 35,5 %, „weg" schwach 36,4 / 35,9 %.
  - ⚠ Nebenwirkung: Junior-Debüts gesamt 362 → 297 (Feeder 292 → 241, generierte Rookies 70 → 55) über 6 × 30 Saisons — die
    Sitze gehen an Fahrer mit F1-Erfahrung. Vor einem Einbau gegen `markt-real.js --zugang` (Anteil „kein Start") prüfen.

### 10.10.2026: Pool-Los auf die 4 Wertbesten begrenzt (`processTeamChanges`, eingebaut)
Variante „nur die `POOL_LOSE` Wertbesten losen mit" aus (3) eingebaut (`_poolWert` = 70 % Pace + 30 % Potenzial).
- Junioren `gen-debut-age.js 6 2010 30`: Feeder-Debütanten oberes / unteres Elo-Drittel **49 / 24 % → 84 / 4 %**, Ø Elo-Potenzial
  84,8 → 88,4; Junior-Debüts 362 → 287; zu jung 17,7 → 14,7 %; Vergreisung 59 → 58 %.
- **Markt 2015+8×4** (`markt-abgang.js 2015 8 4`, vorher = Monolith v0.9.20.10) gegen real (`markt-real.js`, 2010er / 2020er):

| | vorher | nachher | real 2010er / 2020er |
|---|---|---|---|
| Wechselquote | 31,3 % | **24,5 %** | 22,5 / 16,9 % |
| bleibt, starkes Drittel | 68,0 % | **76,0 %** | 84,7 / 83,3 % |
| bleibt, mittleres Drittel | 51,6 % | 62,9 % | 54,1 / 70,0 % |
| „weg", schwaches Drittel | 31,0 % | 26,0 % | 36,1 / 37,9 % ← entfernt sich |
| Zugang „kein Start", schwach | 35,5 % | 23,5 % | 32,9 / 20,7 % |

  Fast alles rückt an die Realität; nur „weg" bei den Schwachen sinkt weiter unter real. Grund vermutlich: weniger Neulinge
  verdrängen Stammfahrer schwacher Teams. 1975 und 2005 unverändert (Patch-Messung in (3)).
- **Schalter „echt vor generiert" nach dem Fix** (`gen-debut-age.js 6 2010 30` mit/ohne `--wert`): generierte Rookie-Debüts
  52 → 67, erfahrene generierte 1 → 30, Feeder 234 → 224; Feeder-Auswahl unverändert (oberes Drittel 84 / 83 %). Der Schalter
  wirkt nur in `acquireSeatDriver` und im Saisonende-Sitzfüller. In `processTeamChanges` (Hauptweg) losen Feeder und generierte
  Pool-Junioren ohnehin gemeinsam nach Wert (Top 4) — dort gibt es kein „echt vor generiert", das man abschalten könnte.

### 10.10.2026 (2): Nutzer-Spielstand 1950–2017 (v0.9.20.11) — Frühstarter und Junioren
Stammfahrer (≥ halbe Saison) VOR ihrem realen Debütjahr, je Saison (Anteil an allen Stammfahrern) · Jahre zu früh 1/2/3/4/5+:
1950er 1,4 (11,6 %) 0,8/0,4/0,1/0,1/0 · 1960er 1,2 (8,2 %) · **1970er 3,0 (13,2 %) 1,0/1,0/0,8/0,2/0** · 1980er 1,8 (6,8 %) ·
1990er 2,4 (10,0 %) · 2000er 1,1 (5,3 %) · 2010er 1,1 (5,1 %). Rund die Hälfte ist nur 1 Jahr zu früh.
- Nutzer-Fälle: Prost 1979 als Ersatz ab Runde 9 (Pace 74, 1 Jahr zu früh), Titel 1986 statt 1985. Brabham 1954 ohne Start
  bei Gordini, Debüt 1955 wie real. **Hill 1988 (4 Jahre zu früh, Pace 62 / Potenzial 86 gedämpft) bei Dallara** — Hinterbänkler-
  Ziel der Glockenkurve ist 68, die Dämpfung macht ihn dort zum guten Treffer; Potenzial 98 hält seinen Marktwert hoch.
- **BUG Mindestalter:** Feeder fahren mit 18 (Hughes 2012, Ghiotto 2013, Daruvala 2016 — Reifejahr erst 2015/2016/2020).
  `poolMinAgeOk` (19) prüft nur `acquireSeatDriver` und `_findRealSeatCandidate`. `processTeamChanges` (Pool-Kandidaten),
  Saisonende-Sitzfüller und `_besserAmMarkt` prüfen nur `poolAgeGateOk` = Höchstalter.
- Auswertung: Spielstand-NDJSON, Zeile `_t:"season"` → `d.driverStandings[id].races` + `d.drivers[].histId`, Debüt = erstes Jahr
  in `PACE_RATINGS`. ⚠ Erst-Verpflichtungen haben oft KEINEN `transfers`-Eintrag (23 von 44) — Herkunft nur über
  `retirements[].replacementId` (Ersatz mitten in der Saison) oder `teamSpans` eindeutig.
- **Fix Mindestalter (10.10.2026):** `poolMinAgeOk` an den drei Stellen ergänzt, beim Saisonwechsel auf das Fahrjahr
  (`currentYear + 1`). `gen-debut-age.js 3 2010 30` (neue Zeile „Unter 19"): **12 → 1** Debüts unter 19 (Rest: Varrone 2018,
  Weg offen, 1 in 90 Saisons). Feeder-Auswahl unverändert (oberes Drittel 82–84 %), Markt 2015+8×4 im Rauschen (Wechselquote
  26,1 gegen 24,5 %). ⚠ **Widerlegt:** der Mindestalter-Fehler erklärt den Anteil „zu jung" NICHT — 14,7 → 15,5 %. „Zu jung"
  heißt ≥ 3 Jahre unter `ERA_ROOKIE_AGE` (2010er: ≤ 20), das sind überwiegend 19- und 20-Jährige.

### 10.10.2026 (3): Zwei Zweige ab 2018 (v0.9.20.11 bis 2032, v0.9.20.12 bis 2033) — Feeder verdrängen die echten Fahrer
**Nutzer-Spielstände:** reale Stammfahrer des Jahres (Eintrag in `PACE_RATINGS`) 2018–2025 im Cockpit: **45 % (v.11) / 39 % (v.12)**,
2025 nur 7 bzw. 3 von 21. Feeder stellen 2025 13 bzw. 17 von 20 Stammfahrern. Generierte: 0 (realPreference 100).
⚠ Zuordnung über den NAMEN — Feeder und manche Pool-Fahrer haben keine `histId`; über `histId` fehlten scheinbar auch Norris u. a.

**Neues Werkzeug `tests/echt-anteil.js 2018 8 3`** (Simulation statt Spielstand): v.12 **52 %**, 2018 100 % → 2024 29 %, 2025 32 %.
Am häufigsten ohne Cockpit: Russell (in allen 21 möglichen Saisons!), Albon, Tsunoda, Stroll, Hülkenberg, Bottas, Latifi, Zhou.

Ursachen, gemessen:
1. **Feeder-Skala liegt über der echten Rookie-Skala.** Marktwert (70/30) im Debütjahr: 26 echte Rookies 2017–2025 Median **67**
   (Piastri 82,7 … Sargeant 58); Feeder Median **76**, oberes Zehntel 83. Bortoleto als Feeder 84,3, real im Debütjahr 62,5.
   Die Skala 74–92 wurde am Würfelbereich der Feeder bzw. an generierten Rookies ausgerichtet, nicht an `PACE_RATINGS`.
   Gegenversuch Feeder −9 (`SIMCORE_PATCH` in `makeFeederDriver`): 52 → **57 %**, 2024/25 35/40 %.
2. **Echte Rookies mit niedriger Debüt-Pace fallen durch die Pace-Untergrenzen.** `processTeamChanges` nimmt Pool-Fahrer erst ab
   Pace 60, das Sicherheitsnetz ab 55. Russell 2019 58 (Williams), Tsunoda 58, Stroll 58, Zhou 59, Latifi 60, Schumacher 58,
   Sargeant 58 — genau die Namen der Fehlliste. PACE_RATINGS-Werte enthalten das schwache Auto.
3. Etablierte Fahrer verschwinden früh (Spielstand v.12: Hamilton und Vettel 2019 entlassen) — Marktthema, nicht untersucht.
- **NEGATIVERGEBNIS Top-4 im Sicherheitsnetz** (`startNewSeason`, gleiches Los wie Phase 3): Echt-Anteil 50 % — unverändert.
  Mit Feeder −9 zusammen 59 %.
- **Sicherheitsnetz = vierter Weg ohne Mindestalter:** alle 7 Unter-19-Debüts (`feeder-auswahl.js 6 2012 18`) kamen dort
  (Gruppe J, `isReserve` bleibt true). Mindestalter dort ergänzt.

### 10.10.2026 (4): Gegenversuch A + B gegen die Verdrängung (Testpatch, noch nicht eingebaut)
- **A** Feeder-Skala per Quantil: Rang des Feeders (Marktwert aus `FEEDER_ELO`) unter allen 144 → derselbe Rang in der Verteilung der
  echten Debüt-Werte aus `PACE_RATINGS` (Debüt 2010–2025, n 58: Pace Median 64, Spanne 58–77; Potenzial Median 72, Spanne 58–98).
  Vorher Elo-Pace Median 73, Potenzial 83.
- **B** echter Fahrer mit `PACE_RATINGS`-Eintrag für das Fahrjahr: keine Pace-Untergrenze (60 in Phase 3, 55 im Sicherheitsnetz),
  lost in Phase 3 zusätzlich zu den Top-4 mit.

`echt-anteil.js 2018 8 4`, reale Stammfahrer 2018–2025 im Cockpit:

| Variante | gesamt | 2023 | 2025 | Russell ohne Cockpit (von 28) |
|---|---|---|---|---|
| ohne (Stand index.html, inkl. Mindestalter im Netz) | 51 % | 36 % | 29 % | 28 |
| A | 54 % | 44 % | 29 % | 28 |
| B | 55 % | 48 % | 35 % | 11 |
| **A + B** | **63 %** | 57 % | 54 % | 8 |

`2018 16 3`: ohne 48 % / A+B 63 %; ab 2026 stellen Feeder in beiden Fällen 13–20 von ~20 Stammfahrern (es bleibt keiner sonst übrig).
- A allein hilft kaum, weil die echten Rookies dann immer noch an den Untergrenzen scheitern; B allein nicht, weil die Feeder sie im
  Los übertrumpfen. Erst beides zusammen trägt.
- **Der Rest ist kein Feeder-Problem:** schon 2019 fehlen 5,9 von 6 realen Neuzugängen (Kubica, Albon, Norris, Russell, Kvyat,
  Giovinazzi; `2018 2 8`) — ihre Plätze sind von 2018er-Fahrern belegt, die real gingen. Danach fehlen vor allem Etablierte
  (Stroll, Hülkenberg, Magnussen, Gasly, Hamilton) — Markt, nicht Junioren.
- Nebenwirkungen A + B: Feeder-Auswahl (`feeder-auswahl.js 3 2010 30`) oberes/unteres Elo-Drittel 78/2 % (vorher 84/4 %, im Rauschen).
  Markt `markt-abgang.js 2015 8 4` ohne → A+B: Wechselquote 26,1 → 29,2 % (real 22,5/16,9 — schlechter), „weg" schwach 26,5 → 30,8 %
  (real 36–38, besser), Zugang „kein Start" mittel/schwach 12,5/23 → 13,1/32 % (real 2010er 18,9/32,9 — besser).

### 10.10.2026 (5): A + B eingebaut — Feeder-Skala nach Gruppen statt pauschal
Nutzer-Einwand zu A: die Junior-Elo vergleicht Junioren nur untereinander, und wer real nicht aufstieg, hatte einen Grund —
aber junge Feeder können ab 2026 noch aufsteigen. Deshalb in `tools/junior-elo.js` drei Gruppen statt einer Quantil-Abbildung:
- **F1** (5: Bortoleto, Doohan, Colapinto, Bearman, Hadjar): echte Debütwerte aus `PACE_RATINGS` (Bortoleto 84,3 → 62,5 Marktwert).
- **oben** (36): Leiter offen (letzte Junior-Saison ≥ 2025) UND Wert im obersten Viertel aller Junioren (Schwelle 1561 — dort
  kamen real 34 % in die F1, darunter 0 %): Rang → echte Rookie-Verteilung 2010–2025 (Pace 58–77, Potenzial bis 98).
- **unten** (103): alle anderen, auch Vesti, Pourchaire, Daruvala, Ghiotto (Leiter bis 2024 ohne F1 verlassen): Pace 50–57, Pot. 54–62.
- `FEEDER_ELO[3]` = Elo-Perzentil für die Messwerkzeuge. Rückfall ohne Daten in `makeFeederDriver`: Band unten statt 74–92.
- B: `_echtImFahrjahr` — keine Pace-Untergrenze (60/55) und immer im Los für echte Fahrer mit Eintrag im Fahrjahr.

| Messung | vorher (Stand nach .12 + Netz-Mindestalter) | nachher | real |
|---|---|---|---|
| `echt-anteil.js 2018 8 4` gesamt / 2025 | 51 % / 29 % | **70 % / 58 %** | – |
| `echt-anteil.js 2018 16 3` gesamt | 48 % | 70 % | – |
| Feeder-Stamm 2025 / 2030 / 2033 | 15,7 / 17,7 / 19,3 | 6,3 / 15,3 / 18,7 | – |
| Feeder-Debütanten oberes / unteres Elo-Drittel (`feeder-auswahl 3 2010 30`, Wechsel) | 84 / 4 % | 96 / 0 % | reale Aufsteiger je Junioren-Drittel 100 / 0 % |
| Unter 19 (`gen-debut-age 3 2010 30`) | 1 | 0 | – |
| Wechselquote (`markt-abgang 2015 8 4`) | 26,1 % | 30,1 % (mittel 39 %) | 22,5 / 16,9 % |
| „weg“ schwach | 26,5 % | 33,5 % | 36–38 % |
| Zugang „kein Start“ mittel / schwach | 12,5 / 23 % | 19,7 / 34 % | 2010er 18,9 / 32,9 % |

- Rest der Fehlliste sind Etablierte (Tsunoda, Hülkenberg, Alonso, Stroll, Ricciardo, Hamilton) — Markt, nicht Junioren.
- Beobachtung: Wechselquote der Mittelfeld-Teams steigt (26 → 39 %), nicht untersucht.

### 10.10.2026 (6): Datenende 2025 wirkte wie ein Karriereende (Spielstand 1950–2041, v0.9.20.14; eingebaut)
Nutzer-Spielstand, 2018–2025: echte Stammfahrer 118 von 173 (68 %), also so wie in (5) gemessen. Danach bricht das Feld
in einem Jahr weg: 14 echte Stammfahrer 2026, 7 im Jahr 2027, 3 im Jahr 2029, keiner ab 2037. Der Grund steht in der
Rücktrittsliste: „Historisches Karriereende (Elo bis 2025)“ für Verstappen 29, Norris 27, Piastri 25, Antonelli 20, Lawson,
Tsunoda und Ocon (alle 2026), Russell 2027 und Bearman 2029. Die Kurve in `processSeasonEndEvents` (Abschnitt 0) liest das
letzte PACE_RATINGS-Jahr als reales Karriereende. Beim Datenende 2025 trifft das jeden aktiven Fahrer, mit 35 % im Jahr
2025, 62 % im Jahr 2026 und 83 % im Jahr 2027.
**Fix:** `_echteDatenBis()` gibt das höchste PACE_RATINGS-Jahr zurück. Reicht die Karriere (max. aus F1DB-lastYear und Elo)
bis dorthin, gilt sie als offen und wird nur von der Alterskurve beendet.
Messung `echt-anteil.js 2022 8 3`, Spalte „echt (histId)“ (Stammfahrer mit histId), vorher → nachher:
2025 15,3 → 16,7 · 2026 12,7 → 14,7 · 2027 9,3 → 12,0 · 2028 7,0 → 10,3 · 2029 5,7 → 8,3.
Verbleib ab 2025 nach 1 / 2 / 3 / 4 Jahren: vorher 83 / 61 / 46 / 37 %, nachher 88 / 72 / 62 / 50 %. **Real** (F1DB,
Startfelder 2005–2021, Anteil der Fahrer, die X Jahre später noch einen Eintrag haben): 76 / 63 / 55 / 50 %.
⚠ Der reale Vergleich zählt alle Fahrer mit Eintrag, das Spiel nur Stammfahrer. Für die Größenordnung reicht das.
Beobachtung ohne Analyse: Im Spielstand steigt das Medianalter der Stammfahrer 2027–2036 von 24 auf 29 (Feeder-Kohorte
altert als Block), generierte Stammfahrer gibt es erst ab 2035.

### 10.10.2026 (7): Moderne Alterskurve setzt zu früh ein (+4 ab 2015 eingebaut)
Nutzer: Das Rücktrittsalter der Moderne ist zu niedrig, real gibt es kaum noch Karriereenden. Im Spielstand 1950–2030 trat
Russell 2029 mit 31 per Alters-Rücktritt zurück („Ø 28“), Gasly mit 31.
**Real** (SEASON_DATA-Stammfahrer, Abgang = im Folgejahr nicht mehr im Feld; scratchpad `alter-real.js`, verloren; dieselbe Größe je Team-Drittel liefert `tests/markt-real.js --alter`): 2018–2024 nur
1–7 Abgänge pro Jahr (2019 und 2023 je einer). „Weg“ nach Altersband, 2013–2024: ≤27 19 % · 28–31 20 % · 32–35 24 % ·
36+ 25 %, also fast flach. 2000–2012: 25 / 27 / 19 / 48 %. Medianalter im Feld 2015–2025: 26–28.
**Messfalle:** `ERA_RETIREMENT_AGE` 2015/2020/2025 = 26,6 / 27,3 / 28,0 ist rechtszensiert. Es enthält nur Karrieren, die
schon zu Ende sind. Lange Karrieren (Alonso, Hamilton, Hülkenberg) fehlen, kurze Hinterbänkler-Karrieren bleiben drin.
Alters-Rücktritt **und** `_noRenew` (bis 30 %) setzen genau an diesem Wert an.
`markt-abgang.js 2018 8 4`, „weg“ über alle Drittel (≤27 / 28–31 / 32–35 / 36+ · gesamt):
- Stand: 14 / 26 / 33 / 28 · 20 %
- Kurve und `_noRenew` +4 Jahre: 14 / 20 / 28 / 26 · 18 %; Alters-Rücktritte 0–0,5 %
- dasselbe +6 Jahre: 15 / 22 / 21 / 23 · 18 %
- real 2013–2024: 19 / 20 / 24 / 25 · ~19 %
**Gegenprobe Zukunft** (`markt-abgang.js 2026 10 3`, hier gibt es kein historisches Karriereende), „weg“ gesamt:
Stand 13,3 %, +4 11,4 %, +6 10,1 %. Median-Alter der Verschwundenen 31 → 33 → 33. Die Zukunft hat schon heute zu
wenig Abgänge: ≤27 nur 4–5 % (real 19). Dort fehlen die jungen, unfreiwilligen Abgänge. Die Verschiebung nach hinten
verringert die Fluktuation noch etwas.
**Eingebaut: `ERA_ALTERSKURVE_SPAETER` { 1950: 0, 2015: 4 } und `alterskurveStart(year)`**, gilt für den Alters-Rücktritt
und `_noRenew`. Ären vor 2015 bleiben unverändert. Nachmessung mit dem eingebauten Stand, „weg“ gesamt je Band:
2018+8×4 10 / 22 / 20 / 23 · 15,5 % (Testpatch-Lauf 18 %, ≤27 schwankt zwischen den Läufen um etwa 4 Pp);
2026+10×3 9,9 %, Median-Alter der Verschwundenen 33. ▶ Die Fluktuation ist insgesamt zu niedrig (real ~19 %).
In der Zukunft fehlen die jungen, unfreiwilligen Abgänge (≤27: 0 / 1 / 12 %). Das ist ein eigenes Thema, nicht die Alterskurve.

### 10.10.2026 (8): Zu wenig Abgänge nach dem Datenende — Ursache ist der fehlende Rookie-Zugang (zwei Negativergebnisse)
Offener Punkt aus (7): Ab 2026 gehen 10 % der Stammfahrer pro Saison (real ~19 %), bei den unter 28-Jährigen 0 / 1 / 12 %.
**Ursache:** Auch in den echten Jahren schafft der Markt allein nur wenig. 2018+8×4 ohne `career_end` sind es etwa 4 / 10 / 18 %
„weg“ (real 2010er 3 / 23 / 36). Den Rest liefert das historische Karriereende, also das Drehbuch. Nach 2025 fehlt es.
Dazu kommen die Wechsel je Saison aus `markt-diagnose.js`, 2012 → 2026: Pool-Debüts 3,1 → 1,4, Verlängerungen 6,6 → 9,0.
Real kamen 2015–2025 im Schnitt etwa 3,3 neue Fahrer pro Saison (erstes PACE_RATINGS-Jahr; Ersatzfahrer mitgezählt).
**Pool ab 2025** (`tests/pool-zusammensetzung.js`, Original `pool.js` verloren, 28.12.2026 neu geschrieben; ein Lauf): Er besteht zu fast 100 % aus der festen Feeder-Kohorte (2025: 132 von 133).
Fahrer, die die Altersgrenze erfüllen: 127 (2025) → 70 (2030) → 15 (2033). Davon haben nur 20 → 12 → 1 Pace ≥ 60 (Marktuntergrenze).
Die Pace liegt im Median bei 53–55. Generierter Nachwuchs kommt erst ab etwa 2030–2035 dazu.
Die Generierung in `initReservePool` greift nur ohne SEASON_DATA im Fenster year−2..year+5 (also ab 2028) und nur, wenn
weniger als 15 junge Talente im Pool sind. Die jungen Feeder zählen dabei mit.
**Negativergebnis 1 — Marktvergleich nach dem Datenende mit Effektiv-Pace** (70 % Pace / 30 % Potenzial):
`markt-abgang.js 2026 10 3` „weg“ 1,8 / 9,1 / 21,4 % (Stand 1,7 / 7,9 / 20,7), Pool-Debüts 1,33 je Saison. Keine Wirkung.
**Negativergebnis 2 — Nachwuchs ab 2026 generieren, nur junge Talente mit max(Pot, Pace) ≥ 64 zählen:**
„weg“ 2,3 / 7,4 / 22,4 %, Pool-Debüts 1,71, Verlängerungen 7,5. Die Generierung setzt trotzdem erst 2030 ein (2 Fahrer):
Die obere Feeder-Gruppe (Potenzial bis 98) erfüllt die Talent-Schwelle bis dahin.
**Folgerung:** Kandidaten mit Potenzial sind da. Der Markt nimmt aber nur Fahrer, die SOFORT ≥ 60 und schneller als der
Amtsinhaber sind. Real kommen Rookies mit 58–77 (PR-Debüts) über Juniorprogramme und Geld. Diese Rolle übernimmt bis 2025
das Drehbuch, danach nichts. Die Junior→F1-Brücke (Phase 5) ist bewusst zurückgestellt.

### 11.10.2026: Sonderdebüts über Juniorprogramm oder Mitgift nach dem Datenende (eingebaut)
**Messfalle (betrifft (7) und (8)):** `initFromYear(2026)` setzt NICHTS zurück, weil SEASON_DATA bei 2025 endet. Der Stand
bleibt, wie er war (im frischen Kontext 2024 mit 0 Fahrern). „2026 10 3“ war also eine einzige Kette ab 2024 und keine drei
unabhängigen Läufe. Die Vergleiche Stand gegen Patch sind weiter brauchbar, die absoluten Zahlen dort sind unsauber.
Seit heute haben `markt-abgang.js` und `markt-diagnose.js` die Option **`--ab=JAHR`**: in einem echten Jahr starten, erst ab JAHR
zählen, z. B. `node tests/markt-abgang.js 2018 18 3 --ab=2026`.
**Nutzervorgabe:** Etwa 20 % der Debütanten pro Saison haben zu wenig Pace und kommen über das eigene Juniorprogramm oder Geld.
Real (PR-Debüts 2010–2025, n 58) liegen 31 % unter 60 (Auto eingerechnet), 1990–2009 sind 36 % im unteren Viertel des Feldes.
Die Brücke Junior-Welt→F1 bleibt bewusst weg (Nutzer).
**Mechanik:** Ab dem Datenende (`currentYear >= _echteDatenBis()`) gilt in Phase 2 von `processTeamChanges`: Läuft bei einem
Nicht-Topteam der Vertrag eines „average“- oder „poor“-Fahrers aus (kein Rohdiamant), lässt das Team ihn mit `SONDERDEBUT_CHANCE`
gehen. An seine Stelle kommt ein junger Pool-Fahrer (Alter ≤ ERA_ROOKIE_AGE+4, Pace 50–59), eingeplant über `pendingAssignments`,
und Phase 3 setzt ihn als „Debüt (Juniorprogramm)“ oder „Debüt (Mitgift)“ ein. Juniorprogramm (60 %) wählt nach (Pot−55)²,
Mitgift (40 %) zufällig.
Messung `2018 18 3 --ab=2026` (nur 2026–2035), Chance 0 / 0,15 / **0,09**:
- Debütanten je Saison 1,57 / 2,17 / 2,13 (real ~3,3, Ersatzfahrer mitgezählt); davon Pace < 60: 4 / 32 / **22 %**
- Verlängerungen je Saison 10,7 / 8,9 / 9,8 · Wechselquote 20,1 / 27,6 / 23,4 % (real 2010er 23 %)
- „weg“ stark / mittel / schwach: 1,1 / 6,3 / 22,3 → 3,9 / 12,1 / 17,2 → 2,8 / 7,0 / 24,4 % (real 2010er 3 / 23 / 36)
- schwaches Drittel ≤27 „weg“: 11 → 14 → 23 % (real ab 1990 36 %)
▶ Weiter zu niedrig: die Zahl der Debütanten (2,1 statt ~3,3) und „weg“ im Mittelfeld (7 statt 23 %).

### 11.10.2026 (2): Marktvergleich auch im Mittelfeld nach dem Datenende (Testpatch, nicht übernommen)
Offen aus (11.10.): Mittelfeld „weg“ 7 % statt 23 %, 2,1 statt ~3,3 Debütanten. Test: `_besserAmMarkt` gilt ab
`_echteDatenBis()` auch für Mittelfeldteams. Messung `2018 18 3 --ab=2026`, gegen den Stand v0.9.21.0:
- „weg“ stark / mittel / schwach 2,8 / 7,0 / 24,4 → 3,3 / 10,4 / 18,0 %; gesamt 11,0 → 10,5 %
- Debütanten 2,13 → 2,53 je Saison; „Besserer am Markt“ 1,37 je Saison; Mittelfeld „aktiv ohne Team“ 7,1 %
**Folgerung:** Die Verdrängten rutschen ins schwache Drittel oder bleiben ohne Team. Die Gesamtzahl der Abgänge aus der F1
bleibt gleich, denn die Sitze sind fest: Abgänge = Zugänge. Real verlassen ~19 % der Stammfahrer pro Saison die F1, also
~3,8 von 20, im Spiel ab 2026 ~2,1. Was fehlt, ist ein Weg **aus der F1 hinaus**. Real ist das bis 2025 das historische
Karriereende, unter anderem Wechsel in WEC, IndyCar oder Formel E. Ein Verteiler im Feld hilft nicht.

### 11.10.2026 (3): Abwanderung in andere Serien nach dem Datenende (eingebaut, `ABWANDERUNG_CHANCE` = 0,5)
▶ Seit 19.12.2026 (3) kommen Abgewanderte danach in den Reserve-Pool statt für immer zu verschwinden.
Mechanik, Phase 2 von `processTeamChanges`, ab `_echteDatenBis()`: Läuft bei einem Nicht-Topteam der Vertrag eines Fahrers
mit „average“ oder „poor“ aus, ohne Sieg und ohne Podium (kein Rohdiamant, kein Besitzer-Fahrer), verlässt er mit
ABWANDERUNG_CHANCE die F1 ganz. Er bekommt `status 'retired'` und `retirementReason 'other_series'` und wird in der
Transferliste als „Wechsel in die Langstrecke (WEC) / IndyCar / Formel E“ geführt.
Messung `2018 18 3 --ab=2026`, Stand v0.9.21.0 / 0,25 / **0,5** / real:
- „weg“ stark / mittel / schwach: 2,8 / 7,0 / 24,4 → 2,8 / 11,7 / 20,0 → **2,8 / 17,6 / 26,0** % · real 2010er 3 / 23 / 36
- gesamt 11,0 → 11,5 → **15,7 %** (real ~19) · Debütanten je Saison 2,13 → 2,77 → **3,40** (real ~3,3)
- Debütanten Pace < 60: 22 → 19 → **20 %** · Wechselquote 23,4 → 28,7 → 29,4 % (real 23) · Median-Alter Abgang 28 → 27 → 27
**Messfalle:** Bei 0,25 kam die Abwanderung zu großen Teilen aus „aktiv ohne Team“ (schwach 12,8 → 8,3 %). Die Fahrer wären
also ohnehin gegangen, die Summe bewegte sich kaum. Erst bei 0,5 steigt die Gesamtzahl.
Anzeige: Die Saisonbilanz kannte nur age/dismissed/gaveup; `career_end` und `other_series` erschienen dort als „❓“
ohne Text. Jetzt 🏁 Karriereende und 🛫 mit Zielserie.
▶ Weiter zu niedrig: „weg“ im schwachen Drittel (26 statt 36 %). Die Wechselquote liegt 6 Punkte zu hoch.

### 11.10.2026 (4): Schwaches Drittel und Wechselquote (eingebaut)
Offen aus (3): ab 2026 schwaches Drittel „weg“ 26 % statt 36 %, Wechselquote 29 % statt 23 %.
**Abwanderung nur bei Hinterbänklern höher** (`2018 18 3 --ab=2026`): Mit 0,75 ist schwach „weg“ 27 %, mit 0,9 39 %.
Die Wechselquote stieg dabei auf 33 / 32 %, denn jeder frei gewordene Platz löst eine Kette von Aufrückern aus.
**Die überschüssige Wechselquote sitzt im STARKEN Drittel.** Spiel: „bleibt“ 64–70 %, „gleich“ 12–16 %, „nach unten“ 14–21 %,
Wechselquote dort 31–34 %. Real 2010er: 85 / 6 / 7 %, Wechselquote 13 %; 2000er: 75 / 10 / 11 %, 22 %.
Ursache: Ein „average“-Fahrer im Topteam versucht mit `lateralChance` 0,50 einen Seitenwechsel oder Abstieg.
**Eingebaut:** `lateralChance` im Topteam 0,15, Abwanderung bei Hinterbänklern 0,85 (`ABWANDERUNG_CHANCE_HINTEN`).
Ergebnis `2018 18 3 --ab=2026` (real 2010er in Klammern):
- stark 75,0 / 0 / 8,9 / 13,3 / 2,8 % (84,7 / 0 / 5,6 / 6,9 / 2,8)
- mittel „weg“ 17,5 % (23,0) · schwach „weg“ 37,4 % (36,1)
- Wechselquote 25,2 % (22,5), je Drittel 23 / 30 / 20 % (13 / 30 / 28) · Median-Alter Abgang 27
- Debütanten 3,97 je Saison (~3,3), davon Pace < 60 **30 %** (Nutzerziel ~20 %; real PR-Debüts 2010–2025 31 %).
  Nur 0,47 der 3,97 sind Sonderdebüts. Die übrigen langsamen Debüts kommen über die normalen Pool-Wege, weil mehr Plätze frei werden.
  **Nutzerentscheid 11.10.2026: 30 % bleiben** (nicht auf 20 % zurücknehmen). Begründung: Ein sehr langsamer Debütant im
  schwächsten Team zeigt, wie schwach jemand sein kann – und wird bald entlassen. Das ist erwünschtes Erzählmaterial.
Gegenprobe der `lateralChance`-Änderung in echten Jahren (`markt-abgang.js`, 8 × 4), vorher → nachher:
2012 stark „bleibt“ 68,8 → 80,8 %, Wechselquote 27,7 → 25,2 % (real 22,5); 2005 Wechselquote 33,3 → 26,9 % (real 2000er 27,4),
stark „bleibt“ 63,7 → 72,7 % (real 75). „weg“ bleibt im Rauschen (2012 schwach 33,9 → 37,2; real 36).

### 11.10.2026 (5): Echte Fahrer flogen wegen ihres Alters aus dem Reserve-Pool (Nutzer-Spielstand 1950–2024, eingebaut)
Im Spielstand fehlt Hamilton 2017–2024. 2016 hatte er bei Sauber Pace 98 und 197 Punkte. Dann kam „Vertrag nicht verlängert“
(`_noRenew`), und er verschwand für immer, auch aus dem Pool. Alonso fehlt dort 2012–2024 ganz.
**Ursache:** `sanitizeReservePool` entfernt Pool-Fahrer über `ERA_RETIREMENT_AGE + 5`. Ab 2015 sind das 31,6 Jahre, wegen des
zensierten Medians, siehe (7) vom 10.10. `_echtImFahrjahr` garantiert das Los nur, solange der Fahrer noch im Pool ist.
Zählung (`tests/pool-alters-entfernung.js`, Original `poolalt.js` verloren, 28.12.2026 neu geschrieben; 2008+12×3): 563 Alters-Entfernungen, davon 53 echte Fahrer mit Eintrag im
Jahr oder Folgejahr: Badoer, de la Rosa, Trulli, Button, Grosjean, Webber, Alonso (3×), Schumacher 40–42, Massa, Kubica.
Dazu deckelte `_ageCappedContractLen` die Vertragslänge am selben Median. Ältere Fahrer bekamen deshalb nur Einjahresverträge,
und jede Verlängerung war ein neuer Wurf für `_noRenew`.
**Fix:** Pool-Grenze `alterskurveStart(year) + 5`. Echte Fahrer mit Eintrag im Jahr oder Folgejahr bleiben immer im Pool.
`_ageCappedContractLen` verwendet `alterskurveStart`.
Messung `echt-anteil.js 2010 15 3`, vorher → nachher: gesamt 70 → 71 % (im Rauschen). Am häufigsten ohne Cockpit:
Alonso 19 → 12, Grosjean 18 → 7, Hamilton 12 → nicht mehr unter den ersten 12.
Gegenprobe `markt-abgang.js 2012 8 4`: Wechselquote 27,1 %, „weg“ 7 / 20 / 37 %. Beides unverändert gegenüber (4).

### 17.10.2026: F1DB v2026.17.0 abgeglichen, kein Neubau von `data/f1db.js` (`tools/f1db-abgleich.js`)
Ein Generator für `data/f1db.js` existiert nicht: letzter Komplettbau 01.06.2026, seitdem gezielte Teilskripte
(`f1db-vorquali.js` u. a.). Die Datei trägt handgepflegte Tabellen und `PACE_RATINGS` aus der Elo-Rechnung –
ein Neubau würde beides überschreiben. `tools/f1db-abgleich.js` fasst deshalb nur `F1DB_RACES` an
(ohne Schalter nur Bericht, `--schreiben` übernimmt).
- **2026 übernommen:** 22 → 23 Rennen, Sepang („Bahrain GP in Malaysia“, 04.10.) als Lauf 16; Renn-IDs ab
  Singapur verschieben sich um eins (1165 → 1166 … Abu Dhabi jetzt 1172).
- **Spielkalender getrennt nachgezogen:** der 2026er Spielkalender kommt aus `FUTURE_CAL_BASE_MONTHS`
  (index.html), nicht aus `F1DB_RACES` – `getF1DBYear` liest nur Jahre mit Ergebnissen. Sepang dort eingetragen
  (Nutzer 17.10.2026), Name im Basisjahr „Bahrain GP“ (`FUTURE_CAL_BASE_GP`), Reihenfolge im Basisjahr nach
  realer Folge statt Pool-Index. `calendar-rotation-check.js` (8 Welten × 21 Saisons): keine Regelverstöße,
  Größe Ø 22,8 → 22,9. **Nebenwirkung:** Sepang-Einsatzquote 26 → 61 % – wer im Basisjahr steht, fällt bei
  ~1 Abgang/Jahr nur langsam heraus (Beispielwelt: Sepang bis 2031 durchgehend).
- **Nebenbefund:** `calendar-rotation-check.js` brach seit 12.10.2026 am Ende ab (`getComputedStyle is not
  defined` in `lesbareTextfarbe`, sim-core hat kein CSSOM). Beide Aufrufe (auch `teamNamensFeld`) jetzt mit
  `typeof`-Wache, Rückfall auf die Dark-Kartenfarbe.
- **Nicht übernommen:** Ergebnisse 2026 (laufende Saison) und Nachträge 2025 (bräuchte neue Elo-Werte);
  Nutzer-Entscheidung 17.10.2026.
- **Folgestand v2026.23.0 (Download 29.12.2026, geprüft 31.12.2026 gegen v2026.21.0):** neu sind nur die Läufe 22 und 23 der Saison 2026,
  `f1db-abgleich.js` meldet 0 Kalenderänderungen, `data/f1db.js` bleibt also unverändert. Bis 2025 kein Ergebnis hinzugekommen oder
  entfallen, aber 55 Rennergebnis-Zeilen korrigiert: 38 × Ausfallgrund, 12 × Startplatz → Boxengasse, 4 × DNF → DNS (Larrauri 1988 R1,
  Streiff 1988 R3, Dalmas 1989 R2, Suzuki 1991 R2) und 1 × DNS → DNQ (Surer 1980 R3). Ins Spiel übernommen, siehe 31.12.2026.
- **Messfalle Datum:** F1DB rechnet in UTC. Las Vegas 2023/2025 steht dort auf Sonntag, gefahren wurde
  Samstagabend Ortszeit. Das Spiel behält das Ortsdatum, das Werkzeug meldet die Abweichung nur.
- **Messfalle Strecken-ID:** F1DB hat `sochi` in `sirius` umbenannt (8 Rennen 2014–2021). Das Werkzeug führt
  auf `sochi` zurück, weil Layout, Land, Klima und Länge an der alten ID hängen.
- Bottas Australien 2023 Quali „NC“ → „DSQ“: im Spiel nicht gespeichert, keine Änderung nötig.
- Wächter danach grün: `indy-500-vs-gp.js`, `data-sync-check.js`, `ticker-paritaet.js --alle 40` (40/40).

### 17.10.2026 (3): Livery-Feld an den restlichen Teamnamen-Stellen, Serien-Plaketten ohne Halo
- **Umgestellt auf `teamNamensFeld`:** Team-Plakette im Fahrer-Steckbrief, Überschrift im Team-Steckbrief,
  Team-Plakette und Teamspalte im Junior-Steckbrief. Neuer Parameter `eigeneMasse` lässt padding/radius weg,
  damit Plakette und Überschrift ihre Maße behalten.
- **Nebenbefund (behoben):** Beide Steckbriefe färbten mit `team.color` (Grundfarbe), nicht mit der Lackierung
  des Jahres – McLaren 1996 stand dort orange, in Matrix und Tabellen weiß/rot. Jetzt
  `getTeamColors(id, viewingYear | teamFlagYear)`, auch für die Zahlen-Kacheln (`teamZahlFarbe`: erste
  Jahresfarbe ohne Halo lesbar, sonst Hauptfarbe mit Halo; Zahlen bewusst ohne Feld).
- **Serien-Plaketten (Junior):** Rohfarbe → Halo sah im hellen Theme verwaschen aus („Formula Regional“,
  „Formula 4“). Serien haben keine Identitätsfarbe (Nutzer 17.10.2026), daher `farbeAufKontrast`: Farbton bleibt,
  Helligkeit wandert bis 5:1 gegen die Karte (4,5 reichte nicht – die Plakette ist zusätzlich getönt).
- Prüfung: echte Screenshots vorher/nachher `screenshots/teamfeld-eingebaut-*.png` (1996, Junior-Welt im Test
  angelegt und eine Saison gespielt). `kontrast-audit.js --themes dark,slate`: 74 Gruppen (vorher 76–77, Rauschen
  der Testsaison). **Messfalle:** der Audit öffnet je einen Fahrer- und Team-Steckbrief (erster Eintrag), aber nie den
  Junior-Steckbrief – Plakette, Teamspalte und Serien-Plaketten der Junior-Welt prüft nur der Screenshot.

### 17.10.2026 (4): Mid-Season-Bewegung als Quoten je Ära statt fester Fälle (`BEWEGUNG_QUOTEN`)
- **Anlass:** Schumacher saß im Spielstand 1991 bei Williams, `GUEST_ENTRIES` holte ihn für Spa zu Jordan und
  zurück – Williams startete mit einem Auto. Das alte Modell (Renn-Budget je Saison) kannte nur „kurz woanders
  und zurück, ohne Ersatz", in jeder Ära. Nutzer: keine Sonderfälle per Drehbuch, sondern Wahrscheinlichkeiten je
  Variante und Ära, **prozentual** (Feldgröße schwankt).
- **Reale Episoden je 100 Cockpit-Saisons** (F1DB, Indy raus, Cockpit = Melder je Rennen im Saisonmittel; Episode =
  Folge von Rennen außerhalb des Mehrheits-Teams):

  | Dekade | Wechsel | hin+zurück | Debüt woanders | Länge W/H/D | Ersatz daheim bei H |
  |---|---|---|---|---|---|
  | 1950er | 23,7 | 7,0 | 4,6 | 1,1/1,1/1,3 | 2 von 15 |
  | 1960er | 23,1 | 8,7 | 1,9 | 1,3/1,2/1,0 | 10 von 18 |
  | 1970er | 19,2 | 3,4 | 6,0 | 1,9/1,7/1,6 | 6 von 9 |
  | 1980er | 8,3 | 0,3 | 0,7 | 3,2/1,0/3,5 | 0 von 1 |
  | 1990er | 6,5 | 0,0 | 1,1 | 1,8/–/3,3 | – |
  | 2000er | 3,4 | 0,0 | 0,0 | 3,9/–/– | – |
  | 2010er | 2,3 | 0,0 | 0,0 | 6,0/–/– | – |
  | 2020er | 1,4 | 1,4 | 0,0 | 2,0/2,0/– | 1 von 2 |

  Hin und zurück eines Stammfahrers verschwindet ab 1980; Normalfall jeder Ära ist der Wechsel ohne Rückkehr.
- **Debüts mit nur EINEM Team gehören nicht ins Bewegungsmodell:** mitten in der Saison debütieren 1950er 84,9 ·
  1960er 55,8 · 1970er 46,4 · 1980er 15,2 · 1990er 12,2 · 2000er 5,3 · 2010er 3,7 · 2020er 2,1 je 100
  Cockpit-Saisons, in den 50ern zu zwei Dritteln Einmal-Melder. Das regeln Startpläne, Tod und Entlassung.
- **Grundrauschen ohne Modell** (alle drei Raten auf 0, 10 Sims × 3 Saisons), Wechsel je 100 Cockpit-Saisons:
  1950er 1,2 · 1960er 3,0 · 1970er 5,1 · 1980er 5,8 · 1990er 5,3 · 2000er 0,3 · 2010er 0,5 · 2020er 0,3;
  hin+zurück und Debüt 0,0–0,4. `BEWEGUNG_QUOTEN` trägt **real minus Grundrauschen**. ⚠ Ändert sich der
  Fahrermarkt, das Grundrauschen neu messen.
- **Ergebnis** (`midseason-moves.js`, 10 Sims × 3 Saisons, Spiel / real): 50er W 18–20/23,7 · H 7–9/7,0 · D 4–5/4,6;
  60er W 23–28/23,1; 70er W 20,6/19,2 · D 7,4/6,0; 80er W 9,2/8,3; 90er W 5,8/6,5 · D 1,2/1,1; 2000er W 4,6/3,4;
  2010er W 2,0/2,3; 2020er W 2,2/1,4 · H 1,2/1,4. Melder je Rennen unverändert (`roster-drift.js` 1974: 30,0 gegen
  29,8; 1995: 27,0 gegen 26,9).
- **Negativergebnisse / Messfallen (in dieser Reihenfolge gefunden):**
  1. Jeden fremden Wechsel ein offenes Ereignis streichen lassen: 1980er trotzdem 13,8 statt 8,3 – fremde Wechsel
     kommen oft erst, wenn die geplanten gelaufen sind. Ersetzt durch Netto-Raten.
  2. Platztausch (Verdrängter findet beim alten Team des Wechslers Platz) sind ZWEI Episoden – 2010er 4,4 statt 2,3,
     bis der Tausch ein offenes Ereignis verbraucht und ohne Restbudget gesperrt ist.
  3. Teilzeit-Privatiers umgesetzt, die danach nie mehr melden: Wechsel verpufft (50er 17,8 statt 23,7). Kandidat
     muss vor UND nach dem Termin melden; bei hin+zurück ebenso.
  4. Gastspiel auch an Rennen, an denen das Gastteam fehlt: Fahrer pendelt in jeder Lücke heim, aus einem Gastspiel
     werden zwei (50er H 13,2 statt 7,0).
  5. Strenge „voll = Besetzung vom Saisonstart"-Regel vor 1980: jeder Verdrängte landet auf dem Markt und wechselt
     ein zweites Mal (50er 37,9). Vor 1980 verdrängt ein Wechsel niemanden (`_flexibleAera`).
  6. **Cockpit-Schätzung mit Indy-Fahrern:** 1955 43 statt 22 Melder je Rennen, alle drei Arten 1,5–1,9× zu hoch.
  7. Ohne Untergrenze ging Johansson 1985 mitten in der Saison von Ferrari zu Arrows: Zielteam höchstens 0,35
     Rang-Anteile unter Fahrer/Auto.
- **Leere Teams:** 16 Team-Saisons existierten real nur über Gastauftritte (Lancia 1954, Brabham 1962, Tyrrell 1970,
  alle vor 1980). Sie stehen im Spiel ohne Fahrer, `TEAM_PRESENCE` kennt ihre Rennen → `_leereTeamsBesetzen` setzt
  einen Fahrer aus dem Feld hinein. Gehört zum Grundrauschen. **Tyrrell 1970 läuft seit 17.12.2026 anders**, s. dort (4).
- **`GUEST_ENTRIES` ist entfernt** (`data/guest-entries.js` gelöscht, aus Script-Tag, `manage-v.ps1`,
  `data-sync-check.js` und `check-encoding.js` genommen). Der Generator bleibt als Referenz, mit `sirius → sochi`-Fix. Startpläne verteilen weiter nur die realen ANZAHLEN emergent (Schumacher 1991 bei
  Benetton schon ab Hockenheim) – gewollt seit v0.9.16.15, kein Fehler.
- Wächter grün: `ticker-paritaet.js --alle 40` (40/40), `data-sync-check.js`, `indy-500-vs-gp.js`,
  `ticker-browser.js 1991`.

### 17.10.2026 (5): Verdrängen nach Saisonleistung statt pace
- **Anlass (Spielstand 2045, Saison 1997):** José Dos Santos (pace 75) wechselt nach Rennen 5 von Sauber zu Jordan.
  `_platzMachen` warf den Jordan-Fahrer mit der kleinsten pace hinaus – Schumacher (93, gleichauf mit Villeneuve,
  Sieg + drei Podien in fünf Rennen). Er fuhr drei Rennen nicht und kam erst über die Brundle-Entlassung bei Arrows
  (Brabham von Stewart abgeworben) ab Rennen 9 zu Stewart. Nutzer: „die pacezahl entscheidet darüber nicht
  automatisch. wenn schumacher zu schlecht performt, dann ja".
- **Regel jetzt:** verdrängt wird nur, wer in dieser Saison schwach fährt (`_verdraengbar`: `_computeDriverSeasonScore`
  < 0,15 ab 3 Rennen, dieselbe Schwelle wie die Mid-Season-Entlassung). Ein volles Team ist nur dann Wechselziel;
  Gastspiele verdrängen niemanden und sind ausgenommen.
- **Messfalle / Negativergebnis:** allein diese Regel senkte die Wechsel ab 1990 deutlich (90er 3,6 statt 6,5,
  2020er 0,3 statt 1,4; vor 1980 unverändert, dort sind Teams selten voll). Grund: früh gelosten Terminen fehlt noch
  jede Saisonwertung → kein Ziel → Ereignis verfiel. **Abhilfe:** ein Wechsel ohne Ziel rückt aufs nächste Rennen.
- **Ergebnis** (`midseason-moves.js`, 2 × 10 Sims × 3 Saisons gemittelt, Spiel / real): 70er 22,3/19,2 · 80er 9,6/8,3 ·
  90er 7,1/6,5 · 2000er 5,0/3,4 · 2010er 2,0/2,3 · 2020er 1,9/1,4 – Niveau wie v0.9.21.14. Einzelläufe streuen stark
  (70er 25,1 und 19,5; 2000er 5,6 und 4,3). `BEWEGUNG_QUOTEN` unverändert.
- Wächter grün: `ticker-paritaet.js --alle 40`, `ticker-browser.js 1991`, `data-sync-check.js`, `indy-500-vs-gp.js`.

### 17.10.2026 (6): Farben generierter Teams nach realer Verteilung
- **Anlass:** Fix-Liste „Generierte Teams zu bunt". `generateTeam` und der Editor-🎲 würfelten einen beliebigen
  RGB-Wert (Neongrün, Magenta, Violett), Junior-Teams nutzten eine Signal-Kontrastpalette.
- **Messung:** Hauptfarbe (`getTeamColors(...)[0]`) aller Team-Saisons 1950–2025 aus `SEASON_DATA`, nach HSL in
  Klassen. 224 Team-Saisons mit `#888888` (keine Farbe, meist kleine Privatiers) herausgerechnet. Anteile in %:
  50er rot 37 · grün 39 · silber 9; 60er grün 50 · rot 28; 70er rot 24 · blau 22 · weiß 16 · schwarz 11;
  80er blau 24 · weiß 20 · rot 18 · gelb 15; 90er blau 34 · weiß 22; 2000er blau 25 · rot 22 · silber 15 · gelb 14;
  2010er blau 27 · rot 13 · weiß 11 · silber 10; 2020er blau 32 · grün 12 · rot/weiß 12 · orange 10. Violett: 0.
  Vor 1968 hängt die Farbe an der Nation: GBR grün 72/82, ITA rot 42/43, GER silber/grau 14/18, FRA blau 4/6.
- **Messfalle:** Ein Klassifizierer „Helligkeit ≤ 0,13 = schwarz" zählt Britisch-Grün als Schwarz (Cooper `#004225`,
  17 Saisons) und dunkle Grüntöne (JBW, Gilby) als Türkis. Erste Messung ergab deshalb GBR „grün 48, schwarz 18".
  Richtig: dunkel UND kräftig (Sättigung ≥ 0,5) bleibt Farbe; Türkis-Ton unter Helligkeit 0,35 zählt als Grün.
- **Umsetzung:** `realistischeTeamFarbe(year, ioc)` – bis 1967 zu 80 % nationale Rennfarbe, sonst Klasse nach
  `TEAMFARBE_ANTEILE` (gleitend zwischen Dekadenmitten, nach 2025 = 2020er), Ton aus `TEAMFARBE_TOENE` (echte
  Liveries, nie `#888888`). Stichprobe 20 000 Züge trifft die Tabelle (z. B. 1955 GBR grün 88 %, 1990 blau 29 %).
  Junior-Palette: dieselben 16 Farbtöne, Sättigung gedämpft (Nutzer: „die buntheit nur dämpfen").
- Vergleichsbild: `screenshots/teamfarben-generiert-dark.png` / `-modern.png`.
- **Nachtrag (Nutzer nach Sichtung):** 1960 und 1989 gut; Moderne zu viel Blau, kein Gelb, einiges Türkis, Weiß zu
  selten – „ein nachahmen der echten bestehenden teams. da fehlt ein versuchter ausgleich". Umgesetzt: ab 1968 zur
  Hälfte das Mittel 1975–2025 beigemischt; jede im Feld schon k-mal vergebene Farbklasse zieht nur mit (1/(k+1))^0,6;
  grelle Töne (Sättigung > 0,85, Helligkeit 0,45–0,88) innerhalb der Klasse ein Drittel so oft. Nationale Rennfarben
  ausgenommen.
- **Negativergebnis:** Ausgleich gegen den ERWARTETEN Anteil (soll+1)/(ist+1) änderte 2025 nichts an Blau (27 %) –
  3 blaue von 10 Teams sind genau der Erwartungswert. Der Ausgleich muss an der Belegung hängen, nicht an der Erwartung.
- **Ergebnis** (echtes Startfeld, je Lauf 4 Teams nacheinander generiert, 300 Läufe; vorher → nachher in %):
  2025 blau 27 → 19 · weiß 19 → 18 · gelb 4 → 7 · türkis 1 → 2; 1989 blau 27 → 20 · silber 5 → 10; 1960 unverändert
  (grün 50/49, rot 24/22). Bild: `screenshots/teamfarben-ausgleich-dark.png` / `-modern.png` (Feld + drei Versuche).

### 17.10.2026 (7): Top-Teams sahen frisch Entlassene nicht
- **Anlass (Spielstand 1989, R0):** Lotus (viertschnellstes Auto) besetzte Mansells Platz mit Volker Weidler (pace 65,
  5 Starts für Coloni, Bewertung 0), während Prost (95, von Osella nicht verlängert) frei war.
- **Ursache:** Wer am Saisonende kein Team findet, wird `dismissed` und wandert sofort in den Reserve-Pool
  (`executeTransfer` → `addDismissedToPool`). Free Agents sammelt Phase 3 nur aus `GAME_STATE.drivers` mit Status
  `active`, und der Pool ist für Top-Teams gesperrt. Ein Top-Team sah Prost also gar nicht.
- **Zweite Ursache:** Top-Teams losen gewichtet unter allen Kandidaten, jeder schwache bekommt das Mindestlos 5
  (pace 76 nur 14). 1982 nahmen McLaren und Renault Keegan (69) und Thackwell (66), während Blondel (87, im Vorjahr
  gefahren) sichtbar war, aber die Verlosung verlor. Dieselbe Falle wie beim Reserve-Pool (09.10. (3)).
- **Umsetzung:** Top-Teams sehen Pool-Fahrer mit `dismissedFromSim`, Gruppe A, zuletzt gefahren im Vorjahr oder
  diesem Jahr; verpflichtet als Free Agent (kein Debüt). Top-Teams losen nur unter den `POOL_LOSE` (4) Besten.
- **Messung** (`topteam-fa`-Skript im Scratchpad: Free-Agent-/Pool-Verpflichtungen der 4 schnellsten Autos,
  1975+15 × 4): vorher n 100, Ø pace 72,1, unter 75: 72; nur Sichtbarkeit: Ø 73,0, Fälle „Entlassener ≥ 85 frei,
  Top-Team nimmt < 75": 2; mit Lose-Grenze: Ø 73,6, Fälle 0.
- **Negativergebnis:** Die Lose-Grenze allein hebt den Mittelwert kaum (1985+6 × 4: Ø 71,9 → 70,9) – die meisten
  schwachen Top-Verpflichtungen entstehen, weil auf dem freien Markt niemand Besseres übrig ist. Sie wirkt nur in
  den Fällen, in denen ein Starker frei ist.
- **Markt gesamt** (`markt-abgang.js 1975 8 4`, vorher → nachher): starkes Drittel bleibt 67,3 → 62,8 %, nach unten
  13,9 → 16,9 %; Wechselquote 37,4 → 38,5 % – im Rauschen (±3–5 Pp bei 4 Läufen).
- **Nicht angefasst:** Weidlers Teilzeitplan bei Lotus (10 von 16) kommt aus seiner realen Rennzahl 1989
  (`DRIVER_STARTS`), nicht aus der Rial-Zeit. „Werkssitz = ganze Saison" ist v0.9.16.8 gebaut und zurückgenommen
  (Kommentar bei `DRIVER_STARTS`).
- **Debüt-Status (Nachtrag, gleicher Stand):** Weidler galt 1989 trotz Debüt 1987 bei Coloni als Debütant.
  `getF1DebutYear` nahm zuerst das ECHTE Debüt (`HIST_DRIVERS[...][6]` = 1989), das Meldelisten-Abzeichen sogar nur
  `HIST_SEASONS`. Jetzt: echtes Debüt nur, wenn es vor dem Spielstart (`templateUsed`) liegt, sonst das erste
  Rennen im Spiel (`f1DebutYear`). Probe: Weidler/Start 1950 → 1987; Prost/Start 1990 → 1980; Schumacher/Start 1950,
  nie gefahren → null (vorher 1991); Schumacher/Start 1995 → 1991. Die Meldeliste echter Jahre vor dem Spielstart
  (`buildEntryList`, `dHistSeasons`) bleibt beim echten Debüt.
- **Zweiter Anlauf (Nutzer: „jetzt hat 1989 null debütlabels"):** Vor dem ersten Rennen hat kein Neuling ein
  `f1DebutYear` – das Abzeichen braucht in der laufenden Saison „gemeldet + nie gefahren = Debüt jetzt". Zusätzlich fiel
  `getF1DebutYear` auf `debutYear` zurück, und der Pool-Weg setzte das aufs ABLAUFENDE Jahr (Bernard, Alboreto,
  Donnelly, Gachot: 1988 statt 1989). Jetzt: kein Rückfall auf `debutYear` (geplant ≠ gefahren), Pool-Weg setzt
  `currentYear + 1` wie generierte Fahrer. Probe mit dem Spielstand im Testbrowser: 1989 Debüt = Gachot, Bernard,
  Donnelly, Alboreto, Cogan, van de Poele; Weidler nicht; 1988 = Alesi, Grouillard, Chaves, Schumacher, Schneider,
  Wendlinger, Modena.

### 18.10.2026: „Sieg oder Ausfall" bei Schumacher 1997/98 – Zufall auf dominanter Basis, kein Fehler

- **Anlass:** Spielstand Start 1950, Stand 1999 R0 (v0.9.21.18). Schumacher/Williams 1997: 9 Siege, 8 DNF, kein
  anderes Ergebnis; 1998: 8 Siege, 8 DNF. Ab Ziel = Sieg in 17 von 17 Fällen.
- **Keine Sonderlogik:** nach dem Sortieren greifen nur Boxenstopp-Effekte (Strategy 72 → kein Undercut). Kein Weg
  bevorzugt den Spitzenreiter.
- **Erwartete Leistung (Formel `simulateRace`, Werte aus dem Stand, ohne Startplatz-Bonus):** 1997 Schumacher 88,3,
  Villeneuve 84,9, Rest ≤ 81,1; Rauschen ±5. Teamkollege Hill fährt mit der ECHTEN Pace 1997 (72, Arrows-Jahr in
  `PACE_RATINGS`) und kommt nur auf 74,0 – deshalb 0 Siege im selben Auto.
- **Nachrechnung P(Sieg | im Ziel)** bei 40 % Ausfall je Fahrer: 1997 ≈ 76 %, 1998 ≈ 61 % (Häkkinen/Tyrrell
  89,1 ist dort sogar stärker). 9/9 ≈ 8 %, 8/8 ≈ 2 % – Glück, verstärkt dadurch, dass die direkten Gegner selten
  mit ins Ziel kamen (1998 Häkkinen und Schumacher nur 2 von 16 Rennen gemeinsam).
- **Gegen die Realität (F1DB 1950–1998, ohne Indy 500):** Fahrer-Saisons mit ≥ 4 Zielankünften und ≥ 80 % Siegen:
  real 7 von 850 (Ascari 1952 6/6, Clark 1965 6/7, Schumacher 1994 8/10 …), Spielstand 12 von 850. Faktor ~1,7,
  bei diesen Zahlen nicht signifikant (Poisson p ≈ 0,07). **Kein Anlass zum Umbau**; erst mit mehreren Ständen
  neu prüfen.
- **Ausfallquote ~50 %** liegt auf Feldniveau des Stands (1997 47,6 %, 1998 45,2 %; Tabelle 42/41 %). Williams
  hat `reliability` 65 (Feldmittel 67). Dass starke Teams real seltener ausfallen, ist der bekannte Befund
  „Ausfall-Spreizung: Formel liefert die Hälfte" (`DNF_REL_SPREAD`).
- **Messfalle:** Der Pace-Sturz 95 → 87 zum Spielzug 1999 ist KEIN Alterungsfehler – `PACE_RATINGS` trägt
  Schumachers echte 1999er-Wertung (Beinbruch-Saison). Vor „Pace fällt zu stark" immer zuerst dort nachsehen.
- **Nachtrag – das eigentliche Muster ist messbar:** Fahrer mit den meisten Siegen je Saison, 1950–1998
  (real ohne Indy 500, Spiel aus demselben Stand; `tests/dominator-langlauf.js`, am 28.12.2026 neu geschrieben, Spiel dort als langer Lauf):

  | | Starts | DNF | im Ziel: Sieg | P2–3 | P4+ |
  |---|---|---|---|---|---|
  | real | 610 | **26 %** | 56 % | 21 % | **23 %** |
  | Spiel | 596 | **41 %** | 63 % | 24 % | **14 %** |

  Der Dominator fällt im Spiel 15 Pp zu oft aus und landet im Ziel zu selten auf P4 oder schlechter. Real enden
  viele Probleme (Dreher, Reifenschaden, Boxenpanne, angeschlagenes Auto) mit Platzverlust, im Spiel gibt es nur
  „voll gefahren" oder „ausgefallen". Daher wirkt es wie „Sieg oder Ausfall", obwohl die Siegquote im Ziel fast stimmt.

### 18.10.2026 (2): „Zwischenfall ohne Ausfall" – NEGATIVERGEBNIS, die Ursache sitzt in der Kopplung Quali ↔ Rennen

**Werkzeug:** Zeile „Dominator (meiste Siege)" in `vakuum-batch.js` (neu, aus `vakuum-saison.js`). Alle Läufe
`SIMCORE_FROM_INDEX=1 node tests/vakuum-batch.js --alle 1 4 --regen`, reales Feld mit realem Startplatz.

| Variante (p, Verlust, Rauschen, `BAD_DAY`) | Dom. DNF | im Ziel Sieg / P2–3 / P4+ | trocken Spearman | Sieg ab P10 | starkes Drittel |
|---|---|---|---|---|---|
| **ohne (Ausgang)** | 28,1 | 64,0 / 27,5 / **8,5** | **0,723** | 3,5 | −1,20 |
| 0,12 · 6–18 · 4/0,07 · 0,70 | 27,4 | 59,6 / 26,5 / 13,9 | 0,684 | 4,1 | −2,67 |
| 0,18 · 8–20 · 3/0,05 · 0,70 | 27,6 | 61,1 / 23,7 / 15,2 | 0,668 | 4,1 | −3,32 |
| 0,20 · 8–20 · 2,5/0,04 · 0,70 | 27,7 | 60,6 / 21,4 / 17,9 | 0,668 | 3,9 | −3,25 |
| 0,14 · 15–30 · 4/0,07 · 0,70 | 28,0 | 59,1 / 24,3 / 16,7 | 0,623 | 4,6 | −4,38 |
| 0,12 · 8–20 · 4/0,07 · 0,85 | 29,7 | 59,3 / 27,0 / 13,7 | 0,699 | 4,0 | −2,31 |
| 0,15 · 8–20 · 4/0,07 · 0,90 | 27,3 | 60,0 / 26,0 / 14,0 | 0,690 | 4,4 | −2,45 |
| 0,18 · 8–20 · 4/0,07 · 1,0 (kein schlechter Tag) | 27,3 | 59,2 / 25,7 / 15,1 | 0,679 | 5,0 | −3,03 |
| **real** | 17,9 | 54,8 / 24,4 / **20,8** | **0,733** | 2,8 | 0 |

- **Ein Zwischenfall, der jeden gleich trifft, erreicht das Ziel nicht.** Maximal 18 % P4+, und jede Variante
  mischt trockene Rennen zu stark (Spearman 0,62–0,70 statt 0,733) und nimmt dem starken Drittel 1–3 Pp Punkte.
  Weniger Grundrauschen oder ein milderer schlechter Tag gleichen das nicht aus.
- ⚠ **Messfalle:** Laufrauschen zwischen zwei identischen Batches ≈ ±0,01 Spearman / ±1 Pp P4+. Eine erste
  Variantenreihe lief mit einem Sed-Ersatz, der `BAD_DAY_PACE_FACTOR` nie traf — immer prüfen, ob der Patch greift.
- **Die eigentliche Ursache:** Zielprofil des Dominators nach Startplatz (real F1DB 1950–2025, Spiel aus dem Stand
  F1RPG_1999_R0):

  | Start | real n | real Sieg / P2–3 / P4+ | Spiel n | Spiel Sieg / P2–3 / P4+ |
  |---|---|---|---|---|
  | P1–3 | 719 | 63 / 23 / 14 % | 189 | 70 / 20 / 11 % |
  | P4+ | 202 | **25** / 30 / **46** % | 164 | **54** / 28 / **18** % |

  Von vorn passt das Spiel fast. Startet der Dominator weiter hinten, gewinnt er im Spiel trotzdem in 54 % der
  Zielankünfte, real nur in 25 %. Und er startet im Spiel viel öfter hinten (46 % statt 22 % seiner Zielankünfte):
  das Quali würfelt ihn nach hinten, das Rennen würfelt unabhängig neu und holt ihn zurück. Real ist ein schlechter
  Startplatz meist ein schlechtes Wochenende (Strecke liegt dem Auto nicht, Probleme), das im Rennen weiterwirkt.

### 18.10.2026 (3): Wochenendform – Quali und Rennen teilen einen Teil des Zufalls (`WOCHENENDFORM`)

**Mechanik:** `wochenendForm(raceIndex, driverId)` würfelt je Fahrer und Wochenende einen Wert −1..1. Er geht mit
±8 ins Qualifying und mit ±4 ins Rennen ein. Das übrige Rauschen jeder Session schrumpft so, dass ihre
Gesamtstreuung gleich bleibt (`formAnteilRauschen`: rest² + form² = gesamt²). Es kommt also keine Streuung
hinzu, die Sessions hängen nur zusammen.

**Messung** `SIMCORE_FROM_INDEX=1 node tests/vakuum-batch.js --alle 1 4 --regen --quali` (Spiel fährt sein Quali):

| Form Quali/Rennen | trocken Sp. | teilw. / durchg. Sp. | Sieg ab P10 trocken | Dom. von P4+: Sieg / P2–3 / P4+ | Dom. von P1–3: P4+ | Punktefahrer Ø\|Diff\| / ± |
|---|---|---|---|---|---|---|
| ohne (Ausgang) | 0,659 | 0,644 / 0,641 | 3,0 % | 49,8 / 35,9 / 14,3 | 6,0 | 1,84 / +1,16 |
| 6 / 3 | 0,697 | 0,682 / 0,673 | 2,1 % | 35,5 / 43,9 / 20,7 | 5,5 | 1,89 / +1,23 |
| 7 / 3,5 | 0,719 | 0,702 / 0,706 | 1,8 % | 35,9 / 43,5 / 20,6 | 4,8 | 2,10 / +1,47 |
| **8 / 4 (gewählt)** | **0,739** | 0,686 / 0,694 | 1,4 % | **25,4** / 51,0 / 23,6 | 4,7 | 2,18 / +1,56 |
| 8 / 4 + Quali-Rauschen 5/0,06 | 0,771 | 0,759 / 0,757 | 1,4 % | 25,9 / 50,2 / 23,8 | 4,8 | 2,15 / +1,48 |
| 8 / 4 + Quali mit `PACE_RATINGS` | 0,811 | 0,752 / 0,780 | 0,9 % | 30,2 / 48,2 / 21,6 | 3,8 | 1,83 / +1,09 |
| **real** | **0,733** | 0,643 / 0,683 | 2,8 % | **24,5** / 31,1 / 44,4 | 14,3 | – |

- **Gewählt 8/4:** trockene Rennen und der Dominator von hinten treffen. Nasse Rennen werden etwas zu geordnet
  (teilweise 0,686 statt 0,643), Außenseitersiege seltener (1,4 statt 2,8 %). Punktefahrer-Abweichung 1,84 → 2,18
  liegt nahe am Laufrauschen (±0,2), beobachten.
- **Negativergebnis Quali-Rauschen senken:** macht alle Rennen zu geordnet (trocken 0,771), ohne beim Dominator
  etwas zu bringen.
- **Negativergebnis `PACE_RATINGS` im Quali** (wie im Rennen): der Dominator startet dann in 40 % seiner
  Zielankünfte von P4+ (real 22 %) und alles wird zu geordnet. Nicht übernehmen.
- **Kontrolle mit realem Startplatz** (ohne `--quali`, die Form ist dort reines Rauschen): trocken 0,720 (vorher
  0,723), Punktefahrer 1,75 / +0,47 (vorher 1,58 / +0,25), teilweise nass 0,684 (vorher 0,661). Kaum Wirkung, wie
  gewollt. Ticker-Parität 40/40, `ticker-browser.js` grün.
- **▶ Offen:** Ein Dominator, der vorn startet, landet zu selten auf P4+ (4,7 statt 14,3 %), und von hinten wird er
  zu oft Zweiter oder Dritter statt Vierter oder schlechter (51 statt 31 %). Ein Zwischenfall ohne Ausfall hatte das
  verfehlt (18.10. (2)). Ausfälle des Dominators bleiben zu häufig (28 statt 18 %, Ausfall-Spreizung).

### 18.10.2026 (4): Pace-Rang × Startplatz – das Verhältnis stimmt, die Ausfälle sind falsch verteilt

**Frage:** Kann ein Spitzenfahrer von hinten gewinnen, fällt ein schwacher von vorn zurück, und wie oft im Spiel
gegenüber real? Pace-Rang = Rang nach `PACE_RATINGS` der Saison unter den realen Startern (Top 3 / 4–8 / Rest),
für Spiel und real dieselbe Einteilung. Messung `SIMCORE_FROM_INDEX=1 node tests/vakuum-batch.js --alle 1 4 --regen --quali`
(v0.9.21.20, Wochenendform 8/4). Sieg / Podium / DNF in % je Start, Ø Zielplatz nur über Zielankünfte.

| Pace | Start | Spiel S / Pod / DNF / ØZ | real S / Pod / DNF / ØZ | n real |
|---|---|---|---|---|
| Top 3 | P1–3 | 36,3 / 64,0 / **30,6** / 1,8 | 34,4 / 64,2 / **21,3** / 2,5 | 1698 |
| Top 3 | 4–9 | 8,7 / 41,9 / 32,8 / 3,3 | 7,6 / 36,1 / 26,7 / 4,2 | 1251 |
| Top 3 | 10+ | 2,3 / 19,0 / 32,1 / 5,0 | 3,1 / 15,8 / 35,6 / 5,9 | 354 |
| 4–8 | P1–3 | 22,7 / 54,8 / 32,5 / 2,4 | 21,6 / 51,9 / 24,4 / 3,4 | 1203 |
| 4–8 | 4–9 | 3,3 / 25,4 / 31,9 / 4,5 | 3,1 / 19,8 / 29,5 / 5,5 | 2481 |
| 4–8 | 10+ | 0,5 / 6,7 / 35,7 / 7,0 | 1,2 / 7,0 / 37,7 / 7,8 | 1560 |
| Rest | P1–3 | **2,3 / 17,0** / 37,5 / 5,7 | **7,5 / 29,9** / 37,9 / 4,8 | 428 |
| Rest | 4–9 | 0,6 / 6,4 / 36,5 / 7,7 | 0,7 / 9,0 / 36,8 / 7,3 | 2905 |
| Rest | 10+ | 0,0 / 0,8 / 37,9 / 11,1 | 0,1 / 0,9 / 42,7 / 11,1 | 12648 |

- **Sieg und Podium je Zelle treffen fast überall** (±1–6 Pp). Der Spitzenfahrer von P10+ gewinnt 2,3 % (real 3,1 %)
  und steht in 19 % auf dem Podium (real 15,8 %). Pace bestimmt also schon heute, wie weit jemand nach vorn oder
  hinten wandert; dafür braucht es keine neue Mechanik.
- **Ausfälle sind im Spiel flach (31–38 %), real steigen sie von vorn nach hinten (21 → 43 %).** Spitzenfahrer von
  vorn fallen um 9 Pp zu oft aus, Hinterbänkler von hinten um 5 Pp zu selten. Das ist dieselbe Ausfall-Spreizung wie
  beim Dominator (28 statt 18 %) und der größte Fehler der Tabelle.
- **Ø Zielplatz** liegt für vordere Zellen im Spiel 0,7–1,0 Plätze besser. Wahrscheinlich zum Teil Folge der
  falschen Ausfallverteilung (vorn fehlen mehr Konkurrenten im Ziel), nicht getrennt geprüft.
- **Schwacher Fahrer von vorn** hält real deutlich besser (Sieg 7,5 statt 2,3 %, Podium 30 statt 17 %). Kleine
  Gruppe (n 428); real stehen dort meist Fahrer in sehr starken Autos, nicht Quali-Glückstreffer.

### 18.10.2026 (5): Ausfall nach Startplatz (`DNF_START_SPREAD`)

**Real (F1DB 1950–2024 ohne Indy 500, Unfall = accident/collision/spun off/spin):** Wer weiter hinten startet, fällt
öfter aus, auch bei gleich starkem Team. Teams im starken Drittel: P1–3 22,9 %, 4–9 31,3 %, 10+ 39,8 %. Technik
(16,3 / 22,1 / 28,0) und Unfall (6,6 / 9,2 / 11,8) steigen beide. Über alle Teams 24,0 / 31,5 / 41,5 %, in jeder Ära
ähnlich steil. Das widerspricht nicht dem Befund 23.09. (2): Unfälle sind nach **Team**-Drittel flach, nach
**Startplatz** nicht.

**Mechanik:** `dnfStartFaktor(gridPos, nGrid)` = 1 + `DNF_START_SPREAD` × (relativer Startplatz − 0,5), Mittel über
das Feld 1, wirkt auf Technik und Unfall. Nur `simulateRace` übergibt ihn, die DNF-Vorschau bleibt beim Feldmittel.

**Messung** wie (4), A/B gegen den Lauf ohne Faktor:

| | ohne | 0,4 | 0,6 | real |
|---|---|---|---|---|
| DNF Top 3 von P1–3 | 30,6 | 26,0 | 23,2 | 21,3 |
| DNF Rest von 10+ | 37,9 | 41,3 | 42,9 | 42,7 |
| DNF Dominator | 27,0 | 23,0 | 21,1 | 17,9 |
| Punktefahrer Ø|Diff| / ± | 2,06 / +1,44 | 1,81 / +0,89 | **1,74 / +0,39** | – |
| schwaches Drittel Spiel − real (Pp) | +0,91 | +0,38 | −0,23 | – |
| Spearman Endstand | 0,809 | 0,810 | 0,814 | – |
| Top 3 von 10+ siegt | 2,3 | 2,0 | **1,0** | 3,1 |
| Sieg ab P10 trocken / durchg. nass | 1,9 / 4,4 | 1,2 / 2,6 | **0,9 / 1,2** | 2,8 / 4,8 |

- Ausfälle treffen mit 0,6, die Punktefahrer-Abweichung wird deutlich kleiner (das ±-Vorzeichen war der Rest des
  Wochenendform-Anstiegs, 18.10. (3)). Anders als `DNF_REL_SPREAD` = 2 (24.09.) verliert das schwache Drittel keine
  Punkte.
- **Preis:** Siege von hinten werden seltener, weil vorn weniger Fahrer ausfallen und Platz machen. Real schaffen
  Spitzenfahrer das trotz seltener Ausfälle vorn, also über Tempo. Der Hebel dafür liegt im Renntempo, nicht im
  Ausfall.

### 18.10.2026 (6): Startrunde und Überholen danach – real gegen Spiel

**Daten:** Position nach Runde 1 für alle 544 Rennen 1996–2024 von jolpica (`tests/scrape-jolpica-runde1.js`
→ `tests/jolpica-data/runde1-YYYY.json`, Zuordnung Ergast-ID → F1DB über Geburtsdatum + Nachname, 1 Fahrer ohne
Treffer). Auswertung `node tests/start-runde1-real.js`. „Plätze gewonnen" immer **unter den Zielankünften**
(Rang unter denen, die ins Ziel kommen, minus Zielplatz). Sonst zählt jeder Ausfall eines Vordermanns als Gewinn.

**Real 1996–2024:**
- Startrunde mischt wenig: Spearman Start → Runde 1 0,862, Runde 1 → Ziel 0,765, Start → Ziel 0,752. Ø Plätze in
  Runde 1: P1–3 −0,8, 4–9 −0,5, 10+ +1,0 (Streuung ±3). Raus in Runde 1: 2,3 / 2,9 / 4,4 %.
- Nach Runde 1 sortiert das Tempo: Top 3 von 10+ +4,2 Plätze, Rest von P1–3 −2,0, passend Startende ±0,4.
- Sieger nach Runde 1: führte 55 %, P2–3 33 %, P4–9 10 %, P10+ 2,0 %. Vom Start: P10+ 2,9 %.

**Spiel gegen real, Start → Ziel, alle Jahre** (`vakuum-batch.js --alle 1 4 --regen --quali`, v0.9.21.21):

| Pace | Start | Pl. gewonnen Spiel / real | Sieg Spiel / real |
|---|---|---|---|
| Top 3 | P1–3 | −0,28 / −0,85 | 37,7 / 34,4 |
| Top 3 | 4–9 | +1,03 / +0,33 | 7,9 / 7,6 |
| Top 3 | 10+ | **+4,91 / +4,08** | **0,8 / 3,1** |
| 4–8 | 10+ | +3,30 / +2,13 | 0,3 / 1,2 |
| Rest | P1–3 | −3,70 / −2,81 | 2,6 / 7,5 |
| Rest | 4–9 | −2,58 / −1,70 | 0,4 / 0,7 |

- **Widerlegt: „Das Spiel lässt schnelle Fahrer von hinten zu wenig aufholen."** Im Mittel holen sie im Spiel
  sogar mehr Plätze als real, und langsame Fahrer fallen stärker zurück. Das Spiel sortiert nach Tempo eher zu
  stark als zu schwach.
- Trotzdem gewinnen sie von hinten viermal seltener. Der Unterschied liegt also in der **Verteilung**, nicht im
  Mittel: Real gibt es seltene große Sprünge (Safety-Car, Strategie, Wetter), im Spiel gleichmäßiges Aufrücken.
  Das Rennrauschen ist gleichverteilt und begrenzt (±4..11), es hat keine Ausreißer. Vermutung, Verteilung der
  Platzgewinne noch nicht gemessen.
- Gesamtmischung trocken stimmt trotzdem (Spearman 0,737 / real 0,733): zu viel gerichtetes Sortieren und zu wenig
  Zufall heben sich im Mittel auf.

**Datenprüfung gegen F1DB** (fest in `start-runde1-real.js`): 544/544 Rennen vorhanden, keine Positionslücke, kein
Fahrer in Runde 1, der nicht im Startfeld steht. 412 Starter fehlen in Runde 1 und haben in F1DB 0 Runden, das sind
echte Ausfälle in Runde 1. Nur 2 echte Fehlstellen bei jolpica: Alesi 2001 R15, Alguersuari 2009 R13. Die eine
Ergast-ID ohne Zuordnung ist Sospiri 1997 (nur DNQ, nie gestartet).

**Ära-Muster 1996–2024** (Reglement-Abschnitte):

| Abschnitt | Rennen | Sp. Start→R1 / R1→Ziel / Start→Ziel | raus R1 | Sieger führte nach R1 | Sieger von P4+ | Top 3 von 10+: R1 / danach (n) | Rest von P1–3 danach (n) |
|---|---|---|---|---|---|---|---|
| 1996–2002 | 116 | 0,849 / 0,743 / 0,748 | 5,0 % | 47,4 % | 13,8 % | +2,0 / +2,4 (14) | −2,0 (18) |
| 2003–2009 | 123 | 0,852 / 0,753 / **0,722** | 4,2 % | 52,0 % | **18,7 %** | +1,6 / +3,4 (58) | −1,7 (39) |
| 2010–2016 | 136 | 0,862 / **0,793** / 0,790 | 3,0 % | **63,2 %** | 10,3 % | +1,7 / +4,4 (40) | −1,7 (24) |
| 2017–2021 | 101 | 0,866 / 0,769 / 0,753 | 3,0 % | 57,4 % | 12,9 % | +2,4 / +5,4 (25) | −3,3 (15) |
| 2022–2024 | 68 | **0,896** / 0,762 / 0,739 | 2,5 % | 54,4 % | 16,2 % | +2,2 / +5,2 (22) | −1,9 (16) |

- **Die Startrunde wird geordneter** (Spearman 0,849 → 0,896) und sicherer (raus in R1 5,0 → 2,5 %).
- **Aufholen nach Runde 1 wird leichter:** Ein Spitzenfahrer von hinten gewinnt danach +2,4 Plätze (1996–2002)
  bis +5,4 (2017–21). Passt zeitlich zu DRS (2011) und den Autos ab 2017/2022. Gruppen klein (n 14–58).
- **2003–2009 mischt am stärksten** (Start→Ziel 0,722, Sieger von P4+ 18,7 %), Zeit der Tankstopps und
  Strategie-Rennen. **2010–2016 am geordnetsten** (Mercedes-Jahre, Führender nach R1 siegt 63 %).
- Für das Spiel heißt das: Ein Faktor für „Überholen nach Tempo" wäre ära-abhängig. Vor 1996 gibt es keine
  Rundendaten, dort bleibt nur Start → Ziel aus F1DB.

⚠ **Messfalle Teamdominanz (Nutzer-Hinweis 18.10.2026):** Die Auffälligkeit 2010–2016 („Führender nach R1 siegt
63 %") ist Mercedes/Red Bull, kein Ära-Merkmal. `start-runde1-real.js` gibt jede Ära deshalb zweimal aus: alle
Fahrer und **ohne das Team mit den meisten Siegen der Saison**, mit allen Rängen (Start, R1, Ziel) unter den
verbleibenden Fahrern neu vergeben. Ohne Neuvergabe des Startplatzes zählt P4 hinter zwei Dom-Autos als „von
hinten" (Sieger von P4+ 2010–16 schien 47 % statt richtig 18 %).

| Abschnitt ohne Dom | Sp. Start→Ziel | Sieger führte nach R1 | Sieger von P4+ | Top 3 von 10+ danach (n) |
|---|---|---|---|---|
| 1996–2002 | 0,708 | 47,4 % | 23,3 % | +1,7 (11) |
| 2003–2009 | 0,694 | 58,5 % | 17,1 % | +2,8 (39) |
| 2010–2016 | 0,756 | **45,6 %** (alle 63,2) | 18,4 % | +3,1 (33) |
| 2017–2021 | 0,720 | 63,4 % | 11,9 % | +4,1 (22) |
| 2022–2024 | 0,719 | 60,3 % | 13,2 % | +4,6 (18) |

- Ohne Dom-Team sind die Abschnitte recht gleich geordnet (Start→Ziel 0,69–0,76). Der „Führende siegt"-Wert von
  2010–16 verschwindet ganz. **Echt ära-abhängig bleiben nur zwei Trends:** die Startrunde wird geordneter
  (Start→R1 0,831 → 0,885) und Spitzenfahrer holen nach R1 mehr auf (+1,7 → +4,6, kleine n).

### 18.10.2026 (7): Verteilung der Platzgewinne – die großen Sprünge fehlen NICHT allgemein

Messung `vakuum-batch.js --alle 1 4 --regen --quali` (v0.9.21.21), Zeile „Gewinn" in `vakuum-saison.js`, je
Dekade alle und ohne das reale Dom-Team (auf beiden Seiten dieselben Autos). Anteil an den Zielankünften, Spiel / real:

| Dekade | ≥ +8 Plätze | ≤ −8 Plätze | |Δ| ≥ 4 | Top 3 von P10+: ≥ +8 / Sieg (n real) |
|---|---|---|---|---|
| 1960er | 0,6 / 0,2 | 1,2 / 1,8 | 17,9 / 17,1 | 4,4 / 5,9 · 1,5 / 11,8 (17) |
| 1970er | 1,0 / 0,7 | 1,6 / 3,0 | 22,6 / 25,5 | 5,6 / 0,0 · 3,7 / 2,2 (46) |
| 1980er | 0,6 / 0,2 | 1,1 / 2,4 | 18,5 / 19,0 | 3,0 / 0,0 · 3,0 / 0,0 (27) |
| 1990er | 0,5 / 0,3 | 0,6 / 1,9 | 17,1 / 13,8 | 6,5 / 0,0 · 2,8 / 0,0 (12) |
| 2000er | 1,1 / 1,8 | 1,4 / 2,0 | 22,0 / 20,6 | **19,3 / 33,3 · 0,0 / 12,8** (39) |
| 2010er | 2,3 / 2,5 | 2,2 / 2,6 | 27,1 / 23,0 | 40,3 / 45,5 · **0,0 / 4,5** (44) |
| 2020er | 2,7 / 2,6 | 2,8 / 2,7 | 30,3 / 25,1 | 23,6 / 31,0 · **0,0 / 2,4** (42) |

- **Widerlegt: „Das gleichverteilte Rauschen hat keine Ausreißer."** Große Sprünge nach vorn (≥ +8) sind im Spiel
  so häufig wie real, in jeder Dekade. Große Stürze (≤ −8) sind vor 2000 etwas seltener, mittlere Bewegung
  (|Δ| ≥ 4) eher häufiger.
- **Der Fehler ist eng:** Spitzenfahrer von P10+ kommen ab 2000 seltener weit nach vorn und gewinnen von dort
  **nie** (real 13 Siege 1950–2024, Spiel ≈ 3 je Lauf-Äquivalent). Vor 2000 gewinnt das Spiel dort eher zu oft.
- **Warum stehen Spitzenfahrer real hinten?** Ab 1996 in 19 % wegen Strafversetzung oder ohne Quali-Zeit (Quali-
  Platz ≤ 9, aber Startplatz ≥ 10). Diese Fälle stellen 3 der 10 Siege von hinten. Vor 1996 praktisch nie (1 von 192).
  Im Spiel landet ein Spitzenfahrer fast nur durch schlechte Form hinten, und die Wochenendform bremst ihn dann
  auch im Rennen. Vermutung, nicht gemessen: Es fehlen Gründe für einen schlechten Startplatz, die das Renntempo
  nicht berühren (Strafe, Defekt oder Regen im Quali).

### 18.10.2026 (8): Strafversetzung je Ära – ein modernes Phänomen

`node tests/strafversetzung-real.js` (F1DB, je Start, Indy 500 ausgenommen). F1DB hat dafür eigene Felder:
`gridPenalty` (ab 1996 erfasst, Zahl oder „SFB" = ans Ende), `positionText` „PL" (Boxengasse). Dazu Startplatz ≥ 3
hinter Quali-Platz ohne Strafvermerk und Startplatz ohne Quali-Platz.

| Ära | Strafe | Box | rück ≥ 3 | ohne Quali | **zusammen** | je Fahrer + Saison | Ø Plätze zurück | Top 3: Anteil / Starts / Siege |
|---|---|---|---|---|---|---|---|---|
| 1950–1995 | 0,0 | 0,0 | ≤ 0,3 | ≤ 0,1 | **≤ 0,3 %** | ≤ 0,01 | – | 0 / 1 / 0 |
| 1996–2002 | 0,2 | 0,1 | 0,1 | 0,4 | **0,7 %** | 0,11 | 7,7 | 0,0 % / 0 / 0 |
| 2003–2009 | 3,3 | 0,9 | 0,4 | 0,1 | **4,7 %** | 0,67 | 5,5 | 4,1 % / 15 / 1 |
| 2010–2013 | 5,0 | 0,5 | 0,0 | 1,3 | **6,8 %** | 1,19 | 4,0 | 3,5 % / 8 / 0 |
| 2014–2016 | 8,4 | 1,8 | 0,0 | 1,5 | **11,7 %** | 2,09 | 3,3 | 7,9 % / 14 / 0 |
| 2017–2021 | 10,0 | 0,8 | 0,0 | 0,5 | **11,3 %** | 2,09 | 3,4 | 6,6 % / 20 / 1 |
| 2022–2024 | 5,4 | 2,8 | 0,0 | 1,3 | **9,4 %** | 1,88 | 4,1 | 7,9 % / 16 / 3 |

- **Vor 2003 gibt es praktisch keine Rückversetzungen** (auch nicht als Spur „rück ≥ 3"). Ab 2003 (Motor-Regel,
  Getriebe ab 2008) steigt es, mit der Hybrid-Ära 2014 auf jeden neunten Start.
- Spitzenfahrer trifft es so oft wie alle anderen. Von 74 Starts nach Strafe haben sie 5 gewonnen (6,8 %).
- Die Zählung „Ø Plätze zurück" kennt nur Fälle mit Startplatz-Zahl. Ans Ende gestellte (SFB) und Boxengasse
  fehlen dort, der wahre Mittelwert ist größer.
- Damit erklärt die Strafversetzung nur die **modernen** Siege von hinten (ab 2003). Vor 2000 gewinnt das Spiel
  dort ohnehin eher zu oft (18.10.2026 (7)).

### 18.10.2026 (9): Strafversetzung eingebaut (`ERA_STARTSTRAFE`, `startaufstellungVon`)

**Mechanik:** `startStrafenWuerfeln` setzt nach dem Quali `r.strafe` (Plätze, `'ende'`, `'box'`) mit Rate und
Größe je Ära aus (8). „Ohne Quali-Zeit" ist nicht eingerechnet, das macht `ERA_QUALI_NO_TIME` schon.
`startaufstellungVon(quali, starterIds)` ist die einzige Quelle des Startplatzes (`simulateRace`, Ticker,
Export `startPlatz`). Ohne Strafe gibt sie den Quali-Platz unverändert zurück, vor 2003 und für Altstände ändert
sich also nichts. Pole, Quali-Duell und Fahrerbewertung lesen weiter den Quali-Platz. Geprüft im Spiel: 2005 3,4 %,
2018 11,3 %, 2023 7,9 % der Starts mit Strafe (Ziel 4,2 / 10,8 / 8,2). Ticker-Parität 40/40 und 2005/2018/2023,
`ticker-browser.js` grün.

**A/B** `vakuum-batch.js --alle 1 4 --regen --quali` (vorher = Lauf aus (7)):

| | vorher | mit Strafe | real |
|---|---|---|---|
| Top 3 von P10+ siegt, 2010er / 2020er | 0,0 / 0,0 | **3,7 / 1,6** | 4,5 / 2,4 |
| Top 3 von P10+ siegt, 2000er | 0,0 | 0,0 | 12,8 (n 39) |
| Top 3 von P10+ ≥ +8 Plätze, 2000er / 2010er / 2020er | 19 / 40 / 24 | 34 / 55 / 39 | 33 / 46 / 31 |
| ≥ +8 Plätze alle, 2010er / 2020er | 2,3 / 2,7 | **3,6 / 4,0** | 2,5 / 2,6 |
| |Δ| ≥ 4 alle, 2010er / 2020er | 27,1 / 30,3 | **29,8 / 34,4** | 23,0 / 25,1 |
| Spearman Start→Ziel trocken (alle Jahre) | 0,741 | 0,722 | 0,733 |
| Punktefahrer Ø|Diff| / ± | 1,92 / +0,52 | 1,88 / +0,45 | – |

- **Siege von hinten in den 2010ern/2020ern jetzt fast real.** In den 2000ern bleibt es bei null (real 5 Siege).
- **Neue Abweichung sichtbar:** Ab 2010 bewegt sich das Feld jetzt zu viel. Das Spiel sortiert nach Tempo strenger
  als real (schon vorher: Top 3 von P10+ +4,9 statt +4,1 Plätze, (6)). Die Strafen geben dem mehr Gelegenheit:
  ein bestrafter schneller Fahrer fährt im Spiel zuverlässig nach vorn, real nicht immer.

### 18.10.2026 (10): Größerer Startplatz-Bonus nur trocken – NEGATIVERGEBNIS

Versuch gegen die zu starke Bewegung ab 2010 aus (9): `_GRID_K` trocken 10 bzw. 12, nass weiter 8.
`vakuum-batch.js --alle 1 4 --regen --quali`, v0.9.21.22:

| | `_GRID_K` 8 | trocken 10 | trocken 12 | real |
|---|---|---|---|---|
| Spearman Start→Ziel trocken | 0,722 | 0,749 | **0,765** | 0,733 |
| |Δ| ≥ 4, 2010er / 2020er | 29,8 / 34,4 | 28,3 / 30,4 | 28,0 / 29,6 | 23,0 / 25,1 |
| |Δ| ≥ 4, 1960er / 1970er | 17,0 / 22,3 | 15,5 / 20,8 | **13,4 / 18,3** | 17,1 / 25,5 |
| Top 3 von P10+: Plätze gewonnen | +5,51 | +5,51 | +5,27 | +4,08 |
| Top 3 von P10+ siegt, 2010er | 3,7 | 1,3 | 0,8 | 4,5 |
| Punktefahrer Ø|Diff| | 1,88 | 1,79 | 1,73 | – |

- **Der Startplatz-Bonus ist der falsche Hebel.** Er macht trockene Rennen insgesamt geordneter und nimmt die
  gerade gewonnenen Siege von hinten wieder weg. Was ab 2010 zu viel ist, bleibt fast gleich (28 statt 23 %), und
  Spitzenfahrer holen von hinten genauso viel auf (+5,5). Vor 2000 bewegt sich das Feld dann zu wenig.
- Grund: Der Bonus verschiebt alle gleich. Das Zuviel ab 2010 sitzt aber in der Tempo-Sortierung (großer
  Abstand zwischen den Autos, kleines Rauschen), nicht im Gewicht des Startplatzes.
- Zurück auf 8. Nicht wieder versuchen, auch nicht nur trocken.

### 18.10.2026 (11): Wo das Zuviel an Bewegung sitzt – Plätze gewonnen je Pace-Gruppe und Dekade

`vakuum-batch.js --alle 1 4 --regen --quali` (v0.9.21.22, `_GRID_K` 8), neue Tabelle „Plätze gewonnen je
Pace-Gruppe und Dekade". Ø Plätze unter den Zielankünften, Spiel / real:

| Dekade | Top 3 von 10+ | Top 3 von P1–3 | 4–8 von 10+ | 4–8 von P1–3 | Rest von P1–3 | Rest von 4–9 |
|---|---|---|---|---|---|---|
| 1960er | +2,5 / +1,9 | −0,3 / −1,3 | +2,0 / +1,7 | −0,5 / −1,9 | −2,7 / −2,7 | −1,4 / −1,5 |
| 1970er | +4,0 / +1,4 | −0,3 / −1,3 | +2,9 / +1,4 | −0,6 / −1,5 | −3,5 / −3,4 | −2,2 / −1,8 |
| 1980er | +3,2 / +1,3 | −0,1 / −0,9 | +2,7 / +1,5 | −0,8 / −1,9 | −3,3 / −3,6 | −2,4 / −1,2 |
| 1990er | +4,3 / +2,3 | −0,2 / −0,6 | +2,8 / +1,3 | −0,5 / −1,4 | −3,1 / −2,1 | −2,3 / −1,3 |
| 2000er | +6,7 / +5,5 | −0,3 / −0,7 | +3,3 / +2,4 | −0,9 / −1,6 | −3,9 / −2,4 | −2,7 / −1,7 |
| 2010er | +9,0 / +7,6 | −0,3 / −0,6 | +4,8 / +2,5 | −1,0 / −1,6 | −4,6 / −3,3 | −3,4 / −2,2 |
| 2020er | +7,1 / +5,4 | −0,4 / −1,3 | +4,8 / +3,3 | −0,6 / −1,3 | −5,7 / −2,8 | −3,6 / −2,3 |

- **Das Muster gilt in allen Dekaden, nicht nur ab 2010.** Ab 2010 fällt es nur stärker auf, weil die Strafen
  mehr schnelle Fahrer nach hinten bringen.
- **Schnelle Fahrer von hinten** holen im Spiel 1–2,6 Plätze zu viel auf.
- **Wer vorn startet, verliert im Spiel zu wenig**, auch der Schnelle: Top 3 von vorn −0,3 statt −0,6 bis −1,3,
  Pace 4–8 von vorn −0,5 bis −1,0 statt −1,3 bis −1,9. Real verliert man von vorn öfter Plätze (schlechter Start,
  Strategie, Zwischenfall ohne Ausfall).
- **Langsame von vorn** fallen ab 2000 zu stark zurück (2020er −5,7 statt −2,8). Vor 2000 passt es.
- Deutung: Das Spiel sortiert zu verlässlich nach Leistung. Real ist das Rennergebnis um die Leistung herum
  breiter gestreut, in beide Richtungen. Das spricht für mehr Rennrauschen, gegengehalten durch einen größeren
  Startplatz-Bonus, damit die Gesamtordnung (Spearman) bleibt. Gemessen in (12): bringt wenig.

### 18.10.2026 (12): Mehr Rennrauschen + größerer Startplatz-Bonus – NEGATIVERGEBNIS

Rauschen `_halfVar` × 1,3 mit `_GRID_K` 11 und × 1,5 mit 13, sonst wie (11). Die Wochenendform bleibt ±4,
das übrige Rauschen wächst entsprechend.

| | Ausgang (×1, K 8) | ×1,3 / K 11 | ×1,5 / K 13 | real |
|---|---|---|---|---|
| Spearman trocken / teilw. / durchg. | 0,722 / 0,692 / 0,724 | 0,739 / 0,712 / 0,740 | 0,750 / 0,706 / 0,745 | 0,733 / 0,643 / 0,683 |
| Punktefahrer Ø|Diff| / ± | 1,65 / +0,48 | 1,93 / **+0,86** | 1,73 / **+1,00** | – |
| Top 3 von 10+, 2000er / 2010er / 2020er | +6,7 / +9,0 / +7,1 | +5,1 / +7,9 / +7,0 | +5,3 / +8,0 / +6,0 | +5,5 / +7,6 / +5,4 |
| Top 3 von P1–3, 1970er / 2020er | −0,3 / −0,4 | −0,3 / −0,5 | −0,3 / −0,5 | −1,3 / −1,3 |
| Pace 4–8 von P1–3, 1980er / 2010er | −0,8 / −1,0 | −0,8 / −1,0 | −0,8 / −0,9 | −1,9 / −1,6 |
| Rest von P1–3, 2020er | −5,7 | −4,9 | −4,7 | −2,8 |
| |Δ| ≥ 4, 2010er / 2020er | 29,5 / 32,3 | 28,9 / 31,8 | 28,8 / 30,9 | 23,0 / 25,1 |

- Schnelle Fahrer von hinten kommen ab 2000 näher an real, sonst bewegt sich wenig. **Wer vorn startet, verliert
  weiter zu wenig** (−0,3 statt −1,3), daran ändert keins der Paare etwas. Dafür werden nasse Rennen noch
  geordneter und es punkten zu viele Fahrer (± +0,48 → +1,00).
- Grund: Symmetrisches Rauschen und ein größerer Bonus heben sich für den Schnellen vorn auf. Sein Vorsprung aus
  Leistung + Startplatz ist so groß, dass ihn gleichverteiltes Rauschen kaum Plätze kostet. Real kostet ihn ein
  schlechter Start oder Boxenstopp Plätze, unabhängig von seinem Vorsprung.
- Nicht übernommen, `index.html` unverändert (Sweep-Skript stellt zurück). Rauschen der Laufwiederholung zum
  Vergleich: dieselbe Version maß Punktefahrer einmal 1,88, einmal 1,65, Siege von hinten 2000er 0,0 / 4,2 %.

### 18.10.2026 (13): Zwischenfall mit PLATZVERLUST statt Leistungsverlust

Nach der Sortierung in `simulateRace` (hinter dem Boxenstopp-Effekt) fällt jeder Zielankömmling mit
Wahrscheinlichkeit p um 1 bis max Plätze zurück, gleichverteilt. Anders als der Zwischenfall aus (2) kostet das
**Plätze**, nicht Leistungspunkte, und trifft damit auch den, der weit vorn liegt. Messung wie (11):

| | Ausgang | p 0,10 / max 6 | p 0,20 / 6 | p 0,15 / 10 | **p 0,10 / 6 + `_GRID_K` trocken 11** | real |
|---|---|---|---|---|---|---|
| Spearman trocken | 0,722 | 0,696 | 0,663 | 0,644 | **0,725** | 0,733 |
| Spearman teilw. / durchg. nass | 0,692 / 0,724 | 0,661 / 0,674 | 0,640 / 0,645 | 0,605 / 0,616 | **0,668 / 0,675** | 0,643 / 0,683 |
| Top 3 von P1–3, 1970er / 2020er | −0,3 / −0,4 | −0,6 / −0,6 | −0,7 / −0,7 | −0,9 / −1,1 | −0,5 / −0,6 | −1,3 / −1,3 |
| Top 3 von 10+, 2010er / 2020er | +9,0 / +7,1 | +8,3 / +7,1 | +8,7 / +7,4 | +8,1 / +7,3 | **+8,0 / +6,6** | +7,6 / +5,4 |
| Dominator im Ziel P4+ | 9,6 % | 14,5 | 20,2 | 17,4 | 14,4 | 20,8 |
| |Δ| ≥ 4, 2010er / 2020er | 29,5 / 32,3 | 32,0 / 33,2 | 33,6 / 36,0 | 33,8 / 36,0 | 30,3 / 32,4 | 23,0 / 25,1 |
| Punktefahrer Ø|Diff| / ± | 1,65 / +0,48 | 1,96 / +1,01 | 1,98 / +1,14 | 2,14 / +1,72 | **2,09 / +1,04** | – |

- **Wirkt, wo nichts anderes gewirkt hat:** Wer vorn startet, verliert mehr Plätze, der Dominator kommt öfter auf
  P4+ (offen seit 18.10. (3)), nasse Rennen werden zum ersten Mal so gemischt wie real.
- Allein macht er trockene Rennen zu unordentlich. Mit Startplatz-Bonus 11 nur trocken stimmt die Ordnung wieder
  (0,725), nass bleibt beim Bonus 8.
- **Preis in jeder Variante:** Es punkten zu viele Fahrer (± +0,48 → +1,0 bis +1,7, über dem Laufrauschen von
  ±0,2). Wer zurückfällt, macht Platz für einen, der sonst keine Punkte holt.
- Die zu große Bewegung ab 2010 (|Δ| ≥ 4) bleibt, der Zwischenfall erhöht sie leicht.

**Variante „Punkte bleiben":** Wer in den Punkten liegt, fällt durch den Zwischenfall höchstens bis auf den
letzten Punkteplatz. Die Menge der Punktefahrer bleibt gleich, nur die Reihenfolge darin ändert sich. Jeweils mit
`_GRID_K` trocken 11:

| | Ausgang | p 0,10 | p 0,20 | real |
|---|---|---|---|---|
| Punktefahrer Ø|Diff| / ± | 1,65 / +0,48 | **1,73 / +0,42** | 1,82 / +0,59 | – |
| Spearman trocken | 0,722 | **0,731** | 0,711 | 0,733 |
| Spearman teilw. / durchg. nass | 0,692 / 0,724 | 0,669 / 0,702 | **0,657 / 0,675** | 0,643 / 0,683 |
| Top 3 von P1–3, 1970er / 2020er | −0,3 / −0,4 | −0,5 / −0,6 | −0,7 / −0,9 | −1,3 / −1,3 |
| Top 3 von 10+, 2000er / 2010er / 2020er | +6,7 / +9,0 / +7,1 | +5,5 / +8,0 / +6,6 | +5,7 / +8,2 / +7,0 | +5,5 / +7,6 / +5,4 |
| Dominator im Ziel P4+ | 9,6 % | 15,1 | **20,2** | 20,8 |
| Sieg ab P10 trocken | 1,1 % | 0,9 | 1,8 | 2,8 |

- **Die Punktefahrer bleiben jetzt im Laufrauschen** (±0,2), der Preis aus der ersten Variante ist weg.
- p 0,10 trifft trocken genau, p 0,20 trifft nass und den Dominator, ist trocken etwas zu unordentlich.
- **Gewählt (Nutzer 18.10.2026): p 0,20, max 6, `_GRID_K` trocken 11 / nass 8.** Konstante `PLATZVERLUST`.
  Ticker-Parität 40/40 und 2018, `ticker-browser.js` 1965/2018 grün.
- ▶ Offen bleibt: Ab 2010 bewegt sich das Feld zu viel (|Δ| ≥ 4 30,6 / 33,9 statt 23,0 / 25,1 %), langsame
  Fahrer von vorn fallen ab 2000 zu stark zurück, trocken siegt man von P10+ seltener als real (1,8 statt 2,8 %).

### 18.10.2026 (14): Ausfallrunde – real früh bei Unfällen, Technik übers Rennen verteilt

`node tests/ausfallrunde-real.js`: F1DB race-results `laps` (vollendete Runden) durch races `laps`, nur „DNF",
Indy 500 ausgenommen. **Erfasst bei 96,7 % (1950er) bzw. 99,9–100 % (ab 1960) aller Ausfälle.**

| Ära | Ausfall in Runde 1: Unfall / Technik | Median der Distanz: Unfall / Technik | nach 90 % |
|---|---|---|---|
| 1950er | 16,3 / 3,8 % | 23 / 29 % | 1,6 % |
| 1970er | 18,8 / 2,5 % | 21 / 38 % | 0,0 % |
| 1990er | 21,1 / 3,8 % | 25 / 44 % | 0,0 % |
| 2010er | 33,8 / 1,2 % | 14 / 44 % | 0,0 % |
| 2020er | 35,0 / 0,0 % | 8 / 47 % | 0,0 % |

- **Unfälle passieren früh**, und immer früher: in den 2020ern jeder dritte in Runde 1. Technik fällt über das
  Rennen verteilt aus, eher in der zweiten Hälfte. Nach 90 % der Distanz fällt praktisch niemand aus (wer 90 %
  fährt, wird gewertet), deshalb ab 1970 0,0.
- **Eingebaut im Ticker** (`ausfallRundeWuerfeln`, `AUSFALLRUNDE_VERTEILUNG`, Zehntel je Dekade aus der vollen
  Tabelle des Werkzeugs). Vorher gleichverteilt zwischen Runde 1 und der vorletzten. Reine Darstellung: ob jemand
  ausfällt, steht in `simulateRace` fest. Todesfall zählt als Unfall. Gezogene Verteilung gegen die Tabelle
  geprüft (100 000 Züge, Abweichung ≤ 0,4 Pp), Ticker-Parität 40/40, `ticker-browser.js` 1965/2018 grün.

**Darstellung der Strafversetzung (19.10.2026, Nutzer-Hinweis: „das Spiel kennt keine Darstellung der Grid-Strafe"):**
Ticker meldet nach der Startmeldung jede Strafe (`LIVE_COMMENTARY.grid_penalty`, Grund aus `strafeGrund` passend zur
Regel der Zeit), das Rennfenster zeigt in der Ergebnisliste „Start P18 · +10" bzw. „· Boxengasse" hinter dem Namen.
Im Browser geprüft (2018, Rennen 1: Magnussen Quali P18 → Boxengasse P20, Meldung und Hinweis da, keine
Skriptfehler). ⚠ Messfalle: der Ticker-Feed hält nur 20 Meldungen — wer die Startmeldungen am Rennende sucht,
findet sie nicht mehr.

### 19.10.2026: Kleineres Quali-Rauschen – wirkt kaum, weil die Wochenendform das Quali bestimmt

Vermutung: Das Quali streut zu stark, das Rennen korrigiert es → zu viel Bewegung, schnelle Fahrer holen von
hinten zu viel auf, langsame fallen von vorn zu stark zurück. Test: das ÜBRIGE Quali-Rauschen (ohne Wochenendform)
× 0,75 bzw. × 0,6, `_GRID_K` trocken zurück auf 8. Ausgang = v0.9.21.24 (Zwischenfall 20 %, `_GRID_K` trocken 11).

| | Ausgang | × 0,75 | × 0,6 | real |
|---|---|---|---|---|
| Spearman trocken / teilw. / durchg. | 0,711 / 0,657 / 0,675 | 0,697 / 0,671 / 0,698 | 0,706 / 0,690 / 0,701 | 0,733 / 0,643 / 0,683 |
| Top 3 von 10+, 1970er / 2010er | +3,8 / +8,2 | +3,9 / +8,8 | +3,9 / +8,8 | +1,4 / +7,6 |
| Rest von P1–3, 2010er / 2020er | −4,1 / −4,9 | −5,1 / −4,8 | −4,3 / −5,2 | −3,3 / −2,8 |
| |Δ| ≥ 4, 2010er / 2020er | 30,6 / 33,9 | 32,5 / 34,8 | 31,6 / 33,8 | 23,0 / 25,1 |
| Punktefahrer Ø|Diff| / ± | 1,82 / +0,59 | 1,76 / +0,40 | 1,89 / +0,50 | – |

- **Keine Wirkung auf die drei Abweichungen.** Grund: Das Quali-Rauschen ist zum größten Teil Wochenendform.
  Bei `_qHalfVar` ≈ 9,6 (Konstanz 80) ist der Formanteil 8, das übrige nur 5,3 (rest² + form² = gesamt²).
  × 0,6 senkt die Gesamtstreuung damit nur von 9,6 auf 8,6.
- **Neue Vermutung:** Die Form geht mit ±8 ins Quali, aber nur mit ±4 ins Rennen. Ein Fahrer mit schlechter Form
  steht also zu weit hinten für sein Renntempo und fährt im Rennen nach vorn, umgekehrt fällt einer mit guter
  Form zurück. Dieses Verhältnis 2 : 1 erzeugt die Korrektur. Nicht gemessen.
- Nicht übernommen, `index.html` unverändert.

**Nachmessung Formverhältnis** (Rennen-Form fest ±4, Quali-Form 8 → 6 → 4; Rennen 6/8 ginge nicht, das
Rennrauschen konstanter Fahrer ist nur ±4..6):

| | Q 8 / R 4 (Ausgang) | Q 6 / R 4 | Q 4 / R 4 | real |
|---|---|---|---|---|
| Spearman trocken / teilw. / durchg. | 0,711 / 0,657 / 0,675 | 0,700 / 0,655 / 0,643 | 0,678 / 0,604 / 0,637 | 0,733 / 0,643 / 0,683 |
| Top 3 von 10+, 1970er / 2010er | +3,8 / +8,2 | +3,7 / +8,5 | +4,5 / +8,4 | +1,4 / +7,6 |
| Rest von P1–3, 2020er | −4,9 | −5,0 | −5,1 | −2,8 |
| |Δ| ≥ 4, 2010er / 2020er | 30,6 / 33,9 | 32,8 / 33,9 | 34,1 / 35,9 | 23,0 / 25,1 |
| Punktefahrer Ø|Diff| / ± | 1,82 / +0,59 | 1,81 / +0,46 | 1,69 / +0,49 | – |

- **Auch das Formverhältnis bewegt die drei Abweichungen nicht.** Weniger geteilte Form macht nur alles
  unordentlicher. Damit haben vier Hebel (Startplatz-Bonus, Rennrauschen, Quali-Rauschen, Formverhältnis) die
  Pace-Gruppen-Zeilen kaum verändert.
- **Verdacht Messfalle (nicht geprüft):** Die Pace-Gruppen kommen aus `PACE_RATINGS`. Im Vakuum-Lauf IST das die
  Pace der Spielfahrer, real ist es nur eine Schätzung der wahren Pace mit Fehler. Eine Gruppierung nach einer
  verrauschten Größe schwächt real jeden Zusammenhang ab (Regressionsverdünnung): „schnelle" Fahrer sind real zum
  Teil gar nicht so schnell und holen deshalb weniger auf. Das Spiel kann diese Lücke durch keinen Hebel schließen.
  Die Zeile |Δ| ≥ 4 (ohne Pace-Gruppen) wäre davon nicht betroffen, sie bleibt eine echte Abweichung ab 2010.

**Gegenprobe (19.10.2026):** Gruppen nach **Ø Startplatz der Saison**, je Seite aus den eigenen Startplätzen (Spiel:
eigenes Quali, real: echtes Grid), also auf beiden Seiten gleich ungenau. Zeile „Gegenprobe" in `vakuum-batch.js`.
Plätze gewonnen, Spiel / real:

| Dekade | Top 3 von P1–3 | 4–8 von 10+ | 4–8 von P1–3 | Rest von P1–3 | Rest von 4–9 |
|---|---|---|---|---|---|
| 1970er | −0,8 / −1,6 | +1,5 / +0,8 | −1,9 / −2,0 | −2,7 / −2,4 | −1,5 / −1,3 |
| 1980er | −0,9 / −1,2 | +1,9 / +0,9 | −1,2 / −2,4 | −2,9 / −3,0 | −1,6 / −1,1 |
| 2000er | −0,8 / −0,7 | +2,6 / +2,7 | −1,5 / −2,2 | **−3,7 / −1,5** | −2,2 / −1,8 |
| 2010er | −0,8 / −0,9 | +4,1 / +3,2 | −1,5 / −1,1 | −3,7 / −3,4 | −2,7 / −2,0 |
| 2020er | −1,2 / −1,1 | **+4,6 / +2,2** | −2,1 / −2,0 | **−4,8 / −2,1** | −2,7 / −1,9 |

(„Top 3 von 10+" hat nach Startplatz-Gruppen kaum Fälle, nicht auswertbar.)

- **Zum Teil Messfalle, bestätigt:** Mit gleich ungenauer Einteilung verschwindet ab 2000 die Abweichung „wer vorn
  startet, verliert zu wenig" (Top 3 und 4–8 von vorn treffen). Vor 2000 bleibt sie kleiner bestehen.
- **Echt bleiben:** Langsame von vorn fallen ab 2000 zu stark zurück (2020er −4,8 statt −2,1), Mittelfeld von
  hinten holt zu viel auf (2020er +4,6 statt +2,2). Beides passt zu |Δ| ≥ 4 ab 2010 (30–34 statt 23–25 %).
- **Regel:** Pace-Gruppen aus `PACE_RATINGS` taugen für Spiel-gegen-real-Vergleiche nur mit dieser Gegenprobe.
  Das Spiel kennt die Pace exakt, real ist sie geschätzt.

### 19.10.2026 (2): Kleinere Auto-Abstände ab 2000 (`ERA_TEAM_SPREAD`) – NEGATIVERGEBNIS

`ERA_TEAM_SPREAD` ab 2000 × 0,8 (18/21/18) und × 0,65 (14/17/14), sonst v0.9.21.24. Gegenprobe nach Ø Startplatz:

| | Ausgang (22/26/22) | × 0,8 | × 0,65 | real |
|---|---|---|---|---|
| Rest von P1–3, 2000er / 2020er | −3,7 / −4,8 | −3,7 / −5,0 | **−4,8 / −6,1** | −1,5 / −2,1 |
| 4–8 von 10+, 2020er | +4,6 | +4,3 | +4,4 | +2,2 |
| |Δ| ≥ 4, 2010er / 2020er | 30,9 / 33,5 | 32,0 / 33,9 | 32,5 / 34,6 | 23,0 / 25,1 |
| Punkteanteil starkes Drittel Spiel − real | −2,2 | −2,7 | −3,1 | – |
| Punktefahrer Ø|Diff| | 1,82 | 1,85 | 1,97 | – |

- Kleinere Abstände machen es eher schlechter: Langsame von vorn fallen noch stärker zurück, das Feld bewegt
  sich mehr, das starke Drittel verliert Punkte. Bleibt bei 22/26/22.
- **Fünf Hebel ohne Wirkung** auf die echte Restabweichung (Startplatz-Bonus, Rennrauschen, Quali-Rauschen ohne
  Form, Formverhältnis, Auto-Abstände).

### 19.10.2026 (3): Gesamtes Quali-Rauschen ab 2000 kleiner – kleine, gleichgerichtete Besserung

Quali-Rauschen INSGESAMT (Wochenendform-Anteil + übriges) ab 2000 × f, vor 2000 unverändert, Rennen-Form ±4:

| | Ausgang | f 0,75 | f 0,6 | real |
|---|---|---|---|---|
| Spearman trocken / teilw. / durchg. (alle Jahre) | 0,710 / 0,655 / 0,667 | 0,722 / 0,662 / 0,675 | 0,724 / 0,665 / 0,663 | 0,733 / 0,643 / 0,683 |
| |Δ| ≥ 4, 2000er / 2010er / 2020er | 24,7 / 30,9 / 33,5 | 23,5 / 29,5 / 31,7 | **21,4 / 29,1 / 31,1** | 20,6 / 23,0 / 25,1 |
| Gegenprobe Rest von P1–3, 2000er / 2010er | −3,7 / −3,7 | −4,3 / −4,3 | −3,3 / −4,5 | −1,5 / −3,4 |
| Gegenprobe 4–8 von 10+, 2010er / 2020er | +4,1 / +4,6 | +4,2 / +4,8 | +5,1 / +5,2 | +3,2 / +2,2 |
| Punktefahrer Ø|Diff| / ± | 1,82 / +0,64 | 1,71 / +0,47 | **1,73 / +0,16** | – |
| Punkteanteil starkes Drittel Spiel − real | −2,2 | −1,9 | −2,0 | – |

- Trocken etwas geordneter (Richtung real), die Bewegung ab 2000 sinkt um 1–3 Pp (2000er mit f 0,6 auf real),
  die Punktefahrer-Abweichung wird kleiner. Nass unverändert.
- Die zwei echten Restabweichungen (Langsame von vorn, Mittelfeld von hinten) bewegen sich kaum. Ab 2010 bleibt
  das Feld zu beweglich (29–31 statt 23–25 %).
- **Übernommen (Nutzer 19.10.2026): `ERA_QUALI_STREUUNG` = { 1950: 1, 2000: 0,6 }.** Ticker-Parität 40/40 und 2018,
  `ticker-browser.js` 1965/2018 grün.
- ▶ **Thema pausiert.** Offen und dokumentiert: ab 2010 zu viel Bewegung, Langsame von vorn fallen zu stark zurück,
  Mittelfeld von hinten holt zu viel auf. Sechs Hebel geprüft, siehe 18.10.2026 (10)–(13) und 19.10.2026 (1)–(3).

### 19.10.2026 (4): Strafversetzung – Verteilung in der Saison (Nutzer-Frage)

`node tests/strafversetzung-real.js` (Abschnitt „Verteilung in der Saison"), Strafe = `gridPenalty` oder Boxengasse:

| | 1. Fünftel | 2. | 3. | 4. | 5. | nach Unfall im Rennen davor / sonst |
|---|---|---|---|---|---|---|
| 2003–2013 | 4,5 % | 4,6 | 4,0 | 5,3 | 5,3 | **8,7 / 4,4 %** |
| 2014–2024 | **5,5 %** | 10,2 | 10,7 | **13,1** | 10,4 | **16,4 / 9,7 %** |

Strafen je Fahrer und Saison: 2003–13 0 = 53 %, 1 = 28, 2 = 12, 3+ = 6 (Ø 0,73) · 2014–24 0 = 18 %, 1 = 29, 2 = 24,
3+ = 30 (Ø 1,84).

- **Nutzer-Vermutung bestätigt, ab 2014:** Im ersten Saisonfünftel halb so viele Strafen wie danach (Kontingent an
  Power-Unit-Teilen ist erst aufgebraucht). Höhepunkt im vierten Fünftel. 2003–13 (Motor muss X Rennen halten)
  über die Saison flach.
- **Nach einem Unfall im Rennen davor knapp doppelt so oft** (2003–13 × 2,0, ab 2014 × 1,7).
- Je Fahrer und Saison ab 2014 fast genau Poisson (Ø 1,84 → 16 / 29 / 27 / 28 %), 2003–13 etwas breiter (manche
  Fahrer/Teams öfter betroffen).
- Im Spiel war die Rate bis v0.9.21.25 in jedem Rennen gleich und ohne Unfall-Bezug.

**Nachmessung je Rennnummer und Art** (Nutzer-Einwand: „erstes Fünftel zu grob, im Auftaktrennen wechselt niemand
Teile wegen Abnutzung"). Strafe nach Größe getrennt, % je Start:

| Rennen | 2003–13 sport (3/5) / teile (10+, Ende) / box | 2014–24 sport / teile / box |
|---|---|---|
| 1 | 0,8 / 0,8 / 2,1 | 4,5 / **0,0** / 0,5 |
| 2 | 2,5 / 4,6 / 0,8 | 4,9 / 0,4 / 0,9 |
| 3–4 | 1,9 / 0,4 / 0,8 | 2,7 / 0,7 / 2,2 |
| 5–7 | 2,7 / 1,0 / 1,0 | 4,0 / 1,0 / 2,1 |
| 8–12 | 2,2 / 1,3 / 0,8 | 4,9 / 3,1 / 2,4 |
| 13–17 | 3,0 / 2,1 / 0,5 | 3,8 / **8,6** / 1,7 |
| 18+ | 2,2 / 1,3 / 0,6 | 4,6 / 3,2 / 2,3 |

- Auch im Auftaktrennen gibt es real Strafen, ab 2014 nur sportliche (Bottas 2014/2018 Getriebe nach Quali-Unfall,
  Ricciardo 2018 rote Flagge, Hamilton 2020 und Vettel 2021 gelbe Flaggen). Teile-Strafen erst ab Rennen 2,
  nennenswert ab Rennen 8, Höhepunkt Rennen 13–17.
- **Eingebaut** (`STARTSTRAFE_ARTEN`, `STARTSTRAFE_GROESSE` je Art, `STARTSTRAFE_NACH_UNFALL` 1,8 / 0,95,
  `STARTSTRAFE_AERA_FAKTOR` 2022: 0,76; ersetzt `ERA_STARTSTRAFE`). Ticker-Grund passend zur Art (3/5 Plätze =
  Flagge, Behindern, Getriebe nach Abflug; 10/Ende = Motor/Power Unit).
- **Im Spiel nachgemessen** (ganze Saisons, 2 Läufe je Jahr): 2015–24 Rennen 1 sport 3,0 / teile 0,0 / box 0,0 %,
  Rennen 13–17 4,7 / 8,0 / 2,2 %; je Fahrer und Saison Ø 1,68 (real 1,84, mit 2022–24-Faktor); nach Unfall 14,7 / sonst
  8,9 % (real 16,4 / 9,7). 2005–12 Ø 0,71 (real 0,73). Vakuum-Vollauf unverändert im Rauschen (Spearman trocken 0,726,
  Punktefahrer 1,76 / +0,46). Ticker-Parität 40/40 und 2018, `ticker-browser.js` 1965/2018 grün.

### 19.10.2026 (5): Was kostet eine Strafversetzung im Ziel? Spiel 0,21, real 0,05 Plätze je Startplatz

Bestrafte gegen unbestrafte Fahrer mit gleichem Quali-Platz (Spiel: gleiches Jahr, 2014–24 × 3 Läufe; real: F1DB
2014–24, Dreijahres-Gruppen), Mehrverlust im Ziel unter den Zielankünften:

| | Fälle | Ø zurückversetzt | Ø Mehrverlust im Ziel | je Startplatz (k) |
|---|---|---|---|---|
| Spiel | 1034 | 6,0 | 1,24 | **0,21** (≤5: 0,29 · 6–10: 0,21 · > 10: 0,16) |
| real | 301 | 4,6 | 0,25 | **0,05** |

- Real holen bestrafte Fahrer fast alles wieder auf (neue Teile, freie Strategiewahl, Fahrer meist schnell). Im Spiel
  bleibt ein Fünftel des Verlusts hängen. Passt zur Restabweichung „das Spiel sortiert zu verlässlich" in die
  andere Richtung: hier sortiert es zu WENIG zurück. Kleine Fallzahl real, nicht weiter verfolgt.
- **Eingebaut (Nutzer-Regel „Strafe darf die Bewertung nicht verschlechtern"):** `STRAFE_ZIEL_GUTSCHRIFT` = 0,21,
  `strafeGutschrift(rr, driverId)`. In `_computeDriverSeasonScore` (Zufriedenheit) und `leistungRelativZumAuto`
  zählt der Zielplatz eines bestraften Fahrers um 0,21 × verlorene Startplätze besser. Startplatz zählte schon
  vorher nicht (Bewertung liest den Quali-Platz). Geprüft an 2018: 29 Starts mit Gutschrift, Ø 1,5 Plätze, keine
  ungültigen Werte. ⚠ WM-Punkte (Teil von `leistungRelativZumAuto`) bleiben absolut — Punkte sind Punkte.

### 22.10.2026: Rennverlauf Runde für Runde – real gegen Ticker

**Daten:** Position jedes Fahrers nach jeder Runde, 543 Rennen 1996–2024 (`tests/jolpica-data/runden-YYYY.json`,
1 Rennen unter 5 Runden ausgelassen). Auswertung `node tests/rennverlauf-real.js`, Ticker mit derselben Rechnung
`node tests/rennverlauf-ticker.js 8` (232 Rennen, 8 je Jahr, v0.9.21.27). Gemessen ab Runde 1; die Startrunde steht
in 18.10.2026 (6). „Platzwechsel" = vertauschte Paare zwischen zwei Runden, **inklusive Boxenstopp-Tausch**.

| 1996–2024 | Wechsel/Runde | Führungswechsel | Rennen ohne FW | versch. Führende | Sieger führt endgültig ab | Spearman→Ziel 10 / 50 / 75 / 90 % |
|---|---|---|---|---|---|---|
| real alle | 2,55 | 2,97 | 18,0 % | 2,54 | 49,6 % der Distanz | 0,781 / 0,874 / 0,925 / 0,953 |
| real ohne Dom | 2,22 | 2,96 | 17,9 % | 2,58 | 48,7 % | 0,757 / 0,856 / 0,916 / 0,950 |
| **Ticker** | **1,84** | 3,85 | **40,5 %** | **1,80** | **27,0 %** | 0,760 / **0,907 / 0,976 / 0,997** |

Real je Ära (alle): Wechsel/Runde 1,65 · 2,43 · **3,48** · 2,20 · 2,95 (1996–2002 · 03–09 · 10–16 · 17–21 · 22–24),
ohne Dom 1,43 · 2,02 · 3,10 · 1,96 · 2,55. Ticker flach 1,66–2,08 in jeder Ära.

- **Der Ticker legt das Ergebnis zu früh fest.** Nach drei Vierteln stimmt seine Reihenfolge fast schon (0,976),
  real erst 0,925; real steht der Sieger erst nach der Hälfte fest, im Ticker nach gut einem Viertel. Grund: das
  Rauschen läuft linear gegen null (`index.html` ~20165), die Zielposition wird gleichmäßig angesteuert.
- **Führungswechsel im Ticker sind Flackern, keine Wechsel:** mehr Wechsel (3,85 / 2,97), aber doppelt so oft gar
  keiner (40 / 18 %) und weniger verschiedene Führende (1,80 / 2,54). Das Rauschen tauscht zwei Nachbarn hin und
  her. Real wechseln die Führenden v. a. über Boxenstopps durch.
- **Zu wenig Bewegung insgesamt** (1,84 / 2,55) und kein Ära-Trend; real ist 2010–16 die bewegteste Ära
  (Pirelli-Reifen, DRS, mehrere Stopps), auch ohne Dom.
- **Das Profil über die Distanz passt dagegen schon** (Anteil Platzwechsel je Zehntel, alle Jahre):
  real 9,6 · 12,9 · 16,7 · 17,5 · 12,2 · 10,9 · 9,9 · 5,8 · 2,6 · 1,8 — Ticker 10,3 · 16,4 · 16,8 · 15,8 · 13,6 ·
  10,7 · 7,9 · 5,1 · 3,0 · 0,5. Real liegt der Gipfel etwas später (30–40 %, Boxenfenster), im letzten Zehntel
  passiert real noch dreimal so viel.

⚠ **Messfalle Fahrerliste:** `runden-2016.json` hatte nach dem Download eine leere Fahrerliste (Abfrage achtmal 530,
leere Liste gespeichert und nie neu versucht). Ohne sie fand „ohne Dom" 2016 kein einziges Team (448
Fahrer-Rennen ohne Zuordnung) und ließ Mercedes drin. Skript korrigiert, Liste nachgeladen; `rennverlauf-real.js`
meldet „Fahrer-Rennen ohne Team" in der Kopfzeile — muss leer sein.

### 22.10.2026 (2): Träger Versatz im Ticker statt Rauschen je Runde (eingebaut, `TICKER_VERSATZ`)

Reine Darstellung, Schlussrunde zeigt weiter exakt `plannedResult` (`ticker-paritaet.js --alle 80`: 80/80, Browser
ohne Skriptfehler). Jeder Fahrer trägt einen Versatz in Rängen zu seinem Weg Start → Ziel: AR(1) mit Gedächtnis
`TICKER_VERSATZ_DAUER` = 0,5 der Distanz, ab `TICKER_VERSATZ_SAMMELN_AB` = 0,90 linear eingesammelt, auf P1 nur
`TICKER_VERSATZ_SPITZE` = 0,55 davon (voll ab P8). Stärke je Ära `TICKER_VERSATZ` 1,15 · 1,45 · 1,75 · 1,2 · 1,5
(bis 2002 · 03–09 · 10–16 · 17–21 · ab 22). Vor 1996 keine Rundendaten, erbt 1996–2002 — **Annahme, nicht gemessen.**

Messung `rennverlauf-ticker.js 12` (348 Rennen) gegen real alle:

| 1996–2024 | Wechsel/Rd | Führ.wechsel | ohne FW | Führende | Sieger führt ab | Spearman→Ziel 50 / 75 / 90 % |
|---|---|---|---|---|---|---|
| real | 2,55 | 2,97 | 18,0 % | 2,54 | 49,6 % | 0,874 / 0,925 / 0,953 |
| Ticker vorher | 1,84 | 3,85 | 40,5 % | 1,80 | 27,0 % | 0,907 / 0,976 / 0,997 |
| **Ticker jetzt** | **2,51** | 4,16 | **19,5 %** | 2,22 | 54,5 % | **0,880 / 0,939 / 0,963** |

Wechsel/Runde je Ära jetzt / real: 1,70/1,65 · 2,30/2,43 · 3,61/3,48 · 2,15/2,20 · 2,95/2,95.

**Verworfene Einstellungen (Gesamt 1996–2024, alle Ären gleich stark):**
- Stärke 2,0, Gedächtnis 0,08, ohne Spitzenfaktor: 8,5 Wechsel/Rd, 15,8 Führungswechsel, nie ein Rennen ohne. Viel zu
  unruhig — ein Rang Versatz reicht an der Spitze für dauernde Wechsel.
- Gedächtnis 0,15–0,25 bei Stärke 0,8–1,2: Wechsel stimmt (1,95–3,2), aber 4,5–7,7 Führungswechsel. Kurzes
  Gedächtnis = Flackern.
- Spitzenfaktor 0,3–0,4: Spitze zu ruhig (29–36 % ohne Führungswechsel, 1,9–2,1 Führende).
- **Offen:** Führungswechsel bleiben 1,2 zu hoch (Rest-Flackern an der Spitze). Das Profil über die Distanz ist
  flacher als real (real Gipfel bei 20–40 % = Boxenfenster, Ticker gleichmäßig 11–12 %), und im letzten Zehntel
  passieren 5,3 % statt 1,8 % der Wechsel, weil dort eingesammelt wird. Beides wäre Baustein B (Boxenstopp als
  vorübergehender Platzverlust) — Nutzer-Entscheidung, berührt die Regel „Boxenstopps kosten keine Zeit".

### 22.10.2026 (3): Startrunde im Ticker (eingebaut, `TICKER_STARTRUNDE`, `TICKER_STARTRUNDE_WEG`)

Nach (2) stand im Ticker nach Runde 1 noch jeder auf seinem Startplatz: Spearman Start → R1 **0,996–0,998**
in jeder Ära, real 0,849 · 0,852 · 0,862 · 0,866 · 0,896 (18.10.2026 (6)). Der Versatz begann bei null und wuchs
langsam. Die Ausfälle in Runde 1 stimmten schon (Ausfallrunde .21.24): 5,5 · 4,4 · 3,1 · 2,9 · 2,4 % / real
5,0 · 4,2 · 3,0 · 3,0 · 2,5 %.

**Eingebaut:** in Runde 1 ein einmaliger Sprung im Versatz (`TICKER_STARTRUNDE` 3,3 · 3,3 · 3,4 · 3,2 · 2,6 Ränge)
plus `TICKER_STARTRUNDE_WEG` = 0,25: ein Viertel des Wegs Start → Ziel passiert schon in der Startrunde.

- **Negativergebnis reiner Sprung:** Sprung 3,0 ohne Wegvorschuss gab Start → R1 0,91, aber Spearman zum Ziel nach
  10 % nur 0,728 (real 0,781). Ein ungerichteter Sprung entfernt die Reihenfolge vom Ziel; real ist die Startrunde
  schon teils gerichtet (Top 3 von P10+ gewinnen dort +2,0 Plätze). Sprung 4,0 + Weg 0,35 überzog (0,744–0,809).
- **Ergebnis** (`rennverlauf-ticker.js 12`, 2022–24 mit 20 je Jahr): Start → R1 0,857 · 0,854 · 0,868 · 0,858 · 0,900;
  übrige Kennzahlen 1996–2024 Wechsel/Rd 2,59 (real 2,55), Führungswechsel 4,40 (2,97), ohne FW 18,1 % (18,0),
  Führende 2,32 (2,54), Sieger führt ab 55,1 % (49,6), Spearman→Ziel 10/50/75/90 % 0,773/0,893/0,942/0,959
  (real 0,781/0,874/0,925/0,953). Parität 80/80, Browser 1965 und 2010 ohne Skriptfehler.
- ⚠ Startrunde vor 1996 erbt 1996–2002 — Annahme, keine Rundendaten.

### 22.10.2026 (4): Boxenstopps im Ticker als Erzählung (eingebaut, `TICKER_STOPPS`, `tickerStoppPlan`)

Regel geändert (CLAUDE.md, Nutzer 22.10.2026): Ein Stopp darf im Verlauf Plätze kosten oder bringen und erzählen,
warum ein Fahrer laut Plan verliert oder gewinnt. Vorher kosteten Stopps „bewusst keine Zeit" und kamen nur bei
`team.strategy > 70`, höchstens einmal.

**Echte Stopps aus F1DB** (`f1db-races-pit-stops.json`, 22 632 Stopps ab 1994):

| Ära | Stopps je Fahrer mit Stopp | Anteil je Zehntel der Distanz, % | Standzeit Median / P90 |
|---|---|---|---|
| 1994–2002 | 1,77 | 3 · 4 · 11 · 20 · 13 · 14 · 24 · 9 · 2 · 0 | 30,3 / 41,6 s |
| 2003–2009 | 2,12 | 4 · 5 · 14 · 17 · 13 · 10 · 16 · 17 · 3 · 1 | 26,3 / 33,8 s |
| 2010–2016 | 2,18 | 6 · 13 · 17 · 13 · 12 · 13 · 13 · 9 · 3 · 1 | 23,3 / 30,3 s |
| 2017–2021 | 1,76 | 15 · 9 · 12 · 14 · 15 · 12 · 11 · 7 · 3 · 3 | 23,9 / 33,9 s |
| 2022–2025 | 1,90 | 9 · 11 · 15 · 13 · 11 · 12 · 13 · 10 · 4 · 3 | 23,7 / 34,5 s |

Vor 1994 keine Daten — **Annahme**: bis 1981 keine geplanten Stopps (nur Reparaturhalt), ab 1982 knapp einer.

**Mechanik:** Stopps je Fahrer nach dieser Tabelle; jeder kostet vorübergehend `TICKER_STOPP_VERLUST` = 2 Ränge,
klingt in 6 % der Distanz ab; 30 % des Wegs Start → Ziel (`TICKER_STOPP_WEG`) passieren als Sprung an den Stopps →
Meldung „langsamer Halt" / „starker Halt" ab 1,5 Plätzen; wer laut Plan ≥ 6 Plätze verliert, bekommt mit 30 % einen
Reparaturhalt. Stoppverlust und Versatz vorn gedämpft (`TICKER_VERSATZ_SPITZE` 0,4), Versatz dafür ×0,9.
UI: Spalte „Stopps" in der Ticker-Tabelle.

| 1996–2024 (`rennverlauf-ticker.js 12`) | real | nur Versatz (3) | **mit Stopps** |
|---|---|---|---|
| Wechsel/Runde | 2,55 | 2,59 | 2,97 |
| Führungswechsel | 2,97 | 4,40 | **3,52** |
| ohne Führungswechsel | 18,0 % | 18,1 % | 24,7 % |
| verschiedene Führende | 2,54 | 2,32 | 2,11 |
| Sieger führt ab | 49,6 % | 55,1 % | **44,7 %** |
| Spearman→Ziel 75 / 90 % | 0,925 / 0,953 | 0,942 / 0,959 | 0,953 / 0,968 |
| Profil 20–30 / 30–40 % | 16,7 / 17,5 | 12,0 / 11,0 | 13,1 / 12,8 |
| letztes Zehntel | 1,8 | 5,4 | **3,8** |

Parität 80/80, Browser 2010 und 1985 ohne Skriptfehler.

**Verworfen (alle mit Zahlen, Gesamt 1996–2024, 8 Rennen je Jahr):**
- Stoppverlust 4 Ränge ungedämpft: 4,50 Wechsel/Rd, 6,45 Führungswechsel, 1,4 % ohne — der Führende verlor bei
  jedem Stopp die Führung.
- Verlust 2,0 + Versatz ×0,7: Wechsel 2,63 und Sieger 51 % gut, aber Spearman 75/90 % 0,961/0,978 (zu früh geordnet).
- `TICKER_STOPP_WEG` 0,15 / 0,10 statt 0,3: ändert die späte Ordnung praktisch nicht (0,952–0,954) — die kommt
  vom Versatz, nicht vom Stopp-Anteil.
- Versatz ×0,8 bei Spitze 0,4: Spitze zu ruhig (30,7 % ohne Führungswechsel, 1,97 Führende).
- **Zielkonflikt bleibt:** Versatz an der Spitze steuert Führungswechsel UND späte Unordnung gleichzeitig. Mehr
  Versatz = späte Ordnung realistisch, aber Flackern vorn; weniger = ruhige Spitze, aber Ergebnis steht zu früh.
  Gewählt: Mitte. Wechsel/Rd je Ära jetzt ~+0,4 über real.
  ⚠ **Teils Messfalle, s. 24.10.2026 (1):** die späte Unordnung real war zum Teil keine.

### 24.10.2026 (1): Ticker – Führung über Stopps, Haltevorsprung, ruhiges Rennende (eingebaut)

⚠ **Messfalle Spearman→Ziel:** `rennverlauf-real.js` zählt als Ankommer jeden mit ≥ 90 % der Siegerrunden. Real
sind das auch Spät-Ausfälle und Überrundete, die nach 90 % ohne einen einzigen Platzwechsel aus der Reihenfolge
fallen; im Ticker gibt es keine Überrundeten. Nur Fahrer über die volle Distanz (`RV_VOLLE_DISTANZ=1`, beide Seiten):
real 1996–2024 Spearman 10/25/50/75/90 % **0,725 / 0,748 / 0,832 / 0,917 / 0,972** statt 0,781 / … / 0,925 / 0,953.
Damit war der Ticker v.21.29 nach 90 % gar nicht zu geordnet (0,970), sondern **in der ersten Hälfte** (0,785 / 0,833
/ 0,907). Der „Zielkonflikt" aus 22.10. (4) war zur Hälfte dieses Artefakt. Ticker gegen real ab jetzt so lesen.

**Eingebaut** (reine Darstellung, `index.html` ~20100–20330):
- `TICKER_STOPP_SPITZE` { 1950: 1,0 · 2010: 0,6 }: Stoppverlust vorn eigen gedämpft, nicht mehr mit dem Versatz
  (0,4). Real wechselt die Führung über die Stopps reihum, in der Tankära bis 2009 am stärksten.
- `TICKER_HALTEN` 0,4 Ränge: Überholen erst mit Vorsprung, Ausgang ist die Vorrunden-Reihenfolge. Nimmt das
  Hin und Her zweier Nachbarn; Schlussrunde liegt einen Rang auseinander und bleibt exakt.
- `TICKER_VERSATZ_RUHE_AB` 0,6: danach immer weniger neuer Versatz (real nach 70 % nur 10 % der Wechsel).
- Einsammeln ab 0,65 statt 0,90, als Kosinus statt linear (linear bzw. quadratisch ballt die Wechsel am Anfang
  der Sammelphase: 80–90 % 6–7 % statt 2,6).
- Versatz × 1,9 (1,98 · 2,49 · 3,00 · 2,05 · 2,57), Spitze 0,3, `TICKER_STOPP_WEG` 0,45, `TICKER_STARTRUNDE_WEG` 0,15.

`RV_VOLLE_DISTANZ=1 rennverlauf-ticker.js 20` (580 Rennen) gegen real, volle Distanz:

| 1996–2024 | real | v.21.29 | **jetzt** |
|---|---|---|---|
| Wechsel/Runde | 2,55 | 2,93 | 2,53 |
| Führungswechsel | 2,97 | 3,44 | **3,03** |
| ohne Führungswechsel | 18,0 % | 24,4 % | **16,0 %** |
| verschiedene Führende | 2,54 | 2,09 | **2,50** |
| Sieger führt ab | 49,6 % | 44,7 % | 50,1 % |
| Spearman→Ziel 10/25/50/75/90 % | 0,725 / 0,748 / 0,832 / 0,917 / 0,972 | 0,785 / 0,833 / 0,907 / 0,953 / 0,970 | 0,741 / 0,778 / 0,853 / 0,929 / 0,994 |
| Profil 70–80 / 80–90 / 90–100 % | 5,8 / 2,6 / 1,8 | 7,0 (80–90) / 3,9 | 6,2 / 4,4 / 0,9 |

Je Ära Führungswechsel jetzt / real: 2,69/2,75 · 3,67/3,80 · 3,59/3,06 · 2,22/2,27 · 2,38/2,68. Rauschen bei 140
Rennen je Ära: ohne FW ±5 Pp (zwei Läufe gleicher Einstellung 27,1 und 16,4 %). Parität 40/40, Browser 1965/2010 grün.

**Verworfen (Gesamt, volle Distanz, 20 je Jahr):**
- Stoppverlust vorn ungedämpft ohne Haltevorsprung: 4,7–5,0 Führungswechsel, 9 % ohne.
- Haltevorsprung 0,6 / 1,0 ohne mehr Versatz: Wechsel/Rd 1,01 / 0,75, bis 39 % ohne Führungswechsel.
- Einsammeln ab 0,8 quadratisch: letztes Zehntel 0,9 %, aber 80–90 % 6,3 %.
- Stoppdämpfung 0,8 in allen Ären: 2010–16 gut, 1996–2009 zu wenige Führungswechsel (Tankära).
- Rest: 90 % steht im Ticker zu fest (0,994 / 0,972), das letzte Zehntel ist zu ruhig (0,9 / 1,8). Gegenläufig zu
  80–90 % (4,4 / 2,6) — wer früher einsammelt, verschiebt die Wechsel nur nach vorn.

### 24.10.2026 (2): Positionsvorteil auf der Strecke in `simulateRace` (eingebaut, `UEBERHOLSCHWELLE`)

Neuer Hebel gegen „ab 2010 zu viel Bewegung" (18.10. (13), sechs Hebel ohne Wirkung): nach der Score-Sortierung
ab Startreihenfolge neu ordnen, getauscht wird nur, wenn der Hintermann um mehr als T Score-Punkte besser ist
(paarweise Überholschwelle statt pauschalem Startplatz-Bonus). Per `SIMCORE_PATCH`, `vakuum-batch.js 2000…2024 2
--regen --quali`, nur ab 2010:

| | Ausgang | T 2 | T 4 | T 4, `_GRID_K` 8 | T 7, K 8 | real |
|---|---|---|---|---|---|---|
| |Δ| ≥ 4, 2000er / 2010er / 2020er | 22,6 / 28,9 / 31,4 | 22,1 / **23,0 / 26,9** | 22,0 / 18,4 / 20,9 | 23,7 / 19,7 / 22,8 | 23,3 / 12,8 / 13,9 | 20,6 / 23,0 / 25,1 |
| ≤ −8 Plätze, 2010er / 2020er | 2,4 / 2,9 | 1,3 / 1,9 | 0,9 / 1,3 | 1,0 / 1,1 | 0,3 / 0,5 | 2,6 / 2,7 |
| Gegenprobe 4–8 von 10+, 2010er / 2020er | +4,6 / +4,3 | +3,7 / +4,0 | +3,7 / +4,2 | +4,1 / +4,5 | +3,2 / +2,8 | +3,2 / +2,2 |
| Rest von P1–3 (Pace), 2020er | −4,6 | −4,4 | −3,6 | −3,6 | −2,1 | −2,8 |
| Spearman Start→Ziel trocken (2000–24) | 0,739 | 0,777 | 0,801 | 0,788 | 0,828 | – |
| Top 3 von P10+ siegt, 2010er / 2020er | 4,2 / 1,0 | 0,0 / 0,0 | 0,0 / 0,9 | 0,0 / 0,0 | 0,0 / 0,0 | 4,5 / 2,4 |

- **Erster Hebel, der |Δ| ≥ 4 ab 2010 trifft** (T 2: 2010er genau real). Preis: große Abstürze (≤ −8) werden halb
  so häufig, Siege von P10+ verschwinden, trockene Rennen werden geordneter.
- Offen: Mittelfeld von hinten (+4,0 statt +2,2) bewegt sich kaum; erst T 7 trifft es, dann ist das Feld starr.

**Eingebaut (Nutzer 24.10.2026): `UEBERHOLSCHWELLE` { 1950: 0, 2010: 3 }, nur trocken und ohne wirksame rote
Flagge** (dort entstehen real die Siege von hinten). Je 4 Läufe 2000–2024, gleiche Rechnung:

| | T 0 (vorher) | T 2 | **T 3** | T 3 + Platzverlust 0,20/10 | T 4 + Platzverlust 0,20/10 | real |
|---|---|---|---|---|---|---|
| |Δ| ≥ 4, 2010er / 2020er | 28,5 / 30,4 | 23,8 / 27,7 | **22,7 / 25,7** | 24,2 / 27,1 | 21,6 / 25,5 | 23,0 / 25,1 |
| ≤ −8 Plätze, 2010er / 2020er | 1,9 / 2,3 | 1,5 / 2,2 | 1,4 / 1,9 | 1,7 / 2,5 | 1,5 / 1,7 | 2,6 / 2,7 |
| Top 3 von P10+ siegt, 2010er / 2020er | 3,7 / 3,8 | 2,5 / 1,0 | 2,8 / 0,9 | 1,6 / 2,0 | 2,8 / 1,4 | 4,5 / 2,4 |
| Spearman Start→Ziel trocken | 0,746 | 0,773 | 0,780 | 0,770 | 0,783 | – |
| Punkteanteil starkes Drittel Spiel − real | −1,54 | −2,25 | −2,31 | −2,48 | −2,93 | – |
| Ø Spearman Saison (Rauschgrenze) | 0,910 (0,913) | 0,898 | 0,906 (0,917) | 0,903 | 0,894 | – |

- **NEGATIVERGEBNIS Ausgleich über `PLATZVERLUST` ab 2010** (Reichweite 6 → 10, p 0,20/0,22): bringt die großen
  Abstürze kaum zurück, weil Punktefahrer höchstens bis zum letzten Punkteplatz fallen (gewollt), treibt |Δ| ≥ 4
  wieder hoch und kostet das starke Drittel Punkte. Nicht übernommen.
- Preis von T 3: Abstürze ≤ −8 etwas seltener als vorher, trockene Rennen geordneter, starkes Drittel −0,8 Pp.
  Siege von hinten liegen im Rauschen (n real 44 / 42 Fälle). Ticker-Parität 40/40, Browser 2018 grün.
- Offen bleibt: Mittelfeld von hinten (Gegenprobe 4–8 von 10+, 2020er +4,7 statt +2,2).

## Disqualifikationen in der Simulation (v0.9.21.73, 08.12.2026)

Bis .72 vergab `simulateRace` nie DSQ, nur die Anzeige echter F1DB-Saisons kannte sie. Jetzt `ERA_DSQ_RATE` (Fahrer je Rennen).

| Dekade | F1DB Rennen | DSQ-Zeilen | je Rennen |
|---|---|---|---|
| 1950 | 74 | 5 | 0,068 |
| 1960 | 99 | 9 | 0,091 |
| 1970 | 144 | 27 | 0,188 |
| 1980 | 156 | 56 (30 ohne Tyrrell 1984) | 0,359 (0,192) |
| 1990 | 162 | 22 | 0,136 |
| 2000 | 174 | 22 | 0,126 |
| 2010 | 198 | 9 | 0,045 |
| 2020 | 154 | 11 | 0,071 |

- Ohne Indy 500. **Messfalle 1980er:** Tyrrell 1984 = 26 DSQ-Zeilen (ganze Saison nachträglich gestrichen), ein Ereignis,
  keine Rate; ohne sie halbiert sich der Wert. Rennen mit DSQ: 78× eine, 35× zwei, 3× drei, 1× vier Zeilen.
- Team-Doppel (beide Wagen eines Teams im selben Rennen): 13 von 122 Ereignissen → `DSQ_TEAM_DOPPEL` 0,11.
- Regel: zufälliger gewerteter Fahrer, Platz und Punkte weg, alle dahinter rücken auf, zählt als Start und `dnf` (Archiv `dsq:1`).
  Ticker fährt ihn auf seinen Straßenplatz (`dsqFahrPos`) und streicht ihn nach der Zielflagge.
- Gemessen (`tests/dsq-rate.js`, 800 Rennen je Stichjahr): 1955 0,054 (Soll 0,068; die Indy-Rennen des Stichjahrs
  zählen im Nenner, dort keine DSQ), 1995 0,124 (0,136), 2022 0,080 (0,071). Je 200 Rennen streut es ±0,03–0,045.
  Ticker zeigte jede DSQ korrekt gestrichen (359 von 359 Rennen mit DSQ), Ticker-Parität 40/40.

## Neuspiel: Saison 1 würfelte Non-WM-Tode mit den Standardwerten (v0.9.21.75, 09.12.2026)

Spielstand des Nutzers (Start 1950, Todes-Realismus **0**, Export 2025_R3): 1950 neun Non-WM-Tode, danach 74 Saisons keiner.
**Eigentliche Ursache: der Nutzer hatte nichts eingestellt.** Der Regler im Neuspiel-Screen übernahm `GAME_STATE.deathRealism`
des laufenden Spiels, und `initFromYear` setzte den Wert ära-abhängig (`ERA_DEATH_RATES > 0 ? 100 : 0`): das Auto-Spiel 2024
ohne Spielstand hatte 0, also stand der Regler auf 0 und 1950 lief mit 0. Jetzt Default immer 100 (Neuspiel, `initFromYear`,
Saison-Start-Fallback); der Realismus ist ein Faktor auf `ERA_DEATH_RATES`, todesfreie Ären regelt die Tabelle.
Zweite Ursache (warum es trotz 0 Tode gab):
Ursache: `startSelectedYear` rief `initFromYear` auf, dort würfelt `rollSeasonNonWMDeaths` mit Default-Realismus 100 und
Default-`simRules`; Vor-Saison-Tode (afterRace 0) traten sofort ein, die übrigen standen terminiert in `pendingNonWMDeaths`.
Die Werte des Neuspiel-Screens kamen erst danach. Jetzt `initFromYear(year, { simRules, deathRealism })`.
- Gegenprobe 30 Neustarts 1950 (sim-core): Realismus 0 → 0 Tode, 0 terminiert; Standard 100 → 105 Tode (13 vor der Saison),
  also ≈ 3,5 je Saison. Neun in einem Jahr war ein oberer Ausreißer, kein zweiter Fehler.
- Folgekette im Spielstand: Henry Banks (Indy-only, Team Maserati) stirbt → `acquireSeatDriver('MAS')` sucht nach der
  Team-Art (Maserati = GP-Team), nicht nach dem Opfer; kein freier echter GP-Fahrer → erfundener Klaus Strauß, fährt
  danach 11 Saisons GP (1950–1960). Ebenso erfunden: Ersatz für Taruffi und Bira (beide `gen-exp`).
- Jetzt: fällt ein Indy-only-Fahrer eines GP-Teams aus (Tod, Entlassung), gibt `acquireSeatDriver` keinen Ersatz; das Cockpit
  kommt erst mit der nächsten realen Indy-Meldung des Teams (Nutzer 09.12.2026). Gegenprobe 25× Banks vor der Saison 1950 tot,
  Saison + Saisonwechsel: 0 Ersatz, 0 erfundene Maserati-Fahrer (ein Vorlauf mit 10 Läufen hatte 2 erfundene bei MAS, nicht
  über Banks — vermutlich andere Ersatzwege, nicht weiter verfolgt).

## Erfundene Fahrer bei Echt-Anteil 100 % (v0.9.21.76, 10.12.2026)

Neu: Warnhinweis in der Übersicht + Protokoll `GAME_STATE.erfundeneFahrer` (Grund aus der Aufrufkette von `generateDriver`).
Stichprobe sim-core, Start 1950, Todes-Realismus 100, je 4 Saisons: Lauf A 11 erfundene Starter in 3 Läufen
(Tod im Rennen 4, Tod außerhalb der WM 5, Entlassung 2), Lauf B 6 (Vertretung 2, Tod im Rennen 2, Entlassung 2).
- **Hauptursache 1950–53: die Top-Team-Regel** (Pool nur mit F1-Starts, 06.12.2026). Bei jedem Fall war kein echter Fahrer
  frei, aber 105–106 echte Pool-Fahrer scheiterten NUR an dieser Regel (Talbot, Maserati, Alfa Romeo gelten 1950 als Top-Team;
  wer noch nie gestartet ist, hat 1950 zwangsläufig keine F1-Starts). Abwerben mitten in der Saison greift selten
  (`POACH_MIDSEASON_CHANCE`), `abwerbbar` war in allen Fällen 0.
- Der Pool 1950 (Start 1950) besteht nur aus Gruppe C „kommend“: 149 echte Fahrer, alle ohne F1-Start. Ex-F1-Fahrer kann es
  1950 nicht geben; Top-Teams gibt es trotzdem (ohne Vorjahr entscheidet der laufende Punktestand, `_istTopTeam`).
- **Messung „wie oft würde Möglichkeit 1 die Regel brechen“** (`tests/top-sperre.js 5 2`, je Startjahr 2 Läufe × 5 Saisons):
  1950–54: 3 erfundene Starter (44 Starts), **alle 3 an der Top-Sperre**, kein Fall „gar kein echter Fahrer“.
  1960, 1970, 1980, 1990, 2000, 2010 (je 10 Saisons): **0**. Rückfallregel bräche die Regel also ≈ 0,3× je Saison, nur in den
  frühen 1950ern; erfundene Fahrer bleiben dann lange (≈ 15 Starts je Fahrer). Nicht gemessen: lange Spiele ab 1950
  (Pool-Zustand Jahrzehnte später anders als bei einem frischen Start im selben Jahr).
- Messfalle: der Weg wird aus `new Error().stack` gelesen (V8 „at name (“, Firefox „name@“). Anonyme Aufrufer liefern
  „Weg nicht zugeordnet“ mit den nächsten zwei Funktionsnamen im Feld `weg`.

### Top-Team-Regel gelockert statt erfunden (v0.9.21.77, 10.12.2026)
Findet ein Top-Team in einem F1DB-Jahr keinen echten Fahrer mit F1-Starts, nimmt `acquireSeatDriver` jetzt einen echten
künftigen Pool-Fahrer (nicht beim Debüt-Ereignis, das in F1DB-Jahren ohnehin ausfällt). Protokoll `GAME_STATE.topLockerungen`,
Anzeige in der Übersicht.
- Erste Fassung „stärkster künftiger“: Alfa/Maserati/Talbot holten 1950 **Moss (real 1951) und Hawthorn (1952)**. Jetzt sortiert
  nach Abstand zum realen Debüt (`HIST_DRIVERS[histId][6]`), dann Pace: zuerst kommen Crossley (real 1950), Moss/Marimón (1951).
- Messfalle: `getF1DebutYear` zählt ein reales Debüt nur VOR dem Spielstart — bei Start 1950 sind auch die echten
  1950-Debütanten für Top-Teams gesperrt, deshalb ist die Sperre 1950 total.
- Erste Fassung ließ auch Debüt-Ereignisse durch die Lockerung (Top-Teams bekamen Debüts, die vorher ausfielen) → `!opts.rookie`.
- Messung `TS_JAHRE=1950,1960 node tests/top-sperre.js 5 4` (je 20 Saisons): 1950–54 **0 erfundene Starter, 3 Lockerungen**
  (≈ 0,15 je Saison; vorher 3 erfundene Starter in 10 Saisons); 1960–64: 0 / 0. Ticker-Parität 40/40.

## Indy-Fahrer nach dem Saisonwechsel verwaist, Maserati-Indy-Cockpit (v0.9.21.78, 10.12.2026)

Real meldeten GP-Teams nur dreimal eigene Indy-Wagen: Maserati 1950 (Webb, Banks, Agabashian) und 1951 (McDowell), Ferrari 1952
(Ascari, Crossover). Prüfung „kommt McDowell 1951 in einem fortgesetzten Spiel?“: **nie** (8 Läufe ab 1950, mit und ohne Banks' Tod).
- Ursache: `startNewSeason` setzt ihn nach den Saisondaten 1951 zu Maserati, `enforceIndyOnlySeats` räumt ihn sofort wieder ab —
  und ließ ihn teamlos im KADER. Der Ghost-Sweep (teamlose → Pool) läuft vorher, `fillIndyEntryList` sucht nur im Pool → die
  ganze Saison unsichtbar. Er war der einzige so verwaiste Indy-Fahrer (Pool 42). Jetzt räumt `enforceIndyOnlySeats` in den Pool.
- Danach fehlte er trotzdem: das Indy-Feld füllte nach Pool-Reihenfolge bis 44. Jetzt zuerst, wer in `SEASON_DATA[jahr].d` steht
  (`DRIVER_STARTS` führt KEINE Indy-Fahrer — Messfalle). Ergebnis 4 Läufe: 4× gemeldet, 1× gestartet (P28), 3× DNQ.
- Indy-Cockpit eines GP-Teams (Nutzer 10.12.2026: „dann nimmt Maserati irgendjemanden aus dem Indy-Pool“): steht in
  `SEASON_DATA[jahr].d` ein Indy-Fahrer bei einem GP-Team, meldet `fillIndyEntryList` dort einen Wagen — der echte Fahrer, wenn
  frei, sonst der erste freie Indy-Pool-Fahrer. Indy-Zeile erkannt über `HIST_NAMES` → `isIndyOnlyDriver` (erste Fassung brauchte
  den Fahrer noch im Spiel → Rückfall griff nie). Betrifft real nur Maserati 1951 in fortgesetzten Spielen (1950 = Startsaison;
  Ferrari 1952 = Ascari, kein Indy-Fahrer → unberührt). Ergebnis: 6/6 McDowell bei Maserati (4× Rennen P7–P30, 2× DNQ);
  ohne McDowell 3/3 Gene Force bei Maserati.
- `tests/indy-500-vs-gp.js`: 4 von 5 Läufen grün, ein Lauf mit 1 Fehlprüfung (nicht wiederholbar, Prüfung nicht notiert).

## Überqualifiziert ist kein K.-o. mehr: Ex-Stammfahrer im Markt (v0.9.21.80, 10.12.2026)

Anlass: Spielstand 2025_R3, Hamilton dreimal Ersatzfahrer. 2018 (33 J., 3 Siege, Score 93) verlängerte McLaren nicht —
das ist die gewollte Alters-Nicht-Verlängerung (`processTeamChanges`, ab Ära-Rücktrittsalter, mit 3 Siegen ≤ 7,5 %).
Danach holte ihn 2019 niemand: Mittelfeld/Hinterbänkler werten mit der Glocke um 78 / 68 — Pace 97 gab Score ~43 / ~13 gegen
~100 für einen passenden Fahrer (schon 06.12.2026 als Engpass benannt, Lauda 1975). Nutzer: „zur Not hätte die Konkurrenz ihn
nehmen können“ (Hill 1997 Arrows). Jetzt: Ex-Stammfahrer (bewertete Saison in den letzten 3 Jahren) verlieren über dem Ziel nur
`UEBERQUAL_STEIGUNG` = 1 je Pace-Punkt statt 3 (Hamilton hinten ~71). Pool-Talente ohne F1-Saison behalten die steile Kurve.

Vergleich Steigung 1 gegen 3 (alt), `tests/markt-abgang.js 1983 8 4`, Zugang zu Stammplätzen (eigenes / anderes Team (Stamm) /
Teilzeit / kein Start), real 1980er aus `markt-real.js --zugang`:

| | Steigung 1 | Steigung 3 (alt) | real 1980er |
|---|---|---|---|
| Team mittel | 47,8 / 27,6 / 8,1 / 16,5 | 51,2 / 23,1 / 10,5 / 15,3 | 54,3 / 25,5 / 7,4 / 12,8 |
| Team schwach | 41,9 / 23,4 / 9,7 / 25,0 | 35,8 / 21,1 / 12,1 / 31,0 | 33,8 / 25,0 / 14,7 / 26,5 |

Schwache Teams holen jetzt mehr Ex-Stammfahrer und weniger Startlose — beides näher an real (n ≈ 250 je Zeile, ±3 Pp.).
- **Negativergebnis / Messfalle `tests/rueckkehr.js`** (neu, Abgang = obere Hälfte ohne Start im Folgejahr): zu wenige Fälle.
  1983×4: Abgänge ohne Karriereende 0,36 (Steigung 1) gegen 0,14 (3), 1995×4: 0,18 gegen 0,35 — die Richtung kippt zwischen den
  Startjahren, ein Fall = 0,04. Für eine Aussage ≥ 10 Läufe nötig (langer Lauf, Nutzer-Terminal).
- **Nachtrag langer Lauf (Nutzer-Terminal, Steigung 1):** zweimal `rueckkehr.js 1983 8 12` (die zweite Datei `r95.txt` enthält
  ebenfalls Start 1983): Abgänge 1,02 / 0,89, Karriereende 0,75 / 0,62, ohne Cockpit 0,27 / 0,27, **zurück 0,12 / 0,12** je Saison
  (alt, 4 Läufe: 0,14 ohne Cockpit, 0,00 zurück; real 1980er 2,00 Abgänge, 0,63 zurück). Rückkehr jetzt vorhanden, aber weiter
  ~⅕ von real — real tragen auch Verletzungs- und Sabbatical-Pausen, die das Spiel nicht kennt.

### Ersatzfahrer-Karussell und reale Rückkehrer (10.12.2026, Messung, kein Fix)
**Nachträglicher Saisoneinstieg** (erstes Rennen > Rennen 1, vorher schon gefahren; `tests/spaeteinstieg.js`, real F1DB ohne
Indy gegen Nutzer-Spielstand 2025_R3, 1950–2024): je Saison real/Spiel 1950er 18,4/22,2 · 60er 16,7/18,5 · 70er 13,8/13,4 ·
80er 4,5/5,2 · 90er 3,2/3,2 · 2000er 1,8/1,3 · 2010er 1,4/1,8 · 2020er 0,7/0,5 — **die Häufigkeit stimmt.**
**Die Personen nicht:** ≥ 3 solche Saisons ab 1980 real 3 Fahrer, alle sieglos (Alliot, de la Rosa, Zonta — Test-/Reservefahrer);
im Spielstand 7, davon 4 Sieger (Alesi 11, Irvine 6, Johansson 2, **Hamilton 44 Siege, 5×**: 2005, 2010, 2020, 2021, 2023).
Vermutete Ursache (ungeprüft): Mid-Season-Ersatz (`acquireSeatDriver`) nimmt den STÄRKSTEN freien Fahrer — oft ein Star aus dem
Pool —, Vertrag nur bis Saisonende, danach nicht verlängert → zurück in den Pool. Real holten Teams ihren Test-/Reservefahrer.

**Reale Rückkehrer 1980–1995** (`tests/rueckkehr-real.js`, gleiche Definition wie `tests/rueckkehr.js`): 6 in 16 Jahren = **0,38
je Saison** — Jones 81→83 (Rücktritt, Comeback), Watson 83→85 (ohne Cockpit, Ersatz für Lauda), Brundle 89→91 (Sportwagen),
Warwick 90→93 (Sportwagen), Prost 91→93 (Sabbatical), Mansell 92→94 (IndyCar, Ersatz bei Williams). Keine Verletzungspause.
⚠ **Messfalle:** der oben (Abschnitt „Abgänge obere Hälfte“) genannte Realwert „1984–91: 2,00 (0,63)“ stammt aus einer anderen
Definition und ist mit `rueckkehr.js` NICHT vergleichbar; gleiche Definition: 0,38. Spiel seit .80: 0,12 (12 Läufe ab 1983).
**Weg 1 umgesetzt (v0.9.21.81): Ersatz mitten in der Saison nach Niveau** (`ERSATZ_NACH_NIVEAU`, gewichtetes Los um 78/68 statt
des Stärksten; Top-Teams unverändert). `tests/ersatz-niveau.js` je 4 Läufe × 8 Saisons, alt → neu, real gleiches Fenster:

| Start | Späteinstiege je Saison | Pace Ø | Stars ≥ 88 | Fahrer ≥ 3× je Lauf | real (Späteinst. / ≥ 3×) |
|---|---|---|---|---|---|
| 1983 | 6,00 → 5,69 | 71,2 → 69,2 | 4 → 2 % | 2,75 → 2,25 | 4,13 / 0 |
| 2000 | 0,97 → 0,91 | 77,0 → 69,8 | 10 → 7 % | 0 → 0 | 2,00 / 2 (de la Rosa, Zonta) |

Wirkung: weniger Stars als Ersatz, die Mehrfach-Einspringer sind jetzt Wandervögel (Pirro, Bailey, Palmer, Campos) statt
Mansell/Boutsen/Johansson — der reale Typ. **Offen (Beobachtung):** in den 1980ern weiter zu viele Mehrfach-Späteinsteiger
(2,25 je 8 Saisons gegen real 0) und Späteinstiege gesamt +38 %; ab 2000 zu wenige (0,9 gegen 2,0). Vermutlich tragen dort
Teilzeit-Startpläne (Privatiers) bei, nicht nur Ersatz. Weg 2 (guter Ersatz bleibt, gewürfelt) vorerst nicht nötig.

**⚠ KORREKTUR (10.12.2026, später am Tag): die realen Späteinstiege oben stehen auf einer Messfalle.** F1DB-Rennergebnisse enthalten
auch Nicht-Starter (DNQ 1.040, DNPQ 339, DNS 383, DNP 5, EX 15) — real zählte ein DNQ als Auftritt, im Spiel nicht. Nur Starts
(`tests/spaeteinstieg.js` jetzt so): je Saison real/Spiel 1950er 18,0/22,2 · 60er 14,4/18,5 · 70er 11,4/13,4 · **80er 5,4/5,2 ·
90er 4,7/3,2 · 2000er 1,7/1,3 · 2010er 2,1/1,8 · 2020er 0,9/0,5**. Fahrer mit ≥ 3 Späteinstiegen ab 1980 real **13** (nicht 3:
Lammers, de Cesaris, Ghinzani, Johansson, Alliot, Caffi, Larini, Martini, Tarquini, Dalmas, Herbert, de la Rosa, Hülkenberg),
einziger Sieger Herbert (3); Spielstand 7, davon Alesi 11, Irvine 6, Hamilton 44 Siege. → Zahl der Mehrfach-Einspringer stimmt,
nur die Personen waren zu stark — das behebt Weg 1.
Fenster frischer Sims (`ersatz-niveau.js`, mit Quellen) gegen real nur Starts: 1983–90 Spiel 5,75 / real 5,38, ≥ 3× je 8 Saisons
2,0 / 2 (Ghinzani, Caffi) — **passt**; die Aussage „1980er +38 %, zu viele Mehrfach-Einsteiger“ oben ist damit **widerlegt**.
2000–07 Spiel 0,81 / real 1,88 — ab 2000 zu wenig. Quelle im Spiel 1983: Team+voller Plan 3,69 (fehlte in Rennen 1, meist DNQ),
Startplan 1,03, Ersatz 0,94, sonst 0,09; 2000: Ersatz 0,56, Team+voller Plan 0,16, Startplan 0,09.

## Spielstand Start 1982 (Sheet 11.12.2026): Villeneuve, Tambay, de Cesaris (Analyse, v0.9.21.82)

`tests/output/F1RPG_1984_R0_2026-12-11.json`, 2 Saisons.
- **Villeneuve 1982: 1 Start von 16, als Privatier.** `DRIVER_STARTS[1982]` hat `gilles-villeneuve: 5` (real 4 Starts + Zolder, Tod).
  Teilsaisons werden gewürfelt (.60) → 5 zufällige Rennen (Hockenheim, Spielberg, Dijon, Monza, Las Vegas); Ferrari meldet je
  Rennen die REALE Wagenzahl (`TEAM_CARS`) — nach dem echten Tod oft nur 1 Wagen. Folge: R1–R4 (real 2 Ferrari) fuhr nur Pironi,
  in Villeneuves Rennen war kein Wagen frei, nur Monza. Tambay (real Villeneuves Ersatz ab R8) als Teilzeit mit 8 Rennen.
  **Kern:** eine reale Teilsaison durch Tod/Verletzung wird als Plan übernommen, obwohl der Grund im Spiel nicht eintritt.
  `REAL_FATAL_ACCIDENTS` (data/fatal-accidents.js) wird nur im Steckbrief gelesen, nicht im Startplan.
- **Villeneuve 1983/84:** ohne Festvertrag (Privatier) nach der Saison im Pool, 1984 mit Pace 84 noch ohne Team.
- **de Cesaris „1983 Ferrari“, 0 Starts:** kein Fahrfehler im Plan — er war 1983 die ganze Saison ohne Cockpit (keine
  Wertungszeile), Ferrari holte ihn erst im Winter 83/84 („Rückkehr nach 1 Jahr Pause“ stimmt). Die Karriere-Historie zeigte
  das Team aus dem Kader-Schnappschuss, der NACH dem Wintermarkt entsteht = Team der Folgesaison. Fix: ohne Wertungszeile und
  ohne Rennen → „ohne Cockpit“. Inhaltlich bleibt: real fuhr er 1983 die volle Saison (Alfa) — wie Villeneuve ein realer
  Stammfahrer des Fahrjahres ohne Cockpit (Markt, Schritt 3).
- Messfalle beim Prüfen: Plan-Strecken des Vorjahres decken sich großteils mit dem neuen Kalender — ein „veralteter Plan“
  erklärt 0 Starts nicht; erst die fehlende Wertungszeile zeigte, dass er gar kein Team hatte.

## Vertretungen, Label „V“ (v0.9.21.83, 11.12.2026)

`tests/vertreter-real.js` (F1DB, Meldungen inkl. DNQ): Stammfahrer beim ersten Saisonrennen gemeldet, fehlt danach, in der
Lücke meldet ein anderer für das Team. Je Saison Tod / Rückkehr in der Saison (Ø Rennen weg) / keine Rückkehr:
1950er 1,0 / 5,9 (2,0) / 7,8 · 60er 0,8 / 3,3 (1,7) / 6,6 · 70er 0,8 / 3,7 (2,0) / 4,6 · 80er 0,4 / 1,4 (1,6) / 4,2 ·
90er 0,2 / 2,0 (4,2) / 4,1 · 2000er 0 / 1,3 (1,8) / 2,3 · 2010er 0 / 1,1 (1,8) / 1,4 · 2020er 0 / 1,3 (1,3) / 1,3.
„Keine Rückkehr“ mischt Entlassung, Wechsel und Karriereende (Pironi 1982) — nicht trennbar, bleibt Realplan.
„Rückkehr“ enthält auch geplante Rotationen (Klien/Liuzzi Red Bull 2005).

`tools/build-vertretungen.js` → `data/vertretungen.js`: 65 Saisons, 274 Stammfahrer → volle Saison, 197 reine Vertreter
(alle Meldungen des Jahres als Vertreter; Andretti 1982 auch Williams → kein V), 180 Ein-Wagen-Rennen → Zwei-Wagen
(`TEAM_CARS`). Beim Laden auf `DRIVER_STARTS`/`TEAM_CARS` angewandt; reine Vertreter starten frei im Pool — **keine
Vorbestimmung** (Nutzer 11.12.2026: erste Fassung gab Tambay Vorrang bei Ferrari, zurückgenommen). Label „V“ nur bei
vorübergehendem Einsatz (`_vertretung`: Ersatz für einen Verstorbenen; Verletzte folgen, `VERLETZUNGEN_PLAN.md`).
Test Start 1982, je 3 Läufe: normal Villeneuve 15–16/16 Starts (vorher 1/16), Tambay wartet (einmal 1 Start als Ersatz bei
Arrows); Villeneuve-Tod nach R5 erzwungen → Tambay springt bei Ferrari ein (10–12 Starts). Ferrari behält einzelne
Ein-Wagen-Rennen über Pironis realen Teilplan (12, „keine Rückkehr“). Ticker-Parität 40/40, Indy-Wächter grün.

## Überzeugende Teilzeitfahrer im Markt (11.12.2026, Messung; 12.12.2026 Fix 1960er/70er)

Frage (Spielstand Start 1982, Villeneuve): steigt, wer als Privatier/Ersatz überzeugt, im Spiel zu selten auf?
`tests/teilzeit-aufstieg.js` — Teilzeit = Starts < halber Kalender, „mit Punkten“ = Punkte > 0; Folgejahr Stamm / Teilzeit
(„Zeitarbeiter“) / weg. Real (F1DB, `--real`) gegen frische Sims (3 Läufe × 8 Saisons):

| | real mit Punkten | Spiel mit Punkten | real ohne | Spiel ohne |
|---|---|---|---|---|
| 1960er | 17 / 43 / 40 % (n 42) | 30 / 47 / 24 % (n 148) | 11 / 32 / 57 % | 14 / 32 / 55 % |
| 1980er | 36 / 29 / 36 % (n 14) | 61 / 16 / 23 % (n 31) | 32 / 16 / 52 % | 41 / 26 / 33 % |

**Negativergebnis:** das Spiel belohnt Punkte schon stärker als real (weniger „weg“, mehr Aufstieg); der Zeitarbeiter
(Teilzeit → wieder Teilzeit) entsteht emergent und trifft 1960er real (47 gegen 43 %). Kein zusätzlicher Bonus.
Villeneuve 1982 war die künstliche Teilsaison (1 Start), seit v0.9.21.83 behoben. `_provenPrivateer` (Aufstieg
Privatier → Werk, v0.9.15.6) wird gesetzt, aber nirgends gelesen — Beobachtung. De Cesaris 1983 (real Stammfahrer,
im fortgesetzten Spiel ohne Cockpit) ist laut Nutzer emergent in Ordnung; skriptet wird nur das Startjahr.

**Nachtrag 12.12.2026 — Gewichtung näher an real (Nutzer).** Hebel ist der Pace-Schub „Aufstieg Privatier → Werk“
(+2…6 bei Punkten/Podium) in `processTeamChanges`, jetzt je Dekade `AUFSTIEG_SCHUB_ERA`. Real hilft Punkten als
Teilzeitfahrer in den 1960ern/70ern kaum (Stamm 17 vs. 11 % bzw. 27 vs. 18 %), ab 1990 deutlich (46 vs. 20 %).
Sims 4 Läufe × 8 Saisons, mit Punkten (Stamm / Teilzeit / weg):

| Lauf | Schub 1 | Schub 0,5 | Schub 0 | real |
|---|---|---|---|---|
| Start 1960 | 31 / 44 / 26 (n 147) | 30 / 42 / 27 (n 201) | 23 / 33 / 44 (n 135) | 60er 17 / 43 / 40 |
| Start 1966 | – | – | 21 / 39 / 40 (n 175) | 70er 27 / 27 / 46 |
| Start 1979 / 1983 | 42 / 14 / 44 (n 36) | – | 58 / 11 / 31 · 54 / 15 / 30 | 80er 36 / 29 / 36 (n 14) |
| Start 1993 | 71 / 0 / 29 (n 17) | – | – | 90er 46 / 15 / 38 (n 13) |

→ 1960/1970 = 0, Rest 1. **Messfalle:** Schub 0,5 rundet auf +1 und wirkt wie 1. **Negativergebnis 1980er:** ohne Schub
nicht näher an real, Läufe streuen 42–61 % Stamm (n 31–55) — der Schub ist dort nicht der Hebel. Ab 1990 liegt das
Spiel eher zu hoch (71 gegen 46 %), aber n 17 gegen n 13 — Beobachtung, kein Eingriff.

**Nachtrag 13.12.2026 — Pace-Schub → Ansehens-Schub (Nutzer).** Annahme geprüft: Phase 4b überschreibt die Pace jedes
Fahrers mit PACE_RATINGS-Eintrag im Folgejahr (`startNewSeason`) — der Schub wirkte bei realen Fahrern nur im Wintermarkt,
bei generierten Fahrern, Fahrern ohne realen Folgeeintrag und nach dem Datenende aber als **dauerhafte Pace**.
`tests/aufstieg-schub-real.js` (PACE_RATINGS Folgejahr minus Erfolgsjahr, Teilzeit = Starts < halber Kalender, alters-
bereinigt gegen Stammfahrer ±1 Jahr): überzeugt (Kriterium wie im Spiel) **+0,5** (n 95, roh +0,1), ohne Erfolg −0,9
(n 409) — Abstand ≈ 1,4, der Spiel-Schub lag im Mittel bei **+2,9**. Je Dekade −2,6 (60er) bis +5,2 (2000er) bei n 5–35:
kein Muster. Fix: Pace bleibt; Ansehen +2 je Schubpunkt (wie bisher), `_provenPrivateer` = Jahr, Los-Faktor
`AUFSTIEG_LOS` 1,3 bei freien Cockpits (`AUFSTIEG_SCHUB_ERA` regelt weiter die Dekaden, 60er/70er 0).
`tests/teilzeit-aufstieg.js` 8 Saisons × 3, mit Punkten Stamm / Teilzeit / weg (vorher mit Pace-Schub, real):
Start 1960 26 / 32 / 42 (31 / 44 / 26; 60er 17 / 43 / 40) · 1979 54 / 8 / 38 (42 / 14 / 44) · 1983 42 / 29 / 29
(54 / 15 / 30 ohne Schub; 80er 36 / 29 / 36) · 1993 64 / 0 / 36 (71 / 0 / 29; 90er 46 / 15 / 38).
**Messfalle (korrigiert 13.12.2026):** Sim-Läufe gegen die ganze Dekade verglichen. Ein Lauf ab 1979 mit 8 Saisons misst
die Übergänge 1979–85; real im selben Fenster (`teilzeit-aufstieg.js --real --von=1979`) Stamm mit Punkten 50 % (±31),
ohne 28 % (±12) — Spiel 54 / 40 %. Ab 1983: real 44 / 38 %, Spiel 42 / 36 %. Die vermeintliche Überbeförderung der 80er
(„ohne Punkte 36–40 % gegen 32 %“) war der Fenster-Fehler, keine Abweichung. Offen: 1993–99 ohne Punkte Spiel 29 % (n 69)
gegen real 13 % (±10, n 39). Nachmessung 90er (Starts 1990/93/96/99 × 8 × 3, je Fenster real): ohne Punkte Spiel
27 / 26 / 32 / 38 % gegen real 21 / 13 / 23 / 29 % (±10–24), mit Punkten 65–67 % gegen 25–50 % (n 3–10). Ursache an Namen
(Start 1993, 2 Läufe, 9 Fälle ohne Punkte → Stamm): 5 sind reale Stammfahrer, die im Spiel ein Jahr nur Teilzeit fuhren
(Frentzen 1994 als Vertreter, Irvine 1995, Panis 1996, Diniz 1998 zweimal) und zurückkehren — emergent und plausibel; real
sind Teilzeitfahrer der 90er fast nur Test- und Bezahlfahrer. Die Gruppen sind im fortgesetzten Spiel nicht gleich
zusammengesetzt, der Vergleich trägt nur im Startjahr. Rest: Fahrer, die real in andere Serien gingen (C. Fittipaldi nach
1995 CART), fahren im Spiel weiter — Beobachtung. Kein Eingriff.

## Rückkehr starker Fahrer: Messfalle und Comebacks in Realjahren (12.12.2026, Fix)

Ausgangswert: Rückkehr nach Abgang aus der oberen Hälfte im Spiel 0,12 je Saison gegen real 0,38 (1980–95, 6 Fälle).
- **Messfalle `tests/rueckkehr.js`:** Abgänge mit Karriereende wurden nie auf Rückkehr geprüft. Real sind 3 der 6 Fälle
  Comebacks nach Rücktritt oder Auszeit (Jones 83, Prost 93, Mansell 94). Jetzt gezählt, eigene Spalte „nach Rücktritt“.
- **Befund:** Im Spiel gab es mit Start 1983 trotzdem **0,00 Comebacks nach Rücktritt.** Zwei Ursachen in `pruefeComebacks`:
  (1) Realjahre ließen nur das reale Comeback-Jahr zu. Wer im Spiel zu einem anderen Zeitpunkt zurücktrat als real, blieb für immer weg.
  (2) `_exTopFahrer` las nur `careerScores`, die es erst ab dem Simstart gibt. Jones, Rosberg und Laffite galten im Ruhestand
  nicht als Ex-Top, Marc Surer schon.
- **Fix:** Der reale Comeback-Pfad greift nur, wenn das reale Muster passt, sonst gilt auch in Realjahren `COMEBACK_STAR_CHANCE`
  (0,12, unverändert). `_exTopFahrer` zählt jetzt zusätzlich, wer „Top aus eigener Sicht“ war (siehe unten). Erster Entwurf
  „GP-Sieger“ verworfen (Nutzer: fünfmal Platz 2 zählt auch, ein Mittelfeld-Team ist mit dem regelmäßigen Punkter zufrieden).
  Das wirkt auch auf die Top-Team-Regel für Ex-Top-Fahrer im Pool (`processTeamChanges`).

| Messung (4 Läufe × 8, Start 1983) | zurück je Saison | davon nach Rücktritt |
|---|---|---|
| vorher (Zählung korrigiert) | 0,21 | 0,00 |
| nur Kriterium Sieger | 0,29 / 0,39 | 0,04 / 0,00 |
| Kriterium + Star-Chance in Realjahren (jetzt) | 0,29 / 0,21 | 0,00 / 0,04 |
| Star-Chance 0,3 (verworfen) | 0,21 | 0,07 |
| real 1980–95 | 0,38 (n 6, Poisson etwa 0,2–0,5) | 0,19 |

**Messfalle 2:** `rueckkehr.js` sieht nur Comebacks von Fahrern, die im letzten Jahr in der oberen Hälfte lagen. Direkt
gezählt (alle Comebacks, 3 Läufe × 8) ergibt sich: Start 1983 **0,29 je Saison, 0,25 davon gefahren** (Rosberg, Arnoux,
Jarier, de Cesaris, Warwick …), vorher 0. Start 1995: 0,33 (Hill, Irvine, Coulthard …). Start 1960: 0,21, davon nur 0,08
gefahren (Moss 1964 — emergent). Real gab es 1980–95 etwa 0,25 Star-Comebacks je Saison (Lauda 82, Jones 85, Prost 93,
Mansell 94). Die Lücke von 0,12 auf 0,38 lag also zur Hälfte an der Messung. Was bleibt, liegt im Rauschen (±0,1 je Messung).

### Top aus eigener Sicht: Top-Saisons gegen Konkurrenz und Team (12.12.2026, Fix)
Regel (Nutzer): Quote = Punkte je Meldung **inklusive DNQ/DNPQ/DNS**, hochgerechnet auf den Kalender; wertbar ab max(3, ¼ Kalender)
Meldungen. Top-Saison: Punkte > 0 und hochgerechneter Rang ≤ 5, oder Rang ≤ 2 × Konstrukteursrang − Vorsprung und Quote ≥ jedes
wertbaren Teamkollegen. Ex-Top = gleitender Anteil (Gewichte wie `weightedCareerAverage`: letzte wertbare Saison ×4, ×3, ×2,
ältere ×1) ≥ 0,4. Werkzeug `tests/ex-top-real.js` (F1DB).

| Anteil aktiver Fahrer-Saisons, die bis dahin Top waren | Sieger (alt) | Vorsprung 0 | **2 (gewählt)** | 4 |
|---|---|---|---|---|
| 1960er | 24 % | 26 % | 25 % | 25 % |
| 1980er | 32 % | 59 % | 57 % | 51 % |
| 1990er | 24 % | 61 % | 58 % | 46 % |
| 2010er | 39 % | 70 % | 61 % | 45 % |

Vorsprung 4 verliert Brundle ganz (real Rückkehrer). Gleitender Anteil im Jahr vor der Pause: Jones 81 0,92 · Prost 91 0,94 ·
Mansell 92 0,78 · Watson 83 0,75 · Lauda 79 0,57 · Warwick 90 0,50 · Brundle 89 0,45 → Schwelle 0,4; damit gelten 24–28 %
aller wertbaren Abgänge ab 1960 als Ex-Top (≥ 0,34: 28 %, ≥ 0,5: 19 %).
**Eichung Comeback-Chance:** real Rückkehr von Ex-Top-Fahrern (Anteil ≥ 0,4) nach ≥ 1 Jahr ohne Meldung binnen 2–4 Jahren je Saison:
1980er 0,40 · 90er 0,60 · 2000er 0,50 · 2010er 0,30. Spiel (Comeback-Pfad, 3 Läufe × 8): Start 1983 0,38 (davon gefahren 0,17;
Watson, Cheever, Palmer, de Angelis), Start 1995 0,54 (alle gefahren; Alesi, Frentzen, Herbert, Panis, aber auch Tuero, Fontana —
Top aus eigener Sicht beim Hinterbänkler). `COMEBACK_STAR_CHANCE` 0,12 bleibt. `rueckkehr.js 1983 8 4`: zurück 0,21 (0,04 nach
Rücktritt) — die obere Hälfte bleibt die engere Definition. Messfalle: Brundle/Warwick haben bei Start 1983 Anteil 0
(keine wertbare Punkte-Saison vor 1983) — korrekt nach Regel.

## Unfall-Ausfälle Spiel gegen real (12.12.2026, Messung, kein Fix) — Grundlage Verletzungen
`tests/unfaelle.js` (real: DNF mit Grund accident/collision/spun; Sim: `dnfType === 'accident'` ohne Tote, 2 Läufe je Startjahr).

| | 1950er | 60er | 70er | 80er | 90er | 2000er | 2010er | 2020er |
|---|---|---|---|---|---|---|---|---|
| real Unfall/Saison | 9,8 | 10,9 | 38,3 | 46,6 | 62,1 | 36,7 | 29,7 | 25,3 |
| real Anteil an DNF | 13 % | 13 % | 26 % | 24 % | 35 % | 36 % | 41 % | 48 % |
| Sim (Startjahre) | 15 (1955) | 7–10 (61/63/67/69) | 46 (1975) | 55 (1985) | 60–82 (91–99) | 36 (2005) | 29 (2015) | 28 (2022) |

**Befund:** die Unfallzahlen folgen der Realität Jahr für Jahr (Tabelle in `getEraDNFRate`/`dnfWahrscheinlichkeit`).
**Messfalle:** 1965 hat im Spiel nur 1,5 Unfälle — real ebenso (F1DB 1965: 1 von 67 Ausfällen, 1964: 4 von 73). Kein Fehler.
1990er im Spiel eher etwas hoch (1997 78 gegen real 61, 1999 64 gegen 51; n je 2 Läufe).
**Folge für die Kette Unfall → Verletzung:** Verletzung je Unfall muss je Dekade geeicht werden (Ziel Sheet ≈ 1 Verletzung je
Saison): grob 1960er 9 % · 70er 2,4 % · 80er 3 % · 90er 2 % · 2000er 1,9 % · 2010er 1,3 % · 2020er ≈ 2 % (ohne Krankheit).
Trainingsunfälle fehlen in F1DB-Rennergebnissen — Teil der Verletzungen entsteht dort, gesondert würfeln.

## Verletzungen: Kette Unfall → Verletzung → Tod im Spiel (12.12.2026, v0.9.21.86)
Eingebaut nach VERLETZUNGEN_PLAN.md „Ein Topf“: je Rennunfall Tod (Letalität × 0,9) · Koma mit Spättod (Letalität × 0,1) ·
Verletzung (`ERA_VERLETZUNG_JE_UNFALL`); Trainingsverletzung je Wochenende (`ERA_TRAININGS_VERLETZUNG`); Krankheit je Saison
(`krankheitJeSaison`). Schwere leicht 1 · mittel 2–3 · schwer 4–12 · Koma 8–20 Rennen, Karriereende 0 / 5 / 35 / 50 %.
`tests/verletzungen-sim.js` (Läufe × 8 Saisons):

| Start | Verletzungen/Krankheit je Saison | real (Sheet) | Dauer 1 / 2–3 / länger | Karriereende Verl. | alle Toten | alle Karriereenden |
|---|---|---|---|---|---|---|
| 1963 (×2) | 1,38 (Rennen 0,81 · Training 0,50) | 60er 1,0 | 45 / 41 / 14 % | 0,00 | 1,38 | 3,88 |
| 1983 (×3) | 1,13 | 80er 1,4 | 52 / 30 / 19 % | 0,08 | 0,42 | 3,17 |
| 1983 ohne Verletzungen (×3) | 0 | – | – | – | 0,50 | 3,04 |
| 2005 (×2) | 0,75 | 2000er 0,7 | 75 / 25 / 0 % | 0,06 | 0,13 | 2,25 |

- **Prüfung:** kein Verletzter startet im Ausfallzeitraum (48 Rennen, 0 Starts); Vertreter im ersten Ausfallrennen gemeldet 18/19;
  Ticker-Parität 40/40.
- **Todesrate:** unverändert im Rauschen (0,42 gegen 0,50 je Saison, ein Spättoter dabei).
- **Karriereenden:** +0,13 je Saison gegen ohne (3,17 / 3,04), davon 0,08 durch Verletzung — im Rauschen, kein Ausgleich im
  Rücktritts-Haushalt nötig. Real war ⅓ der Sheet-Fälle Karriereende (Pironi, Regazzoni …); das Spiel liegt mit ≈ 7 % darunter
  (Sheet überzeichnet: bekannte Fälle). Beobachtung.
- **Messfalle:** 1960er etwas hoch (1,38 gegen 1,0) — Trainingswurf 0,50 je Saison; Sheet vor 1960 unvollständig, nicht nachgeeicht.

### Anzeige Verletzungen (12.12.2026, v0.9.21.87, Browser-Prüfung)
`verletzungsAnzeige`/`verletzungsAbzeichen` lesen nur `GAME_STATE.verletzungen` (Meldeliste, Steckbrief-Kopf, Karriere-Historie,
zurückgeblätterte Saisons). Geprüft per Playwright (Start 1984, kein Konsolenfehler): laufende Saison ✚ „fehlt seit R1 1985“
(Unfall im letzten Rennen → ab R1 des Folgejahres), ❤️‍🩹 „fehlte R9 1984, vertreten durch …“, Vertreter V „vertritt … (…)“;
Saison 1984 zurückgeblättert zeigt Symbol, V und Klammer wie damals; im Folgejahr ohne Bezug kein Abzeichen, Karriere-Historie
behält den Eintrag (Mansell 1984 „fehlte R2–R9 1984, vertreten durch Alan Jones“).
**Beobachtung:** die Rennergebnis-Matrix im Steckbrief zeigt die Ausfallrennen als „nicht gemeldet“ (schraffiert), nicht als
verletzt. **Beobachtung:** zurückgeblätterte Meldelisten führen Fahrer mit Teamwechsel mehrfach (bestehende Logik `_rennFahrer`).

### Praxistest Verletzungen, Spielstand 1982–1999 (12.12.2026, v0.9.21.88)
Nutzer-Spielstand `F1RPG_1999_R0` (Start 1982, 23 Einträge in `GAME_STATE.verletzungen`). **Fehler 1 — Einträge ohne Ende:**
Tambay (Koma R10 1988, 20 Rennen) ging zum Saisonende über das normale historische Karriereende, das den Eintrag nicht schloss →
Anzeige rechnete ihn bis ins aktuelle Jahr, Vertreter Herbert trug 11 Jahre das V. Gleich: Bellof 1985 (historisches
Karriereende), Arnoux 1990 (Krankheit im letzten Rennen, danach weg), Larini 1993 (zum Saisonwechsel aus dem Team in den Pool,
`verletzungenSaisonstart` sah nur Fahrer mit Cockpit → `_verletzt` blieb bis 1999 hängen). Jetzt: Saisonstart schließt jeden
offenen Eintrag (`endeJahr` = Abgangsjahr aus den Saisons, `_verletzungAustritt`), Verletzte im Pool kurieren weiter aus und sind
für Ersatzsuche und Grid-Füller gesperrt; alte Spielstände löst die Anzeige über die gespeicherten Abgänge auf (Browser:
Herbert V nur 1988 „vertritt Patrick Tambay (ab R10 1988)“, Tambay „fehlte ab R10 1988, Karriereende 1988“, Coulthard V nur
1993–94). **Fehler 2 — Session nur behauptet:** Wochenend-Unfälle würfelten nur im Training. Jetzt würfeln freies Training und
Qualifikation je zur Hälfte (`QUALI_VERLETZUNG_ANTEIL`) in ihrer eigenen Simulation; Quali-Verletzte stehen mit oder ohne Zeit
im Ergebnis und starten nicht (DNS). Messfalle dabei: das Rennen lädt Quali-Teilnehmer nach (`_qVor`, „Rennen folgt der
Quali“) und setzte Quali-Verletzte trotz Status `injured` ins Feld — `verletzungen-sim.js` meldete 2–5 Starts im
Ausfallzeitraum, nach dem Ausschluss 0 (83 Ausfallrennen). **Neu:** Karriereende-Wurf bei jedem Saisonwechsel, an dem der Fahrer
noch fehlt (`VERLETZUNG_ENDE_WINTER`: Grundwert je Schwere + 3 % je verpasstem Rennen, max. 85 %); Zustand und voraussichtliche
Rückkehr bei Verletzten („mittelschwer verletzt, voraussichtlich zurück ab R1 1986“). Zustand im Verlauf
(`_verletzungZustand`, Anteil verpasster Rennen): Koma „Zustand kritisch“ → „stabil“ → „aus dem Koma erwacht, in der Reha“ (erst
dann eine Prognose), wer an den Folgen stirbt bleibt „kritisch“; schwer „im Krankenhaus“ → „in der Reha“; Krankheit „krank“ →
„auf dem Weg der Besserung“.
Messung `verletzungen-sim.js 1983 8 3` danach: 1,50 Verletzungen je Saison (Quali 0,29 · Rennen 0,83 · Training 0,21 · Krankheit
0,17; vorher 1,13 bzw. 1,25 im Lauf davor — Streuung bei 24 Saisons groß), Karriereende durch Verletzung 0,13, alle
Karriereenden 3,42 (vorher 3,17). Ticker-Parität 40/40.

### Pace-Folgeschaden und Off-Season „Verletzungen & Vertretungen“ (12.12.2026, v0.9.21.89)
Folgeschaden beim Unfall gewürfelt, bei der Rückkehr fällig (`FOLGESCHADEN`, `_folgeschadenWuerfeln`): Pace und Potenzial
sinken gleich (leicht 1–2, deutlich 3–4, schwer 5–7), kein Abbau. **Gesetzt, nicht gemessen** — keine Datenquelle für bleibende
Folgen; Orientierung Wendlinger nach 1994 (ja), Lauda 1976 und Häkkinen 1995 (nein). **Messfalle:** in echten Jahren setzen
Saisonstart (Phase 4b), Laden (sanitize, 2 Stellen), Fahrerzuweisung und `simulateRace` (`_effPace` aus `PACE_RATINGS`) die Pace
realer Fahrer neu — ohne Abzug dort wäre der Schaden verpufft; `folgeschadenAbzug(d)` wird an allen fünf Stellen abgezogen.
`verletzungen-sim.js 1983 8 3`: Folgeschaden bei 11 % von 37 Rückkehrern (leicht 2, deutlich 2), Ø −2,8 Pace; 0 Starts in 117
Ausfallrennen; Ticker-Parität 40/40. **Streuung:** derselbe Lauf (8 × 3 Saisons ab 1983) ergab 1,08 · 1,25 · 1,50 · 1,83
Verletzungen je Saison; Quali und Training gezählt 6 : 5 (gleich wahrscheinlich, wie gewollt). Zum Eichen auf 1,4 (80er) reicht
8 × 3 nicht — längerer Lauf nötig.
**Langer Lauf** (`verletzungen-sim.js 1963,1973,1983,1993,2003,2013 8 5`, 240 Saisons, Nutzer-Terminal): Verletzungen je Saison
Spiel / real — 60er 1,09 / 1,0 · 70er 1,10 / 0,9 · 80er 1,15 / 1,4 · 90er 1,55 / 1,2 · 2000er 1,05 / 0,7 · 2010er 0,50 / 0,4 ·
2020er 1,80 / 1,2 (nur 5 Saisons). Streuung je Jahrzehnt ≈ ±0,17 (≈ 45 Fälle in 40 Saisons) → 80er, 90er, 2000er klar daneben.
Folgeschaden 5–14 % der Rückkehrer, Ø −1,4 bis −2,7 Pace; 0 Starts in 569 Ausfallrennen. Messfalle: das Jahrzehnt zählt nach
Jahr der Verletzung, ein Lauf ab 1963 füllt 1963–70. Nachgeeicht (Rennen und Wochenende gemeinsam, Krankheit unverändert):
70er × 0,78, 80er × 1,245, 90er × 0,75, 2000er × 0,60; 60er/2010er im Rahmen gelassen.
**Kontrolllauf nach dem Eichen** (gleicher Befehl): 60er 1,37 · 70er 0,80 · 80er 1,45 · 90er 0,97 · 2000er 0,72 · 2010er 0,75 ·
2020er 1,00. **Messfalle Streuung:** die unveränderten Jahrzehnte sprangen zwischen den Läufen um +0,28 (60er 1,09 → 1,37) und
+0,25 (2010er 0,50 → 0,75) — die echte Streuung je Lauf liegt bei ≈ ±0,25, nicht ±0,17 (Läufe ab demselben Startjahr hängen
zusammen, Verletzungen kommen gehäuft). Beide Läufe zusammen (Lauf 1 auf die neuen Faktoren umgerechnet): 70er ≈ 0,85 / 0,9 ·
80er ≈ 1,42 / 1,4 · 90er ≈ 1,09 / 1,2 · 2000er ≈ 0,71 / 0,7 — passt. 60er ≈ 1,23 / 1,0 (Sheet vor 1970 lückenhaft, real eher
höher) und 2010er ≈ 0,62 / 0,4 (real nur ≈ 4 Fälle in 10 Saisons) bleiben unverändert. Browser (Spielstand 1999): Off-Season 1998 zeigt Noda ❤️‍🩹, Marques 🏁, Tuero ❤️‍🩹 mit V-Vertreter
verlinkt; Pace-Verlauf Schumacher (Folgeschaden zum Test gesetzt) „🩹 −3“ in der Rückkehrsaison 1997.

## Vertreter behalten: real (12.12.2026, Messung, Grundlage)
`node tests/vertreter-real.js --folge`: Vertreter bei Ausfall mit Rückkehr oder Tod, je Vertreter seine Rennen in der Lücke gegen
den Teamkollegen in denselben Rennen. Überzeugt = Quote (Punkte je Meldung) ≥ Teamkollege und (Punkte > 0 oder ≥ Hälfte der
Duelle). Folgejahr Stamm = mindestens halbe Saison gemeldet.

| 1970–2024 | n | Stamm | selbes Team | weg |
|---|---|---|---|---|
| überzeugt | 38 | 55 % | 24 % | 34 % |
| nicht überzeugt | 118 | 38 % | 14 % | 46 % |

Überzeugen hebt Stamm im Folgejahr ≈ × 1,45, beim selben Team ≈ × 1,7 — deutlich, aber kein Automatismus. Beispiele:
Gethin 1971 BRM, Pryce 1974 Shadow, Jones 1977 Shadow, Johansson 1984, Caffi 1990, Trulli 1997 Prost. **Messfalle:** 1950er/60er
mit 176/107 „nicht überzeugten“ voller Rotationen und Teilzeit-Werksfahrer (dasselbe F1DB-Muster), nicht zum Eichen nehmen;
ab 1980 je Jahrzehnt nur 2–7 Überzeugte.
**Nachtrag (Nutzer: fließend statt Schnitt 1970):** Rotationen über die Daten gefiltert statt über eine Jahreszahl — Stammfahrer
nur, wer ≥ 80 % der Teamrennen **außerhalb** der Lücke meldete (erster Versuch ≥ 60 % aller Teamrennen warf lange Ausfälle
raus, Panis 1997 7 von 17 → Trulli fehlte). Alle Jahre 1950–2024: überzeugt n 81 · Stamm 49 % · selbes Team 22 % · weg 28 % —
nicht überzeugt n 317 · 29 % · 11 % · 43 % → **Stamm × 1,7, selbes Team × 2,0**. Gleitend (15 Jahre, Mitte alle 5): Faktor
Stamm 1955 1,95 · 1960 1,88 · 1965 1,43 · 1970 1,41 · 1975 1,63 · 1980 1,50 · 1985 1,84 · 1990 1,13 · 1995 1,07 · 2000 1,04 ·
2005 1,70 · 2010 2,86 · 2015 2,50 · 2020 1,75 — bei 5–40 Überzeugten je Fenster kein Trend über das Rauschen hinaus (Tief um
1995–2000 mit n 7–9). Selbes Team je Fenster zu dünn (oft 0–2 Fälle).

### Vertreter behalten im Spiel (12.12.2026, v0.9.21.90, `tests/vertreter-sim.js`, 240 Saisons je Lauf)
`vertreterBewerten` (Saisonende vor dem Markt, gleiche Regel wie real), Wirkung nur über Losgewichte (`VERTRETER_BONUS`: eigenes
Team, andere Teams, Verlängerung im Cockpit) und Vertretungsvertrag nur bis Saisonende.

| | überzeugt Stamm · selbes Team · weg | nicht Stamm · selbes Team · weg | Faktor Stamm · Team |
|---|---|---|---|
| ohne Bonus (n 100 / 270) | 58 % · 23 % · 28 % | 37 % · 15 % · 43 % | 1,57 · 1,53 |
| Bonus 2,0 / 1,4 / 0,6 (n 87 / 266) | 61 % · 26 % · 33 % | 32 % · 10 % · 48 % | 1,9 · 2,6 |
| real F1DB 1950–2024 | 49 % · 22 % · 28 % | 29 % · 11 % · 43 % | 1,69 · 2,0 |

**Befund:** schon ohne Bonus bevorzugt der Markt überzeugende Vertreter (sie sind meist die schnelleren), „weg“ trifft real genau;
es fehlt vor allem beim eigenen Team. Bonus 2,0/1,4/0,6 schießt über → zurückgenommen auf 1,4 / 1,1 / 0,3 (Interpolation im
Log-Maß).
**Kontrolllauf 1,4 / 1,1 / 0,3** (n 88 / 262): überzeugt 51 % · 20 % · weg 43 % — nicht 34 % · 10 % · 44 % → Faktor Stamm 1,50 ·
selbes Team 2,0 (real 1,69 · 2,0) — im Rahmen (± 0,3 bei n ≈ 90). „Weg“ der Überzeugten schwankt über die drei Läufe 28 / 33 / 43 %
(Läufe ab demselben Startjahr hängen zusammen, Streuung größer als binomial); nicht nachgeeicht. **Beobachtung:** beide Gruppen werden ≈ 8 Pp. zu oft Stamm — die Ersatzsuche holt oft
etablierte Stammfahrer als Vertreter (Spielstand 1999: Senna für Frentzen 1994, Mansell für de Cesaris 1990); eigenes Thema.

## Privatier oder nur Ersatz? (13.12.2026, v0.9.21.91)

Anlass: Andretti 1982 war im Spiel ein sporadischer Privatier, real hat er nur vertreten (Williams für Reutemann, Ferrari für
Pironi). `tests/privatier-real.js` (F1DB 1950–2025): Das Spiel macht je Team die zwei Fahrer mit den meisten Meldungen zu
Werksfahrern, alle weiteren zu Privatiers. Von **1116 dritten Fahrern** (Hauptteam-Filter) sind 541 echte Zusatzwagen, 316
reine Ersatzfahrer, 161 Abgänge (Stammfahrer, der die Saison nicht beendete) und 98 gemischt. **Vorher falsch als Privatier:
360 (32 %)**, ab 1980 rund zwei Drittel; ab 1990 gibt es real keinen Zusatzwagen mehr.

Fix: `tools/build-vertretungen.js` deckt jetzt auch „Ende“ ab (Rücktritt, Entlassung, Wechsel). Der Abgänger fährt im Spiel
die volle Saison (Nutzer: Reutemann fährt durch, außer das Spiel entscheidet Entlassung, Verletzung oder Tod), reine Vertreter
starten im Pool, ein Abgänger, der real zu einem anderen Team wechselte, um dort einen Abgang zu ersetzen, bleibt im Startjahr
bei seinem ersten Team (`um`, Daly 1982 bei Theodore). Grenzen: nur Teams mit höchstens zwei Wagen beim ersten Rennen (Rotation
der Mehrwagenteams ist Plan), nur wenn jemand das Cockpit übernahm, nur wenn die Kette aufgeht (sonst Realplan). Rückkehr-Fälle
zählen jetzt alle Lücken, nicht nur die erste (Mansell 1982: Moreno R9, Lees R11 — vorher brach daran die Kette 1982).
Ergebnis: 75 Saisons, 428 Stammfahrer voll (vorher 274), 484 reine Vertreter (197), 283 Wagen-Rennen (180).
**Noch falsch als Privatier: 195 (17 %)**, ab 1980 6–16 % je Dekade. Test Start 1982 (8 Läufe): Reutemann 12–15 Starts für
Williams, Andretti 0–2 und Tambay 0–1 als Vertreter, Daly 13–15 bei Theodore.
Messfalle (bleibt): Vorsaison-Verletzungen sehen in F1DB wie ein Abgang aus. Surer 1982 (vor der Saison verletzt, Henton fuhr
R1–3 für ihn) wird zum reinen Vertreter im Pool, Henton zum Stammfahrer bei Arrows (Surer kam im Test auf 0–12 Starts).

## Cockpit kurz leer (13.12.2026, v0.9.21.91)

Nutzer: Nach dem Wegfall eines Fahrers meldete ein Team real oft kurzfristig einen Wagen weniger (Ferrari 1982). Seit .83 waren
diese Rennen weggerechnet (Ein-Wagen-Rennen → Zwei-Wagen), und das Spiel ersetzte jeden Ausfall sofort.
`tests/cockpit-luecke.js`, Stammfahrer (≥ 3 Teamrennen bis zum Ausfall, ≥ 80 % davon), Anteil „Team fährt danach kurz“ ·
Ø Länge · Länge 1 / 2–3 / 4+ Rennen:
50er 70 % · 1,4 · 78/19/3 — 60er 60 % · 1,6 · 61/36/4 — 70er 46 % · 1,8 · 62/27/11 — 80er 24 % · 3,2 · 38/44/19 —
90er 8 % · 1,0 — ab 2000 0–4 %. Mehrwagenteams (vorher 3+) fuhren öfter kurz (67–100 %) als Zwei-Wagen-Teams (29–50 %).
Je Grund (Tod / Rückkehr / Ende): 50er 100/81/47 · 60er 50/50/70 · 70er 29/48/48 · 80er 83/19/18 · 90er 100/0/6
(Tod: n 2–7 je Dekade). 1982: Ferrari nach Villeneuve 3 Rennen, nach Pironi 2, Osella nach Paletti bis Saisonende, Williams
nach Reutemann gar nicht. Messfalle: in den 50ern ließen Teams auch ohne Ausfall einzelne Rennen mit weniger Wagen aus —
Werte dort eher Obergrenze.

Fix `COCKPIT_LEER` (index.html): bei Verletzung, Tod und Entlassung mitten in der Saison würfelt `acquireSeatDriver`
(nur mit `opts.leerAb`) je Jahrzehnt, ob der Ersatz erst nach 1 / 2–3 / 4–10 Rennen kommt; Pool-Nachrücker und Soll-Gäste
füllen die Lücke nicht. `tests/cockpit-luecke-sim.js`, 8 Startjahre × 6 Saisons × 3, je Ereignis kurz mit / ohne Mechanik
(real):
- Verletzung: 50er 44 / 14 % (81) · 60er 43 / 50 (50) · 70er 64 / 33 (48) · 80er 25 / 6 (19) · 90er 7 / 8 (0)
- Entlassung: 50er 21 / 14 (47) · 60er 50 / 32 (70) · 70er 38 / 16 (48) · 80er 20 / 7 (18) · 90er 3 / 0 (6)
- Tod: n 4–31 je Dekade, zu klein; 80er/90er real 83/100 % bei n 6 und 2.
Alle Ausfälle zusammen (auch geplante) lagen schon ohne Mechanik nahe real: 69/59/49/30/11 % gegen real 70/60/46/24/8; mit
Mechanik 68/69/61/33/8 — 60er/70er darüber. **Negativergebnis:** 70er-Wert 0,35 statt 0,46 brachte die Ereignisse unter real
(Verletzung 24 %, Entlassung 30 %), das Gesamtmaß nur auf 55 % — zurück auf 0,46 (Ereignisse sind das Ziel der Mechanik).

## Ersatz am selben Wochenende statt DNS (13.12.2026, v0.9.21.93)

Sheet: „Vertretungen am selben Wochenende statt DNS des Ausgefallenen, Häufigkeit real prüfen“. `tests/wochenend-ersatz-real.js`
(F1DB 1950–2026): **nach dem Qualifying nie** — gesundheitliche DNS je Saison 50er 0,5 · 60er/70er 0,7 · 80er 1,1 · 90er 0,7 ·
2000er/2010er 0,3 · 2020er 0,14, Ersatz im Rennen dabei 1 Fall (50er). Scheinbare „Ersatz nach Quali“-Treffer sind Starter
ohne Quali-Zeit (Webber 2009, Alonso 2010) und Fahrerwechsel der 50er. **Nach dem Training** (Stammfahrer fährt FT1–FT3,
fehlt im Qualifying, ein anderer steht drin): 1986–1999 kein Fall (13 Jahre mit Trainingsdaten), 2000–2026 17 Fälle —
13 Krankheit/Verletzung (Irvine 2000 … Sainz 2024, Ricciardo 2023 Hand im FT2), 1 sportlich (Ocon → Hirakawa, Mexiko
2026 nach FT2, Nutzer), 3 Freitagsfahrer-Rotationen 2004/05 (keine echten Wechsel). Gründe nicht in F1DB, nach Wissen
zugeordnet. Verhältnis ab 2000: 13 Wechsel gegen 7 gesundheitliche DNS ohne Ersatz → 65 %.
Messfalle: nur FT1 betrachtet übersieht Wechsel nach FT2 (Mexiko 2026, Hirakawa fuhr FT1 als Rookie in Ocons Wagen);
ohne Stammfahrer-Filter zählen Freitags- und Rookie-FT1-Fahrer ab 2000 als Ersatz (257 statt 2 in den 2010ern).

Fix `WOCHEND_ERSATZ` {bis 1999: 0, ab 2000: 0,65}: Trainingsverletzung → Vertreter fährt Qualifying und Rennen nur mit
dieser Chance, sonst fehlt der Fahrer an diesem Wochenende (Team kurz) und der Vertreter kommt zum nächsten Rennen
(`vertreterOffen`, danach `COCKPIT_LEER`). Quali-Verletzung unverändert DNS. Sportlicher Wechsel am Wochenende (1 Fall in
27 Saisons) nicht nachgebaut. Prüfung mit erzwungenen Trainingsverletzungen (je 3 × 4 Saisons): Start 1985 22 Fälle, Team
im Rennen immer mit einem Wagen weniger; Start 2003 34 Fälle, 21 mit Vertreter im selben Rennen (62 %). Kein Verletzter
gestartet, Ticker-Parität 40/40.

## Unfall-Faktor je Strecke (13.12.2026, v0.9.21.94)

Sheet: „Regen (+ Intensität) und Strecke beeinflussen Unfallhäufigkeit, mit anderen Rennen desselben Kalenders abgleichen“.
Regen samt Stärke wirkt seit v0.9.18.18 (`RAIN_ACC_FACTOR` teilweise ×1,69, durchgehend ×1,98). Neu gemessen: die Strecke.
`tests/strecken-unfaelle-real.js` (F1DB 1950–2025, 986 trockene Rennen, Unfall = Accident/Collision/Spun off/Spin je Starter
gegen das Saisonmittel): **stabil** — Faktor aus geraden gegen ungerade Jahre r = 0,62 (36 Strecken ≥ 8 Rennen). Typ
(F1DB circuits.type): Stadtkurs ×1,45 (ohne Monaco 1,37), Rennstrecke ×0,88, Landstraße ×0,95. Spitze Monaco (roh 1,70),
Melbourne 1,67, Long Beach 1,86, Zolder 1,57, Baku 1,40; unten Paul Ricard/Bahrain ~0,5, Shanghai 0,50, Yas Marina 0,58,
Silverstone 0,75. Messfalle geprüft: Saisonauftakte ohne Melbourne ×0,83 — Melbourne ist die Strecke, nicht der Auftakt.
(14.12.2026: Nürburgring nach Layout getrennt, Typ-Mittel je Layout — siehe „Todesfälle je Strecke“.)
Fix `STRECKEN_UNFALL` (alle F1DB-Strecken, geschrumpft zum Typ-Mittel mit Gewicht 400 Starter; erfundene Strecken 1) in
`dnfWahrscheinlichkeit` neben dem Regenfaktor, je Saison auf das Kalendermittel normiert (`_streckenUnfall`).
`tests/strecken-unfaelle-sim.js` (5 Startjahre × 6 Saisons × 2): Korrelation Spiel/real je Strecke **r = 0,74** (vorher
−0,02, 43 Strecken ≥ 100 Starter); Monaco 1,50 (vorher 0,87, real 1,64), Bahrain 0,59 (0,94; 0,69). Unfälle je Saison
46,9 gegen 48,8 ohne Faktor (−4 %, Läufe verschieden zusammengesetzt, im Rauschen). Ticker-Parität 40/40.
**Renndauer (Nutzer 14.12.2026: „je länger ein Rennen, desto gefährlicher“), F1DB trocken, gegen das Saisonmittel:** nach
Dauer des Siegers (rel. Saisonmedian) < 0,85 ×0,91 · 0,85–0,95 ×0,85 · ±5 % ×0,90 · 1,05–1,15 ×1,19 · > 1,15 ×1,56 —
**Messfalle:** umgekehrte Ursache (Unfall → Safety-Car/Unterbrechung → längeres Rennen) und langsame Stadtkurse (Monaco).
Nach **geplanter Distanz** (ohne Monaco) kein Effekt: 1970–2025 kürzere Rennen sogar ×1,26–1,40 (Stadtkurse), 1950–69 ohne
Muster. Über die Epochen: 1950er 169 min Median, 0,023 Unfälle je Starter-Stunde — die wenigsten. In der F1 nicht
nachweisbar; Ermüdung in Langstreckenrennen (Le Mans, Indy 500) bräuchte Daten anderer Serien.
Tödlichkeit je Strecke (Teil 2): erledigt 14.12.2026, siehe nächster Abschnitt. Offen (Sheet-Link, Nutzer erweitert): Unfall- und Ausfallstatistiken anderer Serien (Racing-Reference, racingsportscars.com) für Renndauer/Langstrecke.

## Todesfälle je Strecke: Wikipedia-Liste gegen Motorsport Memorial (14.12.2026, Messung)

Nutzer: „erst Wikipedia-Liste, dann Motorsport Memorial — wie groß ist der Unterschied?“ Abruf 14.12.2026, Rohdaten nicht
im Repo. `tests/strecken-tote-wiki.js` („List of driver deaths in motorsport“, Rohtext): **689 Todesfälle** aller Serien,
165 auf 37 Strecken, auf denen auch die F1 fuhr. `tests/strecken-tote-mm.js` (motorsportmemorial.org, Abfrage je Strecke,
49 F1-Strecken mit Eintrag im MM-Verzeichnis; ohne Eintrag = 0, z. B. Bahrain, Baku, Hungaroring, Shanghai):
**443 getötete Fahrer** (dazu Streckenposten, Zuschauer, Offizielle). **Die Wikipedia-Liste enthält 37 %** davon — sehr
ungleich: Silverstone 4 von 35 (11 %), Brands Hatch 3/28, Interlagos 2/15, Nürburgring 16/57 (28 %), Monza 10/34; dagegen
Suzuka 9/10, Fuji 9/12, Indianapolis 28/42. Wikipedia zitiert fast durchgehend MM als Quelle — MM ist die vollständige
Grundlage. Spitze MM (Fahrer): Nürburgring 57, Indianapolis 42, Silverstone 35, Monza 34, Brands Hatch 28, Spa 27,
Riverside 21; Monaco nur 3.
Messfallen: (1) Mehrdeutige Ortsnamen — Phoenix/Miami/Las Vegas/Dallas/Detroit sind in den Listen meist Ovale, keine
F1-Stadtkurse (nur über exaktes Linkziel zuordnen); Valencia F1 (Stadtkurs) ≠ Ricardo Tormo; Zeltweg und Spielberg teilt
MM in einen Eintrag. (2) Die Zahlen messen Gefahr × Betrieb: Silverstone und Brands Hatch tragen jahrzehntelang
Club-Rennen — ohne Zahl der Veranstaltungen je Strecke ist das kein Tödlichkeitsfaktor.

**F1-Wochenenden allein (Nutzer 14.12.2026), `tests/strecken-tote-f1.js`:** `data/fatal-accidents.js` (MM), Serie F1-WM, Rennen/
Training/Quali/Warm-up ohne Testfahrten, dem F1DB-Rennen 0–8 Tage danach zugeordnet: **24 Tote an GP-Wochenenden**
(50er 4/74 Rennen · 60er 7/99 · 70er 8/144 · 80er 2/156 · 90er 2/162 · 2000er 0 · 2010er 1/198 · 2020er 0). Indy 500
1950–60: 7 Tote in 11 Rennen = 0,636 — entspricht `INDY_DEATH_RATE` (eigene Gewichtung, bleibt). Erwartung je Rennen = Tote
je Wochenende des Jahrzehnts; Faktor geschrumpft zum Typ-Mittel mit Gewicht 3 erwarteten Toten. Typ: Rennstrecke 19/18,3 =
1,04 · **Stadtkurs 2/3,6 = 0,56** · Landstraße 3/2,1 = 1,41. Strecken: Nürburgring 1,60 (4 / 1,45), Imola 1,57, Rouen 1,58,
Reims 1,43, Monza 1,20, Spa 1,17 … Silverstone 0,73 (0 / 1,26), Monaco 0,55 (1 / 1,89). Einmalige Strecken bleiben nahe
am Typ: Ain Diab 1,71, Pescara 1,39 (nicht 100 % / 0 %). Moderne Strecken ohne Tote (Bahrain 1,02) bleiben beim Typ —
dort ist die Ära-Tödlichkeit ohnehin ~0. Messfalle: Indy-Trainingstote liegen Wochen vor dem Rennen (Zuordnung übers Jahr).
Stadtkurse: viele Unfälle (×1,45), aber wenige Tote (×0,56) — die Tödlichkeit je Unfall liegt dort bei ~0,4.

**Korrigiert (Nutzer 14.12.2026: „ist Imola wirklich gefährlicher? … es gibt nicht das eine Spa-Layout“):** die Faktoren oben sind
überholt. (1) **Einzelne Strecken belegen die Daten nicht:** Log-Likelihood (Gamma-Poisson, `--guete`) steigt mit dem
Schrumpf-Gewicht bis unendlich (1: −30,27 · 3: −28,38 · 8: −27,68 · 20: −27,41 · 1000: −27,23) — 24 Tote zeigen nur Unterschiede
zwischen Typen. Imola 1,57 war ein Wochenende (1994: 2 Tote gegen 0,25 erwartet; Wikipedia alle Serien 3, Spa 12). Gewicht 3 → 20.
(2) **Altes und neues Layout sind verschiedene Strecken:** Nordschleife 4 Tote in 22 Rennen (1,35 erwartet), GP-Kurs 0 in 19;
Spa 14,1 km 2 in 18 (1,12), Spa 7 km 0 in 40. F1DB führt den Typ je Layout (`f1db-races` circuitType: ROAD), `f1db-circuits` nur
den heutigen. Typ je Layout: **Landstraße 9/4,6 = 1,97 · Rennstrecke 13/15,9 = 0,82 · Stadtkurs 2/3,6 = 0,56** (vorher 1,41/1,04/0,56).
Sotschi (F1DB ROAD) zählt als Rennstrecke. Andere große Umbauten (Hockenheim, Österreichring, Interlagos, Monza, Silverstone, Buenos
Aires, Mexiko, Paul Ricard, Watkins Glen): höchstens 2 Tote je Layout — Trennung wäre geraten. Faktoren: Nordschleife 2,03 / GP-Kurs
0,82 · Spa 1,96 / 0,81 · Rouen 1,99 · Imola 0,91 · Monza 0,88 · Silverstone 0,77 · Monaco 0,56.
(3) **Unfälle, trocken, alt/neu** (roh): Nürburgring 1,40/0,82 (z 2,0) → `STRECKEN_UNFALL` getrennt 1,22/0,85 (vorher beide 1,00);
Spa 0,74/1,16 (z −1,3) bleibt zusammen; auffällig, nicht getrennt: Buenos Aires 0,66/1,53 (z −2,8), Mexiko 0,15/0,98 (z −2,1).
Typ-Mittel Unfälle je Layout: Stadtkurs 1,45 · Rennstrecke 0,87 · Landstraße 1,04 (Tabelle neu erzeugt, meist ±0,01, Landstraßen +0,06–0,09).

**Eingebaut (14.12.2026, nach v0.9.21.94):** `STRECKEN_TOD` + `_streckenTod`, Layout-Wahl `_streckenWert` (`<id>-alt` vor 1980), je
Saison auf das Kalendermittel normiert. Rennen: `ERA_ACCIDENT_LETHALITY` × Tod-Faktor ÷ Unfall-Faktor (sonst zählt der
Unfall-Faktor doppelt), Spättod läuft mit, Verletzungen unverändert; Training/Quali: Wochenend-Würfel × Tod-Faktor; Indy 500
unverändert. `tests/strecken-tote-sim.js` (5 Startjahre × 6 Saisons × 40, zwei Läufe = 2400 Saisons): erwartete Tote je Strecke
gegen die Tabelle r = 0,87, ohne Faktor −0,05; Nordschleife 1,32 → 1,92, Spa alt 0,90 → 1,40, Monaco 1,19 → 0,46. Tote je Saison
unverändert: 50er 0,376 → 0,377 · 60er 0,650 → 0,680 · 70er 0,589 → 0,594 · 80er 0,190 → 0,194 · 90er 0,192 → 0,195. Gewürfelte Tote
(Realismus 300) gegen Erwartung mit Faktor: niedrig 698/717, mittel 892/897, hoch 1121/1130. Ticker-Parität 40/40.
Messfallen: (a) r misst gegen die eigene Tabelle — belegt den Einbau, nicht die Tabelle. (b) Normierung staucht: in den 50ern sind
viele Kurse Landstraßen, Spa alt landet bei ~1,4 statt 1,96. Nachgerechnet auf den echten Kalendern: Landstraße 7,6 Tote gegen real 9,
Rennstrecke 14,2/13, Stadtkurs 2,2/2 — im Rauschen, darum nicht auf 3,0 nachgeeicht. (c) Ein Lauf allein streut (erste Messung 186/218).

### 17.12.2026: Eine WM-Rangfolge für alle Plätze (`wmRangfolge`)
**Anlass:** 1975 punktgleich van Rouven / Stewart, kein klarer Weltmeister. Der WM-Stand löste Gleichstände nach Einstellung auf
(Durchschnittsplatz oder Zieleinfahrten), der Titel sortierte nur nach Punkten: Es gewann, wer zuerst in der Tabelle stand.
**Regel mit Punkten:** Siege, zweite, dritte … Plätze → direkter Vergleich Rennen → Quali → erste Meldung → Name.
**Regel punktelos (Nutzer 17.12.2026):** höchste erreichte Stufe (Ziel → gestartet → DNS → DNQ → DNPQ) → Durchschnittsplatz →
erste Meldung der Saison → direkter Vergleich Rennen → Quali → Name. Einstellung „Gleichstand-Regel“ entfernt. Endrang je Zeile im Archiv (`rang`); ältere
Saisons nur nach den leichten Feldern, gespeicherter Weltmeister unter Punktgleichen oben. Team-Stufen für den Fahrermarkt unverändert nach Punkten.
**Häufigkeit** (je eine Saison, `tests/wm-gleichstand.js`): punktgleiche Paare mit Punkten 12 (1955), 10 (1975), 15 (1989), 2 (2012);
Fahrer ohne Punkte 75 / 27 / 22 / 3. Gleichstände unter Punktefahrern sind also normal, nicht selten.
**Wirkung auf die Bewertung** (`leistungRelativZumAuto` nutzt den WM-Rang; je 10 Saisons, derselbe Endstand mit alter und neuer
Reihenfolge bewertet), mittlere Änderung der Zufriedenheit in Punkten, mit Punkten / punktelos: 1955 0,18/5,33 · 1965 0,36/4,13 ·
1975 0,29/5,39 · 1985 0,35/3,06 · 1995 0,24/2,94 · 2015 0,08/0,30; größte Einzeländerung 22. Unter 40 fallen fast gleich viele:
139 → 153 (1955, n 609), 185 → 183, 128 → 130, 60 → 58, 49 → 48, 30 → 30. Entlassungsquoten über mehrere Saisons nicht gemessen.
**Messfallen:** (a) Der direkte Vergleich geht bei drei Gleichen im Kreis, als Sortierfunktion liefert er je nach Startreihenfolge
anderes — darum Duell-Bilanz in der Gruppe. (b) Test immer mit umgedrehter Tabellenreihenfolge, sonst gewinnt der Zufall unbemerkt richtig.

### 17.12.2026 (2): Disqualifikation in der Fahrerbewertung
**Vorher** zählte eine DSQ in der Bewertung wie ein Ausfall: Abzug im Saison-Score, kein Zielplatz, Teamduell verloren. **Jetzt** (Nutzer) zählt der
Platz auf der Straße (`strassenPlaetze`, aus `dsqFahrPos`); WM-Stand, Statistik und angezeigte Duelle (rW/rL) bleiben offiziell, die Bewertung
dreht das Duell über `h2hSeason.dsqPlus`. Verlorene Punkte wirken weiter über den WM-Rang.
**Begründung aus F1DB:** 161 DSQ-Zeilen, nur rund 25 klare Fahrerfehler (rote Ampel 6, Fehlstart 5, rückwärts in der Box 3, schwarze Flagge 2 …);
Technikverstöße 25, Untergewicht 15; Anschieben und fremde Hilfe (~30) nicht eindeutig. Im Spiel trifft die DSQ einen Zufälligen im Ziel.
**Wirkung je Fall** (`tests/dsq-bewertung.js`, ein Rennen nachträglich gestrichen): Saison-Score als Ausfall 0,902 → 0,848 (P1, 1995),
0,658 → 0,619 (P2, 2015), 0,963 → 0,906 (P3, 1975); jetzt unverändert bis auf den Bonus für die schnellste Runde.
**Messfalle:** `_getAvgDnfPenalty` zählte die DSQ als Ausfall mit und verschob dadurch den Score aller Ausfälle minimal; jetzt ausgenommen.

### 17.12.2026 (3): Verträge beim Saisonstart, Gastauftritte, verlorene Transfer-Chronik
**Anlass:** Nutzer-Spielstände 1982 (Arie van Rouven) und 2025_R20 (Tsunoda 2024 zwei Rennen bei Haas).

**Vertragsbruch.** Nicht der Markt, sondern zwei Schritte in `startNewSeason`: `fillEmptyTeamSeats` → `acquireSeatDriver` nahm für ein Top-Team mit
leerem Cockpit den Schnellsten im Feld ohne Blick auf den Vertrag, `releaseGridFillers` setzte fest verpflichtete Aushilfen wieder frei. Jetzt: erst
freie Fahrer, dann einer der drei Besten schwächerer Teams, frische Unterschrift (`_movedThisSeason`) tabu, gelockert nur ohne andere Kandidaten.
Größter Posten war ein dritter Schritt: `_vertreterParken` schickte jeden, der in diesem Jahr **real** nur Vertreter war, in den Pool, auch mit
Vertrag im Spiel (Schumacher 1991, Mansell 1995, Button 2017). Jetzt gilt ab dem zweiten Jahr der Vertrag, im Startjahr weiter die reale Rolle.
`tests/wechsel-waechter.js 1955,1970,1990,2010 8 6`, Besitzer-Fahrer und Aushilfen ohne Wintervertrag ausgenommen, vorher → jetzt:

| Start | verlängert, dann anderes Team | laufender Vertrag, anderes Team | Vertrag, aber Pool statt Cockpit | davon ohne Chronik-Eintrag |
|---|---|---|---|---|
| 1955 | 32 von 518 → 2 von 548 | 27 von 576 → 5 von 613 | 207 → 171 | 243 → 0 |
| 1970 | 22 von 410 → 0 von 510 | 29 von 545 → 16 von 573 | 151 → 76 | 163 → 0 |
| 1990 | 7 von 301 → 0 von 379 | 10 von 685 → 1 von 758 | 110 → 2 | 119 → 1 |
| 2010 | 0 von 324 → 0 von 362 | 0 von 629 → 0 von 668 | 49 → 3 | 49 → 0 |

(Letzte Spalte zählt anderes Team und Pool zusammen.) Was bleibt, ist gewollt: Rauskauf durch ein Top-Team, Privatier ohne Meldung, Landsmann-Regel,
keine Meldung in der Saison. Jeder Fall steht mit Grund in der Transfer-Chronik (`_vertragsWaechter`, Rauskauf als `buyout`).
Kader unverändert (`roster-drift.js`, Fahrer je Team 1974–78: 2,81/2,38/2,43/2,32/2,01 → 2,81/2,38/2,38/2,20/1,97; 1995–99 2,00–2,10 → 2,00).

**Gastauftritte ab 1980.** F1DB bis 2026: hin und zurück nur Streiff 1985, Russell 2020, Lawson 2026. Das Los schickte Fahrer ohne Anlass weg und
ließ beim Gastteam jemanden grundlos aussetzen. Ab 1980 gibt es drei Wege nicht mehr (Los H, `_leereTeamsBesetzen` aus dem Feld, `_sollUmleitung`:
Prost/McLaren 1982 als Gast bei Theodore). Neu `_leihfahrerHolen`: kurzer Ausfall (≤ 3 Rennen), dem Team fehlt wirklich ein Wagen, Fahrer eines
schwächeren Teams, Vertreter daheim. `LEIHE_CHANCE` ab 2020 = 0,25, davor 0 — **geschätzt** aus 2 Fällen, nicht geeicht.

**Transfer-Chronik.** `processTeamChanges` leerte `seasonTransfers` vor dem Archivieren: 13 archivierte Saisons mit 0 Einträgen von unterwegs. Jetzt
`_unterwegs` / `alleSaisonWechsel()`. Alte Saisons bleiben ohne diese Einträge.

**Messfallen:** (0) Die erste Messung zählte nur Fahrer, die noch im Feld standen; wer in den Pool rutschte, fehlte (1990: 110 Fälle). (1) `startNewSeason` kopiert alle Fahrer per JSON — eine Falle auf dem Objekt geht dabei verloren. (2) Moderne Stammfahrer tragen
einen vollen `scheduledRaces`-Plan, nicht `null`; „kein Plan = Stammfahrer" fand ab 1990 niemanden. (3) `indy-500-vs-gp.js` ist nicht stabil: im
alten Stand 3 von 12 Läufen rot (1952/1958 30 statt 33 ± 2 Starter).

### 17.12.2026 (4): Tyrrell steigt 1970 mitten in der Saison mit einem starken Fahrer ein

**Vorher** (`tests/team-einstieg.js`, 12 Läufe ab 1970 und 1966): den Wagen fuhr ein zufälliger Gast mit Gewicht auf Schwache
(Pace-Rang bis 38), in jedem Lauf mit Lücken von 1–10 Rennen, einmal gar keiner; 1971 war er nur in 2 von 12 Läufen noch dort.
**Jetzt** (Nutzerwunsch, halb-fiktional): `TEAM_EINSTIEG` lost das erste Rennen zwischen 4 und 11 aus, `_einsteigerHolen` holt einen der sechs
schnellsten Fahrer bis 35 aus laufendem Vertrag, das alte Team besetzt nach, Vertrag bis 1972. Je 60 Läufe: ab 1970 59, ab 1966 57 in Ordnung;
1971 noch dort 59 und 58. Pace-Rang 1–8 in 118 von 120 Fällen, am häufigsten Stewart 25, Hulme 20, Rindt 19, Ickx 17.
In 3 Läufen war er 1971 weg; in der Vormessung waren solche Fälle Unfalltod, für diese drei nicht einzeln geprüft. Die Teamstärke musste nicht angefasst werden: Tyrrell hat laut Daten 1971 das beste Auto (1970 Rang 11).

**Messfallen:** (1) Ohne Schutz warb ein Team den Fahrer in 2 von 12 Läufen noch in derselben Saison wieder ab (Amon nach einem Rennen), und im
ersten Winter beendeten Rindt und Clark ihre Karriere nach realem Vorbild → `_aufbauBis` sperrt beides für dieses Jahr. (2) `_vertretung` bleibt nach einer
Vertretung für immer am Fahrer; ohne Jahresprüfung fehlten Stewart, Ickx und Amon in der Auswahl und ein 72er rückte nach (galt auch für
`_leihfahrerHolen`, dort behoben).

### 17.12.2026 (5): Schein-DNQ – wer real nicht meldete, scheitert nicht an der Quali

**Ursache:** `RACE_GRID` kennt nur die Starter. Blieb das Feld real klein, weil weniger meldeten, machte der Startplatz-Deckel jeden Überzähligen zum DNQ.
Neu: `RACE_DNQ` (F1DB, DNQ + DNPQ je Rennen, aus `tools/build-race-grid.js`) und `_meldeAbsagen`: über Starter + reale DNQ (bei realen DNQ + 3 Luft) meldet niemand.
`tests/schein-dnq.js` 1950–95 je 4 Startsaisons, vorher → jetzt:

| | real | vorher | jetzt |
|---|---|---|---|
| DNQ je Rennen, 283 Rennen ohne reales DNQ | 0 | 1,71 (64 Rennen ≥ 3) | 0,00 |
| DNQ je Rennen, 287 Rennen mit realem DNQ | 4,70 | 4,47 | 4,56 |
| davon 1950er | 6,13 | 4,66 | 3,59 |
| Starter, Rennen ohne reales DNQ | 21,99 | 20,72 | 20,82 |

Fortgesetzte Spielstände (5 × 10 Saisons ab 1952–79): 0 von 278 Rennen mit Schein-DNQ.

**Boykotte werden ausgelost** (`BOYKOTTE`, Wahrscheinlichkeit je Nation, gesetzt, nicht gemessen). Imola 1982 (real 14 Wagen): 40 Läufe 12–14 Starter, Ferrari, Alfa Romeo, Osella
immer, ATS 33, Renault 27, Ligier 18, jedes britische Team 4–14. Kyalami 1985 (real 20): 16–20 Starter, Ligier in 4 von 40. Hinweis am Rennergebnis, auch im Archiv.
Wer real nur das Boykott-Rennen ausließ, hat 15 von 16 Rennen; der Streckenwurf verteilte diese Lücke bisher auf ein beliebiges anderes Rennen (behoben für Team und Fahrer).

**Messfallen:** (1) `team.nation` ist fast immer der Platzhalter 🏁; Teamland nur über `nationOfTeamKey`. Die erste Fassung ließ Ferrari in Imola jedes zweite Mal fehlen.
Dieselbe Lücke haben `_praesenzWurf` und `_zweitwagenPlan` (Heimsog der Teams wirkte dort nur bei den Sonderfällen) — behoben, siehe (6); ebenso (2) und (3). (2) Britische GPs der 1950er haben schon
vorher viel zu wenige Starter (1954 real 31, Spiel 16; 1956 real 28, Spiel 13). (3) Rund 3 % der Zielabstände sind negativ („+-7.241“), auch vorher (240 von 8.537).

### 17.12.2026 (6): Britische GPs zu leer, Heimsog der Teams, negative Abstände

**Zwei Ursachen für die leeren 1950er-Felder.** (a) `team.nation` = 🏁, also kein Heimsog; jetzt `_teamIoc`. (b) `build-vertretungen.js` zählte das Team nach Konstrukteur, nicht nach
Rennstall: Moss 1954 (eigener Maserati) galt als Vertreter für Schell, Ascari 1952 als Vertreter für Rudi Fischer; beide starteten ohne Cockpit im Pool. Team = Konstrukteur + `entrantId`.
Reine Vertreter je Dekade alt → neu: 1950er 141 → 45, 1960er 98 → 31, 1970er 61 → 66, 1980er 54 → 56, danach unverändert.

| Starter (`schein-dnq.js`, 4 Läufe) | real | vorher | nur Heimsog | beides |
|---|---|---|---|---|
| Silverstone 1954 | 31 | 17,0 | 22,3 | 25,0 |
| Silverstone 1956 | 28 | 15,5 | 15,8 | 23,0 |
| 1950er, Rennen ohne reales DNQ | 20,27 | 18,02 | 18,22 | 18,91 |
| 1950er, DNQ bei realem DNQ | 6,13 | 3,84 | 3,47 | 5,25 |
| 1960er, Rennen ohne reales DNQ | 18,88 | 17,35 | 17,41 | 17,62 |

1970er unverändert (23,27 → 23,05, Streuung). Silverstone 1952 bleibt bei 22 statt 31. Vier fortgesetzte Saisons (je 3 Läufe): Starter gleich oder bis +1,4, Kader Ende der 50er größer
(1959–61 42–43 → 57–59), größtes Team 1960 5,2 → 6,4 Wagen.

**Heimsog** (`heimsog-sim.js`, Teams mit Teilsaison, Start beim Heimrennen gegen sonstige Rennen):

| | real | vorher | jetzt |
|---|---|---|---|
| 1950er | 86 / 33 % | 55 / 40 % | 75 / 35 % |
| 1960er | 68 / 35 % | 58 / 41 % | 74 / 40 % |
| 1970er | 82 / 48 % | 62 / 59 % | 67 / 58 % |

Die Gewichte in `_praesenzWurf` blieben unangetastet. („vorher“ lief mit den neuen Vertretungsdaten, misst also nur den Heimsog.)

**Negative Abstände:** Boxenpech, Undercut und Zwischenfall tauschen Plätze, ohne den Score zu ändern; `gapSec` kam aus dem Score. Jetzt bekommt Platz n den n-ten Abstand:
0 von 1.202 negativ oder unsortiert (vorher 240 von 8.537). Alte Rennen ordnet nur die Detailanzeige um, der Spielstand bleibt.

### 17.12.2026 (7): Fahrer und Rennen beim Nachbarn — Nordamerika (Negativergebnis, nichts geändert)

Frage: Brauchen US-amerikanische, kanadische und mexikanische Fahrer eine Regionsvorliebe, wie sie Teams haben? **Nein, das Spiel trifft es schon.**
`fahrer-nachbarrennen.js` (F1DB) und `fahrer-nachbarrennen-sim.js` (Spiel), nur Teilzeitfahrer (höchstens die Hälfte der Saisonrennen):

| Antritt beim Nachbarrennen | real | Spiel Startjahr | Spiel Folgesaisons |
|---|---|---|---|
| 1960er | 34 % (20/58) | 44 % (135/310) | 27 % (60/225) |
| 1970er | 26 % (9/34) | 27 % (45/166) | 25 % (25/99) |
| 1980er | 33 % (5/15) | 24 % (6/25) | — |

Real sonst: daheim 74 / 69 / 55 %, außerhalb der Region 9 / 13 / 11 %, Fremde in der Region 6 / 17 / 17 %. Der Nachbareffekt ist echt, aber halb so stark wie das Heimrennen.
Im Spiel entsteht er ohne eigene Regel. 1950er ohne Nachbarrennen, ab 1990 nur 3 reale Fälle.
**In Europa kaum zu sehen** (Nachbar 14 / 16 / 18 % gegen 14 / 8 / 14 % außerhalb; die 1960er passen auch zur Reisescheu nach Übersee), Südamerika deutet ihn an (16 von 26), Fallzahl zu klein.

### 17.12.2026 (8): Privatiers fahren in ihrer Heimat, nicht in der ihrer Marke

`privatier-heimat.js` (F1DB 1950–79, Privatrennställe ohne volle Saison; Land des Rennstalls aus `seasons-entrants`). Nur Rennställe, deren Wagen aus einem anderen Land kommt:

| Antritt | im Land des Rennstalls | im Land der Marke | sonst |
|---|---|---|---|
| 1950er | 69 % (52/75) | 36 % (40/112) | 25 % |
| 1960er | 81 % (71/88) | 24 % (29/119) | 17 % |
| 1970er | 89 % (39/44) | 27 % (15/55) | 20 % |

Der Rennstall zieht auch fremde Fahrer mit: Fahrer aus anderem Land starten in der Heimat des Rennstalls zu 33 / 41 / 32 % (sonst 13 / 25 / 22 %), in ihrer eigenen zu 65 / 57 / 57 %.
Landsmann des Rennstalls sind 79 / 70 / 53 % der Fahrer. Das Spiel kennt kein Rennstall-Land, nur das des Fahrers.

### 17.12.2026 (9): Heimat-Vorliebe läuft schleichend aus, Einsteiger kommen daheim ins Auto

**Real.** Teilzeitfahrer, Odds daheim gegen sonst (Stufe 6, `--bis=2000 --schritt=5`): 1965–69 18 · 1970–74 14 · 1975–79 11 · 1980–84 3,3 · 1985–89 2,0 · 1990–94 1,8 · 1995–99 2,2.
Der Abfall liegt um 1980, nicht 1970. Ab 1980 steckt der Effekt vor allem im **Einstieg** (Stufe 7): Wer erst nach dem Auftakt dazukam, fuhr sein erstes Rennen daheim zu
32 % (18/57, 1980er) · 21 % (9/42, 1990er) · 18 % (5/28, 2000er) · 0 von 19 ab 2010, zufällig wären 9 / 9 / 6 / 6 % (Alesi 1989 Frankreich, Berger 1984 Österreich).

**Geändert.** `HOME_PULL_KURVE` statt der harten Grenze 1970 (bis 1969 unverändert 4). `EINSTIEG_HEIM_KURVE` (bis 1984 14, 1989 10, 1994 3,5, 2005 2,5, 2015 1) an vier Stellen: Los um den Ersatzfahrer in
`acquireSeatDriver` (nicht bei Topteams, die nehmen den Besten), Lage des Rennblocks in `_pickPrivateerRaces` (0,35-fach, nur enge Blöcke ab 1972), Auffüllen gekürzter Pläne in `applyTeamPresenceToPlans` (vorher blind)
und Nation **erfundener** Ersatzfahrer (0,4 × Faktor Ziehungen aus dem Jahrzehnt-Topf; vorher ohne Blick auf das Rennen). Alle anderen Heimrennen-Regeln galten für erfundene Fahrer schon.

`privatier-heimat-sim.js`, Startjahr und Folgesaisons zusammen außer wo getrennt:

| | real | vorher | jetzt |
|---|---|---|---|
| Privatiers daheim 1970er (Start / Folge) | 68 % | 61 / 65 % | 75 / 79 % |
| Teilzeit daheim 1970er (Start / Folge) | 66 % | 46 / 49 % | 56 / 58 % |
| Teilzeit daheim 1980er | 40 % | 29 % (175/595) | 39 % (437/1129) |
| Teilzeit daheim 1990er | 34 % | 32 % (118/368) | 32 % (126/394) |
| Teilzeit daheim 2000er | 32 % | nicht gemessen | 36 % (71/197) |
| Einstieg daheim 1970er (Start / Folge) | 54 % | 36 / 31 % | 39 / 43 % |
| Einstieg daheim 1980er | 32 % | 13 % (39/292) | 30 % (167/562) |
| Einstieg daheim 1990er | 21 % | 15 % (26/176) | 22 % (40/186) |
| Einstieg daheim 2000er | 18 % | nicht gemessen | 19 % (23/123) |
| dasselbe, nur erfundene Ersatzfahrer (`--echt=0`) 1980er / 1990er | 32 / 21 % | — | 33 / 18 % (85/258, 30/168) |

1950er/60er praktisch unverändert (Privatiers 71–81 %, real 67–68 %). Starter je Rennen 1970er 23,4 / 23,6 → 23,4 / 23,7, Melder 26,8 / 26,6 → 26,5 / 26,6, Streuung 2,39 / 2,51 → 2,32 / 2,54.
**1970er bewusst nicht weiter gezogen:** Privatiers liegen über real, alle Teilzeitfahrer darunter; jeder Faktor bessert das eine und verschlechtert das andere. „Privatier“ heißt im Spiel Rolle im Team, in F1DB Rennstall ungleich Werk.
`team-einstieg` einmal rot (10/12 statt 11/12 im Jahrgang 1966): Zufall, neu 186/192 gegen alt 95/96 Läufe in Ordnung.

⚠ **Messfalle:** `results[].dnq` und `.dnpq` sind Listen von **ID-Strings**, nicht von Objekten. Die ersten Läufe lasen `r.driver` und zählten deshalb keinen DNQ mit; Stammfahrer von Coloni oder Zakspeed sahen
dadurch wie Teilzeitfahrer aus. Alle Zahlen oben sind mit richtiger Zählung neu gemessen (F1DB führt DNQ, DNPQ und DNS als Meldung).

### 17.12.2026 (10): Konstrukteurstitel standen unter einem zweiten Team-Eintrag

**Ursache.** `startNewSeason` buchte den Titel auf `teamChampion.histId || teamChampion.id`. WM-Einträge tragen keine histId, also entstand je Weltmeister-Team ein zweiter Eintrag in `allTimeStATS.teams`:
„FER“ mit 21 Titeln und 0 Rennen neben „Ferrari“ mit 0 Titeln. Stand 1950–2025: 12 solche Doppel. Echte Titel vor Spielstart fehlten immer (Start 2025: Ferrari 0 statt 16).
**Behoben.** Buchung über `_teamAllTimeKey` (Eintrag gleichen Namens mit den meisten Rennen); Tabelle und Team-Steckbrief zählen aus der Weltmeister-Liste (`_teamTitel`). Altstände werden nicht umgeschrieben, leere Doppel nur ausgeblendet.
Geprüft mit `rekorde-filter.js`: Titelsumme 76/76 (Stand 1950–2025), 29/29 (1984 + 3 Saisons), 4/4 (1950 + 4); keine neuen leeren Einträge. Laufende Serien decken sich mit einer getrennten Zählung aus den Rohdaten (20, 5 und 8 Serien).

⚠ **Messfalle:** `allTimeStATS.teams[x].championships` ist in Ständen bis v0.9.21.101 unbrauchbar (Titel am Doppel-Eintrag, echte Jahre fehlen). Immer `_teamTitel()` nehmen.
**Serien über die Dekadengrenze.** Jeder Dekaden-Topf führte einen eigenen Serienzustand, gezählt wurde nur das Teilstück der Dekade; der Hinweis im Tab versprach die volle Länge. Jetzt läuft die Serie einmal je Schlüssel und zählt in jeder berührten Dekade voll.
Gegenzählung aus den Rohdaten über alle Dekaden deckt sich: Stand 1950–2025 399 Zeilen, davon 15 über eine Dekadengrenze.

### 17.12.2026 (11): Weltmeister-Tabellen gegen die deutsche Wikipedia

**Abgleich.** Plätze 1–3 der Fahrer-WM (1950–2023) und der Konstrukteurs-WM (1958–2023) aus F1DB gegen die `Liste der Formel-1-Weltmeister` der deutschen Wikipedia: Name, Punkte, Siege, Team, Alter. **408 von 420 Plätzen gleich**, die Zahl der Rennen je Saison immer.
Die 12 Abweichungen:
- Gerundete Drittelpunkte 1954 (2).
- Emerson Fittipaldi (4): geboren am 12.12., die Wikipedia gibt das Alter vor dem Geburtstag an, das Spiel das im Kalenderjahr erreichte.
- Moss 1957 mit Maserati und Vanwall, Schreibweise „Lotus F1“ 2012 (2).
- Konstrukteurspunkte 1961 (Ferrari 45, Lotus 35 statt 40 und 32) und 2020 (Mercedes 547 statt 573), Siege Ferrari 1966 (3 statt 2). Hier bleibt F1DB die Quelle.

⚠ **Messfalle:** Die Klassen `overflow-x-auto` und `px-3` stehen im Markup, sind im CSS der `index.html` aber nicht definiert und wirken nicht. Für Scrollkarten `style="overflow-x:auto"` nehmen. Handy 390 px: Top-3-Tabelle 1092 px Seitenbreite vorher, 390 nachher.
Beobachtung, nicht geändert: die All-Time-Tabelle der Teams ist bei 390 px 648 px breit.

### 18.12.2026: Todesfall-Beobachtungen aus den Spielständen 1964 und 1999 behoben

Die Beobachtungen aus „17.12.2026 (12)“ (unten) sind behoben. Raten und Anzahl der Todesfälle sind unverändert, gespeicherte Orte alter Spielstände bleiben stehen.
- **Unfallort (`_nonWmOrt`):** „Nicht-WM-Rennen“ nur bis 1983 (letzter Lauf: Race of Champions 1983). Reine Indy-Fahrer ohne Cockpit verunglücken bei Champ-Car, Midget oder Sprint-Car. „AAA-Champ-Car“ heißt ab 1956 „USAC-Champ-Car“, weil die AAA den Motorsport nach 1955 aufgab.
- Gegenprobe mit je 300 Saisonwürfen 1954, 1958 und 1990: kein Indy-Fahrer an einem F1-Ort, kein F1-Fahrer an einem Indy-Ort, 1990 nur Testfahrt und Sportwagen. Der Pool-Anteil ist dabei erheblich: 1954 waren 112 von 178 Pool-Toten reine Indy-Fahrer, 1958 122 von 143. Vorher bekamen sie alle F1-Orte.
- **Zeitpunkt (`_todesZeitpunkt`):** Der Nekrolog zeigt ihn jetzt bei Toden außerhalb der WM. ⚠ **Messfalle:** Die Jahreszahl steht je nach Rennen vorn („1986 Belgian Grand Prix“) oder hinten („Grosser Preis von Deutschland 1954“).
- **Nachruf:** Ein einzelner Start, Sieg oder Titel bekommt das Verb in der Einzahl („steht 1 Grand-Prix-Start“).
- **McGuire:** Zwei Stellen hatten die Namensregel als Kopie im Code und nutzen jetzt `formatConstructorName`.
- Nicht geändert: die Menge der Toten ohne Cockpit (simuliert 6, real 26). Die reale Zahl ist eine Obergrenze, kein Sollwert.
- **F1 und Indy getrennt (`_necroSzene`):** Der Nekrolog hat eine zweite Filterreihe und trennt innerhalb eines Jahres. Anlass war der Eindruck, in einzelnen Jahren stürben zu viele US-Fahrer auf einmal. Die Zahlen widerlegen das (Spielstand 1964 gegen Motorsport Memorial, 1952–1962):

  | | simuliert | real | höchstes Jahr simuliert | höchstes Jahr real |
  |---|---|---|---|---|
  | F1 | 23 | 34 | 4 (1961) | 6 (1957, 1958) |
  | Indy | 21 | 31 | 5 (1959) | 6 (1955) |

  ⚠ **Messfalle:** Die reale Liste zählt auch Ehemalige bis 10 Jahre nach ihrer letzten F1-Saison und ist deshalb eine Obergrenze. Im Spiel endet die Indy-Szene 1960.
  ⚠ **Messfalle:** `seasonDeaths[].driver` ist eine Kurz-ID („SAMHAN“) und `histId` fehlt bei Pool-Toten. Erkannt werden sie über den Namen als Slug.

### 17.12.2026 (12): Nekrolog mit realen Fällen vor dem Spielstart, Todesfälle im Spielstand 1982–1998

Der Nekrolog zeigt jetzt auch die realen tödlichen Unfälle aus `data/fatal-accidents.js` (Motorsport Memorial, nur bis 10 Jahre nach der letzten F1-Saison), deren Unfalljahr vor dem ersten simulierten Jahr liegt. Es gilt dieselbe Grenze wie im Steckbrief, nichts davon wird gespeichert.
- Spielstart 1982: 106 reale Fälle (WM-Wochenende 21, außerhalb 42, ohne Cockpit 43). Start 1974: 98. Start 2025: alle 117.
- Einordnung: WM = Serie „Formel-1-WM“ oder Indy 500 im Mai bis 1960, jeweils mit Training, Qualifying, Warm-up oder Rennen. F1-Testfahrten (de Angelis, Revson, Depailler) zählen als „außerhalb“. „Ohne Cockpit“ heißt: kein F1-Konstrukteur im Unfalljahr laut `D_CON`.
- ⚠ **Messfalle:** Die Anzeige schnitt jede führende vierstellige Zahl als Jahr ab, für simulierte Namen wie „1986 Belgian Grand Prix“. Bei realen Anlässen wurde so aus „1000 km di Monza“ ein „km di Monza“ (Moser 1974). Reale Namen werden deshalb nicht mehr gekürzt. Bei Ortsangaben wird die Namensgeschichte („Zeltweg, called Österreichring from 1969 …“, „Mosport Park, offically called …“) abgeschnitten.

Spielstand `F1RPG_1999_R0_2026-12-12.json` (Start 1982, 17 Saisons): 5 Todesfälle simuliert. Real gab es im selben Zeitraum 9, gezählt in derselben Quelle: Villeneuve, Paletti, Stommelen, Winkelhock, Bellof, de Angelis, Gartner, Ratzenberger und Senna. Am WM-Wochenende waren es 2 simuliert gegen 4 real (Capelli Monaco 1989, Katayama Hockenheim 1992). Bei dieser Stichprobe ist das kein Befund über die Rate.
- **Fehler, behoben:** Bei Pool-Toten fehlte die Bilanz im Nachruf (Boesel 1984, Fabre 1986). Ihr Eintrag trägt kein `histId` und kein `obitStats`, und der Fahrer ist danach weder im Kader noch im Pool. `_necroObit` sucht jetzt über den Namen in `allTimeStATS` (nur Anzeige). Ergebnis: Boesel 8 Starts, Fabre 1.
- Beobachtungen, nicht geändert:
  - Der Ort „Nicht-WM-Rennen“ wird in jeder Ära gewürfelt (`NONWM_F1_VENUES`), obwohl es nach 1983 keine F1-Läufe außerhalb der WM mehr gab.
  - `timing` des Fabre-Eintrags lautet „vor dem 1986 Belgian Grand Prix“ (englischer Rennname); der Nekrolog zeigt `timing` bei Fällen außerhalb der WM gar nicht an.
  - Der Nachruf schreibt „Auf dem Papier stehen 1 Grand-Prix-Start“.
  - `formatConstructorName('mcguire')` ergibt „Mcguire“.

**Spielstand `F1RPG_1964_R0_2026-12-17.json`** (Start 1952, 12 Saisons simuliert, v0.9.21.103), dazu `f1rpg-review-todesfaelle-1964.json`: 44 Todesfälle, dazu 5 reale vor 1952. Vergleich mit den realen Fällen 1952–1963 aus derselben Quelle, eingeordnet wie im Nekrolog:

| | simuliert | real |
|---|---|---|
| WM-Wochenende (davon Rennen) | 15 (11) | 13 (8) |
| außerhalb der WM, mit Cockpit | 23 | 26 |
| ohne Cockpit | 6 | 26 |
| gesamt | 44 | 65 |

- Mit Cockpit passt die Menge. Den Abstand macht allein „ohne Cockpit“ aus, mit dem Faktor 4. ⚠ **Messfalle:** Die reale Liste führt jeden ehemaligen F1-Fahrer bis 10 Jahre nach seiner letzten Saison, auch die vielen USAC-Fahrer mit einem einzigen Indy-500-Start. Der Pool des Spiels enthält nur einen Teil davon. Der Faktor ist also eine Obergrenze und kein Sollwert.
- **Fehler, behoben (Anzeige):** Bei einem Tod durch Spätfolge zeigte der Nekrolog das Rennen, nach dem der Fahrer starb, als Unfallort und ohne Session. Cabianca stand so unter „1960 Indianapolis 500 · Runde 3“, obwohl sein Unfall beim GP von Italien 1959 war. Jetzt steht dort „🩹 Spätfolge · Unfall Gran Premio d'Italia 1959 · verstorben nach Indianapolis 500“.
- Beobachtungen, nicht geändert:
  - Pool-Tote bekommen immer F1-Orte (`NONWM_F1_VENUES`), auch reine Indy-Fahrer: Sam Hanks und Al Keller im „Sportwagen-Rennen“, Jim Rigsby im „Nicht-WM-Rennen“.
  - Früh gestorben sind mehrere spätere Weltmeister und Teamgründer: Ascari 1953, Surtees und G. Hill 1959, Brabham und McLaren 1961. Das Team Brabham steigt 1962 trotzdem ein, gewollt, denn `CONSTRUCTOR_DIES_WITH_FOUNDER` gilt nur für kleine Eigenbauten.

### 18.12.2026: „Überspringen" im Live-Ticker rechnete das Rennen ein zweites Mal (behoben)

`skipLiveRace` verwarf das geplante Ergebnis und rief `simulateNextRace` auf. `simulateRace` lief damit zweimal für
dasselbe Rennen, samt Nebenwirkungen: Todesfall, Ersatzfahrer und Pole konnten doppelt zählen. Jetzt wird das geplante
Ergebnis gewertet. `tests/rennmodus.js` vergleicht Plan und Wertung (1984, Reihenfolge gleich, Polsumme unverändert),
`ticker-paritaet.js --alle 40`: 40 von 40 identisch. Alte Spielstände bleiben, wie sie sind.

**Wegklicken = Abbruch (Nutzer 19.12.2026, behoben):** Escape oder Klick neben den Ticker wertete das Rennen nie, ließ aber
die Nebenwirkungen stehen. Gemessen 1957, 40 Abbrüche vor Rennen 1: 40 überzählige Poles, 4-mal geänderte Verletzungen,
1-mal neue Todesfälle. Jetzt sichert `startLiveRace` den Stand ohne Historie (höchstens 5 ms, auch in den Ständen 1964 und 1999),
und `abbrechenLiveRace` holt ihn zurück. Nach der Änderung: 150 Abbrüche 1957 ohne Rest, einer davon mit Todesfall; je 40 Abbrüche
1984 und in beiden Ständen byteweise gleich. Das gilt auch nach der Zielflagge. Gewertet wird nur über „Ergebnis übernehmen"
und „Überspringen". Ein neuer Versuch würfelt neu.

**Messfalle:** `sim-core.js` stellt Browser-Funktionen einzeln bereit. Ohne `structuredClone` meldete `ticker-paritaet.js`
„PARITÄT VERLETZT", obwohl nur 40 Rennen nicht lauffähig waren (0 abweichend).

### 31.12.2026 (10): Genesene kommen seltener ins alte Team zurück (`verletzte-rueckkehr.js`, eingebaut)

Nutzer: Rückkehr in Richtung real drücken; da nicht alle realen Fälle bekannt sind, schätzen. **Zielwert über alle Verletzten samt Karriereende**, weil die
reale Liste Karriereenden nicht vollständig markiert:

| zurück im Team bis Folgejahr / nie wieder | real (n 54) | vorher (n 521) | jetzt (n 678) |
|---|---|---|---|
| alle | 44 / 39 % | 70 / 19 % | 63 / 24 % |
| 1 Rennen verpasst | 69 / 23 % | 87 / 9 % | 82 / 8 % |
| 2–3 Rennen | 65 / 18 % | 76 / 14 % | 74 / 15 % |
| **ab 4 Rennen** | **17 / 63 %** | 34 / 44 % | **15 / 64 %** |

- **Regeln:** Karriereende je Schwere höher (mittel 0,05 → 0,12, schwer 0,35 → 0,50, Koma 0,50 → 0,65; Winterwurf 0,05/0,15/0,35 → 0,12/0,30/0,50):
  Karriereende durch Verletzung 11 → 18 % (real 19). Platz nicht mehr ewig reserviert (`VERLETZUNG_PLATZ_WEG`): ab 2 / 4 verpassten Rennen
  15 / 45 %, wenn ein Vertreter im Cockpit sitzt; im Winter 45 %, wenn der Fahrer weiter fehlt. Ansehen ≥ 75: × 0,3. Besitzer-Fahrer nie.
- **Ohne Karriereenden (Zählung wie in (9)):** 81 → 77 %, real 55 %. Der Rest ist vor allem Mischung: Das Spiel hat 48 % Ausfälle von einem Rennen, die
  reale Liste 30 %. Mit der realen Mischung gerechnet 74 → 65 %. In der Liste fehlen vermutlich gerade die harmlosen Fälle (Schätzung).
- **Bewusst nicht gedrückt:** Rückkehr nach einem verpassten Rennen. Real 13 Fälle, darunter schwere Unfälle am Saisonende (Jabouille 1980, Bernard 1991).
- **Keine weitere Stufe nötig:** real kamen nach 4–6 verpassten Rennen 2 von 12 zurück (Brundle 1984, Schumacher 1999), ab 7 Rennen ebenfalls 2 von 12
  (Wendlinger 1994, Massa 2009).
- **Negativergebnis:** 30 statt 15 % ab 2 Rennen: 2–3 Rennen 77 % (n 155) gegen 74 % (n 239), kein messbarer Effekt.
- ⚠ Der Winterwurf steht am Anfang von `processTeamChanges`: vorher würde der Chronik-Eintrag gelöscht und die Saisonbewertung braucht das Team.

### 31.12.2026 (9): Bekommen Genesene ihr Cockpit zurück? (`verletzte-rueckkehr.js`, Stand vor dem Eingriff in (10))

Frage (Nutzer): Haben Verletzte nach der Genesung eine realistische Chance auf ihr Cockpit? Lücke und Rückkehr auf beiden Seiten gleich aus
den Meldungen gezählt, Karriereende/Tod durch die Verletzung getrennt. Spiel: 8 Starts 1960–2016 × 12 Sims × 8 Saisons.

| | n | in der Saison zurück im Team | bis Folgejahr zurück im Team | gar nicht mehr gefahren | Stamm im Folgejahr: selbes / anderes Team / keins |
|---|---|---|---|---|---|
| real | 44 | 41 % | 55 % | 25 % | 32 / 23 / 45 % |
| Spiel | 434 | 75 % | 81 % | 10 % | 47 / 18 / 36 % |
| real, 1 Rennen verpasst | 13 | 54 % | 69 % | 23 % | 54 / 15 / 31 % |
| Spiel, 1 Rennen | 200 | 82 % | 89 % | 6 % | 53 / 20 / 27 % |
| real, 2–3 Rennen | 16 | 63 % | 69 % | 13 % | 25 / 38 / 38 % |
| Spiel, 2–3 Rennen | 166 | 79 % | 86 % | 6 % | 46 / 15 / 39 % |
| real, ab 4 Rennen | 15 | 7 % | 27 % | 40 % | 20 / 13 / 67 % |
| Spiel, ab 4 Rennen | 68 | 44 % | 47 % | 31 % | 29 / 16 / 54 % |

- **Die Rückkehr ist im Spiel nicht zu schwer, eher zu sicher.** Der Platz ist reserviert (`_verletzt.team`), der Vertreter muss weichen.
- Im Folgejahr bleiben Verletzte im Spiel etwa so oft wie Unverletzte (47 gegen 44 % vor 1990 und 54 % ab 1990), real seltener (32 gegen 44 / 52 %).
- Nur wer überhaupt wieder fuhr (real 33, Spiel rund 391): bis Folgejahr zurück im Team 73 gegen 90 %, Stamm beim selben Team 42 gegen 52 %.
- Durch die Verletzung beendete Karrieren: real 19 % (n 54), Spiel 11 % (n 489).
- ⚠ Real nur 44 Fälle, die Liste ist unvollständig. „Gar nicht mehr gefahren“ enthält nicht markierte Karriereenden (Donnelly 1990, Hailwood
  1974, Grosjean 2020). Frentzen 2001 war nach der Verletzung eine Entlassung. Arundell fuhr erst 1966 wieder, das Fenster endet nach dem
  Folgejahr. Real sieht die Rückkehr dadurch etwas schlechter aus, als sie war.

### 31.12.2026 (8): Notersatz als bequemer Weg ins Spitzenteam (gedrosselt) (`notersatz-folge.js`)

Frage (Nutzer): Nutzen Neulinge, die als Notersatz beim Spitzenteam debütieren, das als Schlupfloch zu einem Stammplatz dort oder bei
einem anderen Spitzenteam? Verbieten wäre falsch, zu einfach soll es nicht sein.

**Folgejahr als Stammfahrer** (≥ halbe Saison), Starts 1970–2016. Spiel mit Neulingsquote 1 statt 0,15 gemessen, nur für mehr Fälle:

| Notersatz beim Spitzenteam | n | selbes Spitzenteam | anderes Spitzenteam | anderes Team | kein Stammplatz | binnen 3 J. Spitze |
|---|---|---|---|---|---|---|
| real 1970–2025 | 66 | 14 % | 8 % | 18 % | 61 % | 31 % |
| Spiel vorher (3 Läufe) | 236–258 | 16–18 % | 3–5 % | 18–25 % | 55–61 % | 23–33 % |
| Spiel, Vertrag immer nur bis Saisonende | 331 | 3 % | 3 % | 24 % | 70 % | 14 % |
| **Spiel jetzt** (`NOT_NEULING_BLEIBT` 0,3) | 929 | 8 % | 4 % | 23 % | 64 % | 22 % |

- **Das Schlupfloch war der Todesfall, nicht die Verletzung.** Nach einem Todesfall bekam der Neuling automatisch einen Vertrag übers Jahr
  hinaus und blieb zu 51 % (n 73), meist ohne Vertragsprüfung. Nach Verletzung/Krankheit endet der Vertrag, dort blieben 0–14 %.
- **Der Wechsel zu einem anderen Spitzenteam ist kein Schlupfloch:** 3–5 % gegen real 8 %.
- **In der Summe lag das Spiel vorher auf dem realen Wert** (rund 21 gegen 22 %). Die Drossel ist eine Entscheidung nach Nutzerwunsch, keine
  Eichung: jetzt 12 %. Real stammt fast alles aus den 1970ern (61 der 66 Fälle vor 1990, „Spitzenteam“ schließt dort March und Hesketh ein);
  ab 1990 nur 5 Fälle, davon Coulthard 1994 und Wurz 1997 geblieben.
- **Leistung zählt jetzt mehr:** überzeugende Vertreter bleiben zu 13 %, die übrigen zu 7 %; vorher 18–23 gegen 16–17 %.
- **Selten:** mit der echten Quote 0,15 rund 4 solche Debüts je 100 Saisons (98 in 2.400), also unter 1 Stammplatz je 100 Saisons.
- Regel: Neuling nach Todesfall beim Spitzenteam behält den Vertrag übers Jahr hinaus nur mit Chance `NOT_NEULING_BLEIBT`, sonst entscheidet
  der Markt. Erfahrene sind nicht betroffen (`getF1DebutYear`).
- **Verworfen:** Vertrag immer kürzen (6 % in der Summe) — käme einem Verbot gleich.
- ⚠ Messfalle: `_notNeuling` ist nur der Würfelwurf; auch ein Erfahrener kann über ihn kommen.
- ⚠ Real gilt jedes Debüt nach dem ersten Teamrennen als Ersatz, auch zusätzliche Wagen der 1970er; F1DB nennt keinen Anlass.
- ⚠ `indy-500-vs-gp.js` wackelt von selbst: 5 von 40 Läufen rot, mit und ohne Änderung gleich (29–30 statt 31–35 Starter). Bei Rot
  mehrfach laufen lassen.

### 31.12.2026 (7): Neuling beim Spitzenteam nur in der Not (eingebaut) — und was aus Testfahrern wird (`ersatz-status.js`, `testfahrer-real.js`)
**Nutzer:** Das Spitzenteam-Verbot für Fahrer ohne F1-Erfahrung nur lockern, wenn ein Ersatz nötig ist, und seltener als bei anderen Teams. Testfahrer verraten womöglich, wer als Nächstes ins Team kommt: messen, was nach der Testzeit aus ihnen wird.
- **Eingebaut** (`acquireSeatDriver`, `NOT_NEULING_SPITZENTEAM` 0,15): Nach Verletzung, Krankheit oder Tod mitten in der Saison, auch nach kurz leerem Cockpit, darf ein Spitzenteam jemanden ohne F1-Start holen. Gelost um das Tier-Ziel, nicht der Schnellste. Nach Entlassungen und zwischen den Saisons bleibt das Verbot.
- **Neulinge unter dem erzwungenen Ersatz, Spitzenteam / andere** (7 Starts × 20 Sims × 10 Saisons): 1970–89 22 / 36 % · 1990–2009 12 / 44 % · 2010–25 16 / 49 % · ab 2026 36 / 60 % (n 28). Nach Entlassung oder Bewegung bei Spitzenteams 0–1 %.
- **Abstimmung** (nie F1 gemeldet, vorderes Team-Drittel 1990–2009; real 19 %, n 27): Wert 0 → 5 % · **0,15 → 17 %** · 0,3 → 26 %. Bei 0,3 lagen Spitzenteams 2010–25 fast gleichauf mit den anderen (36 / 38 %), also verworfen.
- Eingesprungen sind im Spiel gemischte Namen: Hill 1991, Takagi 1997, Grosjean 2006, Norris 2019, aber auch Yoong, Bernoldi, Gounon.
- **Testfahrer real** (F1DB 2003–2026, 153 Testzeiten ohne gleichzeitiges Stammcockpit, Umbenennungen zusammengefasst). Erstes Stammcockpit binnen 3 Jahren nach der Testzeit:

  | | n | selbes Team | anderes Team | keins |
  |---|---|---|---|---|
  | alle | 121 | 22 % | 17 % | 60 % |
  | noch nie F1 | 95 | 22 % | 18 % | 60 % |
  | mit F1-Erfahrung | 26 | 23 % | 15 % | 62 % |
  | 2003–2009 | 41 | 12 % | 20 % | 68 % |
  | 2010–2021 | 64 | 30 % | 19 % | 52 % |
  | ab 2022 (Pflicht-Freitage) | 16 | 19 % | 6 % | 75 % |

  17 % sprangen in der Testzeit selbst ein (mit F1-Erfahrung 38 %, ohne 12 %). Umgekehrt: Von 78 ersten Stammcockpits 2004–2026 gingen 24 (31 %) an einen Testfahrer desselben Teams aus den zwei Jahren davor.
- **Lesart:** Ein Testfahrer ist ein Hinweis, keine Ankündigung: drei von fünf bekommen nichts.
- ⚠ **Messfallen:** F1DB kennt nur Testfahrer mit Einsatz am Rennwochenende; reine Werkstester (Badoer, Gené bei Ferrari) fehlen, deren Quote dürfte niedriger liegen. Red Bull und das Schwesterteam zählen als zwei Teams.
- **Gegenprobe:** Ticker-Parität 40/40, `indy-500-vs-gp.js` grün, Seitenstart ohne pageerror. Star-Fälle als Ersatz im größeren Lauf 2,8 je 100 Saisons (real 1,8, vor `_keinStar` 7,0).

### 31.12.2026 (6): Ersatzfahrer nach Alter, Testfahrer, und ob ein Vertreter den Verletzten verdrängt (`ersatz-status.js`, Messung, Code unverändert)
**Nutzer:** feiner: Alter des Ersatzes (Badoer 2009 als Routinier, junges Talent, oft der offizielle Testfahrer); ersetzt ein überzeugender Vertreter den Verletzten dauerhaft? Nur Fälle, in denen der Ersetzte wirklich verletzt war und kein verletzungsbedingtes Karriereende bekannt ist. 8 Starts × 10 Sims × 10 Saisons, Stand mit `_keinStar`.
- **Alter** (Ersatz ohne laufendes Cockpit, real / Spiel, Team-Drittel nach Startplatz):

  | Zeitraum, Team | n real | Median | ≤ 24 | ≥ 33 | Neuling (≤ 25 J., ≤ 3 Meldungen) |
  |---|---|---|---|---|---|
  | 1970–89 vorderes | 36 | 30 / 31 | 14 / 10 % | 36 / 40 % | 11 / 9 % |
  | 1970–89 hinteres | 87 | 29 / 28 | 9 / 23 % | 21 / 20 % | 15 / 25 % |
  | 1990–2009 vorderes | 27 | 29 / 30 | 22 / 14 % | 33 / 33 % | **22 / 5 %** |
  | 1990–2009 mittleres | 34 | 26 / 28 | 29 / 24 % | 24 / 19 % | 35 / 21 % |
  | 1990–2009 hinteres | 50 | 27 / 27 | 24 / 33 % | 16 / 10 % | 36 / 35 % |
  | 2010–25 hinteres | 21 | 25 / 24 | 48 / 53 % | 29 / 16 % | 43 / 51 % |

  Routiniers trifft das Spiel. Es fehlt das junge Talent beim Spitzenteam ab 1990: real Schumacher 1991 (Jordan und Benetton), Zanardi 1991, Coulthard 1994, Magnussen 1995, Vettel 2007, Bearman 2024 (7 von 31). Im Spiel sperrt die Regel „Top-Team nie Debütant, Pool nur mit F1-Starts" (Nutzer 06.12.2026) genau diese Fälle. ⚠ 2010–25 vorn und in der Mitte nur 4 und 9 reale Fälle.
- **Testfahrer:** ab 2003 waren 29 von 68 Ersatzleuten von außen (43 %) laut F1DB im selben oder im Vorjahr Testfahrer desselben Teams. **Untergrenze:** F1DB führt Testfahrer erst ab 2003 und nur, wer am Rennwochenende fuhr; Badoer (Ferrari) fehlt dort. Im Spiel kennt der Pool eine Gruppe „Testfahrer", aber ohne Team: Der Ersatz wird nach Tempo gelost, nie nach Zugehörigkeit.
- **Verdrängt der Vertreter den Verletzten?** Grundlage `verletzungen-faelle.json`; Karriereende getrennt, gezählt nur, wer danach nachweislich wieder fuhr. Verdrängt = im Folgejahr sitzt der Vertreter im Team, der Verletzte nicht mehr.

  | | n | verdrängt | beide im Team |
  |---|---|---|---|
  | real, überzeugt | 10 | 0 | 2 (Patrese/Mansell 1988, Vandoorne/Alonso 2017) |
  | real, nicht überzeugt | 28 | 2 (beide Lotus: H. Taylor 1961, T. Taylor 1963) | 0 |
  | Spiel, überzeugt, zwei Läufe | 153 / 164 | 5 / 9 % | 1 / 4 % |
  | Spiel, nicht überzeugt, zwei Läufe | 245 / 258 | 3 / 7 % | 1 / 2 % |

  Ab 1964 real kein Fall. Ein überzeugender Vertreter bekommt real eher anderswo ein Cockpit (5 von 10; Spiel 34 %): Salo, Vettel, Brundle, Arnoux. Kommt der Verletzte nicht wieder, behält der überzeugende Vertreter den Platz real in 3 von 5, im Spiel in 38 % (n 21). Das Spiel liegt im Rahmen, kein Eingriff.
- ⚠ **Messfallen:** Die Fall-Liste ist unvollständig (Panis 1997 fehlt). Ganley 1974 ist falsch zugeordnet: Lücke bei March, verletzt bei Maki. Er zählt unter „nicht wieder gefahren".

### 31.12.2026 (5): Wer wird mitten in der Saison als Ersatz geholt? — kein Star mehr abwerbbar (`ersatz-status.js`, eingebaut)
**Nutzer:** „Stars werden mitten in der Saison abgeworben" angehen; prüfen, wie oft je Fahrerstärke, Teamstärke und Status (z. B. Nicht-F1-Fahrer) jemand als Ersatz geholt wird.
- **Messung:** Spiel und F1DB mit derselben Funktion, ohne Indy 500; 10 Sims × 10 Saisons je Start 1970–2010. Ersatz = ein Stammfahrer fehlt beim Konstrukteur, ein dort in dieser Saison neuer Fahrer meldet. Stark = oberstes Fünftel der Stammfahrer nach Pace.
- **Status, 1970er–2010er zusammen (Summe der Jahrzehnt-Raten), real / Spiel vorher:** Cockpit anderswo 12 / 19 % · diese Saison schon gefahren, ohne Cockpit 12 / 10 % · letzte Meldung Vorjahr 27 / 25 % · davor 11 / 13 % · nie F1 gemeldet 38 / 33 %. Die Mischung stimmt grob.
- **Fahrer mit Cockpit anderswo, Fälle je 100 Saisons ab 1970 (in Klammern Drittel des neuen Teams 1. / 2. / 3.):**

  | | oberstes Fünftel | bis Mitte | untere Hälfte |
  |---|---|---|---|
  | real (42 Fälle, 56 Saisons) | 1,8 (1,8 / 0 / 0) | 14,3 (10,7 / 1,8 / 1,8) | 58,9 (8,9 / 28,6 / 21,4) |
  | vorher | 7,0 (4,2 / 2,4 / 0,4) | 14,6 (4,6 / 7,4 / 2,6) | 70,2 (7,2 / 25,8 / 37,2) |
  | S kein Star, als Variante | 1,8 (1,0 / 0,6 / 0,2) | 15,2 (7,0 / 6,2 / 2,0) | 72,0 (6,2 / 27,6 / 38,2) |
  | L wie S, dazu Los um das Tier-Ziel statt der drei Schnellsten | 3,0 (1,4 / 0,8 / 0,8) | 13,0 (5,0 / 5,4 / 2,6) | 77,6 (9,2 / 34,0 / 34,4) |
  | **eingebaut (= S)** | 1,8 (1,2 / 0,6 / 0,0) | 17,2 (7,8 / 8,0 / 1,4) | 71,0 (7,4 / 30,0 / 33,6) |

- **Ursache:** `acquireSeatDriver` loste beim Abwerben unter den drei Schnellsten aus deutlich schwächeren Teams. Von 7,0 Star-Fällen kamen 4,4 daher. Real holen Spitzenteams Fahrer des oberen Mittelfelds: Johansson 1985, Patrese 1987, Moreno 1990, Morbidelli 1991, Herbert 1994.
- **Eingebaut:** `_keinStar` — mitten in der Saison ist das oberste Fünftel nach Pace nicht abwerbbar. Zahl der Abwerbungen bleibt (76 → 79 in 500 Saisons). Zwischen den Saisons unverändert.
- **L verworfen:** Es bringt weniger Mittelfeldfahrer in Spitzenteams (2,2 statt 4,2 aus dem Abwerben), real sind es gerade diese.
- **„Real 0" (29.12.2026) gilt für 1975–84 nach `star-wechsel.js`; über 1970–2025 ist es 1 Fall:** Peterson 1976, Lotus → March. ⚠ Ein Fall in 56 Saisons: die reale Rate ist unsicher, dass 1,8 genau trifft, ist Zufall.
- **Gegenprobe** `star-wechsel.js 1975,1995 8 10`: 1975–84 4,1 → 2,6 %, 1995–2004 0 → 0,3 % (Rauschen), über das Abwerben 0 Fälle. Ticker-Parität 40/40. `superstar.js` (2287): 99,3 % der Rennen gefahren.
- **Nebenbei, nicht geändert:** Ersatz insgesamt je 100 Cockpit-Saisons real / Spiel vorher: 1950er 99 / 91 · 1960er 89 / 93 · 1970er 68 / 41 · 1980er 28 / 27 · 1990er 32 / 17 · 2000er 21 / 10 · 2010er 12 / 7 · 2020er 15 / 8. Es fehlen vor allem Neulinge und Vorjahresfahrer. Real gab es in den 2010ern/20ern vor allem Tausche im selben Konzern (Red Bull), im Spiel fast keine; dort gehen dafür schwache Fahrer zu Teams des hinteren Drittels.
- ⚠ **Messfalle:** `Bewegung` in der Ausgabe heißt nur „nicht abgeworben", darin steckt auch, wer entlassen und gleich woanders eingestellt wurde.

### 31.12.2026 (4): Pole und Sieg passen nicht zusammen — zwei Ursachen (`pole-sieg.js`, `superstar.js`, Sonderrunde halbiert, Erfahrung verworfen)
**Nutzer:** Delia hat zu wenige Poles für seine Siege; sind Qualis auch bei den anderen unrealistisch? Spielstand 2028: 25 Poles, 39 Siege (0,64 je Sieg).
- **Real** (F1DB 1980–2025, 28 Fahrer-Saisons mit ≥ 40 % Siegen): 0,92 Poles je Sieg, Spanne 0,29–1,86. Einzelne Dominanzjahre liegen wie Delia: Schumacher 2004 0,62, Verstappen 2023 0,68. Über drei Saisons ist 0,64 trotzdem niedrig.
- **Ursache 1, das ganze Feld: die Sonderrunde** (6 % je Fahrer, bis +12 Punkte, nach der Auto-Decke, bei 22 Autos gut eine je Qualifying). Start 2000, 26 Saisons, je 2 × 5 Sims mit Regen, beide Läufe:

  | | heute | halb (6 %, bis +6) | ohne | real |
  |---|---|---|---|---|
  | Polesetter je Saison 2010er | 6,1 / 6,4 | 5,1 / 4,7 | 4,7 / 4,8 | 4,3 |
  | Polesetter je Saison 2020er | 5,7 / 6,0 | 4,6 / 4,6 | 4,3 / 4,1 | 5,0 |
  | Pole → Sieg 2000er | 36 / 36 % | 39 / 39 % | 40 / 41 % | 49 % |
  | Pole → Sieg 2010er | 47 / 44 % | 51 / 53 % | 51 / 51 % | 50 % |
  | Pole → Sieg 2020er | 49 / 43 % | 54 / 49 % | 51 / 52 % | 56 % |
  | Außenseiter-Poles 2010er (Ø Quali-Platz > 8) | 5 / 6 % | 1 / 1 % | 1 / 1 % | 2 % |
  | bester Fahrer, Anteil Poles 2010er | 43 / 40 % | 46 / 54 % | 53 / 51 % | 52 % |

  „Halb" trifft am besten; „ohne" hat 2020 ff. zu wenig Polesetter. In den 2000ern stimmt die Zahl der Polesetter schon heute (6,0 · 5,7), halb läge darunter (4,9 / 5,0). Vor 2000 (3–4 Sims, nur trocken) zeigt sich dieselbe Richtung: Außenseiter-Poles 1970er 22 → 13 % · 7 %, 1980er 12 → 7 % · 6 %.
- **Ursache 2, nur Fahrer mit hoher Erfahrung:** Erfahrung zählt im Rennen (× 0,15), im Qualifying nicht. Delia hat 100. `superstar.js … Delia 8 8`, Poles je Sieg: heute 0,63 / 0,64 / 0,46 · Erfahrung im Rennen fest 75: **0,84 / 0,79** · Erfahrung (gegen 75) auch im Qualifying: 0,99 / 0,78.
- **Negativergebnisse für Delia:** ohne Sonderrunde 0,64 · Quali-Decke Reststeigung 0,4: 0,51 · ohne Quali-Decke 0,71 · Auto-Form im Quali 3 statt 7: 0,47 / 0,58. Keine davon erklärt sein Verhältnis.
- ⚠ **Messfallen:** `superstar.js` streut stark (Poles bei gleichem Code 157–278 auf 1440 Rennen), nur das Verhältnis vergleichen. Die reale Seite hat je Jahrzehnt höchstens 9 Seriensieger-Saisons.
- **Eingebaut (Nutzer 31.12.2026):** `QUALI_SONDERRUNDE` = 6 %, Höchstbonus 12 → **6**. Schlussmessung mit Regen, vorher → nachher · real (ab 2000 je 6 Sims, davor je 5):

  | | 1970er | 1980er | 1990er | 2000er | 2010er | 2020er |
  |---|---|---|---|---|---|---|
  | Polesetter je Saison | 7,0 → 6,5 · 5,6 | 6,4 → 5,7 · 5,8 | 5,3 → 4,9 · 4,2 | 5,7 → 5,0 · 5,7 | 6,3 → 5,1 · 4,3 | 5,7 → 4,8 · 5,0 |
  | Außenseiter-Poles % | 22 → 15 · 7 | 12 → 9 · 6 | 5 → 2 · 2 | 5 → 2 · 6 | 6 → 1 · 2 | 3 → 1 · 3 |
  | Pole → Sieg % | 30 → 28 · 37 | 29 → 29 · 28 | 35 → 33 · 43 | 37 → 39 · 49 | 45 → 50 · 50 | 47 → 50 · 56 |

- **Negativergebnis: Erfahrung auch im Qualifying** ((Erfahrung − 75) × 0,05 / 0,10, zusätzlich zum halben Bonus) — verworfen. Seriensieger 2010er 1,04 / 1,11 Poles je Sieg · 0,94 und 2020er 1,24 / 1,22 · 0,73; ohne Erfahrung 0,98 / 0,98. Teamkollegen-Duell 1990er 0,0104 / 0,0105 · 0,0089 und 2000er 0,0109 / 0,0108 · 0,0092 (ohne 0,0094 / 0,0097). Delia 0,72 / 0,79 gegen 0,67 im selben Durchgang.
- **Gegenprüfung des Einbaus** (je 5 Sims, vorher → nachher · real): Duell 1980er–2020er 0,0092 / 89 / 102 / 86 / 95 → 0,0095 / 94 / 97 / 95 / 102 · 0,0100 / 89 / 92 / 81 / 106. Podien der hinteren Mitte 1980–99 0,25 → 0,22 · 0,18, 2000–25 0,18 → 0,16 · 0,15. Ticker-Parität 40/40, Indy-Wächter grün.
- **Delia nachher:** 0,62 Poles je Sieg (4 Läufe, 1557 / 2506) gegen 0,55 (3 Läufe, 931 / 1691). Der Rest ist seine Erfahrung von 100, die nur im Rennen zählt.
- **Einordnung (Nutzer):** Delia und Marciniak haben Erfahrung 100 ab dem ersten Rennen, für die Erfahrung sind sie schlechte Beispiele. Die Ablehnung stützt sich auf das ganze Feld (Seriensieger, Teamkollegen-Duell), nicht auf sie.
- **Poles in den Historien** (`historie-poles.js`): Fahrer-, Team- und Junior-Historie zeigten „P“ = Podien und keine Poles. Jetzt Siege / Podien / Poles / Punkte, am Handy S / Pod / Pole / Pkt. Echte Jahre aus F1DB, gespielte aus dem WM-Stand (Fahrer) bzw. den Quali-Ergebnissen (Team, `teamStandings.poles` wird nie gezählt). ⚠ Eine Pole mit Nichtstart zählt mit: Delia 2026 7, davon Kanada ohne Start; die 25 oben zählen nur gestartete Rennen.
- **Rest:** 2000er zu wenige Außenseiter-Poles und Polesetter, Pole → Sieg vor 1980, in den 1990ern und 2000ern weiter zu niedrig.

### 31.12.2026 (3): Bewertung und Ansehen haben im besten Auto eine Decke (`bewertung-decke.js`, Messung, kein Fix)
**Nutzer:** zweiter Test mit perfektem Fahrer, Pietro Delia, Spielstand 2028 (Start 2025, McLaren von Hand auf 100/100/100).
- **Stammplatz in Ordnung:** 68 von 69 Rennen, der eine Ausfall ist ein Nichtstart (Kanada 2026). Drei Titel, 39 Siege.
- **`superstar.js … 15 6`:** neu 1703/1739 Rennen (97,9 %), alt 2009/2034 (98,8 %). Abwerbungen für kurz Ausgefallene 0 gegen 4, danach ≥ 3 Rennen ohne Cockpit 0 gegen 4. ⚠ **Messfalle:** Die Rennquote trennt alt und neu in diesem Stand nicht, weil es 2028 noch viele echte Fahrer gibt; der Fehler aus (2) braucht eine Welt aus generierten Fahrern. Die Lücken im neuen Stand stammen von eigenen Verletzungen (11/23 und 9/22), ein Lauf endete danach vorzeitig (77 statt 90 Saisons).
- **Auffällig:** Weltmeister 2025–27, aber Bewertung 53 / 49 / 64 und Ansehen fallend 71 → 69 → 68. Norris bekam 2026 als WM-Sechster im RB 67 / 71.
- **Ursache:** Gewertet wird Erwartung (Mitte des Team-Blocks) minus Ergebnis. Im besten Auto liegt die Erwartung schon bei Platz 1,5, mehr als Platz 1 geht nicht. Wer bei 11 Teams jede Pole, jeden Sieg und jedes Teamduell holt:

  | Rang des Autos bzw. Teams | 1 | 2 | 3 | 4 | 5 |
  |---|---|---|---|---|---|
  | Bewertung höchstens | **56** | 63 | 70 | 77 | 84 |
  | Ansehen-Rohwert höchstens (mit Titel, Siegen, Podien) | **68** | 75 | 82 | 89 | 96 |

  **Nutzer 31.12.2026:** gehört zum Teilprojekt Bewertungssystem (`FIXES_OFFEN.md`), wird dort gesondert angegangen.
  „Gut" beginnt bei 57, „hervorragend" bei 75: im besten Auto unerreichbar, auch in einer perfekten Saison. Das Ansehen läuft auf höchstens 68 zu, solange das Team Konstrukteurs-Erster ist; die Regel „nicht unter Mittelfeld" (Ansehen ab 75) greift für Seriensieger daher kaum.
- **Einordnung:** Nebenwirkung der Umstellung vom 27.09.2026. Relativ zum Auto zu werten ist gewollt, die Decke steht dort nicht als Absicht. Das Prüfwerkzeug sah sie nicht, weil es Mittelwerte je Drittel vergleicht.
- Karriereende von Norris 2027 nach Krankheit (27 Jahre, mittel, 3 Rennen): kein Fehler, 5 % bei „mittel" (12.12.2026).

### 31.12.2026 (2): Superstar als Aushilfe — Vertragsfahrer für ein Rennen abgeworben, danach ohne Cockpit (`superstar.js`, `karriere-dump.js`, eingebaut)
**Nutzer:** Bogdan Marciniak (selbst angelegt, Werte 100) wird trotz Status zu oft Ersatzfahrer und fehlt dann. Spielstand 2287 (Start 2025).
- **Im Spielstand:** 6 Titel, aber 2277 nur 7 von 22 Rennen, 2285 9 von 22, 2286 3 von 23. Ablauf jedes Mal gleich: Ein Fahrer eines anderen Teams fällt kurz aus, Marciniak wird aus laufendem Vertrag geholt, sein Platz neu besetzt, der Verletzte kehrt zurück, Marciniak hat kein Cockpit. 9 von 223 Vertretungen seit 2025 waren Abwerbungen, 6 davon für einen Ausfall von **einem** Rennen.
- **Warum immer er:** In der Zukunft sind alle übrigen Fahrer generiert. „Echt vor generiert" ließ ihn als einzigen „echten" Kandidaten übrig (eigene Fahrer zählen als echt).
- **Zweiter Fehler, Rennen 1:** Während des ersten Rennens steht `currentRace` noch auf 0. Ein Ausfall dort lief als Winter-Besetzung: ohne Abwerbe-Wurf, ohne „nur zu einem deutlich besseren Team", ohne Chronik-Zeile. 2286 kam er so von Red Bull zu Aston Martin. Beim Ausfall über den Winter dasselbe (2285 Williams → McLaren trotz Vertrag).
- **Eingebaut** (`acquireSeatDriver`): `_abwerbenFuerAusfall` — für Verletzte/Kranke wird nur abgeworben, wenn sie bis Saisonende fehlen und noch mindestens 4 Rennen bleiben (Vorbild Fisichella 2009 für Massa, 5 Rennen; Schwelle **gesetzt, nicht gemessen**). Tod und Entlassung unverändert. `_midSeason` gilt auch, wenn `leerAb` gesetzt ist. Die Chronik nennt jetzt das erste Rennen beim neuen Team (war bei Ausfall im Rennen oder durch Krankheit eins zu früh).
- **Messung** `superstar.js … 15 6` (Fahrer künstlich auf 100 und Alter 25 gehalten):

  | Stand | Saisons | höchstens 1 Rennen gefehlt | gefahrene Rennen |
  |---|---|---|---|
  | vorher | 84 | 67 (80 %) | 90,1 % |
  | nachher, drei Läufe | je 90 | 87 / 89 / 87 (97–99 %) | 99,2 / 99,0 / 98,3 % |

  Rest: Nichtstarts (DNS) und eigene Verletzungen. ⚠ Vorher streut stark: ein kürzerer Lauf (36 Saisons) lag bei 96,5 %.
- **Gegenprobe Star-Wechsel** (`star-wechsel.js 1975,1995 8 10`, vorher / nachher): 1975–84 5,1 / 4,1 %, davon abwärts 25 / 0 % · 1995–2004 0,6 / 0 % (real je 0). Die Menge liegt im Rauschen; der Ersatz mit Abwerben bleibt 1975–84 der häufigste Weg (11 / 9 Fälle). `verletzungen-sim.js 1975,2013 8 3`: 1,50 / 0,71 je Saison. Ticker-Parität 40/40.
- **Dev-Karte im Team-Steckbrief** (`dev-modus-team.js`): Auto-Speed, Zuverlässigkeit, Strategie 1–100, wie im Fahrer-Steckbrief nur in index.html. Wirkung: Ø Startplatz bei McLaren zwei Läufe zu je 150 Qualis: Auto 60 → 21,3 / 19,8, Auto 100 → 11 / 4,3 (streut je Lauf stark). Der Vermerk „🛠 Dev" nutzte `lesbareTextfarbe` auf eigenem Grund (falsche Funktion, schlecht lesbar), jetzt Weiß auf dem festen Grund.

### 31.12.2026: Boxengassen-Starts – die Startaufstellung kennt nur einen Teil, Gründe aus den Rennberichten
**Nutzer:** 55 F1DB-Korrekturen übernehmen, Boxengassen-Starts mit Grund, historisch und in der Simulation.

- **Korrekturen v2026.23.0 übernommen:** 48 Einträge in `F1DB_RESULTS` (5 Startstatus, 12 Startplatz → Boxengasse, 31 Ausfallgründe),
  4 Startzahlen in `data/hist.js` (Suzuki 64, Larrauri 7, Streiff 53, Dalmas 23). 7 der 55 brauchten nichts (Imola 1982: 2 schon
  richtig, 5 nur andere Schreibweise). Punkte und Platzierungen ändern sich nirgends.
- ⚠ **Messfalle:** `f1db-races-starting-grid-positions` führt „PL" nur für den vor dem Rennen angekündigten Teil. Wer auf dem Weg zum
  Start oder in der Einführungsrunde ausfällt, steht dort mit Platz. Vollständig ist `gridPositionText` im **Rennergebnis**:
  240 Fälle bis 2025, davon in der Startaufstellung mit Platz 2003–09 51 von 76, 2010–13 6 von 16, 2014–21 14 von 65, 2022–25 4 von 65.
  Die Box-Spalte in 18.10.2026 (8) ist deshalb zu niedrig.
- **Quote je Start** (ohne Fälle mit `gridPenalty`, die in sport/teile stecken) und Spiel nach dem Einbau (`boxenstart-sim.js 3`):

| | alt im Spiel | real | neu im Spiel (n Starts) |
|---|---|---|---|
| 1980–1995 | 0 | 0,03 % | 0 (1204) |
| 1996–2002 | 0 | 0,52 % | 0,42 % (2137) |
| 2003–2009 | 0,9 % | 2,73 % | 2,89 % (3285) |
| 2010–2013 | 0,9 % | 0,83 % | 0,65 % (2622) |
| 2014–2021 | 2,1 % (R1 0,5) | 1,53 % | 1,19 % (3707) |
| 2022–2025 | 1,6 % | 3,44 % | 3,11 % (4119) |

- **Widerlegt:** „Rennen 1 fast nie". Im Auftaktrennen real 5,5 % (2003–09), 2,2 %, 2,5 %, 2,5 % (kleine Fallzahlen) → keine Sonderrate mehr.
- **Gründe:** F1DB nennt keine. Aus den englischen Wikipedia-Rennberichten von Hand gelesen: 187 von 240 belegt, 53 unbekannt
  (33 davon 2003–09, dort steht meist nur „started from the pitlane"). Unbekanntes bleibt unbekannt. Muster: bis 2009 abgestorbener
  Motor und Ersatzwagen, 2014–21 Teiletausch und Chassis, ab 2022 fast nur Teiletausch und Power Unit (50 von 65).
- **Eingebaut:** `STARTSTRAFE_BOX`, `BOXENSTART_GRUENDE`, `r.boxGrund` (archiviert), Ticker-Zeile `pit_start`, `F1DB_BOXENSTART` +
  `boxenstartBadge` in den historischen Rennen. „Reifenwechsel" nur im Regenrennen. Ticker-Parität 40/40.
  Feldordnung (`vakuum-batch --alle 1 4`, v.145 → neu, Spiel − real): schwaches Drittel −0,77 → −0,71, starkes −0,01 → −0,38, im Rauschen.
- **Beobachtung:** Zwei ältere Abweichungen zu F1DB außerhalb der 55: Caffi 1991 R10 (Spiel DNQ, F1DB DNPQ), Ausfallgrund
  Andretti 1982 R3 und Webber 2011 R13.

### 30.12.2026 (3): Teamkollegen-Duell je Jahrzehnt — Ursache ist die Quali-Auto-Decke zusammen mit `ERA_TEAM_SPREAD`, nicht die Pace-Daten (Messung, Code unverändert)
**Nutzer:** Punkt „Teamkollegen-Duell je Jahrzehnt“ (Fix-Liste, Rennsimulation). Stand v0.9.21.144. Werkzeug `tests/duell-spreizung.js` (Paare wie `auto-bremse.js`, dazu |ΔPace|-Klassen und Umgewichtung auf die reale Abstands-Verteilung), 8 Läufe 1978–2025, Varianten per `SIMCORE_PATCH`. Startplatz-Steigung Δrel. Start je Pace-Punkt, Betrag, Spiel · real.

| | 80er | 90er | 00er | 10er | 20er |
|---|---|---|---|---|---|
| real | 0,0100 | 0,0089 | 0,0092 | 0,0081 | 0,0106 |
| **heute (v.144)** | 0,0066 | 0,0054 | 0,0085 | 0,0075 | 0,0082 |
| Spread alt (17/33/22/26/22) | 0,0103 | 0,0056 | 0,0126 | 0,0090 | 0,0104 |
| Pyramiden-Exponent 1980 wieder 1,4 | 0,0074 | 0,0065 | 0,0088 | 0,0074 | 0,0081 |
| ohne Quali-Decke (Reststeigung 1) | 0,0114 | 0,0109 | 0,0140 | 0,0129 | 0,0138 |
| Quali-Decke Spielraum 8 statt 4 | 0,0080 | 0,0069 | 0,0119 | 0,0094 | 0,0097 |
| `ERA_QUALI_STREUUNG` ab 2000 = 1 | 0,0066 | 0,0055 | 0,0080 | 0,0070 | 0,0073 |

- **Das Muster vom 28.12.2026 (4) gibt es nicht mehr.** Seit v0.9.21.140 (`ERA_TEAM_SPREAD` 30/33/28/30/28) ist jedes Jahrzehnt zu schwach (61–93 % von real), die 2000er sind nicht mehr zu stark. `auto-bremse.js` (6 Läufe) bestätigt: 0,0067 / 0,0054 / 0,0083 / 0,0075 / 0,0075.
- **Widerlegt: „Spreizung der Pace-Daten je Jahrzehnt“.** Die Teamkollegen liegen im Spiel weiter auseinander als real (Ø |ΔPace| 11,0–13,0 · 6,1–11,0; Anteil ≥ 12 Punkte 2010er 46 · 12 %). Auf die reale Verteilung umgewichtet ändert sich die Steigung aber um höchstens 0,0007. Die Abstände erklären die Abweichung nicht.
- **Ursache:** Die Quali-Auto-Decke (carSpeed − Kundenabschlag + 4, darüber Reststeigung 0,18, seit v0.9.21.138) liegt für ein Auto unter dem Feldmittel fast immer unter der Fahrerleistung: Dort zählt ein Pace-Punkt nur 0,25 × 0,18. Je größer der Spread einer Ära, desto mehr Autos fallen darunter, desto flacher das Duell. Die Steigung fällt mit dem Spread (alt 17 → 0,0103, heute 30 → 0,0066; 1990er in beiden 33 → 0,0055). Ohne Decke sind alle Jahrzehnte zu stark (1,1–1,6 × real), die Reihenfolge der Dekaden bleibt.
- **Negativergebnis Quali-Rauschen:** `ERA_QUALI_STREUUNG` (ab 2000 × 0,6) bewegt die Steigung kaum (00er 0,0085 → 0,0080).
- **Die Ziel-Steigung passt** (`auto-bremse.js`, beide angekommen): 0,0100 / 0,0090 / 0,0116 / 0,0087 / 0,0088 · 0,0097 / 0,0103 / 0,0111 / 0,0090 / 0,0098. Zu schwach ist nur der Startplatz.
- ⚠ **Zielkonflikt:** `ERA_TEAM_SPREAD` ist am Punkteanteil des schwachen Drittels abgestimmt (28.12.2026 (6)), die Quali-Decke an den Podien der hinteren Mitte (28.12.2026 A/B). Beide wieder zu lockern, kostet dort. Ein Hebel nur für das Duell wäre ein Spielraum der Decke, der mit dem Spread der Ära wächst; siehe Fortsetzung.

**Fortsetzung (Nutzer „ja messe weiter“), Varianten per `SIMCORE_PATCH`, Startplatz-Steigung Spiel (real wie oben; 50er 0,0110 · 60er 0,0146 · 70er 0,0125):**

| | 50er | 60er | 70er | 80er | 90er | 00er | 10er | 20er |
|---|---|---|---|---|---|---|---|---|
| heute (Spielraum 4) | 0,0099 | 0,0092 | 0,0082 | 0,0066 | 0,0054 | 0,0085 | 0,0075 | 0,0082 |
| Spielraum 8 | 0,0107 | 0,0098 | 0,0095 | 0,0080 | 0,0069 | 0,0119 | 0,0094 | 0,0097 |
| Spielraum 12 | 0,0106 | 0,0108 | 0,0102 | 0,0099 | 0,0087 | 0,0134 | 0,0117 | 0,0124 |
| Spielraum 16 | 0,0117 | 0,0118 | 0,0111 | 0,0106 | 0,0099 | 0,0136 | 0,0130 | 0,0131 |
| Reststeigung 0,4 / 0,6 | | | | 0,0081 / 0,0092 | 0,0076 / 0,0086 | 0,0104 / 0,0110 | 0,0088 / 0,0102 | 0,0099 / 0,0109 |
| Spielraum je Ära {80: 12, 00: 5, 20: 9} | | | | 0,0097 | 0,0086 | 0,0097 | 0,0078 | 0,0107 |
| **Decke auf Team-Ø, Abstand × 0,25** | 0,0101 | 0,0126 | 0,0106 | 0,0110 | 0,0111 | 0,0118 | 0,0109 | 0,0119 |
| **dto. Abstand × 0,20** | 0,0089 | 0,0119 | 0,0087 | 0,0089 | 0,0094 | 0,0097 | 0,0092 | 0,0100 |
| dto. Abstand × 0,175 | 0,0072 | 0,0106 | 0,0074 | 0,0083 | 0,0082 | 0,0087 | 0,0084 | 0,0090 |

- **Negativergebnis Spielraum je Ära:** Das Duell trifft (±0,0005), aber die Auto-Bremse geht verloren (`podien-herkunft.js`, 6 Läufe, heute → Tabelle {50: 8, 60: 16, 80: 12, 00: 5, 20: 9} · real). 1980–99: Starter „vorn“ je Rennen 4,24 → 2,40 · 4,74 (der Gewinn aus v0.9.21.143 wäre weg), M-hint-Podien 0,20 → 0,43 · 0,18. 2000–25: M-hint-Podien 0,19 → 0,24 · 0,15. Ein lockerer Spielraum bremst den starken Fahrer gegen das ganze Feld nicht mehr, nicht nur gegen den Teamkollegen.
- **Decke auf den Team-Durchschnitt:** Die Decke staucht die Leistung mit der Ø-Pace des Teams (`activeDrivers` derselben Mannschaft). Der Abstand zum Teamkollegen (Pace − Team-Ø) × 0,25 kommt danach ungestaucht dazu, mit Faktor w. Getrennt wird damit Auto/Team gegen Feld (gebremst) und Fahrer gegen Teamkollege (voll).
- **w = 0,8 (Abstand zählt 0,20) trifft 1980–2025** auf ±0,0011, das Jahrzehnt-Muster ist weg. `auto-bremse.js` (6 Läufe) bestätigt: 0,0090 / 0,0092 / 0,0098 / 0,0087 / 0,0099. Ziel-Steigung 0,0101 / 0,0099 / 0,0118 / 0,0097 / 0,0101 · 0,0097 / 0,0103 / 0,0111 / 0,0090 / 0,0098.
- **Auto-Bremse mit w = 0,8** (heute → w 0,8 · real): 1980–99 Starter „vorn“ 4,24 → 4,19 · 4,74, M-hint-Podien 0,20 → 0,25 · 0,18. 2000–25 Starter „vorn“ 3,28 → 3,50 · 3,23, M-hint-Podien 0,19 → 0,18 · 0,15. Preis: +0,05 M-hint-Podien 1980–99 (w 0,7 und 1,0 genauso 0,25; ein Lauf à 6 Sims).
- **Rest vor 1980:** 50er 0,0089, 70er 0,0087 bleiben zu schwach (real 0,0110 / 0,0125), 60er 0,0119 · 0,0146. ⚠ Vor 1970 zählen im Spiel Kundenwagen als Teamkollegen, real der Meldebewerber.
- **Beobachtung:** Der Schnellere steht im Spiel öfter vorn als real, bei gleicher Steigung (w 0,8: bei ≥ 8 Pace 83–89 · 73–81 %, bei 4–7 Pace 71–76 · 52–66 %). Das Duell ist im Spiel weniger zufällig, das war schon vorher so (heute 78–87 %).
- **Eingebaut (Nutzer „1“), w = 0,8, eine Stelle in `simulateQualifying`, für v0.9.21.145.** Ticker-Parität 40/40. `vakuum-batch --alle 2 5 --regen --quali`, v.144 → neu:

| | v.144 | neu | real |
|---|---|---|---|
| schwaches Drittel, Spiel − real (Ø Betrag) | −0,10 (1,43) | +0,12 (1,37) | |
| starkes Drittel, Spiel − real (Ø Betrag) | −2,88 (4,79) | −2,98 (5,49) | |
| Punktefahrer Ø Betrag | 1,55 | 1,65 | |
| Ø Spearman (Rauschgrenze) | 0,831 (0,845) | 0,836 (0,841) | |
| Start→Ziel trocken / durchgehend nass | 0,766 / 0,715 | 0,763 / 0,727 | |
| Punkte % Auto mittel, Fahrer schwach | 15,4 | 13,6 | 13,7 |
| Punkte % Auto schwach, Fahrer stark | 24,2 | 25,7 | 24,6 |
| Punkte % Auto mittel, Fahrer stark | 40,6 | 40,6 | 39,5 |

  Alles im Rauschen eines Laufs; der schwache Fahrer im mittleren Auto trifft jetzt genau.

### 30.12.2026 (2): Zu wenige Autos aus Spitzenteams 1980–99 — der Exponent der Team-Pyramide (umgesetzt v0.9.21.143)
**Nutzer:** „1980–99 zu wenige Autos aus Spitzenteams vorn“ angehen (Rest aus 28.12.2026 (6), Zeile 27). Gemessen auf v0.9.21.142.

**Hebel:** `TEAM_PYRAMID_EXP` (1,4; carSpeed = Boden + Rang^EXP × Spreizung) war seit v0.9.18.10 nicht angefasst. Ein höherer Exponent rückt Platz 2–4 näher an den Besten und drückt die Mitte nach unten. Das passt zum Befund „Mitte vorn zu voll“ (28.12.2026 (2)).

**`podien-herkunft.js 4 1978 48`**, Starter je Rennen „vorn“ und Podestplätze „vorn“ / „M-hint“, Spiel · real:

| EXP | 1980–99 Starter vorn | Podien vorn · M-hint | 2000–25 Starter vorn | Podien vorn · M-hint |
|---|---|---|---|---|
| 0,8 | 1,94 · 4,74 | 0,71 · 0,45 | 2,39 · 3,23 | 1,12 · 0,30 |
| 1,0 | 2,66 | 1,06 · 0,37 | 2,62 | 1,20 · 0,26 |
| **1,4 (jetzt)**, drei Läufe | 2,85–3,29 | 1,04–1,27 · 0,30–0,32 (real 1,98 · 0,18) | 3,30–3,57 | 1,54–1,64 · 0,18–0,19 (real 1,75 · 0,15) |
| 1,8 | 3,67 | 1,34 · 0,21 | 3,73 | 1,74 · 0,15 |
| 2,2 | 4,37 | 1,66 · 0,23 | 3,74 | 1,79 · 0,14 |
| **V: 2,2 nur 1980–99** | **4,12** | **1,61 · 0,19** | 3,50 | 1,64 · 0,16 |

- Ein flacherer Exponent (0,8–1,0) macht es schlechter. Die Spitze braucht einen steileren.
- Ab 2000 stimmt 1,4 schon (vorn 3,3–3,6 gegen 3,23); 1,8–2,2 schießen dort leicht über. Darum Variante V: 2,2 nur 1980–99.

**Nebenwirkungen** (`vakuum-batch.js` 1980–98 jedes 2. Jahr + 2002–2022 jedes 4., 4 Läufe; global gepatcht):

| | Punkteanteil schwaches Drittel Spiel − real | starkes Drittel | Ø Spearman | Punktefahrer Ø abs. Diff |
|---|---|---|---|---|
| 1,4 | −0,21 (Ø Betrag 1,10) | −2,56 (3,63) | 0,895 | 1,45 |
| 1,8 | +0,09 (0,61) | −1,87 (2,71) | 0,898 | 1,19 |
| 2,2 | −0,52 (0,98) | −1,01 (2,62) | 0,908 | 1,24 |

- Das schwache Drittel bleibt im Rauschen, das starke rückt um 1,5 Prozentpunkte an real heran. Die Zahl der Punktefahrer verschlechtert sich nicht.

**V im langen Lauf** (`team-leiter.js 4 1978 48`, Spiel · real):
- Rang 1, 1980er: rel. Start 0,201 → 0,168 (real 0,144), Punkteanteil 33 → 42 % (48).
- Rang 1, 1990er: 0,175 → 0,150 (0,104), 43 → 45 % (56).
- Rang 4–6 nähern sich in den 1980ern ebenfalls an.
- Spearman Team-Reihenfolge: Jahr 1–3 0,721 → 0,760, Jahr 4–10 0,785 → 0,799, 11+ 0,876 → 0,878.

**V Rookies** (`rookie-matrix.js 4 1975 30`):
- 1980er: Rookies „hinten“ 0,798 → 0,810 (real 0,802). Rookie-Saisons mit Podium bei „M-hint“ 37,8 → 14,7 % (real 0, kleine n).
- 1990er bleiben im Rauschen.

**Umgesetzt als V in v0.9.21.143** (Nutzer „1“): `ERA_TEAM_PYRAMID_EXP` { 1950: 1,4 · 1980: 2,2 · 2000: 1,4 }, gelesen in `teamPyramidCarSpeed`. Ticker-Parität 40/40.
- Kontrolle mit dem Spielcode (`podien-herkunft.js 4 1978 48`): 1980–99 vorn 4,39 · 4,74, Podien vorn 1,65 · 1,98, M-hint 0,22 · 0,18; 2000–25 vorn 3,35 · 3,23, unverändert.

**Nicht gemessen:**
- 1950–79 (V lässt sie unverändert).
- Die Übergänge 1979/80 und 1999/2000 (Sprung im Exponenten von 1,4 auf 2,2 und zurück).
- Ticker-Parität (erst beim Einbau).

### 30.12.2026: Winter-Vergabe gegen Fahrer nach dem realen Ende — drei Varianten, Negativergebnis
**Nutzer:** Punkt 2 nehmen (Fahrer nach dem realen Ende im Feld, Zeile 27). Die drei offenen Varianten aus 28.12.2026 (12) per `SIMCORE_PATCH`, Code unverändert (v0.9.21.142).
- **V1:** Topteams nehmen den Kandidaten mit dem besten Score (Los auf 1 statt `POOL_LOSE` 4).
- **V1b:** Topteams losen unter 2.
- **V2:** `erfahrungsGewicht` = 1 ab `alterskurveStart` (Erfahrungs-Vorrang nur unter dem Rücktrittsalter).
- **V3:** Alters-Gewicht in der Phase-3-Glocke, Score × 0,6^(Alter − `alterskurveStart` + 1) ab `alterskurveStart`.
- **ALL:** V1 + V2 + V3.

Messung `nach-ende-feld.js 3 1975 50 1980`, Stammfahrer nach dem realen Ende je Saison, 1980er · 1990er · 2000er · 2010er · 2020er:

| | nach Ende | reale Stammfahrer ohne Platz | Ø Pace nach Ende |
|---|---|---|---|
| A vorher | 7,0 · 6,2 · 4,0 · 5,3 · 3,3 | 13,9 · 12,0 · 8,2 · 8,7 · 7,2 | 68,9 · 69,0 · 65,7 · 65,6 · 67,1 |
| V1 | 7,6 · 6,3 · 3,9 · 4,4 · 3,9 | 13,8 · 12,5 · 7,9 · 8,2 · 7,7 | |
| V1b | 7,5 · 6,4 · 4,4 · 5,0 · 4,1 | 13,7 · 11,5 · 8,9 · 8,4 · 7,2 | |
| V2 | 6,2 · 6,4 · 4,1 · 5,2 · 4,4 | 12,7 · 12,1 · 8,3 · 8,7 · 7,9 | |
| V3 | 5,7 · 5,2 · 4,2 · 4,5 · 4,0 | 12,3 · 11,4 · 8,5 · 8,2 · 8,7 | |
| ALL | 6,7 · 5,0 · 4,0 · 5,3 · 4,3 | 12,9 · 11,9 · 9,0 · 8,7 · 7,5 | |

- **Keine Variante bewegt die Zahl über das Rauschen** (±1 je Dekade bei 3 Läufen). V3 senkt die 1980er/90er um je ≈ 1 und hebt die 2020er um 0,7; ALL wirkt nicht stärker als V3 allein.
- **Warum:** Der Weg in den Platz liegt meist nicht in Phase 3. Von den Fahrern nach dem Ende sitzen je Saison 1,9–3,5 beim **selben Team wie im Vorjahr** (Verlängerung), nur 0,7–2,3 kamen per Teamwechsel, 0,7–1,2 neu. Die Vergabe freier Plätze erreicht also höchstens die Hälfte.
- Die Verlängerung bremst (11) nicht (Alters-Abschlag im Marktvergleich, Negativergebnis). Beide Hebel am Markt sind damit gemessen und wirkungslos.
- **Offene Lesart:** Real endeten diese Karrieren meist aus Gründen außerhalb der Pace (Geld, Sponsoren, Wechsel in andere Serien, Verletzungen). Das Spiel kennt für sie im Fahrjahr nach dem Datenende nur den Markt. Ein Hebel wäre ein Karriereende-Wurf ab dem Jahr nach dem realen Ende. Das ist aber der „historische Karriereende“-Weg, der seit v0.9.21.125/.128 bewusst durch emergentes Ende ersetzt ist. Nicht gemessen.

### 29.12.2026 (2): Star-Wechsel — Abwerben beim Ersatz und die Werkswechsel der 1950er (Messung, Code unverändert)
**Nutzer:** Die zwei offenen Punkte aus der Star-Wechsel-Messung. Stand v0.9.21.142.

**Rauschen zuerst:** Der Ausgangswert mit `star-wechsel.js 1960,1975,1995 4 10` lag einmal bei 7,1 / 4,6 % und einmal bei 1,6 / 1,5 / 0,6 %. Mit 8 Sims bei zwei Läufen 4,7–6,9 / 3,6–3,8 / 0,6–0,9 %. **Unter 8 Sims ist der Wert nicht belastbar.** Mit `ALLE_FAELLE=1` listet das Werkzeug jeden Spiel-Fall mit seinem Weg.

**(1) Abwerben beim Ersatz mitten in der Saison** (`acquireSeatDriver`, `POACH_MIDSEASON_CHANCE` 0,5, die drei Schnellsten aus Teams mindestens ein Viertel des Feldes tiefer):
- 1975–84, 8 Sims, 20 Star-Wechsel. Davon 9 über das Abwerben, immer aufwärts von einem schwachen Team:
  - Reutemann und Watson 1978 aus Surtees
  - Peterson 1979 aus ATS
  - Alboreto 1984 aus Spirit und Osella
  - de Cesaris 1984 und Prost 1981 aus Osella
- **Lesart:** Das Abwerben ist für sich plausibel. Der Fehler liegt davor: Stars sitzen im Spiel bei Hinterbänklern (Zeile 27 der Fix-Liste, Markt). Real saß kein Star des oberen Fünftels 1975–84 bei Osella oder Spirit.
- Varianten, 8 Sims; Star-Wechsel 1960er / 1975–84 / 1995–2004, darunter die Wege 1975–84:

  | Variante | Star-Wechsel | Wege 1975–84 |
  |---|---|---|
  | A Ausgangswert, zwei Läufe | 4,7–6,9 / 3,6–3,8 / 0,6–0,9 % | Ersatz 7–10, `_wechselAusfuehren` 1–5, ? 2 |
  | Q `POACH_MIDSEASON_CHANCE` 0 | 6,0 / 3,6 / 0 % | ? 8, Gastspiel 3, `_wechselAusfuehren` 3 |
  | S kein Star (oberstes Fünftel nach Pace) abwerbbar | 4,2 / 2,5 / 0 % | `_wechselAusfuehren` 4, Gastspiel 3, ? 3 |

  - Neuzugang mitten in der Saison je Team-Saison (`wechsel-nach-rang.js 2 1975 25`, Rang 1–3 / 4–5 / 6–7 / 8+): real 0,55 / 0,58 / 0,84 / 0,86 · A 0,21 / 0,37 / 0,62 / 0,73 · Q 0,22 / 0,27 / 0,45 / 0,79 · S 0,26 / 0,47 / 0,54 / 0,79.
  - Q nimmt dem Mittelfeld Zugänge weg. S lässt die Menge im Rauschen.
  - Bei Q tritt ein Weg außerhalb der gehüllten Funktionen (`?`) an die Stelle (8 Fälle, nicht untersucht).

**(2) Die Werkswechsel der 1950er sind ein anderer Vorgang** (`werkswechsel-real.js`, mit `--spiel` die Präsenz im Startjahr):
- Von 8 realen Star-Wechseln 1950–69 trat das Zielteam in 6 Fällen vorher **gar nicht an**: Mercedes und Lancia stiegen 1954 spät ein; Vanwall 1957/58 und BRM 1958 fehlten beim Auftakt in Argentinien. Der Star fuhr die Rennen davor woanders. Ausnahmen: González 1951 (Talbot → Ferrari) und Gurney 1968 (Eagle → McLaren).
- **Im Spiel gibt es das nicht:**
  - Startjahr: SEASON_DATA gibt jedem Fahrer EIN Team je Saison. Die Präsenz eines Teilzeit-Teams wird **gewürfelt**: die Zahl der Rennen stimmt, welche Rennen, ist Zufall.
    - Mercedes 1954 (real 6 Rennen ab Reims) bekam in zwei Läufen `buenos-aires, spa, reims, bremgarten, monza, pedralbes` und `buenos-aires, spa, silverstone, nurburgring, bremgarten, monza`.
    - Vanwall 1958 hat `buenos-aires` (real nicht dort, Moss fuhr Cooper).
    - So fährt Fangio im Startjahr 1954 in Argentinien für Mercedes. ⚠ Erste Lesart „Präsenz aus den Fahrer-Starts“ war falsch; erst der zweite Lauf von `werkswechsel-real.js --spiel` zeigte die andere Auswahl.
  - Folgejahre: Ein Star, dessen Team ein Rennen auslässt, setzt aus. Einen Weg „fährt woanders, solange das eigene Team fehlt“ gibt es nicht.
- Darum misst `star-wechsel.js` für die 1950er einen Mangel, der nicht am Wechsel-Wurf liegt. Seit v0.9.21.142 kommt dieser Wurf dort nur noch auf 4–6 % (real 17).

### 29.12.2026: Fangio 1953 nicht immer bei Maserati — der Wechsel mitten in der Saison trifft Stars zu oft (`reale-pause.js --spur`, `star-wechsel.js`)
**Nutzer:** Die Beobachtung aus 28.12.2026 (13) ansehen. Gemessen auf v0.9.21.141, Variante E umgesetzt in v0.9.21.142.

**Spur** (`reale-pause.js 20 juan-manuel-fangio:1952 --spur`):
- Das Einplanen der realen Pause wirkt in 20 von 20 Läufen: Nach dem Saisonende 1952 ist Fangio bei Maserati besetzt, zum Saisonstart 1953 sitzt er dort, 1952 hat er 0 Starts.
- Danach wechselt er in 6 von 20 Läufen mitten in der Saison endgültig das Team, immer über `_wechselAusfuehren`: 3× Ferrari, 2× HWM, dazu 1× Ferrari erst nach Rennen 8.
- In 2 Läufen fährt er ein Gastspiel (`applyGuestMoves`, Ferrari bzw. Gordini für ein Rennen, dann zurück).
- Verletzung oder Entlassung kommen nicht vor.
- Das am 07.12.2026 gemessene „10 von 10“ zählte offenbar das Team zum Saisonstart oder war Glück. Die Spur zeigt: Der Plan hält, nur der Wechsel-Wurf greift danach.

**Mechanik:**
- `_wechselAusfuehren` lost den Wechsler mit `_hinterbaenkler`, Gewicht `1 − 0,7 × Rang-Anteil der Pace`. Der schnellste Fahrer hat also noch 0,3 gegenüber 1,0 beim langsamsten.
- `_bewegungsZiel` erlaubt ein Zielteam bis 0,35 Rang-Anteile unter dem Fahrer bzw. seinem Auto.
- Die Zahl der Wechsel-Ereignisse je Saison ist an F1DB geeicht (alle Fahrer). Nicht geeicht ist, WER wechselt.

**Gegen real** (`star-wechsel.js 1950,1960,1975 3 10`; Star = oberstes Fünftel nach Pace unter den Stammfahrern der Saison; Wechsel = zweites Team bis Saisonende; abwärts = neues Team im Ø rel. Startplatz um > 0,15 schlechter):

| | Spiel: Wechsel · davon abwärts · Gastspiel | real |
|---|---|---|
| 1950–59 | 13,3 % · 38 % · 2,0 % (98 Star-Saisons) | 17,1 % · 0 % · 2,9 % (35) |
| 1960–69 | 12,5 % · 25 % · 1,0 % (96) | 5,7 % · 0 % · 2,9 % (35) |
| 1975–84 | **11,5 % · 6 % · 0 %** (148) | **0 %** (50) |

- Real: González 1951 Talbot → Ferrari, Fangio 1954 Maserati → Mercedes, Ascari 1954 Maserati → Lancia, Moss 1957/58 → Vanwall, Behra 1958 → BRM, Moss 1960 Cooper → Lotus, Gurney 1968 Eagle → McLaren. Kein Star wechselte abwärts, ab 1970 keiner mehr mitten in der Saison.
- Spiel: Fangio 1953 Ferrari → HWM, Moss 1963 Ferrari → Porsche, Lauda 1975 Ferrari → McLaren, Lauda 1978 McLaren → Shadow.
- **Lesart:**
  - In den 1950ern stimmt die Menge, aber die Richtung nicht.
  - Ab den 1960ern wechseln Stars 2× zu oft. Ab 1975 tun sie es real gar nicht mehr, im Spiel in jeder neunten Saison.
- ⚠ Messfallen:
  - Real sind es nur 35–50 Star-Saisons je Fenster.
  - Spiel-Teams heißen `histId` oder Name (Messfalle 28.12.2026: Anzeigename, kein Slug), real F1DB-Konstrukteursname. Für „abwärts“ zählt nur der Startplatz innerhalb derselben Quelle.
- **Hebel gemessen** (Nutzer „1 beide messen“, per `SIMCORE_PATCH`, Code unverändert).
  - `star-wechsel.js` zeigt seitdem je Spiel-Wechsel den auslösenden Weg (innerste Hülle).
  - Zielteam-Grenze: `rang.t(t.id) >= eigen − 0,15` statt `min(p, eigen) − 0,35`.

  | Variante | Star-Wechsel 1950er · 1960er · 1975–84 (davon abwärts) | Weg ab 1975 |
  |---|---|---|
  | A vorher, 3 bzw. 4 Sims | 13–16 % (38–47) · 12,5–17 % (24–30) · 7,8–11,5 % (6–36) | `_wechselAusfuehren` 12, Ersatz mit Abwerben 4, Gastspiel 2, ? 2 |
  | B Gewicht `1 − 0,95 p` | 9,2 % (0) · 5,3–6,2 % (0–50) · 6,0–6,6 % (0–15) | `_wechselAusfuehren` 7, Ersatz 4, ? 2 |
  | C Zielteam-Grenze | 22,8 % (10) · 17,2 % (6) · 10,9 % (19) | – |
  | D = B + C | 6,2 % (0) · 9,1 % (11) · 8,2 % (17) | – |
  | **E Gewicht `(1 − p)³ + 0,01`** | **4,0 % (20) · 5,3 % (0) · 4,5 % (22)** | Ersatz 5, `_wechselAusfuehren` 2, ? 2 |
  | F = E + C | 5,5 % (0) · 5,3 % (14) · 4,6 % (22) | Ersatz 4, ? 3, `_wechselAusfuehren` 2 |
  | real | 17,1 % (0) · 5,7 % (0) · 0 % | – |

- **Rauschen:** Der Ausgangswert schwankt zwischen zwei Läufen um 3–5 Punkte (1975–84 11,5 gegen 7,8 %). „davon abwärts“ beruht auf 5–20 Fällen.
- **Gesamtmenge** (`wechsel-nach-rang.js 2 1975 25`, Neuzugang mitten in der Saison je Team-Saison, Rang 1–3 / 4–5 / 6–7 / 8+):
  - real 0,55 / 0,58 / 0,84 / 0,86
  - A 0,26 / 0,40 / 0,57 / 0,65 · B 0,33 / 0,33 / 0,42 / 0,72 · C 0,22 / 0,52 / 0,55 / 0,67 · D 0,40 / 0,50 / 0,49 / 0,72 · E 0,27 / 0,43 / 0,58 / 0,70 · F 0,33 / 0,26 / 0,51 / 0,83
  - Keine Variante verringert die Menge über das Rauschen hinaus. Sie lag schon vorher in allen Rängen unter real (Beobachtung, nicht untersucht).
- **Lesart:**
  - E holt die Stars aus `_wechselAusfuehren` fast ganz heraus (ab 1975 12 → 2 Fälle in 4 Sims) und trifft die 1960er.
  - Ab 1975 bleiben 4–5 Fälle **Ersatz mitten in der Saison mit Abwerben** (`acquireSeatDriver` mit Opfer, Gefälle-Regel `POACH_MIDSEASON_CHANCE`). Das ist ein eigener Weg, real 0.
  - Die Zielteam-Grenze C allein erhöht die Wechsel (das Ziel ist seltener leer, der Wurf trifft öfter). Sie wirkt nur zusammen mit E und dort im Rauschen.
- **Umgesetzt: Variante E** (Nutzer „ja“, `_hinterbaenkler`). Ticker-Parität 40/40.
  - Kontrolle mit dem Spielcode, `star-wechsel.js 1950,1960,1975 4 10`: 6,2 % (25 % abwärts) · 7,1 % (11 %) · 4,6 % (11 %).
  - Ab 1975 gehen nur noch 1 von 9 Fällen über `_wechselAusfuehren`, 6 über Ersatz mit Abwerben.
  - Fangio 1953 (`reale-pause.js 20`): 18 von 20 Läufen bei Maserati (vorher 14–17 von 20), 2× Ferrari.
  - Offen bleiben: das Abwerben von Stars beim Ersatz mitten in der Saison (real 0) und die Werkswechsel der 1950er nach oben.
  - Die 1950er fallen mit E unter real (4 gegen 17 %). Die realen Star-Wechsel der 1950er gingen alle aufwärts zu einsteigenden Werksteams (Mercedes, Lancia 1954, Vanwall 1957). Das ist ein anderer Vorgang als der Losentscheid eines Wechslers. Im Spiel gingen 1950er-Star-Wechsel zu 38–47 % abwärts.

### 28.12.2026 (13): Verlorene Scratch-Werkzeuge neu geschrieben — Kontrollmessungen (Beobachtung)
**Nutzer:** Die verlorenen Scratch-Skripte angehen. Code unverändert (v0.9.21.141). Liste und Ersatz in `tests/README.md` (Abschnitt „Messwerkzeuge aus dem Scratchpad übernommen“).

Erste Läufe der neuen Werkzeuge, nur als Funktionsprobe, nicht als Messung:
- **`reale-pause.js`, Fangio 1952, 8 Sims:** 0 Starts im Pausenjahr. 1953 fährt er in 8 von 8 Läufen, davon bei Maserati 6, je einmal bei Gordini und HWM. Am 07.12.2026 war es 10 von 10 bei Maserati. **Beobachtung**, nicht untersucht: ob das eingeplante Cockpit (`_pauseCockpitEinplanen`) inzwischen von einem späteren Weg überschrieben wird. Panis 2000 → 2001 BAR in 1 von 1.
- **`pool-dubletten.js`, Start 1972, 1 × 3:** 0 Dubletten in der Saison und nach dem Saisonwechsel (vor dem Fix ~13 / 4–5).
- **`pool-zusammensetzung.js`, Start 2024, 1 Sim:**
  - Pool 134–150, davon Feeder 124–133 und echt 6–7.
  - Generierte ab 2028 (5) und 2029 (18).
  - Die Altersgrenze erfüllen 99–119, davon Pace ≥ 60 nur 5–14. Die Median-Pace liegt bei 48–53.
- **`starke-abgaenge.js` 1983, 1 × 4:** Spiel 2,33 (0,33 zurück) je Saison, real 1984–86 1,67 (0). Mit einem Lauf nur Funktionsprobe.
- Nicht neu geschrieben: `notnagel.js` (Mechanik seit v0.9.21.68 entfallen), `streu2.js`–`streu4.js` (abgedeckt durch `mc-entries-dnq.js --saisons --strecken`), `alter-real.js` (abgedeckt durch `markt-real.js --alter`).

### 28.12.2026 (12): Wer bekommt freie Cockpits im Winter — Fahrer nach dem Ende gewinnen das Los im Verhältnis ihrer Lose, und die sind zu groß (`tests/winter-vergabe.js`)
**Nutzer:** Vergabe frei gewordener Plätze messen („1“). Code unverändert (v0.9.21.141).

**Werkzeug:** `tests/winter-vergabe.js`, 3 Läufe ab 1975, Saisons ab 1980.
- Es loggt per `SIMCORE_PATCH` in Phase 3 von `processTeamChanges` (gewichtete Zufallsauswahl) jeden Kandidaten-Topf: Typ, Score, Pace, Alter, `erfahrungsGewicht`.
- Herkunft je Kandidat wie in (10).
- `acquireSeatDriver` (Ersatz mitten in der Saison, Notnagel) ist nicht erfasst.

**Wichtigstes Ergebnis:** Gewählt wird fast genau im Verhältnis der Lose. Fahrer nach dem Ende stellen 20–32 % der Lose und bekommen 15–35 % der Verpflichtungen.

**In 97 % der Fälle saß dabei ein realer Fahrer des Jahres im selben Topf.** 268 von 276 Verpflichtungen eines Fahrers nach dem Ende (bei Topteams 65 von 73).

| Drittel | Dekade | gewählt: realer Fahrer des Jahres · nach dem Ende | Kandidaten je Topf (real · nach Ende) | Pace · Alter (real / nach Ende) | Ø Score (real / nach Ende) | `erfahrungsGewicht` |
|---|---|---|---|---|---|---|
| stark | 1980er | 64 · 32 % | 2,4 · 1,2 | 76,0 · 31,6 / 70,5 · 34,0 | 52 / 37 | 2,53 / 2,84 |
| stark | 1990er | 60 · 35 % | 2,2 · 1,4 | 78,4 · 30,4 / 72,3 · 36,0 | 29 / 17 | 1,05 / 1,21 |
| stark | 2000er | 75 · 15 % | 2,4 · 1,0 | 79,6 / 69,6 | 31 / 11 | 1 |
| stark | 2010er | 72 · 19 % | 2,4 · 1,0 | 78,1 / 70,4 | 26 / 14 | 1 |
| mittel | 1980er | 55 · 32 % | 16,6 · 3,1 | 67,0 · 28,0 / 67,9 · 32,9 | **71 / 214** | **1,32 / 2,46** |
| mittel | 1990er | 64 · 26 % | 15,7 · 4,5 | 67,0 / 68,5 | 87 / 100 | 1,05 / 1,13 |
| mittel | 2000er | 70 · 17 % | 8,0 · 2,3 | 67,3 · 26,0 / 67,6 · 31,3 | 78 / 80 | 1 |
| mittel | 2010er | 61 · 27 % | 7,1 · 3,0 | 68,7 · 25,1 / 67,3 · 29,1 | 79 / 76 | 1 |
| schwach | 1980er | 64 · 24 % | 15,0 · 2,2 | 66,7 / 68,5 | **98 / 277** | 1,22 / 2,26 |
| schwach | 2000er | 65 · 22 % | 7,5 · 2,2 | 67,1 / 67,4 | 102 / 103 | 1 |

**Drei Ursachen nach Drittel und Ära:**
1. **Topteams losen:** Mit Ziel 88 und `Math.max(5, 50 + diff × 3)` bekommt ein Fahrer nach dem Ende mit Pace 70–72 Score 11–37. Ein realer Kandidat mit 76–80 bekommt 26–52.
   - Bei nur 2–4 Kandidaten (`POOL_LOSE`) gewinnt der Langsame 15–35 % der Verpflichtungen.
   - Das ist die Quelle der Pace < 70 bei starken Teams (8). Real nahm ein Topteam den Schnellsten, der frei war.
2. **1980er (`ERA_ERFAHRUNG_VORRANG` 1 bis 1985, 0,5 bis 1990):** Der Erfahrungs-Vorrang gibt Freigestellten ×2,3–2,8 (`ERFAHRUNG_FAKTOR` 3). Fahrer nach dem Ende sind fast immer Freigestellte des Vorjahres, reale Fahrer des Jahres meist Pool-Fahrer (×1).
   - Ein Fahrer nach dem Ende hat so je Kopf das 2,8- bis 3-fache Los eines gleich schnellen realen Fahrers.
   - Der Vorrang war für Stammfahrer schwacher Teams ohne Vorjahresstart abgestimmt (28.09.2026 (2)). Er unterscheidet nicht, ob der Freigestellte real noch fuhr.
3. **Ab 1990, Mittelfeld und hinten:** Die Lose je Kopf sind gleich. Beide Gruppen haben im Spiel dieselbe Pace (67–69). Das Alter (25–28 gegen 29–34) zählt nicht.
   - Die Fahrer nach dem Ende gewinnen schlicht ihren Kopf-Anteil: 2–3 von 9–10 Kandidaten.
   - Die Ursache liegt hier nicht in der Vergabe, sondern in der Pace: Nach dem Datenende baut ein realer Fahrer im Spiel nicht schneller ab als einer mit Daten. Real hörten diese Fahrer auf, nicht wegen der Pace, sondern weil Teams Jüngere nahmen (oder aus Gründen außerhalb der F1).

**Nicht gemessen:**
- Topteams mit `POOL_LOSE` 2 oder deterministisch der Schnellste.
- Erfahrungs-Vorrang nur für Fahrer unter dem Ära-Rücktrittsalter.
- Ein Alters-Gewicht in der Phase-3-Glocke (nicht im Marktvergleich, siehe (11)).

### 28.12.2026 (11): Alters-Abschlag im Marktvergleich — Negativergebnis
**Nutzer:** Varianten aus (10) messen, ohne das Spiel zu ändern („1“).

**Varianten** (per `SIMCORE_PATCH` in `_besserAmMarkt`):
- Für Fahrer ab dem Ära-Rücktrittsalter (`alterskurveStart`) sinkt der nötige Vorsprung eines Kandidaten, aber nur, wenn der Kandidat mindestens 4 Jahre jünger ist. Für alle anderen gilt weiter `MARKT_ABSTAND` 4.
- V1: ab dem Rücktrittsalter, Abschlag 4 je Jahr, höchstens 4. Ein jüngerer Kandidat mit gleicher Pace reicht.
- V2: ab 3 Jahre vor dem Rücktrittsalter, 2 je Jahr, höchstens 6. Ein jüngerer Kandidat darf bis 2 langsamer sein.

**Fahrer nach dem realen Ende je Saison** (`tests/nach-ende-feld.js`, 3 Läufe ab 1975) und reale Stammfahrer ohne Platz:

| | vorher | V1 | V2 |
|---|---|---|---|
| 1980er | 7,3 · 13,1 | 6,6 · 12,5 | 6,6 · 13,3 |
| 1990er | 7,0 · 12,7 | 6,6 · 12,1 | 6,9 · 12,7 |
| 2000er | 4,1 · 8,6 | 3,9 · 8,5 | 4,5 · 9,0 |
| 2010er | 5,1 · 8,9 | 5,2 · 8,6 | 5,8 · 9,2 |
| 2020er | 4,2 · 8,4 | 3,3 · 6,7 | 3,7 · 8,3 |

- Alle Unterschiede liegen im Rauschen (±0,7).
- `markt-abgang` ab 2005: stark „bleibt“ V1 68,9 %, V2 69,2 % (vorher 69–74), Wechselquote 26,4 / 30,3 % (vorher 24–27).
- **Lesart:** Die Entlassung bei Vertragsende ist nicht der Engpass. Der Marktvergleich greift nur bei „average“ zum Vertragsende. Frei werdende Plätze besetzt danach die Phase 3. Dort holen andere Teams erneut Fahrer nach dem Ende: Teamwechsel 2,0–2,7 je Saison in den 1980ern und 1990ern.
- Nicht übernommen, `index.html` unverändert.
- **Nächste Messstelle:** Wer bekommt einen frei gewordenen Platz (Phase 3, `acquireSeatDriver` und die Warteschlange)? Fahrer nach dem Ende gegen reale Pool-Fahrer des Jahres, nach Pace, Alter und Team-Drittel.

### 28.12.2026 (10): Fahrer nach dem realen Ende — woher ihre Plätze kommen und wer dafür draußen sitzt (`tests/nach-ende-feld.js`)
**Nutzer:** „Fahrer nach dem realen Ende im Feld erst messen.“ Code unverändert (v0.9.21.141).

**Werkzeug:** `tests/nach-ende-feld.js`.
- Zählt Stammfahrer (≥ 5 Starts) je Saison nach Herkunft: reales Jahr, nach dem Ende von `PACE_RATINGS`, Lücke, vor Debüt, generiert.
- Für die Fahrer nach dem Ende: Jahre über das Ende und der Weg zum Platz (selbes Team wie im Vorjahr, Teamwechsel, im Vorjahr kein Stammfahrer).
- Gegenprobe: reale Stammfahrer des Jahres aus F1DB, die im Spiel keinen Stammplatz haben, und wo sie stecken.
- 3 Läufe ab 1975 (gezählt ab 1980), dazu 2 Läufe ab 1975 und 2 ab 1990 für Pool-Pace und Sperren.

**Je Saison** (Mittel aus 3 Läufen):

| | Stammfahrer | davon nach dem Ende | Ø Pace · Alter | Weg: selbes Team · Wechsel · neu | reale Stammfahrer ohne Stammplatz im Spiel (Ø reale Pace) |
|---|---|---|---|---|---|
| 1980er | 28,4 | 7,3 | 68,6 · 33,8 | 3,9 · 2,5 · 0,9 | 13,1 (73,2) |
| 1990er | 25,8 | 7,0 | 68,9 · 34,3 | 3,5 · 2,3 · 1,3 | 12,7 (71,9) |
| 2000er | 21,5 | 4,1 | 66,5 · 32,1 | 2,2 · 0,9 · 0,9 | 8,6 (72,1) |
| 2010er | 22,2 | 5,1 | 65,7 · 31,0 | 3,0 · 1,2 · 0,9 | 8,9 (72,6) |
| 2020er | 20,5 | 4,2 | 64,9 · 30,2 | 2,1 · 1,2 · 0,9 | 8,4 (73,9) |

- **Jahre über das Ende** (1 / 2 / 3–4 / 5+): 1980er 1,8 / 1,6 / 2,6 / 1,3, 2000er 1,6 / 1,1 / 0,7 / 0,8. Es ist kein Abschiedsjahr, sondern ein langer Schwanz.
- **Weg:** Gut die Hälfte bleibt beim selben Team (Verlängerung oder laufender Vertrag), ein Viertel bis ein Drittel wechselt. Nur 0,9–1,3 je Saison kommen neu (zurück) ins Feld.

**Wo die fehlenden realen Stammfahrer stecken** (je Saison):

| | im Pool, im Spiel noch nicht debütiert | im Pool, schon debütiert | gar nicht im Spiel | nur Teilzeit |
|---|---|---|---|---|
| 1980er | 6,7 | 0,5 | 3,5 | 1,9 |
| 1990er | 7,3 | 1,9 | 1,7 | 1,3 |
| 2000er | 3,9 | 3,7 | 0,6 | 0,3 |
| 2010er | 3,9 | 3,1 | 1,6 | 0,2 |
| 2020er | 3,5 | 3,5 | 1,3 | 0,2 |

- **Pace der Pool-Fahrer im Spiel gegen ihre reale Pace im selben Jahr:** 1980er 67,5 gegen 72,0, 1990er 67,7 gegen 69,6, 2000er 69,2–69,9 gegen 69,8–71,2, 2010er 70,4–70,6 gegen 69,6–71,3, 2020er 72,8–72,9 gegen 73,8–75,4.
- **Im Pool gesperrt** (`poolMinAgeOk`) sind ab 2000 2,2–2,5 je Saison, alle über `andereSerieGebunden`.
  - Reale Fahrer des Jahres, die im Spiel über die Abwanderung (ab 1990 hinten, `ABWANDERUNG_HINTEN_AB`) in eine andere Serie gingen und nicht zurückwollen.
  - Die Abwanderung wählt unter „average“ und „poor“ im hinteren Drittel. Ob ein Fahrer noch eine reale Karriere vor sich hat, spielt keine Rolle. Der Fahrer nach dem Ende bleibt, der reale Fahrer geht.
  - 1990er (Lauf ab 1975): 1,1.
- „gar nicht im Spiel“ (0,6–3,5) ist nicht weiter aufgeschlüsselt: nicht in `drivers`, nicht im `reservePool`. Offen.

**Lesart:**
- Die Plätze der Fahrer nach dem Ende fehlen realen Fahrern des Jahres, die im Pool warten.
- Im Spiel sind diese Pool-Fahrer aber kaum schneller als die Fahrer nach dem Ende: 67–73 gegen 65–69, ab 1990 nur 1–4 Punkte Abstand. Der Marktvergleich verlangt 4 (`MARKT_ABSTAND`), also wird kaum getauscht.
- In den 1980ern ist ihre Spiel-Pace 4,5 Punkte unter der realen. Das passt zum Pre-Debut-Abschlag (`applyPreDebut`) für Fahrer vor dem Spiel-Debüt. Nicht einzeln gemessen.
- Real entschied das Alter mit: Teams nahmen den 27-Jährigen mit Zukunft statt des 34-Jährigen nach dem Ende. Der Spielmarkt vergleicht nur die Rundenzeit. Der Kommentar am Marktvergleich begründet das: Mit 30 % Potenzial sah jeder Reserve-Rookie besser aus (2005: 3,4 Nicht-Verlängerungen statt real).
- **Nicht gemessen:** Ob ein Alters- oder Zukunftsabschlag nur für Fahrer über dem Ära-Rücktrittsalter (statt Potenzial für alle) die Lücke schließt, ohne den Rookie-Überschuss von 2005 zurückzubringen.

### 28.12.2026 (9): Marktvergleich für alle Team-Drittel, zufällige Wechsel bei „average“ seltener
**Nutzer:** Den Hebel aus (8) umsetzen und nachmessen („1“).

**Änderung** (Vertragsverlängerung, Zweig „average“):
- `_besserAmMarkt` (Kandidat mit `MARKT_ABSTAND` 4 Pace mehr, Hoffnungslos-Stufe unverändert) gilt jetzt für alle Drittel, nicht nur für Hinterbänkler. Rohdiamanten bleiben ausgenommen.
- Ausgleich: Die zufällige Wechselchance bei „average“ sinkt beim Topteam von 0,15 auf 0,05 und im Mittelfeld von 0,50 auf 0,25. Der Bonus nach 5+ Jahren im Team ist halbiert, Hinterbänkler behalten 0,50.

**Varianten** (`markt-abgang`, 3 Läufe; stark „bleibt“ · Wechselquote):

| | ab 1985 (1975+25) | ab 2005 (1995+30) |
|---|---|---|
| vorher | 71,7 % · 27,9 % | 77,3 % · 21,0 % |
| A: nur Marktvergleich | 65,3 · 32,8 | 62,2 · 34,1 |
| B: mit Ausgleich (übernommen) | 62,2 · 34,9 | 69,4 · 26,7 (zweiter Lauf 73,5 · 24,2) |
| real | 1980er 64 · 42 / 1990er 60 · 40 | 2000er 75 · 27 / 2010er 85 · 23 |

- A allein bringt ab 2005 zu viel Bewegung bei den starken Teams. B liegt dort im realen Band, ab 1985 bleibt die Wechselquote unter real (wie vorher).
- Ab 1965 (1960+25) kaum Wirkung: stark „bleibt“ 59,5 → 63,5 %, Wechselquote 37,4 → 37,8 %.
- „weg“ je Drittel ab 2005 mit B: 11,9 / 17,2 / 38,7 % (real 2000er 4 / 16 / 45, 2010er 3 / 23 / 36).

**„weg“ nach Pace mit B** (`tests/abgang-pace.js`, Spiel · real; vorher in Klammern):

| Team | < 65 | 65–69 | 70–74 | 75–79 | 80+ |
|---|---|---|---|---|---|
| stark | 36 (19) · 33 % | 27 (13) · 25 % | 14 (13) · 13 % | 9 (8) · 16 % | 5 (5) · 5 % |
| mittel | 46 (34) · 33 % | 27 (22) · 43 % | 19 (14) · 20 % | 12 (15) · 12 % | 9 (11) · 8 % |

- Bei den starken Teams geht jetzt der Langsame, im realen Verhältnis. Im Mittelfeld trifft es Pace < 65 sogar öfter als real (real n 24), 65–69 weiter seltener.

**Was sie jetzt hält** (`tests/verlaengerung-langsame.js`, Langsame Pace < 70): bei starken Teams verlängert 29 % statt 78 %, bleiben 48 statt 80 %, Fahrer-Saisons je Lauf 69 statt 98. Mittelfeld: verlängert 35 statt 59 %, bleiben 53 statt 65 %.

**⚠ Negativergebnis — das Feld als Ganzes ändert sich kaum** (`tests/spaet-debuetanten.js 4 1975 51`, gegen (7) mit 12 Läufen):
- Ø Pace der Erfahrenen 1980er–2010er 74,5 / 74,9 / 74,8 / 75,4 gegen vorher 73,5 / 74,6 / 74,9 / 74,1 (real 77,6–78,8).
- Anteil der Starts nach dem realen Ende 30,6 / 31,1 / 23,2 / 23,9 % gegen vorher 25,8 / 31,9 / 23,8 / 29,8 %.
- Anteil der Fahrer-Saisons mit Pace < 65 21 % statt 23 % (real 13 %).
- Rookies je Saison 1980er–2010er 5,5 / 5,4 / 4,0 / 3,9 (real 7,1 / 5,9 / 4,9 / 4,1).
- Lesart: Die Langsamen wandern von den starken und mittleren Teams nach hinten oder werden durch freie Fahrer ersetzt, die oft selbst nach ihrem realen Ende fahren. Die Menge der Fahrer nach dem realen Ende bleibt, sie sitzen nur an anderen Stellen. ⚠ Läufe nicht gleich (Start 1975 statt 1950, 4 statt 12) — Unterschiede unter 2–3 Punkten sind Rauschen.
- `ticker-paritaet --alle 40` erfüllt.

### 28.12.2026 (8): Wer geht — schwache Fahrer verlassen die F1 im Spiel zu selten, vor allem bei starken und mittleren Teams
**Nutzer:** Messen, warum Fahrer nach ihrem realen Ende im Spiel bleiben. Code unverändert (v0.9.21.140).

**Werkzeuge:** `markt-abgang.js` und `markt-real.js --zugang` für Mengen und Herkunft, `tests/abgang-pace.js` für den Abgang nach Pace.
- „weg“ heißt: Stammfahrer mit ≥ 5 Starts hat im Folgejahr keinen Start.
- Gezählt wird nach Pace-Band × Team-Drittel, die Drittel nach Ø rel. Start.
- 1985–2024, Spiel 3 Läufe ab 1975.

**Die Mengen stimmen** (`markt-abgang` 1975+25 ab 1985 und 1995+30 ab 2005, je 3 Läufe, gegen real je Dekade):
- „weg“ je Drittel: stark 10–11 · 4–11 %, mittel 18–20 · 16–23 %, schwach 35–37 · 25–45 %.
- Zugang „kein Start im Vorjahr“: mittel 20–22 · 13–20 %, schwach 30–31 · 26–35 %.
- **Wie viele gehen und kommen, passt also. Nicht passt, wer geht.**

**„weg“ nach Pace** (Spiel · real, n Fahrer-Saisons):

| Team | < 65 | 65–69 | 70–74 | 75–79 | 80+ |
|---|---|---|---|---|---|
| alle | 40 % (645) · 55 % (121) | 30 % (593) · 39 % (182) | 21 · 17 % | 16 · 16 % | 8 · 6 % |
| stark | 19 % (**112**) · 33 % (**6**) | 13 % (**158**) · 25 % (**12**) | 13 · 13 % | 8 · 16 % | 5 · 5 % |
| mittel | 34 % (**272**) · 33 % (**24**) | 22 % (**241**) · 43 % (77) | 14 · 20 % | 15 · 12 % | 11 · 8 % |
| schwach | 56 % (261) · 62 % (91) | 53 % (194) · 38 % (93) | 45 · 16 % | 30 · 30 % | 13 · 17 % |

Anteil der Fahrer-Saisons je Band, Spiel · real:

| | < 65 | 65–69 | 70–74 | 75–79 | 80+ |
|---|---|---|---|---|---|
| Spiel · real | 23 · 13 % | 21 · 19 % | 16 · 19 % | 13 · 16 % | 26 · 34 % |

**Lesart:**
- Fahrer unter Pace 70 gehen im Spiel 9–15 Punkte seltener als real.
- **Vor allem sitzen sie dort, wo es sie real kaum gab:** Bei den starken Teams gibt es pro Lauf 37 Fahrer-Saisons mit Pace < 65, real 6 in 40 Jahren. Bei den mittleren sind es 91 pro Lauf, real 24.
- Das passt zu (7): Fahrer nach ihrem realen Ende haben Pace 63–69, weil der Altersabbau nach dem Ende der Pace-Daten weiterläuft. Als Stammfahrer behalten sie ihren Platz.
- Real hätten starke und mittlere Teams sie ersetzt. Ein schwacher Fahrer verliert dort den Platz, auch ohne Altersgrund.
- Im schwachen Drittel stimmen die Abgänge unter 70 grob (56 · 62 %, 53 · 38 %).

**Was sie hält** (`tests/%s.js`).
- Schnappschuss vor dem Saisonende, danach Vergleich mit dem neuen Stand.
- Gezählt werden Stammfahrer mit ≥ 5 Starts bei starken oder mittleren Teams, 1985–2024, 3 Läufe ab 1975.
- Die Bewertung ist nachgerechnet wie in der Verlängerung: Karriere-Mittel, dann 35 % Ansehen, dann Band.

| Gruppe | n/Lauf | Vertrag lief weiter | bleibt / wechselt / weg | verlängert bei Vertragsende | Bewertung „average“ / „poor“ | Saison-Score roh · Karriere-Mittel | nach realem Ende | freier Fahrer ≥ 3 Pace besser |
|---|---|---|---|---|---|---|---|---|
| stark, Pace < 70 | 98 | 14 % | 80 / 14 / 6 % | 78 % | 94 / 2 % | 34 · 42 | 56 % | 53 % |
| stark, Pace 75+ | 203 | 18 % | 82 / 18 / 0 % | 80 % | 51 / 0 % | 53 · 56 | 9 % | 10 % |
| mittel, Pace < 70 | 152 | 25 % | 65 / 20 / 15 % | 59 % | 93 / 1 % | 43 · 45 | 46 % | 58 % |
| mittel, Pace 75+ | 91 | 27 % | 70 / 26 / 4 % | 73 % | 44 / 0 % | 62 · 58 | 8 % | 7 % |

- **Nicht der Vertrag:** Nur 14–25 % hatten einen laufenden Vertrag. Bei Vertragsende werden 78 % (stark) und 59 % (mittel) verlängert, fast so oft wie die schnellen Fahrer.
- **Die Bewertung trennt nicht:** Der rohe Saison-Score der Langsamen bei starken Teams liegt bei 34, knapp über der Grenze von „average“ (31, `BEWERTUNG_BAENDER`). Karriere-Mittel und Ansehen heben ihn auf etwa 42. „poor“ bekommen nur 1–2 %.
- **„average“ heißt bei starken Teams fast immer verlängert:** Ein Wechselversuch kommt mit 15 % (bei 5+ Jahren im Team 35 %), sonst gibt es 1 Jahr Verlängerung.
- **Der Marktvergleich wirkt nur bei den Hinterbänklern:** `_besserAmMarkt` mit `MARKT_ABSTAND` greift nur bei `isBackmarker`. Bei starken und mittleren Teams sah keiner der Langsamen einen Besseren am Markt, obwohl in 53–58 % der Fälle ein freier Fahrer mit ≥ 3 Pace mehr da war (Ø 1,2–1,4). ⚠ Gezählt mit roher `pace` und nur freien Fahrern ohne Reserve-Pool. Das Spiel verlangt `MARKT_ABSTAND` 4 auf `_paceM`, die Zahl ist also eine Näherung.
- Etwa die Hälfte der Langsamen dort fährt nach dem realen Ende (46–56 %). Das bestätigt (7).
- Der Kommentar zur Sperre auf Hinterbänkler (11.10.2026) begründet sie mit dem Mittelfeld: Ohne den Vergleich lag „weg“ dort bei 19–24 % gegen real 16–23 %, mit ihm bei 29–38 %.
  - Die Menge stimmt auch jetzt (mittel 18–20 % gegen 16–23 %).
  - Die Auswahl nach Pace fehlt aber: unter 70 sind es 22–34 % gegen real 33–43 %, dafür bei 70–74 nur 14 % gegen 20 %.
- **Hebel, nicht umgesetzt:** Ein Marktvergleich bei starken und mittleren Teams wäre möglich, mit einer gleich hohen Menge an Abgängen an anderer Stelle (z. B. weniger zufällige Wechsel bei „average“). Er ersetzt dann den Langsamen statt eines Zufälligen. Oder ein Bewertungsband relativ zum Team. Beides ist nicht gemessen.

### 28.12.2026 (7): Spät-Debütanten nachgemessen — kein eigener Fehler mehr; Hauptbefund: ein Drittel der erfahrenen Starts sind Fahrer nach ihrem realen Karriereende
**Nutzer:** „Spiel-Rookies, die später als real debütieren“ angehen. Code unverändert (Stand v0.9.21.140).

**Werkzeuge:**
- `tests/rookie-matrix.js 12`.
- `tests/spaet-debuetanten.js` (eine Kopie der Rookie-Matrix mit Pace je Start). Es vergleicht ab 1980 je Teamband × Pace-Band. Dazu kommen der Ø Pace je Dekade und die Zusammensetzung des Feldes.

**1. Die Spät-Debütanten verhalten sich wie Rookies im echten Debütjahr** (12 Läufe, rel. Start · Podien je Start):

| Team | Spät-Debütant | echtes Debütjahr | Spiel erfahren | real erfahren | real Rookie |
|---|---|---|---|---|---|
| M-vorn, Pace < 80 | 0,442 · 8,9 % | 0,426 · 10,6 % | 0,385 · 14,1 % | 0,416 · 7,8 % | 0,560 · 2,2 % |
| M-hint, Pace < 80 | 0,556 · 4,5 % | 0,566 · 3,3 % | 0,557 · 3,6 % | 0,571 · 1,7 % | 0,656 · 0,7 % |
| hinten, Pace < 80 | 0,802 · 0,7 % | 0,821 · 0,3 % | 0,815 · 0,3 % | 0,779 · 0,5 % | 0,840 · 0,1 % |

- Rookie-Saisons mit Podium ab 1980: Spät-Debütanten 23–31 %, echtes Debütjahr 19–37 %, also kein Unterschied mehr.
- **Was auffällt:** Rookies im Spiel stehen auf der Höhe der Erfahrenen ihres Teambands. Real stehen sie 0,09–0,14 dahinter.

**2. Ursache: Die Erfahrenen im Spiel sind schwächer als real, die Rookies nicht.** Ø Pace je Start, Spiel · real:

| | 1980er | 1990er | 2000er | 2010er | 2020er |
|---|---|---|---|---|---|
| Erfahrene | 73,5 · 78,8 | 74,6 · 77,6 | 74,9 · 77,8 | 74,1 · 77,8 | 73,0 · 78,1 |
| Rookies | 66,8 · 67,0 | 67,8 · 66,2 | 68,4 · 66,7 | 69,1 · 68,4 | 68,4 · 68,0 |

- In den 1950er–70ern liegen die Erfahrenen nur 1,8–2,3 Punkte zurück.
- Die Pace realer Fahrer in realen Jahren stimmt mit `PACE_RATINGS` überein: Spiel − Daten −0,02 bis −0,26, 2020er −0,65.
- **Der Unterschied liegt also in der Zusammensetzung des Feldes.**

**3. Woher die schwachen Erfahrenen kommen** (ab 1980, Anteil an den Starts der Erfahrenen, Ø Pace):

| | nach dem realen Karriereende | Lücke in der realen Karriere | vor dem realen Debüt | nie in der F1 |
|---|---|---|---|---|
| 1980er | **25,8 %** (Pace 69,3) | 4,8 % | 3,3 % | 4,1 % |
| 1990er | **31,9 %** (68,5) | 6,2 % | 2,1 % | 2,1 % |
| 2000er | **23,8 %** (66,0) | 7,3 % | 1,9 % | |
| 2010er | **29,8 %** (63,6) | 6,4 % | 1,7 % | |
| 2020er | **26,0 %** (62,9) | 1,6 % | 1,2 % | |

- Generierte Fahrer gibt es erst in den 2020ern (8,6 % der Erfahrenen, 37 % der Rookies).
- Bei den Rookies sitzen 13–25 % „vor dem realen Debüt“ (Pace 60–67).

**Lesart:**
- Ein Viertel bis ein Drittel der Starts der Erfahrenen fahren reale Fahrer **nach** ihrem realen Karriereende, mit Pace 63–69. Real hatten diese Plätze stärkere Erfahrene oder Rookies.
- Das erklärt drei Dinge:
  - Die Erfahrenen sind im Schnitt 3–5 Punkte schwächer.
  - Rookies sehen dagegen nicht langsam aus.
  - Echte Debütanten finden selten einen Platz: ab 1980 nur 1,1 je Saison im echten Debütjahr, gegen real 5–7 Rookies je Saison.
- **Die Spät-Debütanten sind damit eine Folge** und kein eigener Fehler: Die Plätze sind belegt, also kommen die echten Neulinge später.
- **Messfalle:** Die Rookie-Matrix läuft durchgehend ab 1950. Spätere Dekaden enthalten also 30–70 Jahre Abweichung vom realen Fahrermarkt. Das ist gewollt, denn so spielt der Nutzer.
- **Offen, nicht gemessen:** warum Fahrer nach ihrem realen Ende im Spiel bleiben. Möglich sind Vertrag, Markt-Schutz oder Karriereende-Wahrscheinlichkeit nach Pace. Dazu, ob ihr Anteil mit der Simulationsdauer wächst.

### 28.12.2026 (6): `ERA_TEAM_SPREAD` für das neue Fahrer-Gewicht neu abgestimmt — Spitze dichter, schwaches Drittel trifft
**Nutzer:** dünne Spitze und Podien der hinteren Mitte angehen.

**Ursache:** Die Spreizung vom 24.09.2026 (4) war am Punkteanteil des schwachen Drittels abgestimmt, mit dem Fahrer-Gewicht 0,45/0,60. Nach v0.9.21.138/.139 (0,25) war sie zu klein. Schwaches Drittel, Spiel − real in Prozentpunkten je Dekade (zwei Läufe):
- 80er +3,8 / +3,5 (1986 6,4 · 0,3 %, 1988 6,3 · 1,3 %)
- 00er +2,5 / +2,3
- 20er +2,1 / +2,6

**Varianten** (`vakuum-batch --alle 2 5 --regen --quali` per `SIMCORE_PATCH`, Spiel − real in Prozentpunkten):

| | 80er | 90er | 00er | 10er | 20er | schwaches Drittel | starkes Drittel | Punktefahrer Ø Betrag |
|---|---|---|---|---|---|---|---|---|
| alt (17/33/22/26/22) | +3,84 | −0,04 | +2,54 | +1,00 | +2,07 | +0,93 | −5,28 | 1,83 |
| 1980 → 26 | +0,98 | | | | | +0,62 | −4,88 | 1,62 |
| 1980 → 33 | −0,72 | | | | | +0,31 | −3,82 | 1,65 |
| 1980 26, Rest +6 | +1,02 | −0,34 | −0,30 | −0,76 | +0,37 | +0,12 | −3,60 | 1,55 |
| **K** (30/33/28/30/28), Lauf 1 | +0,58 | −0,18 | 0,00 | −0,22 | +0,67 | +0,06 | −3,15 | 1,42 |
| **K**, Lauf 2 | +0,78 | −0,22 | −0,06 | −0,04 | +0,67 | +0,39 | −3,99 | 1,33 |

- Die 90er (33) und 1950–79 (36) bleiben, wie sie waren.
- Die 70er streuen ohne Änderung um ±1 Prozentpunkt, vor allem durch die Saison 1970 (34,7–38,7 · 32,7).
- Ø Spearman 0,819–0,826 → 0,828–0,832.

**Spitze** (`tests/podien-herkunft.js`, 6 Läufe 1978–2025, alt → K · real):

| | Starter „vorn“ je Rennen | M-hint-Podestplätze je Rennen |
|---|---|---|
| 1980–99 | 2,22 → 3,00 · 4,74 | 0,54 → 0,32 · 0,18 |
| 2000–25 | 2,59 → 2,92 · 3,23 | 0,34 → 0,20 · 0,15 |

- Team-Reihenfolge im langen Lauf (`tests/team-leiter.js`): Spearman Jahr 11+ 0,83 → 0,87, Jahr 4–10 0,60 → 0,80.

**Rookie-Matrix** (12 Läufe, Rookies im Team „hinten“, rel. Start Spiel · real):

| | Spiel | real | vorher |
|---|---|---|---|
| 80er | 0,802 | 0,803 | 0,686 |
| 90er | 0,813 | 0,845 | |
| 00er | 0,819 | 0,866 | 0,751 |
| 10er | 0,805 | 0,836 | |

- Rookie-Saisons mit Podium dort: 1,5–5,4 % · 0–2,5 %, vorher 9–15 %. Der Rest der Rookie-Lücke hinten aus Zeile 27 schrumpft damit deutlich.

**Ticker-Parität:** 40/40.

**Rest:**
- 1980–99 fehlen weiter Autos aus Spitzenteams: 3,0 · 4,7. Real waren es mehr Spitzenteams mit zwei Autos.
- Der Exponent der Pyramide (`TEAM_PYRAMID_EXP` 1,4) ist nicht angefasst.

### 28.12.2026 (5): Vor-Qualifikation und Training — Vorquali braucht 0,35, nicht 0,25
**Nutzer:** Training und Vorquali an das neue Fahrer-Gewicht angleichen.

**Werkzeug:** `tests/vorquali-gewicht.js`. Es liest per `SIMCORE_PATCH` die Vorquali-Reihenfolge (`_preScores`) mit und vergleicht sie mit `F1DB_PREQUALIFYING` (1985–92, 66 reale Pools mit Pace-Daten). Gemessen werden:
- der Spearman zwischen Pace und Vorquali-Platz je Pool,
- das Teamkollegen-Duell im Pool.

8 Läufe 1985–1992, 536 Spiel-Pools. Zahlen Spiel · real:

| Fahrer-Gewicht Vorquali | Spearman | Schnellerer vorn | ab 8 Pace | Steigung |
|---|---|---|---|---|
| 0,45 (alt) | 0,438 | 63,9 % | 71,5 % | 0,0141 |
| 0,35 | **0,379** | 63,7 % | 71,1 % | 0,0134 |
| 0,25 | 0,296 | 58,2 % | 64,3 % | 0,0098 |
| real | 0,377 | 64,8 % | 65,4 % | 0,0143 |

Die realen Duelle sind wenige: 128, davon 52 mit mindestens 8 Pace Unterschied.

**Lesart:**
- In der Vorquali zählt der Fahrer real mehr als im Rennen.
- Das Spiel würfelt dort ±12, also viel mehr Rauschen. Mit 0,25 ginge der Fahrer im Rauschen unter.
- **Übernommen: 0,35 + 8.**
- Training (nur Anzeige): 0,25 + 16 wie im Qualifying, damit Training und Qualifying dieselbe Reihenfolge erzählen.
- Ticker-Parität 40/40.

### 28.12.2026 (4): Fahrer-Gewicht auf das reale Teamkollegen-Duell gesetzt (Rennen und Quali 0,25, Quali-Auto-Decke)
**Nutzer:** „warum müssen wir akzeptieren, dass der Fahrer doppelt so viel zählt wie das Auto?“ Das Ziel ist die Ursache, nicht Folgegrößen.

**Änderung** (3 Stellen `index.html`, v0.9.21.138):
- Rennen `_effPace × 0,45` → `× 0,25 + 16`.
- Quali `pace × 0,60` → `× 0,25 + 28`.
- Die Konstanten halten das Niveau bei Pace 80, denn die Car-Ceiling ist absolut.
- Neue Quali-Auto-Decke: carSpeed − Kundenabschlag + 4, darüber Steigung 0,18, vor der Sonderrunde.
- **Nicht geändert:** Training (`pace × 0,45`, nur Anzeige) und Vor-Qualifikation (`pace × 0,45 + Auto × 0,3`). Die Vor-Qualifikation hat Wirkung: Sie entscheidet, wer weiterkommt. Sie ist noch offen.

**Abstimmung** (`tests/auto-bremse.js` mit Ziel-Steigung, 6 Läufe 1978–2025, Rennen 0,20–0,30 × Quali 0,24–0,30):
- Das Quali-Gewicht wirkt mit Decke kaum: Startplatz-Steigung im Mittel 0,0095–0,0108 für Quali 0,24–0,30.
- Das Rennen-Gewicht bewegt vor allem die Ziel-Steigung: 0,20 → 0,0111, 0,30 → 0,0128, real 0,0100.
- **Das Jahrzehnt-Muster bleibt in jeder Variante:** In den 1990ern liegt das Spiel zu niedrig (0,0062–0,0077 · 0,0089), in den 2000ern zu hoch (0,0120–0,0135 · 0,0092). Mit einem globalen Gewicht lässt sich das nicht beheben.

**Prüfung nach der Änderung** (Spiel · real; Basis = v0.9.21.137):

Teamkollegen-Duell, Startplatz je Pace-Punkt:

| | 1980er | 1990er | 2000er | 2010er | 2020er |
|---|---|---|---|---|---|
| neu | 0,0106 | 0,0065 | 0,0125 | 0,0093 | 0,0107 |
| real | 0,0100 | 0,0089 | 0,0092 | 0,0081 | 0,0106 |
| Basis | 0,018–0,021 in jedem Jahrzehnt | | | | |

- Ziel-Steigung 0,0101–0,0140 · 0,0090–0,0111, Basis 0,015–0,019.
- Bei ≥ 8 Pace Unterschied steht der Schnellere zu 77–87 % vorn, real 73–81 %.

Team aus der hinteren Mitte:
- Pace 85+, rel. Start 0,40–0,50 · 0,43–0,49 (Basis 0,23–0,32).
- Pace < 74: 0,55–0,62 · 0,58–0,62.
- **Podien Pace 85+ dort weiter 9–26 % · 0–7 %.** Siehe (2): Die dünne Spitze bleibt, vorn 2,17 / 2,46 Starter je Rennen · 4,74 / 3,23.

Team-Leiter, langer Lauf:
- Spearman Jahr 11+ 0,50 → 0,83, Jahr 4–10 0,41 → 0,60.
- Rang 1 1990–2025 bei 0,19–0,22 · 0,10–0,19.
- Die 1980er bleiben flach, Rang 1 0,26 · 0,14. Ursache ist die Spreizung der Autos (`ERA_TEAM_SPREAD`), sie ist noch offen.

`vakuum-batch --alle 2 5 --regen --quali` (vorher = Monolith v.137):

| | vorher | neu | real |
|---|---|---|---|
| Ø Spearman (Rauschgrenze) | 0,825 (0,847) | 0,815 (0,829) | |
| Punktefahrer Ø Betrag | 1,47 | 1,49 | |
| schwaches Drittel, Spiel − real | +0,88 | +0,72 | |
| starkes Drittel, Spiel − real | −4,29 | −4,90 | |
| Spearman Start→Ziel trocken | 0,784 | 0,749 | `chaos-real` 0,66 / 0,73 / 0,77 je Ära |
| dto. durchgehend nass | 0,758 | 0,697 | 0,683 |
| Sieg ab P10 trocken | 0,6 % | 1,4 % | 2–5 % |

Talent je Start, Punkte %:

| | vorher | neu | real |
|---|---|---|---|
| Auto mittel, Fahrer schwach | 7,8 | 13,8 | 13,7 |
| Auto schwach, Fahrer stark | 31,8 | 26,4 | 24,6 |
| Auto mittel, Fahrer stark | 45,4 | 40,9 | 39,5 |

- Rookie-Matrix (12 Läufe): Die Rookies im Team „hinten“ sind kaum verändert. Sie stehen im Spiel etwa auf Höhe ihrer Teamkollegen (2000er 0,751 gegen 0,755 Erfahrene), real deutlich dahinter (0,866 gegen 0,782). Mit dem kleineren Fahrer-Gewicht zählt der Pace-Rückstand der Rookies weniger. Das ist eine Beobachtung, der Punkt bleibt in Zeile 27 offen.
- Ticker-Parität 40/40.

**Preis:**
- Das starke Drittel verliert 0,6 Punkte.
- Der Saison-Spearman sinkt um 0,01, bleibt aber unter der Rauschgrenze.
- Beides kommt daher, dass die Rennen jetzt stärker mischen. Das ist näher an real: Start→Ziel trocken und nass, Sieg ab P10.

### 28.12.2026 (3): Team-Leiter — im langen Lauf folgt die Team-Reihenfolge den Fahrern statt den Autos
Nutzer: nur messen. Code unverändert. Werkzeuge (Scratch):
- `tests/team-leiter.js`: Konstrukteure je Saison nach Ø rel. Start, Spiel gegen F1DB. Dazu ein Spearman der Team-Reihenfolge Spiel gegen real nach Jahren seit Simstart.
- `tests/carspeed-drift.js`: Autowerte-Leiter zum Saisonstart, langer Lauf gegen frischen Start.

**Messfalle:** `team.histId` ist der **Anzeigename** („McLaren“), nicht der F1DB-Slug, wie `driver-objects.schema.json` bis heute behauptete (dort korrigiert). Für die Zuordnung braucht es `f1db-constructors` über den Namen. Ohne diese Abbildung findet sich kein einziges Team.

**Frischer Start** (je Halbjahrzehnt 1980–2020, 4 Läufe × 2 Saisons): Der Spearman Spiel gegen real liegt 1980–90 bei 0,69–0,75 und ab 1995 bei 0,88–0,96.
- In allen Jahrzehnten stehen die hintersten Teams zu weit vorn: Rang 10+ bei 0,65–0,82 · 0,77–0,88.
- Die 1980er sind eng, weil die Autowerte von Rang 1 bis 6 nur 95–89 auseinanderliegen. Das ist `ERA_TEAM_SPREAD` 1980 = 17.

**Langer Lauf** (4 Läufe ab 1978):
- Der Spearman fällt auf 0,41 (Jahr 4–10) und 0,50 (Jahr 11+).
- **Die Autowerte zum Saisonstart sind dabei dieselben wie bei einem frischen Start** (`tests/carspeed-drift.js`: Bester, Zweiter, Dritter, Median und Letzter liegen je 5 Jahre um höchstens 2 Punkte auseinander). Die Autos laufen also nicht zusammen.
- **In der eigenen Rangliste des Spiels** hat das Team auf Platz 1 im Schnitt nur ein Auto von 84–89, gegen 96 für das beste Auto. 1980er: Rang 1 86,3, Rang 7–9 84,5.
- Die Team-Reihenfolge entsteht also aus den Fahrern. Sobald der Fahrermarkt von der Geschichte abweicht, verlieren die Teams mit dem besten Auto ihre Spitze.
- Das ist die dünne Spitze aus (2): Rang 1 in der eigenen Rangliste 0,19–0,23 · 0,10–0,19, Podien 37–51 · 48–66 %.

**Mit AB1** (Auto-Bremse A/B, kleinere Fahrer-Spreizung):
- Spearman Jahr 11+ **0,50 → 0,81**, Jahr 4–10 0,41 → 0,58.
- Das Team auf Platz 1 hat ein Auto von 88–93.
- Rang 1 1990–2025 0,18–0,20 · 0,10–0,19, Rang 10+ 0,80–0,85 · 0,81–0,87.
- Die 1980er bleiben zu flach (Rang 1 0,26 · 0,14).

**Messfalle Wächter:** `vakuum-batch` simuliert jede Saison frisch. Dieses Weglaufen über viele Saisons sieht es nicht. Der Nachteil von AB1 im starken Drittel (−5,1 statt −4,2, Abschnitt A/B unten) ist damit ein Frischstart-Wert und kein Langlauf-Wert.

### 28.12.2026 (2): Podien der hinteren Mitte — im Spiel fahren halb so viele Autos aus Spitzenteams
Nutzer: nur messen. Code unverändert. Werkzeug `tests/podien-herkunft.js` (Aufbau wie `tests/auto-bremse.js`, alle Fahrer, Team-Stärke = rel. Start der Erfahrenen), 6 Läufe 1978–2025, zusätzlich mit Patch AB1 aus dem Abschnitt darunter. Zahlen Spiel · real, Rennen je Lauf gleich viele wie real (318 / 503).

**Starter je Rennen aus Teams der Gruppe „vorn“ (rel. Start ≤ 0,25):**

| | Spiel | real |
|---|---|---|
| 1980–99 | 2,40 | 4,74 |
| 2000–25 | 2,29 | 3,23 |

Im Spiel erreicht im Schnitt gut ein Team diesen Bereich, real zwei bis zweieinhalb. Die fehlenden Autos landen in „Mitte vorn“: 6,7 · 5,2 und 6,0 · 5,0.

**Podestplätze je Rennen:**

| | vorn | M-vorn | M-hint |
|---|---|---|---|
| 1980–99 | 0,94 · 1,98 | 1,50 · 0,77 | 0,46 · 0,18 |
| 2000–25 | 1,04 · 1,75 | 1,43 · 1,07 | 0,46 · 0,15 |

**M-hint nach Startplatz** (Anteil der Starts · Podium je Start):
- 2000–25: P1–3 6,0 · 1,9 % der Starts, Podium 53 · 30 %; P4–6 12,3 · 8,5 %, Podium 23 · 7 %.
- 1980–99: P1–3 4,5 · 1,0 %, P4–6 9,2 · 4,9 %.
- Ab P11 stimmt es, ebenso P7–10 als Anteil.
- Es kommen also zu viele Fahrer dieser Teams nach vorn, und von P4–6 kommen sie zu leicht aufs Podium, weil vor ihnen weniger Spitzenautos stehen.

**Ausfälle sind nicht die Ursache:**
- Die Ausfallquote der Spitzenteams ist 32,8 · 35,4 % (1980–99) und 14,2 · 11,4 % (2000–25).
- Ohne einen Ausfall vorn holt M-hint im Spiel 0,44 Podestplätze je Rennen, real 0,02 (1980–99) und 0,14 (2000–25).
- Im Spiel fallen in 1980–99 zu 47 % kein Auto aus den Spitzenteams aus, real nur zu 18 %. Das ist eine Folge der dünnen Spitze, weniger Autos fallen seltener aus.

**Rote Flagge:** 9,3 % der Rennen, 10,0 % der M-hint-Podien. Sie ist also nicht überrepräsentiert.

**AB1 ändert daran nichts:** vorn 2,52 / 2,43 Starter, M-hint 0,56 / 0,38 Podestplätze je Rennen. Die Fahrer-Spreizung ist für den Startplatz der richtige Hebel, für die Podien nicht.

**Lesart:**
- Der Überschuss sitzt in der Team-Leiter. Unterhalb des besten Teams ist die Spitze zu flach, das zweite Spitzenteam fällt zu oft ins Mittelfeld zurück.
- Das passt zum bekannten Defizit des starken Drittels (Punkteanteil −4,2 Prozentpunkte, Abschnitt darunter) und zu `ERA_TEAM_SPREAD` 1980 = 17, gegen 33–36 in den Nachbarjahrzehnten.
- Das ist eine Hypothese, nicht gemessen.

**Messfalle:** `tests/podien-herkunft.js`, `tests/auto-bremse.js` und `tests/rookie-matrix.js` rufen `simulateRace(i, false)` auf und rechnen ohne Regen. Regen mischt das Feld stärker, er würde den Überschuss also eher vergrößern als erklären. `vakuum-batch` hat dafür `--regen`.

### 28.12.2026: Auto-Bremse A/B — Quali-Decke plus halbes Pace-Gewicht trifft den Startplatz, die Podien der Mitte bleiben zu hoch
Nutzer: nur messen. Code unverändert, Varianten per `SIMCORE_PATCH`:
- **A:** Auto-Decke auch im Qualifying, wie im Rennen: carSpeed − Kundenabschlag + 4, darüber Steigung 0,18, nach dem Rauschen und vor der Sonderrunde.
- **B1:** Pace-Gewicht Rennen 0,45 → 0,25 (+16), Quali 0,60 → 0,30 (+24). Die Konstante hält das Niveau bei Pace 80.
- **B2:** Rennen 0,35 (+8), Quali 0,45 (+12).
- **AB1:** A und B1 zusammen.

`tests/auto-bremse.js` lief mit 8 Läufen 1978–2025, `vakuum-batch --alle 2 5 --quali` (jedes 2. Jahr 1950–2024, 5 Läufe je Saison) je Variante. Zahlen Spiel · real.

**Teamkollegen-Duell (Δ rel. Start je Pace-Punkt, real 0,008–0,011):**
- Basis 0,018–0,021, A 0,013–0,019, B2 0,016–0,020, B1 0,012–0,016.
- AB1 0,008–0,013, also als einzige im realen Bereich.
- Bei ≥ 8 Pace Unterschied steht der Schnellere in AB1 zu 81–91 % vorn, real 73–81 %, Basis 92–96 %.

**Team aus der hinteren Mitte, Fahrer Pace 85+ (rel. Start, real 0,43–0,49):**
- Basis 0,23–0,32, A 0,35–0,44, B1 0,35–0,41, AB1 0,44–0,51. AB1 trifft.
- Schwache Fahrer (< 74) dort in AB1 0,57–0,61 · 0,58–0,62, Basis 0,63–0,67. Das stimmt jetzt auch.
- **Die Podien je Start bleiben in jeder Variante zu hoch:** AB1 7,5–21 % · 0–7 %. Das gilt auch für Pace 74–79, schon in der Basis 6–8 % · 1–5 %. Der Überschuss hängt also nicht an der Pace-Spreizung, sondern daran, wie oft Teams der hinteren Mitte überhaupt aufs Podium kommen. Ursache nicht gemessen.
- **Nebenwirkung A:** Starke Fahrer in den ganz hinteren Teams rutschen zu weit nach hinten, 0,69–0,79 · 0,61–0,67 bei Pace 80+. Kleine n (5–60 Starts je Lauf).

**Wächter vom 26.09. (vakuum-batch, jedes 2. Jahr × 5 Läufe; Unterschiede von 0,01 im Spearman liegen nahe am Rauschen):**

| | Basis | A | B1 | AB1 |
|---|---|---|---|---|
| Ø Spearman (Rauschgrenze) | 0,826 (0,850) | 0,829 (0,845) | 0,814 (0,815) | 0,816 (0,828) |
| Punktefahrer Ø Betrag | 1,51 | 1,51 | 1,87 | 1,75 |
| Punkteanteil schwaches Drittel, Spiel − real | +0,87 | +0,62 | +1,56 | +0,96 |
| dasselbe, starkes Drittel | −4,18 | −3,52 | −6,49 | −5,12 |
| Spearman Start→Ziel trocken | 0,778 | 0,782 | 0,741 | 0,760 |

**Talent je Start, Punkte %** (Spiel AB1 · Basis · real aus `talent-real.js`):
- Auto mittel, Fahrer schwach: 13,7 · 8,6 · 13,7
- Auto schwach, Fahrer stark: 27,8 · 33,2 · 24,6
- Auto mittel, Fahrer stark: 41,5 · 44,7 · 39,5

AB1 bringt alle drei Zellen näher an real.

**Lesart:**
- Die Hypothese aus (8) bestätigt sich in der Richtung: Die Spreizung zu verkleinern gibt den schwachen Fahrern Punkte zurück und kostet dem schwachen Drittel nichts.
- Der Preis liegt beim starken Drittel (−4,2 → −5,1) und beim Spearman, der um 0,01 sinkt. Beides ist klein, aber ein Lauf je Variante trennt es nicht sicher vom Rauschen.
- Vor einer Übernahme: Wiederholung mit anderem Zufall und mit `--regen`, dazu Ticker-Parität.
- Der Podiums-Überschuss der hinteren Mitte ist ein eigener Befund und mit der Auto-Bremse nicht zu lösen.

### 27.12.2026 (8): Auto-Bremse gemessen — der Fahrer zählt im Spiel doppelt so viel wie real, das Qualifying hat keine Auto-Decke
Nutzer: erst nur messen. Code unverändert (Stand v0.9.21.137). Werkzeug `tests/auto-bremse.js` (rel. Start, rel. Zielplatz unter den Ankommenden, Podien je Start nach Dekade × Team-Stärke × Pace; Teamkollegen-Duell), 8 Läufe 1978–2025, nur Erfahrene, Pace real = PR0, Spiel = aktuelle Pace. Zahlen Spiel · real.
- **Teamkollegen-Duell** (gleiches Rennen, gleiches Team, beide erfahren): Startplatz-Vorsprung je Pace-Punkt **0,018–0,021 · 0,008–0,011** in jeder Dekade 1980–2020. Bei ≥ 8 Punkten Pace-Unterschied steht der Schnellere vorn 92–96 · 73–81 %, bei 4–7 Punkten 71–81 · 52–66 %. Im gleichen Auto entscheidet die Pace im Spiel etwa doppelt so stark.
  - ⚠ Messfalle Messfehler: PR0 ist eine Schätzung, das dämpft die reale Steigung etwas. PR0 stammt aber zur Hälfte aus Quali-Teamduellen (`calculate-elo.js`, K 32), hängt also eher zu eng am Duell als zu lose — der Faktor 2 ist nicht durch Messfehler erklärbar.
- **Wo es wirkt — Team „Mitte hinten", starke Fahrer:** Pace 85+ rel. Start 0,23–0,33 · 0,43–0,49, Podien je Start 19–39 · 0–7 %; Pace 80–84 0,36–0,44 · 0,48–0,56, 9–17 · 2–11 %. **Spiegelbild:** schwache Fahrer (< 74) im selben Teamband zu weit hinten (0,65–0,67 · 0,58–0,62). Im Team „hinten" stimmen schwache Fahrer (0,76–0,80 · 0,76–0,81).
- **Rennen und Qualifying:** rel. Zielplatz folgt dem Startplatz (M-hint 85+ 0,29–0,42 · 0,45–0,55). Die Formeln: Rennen `pace × 0,45 + carSpeed × 0,20` mit Auto-Decke (`_CEIL_HEADROOM` 4, darüber Steigung 0,18), **Qualifying `pace × 0,60 + carSpeed × 0,25` ohne Auto-Decke**. Die Decke greift nur bei schwachen Autos (carSpeed + 4 unter der Fahrerleistung); im Mittelfeld-Auto wirkt die volle Fahrer-Spreizung, und den Startplatz aus dem Qualifying bremst gar nichts.
- **Bezug 26.09.2026** (Auto-Gewicht 0,20 statt 0,30, weil 0,30 dem schwachen Drittel Punkte nahm): dort wurde das Gewicht für alle verschoben. Die Lücke hier ist die Spreizung **zwischen Fahrern im selben Auto**. Eine kleinere Fahrer-Spreizung gäbe schwächeren Fahrern (meist in schwachen Teams) eher Punkte zurück — Richtung entgegengesetzt zum damaligen Konflikt. Nicht gemessen; Hypothese.

### 27.12.2026 (7): Startwert-Fehler der Elo in den 1980ern/90ern, Auto bremst starke Fahrer zu wenig, Osella erbte Prosts McLaren beim Laden
Folge aus (6). Zahlen Spiel · real.
- **Elo-Startwert:** Neulinge starten bei 1500 (`calculate-elo.js`). Median der Stammfahrer je Dekade 1569 / 1585 / 1565 / **1468 / 1433** / 1518 / 1569 / 1569 — in den 1980ern/90ern starten Neulinge über dem Schnitt, Debütsaison im Mittel nur −35 / −29 Elo unter dem Median (sonst −62 bis −170). Viele Ausfälle = wenige Duelle, der Startwert bleibt stehen.
- **Gleiche Pace, anderer Startplatz** (alle Spiel-Saisons echter Rookies, `rk-dek`-Variante 1978–99, 8 Läufe): erfahrene Werksfahrer Pace 70–79 1980er 0,574 · 0,581, Rookies mit derselben Pace 0,607 · 0,765. Auch Rookies mit langer Karriere: 1980er 0,627 · 0,774.
- **Korrektur in `normalize-elo.js`** (`STARTKORR`, `STARTKORR_N0`, nach den Perzentilen angewandt, damit die übrigen Einträge gleich bleiben): Debütsaison relElo − Faktor × max(0, 1500 − Median) × N0 / (N0 + Starts). Echte Rookies alle Saisons 1980er / 1990er, Spiel · real:
  - ohne: 0,648 · 0,792 / 0,644 · 0,786
  - Faktor 1 ohne Abnahme: 0,685 · 0,793 / 0,681 · 0,743; Faktor 2: 0,703 · 0,811 / 0,728 · 0,766; Faktor 3: 0,731 · 0,760 / **0,778 · 0,725** (volle Saisons 0,832 · 0,736, zu weit hinten)
  - **Negativ, Faktor 1,5 ohne Abnahme + Abzug 9 / 18 (kc2):** 0,721 · 0,783 / 0,741 · 0,764, aber Ausnahme-Rookies verlieren zu viel: Frentzen 1994 86 → 72, Barrichello 1993 82 → 70, Villeneuve 1996 85 → 77, nur 6 von 161 Debütsaisons 1980–2005 über dem Jahres-Median (vorher 25). Die volle Verschiebung bestraft Fahrer, deren Elo sich durch viele Duelle schon vom Startwert gelöst hat (Nutzer 27.12.2026: keine feste Mauer).
  - **kd2 = Faktor 3, N0 = 6 + Neulings-Abzug 1980er/90er 9 / 18:** 0,726 · 0,782 / 0,721 · 0,783, volle Debütsaisons 0,684 · 0,713 / 0,702 · 0,714; Senna 86 → 82, Villeneuve 85 → 81, Montoya 84 → 82, Frentzen 86 → 78; 9 von 161 über dem Median. kd1 (2 / 8) und kd3 (3 / 4) ähnlich, etwas schwächer. 184 Einträge [0] (Ø −4,4), 50 Einträge [1]. **Übernommen** (Standard in `normalize-elo.js`); Gegenprobe mit den Spieldaten (`rookie-matrix.js 12 1950 76`): echtes Debütjahr 1980er 0,718, 1990er 0,740 (Rookie-Saisons mit Podium 10 / 8 %), Rookies hinten 1980er 0,708 · 0,803, 1990er 0,718 · 0,845; Ticker-Parität 40/40.
  - Kurze Einsätze (≤ 5 Starts in der Saison) bleiben zu schnell, **auch bei Erfahrenen** (0,61 · 0,71–0,74) — kein Rookie-Merkmal; Beobachtung.
- **Matrix mit kd2** (12 Läufe): Rookies im echten Debütjahr 1980er 0,635 → 0,703, 1990er 0,634 → 0,716; Rookies im Team „hinten" aber kaum bewegt (0,689 → 0,693 · 0,803; 0,683 → 0,706 · 0,845). Spiel-Rookies „später als real" (≈ 2 von 5,4 je Saison) unverändert 0,62–0,64 und 18–33 % Saisons mit Podium.
- **Auto bremst starke Fahrer zu wenig** (ab 1980, Team-Gruppe nach den Erfahrenen, Pace real = PR0, Spiel = aktuelle Pace; 8 Läufe 1978–2025 mit kd2), rel. Startplatz und Podien je Start:
  - Mitte hinten, erfahren, Pace 85+: 0,271 · 0,458, **27,2 · 4,7 %**; Pace 80–84: 0,397 · 0,509, 13,9 · 6,7 %; Pace 74–79: 0,496 · 0,538, 7,4 · 2,0 %
  - hinten, erfahren, Pace 80–84: 0,486 · 0,644, 4,5 · 1,2 %; Rookie Pace 80–84: 0,382 · 0,565, 16,7 · 0 %
  - hinten, Pace < 74: 0,776 · 0,796, 0,6 · 0,2 % — **schwache Fahrer im schwachen Auto stimmen, starke Fahrer im schwachen Auto fahren dem Auto davon.** Bezug: Auto-Gewicht ab 2000 0,20 statt 0,30 (26.09.2026, Konflikt mit dem Punkteanteil der schwachen Teams) — hier sitzt die Lücke bei den starken Fahrern, nicht im Mittel.
- **Fehler: Osella erbte Prosts McLaren beim Laden** (Nutzer 27.12.2026: Prost bei Osella, plötzlich hohe Pace für beide Fahrer). Die Migration v0.9.9.57 in `sanitizeGameState` lief bei jedem Laden und setzte `team.carSpeed = PACE_RATINGS[Fahrer][Jahr][3]` des ersten echten Fahrers, ohne zu prüfen, ob er historisch dort fuhr. Nachgestellt: Osella 1985 carSpeed 80 → **96** nach dem Neuladen. Gleicher Fehler wie in `_eloDisplayCS` (v0.9.18.3), dieser zweite Weg war offen. Behoben: greift nur noch für Teams ohne gespeicherten carSpeed (Alt-Saves). Ein Prämien- oder Entwicklungs-Effekt durch Erfolge ist keine Spielmechanik. Die Sim-Messungen laden nie neu und waren nicht betroffen (geprüft 1952/65/78/85/91/99/2008/16: Teamwerte nach dem Start mit altem und neuem Code gleich). **Im Spiel wirkte der Fehler bei jedem Neuladen auf fast das ganze Feld**, nicht nur bei Fahrerwechseln: nach einer Saison und Neuladen änderte der alte Code 8–14 Teams, weil er den Rang-Remap des Saisonstarts durch den rohen `pr[3]` ersetzte (Williams 2016 → 96, Jaguar 1999 → 96, Ferrari 1999 → 61); neuer Code 0 Teams. ⚠ Beobachtungen aus eigenen Spielständen nach einem Neuladen (z. B. Spielstand 1980, 23.12.2026) können davon verzerrt sein; die Sim-Messungen bestätigten den Rookie-Befund unabhängig davon.

### 27.12.2026 (6): Rookie-Matrix 1950–2025 — ab 1980 starten Rookies hinten zu weit vorn, zu wenige Rookies bis 2019
Frage (Nutzer): Stimmen die Rookies in allen Epochen und bei allen Team-Stärken? Neues Werkzeug `tests/rookie-matrix.js 12 1950 76` (Stand v0.9.21.136), Code unverändert. Zahlen Spiel · real.
- **Messfalle Team-Rang:** 1950er hat das Spiel 107 Team-Saisons, real 299 Meldebewerber — Privatiers laufen im Spiel oft unter dem Konstrukteurs-Team. Absolute Ränge und „Rookies je Team-Saison" taugen vor 1970 nicht; Gruppen deshalb nach Team-Stärke (rel. Startplatz der Erfahrenen) und Rookie-Anteil an den Starts.
- **Erfahrene stimmen in allen Zellen** (rel. Startplatz hinten 0,73–0,76 · 0,73–0,79, Podien je Start ±1 Punkt außer Mitte 1950er/60er 16 · 8 %) — die Lücken unten sind rookie-spezifisch, nicht die Autos.
- **Rookies je Saison:** 1950er 18,1 · 20,7, 1960er 11,2 · 12,8, **1970er 9,2 · 11,8, 1980er 5,4 · 7,1**, 1990er 5,6 · 5,9, 2000er 4,1 · 4,9, 2010er 3,6 · 4,1, **2020er 3,3 · 2,8**. Bis 2019 10–25 % zu wenige, danach zu viele.
- **Rookies im Team „hinten", rel. Startplatz:** 1950er–70er 0,77 · 0,78 / 0,79 · 0,80 / 0,76 · 0,73 (passt); **1980er 0,69 · 0,80, 1990er 0,68 · 0,85, 2000er 0,70 · 0,87, 2010er 0,72 · 0,84**, 2020er 0,75 · 0,79. Rookie-Saisons mit Podium dort 14 / 9 / 15 / 9 / 11 % gegen 0–2,5 %. Im Spiel starten Rookies hinten vor ihren erfahrenen Kollegen, real deutlich dahinter. Ebenso Team „Mitte hinten" 1980er–2010er Rookie-Saisons mit Podium 14–20 · 0–12,5 %.
- **Zwei Ursachen, nach Paarvergleich** (`rookie-paarvergleich.js 8 1978 48`, echter Rookie im echten Debütjahr beim realen Konstrukteur): 1980er 0,705 · 0,883, 1990er 0,697 · 0,823 (je Lauf nur 1,4–1,8 Fahrer) → **1980er/90er zu schnelle Pace-Daten der Neulinge** wie zuvor 1960er/70er; 2000er 0,776 · 0,782, 2010er 0,714 · 0,747, 2020er 0,812 · 0,799 → dort stimmt der Fahrer, **die Lücke ab 2000 kommt aus der Auswahl**: rund die Hälfte der Spiel-Rookies debütiert später als real (rel. 0,63–0,66, 20–26 % Saisons mit Podium) — gestandene Fahrer kommen über ein hinteres Team ins Feld, real saßen dort Neulinge ohne Podiumschance. Echte Debütjahr-Rookies im Spiel 2000er/2020er ebenfalls 21 / 17 % mit Podium (real über alle Teams ≈ 12 %).
- **Top-Teams („vorn"):** Rookie-Anteil an den Starts passt grob (2000er 6,2 · 6,6, 2020er 6,9 · 6,1), aber Spiel-Rookies dort langsam (0,62–0,67 gegen real 0,18–0,42: real Villeneuve, Hamilton). Real je Dekade 0–10 Fälle; Beobachtung.
- **Herkunft** (Spiel, Rookies je Saison): echtes Debütjahr 1950er 13,3 → 1980er 1,0 → 2020er 1,0; später als real 2,1 / 1,9 / 0,9; früher als real 1,8 / 2,2 / 0,5; generiert erst 2020er 1,1.

### 27.12.2026 (5): Neulings-Abzug je Jahrzehnt — Rookies der 1960er/70er standen zu weit vorn (Pace-Daten)
Offen aus 26.12.2026 (Neulings-Prior): Rookies 1970er auch im Werkswagen 0,05–0,08 zu weit vorn. Code des Spiels unverändert, nur `data/f1db.js` PACE_RATINGS [0]/[1].
- **Vorher** (`rookie-paarvergleich.js 12 1950 30`, rel. Startplatz Spiel · real): 1970er Rookie Werk 0,613 · 0,708, Kunde 0,767 · 0,862; 1960er 0,659 · 0,706 / 0,754 · 0,821; Erfahrene in allen Gruppen im Rahmen. 1970er Rookie-Saisons mit Podium Werk 13,0 · 6,8 %.
- **Wo es sitzt** (Rookies, jeder Konstrukteur, nach Karriere-Starts): 1970er Werk ≤ 5 Starts 0,713 · 0,877, 6–20 0,694 · 0,825, > 20 0,664 · 0,692; Kunde ≤ 5 0,838 · 0,926; 1960er Kunde ≤ 5 0,786 · 0,871. Spiel-Pace gleich dem Datenwert (Δ ≈ 0), **die Lücke liegt in den Pace-Daten**. Beispiele 1974: Robarts (Brabham) 0,46 · 0,90, Belso (Williams) 0,50 · 0,90.
- **Ursache:** Werk 3 / Kunde 10 war über 1950–79 gemeinsam abgestimmt. Die Einmal-Fahrer der 50er lagen real weiter vorn (Rookie Kunde 1950er 0,73 · 0,73) und glichen die späteren Jahrzehnte aus.
- **Varianten** (`NEULING_DEKADE`, über `SIMCORE_PACE`, 12 Läufe; Einträge geändert, Ø Δ [0]):
  - 70er 6 / 14 (142, −2,2): 1970er Werk 0,662 · 0,703, Kunde 0,794 · 0,857 — Kunde noch 0,06 vorn.
  - 70er 9 / 18 (149, −4,1): 0,696 · 0,723 / 0,838 · 0,849.
  - **60er 6 / 14 + 70er 9 / 18** (365, −2,8): 1970er 0,687 · 0,733 / 0,841 · 0,843, 1960er 0,679 · 0,699 / 0,795 · 0,816. Erfahrene unverändert. Übernommen.
- **Podien** (`rookie-podien.js 10 1950 30`, vorher → nachher · real): Rookie-Saisons mit Podium 1950er 10,7 → 10,7 · 9,2, 1960er 6,8 → 7,7 · 7,0 (Rauschen), 1970er 9,5 → 6,9 · 5,9 %; Podien je Rookie-Start 1970er 3,6 → 2,4 · 2,7 %. Rookie-Saisons je Lauf 1970er 98,7 → 93,6 (real 118, unabhängig vom Abzug).
- **Gegenprobe mit den übernommenen Daten** (12 Läufe): 1970er Rookie Werk 0,663 · 0,720, Kunde 0,814 · 0,850; 1960er 0,681 · 0,707 / 0,795 · 0,822; Erfahrene ±0,03. Ticker-Parität 40/40.
- **Rest:** 1970er Rookies noch 0,04–0,06 vorn, ≈ 2 Standardfehler bei 10–14 Fahrern je Lauf. Stärkerer Abzug schiebt Werks-Neulinge mit 6–20 Starts zu weit nach hinten (siehe 26.12.2026). Beobachtung.

### 27.12.2026 (4): Rest-Lücke Rookies hinten — kein Hebel bei Abstieg oder Ersatz-Wahl (Negativergebnisse)
Offen aus (3): Rookies je Team-Saison Rang 8+ 0,59 gegen real 0,69 (1998–2025, 12 Läufe). Code unverändert.
- **Unsicherheit der Referenz:** real sind es 87 Team-Saisons, ≈ 60 Rookies → ±0,09. Die Lücke liegt bei ≈ 1 Standardfehler. Spiel ±0,02.
- **Wo die Lücke sitzt:** Rookies zum Saisonstart 0,42 · real 0,45, mitten in der Saison 0,17 · 0,24; Neuzugänge mitten in der Saison 0,35 · 0,41; Fahrer je Team-Saison 2,32 · 2,44.
- **Negativ, Abstiegsregel auch für Rang 1–3** (`_abstiegRaus` ohne `von < 3`, P 1): Neuzugänge hinten aus Rang 1–3 0,12 → 0,05 (real 0,07), Rookies hinten 0,59 → 0,59, Rang 4–5 0,26 → 0,31. Die frei gewordenen Plätze nehmen Rückkehrer (0,21 → 0,22) und Fahrer, die schon hinten fuhren.
- **Negativ, Rookie-Chance beim Ersatz hinten 0,75 → 0,95** (`_seatRookieChance`): Rookie-Anteil der Ersatzfahrer hinten 59 → 81 % (`tests/ersatz-rookie.js 8`), Rookies hinten 0,59 → 0,56, mitten in der Saison 0,17 → 0,18. **Ein Debüt mitten in der Saison verschiebt nur den Zeitpunkt:** derselbe Fahrer wäre zum nächsten Saisonstart Rookie gewesen. Die Zahl der Rookies hängt daran, wie viele Fahrer durch die Cockpits gehen, nicht an der Wahl des Ersatzes.
- **Messfalle über 1990–2025** (`wechsel-rang2.js 5 1988 38`, zweimal): 0,53 / 0,55 gegen 0,68, aber das Spiel hat 146 Team-Saisons auf Rang 8+ gegen real 122 (1990–97 mehr hintere Teams). Rookies je Saison hinten absolut 2,2 gegen 2,3.
- **Durchsatz:** Stammfahrer ab Runde 1 verlassen hinten so oft wie real (41,3 gegen 39,8 %). Real setzen die hinteren Teams mehr kurzzeitige Fahrer ein (2,44 gegen 2,32 je Team-Saison).
- **Kurzeinsätze gemessen** (`tests/kurzeinsatz.js 6 1998 28 4`, zweimal; Kurzeinsatz = höchstens 4 Rennen beim Team), Rang 8+ je Team-Saison real · Spiel: Fahrer 2,44 · 2,37–2,39; Kurzeinsätze 0,29 · 0,22–0,26, davon Rookies 0,16 · 0,10–0,11; später dazu und mehr als 4 Rennen 0,24 · 0,26–0,29. **Ein Ersatz bleibt im Spiel eher bis Saisonende, real probieren hintere Teams einen Neuling für wenige Rennen.** Das erklärt gut die Hälfte der Rest-Lücke.
  - Real sind das nur **14 Rookies in 26 Jahren** (Spiel ≈ 9, Poisson ±3,7): Saisonend-Tests in den letzten Rennen (Yoong und Enge 2001, Davidson 2002, Nakajima 2007, Stevens 2014) und Vertretungen bei Verletzung oder Krankheit (Vandoorne 2016, Giovinazzi 2017, Fittipaldi und Aitken 2020, de Vries 2022, Bearman 2024), dazu Einmal-Einsätze (Winkelhock 2007, Lotterer 2014).
  - Rang 4–5: Team-Saisons mit 3 Fahrern 0,25 · 0,14, Kurzeinsätze 0,24 · 0,14 — dort fehlen Kurzeinsätze ebenfalls, nicht nur bei den Rookies.
- **Schluss:** jeder Teil der Rest-Lücke liegt bei ≈ 1 Standardfehler der realen Zahl. Kein Eingriff; der Saisonend-Test für Nachwuchs wäre eine mögliche eigene Mechanik, gemessen aber klein (≈ 5 Rookies in 26 Jahren).

### 27.12.2026 (3): Absteiger aus der Mitte besetzten die Rookie-Plätze hinten (Abstieg nach ganz hinten ab 1990 gebremst)
Offen aus 27.12.2026 (2): Rookies je Team-Saison Rang 8+ 0,46 gegen real 0,69; Neuzugänge hinten aus Rang 4–5 / 6–7 0,19 / 0,21 gegen 0,09 / 0,13; Rang 6–7 behält im Winter zu viele Stammfahrer.
- **Ursache:** Ein Mittelfeldfahrer mit „average“ (Seitenwechsel 0,50) oder „poor“ (Abstieg 70 %) bekommt in Phase 2 von `processTeamChanges` den ersten freien Platz hinten (`findTeamWithSpace`, das Team wählt nicht). Die Rookies kommen erst in Phase 3, dann sind die Plätze weg. Real verlässt so ein Fahrer öfter die F1.
- **Gegenversuch** (`SIMCORE_PATCH`, Fahrer aus Rang 4–7, dessen Ziel Rang 8+ wäre, wird mit P Free Agent; P getrennt nach Rang 4–5 / 6–7). Rookies Rang 8+ · Rang 6–7 „fährt nächste Saison nicht“ (`tests/stammfahrer-weg.js`) · Rang 4–5 dasselbe · Rookies Rang 4–5 · Rookies Rang 6–7; real 0,69 · 21,6 % · 9,6 % · 0,25 · 0,48:
  - 12 Läufe 1998–2025: ohne 0,50 · 14,1 · 9,5 · 0,37 · 0,47; P 0/1 0,55 · 17,4 · 11,9 · 0,34 · 0,40; **P 0,3/1 0,58 · 19,8 · 11,3 · 0,31 · 0,43**.
  - 6 Läufe, P 1/1: 0,65 · 21,7 · 16,5 · 0,25 · 0,43 — Rang 4–5 verliert zu viele. **Messfalle:** mit 6 Läufen schwankte Rang 4–5 bei P 0 zwischen 11,2 und 14,0 % und P 0/1 sah nach 0,63 Rookies aus; erst 12 Läufe tragen.
  - **Negativ 1960–84** (6 Läufe, P 0/1): Rookies Rang 8+ 0,57 → 0,57 (real 1,10), Rang 6–7 21,7 → 27,0 % (real 23,0). Der Rookie-Mangel der frühen Jahre hat eine andere Ursache.
- **Eingebaut:** `ABSTIEG_RAUS = [0.3, 1]` ab `ABWANDERUNG_HINTEN_AB` (1990), beim direkten Wechsel und in der Warteschlange (`_abstiegRaus`, Eintrag 🚪 „Nicht verlängert (kein Cockpit)“). Nachmessung 12 Läufe: 0,59 · 20,0 · 13,1 · 0,26 · 0,42. Der neue Weg trägt auf Rang 4–5 nur 1,4–1,7 Punkte bei (Eintrag „released [ohne]“), der Rest des Anstiegs liegt bei Entlassungen mit Sitz und ist Streuung. 1960–84 unverändert (Grenze). Ticker-Parität 40/40.
- **Rest:** hinten fehlen ≈ 0,1 Rookies je Team-Saison; die frei gewordenen Plätze gehen auch an Fahrer, die schon hinten fuhren (0,18 → 0,25), und an Rückkehrer. Rookies Rang 6–7 0,42 gegen 0,48.

### 27.12.2026 (2): Rang 8+ nach Vorjahresrang war Messversatz — die Mitte entließ zu oft mitten in der Saison (Abstufung eingebaut)
Offen aus 27.12.2026: Rang 8+ nach Vorjahresrang „fährt nicht mehr“ 0,79 gegen real 0,99, Rookies 0,48 gegen 0,69 je Team-Saison.
- **Messfalle in `tests/wechsel-nach-rang.js`:** Abgänge werden nach dem Rang des Teams von **zwei** Saisons vorher eingeordnet, Zugänge nach dem Vorjahresrang. Nach v0.9.21.133 mit 6 Läufen: Abgänge gesamt Rang 8+ 1,43 · real 1,37 (stimmt), „fährt nicht mehr“ 0,86 · 0,99, „zu schlechterem Team“ 0,22 · 0,07.
- **Nach dem Rang, den der Markt sieht** (gerade beendete Saison, `tests/stammfahrer-weg.js 6 1998 28`), Stammfahrer ab Runde 1, die nächste Saison nicht fahren, Rang 1–3 / 4–5 / 6–7 / 8+: real 5,1 / 9,6 / 21,6 / 39,8 %, Spiel 8,0 / 13,3 / 14,5 / 42,1 %. **Hinten stimmt es seit .133; vorn und auf 4–5 gehen zu viele, auf 6–7 zu wenige.**
- **Die stillen Sitzverluste** (kein Wintereintrag, ohne Sitz; Rang 1–7 ≈ 19 je Lauf) hatten zu 17 den Sitz schon **vor** dem Winter verloren. Sitzverlust mitten in der Saison (`tests/entlassung-saison.js 6 1998 28`, Stammfahrer ab Runde 1, in den letzten 3 Rennen nicht im selben Team): real 3,1 / 4,6 / 9,4 / 15,1 %, Spiel 5,3 / 8,1 / 14,6 / 14,3 %; davon `processMidSeasonDismissals` 4,8 / 5,3 / 7,5 / 8,7 je Lauf. Die Entlassung würfelte für jedes Team gleich.
- **Eingebaut:** Chance von Pfad A und B nach laufendem Team-Rang (`_teamRangLetzteSaison`) × 0,4 (Rang 1–5) / 0,5 (6–7) / 1 (8+). Danach 2,6 / 7,6 / 10,2 / 14,8 %; nächste Saison 6,8 / 12,3 / 14,0 / 41,8 %. Gegenprobe 1960–84 (6 Läufe): Rang 1–3 22,3 → 16,1 % (real 15,2), 4–5 25,6 → 21,5 (20,6), 6–7 26,1 → 23,6 (20,9), 8+ 35,3 → 31,4 (31,7). Ticker-Parität 40/40.
- **Negativergebnisse für die Rookie-Lücke:** mit Abstufung Rang 8+ Rookies 0,50 → 0,46, Rang 4–5 0,35 → 0,35 (real 0,69 / 0,25) — die Entlassenen kamen im Winter größtenteils wieder unter. Mildere Abstufung 0,5 / 0,6 / 0,6: dazwischen. Seitenwechsel Mittelfeld 0,50 → 0,30: Rookies Rang 8+ 0,59, aber Rang 6–7 0,48 → 0,35 (Rookies verschieben sich nur). Abstieg bei schlechter Leistung im Mittelfeld 70 → 40 %: ohne Wirkung (Rang 8+ 0,46).
- **Rest offen:** Rang 4–5 verliert mitten in der Saison noch 7,6 gegen 4,6 % (andere Gründe als Entlassung); Rang 6–7 behält im Winter zu viele Stammfahrer (14 gegen 21,6 %), hinten besetzen Absteiger aus Rang 4–7 die Plätze der Rookies (0,46 gegen 0,22 je Team-Saison).
- **Rookies im Kundenwagen** nachgemessen (`rookie-paarvergleich.js 6 1950 30`, rel. Startplatz Spiel · real): 1950er 0,738 · 0,726, 1960er 0,784 · 0,823, 1970er 0,762 · 0,840 (9 je Lauf). In den 1970ern auch Rookies im Werkswagen 0,664 · 0,714: dort ein Rookie-, kein Kundenwagen-Rest. Beobachtung.

### 27.12.2026: Hinten fehlte der Weg aus der F1 hinaus — Abwanderung in andere Serien ab 1990 auch in echten Jahren (eingebaut)
Offen aus 26.12.2026 (4): Hinterbänkler hören zu selten auf (Rang 8+ 0,74 gegen real 0,99 je Team-Saison), deshalb zu wenige
Rookies hinten. **Ursache:** Seit v0.9.21.128 gibt es kein historisches Karriereende mehr. Damals nur für 1975–85 geprüft
(Abgangsquote stimmte ohne Skript). In der Moderne trug es aber den Großteil der Abgänge hinten (10.10.2026 (8): Markt allein
ab 2018 4 / 10 / 18 % „weg“, real 3 / 23 / 36). Die Abwanderung (11.10.2026 (3)) galt nur ab dem Datenende.
**Stand** (`markt-abgang.js 1998 27 6 --ab=2000`, Stammfahrer, Drittel nach Startplatz; real `markt-real.js` 2000–2025, n-gewichtet):
- bleibt / rauf / gleich / runter / weg: Mitte 59,0 / 7,0 / 10,0 / 10,3 / 13,7 (real 59,4 / 8,3 / 10,4 / 4,9 / 17,5),
  schwach 48,4 / 11,0 / 10,7 / 0 / 29,9 (real 44 / 8,2 / 8,5 / 0 / 40); schwach bis 27 J. „weg“ 25 % (real ab 1990 36 %)
- Mittelfeld und hinteres Feld tauschen Fahrer, statt dass einer die F1 verlässt. Weg der Verschwundenen hinten (scratch
  `abweg.js`): 67 von 116 „Nicht verlängert“ gehen, 49 finden wieder einen Sitz (9 davon beim eigenen Team).
- ⚠ **Messfalle Umbenennung:** `markt-abgang.js` vergleicht Teamnamen, `markt-real.js` nimmt Umbenennungen als dasselbe Team.
  Über die Team-ID verglichen (bleibt bei `applyTeamSuccessions`) ändert sich wenig (hinten rauf 12,8 → 14,3, Rauschen).
**Negativergebnisse (Testpatch, 6 Läufe):**
- `lateralChance` Mittelfeld/hinten 0,50 → 0,20: Mitte runter 10,3 → 6,6, bleibt 66 (real 59), schwach „weg“ nur 33,1.
- Abstieg bei „poor“ im Mittelfeld 70 → 30 %: schwach „weg“ 32,2, Mitte 15,1.
- Abwanderung und Sonderdebüts ab 2000 für alle Nicht-Topteams: schwach 38,7, aber stark „weg“ 9,4 (real 4,3);
  nur Abwanderung: schwach 41,1, Mitte 24,3 (real 17,5), Mitte bleibt 52,4.
- Abwanderung hinten ohne Ära-Grenze: 1960 schwach 24,2 → 27,7 %, 1975 26,3 → 29,3 % (real 60er 14, 70er 21 — schon vorher zu hoch).
**Eingebaut:** Abwanderung bei Hinterbänklern auch in echten Jahren ab `ABWANDERUNG_HINTEN_AB` = 1990 (Sprung real 80er 25 % →
90er 42 % „weg“ hinten, gleiche Grenze wie `ERA_ERFAHRUNG_VORRANG`). Zielserie nach Ära (`ABWANDERUNG_SERIEN`): Sportwagen-WM bis
1992, Le Mans 1993–2011, WEC ab 2012, CART bis 2003, Champ Car 2004–07, IndyCar ab 2008, DTM 1984–96 und ab 2000, japanische F3000
1987–95, Formel Nippon 1996–2012, Super Formula ab 2013, Formel E ab 2014; gleich verteilt. Vorher hieß jedes Ziel WEC/IndyCar/Formel E.
**Ergebnis** (vorher → nachher, real):
- 2000–2025 „weg“ stark / mittel / schwach 7,6 / 13,7 / 29,9 → 7,1 / 13,1 / **39,1** % (4,3 / 17,5 / 40); schwach bis 27 J. 25 → **35** % (36);
  Wechselquote 27,6 → 27,7 % (real ~23,5, unverändert zu hoch)
- 1960 / 1975 schwach 24,2 / 26,3 → 24,5 / 24,7 % (Rauschen, Grenze greift); 1985+12 schwach 24,1 → 34,0 % (Mischung 80er 25 / 90er 42)
- `rookie-topteam.js 4`: Rookies je Lauf 88,3 → 98,0 (real 107); Anteil Rang 4–5 19,3 → 16,1 % (11,2), 8+ 48,2 → 51,8 % (46,7)
- `tests/wechsel-nach-rang.js 4 1998 28` (je Team-Saison, Rang der Vorjahres-WM): 8+ „fährt nicht mehr“ 0,74 → **0,79** (0,99),
  Rookies 0,44 → 0,48 (0,69); 4–5 Rookies 0,38 (0,25). ⚠ **Hier wirkt es kaum:** Der Rang dort ist der der Vorjahres-WM,
  die Abwanderung entscheidet nach dem laufenden Rang. Und die Abwanderung ersetzt zum Teil Abgänge, die ohnehin kamen:
  22,4 % der Stammfahrer hinten wandern je Saison ab, „weg“ steigt nur um 9 Punkte (Messfalle wie 11.10.2026 (3)).
- Ticker-Parität 40/40.
**Abfluss** (`tests/abwanderung.js 1988 40 3`, je Lauf): 1990er 12,7 · 2000er 18,0 · 2010er 17,7 · 2020–25 11,3 je Jahrzehnt,
fast nur Rang 8+ der Konstrukteurs-WM; Ziele gleich verteilt nach Ära (2000er: Formel Nippon 5,3, Le Mans 3,3, Champ Car 3,0 …).
Median-Alter 26, bis 27 J. 62 %. Ein gutes Drittel sind echte Fahrer, die real im Folgejahr noch F1 fuhren (2000er 7,0 von 18,0):
Ohne Drehbuch weicht das ab, das ist gewollt. Rückkehr in die F1 30 % (59 von 195), nach 1 / 2 / 3 / ≥ 4 Jahren 15 / 8 / 5 / 24;
real kehrten 1990–2019 27 % der gewöhnlichen Stammfahrer zurück, 55 % davon nach einem Jahr. ▶ Im Spiel kommen auffällig viele
erst nach ≥ 4 Jahren zurück — Beobachtung, nicht geprüft.

### 26.12.2026 (4): Rookie-Überschuss auf Rang 4–5 hat keinen eigenen Weg — der Markt verteilt Rookies nach freien Sitzen, nicht nach Team-Stärke
Frage: Über welchen Weg kommen moderne Rookies auf Team-Rang 4–5 (Spiel 20 %, real 11 %, BEFUNDE 26.12.2026 (3))? Spiel 10 + 6
Läufe ab 1998, gewertet 2000–2025, Rookie = erster Start seit Simstart, Weg nach F1DB-Erststart (Scratch-Skript, nicht im Repo).
- **Wege je Lauf:** verspätet (real früher debütiert) 37, pünktlich (Debütjahr = real) 24, verfrüht (real später oder nie) 22,
  generiert 11. **Jeder Weg landet ähnlich oft auf Rang 4–5:** 17–20 / 13–19 / 16 / 11–22 % (Rauschen zwischen den Läufen ±5).
  Kein einzelner Weg trägt den Überschuss.
- **Auch pünktliche Rookies sitzen fast nie in ihrem realen Team:** 17 von 142 (12 %), z. B. Klien 2004 und Glock 2004 bei BAR
  statt Jaguar/Jordan, de Vries 2022 bei McLaren statt Williams. Ihr reales Team stand meist auf Rang 8+.
- **Saison-Debüts:** 41 % der Spiel-Rookies starten zuerst nach Runde 1, real 31 % (33 von 107, 2000–2025).
- Bild: Das Spiel verteilt Rookies etwa im Verhältnis der Sitze (Rang 4–5 ≈ 2 von 10 Teams ≈ 20 %), die Realität
  hält sie aus der oberen Mittelfeldhälfte fern (11 %, ≈ halber Sitzanteil). Der Hebel sitzt in der Fahrerwahl der
  Mittelfeld-Teams (Wintermarkt Phase 3 in `processTeamChanges`, nicht `acquireSeatDriver`), nicht in einem Sonderweg. Rang-4–5-Rookie-Saisons mit Podium: 39 von 168 (23 %).
- Messfalle: Namensabgleich Spiel-Team ↔ F1DB-Konstrukteur über die ersten 5 Buchstaben; umbenannte Teams zählen als „anderes Team".
- **Wintermarkt Phase 3 nach Rang** (`processTeamChanges`, `poolLoseSkalieren` umhüllt; 4 Läufe ab 1998, 2000–2025):
  Neulinge im Los 5,2 / 5,9 / 5,8 je Los auf Rang 4–5 / 6–7 / 8+, Los-Anteil der Neulinge 40 / 50 / 52 %, Gewinner Neuling
  40 / 44 / 54 % (Los fair, Gewinner = Los-Anteil). Rang 1–3: 0 %. Ab 1990 ist `ERA_ERFAHRUNG_VORRANG` = 0, also kein Vorrang
  für Erfahrene, bei keinem Team-Rang.
- **Neuzugänge je Team** (im Jahr gefahren, im Vorjahr nicht beim selben Team), Anteil Rookies real · Spiel: Rang 1–3
  18 · 6 %, **4–5 32 · 39 %**, 6–7 46 · 35 %, **8+ 51 · 33 %**. Real steigt der Rookie-Anteil zum Feldende hin stetig an, im Spiel
  ist er im Mittelfeld und hinten gleich. Die Neuzugangs-Zahlen dieser Zeile (Spiel 56 · real 37 je Lauf auf Rang 4–5) sind ohne Linien-Abgleich gerechnet und
  real zu niedrig — Korrektur im nächsten Punkt.
- **Wechsel je Team-Saison nach Rang** (4 Läufe, real · Spiel, `tests/wechsel-nach-rang.js`; real Umbenennungen über
  `f1db-constructors-chronology.json` zur Team-Linie zusammengefasst — Jaguar → Red Bull ist kein Abgang). Rang 4–5:
  Fahrer je Team-Saison 2,29 · 2,24 (keine zusätzlichen Vertretungen), Neuzugang zum Saisonstart 0,59 · 0,64, mitten in der
  Saison 0,27 · 0,26, **Abgänge 0,82 · 0,92** (zu Top-Team 0,04 · 0,13, zu schlechterem 0,31 · 0,33, fährt nicht mehr 0,33 · 0,38).
  ⚠ Der erste Lauf ohne Linien-Abgleich zeigte 0,70 · 1,06 — die höhere Wechselzahl war zum größten Teil die Umbenennungs-Falle.
- **Woher die Neuzugänge auf Rang 4–5 kommen** (real · Spiel): Rookie **0,25 · 0,37**, Rückkehrer nach Pause **0,18 · 0,08**,
  von Rang 8+ **0,20 · 0,13**, von 1–3 0,10 · 0,15, von 4–5 0,06 · 0,06, von 6–7 0,08 · 0,12. Der Rookie-Überschuss geht vor
  allem zulasten der Aufsteiger von hinten; die Rückkehrer-Lücke liegt im Stichprobenfehler (nächste Punkte).
- **Top-Teams** (Rang 1–3): Rookies 0,08 · 0,06 je Team-Saison, von 4–5 geholt 0,09 · 0,09, von 1–3 0,04 · 0,13,
  Rückkehrer 0,05 · 0,12. Das Rookie-Verbot fehlt dort ≈ 0,02–0,04 je Team-Saison (≈ 0,1 je Saison); der Überschuss auf
  Rang 4–5 ist ≈ 0,24 je Saison. **Das Verbot erklärt höchstens einen Teil**; eine Kette „Top-Team holt Ersatz von 4–5"
  ist nicht zu sehen (gleich oft wie real).
- **Rang 8+:** Rookies 0,69 · 0,49, fährt nicht mehr 0,99 · 0,74, zu schlechterem Team 0,07 · 0,18. Hinterbänkler bleiben
  im Spiel länger und ziehen seitwärts, statt Platz für Rookies zu machen. Rang 6–7 nahe an real (Rookies 0,48 · 0,47).
- **Wintermarkt-Wege aus Rang-4–5-Teams** (`seasonTransfers`, je Lauf): `downgrade` zu 8+ 13,5, `lateral` zu 6–7 7,3,
  ohne Cockpit 7,0, Aufstieg zu 1–3 (`buyout` 1,8, `poached` 1,8, `upgrade` 1,5), `dismissed` 2,5.
- **Rückkehrer werden nicht ausgesperrt** (`tests/rueckkehr-phase3.js`, 3 Läufe; Rückkehrer = F1-Starts, in der abgelaufenen
  Saison kein Start): im Phase-3-Los eines Rang-4–5-Teams im Schnitt 2,3 Rückkehrer, 20 % der Los-Masse, Gewinner 22 %
  (Rang 6–7 / 8+: 23 / 20 % Los, 20 / 21 % Gewinner); alle 14 geprüften Gewinner fuhren die Folgesaison beim Team.
  Rückkehrer im Reserve-Pool, die nicht im Los liegen, je Los: Status `retired` 2,6, nicht unter den 4 Wertbesten 0,9,
  Pace < 60 0,8, Altersgrenze Pool 0,7. Alter im Pool Median 28 (Quartile 25/31), reale Rückkehrer auf Rang 4–5 Median 31.
- **Real sind es nur 9 Rückkehrer auf Rang 4–5 in 26 Saisons** (Panis 01, Alonso 03/21, Wurz 05, de la Rosa 05, Räikkönen 12,
  Grosjean 12, di Resta 17, Ocon 20), 3 davon Vertretungen für ein Rennen. Spiel · real je Team-Saison: zum Saisonstart
  0,07 · 0,12, mitten in der Saison 0,04 · 0,06 — innerhalb des Stichprobenfehlers (±0,06 bei n 9). **Rückkehrer sind nicht der Hebel.**
- **Rookies nach Zeitpunkt** (4 Läufe, real · Spiel je Team-Saison): Rang 4–5 zum Saisonstart 0,18 · 0,27, mitten in der Saison
  **0,08 · 0,17**; Rang 8+ zum Saisonstart **0,45 · 0,21**, Mitte 0,24 · 0,17; Rang 6–7 0,32 · 0,28 / 0,16 · 0,20.
  Der Überschuss auf Rang 4–5 kommt zur Hälfte aus Debüts mitten in der Saison; hinten fehlen vor allem Winter-Rookies.
- **Wege der Rookie-Debüts mitten in der Saison** (`tests/rookie-mitte-saison.js`, `acquireSeatDriver` umhüllt, Aufrufer aus dem
  Stack; 4 Läufe, je Lauf). Rang 4–5, 5,5 Debüts: Ersatz nach Entlassung (`processMidSeasonDismissals`) 2,5, Ersatz für einen
  Wechsler (`_wechselAusfuehren`) 1,5, Verletzung 0,5, Nachbesetzung nach Abwerbung 0,5, ohne `acquireSeatDriver` 0,5.
  Rang 8+ 18,5 / 6–7 9,3 / 1–3 2,5 in derselben Reihenfolge. Quelle fast immer der Reserve-Pool.
- **Der Rookie-Slot greift nicht:** Ersatz mitten in der Saison, Rookie-Slot-Chance (`_seatRookieChance`) · tatsächlich Rookie:
  Rang 4–5 **19 · 48 %**, 6–7 **25 · 65 %**, 8+ 68 · 74 %, 1–3 0 · 0 %. Echter Pool je Aufruf ≈ 46 Fahrer, davon 83 % nie gestartet.
  Ursache: `_isBeginner` in `acquireSeatDriver` verlangt `debutYear`, das nie gestartete Pool-Fahrer nicht haben (steht dort
  im Kommentar zu `_topPoolOk`). Im Profil „erfahren" (`!_isBeginner`) bleiben sie deshalb drin, und als Pool-Mehrheit mit
  guter Pace gewinnen sie. Nur Top-Teams sperrt `_topPoolOk`.
- **Fix:** Profil in `acquireSeatDriver` nach `getF1DebutYear` (`_neuling`: nie gestartet oder Debüt in diesem Jahr), für den
  Rookie- und den Erfahrenen-Slot; `_isBeginner` bleibt fürs Abwerben. Danach (4 Läufe ab 1998) Slot · tatsächlich Rookie:
  Rang 4–5 **19 · 15 %**, 6–7 25 · 19 %, 8+ 67 · 69 %, 1–3 0 · 0 %. Rookies mitten in der Saison je Team-Saison real · Spiel:
  Rang 4–5 0,08 · **0,09** (vorher 0,17), 6–7 0,16 · 0,10, 8+ 0,24 · 0,20. Anteil der Rookies auf Rang 4–5 (`rookie-topteam.js 4`)
  **16 %** (vorher 20–21 %, real 11 %); Rest = Winter (Rang 4–5 zum Saisonstart 0,23 · real 0,18; Rang 8+ 0,22 · 0,45 unverändert).
- Nebenwirkungen: Rookie-Saisons je Sim (`rookie-podien.js 10 1950 30`) 1950er 180,8 → 176,0, 1960er 117,8 → 115,1,
  **1970er 102,5 → 92,2** (real 207 / 128 / 118); Rookie-Podien 12,4 / 7,9 / 8,3 → 12,4 / 6,3 / 7,7 % (real 9,2 / 7,0 / 5,9).
  Modern (`8 1998 28`) 2000er 17,7 → 20,8, 2010er 14,9 → 12,2, 2020er 17,4 → 16,4 % (real 12,2 / 4,9 / 17,6) — im Rauschen,
  die Podien hängen nicht an diesem Weg. `generiert-herkunft.js 15 1980 6`: generiert 0 → 0, Debüts 44 → 36 je 90 Saisons.
  Ticker-Parität 40/40.
- Messfalle: `lastRacedYear` ist im Wintermarkt noch nicht aufs laufende Jahr gesetzt, `driverStandings[id].races` trifft
  Pool-Kopien nicht — „in dieser Saison gefahren" nur über die eigenen Rennergebnisse (histId oder Name) messen.
- Messfalle: Rauschen zwischen zwei 4-Lauf-Messungen ±0,1 je Team-Saison; Abgangs-Band nutzt den Rang der Abgangssaison,
  Herkunfts-Band den Vorjahresrang des Zielteams, beides nicht 1:1 aufrechenbar.

### 26.12.2026 (3): Moderne Rookies sitzen nicht in Top-Teams, sondern auf Rang 4–5; Top-Lockerungen ab 2000 = 0
Frage (Nutzer): Wie viele Notfall-Ausnahmen der Top-Team-Sperre gibt es, wenn moderne Rookies so oft vorn stehen? Rookie =
erster Start seit Simstart (wie `rookie-podien.js`). Rang = Team-Rang der Vorsaison (`_teamRangLetzteSaison`), real F1DB-
Konstrukteurswertung des Vorjahres. Spiel 6 Läufe ab 1998, gewertet 2000–2025 (`tests/rookie-topteam.js`).
- **`GAME_STATE.topLockerungen` 2000–2025: 0** in allen 6 Läufen. Die Lockerung greift nur in den frühen 1950ern.
- Erster Start im Top-Team (`_istTopTeam`): **Spiel 2,7–5 je Lauf, real 6** in 26 Saisons (Montoya 01, Massa 02,
  Hamilton/Kovalainen 07, Piquet 08, Bearman 24). Die Sperre hält, eher zu streng.
- Verteilung der Rookies nach Team-Rang, Spiel (5 Läufe, je ≈ 95 Rookies) · real (107): Rang 1–3 **1,4–2,6 % · 4,7 %**,
  Rang 4–5 **20–21 % · 11,2 %**, Rang 6–7 24–25 % · 19,6 %, Rang 8+ 44–45 % · 46,7 %, neues Team 8–9 % · 17,8 %.
  Der Überschuss in der oberen Team-Hälfte (BEFUNDE 26.12.2026 (2): 27,7 % gegen 16,7 %) sitzt also auf Rang 4–5 —
  für das Spiel Mittelfeld (`getTopTeamCount` = 3 bei 10 Teams), wo keine Sperre gilt.
- **Undokumentierter Weg ins Top-Team:** „Rückkehr nach realer Pause“ (`_realePausenParken` → `_pauseCockpitEinplanen`).
  Geparkt wird jeder Pool-Fahrer mit realer Vollsaison davor und danach, auch wenn er im Spiel nie gestartet ist. Fehlt sein
  reales Team im Spiel, bekommt er ein festes Cockpit beim **stärksten Top-Team**: Gutiérrez 2016 Red Bull/Ferrari,
  Giovinazzi 2019 Ferrari, ≈ 1,5 Fälle je Lauf. Nur in `GAME_STATE.comebacks` und im Log, nicht in `topLockerungen`.
  Die übrigen Fälle: Besitzer-Fahrer (Stroll), reales Team (de la Rosa 2002 Jaguar), Ersatz mitten in der Saison.
- Messfalle: der Top-Status wechselt mit dem laufenden Punktestand; gezählt wird der Status vor dem ersten Start.
- **Fix (Weg 1, Nutzer):** `_realePausenParken` parkt nur noch, wer schon F1 gefahren ist (`getF1DebutYear` < Jahr: reales
  Debüt vor Spielstart oder Start im Spiel). Danach 4 Läufe ab 1998: **0 Rückkehr-Plan-Fälle im Top-Team**, erster Start im
  Top-Team 1,0 je Lauf (real 6 in 26 Saisons); übrig Petrov 2010 McLaren, Chandhok 2010, Haryanto 2016 über den Wintermarkt.
  Gegenprobe Pausen weiter geplant: Fangio 1952 → Maserati 1953 (Start 1952), Tambay 1980/82, Panis 2000, Massa 2003, Salo 2001.

### 26.12.2026 (2): Rest der Rookie-Lücke = Einmal-Fahrer, Neulings-Prior der Pace-Daten zu hoch; moderne Saisons (`rookie-kurzkarriere.js`, `normalize-elo.js`)

Fortsetzung des Negativergebnisses unten (Rookies im Kundenwagen starten mit Abschlag noch 0,08–0,13 Feldanteile zu weit vorn).

- **Nicht der Wagen:** der Abschlag trifft 87–90 % der Starts realer Kunden-Rookies, Ø 10,5 Punkte (`node tests/rookie-kurzkarriere.js 6`).
- **Die Lücke sitzt ganz bei Fahrern mit ≤ 5 Karriere-Starts** (relativer Startplatz Spiel · real, 1950–79, vorher):

| Gruppe | ≤ 5 Starts | 6–20 | > 20 |
|---|---|---|---|
| Rookie, real Kunde | **0,71 · 0,85** | 0,68 · 0,66 | 0,68 · 0,68 |
| Erfahren, real Kunde | **0,66 · 0,76** | 0,74 · 0,76 | 0,69 · 0,67 |
| Rookie, real Werk | 0,70 · 0,71 | 0,61 · 0,62 | 0,55 · 0,56 |

- **Ursache in den Pace-Daten:** `normalize-elo.js` zieht einen Neuling ohne Vorsaison zum Median der Stammfahrer (`AVG_PACE`), voll gewertet erst ab einer halben Saison an Starts. Einmal-Fahrer (≤ 5 Starts) standen damit in allen drei Dekaden bei PR0 69–72 und real bei 0,81–0,92 des Feldes; Erfahrene im Kundenwagen mit PR0 69,5 starteten 1960er bei 0,67.
- **Einheitlicher Abzug am Prior passt nicht** (Spiel · real, ≤ 5 Starts): Abzug 6 → Rookie Kunde 0,77 · 0,84, Rookie Werk 0,72 · 0,69; 10 → 0,78 · 0,85 / 0,73 · 0,69; 14 → 0,79 · 0,84 / 0,76 · 0,69, Werks-Rookies mit 6–20 Starts dann 0,69 · 0,62. Werks-Neulinge stimmten vorher, Kunden-Neulinge brauchen ≈ 10.
- **Umsetzung:** Prior getrennt nach realer Meldung (`data/kundenwagen.js`, Mehrheit der Konstrukteure nicht `w`): **Werk 3, Kunde 10 Pace-Punkte unter `AVG_PACE`** (`--neuling` / `--neuling-kunde`). Volle Debütsaisons unberührt; 1 226 Einträge [0]/[1] in `data/f1db.js` geändert, fast alle mit ≤ 5 Starts im Jahr (≤ 2 Starts Ø −5, 3–5 Starts Ø −2 bis −4), Potenzial [1] dieser Fahrer im selben Maß. Varianten Werk 2/Kunde 12 und 0/14 schoben Kunden-Rookies mit 6–20 Starts zu weit nach hinten (0,73 · 0,65).
- **Ergebnis** (`rookie-podien.js 10 1950 30`, alt → neu · real): Rookie-Saisons mit Podium 13,1 → 10,7 · 9,2 / 9,3 → 8,1 · 7,0 / 9,0 → 8,0 · 5,9 %; Rookie-Starts aus 11+ 1960er 70,0 → 74,0 · 80,2 %, 1970er 82,5 → 85,7 · 88,3 %. Nicht-Rookies 27,7 / 32,9 / 38,7 · 26,9 / 32,9 / 37,4. `rookie-paarvergleich.js 6 1950 30` Rookie im Kundenwagen 0,72 · 0,73 / 0,78 · 0,83 / 0,78 · 0,83, alle übrigen Gruppen ±0,04. Ticker-Parität 40/40.
- **Rest offen:** Rookies im Kundenwagen 1960er/70er noch 0,05 zu weit vorn. → behoben mit Abzug je Jahrzehnt, BEFUNDE 27.12.2026 (5). Ein Spiel-Fahrer mit Pace ≈ 58 (Untergrenze) erreicht das hintere Feldende der Realität nicht ganz; Beobachtung.
- **Junior-Pace statt Abzug** (Nutzer 26.12.2026): Nachwuchsdaten (`data/feeder-elo.js`) gibt es nur 2010–2025 und sind selbst an PACE_RATINGS geeicht — für die Einmal-Fahrer vor 1980 keine Quelle, deshalb der Abzug. ⚠ `tools/junior-elo.js` eicht an PACE_RATINGS-Debütwerten; 2010–2025 änderten sich nur ≈ 15 Einträge, nicht neu erzeugt.
- **Moderne Saisons** (kein Kundenwagen; `rookie-podien.js 8 1998 28`, 1990er = Simstart-Effekt, nicht lesen): Rookie-Starts aus 11+ stimmen (2000er 77,6 · 82,3, 2010er 76,5 · 80,4, 2020er 72,1 · 69,7 %). Rookie-Saisons mit Podium trotzdem zu hoch: 16,8 · 12,2 / 15,6 · 4,9 / 19,6 · 17,6 % (nach Prior 15,1 / 13,0 / 13,0, Rauschen). Ursachen: (a) ≈ 40 % der Spiel-Rookies sind echte Fahrer, die im Spiel später als real debütieren (Verstappen 2018 Toro Rosso, Pace 91) — 29 / 19 / 34 % mit Podium, echtes Debütjahr 10 / 20 / 24 %; (b) 2010er Rookies öfter im Top-Team: 27,7 % der Rookie-Starts in der oberen Team-Hälfte gegen 16,7 % real, dort 7,8 gegen 0,9 % Podien je Start (Kvyat, Pérez, Sainz als Rookie bei Ferrari); 2000er passt (27,1 · 24,8 %). Fahrermarkt, nicht Wagen; real 2010er nur 2 von 41 Rookies mit Podium. Beobachtung.

### 26.12.2026: Kundenwagen-Abschlag aus realen Meldungen (`kundenAbschlag`, `data/kundenwagen.js`, `rookie-paarvergleich.js`)

Weg 1 aus (3), Nutzer 25./26.12.2026 („saubere Trennung nach der Realität"). Jeder Fahrer im Kundenwagen fuhr bisher mit dem Werks-`carSpeed` seines Konstrukteurs.

- **Umsetzung:** `KUNDENWAGEN_REAL[Jahr][histId][Konstrukteur]` = `w` Werk / `a` Kunde mit aktuellem Chassis / `o` Kunde mit altem oder anderem Chassis (Mehrheit der Starts), erzeugt von `node tests/build-kundenwagen.js` aus F1DB und `tools/werksmeldungen.json`: 568 w, 349 a, 213 o, 32 Jahre, 35 KB. `kundenAbschlag(driver, team, year)` zieht in der Quali (`carSpeed * 0.25`) und im Rennen (`_effCarSpeed`) **a 9 / o 16 carSpeed-Punkte** ab. Ohne realen Eintrag bei diesem Konstrukteur (Wechsel im Spiel, Fahrer nach den Daten): `isPrivateer` in einer Kundenmarke des Jahres (`_kundenmarkeImJahr`) = a. Lokalgäste (`homeOnly`) behalten ihren Deckel 52, kein zusätzlicher Abschlag.
- **Grenzfälle als Werk** (Nutzer 26.12.2026): Matra International 1968/69, Tyrrell-March 1970 — real auf Werksniveau oder darüber, ein Abschlag hätte den Weltmeisterwagen gebremst. Damit 1960er-Kundensiege real 6 statt 15, 1970er 0.
- **Zuordnung Spiel-Team ↔ Konstrukteur** über `histId` klein mit Bindestrichen, 1 Sim 1950–79: 1 587 Starts mit realem Eintrag (904 w, 518 a, 165 o), 325 Rückfall-Abschläge, 4 611 ohne. Nicht getroffen nur echte Wechsel im Spiel (Ferrari statt Lotus usw.), kein Namensfehler.
- **Abstimmung** (`rookie-paarvergleich.js 6 1950 30`, Ziel Erfahrene im Kundenwagen, relativer Startplatz Spiel · real):

| Abschlag a / o | 1950er VK | 1960er VK | 1970er VK | 1960er RK |
|---|---|---|---|---|
| 0 / 0 | 0,62 · 0,71 | 0,68 · 0,74 | 0,68 · 0,80 | 0,61 · 0,82 |
| 6 / 12 | 0,68 · 0,72 | 0,70 · 0,72 | 0,80 · 0,81 | 0,68 · 0,83 |
| **9 / 16** | 0,68 · 0,70 | 0,73 · 0,74 | 0,78 · 0,80 | 0,70 · 0,82 |

  Saison mit Podium Erfahrene im Kundenwagen bei 9/16: 12 / 12 / 5 % gegen real 8 / 10 / 4 % (vorher 15 / 20 / 12). Werksfahrer unverändert (VW 0,54 · 0,51 / 0,54 · 0,53 / 0,58 · 0,59). Rauschen zwischen Läufen ≈ 0,02.
- **Rookie-Podien** (`rookie-podien.js 10 1950 30`, 2 Läufe): Rookie-Saisons mit Podium 12,3 / 9,6 / 8,7 % gegen vorher 13,1 / 11,4 / 9,7 und real 9,2 / 7,0 / 5,9. Nicht-Rookies unverändert 27 / 34 / 39 gegen 27 / 33 / 37.
- **Negativergebnis: der Rest der Rookie-Lücke ist nicht der Wagen.** Rookies, die real im Kundenwagen saßen, stehen auch mit Abschlag bei 0,65–0,71 gegen real 0,73–0,84, während die Erfahrenen im selben Wagen jetzt stimmen. Ein größerer Abschlag würde die Erfahrenen nach hinten schieben. Ursache: Neulings-Prior der Pace-Daten, siehe (2) oben.
- **Kundensiege bleiben möglich** (Erwartungswert, kein Startplatz): je Sim 2,6 / 2,2 / 0,4 gegen real 4 / 6 / 0, Podien je Kundenstart 6,5 / 4,8 / 1,4 % gegen 4,3 / 2,8 / 1,5 %; meist Moss 1958 im Cooper.
- Ticker-Parität 40/40.

### 25.12.2026 (4): Warum Kundenwagen fast nie gewinnen — zur Hälfte Fahrer, zur Hälfte Wagen, Vorjahresmodell doppelt (`kundenwagen-ursache.js`, `tools/werksmeldungen.json`)

Nutzerfrage: ohne Rob Walker und einmal FISA gewinnen Privatiers praktisch nie — altes Wagenmodell oder schwächere Fahrer? `node tests/kundenwagen-ursache.js 1950 1979`, Werk laut gepflegter Tabelle `tools/werksmeldungen.json` (siehe Messfalle unten).

- **Siege Kunde · Werk:** 1950er 4 · 73, 1960er 15 · 84, 1970er 1 · 143; Podien je Start 4,3 / 5,0 / 2,7 % gegen 18,8 / 21,3 / 13,5 %. Kundensiege: Walker 9 (Moss 7, Trintignant 1958, Siffert 1968), FISA 1 (Baghetti 1961), Matra International 9 (Stewart 1968 ×3, 1969 ×6, Grenzfall halb Werk), Tyrrell-March 1970 (Stewart, Grenzfall). Ab 1981 keine Kundenwagen mehr (1980er 4 Starts, 2010er 18).
- **Zerlegung Startplatz-Abstand Kunde minus Werk im selben Rennen** (lineare Anpassung an ΔPACE_RATINGS[0], 0,29–0,38 Plätze je Pace-Punkt): gesamt +6,7 / +6,5 / +5,4 Plätze, davon **Fahrer 52 / 56 / 62 %**, Wagen bei gleichem Fahrer **+3,2 / +2,8 / +2,0**.
- **Chassis:** Kunde mit dem Chassis, das das Werk im selben Jahr meldet: Wagen +2,7 / +2,4 / +1,5. Kunde mit anderem oder älterem Chassis: **+6,3 / +4,1 / +4,1**, gesamt +9,5 / +8,2 / +8,4. Anderer Motor als das Werk (1960er, n 440): Wagen +3,9 gegen +2,4 bei gleichem Motor.
- **Fahrermaterial:** Pace-Rang im Feld Kunde 0,59 / 0,61 / 0,64 gegen Werk 0,47 / 0,43 / 0,49; im besten Fünftel 5–8 % der Kunden-Fahrersaisons gegen 22–31 %.
- **Antwort:** beides, etwa je zur Hälfte. Mit aktuellem Chassis fehlen dem Kunden nur 1,5–2,7 Startplätze, dann entscheidet der Fahrer: alle Kundensiege haben einen Spitzenfahrer (Moss, Stewart, Siffert) oder einen Sonderfall (Baghetti im aktuellen Ferrari 156). Mit altem Chassis verdoppelt sich der Wagenabstand.
- **Folge für den Kundenabschlag (Weg 1):** nur der Wagen-Anteil gehört in `carSpeed` (≈ +2,5 Plätze aktuell, ≈ +4–6 alt), der Fahrer-Anteil steckt schon in der Pace. Der Abschlag ist ein Erwartungswert am Wagen, kein Startplatz: Fahrer und Zufall können den Kunden weiter vorn landen lassen (Nutzer 26.12.2026).
- ⚠ **Messfalle Werk-Regel — der Meldename beweist nichts** (Nutzer 26.12.2026: Brabham hieß BRO, Motor Racing Developments, Martini, Parmalat). Zwei Datenregeln geprüft, beide falsch: „meiste Starts" macht die Cooper Car Company 1960 zum Kunden (Yeoman Credit 21 gegen 18 Starts) und Marlboro-McLaren 1974 ist dann Werk, Yardley nicht; „Kennung enthält den Konstrukteur, sonst meiste Starts" weicht in 11 Konstrukteursjahren ab und versagt in 22 mit mehreren passenden Namen (Surtees 1971–78 je 2–4 Sponsornamen, Shadow 1976/79, March 1975/76/82, Hesketh 1976): Beta-March 1975 (Brambilla) war **Werk**, Ceramica Pagnossin MRD 1973 der dritte Werks-Brabham. Deshalb gepflegte Tabelle `tools/werksmeldungen.json` für alle 170 Konstrukteursjahre bis 1985 mit mehreren Meldern, Grenzfälle dort notiert (NART 1964/65/69 Werk; Matra International 1968/69, Tyrrell-March 1970 Kunde; Maserati 1958–60, Penske 1977 ohne Werk); Prüfung gegen F1DB `node tools/werk-regel.js`. Chassis je Meldebewerber und Jahr, nicht je Rennen.

### 25.12.2026 (3): Ursache Rookie-Podien — der Kundenwagen fährt im Spiel mit dem Werkswagen (`rookie-paarvergleich.js`, `rookie-quali-duell.js`, `kundenwagen-real.js`, Beobachtung)

Fortsetzung von (2). Vier Erklärungen geprüft, drei verworfen:

- **Verworfen: Rookie-Pace zu hoch.** Spielwert `pace` minus `PACE_RATINGS[0]` des Jahres je Rookie-Start (echtes Debütjahr): −0,08 / −0,01 / +0,30 (1950er/60er/70er), Erfahrene +0,32 / +0,12 / −0,02.
- **Verworfen: Quali zu zufällig.** Pace-Stärkerer im Team vorn (Δ ≥ 1): Spiel 80,5 / 80,3 / 78,9 % gegen real 74,1 / 76,1 / 73,2 %; Δ ≥ 5: 87–89 gegen 77–80 %. Das Spiel ist eher zu entschieden.
- **Verworfen: Rookies gewinnen bei gleichem Abstand öfter.** Schwächerer vorn nach Abstand `PACE_RATINGS[0]`, Rookie gegen Erfahrenen, z. B. 1960er 5–10: 20,3 gegen 28,6 %, 10+: 5,5 gegen 14,0 %; 1970er 10+: 10,9 gegen 13,4 %. Im Spiel eher seltener.
- **Bestätigt: der Wagen.** Gleicher Fahrer, gleiches Jahr, im Spiel beim realen Konstrukteur, relativer Startplatz (Platz / Feld) und Saison mit Podium, Spiel · real (`node tests/rookie-paarvergleich.js 6 1950 30`, Werk laut `tools/werksmeldungen.json`, mit `applyGuestMoves`):

| Dekade | Rookie, real Werkswagen | Rookie, real Kundenwagen | Erfahren, real Werkswagen | Erfahren, real Kundenwagen |
|---|---|---|---|---|
| 1950er | 0,62 · 0,58 / 21 · 15 % | **0,61 · 0,74 / 10 · 4 %** | 0,57 · 0,51 / 33 · 32 % | 0,62 · 0,71 / 15 · 6 % |
| 1960er | 0,61 · 0,70 / 12 · 15 % | **0,61 · 0,82 / 13 · 3 %** | 0,54 · 0,51 / 42 · 48 % | 0,68 · 0,74 / 20 · 11 % |
| 1970er | 0,63 · 0,71 / 14 · 11 % | **0,59 · 0,80 / 13 · 15 % (n 10)** | 0,59 · 0,59 / 38 · 38 % | 0,68 · 0,80 / 12 · 5 % |

  Rookies im Werkswagen stimmen. Rookies, die real im Kundenwagen saßen, starten im Spiel 0,13–0,21 Feldanteile weiter vorn (bei 25 Startern 3–5 Plätze) und haben in den 1950ern/60ern die zwei- bis vierfache Podiumsquote (1970er nur 10 Fahrer je Sim). Erfahrene im Kundenwagen dasselbe in schwächer (0,06–0,12), Erfahrene im Werkswagen stehen im Spiel leicht weiter hinten. Das Feld wird zusammengeschoben.
- **Code:** Quali `team.carSpeed * 0.25`, Rennen `_effCarSpeed = team.carSpeed` — ein Wert je Team. Ein Spiel-Team ist der Konstrukteur mit allen Kundenwagen: Belgien 1962 „Lotus" mit acht Fahrern (Brabham, Ireland/UDT Laystall, Siffert/Filipinetti, Trintignant/Walker, Campbell-Jones, Vaccarella …), alle Wagen 92. Wagen je Team-Rennen Spiel 3,4 / 2,7 / 2,0, real je Meldebewerber 2,0 / 1,6 / 1,6.
- **Real (`node tests/kundenwagen-real.js`):** Rookie-Starts im Kundenwagen 30 / 49 / 19 %, übrige 20 / 32 / 7 %. Kunde startet im selben Rennen 6,2 / 5,6 / 6,2 Plätze hinter dem Werk (Fahrer und Wagen zusammen). Die Rookies treffen es doppelt so oft, deshalb fällt der Fehler zuerst bei ihnen auf.
- **`isPrivateer` taugt nicht als Kunden-Merkmal:** `td.forEach((d, i) => { d.isPrivateer = i >= 2; })` macht den dritten Fahrer eines Teams zum Privatier. 1962 Phil Hill und Mairesse bei Ferrari „(P)", 1974 Watson (real Hexagon-Brabham) nicht. Im Spiel startet der so markierte Privatier 4,2 / 4,1 / 3,7 Plätze hinter dem Werksfahrer — reiner Fahrerabstand, weil er nach Pace der dritte ist.
- ⚠ Messfalle: `rookie-quali-duell.js` vergleicht Spiel-Teams (mit Kundenwagen) mit realen Meldebewerbern; die Paare sind verschieden. Nur die Raten bei gleichem Abstand lesen, nicht „Rookie vorn" gesamt (Spiel 36–39 %, real 26–28 %).
- ⚠ Messfalle Konstrukteur-Abgleich über den Namensanfang. Werk-Regel: Zahlen oben mit der gepflegten Tabelle aus (4); erste Fassung mit „meiste Starts" ergab dasselbe Bild (Rookie im Kundenwagen 1960er 0,63 · 0,82, Rookie-Starts im Kundenwagen 40 / 53 / 27 %).

### 25.12.2026 (2): Rookies zu früh erfolgreich — sie starten zu weit vorn, die Podiumsquote je Startplatz stimmt (`rookie-podien.js`, Beobachtung)

Bestätigt die Beobachtung vom 23.12.2026 aus dem Nutzerstand über **10 Sims × 1950–1979** (`SIMCORE_FROM_INDEX=1 node tests/rookie-podien.js 10 1950 30`, ≈ 25 s).
Rookie-Saison = erste Saison mit Start ohne Indy 500, im Spiel und in der F1DB gleich gezählt.

⚠ **Messfalle (26.12.2026): ohne `applyGuestMoves` gemessen.** Die Kette Training → Quali → Rennen ließ den Schritt aus, den das Spiel vor jedem Rennen macht (Wechsel, Gastspiele, Einsteiger; Tyrrell 1970 fuhr dadurch in 12 von 12 Sims kein Rennen). Mit dem Schritt: Rookie-Saisons mit Podium 13,1 / 11,4 / 9,7 % gegen real 9,2 / 7,0 / 5,9 %, Nicht-Rookies 27,1 / 33,8 / 38,5 gegen 26,9 / 32,9 / 37,4 %. Das Bild bleibt, die Tabelle unten ist der alte Lauf.

| Dekade | Rookie-Saisons je Sim · real | mit Podium Spiel · real | Podien je Rookie-Start Spiel · real | Nicht-Rookies mit Podium Spiel · real |
|---|---|---|---|---|
| 1950er | 188 · 207 | 12,9 % · 9,2 % | 9,2 % · 7,8 % | 26,1 % · 26,9 % |
| 1960er | 119 · 128 | 11,3 % · 7,0 % | 7,0 % · 6,5 % | 36,2 % · 32,9 % |
| 1970er | 94 · 118 | 11,5 % · 5,9 % | 3,5 % · 2,7 % | 40,7 % · 37,4 % |

- **Rookie-spezifisch:** Nicht-Rookies liegen 1–3 Punkte über real, Rookies beim Doppelten. Starts je Rookie-Saison wie real (Spiel 2,2 / 1,9 / 4,6 beim echten Debütjahr, real 2,0 / 1,8 / 3,8), es liegt also nicht an mehr Einsätzen. Die Podien verteilen sich im Spiel auf doppelt so viele Rookies, real sammeln wenige (Top-Team-Rookies) viele.
- **Ursache: Rookies stehen zu weit vorn in der Startaufstellung.** Anteil der Rookie-Starts aus Startplatz 4–10: Spiel 1960er 31,9 % gegen real 14,7 %, 1970er 19,0 % gegen 9,5 %; aus 11+: 64,8 gegen 80,2 % und 79,3 gegen 88,3 %. Bei Nicht-Rookies stimmt die Verteilung auf ±1 Punkt (1960er 11+: 42,7 gegen 43,0 %).
- **Die Umsetzung Startplatz → Podium ist richtig:** Podien je Start aus 7–10 Spiel 10,1 % gegen real 5,3 % (1960er, real n klein), aus 11+ 1,9 gegen 1,6 % (1960er), 0,8 gegen 0,3 % (1970er); Nicht-Rookies je Startplatz-Gruppe auf ±3 Punkte. Am Rennen (`simulateRace`, Chaos) liegt es nicht.
- **Geklärt in (3):** nicht die Quali-Pace, sondern der Wagen — Rookies, die real im Kundenwagen saßen, fahren im Spiel mit dem `carSpeed` des Werks.
- **Nebenbefund, Herkunft:** je Sim ~20 Spiel-Rookies sind echte Fahrer, die real früher debütierten (Revson 1973, real ab 1964). Sie kommen mit fertiger Pace und haben 1960er/70er 20,7 % Saisons mit Podium. Echtes Debütjahr 1950er 14,7 %, 1960er 8,8 %, 1970er 13,1 %. Generierte Rookies bis 1979: 0,1 je Sim.
- ⚠ Messfalle Team-Hälfte: Spiel-Teams sind Meldebewerber, F1DB zählt den Konstrukteur. Real 1960er Nicht-Rookies in der unteren Hälfte 13,8 % Podien je Start (Kundenwagen unter Lotus/Cooper oben), Spiel 10,1 %. Der Wert „Rookie-Podium im Team der unteren Hälfte" (Spiel 4,0–6,5 je Sim, real 1–5 je Dekade) ist deshalb vor 1970 kein fairer Vergleich. Maß ohne Team-Einheit: der eigene Startplatz.
- ⚠ Rauschen: Herkunftsgruppen schwanken zwischen Läufen um bis zu 6 Punkte; die Dekadensummen „mit Podium" lagen in drei Läufen (6/6/10 Sims) bei 12,1–13,0 / 11,2–13,9 / 11,5–12,3 %.

### 25.12.2026: Karriereende ohne Skript, Abschied auf Raten nach Gast-Anteil (`karriere-quote.js`)

- **Nutzer:** „Das echte Ende hat ein Problem: es wäre vorhersehbar, da geskriptet." Maßstab deshalb nicht der echte Termin, sondern die Häufigkeit: Stammfahrer (≥ 5 Starts), die im Folgejahr nicht mehr voll fahren, nach WM-Platz und Alter (Tod im Folgejahr heraus).
  | 1975–85, 3 × 12 | real | mit hist. Ende | ohne |
  |---|---|---|---|
  | WM 1–3 | 9,4 % | 6,4 % | 3,1–4,1 % |
  | WM 4–6 | 9,7 | 13,4 | 10,2–15,1 |
  | WM 7–12 | 3,2 | 17,1 | 16,8–18,2 |
  | WM 13+ | 36,8 | 35,3 | 34,5–35,0 |
  | < 30 / 30–34 / 35+ | 24,1 / 24,1 / 27,6 | 22,0 / 27,6 / 34,4 | 20,5–22,7 / 25,3–25,5 / 30,7–38,6 |
  Das historische Ende bestimmte nur, WER geht, nicht wie viele → **entfernt** (`checkCareerEnds` Zweig 0, `echtesEndeDurchTod` mit). 1955–65 liegt das Spiel in beiden Fassungen weit über real (WM 4–6 ≈ 30 % gegen 3,7 %, real n 27–70) — nicht das Karriereende, vermutlich Teamwechsel/Teilprogramme unter 5 Starts. Beobachtung.
- **Abschied auf Raten real je Jahrzehnt** (Anteil der Karriereenden nach voller Saison, ohne Tod) gegen den Gast-Anteil (Fahrer-Saisons mit ≤ 2 Starts): 1950er 60 / 59 %, 60er 39 / 51, 70er 27 / 30, 80er 13 / 12, 90er 11 / 10, 2000er 5 / 6, 2010er 14 / 5 (fast nur Vertretungen: Kubica, Button, di Resta). Fälle 15 / 13 / 14 / 7 / 7 / 2 / 6. → `abschiedAufRaten` mit der Chance `gastAnteilSaison()` (Gast-Anteil der laufenden Spiel-Saison), nur nach voller Saison, bei Alters-Rücktritt und Aufgabe, für reale und generierte Fahrer; `rueckzugJahr`/Staffel 35/62/83/97 entfernt (Erkennung nur noch in `rueckzug-spiel.js`). Eine feste Chance (19 %) lag in den 50ern 3× zu tief, in den 2000ern 4× zu hoch.
- **Gemessen (3 × 12):** Anteil auf Raten unter Rücktritten nach voller Saison ab 1955 56 % (5 / 9), ab 1975 18 % (8 / 44), ab 1995 8 % (2 / 25). Emergente Beispiele: Fangio 1957, Bonnier 1963, Peterson 1976, Häkkinen 2003, Barrichello 2005.
- **Wo die Plan-Rennen gefahren werden:** Schwanz-Füller für Rückzügler auch ohne histId (generierte fehlten ganz) und mit jedem Team, das einen Wagen frei hat (ohne Pace-Median/Fahrer-Budget; ab 1975 fand sich sonst in 5 von 8 Fällen keins). In der Zeit fester Wagenzahlen bleibt nur die **Vertretung** (real nach 1990: Alliot 94, Tarquini 95, Badoer 09, Button 17, di Resta 17): Rückzügler im Plan-Jahr mit Rest-Kontingent, mitten in der Saison, **nie bei Top-Teams** (dort wählt `acquireSeatDriver` den Schnellsten — ein González wäre immer die Notlösung, Nutzer 25.12.2026), nur über die Lotterie um die Ziel-Pace; nach dem Kontingent endet die Vertretung (`_teilzeitNachRennen`), das Team holt neuen Ersatz.
- **Spiel (`rueckzug-plan.js`):** ab 1955 Plan-Jahre 5, eingeteilt 5; ab 1975 2/2; 1978 × 14 eine Vertretung; ab 1990 (2 × 3 × 14) kein Plan-Jahr — passt zum Gast-Anteil 5–6 %. Über Plan 0, ungeplante Starts 0. ⚠ Spiel-Rücktritte nach voller Saison sind selten (ab 1995 25 in 36 Sim-Saisons gegen real ~58 je Jahrzehnt): im Spiel gehen die meisten über den Markt (Cockpit verloren), nicht über ein Karriereende — der Abschied auf Raten greift daher seltener als real. Offen.
- `ticker-paritaet --alle 40` erfüllt; `stilles-verschwinden.js 1952` 2 % ohne Eintrag.

### 24.12.2026 (3): Karriereende im Cockpit — braucht es das echte Ende neben dem Pace-Verlust? (`karriereende-cockpit.js`)

- **Frage (Nutzer):** Fangio war einfach zu alt — reicht der Pace-Verlust, sonst wirkt das Alter doppelt? Gemessen: reale Fahrer (Tod als echtes Ende heraus), deren echtes Ende E im Sim-Fenster liegt; Stammfahrer (≥ 5 Starts) in E+1..E+3. Mit und ohne historisches Karriereende im Cockpit (`OHNE=1`).
  | Start, Sims × Saisons | mit: +1 / +2 / +3 | ohne: +1 / +2 / +3 | Jahre über das echte Ende Ø (mit → ohne) |
  |---|---|---|---|
  | 1955, 3 × 12 | 17 / 9 / 5 von 295 | 10 / 10 / 11 von 273 | 1,2 → 2,0 |
  | 1960, 4 × 12 | 13 / 5 / 3 von 339 | 18 / 8 / 5 von 348 | 1,3 → 1,7 |
  | 1975, 3 × 12 | 36 / 20 / 11 von 138 (26 / 14 / 8 %) | 52 / 34 / 31 von 146 (36 / 23 / 21 %) | 0,7 → 1,2 |
- **Alte Fahrer (echtes Ende mit ≥ 35, Start 1960):** mit 7 / 2 / 0 von 122, ohne 4 / 1 / 0 von 128 — der Pace-Verlust allein hält sie heraus. Fangio ohne hist. Ende: Pace 1958 79, 1959 74, 1960 63,5, 1961 58,5 (Altersbremse), danach nur noch Einzelstarts. Für die Alten ist das echte Ende tatsächlich doppelt, aber ohne Wirkung auf das Ergebnis.
- **Junge Fahrer:** Ohne das historische Ende bleiben vor allem Fahrer, die real aus anderen Gründen gingen (Geld, andere Serie, eigenes Team): Rahal echt 1978 → Spiel bis 1985, Fittipaldi echt 1980 → bis 1984. Ab 1975 fahren nach 3 Jahren 21 statt 8 % noch Stammfahrer. Das historische Ende steht im Cockpit also vor allem für die Nicht-Alters-Gründe, die das Spiel sonst nicht kennt.
- **Alter beim Spiel-Karriereende** gegen echt: mit 33,7 / 32,6 / 31,9 gegen 32,5 / 31,3 / 31,3; ohne 33,6 / 32,5 / 31,9 gegen 31,6 / 30,8 / 30,7 — beide Fassungen 1–2 Jahre über real.
- ⚠ Messfallen: Die meisten realen Enden sind Hinterbänkler mit wenigen Saisons (n 273–348 je Lauf); die Stammfahrer-Grenze ≥ 5 Starts ist dieselbe wie bei `rueckzugJahr`. Nicht verändert, nur gemessen.

### 24.12.2026 (2): Teilzeit-Jahre zufällig, Pool-Ende nach Jahren ohne Start, Tod kein Karriereende (`rueckzug-plan.js`)

- **Real (F1DB, 55 Rückzüge auf Raten ohne Tod/Ausfall):** Spanne letzte volle Saison → letzter Start 1 J 31, 2 J 12, 3 J 5, 4 J 4, 6 J 1, 10 J 2. In der Spanne 112 Jahre, 67 mit Start (60 %); ohne das letzte Jahr nur 12 von 57 (21 %). Je Startjahr 1 Rennen 39-mal, 2 Rennen 28-mal (58/42 %). Ein einziges dünnes Jahr in 46 von 55 Fällen. Karriereenden nach voller Saison ohne Tod: 241 abrupt, 55 auf Raten (19 %).
- **Rückkehr nach Pausen (F1DB, Fahrer mit ≥ 2 Saisons):** nach 1 / 2 / 3 / 4 / 5 Jahren ohne Start kamen noch 30,8 / 14,9 / 7,9 / 4,3 / 2,7 % zurück — jedes Jahr halbiert die Chance → `POOL_AUFGABE_JE_JAHR = 0.5`.
- **Tod als Karriereende:** 62 reale Karrieren endeten durch Tod (≤ 1 Jahr nach dem letzten Start), 40 davon nach ≥ 3 Saisons (Ascari, Clark, Rindt, Cevert, Villeneuve, Senna …). Bisher zog sie das historische Karriereende ab dem Todesjahr heraus (als Weltmeister ×0,2).
- **Eingebaut (Nutzer 24.12.2026):** (1) `echtesEndeDurchTod` → kein historisches Karriereende, Alter/Leistung/Aufgeben entscheiden. (2) `poolKarriereEnden` fragt nicht mehr nach dem echten Ende: je Jahr ohne Start 50 % Aufgabe, für alle; ausgenommen echte volle Rückkehr später (`echteVolleRueckkehr`) und spätere Plan-Jahre. (3) `teilzeitPlanWuerfeln` beim Rückzug; der Schwanz-Füller setzt den Plan statt der echten `DRIVER_STARTS`-Zeile ein (Heim-Sog über `_pickPrivateerRaces`), Rückzügler übernehmen über `acquireSeatDriver` kein Cockpit mehr (auch keine Vertretung) und sind keine Zweitwagen-Gäste.
- **Messfalle Budget:** Der Schwanz-Füller zählt gegen ein Melde-Budget (Soll − Ist). Mit Budget wurden ab 1970 nur 4 von 20 Plan-Jahren eingesetzt — andere reale Melder hatten es aufgebraucht. Rückzügler mit Plan laufen jetzt am Budget vorbei und zuerst.
- **Messfalle Vertretung:** González 1958 (Plan 1 Rennen) erbte als Teamkollege den Plan des toten Ian Burgess (2 bzw. 7 Meldungen). Behoben über `acquireSeatDriver._excl`.
- **Spiel (`rueckzug-plan.js`, 3 × 12 Saisons):** ab 1950 Plan-Jahre 25 (34 Rennen), eingeteilt 25, gemeldet 31, gestartet 20 (59 %); ab 1970 25 (35), eingeteilt 24, gemeldet 33, gestartet 22 (63 %). Ungeplante Starts 0. Über Plan nur Surtees 1973 (Besitzer-Fahrer, bewusst ausgenommen). ⚠ Zwischen Meldung und Start gehen ⅓ verloren (DNQ, Wagendeckel); der Plan ist aus realen *Starts* abgeleitet, liegt im Spiel also unter der Realität — offen.
- **González (Trace, 4 Sims ab 1950):** verschieden je Sim — u. a. voll bis 1957, 1958 ein Rennen bei OSCA, danach Ende; einmal 1950 tödlich verunglückt. Der Abschnitt darunter (feste Biografie, 1960 ein Start bei Ferrari) gilt nicht mehr.
- **Clark (Trace, 6 Sims ab 1965):** überlebt 1968 in 5 von 6 Sims und fährt weiter, bis 1975 bei Ferrari/Tyrrell/Lola; Pace nach den echten Daten (1968: 86) −2 je Jahr bis 73 mit 39 (Altersbremse). Eine Sim: 1965 tödlich.
- **Pool-Geister** (reale Fahrer ≥ 3 Jahre nach echtem Ende, `stilles-verschwinden.js`): ab 1952 Ø 4,9 je Saison (historisches Pool-Ende 2,9, gar keins 16,4), ab 1966 1,3 (0,8 / 6,5). Die Kennzahl misst das echte Ende, auf das die Regel nicht mehr schaut. Stille Abgänge 1 %. `ticker-paritaet --alle 40` erfüllt.

### 24.12.2026: Rückzug auf Raten im Spiel, Dämpfung aus den Daten (`rueckzug-staerke-real.js`, `rueckzug-spiel.js`, eingebaut)

- **Real (F1DB, Fahrer-Saisons mit ≥ 5 Starts 1950–2022, n 1677, reale Tode im Folgejahr heraus):** danach auf Raten aufgehört nach WM 1–3 1,4 %, 4–6 0,5 %, 7–12 1,0 %, 13+ 5,5 %; überhaupt nicht voll weiter 6,2 / 4,9 / 7,7 / 32,1 %. Stärke bremst das Aufhören also auf 0,15–0,24, schon ab den Top 12. **Wie** jemand aufhört, hängt nicht an der Stärke: unter allen, die nicht voll weiterfahren, 10–23 % auf Raten, gleich ob vorn oder hinten. Nach Top 6 trotzdem 4 von 417 (Fangio 1957, González 1954, Reutemann 1981, Watson 1983) — eine harte Sperre wäre falsch. Alter: ab 35 4,4–5,4 % gegen 2,3–3,3 %, schwach.
  ⚠ Kleine Gruppen (4 Fälle in den Top 6); gemessen am WM-Platz (enthält das Auto), im Spiel gilt die Bewertung — „≥ 55 ≈ WM 1–12" ist Annahme.
- **Eingebaut (Variante C, Nutzer 24.12.2026):** `rueckzugJahr` (letzte volle Saison laut `DRIVER_STARTS`, danach nur ≤ 2 Meldungen, reale Ausfälle/Tod ausgenommen), `rueckzugAufRaten()` am Saisonende mit der Staffel des Karriereendes 35/62/83/97 % ab dieser Saison, Bewertung ≥ 55 ×0,2, kein Altersfaktor. Ausgelöst: `_teilzeitAb`, beim Saisonstart in den Pool („Rückzug als Stammfahrer, nur noch Einzelrennen" im Archiv), `hasEarnedFullSeat` aus, `poolMinAgeOk` sperrt Stammplätze — Gast (`_zweitwagenGaeste`) und Schwanz-Füller (reale Melder aus dem Pool) dürfen (`alsGast`).
- **Spiel (`rueckzug-spiel.js`, 3 × 12 Saisons), Fahrer-Jahre mit Start nach der realen letzten vollen Saison:** Start 1950 alt 66 · Ø 3,1 Starts · 29 % volle → neu 53 · Ø 2,0 · 13 % (real Ø 1,1–1,4 Meldungen). Start 1970 alt 43 · Ø 7,0 · 65 % → neu 22 · Ø 5,2 · 45 % (real Ø 0,6–0,9). Nach ausgelöstem Rückzug 0 von 6 Fahrer-Jahren mit ≥ 5 Starts; die übrigen vollen Saisons liegen vor dem Auslösen (Staffel + Dämpfung, gewollt). Je Sim ausgelöst: ab 1950 11,7, ab 1970 7,0.
- **González (4 Sims ab 1950):** ab 1955/56 je ein Rennen, 1958/59 keins, 1960 ein Start bei Ferrari mit 4,0–5,0 Rost (Pace 87), danach Ende. Vorher volle Saisons bis 1962.
- ⚠ Messfalle: Der Test lädt bei einem alten Monolithen `rueckzugJahr` aus der `index.html` nach — die Erkennung ist dann neu, die Mechanik alt (so entsteht die Gegenprobe).
- `ticker-paritaet --alle 40` erfüllt; `stilles-verschwinden.js 1952` 1 % ohne Eintrag.

### 23.12.2026: Dünne Jahre, Rückzug auf Raten, Pool-Geister, stille Abgänge (`duenne-jahre-real.js`, `rueckzug-raten-real.js`, `stilles-verschwinden.js`, eingebaut)

- **Anlass:** González im letzten Sim-Jahr zu stark (Nutzer-Sheet). Spur ab 1950, 3 Sims: in 2 von 3 fährt er bis mindestens 1962 volle Saisons, immer Top 5 nach Pace. Real ab 1956 nur noch einzelne Rennen, 1958/59 keins.
- **Jahreswerte aus 1–2 Rennen tragen die alte Elo, nicht die Form.** González 1960 = 88, Platz 4 von 97; im einzigen Rennen Startplatz 11 hinter allen drei Ferrari-Kollegen (5–7, Pace 67–81). Elo roh 1935 → 1812, nach der Umrechnung nur 90 → 88.
  Quali gegen Teamkollegen mit voller Saison (gleicher Meldebewerber), Pace-Stärkerer vorn: 1–2 Starts 34 % (vor 1970 und ab 1970 gleich), 6+ Starts 70–78 %; bei ≥ 5 Pace Vorsprung trotzdem hinten 61–63 % gegen 19–24 %. 121 solche Fälle über alle Teams.
  ⚠ Messfalle: ohne gleichen Meldebewerber zählen 1950er-Kundenwagen als Teamkollegen; die Raten ändern sich kaum (26 % / 73 %).
  Mittelwert ΔPace zum letzten Elo-Jahr: 1 Start nach Pause ≥ 2 J. −2,29 ±0,38 (n 76) — im Schnitt sinkt der Wert also, nur zu wenig für den Einzelfall.
- **Eingebaut A:** `echterJahreswert()` — dünnes Jahr (≤ 2 Meldungen laut `DRIVER_STARTS`) mit früherem Elo-Jahr ist am Saisonstart kein Anker mehr, Alter und Rost laufen weiter (der Rost wird dann nicht gelöscht). Beim Holen aus dem Pool zieht es nur nach unten (Pool-Pace altert nicht). Debütjahre bleiben Anker. González 1956 94 → 91, 1957 90 → 89,7, 1960 88 → 85.
- **Nicht bestätigt: Baghetti 1961 und Scarfiotti 1966 überbewertet.** Pace 70 und 74 (Spitze 98 / 94); ihre Erfolge kommen vom Ferrari (Auto 96 / 87) und vom Zufall.
- **Rückzug auf Raten (F1DB):** 64 Fahrer fahren nach der letzten Saison mit ≥ 5 Starts nur noch Jahre mit ≤ 2 Starts, 18 davon über mehrere Jahre oder mit Lücke (González, de Graffenried, Baghetti, Badoer, Lammers, Gené, Allison, Gethin …). 8 der 64 sind durch realen Tod/Ausfall erklärt (Clark 1968, Bandini 1967, Revson 1974, Spence, Castellotti, Schell, de Beaufort, Allison); übrig 32 mit genau einem dünnen Jahr direkt danach, 24 mit Lücke oder mehreren.
  Schwellen gegengemessen: ≤ 3 statt ≤ 2 holt Phil Hill 1966, McLaren 1970 (Tod) und Gurney 1970 (Vertreter) herein (85 Fälle); ≤ 1 verliert 31 echte Fälle (33); ≥ 4 statt ≥ 5 holt Ascari 1955 (Tod) herein; ≥ 6 verliert 15 kurze 1950er-Saisons. **5/2 bleibt.**
  Heimrennen: 26 % der Rückzugs-Starts zu Hause bei 7 % Heimrennen im Kalender (mehrjährige 33 %, nur Heim: 8 von 64, bei den mehrjährigen nur Baghetti). 1950–69 35 %, 1970–89 29 %, ab 1990 0 % (dann nur Ersatzfahrer). Vergleich reine Gaststarter (nie > 2 im Jahr) 56 % bei 9 %, 126 von 276 nur Heim.
  Warum González trotzdem durchfährt: `hasEarnedFullSeat` (Bewertung ≥ 55 in den letzten 3 Saisons) hebt die reale Rennzahl auf — Emergenz-Klausel v0.9.16.16. Ein „Ende als Stammfahrer“ müsste wie das historische Karriereende als Rücktrittsentscheidung wirken, nicht als Leistungsurteil. Offen.
- **Fehler behoben: historisches Karriereende griff nie im Pool.** `checkCareerEnds` sieht nur Fahrer mit Cockpit. Nutzerstand 1980 (Start 1950): John Miles (real bis 1970) nach 1970 neun Jahre im Pool, 1979 mit 6 Rost zu Alfa, erst 1980 „Historisches Karriereende (Elo bis 1970)“; 19 Comebacks nach ≥ 4 Jahren ohne Start, alle nach dem echten Ende (Perdisa 1957 → 1970, Bridger 1958 → 1971, Penske 1962 → 1971, Moss 1961 → 1965); im Pool 1980 16 Fahrer ≥ 3 Jahre über ihr Ende. `poolKarriereEnden()`: gleiche Staffel (0,62 / 0,83 / 0,97), erst nach dem echten Ende, ohne Erfolgsdämpfung. Pool-Geister je Saison (Start 1966, 2 × 6): 6,3 → 0,8; Start 1952 2,0; Start 1985 0,3.
- **Fehler behoben: Abgänge in den Pool ohne Eintrag.** Ghost-Sweep, „Privatier ohne reale Meldung“, `releaseGridFillers` und `pruneZeroEntryDrivers` laufen nach dem Archivieren und schrieben nichts. Abgänge ohne Eintrag im Archiv: Start 1966 71 von 116 (61 %), Start 1952 46 von 140 (33 %), fast nur Privatiers. Jetzt `contract_expired` im eben archivierten Jahr („nicht verlängert · Privatier, keine Meldung für 1967“): 0 % / 1 % / 2 % (Start 1985). Rest: Wege über `vertretungen.js` und das Indy/GP-Aufräumen, selten.
- **Anzeige: Ersatz nach Todesfall stand doppelt.** Flockhart (Spieltod Portugal 1959) — „González ersetzt Flockhart, Runde 7“ und „Vanwall → BRM, abgeworben Runde 9, ersetzt Flockhart“. Jetzt eine Zeile mit „von Vanwall abgeworben“, ebenso bei Entlassung.
- **Beobachtung, nicht behoben: Rookies zu früh erfolgreich.** Nutzerstand 1980, Rookie-Saisons mit Podium (ohne Indy 500): 1950er 10,9 % (20/183) gegen real 7,6 % (18/236), 1960er 14,0 % (17/121) gegen 4,4 % (6/135), 1970er 15,8 % (18/114) gegen 5,3 % (7/133). Podium im Team der unteren Tabellenhälfte: 5 gegen real 2 (Donohue 1971, Follmer 1973). Ein Spielverlauf, mit mehreren Sims zu bestätigen. ⚠ „Rookie“ = erste Saison mit Start im Spiel bzw. in der F1DB.
- `ticker-paritaet --alle 40` erfüllt.

### 22.12.2026: Dev-Modus im Fahrer-Steckbrief (`dev-modus.js`, eingebaut)

Sheet: „nur für Index: Dev-Modus … Bewertung und Ansehen der aktuellen Saison und Vertragslänge aktueller Vertrag beliebig
manipulierbar“, je mit Hinweis. Nutzer 22.12.2026: Hinweis = Erklärtext am Eingabefeld **und** Vermerk „🛠 Dev“ am Wert;
Bewertung bleibt bis Saisonende fest.

- **Erkennung ohne manage-v-Eingriff:** `IST_ENTWICKLUNG` = es gibt ein `<script src="data/…">`. manage-v inliniert alle
  data-Dateien, der Monolith v0.9.21.123 hat 0 solche Tags. `sim-core.js` liefert für `querySelector` ein Schein-Element →
  zusätzlich `getAttribute('src')` prüfen, sonst wäre der Dev-Modus dort „an“ (harmlos, aber falsch).
- **Bewertung:** Eine Stelle reicht — `evaluateDriverPerformance` (22 Aufrufer: Steckbrief, Vertragsstatus, Markt,
  `updateDriverCareerScores`, `prepareSeasonEndSnapshot`). `skalierteBeurteilung` hat sonst nur Ansehen (eigener Saisonwert)
  und Archiv-Nachrechnung als Aufrufer. Grenze: vor dem ersten Wochenende liefert die Funktion `null` (keine Rennen), der
  gesetzte Wert greift erst danach — steht im Erklärtext.
- **Ansehen/Vertrag** werden direkt gesetzt; der Vermerk gilt, solange `reputation`/`contractEnd` gleich dem gesetzten Wert
  ist (Saisonende-EMA bzw. Vertragslogik beendet ihn von selbst). „Zurück“ stellt den alten Wert nur her, solange das Spiel
  ihn nicht weitergeschrieben hat.
- Test 2025_R8 (Pérez): Bewertung 50 → 88 in `evaluateDriverPerformance`, `saisonBewertung` und Saisonende-Score; Ansehen
  64 → 15, Vertrag 2025 → 2029; 8 Vermerke (5 Anzeigen + 3 in der Karte); Zurücksetzen stellt 50/64/2025 her; Eingaben
  140 bzw. Vorjahr abgewiesen; pageerror 0. `ticker-paritaet.js --alle 40`: erfüllt.

### 21.12.2026 (6): Pace-Abbau im Alter zu früh, zu steil, für alle gleich (`alter-abbau-dauerlauf.js`, eingebaut)
Nutzer (500-Saisons-Stand 2024–2523): ältester generierter Weltmeister 32/33, kaum Karrieren über 15 Jahre, „ab einem Alter baut jeder ab".
**Real (PACE_RATINGS 1980–2025, Pace-Δ zum Folgejahr, nur wer weiterfährt):** 26–28 ±0 · 29–31 −1,1 · 32–34 −1,1 · 35–37 −1,4 · 38+ −4,1. Weltmeister-Alter P10/P50/P90/Max 24/30/35/39. Karrieren (Debüt 1980–2005) ≥ 15 Saisons 6,3 %, Spitze (Peak ≥ P90) Alter in der letzten Saison P50 38, Max 43.
**500-Saisons-Stand (ab 2060):** 29–31 **−3,6** · 32–34 **−7,1** · 35–37 −6,6; Spitzenfahrer verlieren von 29 bis 35 Ø 31 Punkte zum eigenen Peak. Weltmeister 25/28/31/**33**, ≥ 15 Saisons **0,8 %**, Spitze letzte Saison P50 34, Max 38. Abgänge ab 32: 221 Entlassungen, 17 Alters-Rücktritte — sie gehen, weil sie zu langsam sind, nicht wegen des Alters.
**Ursache:** `ageDeclineRate` setzte am Ära-Median `ERA_RETIREMENT_AGE` + 1 ein (Zukunft: 29) — dem rechtszensierten Wert, den Rücktritt und `_noRenew` seit 10.10.2026 um `ERA_ALTERSKURVE_SPAETER` (+4 ab 2015) verschoben bekamen, der Pace-Abbau nicht. Anstieg 1,1 je Jahr über dem Einsatz kam zum Karriere-Verfall (2,2/Jahr ab Karrierejahr 5) hinzu. Jeder Fahrer mit derselben Uhr.
**Eingebaut:** Einsatz + `ERA_ALTERSKURVE_SPAETER`; `biologischeUhr(driver)` — fester Versatz je Fahrer (Hash von histId/ID/Name, Dreieck ±3 Jahre); `AGE_DECLINE_SLOPE` 1,1 → 0,4.
`alter-abbau-dauerlauf.js 2025 120 2045`, je 2–4 Läufe (Spanne), Δ alle 29–31 / 32–34 / 35–37 / 38+ · Weltmeister P50/P90/Max · ≥ 15 Saisons · Spitze letzte Saison P50/Max:
| Stand | Δ | Weltmeister | ≥ 15 | Spitze Ende |
|---|---|---|---|---|
| vorher (4 Läufe) | −3,6 / −7,1 / −6 bis −9 / – | 28 / 30–31 / 32–33 | 0,8–1,4 % | 34–35 / 37–38 |
| Einsatz + Uhr, Anstieg 1,1 (4) | −1,5 / −3,4 / −5,6 / −4 bis −7 | 28 / 30–32 / 33–34 | 3,2–5,7 % | 36–37 / 39–43 |
| Anstieg 0,6 (2) | −1,5 / −2,9 / −4,2 / −5,4 | 29 / 32 / 34–35 | 4,3–4,9 % | 36–37 / 40–42 |
| **Anstieg 0,4 (2, eingebaut)** | −1,6 / −2,6 / −3,6 / −4,2 | 27–28 / 31–32 / 34–37 | 5,1–6,7 % | 36–37 / 40–44 |
| real | −1,1 / −1,1 / −1,4 / −4,1 | 30 / 35 / 39 | 6,3 % | 38 / 43 |
- **Rest-Abstand mit Anstieg 0,4:** 32–37 um 1,5–2 Punkte/Jahr zu steil, Weltmeister P90 31–32 statt 35. Den Boden setzt der altersunabhängige Karriere-Verfall `PACE_CAREER_DECLINE` 2,2 (Anstieg 0,6 → 0,4 bringt bei 32–34 nur noch 0,3).
- **Karriere-Verfall 2,2 → 1,0 (Nutzer: „das noch angehen", eingebaut):** Dauerlauf 2025 + 120, je 2 Läufe, Δ 29–31 / 32–34 / 35–37 / 38+ · Weltmeister P10/P50/P90/Max · ≥ 15 Saisons · Spitze Ende P50/Max:
  | Verfall | Δ | Weltmeister | ≥ 15 | Spitze Ende |
  |---|---|---|---|---|
  | 2,2 | −1,6 / −2,6 / −3,6 / −4,2 | 24–26 / 27–28 / 31–32 / 34–37 | 5,1–6,7 % | 36–37 / 40–44 |
  | 1,5 | −1,0 / −2,0 / −2,9 / −3,9 | 25 / 29 / 32–33 / 33–36 | 7,5–9,8 % | 37–38 / 42–43 |
  | **1,0** | −0,6 / −1,5 / −2,4 / −3,5 | 25–26 / 29–30 / 34 / 36–38 | 8,2–9,3 % | 37–38 / 42–43 |
  | real | −1,1 / −1,1 / −1,4 / −4,1 | 24 / 30 / 35 / 39 | 6,3 % | 38 / 43 |
  `karriere-peak-sim.js 1980 90` (je 2 Läufe, n 43–57 Karrieren): Pace je Karrierejahr 6 → 10 in % des Peaks mit 2,2 100 → 89, mit 1,0 100 → 96, **real 94 → 90** (je −4 Punkte bei 1,0 und real). „Abbau nach dem Zenit" 1,33–1,45 → 0,69–0,75 /Jahr (real 2,95 — Regression zur Mitte, s. o.). Sieg in der letzten Saison 3,8–5,3 → 7,0–16,7 % (real 8,4), Formstand am Ende 23–28 → 25–33 % (real 22). Der Code-Kommentar „1,5 in jeder Kennzahl schlechter" stammt vom alten Altersabbau und gilt nicht mehr.
  **Inflation?** Feld-Pace je 20 Jahre über 200 Saisons (2 Läufe je Variante): 2,2 Ø 76–80 / Top 5 88–94, 1,0 Ø 78–82 / Top 5 89–95 — Niveau ~2 Punkte höher, kein Davonlaufen. `karriere-peak-sim` meldet Drift 1980er → 2060er +1,0/+2,2 (2,2) und +3,6/+4,4 (1,0).
  Historisch (Einzelläufe mit 1,0): ab 1980 Δ −1,2 / −2,3 / −1,9 / −1,7, Weltmeister 25/29/36/39; ab 1950 −0,3 / −1,1 / −2,2 / −1,8, Weltmeister 24/31/36/44. Reale Fahrer nach dem Datenende: Verstappen 96 (28) → 84 (37), Russell 97 (27) → 84 (37).
  ⚠ Rest: 35–37 noch ~1 Punkt/Jahr steiler als real, 29–31 jetzt etwas flacher; ≥ 15 Saisons leicht über real.
- **Historisch** (Einzelläufe, A/B Monolith v0.9.21.122 gegen Arbeitskopie): ab 1980 Δ 29–31 / 32–34 / 35–37 / 38+ −1,5/−1,5/−1,5/−5,2 → −1,7/−2,3/−2,2/−1,2, Weltmeister 28/35/39 → 30/34/38; ab 1950 −0,4/−0,9/−1,3/−3,7 → −0,1/−1,1/−2,7/−2,3, Weltmeister 30/35/48 → 31/36/47. Im Rauschen bis auf 38+ (n 15–85), dort jetzt flacher; über 40 greift weiter `ageCeiling`.
- Reale Fahrer nach dem Datenende (`pace-dauerlauf.js 2025 11 2`): Verstappen 96 (28) → 73 (37), vorher 62 mit 35 (BEFUNDE 26.11.2026). `ticker-paritaet --alle 40` erfüllt.
- **Messfalle:** Im Dauerlauf schreibt sim-core keine `GAME_STATE.history` — Weltmeister aus `driverStandings` vor `processSeasonEndEvents` nehmen. Generierte Stammfahrer gibt es erst ab ~2035 → Messung ab Start + 15.
- ⚠ Beide Seiten zählen nur, wer im Folgejahr noch fährt (Auslese: wer abbaut, fliegt) — für den Vergleich gleich, absolut zu günstig.

### 21.12.2026 (5): Alters-Rekorde ohne Zukunftssaisons (`alters-rekorde-renntag.js`)
Nutzer (500-Saisons-Stand bis 2524): bei einigen Alters-Rekorden nur reale Fahrer. **Ursache war die Rekordrechnung, nicht die Simulation:** Zukunftssaisons bekommen ihre Renntage aus `_synthRaceDates` (gleichmäßig im Monat, `_dateSynth`), und `_mkAge` verwarf jedes Rennen mit konstruiertem Tag. Jüngster/ältester **Rennsieger und Polesetter** sahen deshalb kein Rennen nach dem echten Kalender. **Weltmeister-Alter waren nie betroffen** (hängen am Entscheidungstag `titleClinch`, nicht als geschätzt markiert) — dass dort generierte Champions nur 32–33 Jahre erreichen, ist eine Frage von Abbau und Karriereende, nicht der Rechnung.
- Fix: konstruierte Renntage zählen voll, wie der feste Geburtstag erfundener Fahrer (`getDriverBirthDate`). Kein Eingriff in Spielstände; der Scan rechnet neu.
- Messung (jedes simulierte Rennen künstlich als konstruiert markiert, Quelle Simuliert): Spielstand 1978 alt Sieger 38→**0**, Pole 35→**0**, Titel 8→8; neu alle 6 Listen identisch. Spielstand 2025 neu identisch (Sieger 66, Pole 59, Titel 17). pageerror 0.
- **500-Saisons-Stand (2024–2523, Quelle Simuliert):** Einträge in den Listen alt → neu: jüngster/ältester Sieger 7 → **763** (756 davon nach 2026), Polesetter 5 → **724**, Weltmeister 215 → 215 (unverändert). Rechenzeit 17 s.
- **Beobachtung für den offenen Alters-Punkt** (gleicher Stand, nach dem Fix): ältester generierter Sieger **34 J** (Hamilton 40 J ist real, 2025), ältester Polesetter 35 J, ältester Weltmeister 33 J (Røed 2340), die nächsten vier 32 J. Jüngste: Sieger/Pole 18 J, Weltmeister 21 J. In 500 Jahren gewinnt also niemand über 34 — die Obergrenze kommt aus Abbau/Karriereende, nicht aus der Rekordrechnung.

### 21.12.2026 (4): Rekorde im Steckbrief (`rekorde-steckbrief.js`)
Knopf „🏅 Rekorde" oben rechts in Fahrer- und Team-Steckbrief (auch im Zweig „Ehemaliges Team"). Kein zweiter Rechenweg: das Fenster liest `_recordsCache` des Reiters Statistik › Rekorde, rechnet beim ersten Öffnen selbst und legt das Ergebnis dort ab.
- **Rekord** = Platz 1 einer Liste (geteilt markiert, negative mit 👎); **Platzierung** = Platz 2–10 in positiven Listen. Rang im Wettkampf-Sinn: 1 + Zahl der Einträge mit besserem Wert. Quoten mit Mindestmenge zählen nur Einträge über der Schwelle, sonst wiche der Rang von der Karte ab.
- **Ära** = je Jahrzehnt-Topf des Scans; Serien über eine Dekadengrenze stehen wie in den Karten in beiden Jahrzehnten.
- Messung: Spielstand 2025 (Quelle Alles) 8 Steckbriefe / 72 Zeilen, Spielstand 1978 (Quelle Simuliert) 10 / 110 Zeilen, je **0 Abweichungen** gegen einen unabhängig gerechneten Rang (erste Zeile gleichen Werts in der sortierten Liste). Sprung zu Statistik › Rekorde mit hervorgehobener Zeile geprüft, pageerror 0.
- **Laufende Serien** (Nutzerwunsch): nur bei Serien-Listen (Siegesserie, Punkte in Folge, Team-Siegesserie), nie bei Zählrekorden. „▶ läuft" = die Bestmarke selbst läuft noch; „▶ aktuell N seit J" = eine kürzere Serie ab 2 läuft. Nur für Aktive und nur, wenn die Quelle bis heute reicht (`_serienOffen`, wie die Karten). Gemessen: 2025 1 Kennzeichen (Gennaro, Punkte in Folge aktuell 3), 1978 3 (Lauda 2×, Tyrrell), 0 Abweichungen vom Scan. Der Fall „▶ läuft" (Bestmarke läuft) kam in beiden Spielständen bei den Testkandidaten nicht vor, die Bedingung ist dieselbe wie in den Karten.
- **Messfalle:** Ein Team ohne Spielsaison (Vanwall im Spielstand 2025) rendert über den Zweig `_ehemalig` mit eigenem Kopf — der Knopf fehlte dort zuerst. Testkandidaten deshalb immer auch aus realen Teams ziehen.
- **Negativ:** Aktive Knöpfe über `lesbareTextfarbe(--accent-main)` lieferten blasse Schrift auf Blau; die Klasse `btn-primary` ist lesbar.

### 21.12.2026 (3): Fahrer-IDs eindeutig absichern (`fahrer-ids.js`)

- **Spielstände** (11 Stände im Download-Ordner, rund 2.300 IDs der Arten gen/exp/custom/reserve): 0 IDs mit zwei Personen, 0 Namensvettern (gleicher Name, verschiedenes Geburtsjahr). Aber 98 % der IDs teilen ihre Millisekunde mit anderen, beim Saisonwechsel bis zu 39 in derselben (Spielstand 1964, 2025: 21). Eindeutig blieben sie nur durch Zufallszahl (reserve bis 1.000, gen bis 10.000) und Namenskürzel — Namensvettern und echte Fahrer mit gleichem Kürzel (JACKIE = Stewart und Oliver) teilen das Kürzel.
- **Alte Formel unter Last** (5.000 IDs in einem Rutsch): reserve mit gleichem Kürzel 3.119 doppelt, gen/exp/custom 563–577 doppelt. **Neu** (`eindeutigeFahrerId`, merkt jede vergebene ID der Sitzung plus die des geladenen Spielstands, zieht bei Kollision neu): 0. generateDriver 3.000-mal: 0. Saisonkette 1964–1970: 0 doppelte IDs, 0 IDs mit zwei Namen.
- Format unverändert (`<art>-[<kürzel>-]<ms>-<zahl>`), `_isGeneratedId` prüft nur die Art. Alte Spielstände unverändert.
- Gegenproben: `ticker-paritaet --alle 40` erfüllt, `besitzer-treue 1974` grün, `indy-500-vs-gp` grün, `saison-anzeigen`/`bewertung-archiv` (Spielstand 2025) und `pool-entlassene` 0 Fehler, `vakuum-batch --alle 5` Spearman 0,829, starkes Drittel |Δ| 3,77 Pp. (im Bereich), `notnagel-waechter` 1972/2008 je 0 erfunden.
  ⚠ Messfalle: `notnagel-waechter.js` überspringt Läufe, deren Datei in `tests/output/notnagel/` schon liegt („schon da, übersprungen“) — für eine Gegenprobe in einem leeren Arbeitsordner starten (das Ausgabeverzeichnis hängt am cwd).

### 21.12.2026 (2): Namensvettern je Namenspaket (Namenskarte, „Stärke der Pakete“)

- Neue Spalte „Voller Name doppelt“ unter „Echte Häufigkeit: 1.000 Fahrer der Ära“: erwartete Fahrer, deren Vor- UND Nachname im selben Paket schon vergeben ist. Vor- und Nachname werden je Gruppe unabhängig gezogen; Länder mit mehreren Gruppen = Summe der Gruppen.
- Summe über alle Pakete je 1.000 Fahrer (Quelle F1-Fahrer): 1950er 3,9 · 1960er 4,2 · 1970er 2,3 · 1980er 2,3 · 1990er 2,0 · 2000er 1,4 · 2010er 1,7 · 2020er 2,3 · 2030er 1,1. Spitzen in den 2020ern: Monaco 0,7 (24 Fahrer aus 29 × 33 Namen), Großbritannien 0,4 (163 Fahrer), Frankreich, Australien, Spanien, Thailand je 0,2.
- Gegenprobe Zufallsziehung (4.000 Läufe, 2020er): GBR Formel 0,442 / gezogen 0,436 · MON 0,747 / 0,711 · THA 0,167 / 0,161 · GER 0,064 / 0,057.
  ⚠ Messfalle: Das Spiel zieht keinen Nachnamen eines aktiven Fahrers erneut (`generateDriver`, `usedLastNames`) — gleichzeitig im Feld gibt es keine Namensvettern; die Spalte zählt über die ganze Ära, wie die übrigen „doppelt“-Spalten vor diesem Filter.

### 21.12.2026 (1): Konstrukteurs-Matrix im Saisonverlauf (`konstrukteurs-matrix.js`)

- Vorgabe aus dem Google-Doc (Abgleich 29.07.2026): Konstrukteurs-Matrix als Ergänzung, je Rennen nur das beste Team-Ergebnis, Warnhinweis oben. Umsetzung als Umschalter Fahrer / Konstrukteure in `renderResultsMatrix`; Rang einer Zelle: Zielankunft vor Ausfall vor DSQ vor DNS vor DNQ vor DNPQ; Tooltip nennt Fahrer und Zahl der Wagen; Reihenfolge und Punkte aus der Konstrukteurswertung, Teams ohne Wertungszeile (vor 1958) dahinter nach bestem Ergebnis.
- Gegenprobe gegen die Fahrer-Matrix: Spielstand 2025 (43 Saisons, 9232 Zellen), Spielstand 1978 (18 Saisons, 2092 Zellen), frisch 1955 und 2008 — jede Zelle steht als echtes Ergebnis in derselben Spalte, bester Platz je Rennen gleich, Punkte gleich, 0 Fehler. `saisonverlauf-matrix.js` (Spielstand 2025) unverändert 0 Fehler. Kontrast-Audit 79 Problemgruppen vorher wie nachher; der Umschalter teilt den Befund der bestehenden `btn-primary`-Reiter.
- **Fahrer-Matrix verlor Fahrer ohne jedes Ergebnis:** `activeInResults` zählte nur `res`, nicht DNS/DNQ/DNPQ/`tms`. Eppie Wietzes (1968 Kanada DNS für Matra) stand nur in der Konstrukteurs-Ansicht. Behoben; Spielstand 2025: 1145 → 1153 Fahrerzeilen, `saisonverlauf-matrix.js` in beiden Spielständen 0 Fehler. Der Test zählt solche Zellen weiter getrennt, falls die Lücke wiederkommt.
- **Team-Steckbrief nach dem letzten Rennen:** `applyTeamExits` nimmt ausgestiegene Teams am Saisonende aus `GAME_STATE.teams`, archiviert wird die Saison erst mit „Saison starten“. March 1978 (Spielstand des Nutzers, Scheckter P10 in Silverstone) galt deshalb als „Ehemaliges Team“ ohne Saison 1978. Jetzt sucht der Steckbrief auch im Kader zur Rennzeit (`saisonKader`), Titel „steigt nach 1978 aus“, Zeile „ab 1979 nicht mehr am Start“, „Vertrag bis“ zeigt „–“, wenn der Fahrer nach dem Markt nicht mehr im Team ist (vorher Scheckter „1979“). Werkzeug `team-steckbrief.js`.
- **Brawn, Toleman (Spielstand 2025) liefen als laufendes Team:** allTimeStATS führt simulierte Teams mit `isHistorical: false`; der Steckbrief zeigte dann „WM-Position –“, Team-Werte 0/0/0, leere „Fahrer 2025“. Jetzt gilt als ehemalig, wer nicht im Feld der angezeigten Saison steht (außer im Archivjahr, in dem das Team fuhr: dort bleiben die Fahrer jener Saison, statt der heutigen Werte steht „2025 nicht mehr am Start“). McLaren, Mercedes, Ferrari unverändert.

### 20.12.2026 (11): Nachfolgeteams und auslaufende Verträge (`nachfolge-vertraege.js`)

- **Annahme aus der Fix-Liste (Codelesung 12.11.2026): „Auslaufende werden bei Umbenennung nie verlängert, alle werden Free Agent“ — so nicht richtig.** Die Verlängerung fällt am Saisonende in `processTeamChanges`, noch beim alten Team und wie überall; `applyTeamSuccessions` läuft erst danach in `startNewSeason`. Ab 1984/2001/2015 (je 4 × 8 Saisons) behielten umbenannte Teams 169 von 171 Fahrern.
- **Das echte Loch:** Die Umbenennung prüfte den Vertrag ein zweites Mal und setzte die am Saisonende Unentschiedenen frei (Privatiers ohne Vertrag, Vertreter, abgelaufene Restfälle). Fahrer, die nach `processSeasonEndEvents` ohne laufenden Vertrag im Team stehen, blieben bei normalen Teams 49 von 49, bei umbenannten 0 von 6 (Beispiele: Modena bei Leyton House 1990, Gené bei Spyker 2007).
- **Fix:** Die zweite Prüfung entfällt, der Kader geht unverändert über. Nachher 1984/2001: normal 45 von 45, umbenannt 2 von 2.
- **Verlängerungsquote** (Fahrer mit Vertragsende im laufenden Jahr, ohne Privatiers; 7 Startjahre 1985–2017, je 3 × 6 Saisons, neuer Code): normal 838 von 1723 verlängert (48,6 %), umbenannt 67 von 146 (45,9 %), Unterschied 2,7 Pp. bei ±4 Pp. Stichprobenfehler — kein Nachteil messbar. Nach dem Saisonstart noch im Team: 49,7 % / 48,6 %.
- **Gegenproben:** `besitzer-treue 2019` grün, `vakuum-batch --alle 5` Spearman 0,831, Punktefahrer |Δ| 0,88, starkes Drittel |Δ| 3,30 Pp. (im Bereich früherer Läufe), `ticker-paritaet --alle 40` erfüllt, `indy-500-vs-gp` grün.
- **Stroll und Privatier-Status** (Fix-Liste): 6 × 10 Saisons ab 2019, Stroll zu jedem Saisonbeginn und -ende bei Racing Point bzw. Aston Martin, nie Privatier (0 von 120). Privatier wird nur, wer als Heimrennen-Melder geführt ist (Stroll nicht) oder ohne Team geholt wird. Ohne Team war er nur durch die Lücke bei der Umbenennung (v0.9.21.117 geschlossen).
  ⚠ Messfalle: 12 von 24 Prüfungen zu Racing-Point-Zeiten zeigen `_lifetimeContract` noch nicht gesetzt (Saisonbeginn 2019). Harmlos, der Schutz greift über LOYAL_OWNER_DRIVERS.

### 20.12.2026 (10): Besitzer-Fahrer verloren ihr eigenes Team (`besitzer-treue.js`)

- **Anlass:** Spielstand des Nutzers, John Surtees wechselte 1974 in Rennen 3 von Surtees zu Lola (Wechsel in der Saison). Nutzer: „prüfe auch die anderen“.
- **Vorher**, je 10 × 8 Saisons, Rennen mit eigenem Team und aktivem Besitzer / für fremdes Team / nicht mehr im eigenen Team: 1962 828 / 14 / 4 · 1966 1082 / 12 / 8 · 1970 1872 / 49 / 117 · 1974 1721 / 70 / 228 · 2019 1734 / 0 / 21. Betroffen u. a. Brabham, Surtees, Oliver, Fittipaldi, Stroll.
- **Ursachen** (Beobachter auf `.team` jedes Besitzers, Aufrufkette): `processMidSeasonDismissals` (häufigste, danach oft der Rest der Saison draußen), `acquireSeatDriver` (Abwerben mitten in der Saison: nach Entlassung, Verletzung, Tod, leerem Cockpit; geschützt war der Besitzer nur im Winter), `processTeamChanges` (Abwerbe-Deal am Saisonende), `applyTeamSuccessions` (Lebenszeitvertrag hat `contractEnd = null` und galt als ausgelaufen: Stroll 2021), Wechsel in der Saison (`_bewegungsFahrer`, `_verdraengbar`, Debütanten-Pause).
- **Nachher:** alle fünf Startjahre 0 / 0. Übrig, beide gewollt: Team steigt aus (`applyTeamExits`), und Brabham 1962 startet bei Lotus (real ebenso, eigenes Auto erst ab Saisonmitte). „Im eigenen Team, laut Meldeplan nicht gemeldet“ (26–78 je Lauf) ist Teilzeit nach realem Plan, kein Bruch.
- **Daten:** `'shadow': 'jackie-oliver'` aus LOYAL_OWNER_DRIVERS entfernt — Shadow gehörte Don Nichols, Oliver fuhr 1974–76 kein Rennen (F1DB: 1973 und 1977 Shadow) und war im Spiel trotzdem fest an Shadow gebunden.
- **Gegenproben:** `vakuum-batch --alle 5` alt / neu: Spearman 0,823 / 0,825, Punktefahrer |Δ| 1,15 / 1,29, starkes Drittel |Δ| 3,97 / 4,57 Pp. (Bereich früherer Läufe 3,17–4,57); `ticker-paritaet --alle 40` erfüllt; `indy-500-vs-gp` grün.
  ⚠ Messfalle: `saison-anzeigen.js` mit einem Spielstand NACH dem letzten Saisonrennen meldet 4 Fehler (Titel „Off-Season“, keine Meldeliste, „Ersetzt“ aus Winter-Verlängerungen) — auch mit dem alten Stand; das Werkzeug braucht einen Stand mitten in der Saison.
  ⚠ Messfalle: `.team`-Beobachter am Objekt gehen beim Saisonwechsel verloren (Fahrer werden kopiert), je Rennen neu setzen.

### 20.12.2026 (9): Rost — Konstanz-Anteil bleibt 0,6, Abbau nach gefahrenen Kilometern (`rost-nascar.js`, `rost-km.js`, `rost-spiel.js`)

- **Konstanz-Anteil 0,6 bleibt.** NASCAR-Gegenprobe, Ausreißer in den ersten 8 Rennen nach > 12 Monaten Pause gegen Durchfahrer gleicher Erfahrung: ab 1949 +2,8 ±2,4 %-Punkte (n 176), ab 1972 +10,6 ±3,6 (n 69). Nur Unfälle: −1,2 ±1,8 / +2,0 ±2,9, also kein Anstieg. ⚠ Messfalle: „im Ziel ≥ 25 Perzentilpunkte zu schlecht“ steigt schon durch den Pace-Verlust allein, der Ausreißer-Wert ist kein reiner Konstanz-Wert. 0,6 heißt bei Ø 2 Pace Rost nur rund 0,7 Ausreißer-%-Punkte (F1DB-Skala); ob 0 oder 0,6 stimmt, können weder F1 (±2–4) noch NASCAR (±2–3) entscheiden.
- **Kilometer statt Rennen: real nicht entscheidbar.** 97 F1-Rückkehrer nach > 12 Monaten, 2224 Quali-Vergleiche mit dem Teamkollegen: weder Rennen noch Kilometer erklären über ihre Basis hinaus etwas (≤ 0,1 ‰ der Streuung, jede Abbau-Länge 4–30 Rennen gleich gut). Der Umbau ist eine Plausibilitäts-Entscheidung, kein Messergebnis.
- **Reale km je gestartetem Wochenende** (Rennen + Training/Quali): 1950er 282 + ? · 60er 253 + ? · 70er 218 + ? · 80er 198 + ? · 90er 213 + 276 · 2000er 247 + 319 · 2010er 269 + 410 · 2020er 277 + 379. ⚠ Trainingsrunden stehen in der F1DB erst ab ~1992; davor im Spiel 260 km als Annahme. Ausfälle fahren real 34–40 % der Renndistanz (alle Jahrzehnte).
- **Eingebaut:** 550 km = ein Durchschnitts-Wochenende, 14 davon (7 700 km) bis der Rost weg ist. Ausfall zählt Training + 38 % der Distanz (fester Anteil, die Ausfallrunde des Tickers ist nur Darstellung), DNQ/DNS nur das Training, DNPQ 80 km. **Pausen-Uhr:** Ein Start stellt sie ganz zurück (auch bei Ausfall, so ist real gemessen), DNQ/DNS/DNPQ nur anteilig nach km (47 % bzw. 15 % der Pause weg, Nutzer-Einwand; Anteil ist Annahme). Ist der Rost dieser Pause schon gesetzt, ganz zurück, sonst zählte sie doppelt.
- **Fehler behoben: Rost-Rest ging dauerhaft verloren.** Kam die zweite Pause vor dem Ende des Abbaus, überschrieb `rostPruefen` den offenen Rest, die Pace kam nie zurück. Alte Version, 120 Saisons ab 1955: 92 Fälle zu Ø 2,2 Pace (1975: 4, 1995: 2, 2010: 0), neu 0. Der Rest geht jetzt in den neuen Rost ein, zusammen höchstens 6.
- **Fehler behoben: Rost bei Indy-Fahrern (Nutzer-Hinweis „Indy beachten, beide Seiten“).** Indy-only-Fahrer sieht das Spiel nur einmal im Jahr, real fuhren sie die ganze USAC-Saison. 1950–60, 10 Läufe, Version .115: 586 von 1379 Rost-Fällen trafen Indy-only-Fahrer, mit Kilometer-Uhr vor diesem Fix 736 von 1392. Jetzt: Indy-only nie Rost; das Indy 500 zählt für niemanden für Pause oder Abbau (wie in rost-real.js, das Indy-Starts weglässt). Alter Indy-Rost aus Spielständen baut sich beim Indy 500 weiter ab. F1-Fahrer beim Indy 500 kommen kaum vor (14–17 Meldungen in 110 Saisons). Wächter `indy-500-vs-gp.js` grün.
- **Balancing, 20 × 6 Saisons alt → neu:**

| Start | Wochenenden bis weg | offener Rost je Start, ganzes Feld | Fälle je Saison |
|---|---|---|---|
| 1955 | 15,0 → 15,8 (kleines n) | 0,170 → 0,055 Pace | 10,3 → 4,5 |
| 1975 | 16,1 → 18,9 | 0,054 → 0,055 | 3,0 → 3,1 |
| 1995 | 14,4 → 15,4 | 0,058 → 0,061 | 1,8 → 1,8 |
| 2010 | 14,1 → 11,9 | 0,016 → 0,010 | 0,9 → 0,8 |

  1995 nach Ausfallquote: ≤ 25 % Ausfälle 14,0, > 50 % 16,4 Wochenenden (vorher beide 14,0). 1955 sinken die Fälle vor allem durch den Indy-Fix. Zwischenstände 1955: Uhr bei DNQ ganz zurück 8,4 Fälle (zu großzügig), anteilige Uhr ohne Indy-Fix 12,3. Fertig abgebaut wird dort in sechs Saisons fast nie (7 bis 11 Rennen je Jahr, viele Gaststarter, Teil durch echte Jahreswerte ersetzt), das war vorher genauso. `vakuum-batch --alle 5`: Spearman 0,830 → 0,821–0,828 (vier Läufe), Punktefahrer |Δ| 0,97 → 1,06–1,17, starkes Drittel |Δ| 4,11 → 3,17–4,06 Pp., im Bereich früherer Läufe (1,03–1,28 / 3,47–4,51); ⚠ startet jedes Jahr neu und enthält kaum Rost. `ticker-paritaet --alle 40` erfüllt.
  ⚠ Messfalle: Beim Saisonwechsel werden Fahrer kopiert; am Objekt verfolgt endet jede Rost-Spur im November. Über `histId`/`id` verfolgen.

### 20.12.2026 (8): Rost ohne Erfahrungs-Dämpfung (Nutzer-Entscheidung, `rost-spiel.js`, `vakuum-batch.js`)
- **Geändert:** Faktor 0,75 (31–100 Starts) / 0,5 (> 100) in `rostPruefen` entfällt, alle Fahrer −2,0 Pace je Pausenjahr über 12 Monate, max 6. Begründung 29.11.2026 (C), am 20.12.2026 erneut gelaufen: > 100 Starts +0,28 ±0,23 % (n 10) gegen ≤ 30 Starts +0,15 ±0,22 % (n 22), Basis vor der Pause. Belegt ist nur, dass keine Dämpfung messbar ist, nicht, dass es keine gibt.
- **Alt → neu, 5 × 8 Saisons:** Rost je Fall im Schnitt 1955 2,30 → 2,34 · 1975 2,40 → 2,24 · 1995 2,46 → 2,25 · 2010 1,79 → 1,96; Fälle je Saison 9,1 → 9,4 · 3,1 → 3,4 · 1,7 → 2,1 · 1,1 → 1,1. Der Schnitt bewegt sich kaum: die meisten Rückkehrer haben wenige Starts, und kurze Pausen Erfahrener liegen jetzt über der Schwelle 0,5 und zählen als kleine Fälle mit.
- **Balancing** (`vakuum-batch --alle 5`): Spearman 0,829 → 0,832, starkes Drittel |Δ| 4,20 → 3,79 Pp. Im Rauschen. ⚠ Das Werkzeug startet jedes Jahr neu und enthält deshalb kaum Rost-Fälle; es zeigt nur, dass sonst nichts verrutscht ist.

- **Gegenprobe NASCAR Cup** (`rost-nascar.js`, 101 495 Starts 1949–2026, Pause = kein Rennen in Cup, Xfinity und Trucks; Nutzer-Idee, weil die F1 nur 10 Rückkehrer > 100 Starts hat). Verlust in den ersten 8 Rennen nach > 12 Monaten, Fahrer und Auto per Modell getrennt, minus gleich erfahrene Durchfahrer über dieselbe Zeit, in Perzentilpunkten des Felds:

| Starts davor | Startplatz 1949+ | Startplatz 1972+ | Ergebnis im Ziel 1949+ |
|---|---|---|---|
| ≤ 30 | +6,8 ±1,0 (n 237) | +7,7 ±1,3 (94) | +8,9 ±1,9 (75) |
| 31–100 | +5,7 ±1,6 (65) | +9,8 ±2,4 (28) | +2,7 ±1,7 (38) |
| > 100 | +7,8 ±2,7 (31) | +9,5 ±3,1 (21) | +8,1 ±2,9 (21) |

  Erfahrene verlieren so viel wie Neulinge; mit dem alten Faktor 0,5 wären ~3,4 statt 7,8 zu erwarten (1,6 SE; Ergebnis ab 1972 3,2 SE). Entscheidung gestützt, aber nicht bewiesen.
  ⚠ Messfallen: (1) Ohne Durchfahrer-Vergleich sieht es aus, als rosteten Erfahrene dreimal so stark (+8,7 gegen +2,8): Neulinge verbessern sich in der Zeit von selbst, Alte werden langsamer. (2) Basis NACH der Rückkehr: kein Rost messbar (> 100 Starts −2,6 ±2,8, n 7), also auch keine Erholung belegt; ein Teil des Verlusts kann Alter oder Autowahl sein. (3) Im selben Team bleiben nur 39 von 1220 Rückkehrern. Die Höhe ist deshalb nicht auf Pace-Punkte übertragbar, nur der Vergleich der Gruppen.

### 20.12.2026 (7): Off-Season-Fenster, Entlassene, Potenzial (`saison-anzeigen.js`)
- **Off-Season-Fenster war während der Saison leer:** `startNewSeason()` leert `seasonTransfers`, das Fenster las sie trotzdem. Der Winter steht dann im Archiv der Vorsaison (Stand 2025 R8: live 0 Einträge, Archiv 2024: 13). Nach dem letzten Rennen war außerdem der Titel ein Jahr zu früh.
- **Archiv-Meldeliste nannte Fahrer bei Teams, für die sie nicht gemeldet waren:** 9 von 1236 Einträgen (Stand 2025), 10 von 825 (Stand 2008), z. B. Verstappen 2022 bei Red Bull (fuhr McLaren). `drivers[].team` ist teils schon vom Wintermarkt; Wahrheit sind `res[].tmn` und `tms`. Danach 0.
- **Potenzial-Strich:** stand bei jeder Saison mit Pace = Potenzial, auch im Altersabbau ohne Kennzeichnung. Im Stand 2025 sank die Pace 482-mal, in 125 Fällen war das gespeicherte Potenzial danach gleich der Pace, sonst liegt es darüber, ohne dass noch Reserve besteht. Deshalb ✓ / ↘ / +N statt Strich.
- **Nicht betroffen:** in Archivsaisons fehlte kein Entlassener (0 von 1145 Fahrern mit Rennen); die Lücke bestand nur in der laufenden Saison.

### 20.12.2026 (6): Archivjahre zeigten die Bewertung der laufenden Saison (`bewertung-archiv.js`)
- **Befund** (Nutzerstand 2025, R8, 43 Saisons): die Meldeliste fragte für jedes Jahr `evaluateDriverPerformance` ab, also die laufende Saison. 2022: 0 richtig, 14 falsch, 11 fehlten; 1994: 32 von 35 fehlten. Gespeichert waren die Werte in `careerScores`.
- **Fix:** `saisonBewertung(d, jahr, archiv)`. Danach 1111 gespeicherte Werte richtig, 96 nachgerechnet, 29 leer (alle ohne einen Start).
- **Nachrechnung aus den archivierten Rennen** (`archivBewertung`, gleiche Formel) gegen 1103 gespeicherte Werte: Mittel −0,4, Betrag Median 0, 90 % ≤ 4. Klassik-Ära (Start 1975, drei Saisons je Lauf, n 131–159) 90 % ≤ 9 bis ≤ 26, vermutlich weil dort mehr als zwei Fahrer je Team fahren.
- **Team-Steckbrief** zeigte aus einem Archivjahr heraus Fahrer und Punkte der laufenden Saison (Haas aus 2023: Pérez und Gennaro statt Pérez und Aitken). Jetzt die Saison des angesehenen Jahres; Punktsumme der Fahrer = Wertung in 319 von 319 Team-Saisons.
- **Nicht bestätigt: „ersetzter Fahrer fährt als Geist weiter“.** Im Stand fuhr Aitken alle 22 Rennen 2023 und keins 2024, Gennaro alle 24 Rennen 2024. Er war 2023 für 2024 eingeplant, nicht sofort zugewiesen. Beide Wege ab dem Stand 2023 R0 nachgespielt, dazu 6 Sofort-Zuweisungen: 0 Rennen des Ersetzten danach.
- **Nebenbefund Sofort-Zuweisung:** der Ersetzte bekam den Status `reserve` und war für jedes Team dauerhaft gesperrt, dazu eine leere Teamzeile in der Matrix. Jetzt freier Fahrer; Altstände werden beim Laden freigegeben.
- **Steckbrief Ehemaliger** (v0.9.21.113): die letzte Bewertung stand unter dem laufenden Jahr (Aitken „Saison 2025: 31“, Wert aus 2023) und zählte damit doppelt im Karriere-Schnitt. Ursache: `driver.seasonScore` bleibt nach dem Karriereende stehen; zum Anzeigen nur `saisonBewertung()` verwenden.

### 20.12.2026 (5): In der Saison Entlassene fehlten in der Pool-Liste (`pool-entlassene.js`)
- **Befund** (Nutzerstand 2022, R22): vier Entlassene (Gennaro, Mazepin, Nissany, Mason) standen ohne Team in `GAME_STATE.drivers`, aber nicht in `reservePool`. Die Liste zeigte 121 statt 125 Fahrer.
  Der Markt kannte sie, erst `startNewSeason` legt sie in den Pool (Stand 2023, R0: Gennaro Platz 3 der Free Agents). Betroffen waren alle Entlassenen, nicht nur generierte.
- **Fix in der Anzeige:** `poolMitFreien()` / `poolFahrer()` lesen beide Quellen, kein doppelter Datensatz. Zuweisen, Einplanen und Entfernen kennen sie ebenfalls.
- **Nebenbefund:** Eine Einplanung für die nächste Saison verfiel still, wenn ein anderes Team den Fahrer vorher als Ersatz holte (Start 1965: 1 von 6 Läufen mit Ersatzeinsatz). Jetzt wechselt er wie eingeplant.
- **Archivlücke im selben Spielverlauf:** 1986, 2008 und 2012 ohne `_seasonEndSnapshot` archiviert, der Kader steht dort auf dem Stand nach der Winterpause; 2008 fehlte Super Aguri, 2012 HRT in `teams`. Ursache behoben, siehe (3).

### 20.12.2026 (4): Reale Ausfälle in historischen Saisons und beim Spielstart (`ausfaelle-real.js`)
- **Daten:** `data/ausfaelle-real.js`, 157 Fälle (71 Todesfälle), 100 mit Vertreter. Wer ausfiel: Nutzer-Sheet und `fatal-accidents.js`; wann und durch wen vertreten: F1DB-Meldungen.
- **Einzeln recherchiert** (`HAND` im Build-Skript, mit Quellen): Fangio 1952, Moss 1962, Mairesse 1968, Irwin 1968, Purley 1977, Streiff 1989, Villeneuve 1997, Kubica 2011. Vor 1960 ist das Sheet lückenhaft.
- **Messfalle F1DB-Lücke:** Wer eine ganze Saison ausfiel, hat dort keine Meldung. „Keine Lücke gefunden“ heißt dann nicht „nicht ausgefallen“ (Fangio 1952 fehlte R3–R8 nach dem Genickbruch in Monza).
- **Widerspruch der Quellen:** Das Datum von Fangios Unfall steht bei Wikipedia als 08.06.1952, eine Bildunterschrift in Motor Sport nennt September. Das Rennen selbst war am 8. Juni. Einen direkten Ersatzmann nennt keine Quelle.
- **Anzeige geprüft:** alle 157 Fälle in der Ereignis-Karte, 151 davon mit Meldung auch in der Meldeliste, 171 Vertreter mit V.
- **Übernahme in die erste Saison:** betrifft nur Fahrer, deren reale Rückkehr nach R1 des Startjahrs liegt (geprüft: Start 1965, 1966, 1979, 1981, 1995). Je 4 Läufe: 0 Einsätze vor der Rückkehr.
  Wer real nie zurückkam, steht ohnehin weder im Feld noch im Pool.
- **Meldungen des Verletzten über die Saison** (je 12 Starts, mit / ohne Übernahme): Arundell 1966 im Mittel 4,7 / 4,0, Jabouille 1981 5,2 / 5,3. Kein Verlust erkennbar. Nur 3 Läufe zeigten scheinbar einen Rückgang, das war Streuung.
- **Messfalle Vertreter:** „erste Meldung im Team erst in der Lücke“ übersieht Rückkehrer wie Lehto für Schumacher 1994. Maßgeblich ist, wer im Rennen davor nicht gemeldet war.
  F1DB führt manche Vertreter in dieser Runde als Testfahrer (Vettel für Kubica 2007), dann fehlt der Rennstall im Eintrag.

### 20.12.2026 (3): Teilsaisons als Block, Ausstieg mitten in der Saison (`teilsaison-block.js`)
- **Real (F1DB, TEAM_PRESENCE):** Ab 1980 sind nur 2 von 48 Teilsaisons über das Jahr verstreut, sonst ein Block am Anfang, in der Mitte oder am Ende.
  1950er 23 verstreut und 37 einzelne Rennen, 1960er 19 und 26, 1970er gemischt (16 verstreut, 11 einzeln, 34 Block oder fast Block).
- **Vorher:** Das Spiel würfelte nur die Zahl der Rennen. Super Aguri 2008 (real R1–4) fuhr im Nutzerstand Melbourne, Bahrain, Istanbul und Fuji.
- **Jetzt:** ab 1980 (1970er ab 3 Rennen) nur zwischen dem real ersten und letzten Rennen. Wer real aufgab, gibt auch im Spiel auf, die Fahrer werden frei. 100 Läufe (1990, 1992, 1995, 2002, 2008): 0 Verstöße.
- **Leck beim Bau:** In 1 von 3 Läufen fuhr das Team nach dem Ausstieg weiter. Die auslösende Stelle ist nicht nachgewiesen, vermutlich ein zurückkehrender Verletzter.
  Seither bekommt ein ausgestiegenes Team keinen Fahrer mehr (`acquireSeatDriver`), und Verletzte verlieren die Bindung.
- **Falsches Team in der Wertung nach Saisonende:** Nach dem Wintermarkt las die Anzeige den neuen Kader (Gennaro 2008 bei Ferrari, Super Aguri ohne Fahrer). Quelle ist jetzt der Saisonende-Stand (`saisonKader`).
- **Zweite Wurzel:** Startet die neue Saison ohne Saisonende-Fenster, fehlte dieser Stand. Archiviert wurde der neue Kader, Super Aguri fehlte ganz und die Fahrerspalte 2008 blieb leer.
  `startNewSeason` legt den Stand jetzt selbst an. Schon so archivierte Saisons löst die Anzeige über die Wertungszeilen auf. Geprüft am Nutzerstand 2008 auf beiden Wegen.
- **Indy-Wächter:** `indy-500-vs-gp.js` schlägt 1955 gelegentlich an (30 statt 33±2 Starter). Unter 31 Starter: 11 von 120 Läufen neu, 8 von 120 im alten Stand, also Streuung.

### 20.12.2026 (2): Saisonverlauf-Matrix mit Teamzeilen und Rundennummern (`saisonverlauf-matrix.js`)
- **Umbau:** Fahrer mit mehreren Teams lassen sich aufklappen wie im Steckbrief. Das Team je Rennen kommt aus dem Ergebnis, bei DNQ/DNPQ/DNS aus `race.tms`.
  Schlüssel ist der kleingeschriebene Teamname: `tms` kennt nur Namen, archivierte Ergebnisse tragen keine Team-ID.
- **Geprüft:** Archive dreier Nutzer-Spielstände (1964, 2003, 2008) mit 2291 Fahrerzeilen, davon 157 mit mehreren Teams, dazu laufende Saisons 1953, 1974, 1992, 2008 und 2026: 0 Fehler.
- **Runde = Platz im Kalender,** nicht laufende Nummer. Bis v0.9.21.110 fehlte 1950–60 das Indy 500 in historischen Saisons, weil `buildHistoricalYearData` es aus den Ergebnissen nahm.
  Die Matrix liest es jetzt aus `indyResults`, Konstrukteurswertung und Schnitte bleiben ohne Indy.
- **Mitwandernder Kopf:** `sticky` klebt nicht im waagerecht scrollenden Kasten. Eine Kopie der Kopfzeile liegt deshalb in einem eigenen Streifen davor (`matrixKopfEinrichten`), Versatz 0 px bei 1300 und 390 px.
- **Messfalle:** `simulateNextRace()` öffnet ohne gespeicherten Rennmodus nur das Auswahlfenster und fährt kein Rennen („keine Matrix“). Im Test `simulateSeasonRaces()` nehmen.
- **Überstand bei 390 px:** Ursache war die Klasse `overflow-x-auto`, für die es keine Stilregel gibt. In der Matrix behoben (`.mx-rumpf`), andere Tabellen nutzen die Klasse weiter.

### 20.12.2026: Drei Off-Season-Fenster gegen das echte Feld (`offseason-abgleich.js`)
- **Anlass:** Nutzer: Mansell „cockpitlos → Lotus“ statt McLaren → Lotus, und ob die drei Fenster noch Fehler haben. Verglichen mit dem Feld nach
  „Saison starten“ (Nutzer-Spielstand 2003, dazu ab 1953, 1966, 1970, 1985, 1986, 2025/26, je 3–5 Saisons).
- **Ursache der meisten Fehler:** Jedes Fenster las die Transferliste Zeile für Zeile. Folge: ein Fahrer doppelt (→ Free Agent, → Red Bull),
  „verlässt F1“ bei Fahrern im Reserve-Pool, Opfer eines Teamausstiegs nur in Fenster 1, Verletzungsende als „❓“.
- **Fix:** `winterBewegungen()` liefert einen Endstand je Fahrer, Ziel ist sein tatsächliches Team nach dem Markt. Fenster 2 und 3 zeigen dieselben
  Gruppen, Fenster 1 eine Zeile je Fahrer mit dem gespeicherten Grund. Stichprobe Fenster 2: 395 Zeilen, 0 Fahrer doppelt.
- **Messfalle `starts`:** Bei Pool-Fahrern ein Vorgabewert (60), auch ohne einen F1-Start. Debüt/Rückkehr daher über `allTimeStATS.races` und `f1DebutYear`.
- **Grenze, kein Fehler:** Feldfüller, Privatiers, Fahrer neuer Teams und einzelne Wechsel trotz Vertrag entstehen erst in `startNewSeason`.
- **Nutzer-Spielstand repariert** (auf Wunsch, als Kopie, nur `transfers` archivierter Saisons, Einträge tragen `nachgetragen`): 11 Verlängerungen,
  die nie galten, 24 Verpflichtungen ohne Start, 83 fehlende Bewegungen, 53 fehlende Herkunftsteams. Sitze und Ergebnisse unverändert.

### 19.12.2026 (4): Verlängert, aber woanders gefahren (`verlaengerung-widerspruch.js`)
- **Anlass:** Nutzer-Spielstand 2003: Kumar Reddy „verlängert bei Ferrari bis 2003“, fährt für Jordan. Kein Sonderfall erstellter Fahrer:
  im selben Stand Mansell 1993 (McLaren → Lotus) und Wurz 2000 (BAR → Jordan).
- **Ursache:** Feste Einplanungen (`pendingAssignments`: Rückkehr nach realer Pause, von Hand, Sonderdebüt) werden erst nach allen
  Verlängerungen besetzt; das Team stellte dann still den Schwächsten frei, der Vermerk `renewal` blieb stehen. Dasselbe beim gestrichenen
  Cockpit (Team meldet nur einen Wagen), dort der weit größere Anteil.
- **Fix:** Vermerk wird gestrichen, der Verdrängte bekommt `released` mit `platzFuer` („Nicht verlängert“ bzw. bei laufendem Vertrag
  „Vertrag aufgelöst“, Platz für …). `findTeamWithSpace` zählt den eingeplanten Platz als belegt: vorher flogen eben Geholte gleich wieder raus.
- **Team der Rückkehr:** `_pauseCockpitEinplanen` verglich nur IDs. Die Team-ID überlebt Umbenennungen (Toleman → Renault: TOL, SEASON_DATA: REN),
  daher kam Alonso 2003 als Ersatz zum stärksten Top-Team Ferrari statt zu Renault. Jetzt zuerst über den Namen.
- **Zahlen** (je 5 Läufe × 20 Saisons ab 1950 / 1984 / 2026, alt → neu): Widersprüche 49 / 15 / 4 → 0 / 0 / 0 · eben geholt und verdrängt
  0 / 4 / 4 → 0 · Rückkehrer beim realen Team, wenn es das Team gibt, ab 1984 27 von 31 → 30 von 30.
- **Markt** (`markt-abgang.js 2018 18 3 --ab=2026`, 4 Läufe, vorher → nachher): weg stark 3,9 → 4,7 · mittel 15,4 → 17,0 · schwach 35,8 → 33,2 %
  · Wechselquote 25,2 → 24,6 %, alles im Bereich der Streuung zwischen den Läufen.

### 19.12.2026 (3): Wechsel in eine andere Serie war ein Abschied für immer (eingebaut)

Gemeldet vom Nutzer: erfundene Fahrer, die das Feld verlassen, kommen nicht in den Reserve-Pool. Gemessen mit `generierte-abgaenge.js`
(6 × 2025 + 15 Saisons): 89 von 118 erfundenen Abgängen landeten außerhalb des Pools, **alle 89 über `other_series`** (WEC, IndyCar, Formel E),
dazu 133 echte. Entlassene kamen schon immer in den Pool.
- **Ursache:** Die Abwanderung (11.10.2026 (3)) setzt `status 'retired'`. Damit galt sie überall als Karriereende: Ruhestandsliste (Comeback
  nur für Ex-Top-Fahrer) und Sperre über `karriereVorbeiSets`.
- **Eingebaut:** `andereSerieInPool` legt sie als Free Agent in den Pool, echte wie erfundene, und zwar NACH allen Sitzvergaben des neuen Jahres.
  Im selben Winter kann sie also niemand zurückholen, als Ersatz in der Saison oder im nächsten Winter schon.
- **Erster Versuch ohne Hürde:** kein spurloser Abgang mehr, aber 47 von 106 erfundenen kamen zurück ins Feld, Rückkehrer je Saison 0,79 → 1,66.
  Nutzer: wer in eine andere Serie wechselt, will seltener zurück.
- **Maßstab** (`rueckkehr-normal-real.js`, Stammfahrer ohne Podium, Folgejahr kein Start): zurück 1950er 4 von 17, 60er 4 von 13, 70er 4 von 18,
  80er 4 von 31, 90er 15 von 46, 2000er 10 von 36, 2010er 8 von 39. 1990–2019 zusammen 27 %, davon 55 % nach einem Jahr Pause. Enthält auch
  alle, die nur ihr Cockpit verloren; F1DB trennt die Gründe nicht.
- **Eingebaut: Interesse an der Rückkehr** (`ANDERE_SERIE_OFFEN` 20 / 10 / 5 / 3 % je Jahr, einmal offen bleibt offen). Wer nicht offen ist
  (`andereSerieGebunden`), wird von keinem Team und keinem Feldfüller geholt; von Hand zuweisen geht immer.
- **Ergebnis** (8 × 2025 + 17 Saisons): 40 von 350 zurück (11 %), 0 gegen ihren Willen. ⚠ Zu niedrig gezählt: späte Weggänge
  hatten kaum Zeit zurückzukehren. Mit mindestens 6 Saisons Nachlauf (`andere-serie-rueckkehr.js`, 20 Läufe × 2025 + 20 Saisons, 708 Weggänge):
  offen 42 %, **zurück 16 %** (115), also 39 % der Offenen. Offen im 1. Jahr (140): 49 % zurück. Offene nach Alter beim Weggang: bis 24 58 %,
  bis 27 34 %, bis 31 22 %, darüber 30 % (n 30). Nach Pace: unter 60 16 %, darüber 52–59 %. Meist ein Jahr nach dem Offenwerden (64 von 115).
- **Markt** (`markt-abgang.js 2018 18 3 --ab=2026`, 4 Läufe je Stand, alt → neu): weg stark 3,0 → 3,9 · mittel 15,7 → 15,4 · schwach
  35,4 → 35,8 % · Wechselquote 26,1 → 25,2 %. Je Saison (6 Läufe × 2 × 17 Saisons): Debütanten 4,95 → 4,63 (real ~3,3), Rückkehrer
  0,79 → 0,98, Median-Pace 73,7 → 73,5, Pool 149 → 166 Fahrer.
- **Bestehende Spielstände:** Wer vor höchstens 4 Saisons abwanderte, liegt noch in `GAME_STATE.ruhestand` und kommt beim Laden in den Pool.
  Früher Abgewanderte sind nicht mehr gespeichert. Zu alte Fahrer räumt `sanitizeReservePool` weiter aus dem Pool (Hülkenberg 41, Alonso 47).
- ⚠ **Falle:** `karriereVorbeiSets` kennt den alten Wechsel für immer. `_andereSerie` bleibt deshalb nach der Rückkehr am Fahrer (`zurueck`),
  sonst würfe `initReservePool` ihn nach einer späteren Entlassung aus dem Pool.

### 19.12.2026 (2): Erfundene „Erfahrene“ waren jünger als Rookies und unfertig (eingebaut)

`_generateDriverRoh(…, isRookie=false)`, je 3 000 Würfe, alter Stand:

| Jahr | Rookie Alter | Erfahren Alter | Erfahrener jünger als Rookie | Potenzial minus Pace: Rookie / Erfahren |
|---|---|---|---|---|
| 1954 | 35 | 29 | 98 % | 1 / 7 |
| 1970 | 30 | 30 | 46 % | 2 / 6 |
| 1984 | 27 | 30 | 14 % | 1 / 7 |
| 2024 | 22 | 29 | 0 % | 2 / 6 |

- **Ursachen:** Alter fest 26 bis 33 in jeder Ära. Als Potenzial zählte die Spitze der ganzen gezogenen Karriere, auch wenn sie vor dem
  gezogenen Karrierejahr lag. Nur 18 % hatten ihr Potenzial ausgeschöpft.
- **Neu (Nutzer 19.12.2026: erfahren heißt Potenzial ausgeschöpft):** Alter = Debütalter der Ära plus 2 bis 4 Karrierejahre, Potenzial = Pace.
  Gegenprobe echte Fahrer, Median Debüt → Karrierejahr 3 bis 5: 1950–57 32 → 35, 1958–69 28 → 30, 1970–84 27 → 30, 1985–99 25 → 28, 2000–20 22 → 26.
- **Folgestellen:** Im Pool-Nachwuchs (15 % Erfahrene) entfallen Junioren-Reifejahr und Nachwuchs-Potenzial für sie. Im Wintermarkt wurde auch
  ihr `debutYear` auf die nächste Saison gesetzt, sie galten als Neuling. Bestehende Spielstände bleiben unverändert.
- **Wirkung nach 2025** (`feld-verteilung-dauerlauf.js`, 10 Läufe × 2 Sims je Stand, ab 2042 6 Läufe, alt → neu): Median Pace 2026–30
  73,9 → 73,8 · 2031–35 74,7 → 74,4 · 2036–41 72,2 → 72,0 · 2042–47 72,4 → 72,5. Anteil ≥ 90: 16,6 → 17,4 · 16,0 → 16,2 · 10,3 → 6,5 (±1,1) ·
  8,7 → 8,1. Das Feld wird nicht schwächer, nur um 2036–41 ist die Spitze dünner (knapp über Rauschen), danach gleicht es sich aus.
- ⚠ Zwei Sims je Stand reichen für die Spitze nicht: der Anteil ≥ 90 schwankt je Lauf und Saison zwischen 0 und 32 %.

### 19.12.2026: Fahrer erstellen — Extremwerte und Namens-Sets

- **Pace 0 zählte als 70.** `simulateRace` las `driver.pace || 70`, eine gewählte 0 fiel auf den Ersatzwert. Jetzt `??`. Gemessen mit
  zwei Wagen desselben Teams, 1957, 1984, 1999 und 2024 je zweimal 60 Rennen: Pace 100 kam in 223 von 224 Rennen vor Pace 0 an, in denen
  beide das Ziel sahen. ⚠ Der mittlere Platzabstand taugt nicht als Prüfung, er hängt am Auto (einmal 9,2 gegen 6,7, sonst meist 10 gegen 2).
  In der Saisonpause heben die Altersregeln die Pace weiterhin auf mindestens 40 bis 50 an. Unter 60 verpflichtet der Markt niemanden von selbst.
- **45-Jährige verschwanden beim Laden.** `sanitizeReservePool` räumt den Pool ab Kurvenstart + 5 Jahre. Selbst erstellte Fahrer
  (id `custom-…`) sind seit 19.12.2026 dauerhaft ausgenommen. v0.9.21.107 schützte nur das Erstellungsjahr: im Nutzer-Spielstand 2001 verlor
  Kumar Reddy (46, Pace 91, Bewertung 96) Ende 2000 sein Cockpit, kam in den Pool und flog beim selben Saisonstart wegen der Altersgrenze heraus.
- **Namens-Sets:** 118 Länder mit eigenem Pool, 33 davon mit zwei bis vier Sets. Der Anteil hängt am Geburtsjahrgang: Deutsch-Türkisch steht
  bei Jahrgang 1962 auf 0 %, weil das Set erst ab 1963 zählt. Der Würfel im Fenster geht trotzdem und nennt das Jahr.
- **Alter nach Ära:** Fahrer-Saisons aus SEASON_DATA ±2 Jahre, ohne reine Indy-Fahrer: 1954 21 bis 57 Jahre (Median 35, 45 von 481 über 45),
  1965 20 bis 53 (31), 1999 20 bis 39 (28), 2024 19 bis 44 (27). Regler deshalb bis 1965 bis 55, danach bis 45.
- **Werte-Würfel nutzen die Verteilungen des Spiels:** Rookie und Erfahren laufen über `_generateDriverRoh`, Fahrerfeld zieht eine echte
  Fahrer-Saison der Ära. 3 000 Würfe je Würfel gegen die Quelle in 8 Startjahren: Mittelwerte je Feld höchstens 1,5 auseinander.
  Der Abgleich deckte zwei Fehler im Generator auf, siehe Abschnitt „19.12.2026 (2)“.
- ⚠ **Messfalle Kurz-ID:** `SEASON_DATA[j].d[i][0]` ist oft nicht der Slug. Direkt in `PACE_RATINGS` nachgeschlagen kam Pace im Median 65 und
  Konstanz 60 heraus (Platzhalter). Über HIST_NAMES aufgelöst: Pace-Median 69 bis 74, Konstanz 71 bis 82.
- ⚠ **Messfalle gleiches Rennen wiederholen:** `_wochenendAusreisser` merkt sich den schlechten Tag je Jahr und Rennen außerhalb von
  GAME_STATE. Wer `simulateRace` mit zurückgesetztem Stand wiederholt, behält ihn. Pace 100 gegen 0 ergab so einmal 8 von 14 und 11 von 15.
  Cache je Lauf leeren und Konstanz auf 100 setzen, dann 12 von 12 Läufen über 90 %.
- ⚠ **Messfalle Kontrast-Audit:** Hintergründe aus `color-mix()` meldet der Browser als `color(srgb …)`. Das Audit übersprang sie und maß
  gegen die Fläche dahinter (1,05 statt 7,36 im hellen Theme). Behoben, dazu schließt es jetzt auch nachträglich erzeugte Fenster.

## Namenspakete: was die Namenskarte sichtbar macht (20.12.2026)

Gemessen mit `tools/build-namenskarte.js` (Verteilungen rechnet die übernommene Ziehlogik aus `index.html`; Gegenprobe
200.000 Züge je Fall für USA 1970er, GER 1950er, RSA 2000er, GBR 2020er: größte Abweichung je Vorname 0,1 Prozentpunkte).

- **Ära wirkt nur in 12 von 118 Nationen:** 9 mit Jahrgangskurven (GBR, GER, ITA, FRA, USA, geliehen AUS, NZL, RSA, ZIM),
  bei SUI, SWE, CAN ändern sich nur die Gruppenanteile. Die übrigen 106 ziehen 1950 und 2030 dieselbe Verteilung.
- **CZE enthielt weibliche Nachnamen – behoben 20.12.2026:** Der Filter sperrte nur „-ová“ mit Akzent, die Rohdaten führen viele Namen ohne
  (Svobodova, Dvorakova, dazu Adjektivnamen wie Nova, Cerna). Nachnamen 708 → 651, wirksam 321 → 316; Vornamen 453 → 445 (Lenka, Nguyen …).
  ⚠ Messfalle: Die Endung allein reicht nicht, Svoboda, Smetana, Vrána und Sova sind männlich. SVK und POL: keine Fälle.
- **Stärke der Pakete** (Nachwuchs, 1.000 Fahrer je Ära, vor der Nachnamen-Sperre): doppelte Nachnamen 1950er 100, 2020er 73, doppelte Vornamen
  356 bzw. 167. 2020er: 33 der 73 kommen allein aus USA Angloamerikanisch (158 Fahrer, 291 wirksame von 1.043 Nachnamen).
  Formel gegen 400 × 100 echte Würfe für CZE, GER, QAT: höchstens 0,3 Fahrer Abweichung.
- **SUI Romandie ist flach:** 34 Nachnamen (16 im Pool, 18 im Schwanz) tragen 31 % der Züge, deshalb führen Martin und Favre vor Müller.
- **HUN:** „Müller“ steht auch als Vorname im Schwanz (Gewicht 1).

## „Besserer am Markt“: der Genannte kommt selten (02.01.2027)

Annahme (Nutzer): Wird ein Fahrer wegen eines Besseren nicht verlängert, holt das Team diesen Besseren. **Widerlegt.**
`node tests/marktgrund.js 2000 10` (ein Lauf, 10 Saisons ab 2000): 30 Vermerke, der genannte Kandidat kam in **3**, ein anderer in 24,
in 3 Fällen kein Neuzugang mit Transfer-Eintrag. Zweiter Lauf (6 Saisons): 1 von 18.


- **Ursache:** `_besserAmMarkt` (Phase 2) prüft nur, ob ein Besserer frei ist, und macht den Sitz frei. Vergeben wird erst in Phase 3,
  nach eigenen Regeln und für alle Teams; der Kandidat ist nicht reserviert (Montoya stand bei einer Entscheidung am Markt und ging zu Benetton).
- **Geändert ist nur die Anzeige:** Der Vermerk trägt jetzt `besser` (Name, Pace beider). `marktGrund()` nennt „ersetzt durch X“ oder
  „Besserer am Markt: X, verpflichtet: Y“. Alte Spielstände behalten ihren Text.
- **Nicht gemessen:** ob der Verpflichtete schneller ist als der Entlassene. In den Beispielen kamen auch Yoong und Badoer.
- ⚠ **Messfalle:** Bei zwei freien Plätzen im selben Team ist nicht zuzuordnen, wer wen ersetzt; gezählt werden alle Neuzugänge des Teams.
- ⚠ **Messfalle `offseason-abgleich.js`:** Das neue Grid nennt jeden Fahrer, ein fehlender Wechsel gälte damit als gemeldet. Das Werkzeug
  entfernt `.grid-neue-saison` vor dem Lesen.
- ⚠ **CSS-Falle:** Die Klasse `mb-5` ist in `index.html` nicht definiert (nur 1–4 und 6). Die Abschnitte im Off-Season-Fenster standen
  deshalb ohne jeden Abstand untereinander; jetzt feste 28 px.

## Direkter Vergleich: Quellen und Fallen (02.01.2027)

`tests/vergleich.js`, Start 1956 / 1990 (je 3 Saisons) und 2024 (2 Saisons): 210 Teamkollegen-Paare gegen `teamkollegenDuelle`, je 21 Fahrer- und
Team-Paare je Lauf gegen eine eigene Zählung (bis 2.130 Rennduelle), 0 Abweichungen. Eine Auswertung dauert höchstens 105 ms.
Nicht gemessen: sehr lange Spielstände (500 Saisons); geladen werden nur Jahre, in denen beide dabei waren.

- ⚠ **Team-`races` in `allTimeStATS` zählt Wagen, nicht Rennen** (Ferrari 1950–89: 1.223). Im Vergleich heißt es deshalb „Starts (Wagen)“,
  die Quoten gelten je Wagenstart. Die Team-Tabelle und der Team-Steckbrief nennen denselben Wert weiter „Rennen“.
- ⚠ **`getF1DBConstructorStandings` ist keine offizielle WM:** Es summiert alle Punkte, real zählte lange nur das beste Auto je Rennen.
  Der Vergleich nimmt für Platz 1–3 die offiziellen Listen, dahinter die Punktsumme.
- ⚠ **`allTimeStATS.lastYear` bleibt auf dem letzten realen Jahr stehen** (Prost nach zwei simulierten Saisons ab 1990: 1989). Angezeigt wird
  nur „seit“.

## Wechsel während der Saison: was nicht vermerkt war (02.01.2027)

Anlass: „jeder Wechsel mitten in der Saison sollte vermerkt sein“. Maßstab sind die Rennergebnisse plus `tms` (DNQ), nicht die Vermerke.

**Vorher** (je 5 Saisons, Start 1955 / 1972 / 1985 / 2005): Teamwechsel ohne Vermerk 0 von 19, 4 von 23, 1 von 6, 1 von 6. Neue Fahrer ohne
Vermerk ab 1972: 16 von 26, 4 von 11, 4 von 9 (1955 nicht brauchbar: 108 von 117, angezeigte Beispiele alle reine Indy-Fahrer). Ursache:
`acquireSeatDriver` schreibt nur Abwerbungen; Nachrücker, Vertreter daheim, Debüts, zweite Wagen und Team-Aufgaben schrieben nichts.

**Nachher:** erster Umbau 5 von 163 ohne Zeile, nach Klärung der Restfälle **0 von 485** (Starts 1955, 1969–1973, 1985, 2005), keine falsche Runde, jede
Zeile mit Grund, keine Doppelten, Archiv = laufende Saison. Was hinter den Restfällen steckte:
- Rennen 4/1958 war das Indy 500 (vier Fälle): kein Fehler, der Test schließt Indy jetzt aus.
- Verletzt überwintert und dabei das Team gewechselt: Rückkehr zum neuen Team, vermerkt war das alte (`zurueck.team`; gezielt nachgestellt, erklärt
  Streiff → Arrows wahrscheinlich, der Originallauf ist nicht wiederholbar).
- Gast vor dem ersten Start beim eigenen Team: die Heimkehr sah wie ein Wechsel ohne Grund aus.
- Tod im **Qualifying**: der Ersatz fährt in 8 von 24 erzwungenen Fällen (Todes-Realismus 3000) schon dasselbe Rennen, vermerkt war das nächste
  (`_ersatzRundeNachtragen`). Beobachtung, nicht geändert: nach einer Quali-Verletzung kommt der Vertreter dagegen immer erst zum nächsten Rennen.
- Die zwei zuerst „nicht wiederholbaren“ Fälle (Migault → BRM 1973, Apicella → Leyton House 1991): In Serienläufen (rund 1000–2900 Wechsel je Lauf,
  teils Todes-Realismus 3000) tauchten passende Muster auf. Die Originalläufe selbst sind nicht nachprüfbar.
  - **Stirbt ein Verletzter an den Spätfolgen und blieb sein Cockpit zuvor leer**, kam der Nachfolger erst nach dem Tod und wurde übergangen (Pace → BRM 1974).
  - **Falscher Teamstempel bei Nichtqualifizierten** (`tms`): wer die Quali verpasst hatte und noch in `simulateRace` für einen Toten oder Verletzten
    abgeworben wurde, stand schon für dieses Rennen beim neuen Team. Kein Anzeigefehler, der Stempel geht ins Archiv. Jetzt Team vor dem Rennen.
  - Dazu: Nachrücker mit Team „-“ oder dem alten Team des Toten (`ersatzTeam`), Nachrücker nach Trainingstod beim ersten Rennen, Gastspiel und
    spätere Verpflichtung beim selben Team in einer Zeile.
  - Danach in Serie (Realismus 3000): Start 1988 1028 und Start 1972 2868 Wechsel, 0 fehlen, 0 zu spät.

**Fallen:**
- Ein Vermerk heißt nicht, dass er fuhr: 16, 18, 5 und 1 Zeilen ohne eine einzige Meldung beim neuen Team (Teilzeit-Plan, Team tritt nicht mehr an).
  Aus den leichten Archivfeldern nicht erkennbar, steht deshalb unmarkiert in der Liste.
- Nach dem letzten Rennen laufen Entlassung und Ersatz noch einmal („R18“ bei 17 Rennen) → `saisonWechselListe` schneidet bei der Rennzahl ab.
- Alte Spielstände: Teamwechsel kommen aus `teamSpans` nach, unvermerkte Neueinsteiger nicht.
- Echte Saisons kennen nur das Team je Rennen: ohne Grund, Neueinsteiger und Indy 500 nicht enthalten.
- Indy 500: Füllfahrer, die später ein Cockpit beim selben Team erben, sehen in der Serienprüfung wie „zu spät“ aus (4 Fälle Start 1955), sind es nicht.
- Die Saison-Vorschau nahm als „markanten Wechsel“ auch Wechsel aus der laufenden Saison; jetzt nur noch den Winter.

## Im Winter verlängert, zum Saisonstart trotzdem weg (02.01.2027)

Anlass: `wechsel-waechter.js` einmal rot (2 von 129, Start 1970). Gemessen mit `tests/verlaengert-weg.js`, 6 Saisons je Sim:

| Start | vorher weg | nachher weg | Meldungen je Rennen | DNQ | Melder ohne reale Meldung |
|---|---|---|---|---|---|
| 1955 | 219 von 3246 (6,7 %) | 13 von 3889 (0,3 %) | 18,85 → 18,93 | 0,92 → 0,96 | 4,58 → 4,83 |
| 1970 | 68 von 2083 (3,3 %) | 4 von 2430 (0,2 %) | 26,20 → 26,20 | 1,69 → 1,68 | 8,52 → 8,71 |
| 1985 | 10 von 2525 (0,4 %) | 0 von 1788 | 30,86 → 30,87 | 5,13 → 5,16 | 11,15 → 11,44 |

- **Ursache:** der Schritt „Privatier ohne reale Meldung im neuen Jahr → Pool“ traf auch Fahrer, die gerade unterschrieben hatten (Rindt 1971 bei Lotus,
  Pace 97). Meist blieben sie im Pool, selten holte sie ein anderes Team; nur diese Fälle sah der Wächter als „woanders“.
- Zweiter Weg: Rückzug auf Raten war schon beschlossen, der Vertrag wurde trotzdem noch verlängert. Dritter: Plan und Programm des Teams ohne gemeinsames Rennen.
- **Nicht bestätigt:** die Vermutung, die letzte Abwerbestufe im Winter greife auf frisch Verlängerte zu oder es liege an neuen Teams (Shadow, Hill, Fittipaldi).
- Rest: u. a. Heimrennen-Melder bei Kleinstteams, deren Programm das Heimrennen nicht enthält (Marr, Iglesias).
- **Falle:** der Wächter zählt als Bruch der Verlängerung nur „fährt woanders“. Der Pool war der viel häufigere Fall.
