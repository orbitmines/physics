#!/bin/bash
# §31-32 (round seven), rays only, 16 coin starts, radial and shuffled gluing:
#   d: plain rays, coin lit, 40 ticks (the weighted joins w122, w543; the others exist as 6r_*)
#   h: hand-back (hyd main20, elem-wt20), coin lit, 120 ticks: what a refilled nucleus holds
#   e: the same with electrons lit at t 6 (same seeds as h): what an electron removes
#   f: hand-back, nothing lit, 120 ticks: the fill from empty and the order states appear in
# spaces: T = the twin 600-cell (cls12 S3x2), O = the 600-cell (cls12 S3), C = cls44, W = w122, W5 = w543 (one sheet)
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
cd /home/fadi/Desktop/orbitmines/physics/_todo_/loop-2026-12-25/elements/js
WT=/tmp/claude-1000/s/682900924797/scratchpad/elem-wt; WT20=/tmp/claude-1000/s/682900924797/scratchpad/elem-wt20
{ for ls in $(seq 1 16); do for g in radial:7 shuffle:1; do gl=${g%%:*}; gs=${g##*:}
    for sp in w122:S3:W w543:S3:W5; do IFS=: read gr k nm <<< "$sp"; echo "$WT $gr $k $gl $gs $ls d 40 8d_${nm}_${gl}"; done
    for sp in w543:S3:W5 w122:S3:W cls44:S3:C cls12:S3x2:T cls12:S3:O; do IFS=: read gr k nm <<< "$sp"
      for v in h e f; do echo "$WT20 $gr $k $gl $gs $ls $v 120 8${v}_${nm}_${gl}"; done; done
  done; done; } | xargs -P 10 -L 1 bash -c 'case $6 in d|h) X="FRAC=4 TE=0";; e) X="FRAC=4 TE=6";; f) X="NONUC=1 ABS=1 TE=0";; esac; env $X LEVEL=rays EDITOR_WT=$0 GRAPH=$1 GLUE=$3 GS=$4 LS=$5 PERV=1 RULESOFF=/t node modes6.mjs ${8}_$5 240 $2 $7 13 2>/dev/null || echo FAIL $*'
echo ALLDONE
