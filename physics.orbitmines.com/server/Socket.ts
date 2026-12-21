// WebSocket (RFC 6455), the part of it browsers use.
import { createHash } from 'node:crypto'
import type { IncomingMessage } from 'node:http'
import type { Duplex } from 'node:stream'

export class Socket {
  onmessage: (text: string) => void = () => {}
  /** Numbers, sent as they are. */
  onbytes: (bytes: Buffer) => void = () => {}
  onclose: () => void = () => {}
  private buffer: Buffer = Buffer.alloc(0)
  private parts: Buffer[] = []
  private size = 0
  private binary = false
  private alive = true
  private closed = false
  private timer: NodeJS.Timeout
  private stream: Duplex
  private max: number

  constructor(request: IncomingMessage, stream: Duplex, head: Buffer, max = 24e6) {
    this.stream = stream; this.max = max
    const accept = createHash('sha1').update(request.headers['sec-websocket-key'] + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')
    stream.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${accept}\r\n\r\n`)
    stream.on('data', (x: Buffer) => this.read(x)).on('close', () => this.end()).on('error', () => this.end())
    this.timer = setInterval(() => { if (!this.alive) return this.end(); this.alive = false; this.frame(9, Buffer.alloc(0)) }, 30_000)
    if (head.length) this.read(head)
  }
  send(text: string) { if (!this.closed) this.frame(1, Buffer.from(text)) }
  /** Dropped where the last ones are still on their way: a newer picture follows. */
  bytes(x: Uint8Array) { if (!this.closed && this.stream.writableLength < 4e6) this.frame(2, Buffer.from(x.buffer, x.byteOffset, x.byteLength)) }
  close(code = 1000) { if (this.closed) return; const body = Buffer.alloc(2); body.writeUInt16BE(code); this.frame(8, body); this.end() }

  private end() { if (this.closed) return; this.closed = true; clearInterval(this.timer); this.stream.destroy(); this.onclose() }
  private frame(op: number, body: Buffer) {
    if (this.closed || this.stream.destroyed) return
    const n = body.length, head = Buffer.alloc(n < 126 ? 2 : n < 65536 ? 4 : 10)
    head[0] = 0x80 | op
    if (n < 126) head[1] = n; else if (n < 65536) { head[1] = 126; head.writeUInt16BE(n, 2) } else { head[1] = 127; head.writeBigUInt64BE(BigInt(n), 2) }
    this.stream.write(Buffer.concat([head, body]))
    // Someone who doesn't read what they asked for is let go, and comes back when they do.
    if (this.stream.writableLength > 64e6) this.end()
  }
  private read(chunk: Buffer) {
    this.buffer = this.buffer.length ? Buffer.concat([this.buffer, chunk]) : chunk
    while (!this.closed && this.buffer.length >= 2) {
      const b = this.buffer, last = b[0] & 0x80, op = b[0] & 15
      if (b[0] & 0x70 || !(b[1] & 0x80)) return this.close(1002)
      let n = b[1] & 127, i = 2
      if (n === 126) { if (b.length < 4) return; n = b.readUInt16BE(2); i = 4 }
      else if (n === 127) { if (b.length < 10) return; n = Number(b.readBigUInt64BE(2)); i = 10 }
      if (n + this.size > this.max || (op > 7 && n > 125)) return this.close(1009)
      if (b.length < i + 4 + n) return
      const mask = b.subarray(i, i + 4), body = Buffer.from(b.subarray(i + 4, i + 4 + n))
      for (let k = 0; k < n; k++) body[k] ^= mask[k & 3]
      this.buffer = b.subarray(i + 4 + n)
      this.alive = true
      if (op === 8) return this.close()
      if (op === 9) { this.frame(10, body); continue }
      if (op === 10) continue
      if (op) this.binary = op === 2
      this.parts.push(body); this.size += n
      if (last) { const all = Buffer.concat(this.parts); this.parts = []; this.size = 0; if (this.binary) this.onbytes(all); else this.onmessage(all.toString('utf8')) }
    }
  }
}
