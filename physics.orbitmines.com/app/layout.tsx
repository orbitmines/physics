// The one page, served by Next: in development it is put together again whenever a part of it changes, and what is open stays.
import '../interface/style.css'
import type { ReactNode } from 'react'
export const metadata = { title: 'Physics', icons: { icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><path d='M4 16h12' stroke='%23FF5555' stroke-width='4'/><path d='M16 16h12' stroke='%235555FF' stroke-width='4'/><circle cx='16' cy='16' r='5' fill='%23FFA500'/></svg>" } }
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover' }
export default function Layout({ children }: { children: ReactNode }) { return <html lang="en"><body><div id="root">{children}</div></body></html> }
