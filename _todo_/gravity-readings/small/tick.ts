// the rules' own a_0 and H_Lambda, c-bar a tick and a tick, read off the chain at several numbers of ways, and the tick each would need to be what is measured
import * as P from "../../../languages/physics.ts/index.ts";
const { Model, G } = P as any;
const m: any = new Model({ theory: (G as any) });
const num = (x: any) => typeof x === "number" ? x : Number(x?.value ?? x);
for (const d of [4, 6, 8, 18, 26, 100, 1000]) {
  const s = m.settled(d), v = (n: string) => { try { return num(m.value_of(n, s)); } catch { return NaN; } };
  const a0 = v("a_{{0}}".replaceAll("{{", "{").replaceAll("}}", "}")), H = v("H_{\\Lambda}"), r = v("\\frac{a_{0}}{cH}");
  const tA = a0 * 2.998e8 / 1.2e-10 / 3.156e7 / 1e9, tH = H / (67.4e3 / 3.0857e22 * Math.sqrt(.685)) / 3.156e7 / 1e9;
  console.log(`ways ${d}: a_0 ${a0} H_Lambda ${H} a_0/cH_Lambda ${r} | a tick: ${tA.toFixed(3)} Gyr from a_0, ${tH.toFixed(3)} Gyr from H_Lambda`);
}
console.log("a0_lattice", (() => { const x = m.a0_lattice; return num(typeof x === "function" ? x.call(m) : x); })());
