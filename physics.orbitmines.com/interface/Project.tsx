// THE REPOSITORY, managed from here: its Ray sources read and written, its commands run with what they print, what was proved,
// and what was changed, looked at and kept. What the pictures run is generated from these sources, so a change here, generated,
// is a change to every picture. Only who has this running gets it. A model does the same with the same means (server/Works.ts).
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { Button } from './parts.tsx'
import type { Link } from './Link.ts'

type Entry = { path: string, bytes: number, changed?: string }
type Repo = { root: string, branch: string, ahead: number, files: { path: string, how: string }[], sources: Entry[], commands: { id: string, name: string, about: string, names: string }[] }
type File = { path: string, text: string, write: boolean, when: number }
type Job = { id: number, what: string, names: string[], by: string, from: number, to?: number, code?: number | null, waits?: boolean, stopped?: boolean, said: number, last: string }
type Theorem = { id: string, asks: string, answers: { theory: string, says: string, law?: string, stands: boolean, missing: number, steps: number }[] }
const TABS = [['sources', 'Sources'], ['run', 'Run'], ['theorems', 'Theorems'], ['changes', 'Changes']] as const
type Tab = typeof TABS[number][0]
/** What was written and not saved, by path: kept while the panel is closed. */
const unsaved = new Map<string, { text: string, when: number }>()
const long = (ms: number) => ms < 90_000 ? `${Math.round(ms / 1000)} s` : `${Math.floor(ms / 60_000)} min ${Math.round(ms / 1000) % 60} s`
const saidOf = (e: unknown) => (e as Error).message

export function Project({ link }: { link: Link }) {
  const [tab, setTab] = useState<Tab>('sources'), [repo, setRepo] = useState<Repo | null>(null), [bad, setBad] = useState(''), [at, setAt] = useState<{ path: string, line?: number } | null>(null), [jobs, setJobs] = useState<Job[]>([])
  const read = useCallback(() => { link.ask<Repo>('repo').then(r => { setRepo(r); setBad('') }, e => setBad(saidOf(e))) }, [link])
  useEffect(read, [read, link.anew])
  const busy = jobs.some(j => !j.to), look = useCallback(() => link.ask<Job[]>('repo_jobs').then(setJobs, () => { /* asked again */ }), [link])
  useEffect(() => { void look(); const t = setInterval(look, busy ? 1000 : 5000); return () => clearInterval(t) }, [look, busy]); const was = useRef(busy); useEffect(() => { if (was.current && !busy) read(); was.current = busy }, [busy, read])
  const start = (what: string, names: string[] = []) => link.ask('repo_start', { what, names }).then(() => { setTab('run'); return look() }, e => setBad(saidOf(e)))
  const open = (path: string, line?: number) => { setAt({ path, line }); setTab('sources') }
  if (!link.here) return <div className="project"><h2>The project</h2><p className="note">The repository's files are on the computer that runs this, and are managed from there.</p><Theorems link={link} /></div>
  return <div className="project">
    <h2>The project{repo && <small> {repo.root}, on {repo.branch}</small>}</h2>
    <div className="tabs" role="tablist">{TABS.map(([t, says]) => <button type="button" role="tab" aria-selected={tab === t} key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{says}{t === 'changes' && repo?.files.length ? ` ${repo.files.length}` : t === 'run' && busy ? ' …' : ''}</button>)}</div>
    {bad && <p className="bad">{bad}</p>}
    {tab === 'sources' ? <Sources link={link} repo={repo} at={at} open={open} close={() => setAt(null)} changed={read} generate={() => start('pictures')} /> : tab === 'run' ? <Run link={link} repo={repo} jobs={jobs} start={start} look={look} /> : tab === 'theorems' ? <Theorems link={link} open={open} /> : <Changes link={link} repo={repo} changed={read} open={open} />}
  </div>
}

// ---- Sources ----
function Sources({ link, repo, at, open, close, changed, generate }: { link: Link, repo: Repo | null, at: { path: string, line?: number } | null, open: (p: string, line?: number) => void, close: () => void, changed: () => void, generate: () => void }) {
  const [find, setFind] = useState(''), [hits, setHits] = useState<{ path: string, line: number, text: string }[]>([]), [shut, setShut] = useState<Set<string>>(new Set()), closed = (d: string) => shut.has(d) !== d.startsWith('_'), [fresh, setFresh] = useState<string | null>(null)
  useEffect(() => { if (find.trim().length < 2) { setHits([]); return } let on = true; const t = setTimeout(() => link.ask<typeof hits>('repo_find', { text: find }).then(h => { if (on) setHits(h) }, () => { /* nothing found */ }), 250); return () => { on = false; clearTimeout(t) } }, [find, link])
  const groups = useMemo(() => { const g = new Map<string, Entry[]>(); for (const s of repo?.sources ?? []) { const d = s.path.includes('/') ? s.path.slice(0, s.path.lastIndexOf('/')) : 'At the top'; g.set(d, [...g.get(d) ?? [], s]) } return [...g].sort(([a], [b]) => +a.startsWith('_') - +b.startsWith('_') || +b.startsWith('implementation') - +a.startsWith('implementation')) }, [repo])
  if (at) return <Edit key={at.path} link={link} path={at.path} line={at.line} back={close} saved={changed} generate={generate} />
  const f = find.trim().toLowerCase(), item = (s: Entry) => <li key={s.path}><button type="button" onClick={() => open(s.path)}><b>{s.path.split('/').at(-1)}</b>{(s.changed || unsaved.has(s.path)) && <i>{unsaved.has(s.path) ? 'not saved' : s.changed}</i>}</button></li>
  return <>
    <p className="note">Everything the pictures run and draw is generated from these. Change one, save it, and generate.</p>
    <div className="row"><input placeholder="A file, or anything written in them" value={find} onChange={e => setFind(e.target.value)} aria-label="Find" /><Button small icon="plus" title="A new source" on={fresh !== null} act={() => setFresh(fresh === null ? 'implementation/' : null)} /></div>
    {fresh !== null && <form className="row" onSubmit={e => { e.preventDefault(); const p = fresh.trim(); if (!/\.(ray|md)$/.test(p)) return; unsaved.set(p, { text: '', when: 0 }); setFresh(null); open(p) }}><input autoFocus value={fresh} onChange={e => setFresh(e.target.value)} placeholder="implementation/….ray" aria-label="Where it goes" /><button className="button small">Begin it</button></form>}
    {!repo ? <p className="note">Reading<i className="dots" /></p> : f ? <div className="files"><ul>{repo.sources.filter(s => s.path.toLowerCase().includes(f)).map(item)}</ul>{!!hits.length && <ul className="hits">{hits.map(h => <li key={`${h.path}:${h.line}`}><button type="button" onClick={() => open(h.path, h.line)}><small>{h.path}, {h.line}</small><code>{h.text}</code></button></li>)}</ul>}</div>
      : <div className="files">{groups.map(([d, all]) => <section key={d}><h3><button type="button" aria-expanded={!closed(d)} onClick={() => setShut(x => { const n = new Set(x); if (!n.delete(d)) n.add(d); return n })}>{closed(d) ? '▸' : '▾'} {d}</button></h3>{!closed(d) && <ul>{all.map(item)}</ul>}</section>)}</div>}
  </>
}
/** A file as it is written, with its lines numbered. Saved with Ctrl+S, and read back by the repository's own parser. */
function Edit({ link, path, line, back, saved, generate }: { link: Link, path: string, line?: number, back: () => void, saved: () => void, generate: () => void }) {
  const kept = unsaved.get(path), [file, setFile] = useState<File | null>(kept && !kept.when ? { path, text: '', write: true, when: 0 } : null), [text, setText] = useState(kept?.text ?? ''), [says, setSays] = useState(''), [bad, setBad] = useState(''), [busy, setBusy] = useState(false), [done, setDone] = useState(false), area = useRef<HTMLTextAreaElement>(null), gutter = useRef<HTMLPreElement>(null)
  const load = useCallback((anew = false) => { const k = unsaved.get(path); if (k && !k.when) return; link.ask<File>('repo_file', { path }).then(f => { if (anew) unsaved.delete(path); const had = unsaved.get(path); setFile(had ? { ...f, when: had.when } : f); setText(had?.text ?? f.text); setBad('') }, e => setBad(saidOf(e))) }, [link, path]); useEffect(() => load(), [load])
  const ready = !!file; useEffect(() => { const a = area.current; if (!ready || !a) return; if (line) { const from = a.value.split('\n').slice(0, line - 1).join('\n').length + (line > 1 ? 1 : 0), to = a.value.indexOf('\n', from); a.focus(); a.setSelectionRange(from, to < 0 ? a.value.length : to); a.scrollTop = Math.max(0, (line - 6) * 17) } }, [ready, line])
  const dirty = !!file && (text !== file.text || !file.when), count = useMemo(() => text.split('\n').length, [text])
  const change = (t: string) => { setText(t); setDone(false); if (!file) return; if (t === file.text && file.when) unsaved.delete(path); else unsaved.set(path, { text: t, when: file.when }) }
  const save = async () => { if (!dirty || busy) return; setBusy(true); setBad(''); const given = text; try { const f = await link.ask<File & { says: string }>('repo_write', { path, text: given, ...(file!.when ? { when: file!.when } : {}) }); setFile({ ...f, text: given }); unsaved.delete(path); setSays(f.says); setDone(true); saved() } catch (e) { setBad(saidOf(e)) } setBusy(false) }
  const keys = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    e.stopPropagation(); if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); void save() }
    // Tab puts in the two spaces the sources are written with; Escape then Tab leaves, as without it nobody could by keyboard.
    if (e.key === 'Escape') e.currentTarget.blur(); if (e.key === 'Tab' && !e.shiftKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); document.execCommand('insertText', false, '  ') }
  }
  return <>
    <div className="row"><Button small icon="back" title="All sources" act={back} /><b className="path">{path}</b>{file?.write === false ? <span className="note">Generated: read only</span> : <><Button small title="Save" keys="Ctrl S" disabled={!dirty || busy} act={() => void save()}>{busy ? 'Saving' : 'Save'}</Button>{dirty && !!file?.when && <Button small title="Leave what was written, and read it again" act={() => load(true)}>Undo all</Button>}</>}</div>
    {bad && <p className="bad">{bad}</p>}{says && <pre className="bad says">{says}</pre>}
    {done && !says && <p className="good">Saved, and it reads. {path.endsWith('.ray') && <button type="button" className="link" onClick={generate}>Generate what the pictures run</button>}</p>}
    {!file ? !bad && <p className="note">Reading<i className="dots" /></p> : <div className="edit"><pre ref={gutter} aria-hidden>{Array.from({ length: count }, (_, i) => i + 1).join('\n')}</pre><textarea ref={area} value={text} readOnly={!file.write} spellCheck={false} wrap="off" aria-label={path} onChange={e => change(e.target.value)} onKeyDown={keys} onScroll={e => { if (gutter.current) gutter.current.scrollTop = e.currentTarget.scrollTop }} /></div>}
  </>
}

// ---- Commands ----
function Run({ link, repo, jobs, start, look }: { link: Link, repo: Repo | null, jobs: Job[], start: (what: string, names?: string[]) => void, look: () => void }) {
  const [names, setNames] = useState<Record<string, string>>({}), [open, setOpen] = useState<number | null>(null), now = Date.now(), shown = open ?? jobs.find(j => !j.to && !j.waits)?.id ?? jobs[0]?.id, name = (id: string) => repo?.commands.find(c => c.id === id)?.name ?? id
  return <>
    <ul className="commands">{repo?.commands.map(c => <li key={c.id}><div><b>{c.name}</b><small>{c.about}</small></div>{c.names && <input value={names[c.id] ?? ''} placeholder={c.names} aria-label={`${c.name}: ${c.names}`} onChange={e => setNames({ ...names, [c.id]: e.target.value })} />}<Button small icon="play" title={c.name} act={() => { setOpen(null); start(c.id, (names[c.id] ?? '').split(/[\s,]+/).filter(Boolean)) }}>Run</Button></li>)}</ul>
    {!!jobs.length && <ul className="jobs">{jobs.map(j => <li key={j.id} className={j.id === shown ? 'on' : ''}><button type="button" onClick={() => setOpen(j.id)}><b>{name(j.what)}{j.names.length ? `: ${j.names.join(', ')}` : ''}</b><small className={j.to && j.code ? 'bad' : ''}>{j.waits ? 'waits its turn' : j.to ? j.stopped ? 'stopped' : j.code ? `did not go through, after ${long(j.to - j.from)}` : `done in ${long(j.to - j.from)}` : `running, ${long(now - j.from)}`}{j.by ? `, by ${j.by.replace(/^@model:/, '')}` : ''}</small></button>{!j.to && <Button small icon="stop" title="Stop it" act={() => void link.ask('repo_stop', { id: j.id }).then(look)} />}</li>)}</ul>}
    {shown !== undefined && <Printed key={shown} link={link} id={shown} />}
  </>
}
function Printed({ link, id }: { link: Link, id: number }) {
  const [lines, setLines] = useState<string[]>([]), box = useRef<HTMLPreElement>(null), stick = useRef(true)
  useEffect(() => { let on = true, t: ReturnType<typeof setTimeout>; const read = () => { link.ask<{ lines: string[], to?: number }>('repo_printed', { id }).then(p => { if (!on) return; setLines(p.lines); if (!p.to) t = setTimeout(read, 800) }, () => { if (on) t = setTimeout(read, 3000) }) }; read(); return () => { on = false; clearTimeout(t) } }, [link, id])
  useEffect(() => { if (stick.current && box.current) box.current.scrollTop = box.current.scrollHeight }, [lines])
  return <pre className="printed" ref={box} onScroll={e => { const b = e.currentTarget; stick.current = b.scrollHeight - b.scrollTop - b.clientHeight < 30 }}>{lines.join('\n') || 'Nothing was printed yet'}</pre>
}

// ---- Theorems ----
function Theorems({ link }: { link: Link, open?: (p: string) => void }) {
  const [all, setAll] = useState<Theorem[] | null>(null), [bad, setBad] = useState(''), [find, setFind] = useState(''), [at, setAt] = useState<string | null>(null)
  useEffect(() => { link.ask<Theorem[]>('theorems').then(setAll, e => setBad(saidOf(e))) }, [link, link.anew])
  if (at) return <><div className="row"><Button small icon="back" title="All theorems" act={() => setAt(null)} /><b className="path">{at}</b></div><iframe className="theorem" title={at} sandbox="allow-scripts" src={`/theorem/${encodeURIComponent(at)}?t=${encodeURIComponent(link.ticket)}`} /></>
  const f = find.trim().toLowerCase()
  return <><p className="note">What the rules come to, each derived by the repository's prover. Open one for every step of it.</p><input placeholder="Find a theorem" aria-label="Find a theorem" value={find} onChange={e => setFind(e.target.value)} />{bad && <p className="bad">{bad}</p>}
    {!all ? !bad && <p className="note">Reading<i className="dots" /></p> : <ul className="theorems">{all.filter(t => !f || JSON.stringify(t).toLowerCase().includes(f)).map(t => <li key={t.id}><button type="button" onClick={() => setAt(t.id)}><b>{t.id}</b>{t.asks && <span>{t.asks}</span>}{t.answers.map((a, i) => a.law ? <div key={i} className={a.stands ? 'law' : 'law dim'}>{t.answers.length > 1 && <small>{a.theory} </small>}<span dangerouslySetInnerHTML={{ __html: a.law }} /></div> : <code key={i} className={a.stands ? '' : 'dim'}>{t.answers.length > 1 ? `${a.theory}: ` : ''}{a.says || 'no law follows'}{!a.stands && a.says ? ' (does not stand)' : ''}</code>)}</button></li>)}</ul>}</>
}

// ---- What was changed ----
const Diff = ({ text }: { text: string }) => <pre className="diff">{text.split('\n').slice(0, 6000).map((l, i) => <span key={i} className={/^(\+\+\+|---|diff |index )/.test(l) ? 'head' : l[0] === '+' ? 'plus' : l[0] === '-' ? 'minus' : l.startsWith('@@') ? 'where' : ''}>{l}{'\n'}</span>)}</pre>
function Changes({ link, repo, changed, open }: { link: Link, repo: Repo | null, changed: () => void, open: (p: string) => void }) {
  const [on, setOn] = useState<Set<string>>(new Set()), [says, setSays] = useState(''), [at, setAt] = useState<{ path?: string, step?: string } | null>(null), [diff, setDiff] = useState(''), [log, setLog] = useState<{ id: string, says: string, who: string, when: number }[]>([]), [bad, setBad] = useState(''), [sure, setSure] = useState('')
  useEffect(() => { link.ask<typeof log>('repo_log').then(setLog, e => setBad(saidOf(e))) }, [link, repo])
  useEffect(() => { if (!at) return; let live = true; setDiff(''); link.ask<string>('repo_diff', at).then(d => { if (live) setDiff(d || 'Nothing') }, e => { if (live) setBad(saidOf(e)) }); return () => { live = false } }, [at, link])
  const files = repo?.files ?? [], chosen = files.filter(f => on.has(f.path)).map(f => f.path)
  const keep = () => link.ask('repo_keep', { says, paths: chosen }).then(() => { setSays(''); setOn(new Set()); setAt(null); setBad(''); changed() }, e => setBad(saidOf(e))), back = (path: string) => { if (sure !== path) { setSure(path); return } setSure(''); void link.ask('repo_back', { path }).then(() => { unsaved.delete(path); setAt(null); changed() }, e => setBad(saidOf(e))) }
  return <>
    {bad && <p className="bad">{bad}</p>}
    {files.length ? <><div className="row"><label className="note"><input type="checkbox" checked={chosen.length === files.length} onChange={e => setOn(new Set(e.target.checked ? files.map(f => f.path) : []))} /> All {files.length}</label><Button small title="Read again" act={changed}>Look again</Button></div>
      <ul className="changed">{files.map(f => <li key={f.path} className={at?.path === f.path ? 'on' : ''}><input type="checkbox" aria-label={`Keep ${f.path}`} checked={on.has(f.path)} onChange={e => setOn(x => { const n = new Set(x); if (e.target.checked) n.add(f.path); else n.delete(f.path); return n })} /><button type="button" onClick={() => setAt({ path: f.path })}><span>{f.path}</span><i>{f.how}</i></button></li>)}</ul>
      <form className="row" onSubmit={e => { e.preventDefault(); void keep() }}><input value={says} onChange={e => setSays(e.target.value)} placeholder="What it is, in a few words" aria-label="What it is" /><button className="button small" disabled={!says.trim() || !chosen.length}>Keep {chosen.length || ''}</button></form></>
      : <p className="note">{repo ? 'Nothing was changed since it was last kept.' : 'Reading'}</p>}
    {!!repo?.ahead && <p className="note">{repo.ahead} {repo.ahead === 1 ? 'step is' : 'steps are'} here and not sent anywhere yet. Sending is done with git push, by you.</p>}
    {at && <section className="seen"><div className="row"><b className="path">{at.path ?? log.find(l => l.id === at.step)?.says}</b>{at.path && /\.(ray|md)$/.test(at.path) && <Button small title="Open it" act={() => open(at.path!)}>Open</Button>}{at.path && files.find(f => f.path === at.path)?.how !== 'new' && <Button small title="Back to how it was last kept" act={() => back(at.path!)}>{sure === at.path ? 'Really put it back?' : 'Put it back'}</Button>}<Button small icon="close" title="Close" act={() => setAt(null)} /></div><Diff text={diff} /></section>}
    <h3>Kept before</h3><ul className="log">{log.map(l => <li key={l.id} className={at?.step === l.id ? 'on' : ''}><button type="button" onClick={() => setAt({ step: l.id })}><span>{l.says}</span><small>{l.id}, {new Date(l.when).toLocaleDateString()}</small></button></li>)}</ul>
  </>
}
