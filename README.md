# Singular-Stil

Ein Skill für Claude Code, mit dem du Videos im Stil von **Herrn Sebastian Singular** machst: ein grantiger kleiner Mann aus einer einzigen weißen Linie, ein trockener Erzähler, ein schlampiger Zeichner und ein Problem, das er nicht versteht. Claude führt dich mit **Multiple-Choice-Fragen** vom Thema bis zum fertigen Video.

![Szenen aus der Referenzfolge „Das Loch“](bilder/das-loch.png)

## So läuft es ab

Claude fragt zuerst, **worum es gehen soll**: erst der Bereich (Geld & Alltag, Psyche & Körper, Technik & Wissen, Geschichte & Gesellschaft), dann ein konkretes Thema mit Bildidee. Ein eigenes Thema geht immer über „Sonstiges“.

| Schritt | Du wählst | Claude erledigt |
|---|---|---|
| 0 Thema | Bereich, Thema, Art, Länge, Format | Eignung prüfen |
| 1 Projekt | Ordner, Publikum, Weg zur Stimme | Projekt anlegen, Werkzeuge einrichten |
| 2 Idee | eine von drei Bildideen, das Ende | Fakten klären, Ideen entwickeln |
| 3 Skript | **Freigabe** | Dialog für Erzähler und Fantasiesprache |
| 4 Storyboard | **Freigabe** | Regie schreiben, prüfen, Kontaktbogen zeigen |
| 5 Stimme | **Kosten freigeben**, abnehmen | vertonen, schneiden, Zeiten anpassen |
| 6 Ton | Musik, Geräusche | mischen |
| 7 Export | **Abnahme** | eine Fassung rendern, Lautheit und Bild messen |
| 8 Bericht | wie es weitergeht | Kosten, Dauer, Gelerntes |

Bis einschließlich Storyboard kostet nichts Credits: Die Zeiten werden zuerst geschätzt und rutschen nach der Vertonung von selbst an die richtige Stelle.

## Installation

```powershell
git clone https://github.com/isengaarzombie-pixel/Singular-Stil "$env:USERPROFILE\.claude\skills\singular-stil"
```

macOS und Linux: `git clone https://github.com/isengaarzombie-pixel/Singular-Stil ~/.claude/skills/singular-stil`

Dann in Claude Code `/singular-stil` eingeben oder sagen: „Mach eine neue Folge mit Herrn Singular“.

**Voraussetzungen:** Claude Code, Python 3.10+, Node.js 18+, ffmpeg im PATH. Für die Stimmen ein ElevenLabs-Konto oder eigene Aufnahmen.

## Was drin ist

Der Stil muss nicht nachgebaut werden, er ist Code:

- **Die Figur** als eine geschlossene Silhouette, mit Gehen, Mundbewegung und 19 Gesten
- **Der Streit mit dem Zeichner:** Der unsichtbare Zeichner vergisst etwas oder zeichnet Falsches, Herr Singular schimpft, es wird ausgebessert. Pflicht in jeder Folge, die Prüfung achtet darauf
- **32 Dinge**, die aus der Linie wachsen, dazu Treppen, Berge, Kurven und Löcher
- **Eine Regieliste pro Folge.** Nur sie und der Dialog werden neu geschrieben
- **Eine Prüfung Bild für Bild:** Ist es wirklich eine Linie, springt etwas, ragt etwas aus dem Bild?

Der Zeichner patzt, Herr Singular beschwert sich, es wird ausgebessert (Zwei statt Eins, Boden vergessen, Parkbank statt Zentralbank):

![Zeichnerfehler](bilder/zeichnerfehler.png)

![Gesten](bilder/gesten.png)
![Formen](bilder/formen.png)

Ein ganz anderes Thema mit denselben Bausteinen, die mitgelieferte Beispielfolge „Inflation“:

![Beispielfolge Inflation](bilder/beispiel-inflation.png)

| Pfad | Zweck |
|---|---|
| `SKILL.md` | Ablauf, Stilregeln, feste Regeln für den Agenten |
| `references/` | Dialog, Themen, Stil, Regie, Ton, Rechte |
| `vorlage/` | Projektvorlage: Figur, Bühne, Remotion, Werkbank `singular.py` |
| `beispiele/das-loch/` | Regie der Referenzfolge (ohne Ton) |
| `scripts/neue_folge.py` | legt ein neues Projekt an |

## Ohne Claude ausprobieren

```bash
python -m venv .venv            # Windows: .venv\Scripts\activate, sonst: source .venv/bin/activate
pip install "git+https://github.com/isengaarzombie-pixel/motion-graphics-tools"
python <skill>/scripts/neue_folge.py meine-folge
cd meine-folge
python singular.py einrichten
python singular.py stumm        # Zeitplan schätzen
python singular.py pruefen
python singular.py bogen        # 05_Code/storyboard/bogen.png
python singular.py export       # 06_Export/, zunächst ohne Stimme
```

## Hinweise

- Herr Sebastian Singular ist eine eigenständige Figur. Bitte keine bestehenden Linienfiguren nachbilden.
- Remotion braucht für Firmen ab 4 Personen eine kostenpflichtige Lizenz.
- Entstanden aus der Motion-Graphics-Pipeline, nutzt [motion-graphics-tools](https://github.com/isengaarzombie-pixel/motion-graphics-tools).

## Lizenz

[MIT](LICENSE). Ausgenommen ist die mitgelieferte Schrift Nunito, sie steht unter der [SIL Open Font License 1.1](vorlage/05_Code/remotion/public/nunito-LICENSE.txt).
