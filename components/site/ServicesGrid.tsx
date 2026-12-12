'use client'
import { useState } from 'react'
import type { ServiceGroup, Service } from '@/lib/content-types'
import { rupees, hasPage } from '@/lib/content-types'
import { GROUP_ICONS } from './art'

type Filter = 'all' | 'marketing' | 'technology'

export default function ServicesGrid({ groups, services }: { groups: ServiceGroup[]; services: Service[] }) {
  const [f, setF] = useState<Filter>('all')
  const count = services.length
  const shown = groups.filter(g => f === 'all' || g.team === f)
  const ask = (text: string) => window.dispatchEvent(new CustomEvent('bz:message', { detail: text }))
  return (
    <>
      <div className="filters" role="group" aria-label="Filter services">
        {([['all', `All ${count} services`], ['marketing', 'Marketing team'], ['technology', 'Technology team']] as [Filter, string][]).map(([k, label]) => (
          <button key={k} type="button" className={f === k ? 'on' : ''} aria-pressed={f === k} onClick={() => setF(k)}>{label}</button>
        ))}
      </div>
      <div className="groups">
        {shown.map((g, i) => (
          <article className="grp" key={g.id} data-reveal style={{ ['--c' as string]: g.colour, ['--i' as string]: i % 3 }}>
            <header>
              <svg width="44" height="44" viewBox="0 0 24 24" aria-hidden="true">
                <rect width="24" height="24" rx="7" fill={g.colour} />
                <path className="draw" pathLength={1} d={GROUP_ICONS[g.icon] || GROUP_ICONS.store} fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" transform="translate(3 3) scale(.75)" />
              </svg>
              <div><span className="team-tag">{g.team === 'marketing' ? 'Marketing team' : 'Technology team'}</span><h3>{g.title}</h3><p>{g.tagline}</p></div>
            </header>
            <ul>
              {services.filter(x => x.group_id === g.id).map(x => (
                <li key={x.id} className={hasPage(x) ? 'has-page' : undefined}>
                  <b>{x.name}{x.badge.trim() && <span className="badge">{x.badge}</span>}</b><span>{x.description}</span>
                  <em className="from">
                    {x.coming_soon
                      ? <><span className="soon" style={{ background: 'var(--g)', borderRadius: 6, padding: '0 7px', fontWeight: 700, fontSize: 13 }}>Coming soon</span> {x.price_note}</>
                      : x.price_from !== null ? <>From <strong>{rupees(x.price_from)}</strong> {x.price_note}</> : 'Price after a free visit'}
                  </em>
                  {hasPage(x) && <a className="more" href={`/services/${x.slug}`}>See details →</a>}
                </li>
              ))}
            </ul>
            <a href="#contact" className="ask" onClick={() => ask(`I am interested in: ${g.title}`)}>Ask about {g.title.toLowerCase()} →</a>
          </article>
        ))}
      </div>
    </>
  )
}
