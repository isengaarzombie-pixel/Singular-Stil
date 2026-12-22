// Regie der Folge. Zeiten hängen am Dialog: von(5) = Beginn von Zeile 5, bis(5) = ihr Ende, wort(7, 'Preis') = Beginn des Worts.
// So passt die Regie auch nach einer Neuvertonung. Alle Felder: references/regie.md. BEISPIEL „Inflation“, für das eigene Thema ersetzen.
Singular.folge(({ von, bis, wort, dauer }) => ({
  start: 0,
  dinge: [
    { x: -470, form: 'geldsack', von: wort(1, 'gespart') - .1 },
    { x: 330, form: 'kaktus', von: wort(3, 'Brot') - .1, weg: bis(4) + .1 }, // Zeichnerfehler: Kaktus statt Brot
    { x: 330, form: 'brot', von: bis(4) + .6, weg: wort(6, 'Inflation') + .5 },
    { x: 1290, form: 'brot', von: wort(6, 'Brot'), weg: von(10) - .5 },
    { x: 1330, form: 'stapel', von: von(10) + .1, weg: wort(10, 'kauft') },
    { x: 1330, form: 'stapel', s: .4, von: wort(10, 'kauft') + .3 },
  ],
  gelaende: [ // Der Preis ist eine Treppe, die erst vor ihm wächst und dann noch einmal
    [wort(6, 'Preis') - .1, 1.1, [[300, 0], [301, 90], [560, 90], [561, 180], [820, 180], [821, 270]]],
    [wort(8, 'Preis') - .1, .8, [[300, 0], [301, 90], [560, 90], [561, 180], [820, 180], [821, 270], [1215, 270], [1216, 520]]],
    [von(10) - .5, .7, [[300, 0], [301, 90], [560, 90], [561, 180], [820, 180], [821, 270]]],
  ],
  gehen: [[von(8), von(8) + 4.6]],
  gesten: [
    [2.4, 'gruesst', 1.1], [von(2), 'summt', bis(2) - von(2) + .3], [wort(3, 'Brot') + .2, 'erschrickt', .9], [von(4) - .1, 'schimpft', bis(4) - von(4) + .3], [von(5) - .1, 'jubelt', 1.1],
    [wort(6, 'Preis') + .1, 'schautHoch', 1.6], [von(7) - .1, 'erschrickt', 1.3],
    [von(9) - .1, 'tobt', bis(9) - von(9) + .3], [von(10) + .2, 'schautRunter', 1.2], [wort(10, 'kauft') + .2, 'beugtSich', 1.3], [von(11) - .1, 'seufzt', 1.2],
  ],
  laune: [[von(9) - .15, 'wut'], [von(10), 'ruhig']],
  kamera: [
    [wort(6, 'Inflation'), { zoom: .66, bei: 560, hoch: -60 }, 1.3],
    [von(8), { zoom: .72, vor: .2 }, 1.5],
    [von(10) - .3, { zoom: 1, vor: .15 }, .8],
  ],
  patzer: [[wort(3, 'Brot') - .1, von(4), bis(4) + .6, 'Kaktus statt Brot']], // Pflicht: Fehler, Beschwerde, Ausbesserung
  ende: { art: 'versinkt', t: wort(12, 'kleiner') },
}));
