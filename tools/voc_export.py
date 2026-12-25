"""단어장 만들기용 단어 내보내기: 앱 Quiz 화면의 vocData()를 site/me/voc.json으로. python3 tools/voc_export.py"""
import json, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s = open(os.path.join(R, 'src/screens/Quiz.dc.html'), encoding='utf-8').read()
i = s.index('vocData() { return ') + len('vocData() { return ')
d, _ = json.JSONDecoder().raw_decode(s[i:])
d = {k: [g[:6] for g in v if len(g) < 9 or not g[8]] for k, v in d.items()}  # [8]=1: 겹치는 모음(읽을 수 있는 말)은 단어장에서 뺌
json.dump(d, open(os.path.join(R, 'site/me/voc.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print({k: sum(len(g[5]) for g in v) for k, v in d.items()})
