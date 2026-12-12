// Website content as stored in the database (tables web_*). Shared by the
// public website and the admin panel.

export type Settings = Record<string, string>

export interface ServiceGroup {
  id: string
  title: string
  tagline: string
  team: 'marketing' | 'technology'
  colour: string
  icon: string
  sort: number
  visible: boolean
}

export interface Service {
  id: string
  group_id: string
  name: string
  description: string
  price_from: number | null
  price_note: string
  coming_soon: boolean
  sort: number
  visible: boolean
  /** detail page: /services/<slug>, shown when page_on */
  slug: string | null
  badge: string
  page_on: boolean
  page_heading: string
  page_intro: string
  page_features: string
  page_steps: string
  page_fine: string
  demo_url: string
}

/** true when the service has its own page on the website */
export const hasPage = (x: Pick<Service, 'page_on' | 'slug'>) => Boolean(x.page_on && x.slug)

/** "Online store" → "online-store" */
export function slugify(v: string): string {
  return String(v || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60)
}

export interface Package {
  id: string
  name: string
  subtitle: string
  kind: 'one_time' | 'monthly'
  price: number | null
  offer_price: number | null
  show_price: boolean
  features: string[]
  highlight: boolean
  sort: number
  visible: boolean
}

export interface Faq {
  id: string
  question: string
  answer: string
  sort: number
  visible: boolean
}

export interface Photo {
  id: string
  image_url: string
  caption: string
  shop_name: string
  link_url: string
  sort: number
  visible: boolean
}

export interface SiteContent {
  settings: Settings
  groups: ServiceGroup[]
  services: Service[]
  packages: Package[]
  faqs: Faq[]
  photos: Photo[]
  /** true when some part could not be read from the database and the starting content was used */
  usedDefaults: boolean
}

/** "Title | description" lines → pairs (used for service page features and steps) */
export function parsePairs(text: string): { title: string; text: string }[] {
  return String(text || '').split('\n').map(l => l.trim()).filter(Boolean).map(l => {
    const i = l.indexOf('|')
    return i < 0 ? { title: l, text: '' } : { title: l.slice(0, i).trim(), text: l.slice(i + 1).trim() }
  })
}

/** 8000 → "₹8,000" (Indian digit grouping) */
export function rupees(n: number | null | undefined): string {
  if (n === null || n === undefined || Number.isNaN(n)) return ''
  return '₹' + Math.round(n).toLocaleString('en-IN')
}

/** "+91 99166 30634" / "9916630634" → "919916630634" for wa.me links; '' if not a valid Indian mobile */
export function waNumber(v: string): string {
  let d = String(v || '').replace(/\D/g, '')
  if (d.length === 10) d = '91' + d
  if (d.length === 11 && d.startsWith('0')) d = '91' + d.slice(1)
  return /^91[6-9]\d{9}$/.test(d) ? d : ''
}

/** "919916630634" → "+91 99166 30634" */
export function prettyPhone(v: string): string {
  const d = waNumber(v)
  return d ? `+91 ${d.slice(2, 7)} ${d.slice(7)}` : String(v || '')
}
