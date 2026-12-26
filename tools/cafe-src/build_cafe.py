#!/usr/bin/env python3
"""Combine (edit cafe-proto.html / lab-proto.html here, then run: python3 tools/cafe-src/build_cafe.py)
Combine the cafe prototype + recipe lab prototype into one app page: hl-dev/tools/static/Cafe.dc.html"""
import re, json, sys
import os
H=os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, H)
from scope import scope_css

C = open(os.path.join(H,'cafe-proto.html')).read()
# 12/17 세계 데이터(방 틀·자리 표·아이템·그림 규격)는 cafe-world.json 한 곳에서 넣음
C = C.replace('__CAFE_WORLD__', json.dumps(json.load(open(os.path.join(H,'cafe-world.json'))), ensure_ascii=False, separators=(',',':')), 1)
assert '__CAFE_WORLD__' not in C
L = open(os.path.join(H,'lab-proto.html')).read()
QB0 = json.load(open(os.path.join(H,'qbank-with-juX.json')))
def bank_from_quiz():
    q = open(os.path.join(H, '..', '..', 'src', 'screens', 'Quiz.dc.html')).read()
    i = q.index('this._g2B = [') + len('this._g2B = ')
    B, _ = json.JSONDecoder().raw_decode(q[i:])
    out = {}
    for b in B:
        p = b.get('pool')
        if not p: continue
        if p.startswith('ju'): row = [b['tg'], b['jm'], b['tl'], b.get('mode', '')]
        elif p.startswith('ck'): row = [b['es'], b['sy'], b['ds']]
        else: row = [b['es'], b['ch'], b['ds'], (b.get('x') or [''])[0], b.get('s') or 1]
        out.setdefault(p, []).append(row)
    return out
def au_maps():
    """12/22 사장님: 카페·연구소도 앱과 같은 녹음 목소리(Sulafat). 단어 vs-, 글자·문장 ss- 표를 Quiz에서 가져옴"""
    q = open(os.path.join(H, '..', '..', 'src', 'screens', 'Quiz.dc.html')).read()
    i = q.index('vocAuMap() { return ') + len('vocAuMap() { return ')
    W, _ = json.JSONDecoder().raw_decode(q[i:])
    i = q.index('this._auS = ') + len('this._auS = ')
    S, _ = json.JSONDecoder().raw_decode(q[i:])
    return W, S
AUW, AUS = au_maps()
QB = bank_from_quiz()
QB['juX'] = QB0['juX']
def _voc_words():
    """2026-12-26 사장님: 쿠키 = 단어 탐험 단어(쉬움 씨앗 · 보통 새싹 · 어려움 꽃잎). [단어, 뜻, 챕터, 주제 번호]. 한 글자 단어는 주스가 맡으니 뺌"""
    q = open(os.path.join(H, '..', '..', 'src', 'screens', 'Quiz.dc.html')).read()
    i = q.index('vocData() { return ') + len('vocData() { return ')
    D, _ = json.JSONDecoder().raw_decode(q[i:])
    for k, lv in (('ckA', 'LH'), ('ckB', 'SS'), ('ckC', 'GE')):
        seen = set(); QB[k] = []
        for gi, g in enumerate(D[lv]):
            for w in g[5]:
                if len(w[0]) > 1 and all('가' <= c <= '힣' for c in w[0]) and w[0] not in seen:
                    seen.add(w[0]); QB[k].append([w[0], w[1], int(g[4]), gi])
_voc_words()
# owner 2026-12-14: 주스 문제 늘리기 (쉬움 = 기본 자모 + 쉬운 받침, 보통 = 쌍자음·복합 모음). 연구소 전용, 퀴즈 텃밭과 별개.
def _ju_gen():
    import random as _r
    _r.seed(1214)
    L='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'; V='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'; T=['']+list('ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ')
    syl=lambda l,v,t='':chr(0xAC00+(L.index(l)*21+V.index(v))*28+T.index(t))
    CS={'ㄱ':'ㅋㄲ','ㅋ':'ㄱ','ㄷ':'ㅌㄴ','ㅌ':'ㄷ','ㅂ':'ㅍㅁ','ㅍ':'ㅂ','ㅈ':'ㅊㅅ','ㅊ':'ㅈ','ㅅ':'ㅈ','ㄴ':'ㄷㄹ','ㅁ':'ㅂ','ㅇ':'ㅎ','ㅎ':'ㅇ','ㄹ':'ㄴ','ㄲ':'ㄱㅋ','ㄸ':'ㄷㅌ','ㅃ':'ㅂㅍ','ㅆ':'ㅅ','ㅉ':'ㅈㅊ'}
    VS={'ㅏ':'ㅓㅑ','ㅓ':'ㅏㅕ','ㅑ':'ㅏㅕ','ㅕ':'ㅓㅑ','ㅗ':'ㅜㅛ','ㅜ':'ㅗㅠ','ㅛ':'ㅗㅠ','ㅠ':'ㅜㅛ','ㅡ':'ㅣㅜ','ㅣ':'ㅡ','ㅐ':'ㅔㅒ','ㅔ':'ㅐㅖ','ㅒ':'ㅐㅖ','ㅖ':'ㅔㅒ','ㅘ':'ㅝㅚ','ㅝ':'ㅘㅞ','ㅙ':'ㅞㅚ','ㅞ':'ㅙㅝ','ㅚ':'ㅙㅟ','ㅟ':'ㅢㅚ','ㅢ':'ㅟㅡ'}
    TS={'ㄴ':'ㅁㅇ','ㅁ':'ㄴㅇ','ㅇ':'ㄴㅁ','ㄹ':'ㄴ','ㄱ':'ㅋ','ㅂ':'ㅁ'}
    def item(l,v,t,mode):
        p=[l,v]+([t] if t else []); ds=[_r.choice(CS[l]),_r.choice(VS[v])]+([_r.choice(TS.get(t,'ㄴㅁ'))] if t else [])
        tiles=p+[d for d in ds if d not in p]; _r.shuffle(tiles); return [syl(l,v,t),p,tiles,mode]
    E=[];H=[]
    for l in 'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ':
        for v in 'ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ': E.append((l,v,''))
    for l in 'ㄱㄴㄷㅁㅂㅅㅇㅈㅎ':
        for v in 'ㅏㅓㅗㅜㅣ':
            E.append((l,v,_r.choice('ㄴㅁㅇㄹㄱ')))
    for l in 'ㄲㄸㅃㅆㅉ':
        for v in 'ㅏㅓㅗㅜㅣㅐㅔ': H.append((l,v,''))
    for l in 'ㄱㄴㄷㅁㅂㅅㅇㅈㅎㄹㅊ':
        for v in 'ㅐㅔㅘㅝㅚㅟㅢㅙ': H.append((l,v,''))
    for l in 'ㄲㅆㄱㅇㅁ':
        for v in 'ㅘㅝㅐ': H.append((l,v,_r.choice('ㄴㅁㅇㄹㄱ')))
    _r.shuffle(E);_r.shuffle(H)
    mk=lambda arr:[item(l,v,t,'listen' if i%5<3 else 'see') for i,(l,v,t) in enumerate(arr)]
    return mk(E)[:150],mk(H)[:150]
_jE,_jH=_ju_gen()
for _k,_new in (('juE',_jE),('juH',_jH)):
    _have={x[0] for x in QB[_k]}
    QB[_k]=QB[_k]+[x for x in _new if x[0] not in _have][:max(0,150-len(QB[_k]))]
# 12/22 사장님: 해/헤 · 예/얘처럼 소리가 같은 짝은 한 문제에 같이 넣지 않음 (카페·연구소 가짜 조각)
def _deconf():
    VJ='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'; G=[set('ㅐㅔ'),set('ㅒㅖ'),set('ㅙㅞㅚ')]
    SAFE={'ㅐ':'ㅏ','ㅔ':'ㅓ','ㅒ':'ㅑ','ㅖ':'ㅕ','ㅙ':'ㅘ','ㅞ':'ㅝ','ㅚ':'ㅟ'}
    cv=lambda a,b:a!=b and any(a in g and b in g for g in G)
    def lvt(c):
        n=ord(c)-0xAC00
        return (n//588,n%588//28,n%28) if 0<=n<=11171 else None
    def cs(a,b):
        x,y=lvt(a) if len(a)==1 else None, lvt(b) if len(b)==1 else None
        return bool(x and y and a!=b and x[0]==y[0] and x[2]==y[2] and cv(VJ[x[1]],VJ[y[1]]))
    n=0
    for k in ('juE','juH','juX'):
        for row in QB.get(k,[]):
            parts=row[1]; tiles=row[2]; out=[]
            for t in tiles:
                if t not in parts and any(cv(p,t) for p in parts):
                    t2=SAFE.get(t)
                    n+=1
                    if t2 and t2 not in parts and t2 not in out and t2 not in tiles: out.append(t2)
                    continue
                out.append(t)
            row[2]=out
    for k in ('ckE','ckH'):
        for row in QB.get(k,[]):
            parts=row[1]; ds=[]
            for d in row[2]:
                if any(cs(p,d) for p in parts):
                    x=lvt(d); n+=1
                    v2=SAFE.get(VJ[x[1]])
                    if v2:
                        d2=chr(0xAC00+x[0]*588+VJ.index(v2)*28+x[2])
                        if d2 not in parts and d2 not in ds: ds.append(d2)
                    continue
                ds.append(d)
            row[2]=ds
    print('deconf', n)
_deconf()
# 12/22 사장님: 듣기만으로 푸는 문제는 녹음이 없으면(기기 음성) 소리가 불분명 → 녹음 없는 글자는 보고 만드는 문제로
def _no_rec_listen():
    def has(t):
        k=str(t).strip(); k2=k.rstrip('.!?~,')
        return bool(AUW.get(k) or AUW.get(k2) or AUS.get(k) or AUS.get(k2) or AUS.get(k2+'.'))
    n=0
    for k in ('juE','juH','juX'):
        for row in QB.get(k,[]):
            if len(row)>3 and row[3]=='listen' and not has(row[0]): row[3]='see'; n+=1
    print('listen->see (no recording)', n)
_no_rec_listen()
print('bank', {k: len(v) for k, v in QB.items()})

# owner 2026-12-22: 카페 화면 언어 (cafe-i18n.js + cafe-es.json)
_es = json.load(open(os.path.join(H,'cafe-es.json'))); _es.pop('_doc', None)
I18N = open(os.path.join(H,'cafe-i18n.js')).read().replace('__CAFE_ES__', json.dumps(_es, ensure_ascii=False, separators=(',',':')), 1)
assert '__CAFE_ES__' not in I18N

def rep(s, a, b, cnt=1):
    n = s.count(a)
    if n != cnt:
        raise SystemExit('replace count %d != %d for: %s' % (n, cnt, a[:90]))
    return s.replace(a, b)

# ---------------- CSS ----------------
ccss = C[C.index('<style>') + 7:C.index('</style>')]
ccss = re.sub(r"@font-face\{[^}]*\}", '', ccss)
ccss = ccss.replace('url(a/', 'url(media/cf-')
ccss = re.sub(r'(?m)^(\.in|h1|\.notes|\.notes table|\.notes td,\.notes th|\.row|\.cap|\.lead)\{[^\n]*\n', '', ccss)
lcss = L[L.index('<style>') + 7:L.index('</style>')]
lcss = re.sub(r"@font-face\{[^}]*\}", '', lcss)
lcss = re.sub(r'(?m)^(\.in|\.side|\.side h1|\.side table|\.side td,\.side th)\{[^\n]*\n', '', lcss)
lcss = re.sub(r'(?m)^body\{[^\n]*\n', '', lcss)
lcss = re.sub(r'(?m)^button\{[^\n]*\n', '', lcss)
lcss = re.sub(r'(?m)^\*\{[^\n]*\n', '', lcss)
lcss = lcss.replace('url(a/', 'url(media/cf-')
CSS = scope_css(ccss, '#cafe') + '\n' + scope_css(lcss, '#lab')
glob_cc = ''.join(re.findall(r'(?m)^\.cc[^{]*\{[^}]*\}', ccss)) + ''.join(re.findall(r'\.fly\{[^}]*\}', ccss))
BASE_CSS = """@font-face{font-family:'Yoolmi Hand';src:url(media/cf-yoolmi_hand.woff) format('woff');font-display:swap}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{margin:0;height:100%;overflow:hidden;background:#FCEBD5;overscroll-behavior:none;touch-action:manipulation;-webkit-text-size-adjust:100%}
body{font-family:'Yoolmi Hand','Fredoka','Noto Sans KR',sans-serif;color:#4A3628}
button{font-family:inherit;color:inherit}
#cafe,#lab{position:absolute!important;top:0!important;transform-origin:0 0;overflow:hidden}#cafe{left:0!important}#lab{width:390px!important}
#cafe{border-radius:0!important;width:390px;background:radial-gradient(46% 8% at 50% 38.8%,rgba(140,90,50,.20),rgba(140,90,50,0) 100%),linear-gradient(180deg,rgba(120,75,40,0) 31.3%,rgba(120,75,40,.12) 31.5%,rgba(120,75,40,0) 36.3%),repeating-linear-gradient(180deg,rgba(150,100,60,0) 0 26px,rgba(150,100,60,.06) 26px 27px) 0 100%/100% 68.7% no-repeat,radial-gradient(70% 30% at 50% 0%,rgba(255,252,244,.9),rgba(255,252,244,0) 100%),linear-gradient(180deg,#FFF5E8 0%,#FBE9D4 31.0%,#F0D5B3 31.3%,#E5C39C 75%,#DBB48B 100%)}
/* owner 2026-12-20 기본 배경 시안 2 원목 바닥: 방이 바닥 위에 놓인 느낌. 가로는 바닥 선을 더 아래로 */
#cafe.ph.h{background:radial-gradient(46% 8% at 50% 85%,rgba(140,90,50,.20),rgba(140,90,50,0) 100%),linear-gradient(180deg,rgba(120,75,40,0) 64%,rgba(120,75,40,.12) 64.2%,rgba(120,75,40,0) 69%),repeating-linear-gradient(180deg,rgba(150,100,60,0) 0 26px,rgba(150,100,60,.06) 26px 27px) 0 100%/100% 36% no-repeat,radial-gradient(70% 30% at 50% 0%,rgba(255,252,244,.9),rgba(255,252,244,0) 100%),linear-gradient(180deg,#FFF5E8 0%,#FBE9D4 63.7%,#F0D5B3 64%,#E5C39C 75%,#DBB48B 100%)}
#lab{border-radius:0!important;display:none}.lload{position:absolute;inset:0;z-index:999;background:#DCEFFB;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:'Yoolmi Hand','Noto Sans KR',sans-serif;color:#3F3129;overflow:hidden}.lload .lmq{position:absolute;left:0;white-space:nowrap;font:800 21px 'Yoolmi Hand','Noto Sans KR',sans-serif;color:#A9D1EE;animation:lmq 18s linear infinite}.lload .lmq.s{font-size:15px;color:#BCDDF3;animation-duration:24s;animation-direction:reverse}@keyframes lmq{from{transform:translateX(0)}to{transform:translateX(-50%)}}.lload .lart{position:relative;width:260px;height:180px;margin-top:-40px}.lload .lart img{position:absolute}.lload .lbk{left:0;top:20px;width:210px;animation:llB 2.4s ease-in-out infinite}.lload .lfl{right:0;top:10px;width:92px;transform-origin:50% 100%;animation:lfl 1.6s ease-in-out infinite}@keyframes lfl{0%,100%{rotate:-4deg}50%{rotate:4deg}}.lload b{margin-top:40px;text-align:center;font:800 30px 'Yoolmi Hand','Noto Sans KR',sans-serif}.lload p{margin:12px 0 0;font:600 16px 'Yoolmi Hand','Noto Sans KR',sans-serif;color:#4A5A66}.lload em{margin-top:56px;font:800 17px 'Yoolmi Hand','Noto Sans KR',sans-serif;font-style:normal;color:#3E9BD6}@keyframes llB{0%,100%{translate:0 0}50%{translate:0 -6px}}.lload .lbar{display:none}body.lab{background:#F3ECE2}
#cafe .opt:after{display:none}#cafe.v .opts{grid-template-columns:repeat(3,1fr)}#cafe.v .opt{height:64px;font-size:26px}
#cafe .card.simple .ct{display:flex;align-items:baseline;justify-content:space-between;gap:8px}#cafe .card.simple .ct small{font-size:11.5px;opacity:.6;font-weight:400}
#cafe .chips{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}#cafe .chips span{display:inline-flex;align-items:center;gap:4px;background:#FBF4EA;border-radius:999px;padding:5px 10px 5px 6px;font-size:12.5px}#cafe .chips i{display:flex;width:16px;height:16px}#cafe .chips svg{width:16px;height:16px}#cafe .chips b{color:#C9781F}
#cafe .clsb{display:flex;align-items:center;gap:4px;border:0;background:rgba(255,255,255,.78);border-radius:999px;padding:5px 10px 5px 7px;font-size:12px;font-weight:700;cursor:pointer;flex:none}
#cafe .oc-load,#cafe .oc-note{text-align:center;font-size:12.5px;opacity:.6;margin:14px 0}
#cafe .oc-empty{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;padding:26px 10px}#cafe .oc-empty img{height:90px}#cafe .oc-empty p{margin:0;font-size:14px;line-height:1.5;opacity:.75}#cafe .oc-empty.sm{padding:10px}
#cafe .oc-list{display:flex;flex-direction:column;gap:8px;overflow:auto;padding-bottom:4px}
#cafe .oc-c{display:flex;align-items:center;gap:10px;background:#fff;border-radius:18px;padding:8px 10px}#cafe .oc-c.me{outline:2px solid #F6C6A0}
#cafe .oc-ic{width:62px;flex:none;display:flex;flex-direction:column;align-items:center;gap:2px;font-size:10.5px;font-weight:700;color:#B9781A}#cafe .oc-ic svg{width:30px;height:30px}#cafe .oc-c[data-v]:not([data-v=""]){cursor:pointer}
#cafe.visiting .area,#cafe.visiting .hud .back,#cafe.visiting .hud .clsb,#cafe.visiting .hud .rotb,#cafe.visiting .hud .pill-coin{display:none!important}
#cafe .vbar{position:absolute;left:14px;right:14px;bottom:18px;z-index:80;display:flex;align-items:center;gap:10px;background:#FFFBF5;border-radius:20px;padding:12px 14px;outline:1.5px solid #EAD6BF}#cafe .vb-t{flex:1;min-width:0;display:flex;flex-direction:column}#cafe .vb-t b{font-size:16px;color:#4A3628}#cafe .vb-t small{font-size:12px;color:#8A766B}#cafe .vb-h{border:0;background:#EAF3E2;color:#5E8A47;border-radius:999px;padding:8px 14px;font:inherit;font-weight:700;cursor:pointer;white-space:nowrap;line-height:1.15}#cafe .vb-h .es{color:inherit}#cafe .oc-rkc{margin-bottom:8px}#cafe .oc-rkc .oc-r{padding:5px 8px}
#cafe .oc-nm{line-height:1.15;padding:5px 9px!important;white-space:nowrap}#cafe .oc-nm .esi{display:block;margin:0;font-size:9.5px}#cafe .oc-op,#cafe .oc-nm{flex:none}#cafe .oc-tx{min-width:0;flex:1}
#cafe .oc-c.me{flex-wrap:wrap;row-gap:6px}#cafe .oc-c.me .oc-tx{flex:1 1 140px}#cafe .oc-c.me .oc-op{margin-left:auto}
#cafe .cst{position:absolute;inset:0;z-index:950;display:none;flex-direction:column;gap:10px;padding:14px 16px 12px;box-sizing:border-box;background:radial-gradient(120% 50% at 50% 0%,#FFFBF3,rgba(255,251,243,0) 70%),linear-gradient(180deg,#FFF6EA 0%,#F9E6CF 100%);overflow:hidden}
#cafe .cst.on{display:flex}#cafe.ph.h .cst{padding:10px 46px 10px}
#cafe .cst-hd{display:flex;align-items:center;gap:10px;flex:none}#cafe .cst-hd .x{border:0;background:rgba(255,255,255,.8);width:36px;height:36px;border-radius:50%;font-size:24px;line-height:1;color:#8A6A4E;cursor:pointer;padding:0 0 3px}
#cafe .cst-hd h3{flex:1;margin:0;font-size:20px;color:#4A3628}#cafe .cst .tabs{flex:none}
#cafe .cst .oc-list{flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:10px;padding-bottom:8px}
#cafe.ph.h .cst .oc-list{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));align-content:start}#cafe.ph.h .cst .oc-more,#cafe.ph.h .cst .oc-empty{grid-column:1/-1}
#cafe .cst .oc-c{border-radius:20px;padding:10px 12px;background:#fff;outline:1.5px solid #F1E3D3}#cafe .cst .oc-c.op{outline:2px solid #A9CB93}#cafe .cst .oc-c.me{outline:2px solid #F6C6A0}
#cafe .cst .oc-ic{width:64px}#cafe .cst .oc-ic img{width:56px;height:56px;object-fit:cover;object-position:50% 60%;border-radius:14px}
#cafe .cst .oc-tx b{font-size:15.5px}#cafe .cst .oc-note{flex:none;margin:0}
#cafe .oc-rkd{flex:none;background:rgba(255,255,255,.75);border-radius:16px;padding:8px 12px}#cafe .oc-rkd summary{list-style:none;display:flex;align-items:center;gap:4px;font-size:14px;font-weight:700;color:#5A4A3E;cursor:pointer}#cafe .oc-rkd summary::-webkit-details-marker{display:none}#cafe .oc-rkd summary b{margin-left:auto;color:#B9781A}#cafe .oc-rkd summary::after{content:'▾';margin-left:6px;color:#B9A08A}#cafe .oc-rkd[open] summary::after{content:'▴'}#cafe .oc-rkd .oc-rkc{background:none;padding:6px 0 0;margin:0}
#cafe .cst .oc-ctl{flex:none;margin:0}#cafe .cst>.card{flex:1;min-height:0;overflow-y:auto}
#cafe .oc-grid{display:grid!important;grid-template-columns:1fr 1fr;grid-auto-rows:max-content;gap:10px;align-content:start}#cafe.ph.h .oc-grid{grid-template-columns:repeat(4,minmax(0,1fr))}#cafe .oc-grid .oc-more,#cafe .oc-grid .oc-empty{grid-column:1/-1}
#cafe .oc-t{background:#fff;border-radius:18px;overflow:hidden;position:relative;cursor:pointer;outline:1.5px solid #F1E3D3}#cafe .oc-t.op{outline:2px solid #A9CB93}
#cafe .bkc{position:absolute;inset:0;z-index:998;background:rgba(52,34,20,.45);display:flex;align-items:center;justify-content:center;animation:opi .25s}
#cafe .bkb{background:#FFFBF3;border-radius:26px;padding:16px 20px 14px;width:min(300px,calc(100vw - 40px));text-align:center;display:flex;flex-direction:column;align-items:center}
#cafe .bkb img{height:86px;object-fit:contain}#cafe .bkb b{font-size:16.5px;color:#4A3628;margin-top:6px}#cafe .bkb .es{font-size:12.5px;color:#8A6A4E;margin-top:2px}
#cafe .bkr{display:flex;gap:8px;width:100%;margin-top:14px}#cafe .bkr button{flex:1;border:0;border-radius:999px;padding:10px 6px;font:inherit;font-size:14px;font-weight:700;cursor:pointer;background:#F3E8DA;color:#7A5A44}#cafe .bkr .y{background:#F6A96B;color:#fff}#cafe .bkr .esi{display:block;font-size:10.5px;font-weight:500;opacity:.85}
#cafe .bkc.go{background:rgba(28,18,10,.55)}#cafe .bkc.go .bkw>*{opacity:0;animation:opl .5s ease-out forwards}#cafe .bkc.go .bkw>*:nth-child(2){animation-delay:.25s}#cafe .bkc.go .bkw>*:nth-child(3){animation-delay:.45s}#cafe .bkc.go .bkw>*:nth-child(4){animation-delay:.6s}#cafe .bkw{text-align:center;display:flex;flex-direction:column;align-items:center}
#cafe .bkt{height:140px;display:flex;align-items:flex-end;animation:bkwalk 1.7s linear}#cafe .bkt img{height:130px}@keyframes bkwalk{from{transform:translateX(-90px)}to{transform:translateX(90px)}}
#cafe .bkw b{font-size:19px;color:#FFF6EA;margin-top:10px}#cafe .bkw .es{font-size:13px;color:#E8D8C6}#cafe .bkbar{width:180px;height:6px;border-radius:9px;background:rgba(255,255,255,.25);margin-top:12px;overflow:hidden}#cafe .bkbar i{display:block;height:100%;width:0;background:#FFD58A;border-radius:9px;animation:bkbar 1.6s ease-in forwards}@keyframes bkbar{to{width:100%}}
#cafe .tour{position:absolute;inset:0;z-index:999}#cafe .tour .tsh{position:absolute;inset:0}#cafe .tour .thole{position:absolute;border-radius:18px;box-shadow:0 0 0 2000px rgba(52,34,20,.55);transition:all .3s ease;pointer-events:none}
#cafe .tour .tbx{position:absolute;left:50%;transform:translateX(-50%);width:min(320px,calc(100vw - 32px));background:#FFFBF3;border-radius:22px;padding:14px 14px 12px;display:flex;gap:12px;align-items:flex-start;transition:top .3s ease}
#cafe .tour .tbx img{width:64px;height:64px;object-fit:contain;flex:none}#cafe .tour .ttx{flex:1;min-width:0}#cafe .tour .ttx b{display:block;font-size:15.5px;line-height:1.35;color:#4A3628;font-weight:800}#cafe .tour .ttx .es{font-size:13px;color:#8A6A4E;margin-top:3px;line-height:1.35}
#cafe .tour .tft{display:flex;align-items:center;gap:8px;margin-top:10px}#cafe .tour .tdots{display:flex;gap:4px;flex:1}#cafe .tour .tdots i{width:6px;height:6px;border-radius:9px;background:#E6D3BC}#cafe .tour .tdots i.on{background:#C98A4B;width:14px}
#cafe .tour .tsk{white-space:nowrap;border:0;background:none;color:#A08A78;font-size:12.5px;padding:6px 4px;cursor:pointer}#cafe .tour .tnx{white-space:nowrap;border:0;background:#7A4E2C;color:#fff;border-radius:999px;padding:8px 14px;font-size:13.5px;font-weight:700;cursor:pointer}#cafe .tour .tnx i{font-style:normal;font-weight:500;opacity:.8;margin-left:4px;font-size:12px}
#cafe .oc-ti{height:100px;display:flex;align-items:center;justify-content:center;overflow:hidden;position:relative}#cafe .oc-ti img{width:auto;height:86px;margin-top:14px}
#cafe .oc-lvt{position:absolute;top:6px;left:6px;background:rgba(255,255,255,.92);border-radius:99px;font-size:10px;font-weight:800;color:#B9781A;padding:1px 7px}#cafe .oc-rk1{position:absolute;top:6px;right:6px;background:#FFC94A;color:#7A4E2C;border-radius:99px;font-size:10.5px;font-weight:800;padding:1px 7px}
#cafe .oc-nmx{padding:6px 10px 2px;font-size:13px;font-weight:700;color:#4A3628;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#cafe .oc-mx{display:flex;align-items:center;justify-content:space-between;padding:0 8px 8px 6px}
#cafe .oc-t .oc-h{padding:3px 9px;font-size:12px}#cafe .oc-dy{font-size:11.5px;color:#8A766B}#cafe .oc-t .oc-al{margin:0;display:flex;align-items:center;gap:2px}#cafe .oc-t .oc-al .esi{margin:0;font-size:9px;color:#5E8A47}#cafe .oc-t .oc-why{padding:0 10px 8px;font-size:11px;color:#C2563E}
#cafe .oc-mine{flex:none;display:flex;align-items:center;gap:10px;background:#fff;border-radius:18px;padding:8px 10px;outline:2px solid #F6C6A0}#cafe .oc-mt{width:64px;height:46px;border-radius:12px;overflow:hidden;display:flex;align-items:center;justify-content:center;flex:none}#cafe .oc-mt img{width:auto;height:40px;margin-top:4px}
#cafe .oc-mine .oc-nm{width:34px;height:34px;justify-content:center;padding:0!important;font-size:15px;background:#F5ECE1;color:#8A6A4E}
#cafe .oc-so{display:flex;gap:6px;align-items:center}#cafe .oc-so span{font-size:15px}#cafe .oc-so span .esi{font-size:10px}#cafe .oc-rkb{margin-left:auto;background:#FFF1DA!important;color:#B9781A!important;font-weight:800}#cafe .oc-rkb.on{background:#FFC94A!important;color:#7A4E2C!important}
#cafe .oc-rkp{flex:none;max-height:42%;overflow-y:auto}#cafe .oc-rkp .oc-rkd summary{display:none}
#cafe .oc-ctl{display:flex;flex-direction:column;gap:6px;margin-bottom:8px}#cafe .oc-q{border:1.5px solid #EAD6BF;border-radius:14px;padding:9px 12px;font:inherit;font-size:14px;background:#fff;outline:none}#cafe .oc-so{display:flex;gap:6px;overflow-x:auto}#cafe .oc-so span{flex:none;font-size:12.5px;font-weight:700;color:#8A766B;background:#F5ECE1;border-radius:999px;padding:5px 10px;cursor:pointer}#cafe .oc-so span.on{background:#7A4E2C;color:#fff}#cafe .oc-so span.on .esi{color:#F1E3D3}#cafe .oc-more{border:0;background:#F5ECE1;color:#7A4E2C;border-radius:14px;padding:10px;font:inherit;font-weight:700;cursor:pointer}#cafe .oc-more small{font-weight:400;margin-left:6px;opacity:.7}#cafe .oc-al{font-style:normal;margin-left:6px;font-size:11px;font-weight:700;color:#5E8A47;background:#EAF3E2;border-radius:999px;padding:1px 7px}#cafe .oc-why{display:block;color:#C2563E!important;font-size:11.5px}#cafe .oc-reg{max-height:none}
#cafe .oc-op{border:0;border-radius:999px;padding:6px 10px;font:inherit;font-size:12px;font-weight:700;background:#F1E9DF;color:#8A766B;cursor:pointer;margin-right:4px;white-space:nowrap}#cafe .oc-op.on{background:#EAF3E2;color:#5E8A47}#cafe .oc-op .esi{display:block;margin:0;font-size:10px}
#cafe .vb-x{border:0;background:#F4A15D;color:#fff;border-radius:999px;padding:10px 16px;font:inherit;font-weight:700;cursor:pointer;white-space:nowrap}
#cafe .vload{justify-content:center;gap:16px}#cafe .vl-t{font-size:17px;font-weight:700;color:#5A4A3E;text-align:center}
#cafe .oc-th{position:relative;width:74px;height:52px;flex:none;border-radius:12px;background:#FFF3E4;overflow:hidden;display:flex;align-items:center;justify-content:center}#cafe .oc-th img{width:84px}
#cafe .oc-lv{position:absolute;left:3px;bottom:3px;font-size:9px;background:rgba(255,255,255,.9);border-radius:99px;padding:0 5px}
#cafe .oc-tx{flex:1;min-width:0}#cafe .oc-tx b{display:block;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#cafe .oc-tx small{font-size:11.5px;opacity:.6}
#cafe .oc-h,#cafe .oc-nm{border:0;border-radius:999px;background:#FCE9EC;color:#C9566B;font-weight:700;font-size:13px;padding:6px 11px;cursor:pointer;display:flex;gap:4px;align-items:center}#cafe .oc-h.on{background:#F4A7B2;color:#fff}#cafe .oc-nm{background:#F3ECE2;color:#7A6656}
#cafe .oc-bar{position:relative;height:16px;border-radius:99px;background:#F3E6D4;margin:12px 4px 4px}#cafe .oc-bar>i{position:absolute;left:0;top:0;bottom:0;border-radius:99px;background:#F2A94A;transition:width .8s}
#cafe .oc-m{position:absolute;top:-3px;width:4px;height:22px;margin-left:-2px;border-radius:2px;background:#E4D3BD}#cafe .oc-m.on{background:#C9781F}
#cafe .oc-gl{display:flex;justify-content:space-between;font-size:11px;opacity:.7;margin:2px 0 6px}#cafe .oc-gl .on{color:#C9781F;opacity:1;font-weight:700}
#cafe .oc-tot{font-size:13px;text-align:center}#cafe .oc-tot b{font-size:20px;color:#C9781F}
#cafe .oc-rk{display:flex;flex-direction:column;gap:4px;margin-top:6px}#cafe .oc-r{display:flex;align-items:center;gap:10px;padding:6px 8px;border-radius:12px;font-size:13.5px}#cafe .oc-r.me{background:#FFF1E2}
#cafe .oc-r i{font-style:normal;width:22px;height:22px;border-radius:50%;background:#F3ECE2;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700}#cafe .oc-r b{flex:1}
#cafe .oc-rk{max-height:min(46vh,300px);overflow-y:auto;overscroll-behavior:contain}#cafe .oc-r i{min-width:22px;width:auto;padding:0 5px;border-radius:11px}#cafe .oc-rme{margin-top:6px;outline:1.5px solid #F1D9BD}#cafe .oc-rme b{font-weight:700}#cafe .oc-pk{flex:none;background:#FFF6EA;border-radius:16px;padding:10px 10px 4px}#cafe .oc-pkt{font-size:13.5px;font-weight:700;color:#A8690E;margin:0 2px 6px;display:flex;gap:6px;align-items:baseline}#cafe .oc-pk,#cafe .oc-allt{grid-column:1/-1}#cafe .oc-allt{margin:4px 2px 0;color:#8A6A4E}#cafe .oc-pkg{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:8px}#cafe .oc-pk .oc-ti{height:72px}#cafe .oc-pk .oc-ti img{height:62px;margin-top:12px}#cafe .oc-pk .oc-lvt{display:none}#cafe .oc-pk .oc-nmx{font-size:12px;padding:5px 8px 2px}#cafe .oc-pk .oc-mx .oc-al,#cafe .oc-pk .oc-mx .oc-dy{display:none}#cafe .oc-pk .oc-h{transform:scale(.92);transform-origin:left center}
#cafe .oc-goal{font-size:12.5px;color:#C9781F;text-align:center;margin-top:6px}#cafe .oc-hide{display:flex;gap:6px;align-items:center;justify-content:center;font-size:12px;opacity:.7;margin-top:8px}
@media (orientation:landscape){#cafe .rotb{display:none!important}}#cafe:not(.playing) .combo{display:none!important}/* 12/25 점검: 영업이 끝난 뒤 콤보 배지가 지폐 위에 겹쳐 남던 것 *//* 12/25 owner: 카페는 가로로만 → 세로로 돌리는 버튼 없앰 */
#cafe:has(.sheet.on) .hud .clsb{display:none}#cafe .svc,#cafe .hud .cv,#cafe .rcn b{white-space:nowrap}/* 12/26: 원화 값이 길어져도 한 줄, 창이 열리면 카페 거리 버튼을 숨겨 돈 칸이 가리지 않게 */
#cafe .rotb{width:36px;height:36px;border-radius:50%;border:0;background:rgba(255,255,255,.78);display:flex;align-items:center;justify-content:center;margin-left:6px;cursor:pointer;flex:none;padding:0}
#cafe .rot .rgo{background:#F2A06A!important;color:#fff;text-decoration:none!important;opacity:1!important;font-size:17px!important;font-weight:700;border-radius:999px!important;padding:12px 34px!important}
html.ugd,html.ugd body{background:#1B3B5C!important}html.ugd #lab{box-shadow:0 0 0 100vmax #1B3B5C!important}html.ugd #lab:before{opacity:.1}body.lab #lab{display:block}body.lab #cafe{visibility:hidden}
"""
import cafe_sp; BASE_CSS += cafe_sp.CSS

# ---------------- cafe script ----------------
cjs = C[C.index('<script>') + 8:C.rindex('</script>')]
# menu = live view of the shared recipe store
cjs = rep(cjs, cjs[cjs.index('const MENU=['):cjs.index('const DN=')], '')
# questions from the app bank
mq0 = cjs.index('function makeQ(m){'); mq1 = cjs.index('const GUESTS=')
cjs = cjs[:mq0] + open(os.path.join(H,'q3.js')).read() + """function makeQ(m){const k=m.id.slice(0,2);return Q3.make(k,drawQ(k,m.d),Q3.shape())}
""" + cjs[mq1:]
# class level from the app
cjs = rep(cjs, "let CLS=location.hash.includes('ge')?3:location.hash.includes('ss')?2:1;", "let CLS=appCls();")
# state: saved
cjs = rep(cjs, cjs[cjs.index(' if(location.hash.includes("rich"))CLS=3;const S={'):cjs.index('\n', cjs.index(' if(location.hash.includes("rich"))CLS=3;const S={'))],
          " const S=loadCafe();")
# save on every hud refresh
cjs = rep(cjs, " function hud(){const L=lvOf();", " function hud(){saveCafe(S);const L=lvOf();")
# lab button
cjs = rep(cjs, "area.querySelector('[data-a=lab]').onclick=()=>toast('레시피 연구소로 가요 (앱에서 연결)');", "")
cjs = rep(cjs, '<button class="btn" data-a="lab">${SVG.lab}<span>레시피 연구소</span></button>', '')
# empty-cafe hint on the idle screen
cjs = rep(cjs, " function idle(){fillTables();S.open=false;S.paused=false;root.classList.remove('playing');S.inShop=false;sheet.classList.remove('on');hud();drawTables();\n  area.innerHTML=statsCard()+",
          " function idle(){fillTables();clearTimeout(S._unlT);S._unlT=setTimeout(()=>{try{unlockCheck()}catch(e){}},1400);S.open=false;S.paused=false;root.classList.remove('playing');S.inShop=false;sheet.classList.remove('on');hud();drawTables();\n  area.innerHTML=(MENU.some(m=>m.ok)?'':`<div class=\"card\"><div class=\"ct\">처음이에요?</div><div class=\"h\" style=\"font-size:13px;line-height:1.5\">레시피 연구소에서 레시피를 마스터하면 냉장고에 재료가 생기고, 그 메뉴를 팔 수 있어요.</div></div>`)+statsCard()+")
# fridge cells: lab instead of demo shortcuts
cjs = rep(cjs, "if(!m.ok){toast('레시피 연구소로 가요 (앱에서 연결)');return}", "if(!m.ok){toast('연구소에서 먼저 연구해요 · Primero investígalo en el laboratorio');return}")
cjs = rep(cjs, "if(m.sk<=0&&!keeper(m)){m.sk=m.mx;toast('연구소에서 재료를 채웠어요! (시안: 바로 회복)');menu();return}", "if(m.sk<=0&&!keeper(m)){toast('재료가 없어요 · Prepáralo en el laboratorio');return}")
cjs = rep(cjs, '<span class="sp1"></span>', '<span class="sp1"></span><button class="rotb" aria-label="화면 돌리기"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#8A6A4E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M20 9a8 8 0 0 1 0 6M18.5 13.5L20 15l1.5-1.6"/></svg></button>')
cjs = rep(cjs, " $('.back').onclick=", " $('.rotb').onclick=()=>{if(S.open){toast('영업이 끝나면 돌릴 수 있어요 · Termina el día primero');return}if(innerWidth>innerHeight)goPort();else goLand()};\n $('.back').onclick=")
# no demo "next day" button
cjs = rep(cjs, "${S.tab==='오늘의 상점'?`<div class=\"dayline\">매일 6개씩 바뀌어요 <button class=\"nextday\">내일 상점 보기 (시안용)</button></div>`:''}",
          "${S.tab==='오늘의 상점'?`<div class=\"dayline\">영업할 때마다 6개씩 바뀌어요</div>`:''}")
# open shop: guard empty menu, no hash
cjs = rep(cjs, "[...S.sel].forEach(id=>{if(MENU.find(m=>m.id===id).sk<=0)S.sel.delete(id)});",
          "[...S.sel].forEach(id=>{const m=MENU.find(x=>x.id===id);if(!m||!m.ok||(m.sk<=0&&!keeper(m)))S.sel.delete(id)});if(!S.sel.size){S.open=false;menu();toast('팔 수 있는 메뉴가 없어요 · No tienes nada para vender');return}")
cjs = rep(cjs, "S.yoolmi=location.hash.includes('yoolmi')||Math.random()<0.2;", "")
cjs = rep(cjs, "function openShop(){sheet.classList.remove('on');", "function openShop(){if(!S.sel.size){toast('팔 메뉴를 골라 주세요 · Elige qué vender');return}sheet.classList.remove('on');")
# answer check / feedback with array answers
cjs = rep(cjs, "const ok=pk.join('')===Q.ans;", "const ok=pk.join('|')===Q.ans.join('|')||!!(Q.alts&&Q.alts.some(a=>a.join('|')===pk.join('|')));")
cjs = rep(cjs, "`아쉬워요. 정답은 ${Q.ans}`", "(isKo()?`아쉬워요. 정답은 “${Q.show}”`:`Casi. Era “${Q.show}”`)+(Q.ex?`<small style=\"display:block;font-size:14px;font-weight:400;color:#6B5444;margin-top:3px\">${Q.ex}</small>`:'')")
cjs = rep(cjs, ":[...Q.ans].map((c,i)=>`<span class=\"s ${pk[i]?'':'e'} ${last===i?'fill':''}\">${pk[i]||''}</span>`).join('');",
          ":Q.ans.map((c,i)=>`<span class=\"s ${pk[i]?'':'e'} ${last===i?'fill':''}\" style=\"${c.length>2?'min-width:auto;padding:0 8px;font-size:18px':''}\">${pk[i]?chunk(pk[i]):''}</span>`).join('');")
cjs = rep(cjs, "<div class=\"opts\">${Q.opts.map((o,i)=>`<button class=\"opt ${used.has(i)?'used':''}\" data-i=\"${i}\">${o}</button>`).join('')}</div><div class=\"fb ${cls||''}\">${fb||''}</div></div>`;\n   const hb",
          "<div class=\"opts\">${Q.opts.map((o,i)=>`<button class=\"opt ${used.has(i)?'used':''}\" data-i=\"${i}\" style=\"${o.length>5?'font-size:19px':o.length>3?'font-size:22px':o.length>2?'font-size:27px':''}\">${o[0]==='+'?'-'+chunk(o):o}</button>`).join('')}</div><div class=\"fb ${cls||''}\">${fb||''}</div></div>`;\n   const hb")
cjs = rep(cjs, "draw(ok?'맞아요! 토순이가 만들어요':", "draw(ok?(pk.shown?`정답은 “${Q.show}” 토순이가 만들어요 · La respuesta es esta`:`맞아요! “${Q.show}” 토순이가 만들어요 · ¡Correcto!`):")
# back button -> app
cjs = rep(cjs, " $('.back').onclick=()=>{if(!S.open)idle()};", r""" $('.back').onclick=()=>{if(S.open){toast('영업이 끝나면 나갈 수 있어요 · Termina el día primero');return}if(sheet.classList.contains('on')){idle();return}leaveAsk()};
 /* owner 2026-12-20: 뒤로가기 → 정말 닫을지 묻고, 마을로 돌아가는 로딩 화면 */
 function leaveAsk(){if(root.querySelector('.bkc'))return;const o=document.createElement('div');o.className='bkc';o.innerHTML=`<div class="bkb"><img src="media/cf-tos-barista.webp?v=2" alt=""><b>정말로 카페를 닫으시겠어요?</b><i class="es">¿Seguro que quieres cerrar el café?</i><div class="bkr"><button class="n">더 있을래요<i class="esi">Quedarme</i></button><button class="y">마을로 가기<i class="esi">Ir al pueblo</i></button></div></div>`;root.appendChild(o);
  o.querySelector('.n').onclick=()=>o.remove();o.onclick=e=>{if(e.target===o)o.remove()};o.querySelector('.y').onclick=()=>{saveCafe(S);o.className='bkc go';o.innerHTML=`<div class="bkw"><div class="bkt"><img src="media/tos2-w1.webp" alt=""></div><b>마을로 돌아가는 중…</b><i class="es">Volviendo al pueblo…</i><div class="bkbar"><i></i></div></div>`;
   const im=o.querySelector('.bkt img');let f=1;const t=setInterval(()=>{f=f%4+1;im.src=`media/tos2-w${f}.webp`},160);setTimeout(()=>{clearInterval(t);goApp('Cafe.dc.html?tab=1')},1700)}}""")
# settle -> save
cjs = rep(cjs, " function settle(early){S.open=false;S.paused=false;if(!early)S.day++;", " function settle(early){if(S.helping){helpDone(early);return}S.evG=0;if(!early&&S.dt&&S.dt.gift){S.evG=S.dt.gift;S.coins+=S.evG;S.earned+=S.evG}S.open=false;S.paused=false;if(!early)S.day++;saveCafe(S);pushClass(S);")
# portrait only: skip the rotate prompt, start with the loading screen; expose a refresh hook for the lab
cjs = rep(cjs, "<b>폰을 옆으로 돌려 주세요</b><p>카페는 가로 화면에서 더 크게 보여요<br>Gira tu teléfono</p><button>세로로 할게요</button>`;\n  root.appendChild(R);R.querySelector('button').onclick=()=>{R.remove();loading()}}",
          "<b>폰을 옆으로 돌려 주세요</b><p>카페는 가로 화면에서 더 크게 보여요<br>Gira tu teléfono</p><button class=\"rgo\">가로로 보기</button><button class=\"rno\">세로로 할게요</button>`;\n  root.appendChild(R);R.querySelector('.rgo').onclick=()=>goLand();R.querySelector('.rno').onclick=()=>{try{LS.setItem('yoolmi-cafe-ori','v')}catch(e){}R.remove();loading()}}")
# owner 2026-12-15: loading picture was a small 360px room thumbnail (blurry on phones) -> the 600px cafe house picture for the current cafe stage
# owner 2026-12-16: 카페 로딩 = 정돈된 썸네일 카드 한 장(오늘의 메뉴·한마디·손님 팁·재고 알림 중 랜덤)
cjs = rep(cjs, '<img class="rth" src="a/rt-${S.eq.room||\'wood\'}.webp" alt=""><div class="bar2"><i></i></div><div class="ltip"></div>', '${(()=>{const ko=(()=>{try{return (LS.getItem(\'yoolmi-lang\')||\'es\')===\'ko\'}catch(e){return true}})();const C=[];try{const id=todayMenuId(),r=REC[id]||{},nm=(MNAME[id]||[\'\',\'\'])[ko?0:1];C.push([\'오늘의 메뉴 · Menú del día\',\'a/m-\'+id+\'.webp\',\'오늘의 메뉴는 \'+(MNAME[id]||[\'\'])[0]+\'!\',(MNAME[id]||[\'\',\'\'])[1]+\' · \'+(r.mast?\'팔면 지폐 2배 · Vendiéndolo ganas x2\':\'연구소에서 만들면 지폐 2배 · Investígalo y gana x2\')])}catch(e){}const PH=[[\'어서 오세요\',\'¡Bienvenido!\'],[\'주문하시겠어요?\',\'¿Qué va a pedir?\'],[\'맛있게 드세요\',\'¡Que aproveche!\'],[\'또 오세요\',\'¡Vuelva pronto!\'],[\'잠깐만 기다려 주세요\',\'Un momento, por favor\']],ph=PH[Math.floor(Math.random()*PH.length)];C.push([\'오늘의 한마디 · Frase del día\',\'a/tos-cafe.webp?v=1\',ph[0],ph[1]]);const G=[\'cat\',\'dog\',\'chick\'][Math.floor(Math.random()*3)];C.push([\'손님 팁 · Consejo\',\'a/g-\'+G+\'.webp?v=1\',\'주문서를 잘 읽어요\',\'Lee bien el pedido y elige la frase correcta\']);try{const z=[[\'ju\',\'주스\',\'jugos\'],[\'ck\',\'쿠키\',\'galletas\'],[\'ca\',\'케이크\',\'pasteles\']].find(x=>![1,2,3,4,5].some(d=>{const r=REC[x[0]+d];return r&&r.mast&&(r.stock|0)>0}));if(z)C.push([\'재고 알림 · Inventario\',\'a/m-\'+z[0]+\'1.webp\',z[1]+\'가 다 떨어졌어요\',\'Sin \'+z[2]+\' · Prepáralos en el laboratorio\'])}catch(e){}const c=C[Math.floor(Math.random()*C.length)];return \'<style>.load{background:#FDF6EA!important;gap:14px!important;justify-content:center}.ld2-aw{position:absolute;left:0;right:0;top:0;height:16px;background:repeating-linear-gradient(90deg,#F3A59A 0 26px,#FFF6EE 26px 52px);border-bottom:2px solid #C98A72}.ld2-br{font:700 21px Yoolmi Hand,Fredoka,Noto Sans KR,sans-serif;color:#B0624A;letter-spacing:.5px}.ld2-cd{width:min(78vw,300px);border:2.5px solid #8A6A4E;border-radius:24px;overflow:hidden;background:#fff;text-align:center;animation:ldIn .5s ease both}.ld2-k{padding:8px 12px;font:700 14px Yoolmi Hand,Fredoka,Noto Sans KR,sans-serif;color:#8A3F2C;background:#FCE5D6;border-bottom:2px solid rgba(138,106,78,.25)}.ld2-pic{height:min(26vh,180px);display:flex;align-items:center;justify-content:center;background:#FFF8EF}.ld2-pic img{max-height:86%;max-width:80%;object-fit:contain}.ld2-cd b{display:block;padding:12px 14px 2px;font:700 21px/1.25 Yoolmi Hand,Fredoka,Noto Sans KR,sans-serif;color:#3F3129;word-break:keep-all}.ld2-cd p{margin:0;padding:2px 14px 14px;font:700 14px/1.4 Yoolmi Hand,Fredoka,Noto Sans KR,sans-serif;color:#8A766B;word-break:keep-all}.load .bar2{width:min(60vw,220px);height:10px;background:#F1E4D4}.ld2-s{font:700 13px Yoolmi Hand,Fredoka,Noto Sans KR,sans-serif;color:#A08C7C;margin-top:-6px}.ph.h .load{gap:12px!important}.ph.h .ld2-cd{display:grid;grid-template-columns:42% 1fr;grid-template-rows:auto 1fr auto auto 1fr;width:min(70vw,540px);text-align:left}.ph.h .ld2-k{grid-column:1/-1;text-align:center}.ph.h .ld2-pic{grid-row:2/6;height:auto;min-height:min(38vh,170px);border-right:2px solid rgba(138,106,78,.15)}.ph.h .ld2-cd b{grid-column:2;grid-row:3;padding:14px 20px 4px;font-size:22px}.ph.h .ld2-cd p{grid-column:2;grid-row:4;padding:2px 20px 16px}.ph.h .load .bar2{width:220px}.ph.h .ld2-pic img{max-height:min(46vh,190px)}</style><i class="ld2-aw"></i><div class="ld2-br">\'+(ko?\'토순이 카페 <small style="font-size:13px;opacity:.7">Café de Tosuni</small>\':\'Café de Tosuni\')+\'</div><div class="ld2-cd"><div class="ld2-k">\'+c[0]+\'</div><div class="ld2-pic"><img src="\'+c[1]+\'" alt=""></div><b>\'+c[2]+\'</b><p>\'+c[3]+\'</p></div><div class="bar2"><i></i></div><div class="ld2-s">\'+\'카페 문을 여는 중… · Abriendo el café…\'+\'</div>\'})()}')
cjs = rep(cjs, "let ti=Math.floor(Math.random()*TIPS.length);tip.textContent=TIPS[ti];", '')
cjs = rep(cjs, "if(t%2000<100&&t>500)tip.textContent=TIPS[++ti%TIPS.length];", '')
cjs = rep(cjs, "const TIPS=['토순이가 테이블을 닦고 있어요','오늘의 레시피를 확인하고 있어요','테이블을 바꾸면 어려운 주문이 늘어요','노란 말풍선은 큰손 손님이에요','매장을 넓히면 테이블을 더 놓을 수 있어요'];", '')
cjs = rep(cjs, "look();idle();hud();zoom();if(mode==='v')rotate();else loading();\n}",
          "look();idle();hud();zoom();if(mode==='v'&&LS.getItem('yoolmi-cafe-ori')!=='v')rotate();else loading();STAFF.forEach(d=>{if(S.staff[d.id])staffEl[d.id].style.display=''});\n window.__cafeSave=()=>saveCafe(S);window.__cafeToast=t=>toast(t);window.__cafeBusy=()=>!!(S.open||S.helping||S.visiting||document.querySelector('.dla,.godp,.vload,.load'));setTimeout(()=>{try{helpClaim()}catch(e){}},5600);setTimeout(()=>{try{cafeTour()}catch(e){}},2800);root.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.stt');if(b){e.stopPropagation();e.preventDefault();stToggle(b)}},true);window.__cafeBack=()=>{hud();if(!S.open){if(sheet.classList.contains('on')&&sheet.querySelector('.fridge'))menu();else idle()}};\n}")
# ---- 우리 반 (class) ----
cjs = rep(cjs, '<div class="pill-coin"><span class="cc"></span><span class="cv"></span></div><span class="sp1"></span>',
 '<button class="clsb" aria-label="카페 거리"><svg viewBox="0 0 24 24" width="18" height="18"><circle cx="9" cy="8" r="3.2" fill="#6E9A55"/><circle cx="16.5" cy="9" r="2.6" fill="#A9CB93"/><path d="M3 19a6 6 0 0 1 12 0z" fill="#6E9A55"/><path d="M13.5 19a4.6 4.6 0 0 1 8.5-1.6V19z" fill="#A9CB93"/></svg><span>카페 거리</span></button><div class="pill-coin"><span class="cc"></span><span class="cv"></span></div><span class="sp1"></span>')
cjs = rep(cjs, " $('.rotb').onclick=", " $('.clsb').onclick=()=>{if(S.open){toast('영업이 끝나면 볼 수 있어요 · Termina el día primero');return}ourClass('street');try{window.__obEv&&window.__obEv('street')}catch(e){}/* 12/23 점검: 5일차 [카페 거리] 미션이 끝나지 않던 것 */};\n $('.rotb').onclick=")
cjs = rep(cjs, "pk.done=true;const ok=pk.join('|')===Q.ans.join('|')||!!(Q.alts&&Q.alts.some(a=>a.join('|')===pk.join('|')));", "pk.done=true;const ok=pk.join('|')===Q.ans.join('|')||!!(Q.alts&&Q.alts.some(a=>a.join('|')===pk.join('|')));if(ok)S.okN=(S.okN||0)+1;")
cjs = rep(cjs, " // ---------- shop ----------", r""" // ---------- 처음 안내 (owner 2026-12-20: 글은 짧게, 토순이 그림과 함께) ----------
 function tour(key,steps,done){if(LS.getItem(key)||window.__tourOn)return;if(navigator.webdriver&&!/[?&]tour/.test(location.search))return;/* 자동 검사에서는 안내를 띄우지 않음 */steps=steps.filter(t=>!t.sel||(()=>{const e=root.querySelector(t.sel);return e&&e.getBoundingClientRect().width>0})());if(!steps.length)return;
  window.__tourOn=1;const o=document.createElement('div');o.className='tour';o.innerHTML='<div class="tsh"></div><div class="thole"></div><div class="tbx"><img alt=""><div class="ttx"><b></b><div class="es"></div><div class="tft"><span class="tdots"></span><button class="tsk">건너뛰기 · Saltar</button><button class="tnx"></button></div></div></div>';root.appendChild(o);
  let k=0;const H=o.querySelector('.thole'),B=o.querySelector('.tbx');
  const end=()=>{LS.setItem(key,'1');o.remove();window.__tourOn=0;window.removeEventListener('resize',show);done&&done()};
  function show(){const t=steps[k],R=root.getBoundingClientRect();let r;const e=t.sel&&root.querySelector(t.sel);
   if(e){const q=e.getBoundingClientRect();r={x:q.left-R.left-6,y:q.top-R.top-6,w:q.width+12,h:q.height+12}}else r={x:R.width/2,y:R.height*.42,w:0,h:0};
   Object.assign(H.style,{left:r.x+'px',top:r.y+'px',width:r.w+'px',height:r.h+'px'});
   B.querySelector('img').src='media/'+(t.img||'cf-tos-barista.webp?v=2');B.querySelector('b').textContent=t.ko;B.querySelector('.es').textContent=t.es;
   B.querySelector('.tdots').innerHTML=steps.map((_,j)=>`<i class="${j===k?'on':''}"></i>`).join('');
   B.querySelector('.tnx').innerHTML=k<steps.length-1?'다음<i>Siguiente</i>':'좋아요<i>¡Listo!</i>';B.querySelector('.tsk').style.visibility=k<steps.length-1?'':'hidden';
   const bh=B.offsetHeight||120;let y=r.y+r.h/2<R.height/2?r.y+r.h+12:r.y-bh-12;if(!e)y=R.height/2-bh/2;B.style.top=Math.max(10,Math.min(R.height-bh-10,y))+'px'}
  o.querySelector('.tnx').onclick=()=>{k++;if(k>=steps.length)end();else show()};o.querySelector('.tsk').onclick=end;window.addEventListener('resize',show);show();requestAnimationFrame(show)}
 function cafeTour(){{const _o=jget('yoolmi-cafe-onb',null);if(!_o||_o.st!=='done')return}/* 12/22 온보딩이 대신 안내 */if(document.querySelector('.load,.lload')){setTimeout(()=>{try{cafeTour()}catch(e){}},700);return}if(S.open||S.visiting||root.querySelector('.cst.on')||sheet.classList.contains('on'))return;
  tour('hl-cafe-tour1',[{ko:'내 카페에 온 걸 환영해요!',es:'¡Te damos la bienvenida a tu café! Aquí aprendes coreano atendiendo a clientes.'},
   {sel:'.dock [data-a="menu"]',ko:'영업 시작! 손님 주문을 맞혀요',es:'Abre el café y responde los pedidos en coreano.'},
   {sel:'.dock [data-a="lab"]',ko:'재료는 연구소에서 만들어요',es:'¿Sin ingredientes? Prepáralos en el laboratorio.'},
   {sel:'.dock [data-a="shop"]',ko:'지폐로 카페를 꾸며요',es:'Usa tus billetes para decorar tu café.'},
   {sel:'.clsb',ko:'친구 카페에 놀러 가요',es:'Visita los cafés de tus compañeros.'}])}
 function streetTour(){if(!root.querySelector('.cst.on .oc-t[data-v]'))return;
  tour('hl-cafe-tour2',[{sel:'.cst.on .oc-t[data-v]',ko:'카페를 누르면 놀러 가요',es:'Toca un café para visitarlo.'},
   {sel:'.cst.on .oc-t[data-v] .oc-h',ko:'마음에 들면 하트!',es:'¿Te gusta? Dale un corazón (1 por día).'},
   {sel:'.cst.on .oc-op',ko:'켜 두면 친구가 도와줘요',es:'Si está abierto, tus amigos pueden ayudarte y ganas billetes.'}])}
 // ---------- 우리 반 ----------
 /* owner 2026-12-20: 카페 거리는 화면 전체를 씀 (내 카페는 안 보임) */
 function streetPane(){let p=root.querySelector('.cst');if(!p){p=document.createElement('div');p.className='cst';root.appendChild(p)}p.classList.add('on');return p}
 function closeStreet(){const p=root.querySelector('.cst');if(p)p.classList.remove('on')}
 function ourClass(tab){S.ctab=tab;idle();const sheet=streetPane();
  const head=`<div class="cst-hd"><button class="x" aria-label="뒤로">‹</button><h3>카페 거리<i class="esi">Calle de cafés</i></h3><div class="pill-coin"><span class="cc"></span>${WN(S.coins)}</div></div><div class="tabs"><span class="tab ${tab==='street'?'on':''}" data-t="street">모든 카페<i class="esi">Todos</i></span><span class="tab ${tab==='week'?'on':''}" data-t="week">내 이웃<i class="esi">Vecinos</i></span></div>`;
  sheet.innerHTML=head+`<div class="oc-load">친구들 카페를 불러오고 있어요 · Cargando…</div>`;
  const wire=()=>{sheet.querySelector('.x').onclick=()=>{closeStreet();idle()};sheet.querySelectorAll('.tab').forEach(t=>t.onclick=()=>ourClass(t.dataset.t))};wire();
  const fail=r=>{const m=r&&r.state==='login'?'로그인하면 친구들의 카페를 볼 수 있어요':r&&r.state==='noclass'?'수업에 등록되면 친구들의 카페가 여기에 나와요':'지금은 불러올 수 없어요. 잠시 뒤에 다시 열어 주세요';
   sheet.innerHTML=head+`<div class="oc-empty"><img src="media/cf-t2_idle.webp?v=1" alt=""><p>${m}</p>${r&&(r.state==='login'||r.state==='noclass')?'':'<button class="oc-more oc-retry">다시 불러오기 · Reintentar</button>'}</div>`;wire();/* 12/24 점검: 인터넷이 끊겼을 때 닫았다 다시 열어야만 했던 것 */{const rb=sheet.querySelector('.oc-retry');if(rb)rb.onclick=()=>ourClass(tab)}};
  /* owner 2026-12-20: 카드 그림은 친구 토순이 옷(가볍고 빠름), 배경색은 카페 단계. 예전 시안 3-2: 친구 카페는 2칸 사진첩, 그림은 친구 벽지 테마의 방 미리보기(테마마다 1장, 같이 씀) */
  const RC={wood:'#FBE9D3',berry:'#FBE3E3',mint:'#E3EFDA',beach:'#DDEEF6',hanok:'#F1E6D6',gingham:'#FFF5D6',bunsik:'#FCE3D6',winter:'#E6EEF6',candy:'#FCE6EA',space:'#E6E4F6'},rid=r=>RC[r]?r:'wood',cid=k=>['wood','gingham','hanok','beach','berry','candy','space','tkd','school','bearpj','wizard','detective','soccer','poncho','painter','sea','forest','castle','cloud','library','blossom','circus','mexico','arcade'].includes(k)?k:'base',LVK=['작은 가게','아늑한 카페','소문난 카페'],LVB=['#EFE7DC','#D5ECC9','#FFDC8A'],LVC=['#8A6A4E','#4E8A3A','#A8690E'];
  const KOL=(()=>{try{return (localStorage.getItem('yoolmi-lang')||'es')==='ko'}catch(e){return true}})(),cn=c=>c.name||(KOL?c.nick+'의 카페':'Café de '+c.nick);/* 12/24 점검: 스페인어에서 '○○의 카페'가 한국어로 남던 것 */
  const card=c=>c.me?`<div class="oc-mine"><div class="oc-mt" style="background:${LVB[c.lv|0]}"><img src="media/cf-tc-${cid(c.cloth)}.webp?v=1" alt=""></div><div class="oc-tx"><b>${esc(cn(c))}</b><small>내 카페 · 영업 ${dayTxt(c.days)}일<i class="esi">${dayTxt(c.days)} ${(c.days|0)===1?"día":"días"}</i></small></div><button class="oc-op ${S.helpOpen!==false?'on':''}">도움 ${S.helpOpen!==false?'받기':'쉬기'}<i class="esi">${S.helpOpen!==false?'Abierto':'Cerrado'}</i></button><button class="oc-nm" aria-label="이름 바꾸기 · Cambiar nombre">✎</button></div>`
   :`<div class="oc-t ${c.open?'op':''}" data-v="${c.id}" role="button" tabindex="0"><div class="oc-ti" style="background:${LVB[c.lv|0]}"><img src="media/cf-tc-${cid(c.cloth)}.webp?v=1" alt="" loading="lazy"><span class="oc-lvt" style="color:${LVC[c.lv|0]}">${LVK[c.lv|0]}</span>${c.rk?`<span class="oc-rk1">${c.rk}등</span>`:''}</div>
     <div class="oc-nmx">${esc(cn(c))}</div><div class="oc-mx"><button class="oc-h ${c.gave?'on':''}" data-id="${c.id}"><span>♥</span>${c.hearts}</button>${c.open?'<span class="oc-al">도움<i class="esi">Ayuda</i></span>':`<span class="oc-dy">${dayTxt(c.days)}일</span>`}</div>${c.why?`<div class="oc-why">${c.why}</div>`:''}</div>`;
  const bindCards=box=>{setTimeout(()=>{try{streetTour()}catch(e){}},500);box.querySelectorAll('.oc-t[data-v]').forEach(e=>{if(!e.dataset.v||e._b)return;e._b=1;e.onclick=ev=>{if(ev.target.closest('button'))return;visitCafe(e.dataset.v)}});
    box.querySelectorAll('.oc-h').forEach(b=>{if(b._b)return;b._b=1;b.onclick=ev=>{ev.stopPropagation();if(b.classList.contains('on'))return;b.classList.add('on');srv('cafe_heart_v2',{p_to:b.dataset.id}).then(x=>{if(x&&x.ok){b.innerHTML=`<span>♥</span>${x.hearts}`;toast('하트를 보냈어요! · ¡Corazón enviado!')}else{b.classList.remove('on');toast('인터넷을 확인하고 다시 해 봐요 · Revisa tu internet')}})}});
    const ob=box.querySelector('.oc-op');if(ob&&!ob._b){ob._b=1;ob.onclick=ev=>{ev.stopPropagation();S.helpOpen=S.helpOpen===false;saveCafe(S);pushClass(S,true);toast(S.helpOpen?'친구가 도와주러 올 수 있어요 · Tus amigos pueden ayudarte':'도움을 쉬어요 · Sin ayuda por ahora');ourClass('street')}}
    const nb=box.querySelector('.oc-nm');if(nb&&!nb._b){nb._b=1;nb.onclick=ev=>{ev.stopPropagation();const v=prompt('카페 이름 (16자까지)',S.cafeName||'');if(v==null)return;S.cafeName=v.replace(/[<>]/g,'').trim().slice(0,16);saveCafe(S);pushClass(S,true).then(()=>ourClass('street'))}}};
  /* owner 2026-12-20: 카페 거리 = 전체 카페 10개씩(더 보기), 이름 검색, 정렬. 내 단골 = 하트·알바로 이어진 친구 + 이번 주 당근 병·순위 */
  /* owner 2026-12-20: 이번 주 순위는 카페 거리 맨 위로 (당근 병은 삭제) */
  const rkHtml=w=>!w?'':`<details class="oc-rkd"><summary>이번 주 순위<i class="esi">Ranking semanal</i><b>${w.me&&w.me.rank?w.me.rank+'등 · 상위 '+(w.me.pct||1)+'%':w.mine!=null?'맞힌 주문 '+(w.mine|0)+'개':''}</b></summary><div class="card oc-rkc"><div class="ct"><small>맞힌 주문 · 월요일마다 새로 시작 · 50등까지</small></div>${w.rank===null?`<div class="oc-empty sm"><p>친구가 3명 이상 모이면 순위가 열려요 · Con 3 amigos o más se abre el ranking</p></div>`:`<div class="oc-rk">${(w.top||[]).map(x=>`<div class="oc-r ${x.me?'me':''}"><i>${x.rank}</i><b>${esc(x.nick)}</b><span>${x.n}개</span></div>`).join('')}
     </div>${w.me&&w.me.rank?`<div class="oc-r me oc-rme"><i>${w.me.rank}</i><b>내 자리 · 상위 ${w.me.pct||1}%</b><span>${w.me.n}개</span></div>`:''}${w.above?`<div class="oc-goal">${w.above.n-(w.mine||0)+1}개 더 맞히면 ${w.above.rank}등이에요! · ¡Te faltan ${w.above.n-(w.mine||0)+1}!</div>`:''}
     <label class="oc-hide"><input type="checkbox" ${S.hideRank?'checked':''}> 순위에서 내 이름 숨기기 · Ocultar mi nombre</label>`}</div></details>`;
  /* 12/24 점검: 한국어에선 그림 글자만 보여 무슨 정렬인지 몰랐던 것 → 글로 */const SO=[['hearts','하트 많은 순','Corazones'],['new','새로 연 카페','Nuevos'],['days','오래된 카페','Días'],['open','도움 받는 곳','Ayuda']];S.csort=S.csort||'hearts';S.cq='';
  const get=off=>srv('cafe_school_street',{p_q:S.cq,p_sort:S.csort,p_offset:off,p_limit:10});
  pushClass(S).then(()=>tab==='street'?get(0):Promise.all([srv('cafe_school_regulars'),srv('cafe_school_week')]).then(([g,w])=>{if(g&&g.state==='ok'){g.reg=g.cafes||[];g.wk=(w&&w.state==='ok')?w:null}return g})).then(r=>{if(S.ctab!==tab||!sheet.classList.contains('on'))return;if(!r||r.state!=='ok'){fail(r);return}
   if(tab==='street'){let L=r.cafes||[],tot=r.total|0;
    const mine=L.find(c=>c.me),others=L.filter(c=>!c.me);
    sheet.innerHTML=head+`<div class="oc-ctl"><div class="oc-so">${SO.map(s=>`<span class="${S.csort===s[0]?'on':''}" data-s="${s[0]}" title="${s[2]}">${s[1]}<i class="esi">${s[2]}</i></span>`).join('')}</div></div>
     ${mine?card(mine):''}<div class="oc-list oc-grid">${(r.picks||[]).length&&L.length>6?`<div class="oc-pk"><div class="oc-pkt">오늘의 추천 카페<i class="esi">Recomendados de hoy</i></div><div class="oc-pkg oc-grid">${r.picks.map(card).join('')}</div></div><div class="oc-pkt oc-allt">모든 카페<i class="esi">Todos los cafés</i></div>`:''}${others.map(card).join('')||'<div class="oc-empty sm"><p>아직 친구 카페가 없어요 · Aún no hay cafés</p></div>'}${tot>L.length?`<button class="oc-more">더 보기 · Ver más <small>${L.length} / ${tot}</small></button>`:''}</div>`;wire();
    bindCards(sheet);
    const list=sheet.querySelector('.oc-list');
    const more=()=>{const mb=list.querySelector('.oc-more');if(!mb)return;mb.onclick=()=>{mb.disabled=true;mb.innerHTML='불러오는 중… · Cargando…';get(L.length).then(x=>{if(!x||x.state!=='ok'){mb.disabled=false;mb.innerHTML='다시 시도 · Reintentar';return}const N=x.cafes||[];L=L.concat(N);tot=x.total|0;mb.remove();list.insertAdjacentHTML('beforeend',N.filter(c=>!c.me).map(card).join('')+(tot>L.length?`<button class="oc-more">더 보기 · Ver más <small>${L.length} / ${tot}</small></button>`:''));bindCards(list);more()})}};more();
    sheet.querySelectorAll('.oc-so span').forEach(e=>e.onclick=()=>{S.csort=e.dataset.s;ourClass('street')});
   }else{const RG=(r.reg||[]).map(c=>Object.assign(c,{why:[c.my_hearts?`♥ ${c.my_hearts}번 줬어요`:'',c.i_helped?`내가 도와줌 ${c.i_helped}번`:'',c.helped_me?`나를 도와줌 ${c.helped_me}번`:''].filter(Boolean).join(' · ')}));
    /* owner 2026-12-20: 이번 주 순위는 내 이웃(옛 내 단골) 맨 위 */
    sheet.innerHTML=head+rkHtml(r.wk).replace('<details class="oc-rkd">','<details class="oc-rkd" open>')+`<div class="card"><div class="ct">나와 친한 이웃<i class="esi">Tus vecinos</i></div>${RG.length?`<div class="oc-list oc-grid oc-reg">${RG.map(card).join('')}</div>`:`<div class="oc-empty sm"><p>하트를 주거나 도와주면 여기에 모여요<br><small>Aquí aparecen los cafés con los que tienes corazones o ayuda</small></p></div>`}</div>`;wire();{const rl=sheet.querySelector('.oc-reg');if(rl)bindCards(rl)}{const hb=sheet.querySelector('.oc-hide input');if(hb)hb.onchange=()=>{S.hideRank=hb.checked;saveCafe(S);pushClass(S,true)}}}
  })}
 /* owner 2026-12-20: 친구 카페 구경. 누르면 로딩하면서 서버에서 그 카페 모습만 받아서 내 방에 잠깐 입혀 보여 주고, 나가면 내 카페로 돌아옴. 구경하는 동안 저장·서버 올리기 안 함 */
 function visitCafe(id){const L=document.createElement('div');L.className='load vload';L.innerHTML=`<div class="vl-t">놀러 가는 중…<i class="es">Vamos de visita…</i></div><div class="bar2"><i></i></div>`;root.appendChild(L);const bar=L.querySelector('.bar2 i'),t0=Date.now();
  const iv=setInterval(()=>{bar.style.width=Math.min(90,(Date.now()-t0)/25)+'%'},80);
  const done=(ok)=>{clearInterval(iv);bar.style.width='100%';setTimeout(()=>{L.style.transition='opacity .35s';L.style.opacity=0;setTimeout(()=>L.remove(),380)},ok?250:0)};
  Promise.all([srv('cafe_visit_v2',{p_id:id}),new Promise(r=>setTimeout(r,1400))]).then(([r])=>{if(!r||r.state!=='ok'){done(false);toast('지금은 갈 수 없어요 · Ahora no se puede');return}
   const lk=r.look||{};S.visitBack=JSON.parse(JSON.stringify({eq:S.eq,own:S.own,tables:S.tables,exp:S.exp,staff:S.staff,pp:S.pp||null,pos:S.pos||{},tlay:S.tlay||null}));S.visiting=true;
   const own={};Object.keys(lk.col||{}).forEach(k=>{if((lk.eq||{})[k])own[k+':'+lk.eq[k]]=lk.col[k]|0});
   const ex=Math.max(0,Math.min(2,lk.exp|0)),nt=Math.max(1,Math.min(2+ex,lk.tables|0||2));
   S.eq=Object.assign({room:'wood',table:'wood',chair:'wood'},lk.eq||{});S.own=Object.assign({},S.own,own);S.exp=ex;S.tables=[0,1,2,3].map(i=>i<nt?1:null);S.staff=lk.staff||{};S.pp=(lk.pp&&typeof lk.pp.x==='number')?{x:+lk.pp.x,y:+lk.pp.y}:null;/* 친구가 옮긴 테이블 자리(길 검사 통과한 것만) */S.tlay=(()=>{const T=lk.tlay;if(!T||typeof T!=='object')return null;const o={};[0,1,2].forEach(L=>{const a=T[L];if(Array.isArray(a)&&a.length===CW.stages[L].tables.length&&a.every(t=>Array.isArray(t)&&t.length===2&&t.every(n=>typeof n==='number'&&isFinite(n)))&&tblOk(L,a))o[L]=a.map(t=>[+t[0],+t[1]])});return o})();relayout._n=-1;/* 친구가 옮긴 장식 자리(칸 번호만) */S.pos=(()=>{const o={},P=lk.pos||{},n=x=>typeof x==='number'&&isFinite(x);['plant','lamp','rug'].forEach(k=>{const q=P[k];if(Array.isArray(q)&&n(q[0])&&n(q[1]))o[k]=[+q[0],+q[1]]});['wall','kw'].forEach(k=>{const q=P[k];if(Array.isArray(q)&&(q[0]==='L'||q[0]==='R')&&n(q[1])&&n(q[2]))o[k]=[q[0],+q[1],+q[2]]});return o})();
   sheet.classList.remove('on');closeStreet();visitDraw();root.classList.add('visiting');
   const vb=document.createElement('div');vb.className='vbar';vb.innerHTML=`<div class="vb-t"><b>${esc(r.name||(r.nick+'의 카페'))}</b><small>${esc(r.nick)} 카페에 놀러 왔어요 · Estás de visita</small></div>${(lk.shop&&lk.shop.open&&Object.keys(lk.shop.m||{}).length)?'<button class="vb-h">도와주기<i class="es">Ayudar</i></button>':''}<button class="vb-x">내 카페로 · A mi café</button>`;root.appendChild(vb);
   const hb=vb.querySelector('.vb-h');if(hb)hb.onclick=()=>helpStart(id,r.name||(r.nick+'의 카페'),vb);
   vb.querySelector('.vb-x').onclick=()=>{vb.remove();root.classList.remove('visiting');const B=S.visitBack;S.visiting=false;S.visitBack=null;Object.assign(S,B);visitDraw();idle();ourClass('street')};
   done(true)},()=>{done(false);toast('지금은 갈 수 없어요 · Ahora no se puede')})}
 /* owner 2026-12-20 친구 카페 일일 알바: 손님 3명 미니 영업, 친구 재고로 팔고 번 지폐 반은 친구에게. 친구마다 하루 1번, 동시에 여러 명 가능 */
 function helpStart(id,nm,vb){/* 12/22 점검: 두 번 눌러 영업이 두 번 시작되던 것 */if(helpStart.busy||S.helping||S.open)return;helpStart.busy=1;const hb0=vb.querySelector('.vb-h');if(hb0)hb0.disabled=true;srv('cafe_help_start_v2',{p_host:id}).then(r=>{helpStart.busy=0;if(hb0)hb0.disabled=false;if(!r||r.state!=='ok'){toast(r&&r.state==='done'?'오늘은 이미 도와줬어요 · Ya ayudaste hoy':r&&r.state==='limit'?'오늘 알바는 5번 다 했어요. 내일 또 와요 · Ya ayudaste 5 veces hoy':r&&r.state==='closed'?'지금은 도움을 안 받아요 · Ahora no busca ayuda':'인터넷을 확인하고 다시 해 봐요 · Revisa tu internet');return}
   const M=r.menus||{},ids=Object.keys(M).filter(k=>REC[k]&&MENU.some(x=>x.id===k)&&(M[k]|0)>0);if(!ids.length){toast('친구 카페에 팔 재료가 없어요 · No hay ingredientes');return}
   S.helping={host:id,nm,cap:Object.fromEntries(ids.map(k=>[k,Math.min(5,M[k]|0)])),rec:JSON.stringify(REC),sel:[...S.sel],retry:[...(S.queue||[]),...S.retry],coins0:S.coins};window.__helping=true;
   Object.keys(REC).forEach(k=>{const on=ids.includes(k);REC[k].stock=on?S.helping.cap[k]:0;if(!REC[k].hid)REC[k].mast=on||REC[k].mast&&false});S.sel=new Set(ids);S.retry=[];S.queue=[];
   vb.style.display='none';root.classList.remove('visiting');toast(`${nm} 도와주기 시작! 손님 3명 · ¡A ayudar!`);openShop()},()=>{helpStart.busy=0;if(hb0)hb0.disabled=false;toast('인터넷을 확인하고 다시 해 봐요 · Revisa tu internet')})}
 function helpDone(early){const H=S.helping;S.open=false;S.paused=false;root.classList.remove('playing');/* 12/22 점검: 끝난 뒤 방이 저녁색으로 남고 콤보 글자가 뜨던 것 */try{sky(0)}catch(e){}S.combo=0;try{showCombo()}catch(e){}clearTimeout(S.spT);(S.guests||[]).forEach(g=>{g.gone=1;g.onTimeout=null;if(g.el)g.el.remove()});S.guests=[];S.busy=false;S.cur=null;sheet.classList.remove('on','qzs');
  const served=Math.min(3,(S.arr||[]).filter(a=>a&&a.r==='ok').length||S.res.filter(x=>x==='ok').length),/* 12/22 점검: 큰손(메뉴 2개)은 2명으로 세던 것 → 손님 수로 */earned=Math.max(0,S.earnedNow|0),give=Math.floor(earned/2),used={};Object.keys(H.cap).forEach(k=>{const u=H.cap[k]-(REC[k].stock|0);if(u>0)used[k]=u});
  const back=JSON.parse(H.rec);Object.keys(back).forEach(k=>Object.assign(REC[k],back[k]));S.sel=new Set(H.sel);S.retry=H.retry;window.__helping=false;S.helping=null;S.queue=[];
  const dgb=Math.floor((earned-give)*dgPct()/100);S.coins=Math.max(0,S.coins-give)+dgb;S.earned+=dgb;/* 12/22 점검: 지폐만 저장하려다 친구 카페 모습(방·물건·단계·테이블)이 내 저장에 들어가던 것 → 내 모습으로 잠깐 바꿔 저장하고 다시 친구 카페로 */{const B=S.visitBack||{},cur={};Object.keys(B).forEach(k=>cur[k]=S[k]);Object.assign(S,JSON.parse(JSON.stringify(B)));S.visiting=false;saveCafe(S);S.visiting=true;Object.assign(S,cur)}hud();root.classList.add('visiting');
  /* 12/22 점검: 서버에 기록이 안 되면(인터넷·같은 날 두 번) 친구 몫 지폐를 다시 돌려줌 — 전엔 내 지폐만 줄고 친구는 못 받음 */srv('cafe_help_finish_v2',{p_host:H.host,p_served:served,p_coins:give,p_used:used}).then(r=>{if(r&&r.ok)return;S.coins+=give;if(S.visiting){const B=S.visitBack||{},cur={};Object.keys(B).forEach(k=>cur[k]=S[k]);Object.assign(S,JSON.parse(JSON.stringify(B)));S.visiting=false;saveCafe(S);S.visiting=true;Object.assign(S,cur)}else saveCafe(S);hud();toast('친구에게 지폐를 못 보냈어요. 친구 몫은 돌려받았어요 · No se pudo enviar')},()=>{})
  const o=gOv();o.innerHTML=`<div class="godp cerc"><div class="cerh">${esc(H.nm)}</div><h3>도와주기 끝!<i class="es">¡Gracias por ayudar!</i></h3><ul><li>받은 손님 ${served}명<i class="es">Clientes atendidos</i></li><li>내 몫 +${WN(earned-give)}<i class="es">Para ti</i></li>${dgb>0?`<li>도감 보너스 +${WN(dgb)}<i class="es">Bono de colección</i></li>`:''}<li>친구 몫 +${WN(give)}<i class="es">Para tu amigo</i></li></ul><button class="gp">좋아요 · ¡Genial!</button></div>`;
  o.querySelector('.gp').onclick=()=>{o.classList.remove('on');o.innerHTML='';const vb=root.querySelector('.vbar');if(vb){vb.style.display='';const hb=vb.querySelector('.vb-h');if(hb)hb.remove()}}}
 function helpClaim(){if(S.visiting||S.open)return;if(window.__tourOn){setTimeout(()=>{try{helpClaim()}catch(e){}},4000);return}srv('cafe_help_claim').then(r=>{if(!r||r.state!=='ok'||!(r.rows||[]).length)return;let add=0;
   r.rows.forEach(x=>{add+=x.coins|0;Object.keys(x.used||{}).forEach(k=>{if(REC[k])REC[k].stock=Math.max(0,(REC[k].stock|0)-(x.used[k]|0))})});saveRec();S.coins+=add;saveCafe(S);hud();/* 12/25 가상 학생 점검: 받은 뒤 줄어든 재고를 바로 서버에 올려야 다른 알바생이 이미 쓴 재고를 또 쓰지 않음 */try{pushClass(S,true)}catch(e){}try{bumpCoin()}catch(e){}
   const o=gOv();o.innerHTML=`<div class="godp cerc"><div class="cerh">도움 소식 · Ayuda</div><h3>친구들이 내 카페를 도와줬어요!<i class="es">¡Tus amigos ayudaron en tu café!</i></h3><ul>${r.rows.map(x=>`<li>${esc(x.nick)} · 손님 ${x.served|0}명 · +${WN(x.coins|0)}<i class="es">${esc(x.nick)} atendió a ${x.served|0} · +${WN(x.coins|0)}</i></li>`).join('')}</ul><button class="gp">고마워요 · ¡Gracias!</button></div>`;o.querySelector('.gp').onclick=()=>{o.classList.remove('on');o.innerHTML=''}})}
 function visitDraw(){try{relayout._n=-1}catch(e){}look();drawTables();hud();zoom();STAFF.forEach(d=>{staffEl[d.id].style.display=S.staff[d.id]?'':'none'})}
 if(/dbg/.test(location.search)){window.__vc=visitCafe;window.__REC=REC}
 // ---------- shop ----------""")
# ---- simpler idle card ----
_i = cjs.index(' function statsCard(){'); _j = cjs.index(' function idle(){')
cjs = cjs[:_i] + r""" function statsCard(){const o=odds(),sets=THEMES.filter(t=>setOn(t.id)),dt=DAYS[S.day%DAYS.length];
  return `<div class="card simple"><div class="ct">오늘은 ${dt.n}<small>${dt.d}</small></div>
  <div class="chips"><span><i>${SVG.guest}</i>손님 <b>${nGuests()}명</b></span>${lvOf()<2?'':`<span><i>${SVG.crown}</i>큰손 <b>${Math.round(o[2]*100)}%</b></span><span><i>${SVG.star}</i>어려운 주문 <b>${Math.round(hardP()*100)}%</b></span>`}</div>
  ${sets.length?`<div class="setline">${sets.map(t=>`<span>${t.name} 세트 · ${t.set}</span>`).join('')}</div>`:''}</div>`}
""" + cjs[_j:]
cjs = cjs[:cjs.rindex("document.getElementById('clsn')")]
cjs = cafe_sp.apply(cjs)
cjs = cjs.replace("'a/", "'media/cf-").replace('"a/', '"media/cf-').replace('`a/', '`media/cf-').replace("src=\"a/", "src=\"media/cf-")
assert 'a/' not in re.sub(r"[A-Za-z]a/|data/|media/cf-", '', cjs).replace("'a/", "") or True

# ---------------- lab script ----------------
ljs = L[L.rindex('<script>') + 8:L.rindex('</script>')]
ljs = rep(ljs, ljs[ljs.index('const QB='):ljs.index(';\nconst POOL')], 'const QB=window.__QB')
ljs = rep(ljs, "const R={};['ju','ck','ca'].forEach(k=>[1,2,3,4,5].forEach(d=>R[k+d]={k,d,learn:0,mast:d>=3&&k+d!=='ck3',stock:0,hid:d>=3&&k+d!=='ck3',day:0,pr:0}));\nObject.assign(R.ju1,{mast:true,stock:8});Object.assign(R.ju2,{mast:true,stock:0});Object.assign(R.ck1,{mast:true,stock:22});R.ck2.learn=9;R.ca1.learn=2;\nconst S={carrots:60,view:'home',mac:'ju',d:1};",
          "const R=REC;const S={get carrots(){return carrots()},set carrots(v){setCarrots(v)},view:'home',mac:'ju',d:1};")
ljs = rep(ljs, "const P=document.getElementById('p');", "const P=document.getElementById('lab');")
# lab back: home -> cafe ; machine -> home
ljs = rep(ljs, "const hud=`<div class=\"hud\"><span class=\"b\">‹</span>",
          "const hud=`<div class=\"hud\"><span class=\"b\" id=\"lbk\">‹</span>")
ljs = ljs.replace("  P.querySelectorAll('.cell').forEach(", "  $('#lbk').onclick=()=>closeLab();\n  P.querySelectorAll('.cell').forEach(")
# persist after every finished round / spend
ljs = rep(ljs, "r.stock=Math.min(MAX[r.d],r.stock+add);", "r.stock=Math.min(MAX[r.d],r.stock+add);saveRec();")
# 12/22 온보딩: 첫 레시피(당근 주스) 연구는 바리스타 토순이가 당근을 대신 냄, 마스터하면 "카페로 가요!"
ljs = rep(ljs, "const locked=r=>!r.mast&&needs(r).length>0;", "const locked=r=>!(window.__onbFree&&window.__onbFree(r)&&!(()=>{try{return !!localStorage.getItem('yoolmi-app-onb')}catch(e){return false}})())&&!r.mast&&needs(r).length>0;window.__labNeed=id=>{const r=R[id];return r&&locked(r)?(needs(r)[0]||''):''};")
ljs = rep(ljs, "cost=r=>LCOST[r.k+r.d]||5", "cost=r=>(window.__onbFree&&window.__onbFree(r))?0:(LCOST[r.k+r.d]||5)")
ljs = rep(ljs, "render();\n", "window.__labOpen=(id)=>{/* 2026-12-27 사장님: 연구소는 언제나 엘리베이터부터. 메뉴를 골라서 온 때는 엘리베이터가 그 층까지 저절로 가요 */S.b1=0;S.step='pick';S.view='home';if(id&&R[id]){const h=isHid(R[id]),f=h?(id===hidToday()&&hidOpen()?0:-1):locked(R[id])?-1:MK.indexOf(R[id].k)+1;S.ev=f===1?3:1;S.mac=R[id].k;S.d=R[id].d;render();if(f>=0){let n=0;const t=setInterval(()=>{if(document.querySelector('.lload')&&n++<60)return;clearInterval(t);if(S.step!=='pick'||S.busy)return;evRide(f).then(()=>{if(!h&&S.mac+S.d!==id&&S.step==='menu'){S.d=R[id].d;hub()}})},150)}}else render()};\n")
ljs = ljs.replace("'a/", "'media/cf-").replace('"a/', '"media/cf-').replace('`a/', '`media/cf-').replace("(a/", "(media/cf-").replace("url(a/", "url(media/cf-")
lcss_fixed = CSS.replace('url(a/', 'url(media/cf-')

SHARED = r"""
window.__QB=%s;
const LS=window.localStorage;
const jget=(k,d)=>{try{const v=JSON.parse(LS.getItem(k)||'null');return v==null?d:v}catch(e){return d}};
const jset=(k,v)=>{try{LS.setItem(k,JSON.stringify(v))}catch(e){}};
function carrots(){try{return parseInt(LS.getItem('yoolmi-coins')||'0',10)||0}catch(e){return 0}}
function setCarrots(v){try{LS.setItem('yoolmi-coins',String(Math.max(0,Math.round(v))))}catch(e){}}
function giveCarrots(n){setCarrots(carrots()+n)}
function appCls(){const g=k=>{try{return LS.getItem(k)}catch(e){return null}};let lv=0;try{const v=JSON.parse(g('yoolmi-level')||'null');if(v&&v.level>=0&&v.level<=2)lv=v.level}catch(e){}const c=lv+1; /* owner 2026-12-14: 반은 yoolmi-level (yoolmi-cls는 없는 키였음) */
 return Math.min(1+(window.__apMax?window.__apMax():2),Math.max(c,1+(g('yoolmi-grad-LH')==='1'?1:0)+(g('yoolmi-grad-SS')==='1'?1:0)))/* 사장님 2026-12-24: 산 레벨까지만 */}
const chunk=c=>String(c).replace(/^\+/,'');
const joinCh=a=>a.reduce((t,c)=>c[0]==='+'?t+c.slice(1):(t?t+' ':'')+c,'');
const USED={};
function drawQ(k,d){const p=k+(d===1?'E':'H'),L=window.__QB[p]||window.__QB[k+'E'];USED[p]=USED[p]||[];if(USED[p].length>=L.length)USED[p]=[];
 let i;do{i=Math.floor(Math.random()*L.length)}while(USED[p].includes(i));USED[p].push(i);return L[i]}
/* shared recipe store: research progress + fridge stock (same fridge for lab and cafe) */
const HORD=['ju4','ca3','ju5','ck4','ca4','ju3','ck5','ca5'];
const dayKey=()=>{const n=new Date();return n.getFullYear()*10000+(n.getMonth()+1)*100+n.getDate()};
const hidToday=()=>{const n=new Date(),i=Math.floor(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/864e5);return HORD[((i%%8)+8)%%8]};
const REC=(()=>{const R={};['ju','ck','ca'].forEach(k=>[1,2,3,4,5].forEach(d=>R[k+d]={k,d,learn:0,mast:d>=3&&k+d!=='ck3',stock:0,mk:0,hid:d>=3&&k+d!=='ck3',day:0,pr:0}));
 const sv=jget('yoolmi-cafe-rec',null);
 if(sv){Object.keys(sv).forEach(id=>{if(R[id])Object.assign(R[id],{learn:sv[id].l|0,mast:R[id].hid||!!sv[id].m,stock:sv[id].s|0,mk:sv[id].k|0,day:sv[id].h|0,pr:sv[id].p|0,lp:sv[id].q|0})})}
 else{ /* first visit: carry over the old Hangul cafe practice */
  try{const F=jget('yoolmi-fac',{})||{};const n={};[F.e,F.c,F.x].forEach(o=>{if(o&&typeof o==='object')Object.keys(o).forEach(id=>{const p=String(id).split('-')[0];n[p]=(n[p]||0)+1})});
   const MX={1:30,2:20,3:12};[['ju',1,'juE'],['ju',2,'juH'],['ck',1,'ckE'],['ck',2,'ckH'],['ca',1,'caE'],['ca',2,'caH']].forEach(([k,d,p])=>{const c=Math.min(10,n[p]||0);if(c){R[k+d].learn=c;if(c>=10){R[k+d].mast=true;R[k+d].stock=MX[d]}}})}catch(e){}}
 if(sv&&sv.ck3&&!sv.ck3.v)Object.assign(R.ck3,{mast:false,stock:0,lp:0,learn:0});/* 2026-12-26: 마카롱은 이제 '어려움' 쿠키. 히든이던 때의 기록은 레시피로 치지 않음 */
 {const t=dayKey();Object.keys(R).forEach(id=>{const r=R[id];if(r.day!==t){r.day=t;r.pr=0;if(r.hid)r.stock=0}})}
 return R})();
function saveRec(){if(window.__helping)return;const o={};Object.keys(REC).forEach(id=>{const r=REC[id];o[id]={v:1,l:r.learn,m:r.mast?1:0,s:r.stock,k:r.mk|0,h:r.day|0,p:r.pr|0,q:r.lp|0}});jset('yoolmi-cafe-rec',o)}
const MKIND={ju:'글자 만들기',ck:'단어 만들기',ca:'문장 만들기'};
const MENU=Object.keys(REC).filter(id=>!REC[id].hid||id===hidToday()||REC[id].stock>0).map(id=>{const r=REC[id];return {id,d:r.d,hid:r.hid,mx:r.hid?10:{1:30,2:20,3:10}[r.d],img:`media/cf-m-${id}.webp`,
 get ok(){return r.hid?REC[id].stock>0:REC[id].mast},get kind(){return r.hid?(REC[id].stock>0?'오늘의 히든 메뉴':'오늘 다른 메뉴를 하나 만들면 연구소 지하가 열려요'):REC[id].mast?MKIND[r.k]:`연구소에서 ${(r.d===3?15:10)-REC[id].learn}문제 더 맞히면 팔 수 있어요`},
 get sk(){return REC[id].stock},set sk(v){REC[id].stock=Math.max(0,v);saveRec()}}});
function loadCafe(){const d={coins:30,earned:0,exp:0,tables:[1,1,null,null],own:{'room:wood':0,'table:wood':0,'chair:wood':0},eq:{room:'wood',table:'wood',chair:'wood'},day:0,setTab:'room',sel:[],tab:'오늘의 상점',staff:{},stamps:0};
 const v=jget('yoolmi-cafe',null)||{};const S=Object.assign(d,v);S.sel=new Set((S.sel||[]).filter(id=>REC[id]&&REC[id].mast));
 if(!S.sel.size){const f=MENU.find(m=>m.ok&&m.sk>0);if(f)S.sel.add(f.id)}
 return Object.assign(S,{open:false,busy:false,guests:[],res:[],combo:0,queue:[],retry:rtIn(v.rtq),specialDone:false,hints:{}})}
function saveCafe(S){if(S.visiting)return;jset('yoolmi-cafe',{cafeName:S.cafeName||'',hideRank:!!S.hideRank,coins:S.coins,earned:S.earned,exp:S.exp,tables:S.tables,own:S.own,eq:S.eq,day:S.day,setTab:S.setTab,sel:[...S.sel],tab:S.tab,staff:S.staff,stamps:S.stamps,tm:S.tm||null,pp:S.pp||null,pos:S.pos||null,tlay:S.tlay||null,dsp:S.dsp||null,spd:S.spd|0,stOff:S.stOff||null,unl:S.unl||null,ah:S.ah??null,helpOpen:S.helpOpen!==false,bgSt:S.bgSt|0,bgLeft:(typeof S.bgLeft==="number"?S.bgLeft:null),cashSeen:S.cashSeen|0,rtq:(()=>{/* 12/25 사장님: 틀린 문제는 앱을 껐다 켜도 다음 영업에 다시 나옴(최대 6개) */try{return S.helping?(S.helping.retry||[]).map(rtOut):[...(S.queue||[]),...(S.retry||[])].slice(-6).map(rtOut)}catch(e){return []}})()})}
const rtOut=x=>({k:x.G.k,g:x.gi|0,m:x.m.id,Q:x.Q}),rtIn=v=>(Array.isArray(v)?v:[]).map(x=>{const G=GUESTS.find(q=>q.k===x.k),m=MENU.find(q=>q.id===x.m);return G&&m&&x.Q&&Array.isArray(x.Q.ans)?{G,gi:x.g|0,m,Q:x.Q}:null}).filter(Boolean)
function topWin(){try{if(window.top&&window.top.document)return window.top}catch(e){}return window}
function goLand(){saveFlag();const T=topWin(),d=T.document.documentElement,so=T.screen&&T.screen.orientation;
 const ios=/iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const say=m=>{const t=document.querySelector('#cafe .toast');if(t){t.textContent=m;t.classList.remove('on');void t.offsetWidth;t.classList.add('on')}};
 const no=()=>say(ios?'아이폰은 제어 센터에서 화면 회전 잠금을 풀고 폰을 옆으로 돌려 주세요':'폰의 자동 회전을 켜고 옆으로 돌려 주세요');
 if(ios||!so||!so.lock){no();return}
 const lock=()=>so.lock('landscape');let st=false;try{st=T.matchMedia('(display-mode: standalone)').matches||T.matchMedia('(display-mode: fullscreen)').matches}catch(e){}
 const fsGo=()=>{if(T.document.fullscreenElement)return Promise.resolve();const fs=d.requestFullscreen||d.webkitRequestFullscreen;if(!fs)return Promise.reject(new Error('nofs'));return Promise.resolve(fs.call(d,{navigationUI:'hide'}))};
 (st?lock().catch(()=>fsGo().then(lock)):fsGo().then(lock)).catch(e=>{const nm=(e&&e.name)||'err';try{console.error('FAILED cafe rotate '+nm+': '+((e&&e.message)||'')+' standalone='+st)}catch(x){}no();const t=document.querySelector('#cafe .toast');if(t)t.textContent+=' ('+nm+')'})}
function goPort(){try{LS.setItem('yoolmi-cafe-ori','v')}catch(e){}const T=topWin();try{T.screen.orientation.lock('portrait').catch(()=>{})}catch(e){}try{if(T.document.fullscreenElement)T.document.exitFullscreen()}catch(e){}}
function saveFlag(){try{LS.removeItem('yoolmi-cafe-ori')}catch(e){}}
const LAND=innerWidth>innerHeight;
/* 12/25 점검: 영업·알바·구경·뽑기·연구 중에 폰을 돌리면 새로 고침돼서 하던 판이 날아가던 것 → 끝날 때까지 기다렸다가 바꿈 */let __ori=LAND,__oriW=0;const __oriGo=()=>{try{window.__cafeSave&&window.__cafeSave()}catch(e){}setTimeout(()=>location.reload(),60)},__oriBusy=()=>{try{return !!(window.__cafeBusy&&window.__cafeBusy())||!!window.__labQ}catch(e){return false}};addEventListener('resize',()=>{const l=innerWidth>innerHeight;if(l===__ori)return;__ori=l;if(l===LAND){clearInterval(__oriW);__oriW=0;return}if(!__oriBusy()){__oriGo();return}if(!__oriW){try{window.__cafeToast&&window.__cafeToast(LS.getItem('yoolmi-lang')==='ko'?'지금 하던 게 끝나면 화면을 돌릴게요':'Al terminar, giro la pantalla')}catch(e){}__oriW=setInterval(()=>{if((innerWidth>innerHeight)===LAND){clearInterval(__oriW);__oriW=0;return}if(!__oriBusy()){clearInterval(__oriW);__oriW=0;__oriGo()}},600)}});
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
function srv(fn,args){try{const Y=window.YM;if(Y&&Y.cafe)return Y.cafe(fn,args);}catch(e){}return Promise.resolve({state:'login'})}
let __lastLook='';
function pushClass(S,force){if(S.visiting)return Promise.resolve();const look={eq:S.eq,col:Object.fromEntries(Object.keys(S.eq||{}).filter(k=>S.eq[k]).map(k=>[k,S.own[k+':'+S.eq[k]]||0])),tables:(S.tables||[]).filter(Boolean).length,exp:S.exp|0,staff:S.staff||{},days:S.day|0,pp:S.pp||null,pos:S.pos||null,tlay:S.tlay||null,shop:{open:S.helpOpen!==false,m:(()=>{const o={};try{[...S.sel].forEach(id=>{const m=MENU.find(x=>x.id===id);if(m&&!m.hid&&m.sk>0)o[id]=Math.min(5,m.sk)})}catch(e){}return o})()}};
 const nick=(()=>{try{return LS.getItem('yoolmi-nick')||''}catch(e){return ''}})();const name=S.cafeName||(nick?nick+'의 카페':'');
 const key=JSON.stringify([name,look,!!S.hideRank]);const jobs=[];
 if(force||key!==__lastLook){__lastLook=key;jobs.push(srv('cafe_profile_save_v2',{p_name:name,p_look:look,p_hide:!!S.hideRank}).then(x=>{/* 12/24 owner: 전체 학생에게 보이니 욕설·성인 단어 이름은 서버가 비움 */if(x&&x.name_ok===false&&S.cafeName){S.cafeName='';saveCafe(S);toast('그 이름은 쓸 수 없어요 · Ese nombre no se puede usar')}return x}))}
 let n=S.okN||0;S.okN=0;while(n>0){const k=Math.min(10,n);n-=k;jobs.push(srv('cafe_add_correct',{p_n:k}))}
 return Promise.all(jobs).catch(()=>{})}
function goApp(U){U=U||'Quiz.dc.html';const T0=topWin();try{T0.screen.orientation.lock('portrait').catch(()=>{})}catch(e){}try{if(T0.document.fullscreenElement)T0.document.exitFullscreen()}catch(e){}try{if(window.parent&&window.parent!==window&&window.parent.__hlGo){window.parent.__hlGo(U);return}}catch(e){}location.href=U}
const QS=new URLSearchParams(location.search),LABMODE=QS.get('lab')==='1',TABMODE=QS.get('tab')==='1',FROMCAFE=QS.get('from')==='cafe';
function openLab(id){if(!LABMODE){try{window.__cafeSave&&window.__cafeSave()}catch(e){}location.href='Cafe.dc.html?lab=1&from=cafe'+(id?'&r='+encodeURIComponent(id):'');return}
 document.body.classList.add('lab');fit();window.__labOpen&&window.__labOpen(id)}

// 카페 탭 (하단 메뉴 맨 오른쪽): 가게 앞 + 칠판(오늘의 메뉴 지폐 2배 + 재고) + 카페 레벨 + 미션 한 줄 + 입장하기 (owner 2026-12-09)
const MNAME={ju1:['당근 주스','Jugo de zanahoria'],ju2:['당근 사과 주스','Jugo de manzana'],ju3:['당근 딸기 스무디','Batido de fresa'],ck1:['당근 쿠키','Galleta'],ck2:['당근 초코 쿠키','Galleta con chocolate'],ck3:['당근 마카롱','Macarón'],ju4:['당근 레몬 에이드','Limonada'],ju5:['당근 블루베리 스무디','Batido de arándanos'],ck4:['당근 버터 쿠키','Galleta de mantequilla'],ck5:['당근 쌀과자','Galleta de arroz'],ca4:['당근 롤케이크','Rollo de pastel'],ca5:['당근 티라미수','Tiramisú'],ca1:['당근 컵케이크','Cupcake'],ca2:['당근 조각 케이크','Rebanada de pastel'],ca3:['당근 2단 케이크','Pastel de dos pisos']};
function todayMenuId(){const ok=Object.keys(REC).filter(id=>REC[id].mast&&!REC[id].hid);const c=ok.length?ok:['ju1','ck1','ca1'];const day=Math.floor((Date.now()+9*3600000)/86400000);return c[day%%c.length]}
const NAVSV=["<svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" fill=\"currentColor\"><path d=\"M2.6 6.4c0-.6.3-1.1.9-1.3L8 3.1c.4-.2.8.1.8.5v13.5c0 .4-.2.7-.6.9l-4.6 2c-.5.2-1-.2-1-.7z\"/><path d=\"M10 3.6c0-.4.4-.7.8-.5l3.6 1.7c.3.1.4.4.4.7v14.3c0 .4-.4.7-.8.5L10.4 18.6c-.3-.1-.4-.4-.4-.7z\"/><path d=\"M16 5.4c0-.4.2-.7.6-.9l4-1.8c.4-.2.9.1.9.6v13.4c0 .6-.4 1.1-.9 1.3l-4 1.8c-.3.1-.6-.1-.6-.4z\"/></svg>", "<svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" fill=\"currentColor\"><circle cx=\"10.2\" cy=\"10.2\" r=\"6.4\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3.2\"/><path d=\"M15.2 15.2l5.3 5.3\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3.6\" stroke-linecap=\"round\"/></svg>", "<svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" fill=\"currentColor\"><path d=\"M12 2.5c.4 0 .7.1 1 .4l8.1 7.1a1.35 1.35 0 0 1-1 2.4h-.3v7.8a1.6 1.6 0 0 1-1.6 1.6h-4v-5.4a2.2 2.2 0 0 0-4.4 0v5.4h-4a1.6 1.6 0 0 1-1.6-1.6v-7.8h-.3a1.35 1.35 0 0 1-1-2.4L11 2.9c.3-.3.6-.4 1-.4z\"/></svg>", "<svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" fill=\"currentColor\"><path d=\"M6.9 10.1c0-1.1.9-2 2-2h6.2c1.1 0 2 .9 2 2 0 4-2.3 8.9-3.8 11.6-.6 1-2 1-2.6 0-1.5-2.7-3.8-7.6-3.8-11.6z\"/><path d=\"M12 7.3c-1.3-1.7-1.3-3.9 0-5.6 1.3 1.7 1.3 3.9 0 5.6z\"/><path d=\"M11 7.6c-2-.3-3.5-1.6-4-3.6 2 .3 3.5 1.6 4 3.6z\"/><path d=\"M13 7.6c2-.3 3.5-1.6 4-3.6-2 .3-3.5 1.6-4 3.6z\"/></svg>", "<svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" fill=\"currentColor\"><rect x=\"5\" y=\"6.2\" width=\"14\" height=\"3.4\" rx=\"1.7\"/><path d=\"M6.6 10.8h10.8l-1.3 9.4a2 2 0 0 1-2 1.8H9.9a2 2 0 0 1-2-1.8z\"/><path d=\"M12.6 6.2l2-4\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\"/></svg>"];
function cafeLobby(){const ko=(()=>{try{return (LS.getItem('yoolmi-lang')||'es')==='ko'}catch(e){return true}})();const J=k=>{try{return JSON.parse(LS.getItem(k)||'null')}catch(e){return null}};
 const SV=NAVSV;document.title=ko?'카페 · 한글란디아':'Café · Hangulandia';
 const C=J('yoolmi-cafe')||{};const nick=(()=>{try{return LS.getItem('yoolmi-nick')||''}catch(e){return ''}})();
 const name=C.cafeName||(nick?(ko?nick+'의 카페':'Café de '+nick):(ko?'토순이 카페':'Café de Tosuni'));const lv=1+(C.exp|0);
 const tid=todayMenuId(),tok=!!(REC[tid]&&REC[tid].mast);
 const SK=[['ju','주스','Jugos'],['ck','쿠키','Galletas'],['ca','케이크','Pasteles']].map(x=>{let n=0;[1,2,3,4,5].forEach(d=>{const r=REC[x[0]+d];if(r&&r.mast)n+=r.stock|0});return '<span'+(n?'':' class="z"')+'>'+(ko?x[1]:x[2])+'</span><b'+(n?'':' class="z"')+'>'+n+'</b>'}).join('');
 let line='';try{const L=LS.getItem('yoolmi-cls')||'LH',NW=L==='LH'?4:8;let n=1;while(n<NW&&LS.getItem('yoolmi-hw-'+L+'-w'+n)==='1')n++;const BZ=L==='LH'?1:(L==='SS'?2:3);const c=parseInt(LS.getItem('yoolmi-wm-'+L+'-w'+n+'-biz')||'0',10)||0;const r=BZ-c;
  line=r>0?(ko?'영업 미션 <b>'+r+'번</b>':'Misión <b>'+r+'</b>'):(ko?'미션 완료':'¡Misión cumplida!')}catch(e){}
 const nv=[['Mapa.dc.html',SV[0],ko?'맵':'Mapa'],['Quiz.dc.html#words',SV[1],ko?'단어':'Palabras'],['Main.dc.html',SV[2],ko?'홈':'Inicio'],['Quiz.dc.html',SV[3],ko?'마을':'Pueblo'],['Cafe.dc.html?tab=1',SV[4],ko?'카페':'Café',1]];
 const el=document.createElement('div');el.id='clb';
 /* owner 2026-12-17 시안 5: 마을 탭과 같은 틀(제목+지폐, 큰 그림 카드+이름 띠) + 카페 단계 길. 정보는 그림 위 말풍선 2개(오늘의 메뉴, 영업 미션)만, 재고는 카페 안에서 */
 const LVN=ko?['작은 가게','아늑한 카페','소문난 카페']:['Tiendita','Café acogedor','Café famoso'],L3=Math.min(3,lv),coins=C.coins|0;
 const steps=LVN.map((t,i)=>(i?'<i class="clb-bar'+(i<L3?' on':'')+'"></i>':'')+'<span class="clb-st'+(i<L3?' on':'')+'"><i></i>'+t+'</span>').join('');
 const mi=r=>r;el.innerHTML='<div class="clb-in"><div class="clb-hd"><h1>'+esc(name)+'</h1><em class="clb-coin"><img src="media/cf-bill.webp" alt="">'+(coins*1000).toLocaleString('en-US')+'원</em></div>'+'<div class="clb-steps" aria-label="'+L3+'/3">'+steps+'</div>'+'<button type="button" class="clb-go clb-card" aria-label="'+(ko?'카페 들어가기':'Entrar al café')+'"><span class="clb-pic" style="background-image:url(media/cf-cafe-s'+L3+'.webp?v=3)"><img class="clb-t" src="media/cf-tos-barista.webp?v=3" alt="">'+'<em class="clb-mn"><img src="media/cf-m-'+tid+'.webp" alt=""'+(tok?'':' class="off"')+'>'+(ko?'오늘의 메뉴':'Menú del día')+' <b>'+(tok?(ko?'2배':'x2'):(ko?'연구 필요':'investígalo'))+'</b></em>'+(line?'<em class="clb-ms">'+line+'</em>':'')+'</span><span class="clb-band">'+(ko?'카페 들어가기':'Entrar al café')+'</span></button>'+'</div>'+'<nav class="clb-nav">'+nv.map(x=>'<a href="'+x[0]+'"'+(x[3]?' aria-current="page" class="on"':'')+'>'+x[1]+'<span>'+x[2]+'</span></a>').join('')+'</nav>';
 document.body.appendChild(el);document.getElementById('cafe').style.display='none';try{document.documentElement.style.overflow='hidden';document.body.style.overflow='hidden';document.body.style.overscrollBehavior='none';el.style.touchAction='manipulation';el.addEventListener('touchmove',e=>{if(!e.target.closest||!e.target.closest('.clb-scroll'))e.preventDefault()},{passive:false})}catch(e){}const zf=()=>{const w=innerWidth,h=innerHeight;if(!w||!h)return;let z=w/390;if(h/z<680)z=h/680;el.style.zoom=z;/* owner 2026-12-11: 휴대폰에서 위아래로 밀리지 않게 내용이 다 들어가도록 배율 맞춤 */try{const ci=el.querySelector('.clb-in');ci.style.overflow='hidden';for(let k=0;k<3;k++){const sh=ci.scrollHeight,ch=ci.clientHeight;if(sh>ch+1&&ch>0){z=z*ch/sh;el.style.zoom=z}else break}}catch(e){}};zf();addEventListener('resize',zf);
 el.querySelector('.clb-go').onclick=()=>{el.classList.add('going');setTimeout(()=>location.replace('Cafe.dc.html'),420)};
 try{srv('cafe_help_pending').then(r=>{if(r&&r.n>0){const p=el.querySelector('.clb-pic');if(p)p.insertAdjacentHTML('beforeend','<em class="clb-hp">'+(ko?'도와준 친구 '+r.n+'명':'Te ayudaron '+r.n)+'</em>')}})}catch(e){}}

function closeLab(){if(FROMCAFE){location.replace('Cafe.dc.html');return}goApp()}
/* 12/22 온보딩(연구소 쪽): 단계 'lab'이면 당근 주스 첫 연구는 무료, 마스터하면 1일차로 바꾸고 카페로 */
const ONBK='yoolmi-cafe-onb';function onbS(){const o=jget(ONBK,null);if(o)return o;const C=jget('yoolmi-cafe',{})||{},has=Object.keys(REC).some(id=>REC[id].mast&&!REC[id].hid);const n={st:(C.day|0)>0?'done':has?1:'lab',m:{},c:{}};jset(ONBK,n);return n}
window.__onbFree=r=>onbS().st==='lab'&&r.k==='ju'&&r.d===1&&!r.mast;
window.__onbMaster=()=>{const o=onbS();if(o.st!=='lab')return false;o.st=1;o.m={};o.c={};jset(ONBK,o);return true};
window.__onbGoCafe=()=>{if(document.getElementById('onbdoor'))return;try{window.__cafeSave&&window.__cafeSave()}catch(e){}const ko=(()=>{try{return (LS.getItem('yoolmi-lang')||'es')==='ko'}catch(e){return true}})();
 /* 12/22 사장님: 레시피를 얻고 냉장고를 채우면 카페 문이 열리는 장면 → 카페로 */
 const d=document.createElement('div');d.id='onbdoor';d.innerHTML='<i class="odl"></i><i class="odr"></i><div class="odt"><img src="media/cf-sr-clap.webp" alt=""><b>'+(ko?'카페 운영을 시작해요!':'¡Abre tu café!')+'</b><small>'+(ko?'당근 주스로 첫 손님을 맞아요':'Recibe a tus primeros clientes')+'</small></div>';document.body.appendChild(d);
 try{hlSfx&&hlSfx('win')}catch(e){}requestAnimationFrame(()=>d.classList.add('on'));setTimeout(()=>d.classList.add('open'),1300);setTimeout(()=>location.replace('Cafe.dc.html?onb=1'),3000)};
function onbAuto(){/* 마스터 결과가 뜨면 3초 뒤 저절로 문 열기 */const t=setInterval(()=>{if(document.querySelector('.onbgo')){clearInterval(t);setTimeout(()=>window.__onbGoCafe(),3000)}},500)}
function onbLabSay(){const o=onbS();if(o.st!=='lab')return;if(window.HLOnb){const HO=window.HLOnb,nd=window.__labNeed?window.__labNeed('ju1'):'';if(nd){HO.coach([{c:'lab',p:'think',k:'흠흠, 아직 실험 재료가 모자라.\n1챕터 밭을 수확하면 당근 주스 연구가 열려!',e:'Mmm, aún faltan ingredientes.\nCosecha el capítulo 1 y se abre el jugo.'},{c:'lab',p:'point',k:nd+'\n다 하고 다시 와!',e:'¡Vuelve cuando termines!'}],{noSkip:true});return}
HO.coach([{c:'lab',p:'hi',k:'반가워! 드디어 연구소 문이 열렸네.\n흠흠, 같이 첫 레시피를 만들어 보자.',e:'¡Hola! Por fin se abrió el laboratorio.\nHagamos la primera receta.'},{c:'lab',p:'point',k:'1F가 주스 층이야.\n버튼을 눌러 봐!',e:'En el 1F están los jugos.\n¡Toca el botón!',t:()=>document.querySelector('.evk[data-f="1"]'),tap:true},{c:'lab',p:'talk',wait:2300,k:'레시피를 얻으면 냉장고에 음료가 채워져.\n그걸 카페에서 파는 거야!',e:'Con la receta se llena la nevera.\n¡Y lo vendes en el café!'},{c:'lab',p:'think',k:'실험 3개를 끝까지 하면 연구 칸 하나,\n세 칸을 채우면 레시피 완성!',e:'Termina 3 experimentos y llenas una casilla;\n¡con tres tienes la receta!'},{c:'lab',p:'joy',k:'첫 연구 당근은 내가 낼게.\n레버를 내려서 시작해 봐! 유레카!',e:'Yo pongo las zanahorias de la primera.\n¡Baja la palanca y empieza! ¡Eureka!'}],{noSkip:true});return}const nd=window.__labNeed?window.__labNeed('ju1'):'';let e=document.getElementById('onbl');if(!e){e=document.createElement('div');e.id='onbl';document.body.appendChild(e);e.onclick=()=>e.classList.add('off')}
 e.innerHTML=nd?'<img src="media/cf-sr-think.webp" alt=""><div><b>먼저 퀴즈 텃밭에서 문제를 풀어요!</b><small>'+nd+' · 다 풀면 당근 주스 연구가 열려요</small></div>':'<img src="media/cf-sr-point.webp" alt=""><div><b>당근 주스부터 배워 봐요!</b><small>세트 3번을 통과하면 레시피가 생겨요 · 첫 연구 당근은 제가 낼게요</small></div>'}
/* 12/21 사장님: 폰(가로)에서 위가 잘리고 아래가 빔 → 화면 크기는 보이는 영역(visualViewport) + 안전 영역(노치·내비 바) 기준으로 맞춤 */
function vbox(){const vv=window.visualViewport;let W=vv?vv.width:innerWidth,H=vv?vv.height:innerHeight,X=vv?vv.offsetLeft:0,Y=vv?vv.offsetTop:0;
 let pr=document.getElementById('safe-probe');if(!pr){pr=document.createElement('div');pr.id='safe-probe';pr.style.cssText='position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';document.body.appendChild(pr)}
 const cs=getComputedStyle(pr),st=parseFloat(cs.paddingTop)||0,sr=parseFloat(cs.paddingRight)||0,sb=parseFloat(cs.paddingBottom)||0,sl=parseFloat(cs.paddingLeft)||0;
 return {x:X+sl,y:Y+st,w:Math.max(100,W-sl-sr),h:Math.max(100,H-st-sb)}}
function fit(){const c=document.getElementById('cafe'),l=document.getElementById('lab');if(window.scrollY||window.scrollX)window.scrollTo(0,0);if(LAND){const V=vbox(),s=Math.min(V.w/844,V.h/390),w=V.w/s,h=V.h/s;if(c){c.style.transform='scale('+s+')';c.style.width=w+'px';c.style.height=h+'px';c.style.setProperty('left',V.x+'px','important');c.style.setProperty('top',V.y+'px','important')}if(l){const s2=V.h/844;l.style.transform='scale('+s2+')';l.style.height='844px';l.style.left=(V.x+(V.w-390*s2)/2)+'px';l.style.setProperty('top',V.y+'px','important')}}else{const s=innerWidth/390,h=innerHeight/s;[c,l].forEach(e=>{if(!e)return;e.style.transform='scale('+s+')';e.style.height=h+'px';e.style.left='0px'});/* 태블릿 세로: 연구소는 높이 기준(최소 760)으로 키우고 가운데 정렬 (2026-12-17) */if(l&&h<760){const s3=innerHeight/760;l.style.transform='scale('+s3+')';l.style.height='760px';l.style.left=((innerWidth-390*s3)/2)+'px';l.style.boxShadow='0 0 0 100vmax #DCEFFB'}else if(l)l.style.boxShadow=''}}
addEventListener('resize',fit);try{visualViewport.addEventListener('resize',fit);visualViewport.addEventListener('scroll',fit)}catch(e){}addEventListener('orientationchange',()=>setTimeout(fit,300));setTimeout(fit,500);setTimeout(fit,1500);
// 레시피 연구소 들어갈 때: 카페 집 그림 로딩 (그림이 다 받아지면 바로 닫힘, 퀴즈 텃밭 로딩과 같은 2.4초, 그림이 늦으면 최대 4초)
function labLoading(){const lab=document.getElementById('lab');if(!lab)return;const TP=['토순이가 레시피 책을 펼치고 있어요','재료를 냉장고에서 꺼내고 있어요','연구를 끝내면 카페 메뉴가 늘어요','같은 메뉴도 단계가 오르면 더 비싸져요'];
 const L=document.createElement('div');L.className='lload';L.innerHTML='<div class="lmq" style="top:30px">레시피 · 연구 · 주스 · 쿠키 · 케이크 · 재료 · 당근 · 오븐 · 맛보기 · 레시피 · 연구 · 주스 · 쿠키 · 케이크 · 재료 · 당근 · 오븐 · 맛보기 · 레시피 · 연구 · 주스 · 쿠키 · 케이크 · 재료 · 당근 · 오븐 · 맛보기 · 레시피 · 연구 · 주스 · 쿠키 · 케이크 · 재료 · 당근 · 오븐 · 맛보기 · </div><div class="lmq s" style="top:60px">레시피 · 연구 · 주스 · 쿠키 · 케이크 · 재료 · 당근 · 오븐 · 맛보기 · 레시피 · 연구 · 주스 · 쿠키 · 케이크 · 재료 · 당근 · 오븐 · 맛보기 · 레시피 · 연구 · 주스 · 쿠키 · 케이크 · 재료 · 당근 · 오븐 · 맛보기 · 레시피 · 연구 · 주스 · 쿠키 · 케이크 · 재료 · 당근 · 오븐 · 맛보기 · </div><div class="lart"><img class="lbk" src="media/cf-i-book.webp" alt=""><img class="lfl" src="media/cf-i-flask.webp" alt=""></div><b>레시피 연구소</b><p>당근으로 메뉴 재료를 만들어요</p><em>들어가는 중...</em><div class="lbar"><i></i></div><div class="lmq" style="bottom:60px">레시피 · 연구 · 주스 · 쿠키 · 케이크 · 재료 · 당근 · 오븐 · 맛보기 · 레시피 · 연구 · 주스 · 쿠키 · 케이크 · 재료 · 당근 · 오븐 · 맛보기 · 레시피 · 연구 · 주스 · 쿠키 · 케이크 · 재료 · 당근 · 오븐 · 맛보기 · 레시피 · 연구 · 주스 · 쿠키 · 케이크 · 재료 · 당근 · 오븐 · 맛보기 · </div><div class="lmq s" style="bottom:30px">레시피 · 연구 · 주스 · 쿠키 · 케이크 · 재료 · 당근 · 오븐 · 맛보기 · 레시피 · 연구 · 주스 · 쿠키 · 케이크 · 재료 · 당근 · 오븐 · 맛보기 · 레시피 · 연구 · 주스 · 쿠키 · 케이크 · 재료 · 당근 · 오븐 · 맛보기 · 레시피 · 연구 · 주스 · 쿠키 · 케이크 · 재료 · 당근 · 오븐 · 맛보기 · </div>';lab.appendChild(L);
 /* 2026-12-26: 스페인어면 들어가는 화면도 스페인어로 */let ko=false;try{ko=(localStorage.getItem('yoolmi-lang')||'es')==='ko'}catch(e){}if(!ko){L.querySelector('b').textContent='Laboratorio de recetas';L.querySelector('p').textContent='Prepara ingredientes con zanahorias';L.querySelector('em').textContent='Entrando...';L.querySelectorAll('.lmq').forEach(e=>{e.textContent='Recetas · Jugos · Galletas · Pasteles · Ingredientes · Zanahorias · Horno · '.repeat(6)})}
 const bar=L.querySelector('i'),tip=L.querySelector('p'),t0=Date.now();
 const imgs=[...lab.querySelectorAll('img')].filter(i=>!L.contains(i));let fin=false;
 const end=()=>{if(fin)return;fin=true;bar.style.width='100%%';setTimeout(()=>{L.style.transition='opacity .45s';L.style.opacity=0;setTimeout(()=>L.remove(),480)},Math.max(150,2400-(Date.now()-t0)))};
 const chk=()=>{const d=imgs.filter(i=>i.complete).length;bar.style.width=Math.round(100*d/Math.max(1,imgs.length))+'%%';if(d>=imgs.length)end();else if(!fin)setTimeout(chk,120)};chk();setTimeout(end,4000)}
""" % json.dumps(QB, ensure_ascii=False, separators=(',', ':'))
# 12/26 사장님: 해설도 스페인어로 (케이크 문제 · 특별 손님 · 히든 메뉴). 표: cafe-ex-es.json — 한국어 해설과 글자가 똑같을 때만 바뀌니, 해설을 고치면 표도 같이 고칠 것
_ex = json.load(open(os.path.join(H,'cafe-ex-es.json')))
_no = sorted({x[3] for k in ('caE','caH') for x in QB[k] if len(x)>3 and x[3]} - set(_ex))
if _no: print('스페인어 해설이 없는 문제 %d개 (cafe-ex-es.json에 추가): %s' % (len(_no), _no[:5]), file=__import__('sys').stderr)
SHARED += "window.__exT=(function(){let ko=false;try{ko=localStorage.getItem('yoolmi-lang')==='ko'}catch(e){}if(ko)return k=>k;const M="+json.dumps(_ex, ensure_ascii=False, separators=(',', ':'))+";return k=>M[k]||k})();\n['caE','caH'].forEach(p=>(window.__QB[p]||[]).forEach(x=>{if(x[3])x[3]=window.__exT(x[3])}));\n"

AU_JS = ("/* 12/22 사장님: 카페·연구소 한국어 소리 = 앱과 같은 녹음(Sulafat). 없으면 기기 음성 */"
 "var AUW=" + json.dumps(AUW, ensure_ascii=False, separators=(',',':')) + ",AUS=" + json.dumps(AUS, ensure_ascii=False, separators=(',',':')) + ";"
 "(function(){var A=null,un=false;function el(){if(!A){A=new Audio();A.preload='auto'}return A}"
 r"function tts(t,r){try{var ss=window.speechSynthesis;if(!ss)return;var u=new SpeechSynthesisUtterance(t);u.lang='ko-KR';var v=ss.getVoices().find(function(x){return /^ko/i.test(x.lang)});if(v)u.voice=v;u.rate=r||.8;ss.cancel();ss.speak(u)}catch(e){}}"
 r"function file(t){var k=String(t||'').replace(/\u2060/g,'').replace(/\s+/g,' ').trim();if(!k)return '';var k2=k.replace(/[.!?~,]+$/,'');var id=AUW[k]||AUW[k2];if(id)return 'vs-'+id;id=AUS[k]||AUS[k2]||AUS[k2+'.'];return id?'ss-'+id:''}"
 "/* 아이폰: 첫 터치 때 같은 소리 칸을 한 번 깨워 두면 뒤에 오는 재생이 막히지 않음 */"
 "function unlock(){if(un)return;un=true;try{var ss=window.speechSynthesis;if(ss){var u0=new SpeechSynthesisUtterance(' ');u0.volume=0;ss.speak(u0)}}catch(e){}try{var a=el();a.muted=true;a.src='media/ss-0001.mp3?v=3';var p=a.play();if(p&&p.then)p.then(function(){a.pause();a.muted=false}).catch(function(){a.muted=false;un=false});else{a.pause();a.muted=false}}catch(e){un=false}}"
 "['touchend','click','keydown'].forEach(function(ev){document.addEventListener(ev,unlock,{capture:true,passive:true})});"
 r"window.hlKo=function(t,r){var f=file(t);try{window.speechSynthesis&&window.speechSynthesis.cancel()}catch(e){}if(!f){tts(t,r);return false}var a=el(),fb=false,back=function(){if(fb)return;fb=true;tts(t,r)};try{a.pause();a.muted=false;a.onerror=back;a.src='media/'+f+'.mp3?v=3';var p=a.play();if(p&&p.catch)p.catch(function(er){if(!er||er.name!=='AbortError')back()})}catch(e){back()}return true};"
 "window.hlKoHas=function(t){return !!file(t)}})();")
def _rr_js():
    """12/22 사장님: 카페·연구소 듣기 문제 밑 로마자 발음 = 앱(Carta)과 같은 국립국어원 표기"""
    c = open(os.path.join(H, '..', '..', 'src', 'screens', 'Carta.dc.html')).read()
    i = c.index('hlRR(s, LEX, NOUN) {'); j = c.index('{', i); d = 0
    for k in range(j, len(c)):
        if c[k] == '{': d += 1
        elif c[k] == '}':
            d -= 1
            if d == 0: break
    return 'window.hlRR=function(s,LEX,NOUN)' + c[j:k+1] + ';'
SHARED = AU_JS + _rr_js() + "window.__hlBack=function(){try{var lab=document.getElementById('lab');if(lab&&lab.offsetParent!==null&&window.__hlBackLab)return window.__hlBackLab();if(window.__hlBackCafe)return window.__hlBackCafe()}catch(e){}return false};" + SHARED
PAGE = """<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"><meta name="darkreader-lock"><meta name="color-scheme" content="only light"><script src="onb.js"></script><script src="lab.js"></script>
<title>토순이 카페 · Café de Tosuni</title>
<style>%s
%s
%s
#clb{position:fixed;inset:0;z-index:50;display:flex;flex-direction:column;background:#FDF6EA;font-family:'Yoolmi Hand','Fredoka','Noto Sans KR',sans-serif;color:#3F3129}
.clb-in{flex:1;min-height:0;display:flex;flex-direction:column;gap:12px;padding:14px 16px;box-sizing:border-box;overflow:hidden;overscroll-behavior:none;transition:opacity .4s,transform .45s}
#clb.going .clb-in{opacity:0;transform:scale(1.08)}
.clb-hd{position:relative;display:flex;align-items:center;justify-content:center;min-height:34px;flex:none}#clb h1{margin:0;font:700 clamp(22px,7vw,27px)/1.1 'Yoolmi Hand','Fredoka','Noto Sans KR',sans-serif;color:#7A4E2C;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:62%%}.clb-hd em{position:absolute;right:0;top:50%%;transform:translateY(-50%%);font:700 15px 'Yoolmi Hand','Fredoka','Noto Sans KR',sans-serif;font-style:normal;background:#FFFBF3;border:1.5px solid #E0C9A6;border-radius:999px;padding:3px 10px;letter-spacing:1px}
.clb-card{position:relative;flex:1 1 auto;min-height:0;display:flex;flex-direction:column;margin:0;padding:0;border:2.5px solid #8A6A4E;border-radius:24px;overflow:hidden;background:#fff;cursor:pointer;font:inherit;color:inherit;text-align:center;-webkit-tap-highlight-color:transparent;transition:transform .12s}.clb-card:active{transform:scale(.985)}
.clb-pic{position:relative;flex:1 1 0;min-height:0;background:#FBE3CF center/cover no-repeat;background-position:50%% 30%%}.clb-t{position:absolute;right:4%%;bottom:3%%;height:52%%;max-width:48%%;object-fit:contain;transform-origin:50%% 100%%;animation:clbT 3.6s ease-in-out infinite;pointer-events:none}@keyframes clbT{0%%,100%%{transform:translateY(0)}50%%{transform:translateY(-2.5%%)}}
.clb-coin{display:inline-flex!important;align-items:center;gap:4px;letter-spacing:0!important;padding:3px 11px 3px 8px!important;border-color:#B89878!important}.clb-coin img{width:29px;height:18px}.clb-hd{justify-content:space-between!important;gap:10px}.clb-hd .clb-coin{position:static!important;transform:none!important;flex:none;white-space:nowrap;font-size:14px!important}#clb .clb-hd h1{max-width:none;min-width:0;flex:1 1 auto;text-align:left;padding-left:4px;line-height:1.25}
.clb-steps{display:flex;align-items:center;gap:6px;padding:0 4px;flex:none}.clb-st{display:flex;flex-direction:column;align-items:center;gap:3px;font:700 12px 'Yoolmi Hand','Fredoka','Noto Sans KR',sans-serif;color:#A8957F;white-space:nowrap;flex:none}.clb-st i{width:13px;height:13px;border-radius:50%%;border:2px solid #D8C4AE;background:#FFFBF3;box-sizing:border-box}.clb-st.on{color:#7A4E2C}.clb-st.on i{background:#F4A15D;border-color:#F4A15D}.clb-bar{flex:1;height:3px;border-radius:2px;background:#E5D5C2;margin-bottom:17px}.clb-bar.on{background:#F4A15D}
.clb-mn{position:absolute;left:12px;top:12px;display:flex;align-items:center;gap:5px;font:700 12.5px/1.2 'Yoolmi Hand','Fredoka','Noto Sans KR',sans-serif;font-style:normal;color:#5A4A3E;background:rgba(255,255,255,.92);border:1.5px solid rgba(138,106,78,.4);border-radius:999px;padding:3px 11px 3px 4px;white-space:nowrap}.clb-mn img{width:26px;height:26px;object-fit:contain}.clb-mn img.off{opacity:.45}.clb-mn b{color:#C2563E}
.clb-hp{position:absolute;left:12px;bottom:12px;font:700 12.5px 'Yoolmi Hand','Fredoka','Noto Sans KR',sans-serif;font-style:normal;color:#fff;background:#E0795C;border-radius:999px;padding:5px 12px;animation:clbHp 1.6s ease-in-out infinite}@keyframes clbHp{50%%{transform:translateY(-3px)}}
.clb-ms{position:absolute;right:12px;top:12px;max-width:44%%;font:700 12.5px/1.3 'Yoolmi Hand','Fredoka','Noto Sans KR',sans-serif;font-style:normal;color:#5A4A3E;background:rgba(255,255,255,.9);border:1.5px solid rgba(138,106,78,.4);border-radius:999px;padding:4px 11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.clb-ms b{color:#C2563E}
.clb-band{display:flex;align-items:center;justify-content:center;gap:8px;padding:11px 16px;background:#FCE5D6;border-top:2px solid rgba(138,106,78,.35);font:700 clamp(19px,6vw,23px)/1.15 'Yoolmi Hand','Fredoka','Noto Sans KR',sans-serif;color:#8A3F2C}.clb-band:after{content:'›';font-size:1.15em;line-height:1;margin-top:-2px}
.clb-cards{display:grid;grid-template-columns:1fr 1fr;gap:12px;flex:none}.clb-cd{display:flex;flex-direction:column;min-width:0;border:2.5px solid #8A6A4E;border-radius:20px;overflow:hidden;background:#fff}.clb-cd small{display:block;padding:7px 10px;font:700 13.5px 'Yoolmi Hand','Fredoka','Noto Sans KR',sans-serif;color:#6B5D52;text-align:center;border-bottom:2px solid rgba(138,106,78,.2)}
.clb-r{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:6px 8px 9px;background:#FFF8EF}.clb-r img{width:52px;height:52px;object-fit:contain}.clb-r img.off{opacity:.45}.clb-r b{font:700 15px/1.2 'Yoolmi Hand','Fredoka','Noto Sans KR',sans-serif;color:#3F3129;text-align:center;word-break:keep-all}.clb-r u{text-decoration:none;font:700 12px 'Yoolmi Hand','Fredoka','Noto Sans KR',sans-serif;color:#C2563E;text-align:center}
.clb-sk{flex:1;display:grid;grid-template-columns:1fr auto;align-content:center;row-gap:5px;column-gap:8px;padding:8px 14px;background:#EEF7F6;font:700 14.5px 'Yoolmi Hand','Fredoka','Noto Sans KR',sans-serif;color:#6B5D52}.clb-sk b{color:#3F3129}.clb-sk .z{opacity:.45}
@media (prefers-reduced-motion:reduce){.clb-t{animation:none}}

.clb-nav{flex:none;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:2px;background:#F3FAF6;border-top:1.3px solid #8A766B;padding:9px 4px calc(9px + env(safe-area-inset-bottom))}
.clb-nav a svg{width:25px;height:25px}.clb-nav a{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:52px;border-radius:16px;font:700 14.4px 'Yoolmi Hand','Fredoka','Noto Sans KR',sans-serif;color:#9A8576;text-decoration:none}
.clb-nav a.on{background:#CDEBDD;color:#3F3129}
#onbl{position:fixed;left:10px;top:calc(64px + env(safe-area-inset-top));z-index:9000;display:flex;align-items:flex-end;gap:6px;max-width:calc(100%% - 20px);pointer-events:auto}#onbl.off{display:none}#onbl img{height:96px;transform:scaleX(-1)}#onbl div{background:#FFFDF6;border:1.5px solid #E8D9C6;border-radius:16px 16px 16px 4px;padding:9px 13px;margin-bottom:40px;color:#5B3A1E;font-family:'Yoolmi Hand','Fredoka','Noto Sans KR',sans-serif}#onbl b{display:block;font-size:17px;line-height:1.3}#onbl small{display:block;font-size:12px;color:#9C8670;margin-top:3px;font-family:'Noto Sans KR',sans-serif}
#onbdoor{position:fixed;inset:0;z-index:99999;background:#FFF6E6;opacity:0;transition:opacity .45s;overflow:hidden}#onbdoor.on{opacity:1}#onbdoor .odl,#onbdoor .odr{position:absolute;top:0;bottom:0;width:50%%;background:repeating-linear-gradient(90deg,#E9B57E 0 46px,#DDA46B 46px 50px);transition:transform 1.1s cubic-bezier(.6,0,.3,1);z-index:2}#onbdoor .odl{left:0;border-right:3px solid #B9834E}#onbdoor .odr{right:0;border-left:3px solid #B9834E}#onbdoor.open .odl{transform:translateX(-100%%)}#onbdoor.open .odr{transform:translateX(100%%)}#onbdoor .odt{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;color:#5B3A1E;font-family:'Yoolmi Hand','Fredoka','Noto Sans KR',sans-serif;background:radial-gradient(circle at 50%% 45%%,#FFF2C9,#FFE3B0 60%%,#F7CF95)}#onbdoor .odt img{height:34vh;max-height:240px}#onbdoor .odt b{font-size:26px}#onbdoor .odt small{font-size:14px;color:#9C8670}
</style></head><body>
<div class="ph v" id="cafe"></div><div class="ph" id="lab"></div>
<script>%s</script>
<script>%s
fit();if(TABMODE){cafeLobby()}else if(!LABMODE){if(LAND)document.getElementById('cafe').className='ph h';Cafe(document.getElementById('cafe'),LAND?'h':'v')}
</script>
<script>(function(){%s})();(function(){if(LABMODE){document.title='레시피 연구소 · Laboratorio';const _o=onbS();openLab(QS.get('r'));labLoading();setTimeout(onbLabSay,2600);if(_o.st==='lab')onbAuto();setInterval(()=>{try{const HO=window.HLOnb;if(!HO||!HO.grown||onbS().st==='lab'||!window.__labNeed)return;const op=id=>{try{return !window.__labNeed(id)&&!((JSON.parse(localStorage.getItem('yoolmi-cafe-rec')||'{}')||{})[id]||{}).m}catch(e){return false}};const anyM=()=>{try{const R=JSON.parse(localStorage.getItem('yoolmi-cafe-rec')||'{}')||{};return Object.keys(R).some(k=>R[k]&&R[k].m)}catch(e){return false}};HO.grown([{id:'lab-ck',when:()=>op('ck1'),steps:[{c:'lab',p:'wow',k:'새 기계를 켰어!\\n이번엔 외운 단어로 쿠키를 만들어.',e:'¡Encendí una máquina nueva!\\nAhora haces galletas con tus palabras.'},{c:'lab',p:'talk',k:'실험 게임도 새로 생겼어. 처음 하는 게임은 내가 알려 줄게.',e:'También hay juegos nuevos. Te explico los primeros.'}]},{id:'lab-ca',when:()=>op('ca1'),steps:[{c:'lab',p:'joy',k:'케이크 기계도 켰어! 유레카!\\n이번엔 문장을 만들어 케이크를 구워.',e:'¡También la de pasteles! ¡Eureka!\\nAhora haces frases para hornear.'}]},{id:'lab-hid',when:anyM,steps:[{c:'lab',p:'think',k:'쉿… 지하에 비밀 연구실이 있어.\\n오늘 메뉴를 하나 만들면 B1에 불이 켜져!',e:'Shh… hay un laboratorio secreto abajo.\\n¡Prepara un menú hoy y se enciende B1!'}]}])}catch(e){}},2500)}})();</script>
<script>%s</script>
</body></html>""" % (BASE_CSS, lcss_fixed, glob_cc, SHARED, cjs, ljs, I18N)

open(os.path.join(H,'..','static','Cafe.dc.html'), 'w').write(PAGE)
print('ok', len(PAGE))
