from music import *
r=np.random.default_rng(21)
def cello(notes,vel=.12,seed=2):  # 이어 켜는 첼로 한 대: [(초, 길이, 음)]
    T=notes[-1][0]+notes[-1][1]+1.2;n=int(T*SR);t=np.arange(n)/SR;m=np.zeros(n);e=np.zeros(n);pm=None
    for s,d,k in notes:
        a,b=int(s*SR),min(n,int((s+d)*SR));q=t[a:b]-s;m[a:]=k
        if pm is not None:m[a:b]=k+(pm-k)*np.exp(-q/.045)
        g=np.minimum(1,.55+q/.28)*np.minimum(1,.5+(d-q)/.35);e[a:b]=np.maximum(e[a:b],g);pm=k
    k=int(.10*SR);e=np.convolve(e,np.hanning(k)/np.hanning(k).sum(),'same');e*=np.minimum(1,t/.35)
    vib=1+.0042*np.sin(2*np.pi*5.1*t+.6*np.sin(2*np.pi*.4*t));o=np.zeros(n)
    for dt in(-3,3.5):
        ph=2*np.pi*np.cumsum(440*2**((m-69+dt/100)/12)*vib)/SR;o+=sum((.72**(h-1))/h**.35*np.sin(h*ph)*(1.25 if h in(2,3)else 1) for h in range(1,11))
    b,a=sg.butter(2,[60/(SR/2),2300/(SR/2)],'band');o=sg.lfilter(b,a,o)+.004*r.normal(0,1,n)*e;return o*e*vel/3
def lowdrum(v=.4): t=T_(.9);return np.sin(2*np.pi*np.cumsum(46+34*np.exp(-t*16))/SR)*np.exp(-t*4.2)*v
def T_(d): return np.arange(int(d*SR))/SR
def go():
    S=M(80,16.5,seed=8);B=.75
    def p(t,m,d=3,v=.14,pan=-.1): S.add(piano_soft(m,d,v*r.uniform(.93,1.05),rng=r),max(0,t+r.uniform(-.006,.014)),pan)
    def ch(t,ms,d,v=.03,a=.7,rel=1.1):
        for m in ms:S.st(ens(m,d,v,att=a,rel=rel,bright=.42),t)
    # 1 (0~4.5) 낮은 울림, 드문 피아노
    ch(0,(38,45),4.6,.05,1.4);p(.35,50,4,.17);p(1.85,57,3,.11);p(2.6,62,3,.10);p(3.4,65,3,.12)
    # 2 (4.5~9) 따뜻하게
    def arp(t,rt,c,v=.075,n=8):
        for k,m in enumerate([rt,c[0],c[1],c[2],c[1]+0,c[2],c[1],c[0]][:n]):p(t+k*B/2,m,1.8,v*(1.7 if k==0 else 1),-.2)
    for t,rt,c in((4.5,38,(57,62,66)),(7.5,43,(55,59,62))):
        arp(t,rt,c,.08,8 if t<7 else 4);ch(t,(rt,c[0],c[1],c[2]),3 if t<7 else 1.6,.028);S.add(bass(rt,2.4,.16),t)
    S.add(cello([(0,1.5,62),(1.5,.75,64),(2.25,1.5,66),(3.75,.9,64)],.15),4.5,.2)
    # 3 (9~13.5) 먹구름
    ch(9,(40,47,52,55),2.4,.045,.9);ch(11.25,(39,46,51,57),2.6,.05,.8)
    for t in(9,10.5,11.25,12.0,12.75):S.add(lowdrum(.34),t)
    p(9,40,4,.17);p(9.75,59,2,.09);p(10.5,58,2,.09);p(11.25,39,4,.17);p(12,57,2,.10);p(12.75,54,2,.10)
    # 4 (13.5~19.5) 한 음씩 내려가다 멈춤
    for t,m,v in((13.5,62,.15),(13.5,38,.15),(14.25,60,.12),(15,58,.14),(15,34,.13),(15.75,57,.11),(16.5,55,.13),(16.5,43,.11),(17.25,53,.10),(18.0,50,.12)):p(t,m,3,v)
    ch(13.5,(38,50),3.0,.028,.8);ch(16.3,(43,50),1.8,.022,.6,.8)
    # 5 (19.5~24) 첼로 혼자
    ch(19.9,(38,45),4,.026,1.2);S.add(cello([(0,1.5,57),(1.5,.75,62),(2.25,1.5,60),(3.75,.75,57)],.15),19.9,.15);p(20.0,50,4,.10);p(22.15,53,3,.09)
    # 6 (24~34.5) 자라남
    for i,(t,rt,c) in enumerate(((24,46,(53,58,62)),(27,41,(57,60,65)),(30,43,(58,62,67)),(33,45,(57,61,64)))):
        n=8 if t<33 else 4;arp(t,rt,c,.06+.012*i,n);ch(t,(rt-12 if rt>43 else rt,rt,*c),3.0 if t<33 else 1.6,.022+.006*i,.8);S.add(bass(rt-(12 if rt>43 else 0),2.6,.12+.02*i),t)
        if i>1:S.add(lowdrum(.16),t)
    S.add(cello([(0,1.5,62),(1.5,1.5,65),(3,2.25,64),(5.25,.75,60),(6,1.5,62),(7.5,1.5,67),(9,1.5,69)],.13),24,.2)
    # 7 (34.5~38.25) 잠깐 비움
    ch(34.5,(38,45,57,62,66),3.4,.030,.9,1.0);p(34.5,38,4,.15);p(35.25,66,3,.09);p(36,69,3,.09)
    # 8 (38.25~46) 손 내밂
    for t,rt,c in((38.25,43,(59,62,66)),(41.25,45,(57,61,64)),(44.25,38,(57,62,66))):
        d=3 if t<44 else 4.2;arp(t,rt,c,.09,8 if t<44 else 4);ch(t,(rt-12 if rt>43 else rt,rt,*c),d,.046,.35,1.4);S.add(bass(rt if rt<43 else rt-12,2.6,.2),t);S.add(lowdrum(.24),t)
    S.add(cello([(0,1.5,74-12),(1.5,.75,66),(2.25,.75,69),(3,2.25,67),(5.25,.75,64),(6,3.6,66)],.17),38.25,.15)
    for bt,m in((0,74),(1.5,78),(2.25,81),(3,79),(5.25,76),(6,78)):S.add(piano_soft(m,2.6,.10,rng=r),38.25+bt,.25)
    p(47.25,50,3,.10);p(47.6,57,3,.08)
    S.out('mus1',.24,2.4,2.1)
if __name__=='__main__': go()
