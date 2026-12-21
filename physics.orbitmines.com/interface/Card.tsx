// Said where the browser gives the page no graphics card: why, and the one button that helps where whoever has it open sits at the
// computer that runs this. Everything still runs without, on the processor.
import { useEffect, useState } from 'react'
import { Button, copy } from './parts.tsx'
import type { Link } from './Link.ts'
const KEY = 'no-card', kept = () => { try { return localStorage.getItem(KEY) === '1' } catch { return false } }
const STEPS = [['chrome://flags/#enable-vulkan', 'Vulkan: Enabled'], ['chrome://flags/#use-angle', 'Choose ANGLE graphics backend: Vulkan']] as const

export function Card({ link }: { link: Link }) {
  const [none, setNone] = useState(false), [hidden, setHidden] = useState(kept), [bad, setBad] = useState(''), [opened, setOpened] = useState(false), [how, setHow] = useState(false)
  useEffect(() => { let on = true; (async () => { let a: unknown = null; try { a = await navigator.gpu?.requestAdapter() } catch { /* none */ } if (on) setNone(!a) })(); return () => { on = false } }, [])
  if (!none || hidden) return null
  const chrome = /Chrome\//.test(navigator.userAgent), linux = /Linux/.test(navigator.userAgent) && !/Android/.test(navigator.userAgent)
  return <div className="no-card panel" role="status">
    <p><b>This browser gives the page no graphics card,</b> so worlds of rays run on the processor, and pictures that have to be run show the repository's film of them instead.{chrome && linux ? ' On Linux, Chrome only finds it when it draws through Vulkan.' : ''}</p>
    {opened ? <p className="good">A window was opened that has it, with this same session. You can close this one.</p> : <div className="row">{link.here && <Button small title="Opens a Chrome window with a profile of its own; the one you have open is left as it is" act={() => { setBad(''); link.ask('open_browser').then(() => setOpened(true), e => setBad((e as Error).message)) }}>Open it in a window that has it</Button>}{chrome && linux && <Button small on={how} title="How to switch it on in this browser" act={() => setHow(!how)}>Switch it on here</Button>}<Button small title="Don't say this again" act={() => { try { localStorage.setItem(KEY, '1') } catch { /* then again */ } setHidden(true) }}>Go on without</Button></div>}
    {how && <ol>{STEPS.map(([at, says]) => <li key={at}><button type="button" className="link" title="Copy it: a page can't open it" onClick={() => void copy(at)}>{at}</button> {says}</li>)}<li>Relaunch the browser</li></ol>}
    {bad && <p className="bad">{bad}</p>}
  </div>
}
