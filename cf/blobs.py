#!/usr/bin/env python3
"""학생 공간 단어장 인쇄에 쓰는 그림을 app-live의 public/_blob에 낱개로 넣음 (2026-12-29).
앱은 그림을 묶음으로 받아서 낱개 파일이 없음. 앱을 올릴 때마다 public을 새로 만든 뒤 돌리기: python3 cf/blobs.py <public 폴더>"""
import os, re, shutil, sys
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = os.path.join(sys.argv[1], '_blob'); os.makedirs(D, exist_ok=True)
ids = sorted(set(re.findall(r'"([0-9a-f]{32})"', open(os.path.join(R, 'site/me/voc.json'), encoding='utf-8').read())))
for i in ids: shutil.copy(os.path.join(R, 'assets/opt', i), os.path.join(D, i))
print('blobs', len(ids))
