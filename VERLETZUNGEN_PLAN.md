# Verletzungen, Krankheit, Vertreter — Konzept

**Status:** Mechanik eingebaut v0.9.21.86 (Unfall → Verletzung → Tod, Krankheit, Vertreter V, Rückkehr, Spättod,
Karriereende, Protokoll `GAME_STATE.verletzungen`). Anzeige v0.9.21.87 (✚ / ❤️‍🩹, V, Klammer-Info, Historie). Praxistest v0.9.21.88: Einträge enden mit jedem Abgang, Session
(freies Training / Qualifikation) echt gewürfelt, Karriereende wächst mit der Ausfalldauer, Zustand und voraussichtliche Rückkehr. Pace-Folgeschaden und Off-Season-Abschnitt
„Verletzungen & Vertretungen“ v0.9.21.89. Vertreter behalten v0.9.21.90 (vertreterBewerten, VERTRETER_BONUS). Offen: epochenspezifische Messung (s. unten).
Eintrag in `FIXES_OFFEN.md` unter Rennsimulation verweist hierher. Vorstufe ist schon im Spiel (v0.9.21.83):
reale Teilsaisons durch Tod/Ausfall mit Rückkehr werden volle Saisons (`data/vertretungen.js`), Label **V** für
vorübergehende Vertreter (bisher nur Ersatz für einen Verstorbenen).

## Was der Nutzer will

- Verletzungen „richtig“: ein Fahrer fällt eine Zeit aus, ein **Vertreter (V)** springt ein, der Stammfahrer kehrt zurück.
- **Nicht vorher festgelegt**, wer Vertreter wird — der Markt entscheidet im Moment des Ausfalls (Ersatz nach Team-Niveau).
- V = nur vorübergehend: Stammfahrer kommt zurück, oder das Team hat noch keinen neuen Stammfahrer. Das V bleibt bis
  Saisonende. Ersatz nach Entlassung = neuer Stammfahrer, kein V.
- Anzeige: **rotes ✚** solange verletzt, **❤️‍🩹** nach der Rückkehr, in Klammern der Zeitraum („fehlte R9–R11 1982“,
  auch über die Saison hinaus „fehlte R15 1984 – R1 1985“). Meldeliste und Steckbrief.
- **Dauer der Kennzeichen (Nutzer 12.12.2026):** Zum Kennzeichen gehört eine Info in Klammern mit Name und Zeitraum:
  beim Stammfahrer „vertreten durch *Name* (R9–R11 1982)“, beim Vertreter „vertritt *Name* (R9–R11 1982)“.
  Symbol (✚ / ❤️‍🩹), V und Klammer-Info bleiben **gemeinsam** bis zum Ende der Saison, in der der Fahrer genesen ist bzw.
  vertreten wurde; reicht der Ausfall ins Folgejahr, durch diese ganze Folgesaison. In einer neuen Saison, die nichts
  mehr damit zu tun hat, verschwindet alles zusammen (Meldeliste, aktuelle Anzeigen).
  Dauerhaft (Nutzer 12.12.2026 bestätigt) als Historie: in der Karriere-Historie des Steckbriefs in der Zeile der
  betroffenen Saison (wie „ohne Cockpit“) **und** beim Zurückblättern zu dieser Saison (Meldeliste/Ergebnisse jener Saison
  zeigen Symbol, V und Klammer-Info wie damals).
- **Vertreter behalten (Nutzer 12.12.2026):** Ob ein Vertreter überzeugt hat, mit derselben Bewertung wie die Top-Saisons
  (`_topSaisonBewerten`, v0.9.21.85: Punkte je Meldung inkl. DNQ gegen Konkurrenz und Teamkollegen). Anpassung nötig:
  Vertretungen haben oft nur 1–3 Rennen, unter der Wertbarkeits-Schwelle max(3, ¼ Kalender) — für Vertreter ohne
  Mindestzahl, Vergleich mit dem vertretenen Stammfahrer und dem Teamkollegen im selben Zeitraum. Ergebnis fließt in den Markt
  (`processTeamChanges`); dann den pauschalen Pace-Schub `AUFSTIEG_SCHUB_ERA` (v0.9.21.84) prüfen, ob er ersetzt werden kann.
- Vertreter, die überzeugen, sollen eher einen festen Vertrag bekommen (siehe auch Villeneuve-Eintrag in der Fix-Liste).
- **Für später (Nutzer 12.12.2026): epochenspezifische Messungen.** Der Effekt „überzeugt → Stammfahrer“ wird zunächst
  einheitlich ab 1950 geeicht (F1DB gesamt × 1,7 Stamm, × 2,0 selbes Team; gleitend kein Trend über das Rauschen, BEFUNDE
  „Vertreter behalten: real“). Später je Epoche nachmessen (mehr Daten, z. B. Sheet-Fälle, F2/F3-Vertreter) und bei einem
  echten Unterschied eine fließende Kurve statt Jahreszahl-Schnitt einbauen.

## Ein Topf: Unfall → Verletzung → Tod (Nutzer 12.12.2026)

Tod, Verletzung und Krankheit laufen über **eine** Kette statt getrennter Würfel. Tod ist die schwerste Folge einer
Verletzung, die Verletzung die Folge eines Unfalls. Die bisherige Todesrate je Ära (`ERA_ACCIDENT_LETHALITY`) bleibt das
Eichziel, neu ist nur der Hintergrund. Ein Fahrer kann auch **später** sterben (Bianchi 2014 → 2015).

- **Schweregrad je Unfall:** unverletzt · leicht (0–1 Rennen) · mittel (2–3) · schwer (4–12, auch über die Saison) ·
  lebensbedrohlich/Koma (lange Pause, Karriereende oder späterer Tod) · tödlich (sofort, Anteil = heutige Letalität).
- **Art der Verletzung:** sachlich, ohne Einzelheiten (Nutzer: keine makabren Details bei echten Namen und Gesichtern) —
  etwa Kopf/Gehirnerschütterung, Wirbelsäule, Bein/Fuß, Arm/Hand, Brustkorb, Verbrennungen; Krankheit als eigener Grund.
- **Krankheit:** eigene Quelle (kein Unfall), gleiche Folgen-Kette (Ausfall, Vertreter, selten Karriereende).
- **Karriereende durch Verletzung:** ersetzt einen Teil der bisherigen Rücktritte, die Gesamtzahl der Karriereenden bleibt
  geeicht (BEFUNDE „Abgänge“/Karriereenden gegen real) — sonst gäbe es auf einmal mehr.
- **Folgeschaden an der Pace (Nutzer 12.12.2026, für später):** Manche Verletzte bleiben dauerhaft langsamer, unabhängig
  von der Pausenlänge; Wahrscheinlichkeit und Höhe hängen von Art und Schwere ab. Nicht dasselbe wie Rost (`ROST`,
  `rostPruefen`: vorübergehend, baut sich je Rennen ab), aber daneben: Pause → Rost wie bisher, Verletzung → zusätzlich
  ggf. ein bleibender Abzug, der nicht abgebaut wird. Im Steckbrief je betroffener Saison sichtbar (Pace-Verlauf).
  Der Folgeschaden hat einen **eigenen Schweregrad** (keiner · leicht · deutlich · schwer), gewürfelt bzw. berechnet aus
  Art und Schwere der Verletzung — nicht 1:1 an die Verletzungsschwere gekoppelt (Nutzer 12.12.2026).
- **Voraussetzung:** Unfall-Ausfälle je Saison im Spiel (12.12.2026, ohne Tote, 2 Läufe): 1955 15 · **1965 1,5** · 1975 46 ·
  1985 55 · **1995 82** · 2005 36 · 2015 29 · 2022 28. **Geprüft 12.12.2026** (BEFUNDE „Unfall-Ausfälle Spiel gegen real“):
  stimmt Jahr für Jahr mit F1DB, 1965 ist real so niedrig. Verletzung je Unfall je Dekade eichen (1960er ≈ 9 %, ab 1970 ≈ 1–3 %),
  Trainingsunfälle gesondert.

## Messwerte (11.12.2026)

Quelle 1: Nutzer-Sheet „F1 RPG Historisch Todesfälle/Verletzungen/Verbannungen“ (≈ 85 Fälle, frühe Jahrzehnte lückenhaft),
Liste in `tests/verletzungen-faelle.json`; Dauer aus F1DB je Fall mit `node tests/verletzungen-real.js`.
Quelle 2: F1DB-Muster `tests/vertreter-real.js` (Ausfall mit Rückkehr, enthält auch geplante Rotationen).

| | Wert |
|---|---|
| Dauer (verpasste Teamrennen, mit Rückkehr) | etwa die Hälfte 1 Rennen, die meisten übrigen 2–3; Ø ≈ 2 |
| lange Ausfälle | Taylor 1961 6, Schumacher 1999 6, Massa 2009 7, Wendlinger 1994 12 (zurück 1995) |
| über die Saison hinaus | Surtees 1965, G. Hill 1969, Brundle 1984, Mansell 1987, Massa 2009 |
| Karriereende durch Verletzung | rund ⅓ der Fälle (Pironi 82, Regazzoni 80, Laffite 86, Nannini 90 …) |
| Häufigkeit je Saison (Sheet) | 1960er ≈ 1,0 · 70er ≈ 0,9 · 80er ≈ 1,4 · 90er ≈ 1,6 (mit Sperren) · 2000er ≈ 0,7 · 2010er ≈ 0,4 · 2020er ≈ 1,2 (Krankheit/Covid) |
| F1DB „Ausfall mit Rückkehr“ je Saison | 1950er 5,9 · 60er 3,3 · 70er 3,7 · 80er 1,4 · 90er 2,0 · 2000er 1,3 · 2010er 1,1 · 2020er 1,3 (Ø 1,3–4,2 Rennen) |

Messfalle: F1DB-Muster zählt Rotationen (Klien/Liuzzi 2005) und Teilzeit-Teams mit; das Sheet ist vor 1960 unvollständig.
Grund „Sperre“ (Patrese 1978, Schumacher 1994, Grosjean 2012) selten, vorerst weglassen.

## Vorschlag Einbau

1. `simulateRace`: nach Unfall-Ausfall Verletzungswurf je Ära; Dauer aus der Verteilung oben (auch über Saisonende);
   Anteil Karriereende. Dazu seltener Krankheitsausfall je Wochenende (ab 2000 sichtbar, 2020–22 erhöht).
   Ticker zeigt nur an (Parität: `node tests/ticker-paritaet.js --alle 40`).
2. Ausfall → `acquireSeatDriver` (Ersatz nach Niveau) mit `_vertretung` (Label V), Rückkehr → Stammfahrer wieder auf
   seinen Platz, Vertreter in den Pool (V bleibt für die Saison in der Meldeliste).
3. Anzeige ✚ / ❤️‍🩹 mit Zeitraum.
4. Messwerkzeug Spiel gegen real (Häufigkeit, Dauer, Karriereende, Späteinstiege ab 2000 — dort fehlt heute ~1 je Saison,
   BEFUNDE.md 10.12.2026 „Ersatzfahrer-Karussell“).
