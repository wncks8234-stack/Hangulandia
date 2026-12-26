"""학생 공간 단어장이 쓰는 site/me/voc.json을 앱 단어(src/data/quiz/words.json)로 다시 만든다: python3 tools/voc_export.py"""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
with open(os.path.join(ROOT, 'src/data/quiz/words.json'), encoding='utf-8') as f:
    words = json.load(f)
# 묶음의 아홉째 칸이 1이면 다른 묶음과 겹치는 모음(읽을 수 있는 말) → 단어장에서는 뺌
out = {level: [g[:6] for g in groups if len(g) < 9 or not g[8]] for level, groups in words.items()}
with open(os.path.join(ROOT, 'site/me/voc.json'), 'w', encoding='utf-8') as f:
    json.dump(out, f, ensure_ascii=False, separators=(',', ':'))
print({level: sum(len(g[5]) for g in groups) for level, groups in out.items()})
