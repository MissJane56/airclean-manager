import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

// @deno-types="https://esm.sh/ical.js@1.5.0/types/ical.js.d.ts"
import ICAL from 'https://esm.sh/ical.js@1.5.0'

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
)

serve(async (req) => {
  try {
    const { propertyId } = await req.json().catch(() => ({}))

    let query = supabase.from('properties').select('*')
    if (propertyId) query = query.eq('id', propertyId)

    const { data: properties, error } = await query
    if (error) return new Response(JSON.stringify({ error: error.message }), { status: 500 })
    if (!properties?.length) return new Response(JSON.stringify({ synced: 0 }))

    let synced = 0

    for (const property of properties) {
      try {
        const res = await fetch(property.ical_url)
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const text = await res.text()

        const jcal = ICAL.parse(text)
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

          const { data: booking } = await supabase
            .from('bookings')
            .upsert(
              { property_id: property.id, guest_name: summary, checkin_date: checkinDate, checkout_date: checkoutDate, source: 'ical', raw_uid: uid },
              { onConflict: 'property_id,raw_uid' }
            )
            .select().single()

          if (!booking) continue

          const { data: existing } = await supabase.from('cleans').select('id').eq('booking_id', booking.id)
          if (!existing?.length) {
            const { data: approved } = await supabase
              .from('property_cleaners').select('cleaner_id')
              .eq('property_id', property.id).eq('status', 'approved')

            for (const { cleaner_id } of approved ?? []) {
              await supabase.from('cleans').insert({
                booking_id: booking.id, property_id: property.id,
                cleaner_id, status: 'scheduled',
              })
            }
          }
          synced++
        }

        await supabase.from('properties').update({ last_synced_at: new Date().toISOString(), sync_error: null }).eq('id', property.id)
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : 'unknown'
        await supabase.from('properties').update({ sync_error: msg }).eq('id', property.id)
      }
    }

    return new Response(JSON.stringify({ synced }), { headers: { 'Content-Type': 'application/json' } })
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : 'unknown'
    return new Response(JSON.stringify({ error: msg }), { status: 500 })
  }
})
