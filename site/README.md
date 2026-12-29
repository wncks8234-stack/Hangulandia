# coreanayoolmi.com 사이트 만들기

- 만들기: `python3 site/build_site.py /tmp/site` (따로 받을 것 없음)
- 올리기: `bash site/release.sh "바뀐 점"` → `site-live` 가지 → Cloudflare가 저절로 올림. **사장님이 "올려"라고 했을 때만**
- 보기: `python3 site/view.py`(상세 페이지), `python3 site/me/view.py`(학생 공간 무료 · 유료)

- `pages/`: 상세 페이지(es · ko) · 처리방침 · 약관 원본. `pages/README.md`부터
- `blobs/`: 페이지가 `/_blob/<id>`로 부르는 그림과 인사 영상
- `me/`: 학생 공간(/me). 원본은 `me/src/`(화면별 조각, `me/src/README.md`에 찾는 표), 그림 `img/`, PDF 보기 `pdfjs/`(pdfjs-dist 6.2.108 legacy, Apache-2.0)
