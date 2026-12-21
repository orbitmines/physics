'use client'
// The editor runs in the browser only: it reads where it is, its own link and the graphics card.
import dynamic from 'next/dynamic'
const App = dynamic(() => import('../interface/main.tsx').then(m => m.App), { ssr: false, loading: () => <Opening /> })
export default function Editor() { return <App /> }

/** What stands here until the editor does: never only black. The second line comes by itself (the stylesheet's clock), also where no script runs. */
function Opening() { return <div className="opening"><p>Opening the editor</p><p className="late">It is taking long. The first time after a change it is put together, which can take half a minute. If it stays like this: reload, and look at what the terminal it runs in says.</p></div> }
