// EVERY DATASET, seen and changed the same way: what the repository measured, the catalogues it borrows from the people who
// measured them, what was made here, and what someone wrote. Its numbers are drawn against each other and in a table where every
// number can be changed, rows added, pasted in or taken out. A change is this server's own copy, read by every picture in place
// of the repository's (which is made again at once), and can be taken back. A model does all of this with the same tools.
import { useEffect, useMemo, useRef, useState } from 'react'
import { Button, save } from './parts.tsx'
import { Describe } from './Describe.tsx'
import type { Link } from './Link.ts'
import { make, named, plan, type Job } from './Making.ts'

type Header = { what?: string, columns: string[], rows: number, names?: string[], source?: string, paper?: string, units?: string[], by?: string, changed?: string }
type Dataset = { id: string, where: string, header: Header, kind: string, changed: boolean, bytes: number, readBy: string[] }
type Read = { header: Header, columns: Record<string, number[]>, from: number, rows: number }
const PAGE = 100

export function Data({ link, open: wanted, opened }: { link: Link, open?: string, opened?: (id: string | null) => void }) {
  const [all, setAll] = useState<Dataset[] | null>(null), [find, setFind] = useState(''), [at, setAt] = useState<string | null>(wanted ?? null), [bad, setBad] = useState('')
  const version = JSON.stringify(link.data)
  useEffect(() => { link.ask<Dataset[]>('datasets').then(setAll, e => setBad((e as Error).message)) }, [version])
  useEffect(() => { if (wanted) setAt(wanted) }, [wanted])
  const pick = (id: string | null) => { setAt(id); opened?.(id) }
  const shown = (all ?? []).filter(d => !find || `${d.id} ${d.header.what ?? ''} ${d.kind}`.toLowerCase().includes(find.toLowerCase()))
  if (at) return <One link={link} id={at} about={all?.find(d => d.id === at)} back={() => pick(null)} />
  return <div className="data">
    <h2>Data</h2>
    <p className="hint">Everything the pictures read, and what you add. Change a number and every picture reading it is made again.</p>
    <div className="row"><input placeholder="Find a dataset" value={find} onChange={e => setFind(e.target.value)} /><New link={link} made={pick} /></div>
    {bad && <p className="bad">{bad}</p>}
    {!all ? <p className="hint">Reading<i className="dots" /></p> : <ul className="sets">{shown.map(d => <li key={d.id}><button className="link" onClick={() => pick(d.id)}>
      <b>{d.id}</b><span className={`kind ${d.kind.replace(/ /g, '-')}`}>{d.kind}{d.changed ? ', changed' : ''}</span>
      <small>{d.header.what?.slice(0, 140) || d.header.columns.join(', ')}</small>
      <small className="dim">{d.header.rows.toLocaleString()} rows · {d.header.columns.length} columns{d.bytes ? '' : ' · not made yet'}{d.readBy.length ? ` · read by ${d.readBy.join(', ')}` : ''}</small>
    </button></li>)}</ul>}
  </div>
}

/** A dataset of one's own: named, its columns named, its first rows typed or pasted. */
function New({ link, made }: { link: Link, made: (id: string) => void }) {
  const [open, setOpen] = useState(false), [id, setId] = useState(''), [text, setText] = useState('x,y\n'), [bad, setBad] = useState('')
  if (!open) return <Button small icon="add" title="A dataset of your own" act={() => setOpen(true)}>New</Button>
  const make = async () => { try { const got = await link.ask<{ columns?: string[], rows: number[][] }>('dataset_rows', { text }); if (!got.columns) throw new Error('Name the columns on the first line'); await link.ask('change_dataset', { id, change: { do: 'new', columns: got.columns, rows: got.rows, what: '' } }); setOpen(false); made(id) } catch (e) { setBad((e as Error).message) } }
  return <div className="new panel"><input placeholder="its name: letters, digits, dots, dashes" value={id} onChange={e => setId(e.target.value.replace(/[^\w.-]/g, '-'))} />
    <textarea rows={6} value={text} onChange={e => setText(e.target.value)} placeholder="names of the columns on the first line, then rows of numbers" />
    {bad && <p className="bad">{bad}</p>}<div className="row"><Button small title="Make it" act={() => void make()} disabled={!id}>Make it</Button><Button small title="Not now" act={() => setOpen(false)}>Not now</Button></div></div>
}

function One({ link, id, about, back }: { link: Link, id: string, about?: Dataset, back: () => void }) {
  const [read, setRead] = useState<Read | null>(null), [from, setFrom] = useState(0), [bad, setBad] = useState(''), [x, setX] = useState(''), [y, setY] = useState(''), [paste, setPaste] = useState<string | null>(null)
  const version = link.data[id] ?? 0, may = link.may.edit
  useEffect(() => { setBad(''); link.ask<Read>('dataset', { id, from, count: PAGE }).then(r => { setRead(r); if (!x) { setX(r.header.columns[0] ?? ''); setY(r.header.columns[1] ?? r.header.columns[0] ?? '') } }, e => { setRead(null); setBad((e as Error).message) }) }, [id, from, version])
  const change = (c: object) => link.ask('change_dataset', { id, change: c }).catch(e => setBad((e as Error).message))
  const h = read?.header ?? about?.header
  return <div className="data">
    <div className="row"><Button small icon="back" title="Every dataset" act={back}>Data</Button><h2>{id}</h2></div>
    {about && <p className="hint"><span className={`kind ${about.kind.replace(/ /g, '-')}`}>{about.kind}</span>{about.changed ? ' · changed here' : ''}{h?.by ? ` · last by ${h.by.replace('@model:', '')}` : ''}</p>}
    {h?.what && <p>{h.what}</p>}
    {h?.paper && <p className="hint">{h.paper}{h.source ? <> · {h.source}</> : null}</p>}
    {h?.units?.length ? <p className="hint">{h.units.join('; ')}</p> : null}
    {about?.readBy.length ? <p className="hint">Read by {about.readBy.join(', ')}: changed, they are made again.</p> : null}
    <Describe link={link} kind="data" of={id} small="Ask about it" />
    {bad && (about && !about.bytes ? <Make link={link} id={id} /> : <p className="bad">{bad}</p>)}
    {read && h && <>
      {h.rows > 1 && h.columns.length > 1 && <Plot link={link} id={id} header={h} x={x} y={y} setX={setX} setY={setY} />}
      <Table read={read} may={may} change={change} />
      <div className="row pager">{from > 0 && <Button small title="Earlier rows" act={() => setFrom(Math.max(0, from - PAGE))}>Earlier</Button>}<span className="hint">rows {from + 1}–{Math.min(h.rows, from + PAGE)} of {h.rows.toLocaleString()}</span>{from + PAGE < h.rows && <Button small title="Later rows" act={() => setFrom(from + PAGE)}>Later</Button>}</div>
      {may && <div className="row wrap">
        <Button small icon="add" title="A row more, at the end" act={() => void change({ do: 'add', rows: [h.columns.map(() => 0)] })}>A row</Button>
        <Button small icon="add" title="A column more" act={() => { const n = prompt('Its name'); if (n) void change({ do: 'column', name: n }) }}>A column</Button>
        <Button small title="Paste rows in: from a spreadsheet or text" act={() => setPaste(paste === null ? '' : null)}>Paste rows</Button>
        {about?.changed && <Button small icon="undo" title="Take back the last change" act={() => void link.ask('take_back_dataset', { id }).catch(e => setBad((e as Error).message))}>Take back</Button>}
      </div>}
      {paste !== null && <div className="new panel"><textarea rows={6} value={paste} onChange={e => setPaste(e.target.value)} placeholder={`${h.columns.join(', ')}\nOne row a line. A first line of names replaces all of it; without, the rows are added at the end.`} />
        <div className="row"><Button small title="Put them in" act={() => void link.ask<{ columns?: string[], rows: number[][] }>('dataset_rows', { text: paste }).then(g => change(g.columns ? { do: 'replace', columns: g.columns, rows: g.rows } : { do: 'add', rows: g.rows })).then(() => setPaste(null), e => setBad((e as Error).message))}>Put them in</Button></div></div>}
      <div className="row"><Button small icon="save" title="All of it, as rows of text" act={() => void link.ask('dataset', { id, from: 0, count: 5000 }).then((r: Read) => save(`${id}.csv`, [r.header.columns.join(','), ...Array.from({ length: (Object.values(r.columns)[0] ?? []).length }, (_, i) => r.header.columns.map(c => r.columns[c][i]).join(','))].join('\n') + '\n', 'text/csv'))}>As text</Button></div>
    </>}
  </div>
}

/** Every number in a cell of its own: changed in place. */
function Table({ read, may, change }: { read: Read, may: boolean, change: (c: object) => void }) {
  const h = read.header, n = (Object.values(read.columns)[0] ?? []).length
  return <div className="table"><table><thead><tr><th>#</th>{h.columns.map(c => <th key={c}>{c}</th>)}{may && <th />}</tr></thead><tbody>
    {Array.from({ length: n }, (_, i) => <tr key={read.from + i}><td className="dim">{h.names?.[read.from + i] ?? read.from + i}</td>
      {h.columns.map(c => <td key={c}><Cell value={read.columns[c][i]} may={may} set={v => change({ do: 'set', row: read.from + i, column: c, value: v })} /></td>)}
      {may && <td><button className="link dim" title="Take this row out" onClick={() => change({ do: 'drop', rows: [read.from + i] })}>×</button></td>}</tr>)}
  </tbody></table></div>
}
function Cell({ value, may, set }: { value: number, may: boolean, set: (v: number) => void }) {
  const [t, setT] = useState(String(+value.toPrecision(7))); useEffect(() => setT(String(+value.toPrecision(7))), [value])
  if (!may) return <span>{t}</span>
  return <input className="cell" value={t} onChange={e => setT(e.target.value)} onBlur={() => { const v = Number(t); if (Number.isFinite(v) && v !== value) set(v); else setT(String(+value.toPrecision(7))) }} onKeyDown={e => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur() }} />
}

/** Two of its columns against each other: all of its rows (up to 5000), drawn as points. */
function Plot({ link, id, header, x, y, setX, setY }: { link: Link, id: string, header: Header, x: string, y: string, setX: (c: string) => void, setY: (c: string) => void }) {
  const c = useRef<HTMLCanvasElement>(null), [cols, setCols] = useState<Record<string, number[]> | null>(null), version = link.data[id] ?? 0
  useEffect(() => { link.ask<Read>('dataset', { id, from: 0, count: 5000 }).then(r => setCols(r.columns), () => setCols(null)) }, [id, version])
  const xs = cols?.[x], ys = cols?.[y], box = useMemo(() => { if (!xs || !ys) return null; const f = (a: number[]) => { const v = a.filter(Number.isFinite); return [Math.min(...v), Math.max(...v)] }; return [f(xs), f(ys)] }, [xs, ys])
  useEffect(() => {
    const g = c.current?.getContext('2d'); if (!g || !xs || !ys || !box) return; const W = g.canvas.width, H = g.canvas.height, [[x0, x1], [y0, y1]] = box, px = (v: number) => 30 + (v - x0) / ((x1 - x0) || 1) * (W - 40), py = (v: number) => H - 20 - (v - y0) / ((y1 - y0) || 1) * (H - 30)
    g.clearRect(0, 0, W, H); g.strokeStyle = '#444'; g.strokeRect(30, 10, W - 40, H - 30); g.fillStyle = '#888'; g.font = '10px sans-serif'; g.fillText(String(+x0.toPrecision(3)), 30, H - 6); g.fillText(String(+x1.toPrecision(3)), W - 40, H - 6); g.fillText(String(+y1.toPrecision(3)), 2, 16); g.fillText(String(+y0.toPrecision(3)), 2, H - 22)
    g.fillStyle = '#ffa500'; for (let i = 0; i < xs.length; i++) if (Number.isFinite(xs[i]) && Number.isFinite(ys[i])) g.fillRect(px(xs[i]) - 1, py(ys[i]) - 1, 2.5, 2.5)
  }, [xs, ys, box])
  return <div className="plot"><canvas ref={c} width={320} height={180} /><div className="row"><label>across <select value={x} onChange={e => setX(e.target.value)}>{header.columns.map(k => <option key={k}>{k}</option>)}</select></label><label>up <select value={y} onChange={e => setY(e.target.value)}>{header.columns.map(k => <option key={k}>{k}</option>)}</select></label></div></div>
}

/** Not made yet: made here, as a picture that reads it would make it. */
function Make({ link, id }: { link: Link, id: string }) {
  const [jobs, setJobs] = useState<Job[] | null>(null), [at, setAt] = useState(-1), [says, setSays] = useState(''), [bad, setBad] = useState('')
  useEffect(() => { void plan([id], '', i => fetch(`/recordings/${encodeURIComponent(i)}/meta.json?t=${link.ticket}`).then(r => r.ok ? r.json() : undefined, () => undefined), i => fetch(`/borrowed?id=${encodeURIComponent(i)}&t=${link.ticket}`).then(r => r.ok, () => false)).then(setJobs) }, [id])
  useEffect(() => { if (!jobs || at < 0 || at >= jobs.length) return; const j = make(jobs[at], link, setSays); void j.done.then(() => setAt(a => a + 1), e => setBad((e as Error).message)); return j.stop }, [at, jobs])
  if (!jobs) return null
  return <div className="new panel"><b>{id} is not made yet</b><ol>{jobs.map((j, i) => <li key={i} className={i < at ? 'dim' : ''}>{named(j)}</li>)}</ol>
    {bad ? <p className="bad">{bad}</p> : at >= jobs.length ? <p>Made.</p> : at >= 0 ? <p className="hint">{says || 'Starting'}<i className="dots" /></p> : link.may.edit ? <Button small title="Make it here" act={() => setAt(0)}>Make it</Button> : <p className="hint">Only someone who may edit can make it.</p>}</div>
}
