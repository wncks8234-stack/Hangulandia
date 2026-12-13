# Hangulandia — developer guide

## Branches
| branch | contains | who writes |
| --- | --- | --- |
| `dev` | source: screens, tools, assets, SQL, CI | developers (push here) |
| `main` | built test site served by GitHub Pages | **CI only** — never push by hand |

Push to `dev` → `.github/workflows/deploy-test.yml` runs: sync e2e test → build → static gate → browser smoke test → publish to `main`.
If any step fails nothing is published; the live test app stays on the last good build.
Production bundle: run the `release-prod` workflow by hand; download the `hangulandia-prod` artifact.

## Layout
| path | what |
| --- | --- |
| `src/screens/*.dc.html` | the 6 screens (template `<x-dc>` + logic class) |
| `src/chat/` | old Carta (chat) build sources, reference only. `src/screens/Carta.dc.html` was edited after the last assembly, so **edit Carta.dc.html directly; do not run `assemble.py`** (it would drop those edits) |
| `assets/opt/` + `assets/meta.json` | images/fonts by content id, packed into `packs/*.bin` at build |
| `assets/media/` | intro videos, BGM |
| `tools/build.py` | build: `python3 tools/build.py --channel test|prod` → `.build/out/` |
| `tools/tpl/` | shell (`index.html`, `shell.js`), service worker, install banner, `hl-core.js` |
| `tools/check.py` | static release gate |
| `tools/qa/smoke.js` | every screen loads with zero script errors (browser) |
| `tools/qa/sync-e2e.js` | login/sync (changed keys only, two-phone merge)/carrots/paid/delete/version guard against a mock with the SQL rules |
| `supabase/migrations/` | database schema, RLS, functions (apply in order) |
| `tools/config.json` | per-channel Supabase URL + publishable key + `authEnabled` |

## Local run
```
python3 tools/build.py --channel test
python3 tools/check.py --channel test
npm i --no-save playwright@1.56.0 && npx playwright install chromium
node tools/qa/smoke.js
HL_FORCE_AUTH=1 python3 tools/build.py --channel test && node tools/qa/sync-e2e.js
```

## Release rules (update safety)
1. **Versions.** Every build stamps one `APP_VERSION` into the shell and all screens. If the shell and a screen differ (stale cache),
   `hl-core.js` updates the service worker and reloads once; a second mismatch is reported to `client_errors`.
2. **Stored data.** `yoolmi-data-v` is the device data version (now 6). Never change the shape of a stored value without adding a
   step to `STEPS` in `tools/tpl/hl-core.js` and bumping `LATEST`. Steps convert, never delete. The old per-screen guard only wipes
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
- **Sync (2026-12-13, `save_state_v2`)**: `tools/tpl/hl-core.js` keeps `hl-sync-base` (last agreed record), `hl-sync-ts` (server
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
3. Set `"authEnabled": true` for the channel in `tools/config.json`, push to `dev`.
Until then the app keeps the old local-only login (no server calls).

## Account deletion (Google Play requirement)
- In app: Settings → Eliminar cuenta (calls `delete_my_account`, removes every row via cascade, clears the device).
- On the web: `/delete-account.html` (sign in, confirm). Put this URL in the Play Console data-safety form.

## Screen fitting (every phone)
- Screens are laid out at 390 px wide and scaled to the phone width; height between 680 and 980 layout px
  (`tools/tpl/head.html`). Taller phones get more space at the bottom; shorter ones scale down to fit.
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
