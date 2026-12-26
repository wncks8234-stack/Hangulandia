#!/usr/bin/env python3
"""말소리 파일 전부 재기.  python3 audit_measure.py <media 폴더> <나갈 json> [이름 목록.txt]"""
import parselmouth as pm
import numpy as np,subprocess as sp,sys,os,json,re,hashlib
from multiprocessing import Pool
SR=24000
def rd(f):
    p=sp.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar','24000','-'],capture_output=True)
    return np.frombuffer(p.stdout,'<f4').astype(float),p.stderr.decode()[:80]
def f0tr(x):  # Praat 자기상관, 10 ms 간격 (pip install praat-parselmouth)
    if len(x)<SR*.12:return np.zeros(1)
    return pm.Sound(x,SR).to_pitch_ac(time_step=.01,pitch_floor=100,pitch_ceiling=520,voicing_threshold=.4,octave_jump_cost=.5).selected_array['frequency']
def edges(x):
    """진짜 말 시작·끝(초)과 가운데 가장 긴 빈 곳. 앞쪽 숨소리·톡 소리(짧고 작고 뒤가 빔)는 말로 치지 않음."""
    n=120;m=len(x)//n;e=np.convolve((x[:m*n].reshape(m,n)**2).mean(1),np.ones(4)/4,'same');e=10*np.log10(e+1e-12)
    th=max(e.max()-25,min(-34,e.max()-12));i=np.where(e>th)[0];g=[z for z in np.split(i,np.where(np.diff(i)>4)[0]+1) if len(z)>=3]
    if not g:return dict(lead=0,end=m*.005,body=m*.005,gap2=0,gap2pos=0,seg=0,blev=float(e.max()),nz=-99,gaps=0)
    while len(g)>1 and len(g[0])<30 and g[1][0]-g[0][-1]>40 and e[g[0]].max()<e.max()-9:g=g[1:]
    while len(g)>1 and g[1][0]-g[0][-1]>40 and e[g[0]].max()<e.max()-15:g=g[1:]
    while len(g)>1 and len(g[-1])<20 and g[-1][0]-g[-2][-1]>40 and e[g[-1]].max()<e.max()-15:g=g[:-1]
    a,b=g[0][0],g[-1][-1];v=10**(e[a:b+1]/10);v=v[v>v.max()*1e-3];z=e[4:max(5,a-8)]
    d=[(v[0]-u[-1],u[-1]) for u,v in zip(g,g[1:])];w=max(d,default=(0,a))
    return dict(lead=a*.005,end=b*.005,body=(b-a+1)*.005,gap2=w[0]*.005,gap2pos=(w[1]-a)/max(1,b-a),gaps=sum(u for u,_ in d if u>=50)*.005,seg=len(g),blev=float(10*np.log10(v.mean())),nz=float(np.percentile(z,90)-10*np.log10(v.mean())) if a>30 else -99)
def meas(f):
    x,err=rd(f);o=dict(f=os.path.basename(f)[:-4],err=err,dur=len(x)/SR)
    if len(x)<2400:o['bad']=1;return o
    o['md5']=hashlib.md5((x*32767).astype('<i2').tobytes()).hexdigest()[:12]
    n=120;m=len(x)//n;e=10*np.log10((x[:m*n].reshape(m,n)**2).mean(1)+1e-12)  # 5 ms
    e4=10*np.log10(np.convolve(10**(e/10),np.ones(4)/4,'same'));mx=e4.max()
    n2=480;E=(x[:len(x)//n2*n2].reshape(-1,n2)**2).mean(1);o['lev']=10*np.log10(E[E>E.max()*1e-3].mean()+1e-12)
    o['peak']=float(np.abs(x).max());a=np.abs(x);o['clip']=int((a>=.985).sum())
    # 납작하게 잘린 꼭대기: 최대값의 99.9% 이상이 5개 넘게 이어짐
    q=np.where(a>=o['peak']*.999)[0];o['flat']=int(max((len(g) for g in np.split(q,np.where(np.diff(q)!=1)[0]+1)),default=0))
    on=np.where(e4>mx-40)[0];s,t=on[0],on[-1];o['head']=s*.005;o['tail']=(m-1-t)*.005;o['sp']=(t-s+1)*.005
    on2=np.where(e4[s:t+1]<=mx-38)[0];g=np.split(on2,np.where(np.diff(on2)!=1)[0]+1);g=[z for z in g if len(z)]
    o['pause']=max((len(z) for z in g),default=0)*.005;o['npause']=sum(len(z)>=50 for z in g)
    o['pausesum']=sum(len(z) for z in g if len(z)>=30)*.005
    if g:
        z=max(g,key=len);o['pausepos']=float(z[0]/max(1,t-s))
    # 진짜 말 시작·끝(최대 -25 dB): 앞뒤 숨소리·잡음 길이와 크기, 가운데 빈 곳
    L=np.where(e4>mx-25)[0];a,b=L[0],L[-1];o['on']=a*.005;o['off']=(m-1-b)*.005;o['core']=(b-a+1)*.005
    o['prelev']=float(10*np.log10(np.mean(10**(e4[max(0,a-60):max(1,a-5)]/10)))-mx) if a>10 else -99
    o['postlev']=float(10*np.log10(np.mean(10**(e4[b+6:]/10)))-mx) if m-b>16 else -99
    z=np.diff(L)-1;o['gap']=float(z.max(initial=0)*.005);o['gappos']=float((L[np.argmax(z)]-a)/max(1,b-a)) if len(z) else 0;o['gapsum']=float(z[z>=40].sum()*.005)
    o['endlev']=float(e[-2:].max()-mx);o['begl']=float(e[:2].max()-mx)
    qf=np.sort(e)[:max(4,m//10)];o['floor']=float(np.median(qf)-o['lev'])
    # 말 없는 곳의 소리
    sil=np.concatenate([e[:max(0,s-6)],e[t+7:]]);o['sil']=float(np.percentile(sil,90)-o['lev']) if len(sil)>8 else -99
    # 딱 소리: 5 ms 안에서만 튀는 높은 소리(앞뒤보다 25 dB 이상, 조용한 곳)
    h=np.diff(x,2);he=10*np.log10((h[:(m-1)*n].reshape(m-1,n)**2).mean(1)+1e-13)
    ck=0
    for i in range(3,len(he)-4):
        if he[i]-max(he[i-3:i-1].max(),he[i+2:i+4].max())>22 and he[i]>he.max()-30 and e[i+2:i+5].max()<mx-32 and e[i-3:i-1].max()<mx-32:ck+=1
    o['click']=ck
    o['edgejump']=float(max(abs(x[0]),abs(x[-1])))
    o.update(edges(x));o['trail']=o['dur']-o['end']
    p=f0tr(x);v=p[p>0];o['vdur']=len(v)*.01
    if len(v)>3:
        o['f0']=float(np.median(v));o['f0lo'],o['f0hi']=map(float,np.percentile(v,[5,95]));st=12*np.log2(np.maximum(p,1)/o['f0'])
        j=0
        for i in range(3,len(p)-3):
            if (p[i-3:i+3]>0).all():
                d=np.median(st[i:i+3])-np.median(st[i-3:i])
                if abs(d)>8 and np.ptp(st[i:i+3])<2 and np.ptp(st[i-3:i])<2:j+=1
        o['jump']=j
    o['voiced']=float(len(v)/max(1,len(p)))
    # 웅웅·치직: 켑스트럼 대신 스펙트럼 평탄도와 고역 비율
    F=np.abs(np.fft.rfft(x[:len(x)//1024*1024].reshape(-1,1024)*np.hanning(1024),axis=1))**2+1e-12
    w=F.sum(1);F=F[w>w.max()*1e-3];S=F.mean(0);fr=np.arange(513)*SR/1024
    o['hf']=float(10*np.log10(S[fr>4000].sum()/S.sum()));o['lf']=float(10*np.log10(S[fr<90].sum()/S.sum()))
    o['hnr']=float(np.median(10*np.log10(np.exp(np.log(F[:,8:170]).mean(1))/F[:,8:170].mean(1))))
    return o
if __name__=='__main__':
    M=sys.argv[1]
    L=open(sys.argv[3]).read().split() if len(sys.argv)>3 else sorted(f[:-4] for f in os.listdir(M) if re.fullmatch(r'(vs|vn|ss)-\d{4}b?\.mp3',f))
    with Pool(int(os.environ.get("W","2"))) as P:R=P.map(meas,[f'{M}/{f}.mp3' for f in L],chunksize=20)
    json.dump(R,open(sys.argv[2],'w'),ensure_ascii=False);print(len(R),'파일')
