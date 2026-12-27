#!/usr/bin/env python3
"""소리가 없던 글의 녹음을 앱에 넣기 (녹음이 온 뒤). 여러 번 나눠 돌려도 됨.
python3 content/voice/put_miss.py check           목록과 짝이 맞는지, 몇 개 남았는지만 봄
python3 content/voice/put_miss.py <mp3 폴더>       폴더의 s####.mp3(먼저 proc_new.py로 다듬은 것) → assets/media/ss-####.mp3, 짝은 src/data/quiz/voice-sentences.json에 더함

miss-list.tsv(먼저 녹음) · miss-map.json {앱에 적힌 글: 번호}      miss-list-2.tsv · miss-map-2.json = 채팅에서 동사를 물을 때 나오는 활용형(나중에)
miss-map.json의 글이 모두 들어오면 다음 빌드부터 폰의 기계 음성을 아예 쓰지 않음 (build.py voice-pending)."""
import json, os, shutil, sys
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(H, '..', '..')
Q = os.path.join(R, 'src', 'data', 'quiz', 'voice-sentences.json')
T, M = {}, {}
for x in ('', '-2'):
    p = os.path.join(H, f'miss-list{x}.tsv')
    if not os.path.exists(p): continue
    for l in open(p, encoding='utf-8'):
        if l.strip():
            n, t = l.rstrip('\n').split('\t'); assert n[1:] not in T, n; T[n[1:]] = t
    m = json.load(open(os.path.join(H, f'miss-map{x}.json'), encoding='utf-8')); assert not set(m) & set(M); M.update(m)
assert set(M.values()) == set(T), '목록과 짝의 번호가 다름'
S = json.load(open(Q, encoding='utf-8'))
used = {v: k for k, v in S.items()}
for k, n in M.items(): assert used.get(n, k) in M, ('번호가 이미 다르게 쓰임', k, n, used.get(n))
if len(sys.argv) != 2: sys.exit(__doc__)
if sys.argv[1] == 'check':
    print('녹음할 것', len(T), '· 앱에 들어간 글', sum(k in S for k in M), '/', len(M)); sys.exit()
src = sys.argv[1]; got = {n for n in T if os.path.exists(os.path.join(src, f's{n}.mp3')) and os.path.getsize(os.path.join(src, f's{n}.mp3')) > 1000}
if not got: sys.exit('넣을 mp3가 없음: ' + src)
for n in sorted(got): shutil.copy(os.path.join(src, f's{n}.mp3'), os.path.join(R, 'assets', 'media', f'ss-{n}.mp3'))
new = {k: n for k, n in M.items() if n in got and k not in S}
S.update(new)
with open(Q, 'w', encoding='utf-8') as f: f.write(json.dumps(S, ensure_ascii=False, indent=0) + '\n')
redo = [f for f in os.listdir(src) if f[:3] in ('ss-', 'vs-', 'vn-') and f.endswith('.mp3')]  # 이미 있는 말을 다시 녹음한 것은 그대로 바꿔 넣음
for f in redo:
    assert os.path.exists(os.path.join(R, 'assets', 'media', f)), f; shutil.copy(os.path.join(src, f), os.path.join(R, 'assets', 'media', f))
print('바꾼 것', len(redo)); print('mp3', len(got), '· 새 짝', len(new), '· 아직 없는 녹음', len([n for n in T if n not in got and n not in used]))
