# 단어 탐험 캠프의 집 그림 (2026-12-26 사장님)

> **12/26 23:32 율미: "단어의 집 너무 별로. 텐트는 그럭저럭. 새싹하고 꽃잎은 너무 AI 같아. 반복적인 무늬가 너무 많음."**
> → 씨앗 3장과 `camp-treehouse-1`, `camp-petalhouse-1`은 그대로. **`camp-treehouse-3`, `-3-day`, `camp-petalhouse-3`, `-4`, `-4-day` 5장은 `prompts-v2.md`로 다시 받기.** 아래의 그 5장 요청문은 쓰지 않음.

"외운 묶음 개수 누적으로. 씨앗 모습 3개, 새싹 3개, 꽃잎 4개." · "처음에는 누추한 곳에서 자다가 점점 호텔급으로."
지금 앱의 집은 땅마다 **2번째 모습**. 새로 받을 그림 10장. 대화 3개(집마다 하나), 첨부는 refs/의 집 그림 한 장. 한 장씩 차례로.

공통 문장(첫 요청 앞에 붙임)

> Use the attached picture as the exact style and design reference: flat cute children's-app illustration, soft pastel colors, clean dark-brown outline of the same thickness, light cel shading, front view, same camera angle. Draw ONLY the house on a pure white background (#FFFFFF). No sky, no ground, no shadow on the ground, no people, no animals, no text, no letters, no numbers. Keep the whole object inside the frame with a small margin. Square image, one single object, centered. It must clearly belong to the same place and family of house as the reference. Night version: windows and door inside are dark (lights off).

## 대화 1 · 씨앗 (첨부 camp-tent.png)
1. `camp-tent-1` 누추한 첫 잠자리: A humble, shabby but cute first shelter, the "before" version of this tent: a small low lean-to made of an old faded cream cloth with several patches, tied with rope to two crooked sticks, one corner drooping, a thin straw mat inside, one small dented pot. No flag, no bunting, no crate. Clearly smaller and poorer than the reference, but cozy, not scary or sad.
2. `camp-tent-3` 호텔급 텐트: The luxury glamping version of this tent, like a five-star hotel tent: a tall cream canvas pavilion with two side rooms, scalloped awning with gold trim over a wooden deck, a short red carpet at the door, two potted round trees, warm bulb strings and lanterns (all off), the same bunting and the yellow flag on top.
3. `camp-tent-3-day`: Exactly the same picture as the last one, same size and position, but a bright morning: door curtains open and tied, light beige inside, flowers blooming at the base. Same pure white background, same outline, nothing else in the picture, no text.

## 대화 2 · 새싹 (첨부 camp-treehouse.png)
1. `camp-treehouse-1` 누추한 첫 나무집: The "before" version of this tree house on the same tree: only a few uneven old planks laid on the branch, a small roof made of big leaves and one patched cloth, a knotted rope instead of the ladder. No red roof, no walls, no balcony, no lantern. Clearly poorer than the reference, but cute and cozy.
2. `camp-treehouse-3` 나무 위 호텔: The luxury tree-top hotel version on the same tree, now bigger: three connected red-roof rooms on different branches, round windows, rope bridges, a wide balcony with flower boxes, a spiral wooden staircase around the trunk, a little round lookout at the top, many lanterns (all off).
3. `camp-treehouse-3-day`: Exactly the same picture as the last one, same size and position, but a bright morning: windows and doors open, white curtains, small flowers in the bushes. Same pure white background, same outline, nothing else in the picture, no text.

## 대화 3 · 꽃잎 (첨부 camp-petalhouse.png)
1. `camp-petalhouse-1` 누추한 첫 꽃집: The "before" version of this flower house: a tiny one-room hut with cracked cream walls, a roof of only a few small faded pink petals with one petal patched with cloth, one small window, a crooked little plank door, a broken low fence. No tower, no big flower. Clearly poorer and smaller than the reference, but cute and cozy.
2. `camp-petalhouse-3` 꽃 여관: The bigger inn version of the reference house: two floors, a small balcony, round side rooms on both sides with their own petal roofs, a taller tower with the pink flower on top, a flower arch at the gate.
3. `camp-petalhouse-4` 꽃 호텔: The grand flower hotel, the finest house of all: wide three-floor building with layered pink petal roofs, two towers with pink flowers at different heights, rows of round windows and balconies, a big double door with an awning and a short pink carpet, climbing roses, a small round fountain in front. Luxurious but still cute and rounded, same colors, not too detailed.
4. `camp-petalhouse-4-day`: Exactly the same picture as the last one, same size and position, but a bright morning: windows and doors open, white curtains, flowers fully bloomed, clear light-blue water in the fountain. No sparkles. Same pure white background, same outline, nothing else in the picture, no text.

## 받은 뒤
- 검사: 글자 없음, 흰 배경, 외곽선 두께, day 그림이 밤 그림과 같은 자리인지, 첫 모습이 무섭거나 슬퍼 보이지 않는지.
- 배경 지우고 폭 900 안팎 webp로 `assets/media/`에 저장. 불 켠 그림(`-lit`)은 창문 · 문 · 등만 노랗게 칠해 직접 만듦.
- `src/screens/Quiz.dc.html`의 `HA`를 1로 바꾸고 `WGP`에 창문 빛 자리를 넣으면 켜짐.
