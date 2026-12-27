cd /tmp/claude-1000/s/682900924797/scratchpad/hyd
export PATH=$HOME/.nvm/versions/node/v26.13.1/bin:$PATH
until [ -f s24/run36d.done ]; do sleep 15; done
export APP=/tmp/claude-1000/s/682900924797/scratchpad/hyd-M2/physics.orbitmines.com/ L=24 T=120 WIN=10
(BPOL=-1 node js/e2f.mjs intact 7 0 > s24/E2P_intact_7_m.json 2> s24/E2P_intact_7_m.log) &
(BPOL=-1 node js/e2f.mjs src 7 .05 > s24/E2P_src_7_m.json 2> s24/E2P_src_7_m.log) &
(BPOL=-1 node js/e2f.mjs broken 7 0 > s24/E2P_broken_7_m.json 2> s24/E2P_broken_7_m.log) &
wait; echo done > s24/run42.done
