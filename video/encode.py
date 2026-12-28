#!/usr/bin/env python3
"""강의 원본 → 화질별 조각. python3 encode.py <원본.mp4> <강의 id, 예: lh-1>  (여러 편이면 먼저 하나로 이어 붙이기) [--es 자막.vtt] [--ko 자막.vtt]
out/<영상 이름>/ 폴더가 생겨요. 이 폴더를 그대로 R2에 올려요. 이름 뒤 글자는 매번 달라요."""
import argparse, json, pathlib, secrets, shutil, subprocess as sp
Q = [(360, 24, '500k', '64k'), (480, 23, '900k', '96k'), (720, 22, '1800k', '128k'), (1080, 22, '3200k', '128k')]
a = argparse.ArgumentParser(); a.add_argument('src'); a.add_argument('lesson'); a.add_argument('--es'); a.add_argument('--ko'); a.add_argument('--out', default='out'); a.add_argument('--fill', type=int, default=0, help='양옆 검은 칸을 슬라이드 배경색으로 잇기: 가릴 폭(px). 2560 원본의 씨앗 슬라이드는 160'); a = a.parse_args()
pr = json.loads(sp.check_output(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,width,height:format=duration', '-of', 'json', a.src]))
vs = next(s for s in pr['streams'] if s['codec_type'] == 'video'); dur = float(pr['format']['duration'])
if not any(s['codec_type'] == 'audio' for s in pr['streams']): raise SystemExit('소리가 없는 파일이에요')
qs = [q for q in Q if q[0] <= vs['height']] or Q[:1]
vid = a.lesson.lower() + '-' + secrets.token_hex(5); d = pathlib.Path(a.out) / vid; d.mkdir(parents=True)
n = len(qs); side = f'fillborders=left={a.fill}:right={a.fill}:mode=smear,' if a.fill else ''; fc = f'[0:v]fps=30,{side}split={n}' + ''.join(f'[s{i}]' for i in range(n)) + ';' + ';'.join(f'[s{i}]scale=-2:{q[0]}[v{i}]' for i, q in enumerate(qs))
c = ['ffmpeg', '-v', 'error', '-y', '-i', a.src, '-filter_complex', fc]
for i, (h, crf, mr, ab) in enumerate(qs):
    c += ['-map', f'[v{i}]', '-map', '0:a:0', f'-crf:v:{i}', str(crf), f'-maxrate:v:{i}', mr, f'-bufsize:v:{i}', str(int(mr[:-1]) * 2) + 'k', f'-b:a:{i}', ab]
c += ['-c:v', 'libx264', '-preset', 'veryfast', '-tune', 'animation', '-profile:v', 'main', '-pix_fmt', 'yuv420p', '-g', '60', '-keyint_min', '60', '-sc_threshold', '0', '-c:a', 'aac', '-ac', '2', '-ar', '48000',
      '-f', 'hls', '-hls_time', '10', '-hls_playlist_type', 'vod', '-hls_flags', 'independent_segments+single_file', '-master_pl_name', 'master.m3u8',
      '-var_stream_map', ' '.join(f'v:{i},a:{i},name:q{q[0]}' for i, q in enumerate(qs)), '-hls_segment_filename', str(d / '%v/v.ts'), str(d / '%v/i.m3u8')]
sp.check_call(c)
sp.check_call(['ffmpeg', '-v', 'error', '-y', '-ss', str(min(3, dur / 4)), '-i', a.src, '-frames:v', '1', '-vf', side + 'scale=-2:480', '-q:v', '4', str(d / 'poster.jpg')])
subs = []
for l in ('es', 'ko'):
    if getattr(a, l): shutil.copy(getattr(a, l), d / f'{l}.vtt'); subs.append(l)
(d / 'meta.json').write_text(json.dumps({'duration': round(dur), 'subs': subs}))
size = sum(f.stat().st_size for f in d.rglob('*') if f.is_file())
print(f'{vid}  {dur/60:.1f}분  {size/1e6:.1f}MB  파일 {sum(1 for f in d.rglob("*") if f.is_file())}개')
# 첫 화질은 480p: 아이폰은 목록 맨 위 화질로 시작해요
m = d / 'master.m3u8'; L = m.read_text().split('\n'); i = next((k for k, x in enumerate(L) if x.startswith('q480/')), 0)
if i: v = L[i-1:i+1]; del L[i-1:i+1]; k = next(k for k, x in enumerate(L) if x.startswith('#EXT-X-STREAM-INF')); L[k:k] = v; m.write_text('\n'.join(L))
