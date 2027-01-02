# Hangulandia — developer guide

## Branches
| branch | contains | who writes |
| --- | --- | --- |
| `dev` | source: screens, tools, assets, SQL, CI | developers (push here) |
| `main` | built test site served by GitHub Pages | **CI only** — never push by hand |
| `app-live` | student app (app.coreanayoolmi.com), Cloudflare publishes it | only when the owner says so |
| `site-live` | homepage + student space (coreanayoolmi.com), Cloudflare publishes it | `site/release.sh`, only when the owner says so |

Push to `dev` → `.github/workflows/deploy-test.yml` runs: sync e2e test → build → static gate → browser smoke test → publish to `main`.
If any step fails nothing is published; the live test app stays on the last good build.
Production bundle: run the `release-prod` workflow by hand; download the `hangulandia-prod` artifact.

## Layout (reorganised 2026-12-27)
Everything that ships is made from `src/` + `assets/` by one script, `tools/build.py`. `.build/` is never edited or committed.

| path | what |
| --- | --- |
| `src/screens/` | the six screens. `Main` `Mapa` `Quiz` `Carta` `Nivel`: template (`<x-dc>`) + logic (`class Component extends HLScreen(DCLogic)`). `Cafe`: cafe + recipe lab, a plain page without the engine |
| `src/shared/` | code used by more than one screen: `voice.js` (`hlVo`: every Korean recording plays here), `common.js` (HLScreen: language, level, music, romanisation), `keyboard.js` (Korean keyboard), `motion.js` `tour.js` `onb.js` `vgrp.js` `water.js` `farm.js` `lab.js`, `film.js` (`HLFilm`: the three hangul-history films opened from the map) |
| `src/data/quiz/` | words, quiz bank, voice-file tables (JSON). Screens read them as `HL_WORDS`, `HL_QUESTIONS`, `HL_VOICE` |
| `src/data/cafe/` | cafe world, Spanish texts, guest quiz, extra juice questions. `/*@data cafe/world*/null` in `Cafe.dc.html` is filled in at build. The cafe quiz bank itself is made from `src/data/quiz` by `tools/cafe_bank.py` |
| `src/shell/` | app frame: `index.html` (start screen + the one frame all screens open in), `shell.js` (navigation, music, sound), `hl-core.js` (login + sync), `sw.js` (offline), `install.js`, `head.html` (common `<head>` of the five screens; goes in at `<!--@app-->`) |
| `src/static/` | screen engine `support.js`, manifest, icons |
| `src/pages/` | pages opened outside the app (account deletion, test demo) |
| `src/rain/` | the "word rain" game (test app + student space) |
| `src/config.json` | per-channel Supabase URL, publishable key, `authEnabled` |
| `assets/opt/` + `assets/meta.json` | pictures/fonts by content id (`/_blob/<id>`), packed into `packs/*.bin` and downloaded once at install |
| `assets/media/` | named pictures, voice files (`vs-` words, `ss-` sentences, `vn-` normal speed), music; downloaded when first used |
| `site/` | homepage + student space (coreanayoolmi.com), see `site/README.md` |
| `supabase/` | database migrations and functions |
| `art/` | where pictures come from: ChatGPT prompts, reference sheets, cutting scripts. Not shipped |
| `content/` | where texts and sounds come from: recording scripts, music, radio talk, exam bank. Not shipped |
| `tools/` | `build.py`, `check.py` (static gate), `qa/` (browser tests), `agents/` |

**Where did it go?** `tools/tpl/*` → `src/shell` or `src/shared` · `tools/static` → `src/static` · `tools/cafe-src` → `src/screens/Cafe.dc.html` + `src/data/cafe` ·
`tools/rain-src` → `src/rain` · `tools/<name>-art` → `art/<name>` · `tools/{story-films,real-desk,promo}` → `art/` · `tools/{voice,audio,radio,exam,…}` → `content/` ·
`vocData()`, `vocAuMap()`, `_g2B`, `_auS` inside the screens → `src/data/quiz/*.json`.

### Rules that keep it tidy
- **Data does not live in screens.** New words, questions and sound tables go into `src/data`.
- **Used by two screens → `src/shared`.** A screen overrides an `HLScreen` method only when it really differs.
- **Scripts a screen loads** are listed once, in `SCREENS` in `tools/build.py`.
- **Delete, don't switch off.** No `if (false)`, no flags that are never set; git remembers. `check.py` fails on packed pictures nobody uses.
- Screens always run inside the shell (`head.html` sends a directly opened screen there), so music, taps and intro videos have one implementation, in `shell.js`.
- After tidying code that must not change anything: `node tools/qa/compare.js <build before> <build after>`.

## Local run
```
python3 tools/build.py                 # test channel
python3 tools/check.py
npm i --no-save playwright@1.56.0 && npx playwright install chromium
node tools/qa/smoke.js                 # every screen opens without errors
node tools/qa/watch.js                 # 영상 · 앱에서 그만둔 순간 기록(36-watch.js · hl-core.js 5). 서버 쪽은 watch-log-test.sql(되돌리는 시험)
sh tools/qa/cafe-all.sh                # cafe: layout, a full day of business, guests, decorating
node tools/qa/preload.js               # level downloads: counts, offline, level up (also runs on every push)
node tools/qa/preload-user.js          # REQUIRED in every app check and before every release (owner 2026-12-27): a student of each level
                                       # walks through every screen and nothing may be fetched late; slow / cut-off / restarted / full phones (~14 min)
node tools/qa/chaos.js                 # 출시 전: 학생이 겪는 사고(끊김, 서버 오류, 저장 공간 참, 깨진 기록, 시계, 마구 누르기, 이용 끝, 하다가 끄기). prod 빌드로. 고르기: chaos.js net,save
node tools/qa/write.js                 # 수첩: 손글씨 알아보기 비율 + 진짜 화면에서 세 번 쓰기(ONLY=sim | ui)
node tools/qa/calm.js                  # test 빌드로: '동작 줄이기' 폰과 보통 폰에서 같은 버튼을 눌러 안 보이거나 안 눌리는 것 찾기. 새 연출은 '처음에 안 보였다가 나타나는' 글 · 버튼이 줄이기에서도 보이는지 꼭 확인
HL_FORCE_AUTH=1 python3 tools/build.py && node tools/qa/sync-e2e.js
```

## Release rules (update safety)
1. **Versions.** Every build stamps one `APP_VERSION` into the shell and all screens. If the shell and a screen differ (stale cache),
   `hl-core.js` updates the service worker and reloads once; a second mismatch is reported to `client_errors`.
2. **Stored data.** `yoolmi-data-v` is the device data version (now 6). Never change the shape of a stored value without adding a
   step to `STEPS` in `src/shell/hl-core.js` and bumping `LATEST`. Steps convert, never delete. The old per-screen guard only wipes
   data older than 6.
3. **Server changes are additive.** New columns/functions only; to change a function signature add `name_v2` and keep the old one
   until no client calls it. Apply migrations to a dev project first.
4. **Test-only code** lives between `<!--TEST-ONLY-->` markers (remote reset `EP`, `?reset=1`) and is removed from prod builds.
   Never commit `window.__comp` (the gate fails).
5. **Rollback.** `git revert <bad commit>` on `dev` and push; CI republishes the previous good build.

## Server (Supabase project `ycjnjjcmnxwsgclllzch`)
- Clients use only the publishable key. The service-role key never goes in this repo, the app, or chat.
- Every table has RLS; clients can only `select` their own rows. All writes go through functions:
  `get_my_state`, `save_state_v2`, `delete_my_account`, `log_client_error`; admin: `admin_set_enrollment`,
  `admin_adjust_carrots`, `admin_find_student` (require `profiles.role = 'admin'`, logged in `admin_log`).
- Carrots and paid status are server-decided (no carrot caps since 2026-12-03). Paid = an `active` row in `enrollments`.
- **Sync (2026-12-13, `save_state_v2`)**: `src/shell/hl-core.js` keeps `hl-sync-base` (last agreed record), `hl-sync-ts` (server
  time it came from) and `hl-sync-coins`. It sends only changed/deleted `yoolmi-*` keys plus the carrot *change*. If another phone
  saved in between, the server merges: keys matching `hl_merge_val`'s list (talk cards, vocab, missions, water, level, owned…)
  grow (numbers → max, arrays → union, objects → per key); other keys: newest wins. Saves fire from the `storage` event
  (≤ 20 s later), on hide and on close — no polling. Old `save_state` and the `daily_earn` table were dropped 2026-12-13.
- New stored values: start with `yoolmi-` to follow the account; add per-phone values (screen positions) to `DEVICE` in hl-core.js;
  progress that should never shrink across phones → add its prefix to `hl_merge_val` (new migration) and to the mock in sync-e2e.js.
- Daily counters `yoolmi-…-dYYYYMMDD` older than yesterday are pruned at start (`prune`); `qok-d` days are kept (report).
- Make someone admin (SQL editor): `update profiles set role = 'admin' where id = '<uuid>';`

## Turning on real login
1. Supabase dashboard → Authentication → Providers → Google: add the Google Cloud OAuth client id/secret.
   (Facebook: same, after Meta app review.)
2. Authentication → URL configuration: add redirect URLs — `https://wncks8234-stack.github.io/Hangulandia/`,
   `https://wncks8234-stack.github.io/Hangulandia/delete-account.html`, and the production domain.
3. Set `"authEnabled": true` for the channel in `src/config.json`, push to `dev`.
Until then the app keeps the old local-only login (no server calls).

## Account deletion (Google Play requirement)
- In app: Settings → Eliminar cuenta (calls `delete_my_account`, removes every row via cascade, clears the device).
- On the web: `/delete-account.html` (sign in, confirm). Put this URL in the Play Console data-safety form.

## Screen fitting (every phone)
- Screens are laid out at 390 px wide and scaled to the phone width; height between 680 and 980 layout px
  (`src/shell/head.html`). Taller phones get more space at the bottom; shorter ones scale down to fit.
- The page never zooms or slides: pinch and double-tap zoom are blocked from first paint, and any page-level scroll is
  reset (inner lists still scroll). Shell `html/body` are fixed.
- Android wrapper (WebView) must also set: `setSupportZoom(false)`, `setBuiltInZoomControls(false)`,
  `setTextZoom(100)` (ignore the phone's font-size setting, which would otherwise enlarge text and break layouts),
  `setUseWideViewPort(true)`, `setLoadWithOverviewMode(true)`.

## Long languages (owner rule, 2026-12-13: always)
Spanish text is often 1.5–2x longer than Korean. Every screen must look right in Spanish too, without overdoing it:
- Short labels under pictures (stickers, tiles): up to 2 lines, centered, `box-sizing:border-box`, never wider than the column.
- One-line titles in a tight row: add `class="hl-fit"` (head.html shrinks the text to fit, down to 72% by default,
  `data-fit-min` to change). Counters and numbers next to them: `flex:none;white-space:nowrap`.
- Names inside cards (menus, items): allow wrapping (`white-space:normal`, parent `min-width:0`), not `nowrap`.
- Speech bubbles and badges must stay on top of whatever they could run into.
- Before pushing a screen change, run `L=es W=360 node tools/qa/es-fit.js '<screens>'` after a test build and look at
  the screenshots (360 px is the narrowest phone we support).
