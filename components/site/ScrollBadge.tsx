// Round "Scroll · Explore · Bazaarly" badge in the hero; its words turn slowly.
export default function ScrollBadge() {
  return (
    <a className="scroll-badge" href="#services" aria-label="Scroll to our services">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <defs><path id="sb-circle" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1-92 0" /></defs>
        <text><textPath href="#sb-circle" textLength="286" lengthAdjust="spacing">SCROLL · EXPLORE · BAZAARLY ·</textPath></text>
      </svg>
      <span className="sb-arrow" aria-hidden="true">↓</span>
    </a>
  )
}
