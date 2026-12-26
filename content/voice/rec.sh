#!/bin/bash
# 녹음 한 번에 (Cloud Shell): curl -s https://raw.githubusercontent.com/wncks8234-stack/Hangulandia/dev/content/voice/rec.sh | bash -s <폴더> <목록.tsv> [목록2.tsv ...]
# 목록: 이름<TAB>읽을 말[<TAB>빠르기]. 세 글자까지는 한 번에 세 번 읽은 것(x이름.mp3)도 받음: 짧은 소리는 빈 파일로 올 때가 있어 가운데 것을 잘라 씀
PJ=project-0b44b47a-3d32-424f-b6d; B=https://raw.githubusercontent.com/wncks8234-stack/Hangulandia/dev/content/voice
D=$1; shift; gcloud config set project $PJ >/dev/null 2>&1; mkdir -p ~/hl-voice && cd ~/hl-voice
curl -s -o rec.py "$B/rec.py?$(date +%s)"; for f in "$@"; do curl -s -o "in_$f" "$B/$f?$(date +%s)"; done
python3 rec.py $D $(for f in "$@"; do echo in_$f; done) 2>&1 | tail -5
echo "FILES: $(ls $D | wc -l)"; rm -f $D.zip; zip -qr0 $D.zip $D && ls -la $D.zip; echo DONE
