# 카페 노래 4 · 한국 찻집 (가야금 뜯는 소리 + 대금 느낌 피리 + 잔잔한 피아노). 66bpm D 단조 5음, 40마디 ≈ 2분 25초, 끊김 없이 반복
import sys, numpy as np
sys.path.insert(0, __import__('os').path.dirname(__file__))
from synth import Song, ks, flute, ep, pad, kick, noise_hit, bass

S = Song(66, 40, seed=31); rng = S.rng; B, E8, BAR = S.BEAT, S.E8, S.BAR
# 2마디씩 바뀌는 바탕 화음 (D 단조 5음: D F G A C)
CHD = {'Dm': ([50, 57, 62, 65], 38), 'Bb': ([46, 53, 58, 62], 34 + 12), 'C': ([48, 55, 60, 64], 36), 'Am': ([45, 52, 57, 60], 45),
       'Gm': ([43, 50, 55, 58], 43), 'F': ([41, 48, 53, 57], 41)}
SEQ = (['Dm', 'Dm', 'Bb', 'Bb', 'C', 'C', 'Dm', 'Dm'] * 2 + ['Gm', 'Gm', 'Dm', 'Dm', 'Bb', 'Bb', 'C', 'Am'] * 2
       + ['F', 'F', 'C', 'C', 'Bb', 'Bb', 'Am', 'Am'])
PEN = [62, 65, 67, 69, 72, 74, 77, 79, 81]
gcache = {}
def gaya(m, dur, v, bend=None):
    k = (m, round(dur, 2), round(v, 2), bend)
    if k not in gcache: gcache[k] = ks(m, dur, v, damp=0.997, bright=0.45, rng=rng, bend=bend)
    return gcache[k]
ARP = [[0, 2, 4, 6], [0, 3, 4, 6, 7], [0, 2, 3, 6], [0, 4, 6]]
for b, nm in enumerate(SEQ):
    t0 = b * BAR; vo, root = CHD[nm]
    if b % 2 == 0:
        S.add(pad(vo, BAR * 2, 0.10), t0, pan=0.0)
        S.add(bass(root, BAR * 1.2, 0.35, decay=0.8), t0)
    # 가야금: 화음 음을 골라 뜯기, 마디 끝 긴 음은 농현(떨림)
    tones = [p for p in PEN if (p % 12) in [x % 12 for x in vo] or p % 12 in (2, 9)]
    pat = ARP[(b * 7) % len(ARP)]
    for k, pos in enumerate(pat):
        m = tones[(b + k * 2) % len(tones)]
        last = k == len(pat) - 1
        S.add(gaya(m, E8 * (3 if last else 1.6), 0.16, (0.6, 5.5, 0.15) if last else None), t0 + pos * E8, pan=-0.3)
    # 장구 느낌 (작게)
    S.add(kick(0.22), t0); S.add(noise_hit(rng, 0.08, 1500, 5000, 40, 0.05), t0 + 3 * E8, pan=0.2)
    if b % 2: S.add(noise_hit(rng, 0.08, 1500, 5000, 40, 0.04), t0 + 6 * E8, pan=0.2)
# 대금 느낌 피리: 긴 음 위주의 노래. (마디, 박, 음, 박 길이)
MEL = [(2, 0, 74, 3), (3, 0, 72, 2), (3, 2, 69, 2), (4, 0, 72, 4), (5, 0, 67, 2), (5, 2, 69, 2), (6, 0, 74, 6),
       (10, 0, 77, 3), (11, 0, 74, 1), (11, 1, 72, 3), (12, 0, 72, 2), (12, 2, 74, 2), (13, 0, 76, 2), (13, 2, 72, 2), (14, 0, 74, 7),
       (16, 0, 79, 4), (17, 0, 77, 2), (17, 2, 74, 2), (18, 0, 74, 3), (19, 0, 77, 1), (19, 1, 79, 3), (20, 0, 81, 4),
       (21, 0, 79, 2), (21, 2, 77, 2), (22, 0, 76, 4), (23, 0, 72, 4),
       (24, 0, 74, 3), (25, 0, 77, 2), (25, 2, 79, 2), (26, 0, 77, 4), (27, 0, 74, 4), (28, 0, 74, 2), (28, 2, 72, 2),
       (29, 0, 69, 4), (30, 0, 72, 2), (30, 2, 76, 2), (31, 0, 76, 4),
       (33, 0, 72, 3), (34, 0, 74, 2), (34, 2, 72, 2), (35, 0, 69, 4), (36, 0, 70, 3), (37, 0, 69, 1), (37, 1, 67, 3),
       (38, 0, 69, 4), (39, 0, 76, 2), (39, 2, 74, 2)]
for bar, bt, m, d in MEL:
    S.add(flute(m, d * B * 0.97, 0.13, rng=rng), bar * BAR + bt * B, pan=0.3)
# 피아노: 섹션 시작마다 낮은 음 한 번
for b in range(0, 40, 4):
    vo, root = CHD[SEQ[b]]
    S.add(ep(vo[-1] + 12, B * 2, 0.06, idx0=0.6, trem=0.02), b * BAR + 2 * B, pan=0.15)
print(S.render(sys.argv[1], rev_mix=0.32, rev_len=1.8, rev_decay=2.8, lp=8000))
