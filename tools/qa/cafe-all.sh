#!/bin/sh
# 3D 카페 전체 검사 (12/17). push 전에 꼭: sh tools/qa/cafe-all.sh
# 빌드 → 배치(칸·길 BFS·그리는 순서) → 영업 끝까지 → 큰손 2메뉴 → 화분 옮기기 → 꾸미기·뽑기 → 단계별 스크린샷(/tmp/cafe-qa)
set -e
cd "$(dirname "$0")/../.."
python3 art/cafe/anchors.py
python3 tools/build.py --channel test >/dev/null
python3 tools/check.py | tail -1
NODE_PATH=${NODE_PATH:-/opt/node22/lib/node_modules} node tools/qa/smoke.js | tail -1
node tools/qa/cafe-layout.js
R=$(pwd)/.build/out
python3 tools/qa/cafe/serve_run.py "$R" /tmp/cafe-qa/sv 1 2>&1 | grep -E "^served" | grep "errors \[\]" >/dev/null && echo "영업 ok" || { echo "영업 실패"; exit 1; }
python3 tools/qa/cafe/big2.py 2>&1 | grep -E "^done 1 errors \[\]" >/dev/null && echo "큰손 2메뉴 ok" || { echo "큰손 2메뉴 실패"; exit 1; }
python3 tools/qa/cafe/plant_run.py "$R" /tmp/cafe-qa/pl 2>&1 | grep -E "^saved \{" >/dev/null && echo "화분 ok" || { echo "화분 실패"; exit 1; }
python3 tools/qa/cafe/parts.py 2>&1 | grep -E "^errors \[\]" >/dev/null && echo "꾸미기·뽑기 ok" || { echo "꾸미기·뽑기 실패"; exit 1; }
for e in 0 1 2; do python3 tools/qa/cafe/boxshot.py $e /tmp/cafe-qa/stage$e.png '{}' 2>&1 | grep -q "errors \[\]" || { echo "단계$e 화면 오류"; exit 1; }; done
python3 tools/qa/cafe/level.py > /tmp/cafe-qa/level.txt 2>&1; tail -1 /tmp/cafe-qa/level.txt | grep -q "진도 ok" && echo "진도에 맞는 손님 ok" || { grep "BAD\|Error" /tmp/cafe-qa/level.txt; echo "진도에 맞는 손님 실패"; exit 1; }
node tools/qa/orient.js | tail -1 | grep -q "orient ok" && echo "카페만 가로 · 나머지 세로 ok" || { echo "화면 방향 실패"; exit 1; }
echo "카페 전체 검사 통과 (스크린샷 /tmp/cafe-qa, 블록아웃 상자 표시)"
