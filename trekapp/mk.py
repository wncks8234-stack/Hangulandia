s=open('/home/claude/promo/cafeapp/comp.py').read()
def r(a,b):
    global s
    assert a in s,a;s=s.replace(a,b)
i=s.index("J={k:json");j=s.index("ez=lambda")
s=s[:i]+'''J={'w':json.load(open(D+'fr/w.json'))};m={n:a for a,n in J['w']['marks']}
PT=[t[0] for t in J['w']['taps'] if t[0]>m['hit 바다']][0]   # 오리(pato) 빗방울을 치기 직전까지
# 빠르기는 찍을 때 정함(shoot1.py의 t.v). 여기서는 한 장도 건너뛰지 않음 → 끊김 없음
SEG=[('w',6,m['packed']-5,1,0),('w',m['lupa0']+5,m['lupa2']+3,1,10),('w',m['bru']+4,m['bru2']+8,1,10),('w',m['pz']+3,m['pzok']+33,1,10),('w',m['badge0']+20,m['badge']-9,1,10),('w',m['rain']+2,PT-2,1,10)]
SEQ=[]
for k,a,b,st,x in SEG:
    for i in range(int((b-a)/st)):SEQ.append((k,min(J[k]['n']-1,int(a+i*st)),i,x))
N=len(SEQ);R0=10**6;RN=40
def fidx(k,n):
    for i,(q,f,_,_) in enumerate(SEQ):
        if q==k and f>=n:return i
'''+s[j:]
r("D='/home/claude/film/'","D='/home/claude/wx/'");r("'/mnt/user-data/uploads/a0c64d28-image.jpg'","D+'frame-ref.jpg'");r("k=='p'","k=='w'")
i=s.index("q_=lambda k,n");j=s.index("for p_,k2 in zip")
s=s[:i]+'''q_=lambda n:next(i for i,(a,f,_,_) in enumerate(SEQ) if f>=n)
WD=(1,.5,.5,0);CD=(1.22,.5,.413,1)   # 제목을 안 가리는 가장 큰 크기
def seqk(L):
    K=[(0,)+WD]
    for a,b,v in L:K+=[(a,)+K[-1][1:],(b,)+v]
    return K
KEY=seqk([(q_(m['lupa0']+5)-6,q_(m['lupa0']+5)+22,CD),(q_(m['rain']+2)-8,q_(m['rain']+2)+20,WD)])
'''+s[j:]
i=s.index("        u=ez((i-N+34)/33)");j=s.index("out=cv2.warpAffine(out",i)
s=s[:i]+"        u=ez((i-N+34)/33);cx,cy=z.pt(SX+.70*SW,SY+.15*SH);k_=1+1.5*u;tx,ty=lerp(cx,540,u),lerp(cy,620,u)\n        "+s[j:]
r("    paint(out,lambda c:front(c,z))\n    put_title","""    for P in J['w'].get('drags',[]):
        h=[p for p in P if p[0]==n]
        if h:
            U,V=z.pt(SX+h[0][1]/375*SW,SY+h[0][2]/812*SH);paint(out,lambda c:(c.arc(U,V,30,0,7),c.set_source_rgba(1,.97,.9,.5),c.fill_preserve(),c.set_source_rgba(.95,.6,.35,.5),c.set_line_width(3),c.stroke()))
    paint(out,lambda c:front(c,z))
    put_title""")
open('comp.py','w').write(s)
