# 가상 학생 30명 시뮬레이션 (서버 사본)
진짜 서버는 쓰지 않아요. 작업 공간에 PostgreSQL 16을 켜고 supabase/migrations를 넣은 뒤, ft.c(시계 바꾸기)로 날짜를 앞으로 돌려요.
- rebuild.sh: 서버 사본 만들기 (/tmp/pgsim, 포트 5544)
- sim.js: 30명이 160일 동안 실제 서버 함수를 부름 (`ONLY=1,2 DAYS=60 SEED=7 node sim.js`). save_state_v5가 있어야 해요
- uisim.js: 대표 8명이 진짜 앱(HL_FORCE_AUTH=1 시험 빌드)을 날마다 열어 오늘 미션을 채움
- me.js: 학생 공간을 0 · 44 · 54일에 열어 봄
- pace.js: 서버 없이 시험 빌드로 50일(새싹 · 꽃잎 100일)을 세 가지 방법과 습관별로 살아 봄. `python3 tools/build.py && ONLY=slow,week node tools/qa/month/pace.js` → /tmp/pace/<이름>.json · png
