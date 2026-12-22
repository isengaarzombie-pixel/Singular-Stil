"""Gemeinsame ffmpeg-Hilfsfunktionen (nur Standardbibliothek)."""
import json
import re
import shutil
import subprocess
import sys


def require(tool: str) -> str:
    path = shutil.which(tool)
    if not path:
        sys.exit(f"Fehler: '{tool}' nicht gefunden. Bitte ffmpeg installieren und in den PATH aufnehmen.")
    return path


def run(args, capture_stderr=True):
    """Führt einen Befehl aus und gibt (stdout_bytes, stderr_text) zurück."""
    proc = subprocess.run(args, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if proc.returncode != 0:
        tail = proc.stderr.decode("utf-8", "replace")[-1500:]
        raise RuntimeError(f"Befehl fehlgeschlagen: {' '.join(map(str, args[:6]))} …\n{tail}")
    return proc.stdout, proc.stderr.decode("utf-8", "replace")


def probe(path):
    out, _ = run([require("ffprobe"), "-v", "error", "-show_format", "-show_streams", "-of", "json", str(path)])
    data = json.loads(out)
    info = {"duration": float(data["format"].get("duration", 0.0)), "video": None, "audio": None}
    for s in data.get("streams", []):
        if s.get("codec_type") == "video" and info["video"] is None and s.get("disposition", {}).get("attached_pic", 0) == 0:
            num, den = (s.get("avg_frame_rate") or "0/1").split("/")
            fps = float(num) / float(den) if float(den) else 0.0
            info["video"] = {"width": s.get("width"), "height": s.get("height"), "fps": round(fps, 3), "codec": s.get("codec_name")}
        elif s.get("codec_type") == "audio" and info["audio"] is None:
            info["audio"] = {"sample_rate": int(s.get("sample_rate", 0)), "channels": s.get("channels"), "codec": s.get("codec_name")}
    return info


def loudness(path):
    """Integrierte Lautheit, LRA und True Peak per ebur128."""
    _, err = run([require("ffmpeg"), "-hide_banner", "-nostats", "-i", str(path), "-vn",
                  "-af", "ebur128=peak=true", "-f", "null", "-"])
    summary = err[err.rfind("Summary:"):] if "Summary:" in err else err

    def grab(pattern):
        m = re.search(pattern, summary)
        return float(m.group(1)) if m else None

    return {
        "integrated_lufs": grab(r"I:\s+(-?[\d.]+|-inf)\s+LUFS"),
        "lra_lu": grab(r"LRA:\s+(-?[\d.]+)\s+LU"),
        "true_peak_dbtp": grab(r"Peak:\s+(-?[\d.]+|-inf)\s+dBFS"),
    }
