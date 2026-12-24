#!/usr/bin/env python3
"""Jingle Bells originale (Wikimedia Commons, dominio pubblico / libera)."""
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = "https://commons.wikimedia.org/wiki/Special:FilePath/Jingle_Bells.ogg"
OGG = Path("/tmp/jingle_bells_commons.ogg")
MP3 = ROOT / "audio" / "jingle.mp3"
TRIM_SEC = 22.0  # loop sottofondo sotto la voce


def main() -> None:
    MP3.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(["curl", "-sL", SRC, "-o", str(OGG)], check=True)
    subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(OGG),
            "-t",
            str(TRIM_SEC),
            "-codec:a",
            "libmp3lame",
            "-b:a",
            "192k",
            "-ac",
            "1",
            str(MP3),
        ],
        check=True,
        capture_output=True,
    )
    print("OK", MP3)


if __name__ == "__main__":
    main()