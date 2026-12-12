'use client'
// Copies the starting content (lib/defaults.ts) into the database the first
// time a section is edited, so editing starts from what the website shows.
import { supabaseBrowser } from '@/lib/supabase/browser'
import { NO_PAGE, DEFAULT_GROUPS, DEFAULT_SERVICES, DEFAULT_PACKAGES, DEFAULT_FAQS } from '@/lib/defaults'

export type Section = 'web_service_groups' | 'web_packages' | 'web_faqs' | 'web_photos'

export async function sectionCounts(): Promise<Record<string, number> | null> {
  const { data, error } = await supabaseBrowser().rpc('web_section_counts')
  return error ? null : (data as Record<string, number>)
}

export async function copyStartingContent(section: Section): Promise<string | null> {
  const db = supabaseBrowser()
  const counts = await sectionCounts()
  if (!counts) return 'Could not check the database'
  if ((counts[section] ?? 0) > 0) return null   // already has its own content
  if (section === 'web_service_groups') {
    const { data, error } = await db.from('web_service_groups')
      .insert(DEFAULT_GROUPS.map(({ key: _k, ...g }) => g)).select('id,title')
    if (error) return error.message
    const idByKey: Record<string, string> = {}
    DEFAULT_GROUPS.forEach(g => { idByKey[g.key] = (data as { id: string; title: string }[]).find(x => x.title === g.title)!.id })
    const { error: e2 } = await db.from('web_services').insert(DEFAULT_SERVICES.map(({ group, ...s }) => ({ ...NO_PAGE, ...s, group_id: idByKey[group] })))
    return e2 ? e2.message : null
  }
  if (section === 'web_packages') { const { error } = await db.from('web_packages').insert(DEFAULT_PACKAGES); return error ? error.message : null }
  if (section === 'web_faqs') { const { error } = await db.from('web_faqs').insert(DEFAULT_FAQS); return error ? error.message : null }
  return null
}
