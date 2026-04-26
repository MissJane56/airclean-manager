import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { Resend } from 'resend'
import { renderToBuffer } from '@react-pdf/renderer'
import { InvoicePDF } from '@/components/invoice/InvoicePDF'
import { InvoiceEmail } from '@/emails/InvoiceEmail'
import { calculateInvoice } from '@/lib/invoice'
import { formatDate, formatCurrency, toAEST } from '@/lib/formatters'
import { getPaymentUrl } from '@/lib/utils'
import { format, addDays } from 'date-fns'
import React from 'react'

export async function POST(req: NextRequest) {
  const resend = new Resend(process.env.RESEND_API_KEY)
  try {
    const body = await req.json()
    const {
      cleanId,
      arrivalTime,
      departureTime,
      cleanlinessRating,
      binsTakenOut,
      dishesStatus,
      propertyTidy,
      breakagesReported,
      breakagesNotes,
      additionalNotes,
      photos,
    } = body

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })

    // Load clean + related data
    const { data: clean, error: cleanError } = await supabase
      .from('cleans')
      .select(`
        *,
        bookings(checkout_date, checkin_date),
        properties(id, nickname, address, owner_id,
          owners(id, invoicing_name, profiles(full_name, email))
        )
      `)
      .eq('id', cleanId)
      .eq('cleaner_id', user.id)
      .single()

    if (cleanError || !clean) {
      return NextResponse.json({ error: 'Clean not found' }, { status: 404 })
    }

    // Load cleaner + property_cleaners rate info
    const { data: cleaner } = await supabase
      .from('cleaners')
      .select('*, profiles(full_name, email)')
      .eq('id', user.id)
      .single()

    const { data: propertyCleaner } = await supabase
      .from('property_cleaners')
      .select('*')
      .eq('property_id', clean.property_id)
      .eq('cleaner_id', user.id)
      .single()

    // Build arrival/departure as full datetime strings (today's date + time)
    const checkoutDate = clean.bookings?.checkout_date ?? new Date().toISOString().split('T')[0]
    const arrivalDt = `${checkoutDate}T${arrivalTime}:00+10:00`
    const departureDt = `${checkoutDate}T${departureTime}:00+10:00`

    // Calculate invoice
    const { lineItems, total } = calculateInvoice({
      arrivalTime: arrivalDt,
      departureTime: departureDt,
      propertyCleaner,
    })

    const report = {
      cleanliness_rating: cleanlinessRating,
      bins_taken_out: binsTakenOut,
      dishes_status: dishesStatus,
      property_tidy: propertyTidy,
      breakages_reported: breakagesReported,
      breakages_notes: breakagesNotes || '',
      additional_notes: additionalNotes || '',
    }

    // Update clean
    const { error: updateError } = await supabase
      .from('cleans')
      .update({
        status: 'complete',
        report,
        arrival_time: arrivalDt,
        departure_time: departureDt,
        photos: photos ?? [],
      })
      .eq('id', cleanId)

    if (updateError) return NextResponse.json({ error: updateError.message }, { status: 500 })

    // Create invoice
    const dueDate = format(addDays(new Date(), 7), 'yyyy-MM-dd')
    const { data: invoice, error: invoiceError } = await supabase
      .from('invoices')
      .insert({
        clean_id: cleanId,
        owner_id: clean.properties.owner_id,
        cleaner_id: user.id,
        amount: total,
        line_items: lineItems,
        status: 'unpaid',
        due_date: dueDate,
      })
      .select()
      .single()

    if (invoiceError) return NextResponse.json({ error: invoiceError.message }, { status: 500 })

    // Generate PDF (best-effort)
    let pdfUrl: string | null = null
    try {
      const cookieStore = await cookies()
      const adminSupabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!,
        { cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} } }
      )

      const pdfElement = React.createElement(InvoicePDF, {
        invoiceNumber: invoice.invoice_number,
        dateOfClean: formatDate(checkoutDate),
        propertyAddress: clean.properties.address,
        propertyNickname: clean.properties.nickname,
        cleanerBusinessName: cleaner?.business_name ?? '',
        cleanerAbn: cleaner?.abn ?? null,
        ownerInvoicingName: clean.properties.owners?.invoicing_name ?? '',
        lineItems,
        total,
        dueDate: formatDate(dueDate),
        paymentOptions: {
          stripeLink: cleaner?.stripe_link,
          paypalLink: cleaner?.paypal_link,
          zaiLink: cleaner?.zai_link,
          bankBsb: cleaner?.bank_bsb,
          bankAccount: cleaner?.bank_account,
        },
      })
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const pdfBuffer = await renderToBuffer(pdfElement as any)

      const pdfPath = `invoices/${invoice.id}.pdf`
      await adminSupabase.storage
        .from('clean-photos')
        .upload(pdfPath, pdfBuffer, { contentType: 'application/pdf', upsert: true })

      const { data: urlData } = await adminSupabase.storage
        .from('clean-photos')
        .createSignedUrl(pdfPath, 60 * 60 * 24 * 365) // 1 year

      pdfUrl = urlData?.signedUrl ?? null

      if (pdfUrl) {
        await supabase.from('invoices').update({ pdf_url: pdfUrl }).eq('id', invoice.id)
      }
    } catch (pdfErr) {
      console.error('PDF generation failed:', pdfErr)
    }

    // Send invoice email
    try {
      const ownerEmail = clean.properties.owners?.profiles?.email
      const cleanerEmail = cleaner?.profiles?.email
      const payNowUrl = getPaymentUrl(cleaner, total)

      if (ownerEmail) {
        await resend.emails.send({
          from: process.env.RESEND_FROM_EMAIL!,
          to: ownerEmail,
          cc: cleanerEmail ? [cleanerEmail] : [],
          subject: `Invoice for clean at ${clean.properties.nickname} on ${formatDate(checkoutDate)}`,
          react: React.createElement(InvoiceEmail, {
            ownerName: clean.properties.owners?.profiles?.full_name ?? 'Property Owner',
            cleanerName: cleaner?.business_name ?? '',
            propertyNickname: clean.properties.nickname,
            dateOfClean: formatDate(checkoutDate),
            invoiceNumber: invoice.invoice_number,
            amount: formatCurrency(total),
            lineItems,
            payNowUrl,
            pdfUrl,
            bankBsb: cleaner?.bank_bsb,
            bankAccount: cleaner?.bank_account,
          }),
        })
      }
    } catch (emailErr) {
      console.error('Email send failed:', emailErr)
    }

    return NextResponse.json({ ok: true, invoiceId: invoice.id })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
