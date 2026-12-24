#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
IT_TEXT="Buon Natale duemilaventisei. Un augurio di serenità a te e a chi ti è vicino."
EN_TEXT="Merry Christmas twenty twenty-six. Wishing you peace and time with those who matter."
python3 -m edge_tts --voice it-IT-IsabellaNeural --rate="-8%" --text "$IT_TEXT" --write-media "$ROOT/audio/voice-it.mp3"
python3 -m edge_tts --voice en-GB-SoniaNeural --rate="-8%" --text "$EN_TEXT" --write-media "$ROOT/audio/voice-en.mp3"
python3 "$ROOT/scripts/build-jingle.py"