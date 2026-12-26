# 단어 탐험 캠프의 집 그림 (2026-12-26 사장님: 외운 묶음 수로 집이 자람. 씨앗 3 · 새싹 3 · 꽃잎 4)

첫 모습은 지금 앱의 집. 새로 받을 그림 10장. 대화 3개(집마다 하나), 첨부는 refs/의 집 그림 한 장. 한 장씩 차례로 요청.

공통 문장(첫 요청 앞에 붙임)

> Use the attached picture as the exact style and design reference: flat cute children's-app illustration, soft pastel colors, clean dark-brown outline of the same thickness, light cel shading, front view, same camera angle. Draw ONLY the house on a pure white background (#FFFFFF). No sky, no ground, no shadow on the ground, no people, no animals, no text, no letters, no numbers. Keep the whole object inside the frame with a small margin. Square image, one single object, centered. It must clearly be the SAME house, grown bigger and nicer, not a different house. Night version: windows and door inside are dark (lights off).

## 대화 1 · 씨앗 텐트 (첨부 camp-tent.png)
1. `camp-tent-2`: The same cream tent, now a little bigger: a second small tent room is attached on the right side, a wooden plank floor in front of the door, one hanging lantern (light off) on a pole, a small patchwork rug, more bunting flags. Keep the yellow flag on top, the cream canvas, the bunting and the wooden crate.
2. `camp-tent-3`: The same tent grown into a cozy big camp tent: a tall main tent with two side rooms, a striped fabric awning held by two wooden poles over the door, plank floor, string of small round bulbs (off), flower pots, a little wooden mailbox without letters, a yellow flag on top. Still cream canvas with the same bunting.
3. `camp-tent-3-day`: Exactly the same picture as the last one, same size and position, but a bright morning: door curtains open and tied, the inside is light beige, small laundry line, white and yellow flowers blooming at the base.

## 대화 2 · 새싹 나무집 (첨부 camp-treehouse.png)
1. `camp-treehouse-2`: The same tree and the same red-roof tree house, now with a second smaller room built on the left branch, joined by a short rope bridge, a rope swing hanging from a branch, and one more window. Same tree shape, same ladder, same lantern (off).
2. `camp-treehouse-3`: The same tree grown into a small tree-house village: the main red-roof house with a second floor, the left room, a tiny round lookout nest near the top of the tree, a wooden slide going down on the right, a balcony with flower boxes, several lanterns (off).
3. `camp-treehouse-3-day`: Exactly the same picture as the last one, same size and position, but a bright morning: windows and doors open, white curtains moving, laundry on the balcony, small flowers in the bushes.

## 대화 3 · 꽃잎 꽃집 (첨부 camp-petalhouse.png)
1. `camp-petalhouse-2`: The same pink flower-petal roof house, now with a small round side room on the right that has its own little petal roof, a flower arch over the gate, and a stone path of three stones. Keep the flower on the tower, the fence and the round wooden door.
2. `camp-petalhouse-3`: The same house grown bigger: a second floor under the petals with a small balcony, side rooms on both sides, a glass flower greenhouse on the left, a taller tower with the pink flower on top, more flowers on the fence.
3. `camp-petalhouse-4`: The same house at its most beautiful: a little flower palace, with a large layered petal roof, two towers with pink flowers of different heights, balconies, side rooms, greenhouse, climbing roses, a small round fountain in front. Still cute and rounded, same colors, not too detailed.
4. `camp-petalhouse-4-day`: Exactly the same picture as the last one, same size and position, but a bright morning: windows and doors open, white curtains, flowers fully bloomed, water sparkling in the fountain.

## 받은 뒤
- 검사: 글자 없음, 흰 배경, 외곽선 두께, 원래 집과 같은 집으로 보이는지, day 그림이 밤 그림과 같은 자리인지.
- 배경 지우고 폭 900 안팎 webp로 `assets/media/`에 저장. 불 켠 그림(`-lit`)은 창문 · 문 · 등만 노랗게 칠해서 직접 만듦(그림 자리가 어긋나지 않게).
- `src/screens/Quiz.dc.html`의 `HN=[1,1,1]`을 받은 수로 올리고, `WGP`에 창문 빛 자리를 넣으면 켜짐. 기준: 씨앗 10 · 20묶음, 새싹 20 · 45, 꽃잎 20 · 45 · 75.
