'use client'
import SettingsForm from '@/components/admin/SettingsForm'
import { PageHead } from '@/components/admin/ui'

export default function ContactPage() {
  return (
    <>
      <PageHead title="Contact details" intro="Shown on the website's contact section, the WhatsApp button and the enquiry form." />
      <SettingsForm groups={[
        { title: 'How customers reach you', fields: [
          { key: 'contact_phone', label: 'Phone number', type: 'phone', required: true, hint: 'Shown on the website with a Call button.' },
          { key: 'contact_whatsapp', label: 'WhatsApp number', type: 'phone', required: true, hint: 'The green WhatsApp button and the enquiry form open a chat with this number.' },
          { key: 'contact_email', label: 'Email', type: 'email', hint: 'Shown on the website. Leave empty to hide it.' },
          { key: 'contact_address', label: 'Address or area', hint: 'e.g. Bengaluru, Karnataka' },
          { key: 'contact_hours', label: 'When you are available', hint: 'e.g. Available all the time, or Mon–Sat, 10am–7pm' },
          { key: 'website_domain', label: 'Website address', hint: 'For your reference, e.g. bazaarlydigital.in' },
        ] },
      ]} />
    </>
  )
}
