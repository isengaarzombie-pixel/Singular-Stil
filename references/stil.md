# Der Stil

## Figur
- **Herr Sebastian Singular.** Beim ersten Mal voller Name, danach „Herr Singular“.
- Weicher Hut mit geschwungener Krempe, Knollennase, Birnenkörper, schwere Augenlider. Grantig, stolz, schnell beleidigt, schnell versöhnt.
- Nur die **Außenlinie einer dreidimensionalen Person**. Was vor dem Körper liegt, bleibt unsichtbar: In Ruhe steht vom Arm nur die Hand an der Hüfte heraus. Beim Gehen schwingt eine Hand vorne, die andere hinten aus dem Umriss.
- Der Arm baumelt seitlich. Nie steif, nie als eigene Form auf den Körper gezeichnet.
- Unten ist die Figur offen: Die Bodenlinie wird am Schuh zum Bein und läuft auf der anderen Seite weiter. Sie geht nie durch die Schuhe.
- Er schaut immer nach rechts. Er kann rückwärts gehen, aber sich nicht umdrehen.
- All das erledigt `kern.js`. Gezeichnet wird er nie neu.

## Der Geist: Zeichner gegen Figur
Herr Singular weiß, dass er gezeichnet wird. Der Zeichner ist unsichtbar, schlampig und gibt nie eine Antwort außer der nächsten Linie. Dieser Streit trägt jede Folge, egal welches Thema.

Der Ablauf hat immer vier Takte:
1. **Fehler** (1 bis 2 s stehen lassen): Der Zeichner vergisst etwas oder zeichnet etwas Falsches. Der Erzähler redet ungerührt weiter.
2. **Beschwerde:** Herr Singular stutzt, schimpft nach oben oder zeigt hin. „Hallo? Drucki, drucki! Zack, zack!“, „Nö! Da drübi! Da!“, „Ö? Ö? Ö?“. „Skribolo“ ist sein Wort für den Zeichner.
3. **Ausbesserung:** Das Falsche verschwindet in der Linie, das Richtige wächst heraus. Der Erzähler wartet solange (Pause ab 1 s).
4. **Quittung:** Er nickt, freut sich oder findet das Nächste.

Bild: `bilder/zeichnerfehler.png`.

| Art | Beispiel |
|---|---|
| Vergessen | Mitten im Weg fehlt der Boden. Er ruft, die Linie schließt sich |
| Falsches Ding | Kaktus statt Brot, Zwei statt Eins |
| Wörtlich genommen | Der Erzähler sagt „Zentralbank“, gezeichnet wird eine Parkbank |
| Falscher Ort | Die Wahlurne steht hinter ihm |
| Falsche Größe | Der Geldsack ist winzig. Er tobt, bekommt einen riesigen, und der schrumpft |
| Boshaft erfüllt | Er bekommt genau, was er verlangt hat, und es schadet ihm |

- Mindestens einer pro Folge, etwa einer je 90 Sekunden, der erste in den ersten 45 Sekunden. Arten wechseln, keine zweimal hintereinander.
- Der Fehler muss **ohne Erklärung als Fehler erkennbar** sein: deutlich falsches, bekanntes Ding. Etwas bloß Umgedrehtes oder Schiefes erkennt niemand.
- Er darf die Sachaussage nicht verfälschen. Zahlen, Säulen und Kurven bleiben richtig, falsch ist die Requisite.
- Am besten hängt der Fehler am Thema.

## Bild
- Strich 11 px bei 1080 Zeilen, weiß, runde Enden. Hintergrund eine Farbfläche.
- Blau `#2A66A8` ruhig, Rot `#BF3329` Wut, Grün `#2B7549` versöhnt. Rot kommt schlagartig (0,15 s), der Rest weich (0,6 s). Rot höchstens ein- bis zweimal, sonst verliert es seine Kraft.
- Große, ruhige Flächen. Zwei bis drei Dinge gleichzeitig im Bild sind genug.
- Keine Schrift im Bild. Zahlen spricht der Erzähler, gezeigt wird der Verlauf: höher, länger, weg. Untertitel sind möglich, aber aus.
- Kein Schnitt. Die Kamera wandert oder zoomt.

## Geschichte
Aufbau für 45 bis 60 Sekunden, etwa 16 Dialogzeilen und 80 bis 110 Erzählerwörter:

1. **Vorstellung** (0–7 s): Linie zeichnet sich, er taucht auf, ein Satz zur Ausgangslage.
2. **Störung** (bis 15 s): Die Linie tut etwas Unerwartetes. Das ist das Thema.
3. **Ärger** (bis 25 s): Er versteht es nicht und tobt. Rot.
4. **Falsche Hilfe** (bis 40 s): ein oder zwei Versuche, die es schlimmer machen und dabei das Thema erklären.
5. **Einsicht** (bis 48 s): Ruhe, der Kernsatz des Erzählers. Oft grün.
6. **Umkehr** (Rest): Der Schluss dreht die Lösung gegen ihn.

20 bis 30 Sekunden: nur 1, 2, 3, 5 mit Gag. 90 bis 120 Sekunden: Stufe 4 mit drei Versuchen, die sich steigern.

## Sprache
- **Erzähler:** trocken, knapp, amtlich. Höchstens zwölf Wörter pro Satz. Er bewertet nichts und lacht nicht. Er sagt, was ist, das Bild widerspricht oder übertreibt.
  - Gut: „Zuständig ist der Zeichner. Herr Singular reicht Beschwerde ein.“
  - Schlecht: „Oh nein, jetzt wird Herr Singular aber richtig wütend!“
- **Herr Singular:** Fantasiesprache mit klarer Stimmung, zwei bis fünf Laute. Wiederkehrende Brocken geben ihm eine Sprache: „Dumdi bamdi, pomm pomm“ (Summen), „Ö? Wa blonka?“ (Verwirrung), „Blonka! Rabutzi! Skribolo, pfratz!“ (Wut), „Aijaijai!“ (Schmerz), „Hnnng! Hopp!“ (Anstrengung), „Hmpf.“ (Kränkung). Neue Brocken gern, echte Wörter nie.
- Erzähler und Figur wechseln sich ab, nie zugleich.
- Zahlen ausschreiben.

## `dialog.json`
```json
{ "titel": "Die Inflation", "sprache": "de", "modell": "eleven_v3", "nachlauf": 2.2,
  "zeilen": [
    { "sprecher": "erzaehler", "text": "Das ist Herr Sebastian Singular.", "pause": 1.2 },
    { "sprecher": "singular", "text": "Ö? Wa blonka?", "sprich": "[confused] Ö? Wa blonka?" } ] }
```
- `sprecher`: `erzaehler` oder `singular`. `pause`: Stille davor in Sekunden (Standard 0,45). Vor Aktionen ohne Worte 0,8 bis 2 geben.
- `sprich`: Fassung für die Stimme mit englischen Tags oder Lautschrift. `text` ist die Fassung für Untertitel und `wort()`.
- `nachlauf`: Stille am Ende. Bei Ende „aufribbeln“ mindestens 5, sonst 1,6 bis 2,5.
- `innenpause`: längste Pause innerhalb einer Zeile (Standard 0,35).

## Verbote
- Keine Innenlinien, Füllungen, Schatten, Glows, Verläufe, zweite Strichfarbe.
- Keine Nachbildung bestehender Linienfiguren: weder Name, Umriss, Stimme noch Musik von „La Linea“ oder anderen.
- Kein sichtbarer Zeichner, keine Hand mit Stift. Man merkt ihn nur an seinen Fehlern.
- Kein Logo, kein Abo-Aufruf im Bild.
