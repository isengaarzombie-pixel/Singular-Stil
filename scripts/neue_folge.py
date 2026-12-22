#!/usr/bin/env python3
"""Legt den Projektordner einer neuen Singular-Folge an.

  python neue_folge.py <zielordner>                     mit der Beispielfolge „Inflation“ als Startpunkt
  python neue_folge.py <zielordner> --beispiel das-loch  mit der freigegebenen Referenzfolge (zum Ansehen und Lernen)

Überschreibt nichts: vorhandene Dateien bleiben, sie werden gemeldet.
"""
import argparse, shutil, sys
from pathlib import Path

SKILL = Path(__file__).resolve().parents[1]
if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8")
ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument("ziel"); ap.add_argument("--beispiel", choices=[p.name for p in (SKILL / "beispiele").iterdir() if p.is_dir()])
o = ap.parse_args(); ziel = Path(o.ziel).resolve(); neu, da = 0, []
if ziel == SKILL or SKILL in ziel.parents: sys.exit("FEHLER: Folgen nicht im Skill-Ordner anlegen, anderen Zielordner wählen")


def kopiere(von, nach):
    global neu
    if nach.exists(): da.append(nach.relative_to(ziel)); return
    nach.parent.mkdir(parents=True, exist_ok=True); shutil.copyfile(von, nach); neu += 1


if o.beispiel:
    b = SKILL / "beispiele" / o.beispiel
    for f, z in (("folge.js", "05_Code/figur/folge.js"), ("data.js", "05_Code/figur/data.js"), ("dialog.json", "03_Audio/dialog.json")): kopiere(b / f, ziel / z)
    da.clear()
for f in sorted((SKILL / "vorlage").rglob("*")):
    r = f.relative_to(SKILL / "vorlage")
    if f.is_file() and not {"node_modules", "__pycache__", "out", "storyboard"} & set(r.parts):
        if o.beispiel and (ziel / r).name in ("folge.js", "data.js", "dialog.json") and (ziel / r).exists(): continue
        kopiere(f, ziel / r)
for d in ("01_Referenzen", "03_Audio/roh", "03_Audio/sfx", "03_Audio/musik", "04_Assets", "06_Export"): (ziel / d).mkdir(parents=True, exist_ok=True)
print(f"{neu} Dateien angelegt in {ziel}")
if da: print("Schon vorhanden, nicht angetastet:", *da, sep="\n- ")
