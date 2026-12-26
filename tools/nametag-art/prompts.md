# 이름판 그림 프롬프트 (ChatGPT)

> **12/26 20:20: 1 · 2번 이름판과 두루마리, 메뉴 아이콘 8개는 모두 받음. 다시 뽑지 않기.** 파일은 다른 맥북(Browser 3556) 다운로드의 hl-art-1-tag.zip(tag-1 · tag-2 · scroll), hl-art-6-map.zip(icons8).

한 대화에서 1번을 먼저, 이어서 2번을 보내세요. 그림이 나오면 원본 크기로 저장해 주세요.

## 1번 (첨부: style.png, shape-1.png)

```
Picture 1 is the art style of my app. Picture 2 has four rough shapes.
Redraw the four objects of picture 2 as polished game shop items, in exactly the art style of picture 1: warm dark-brown rounded outlines, soft flat colors, gentle two-tone shading, a small highlight, cute storybook look.

Object 1 (top left): a small wooden nameplate with a small round nail at each end and light wood grain.
Object 2 (top right): a wooden arrow signpost stuck in the ground, with little grass at the bottom of the post.
Object 3 (bottom left): a biscuit cookie with a scalloped edge and a smooth cream icing plate in the middle, with a few tiny sprinkles near the edge of the icing.
Object 4 (bottom right): an open paper scroll lying sideways, with a wooden roller and small gold knobs at each end.

Rules:
- Keep the same position, size and proportions as picture 2. Straight front view, no perspective.
- Leave the middle of every object empty and plain: a name will be written there later. No text, no letters, no numbers, no icons.
- Plain white background. No shadow on the background, no glow, no sparkles.
- Picture size 1536 x 1024.
```

## 2번 (첨부: style.png, shape-2.png)

```
Same art style as before (picture 1). Picture 2 has new rough shapes. Redraw them as polished game shop items in the same style.

Object 1 (top left): a fluffy white cloud with a soft blue outline, light blue shading at the bottom and small pink cheeks at both ends.
Object 2 (top right): a wide terracotta flower pot with a thick rim and an empty cream label on the front. The pot is empty, with nothing growing in it.
Bottom row, left and right: two identical wooden poles with a round gold top and little leaves at the bottom.
Bottom row, middle: four separate fabric flags with a pointed bottom, in pink, yellow, green and light blue, with a small stitched hem.

Rules:
- Keep the same position, size and proportions as picture 2. Straight front view, no perspective. Do not connect the flags or the poles, and do not draw any string.
- Leave the middle of every object empty and plain. No text, no letters, no numbers, no icons.
- Plain white background. No shadow on the background, no glow, no sparkles.
- Picture size 1536 x 1024.
```

## 3번 · 맵 '한글 이야기' 두루마리 (첨부: style.png, shape-3.png) — 12/26 12:03 사장님 확정

```
Same art style as before (picture 1). Picture 2 is a rough shape of an old Korean paper scroll hanging open. Redraw it as a polished storybook object in the same style: warm dark-brown rounded outlines, soft flat colors, gentle two-tone shading.

- Top and bottom: one straight wooden roller each, with light wood grain and a small gold knob at both ends. The two rollers look the same.
- Middle: warm cream hanji paper with straight left and right edges, very soft paper fibers, and a thin light-brown border line near the edges.

Rules:
- Keep the same position, size and proportions as picture 2. Straight front view, no perspective, no curl.
- Leave the middle of the paper empty and plain: a picture and a title will be placed there later. No text, no letters, no numbers, no icons, no seal.
- Plain white background. No shadow on the background, no glow, no sparkles.
- Picture size 1024 x 1024.
```

받은 뒤: 위 막대 · 종이 · 아래 막대 세 조각으로 잘라 Mapa.dc.html의 두루마리(scOpen · scRodT 움직임)에 넣기. 펼쳐지는 움직임과 가운데 세종대왕 그림 · 제목은 그대로. 한국어 390×844, 스페인어 360×640에서 확인하고 테스트 앱(dev)에만.

## 4번 · 홈 메뉴 + 미션 아이콘 한 벌 (첨부: icons-ref.png, home.png) — 12/26 13:58 사장님 요청

```
Picture 1 shows eight objects from my app. They were drawn at different times, so their outlines, colors and angles do not match. Picture 2 is the app home screen where they will sit on the wooden shelf at the bottom.
Redraw all eight objects as ONE matching icon set, in the storybook style of picture 2.

Keep the same 4 x 2 grid and the same order as picture 1:
Top row: 1) an open folded treasure map with a red dotted path and a red X, 2) a brown explorer backpack with a small carrot charm, 3) a light blue watering can, 4) a woven basket full of carrots.
Bottom row: 5) one large takeaway cafe cup with a carrot on the label, 6) an open honey-yellow leather explorer's handbook with small brass corners and a small green sprout drawn on the left page, 7) a brown spiral notebook with a yellow pencil, 8) a round glass flask with orange carrot juice.

What must match in all eight:
- The same warm dark-brown outline (#6E4426) with the same thickness, rounded and smooth.
- The same view: straight from the front, very slightly from above, standing flat on a shelf.
- The same soft two-tone shading with light from the top left, and one small highlight.
- The same warm palette: honey wood, cream, carrot orange, leaf green, with light blue only for the watering can.
- Simple, chunky shapes with few details. Each one must be easy to recognise when it is only 40 pixels wide.
- All eight look equally big and stand on the same line in their row, with clear white space between them.

Rules: no text, no letters, no numbers, no faces. No shadow on the ground, no glow, no sparkles. Plain white background. Picture size 1536 x 1024.
```

받은 뒤
- 검사: 8개 · 선 굵기 · 같은 각도 · 글자 없음. 40px로 줄여도 알아보이는지 눈으로 확인. 틀리면 그 부분만 최대 2번 다시.
- 자르기: 새 이름 `ic8-map · bag · can · basket · cafe · book · note · flask`(.webp).
- 바꿀 곳(Main.dc.html, 같은 것은 어디서나 같은 그림): 아래 선반 5개, 오늘의 미션 창, 물 주기 미션 화면(W.HLWater.pre 목록도), 추천 카드의 그림(RT · IC · IC2 · ic2).
  비법책 book · 글자 쓰기 note · 단어 탐험 bag · 퀴즈 텃밭 basket(지금 물 주기 화면은 당근) · 레시피 연구소 flask · 카페 영업 cafe.
- 당근 수 표시의 당근 그림은 그대로.
- 확인: 한국어 390×844, 스페인어 360×640, 밤 배경, 첫날 안내.
