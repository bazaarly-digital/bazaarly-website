// Checks on the website enquiry form, used by both the form and the server.
import { waNumber } from './content-types'

export interface EnquiryInput {
  name: string
  phone: string
  shop_name: string
  area: string
  shop_type: string
  need: string
  message: string
}

export const SHOP_TYPES = ['Jewellery', 'Textiles / clothing', 'Kirana / supermarket', 'Pharmacy', 'Restaurant / bakery', 'Other']

const LIMITS: Record<keyof EnquiryInput, number> = { name: 100, phone: 20, shop_name: 120, area: 120, shop_type: 60, need: 80, message: 2000 }

/** Tidied values and a message per problem field. */
export function checkEnquiry(raw: Partial<Record<keyof EnquiryInput, unknown>>): { value: EnquiryInput; errors: Partial<Record<keyof EnquiryInput, string>> } {
  const t = (k: keyof EnquiryInput) => String(raw[k] ?? '').replace(/\s+/g, k === 'message' ? ' ' : ' ').trim().slice(0, LIMITS[k])
  const msg = String(raw.message ?? '').trim().slice(0, LIMITS.message)
  const value: EnquiryInput = { name: t('name'), phone: t('phone'), shop_name: t('shop_name'), area: t('area'), shop_type: t('shop_type'), need: t('need'), message: msg }
  const errors: Partial<Record<keyof EnquiryInput, string>> = {}
  if (value.name.length < 2) errors.name = 'Please enter your name'
  const d = waNumber(value.phone)
  if (!d) errors.phone = 'Please enter a 10-digit mobile number'
  else value.phone = '+' + d
  if (value.shop_name.length < 2) errors.shop_name = 'Please enter your shop name'
  return { value, errors }
}
