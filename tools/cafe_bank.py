"""카페 · 연구소 문제 은행. 퀴즈 자료(src/data/quiz)에서 그때그때 만들어, 앱의 단어 · 문제와 언제나 같다.

    juE · juH · juX  주스(글자 조각): [글자, 조각, 보기 조각, 'listen' | 'see']
    ckE · ckH        쿠키(음절):      [뜻, 음절, 가짜 음절]
    ckA · ckB · ckC  쿠키(단어 탐험): [단어, 뜻, 챕터, 묶음 번호]  (씨앗 · 새싹 · 꽃잎)
    caE · caH        케이크(문장):    [뜻, 조각, 가짜 조각, 해설, 챕터]
    at               juE~caH 줄마다 어느 챕터에서 배우는지: 0~3 씨앗, 4~11 새싹, 12~19 꽃잎 (카페가 손님 말을 진도에 맞춤)
"""
import sys

VOWELS = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'
SAME_SOUND = ['ㅐㅔ', 'ㅒㅖ', 'ㅙㅞㅚ']  # 소리가 같아 듣고 고를 수 없는 짝 (해/헤 · 예/얘)
CLEAR = {'ㅐ': 'ㅏ', 'ㅔ': 'ㅓ', 'ㅒ': 'ㅑ', 'ㅖ': 'ㅕ', 'ㅙ': 'ㅘ', 'ㅞ': 'ㅝ', 'ㅚ': 'ㅟ'}  # 대신 넣을 소리


def same_vowel_sound(a, b):
    return a != b and any(a in g and b in g for g in SAME_SOUND)


def split_syllable(c):
    n = ord(c) - 0xAC00 if len(c) == 1 else -1
    return (n // 588, n % 588 // 28, n % 28) if 0 <= n <= 11171 else None


def same_syllable_sound(a, b):
    x, y = split_syllable(a), split_syllable(b)
    return bool(x and y and x[0] == y[0] and x[2] == y[2] and same_vowel_sound(VOWELS[x[1]], VOWELS[y[1]]))


def clear_tiles(parts, tiles):
    """주스: 정답 모음과 소리가 같은 보기 조각은 헷갈리지 않는 모음으로 바꾼다."""
    out = []
    for t in tiles:
        if t not in parts and any(same_vowel_sound(p, t) for p in parts):
            t = CLEAR.get(t)
            if not t or t in parts or t in out or t in tiles:
                continue
        out.append(t)
    return out


def clear_syllables(parts, fakes):
    """쿠키: 정답 음절과 소리가 같은 가짜 음절도 마찬가지."""
    out = []
    for f in fakes:
        if any(same_syllable_sound(p, f) for p in parts):
            first, vowel, last = split_syllable(f)
            v = CLEAR.get(VOWELS[vowel])
            f = v and chr(0xAC00 + first * 588 + VOWELS.index(v) * 28 + last)
            if not f or f in parts or f in out:
                continue
        out.append(f)
    return out


def reading_chapter(text):
    """글자만 보고 읽을 수 있게 되는 챕터: 기본 0, 쌍자음 · 복합모음 1, 받침 2."""
    top = 0
    for c in text:
        part = split_syllable(c)
        if part:
            first, vowel, last = part
            top = max(top, 2 if last else 1 if first in (1, 4, 8, 10, 13) or VOWELS[vowel] not in 'ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ' else 0)
    return top


def build(data):
    bank = {}
    for q in data('quiz/questions'):
        pool = q.get('pool')
        if not pool:
            continue
        if pool.startswith('ju'):
            row = [q['tg'], q['jm'], q['tl'], q.get('mode', '')]
        elif pool.startswith('ck'):
            row = [q['es'], q['sy'], q['ds']]
        else:
            row = [q['es'], q['ch'], q['ds'], (q.get('x') or [''])[0], q.get('s') or 1]
        bank.setdefault(pool, []).append(row)
    for pool, rows in data('cafe/juice-extra').items():
        bank[pool] = bank.get(pool, []) + rows

    for pool, level in (('ckA', 'LH'), ('ckB', 'SS'), ('ckC', 'GE')):
        seen, bank[pool] = set(), []
        for gi, group in enumerate(data('quiz/words')[level]):
            for word, meaning, *_ in group[5]:
                if len(word) > 1 and word not in seen and all('가' <= c <= '힣' for c in word):
                    seen.add(word)
                    bank[pool].append([word, meaning, int(group[4]), gi])

    words, sentences = data('quiz/voice-words'), data('quiz/voice-sentences')

    def recorded(text):
        bare = text.strip().rstrip('.!?~,')
        return any(k in words or k in sentences for k in (text.strip(), bare)) or bare + '.' in sentences

    for pool in ('juE', 'juH', 'juX'):
        for row in bank[pool]:
            row[2] = clear_tiles(row[1], row[2])
            if row[3] == 'listen' and not recorded(row[0]):  # 녹음이 없으면 소리가 불분명 → 보고 만들기로
                row[3] = 'see'
    for pool in ('ckE', 'ckH'):
        for row in bank[pool]:
            row[2] = clear_syllables(row[1], row[2])

    first, start = {}, {'LH': 0, 'SS': 4, 'GE': 12}
    for level in start:
        for group in data('quiz/words')[level]:
            for word, *_ in group[5]:
                first.setdefault(word, start[level] + int(group[4]) - 1)
    bank['at'] = {p: [reading_chapter(r[0]) for r in bank[p]] for p in ('juE', 'juH')}
    bank['at'].update({p: [first.get(''.join(r[1]), reading_chapter(''.join(r[1]))) for r in bank[p]] for p in ('ckE', 'ckH')})
    bank['at'].update({p: [start[level] + r[4] - 1 for r in bank[p]] for p, level in (('caE', 'SS'), ('caH', 'GE'))})

    missing = {r[3] for p in ('caE', 'caH') for r in bank[p] if r[3]} - set(data('cafe/explanations-es'))
    if missing:
        print('스페인어 해설이 없는 문제 %d개 (src/data/cafe/explanations-es.json에 추가): %s'
              % (len(missing), sorted(missing)[:5]), file=sys.stderr)
    return bank
