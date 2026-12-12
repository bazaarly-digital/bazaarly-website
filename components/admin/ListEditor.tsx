'use client'
import { useCallback, useEffect, useState } from 'react'
import { supabaseBrowser } from '@/lib/supabase/browser'
import { Field, refreshWebsite, useToast } from './ui'
import { slugify } from '@/lib/content-types'

export type ListFieldType = 'text' | 'textarea' | 'rupees' | 'lines' | 'select' | 'toggle' | 'colour' | 'url' | 'image' | 'slug' | 'heading'
export interface ListField {
  key: string
  label: string
  type?: ListFieldType
  hint?: string
  required?: boolean
  options?: { value: string; label: string }[]
  wide?: boolean
  /** 'slug': made from this field when left empty … */
  from?: string
  /** … but only while this toggle is on */
  autoWhen?: string
}

type Row = Record<string, unknown> & { id: string; sort: number; visible: boolean }

interface Props {
  table: string
  noun: string                           // "service", "question" …
  fields: ListField[]
  titleOf: (r: Row) => string
  subtitleOf?: (r: Row) => string
  /** limit to rows with this column value (e.g. services of one group) */
  where?: { column: string; value: string }
  /** values every new row gets (e.g. group_id) */
  newRow: Record<string, unknown>
  /** called after any saved change */
  onChange?: () => void
  /** image upload for 'image' fields */
  upload?: (file: File) => Promise<string | null>
  emptyText?: string
  compact?: boolean
}

function toForm(fields: ListField[], r: Record<string, unknown>): Record<string, string | boolean> {
  const f: Record<string, string | boolean> = {}
  for (const x of fields) {
    if (x.type === 'heading') continue
    const v = r[x.key]
    if (x.type === 'toggle') f[x.key] = Boolean(v)
    else if (x.type === 'lines') f[x.key] = Array.isArray(v) ? (v as string[]).join('\n') : ''
    else if (x.type === 'rupees') f[x.key] = v === null || v === undefined ? '' : String(v)
    else f[x.key] = String(v ?? '')
  }
  return f
}

function fromForm(fields: ListField[], f: Record<string, string | boolean>): { values: Record<string, unknown>; errors: Record<string, string> } {
  const values: Record<string, unknown> = {}, errors: Record<string, string> = {}
  for (const x of fields) {
    if (x.type === 'heading') continue
    const raw = f[x.key]
    if (x.type === 'toggle') { values[x.key] = Boolean(raw); continue }
    if (x.type === 'slug') {
      let v = String(raw ?? '').trim().toLowerCase()
      if (!v && x.from && (!x.autoWhen || f[x.autoWhen])) v = slugify(String(f[x.from] ?? ''))
      if (v && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(v)) errors[x.key] = 'Small letters, numbers and dashes only, e.g. online-store'
      values[x.key] = v || null
      continue
    }
    const s = String(raw ?? '').trim()
    if (x.required && !s) { errors[x.key] = 'Required'; continue }
    if (x.type === 'rupees') {
      if (s && !/^\d{1,8}$/.test(s)) errors[x.key] = 'Numbers only, in rupees'
      values[x.key] = s ? Number(s) : null
    } else if (x.type === 'lines') {
      values[x.key] = s.split('\n').map(l => l.trim()).filter(Boolean)
    } else if (x.type === 'url' || x.type === 'image') {
      if (s && !/^https:\/\/[^\s]+\.[^\s]+$/i.test(s)) errors[x.key] = 'Must start with https://'
      values[x.key] = s
    } else if (x.type === 'colour') {
      if (!/^#[0-9a-f]{6}$/i.test(s)) errors[x.key] = 'A colour like #6b1230'
      values[x.key] = s.toLowerCase()
    } else values[x.key] = s
  }
  return { values, errors }
}

/** database rule names → words a person understands */
function friendly(msg: string): string {
  if (msg.includes('web_services_slug_key')) return 'another service already uses this page address'
  if (msg.includes('web_services_page_needs_slug')) return 'a page needs a page address'
  if (msg.includes('web_services_demo_https')) return 'the demo address must start with https://'
  return msg
}

export default function ListEditor(p: Props) {
  const toast = useToast()
  const [rows, setRows] = useState<Row[] | null>(null)
  const [editing, setEditing] = useState<string | null>(null)   // row id, or 'new'
  const [form, setForm] = useState<Record<string, string | boolean>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [uploading, setUploading] = useState(false)
  const db = supabaseBrowser()

  const load = useCallback(async () => {
    let q = db.from(p.table).select('*').order('sort')
    if (p.where) q = q.eq(p.where.column, p.where.value)
    const { data, error } = await q
    if (error) { toast('Could not load: ' + error.message, 'err'); return }
    setRows(data as Row[])
  }, [db, p.table, p.where, toast])
  useEffect(() => { load() }, [load])

  const changed = async (msg: string) => {
    await load(); p.onChange?.(); await refreshWebsite(); toast(msg, 'ok')
  }

  const startEdit = (r: Row | null) => {
    setErrors({})
    if (r) { setEditing(r.id); setForm(toForm(p.fields, r)) }
    else { setEditing('new'); setForm(toForm(p.fields, { ...p.newRow, visible: true })) }
  }

  const save = async () => {
    const { values, errors: errs } = fromForm(p.fields, form)
    setErrors(errs)
    if (Object.keys(errs).length) { toast('Please fix the highlighted boxes', 'err'); return }
    setBusy(true)
    const res = editing === 'new'
      ? await db.from(p.table).insert({ ...p.newRow, ...values, sort: (rows?.reduce((m, r) => Math.max(m, r.sort), 0) || 0) + 1 })
      : await db.from(p.table).update(values).eq('id', editing!)
    setBusy(false)
    if (res.error) { toast('Could not save: ' + friendly(res.error.message), 'err'); return }
    setEditing(null)
    await changed('Saved. The website shows it now.')
  }

  const remove = async (r: Row) => {
    if (!window.confirm(`Delete “${p.titleOf(r)}”? This cannot be undone. To take it off the website for now, use Hide instead.`)) return
    const { error } = await db.from(p.table).delete().eq('id', r.id)
    if (error) { toast('Could not delete: ' + error.message, 'err'); return }
    await changed('Deleted')
  }

  const toggle = async (r: Row) => {
    const { error } = await db.from(p.table).update({ visible: !r.visible }).eq('id', r.id)
    if (error) { toast('Could not change: ' + error.message, 'err'); return }
    await changed(r.visible ? 'Hidden from the website' : 'Shown on the website')
  }

  const move = async (i: number, dir: -1 | 1) => {
    if (!rows) return
    if (!rows[i + dir]) return
    // give every row a clean position, then swap the two
    const order = rows.map(r => r.id)
    ;[order[i], order[i + dir]] = [order[i + dir], order[i]]
    const results = await Promise.all(order.map((id, k) => db.from(p.table).update({ sort: k + 1 }).eq('id', id)))
    const failed = results.find(x => x.error)
    if (failed?.error) { toast('Could not move: ' + failed.error.message, 'err'); return }
    await changed('Order changed')
  }

  const doUpload = async (key: string, file: File) => {
    if (!p.upload) return
    setUploading(true)
    const url = await p.upload(file)
    setUploading(false)
    if (url) setForm(f => ({ ...f, [key]: url }))
  }

  const formView = (
    <div className="item-body stack">
      <div className="grid2">
        {p.fields.map(x => {
          const val = form[x.key]
          const set = (v: string | boolean) => { setForm(f => ({ ...f, [x.key]: v })); setErrors(e => { const n = { ...e }; delete n[x.key]; return n }) }
          if (x.type === 'heading') return <h3 key={x.key} style={{ gridColumn: '1 / -1', marginTop: 8 }}>{x.label}{x.hint && <small className="muted" style={{ display: 'block', fontWeight: 400, fontSize: 13 }}>{x.hint}</small>}</h3>
          const style = x.wide || x.type === 'textarea' || x.type === 'lines' || x.type === 'image' ? { gridColumn: '1 / -1' } : undefined
          if (x.type === 'toggle') return (
            <label key={x.key} className="toggle" style={style}><input type="checkbox" name={x.key} checked={Boolean(val)} onChange={e => set(e.target.checked)} />{x.label}{x.hint && <small className="muted"> · {x.hint}</small>}</label>
          )
          let input: React.ReactNode
          if (x.type === 'textarea' || x.type === 'lines') input = <textarea className="in" name={x.key} rows={x.type === 'lines' ? 5 : 3} value={String(val ?? '')} onChange={e => set(e.target.value)} aria-invalid={!!errors[x.key]} />
          else if (x.type === 'select') input = <select className="in" name={x.key} value={String(val ?? '')} onChange={e => set(e.target.value)}>{x.options!.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}</select>
          else if (x.type === 'colour') input = <div className="row"><input type="color" value={/^#[0-9a-f]{6}$/i.test(String(val)) ? String(val) : '#6b1230'} onChange={e => set(e.target.value)} aria-label={x.label} /><input className="in" name={x.key} style={{ maxWidth: 140 }} value={String(val ?? '')} onChange={e => set(e.target.value)} aria-invalid={!!errors[x.key]} /></div>
          else if (x.type === 'image') input = (
            <div className="row" style={{ alignItems: 'flex-start' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {String(val) && <img className="thumb" src={String(val)} alt="" />}
              <div className="stack" style={{ flex: 1, minWidth: 220, gap: 6 }}>
                {p.upload && <label className="btn sec sm" style={{ width: 'max-content' }}>
                  {uploading ? 'Uploading…' : 'Upload a photo'}
                  <input type="file" accept="image/jpeg,image/png,image/webp" hidden disabled={uploading} onChange={e => { const f = e.target.files?.[0]; if (f) doUpload(x.key, f); e.target.value = '' }} />
                </label>}
                <input className="in" name={x.key} placeholder="or paste the photo address (https://…)" value={String(val ?? '')} onChange={e => set(e.target.value)} aria-invalid={!!errors[x.key]} />
              </div>
            </div>
          )
          else input = <input className="in" name={x.key} inputMode={x.type === 'rupees' ? 'numeric' : undefined} value={String(val ?? '')} onChange={e => set(e.target.value)} aria-invalid={!!errors[x.key]} />
          return <div key={x.key} style={style}><Field label={x.label} hint={x.hint} error={errors[x.key]} required={x.required}>{input}</Field></div>
        })}
      </div>
      <div className="row">
        <button type="button" className="btn pri" onClick={save} disabled={busy || uploading}>{busy ? 'Saving…' : editing === 'new' ? `Add ${p.noun}` : 'Save'}</button>
        <button type="button" className="btn sec" onClick={() => setEditing(null)} disabled={busy}>Cancel</button>
      </div>
    </div>
  )

  if (!rows) return <p className="muted">Loading…</p>
  return (
    <div>
      {rows.length === 0 && editing !== 'new' && <p className="muted" style={{ margin: '4px 0 10px' }}>{p.emptyText || `No ${p.noun}s yet.`}</p>}
      {rows.map((r, i) => (
        <div className="item" key={r.id} data-row={p.titleOf(r)}>
          <div className="item-head">
            <span className="t">{p.titleOf(r)}{p.subtitleOf && <span className="muted" style={{ fontWeight: 400 }}> · {p.subtitleOf(r)}</span>}</span>
            {!r.visible && <span className="tag hidden">Hidden</span>}
            <div className="row" style={{ gap: 4 }}>
              <button type="button" className="btn sec sm" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${p.titleOf(r)} up`}>↑</button>
              <button type="button" className="btn sec sm" onClick={() => move(i, 1)} disabled={i === rows.length - 1} aria-label={`Move ${p.titleOf(r)} down`}>↓</button>
              <button type="button" className="btn sec sm" onClick={() => toggle(r)}>{r.visible ? 'Hide' : 'Show'}</button>
              <button type="button" className="btn sec sm" onClick={() => editing === r.id ? setEditing(null) : startEdit(r)}>{editing === r.id ? 'Close' : 'Edit'}</button>
              <button type="button" className="btn dang sm" onClick={() => remove(r)}>Delete</button>
            </div>
          </div>
          {editing === r.id && formView}
        </div>
      ))}
      {editing === 'new'
        ? <div className="item" style={{ marginTop: 10 }}><div className="item-head"><span className="t">New {p.noun}</span></div>{formView}</div>
        : <button type="button" className={`btn ${p.compact ? 'sec sm' : 'sec'}`} style={{ marginTop: 10 }} onClick={() => startEdit(null)}>+ Add {p.noun}</button>}
    </div>
  )
}
