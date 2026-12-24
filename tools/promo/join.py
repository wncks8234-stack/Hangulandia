import subprocess,soundfile as sf,numpy as np
X=5.4;N=['피아노','첼로','하프와플루트','클라리넷왈츠','재즈'];sh=lambda c:subprocess.run(c,check=True)
for f in('INT2','E1'):sh(['ffmpeg','-y','-v','error','-i',f+'.mp4','-an','-vf','scale=720:1280','-c:v','libx264','-crf','23','-preset','fast','-r','30','-video_track_timescale','15360',f'_{f}.mp4'])
open('l.txt','w').write("file '_INT2.mp4'\nfile '_E1.mp4'\n");sh(['ffmpeg','-y','-v','error','-f','concat','-i','l.txt','-c','copy','_v.mp4'])
a,sr=sf.read('int2.wav')
for i,n in enumerate(N,1):
    b,_=sf.read(f'bgm{i}.wav');y=np.zeros((int((X+49.5)*sr),2));q=a.copy();t=np.arange(len(q))/sr;q*=np.interp(t,[0,4.6,7.4],[1,1,0])[:,None]*.85;y[:len(q)]+=q
    k=int(X*sr);b*=np.interp(np.arange(len(b))/sr,[0,1.2],[.55,1])[:,None];y[k:k+len(b)]+=b[:len(y)-k];y/=max(1,np.abs(y).max()*1.02);sf.write('_a.wav',y,sr)
    sh(['ffmpeg','-y','-v','error','-i','_v.mp4','-i','_a.wav','-c:v','copy','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',f'부금{i}_{n}.mp4'])
