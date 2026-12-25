import { Language, packed, tab, type Run } from './Language.ts'

export const cut = (text: string, at = 4000) => text.match(new RegExp(`.{1,${at}}`, 'g')) ?? ['']
export class C extends Language {
  readonly id: string = 'c'; readonly name: string = 'C'; readonly extension: string = 'c'; readonly how: string = 'cc -O2 run.c -o run && ./run'
  protected call(name: string, xs: string[]) { return name === 'quotient' ? `(${xs[0]} / ${xs[1]})` : name === 'min' || name === 'max' ? `${name}_(${xs.join(', ')})` : super.call(name, xs) }
  protected function(name: string, body: string) { return `static void ${name}(void) {\n${tab(body)}\n}` }
  file(run: Run) {
    const kernels = [...run.begin, ...run.passes]
    return `// ${run.title}\n${run.source.split('\n').map(x => `// ${x}`.trimEnd().replace(/\\$/, '')).join('\n')}
#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>
enum { P = ${run.P}, W = ${run.W}, S = ${run.S}, WAYS = ${run.WAYS}, FINE = ${run.FINE ?? 1}, seed = ${run.seed}, ticks = ${run.ticks} };
static int tick = 0;
${run.lists.map(l => `static int32_t ${l.name}[${Math.max(1, l.length)}];`).join('\n')}

/* The same draw for the same tick, rule and place, on any machine: nothing is kept between draws. */
static inline uint32_t mix(uint32_t h) { h ^= h >> 16; h *= 0x85ebca6bu; h ^= h >> 13; h *= 0xc2b2ae35u; return h ^ (h >> 16); }
static inline int rnd(int k, int i) { return (int)(mix(mix(mix((uint32_t)seed + (uint32_t)tick * 0x9e3779b1u) + (uint32_t)k * 0x85ebca77u) ^ ((uint32_t)i * 0xc2b2ae3du)) >> 1); }
static inline int mixed(int h, int v) { return (int)(mix((uint32_t)h ^ ((uint32_t)v * 0x9e3779b1u)) >> 1); }
static inline int min_(int a, int b) { return a < b ? a : b; }
static inline int max_(int a, int b) { return a > b ? a : b; }
/* The whole part of a square root. */
static inline int root(int x) { if (x < 2) return x; int a = x, b = x / 2 + 1; while (b < a) { a = b; b = (a + x / a) / 2; } return a; }
/* Each number is what it differs from the one W before it, and how often that repeats. */
static void unpacked(int32_t *out, const char *const *text) {
  int i = 0;
  for (; *text; text++) { char *at = (char *)*text; for (;;) { char *end; long d = strtol(at, &end, 10); if (end == at) break; long c = strtol(end, &at, 10); while (c-- > 0) { out[i] = (int32_t)d + (i >= W ? out[i - W] : 0); i++; } } }
}

${kernels.map(k => this.kernel(k)).join('\n\n')}

int main(void) {
${run.lists.filter(l => l.values).map(l => `  { const char *const text[] = { ${pairs(packed(l.values!, run.W)).map(x => `"${x}"`).join(',\n    ')}, 0 }; unpacked(${l.name}, text); }`).join('\n')}
  for (; tick < ticks; tick++) {
${kernels.map(k => `    ${k.name}();`).join('\n')}
  }
  int hash = 0;
${run.hashed.map(h => `  for (int i = 0; i < ${run.lists.find(l => l.name === h)!.length}; i++) hash = mixed(hash, ${h}[i]);`).join('\n')}
  printf("{\\"ticks\\":%d,\\"hash\\":%d", ticks, hash);
${run.counted.map(c => `  { long sum = 0; for (int i = 0; i < ${run.lists.find(l => l.name === c)!.length}; i++) sum += ${c}[i]; printf(",\\"${c}\\":%ld", sum); }`).join('\n')}
  printf("}\\n");
  return 0;
}
`
  }
}
/** Cut between pairs, so that no number is in two pieces. */
export function pairs(text: string, most = 3000): string[] {
  const xs = text.split(' '), out: string[] = []; let at = ''
  for (let i = 0; i < xs.length; i += 2) { if (at.length > most) { out.push(at); at = '' } at += `${at && ' '}${xs[i]} ${xs[i + 1]}` }
  return [...out, at]
}
export class Cpp extends C {
  readonly id = 'cpp'; readonly name = 'C++'; readonly extension = 'cpp'; readonly how = 'c++ -O2 run.cpp -o run && ./run'
}
