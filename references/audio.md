# Ton

## Stimmen
| Rolle | Charakter | Tags für ElevenLabs |
|---|---|---|
| Erzähler | tief, ruhig, trocken wie ein Beamter mit Humor | kaum welche, höchstens `[dry]` |
| Herr Singular | kauzig, übertrieben, viel Tonhöhe | je Zeile einer: `[humming happily]`, `[confused]`, `[furious, shouting]`, `[grumbling]`, `[straining]`, `[delighted]` |

Die Voice-IDs stehen in `.env` als `ELEVENLABS_VOICE_ERZAEHLER` und `ELEVENLABS_VOICE_SINGULAR`. Bei der Auswahl helfen: der Nutzer hört in der Voice Library Probe. Keine Stimme einer realen Person ohne deren Zustimmung klonen.

## Drei Wege zur Stimme
1. **API:** `python singular.py vertonen` nennt die Zeichen, `vertonen --ja` erzeugt je Sprecher eine Aufnahme mit Wortzeiten und schneidet sie zusammen. Jeder Aufruf mit `--ja` kostet erneut.
2. **ElevenLabs-Connector oder Weboberfläche:** alle Zeilen eines Sprechers in einem Stück erzeugen, Leerzeile dazwischen. Speichern als `03_Audio/roh/erzaehler.mp3` und `roh/singular.mp3`, dann `python singular.py schneiden`.
3. **Eigene Aufnahme:** ebenso, zwischen den Zeilen gut eine Sekunde Pause lassen.

Wortzeiten sind bei Weg 2 und 3 optional: `roh/<sprecher>.json` mit `{"words":[{"word","start","end"}]}` (etwa aus einer Transkription). Fehlen sie oder passt die Wortzahl nicht, wird an den Pausen geteilt. Dann den ausgegebenen Zeitplan gegen die Aufnahme hören, `wort()` ist in diesem Fall nur ungefähr.

`schneiden` kürzt lange Pausen, gleicht die Lautstärke beider Sprecher an, setzt die `pause`-Werte aus `dialog.json` und schreibt `voice.wav`, `zeiten.json` und `figur/data.js` samt Mundbewegung. Änderst du nur Pausen, reicht erneut `schneiden`, das kostet nichts.

## Geräusche
Die Zeitpunkte liefert die Regie. Klänge kommen aus `03_Audio/sfx/<name>1.mp3`, `<name>2.wav` und so weiter, mehrere Fassungen wechseln sich ab. Fehlt eine Datei, wird ein eingebauter synthetischer Klang genommen (lizenzfrei).
Namen: schritt, stampfen, huepfer, hut, plopp, schreck, wachsen, weg, gelaende, kratzen, reissen, saite, seil, ribbeln.
`klang.json`: `sfx: false` schaltet alle ab, `sfx_pegel: -4` macht sie leiser, `geraeusche` enthält die Prompts für `geraeusche --ja`.

## Musik
Kleine, freche Jazzbesetzung ohne Gesang, viel Platz. Eine Datei in `03_Audio/musik/` genügt, sie wird wiederholt, unter der Stimme um 8 dB abgesenkt und am Ende ausgeblendet. Fremde Musik sofort mit `mgt lizenz add` eintragen.

## Ziel
−14 LUFS, höchstens −1 dBTP. `export` stellt das ein und misst nach. Klang kann der Agent nur messen: Vor der Abnahme den Nutzer bitten, einmal mit Ton anzusehen.
