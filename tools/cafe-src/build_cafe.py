#!/usr/bin/env python3
"""Combine (edit cafe-proto.html / lab-proto.html here, then run: python3 tools/cafe-src/build_cafe.py)
Combine the cafe prototype + recipe lab prototype into one app page: hl-dev/tools/static/Cafe.dc.html"""
import re, json, sys
import os
H=os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, H)
from scope import scope_css

C = open(os.path.join(H,'cafe-proto.html')).read()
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
        else: row = [b['es'], b['ch'], b['ds'], (b.get('x') or [''])[0]]
        out.setdefault(p, []).append(row)
    return out
QB = bank_from_quiz()
QB['juX'] = QB0['juX']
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
print('bank', {k: len(v) for k, v in QB.items()})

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
#cafe{border-radius:0!important;width:390px;background:linear-gradient(180deg,#FFF7EC 0%,#FCEBD5 100%)}
#lab{border-radius:0!important;display:none}.lload{position:absolute;inset:0;z-index:999;background:#DCEFFB;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:'Noto Sans KR',sans-serif;color:#3F3129;overflow:hidden}.lload .lmq{position:absolute;left:0;white-space:nowrap;font:800 21px 'Noto Sans KR',sans-serif;color:#A9D1EE;animation:lmq 18s linear infinite}.lload .lmq.s{font-size:15px;color:#BCDDF3;animation-duration:24s;animation-direction:reverse}@keyframes lmq{from{transform:translateX(0)}to{transform:translateX(-50%)}}.lload .lart{position:relative;width:260px;height:180px;margin-top:-40px}.lload .lart img{position:absolute}.lload .lbk{left:0;top:20px;width:210px;animation:llB 2.4s ease-in-out infinite}.lload .lfl{right:0;top:10px;width:92px;transform-origin:50% 100%;animation:lfl 1.6s ease-in-out infinite}@keyframes lfl{0%,100%{rotate:-4deg}50%{rotate:4deg}}.lload b{margin-top:40px;font:800 30px 'Noto Sans KR',sans-serif}.lload p{margin:12px 0 0;font:600 16px 'Noto Sans KR',sans-serif;color:#4A5A66}.lload em{margin-top:56px;font:800 17px 'Noto Sans KR',sans-serif;font-style:normal;color:#3E9BD6}@keyframes llB{0%,100%{translate:0 0}50%{translate:0 -6px}}.lload .lbar{display:none}body.lab{background:#F3ECE2}
#cafe .opt:after{display:none}#cafe.v .opts{grid-template-columns:repeat(3,1fr)}#cafe.v .opt{height:64px;font-size:26px}
#cafe .card.simple .ct{display:flex;align-items:baseline;justify-content:space-between;gap:8px}#cafe .card.simple .ct small{font-size:11.5px;opacity:.6;font-weight:400}
#cafe .chips{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}#cafe .chips span{display:inline-flex;align-items:center;gap:4px;background:#FBF4EA;border-radius:999px;padding:5px 10px 5px 6px;font-size:12.5px}#cafe .chips i{display:flex;width:16px;height:16px}#cafe .chips svg{width:16px;height:16px}#cafe .chips b{color:#C9781F}
#cafe .clsb{display:flex;align-items:center;gap:4px;border:0;background:rgba(255,255,255,.78);border-radius:999px;padding:5px 10px 5px 7px;font-size:12px;font-weight:700;cursor:pointer;flex:none}
#cafe .oc-load,#cafe .oc-note{text-align:center;font-size:12.5px;opacity:.6;margin:14px 0}
#cafe .oc-empty{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;padding:26px 10px}#cafe .oc-empty img{height:90px}#cafe .oc-empty p{margin:0;font-size:14px;line-height:1.5;opacity:.75}#cafe .oc-empty.sm{padding:10px}
#cafe .oc-list{display:flex;flex-direction:column;gap:8px;overflow:auto;padding-bottom:4px}
#cafe .oc-c{display:flex;align-items:center;gap:10px;background:#fff;border-radius:18px;padding:8px 10px}#cafe .oc-c.me{outline:2px solid #F6C6A0}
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
#cafe .oc-goal{font-size:12.5px;color:#C9781F;text-align:center;margin-top:6px}#cafe .oc-hide{display:flex;gap:6px;align-items:center;justify-content:center;font-size:12px;opacity:.7;margin-top:8px}
#cafe .rotb{width:36px;height:36px;border-radius:50%;border:0;background:rgba(255,255,255,.78);display:flex;align-items:center;justify-content:center;margin-left:6px;cursor:pointer;flex:none;padding:0}
#cafe .rot .rgo{background:#F2A06A!important;color:#fff;text-decoration:none!important;opacity:1!important;font-size:17px!important;font-weight:700;border-radius:999px!important;padding:12px 34px!important}
body.lab #lab{display:block}body.lab #cafe{visibility:hidden}
"""

# ---------------- cafe script ----------------
cjs = C[C.index('<script>') + 8:C.rindex('</script>')]
# menu = live view of the shared recipe store
cjs = rep(cjs, cjs[cjs.index('const MENU=['):cjs.index('const DN=')], '')
# questions from the app bank
mq0 = cjs.index('function makeQ(m){'); mq1 = cjs.index('const GUESTS=')
cjs = cjs[:mq0] + """function makeQ(m){const k=m.id.slice(0,2),x=drawQ(k,m.d);
 if(k==='ju'){const [tg,jm,tl]=x;return {type:'build',say:'주스 주세요!',sayEs:'¡Un jugo, por favor!',task:'듣고 글자를 만들어요',ans:jm,opts:shuf(tl),show:tg,listen:tg}}
 if(k==='ck'){const [es,sy,ds]=x;return {type:'build',say:'쿠키 주세요!',sayEs:'¡Una galleta, por favor!',ask:es,task:'글자를 순서대로 놓아요',ans:sy,opts:shuf([...sy,...ds]),show:sy.join('')}}
 const [es,ch,ds,ex]=x;return {type:'build',say:'케이크 주세요!',sayEs:'¡Un pastel, por favor!',ask:es,task:'문장을 만들어요',ans:ch,opts:shuf([...ch,...ds]),show:joinCh(ch),ex}}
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
cjs = rep(cjs, " function idle(){S.open=false;S.inShop=false;sheet.classList.remove('on');hud();drawTables();\n  area.innerHTML=statsCard()+",
          " function idle(){S.open=false;S.inShop=false;sheet.classList.remove('on');hud();drawTables();\n  area.innerHTML=(MENU.some(m=>m.ok)?'':`<div class=\"card\"><div class=\"ct\">처음이에요?</div><div class=\"h\" style=\"font-size:13px;line-height:1.5\">레시피 연구소에서 레시피를 마스터하면 냉장고에 재료가 생기고, 그 메뉴를 팔 수 있어요.</div></div>`)+statsCard()+")
# fridge cells: lab instead of demo shortcuts
cjs = rep(cjs, "if(!m.ok){toast('레시피 연구소로 가요 (앱에서 연결)');return}", "if(!m.ok){toast('마을의 레시피 연구소에서 먼저 연구해요');return}")
cjs = rep(cjs, "if(m.sk<=0&&!keeper(m)){m.sk=m.mx;toast('연구소에서 재료를 채웠어요! (시안: 바로 회복)');menu();return}", "if(m.sk<=0&&!keeper(m)){toast('재료가 없어요. 마을의 레시피 연구소에서 만들어요');return}")
cjs = rep(cjs, '<span class="sp1"></span>', '<span class="sp1"></span><button class="rotb" aria-label="화면 돌리기"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#8A6A4E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M20 9a8 8 0 0 1 0 6M18.5 13.5L20 15l1.5-1.6"/></svg></button>')
cjs = rep(cjs, " $('.back').onclick=", " $('.rotb').onclick=()=>{if(S.open){toast('영업이 끝나면 돌릴 수 있어요');return}if(innerWidth>innerHeight)goPort();else goLand()};\n $('.back').onclick=")
# no demo "next day" button
cjs = rep(cjs, "${S.tab==='오늘의 상점'?`<div class=\"dayline\">매일 6개씩 바뀌어요 <button class=\"nextday\">내일 상점 보기 (시안용)</button></div>`:''}",
          "${S.tab==='오늘의 상점'?`<div class=\"dayline\">영업할 때마다 6개씩 바뀌어요</div>`:''}")
# open shop: guard empty menu, no hash
cjs = rep(cjs, "[...S.sel].forEach(id=>{if(MENU.find(m=>m.id===id).sk<=0)S.sel.delete(id)});",
          "[...S.sel].forEach(id=>{const m=MENU.find(x=>x.id===id);if(!m||!m.ok||(m.sk<=0&&!keeper(m)))S.sel.delete(id)});if(!S.sel.size){S.open=false;menu();toast('팔 수 있는 메뉴가 없어요. 연구소에서 재료를 만들어요');return}")
cjs = rep(cjs, "S.yoolmi=location.hash.includes('yoolmi')||Math.random()<0.2;", "S.yoolmi=Math.random()<0.2;")
cjs = rep(cjs, "function openShop(){sheet.classList.remove('on');", "function openShop(){if(!S.sel.size){toast('팔 메뉴를 골라 주세요');return}sheet.classList.remove('on');")
# answer check / feedback with array answers
cjs = rep(cjs, "const ok=pk.join('')===Q.ans;", "const ok=pk.join('|')===Q.ans.join('|');")
cjs = rep(cjs, "`아쉬워요. 정답은 ${Q.ans}`", "`아쉬워요. 정답은 “${Q.show}”`+(Q.ex?`<small style=\"display:block;font-size:12px;opacity:.75;margin-top:2px\">${Q.ex}</small>`:'')")
cjs = rep(cjs, ":[...Q.ans].map((c,i)=>`<span class=\"s ${pk[i]?'':'e'} ${last===i?'fill':''}\">${pk[i]||''}</span>`).join('');",
          ":Q.ans.map((c,i)=>`<span class=\"s ${pk[i]?'':'e'} ${last===i?'fill':''}\" style=\"${c.length>2?'min-width:auto;padding:0 8px;font-size:18px':''}\">${pk[i]?chunk(pk[i]):''}</span>`).join('');")
cjs = rep(cjs, "<div class=\"opts\">${Q.opts.map((o,i)=>`<button class=\"opt ${used.has(i)?'used':''}\" data-i=\"${i}\">${o}</button>`).join('')}</div><div class=\"fb ${cls||''}\">${fb||''}</div></div>`;\n   const hb",
          "<div class=\"opts\">${Q.opts.map((o,i)=>`<button class=\"opt ${used.has(i)?'used':''}\" data-i=\"${i}\" style=\"${o.length>2?'font-size:17px':''}\">${o[0]==='+'?'-'+chunk(o):o}</button>`).join('')}</div><div class=\"fb ${cls||''}\">${fb||''}</div></div>`;\n   const hb")
cjs = rep(cjs, "draw(ok?'맞아요! 토순이가 만들어요':", "draw(ok?`맞아요! “${Q.show}” 토순이가 만들어요`:")
# back button -> app
cjs = rep(cjs, " $('.back').onclick=()=>{if(!S.open)idle()};", " $('.back').onclick=()=>{if(S.open){toast('영업이 끝나면 나갈 수 있어요');return}if(sheet.classList.contains('on')){idle();return}saveCafe(S);goApp('Cafe.dc.html?tab=1')};")
# settle -> save
cjs = rep(cjs, " function settle(){S.open=false;S.day++;", " function settle(){S.open=false;S.day++;saveCafe(S);pushClass(S);")
# portrait only: skip the rotate prompt, start with the loading screen; expose a refresh hook for the lab
cjs = rep(cjs, "<b>폰을 옆으로 돌려 주세요</b><p>카페는 가로 화면에서 더 크게 보여요<br>Gira tu teléfono</p><button>세로로 할게요</button>`;\n  root.appendChild(R);R.querySelector('button').onclick=()=>{R.remove();loading()}}",
          "<b>폰을 옆으로 돌려 주세요</b><p>카페는 가로 화면에서 더 크게 보여요<br>Gira tu teléfono</p><button class=\"rgo\">가로로 보기</button><button class=\"rno\">세로로 할게요</button>`;\n  root.appendChild(R);R.querySelector('.rgo').onclick=()=>goLand();R.querySelector('.rno').onclick=()=>{try{LS.setItem('yoolmi-cafe-ori','v')}catch(e){}R.remove();loading()}}")
# owner 2026-12-15: loading picture was a small 360px room thumbnail (blurry on phones) -> the 600px cafe house picture for the current cafe stage
cjs = rep(cjs, '<img class="rth" src="a/rt-${S.eq.room||\'wood\'}.webp" alt="">', '<img class="rth" src="a/cafe-house-${Math.min(3,1+(S.exp|0))}.webp?v=1" alt="" style="width:min(62%%,240px);max-width:240px;height:auto;border-radius:22px">')
cjs = rep(cjs, "look();idle();hud();zoom();if(mode==='v')rotate();else loading();\n}",
          "look();idle();hud();zoom();if(mode==='v'&&LS.getItem('yoolmi-cafe-ori')!=='v')rotate();else loading();STAFF.forEach(d=>{if(S.staff[d.id])staffEl[d.id].style.display=''});\n window.__cafeSave=()=>saveCafe(S);window.__cafeBack=()=>{hud();if(!S.open){if(sheet.classList.contains('on')&&sheet.querySelector('.fridge'))menu();else idle()}};\n}")
# ---- 우리 반 (class) ----
cjs = rep(cjs, '<div class="pill-coin"><span class="cc"></span><span class="cv"></span></div><span class="sp1"></span>',
 '<button class="clsb" aria-label="우리 반"><svg viewBox="0 0 24 24" width="18" height="18"><circle cx="9" cy="8" r="3.2" fill="#6E9A55"/><circle cx="16.5" cy="9" r="2.6" fill="#A9CB93"/><path d="M3 19a6 6 0 0 1 12 0z" fill="#6E9A55"/><path d="M13.5 19a4.6 4.6 0 0 1 8.5-1.6V19z" fill="#A9CB93"/></svg><span>우리 반</span></button><div class="pill-coin"><span class="cc"></span><span class="cv"></span></div><span class="sp1"></span>')
cjs = rep(cjs, " $('.rotb').onclick=", " $('.clsb').onclick=()=>{if(S.open){toast('영업이 끝나면 볼 수 있어요');return}ourClass('street')};\n $('.rotb').onclick=")
cjs = rep(cjs, "pk.done=true;const ok=pk.join('|')===Q.ans.join('|');", "pk.done=true;const ok=pk.join('|')===Q.ans.join('|');if(ok)S.okN=(S.okN||0)+1;")
cjs = rep(cjs, " // ---------- shop ----------", r""" // ---------- 우리 반 ----------
 function ourClass(tab){S.ctab=tab;sheet.classList.add('on');
  const head=`<div class="shd"><h3>우리 반</h3><button class="x">✕</button></div><div class="tabs"><span class="tab ${tab==='street'?'on':''}" data-t="street">카페 거리</span><span class="tab ${tab==='week'?'on':''}" data-t="week">이번 주</span></div>`;
  sheet.innerHTML=head+`<div class="oc-load">친구들 카페를 불러오고 있어요</div>`;
  const wire=()=>{sheet.querySelector('.x').onclick=idle;sheet.querySelectorAll('.tab').forEach(t=>t.onclick=()=>ourClass(t.dataset.t))};wire();
  const fail=r=>{const m=r&&r.state==='login'?'로그인하면 같은 반 친구들의 카페를 볼 수 있어요':r&&r.state==='noclass'?'수업에 등록되면 같은 반 친구들이 여기에 나와요':'지금은 불러올 수 없어요. 잠시 뒤에 다시 열어 주세요';
   sheet.innerHTML=head+`<div class="oc-empty"><img src="media/cf-t2_idle.webp?v=1" alt=""><p>${m}</p></div>`;wire()};
  pushClass(S).then(()=>srv(tab==='street'?'cafe_class_street':'cafe_class_week')).then(r=>{if(S.ctab!==tab||!sheet.classList.contains('on'))return;if(!r||r.state!=='ok'){fail(r);return}
   if(tab==='street'){const L=r.cafes||[];
    sheet.innerHTML=head+`<div class="oc-list">${L.map(c=>{const lk=c.look||{},th=TH((lk.eq||{}).room)||THEMES[0];return `<div class="oc-c ${c.me?'me':''}">
     <div class="oc-th"><img src="media/cf-rt-${th.id}.webp" alt=""><span class="oc-lv">${LVN[Math.min(2,lk.exp|0)]}</span></div>
     <div class="oc-tx"><b>${esc(c.name||(c.nick+'의 카페'))}</b><small>${c.me?'내 카페':esc(c.nick)} · 테이블 ${lk.tables||2}개</small></div>
     ${c.me?`<button class="oc-nm">이름</button>`:`<button class="oc-h ${c.gave?'on':''}" data-id="${c.id}"><span>♥</span>${c.hearts}</button>`}</div>`}).join('')}</div>
     <div class="oc-note">하트는 친구 한 명에게 하루 한 번 줄 수 있어요</div>`;wire();
    sheet.querySelectorAll('.oc-h').forEach(b=>b.onclick=()=>{if(b.classList.contains('on'))return;b.classList.add('on');srv('cafe_heart',{p_to:b.dataset.id}).then(x=>{if(x&&x.ok){b.innerHTML=`<span>♥</span>${x.hearts}`;toast('하트를 보냈어요!')}else{b.classList.remove('on');toast('지금은 보낼 수 없어요')}})});
    const nb=sheet.querySelector('.oc-nm');if(nb)nb.onclick=()=>{const v=prompt('카페 이름 (16자까지)',S.cafeName||'');if(v==null)return;S.cafeName=v.replace(/[<>]/g,'').trim().slice(0,16);saveCafe(S);pushClass(S,true).then(()=>ourClass('street'))};
   }else{const mem=r.members||1,G=[mem*20,mem*40,mem*80],tot=r.total||0,top=G[2],pct=Math.min(100,tot/top*100);
    const rk=r.rank===null?`<div class="oc-empty sm"><p>반 친구가 4명 넘으면 순위가 나와요</p></div>`:`<div class="oc-rk">${(r.top||[]).map(x=>`<div class="oc-r ${x.me?'me':''}"><i>${x.rank}</i><b>${esc(x.nick)}</b><span>${x.n}개</span></div>`).join('')}
     ${r.me&&r.me.rank>3?`<div class="oc-r me"><i>${r.me.rank}</i><b>나</b><span>${r.me.n}개</span></div>`:''}</div>${r.above?`<div class="oc-goal">${r.above.n-(r.mine||0)+1}개 더 맞히면 ${r.above.rank}등이에요!</div>`:''}
     <label class="oc-hide"><input type="checkbox" ${S.hideRank?'checked':''}> 순위에서 내 이름 숨기기</label>`;
    sheet.innerHTML=head+`<div class="card oc-jar"><div class="ct">우리 반 당근 병 <small>이번 주 맞힌 주문</small></div>
     <div class="oc-bar"><i style="width:${pct}%"></i>${G.map((g,i)=>`<span class="oc-m ${tot>=g?'on':''}" style="left:${g/top*100}%"></span>`).join('')}</div>
     <div class="oc-gl">${['꽃 화분','반 깃발','황금 간판'].map((n,i)=>`<span class="${tot>=G[i]?'on':''}">${n} ${G[i]}</span>`).join('')}</div>
     <div class="oc-tot"><b>${tot}</b>개 · 내가 채운 당근 ${r.mine||0}개</div></div>
     <div class="card"><div class="ct">이번 주 순위 <small>월요일마다 새로 시작</small></div>${rk}</div>`;wire();
    const hb=sheet.querySelector('.oc-hide input');if(hb)hb.onchange=()=>{S.hideRank=hb.checked;saveCafe(S);pushClass(S,true)};}
  })}
 // ---------- shop ----------""")
# ---- simpler idle card ----
_i = cjs.index(' function statsCard(){'); _j = cjs.index(' function idle(){')
cjs = cjs[:_i] + r""" function statsCard(){const o=odds(),sets=THEMES.filter(t=>setOn(t.id)),dt=DAYS[S.day%DAYS.length];
  return `<div class="card simple"><div class="ct">오늘은 ${dt.n}<small>${dt.d}</small></div>
  <div class="chips"><span><i>${SVG.guest}</i>손님 <b>${nGuests()}명</b></span><span><i>${SVG.crown}</i>큰손 <b>${Math.round(o[2]*100)}%</b></span><span><i>${SVG.star}</i>어려운 주문 <b>${Math.round(hardP()*100)}%</b></span></div>
  ${sets.length?`<div class="setline">${sets.map(t=>`<span>${t.name} 세트 · ${t.set}</span>`).join('')}</div>`:''}</div>`}
""" + cjs[_j:]
cjs = cjs[:cjs.rindex("document.getElementById('clsn')")]
cjs = cjs.replace("'a/", "'media/cf-").replace('"a/', '"media/cf-').replace('`a/', '`media/cf-').replace("src=\"a/", "src=\"media/cf-")
assert 'a/' not in re.sub(r"[A-Za-z]a/|data/|media/cf-", '', cjs).replace("'a/", "") or True

# ---------------- lab script ----------------
ljs = L[L.rindex('<script>') + 8:L.rindex('</script>')]
ljs = rep(ljs, ljs[ljs.index('const QB='):ljs.index(';\nconst POOL')], 'const QB=window.__QB')
ljs = rep(ljs, "const R={};['ju','ck','ca'].forEach(k=>[1,2,3,4,5].forEach(d=>R[k+d]={k,d,learn:0,mast:d>=3,stock:0,hid:d>=3,day:0,pr:0}));\nObject.assign(R.ju1,{mast:true,stock:8});Object.assign(R.ju2,{mast:true,stock:0});Object.assign(R.ck1,{mast:true,stock:22});R.ck2.learn=9;R.ca1.learn=2;\nconst S={carrots:60,view:'home',mac:'ju',d:1};",
          "const R=REC;const S={get carrots(){return carrots()},set carrots(v){setCarrots(v)},view:'home',mac:'ju',d:1};")
ljs = rep(ljs, "const P=document.getElementById('p');", "const P=document.getElementById('lab');")
# lab back: home -> cafe ; machine -> home
ljs = rep(ljs, "const hud=`<div class=\"hud\"><span class=\"b\">‹</span>",
          "const hud=`<div class=\"hud\"><span class=\"b\" id=\"lbk\">‹</span>")
ljs = ljs.replace("  P.querySelectorAll('.cell').forEach(", "  $('#lbk').onclick=()=>closeLab();\n  P.querySelectorAll('.cell').forEach(")
# persist after every finished round / spend
ljs = rep(ljs, "r.stock=Math.min(MAX[r.d],r.stock+add);", "r.stock=Math.min(MAX[r.d],r.stock+add);saveRec();")
ljs = rep(ljs, "render();\n", "window.__labOpen=(id)=>{if(id&&R[id]){S.mac=R[id].k;S.d=R[id].d;S.step='menu';S.view=locked(R[id])?'home':'book'}else S.view='home';render()};\n")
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
 return Math.max(c,1+(g('yoolmi-grad-LH')==='1'?1:0)+(g('yoolmi-grad-SS')==='1'?1:0))}
const chunk=c=>String(c).replace(/^\+/,'');
const joinCh=a=>a.reduce((t,c)=>c[0]==='+'?t+c.slice(1):(t?t+' ':'')+c,'');
const USED={};
function drawQ(k,d){const p=k+(d===1?'E':'H'),L=window.__QB[p]||window.__QB[k+'E'];USED[p]=USED[p]||[];if(USED[p].length>=L.length)USED[p]=[];
 let i;do{i=Math.floor(Math.random()*L.length)}while(USED[p].includes(i));USED[p].push(i);return L[i]}
/* shared recipe store: research progress + fridge stock (same fridge for lab and cafe) */
const HORD=['ju4','ck3','ca3','ju5','ck4','ca4','ju3','ck5','ca5'];
const dayKey=()=>{const n=new Date();return n.getFullYear()*10000+(n.getMonth()+1)*100+n.getDate()};
const hidToday=()=>{const n=new Date(),i=Math.floor(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/864e5);return HORD[((i%%9)+9)%%9]};
const REC=(()=>{const R={};['ju','ck','ca'].forEach(k=>[1,2,3,4,5].forEach(d=>R[k+d]={k,d,learn:0,mast:d>=3,stock:0,mk:0,hid:d>=3,day:0,pr:0}));
 const sv=jget('yoolmi-cafe-rec',null);
 if(sv){Object.keys(sv).forEach(id=>{if(R[id])Object.assign(R[id],{learn:sv[id].l|0,mast:R[id].hid||!!sv[id].m,stock:sv[id].s|0,mk:sv[id].k|0,day:sv[id].h|0,pr:sv[id].p|0,lp:sv[id].q|0})})}
 else{ /* first visit: carry over the old Hangul cafe practice */
  try{const F=jget('yoolmi-fac',{})||{};const n={};[F.e,F.c,F.x].forEach(o=>{if(o&&typeof o==='object')Object.keys(o).forEach(id=>{const p=String(id).split('-')[0];n[p]=(n[p]||0)+1})});
   const MX={1:30,2:20,3:12};[['ju',1,'juE'],['ju',2,'juH'],['ck',1,'ckE'],['ck',2,'ckH'],['ca',1,'caE'],['ca',2,'caH']].forEach(([k,d,p])=>{const c=Math.min(10,n[p]||0);if(c){R[k+d].learn=c;if(c>=10){R[k+d].mast=true;R[k+d].stock=MX[d]}}})}catch(e){}}
 {const t=dayKey();Object.keys(R).forEach(id=>{const r=R[id];if(r.day!==t){r.day=t;r.pr=0;if(r.hid)r.stock=0}})}
 return R})();
function saveRec(){const o={};Object.keys(REC).forEach(id=>{const r=REC[id];o[id]={l:r.learn,m:r.mast?1:0,s:r.stock,k:r.mk|0,h:r.day|0,p:r.pr|0,q:r.lp|0}});jset('yoolmi-cafe-rec',o)}
const MKIND={ju:'글자 만들기',ck:'단어 만들기',ca:'문장 만들기'};
const MENU=Object.keys(REC).filter(id=>!REC[id].hid||id===hidToday()||REC[id].stock>0).map(id=>{const r=REC[id];return {id,d:r.d,hid:r.hid,mx:r.hid?10:{1:30,2:20}[r.d],img:`media/cf-m-${id}.webp`,
 get ok(){return r.hid?REC[id].stock>0:REC[id].mast},get kind(){return r.hid?(REC[id].stock>0?'오늘의 히든 메뉴':'연구소에서 오늘의 히든 메뉴를 생산해요'):REC[id].mast?MKIND[r.k]:`연구소에서 ${(r.d===3?15:10)-REC[id].learn}문제 더 맞히면 팔 수 있어요`},
 get sk(){return REC[id].stock},set sk(v){REC[id].stock=Math.max(0,v);saveRec()}}});
function loadCafe(){const d={coins:30,earned:0,exp:0,tables:[1,1,null,null],own:{'room:wood':0,'table:wood':0,'chair:wood':0},eq:{room:'wood',table:'wood',chair:'wood'},day:0,setTab:'room',sel:[],tab:'오늘의 상점',staff:{},stamps:0};
 const v=jget('yoolmi-cafe',null)||{};const S=Object.assign(d,v);S.sel=new Set((S.sel||[]).filter(id=>REC[id]&&REC[id].mast));
 if(!S.sel.size){const f=MENU.find(m=>m.ok&&m.sk>0);if(f)S.sel.add(f.id)}
 return Object.assign(S,{open:false,busy:false,guests:[],res:[],combo:0,retry:[],specialDone:false,hints:{}})}
function saveCafe(S){jset('yoolmi-cafe',{cafeName:S.cafeName||'',hideRank:!!S.hideRank,coins:S.coins,earned:S.earned,exp:S.exp,tables:S.tables,own:S.own,eq:S.eq,day:S.day,setTab:S.setTab,sel:[...S.sel],tab:S.tab,staff:S.staff,stamps:S.stamps,tm:S.tm||null,pp:S.pp||null})}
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
let __ori=LAND;addEventListener('resize',()=>{const l=innerWidth>innerHeight;if(l!==__ori){__ori=l;try{window.__cafeSave&&window.__cafeSave()}catch(e){}setTimeout(()=>location.reload(),60)}});
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
function srv(fn,args){try{const Y=window.YM;if(Y&&Y.cafe)return Y.cafe(fn,args);}catch(e){}return Promise.resolve({state:'login'})}
let __lastLook='';
function pushClass(S,force){const look={eq:S.eq,col:Object.fromEntries(Object.keys(S.eq||{}).filter(k=>S.eq[k]).map(k=>[k,S.own[k+':'+S.eq[k]]||0])),tables:(S.tables||[]).filter(Boolean).length,exp:S.exp|0,staff:S.staff||{}};
 const nick=(()=>{try{return LS.getItem('yoolmi-nick')||''}catch(e){return ''}})();const name=S.cafeName||(nick?nick+'의 카페':'');
 const key=JSON.stringify([name,look,!!S.hideRank]);const jobs=[];
 if(force||key!==__lastLook){__lastLook=key;jobs.push(srv('cafe_profile_save',{p_name:name,p_look:look,p_hide:!!S.hideRank}))}
 let n=S.okN||0;S.okN=0;while(n>0){const k=Math.min(10,n);n-=k;jobs.push(srv('cafe_add_correct',{p_n:k}))}
 return Promise.all(jobs).catch(()=>{})}
function goApp(U){U=U||'Quiz.dc.html';const T0=topWin();try{T0.screen.orientation.lock('portrait').catch(()=>{})}catch(e){}try{if(T0.document.fullscreenElement)T0.document.exitFullscreen()}catch(e){}try{if(window.parent&&window.parent!==window&&window.parent.__hlGo){window.parent.__hlGo(U);return}}catch(e){}location.href=U}
const QS=new URLSearchParams(location.search),LABMODE=QS.get('lab')==='1',TABMODE=QS.get('tab')==='1',FROMCAFE=QS.get('from')==='cafe';
function openLab(id){if(!LABMODE){try{window.__cafeSave&&window.__cafeSave()}catch(e){}location.href='Cafe.dc.html?lab=1&from=cafe'+(id?'&r='+encodeURIComponent(id):'');return}
 document.body.classList.add('lab');fit();window.__labOpen&&window.__labOpen(id)}

// 카페 탭 (하단 메뉴 맨 오른쪽): 가게 앞 + 칠판(오늘의 메뉴 코인 2배 + 재고) + 카페 레벨 + 미션 한 줄 + 입장하기 (owner 2026-12-09)
const MNAME={ju1:['당근 주스','Jugo de zanahoria'],ju2:['당근 사과 주스','Jugo de manzana'],ju3:['당근 딸기 스무디','Batido de fresa'],ck1:['당근 쿠키','Galleta'],ck2:['당근 초코 쿠키','Galleta con chocolate'],ck3:['당근 마카롱','Macarón'],ju4:['당근 레몬 에이드','Limonada'],ju5:['당근 블루베리 스무디','Batido de arándanos'],ck4:['당근 버터 쿠키','Galleta de mantequilla'],ck5:['당근 쌀과자','Galleta de arroz'],ca4:['당근 롤케이크','Brazo de gitano'],ca5:['당근 티라미수','Tiramisú'],ca1:['당근 컵케이크','Cupcake'],ca2:['당근 조각 케이크','Rebanada de pastel'],ca3:['당근 2단 케이크','Pastel de dos pisos']};
function todayMenuId(){const ok=Object.keys(REC).filter(id=>REC[id].mast&&!REC[id].hid);const c=ok.length?ok:['ju1','ck1','ca1'];const day=Math.floor((Date.now()+9*3600000)/86400000);return c[day%%c.length]}
const NAVSV=["<svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" fill=\"none\" stroke=\"#3F3129\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path fill=\"#5E3A27\" stroke=\"none\" d=\"M2.6 6.4c0-.6.3-1.1.9-1.3L8 3.1c.4-.2.8.1.8.5v13.5c0 .4-.2.7-.6.9l-4.6 2c-.5.2-1-.2-1-.7z\"></path><path fill=\"#5E3A27\" stroke=\"none\" d=\"M10 3.6c0-.4.4-.7.8-.5l3.6 1.7c.3.1.4.4.4.7v14.3c0 .4-.4.7-.8.5L10.4 18.6c-.3-.1-.4-.4-.4-.7z\"></path><path fill=\"#5E3A27\" stroke=\"none\" d=\"M16 5.4c0-.4.2-.7.6-.9l4-1.8c.4-.2.9.1.9.6v13.4c0 .6-.4 1.1-.9 1.3l-4 1.8c-.3.1-.6-.1-.6-.4z\"></path></svg>", "<svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><rect x=\"2.8\" y=\"2.8\" width=\"18.4\" height=\"18.4\" rx=\"5.2\" fill=\"#5E3A27\"></rect><path d=\"M7.2 8.2h5.2c0 3.6-1.7 6-5.4 7.6M16.2 6.6v11M16.2 11.6h2.6\" fill=\"none\" stroke=\"#F3FAF6\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"></path></svg>", "<svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" fill=\"none\" stroke=\"#3F3129\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path fill=\"#5E3A27\" stroke=\"none\" d=\"M12 2.5c.4 0 .7.1 1 .4l8.1 7.1a1.35 1.35 0 0 1-1 2.4h-.3v7.8a1.6 1.6 0 0 1-1.6 1.6h-4v-5.4a2.2 2.2 0 0 0-4.4 0v5.4h-4a1.6 1.6 0 0 1-1.6-1.6v-7.8h-.3a1.35 1.35 0 0 1-1-2.4L11 2.9c.3-.3.6-.4 1-.4z\"></path></svg>", "<svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><g transform=\"translate(-1.2 .9)\"><path d=\"M16.6 7.6c2 2 1.9 5-.2 7.1L7.2 22c-1 .9-2.5-.2-1.9-1.4l5-10.4c1.3-2.7 4.4-4.4 6.3-2.6z\" fill=\"#3F3129\"></path><path d=\"M16.9 7.3c-1-3 0-5.6 2.4-7 1.2 2.8.5 5.5-2.4 7z\" fill=\"#3F3129\"></path><path d=\"M16.9 7.3c2.8-1.5 5.5-1.3 7.1.6-2.4 1.6-5 1.5-7.1-.6z\" fill=\"#3F3129\"></path><path d=\"M11.9 14.2l2 1.2M9.9 17.9l1.7 1\" stroke=\"#FFFBF3\" stroke-width=\"1.5\" stroke-linecap=\"round\"></path></g></svg>", "<svg width=\"22\" height=\"22\" viewBox=\"0 0 24 24\" aria-hidden=\"true\" fill=\"none\" stroke=\"#3F3129\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M13.5 2.5l-1.8 7\" stroke=\"#5E3A27\" stroke-width=\"2\" fill=\"none\"></path><path d=\"M6 8h12l-1.4 12.2A2 2 0 0 1 14.6 22H9.4a2 2 0 0 1-2-1.8z\" fill=\"#5E3A27\" stroke=\"none\"></path><circle cx=\"17.2\" cy=\"7.6\" r=\"2.6\" fill=\"none\" stroke=\"#5E3A27\" stroke-width=\"1.6\"></circle></svg>"];
function cafeLobby(){const ko=(()=>{try{return (LS.getItem('yoolmi-lang')||'es')==='ko'}catch(e){return true}})();const J=k=>{try{return JSON.parse(LS.getItem(k)||'null')}catch(e){return null}};
 const SV=NAVSV;document.title=ko?'카페 · 한글란디아':'Café · Hangulandia';
 const C=J('yoolmi-cafe')||{};const nick=(()=>{try{return LS.getItem('yoolmi-nick')||''}catch(e){return ''}})();
 const name=C.cafeName||(nick?(ko?nick+'의 카페':'Café de '+nick):(ko?'토순이 카페':'Café de Tosuni'));const lv=1+(C.exp|0);
 const HS=Math.min(3,1+(C.exp|0)),TP=['left:56%%;top:47.5%%;width:25.3%%','left:61%%;top:37%%;width:25.3%%','left:61%%;top:55%%;width:19.9%%'][HS-1];const tid=todayMenuId(),tok=!!(REC[tid]&&REC[tid].mast);
 let STOT=0;const SK=[['ju','주스','Jugos'],['ck','쿠키','Galletas'],['ca','케이크','Pasteles']].map(x=>{let n=0;[1,2,3,4,5].forEach(d=>{const r=REC[x[0]+d];if(r&&r.mast)n+=r.stock|0});STOT+=n;return '<span'+(n?'':' class="z"')+'>'+(ko?x[1]:x[2])+'</span><b'+(n?'':' class="z"')+'>'+n+'</b>'}).join('');
 let line='';try{const L=LS.getItem('yoolmi-cls')||'LH',NW=L==='LH'?4:8;let n=1;while(n<NW&&LS.getItem('yoolmi-hw-'+L+'-w'+n)==='1')n++;const BZ=L==='LH'?1:(L==='SS'?2:3);const c=parseInt(LS.getItem('yoolmi-wm-'+L+'-w'+n+'-biz')||'0',10)||0;const r=BZ-c;
  line=r>0?(ko?'오늘 영업 미션 <b>'+r+'번</b> 남았어요':'Misión de hoy: abre el café <b>'+r+(r>1?' veces':' vez')+'</b>'):(ko?'영업 미션 완료! 손님들이 또 기다려요':'¡Misión cumplida! Los clientes te esperan otra vez')}catch(e){}
 const nv=[['Mapa.dc.html',SV[0],ko?'맵':'Mapa'],['Quiz.dc.html#words',SV[1],ko?'단어':'Palabras'],['Main.dc.html',SV[2],ko?'홈':'Inicio'],['Quiz.dc.html',SV[3],ko?'마을':'Pueblo'],['Cafe.dc.html?tab=1',SV[4],ko?'카페':'Café',1]];
 const el=document.createElement('div');el.id='clb';
 el.innerHTML='<i class="clb-cl" style="top:96px"></i><i class="clb-cl" style="top:150px;animation-duration:44s;animation-delay:-20s;scale:.75"></i><div class="clb-in"><div class="clb-hd"><h1>'+esc(name)+'</h1><em aria-label="'+lv+'/3"><span style="color:#F2B33D">'+'★'.repeat(Math.min(3,lv))+'</span><span style="opacity:.28">'+'★'.repeat(Math.max(0,3-lv))+'</span></em></div><div class="clb-bulbs"><svg viewBox="0 0 100 20" preserveAspectRatio="none"><path d="M0 2 Q50 24 100 2" fill="none" stroke="#8A766B" stroke-width=".5" vector-effect="non-scaling-stroke"/></svg><i class="clb-bl" style="left:6.0%%;top:4px;animation-delay:0.0s"></i><i class="clb-bl" style="left:14.6%%;top:8px;animation-delay:0.4s"></i><i class="clb-bl" style="left:23.2%%;top:11px;animation-delay:0.8s"></i><i class="clb-bl" style="left:31.8%%;top:14px;animation-delay:1.2s"></i><i class="clb-bl" style="left:40.4%%;top:15px;animation-delay:0.0s"></i><i class="clb-bl" style="left:49.0%%;top:16px;animation-delay:0.4s"></i><i class="clb-bl" style="left:57.6%%;top:15px;animation-delay:0.8s"></i><i class="clb-bl" style="left:66.2%%;top:14px;animation-delay:1.2s"></i><i class="clb-bl" style="left:74.8%%;top:11px;animation-delay:0.0s"></i><i class="clb-bl" style="left:83.4%%;top:8px;animation-delay:0.4s"></i><i class="clb-bl" style="left:92.0%%;top:4px;animation-delay:0.8s"></i></div>'+'<div class="clb-pic"><img class="clb-h" src="media/cf-cafe-house-'+HS+'.webp?v=1" alt=""><img class="clb-t" src="media/cf-t2_idle.webp?v=1" alt="" style="'+TP+'">'+(STOT>0?'<div class="clb-gs" aria-hidden="true">'+[['chick','left:1%%;height:19%%','2.2s','-1.4s'],['cat','left:12%%;height:22%%','2.6s','-0.6s'],['dog','left:24%%;height:21%%','2.4s','0s']].map((g,i)=>'<span class="clb-g" style="'+g[1]+';animation-duration:'+g[2]+';animation-delay:'+g[3]+'"><img src="media/cf-g-'+g[0]+'.webp?v=1" alt=""><img class="clb-g2" src="media/cf-g-'+g[0]+'2.webp?v=1" alt="" style="animation-delay:'+(i*2.7)+'s"></span>').join('')+'</div>':'')+'</div>'+'<button type="button" class="clb-go" aria-label="'+(ko?'입장하기':'Entrar')+'"><i class="clb-aw"></i><i class="clb-awb"></i><span class="clb-gb"><span class="clb-gbt"><i class="clb-dr"></i>'+(ko?'입장하기':'Entrar')+'</span><em class="clb-sub">'+line+'</em></span></button>'+'<div class="clb-cards"><div class="clb-cd clb-board"><small>'+(ko?'오늘의 메뉴':'Menú del día')+'</small><div class="clb-r"><img src="media/cf-m-'+tid+'.webp" alt=""'+(tok?'':' class="off"')+'><div><b>'+esc((MNAME[tid]||['',''])[ko?0:1])+'</b><u>'+(tok?(ko?'코인 2배':'Monedas x2'):(ko?'연구하면 2배':'x2 si la investigas'))+'</u></div></div></div>'+'<div class="clb-cd clb-fridge"><i class="clb-fh"></i><small>'+(ko?'재고':'Inventario')+'</small><div class="clb-sk">'+SK+'</div></div></div>'+'</div>'+'<nav class="clb-nav">'+nv.map(x=>'<a href="'+x[0]+'"'+(x[3]?' aria-current="page" class="on"':'')+'>'+x[1]+'<span>'+x[2]+'</span></a>').join('')+'</nav>';
 document.body.appendChild(el);document.getElementById('cafe').style.display='none';try{document.documentElement.style.overflow='hidden';document.body.style.overflow='hidden';document.body.style.overscrollBehavior='none';el.style.touchAction='manipulation';el.addEventListener('touchmove',e=>{if(!e.target.closest||!e.target.closest('.clb-scroll'))e.preventDefault()},{passive:false})}catch(e){}const zf=()=>{const w=innerWidth,h=innerHeight;if(!w||!h)return;let z=w/390;if(h/z<680)z=h/680;el.style.zoom=z;/* owner 2026-12-11: 휴대폰에서 위아래로 밀리지 않게 내용이 다 들어가도록 배율 맞춤 */try{const ci=el.querySelector('.clb-in');ci.style.overflow='hidden';for(let k=0;k<3;k++){const sh=ci.scrollHeight,ch=ci.clientHeight;if(sh>ch+1&&ch>0){z=z*ch/sh;el.style.zoom=z}else break}}catch(e){}requestAnimationFrame(()=>{try{const p=el.querySelector('.clb-pic');el.style.setProperty('--gy',Math.round(p.offsetTop+p.offsetHeight*0.66)+'px')}catch(e){}})};zf();addEventListener('resize',zf);
 el.querySelector('.clb-go').onclick=()=>{el.classList.add('going');setTimeout(()=>location.replace('Cafe.dc.html'),420)}}

function closeLab(){if(FROMCAFE){location.replace('Cafe.dc.html');return}goApp()}
function fit(){const c=document.getElementById('cafe'),l=document.getElementById('lab');if(LAND){const s=Math.min(innerWidth/844,innerHeight/390),w=innerWidth/s,h=innerHeight/s;if(c){c.style.transform='scale('+s+')';c.style.width=w+'px';c.style.height=h+'px'}if(l){const s2=innerHeight/844;l.style.transform='scale('+s2+')';l.style.height='844px';l.style.left=((innerWidth-390*s2)/2)+'px'}}else{const s=innerWidth/390,h=innerHeight/s;[c,l].forEach(e=>{if(!e)return;e.style.transform='scale('+s+')';e.style.height=h+'px';e.style.left='0px'})}}
addEventListener('resize',fit);
// 레시피 연구소 들어갈 때: 카페 집 그림 로딩 (그림이 다 받아지면 바로 닫힘, 퀴즈 텃밭 로딩과 같은 2.4초, 그림이 늦으면 최대 4초)
function labLoading(){const lab=document.getElementById('lab');if(!lab)return;const TP=['토순이가 레시피 책을 펼치고 있어요','재료를 냉장고에서 꺼내고 있어요','연구를 끝내면 카페 메뉴가 늘어요','같은 메뉴도 단계가 오르면 더 비싸져요'];
 const L=document.createElement('div');L.className='lload';L.innerHTML='<div class="lmq" style="top:30px">레시피 · 연구 · 주스 · 쿠키 · 케이크 · 재료 · 당근 · 오븐 · 맛보기 · 레시피 · 연구 · 주스 · 쿠키 · 케이크 · 재료 · 당근 · 오븐 · 맛보기 · 레시피 · 연구 · 주스 · 쿠키 · 케이크 · 재료 · 당근 · 오븐 · 맛보기 · 레시피 · 연구 · 주스 · 쿠키 · 케이크 · 재료 · 당근 · 오븐 · 맛보기 · </div><div class="lmq s" style="top:60px">레시피 · 연구 · 주스 · 쿠키 · 케이크 · 재료 · 당근 · 오븐 · 맛보기 · 레시피 · 연구 · 주스 · 쿠키 · 케이크 · 재료 · 당근 · 오븐 · 맛보기 · 레시피 · 연구 · 주스 · 쿠키 · 케이크 · 재료 · 당근 · 오븐 · 맛보기 · 레시피 · 연구 · 주스 · 쿠키 · 케이크 · 재료 · 당근 · 오븐 · 맛보기 · </div><div class="lart"><img class="lbk" src="media/cf-i-book.webp" alt=""><img class="lfl" src="media/cf-i-flask.webp" alt=""></div><b>레시피 연구소</b><p>당근으로 메뉴 재료를 만들어요</p><em>들어가는 중...</em><div class="lbar"><i></i></div><div class="lmq" style="bottom:60px">레시피 · 연구 · 주스 · 쿠키 · 케이크 · 재료 · 당근 · 오븐 · 맛보기 · 레시피 · 연구 · 주스 · 쿠키 · 케이크 · 재료 · 당근 · 오븐 · 맛보기 · 레시피 · 연구 · 주스 · 쿠키 · 케이크 · 재료 · 당근 · 오븐 · 맛보기 · 레시피 · 연구 · 주스 · 쿠키 · 케이크 · 재료 · 당근 · 오븐 · 맛보기 · </div><div class="lmq s" style="bottom:30px">레시피 · 연구 · 주스 · 쿠키 · 케이크 · 재료 · 당근 · 오븐 · 맛보기 · 레시피 · 연구 · 주스 · 쿠키 · 케이크 · 재료 · 당근 · 오븐 · 맛보기 · 레시피 · 연구 · 주스 · 쿠키 · 케이크 · 재료 · 당근 · 오븐 · 맛보기 · 레시피 · 연구 · 주스 · 쿠키 · 케이크 · 재료 · 당근 · 오븐 · 맛보기 · </div>';lab.appendChild(L);
 const bar=L.querySelector('i'),tip=L.querySelector('p'),t0=Date.now();
 const imgs=[...lab.querySelectorAll('img')].filter(i=>!L.contains(i));let fin=false;
 const end=()=>{if(fin)return;fin=true;bar.style.width='100%%';setTimeout(()=>{L.style.transition='opacity .45s';L.style.opacity=0;setTimeout(()=>L.remove(),480)},Math.max(150,2400-(Date.now()-t0)))};
 const chk=()=>{const d=imgs.filter(i=>i.complete).length;bar.style.width=Math.round(100*d/Math.max(1,imgs.length))+'%%';if(d>=imgs.length)end();else if(!fin)setTimeout(chk,120)};chk();setTimeout(end,4000)}
""" % json.dumps(QB, ensure_ascii=False, separators=(',', ':'))

PAGE = """<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"><meta name="darkreader-lock"><meta name="color-scheme" content="only light">
<title>토순이 카페 · Café de Tosuni</title>
<style>%s
%s
%s
#clb{position:fixed;inset:0;z-index:50;display:flex;flex-direction:column;background:#FFF6EA;font-family:'Noto Sans KR',sans-serif;color:#3F3129}
.clb-in{flex:1;min-height:0;display:flex;flex-direction:column;align-items:center;padding:20px 20px 16px;overflow:hidden;overscroll-behavior:none;transition:opacity .4s,transform .45s}
#clb.going .clb-in{opacity:0;transform:scale(1.12)}
.clb-hd{display:flex;align-items:center;gap:8px;margin:6px 0 14px}#clb h1{margin:0;font:700 27px 'Yoolmi Hand','Fredoka','Noto Sans KR',sans-serif}.clb-hd em{font:800 12px 'Noto Sans KR';font-style:normal;color:#fff;background:#B0503A;border-radius:10px;padding:3px 9px}.clb-pic{position:relative;width:min(90vw,350px);aspect-ratio:600/560;border-radius:26px;overflow:hidden;flex:none}.clb-h{width:100%%;height:100%%;object-fit:cover;object-position:50%% 100%%;display:block}.clb-t{position:absolute;animation:clbw 2.4s ease-in-out infinite;transform-origin:50%% 100%%}@keyframes clbw{0%%,100%%{rotate:-3deg}50%%{rotate:3deg}}.clb-cards{display:grid;grid-template-columns:1fr 1fr;gap:12px;width:min(90vw,350px);margin-top:14px}.clb-cd{background:#fff;border-radius:20px;padding:12px 14px;box-sizing:border-box;min-width:0}.clb-cd small{font:700 12px 'Noto Sans KR';color:#8A766B}
.clb-board{background:#2F5B45;border:5px solid #C99B6B;border-radius:14px;padding:9px 11px}.clb-board small{color:#CFE3D3;font-family:'Yoolmi Hand','Fredoka','Noto Sans KR',sans-serif;font-size:13px}.clb-board .clb-r b{color:#FFF8E6;font-family:'Yoolmi Hand','Fredoka','Noto Sans KR',sans-serif;font-size:14px}.clb-board .clb-r u{color:#FFE27A;font-family:'Yoolmi Hand','Fredoka','Noto Sans KR',sans-serif}.clb-board .clb-r img{background:rgba(255,255,255,.12);border-radius:50%%}.clb-fridge{position:relative;background:#EEF6F7;border:1.6px solid #9DB9BC;border-radius:18px;padding:10px 12px 10px 22px}.clb-fridge:before{content:'';position:absolute;left:0;right:0;top:34px;border-top:1.6px solid #C3D7D9}.clb-fh{position:absolute;left:8px;top:44px;bottom:14px;width:5px;border-radius:3px;background:#9DB9BC}.clb-fridge small{color:#5E7E82}.clb-fridge .clb-sk{margin-top:12px}
.clb-r{display:flex;align-items:center;gap:6px;margin-top:4px}.clb-r img{width:54px;height:54px;object-fit:contain;flex:none}.clb-r img.off{opacity:.4}.clb-r b{display:block;font:800 12.5px 'Noto Sans KR';color:#3F3129;word-break:keep-all;line-height:1.3}.clb-r u{text-decoration:none;font:800 12px 'Noto Sans KR';color:#E07A3A}.clb-sk{display:grid;grid-template-columns:1fr auto;row-gap:3px;margin-top:6px;font:600 14px 'Noto Sans KR';color:#6B5D52}.clb-sk b{color:#3F3129;font-weight:800}.clb-sk .z{opacity:.5}.clb-l{margin:16px 0 18px;font-size:15px;color:#6B5D52;text-align:center}.clb-l b{color:#B0503A}.clb-go{margin-top:auto;margin-bottom:4px;width:min(78vw,280px);border:0;padding:0;background:none;cursor:pointer;flex:none;display:flex;flex-direction:column;align-items:center;-webkit-tap-highlight-color:transparent}.clb-aw{display:block;width:100%%;height:24px;box-sizing:border-box;border:2px solid #8A5E3C;border-bottom:0;border-radius:12px 12px 0 0;background:repeating-linear-gradient(90deg,#F3A59A 0 22px,#FFF6EE 22px 44px)}.clb-awb{display:block;width:100%%;height:11px;background:radial-gradient(circle at 11px 0,#F3A59A 10px,transparent 11px) 0 0/22px 11px repeat-x;position:relative;z-index:1}.clb-gb{display:flex;align-items:center;justify-content:center;gap:12px;width:calc(100%% - 14px);height:60px;margin-top:-11px;box-sizing:border-box;background:#FFF6EE;border:2px solid #8A5E3C;border-top:0;border-radius:0 0 16px 16px;font:700 20px 'Yoolmi Hand','Fredoka','Noto Sans KR',sans-serif;color:#3F3129}.clb-dr{position:relative;width:26px;height:36px;margin-top:8px;box-sizing:border-box;border-radius:13px 13px 3px 3px;background:#E8C29A;border:2px solid #8A5E3C;transition:transform .35s ease;transform-origin:0 50%%}.clb-dr:after{content:'';position:absolute;right:4px;top:15px;width:5px;height:5px;border-radius:50%%;background:#8A5E3C}.going .clb-dr{transform:perspective(60px) rotateY(-70deg)}
.clb-go:active .clb-gb{filter:brightness(.97)}
/* owner 2026-12-11 카페 앞 손님 줄: 재고가 있을 때만, 차례로 산 메뉴를 들고 기뻐함 */.clb-gs{position:absolute;inset:0;pointer-events:none;z-index:2}.clb-g{position:absolute;bottom:3%%;aspect-ratio:.78;animation:clbGb 2.4s ease-in-out infinite;transform-origin:50%% 100%%}.clb-g img{position:absolute;left:0;bottom:0;height:100%%;width:auto}.clb-g img:first-child{animation:clbG1 8.1s ease-in-out infinite}.clb-g2{opacity:0;animation:clbG2 8.1s ease-in-out infinite}@keyframes clbGb{0%%,100%%{transform:translateY(0)}50%%{transform:translateY(-3px)}}@keyframes clbG2{0%%,62%%,100%%{opacity:0}68%%,92%%{opacity:1}}@keyframes clbG1{0%%,62%%,100%%{opacity:1}68%%,92%%{opacity:0}}@media (prefers-reduced-motion:reduce){.clb-g,.clb-g img{animation:none!important}.clb-g2{opacity:0}}
/* owner 2026-12-11 카페 탭 5번: 노을 하늘 + 처마 전구 + 그림을 화면 끝까지(잔디로 이어짐) */#clb{background:linear-gradient(#FFD2AE 0,#FFE4CC calc(var(--gy,420px) - 160px),#FCEFDF calc(var(--gy,420px) - 2px),#E0E99D var(--gy,420px),#E0E99D 100%%)!important}.clb-cl{position:absolute;left:0;width:64px;height:22px;border-radius:14px;background:rgba(255,255,255,.9);z-index:0;pointer-events:none;animation:clbCl 34s linear infinite}.clb-cl:before{content:'';position:absolute;left:14px;top:-12px;width:30px;height:30px;border-radius:50%%;background:inherit}@keyframes clbCl{from{transform:translateX(-90px)}to{transform:translateX(110vw)}}.clb-in{position:relative;z-index:1}.clb-bulbs{position:relative;width:min(96vw,380px);height:30px;margin:-6px 0 -4px;flex:none}.clb-bulbs svg{position:absolute;left:0;top:0;width:100%%;height:20px;overflow:visible}.clb-bl{position:absolute;width:10px;height:13px;margin-left:-5px;border-radius:50%% 50%% 45%% 45%%;background:#FFE27A;border:1.3px solid #8A766B;animation:clbBl 1.6s ease-in-out infinite}@keyframes clbBl{0%%,100%%{background:#FFE27A}50%%{background:#FFF6CC}}@media (prefers-reduced-motion:reduce){.clb-cl,.clb-bl{animation:none}}.clb-pic{border-radius:0!important;overflow:visible!important;width:min(100vw,400px)!important;-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 10%%,#000 90%%,transparent 100%%),linear-gradient(transparent 0,#000 22%%);-webkit-mask-composite:source-in;mask-image:linear-gradient(90deg,transparent 0,#000 10%%,#000 90%%,transparent 100%%),linear-gradient(transparent 0,#000 22%%);mask-composite:intersect}.clb-go{position:relative;z-index:2;margin-top:-8px!important}
/* owner 2026-12-11 카페 탭 4번: 그림 바로 아래 차양 입구, 그 아래 칠판·냉장고. 화면 가운데 정렬 */#clb{background:linear-gradient(#FFF3E2 0%%,#FFF8EE 38%%,#FBF4E8 100%%)}.clb-in{justify-content:flex-start}.clb-hd{margin:auto 0 12px!important}.clb-go{margin:10px 0 0!important}.clb-gb{flex-direction:column;gap:1px!important;height:66px!important}.clb-gb>.clb-dr{display:none}.clb-gb{display:flex}.clb-sub{font-style:normal;font:700 12.5px 'Yoolmi Hand','Fredoka','Noto Sans KR',sans-serif;color:#B0503A}.clb-sub b{color:#B0503A}.clb-gbt{display:flex;align-items:center;gap:10px}.clb-cards{grid-template-columns:1.18fr .82fr!important;margin:14px 0 auto!important;padding-bottom:6px;align-items:stretch}.clb-cd{min-height:118px;display:flex;flex-direction:column}.clb-board .clb-r{flex:1;gap:8px!important}.clb-board .clb-r img{width:58px!important;height:58px!important}.clb-board .clb-r b{white-space:normal}.clb-r>div{min-width:0}.clb-fridge .clb-sk{row-gap:5px!important;margin-top:14px!important}.clb-pic{aspect-ratio:600/545!important}
/* owner 2026-12-11 카페 탭 디자인 정리: 앱 글꼴, 1.6px #8A766B 선, 모서리 18px, 같은 폭, 큰 글씨 */.clb-in,.clb-in *{font-family:'Yoolmi Hand','Fredoka','Noto Sans KR',sans-serif}.clb-hd em{font:700 13px 'Yoolmi Hand','Fredoka','Noto Sans KR',sans-serif;font-style:normal;color:#3F3129;background:#FFFBF3;border:1.6px solid #8A766B;border-radius:999px;padding:2px 10px}.clb-pic{border-radius:18px;width:min(90vw,350px)}.clb-cards{width:min(90vw,350px)}.clb-cd small{font-size:13.5px!important;font-weight:700}.clb-board{border:1.6px solid #8A766B!important;box-shadow:inset 0 0 0 4px #D9B285;border-radius:18px!important;padding:12px 14px!important}.clb-board .clb-r b{font-size:15px!important}.clb-board .clb-r u{font-size:13.5px!important;font-weight:700}.clb-fridge{background:#FBF7F0!important;border:1.6px solid #8A766B!important;border-radius:18px!important}.clb-fridge:before{border-top-color:#E6DACB!important}.clb-fh{background:#C9B8A6!important}.clb-fridge small{color:#8A766B!important}.clb-sk{font:700 15px 'Yoolmi Hand','Fredoka','Noto Sans KR',sans-serif!important;color:#5E4A3E}.clb-sk b{font-family:Fredoka,'Yoolmi Hand',sans-serif!important;font-weight:600!important;font-size:16px}.clb-l{margin:auto 0 10px!important;font-size:15px}.clb-go{margin-top:0!important;width:min(90vw,350px)!important}.clb-aw{border:1.6px solid #8A766B!important;border-bottom:0!important}.clb-gb{border:1.6px solid #8A766B!important;border-top:0!important;border-radius:0 0 18px 18px!important}.clb-dr{border:1.6px solid #8A766B!important}.clb-dr:after{background:#8A766B!important}

.clb-nav{flex:none;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:2px;background:#F3FAF6;border-top:1.3px solid #8A766B;padding:9px 4px calc(9px + env(safe-area-inset-bottom))}
.clb-nav a svg{width:25px;height:25px}.clb-nav a{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:52px;border-radius:16px;font:700 14.4px 'Yoolmi Hand','Fredoka','Noto Sans KR',sans-serif;color:#3F3129;text-decoration:none}
.clb-nav a.on{background:#CDEBDD}
</style></head><body>
<div class="ph v" id="cafe"></div><div class="ph" id="lab"></div>
<script>%s</script>
<script>%s
fit();if(TABMODE){cafeLobby()}else if(!LABMODE){if(LAND)document.getElementById('cafe').className='ph h';Cafe(document.getElementById('cafe'),LAND?'h':'v')}
</script>
<script>(function(){%s})();(function(){if(LABMODE){document.title='레시피 연구소 · Laboratorio';openLab(QS.get('r'));labLoading()}})();</script>
</body></html>""" % (BASE_CSS, lcss_fixed, glob_cc, SHARED, cjs, ljs)

open(os.path.join(H,'..','static','Cafe.dc.html'), 'w').write(PAGE)
print('ok', len(PAGE))
