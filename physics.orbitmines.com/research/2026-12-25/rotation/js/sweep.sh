#!/bin/bash
# field sweep: bA x R, N 36, vacuum ends; one job per line, 6 at a time
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
cd /home/fadi/Desktop/orbitmines/physics/_todo_/loop-2026-12-25/rotation
LEVEL=${LEVEL:-field}; N=${N:-36}
jobs=()
for R in ${RS:-5 6 8 10 12}; do for BA in ${BAS:-0 .01 .03 .1 .3 1}; do jobs+=("$R $BA"); done; done
printf '%s\n' "${jobs[@]}" | xargs -P ${PAR:-6} -L 1 bash -c 'R=$0 BA=$1; f=data/'$LEVEL'_N'$N'_R${R}_b${BA}.json; [ -s $f ] && exit 0; LEVEL='$LEVEL' N='$N' R=$R BA=$BA T0=${T0:-100} T=${T:-100} BLK=20 OUT=$f timeout 7200 node js/dark.ts >> data/'$LEVEL'.log 2>&1'
