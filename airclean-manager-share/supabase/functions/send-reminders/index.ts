import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
)

const RESEND_API_KEY = Deno.env.get('RESEND_API_KEY')!
const FROM_EMAIL = Deno.env.get('RESEND_FROM_EMAIL') ?? 'noreply@aircleanmanager.com'

async function sendEmail(to: string, subject: string, html: string) {
  await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: FROM_EMAIL, to, subject, html }),
  })
}

serve(async () => {
  const nowUtc = new Date()
  const utcHour = nowUtc.getUTCHours()

  // AEST = UTC+10 (Brisbane, no DST)
  // 3 PM AEST = 05:00 UTC
  // 10 AM AEST = 00:00 UTC
  const isDayBefore = utcHour === 5
  const isCheckoutDay = utcHour === 0

  if (!isDayBefore && !isCheckoutDay) {
    return new Response(JSON.stringify({ skipped: true, hour: utcHour }))
  }

  const todayAest = new Date(Date.now() + 10 * 3600000).toISOString().split('T')[0]
  const tomorrowAest = new Date(Date.now() + 10 * 3600000 + 86400000).toISOString().split('T')[0]
  const targetDate = isDayBefore ? tomorrowAest : todayAest
  const reminderType = isDayBefore ? 'reminder_day_before' : 'reminder_checkout_day'

  // Find cleans that need a reminder
  const { data: cleans } = await supabase
    .from('cleans')
    .select(`
      id, cleaner_id, property_id,
      bookings(checkout_date),
      properties(nickname, address,
        owners(id,
          profiles(full_name, mobile)
        )
      ),
      cleaners:cleaner_id(
        profiles(full_name, email, mobile)
      )
    `)
    .in('status', isDayBefore ? ['scheduled'] : ['scheduled', 'reminded'])

  if (!cleans?.length) return new Response(JSON.stringify({ sent: 0 }))

  let sent = 0

  for (const clean of cleans) {
    const checkoutDate = (clean.bookings as any)?.checkout_date
    if (checkoutDate !== targetDate) continue

    // Check not already sent
    const { data: existing } = await supabase
      .from('notifications')
      .select('id')
      .eq('recipient_id', clean.cleaner_id)
      .eq('type', reminderType)
      .gte('sent_at', new Date(Date.now() - 86400000).toISOString())
      .limit(1)

    if (existing?.length) continue

    const property = clean.properties as any
    const owner = property?.owners?.profiles
    const cleanerProfile = (clean.cleaners as any)?.profiles

    if (!cleanerProfile?.email) continue

    const subject = isDayBefore
      ? `Reminder: Clean tomorrow at ${property.nickname}`
      : `Your clean is now active — ${property.nickname}`

    const html = isDayBefore
      ? `<p>Hi ${cleanerProfile.full_name},</p>
         <p>Reminder: You have a clean scheduled <strong>tomorrow</strong> at <strong>${property.nickname}</strong>, ${property.address}. Checkout is at <strong>10 AM</strong>.</p>
         <p>If you have any issues with availability, please contact the owner immediately: <strong>${owner?.full_name}</strong> — <strong>${owner?.mobile}</strong>.</p>
         <p>— AirClean Manager</p>`
      : `<p>Hi ${cleanerProfile.full_name},</p>
         <p>Your clean is now active at <strong>${property.nickname}</strong>. Please open AirClean Manager to log your clean report.</p>
         <p>— AirClean Manager</p>`

    await sendEmail(cleanerProfile.email, subject, html)

    // Log notification
    await supabase.from('notifications').insert({
      recipient_id: clean.cleaner_id,
      type: reminderType,
      message: isDayBefore
        ? `Reminder: clean tomorrow at ${property.nickname}`
        : `Your clean is now active at ${property.nickname}. Log your clean report.`,
      channel: 'email',
    })

    // Also create in-app notification for checkout day
    if (isCheckoutDay) {
      await supabase.from('notifications').insert({
        recipient_id: clean.cleaner_id,
        type: reminderType,
        message: `Your clean is now active at ${property.nickname}. Tap to open your clean report.`,
        channel: 'inapp',
      })

      // Update clean status to reminded
      await supabase.from('cleans').update({ status: 'reminded' }).eq('id', clean.id)
    }

    sent++
  }

  return new Response(JSON.stringify({ sent }), { headers: { 'Content-Type': 'application/json' } })
})
