cd /tmp/claude-1000/s/682900924797/scratchpad/hyd
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
until [ -f s24/run36c.done ]; do sleep 20; done
export APP=/tmp/claude-1000/s/682900924797/scratchpad/hyd-M2/physics.orbitmines.com/ L=32 T=140 WIN=10
(node js/e2f.mjs intact 10 0 > s24/E2G_intact_10.json 2> s24/E2G_intact_10.log) &
(node js/e2f.mjs intact 5 0 > s24/E2G_intact_5.json 2> s24/E2G_intact_5.log) &
wait; echo done > s24/run36d.done
