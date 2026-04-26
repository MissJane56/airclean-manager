import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getPaymentUrl(cleaner: {
  stripe_link?: string | null
  paypal_link?: string | null
  zai_link?: string | null
}, amount: number): string | null {
  if (cleaner.stripe_link) return cleaner.stripe_link
  if (cleaner.paypal_link) return `${cleaner.paypal_link}/${amount.toFixed(2)}AUD`
  if (cleaner.zai_link) return cleaner.zai_link
  return null
}
