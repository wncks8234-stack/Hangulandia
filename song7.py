# 6편 새 음악: 3편 후보 「아침 산책」(songsep N3) 가락을 초대장 느낌으로 밝게. 네 박자 한 마디 2초(120), 54초
# 소리: MuseScore_General(MIT, apt install fluidsynth musescore-general-soundfont). 울림은 songs3의 hall과 같은 방식
# python3 song6b.py 1 → m6_7.wav (산뜻) / 2 → m6_8.wav (잔치)
import sys,re,math,subprocess,os,numpy as np,soundfile as sf,mido
from scipy import signal as sg
from scipy.ndimage import minimum_filter1d,gaussian_filter1d
from pedalboard import Pedalboard,HighpassFilter,HighShelfFilter,PeakFilter,Compressor
import pyloudnorm as pl
SR=48000;D=78.0;BT=.5;SF='/usr/share/sounds/sf3/MuseScore_General_Full.sf3';TMP=os.environ.get('TMPDIR','/tmp')+'/s6b';os.makedirs(TMP,exist_ok=True)
NN=dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11)
def p(s): return 12*(int(s[-1])+1)+NN[s[0]]+s.count('#')-s[1:].count('b')
Q={'':(0,4,7),'m':(0,3,7),'7':(0,4,7,10),'m7':(0,3,7,10)}
def ch(c,tr): m=re.match(r'([A-G]#?)(.*)',c);r=(p(m[1]+'4')+tr)%12;return r,[(r+i)%12 for i in Q[m[2]]]
near=lambda pc,lo:lo+(pc-lo)%12
T=dict(I1='C|G4:.5 A4:.5 B4:1 C5:2',A1='C Em|E5:1 D5:.5 C5:.5 B4:1 G4:1',A2='F C|A4:1 B4:.5 C5:.5 G4:2',A3='Dm7 Am|F4:1 A4:1 C5:1.5 B4:.5',A4='D7 G|A4:1 F#4:1 G4:1 B4:1',
B1='F G|C5:.5 D5:.5 E5:1 D5:2',B2='Em Am|B4:1 D5:1 C5:2',B3='Dm7 G7|A4:.5 B4:.5 C5:1 F5:1 D5:1',B4='C G7|E5:1.5 C5:.5 D5:2',E1='F G7|A4:1 C5:1 F5:1 D5:1',I2='F C|A4:.5 C5:.5 F5:1 E5:2',E3='Dm7 G7|F5:1 E5:.5 D5:.5 B4:1 D5:1',E2='C|C5:4')
# 마디: (가락, 세기, 옮김). 0-6초 똑똑 · 6-14 문이 열림 · 14-22 편지 · 22-30 심기 · 30-38 꽃밭 · 38-50 모두 함께 · 50-54 끝
G_=7;H=9
F=[('I1',.36,G_),('A1',.40,G_),('A2',.44,G_),('A3',.44,G_),('A4',.48,G_),('B1',.56,G_),('B2',.58,G_),('E1',.52,G_),('B3',.28,G_),('B4',.28,G_),('A3',.26,G_),('A4',.30,G_),('I1',.30,G_),('A1',.46,G_),('A2',.50,G_),('B1',.40,G_),('B4',.36,G_),('K',.3,G_),('K2',.35,G_),('K',.35,G_),('K2',.4,G_),('E1',.52,G_),('B4',.62,G_)]+[(w,.92,H) for w in('A1','A2','A3','A4')]+[(w,.86,H) for w in('B1','B2','B3','B4')]+[(w,1.,H) for w in('A1','A2','A3','A4')]+[('I2',.8,H),('A2',.82,H),('E3',.85,H),('E2',.9,H)]
PR=dict(flute=73,clar=71,pizz=45,bass=32,harp=46,glock=9,strings=48,horn=60,guitar=24,drum=-1,trum=56,piano=0)
def make(ver):
    R=np.random.default_rng(60+ver);E={k:[] for k in PR}
    def n(k,b,m,d,v):
        t=max(0,b*BT+R.normal(0,.006)+.02);E[k].append((t,t+d*BT,int(m),int(np.clip(v*127*R.normal(1,.04),8,122))))
    def tune(k,b,L,tr,v,lo,hi,leg=.98,up=0):
        for x,d in L:
            m=p(x)+tr+up
            while m>hi:m-=12
            while m<lo:m+=12
            n(k,b,m,d*leg,v*(1.08 if b%2==0 else .96));b+=d
    for s,(w,e,tr) in enumerate(F):
        b=s*4;last=w=='E2'
        if w in('K','K2'):   # 똑똑: 나무 문 소리 + 뜯는 현의 대답
            for o in(0,1,2,3):n('drum',b+o,76 if o%2==0 else 77,.3,.30)
            r,c=ch('C' if w=='K' else 'D7',tr)
            for i,(o,m) in enumerate(((1.5,near(c[0],67)),(2,near(c[1],67)),(2.5,near(c[2],67)),(3,near(c[0] if w=='K' else c[3],74)))):n('pizz',b+o,m,.5,.55+.04*i);n('glock',b+o,m+12,.5,.26)
            n('bass',b+1.5,near(r,40),1,.5);n('harp',b+3,near(c[1],72),1,.4);continue
        cs,ms=T[w].split('|');cs=cs.split();L=[(q.split(':')[0],float(q.split(':')[1])) for q in ms.split()];cd=4/len(cs)
        if last:
            r,c=ch('C',tr)
            for i,m in enumerate([near(r,45),near(c[2],50),near(r,57),near(c[1],60),near(c[2],64),near(r,69),near(c[1],72),near(c[2],76),near(r,81)]):n('harp',b+i*.11,m,7,.62)
            n('bass',b,near(r,40),2,.8);[n('strings',b,m,4.4,.55) for m in(near(r,45),near(c[2],52),near(c[1],60),near(r,69),near(c[2],74))]
            n('flute',b,near(r,81),3.6,.68);n('clar',b,near(c[1],69),3.6,.5);n('glock',b,near(r,81),3,.55)
            [n('pizz',b+o,m,.5,.6) for o in(0,) for m in(near(r,57),near(c[1],60),near(c[2],64))]
            for o in():pass   # 마지막에도 똑똑
            continue
        for ci,c0 in enumerate(cs):
            r,c=ch(c0,tr);q=b+ci*cd;mid=sorted(near(x,60) for x in c)[:4]
            for h in range(int(cd/2)):   # 통통 튀는 바탕: 낮은 음 한 번, 화음 한 번
                bb=q+h*2;n('bass',bb,near(r if h==0 else c[2],38),.8,.50+.25*e)
                for m in mid[:3]:n('pizz',bb+1,m,.4,.34+.26*e)
                if e>.5:[n('pizz',bb+1.5,m,.3,.22+.2*e) for m in mid[1:3]]
            v_=[near(r,48),near(c[2],52),near(r,60),near(c[1],62),near(c[2],67),near(r,72)]
            pt=(0,2,3,4) if ci%2==0 else (1,3,4,5)
            if e>=.45:
                for i in range(int(cd*2)):n('harp',q+i*.5,v_[pt[i%4]],1.5,(.30+.24*e)*(1.15 if i==0 else .85))
            if e>=.6:
                pad=[near(r,48),near(c[2],55),near(c[1],62)]+([near(r,72)] if e>.8 else [])
                for m in pad:n('strings',q,m,cd*.97,.22+.26*e)
            if ver==2 and e>=.5:   # 기타 튕기기
                for o,v in((0,.40),(.5,.28),(1,.42),(1.5,.30)):[n('guitar',q+o+i*.02,m,.42,v*(.7+.4*e)) for i,m in enumerate(mid)]
            if e>=.95:n('horn',q,near(c[1],55),cd*.95,.36);n('horn',q,near(r,60),cd*.95,.34)
        ld='piano' if e<.5 else 'clar' if w[0]=='B' and e<.6 else 'flute'
        tune(ld,b,L,tr,.52+.22*e,(60 if ld=='clar' else 71),(84 if ld=='clar' else 95))
        if e>.6:tune('clar',b,L,tr,.42+.14*e,60,79)
        if w[0]=='B' or e>.9:tune('glock',b,L,tr,.24+.16*e,72,91)
        if e>.8:tune('strings',b,L,tr,.44+.16*e,67,88)
        if ver==2 and e>.95:tune('trum',b,L,tr,.40,58,79,.8)
        if e>=.55:   # 셰이커, 탬버린
            for i in range(8):n('drum',b+i*.5,82,.2,(.34 if i%2==0 else .22)*(.6+.5*e))
        if e>=.65:[n('drum',b+o,54,.2,.30+.12*e) for o in(1,3)]
        if ver==2 and e>=.8:[n('drum',b+o,39,.2,.34) for o in(1,3)];[n('drum',b+o,36,.3,.5) for o in(0,2)]
    def gliss(b,lo,tr,up=14,v=.42,st=.07):  # 하프가 주르륵 올라감 → 다음 부분을 염
        sc=[m for m in range(lo,lo+40) if (m-tr)%12 in(0,2,4,5,7,9,11)][:up]
        for i,m in enumerate(sc):n('harp',b-(up-i)*st*2,m,1.2,v*(.6+.6*i/up))
    gliss(20,60,G_);gliss(52,57,G_);gliss(92,55,H,18,.55);gliss(124,57,H,16,.45)
    for b in(92,124):n('drum',b,49,2,.40)
    dry=np.zeros((int((D+3)*SR),2));wet=dry.copy()
    LV=dict(flute=(.62,.30,.10),clar=(1.1,.28,-.2),pizz=(3.0,.22,-.25),bass=(.95,.08,.05),harp=(1.15,.32,.25),glock=(4.5,.35,.35),strings=(.85,.42,-.1),horn=(1.1,.5,.3),guitar=(1.7,.15,.3),drum=(2.6,.16,.2),trum=(1.5,.35,-.3),piano=(1.5,.34,-.08))
    for k,ev in E.items():
        if not ev:continue
        mf=mido.MidiFile(ticks_per_beat=1000);tk=mido.MidiTrack();mf.tracks.append(tk);tk.append(mido.MetaMessage('set_tempo',tempo=1000000));c=9 if k=='drum' else 0
        tk.append(mido.Message('program_change',program=0 if k=='drum' else PR[k],channel=c));A=[]
        for t0,t1,m,v in ev:A+=[(t0,1,m,v),(t1,0,m,0)]
        now=0
        for t,on,m,v in sorted(A,key=lambda z:(z[0],z[1])):
            x=int(t*1000);tk.append(mido.Message('note_on' if on else 'note_off',note=m,velocity=v,channel=c,time=x-now));now=x
        tk.append(mido.MetaMessage('end_of_track',time=4000));mf.save(f'{TMP}/{k}.mid')
        subprocess.run(['fluidsynth','-ni','-q','-R','0','-C','0','-g','0.5','-r',str(SR),'-O','float','-T','wav','-F',f'{TMP}/{k}.wav',SF,f'{TMP}/{k}.mid'],check=True,capture_output=True)
        x,_=sf.read(f'{TMP}/{k}.wav',always_2d=True);x=x[:len(dry)];x=np.pad(x,((0,len(dry)-len(x)),(0,0)))
        g,w,pn=LV[k];x=Pedalboard([HighpassFilter(38 if k in('bass','drum') else 130)])(x.T.astype(np.float32),SR).T;a=(pn+1)*np.pi/4;x=x*[math.cos(a)*1.414,math.sin(a)*1.414]*g
        print('  %-8s %5.1f dB'%(k,20*np.log10(np.sqrt((x**2).mean())+1e-9)));dry+=x;wet+=x*w
    r=np.random.default_rng(1);m=int(2.4*SR);t=np.arange(m)/SR;ir=np.zeros((m,2))
    for lo,hi,d,gg in((200,900,1.,.7),(900,2500,.82,1.),(2500,6000,.58,1.1),(6000,12000,.34,1.1)):ir+=sg.sosfilt(sg.butter(2,[lo/(SR/2),hi/(SR/2)],'band',output='sos'),r.normal(0,1,(m,2)),axis=0)*np.exp(-6.9*t/(1.7*d))[:,None]*gg
    ir*=np.clip((t-.012)/.04,0,1)[:,None];ir/=np.sqrt((ir**2).sum(0).mean())
    y=(dry+np.stack([sg.fftconvolve(wet[:,c],ir[:,c])[:len(dry)] for c in(0,1)],1))[:int(D*SR)]
    y=Pedalboard([PeakFilter(320,-1.5,.8),HighShelfFilter(5000,2.5),Compressor(-20,1.6,25,220)])(y.T.astype(np.float32),SR).T
    e=int(1.0*SR);y[-e:]*=(np.cos(np.linspace(0,np.pi/2,e))**1.5)[:,None];M=pl.Meter(SR);y=y*10**((-15-M.integrated_loudness(y))/20)
    a=np.abs(y).max(1);nd=np.minimum(1,.85/np.maximum(a,1e-6));w=int(.004*SR);gg=gaussian_filter1d(minimum_filter1d(nd,w*8),w*2);y=np.clip(y*gg[:,None],-.89,.89)
    sf.write(f'm7_{ver}.wav',y,SR,subtype='PCM_16');print(f'm7_{ver}','%.1f LUFS'%M.integrated_loudness(y),'최대 %.2f'%np.abs(y).max(),'눌림 %.1fdB'%(20*np.log10(gg.min())))
    db=[20*np.log10(np.sqrt((y[int(i*2*SR):int((i*2+2)*SR)]**2).mean())+1e-9) for i in range(39)];print('2초마다 크기',' '.join('%.0f'%q for q in db))
for v in (sys.argv[1:] or '12'):make(int(v))
