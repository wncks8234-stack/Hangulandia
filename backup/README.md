# 서버 전체 백업 (2026-12-31 11:13 사장님)
- **무엇**: 로그인 계정 · 결제 · 공부 기록 등 모든 표(54개)와 표 모양 · 함수 · 규칙. 뺀 것: 공부 기록의 지난 사본(`state_backups`), 잠깐 쓰는 표(`web_video_tickets`), 비밀 값(Vault · 함수의 비밀값), 교재 PDF(원본은 R2 `yoolmi-lessons/book/`)
- **어디**: Cloudflare R2 비공개 버킷 `yoolmi-backup` → `full/<날짜>/r<번호>/part-0001.ndjson.gz …` + `manifest.json`(표마다 줄 수). 30일 뒤 저절로 지워짐(버킷 규칙 `delete-after-30-days`)
- **언제**: 매일 새벽 4:25(한국). 안 되면 5:25 · 6:25에 다시. cron `full-backup-daily` → `backup_kick()` → 함수 `full-backup` → 문지기 Worker `yoolmi-backup`(`worker.js`, 넣기만 됨) → R2
- **확인**: `select id, day, ok, err, done_at, parts from backup_runs order by id desc limit 5`. 이틀 동안 안 되면 관리자 화면에 불이 들어옴
- **지금 한 번 더**: `backup_kick()`은 그날 이미 됐으면 아무것도 안 함. 꼭 더 하려면 `video/README.md`의 `book-sync`처럼 `full-backup`을 몸 `{}`로 부름
- 돈: 지금 하루 0.26MB. R2 무료 10GB 안. 학생 1,000명이면 한 달 약 1~2GB로 어림

## 되살리기 (사장님 허락 뒤에만)
1. Cloudflare → R2 → `yoolmi-backup` → 날짜 폴더의 파일을 모두 내려받아 한 폴더에. **학생 정보와 결제가 들어 있으니 저장소 · 대화에 올리지 말고, 끝나면 지움**
2. 새 데이터베이스에 `supabase/migrations`를 차례로 넣음(모양이 다르면 백업의 `_schema` 줄과 견줌)
3. `python3 backup/restore.py <폴더> <postgres 주소>`(줄 수만 확인) → 맞으면 끝에 `--yes`
4. 비밀 값 다시 넣기: Vault `recon_secret` · `paddle_api_key`, 함수 비밀값 `PADDLE_WEBHOOK_SECRET`. cron 다시 켜기. 구글 로그인 설정
- 시험한 것(12/31): 서버 사본에서 백업 → 빈 데이터베이스에 되살림 → 46개 표가 모두 같음. 실제 서버의 54개 표 1,136줄도 백업 글을 다시 줄로 바꿔 견줘 모두 같음. **안 해 본 것: 실제 R2 파일을 내려받아 새 Supabase 프로젝트에 되살리기**
