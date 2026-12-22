// Bühne: macht aus einer Regieliste (folge.js) den fertigen Film. Reine Funktion der Zeit, deterministisch, ohne DOM.
// Singular.folge(({ von, bis, dauer }) => ({ gehen, gesten, laune, gelaende, dinge, loecher, kamera, patzer, ende })), siehe references/regie.md
(function (G) {
  const S = G.Singular, { F, clamp, lerp, E, mv, toPath, outline, mouth, dist, on, from } = S, Z = 1.3;
  const LAUNEN = { ruhig: 'calm', wut: 'angry', froh: 'happy' };

  // Gesten: ziel = Pose, zu der weich übergeblendet wird; dazu = Schwingung obendrauf (t seit Beginn, d Dauer, T absolute Zeit)
  const GESTEN = {
    zeigt:      { ziel: { arm: 84, elbow: 14, point: 1, bend: .2, head: -6 } },
    zeigtHoch:  { ziel: { arm: 100, elbow: 60, point: 1, bend: -.1, head: 24 } },
    gruesst:    { ziel: { arm: 106, elbow: 48, head: 4 }, dazu: (t, d) => ({ hatUp: 34 * on(t, .15, d - .1, .25) }) },
    erschrickt: { f: .15, ziel: { arm: 102, elbow: 60, bend: -.42, head: -6, staunen: 1, zorn: 0 }, dazu: t => ({ hatUp: 28 * on(t, .02, .36, .12), hat: -5 * on(t, 0, .4, .12) }) },
    beugtSich:  { ziel: { arm: 82, elbow: 12, bend: .8, head: -30 } },
    schautHoch: { ziel: { bend: -.18, head: 25, arm: 36 } },
    schautRunter: { ziel: { bend: .28, head: -26 } },
    schimpft:   { ziel: { arm: 98, elbow: 60, point: 1, bend: -.1, head: 20, zorn: 1.2 }, dazu: (t, d, T) => ({ arm: 7 * Math.sin(T * 13), head: 3 * Math.sin(T * 13 + 1) }) },
    tobt:       { f: .18, ziel: { arm: 95, elbow: 58, faust: 1, bend: .3, head: 18, hat: -8, zorn: 1.2 }, dazu: (t, d, T) => { const b = Math.abs(Math.sin(t * 8.4)), rs = Math.sin(T * 16.8);
      return { bend: .3 * rs, head: 13 * Math.sin(T * 16.8 + 1), hat: 7 * Math.sin(T * 25), hatUp: 52 * b * b, arm: 46 * rs, step: .9 * b, lift: 46 * b, sq: -.13 * Math.pow(1 - b, 3), quake: 34, wackel: 1, raus: 1 }; } },
    autsch:     { f: .12, ziel: { arm: 100, elbow: 50, head: 20, staunen: 1 }, dazu: (t, d, T) => { const h = Math.abs(Math.sin(t * 7.5)), ps = Math.sin(T * 21);
      return { bend: .22 * ps, head: 9 * Math.sin(T * 21 + 1), hatUp: 30 * h, arm: 34 * ps, lift: 62 * h, sq: -.08 * Math.pow(1 - h, 3), quake: 8, raus: 1 }; } },
    wartet:     { ziel: { arm: 40, elbow: 36, head: 22, zorn: .8 }, dazu: (t, d, T) => ({ elbow: 16 * Math.sin(T * 15), step: .25 * Math.max(0, Math.sin(T * 9)) }) },
    zieht:      { f: .35, ziel: { arm: 78, elbow: 22, faust: 1, bend: -.6, head: 6, step: .8, zorn: 1 }, dazu: (t, d, T) => ({ bend: .28 * Math.sin(T * 9.5), elbow: -16 * Math.sin(T * 9.5) }) },
    jubelt:     { ziel: { arm: 112, elbow: 40, faust: 1, bend: -.15, head: 16, zorn: 0 }, dazu: (t, d, T) => { const h = Math.abs(Math.sin(t * 6)); return { lift: 44 * h, hatUp: 26 * h * h, sq: -.07 * Math.pow(1 - h, 3), arm: 8 * Math.sin(T * 12) }; } },
    nickt:      { ziel: {}, dazu: t => ({ head: -9 + 9 * Math.cos(t * 11) }) },
    schuettelt: { ziel: { zorn: .7 }, dazu: (t, d, T) => ({ head: 7 * Math.sin(T * 17), bend: .06 * Math.sin(T * 17 + 1), hat: 3 * Math.sin(T * 17 + 2) }) },
    summt:      { ziel: { head: 6 }, dazu: (t, d, T) => ({ head: 5 * Math.sin(T * 3.6), bend: .05 * Math.sin(T * 3.6) }) },
    seufzt:     { f: .5, ziel: { arm: 32, bend: .5, head: -24, zorn: 0, sq: .97 } },
    ducktSich:  { f: .2, ziel: { bend: .55, head: -22, sq: .86, arm: 60, elbow: 70, staunen: .8 } },
    staunt:     { ziel: { staunen: 1, head: 12, bend: -.12, zorn: 0 } },
  };

  let R = null; // Regie der Folge
  const liste = x => x || [];

  // Höhe des Bodens: Geländeprofile [[x, y, r], ...], die ineinander übergehen: gelaende: [[t, dauer, profil], ...]
  const hoehe = (P, x) => { if (!P.length || x <= P[0][0]) return P.length ? P[0][1] : 0; const n = P.length - 1; if (x >= P[n][0]) return P[n][1];
    let i = 0; while (P[i + 1][0] < x) i++; const a = P[i], b = P[i + 1]; return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0] || 1)); };
  function boden(x, t) { let y = 0; for (const [t0, d, P] of R.gelaende) if (t >= t0) y = lerp(y, hoehe(P, x), E.io(clamp((t - t0) / d))); return y; }
  const mittel = (a, b, t) => { let y = 0; for (let i = 0; i <= 8; i++) y += boden(lerp(a, b, i / 8), t); return y / 9; };
  const tritt = (x, t) => Math.max(mittel(x - 70, x + 60, t), mittel(x + 20, x + 125, t)); // Stufen werden weich genommen, die Füße stecken nie im Boden
  function profilpunkte(t) { const X = new Map(); R.gelaende.forEach(([t0, d, P], i) => { const n = R.gelaende[i + 1]; if (t >= t0 && !(n && t >= n[0] + n[1])) for (const q of P) X.set(q[0], q[2] || 18); }); return [...X]; }

  const weg = t => R.gehen.reduce((x, [a, b, v = 200]) => x + v * dist(Math.min(t, b) - a) + Math.sign(v) * 24 * E.out(clamp((t - b) / .5)), R.start);
  const laune = t => { let l = 'ruhig'; for (const [t0, n] of R.laune) if (t >= t0) l = n; return l; };

  function pose(t) {
    const g = R.gehen.find(([a, b]) => t >= a && t < b + .2), walk = g ? on(t, g[0], g[1] + .15, .3) : 0, ph = g ? t * 7.2 * Math.abs(g[2] || 200) / 200 : 0;
    const p = { x: weg(t), bend: .02 + (g && g[2] < 0 ? -.2 : .1) * walk, head: 4 + 2 * walk * Math.sin(ph), hat: 0, hatUp: 0, arm: 38, elbow: 36, point: 0, faust: 0, step: 0, lift: 0, sq: 1, staunen: 0, quake: 0, wackel: 0, raus: 0,
      zorn: mv(t, .35, R.laune.map(([t0, l]) => [t0, l === 'wut' ? 1 : l === 'froh' ? .1 : .35, .4])) };
    for (const [t0, name, d] of R.gesten) { const G1 = GESTEN[name], f = G1.f || .3; if (t < t0 || t > t0 + d) continue;
      const w = E.io(on(t, t0, t0 + d, Math.min(f, d / 2))); for (const k in G1.ziel) p[k] = lerp(p[k], G1.ziel[k], w);
      if (G1.dazu) { const z = G1.dazu(t - t0, d, t); for (const k in z) p[k] += z[k] * w; } }
    p.gegen = walk * Math.max(0, -Math.sin(ph));
    p.bend += .035 * Math.sin(t * 1.7); p.head += 1.2 * Math.sin(t * 1.15 + 1); // atmet, steht nie ganz still
    p.arm += walk * -13 * Math.sin(ph) + 1.5 * Math.sin(t * 1.9);
    p.step += walk * Math.sin(ph); p.lift += walk * 5 * Math.abs(Math.sin(ph)); p.sq += walk * .012 * Math.sin(ph * 2);
    p.mouth = mouth(t) * (1 + .25 * p.wackel);
    p.grow = mv(t, 0, [[R.auftritt, 1, .6, 'back'], ...(R.ende && R.ende.art === 'versinkt' ? [[R.ende.t, 0, .7]] : [])]);
    p.y = tritt(p.x, t);
    return p;
  }

  // Kamera: folgt der Figur; kamera: [[t, { zoom, vor, hoch, bei }, dauer], ...]. vor: Anteil der Bildbreite, den die Figur links der Mitte steht; bei: fester Weltpunkt statt Figur
  function kamera(t, p, fm) {
    let k = { zoom: 1, m: p.x + .06 * fm.w, hoch: 0 };
    for (const [t0, o, d = 1.2] of R.kamera) if (t >= t0) { const w = E.io(clamp((t - t0) / d)), z = fm.schmal && o.zoomSchmal || o.zoom || 1, breit = fm.w / Z / z;
      k = { zoom: lerp(k.zoom, z, w), m: lerp(k.m, o.bei !== undefined ? o.bei : p.x + (o.vor === undefined ? .06 : o.vor) * breit, w), hoch: lerp(k.hoch, o.hoch || 0, w) }; }
    const y = p.y, folgt = y > 20 ? y - 20 : y < -40 ? y + 40 : 0;
    p.z = Z * lerp(k.zoom, Math.min(k.zoom, .92), clamp(p.raus)); // beim Hüpfen etwas weiter weg, damit der Hut im Bild bleibt
    if (fm.schmal) { const h = fm.w / 2 / p.z - 190; k.m = clamp(k.m, p.x - h, p.x + h); } // Hochformat: Figur bleibt immer im Bild
    p.m = k.m + 8 * p.wackel * Math.sin(t * 41); p.camY = -(folgt + k.hoch) + 7 * p.wackel * Math.sin(t * 37);
  }

  const vierteln = (c, i) => parseInt(c.substr(i, 2), 16);
  function rgb(t) { const C = G.SINGULAR_DATA.colors; let v = [1, 3, 5].map(i => vierteln(C.calm, i));
    for (const [t0, l, d = l === 'wut' ? .15 : .6] of R.laune) if (t >= t0) { const w = E.io(clamp((t - t0) / d)); v = v.map((a, i) => lerp(a, vierteln(C[LAUNEN[l]], 1 + 2 * i), w)); }
    return `rgb(${v.map(Math.round).join(', ')})`; }

  const formVon = d => { const f = typeof d.form === 'string' ? S.formen[d.form] : d.form; if (!f) throw new Error('Unbekannte Form: ' + d.form); return f; };
  const breite = d => { const f = formVon(d); return (f[f.length - 1][0] - f[0][0]) * (d.s || 1); };
  const lochOffen = (l, t) => (l.breite || 380) * mv(t, 0, [[l.von || 0, 1, .4], ...(l.zu !== undefined ? [[l.zu, 0, .5]] : [])]);

  function frame(t, format = '16x9') {
    const fm = F[format], p = pose(t), vor = pose(Math.max(0, t - .08)); kamera(t, p, fm);
    const e = R.ende || {}, rib = e.art === 'aufribbeln' ? { weg: e.t, auf: e.t + 1.6, rest: e.t + 3.45, auge: e.t + 4.05 } : { weg: 1e9, auf: 1e9, rest: 1e9, auge: 1e9 }, gone = t >= rib.rest + .4;
    p.nach = clamp((vor.arm + vor.elbow - p.arm - p.elbow) * .7, -32, 32); // Handgelenk folgt verzögert
    const SX = x => fm.w / 2 + (x - p.m) * p.z, SY = y => fm.gy - (y + p.camY) * p.z;
    const beben = x => p.quake * Math.sin((x - p.x) * .024 - t * 19) * Math.exp(-Math.abs(x - p.x) / 520) * clamp((Math.abs(x - p.x) - 60) / 120);
    const by = x => boden(x, t) + beben(x), viewL = p.m - fm.w / 2 / p.z - 160, viewR = p.m + fm.w / 2 / p.z + 160;
    const fig = outline(p), L0 = fig.linie, sB = L0[0][0], sF = L0[L0.length - 1][0], eng = clamp(p.grow * 1.6); // beim Auf- und Abtauchen schmal, damit keine Linie doppelt liegt
    const body = L0.map(q => [lerp(clamp(q[0], sB, sF), q[0], eng) + p.x, q[1] * p.grow + p.y, q[2]]), hemB = body[0][0], hemF = body[body.length - 1][0];

    // Alles, was auf der Linie liegt, von links nach rechts: ruhige Stützpunkte, Geländeknicke, Dinge, Löcher
    const X = []; const pp = profilpunkte(t);
    for (const [x, r] of pp) X.push({ x, P: [[x, by(x), r]] });
    for (let x = Math.floor(viewL / 130) * 130; x < viewR; x += 130) if (!pp.some(q => Math.abs(q[0] - x) < 60)) X.push({ x, P: [[x, by(x), 0]] });
    const stuecke = [], frei = [], halb = [];
    for (const d of R.dinge) { const w = breite(d), s = d.s || 1, x0 = d.x, xe = formVon(d).map(q => q[0] * s), luft = Math.max(x0 + Math.min(...xe) - hemF, hemB - x0 - Math.max(...xe));
      let g = mv(t, 0, [[d.von || 0, 1, d.dauer || .5, 'back'], ...(d.weg !== undefined ? [[d.weg, 0, .4]] : [])]); if (d.duckt !== false) { const k = E.io(clamp((luft - 6) / 80)); if (g > .5 && k > .02 && k < .9) halb.push(typeof d.form === 'string' ? d.form : 'eigene Form'); g *= k; } // macht der Figur Platz
      if (Math.abs(g) < .004) continue;
      const y0 = by(x0), y1 = by(x0 + w), wieg = d.wiegt ? d.wiegt * Math.sin(t * 2.6 + x0) : 0, f = formVon(d), oben = Math.max(...f.map(q => q[1])) || 1;
      stuecke.push({ x: x0, x1: x0 + w, P: f.map(([x, y, r]) => { const h = y / oben; return [x0 + x * s + wieg * h * h * g, lerp(y0, y1, clamp(x * s / w)) + y * s * g, r > 1 ? r * s : r]; }) }); }
    for (const l of R.loecher) { const w = lochOffen(l, t); if (w < 24) continue; const k = clamp(w / 90), sw = 5 * Math.sin(t * 2.6), y0 = by(l.x), y1 = by(l.x + w); frei.push([l.x, l.x + w]);
      stuecke.push({ x: l.x, x1: l.x + w, P: [[l.x - 4, y0, 1], [l.x + 12, y0, 15], [l.x + 12 + sw, y0 - 48 * k, 1]], Q: [[l.x + w - sw, y1 - 40 * k, 1], [l.x + w, y1, 15]] }); }
    const alle = [...X.filter(q => !stuecke.some(s => q.x > s.x - 24 && q.x < s.x1 + 24)), ...stuecke].sort((a, b) => a.x - b.x);
    const fuss = x => stuecke.some(s => x > s.x - 14 && x < s.x1 + 14) ? [] : [{ x, P: [[x, by(x), 12]] }]; // Boden bis dicht an die Füße, auch auf Stufen
    const links = [...alle.filter(q => (q.x1 || q.x) < hemB - 34), ...fuss(hemB - 26)], rechts = [...fuss(hemF + 26), ...alle.filter(q => q.x > hemF + 34)];

    const wege = [[]], nimm = q => { wege[wege.length - 1].push(...q.P); if (q.Q) wege.push([...q.Q]); };
    // Ende „aufribbeln“: Boden zieht sich von links bis zum Saum, dann löst sich die Figur Rücken, Hut, Gesicht auf
    const ende = t > rib.weg ? lerp(viewL, hemB, E.io(clamp((t - rib.weg) / (rib.auf - rib.weg)))) : viewL;
    if (t < rib.auf) { if (t > rib.weg) wege[0].push([ende, by(ende) + 26 * Math.abs(Math.sin(t * 11)) * clamp((hemB - ende) / 200)]);
      links.filter(q => t <= rib.weg || q.x > ende + 30).forEach(nimm); }
    if (t >= rib.auf) { const n = mv(t, 0, [[rib.auf, fig.stirn, 1.25], [rib.rest, body.length - 1, .4]]);
      if (gone) wege[0].push([lerp(hemF, p.x - 210, E.out(clamp((t - rib.rest - .4) / .4))), p.y]);
      wege[0].push(...from(body, n));
    } else wege[wege.length - 1].push(...body);
    rechts.forEach(nimm);

    let gezeichnet = wege;
    if (t < R.auftritt) { // Vorspann: die Linie zeichnet sich
      const rx = viewL + (viewR - viewL) * E.io(clamp((t - .1) / (R.auftritt - .15))); const m = wege.flat().filter(q => q[0] < rx && Math.abs(q[0] - p.x) > 90 && Math.abs(q[1] - by(q[0])) < 4); m.push([rx, by(rx)]); if (m.length < 2) m.unshift([rx - 1, by(rx)]); gezeichnet = [m]; }
    const scr = P => toPath(P.map(q => [SX(q[0]), SY(q[1]), q[2] > 1 ? q[2] * p.z : q[2]]));
    const ey = fig.auge, fall = clamp((t - rib.auge) / .32), b2 = clamp((t - rib.auge - .32) / .3);
    let eyY = ey[1] * p.grow + p.y; if (gone) eyY = lerp(eyY, p.y + 9, fall * fall) + 46 * Math.sin(Math.PI * b2);
    const blink = (t < rib.auf && (t % 3.1) < .1) || on(t, rib.auge - .19, rib.auge - .11, .02) ? .15 : 1, es = p.z / Z * clamp((p.grow - .4) * 3);
    const cap = R.untertitel && G.SINGULAR_DATA.captions.find(c => t >= c.start - .1 && t < c.end);
    const xs = fig.linie.map(q => q[0] + p.x), hoch = Math.max(...fig.linie.map(q => q[1]));
    return {
      teile: fig.teile, soll: t < R.auftritt || t >= rib.weg ? 99 : 1 + frei.length, strich: 11 * clamp(p.z / 1.15, .8, 1), bg: rgb(t), paths: gezeichnet.map(scr), fein: [],
      eye: { x: SX(ey[0] + p.x), y: SY(eyY), rx: 7 * es, ry: 9.5 * blink * es }, caption: cap ? cap.text : '',
      oben: gone ? 1e3 : SY(hoch * p.grow + p.y), rand: gone ? 1e3 : Math.min(SX(Math.min(...xs)), fm.w - SX(Math.max(...xs))), halb, imLoch: p.grow > .5 && t < rib.auf && frei.some(([a, b]) => hemF > a + 30 && hemB < b - 30),
    };
  }

  // Was klingt wann? Daraus mischt 03_Audio/endmischung.py die Geräusche
  function klaenge() {
    const K = [], k = (t, klang, pegel, laenge) => t >= 0 && K.push({ t: +t.toFixed(3), klang, pegel, ...(laenge ? { laenge } : {}) });
    k(.1, 'kratzen', -15, R.auftritt); k(R.auftritt + .08, 'plopp', -11);
    for (const [a, b, v = 200] of R.gehen) { const w = 7.2 * Math.abs(v) / 200; for (let n = Math.ceil((a + .2) * w / Math.PI), i = 0; n * Math.PI / w < b; n++, i++) k(n * Math.PI / w, 'schritt', -21 - 2 * (i % 2)); }
    const takt = (t, d, w, klang, p) => { for (let n = 1; n * Math.PI / w < d - .1; n++) k(t + n * Math.PI / w, klang, p - n % 2); };
    for (const [t, n, d] of R.gesten) { if (n === 'tobt') takt(t, d, 8.4, 'stampfen', -11); if (n === 'autsch') takt(t, d, 7.5, 'huepfer', -15); if (n === 'jubelt') takt(t, d, 6, 'huepfer', -17);
      if (n === 'erschrickt') k(t, 'schreck', -13); if (n === 'gruesst') k(t + .15, 'hut', -17); if (n === 'zieht') k(t, 'seil', -14, d); }
    for (const d of R.dinge) { if (d.von > R.auftritt) k(d.von, d.klang || 'wachsen', -13); if (d.weg !== undefined) k(d.weg, 'weg', -19); }
    for (const l of R.loecher) { if (l.von > R.auftritt) k(l.von, 'reissen', -11); if (l.zu !== undefined) k(l.zu + .35, 'saite', -10); }
    for (const [t, d] of R.gelaende) if (t > R.auftritt) k(t, 'gelaende', -17, d);
    if (R.ende && R.ende.art === 'aufribbeln') { const t = R.ende.t; k(t, 'kratzen', -22, 1.5); k(t + 1.6, 'ribbeln', -10, 1.4); k(t + 4.37, 'plopp', -11); k(t + 4.67, 'plopp', -17); }
    if (R.ende && R.ende.art === 'versinkt') k(R.ende.t, 'weg', -13);
    for (const [t, klang, pegel = -13, laenge] of R.klaenge) k(t, klang, pegel, laenge);
    return K.sort((a, b) => a.t - b.t);
  }

  S.folge = bau => {
    const Zl = G.SINGULAR_DATA.zeilen || [], z = n => { if (!Zl[n - 1]) throw new Error('Zeile ' + n + ' gibt es im Dialog nicht (' + Zl.length + ' Zeilen)'); return Zl[n - 1]; };
    const wort = (n, w) => { const f = z(n).worte.find(q => q.word.toLowerCase().includes(w.toLowerCase())); if (!f) throw new Error(`Wort „${w}“ steht nicht in Zeile ${n}`); return f.start; };
    const r = bau({ von: n => z(n).start, bis: n => z(n).end, wort, dauer: G.SINGULAR_DATA.duration });
    const nachZeit = (a, i = 0) => liste(a).slice().sort((p, q) => p[i] - q[i]);
    R = { start: 0, auftritt: 1.2, untertitel: false, ...r, gehen: nachZeit(r.gehen), gesten: nachZeit(r.gesten), laune: nachZeit(r.laune), kamera: nachZeit(r.kamera), gelaende: nachZeit(r.gelaende), dinge: liste(r.dinge), loecher: liste(r.loecher), klaenge: nachZeit(r.klaenge), patzer: nachZeit(r.patzer) };
    const fehler = [];
    for (const [t, n, d] of R.gesten) { if (!GESTEN[n]) fehler.push(`Unbekannte Geste „${n}“ bei ${t}`); if (!(d > 0)) fehler.push(`Geste „${n}“ bei ${t} braucht eine Dauer`); }
    for (const [t, l] of R.laune) if (!LAUNEN[l]) fehler.push(`Unbekannte Laune „${l}“ bei ${t}`);
    for (const d of R.dinge) { const f = formVon(d); if (f[0][1] || f[f.length - 1][1]) fehler.push(`Form bei x=${d.x} muss auf der Linie (y = 0) beginnen und enden`); }
    R.gehen.forEach(([a, b], i) => { if (b <= a) fehler.push(`Gehen ${a}-${b}: Ende vor Beginn`); const n = R.gehen[i + 1]; if (n && n[0] < b + .5) fehler.push(`Gehen ab ${n[0]}: mindestens 0,5 s Stand nach ${b} lassen`); });
    if (R.ende && !['aufribbeln', 'versinkt'].includes(R.ende.art)) fehler.push(`Unbekanntes Ende „${R.ende.art}“`);
    if (fehler.length) throw new Error('Regiefehler:\n- ' + fehler.join('\n- '));
    Object.assign(S, { frame, klaenge, regie: R, figurX: weg });
  };
  S.GESTEN = GESTEN;
})(globalThis);
