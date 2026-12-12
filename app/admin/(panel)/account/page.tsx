'use client'
import { useEffect, useState } from 'react'
import { supabaseBrowser } from '@/lib/supabase/browser'
import SettingsForm from '@/components/admin/SettingsForm'
import { Field, PageHead, dateTime, useMember, useToast } from '@/components/admin/ui'
import { passwordProblem } from '@/lib/admin/password'

interface TeamRow { user_id: string; email: string; full_name: string; role: string; active: boolean; created_at: string }

export default function AccountPage() {
  const member = useMember()
  const toast = useToast()
  const [a, setA] = useState(''), [b, setB] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  const [team, setTeam] = useState<TeamRow[]>([])

  useEffect(() => {
    supabaseBrowser().from('team_members').select('*').order('created_at').then(({ data }) => setTeam((data as TeamRow[]) || []))
  }, [])

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    const p = passwordProblem(a, b)
    if (p) { setErr(p); return }
    setBusy(true)
    const { error } = await supabaseBrowser().auth.updateUser({ password: a })
    setBusy(false)
    if (error) { setErr(error.message); return }
    setA(''); setB(''); toast('Password changed', 'ok')
  }

  return (
    <>
      <PageHead title="My account & team" />
      <div className="grid2">
        <form className="card stack" onSubmit={changePassword} noValidate>
          <h2>Change my password</h2>
          <p className="muted">Logged in as {member?.email}</p>
          {err && <p className="note err" role="alert">{err}</p>}
          <Field label="New password" hint="At least 10 characters, with letters and numbers."><input className="in" type="password" autoComplete="new-password" value={a} onChange={e => { setA(e.target.value); setErr('') }} /></Field>
          <Field label="Type it again"><input className="in" type="password" autoComplete="new-password" value={b} onChange={e => { setB(e.target.value); setErr('') }} /></Field>
          <div><button className="btn pri" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Change password'}</button></div>
        </form>
        <section className="card stack">
          <h2>Who can log in</h2>
          <table className="list"><tbody>
            {team.map(t => (
              <tr key={t.user_id}><td><b>{t.full_name || t.email}</b><br /><span className="muted">{t.email}</span></td>
                <td><span className="tag">{t.role === 'owner' ? 'Owner' : 'Staff'}</span>{!t.active && <> <span className="tag lost">No access</span></>}<br /><span className="muted" style={{ fontSize: 12 }}>since {dateTime(t.created_at).split(',')[0]}</span></td></tr>
            ))}
          </tbody></table>
          <p className="muted" style={{ fontSize: 13 }}>Adding team members from here comes with the next tools. For now Bazaarly adds them in the database (see the setup guide).</p>
        </section>
      </div>
      {member?.role === 'owner' && (
        <div id="uploads" style={{ marginTop: 14 }}>
          <SettingsForm groups={[{
            title: 'Photo uploads (Cloudinary)',
            intro: 'Needed to upload photos of our work. In Cloudinary: Settings → Upload → Upload presets → add an “Unsigned” preset. These two names are not secret.',
            fields: [
              { key: 'cloudinary_cloud_name', label: 'Cloud name' },
              { key: 'cloudinary_upload_preset', label: 'Unsigned upload preset name' },
            ],
          }]} />
        </div>
      )}
    </>
  )
}
