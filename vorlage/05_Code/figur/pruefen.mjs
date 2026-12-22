// Prüft eine Folge Bild für Bild. node pruefen.mjs [16x9|9x16|4x5|1x1|klaenge]   Exit 1 = beheben
import './data.js'; import './kern.js'; import './formen.js'; import './buehne.js'; import './folge.js';
const S = Singular, D = SINGULAR_DATA, FM = process.argv[2] || '16x9';
if (FM === 'klaenge') { console.log(JSON.stringify(S.klaenge ? S.klaenge() : [])); process.exit(0); }
const mangel = {}, melde = (k, t) => { (mangel[k] = mangel[k] || []).push(t); }; let v, oben = [1e9], luecke = 0;
for (let i = 0; i < D.frames; i++) { const t = i / D.fps, f = S.frame(t, FM);
  if (/NaN|undefined|Infinity/.test(JSON.stringify([f.paths, f.eye, f.bg]))) melde('Ungültige Zahlen im Bild', t);
  if (i > 60) {
    if (v && Math.hypot(f.eye.x - v.x, f.eye.y - v.y) > 120 * S.F[FM].h / 1080) melde('Figur springt (Bewegung zu schnell)', t);
    if (f.eye.rx > 1 && f.oben < 8) melde('Figur ragt oben aus dem Bild (zoom kleiner oder hoch größer)', t);
    if (f.eye.rx > 1 && f.rand < 20) melde('Figur ragt seitlich aus dem Bild (kamera anpassen)', t);
    if (f.imLoch) melde('Figur steht über einem offenen Loch', t);
    if (f.fein.length) melde('Lose Striche', t);
    if (f.paths.length > f.soll) melde('Linie unnötig unterbrochen', t);
    if (f.oben < oben[0]) oben = [f.oben, t];
    const [kopf, ...rest] = f.teile, P = [kopf[kopf.length - 1], ...rest.flat()];
    for (let k = 1; k < P.length; k++) luecke = Math.max(luecke, Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]));
    for (const n of f.halb || []) melde(`„${n}“ steht zu nah an der Figur und bleibt halb geduckt (x weiter weg oder früher weg)`, t);
  }
  v = f.eye; }
if (luecke > 9) melde(`Umriss der Figur hat einen Sprung (${luecke.toFixed(1)} Einheiten), kern.js verändert?`, 0);
for (const k of Object.keys(mangel)) if (k.includes('halb geduckt') && mangel[k].length < D.fps) delete mangel[k]; // kurzes Ducken beim Vorbeigehen ist gewollt
if (S.regie) { // Geist des Stils: Der Zeichner patzt, Herr Singular beschwert sich, es wird ausgebessert (nicht bei voller Handregie)
  const Z = S.regie.patzer, soll = Math.max(1, Math.round(D.duration / 90)), sagt = (a, b) => D.zeilen.some(l => l.sprecher === 'singular' && l.start < b && l.end > a);
  if (Z.length < soll) melde(`Zu wenige Zeichnerfehler: ${Z.length} von ${soll} (Feld patzer, references/regie.md)`, 0);
  for (const [a, b, c, was] of Z) { if (!(b - a >= .5 && c > b && c < D.duration)) melde(`Zeichnerfehler „${was}“: Reihenfolge Fehler, mindestens 0,5 s später Beschwerde, dann Ausbesserung`, a); if (!sagt(b - .3, c + .3)) melde(`Zeichnerfehler „${was}“: Herr Singular beschwert sich nicht`, b); }
}
const e = Object.entries(mangel);
console.log(`${FM}: ${D.frames} Bilder, ${D.duration} s${D.stumm ? ' (Zeiten geschätzt, noch ohne Stimme)' : ''}. Luft über dem Hut mindestens ${oben[0].toFixed(0)} px bei ${oben[1].toFixed(1)} s.`);
for (const [k, T] of e) console.log(`- ${k}: ${T.length} Bilder, ${T[0].toFixed(2)} bis ${T[T.length - 1].toFixed(2)} s`);
console.log(e.length ? 'NICHT BESTANDEN' : 'Bestanden: eine durchgehende Linie, nichts springt, nichts ragt heraus.' + (S.regie ? ` Zeichnerfehler: ${S.regie.patzer.length}.` : ''));
process.exit(e.length ? 1 : 0);
