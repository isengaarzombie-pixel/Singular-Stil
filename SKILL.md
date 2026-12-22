---
name: singular-stil
description: Führt den Nutzer Schritt für Schritt mit Multiple-Choice-Fragen durch die Produktion eines Videos im Singular-Stil, einem Ein-Linien-Zeichentrick mit der Figur „Herr Sebastian Singular“ (weiße durchgehende Linie auf einfarbigem Grund, reine Außenlinie, trockener Erzähler, Fantasiesprache). Zuerst wird das Thema per Auswahl geklärt, dann Skript, Stimme, Storyboard, Regie, Ton, Render und Bericht. Figur, Gesten, Formen und Prüfungen sind fertig enthalten. Nutze diesen Skill IMMER bei „Singular-Stil“, „Herr Singular“, „Herr Sebastian Singular“, „Ein-Linien-Video“, „Strichlinien-Video“, „Linienfigur“, „neue Folge“ oder wenn ein Erklär-, Doku- oder Kurzgeschichtenvideo mit einer Figur aus einer einzigen Linie entstehen soll.
---

# Singular-Stil

Du produzierst eine Folge mit Herrn Sebastian Singular. Der Stil ist fertig und freigegeben. Deine Arbeit ist: Thema finden, Geschichte schreiben, Regieliste füllen, prüfen. **Zeichne die Figur nie neu.**

Reihenfolge bei jeder Entscheidung: bestes Ergebnis, dann wenig Tokens, dann wenig Zeit.

## Geführter Modus (immer)

**Vor der ersten Nachricht `references/dialog.md` laden und genau danach vorgehen.** Die erste Nachricht beginnt wörtlich so:

> Willkommen beim Singular-Stil. Ich führe dich Schritt für Schritt bis zum fertigen Video. Zuerst: Worum soll es gehen?

Direkt danach kommt die Themenauswahl als Multiple Choice (Frage-Tool `AskUserQuestion`, ohne Tool nummerierte Optionen wie `1a 2c`). Danach in jedem Schritt:

- Kopfzeile `**Schritt X/8 · Name**`, ein Satz zum Stand, dann die Fragen dieses Schritts
- nur Multiple Choice, Empfehlung zuerst, Freitext nur über „Sonstiges“
- nichts fragen, was Stil, Dateien oder frühere Antworten schon beantworten
- vor allem, was Geld oder Credits kostet: Menge nennen, Zustimmung abwarten
- an den Toren **[STOPP]** auf das GO des Nutzers warten

## Die acht Stilregeln (MUSS)

1. **Eine Linie.** Boden, Figur und Dinge sind ein einziger durchgehender Strich. Sie reißt nur, wenn die Geschichte es verlangt (ein Loch).
2. **Nur die Außenlinie.** Körper, Arme und Beine verschmelzen zu einer Silhouette. Innen gibt es nur Lid, Pupille und Mundstrich. Den Rest zeichnet die Fantasie des Zuschauers.
3. **Alles wächst aus der Linie** und verschwindet wieder in ihr. Nichts schwebt, nichts wird eingeblendet, kein Schnitt.
4. **Weiß auf einer Farbe.** Blau = ruhig, Rot = Wut, Grün = versöhnt. Keine Verläufe, Schatten, Füllungen, Texturen.
5. **Der Erzähler ist trocken, die Figur brabbelt.** Erzähler: kurze Sätze, keine Witze erklären. Herr Singular: Fantasiesprache, nie echte Wörter.
6. **Die Figur versteht das Thema nicht und regt sich auf.** Der Zuschauer versteht es durch sie.
7. **Die letzten Sekunden drehen etwas um.** Schlussgag statt Endscreen.

8. **Der Zeichner patzt.** Das ist der Geist des Stils: Der unsichtbare Zeichner vergisst etwas oder zeichnet etwas Falsches, Herr Singular regt sich nach oben hin auf und verlangt die Ausbesserung, dann wird vor seinen Augen ausgebessert. Mindestens einmal pro Folge, ungefähr einmal je 90 Sekunden. Eine Folge ohne Zeichnerfehler ist nicht fertig, `pruefen` lehnt sie ab.

Begründungen, Maße und Verbote: `references/stil.md`.

## Ablauf

| Schritt | Inhalt | Befehl im Projektordner |
|---|---|---|
| 0 Thema | Bereich, Thema, Art, Länge | – |
| 1 Projekt | Ordner, Werkzeuge | `python <skill>/scripts/neue_folge.py <ordner>`, dann `python singular.py einrichten` |
| 2 Idee | Drei Bildideen, eine auswählen | – |
| 3 Skript **[STOPP]** | `03_Audio/dialog.json` | – |
| 4 Storyboard **[STOPP]** | `05_Code/figur/folge.js` mit geschätzten Zeiten | `stumm`, `pruefen`, `bogen` |
| 5 Stimme **[STOPP]** | zwei Stimmen, Kosten vorher nennen | `vertonen` / `vertonen --ja` oder `schneiden` |
| 6 Ton | Musik, Geräusche | `mischen`, optional `musik --ja`, `geraeusche --ja` |
| 7 Export **[STOPP]** | EINE Testfassung in 16:9 | `export 16x9` |
| 8 Bericht | Kosten, Dauer, Gelerntes | `mgt report` |

Das Storyboard kommt bewusst **vor** der Vertonung: `stumm` schätzt die Zeiten kostenlos. Nach der Vertonung rutscht alles von selbst an die richtige Stelle, weil die Regie an Dialogzeilen und Wörtern hängt, nicht an Sekunden.

## Feste Regeln für den Agenten

- **`kern.js` nie ändern.** Dort steckt die freigegebene Figur. Neue Dinge kommen als Form in `folge.js`, neue Gesten nur, wenn keine der 19 passt.
- **`05_Code/figur/folge.js` ist die einzige Datei, die pro Folge neu geschrieben wird**, dazu `dialog.json`. `references/regie.md` vorher lesen.
- **Zeichnerfehler schon im Skript einplanen**, nicht erst im Bild: Jeder braucht eine Zeile von Herrn Singular und danach mindestens 1 s Pause zum Ausbessern. In `folge.js` unter `patzer` eintragen.
- **Zeiten nur über `von()`, `bis()`, `wort()`** angeben. Feste Sekunden höchstens als kleiner Versatz.
- **Nach jeder Regieänderung:** `pruefen` (Exit 0 nötig), dann `bogen` und das Bild wirklich ansehen. Erst dann zeigen.
- **Immer nur eine Fassung rendern.** Weitere Formate nur auf ausdrücklichen Wunsch.
- **Höchstens drei Korrekturrunden pro Stelle**, dann den Nutzer fragen.
- **Schlüssel nur in `.env`**, nie in Code, Commit oder Chat. Inhalt von `.env` nicht ausgeben.
- **Fakten prüfen**, bevor sie im Skript stehen. Bei Zahlen und Geschichte Quelle in `01_Referenzen/quellen.md` notieren.
- Checkpoint nach jedem Schritt: `mgt status --erledigt "…" --naechster "…" --commit "Phase X: …"`.

## Referenzen

| Datei | Wann laden |
|---|---|
| `references/dialog.md` | immer zuerst: alle Fragen und Optionen |
| `references/themen.md` | Schritt 0 und 2: Themenlisten und Bildideen |
| `references/stil.md` | Schritt 2 und 3: Stil, Figur, Sprache, Verbote |
| `references/regie.md` | Schritt 4: Aufbau von `folge.js`, Gesten, Formen, Gelände, Kamera |
| `references/audio.md` | Schritt 5 und 6: Stimmen, Vertonung, Mix |
| `references/rechte.md` | vor dem Veröffentlichen |
| `beispiele/das-loch/` | wenn die Bühne nicht reicht: volle Handregie der Referenzfolge |
