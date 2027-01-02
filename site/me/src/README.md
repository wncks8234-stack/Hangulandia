# 학생 공간 원본 (무료 · 유료 같은 화면)

`order.txt` 차례대로 이어 붙이면 me.html 하나가 됨(`site/me/build_me.py`). **한 화면을 고칠 때는 아래 표에서 그 파일만 읽기.** 전체를 읽지 않기.
- 차례가 중요함(CSS는 뒤가 이김, JS는 앞에서 만든 값을 뒤에서 씀). 새 파일을 만들면 `order.txt`에 넣기
- 모든 js는 한 함수 안에 있음(`01-body.html`에서 열고 `99-end.html`에서 닫음). 함수와 변수는 파일이 달라도 서로 보임
- 무료인지 유료인지는 `isPaid()`. 무료 홈은 `10-home.js`가 아니라 `09-home-parts.js`의 `homeFree`
- 보기: `python3 site/me/view.py '#/lesson/LH-1'` → `/tmp/me-view.png` 한 장(왼쪽 무료, 오른쪽 유료, 폰 · 컴퓨터)

| 화면 | js | css |
|---|---|---|
| 글 · 언어 · 공통 | 01-core | 01-base |
| 로그인 · 서버와 말하기 | 02-login-api, 04-state | 01-base |
| 보기용 가짜 학생(?demo=1) | 03-demo-data | |
| 홈 · AI가 하는 말 · 앱 정원 | 09-home-parts, 10-home | 11-home-ai-garden |
| 처음 온 학생(무료 질문 · 안내) · 홈 화면 바로가기 | 30-first-visit | 12-help-free |
| 결제한 학생 온보딩(열렸어요 → AI → 휴대폰 → 내 수업에서 해 보기). 보기 `&onb=1` | 33-welcome, AI 고르기는 07-ai-goal의 vOnboard | 16-welcome |
| 무료로 처음 온 학생 온보딩(까닭 → 한글 읽나 → 첫 낱말 → 첫 강의)과 첫 조각 뒤 `#/seed`. 보기 `&none=1&new=1` | 34-free-start | 17-free-start |
| 이용이 끝날 때(7일 전 · 3일 전 · 늘린 동안 앱 닫힘 · 끝난 뒤). 보기 `&left=3` · `&left=2&ext=1` · `&left=-10` | 35-access-end, 13-app-page의 pgExt | 11-home-ai-garden |
| 화면 시작 · 바뀌는 움직임 · 주소 | 29-router, 31-start | 02-menu-lessons |
| 메뉴 · 계정 · 탈퇴 | 08-menu-account | 02-menu-lessons, 09-account-help |
| 오늘의 카드 | 32-daily-card | 10-daily-card |
| 내 수업(담기 → 입장하기 → 수업 화면) | 18-lesson-parts, 19-class-enter, 12-class-windows | 13-class-room, 15-class-frame |
| 수업 화면의 교재 · 형광펜 · 메모 | 20-textbook, 21-textbook-notes | 14-class-textbook |
| 영상 재생 · 본 시간 저장 | 22-video-player | |
| 강의 목록 · 레벨 | 11-class-list | 02-menu-lessons, 03-class-home |
| AI 학습 플래너 | 05-ai-planner, 06-ai-tune, 07-ai-goal | 06-exam-ai, 08-ai-coach |
| 결제 · 레벨 고르기 · 선물 | 14-billing, 17-payment, 17-payment-oxxo(OXXO · 계좌이체), 24-gift | 04-test-gift-billing, 09-account-help |
| 레벨 테스트 | 23-level-test | 04-test-gift-billing |
| 시험 · 수료증 · 다음 레벨 | 26-level-up-exam | 06-exam-ai |
| 인쇄하기 · 단어장 | 27-wordbook-print | |
| 질문하기 | 25-help-chat | 09-account-help, 12-help-free |
| 앱 받기 | 13-app-page | |
| 흐름 기록(어디서 멈추나 · 환불 까닭)과 관리자 '흐름' 탭. 보기 `&admin=1#/admin` → 흐름 | 36-flow, 상세 페이지 쪽은 `site/pages/frame/flow.js` | 18-flow |
| 영상에서 멈춤 · 건너뜀 · 나간 순간 기록(서버 watch_log, 스위치 app_config.watch_log). 시험 `node tools/qa/watch.js` | 36-watch, 부르는 곳은 22-video-player | |
| 관리자 화면 | 15-admin, 16-admin-office, 28-notice | 07-admin |
