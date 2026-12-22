# Regie: `05_Code/figur/folge.js`

```js
Singular.folge(({ von, bis, wort, dauer }) => ({
  start: 0,                 // Weltposition der Figur zu Beginn
  gehen:    [[von(7), von(7) + 4.6]],
  gesten:   [[von(4) - .1, 'jubelt', 1.1]],
  laune:    [[von(8) - .15, 'wut'], [von(9), 'ruhig']],
  dinge:    [{ x: 330, form: 'brot', von: wort(3, 'Brot') - .1, weg: von(5) }],
  gelaende: [[von(5), 1.1, [[300, 0], [301, 90], [560, 90]]]],
  loecher:  [{ x: 900, breite: 380, von: von(6), zu: bis(9) }],
  kamera:   [[von(5), { zoom: .66, bei: 560 }, 1.3]],
  klaenge:  [[von(6), 'schreck', -13]],
  patzer:   [[wort(3, 'Brot') - .1, von(4), bis(4) + .6, 'Kaktus statt Brot']],
  ende:     { art: 'versinkt', t: wort(11, 'kleiner') },
}));
```

`von(n)` / `bis(n)`: Beginn und Ende der Dialogzeile n (ab 1). `wort(n, 'Preis')`: Beginn des Worts in Zeile n. `dauer`: Länge der Folge. Bild kommt 0,1 s **vor** dem Wort: `wort(3, 'Brot') - .1`.

**Maße:** Einheiten sind unabhängig vom Format. Die Figur ist 480 hoch, steht mit den Füßen von x−62 bis x+91, der Arm reicht ausgestreckt bis x+210. Bei Zoom 1 sieht man in 16:9 rund 1.480 Einheiten Breite, in 9:16 rund 830.

## Felder

**`gehen`** `[beginn, ende, tempo = 200]`. Tempo in Einheiten pro Sekunde, 120 schleicht, 300 eilt, negativ geht rückwärts. Strecke ≈ Tempo × (Dauer − 0,2) + 24 Rutscher. Zwischen zwei Strecken mindestens 0,5 s Stand.

**`gesten`** `[beginn, name, dauer]`. Übersicht: `bilder/gesten.png`.

| Name | Wofür |
|---|---|
| `gruesst` | Hand hoch, Hut hüpft. Vorstellung |
| `summt` · `nickt` · `schuettelt` | zu passenden Brabbelzeilen |
| `zeigt` · `zeigtHoch` | lenkt den Blick auf ein Ding |
| `schautHoch` · `schautRunter` · `beugtSich` | auf Hohes, auf Niedriges, in ein Loch |
| `erschrickt` · `staunt` · `ducktSich` | Reaktion, 0,8 bis 1,3 s |
| `wartet` | ungeduldig |
| `schimpft` | Finger in der Luft, vor dem Toben |
| `tobt` | Wutausbruch mit Stampfen, Linie schlägt Wellen. Immer mit Laune `wut` |
| `autsch` | hüpft vor Schmerz |
| `zieht` | Anstrengung, stemmt sich zurück |
| `jubelt` · `seufzt` | Freude, Niederlage |

Gesten dürfen sich überlappen, die spätere gewinnt. Beim Gehen nur `gruesst`, `summt`, `schautHoch`.

**`laune`** `[zeit, 'ruhig' | 'wut' | 'froh', dauer?]`. Steuert Hintergrund und Augenlid.

**`dinge`** `{ x, form, von, weg?, s?, dauer?, duckt?, wiegt?, klang? }`. Wachsen bei `von` aus der Linie, verschwinden bei `weg` in ihr. `s` = Größe. `x` ist die linke Kante. Kommt die Figur näher als etwa 90 Einheiten, duckt sich das Ding und lässt sie vorbei. Bleibt sie dort stehen, meldet es `pruefen`. `wiegt: 8` lässt es schwanken.

Fertige Formen (`bilder/formen.png`): haus, fabrik, burg, pyramide, berg, turm, tuer, wand, schild, baum, kaktus, blume, welle, muenze, stapel, geldsack, tasche, brot, bett, uhr, birne, buch, handy, rechner, schloss, zahnrad, herz, puls, balken, pfeilhoch, frage, ausruf.

**Eigene Formen** vor `Singular.folge(...)`:
```js
Singular.formen.zelt = [[0, 0, 1], [130, 220, 1], [260, 0, 1]];
```
Ein einziger Zug von `[0, 0]` nach `[breite, 0]`, y nach oben. Dritter Wert: `1` spitze Ecke, größer als 1 Rundung, ohne Wert weicher Bogen. Regeln: nur der **Umriss**, an dem man das Ding sofort erkennt; 8 bis 25 Punkte; sich nicht selbst kreuzen; Höhe 150 bis 400; Verbindung zur Linie sichtbar (Stiel, Sockel, Füße). Erkennt man es im Kontaktbogen nicht ohne Erklärung, ist es die falsche Form.

**`gelaende`** `[zeit, übergang, [[x, höhe, rundung?], ...]]`. Der Boden selbst verändert sich: Treppe, Berg, Kurve, Abgrund. Außerhalb der Punkte bleibt er auf der Höhe des ersten bzw. letzten Punkts. Die Figur steht immer darauf und wird mitgehoben, die Kamera folgt. Senkrechte Stufe: zwei Punkte mit x-Abstand 1. Mindestens 170 Abstand zur nächsten Stufe, wenn er davor stehen bleibt. Neue Profile ersetzen das alte weich.

**`loecher`** `{ x, breite?, von?, zu? }`. Die Linie reißt, die losen Enden stehen hoch. Vor dem Loch stehen bleiben (letztes x ungefähr Lochkante − 100), erst nach `zu` hinüber.

**`kamera`** `[zeit, { zoom, vor | bei, hoch, zoomSchmal }, dauer = 1.2]`. Ohne Eintrag folgt sie der Figur. `vor`: wie weit links der Mitte die Figur steht (0,2 = viel Platz nach rechts). `bei`: fester Weltpunkt. `hoch`: Ausschnitt nach oben schieben (Minus = nach unten). `zoom` .6 bis 1.1. `zoomSchmal` nur für Hochformate.

**`patzer`** `[fehler sichtbar, beschwerde, ausgebessert, 'was']`. Pflicht, siehe „Der Geist“ in `stil.md`. Das Feld zeichnet nichts, es meldet die Zeichnerfehler an `pruefen`: mindestens einer je 90 Sekunden, Beschwerde frühestens 0,5 s nach dem Fehler, Herr Singular muss dabei sprechen. Gezeichnet wird mit den normalen Feldern:
```js
dinge: [
  { x: 330, form: 'kaktus', von: wort(3, 'Brot') - .1, weg: bis(4) + .1 },  // falsch, verschwindet nach der Beschwerde
  { x: 330, form: 'brot',   von: bis(4) + .6 },                             // richtig, 0,5 s Abstand
],
loecher: [{ x: 900, breite: 420, von: von(6), zu: bis(7) - .5 }],           // Boden vergessen, schließt sich auf Zuruf
gesten:  [[wort(3, 'Brot') + .2, 'erschrickt', .9], [von(4) - .1, 'schimpft', bis(4) - von(4) + .3]],
```
Der nächsten Zeile in `dialog.json` eine `pause` ab 1 geben, sonst redet der Erzähler in die Ausbesserung.

**`ende`** `{ art: 'aufribbeln', t }` braucht mindestens 5 s bis zum Schluss: Boden zieht sich ein, er löst sich vom Rücken bis zum Gesicht auf, das Auge plumpst auf die Linie. `{ art: 'versinkt', t }`: er taucht in die Linie. Ohne `ende` bleibt er stehen oder geht aus dem Bild.

**`klaenge`** `[zeit, name, pegel, länge?]` für Zusätzliches. Schritte, Stampfen, Wachsen, Reißen, Aufribbeln entstehen von selbst.

**`untertitel: true`** zeigt den Erzählertext unten.

## Vorgehen
1. Pro Dialogzeile einen Satz notieren: Was macht die Linie, was macht er?
2. Weltpositionen festlegen: Wo steht er, wie weit läuft er, wo wächst was.
3. `folge.js` schreiben, `python singular.py stumm`, `pruefen`.
4. `bogen` mit einem Zeitpunkt pro Zeile plus Anfang und Ende jeder großen Bewegung.
5. Bild ansehen, korrigieren, wiederholen.

## Checkliste am Kontaktbogen
- [ ] Figur gut im Bild, Hut und Hände nicht abgeschnitten
- [ ] Zeichnerfehler: je ein Bild vom Fehler, von der Beschwerde und vom Ergebnis. Erkennt man den Fehler sofort?
- [ ] Jedes Ding ohne Erklärung erkennbar
- [ ] Kein Arm kreuzt ein Ding
- [ ] Linie läuft überall durch, keine doppelten Striche
- [ ] In jeder Zeile passiert etwas, nie länger als 4 s ohne Bewegung
- [ ] Rot nur beim Wutausbruch

## Wenn die Bühne nicht reicht
Greifen, Werfen, fallende Gegenstände, Dinge unter den Füßen: `beispiele/das-loch/folge.js` zeigt die volle Handregie. Dort setzt die Folge `Singular.frame` selbst und nutzt nur `kern.js`. Ansehen: `python <skill>/scripts/neue_folge.py <ordner> --beispiel das-loch`, dann `einrichten` und `bogen`. In diesem Beispiel nur `pruefen` und `bogen` benutzen, `stumm` würde seine gemessenen Zeiten überschreiben.
