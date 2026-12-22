import { JavaScript, TypeScript } from './JavaScript.ts'
import { WebGPU } from './WebGPU.ts'
import { Python } from './Python.ts'
import { C, Cpp } from './C.ts'
import { Rust } from './Rust.ts'
import { Java } from './Java.ts'
import type { Language } from './Language.ts'
/** Every language a run can be read in, and taken along in. */
export const LANGUAGES: (() => Language)[] = [() => new TypeScript(), () => new WebGPU(), () => new Python(), () => new C(), () => new Cpp(), () => new Rust(), () => new Java(), () => new JavaScript()]
export const language = (id: string) => LANGUAGES.map(l => l()).find(l => l.id === id)
