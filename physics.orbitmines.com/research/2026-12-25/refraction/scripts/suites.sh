#!/bin/bash
# the editor's suite on the copy, one reading at a time, one test file at a time (the preset files take ~3 GB each)
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
R=/tmp/claude-1000/s/682900924797/scratchpad/refraction; cd $R/ed
for t in "$@"; do
  grep -q "^EXIT" $R/logs/suite_$t.log 2>/dev/null && continue
  TREAD=$t node --test --test-concurrency=1 'test/*.test.ts' > $R/logs/suite_$t.log 2>&1; echo "EXIT $?" >> $R/logs/suite_$t.log
done
