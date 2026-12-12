'use client'
import { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { supabaseBrowser } from '@/lib/supabase/browser'
import { LOGO } from '@/components/site/art'

const MESSAGES: Record<string, string> = {
  'no-access': 'This account does not have access to the Bazaarly admin panel.',
  setup: 'The admin panel is not connected to its database yet.',
  'link-expired': 'That link has expired or was already used. Ask for a new one below.',
}

function LoginInner() {
  const router = useRouter()
  const params = useSearchParams()
  const [mode, setMode] = useState<'login' | 'forgot'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ tone: 'err' | 'ok'; text: string } | null>(
    params.get('error') ? { tone: 'err', text: MESSAGES[params.get('error')!] || 'Please log in again.' } : null)

  const next = (() => { const n = params.get('next') || '/admin'; return n.startsWith('/admin') && !n.startsWith('//') ? n : '/admin' })()

  const login = async (e: React.FormEvent) => {
    e.preventDefault()
    if (busy) return
    setBusy(true); setMsg(null)
    const db = supabaseBrowser()
    const { error } = await db.auth.signInWithPassword({ email: email.trim(), password })
    if (error) { setMsg({ tone: 'err', text: error.message === 'Invalid login credentials' ? 'Wrong email or password.' : error.message }); setBusy(false); return }
    const { data: isTeam } = await db.rpc('is_team_member')
    if (!isTeam) { await db.auth.signOut(); setMsg({ tone: 'err', text: MESSAGES['no-access'] }); setBusy(false); return }
    router.replace(next)
    router.refresh()
  }

  const forgot = async (e: React.FormEvent) => {
    e.preventDefault()
    if (busy) return
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setMsg({ tone: 'err', text: 'Enter your email address.' }); return }
    setBusy(true); setMsg(null)
    const { error } = await supabaseBrowser().auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/admin/reset` })
    setBusy(false)
    // same answer whether or not the email exists, so nobody can test addresses
    if (error && !/rate|limit/i.test(error.message)) console.warn(error.message)
    setMsg(error && /rate|limit/i.test(error.message)
      ? { tone: 'err', text: 'Too many requests. Please wait a few minutes and try again.' }
      : { tone: 'ok', text: 'If this email has an account, a link to set a new password is on its way. Open it on this device.' })
  }

  return (
    <div className="adm login-wrap">
      <form className="login stack" onSubmit={mode === 'login' ? login : forgot} noValidate>
        <div className="row" style={{ gap: 12 }}>
          <span dangerouslySetInnerHTML={{ __html: LOGO }} style={{ display: 'flex' }} />
          <div><h1 style={{ fontSize: 22 }}>Bazaarly admin</h1><p className="muted">{mode === 'login' ? 'Log in to continue' : 'Set a new password'}</p></div>
        </div>
        {msg && <p className={`note ${msg.tone}`} role="alert">{msg.text}</p>}
        <label className="fld"><span>Email</span>
          <input className="in" type="email" name="email" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} required />
        </label>
        {mode === 'login' && (
          <label className="fld"><span>Password</span>
            <input className="in" type="password" name="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required />
          </label>
        )}
        <button className="btn pri" type="submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Send me a link'}</button>
        <button type="button" className="btn link" onClick={() => { setMode(mode === 'login' ? 'forgot' : 'login'); setMsg(null) }}>
          {mode === 'login' ? 'Forgot password?' : 'Back to log in'}
        </button>
      </form>
    </div>
  )
}

export default function LoginPage() {
  return <Suspense fallback={null}><LoginInner /></Suspense>
}
