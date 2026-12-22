# 카페 노래 4 · 한국 찻집 (12/22 세 번째: 밝은 한국 느낌). 세마치장단처럼 3박(길게-짧게-길게) 흥, G장조.
# 밝은 피아노 + 대금 느낌 피리 선율(아래에서 밀어 올려 들어가는 시김새) + 장구(덩·덕·쿵) + 가야금은 꾸밈으로만. 104마디(3/4) ≈ 2분 22초
import sys, numpy as np
sys.path.insert(0, __import__('os').path.dirname(__file__))
from synth import Song, ks, flute2, piano, pad, bass, kick, noise_hit, bell

S = Song(132, 104, seed=44); rng = S.rng; B = S.BEAT
BAR = 3 * B; S.BAR = BAR; S.T = 104 * BAR; S.N = int(S.T * 32000)
S.L = np.zeros(S.N + 32000 * 4); S.R = np.zeros(S.N + 32000 * 4)
C = {'G': ([55, 59, 62], 43), 'Em': ([55, 59, 64], 40), 'C': ([55, 60, 64], 48), 'D': ([54, 57, 62], 50), 'Bm': ([54, 59, 62], 47),
     'Am': ([57, 60, 64], 45), 'D7': ([54, 57, 60], 50)}
TONES = {k: sorted(set(m % 12 for m in v[0])) for k, v in C.items()}
P1 = ['G', 'G', 'Em', 'Em', 'C', 'C', 'D', 'D', 'G', 'G', 'Bm', 'Bm', 'C', 'D', 'G', 'G']
P2 = ['C', 'C', 'G', 'G', 'Am', 'Am', 'D', 'D', 'C', 'C', 'G', 'Em', 'Am', 'D7', 'G', 'G']
SEQ = P1 + P1 + P2 + P1 + P2 + P1 + ['C', 'D', 'G', 'G', 'Am', 'D7', 'G', 'D']
gc = {}
def gaya(m, d, v, bend):
    k = (m, d, v, bend)
    if k not in gc: gc[k] = ks(m, d, v, damp=0.9975, bright=0.4, rng=rng, bend=bend)
    return gc[k]
for b, nm in enumerate(SEQ):
    t0 = b * BAR; vo, root = C[nm]
    # 피아노: 1박 베이스, 2·3박 화음 (왈츠가 아니라 길게-짧게 흥이 나게 2박은 반 박 늦게)
    S.add(piano(root, B * 1.4, 0.17), t0, pan=-0.1)
    S.add(piano(vo[1] + 12, B * 0.4, 0.07), t0 + 1.5 * B, pan=-0.2); S.add(piano(vo[2] + 12, B * 0.4, 0.06), t0 + 1.5 * B + 0.01, pan=-0.2)
    for j, m in enumerate(vo): S.add(piano(m + 12, B * 0.9, 0.07), t0 + 2 * B + j * 0.012, pan=-0.2)
    if b % 2 == 0: S.add(pad([x + 12 for x in vo], BAR * 2, 0.035), t0)
    S.add(bass(root - 12 + 12 if root > 47 else root, B * 1.3, 0.3, decay=1.6), t0)
    # 장구 세마치: 덩(1) · 덕(2박 뒤) · 쿵(3) · 기덕(끝)
    S.add(kick(0.2), t0); S.add(noise_hit(rng, 0.06, 1800, 6500, 50, 0.05), t0, pan=0.25)
    S.add(noise_hit(rng, 0.05, 2200, 7000, 60, 0.035), t0 + 1.5 * B, pan=0.25)
    S.add(kick(0.13), t0 + 2 * B)
    S.add(noise_hit(rng, 0.04, 2500, 7500, 70, 0.022), t0 + 2.5 * B, pan=0.25); S.add(noise_hit(rng, 0.04, 2500, 7500, 70, 0.02), t0 + 2.75 * B, pan=0.25)
# 피리 선율: 2마디(6박) 단위, 길게-짧게-길게. 강박은 화음 음, 들어갈 때 아래에서 밀어 올림
RH = [[(0, 1.5), (1.5, 0.5), (2, 1)], [(0, 3)]]
def mel(start, n, seed, lo=67, hi=83, v=0.12):
    r = np.random.default_rng(seed); prev = 74
    for k in range(n):
        nm = SEQ[start + k]
        for bt, d in RH[k % 2] if k % 4 != 3 else [(0, 2), (2, 1)]:
            pool = TONES[nm] if bt == 0 else [0, 2, 4, 7, 9, 11]
            cand = [m for m in range(lo, hi + 1) if m % 12 in pool]
            c = min(cand, key=lambda c: abs(c - prev) + r.uniform(0, 4) - (2 if c > prev and k % 4 == 0 else 0)); prev = c
            dd = d * B * 0.96
            path = [(0, c - 1), (0.09, c), (dd, c)] if d >= 1.5 else [(0, c), (dd, c)]
            S.add(flute2(path, v, rng=rng, breath=0.025, vib=0.009 if d >= 1.5 else 0.003, vib_rate=5.2), (start + k) * BAR + bt * B, pan=0.25)
for st, sd in [(4, 2), (8, 3), (12, 2), (20, 4), (24, 5), (28, 4), (32, 7), (40, 8), (44, 7), (52, 2), (56, 3), (60, 2), (64, 7), (72, 8), (76, 7), (84, 4), (88, 5), (92, 4), (96, 9)]:
    mel(st, 4, sd)
# 가야금: 프레이즈 끝에 두 음 꾸밈, 긴 음은 살짝 농현
for b in range(7, 104, 8):
    nm = SEQ[b]; t = TONES[nm]
    ms = [m for m in range(62, 76) if m % 12 in t][:2]
    S.add(gaya(ms[0], B * 0.6, 0.12, None), b * BAR + 1.5 * B, pan=-0.35)
    S.add(gaya(ms[-1], B * 1.4, 0.14, (0.5, 5.0, 0.2)), b * BAR + 2 * B, pan=-0.35)
# 밝은 반짝이: 큰 단락 시작마다
for b in (16, 32, 48, 64, 80, 96): S.add(bell(86, B * 2, 0.05), b * BAR, pan=0.5)
print(S.render(sys.argv[1], rev_mix=0.22, rev_len=1.4, rev_decay=3.6, lp=9500))
