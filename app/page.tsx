import { loadContent } from '@/lib/content'
import { parsePairs, rupees, waNumber, prettyPhone } from '@/lib/content-types'
import { HERO_ART, LOGO, WHATSAPP_ICON } from '@/components/site/art'
import ServicesGrid from '@/components/site/ServicesGrid'
import EnquiryForm from '@/components/site/EnquiryForm'
import QuoteLink from '@/components/site/QuoteLink'
import './site.css'

// Rebuilt at most every 5 minutes; the admin panel also refreshes it right after each save.
export const revalidate = 300

const STRIP = [
  ['We visit your shop', 'No need to come to an office'],
  ['One team for everything', 'Marketing and technology together'],
  ['Fixed prices', 'Know the cost before we start'],
  ['No lock-in', 'Monthly plans, stop any time'],
]
const HOW = [
  ['We visit you', 'Call or WhatsApp us. We come to your shop at a time that suits you.'],
  ['We understand', 'We look at how you sell today and where customers are being missed.'],
  ['We suggest', 'A clear plan with a fixed price. Only what is worth paying for.'],
  ['We set it up', 'We build it, train you and your staff, and hand everything over to you.'],
  ['We stay with you', 'Our work does not end at setup. Regular check-ins, quick changes and help whenever you call.'],
]
const REASONS = [
  ['We come to you', 'You run a shop, you cannot leave it for meetings. We visit you at a time that suits you, see how you sell, and take the photos ourselves.'],
  ['One team, one phone number', 'Google, WhatsApp, social media, website and software all from one place. No chasing five different people when something breaks.'],
  ['Clear price, no surprises', 'You get a fixed price for exactly what you need before any work starts. We will tell you honestly if you do not need something.'],
  ['We stay after the job', 'Same contact person after setup. Regular check-ins, small changes when you need them, and help on call and WhatsApp.'],
]

const Y = '✓', N = '✗'
type Cell = string | { mark: string; text: string }
function cell(v: Cell) {
  if (typeof v === 'string') return v
  return <><span className={v.mark === Y ? 'y' : 'n'}>{v.mark}</span>{v.text ? ' ' + v.text : ''}</>
}

export default async function Home() {
  const c = await loadContent()
  const s = c.settings
  const wa = waNumber(s.contact_whatsapp) || waNumber(s.contact_phone)
  const phoneDigits = waNumber(s.contact_phone)
  const features = parsePairs(s.store_features)
  const steps = parsePairs(s.store_steps)
  const ticks = s.hero_ticks.split('\n').map(x => x.trim()).filter(Boolean)
  const storePrice = Number(s.store_price_from)
  const demo = /^https:\/\//i.test(s.demo_store_url.trim()) ? s.demo_store_url.trim() : ''
  const photos = c.photos.filter(p => p.visible)
  // Bazaarly prices in the comparison come from the services list, so they always match it
  const svc = (name: string) => c.services.find(x => x.visible && x.name.toLowerCase() === name.toLowerCase())
  const fromText = (name: string, suffix: string, fallback: string) => {
    const x = svc(name)
    return x && x.price_from !== null ? `From ${rupees(x.price_from)}${suffix}` : fallback
  }
  const compare: (Cell[] | [string])[] = [
    ['Cost'],
    ['Business website', '₹25,000 to ₹1,00,000', '₹7,500 to ₹20,000', fromText('Business website', ', domain and hosting free for year one', 'Price after a free visit')],
    ['Social media management', '₹15,000 to ₹50,000 a month', '₹5,000 to ₹15,000 a month', fromText('Social media management', ' a month', 'Price after a free visit')],
    ['Google Maps listing', '₹3,000 to ₹10,000 a month', 'About ₹2,500 to ₹4,000', fromText('Google Maps listing', ' one-time', 'Price after a free visit').replace('From ', '')],
    ['When you learn the price', 'After several meetings', 'Varies', 'Clear price after one free visit'],
    ['Service'],
    ['Visits your shop', { mark: N, text: 'You go to them' }, 'Sometimes', { mark: Y, text: 'Free visit, at your time' }],
    ['Marketing and software from one team', 'Yes, at high cost', { mark: N, text: 'Usually one skill' }, { mark: Y, text: 'All our services, one contact' }],
    ['Built for small shops', { mark: N, text: 'Mostly big brands' }, { mark: Y, text: '' }, { mark: Y, text: 'Made for small and local shops' }],
    ['Training for you and your staff', 'Extra cost', 'Rarely', { mark: Y, text: 'Included' }],
    ['Commitment'],
    ['Support after the work is done', 'Extra cost', 'Not always', { mark: Y, text: 'Same contact, regular check-ins' }],
    ['Contract', 'Often 6 to 12 months', 'Varies', { mark: Y, text: 'No lock-in, stop any month' }],
  ]
  const needs = [
    'Online store',
    ...c.packages.filter(p => p.visible).map(p => `${p.name} package`),
    'Billing software',
    'Something else / not sure',
  ]

  return (
    <>
      {s.site_notice.trim() && <div className="draft">{s.site_notice}</div>}

      <nav>
        <div className="wrap">
          <a className="brand" href="#top" aria-label="Bazaarly home">
            <span dangerouslySetInnerHTML={{ __html: LOGO }} style={{ display: 'flex' }} />
            <span><b>Bazaarly</b><small>Digital Technology</small></span>
          </a>
          <div className="links">
            <a href="#store">Online store</a><a href="#services">Services</a><a href="#packages">Packages</a><a href="#how">How we work</a><a href="#faq">FAQ</a>
          </div>
          <a className="btn gold" href="#contact">Free quote</a>
        </div>
      </nav>

      <header className="hero" id="top">
        <div className="wrap">
          <div>
            {s.hero_pill.trim() && <span className="pill">{s.hero_pill}</span>}
            <h1>{s.hero_heading} {s.hero_heading_highlight && <span>{s.hero_heading_highlight}</span>}</h1>
            <p className="lead">{s.hero_lead}</p>
            <div className="cta">
              {demo
                ? <a className="btn gold" href={demo} target="_blank" rel="noopener">See a demo store</a>
                : <a className="btn gold" href="#store">See what your store gets</a>}
              <QuoteLink className="btn ghost" need="Online store">Get a free quote</QuoteLink>
            </div>
            {ticks.length > 0 && <ul className="ticks">{ticks.map(t => <li key={t}>{t}</li>)}</ul>}
          </div>
          <div className="art" aria-hidden="true" dangerouslySetInnerHTML={{ __html: HERO_ART }} />
        </div>
      </header>

      <div className="strip">
        <div className="wrap">
          {STRIP.map(([a, b]) => (
            <div key={a}>
              <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="14" fill="#6b1230" /><path d="M9 15.5l4 4 8-8" fill="none" stroke="#d4a017" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
              <span>{a}<br /><small style={{ fontWeight: 500 }}>{b}</small></span>
            </div>
          ))}
        </div>
      </div>

      <section className="band store" id="store">
        <div className="wrap">
          <div className="store-top">
            <div>
              <h2>{s.store_heading}</h2>
              <p className="lead">{s.store_lead}</p>
              <div className="feats">
                {features.map(f => <div className="feat" key={f.title}><b>{f.title}</b>{f.text && <span>{f.text}</span>}</div>)}
              </div>
            </div>
            <aside className="pricecard" aria-label="Online store price">
              <p className="small">Online store</p>
              {storePrice > 0
                ? <p className="amount"><small>From</small><b>{rupees(storePrice)}</b><small>{s.store_price_note}</small></p>
                : <p className="amount"><b style={{ fontSize: 34 }}>Price after a free visit</b></p>}
              <div className="cta">
                <QuoteLink className="btn gold" need="Online store">Get a free quote</QuoteLink>
                {demo && <a className="btn ghost" href={demo} target="_blank" rel="noopener">See a demo store</a>}
              </div>
              {s.store_price_fine.trim() && <p className="fine">{s.store_price_fine}</p>}
            </aside>
          </div>
          {steps.length > 0 && <>
            <h3 className="sub">How it works</h3>
            <div className="steps">
              {steps.map(st => <div className="step" key={st.title}><h3>{st.title}</h3><p>{st.text}</p></div>)}
            </div>
          </>}
        </div>
      </section>

      {photos.length > 0 && (
        <section className="band work" id="work">
          <div className="wrap">
            <h2>Our work</h2>
            <p className="lead">Shops we have helped get online.</p>
            <div className="work-grid">
              {photos.map(p => (
                <figure key={p.id}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.image_url} alt={p.caption || p.shop_name || 'Our work'} loading="lazy" />
                  {(p.shop_name || p.caption || p.link_url) && (
                    <figcaption>
                      {p.shop_name && <b>{p.shop_name}</b>}
                      {p.caption}
                      {p.link_url && <> · <a href={p.link_url} target="_blank" rel="noopener">Visit</a></>}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="band svc" id="services">
        <div className="wrap">
          <h2>All our services. One team you can call.</h2>
          <p className="lead">Need just one thing? Pick it below and see where prices start. Need more? Our packages cost less than buying services one by one.</p>
          <ServicesGrid groups={c.groups.filter(g => g.visible)} services={c.services.filter(x => x.visible)} />
          <p className="svcnote">Starting prices for single services. We confirm the exact price after a free visit, before any work begins. Prices exclude GST if applicable.</p>
        </div>
      </section>

      <section className="band" id="how">
        <div className="wrap">
          <h2>How we work</h2>
          <p className="lead">No jargon and no surprise bills. And unlike many agencies, we do not disappear once the job is done.</p>
          <div className="promise">
            <svg width="46" height="46" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l8 3v6c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5z" fill="#d4a017" /><path d="M8 12l3 3 5-6" fill="none" stroke="#6b1230" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <div><b>Our after-service promise</b><span>Once your work is live, you keep the same Bazaarly contact. We check in regularly, make small changes when you need them and answer your calls and WhatsApp messages. You are our client for the long run, not for one bill.</span></div>
          </div>
          <div className="steps">{HOW.map(([h, p]) => <div className="step" key={h}><h3>{h}</h3><p>{p}</p></div>)}</div>
        </div>
      </section>

      <section className="band" id="packages">
        <div className="wrap">
          <div className="head">
            <div><h2>Easy ways to start</h2><p className="lead">Tell us which one sounds right. We visit your shop, understand your needs and give you a clear price before any work begins.</p></div>
            {s.offer_text.trim() && <div className="offer"><b>Launch offer:</b> {s.offer_text}</div>}
          </div>
          <div className="plans">
            {c.packages.filter(p => p.visible).map(p => (
              <div className={`plan${p.highlight ? ' best' : ''}`} key={p.id}>
                {p.highlight && <span className="tagb">Best value</span>}
                <h3>{p.name}</h3><p className="for">{p.subtitle}</p>
                <p className="kind">{p.kind === 'monthly' ? 'Monthly plan' : 'One-time setup'}</p>
                {p.show_price && (p.offer_price ?? p.price) !== null && (
                  <p className="price">
                    <b>{rupees(p.offer_price ?? p.price)}</b>
                    {p.offer_price !== null && p.price !== null && p.price > p.offer_price && <s>{rupees(p.price)}</s>}
                    <small>{p.kind === 'monthly' ? '/ month' : 'one-time'}</small>
                  </p>
                )}
                <ul>{p.features.map(f => <li key={f}>{f}</li>)}</ul>
                <QuoteLink className={`btn ${p.highlight ? 'gold' : ''}`} need={`${p.name} package`}>Get a free quote</QuoteLink>
              </div>
            ))}
          </div>
          <p className="fine">Not sure which one fits? Choose “Something else / not sure” in the form below and we will suggest the right start for your shop.</p>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>Why shops choose Bazaarly</h2>
          <p className="lead">Most small shops have been let down before: a website nobody updates, a page set up and forgotten, a vendor who stops picking up the phone. We built Bazaarly to fix exactly that.</p>
          <div className="reasons">{REASONS.map(([h, p], k) => <div className="rs" key={h}><span>{k + 1}</span><h3>{h}</h3><p>{p}</p></div>)}</div>
          <div className="why">
            <div>
              <h3 style={{ fontSize: 28 }}>How we compare</h3>
              <p className="lead">You have three choices when you want your shop online. Here is an honest look at cost, service and commitment.</p>
              <p className="cmpnote">Agency and freelancer figures are approximate ranges from published Indian price guides and listings, 2026. Bazaarly prices are starting prices.</p>
              <div className="cta"><QuoteLink className="btn dark" need="">Get a free quote</QuoteLink></div>
            </div>
            <div className="cmp scroll" style={{ overflowX: 'auto' }}>
              <table>
                <thead><tr><th></th><th>Big agency</th><th>Freelancer</th><th className="us">Bazaarly</th></tr></thead>
                <tbody>
                  {compare.map((r, i) => r.length === 1
                    ? <tr className="grp-row" key={i}><th colSpan={4}>{cell(r[0])}</th></tr>
                    : <tr key={i}><th>{cell(r[0])}</th><td>{cell(r[1])}</td><td>{cell(r[2])}</td><td className="us">{cell(r[3])}</td></tr>)}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      <section className="band svc" id="faq">
        <div className="wrap">
          <h2>Questions shop owners ask</h2>
          <div className="faq">
            {c.faqs.filter(f => f.visible).map(f => <details key={f.id}><summary>{f.question}</summary><p>{f.answer}</p></details>)}
          </div>
        </div>
      </section>

      <section className="band contact" id="contact">
        <div className="wrap">
          <div>
            <h2>Get a free quote</h2>
            <p className="lead">Tell us about your shop. We will visit, understand what you need, and suggest only what is worth paying for.</p>
            <div className="info">
              {phoneDigits && <div><i>☎</i><span>Phone and WhatsApp: <a href={`tel:+${phoneDigits}`}>{prettyPhone(s.contact_phone)}</a></span></div>}
              {s.contact_email.trim() && <div><i>@</i><span>Email: <a href={`mailto:${s.contact_email.trim()}`}>{s.contact_email.trim()}</a></span></div>}
              {s.contact_address.trim() && <div><i>⌂</i><span>{s.contact_address}</span></div>}
              {s.contact_hours.trim() && <div><i>◷</i><span>{s.contact_hours}</span></div>}
            </div>
          </div>
          <EnquiryForm needs={needs} whatsapp={wa} />
        </div>
      </section>

      <footer>
        <div className="wrap">
          <a className="brand" href="#top">
            <span dangerouslySetInnerHTML={{ __html: LOGO }} style={{ display: 'flex' }} />
            <span><b>Bazaarly</b><small>One-stop solution for all your business needs</small></span>
          </a>
          <p>© {new Date().getFullYear()} Bazaarly Digital Technology · {s.contact_address || 'Bengaluru'}</p>
        </div>
      </footer>

      {wa && <a className="wa" href={`https://wa.me/${wa}`} target="_blank" rel="noopener" aria-label="Contact us on WhatsApp" dangerouslySetInnerHTML={{ __html: WHATSAPP_ICON }} />}
    </>
  )
}
