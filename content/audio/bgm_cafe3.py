# 카페 노래 3 · 햇살 테라스 (12/22 세 번째: 세련된 도시 카페). 80bpm 스윙, F장조 재즈 화음(9·13음).
# 로즈 피아노 + 업라이트 베이스(워킹) + 부드러운 림샷 그루브 + 비브라폰 멜로디. 48마디 = 2분 24초
import sys, numpy as np
sys.path.insert(0, __import__('os').path.dirname(__file__))
from synth import Song, ep, bass, bell, kick, noise_hit, pad

S = Song(80, 48, seed=33); rng = S.rng; B, E8, BAR = S.BEAT, S.E8, S.BAR
SW = 0.11 * B
C = {'Fmaj9': ([57, 60, 64, 67], 41), 'Em7': ([55, 59, 62, 64], 40), 'Am9': ([55, 59, 60, 64], 45), 'Am/G': ([55, 57, 60, 64], 43),
     'Dm9': ([53, 57, 60, 64], 38), 'G13': ([53, 57, 59, 64], 43), 'Cmaj9': ([55, 59, 62, 64], 36), 'A7b9': ([55, 58, 61, 64], 45),
     'Bbmaj9': ([57, 60, 62, 65], 46), 'Am7': ([55, 57, 60, 64], 45), 'E7': ([56, 59, 62, 64], 40), 'G13s': ([53, 57, 60, 64], 43)}
TONES = {k: sorted(set(m % 12 for m in v[0])) for k, v in C.items()}
A1 = ['Fmaj9', 'Em7', 'Am9', 'Am/G', 'Dm9', 'G13', 'Cmaj9', 'A7b9'] * 2
B1 = ['Bbmaj9', 'Am7', 'Dm9', 'G13', 'Em7', 'A7b9', 'Dm9', 'G13', 'Bbmaj9', 'Am7', 'Dm9', 'G13', 'Em7', 'E7', 'Am9', 'G13s']
SEQ = A1 + B1 + A1
COMP = [(0, 1.5, 0.11), (3, 0.5, 0.07), (5, 1.0, 0.08)]  # (8분 자리, 길이 박, 세기)
for b, nm in enumerate(SEQ):
    t0 = b * BAR; vo, root = C[nm]
    for pos, d, v in COMP:
        tt = t0 + pos * E8 + (SW if pos % 2 else 0)
        for j, m in enumerate(vo): S.add(ep(m, B * d, v, idx0=0.9, trem=0.07), tt + j * 0.02, pan=-0.25)
    S.add(pad([x + 12 for x in vo[1:]], BAR, 0.03), t0)
    nxt = C[SEQ[(b + 1) % len(SEQ)]][1]
    walk = [root, root + 7, root + (12 if root < 42 else 3), nxt + (1 if (b % 2) else -1)]
    for k, mm in enumerate(walk): S.add(bass(mm, B * 0.85, 0.5 if k == 0 else 0.34, decay=2.4), t0 + k * B)
    S.add(kick(0.30), t0); S.add(kick(0.22), t0 + 5 * E8 + SW)
    for bt in (1, 3): S.add(noise_hit(rng, 0.06, 1200, 4500, 70, 0.07), t0 + bt * B, pan=0.1)
    for e in range(8): S.add(noise_hit(rng, 0.05, 6500, 12000, 80, 0.012 if e % 2 else 0.009), t0 + e * E8 + (SW if e % 2 else 0), pan=0.4)
RHY = [[(0, 1.5), (1.5, 0.5), (2, 2)], [(0, 3), (3.5, 0.5)], [(0.5, 1), (1.5, 1), (2.5, 1.5)], [(0, 4)]]
def phrase(bars, seed, lo=67, hi=81):
    r = np.random.default_rng(seed); out = []; prev = 72
    for k, nm in enumerate(bars):
        for bt, d in (RHY[(k + seed) % 4] if k < 3 else RHY[3]):
            strong = float(bt).is_integer() and int(bt) % 2 == 0
            cand = [m for m in range(lo, hi + 1) if m % 12 in TONES[nm]] if strong else [m for m in range(lo, hi + 1) if m % 12 in (0, 2, 4, 5, 7, 9)]
            c = min(cand, key=lambda c: abs(c - prev) + r.uniform(0, 3)); out.append((k, bt, c, d)); prev = c
    return out
for st, sd, v in [(4, 5, 0.15), (12, 5, 0.15), (16, 12, 0.14), (20, 13, 0.14), (24, 12, 0.14), (28, 14, 0.14), (36, 6, 0.15), (44, 7, 0.14)]:
    for k, bt, m, d in phrase(SEQ[st:st + 4], sd):
        tt = (st + k) * BAR + bt * B + (SW if (bt * 2) % 2 == 1 else 0)
        S.add(bell(m, d * B * 0.9, v, decay=1.2), tt, pan=0.35)
print(S.render(sys.argv[1], rev_mix=0.24, rev_len=1.4, rev_decay=3.5, lp=8500))
