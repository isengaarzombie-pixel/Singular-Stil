// Herr Sebastian Singular: Figur und Linienwerkzeuge. NICHT ÄNDERN, hier steckt der Stil.
// Der ganze Körper ist EIN Umriss: outline(p) liefert ihn als Punktliste zu einer Pose p.
(function (G) {
  // Bildformate: Größe und Höhe der Bodenlinie
  const F = {
    '16x9': { w: 1920, h: 1080, gy: 734 },
    '9x16': { w: 1080, h: 1920, gy: 1250, schmal: 1 },
    '4x5': { w: 1080, h: 1350, gy: 960, schmal: 1 },
    '1x1': { w: 1080, h: 1080, gy: 800, schmal: 1 },
  };
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, p) => a + (b - a) * p;
  const E = {
    io: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2,
    out: x => 1 - Math.pow(1 - x, 4),
    back: x => 1 + 2.7 * Math.pow(x - 1, 3) + 1.7 * Math.pow(x - 1, 2),
    lin: x => x,
  };
  // Bewegungsspur: ab Zeit t in dauer s zum Wert gehen, sonst halten
  function mv(t, v, keys) {
    for (const [t0, to, d, e] of keys) if (t >= t0) v = lerp(v, to, E[e || 'io'](clamp((t - t0) / d)));
    return v;
  }
  const rot = (x, y, deg) => { const r = deg * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return [x * c - y * s, x * s + y * c]; };

  // Punkte [x, y, r]: r = 1 spitze Ecke, r > 1 Gerade mit Rundung, ohne r weicher Bogen.
  // Lange Geraden, klare Ecken und ruhige Bögen statt Kurven durch jeden Punkt.
  function knick(P, i) {
    const p = P[i], a = P[i - 1], b = P[i + 1];
    if (!a || !b || p[2] === 1) return null;
    const la = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, lb = Math.hypot(p[0] - b[0], p[1] - b[1]) || 1;
    const m = p[2] ? Math.min(p[2], la / 2, lb / 2) : 0, ra = p[2] ? m : la / 2, rb = p[2] ? m : lb / 2;
    const zu = (q, l, d) => [p[0] + (q[0] - p[0]) * d / l, p[1] + (q[1] - p[1]) * d / l];
    const A = zu(a, la, ra), B = zu(b, lb, rb);
    return [A, zu(a, la, ra * .4), zu(b, lb, rb * .4), B];
  }
  function toPath(P) {
    const f = q => q[0].toFixed(1) + ' ' + q[1].toFixed(1);
    let d = 'M' + f(P[0]);
    for (let i = 1; i < P.length; i++) {
      const k = knick(P, i);
      d += k ? `L${f(k[0])}C${f(k[1])} ${f(k[2])} ${f(k[3])}` : 'L' + f(P[i]);
    }
    return d;
  }

  // Glatte Kurve DURCH die Punkte (Catmull-Rom), c = 1 ist eine Ecke. Ergebnis: dichte Punktliste
  function kurve(P, marken, glatt = 3) {
    const out = [];
    P.forEach((b, i) => {
      if (marken && b[3]) marken[b[3]] = out.length;
      const c = P[i + 1]; if (!c) { out.push([b[0], b[1], 1]); return; }
      const a = b[2] === 1 || !i ? [2 * b[0] - c[0], 2 * b[1] - c[1]] : P[i - 1];
      const d = c[2] === 1 || !P[i + 2] ? [2 * c[0] - b[0], 2 * c[1] - b[1]] : P[i + 2];
      const l = (p, q) => Math.sqrt(Math.hypot(p[0] - q[0], p[1] - q[1])) || .01, t1 = l(a, b), t2 = t1 + l(b, c), t3 = t2 + l(c, d);
      const n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 4));
      for (let j = 0; j < n; j++) {
        const t = lerp(t1, t2, j / n), q = [0, 1].map(k => {
          const A1 = lerp(a[k], b[k], t / t1), A2 = lerp(b[k], c[k], (t - t1) / (t2 - t1)), A3 = lerp(c[k], d[k], (t - t2) / (t3 - t2));
          return lerp(lerp(A1, A2, t / t2), lerp(A2, A3, (t - t1) / (t3 - t1)), (t - t1) / (t2 - t1)); });
        out.push([q[0], q[1], 1, j || b[2] !== 1 ? 0 : 1]);
      }
    });
    // Nachglätten zwischen den Ecken, damit keine Knicke an den Stützpunkten bleiben
    for (let g = 0; g < glatt; g++) { const alt = out.map(q => [q[0], q[1]]);
      for (let i = 1; i < out.length - 1; i++) if (!out[i][3]) for (const k of [0, 1]) out[i][k] = (alt[i - 1][k] + 2 * alt[i][k] + alt[i + 1][k]) / 4; }
    return out.map(q => [q[0], q[1], 1]);
  }

  // Figur nach Entwurf A. Koordinaten im Raster der Vorlage, V() rechnet um: Ursprung zwischen den Füßen, y nach oben
  const MS = .345, V = (x, y, c, n) => [(x - 470) * MS, (1455 - y) * MS, c, n];
  const HUT = V(530, 300), AUGE = V(660, 425), HALS = V(545, 640);
  function koerper(p) { // Biegung als echter Bogen: Formen bleiben erhalten; Stauchen, Hüpfen
    const k = p.bend * .0018;
    return ([x, y, c]) => {
      x *= 2 - p.sq; y = y * p.sq + p.lift * clamp((y - 10) / 28);
      const a = k * Math.max(y, 0); if (Math.abs(k) < 1e-6) return [x, y, c];
      return [(1 - Math.cos(a)) / k + x * Math.cos(a), (y > 0 ? Math.sin(a) / k : y) - x * Math.sin(a), c];
    };
  }
  function kopf(p) { // Kopf dreht weich aus dem Hals heraus
    return ([x, y, c]) => { const w = clamp((y - 215) / 95), [a, b] = rot(x - HALS[0], y - HALS[1], p.head * (p.head < 0 ? .4 : .85) * w * w * (3 - 2 * w)); return [a + HALS[0], b + HALS[1], c]; };
  }
  // Silhouette: Linie P läuft außen um die Form A herum (A in Laufrichtung). Was vor dem Körper liegt, bleibt unsichtbar
  function umfahren(P, A) {
    const schnitt = (a, b, c, d) => { const x = b[0] - a[0], y = b[1] - a[1], u = d[0] - c[0], v = d[1] - c[1], n = x * v - y * u; if (Math.abs(n) < 1e-9) return null;
      const s = ((c[0] - a[0]) * v - (c[1] - a[1]) * u) / n, w = ((c[0] - a[0]) * y - (c[1] - a[1]) * x) / n; return s >= 0 && s <= 1 && w >= 0 && w <= 1 ? [s, w] : null; };
    const pkt = (a, b, s) => [lerp(a[0], b[0], s), lerp(a[1], b[1], s), 1], X = [];
    for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < A.length - 1; j++) { const h = schnitt(P[i], P[i + 1], A[j], A[j + 1]); if (h) X.push([i + h[0], j + h[1], pkt(P[i], P[i + 1], h[0])]); }
    const out = []; let pos = 0;
    for (;;) {
      const rein = X.filter(x => x[0] > pos + 1e-6).sort((a, b) => a[0] - b[0]).find(a => X.some(b => b[1] > a[1] + 1e-6 && b[0] > a[0] + 1e-6)); if (!rein) break;
      const raus = X.filter(b => b[1] > rein[1] + 1e-6 && b[0] > rein[0] + 1e-6).sort((a, b) => a[1] - b[1])[0];
      for (let i = Math.ceil(pos); i <= rein[0]; i++) out.push(P[i]);
      out.push(rein[2]); for (let j = Math.ceil(rein[1]); j <= raus[1]; j++) out.push(A[j]);
      out.push(raus[2]); pos = raus[0];
    }
    for (let i = Math.ceil(pos); i < P.length; i++) out.push(P[i]);
    return out;
  }
  function outline(p) {
    const K = koerper(p), N = kopf(p), m = p.mouth, st = p.step * 13, M = {}, rueck = P => P.slice().reverse();
    const hut = (x, y, c, n) => { const q = V(x, y), [a, b] = rot(q[0] - HUT[0], q[1] - HUT[1], p.hat); return [a + HUT[0], b + HUT[1] + p.hatUp, c, n]; };
    const fuss = (x, y, s, c) => { const q = V(x, y, c); q[0] += s * st * clamp((1330 - 0 - y) / -60); return q; };
    // Alles ein Umriss, unten offen. Lid, Mund, Hutschatten und Arm zweigen ab und laufen auf derselben Spur zurück.
    const z = p.zorn, u = p.staunen, A = (x, y, c) => V(640 + (x - 660) * 1.75, 446 + (y - 425) * 1.75, c);
    const ruecken = kurve([fuss(292, 1455, -1, 1), fuss(287, 1410, -1), fuss(300, 1365, -.4), V(284, 1318), V(222, 1258), V(146, 1165), V(105, 1045), V(110, 920), V(160, 795), V(240, 678), V(303, 572), V(328, 480), hut(340, 405, 1)], null, 8);
    const lid = kurve([V(735, 402, 1), A(690, 402 + 9 * z - 9 * u), A(650, 394 + 3 * z - 15 * u), A(618, 404 - 8 * z - 7 * u, 1)]);
    const hutLinie = kurve([hut(340, 405, 1), hut(250, 435), hut(211, 415), hut(250, 372), hut(330, 330, 1), hut(306, 235), hut(330, 150), hut(410, 90), hut(520, 70), hut(610, 92), hut(670, 160), hut(705, 258, 1), hut(790, 260), hut(842, 280), hut(800, 308), hut(715, 325, 1)]);
    const stirn = kurve([hut(715, 325, 1), ((a, b) => [(a[0] + b[0]) / 2 + 3, (a[1] + b[1]) / 2])(hut(715, 325), V(735, 402)), V(735, 402, 1)]);
    const gesicht = kurve([V(735, 402, 1), V(734, 432, 1), V(800, 455), V(852, 510), V(835, 550), V(790, 558), V(750, 545), V(738, 532, 1), V(738, 573 - 8 * m, 1), V(684, 577, 1), V(738 - 14 * m, 580 + 56 * m, 1)]);
    // Arm: dick an der Schulter, schmal am Handgelenk
    const kappe = (a, g) => a < g - 25 ? a : g - 25 + 25 * Math.tanh((a - g + 25) / 25); // Hand bleibt vor dem Gesicht frei
    // In Ruhe baumelt der Arm seitlich am Körper herunter, Gesten heben ihn nach vorn; die Hand schwingt nach
    const w1 = (p.arm - 38) * 1.45 + 6, hebt = clamp((w1 - 22) / 45), rad = Math.PI / 180;
    const g1 = kappe(w1, 98), g2 = kappe(w1 + 9 + p.elbow * .9 * clamp(w1 / 35), 138);
    const ruhe = (1 - clamp((w1 - 20) / 35)) * (1 - p.point) * (1 - p.faust), g3 = g2 - 6 * ruhe + p.nach;
    const [d1, d2, d3] = [g1, g2, g3].map(g => [Math.sin(g * rad), -Math.cos(g * rad)]);
    const S = [lerp(54, 59, hebt), lerp(226, 231, hebt)], l1 = lerp(56, 70, hebt), l2 = lerp(50, 66, hebt);
    const El = [S[0] + d1[0] * l1, S[1] + d1[1] * l1], Ha = [El[0] + d2[0] * l2, El[1] + d2[1] * l2];
    const off = (o, d, u, v, c) => [o[0] + d[0] * u - d[1] * v, o[1] + d[1] * u + d[0] * v, c];
    const bis = [d1[0] + d2[0], d1[1] + d2[1]], bl = Math.hypot(...bis) || 1, dm = [bis[0] / bl, bis[1] / bl];
    // Hand offen, zeigend, Faust (gleiche Punktzahl, dadurch überblendbar)
    const offen = [[0, 15, 1], [15, 35], [21, 39], [26, 33], [22, 18, 1], [43, 19], [54, 13], [46, 6], [33, 4, 1], [48, -1], [52, -8], [43, -12], [30, -9, 1], [36, -23], [33, -29], [26, -27], [18, -20], [2, -15, 1]];
    const zeigt = [[0, 15, 1], [10, 29], [18, 33], [25, 27], [24, 17, 1], [63, 20], [74, 12], [63, 3], [34, 3, 1], [41, 1], [42, -6], [37, -10], [29, -8, 1], [34, -13], [32, -20], [25, -22], [16, -19], [2, -15, 1]];
    const faust = [[0, 15, 1], [9, 25], [18, 29], [27, 25], [25, 15, 1], [36, 17], [43, 11], [39, 4], [30, 4, 1], [41, 2], [43, -5], [37, -10], [28, -8, 1], [36, -12], [34, -20], [26, -24], [14, -20], [2, -15, 1]];
    const locker = [[0, 15, 1], [6, 19], [13, 22], [20, 22], [26, 20, 1], [31, 16], [35, 10], [36, 3], [35, -4, 1], [32, -9], [27, -13], [22, -14], [16, -8, 1], [19, -16], [17, -22], [12, -23], [6, -20], [2, -15, 1]]; // runde Hand mit Daumen
    const gr = lerp(1.22, 1.05, ruhe) * clamp(1.1 / p.z, 1, 1.3), mix = (i, k) => lerp(lerp(lerp(offen[i][k], locker[i][k], ruhe), faust[i][k], p.faust), zeigt[i][k], p.point);
    const hand = offen.map((q, i) => off(Ha, i && i < 17 ? d3 : d2, mix(i, 0) * gr, mix(i, 1) * (i && i < 17 ? gr : 1), q[2]));
    const Hals = V(648, 703, 1), kinn = kurve([N(V(738 - 14 * m, 580 + 56 * m, 1)), N(V(714 - 10 * m, 612 + 50 * m)), N(V(700 - 8 * m, 655 + 34 * m)), Hals]);
    const br = lerp(17, 25, hebt);
    const armForm = [...kurve([off(S, d1, -8, 0, 1), off(S, d1, lerp(4, -28, hebt), lerp(3, br, hebt)), off(S, d1, 24, lerp(11, br, hebt)), off(El, dm, 0, lerp(15, 17, hebt)), ...hand]),
      ...kurve([hand[17], off(El, dm, 4, lerp(-16, -20, hebt)), off(S, d1, lerp(24, 34, hebt), lerp(-19, -26, hebt)), off(S, d1, -14, -20, 1)])];
    const bauch = kurve([Hals, V(668, 780), V(694, 880), V(722, 970), V(735, 1060), V(722, 1160), V(684, 1250), fuss(652, 1322, .4), fuss(630, 1384, 1, 1), fuss(698, 1383, 1), fuss(734, 1411, 1), fuss(740, 1455, 1, 1)], null, 6);
    const vorn = umfahren([...kinn, ...bauch.slice(1)], armForm);
    // Zweiter Arm: beim Gehen schwingt er hinten aus dem Umriss heraus
    let rk = ruecken;
    if (p.gegen > .01) { const g = (-14 + 44 * p.gegen) * rad, e = [-Math.sin(g), -Math.cos(g)], S2 = [-62, 214], H2 = [S2[0] + e[0] * 104, S2[1] + e[1] * 104], q = (o, u, v, c) => [o[0] + e[0] * u + e[1] * v, o[1] + e[1] * u - e[0] * v, c];
      rk = umfahren(ruecken, rueck([...kurve([q(S2, 0, 0, 1), q(S2, 6, 17), q(S2, 56, 17), ...locker.map(([u, v, c]) => q(H2, u * 1.05, v, c))]), ...kurve([q(H2, 2, -15, 1), q(S2, 56, -16), q(S2, 6, -17, 1)])])); }
    const kopfLinie = [...rk, ...hutLinie, ...stirn, ...lid, ...rueck(lid), ...gesicht].map(N);
    const linie = [...kopfLinie, ...vorn].map(K);
    const innen = {}, vorHut = rk.length;
    return { linie, innen, teile: [kopfLinie, vorn], hut: vorHut, stirn: vorHut + hutLinie.length, tip: K(off(Ha, d3, 34, 0)), auge: K(N(A(676, 428 - 3 * u))) };
  }

  function mouth(t) { const e = G.SINGULAR_DATA.env, i = t * 30, a = Math.floor(i); return lerp(e[a] || 0, e[a + 1] || 0, i - a); }

  const dist = s => s <= 0 ? 0 : s < .4 ? s * s / .8 : s - .2; // weiches Anlaufen
  const on = (t, a, b, f = .15) => clamp((t - a) / f) * clamp((b - t) / f);

  function dense(P, n) { // in kurze Stücke auflösen (n je Punkt), damit sich die Linie abschneiden lässt
    const out = [];
    P.forEach((p, i) => { const k = knick(P, i);
      for (let j = 0; j < n; j++) { if (!k) { out.push([p[0], p[1], 1]); continue; }
        const u = j / (n - 1), v = 1 - u, q = m => v * v * v * k[0][m] + 3 * v * v * u * k[1][m] + 3 * v * u * u * k[2][m] + u * u * u * k[3][m]; out.push([q(0), q(1), 1]); }
    });
    return out;
  }
  // Teil einer dichten Punktliste ab/bis zu einer gebrochenen Position
  const at = (D, u) => { const i = Math.min(D.length - 2, Math.floor(u)), f = u - i; return [lerp(D[i][0], D[i + 1][0], f), lerp(D[i][1], D[i + 1][1], f), 1]; };
  const upTo = (D, u) => u >= D.length - 1 ? D : [...D.slice(0, Math.floor(u) + 1), at(D, u)];
  const from = (D, u) => u <= 0 ? D : u >= D.length - 1 ? [D[D.length - 1]] : [at(D, u), ...D.slice(Math.floor(u) + 1)];

  G.Singular = { F, clamp, lerp, E, mv, rot, knick, toPath, kurve, umfahren, outline, mouth, dist, on, dense, at, upTo, from };
})(globalThis);
