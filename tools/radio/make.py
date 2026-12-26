#!/usr/bin/env python3
"""무전 대화 → 맵에 넣기.  ko.json(대화 원본) + es.txt(스페인어) + app.js/app.css → src/screens/Mapa.dc.html
녹음을 더하면 tools/voice/radio-list.tsv 번호표를 _auS에 넣은 뒤 다시 실행 (녹음이 다 있는 말만 소리로 먼저 나옴)."""
import json,re,os,sys
H=os.path.dirname(os.path.abspath(__file__));R=os.path.join(H,'..','..');P=os.path.join(R,'src/screens/Mapa.dc.html')
K=json.load(open(H+'/ko.json'));SP=lambda s:[a.strip() for a in re.split(r'(?<=[.?!])\s+',s) if a.strip()]
SL=lambda s:[a.strip() for a in s.split(' / ')]
E={};cur=None
for l in open(H+'/es.txt'):
    l=l.rstrip('\n')
    if l[:1]=='@':
        i,t,c=l[1:].split('|');cur=E[i]=dict(t=t,c=c,T=[])
    elif l[:2]=='F ':cur['T'].append([SL(l[2:]),[]])
    elif l[:2]=='Q ':cur['q'],*cur['a']=l[2:].split('|')
    elif l:a,r=l.split(' => ');cur['T'][-1][1].append((SL(a),SL(r)))
s=open(P).read();A=json.loads(re.search(r'_auS = (\{.*?\})\)',s)[1]);W=json.loads(re.search(r'_auW = (\{.*?\})\)',s)[1])
au=lambda t:'ss-'+A[t] if t in A else 'vs-'+W[t] if t in W else 0
bad=0;miss={}
def pair(k,e,w):
    global bad
    k=SP(k)
    if len(k)!=len(e):print('수가 다름',w,k,e);bad=1
    o=[]
    for a,b in zip(k,e):
        x=au(a)
        if not x and '{P}' not in a:miss[a]=1
        o.append([a,b,x] if x else [a,b])
    return o
D={}
for c in K:
    e=E[c['id']];T=[]
    for n,(kt,et) in enumerate(zip(c['T'],e['T'])):
        T.append([pair(kt['f'],et[0],c['id']+str(n)),[[o[0],pair(o[1],x[0],c['id']+str(n)),pair(o[2],x[1],c['id']+str(n))] for o,x in zip(kt['o'],et[1])]])
    if len(e['a'])!=3 or len(T)!=4:bad=1;print('형식',c['id'])
    D[c['id']]=dict(t=[c['t'],e['t']],c=[c['c'],e['c']],T=T,q=[c['q'],e['q']],a=list(map(list,zip(c['a'],e['a']))))
if bad:sys.exit(1)
js=open(H+'/app.js').read().replace('__DATA__',json.dumps(D,ensure_ascii=False,separators=(',',':')))
css=open(H+'/app.css').read().replace('\n','')
b='<!--radio--><style>'+css+'</style><script>'+js+'</script><!--/radio-->'
s=re.sub(r'<!--radio-->.*?<!--/radio-->','',s,flags=re.S);i=s.rindex('</body>');open(P,'w').write(s[:i]+b+s[i:])
n=2533;open(R+'/tools/voice/radio-list.tsv','w').write(''.join('s%04d\t%s\n'%(n+i,t) for i,t in enumerate(miss)))
print('대화',len(D),'녹음 필요',len(miss),'글자',sum(map(len,miss)))
