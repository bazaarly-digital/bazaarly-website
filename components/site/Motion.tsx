'use client'
import { useEffect } from 'react'

// Page motion helpers, in one small script:
//  - elements with data-reveal fade up when they come into view (class "in")
//  - sections get class "lit" when they come into view (their glows switch on)
//  - the gold progress line at the top follows the scroll (--sp, 0 to 1)
// Without JavaScript, or with "reduce motion" on, everything is simply shown.
export default function Motion() {
  useEffect(() => {
    const root = document.documentElement
    if (!root.classList.contains('motion')) return
    const io = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 })
    // whole sections light up (class "lit") when a good part of them is on screen
    const lit = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('lit'); lit.unobserve(e.target) }
    }, { threshold: 0.18 })
    document.querySelectorAll('.band, .strip, .ticker-wrap').forEach(el => lit.observe(el))
    const watch = (scope: ParentNode) => scope.querySelectorAll('[data-reveal]:not(.in)').forEach(el => io.observe(el))
    watch(document)
    // cards added later (e.g. after a services filter) are watched too
    const mo = new MutationObserver(list => list.forEach(m => m.addedNodes.forEach(n => { if (n instanceof Element) { if (n.matches('[data-reveal]')) io.observe(n); watch(n) } })))
    mo.observe(document.body, { childList: true, subtree: true })

    let raf = 0
    const onScroll = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        const max = root.scrollHeight - window.innerHeight
        root.style.setProperty('--sp', String(max > 0 ? Math.min(1, window.scrollY / max) : 0))
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => { io.disconnect(); lit.disconnect(); mo.disconnect(); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(raf) }
  }, [])
  return <div className="progress" aria-hidden="true" />
}
