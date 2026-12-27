#!/bin/bash
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH; cd /tmp/claude-1000/s/682900924797/scratchpad/r7/en
jobs=("PER=5" "PER=6" "PER=8" "PER=1 FILL=.5" "PER=1 FILL=.25" "PER=2 FILL=.5" "PER=1 BODY=10" "PER=2 BODY=10" "PER=1 FILL=.5 BODY=10" "PER=4 BODY=10"
 "PER=1 GEO={\"geometry\":\"ways\",\"ways\":48,\"fine\":2,\"dimension\":3}" "PER=2 GEO={\"geometry\":\"ways\",\"ways\":48,\"fine\":2,\"dimension\":3}"
 "PER=1 GEO={\"geometry\":\"ways\",\"ways\":96,\"fine\":2,\"dimension\":3}" "PER=2 GEO={\"geometry\":\"ways\",\"ways\":96,\"fine\":2,\"dimension\":3}")
i=0; for j in "${jobs[@]}"; do env $j node --max-old-space-size=1500 beam2.ts >> runs.jsonl 2>> runs.err & i=$((i+1)); if [ $((i%6)) -eq 0 ]; then wait; fi; done; wait; echo done >> runs.err
