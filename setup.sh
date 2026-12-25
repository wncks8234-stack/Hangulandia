#!/bin/bash
# 새 대화에서 한 번 실행: 그림(webp→png)과 음악(mp3→wav)을 풀어요
set -e; cd /home/claude/promo; mkdir -p art
python3 -c "import cv2,numpy,PIL" 2>/dev/null || pip install -q --break-system-packages opencv-python-headless numpy pillow
command -v ffmpeg >/dev/null || (apt-get update -qq; apt-get install -y -qq ffmpeg)
python3 - <<'P'
import glob,os
from PIL import Image
for p in glob.glob('artw/*.webp'):
    o='art/'+os.path.basename(p)[:-5]+'.png'
    if not os.path.exists(o):Image.open(p).save(o,compress_level=1)
print('그림',len(glob.glob('art/*.png')),'장')
P
for f in music/*.mp3; do o=$(basename $f .mp3).wav; [ -f $o ] || ffmpeg -y -v error -i $f -ar 48000 $o; done; echo "음악 $(ls *.wav | wc -l)곡"
