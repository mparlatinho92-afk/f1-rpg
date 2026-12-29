# Datenquellen: jolpica, FastF1, OpenF1

Was wir an echten Renndaten haben, was offen ist und welche Quelle es sonst gäbe.
**Diese Datei ist die Quelle** für den Reiter „Datenquellen“ im Google Sheet der Fix-Liste (`node tools/spiegel-daten.js`).
Nach jeder Änderung an `tests/jolpica-data/`, an einer Auswertung oder an diesem Text hier nachtragen und spiegeln;
der Stop-Hook erinnert daran. Zahlen zum Bestand liefert `node tools/spiegel-daten.js`, Befunde gehören nach `BEFUNDE.md`.

Status: **ausgewertet** · **ungenutzt** (liegt lokal, kein Skript liest es) · **Idee** (Auswertung möglich, nicht begonnen) ·
**nicht geladen** · **über F1DB** (haben wir schon) · **Alternative** (andere Quelle) · **nicht verfügbar** · **Zugang** (Limits, Kosten, Lizenz)

| Quelle | Status | Daten | Zeitraum | Stand | Nutzen fürs Spiel | Ablage / Beleg |
|---|---|---|---|---|---|---|
| jolpica | ungenutzt | Rundenzeiten in ms je Fahrer und Runde, dazu die Position | 1996–2025 | vollständig: 568 Rennen, 615.754 Zeiten, keine Lücke (geprüft 28.12.2026) | siehe die Zeilen „Idee“ | tests/jolpica-data/zeiten-YYYY.json, tests/scrape-jolpica-zeiten.js |
| jolpica | ausgewertet | Position nach jeder Runde | 1996–2024 | vollständig: 544 Rennen; 2025 steckt in den Rundenzeiten | Rennverlauf im Live-Ticker, Fahrfehler ab 3 verlorenen Plätzen | runden-YYYY.json, tests/rennverlauf-real.js, tests/fahrfehler-real.js, BEFUNDE 22.10. und 23.11.2026 |
| jolpica | ausgewertet | Position nach Runde 1 | 1996–2024 | vollständig: 544 Rennen, 2 Fehlstellen | Startrunde im Live-Ticker | runde1-YYYY.json, tests/start-runde1-real.js, BEFUNDE 18.10.2026 (6) |
| jolpica | ungenutzt | Ausfallgründe je Fahrer und Rennen | 1950–2024 | 1.276 von 10.464 Einträgen ohne klare Ursache; die Ausfall-Skripte lesen F1DB | höchstens Gegenprobe zu den Ausfallgründen aus F1DB | dnf-YYYY.json, tests/scrape-jolpica.js |
| Rundenzeiten | Idee | Echtes Renntempo: Median der sauberen Runden ohne Box und Safety-Car | 1996–2025 | nicht begonnen | Fahrer und Auto besser trennen (Vergleich der Teamkollegen) | zeiten-YYYY.json × F1DB-Boxenstopps |
| Rundenzeiten | Idee | Kleine Fahrfehler: auffällig langsame Runde ohne Box | 1996–2025 | nicht begonnen; war der Anlass für den Download | Fahrfehler nach Konstanz und Karrierejahr | zeiten-YYYY.json × F1DB-Boxenstopps |
| Rundenzeiten | Idee | Konstanz: Streuung der sauberen Rundenzeiten | 1996–2025 | nicht begonnen | Gegenprobe zum Konstanzwert | zeiten-YYYY.json |
| Rundenzeiten | Idee | Safety-Car-Phasen: Runden, in denen das ganze Feld langsam wird | 1996–2025 | nur grob getestet (Feldmedian über 120 %): 1996–2002 3–6, 2018–2025 12–19 Rennen je Saison; Regen und rote Flaggen zählen noch mit | Häufigkeit und Dauer von Safety-Cars je Ära | zeiten-YYYY.json; ab 2023 gegen OpenF1 prüfbar |
| Rundenzeiten | Idee | Überholbarkeit: wie lange ein Schnellerer hinter einem Langsameren festhängt | 1996–2025 | nicht begonnen | Überholfaktor je Strecke | zeiten-YYYY.json |
| Rundenzeiten | Idee | Reifenabbau und Undercut | 1996–2025 | nicht begonnen; vor 2010 stark vom Spritverbrauch verfälscht | Boxenstrategie | zeiten-YYYY.json × F1DB-Boxenstopps |
| jolpica | nicht geladen | Rundenpositionen und Rundenzeiten der laufenden Saison | 2026 | offen | Aktualität | tests/scrape-jolpica-zeiten.js 2026 2026 |
| jolpica | nicht geladen | Ausfallgründe | 2025–2026 | offen, geringer Nutzen (F1DB hat sie) | – | tests/scrape-jolpica.js (Jahre im Skript fest bis 2024) |
| jolpica | über F1DB | Ergebnisse, Qualifying, Sprint, WM-Stände, Strecken, Fahrer, Teams | 1950–2026 | liegt lokal, kein Download nötig | – | f1db-json-splitted/ |
| jolpica | über F1DB | Boxenstopps | F1DB ab 1994, jolpica erst ab 2011 | F1DB reicht weiter zurück | Bereinigung der Rundenzeiten | f1db-races-pit-stops.json |
| jolpica | nicht verfügbar | Runden vor 1996, Sektorzeiten, Reifenmischung, Wetter, Safety-Car, Telemetrie | – | kein Endpunkt; Runden beginnen laut Doku 1996 | – | github.com/jolpica/jolpica-f1/blob/main/docs/README.md |
| jolpica | Zugang | 500 Abfragen je Stunde, 4 je Sekunde, höchstens 100 Zeilen je Abfrage, ohne Anmeldung | – | Limits sollen laut Betreiber künftig sinken | – | docs/rate_limits.md (gelesen 28.12.2026) |
| OpenF1 | Alternative | Reifenmischung und Reifenalter je Stint | ab 2023 | nicht geladen | Reifenabbau, Strategie | Endpunkt stints |
| OpenF1 | Alternative | Rennleitung: Flaggen, Safety-Car, Vorfälle | ab 2023 | nicht geladen | echte Safety-Car-Phasen, Eichung der Erkennung aus Rundenzeiten | Endpunkt race_control |
| OpenF1 | Alternative | Wetter, jede Minute | ab 2023 | nicht geladen | Regenphasen und Einfluss auf die Zeiten | Endpunkt weather |
| OpenF1 | Alternative | Abstände zum Führenden und Vordermann, etwa alle 4 Sekunden, nur Rennen | ab 2023 | nicht geladen | Festhängen hinter Langsameren, Überholbarkeit | Endpunkt intervals |
| OpenF1 | Alternative | Überholmanöver, nur Rennen, laut Doku evtl. unvollständig | ab 2023 | nicht geladen | Zahl echter Überholungen ohne Boxentausch | Endpunkt overtakes |
| OpenF1 | Alternative | Rundenzeiten mit Sektoren, Boxengasse; reine Standzeit erst ab USA 2024 | ab 2023 | nicht geladen | Sektorstärken, langsame Stopps | Endpunkte laps, pit |
| OpenF1 | Alternative | Telemetrie und Position auf der Strecke (3,7 Hz), Boxenfunk (Auswahl) | ab 2023 | nicht geladen; sehr große Mengen, für die Simulation kaum nötig | höchstens ZIELFLAGGE | Endpunkte car_data, location, team_radio |
| OpenF1 | Zugang | Vergangene Rennen kostenlos und ohne Anmeldung, Echtzeit kostenpflichtig | – | Abfragelimit in der Doku ohne Zahl (Drittseite nennt 3 je Sekunde, 30 je Minute, unbestätigt); Projekt-Lizenz CC BY-NC-SA 4.0, Geltung für die Daten unklar | erste Wahl für alles, was jolpica fehlt | openf1.org/docs, github.com/br-g/openf1 (gelesen 28.12.2026) |
| FastF1 | Alternative | Rundenzeiten mit Sektoren, Reifenmischung (Soft, Medium, Hard, Intermediate, Wet; nicht C1–C5), Reifenalter, Stint | ab 2018 | nicht geladen | wie OpenF1, aber fünf Saisons mehr (2018–2022) | Session.laps |
| FastF1 | Alternative | Streckenstatus: Gelb, Safety-Car, VSC, Rot | ab 2018 | nicht geladen; Startjahr für diesen Teil nicht einzeln genannt | echte Safety-Car-Phasen über mehr Saisons | Session.track_status |
| FastF1 | Alternative | Wetter jede Minute (Luft, Strecke, Regen, Wind), Meldungen der Rennleitung | ab 2018 | nicht geladen; Startjahr für diesen Teil nicht einzeln genannt | Regenphasen, Strafen | Session.weather_data, race_control_messages |
| FastF1 | Alternative | Telemetrie: Tempo, Drehzahl, Gang, Position | ab 2018 | nicht geladen; für die Simulation kaum nötig | höchstens ZIELFLAGGE | Session.load(telemetry=True) |
| FastF1 | Zugang | Python-Bibliothek, MIT-Lizenz. Seit Herbst 2026 F1TV-Abo mit Anmeldung für die meisten Daten nötig | – | Ausnahmen nennt die Doku nicht; auch das Archiv scheint betroffen | nur sinnvoll, wenn ein F1TV-Abo da ist und 2018–2022 gebraucht wird | docs.fastf1.dev, Release v3.9.0 (gelesen 28.12.2026) |
