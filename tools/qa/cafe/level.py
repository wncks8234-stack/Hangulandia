"""카페 손님이 학생 진도에 맞는 말을 하는지 검사. usage: python3 tools/build.py 뒤에 python3 tools/qa/cafe/level.py"""
import json, os, sys
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '.build', 'out'))
OUT = os.environ.get('CAFE_QA_OUT', '/tmp/cafe-qa'); os.makedirs(OUT, exist_ok=True)
LH = [['cons', 'vow', 'make'], ['dcons', 'cvow', 'make2'], ['bat', 'gyeop', 'brule'], ['sim4', 'sign4', 'word4']]
bad = []


def ok(name, good, note=''):
    print('ok  ' if good else 'BAD ', name, note)
    if not good:
        bad.append(name)


def student(level, done, lang='ko', extra=None):
    """level 0~2 의 앞 done 챕터까지 끝낸 학생."""
    st = {'yoolmi-lang': lang, 'yoolmi-level': json.dumps({'level': level}), 'yoolmi-app-max': str(level),
          'yoolmi-cafe-onb': json.dumps({'st': 'done'}), 'yoolmi-cafe-coinwhy': '1', 'yoolmi-cafe-tour': '1',
          'yoolmi-cafe-rec': json.dumps({k: {'l': 10, 'm': 1, 's': 20} for k in ('ju1', 'ju2', 'ck1', 'ca1')}),
          'yoolmi-cafe': json.dumps({'day': 6, 'coins': 50, 'sel': ['ju1', 'ck1', 'ca1'], 'exp': 0})}
    for low, code in ((0, 'LH'), (1, 'SS')):
        if level > low:
            st['yoolmi-grad-' + code] = '1'
    for n in range(1, done + 1):
        code = ('LH', 'SS', 'GE')[level]
        st[f'yoolmi-hw-{code}-w{n}'] = st[f'yoolmi-qwater-{code}-w{n}'] = '1'
        for b in (LH[n - 1] if level == 0 else [f'{code.lower()}{n}{x}' for x in 'abc']):
            st['yoolmi-book-' + b] = '1'
    st.update(extra or {})
    return st


def page(browser, st):
    pg = browser.new_page(viewport={'width': 844, 'height': 390}, device_scale_factor=2)
    pg.errs = []
    pg.on('pageerror', lambda e: pg.errs.append(str(e)))
    pg.route('**/*', lambda r: r.abort() if not r.request.url.startswith('file:') else r.continue_())
    pg.goto('file://' + ROOT + '/Cafe.dc.html?dbg'); pg.wait_for_timeout(400)
    pg.evaluate('st=>{localStorage.clear();for(const k in st)localStorage.setItem(k,st[k])}', st)
    pg.goto('file://' + ROOT + '/Cafe.dc.html?dbg#dbg'); pg.reload(); pg.wait_for_timeout(1200)
    return pg


def shift(pg, name, answer, stop=None):
    """한 번 영업. answer(문제 번호, 안 배운 말인지) → 맞힐지. 끝나면 영수증 글."""
    pg.wait_for_timeout(5600); pg.locator('text=/영업 시작|Abrir el café|Empezar/').first.click(); pg.wait_for_timeout(600)
    pg.locator('.sheet .big').first.click(); pg.wait_for_timeout(700)
    if stop and stop(pg):
        return '', []
    log = []
    for _ in range(260):
        pg.wait_for_timeout(400)
        if pg.locator('.sheet .rsl').count():
            break
        if pg.locator('.sheet.on').count() or not pg.locator('.bub:not(.sv)').count():
            continue
        try:
            pg.locator('.bub:not(.sv)').first.click(force=True, timeout=800)
        except Exception:
            continue
        pg.wait_for_timeout(350)
        if not pg.locator('.sheet.qzs .opt').count():
            continue
        q = pg.evaluate('()=>({ans:window.__q.ans,opts:window.__q.opts,nw:KN.isNew(window.__q),at:window.__q.at})')
        right = answer(len(log), q['nw'])
        if q['nw'] and not any(x[0] for x in log):
            pg.screenshot(path=f'{OUT}/level-{name}-new.png')
        used, want = set(), q['ans'] if right else q['ans'][::-1] if len(q['ans']) > 1 else [o for o in q['opts'] if o != q['ans'][0]][:1]
        for a in want:
            if not pg.locator('.sheet .opt').count():
                break
            i = next((i for i, o in enumerate(q['opts']) if o == a and i not in used), None)
            if i is None:
                continue
            used.add(i); pg.evaluate('i=>{const b=document.querySelector(`.sheet .opt[data-i="${i}"]`);b&&b.click()}', i); pg.wait_for_timeout(60)
        text = pg.locator('.sheet').inner_text()
        if q['nw'] and not any(x[0] for x in log):
            pg.screenshot(path=f'{OUT}/level-{name}-new2.png')
        log.append((q['nw'], right, text, q['at']))
    pg.wait_for_timeout(4500); pg.screenshot(path=f'{OUT}/level-{name}-receipt.png')
    return pg.locator('.sheet').inner_text(), log


PICK = '''([k,d,w])=>{const o={};for(let i=0;i<400;i++){const q=drawQ(k,d,w);o[q.at]=(o[q.at]||0)+1}return o}'''
with sync_playwright() as p:
    b = p.chromium.launch()
    for name, st, k, d, learned, nxt in (
            ('씨앗 1챕터', student(0, 1), 'ju', 1, {0}, 1), ('씨앗 2챕터', student(0, 2), 'ju', 2, {0, 1}, 2), ('새싹 3챕터', student(1, 3), 'ca', 1, set(range(7)), 7),
            ('새싹 3챕터 쿠키', student(1, 3), 'ck', 1, set(range(7)), 7), ('꽃잎 2챕터', student(2, 2), 'ca', 2, set(range(14)), 14)):
        pg = page(b, st)
        got = {int(x) for x in pg.evaluate(PICK, [k, d, ''])}; new = {int(x) for x in pg.evaluate(PICK, [k, d, 'new'])}
        ok(name + ' 배운 말만', got <= learned, sorted(got)); ok(name + ' 다음 챕터만', new == {nxt}, sorted(new)); pg.close()
    pg = page(b, student(1, 8)); ok('다 배운 학생은 다음 말이 없음', pg.evaluate('KN.next()') == -1); pg.close()
    if '--fast' not in sys.argv:
        for name, lang, answer in (('ko', 'ko', None), ('es', 'es', None)):
            missed = []  # 배운 말의 첫 문제를 틀림(차례로 정하면 그 손님이 안 배운 말일 때 검사가 흔들렸음, 12/28)
            answer = lambda i, nw, m=missed: not nw and (len(m) > 0 or m.append(i) is not None)
            pg = page(b, student(1, 3, lang)); end, log = shift(pg, name, answer)
            new = [x for x in log if x[0]]
            ok(name + ' 안 배운 말 손님이 옴', len(new) >= 1, f'{len(new)}/{len(log)}'); ok(name + ' 언제 배우는지', all(('배울 말이에요' if lang == 'ko' else 'Lo aprenderás') in x[2] for x in new))
            ok(name + ' 안 배운 말은 재료를 안 버림', not any('재료 1개' in x[2] or 'Perdiste 1' in x[2] for x in new)); print(end)
            ok(name + ' 다시 올 손님이 저장됨', pg.evaluate("(JSON.parse(localStorage.getItem('yoolmi-cafe')).rtq||[]).length") >= (1 if missed else 0))
            print(pg.evaluate("localStorage.getItem('yoolmi-cq')")); ok(name + ' 오류 없음', not pg.errs, pg.errs[:2]); pg.close()
        weak = {'yoolmi-cq': json.dumps({f'caE:x{i}': [0, 5] for i in range(3)})}
        for lang in ('ko', 'es'):
            pg = page(b, student(1, 3, lang, weak))
            shift(pg, lang, None, lambda pg: pg.screenshot(path=f'{OUT}/level-{lang}-ask.png') or True)
            ok(lang + ' 열기 전에 한 번 권함', pg.locator('.gov.on [data-a=b]').count() == 1); pg.locator('.gov.on [data-a=g]').click(); pg.wait_for_timeout(500)
            ok(lang + ' 바로 열기', pg.locator('.playing').count() == 1 or pg.evaluate('window.__cafe.S.open')); pg.close()
    b.close()
print('카페 진도 ok' if not bad else f'{len(bad)}개 틀림'); sys.exit(1 if bad else 0)
