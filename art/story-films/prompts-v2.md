# 한글의 역사 영상 그림 · 새 요청문 (12/26 20:17)

**12/27: L1~L6 · S1~S6 · G1~G6 모두 받아서 앱에 넣음.** 자르기는 `cut.py`, 화면은 `src/shared/film.js`. L2는 유리 등이 1443년에 안 맞아서 접시 등잔으로 고친 것.

율미: "한글 이야기, 그림체 갑자기 너무 달라진 느낌! 우리 앱 그림체랑 비슷한 느낌 계속 살려야지. 세련된 느낌은 좋아."
→ **L3~L6 · S1~S6 · G1~G6 16장은 이 파일로 다시 받음.** L1 · L2(받음, 우리 그림체)와 G7은 prompts.md 그대로. 예전에 받은 사실적인 L3~L5 · S1~S6 · G1~G6은 쓰지 않음.
편마다 새 대화. 첫 장(L3 · S1 · G1)에만 첨부 3장: refs/3-people.png, refs/1-style.png, 받은 L2 그림. [공통] + 장면 + [끝줄]. 저장 이름은 L3v2처럼. 얼굴이 사실적으로 나오면 바로 멈추고 고치기.

20:29 율미: "그렇게 해 보자. 근데 너무 과하지 않게. AI 같지 않도록." → 센 빛 · 번쩍임 · 잔장식을 빼고, 손으로 그린 듯 담백하게. 검사할 때도 이것을 먼저 봄.

## [공통]
```
Use image generation. Do not write SVG or code.
We are making a short film for a Korean-learning app, one full-screen picture at a time. I will send the scenes one by one. Draw only ONE picture per message.

Attachments: (1) our app's people, (2) our app's world and light, (3) a finished picture of this film: the exact look I want in every picture. From (2) copy only the drawing style, never its animal characters.

Style, the same in EVERY picture: our app's cute hand-drawn storybook style.
- People look like (1) and (3): big round head, whole body only about 3 heads tall, simple rounded hands, very small dark dot eyes or short curved closed eyes, a tiny nose or no nose, a tiny mouth, soft pink round cheeks. Adults and old people too. Faces stay this simple even in a close view.
- Clear soft dark-brown outlines around every person and object, rounded simple shapes, flat soft colors with one gentle shadow tone, a little paper grain.
- Elegant means simple and quiet: few objects, plenty of empty calm space, a small palette of 4 or 5 soft colors, ordinary soft light.
- It must feel drawn by one person with a pencil and flat paint: slightly uneven lines, small natural imperfections, plain backgrounds with little detail, relaxed everyday poses.
- Keep it understated. NO dramatic light beams, NO strong glow, NO orange-and-teal movie lighting, NO blurred bokeh, NO shiny highlights, NO tiny decorative details everywhere, NO perfectly symmetrical staging. Softer and flatter light than in (3).
NOT realistic: no realistic face or body proportions, no detailed hair strands, no anime or webtoon look, no semi-realistic painting, not glossy, not 3D, no sparkles, no crowded decoration.
This is real history: only people, no animal characters.
ABSOLUTELY no readable text, letters, numbers, logos or watermark. Paper, books and signs are blank or show only soft blurred brush marks.
Portrait 1024 x 1536, full-bleed. Keep everything important inside the central 80% of the width, and keep the top 25% simple and calm because subtitles go there.
```

## [끝줄] 모든 장 끝에
```
Same cute storybook look as attachments (1) and (3): big round heads, about 3 heads tall, dot eyes, pink cheeks, thick soft brown outlines, flat soft colors. Simple, quiet and hand-drawn, not dramatic, not polished. Not realistic.
```

**L3v2**
```
Picture 3: a wide view of a Joseon palace courtyard at night under a deep blue sky with a thin moon. Rounded simple tiled roofs with brown outlines. All the buildings are dark except one window with warm light, and the round simple shadow of a seated king reading behind the paper. A little warm light on the stone ground. Nobody outside.
```

**L4v2**
```
Picture 4: inside that lit room at night, King Sejong exactly as the king in attachment (1): the same round face, small dot eyes, short simple moustache and beard, red royal robe with gold circles, black hat. He is calm and thoughtful, sitting at a low desk. One hand holds a brush, the other lightly touches his own lips as he feels how a sound is made. A few old books and blank papers, candle light from the left, the same kind of room as attachment (3).
```

**L5v2**
```
Picture 5: seen from straight above, a large sheet of cream Korean paper fills the middle, completely blank. A brush rests beside it on an ink stone, the red sleeve and small round hand of the king at the lower edge, first morning light falls across the paper. Simple outlined shapes. Leave the paper perfectly empty.
```

**L6v2**
```
Picture 6: bright early morning in a 15th-century Korean village with thatched roofs. The same mother as in attachment (3) and her small daughter in a purple skirt crouch on the ground, drawing in the dirt with a twig, only a few simple lines started. Behind them the man in blue from attachment (1) and one more villager lean in to look, smiling softly. Fresh light, a persimmon tree.
```

**S1v2**
```
Picture 1: an empty Korean school classroom in the early 1940s, late winter afternoon. Rounded simple wooden desks and a clean blank blackboard. One closed old book lies alone on a desk near the camera. Soft grey-blue light from tall windows. Nobody is there.
```

**S2v2**
```
Picture 2: night in a small office in the 1930s. A Korean man with short black hair and a dark coat sits at a wooden desk and writes on a small paper card, seen from the front. Many small blank cards lie around. A lamp lights his round calm face; two other people work quietly in the dim background.
```

**S3v2**
```
Picture 3: morning in the same office. The desk is covered with letters and envelopes of many sizes tied with string, a dried flower on one, a shell beside another. A young woman in a cream hanbok top and dark skirt, hair in a low bun, opens one letter and reads it with a soft smile. Blank envelopes.
```

**S4v2**
```
Picture 4: the same office at night, but now the shelves are completely empty and the drawers are open. One single small blank card lies on the wooden floor near the camera. Cool blue moonlight through the window, the lamp is off. Nobody is there.
```

**S5v2**
```
Picture 5: inside a dark railway warehouse in 1945, wooden walls and boxes. A door has just been opened and soft daylight falls on an old open box full of tied paper bundles. A Korean man in simple brown work clothes kneels beside it, eyes wide as small dots, one hand on the papers.
```

**S6v2**
```
Picture 6: a warm room full of soft daylight in the 1950s. Exactly six thick dictionaries with plain dark-blue covers stand in a row on a table, no title on them. The same three people, now a little older with some grey hair, stand behind the table. One of them rests a hand on a book. Closed curved happy eyes, quiet smiles.
```

**G1v2**
```
Picture 1: a quiet museum hall today. In the middle, one very old Korean book with a stitched spine lies in a glass case under a soft warm light. A young woman in a modern beige coat, hair in a low bun, stands beside it and looks at it, seen from behind at a slight angle, her round pink cheek visible.
```

**G2v2**
```
Picture 2: the old stitched Korean book lies open, large in the picture. A small round hand in a white cotton glove gently lifts one thin page. The pages show only soft blurred columns of brush marks. Simple outlined shapes.
```

**G3v2**
```
Picture 3: October in modern Seoul. A road under rounded yellow ginkgo trees, leaves falling and covering the ground. A few cute round people of different ages walk away from us, a child runs ahead. Clear blue autumn sky.
```

**G4v2**
```
Picture 4: night, the side of an apartment building fills the picture. Six warm lit windows, and behind each one a different person of a different country and age sits at a desk with an open notebook, each drawn in our cute round style. The rest of the building is dark blue, small city lights far below.
```

**G5v2**
```
Picture 5: a street cafe in an old Mexican town, late afternoon, colorful walls, bougainvillea, a cup of coffee. A Mexican student about 20 years old with dark curly hair tied loosely, drawn exactly in our cute round style, writes a letter by hand and stops for a moment to think, pen near her chin. The paper shows only soft blurred lines.
```

**G6v2**
```
Picture 6: a small room in Seoul in the morning. A Korean friend about 20 years old in a pink cardigan, drawn exactly in our cute round style, sits by the window with an opened airmail envelope on her lap and reads the letter with closed curved smiling eyes and pink cheeks. Sunlight comes through the thin paper. The letter is seen from the back, blank.
```
