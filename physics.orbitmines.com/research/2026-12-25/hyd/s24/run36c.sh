cd /tmp/claude-1000/s/682900924797/scratchpad/hyd
until [ -f s24/run36b.done ]; do sleep 20; done
xargs -P 3 -L 1 s24/one36.sh < s24/jobs36c.txt
echo done > s24/run36c.done
