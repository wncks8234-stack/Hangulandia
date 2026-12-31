#!/usr/bin/env python3
"""words_a.py로 받은 wav를 앱에 넣기.  python3 content/voice/put_words.py <wa 폴더>(단어)  또는  <sa 폴더> ss(문장 · 글자)
그 갈래의 옛 녹음은 모두 지우고 새것만 남김. 높이와 억양은 건드리지 않음(12/31 사장님이 고른 1번 견본 그대로), 앞뒤 빈 곳과 크기만 맞춤.
하나라도 비었거나 없으면 아무것도 지우지 않고 멈춤"""
import json, os, re, subprocess as sp, sys, tempfile, shutil, wave
import numpy as np
from multiprocessing import Pool
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); M = R + '/assets/media/'; I = sys.argv[1]; SR = 24000
W = json.load(open(R + '/src/data/quiz/voice-words.json', encoding='utf-8')); SS = 'ss' in sys.argv[2:]
NEED = sorted({'ss-' + n for n in json.load(open(R + '/src/data/quiz/voice-sentences.json', encoding='utf-8')).values()}) if SS else [p + n for n in W.values() for p in ('vs-', 'vn-')]
O = tempfile.mkdtemp()
def one(n):
    f = f'{I}/{n}.wav'
    if not os.path.exists(f): return n, '없음'
    w = wave.open(f); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(float) / 32768
    if len(x) < 4000 or np.abs(x).max() < .03: return n, '빈 소리'
    e = np.convolve(np.abs(x), np.ones(240) / 240, 'same'); k = np.where(e > .012 * e.max())[0]; x = x[max(0, k[0] - 1200):k[-1] + 3600].copy()  # 앞 0.05초 · 뒤 0.15초
    if len(k) / SR < .12: return n, '너무 짧음'
    x[:240] *= np.linspace(0, 1, 240); x[-960:] *= np.linspace(1, 0, 960)
    q = x[:len(x) // 480 * 480].reshape(-1, 480); r = np.sqrt((q ** 2).mean(1)); g = .123 / np.sqrt((r[r > .3 * r.max()] ** 2).mean())  # 말소리 -18.2 dB(문장 녹음과 같은 크기)
    sp.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'alimiter=limit=0.84:level=disabled', '-ar', '24000', '-ac', '1', '-b:a', '32k' if SS else '40k', '-write_xing', '0', f'{O}/{n}.mp3'], input=(x * g).astype('<f4').tobytes(), check=True)
    return n, ''
if __name__ == '__main__':
    with Pool(2) as p: B = [r for r in p.map(one, NEED, chunksize=20) if r[1]]
    if B: sys.exit(f'멈춤: 못 쓰는 녹음 {len(B)}개 {B[:20]}')
    old = [f for f in os.listdir(M) if re.fullmatch((r'ss-' if SS else r'v[sn]-') + r'\d{4}b?\.mp3', f)]
    for f in old: os.remove(M + f)
    for n in NEED: shutil.move(f'{O}/{n}.mp3', M + n + '.mp3')
    print('지운 옛 녹음', len(old), '· 넣은 새 녹음', len(NEED))
