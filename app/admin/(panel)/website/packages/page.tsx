'use client'
import ListEditor from '@/components/admin/ListEditor'
import StartingContent from '@/components/admin/StartingContent'
import { PageHead } from '@/components/admin/ui'
import { rupees } from '@/lib/content-types'

export default function PackagesPage() {
  return (
    <>
      <PageHead title="Packages" intro="The package cards on the website. Prices stay hidden (“Get a free quote”) unless you switch on “Show the price”." />
      <StartingContent section="web_packages" noun="packages">
        <section className="card">
          <ListEditor table="web_packages" noun="package"
            titleOf={r => String(r.name)}
            subtitleOf={r => `${r.kind === 'monthly' ? 'Monthly' : 'One-time'}${r.show_price ? ' · price shown: ' + rupees((r.offer_price ?? r.price) as number) : ' · Get a free quote'}`}
            newRow={{ name: '', subtitle: '', kind: 'one_time', price: null, offer_price: null, show_price: false, features: [], highlight: false }}
            fields={[
              { key: 'name', label: 'Package name', required: true },
              { key: 'subtitle', label: 'Short line under the name' },
              { key: 'kind', label: 'Type', type: 'select', options: [{ value: 'one_time', label: 'One-time setup' }, { value: 'monthly', label: 'Monthly plan' }] },
              { key: 'price', label: 'Normal price (₹)', type: 'rupees' },
              { key: 'offer_price', label: 'Offer price (₹)', type: 'rupees', hint: 'Optional. The normal price is then shown crossed out.' },
              { key: 'features', label: 'What is included', type: 'lines', hint: 'One per line' },
              { key: 'show_price', label: 'Show the price on the website', type: 'toggle' },
              { key: 'highlight', label: 'Mark as “Best value”', type: 'toggle' },
            ]} />
        </section>
      </StartingContent>
    </>
  )
}
