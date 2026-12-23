// The law a theory's rules give a body (Sky.ts lawOfRules: the runs it rests on, a minute or so), worked out off the page.
import { lawOfRules } from './Sky.ts'
import type { Theory } from '../ray/Program.ts'
onmessage = (e: MessageEvent<Theory>) => { postMessage(lawOfRules(e.data)) }
