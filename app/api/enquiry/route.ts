import { NextResponse } from 'next/server'
import { supabaseService } from '@/lib/supabase/server'
import { checkEnquiry } from '@/lib/enquiry'

// Saves a website enquiry for admin → Enquiries.
// Protection against spam: a hidden box robots fill in, a per-visitor limit,
// and at most 3 enquiries per mobile number in 10 minutes.
const hits = new Map<string, { n: number; until: number }>()
const WINDOW = 10 * 60 * 1000, PER_VISITOR = 5

function limited(ip: string): boolean {
  const now = Date.now()
  const h = hits.get(ip)
  if (!h || now > h.until) { hits.set(ip, { n: 1, until: now + WINDOW }); return false }
  h.n++
  return h.n > PER_VISITOR
}

export async function POST(req: Request) {
  let body: Record<string, unknown>
  try { body = await req.json() } catch { return NextResponse.json({ ok: false, error: 'Bad request' }, { status: 400 }) }
  if (typeof body !== 'object' || body === null) return NextResponse.json({ ok: false, error: 'Bad request' }, { status: 400 })

  // robot filled the hidden box: pretend all is well, save nothing
  if (String(body.company ?? '').trim()) return NextResponse.json({ ok: true })

  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown'
  if (limited(ip)) return NextResponse.json({ ok: false, error: 'Too many enquiries. Please call or WhatsApp us.' }, { status: 429 })

  const { value, errors } = checkEnquiry(body)
  if (Object.keys(errors).length) return NextResponse.json({ ok: false, errors }, { status: 400 })

  const db = supabaseService()
  if (!db) return NextResponse.json({ ok: false, error: 'Enquiries are not set up yet' }, { status: 503 })

  const since = new Date(Date.now() - WINDOW).toISOString()
  const { count } = await db.from('enquiries').select('id', { count: 'exact', head: true }).eq('phone', value.phone).gte('created_at', since)
  if ((count ?? 0) >= 3) return NextResponse.json({ ok: false, error: 'We already have your enquiry. We will call you soon.' }, { status: 429 })

  const { error } = await db.from('enquiries').insert({ ...value, source: 'website' })
  if (error) {
    console.error('enquiry save failed:', error.message)
    return NextResponse.json({ ok: false, error: 'Could not save. Please call or WhatsApp us.' }, { status: 500 })
  }
  return NextResponse.json({ ok: true })
}
