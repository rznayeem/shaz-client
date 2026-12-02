export const STORE_CONTACT = {
  brandName: 'SHAZ',
  phoneE164: '+8801752375728',
  phoneDigits: '8801752375728',
  phoneLocal: '01752-375728',
  phoneIntlDisplay: '+880 1752-375728',
  telHref: 'tel:+8801752375728',
  whatsappHref: 'https://wa.me/8801752375728',
  email: 'shazbd@gmail.com',
  website: 'shazbd.com',
} as const;

export function buildStoreWhatsAppHref(message?: string): string {
  if (!message) return STORE_CONTACT.whatsappHref;
  return `${STORE_CONTACT.whatsappHref}?text=${encodeURIComponent(message)}`;
}
