'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { supabaseBrowser } from '@/lib/supabase/browser'
import { NAV } from '@/lib/admin/nav'
import { LOGO } from '@/components/site/art'
import { Icon, MemberCtx, ToastProvider, type Member } from './ui'

// Frame of every admin page: menu on the left (a drawer on phones), top bar,
// and the logged-in member for the pages to use.
export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname()
  const router = useRouter()
  const [member, setMember] = useState<Member | null>(null)
  const [open, setOpen] = useState(false)
  const [newCount, setNewCount] = useState(0)

  useEffect(() => {
    const db = supabaseBrowser()
    ;(async () => {
      const { data: { user } } = await db.auth.getUser()
      if (!user) { router.replace('/admin/login'); return }
      const { data } = await db.from('team_members').select('user_id,email,full_name,role').eq('user_id', user.id).maybeSingle()
      if (!data) { await db.auth.signOut(); router.replace('/admin/login?error=no-access'); return }
      setMember(data as Member)
    })()
  }, [router])

  // number of new enquiries in the menu, refreshed when moving between pages
  useEffect(() => {
    const load = () => supabaseBrowser().from('enquiries').select('id', { count: 'exact', head: true }).eq('status', 'new')
      .then(({ count }) => setNewCount(count || 0))
    load(); setOpen(false)
    window.addEventListener('bz:enquiries', load)
    return () => window.removeEventListener('bz:enquiries', load)
  }, [path])

  const signOut = async () => { await supabaseBrowser().auth.signOut(); router.replace('/admin/login') }
  const isOn = (href: string) => href === '/admin' ? path === '/admin' : path === href || path.startsWith(href + '/')

  return (
    <ToastProvider>
      <MemberCtx.Provider value={member}>
        <div className="adm adm-shell">
          <aside className={`adm-side${open ? ' open' : ''}`} aria-label="Admin menu">
            <Link href="/admin" className="adm-brand">
              <span dangerouslySetInnerHTML={{ __html: LOGO.replace('width="44" height="44"', 'width="36" height="36"') }} style={{ display: 'flex' }} />
              <span><b>Bazaarly</b><small>Admin panel</small></span>
            </Link>
            {NAV.map(sec => (
              <div key={sec.title || 'main'}>
                {sec.title && <p className="adm-sec">{sec.title}</p>}
                {sec.items.filter(i => !i.ownerOnly || member?.role === 'owner').map(i => i.soon
                  ? <span key={i.href} className="adm-link soon" aria-disabled="true"><Icon name={i.icon} />{i.label}<em>coming</em></span>
                  : (
                    <Link key={i.href} href={i.href} className={`adm-link${isOn(i.href) ? ' on' : ''}`} aria-current={isOn(i.href) ? 'page' : undefined}>
                      <Icon name={i.icon} />{i.label}
                      {i.href === '/admin/enquiries' && newCount > 0 && <span className="count">{newCount}</span>}
                    </Link>
                  ))}
              </div>
            ))}
          </aside>
          <div className={`adm-shade${open ? ' open' : ''}`} onClick={() => setOpen(false)} />
          <div className="adm-main">
            <div className="adm-top">
              <button type="button" className="adm-menu" onClick={() => setOpen(true)} aria-label="Open menu">☰ Menu</button>
              <a href="/" target="_blank" rel="noopener" className="btn sec sm">View website ↗</a>
              <div className="who">
                {member ? <>{member.full_name || member.email}<br /><span>{member.role === 'owner' ? 'Owner' : 'Staff'}</span></> : ' '}
              </div>
              <button type="button" className="btn sec sm" onClick={signOut}>Sign out</button>
            </div>
            <main className="adm-page">{member ? children : <p className="muted">Loading…</p>}</main>
          </div>
        </div>
      </MemberCtx.Provider>
    </ToastProvider>
  )
}
