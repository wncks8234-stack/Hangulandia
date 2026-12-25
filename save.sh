#!/bin/bash
# 저장: bash save.sh "메모" 새그림키…  → 새 그림을 artw/에 넣고 promo-kit 가지에 올려요
cd /home/claude/promo; m="$1"; shift
for k in "$@"; do python3 -c "from PIL import Image;Image.open('art/$k.png').convert('RGB').save('artw/$k.webp',quality=93)"; done
git add -A && git commit -qm "$m"; git fetch -q origin promo-kit && git rebase -q FETCH_HEAD && git -c push.negotiate=true push -q origin HEAD:promo-kit; git status -sb | head -2
