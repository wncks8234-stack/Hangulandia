"""받을 그림 요청문을 한 페이지로 모으기. python3 tools/art-all/make.py <결과 폴더> [손님 첨부 폴더]
요청문 원본은 각 tools/*-art/prompts.md. 원본을 고치고 다시 돌리면 됨."""
import re,sys,os,json,shutil,zipfile
from PIL import Image
T=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT=sys.argv[1]; HV=sys.argv[2] if len(sys.argv)>2 else ''
rd=lambda p:open(f'{T}/{p}',encoding='utf8').read()
fen=lambda s:[x.strip() for x in re.findall(r'^```\n(.*?)^```',s,re.S|re.M)]
UI='Use image generation. Do not write SVG or code.'
def P(name,text,save,att=(),new=False):
    text=re.sub(r' *[(][^()]*[가-힣][^()]*[)]','',text) # 우리끼리 적은 한국어 메모는 요청문에서 뺌
    assert not re.search('[가-힣]',text),(name,re.findall('.{20}[가-힣]+.{10}',text))
    if 'Use image generation' not in text: text=UI+'\n\n'+text
    return dict(n=name,t=text,s=save,a=list(att),w=new)
G=[]
def add(id,title,note,d,items): G.append(dict(id=id,h=title,note=note,d=d,i=items))
N='nametag-art/'; f=fen(rd(N+'prompts.md')); assert len(f)==4
add('tag','홈 · 상점 그림','이름판과 두루마리는 한 대화에서, 메뉴 아이콘은 새 대화에서.',N,[
 P('이름판 1 (명패 · 팻말 · 쿠키 · 두루마리)',f[0],'tag-1',['style.png','shape-1.png'],1),
 P('이름판 2 (구름 · 화분 · 깃발)',f[1],'tag-2',['style.png','shape-2.png']),
 P('맵 한글 이야기 두루마리',f[2],'scroll',['style.png','shape-3.png']),
 P('메뉴 · 미션 아이콘 8개',f[3],'icons8',['icons-ref.png','home.png'],1)])
B='book-cover-art/'; f=fen(rd(B+'prompts.md')); assert len(f)==3; R=lambda d:['refs/'+x for x in sorted(os.listdir(f'{T}/{d}refs'))]
add('book','탐험 비법책 표지','한 대화에서 씨앗부터. 씨앗이 마음에 들면 다음으로.',B,[P(n,t,s,R(B) if k==0 else [],k==0) for k,(n,t,s) in enumerate(zip(['씨앗','새싹','꽃잎'],f,['cover-LH','cover-SS','cover-GE']))])
H='cafe-hanok-art/'; f=fen(rd(H+'prompts.md')); assert len(f)==3
add('hanok','카페 바깥 그림 (한옥)','한 대화에서 2단계부터. 지금 그림과 그림체가 같아야 해요.',H,[P(n,t,s,R(H) if k==0 else [],k==0) for k,(n,t,s) in enumerate(zip(['2단계 아늑한 카페','1단계 작은 가게','3단계 소문난 카페'],f,['cafe-s2','cafe-s1','cafe-s3']))])
E='lab-elevator-art/'; f=fen(rd(E+'prompts.md')); assert len(f)==3
add('ev','연구소 엘리베이터','장마다 첨부 3장을 모두 붙여요.',E,[P(n,t,s,R(E),k==0) for k,(n,t,s) in enumerate(zip(['엘리베이터 정면','연구소 벽','엘리베이터 타는 토순이'],f,['ev-door','ev-wall','ev-tosuni']))])
F='farm-art/'; m=rd(F+'prompts.md'); f=fen(m); nm=re.findall(r'^### \d+\. (.*)$',m,re.M); assert len(f)==16 and len(nm)==15
a1=['refs/1-tosuni-poses.png','refs/2-tosuni-work.png']; bg=['refs/bg-1-field.png','refs/bg-2-tosuni.png','refs/bg-3-screens.png']
add('farm','퀴즈 텃밭 토순이 동작','한 대화에서 1번부터. 얼굴과 옷이 첨부와 같아야 해요.',F,[P(nm[k],f[0]+'\n\n'+f[k+1],f'farm-{k+1}',a1 if k==0 else [],k==0) for k in range(9)])
C='camp-home-art/'; m=rd(C+'prompts.md'); com=re.search(r'^> (.*)$',m,re.M).group(1); it=[]
for conv,(lab,ref) in zip(m.split('## 대화 ')[1:],[('씨앗','camp-tent.png'),('새싹','camp-treehouse.png'),('꽃잎','camp-petalhouse.png')]):
    for k,(s,ko,t) in enumerate(re.findall(r'^\d+\. `([^`]+)`([^:]*): (.*)$',conv.split('## 받은')[0],re.M)):
        it.append(P(f"{lab} · {ko.strip() or '아침 모습'}",t if s.endswith('-day') else com+'\n\n'+t,s,['refs/'+ref] if k==0 else [],k==0))
assert len(it)==10; add('camp','단어 탐험 캠프의 집','레벨마다 새 대화(3개).',C,it)
L='lab-cook-art/'; m=rd(L+'prompts.md'); f=fen(m); heads=re.findall(r'^## (\d+)\. (.*)$',m,re.M); assert len(f)==18 and len(heads)==17
rf={x.split('-')[0]:'refs/'+x for x in os.listdir(f'{T}/{L}refs')if re.match(r'\d-',x)}; it=[dict(n='맨 처음 한 번 (그림 아님)',t=f[0],s='',a=[rf[k] for k in '12345'],w=1)]
for (n,h),t in zip(heads,f[1:]):
    it.append(P(f"{n}. {re.sub(r' *[(].*[)]','',h)}",t,f'cook-{int(n):02d}',[rf[x] for x in re.findall(r'\d',h.split('첨부')[1].split('+')[0])]))
add('cook','연구소 요리','한 대화에서 순서대로. 앞 그림을 이어 쓰니 건너뛰지 않기. 1 · 6 · 10 · 15번에서 그림체를 확인해요.',L,it)
M='map-story-art/'; m=rd(M+'prompts.md'); g=re.search(r'^## 공통 문장.*?\n(.*?)\n',m,re.M).group(1); fr=re.search(r'^친구 공통: (.*)$',m,re.M).group(1); vl=re.search(r'^주민 공통: (.*)$',m,re.M).group(1)
q={int(n):(re.sub(r' *[(]12/26.*','',k),t) for n,k,t in re.findall(r'^(\d+)\. \*\*(.*?)\*\*: (.*)$',m,re.M)}; assert sorted(q)==list(range(1,23)),sorted(q)
q[19]=(q[19][0],q[19][1].replace('the deer from picture 1','the deer you drew first'))
it=[]
for k,n in enumerate([1,21,12,18,20,19,8,2,9,13,3,4,5,6,7,10,11,14,15,22,16,17]):
    t=q[n][1]; pre=fr if n<=7 else vl if n in(9,10) else vl.split(' Two poses')[0] if n==11 else ''
    it.append(P(q[n][0],g+'\n\n'+(pre+'\n\n' if pre else '')+t,f'ms-{n:02d}',R(M) if k==0 else [],k==0))
S='story-films/'; m=rd(S+'prompts.md'); com=fen(m)[0]; mp=it; it=[]; SR=['refs/1-style.png','refs/3-people.png']
for s,ko,t in re.findall(r'^\*\*([LSG]\d)\*\* · (.*?)\n```\n(.*?)^```',m,re.S|re.M):
    if s in('L7','S7'): continue
    if s=='G7':
        c7=com.replace('short film','short animated story').replace('(2) how the people look.','(2) Tosuni, our bunny character.').replace("From (2) copy only the people's design, not its layout, letters, question marks or flat empty background.\nThis is real history: only real people and places. No bunny, no animal characters, no cute mascots, no fantasy.",'Tosuni must look exactly like (2). No people.')
        assert 'No people.' in c7; mp.append(P('꽃잎 여는 장면 (편지지를 내미는 토순이)',c7+'\n\n'+t.strip().replace('Picture 7: ',''),'G7',['../story-films/refs/1-style.png','../story-films/refs/2-tosuni.png'],1)); continue
    one=s[1]=='1'; it.append(P(f"{dict(L='1편 세종대왕',S='2편 지킨 사람들',G='3편 세계로')[s[0]]} · {ko}",(com+'\n\n' if one else '')+t.strip(),s,SR if one else [],one))
assert len(it)==18; add('map','한글란디아 탐험','한 대화에서 사슴부터. 사슴 그림체가 맞으면 다음으로. 마지막 한 장만 새 대화.',M,mp); add('film','한글의 역사 영상','편마다 새 대화(3개).',S,it)
f=fen(rd(F+'prompts.md'))
add('farmbg','퀴즈 텃밭 배경','토순이와 다른 새 대화. 새싹 풍경이 기준이에요.',F,[P(nm[k+9],f[k+10],f'farm-bg-{k+1}',bg if k==0 else [],k==0) for k in range(6)])
Y='myclass-bg-art/'; f=fen(rd(Y+'prompts.md')); assert len(f)==3
add('room','내 수업 배경 (PC)','장마다 첨부 3장을 모두 붙여요.',Y,[P(n,t,s,R(Y),k==0) for k,(n,t,s) in enumerate(zip(['씨앗 한옥 마당','새싹 돌담길','꽃잎 벚꽃 궁궐'],f,['room-LH','room-SS','room-GE']))])
if HV:
    m=rd('cafe-art/AUTO-RUN.md'); sec=lambda n:fen(re.search(rf'^## {n}\. .*?(?=^## {n+1}\. )',m,re.S|re.M).group(0))[0]
    add('guest','카페 손님 소피아 · 다니엘','사람마다 새 대화.',HV,[
     P('소피아 동작 5칸','Picture 1 is my character "Sofia" in my game style. Picture 2 shows the five poses to copy, drawn with another character: keep Sofia\'s own face, hair and clothes.\n'+sec(28).replace('as before','as picture 1'),'sofia-B',['sofia-A.png','refs/2-guest-poses.png'],1),
     P('다니엘 걷기 5칸',sec(25)+'\nHe wears beige trousers and brown shoes.','daniel-A',['ref-daniel.jpg','refs/1-guest-walk.png'],1),
     P('다니엘 동작 5칸',sec(26)+'\nThe attached picture shows the poses only: keep Daniel\'s own face, hair and clothes.','daniel-B',['refs/2-guest-poses.png'])])
shutil.rmtree(OUT,ignore_errors=True); os.makedirs(OUT+'/site/ref'); z=zipfile.ZipFile(OUT+'/hangulandia-art.zip','w',zipfile.ZIP_DEFLATED); seen={}
num=0
for k,g in enumerate(G,1):
    d=g.pop('d'); base=d if os.path.isabs(d) else f'{T}/{d}'; txt=f"{g['h']}\n{g['note']}\n"
    for p in g['i']:
        if p['s']: num+=1
        out=[]
        for a in p['a']:
            src=os.path.join(f'{T}/guest-art' if g['id']=='guest' and a.startswith('refs/') else base,a)
            if src not in seen:
                nn=f"{g['id']}-{os.path.splitext(os.path.basename(a))[0]}.jpg"; im=Image.open(src)
                if im.mode!='RGB':
                    im=im.convert('RGBA'); w=Image.new('RGB',im.size,'white'); w.paste(im,(0,0),im); im=w
                im.save(f'{OUT}/site/ref/{nn}',quality=93,subsampling=0); seen[src]=nn
                z.write(f'{OUT}/site/ref/{nn}',f"{k:02d} {g['h'].replace('(','').replace(')','').replace('·','')}/{nn}".replace('  ',' '))
            out.append(seen[src])
        p['a']=out; txt+=f"\n==== {p['n']}  [저장 이름: {p['s'] or '없음'}]{'  (새 대화)' if p['w'] else ''}\n첨부: {', '.join(out) or '없음 (같은 대화에 이어서)'}\n\n{p['t']}\n"
    z.writestr(f"{k:02d} {g['h'].replace('(','').replace(')','').replace('·','')}/".replace('  ',' ')+'요청문.txt',txt)
z.close()
h=open(f'{T}/art-all/page.html',encoding='utf8').read().replace('/*DATA*/[]',json.dumps(G,ensure_ascii=False).replace('</','<\\/'))
open(OUT+'/site/index.html','w',encoding='utf8').write(h)
print('그림',num,'묶음',len(G),[(g['h'],sum(1 for p in g['i'] if p['s'])) for g in G],'첨부',len(seen),os.path.getsize(OUT+'/hangulandia-art.zip')//1024,'KB')
