cd /tmp/claude-1000/s/682900924797/scratchpad/hyd/v1
xargs -P 3 -L 1 ./one.sh < jobs.txt
echo done > run.done
