'use client'
import { useCallback, useEffect, useState } from 'react'
import { supabaseBrowser } from '@/lib/supabase/browser'
import ListEditor, { type ListField } from '@/components/admin/ListEditor'
import StartingContent from '@/components/admin/StartingContent'
import { PageHead } from '@/components/admin/ui'
import { GROUP_ICONS } from '@/components/site/art'
import { rupees } from '@/lib/content-types'

const PAIRS_HINT = 'One per line: title | short description'
const ICON_LABELS: Record<string, string> = { store: 'Shop / screen', pin: 'Map pin', chat: 'Chat bubble', whatsapp: 'WhatsApp', bill: 'Bill' }

const GROUP_FIELDS: ListField[] = [
  { key: 'title', label: 'Group name', required: true },
  { key: 'tagline', label: 'Short line under the name' },
  { key: 'team', label: 'Team', type: 'select', options: [{ value: 'marketing', label: 'Marketing team' }, { value: 'technology', label: 'Technology team' }] },
  { key: 'icon', label: 'Icon', type: 'select', options: Object.keys(GROUP_ICONS).map(k => ({ value: k, label: ICON_LABELS[k] || k })) },
  { key: 'colour', label: 'Colour', type: 'colour' },
]
const SERVICE_FIELDS: ListField[] = [
  { key: 'name', label: 'Service name', required: true },
  { key: 'price_from', label: 'Starting price (₹)', type: 'rupees', hint: 'Shown as “From ₹…”. Leave empty for “Price after a free visit”.' },
  { key: 'description', label: 'Description', type: 'textarea' },
  { key: 'price_note', label: 'Next to the price', hint: 'e.g. one-time, / month, per shoot' },
  { key: 'coming_soon', label: 'Show as “Coming soon”', type: 'toggle', hint: 'instead of a price' },
  { key: 'badge', label: 'Small label on the card', hint: 'e.g. New. Leave empty for none.' },
  { key: 'page_h', label: 'Its own page on the website', type: 'heading', hint: 'When switched on, the service card gets a “See details” button that opens this page.' },
  { key: 'page_on', label: 'Show a page for this service', type: 'toggle' },
  { key: 'slug', label: 'Page address', type: 'slug', from: 'name', autoWhen: 'page_on', hint: 'The end of the link, e.g. online-store. Made from the name if left empty.' },
  { key: 'page_heading', label: 'Page heading', wide: true },
  { key: 'page_intro', label: 'Line under the heading', type: 'textarea' },
  { key: 'page_features', label: 'What the shop gets', type: 'textarea', hint: PAIRS_HINT },
  { key: 'page_steps', label: 'How it works (steps)', type: 'textarea', hint: PAIRS_HINT },
  { key: 'page_fine', label: 'Small print under the price', type: 'textarea' },
  { key: 'demo_url', label: 'Demo address', type: 'url', hint: 'When set, the page shows a “See a demo” button. Leave empty until a demo is ready.' },
]

interface G { id: string; title: string; visible: boolean }

function Groups() {
  const [groups, setGroups] = useState<G[]>([])
  const load = useCallback(async () => {
    const { data } = await supabaseBrowser().from('web_service_groups').select('id,title,visible').order('sort')
    setGroups((data as G[]) || [])
  }, [])
  useEffect(() => { load() }, [load])
  return (
    <div className="stack">
      <section className="card">
        <h2 style={{ marginBottom: 10 }}>Groups</h2>
        <ListEditor table="web_service_groups" noun="group" fields={GROUP_FIELDS} compact
          titleOf={r => String(r.title)} subtitleOf={r => (r.team === 'marketing' ? 'Marketing' : 'Technology')}
          newRow={{ title: '', tagline: '', team: 'technology', icon: 'store', colour: '#0e5e63' }} onChange={load} />
      </section>
      {groups.map(g => (
        <section className="card" key={g.id}>
          <h2 style={{ marginBottom: 10 }}>{g.title} {!g.visible && <span className="tag hidden">Group hidden</span>}</h2>
          <ListEditor table="web_services" noun="service" fields={SERVICE_FIELDS} compact where={{ column: 'group_id', value: g.id }}
            titleOf={r => String(r.name)}
            subtitleOf={r => (r.page_on && r.slug ? `Page: /services/${r.slug} · ` : '') + (r.coming_soon ? 'Coming soon' : r.price_from !== null ? `From ${rupees(r.price_from as number)} ${r.price_note || ''}` : 'Price after a free visit')}
            newRow={{ group_id: g.id, name: '', description: '', price_from: null, price_note: 'one-time', coming_soon: false, badge: '', page_on: false, slug: null }} />
        </section>
      ))}
    </div>
  )
}

export default function ServicesPage() {
  return (
    <>
      <PageHead title="Services & prices" intro="The services list on the website, in groups. Use Hide to take something off the website without deleting it." />
      <StartingContent section="web_service_groups" noun="services"><Groups /></StartingContent>
    </>
  )
}
