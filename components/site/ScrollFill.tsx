'use client'
import { useEffect, useRef } from 'react'

// A paragraph whose words darken one by one as it scrolls up the screen.
// Screen readers and no-JS visitors get the plain text; "reduce motion" shows it all at once.
export default function ScrollFill({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const words = text.split(/\s+/).filter(Boolean)
  useEffect(() => {
    const el = ref.current
    if (!el || !document.documentElement.classList.contains('motion')) return
    el.classList.add('fill-on')
    const spans = Array.from(el.querySelectorAll<HTMLSpanElement>('.w'))
    let lit = -1, raf = 0
    const update = () => {
      raf = 0
      const r = el.getBoundingClientRect(), vh = window.innerHeight
      const p = Math.max(0, Math.min(1, (vh * 0.9 - r.top) / (r.height + vh * 0.45)))
      const n = Math.round(p * spans.length)
      if (n === lit) return
      lit = n
      spans.forEach((s, i) => s.classList.toggle('lit', i < n))
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(raf) }
  }, [text])
  return (
    <p ref={ref} className={`fill ${className || ''}`}>
      {words.map((w, i) => <span className="w" key={i}>{w}{i < words.length - 1 ? ' ' : ''}</span>)}
    </p>
  )
}
