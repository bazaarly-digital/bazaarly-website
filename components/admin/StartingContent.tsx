'use client'
import { useEffect, useState } from 'react'
import { copyStartingContent, sectionCounts, type Section } from '@/lib/admin/seed'
import { useToast } from './ui'

// Until a section is edited for the first time, the website shows the starting
// content. This box copies it into the admin panel so you can change it.
export default function StartingContent({ section, noun, children }: { section: Section; noun: string; children: React.ReactNode }) {
  const toast = useToast()
  const [state, setState] = useState<'checking' | 'empty' | 'ready'>('checking')
  const [busy, setBusy] = useState(false)
  useEffect(() => { sectionCounts().then(c => setState(c && (c[section] ?? 0) === 0 ? 'empty' : 'ready')) }, [section])
  if (state === 'checking') return <p className="muted">Loading…</p>
  if (state === 'ready') return <>{children}</>
  return (
    <div className="card stack">
      <p className="note info">The website is showing the starting {noun}. Press the button to copy them here so you can change, hide, reorder or add to them. The website will look the same until you change something.</p>
      <div className="row">
        <button type="button" className="btn pri" disabled={busy} onClick={async () => {
          setBusy(true)
          const err = await copyStartingContent(section)
          setBusy(false)
          if (err) { toast('Could not copy: ' + err, 'err'); return }
          setState('ready')
        }}>{busy ? 'Copying…' : `Start editing the ${noun}`}</button>
      </div>
    </div>
  )
}
