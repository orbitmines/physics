import { Language, packed, tab, type Kind, type Run } from './Language.ts'
import { pairs } from './C.ts'

/** Java: every list a field of whole numbers (wrapping as a machine's do), every kernel a method; a run is `java Run.java`. */
export class Java extends Language {
  readonly id = 'java'; readonly name = 'Java'; readonly extension = 'java'; readonly how = 'java Run.java'
  protected call(name: string, xs: string[]) { return name === 'quotient' ? `(${xs[0]} / ${xs[1]})` : name === 'min' || name === 'max' || name === 'abs' ? `Math.${name}(${xs.join(', ')})` : name === 'sqrt' || name === 'exp' ? `(float) Math.${name}(${xs[0]})` : name === 'real' ? `((float) (${xs[0]}))` : super.call(name, xs) }
  protected not(x: string) { return `!(${x})` }
  protected filled(name: string, length: string, value: string) { return `${this.kinds.get(name) === 'real' ? 'float' : 'int'}[] ${name} = new ${this.kinds.get(name) === 'real' ? 'float' : 'int'}[${length}]; java.util.Arrays.fill(${name}, ${value});` }
  protected define(name: string, value: string, kind: Kind) { return `${kind === 'real' ? 'float' : kind === 'truth' ? 'boolean' : 'int'} ${name} = ${value};` }
  protected real(x: Parameters<Language['real']>[0]) { return x.construct === 'number' ? `${x.value}.0f` : `((float) ${this.expression(x)})` }
  expression(x: Parameters<Language['expression']>[0]): string { return x.construct === 'number' && !Number.isInteger(x.value) ? `${x.value}f` : super.expression(x) }
  protected function(name: string, body: string) { return `static void ${name}() {\n${tab(body)}\n}` }
  file(run: Run) {
    const kernels = [...run.begin, ...run.passes], ind = (x: string) => tab(x)
    return `// ${run.title}\n${run.source.split('\n').map(x => `// ${x}`.trimEnd()).join('\n')}
public class Run {
  static final int P = ${run.P}, W = ${run.W}, S = ${run.S}, WAYS = ${run.WAYS}, FINE = ${run.FINE ?? 1}, seed = ${run.seed}, ticks = ${run.ticks};
  static int tick = 0;
${run.lists.map(l => `  static int[] ${l.name} = new int[${Math.max(1, l.length)}];`).join('\n')}

  /** The same draw for the same tick, rule and place, on any machine: nothing is kept between draws. */
  static int mix(int h) { h ^= h >>> 16; h *= 0x85ebca6b; h ^= h >>> 13; h *= 0xc2b2ae35; return h ^ (h >>> 16); }
  static int rnd(int k, int i) { return mix(mix(mix(seed + tick * 0x9e3779b1) + k * 0x85ebca77) ^ (i * 0xc2b2ae3d)) >>> 1; }
  static int mixed(int h, int v) { return mix(h ^ (v * 0x9e3779b1)) >>> 1; }
  /** The whole part of a square root. */
  static int root(int x) { if (x < 2) return x; int a = x, b = x / 2 + 1; while (b < a) { a = b; b = (a + x / a) / 2; } return a; }
  /** Each number is what it differs from the one W before it, and how often that repeats. */
  static void unpacked(int[] out, String[] text) {
    int i = 0;
    for (String t : text) { String[] xs = t.trim().split(" "); for (int k = 0; k + 1 < xs.length; k += 2) { int d = Integer.parseInt(xs[k]), c = Integer.parseInt(xs[k + 1]); for (int j = 0; j < c; j++, i++) out[i] = d + (i >= W ? out[i - W] : 0); } }
  }

${ind(kernels.map(k => this.kernel(k)).join('\n\n'))}

  public static void main(String[] args) {
${run.lists.filter(l => l.values).map(l => `    unpacked(${l.name}, new String[] { ${pairs(packed(l.values!, run.W)).map(x => `"${x} "`).join(',\n      ')} });`).join('\n')}
    for (; tick < ticks; tick++) {
${kernels.map(k => `      ${k.name}();`).join('\n')}
    }
    int hash = 0;
${run.hashed.map(h => `    for (int v : ${h}) hash = mixed(hash, v);`).join('\n')}
    StringBuilder out = new StringBuilder("{\\"ticks\\":" + ticks + ",\\"hash\\":" + hash);
${run.counted.map(c => `    { long sum = 0; for (int v : ${c}) sum += v; out.append(",\\"${c}\\":").append(sum); }`).join('\n')}
    System.out.println(out.append("}"));
  }
}
`
  }
}
