# 카페 노래 3 · 햇살 가득 테라스 (우쿨렐레 + 마림바, 밝고 가볍게). 108bpm C장조, 64마디 ≈ 2분 22초, 끊김 없이 반복
import sys, numpy as np
sys.path.insert(0, __import__('os').path.dirname(__file__))
from synth import Song, ks, bass, marimba, kick, noise_hit, bell

S = Song(108, 64, seed=21); rng = S.rng; B, E8, BAR = S.BEAT, S.E8, S.BAR
U = {'C': ([67, 60, 64, 72], 36), 'Am': ([69, 60, 64, 69], 45), 'F': ([69, 60, 65, 69], 41), 'G': ([67, 62, 67, 71], 43),
     'Em': ([67, 64, 67, 71], 40), 'Dm': ([69, 62, 65, 69], 38), 'G7': ([67, 62, 65, 71], 43), 'E7': ([68, 62, 64, 71], 40)}
PA = ['C', 'Am', 'F', 'G'] * 3 + ['C', 'Am', 'Dm', 'G7']
PB = ['F', 'G', 'Em', 'Am', 'Dm', 'G', 'C', 'C', 'F', 'G', 'Em', 'Am', 'Dm', 'E7', 'Am', 'G7']
CH = PA + PB + PA + PB
TONES = {'C': [60, 64, 67], 'Am': [57, 60, 64], 'F': [53, 57, 60], 'G': [55, 59, 62], 'Em': [52, 55, 59],
         'Dm': [50, 53, 57], 'G7': [55, 59, 62, 65], 'E7': [52, 56, 59, 62]}
PENT = [60, 62, 64, 67, 69]
STRUM = [(0, 1, 0.5), (2, 1, 0.35), (3, -1, 0.28), (5, -1, 0.3), (6, 1, 0.38), (7, -1, 0.26)]
cache = {}
def uke(m, v):
    k = (m, round(v, 2))
    if k not in cache: cache[k] = ks(m, E8 * 1.8, v, damp=0.994, bright=0.6, rng=rng)
    return cache[k]
for b, nm in enumerate(CH):
    t0 = b * BAR; vo, root = U[nm]
    for pos, dr, v in STRUM:
        order = vo if dr > 0 else vo[::-1]
        sw = 0.03 * B if pos % 2 else 0
        for j, m in enumerate(order): S.add(uke(m, v * 0.2), t0 + pos * E8 + sw + j * 0.011, pan=-0.35 + 0.1 * j)
    for pos, mm, v in [(0, root, 0.55), (4, root + 7, 0.45), (7, root + 5 if nm in ('G', 'G7', 'E7') else root + 2, 0.25)]:
        S.add(bass(mm, E8 * 1.3, v, decay=3), t0 + pos * E8)
    S.add(kick(0.28), t0); S.add(kick(0.2), t0 + 4 * E8)
    for bt in (1, 3): S.add(noise_hit(rng, 0.12, 1200, 6000, 30, 0.035), t0 + bt * B + rng.uniform(-0.004, 0.004), pan=0.2)
    for e in range(8): S.add(noise_hit(rng, 0.05, 5000, 11000, 70, 0.016 if e % 2 else 0.011), t0 + e * E8 + (0.03 * B if e % 2 else 0), pan=0.45)
# 마림바 멜로디: 4마디 짜리 노래를 만들고 반복하며 조금씩 바꿈 (AABA)
RHY = [[0, 2, 3, 4, 6], [0, 1, 2, 4, 5, 6], [0, 2, 4, 6], [0, 3, 4, 7]]
def phrase(bars, seed):
    r = np.random.default_rng(seed); out = []; prev = 76
    for k, nm in enumerate(bars):
        rh = RHY[(seed + k) % len(RHY)] if k < 3 else [0, 4]
        for pos in rh:
            if pos % 2 == 0:
                cand = [m + 12 * o for m in TONES[nm] for o in (1, 2)]
            else:
                cand = [m + 12 * o for m in PENT for o in (1, 2)]
            cand = [c for c in cand if 70 <= c <= 86]
            c = min(cand, key=lambda c: abs(c - prev) + r.uniform(0, 4))
            out.append((k, pos, c)); prev = c
    return out
def play(off, notes, v=0.22):
    for k, pos, m in notes: S.add(marimba(m, v), (off + k) * BAR + pos * E8 + (0.03 * B if pos % 2 else 0), pan=0.3)
for sec in (0, 32):
    for q in range(4):
        start = sec + q * 4
        if q == 0: continue  # 섹션 처음 4마디는 반주만
        pa = phrase(CH[start:start + 4], 3 if q != 2 else 9)
        play(start, pa)
    for q in range(4):
        start = sec + 16 + q * 4
        pb = phrase(CH[start:start + 4], 5 + q)
        play(start, pb, 0.2)
        if q in (1, 3):
            for k in range(4): S.add(bell(TONES[CH[start + k]][0] + 24, B * 1.5, 0.05), (start + k) * BAR + 3 * B, pan=0.6)
print(S.render(sys.argv[1], rev_mix=0.18, lp=10000))
