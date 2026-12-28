#!/bin/bash
# 3편 합치기: bash make.sh [이야기 노래, 기본 m3_14s]   앱 부분을 새로 그리려면 APP=1
set -e; cd /home/claude/promo; B=${1:-m3_14s}
python3 - $B <<'P'
import sys,numpy as np,scipy.io.wavfile as w
SR,m=w.read(sys.argv[1]+'.wav');m=m.astype(np.float32)/32768;m=m if m.ndim==2 else np.stack([m,m],1);n=int(56*SR);o=np.zeros((n,2),np.float32);o[:min(n,len(m))]=m[:n]
for k,t,v in(('bell',21.35,.8),('combo',27.4,.55),('clink',31.3,.6),('bell',37.1,.55),('clink',40.6,.4)):
    a=w.read(f'/home/claude/film/fx/{k}.wav')[1].astype(np.float32)/32768;i=int(t*SR);o[i:i+len(a)]+=a[:,None]*v
w.write('/home/claude/film/story.wav',SR,(np.tanh(o)*32000).astype(np.int16))
P
[ -f /home/claude/film/story.mp4 ] || { BGM=/home/claude/film/story.wav python3 film3j.py go >/dev/null 2>&1; mv E3J_v.mp4 /home/claude/film/story.mp4; }
cd /home/claude/film; ffmpeg -y -v error -i story.mp4 -frames:v 1 first.png
if [ -n "$APP" ]; then python3 snd.py >/dev/null; export ZOOM=1; python3 comp.py go 0 2>/dev/null & python3 comp.py go 1 2>/dev/null & wait; printf "file v0.mp4\nfile v1.mp4\n" > li.txt; ffmpeg -y -v error -f concat -i li.txt -c copy p1.mp4; fi
T=$(ffprobe -v error -show_entries format=duration -of csv=p=0 p1.mp4); DL=$(python3 -c "print(int($T*1000)-130)")
ffmpeg -y -v error -i p1.mp4 -i story.mp4 -i mix.wav -i story.wav -filter_complex "[0:v]setsar=1,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[a];[1:v]setsar=1,format=yuv420p[b];[a][b]concat=n=2:v=1[v];[2:a]aresample=48000[x];[3:a]aresample=48000,adelay=$DL:all=1[y];[x][y]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.95[s]" -map "[v]" -map "[s]" -c:v libx264 -crf 22 -preset medium -c:a aac -b:a 192k -movflags +faststart out.mp4 2>/dev/null
