import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { loadContent } from '@/lib/content'
import { hasPage, parsePairs, rupees } from '@/lib/content-types'
import QuoteLink from '@/components/site/QuoteLink'
import Motion from '@/components/site/Motion'
import { Notice, Nav, Contact, Footer } from '@/components/site/Chrome'
import '../../site.css'

// A service's own page, e.g. /services/online-store. Switched on and edited
// in the admin panel (Services & prices). Rebuilt like the home page.
export const revalidate = 300
export const dynamicParams = true

async function find(slug: string) {
  const c = await loadContent()
  const groupOn = new Set(c.groups.filter(g => g.visible).map(g => g.id))
  const x = c.services.find(s => s.slug === slug && s.visible && hasPage(s) && groupOn.has(s.group_id))
  return { c, x }
}

export async function generateStaticParams() {
  const c = await loadContent()
  return c.services.filter(s => s.visible && hasPage(s)).map(s => ({ slug: s.slug as string }))
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const { x } = await find(params.slug)
  if (!x) return {}
  const title = `${x.name} · Bazaarly Digital Technology`
  const description = (x.page_intro || x.description).slice(0, 160)
  return { title, description, alternates: { canonical: `/services/${x.slug}` }, openGraph: { title, description } }
}

export default async function ServicePage({ params }: { params: { slug: string } }) {
  const { c, x } = await find(params.slug)
  if (!x) notFound()
  const features = parsePairs(x.page_features)
  const steps = parsePairs(x.page_steps)
  const demo = /^https:\/\//i.test(x.demo_url.trim()) ? x.demo_url.trim() : ''
  const group = c.groups.find(g => g.id === x.group_id)

  return (
    <>
      <Motion />
      <Notice c={c} />
      <Nav />

      <section className="band store svc-page">
        <div className="wrap">
          <p className="crumbs"><a href="/">Home</a> › <a href="/#services">Services</a>{group && <> › {group.title}</>} › {x.name}</p>
          <div className="store-top svc-grid">
            <div className="svc-head">
              {x.badge.trim() && <span className="pill" style={{ color: '#2a1608', background: 'var(--g)' }}>{x.badge}</span>}
              <h1 style={{ fontSize: 'clamp(34px,4.6vw,54px)', lineHeight: 1.08, margin: '10px 0 6px' }}>{x.page_heading || x.name}</h1>
              <p className="lead">{x.page_intro || x.description}</p>
            </div>
            {features.length > 0 && (
              <div className="feats svc-feats">
                {features.map((f, i) => <div className="feat" key={f.title} data-reveal style={{ ['--i' as string]: i % 2 }}><b>{f.title}</b>{f.text && <span>{f.text}</span>}</div>)}
              </div>
            )}
            <aside className="pricecard svc-price" aria-label={`${x.name} price`}>
              <p className="small">{x.name}</p>
              {x.coming_soon
                ? <p className="amount"><b style={{ fontSize: 34 }}>Coming soon</b></p>
                : x.price_from !== null
                  ? <p className="amount"><small>From</small><b>{rupees(x.price_from)}</b><small>{x.price_note}</small></p>
                  : <p className="amount"><b style={{ fontSize: 34 }}>Price after a free visit</b></p>}
              <div className="cta">
                <QuoteLink className="btn gold" need={x.name}>Get a free quote</QuoteLink>
                {demo && <a className="btn ghost" href={demo} target="_blank" rel="noopener">See a demo</a>}
              </div>
              {x.page_fine.trim() && <p className="fine">{x.page_fine}</p>}
            </aside>
          </div>
          {steps.length > 0 && <>
            <h2 className="sub" style={{ fontSize: 28, marginTop: 46 }}>How it works</h2>
            <div className="steps">
              {steps.map((st, i) => <div className="step" key={st.title} data-reveal style={{ ['--i' as string]: i }}><h3>{st.title}</h3><p>{st.text}</p></div>)}
            </div>
          </>}
          <p style={{ marginTop: 30 }}><a className="btn" href="/#services">← See all our services</a></p>
        </div>
      </section>

      <Contact c={c} first={x.name} />
      <Footer c={c} />
    </>
  )
}
