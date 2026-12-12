// A tilted band of our service names scrolling sideways. Decorative: the real
// list is in the services section, so screen readers skip it.
export default function Ticker({ items }: { items: string[] }) {
  if (items.length < 3) return null
  const row = (k: string) => (
    <div className="ticker-row" key={k}>
      {items.map((t, i) => <span key={i}>{t}<i aria-hidden="true">✦</i></span>)}
    </div>
  )
  return (
    <div className="ticker-wrap" aria-hidden="true">
      <div className="ticker">
        <div className="ticker-track">{row('a')}{row('b')}</div>
      </div>
    </div>
  )
}
