const here = '/tmp/claude-1000/s/682900924797/scratchpad/hyd/eng21/'
const { space } = await import(here + 'physics/Space.ts')
for (const N of [8, 12, 16, 24]) { const s = space({ geometry: 'EVEN24', size: [N, N, N], ends: ['closed', 'closed', 'closed'] }, []); let d = 0; for (let r = 0; r < s.P * s.W; r++) if (s.across[r] < 0) d++; console.log(N, 'dead ways', d, 'of', s.P * s.W) }
