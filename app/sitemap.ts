import type { MetadataRoute } from 'next'
import { loadContent } from '@/lib/content'
import { hasPage } from '@/lib/content-types'

import { SITE_URL as SITE } from '@/lib/site-url'
export const revalidate = 3600

// Home page plus every service page that is switched on.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const c = await loadContent()
  const groupOn = new Set(c.groups.filter(g => g.visible).map(g => g.id))
  const pages = c.services.filter(s => s.visible && hasPage(s) && groupOn.has(s.group_id)).map(s => ({ url: `${SITE}/services/${s.slug}`, changeFrequency: 'monthly' as const, priority: 0.8 }))
  return [{ url: `${SITE}/`, changeFrequency: 'weekly', priority: 1 }, ...pages]
}
