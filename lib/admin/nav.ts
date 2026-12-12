// The admin panel menu. Every Bazaarly tool adds its pages here; a page
// marked `soon` shows in the menu as "coming" and is not clickable.
export type IconName = 'home' | 'inbox' | 'phone' | 'text' | 'grid' | 'box' | 'help' | 'image' | 'store' | 'request' | 'user'

export interface NavItem { href: string; label: string; icon: IconName; soon?: boolean; ownerOnly?: boolean }
export interface NavSection { title: string; items: NavItem[] }

export const NAV: NavSection[] = [
  { title: '', items: [{ href: '/admin', label: 'Dashboard', icon: 'home' }] },
  { title: 'Sales', items: [{ href: '/admin/enquiries', label: 'Enquiries', icon: 'inbox' }] },
  {
    title: 'Website', items: [
      { href: '/admin/website/contact', label: 'Contact details', icon: 'phone' },
      { href: '/admin/website/text', label: 'Website text', icon: 'text' },
      { href: '/admin/website/services', label: 'Services & prices', icon: 'grid' },
      { href: '/admin/website/packages', label: 'Packages', icon: 'box' },
      { href: '/admin/website/faq', label: 'Questions (FAQ)', icon: 'help' },
      { href: '/admin/website/photos', label: 'Photos of our work', icon: 'image' },
    ],
  },
  {
    title: 'Clients', items: [
      { href: '/admin/clients', label: 'Client shops', icon: 'store', soon: true },
      { href: '/admin/requests', label: 'Change requests', icon: 'request', soon: true },
    ],
  },
  { title: 'Account', items: [{ href: '/admin/account', label: 'My account & team', icon: 'user' }] },
]

export const ICON_PATHS: Record<IconName, string> = {
  home: 'M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',
  inbox: 'M3 13h5l2 3h4l2-3h5M5 5h14l2 8v6H3v-6z',
  phone: 'M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z',
  text: 'M4 6h16M4 12h16M4 18h10',
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  box: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10',
  help: 'M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18zM9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.7M12 17h.01',
  image: 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M15 9h.01',
  store: 'M3 9l2-5h14l2 5M4 9v11h16V9M3 9h18M9 20v-6h6v6',
  request: 'M4 4h16v12H8l-4 4zM8 9h8M8 12h5',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
}
