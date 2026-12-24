from sfx import *
import sfx
from mus1 import piano_soft,ens
r2=np.random.default_rng(5)
def P(m,d,v):return piano_soft(m,d,v,rng=r2)
def sig(t):  # 시리즈 멜로디: 레-파#-라-레 (1편 음악과 같은 조)
    return [(t+a,P(m,2.6,v),p) for a,m,v,p in((0,62,.34,-.2),(.16,66,.34,0),(.32,69,.36,.15),(.5,74,.42,.1),(.5,50,.34,-.1),(.5,38,.30,0))]+[(t+.45,ens(m,1.5,.05,att=.3,rel=.9,bright=.42),0) for m in(50,57,66)]
end=lambda c:[(c+.15,P(69,2,.24),.1),(c+.32,P(66,2,.22),-.1),(c+1.3,whoosh(1.0,.20),0),(c+1.55,P(50,2.5,.30),0),(c+1.55,P(57,2.5,.22),0)]
A=[(.30,thud(.35),0),(.52,pop(.30),0),(1.0,whoosh(.35,.12),0),(1.08,rustle(.12),0),(1.42,pop(.3),0),(2.0,shimmer(.07,9,.8),.2)]+sig(1.6)+end(2.85)
B=[(x,knock(.42,f),p) for x,f,p in((.34,420,-.3),(.52,380,-.3),(.76,520,.2),(.94,600,.3))]+[(x,thud(.25),0) for x in(.34,.52,.76,.94)]+[(1.42,whoosh(.4,.14),0),(1.72,pop(.3),0),(2.2,shimmer(.07,9,.8),.2)]+sig(1.8)+end(2.95)
C=[(.0,whoosh(.35,.12),0),(.28,thud(.45),0),(.29,rustle(.16),0),(.74,pop(.22),0),(.88,rustle(.18),.1),(1.2,whoosh(.5,.13),0),(1.78,whoosh(.4,.12),0),(2.4,shimmer(.07,9,.8),.2),(3.05,rustle(.12),0)]+sig(1.95)+[(3.35,P(69,2,.24),.1),(3.52,P(66,2,.22),-.1),(4.95,whoosh(1.0,.20),0),(5.2,P(50,2.5,.30),0),(5.2,P(57,2.5,.22),0)]
np.zeros((int(7*SR),2),'<f4').tofile('sil.raw')
mono=lambda x: x.mean(0) if x.ndim==2 and x.shape[0]==2 else x.mean(1) if x.ndim==2 else x
for n,e in zip("ABC",(A,B,C)):mix(f"int{n}.wav","sil",[(t,mono(np.asarray(x)),p) for t,x,p in e],T=6.2 if n=='C' else 5.4)
