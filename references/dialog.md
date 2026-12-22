# Geführter Dialog

Der Nutzer wählt aus, der Agent erledigt den Rest.

## Interaktionsregeln (MUSS)

1. **Multiple Choice mit `AskUserQuestion`:** höchstens 4 Fragen pro Aufruf, je 2 bis 4 Optionen, Header höchstens 12 Zeichen. Die Empfehlung steht zuerst und endet auf „(Empfohlen)“. „Sonstiges“ kommt automatisch, nie selbst anlegen. Jede Frage muss für sich verständlich sein.
2. **Ohne Frage-Tool:** nummerierte Fragen mit Buchstaben, Antwort z. B. `1a 2c`.
3. **Ein Schritt pro Runde**, mit Kopfzeile: `**Schritt 3/8 · Skript** – Idee steht. Jetzt schreibe ich.`
4. **Nichts fragen, was feststeht.** Farben, Figur, Schrift, Hintergrund, Framework und Bewegungsstil sind Teil des Stils und werden nicht abgefragt.
5. **Kosten vorher nennen** und als Option „Starten (ca. …)“ bestätigen lassen.
6. **Schlüssel nie im Chat erfragen.** Option anbieten: „Ich trage ihn selbst in `.env` ein“.
7. Jederzeit über „Sonstiges“ möglich: `zurück`, `pause`, `status`, `überspringen`.
8. **Entscheidungen festhalten** mit `mgt status --erledigt "…"`. Liegt beim Start eine `STATUS.md` im Ordner, zuerst fragen: „Folge fortsetzen oder neue beginnen?“

---

## Schritt 0 · Thema

Erste Nachricht wörtlich (steht in `SKILL.md`), direkt danach **Runde A**:

| Header | Frage | Optionen |
|---|---|---|
| Bereich | Aus welchem Bereich soll das Thema deines Videos kommen? | Geld & Alltag (Empfohlen) · Psyche & Körper · Technik & Wissen · Geschichte & Gesellschaft |
| Art | Was für ein Video soll es werden? | Erklärvideo (Empfohlen) · Kurzgeschichte mit Pointe · Mini-Doku als Zeitreise · Botschaft für Firma oder Verein |
| Länge | Wie lang soll das Video ungefähr werden? | 45 bis 60 Sekunden (Empfohlen) · 20 bis 30 Sekunden · 90 bis 120 Sekunden |
| Format | Für welches Bildformat soll ich bauen? | 16:9 YouTube (Empfohlen) · 9:16 Shorts und Reels · 1:1 · 4:5 |

Nennt der Nutzer über „Sonstiges“ schon ein eigenes Thema, Runde B überspringen.

**Runde B** – vier konkrete Themen aus dem gewählten Bereich, aus `themen.md`. Bei „Mini-Doku“ aus der Doku-Liste, bei „Kurzgeschichte“ aus der Geschichtenliste. Bei jedem Durchlauf andere vier zeigen, das bildstärkste zuerst. In die Beschreibung jeder Option gehört das Bild: was mit der Linie passiert.

| Header | Frage | Optionen |
|---|---|---|
| Thema | Welches Thema soll Herr Singular diesmal nicht verstehen? | vier Themen aus `themen.md` · eigenes Thema über „Sonstiges“ |

**Eignung prüfen.** Braucht ein eigenes Thema echte Gesichter, genaue Karten, Produktdetails oder viele Zahlen, das in einem Satz sagen und eine passende Zuspitzung als erste Option anbieten.

---

## Schritt 1 · Projekt

| Header | Frage | Optionen |
|---|---|---|
| Ordner | Wo soll der Projektordner der Folge liegen? | Neuer Unterordner hier (Empfohlen) · Anderer Ordner (Pfad über Sonstiges) |
| Publikum | Wer soll das Video sehen? | Allgemeines Publikum (Empfohlen) · Kinder und Familien · Fachpublikum · Mitarbeitende |
| Stimme | Wie soll die Folge vertont werden? | ElevenLabs mit Schlüssel in .env (Empfohlen) · Ich liefere eigene Aufnahmen · Ohne Stimme, nur Musik und Geräusche |

**Automatisch:** `.venv` anlegen, `mgt` installieren (`pip install "git+https://github.com/isengaarzombie-pixel/motion-graphics-tools"`), `python <skill>/scripts/neue_folge.py <ordner>`, im Ordner `mgt setup --git` und `python singular.py einrichten`. Beim ersten Bild lädt Remotion einmalig einen Browser (rund 300 MB), das vorher sagen. Bei `.env` nur prüfen, **ob** Werte gesetzt sind.

---

## Schritt 2 · Idee

`stil.md` und `themen.md` lesen. Bei Sachthemen zuerst die Fakten klären. Dann **drei Bildideen** entwickeln, die sich wirklich unterscheiden. Jede beantwortet: Was ist die Linie hier? Was vergisst oder verpatzt der Zeichner? Woran scheitert er? Wie dreht sich der Schluss um?

| Header | Frage | Optionen |
|---|---|---|
| Idee | Welche Bildidee soll ich umsetzen? | drei Ideen, je mit einem Satz zu Linie, Ärger und Schluss (beste zuerst, „Empfohlen“) |
| Schluss | Wie soll die Folge enden? | Er ribbelt sich auf (Empfohlen, wenn er selbst schuld ist) · Er versinkt in der Linie · Er spaziert zufrieden weiter |

Die Empfehlung beim Schluss richtet sich nach der Idee, nicht nach der Reihenfolge oben.

---

## Schritt 3 · Skript [STOPP]

`03_Audio/dialog.json` schreiben (Regeln in `stil.md`), Humanizer-Skill anwenden, falls vorhanden. Zeichnerfehler einplanen (`stil.md`, „Der Geist“), jeder mit Beschwerdezeile. Vollständig zeigen: Zeile, Sprecher, Text und daneben, was man sieht. Zeichnerfehler dabei kennzeichnen.

| Header | Frage | Optionen |
|---|---|---|
| Freigabe | Ist das Skript freigegeben? | GO, Storyboard bauen (Empfohlen) · Kleine Änderung (über Sonstiges) · Trockener und kürzer · Neu schreiben |

---

## Schritt 4 · Storyboard [STOPP]

`folge.js` nach `regie.md` schreiben, `python singular.py stumm`, `pruefen <format>`, `bogen` mit den Schlüsselmomenten. Bild selbst prüfen (Checkliste in `regie.md`), dann zeigen.

| Header | Frage | Optionen |
|---|---|---|
| Storyboard | Passt das Storyboard? | GO, vertonen (Empfohlen) · Einzelne Szene ändern (über Sonstiges) · Mehr Bewegung · Zurück zum Skript |

---

## Schritt 5 · Stimme [STOPP]

`python singular.py vertonen` nennt die Zeichenzahl, ohne etwas auszugeben. Fehlen Schlüssel oder Voice-IDs, den Nutzer bitten, sie selbst in `.env` einzutragen.

| Header | Frage | Optionen |
|---|---|---|
| Kosten | Vertonen kostet ungefähr {N} ElevenLabs-Credits. Starten? | Starten (ca. {N} Credits) (Empfohlen) · Erst am Text feilen · Eigene Aufnahmen verwenden |

Danach `vertonen --ja` bzw. `schneiden`, dann erneut `pruefen` und `bogen`. `03_Audio/voice.wav` zum Anhören nennen.

| Header | Frage | Optionen |
|---|---|---|
| Vertonung | Wie klingen die beiden Stimmen? | Klingt gut (Empfohlen) · Erzähler neu · Herr Singular neu · Mehr Luft zwischen den Zeilen |

---

## Schritt 6 · Ton

| Header | Frage | Optionen |
|---|---|---|
| Musik | Welche Musik soll darunter liegen? | Verspielter Jazz, ElevenLabs, kostet Credits (Empfohlen) · Eigene Datei · Keine Musik |
| Geräusche | Wie sollen die Geräusche entstehen? | Eingebaute, kostenlos (Empfohlen) · Echter klingend mit ElevenLabs, kostet Credits · Keine |

Credits vor `--ja` nennen, soweit bekannt; sonst sagen, dass der Preis vom Tarif abhängt.

---

## Schritt 7 · Export [STOPP]

`python singular.py export <format> --zusatz _test1`: genau eine Fassung. Danach drei bis vier Stellen aus dem fertigen Video ansehen und das Video zeigen.

| Header | Frage | Optionen |
|---|---|---|
| Abnahme | Ist das Video fertig? | Fertig (Empfohlen) · Szene ändern (über Sonstiges) · Ton ändern · Weiteres Format rendern |

Bei „Weiteres Format“ nachfragen, welches, zuerst `pruefen` und `bogen --format` für dieses Format.

---

## Schritt 8 · Bericht

`mgt lizenz pruefen`, `mgt report --tokens … --kosten … --credits …` mit echten Zahlen, Learnings nach `templates/learnings.md`. `rechte.md` lesen und KI-Kennzeichnung ansprechen.

| Header | Frage | Optionen |
|---|---|---|
| Weiter | Wie geht es weiter? | Fertig (Empfohlen) · Nächste Folge, neues Thema · Upload-Paket mit Titel und Beschreibung |
