import { Language, packed, tab, type Kind, type Run } from './Language.ts'

const body = (text: string) => tab(tab(text || 'pass'))
export class Python extends Language {
  readonly id = 'py'; readonly name = 'Python'; readonly extension = 'py'; readonly how = 'python3 run.py'
  comment = '#'
  protected readonly ends = ''
  protected not(x: string) { return `(not ${x})` }
  protected operator(o: string) { return o === '&' ? 'and' : o === '|' ? 'or' : o }
  protected either(test: string, yes: string, no: string) { return `(${yes} if ${test} else ${no})` }
  protected if(test: string, yes: string, no: string) { return `if ${test}:\n${body(yes)}${no ? `\nelse:\n${body(no)}` : ''}` }
  protected while(test: string, x: string) { return `while ${test}:\n${body(x)}` }
  protected loop(as: string, to: string, x: string) { return `for ${as} in range(${to}):\n${body(x)}` }
  protected filled(name: string, length: string, value: string) { return `${name} = [${value}] * ${length}` }
  protected define(name: string, value: string, _: Kind) { return `${name} = ${value}` }
  protected function(name: string, x: string) { return `def ${name}():\n${body(x)}` }
  file(run: Run) {
    const kernels = [...run.begin, ...run.passes]
    return `# ${run.title}\n${run.source.split('\n').map(x => `# ${x}`.trimEnd()).join('\n')}
import json
P, W, S, WAYS, FINE, seed, ticks = ${run.P}, ${run.W}, ${run.S}, ${run.WAYS}, ${run.FINE ?? 1}, ${run.seed}, ${run.ticks}
tick = 0


def unpacked(text):
    """Each number is what it differs from the one W before it, and how often that repeats."""
    out, xs = [], [int(x) for x in text.split()]
    for d, c in zip(xs[::2], xs[1::2]):
        for _ in range(c):
            out.append(d + (out[-W] if len(out) >= W else 0))
    return out


${run.lists.map(l => `${l.name} = ${l.values ? `unpacked("${packed(l.values, run.W)}")` : `[0] * ${l.length}`}`).join('\n')}
M = 0xffffffff


# The same draw for the same tick, rule and place, on any machine: nothing is kept between draws.
def mix(h):
    h &= M; h ^= h >> 16; h = h * 0x85ebca6b & M; h ^= h >> 13; h = h * 0xc2b2ae35 & M
    return h ^ (h >> 16)


def rnd(k, i):
    return mix((mix(mix(seed + tick * 0x9e3779b1) + k * 0x85ebca77)) ^ (i * 0xc2b2ae3d & M)) >> 1


def mixed(h, v):
    return mix(h ^ (v * 0x9e3779b1 & M)) >> 1


def quotient(a, b):
    """Towards nought, as every other language has it."""
    q = abs(a) // abs(b)
    return q if (a < 0) == (b < 0) else -q


def root(x):
    """The whole part of a square root."""
    if x < 2:
        return x
    a, b = x, x // 2 + 1
    while b < a:
        a, b = b, (b + x // b) // 2
    return a


${kernels.map(k => this.kernel(k)).join('\n\n\n')}


for tick in range(ticks):
${kernels.map(k => `    ${k.name}()`).join('\n')}
hash = 0
for values in (${run.hashed.join(', ')},):
    for v in values:
        hash = mixed(hash, v)
print(json.dumps({"ticks": ticks, "hash": hash, ${run.counted.map(c => `"${c}": sum(${c})`).join(', ')}}))
`
  }
}
