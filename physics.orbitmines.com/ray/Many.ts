// "What if instead of one, you had many of them?" Every variable holds any number of values. `one` is the latest; that
// there are several is never an error: two people assigning at once leaves both, superposed.
export class Many<T> implements Iterable<T> {
  readonly values: readonly T[]
  constructor(values: Iterable<T> = []) { this.values = [...values] }
  static of<T>(...values: T[]) { return new Many(values) }

  [Symbol.iterator]() { return this.values[Symbol.iterator]() }
  get one(): T | undefined { return this.values[0] }
  get count() { return this.values.length }
  get none() { return this.count === 0 }

  map<R>(f: (value: T, index: number) => R) { return new Many(this.values.map(f)) }
  flat<R>(f: (value: T) => Iterable<R>) { return new Many(this.values.flatMap(x => [...f(x)])) }
  /** A narrowing. */
  where(f: (value: T) => unknown) { return new Many(this.values.filter(f)) }
  some(f: (value: T) => unknown) { return this.values.some(x => f(x)) }
  every(f: (value: T) => unknown) { return this.values.every(x => f(x)) }
  has(value: T) { return this.values.includes(value) }
  and(other: Iterable<T>) { return new Many([...this.values, ...other]) }
  get distinct() { return new Many(new Set(this.values)) }
  by(key: (value: T) => number | string) {
    return new Many([...this.values].sort((a, b) => { const x = key(a), y = key(b); return x < y ? -1 : x > y ? 1 : 0 }))
  }
  first(n: number) { return new Many(this.values.slice(0, n)) }
}
