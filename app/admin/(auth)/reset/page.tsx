'use client'
import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { supabaseBrowser } from '@/lib/supabase/browser'
import { passwordProblem } from '@/lib/admin/password'

// Opened from the "set a new password" email.
function ResetInner() {
  const router = useRouter()
  const params = useSearchParams()
  const [ready, setReady] = useState<'checking' | 'yes' | 'no'>('checking')
  const [a, setA] = useState(''), [b, setB] = useState('')
  const [err, setErr] = useState(''), [busy, setBusy] = useState(false)

  useEffect(() => {
    const db = supabaseBrowser()
    ;(async () => {
      const code = params.get('code')
      if (code) {
        const { error } = await db.auth.exchangeCodeForSession(code)
        if (error) { setReady('no'); return }
      }
      const { data: { user } } = await db.auth.getUser()
      setReady(user ? 'yes' : 'no')
    })()
  }, [params])

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    const p = passwordProblem(a, b)
    if (p) { setErr(p); return }
    setBusy(true)
    const { error } = await supabaseBrowser().auth.updateUser({ password: a })
    setBusy(false)
    if (error) { setErr(error.message); return }
    router.replace('/admin')
  }

  return (
    <div className="adm login-wrap">
      <form className="login stack" onSubmit={save} noValidate>
        <h1 style={{ fontSize: 22 }}>Set a new password</h1>
        {ready === 'checking' && <p className="muted">Checking your link…</p>}
        {ready === 'no' && <>
          <p className="note err">This link has expired or was already used.</p>
          <a className="btn sec" href="/admin/login?error=link-expired">Ask for a new link</a>
        </>}
        {ready === 'yes' && <>
          {err && <p className="note err" role="alert">{err}</p>}
          <label className="fld"><span>New password</span><input className="in" type="password" autoComplete="new-password" value={a} onChange={e => { setA(e.target.value); setErr('') }} /><small>At least 10 characters, with letters and numbers.</small></label>
          <label className="fld"><span>Type it again</span><input className="in" type="password" autoComplete="new-password" value={b} onChange={e => { setB(e.target.value); setErr('') }} /></label>
          <button className="btn pri" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save password'}</button>
        </>}
      </form>
    </div>
  )
}

export default function ResetPage() {
  return <Suspense fallback={null}><ResetInner /></Suspense>
}
