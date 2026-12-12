'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabaseBrowser } from '@/lib/supabase/browser'
import { PageHead, dateTime, useMember } from '@/components/admin/ui'

interface Recent { id: string; created_at: string; name: string; shop_name: string; need: string; status: string }
interface Activity { id: number; at: string; user_email: string | null; action: string; entity: string; summary: string | null }

const ENTITY: Record<string, string> = {
  web_settings: 'Website setting', web_service_groups: 'Service group', web_services: 'Service', web_packages: 'Package',
  web_faqs: 'Question', web_photos: 'Photo', enquiries: 'Enquiry',
}
const ACTION: Record<string, string> = { insert: 'added', update: 'changed', delete: 'deleted' }

export default function Dashboard() {
  const member = useMember()
  const [stats, setStats] = useState<{ newCount: number; month: number; won: number; total: number } | null>(null)
  const [recent, setRecent] = useState<Recent[]>([])
  const [activity, setActivity] = useState<Activity[]>([])

  useEffect(() => {
    const db = supabaseBrowser()
    const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0)
    Promise.all([
      db.from('enquiries').select('id', { count: 'exact', head: true }).eq('status', 'new'),
      db.from('enquiries').select('id', { count: 'exact', head: true }).gte('created_at', monthStart.toISOString()),
      db.from('enquiries').select('id', { count: 'exact', head: true }).eq('status', 'won'),
      db.from('enquiries').select('id', { count: 'exact', head: true }),
      db.from('enquiries').select('id,created_at,name,shop_name,need,status').order('created_at', { ascending: false }).limit(5),
      db.from('activity_log').select('id,at,user_email,action,entity,summary').neq('entity', 'enquiries').order('at', { ascending: false }).limit(8),
    ]).then(([a, b, c, d, e, f]) => {
      setStats({ newCount: a.count || 0, month: b.count || 0, won: c.count || 0, total: d.count || 0 })
      setRecent((e.data as Recent[]) || [])
      setActivity((f.data as Activity[]) || [])
    })
  }, [])

  return (
    <>
      <PageHead title={`Namaskara${member?.full_name ? ', ' + member.full_name.split(' ')[0] : ''}`} intro="Your website and enquiries at a glance." />
      <div className="grid4" style={{ marginBottom: 14 }}>
        <Link href="/admin/enquiries" className="stat" style={{ textDecoration: 'none' }}><b>{stats?.newCount ?? '–'}</b><span>New enquiries to call</span></Link>
        <div className="stat"><b>{stats?.month ?? '–'}</b><span>Enquiries this month</span></div>
        <div className="stat"><b>{stats?.won ?? '–'}</b><span>Won</span></div>
        <div className="stat"><b>{stats?.total ?? '–'}</b><span>All enquiries</span></div>
      </div>
      <div className="grid2">
        <section className="card stack">
          <div className="row"><h2>Latest enquiries</h2><Link href="/admin/enquiries" className="btn link" style={{ marginLeft: 'auto' }}>See all</Link></div>
          {recent.length === 0 ? <p className="muted">No enquiries yet. They appear here when someone sends the form on the website.</p> : (
            <table className="list"><tbody>
              {recent.map(r => (
                <tr key={r.id}><td><b>{r.name}</b><br /><span className="muted">{r.shop_name}{r.need && ` · ${r.need}`}</span></td>
                  <td style={{ whiteSpace: 'nowrap' }}><span className={`tag ${r.status}`}>{r.status}</span><br /><span className="muted" style={{ fontSize: 12 }}>{dateTime(r.created_at)}</span></td></tr>
              ))}
            </tbody></table>
          )}
        </section>
        <section className="card stack">
          <h2>Recent website changes</h2>
          {activity.length === 0 ? <p className="muted">No changes yet.</p> : (
            <table className="list"><tbody>
              {activity.map(a => (
                <tr key={a.id}><td>{ENTITY[a.entity] || a.entity} {a.summary ? <b>“{a.summary}”</b> : ''} {ACTION[a.action] || a.action}<br />
                  <span className="muted" style={{ fontSize: 12 }}>{dateTime(a.at)}{a.user_email && ` · ${a.user_email}`}</span></td></tr>
              ))}
            </tbody></table>
          )}
        </section>
      </div>
      <section className="card" style={{ marginTop: 14 }}>
        <h2 style={{ marginBottom: 8 }}>Coming next</h2>
        <p className="muted">Client shops: pause, continue and payment notices for each shop, their change requests, and features per shop. They will appear in the menu under Clients.</p>
      </section>
    </>
  )
}
