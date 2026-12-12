import { NextResponse } from 'next/server'
import { revalidatePath, revalidateTag } from 'next/cache'
import { supabaseServer, CONTENT_TAG } from '@/lib/supabase/server'

// Called by the admin panel after a save, so the website shows the change at once.
export async function POST() {
  const db = supabaseServer()
  const { data: { user } } = await db.auth.getUser()
  if (!user) return NextResponse.json({ ok: false }, { status: 401 })
  const { data: isTeam } = await db.rpc('is_team_member')
  if (!isTeam) return NextResponse.json({ ok: false }, { status: 403 })
  revalidateTag(CONTENT_TAG)
  revalidatePath('/', 'layout')   // the home page and every service page
  return NextResponse.json({ ok: true })
}
