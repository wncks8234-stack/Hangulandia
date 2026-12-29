여행 영상 1부(앱 여행 29초) 찍기 · 합치기. 원래 자리는 /home/claude/film (경로가 코드에 적혀 있음).
1. dev를 /home/claude/dev에 받고 `python3 tools/build.py` (12-29에는 264f2ba4)
2. `python3 rec.py` → fr/ (앱 시계를 앞당겨 8시간 여행을 찍음. 표는 서울 20)
3. first.png = 이야기 첫 장면, fx/ = 앱 효과음(src/shell/shell.js의 tapMake · fxMake~3에서 뽑음), usual.mp3 = 율미가 늘 쓰는 곡(저장소에 안 올림. 없으면 임시로 m3_2)
4. `python3 snd.py` · `ZOOM=1 python3 comp.py go 0` · `go 1` → v0+v1을 p1.mp4로 · `bash join.sh` → out.mp4
2부는 ../film4t.py: story.wav(m4_12를 56초로 늘린 것)를 BGM으로 `python3 film4t.py go` → story.mp4
음악만 바꿀 때: usual.mp3를 넣고 snd.py → join.sh

12-29 3판: 2부를 뽑기 전에 `python3 planes.py` · `python3 friends.py`를 한 번씩(비행기 · 친구를 떼어 낸 그림이 art/에 생김), `python3 tripapp/storysnd.py`로 story.wav.
