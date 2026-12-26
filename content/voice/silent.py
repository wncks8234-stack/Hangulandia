"""빈 녹음(말소리 없이 숨소리만 저장된 파일) 찾기. 새로 녹음한 뒤 꼭 돌릴 것: python3 content/voice/silent.py
앱이 쓰는 파일만 봄. 하나라도 있으면 이름과 글을 보여 주고 1로 끝남"""
import json, os, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor as P
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); M = R + '/assets/media/'
T = lambda n: {v: k for k, v in json.load(open(R + '/src/data/quiz/' + n + '.json', encoding='utf-8')).items()}
S, W = T('voice-sentences'), T('voice-words')
F = [f'ss-{n}' for n in S] + [f'{k}-{n}' for n in W for k in ('vs', 'vn')]
def mx(f):
    if not os.path.exists(M + f + '.mp3'): return -99
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', M + f + '.mp3', '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr
    m = re.search(r'max_volume: (-?[\d.]+)', r); return float(m[1]) if m else -99
with P(4) as p: bad = sorted(f for f, v in zip(F, p.map(mx, F)) if v < -24)
print('본 파일', len(F), '· 빈 녹음', len(bad), [(f, (S if f[0] == 's' else W)[f[3:]]) for f in bad]); sys.exit(1 if bad else 0)
