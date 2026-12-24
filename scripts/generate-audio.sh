#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
IT_TEXT="Buon Natale duemilaventisei. Un augurio di serenità a te e a chi ti è vicino."
EN_TEXT="Merry Christmas twenty twenty-six. Wishing you peace and time with those who matter."
python3 -m edge_tts --voice it-IT-IsabellaNeural --rate="-8%" --pitch="+2Hz" --text "$IT_TEXT" --write-media "$ROOT/audio/augurio-it.mp3"
python3 -m edge_tts --voice en-GB-SoniaNeural --rate="-8%" --pitch="+2Hz" --text "$EN_TEXT" --write-media "$ROOT/audio/augurio-en.mp3"