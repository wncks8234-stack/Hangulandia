# coreanayoolmi.com 사이트 만들기

1. 홈페이지 캔버스(상세페이지) 전체 보기 → 내보내기 → HTML 다운로드 (보드 하나만 받은 파일은 안 됨)
2. 손글씨 글꼴은 `me/hand.woff`에 있음(웹용으로 줄인 것). 없는 글자가 나오면 만들 때 알려 줌
3. `python3 build_site.py <다운로드.html> out` → out/ 폴더와 out.zip
4. 점검 후 out/ 내용을 `site-live` 브랜치에 커밋 · push(기록용)하고, 같은 파일을 zip으로 Cloudflare Pages 프로젝트 `coreanayoolmi`의 "배포 생성"에 올림(2026-12-27부터 coreanayoolmi.com은 Cloudflare Pages). push만으로는 안 올라감. `netlify.toml`은 zip에서 뺌. 사장님이 올리자고 할 때만. 옛 Netlify `cd-8cece92a5c`는 되돌릴 때를 위해 남겨 둠. 캔버스의 Send to Netlify는 쓰지 않음

- `blob_sha.json`: 페이지 스크립트 안 /_blob/<id> → sha256. 새 그림 id가 생기면 캔버스 list_assets로 추가
- `blobs/`: 다운로드 파일 안에 없는 그림 원본
- `me/`: 학생 공간(/me). 원본은 `me/src/`(화면별 조각, `me/src/README.md`에 찾는 표), 그림 `img/`, PDF 보기 `pdfjs/`(pdfjs-dist 6.2.108 legacy, Apache-2.0)
