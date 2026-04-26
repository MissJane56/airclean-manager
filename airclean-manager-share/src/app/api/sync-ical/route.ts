import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import ICAL from 'ical.js'

export async function POST(req: NextRequest) {
  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: () => {},
      },
    }
  )

  try {
    const body = await req.json().catch(() => ({}))
    const propertyId = body?.propertyId

    // Fetch properties to sync
    let propertiesQuery = supabase.from('properties').select('*')
    if (propertyId) {
      propertiesQuery = propertiesQuery.eq('id', propertyId)
    }
    const { data: properties, error: propError } = await propertiesQuery
    if (propError) return NextResponse.json({ error: propError.message }, { status: 500 })
    if (!properties?.length) return NextResponse.json({ synced: 0 })

    let totalSynced = 0

    for (const property of properties) {
      try {
        const response = await fetch(property.ical_url, {
          signal: AbortSignal.timeout(10000),
        })
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        const icalText = await response.text()

        const jcal = ICAL.parse(icalText)
        const comp = new ICAL.Component(jcal)
        const vevents = comp.getAllSubcomponents('vevent')

        for (const vevent of vevents) {
          const event = new ICAL.Event(vevent)
          const uid = event.uid
          const dtstart = event.startDate?.toJSDate()
          const dtend = event.endDate?.toJSDate()
          const summary = event.summary || null

          if (!uid || !dtstart || !dtend) continue

          const checkinDate = dtstart.toISOString().split('T')[0]
          const checkoutDate = new Date(dtend.getTime() - 86400000).toISOString().split('T')[0]

          // Upsert booking
          const { data: booking, error: bookingError } = await supabase
            .from('bookings')
            .upsert(
              {
                property_id: property.id,
                guest_name: summary,
                checkin_date: checkinDate,
                checkout_date: checkoutDate,
                source: 'ical',
                raw_uid: uid,
              },
              { onConflict: 'property_id,raw_uid', ignoreDuplicates: false }
            )
            .select()
            .single()

          if (bookingError) continue

          // Auto-create cleans for approved cleaners if none exist
          const { data: existingCleans } = await supabase
            .from('cleans')
            .select('id')
            .eq('booking_id', booking.id)

          if (!existingCleans?.length) {
            const { data: approvedCleaners } = await supabase
              .from('property_cleaners')
              .select('cleaner_id')
              .eq('property_id', property.id)
              .eq('status', 'approved')

            if (approvedCleaners?.length) {
              for (const { cleaner_id } of approvedCleaners) {
                await supabase.from('cleans').insert({
                  booking_id: booking.id,
                  property_id: property.id,
                  cleaner_id,
                  status: 'scheduled',
                })
              }
            }
          }

          totalSynced++
        }

        // Update last synced
        await supabase
          .from('properties')
          .update({ last_synced_at: new Date().toISOString(), sync_error: null })
          .eq('id', property.id)
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown error'
        await supabase
          .from('properties')
          .update({ sync_error: message })
          .eq('id', property.id)
      }
    }

    return NextResponse.json({ synced: totalSynced })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
