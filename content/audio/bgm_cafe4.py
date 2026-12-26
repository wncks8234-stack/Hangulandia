# 카페 노래 4 · 한국 찻집 (12/22 율미 고름: 시안 C, 피아노·대금 더 부드럽게). 드라마 OST처럼 밝은 피아노 펼침화음 → 대금 느낌 피리가 들어옴.
# 76bpm C장조, 46마디 ≈ 2분 25초: 피아노만 4마디 → A(16) → B(16) → A'(8) → 피아노만 2마디(처음으로 이어짐)
import sys, numpy as np
sys.path.insert(0, __import__('os').path.dirname(__file__))
from synth import Song, flute2, piano, piano_soft, flute_soft, pad, bell

S = Song(76, 46, seed=53); B, E8, BAR = S.BEAT, S.E8, S.BAR; rng = S.rng
C = {'C': ([48, 55, 60, 64], 36), 'G/B': ([47, 55, 62, 67], 35), 'Am': ([45, 52, 60, 64], 45), 'F': ([41, 53, 57, 60], 41),
     'G': ([43, 55, 59, 62], 43), 'Em': ([40, 52, 55, 59], 40), 'Dm': ([38, 50, 53, 57], 38), 'E7': ([40, 52, 56, 62], 40)}
A = ['C', 'G/B', 'Am', 'Em', 'F', 'C', 'Dm', 'G'] * 2
Bs = ['F', 'G', 'Em', 'Am', 'Dm', 'G', 'C', 'C', 'F', 'G', 'Em', 'Am', 'Dm', 'E7', 'F', 'G']
SEQ = ['C', 'G/B', 'Am', 'G'] + A + Bs + A[:8] + ['F', 'G']
for b, nm in enumerate(SEQ):
    t0 = b * BAR; vo, root = C[nm]
    arp = [vo[0], vo[1], vo[2], vo[3], vo[2] + 12, vo[3], vo[2], vo[1]]
    soft = 0.85 if (b < 4 or b >= 44) else 1.0
    for e, m in enumerate(arp):  # 사람이 치듯 박자·세기를 아주 조금씩 다르게, 위쪽 음은 더 여리게
        v = (0.15 if e == 0 else (0.08 if e in (4, 5) else 0.1)) * soft * rng.uniform(0.88, 1.08)
        S.add(piano_soft(m + 12, E8 * 2.2, v, rng=rng), t0 + e * E8 + rng.uniform(-0.008, 0.012), pan=-0.15)
    if 20 <= b < 36 and b % 2 == 1:  # B에서는 높은 음으로 살짝 대답
        S.add(piano_soft(vo[3] + 24, B * 1.5, 0.04, rng=rng), t0 + 2 * B, pan=-0.3)
    S.add(pad([x + 12 for x in vo[1:]], BAR, 0.05 if 4 <= b < 44 else 0.035), t0)
def tones(vo): return sorted(set(m % 12 for m in vo))
RH = [[(0, 2), (2, 1), (3, 1)], [(0, 3), (3, 1)], [(0, 1), (1, 1), (2, 2)], [(0, 4)]]
def mel(start, n, seed, lo=72, hi=86, v=0.12):
    r = np.random.default_rng(seed); prev = (lo + hi) // 2
    for k in range(n):
        nm = SEQ[start + k]; vo = C[nm][0]
        for bt, d in RH[k % 4]:
            pool = tones(vo) if bt in (0, 2) else [0, 2, 4, 5, 7, 9, 11]
            cand = [m for m in range(lo, hi + 1) if m % 12 in pool]
            c = min(cand, key=lambda c: abs(c - prev) + r.uniform(0, 4)); prev = c
            dd = d * B * 0.95
            S.add(flute_soft([(0, c - 0.35), (0.16, c), (dd, c)], v, rng=rng), (start + k) * BAR + bt * B, pan=0.25)
mel(4, 12, 9)            # A 앞 12마디: 시안과 같은 노래
mel(16, 4, 10)           # A 끝 4마디
mel(20, 16, 13, 74, 88)  # B: 조금 높게
mel(36, 8, 9, v=0.11)    # A': 처음 노래로 돌아옴
for b in (20, 28): S.add(bell(88, B * 2, 0.04), b * BAR, pan=0.5)
print(S.render(sys.argv[1], rev_mix=0.26, rev_len=1.6, rev_decay=3.0, lp=9500))
