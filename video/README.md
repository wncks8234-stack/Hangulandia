# 강의 영상 (Cloudflare R2)
- `encode.py <원본> lh-2 --es 자막.vtt` → `out/<영상 이름>/` (360·480·720p, 10초 조각). 이 폴더를 비공개 R2 버킷 `yoolmi-lessons`에 올려요. `lib/*.js`는 버킷의 `_lib/`에.
- `worker.js` = 문지기. 표(ticket)를 서버 `web_video_check`로 확인하고 영상만 내보내요. 비밀 키 없음.
- 강의 연결: `web_lessons.bunny_video_id = 'r2:<영상 이름>'`, `app_config.video_host = "https://<문지기 주소>"`.
- 서버: `supabase/migrations/20261227000010_r2_video.sql` (**2026-12-27 기준 아직 적용 안 함**).
