cd /tmp/claude-1000/s/682900924797/scratchpad/hyd
until [ -f s24/run35.done ]; do sleep 10; done
SEEDS=6 SEED0=74 xargs -P 6 -L 1 s24/one35.sh < s24/jobs35b.txt
echo done > s24/run35b.done
