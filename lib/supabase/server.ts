import 'server-only'
import { cookies } from 'next/headers'
import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './env'

/** Supabase on the server acting as the logged-in person (route handlers, server components). */
export function supabaseServer(): SupabaseClient {
  const store = cookies()
  return createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list: { name: string; value: string; options: CookieOptions }[]) => { try { list.forEach(({ name, value, options }) => store.set(name, value, options)) } catch { /* read-only in server components */ } },
    },
  })
}

/** Supabase as a website visitor: can read only public website content. */
export const CONTENT_TAG = 'website-content'

/** Supabase as a website visitor: can read only public website content.
 *  Its reads are tagged so a save in the admin panel can clear them at once (revalidateTag). */
export function supabasePublic(): SupabaseClient {
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (input, init) => fetch(input, { ...init, next: { revalidate: 300, tags: [CONTENT_TAG] } }) },
  })
}

/** Full access, server only. Used for saving enquiries after checking them. */
export function supabaseService(): SupabaseClient | null {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!SUPABASE_URL || !key) return null
  return createClient(SUPABASE_URL, key, { auth: { persistSession: false, autoRefreshToken: false } })
}
