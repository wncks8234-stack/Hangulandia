#!/usr/bin/env python3
"""작은 QR 만들기 (버전 3, 오류 정정 M, 바이트 모드, 최대 42바이트). 외부 라이브러리 없음.
사용: python3 qr.py <주소>  → SVG path 한 줄"""
import sys

N = 29  # version 3
DATA_CW, EC_CW = 44, 26

# GF(256) for Reed-Solomon
EXP, LOG = [0] * 512, [0] * 256
x = 1
for i in range(255):
    EXP[i] = x; LOG[x] = i
    x <<= 1
    if x & 0x100: x ^= 0x11D
for i in range(255, 512): EXP[i] = EXP[i - 255]

def gmul(a, b):
    return 0 if a == 0 or b == 0 else EXP[LOG[a] + LOG[b]]

def rs_ec(data, n):
    g = [1]
    for i in range(n):
        ng = [0] * (len(g) + 1)
        for j, c in enumerate(g):
            ng[j] ^= c
            ng[j + 1] ^= gmul(c, EXP[i])
        g = ng
    rem = list(data) + [0] * n
    for i in range(len(data)):
        c = rem[i]
        if c:
            for j in range(1, len(g)):
                rem[i + j] ^= gmul(g[j], c)
    return rem[len(data):]

def codewords(text):
    b = text.encode('utf-8')
    assert len(b) <= 42, 'too long'
    bits = '0100' + format(len(b), '08b') + ''.join(format(c, '08b') for c in b)
    cap = DATA_CW * 8
    bits += '0' * min(4, cap - len(bits))
    bits += '0' * (-len(bits) % 8)
    data = [int(bits[i:i + 8], 2) for i in range(0, len(bits), 8)]
    pad = [0xEC, 0x11]; k = 0
    while len(data) < DATA_CW:
        data.append(pad[k % 2]); k += 1
    return data + rs_ec(data, EC_CW)

def build(text, mask=None):
    M = [[None] * N for _ in range(N)]
    def finder(r, c):
        for i in range(-1, 8):
            for j in range(-1, 8):
                rr, cc = r + i, c + j
                if 0 <= rr < N and 0 <= cc < N:
                    on = (0 <= i <= 6 and 0 <= j <= 6) and (i in (0, 6) or j in (0, 6) or (2 <= i <= 4 and 2 <= j <= 4))
                    M[rr][cc] = 1 if on else 0
    finder(0, 0); finder(0, N - 7); finder(N - 7, 0)
    for i in range(8, N - 8):
        M[6][i] = M[i][6] = 1 if i % 2 == 0 else 0
    ar = 22  # alignment pattern centre (version 3)
    for i in range(-2, 3):
        for j in range(-2, 3):
            M[ar + i][ar + j] = 1 if max(abs(i), abs(j)) != 1 else 0
    M[N - 8][8] = 1  # dark module
    fmt_cells = [(8, i) for i in range(9) if i != 6] + [(i, 8) for i in range(8) if i != 6] \
        + [(N - 1 - i, 8) for i in range(7)] + [(8, N - 8 + i) for i in range(8)]
    for r, c in fmt_cells:
        if M[r][c] is None: M[r][c] = 0
    reserved = [[M[r][c] is not None for c in range(N)] for r in range(N)]
    bits = ''.join(format(c, '08b') for c in codewords(text))
    k = 0; up = True; c = N - 1
    while c > 0:
        if c == 6: c -= 1
        rows = range(N - 1, -1, -1) if up else range(N)
        for r in rows:
            for cc in (c, c - 1):
                if not reserved[r][cc]:
                    M[r][cc] = int(bits[k]) if k < len(bits) else 0; k += 1
        up = not up; c -= 2
    masks = [lambda r, c: (r + c) % 2 == 0, lambda r, c: r % 2 == 0, lambda r, c: c % 3 == 0,
             lambda r, c: (r + c) % 3 == 0, lambda r, c: (r // 2 + c // 3) % 2 == 0,
             lambda r, c: (r * c) % 2 + (r * c) % 3 == 0, lambda r, c: ((r * c) % 2 + (r * c) % 3) % 2 == 0,
             lambda r, c: ((r + c) % 2 + (r * c) % 3) % 2 == 0]
    def with_mask(m):
        A = [row[:] for row in M]
        for r in range(N):
            for c in range(N):
                if not reserved[r][c] and masks[m](r, c): A[r][c] ^= 1
        # format info: ECC M = 00
        d = (0b00 << 3) | m; v = d << 10
        for i in range(14, 9, -1):
            if v & (1 << i): v ^= 0x537 << (i - 10)
        f = ((d << 10) | v) ^ 0x5412
        fb = [(f >> i) & 1 for i in range(15)]  # bit 0 = LSB
        a = [(i, 8) for i in range(6)] + [(7, 8), (8, 8), (8, 7)] + [(8, 14 - i) for i in range(9, 15)]
        b = [(8, N - 1 - i) for i in range(8)] + [(N - 15 + i, 8) for i in range(8, 15)]
        for i in range(15):
            A[a[i][0]][a[i][1]] = fb[i]; A[b[i][0]][b[i][1]] = fb[i]
        return A
    def penalty(A):
        p = 0
        for L in (A, [list(x) for x in zip(*A)]):
            for row in L:
                run = 1
                for i in range(1, N):
                    if row[i] == row[i - 1]: run += 1
                    else:
                        if run >= 5: p += run - 2
                        run = 1
                if run >= 5: p += run - 2
                s = ''.join(map(str, row))
                p += 40 * (s.count('10111010000') + s.count('00001011101'))
        for r in range(N - 1):
            for c in range(N - 1):
                if A[r][c] == A[r][c + 1] == A[r + 1][c] == A[r + 1][c + 1]: p += 3
        dark = sum(map(sum, A)); p += 10 * (abs(dark * 20 - N * N * 10) // (N * N))
        return p
    if mask is None:
        mask = min(range(8), key=lambda m: penalty(with_mask(m)))
    return with_mask(mask)

def svg_path(text):
    A = build(text)
    return ''.join(f'M{c + 4} {r + 4}h1v1h-1z' for r in range(N) for c in range(N) if A[r][c])

if __name__ == '__main__':
    print(svg_path(sys.argv[1]))
