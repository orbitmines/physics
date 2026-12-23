// The law a theory's rules give a body (Sky.ts lawOfRules: the continuous runs it rests on, a minute or so), worked out off the
// page. The theory comes as its Ray text: a theory object does not survive being copied to a worker.
import { lawOfRules } from './Sky.ts'
import { read } from '../ray/Program.ts'
onmessage = (e: MessageEvent<string>) => {
  try { postMessage({ law: lawOfRules(read.theory(e.data)) }) } catch (x) { postMessage({ error: String((x as Error)?.message ?? x) }) }
}
