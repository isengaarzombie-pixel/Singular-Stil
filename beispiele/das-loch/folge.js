// Beispiel „Das Loch“: freigegebene Referenzfolge des Singular-Stils (53 s). Volle Handregie statt Bühne (buehne.js):
// zeigt, wie Linie abreißt, Kaktus unter der Figur wächst, Wanne gezeichnet wird und fällt, die Figur am Ende zieht und sich aufribbelt.
(function (G) {
  const S = G.Singular, { F, clamp, lerp, E, mv, rot, knick, toPath, outline, mouth, dist, on, dense, upTo, from } = S;
  const GAP = 430, Z = 1.3, ZK = { '16x9': .79, '9x16': 1.2, '4x5': 1.02, '1x1': .84 }; // Lochbreite, Bildausschnitt, Zoom beim Kaktus
  // Regie über alle Szenen. Kante der Linie: Welt-x 0, andere Seite: GAP.
  const T = { go: 5.2, stop: 11.3, rage: 18.4, calm: 21.9, kaktus: 24.42, kaktusWeg: 28.75, wanne: 30.6, wanneVoll: 32.2, kippt: 33.65,
    greift: 35.0, wirft: 39.88, haelt: 40.2, go2: 42.6, stop2: 48.75, weg: 46.7, auf: 49.6, rest: 51.45, auge: 52.05 };
  function pose(t, fm) {
    const w1 = on(t, T.go, T.stop + .15, .3), w2 = on(t, T.go2, T.stop2 + .15, .3), walk = Math.max(w1, w2), ph = t * 7.2;
    const x = -150 - 200 * 5.9 + 200 * dist(Math.min(t, T.stop) - T.go) + 34 * E.out(clamp((t - T.stop) / .5))
      + 200 * dist(Math.min(t, T.stop2) - T.go2) + 24 * E.out(clamp((t - T.stop2) / .5));
    const rage = mv(t, 0, [[T.rage, 1, .18], [T.calm, 0, .4]]), rs = Math.sin(t * 16.8);
    const beat = Math.abs(Math.sin((t - T.rage) * 8.4)), stomp = Math.pow(1 - beat, 3);
    const pain = on(t, 26.03, 28.7, .12), ps = Math.sin(t * 21), hop = Math.abs(Math.sin((t - 26.03) * 7.5));
    const wait = on(t, 22.9, 24.3) + on(t, 29.6, 30.5), pull = on(t, 35.6, 39.75, .3), tug = Math.sin((t - 35.6) * 9.5);
    const hm = on(t, 7, 9.7, .3) + on(t, 44.4, 46, .3);
    const p = {
      x, gegen: walk * Math.max(0, -Math.sin(ph)),
      bend: mv(t, 0, [[2.8, .35, .5], [4.6, 0, .4], [T.go, .12, .4], [T.stop, -.45, .22, 'out'], [T.stop + .3, .3, .35], [T.stop + .7, 0, .3],
        [12.45, .55, .4], [13.0, .8, .45, 'back'], [14.2, 0, .45, 'back'], [15.2, -.18, .4], [18.35, .3, .2, 'back'], [21.95, -.05, .5],
        [24.4, -.25, .3], [25.3, .15, .4], [28.9, 0, .5], [31.2, .3, .6], [32.6, .7, .3, 'back'], [33.8, .62, .5], [34.5, 0, .4],
        [T.greift - .15, 1.25, .35], [35.5, -.35, .4], [38.5, -.75, .5], [T.wirft - .16, .75, .22, 'back'], [40.4, 0, .5, 'back'],
        [41.4, .5, .4], [42.2, .1, .4], [T.stop2, -.4, .2, 'out'], [49.0, 0, .4]])
        + rage * .3 * rs + pain * .22 * ps + pull * .28 * tug,
      head: mv(t, 2, [[2.8, -26, .4], [4.6, 6, .4, 'back'], [T.stop, -10, .2], [12.4, -18, .3], [13.0, -30, .4], [14.2, 0, .4], [15.15, 24, .4, 'back'], [18.35, 18, .2], [21.95, 26, .4],
        [24.45, -4, .25], [25.2, -26, .35], [26.0, 20, .15], [28.9, 24, .5], [31.0, -6, .4], [33.75, -28, .3], [34.5, 4, .4], [T.greift - .1, -20, .3], [35.6, 6, .3], [40.4, 4, .3],
        [41.3, -24, .4], [42.2, 6, .4], [T.stop2, 12, .2], [49.4, -16, .5], [50.6, 16, .3]])
        + rage * 13 * Math.sin(t * 16.8 + 1) + pain * 9 * Math.sin(t * 21 + 1) + walk * 2 * Math.sin(ph) + hm * 5 * Math.sin(ph / 2),
      hat: mv(t, 0, [[T.stop, -5, .15, 'out'], [T.stop + .25, 0, .4, 'back'], [18.4, -8, .2], [22, 0, .4]]) + rage * 7 * Math.sin(t * 25),
      hatUp: mv(t, 0, [[5.75, 34, .25, 'out'], [6.5, 0, .3, 'back'], [12.36, 26, .12, 'out'], [12.52, 0, .3, 'back'], [24.45, 22, .15, 'out'], [24.8, 0, .4, 'back'],
        [33.7, 30, .12, 'out'], [34.0, 0, .3, 'back'], [43.2, 34, .25, 'out'], [43.9, 0, .3, 'back'], [50.7, 30, .15, 'out']]) + rage * 52 * Math.pow(beat, 2) + pain * 30 * hop,
      arm: mv(t, 38, [[2.9, 84, .4], [4.6, 38, .3], [5.6, 106, .3], [6.6, 40, .4], [T.stop, 105, .15, 'out'], [T.stop + .2, 40, .2], [T.stop + .42, 100, .2], [T.stop + .7, 45, .35],
        [13.0, 82, .4], [14.2, 38, .4], [16.75, 98, .35, 'back'], [18.35, 95, .2], [22, 40, .5], [24.4, 100, .15, 'out'], [25.3, 50, .4], [26.0, 100, .15], [28.8, 40, .4],
        [31.0, 82, .5], [32.4, 78, .3], [33.7, 84, .15], [34.4, 40, .4], [T.greift - .15, 72, .3], [35.5, 78, .4], [T.wirft - .3, 60, .15], [T.wirft - .08, 100, .18], [40.5, 38, .4],
        [43.05, 106, .3], [43.95, 40, .4], [T.stop2, 80, .2], [49.2, 40, .4], [50.6, 72, .3]])
        + rage * 46 * rs + pain * 34 * ps + walk * -13 * Math.sin(ph) + 1.5 * Math.sin(t * 1.9),
      elbow: mv(t, 34, [[5.6, 48, .3], [6.6, 34, .4], [T.stop, 60, .15], [T.stop + .7, 40, .3], [13.0, 12, .4], [14.2, 40, .4], [16.75, 62, .35], [18.35, 58, .2], [22, 36, .5],
        [31.0, 14, .5], [34.4, 40, .3], [T.greift - .15, 6, .3], [35.5, 22, .4], [T.wirft - .08, 10, .15], [40.5, 36, .4], [43.05, 48, .3], [43.95, 34, .4]])
        + wait * 16 * Math.sin(t * 15) - pull * 16 * tug,
      point: mv(t, 0, [[2.9, 1, .25], [4.6, 0, .25], [13.0, 1, .25], [14.2, 0, .25], [16.8, 1, .25], [22, 0, .3], [31.0, 1, .3], [33.7, 0, .2]]),
      faust: mv(t, 0, [[12.36, 1, .12], [13, 0, .3], [T.rage, 1, .15], [T.calm, 0, .4], [T.kippt, 1, .15], [34.4, 0, .3], [T.greift, 1, .2], [T.haelt + .1, 0, .3]]),
      step: walk * Math.sin(ph) + rage * .9 * beat + pull * .8,
      lift: walk * 5 * Math.abs(Math.sin(ph)) + rage * 46 * beat + pain * 62 * hop,
      sq: 1 + walk * .012 * Math.sin(ph * 2) - rage * .13 * stomp - pain * .08 * Math.pow(1 - hop, 3) + mv(t, 0, [[24.95, -.1, .1], [25.05, 0, .3, 'back']]),
      zorn: mv(t, .35, [[T.stop, 0, .15], [13, .7, .4], [T.rage - .3, 1.2, .3], [T.calm, .7, .5], [T.kaktus, 0, .15], [28.9, 1, .4], [31, .2, .4], [T.kippt, 0, .1], [34.4, 1, .4], [T.haelt + .3, .2, .5], [T.stop2, 0, .2]]),
      staunen: mv(t, 0, [[T.stop, 1, .15, 'out'], [T.stop + 1, 0, .4], [T.kaktus, 1, .15, 'out'], [25.4, 0, .3], [26, 1, .15], [28.7, 0, .3], [T.kippt, 1, .15, 'out'], [34.4, 0, .3], [T.stop2, .6, .2], [50.6, 1, .2]]),
      mouth: mouth(t) * (1 + .25 * rage),
      grow: mv(t, 0, [[1.2, 1, .6, 'back']]),
      kaktus: 285 * mv(t, 0, [[T.kaktus, 1, .45, 'back'], [T.kaktusWeg, 0, .5]]),
      quake: rage * 34 + pain * 8 + 26 * on(t, T.kippt + .75, 35, .15) * .4,
    };
    let cam = x - mv(t, 960, [[T.go, 700, 1.8]]);
    cam = lerp(cam, -1130, E.io(clamp((t - 10.5) / 1.5)));
    cam = lerp(cam, x - 760, E.io(clamp((t - T.go2) / 1.8)));
    if (fm.schmal) { // Figur und Loch (Welt -260 bis 500) füllen die Breite
      let m = x + mv(t, 0, [[T.go, 90, 1.8]]);
      m = lerp(m, 98, E.io(clamp((t - 10.5) / 1.5)));
      m += mv(t, 0, [[35.2, -125, .6], [39.5, 0, .6]]); // Platz zum Zurücklehnen beim Ziehen
      cam = lerp(m, x + 70, E.io(clamp((t - T.go2) / 1.8))) - fm.w / 2;
    }
    p.cam = cam + rage * 8 * Math.sin(t * 41);
    p.camY = rage * 7 * Math.sin(t * 37);
    p.z = mv(t, Z, [[T.rage - .1, 1.2, .2, 'out'], [T.calm, Z, .6], [T.kaktus - .4, fm.zk, .5], [T.kaktusWeg, Z, .7]]);
    if (fm.schmal) p.z *= mv(t, 1, [[35.2, .9, .6], [39.5, 1, .6]]);
    return p;
  }

  // Kaktus: linke Seite aufwärts, rechte abwärts; y als Anteil der Höhe
  const zack = (x, y, d) => [[x, y - .045 * d, 1], [x * 1.4, y, 1], [x, y + .045 * d, 1]]; // Stachel
  const KL = [[-62, 0, 1], ...zack(-62, .15, 1), [-62, .3, 10], [-160, .3, 50], [-160, .74, 23], [-114, .74, 23], [-114, .47, 14], [-62, .47, 8], ...zack(-62, .7, 1), [-62, 1, 1]];
  const KR = [[62, 1, 1], ...zack(62, .84, -1), [62, .62, 8], [114, .62, 14], [114, .9, 23], [160, .9, 23], [160, .45, 50], [62, .45, 10], ...zack(62, .22, -1), [62, 0, 1]];
  // Freistehende Badewanne mit Rollrand und Füßen, gezeichnet vom losen Linienende aus
  const WANNE = [[0, 0, 1], [20, 0, 10], [20, 66, 13], [48, 66, 13], [58, -46, 46], [104, -86, 1], [96, -116, 5], [132, -116, 5], [136, -86, 1], [286, -86, 1], [290, -116, 5], [326, -116, 5], [318, -86, 1], [364, -46, 46], [374, 66, 13], [402, 66, 13], [402, 38, 1]];

  function rgb(t) {
    const C = G.SINGULAR_DATA.colors, a = mv(t, 0, [[18.35, 1, .15, 'out'], [34.45, 0, .6]]), h = mv(t, 0, [[41.0, 1, .7]]);
    const v = (c, i) => parseInt(c.substr(i, 2), 16);
    return `rgb(${[1, 3, 5].map(i => Math.round(lerp(lerp(v(C.calm, i), v(C.angry, i), a), v(C.happy, i), h))).join(', ')})`;
  }

  function frame(t, format = '16x9') {
    const fm = { ...F[format], zk: ZK[format] }, W = fm.w, GY = fm.gy, p = pose(t, fm), vor = pose(Math.max(0, t - .08), fm), gone = t >= T.rest + .4;
    p.nach = clamp((vor.arm + vor.elbow - p.arm - p.elbow) * .7, -32, 32); // Handgelenk folgt verzögert
    const SX = x => W / 2 + (x - p.cam - W / 2) * p.z, SY = y => GY - (y + p.camY) * p.z;
    const string = x => t > T.haelt && x > 0 && x < GAP ? 34 * Math.sin(Math.PI * x / GAP) * Math.cos((t - T.haelt) * 26) * Math.exp(-(t - T.haelt) * 3.2) : 0;
    const gy = x => string(x) + p.quake * Math.sin((x - p.x) * .024 - t * 19) * Math.exp(-Math.abs(x - p.x) / 520) * clamp((Math.abs(x - p.x) - 60) / 120);
    const viewL = p.cam + W / 2 - W / 2 / p.z - 160, viewR = p.cam + W / 2 + W / 2 / p.z + 160;
    const hc = p.kaktus, place = q => [q[0] + p.x, q[1] * p.grow + hc, q[2]];
    const fig = outline(p), tip = place(fig.tip);
    let body = fig.linie.map(place);
    const auf = mv(t, 0, [[T.auf, fig.stirn, 1.25], [T.rest, body.length - 1, .4]]); // so weit ist die Linie aufgeribbelt
    const fein = [];
    const L = [], hemB = body[0][0], hemF = body[body.length - 1][0];
    // Boden links; am Schluss zieht sich sein Ende bis zum Saum
    const end = t > T.weg ? lerp(viewL, hemB, E.io(clamp((t - T.weg) / (T.auf - T.weg)))) : viewL;
    if (t < T.auf) {
      if (t > T.weg) L.push([end, 26 * Math.abs(Math.sin(t * 11)) * clamp((hemB - end) / 200)]);
      for (let x = Math.floor(viewL / 130) * 130; x < hemB - 90; x += 130) if (x > end + 30) L.push([x, gy(x), 0, x]);
      if (hemB - 45 > end + 20) L.push([hemB - 45, gy(hemB - 45)]);
    }
    if (hc > 2) {
      const g = clamp(hc / 120), K = q => [p.x + q[0] * 1.2 * (q[1] ? g : 1), q[1] * hc, q[2]];
      body = [...KL.map(K), ...body, ...KR.map(K)];
    }
    if (t >= T.auf) { // Aufribbeln: Rücken, Hut, Gesicht, Arm
      L.push(...from(body, auf));
      if (gone) L.unshift([lerp(hemF, p.x - 210, E.out(clamp((t - T.rest - .4) / .4))), 0]); // Linie federt zurück, das Auge landet darauf
    } else L.push(...body);
    const joined = t >= T.haelt, front = hc > 2 ? p.x + 74 : hemF;
    const extra = [];
    if (joined) {
      for (let x = Math.ceil((front + 40) / 40) * 40; x < viewR; x += x < GAP + 80 ? 40 : 130) L.push([x, gy(x), 0, x]);
    } else {
      for (let x = front + 40; x < -30; x += 45) L.push([x, gy(x), 0, x]);
      const sw = 5 * Math.sin(t * 2.6);
      if (t >= T.wanne && t < T.kippt) L.push(...upTo(dense(WANNE, 8), (WANNE.length - 1) * 8 * E.io(clamp((t - T.wanne) / (T.wanneVoll - T.wanne)))));
      else if (t >= T.greift) { // Linie in der Hand, Schlaufe hängt ins Loch
        const g = E.io(clamp((t - T.greift) / .35)), f = clamp((t - T.wirft) / (T.haelt - T.wirft)), slack = mv(t, 44, [[35.6, 125, 3.6]]) * (1 - f);
        const e = [lerp(lerp(16, tip[0], g), GAP, f), lerp(lerp(-44, tip[1], g), 0, f) + 170 * Math.sin(Math.PI * f)];
        L.push([-4, 0], [lerp(10, 34, g), -slack * .55], [lerp(14, 62, g) + f * 90, -slack], [lerp(16, 88, g) + f * 200, -slack * .5 + 120 * f * (1 - f)], e);
      } else L.push([12, 0, 15], [12 + sw, -48, 1]);
      const R = [[GAP + 2, -40, 1], [GAP + 2, 0, 15]];
      for (let x = GAP + 150; x < viewR; x += 130) R.push([x, gy(x), 0, x]);
      extra.push(R);
      if (t >= T.kippt && t < T.kippt + 1.1) { // Wanne kippt und fällt
        const s = t - T.kippt, a = -18 * E.out(clamp(s / .3)) - 60 * s * s;
        extra.push(WANNE.map(([x, y, c]) => { const [u, v] = rot(x - 210, y + 10, a); return [u + 210 + 30 * s, v - 10 - 950 * Math.max(0, s - .12) ** 2, c]; }));
      }
    }
    const scr = P => toPath(P.map(q => [SX(q[0]), SY(q[1]), q[2]]));
    if (t >= 1.2 && !gone) for (const [k, P] of Object.entries(fig.innen)) { // Innenlinien; beim Aufribbeln verschwinden sie mit dem Faden
      const [von, bis] = k === 'auge' || k === 'braue' ? [fig.stirn, body.length - 1] : /krempe|glatze/.test(k) ? [fig.hut, fig.stirn] : [0, fig.hut * .6];
      const f = clamp((auf - von) / (bis - von)); if (f < 1) (/auge|braue/.test(k) ? fein : extra).push(from(P.map(place), f * (P.length - 1)));
    }
    let main = L;
    if (t < 1.2) { // Vorspann: die Linie zeichnet sich
      const rx = viewL + (viewR - viewL) * E.io(clamp((t - .1) / 1.05)); main = L.filter(q => q[0] < rx && Math.abs(q[0] - p.x) > 90); main.push([rx, 0]);
      if (main.length < 2) main.unshift([rx - 1, 0]);
    }
    const ey = fig.auge, fall = clamp((t - T.auge) / .32), b2 = clamp((t - T.auge - .32) / .3);
    let eyY = ey[1] * p.grow + hc; if (gone) eyY = lerp(eyY, 9, fall * fall) + 46 * Math.sin(Math.PI * b2);
    const blink = (t < 51 && (t % 3.1) < .1) || on(t, 51.86, 51.94, .02) || on(t, 51.99, 52.05, .02) ? .15 : 1;
    const es = p.z / Z * clamp((p.grow - .4) * 3);
    return {
      teile: fig.teile, soll: t >= T.haelt ? 1 : t >= T.kippt && t < T.kippt + 1.1 ? 3 : 2, oben: gone ? 1e3 : SY(Math.max(...fig.linie.map(q => q[1])) * p.grow + hc), strich: 11 * clamp(p.z / 1.15, .8, 1), bg: rgb(t), paths: [main, ...extra].map(scr), fein: fein.map(scr),
      eye: { x: SX(ey[0] + p.x), y: SY(eyY), rx: 7 * es, ry: 9.5 * blink * es }, caption: '',
    };
  }
  S.frame = frame;
})(globalThis);
