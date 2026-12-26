# 카페 노래 공용 합성 도구 (bgm_cafe2.py, bgm_cafe3.py, bgm_cafe4.py가 씀)
import numpy as np, scipy.signal as sg, subprocess

SR = 32000


class Song:
    def __init__(self, bpm, bars, seed=7):
        self.bpm = bpm
        self.BEAT = 60 / bpm
        self.E8 = self.BEAT / 2
        self.BAR = 4 * self.BEAT
        self.T = bars * self.BAR
        self.N = int(self.T * SR)
        self.L = np.zeros(self.N + SR * 4)
        self.R = np.zeros(self.N + SR * 4)
        self.rng = np.random.default_rng(seed)

    def add(self, sig, t, pan=0.0, g=1.0):
        i = max(0, int(t * SR))
        n = min(len(sig), len(self.L) - i)
        a = np.cos((pan + 1) * np.pi / 4)
        b = np.sin((pan + 1) * np.pi / 4)
        self.L[i:i + n] += sig[:n] * g * a
        self.R[i:i + n] += sig[:n] * g * b

    def bed(self, sig, pan=0.0, g=1.0):
        """곡 전체에 깔리는 소리(빗소리 등). 길이 N으로 맞춰 반복."""
        x = np.resize(sig, self.N)
        a = np.cos((pan + 1) * np.pi / 4)
        b = np.sin((pan + 1) * np.pi / 4)
        self.L[:self.N] += x * g * a
        self.R[:self.N] += x * g * b

    def render(self, out, rev_mix=0.22, rev_len=1.1, rev_decay=4.5, lp=9000):
        N = self.N
        L = self.L.copy(); R = self.R.copy()
        tail = len(L) - N
        L[:tail] += L[N:]; R[:tail] += R[N:]  # 끝에 남은 소리를 앞으로: 반복이 이어짐
        L = L[:N]; R = R[:N]
        ir_n = int(rev_len * SR); t = np.arange(ir_n) / SR
        ir = self.rng.normal(0, 1, ir_n) * np.exp(-t * rev_decay)
        ir /= np.sqrt((ir ** 2).sum())

        def rev(x):
            y = sg.fftconvolve(x, ir)
            y[:ir_n - 1] += y[N:N + ir_n - 1]
            return y[:N]
        L2 = L + rev_mix * rev(L); R2 = R + rev_mix * rev(R)
        b, a = sg.butter(2, lp / (SR / 2))
        L2 = sg.lfilter(b, a, L2); R2 = sg.lfilter(b, a, R2)
        st = np.stack([L2, R2], 1); st /= np.abs(st).max() * 1.05
        (st * 32767).astype(np.int16).tofile(out + '.raw')
        subprocess.run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '2',
                        '-i', out + '.raw', '-af', 'loudnorm=I=-16:TP=-2:LRA=7,alimiter=limit=0.79:level=false', '-ar', str(SR), '-c:a', 'aac', '-b:a', '80k', out],
                       check=True)
        return self.T


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


def env_ad(n, a, d, dur, rel):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-t * d)
    return e * np.where(t < dur, 1, np.clip((dur + rel - t) / rel, 0, 1))


def ep(m, dur, vel=0.5, idx0=1.6, trem=0.06):
    """일렉트릭 피아노 (FM)"""
    n = int((dur + 1.2) * SR); t = np.arange(n) / SR; f = hz(m)
    idx = idx0 * np.exp(-t * 6) + 0.25
    s = np.sin(2 * np.pi * f * t + np.sin(2 * np.pi * f * t) * idx)
    return s * env_ad(n, 0.006, 1.6, dur, 0.25) * (1 + trem * np.sin(2 * np.pi * 4.5 * t)) * vel


def ks(m, dur, vel=0.6, damp=0.996, bright=0.5, rng=None, bend=None):
    """줄 뜯는 소리 (Karplus-Strong, 필터로 빠르게). bend=(세기 반음, 빠르기 Hz, 시작 초) → 가야금 농현"""
    rng = rng or np.random.default_rng(1)
    f = hz(m); p = SR / f; n = int((dur + 0.8) * SR)
    P = int(p)
    x = np.zeros(n); burst = rng.uniform(-1, 1, P)
    if bright < 1:
        burst = sg.lfilter([bright, 1 - bright], [1], burst)
    x[:P] = burst
    a = np.zeros(P + 2); a[0] = 1; a[P] = -damp * 0.5; a[P + 1] = -damp * 0.5
    y = sg.lfilter([1], a, x)
    if bend:
        semi, rate, t0 = bend
        t = np.arange(n) / SR
        dev = np.where(t > t0, semi * np.sin(2 * np.pi * rate * (t - t0)) * np.minimum(1, (t - t0) / 0.3), 0)
        ratio = 2 ** (dev / 12)
        idx = np.cumsum(ratio); idx = np.clip(idx, 0, n - 1)
        y = np.interp(idx, np.arange(n), y)
    e = np.where(np.arange(n) / SR < dur, 1, np.clip((dur + 0.8 - np.arange(n) / SR) / 0.8, 0, 1))
    y = y * e
    return y / (np.abs(y).max() + 1e-9) * vel


def bass(m, dur, vel=0.7, decay=2.2):
    n = int((dur + 0.3) * SR); t = np.arange(n) / SR; f = hz(m)
    s = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t) * np.exp(-t * 5)
    return s * env_ad(n, 0.01, decay, dur, 0.3) * vel


def bell(m, dur, vel=0.3, decay=1.3):
    """비브라폰 느낌"""
    n = int((dur + 1.5) * SR); t = np.arange(n) / SR; f = hz(m)
    vib = 1 + 0.004 * np.sin(2 * np.pi * 5.5 * t)
    s = np.sin(2 * np.pi * f * t * vib) + 0.18 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 8)
    return s * np.minimum(1, t / 0.01) * np.exp(-t * decay) * vel


def marimba(m, vel=0.3):
    n = int(0.9 * SR); t = np.arange(n) / SR; f = hz(m)
    s = np.sin(2 * np.pi * f * t) * np.exp(-t * 6) + 0.35 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 25) \
        + 0.12 * np.sin(2 * np.pi * 10 * f * t) * np.exp(-t * 60)
    return s * np.minimum(1, t / 0.002) * vel


def flute(m, dur, vel=0.25, rng=None, breath=0.08):
    """대금·피리 느낌: 숨소리 + 느린 떨림"""
    rng = rng or np.random.default_rng(2)
    n = int((dur + 0.4) * SR); t = np.arange(n) / SR; f = hz(m)
    vib = 1 + 0.006 * np.sin(2 * np.pi * 5.0 * t) * np.minimum(1, t / 0.6)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR
    s = np.sin(ph) + 0.12 * np.sin(2 * ph) + 0.05 * np.sin(3 * ph)
    nz = rng.normal(0, 1, n); b, a = sg.butter(2, [min(f * 1.5, 7000) / (SR / 2), min(f * 6, 12000) / (SR / 2)], 'band')
    nz = sg.lfilter(b, a, nz)
    e = np.minimum(1, t / 0.12) * np.where(t < dur, 1, np.clip((dur + 0.4 - t) / 0.4, 0, 1))
    return (s + breath * nz) * e * vel


def noise_hit(rng, dur, lo, hi, decay, vel):
    n = int(dur * SR); t = np.arange(n) / SR
    x = rng.normal(0, 1, n); b, a = sg.butter(2, [lo / (SR / 2), hi / (SR / 2)], 'band')
    return sg.lfilter(b, a, x) * np.exp(-t * decay) * vel


def kick(vel=0.5):
    n = int(0.35 * SR); t = np.arange(n) / SR
    f = 110 * np.exp(-t * 18) + 45
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) * vel


def pad(ms, dur, vel=0.08, rng=None):
    """부드러운 바탕 화음"""
    n = int((dur + 1.0) * SR); t = np.arange(n) / SR
    s = np.zeros(n)
    for m in ms:
        f = hz(m)
        for d in (-0.07, 0.07):
            s += np.sin(2 * np.pi * f * (1 + d / 100) * t)
    e = np.minimum(1, t / 0.8) * np.where(t < dur, 1, np.clip((dur + 1.0 - t) / 1.0, 0, 1))
    return s * e * vel / len(ms)


def flute2(path, vel=0.25, rng=None, breath=0.07, vib=0.008, vib_rate=4.6):
    """피리·대금 느낌: path=[(초, 음높이 midi)...] 로 음을 미끄러지듯 이음 (꺾는 음·밀어 올리는 음)"""
    rng = rng or np.random.default_rng(3)
    dur = path[-1][0]
    n = int((dur + 0.4) * SR); t = np.arange(n) / SR
    ts = [p[0] for p in path]; ms = [p[1] for p in path]
    m = np.interp(t, ts, ms)
    f = 440 * 2 ** ((m - 69) / 12)
    v = 1 + vib * np.sin(2 * np.pi * vib_rate * t) * np.clip((t - 0.35) / 0.6, 0, 1)
    ph = 2 * np.pi * np.cumsum(f * v) / SR
    s = np.sin(ph) + 0.10 * np.sin(2 * ph) + 0.04 * np.sin(3 * ph)
    nz = rng.normal(0, 1, n)
    b, a = sg.butter(2, [1200 / (SR / 2), 6000 / (SR / 2)], 'band')
    nz = sg.lfilter(b, a, nz)
    e = np.minimum(1, t / 0.15) * np.where(t < dur, 1, np.clip((dur + 0.4 - t) / 0.4, 0, 1))
    return (s + breath * nz) * e * vel


def piano(m, dur, vel=0.3):
    """부드러운 피아노 (배음 몇 개 + 느린 감쇠)"""
    n = int((dur + 1.5) * SR); t = np.arange(n) / SR; f = hz(m)
    s = np.zeros(n)
    for k, (amp, dec) in enumerate([(1, 1.2), (0.45, 2.0), (0.2, 3.0), (0.1, 4.5), (0.05, 6)], 1):
        s += amp * np.sin(2 * np.pi * f * k * 1.0005 ** (k - 1) * t) * np.exp(-t * dec)
    e = np.minimum(1, t / 0.004) * np.where(t < dur, 1, np.clip((dur + 0.5 - t) / 0.5, 0, 1))
    return s * e * vel / 1.8


def bowed(path, vel=0.2, vib=0.012, vib_rate=5.5, bright=0.5):
    """해금 느낌 (활로 켜는 줄): path=[(초, midi)...]"""
    dur = path[-1][0]
    n = int((dur + 0.3) * SR); t = np.arange(n) / SR
    m = np.interp(t, [p[0] for p in path], [p[1] for p in path])
    f = 440 * 2 ** ((m - 69) / 12) * (1 + vib * np.sin(2 * np.pi * vib_rate * t) * np.clip((t - 0.2) / 0.5, 0, 1))
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = sum((bright ** (k - 1)) / k * np.sin(k * ph) for k in range(1, 9))
    e = np.minimum(1, t / 0.18) * np.where(t < dur, 1, np.clip((dur + 0.3 - t) / 0.3, 0, 1))
    b, a = sg.butter(2, 4500 / (SR / 2)); s = sg.lfilter(b, a, s)
    return s * e * vel


def piano_soft(m, dur, vel=0.3, rng=None):
    """더 부드러운 피아노: 높은 배음을 줄이고, 시작을 둥글게, 해머 소리 대신 살짝 펠트 느낌"""
    rng = rng or np.random.default_rng(5)
    n = int((dur + 1.8) * SR); t = np.arange(n) / SR; f = hz(m)
    s = np.zeros(n)
    for k, (amp, dec) in enumerate([(1, 0.9), (0.30, 1.6), (0.10, 2.6), (0.035, 4.0)], 1):
        s += amp * np.sin(2 * np.pi * f * k * 1.0004 ** (k - 1) * t + rng.uniform(0, 6.28)) * np.exp(-t * dec)
    e = np.clip(t / 0.012, 0, 1) ** 1.5 * np.where(t < dur, 1, np.clip((dur + 0.8 - t) / 0.8, 0, 1))
    b, a = sg.butter(2, min(3200, f * 6) / (SR / 2)); s = sg.lfilter(b, a, s)
    return s * e * vel / 1.3


def flute_soft(path, vel=0.12, rng=None):
    """더 부드러운 대금 느낌: 숨소리·배음 줄이고 천천히 들어오고 떨림을 얕게"""
    rng = rng or np.random.default_rng(6)
    dur = path[-1][0]
    n = int((dur + 0.6) * SR); t = np.arange(n) / SR
    m = np.interp(t, [p[0] for p in path], [p[1] for p in path])
    v = 1 + 0.005 * np.sin(2 * np.pi * 4.3 * t) * np.clip((t - 0.5) / 0.8, 0, 1)
    f = 440 * 2 ** ((m - 69) / 12) * v
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) + 0.05 * np.sin(2 * ph) + 0.015 * np.sin(3 * ph)
    nz = rng.normal(0, 1, n); b, a = sg.butter(2, [1500 / (SR / 2), 4500 / (SR / 2)], 'band'); nz = sg.lfilter(b, a, nz)
    s = s + 0.012 * nz * np.exp(-t * 3)
    e = np.clip(t / 0.28, 0, 1) ** 2 * np.where(t < dur, 1, np.clip((dur + 0.6 - t) / 0.6, 0, 1))
    b, a = sg.butter(2, 3800 / (SR / 2)); s = sg.lfilter(b, a, s)
    return s * e * vel
