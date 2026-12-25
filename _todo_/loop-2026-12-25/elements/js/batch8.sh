#!/bin/bash
# §16 levels: shape against dynamics on other spaces. RP3 (one sheet, 60 points; two sheets, 120) and one 600-cell (120),
# radial and shuffled gluings, both landings, 10 coin starts each; per-vertex record as batch6
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
cd /home/fadi/Desktop/orbitmines/physics/_todo_/loop-2026-12-25/elements/js
for gk in rp3:S3 rp3:S3x2 s3:S3; do for g in radial:7 shuffle:1; do for land in merge bounce; do for ls in $(seq 1 10); do
  echo "${gk%%:*} ${gk##*:} ${g%%:*} ${g##*:} $land $ls"; done; done; done; done | xargs -P 10 -L 1 bash -c 'GRAPH=$0 GLUE=$2 GS=$3 LAND=$4 LS=$5 TE=0 PERV=1 FRAC=4 RULESOFF=/t node modes.mjs n_$0$1_$2$3_$4_$5 240 $1 40 13 2>/dev/null || echo FAIL $0 $1 $2 $4 $5'
echo ALLDONE
