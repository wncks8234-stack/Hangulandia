# 탐험 비법책 표지 3장 (2026-12-26 밤 10시 이후)

사장님 12:51: "비법책 느낌으로 책 표지 다시 뽑자. 그림은 10시 이후에 진행"

생각: 예쁜 공책 → 탐험가가 들고 다니는 비법책. 가죽 · 금속 모서리 · 잠금 고리로 "얻은 보물" 느낌.
레벨 색(노랑 · 초록 · 분홍)과 가운데 빈 이름표 자리는 그대로.

## 하는 법
ChatGPT 새 대화 하나에서 차례로 3장. 첫 요청에 refs 3장(1-covers-now, 2-app-screens, 3-layout)을 모두 첨부.
씨앗이 통과한 뒤 새싹, 꽃잎으로. 틀리면 같은 대화에서 그 부분만 다시(최대 2번).

## 1. 씨앗 (첨부 3장과 함께)
```
Draw one book cover illustration for a Korean-learning adventure app.
Attachment 1 shows the three current covers: keep the same drawing style (thick warm-brown outline, flat soft colours, light paper texture, page edges visible on the right and bottom, front view, spine on the left).
Attachment 2 shows where the book appears in the app: it is a treasure the student wins.
Attachment 3 is the layout: keep the round medallion and the rectangular label in exactly these positions and sizes. Do not copy its thin grey lines.

The current covers look like ordinary school notebooks. Redraw the book as an explorer's secret handbook of tricks: a well-loved leather field guide carried on many journeys.

This first book is the SEED level:
- warm honey-yellow leather cover, darker amber spine with two raised bands
- four rounded antique-brass corner guards
- one short leather strap with a small brass clasp on the right edge, just below the label height; the clasp is shaped like a seed
- a simple stitched line just inside the edge
- very faint embossed map lines (a dotted path and small hills) in the lower third, only slightly darker than the leather
- a round plain cream medallion with a thin brass rim, EMPTY
- a rectangular cream label with a thin brass rim, EMPTY

Rules:
- No text, letters, numbers or symbols anywhere. No characters, no animals, no compass.
- The label and the medallion are completely blank; nothing overlaps them.
- Keep the band directly under the label calm and plain: the app writes text there.
- Few details, big clear shapes: the book must still read at 40 pixels tall.
- No sparkles, no glow, no light rays, no drop shadow, no glossy 3D rendering, no photo texture. It should look hand-drawn, not AI-looking.
- The whole book is visible, centred, upright, not tilted. Portrait 1024 x 1400, plain pure white background.
```

## 2. 새싹
```
Now the second book of the same set, the SPROUT level. Keep exactly the same book: same size, angle, outline, corner guards, stitching, medallion and label positions. Change only:
- fresh leaf-green leather cover, deeper green spine
- the brass clasp is shaped like a two-leaf sprout
- the faint embossed lines in the lower third show a winding forest path with a few simple trees
A little more travelled than the first book: one small neat stitched patch near the bottom left corner. All the same rules apply: no text, blank label and medallion, plain white background.
```

## 3. 꽃잎
```
Now the third book of the same set, the PETAL level. Keep exactly the same book: same size, angle, outline, corner guards, stitching, medallion and label positions. Change only:
- soft plum-blossom pink leather cover, deeper rose spine
- the brass clasp is shaped like a five-petal plum blossom
- the faint embossed lines in the lower third show mountain ridges and a simple Korean tiled-roof gate
The finest book of the three: corner guards with one simple engraved curved line. All the same rules apply: no text, blank label and medallion, plain white background.
```

## 검사
- 글자 없음, 이름표와 동그라미가 비어 있음, 세 권의 크기 · 각도 · 자리가 같음
- 이름표: 왼쪽 20~80%, 위 34~59%. 동그라미: 가운데, 위 14~26%
- 40px로 줄여도 책으로 보이고, 검은 그림자(안 얻은 책)로도 책 모양
- 장식이 과하지 않고 앱 화면과 어울림

## 앱에 넣기
흰 배경 지우기(잠금 고리 안쪽 틈 포함) → 책에 꼭 맞게 자르기 → 너비 640 webp → `assets/media/bk-cover-{LH,SS,GE}.webp` 교체, 주소의 ?v= 올리기.
맵 챕터 카드(작은 그림) · 안 얻은 책 그림자 · 비법책 얻는 장면 · 표지 화면을 한국어/스페인어, 320 · 390 · 태블릿으로 확인 → check · smoke → dev 푸시만.
