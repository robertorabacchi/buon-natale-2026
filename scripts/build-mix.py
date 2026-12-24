#!/usr/bin/env python3
"""Mix: jingle sottofondo + voce a 2s (un file per lingua)."""
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
JINGLE = ROOT / "audio" / "jingle.mp3"
PAIRS = [
    ("voice-it.mp3", "mix-it.mp3"),
    ("voice-en.mp3", "mix-en.mp3"),
]


def mix(voice_name: str, out_name: str) -> None:
    voice = ROOT / "audio" / voice_name
    out = ROOT / "audio" / out_name
    # jingle in loop attenuato + voce in primo piano dopo 2s
    filt = (
        "[0:a]volume=0.38[j];"
        "[1:a]adelay=2000|2000,volume=1.0[v];"
        "[j][v]amix=inputs=2:duration=longest:dropout_transition=0"
    )
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-stream_loop",
            "8",
            "-i",
            str(JINGLE),
            "-i",
            str(voice),
            "-filter_complex",
            filt,
            "-t",
            "20",
            "-codec:a",
            "libmp3lame",
            "-b:a",
            "192k",
            str(out),
        ],
        check=True,
        capture_output=True,
    )
    print("OK", out)


def main() -> None:
    if not JINGLE.exists():
        subprocess.run(["python3", str(ROOT / "scripts" / "build-jingle.py")], check=True)
    for v, o in PAIRS:
        mix(v, o)


if __name__ == "__main__":
    main()