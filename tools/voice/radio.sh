#!/bin/bash
# 무전 녹음 (Cloud Shell): curl -s https://raw.githubusercontent.com/wncks8234-stack/Hangulandia/dev/tools/voice/radio.sh | bash
pkill -f gs.py 2>/dev/null
PJ=project-0b44b47a-3d32-424f-b6d
gcloud config set project $PJ >/dev/null 2>&1
mkdir -p ~/hl-voice && cd ~/hl-voice
curl -sO https://raw.githubusercontent.com/wncks8234-stack/Hangulandia/dev/tools/voice/gs.py; curl -sO https://raw.githubusercontent.com/wncks8234-stack/Hangulandia/dev/tools/voice/radio-list.tsv
echo "TEST:"; curl -s -X POST -H "Authorization: Bearer $(gcloud auth print-access-token)" -H "x-goog-user-project: $PJ" -H "Content-Type: application/json" -d '{"input":{"text":"test"},"voice":{"languageCode":"ko-KR","name":"ko-KR-Chirp3-HD-Sulafat"},"audioConfig":{"audioEncoding":"MP3"}}' https://texttospeech.googleapis.com/v1/text:synthesize | head -c 200; echo
python3 gs.py ko-KR-Chirp3-HD-Sulafat radio 0.8 radio-list.tsv 2>&1 | tail -3
find radio -size 0 -delete; echo "FILES: $(ls radio | wc -l)"
rm -f radio-voice.zip; zip -qr radio-voice.zip radio && ls -la radio-voice.zip
echo DONE
