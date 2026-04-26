import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { Resend } from 'resend'
import { ReceiptEmail } from '@/emails/ReceiptEmail'
import { formatDate, formatCurrency } from '@/lib/formatters'
import React from 'react'

export async function POST(req: NextRequest) {
  const resend = new Resend(process.env.RESEND_API_KEY)
  try {
    const { invoiceId } = await req.json()
    if (!invoiceId) return NextResponse.json({ error: 'Missing invoiceId' }, { status: 400 })

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

    const paidAt = new Date().toISOString()

    const { data: invoice, error: updateError } = await supabase
      .from('invoices')
      .update({ status: 'paid', paid_at: paidAt })
      .eq('id', invoiceId)
      .eq('owner_id', user.id)
      .select(`
        *,
        cleaners(business_name, profiles(full_name, email)),
        owners(invoicing_name, profiles(full_name, email)),
        cleans(properties(nickname), arrival_time)
      `)
      .single()

    if (updateError || !invoice) {
      return NextResponse.json({ error: updateError?.message ?? 'Not found' }, { status: 500 })
    }

    // Send receipt emails
    try {
      const ownerEmail = invoice.owners?.profiles?.email
      const cleanerEmail = invoice.cleaners?.profiles?.email
      const propertyNickname = invoice.cleans?.properties?.nickname ?? 'Property'
      const dateOfClean = invoice.cleans?.arrival_time
        ? formatDate(invoice.cleans.arrival_time)
        : formatDate(paidAt)
      const amount = formatCurrency(invoice.amount)
      const paidAtFormatted = formatDate(paidAt)

      const receipts = []

      if (ownerEmail) {
        receipts.push(
          resend.emails.send({
            from: process.env.RESEND_FROM_EMAIL!,
            to: ownerEmail,
            subject: `Payment confirmed — Invoice #${invoice.invoice_number}`,
            react: React.createElement(ReceiptEmail, {
              recipientName: invoice.owners?.profiles?.full_name ?? 'Owner',
              invoiceNumber: invoice.invoice_number,
              amount,
              propertyNickname,
              dateOfClean,
              paidAt: paidAtFormatted,
              isOwner: true,
              otherPartyName: invoice.cleaners?.business_name ?? '',
            }),
          })
        )
      }

      if (cleanerEmail) {
        receipts.push(
          resend.emails.send({
            from: process.env.RESEND_FROM_EMAIL!,
            to: cleanerEmail,
            subject: `Payment received — Invoice #${invoice.invoice_number}`,
            react: React.createElement(ReceiptEmail, {
              recipientName: invoice.cleaners?.business_name ?? 'Cleaner',
              invoiceNumber: invoice.invoice_number,
              amount,
              propertyNickname,
              dateOfClean,
              paidAt: paidAtFormatted,
              isOwner: false,
              otherPartyName: invoice.owners?.invoicing_name ?? '',
            }),
          })
        )
      }

      await Promise.allSettled(receipts)
    } catch (emailErr) {
      console.error('Receipt email failed:', emailErr)
    }

    return NextResponse.json({ ok: true })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
