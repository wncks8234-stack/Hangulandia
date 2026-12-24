from sfx import *
import sfx
def drops(d,v=.05):
    x=bp(r.normal(0,1,int(d*SR)),1200,7000)*v;n=len(x);k=int(.7*SR);x[:k]*=np.linspace(0,1,k);x[-k:]*=np.linspace(1,0,k);return x
def cric(d=2,v=.02):
    t=np.arange(int(d*SR))/SR;return np.sin(2*np.pi*4100*t)*(np.sin(2*np.pi*22*t)>0)*(np.sin(2*np.pi*1.3*t)>.2)*v*np.minimum(1,t/.4)*np.minimum(1,(d-t)/.4)
e=[(0,wind(4.6,.07),0),(2.7,shimmer(.05,8,.9),-.3),(4.4,whoosh(.8,.10),0),(6.9,rustle(.10),.2),(7.6,shimmer(.03,6,.8),0),
(9.0,wind(9.2,.13),0),(9.2,thud(.28),.3),(15.0,rustle(.08),0),(16.6,rustle(.08),0),(17.75,rustle(.09),.3),(19.4,pat(.12),.2),
(19.9,wind(4.0,.06),0),(22.3,shimmer(.05,8,1),0),(24.6,rustle(.13),0),(25.2,pat(.2),0),(25.8,cric(2.2),.4),(28.2,drops(2.6,.055),0),(28.8,water(.9,.06),.2),
(30.7,rustle(.08),0),(32.6,shimmer(.06,10,1),.2),(34.4,wind(4.0,.09),0),(38.2,whoosh(.9,.10),0),(41.6,rustle(.10),-.1),(43.4,shimmer(.03,5,.6),0),(45.7,whoosh(1.0,.09),0)]
mix('mix1.wav','mus1',e,T=49.5)
