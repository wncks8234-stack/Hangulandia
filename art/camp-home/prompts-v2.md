# 새싹 · 꽃잎 큰 집 다시 받기 (12/26 23:32)

율미: "너무 AI 같아. 반복적인 무늬가 너무 많음."
까닭: 요청문에 "방 세 개", "줄지은 창문", "겹겹 꽃잎 지붕", "등불 많이"라고 적어서 같은 모양을 복사한 그림이 됨. 좌우도 똑같음.
새 규칙: **집마다 생각 하나.** 같은 모양은 두 번 그리지 않음. 창문은 많아야 3개이고 모두 다르게. 울타리 · 난간 줄 · 꽃 덤불 · 구슬 전구 없음. 좌우를 다르게. 빈 벽을 넓게.

받는 순서: 새 대화 2개. **먼저 `camp-treehouse-3`과 `camp-petalhouse-4` 2장만 받아 사장님께 보여 드리고, 좋다고 하시면** 나머지 3장. 앱에 넣는 것도 허락 뒤.
저장 이름은 같은 이름에 v2를 붙임.

## [공통] 대화의 첫 요청 앞에
```
Use image generation. Do not write SVG or code.
Draw one house for a Korean-learning app. The attached picture is the smaller, earlier version of this house. Keep its soft pastel colors, its dark-brown outline and its flat gentle shading, so both clearly belong to the same place. Do not copy its repeated details.

This must look like one illustrator designed it by hand around ONE clear idea:
- Never repeat a shape. Every window, roof part and plant is a different size and shape. At most 3 windows in the whole picture, all different.
- Left and right sides are clearly different. No mirror symmetry, no stacked identical floors, no copies of the same little house.
- Large calm empty walls. Few parts, big simple shapes, a strong silhouette that is easy to recognise when it is small.
- Slightly uneven hand-drawn lines, small natural irregularities.
- NO fences, NO rows of railing posts, NO rows of windows, NO scalloped rows, NO garlands, NO bulb strings, NO scattered little flowers, NO decorative filling.
Front view, only the house on a pure white background (#FFFFFF). No sky, no ground, no cast shadow, no people, no animals, no text, no letters, no numbers. The whole object is inside the frame with a small margin. Square image. It is night: the inside of the windows and door is dark, lights off.
```

## 대화 1 · 새싹 (첨부 refs/camp-treehouse.png)
**camp-treehouse-3** 나무를 감싸 안은 집 하나
```
The idea: the tree and the house have grown together into ONE big comfortable home. Same round green tree, but older, with a thick leaning trunk. One wide house wraps around the front of the trunk, and a big branch grows right through its roof. One large soft red roof that dips lower on the left side; at the right a small taller attic room with a plain green mossy roof. One very large round window on the left, one tiny square attic window, one rounded wooden door. A simple plain wooden deck without railing posts, one broad curved stair going down on the right side, one hammock hanging from a branch on the left, one single lantern beside the door. Nothing else.
```
**camp-treehouse-3-day**
```
Exactly the same picture, same size and position, only now it is a bright morning: door and round window open, light cream inside, one white curtain moving a little in the wind. Same pure white background. Add nothing else.
```

## 대화 2 · 꽃잎 (첨부 refs/camp-petalhouse.png)
**camp-petalhouse-4** 커다란 꽃 한 송이가 지붕인 호텔
```
The idea: the whole hotel lives under ONE enormous open pink flower. A tall smooth cream building with soft rounded walls, a little wider at the bottom. Its roof is a single giant flower seen from the side, with only 5 very large petals: each petal has a different width and bends differently, one long petal hangs low over the entrance on the left like an awning. The yellow heart of the flower on top is a small round roof terrace. On the right side one thick green stem climbs up the wall and ends in one big closed bud, which is a small tower room. One tall arched window high up, one small oval window lower on the right, one wide round-topped wooden double door left of the middle, with one plain pink carpet in front. Large empty cream walls. Nothing else.
```
**camp-petalhouse-3** 꽃 여관 (4번과 같은 집이 아직 작을 때)
```
Now draw the same house when it was younger and smaller, in the same style: only two floors high, the big flower on the roof is still half open with 4 large different petals, the green stem on the right is short and has only a leaf, no bud room yet. One arched window, one small oval window, a single round-topped wooden door left of the middle, no carpet. Large empty cream walls. Same pure white background. Nothing else.
```
**camp-petalhouse-4-day** (앞의 4번 그림을 첨부)
```
Exactly the attached picture, same size and position, only now it is a bright morning: the double door and the arched window are open, light cream inside, one white curtain. Same pure white background. Add nothing else.
```

## 검사
같은 모양이 두 번 나오나 · 좌우가 똑같나 · 창문 3개 이하 · 작게 줄여도 알아보이나 · 두 번째 모습(지금 앱의 집)과 한 가족 같나.

## 대화 3 · 씨앗 (12/28 더함, 첨부 refs/camp-tent.png)
**camp-tent-3** 살림집이 된 큰 텐트
```
The idea: the little tent has become ONE roomy, comfortable canvas lodge. One tall main tent with a gently leaning wooden pole and the same single yellow flag on top. A low side room of the same cream canvas grows out of the right side only, with its own sloping roof and a crooked little stove pipe. On the left side one wide canvas awning is held up by a single wooden pole. The tall entrance is a little left of the middle, with one curtain tied to one side. One small round window in the right room. A simple plain wooden floor in front. One wooden chair under the awning. One sewn patch. Large calm cream canvas. Nothing else.
```
**camp-tent-3-day** 새싹의 -day 요청과 같음.

## 12/28 받은 결과
7장 모두 받아 dev에 넣음. 꽃잎 4번 요청으로 나온 그림이 낮고 아담해서 **꽃 여관(3번)** 으로 쓰고, 같은 대화에서 "같은 집이 두 배로 자란 탑"을 부탁해 꽃 호텔(4번)을 받음. 원본 `src/`, 자르기 `cut.py`.

12/28 13:14 사장님: 4번이 "너무 길쭉해서 잘리니까 좀 다르게" → 옆으로 넓은 호텔로 다시 받음(왼쪽 2층 꽃집 + 줄기 + 잎 한 장이 지붕인 별채 + 튤립 방, 폭:높이 약 1:1). 챗GPT는 다른 맥북(Browser 3556)에서.
