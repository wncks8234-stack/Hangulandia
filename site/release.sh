#!/usr/bin/env bash
# 홈페이지 올리기. ★ 사장님이 "올려"라고 했을 때만 ★   사용: bash site/release.sh "바뀐 점 한 줄"   (올리지 않고 만들어만 보기: DRY=1 bash site/release.sh 시험)
# dev 최신으로 사이트를 만들어 site-live 가지에 push → Cloudflare(Worker coreanayoolmi-site)가 1~2분 안에 저절로 올림
# 되돌리기: Cloudflare → coreanayoolmi-site → 배포 목록에서 바로 앞 것으로, 또는 site-live에서 git revert 후 push
set -euo pipefail
[ -n "${1:-}" ] || { echo '바뀐 점 한 줄을 적어 주세요'; exit 1; }
top=$(git rev-parse --show-toplevel); cd "$top"
git fetch -q origin +refs/heads/dev:refs/remotes/origin/dev +refs/heads/site-live:refs/remotes/origin/site-live
[ -z "$(git status --porcelain -- site src/rain src/shared cf)" ] || { echo '아직 커밋 안 한 것이 있어요'; exit 1; }
[ -z "$(git diff --name-only HEAD origin/dev -- site src/rain src/shared cf)" ] || { echo 'dev 최신이 아니에요. 먼저 합치기'; exit 1; }
sha=$(git rev-parse --short HEAD); w=$(mktemp -d); trap 'git worktree remove --force "$w/t" 2>/dev/null || true; rm -rf "$w"' EXIT
python3 site/build_site.py "$w/public"
git worktree add -q --detach "$w/t" origin/site-live
rm -rf "$w/t/public"; mv "$w/public" "$w/t/public"; cp cf/site/wrangler.jsonc cf/worker.js "$w/t/"
cd "$w/t"; git add -A
git diff --cached --quiet && { echo '바뀐 것이 없어요'; exit 0; }
git diff --cached --stat | tail -8
[ -z "${DRY:-}" ] || { echo '시험만 함. 올리지 않았어요'; exit 0; }
git -c user.name=Claude -c user.email=noreply@anthropic.com commit -qm "홈페이지: $1 (dev $sha)"
git push origin HEAD:site-live; echo "올렸어요: site-live $(git rev-parse --short HEAD). 1~2분 뒤 https://coreanayoolmi.com 확인"
