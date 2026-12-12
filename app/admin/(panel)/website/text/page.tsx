'use client'
import SettingsForm from '@/components/admin/SettingsForm'
import { PageHead } from '@/components/admin/ui'

export default function TextPage() {
  return (
    <>
      <PageHead title="Website text" intro="The words at the top of the website. Service pages (like the online store) are edited under Services & prices." />
      <SettingsForm groups={[
        { title: 'Top of the page', fields: [
          { key: 'hero_pill', label: 'Small label above the heading', hint: 'e.g. the launch offer. Leave empty to hide.' },
          { key: 'hero_heading', label: 'Heading', required: true },
          { key: 'hero_heading_highlight', label: 'Heading, gold part', hint: 'Shown in gold after the heading.' },
          { key: 'hero_search', label: 'Search line', hint: 'Ends with the changing words below.' },
          { key: 'hero_search_words', label: 'Changing words', type: 'lines', hint: 'One per line, e.g. Google, Instagram. They take turns at the end of the search line.' },
          { key: 'hero_lead', label: 'Line under the search line', type: 'textarea' },
          { key: 'hero_ticks', label: 'Ticks under the buttons', type: 'lines', hint: 'One per line, up to 3 or 4.' },
        ] },
        { title: 'Other', fields: [
          { key: 'offer_text', label: 'Launch offer (packages section)', type: 'textarea', hint: 'Leave empty to hide the offer box.' },
          { key: 'site_notice', label: 'Notice bar at the very top', hint: 'e.g. “Closed for Diwali until 3 Nov”. Leave empty for none.' },
        ] },
      ]} />
    </>
  )
}
