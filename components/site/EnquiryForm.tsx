'use client'
import { useEffect, useState } from 'react'
import { checkEnquiry, SHOP_TYPES, type EnquiryInput } from '@/lib/enquiry'

const EMPTY: EnquiryInput = { name: '', phone: '', shop_name: '', area: '', shop_type: SHOP_TYPES[0], need: '', message: '' }

// The enquiry is saved for Bazaarly (admin → Enquiries), then WhatsApp opens
// with the same message ready to send, as before. If saving fails, WhatsApp
// still opens, so no enquiry is lost.
export default function EnquiryForm({ needs, whatsapp }: { needs: string[]; whatsapp: string }) {
  const [v, setV] = useState<EnquiryInput>({ ...EMPTY, need: needs[0] || '' })
  const [errors, setErrors] = useState<Partial<Record<keyof EnquiryInput, string>>>({})
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null)
  const [trap, setTrap] = useState('')   // left empty by people; filled by spam robots

  useEffect(() => {
    const onNeed = (e: Event) => { const n = String((e as CustomEvent).detail || ''); const m = needs.find(x => x === n || x.startsWith(n)); if (m) setV(p => ({ ...p, need: m })) }
    const onMsg = (e: Event) => setV(p => ({ ...p, message: String((e as CustomEvent).detail || '') }))
    window.addEventListener('bz:need', onNeed); window.addEventListener('bz:message', onMsg)
    return () => { window.removeEventListener('bz:need', onNeed); window.removeEventListener('bz:message', onMsg) }
  }, [needs])

  const set = (k: keyof EnquiryInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setV(p => ({ ...p, [k]: e.target.value })); setErrors(x => ({ ...x, [k]: undefined }))
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (busy) return
    const { value, errors: errs } = checkEnquiry(v)
    if (Object.keys(errs).length) { setErrors(errs); setNote({ tone: 'err', text: 'Please fix the highlighted boxes.' }); return }
    setBusy(true); setNote(null)
    let saved = false
    try {
      const res = await fetch('/api/enquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...value, company: trap }) })
      saved = res.ok
    } catch { /* WhatsApp below still works */ }
    const text = `Hello Bazaarly, I would like a free quote.\nName: ${value.name}\nPhone: ${value.phone}\nShop: ${value.shop_name}\nArea: ${value.area}\nType: ${value.shop_type}\nNeed: ${value.need}\n${value.message}`.trim()
    if (whatsapp) {
      const url = `https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`
      // ('noopener' would make window.open always return null, so cut the link by hand)
      const w = window.open(url, '_blank')
      if (w) w.opener = null
      else window.location.href = url   // pop-up blocked: open WhatsApp in this tab
    }
    setNote({ tone: 'ok', text: saved ? 'Thank you! We have your details and will call you soon. WhatsApp is opening with your message.' : 'WhatsApp is opening with your message. Please press send there.' })
    if (saved) setV({ ...EMPTY, need: needs[0] || '' })
    setBusy(false)
  }

  const err = (k: keyof EnquiryInput) => errors[k] ? <small style={{ color: '#b42318' }} role="alert">{errors[k]}</small> : null
  return (
    <form onSubmit={submit} noValidate aria-label="Enquiry form">
      <h3>Tell us about your shop</h3>
      <div className="two">
        <label>Your name<input name="name" value={v.name} onChange={set('name')} autoComplete="name" aria-invalid={!!errors.name} />{err('name')}</label>
        <label>Mobile number<input name="phone" value={v.phone} onChange={set('phone')} autoComplete="tel" inputMode="tel" placeholder="10-digit mobile" aria-invalid={!!errors.phone} />{err('phone')}</label>
      </div>
      <div className="two">
        <label>Shop name<input name="shop_name" value={v.shop_name} onChange={set('shop_name')} aria-invalid={!!errors.shop_name} />{err('shop_name')}</label>
        <label>Area<input name="area" value={v.area} onChange={set('area')} placeholder="e.g. Jayanagar, Bengaluru" /></label>
      </div>
      <div className="two">
        <label>Type of shop<select name="shop_type" value={v.shop_type} onChange={set('shop_type')}>{SHOP_TYPES.map(o => <option key={o}>{o}</option>)}</select></label>
        <label>What do you need?<select name="need" value={v.need} onChange={set('need')}>{needs.map(o => <option key={o}>{o}</option>)}</select></label>
      </div>
      <label>Anything else?<textarea name="message" value={v.message} onChange={set('message')} /></label>
      <div className="hp" aria-hidden="true"><label>Company<input tabIndex={-1} autoComplete="off" value={trap} onChange={e => setTrap(e.target.value)} name="company" /></label></div>
      <button className="btn" type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send enquiry'}</button>
      {note ? <p className={`formmsg ${note.tone}`} role="status">{note.text}</p>
        : <p className="note">We save your details and open WhatsApp with your message ready to send.</p>}
    </form>
  )
}
