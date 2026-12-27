#!/bin/bash
# §35-38 (round eight), rays, hand-back (elem-wt20 = editor + hyd/main20.diff), radial gluing. T = the twin 600-cell, O = one sheet.
#   9s: steady state, nothing lit, 400 ticks, 8 world seeds (fluctuation spectra; the sheets' relative phase)
#   9k: a small kick (+ on a coin of points, one way in 16) at t 200 against the same world unkicked, 320 ticks, 8 seeds
#   9d<P>: a periodic drive, the same kick every P ticks from t 100, 300 ticks, 4 seeds; 9m<P>: the same with -
#   9a: aufbau, 8 electrons one at a time (12 shell points, one way in 4, every 25 ticks from t 80), N 17, 8 seeds; 9p: plain space
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
cd /home/fadi/Desktop/orbitmines/physics/_todo_/loop-2026-12-25/elements/js
WT20=/tmp/claude-1000/s/682900924797/scratchpad/elem-wt20
{ for s in $(seq 1 8); do for sp in T:S3x2 O:S3; do nm=${sp%%:*}; k=${sp##*:}
      echo "9s_$nm $k $s 400 13 NONUC=1 ABS=1"; echo "9k_$nm $k $s 320 13 TL=200 FRAC=16"; done
    echo "9a_T S3x2 $s 280 17 AUFBAU=8,80,25,12,4 CLOUD=75 RS=3.6"; echo "9p_P plain $s 280 17 AUFBAU=8,80,25,12,4 CLOUD=75 NONUC=1 RS=3.6"; done
  for s in 1 2 3 4; do for P in 2 3 4 5 6 8 10 13 16 20; do
      echo "9d${P}_T S3x2 $s 300 13 DRIVE=$P TL=100 FRAC=16"; echo "9d${P}_O S3 $s 300 13 DRIVE=$P TL=100 FRAC=16"; echo "9m${P}_T S3x2 $s 300 13 DRIVE=$P TL=100 FRAC=16 POLD=-1"; done; done; } |
  xargs -P 10 -L 1 bash -c 'tag=$0 k=$1 s=$2 T=$3 N=$4; shift 5; env "$@" TE=0 LEVEL=rays EDITOR_WT='$WT20' GRAPH=cls12 GLUE=radial GS=7 LS=$s WSEED=$s PERV=1 RULESOFF=/t node modes6.mjs ${tag}_$s 240 $k $T $N 2>/dev/null || echo FAIL $tag $s'
echo ALLDONE
