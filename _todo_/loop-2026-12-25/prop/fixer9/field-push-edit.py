# fixer 9's push accumulator (round 8 hole 3), as string edits: applies to editor main 3cf5d03c's Field.ts and to fixer 8's
import sys
p=sys.argv[1]; s=open(p).read()
def rep(old,new):
    global s
    assert s.count(old)==1, old[:80]; s=s.replace(old,new)
rep("""    // Each list starts where a binding of the card may (256 bytes), so a card can hold them in more than one (Device.ts).
    let at = 0;""","""    // Each list starts where a binding of the card may (256 bytes), so a card can hold them in more than one (Device.ts).
    // `pushl` is what a body's push owes past what its 32-bit `push` holds (owe, below): the two are the push.
    lists.push(['pushl', 3 * Math.max(1, world.S)])
    let at = 0;""")
old="""    const unit = (r: string, d: string, i: number) => `real(unit[${s.extra ? r : `(${d})`} * 3 + ${i}]) / 256.0001`
"""
rep(old, old+"""    /**
     * Adds `by` to a body's push `push[j]` and keeps what the sum rounds off in `pushl[j]`, handed on with the next one (an
     * error-free sum: t + e = a + y exactly, on 32-bit reals as on the processor's wider ones). A 32-bit push near a whole step
     * holds no less than 6e-8, so a far body's pull of 1e-8 a tick added to it alone would round to nothing, or to a whole unit.
     */
    const owe = (j: string, by: string, c: string) => `a${c}_ := push[${j}]\\ny${c}_ := ${by} + pushl[${j}]\\npush[${j}] = a${c}_ + y${c}_\\nt${c}_ := push[${j}]\\nv${c}_ := t${c}_ - a${c}_\\npushl[${j}] = (a${c}_ - (t${c}_ - v${c}_)) + (y${c}_ - v${c}_)`
""")
rep("""push[s * 3] = push[s * 3] + mx + nu * hx\\npush[s * 3 + 1] = push[s * 3 + 1] + my + nu * hy\\npush[s * 3 + 2] = push[s * 3 + 2] + mz + nu * hz\\nArray.range(3)""",
"""${([['x', 0], ['y', 1], ['z', 2]] as const).map(([c, i]) => owe(`s * 3 + ${i}`, `m${c} + nu * h${c}`, c)).join('\\n')}\\nArray.range(3)""")
rep("""push[s * 3] = push[s * 3] + rx\\npush[s * 3 + 1] = push[s * 3 + 1] + ry\\npush[s * 3 + 2] = push[s * 3 + 2] + rz\\nArray.range(3)""",
"""${([['x', 0], ['y', 1], ['z', 2]] as const).map(([c, i]) => owe(`s * 3 + ${i}`, `r${c}`, c)).join('\\n')}\\nArray.range(3)""")
rep("""n !== 'push' && n !== 'store' &&""","""n !== 'push' && n !== 'pushl' && n !== 'store' &&""")
open(p,'w').write(s)
