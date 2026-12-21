// The Model Context Protocol over HTTP, as much of it as tools need: any model that speaks it can be given a session.
import { TOOLS, type Tool } from './Tools.ts'
import { WORKS } from './Works.ts'
import { lent } from './Repository.ts'
import type { Room } from './Hub.ts'
import type { Stored } from './Store.ts'
type Message = { jsonrpc: '2.0', id?: string | number | null, method?: string, params?: any }
const PICTURE: Tool = { name: 'picture', description: 'What those who have the session open see now, as an image.', schema: { type: 'object', properties: {}, additionalProperties: false }, run: ({ room }) => room.ask('picture') }
/** `here`: one that works for who sits at this computer. The repository is lent to those, where its owner said so. */
export const tools = (edit: boolean, here = false) => [...TOOLS, ...(here && lent() ? WORKS : []), PICTURE].filter(t => edit || !t.changes)
export const ABOUT = 'A physics session: rays on a graph, and rules for them that all act at once. People may be watching it in 3D as you work, and everything you change can be undone. Begin with `look`, and `words` before you write a rule. Prefer `measure` to guessing, with `seeds` so that chance shows; say what was measured and what is only thought.'
export async function answer(m: Message, o: { stored: Stored, room: Room, name: string, edit: boolean, here?: boolean }, used?: (tool: string, args: unknown) => void): Promise<object | undefined> {
  const reply = (result: unknown) => ({ jsonrpc: '2.0', id: m.id, result })
  if (m.id === undefined || m.id === null) return
  if (m.method === 'initialize') return reply({ protocolVersion: String(m.params?.protocolVersion ?? '2025-06-18'), capabilities: { tools: {} }, serverInfo: { name: 'physics', version: '1' }, instructions: ABOUT })
  if (m.method === 'ping') return reply({})
  if (m.method === 'tools/list') return reply({ tools: tools(o.edit, o.here).map(t => ({ name: t.name, description: t.description, inputSchema: t.schema, annotations: { readOnlyHint: !t.changes } })) })
  if (m.method === 'tools/call') {
    const t = tools(o.edit, o.here).find(x => x.name === m.params?.name); if (!t) return { jsonrpc: '2.0', id: m.id, error: { code: -32602, message: 'There is no such tool' } }
    used?.(t.name, m.params?.arguments)
    try {
      const out = await t.run(o, m.params?.arguments ?? {})
      if (t.name === 'picture') { const [, type, data] = /^data:(image\/\w+);base64,([A-Za-z0-9+/=]+)$/.exec(String(out)) ?? []; if (!data) throw new Error('No picture came'); return reply({ content: [{ type: 'image', data, mimeType: type }] }) }
      return reply({ content: [{ type: 'text', text: typeof out === 'string' ? out : JSON.stringify(out, null, 1) }] })
    } catch (e) { return reply({ content: [{ type: 'text', text: (e as Error).message }], isError: true }) }
  }
  return { jsonrpc: '2.0', id: m.id, error: { code: -32601, message: 'That is not done here' } }
}
