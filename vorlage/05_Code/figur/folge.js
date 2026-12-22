// Regie der Folge. Zeiten hängen am Dialog: von(5) = Beginn von Zeile 5, bis(5) = ihr Ende, wort(7, 'Preis') = Beginn des Worts.
// So passt die Regie auch nach einer Neuvertonung. Alle Felder: references/regie.md. BEISPIEL „Inflation“, für das eigene Thema ersetzen.
Singular.folge(({ von, bis, wort, dauer }) => ({
  start: 0,
  dinge: [
    { x: -470, form: 'geldsack', von: wort(1, 'gespart') - .1 },
    { x: 330, form: 'brot', von: wort(3, 'Brot') - .1, weg: wort(5, 'Inflation') + .5 },
    { x: 1290, form: 'brot', von: wort(5, 'Brot'), weg: von(9) - .5 },
    { x: 1330, form: 'stapel', von: von(9) + .1, weg: wort(9, 'kauft') },
    { x: 1330, form: 'stapel', s: .4, von: wort(9, 'kauft') + .3 },
  ],
  gelaende: [ // Der Preis ist eine Treppe, die erst vor ihm wächst und dann noch einmal
    [wort(5, 'Preis') - .1, 1.1, [[300, 0], [301, 90], [560, 90], [561, 180], [820, 180], [821, 270]]],
    [wort(7, 'Preis') - .1, .8, [[300, 0], [301, 90], [560, 90], [561, 180], [820, 180], [821, 270], [1215, 270], [1216, 520]]],
    [von(9) - .5, .7, [[300, 0], [301, 90], [560, 90], [561, 180], [820, 180], [821, 270]]],
  ],
  gehen: [[von(7), von(7) + 4.6]],
  gesten: [
    [2.4, 'gruesst', 1.1], [von(2), 'summt', bis(2) - von(2) + .3], [wort(3, 'Brot'), 'zeigt', 1.1], [von(4) - .1, 'jubelt', 1.1],
    [wort(5, 'Preis') + .1, 'schautHoch', 1.6], [von(6) - .1, 'erschrickt', 1.3],
    [von(8) - .1, 'tobt', bis(8) - von(8) + .3], [von(9) + .2, 'schautRunter', 1.2], [wort(9, 'kauft') + .2, 'beugtSich', 1.3], [von(10) - .1, 'seufzt', 1.2],
  ],
  laune: [[von(8) - .15, 'wut'], [von(9), 'ruhig']],
  kamera: [
    [wort(5, 'Inflation'), { zoom: .66, bei: 560, hoch: -60 }, 1.3],
    [von(7), { zoom: .72, vor: .2 }, 1.5],
    [von(9) - .3, { zoom: 1, vor: .15 }, .8],
  ],
  ende: { art: 'versinkt', t: wort(11, 'kleiner') },
}));
