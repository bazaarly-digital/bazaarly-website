// Parts every public page shares: notice bar, top menu, contact section,
// footer and the WhatsApp button. Links use "/#…" so they work from any page.
import type { SiteContent } from '@/lib/content-types'
import { hasPage, waNumber, prettyPhone } from '@/lib/content-types'
import { LOGO, WHATSAPP_ICON } from './art'
import EnquiryForm from './EnquiryForm'

/** Choices in "What do you need?": services with their own page, packages, then the rest. `first` goes on top. */
export function needsList(c: SiteContent, first?: string): string[] {
  const list = [
    ...c.services.filter(x => x.visible && hasPage(x)).map(x => x.name),
    ...c.packages.filter(p => p.visible).map(p => `${p.name} package`),
    'Billing software',
    'Something else / not sure',
  ]
  const uniq = Array.from(new Set(list))
  return first && uniq.includes(first) ? [first, ...uniq.filter(x => x !== first)] : uniq
}

export function Notice({ c }: { c: SiteContent }) {
  return c.settings.site_notice.trim() ? <div className="draft">{c.settings.site_notice}</div> : null
}

export function Nav() {
  return (
    <nav>
      <div className="wrap">
        <a className="brand" href="/" aria-label="Bazaarly home">
          <span dangerouslySetInnerHTML={{ __html: LOGO }} style={{ display: 'flex' }} />
          <span><b>Bazaarly</b><small>Digital Technology</small></span>
        </a>
        <div className="links">
          <a href="/#services">Services</a><a href="/#packages">Packages</a><a href="/#how">How we work</a><a href="/#faq">FAQ</a>
        </div>
        <a className="btn gold" href="#contact">Free quote</a>
      </div>
    </nav>
  )
}

export function Contact({ c, first }: { c: SiteContent; first?: string }) {
  const s = c.settings
  const wa = waNumber(s.contact_whatsapp) || waNumber(s.contact_phone)
  const phoneDigits = waNumber(s.contact_phone)
  return (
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
        <EnquiryForm needs={needsList(c, first)} whatsapp={wa} />
      </div>
    </section>
  )
}

export function Footer({ c }: { c: SiteContent }) {
  const s = c.settings
  const wa = waNumber(s.contact_whatsapp) || waNumber(s.contact_phone)
  return (
    <>
      <footer>
        <div className="wrap">
          <a className="brand" href="/">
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
