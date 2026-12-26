# 카페 1 · 2 · 3단계 그림: 약간 한옥 느낌 (2026-12-26)

사장님 12:54: "카페 123단계 이미지를 약간 한옥 느낌 나도록 디자인 개선"

쓰이는 곳: 카페 탭의 큰 그림(`cf-cafe-s1 · s2 · s3.webp`, 720×1080). 오른쪽 아래에 토순이가 앱에서 따로 올라가요.
**사장님 13:11: "그래도 우리 앱 그림체하고 완전히 다르면 안된다."** → 새로 그리지 않고 지금 그림을 고쳐 그리는 방식으로 부탁하고, 그림체가 다르면 앱에 넣지 않아요.

생각: 지금의 따뜻한 색과 구도는 그대로. 지붕 · 창문 · 기둥 · 마당만 한옥으로. 궁궐처럼 크고 화려하지 않게.

## 하는 법
ChatGPT 새 대화 하나에서 **2단계 → 1단계 → 3단계** 순서(2단계가 기준 집). 첫 요청에 refs 6장을 모두 첨부.
틀리면 같은 대화에서 그 부분만 다시(최대 2번).

## 첫 요청: 2단계 아늑한 카페 (첨부 6장)
```
Use image generation. Do not write SVG or code.

Pictures 1, 2 and 3 are the three growth stages of a small carrot cafe in my Korean-learning app. Picture 4 shows how they appear on the phone. Picture 5 shows how Korean traditional houses (hanok) are drawn in my app. Picture 6 is my art style sheet: the current cafe, a hanok from my app and my main character.

MOST IMPORTANT: the art style must not change. This is an EDIT of my existing picture, not a new illustration. Placed next to the old picture, it must look drawn by the same artist on the same day:
- same warm brown outlines, same line thickness, same rounded chubby shapes
- same flat soft colouring with only light shading, same pastel honey, cream and fresh green palette
- same trees, bushes, small white flowers, clouds and path as in picture 2
- same amount of detail: large simple roof tiles (about 8 to 10 rows across), no tiny realistic tiles, no wood grain, no stone texture
Not realistic, not watercolour, not ink painting, not anime background, not 3D.

Right now the cafe looks like a European cottage. Change only the building parts so it has a slight, gentle Korean hanok feeling: at first glance it is still my same carrot cafe. A cozy neighbourhood cafe, NOT a palace and NOT a temple.

Start with STAGE 2 (picture 2). Keep from picture 2: the same camera angle, the building on the left side at the same size, the path curving to the front, the warm honey and cream colours, the soft evening sky, the round wooden carrot sign, the brown outlines and the soft storybook colouring, the climbing leaves and small white flowers on the house, and the small table with two chairs in front.

Change to hanok:
- roof: low Korean tiled roof (giwa) in soft light warm grey like picture 5 (never black), rows of rounded tiles, eaves that curve up gently at the corners, round roof-end tiles. No chimney.
- walls: cream plaster between plain honey-coloured wooden pillars and beams, on a low stone base
- window and door: wooden lattice (changsal) with warm light shining through hanji paper; one part of the window open so the cakes and drinks inside can be seen
- a narrow wooden porch (toenmaru) along the front
- two brown onggi jars next to the door instead of the barrel
- the yellow and white awning stays, a little smaller, under the eaves
Change nothing else and add nothing else.

Keep EMPTY: the lower right part of the picture (right 55%, bottom 55%) is only path and grass. My app places a character there. The top left and top right corners stay calm (sky, leaves), because small labels sit there.

Rules: no text, no letters, no characters, no animals, no people, no flags. No red-green palace painting (dancheong). No Chinese or Japanese style: no red round lanterns, no torii, no strongly upturned roof corners, no cherry blossoms. Not too many decorations, no sparkles, no glow effects, no glossy 3D look. It must look hand-drawn, not AI-looking. Portrait 1024x1536.
```

## 1단계 작은 가게
```
Very good. Now STAGE 1, the first tiny shop of the same owner, in exactly the same art style, outlines, camera angle and colours as the picture you just made and as picture 6. Edit picture 1: the big tree on the left, the bright morning sky and the wooden cart selling carrot juice stay.
Change: the cart has a small straw-thatched roof (choga) on plain wooden posts with a cream cloth tied under it. The counter front is wooden lattice. On the counter: the glass jar of carrot juice, one cup and a woven basket of carrots. The round wooden carrot sign hangs from the roof beam. Next to the cart one onggi jar and one small wooden stool.
It must look clearly smaller and simpler than stage 2. Same empty area at the lower right, same rules.
```

## 3단계 소문난 카페
```
Now STAGE 3, the same cafe after it became famous, in exactly the same art style, outlines, camera angle and colours as the picture you just made and as picture 6. Edit picture 3, do not invent a new scene.
It is clearly the stage 2 house grown bigger: same grey tiled roof, same wooden pillars, same lattice windows with warm light, same round carrot sign, now with two floors. The upper floor is an open wooden pavilion (numaru) with a simple railing and one low table. The yard keeps the tables, chairs and stepping stones of picture 3, plus a few onggi jars. Two plain cream paper lanterns hang under the eaves. Nothing else is added.
Lively, but not crowded and not a palace. Same empty area at the lower right, same rules.
```

## 검사
- **그림체 먼저**: 지금 그림, 새 그림, 토순이를 나란히 놓고 봄. 선 색과 굵기, 색의 진하기, 자세한 정도, 나무와 구름 모양이 같아야 함. 하나라도 다르면 다시(최대 2번). 그래도 다르면 앱에 넣지 않고 사장님께 먼저 보여 드림.
- 앱에 넣기 전에 토순이를 얹은 카페 탭 화면으로 사장님 확인.
- 세 장이 같은 가게가 자란 것처럼 보임(지붕 색 · 나무 색 · 당근 간판)
- 오른쪽 아래가 비어 있음, 위 두 구석이 조용함
- 한국 한옥으로 보임(중국 · 일본 느낌 없음), 글자 없음, 지금 앱 색과 어울림

## 앱에 넣기
720×1080 webp로 `assets/media/cf-cafe-s1 · s2 · s3.webp` 교체, `build_cafe.py`의 `cf-cafe-s…webp?v=2`를 `?v=3`으로 → 카페 탭 3단계를 폰 크기별로 확인 → `sh tools/qa/cafe-all.sh` → dev만.
