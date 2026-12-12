'use client'
import SettingsForm from '@/components/admin/SettingsForm'
import { PageHead } from '@/components/admin/ui'

const PAIRS_HINT = 'One per line: title | short description'

export default function TextPage() {
  return (
    <>
      <PageHead title="Website text" intro="The words at the top of the website and in the online store section." />
      <SettingsForm groups={[
        { title: 'Top of the page', fields: [
          { key: 'hero_pill', label: 'Small label above the heading', hint: 'e.g. the launch offer. Leave empty to hide.' },
          { key: 'hero_heading', label: 'Heading', required: true },
          { key: 'hero_heading_highlight', label: 'Heading, gold part', hint: 'Shown in gold after the heading.' },
          { key: 'hero_lead', label: 'Line under the heading', type: 'textarea' },
          { key: 'hero_ticks', label: 'Ticks under the buttons', type: 'lines', hint: 'One per line, up to 3 or 4.' },
        ] },
        { title: 'Online store section', fields: [
          { key: 'store_heading', label: 'Heading', required: true },
          { key: 'store_lead', label: 'Line under the heading', type: 'textarea' },
          { key: 'store_price_from', label: 'Starting price (₹)', type: 'rupees', hint: 'Shown as “From ₹…”. Leave empty to show “Price after a free visit”.' },
          { key: 'store_price_note', label: 'Next to the price', hint: 'e.g. one-time setup' },
          { key: 'store_price_fine', label: 'Small print under the price', type: 'textarea' },
          { key: 'store_features', label: 'What the shop gets', type: 'pairs', hint: PAIRS_HINT },
          { key: 'store_steps', label: 'How it works (steps)', type: 'pairs', hint: PAIRS_HINT },
          { key: 'demo_store_url', label: 'Demo store address', type: 'url', hint: 'When set, the website shows a “See a demo store” button. Leave empty until the demo store is ready.' },
        ] },
        { title: 'Other', fields: [
          { key: 'offer_text', label: 'Launch offer (packages section)', type: 'textarea', hint: 'Leave empty to hide the offer box.' },
          { key: 'site_notice', label: 'Notice bar at the very top', hint: 'e.g. “Closed for Diwali until 3 Nov”. Leave empty for none.' },
        ] },
      ]} />
    </>
  )
}
