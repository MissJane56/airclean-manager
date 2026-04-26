import type { PropertyCleaner, LineItem } from '@/types'
import { calcHours } from './formatters'

export interface InvoiceCalcInput {
  arrivalTime: string
  departureTime: string
  propertyCleaner: PropertyCleaner
}

export interface InvoiceCalcResult {
  lineItems: LineItem[]
  total: number
  hoursWorked: number
}

export function calculateInvoice(input: InvoiceCalcInput): InvoiceCalcResult {
  const { arrivalTime, departureTime, propertyCleaner: pc } = input
  const lineItems: LineItem[] = []
  const hours = calcHours(arrivalTime, departureTime)

  let labourAmount = 0
  if (pc.rate_type === 'hourly' && pc.rate_amount) {
    labourAmount = hours * pc.rate_amount
    lineItems.push({
      description: `Labour (${hours.toFixed(2)} hrs × $${pc.rate_amount}/hr)`,
      amount: labourAmount,
    })
  } else if (pc.rate_type === 'fixed' && pc.rate_amount) {
    labourAmount = pc.rate_amount
    lineItems.push({
      description: 'Fixed rate per clean',
      amount: labourAmount,
    })
  }

  if (pc.linen_included && pc.linen_fee) {
    lineItems.push({ description: 'Linen fee', amount: pc.linen_fee })
  }

  if (pc.extra_charges?.length) {
    for (const charge of pc.extra_charges) {
      lineItems.push({ description: charge.label, amount: charge.amount })
    }
  }

  const total = lineItems.reduce((sum, item) => sum + item.amount, 0)

  return { lineItems, total, hoursWorked: hours }
}
