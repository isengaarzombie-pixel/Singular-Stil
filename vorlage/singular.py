#!/usr/bin/env python3
"""Werkbank einer Singular-Folge. Aus dem Projektordner aufrufen:

  python singular.py einrichten            Remotion installieren, Voraussetzungen prüfen
  python singular.py stumm                 Zeitplan schätzen und stumme Tonspur anlegen (kostenlos, für Storyboard)
  python singular.py vertonen [--ja]       Dialog mit ElevenLabs sprechen; ohne --ja nur Zeichenzahl anzeigen (KOSTET)
  python singular.py schneiden             03_Audio/roh/<sprecher>.mp3 zu voice.mp3 + Zeitplan zusammensetzen
  python singular.py geraeusche [--ja]     fehlende organische Geräusche mit ElevenLabs erzeugen (KOSTET, optional)
  python singular.py musik [--ja]          Hintergrundmusik mit ElevenLabs erzeugen (KOSTET, optional)
  python singular.py mischen               Stimme + Geräusche + geduckte Musik zu mix.wav
  python singular.py pruefen               Regie prüfen: NaN, Sprünge, Bildrand, eine einzige Linie, Dinge im Weg
  python singular.py bogen [zeiten ...]    Kontaktbogen als PNG (ohne Zeiten: 12 Bilder über die Folge verteilt)
  python singular.py export [16x9]         mischen, prüfen, rendern, auf -14 LUFS bringen -> 06_Export/
"""
import argparse, json, math, os, re, shutil, subprocess, sys
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parent
A, C, X = ROOT / "03_Audio", ROOT / "05_Code", ROOT / "06_Export"
REM, FIG = C / "remotion", C / "figur"
SR, FPS = 48000, 30
if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8")


def ende(text): sys.exit("FEHLER: " + text)
def lies(p): return json.loads(Path(p).read_text(encoding="utf-8"))
def schreib(p, d): Path(p).parent.mkdir(parents=True, exist_ok=True); Path(p).write_text(json.dumps(d, ensure_ascii=False, indent=1), encoding="utf-8")
def db(x): return 10 ** (x / 20)


def lauf(*b, **k):
    exe = shutil.which(b[0]) or ende(f"{b[0]} nicht gefunden (im PATH nötig)")
    r = subprocess.run([exe, *map(str, b[1:])], **k)
    if r.returncode: ende(f"{b[0]} ist mit Code {r.returncode} abgebrochen" + (": " + r.stderr.decode(errors="replace")[-600:] if isinstance(r.stderr, bytes) else ""))
    return r


def lade(p, kan=1):
    r = lauf("ffmpeg", "-v", "error", "-i", p, "-ac", kan, "-ar", SR, "-f", "f32le", "-", capture_output=True)
    return np.frombuffer(r.stdout, np.float32).reshape(-1, kan).astype(float).copy()


# ------------------------------------------------------------------ Dialog, Zeitplan, Schnitt

def dialog():
    d = lies(A / "dialog.json"); z = d["zeilen"]
    for i, l in enumerate(z, 1):
        if l.get("sprecher") not in ("erzaehler", "singular"): ende(f"Dialogzeile {i}: sprecher muss 'erzaehler' oder 'singular' sein")
        if not l.get("text", "").strip(): ende(f"Dialogzeile {i} hat keinen Text")
    return d, z


ohne_tags = lambda s: re.sub(r"\s+", " ", re.sub(r"\[[^\]]*\]", " ", s)).strip()
sprich = lambda l: l.get("sprich") or l["text"]
pause = lambda l, i: float(l.get("pause", 1.2 if i == 0 else .45))


def abschluss(d, zeilen, y, stumm=False):
    """voice.wav, zeiten.json und figur/data.js schreiben. zeilen: sprecher, text, start, end, worte[{word,start,end}]"""
    lauf("ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", SR, "-ac", 1, "-i", "-", A / "voice.wav", input=y.astype(np.float32).tobytes())
    n = len(y) // (SR // FPS); e = np.zeros(n)
    if stumm:  # ohne Stimme trotzdem Mundbewegung zeigen
        for l in zeilen:
            if l["sprecher"] == "singular":
                for f in range(int(l["start"] * FPS), min(n, int(l["end"] * FPS))): e[f] = .75 * abs(math.sin(f * .62))
    else:
        h = SR // FPS; roh = np.sqrt(np.mean(y[:n * h].reshape(-1, h) ** 2, 1))
        for l in zeilen:
            if l["sprecher"] == "singular": a, b = int(l["start"] * FPS), int(l["end"] * FPS) + 1; e[a:b] = np.clip(roh[a:b] / .17, 0, 1) ** .7
    brand = lies(C / "brand.json"); cap = []; mx = brand["captions"]["maxWords"]
    for l in zeilen:
        if l["sprecher"] != "erzaehler": continue
        teile = [[]]
        for w in l["worte"]:
            teile[-1].append(w)
            if re.search(r"[.,!?:]$", w["word"]): teile.append([])
        for t in filter(None, teile):
            k = math.ceil(len(t) / math.ceil(len(t) / mx))
            for i in range(0, len(t), k): c = t[i:i + k]; cap.append(dict(start=c[0]["start"], end=round(c[-1]["end"] + .4, 3), text=" ".join(w["word"] for w in c)))
    for a, b in zip(cap, cap[1:]): a["end"] = round(min(a["end"], b["start"] - .1), 3)
    daten = dict(fps=FPS, frames=n, duration=round(n / FPS, 3), stumm=stumm, colors=brand["colors"], captions=cap, zeilen=zeilen, env=[round(float(v), 2) for v in e])
    schreib(A / "zeiten.json", zeilen)
    (FIG / "data.js").write_text("// Erzeugt von singular.py, nicht von Hand ändern\nglobalThis.SINGULAR_DATA = " + json.dumps(daten, ensure_ascii=False) + ";\n", encoding="utf-8")
    for i, l in enumerate(zeilen, 1): print(f'{i:3} {l["start"]:7.2f} {l["end"]:7.2f}  {l["sprecher"]:9} {l["text"]}')
    print(f"Dauer {n / FPS:.2f} s, {n} Frames" + (" (geschätzt, ohne Stimme)" if stumm else ""))


def stumm(_):
    d, z = dialog(); t = 0; out = []
    for i, l in enumerate(z):
        t += pause(l, i); t0 = t; ws = []
        for w in l["text"].split():
            dt = .16 + .055 * len(w); ws.append(dict(word=w, start=round(t, 3), end=round(t + dt - .03, 3))); t += dt + (.3 if re.search(r"[.!?]$", w) else .15 if w[-1] in ",:;" else 0)
        t = ws[-1]["end"] + .06; out.append(dict(sprecher=l["sprecher"], text=l["text"], start=round(t0, 3), end=round(t, 3), worte=ws))
    abschluss(d, out, np.zeros(int((t + float(d.get("nachlauf", 1.6))) * SR)), stumm=True)


def huelle(x, ms=10):
    h = SR * ms // 1000; return np.sqrt(np.mean(x[:len(x) // h * h].reshape(-1, h) ** 2, 1))


def aus_stille(x, zeilen):
    """Ohne Zeitangaben: an den längsten Pausen in Zeilen teilen, Wörter nach Länge verteilen"""
    e = huelle(x); laut = e > max(.006, e.max() * .03); i = np.where(laut)[0]; a, b = i[0], i[-1]; st = []; s = None
    for k in range(a, b + 1):
        if not laut[k] and s is None: s = k
        if laut[k] and s is not None: st.append((k - s, s, k)); s = None
    if len(st) < len(zeilen) - 1: ende(f"Nur {len(st) + 1} Abschnitte in der Aufnahme gefunden, {len(zeilen)} Zeilen erwartet")
    # Schnittstellen so wählen, dass die Zeilenlängen zum Text passen und die Pausen dazwischen lang sind
    w = [len(ohne_tags(l["text"])) + 4 for l in zeilen]; tempo = sum(k - s for s, k in zip([a] + [g[2] for g in st], [g[1] for g in st] + [b + 1])) / sum(w); m = len(st)
    def kosten(i, p, q):  # Zeile i von Lücke p bis Lücke q (-1 = Anfang, m = Ende), nur gesprochene Zeit zählt
        soll = w[i] * tempo; ist = sum((st[g + 1][1] if g + 1 < m else b + 1) - (st[g][2] if g >= 0 else a) for g in range(p, q)); return (ist - soll) ** 2 / soll / 25 - (min(st[q][0], 150) / 12 if q < m else 0)
    D = {-1: (0, [])}
    for i in range(len(zeilen)): D = {q: min((D[p][0] + kosten(i, p, q), D[p][1] + [q]) for p in D if p < q) for q in ([m] if i == len(zeilen) - 1 else range(i, m)) if any(p < q for p in D)}
    gr = [st[g] for g in D[m][1][:-1]]; von = [a] + [g[2] for g in gr]; bis = [g[1] for g in gr] + [b + 1]; out = []
    print("An Pausen geteilt: Zuordnung im Zeitplan gegenhören, genauer ist eine .json mit Wortzeiten (references/audio.md)")
    for l, p, q in zip(zeilen, von, bis):
        w = ohne_tags(l["text"]).split(); g = np.cumsum([0] + [len(v) + 1.5 for v in w]); g = p / 100 + g / g[-1] * (q - p) / 100
        out.append((p / 100, q / 100, list(g[:-1])))
    return out


def aus_zeiten(roh, zeilen):
    """Zeitangaben: ElevenLabs-Alignment (Zeichen) oder Wortliste {words:[{text|word,start,end}]}"""
    al = roh.get("alignment") or roh
    if "characters" in al:
        W, tief, cur = [], 0, None
        for c, s, e in zip(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]):
            if c == "[": tief += 1
            if tief or c.isspace(): cur = None
            else:
                if cur is None: cur = ["", s, e]; W.append(cur)
                cur[0] += c; cur[2] = e
            if c == "]": tief -= 1
    else: W = [[w.get("word") or w.get("text"), w["start"], w["end"]] for w in roh["words"] if w.get("type", "word") == "word" and (w.get("word") or w.get("text", "")).strip()]
    soll = [ohne_tags(sprich(l)).split() for l in zeilen]
    if len(W) != sum(map(len, soll)): return None
    out = []; k = 0
    for l, s in zip(zeilen, soll):
        w = W[k:k + len(s)]; k += len(s); n = len(ohne_tags(l["text"]).split()); st = [q[1] for q in w]
        if n != len(s): st = list(np.interp(np.linspace(0, len(s), n, endpoint=False), range(len(s) + 1), st + [w[-1][2]]))
        out.append((w[0][1], w[-1][2], st))
    return out


def schneiden(_):
    d, z = dialog(); x, zt = {}, {}; ziel = float(d.get("innenpause", .35))
    for k in dict.fromkeys(l["sprecher"] for l in z):
        f = next((p for p in sorted((A / "roh").glob(k + ".*")) if p.suffix in (".mp3", ".wav", ".m4a", ".ogg")), None) or ende(f"03_Audio/roh/{k}.mp3 fehlt")
        x[k] = lade(f)[:, 0]; own = [l for l in z if l["sprecher"] == k]; j = f.with_suffix(".json"); q = aus_zeiten(lies(j), own) if j.exists() else None
        if q is None: print(f"{k}: " + ("Wortzahl passt nicht zum Dialog" if j.exists() else "keine Zeitangaben") + ", teile an den Pausen"); q = aus_stille(x[k], own)
        zt[k] = iter(q)
    t = 0.; teile = []; out = []
    for i, l in enumerate(z):
        k = l["sprecher"]; a, b, ws = next(zt[k]); a0 = max(0, a - .04); y = x[k][int(a0 * SR):int((b + .1) * SR)].copy(); ws = [w - a0 for w in ws]
        e = huelle(y); leise = e < max(.004, e.max() * .025); weg = []; s = None   # lange Pausen in der Zeile kürzen, Wortzeiten mitrechnen
        for n in range(len(e) + 1):
            still = n < len(e) and leise[n]
            if still and s is None: s = n
            if not still and s is not None:
                if s > 0 and n < len(e) and (n - s) / 100 > ziel + .05: r = ((n - s) / 100 - ziel) / 2; m = (s + n) / 200; weg.append((m - r, m + r))
                s = None
        ws = [w - sum(min(max(w - p, 0), q - p) for p, q in weg) for w in ws]
        for p, q in reversed(weg): y = np.concatenate([y[:int(p * SR)], y[int(q * SR):]])
        akt = y[abs(y) > .02]; y *= .13 / max(1e-4, math.sqrt((akt ** 2).mean()) if len(akt) else 1); y *= min(1, .89 / max(1e-6, abs(y).max()))
        f1, f2 = int(.01 * SR), int(.05 * SR); y[:f1] *= np.linspace(0, 1, f1); y[-f2:] *= np.linspace(1, 0, f2)
        g = int(pause(l, i) * SR); teile += [np.zeros(g), y]; t += g / SR; dl = len(y) / SR; tk = ohne_tags(l["text"]).split(); st = [t + max(0, w) for w in ws] + [t + dl - .05]
        out.append(dict(sprecher=k, text=ohne_tags(l["text"]), start=round(t, 3), end=round(t + dl, 3), worte=[dict(word=w, start=round(st[n], 3), end=round(max(st[n] + .05, st[n + 1] - .02), 3)) for n, w in enumerate(tk)])); t += dl
    teile.append(np.zeros(int(float(d.get("nachlauf", 1.6)) * SR))); abschluss(d, out, np.concatenate(teile))


# ------------------------------------------------------------------ ElevenLabs (kostet, immer erst nach Zustimmung)

def umgebung():
    p = ROOT / ".env"
    if p.exists():
        for z in p.read_text(encoding="utf-8").splitlines():
            if "=" in z and not z.strip().startswith("#"): k, v = z.split("=", 1); os.environ.setdefault(k.strip(), v.strip().strip("\"'"))


def schluessel(name): umgebung(); return os.environ.get(name, "").strip() or ende(f"{name} fehlt. In .env eintragen (nie in den Chat, nie committen).")


def vertonen(o):
    d, z = dialog(); arb = []
    for k in dict.fromkeys(l["sprecher"] for l in z): arb.append((k, "\n\n".join(sprich(l) for l in z if l["sprecher"] == k)))
    for k, t in arb: print(f"{k}: {len(t)} Zeichen")
    print("Summe:", sum(len(t) for _, t in arb), "Zeichen (bei eleven_v3 etwa 1 Credit je Zeichen)")
    if not o.ja: return print("Nichts erzeugt. Nach Zustimmung des Nutzers mit --ja starten.")
    try: from mgtools.language import synthesize
    except ImportError: ende("mgt fehlt: pip install \"git+https://github.com/isengaarzombie-pixel/motion-graphics-tools\"")
    key = schluessel("ELEVENLABS_API_KEY"); st = {k: schluessel("ELEVENLABS_VOICE_" + k.upper()) for k, _ in arb}
    for k, t in arb: synthesize(t, A / f"roh/{k}.mp3", A / f"roh/{k}.json", st[k], key, d.get("modell", "eleven_v3"), language=d.get("sprache", "de"), project=ROOT); print("fertig:", k)
    schneiden(o)


def elabs(pfad, body, ziel):
    import requests
    r = requests.post("https://api.elevenlabs.io/v1/" + pfad, headers={"xi-api-key": schluessel("ELEVENLABS_API_KEY")}, json=body, timeout=300)
    if r.status_code != 200: ende(f"ElevenLabs {r.status_code}: {r.text[:300]}")
    ziel.parent.mkdir(parents=True, exist_ok=True); ziel.write_bytes(r.content); print("fertig:", ziel.relative_to(ROOT), "-> mit mgt lizenz add eintragen")


def geraeusche(o):
    K = lies(A / "klang.json")["geraeusche"]; da = lambda n: list((A / "sfx").glob(n + "[0-9]*.*")) + list((A / "sfx").glob(n + ".*")); fehlt = {n: v for n, v in K.items() if not da(n)}
    print("Fehlende Geräusche:", ", ".join(fehlt) or "keine", f"({sum(v['sekunden'] for v in fehlt.values()):.0f} s Klang)")
    if fehlt and not o.ja: return print("Nichts erzeugt. Ohne sie nimmt der Mix eingebaute, synthetische Klänge. Nach Zustimmung mit --ja starten.")
    for n, v in fehlt.items(): elabs("sound-generation", dict(text=v["prompt"], duration_seconds=v["sekunden"], prompt_influence=.5), A / f"sfx/{n}1.mp3")


def musik(o):
    m = lies(A / "klang.json")["musik"]; s = math.ceil(len(lade(A / "voice.wav")) / SR) + 1; print(f"Musik, {s} s: {m['prompt']}")
    if not o.ja: return print("Nichts erzeugt. Nach Zustimmung mit --ja starten.")
    elabs("music", dict(prompt=m["prompt"], music_length_ms=s * 1000), A / "musik/musik.mp3")


# ------------------------------------------------------------------ Mischung

def synth(name, sek=None):
    """Eingebaute Klänge, falls in 03_Audio/sfx/ keine Datei <name>*.wav|mp3 liegt. Synthetisch, also lizenzfrei."""
    r = np.random.default_rng(sum(map(ord, name))); n = lambda s: np.arange(int(s * SR)) / SR
    def rausch(s, lo, hi): x = np.fft.rfft(r.standard_normal(int(s * SR))); f = np.fft.rfftfreq(int(s * SR), 1 / SR); x[(f < lo) | (f > hi)] = 0; y = np.fft.irfft(x, int(s * SR)); return y / abs(y).max()
    def ton(s, f0, f1, ab): t = n(s); return np.sin(2 * np.pi * np.cumsum(f0 + (f1 - f0) * t / s) / SR) * np.exp(-t * ab)
    if name in ("plopp", "hut", "huepfer", "schreck"): return ton(.16, *{"plopp": (320, 900), "hut": (600, 1200), "huepfer": (260, 620), "schreck": (420, 1500)}[name], 26)
    if name == "schritt": return rausch(.09, 180, 1400) * np.exp(-n(.09) * 55) + .5 * ton(.09, 150, 90, 45)
    if name == "stampfen": return ton(.4, 110, 45, 11) + .4 * rausch(.4, 60, 700) * np.exp(-n(.4) * 26)
    if name == "saite": t = n(1.1); return sum(np.sin(2 * np.pi * 146 * k * t) * np.exp(-t * (3 + 2 * k)) / k for k in range(1, 7))
    if name in ("wachsen", "weg", "gelaende"): s = sek or .5; t = n(s); h = np.sin(np.pi * t / s) ** 2; return (rausch(s, 300, 2600) * .6 + ton(s, *((190, 520) if name != "weg" else (480, 170)), 0) * .5) * h
    s = sek or 1.2; t = n(s); rate = {"ribbeln": 24, "seil": 9, "kratzen": 7, "reissen": 40}.get(name, 12)
    return rausch(s, *((1800, 7000) if name == "kratzen" else (400, 3200))) * (.35 + .65 * abs(np.sin(np.pi * rate * t + 2 * np.sin(5 * t))) ** 3)


def mischen(o):
    v = lade(A / "voice.wav"); N = len(v); sfx = np.zeros((N, 1)); zahl = {}; cache = {}; staerke = getattr(o, "sfx", None)
    K = lies(A / "klang.json"); plus = K.get("sfx_pegel", 0) if staerke is None else staerke
    ev = json.loads(lauf("node", FIG / "pruefen.mjs", "klaenge", capture_output=True).stdout.decode("utf-8"))
    for q in ev if K.get("sfx", True) else []:
        n = q["klang"]; i = zahl.get(n, 0); zahl[n] = i + 1; dat = sorted(p for p in (A / "sfx").glob(n + "*") if re.fullmatch(re.escape(n) + r"[_\d]*\.(wav|mp3|ogg)", p.name))
        s = (dat[i % len(dat)] if dat else n, q.get("laenge") if not dat else None)
        if s not in cache:
            y = lade(s[0]) if dat else synth(n, s[1])[:, None]; an = np.where(abs(y[:, 0]) > abs(y).max() * .05)[0]; cache[s] = y[max(0, an[0] - 200):]
        y = cache[s].copy()
        if q.get("laenge"): y = y[:int(q["laenge"] * SR)]
        f = min(200, len(y)); g = min(int(.08 * SR), len(y)); y[:f] *= np.linspace(0, 1, f)[:, None]; y[-g:] *= np.linspace(1, 0, g)[:, None]
        y *= db(q["pegel"] + plus) / abs(y).max(); a = int(q["t"] * SR); y = y[:max(0, N - a)]; sfx[a:a + len(y)] += y
    b = SR // 100; e = huelle(v[:, 0]); ziel = np.clip((e - .004) / .02, 0, 1); g = np.zeros(len(e)); c = 0.   # Ducking: 40 ms runter, 450 ms zurück
    for i, q in enumerate(ziel): c += (q - c) * (1 - math.exp(-1 / (4 if q > c else 45))); g[i] = c
    duck = np.interp(np.arange(N) / b, np.arange(len(g)), g); mix = np.repeat(v + sfx * db(-3 * duck)[:, None], 2, 1)
    M = next(iter(sorted(p for p in (A / "musik").glob("*") if p.suffix in (".mp3", ".wav", ".ogg", ".m4a"))), None)
    if M:
        m = lade(M, 2); m = np.tile(m, (math.ceil(N / len(m)), 1))[:N]; pg = float(K["musik"].get("pegel", -31)); t = np.arange(N) / SR; T = N / SR
        m *= (db(pg - lufs(M)) * db(-8 * duck) * np.interp(t, [0, .3, T - 1.4, T - .4], [0, 1, 1, 0]))[:, None]; mix += m
    if abs(mix).max() < 1e-6: ende("Die Mischung ist leer (keine Stimme, keine Geräusche)")
    roh = C / "out/mix_roh.wav"; roh.parent.mkdir(parents=True, exist_ok=True); mix *= min(1, .7 / abs(mix).max())
    lauf("ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", SR, "-ac", 2, "-i", "-", "-c:a", "pcm_f32le", roh, input=mix.astype(np.float32).tobytes())
    auf = max(-20, min(20, -13.8 - lufs(roh)))
    lauf("ffmpeg", "-y", "-v", "error", "-i", roh, "-af", f"volume={auf:.2f}dB,aresample=192000,alimiter=limit=-2.6dB:attack=3:release=60:level=false:latency=true,aresample=48000", "-c:a", "pcm_s24le", A / "mix.wav")
    (REM / "public").mkdir(exist_ok=True); shutil.copy(A / "mix.wav", REM / "public/mix.wav")
    print(f"mix.wav: {sum(zahl.values())} Geräusche ({', '.join(f'{k} {n}' for k, n in zahl.items())}), Musik: {M.name if M else 'keine'}, {lufs(A / 'mix.wav'):.1f} LUFS")


def lufs(p):
    r = lauf("ffmpeg", "-hide_banner", "-i", p, "-af", "ebur128", "-f", "null", "-", capture_output=True).stderr.decode(errors="replace")
    return max(-70, float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1]))


# ------------------------------------------------------------------ Bild

def pruefen(o): return subprocess.run([shutil.which("node") or ende("node fehlt"), str(FIG / "pruefen.mjs"), getattr(o, "format", None) or "16x9"]).returncode


def bogen(o):
    T = o.zeiten or [round(x, 2) for x in np.linspace(1.5, json.loads((FIG / "data.js").read_text(encoding="utf-8").split("=", 1)[1].rstrip(" ;\n"))["duration"] - .5, 12)]
    out = C / "storyboard/bogen.png"; out.parent.mkdir(parents=True, exist_ok=True); pr = C / "out/bogen.json"; schreib(pr, dict(zeiten=T, spalten=o.spalten, format=o.format))
    lauf("npx", "remotion", "still", "src/index.tsx", "Bogen", out, f"--props={pr}", "--log=error", cwd=REM); print(out)


def export(o):
    if pruefen(o): ende("Prüfung nicht bestanden, erst die gemeldeten Stellen beheben")
    mischen(o); X.mkdir(exist_ok=True); name = re.sub(r"[^a-z0-9]+", "-", lies(A / "dialog.json").get("titel", "folge").lower().translate(str.maketrans({"ä": "ae", "ö": "oe", "ü": "ue", "ß": "ss"}))).strip("-")
    r = C / f"out/render_{o.format}.mp4"; z = X / f"{name}_{o.format}{o.zusatz}.mp4"
    lauf("npx", "remotion", "render", "src/index.tsx", f"Folge-{o.format}", r, "--codec=h264", "--crf=16", "--color-space=bt709", "--pixel-format=yuv420p", "--log=error", cwd=REM)
    # mix.wav hat schon -14 LUFS und begrenzte Spitzen, der Render schon das Zielformat: nur umpacken. Eine zweite Normalisierung (mgt finish) übersteuerte.
    lauf("ffmpeg", "-y", "-v", "error", "-i", r, "-c", "copy", "-movflags", "+faststart", z)
    c = subprocess.run([sys.executable, str(ROOT / "werkzeug/qa_check.py"), str(z), "--voice", str(A / "voice.wav")]).returncode; print("Fertig:" if not c else "QA hat Fehler gemeldet:", z); return c


def einrichten(_):
    for w in ("ffmpeg", "ffprobe", "node", "npm"): print(f"{w}: {shutil.which(w) or ende(w + ' fehlt, bitte installieren')}")
    try: import mgtools  # noqa: F401
    except ImportError: ende("mgt fehlt: pip install \"git+https://github.com/isengaarzombie-pixel/motion-graphics-tools\"")
    lauf("npm", "ci", "--no-audit", "--no-fund", cwd=REM); print("Bereit. Weiter mit: python singular.py stumm")


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); s = ap.add_subparsers(dest="b", required=True)
    for f in (einrichten, stumm, vertonen, schneiden, geraeusche, musik, mischen, pruefen, bogen, export):
        p = s.add_parser(f.__name__); p.set_defaults(f=f)
        if f in (vertonen, geraeusche, musik): p.add_argument("--ja", action="store_true", help="kostenpflichtig ausführen")
        if f in (pruefen, export): p.add_argument("format", nargs="?", default="16x9", choices=["16x9", "9x16", "4x5", "1x1"])
        if f is export: p.add_argument("--zusatz", default="", help="Namenszusatz, z. B. _test2")
        if f is bogen: p.add_argument("zeiten", nargs="*", type=float); p.add_argument("--spalten", type=int, default=3); p.add_argument("--format", default="16x9")
    o = ap.parse_args(); sys.exit(o.f(o) or 0)
