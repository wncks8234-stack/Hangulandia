"""로마자(국어의 로마자 표기법 RR). rr(쓴 말, 사전 발음) → 소리대로 적되 된소리되기는 적지 않고, 체언의 ㄱㄷㅂ + ㅎ은 h를 살림"""
import re
CH='g kk n d tt r m b pp s ss _ j jj ch k t p h'.split();CH[11]=''
JU='a ae ya yae eo e yeo ye o wa wae oe yo u wo we wi yu eu ui i'.split()
JO=['','k','k','ks','n','nj','nh','t','l','lk','lm','lp','ls','lt','lp','lh','m','p','ps','t','t','ng','t','t','k','t','p','h']
D=lambda c:((ord(c)-0xAC00)//588,(ord(c)-0xAC00)%588//28,(ord(c)-0xAC00)%28)
H=lambda c:'가'<=c<='힣'
LAX={1:0,4:3,8:7,10:9,13:12} # 된소리 → 예사소리
def one(w,p,noun):
    W=[c for c in w if H(c)];P=[c for c in p if H(c)]
    if len(W)!=len(P):P=W
    o='';prev=0
    for i,c in enumerate(P):
        a,b,k=D(c);wa,wb,wk=D(W[i])
        if wa not in LAX and a in LAX:            # 쓴 말은 예사소리인데 된소리로 남
            a=LAX[a]
        if wa==11 and i and a in(0,3,7,9,12):
            pk=D(W[i-1])[2]
            if pk in(2,20):a={2:1,20:10}[pk]      # 깎아 kka, 있어 isseo
        if noun and wa==18 and i and a in(15,16,17) and D(W[i-1])[2] in(1,7,17,19,22,25): # 축하 chukha
            o=o+{15:'k',16:'t',17:'p'}[a];s='h'
        else:s=CH[a]
        if s=='r' and prev==8:s='l'
        if prev==0 and i and D(W[i-1])[2]==19 and wa!=11 and not o.endswith(('t','n')):o+='t'      # 사이시옷: 어젯밤 eojetbam
        if s=='kk' and prev in(1,2):s='k'
        # ㅢ는 늘 ui
        v='ui' if wb==19 else ('ye' if wb==7 else 'e' if wb==5 else 'ae' if wb==1 else 'oe' if wb==11 else 'yeo' if wb==6 else JU[b])
        o+=s+v+JO[k];prev=k
    return o
def rr(w,p='',noun=True):
    p=re.sub(r'[ː:\-()]','',p or w)
    A=w.split();B=p.split()
    if len(A)!=len(B):
        if len(''.join(A))==len(''.join(B)):
            t=''.join(B);B=[];i=0
            for a in A:B.append(t[i:i+len(a)]);i+=len(a)
        else:B=A
    return ' '.join(one(a,b,noun) for a,b in zip(A,B))
