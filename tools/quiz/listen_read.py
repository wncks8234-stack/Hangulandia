"""텃밭 문제 은행에 '보고 읽기'(씨앗)와 '듣기'(새싹 · 꽃잎)를 더함 (2026-12-26 사장님 확정)
- 녹음이 있는 글자 · 문장만 씀. 다시 돌려도 같은 문제가 두 번 들어가지 않음.
python3 tools/quiz/listen_read.py  → src/screens/Quiz.dc.html 을 고침"""
import re, json, os, random
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
P = os.path.join(R, 'src/screens/Quiz.dc.html')
s = open(P, encoding='utf-8').read()
a = s.index('this._g2B = [') + len('this._g2B = ')
B, END = json.JSONDecoder().raw_decode(s[a:])
B = [d for d in B if not d.get('nw')]
S, _ = json.JSONDecoder().raw_decode(s[s.index('this._auS = {') + len('this._auS = '):])
v = s.index('vocAuMap() {'); W, _ = json.JSONDecoder().raw_decode(s[s.index('{"', v):])
norm = lambda t: re.sub(r'\s+', ' ', t).strip()
def has(t):
    t = norm(t); k = re.sub(r'[.!?~,]+$', '', t)
    return any(x in S or x in W for x in (t, k)) or any(k + e in S for e in '.?!')
q = [d for d in B if d['m'] == 'q']; ids = {d['i'] for d in B}; out = []
def add(L, n, c, d):
    d = dict(l=L, s=n, m='q', c=c, nw=1, i=f'{L}{n}q{c}', **d)
    assert d['i'] not in ids, d['i']
    assert len(set(d['o'])) == len(d['o']) >= 3, d
    ids.add(d['i']); out.append(d)
# ── 씨앗: 글자를 보고 맞는 소리 고르기 (소리가 같은 ㅐ/ㅔ, ㅙ/ㅚ/ㅞ 는 서로 보기에 넣지 않음)
READ = {1: [('가', '나 거'), ('노', '도 누'), ('비', '시 배'), ('더', '너 다'), ('무', '부 모'), ('소', '조 사'), ('고', '코 구'), ('하', '아 호'), ('리', '니 러'), ('추', '주 초'), ('파', '마 포'), ('어', '아 우')],
        2: [('까', '가 카'), ('떠', '더 따'), ('빠', '파 바'), ('쏘', '소 쑤'), ('짜', '자 차'), ('와', '워 아'), ('위', '의 이'), ('배', '바 비'), ('과', '고 궈'), ('귀', '구 기'), ('회', '화 후'), ('뒤', '두 디')],
        3: [('밥', '밤 방'), ('산', '상 삼'), ('물', '문 무'), ('손', '솜 송'), ('강', '간 감'), ('달', '단 담'), ('집', '짐 지'), ('곰', '곤 공'), ('눈', '누 논'), ('말', '만 막')]}
BK = {1: ['make', 2], 2: ['make2', 2], 3: ['bat', 2]}
CH = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'; VW = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'; JO = ['', *'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ']
def split(c):
    k = ord(c) - 0xAC00
    return '+'.join(x for x in (CH[k // 588], VW[k % 588 // 28], JO[k % 28]) if x)
for n, L in READ.items():
    for w, o in L:
        o = [w] + o.split(); miss = [x for x in o if not has(x)]
        if miss: print('녹음 없음', n, w, miss); continue
        add('LH', n, 'rd' + w, dict(f='read', ask=['글자를 보고 맞는 소리를 골라요', 'Lee la sílaba y elige su sonido'], p=w, o=o, x=[f'{w} = {split(w)}', f'{w} = {split(w)}'], bk=BK[n]))
# ── 새싹 · 꽃잎: 듣기
rnd = random.Random(26)
def full(t, h):
    if '(' in h or '/' in h or len(h) > 46: return False
    e = t[-1] in '.?!'
    return (h[-1] in '.?!') if e else (h[-1] not in '.?!')
for L in ('SS', 'GE'):
    for n in range(1, 9):
        c = [d for d in q if d['l'] == L and d['s'] == n]; cnt = 0
        M = {}
        for d in c:
            if d['f'] == 'fill' and d.get('h'):
                t = norm(d['t'].replace('＿', d['o'][0]))
                if full(t, d['h']): M.setdefault(t, (d['h'], d))
        hs = {}
        for t, (h, d) in M.items(): hs.setdefault(h, t)
        S1 = [t for t, (h, d) in M.items() if has(t) and hs[h] == t]
        for t in S1[:8]:
            h, d = M[t]
            pool = [x for x in hs if x != h and (x[-1] in '.?!') == (h[-1] in '.?!') and (x[0] == '¿') == (h[0] == '¿')]
            if len(pool) < 2: pool = [x for x in hs if x != h and (x[-1] in '.?!') == (h[-1] in '.?!')]
            if len(pool) < 2: continue
            pool.sort(key=lambda x: (abs(len(x) - len(h)), x)); o = [h] + rnd.sample(pool[:6], 2)
            add(L, n, 'lm' + re.sub(r'[ .?!~,]', '', t), dict(f='listen', ask=['들은 말의 뜻은?', '¿Qué significa lo que oyes?'], say=t, o=o, x=[f'"{t}" = {h}', f'"{t}" = {h}'], bk=d['bk'])); cnt += 1
        for d in c:
            if d['f'] == 'talk' and has(d['ln']) and cnt < 12:
                add(L, n, 'lt' + d['c'], dict(f='listen', sc=d['sc'], ask=['듣고 알맞은 대답을 골라요', 'Escucha y elige la respuesta'], say=d['ln'], o=d['o'], x=[f'"{d["ln"]}" ' + d['x'][0], f'"{d["ln"]}" ' + d['x'][1]], bk=d['bk'])); cnt += 1
        for d in c:
            if cnt >= 10: break
            if d['f'] == 'pick' and d['ask'][0] == '뜻에 맞는 말은?' and has(d['o'][0]) and all('가' <= x <= '힣' or x in ' .?!' for y in d['o'] for x in y) and d.get('p') and len(set(d['o'])) >= 3:
                add(L, n, 'lw' + re.sub(r'[ .?!]', '', d['o'][0]), dict(f='listen', ask=['들리는 말을 골라요', 'Elige lo que oyes'], say=d['o'][0], o=d['o'], x=[f'{d["o"][0]} = {d["p"]}', f'{d["o"][0]} = {d["p"]}'], bk=d['bk'])); cnt += 1
        print(L, n, cnt)
s = s[:a] + json.dumps(B + out, ensure_ascii=False, separators=(',', ':')) + s[a + END:]
open(P, 'w', encoding='utf-8').write(s)
json.dump(out, open('/tmp/newq.json', 'w'), ensure_ascii=False)
print('새 문제', len(out), '전체', len([d for d in B + out if d['m'] == 'q']))
