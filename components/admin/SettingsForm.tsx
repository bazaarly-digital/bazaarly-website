'use client'
import { useEffect, useMemo, useState } from 'react'
import { supabaseBrowser } from '@/lib/supabase/browser'
import { DEFAULT_SETTINGS } from '@/lib/defaults'
import { waNumber } from '@/lib/content-types'
import { Field, refreshWebsite, useToast } from './ui'

export type SettingType = 'text' | 'textarea' | 'email' | 'phone' | 'url' | 'rupees' | 'pairs' | 'lines'
export interface SettingField { key: string; label: string; type?: SettingType; hint?: string; required?: boolean; placeholder?: string }
export interface SettingGroup { title: string; intro?: string; fields: SettingField[] }

function check(f: SettingField, v: string): string | null {
  const s = v.trim()
  if (!s) return f.required ? 'Required' : null
  switch (f.type) {
    case 'email': return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s) ? null : 'Enter a valid email address'
    case 'phone': return waNumber(s) ? null : 'Enter a 10-digit Indian mobile number'
    case 'url': return /^https:\/\/[^\s]+\.[^\s]+$/i.test(s) ? null : 'Enter a full address starting with https://'
    case 'rupees': return /^\d{1,8}$/.test(s) ? null : 'Numbers only, in rupees (e.g. 8000)'
    case 'pairs': return s.split('\n').every(l => !l.trim() || l.includes('|')) ? null : 'Each line needs a | between the title and the text'
  }
  return null
}

/** Edits website settings (table web_settings). Shows the starting value until something is saved. */
export default function SettingsForm({ groups }: { groups: SettingGroup[] }) {
  const toast = useToast()
  const fields = useMemo(() => groups.flatMap(g => g.fields), [groups])
  const [saved, setSaved] = useState<Record<string, string> | null>(null)
  const [v, setV] = useState<Record<string, string>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    supabaseBrowser().from('web_settings').select('key,value').in('key', fields.map(f => f.key)).then(({ data, error }) => {
      if (error) { toast('Could not load: ' + error.message, 'err'); return }
      const now: Record<string, string> = {}
      for (const f of fields) now[f.key] = DEFAULT_SETTINGS[f.key] ?? ''
      for (const r of (data || []) as { key: string; value: string }[]) now[r.key] = r.value ?? ''
      setSaved(now); setV(now)
    })
  }, [fields, toast])

  if (!saved) return <p className="muted">Loading…</p>
  const changed = fields.filter(f => (v[f.key] ?? '') !== (saved[f.key] ?? ''))

  const save = async () => {
    const errs: Record<string, string> = {}
    for (const f of fields) { const p = check(f, v[f.key] ?? ''); if (p) errs[f.key] = p }
    setErrors(errs)
    if (Object.keys(errs).length) { toast('Please fix the highlighted boxes', 'err'); return }
    if (!changed.length) { toast('Nothing to save'); return }
    setBusy(true)
    const rows = changed.map(f => {
      let value = (v[f.key] ?? '').trim()
      if (f.type === 'phone' && value) { const d = waNumber(value); value = `+91 ${d.slice(2, 7)} ${d.slice(7)}` }
      if (f.type === 'pairs' || f.type === 'lines') value = value.split('\n').map(l => l.trim()).filter(Boolean).join('\n')
      return { key: f.key, value }
    })
    const { error } = await supabaseBrowser().from('web_settings').upsert(rows, { onConflict: 'key' })
    setBusy(false)
    if (error) { toast('Could not save: ' + error.message, 'err'); return }
    const next = { ...saved }; rows.forEach(r => { next[r.key] = r.value })
    setSaved(next); setV(next)
    await refreshWebsite()
    toast('Saved. The website shows it now.', 'ok')
  }

  const input = (f: SettingField) => {
    const common = { className: 'in', name: f.key, value: v[f.key] ?? '', placeholder: f.placeholder, 'aria-invalid': !!errors[f.key],
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { setV(p => ({ ...p, [f.key]: e.target.value })); setErrors(x => { const n = { ...x }; delete n[f.key]; return n }) } }
    if (f.type === 'textarea' || f.type === 'pairs' || f.type === 'lines')
      return <textarea {...common} rows={f.type === 'textarea' ? 3 : Math.min(12, Math.max(4, (v[f.key] || '').split('\n').length + 1))} />
    return <input {...common} type={f.type === 'email' ? 'email' : 'text'} inputMode={f.type === 'phone' ? 'tel' : f.type === 'rupees' ? 'numeric' : undefined} />
  }

  return (
    <div className="stack">
      {groups.map(g => (
        <section className="card stack" key={g.title}>
          <div><h2>{g.title}</h2>{g.intro && <p className="muted">{g.intro}</p>}</div>
          {g.fields.map(f => (
            <Field key={f.key} label={f.label} hint={f.hint} error={errors[f.key]} required={f.required}>{input(f)}</Field>
          ))}
        </section>
      ))}
      <div className="savebar">
        <button type="button" className="btn pri" onClick={save} disabled={busy || !changed.length}>{busy ? 'Saving…' : 'Save changes'}</button>
        {changed.length > 0 && <button type="button" className="btn sec" onClick={() => { setV(saved); setErrors({}) }} disabled={busy}>Undo changes</button>}
        <span className="muted">{changed.length ? `${changed.length} unsaved change${changed.length > 1 ? 's' : ''}` : 'All saved'}</span>
      </div>
    </div>
  )
}
