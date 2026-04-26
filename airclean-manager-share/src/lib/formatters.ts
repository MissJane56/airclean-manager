import { format, parseISO } from 'date-fns'
import { toZonedTime } from 'date-fns-tz'

const AEST_TZ = 'Australia/Brisbane'

export function toAEST(date: string | Date): Date {
  const d = typeof date === 'string' ? parseISO(date) : date
  return toZonedTime(d, AEST_TZ)
}

export function formatDate(date: string | Date, pattern = 'dd MMM yyyy'): string {
  return format(toAEST(date), pattern)
}

export function formatDateTime(date: string | Date): string {
  return format(toAEST(date), 'dd MMM yyyy, h:mm a')
}

export function formatTime(date: string | Date): string {
  return format(toAEST(date), 'h:mm a')
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-AU', {
    style: 'currency',
    currency: 'AUD',
  }).format(amount)
}

export function calcHours(arrival: string, departure: string): number {
  const start = new Date(arrival)
  const end = new Date(departure)
  return Math.max(0, (end.getTime() - start.getTime()) / 3_600_000)
}
