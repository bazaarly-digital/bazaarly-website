import { NextResponse, type NextRequest } from 'next/server'
import { createServerClient, type CookieOptions } from '@supabase/ssr'

// Guards the admin panel. Every /admin page needs a login that is also an
// active team member (table team_members). The public website never runs this.
const OPEN = ['/admin/login', '/admin/reset']

export async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname
  let res = NextResponse.next({ request: req })
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) {
    return OPEN.includes(path) ? res : NextResponse.redirect(new URL('/admin/login?error=setup', req.url))
  }
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: (list: { name: string; value: string; options: CookieOptions }[]) => {
        list.forEach(({ name, value }) => req.cookies.set(name, value))
        res = NextResponse.next({ request: req })
        list.forEach(({ name, value, options }) => res.cookies.set(name, value, options))
      },
    },
  })
  // also refreshes an expiring login
  const { data: { user } } = await supabase.auth.getUser()

  if (OPEN.includes(path)) return res

  if (!user) {
    const to = new URL('/admin/login', req.url)
    if (path !== '/admin') to.searchParams.set('next', path)
    return NextResponse.redirect(to)
  }
  const { data: isTeam, error } = await supabase.rpc('is_team_member')
  if (error || !isTeam) {
    await supabase.auth.signOut()
    const to = NextResponse.redirect(new URL('/admin/login?error=no-access', req.url))
    res.cookies.getAll().forEach(c => to.cookies.set(c))
    return to
  }
  return res
}

export const config = { matcher: ['/admin', '/admin/:path*'] }
