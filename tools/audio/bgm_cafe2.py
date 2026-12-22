# 카페 노래 2 · 비 오는 오후 (느린 로파이 재즈, 빗소리). 74bpm Eb장조, 44마디 ≈ 2분 23초, 끊김 없이 반복
import sys, numpy as np, scipy.signal as sg
sys.path.insert(0, __import__('os').path.dirname(__file__))
from synth import Song, SR, ep, bass, bell, kick, noise_hit

S = Song(74, 44, seed=11); rng = S.rng; B, E8, BAR = S.BEAT, S.E8, S.BAR
Eb = ([51, 55, 58, 62], 39); Cm = ([51, 55, 58, 60], 36); Fm = ([51, 56, 60, 63], 41); Bb7 = ([50, 53, 56, 60], 46)
Gm = ([50, 53, 58, 62], 43); Ab = ([51, 55, 60, 63], 44); Bbs = ([51, 53, 56, 60], 46); G7 = ([50, 53, 55, 59], 43)
A = [Eb, Cm, Fm, Bb7, Eb, Gm, Ab, Bbs] * 2
Bs = [Ab, Gm, Fm, Bb7, Ab, G7, Cm, Bb7] * 2
A2 = [Eb, Cm, Fm, Bb7, Eb, Gm, Ab, Bbs]
T = [Fm, Bb7, Eb, Bbs]
CH = A + Bs + A2 + T
SW = 0.06 * B  # 스윙
for b, (vo, root) in enumerate(CH):
    t0 = b * BAR
    for j, m in enumerate(vo):
        S.add(ep(m, B * 1.6, 0.13, idx0=1.0, trem=0.09), t0 + j * 0.018, pan=-0.3)
        S.add(ep(m, B * 0.6, 0.08, idx0=1.0, trem=0.09), t0 + 5 * E8 + SW + j * 0.015, pan=-0.3)
    for pos, mm, v in [(0, root, 0.55), (3, root + 7, 0.3), (4, root + 7, 0.45), (7, root + 12 if root < 44 else root, 0.3)]:
        S.add(bass(mm, E8 * 1.5, v, decay=1.8), t0 + pos * E8 + (SW if pos % 2 else 0))
    S.add(kick(0.42), t0); S.add(kick(0.3), t0 + 5 * E8 + SW)
    for bt in (1, 3): S.add(noise_hit(rng, 0.25, 900, 5000, 16, 0.10), t0 + bt * B, pan=0.1)
    for e in range(8):
        S.add(noise_hit(rng, 0.06, 6000, 12000, 60, 0.022 if e % 2 == 0 else 0.014), t0 + e * E8 + (SW if e % 2 else 0), pan=0.35)
MA = {8: [(0, 79, 2), (2, 77, 1), (3, 75, 1)], 9: [(0, 72, 3)], 10: [(0, 75, 2), (2, 77, 1), (3, 79, 1)], 11: [(0, 77, 4)],
      12: [(0, 79, 1), (1, 82, 1), (2, 79, 2)], 13: [(0, 77, 2), (2, 74, 2)], 14: [(0, 72, 3), (3, 75, 1)], 15: [(0, 77, 4)]}
MB = {0: [(0, 72, 2), (2, 75, 2)], 1: [(0, 74, 3), (3, 70, 1)], 2: [(0, 72, 2), (2, 68, 2)], 3: [(0, 70, 4)],
      4: [(0, 75, 1), (1, 77, 1), (2, 79, 2)], 5: [(0, 77, 2), (2, 74, 1), (3, 71, 1)], 6: [(0, 72, 4)], 7: [(2, 74, 1), (3, 77, 1)],
      8: [(0, 79, 2), (2, 77, 2)], 9: [(0, 74, 2), (2, 79, 2)], 10: [(0, 77, 2), (2, 75, 2)], 11: [(0, 74, 4)],
      12: [(0, 72, 2), (2, 75, 2)], 13: [(0, 74, 2), (2, 71, 2)], 14: [(0, 72, 3)], 15: [(0, 70, 2), (2, 74, 2)]}
MA2 = {k - 8: v for k, v in MA.items()}
MT = {0: [(0, 72, 2), (2, 75, 2)], 1: [(0, 74, 4)], 2: [(0, 75, 3)]}
for off, M in [(0, MA), (16, MB), (32, MA2), (40, MT)]:
    for b, notes in M.items():
        for bt, m, d in notes: S.add(bell(m, d * B * 0.95, 0.17, decay=1.1), (off + b) * BAR + bt * B, pan=0.35)
# 빗소리: 부드러운 잡음 + 가끔 떨어지는 물방울, 레코드 잡음
n = S.N; rain = rng.normal(0, 1, n); bb, aa = sg.butter(2, [400 / (SR / 2), 3000 / (SR / 2)], 'band'); rain = sg.lfilter(bb, aa, rain)
rain *= 1 + 0.25 * np.sin(2 * np.pi * np.arange(n) / SR / 9.0)
S.bed(rain, pan=-0.1, g=0.007); S.bed(np.roll(rain, SR * 3), pan=0.4, g=0.005)
for t in rng.uniform(0, S.T, 260):
    S.add(noise_hit(rng, 0.03, 2500, 7000, 120, rng.uniform(0.006, 0.016)), t, pan=rng.uniform(-0.8, 0.8))
for t in rng.uniform(0, S.T, 380):
    S.add(noise_hit(rng, 0.006, 1500, 9000, 600, rng.uniform(0.005, 0.015)), t, pan=rng.uniform(-0.3, 0.3))
print(S.render(sys.argv[1], rev_mix=0.25, lp=7500))
