'use client'
// The editor runs in the browser only: it reads where it is, its own link and the graphics card.
import dynamic from 'next/dynamic'
const App = dynamic(() => import('../interface/main.tsx').then(m => m.App), { ssr: false })
export default function Editor() { return <App /> }
