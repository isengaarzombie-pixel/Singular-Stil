#!/usr/bin/env python3
"""Automatische Endkontrolle eines gerenderten Videos.

Beispiel:
    python qa_check.py render/final.mp4 --voice audio/voice_trimmed.wav
    python qa_check.py render/final.mp4 --brand brand.json

Prüft Länge (gegen die Stimme), Schwarzbilder, Standbilder, Lautheit und True Peak.
Exit-Code 0 = bestanden, 1 = Fehler gefunden. Warnungen brechen nicht ab.
"""
import argparse
import json
import re
import sys
from pathlib import Path

from _ff import loudness, probe, require, run


def detect(path, vf, key_start, key_end):
    _, err = run([require("ffmpeg"), "-hide_banner", "-nostats", "-i", str(path), "-an",
                  "-vf", vf, "-f", "null", "-"])
    starts = [float(x) for x in re.findall(key_start + r"[:=]\s*([\d.]+)", err)]
    ends = [float(x) for x in re.findall(key_end + r"[:=]\s*([\d.]+)", err)]
    return [(round(s, 2), round(e, 2)) for s, e in zip(starts, ends + [None] * (len(starts) - len(ends))) if e is not None] + \
           [(round(s, 2), None) for s in starts[len(ends):]]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video")
    ap.add_argument("--voice", help="Stimm-Datei zum Längenvergleich")
    ap.add_argument("--brand", help="brand.json für LUFS-Ziele")
    ap.add_argument("--lufs", type=float, default=-14.0)
    ap.add_argument("--true-peak", type=float, default=-1.0)
    ap.add_argument("--freeze-sec", type=float, default=3.0, help="Standbild-Warnung ab dieser Dauer")
    args = ap.parse_args()

    lufs_target, tp_max = args.lufs, args.true_peak
    if args.brand:
        loud = json.loads(Path(args.brand).read_text(encoding="utf-8")).get("audio", {}).get("loudness", {})
        lufs_target = loud.get("masterLufs", lufs_target)
        tp_max = loud.get("truePeakDb", tp_max)

    errors, warnings = [], []
    info = probe(args.video)
    dur = info["duration"]
    report = {"file": args.video, "duration_sec": round(dur, 3), "video": info["video"], "audio": info["audio"]}

    if not info["video"]:
        errors.append("Keine Videospur gefunden.")
    if not info["audio"]:
        errors.append("Keine Audiospur gefunden.")

    if args.voice:
        vdur = probe(args.voice)["duration"]
        report["voice_sec"] = round(vdur, 3)
        if dur + 0.05 < vdur:
            errors.append(f"Video ({dur:.2f}s) ist kürzer als die Stimme ({vdur:.2f}s) — Ende abgeschnitten.")
        elif dur - vdur > 3.0:
            warnings.append(f"Video ist {dur - vdur:.1f}s länger als die Stimme — Absicht (Outro)?")

    if info["video"]:
        black = detect(args.video, "blackdetect=d=0.3:pix_th=0.10", "black_start", "black_end")
        report["black_segments"] = black
        for s, e in black:
            if s > 0.1 and (e is None or e < dur - 0.1):
                errors.append(f"Schwarzbild mitten im Video bei {s}s–{e}s.")
        freeze = detect(args.video, f"freezedetect=n=-60dB:d={args.freeze_sec}", "freeze_start", "freeze_end")
        report["freeze_segments"] = freeze
        for s, e in freeze:
            warnings.append(f"Standbild {s}s–{e}s (≥ {args.freeze_sec}s) — Secondary Motion ergänzen?")

    if info["audio"]:
        loud = loudness(args.video)
        report["loudness"] = loud
        i, tp = loud.get("integrated_lufs"), loud.get("true_peak_dbtp")
        if i is not None and abs(i - lufs_target) > 1.0:
            warnings.append(f"Lautheit {i} LUFS weicht vom Ziel {lufs_target} LUFS ab.")
        if tp is not None and tp > tp_max:
            errors.append(f"True Peak {tp} dBTP über Grenze {tp_max} dBTP.")

    report["errors"], report["warnings"] = errors, warnings
    report["passed"] = not errors
    print(json.dumps(report, indent=2, ensure_ascii=False))
    sys.exit(0 if not errors else 1)


if __name__ == "__main__":
    main()
