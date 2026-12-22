# 카페 노래 3 · 햇살 테라스 (12/22 다시: 더 따뜻하고 꽉 차게). 94bpm D장조.
# 나일론 기타 손가락 뜯기 + 부드러운 일렉 피아노 + 걷는 베이스 + 브러시 셔플 + 비브라폰 멜로디(B에서 피리 겹침). 56마디 ≈ 2분 23초
import sys, numpy as np
sys.path.insert(0, __import__('os').path.dirname(__file__))
from synth import Song, ks, ep, bass, bell, flute2, pad, kick, noise_hit

S = Song(94, 56, seed=23); rng = S.rng; B, E8, BAR = S.BEAT, S.E8, S.BAR
SW = 0.05 * B
C = {'D': ([50, 57, 61, 66], 38), 'Bm': ([50, 54, 57, 62], 47), 'Em': ([52, 55, 59, 62], 40), 'A7': ([49, 55, 57, 64], 45),
     'F#m': ([49, 54, 57, 64], 42), 'G': ([50, 54, 59, 62], 43), 'Asus': ([50, 55, 57, 64], 45), 'A': ([49, 52, 57, 64], 45),
     'D7': ([48, 54, 57, 62], 38), 'Gm6': ([50, 55, 58, 64], 43), 'B7': ([51, 54, 57, 63], 47)}
TONES = {k: sorted(set(m % 12 for m in v[0])) for k, v in C.items()}
A1 = ['D', 'Bm', 'Em', 'A7', 'D', 'F#m', 'G', 'Asus'] * 2
B1 = ['G', 'A', 'F#m', 'Bm', 'Em', 'A7', 'D', 'D7', 'G', 'Gm6', 'F#m', 'B7', 'Em', 'A7', 'D', 'A7']
T1 = ['Em', 'A7', 'F#m', 'B7', 'Em', 'A7', 'D', 'Asus']
SEQ = A1 + B1 + A1 + T1
gc = {}
def gtr(m, dur, v):
    k = (m, round(dur, 2), round(v, 3))
    if k not in gc: gc[k] = ks(m, dur, v, damp=0.9955, bright=0.35, rng=rng)
    return gc[k]
PICK = [0, 3, 2, 3, 1, 3, 2, 3]  # 손가락 뜯기 순서 (0=베이스 음)
for b, nm in enumerate(SEQ):
    t0 = b * BAR; vo, root = C[nm]
    for e, idx in enumerate(PICK):
        m = (root + 12 if root < 45 else root) if idx == 0 else vo[idx] + 12
        S.add(gtr(m, E8 * 2.2, 0.22 if idx == 0 else 0.15), t0 + e * E8 + (SW if e % 2 else 0), pan=-0.3)
    for j, m in enumerate(vo):
        S.add(ep(m + 12, B * 1.8, 0.07, idx0=0.8, trem=0.05), t0 + j * 0.015, pan=0.2)
        S.add(ep(m + 12, B * 1.2, 0.05, idx0=0.8, trem=0.05), t0 + 2 * B + SW + j * 0.015, pan=0.2)
    S.add(pad([x + 12 for x in vo], BAR, 0.035), t0)
    walk = [root, root + 4 if nm in ('D', 'G', 'A', 'A7', 'D7', 'B7', 'Asus') else root + 3, root + 7, root + 9 if b % 2 else root + 5]
    for k, mm in enumerate(walk): S.add(bass(mm, B * 0.9, 0.5 if k == 0 else 0.36, decay=2.0), t0 + k * B)
    S.add(kick(0.25), t0); S.add(kick(0.18), t0 + 2 * B + SW)
    for bt in (1, 3): S.add(noise_hit(rng, 0.2, 900, 5000, 14, 0.06), t0 + bt * B, pan=0.15)
    for e in range(8): S.add(noise_hit(rng, 0.09, 3000, 9000, 35, 0.018 if e % 2 else 0.012), t0 + e * E8 + (SW if e % 2 else 0), pan=0.35)
# 멜로디: 4마디 노래를 화음 음 위주로 만들고 반복·변형 (긴 음 위주)
RHY = [[(0, 2), (2, 1), (3, 1)], [(0, 3), (3, 1)], [(0, 1), (1, 1), (2, 2)], [(0, 4)]]
def phrase(bars, seed, lo=69, hi=83):
    r = np.random.default_rng(seed); out = []; prev = 76
    for k, nm in enumerate(bars):
        for bt, d in (RHY[(k + seed) % 4] if k < 3 else RHY[3]):
            cand = [m for m in range(lo, hi + 1) if m % 12 in TONES[nm]] if bt in (0, 2) else [m for m in range(lo, hi + 1) if m % 12 in (2, 4, 6, 9, 11)]
            c = min(cand, key=lambda c: abs(c - prev) + r.uniform(0, 3.5)); out.append((k, bt, c, d)); prev = c
    return out
def play(off, notes, v=0.17, fl=False):
    for k, bt, m, d in notes:
        t = (off + k) * BAR + bt * B
        S.add(bell(m, d * B * 0.95, v, decay=1.0), t, pan=0.35)
        if fl: S.add(flute2([(0, m), (d * B * 0.95, m)], 0.05, rng=rng, breath=0.03, vib=0.006), t, pan=0.45)
for sec in (0, 32):
    for q in (1, 2, 3):
        st = sec + q * 4; play(st, phrase(SEQ[st:st + 4], 4 if q != 2 else 8))
for q in range(4):
    st = 16 + q * 4; play(st, phrase(SEQ[st:st + 4], 11 + q, 71, 86), 0.16, fl=True)
for q in range(2):
    st = 48 + q * 4; play(st, phrase(SEQ[st:st + 4], 21 + q), 0.15)
print(S.render(sys.argv[1], rev_mix=0.22, rev_len=1.3, rev_decay=3.8, lp=9000))
