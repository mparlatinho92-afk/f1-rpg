# Geteilte Wagen (Fahrerwechsel im Rennen) — Konzept

**Status:** Konzept, nicht begonnen, nicht versioniert (Nutzer 08.12.2026: „wirklich viel und einschneidend").
Eintrag in `FIXES_OFFEN.md` unter Rennsimulation verweist hierher.

## Was es real war

Fiel der Teamleader aus, übernahm er im Rennen den Wagen eines Teamkollegen. Beide stehen dann im Ergebnis,
der Teamleader zweimal: mit dem Ausfall des eigenen Wagens und mit der Platzierung des übernommenen.

- **Zeitraum:** 1950–1964, Schwerpunkt 1950–1957. Danach nicht mehr.
- **Punkte:** 1950–1957 geteilt zwischen den Fahrern eines Wagens. Ab 1958 gab es für geteilte Wagen keine Punkte.
- **Statistik:** Ein geteilter Sieg zählt für beide Fahrer.

## Zahlen aus F1DB (08.12.2026, `f1db-races-race-results.json`, Feld `sharedCar`)

| | Wert |
|---|---|
| Fahrer-Zeilen mit `sharedCar` | 127 (davon Indy 500: 43) |
| Wagen mit mehreren Fahrern, ohne Indy | 77, letzter 1964 |
| davon mit Punkten / mit Podium | 28 / 17 |
| geteilte Siege | 3: Frankreich 1951 (Fagioli/Fangio), Argentinien 1956 (Musso/Fangio), Großbritannien 1957 (Brooks/Moss) |
| Ablöser-Zeilen ohne Indy | 84, davon 67 mit eigenem Wagen im selben Rennen (Teamleader übernimmt), 17 ohne |
| je Jahr ohne Indy | 1950: 6 · 1951: 4 · 1952: 4 · 1953: 8 · 1954: 6 · 1955: 21 · 1956: 17 · 1957: 11 · 1958: 2 · 1960: 1 · 1961: 2 · 1964: 2 |

Grob etwa 9 geteilte Wagen je Saison 1950–1957, rund einer je Rennen.

## Was im Spiel daran hängt

1. **Historische Daten (Saisons vor dem Spielstart).** `F1DB_RESULTS` (`data/f1db.js`) trägt die Markierung
   `sharedCar` nicht. Ein Ablöser steht einfach zweimal im selben Rennen: 89 Fahrer-Rennen-Paare
   (Fangio Argentinien 1956: Ausfall Benzinpumpe + Platz 1 in Mussos Wagen). Ungeprüft: Was zeigt die
   Rennergebnisse-Matrix in so einer Zelle (Ausfall oder Sieg)? Zählen Starts, Siege, Ausfälle, Podien, H2H doppelt?
2. **Meldungen zählen.** Fahrer ≠ Wagen. F1DB-Zeilen je Rennen 1955 24,2, Wagen 21,2 (Messfalle, `tests/README.md`,
   BEFUNDE 07.12.2026). Jede Messung gegen F1DB-Zeilen in den 1950ern ist davon betroffen.
3. **Simulation (falls eingebaut).** `simulateRace` kennt keinen Fahrerwechsel. Ein echtes Feature berührt:
   - Rennergebnis: Ausfall des Teamleaders nicht mehr endgültig, der Teamkollege verliert seinen Wagen.
   - Punkte: geteilt bis 1957, ab 1958 keine für den geteilten Wagen.
   - Ticker: muss den Wechsel erzählen (Parität: nur Darstellung, Entscheidung in `simulateRace`).
   - Statistiken: zwei Ergebnisse je Fahrer und Rennen (Starts, Siege, DNF, Podien, H2H, Elo, Bewertung, Matrix).
   - Archiv-Format: `res[]` je Rennen müsste den Fahrerwechsel tragen können.

## Vorgeschlagene Reihenfolge

1. **Messen, ohne Umbau:** wie die 89 historischen Fälle heute in Matrix, Starts, Siegen, Ausfällen und H2H landen.
2. **Historische Darstellung:** `sharedCar` in `F1DB_RESULTS` übernehmen (Generator `tools/`), in Matrix und
   Statistik korrekt zählen (F1DB-Regel: Start und Ergebnis zählen für beide).
3. **Erst danach entscheiden,** ob der Wechsel in die Simulation kommt (Häufigkeit aus der Tabelle oben, nur
   1950–1964, Auslöser Ausfall des Teamleaders bei laufendem Teamkollegen).

## Offene Fragen an den Nutzer

- Soll die Simulation den Wechsel überhaupt bekommen, oder reicht die korrekte Darstellung der echten Fälle?
- Wenn ja: auch in fortgesetzten Saisons nach 1964 (regelbedingt nein) und in erfundenen Zukünften (nein)?
- Matrix: wie zeigt eine Zelle zwei Ergebnisse (z. B. „Ret / 1*")?
