"""voice.js(앱 목소리 한 곳) 채우기: 녹음표는 Quiz.dc.html, 파일 번호(?v=N)도 Quiz.dc.html의 auSay에서 읽음. build.py와 build_cafe.py가 같이 씀."""
import json, os, re
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(H, '..', '..')


def maps():
    q = open(os.path.join(R, 'src', 'screens', 'Quiz.dc.html'), encoding='utf-8').read(); o = []
    for k in ('vocAuMap() { return ', 'this._auS = '):
        o.append(json.JSONDecoder().raw_decode(q[q.index(k) + len(k):])[0])
    return o


def ver():
    return re.search(r"\.mp3\?v=(\d+)'", open(os.path.join(R, 'src', 'screens', 'Quiz.dc.html'), encoding='utf-8').read())[1]


def pending():
    """아직 녹음이 안 들어온 글이 있으면 True. 그동안만 기기 음성을 비상용으로 남겨 둠"""
    p = os.path.join(H, 'miss-map.json'); S = maps()[1]
    return os.path.exists(p) and any(k not in S for k in json.load(open(p, encoding='utf-8')))


def js():
    s = open(os.path.join(H, '..', 'tpl', 'voice.js'), encoding='utf-8').read()
    for a, b in (('__HL_VOICE__', json.dumps(maps(), ensure_ascii=False, separators=(',', ':'))), ('__HL_VOICE_V__', ver()), ('__HL_VOICE_PEND__', 'true' if pending() else 'false')):
        assert s.count(a) == 1, a
        s = s.replace(a, b)
    return s
