'use client'
import { createContext, useCallback, useContext, useState } from 'react'
import { ICON_PATHS, type IconName } from '@/lib/admin/nav'

// ── Small messages in the corner ───────────────────────────────────
type Toast = { id: number; tone: 'ok' | 'err' | 'info'; text: string }
const ToastCtx = createContext<(text: string, tone?: Toast['tone']) => void>(() => {})
export const useToast = () => useContext(ToastCtx)

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [list, setList] = useState<Toast[]>([])
  const show = useCallback((text: string, tone: Toast['tone'] = 'info') => {
    const id = Date.now() + Math.random()
    setList(l => [...l, { id, tone, text }])
    setTimeout(() => setList(l => l.filter(t => t.id !== id)), tone === 'err' ? 7000 : 3500)
  }, [])
  return (
    <ToastCtx.Provider value={show}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {list.map(t => <div key={t.id} className={`toast ${t.tone}`}>{t.text}</div>)}
      </div>
    </ToastCtx.Provider>
  )
}

// ── The logged-in team member ──────────────────────────────────────
export interface Member { user_id: string; email: string; full_name: string; role: 'owner' | 'staff' }
export const MemberCtx = createContext<Member | null>(null)
export const useMember = () => useContext(MemberCtx)

// ── Pieces ─────────────────────────────────────────────────────────
export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ flex: 'none' }}>
      <path d={ICON_PATHS[name]} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Field({ label, hint, error, required, children }: { label: string; hint?: string; error?: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="fld">
      <span>{label}{required && <i> *</i>}</span>
      {children}
      {error ? <small className="err" role="alert">{error}</small> : hint ? <small>{hint}</small> : null}
    </label>
  )
}

export function PageHead({ title, intro, actions }: { title: string; intro?: string; actions?: React.ReactNode }) {
  return (
    <div className="adm-head">
      <div><h1>{title}</h1>{intro && <p>{intro}</p>}</div>
      {actions && <div className="actions">{actions}</div>}
    </div>
  )
}

/** Ask the website to show changes now (instead of within 5 minutes). */
export async function refreshWebsite(): Promise<void> {
  try { await fetch('/api/revalidate', { method: 'POST' }) } catch { /* the website still updates within 5 minutes */ }
}

export function dateTime(iso: string): string {
  try { return new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }) } catch { return iso }
}
