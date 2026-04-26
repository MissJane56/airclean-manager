import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card } from '@/components/ui/Card'
import { formatDate } from '@/lib/formatters'
import { Calendar, User } from 'lucide-react'

export default async function BookingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: bookings } = await supabase
    .from('bookings')
    .select(`
      *,
      properties!inner(nickname, address, owner_id),
      cleans(
        id, status, cleaner_id,
        cleaners(business_name, profiles(full_name))
      )
    `)
    .eq('properties.owner_id', user.id)
    .gte('checkout_date', new Date().toISOString().split('T')[0])
    .order('checkout_date', { ascending: true })

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold text-gray-900 mb-4">Upcoming bookings</h1>
      {bookings && bookings.length > 0 ? (
        <div className="space-y-3">
          {bookings.map((booking: any) => {
            const clean = booking.cleans?.[0]
            const cleanerName = clean?.cleaners?.business_name || clean?.cleaners?.profiles?.full_name
            return (
              <Card key={booking.id}>
                <div className="flex items-start gap-3">
                  <div className="w-14 h-14 rounded-xl bg-brand-50 flex flex-col items-center justify-center shrink-0">
                    <span className="text-xs text-brand-600 font-medium leading-none">
                      {new Date(booking.checkout_date).toLocaleDateString('en-AU', { month: 'short' })}
                    </span>
                    <span className="text-xl font-bold text-brand-700 leading-tight">
                      {new Date(booking.checkout_date).getDate()}
                    </span>
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">{booking.properties?.nickname}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <Calendar className="w-3.5 h-3.5 text-gray-400" />
                      <p className="text-sm text-gray-500">
                        Checkout: {formatDate(booking.checkout_date)}
                      </p>
                    </div>
                    {booking.guest_name && (
                      <div className="flex items-center gap-1 mt-0.5">
                        <User className="w-3.5 h-3.5 text-gray-400" />
                        <p className="text-sm text-gray-500">{booking.guest_name}</p>
                      </div>
                    )}
                    {cleanerName ? (
                      <p className="text-sm text-brand-600 font-medium mt-1.5">
                        🧹 Assigned: {cleanerName}
                      </p>
                    ) : (
                      <p className="text-sm text-orange-500 font-medium mt-1.5">
                        ⚠️ No cleaner assigned
                      </p>
                    )}
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      ) : (
        <div className="text-center py-16">
          <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No upcoming bookings found</p>
          <p className="text-gray-400 text-sm mt-1">Bookings sync from your Airbnb iCal feed every 4 hours</p>
        </div>
      )}
    </div>
  )
}
