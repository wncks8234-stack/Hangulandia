# 강의 영상 (Cloudflare R2)
- `encode.py <원본> lh-2 --es 자막.vtt` → `out/<영상 이름>/` (360·480·720·1080p, 화질마다 파일 하나). 이 폴더를 비공개 R2 버킷 `yoolmi-lessons`에 올려요. `lib/*.js`는 버킷의 `_lib/`에.
- `worker.js` = 문지기. 표(ticket)를 서버 `web_video_check`로 확인하고 영상만 내보내요. 비밀 키 없음.
- 강의 연결: `web_lessons.bunny_video_id = 'r2:<영상 이름>'`, `app_config.video_host = "https://<문지기 주소>"`.
- 서버: `supabase/migrations/20261227000010_r2_video.sql` (**2026-12-27 기준 아직 적용 안 함**).

- 맥북에서 만들 때는 5분씩 나눠 변환한 뒤 이어 붙여요(뒤에서 오래 돌리면 멈춤). 씨앗 1강 = `lh-1-9ace13a097` (1-1 · 1-2 · 1-3을 이은 34분 31초).

## 조각마다 따로 된 영상 (2026-12-29 사장님)
- `pieces.py lh-2 --fill 160 2-1.mp4 2-2.mp4@0@383.5 2-2.mp4@383.5`: 조각마다 완전한 영상으로 변환. `p1.m3u8` · `p2.m3u8`… = 조각만, `master.m3u8` = 전체(같은 파일을 이어 보여 주는 목록이라 저장은 한 번만).
- 조각 시작 · 끝 초는 `meta.json`의 `parts`. 강의에 연결할 때 `web_lesson_parts`의 start_s · end_s는 이 값을 정수로 내림(1.6초 안이면 같은 조각으로 알아봄).
- `worker.js`: 바깥 화면이 조각을 알려 주면 그 조각 영상만 불러옴. 바깥에는 전체 기준 시각으로 알려서 진도 · 본 시간 셈은 그대로. `parts`가 없는 영상(1강 옛 영상)은 전처럼 전체 영상에서 그 자리만 보여 줌.

## 교재 PDF (2026-12-30부터)
- 원본은 지금처럼 Supabase 보관함 `textbooks/<레벨>/`에 올리고 `web_lessons.pdf_path`를 잇는다. 그다음 **함수 `book-sync`를 한 번 부르면** 연결된 교재가 모두 R2 `book/<레벨>/`로 복사된다(원본은 남음). 이름은 `LH-1-20261230.pdf`처럼 날짜를 붙여 새 이름으로(같은 이름이면 학생 폰에 옛것이 남음)
- 부르는 법(Supabase SQL): `select net.http_post(url := '<프로젝트 주소>/functions/v1/book-sync', headers := jsonb_build_object('Content-Type','application/json','x-recon-secret',(select decrypted_secret from vault.decrypted_secrets where name='recon_secret')), body := '{}'::jsonb, timeout_milliseconds := 90000)` → `net._http_response`에서 `bytes`와 `r2`가 같은지 확인
- 잊어도 학생 화면은 옛 길(Supabase)로 연다. 끄기 = `app_config.book_r2`를 false로
- 지금 떠 있는 Worker = dev b13fb06의 `video/worker.js`(12/30 18:13, Cloudflare 버전 a5670b0c). 되돌릴 판은 배포 목록의 c5f59d02

## 무료는 첫 조각만 (2026-12-30 사장님, **12/30 18시쯤 서버 · 문지기 모두 올림**)
- 차례: `supabase/migrations/20261230000006_free_first_part.sql` 적용 → `worker.js` 배포 → 홈페이지. SQL이 아직 없으면 새 `worker.js`는 전처럼 전체를 틀어요(깨지지 않음).
- 무료 표(`web_video_tickets.part = 1`)로는 `p1` 파일 · 포스터 · 자막만 나가요. 조각이 나뉘지 않은 영상은 무료 표로 열리지 않아요.

## 주소와 방어 (2026-12-30 12:17 사장님)
- 주소는 `https://video.coreanayoolmi.com`(`app_config.video_host`). 옛 `yoolmi-video.wncks8234.workers.dev`는 끔. 되돌리기 = Cloudflare Worker `yoolmi-video` → 도메인에서 workers.dev를 켜고 `video_host`를 옛 주소로
- Cloudflare 규칙 `video too fast`(도메인 → Security → Security rules): `/e/ /v/ /b/ /_lib/`를 한 IP가 10초에 60번 넘게 부르면 10초 막음(429). 무료 요금제는 규칙 1개 · 10초 단위만 됨. 영상 하나를 시작할 때 약 16번 부름. 강의실처럼 한 인터넷을 여럿이 쓰면 늘려야 할 수 있음
- 무료 요금제의 하루 10만 번 한도는 남아 있음(소리 · 영상도 같이 셈). 판매 시작 때 월 5달러
