#!/usr/bin/env python3
"""새로 받은 녹음 다듬기 (앱에 넣기 전).  python3 content/voice/proc_new.py <받은 폴더> <나갈 폴더>
이름.mp3가 비었거나 이상하게 짧거나 길면 세 번 읽은 x이름.mp3의 가운데 것을 잘라 씀. 앞 0.1초·뒤 0.2초만 남기고, 높이(209 Hz에서 2.5반음 넘게 벗어나면 옮김)와 크기(-18.2 dB)를 맞춤.
쓸 만한 소리가 없으면 만들지 않고 '못 씀'으로 알려 줌. 필요: pip install praat-parselmouth numpy, ffmpeg(rubberband)"""
import os, sys, json, subprocess as sp
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from multiprocessing import Pool
from audit_measure import rd as rd0, f0tr, edges, SR
rd = lambda f: rd0(f)[0]
I, O = sys.argv[1:3]; os.makedirs(O, exist_ok=True)
def lev(x):
    e = (x[:len(x) // 480 * 480].reshape(-1, 480) ** 2).mean(1); return 10 * np.log10(e[e > e.max() * 1e-3].mean() + 1e-12)
def body(x):
    if len(x) < 2400 or np.abs(x).max() < .06: return None
    g = edges(x); a, b = g['lead'], g['end']; y = x[int(max(0, a - .1) * SR):int((b + .2) * SR)]
    v = f0tr(y); return (y, b - a, float(np.median(v[v > 0])) if (v > 0).sum() >= 4 else 0)
def mid(x):  # 세 번 읽은 것의 가운데
    n = 240; e = np.convolve((x[:len(x) // n * n].reshape(-1, n) ** 2).mean(1), np.ones(3) / 3, 'same'); on = np.where(e > e.max() * 10 ** -2.8)[0]
    if not len(on): return None
    g = [z for z in np.split(on, np.where(np.diff(on) > 18)[0] + 1) if len(z) > 6]
    if len(g) != 3: return None
    p, q = (g[0][-1] + g[1][0]) // 2, (g[1][-1] + g[2][0]) // 2; return x[p * n:q * n]
def one(n):
    x = body(rd(f'{I}/{n}.mp3')); how = '그대로'; t = f'{I}/x{n}.mp3'
    if os.path.exists(t):
        z = mid(rd(t)); z = body(z) if z is not None else None
        if z and (not x or not x[2] or x[1] < .6 * z[1] or x[1] > 1.8 * z[1]): x, how = z, '세 번 읽은 것'
    if not x or not x[2] or x[1] < .1: return n, '못 씀', 0
    y, d, h = x; s = 12 * np.log2(h / 209); sh = (2 if s > 0 else -2) - s if abs(s) > 2.5 else 0
    y = y.copy(); k = 240; y[:k] *= np.linspace(0, 1, k); y[-k * 4:] *= np.linspace(1, 0, k * 4)
    fl = ([f'rubberband=pitch={2 ** (sh / 12):.5f}:formant=preserved'] if sh else []) + [f'volume={-18.2 - lev(y):.2f}dB', 'alimiter=limit=0.84:level=disabled']
    sp.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', ','.join(fl), '-ar', '24000', '-ac', '1', '-b:a', '32k', '-write_xing', '0', f'{O}/{n}.mp3'], input=y.astype('<f4').tobytes(), check=True)
    return n, how, round(sh, 1)
if __name__ == '__main__':
    L = sorted(f[:-4] for f in os.listdir(I) if f.endswith('.mp3') and f[0] != 'x')
    with Pool(2) as p: R = p.map(one, L, chunksize=10)
    print('모두', len(R), '· 세 번 읽은 것으로', sum(r[1] == '세 번 읽은 것' for r in R), '· 높이 옮김', sum(r[2] != 0 for r in R)); print('못 씀', [r[0] for r in R if r[1] == '못 씀'])
