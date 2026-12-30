import json,random,sys
random.seed(3)
w=json.load(open('/home/claude/hl/src/data/quiz/words.json'))
base=json.load(open('/tmp/pace/slow-ls-7.json'))
import re
DEV=re.compile(r'^yoolmi-(app-max|bgm|sfx|plant-anim|open-|platform|intro-try|rm-last|data-v|reco-|tw-|last-seen|g3in|vk-run|ic-say|report-now|goal-u-|tsn-geo|tsn-y|lparts|devid|horn-|trek-to|trip-rcv|onb-at-|store|coins|paid|owned|equip|hp$|stamps|postcards|souvenirs)')
base={k:v for k,v in base.items() if not DEV.match(k)}
W={'LH':289,'SS':615,'GE':848};CH={'LH':4,'SS':8,'GE':8};P={'LH':'','SS':'s','GE':'g'}
WORDS=[]
def walk(x,c):
    if isinstance(x,list):
        if len(x)>1 and isinstance(x[0],str) and isinstance(x[1],str) and re.match('^[가-힣 ]+$',x[0]): WORDS.append((c,x[0],x[1]));return
        for y in x: walk(y,c)
    elif isinstance(x,dict):
        for k,y in x.items(): walk(y,k if k in W else c)
walk(w,None)
B={c:[(x[0],x[1]) for g in w[c] if len(g)>5 and isinstance(g[5],list) for x in g[5]] for c in W}
print({c:len(B[c]) for c in W},file=sys.stderr)
def state(done):  # done: {'LH':1.0,...}
    s=dict(base);dia=[]
    for c,f in done.items():
        n=int(W[c]*f);v={};x={}
        for i in range(n):
            k=f'{i//5}-{i%5}';v[k]=1;x[k]=[random.randint(1,6),20800+random.randint(0,365)]
        for a,b in (B[c] or [('단어','palabra')]*W[c])[:n]: dia.append([a,b,'n',c])
        s[f'yoolmi-v3-{c}']=json.dumps(v,separators=(',',':'));s[f'yoolmi-v4box-{c}']=json.dumps(x,separators=(',',':'))
        for w_ in range(1,int(CH[c]*f)+1):
            for k in ('hw','qwater','qh'): s[f'yoolmi-{k}-{c}-w{w_}']='1'
            s[f'yoolmi-qc-{c}-w{w_}']='40'
            for e in range(1,4): s[f'yoolmi-trek-{P[c]}{w_}-{e}']='1';s[f'yoolmi-book-{c.lower()}{w_}{"abc"[e-1]}']='1'
        if f>=1: s[f'yoolmi-grad-{c}']='1'
        s['yoolmi-rcq']=json.dumps({f'{c}q{i}':20800+i for i in range(60)})
    for d in range(int(sum(done.values())*60)): s[f'yoolmi-qok-d2027{(d//28)%12+1:02d}{d%28+1:02d}']='15'
    s['yoolmi-dia-words']=json.dumps(dia,ensure_ascii=False,separators=(',',':'))
    s['yoolmi-cafe']=json.dumps({'coins':500,'own':{f'item{i}':1 for i in range(120)},'eq':{f's{i}':f'theme{i%6}' for i in range(20)},'cafeName':'Cafe','stock':{f'm{i}':i for i in range(20)}})
    s['yoolmi-level']='{"level":%d,"place":%d}'%(len(done)-1,len(done)-1)
    return s
mode=sys.argv[1]
for i in range(1000):
    if mode=='mid':
        r=i%10
        d={'LH':random.uniform(.2,1)} if r<6 else {'LH':1,'SS':random.uniform(.1,.9)} if r<9 else {'LH':1,'SS':1,'GE':random.uniform(.1,.6)}
    else: d={'LH':1,'SS':1,'GE':1}
    j=json.dumps(state(d),ensure_ascii=False,separators=(',',':'))
    print(f"{i+1}\t{len(d)}\t"+j.replace('\\','\\\\'))
