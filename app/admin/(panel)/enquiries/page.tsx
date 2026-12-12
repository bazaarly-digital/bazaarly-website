'use client'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabaseBrowser } from '@/lib/supabase/browser'
import { PageHead, dateTime, useMember, useToast } from '@/components/admin/ui'
import { prettyPhone, waNumber } from '@/lib/content-types'

type Status = 'new' | 'called' | 'won' | 'lost'
interface Enquiry {
  id: string; created_at: string; name: string; phone: string; shop_name: string; area: string
  shop_type: string; need: string; message: string; status: Status; notes: string; updated_at: string
}
const STATUSES: { value: Status; label: string }[] = [
  { value: 'new', label: 'New' }, { value: 'called', label: 'Called' }, { value: 'won', label: 'Won' }, { value: 'lost', label: 'Lost' },
]

function csv(rows: Enquiry[]): string {
  const cols: (keyof Enquiry)[] = ['created_at', 'name', 'phone', 'shop_name', 'area', 'shop_type', 'need', 'message', 'status', 'notes']
  const q = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`
  return [cols.join(','), ...rows.map(r => cols.map(c => q(c === 'created_at' ? dateTime(r.created_at) : r[c])).join(','))].join('\r\n')
}

export default function EnquiriesPage() {
  const toast = useToast()
  const member = useMember()
  const [rows, setRows] = useState<Enquiry[] | null>(null)
  const [tab, setTab] = useState<Status | 'all'>('new')
  const [search, setSearch] = useState('')
  const [notes, setNotes] = useState<Record<string, string>>({})

  const load = useCallback(async () => {
    const { data, error } = await supabaseBrowser().from('enquiries').select('*').order('created_at', { ascending: false }).limit(1000)
    if (error) { toast('Could not load: ' + error.message, 'err'); return }
    setRows(data as Enquiry[])
  }, [toast])
  useEffect(() => { load() }, [load])

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: rows?.length || 0 }
    for (const s of STATUSES) c[s.value] = rows?.filter(r => r.status === s.value).length || 0
    return c
  }, [rows])

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase()
    return (rows || []).filter(r => (tab === 'all' || r.status === tab) &&
      (!q || [r.name, r.phone, r.shop_name, r.area, r.need, r.message, r.notes].some(v => v.toLowerCase().includes(q))))
  }, [rows, tab, search])

  const update = async (r: Enquiry, values: Partial<Enquiry>, msg: string) => {
    const { error } = await supabaseBrowser().from('enquiries').update(values).eq('id', r.id)
    window.dispatchEvent(new Event('bz:enquiries'))
    if (error) { toast('Could not save: ' + error.message, 'err'); return }
    setRows(list => list?.map(x => x.id === r.id ? { ...x, ...values } : x) || null)
    toast(msg, 'ok')
  }

  const remove = async (r: Enquiry) => {
    if (!window.confirm(`Delete the enquiry from ${r.name}? This cannot be undone. To keep it but close it, mark it “Lost”.`)) return
    const { error } = await supabaseBrowser().from('enquiries').delete().eq('id', r.id)
    window.dispatchEvent(new Event('bz:enquiries'))
    if (error) { toast('Could not delete: ' + error.message, 'err'); return }
    setRows(list => list?.filter(x => x.id !== r.id) || null)
    toast('Deleted', 'ok')
  }

  const download = () => {
    const blob = new Blob(['﻿' + csv(shown)], { type: 'text/csv;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob); a.download = `bazaarly-enquiries-${new Date().toISOString().slice(0, 10)}.csv`; a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <>
      <PageHead title="Enquiries" intro="Every “Get a free quote” form from the website. Mark each one as you go: New → Called → Won or Lost."
        actions={<button type="button" className="btn sec" onClick={download} disabled={!shown.length}>Download (spreadsheet)</button>} />
      <div className="tabs" role="tablist">
        {[{ value: 'all' as const, label: 'All' }, ...STATUSES].map(s => (
          <button key={s.value} type="button" role="tab" aria-selected={tab === s.value} className={tab === s.value ? 'on' : ''} onClick={() => setTab(s.value)}>
            {s.label} ({counts[s.value]})
          </button>
        ))}
      </div>
      <input className="in" style={{ maxWidth: 420, marginBottom: 14 }} placeholder="Search name, phone, shop, area…" value={search} onChange={e => setSearch(e.target.value)} aria-label="Search enquiries" />
      {!rows ? <p className="muted">Loading…</p> : shown.length === 0 ? <p className="muted">No enquiries here.</p> : (
        <div className="stack">
          {shown.map(r => {
            const wa = waNumber(r.phone)
            const note = notes[r.id] ?? r.notes
            return (
              <article className="card enq" key={r.id} data-enquiry={r.name}>
                <div className="row" style={{ alignItems: 'flex-start' }}>
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <h3>{r.name} <span className="muted" style={{ fontWeight: 400 }}>· {r.shop_name}</span></h3>
                    <p className="meta">{dateTime(r.created_at)}{r.area && ` · ${r.area}`}{r.shop_type && ` · ${r.shop_type}`}</p>
                  </div>
                  <span className={`tag ${r.status}`}>{STATUSES.find(s => s.value === r.status)?.label}</span>
                </div>
                {r.need && <p><b>Wants:</b> {r.need}</p>}
                {r.message && <p style={{ whiteSpace: 'pre-wrap' }}>{r.message}</p>}
                <div className="row">
                  <a className="btn pri sm" href={`tel:${r.phone}`}>Call {prettyPhone(r.phone)}</a>
                  {wa && <a className="btn sec sm" href={`https://wa.me/${wa}`} target="_blank" rel="noopener">WhatsApp</a>}
                  <label className="row" style={{ gap: 6, marginLeft: 'auto' }}>
                    <span className="muted">Status</span>
                    <select className="in" style={{ width: 'auto', minHeight: 34 }} value={r.status} aria-label={`Status of ${r.name}`}
                      onChange={e => update(r, { status: e.target.value as Status }, `Marked ${STATUSES.find(s => s.value === e.target.value)?.label}`)}>
                      {STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                    </select>
                  </label>
                </div>
                <div className="row" style={{ alignItems: 'flex-end' }}>
                  <label className="fld" style={{ flex: 1, minWidth: 220 }}><span style={{ fontSize: 13 }}>Notes (only you see these)</span>
                    <textarea className="in" rows={2} value={note} aria-label={`Notes for ${r.name}`} onChange={e => setNotes(n => ({ ...n, [r.id]: e.target.value }))} />
                  </label>
                  {note !== r.notes && <button type="button" className="btn sec sm" onClick={() => update(r, { notes: note }, 'Notes saved')}>Save notes</button>}
                  {member?.role === 'owner' && <button type="button" className="btn dang sm" onClick={() => remove(r)}>Delete</button>}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </>
  )
}
