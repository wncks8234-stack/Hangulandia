"""중급 단어장(꽃잎) 자료 만들기. 원본: 국립국어원 한국어기초사전 XML(CC BY-SA 2.0 KR) → site/me/voc-mid.json
   python3 build.py w.json   (w.json = extract.py가 만든 것)"""
import json,re,sys,collections
from rr import rr
W=json.load(open(sys.argv[1],encoding='utf-8'));V=json.load(open('../../site/me/voc.json',encoding='utf-8'))
app={w[0].replace(' ','') for v in V.values() for g in v for w in g[5]};beg={x['w'] for x in W if x['lv']=='초급'};M=[x for x in W if x['lv']=='중급']
noun={x['w'] for x in W if x['pos']=='명사'}|app
# (갈래 ko, es, [(묶음 ko, es, [사전 분류 뒤쪽 이름])])
T=[('사람','Personas',[('여러 사람','Tipos de personas',['사람의 종류','인칭']),('겉모습','Aspecto',['용모']),('성격과 능력','Carácter y capacidad',['성격','능력']),('가족과 친척','Familia y parientes',['친족 관계']),('사람 사이','Relaciones',['인간관계'])]),
('마음과 생각','Emociones e ideas',[('감정','Emociones',['감정']),('태도','Actitudes',['태도']),('생각하기','Pensar',['인지 행위'])]),
('몸과 건강','Cuerpo y salud',[('몸','El cuerpo',['신체 부위','신체 내부 구성']),('몸의 상태','Estado físico',['생리 현상','신체 변화','체력 상태','감각']),('소리','Sonidos',['소리']),('병과 증상','Enfermedades y síntomas',['병과 증상']),('치료와 약','Tratamiento y medicinas',['치료 행위','치료 시설','약품류'])]),
('움직임과 하루','Acciones y día a día',[('몸으로 하는 일','Acciones del cuerpo',['신체 행위','신체에 가하는 행위']),('날마다 하는 일','Cosas de cada día',['일상 행위']),('살아가는 일','La vida',['삶의 행위','삶의 상태'])]),
('음식','Comida',[('음식과 음료','Platos y bebidas',['음식','음료']),('재료','Ingredientes',['식재료','채소','과일','곡류','영양']),('요리와 맛','Cocinar y sabores',['식사 및 조리 행위','맛']),('그릇과 도구','Vajilla y utensilios',['조리 도구','식사 도구','식생활 관련 장소'])]),
('옷과 꾸미기','Ropa y belleza',[('옷','Ropa',['옷 종류','옷감','옷의 부분','의복 착용 상태','의복 착용 행위','의생활 관련 장소']),('신발과 장신구','Calzado y accesorios',['모자, 신발, 장신구']),('머리와 화장','Pelo y maquillaje',['미용 행위'])]),
('집','La casa',[('집과 건물','Casas y edificios',['건물 종류','주거 상태','주거 지역','주거 행위','주거 형태']),('집의 구석구석','Partes de la casa',['주택 구성']),('생활 용품','Objetos del hogar',['생활 용품']),('집안일','Tareas del hogar',['가사 행위'])]),
('돈과 가게','Dinero y compras',[('돈','Dinero',['경제 수단','경제 상태']),('사고팔기','Comprar y vender',['경제 행위','경제 행위 장소','경제 행위 주체','경제 산물'])]),
('일과 직장','Trabajo',[('직업','Profesiones',['직업']),('회사 생활','Vida en la empresa',['직장 생활','직장','직위'])]),
('사회와 말','Sociedad y lenguaje',[('사회 활동','Actividades sociales',['사회 활동']),('사회 생활','Vida social',['사회 생활 상태','사회 행사','가족 행사']),('말하기','Hablar',['언어 행위','말']),('소식과 연락','Noticias y contacto',['소통 수단','통신 행위','매체'])]),
('길과 여행','Transporte y viajes',[('탈것','Medios de transporte',['교통 수단','교통 이용 장소']),('길에서','En el camino',['교통 이용 행위']),('여가','Tiempo libre',['여가 도구','여가 시설','여가 활동'])]),
('학교와 공부','Escuela y estudios',[('학교','La escuela',['교수 학습 주체','교육 기관','학교 생활','학교 시설']),('공부하기','Estudiar',['교수 학습 행위','학문 행위','학습 관련 사물']),('배우는 과목','Materias',['전공과 교과목','학문 용어'])]),
('문화와 운동','Cultura y deporte',[('영화 · 음악 · 미술','Cine, música y arte',['대중 문화','음악','미술','예술']),('책과 문화생활','Libros y vida cultural',['문학','문화 생활 장소','문화 활동','문화 활동 주체']),('전통과 종교','Tradición y religión',['전통 문화','신앙 대상','종교 유형','종교 행위','종교 활동 도구','종교 활동 장소','종교어','종교인']),('운동','Deporte',['스포츠 전반'])]),
('자연','Naturaleza',[('날씨','El tiempo',['기상 및 기후','재해']),('땅과 하늘','Tierra y cielo',['지형','지표면 사물','천체','자원']),('동물','Animales',['동물류','동물 소리','동물의 부분','곤충류','동식물 행위']),('식물','Plantas',['식물류','식물의 부분']),('과학','Ciencia',['과학 및 기술'])]),
('나라와 법','Estado y leyes',[('나라 일','El Estado',['공공 기관','정치 및 치안 상태','정치 및 행정 주체','정치 및 행정 행위']),('법과 안전','Leyes y seguridad',['사법 및 치안 주체','사법 및 치안 행위'])]),
('때와 수','Tiempo y cantidades',[('때','El tiempo',['시간']),('차례와 횟수','Orden y frecuencia',['순서','빈도','속도']),('수와 양','Números y cantidades',['수','양','세는 말','온도'])]),
('어떤 모습','Cómo son las cosas',[('모양과 색','Formas y colores',['모양','색깔','밝기']),('성질','Cualidades',['성질']),('얼마나','Cuánto',['정도'])]),
('곳과 잇는 말','Lugares y conectores',[('자리와 방향','Posición y dirección',['위치 및 방향']),('지역','Regiones',['지역']),('가리키고 잇는 말','Señalar y conectar',['지시','접속','의문'])])]
MAP={c:(i,j) for i,(a,b,s) in enumerate(T) for j,(k,e,cs) in enumerate(s) for c in cs}
# 학생에게 안 맞는 말(만 14세부터 씀)
BAD=re.compile(r'자살|강간|성폭|성매매|매춘|마약|살인|살해|시체|시신|흉기|유괴|납치|간첩|창녀|음란|포르노|성관계|섹스|콘돔|낙태|고문|학살|정자$|난자|성욕|변태|도박|담배|흡연|소주|맥주|양주|막걸리|술집|알코올|만취|폭탄|총살|사형|병신|놈$|년$|새끼|미친|기생')
KEEP={'작년','금년','내년','청년','소년','매년','신년','학년','연년','중년','노년','말년','풍년','흉년','유년','왕년','예년'}
def es(x):
    out=[]
    for s in x['s']:
        e=re.sub(r'\([^)]*\)','',s['es']);e=re.sub(r'\s+',' ',e).strip(' ,;.')
        if not e:continue
        A=[a.strip() for a in e.split(',') if a.strip()];t=A[0]
        if len(A)>1 and len(t)+len(A[1])<=26:t+=', '+A[1]
        if t.lower() not in [o.lower() for o in out]:out.append(t)
    if not out:return ''
    r=out[0]
    if len(out)>1 and len(r)+len(out[1])<=30 and not set(re.split(r'[ ,]+',out[1]))&set(re.split(r'[ ,]+',r)):r+='; '+out[1]
    return r
# 12/31 14:10 사장님 '단어 다시 한번 검토': 6,141개를 모두 읽고 고친 뜻(fix.tsv)과 뺀 말(drop.txt)
FIX=dict(l.rstrip('\n').split('\t') for l in open('fix.tsv',encoding='utf-8') if '\t' in l)
# 사전 분류가 어색한 말은 묶음을 직접 정함(말 → 묶음 이름)
MOVE={'문장':'말하기','공주':'나라 일','국기':'나라 일','교장':'학교','담임':'학교','냉탕':'여가','박스':'생활 용품','세차':'길에서','세일':'사고팔기','녹':'집의 구석구석','뒷주머니':'옷','개인택시':'탈것','굽':'신발과 장신구','농어':'동물','과수원':'식물','매점':'학교','원장':'직업','도배':'집안일','수도':'집의 구석구석','꿈속':'날마다 하는 일','흠':'소리','저울':'그릇과 도구'}
NAME={k:(i,j) for i,(a,b,s) in enumerate(T) for j,(k,e,cs) in enumerate(s)}
DROP=set(open('drop.txt',encoding='utf-8').read().split())
plain=lambda t:re.sub(r'[^a-z]','',t.lower())
B={};why=collections.Counter()
for x in M:
    w=x['w']
    if x['pos'] not in('명사','동사','형용사','부사','관형사','감탄사','대명사','의존 명사','수사'):why['품사']+=1;continue
    if w in app or w in beg:why['초급']+=1;continue
    if not x['cat']:why['분류 없음']+=1;continue
    m=re.match(r'(.+?)(하다|되다|시키다|받다|당하다)$',w)
    if m and m[1] in noun:why['명사+하다']+=1;continue
    if len(w)>=3 and w.endswith('적'):why['-적']+=1;continue
    if w in DROP:why['뺀 말']+=1;continue
    if BAD.search(w) and w not in KEEP:why['안 맞음']+=1;continue
    r0=rr(w,(x['pr'] or [''])[0],x['pos'] not in('동사','형용사','부사'))
    e=FIX.get(w) or es(x)
    if e and w not in FIX: # 소리만 옮긴 뜻(gaebi 같은 것)은 뺌
        A=[t.strip() for t in re.split(r'[;,]',e)];A=[t for t in A if plain(t)!=plain(r0)]
        if not A:e=''
        elif len(A)<len(re.split(r'[;,]',e)):e=', '.join(A)
    if not e or len(e)>46 or ('(' in e and w not in FIX):why['뜻']+=1;continue
    c=x['cat'][0].split('>')[1].strip()
    if c not in MAP:why['무기 등']+=1;continue
    if w in B:
        o=B[w]
        if w not in FIX and len(o['e'])+len(e)<=34 and e.lower() not in o['e'].lower():o['e']+='; '+e
        continue
    B[w]={'w':w,'e':e,'r':r0,'c':NAME[MOVE[w]] if w in MOVE else MAP[c],'k':c}
G=collections.defaultdict(list)
for o in B.values():G[o['c']].append(o)
out=[];N=0;SZ=48
for i,(a,b,s) in enumerate(T):
    sets=[]
    for j,(k,e,cs) in enumerate(s):
        L=sorted(G[(i,j)],key=lambda o:o['w'])
        n=max(1,round(len(L)/SZ));q,r=divmod(len(L),n);p=0
        for t in range(n):
            m=q+(t<r);P=L[p:p+m];p+=m
            sets.append([k+(f' {t+1}' if n>1 else ''),e+(f' {t+1}' if n>1 else ''),[[o['w'],o['e'],o['r']] for o in P]]);N+=len(P)
    out.append([a,b,sets])
json.dump({'src':'국립국어원 한국어기초사전 (CC BY-SA 2.0 KR)','g':out},open('../../site/me/voc-mid.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
print(N,'개',sum(len(g[2]) for g in out),'묶음',dict(why));print([(g[0],len(g[2]),sum(len(s[2]) for s in g[2])) for g in out])
