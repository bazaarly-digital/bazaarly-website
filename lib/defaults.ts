// Starting content for the website. Shown while the database has no content
// of its own (or cannot be reached), and copied into the database the first
// time you edit a section in the admin panel. After that, the admin panel is
// what counts; changing this file does not change a live website.
import type { Settings, ServiceGroup, Service, Package, Faq, Photo } from './content-types'

export const DEFAULT_SETTINGS: Settings = {
  // Contact
  contact_phone: '+91 99166 30634',
  contact_whatsapp: '+91 99166 30634',
  contact_email: 'sujaykumar760@gmail.com',
  contact_address: 'Bengaluru, Karnataka',
  contact_hours: 'Available all the time',
  website_domain: 'bazaarlydigital.in',
  // Top of the page
  hero_pill: 'Launch offer · 20% off for our first 10 shops',
  hero_heading: 'Don’t let your next customer walk into',
  hero_heading_highlight: 'the shop next door.',
  hero_search: 'Right now, someone near you is searching on',
  hero_search_words: 'Google\nGoogle Maps\nInstagram\nWhatsApp\nthe web',
  hero_lead: 'for exactly what you sell. If they can’t find you, they buy from whoever they find first. Bazaarly makes sure that is you.',
  hero_ticks: 'Free visit to your shop\nOne team for everything\nWe stay with you after setup',
  // Launch offer (packages section)
  offer_text: 'Our first 10 shops get 20% off any package. In return we ask for an honest Google review and permission to show your shop as our work.',
  // Banner at the very top of every page (empty = none)
  site_notice: '',
  // Photo uploads (Cloudinary, unsigned upload preset; both are public names, not secrets)
  cloudinary_cloud_name: '',
  cloudinary_upload_preset: '',
}

/** Settings the admin panel edits, grouped by page. Anything else is ignored. */
export const SETTING_KEYS = Object.keys(DEFAULT_SETTINGS)

type G = Omit<ServiceGroup, 'id'> & { key: string }
type PageFields = 'slug' | 'badge' | 'page_on' | 'page_heading' | 'page_intro' | 'page_features' | 'page_steps' | 'page_fine' | 'demo_url'
type S = Omit<Service, 'id' | 'group_id' | PageFields> & Partial<Pick<Service, PageFields>> & { group: string }

/** A service without its own page */
export const NO_PAGE: Pick<Service, PageFields> = { slug: null, badge: '', page_on: false, page_heading: '', page_intro: '', page_features: '', page_steps: '', page_fine: '', demo_url: '' }

export const DEFAULT_GROUPS: G[] = [
  { key: 'sell', title: 'Sell online', tagline: 'Take orders even when your shutter is down.', team: 'technology', colour: '#0e5e63', icon: 'store', sort: 1, visible: true },
  { key: 'found', title: 'Get found', tagline: 'When people search, your shop shows up first.', team: 'marketing', colour: '#6b1230', icon: 'pin', sort: 2, visible: true },
  { key: 'social', title: 'Social media and content', tagline: 'Look professional and stay in your customers’ minds.', team: 'marketing', colour: '#9b2648', icon: 'chat', sort: 3, visible: true },
  { key: 'auto', title: 'Automate customer contact', tagline: 'Never miss an enquiry again.', team: 'technology', colour: '#1f6b3a', icon: 'whatsapp', sort: 4, visible: true },
  { key: 'run', title: 'Run your business', tagline: 'Software that saves time and money every day.', team: 'technology', colour: '#8a5a00', icon: 'bill', sort: 5, visible: true },
]

export const DEFAULT_SERVICES: S[] = [
  { group: 'sell', name: 'Online store', description: 'Your own online shop: customers browse, order and pay online. Payments, delivery charges, GST invoices and an admin panel on your phone.', price_from: 8000, price_note: 'one-time', coming_soon: false, sort: 1, visible: true, slug: 'online-store', badge: 'New', page_on: true,
    page_heading: 'Your own online store, ready to sell',
    page_intro: 'Customers browse, order and pay online, even when your shutter is down. Payments go straight to your bank. Built for Indian shops like jewellers and textile stores: you manage everything from your phone, we look after the technology.',
    page_features:
      'Your own website address | shopname.in, registered in your name. We connect it for you.\n' +
      'Online payments to your bank | UPI, cards and net banking through your own Razorpay account.\n' +
      'Cash on delivery | Offer it on every order if you want.\n' +
      'Orders on your phone | Your admin panel works like an app on your phone.\n' +
      '“Coming soon” until you are ready | Set up quietly. Open your store when you choose.\n' +
      'GST invoices | Customers download them from their order page.\n' +
      'Returns made simple | Approve or reject in one tap. Stock updates by itself.\n' +
      'Staff logins | Give staff their own login, with only the access they need.\n' +
      'Made for your trade | Jewellery and textile versions: sizes, purity, HUID, fabric details and more.',
    page_steps:
      'We collect your details | Shop name, logo, photos, prices and policies, in one short visit.\n' +
      'We set up your store | Website, admin panel, payments and emails, all ready for you.\n' +
      'Handover meeting | We show you everything. You choose your own password.\n' +
      'You go live | Add your products and start taking orders.',
    page_fine: 'Exact price confirmed after a free visit, before any work starts. Excludes GST. Your website address (domain) is bought in your name, about ₹600–900 a year.',
    demo_url: '' },
  { group: 'sell', name: 'Business website', description: 'A fast 5-page website that works on every phone, with your products, location, and Call and WhatsApp buttons. Domain and hosting free for the first year.', price_from: 5999, price_note: 'one-time', coming_soon: false, sort: 2, visible: true },
  { group: 'sell', name: 'Mobile apps', description: 'An app for your customers to order, or for your staff to manage work.', price_from: 49999, price_note: 'one-time', coming_soon: false, sort: 3, visible: true },
  { group: 'found', name: 'Google Maps listing', description: 'Your shop on Google Maps and Search with photos, timings, offers and reviews. Plus listings on Justdial and other directories.', price_from: 1499, price_note: 'one-time', coming_soon: false, sort: 1, visible: true },
  { group: 'found', name: 'Local ads', description: 'Ads on Google and Instagram that reach people within a few kilometres of your shop.', price_from: 2499, price_note: '/ month + your ad budget', coming_soon: false, sort: 2, visible: true },
  { group: 'social', name: 'Social media management', description: 'We plan, design and post on Instagram and Facebook, and help you reply to customers.', price_from: 3499, price_note: '/ month', coming_soon: false, sort: 1, visible: true },
  { group: 'social', name: 'Photos and reels', description: 'Product photos and short videos shot at your shop, ready for social media and WhatsApp status.', price_from: 1999, price_note: 'per shoot', coming_soon: false, sort: 2, visible: true },
  { group: 'social', name: 'Branding and design', description: 'Logo, shop board, visiting cards, menu cards and festival offer posters.', price_from: 2499, price_note: 'for a logo', coming_soon: false, sort: 3, visible: true },
  { group: 'auto', name: 'WhatsApp automation', description: 'Official WhatsApp Business API: offer broadcasts, order updates and instant replies.', price_from: 4999, price_note: 'setup + WhatsApp charges', coming_soon: false, sort: 1, visible: true },
  { group: 'auto', name: 'AI voice assistant', description: 'An AI caller that answers common questions and follows up with enquiries for you.', price_from: null, price_note: '', coming_soon: false, sort: 2, visible: true },
  { group: 'auto', name: 'Customer management (CRM)', description: 'Every lead and customer in one list, with reminders so no follow-up is forgotten.', price_from: 9999, price_note: 'one-time', coming_soon: false, sort: 3, visible: true },
  { group: 'run', name: 'Billing and inventory', description: 'GST billing, stock tracking and daily reports, made for Indian shops like jewellers and kiranas.', price_from: null, price_note: 'yearly plan', coming_soon: true, sort: 1, visible: true },
  { group: 'run', name: 'Custom software', description: 'Software built around exactly how your business works.', price_from: null, price_note: '', coming_soon: false, sort: 2, visible: true },
  { group: 'run', name: 'Connect your tools', description: 'Make your billing, website and apps share data, so you enter things only once.', price_from: null, price_note: '', coming_soon: false, sort: 3, visible: true },
  { group: 'run', name: 'Tools setup and support', description: 'We choose, set up and support the right tools for your budget.', price_from: 999, price_note: 'per tool', coming_soon: false, sort: 4, visible: true },
]

export const DEFAULT_PACKAGES: Omit<Package, 'id'>[] = [
  { name: 'Starter', subtitle: 'Get found on Google and WhatsApp', kind: 'one_time', price: 2499, offer_price: 1999, show_price: false, highlight: false, sort: 1, visible: true,
    features: ['Google Business Profile: created, verified, with photos', 'Show up on Google Maps when people search nearby', 'WhatsApp Business: profile, catalogue of up to 20 products, auto replies', '5 professional post designs with your shop details'] },
  { name: 'Business', subtitle: 'Everything in Starter, plus your own website', kind: 'one_time', price: 7999, offer_price: 6399, show_price: false, highlight: true, sort: 2, visible: true,
    features: ['Everything in Starter', '5-page website that works on every phone', 'WhatsApp chat button and Google Map on your site', 'Domain and hosting free for the first year', '10 post designs instead of 5'] },
  { name: 'Grow', subtitle: 'We keep your shop active online every month', kind: 'monthly', price: 3999, offer_price: 3199, show_price: false, highlight: false, sort: 3, visible: true,
    features: ['12 posts a month on Instagram and Facebook', 'Festival and offer posts planned for you', 'Google profile kept updated with offers and photos', 'Monthly report: calls, visits and enquiries', 'No minimum period, stop any month'] },
]

export const DEFAULT_FAQS: Omit<Faq, 'id'>[] = [
  ['How long does an online store take?', 'Usually about a week after we receive your details, logo and product photos. Your store shows “Coming soon” until you decide to open it.'],
  ['How do online payments reach my bank?', 'Customers pay through your own Razorpay account, and Razorpay sends the money to your bank account. Razorpay keeps a small fee per payment (about 2% plus GST). Bazaarly never touches your money.'],
  ['Who owns the website address?', 'You do. The domain (for example yourshop.in) is bought in your name. We connect it to your store and help you renew it every year.'],
  ['Can I add products and change prices myself?', 'Yes. You manage products, prices, photos, orders and returns from your own admin panel, on your phone or computer. We show you how at the handover meeting.'],
  ['What if I stop using Bazaarly?', 'We give you your data (products, customers and orders) as a file. No lock-in.'],
  ['I am not good with technology. Can I still use this?', 'Yes. We set everything up and show you, step by step, how to use it. You can call us whenever you get stuck.'],
  ['How much will it cost?', 'It depends on what your shop needs. After a free visit we give you one clear, fixed price in writing before any work starts. Our first 10 shops also get 20% off.'],
  ['What happens after my work is done?', 'We stay with you. You keep the same contact person, we check in regularly, make small changes when you need them and answer your calls and WhatsApp messages.'],
  ['Is there a contract for the monthly plan?', 'No. The Grow plan has no minimum period. If you are not happy, you can stop any month.'],
  ['Who takes the photos?', 'We do. We visit your shop and take photos of your products and store with you.'],
].map(([question, answer], i) => ({ question, answer, sort: i + 1, visible: true }))

export const DEFAULT_PHOTOS: Omit<Photo, 'id'>[] = []
