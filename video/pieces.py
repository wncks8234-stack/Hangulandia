#!/usr/bin/env python3
"""강의 한 강 = 조각 여러 개. 조각마다 따로 변환하고(각각 완전한 영상), 전체 보기 목록은 조각을 이어서 만듦 → 저장은 한 번만.
python3 pieces.py lh-2 --fill 160 '파일[@시작초[@끝초]]' ...   (조각 순서대로)"""
import argparse,json,pathlib,secrets,subprocess as sp,re,time
Q=[(360,24,'500k','64k'),(480,23,'900k','96k'),(720,22,'1800k','128k'),(1080,22,'3200k','128k')]
a=argparse.ArgumentParser();a.add_argument('lesson');a.add_argument('src',nargs='+');a.add_argument('--fill',type=int,default=0);a.add_argument('--out',default='out');a=a.parse_args()
vid=a.lesson.lower()+'-'+secrets.token_hex(5);d=pathlib.Path(a.out)/vid;d.mkdir(parents=True);t0=time.time()
side=f'fillborders=left={a.fill}:right={a.fill}:mode=smear,' if a.fill else '';n=len(Q)
fc=f'[0:v]fps=30,{side}split={n}'+''.join(f'[s{i}]' for i in range(n))+';'+';'.join(f'[s{i}]scale=-2:{q[0]}[v{i}]' for i,q in enumerate(Q))
parts=[];T=0.;PL={q[0]:[] for q in Q};INF={}
for k,s in enumerate(a.src,1):
    f,*r=s.split('@');st=float(r[0]) if r and r[0] else 0;en=float(r[1]) if len(r)>1 and r[1] else 0
    c=['ffmpeg','-v','error','-y']+(['-ss',str(st)] if st else [])+(['-t',str(round(en-st,3))] if en else [])+['-i',f,'-filter_complex',fc]
    for i,(h,crf,mr,ab) in enumerate(Q):c+=['-map',f'[v{i}]','-map','0:a:0',f'-crf:v:{i}',str(crf),f'-maxrate:v:{i}',mr,f'-bufsize:v:{i}',str(int(mr[:-1])*2)+'k',f'-b:a:{i}',ab]
    c+=['-c:v','libx264','-preset','veryfast','-tune','animation','-profile:v','main','-pix_fmt','yuv420p','-g','60','-keyint_min','60','-sc_threshold','0','-c:a','aac','-ac','2','-ar','48000','-f','hls','-hls_time','10','-hls_playlist_type','vod','-hls_flags','independent_segments+single_file','-master_pl_name',f'p{k}.m3u8','-var_stream_map',' '.join(f'v:{i},a:{i},name:p{k}-q{q[0]}' for i,q in enumerate(Q)),'-hls_segment_filename',str(d/'%v/v.ts'),str(d/'%v/i.m3u8')]
    sp.check_call(c)
    # 첫 화질 480p
    m=d/f'p{k}.m3u8';L=m.read_text().split('\n');E=[(L[i],L[i+1]) for i in range(len(L)) if L[i].startswith('#EXT-X-STREAM-INF')];E.sort(key=lambda x:(f'-q480/' not in x[1],int(re.search(r'q(\d+)/',x[1])[1])))
    m.write_text('\n'.join(['#EXTM3U','#EXT-X-VERSION:6']+[y for x in E for y in x])+'\n')
    for inf,u in E:
        h=int(re.search(r'q(\d+)/',u)[1]);o=INF.get(h);bw=lambda s,key:int(re.search(r'(?<![A-Z-])'+key+r'=(\d+)',s)[1])
        if not o or bw(inf,'BANDWIDTH')>bw(o,'BANDWIDTH'):INF[h]=inf
    dur=0
    for h in PL:
        body=(d/f'p{k}-q{h}'/'i.m3u8').read_text();seg=re.findall(r'(#EXTINF:([\d.]+),\n#EXT-X-BYTERANGE:\S+\n)(\S+)',body);PL[h].append([x[0]+f'../p{k}-q{h}/{x[2]}\n' for x in seg]);dur=sum(float(x[1]) for x in seg)
    parts.append({'s':round(T,3),'e':round(T+dur,3),'p':k});T+=dur;print(f'조각 {k}: {dur/60:.2f}분 · {time.time()-t0:.0f}초 걸림',flush=True)
for h in PL:
    (d/f'q{h}').mkdir();td=max(float(x) for g in PL[h] for s in g for x in re.findall(r'EXTINF:([\d.]+)',s))
    (d/f'q{h}'/'i.m3u8').write_text(f'#EXTM3U\n#EXT-X-VERSION:6\n#EXT-X-TARGETDURATION:{int(td)+1}\n#EXT-X-MEDIA-SEQUENCE:0\n#EXT-X-PLAYLIST-TYPE:VOD\n#EXT-X-INDEPENDENT-SEGMENTS\n'+'#EXT-X-DISCONTINUITY\n'.join(''.join(g) for g in PL[h])+'#EXT-X-ENDLIST\n')
o=['#EXTM3U','#EXT-X-VERSION:6']
for h in (480,360,720,1080):o+=[INF[h],f'q{h}/i.m3u8']
(d/'master.m3u8').write_text('\n'.join(o)+'\n')
f=a.src[0].split('@')[0];sp.check_call(['ffmpeg','-v','error','-y','-ss','3','-i',f,'-frames:v','1','-vf',side+'scale=-2:480','-q:v','4',str(d/'poster.jpg')])
(d/'meta.json').write_text(json.dumps({'duration':round(T),'subs':[],'parts':parts}))
print(vid,f'{T:.2f}초',f'{sum(x.stat().st_size for x in d.rglob("*") if x.is_file())/1e6:.1f}MB',sum(1 for x in d.rglob('*') if x.is_file()),'개',json.dumps(parts),flush=True)
