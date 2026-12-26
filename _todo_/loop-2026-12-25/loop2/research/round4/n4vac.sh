#!/bin/bash
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH; cd /tmp/claude-1000/s/682900924797/scratchpad/r4
WAS=1 F64=1 LIT=.197869 node --max-old-space-size=1200 vac4.ts field >> n4vac.log 2>&1 &
WAS=1 LIT=.197869 SEED=1 node --max-old-space-size=1200 vac4.ts rays >> n4vac.log 2>&1 &
WAS=1 LIT=.197869 SEED=2 node --max-old-space-size=1200 vac4.ts rays >> n4vac.log 2>&1 &
wait
WAS=1 LIT=.02 SEED=1 node --max-old-space-size=1200 vac4.ts rays >> n4vac.log 2>&1 &
WAS=1 F64=1 LIT=.02 node --max-old-space-size=1200 vac4.ts field >> n4vac.log 2>&1 &
LIT=.197869 SEED=1 node --max-old-space-size=1200 vac4.ts rays >> n4vac.log 2>&1 &
wait
WAS=1 LIT=1 SEED=1 node --max-old-space-size=1200 vac4.ts rays >> n4vac.log 2>&1 &
WAS=1 F64=1 LIT=1 node --max-old-space-size=1200 vac4.ts field >> n4vac.log 2>&1 &
wait; echo done >> n4vac.log
