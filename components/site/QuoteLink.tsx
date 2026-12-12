'use client'
// "Get a free quote" button: jumps to the form and picks what the visitor asked about.
export default function QuoteLink({ need, className, children }: { need: string; className?: string; children: React.ReactNode }) {
  return (
    <a href="#contact" className={className}
      onClick={() => { if (need) window.dispatchEvent(new CustomEvent('bz:need', { detail: need })) }}>
      {children}
    </a>
  )
}
