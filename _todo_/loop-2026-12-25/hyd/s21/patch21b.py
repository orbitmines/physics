import sys
p = sys.argv[1]; s = open(p).read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (a[:90], s.count(a)); s = s.replace(a, b)
rep("const k = row - base, n = own[Math.floor(k / W)], d = k % W; return s.across[n * W + d] >= 0 ? [0, 1, 2].map(i => s.unit[(s.extra ? n * W + d : d) * 3 + i] / 256.0001) : undefined }",
    "const k = row - base, n = own[Math.floor(k / W)], d = k % W, v = [0, 1, 2].map(i => s.unit[(s.extra ? n * W + d : d) * 3 + i] / 256.0001); return Math.hypot(...v) > 1e-6 ? v : undefined }")
rep("for (let e = 0; e < W; e++) { const v = dir(b + e); if (v) out.push([e, v]) } return out }",
    "for (let e = 0; e < W; e++) { const v = dir(b + e); if (v && s.across[n * W + e] >= 0) out.push([e, v]) } return out }")
rep("      // a row: the way's direction, and the ways it may turn onto (index at its point, direction)",
    "      // a row: the way's direction - also where the way leads nowhere, as the rule steers a ray by its own way's direction - and\n      // the ways it may turn onto (index at its point, direction): only those that lead somewhere (Kernel.ts `steered`)")
open(p, 'w').write(s)
