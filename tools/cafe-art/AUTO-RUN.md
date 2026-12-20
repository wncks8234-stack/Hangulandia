# 카페 그림 자동 진행표 (ChatGPT · Claude in Chrome)

첨부 그림: 저장소 `tools/cafe-art/refs/` (daniel.png · sofia.png는 사장님 폴더). 결과: 연결 폴더 `art-out/1밤` · `art-out/2밤`.
같은 "대화" 이름은 한 ChatGPT 대화에서 이어서, 이름이 바뀌면 새 대화.

1밤(12/20): 36장 · 2밤(12/21): 49장

## 진행 규칙
1. 시작 전: 크롬 연결 확인 → chatgpt.com 새 탭 → 로그인 확인 → refs를 연결 폴더로 복사 → 다운로드(그림 저장) 승인을 한 번에 받음.
2. 한 장마다: (새 대화면 새 채팅) → 첨부 올리기 → 프롬프트 붙여넣기 → 그림이 다 나올 때까지 기다림(최대 4분) → 원본 크기로 저장(이름 = 저장 이름) → 아래 검사.
3. 즉시 검사: 개수(13개·3자세·4칸·5칸·6마리·4대·5개), 흰 배경, 글자 없음, 같은 방향. 틀리면 같은 대화에서 "Please fix: …"로 그 부분만 다시(최대 2번), 그래도 안 되면 표시하고 다음으로.
4. 한도: "limit" 문구가 뜨면 멈추고 몇 장째인지, 풀리는 시간을 사장님께 알림 + 그 시간에 다시 이어서 하도록 예약.
5. 끝나면: 저장한 그림을 작업 공간으로 가져와 자르기·검사(check_art.py, 겹침 해시, 무늬 이음매, 세 단계 방) → 앱에 넣고 push.

## 1. [1밤] 대화 `theme-space` → `space-items.png`
첨부: ref-mint.jpg, ref-berry.jpg
```
Picture 1 and picture 2 are item sheets from my cafe game: 13 objects on a white background in a grid.
Make ONE new sheet with the SAME 13 objects, in the SAME grid positions, SAME sizes and SAME viewing angles, but in a new theme: "space station cafe".
Same order: 1 round table, 2 chair, 3 potted plant, 4 floor lamp, 5 glass showcase, 6 long counter, 7 door, 8 window, 9 hanging lamp, 10 wall decoration, 11 menu board, 12 small tea set, 13 stack of take-out cups.
Important: item 6 (counter) is a straight front-facing panel whose left and right edges match, so copies can be placed side by side to make a longer counter; no corner pieces. Tables and chairs must look good when 2 to 4 sets are placed in the same room. The showcase must be the same height as in picture 1.
Theme ideas: navy blue and lavender with silver and soft yellow star accents. Table like a floating saucer, chair like a little rocket, plant = a small alien plant in a planet pot, floor lamp with a moon shade, showcase with a round porthole style, counter with control-panel buttons, round airlock door, round porthole window with a little planet outside, hanging lamp like a small Saturn, wall decoration = framed star map, menu board like a screen, tea set with star pattern, cups with planet prints. Navy must stay soft and pastel, not dark.
Keep the soft pastel picture-book style, warm brown outlines, flat gentle shading exactly like pictures 1 and 2. Colors must stay soft and pastel.
Plain white background, objects not touching each other, no shadows on the background, no text, no numbers.
Landscape 1536x1024.
```

## 2. [1밤] 대화 `theme-space` → `space-tos.png`
첨부: tosuni-3-poses-reference.jpg
```
Picture 1 shows my bunny barista character in 3 poses: standing, pouring, holding a tray.
Draw the SAME bunny in the SAME 3 poses, same size and positions, same face and body, but wearing a new outfit: a cute pastel astronaut suit (lavender and white) with a small star badge; the helmet is pushed back behind the ears.
Only the clothes change. Hats never cover the ears. Keep the soft pastel picture-book style and warm brown outlines.
Plain white background, full body with feet, no shadows, no text, no logos. Landscape 1536x1024.
```

## 3. [1밤] 대화 `theme-space` → `space-wp.png`
첨부: ref-room.jpg
```
Draw one square, seamless, repeating pattern tile for a cafe wallpaper. Theme: soft lavender-navy with small stars, little planets and dots.
Completely flat, straight-on view. No perspective, no shadows, no light, no border, no objects.
The pattern must continue perfectly when copies are placed side by side and on top of each other. Small even pattern, no single big picture.
Colors and line style like picture 1 (soft pastel, warm brown lines). Fill the whole picture with the pattern. No text. Square 1024x1024.
```

## 4. [1밤] 대화 `theme-space` → `space-fl.png`
첨부: ref-room.jpg
```
Draw one square, seamless, repeating floor pattern tile, seen straight from above. Theme: pale silver-blue metal floor panels with small rivets.
Completely flat, no perspective, no shadows, no light, no border, no objects.
It must repeat perfectly side by side and top to bottom. Small even pattern. Colors like picture 1. No text. Square 1024x1024.
```

## 5. [1밤] 대화 `theme-space` → `space-strips.png`
첨부: ref-room.jpg
```
Draw two long horizontal strips, flat front view, no perspective, no shadow, on a plain white picture:
top strip = a wainscot panel for the lower wall, about 10 times wider than tall;
bottom strip = a thin ceiling molding, about 40 times wider than tall.
Both must repeat perfectly left to right. Theme: silver-blue panels with round porthole rivets / a row of tiny stars. Colors and line style like picture 1. No text. Landscape 1536x1024.
```

## 6. [1밤] 대화 `theme-candy` → `candy-items.png`
첨부: ref-mint.jpg, ref-berry.jpg
```
Picture 1 and picture 2 are item sheets from my cafe game: 13 objects on a white background in a grid.
Make ONE new sheet with the SAME 13 objects, in the SAME grid positions, SAME sizes and SAME viewing angles, but in a new theme: "candy land cafe".
Same order: 1 round table, 2 chair, 3 potted plant, 4 floor lamp, 5 glass showcase, 6 long counter, 7 door, 8 window, 9 hanging lamp, 10 wall decoration, 11 menu board, 12 small tea set, 13 stack of take-out cups.
Important: item 6 (counter) is a straight front-facing panel whose left and right edges match, so copies can be placed side by side to make a longer counter; no corner pieces. Tables and chairs must look good when 2 to 4 sets are placed in the same room. The showcase must be the same height as in picture 1.
Theme ideas: cookie brown, strawberry pink, mint and cream. Table like a macaron, chair like a cupcake, plant = a lollipop and gumdrop tree in a cup pot, floor lamp like a swirl lollipop, showcase with a biscuit frame and icing drips, counter like a chocolate bar with cream on top, door like a gingerbread house door, window with a wafer frame and icing, hanging lamp like a candy, wall decoration = a donut wreath, menu board like a chocolate plate, tea set with polka dots, cups with sprinkles.
Keep the soft pastel picture-book style, warm brown outlines, flat gentle shading exactly like pictures 1 and 2. Colors must stay soft and pastel.
Plain white background, objects not touching each other, no shadows on the background, no text, no numbers.
Landscape 1536x1024.
```

## 7. [1밤] 대화 `theme-candy` → `candy-tos.png`
첨부: tosuni-3-poses-reference.jpg
```
Picture 1 shows my bunny barista character in 3 poses: standing, pouring, holding a tray.
Draw the SAME bunny in the SAME 3 poses, same size and positions, same face and body, but wearing a new outfit: a pink baker dress with sprinkles, a cream-swirl apron and a little cupcake hat between the ears.
Only the clothes change. Hats never cover the ears. Keep the soft pastel picture-book style and warm brown outlines.
Plain white background, full body with feet, no shadows, no text, no logos. Landscape 1536x1024.
```

## 8. [1밤] 대화 `theme-candy` → `candy-wp.png`
첨부: ref-room.jpg
```
Draw one square, seamless, repeating pattern tile for a cafe wallpaper. Theme: cream with pink and mint candy stripes and tiny sprinkles.
Completely flat, straight-on view. No perspective, no shadows, no light, no border, no objects.
The pattern must continue perfectly when copies are placed side by side and on top of each other. Small even pattern, no single big picture.
Colors and line style like picture 1 (soft pastel, warm brown lines). Fill the whole picture with the pattern. No text. Square 1024x1024.
```

## 9. [1밤] 대화 `theme-candy` → `candy-fl.png`
첨부: ref-room.jpg
```
Draw one square, seamless, repeating floor pattern tile, seen straight from above. Theme: chocolate and biscuit checker tiles.
Completely flat, no perspective, no shadows, no light, no border, no objects.
It must repeat perfectly side by side and top to bottom. Small even pattern. Colors like picture 1. No text. Square 1024x1024.
```

## 10. [1밤] 대화 `theme-candy` → `candy-strips.png`
첨부: ref-room.jpg
```
Draw two long horizontal strips, flat front view, no perspective, no shadow, on a plain white picture:
top strip = a wainscot panel for the lower wall, about 10 times wider than tall;
bottom strip = a thin ceiling molding, about 40 times wider than tall.
Both must repeat perfectly left to right. Theme: wafer biscuit panels / pink icing drip. Colors and line style like picture 1. No text. Landscape 1536x1024.
```

## 11. [1밤] 대화 `walk-sq` → `walk-sq.png`
첨부: ref-walk-sq.jpg
```
Picture 1 shows one character from my game: standing pose and two walking poses, all facing the same direction.
Draw the SAME character, same size, same face, same clothes, same colors and line style, in a 4-frame walk cycle, facing the same direction as picture 1.
Put the 4 frames in one row, left to right, evenly spaced, all standing on the same ground line:
frame 1 = contact: front foot touches the ground, legs apart, arms swing opposite;
frame 2 = down: body slightly lower, weight on the front foot;
frame 3 = passing: the back leg passes under the body, body upright;
frame 4 = up: body slightly higher, the other foot steps forward.
Keep every frame the same height and scale. Plain white background, no shadows, no text, no numbers. Landscape 1536x1024.
```

## 12. [1밤] 대화 `walk-duck` → `walk-duck.png`
첨부: ref-walk-duck.jpg
```
Picture 1 shows one character from my game: standing pose and two walking poses, all facing the same direction.
Draw the SAME character, same size, same face, same clothes, same colors and line style, in a 4-frame walk cycle, facing the same direction as picture 1.
Put the 4 frames in one row, left to right, evenly spaced, all standing on the same ground line:
frame 1 = contact: front foot touches the ground, legs apart, arms swing opposite;
frame 2 = down: body slightly lower, weight on the front foot;
frame 3 = passing: the back leg passes under the body, body upright;
frame 4 = up: body slightly higher, the other foot steps forward.
Keep every frame the same height and scale. Plain white background, no shadows, no text, no numbers. Landscape 1536x1024.
```

## 13. [1밤] 대화 `walk-panda` → `walk-panda.png`
첨부: ref-walk-panda.jpg
```
Picture 1 shows one character from my game: standing pose and two walking poses, all facing the same direction.
Draw the SAME character, same size, same face, same clothes, same colors and line style, in a 4-frame walk cycle, facing the same direction as picture 1.
Put the 4 frames in one row, left to right, evenly spaced, all standing on the same ground line:
frame 1 = contact: front foot touches the ground, legs apart, arms swing opposite;
frame 2 = down: body slightly lower, weight on the front foot;
frame 3 = passing: the back leg passes under the body, body upright;
frame 4 = up: body slightly higher, the other foot steps forward.
Keep every frame the same height and scale. Plain white background, no shadows, no text, no numbers. Landscape 1536x1024.
```

## 14. [1밤] 대화 `walk-ham` → `walk-ham.png`
첨부: ref-walk-ham.jpg
```
Picture 1 shows one character from my game: standing pose and two walking poses, all facing the same direction.
Draw the SAME character, same size, same face, same clothes, same colors and line style, in a 4-frame walk cycle, facing the same direction as picture 1.
Put the 4 frames in one row, left to right, evenly spaced, all standing on the same ground line:
frame 1 = contact: front foot touches the ground, legs apart, arms swing opposite;
frame 2 = down: body slightly lower, weight on the front foot;
frame 3 = passing: the back leg passes under the body, body upright;
frame 4 = up: body slightly higher, the other foot steps forward.
Keep every frame the same height and scale. Plain white background, no shadows, no text, no numbers. Landscape 1536x1024.
```

## 15. [1밤] 대화 `walk-peng` → `walk-peng.png`
첨부: ref-walk-peng.jpg
```
Picture 1 shows one character from my game: standing pose and two walking poses, all facing the same direction.
Draw the SAME character, same size, same face, same clothes, same colors and line style, in a 4-frame walk cycle, facing the same direction as picture 1.
Put the 4 frames in one row, left to right, evenly spaced, all standing on the same ground line:
frame 1 = contact: front foot touches the ground, legs apart, arms swing opposite;
frame 2 = down: body slightly lower, weight on the front foot;
frame 3 = passing: the back leg passes under the body, body upright;
frame 4 = up: body slightly higher, the other foot steps forward.
Keep every frame the same height and scale. Plain white background, no shadows, no text, no numbers. Landscape 1536x1024.
```

## 16. [1밤] 대화 `walk-fox` → `walk-fox.png`
첨부: ref-walk-fox.jpg
```
Picture 1 shows one character from my game: standing pose and two walking poses, all facing the same direction.
Draw the SAME character, same size, same face, same clothes, same colors and line style, in a 4-frame walk cycle, facing the same direction as picture 1.
Put the 4 frames in one row, left to right, evenly spaced, all standing on the same ground line:
frame 1 = contact: front foot touches the ground, legs apart, arms swing opposite;
frame 2 = down: body slightly lower, weight on the front foot;
frame 3 = passing: the back leg passes under the body, body upright;
frame 4 = up: body slightly higher, the other foot steps forward.
Keep every frame the same height and scale. Plain white background, no shadows, no text, no numbers. Landscape 1536x1024.
```

## 17. [1밤] 대화 `walk-cat` → `walk-cat.png`
첨부: ref-walk-cat.jpg
```
Picture 1 shows one character from my game: standing pose and two walking poses, all facing the same direction.
Draw the SAME character, same size, same face, same clothes, same colors and line style, in a 4-frame walk cycle, facing the same direction as picture 1.
Put the 4 frames in one row, left to right, evenly spaced, all standing on the same ground line:
frame 1 = contact: front foot touches the ground, legs apart, arms swing opposite;
frame 2 = down: body slightly lower, weight on the front foot;
frame 3 = passing: the back leg passes under the body, body upright;
frame 4 = up: body slightly higher, the other foot steps forward.
Keep every frame the same height and scale. Plain white background, no shadows, no text, no numbers. Landscape 1536x1024.
```

## 18. [1밤] 대화 `walk-bear` → `walk-bear.png`
첨부: ref-walk-bear.jpg
```
Picture 1 shows one character from my game: standing pose and two walking poses, all facing the same direction.
Draw the SAME character, same size, same face, same clothes, same colors and line style, in a 4-frame walk cycle, facing the same direction as picture 1.
Put the 4 frames in one row, left to right, evenly spaced, all standing on the same ground line:
frame 1 = contact: front foot touches the ground, legs apart, arms swing opposite;
frame 2 = down: body slightly lower, weight on the front foot;
frame 3 = passing: the back leg passes under the body, body upright;
frame 4 = up: body slightly higher, the other foot steps forward.
Keep every frame the same height and scale. Plain white background, no shadows, no text, no numbers. Landscape 1536x1024.
```

## 19. [1밤] 대화 `walk-owl` → `walk-owl.png`
첨부: ref-walk-owl.jpg
```
Picture 1 shows one character from my game: standing pose and two walking poses, all facing the same direction.
Draw the SAME character, same size, same face, same clothes, same colors and line style, in a 4-frame walk cycle, facing the same direction as picture 1.
Put the 4 frames in one row, left to right, evenly spaced, all standing on the same ground line:
frame 1 = contact: front foot touches the ground, legs apart, arms swing opposite;
frame 2 = down: body slightly lower, weight on the front foot;
frame 3 = passing: the back leg passes under the body, body upright;
frame 4 = up: body slightly higher, the other foot steps forward.
Keep every frame the same height and scale. Plain white background, no shadows, no text, no numbers. Landscape 1536x1024.
```

## 20. [1밤] 대화 `hop` → `tos-hop.png`
첨부: ref-tos-outfits.jpg
```
Picture 1 shows my bunny character in 6 different outfits, standing.
Draw the SAME 6 bunnies, same order, same outfits, same size, in a cheerful mid-hop pose: both feet off the ground and tucked up, ears swept back a little, arms slightly raised, happy face, body turned three-quarters to the right like walking.
One row, evenly spaced, all on the same baseline height as picture 1. Plain white background, no shadows, no text. Landscape 1536x1024.
```

## 21. [1밤] 대화 `gacha` → `gacha-machines.png`
첨부: ref-gacha-now.jpg, ref-style.jpg
```
Picture 1 shows the capsule toy machines in my game, drawn simply. Picture 2 shows the art style of my cafe items.
Draw 4 cute capsule toy (gacha) machines in the art style of picture 2: soft pastel picture-book style, warm brown outlines, flat gentle shading.
Each machine: a round clear glass dome on top full of small colorful capsules, a small body below with a round turning handle (knob) in the front and a little capsule exit door, standing on a small base. Same shape and same size for all 4, straight front view, standing in one row, evenly spaced, on the same baseline.
Only the body color and a small decoration on the body change:
1 peach body with a tiny flower pot icon (small items),
2 butter yellow body with a tiny chair icon (furniture),
3 soft mint body with a tiny wallpaper roll icon (wallpaper and floor),
4 soft pink body with a tiny apron icon (bunny clothes).
Plain white background, no shadows on the background, no text, no numbers. Landscape 1536x1024.
```

## 22. [1밤] 대화 `gacha` → `gacha-capsules.png`
첨부: (없음)
```
Same art style as picture 2. Draw 5 gacha capsules in one row, same size, plain white background:
4 closed round capsules (top half colored, bottom half clear white): peach, butter yellow, soft mint, soft pink;
1 opened capsule: the two halves apart, a little sparkle between them.
Warm brown outlines, flat gentle shading, no shadows on the background, no text. Landscape 1536x1024.
```

## 23. [1밤] 대화 `guest-yoolmi` → `yoolmi-A.png`
첨부: ref-yoolmi.jpg, ref-guest-poses-A.jpg
```
Picture 1 is my character the Korean teacher "Yoolmi": brown hair in a bun with bangs, round brown eyes, pink cheeks, cream blouse with a round collar; add a long skirt and small shoes for the full body. Picture 2 shows how the guests in my cafe game are drawn: full body, chibi proportions (big head, small body, about 2.5 heads tall), soft pastel picture-book style, warm brown outlines, three-quarter view facing left.
Draw the character as a full-body chibi in exactly that style and size, in 5 frames in one row, evenly spaced, all on the same ground line, same height and scale, facing left in three-quarter view:
1 standing, relaxed, gentle smile;
2 walk contact: front foot touches the ground, arms swing opposite;
3 walk down: body slightly lower, weight on the front foot;
4 walk passing: back leg passes under the body, upright;
5 walk up: body slightly higher, the other foot steps forward.
Keep the face, hair and clothes exactly like picture 1 in every frame. Plain white background, no shadows, no text, no numbers. Landscape 1536x1024.
```

## 24. [1밤] 대화 `guest-yoolmi` → `yoolmi-B.png`
첨부: ref-guest-poses-B.jpg
```
Same character, same chibi style, same size and facing as before. 5 frames in one row, evenly spaced, same baseline:
1 half-sitting, about to sit on a chair (no chair drawn), knees bent;
2 sitting (no chair drawn), happily eating a small cookie with both hands;
3 standing, very happy, both hands up, eyes smiling;
4 standing, a little disappointed, small frown, hands down;
5 standing, waving one hand hello, big smile.
Plain white background, no shadows, no chair, no text. Landscape 1536x1024.
```

## 25. [1밤] 대화 `guest-daniel` → `daniel-A.png`
첨부: daniel.png, ref-guest-poses-A.jpg
```
Picture 1 is my character "Daniel" (attached picture). Picture 2 shows how the guests in my cafe game are drawn: full body, chibi proportions (big head, small body, about 2.5 heads tall), soft pastel picture-book style, warm brown outlines, three-quarter view facing left.
Draw the character as a full-body chibi in exactly that style and size, in 5 frames in one row, evenly spaced, all on the same ground line, same height and scale, facing left in three-quarter view:
1 standing, relaxed, gentle smile;
2 walk contact: front foot touches the ground, arms swing opposite;
3 walk down: body slightly lower, weight on the front foot;
4 walk passing: back leg passes under the body, upright;
5 walk up: body slightly higher, the other foot steps forward.
Keep the face, hair and clothes exactly like picture 1 in every frame. Plain white background, no shadows, no text, no numbers. Landscape 1536x1024.
```

## 26. [1밤] 대화 `guest-daniel` → `daniel-B.png`
첨부: ref-guest-poses-B.jpg
```
Same character, same chibi style, same size and facing as before. 5 frames in one row, evenly spaced, same baseline:
1 half-sitting, about to sit on a chair (no chair drawn), knees bent;
2 sitting (no chair drawn), happily eating a small cookie with both hands;
3 standing, very happy, both hands up, eyes smiling;
4 standing, a little disappointed, small frown, hands down;
5 standing, waving one hand hello, big smile.
Plain white background, no shadows, no chair, no text. Landscape 1536x1024.
```

## 27. [1밤] 대화 `guest-sofia` → `sofia-A.png`
첨부: sofia.png, ref-guest-poses-A.jpg
```
Picture 1 is my character "Sofia" (attached picture). Picture 2 shows how the guests in my cafe game are drawn: full body, chibi proportions (big head, small body, about 2.5 heads tall), soft pastel picture-book style, warm brown outlines, three-quarter view facing left.
Draw the character as a full-body chibi in exactly that style and size, in 5 frames in one row, evenly spaced, all on the same ground line, same height and scale, facing left in three-quarter view:
1 standing, relaxed, gentle smile;
2 walk contact: front foot touches the ground, arms swing opposite;
3 walk down: body slightly lower, weight on the front foot;
4 walk passing: back leg passes under the body, upright;
5 walk up: body slightly higher, the other foot steps forward.
Keep the face, hair and clothes exactly like picture 1 in every frame. Plain white background, no shadows, no text, no numbers. Landscape 1536x1024.
```

## 28. [1밤] 대화 `guest-sofia` → `sofia-B.png`
첨부: ref-guest-poses-B.jpg
```
Same character, same chibi style, same size and facing as before. 5 frames in one row, evenly spaced, same baseline:
1 half-sitting, about to sit on a chair (no chair drawn), knees bent;
2 sitting (no chair drawn), happily eating a small cookie with both hands;
3 standing, very happy, both hands up, eyes smiling;
4 standing, a little disappointed, small frown, hands down;
5 standing, waving one hand hello, big smile.
Plain white background, no shadows, no chair, no text. Landscape 1536x1024.
```

## 29. [1밤] 대화 `outfit-taekwondo` → `outfit-taekwondo.png`
첨부: tosuni-3-poses-reference.jpg
```
Picture 1 shows my bunny barista character in 3 poses: standing, pouring, holding a tray.
Draw the SAME bunny in the SAME 3 poses, same size and positions, same face and body, but wearing a new outfit: a white taekwondo uniform with a yellow belt tied at the waist.
Only the clothes change. Hats never cover the ears. Keep the soft pastel picture-book style and warm brown outlines.
Plain white background, full body with feet, no shadows, no text, no logos. Landscape 1536x1024.
```

## 30. [1밤] 대화 `outfit-school` → `outfit-school.png`
첨부: tosuni-3-poses-reference.jpg
```
Picture 1 shows my bunny barista character in 3 poses: standing, pouring, holding a tray.
Draw the SAME bunny in the SAME 3 poses, same size and positions, same face and body, but wearing a new outfit: a Korean school uniform: navy blazer, small red ribbon tie, pleated check skirt.
Only the clothes change. Hats never cover the ears. Keep the soft pastel picture-book style and warm brown outlines.
Plain white background, full body with feet, no shadows, no text, no logos. Landscape 1536x1024.
```

## 31. [1밤] 대화 `outfit-bear-pj` → `outfit-bear-pj.png`
첨부: tosuni-3-poses-reference.jpg
```
Picture 1 shows my bunny barista character in 3 poses: standing, pouring, holding a tray.
Draw the SAME bunny in the SAME 3 poses, same size and positions, same face and body, but wearing a new outfit: cozy brown bear-ear hoodie pajamas; the bunny ears come out of two holes in the hood.
Only the clothes change. Hats never cover the ears. Keep the soft pastel picture-book style and warm brown outlines.
Plain white background, full body with feet, no shadows, no text, no logos. Landscape 1536x1024.
```

## 32. [1밤] 대화 `outfit-wizard` → `outfit-wizard.png`
첨부: tosuni-3-poses-reference.jpg
```
Picture 1 shows my bunny barista character in 3 poses: standing, pouring, holding a tray.
Draw the SAME bunny in the SAME 3 poses, same size and positions, same face and body, but wearing a new outfit: a lavender wizard robe with little stars and a short pointy hat tilted between the ears.
Only the clothes change. Hats never cover the ears. Keep the soft pastel picture-book style and warm brown outlines.
Plain white background, full body with feet, no shadows, no text, no logos. Landscape 1536x1024.
```

## 33. [1밤] 대화 `outfit-detective` → `outfit-detective.png`
첨부: tosuni-3-poses-reference.jpg
```
Picture 1 shows my bunny barista character in 3 poses: standing, pouring, holding a tray.
Draw the SAME bunny in the SAME 3 poses, same size and positions, same face and body, but wearing a new outfit: a beige detective coat with a small checked cape and a matching deerstalker cap between the ears.
Only the clothes change. Hats never cover the ears. Keep the soft pastel picture-book style and warm brown outlines.
Plain white background, full body with feet, no shadows, no text, no logos. Landscape 1536x1024.
```

## 34. [1밤] 대화 `outfit-soccer` → `outfit-soccer.png`
첨부: tosuni-3-poses-reference.jpg
```
Picture 1 shows my bunny barista character in 3 poses: standing, pouring, holding a tray.
Draw the SAME bunny in the SAME 3 poses, same size and positions, same face and body, but wearing a new outfit: a plain mint soccer jersey and white shorts with striped socks, no numbers, no team logo.
Only the clothes change. Hats never cover the ears. Keep the soft pastel picture-book style and warm brown outlines.
Plain white background, full body with feet, no shadows, no text, no logos. Landscape 1536x1024.
```

## 35. [1밤] 대화 `outfit-poncho` → `outfit-poncho.png`
첨부: tosuni-3-poses-reference.jpg
```
Picture 1 shows my bunny barista character in 3 poses: standing, pouring, holding a tray.
Draw the SAME bunny in the SAME 3 poses, same size and positions, same face and body, but wearing a new outfit: a colorful striped Mexican poncho (pink, orange, teal) and a small straw sombrero hanging behind the ears.
Only the clothes change. Hats never cover the ears. Keep the soft pastel picture-book style and warm brown outlines.
Plain white background, full body with feet, no shadows, no text, no logos. Landscape 1536x1024.
```

## 36. [1밤] 대화 `outfit-painter` → `outfit-painter.png`
첨부: tosuni-3-poses-reference.jpg
```
Picture 1 shows my bunny barista character in 3 poses: standing, pouring, holding a tray.
Draw the SAME bunny in the SAME 3 poses, same size and positions, same face and body, but wearing a new outfit: a light blue painter smock with paint dots and a red beret.
Only the clothes change. Hats never cover the ears. Keep the soft pastel picture-book style and warm brown outlines.
Plain white background, full body with feet, no shadows, no text, no logos. Landscape 1536x1024.
```

## 1. [2밤] 대화 `theme-sea` → `sea-items.png`
첨부: ref-mint.jpg, ref-berry.jpg
```
Picture 1 and picture 2 are item sheets from my cafe game: 13 objects on a white background in a grid.
Make ONE new sheet with the SAME 13 objects, in the SAME grid positions, SAME sizes and SAME viewing angles, but in a new theme: "underwater cafe".
Same order: 1 round table, 2 chair, 3 potted plant, 4 floor lamp, 5 glass showcase, 6 long counter, 7 door, 8 window, 9 hanging lamp, 10 wall decoration, 11 menu board, 12 small tea set, 13 stack of take-out cups.
Important: item 6 (counter) is a straight front-facing panel whose left and right edges match, so copies can be placed side by side to make a longer counter; no corner pieces. Tables and chairs must look good when 2 to 4 sets are placed in the same room. The showcase must be the same height as in picture 1.
Theme ideas: deep aqua and coral pink, underwater. Table like a big clam shell, chair like coral, plant = sea anemone in a shell pot, floor lamp like a jellyfish, showcase like an aquarium tank, counter like a coral reef, round submarine door, porthole window with fish outside, hanging lamp = bubble cluster, wall decoration = starfish frame, menu board = bubble-shaped board, tea set with fish pattern, cups with bubble prints.
Keep the soft pastel picture-book style, warm brown outlines, flat gentle shading exactly like pictures 1 and 2. Colors must stay soft and pastel.
Plain white background, objects not touching each other, no shadows on the background, no text, no numbers.
Landscape 1536x1024.
```

## 2. [2밤] 대화 `theme-sea` → `sea-tos.png`
첨부: tosuni-3-poses-reference.jpg
```
Picture 1 shows my bunny barista character in 3 poses: standing, pouring, holding a tray.
Draw the SAME bunny in the SAME 3 poses, same size and positions, same face and body, but wearing a new outfit: a mint sailor dress with a shell hairclip.
Only the clothes change. Hats never cover the ears. Keep the soft pastel picture-book style and warm brown outlines.
Plain white background, full body with feet, no shadows, no text, no logos. Landscape 1536x1024.
```

## 3. [2밤] 대화 `theme-sea` → `sea-wp.png`
첨부: ref-room.jpg
```
Draw one square, seamless, repeating pattern tile for a cafe wallpaper. Theme: deep aqua with tiny bubbles, fish and seaweed.
Completely flat, straight-on view. No perspective, no shadows, no light, no border, no objects.
The pattern must continue perfectly when copies are placed side by side and on top of each other. Small even pattern, no single big picture.
Colors and line style like picture 1 (soft pastel, warm brown lines). Fill the whole picture with the pattern. No text. Square 1024x1024.
```

## 4. [2밤] 대화 `theme-sea` → `sea-fl.png`
첨부: ref-room.jpg
```
Draw one square, seamless, repeating floor pattern tile, seen straight from above. Theme: aqua glass tiles with small bubbles.
Completely flat, no perspective, no shadows, no light, no border, no objects.
It must repeat perfectly side by side and top to bottom. Small even pattern. Colors like picture 1. No text. Square 1024x1024.
```

## 5. [2밤] 대화 `theme-sea` → `sea-strips.png`
첨부: ref-room.jpg
```
Draw two long horizontal strips, flat front view, no perspective, no shadow, on a plain white picture:
top strip = a wainscot panel for the lower wall, about 10 times wider than tall;
bottom strip = a thin ceiling molding, about 40 times wider than tall.
Both must repeat perfectly left to right. Theme: coral reef panels / a row of tiny bubbles. Colors and line style like picture 1. No text. Landscape 1536x1024.
```

## 6. [2밤] 대화 `theme-forest` → `forest-items.png`
첨부: ref-mint.jpg, ref-berry.jpg
```
Picture 1 and picture 2 are item sheets from my cafe game: 13 objects on a white background in a grid.
Make ONE new sheet with the SAME 13 objects, in the SAME grid positions, SAME sizes and SAME viewing angles, but in a new theme: "forest cabin cafe".
Same order: 1 round table, 2 chair, 3 potted plant, 4 floor lamp, 5 glass showcase, 6 long counter, 7 door, 8 window, 9 hanging lamp, 10 wall decoration, 11 menu board, 12 small tea set, 13 stack of take-out cups.
Important: item 6 (counter) is a straight front-facing panel whose left and right edges match, so copies can be placed side by side to make a longer counter; no corner pieces. Tables and chairs must look good when 2 to 4 sets are placed in the same room. The showcase must be the same height as in picture 1.
Theme ideas: moss green and wood brown. Table = tree stump, chair like a red mushroom, plant = fern in a log pot, floor lamp with a firefly jar, showcase made of branches, log counter, round wooden hobbit door, window with leafy frame, hanging lamp = acorn lantern, wall decoration = leaf wreath, menu board = wooden slice, tea set with acorn pattern, cups with leaf prints.
Keep the soft pastel picture-book style, warm brown outlines, flat gentle shading exactly like pictures 1 and 2. Colors must stay soft and pastel.
Plain white background, objects not touching each other, no shadows on the background, no text, no numbers.
Landscape 1536x1024.
```

## 7. [2밤] 대화 `theme-forest` → `forest-tos.png`
첨부: tosuni-3-poses-reference.jpg
```
Picture 1 shows my bunny barista character in 3 poses: standing, pouring, holding a tray.
Draw the SAME bunny in the SAME 3 poses, same size and positions, same face and body, but wearing a new outfit: a green forest cape with a little acorn hat between the ears.
Only the clothes change. Hats never cover the ears. Keep the soft pastel picture-book style and warm brown outlines.
Plain white background, full body with feet, no shadows, no text, no logos. Landscape 1536x1024.
```

## 8. [2밤] 대화 `theme-forest` → `forest-wp.png`
첨부: ref-room.jpg
```
Draw one square, seamless, repeating pattern tile for a cafe wallpaper. Theme: soft green with leaves and tiny mushrooms.
Completely flat, straight-on view. No perspective, no shadows, no light, no border, no objects.
The pattern must continue perfectly when copies are placed side by side and on top of each other. Small even pattern, no single big picture.
Colors and line style like picture 1 (soft pastel, warm brown lines). Fill the whole picture with the pattern. No text. Square 1024x1024.
```

## 9. [2밤] 대화 `theme-forest` → `forest-fl.png`
첨부: ref-room.jpg
```
Draw one square, seamless, repeating floor pattern tile, seen straight from above. Theme: wooden planks with moss dots.
Completely flat, no perspective, no shadows, no light, no border, no objects.
It must repeat perfectly side by side and top to bottom. Small even pattern. Colors like picture 1. No text. Square 1024x1024.
```

## 10. [2밤] 대화 `theme-forest` → `forest-strips.png`
첨부: ref-room.jpg
```
Draw two long horizontal strips, flat front view, no perspective, no shadow, on a plain white picture:
top strip = a wainscot panel for the lower wall, about 10 times wider than tall;
bottom strip = a thin ceiling molding, about 40 times wider than tall.
Both must repeat perfectly left to right. Theme: log panels / a row of small leaves. Colors and line style like picture 1. No text. Landscape 1536x1024.
```

## 11. [2밤] 대화 `theme-castle` → `castle-items.png`
첨부: ref-mint.jpg, ref-berry.jpg
```
Picture 1 and picture 2 are item sheets from my cafe game: 13 objects on a white background in a grid.
Make ONE new sheet with the SAME 13 objects, in the SAME grid positions, SAME sizes and SAME viewing angles, but in a new theme: "fairy tale castle cafe".
Same order: 1 round table, 2 chair, 3 potted plant, 4 floor lamp, 5 glass showcase, 6 long counter, 7 door, 8 window, 9 hanging lamp, 10 wall decoration, 11 menu board, 12 small tea set, 13 stack of take-out cups.
Important: item 6 (counter) is a straight front-facing panel whose left and right edges match, so copies can be placed side by side to make a longer counter; no corner pieces. Tables and chairs must look good when 2 to 4 sets are placed in the same room. The showcase must be the same height as in picture 1.
Theme ideas: lilac, gold and rose pink. Table with crown base, chair like a little throne, plant = rose bush in a gold pot, floor lamp like a torch with a pink flame, showcase with castle arches, counter with stone and gold trim, castle gate door, arched stained glass window, hanging lamp = small chandelier, wall decoration = shield with a heart, menu board = scroll, tea set with crowns, cups with hearts.
Keep the soft pastel picture-book style, warm brown outlines, flat gentle shading exactly like pictures 1 and 2. Colors must stay soft and pastel.
Plain white background, objects not touching each other, no shadows on the background, no text, no numbers.
Landscape 1536x1024.
```

## 12. [2밤] 대화 `theme-castle` → `castle-tos.png`
첨부: tosuni-3-poses-reference.jpg
```
Picture 1 shows my bunny barista character in 3 poses: standing, pouring, holding a tray.
Draw the SAME bunny in the SAME 3 poses, same size and positions, same face and body, but wearing a new outfit: a pink princess-knight dress with a tiny crown between the ears.
Only the clothes change. Hats never cover the ears. Keep the soft pastel picture-book style and warm brown outlines.
Plain white background, full body with feet, no shadows, no text, no logos. Landscape 1536x1024.
```

## 13. [2밤] 대화 `theme-castle` → `castle-wp.png`
첨부: ref-room.jpg
```
Draw one square, seamless, repeating pattern tile for a cafe wallpaper. Theme: lilac with small crowns and roses.
Completely flat, straight-on view. No perspective, no shadows, no light, no border, no objects.
The pattern must continue perfectly when copies are placed side by side and on top of each other. Small even pattern, no single big picture.
Colors and line style like picture 1 (soft pastel, warm brown lines). Fill the whole picture with the pattern. No text. Square 1024x1024.
```

## 14. [2밤] 대화 `theme-castle` → `castle-fl.png`
첨부: ref-room.jpg
```
Draw one square, seamless, repeating floor pattern tile, seen straight from above. Theme: pale stone tiles.
Completely flat, no perspective, no shadows, no light, no border, no objects.
It must repeat perfectly side by side and top to bottom. Small even pattern. Colors like picture 1. No text. Square 1024x1024.
```

## 15. [2밤] 대화 `theme-castle` → `castle-strips.png`
첨부: ref-room.jpg
```
Draw two long horizontal strips, flat front view, no perspective, no shadow, on a plain white picture:
top strip = a wainscot panel for the lower wall, about 10 times wider than tall;
bottom strip = a thin ceiling molding, about 40 times wider than tall.
Both must repeat perfectly left to right. Theme: stone castle panels / a row of tiny crowns. Colors and line style like picture 1. No text. Landscape 1536x1024.
```

## 16. [2밤] 대화 `theme-cloud` → `cloud-items.png`
첨부: ref-mint.jpg, ref-berry.jpg
```
Picture 1 and picture 2 are item sheets from my cafe game: 13 objects on a white background in a grid.
Make ONE new sheet with the SAME 13 objects, in the SAME grid positions, SAME sizes and SAME viewing angles, but in a new theme: "cafe above the clouds".
Same order: 1 round table, 2 chair, 3 potted plant, 4 floor lamp, 5 glass showcase, 6 long counter, 7 door, 8 window, 9 hanging lamp, 10 wall decoration, 11 menu board, 12 small tea set, 13 stack of take-out cups.
Important: item 6 (counter) is a straight front-facing panel whose left and right edges match, so copies can be placed side by side to make a longer counter; no corner pieces. Tables and chairs must look good when 2 to 4 sets are placed in the same room. The showcase must be the same height as in picture 1.
Theme ideas: sky blue and white with soft rainbow accents. Table like a cloud, chair like a small cloud, plant = rainbow flower in a cloud pot, floor lamp = rainbow arc lamp, showcase with cloud frame, counter like a big cloud, door with a rainbow arch, window showing blue sky, hanging lamp = little hot air balloon, wall decoration = framed kite, menu board = cloud sign, tea set with clouds, cups with tiny rainbows.
Keep the soft pastel picture-book style, warm brown outlines, flat gentle shading exactly like pictures 1 and 2. Colors must stay soft and pastel.
Plain white background, objects not touching each other, no shadows on the background, no text, no numbers.
Landscape 1536x1024.
```

## 17. [2밤] 대화 `theme-cloud` → `cloud-tos.png`
첨부: tosuni-3-poses-reference.jpg
```
Picture 1 shows my bunny barista character in 3 poses: standing, pouring, holding a tray.
Draw the SAME bunny in the SAME 3 poses, same size and positions, same face and body, but wearing a new outfit: a white cloud hoodie with two small wings (ears out).
Only the clothes change. Hats never cover the ears. Keep the soft pastel picture-book style and warm brown outlines.
Plain white background, full body with feet, no shadows, no text, no logos. Landscape 1536x1024.
```

## 18. [2밤] 대화 `theme-cloud` → `cloud-wp.png`
첨부: ref-room.jpg
```
Draw one square, seamless, repeating pattern tile for a cafe wallpaper. Theme: sky blue with soft clouds and tiny birds.
Completely flat, straight-on view. No perspective, no shadows, no light, no border, no objects.
The pattern must continue perfectly when copies are placed side by side and on top of each other. Small even pattern, no single big picture.
Colors and line style like picture 1 (soft pastel, warm brown lines). Fill the whole picture with the pattern. No text. Square 1024x1024.
```

## 19. [2밤] 대화 `theme-cloud` → `cloud-fl.png`
첨부: ref-room.jpg
```
Draw one square, seamless, repeating floor pattern tile, seen straight from above. Theme: white fluffy cloud tiles.
Completely flat, no perspective, no shadows, no light, no border, no objects.
It must repeat perfectly side by side and top to bottom. Small even pattern. Colors like picture 1. No text. Square 1024x1024.
```

## 20. [2밤] 대화 `theme-cloud` → `cloud-strips.png`
첨부: ref-room.jpg
```
Draw two long horizontal strips, flat front view, no perspective, no shadow, on a plain white picture:
top strip = a wainscot panel for the lower wall, about 10 times wider than tall;
bottom strip = a thin ceiling molding, about 40 times wider than tall.
Both must repeat perfectly left to right. Theme: cloud-edge panels / a row of tiny rainbows. Colors and line style like picture 1. No text. Landscape 1536x1024.
```

## 21. [2밤] 대화 `theme-library` → `library-items.png`
첨부: ref-mint.jpg, ref-berry.jpg
```
Picture 1 and picture 2 are item sheets from my cafe game: 13 objects on a white background in a grid.
Make ONE new sheet with the SAME 13 objects, in the SAME grid positions, SAME sizes and SAME viewing angles, but in a new theme: "library cafe".
Same order: 1 round table, 2 chair, 3 potted plant, 4 floor lamp, 5 glass showcase, 6 long counter, 7 door, 8 window, 9 hanging lamp, 10 wall decoration, 11 menu board, 12 small tea set, 13 stack of take-out cups.
Important: item 6 (counter) is a straight front-facing panel whose left and right edges match, so copies can be placed side by side to make a longer counter; no corner pieces. Tables and chairs must look good when 2 to 4 sets are placed in the same room. The showcase must be the same height as in picture 1.
Theme ideas: wood brown, cream and forest green. Table with book-stack legs, armchair with a reading pillow, plant on a book stack, green banker lamp, showcase = glass book cabinet, counter like a library desk, arched wooden door, tall window with a reading nook, hanging lamp = brass pendant, wall decoration = world map, menu board = open book with no letters, tea set with stripes, cups with book prints.
Keep the soft pastel picture-book style, warm brown outlines, flat gentle shading exactly like pictures 1 and 2. Colors must stay soft and pastel.
Plain white background, objects not touching each other, no shadows on the background, no text, no numbers.
Landscape 1536x1024.
```

## 22. [2밤] 대화 `theme-library` → `library-tos.png`
첨부: tosuni-3-poses-reference.jpg
```
Picture 1 shows my bunny barista character in 3 poses: standing, pouring, holding a tray.
Draw the SAME bunny in the SAME 3 poses, same size and positions, same face and body, but wearing a new outfit: a cozy brown cardigan with round glasses.
Only the clothes change. Hats never cover the ears. Keep the soft pastel picture-book style and warm brown outlines.
Plain white background, full body with feet, no shadows, no text, no logos. Landscape 1536x1024.
```

## 23. [2밤] 대화 `theme-library` → `library-wp.png`
첨부: ref-room.jpg
```
Draw one square, seamless, repeating pattern tile for a cafe wallpaper. Theme: cream with small books and pencils.
Completely flat, straight-on view. No perspective, no shadows, no light, no border, no objects.
The pattern must continue perfectly when copies are placed side by side and on top of each other. Small even pattern, no single big picture.
Colors and line style like picture 1 (soft pastel, warm brown lines). Fill the whole picture with the pattern. No text. Square 1024x1024.
```

## 24. [2밤] 대화 `theme-library` → `library-fl.png`
첨부: ref-room.jpg
```
Draw one square, seamless, repeating floor pattern tile, seen straight from above. Theme: dark wood herringbone.
Completely flat, no perspective, no shadows, no light, no border, no objects.
It must repeat perfectly side by side and top to bottom. Small even pattern. Colors like picture 1. No text. Square 1024x1024.
```

## 25. [2밤] 대화 `theme-library` → `library-strips.png`
첨부: ref-room.jpg
```
Draw two long horizontal strips, flat front view, no perspective, no shadow, on a plain white picture:
top strip = a wainscot panel for the lower wall, about 10 times wider than tall;
bottom strip = a thin ceiling molding, about 40 times wider than tall.
Both must repeat perfectly left to right. Theme: bookshelf panels / a row of tiny books. Colors and line style like picture 1. No text. Landscape 1536x1024.
```

## 26. [2밤] 대화 `theme-blossom` → `blossom-items.png`
첨부: ref-mint.jpg, ref-berry.jpg
```
Picture 1 and picture 2 are item sheets from my cafe game: 13 objects on a white background in a grid.
Make ONE new sheet with the SAME 13 objects, in the SAME grid positions, SAME sizes and SAME viewing angles, but in a new theme: "cherry blossom spring cafe".
Same order: 1 round table, 2 chair, 3 potted plant, 4 floor lamp, 5 glass showcase, 6 long counter, 7 door, 8 window, 9 hanging lamp, 10 wall decoration, 11 menu board, 12 small tea set, 13 stack of take-out cups.
Important: item 6 (counter) is a straight front-facing panel whose left and right edges match, so copies can be placed side by side to make a longer counter; no corner pieces. Tables and chairs must look good when 2 to 4 sets are placed in the same room. The showcase must be the same height as in picture 1.
Theme ideas: very pale pink, white and fresh green. Table with petal top, chair with flower back, plant = small cherry tree, floor lamp like a paper lantern, showcase with petal frame, counter with blossom garland, door with flower wreath, window with blossom branches, hanging lamp = blossom lantern, wall decoration = cherry branch, menu board = picnic sign, tea set with petals, cups with blossoms.
Keep the soft pastel picture-book style, warm brown outlines, flat gentle shading exactly like pictures 1 and 2. Colors must stay soft and pastel.
Plain white background, objects not touching each other, no shadows on the background, no text, no numbers.
Landscape 1536x1024.
```

## 27. [2밤] 대화 `theme-blossom` → `blossom-tos.png`
첨부: tosuni-3-poses-reference.jpg
```
Picture 1 shows my bunny barista character in 3 poses: standing, pouring, holding a tray.
Draw the SAME bunny in the SAME 3 poses, same size and positions, same face and body, but wearing a new outfit: a light pink spring dress with a blossom hairpin.
Only the clothes change. Hats never cover the ears. Keep the soft pastel picture-book style and warm brown outlines.
Plain white background, full body with feet, no shadows, no text, no logos. Landscape 1536x1024.
```

## 28. [2밤] 대화 `theme-blossom` → `blossom-wp.png`
첨부: ref-room.jpg
```
Draw one square, seamless, repeating pattern tile for a cafe wallpaper. Theme: pale pink with falling petals.
Completely flat, straight-on view. No perspective, no shadows, no light, no border, no objects.
The pattern must continue perfectly when copies are placed side by side and on top of each other. Small even pattern, no single big picture.
Colors and line style like picture 1 (soft pastel, warm brown lines). Fill the whole picture with the pattern. No text. Square 1024x1024.
```

## 29. [2밤] 대화 `theme-blossom` → `blossom-fl.png`
첨부: ref-room.jpg
```
Draw one square, seamless, repeating floor pattern tile, seen straight from above. Theme: light green grass with petals.
Completely flat, no perspective, no shadows, no light, no border, no objects.
It must repeat perfectly side by side and top to bottom. Small even pattern. Colors like picture 1. No text. Square 1024x1024.
```

## 30. [2밤] 대화 `theme-blossom` → `blossom-strips.png`
첨부: ref-room.jpg
```
Draw two long horizontal strips, flat front view, no perspective, no shadow, on a plain white picture:
top strip = a wainscot panel for the lower wall, about 10 times wider than tall;
bottom strip = a thin ceiling molding, about 40 times wider than tall.
Both must repeat perfectly left to right. Theme: blossom panels / a row of tiny petals. Colors and line style like picture 1. No text. Landscape 1536x1024.
```

## 31. [2밤] 대화 `theme-circus` → `circus-items.png`
첨부: ref-mint.jpg, ref-berry.jpg
```
Picture 1 and picture 2 are item sheets from my cafe game: 13 objects on a white background in a grid.
Make ONE new sheet with the SAME 13 objects, in the SAME grid positions, SAME sizes and SAME viewing angles, but in a new theme: "circus cafe".
Same order: 1 round table, 2 chair, 3 potted plant, 4 floor lamp, 5 glass showcase, 6 long counter, 7 door, 8 window, 9 hanging lamp, 10 wall decoration, 11 menu board, 12 small tea set, 13 stack of take-out cups.
Important: item 6 (counter) is a straight front-facing panel whose left and right edges match, so copies can be placed side by side to make a longer counter; no corner pieces. Tables and chairs must look good when 2 to 4 sets are placed in the same room. The showcase must be the same height as in picture 1.
Theme ideas: soft red, cream and yellow stripes. Table like a drum, chair like a small podium, plant = balloon bouquet, floor lamp = popcorn cart lamp, showcase like a ticket booth, counter with striped skirt, tent-flap door, round window with pennants, hanging lamp = string of bulbs, wall decoration = carousel horse, menu board = ticket shape, tea set with diamonds, cups with stripes.
Keep the soft pastel picture-book style, warm brown outlines, flat gentle shading exactly like pictures 1 and 2. Colors must stay soft and pastel.
Plain white background, objects not touching each other, no shadows on the background, no text, no numbers.
Landscape 1536x1024.
```

## 32. [2밤] 대화 `theme-circus` → `circus-tos.png`
첨부: tosuni-3-poses-reference.jpg
```
Picture 1 shows my bunny barista character in 3 poses: standing, pouring, holding a tray.
Draw the SAME bunny in the SAME 3 poses, same size and positions, same face and body, but wearing a new outfit: a red ringmaster jacket with a tiny top hat between the ears.
Only the clothes change. Hats never cover the ears. Keep the soft pastel picture-book style and warm brown outlines.
Plain white background, full body with feet, no shadows, no text, no logos. Landscape 1536x1024.
```

## 33. [2밤] 대화 `theme-circus` → `circus-wp.png`
첨부: ref-room.jpg
```
Draw one square, seamless, repeating pattern tile for a cafe wallpaper. Theme: cream and soft red stripes with tiny balloons.
Completely flat, straight-on view. No perspective, no shadows, no light, no border, no objects.
The pattern must continue perfectly when copies are placed side by side and on top of each other. Small even pattern, no single big picture.
Colors and line style like picture 1 (soft pastel, warm brown lines). Fill the whole picture with the pattern. No text. Square 1024x1024.
```

## 34. [2밤] 대화 `theme-circus` → `circus-fl.png`
첨부: ref-room.jpg
```
Draw one square, seamless, repeating floor pattern tile, seen straight from above. Theme: red and cream diamond tiles.
Completely flat, no perspective, no shadows, no light, no border, no objects.
It must repeat perfectly side by side and top to bottom. Small even pattern. Colors like picture 1. No text. Square 1024x1024.
```

## 35. [2밤] 대화 `theme-circus` → `circus-strips.png`
첨부: ref-room.jpg
```
Draw two long horizontal strips, flat front view, no perspective, no shadow, on a plain white picture:
top strip = a wainscot panel for the lower wall, about 10 times wider than tall;
bottom strip = a thin ceiling molding, about 40 times wider than tall.
Both must repeat perfectly left to right. Theme: striped tent panels / a row of pennant flags. Colors and line style like picture 1. No text. Landscape 1536x1024.
```

## 36. [2밤] 대화 `theme-mexico` → `mexico-items.png`
첨부: ref-mint.jpg, ref-berry.jpg
```
Picture 1 and picture 2 are item sheets from my cafe game: 13 objects on a white background in a grid.
Make ONE new sheet with the SAME 13 objects, in the SAME grid positions, SAME sizes and SAME viewing angles, but in a new theme: "Mexican cafe".
Same order: 1 round table, 2 chair, 3 potted plant, 4 floor lamp, 5 glass showcase, 6 long counter, 7 door, 8 window, 9 hanging lamp, 10 wall decoration, 11 menu board, 12 small tea set, 13 stack of take-out cups.
Important: item 6 (counter) is a straight front-facing panel whose left and right edges match, so copies can be placed side by side to make a longer counter; no corner pieces. Tables and chairs must look good when 2 to 4 sets are placed in the same room. The showcase must be the same height as in picture 1.
Theme ideas: warm terracotta, turquoise and sunny yellow. Table with Talavera tile top, chair painted with flowers, plant = cactus in a painted pot, floor lamp = tin star lantern, showcase with colorful tiles, counter with Talavera tiles, arched turquoise door, window with flower box and papel picado flags, hanging lamp = woven basket lamp, wall decoration = sun mirror, menu board = painted wood, tea set with Talavera pattern, cups with flowers.
Keep the soft pastel picture-book style, warm brown outlines, flat gentle shading exactly like pictures 1 and 2. Colors must stay soft and pastel.
Plain white background, objects not touching each other, no shadows on the background, no text, no numbers.
Landscape 1536x1024.
```

## 37. [2밤] 대화 `theme-mexico` → `mexico-tos.png`
첨부: tosuni-3-poses-reference.jpg
```
Picture 1 shows my bunny barista character in 3 poses: standing, pouring, holding a tray.
Draw the SAME bunny in the SAME 3 poses, same size and positions, same face and body, but wearing a new outfit: a turquoise apron with blue tile pattern and a flower hairpin.
Only the clothes change. Hats never cover the ears. Keep the soft pastel picture-book style and warm brown outlines.
Plain white background, full body with feet, no shadows, no text, no logos. Landscape 1536x1024.
```

## 38. [2밤] 대화 `theme-mexico` → `mexico-wp.png`
첨부: ref-room.jpg
```
Draw one square, seamless, repeating pattern tile for a cafe wallpaper. Theme: cream with blue and yellow tile pattern.
Completely flat, straight-on view. No perspective, no shadows, no light, no border, no objects.
The pattern must continue perfectly when copies are placed side by side and on top of each other. Small even pattern, no single big picture.
Colors and line style like picture 1 (soft pastel, warm brown lines). Fill the whole picture with the pattern. No text. Square 1024x1024.
```

## 39. [2밤] 대화 `theme-mexico` → `mexico-fl.png`
첨부: ref-room.jpg
```
Draw one square, seamless, repeating floor pattern tile, seen straight from above. Theme: terracotta tiles.
Completely flat, no perspective, no shadows, no light, no border, no objects.
It must repeat perfectly side by side and top to bottom. Small even pattern. Colors like picture 1. No text. Square 1024x1024.
```

## 40. [2밤] 대화 `theme-mexico` → `mexico-strips.png`
첨부: ref-room.jpg
```
Draw two long horizontal strips, flat front view, no perspective, no shadow, on a plain white picture:
top strip = a wainscot panel for the lower wall, about 10 times wider than tall;
bottom strip = a thin ceiling molding, about 40 times wider than tall.
Both must repeat perfectly left to right. Theme: Talavera tile panels / a row of papel picado flags. Colors and line style like picture 1. No text. Landscape 1536x1024.
```

## 41. [2밤] 대화 `theme-arcade` → `arcade-items.png`
첨부: ref-mint.jpg, ref-berry.jpg
```
Picture 1 and picture 2 are item sheets from my cafe game: 13 objects on a white background in a grid.
Make ONE new sheet with the SAME 13 objects, in the SAME grid positions, SAME sizes and SAME viewing angles, but in a new theme: "retro arcade cafe".
Same order: 1 round table, 2 chair, 3 potted plant, 4 floor lamp, 5 glass showcase, 6 long counter, 7 door, 8 window, 9 hanging lamp, 10 wall decoration, 11 menu board, 12 small tea set, 13 stack of take-out cups.
Important: item 6 (counter) is a straight front-facing panel whose left and right edges match, so copies can be placed side by side to make a longer counter; no corner pieces. Tables and chairs must look good when 2 to 4 sets are placed in the same room. The showcase must be the same height as in picture 1.
Theme ideas: pastel purple, mint and pink with pixel accents. Table like a joystick, chair like a game stool, plant = pixel cactus, floor lamp = soft neon heart, showcase like a claw machine, counter like an arcade cabinet, door with pixel frame, window with pixel stars, hanging lamp = pixel heart, wall decoration = pixel bunny, menu board like a game screen, tea set with pixel hearts, cups with coin prints.
Keep the soft pastel picture-book style, warm brown outlines, flat gentle shading exactly like pictures 1 and 2. Colors must stay soft and pastel.
Plain white background, objects not touching each other, no shadows on the background, no text, no numbers.
Landscape 1536x1024.
```

## 42. [2밤] 대화 `theme-arcade` → `arcade-tos.png`
첨부: tosuni-3-poses-reference.jpg
```
Picture 1 shows my bunny barista character in 3 poses: standing, pouring, holding a tray.
Draw the SAME bunny in the SAME 3 poses, same size and positions, same face and body, but wearing a new outfit: a pastel varsity jacket with a pixel heart badge.
Only the clothes change. Hats never cover the ears. Keep the soft pastel picture-book style and warm brown outlines.
Plain white background, full body with feet, no shadows, no text, no logos. Landscape 1536x1024.
```

## 43. [2밤] 대화 `theme-arcade` → `arcade-wp.png`
첨부: ref-room.jpg
```
Draw one square, seamless, repeating pattern tile for a cafe wallpaper. Theme: lavender with small pixel hearts and stars.
Completely flat, straight-on view. No perspective, no shadows, no light, no border, no objects.
The pattern must continue perfectly when copies are placed side by side and on top of each other. Small even pattern, no single big picture.
Colors and line style like picture 1 (soft pastel, warm brown lines). Fill the whole picture with the pattern. No text. Square 1024x1024.
```

## 44. [2밤] 대화 `theme-arcade` → `arcade-fl.png`
첨부: ref-room.jpg
```
Draw one square, seamless, repeating floor pattern tile, seen straight from above. Theme: pastel pixel grid.
Completely flat, no perspective, no shadows, no light, no border, no objects.
It must repeat perfectly side by side and top to bottom. Small even pattern. Colors like picture 1. No text. Square 1024x1024.
```

## 45. [2밤] 대화 `theme-arcade` → `arcade-strips.png`
첨부: ref-room.jpg
```
Draw two long horizontal strips, flat front view, no perspective, no shadow, on a plain white picture:
top strip = a wainscot panel for the lower wall, about 10 times wider than tall;
bottom strip = a thin ceiling molding, about 40 times wider than tall.
Both must repeat perfectly left to right. Theme: pixel-block panels / a row of pixel stars. Colors and line style like picture 1. No text. Landscape 1536x1024.
```

## 46. [2밤] 대화 `loose-rugs` → `loose-rugs.png`
첨부: ref-mint.jpg, ref-style.jpg
```
Picture 1 is an item sheet from my cafe game: objects on a white background in a grid. Picture 2 shows the art style.
Draw ONE new sheet with 13 NEW objects in the same grid layout (5 columns), same viewing angle, same scale, same style: soft pastel picture-book style, warm brown outlines, flat gentle shading.
The objects: 13 floor rugs seen from the same isometric angle as the floor in picture 1, each the right size to go under one table and two chairs: round watermelon-slice rug, oval sheep rug, rectangular diamond-pattern rug, braided round rug, daisy rug, bear-face rug, leaf rug, heart rug, bunny-face rug, colorful striped runner, round patchwork rug, half-moon doormat, square woven rug with tassels
Every object a little different in color and shape, so players can mix them in any cafe. All objects in this sheet the same size class.
Plain white background, objects not touching each other, no shadows on the background, no text, no letters, no numbers. Landscape 1536x1024.
```

## 47. [2밤] 대화 `loose-frames` → `loose-frames.png`
첨부: ref-mint.jpg, ref-style.jpg
```
Picture 1 is an item sheet from my cafe game: objects on a white background in a grid. Picture 2 shows the art style.
Draw ONE new sheet with 13 NEW objects in the same grid layout (5 columns), same viewing angle, same scale, same style: soft pastel picture-book style, warm brown outlines, flat gentle shading.
The objects: 13 wall frames and posters, medium size: pear painting, mountain painting, cat portrait, coffee cup poster, fruit bowl painting, abstract shapes, sailboat painting, bicycle painting, tulip field painting, sunset painting, bunny portrait, coffee bean poster, little village painting
Every object a little different in color and shape, so players can mix them in any cafe. All objects in this sheet the same size class.
Plain white background, objects not touching each other, no shadows on the background, no text, no letters, no numbers. Landscape 1536x1024.
```

## 48. [2밤] 대화 `loose-plants` → `loose-plants.png`
첨부: ref-mint.jpg, ref-style.jpg
```
Picture 1 is an item sheet from my cafe game: objects on a white background in a grid. Picture 2 shows the art style.
Draw ONE new sheet with 13 NEW objects in the same grid layout (5 columns), same viewing angle, same scale, same style: soft pastel picture-book style, warm brown outlines, flat gentle shading.
The objects: 13 potted plants: monstera, snake plant, tulips, sunflower, bonsai tree, rubber plant, lavender, small lemon tree, aloe, orchid, lucky bamboo, peace lily, carrot plant
Every object a little different in color and shape, so players can mix them in any cafe. All objects in this sheet the same size class.
Plain white background, objects not touching each other, no shadows on the background, no text, no letters, no numbers. Landscape 1536x1024.
```

## 49. [2밤] 대화 `loose-props` → `loose-props.png`
첨부: ref-mint.jpg, ref-style.jpg
```
Picture 1 is an item sheet from my cafe game: objects on a white background in a grid. Picture 2 shows the art style.
Draw ONE new sheet with 13 NEW objects in the same grid layout (5 columns), same viewing angle, same scale, same style: soft pastel picture-book style, warm brown outlines, flat gentle shading.
The objects: 13 small tabletop items: fruit basket, flower vase, photo frame, tiny watering can, sugar jar, coffee grinder, record player, alarm clock, music box, toy train, piggy bank, hourglass, honey pot
Every object a little different in color and shape, so players can mix them in any cafe. All objects in this sheet the same size class.
Plain white background, objects not touching each other, no shadows on the background, no text, no letters, no numbers. Landscape 1536x1024.
```
