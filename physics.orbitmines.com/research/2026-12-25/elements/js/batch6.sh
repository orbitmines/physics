#!/bin/bash
# the nucleus space's own modes (why.md §12): 5 gluings x 2 landings x 16 coin-lit starts, twin 600-cell, no electron, 40 ticks
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
cd /home/fadi/Desktop/orbitmines/physics/_todo_/loop-2026-12-25/elements/js
for g in radial:7 rot:1 rot:2 shuffle:1 shell:1; do for land in merge bounce; do for ls in $(seq 1 16); do
  echo "${g%%:*} ${g##*:} $land $ls"; done; done; done | xargs -P 10 -L 1 bash -c 'GLUE=$0 GS=$1 LAND=$2 LS=$3 TE=0 PERV=1 FRAC=4 RULESOFF=/t node modes.mjs m_$0$1_$2_$3 240 S3x2 40 13 2>/dev/null || echo FAIL $0 $1 $2 $3'
echo ALLDONE
