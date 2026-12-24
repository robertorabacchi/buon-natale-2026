#!/usr/bin/env python3
import math, struct, wave, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sr = 44100
dur = 2.5
notes = [(880, 0.0, 0.2), (1108, 0.22, 0.2), (1318, 0.46, 0.28), (880, 0.78, 0.22), (1175, 1.05, 0.22), (1318, 1.32, 0.28), (1568, 1.65, 0.35)]
samples = []
for i in range(int(sr * dur)):
    t = i / sr
    v = 0.0
    for f, start, length in notes:
        if start <= t <= start + length:
            v += 0.35 * math.sin(2 * math.pi * f * t) * math.exp(-8 * (t - start))
    samples.append(max(-1, min(1, v)))
wav = ROOT / "audio" / "jingle.wav"
mp3 = ROOT / "audio" / "jingle.mp3"
with wave.open(str(wav), "w") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(sr)
    for s in samples:
        w.writeframes(struct.pack("<h", int(s * 32767 * 0.85)))
subprocess.run(["ffmpeg", "-y", "-i", str(wav), "-codec:a", "libmp3lame", "-b:a", "192k", str(mp3)], check=True)