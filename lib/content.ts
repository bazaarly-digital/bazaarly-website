import 'server-only'
import { supabasePublic } from './supabase/server'
import { supabaseConfigured } from './supabase/env'
import type { SiteContent, ServiceGroup, Service, Package, Faq, Photo, Settings } from './content-types'
import { NO_PAGE, DEFAULT_SETTINGS, DEFAULT_GROUPS, DEFAULT_SERVICES, DEFAULT_PACKAGES, DEFAULT_FAQS, DEFAULT_PHOTOS } from './defaults'

/** Starting content with made-up ids, in the same shape as the database rows */
export function defaultContent(): Omit<SiteContent, 'usedDefaults' | 'settings'> {
  const groups: ServiceGroup[] = DEFAULT_GROUPS.map(({ key, ...g }) => ({ ...g, id: `default-${key}` }))
  const services: Service[] = DEFAULT_SERVICES.map(({ group, ...s }, i) => ({ ...NO_PAGE, ...s, id: `default-s${i}`, group_id: `default-${group}` }))
  const packages: Package[] = DEFAULT_PACKAGES.map((p, i) => ({ ...p, id: `default-p${i}` }))
  const faqs: Faq[] = DEFAULT_FAQS.map((f, i) => ({ ...f, id: `default-f${i}` }))
  const photos: Photo[] = DEFAULT_PHOTOS.map((p, i) => ({ ...p, id: `default-ph${i}` }))
  return { groups, services, packages, faqs, photos }
}

const bySort = <T extends { sort: number }>(a: T, b: T) => a.sort - b.sort

/**
 * Everything the public website shows. Each part comes from the database;
 * a part that is empty there, or cannot be read, uses the starting content,
 * so the website never breaks.
 */
export async function loadContent(): Promise<SiteContent> {
  const d = defaultContent()
  if (!supabaseConfigured) return { settings: { ...DEFAULT_SETTINGS }, ...d, usedDefaults: true }
  const db = supabasePublic()
  const [st, gr, sv, pk, fq, ph, counts] = await Promise.all([
    db.from('web_settings').select('key,value'),
    db.from('web_service_groups').select('*').order('sort'),
    db.from('web_services').select('*').order('sort'),
    db.from('web_packages').select('*').order('sort'),
    db.from('web_faqs').select('*').order('sort'),
    db.from('web_photos').select('*').order('sort'),
    // has a section ever been saved? (hidden rows count too, so hiding everything is respected)
    db.rpc('web_section_counts'),
  ])
  let usedDefaults = false
  const settings: Settings = { ...DEFAULT_SETTINGS }
  if (st.error) usedDefaults = true
  else for (const r of st.data as { key: string; value: string }[]) if (r.key in DEFAULT_SETTINGS) settings[r.key] = r.value ?? ''

  const c = (counts.data || {}) as Record<string, number>
  const pick = <T,>(res: { data: unknown; error: unknown }, table: string, fallback: T[]): T[] => {
    if (res.error || counts.error) { usedDefaults = true; return fallback }
    return (c[table] ?? 0) > 0 ? (res.data as T[]) : fallback
  }
  const groups = pick<ServiceGroup>(gr, 'web_service_groups', d.groups)
  // services follow their groups: starting services only with starting groups
  const services = groups === d.groups ? d.services : pick<Service>(sv, 'web_services', [])
  return {
    settings,
    groups: groups.slice().sort(bySort),
    services: services.slice().sort(bySort),
    packages: pick<Package>(pk, 'web_packages', d.packages).slice().sort(bySort),
    faqs: pick<Faq>(fq, 'web_faqs', d.faqs).slice().sort(bySort),
    photos: pick<Photo>(ph, 'web_photos', d.photos).slice().sort(bySort),
    usedDefaults,
  }
}
