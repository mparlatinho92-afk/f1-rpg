# Verletzungen, Krankheit, Vertreter — Konzept

**Status:** Konzept, nicht begonnen (Nutzer 11.12.2026: „zu viel Rabbithole" — erst parken).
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
