# 상세 페이지 · 처리방침 · 약관 원본

2026-12-29에 상세페이지 아티팩트에서 옮김. **이제 원본은 여기.** 아티팩트는 시안을 볼 때만 씀.
올라가 있던 판(site-live c599a426)과 글 · 그림 · 틀이 모두 같은 것을 확인하고 옮김.

| 고칠 것 | 파일 |
|---|---|
| 스페인어 페이지 글 · 구조 | `es.html` |
| 한국어 페이지 글 · 구조 | `ko.html` |
| 두 페이지의 모양(css) | `detail.css` 하나. 한쪽에만 쓰는 줄은 맨 앞에 `/*@es*/` · `/*@ko*/` |
| 움직임 · 누르면 바뀌는 것 · 레벨 내용 | `es.js` · `ko.js` |
| 처리방침 · 약관(두 언어 함께) | `privacy.html` · `terms.html` |
| 검색 · 공유에 보이는 글 | `*.head.html`, 페이지 제목은 `frame/map.json` |
| 그림 | `files/`에 넣고 `@files/이름.jpg`로 부름 |

- **글을 고칠 때는 es와 ko를 같이.** 강의 수 · 가격 · 기간은 학생 공간 결제 화면과 같게
- 보기: `python3 site/view.py` → `/tmp/site-view.png`(스페인어 · 한국어 × 폰 · 컴퓨터 첫 화면), `python3 site/view.py full` → 처음부터 끝까지
- `frame/`은 화면 엔진 · 글꼴 · 기다리는 화면. 평소에는 읽지도 고치지도 않기
- 만들기: `python3 site/build_site.py /tmp/site`
