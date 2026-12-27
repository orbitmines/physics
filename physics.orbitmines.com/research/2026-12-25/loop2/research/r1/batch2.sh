#!/bin/bash
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
cd /tmp/claude-1000/s/682900924797/scratchpad/r1; mkdir -p out2
jobs=()
for s in 1 2 3 4 5 6; do jobs+=("-:G:rays head 128 1 0.2 $s 40 250"); done
jobs+=("-:G:field head 128 1 0.2 1 40 250")
for m in 6 8 12 16; do jobs+=("-:G:field head 32 $m 0.2 1 40 40"); for s in 1 2 3 4 5 6; do jobs+=("-:G:rays head 32 $m 0.2 $s 40 40"); done; done
for D in /t /1; do for m in 1 2 4 8; do jobs+=("$D:G:field head 64 $m 0.2 1 40 150"); for s in 1 2 3 4; do jobs+=("$D:G:rays head 64 $m 0.2 $s 40 150"); done; done; done
for ch in pol polj; do for m in 1 2 4 8; do jobs+=("-:XOR:field $ch 64 $m 0.5 1 40 120"); for s in 1 2 3 4; do jobs+=("-:XOR:rays $ch 64 $m 0.5 $s 40 120"); done; done; done
i=0
for j in "${jobs[@]}"; do
  D=${j%%:*}; r=${j#*:}; TH=${r%%:*}; args=${r#*:}; [ "$D" = "-" ] && D=""
  f=out2/$(echo "$D $TH $args" | tr ' /' '_x').json
  [ -s $f ] && continue
  DROP=$D TH=$TH node --max-old-space-size=1500 disp.ts $args > $f &
  i=$((i+1)); if [ $((i%3)) -eq 0 ]; then wait; fi
done; wait; echo done
