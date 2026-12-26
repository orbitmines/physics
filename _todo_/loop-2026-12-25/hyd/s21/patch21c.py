import sys, re
# Port the exact steering at own rows (scratch hyd-wt, section 20) onto a main Field.ts already patched by patch16/21a/21b.
H = open('/tmp/claude-1000/s/682900924797/scratchpad/hyd/nf/Field.hydwt.final.ts').read().split('\n')
p = sys.argv[1]; s = open(p).read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (a[:90], s.count(a)); s = s.replace(a, b)
ENVX = " && !(globalThis as any).process?.env?.XSOLD"
# 1. the fine sweep of into[] (hyd-wt lines 139..148), before WT = into.reduce
i = next(k for k, l in enumerate(H) if 'an own row is steered over the noise exactly' in l)
j = next(k for k in range(i, len(H)) if 'into[row] = [...got].sort' in H[k])
sweep = '\n'.join(H[i:j + 1]).replace("if (!(globalThis as any).process?.env?.XSOLD) for (let row", "for (let row")
assert 'globalThis' not in sweep
rep("      WT = into.reduce((a, x) => Math.max(a, x.length), 1)\n      for (let row = 0; row < R; row++)", sweep + "\n      WT = into.reduce((a, x) => Math.max(a, x.length), 1)\n      for (let row = 0; row < R; row++)")
rep("    let WT = 1, FROM = 1, TIE = 1\n", "    let WT = 1, FROM = 1, TIE = 1, XW0 = -1\n")
rep("      const base = W0 + 1, R = base + own.length * W, rowOf", "      XW0 = W0\n      const base = W0 + 1, R = base + own.length * W, rowOf")
# 2. GH5 and exact(), before noise()
i = next(k for k, l in enumerate(H) if 'ON A POINT WITH WAYS OF ITS OWN the steering over the noise' in l)
j = next(k for k in range(i, len(H)) if H[k].startswith('    const noise = '))
ex = '\n'.join(H[i:j])
assert 'globalThis' not in ex, [l for l in ex.split('\n') if 'globalThis' in l]
rep("    const noise = (sign: (f: string, of: string) => string) =>", ex + "\n    const noise = (sign: (f: string, of: string) => string) =>")
# 3. the branch in noise()
BS = '\\'
rep("sg := sqrt(max(real(0.000001), spread / 3))" + BS + "nmu := sqrt(", "${XS && XW0 >= 0 ? `sp_ := real(0)" + BS + "nsm_ := real(0)" + BS + "nif dr > ${XW0} {" + BS + "n${exact()}" + BS + "n} else {" + BS + "n` : ''}sg := sqrt(max(real(0.000001), spread / 3))" + BS + "nmu := sqrt(")
rep("sp_ := real(0)" + BS + "nsm_ := real(0)" + BS + "n${[...Array(WT).keys()]", "${XS && XW0 >= 0 ? 'sp_ = real(0)" + BS + "nsm_ = real(0)' : 'sp_ := real(0)" + BS + "nsm_ := real(0)'}" + BS + "n${[...Array(WT).keys()]")
rep(BS + "nstp[r] = sp_" + BS + "nstm[r] = sm_" + BS + "n${K1.map(i => `${pk('r', i)} = f${i}[r]`)", BS + "nstp[r] = sp_" + BS + "nstm[r] = sm_${XS && XW0 >= 0 ? '" + BS + "n}' : ''}" + BS + "n${K1.map(i => `${pk('r', i)} = f${i}[r]`)")
open(p, 'w').write(s)
